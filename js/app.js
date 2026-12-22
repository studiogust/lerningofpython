// サイト全体の組み立て（ページの切りかえ・進み具合の保存など）
import { LESSONS, PARTS, TEMPLATES } from "./lessons.js";
import { PS_TEMPLATES } from "./igcse.js";
import { FIGS, mascot, mascotDev } from "./figs.js";
import { GAME_SOON, LINE_COMPARE } from "./games.js";
import { ERROR_DICT, explain } from "./errors.js";
import { createEditor, stopActive, esc } from "./editor.js";
import * as py from "./runner.js";
import { isWidget, hydrateWidget, saveBar } from "./widgets.js";

const app = document.getElementById("app");

// ── 進み具合（このブラウザの中だけに保存） ──
const KEY = "nyoro-python-progress-v1";
let prog = { done: {}, tries: {}, quiz: {}, play: "", fb: {} };
try { prog = { ...prog, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch {} }
// 感想を送る時の、名前のかわりの番号（この端末だけのランダムな文字）
function deviceId() {
  if (!/^[a-z0-9]{16,40}$/.test(prog.device || "")) {
    const a = new Uint8Array(12);
    crypto.getRandomValues(a);
    prog.device = Array.from(a, (x) => x.toString(36).padStart(2, "0")).join("").slice(0, 24);
    save();
  }
  return prog.device;
}
const FB_WORDS = ["", "かんたん", "ややかんたん", "ふつう", "ややむずかしい", "むずかしい"];
function feedbackBox(key) {
  const f = prog.fb[key] || {};
  return `<div class="fb" id="fb">
    <p class="fb-q">このレッスン、どうだった？</p>
    <div class="fb-scale" role="radiogroup" aria-label="むずかしさ">
      ${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="${f.rating === n}" aria-label="${FB_WORDS[n]}" data-r="${n}"${f.rating === n ? ' class="on"' : ""}>${n}</button>`).join("")}
    </div>
    <div class="fb-ends"><span>かんたん</span><span>むずかしい</span></div>
    <label class="fb-note">どこでつまずいた？（書かなくてもOK）
      <textarea maxlength="300" rows="2" placeholder="例：for の中の range がよくわからなかった">${esc(f.note || "")}</textarea>
    </label>
    <p class="fb-warn">名前や学校名など、自分のことがわかる内容は書かないでね。</p>
    <button class="btn" type="button" id="fbSend">${f.sent ? "送りなおす" : "送る"}</button>
    <span class="fb-msg" aria-live="polite">${f.sent ? "送りました。ありがとう！" : ""}</span>
  </div>`;
}
function hydrateFeedback(key) {
  const box = document.getElementById("fb");
  const msg = box.querySelector(".fb-msg");
  let rating = (prog.fb[key] || {}).rating || 0;
  box.querySelectorAll("[data-r]").forEach((b) => {
    b.onclick = () => {
      rating = +b.dataset.r;
      box.querySelectorAll("[data-r]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
      msg.textContent = FB_WORDS[rating];
    };
  });
  box.querySelector("#fbSend").onclick = async () => {
    if (!rating) { msg.textContent = "1〜5 のどれかをえらんでね"; return; }
    const note = box.querySelector("textarea").value.trim().slice(0, 300);
    const btn = box.querySelector("#fbSend");
    btn.disabled = true;
    msg.textContent = "送っています…";
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ device: deviceId(), lesson: key, rating, note }) });
      if (!r.ok) throw new Error(r.status);
      prog.fb[key] = { rating, note, sent: true };
      save();
      msg.textContent = "送りました。ありがとう！";
      btn.textContent = "送りなおす";
    } catch {
      msg.textContent = "送れませんでした。インターネットにつながっているか確かめて、もう一度おしてね";
    } finally {
      btn.disabled = false;
    }
  };
}

// ── ヘッダー ──
document.getElementById("logo").innerHTML = `${mascot(36)}<span>はじめてのPython</span>`;
const stat = document.getElementById("pystat");
py.onStatus((s) => {
  stat.className = "pystat " + s;
  stat.textContent = { idle: "Python 待機中", loading: "Python 準備中…", ready: "Python OK", error: "Python 読みこみ失敗" }[s];
});

// ── ブロックの描画 ──
const lab = (i) => LESSONS[i].label || String(i);
// 進む順番は、トップページに並んでいる順
const ORDER = PARTS.flatMap((p) => p.lessons);
function block(b, li, bi) {
  const dev = !!LESSONS[li].dev;
  if (isWidget(b.t)) return `<div data-w="${li}-${bi}"></div>`;
  switch (b.t) {
    case "lines": {
      const max = Math.max(...LINE_COMPARE.map((r) => r.n));
      return `<div class="linecount">${LINE_COMPARE.map((r) => `<div class="${r.goal ? "goal" : ""}"><span>${esc(r.name)}</span><i style="width:${Math.max(3, (r.n / max) * 100)}%"></i><span>${r.goal ? "約" : ""}${r.n}行</span></div>`).join("")}</div><p style="font-size:14px;color:var(--sub)">行数は空行とコメントを数えていません。テトリスは、このサイトの game 道具箱が画面やキー入力をやってくれるぶん、参考記事よりずっと短くなります。</p>`;
    }
    case "p": return `<p>${b.h}</p>`;
    case "h": return `<h3>${b.h}</h3>`;
    case "fig": return `<figure>${FIGS[b.f]()}</figure>`;
    case "say": return dev ? `<div class="say dev">${mascotDev(56)}<div>${b.h}</div></div>` : `<div class="say">${mascot(56)}<div>${b.h}</div></div>`;
    case "point": return `<div class="point"><div>${b.h}</div></div>`;
    case "code": return `${b.note ? `<p class="note">${b.note}</p>` : ""}<div data-ed="${li}-${bi}"></div>`;
    case "pair": return `${b.note ? `<p class="note">${b.note}</p>` : ""}<div class="pair"><div><div class="plabel"><span>疑似コード</span>Cambridge式</div><div data-ps="${li}-${bi}"></div></div><div><div class="plabel"><span>Python</span>同じ動き</div><div data-py="${li}-${bi}"></div></div></div>`;
    case "table":
      return `<div class="tbl"><table><thead><tr>${b.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "quiz": {
      const k = `${li}-${bi}`;
      return `<div class="quiz" data-quiz="${k}"><b>クイズ</b><div class="q">${b.q}</div><div class="choices">${b.c.map((c, i) => `<button type="button" data-i="${i}">${esc(c)}</button>`).join("")}</div><div class="why" hidden></div></div>`;
    }
    case "try":
      return `<section class="try${b.case ? " case" : ""}" data-try="${li}-${bi}">
        <div class="try-head"><span>${b.case ? "ケーススタディ" : "練習問題"} ${esc(b.id)}</span>${prog.tries[b.id] ? '<span class="ok">クリア済み</span>' : ""}</div>
        <div class="try-body">
          <div class="try-q"${b.ja ? ' lang="en"' : ""}>${b.q}</div>
          ${b.ja ? `<details class="try-en"><summary>日本語で確かめる</summary><p style="font-family:inherit">${esc(b.ja)}</p></details>` : ""}
          ${b.en ? `<details class="try-en"><summary>英語の授業だと、こんなふうに書かれるよ</summary><p>${esc(b.en)}</p></details>` : ""}
          <div class="try-ed"></div>
          <div class="try-tools">
            <button class="btn main" type="button" data-act="check">✓ 答え合わせ</button>
            <button class="btn" type="button" data-act="hint">ヒント</button>
            <button class="btn" type="button" data-act="answer">答えを見る</button>
          </div>
          ${b.save ? '<div class="try-save"></div>' : ""}
          <div class="try-res"></div>
        </div>
      </section>`;
    case "en":
      return `<div class="en-box"><h4>英語の問題文に慣れよう</h4>${b.list.map(([e, j]) => `<div><span class="e">${esc(e)}</span><span class="j">${esc(j)}</span></div>`).join("")}</div>`;
    case "words":
      return `<div class="words"><h4>このレッスンの英単語</h4><div class="wl">${b.list.map(([e, j, d]) => `<div><b>${esc(e)}</b><span>${esc(j)}</span>${d ? `<small>${esc(d)}</small>` : ""}</div>`).join("")}</div></div>`;
  }
  return "";
}

