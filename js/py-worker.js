// Python を動かす係（Web Worker の中で動くので、画面が固まらない）
import { loadPyodide } from "../pyodide/pyodide.mjs";
import { PSEUDO_PY } from "./pseudo-py.js";

const RUNNER = `
import sys, builtins, traceback, random, linecache, json, ast

class _NeedInput(BaseException):
    pass

_state = {"answers": [], "pos": 0, "need": False, "prompt": "", "g": None, "ingame": False}

# ── ニョロゲーム：マス目のゲーム画面 ──
import types
game = types.ModuleType("game")
_gs = {"cols": 0, "rows": 0, "cells": {}, "text": "", "fps": 10, "dirty": False, "active": False, "over": False}

def _xy(x, y):
    if isinstance(x, bool) or isinstance(y, bool) or not isinstance(x, (int, float)) or not isinstance(y, (int, float)):
        raise TypeError('x と y は数字で指定してね（例：game.fill(2, 3, "red")）')
    return int(x), int(y)

def _screen(cols, rows):
    cols, rows = _xy(cols, rows)
    if not (1 <= cols <= 30 and 1 <= rows <= 30):
        raise ValueError("game.screen() のマスの数は、よこ・たてとも 1〜30 にしてね")
    _gs.update(cols=cols, rows=rows, active=True, dirty=True, text="")
    _gs["cells"].clear()

def _fill(x, y, color="white"):
    x, y = _xy(x, y)
    if 0 <= x < _gs["cols"] and 0 <= y < _gs["rows"]:
        _gs["cells"][(x, y)] = {"c": str(color)}
        _gs["dirty"] = True

def _mark(x, y, s, color="white"):
    x, y = _xy(x, y)
    if 0 <= x < _gs["cols"] and 0 <= y < _gs["rows"]:
        cell = _gs["cells"].setdefault((x, y), {})
        cell["t"] = str(s)[:3]
        cell["tc"] = str(color)
        _gs["dirty"] = True

def _erase(x, y):
    x, y = _xy(x, y)
    _gs["cells"].pop((x, y), None)
    _gs["dirty"] = True

def _clear():
    _gs["cells"].clear()
    _gs["dirty"] = True

def _get(x, y):
    x, y = _xy(x, y)
    return _gs["cells"].get((x, y), {}).get("c")

def _text(s=""):
    if _gs["over"]:
        return  # ゲームオーバーのメッセージは消さない
    _gs["text"] = str(s)
    _gs["dirty"] = True

def _speed(n):
    if not isinstance(n, (int, float)) or n <= 0:
        raise ValueError("game.speed() には 1 以上の数を入れてね")
    _gs["fps"] = max(1, min(60, float(n)))

def _over(msg="ゲームオーバー"):
    # ゲームを終わりにする。このあと update() や on_key() は呼ばれない
    _gs["over"] = True
    _gs["text"] = str(msg)
    _gs["dirty"] = True

def _is_over():
    return _gs["over"]

def _colored():
    return sorted([k for k, v in _gs["cells"].items() if v.get("c")], key=lambda p: (p[1], p[0]))

for _n, _f in {"screen": _screen, "fill": _fill, "mark": _mark, "erase": _erase, "clear": _clear,
               "get": _get, "text": _text, "speed": _speed, "over": _over, "is_over": _is_over, "_is_over": _is_over, "_colored": _colored}.items():
    setattr(game, _n, _f)
sys.modules["game"] = game

def _frame():
    _gs["dirty"] = False
    return {"cols": _gs["cols"], "rows": _gs["rows"], "text": _gs["text"],
            "over": _gs["over"], "cells": [[k[0], k[1], v.get("c"), v.get("t"), v.get("tc")] for k, v in _gs["cells"].items()]}

def _check():
    # 入力待ちになった後は、except でつかまえられても先に進ませない
    if _state["need"]:
        raise _NeedInput()

builtins.__pyjr_check = _check

class _Guard(ast.NodeTransformer):
    def visit_ExceptHandler(self, node):
        self.generic_visit(node)
        call = ast.Expr(ast.Call(ast.Name("__pyjr_check", ast.Load()), [], []))
        ast.copy_location(call, node.body[0])
        ast.copy_location(call.value, node.body[0])
        ast.copy_location(call.value.func, node.body[0])
        node.body.insert(0, call)
        return node

def _input(prompt=""):
    _check()
    if _state["ingame"]:
        raise RuntimeError("ゲーム画面が動いている間は input() は使えないよ。キー入力は on_key() を使おう")
    prompt = "" if prompt is None else str(prompt)
    if prompt:
        sys.stdout.write(prompt)
        sys.stdout.flush()
    i = _state["pos"]
    if i < len(_state["answers"]):
        _state["pos"] = i + 1
        return _state["answers"][i]
    _state["need"] = True
    _state["prompt"] = prompt
    raise _NeedInput()

def _fmt(e, src):
    if _state.get("lang") == "pseudo":
        return _fmt_pseudo(e, src)
    te = traceback.TracebackException.from_exception(e)
    te.stack = traceback.StackSummary.from_list([f for f in te.stack if f.filename == "main.py"])
    lineno = None
    if isinstance(e, SyntaxError):
        lineno = e.lineno
        msg = e.msg
    else:
        msg = str(e)
        if len(te.stack):
            lineno = te.stack[-1].lineno
    return {"type": type(e).__name__, "msg": msg, "lineno": lineno,
            "text": "".join(te.format()).rstrip()}

def _fmt_pseudo(e, src):
    # Python の行番号を、疑似コードの行番号に戻す
    lmap = _state.get("lmap") or {}
    ln = None
    if isinstance(e, SyntaxError):
        ln = lmap.get(e.lineno)
    else:
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "main.py":
                ln = lmap.get(tb.tb_lineno, ln)
            tb = tb.tb_next
    msg = str(e) if not isinstance(e, SyntaxError) else e.msg
    for low, orig in _pseudo_spell.items():
        msg = msg.replace("'" + low + "'", "'" + orig + "'")
    lines = _state.get("psrc", "").split("\\n")
    where = f"{ln}行目: {lines[ln - 1].strip()}\\n" if ln and ln <= len(lines) else ""
    return {"type": type(e).__name__, "msg": msg, "lineno": ln, "text": where + type(e).__name__ + ": " + msg}

_pseudo_spell = SPELL

def _run(src, answers_json, seed, check=False, lang="python"):
    _state.update(answers=json.loads(answers_json), pos=0, need=False, prompt="", g=None, ingame=False, lang=lang, warns=[])
    _gs.update(cols=0, rows=0, text="", fps=10, dirty=False, active=False, over=False)
    _gs["cells"].clear()
    random.seed(seed)
    linecache.cache["main.py"] = (len(src), None, [l + "\\n" for l in src.split("\\n")], "main.py")
    g = {"__name__": "__main__", "__builtins__": builtins}
    if lang == "pseudo":
        try:
            pysrc, lmap, warns = translate(src)
        except PseudoError as e:
            return json.dumps({"status": "error", "error": {"type": "PseudoError", "msg": e.msg, "lineno": e.line, "text": f"{e.line}行目: {e.msg}"}, "warns": []})
        _state.update(lmap=lmap, psrc=src, warns=warns)
        g.update(pseudo_env())
        src = pysrc
    old_input = builtins.input
    builtins.input = _input
    err = None
    try:
        tree = ast.parse(src, "main.py")
        tree = _Guard().visit(tree)
        code = compile(tree, "main.py", "exec")
        exec(code, g)
    except _NeedInput:
        pass
    except SystemExit:
        pass
    except BaseException as e:
        if not _state["need"]:
            err = _fmt(e, src)
    finally:
        builtins.input = old_input
        try:
            sys.stdout.flush()
        except Exception:
            pass
    if _state["need"]:
        return json.dumps({"status": "need", "prompt": _state["prompt"], "warns": _state["warns"]})
    if err:
        return json.dumps({"status": "error", "error": err, "warns": _state["warns"]})
    if _gs["active"] and not check:
        _state["g"] = g
        _state["src"] = src
        has = [n for n in ("update", "on_key", "on_click") if callable(g.get(n))]
        return json.dumps({"status": "game", "frame": _frame(), "fps": _gs["fps"], "has": has})
    return json.dumps({"status": "ok", "warns": _state["warns"]})

def _call(name, args_json):
    # ゲーム中に update() / on_key() / on_click() を呼ぶ
    g = _state["g"]
    if g is None or _gs["over"] or not callable(g.get(name)):
        return json.dumps({"status": "ok", "warns": _state["warns"]})
    old_input = builtins.input
    builtins.input = _input
    _state["ingame"] = True
    try:
        g[name](*json.loads(args_json))
    except BaseException as e:
        return json.dumps({"status": "error", "error": _fmt(e, _state.get("src", ""))})
    finally:
        builtins.input = old_input
        _state["ingame"] = False
        try:
            sys.stdout.flush()
        except Exception:
            pass
    out = {"status": "ok", "fps": _gs["fps"]}
    if _gs["dirty"]:
        out["frame"] = _frame()
    return json.dumps(out)
`;

