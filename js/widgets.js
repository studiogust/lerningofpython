// 課題完成編で使う部品：課題プリント・翻訳ドリル・1行ずつ実行・バブルソートの1手ずつ・テスト記録・チェック表・ファイル保存
import { createEditor, esc } from "./editor.js";

const mk = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; };

// ── ファイルとして保存 ──
export function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function saveBar(host, ed, base, ext = "py") {
  host.innerHTML = `<div class="savebar"><button class="btn" type="button" data-s="code">⬇ プログラムを保存（.${ext}）</button><button class="btn" type="button" data-s="out">⬇ 実行結果を保存（.txt）</button><span class="save-msg" aria-live="polite"></span></div>`;
  const msg = host.querySelector(".save-msg");
  host.querySelector('[data-s="code"]').onclick = () => {
    if (!ed.code.trim()) { msg.textContent = "まだ何も書かれていないよ"; return; }
    download(`${base}.${ext}`, ed.code.replace(/\s*$/, "\n"));
    msg.textContent = `${base}.${ext} を保存したよ`;
  };
  host.querySelector('[data-s="out"]').onclick = () => {
    const o = ed.output;
    if (!o.trim()) { msg.textContent = "先に ▶ 実行 して、結果を出してから押してね"; return; }
    download(`${base}_test_output.txt`, `Test output: ${base}.${ext}\nDate: ${today()}\n----------------------------------------\n${o.replace(/\s*$/, "\n")}`);
    msg.textContent = `${base}_test_output.txt を保存したよ`;
  };
}

// ── 英語の課題プリント（押すと日本語が出る） ──
function sheet(host, b) {
  host.innerHTML = `<div class="sheet"><div class="sheet-t">${esc(b.title)}</div><p class="sheet-h">行を押すと、日本語と「つまり何をするか」が出ます</p>
    ${b.lines.map(([e, j, d]) => `<button type="button" aria-expanded="false"><span class="e" lang="en">${esc(e)}</span><span class="j" hidden>${esc(j)}<b>→ ${esc(d)}</b></span></button>`).join("")}</div>`;
  host.querySelectorAll("button").forEach((x) => (x.onclick = () => {
    const j = x.querySelector(".j");
    j.hidden = !j.hidden;
    x.setAttribute("aria-expanded", !j.hidden);
  }));
}

// ── 1行ずつ翻訳 ──
function drill(host, b) {
  let k = 0;
  const lines = [];
  host.innerHTML = `<div class="drill"><div class="w-t">${esc(b.title)}<span class="cnt"></span></div><div class="d-q"></div><div class="d-done"></div></div>`;
  const q = host.querySelector(".d-q"), done = host.querySelector(".d-done"), cnt = host.querySelector(".cnt");
  const isCode = b.from === "疑似コード";
  function next() {
    cnt.textContent = `${Math.min(k + 1, b.rows.length)} / ${b.rows.length}`;
    if (k >= b.rows.length) {
      q.innerHTML = `<p class="d-ok">◎ ${esc(b.done)}</p>`;
      done.innerHTML = "";
      if (isCode) {
        const h = document.createElement("div");
        q.appendChild(h);
        createEditor(h, { code: (b.pre || "") + lines.join("\n") + (b.post || ""), file: "translated.py" });
      }
      const again = mk('<button type="button" class="btn">↺ もう一度やる</button>');
      again.onclick = () => { k = 0; lines.length = 0; done.innerHTML = ""; next(); };
      q.appendChild(again);
      return;
    }
    const r = b.rows[k];
    q.innerHTML = `<div class="d-from"><span>${esc(b.from)}</span><code>${esc(r.ps.trim())}</code></div>
      <div class="choices">${r.c.map((c, i) => `<button type="button" data-i="${i}"${isCode ? "" : ' class="ja"'}>${esc(c.trim())}</button>`).join("")}</div><div class="why" hidden></div>`;
    const why = q.querySelector(".why");
    q.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => {
      if (q.querySelector(".ok")) return;
      if (+x.dataset.i !== r.a) {
        x.classList.add("ng");
        why.hidden = false;
        why.innerHTML = '<b class="ng">× ちがうよ。</b> もう一度くらべてみよう。';
        return;
      }
      x.classList.add("ok");
      why.hidden = false;
      why.innerHTML = `<b>○ 正解！</b> ${esc(r.why)}<div><button type="button" class="btn main">つぎへ →</button></div>`;
      if (isCode) {
        if (!r.skip) lines.push(r.c[r.a]);
        done.innerHTML = lines.length ? `<div class="d-sofar">ここまでの Python</div><pre class="sample">${esc(lines.join("\n"))}</pre>` : "";
      }
      const nb = why.querySelector("button");
      nb.onclick = () => { k++; next(); };
    }));
  }
  next();
}