// ── 練習問題のチェック ──
function norm(s) {
  return s.replace(/\r/g, "").replace(/[ \t]+$/gm, "").replace(/\s+$/, "");
}
function runWithTimeout(code, answers, ms = 8000, lang = "python") {
  return new Promise((resolve) => {
    let outText = "";
    const timer = setTimeout(() => { py.stop(); resolve({ status: "timeout", out: outText }); }, ms);
    py.run(code, { answers, seed: 4242, check: true, lang, onOut: (t) => { outText += t; } }).then((r) => {
      clearTimeout(timer);
      resolve({ ...r, out: outText });
    });
  });
}
async function checkTry(b, code) {
  if (/____/.test(code)) return { ok: false, msg: "まだ <code>____</code> が残っているよ。全部書きかえてから、もう一度押してね。" };
  for (const t of b.tests) {
    const r = await runWithTimeout(t.after ? code + "\n\n# ---- 答え合わせ用 ----\n" + t.after + "\n" : code, t.in || [], 8000, b.lang || "python");
    const when = t.in && t.in.length ? `「${t.in.join("」「")}」と入力した時、` : "";
    if (r.status === "timeout") return { ok: false, msg: `${when}プログラムが終わりませんでした。終わらないループになっていないかな？` };
    if (r.status === "stopped") return { ok: false, msg: "チェックが止まりました。もう一度押してみてね。" };
    if (r.status === "need") return { ok: false, msg: `${when}もっと入力（input）を待っています。input() の回数が多すぎないかな？` };
    if (r.status === "error" && r.error.type === "AssertionError" && r.error.msg) {
      return { ok: false, msg: `${when}${r.error.msg}` };
    }
    if (r.status === "error") {
      const ex = explain(r.error, code);
      return { ok: false, msg: `${when}エラーが出ました：${ex.line ? ex.line + "行目 " : ""}${ex.title}`, out: r.out, err: r.error };
    }
    const o = norm(r.out);
    if (t.exact !== undefined && o !== t.exact) {
      const A = o.split("\n"), B = t.exact.split("\n");
      let k = 0;
      while (k < Math.max(A.length, B.length) && A[k] === B[k]) k++;
      const diff = k >= B.length ? `お手本は${B.length}行で終わりだけど、まだ表示が続いているよ。` : k >= A.length ? `${k + 1}行目からの表示が足りないよ。お手本では「${esc(B[k])}」が出るはず。` : `${k + 1}行目がちがうよ。あなたは「${esc(A[k])}」、お手本は「${esc(B[k])}」。`;
      return { ok: false, msg: `${when}${diff}スペースや記号も見てみよう。`, out: o, expect: t.exact };
    }
    if (t.lines) {
      const L = o.split("\n");
      let i = 0;
      for (const e of t.lines) {
        while (i < L.length && !L[i].includes(e)) i++;
        if (i >= L.length) return { ok: false, msg: `${when}「${e}」が表示されていないよ。`, out: o };
        i++;
      }
    }
    if (t.not) for (const n of t.not) if (o.includes(n)) return { ok: false, msg: `${when}「${n}」は表示されないはずだよ。`, out: o };
    if (t.code && !t.code.test(code)) return { ok: false, msg: "結果は合っているけど、問題文で指定された書き方（変数・f文字列・for など）を使ってみよう。" };
    if (t.fn) {
      const v = t.fn(o, code);
      if (v !== true) return { ok: false, msg: `${when}${v === false ? "結果がちがうみたい。" : v}`, out: o };
    }
  }
  return { ok: true };
}

