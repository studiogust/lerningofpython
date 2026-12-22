// 自動生成ファイル：tools/pseudo.py を編集して tools/build_pseudo.py を実行してください
export const PSEUDO_PY = String.raw`# Cambridge IGCSE 式の疑似コード（pseudocode）を Python に変換して動かす
# このファイルは tools/build_pseudo.py で js/pseudo-py.js に書き出される
import re, random as _rnd, keyword as _kw
from decimal import Decimal as _Dec, ROUND_HALF_UP as _HALF_UP


class PseudoError(Exception):
    def __init__(self, msg, line):
        super().__init__(msg)
        self.msg = msg
        self.line = line


# ── 実行時に使う道具（疑似コードの組み込み関数） ──
class _Array:
    def __init__(self, bounds, default, name):
        self.bounds = bounds
        self.default = default
        self.name = name
        self.data = {}

    def _key(self, k):
        if not isinstance(k, tuple):
            k = (k,)
        if len(k) != len(self.bounds):
            raise IndexError(f"配列 {self.name} は {len(self.bounds)}次元です。番号を {len(self.bounds)}つ書いてね（例：{self.name}[1, 2]）" if len(self.bounds) > 1 else f"配列 {self.name} は1次元です。番号は1つだけ書いてね")
        out = []
        for v, (lo, hi) in zip(k, self.bounds):
            if isinstance(v, float) and v.is_integer():
                v = int(v)
            if not isinstance(v, int) or isinstance(v, bool):
                raise IndexError(f"配列 {self.name} の番号には整数を使ってね（今は {v!r}）")
            if v < lo or v > hi:
                raise IndexError(f"配列 {self.name} の番号は {lo}〜{hi} です。{v} は範囲の外だよ")
            out.append(v)
        return tuple(out)

    def __getitem__(self, k):
        return self.data.get(self._key(k), self.default)

    def __setitem__(self, k, v):
        self.data[self._key(k)] = v

    def __repr__(self):
        if len(self.bounds) == 1:
            lo, hi = self.bounds[0]
            return "[" + ", ".join(_pfmt(self.data.get((i,), self.default)) for i in range(lo, hi + 1)) + "]"
        return f"<2次元配列 {self.name}>"


def _pfmt(v):
    if v is True:
        return "TRUE"
    if v is False:
        return "FALSE"
    if isinstance(v, float):
        # 試験のトレース表と同じく、5.0 は 5、0.1 + 0.2 は 0.3 のように見せる
        if v.is_integer():
            return str(int(v))
        return f"{v:.10f}".rstrip("0").rstrip(".")
    return str(v)


def _as(typ, v, name):
    # DECLARE した型と合わない値を入れようとしたら、エラーにする
    def bad(what):
        raise TypeError(f"{name} は {typ} と宣言されているので、{what} は入れられません")
    if typ == "INTEGER":
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            bad(f"「{_pfmt(v)}」（{'BOOLEAN' if isinstance(v, bool) else '文字'}）")
        if isinstance(v, float):
            bad(f"小数（REAL）の値 {_pfmt(v)}。整数のわり算なら DIV(A, B) を使おう")
        return v
    if typ == "REAL":
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            bad(f"「{_pfmt(v)}」（{'BOOLEAN' if isinstance(v, bool) else '文字'}）")
        return float(v)
    if typ in ("STRING", "CHAR"):
        if not isinstance(v, str):
            bad(f"{'数' if not isinstance(v, bool) else 'BOOLEAN の値'} {_pfmt(v)}。文字として入れるなら \"{_pfmt(v)}\" のように \" で囲もう")
        if typ == "CHAR" and len(v) > 1:
            bad(f"2文字以上の「{v}」。CHAR は1文字だけです")
        return v
    if typ == "BOOLEAN":
        if not isinstance(v, bool):
            bad(f"「{_pfmt(v)}」。BOOLEAN には TRUE か FALSE を入れます")
        return v
    return v


def _OUT(*args):
    print("".join(_pfmt(a) for a in args))


def _num(s):
    s = s.strip()
    try:
        return int(s)
    except ValueError:
        pass
    try:
        return float(s)
    except ValueError:
        return None


_re_plain_num = re.compile(r"^-?(0|[1-9][0-9]*)(\.[0-9]+)?$")


def _INPUT(prompt, typ):
    s = input(prompt)
    if typ == "INTEGER":
        n = _num(s)
        if not isinstance(n, int):
            raise ValueError(f"INTEGER（整数）の変数に「{s}」は入れられません。整数を入力してね")
        return n
    if typ == "REAL":
        n = _num(s)
        if n is None:
            raise ValueError(f"REAL（小数）の変数に「{s}」は入れられません。数を入力してね")
        return float(n)
    if typ == "BOOLEAN":
        return s.strip().upper() == "TRUE"
    if typ in ("STRING", "CHAR"):
        return s
    # DECLARE していない変数：「12」「-3」「4.5」のような、ふつうの数の形の時だけ数にする
    # （「+441234567890」や「007」は電話番号やコードかもしれないので、文字のまま）
    if _re_plain_num.match(s.strip()):
        return _num(s)
    return s


def _range(a, b, step=1):
    if step == 0:
        raise ValueError("STEP に 0 は使えません")
    return range(int(a), int(b) + (1 if step > 0 else -1), int(step))


def _ROUND(x, places=0):
    q = _Dec(1).scaleb(-int(places))
    r = _Dec(str(x)).quantize(q, rounding=_HALF_UP)
    return int(r) if int(places) == 0 else float(r)


def _MOD(a, b):
    return a % b


def _DIV(a, b):
    return int(a // b)


def _LENGTH(s):
    return len(str(s))


def _UCASE(s):
    return str(s).upper()


def _LCASE(s):
    return str(s).lower()


def _SUBSTRING(s, start, length):
    s = str(s)
    if start < 1:
        raise ValueError("SUBSTRING の開始位置は 1 からだよ")
    return s[int(start) - 1:int(start) - 1 + int(length)]


def _LEFT(s, n):
    return str(s)[:int(n)]


def _RIGHT(s, n):
    return str(s)[-int(n):] if int(n) > 0 else ""


def _MID(s, start, length):
    return _SUBSTRING(s, start, length)


def _RANDOM():
    return _rnd.random()


def _INT(x):
    return int(x)


def _ASC(c):
    return ord(str(c)[0])


def _CHR(n):
    return chr(int(n))


def _NUM_TO_STR(x):
    return str(x)


def _STR_TO_NUM(s):
    n = _num(str(s))
    if n is None:
        raise ValueError(f"「{s}」は数に変えられません")
    return n


def _IS_NUM(s):
    return _num(str(s)) is not None


# ファイル（ブラウザの中だけにある、見えないファイル）
_FILES = {}
_OPEN = {}


def _OPENFILE(name, mode):
    name = str(name)
    if mode == "WRITE":
        _FILES[name] = []
    elif mode == "APPEND":
        _FILES.setdefault(name, [])
    elif name not in _FILES:
        raise FileNotFoundError(f"ファイル「{name}」はまだありません。先に FOR WRITE で書きこもう")
    _OPEN[name] = {"mode": mode, "pos": 0}


def _chk(name, mode):
    name = str(name)
    if name not in _OPEN:
        raise ValueError(f"ファイル「{name}」は開いていません。先に OPENFILE しよう")
    if mode == "READ" and _OPEN[name]["mode"] != "READ":
        raise ValueError(f"ファイル「{name}」は書きこみ用に開いています。読むには FOR READ で開き直そう")
    if mode == "WRITE" and _OPEN[name]["mode"] == "READ":
        raise ValueError(f"ファイル「{name}」は読みこみ用に開いています。書くには FOR WRITE で開き直そう")
    return name


def _READFILE(name, typ=None):
    name = _chk(name, "READ")
    h = _OPEN[name]
    lines = _FILES[name]
    if h["pos"] >= len(lines):
        raise EOFError(f"ファイル「{name}」はもう最後まで読みました（EOF で確かめよう）")
    v = lines[h["pos"]]
    h["pos"] += 1
    if typ in ("INTEGER", "REAL") or typ is None:
        n = _num(v)
        if typ == "INTEGER" and isinstance(n, int):
            return n
        if typ == "REAL" and n is not None:
            return float(n)
        if typ is None and n is not None:
            return n
    return v


def _WRITEFILE(name, value):
    name = _chk(name, "WRITE")
    _FILES[name].append(_pfmt(value))


def _CLOSEFILE(name):
    _OPEN.pop(str(name), None)


def _EOF(name):
    name = _chk(name, "READ")
    return _OPEN[name]["pos"] >= len(_FILES[name])


ENV_NAMES = ["_Array", "_as", "_OUT", "_INPUT", "_range", "_ROUND", "_MOD", "_DIV", "_LENGTH", "_UCASE", "_LCASE",
             "_SUBSTRING", "_LEFT", "_RIGHT", "_MID", "_RANDOM", "_INT", "_ASC", "_CHR", "_NUM_TO_STR",
             "_STR_TO_NUM", "_IS_NUM", "_OPENFILE", "_READFILE", "_WRITEFILE", "_CLOSEFILE", "_EOF"]


def pseudo_env():
    g = globals()
    return {n: g[n] for n in ENV_NAMES}


# ── 変換 ──
TOK = re.compile(r'''\s*(?:
  (?P<str>"[^"]*"?) | (?P<chr>'[^']*'?) | (?P<num>\d+\.\d+|\d+) |
  (?P<id>[A-Za-z_][A-Za-z0-9_]*) |
  (?P<op><-|←|<=|>=|<>|!=|==|[-+*/^&=<>(),\[\]:.]) | (?P<bad>\S))''', re.X)

FUNCS = {"LENGTH", "LCASE", "UCASE", "SUBSTRING", "ROUND", "RANDOM", "INT", "EOF", "LEFT", "RIGHT", "MID",
         "ASC", "CHR", "NUM_TO_STR", "STR_TO_NUM", "IS_NUM"}
TYPES = {"INTEGER", "REAL", "STRING", "CHAR", "BOOLEAN", "DATE"}
DEFAULTS = {"INTEGER": "0", "REAL": "0.0", "STRING": '""', "CHAR": '""', "BOOLEAN": "False", "DATE": '""'}
STMT_KW = {"DECLARE", "CONSTANT", "INPUT", "OUTPUT", "IF", "THEN", "ELSE", "ENDIF", "CASE", "OTHERWISE", "ENDCASE",
           "FOR", "NEXT", "REPEAT", "UNTIL", "WHILE", "ENDWHILE", "PROCEDURE", "ENDPROCEDURE", "FUNCTION",
           "ENDFUNCTION", "RETURN", "CALL", "OPENFILE", "READFILE", "WRITEFILE", "CLOSEFILE", "ELSEIF"}
RESERVED = {"print", "input", "int", "str", "float", "len", "range", "list", "type", "bool", "dict", "set",
            "max", "min", "sum", "abs", "round", "open", "id", "object", "super", "map", "filter", "next", "iter"}
NAMES_JA = {"IF": "IF", "CASE": "CASE", "FOR": "FOR", "REPEAT": "REPEAT", "WHILE": "WHILE",
            "PROCEDURE": "PROCEDURE", "FUNCTION": "FUNCTION"}
CLOSER = {"IF": "ENDIF", "CASE": "ENDCASE", "FOR": "NEXT", "REPEAT": "UNTIL", "WHILE": "ENDWHILE",
          "PROCEDURE": "ENDPROCEDURE", "FUNCTION": "ENDFUNCTION"}


class Tok:
    def __init__(self, kind, text):
        self.kind = kind
        self.text = text
        self.up = text.upper() if kind == "id" else text

    def __repr__(self):
        return self.text


SPELL = {}
WARN = []


def ident(name):
    n = name.lower()
    SPELL.setdefault(n, name)
    if _kw.iskeyword(n) or n in RESERVED or n.startswith("_"):
        n = n + "_v"
    return n


def tokenize(s, line):
    out = []
    pos = 0
    s = s.rstrip()
    while pos < len(s):
        m = TOK.match(s, pos)
        if not m or m.end() == pos:
            break
        pos = m.end()
        k = m.lastgroup
        t = m.group(k)
        if k == "bad":
            if t in "（）［］＝＜＞：，”“":
                raise PseudoError(f"全角の「{t}」が入っています。半角で書こう", line)
            raise PseudoError(f"「{t}」という記号は疑似コードでは使えません", line)
        if k == "str" and (len(t) < 2 or not t.endswith('"')):
            raise PseudoError('" が閉じていません。文字列は "Hello" のように両はしを " で囲もう', line)
        if k == "chr" and (len(t) < 2 or not t.endswith("'")):
            raise PseudoError("' が閉じていません。1文字は 'A' のように ' で囲もう", line)
        out.append(Tok(k, t))
    return out


def split_top(toks, sep):
    # かっこの外にある sep で分ける
    parts, cur, depth = [], [], 0
    for t in toks:
        if t.kind == "op" and t.text in "([":
            depth += 1
        elif t.kind == "op" and t.text in ")]":
            depth -= 1
        if depth == 0 and ((t.kind == "op" and t.text == sep) or (t.kind == "id" and t.up == sep)):
            parts.append(cur)
            cur = []
        else:
            cur.append(t)
    parts.append(cur)
    return parts


def find_top(toks, pred):
    depth = 0
    for i, t in enumerate(toks):
        if t.kind == "op" and t.text in "([":
            depth += 1
        elif t.kind == "op" and t.text in ")]":
            depth -= 1
        elif depth == 0 and pred(t):
            return i
    return -1


def expr(toks, line, what="式"):
    if not toks:
        raise PseudoError(f"{what}が書かれていません", line)
    out = []
    prev = None
    for i, t in enumerate(toks):
        nxt = toks[i + 1] if i + 1 < len(toks) else None
        if t.kind in ("str", "chr", "num"):
            out.append(t.text)
        elif t.kind == "id":
            u = t.up
            if u in ("AND", "OR", "NOT"):
                out.append(" " + u.lower() + " ")
            elif u == "TRUE":
                out.append("True")
            elif u == "FALSE":
                out.append("False")
            elif u in ("MOD", "DIV"):
                operand_before = prev is not None and (prev.kind in ("str", "chr", "num") or (prev.kind == "id" and prev.up not in ("AND", "OR", "NOT", "MOD", "DIV")) or (prev.kind == "op" and prev.text in ")]"))
                if nxt is not None and nxt.kind == "op" and nxt.text == "(" and not operand_before:
                    out.append("_" + u)
                else:
                    WARN.append((line, f"シラバスでは {u} は関数の形で、{u}(A, B) と書きます（例：{u}(10, 3)）"))
                    out.append(" % " if u == "MOD" else " // ")
            elif u in FUNCS:
                out.append("_" + u)
            elif u in STMT_KW or u in ("TO", "STEP", "OF", "DO", "ARRAY", "RETURNS") or u in TYPES:
                raise PseudoError(f"式の中に {t.text} が入っています。行の書き方を見直そう", line)
            else:
                out.append(ident(t.text))
        else:
            x = t.text
            if x in ("←", "<-"):
                raise PseudoError("式の中に ← があります。← は「変数 ← 値」の形で、行のはじめの変数に入れる時だけ使います", line)
            if x == ":":
                raise PseudoError("式の中に : があります。: は DECLARE や CASE で使う記号です", line)
            if x == "&":
                WARN.append((line, "シラバスには文字をつなぐ記号 & はありません。OUTPUT でカンマで区切って並べよう"))
            out.append({"=": " == ", "==": " == ", "<>": " != ", "!=": " != ", "^": " ** ", "&": " + "}.get(x, x))
        prev = t
    s = "".join(out)
    return re.sub(r"\s+", " ", s).strip()


def target(toks, line):
    # 代入先：変数 か 配列[...]
    if not toks or toks[0].kind != "id" or toks[0].up in STMT_KW:
        raise PseudoError("値を入れる先（変数の名前）が書かれていません", line)
    if len(toks) == 1:
        return ident(toks[0].text)
    if toks[1].kind == "op" and toks[1].text == "[" and toks[-1].text == "]":
        return ident(toks[0].text) + "[" + expr(toks[2:-1], line, "配列の番号") + "]"
    raise PseudoError(f"「{' '.join(t.text for t in toks)}」には値を入れられません", line)


def logical_lines(src):
    src = src.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'").replace("\t", "    ")
    raw = src.split("\n")
    lines = []
    for i, l in enumerate(raw, 1):
        # コメント // を取りのぞく（" " の中はそのまま）
        q = None
        cut = len(l)
        j = 0
        while j < len(l):
            c = l[j]
            if q:
                if c == q:
                    q = None
            elif c in "\"'":
                q = c
            elif l.startswith("//", j):
                cut = j
                break
            j += 1
        lines.append((l[:cut].strip(), i))
    # 行の終わりが AND / OR / , / ( などなら、次の行とつなげる
    out = []
    buf, start = "", None
    for text, n in lines:
        if not text and not buf:
            continue
        if buf:
            buf = buf + " " + text
        else:
            buf, start = text, n
        if re.search(r"(\bAND|\bOR|\bNOT|[,(+\-*/&]|<>|<=|>=|=|<|>)$", buf, re.I) or re.match(r"^\s*(AND|OR)\b", _peek_next(lines, n), re.I):
            continue
        out.append((buf, start))
        buf, start = "", None
    if buf:
        out.append((buf, start))
    return out


def _peek_next(lines, n):
    for text, m in lines:
        if m > n and text:
            return text
    return ""


def translate(src):
    SPELL.clear()
    WARN.clear()
    warns = WARN
    lines = logical_lines(src)
    py = []        # (depth, code, srcline)
    stack = []     # dict(kind, line, depth, ...)
    types = {}     # 変数名 -> 型
    top_names = set()

    # 1回目：メインの部分で使う変数の名前を集める（PROCEDURE の中で書きかえるため）
    inside = 0
    for text, n in lines:
        try:
            toks = tokenize(text, n)
        except PseudoError:
            continue
        if not toks or toks[0].kind != "id":
            continue
        u = toks[0].up
        if u in ("PROCEDURE", "FUNCTION"):
            inside += 1
            continue
        if u in ("ENDPROCEDURE", "ENDFUNCTION"):
            inside = max(0, inside - 1)
            continue
        if inside:
            continue
        if u in ("DECLARE", "CONSTANT"):
            i = find_top(toks, lambda t: t.kind == "op" and t.text in (":", "←", "<-", "="))
            for part in split_top(toks[1:i if i > 0 else len(toks)], ","):
                if part and part[0].kind == "id":
                    top_names.add(ident(part[0].text))
        elif u in ("INPUT", "FOR", "READFILE") and len(toks) > 1:
            k = toks[-1] if u == "READFILE" else (toks[1] if u != "INPUT" or toks[1].kind == "id" else toks[-1])
            if k.kind == "id":
                top_names.add(ident(k.text))
        elif u not in STMT_KW:
            i = find_top(toks, lambda t: t.kind == "op" and t.text in ("←", "<-", "="))
            if i > 0:
                top_names.add(ident(toks[0].text))

    def emit(depth, code, n):
        py.append([depth, code, n])

    def depth():
        d = 0
        for b in stack:
            d += 2 if b["kind"] == "CASE" else 1
        return d

    def cur_func():
        for b in reversed(stack):
            if b["kind"] in ("PROCEDURE", "FUNCTION"):
                return b
        return None

    def note_assign(name):
        f = cur_func()
        if f is not None:
            f["assigned"].add(name)

    def need(kind, closer, n):
        if not stack:
            raise PseudoError(f"{closer} がありますが、対応する {kind} がありません", n)
        top = stack[-1]
        if top["kind"] != kind:
            raise PseudoError(f"{closer} の前に、{top['line']}行目の {top['kind']} を {CLOSER[top['kind']]} で閉じる必要があります", n)
        return stack.pop()

    def stmt(toks, n, d):
        if not toks:
            return
        t0 = toks[0]
        u = t0.up if t0.kind == "id" else ""
        if u == "OUTPUT" or u in ("PRINT", "DISPLAY"):
            if u != "OUTPUT":
                raise PseudoError(f"Cambridge の疑似コードでは、表示は {t0.text} ではなく OUTPUT と書きます", n)
            if len(toks) == 1:
                raise PseudoError("OUTPUT のあとに、表示するものを書こう", n)
            emit(d, "_OUT(" + expr(toks[1:], n, "表示するもの") + ")", n)
        elif u == "INPUT":
            rest = toks[1:]
            prompt = '""'
            if rest and rest[0].kind == "str":
                prompt = rest[0].text
                rest = rest[2:] if len(rest) > 1 and rest[1].text == "," else rest[1:]
            tg = target(rest, n)
            base = ident(rest[0].text)
            typ = types.get(base, "")
            note_assign(base)
            emit(d, f"{tg} = _INPUT({prompt}, {typ!r})", n)
        elif u == "DECLARE":
            i = find_top(toks, lambda t: t.kind == "op" and t.text == ":")
            if i < 0:
                raise PseudoError("DECLARE は「DECLARE 名前 : 型」の形で書きます（例：DECLARE Count : INTEGER）", n)
            names = [p for p in split_top(toks[1:i], ",")]
            rhs = toks[i + 1:]
            if not rhs:
                raise PseudoError("DECLARE の : のあとに型（INTEGER、STRING など）を書こう", n)
            if rhs[0].up == "ARRAY":
                j = find_top(rhs, lambda t: t.kind == "id" and t.up == "OF")
                if len(rhs) < 4 or rhs[1].text != "[" or j < 0 or rhs[j - 1].text != "]":
                    raise PseudoError("配列は「DECLARE 名前 : ARRAY[1:10] OF INTEGER」の形で書きます", n)
                bounds = []
                for part in split_top(rhs[2:j - 1], ","):
                    lu = split_top(part, ":")
                    if len(lu) != 2:
                        raise PseudoError("配列の範囲は [1:10] のように「はじめ:おわり」で書きます", n)
                    bounds.append("(" + expr(lu[0], n) + ", " + expr(lu[1], n) + ")")
                typ = rhs[j + 1].up if j + 1 < len(rhs) else ""
                if typ not in TYPES:
                    raise PseudoError("ARRAY[...] OF のあとに型（INTEGER、STRING など）を書こう", n)
                for p in names:
                    nm = ident(p[0].text)
                    types[nm] = typ
                    note_local(nm)
                    emit(d, f"{nm} = _Array([{', '.join(bounds)}], {DEFAULTS[typ]}, {p[0].text!r})", n)
            else:
                typ = rhs[0].up
                if typ not in TYPES:
                    raise PseudoError(f"「{rhs[0].text}」は型の名前ではありません。INTEGER・REAL・STRING・CHAR・BOOLEAN のどれかを書こう", n)
                for p in names:
                    if not p or p[0].kind != "id":
                        raise PseudoError("DECLARE のあとに変数の名前を書こう", n)
                    nm = ident(p[0].text)
                    types[nm] = typ
                    note_local(nm)
                    emit(d, f"{nm} = {DEFAULTS[typ]}", n)
        elif u == "CONSTANT":
            i = find_top(toks, lambda t: t.kind == "op" and t.text in ("←", "<-", "="))
            if i != 2:
                raise PseudoError("CONSTANT は「CONSTANT 名前 ← 値」の形で書きます（例：CONSTANT Max ← 10）", n)
            nm = ident(toks[1].text)
            note_local(nm)
            emit(d, f"{nm} = {expr(toks[3:], n)}", n)
        elif u == "CALL":
            if len(toks) < 2:
                raise PseudoError("CALL のあとに PROCEDURE の名前を書こう", n)
            if len(toks) == 2:
                emit(d, ident(toks[1].text) + "()", n)
            else:
                emit(d, ident(toks[1].text) + expr(toks[2:], n), n)
        elif u == "RETURN":
            if not cur_func():
                raise PseudoError("RETURN は FUNCTION の中でだけ使えます", n)
            emit(d, "return " + expr(toks[1:], n, "返す値") if len(toks) > 1 else "return", n)
        elif u == "OPENFILE":
            i = find_top(toks, lambda t: t.kind == "id" and t.up == "FOR")
            if i < 0 or i + 1 >= len(toks) or toks[i + 1].up not in ("READ", "WRITE", "APPEND"):
                raise PseudoError('OPENFILE は「OPENFILE "data.txt" FOR READ」（または FOR WRITE）の形で書きます', n)
            if toks[i + 1].up == "APPEND":
                warns.append((n, "シラバスのファイルのモードは READ と WRITE だけです（APPEND は試験では使わない）"))
            emit(d, f"_OPENFILE({fname(toks[1:i], n)}, {toks[i + 1].up!r})", n)
        elif u == "READFILE":
            parts = split_top(toks[1:], ",")
            if len(parts) != 2:
                raise PseudoError('READFILE は「READFILE "data.txt", 変数」の形で書きます', n)
            tg = target(parts[1], n)
            base = ident(parts[1][0].text)
            note_assign(base)
            emit(d, f"{tg} = _READFILE({fname(parts[0], n)}, {types.get(base) or None!r})", n)
        elif u == "WRITEFILE":
            parts = split_top(toks[1:], ",")
            if len(parts) != 2:
                raise PseudoError('WRITEFILE は「WRITEFILE "data.txt", 値」の形で書きます', n)
            emit(d, f"_WRITEFILE({fname(parts[0], n)}, {expr(parts[1], n)})", n)
        elif u == "CLOSEFILE":
            emit(d, f"_CLOSEFILE({fname(toks[1:], n)})", n)
        elif u in STMT_KW:
            raise PseudoError(f"{t0.text} は、ここには書けません", n)
        else:
            i = find_top(toks, lambda t: t.kind == "op" and t.text in ("←", "<-", "="))
            if i <= 0:
                if t0.kind == "id" and len(toks) > 1 and toks[1].text == "(":
                    raise PseudoError(f"PROCEDURE を呼ぶ時は「CALL {t0.text}(...)」のように CALL を付けます", n)
                if t0.kind == "id" and t0.up in ("ENDIF", "END"):
                    raise PseudoError("END IF のようなスペースはいらないよ。ENDIF と続けて書こう", n)
                raise PseudoError(f"この行の意味がわかりません。代入は「変数 ← 値」、表示は「OUTPUT 値」と書きます", n)
            if toks[i].text == "=":
                warns.append((n, "代入は = ではなく ← （または <-）で書くのが Cambridge 式です。試験では ← を使おう"))
            tg = target(toks[:i], n)
            base = ident(toks[0].text)
            note_assign(base)
            val = expr(toks[i + 1:], n, '入れる値')
            typ = types.get(base)
            if typ in ("INTEGER", "REAL", "STRING", "CHAR", "BOOLEAN"):
                val = f"_as({typ!r}, {val}, {toks[0].text!r})"
            emit(d, f"{tg} = {val}", n)

    def note_local(nm):
        f = cur_func()
        if f is not None:
            f["locals"].add(nm)

    def fname(toks, n):
        if not toks:
            raise PseudoError("ファイルの名前を書こう", n)
        return expr(toks, n, "ファイルの名前")

    def params(toks, n):
        # (A : INTEGER, BYREF B : STRING)
        names = []
        if not toks:
            return names
        if toks[0].text != "(" or toks[-1].text != ")":
            raise PseudoError("引数は ( ) の中に書きます（例：PROCEDURE Show(Name : STRING)）", n)
        inner = toks[1:-1]
        if not inner:
            return names
        for p in split_top(inner, ","):
            p = [t for t in p if not (t.kind == "id" and t.up in ("BYREF", "BYVAL"))]
            if not p or p[0].kind != "id":
                raise PseudoError("引数の名前が書かれていません", n)
            nm = ident(p[0].text)
            if len(p) >= 3 and p[1].text == ":":
                types[nm] = p[2].up
            names.append(nm)
        return names

    for text, n in lines:
        toks = tokenize(text, n)
        if not toks:
            continue
        t0 = toks[0]
        u = t0.up if t0.kind == "id" else ""
        # END IF などのスペース入りを受け付ける
        if u == "END" and len(toks) > 1 and toks[1].kind == "id":
            u = "END" + toks[1].up
            toks = [Tok("id", u)] + toks[2:]
        if u == "ELSE" and len(toks) > 1 and toks[1].kind == "id" and toks[1].up == "IF":
            warns.append((n, "ELSE IF は Cambridge の疑似コードにはありません。試験では IF の中に IF を入れるか、CASE を使おう"))
            u = "ELSEIF"
            toks = [Tok("id", "ELSEIF")] + toks[2:]
        top = stack[-1] if stack else None
        d = depth()
        if t0.kind == "id" and (u in STMT_KW or u.startswith("END")) and t0.text != t0.text.upper() and not any(w[0] == n for w in warns):
            warns.append((n, f"キーワードは大文字で書くのが Cambridge 式です（{t0.text} → {t0.text.upper()}）"))

        # CASE の中の「値 : 文」
        if top and top["kind"] == "CASE" and u not in ("ENDCASE", "OTHERWISE"):
            ci = find_top(toks, lambda t: t.kind == "op" and t.text == ":")
            if ci > 0 and u not in STMT_KW:
                conds = []
                for v in split_top(toks[:ci], ","):
                    tt = split_top(v, "TO")
                    if len(tt) == 2:
                        conds.append(f"({expr(tt[0], n)} <= {top['var']} <= {expr(tt[1], n)})")
                    else:
                        conds.append(f"{top['var']} == {expr(v, n, 'CASE の値')}")
                emit(top["depth"], ("if " if top["first"] else "elif ") + " or ".join(conds) + ":", n)
                emit(top["depth"] + 1, "pass", n)
                top["first"] = False
                stmt(toks[ci + 1:], n, top["depth"] + 1)
                continue
            if top["first"]:
                raise PseudoError("CASE OF の次の行には「値 : 文」（例：1 : OUTPUT \"One\"）を書こう", n)
            stmt(toks, n, top["depth"] + 1)
            continue

        if u == "IF":
            ti = find_top(toks, lambda t: t.kind == "id" and t.up == "THEN")
            cond = toks[1:ti] if ti > 0 else toks[1:]
            emit(d, "if " + expr(cond, n, "IF の条件") + ":", n)
            emit(d + 1, "pass", n)
            stack.append({"kind": "IF", "line": n, "depth": d, "then": ti > 0, "else": False})
            if ti > 0 and ti + 1 < len(toks):
                stmt(toks[ti + 1:], n, d + 1)
        elif u == "THEN":
            if not top or top["kind"] != "IF":
                raise PseudoError("THEN の前に IF がありません", n)
            top["then"] = True
            if len(toks) > 1:
                stmt(toks[1:], n, top["depth"] + 1)
        elif u == "ELSEIF":
            if not top or top["kind"] != "IF":
                raise PseudoError("ELSE IF の前に IF がありません", n)
            ti = find_top(toks, lambda t: t.kind == "id" and t.up == "THEN")
            cond = toks[1:ti] if ti > 0 else toks[1:]
            emit(top["depth"], "elif " + expr(cond, n, "条件") + ":", n)
            emit(top["depth"] + 1, "pass", n)
            if ti > 0 and ti + 1 < len(toks):
                stmt(toks[ti + 1:], n, top["depth"] + 1)
        elif u == "ELSE":
            if not top or top["kind"] != "IF":
                raise PseudoError("ELSE の前に IF がありません（IF … THEN … ELSE … ENDIF の形にしよう）", n)
            if top["else"]:
                raise PseudoError(f"{top['line']}行目の IF に ELSE が2つあります。もう1つ条件を足したいなら、IF の中に IF を入れよう", n)
            top["else"] = True
            emit(top["depth"], "else:", n)
            emit(top["depth"] + 1, "pass", n)
            if len(toks) > 1:
                stmt(toks[1:], n, top["depth"] + 1)
        elif u == "ENDIF":
            need("IF", "ENDIF", n)
        elif u == "CASE":
            oi = find_top(toks, lambda t: t.kind == "id" and t.up == "OF")
            if oi < 0:
                raise PseudoError("CASE は「CASE OF 変数」の形で書きます", n)
            sel = toks[oi + 1:] if oi == 1 else toks[1:oi]
            var = f"_case{len(py)}"
            emit(d, f"{var} = {expr(sel, n, 'CASE で調べるもの')}", n)
            stack.append({"kind": "CASE", "line": n, "depth": d, "var": var, "first": True})
        elif u == "OTHERWISE":
            if not top or top["kind"] != "CASE":
                raise PseudoError("OTHERWISE は CASE の中でだけ使えます", n)
            rest = toks[1:]
            if rest and rest[0].text == ":":
                rest = rest[1:]
            if top["first"]:
                emit(top["depth"], "if True:", n)
            else:
                emit(top["depth"], "else:", n)
            emit(top["depth"] + 1, "pass", n)
            top["first"] = False
            stmt(rest, n, top["depth"] + 1)
        elif u == "ENDCASE":
            need("CASE", "ENDCASE", n)
        elif u == "FOR":
            ai = find_top(toks, lambda t: t.kind == "op" and t.text in ("←", "<-", "="))
            toi = find_top(toks, lambda t: t.kind == "id" and t.up == "TO")
            if ai != 2 or toi < 0:
                raise PseudoError("FOR は「FOR Count ← 1 TO 10」の形で書きます", n)
            si = find_top(toks, lambda t: t.kind == "id" and t.up == "STEP")
            v = ident(toks[1].text)
            a = expr(toks[3:toi], n, "はじめの数")
            b = expr(toks[toi + 1:si if si > 0 else len(toks)], n, "おわりの数")
            st = expr(toks[si + 1:], n, "STEP の数") if si > 0 else "1"
            note_assign(v)
            emit(d, f"for {v} in _range({a}, {b}, {st}):", n)
            emit(d + 1, "pass", n)
            stack.append({"kind": "FOR", "line": n, "depth": d, "var": v, "name": toks[1].text})
        elif u == "NEXT":
            b = need("FOR", "NEXT", n)
            if len(toks) > 1 and ident(toks[1].text) != b["var"]:
                raise PseudoError(f"NEXT {toks[1].text} になっていますが、{b['line']}行目の FOR は {b['name']} です", n)
        elif u == "REPEAT":
            emit(d, "while True:", n)
            emit(d + 1, "pass", n)
            stack.append({"kind": "REPEAT", "line": n, "depth": d})
        elif u == "UNTIL":
            b = need("REPEAT", "UNTIL", n)
            emit(b["depth"] + 1, "if " + expr(toks[1:], n, "UNTIL の条件") + ": break", n)
        elif u == "WHILE":
            di = find_top(toks, lambda t: t.kind == "id" and t.up == "DO")
            cond = toks[1:di] if di > 0 else toks[1:]
            emit(d, "while " + expr(cond, n, "WHILE の条件") + ":", n)
            emit(d + 1, "pass", n)
            stack.append({"kind": "WHILE", "line": n, "depth": d})
        elif u == "ENDWHILE":
            need("WHILE", "ENDWHILE", n)
        elif u in ("PROCEDURE", "FUNCTION"):
            if stack:
                raise PseudoError(f"{u} は、ほかの IF や FOR の外（プログラムのいちばん外側）に書きます", n)
            if len(toks) < 2 or toks[1].kind != "id":
                raise PseudoError(f"{u} のあとに名前を書こう", n)
            ri = find_top(toks, lambda t: t.kind == "id" and t.up == "RETURNS")
            if u == "FUNCTION" and ri < 0:
                raise PseudoError("FUNCTION には「RETURNS 型」が必要です（例：FUNCTION Square(N : INTEGER) RETURNS INTEGER）", n)
            ps = params(toks[2:ri if ri > 0 else len(toks)], n)
            emit(d, f"def {ident(toks[1].text)}({', '.join(ps)}):", n)
            gl = len(py)
            emit(d + 1, "pass", n)
            stack.append({"kind": u, "line": n, "depth": d, "params": set(ps), "locals": set(), "assigned": set(), "gl": gl})
        elif u in ("ENDPROCEDURE", "ENDFUNCTION"):
            b = need(u[3:], u, n)
            g = sorted((b["assigned"] & top_names) - b["params"] - b["locals"])
            if g:
                py[b["gl"]][1] = "global " + ", ".join(g)
        elif u in ("ENDFOR",):
            raise PseudoError("FOR の終わりは ENDFOR ではなく「NEXT 変数」と書きます", n)
        elif u in ("ENDREPEAT",):
            raise PseudoError("REPEAT の終わりは「UNTIL 条件」と書きます", n)
        else:
            stmt(toks, n, d)

    if stack:
        b = stack[-1]
        raise PseudoError(f"{b['line']}行目の {b['kind']} が {CLOSER[b['kind']]} で閉じられていません", b["line"])

    code = []
    lmap = {}
    for i, (d, c, n) in enumerate(py, 1):
        code.append("    " * d + c)
        lmap[i] = n
    return "\n".join(code), lmap, warns
`;