// ── 1行ずつ実行（変数の変化とトレース表） ──
function steps(host, b) {
  let k = -1;
  host.innerHTML = `<div class="steps"><div class="w-t">${esc(b.title)}<span class="cnt"></span></div>
    <div class="st-g"><pre class="st-code">${b.code.map((l, i) => `<span data-l="${i}">${esc(l)}</span>`).join("")}</pre><div class="st-vars"></div></div>
    <p class="st-note" aria-live="polite"></p>
    <div class="st-btns"><button type="button" class="btn" data-a="0">↺ 最初から</button><button type="button" class="btn" data-a="-1">← もどる</button><button type="button" class="btn main" data-a="1">つぎへ →</button></div>
    <details class="st-tr"><summary>トレース表（変わった所だけ書く）</summary><div class="tbl"></div></details></div>`;
  const $ = (s) => host.querySelector(s);
  function paint() {
    const cur = k >= 0 ? b.steps[k] : null;
    $(".cnt").textContent = `${k + 1} / ${b.steps.length}`;
    host.querySelectorAll("[data-l]").forEach((x) => x.classList.toggle("on", !!cur && +x.dataset.l === cur[0]));
    const prev = k > 0 ? b.steps[k - 1][1] : {};
    $(".st-vars").innerHTML = b.cols.map((c) => {
      const v = cur ? cur[1][c] : undefined;
      const same = String(prev[c]) === String(v);
      return `<div class="${v === undefined ? "none" : same ? "" : "chg"}"><span>${esc(c)}</span><b>${v === undefined ? "まだない" : esc(v)}</b></div>`;
    }).join("");
    $(".st-note").textContent = cur ? cur[2] : "「つぎへ」を押すと、1行目から動きます。押す前に、どうなるか予想しよう。";
    const cell = (i, c) => {
      const v = b.steps[i][1][c], p = i ? b.steps[i - 1][1][c] : undefined;
      return v === undefined || (String(v) === String(p) && c !== "表示") ? "" : esc(v);
    };
    $(".tbl").innerHTML = `<table><thead><tr><th>行</th>${b.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${b.steps.slice(0, k + 1).map((s, i) => `<tr><td>${s[0] + 1}</td>${b.cols.map((c) => `<td>${cell(i, c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    $('[data-a="-1"]').disabled = k < 0;
    $('[data-a="1"]').disabled = k >= b.steps.length - 1;
  }
  host.querySelectorAll("[data-a]").forEach((x) => (x.onclick = () => {
    const a = +x.dataset.a;
    k = a ? Math.max(-1, Math.min(b.steps.length - 1, k + a)) : -1;
    paint();
  }));
  paint();
}

// ── バブルソートを1手ずつ（予想 → トレース表） ──
export function sortMoves(data) {
  const a = [...data], out = [];
  let last = a.length - 1, pass = 1, swapped = true;
  while (swapped && last > 0) {
    swapped = false;
    for (let i = 0; i < last; i++) {
      const L = a[i], R = a[i + 1], sw = L > R;
      const before = [...a];
      if (sw) { a[i] = R; a[i + 1] = L; swapped = true; }
      out.push({ pass, i, L, R, sw, before, after: [...a], last });
    }
    last--;
    pass++;
  }
  return out;
}
function sorttrace(host, b) {
  let which = 0, moves, k, good, answered;
  host.innerHTML = `<div class="steps bt"><div class="w-t">バブルソートを1手ずつ<span class="cnt"></span></div>
    <div class="bt-p">${b.presets.map(([n], i) => `<button type="button" data-p="${i}">${esc(n)}</button>`).join("")}</div>
    <div class="bt-cells"></div><p class="st-note" aria-live="polite"></p><div class="st-btns"></div>
    <div class="tbl"></div></div>`;
  const $ = (s) => host.querySelector(s);
  function load(i) {
    which = i; moves = sortMoves(b.presets[i][1]); k = 0; good = 0; answered = false;
    host.querySelectorAll("[data-p]").forEach((x) => x.classList.toggle("on", +x.dataset.p === i));
    paint();
  }
  function paint(ok) {
    const end = k >= moves.length;
    const m = end ? moves[moves.length - 1] : moves[k];
    const arr = end || answered ? m.after : m.before;
    $(".cnt").textContent = end ? "完了" : `${m.pass}周目 ・ ${k + 1} / ${moves.length}`;
    $(".bt-cells").innerHTML = arr.map((v, i) => `<div class="${end || i > m.last ? "fix" : i === m.i || i === m.i + 1 ? (answered && m.sw ? "sw" : "on") : ""}"><b>${esc(v)}</b><span>[${i}]</span></div>`).join("");
    const note = $(".st-note"), btns = $(".st-btns");
    if (end) {
      note.innerHTML = `<b>並べかえ完了！</b> 予想は ${moves.length}回中 ${good}回 正解。最後の周は入れかえが1回もなかったか、くらべる組がなくなったので終わりです。`;
      btns.innerHTML = '<button type="button" class="btn" data-x="re">↺ もう一度</button>';
      btns.querySelector("button").onclick = () => load(which);
    } else if (!answered) {
      note.innerHTML = `<b>${esc(m.L)}</b> と <b>${esc(m.R)}</b> をくらべます。どうする？`;
      btns.innerHTML = '<button type="button" class="btn" data-x="1">入れかえる</button><button type="button" class="btn" data-x="0">そのまま</button>';
      btns.querySelectorAll("button").forEach((x) => (x.onclick = () => {
        const right = (x.dataset.x === "1") === m.sw;
        if (right) good++;
        answered = true;
        paint(right);
      }));
    } else {
      note.innerHTML = `${ok ? '<b class="g">○ そのとおり！</b>' : '<b class="r">× おしい。</b>'} ${esc(m.L)} > ${esc(m.R)} は ${m.sw ? "True だから、入れかえる。" : m.L === m.R ? "False（同じ値）だから、そのまま。" : "False だから、そのまま。"}${m.i === m.last - 1 ? ` これで${m.pass}周目が終わり、右はしの <b>${esc(m.after[m.last])}</b> が決まりました。` : ""}`;
      btns.innerHTML = '<button type="button" class="btn main">つぎへ →</button>';
      btns.querySelector("button").onclick = () => { k++; answered = false; paint(); };
    }
    const n = end ? moves.length : answered ? k + 1 : k;
    $(".tbl").innerHTML = n ? `<table><thead><tr><th>Pass</th><th>くらべる番号</th><th>左</th><th>右</th><th>入れかえ</th><th>リスト</th></tr></thead><tbody>${moves.slice(0, n).map((r) => `<tr><td>${r.pass}</td><td>${r.i} と ${r.i + 1}</td><td>${esc(r.L)}</td><td>${esc(r.R)}</td><td>${r.sw ? "する" : "しない"}</td><td>${esc(r.after.join(", "))}</td></tr>`).join("")}</tbody></table>` : "";
  }
  host.querySelectorAll("[data-p]").forEach((x) => (x.onclick = () => load(+x.dataset.p)));
  load(0);
}

// ── テストの記録 ──
function testlog(host, b, prog, save) {
  prog.logs ??= {};
  const st = (prog.logs[b.id] ??= {});
  const f = [["data", "Test data（使ったデータ）"], ["exp", "Expected（動かす前に予想）"], ["act", "Actual（実際の結果）"]];
  host.innerHTML = `<div class="tlog"><div class="w-t">${esc(b.title)}</div>
    ${b.rows.map(([n, e, j], i) => `<fieldset><legend>${i + 1}. ${esc(n)}</legend><p lang="en">${esc(e)}<small>${esc(j)}</small></p>
      ${f.map(([k, l]) => `<label>${l}<textarea rows="2" maxlength="600" data-k="${i}-${k}">${esc(st[`${i}-${k}`] || "")}</textarea></label>`).join("")}
      <div class="tl-r" role="group" aria-label="結果"><button type="button" data-r="${i}" data-v="Pass">Pass（予想と同じ）</button><button type="button" data-r="${i}" data-v="Fail">Fail（ちがった）</button></div></fieldset>`).join("")}
    <div class="savebar"><button class="btn" type="button" data-s>⬇ テスト記録を保存（.txt）</button><span class="save-msg" aria-live="polite"></span></div></div>`;
  const mark = () => host.querySelectorAll("[data-r]").forEach((x) => { const on = st[`${x.dataset.r}-res`] === x.dataset.v; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
  host.querySelectorAll("textarea").forEach((x) => (x.oninput = () => { st[x.dataset.k] = x.value; save(); }));
  host.querySelectorAll("[data-r]").forEach((x) => (x.onclick = () => { st[`${x.dataset.r}-res`] = x.dataset.v; save(); mark(); }));
  host.querySelector("[data-s]").onclick = () => {
    const msg = host.querySelector(".save-msg");
    const used = b.rows.map((_, i) => i).filter((i) => f.some(([k]) => (st[`${i}-${k}`] || "").trim()));
    if (!used.length) { msg.textContent = "まず、1つ目のテストを書いてみよう"; return; }
    download("test_plan.txt", `${b.title}\nDate: ${today()}\n\n` + used.map((i) => `Test ${i + 1}: ${b.rows[i][0]} (${b.rows[i][1]})\n  Test data: ${st[`${i}-data`] || "-"}\n  Expected:  ${st[`${i}-exp`] || "-"}\n  Actual:    ${st[`${i}-act`] || "-"}\n  Result:    ${st[`${i}-res`] || "-"}\n`.replace(/\n(?=[^ \nT])/g, "\n             ")).join("\n"));
    msg.textContent = "test_plan.txt を保存したよ";
  };
  mark();
}

// ── チェック表 ──
function checks(host, b, prog, save) {
  prog.checks ??= {};
  const st = (prog.checks[b.id] ??= {});
  host.innerHTML = `<div class="chk">${b.list.map((t, i) => `<label><input type="checkbox" data-c="${i}"${st[i] ? " checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`;
  host.querySelectorAll("input").forEach((x) => (x.onchange = () => { st[x.dataset.c] = x.checked; save(); }));
}

const W = { sheet, drill, steps, sorttrace, testlog, checks };
export const isWidget = (t) => t in W;
export const hydrateWidget = (host, b, prog, save) => W[b.t](host, b, prog, save);