const PRAISE = ["正解！ すごい！", "やったね、正解！", "かんぺき！", "正解！ その調子！", "ナイス！ 正解！"];

function hydrateTry(sec, b, li) {
  const ed = createEditor(sec.querySelector(".try-ed"), { code: b.starter, file: b.file || (b.lang === "pseudo" ? `練習${b.id}.txt` : `練習${b.id}.py`), lang: b.lang || "python" });
  const res = sec.querySelector(".try-res");
  let hintN = 0, tried = false;
  if (b.save) saveBar(sec.querySelector(".try-save"), ed, b.save);
  sec.querySelector('[data-act="check"]').onclick = async (e) => {
    const btn = e.currentTarget;
    stopActive("（答え合わせをするので止めました）");
    btn.disabled = true;
    res.innerHTML = `<div class="result wait">${py.getStatus() === "ready" ? "チェック中…" : "Pythonを準備してからチェックします…"}</div>`;
    const r = await checkTry(b, ed.code);
    btn.disabled = false;
    if (ed.code.trim() !== b.starter.trim()) tried = true;
    if (r.ok) {
      prog.tries[b.id] = true;
      save();
      const head = sec.querySelector(".try-head");
      if (!head.querySelector(".ok")) head.insertAdjacentHTML("beforeend", '<span class="ok">クリア済み</span>');
      res.innerHTML = `<div class="result ok"><span class="big">◎ ${PRAISE[(Math.random() * PRAISE.length) | 0]}</span><p>▶ 実行ボタンで、自分でも動かしてみよう。</p></div>`;
    } else {
      res.innerHTML = `<div class="result ng">△ おしい！<p>${r.msg}</p>${r.out !== undefined ? `<p>あなたのプログラムの表示：</p><pre>${esc(r.out || "（何も表示されていません）")}</pre>` : ""}${r.expect !== undefined ? `<p>お手本の表示：</p><pre>${esc(r.expect)}</pre>` : ""}<p>こまったら「ヒント」を見てね。</p></div>`;
      if (r.err) ed.showError(r.err);
    }
  };
  sec.querySelector('[data-act="hint"]').onclick = () => {
    if (hintN >= b.hints.length) { res.insertAdjacentHTML("beforeend", `<div class="hint">ヒントはここまで。「答えを見る」で答えも確かめられるよ。</div>`); return; }
    res.insertAdjacentHTML("beforeend", `<div class="hint"><b>ヒント${hintN + 1}：</b>${esc(b.hints[hintN])}</div>`);
    hintN++;
  };
  sec.querySelector('[data-act="answer"]').onclick = (e) => {
    if (res.querySelector(".answer")) return;
    // すぐに答えを見ないで、まず自分で考える時間を作る（もう一度押せば見られる）
    if (!tried && !hintN && !prog.tries[b.id]) {
      tried = true;
      res.insertAdjacentHTML("beforeend", `<div class="hint">まずは「ヒント」を1つ見るか、とちゅうまででいいから自分で書いてみよう。それでもこまったら、もう一度「答えを見る」を押してね。</div>`);
      return;
    }
    res.insertAdjacentHTML("beforeend", `<div class="answer"><b>答えの例</b>（ほかの書き方でも正解の場合があります）<pre>${esc(b.answer)}</pre><button class="btn" type="button" style="margin-top:8px">この答えをエディタに入れる</button></div>`);
    res.querySelector(".answer button").onclick = () => ed.setCode(b.answer);
  };
}