let py = null;
let runFn = null;
let callFn = null;
let gameTimer = 0;
let gameOn = false;
let fps = 10;
let buf = "";
let last = 0;
const dec = new TextDecoder();

function flush() {
  if (buf) {
    postMessage({ type: "out", text: buf });
    buf = "";
  }
  last = Date.now();
}

function writer(bytes) {
  buf += dec.decode(bytes, { stream: true });
  if (buf.length > 2000 || Date.now() - last > 50) flush();
  return bytes.length;
}

const ready = (async () => {
  const indexURL = new URL("../pyodide/", import.meta.url).href;
  // 標準ライブラリは同梱のものを使う。見つからない環境（プレビューなど）ではCDNから読む
  const hasLocal = await fetch(indexURL + "python_stdlib.zip", { method: "HEAD" }).then((r) => r.ok).catch(() => false);
  const opts = { indexURL };
  if (!hasLocal) opts.stdLibURL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/python_stdlib.zip";
  py = await loadPyodide(opts);
  py.setStdout({ write: writer });
  py.setStderr({ write: writer });
  py.runPython(PSEUDO_PY);
  py.runPython(RUNNER);
  runFn = py.globals.get("_run");
  callFn = py.globals.get("_call");
  postMessage({ type: "ready" });
})().catch((e) => {
  postMessage({ type: "fatal", message: String(e && e.message ? e.message : e) });
});

