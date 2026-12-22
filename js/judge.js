// 答え合わせの判定（画面に関係しない部分だけ。テストからも同じものを使う）
export const norm = (s) => s.replace(/\r/g, "").replace(/[ \t]+$/gm, "").replace(/\s+$/, "");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// 行の中に、期待した表示があるか。数は「一部だけ合っている」を正解にしない
// （21 を期待している時に 21.428 や 121 はだめ。21.0 はよい）
export function has(line, e) {
  for (let i = line.indexOf(e); i >= 0; i = line.indexOf(e, i + 1)) {
    const before = line.slice(0, i), after = line.slice(i + e.length);
    if (/^\d/.test(e) && /(\d|\d\.|-)$/.test(before)) continue;
    if (/\d$/.test(e) && (/^\d/.test(after) || /^\.\d*[1-9]/.test(after))) continue;
    return true;
  }
  return false;
}

// t=テスト1つ  out=表示された文字  code=書かれたコード → true か { msg, out, expect }
export function judge(t, out, code) {
  const o = norm(out);
  if (t.exact !== undefined && o !== t.exact) {
    const A = o.split("\n"), B = t.exact.split("\n");
    let k = 0;
    while (k < Math.max(A.length, B.length) && A[k] === B[k]) k++;
    const diff = k >= B.length ? `お手本は${B.length}行で終わりだけど、まだ表示が続いているよ。` : k >= A.length ? `${k + 1}行目からの表示が足りないよ。お手本では「${esc(B[k])}」が出るはず。` : `${k + 1}行目がちがうよ。あなたは「${esc(A[k])}」、お手本は「${esc(B[k])}」。`;
    return { msg: `${diff}スペースや記号も見てみよう。`, out: o, expect: t.exact };
  }
  if (t.lines) {
    const L = o.split("\n");
    let i = 0;
    for (const e of t.lines) {
      while (i < L.length && !has(L[i], e)) i++;
      if (i >= L.length) return { msg: L.some((l) => l.includes(e)) && !L.some((l) => has(l, e)) ? `数がぴったり「${esc(e)}」になっていないよ。小数が出ていたり、ほかの数字とくっついていないかな？` : `「${esc(e)}」が表示されていないよ。`, out: o };
      i++;
    }
  }
  if (t.not) for (const n of t.not) if (o.includes(n)) return { msg: `「${esc(n)}」は表示されないはずだよ。`, out: o };
  if (t.code && !t.code.test(code)) return { msg: "結果は合っているけど、問題文で指定された書き方（変数・f文字列・for など）を使ってみよう。" };
  if (t.fn) {
    const v = t.fn(o, code);
    if (v !== true) return { msg: v === false ? "結果がちがうみたい。" : v, out: o };
  }
  return true;
}