function hydrateQuiz(el, b) {
  const why = el.querySelector(".why");
  el.querySelectorAll(".choices button").forEach((btn) => {
    btn.onclick = () => {
      const i = +btn.dataset.i;
      el.querySelectorAll(".choices button").forEach((x) => x.classList.remove("ok", "ng"));
      btn.classList.add(i === b.a ? "ok" : "ng");
      why.hidden = false;
      why.innerHTML = i === b.a ? `<b>○ 正解！</b> ${b.why}` : `<b class="ng">× ちがうよ。</b> もう一度考えてみよう。`;
      if (i === b.a) { prog.quiz[el.dataset.quiz] = true; save(); }
    };
  });
}

// ── ページ：ホーム ──
function pageHome() {
  const doneN = LESSONS.filter((_, i) => prog.done[i]).length;
  const nextL = ORDER.find((i) => !prog.done[i]) ?? -1;
  const contLabel = (i) => (LESSONS[i].label ? LESSONS[i].label : `レッスン${i}`);
  const cont = nextL === -1 ? 0 : nextL;
  app.innerHTML = `
  <section class="hero"><div class="hero-in">
    <div>
      <h1><small>英語が苦手でも大丈夫</small>ニョロと学ぶ<br>はじめてのPython</h1>
      <p>日本語のやさしい説明と図で、ゼロからプログラミングを学べるサイトです。インストールは不要。ブラウザの中で、書いたコードをすぐに動かせます。</p>
      <a class="cta" href="#lesson-${cont}">${doneN ? `続きから（${contLabel(cont)}）` : "レッスン0からはじめる"} →</a>
      <a class="cta2" href="#play">自由に書いてみる</a>
    </div>
    <div class="hero-art">${mascot(110)}
      <div class="win"><div class="win-bar"><i></i><i></i><i></i></div>
        <pre>name = input("名前は？ ")
print(f"やあ、{name}さん！")</pre>
        <pre class="out">名前は？ タロウ
やあ、タロウさん！</pre>
      </div>
    </div>
  </div></section>
  <div class="wide">
    <div class="how">
      <div><b>1. 読む</b><p>図を見ながら、やさしい説明を読もう。</p></div>
      <div><b>2. 動かす</b><p>▶ 実行 を押すと、コードが本当に動くよ。書きかえてもOK。</p></div>
      <div><b>3. 練習する</b><p>練習問題は「答え合わせ」で自動チェック。ヒントもあるよ。</p></div>
    </div>
    <div class="prog"><span>クリアしたレッスン ${doneN} / ${LESSONS.length}</span><div class="bar"><i style="width:${(doneN / LESSONS.length) * 100}%"></i></div></div>
    ${PARTS.map((p, pi) => `
      <div class="part"><h2>${esc(p.name)}</h2><span>${p.dev ? "上級編" : p.igc ? "授業サポート" : p.brg ? "学校の課題を自分で仕上げる" : `パート${pi + 1}`}</span></div>
      ${p.igc ? `<div class="dev-banner" style="background:#7a2e3b">${mascot(84)}<div><b>Cambridge IGCSE Computer Science の授業に合わせた編</b><p>英語の疑似コード（pseudocode）を日本語で読みとき、Python と並べて動かします。疑似コードもそのまま実行できます。</p></div></div>` : ""}
      ${p.brg ? `<div class="dev-banner" style="background:#0f5a57">${mascot(84)}<div><b>「読める」から「自分で作って提出できる」へ</b><p>英語の課題プリントの読み方から、疑似コードを Python に直す練習、バブルソート、テストとデバッグ、提出するファイルの作り方まで、小さなステップで進みます。</p></div></div>` : ""}
      ${p.dev ? `<div class="dev-banner">${mascotDev(84)}<div><b>卒業したら、本物のゲーム作りへ</b><p>ニョロが開発者モードに進化！ ○×ゲーム、3レーン・レーシング、そしてテトリスを、インストールなしでブラウザの中で作ります。</p></div></div>` : ""}
      <div class="cards"${p.dev || p.igc || p.brg ? ' style="margin-top:14px"' : ""}>${p.lessons.map((i) => `
        <a class="card${prog.done[i] ? " done" : ""}" href="#lesson-${i}">
          <span class="no">${prog.done[i] ? "✓" : lab(i)}</span>
          <b>${esc(LESSONS[i].title)}</b>
          <small>${esc(LESSONS[i].en)}</small>
        </a>`).join("")}${p.dev ? GAME_SOON.map((g) => `
        <div class="card soon"><span class="no">${g.label}</span><b>${esc(g.title)}</b><small>準備中</small></div>`).join("") : ""}</div>`).join("")}
    <div class="part"><h2>こまった時は</h2></div>
    <div class="tools">
      <a href="#play"><b>自由に書く</b><span>好きなプログラムを作ってためせる練習場。ゲームのお手本つき。</span></a>
      <a href="#errors"><b>エラー辞典</b><span>英語のエラーメッセージの意味を、日本語で解説。</span></a>
      <a href="#words"><b>英単語帳</b><span>授業で出てくるプログラミングの英単語と、英語の問題文の読み方。</span></a>
    </div>
  </div>`;
}

