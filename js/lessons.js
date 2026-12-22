// カリキュラム（レッスンの中身）
import { GAME_LESSONS, RACING, TETRIS, TTT_TAP } from "./games.js";
import { IGCSE_LESSONS } from "./igcse.js";
import { BRIDGE_LESSONS } from "./bridge.js";

// ブロックの種類:
//  p=文章  h=小見出し  fig=図解  code=動かせる例  say=ニョロのひとこと  point=大事なポイント
//  quiz=クイズ  try=練習問題  words=英単語  en=英語の問題文に慣れよう  table=表

// ── 答え合わせの道具 ──
const countdown = (n) => (o) => {
  const got = o.split("\n").map((l) => (l.trim().match(/(\d+)$/) || [])[1]).filter(Boolean).join(",");
  const want = Array.from({ length: n }, (_, i) => n - i).join(",");
  return got === want || `数の出方がちがうよ。${want.replaceAll(",", " → ")} の順に、1で終わるはず。`;
};
function diceSum(o, code) {
  if (!/randint/.test(code)) return "random.randint を使ってね";
  for (const m of code.replace(/#.*$/gm, "").matchAll(/randint\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g)) if (m[1] !== "1" || m[2] !== "6") return "サイコロの目は 1〜6。randint の ( ) の中を見直そう。";
  const L = o.trim().split("\n");
  const nums = (s) => (s.match(/\d+/g) || []).map(Number);
  const last = nums(L[L.length - 1]);
  if (!last.length) return "最後の行に合計の数を表示してね";
  const sum = last[last.length - 1];
  const before = [...L.slice(0, -1).flatMap(nums), ...last.slice(0, -1)].filter((n) => n >= 1 && n <= 6);
  if (before.length < 2) return "2つのサイコロの、それぞれの目も表示してね";
  return before.some((a, i) => before.some((b, j) => i < j && a + b === sum)) || "最後の数が、2つの目の合計になっていないみたい";
}
const HANDS = ["グー", "チョキ", "パー"];
// 0=グー 1=チョキ 2=パー。勝ち=1 あいこ=0 負け=-1
const janken = (me, cpu) => (me === cpu ? 0 : (cpu - me + 3) % 3 === 1 ? 1 : -1);
const cpuHands = (o) => [...o.matchAll(/コンピューター[^グチパ\n]*(グー|チョキ|パー)/g)].map((m) => HANDS.indexOf(m[1]));
function jankenWins(o, code) {
  if (!/for|while/.test(code)) return "for か while を使ってね";
  const cpu = cpuHands(o);
  if (cpu.length !== 3) return "3回勝負になっていないみたい（「コンピューターは グー」のような表示が3回出ていない）";
  const want = cpu.filter((c, i) => janken(i, c) === 1).length;
  const got = o.trim().split("\n").pop().match(/(\d+)\D*$/);
  if (!got) return "最後の行に、勝った回数を表示しよう";
  return +got[1] === want || `勝った回数がちがうみたい。コンピューターが ${cpu.map((c) => HANDS[c]).join("・")} を出したので、勝ちは ${want}回のはず。`;
}
const jankenOnce = (me) => (o) => {
  const cpu = cpuHands(o).pop();
  if (cpu === undefined) return "「コンピューターは グー」のように、コンピューターの手を表示しよう";
  const rest = o.slice(o.lastIndexOf("コンピューターは")).replace(/コンピューター(の|が)勝ち/g, "負け").replace(/コンピューター(の|が)負け/g, "勝ち");
  const said = /あいこ|引き分け/.test(rest) ? 0 : /勝ち/.test(rest) ? 1 : /負け/.test(rest) ? -1 : null;
  if (said === null) return "「あなたの勝ち！」「あなたの負け…」「あいこ」のどれかを表示しよう";
  return said === janken(me, cpu) || `${HANDS[me]} と ${HANDS[cpu]} の勝ち負けがちがうみたい。`;
};

export const PARTS = [
  { name: "スタート", lessons: [0, 1, 2] },
  { name: "データをあつかう", lessons: [3, 4, 5] },
  { name: "分かれ道", lessons: [6, 7] },
  { name: "くり返し", lessons: [8, 9] },
  { name: "道具をふやす", lessons: [10, 11] },
  { name: "ゲームを作る", lessons: [12, 13] },
  { name: "IGCSE授業サポート編", lessons: [24, 25, 26, 27, 28], igc: true },
  { name: "課題完成編：疑似コード → Python", lessons: [29, 30, 31, 32, 33, 34, 35], brg: true },
  { name: "ゲームを作ろう編", lessons: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], dev: true },
];

export const LESSONS = [
  // ───────────────────────── 0
  {
    title: "プログラムってなに？",
    en: "What is a program?",
    goal: "プログラムがどう動くかを知り、はじめてPythonを動かす",
    blocks: [
      { t: "say", h: "はじめまして！ ぼくはニョロ。いっしょにPythonを勉強しよう。むずかしい言葉はなるべく使わないから安心してね。" },
      { t: "p", h: "<b>プログラム</b>とは、コンピューターへの「指示書」のことです。料理のレシピに似ています。レシピに「お湯をわかす → めんを入れる → 3分まつ」と書いてあれば、その順番に作りますよね。" },
      { t: "fig", f: "recipe" },
      { t: "p", h: "コンピューターも同じで、プログラムを<b>上から順番に1行ずつ</b>実行します。" },
      { t: "h", h: "Pythonってなに？" },
      { t: "p", h: "<b>Python（パイソン）</b>は、プログラムを書くための「言葉」のひとつです。英語に近い単語で書けるので、はじめての人でも読みやすいのが特徴です。YouTubeやAI（人工知能）など、世界中のいろいろな所で使われています。" },
      { t: "h", h: "さっそく動かしてみよう" },
      { t: "p", h: "下の黒い部分がコードです。<b>▶ 実行</b> ボタンを押してみましょう。" },
      { t: "code", code: 'print("こんにちは！")\nprint("Pythonの世界へようこそ")' },
      { t: "p", h: "下に文字が出ましたか？ これがあなたが動かした、はじめてのプログラムです！" },
      { t: "p", h: "黒い部分の文字は、自分で書きかえることもできます。「こんにちは！」を自分の名前に変えて、もう一度実行してみましょう。<b>↺ もとに戻す</b> を押せば、いつでも最初の状態に戻せます。" },
      { t: "point", h: "コンピューターは、<b>書いたとおりにしか動きません</b>。でも、まちがえてもパソコンが壊れることはありません。赤いエラーが出ても大丈夫。エラーは「ここを直してね」というヒントです。" },
      { t: "quiz", q: "プログラムは、ふつうどの順番で実行される？", c: ["下から上へ", "上から下へ", "ばらばらの順番"], a: 1, why: "プログラムは上から順番に1行ずつ実行されます。" },
      { t: "words", list: [["program", "プログラム", "コンピューターへの指示書"], ["code", "コード", "プログラムの文字そのもの"], ["run", "実行する", "プログラムを動かすこと"], ["output", "出力", "プログラムが表示した結果"], ["error", "エラー", "まちがいがあるというお知らせ"]] },
    ],
  },
  // ───────────────────────── 1
  {
    title: "print で文字を表示しよう",
    en: "Printing text",
    goal: "print() を使って、好きな文字や数字を画面に出せるようになる",
    blocks: [
      { t: "p", h: "<code>print()</code> は「画面に表示してね」という命令です。かっこ ( ) の中に表示したいものを書きます。" },
      { t: "fig", f: "print" },
      { t: "p", h: "文字を表示したい時は、<b>\" \"（ダブルクォーテーション）で囲みます</b>。囲まれた文字のことを <b>文字列（もじれつ）</b> と言います。" },
      { t: "code", code: 'print("Hello, World!")\nprint("ぼくの名前はタロウです")\nprint("好きな食べ物はカレー")' },
      { t: "h", h: "数字はそのまま書ける" },
      { t: "p", h: "数字は \" \" で囲まなくても表示できます。カンマ <code>,</code> で区切ると、いくつも並べて表示できます（あいだにスペースが入ります）。" },
      { t: "code", code: 'print(2025)\nprint("ぼくは", 14, "歳です")' },
      { t: "h", h: "いちばん多いまちがい：全角文字" },
      { t: "fig", f: "zenkaku" },
      { t: "p", h: "コードは<b>半角（はんかく）</b>で書きます。日本語入力のまま <code>（</code> や <code>”</code> を打つとエラーになります。\" \" の中の文字だけは、日本語（全角）でもOKです。このサイトは全角を見つけると教えてくれます。" },
      { t: "code", code: 'print（"全角のかっこだとどうなる？"）', note: "わざとエラーになるコードです。実行して、どんなメッセージが出るか見てみよう。" },
      { t: "quiz", q: "画面に「やった！」と表示する正しいコードは？", c: ['print(やった！)', 'print("やった！")', 'print"やった！"'], a: 1, why: '文字は " " で囲み、print のあとに ( ) を付けます。' },
      { t: "try", id: "1-1", q: "自己紹介のプログラムを作ろう。名前・学年・好きなものを、<b>3行</b>に分けて表示してください。", en: "Write a program that introduces yourself in three lines.", starter: 'print("名前：")\n', tests: [{ fn: (out) => out.trim().split("\n").filter((l) => l.trim()).length >= 3 || "3行以上表示してね" }], hints: ["print() を3回書けば3行になります。", '1行目は print("名前：タロウ") のように書けます。'], answer: 'print("名前：タロウ")\nprint("学年：中学2年")\nprint("好きなもの：サッカー")' },
      { t: "try", id: "1-2", q: "下のような四角形を表示してください。（* はアスタリスク。真ん中の行は * のあいだにスペースが3つ）<pre class='sample'>*****\n*   *\n*****</pre>", en: "Print a box shape using asterisks (*).", starter: "", tests: [{ exact: "*****\n*   *\n*****" }], hints: ["print() を3回使います。", '2行目は print("*   *") です。'], answer: 'print("*****")\nprint("*   *")\nprint("*****")' },
      { t: "en", list: [['Write a program that prints "Hello, World!".', "「Hello, World!」と表示するプログラムを書きなさい。"], ["Display your name on the screen.", "画面にあなたの名前を表示しなさい。"]] },
      { t: "words", list: [["print", "印刷する・表示する", "画面に文字を出す命令"], ["string", "文字列", "\" \" で囲んだ文字のならび"], ["quotation marks", "クォーテーション", "\" や ' の記号"], ["parentheses", "かっこ", "( ) のこと"]] },
    ],
  },
  // ───────────────────────── 2
  {
    title: "コンピューターで計算しよう",
    en: "Math with Python",
    goal: "たし算・ひき算・かけ算・わり算をプログラムでできるようになる",
    blocks: [
      { t: "p", h: "コンピューターは計算がとても得意です。Pythonでは、こんな記号を使います。かけ算とわり算の記号が算数と違うので注意しましょう。" },
      { t: "table", head: ["記号", "意味", "例", "答え"], rows: [["+", "たし算", "7 + 3", "10"], ["-", "ひき算", "7 - 3", "4"], ["*", "かけ算", "7 * 3", "21"], ["/", "わり算", "7 / 2", "3.5"], ["//", "わり算（整数の答え）", "7 // 2", "3"], ["%", "わり算のあまり", "7 % 2", "1"], ["**", "〇乗（るいじょう）", "2 ** 3", "8"]] },
      { t: "code", code: "print(3 + 5)\nprint(10 - 4)\nprint(6 * 7)\nprint(10 / 4)\nprint(10 // 3)\nprint(10 % 3)\nprint(2 ** 10)" },
      { t: "h", h: "\" \" を付けると計算されない" },
      { t: "p", h: "\" \" で囲むと「文字」になるので、計算されずにそのまま表示されます。違いを見てみましょう。" },
      { t: "code", code: 'print("3 + 5")\nprint(3 + 5)\nprint("3 + 5 =", 3 + 5)' },
      { t: "h", h: "計算の順番" },
      { t: "p", h: "算数と同じで、かけ算・わり算が先、たし算・ひき算があとです。先に計算したい所は ( ) で囲みます。" },
      { t: "code", code: "print(2 + 3 * 4)\nprint((2 + 3) * 4)" },
      { t: "say", h: "% （あまり）は「偶数か奇数か」を調べる時などに大活躍するよ。あとで使うから覚えておいてね。" },
      { t: "quiz", q: "print(7 % 3) を実行すると何が表示される？", c: ["2", "1", "2.33"], a: 1, why: "7 ÷ 3 = 2 あまり 1。% はあまりを出すので 1 です。" },
      { t: "quiz", q: "print(2 + 3 * 4) の答えは？", c: ["20", "14", "24"], a: 1, why: "かけ算が先なので 3 * 4 = 12、それに 2 を足して 14 です。" },
      { t: "try", id: "2-1", q: "1日は何秒でしょう？ 24時間 × 60分 × 60秒 を計算して表示してください。", en: "Calculate how many seconds there are in one day.", starter: "print()", tests: [{ lines: ["86400"] }], hints: ["かけ算の記号は * です。", "print(24 * 60 * 60)"], answer: "print(24 * 60 * 60)" },
      { t: "try", id: "2-2", q: "アメが150個あります。7人で同じ数ずつ分けると、<b>1人何個</b>で、<b>何個あまる</b>でしょう？ 2行で表示してください。", en: "150 candies are shared equally among 7 people. Print how many each person gets and how many are left over.", starter: "print()\nprint()", tests: [{ lines: ["21", "3"] }], hints: ["整数のわり算は //、あまりは % です。", "print(150 // 7) と print(150 % 7)"], answer: "print(150 // 7)\nprint(150 % 7)" },
      { t: "h", h: "まとめのケーススタディ：割り勘の計算" },
      { t: "p", h: "ここまでに習ったことを組み合わせて、身近な問題をプログラムで解いてみよう。ヒントは少しずつ見られるよ。" },
      { t: "try", id: "まとめ1", case: true, q: "友だち3人でピザを食べて、合計 <b>3500円</b> でした。1人いくらずつ払えばいいでしょう？ 1円単位で同じ金額ずつ払い、<b>足りない分（あまり）</b>は幹事が払います。<b>1人分</b>と<b>あまり</b>を、この順に2行で表示してください。", en: "3 friends share a 3500-yen pizza bill equally. Print how much each person pays and the remainder.", starter: "", tests: [{ lines: ["1166", "2"] }], hints: ["整数のわり算は //、あまりは % です。", "print(3500 // 3) と print(3500 % 3)"], answer: "print(3500 // 3)\nprint(3500 % 3)" },
      { t: "en", list: [["Calculate the number of seconds in a day.", "1日の秒数を計算しなさい。"], ["What is the remainder when 17 is divided by 5?", "17を5で割ったあまりはいくつ？"]] },
      { t: "words", list: [["add", "たす", "+"], ["subtract", "ひく", "-"], ["multiply", "かける", "*"], ["divide", "わる", "/"], ["remainder", "あまり", "%"], ["operator", "演算子", "+ や * などの計算の記号"]] },
    ],
  },
  // ───────────────────────── 3
  {
    title: "変数：名前のついた箱",
    en: "Variables",
    goal: "変数を作って、値を入れたり取り出したりできるようになる",
    blocks: [
      { t: "p", h: "<b>変数（へんすう）</b>は、データを入れておく<b>名前のついた箱</b>です。一度入れておけば、名前を書くだけで何度でも使えます。" },
      { t: "fig", f: "variable" },
      { t: "code", code: 'name = "タロウ"\nage = 14\nprint(name)\nprint(age)\nprint(name, "は", age, "歳")' },
      { t: "point", h: "プログラムの <code>=</code> は「等しい」という意味ではありません。<b>「右側の値を、左側の箱に入れる」</b>という意味です。" },
      { t: "h", h: "中身は入れかえられる" },
      { t: "p", h: "同じ変数に新しい値を入れると、前の中身は消えて、新しい中身になります。ゲームの点数みたいに、どんどん変えられます。" },
      { t: "code", code: "score = 10\nprint(score)\nscore = score + 5\nprint(score)\nscore += 5\nprint(score)" },
      { t: "p", h: "<code>score = score + 5</code> は「今の score に 5 をたして、それをまた score に入れる」という意味です。<code>score += 5</code> は、それを短く書いたものです。同じように <code>score -= 5</code> は「5へらす」という意味です。" },
      { t: "h", h: "変数の名前のルール" },
      { t: "p", h: "・使えるのは英字・数字・<code>_</code>（アンダーバー）<br>・数字から始めてはダメ（<code>1st</code> は✕、<code>first</code> は○）<br>・大文字と小文字は別もの（<code>Age</code> と <code>age</code> は違う箱）<br>・中身がわかる名前にしよう（<code>a</code> より <code>age</code> のほうがわかりやすい）" },
      { t: "quiz", q: "次のプログラムで表示されるのは？<pre class='sample'>x = 5\nx = x * 2\nprint(x)</pre>", c: ["5", "10", "x * 2"], a: 1, why: "x に 5 を入れ、次に 5 * 2 = 10 を x に入れ直したので 10 です。" },
      { t: "quiz", q: "変数の名前として使えないのは？", c: ["my_score", "score2", "2score"], a: 2, why: "変数の名前は数字から始められません。" },
      { t: "try", id: "3-1", q: "横 <b>width</b> が 5、縦 <b>height</b> が 3 の長方形があります。変数 width と height を作り、面積を変数 <b>area</b> に入れて表示してください。", en: "Create variables width and height, then calculate the area and store it in a variable called area.", starter: "width = 5\nheight = 3\n", tests: [{ lines: ["15"], code: /area\s*=/ }], hints: ["面積は 横 × 縦 です。", "area = width * height と書いて、print(area)"], answer: "width = 5\nheight = 3\narea = width * height\nprint(area)" },
      { t: "try", id: "3-2", q: "ゲームの点数 <b>score</b> を 0 から始めます。コインを3回取って、1回につき 10 点ずつ増やし、最後に点数を表示してください。", en: "Start score at 0. Add 10 points three times, then print the score.", starter: "score = 0\n", tests: [{ lines: ["30"], code: /score\s*(\+=|=\s*score\s*\+)/ }], hints: ["score += 10 を3回書きます。"], answer: "score = 0\nscore += 10\nscore += 10\nscore += 10\nprint(score)" },
      { t: "en", list: [["Create a variable called age and store your age in it.", "age という名前の変数を作り、あなたの年齢を入れなさい。"], ["Assign the value 10 to the variable x.", "変数 x に値 10 を代入しなさい。"]] },
      { t: "words", list: [["variable", "変数", "データを入れる箱"], ["value", "値（あたい）", "箱の中身"], ["assign", "代入する", "箱に値を入れること"], ["update", "更新する", "中身を新しくすること"]] },
    ],
  },
  // ───────────────────────── 4
  {
    title: "文字と数字はちがうもの",
    en: "Data types: strings and numbers",
    goal: "文字（str）と数字（int）の違いを知り、f文字列で上手に表示できるようになる",
    blocks: [
      { t: "p", h: "Pythonでは、データに<b>種類（タイプ）</b>があります。まずはこの3つを覚えましょう。" },
      { t: "table", head: ["種類", "英語の名前", "例"], rows: [["文字列", "str（string）", '"こんにちは"　"3"'], ["整数", "int（integer）", "3　-10　2025"], ["小数", "float", "3.14　0.5"]] },
      { t: "fig", f: "strnum" },
      { t: "code", code: 'print("3" + "4")\nprint(3 + 4)\nprint("ハハ" * 3)' },
      { t: "p", h: "<code>type()</code> を使うと、データの種類を調べられます。" },
      { t: "code", code: 'print(type("3"))\nprint(type(3))\nprint(type(3.5))' },
      { t: "h", h: "文字と数字はそのままつなげない" },
      { t: "p", h: "次のコードはエラーになります。実行して、どんな説明が出るか見てみましょう。" },
      { t: "code", code: 'age = 14\nprint("ぼくは" + age + "歳です")', note: "わざとエラーになるコードです。" },
      { t: "p", h: "直し方は2つあります。<code>str()</code> で数字を文字に変えるか、<b>f文字列</b>を使う方法です。" },
      { t: "code", code: 'age = 14\nprint("ぼくは" + str(age) + "歳です")\nprint(f"ぼくは{age}歳です")' },
      { t: "point", h: "<b>f文字列</b>：\" の前に <code>f</code> を付けると、<code>{ }</code> の中に変数や計算を書けます。<br><code>f\"来年は{age + 1}歳\"</code> → 来年は15歳<br>いちばんかんたんで、よく使う書き方です。<br>※ <code>f</code> を付け忘れると、<code>{age}</code> という文字がそのまま表示されます。エラーにならないので気をつけよう。" },
      { t: "p", h: "反対に、文字を数字に変えたい時は <code>int()</code> を使います。" },
      { t: "code", code: 'a = "15"\nb = int(a)\nprint(b + 5)' },
      { t: "quiz", q: 'print("5" + "5") を実行すると？', c: ["10", "55", "エラー"], a: 1, why: '" " で囲まれた文字どうしの + は、くっつくだけなので 55 です。' },
      { t: "try", id: "4-1", q: '変数 name に "ハナ"、age に 13 が入っています。f文字列を使って <b>ハナさんは13歳です</b> と表示してください。', en: "Use an f-string to print the name and age.", starter: 'name = "ハナ"\nage = 13\n', tests: [{ lines: ["ハナさんは13歳です"], code: /f["']/ }], hints: ['print(f"...") の形で書きます。', '{name} と {age} を使います。'], answer: 'name = "ハナ"\nage = 13\nprint(f"{name}さんは{age}歳です")' },
      { t: "try", id: "4-2", q: "age = 14 のとき、<b>来年は15歳です</b> と表示してください。15 は直接書かずに、age を使って計算しましょう。", en: "Print your age next year by adding 1 to age.", starter: "age = 14\n", tests: [{ lines: ["来年は15歳です"], code: /age\s*\+\s*1/ }], hints: ["{ } の中で計算もできます。", 'print(f"来年は{age + 1}歳です")'], answer: 'age = 14\nprint(f"来年は{age + 1}歳です")' },
      { t: "en", list: [["Use an f-string to print your name and age.", "f文字列を使って、名前と年齢を表示しなさい。"], ["Convert the string to an integer.", "その文字列を整数に変換しなさい。"]] },
      { t: "words", list: [["data type", "データの種類", "str, int, float など"], ["string (str)", "文字列", "\" \" で囲んだ文字"], ["integer (int)", "整数", "小数点のない数"], ["float", "小数", "小数点のある数"], ["convert", "変換する", "種類を変えること"]] },
    ],
  },
  // ───────────────────────── 5
  {
    title: "input で入力を受け取ろう",
    en: "Getting user input",
    goal: "キーボードから入力を受け取り、その結果を表示するプログラムが作れるようになる",
    blocks: [
      { t: "p", h: "ここからがプログラミングの楽しいところ！ <code>input()</code> を使うと、プログラムを使う人（ユーザー）がキーボードで入力した言葉を受け取れます。" },
      { t: "code", code: 'name = input("名前を入力してね: ")\nprint(f"こんにちは、{name}さん！")' },
      { t: "p", h: "実行すると、結果の所に入力欄が出てきます。名前を打って <b>Enter</b>（または「送る」）を押してみましょう。" },
      { t: "p", h: "<code>input(\"…\")</code> の ( ) の中の文字は、入力の前に表示される「質問」です。入力された言葉は、左の変数（この例では name）に入ります。" },
      { t: "h", h: "大事：input() で受け取ったものは「文字」" },
      { t: "fig", f: "input" },
      { t: "p", h: "たとえ数字を入力しても、input() が受け取るのは<b>文字</b>です。そのまま計算するとエラーになります。" },
      { t: "code", code: 'age = input("何歳？ ")\nprint(age + 1)', note: "わざとエラーになるコードです。数字を入力してみよう。" },
      { t: "p", h: "計算したい時は <code>int()</code> で数字に変えましょう。<code>int(input(\"…\"))</code> と1行で書くのがおすすめです。" },
      { t: "code", code: 'age = int(input("何歳？ "))\nprint(f"10年後は{age + 10}歳だね")' },
      { t: "say", h: "入力 → 計算 → 表示。これでもう「使える」プログラムが作れるよ！" },
      { t: "quiz", q: 'x = input() で「5」を入力しました。x の種類は？', c: ["数字（int）", "文字（str）", "小数（float）"], a: 1, why: "input() で受け取ったものは、いつも文字（str）です。" },
      { t: "try", id: "5-1", q: "名前と好きな食べ物を入力してもらい、<b>〇〇さんの好きな食べ物は△△です</b> と表示してください。", en: "Ask the user for their name and favorite food, then print a sentence using both.", starter: 'name = input("名前は？ ")\n', tests: [{ in: ["タロウ", "カレー"], lines: ["タロウさんの好きな食べ物はカレーです"] }, { in: ["ハナ", "すし"], lines: ["ハナさんの好きな食べ物はすしです"] }], hints: ["input() を2回使います。", 'food = input("好きな食べ物は？ ")', 'print(f"{name}さんの好きな食べ物は{food}です")'], answer: 'name = input("名前は？ ")\nfood = input("好きな食べ物は？ ")\nprint(f"{name}さんの好きな食べ物は{food}です")' },
      { t: "try", id: "5-2", q: "2つの数を入力してもらい、たした答えを表示してください。", en: "Ask the user for two numbers and print their sum.", starter: "", tests: [{ in: ["3", "5"], lines: ["8"] }, { in: ["100", "23"], lines: ["123"] }], hints: ["int(input()) を2回使います。", 'a = int(input("1つ目の数: "))'], answer: 'a = int(input("1つ目の数: "))\nb = int(input("2つ目の数: "))\nprint(a + b)' },
      { t: "try", id: "5-3", q: "お店の計算機を作ろう。商品の<b>値段</b>と<b>個数</b>を入力すると、<b>合計は〇〇円です</b> と表示してください。", en: "Ask for the price and the quantity, then print the total.", starter: "", tests: [{ in: ["120", "3"], lines: ["合計は360円です"] }, { in: ["98", "10"], lines: ["合計は980円です"] }], hints: ["値段と個数を int(input()) で受け取ります。", "合計は 値段 * 個数 です。"], answer: 'price = int(input("値段は？ "))\ncount = int(input("何個？ "))\nprint(f"合計は{price * count}円です")' },
      { t: "h", h: "まとめのケーススタディ：ゲームのレベル計算" },
      { t: "p", h: "ここまでに習ったことを組み合わせて、身近な問題をプログラムで解いてみよう。ヒントは少しずつ見られるよ。" },
      { t: "try", id: "まとめ2", case: true, q: "あるゲームでは、<b>経験値100ごとにレベルが1上がります</b>（経験値0〜99はレベル1）。経験値を入力すると、<b>レベル</b>と、<b>次のレベルまであといくつ</b>かを表示するプログラムを作ってください。<pre class='sample'>経験値は？ 250\nレベル 3\n次のレベルまで あと 50</pre>", en: "Ask for experience points. Every 100 points is one level. Print the level and how many points are needed for the next level.", starter: "exp = int(input(\"経験値は？ \"))\n", tests: [{ in: ["250"], lines: ["レベル 3", "あと 50"] }, { in: ["99"], lines: ["レベル 1", "あと 1"] }, { in: ["0"], lines: ["レベル 1", "あと 100"] }, { in: ["100"], lines: ["レベル 2", "あと 100"] }], hints: ["レベルは 1 + exp // 100 で計算できます。", "100で割ったあまり exp % 100 が、今のレベルでためた経験値です。", "あといくつかは 100 - exp % 100"], answer: "exp = int(input(\"経験値は？ \"))\nprint(f\"レベル {1 + exp // 100}\")\nprint(f\"次のレベルまで あと {100 - exp % 100}\")" },
      { t: "en", list: [["Ask the user for their name.", "ユーザーに名前をたずねなさい。"], ["Ask the user for two numbers and print their sum.", "ユーザーに2つの数をたずね、その合計（和）を表示しなさい。"], ["Ask the user to enter a number.", "ユーザーに数を入力してもらいなさい。"]] },
      { t: "words", list: [["input", "入力", "キーボードから受け取るデータ"], ["user", "ユーザー", "プログラムを使う人"], ["prompt", "プロンプト", "入力の前に出す質問の文"], ["sum", "合計・和", "たした答え"], ["enter", "入力する", "キーボードで打つこと"]] },
    ],
  },
  // ───────────────────────── 6
  {
    title: "if で分かれ道を作ろう",
    en: "Making decisions with if",
    goal: "条件によって、ちがう動きをするプログラムが作れるようになる",
    blocks: [
      { t: "p", h: "「もし雨なら、かさを持っていく。そうでなければ、持っていかない」。こんなふうに、<b>条件によって動きを変える</b>のが <code>if</code>（イフ）です。" },
      { t: "fig", f: "ifflow" },
      { t: "code", code: 'age = int(input("何歳？ "))\nif age >= 13:\n    print("中学生以上だね")\nelse:\n    print("小学生かな？")\nprint("おわり")' },
      { t: "p", h: "何回か実行して、10 や 15 など、いろいろな数を入力してみましょう。" },
      { t: "h", h: "書き方のルール" },
      { t: "fig", f: "indent" },
      { t: "p", h: "① if の行の最後に <code>:</code>（コロン）を付ける<br>② 条件に合った時にやることは、<b>スペース4つ下げて</b>書く（インデント／字下げ）<br>③ <code>else:</code> は「そうでなければ」。なくてもOK<br>このサイトでは、: のあとに改行すると自動でスペースが入ります。<b>Tab</b> キーでもスペース4つが入ります。" },
      { t: "h", h: "くらべるための記号" },
      { t: "table", head: ["記号", "意味", "例（True になる）"], rows: [["==", "等しい", "5 == 5"], ["!=", "等しくない", "5 != 3"], [">", "より大きい", "5 > 3"], ["<", "より小さい", "3 < 5"], [">=", "以上", "5 >= 5"], ["<=", "以下", "3 <= 5"]] },
      { t: "point", h: "「等しいか調べる」は <code>==</code>（イコール2つ）。<code>=</code>（1つ）は「箱に入れる」なので、まちがえないように！" },
      { t: "code", code: 'answer = input("日本の首都は？ ")\nif answer == "東京":\n    print("正解！")\nelse:\n    print("ざんねん！")' },
      { t: "quiz", q: "「x が 10 と等しい」を表すのは？", c: ["x = 10", "x == 10", "x => 10"], a: 1, why: "等しいかどうかを調べる時は == を使います。" },
      { t: "try", id: "6-1", q: "テストの点数を入力してもらい、<b>60点以上</b>なら <b>合格！</b>、それ以外なら <b>ざんねん…</b> と表示してください。", en: 'If the score is 60 or more, print "Pass". Otherwise, print "Fail".', starter: 'score = int(input("点数は？ "))\n', tests: [{ in: ["59"], lines: ["ざんねん…"], not: ["合格"] }, { in: ["75"], lines: ["合格！"], not: ["ざんねん"] }, { in: ["40"], lines: ["ざんねん…"], not: ["合格"] }, { in: ["60"], lines: ["合格！"], not: ["ざんねん"] }], hints: ["「以上」は >= です。", "if score >= 60:"], answer: 'score = int(input("点数は？ "))\nif score >= 60:\n    print("合格！")\nelse:\n    print("ざんねん…")' },
      { t: "try", id: "6-2", q: "数を入力してもらい、<b>偶数</b>か<b>奇数</b>かを表示してください。", en: "Ask for a number and print whether it is even or odd.", starter: "", tests: [{ in: ["4"], lines: ["偶数"], not: ["奇数"] }, { in: ["7"], lines: ["奇数"], not: ["偶数"] }, { in: ["0"], lines: ["偶数"], not: ["奇数"] }], hints: ["2で割ったあまりが 0 なら偶数です。", "if n % 2 == 0:"], answer: 'n = int(input("数を入力: "))\nif n % 2 == 0:\n    print("偶数")\nelse:\n    print("奇数")' },
      { t: "en", list: [['If the score is 60 or more, print "Pass". Otherwise, print "Fail".', "点数が60以上なら「Pass（合格）」、そうでなければ「Fail（不合格）」と表示しなさい。"], ["Check whether the number is even or odd.", "その数が偶数か奇数か調べなさい。"]] },
      { t: "words", list: [["if", "もし", "条件で分かれる"], ["else", "そうでなければ", "条件に合わなかった時"], ["condition", "条件", "はい／いいえで答えられること"], ["equal", "等しい", "=="], ["indent", "字下げ", "行の頭のスペース"], ["even / odd", "偶数／奇数", ""]] },
    ],
  },
  // ───────────────────────── 7
  {
    title: "elif と and / or",
    en: "elif, and, or",
    goal: "3つ以上の分かれ道や、2つの条件を組み合わせた判断ができるようになる",
    blocks: [
      { t: "p", h: "分かれ道が3つ以上ある時は <code>elif</code>（エルイフ。else if の略）を使います。" },
      { t: "fig", f: "elif" },
      { t: "code", code: 'score = int(input("テストの点数は？ "))\nif score >= 90:\n    print("すごい！ A")\nelif score >= 70:\n    print("いいね！ B")\nelif score >= 50:\n    print("まあまあ C")\nelse:\n    print("次がんばろう D")' },
      { t: "point", h: "上から順に調べて、<b>最初に当てはまった所だけ</b>実行します。85点なら「90以上？」→いいえ、「70以上？」→はい、で B が表示されて終わり。下の条件はもう調べません。" },
      { t: "h", h: "and と or で条件を組み合わせる" },
      { t: "table", head: ["書き方", "意味"], rows: [["A and B", "A も B も両方 True の時"], ["A or B", "A か B の、どちらかが True の時"], ["not A", "A が True でない時"]] },
      { t: "code", code: 'age = 14\nhas_ticket = True\nif age >= 12 and has_ticket:\n    print("入場できます")\nelse:\n    print("入場できません")' },
      { t: "p", h: "<code>True</code>（トゥルー）は「はい・正しい」、<code>False</code>（フォルス）は「いいえ・正しくない」という意味の特別な値です。最初の文字は大文字で書きます。" },
      { t: "code", code: 'day = input("今日は何曜日？（例：土）")\nif day == "土" or day == "日":\n    print("休みの日だ！")\nelse:\n    print("学校の日だね")' },
      { t: "quiz", q: "上の点数のプログラムで、85 を入力すると何が表示される？", c: ["すごい！ A", "いいね！ B", "B と C の両方"], a: 1, why: "最初に当てはまるのは「70以上」なので B だけが表示されます。" },
      { t: "try", id: "7-1", q: "気温を入力してもらい、<b>30以上</b>なら <b>暑い</b>、<b>15以上</b>なら <b>ちょうどいい</b>、それ以外なら <b>寒い</b> と表示してください。", en: 'Print "Hot" if the temperature is 30 or higher, "Nice" if it is 15 or higher, and "Cold" otherwise.', starter: 'temp = int(input("気温は？ "))\n', tests: [{ in: ["32"], lines: ["暑い"], not: ["寒い", "ちょうど"] }, { in: ["20"], lines: ["ちょうどいい"], not: ["暑い", "寒い"] }, { in: ["15"], lines: ["ちょうどいい"], not: ["暑い", "寒い"] }, { in: ["5"], lines: ["寒い"], not: ["暑い", "ちょうど"] }, { in: ["30"], lines: ["暑い"], not: ["寒い", "ちょうど"] }, { in: ["29"], lines: ["ちょうどいい"], not: ["暑い", "寒い"] }, { in: ["14"], lines: ["寒い"], not: ["暑い", "ちょうど"] }], hints: ["if → elif → else の順に書きます。", "大きい数の条件から先に調べます。"], answer: 'temp = int(input("気温は？ "))\nif temp >= 30:\n    print("暑い")\nelif temp >= 15:\n    print("ちょうどいい")\nelse:\n    print("寒い")' },
      { t: "try", id: "7-2", q: "遊園地の料金です。年齢を入力して、<b>6歳未満</b>は <b>無料</b>、<b>65歳以上</b>も <b>無料</b>、それ以外は <b>800円</b> と表示してください。（or を使ってみよう）", en: "Children under 6 and people 65 or older are free. Everyone else pays 800 yen.", starter: 'age = int(input("年齢は？ "))\n', tests: [{ in: ["3"], lines: ["無料"], not: ["800"] }, { in: ["70"], lines: ["無料"], not: ["800"] }, { in: ["14"], lines: ["800円"], not: ["無料"] }, { in: ["65"], lines: ["無料"], not: ["800"] }, { in: ["5"], lines: ["無料"], not: ["800"] }, { in: ["6"], lines: ["800円"], not: ["無料"] }, { in: ["64"], lines: ["800円"], not: ["無料"] }], hints: ["「6歳未満」は age < 6 です。", "if age < 6 or age >= 65:"], answer: 'age = int(input("年齢は？ "))\nif age < 6 or age >= 65:\n    print("無料")\nelse:\n    print("800円")' },
      { t: "h", h: "まとめのケーススタディ：うるう年の判定" },
      { t: "p", h: "ここまでに習ったことを組み合わせて、身近な問題をプログラムで解いてみよう。ヒントは少しずつ見られるよ。" },
      { t: "try", id: "まとめ3", case: true, q: "<b>うるう年</b>（2月が29日まである年）は、次のルールで決まります。<br>・4で割り切れる年はうるう年<br>・ただし、100で割り切れる年はうるう年ではない<br>・ただし、400で割り切れる年はうるう年<br>年を入力して、うるう年なら <b>うるう年です</b>、そうでなければ <b>ちがいます</b> と表示してください。", en: "Write a program that checks whether a year is a leap year.", starter: "year = int(input(\"西暦は？ \"))\n", tests: [{ in: ["2024"], lines: ["うるう年です"], not: ["ちがいます"] }, { in: ["2023"], lines: ["ちがいます"], not: ["うるう年です"] }, { in: ["1900"], lines: ["ちがいます"], not: ["うるう年です"] }, { in: ["2000"], lines: ["うるう年です"], not: ["ちがいます"] }], hints: ["「割り切れる」は、あまりが0ということ。year % 4 == 0", "400で割り切れる時を先に調べると、かんたんになります。if → elif → elif → else の順に。", "if year % 400 == 0: うるう年 / elif year % 100 == 0: ちがう / elif year % 4 == 0: うるう年 / else: ちがう"], answer: "year = int(input(\"西暦は？ \"))\nif year % 400 == 0:\n    print(\"うるう年です\")\nelif year % 100 == 0:\n    print(\"ちがいます\")\nelif year % 4 == 0:\n    print(\"うるう年です\")\nelse:\n    print(\"ちがいます\")" },
      { t: "en", list: [['Print "Hot" if the temperature is 30 or higher.', "気温が30以上なら「Hot（暑い）」と表示しなさい。"], ["Use elif to check more than two conditions.", "elif を使って、3つ以上の条件を調べなさい。"]] },
      { t: "words", list: [["elif", "そうでなく、もし", "else if の略"], ["and", "かつ", "両方"], ["or", "または", "どちらか"], ["not", "〜でない", "反対"], ["True / False", "正しい／正しくない", "ブール値"], ["boolean", "ブール値", "True か False の値"]] },
    ],
  },
  // ───────────────────────── 8
  {
    title: "for でくり返そう",
    en: "Loops with for",
    goal: "for と range() で、決まった回数のくり返しができるようになる",
    blocks: [
      { t: "p", h: "「ジャンプ」と100回表示したい時、print() を100回書くのは大変です。そんな時は <code>for</code>（フォー）を使ってくり返します。" },
      { t: "code", code: 'for i in range(5):\n    print("ジャンプ！", i)' },
      { t: "fig", f: "forloop" },
      { t: "p", h: "<code>range(5)</code> は「0, 1, 2, 3, 4」という5つの数を順番に作ります。<b>0から始まって、5の1つ手前まで</b>です。変数 <code>i</code> には、くり返すたびに次の数が入ります。" },
      { t: "p", h: "if と同じで、行の最後に <code>:</code>、くり返したい行は<b>スペース4つ下げ</b>ます。" },
      { t: "h", h: "range のいろいろな使い方" },
      { t: "table", head: ["書き方", "作られる数"], rows: [["range(5)", "0, 1, 2, 3, 4"], ["range(1, 6)", "1, 2, 3, 4, 5"], ["range(0, 10, 2)", "0, 2, 4, 6, 8（2つとばし）"], ["range(5, 0, -1)", "5, 4, 3, 2, 1（へっていく）"]] },
      { t: "code", code: "for n in range(1, 6):\n    print(n)\nprint(\"---\")\nfor n in range(0, 10, 2):\n    print(n)" },
      { t: "h", h: "くり返しで合計を出す" },
      { t: "p", h: "1から10までたすと？ 変数を「入れもの」にして、くり返すたびにたしていきます。" },
      { t: "code", code: "total = 0\nfor n in range(1, 11):\n    total = total + n\nprint(total)" },
      { t: "say", h: "1から100までの合計も、range(1, 101) にするだけ。コンピューターなら一瞬だよ！" },
      { t: "p", h: "文字列も for で1文字ずつ取り出せます。" },
      { t: "code", code: 'for ch in "PYTHON":\n    print(ch)' },
      { t: "quiz", q: 'for i in range(3): のくり返しで、i に入る数は？', c: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3"], a: 1, why: "range(3) は 0 から始まって、3 の1つ手前の 2 までです。" },
      { t: "try", id: "8-1", q: "for を使って、1 から 10 までの数を1行に1つずつ表示してください。", en: "Use a for loop to print the numbers from 1 to 10.", starter: "", tests: [{ exact: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10", code: /for/ }], hints: ["range(1, 11) を使います。", "for n in range(1, 11):"], answer: "for n in range(1, 11):\n    print(n)" },
      { t: "try", id: "8-2", q: "九九の7の段を表示してください。<pre class='sample'>7 x 1 = 7\n7 x 2 = 14\n…\n7 x 9 = 63</pre>", en: "Print the multiplication table for 7.", starter: "for i in range(1, 10):\n    ", tests: [{ exact: Array.from({ length: 9 }, (_, i) => `7 x ${i + 1} = ${7 * (i + 1)}`).join("\n") }], hints: ["f文字列を使うとかんたんです。", 'print(f"7 x {i} = {7 * i}")'], answer: 'for i in range(1, 10):\n    print(f"7 x {i} = {7 * i}")' },
      { t: "try", id: "8-3", q: "回数を入力してもらい、その回数だけ <b>がんばれ！</b> と表示してください。", en: 'Ask for a number and print "Good luck!" that many times.', starter: 'n = int(input("何回？ "))\n', tests: [{ in: ["3"], fn: (out) => (out.match(/がんばれ！/g) || []).length === 3 || "「がんばれ！」がちょうど3回表示されていないよ" }, { in: ["5"], fn: (out) => (out.match(/がんばれ！/g) || []).length === 5 || "5を入力した時に、ちょうど5回になっていないよ" }], hints: ["range(n) を使います。"], answer: 'n = int(input("何回？ "))\nfor i in range(n):\n    print("がんばれ！")' },
      { t: "en", list: [["Use a for loop to print the numbers from 1 to 10.", "for ループを使って、1から10までの数を表示しなさい。"], ["Repeat the message five times.", "そのメッセージを5回くり返しなさい。"]] },
      { t: "words", list: [["for", "〜について", "くり返しの命令"], ["loop", "ループ", "くり返し"], ["range", "範囲", "数のならびを作る"], ["repeat", "くり返す", ""], ["total", "合計", ""]] },
    ],
  },
  // ───────────────────────── 9
  {
    title: "while で条件つきくり返し",
    en: "Loops with while",
    goal: "条件が合っている間ずっとくり返す while と、途中でぬける break を使えるようになる",
    blocks: [
      { t: "p", h: "<code>while</code>（ホワイル）は、<b>条件が True の間ずっと</b>くり返します。何回くり返すか、前もって決まっていない時に便利です。" },
      { t: "fig", f: "whileloop" },
      { t: "code", code: 'count = 3\nwhile count > 0:\n    print(count)\n    count = count - 1\nprint("発射！")' },
      { t: "p", h: "count が 3 → 2 → 1 とへっていき、0 になった所で「count > 0」が False になるので、くり返しが終わります。" },
      { t: "h", h: "正解するまでくり返す" },
      { t: "code", code: 'password = ""\nwhile password != "python":\n    password = input("あいことばは？ ")\nprint("どうぞお入りください")', note: "あいことばは python です。わざとまちがえてみよう。" },
      { t: "h", h: "break でぬける" },
      { t: "p", h: "<code>while True:</code> と書くと、ずっとくり返します。<code>break</code>（ブレイク）を使うと、そこでくり返しをぬけられます。" },
      { t: "code", code: 'while True:\n    word = input("言葉を入力（やめる で終了）: ")\n    if word == "やめる":\n        break\n    print(f"「{word}」だね")\nprint("おしまい")' },
      { t: "point", h: "<b>無限ループに注意！</b> 条件がずっと True のままだと、プログラムが終わらなくなります。そんな時は <b>■ 停止</b> ボタンを押せば止まります。" },
      { t: "quiz", q: "次のプログラムで、print は何回実行される？<pre class='sample'>n = 0\nwhile n < 3:\n    print(n)\n    n += 1</pre>", c: ["2回", "3回", "4回"], a: 1, why: "n が 0, 1, 2 の時に表示され、3 になった所で終わるので3回です。" },
      { t: "try", id: "9-1", q: "数を入力してもらって、どんどんたしていきます。<b>0 が入力されたら終わり</b>にして、最後に <b>合計は〇〇</b> と表示してください。", en: "Keep asking for numbers and add them up. Stop when the user enters 0, then print the total.", starter: "total = 0\n", tests: [{ in: ["10", "20", "5", "0"], lines: ["合計は35"] }, { in: ["0"], lines: ["合計は0"] }], hints: ["while True: と break を使います。", "入力した数が 0 なら break。そうでなければ total に足します。"], answer: 'total = 0\nwhile True:\n    n = int(input("数を入力（0で終わり）: "))\n    if n == 0:\n        break\n    total += n\nprint(f"合計は{total}")' },
      { t: "try", id: "9-2", q: "カウントダウンを作ろう。数を入力してもらい、その数から 1 まで1つずつ表示して、最後に <b>スタート！</b> と表示してください。while を使ってみましょう。", en: 'Ask for a number and count down to 1 using a while loop, then print "Start!".', starter: 'n = int(input("いくつから？ "))\n', tests: [{ in: ["3"], lines: ["スタート！"], code: /while/, fn: countdown(3) }, { in: ["5"], lines: ["スタート！"], fn: countdown(5) }], hints: ["while n > 0: の中で print(n) して n を1へらします。"], answer: 'n = int(input("いくつから？ "))\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("スタート！")' },
      { t: "h", h: "まとめのケーススタディ：FizzBuzz（フィズバズ）" },
      { t: "p", h: "ここまでに習ったことを組み合わせて、身近な問題をプログラムで解いてみよう。ヒントは少しずつ見られるよ。" },
      { t: "p", h: "FizzBuzz は、世界中のプログラミングの授業や試験で出てくる、とても有名な問題です。英語の授業で出てきても、もう大丈夫！" },
      { t: "try", id: "まとめ4", case: true, q: "1 から 20 までの数を順番に表示します。ただし、<b>3の倍数</b>の時は数の代わりに <b>Fizz</b>、<b>5の倍数</b>の時は <b>Buzz</b>、<b>3と5の両方の倍数</b>（15の倍数）の時は <b>FizzBuzz</b> と表示してください。<pre class='sample'>1\n2\nFizz\n4\nBuzz\nFizz\n…\n14\nFizzBuzz\n…</pre>", en: "Print the numbers from 1 to 20. For multiples of 3 print \"Fizz\", for multiples of 5 print \"Buzz\", and for multiples of both print \"FizzBuzz\".", starter: "for i in range(1, 21):\n    ", tests: [{ exact: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz" }], hints: ["「3の倍数」は i % 3 == 0 です。", "15の倍数（両方）を、いちばん最初に調べるのがコツです。そうしないと Fizz で止まってしまいます。", "if i % 15 == 0: → elif i % 3 == 0: → elif i % 5 == 0: → else: print(i)"], answer: "for i in range(1, 21):\n    if i % 15 == 0:\n        print(\"FizzBuzz\")\n    elif i % 3 == 0:\n        print(\"Fizz\")\n    elif i % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(i)" },
      { t: "en", list: [['Keep asking the user for a word until they type "quit".', "ユーザーが「quit」と打つまで、言葉をたずね続けなさい。"], ["Use break to exit the loop.", "break を使ってループをぬけなさい。"]] },
      { t: "words", list: [["while", "〜の間", "条件つきのくり返し"], ["break", "こわす・ぬける", "ループをぬける"], ["infinite loop", "無限ループ", "終わらないくり返し"], ["until", "〜まで", ""], ["quit", "やめる", ""]] },
    ],
  },
  // ───────────────────────── 10
  {
    title: "リストでまとめて管理",
    en: "Lists",
    goal: "リストを作り、番号で取り出したり、追加したり、for で全部使ったりできるようになる",
    blocks: [
      { t: "p", h: "<b>リスト</b>は、たくさんのデータを1つにまとめて入れられる箱です。<code>[ ]</code> の中に、カンマで区切って並べます。" },
      { t: "fig", f: "list" },
      { t: "code", code: 'fruits = ["りんご", "バナナ", "みかん"]\nprint(fruits)\nprint(fruits[0])\nprint(fruits[2])\nprint(len(fruits))' },
      { t: "point", h: "リストの番号（インデックス）は <b>0 から始まります</b>。1番目は [0]、2番目は [1] です。<code>len()</code> で中身の数がわかります。" },
      { t: "h", h: "追加する・変える" },
      { t: "code", code: 'fruits = ["りんご", "バナナ"]\nfruits.append("ぶどう")\nprint(fruits)\nfruits[0] = "メロン"\nprint(fruits)' },
      { t: "h", h: "for で1つずつ取り出す" },
      { t: "p", h: "リストと for は相性バツグン。中身を1つずつ順番に取り出せます。" },
      { t: "code", code: 'fruits = ["りんご", "バナナ", "みかん"]\nfor f in fruits:\n    print(f"{f}が好き")' },
      { t: "h", h: "数のリストは計算もかんたん" },
      { t: "code", code: "scores = [80, 65, 92, 74]\nprint(\"合計:\", sum(scores))\nprint(\"最高点:\", max(scores))\nprint(\"最低点:\", min(scores))\nprint(\"平均:\", sum(scores) / len(scores))" },
      { t: "quiz", q: 'a = ["A", "B", "C"] のとき、print(a[1]) は？', c: ["A", "B", "C"], a: 1, why: "番号は 0 から始まるので、[1] は2番目の B です。" },
      { t: "try", id: "10-1", q: "テストの点数 <code>scores = [70, 85, 90, 55]</code> があります。<b>合計</b>と<b>平均</b>を、この順に2行で表示してください。", en: "Print the total and the average of the scores.", starter: "scores = [70, 85, 90, 55]\n", tests: [{ lines: ["300", "75"] }], hints: ["合計は sum(scores)", "平均は 合計 ÷ 個数。個数は len(scores)"], answer: "scores = [70, 85, 90, 55]\nprint(sum(scores))\nprint(sum(scores) / len(scores))" },
      { t: "try", id: "10-2", q: "からっぽのリスト <code>items = []</code> を作り、<b>3回</b>入力してもらった言葉を append で追加して、最後にリストを表示してください。", en: "Ask the user for three words, add them to a list, and print the list.", starter: "items = []\n", tests: [{ in: ["ペン", "ノート", "消しゴム"], lines: ["['ペン', 'ノート', '消しゴム']"] }], hints: ["for i in range(3): の中で input() と append を使います。", "items.append(word)"], answer: 'items = []\nfor i in range(3):\n    word = input("何を入れる？ ")\n    items.append(word)\nprint(items)' },
      { t: "en", list: [["Create a list of your three favorite foods and print each one.", "好きな食べ物3つのリストを作り、1つずつ表示しなさい。"], ["Add an item to the end of the list.", "リストの最後に項目を追加しなさい。"], ["Find the average of the numbers in the list.", "リストの数の平均を求めなさい。"]] },
      { t: "words", list: [["list", "リスト", "データのならび"], ["index", "インデックス・番号", "0から始まる"], ["append", "追加する", "最後に付け加える"], ["length (len)", "長さ", "中身の数"], ["item / element", "要素", "リストの中の1つ1つ"], ["average", "平均", ""]] },
    ],
  },
  // ───────────────────────── 11
  {
    title: "関数：自分だけの命令を作る",
    en: "Functions",
    goal: "def で関数を作り、引数と return を使えるようになる",
    blocks: [
      { t: "p", h: "<code>print()</code> や <code>input()</code> は、Pythonが最初から用意してくれている<b>関数（かんすう）</b>です。じつは、自分で新しい関数を作ることもできます。" },
      { t: "code", code: 'def greet():\n    print("やあ！")\n    print("今日もがんばろう")\n\ngreet()\ngreet()' },
      { t: "p", h: "<code>def</code>（デフ。define＝定義する）で関数を作ります。作っただけでは動かず、<code>greet()</code> のように<b>呼び出した時</b>に中身が実行されます。何度でも呼び出せます。" },
      { t: "h", h: "引数：関数に値を渡す" },
      { t: "code", code: 'def greet(name):\n    print(f"やあ、{name}さん！")\n\ngreet("タロウ")\ngreet("ハナ")' },
      { t: "p", h: "( ) の中の <code>name</code> を<b>引数（ひきすう）</b>と言います。呼び出す時に渡した値が name に入ります。" },
      { t: "h", h: "return：結果を返す" },
      { t: "fig", f: "func" },
      { t: "code", code: "def double(n):\n    return n * 2\n\nanswer = double(21)\nprint(answer)\nprint(double(100))" },
      { t: "point", h: "<code>print</code> は「画面に表示する」だけ。<code>return</code> は「結果を呼び出した所に返す」。返された値は、変数に入れたり、計算に使ったりできます。" },
      { t: "quiz", q: "次のプログラムで表示されるのは？<pre class='sample'>def f(x):\n    return x + 3\n\nprint(f(4))</pre>", c: ["4", "7", "x + 3"], a: 1, why: "f(4) を呼ぶと x に 4 が入り、4 + 3 = 7 が返ってきます。" },
      { t: "try", id: "11-1", q: "1辺の長さを受け取って、正方形の面積を返す関数 <b>area</b> を作ってください。下の2行はそのままで、25 と 144 が表示されればOKです。", en: "Define a function called area that returns the area of a square.", starter: "def area(side):\n    \n\nprint(area(5))\nprint(area(12))", tests: [{ lines: ["25", "144"], code: /def\s+area/ }], hints: ["面積は 1辺 × 1辺", "return side * side"], answer: "def area(side):\n    return side * side\n\nprint(area(5))\nprint(area(12))" },
      { t: "try", id: "11-2", q: "値段を受け取って、<b>消費税10%を足した値段</b>を返す関数 <b>with_tax</b> を作ってください。（小数にならないように、<code>price * 110 // 100</code> で計算します）", en: "Define a function that returns the price including 10% tax.", starter: "def with_tax(price):\n    \n\nprint(with_tax(1000))\nprint(with_tax(250))", tests: [{ lines: ["1100", "275"], code: /def\s+with_tax/ }], hints: ["return price * 110 // 100"], answer: "def with_tax(price):\n    return price * 110 // 100\n\nprint(with_tax(1000))\nprint(with_tax(250))" },
      { t: "h", h: "まとめのケーススタディ：成績表を作ろう" },
      { t: "p", h: "ここまでに習ったことを組み合わせて、身近な問題をプログラムで解いてみよう。ヒントは少しずつ見られるよ。" },
      { t: "try", id: "まとめ5", case: true, q: "点数を受け取って成績を返す関数 <b>grade(score)</b> を作ってください。<b>80点以上は A</b>、<b>60点以上は B</b>、<b>それ以外は C</b> です。そして、リスト <code>scores</code> の点数を1つずつ「<b>78点 → B</b>」の形で表示し、最後に<b>平均点</b>を表示してください。", en: "Define a function that returns a grade for a score, then print the grade for each score in the list and the average.", starter: "scores = [92, 78, 55, 64]\n\ndef grade(score):\n    \n", tests: [{ lines: ["92点 → A", "78点 → B", "55点 → C", "64点 → B", "72.25"], code: /def\s+grade/, after: "assert grade(80) == \"A\", \"80点ちょうどは A だよ\"\nassert grade(79) == \"B\", \"79点は B だよ（A は80点以上）\"\nassert grade(60) == \"B\", \"60点ちょうどは B だよ\"\nassert grade(59) == \"C\", \"59点は C だよ\"" }], hints: ["grade の中は if / elif / else で、return \"A\" のように返します。", "for s in scores: の中で print(f\"{s}点 → {grade(s)}\")", "平均は sum(scores) / len(scores)"], answer: "scores = [92, 78, 55, 64]\n\ndef grade(score):\n    if score >= 80:\n        return \"A\"\n    elif score >= 60:\n        return \"B\"\n    else:\n        return \"C\"\n\nfor s in scores:\n    print(f\"{s}点 → {grade(s)}\")\nprint(sum(scores) / len(scores))" },
      { t: "en", list: [["Define a function called square that returns the square of a number.", "数の2乗を返す square という関数を定義しなさい。"], ["Call the function with the argument 5.", "引数 5 でその関数を呼び出しなさい。"]] },
      { t: "words", list: [["function", "関数", "命令のまとまり"], ["define (def)", "定義する", "関数を作る"], ["argument", "引数", "関数に渡す値"], ["return", "返す", "結果を返す"], ["call", "呼び出す", "関数を使う"]] },
    ],
  },
  // ───────────────────────── 12
  {
    title: "random で数当てゲーム",
    en: "Random numbers and a guessing game",
    goal: "random を使い、これまでの知識を組み合わせてゲームを作る",
    blocks: [
      { t: "p", h: "<code>random</code>（ランダム）を使うと、サイコロのように<b>毎回ちがう数</b>を出せます。ゲームには欠かせない道具です。" },
      { t: "fig", f: "dice" },
      { t: "code", code: "import random\n\nprint(random.randint(1, 6))", note: "何回も実行してみよう。毎回ちがう数が出るよ。" },
      { t: "p", h: "<code>import random</code> は「random という道具箱を使います」という意味です。プログラムの最初に1回だけ書きます。<code>random.randint(1, 6)</code> は 1〜6 のどれか（6も入る）を出します。" },
      { t: "h", h: "リストからランダムに選ぶ" },
      { t: "code", code: 'import random\n\nkuji = ["大吉", "中吉", "小吉", "吉", "凶"]\nprint("今日の運勢は…")\nprint(random.choice(kuji))' },
      { t: "h", h: "数当てゲームを作ろう" },
      { t: "p", h: "コンピューターが決めた 1〜100 の数を当てるゲームです。これまで習ったものが全部入っています！" },
      { t: "code", code: 'import random\n\nanswer = random.randint(1, 100)\ntries = 0\nprint("1〜100の数を当ててね！")\n\nwhile True:\n    guess = int(input("予想は？ "))\n    tries += 1\n    if guess < answer:\n        print("もっと大きいよ")\n    elif guess > answer:\n        print("もっと小さいよ")\n    else:\n        print(f"正解！ {tries}回で当たったよ")\n        break' },
      { t: "table", head: ["使っているもの", "どこで習った？"], rows: [["import random / randint", "このレッスン"], ["変数 answer, tries", "3. 変数"], ["int(input())", "5. 入力"], ["if / elif / else", "6・7. 分かれ道"], ["while True / break", "9. while"], ["f文字列", "4. 文字と数字"]] },
      { t: "say", h: "うまく作戦を立てると、7回以内に必ず当てられるよ。まず 50 を入力してみて！" },
      { t: "quiz", q: "random.randint(1, 3) で出ることがない数は？", c: ["1", "3", "0"], a: 2, why: "randint(1, 3) は 1, 2, 3 のどれかです。0 は出ません。" },
      { t: "try", id: "12-1", q: "サイコロを2つふって、それぞれの目と合計を表示するプログラムを作ってください。最後の行に<b>合計</b>を表示しましょう。", en: "Roll two dice and print the total.", starter: "import random\n\n", tests: [1, 2, 3, 4, 5, 6].map((seed) => ({ seed, fn: diceSum })), hints: ["a = random.randint(1, 6) と b = random.randint(1, 6) を作ります。", 'print("合計:", a + b)'], answer: 'import random\n\na = random.randint(1, 6)\nb = random.randint(1, 6)\nprint("1つ目:", a)\nprint("2つ目:", b)\nprint("合計:", a + b)' },
      { t: "try", id: "12-2", q: "おみくじを改造しよう。名前を入力してもらい、<b>〇〇さんの運勢は△△</b> と表示してください（△△ は大吉・中吉・小吉・吉・凶 からランダム）。", en: "Ask for the user's name and print a random fortune for them.", starter: "import random\n\nkuji = [\"大吉\", \"中吉\", \"小吉\", \"吉\", \"凶\"]\n", tests: [{ in: ["タロウ"], fn: (out) => /タロウさんの運勢は(大吉|中吉|小吉|吉|凶)/.test(out) || "「タロウさんの運勢は大吉」のような形で表示してね" }], hints: ["name = input(\"名前は？ \") で名前を受け取ります。", "print(f\"{name}さんの運勢は{random.choice(kuji)}\")"], answer: "import random\n\nkuji = [\"大吉\", \"中吉\", \"小吉\", \"吉\", \"凶\"]\nname = input(\"名前は？ \")\nprint(f\"{name}さんの運勢は{random.choice(kuji)}\")" },
      { t: "en", list: [["Write a number guessing game.", "数当てゲームを書きなさい。"], ["Generate a random number between 1 and 100.", "1から100の間のランダムな数を作りなさい。"], ['Tell the user if their guess is "too high" or "too low".', "ユーザーの予想が「大きすぎる」か「小さすぎる」かを伝えなさい。"]] },
      { t: "words", list: [["import", "取りこむ", "道具箱を使えるようにする"], ["module", "モジュール", "道具箱"], ["random", "ランダム", "でたらめ・毎回ちがう"], ["guess", "予想・推測", ""], ["too high / too low", "大きすぎ／小さすぎ", ""]] },
    ],
  },
  // ───────────────────────── 13
  {
    title: "卒業制作：じゃんけんゲーム",
    en: "Final project: Rock, Paper, Scissors",
    goal: "1つのゲームを、小さな部品に分けて組み立てる",
    blocks: [
      { t: "p", h: "いよいよ卒業制作です。コンピューターとじゃんけんをするゲームを作りましょう。大きなプログラムを作る時は、まず<b>やることを小さく分ける</b>のがコツです。" },
      { t: "fig", f: "janken" },
      { t: "p", h: "# から後ろは<b>コメント</b>と言って、実行されないメモです。自分や他の人のために、説明を書いておけます。" },
      { t: "code", code: 'import random\n\n# 1. 人の手を入力する\nme = input("グー・チョキ・パー どれを出す？ ")\n\n# 2. コンピューターの手を決める\ncpu = random.choice(["グー", "チョキ", "パー"])\nprint(f"コンピューターは {cpu}")\n\n# 3. 勝ち負けを判定する\nif me == cpu:\n    result = "あいこ"\nelif (me == "グー" and cpu == "チョキ") or (me == "チョキ" and cpu == "パー") or (me == "パー" and cpu == "グー"):\n    result = "あなたの勝ち！"\nelse:\n    result = "あなたの負け…"\n\n# 4. 結果を表示する\nprint(result)' },
      { t: "say", h: "動いたかな？ でもこのままだと、「ぐー」とひらがなで入力すると負けになっちゃう。どうすれば良くなるか考えてみよう。" },
      { t: "h", h: "改造アイデア" },
      { t: "p", h: "・入力が グー・チョキ・パー 以外なら「もう一度入力してね」と言う（while を使う）<br>・3回勝負にして、勝った回数を数える（for と変数）<br>・グーを 1、チョキを 2、パーを 3 の数字で入力できるようにする<br>・英語版（rock / paper / scissors）を作る" },
      { t: "try", id: "13-1", q: "じゃんけんゲームを改造して、<b>3回勝負</b>にしてください。for か while を使って3回くり返し、最後に勝った回数を表示しましょう。（チェックでは、グー・チョキ・パーの順に入力してためします）", en: "Change the game so that you play three rounds and count your wins.", starter: 'import random\n\nwins = 0\n\n# ここに3回くり返す処理を書こう\n\nprint(f"勝った回数: {wins}")', tests: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seed) => ({ seed, in: ["グー", "チョキ", "パー"], fn: jankenWins })), hints: ["for i in range(3): の中に、じゃんけん1回分のコードを入れます。", "勝った時に wins += 1 をします。", "中に入れたコードは、全部スペース4つ下げます。"], answer: 'import random\n\nwins = 0\nfor i in range(3):\n    me = input("グー・チョキ・パー どれを出す？ ")\n    cpu = random.choice(["グー", "チョキ", "パー"])\n    print(f"コンピューターは {cpu}")\n    if me == cpu:\n        print("あいこ")\n    elif (me == "グー" and cpu == "チョキ") or (me == "チョキ" and cpu == "パー") or (me == "パー" and cpu == "グー"):\n        print("あなたの勝ち！")\n        wins += 1\n    else:\n        print("あなたの負け…")\n\nprint(f"勝った回数: {wins}")' },
      { t: "h", h: "卒業おめでとう！" },
      { t: "p", h: "ここまで来たあなたは、Pythonの基本をひととおり使えるようになりました。print・変数・input・if・for・while・リスト・関数は、どんなに大きなプログラムでも使われている基本の部品です。" },
      { t: "p", h: "もっと作りたくなったら、次は<b>ゲームを作ろう編</b>へ。○×ゲーム、レーシング、そしてテトリスを、自分の手で作っていきます。" },
      { t: "p", h: "学校の授業で英語の問題が出たら、各レッスンの「英語の問題文に慣れよう」と<a href='#words'>英単語帳</a>を見返してみてください。エラーで困った時は<a href='#errors'>エラー辞典</a>へ。<a href='#play'>自由に書く</a>のページでは、好きなプログラムを作れます。" },
      { t: "try", id: "13-2", q: "じゃんけんを<b>数字で入力</b>できるようにしよう。<b>1 ならグー、2 ならチョキ、3 ならパー</b>です。入力のあと「<b>あなたは グー</b>」のように表示してから、いつもの勝負をします。（リストの番号を使うと短く書けます）", en: "Let the player choose with a number: 1 for rock, 2 for scissors, 3 for paper.", starter: "import random\n\nhands = [\"グー\", \"チョキ\", \"パー\"]\n", tests: Array.from({ length: 24 }, (_, i) => [String(1 + (i % 3)), 1 + i]).map(([n, seed]) => ({ seed, in: [n], lines: ["あなたは " + HANDS[n - 1], "コンピューターは"], fn: jankenOnce(n - 1) })), hints: ["n = int(input(\"1:グー 2:チョキ 3:パー どれ？ \")) で数を受け取ります。", "リストの番号は0から。1 を入れたら hands[0] なので、me = hands[n - 1]", "あとは卒業制作のコードの「2. コンピューターの手」から下と同じです。"], answer: "import random\n\nhands = [\"グー\", \"チョキ\", \"パー\"]\nn = int(input(\"1:グー 2:チョキ 3:パー どれ？ \"))\nme = hands[n - 1]\nprint(f\"あなたは {me}\")\ncpu = random.choice(hands)\nprint(f\"コンピューターは {cpu}\")\nif me == cpu:\n    print(\"あいこ\")\nelif (me == \"グー\" and cpu == \"チョキ\") or (me == \"チョキ\" and cpu == \"パー\") or (me == \"パー\" and cpu == \"グー\"):\n    print(\"あなたの勝ち！\")\nelse:\n    print(\"あなたの負け…\")" },
      { t: "en", list: [["Write a Rock, Paper, Scissors game.", "じゃんけんゲームを書きなさい。"], ["The computer chooses randomly.", "コンピューターはランダムに選ぶ。"], ["Keep track of the score.", "点数（勝ち数）を記録しなさい。"]] },
      { t: "words", list: [["comment", "コメント", "# から後ろのメモ"], ["rock / paper / scissors", "グー／パー／チョキ", ""], ["win / lose / draw (tie)", "勝ち／負け／あいこ", ""], ["round", "（〜回戦の）回", ""], ["debug", "デバッグ", "まちがいを見つけて直すこと"]] },
    ],
  },
];

LESSONS.push(...GAME_LESSONS);
LESSONS.push(...IGCSE_LESSONS);
LESSONS.push(...BRIDGE_LESSONS); // 番号（URLと進み具合）を変えないため、必ず最後に足す

// 自由に書くページのお手本
export const TEMPLATES = [
  { name: "あいさつ", code: 'name = input("名前は？ ")\nprint(f"こんにちは、{name}さん！")' },
  { name: "九九の表", code: 'for a in range(1, 10):\n    line = ""\n    for b in range(1, 10):\n        line += f"{a * b:3}"\n    print(line)' },
  { name: "おみくじ", code: 'import random\n\nkuji = ["大吉", "中吉", "小吉", "吉", "凶"]\ninput("Enterでおみくじを引く")\nprint(random.choice(kuji))' },
  { name: "数当てゲーム", code: LESSONS[12].blocks.find((b) => b.t === "code" && b.code.includes("guess")).code },
  { name: "じゃんけん", code: LESSONS[13].blocks.find((b) => b.t === "code").code },
  { name: "○×ゲーム", code: GAME_LESSONS[1].blocks.find((b) => b.t === "code").code },
  { name: "レーシング", code: RACING },
  { name: "○×（タップ版）", code: TTT_TAP },
  { name: "テトリス", code: TETRIS },
  { name: "かけ算クイズ", code: 'import random\n\nscore = 0\nfor i in range(5):\n    a = random.randint(2, 9)\n    b = random.randint(2, 9)\n    ans = int(input(f"{a} x {b} = "))\n    if ans == a * b:\n        print("正解！")\n        score += 1\n    else:\n        print(f"ざんねん、答えは {a * b}")\nprint(f"5問中 {score}問 正解")' },
];
