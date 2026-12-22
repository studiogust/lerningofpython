// エラーメッセージ（英語）をやさしい日本語に通訳する

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// エラー辞典にも使う一覧
export const ERROR_DICT = [
  {
    type: "SyntaxError",
    en: "syntax = 文法",
    title: "書き方のまちがい",
    body: "Pythonの文法（書き方のルール）に合っていないところがあります。かっこの閉じ忘れ、\" の閉じ忘れ、: の付け忘れ、全角文字が多いです。",
    example: 'print("こんにちは)',
  },
  {
    type: "IndentationError",
    en: "indentation = 字下げ",
    title: "字下げ（インデント）のまちがい",
    body: "行のはじめのスペースがずれています。if や for の次の行は、スペース4つ下げます。同じグループの行は、同じだけ下げます。",
    example: 'if 5 > 3:\nprint("大きい")',
  },
  {
    type: "NameError",
    en: "name = 名前",
    title: "その名前が見つからない",
    body: "まだ作っていない変数を使ったか、名前のスペルが違います。文字を出したいのに \" \" を付け忘れた時にもよく出ます。",
    example: "print(hello)",
  },
  {
    type: "TypeError",
    en: "type = 種類",
    title: "データの種類が合わない",
    body: "文字と数字をそのまま + でつなげようとした時などに出ます。数字を文字にするなら str()、文字を数字にするなら int() を使います。",
    example: 'age = 14\nprint("年齢は" + age)',
  },
  {
    type: "ValueError",
    en: "value = 値",
    title: "その値は変換できない",
    body: "int() で数字に変えようとしたのに、中身が数字ではなかった時などに出ます。入力した文字を確かめましょう。",
    example: 'n = int("じゅう")',
  },
  {
    type: "ZeroDivisionError",
    en: "zero division = 0で割る",
    title: "0で割ろうとした",
    body: "算数と同じで、0で割ることはできません。",
    example: "print(10 / 0)",
  },
  {
    type: "IndexError",
    en: "index = 番号",
    title: "リストの番号が大きすぎる",
    body: "リストにない番号を指定しました。番号は 0 から始まるので、3つ入ったリストの最後は [2] です。",
    example: 'fruits = ["りんご", "バナナ", "みかん"]\nprint(fruits[3])',
  },
  {
    type: "AttributeError",
    en: "attribute = 持ち物・機能",
    title: "その機能はない",
    body: ". のあとに書いた名前が、そのデータには用意されていません。スペルを確かめましょう。",
    example: 'fruits = ["りんご"]\nfruits.add("バナナ")',
  },
  {
    type: "KeyError",
    en: "key = 鍵・見出し",
    title: "その見出しがない",
    body: "辞書（dict）に入っていない見出しを指定しました。",
    example: 'd = {"a": 1}\nprint(d["b"])',
  },
  {
    type: "UnboundLocalError",
    en: "local variable = 関数の中だけの変数",
    title: "関数の中で外の変数を書きかえようとした",
    body: "関数の中で、外で作った変数を書きかえる時は、関数の最初に global 変数名 と書きます。ゲームを作る時によく出ます。",
    example: "score = 0\n\ndef add():\n    score = score + 10\n\nadd()",
  },
  {
    type: "RecursionError",
    en: "recursion = 自分を呼び出すこと",
    title: "関数が自分を呼びすぎた",
    body: "関数の中で同じ関数を呼び続けて、終わらなくなりました。",
    example: "def f():\n    f()\nf()",
  },
];