// ── ページ：レッスン ──
function pageLesson(li) {
  const L = LESSONS[li];
  if (!L) return pageHome();
  const oi = ORDER.indexOf(li), prevI = ORDER[oi - 1], nextI = ORDER[oi + 1];
  app.innerHTML = `
  <section class="lhead${L.dev ? " dev" : ""}${L.igc ? " igc" : ""}${L.brg ? " brg" : ""}"><div class="lhead-in">
    <span class="num">${L.dev ? `ゲームを作ろう編 ${L.label}` : L.igc ? `IGCSE授業サポート編 ${L.label}` : L.brg ? `課題完成編 ${L.label}` : `レッスン ${li} / 13`}</span>
    <h1>${esc(L.title)}</h1>
    <div class="en">${esc(L.en)}</div>
    <div class="goal"><b>今日のゴール：</b>${esc(L.goal)}</div>
  </div></section>
  <article class="wrap lesson">
    ${L.blocks.map((b, bi) => block(b, li, bi)).join("")}
    <div class="clear${prog.done[li] ? " done" : ""}">
      <p>${prog.done[li] ? "このレッスンはクリア済みです！" : "最後まで読んだら、クリアのしるしを付けよう。"}</p>
      <button class="btn main" type="button" id="clearBtn">${prog.done[li] ? "✓ クリア済み" : "★ このレッスンをクリア！"}</button>
    </div>
    ${feedbackBox(L.label || "L" + li)}
    <nav class="lnav">
      ${prevI !== undefined ? `<a href="#lesson-${prevI}">← ${esc(LESSONS[prevI].title)}</a>` : `<a href="#home">← レッスン一覧</a>`}
      ${nextI !== undefined ? `<a class="next" href="#lesson-${nextI}">次へ：${esc(LESSONS[nextI].title)} →</a>` : `<a class="next" href="#play">自由に書いてみる →</a>`}
    </nav>
  </article>`;
  L.blocks.forEach((b, bi) => {
    if (b.t === "code") createEditor(app.querySelector(`[data-ed="${li}-${bi}"]`), { code: b.code, file: b.file, lang: b.lang || "python" });
    if (b.t === "pair") {
      createEditor(app.querySelector(`[data-ps="${li}-${bi}"]`), { code: b.ps, lang: "pseudo" });
      createEditor(app.querySelector(`[data-py="${li}-${bi}"]`), { code: b.py });
    }
    if (isWidget(b.t)) hydrateWidget(app.querySelector(`[data-w="${li}-${bi}"]`), b, prog, save);
    if (b.t === "quiz") hydrateQuiz(app.querySelector(`[data-quiz="${li}-${bi}"]`), b);
    if (b.t === "try") hydrateTry(app.querySelector(`[data-try="${li}-${bi}"]`), b, li);
  });
  hydrateFeedback(L.label || "L" + li);
  document.getElementById("clearBtn").onclick = () => {
    prog.done[li] = true;
    save();
    const c = app.querySelector(".clear");
    c.classList.add("done");
    c.querySelector("p").textContent = li === 13 ? "卒業おめでとう！ 次は IGCSE授業サポート編 か ゲームを作ろう編 へ！" : L.label === "G10" ? "ゲームを作ろう編もクリア！ 本当におつかれさま！" : L.label === "I5" ? "IGCSE授業サポート編 クリア！ 次は課題完成編で、学校の課題を自分で仕上げる練習をしよう。" : L.label === "P7" ? "課題完成編 クリア！ 学校の課題も、同じやり方で進められるよ。" : "クリアおめでとう！ 次のレッスンへ進もう。";
    c.querySelector("button").textContent = "✓ クリア済み";
  };
}

