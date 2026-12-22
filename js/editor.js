// コードを書く場所（エディタ）と、実行結果を出す場所（コンソール）
import * as py from "./runner.js";
import { explain, findZenkaku, fixZenkaku } from "./errors.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const KW = "if|elif|else|for|while|in|def|return|import|from|as|and|or|not|break|continue|pass|True|False|None|try|except|finally|class|with|lambda|global|is";
const BI = "print|input|int|str|float|len|range|type|sum|max|min|list|abs|round|sorted|bool|dict|set|enumerate";
const TOK = new RegExp(
  `(#[^\\n]*)|("""[\\s\\S]*?(?:"""|$)|'''[\\s\\S]*?(?:'''|$)|[fF]?"(?:\\\\.|[^"\\\\\\n])*"?|[fF]?'(?:\\\\.|[^'\\\\\\n])*'?)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${KW})\\b|\\b(${BI})\\b(?=\\s*\\()`,
  "g"
);

const PKW = "DECLARE|CONSTANT|INPUT|OUTPUT|IF|THEN|ELSE|ENDIF|CASE|OF|OTHERWISE|ENDCASE|FOR|TO|STEP|NEXT|REPEAT|UNTIL|WHILE|DO|ENDWHILE|PROCEDURE|ENDPROCEDURE|FUNCTION|ENDFUNCTION|RETURNS|RETURN|CALL|AND|OR|NOT|MOD|DIV|TRUE|FALSE|ARRAY|INTEGER|REAL|STRING|CHAR|BOOLEAN|OPENFILE|READFILE|WRITEFILE|CLOSEFILE|READ|WRITE|APPEND|BYREF|BYVAL";
const PBI = "LENGTH|LCASE|UCASE|SUBSTRING|ROUND|RANDOM|INT|EOF|LEFT|RIGHT|MID";
const PTOK = new RegExp(`(\\/\\/[^\\n]*)|("[^"\\n]*"?|'[^'\\n]*'?)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${PKW})\\b|\\b(${PBI})\\b(?=\\s*\\()|(←|<-)`, "gi");

function highlight(code, lang) {
  if (lang === "pseudo") {
    let out = "", last = 0;
    code.replace(PTOK, (m, c, s, n, kw, bi, ar, i) => {
      out += esc(code.slice(last, i));
      out += `<span class="${c ? "c" : s ? "s" : n ? "n" : kw ? "kw" : bi ? "bi" : "ar"}">${esc(m)}</span>`;
      last = i + m.length;
      return m;
    });
    return out + esc(code.slice(last)) + "\n ";
  }
  let out = "";
  let last = 0;
  code.replace(TOK, (m, c, s, n, kw, bi, i) => {
    out += esc(code.slice(last, i));
    const cls = c ? "c" : s ? "s" : n ? "n" : kw ? "kw" : "bi";
    out += `<span class="${cls}">${esc(m)}</span>`;
    last = i + m.length;
    return m;
  });
  return out + esc(code.slice(last)) + "\n ";
}

// いま動いているセッション（同時に動かせるのは1つだけ）
let active = null;

export function stopActive(msg) {
  if (active) active.end(msg);
}