function syntaxDetail(msg, src) {
  const m = msg || "";
  if (/\belse\s+if\b/.test(src || "")) return "「else if」は Python では <code>elif</code> と書きます。";
  if (/invalid character|non-printable character U\+3000|U\+3000|U\+FF/.test(m))
    return "全角の文字（（ ） ： ＝ ” や全角スペースなど）が、コードの部分に混ざっています。日本語入力をオフにして、半角で打ち直しましょう。\" \" の中の文字は全角でもOKです。";
  if (/unterminated string/.test(m)) return "\" または ' が閉じていません。文字のはじめと終わりの両方に \" を付けましょう。";
  if (/was never closed/.test(m)) return "かっこ ( [ { が閉じていません。開いたかっこの数と、閉じたかっこの数をそろえましょう。";
  if (/unmatched/.test(m)) return "閉じかっこが多すぎます。かっこのペアを確かめましょう。";
  if (/expected ':'/.test(m)) return "行の最後に : （コロン）が必要です。if、elif、else、for、while、def の行の最後には : を付けます。";
  if (/expected an indented block/.test(m)) return "この行は、スペース4つ下げる（字下げする）必要があります。: で終わる行の次は字下げします。";
  if (/unexpected indent/.test(m)) return "下げなくていい行が字下げされています。行のはじめのスペースを消しましょう。";
  if (/unindent does not match/.test(m)) return "字下げの幅がそろっていません。同じグループの行は、同じ数のスペースにしましょう。";
  if (/Perhaps you forgot a comma/.test(m)) return "カンマ（,）を忘れていませんか？ print の中で文字と変数を並べる時は , で区切ります。";
  if (/Maybe you meant '==' or ':=' instead of '='/.test(m) || /cannot assign to/.test(m))
    return "「等しいか調べる」時は = ではなく == （イコール2つ）を使います。";
  if (/Missing parentheses in call to 'print'/.test(m)) return "print のあとに ( ) が必要です。print(\"こんにちは\") のように書きます。";
  if (/invalid decimal literal/.test(m)) return "数字のすぐあとに文字が続いています。変数名は数字から始められません。";
  if (/'return' outside function/.test(m)) return "return は def で作った関数の中でだけ使えます。";
  if (/'break' outside loop/.test(m)) return "break は for や while の中でだけ使えます。";
  return "かっこや \" の閉じ忘れ、: の付け忘れ、全角文字がないか、この行とひとつ上の行を見てみましょう。";
}

// err: {type, msg, lineno, text}
export function explain(err, src = "") {
  const t = err.type;
  const msg = err.msg || "";
  if (t === "PseudoError") return { title: "疑似コードの書き方のまちがい", body: esc(msg), line: err.lineno };
  // 疑似コードの道具が出した日本語のメッセージは、そのまま見せる
  if (/[ぁ-んァ-ヶ一-龠]/.test(msg) && !(t === "RuntimeError" && /input\(\)/.test(msg))) {
    const k = ERROR_DICT.find((d) => d.type === t);
    const ttl = { IndexError: "配列の番号が範囲の外", ValueError: "入力された値が使えない", FileNotFoundError: "ファイルがない", EOFError: "ファイルの最後まで読んだ" }[t] || (k ? k.title : "エラーが起きました");
    return { title: ttl, body: esc(msg), line: err.lineno };
  }
  let title = "エラーが起きました";
  let body = "";
  const known = ERROR_DICT.find((d) => d.type === t);
  if (known) title = known.title;

  if (t === "SyntaxError" || t === "IndentationError" || t === "TabError") {
    body = syntaxDetail(msg, src);
    if (t === "TabError") body = "タブとスペースが混ざっています。字下げはスペース4つにそろえましょう。";
  } else if (t === "NameError" && /'_{2,}'/.test(err.msg)) {
    title = "まだ ____ が残っているよ";
    body = "<code>____</code> は「ここを自分で書きかえてね」という印です。正しいコードに書きかえてから、もう一度実行しよう。";
  } else if (t === "NameError") {
    const m = msg.match(/name '(.+?)' is not defined/);
    const n = m ? m[1] : "";
    if (/^(true|false|none)$/.test(n)) {
      body = `<b>${n[0].toUpperCase() + n.slice(1)}</b> のように、最初の文字を大文字にしましょう。True・False・None は大文字で始まる特別な言葉です。`;
      return { title, body, line: err.lineno };
    }
    if (/^(Print|Input|Int|Str|Len|Range|If|For|While|Def)$/.test(n)) {
      body = `Python は大文字と小文字を区別します。<b>${n.toLowerCase()}</b> のように小文字で書きましょう。`;
      return { title, body, line: err.lineno };
    }
    body = `「<b>${esc(n)}</b>」という名前が見つかりません。<br>・変数を作る前に使っていませんか？<br>・スペル（大文字・小文字も）は合っていますか？<br>・文字として表示したいなら "${esc(n)}" のように " で囲みましょう。`;
    const d = msg.match(/Did you mean: '(.+?)'/);
    if (d) body += `<br>もしかして「<b>${esc(d[1])}</b>」のことかも？`;
  } else if (t === "TypeError") {
    if (/can only concatenate str \(not "(int|float)"\) to str/.test(msg) || /unsupported operand type\(s\) for \+: '(int|float)' and 'str'/.test(msg))
      body = "文字（str）と数字（int）を + でつなげることはできません。<br>・数字を文字にするなら <code>str(数字)</code><br>・または f\"…{変数}…\" を使うとかんたんです。";
    else if (/'<|'>|not supported between instances of 'str' and 'int'|'int' and 'str'/.test(msg))
      body = "文字と数字を比べたり計算したりしようとしています。input() で受け取ったものは文字なので、<code>int(input())</code> のように数字に変えましょう。";
    else if (/takes (\d+) positional argument/.test(msg) || /missing \d+ required positional argument/.test(msg))
      body = "関数に渡した値（引数）の数が合っていません。def の ( ) の中の数と、呼び出す時の数をそろえましょう。";
    else if (/object is not callable/.test(msg))
      body = "関数ではないものに ( ) を付けて呼び出そうとしています。変数名と関数名がかぶっていないか確かめましょう。";
    else if (/object is not subscriptable/.test(msg))
      body = "[ ] で番号を指定できないデータに [ ] を使っています。";
    else body = "データの種類（文字・数字・リストなど）が、その使い方に合っていません。";
  } else if (t === "ValueError") {
    const m = msg.match(/invalid literal for int\(\) with base 10: '(.*)'/);
    if (m) body = `「<b>${esc(m[1])}</b>」は数字に変えられません。半角の数字（0〜9）を入力しましょう。${m[1] === "" ? "<br>何も入力しないで Enter を押したのかも？" : ""}`;
    else if (/could not convert string to float/.test(msg)) body = "小数に変えられない文字です。数字を入力しましょう。";
    else body = known.body;
  } else if (t === "UnboundLocalError") {
    const m = msg.match(/local variable '(.+?)'/);
    const n = m ? m[1] : "変数";
    title = "関数の中で外の変数を書きかえようとした";
    body = `関数の中で「<b>${esc(n)}</b>」を書きかえるには、その関数の最初の行に <code>global ${esc(n)}</code> と書く必要があります。<br>ゲームの update() や on_key() でよく起きるエラーです。`;
  } else if (t === "RuntimeError" && /input\(\)/.test(msg)) {
    title = "ゲーム中は input() が使えない";
    body = "ゲーム画面が動いている間は、input() で入力を待つことができません。キーで操作したい時は on_key() を使いましょう。";
  } else if (t === "KeyboardInterrupt") {
    title = "止めました";
    body = "プログラムを途中で止めました。";
  } else if (known) {
    body = known.body;
  } else {
    body = "見たことのないエラーです。下の英語のメッセージを読んでみましょう。";
  }
  return { title, body, line: err.lineno };
}