// ── ページ：自由に書く ──
function pagePlay() {
  const lang = prog.playLang === "pseudo" ? "pseudo" : "python";
  const tpls = lang === "pseudo" ? PS_TEMPLATES : TEMPLATES;
  app.innerHTML = `
  <section class="page-h"><div><h1>自由に書く</h1><p>好きなプログラムを書いて、ためしてみよう。書いたコードはこのブラウザに自動で保存されます。</p></div></section>
  <div class="wrap">
    <div class="langsw" role="group" aria-label="言語"><button type="button" data-l="python" class="${lang === "python" ? "on" : ""}">Python</button><button type="button" data-l="pseudo" class="${lang === "pseudo" ? "on" : ""}">疑似コード（Cambridge式）</button></div>
    <p style="margin-bottom:0"><b>お手本を読みこむ：</b></p>
    <div class="tpl">${tpls.map((t, i) => `<button class="btn" type="button" data-t="${i}">${esc(t.name)}</button>`).join("")}</div>
    <div id="playEd"></div>
    <div id="playSave"></div>
    <div class="say">${mascot(56)}<div>お手本を読みこむと、今書いているコードは消えるので注意してね。Ctrl + Enter でも実行できるよ。${lang === "pseudo" ? "疑似コードの宿題を、出す前にここで動かして確かめるのもおすすめ！" : ""}</div></div>
  </div>`;
  const key = lang === "pseudo" ? "playPs" : "play";
  const start = prog[key] || (lang === "pseudo" ? 'OUTPUT "ここに自由に書いてね"\n' : 'print("ここに自由に書いてね")\n');
  let t = 0;
  const ed = createEditor(app.querySelector("#playEd"), {
    code: start,
    lang,
    onChange: (v) => { clearTimeout(t); t = setTimeout(() => { prog[key] = v; save(); }, 400); },
  });
  saveBar(app.querySelector("#playSave"), ed, lang === "pseudo" ? "my_pseudocode" : "my_program", lang === "pseudo" ? "txt" : "py");
  app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => ed.setCode(tpls[+b.dataset.t].code)));
  app.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { prog.playLang = b.dataset.l; save(); pagePlay(); }));
}