function halt() {
  gameOn = false;
  clearTimeout(gameTimer);
}

// update() などを呼んで、画面が変わっていれば送る
function call(name, args) {
  let r;
  try {
    r = JSON.parse(callFn(name, JSON.stringify(args)));
  } catch (err) {
    r = { status: "error", error: { type: "InternalError", msg: String(err), lineno: null, text: String(err) } };
  }
  flush();
  if (r.fps) fps = r.fps;
  if (r.frame) postMessage({ type: "frame", frame: r.frame });
  if (r.frame && r.frame.over) halt();
  if (r.status === "error") {
    halt();
    postMessage({ type: "gameerror", error: r.error });
  }
}

function tick() {
  if (!gameOn) return;
  call("update", []);
  if (gameOn) gameTimer = setTimeout(tick, 1000 / fps);
}

self.onmessage = async (e) => {
  const m = e.data;
  await ready;
  if (!runFn) return;
  if (m.type === "halt") return halt();
  if (m.type === "key" || m.type === "click") {
    if (!gameOn) return;
    if (m.type === "key") call("on_key", [m.key]);
    else call("on_click", [m.x, m.y]);
    return;
  }
  halt();
  const { id, code, answers, seed, check, lang } = m;
  buf = "";
  last = Date.now();
  let res;
  try {
    res = JSON.parse(runFn(code, JSON.stringify(answers || []), seed | 0, !!check, lang || "python"));
  } catch (err) {
    res = { status: "error", error: { type: "InternalError", msg: String(err), lineno: null, text: String(err) } };
  }
  flush();
  postMessage({ type: "done", id, ...res });
  if (res.status === "game" && !res.frame.over) {
    gameOn = true;
    fps = res.fps || 10;
    if (res.has.includes("update")) gameTimer = setTimeout(tick, 1000 / fps);
  }
};