export function createEditor(host, { code = "", file, onChange, extraButtons = "", lang = "python" } = {}) {
  file = file || (lang === "pseudo" ? "pseudocode.txt" : "main.py");
  const original = code;
  host.innerHTML = `
  <div class="ed">
    <div class="ed-top">
      <span class="fn">${esc(file)} ・ <span class="lc">0</span>行</span>
      ${extraButtons}
      <button class="reset" type="button" title="最初のコードに戻す">↺ もとに戻す</button>
      <button class="stop" type="button" hidden>■ 停止</button>
      <button class="run" type="button">▶ 実行</button>
    </div>
    <div class="ed-scroll"><div class="ed-body">
      <pre class="ln" aria-hidden="true"></pre>
      <div class="ed-area"><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Pythonのコード"></textarea></div>
    </div></div>
    <div class="keybar" aria-label="記号の入力">${(lang === "pseudo" ? ["←", "<>", '"', ":", "(", ")", "[", "]", ",", "=", "<", ">", "+", "*"] : ['(', ')', '"', ':', '=', '+', '[', ']', '{', '}', '_', '#', ',', '*']).map((k) => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join("")}<button type="button" data-k="    " title="スペース4つ">⇥</button></div>
    <div class="zk" hidden></div>
    <div class="cw" hidden></div>
    <div class="gm" hidden>
      <canvas class="gm-cv" aria-label="ゲーム画面"></canvas>
      <div class="gm-text" aria-live="polite"></div>
      <button type="button" class="gm-again" hidden>↺ もう一度あそぶ</button>
      <div class="gm-pad">${[["left", "←"], ["up", "↑"], ["down", "↓"], ["right", "→"], ["space", "スペース"]].map(([k, l]) => `<button type="button" data-key="${k}" aria-label="${k}">${l}</button>`).join("")}</div>
      <div class="gm-help">パソコンはキーボードでも動かせます。マスをタップ（クリック）すると on_click() が呼ばれます。</div>
    </div>
    <div class="con" hidden>
      <div class="con-head"><span>実行結果</span><span class="con-state"></span></div>
      <pre class="con-out" aria-live="polite"></pre>
    </div>
    <div class="err" hidden></div>
  </div>`;

  const $ = (s) => host.querySelector(s);
  const ta = $("textarea"), hl = $(".hl"), ln = $(".ln");
  const runBtn = $(".run"), stopBtn = $(".stop"), resetBtn = $(".reset");
  const lc = $(".lc"), gm = $(".gm"), cv = $(".gm-cv"), gmText = $(".gm-text");
  const cw = $(".cw");
  const zk = $(".zk"), con = $(".con"), out = $(".con-out"), errBox = $(".err"), conState = $(".con-state");
  ta.value = code;
  let badLine = null;

  function paint() {
    const v = ta.value;
    hl.innerHTML = highlight(v, lang);
    const n = v.split("\n").length;
    let h = "";
    for (let i = 1; i <= n; i++) h += `<span${i === badLine ? ' class="bad"' : ""}>${i}</span>`;
    ln.innerHTML = h;
    lc.textContent = v.split("\n").filter((l) => l.trim() && !l.trim().startsWith(lang === "pseudo" ? "//" : "#")).length;
  }
  let zkTimer = 0;
  function checkZk() {
    const f = findZenkaku(ta.value, lang);
    if (!f.length) { zk.hidden = true; return; }
    const first = f[0];
    zk.hidden = false;
    zk.innerHTML = `<span>${first.line}行目に全角の「${esc(first.ch)}」があるよ。コードは半角で書こう${f.length > 1 ? `（ほかに${f.length - 1}か所）` : ""}</span><button type="button">半角に直す</button>`;
    zk.querySelector("button").onclick = () => { setCode(fixZenkaku(ta.value)); ta.focus(); };
  }
  function changed() {
    badLine = null;
    paint();
    clearTimeout(zkTimer);
    zkTimer = setTimeout(checkZk, 300);
    onChange && onChange(ta.value);
  }
  function setCode(v) {
    ta.value = v;
    changed();
  }
  function insert(text) {
    ta.focus();
    if (!document.execCommand("insertText", false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
      changed();
    }
  }

  ta.addEventListener("input", changed);
  ta.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    const v = ta.value, s = ta.selectionStart;
    const lineStart = v.lastIndexOf("\n", s - 1) + 1;
    const before = v.slice(lineStart, s);
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      insert("    ");
    } else if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      const sp = v.slice(lineStart).match(/^ {1,4}/);
      if (sp) {
        ta.setSelectionRange(lineStart, lineStart + sp[0].length);
        insert("");
      }
    } else if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      let ind = before.match(/^ */)[0];
      if (lang === "pseudo" ? /^\s*(IF|ELSE|THEN|FOR|WHILE|REPEAT|CASE|PROCEDURE|FUNCTION|OTHERWISE)\b/i.test(before) && !/\b(ENDIF|NEXT|ENDWHILE|ENDCASE|ENDPROCEDURE|ENDFUNCTION)\b/i.test(before) : /:\s*(#.*)?$/.test(before)) ind += "    ";
      insert("\n" + ind);
    } else if (e.key === "Backspace" && s === ta.selectionEnd && /^ +$/.test(before) && before.length % 4 === 0) {
      e.preventDefault();
      ta.setSelectionRange(s - 4, s);
      insert("");
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      start();
    }
  });
  host.querySelector(".keybar").addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    insert(b.dataset.k);
  });
  resetBtn.onclick = () => {
    if (ta.value !== original && !confirmReset()) return;
    setCode(original);
  };
  function confirmReset() {
    // confirm() が使えない環境もあるので、2回押しで確認する
    if (resetBtn.dataset.sure) { delete resetBtn.dataset.sure; resetBtn.textContent = "↺ もとに戻す"; return true; }
    resetBtn.dataset.sure = "1";
    resetBtn.textContent = "もう一度押すと戻ります";
    setTimeout(() => { delete resetBtn.dataset.sure; resetBtn.textContent = "↺ もとに戻す"; }, 3000);
    return false;
  }

  // ── 実行 ──
  let session = null;

  function setRunning(on) {
    runBtn.hidden = on;
    stopBtn.hidden = !on;
  }
  function append(text, cls) {
    if (cls) {
      const sp = document.createElement("span");
      sp.className = cls;
      sp.textContent = text;
      out.appendChild(sp);
    } else out.appendChild(document.createTextNode(text));
    out.scrollTop = out.scrollHeight;
  }
  function showWarns(w) {
    if (!w || !w.length) { cw.hidden = true; return; }
    cw.hidden = false;
    cw.innerHTML = `<b>Cambridge式メモ</b>（動きはしますが、試験ではこう書こう）` + w.slice(0, 4).map(([n, m]) => `<div>${n}行目：${esc(m)}</div>`).join("") + (w.length > 4 ? `<div>ほかに${w.length - 4}か所</div>` : "");
  }
  function showError(err) {
    const ex = explain(err, ta.value);
    badLine = ex.line || null;
    paint();
    errBox.hidden = false;
    errBox.innerHTML = `<b>⚠ ${ex.line ? `${ex.line}行目：` : ""}${esc(ex.title)}</b><p>${ex.body}</p>${err.type === "PseudoError" ? "" : `<details><summary>英語のエラーメッセージ（原文）</summary><pre>${esc(err.text || err.type + ": " + err.msg)}</pre></details>`}`;
  }

  async function exec(sess) {
    let received = 0;
    conState.textContent = "実行中…";
    const res = await py.run(sess.code, {
      lang,
      answers: sess.answers,
      seed: sess.seed,
      game: {
        onOut: (t) => { if (session === sess) { append(t); sess.shown += t.length; if (sess.shown > 30000) sess.end("表示が多すぎるので止めました。"); } },
        onFrame: (f) => { if (session === sess && sess.onFrame) sess.onFrame(f); },
        onError: (err) => { if (session === sess) { sess.game && sess.game(); sess.game = null; showError(err); sess.end(null, "エラーで止まりました"); } },
      },
      onOut: (t) => {
        if (session !== sess) return;
        const from = received;
        received += t.length;
        if (received > sess.printed) {
          const chunk = t.slice(Math.max(0, sess.printed - from));
          sess.printed = received;
          sess.shown += chunk.length;
          append(chunk);
          if (sess.shown > 30000) {
            py.stop();
            sess.end("表示が多すぎるので止めました。終わらないループになっていないか見てみよう。");
          }
        }
      },
    });
    if (session !== sess) return;
    showWarns(res.warns);
    if (res.status === "need") {
      conState.textContent = "入力を待っています";
      askInput(sess);
    } else if (res.status === "error") {
      showError(res.error);
      sess.end(null, "エラーで止まりました");
    } else if (res.status === "game") {
      startGame(sess, res);
    } else if (res.status === "stopped") {
      sess.end("（止めました）");
    } else {
      sess.end(null, "おわり");
    }
  }

  function askInput(sess) {
    const form = document.createElement("form");
    form.className = "con-in";
    form.innerHTML = `<input type="text" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="入力"><button type="submit">送る</button>`;
    out.appendChild(form);
    if (!sess.hinted) {
      sess.hinted = true;
      const h = document.createElement("span");
      h.className = "con-hint";
      h.textContent = "↑ ここに入力して Enter（または「送る」）";
      form.after(h);
      sess.hintEl = h;
    }
    const inp = form.querySelector("input");
    setTimeout(() => { inp.focus({ preventScroll: true }); form.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 30);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (session !== sess) return;
      const v = inp.value;
      form.remove();
      if (sess.hintEl) { sess.hintEl.remove(); sess.hintEl = null; }
      append(v + "\n", "echo");
      sess.answers.push(v);
      exec(sess);
    };
  }

  // ── ゲーム画面 ──
  const PAL = { red: "#ff5a4e", blue: "#4f8df7", green: "#3cbf6b", yellow: "#ffd43b", orange: "#ff9f43", purple: "#a66cff", cyan: "#3fd0e0", pink: "#ff7eb6", gray: "#8a94a8", grey: "#8a94a8", white: "#f4f6fb", black: "#26324f", brown: "#a0703c" };
  const col = (c) => PAL[String(c).toLowerCase()] || c;
  let size = 30;
  function draw(f) {
    const avail = Math.max(120, gm.clientWidth - 24);
    const maxH = Math.min(520, window.innerHeight * 0.62);
    size = Math.max(12, Math.min(64, Math.floor(avail / f.cols), Math.floor(maxH / f.rows)));
    const dpr = window.devicePixelRatio || 1;
    const w = f.cols * size, h = f.rows * size;
    if (cv.width !== w * dpr || cv.height !== h * dpr) {
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = w + "px"; cv.style.height = h + "px";
    }
    const x = cv.getContext("2d");
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = "#0a1222";
    x.fillRect(0, 0, w, h);
    const r = Math.max(2, size * 0.18), p = Math.max(1, size * 0.06);
    const rect = (cx, cy) => { x.beginPath(); x.roundRect(cx * size + p, cy * size + p, size - 2 * p, size - 2 * p, r); x.fill(); };
    x.fillStyle = "#16233f";
    for (let yy = 0; yy < f.rows; yy++) for (let xx = 0; xx < f.cols; xx++) rect(xx, yy);
    for (const [cx, cy, c, t, tc] of f.cells) {
      if (c) { x.fillStyle = col(c); rect(cx, cy); }
      if (t) {
        x.fillStyle = col(tc || "white");
        x.font = `800 ${Math.round(size * (t.length > 1 ? 0.42 : 0.62))}px "M PLUS Rounded 1c", sans-serif`;
        x.textAlign = "center"; x.textBaseline = "middle";
        x.fillText(t, cx * size + size / 2, cy * size + size / 2 + 1);
      }
    }
    gmText.textContent = f.text || "";
    gmText.hidden = !f.text;
  }
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", " ": "space" };
  function startGame(sess, res) {
    sess.drew = true;
    gm.hidden = false;
    let frame = res.frame;
    draw(frame);
    setTimeout(() => gm.scrollIntoView({ block: "nearest", behavior: "smooth" }), 50);
    // コードの中に "left" などが書いてあるキーのボタンだけ出す（1つもなければ全部出す）
    const used = new Set([...sess.code.matchAll(/["'](left|right|up|down|space)["']/g)].map((m) => m[1]));
    gm.querySelectorAll(".gm-pad button").forEach((b) => (b.hidden = used.size > 0 && !used.has(b.dataset.key)));
    gm.querySelector(".gm-pad").hidden = !res.has.includes("on_key");
    gm.querySelector(".gm-help").hidden = !res.has.length;
    const again = gm.querySelector(".gm-again");
    again.hidden = !res.has.length;
    again.classList.remove("big");
    again.textContent = "↺ 最初から";
    again.onclick = () => start();
    const overNow = (f) => {
      if (!f.over) return false;
      again.textContent = "↺ もう一度あそぶ";
      again.classList.add("big");
      again.hidden = false;
      if (session === sess) sess.end(null, "ゲームオーバー");
      return true;
    };
    if (!res.has.length) {
      sess.end(null, "おわり（ゲーム画面に絵をかきました）");
      return;
    }
    conState.textContent = "ゲーム中（■停止で終わり）";
    // コードを書く場所にカーソルがあると矢印キーが届かないので、ゲーム画面に移す
    cv.tabIndex = 0;
    if (document.activeElement === ta) cv.focus({ preventScroll: true });
    const onKey = (e) => {
      const k = KEYS[e.key];
      if (!k || e.target.closest("textarea, input, select")) return;
      e.preventDefault();
      py.gameSend({ type: "key", key: k });
    };
    const onPad = (e) => {
      const b = e.target.closest("button[data-key]");
      if (!b) return;
      e.preventDefault();
      py.gameSend({ type: "key", key: b.dataset.key });
    };
    const onTap = (e) => {
      const r = cv.getBoundingClientRect();
      const cx = Math.floor((e.clientX - r.left) / size), cy = Math.floor((e.clientY - r.top) / size);
      if (cx >= 0 && cy >= 0 && cx < frame.cols && cy < frame.rows) py.gameSend({ type: "click", x: cx, y: cy });
    };
    const onResize = () => draw(frame);
    window.addEventListener("keydown", onKey);
    gm.querySelector(".gm-pad").addEventListener("pointerdown", onPad);
    cv.addEventListener("pointerdown", onTap);
    window.addEventListener("resize", onResize);
    sess.game = () => {
      window.removeEventListener("keydown", onKey);
      gm.querySelector(".gm-pad").removeEventListener("pointerdown", onPad);
      cv.removeEventListener("pointerdown", onTap);
      window.removeEventListener("resize", onResize);
    };
    sess.onFrame = (f) => { frame = f; draw(f); overNow(f); };
    overNow(frame);
  }

  function start() {
    if (active) active.end("（ほかのコードを実行したので止めました）");
    const sess = {
      code: ta.value,
      answers: [],
      seed: (Math.random() * 1e9) | 0,
      printed: 0,
      shown: 0,
      end(msg, state) {
        if (session !== sess) return;
        if (py.isRunning()) py.stop();
        if (sess.game) { py.gameHalt(); sess.game(); sess.game = null; }
        session = null;
        if (active === sess) active = null;
        out.querySelectorAll(".con-in").forEach((f) => f.remove());
        if (sess.hintEl) sess.hintEl.remove();
        if (msg) append((out.textContent && !out.textContent.endsWith("\n") ? "\n" : "") + msg + "\n", "sys");
        conState.textContent = state || "";
        if (!out.textContent && !msg && !sess.drew) append("（何も表示されませんでした。print() を使うと結果が出ます）", "sys");
        setRunning(false);
      },
    };
    session = sess;
    active = sess;
    badLine = null;
    paint();
    errBox.hidden = true;
    cw.hidden = true;
    con.hidden = false;
    out.textContent = "";
    gm.hidden = true;
    setRunning(true);
    if (py.getStatus() !== "ready") {
      conState.textContent = "Pythonを準備中…（はじめは少し時間がかかります）";
    }
    exec(sess);
  }

  runBtn.onclick = start;
  stopBtn.onclick = () => session && session.end("（止めました）");

  paint();
  checkZk();

  return {
    get code() { return ta.value; },
    // 実行結果の文字（サイトからのお知らせは入れない）
    get output() {
      const c = out.cloneNode(true);
      c.querySelectorAll(".sys, .con-hint, .con-in").forEach((x) => x.remove());
      return c.textContent;
    },
    setCode,
    showError,
    clearOutput() { errBox.hidden = true; con.hidden = true; badLine = null; paint(); },
    el: host,
  };
}