// ── ページ：エラー辞典 ──
function pageErrors() {
  app.innerHTML = `
  <section class="page-h"><div><h1>エラー辞典</h1><p>エラーは英語で出てきます。でも、よく出るものは10種類くらい。意味を知っておけばこわくありません。</p></div></section>
  <div class="wrap">
    <div class="point"><div>エラーメッセージは、いちばん<b>下の行</b>を見ます。<br><code>NameError: name 'x' is not defined</code><br>「:」の左がエラーの種類、右がくわしい説明です。<code>line 3</code> は「3行目」という意味です。</div></div>
    ${ERROR_DICT.map((d, i) => `
      <section class="errcard">
        <h2><code>${d.type}</code>${esc(d.title)}<small>${esc(d.en)}</small></h2>
        <p>${esc(d.body)}</p>
        <div data-err="${i}"></div>
      </section>`).join("")}
    <section class="errcard">
      <h2>全角文字のエラー<small>invalid character</small></h2>
      <p>日本語入力がオンのまま <code>（</code> <code>）</code> <code>：</code> <code>＝</code> <code>”</code> や全角スペースを打つと出ます。<code>SyntaxError: invalid character '（' (U+FF08)</code> のような表示になります。このサイトのエディタでは、全角を見つけると黄色いお知らせが出て、ボタン1つで半角に直せます。</p>
    </section>
  </div>`;
  ERROR_DICT.forEach((d, i) => createEditor(app.querySelector(`[data-err="${i}"]`), { code: d.example, file: "エラーの例.py" }));
}