// コードの部分（" " の中や # のあと以外）に全角文字がないか調べる
export function findZenkaku(code, lang = "python") {
  const found = [];
  code.split("\n").forEach((line, i) => {
    let q = null;
    for (let j = 0; j < line.length; j++) {
      const c = line[j];
      if (q) {
        if (c === "\\") { j++; continue; }
        if (c === q) q = null;
        continue;
      }
      if (c === '"' || c === "'") { q = c; continue; }
      if (lang === "pseudo" ? line.startsWith("//", j) : c === "#") break;
      const cp = c.codePointAt(0);
      if (cp === 0x3000 || (cp >= 0xff01 && cp <= 0xff5e) || "“”‘’「」、。・ー".includes(c)) {
        found.push({ line: i + 1, ch: c === "\u3000" ? "全角スペース" : c });
      }
    }
  });
  return found;
}

// 全角の記号・英数字を半角に直す（" " の中はそのまま）
export function fixZenkaku(code) {
  return code
    .split("\n")
    .map((line) => {
      let out = "";
      let q = null;
      let conv = false; // 全角の “ ” で始まった文字列か
      for (let j = 0; j < line.length; j++) {
        let c = line[j];
        if (q && conv && "“”＂‘’＇".includes(c)) {
          out += q;
          q = null;
          continue;
        }
        if (q) {
          out += c;
          if (c === "\\" && j + 1 < line.length) { out += line[++j]; continue; }
          if (c === q) q = null;
          continue;
        }
        if (c === "#") { out += line.slice(j); break; }
        const cp = c.codePointAt(0);
        conv = "“”‘’＂＇".includes(c);
        if (cp === 0x3000) c = " ";
        else if (cp >= 0xff01 && cp <= 0xff5e) c = String.fromCharCode(cp - 0xfee0);
        else if (c === "“" || c === "”") c = '"';
        else if (c === "‘" || c === "’") c = "'";
        if (c === '"' || c === "'") q = c;
        out += c;
      }
      return out;
    })
    .join("\n");
}