// ── ページ：英単語帳 ──
function pageWords() {
  const rows = [];
  const ens = [];
  LESSONS.forEach((L, li) => L.blocks.forEach((b) => {
    if (b.t === "words") b.list.forEach(([e, j, d]) => rows.push({ e, j, d, li }));
    if (b.t === "en") b.list.forEach(([e, j]) => ens.push({ e, j, li }));
  }));
  app.innerHTML = `
  <section class="page-h"><div><h1>英単語帳</h1><p>学校の授業は英語。よく出る単語と、問題文の読み方をまとめました。</p></div></section>
  <div class="wrap">
    <input class="search" id="q" type="search" placeholder="さがす（英語でも日本語でもOK）" aria-label="単語をさがす">
    <div class="words"><h4>プログラミングの英単語</h4><div class="wl" id="wl"></div></div>
    <div class="en-box"><h4>よく出る英語の問題文</h4><div id="el" style="padding:0;border:0"></div></div>
    <div class="point"><div>問題文によく出る動詞：<b>print</b>（表示する）・<b>ask</b>（たずねる）・<b>calculate</b>（計算する）・<b>create</b>（作る）・<b>store</b>（入れておく）・<b>check</b>（調べる）・<b>repeat</b>（くり返す）・<b>return</b>（返す）・<b>define</b>（定義する）</div></div>
  </div>`;
  const wl = app.querySelector("#wl"), el = app.querySelector("#el"), q = app.querySelector("#q");
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    const hit = (x) => !s || Object.values(x).join(" ").toLowerCase().includes(s);
    wl.innerHTML = rows.filter(hit).map((r) => `<div><b>${esc(r.e)}</b><span>${esc(r.j)}</span><small>${r.d ? esc(r.d) + " ・ " : ""}<a href="#lesson-${r.li}">${LESSONS[r.li].label || "レッスン" + r.li}</a></small></div>`).join("") || "<p>見つかりませんでした。</p>";
    el.innerHTML = ens.filter(hit).map((r) => `<div><span class="e">${esc(r.e)}</span><span class="j">${esc(r.j)}</span></div>`).join("");
  };
  q.addEventListener("input", draw);
  draw();
}

// ── ページの切りかえ ──
function route() {
  stopActive();
  const h = location.hash.replace(/^#/, "") || "home";
  let navKey = "home";
  const m = h.match(/^lesson-(\d+)$/);
  if (m) pageLesson(+m[1]);
  else if (h === "play") { pagePlay(); navKey = "play"; }
  else if (h === "errors") { pageErrors(); navKey = "errors"; }
  else if (h === "words") { pageWords(); navKey = "words"; }
  else pageHome();
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === navKey));
  document.title = m && LESSONS[+m[1]] ? `${LESSONS[+m[1]].label || "レッスン" + m[1]} ${LESSONS[+m[1]].title} | はじめてのPython` : "ニョロと学ぶ はじめてのPython";
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();

// Python の準備は裏で始めておく
setTimeout(() => py.warmUp(), 300);
