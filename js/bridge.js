// 課題完成編（P1〜P7）：疑似コードを Python に直して、課題を自分で完成させるまで
// 追加のブロック：sheet=英語の課題プリント  drill=1行ずつ翻訳  steps=1行ずつ実行  sorttrace=バブルソートの1手ずつ  testlog=テスト記録

// ── 答え合わせの道具 ──
const noNote = (code) => code.replace(/#.*$/gm, "").replace(/"[^"\n]*"|'[^'\n]*'/g, '""');

// 最後の行から数えて、期待した順番で表示されているか
export const tail = (exp) => (o) => {
  const L = o.split("\n").map((s) => s.trim()).slice(-exp.length);
  if (/\[['"\d].*\]$/.test(L[L.length - 1])) return "リストをそのまま表示しているみたい。for を使って、1行に1つずつ表示しよう。";
  if (L.length < exp.length) return `表示が${exp.length}行より少ないよ。1行に1つずつ表示しよう。`;
  const k = exp.findIndex((e, i) => !L[i].endsWith(e));
  return k < 0 ? true : `並び順の${k + 1}番目は「${exp[k]}」のはずだけど、「${L[k].replace(/^.*[:：?？]\s*/, "") || L[k]}」になっているよ。`; // 入力の質問文がくっついている時は取る
};

// sort() にたよらず、となりどうしをくらべる二重ループになっているか
export function bubbleOnly(code) {
  const c = noNote(code);
  if (/\bsort(ed)?\s*\(/.test(c)) return "sort() や sorted() は使わずに、自分でくらべて入れかえよう。";
  if (/\b(min|max)\s*\(/.test(c)) return "min() や max() は使わずに、となりどうしをくらべる方法（バブルソート）で書こう。";
  if (!/\[[^\]\n]*[+-]\s*1\s*\]/.test(c)) return "となりどうし（[i] と [i + 1]）をくらべている所が見つからないよ。";
  let nested = false;
  const st = [];
  for (const l of c.split("\n")) {
    if (!l.trim()) continue;
    const ind = l.match(/^ */)[0].length;
    while (st.length && st[st.length - 1] >= ind) st.pop();
    if (/^\s*(for|while)\b/.test(l)) { if (st.length) nested = true; st.push(ind); }
  }
  return nested || "ループの中にループが入っていないよ。1周だけでは、全部は並びません。";
}
const all = (...fs) => (o, code) => { for (const f of fs) { const v = f(o, code); if (v !== true) return v; } return true; };
const bub = (_, code) => bubbleOnly(code);
const hasNote = (_, code) => /#\s*\S/.test(code) || "コメント（# で始まる説明）が1つもないよ。課題には Add comments と書いてあるね。";

// ── 1行ずつ実行の中身を作る ──
function nestedSteps() {
  const s = [];
  for (let i = 0; i < 3; i++) {
    // j は消えず、前の周の値（1）のまま残っている
    s.push([0, i ? { i, j: 1 } : { i }, `外側の ${i + 1} 周目。i は ${i}${i ? "。j は、まだ前の値のまま" : ""}`]);
    for (let j = 0; j < 2; j++) {
      s.push([1, { i, j }, `内側の ${j + 1} 周目。i は ${i} のまま、j が ${j} になる`]);
      s.push([2, { i, j, 表示: `${i} ${j}` }, `「${i} ${j}」と表示`]);
    }
  }
  s.push([3, { i: 2, j: 1, 表示: "おわり" }, "外側も終わったので、ループの下へ。内側は全部で 3 × 2 = 6回 動いた"]);
  return s;
}

// ── 何度も使うプログラム ──
const CITY_PS = `DECLARE Cities : ARRAY[1:5] OF STRING
DECLARE Index, Pass : INTEGER
DECLARE Temp : STRING

// 1. 入力
FOR Index ← 1 TO 5
    OUTPUT "Enter a city:"
    INPUT Cities[Index]
NEXT Index

// 2. バブルソート
FOR Pass ← 1 TO 4
    FOR Index ← 1 TO 5 - Pass
        IF Cities[Index] > Cities[Index + 1]
          THEN
            Temp ← Cities[Index]
            Cities[Index] ← Cities[Index + 1]
            Cities[Index + 1] ← Temp
        ENDIF
    NEXT Index
NEXT Pass

// 3. 表示
FOR Index ← 1 TO 5
    OUTPUT Cities[Index]
NEXT Index`;

const CITY_PY = `cities = []

# 1. 入力
for index in range(5):
    cities.append(input("Enter a city: "))

# 2. バブルソート
for pass_no in range(1, 5):
    for index in range(5 - pass_no):
        if cities[index] > cities[index + 1]:
            temp = cities[index]
            cities[index] = cities[index + 1]
            cities[index + 1] = temp

# 3. 表示
for index in range(5):
    print(cities[index])`;

const FLAG_PS = `DECLARE Marks : ARRAY[1:5] OF INTEGER
DECLARE Index, Temp : INTEGER
DECLARE Swapped : BOOLEAN
Marks[1] ← 40
Marks[2] ← 10
Marks[3] ← 50
Marks[4] ← 20
Marks[5] ← 30

REPEAT
    Swapped ← FALSE
    FOR Index ← 1 TO 4
        IF Marks[Index] > Marks[Index + 1]
          THEN
            Temp ← Marks[Index]
            Marks[Index] ← Marks[Index + 1]
            Marks[Index + 1] ← Temp
            Swapped ← TRUE
        ENDIF
    NEXT Index
UNTIL Swapped = FALSE

FOR Index ← 1 TO 5
    OUTPUT Marks[Index]
NEXT Index`;

const FLAG_PY = `marks = [40, 10, 50, 20, 30]

swapped = True                # 最初の1周に入るため
while swapped == True:
    swapped = False
    for index in range(4):
        if marks[index] > marks[index + 1]:
            temp = marks[index]
            marks[index] = marks[index + 1]
            marks[index + 1] = temp
            swapped = True

for index in range(5):
    print(marks[index])`;

const TEN = ["Osaka", "Lima", "Cairo", "Madrid", "Berlin", "Tokyo", "Paris", "Delhi", "Rome", "Accra"];
const TEN_S = ["Accra", "Berlin", "Cairo", "Delhi", "Lima", "Madrid", "Osaka", "Paris", "Rome", "Tokyo"];
const TEN_DUP = ["Rome", "Lima", "Rome", "Accra", "Lima", "Tokyo", "Accra", "Cairo", "Rome", "Delhi"];
const TEN_DUP_S = ["Accra", "Accra", "Cairo", "Delhi", "Lima", "Lima", "Rome", "Rome", "Rome", "Tokyo"];
const TEN_LAST = ["Berlin", "Cairo", "Delhi", "Lima", "Madrid", "Osaka", "Paris", "Rome", "Tokyo", "Accra"];

const FINAL = `# Sorting program: input 10 cities and sort them (bubble sort)
NUMBER_OF_CITIES = 10
cities = []

# Input: store each city in the list
for index in range(NUMBER_OF_CITIES):
    city = input(f"Enter city {index + 1}: ")
    cities.append(city)

# Bubble sort: swap neighbours that are in the wrong order
for pass_no in range(1, NUMBER_OF_CITIES):
    for index in range(NUMBER_OF_CITIES - pass_no):
        if cities[index] > cities[index + 1]:
            temp = cities[index]
            cities[index] = cities[index + 1]
            cities[index + 1] = temp

# Output: display the sorted cities
print()
print("Sorted cities:")
for city in cities:
    print(city)`;

export const BRIDGE_LESSONS = [
  // ───────────────────────── P1
  {
    label: "P1",
    brg: true,
    title: "英語の課題プリントを読みとこう",
    en: "Understanding an assignment",
    goal: "英語の課題を「何を入力して、何をして、何を表示するか」に分けられるようになる",
    blocks: [
      { t: "say", h: "先生に課題を配られて「何をすればいいの？」ってなったこと、あるよね。課題の英語は、実は<b>決まった言葉のくり返し</b>。読み方のコツを覚えれば、ぐっと楽になるよ！" },
      { t: "h", h: "コツ：3つの箱に分ける" },
      { t: "p", h: "どんな課題も、まず次の3つに分けます。英語が全部わからなくても、この3つがわかればプログラムは書きはじめられます。" },
      { t: "table", head: ["箱", "さがす英語", "Python でやること"], rows: [["① Input（入力）", "input / enter / ask the user / read", "input()"], ["② Process（処理）", "calculate / count / sort / compare / find / validate", "計算・if・for など"], ["③ Output（出力）", "output / display / print / show", "print()"]] },
      { t: "h", h: "練習：このプリントを読んでみよう" },
      { t: "p", h: "まず英語だけを見て、意味を予想してから、行を押してみましょう。日本語と「つまり何をするか」が出ます。" },
      { t: "sheet", title: "Average score program", lines: [
        ["Your program must:", "あなたのプログラムは、次のことをしなければなりません。", "must = 必ずやること。この下が大事！"],
        ["1) Ask the user to input 3 test scores", "ユーザーに、テストの点数を3つ入力してもらう", "① Input：input() を3回"],
        ["2) Calculate the average", "平均を計算する", "② Process：合計 ÷ 3"],
        ["3) Display the average, rounded to 1 decimal place", "平均を、小数第1位に丸めて表示する", "③ Output：print(round(平均, 1))"],
        ["Use meaningful variable names.", "意味のわかる変数名を使いなさい。", "a, b ではなく score や average にする"],
        ["Add comments where necessary.", "必要な所にコメントを付けなさい。", "# で説明を書く"],
        ["Test your program and attach evidence.", "プログラムをテストして、証拠を添付しなさい。", "動かした結果の画面やファイルも、いっしょに出す"],
      ] },
      { t: "drill", title: "この英語は、何をしろと言っている？", from: "英語", rows: [
        { ps: "Ask the user to enter their age.", c: ["input() で年齢を入力してもらう", "print() で年齢を表示する", "年齢を並べかえる"], a: 0, why: "ask the user to enter ＝「ユーザーに入力してもらう」" },
        { ps: "Store the names in an array.", c: ["名前を消す", "名前を配列（リスト）に入れておく", "名前の数を数える"], a: 1, why: "store ＝「入れておく・保存する」" },
        { ps: "Count how many scores are above 50.", c: ["50点より上がいくつあるか数える", "50個の点数を入力する", "50点を足す"], a: 0, why: "count ＝「数える」、above 50 ＝「50より上」" },
        { ps: "Sort the names in alphabetical order.", c: ["名前を短い順に並べる", "名前をアルファベット順に並べる", "名前をさがす"], a: 1, why: "sort ＝「並べかえる」、alphabetical order ＝「アルファベット順」" },
        { ps: "Display an error message if the input is invalid.", c: ["いつもエラーを表示する", "入力が正しくない時だけ、エラーのメッセージを表示する", "エラーになったら止める"], a: 1, why: "if … invalid ＝「正しくなければ」。if が出てきたら、Python の if を使う合図です" },
        { ps: "Amend the program so that it accepts 10 values.", c: ["プログラムを書き直して、10個受け取れるようにする", "10個のプログラムを書く", "プログラムを10回動かす"], a: 0, why: "amend ＝「直す・変更する」。全部作り直すのではなく、今あるものを変えます" },
      ], done: "ぜんぶ読めたね！ 課題の英語は、このくり返しです。" },
      { t: "h", h: "試験の「答え方」の言葉" },
      { t: "p", h: "プログラムではなく文章で答える問題では、最初の動詞で<b>どのくらい書けばいいか</b>が決まっています。" },
      { t: "table", head: ["英語", "意味", "答え方"], rows: [["State / Give", "はっきり答えなさい・挙げなさい", "短く。理由はいらない"], ["Identify", "名前を答えなさい・選びなさい", "名前や番号だけでOK"], ["Describe", "特徴を説明しなさい", "「どんなものか」「何が起きるか」を書く"], ["Explain", "理由を説明しなさい", "「なぜ」「どうやって」まで書く。because を使う"], ["Compare", "くらべなさい", "似ている所と、ちがう所を書く"]] },
      { t: "quiz", q: "「<b>State</b> the name of this algorithm.」の答え方として合っているのは？", c: ["Bubble sort とだけ書く", "しくみをくわしく説明する", "プログラムを書く"], a: 0, why: "State は「はっきり言う」。名前だけ短く答えれば大丈夫です。" },
      { t: "quiz", q: "「<b>Explain</b> why a temporary variable is needed.」には、何を書く？", c: ["変数の名前だけ", "なぜ必要なのか、理由", "プログラム全部"], a: 1, why: "Explain は「理由や、しくみを説明する」。because …（なぜなら）が必要です。" },
      { t: "h", h: "やってみよう：英語の課題を1つ完成させる" },
      { t: "p", h: "ここからは、<b>問題文も英語</b>です。3つの箱（Input / Process / Output）に分けてから書きはじめましょう。こまったら、日本語でも見られます。" },
      { t: "try", id: "P1-1", q: "Write a Python program that:<br>1) asks the user to input <b>3 test scores</b><br>2) calculates the <b>average</b><br>3) displays the average, rounded to <b>1 decimal place</b>.<br>Add at least one <b>comment</b>.", ja: "テストの点数を3つ入力してもらい、平均を小数第1位に丸めて表示するプログラムを書きなさい。コメントも1つ以上付けること。", starter: "# Input\n\n\n# Process\n\n\n# Output\n", tests: [{ in: ["70", "80", "91"], lines: ["80.3"], fn: hasNote }, { in: ["10", "10", "10"], lines: ["10"] }, { in: ["0", "0", "1"], lines: ["0.3"] }], hints: ["まず Input の箱。入力は何回必要かな？ 数として計算するには、input() を何で囲むんだっけ？", "平均は「3つの合計 ÷ 3」。たし算を先にするには ( ) が必要です。", "小数第1位に丸めるのは round(数, 1) です。"], answer: '# Input\nscore1 = int(input("Enter score 1: "))\nscore2 = int(input("Enter score 2: "))\nscore3 = int(input("Enter score 3: "))\n\n# Process\naverage = (score1 + score2 + score3) / 3\n\n# Output\nprint("Average:", round(average, 1))' },
      { t: "words", list: [["assignment", "課題・宿題", "「代入」の意味もある"], ["input / enter", "入力する", "Ask the user to input …"], ["output / display", "出力する・表示する", "Display the result."], ["declare", "宣言する", "Declare the variables."], ["assign", "代入する", "Assign 0 to Total. → Total ← 0"], ["store", "入れておく・保存する", "Store it in an array."], ["compare", "くらべる", "Compare two values."], ["swap", "入れかえる", "Swap the two items."], ["sort", "並べかえる", "Sort the list."], ["validate", "正しい入力か調べる", "Validate the age."], ["trace", "値の変化を追う", "Trace the algorithm."], ["test", "ためす", "Test the program."], ["debug", "まちがいを見つけて直す", "Debug the code."], ["complete", "完成させる", "Complete the program."], ["identify", "名前を答える・見つけて示す", "Identify the error."], ["determine", "調べて決める", "Determine the largest value."], ["amend", "変更する・直す", "Amend the algorithm."], ["evidence", "証拠", "テスト結果の画面など"], ["submit", "提出する", ""], ["attach", "添付する", "ファイルを付ける"]] },
    ],
  },
  // ───────────────────────── P2
  {
    label: "P2",
    brg: true,
    title: "入力とリスト：番号のずれに気をつけよう",
    en: "Input and lists (arrays)",
    goal: "疑似コードの配列（1から）を、Python のリスト（0から）に直せるようになる",
    blocks: [
      { t: "p", h: "疑似コードを Python に直す時、いちばん多いまちがいが<b>番号のずれ</b>です。Cambridge の疑似コードの配列は、ふつう<b>1番から</b>。Python のリストは、いつも<b>0番から</b>です。" },
      { t: "fig", f: "idxmap" },
      { t: "point", h: "どちらも「同じ箱」を指しています。ちがうのは番号の<b>呼び方</b>だけ。<b>Python の番号 = 疑似コードの番号 − 1</b> です。" },
      { t: "quiz", q: "疑似コードの <code>Names[1]</code> は、Python では？", c: ["names[1]", "names[0]", "names[-1]"], a: 1, why: "最初の箱です。Python では 0番と呼びます。" },
      { t: "quiz", q: "箱が10個ある時、疑似コードの <code>Names[10]</code> は Python では？", c: ["names[10]", "names[11]", "names[9]"], a: 2, why: "最後の箱は 10 − 1 = 9番。names[10] と書くと、箱がないので IndexError になります。" },
      { t: "h", h: "ループの範囲も直す" },
      { t: "table", head: ["疑似コード", "番号の動き", "Python", "番号の動き"], rows: [["FOR Index ← 1 TO 3", "1, 2, 3", "for index in range(3):", "0, 1, 2"], ["FOR Index ← 1 TO 10", "1 〜 10", "for index in range(10):", "0 〜 9"]] },
      { t: "p", h: "番号の数字はちがっても、<b>回る回数は同じ</b>です。リストの番号として使うなら、<code>range(個数)</code> にすれば、ずれが自動で直ります。" },
      { t: "h", h: "からっぽのリストには append" },
      { t: "p", h: "疑似コードは <code>DECLARE</code> で<b>先に箱を作っておく</b>ので、<code>Names[1] ← …</code> とすぐ入れられます。Python の <code>[]</code> は<b>箱が0個</b>。だから、<code>append</code> で箱ごと足していきます。" },
      { t: "pair", ps: 'DECLARE Foods : ARRAY[1:3] OF STRING\nDECLARE Index : INTEGER\nFOR Index ← 1 TO 3\n    OUTPUT "Enter a food:"\n    INPUT Foods[Index]\nNEXT Index\nFOR Index ← 1 TO 3\n    OUTPUT Foods[Index]\nNEXT Index', py: 'foods = []\n\nfor index in range(3):\n    food = input("Enter a food: ")\n    foods.append(food)\n\nfor index in range(3):\n    print(foods[index])' },
      { t: "steps", title: "1行ずつ動かしてみよう（taco, sushi と入力した時）", code: ["foods = []", "for index in range(2):", '    food = input("Enter a food: ")', "    foods.append(food)", "print(foods)"], cols: ["index", "food", "foods"], steps: [[0, { foods: "[]" }, "箱が0個のリストを作る"], [1, { index: 0, foods: "[]" }, "1周目。index は 0 から"], [2, { index: 0, food: "taco", foods: "[]" }, "入力された taco が food に入る。リストはまだからっぽ"], [3, { index: 0, food: "taco", foods: "[taco]" }, "append で、リストの最後に箱が1つふえた"], [1, { index: 1, food: "taco", foods: "[taco]" }, "2周目。index は 1"], [2, { index: 1, food: "sushi", foods: "[taco]" }, "food の中身が sushi に変わる"], [3, { index: 1, food: "sushi", foods: "[taco, sushi]" }, "また1つふえた"], [4, { index: 1, food: "sushi", foods: "[taco, sushi]" }, "ループが終わって、リストを表示"]] },
      { t: "p", h: "学校で配られたプログラムには、<code>names = [\"\"] * 10</code> と書いてあることもあります。これは「<b>からっぽの箱を先に10個作る</b>」という意味。この時は append ではなく、<code>names[index] = …</code> で入れます。" },
      { t: "code", code: 'foods = [""] * 3\nprint(foods)\nfoods[0] = "taco"\nfoods[2] = "sushi"\nprint(foods)' },
      { t: "drill", title: "1行ずつ Python に翻訳しよう", from: "疑似コード", rows: [
        { ps: "DECLARE Pets : ARRAY[1:3] OF STRING", c: ["pets = []", "pets = 3", 'pets = "ARRAY"'], a: 0, why: "あとで append するので、からっぽのリストから始めます" },
        { ps: "FOR Index ← 1 TO 3", c: ["for index in range(1, 3):", "for index in range(3):", "for index in range(4):"], a: 1, why: "3回くり返して、番号は 0, 1, 2。range(1, 3) だと2回しか回りません" },
        { ps: "    INPUT Pets[Index]", c: ['    pets.append(input("Enter a pet: "))', '    pets = input("Enter a pet: ")', "    print(pets[index])"], a: 0, why: "真ん中のように書くと、リストが消えて、ただの文字になってしまいます" },
        { ps: "NEXT Index", c: ["next index", "（何も書かない。インデントを戻す）", "break"], a: 1, skip: true, why: "Python では、インデントが戻った所がループの終わりです" },
        { ps: "OUTPUT Pets[1]", c: ["print(pets[1])", "print(pets[0])", "print(pets)"], a: 1, why: "疑似コードの1番は、Python の 0番！" },
      ], done: "完成！ 下のエディタで動かしてみよう。" },
      { t: "h", h: "穴うめ → 自分で" },
      { t: "try", id: "P2-1", q: "食べ物を<b>4つ</b>入力してもらってリストに入れ、<b>1: taco</b>、<b>2: sushi</b> … のように<b>番号つき</b>で表示します。<code>____</code> の所を書きかえて、完成させてください。", en: "Input four foods, store them in a list, and output each one with its number, starting from 1.", starter: 'foods = []\n\nfor index in range(____):\n    food = input("Enter a food: ")\n    foods.____(food)\n\nfor index in range(4):\n    print(f"{____}: {foods[index]}")\n', tests: [{ in: ["taco", "sushi", "pizza", "ramen"], lines: ["1: taco", "2: sushi", "3: pizza", "4: ramen"] }, { in: ["a", "b", "c", "d"], lines: ["1: a", "2: b", "3: c", "4: d"] }], hints: ["1つ目：何回入力してもらう？ その回数が range に入ります。", "2つ目：リストの最後に足す命令は何だったかな？", "3つ目：index は 0 から始まるけど、人に見せる番号は 1 から。index をどうすればいい？"], answer: 'foods = []\n\nfor index in range(4):\n    food = input("Enter a food: ")\n    foods.append(food)\n\nfor index in range(4):\n    print(f"{index + 1}: {foods[index]}")' },
      { t: "try", id: "P2-2", q: "次の疑似コードを、<b>Python に直して</b>ください。<pre class='sample'>DECLARE Heights : ARRAY[1:3] OF INTEGER\nDECLARE Index, Total : INTEGER\nFOR Index ← 1 TO 3\n    INPUT Heights[Index]\nNEXT Index\nTotal ← 0\nFOR Index ← 1 TO 3\n    Total ← Total + Heights[Index]\nNEXT Index\nOUTPUT \"Total: \", Total\nOUTPUT \"Last: \", Heights[3]</pre>", en: "Convert the pseudocode into a Python program.", starter: "", tests: [{ in: ["150", "160", "175"], lines: ["Total: 485", "Last: 175"] }, { in: ["1", "2", "3"], lines: ["Total: 6", "Last: 3"] }], hints: ["まず、上から1行ずつ「Python なら何と書く？」と考えます。DECLARE の3つの部分のうち、Python で必要なのは配列だけです。", "ARRAY … OF INTEGER なので、入力は数にしてからリストに入れます。", "Heights[3] は最後の箱。Python では何番かな？"], answer: 'heights = []\nfor index in range(3):\n    heights.append(int(input("Enter a height: ")))\n\ntotal = 0\nfor index in range(3):\n    total = total + heights[index]\n\nprint("Total:", total)\nprint("Last:", heights[2])' },
      { t: "en", list: [["Input 10 names and store them in an array.", "名前を10個入力し、配列に入れなさい。"], ["Convert the pseudocode into Python.", "疑似コードを Python に直しなさい。"], ["Output each element of the list on a new line.", "リストの要素を1行に1つずつ出力しなさい。"]] },
      { t: "words", list: [["convert", "変換する・直す", ""], ["array / list", "配列／リスト", ""], ["index", "番号・添字", "疑似コードは1から、Python は0から"], ["element", "要素", "中身の1つ1つ"], ["zero-based", "0から数える", "Python のリスト"], ["out of range", "範囲の外", "その番号の箱がない"]] },
    ],
  },
  // ───────────────────────── P3
  {
    label: "P3",
    brg: true,
    title: "くらべて、入れかえる",
    en: "Comparing and swapping",
    goal: "文字の順番をくらべて、2つの値を入れかえられるようになる",
    blocks: [
      { t: "h", h: "文字にも「大小」がある" },
      { t: "p", h: "数だけでなく、文字も <code>&lt;</code> と <code>&gt;</code> でくらべられます。英語の辞書で<b>前に出てくるほうが「小さい」</b>、後ろに出てくるほうが「大きい」です。疑似コードでも Python でも同じです。" },
      { t: "table", head: ["式", "結果", "理由"], rows: [['"Ana" < "Ben"', "True", "A は B より前"], ['"Ken" > "Ben"', "True", "K は B より後ろ"], ['"Mai" < "Max"', "True", "M, a は同じ。3文字目の i は x より前"], ['"Ann" < "Anna"', "True", "途中まで同じなら、短いほうが前"]] },
      { t: "quiz", q: "次のプログラムは何を表示する？ 動かす前に予想しよう。<pre class='sample'>a = \"tiger\"\nb = \"lion\"\nif a > b:\n    print(\"swap\")\nelse:\n    print(\"ok\")</pre>", c: ["swap", "ok", "エラー"], a: 0, why: "t は l より後ろなので、a > b は True。順番が逆だから「入れかえが必要」という意味になります。" },
      { t: "code", code: 'print("Ana" < "Ben")\nprint("Mai" < "Max")\nprint("apple" < "Banana")\nprint("10" < "9")', note: "最後の2つは、びっくりする結果になるよ。予想してから動かそう。" },
      { t: "point", h: "<b>2つの落とし穴</b><br>・<b>大文字は、小文字より前</b>。だから \"apple\" より \"Banana\" が前になります。<br>・<b>\"10\" と \"9\" は、文字として</b>1文字目の 1 と 9 をくらべてしまいます。数を並べる時は int() を忘れずに。" },
      { t: "h", h: "入れかえ：Temp なしだと、どうなる？" },
      { t: "p", h: "a と b の中身を入れかえたい。では、下の2行でうまくいくでしょうか？ <b>1行ごとに予想しながら</b>「つぎへ」を押してください。" },
      { t: "steps", title: "まちがった入れかえ", code: ["a = 5", "b = 3", "a = b", "b = a"], cols: ["a", "b"], steps: [[0, { a: 5 }, "a に 5"], [1, { a: 5, b: 3 }, "b に 3。ここから入れかえたい"], [2, { a: 3, b: 3 }, "a に 3 が入った。この時、もとの 5 は…消えてしまった！"], [3, { a: 3, b: 3 }, "b に入れたい 5 は、もうどこにもない。両方 3 になってしまった"]] },
      { t: "steps", title: "正しい入れかえ：temp（空のコップ）を使う", code: ["a = 5", "b = 3", "temp = a", "a = b", "b = temp"], cols: ["a", "b", "temp"], steps: [[0, { a: 5 }, "a に 5"], [1, { a: 5, b: 3 }, "b に 3"], [2, { a: 5, b: 3, temp: 5 }, "消えたら困る 5 を、temp に取っておく"], [3, { a: 3, b: 3, temp: 5 }, "a に 3。5 は消えたけど、temp に残っているから大丈夫"], [4, { a: 3, b: 5, temp: 5 }, "temp の 5 を b へ。入れかえ成功！"]] },
      { t: "h", h: "リストのとなりどうしを入れかえる" },
      { t: "p", h: "a が <code>items[0]</code>、b が <code>items[1]</code> に変わるだけで、形は同じです。" },
      { t: "pair", ps: 'DECLARE Items : ARRAY[1:3] OF STRING\nDECLARE Temp : STRING\nItems[1] ← "pen"\nItems[2] ← "bag"\nItems[3] ← "cup"\n\nIF Items[1] > Items[2]\n  THEN\n    Temp ← Items[1]\n    Items[1] ← Items[2]\n    Items[2] ← Temp\nENDIF\nOUTPUT Items[1], " ", Items[2], " ", Items[3]', py: 'items = ["pen", "bag", "cup"]\n\n\n\n\n\nif items[0] > items[1]:\n    temp = items[0]\n    items[0] = items[1]\n    items[1] = temp\n\nprint(items[0], items[1], items[2])' },
      { t: "quiz", q: "上のプログラムの後、items の中身は？", c: ["pen, bag, cup", "bag, pen, cup", "bag, cup, pen"], a: 1, why: "0番と1番だけをくらべて入れかえました。cup はまだそのままです。" },
      { t: "p", h: "<small>Python には <code>a, b = b, a</code> という短い書き方もあります。でも、疑似コードや試験では Temp を使う形が基本なので、まずは temp で書けるようにしましょう。</small>" },
      { t: "try", id: "P3-1", q: "言葉を<b>2つ</b>入力してもらい、<b>アルファベット順</b>に2行で表示します。順番が逆の時だけ、temp を使って入れかえてください。<code>____</code> を書きかえて完成させましょう。", en: "Input two words. If they are in the wrong order, swap them. Output them in alphabetical order.", starter: 'first = input("Word 1: ")\nsecond = input("Word 2: ")\n\nif first ____ second:\n    temp = ____\n    first = ____\n    second = ____\n\nprint()\nprint(first)\nprint(second)\n', tests: [{ in: ["dog", "cat"], fn: tail(["cat", "dog"]) }, { in: ["ant", "bee"], fn: tail(["ant", "bee"]) }, { in: ["fox", "fox"], fn: tail(["fox", "fox"]) }], hints: ["入れかえるのは「順番が逆」の時。first のほうが後ろに来る言葉なら、記号はどっち？", "temp には、このあと上書きされて消えてしまうほうを取っておきます。次の行で変わるのはどっち？", "最後に second に入れたいのは、もとの first。それは今どこにある？"], answer: 'first = input("Word 1: ")\nsecond = input("Word 2: ")\n\nif first > second:\n    temp = first\n    first = second\n    second = temp\n\nprint()\nprint(first)\nprint(second)' },
      { t: "try", id: "P3-2", q: "リスト <code>items</code> の<b>0番と1番</b>をくらべて、逆なら入れかえます。次に<b>1番と2番</b>をくらべて、逆なら入れかえます。最後に1行に1つずつ表示してください。（これがバブルソートの「1周」です）", en: "Compare the first pair and swap if needed. Then compare the second pair and swap if needed.", starter: 'items = [input("1: "), input("2: "), input("3: ")]\n\n# 0番と1番をくらべて、逆なら入れかえる\n\n\n# 1番と2番をくらべて、逆なら入れかえる\n\n\nprint()\nfor item in items:\n    print(item)\n', tests: [{ in: ["pen", "bag", "cup"], fn: tail(["bag", "cup", "pen"]) }, { in: ["c", "b", "a"], fn: tail(["b", "a", "c"]) }, { in: ["a", "b", "c"], fn: tail(["a", "b", "c"]) }, { in: ["b", "a", "c"], fn: tail(["a", "b", "c"]) }], hints: ["上の「リストのとなりどうしを入れかえる」と同じ形を、2回書きます。", "2回目は、番号が全部1つずつふえるだけです。", "c, b, a と入れると、結果は b, a, c。1周ではまだ並びきらないのが正解です。"], answer: 'items = [input("1: "), input("2: "), input("3: ")]\n\n# 0番と1番をくらべて、逆なら入れかえる\nif items[0] > items[1]:\n    temp = items[0]\n    items[0] = items[1]\n    items[1] = temp\n\n# 1番と2番をくらべて、逆なら入れかえる\nif items[1] > items[2]:\n    temp = items[1]\n    items[1] = items[2]\n    items[2] = temp\n\nprint()\nfor item in items:\n    print(item)' },
      { t: "say", h: "気づいた？ P3-2 の2つのかたまりは、番号がちがうだけでそっくり。「そっくりなものが並んだら、for の出番」だったよね。次のレッスンでやるよ！" },
      { t: "en", list: [["Compare each pair of adjacent items.", "となりどうしの組を、それぞれくらべなさい。"], ["Swap the items if they are in the wrong order.", "順番が逆なら、入れかえなさい。"], ["Use a temporary variable to swap the values.", "一時的な変数を使って、値を入れかえなさい。"]] },
      { t: "words", list: [["compare", "くらべる", ""], ["swap", "入れかえる", ""], ["adjacent", "となりの", "adjacent items ＝ となりどうし"], ["temporary variable", "一時的な変数", "temp"], ["overwrite", "上書きする", "前の値は消える"], ["wrong order", "逆の順番", ""]] },
    ],
  },
  // ───────────────────────── P4
  {
    label: "P4",
    brg: true,
    title: "ループの中のループ",
    en: "Nested loops",
    goal: "二重ループの動きを1回ずつ追えて、バブルソートになぜ2つ必要か説明できるようになる",
    blocks: [
      { t: "p", h: "ループの中に、もう1つループを入れたものを<b>二重ループ（nested loop）</b>と言います。時計の針と同じです。<b>短い針（外側）が1つ進む間に、長い針（内側）はぐるっと1周</b>します。" },
      { t: "quiz", q: "次のプログラムは、全部で何行表示する？ 予想してから、下で1行ずつ動かそう。<pre class='sample'>for i in range(3):\n    for j in range(2):\n        print(i, j)\nprint(\"おわり\")</pre>", c: ["3行", "5行（おわりを入れて6行）", "6行（おわりを入れて7行）"], a: 2, why: "外側3回 × 内側2回 = 6回。最後の「おわり」は、ループの外なので1回だけです。" },
      { t: "steps", title: "1行ずつ動かしてみよう", code: ["for i in range(3):", "    for j in range(2):", "        print(i, j)", 'print("おわり")'], cols: ["i", "j", "表示"], steps: nestedSteps() },
      { t: "point", h: "<b>インデントの深さ</b>で、どのループの中かが決まります。4つ下げた行は外側の中、8つ下げた行は内側の中です。" },
      { t: "h", h: "バブルソートに2つのループが必要な理由" },
      { t: "p", h: "となりどうしを<b>左から右へ1周</b>くらべていくと、<b>いちばん大きいものが一番右</b>に行きます。でも、ほかはまだバラバラ。動かして見てみましょう。" },
      { t: "code", code: 'nums = [4, 3, 2, 1]\nprint("最初 ", nums)\n\n# 1周だけ\nfor i in range(3):\n    if nums[i] > nums[i + 1]:\n        temp = nums[i]\n        nums[i] = nums[i + 1]\n        nums[i + 1] = temp\n    print(i, "番と", i + 1, "番をくらべた後", nums)', file: "one_pass.py" },
      { t: "p", h: "4 は一番右に着きました。でも 3, 2, 1 はまだ逆。だから、この<b>「1周」を何回もくり返す</b>外側のループが必要です。" },
      { t: "table", head: ["ループ", "役目", "Python での例"], rows: [["外側（outer）", "何周目か（pass）", "for pass_no in range(1, 4):"], ["内側（inner）", "1周の中で、どのとなりどうしをくらべるか", "for i in range(4 - pass_no):"]] },
      { t: "h", h: "1周ごとに、くらべる範囲が短くなる" },
      { t: "p", h: "1周終わるたびに、右はしが1つ「確定」します。確定した所は、もうくらべなくてOK。だから<b>内側のループは、1周ごとに1回ずつへります</b>。" },
      { t: "table", head: ["4個の時", "くらべる組", "回数"], rows: [["1周目", "(0,1) (1,2) (2,3)", "3回"], ["2周目", "(0,1) (1,2)", "2回"], ["3周目", "(0,1)", "1回"], ["合計", "", "6回"]] },
      { t: "point", h: "<b>4個なのに、くらべるのは3回？</b> となりどうしの「すきま」は、個数より1つ少ないからです。4本の指の間のすきまは3つ。だから <code>range(4)</code> ではなく <code>range(3)</code>。ここをまちがえると、最後に <code>nums[4]</code> をさがして IndexError になります。" },
      { t: "quiz", q: "10個のデータの1周目。となりどうしをくらべるのは何回？", c: ["10回", "9回", "11回"], a: 1, why: "すきまの数なので 10 − 1 = 9回です。" },
      { t: "try", id: "P4-1", q: "4個のデータのバブルソートで、<b>くらべる番号の組</b>を全部表示します。お手本と同じになるように <code>____</code> を書きかえてください。<pre class='sample'>Pass 1\n0 1\n1 2\n2 3\nPass 2\n0 1\n1 2\nPass 3\n0 1</pre>", en: "Use nested loops to output the index pairs compared in each pass of a bubble sort with four items.", starter: 'for pass_no in range(1, ____):\n    print("Pass", pass_no)\n    for i in range(____ - pass_no):\n        print(i, ____)\n', tests: [{ exact: "Pass 1\n0 1\n1 2\n2 3\nPass 2\n0 1\n1 2\nPass 3\n0 1" }], hints: ["Pass は 1, 2, 3。range の「おわりの数」は入らないんだったね。", "1周目（pass_no が 1）は3回。□ − 1 = 3 になる □ は？ 2周目でも合うか確かめよう。", "i のとなりの番号は？"], answer: 'for pass_no in range(1, 4):\n    print("Pass", pass_no)\n    for i in range(4 - pass_no):\n        print(i, i + 1)' },
      { t: "try", id: "P4-2", q: "データの<b>個数</b>を入力すると、バブルソートで<b>全部で何回くらべるか</b>を数えて、<b>Comparisons: 6</b> のように表示してください。かけ算の式を使わず、<b>二重ループで数えて</b>みましょう。", en: "Input the number of items. Use nested loops to count how many comparisons a bubble sort makes.", starter: 'n = int(input("How many items? "))\ncount = 0\n\n\nprint("Comparisons:", count)\n', tests: [{ in: ["4"], lines: ["Comparisons: 6"], fn: (_, c) => (noNote(c).match(/\b(for|while)\b/g) || []).length >= 2 || "ループの中にループを入れて、1回ずつ数えてみよう。" }, { in: ["10"], lines: ["Comparisons: 45"] }, { in: ["2"], lines: ["Comparisons: 1"] }, { in: ["1"], lines: ["Comparisons: 0"] }], hints: ["P4-1 の形を使います。4 の代わりに、入力された n を使うと？", "print(i, i + 1) の代わりに、count を1ふやします。", "count をふやす行は、どちらのループの中？ インデントは8つ分です。"], answer: 'n = int(input("How many items? "))\ncount = 0\n\nfor pass_no in range(1, n):\n    for i in range(n - pass_no):\n        count = count + 1\n\nprint("Comparisons:", count)' },
      { t: "en", list: [["Use a nested loop.", "二重ループを使いなさい。"], ["After each pass, the largest remaining item is in its correct position.", "1周ごとに、残りの中でいちばん大きいものが、正しい位置に来ます。"], ["Explain why two loops are needed.", "なぜループが2つ必要なのか、説明しなさい。"]] },
      { t: "words", list: [["nested loop", "二重ループ・入れ子のループ", ""], ["outer / inner loop", "外側／内側のループ", ""], ["pass", "1周", "左から右まで1回"], ["comparison", "くらべること・比較", ""], ["position", "位置", ""], ["iteration", "くり返しの1回", ""]] },
    ],
  },
  // ───────────────────────── P5
  {
    label: "P5",
    brg: true,
    title: "バブルソートを Python に翻訳しよう",
    en: "From pseudocode to Python: bubble sort",
    goal: "授業で写した疑似コードを見ながら、Python のバブルソートを自分で完成できるようになる",
    blocks: [
      { t: "p", h: "入力（P2）、くらべて入れかえ（P3）、二重ループ（P4）。必要な部品は、もう全部そろっています。あとは組み合わせるだけです。" },
      { t: "h", h: "まず、手で動かして予想しよう" },
      { t: "p", h: "となりどうしを見て、<b>入れかえる？ そのまま？</b> を予想してください。下に<b>トレース表</b>ができていきます。試験の trace table と同じものです。" },
      { t: "sorttrace", presets: [["バラバラの数", [5, 3, 8, 1]], ["名前", ["Mia", "Ben", "Zoe", "Ana"]], ["もう並んでいる", [1, 2, 3, 4]], ["逆の順番", [4, 3, 2, 1]], ["同じ値がある", [7, 2, 7, 2]]] },
      { t: "point", h: "<b>同じ値</b>の時は、入れかえません（<code>&gt;</code> は「より大きい」なので、同じなら False）。<code>&gt;=</code> にすると、下の「形B」のバブルソートでは、同じ値どうしを永遠に入れかえ続けて終わらなくなります。" },
      { t: "h", h: "授業の疑似コードは、2つの形がある" },
      { t: "p", h: "先生の書き方によって、どちらかの形になっているはずです。<b>自分のノートがどちらか</b>見くらべてみましょう。" },
      { t: "table", head: ["", "外側のループ", "終わる時"], rows: [["形A", "FOR Pass ← 1 TO …", "決まった回数だけ回ったら"], ["形B", "REPEAT … UNTIL（または WHILE）と Swapped", "1周の間に、入れかえが1回もなかったら"]] },
      { t: "h", h: "形A：FOR が2つ" },
      { t: "drill", title: "形A を1行ずつ Python に翻訳しよう", from: "疑似コード", pre: 'cities = ["Lima", "Cairo", "Tokyo", "Accra", "Paris"]\n\n', post: "\n\nfor city in cities:\n    print(city)", rows: [
        { ps: "FOR Pass ← 1 TO 4", c: ["for pass_no in range(4, 1):", "for pass_no in range(1, 5):", "for pass_no in range(1, 4):"], a: 1, why: "1, 2, 3, 4 と回したいので、おわりは 5。pass は Python の命令なので、変数名には使えません（pass_no などにします）" },
        { ps: "    FOR Index ← 1 TO 5 - Pass", c: ["    for index in range(5 - pass_no):", "    for index in range(1, 5 - pass_no):", "    for index in range(5):"], a: 0, why: "リストの番号に使うので 0 から。回数は同じ「5 - pass_no」回です" },
        { ps: "        IF Cities[Index] > Cities[Index + 1]", c: ["        if cities[index] > cities[index + 1]:", "        if cities[index - 1] > cities[index]:", "        if index > index + 1:"], a: 0, why: "番号のずれは range で直したので、ここはそのままでOK。3つ目は番号どうしをくらべてしまっています" },
        { ps: "          THEN", c: ["        then:", "（何も書かない。if の行の : が THEN の代わり）", "        else:"], a: 1, skip: true, why: "Python に THEN はありません" },
        { ps: "            Temp ← Cities[Index]", c: ["            temp == cities[index]", "            cities[index] = temp", "            temp = cities[index]"], a: 2, why: "← は =。向きに注意！ 2つ目は、からっぽの temp を入れてしまいます" },
        { ps: "            Cities[Index] ← Cities[Index + 1]", c: ["            cities[index] = cities[index + 1]", "            cities[index + 1] = cities[index]", "            cities[index] = cities[index] + 1"], a: 0, why: "右どなりの値を、左に入れます。3つ目は、[ ] の外で 1 を足してしまっています" },
        { ps: "            Cities[Index + 1] ← Temp", c: ["            cities[index] = temp", "            cities[index + 1] = temp", "            temp = cities[index + 1]"], a: 1, why: "取っておいた値を、右どなりへ" },
        { ps: "        ENDIF ／ NEXT Index ／ NEXT Pass", c: ["        end", "（何も書かない。インデントを戻す）", "        next"], a: 1, skip: true, why: "Python では、インデントだけで終わりを表します" },
      ], done: "これで形A の Python が完成！ 動かして確かめよう。" },
      { t: "p", h: "入力から表示まで、全部つなげると、こうなります。左右を見くらべて、<b>同じ番号のコメント</b>の所が対応していることを確かめましょう。" },
      { t: "pair", ps: CITY_PS, py: CITY_PY },
      { t: "h", h: "形B：Swapped を使う" },
      { t: "p", h: "「入れかえが1回もなかった ＝ もう並んでいる」と考える形です。早く終わることがあるので、効率がよくなります。Python には REPEAT がないので、<code>while swapped == True:</code> にします。<b>最初に True を入れておく</b>のは、1周目に入るためです。" },
      { t: "pair", ps: FLAG_PS, py: FLAG_PY },
      { t: "quiz", q: "形B で <code>swapped = False</code> を書く場所は？", c: ["while の前だけ", "while の中の、いちばん最初", "for の中"], a: 1, why: "「この周で、まだ入れかえていない」という意味なので、周の最初に毎回戻します。" },
      { t: "h", h: "穴うめ → 自分で" },
      { t: "try", id: "P5-1", q: "点数を<b>4つ</b>入力して、<b>小さい順</b>に並べるプログラムです。<code>____</code> を書きかえて完成させてください。", en: "Complete the bubble sort so that it sorts four scores into ascending order.", starter: 'scores = []\nfor i in range(4):\n    scores.append(____(input("Enter a score: ")))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - ____):\n        if scores[i] > scores[____]:\n            temp = scores[i]\n            scores[i] = ____\n            scores[i + 1] = ____\n\nprint()\nfor score in scores:\n    print(score)\n', tests: [{ in: ["40", "9", "100", "25"], fn: all(bub, tail(["9", "25", "40", "100"])) }, { in: ["4", "3", "2", "1"], fn: tail(["1", "2", "3", "4"]) }, { in: ["5", "5", "1", "5"], fn: tail(["1", "5", "5", "5"]) }], hints: ["1つ目：入力は文字。数としてくらべるには、何で囲む？（P3 の落とし穴）", "2つ目：くらべる回数は、1周ごとに1回ずつへります。何を引けばいい？", "入れかえの3行は、P3 と同じ「取っておく → 右を左へ → 取っておいたものを右へ」。"], answer: 'scores = []\nfor i in range(4):\n    scores.append(int(input("Enter a score: ")))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if scores[i] > scores[i + 1]:\n            temp = scores[i]\n            scores[i] = scores[i + 1]\n            scores[i + 1] = temp\n\nprint()\nfor score in scores:\n    print(score)' },
      { t: "try", id: "P5-2", q: "動物の名前を<b>5つ</b>入力してもらい、<b>バブルソートでアルファベット順</b>に並べて、1行に1つずつ表示する Python プログラムを、<b>自分で</b>書いてください。形A でも形B でもOK。上のプログラムをコピーせずに、部品を思い出しながら書いてみよう。", en: "Write a Python program that inputs five animals, sorts them into alphabetical order using a bubble sort, and outputs the sorted list.", starter: "animals = []\n\n# 1. Input\n\n\n# 2. Bubble sort\n\n\n# 3. Output\n", tests: [{ in: ["zebra", "cat", "lion", "ant", "dog"], fn: all(bub, tail(["ant", "cat", "dog", "lion", "zebra"])) }, { in: ["e", "d", "c", "b", "a"], fn: tail(["a", "b", "c", "d", "e"]) }, { in: ["a", "b", "c", "d", "e"], fn: tail(["a", "b", "c", "d", "e"]) }, { in: ["owl", "bat", "owl", "bat", "owl"], fn: tail(["bat", "bat", "owl", "owl", "owl"]) }], hints: ["3つに分けて、1つずつ動かしながら書こう。まず「1. Input」だけ書いて、print(animals) で確かめます。", "「2. Bubble sort」は、外側（何周目か）、内側（どの組か）、if（逆なら）、入れかえの3行、の順です。データは5個だから、1周目は何回くらべる？", "うまくいかない時は、外側のループの中（4つ下げた所）に print(animals) を入れて、1周ごとの変化を見てみよう。"], answer: 'animals = []\n\n# 1. Input\nfor i in range(5):\n    animals.append(input("Enter an animal: "))\n\n# 2. Bubble sort\nfor pass_no in range(1, 5):\n    for i in range(5 - pass_no):\n        if animals[i] > animals[i + 1]:\n            temp = animals[i]\n            animals[i] = animals[i + 1]\n            animals[i + 1] = temp\n\n# 3. Output\nprint()\nfor animal in animals:\n    print(animal)' },
      { t: "p", h: "<small>Python には、並べかえを1行でやってくれる <code>animals.sort()</code> もあります。ふだんのプログラムではこちらが便利。でも授業の課題は「しくみを自分で作る」のが目的なので、使わずに書きます。</small>" },
      { t: "en", list: [["Implement a bubble sort in Python.", "バブルソートを Python で作りなさい。"], ["Complete the trace table.", "トレース表を完成させなさい。"], ["Using the pseudocode, complete the Python program.", "疑似コードを使って、Python のプログラムを完成させなさい。"]] },
      { t: "words", list: [["implement", "（プログラムとして）作る", ""], ["implementation", "実装", "Bubble Sort Implementation"], ["ascending order", "昇順・小さい順", "A → Z もこちら"], ["descending order", "降順・大きい順", "Z → A"], ["trace table", "トレース表", ""], ["efficient", "効率がよい", "むだが少ない"]] },
    ],
  },
  // ───────────────────────── P6
  {
    label: "P6",
    brg: true,
    title: "テストとデバッグ",
    en: "Testing and debugging",
    goal: "「1回動いた」で終わらず、いろいろな入力でテストして、まちがいを自分で見つけて直せるようになる",
    blocks: [
      { t: "say", h: "プログラムがまちがっているのは、ふつうのこと。プロでも毎日直しているよ。大事なのは<b>「見つけ方」</b>を知っていること！" },
      { t: "h", h: "1回うまくいっても、正しいとは限らない" },
      { t: "p", h: "次のプログラムは、ぱっと見は正しく動きます。<b>3, 1, 2</b> と入力してみてください。次に、<b>3, 2, 1</b> と入力すると…？" },
      { t: "code", code: 'nums = []\nfor i in range(3):\n    nums.append(int(input("Enter a number: ")))\n\nfor i in range(2):\n    if nums[i] > nums[i + 1]:\n        temp = nums[i]\n        nums[i] = nums[i + 1]\n        nums[i + 1] = temp\n\nprint(nums)', file: "looks_ok.py" },
      { t: "p", h: "3, 1, 2 では 1, 2, 3 になるのに、3, 2, 1 では 2, 1, 3。外側のループを忘れているからです。<b>種類のちがう入力</b>でためさないと、このまちがいには気づけません。" },
      { t: "h", h: "並べかえのテストは、この5種類" },
      { t: "table", head: ["種類", "例", "わかること"], rows: [["バラバラ", "3, 1, 2", "ふつうに動くか"], ["逆の順番", "3, 2, 1", "周の回数が足りているか"], ["もう並んでいる", "1, 2, 3", "こわさないか"], ["同じ値がある", "2, 1, 2", "消えたり、終わらなくなったりしないか"], ["いちばん小さいものが最後", "2, 3, 1", "最後の1つまで、くらべているか"]] },
      { t: "h", h: "症状から、まちがいの場所を当てる" },
      { t: "table", head: ["こうなった", "ここを見よう"], rows: [["IndexError: list index out of range", "内側の range が1つ大きい（すきまの数は 個数 − 1）"], ["同じ値がふえて、消えた値がある", "入れかえの3行。temp を忘れた／順番がちがう"], ["だいたい合っているのに、並びきらない", "外側のループがない、または回数が足りない"], ["最後の1つだけ動かない", "内側の range が1つ小さい"], ["大きい順になる", "> と < が逆"], ["100 が 25 より前に来る", "int() を忘れて、文字としてくらべている"], ["終わらない", "形B で swapped = False を忘れた、または >= を使った"]] },
      { t: "quiz", q: "[4, 2, 3] を並べたら <b>[2, 2, 3]</b> になった。原因は？", c: ["外側のループがない", "temp を使わずに入れかえた", "> と < が逆"], a: 1, why: "4 が消えて、2 がふえています。上書きで値が消えた、という合図です。" },
      { t: "quiz", q: "[5, 9, 1] を並べたら <b>[9, 5, 1]</b> になった。原因は？", c: ["> と < が逆", "int() を忘れた", "range が大きすぎる"], a: 0, why: "きれいに「大きい順」になっています。くらべる向きが逆です。" },
      { t: "h", h: "デバッグの基本：途中で print する" },
      { t: "p", h: "どこでおかしくなったか、目で見えないなら<b>見えるようにします</b>。外側のループの最後（4つ下げた所）に、リストを表示する1行を入れてみましょう。直ったら消せばOK。" },
      { t: "code", code: 'nums = [4, 3, 2, 1]\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if nums[i] > nums[i + 1]:\n            temp = nums[i]\n            nums[i] = nums[i + 1]\n            nums[i + 1] = temp\n    print("DEBUG", pass_no, "周目のあと", nums)   # ← 確かめるための行', file: "debug_print.py" },
      { t: "h", h: "まちがいを直そう（3問）" },
      { t: "p", h: "どれも、よくあるまちがいが<b>1か所</b>だけ入っています。まず ▶ 実行 して<b>症状を見て</b>、上の表で場所の見当をつけてから直してください。" },
      { t: "try", id: "P6-1", q: "実行すると <b>IndexError</b> が出ます。まちがいを1か所見つけて直してください。", en: "The program crashes with an IndexError. Find and correct the error.", starter: 'words = []\nfor i in range(4):\n    words.append(input("Enter a word: "))\n\nfor pass_no in range(1, 4):\n    for i in range(4):\n        if words[i] > words[i + 1]:\n            temp = words[i]\n            words[i] = words[i + 1]\n            words[i + 1] = temp\n\nprint()\nfor word in words:\n    print(word)\n', tests: [{ in: ["dog", "cat", "bird", "ant"], fn: all(bub, tail(["ant", "bird", "cat", "dog"])) }, { in: ["b", "b", "a", "a"], fn: tail(["a", "a", "b", "b"]) }], hints: ["エラーの行では words[i + 1] を見ています。i がいちばん大きい時、i + 1 は何番？ その箱はある？", "4個のデータの「すきま」はいくつ？", "すきまの数（3）でも動くし、1周ごとに短くする形（4 - pass_no）でも正解です。"], answer: 'words = []\nfor i in range(4):\n    words.append(input("Enter a word: "))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if words[i] > words[i + 1]:\n            temp = words[i]\n            words[i] = words[i + 1]\n            words[i + 1] = temp\n\nprint()\nfor word in words:\n    print(word)' },
      { t: "try", id: "P6-2", q: "エラーは出ないけど、<b>値が消えて、同じ値がふえて</b>しまいます。直してください。", en: "The program runs, but some values disappear. Find and correct the error.", starter: 'nums = []\nfor i in range(4):\n    nums.append(int(input("Enter a number: ")))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if nums[i] > nums[i + 1]:\n            nums[i] = nums[i + 1]\n            nums[i + 1] = nums[i]\n\nprint()\nfor num in nums:\n    print(num)\n', tests: [{ in: ["4", "2", "3", "1"], fn: all(bub, tail(["1", "2", "3", "4"])) }, { in: ["10", "9", "8", "7"], fn: tail(["7", "8", "9", "10"]) }, { in: ["1", "2", "3", "4"], fn: tail(["1", "2", "3", "4"]) }], hints: ["入れかえの行を、P3 の「まちがった入れかえ」とくらべてみよう。", "上書きされて消える前に、どこかに取っておく必要があります。", "取っておいた値を、最後に右どなりへ入れます。"], answer: 'nums = []\nfor i in range(4):\n    nums.append(int(input("Enter a number: ")))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if nums[i] > nums[i + 1]:\n            temp = nums[i]\n            nums[i] = nums[i + 1]\n            nums[i + 1] = temp\n\nprint()\nfor num in nums:\n    print(num)' },
      { t: "try", id: "P6-3", q: "<b>3, 1, 2, 4</b> と入力すると正しく動くのに、<b>4, 3, 2, 1</b> だと並びきりません。直してください。", en: "The program works for some inputs but not for others. Find and correct the error.", starter: 'nums = []\nfor i in range(4):\n    nums.append(int(input("Enter a number: ")))\n\nfor pass_no in range(1, 3):\n    for i in range(4 - pass_no):\n        if nums[i] > nums[i + 1]:\n            temp = nums[i]\n            nums[i] = nums[i + 1]\n            nums[i + 1] = temp\n\nprint()\nfor num in nums:\n    print(num)\n', tests: [{ in: ["4", "3", "2", "1"], fn: all(bub, tail(["1", "2", "3", "4"])) }, { in: ["3", "1", "2", "4"], fn: tail(["1", "2", "3", "4"]) }, { in: ["2", "3", "4", "1"], fn: tail(["1", "2", "3", "4"]) }], hints: ["外側のループの最後に print(nums) を入れて、1周ごとの変化を見てみよう。何周している？", "逆の順番を直すには、4個の時は何周必要？（P4 の表）", "range(1, 3) は 1, 2 だけ。おわりの数は入りません。"], answer: 'nums = []\nfor i in range(4):\n    nums.append(int(input("Enter a number: ")))\n\nfor pass_no in range(1, 4):\n    for i in range(4 - pass_no):\n        if nums[i] > nums[i + 1]:\n            temp = nums[i]\n            nums[i] = nums[i + 1]\n            nums[i + 1] = temp\n\nprint()\nfor num in nums:\n    print(num)' },
      { t: "en", list: [["Identify the error and suggest a correction.", "まちがいを見つけて、直し方を書きなさい。"], ["Test your program with normal and extreme data.", "ふつうのデータと、はしのデータでプログラムをテストしなさい。"], ["State the expected output.", "期待される出力を書きなさい。"]] },
      { t: "words", list: [["bug", "まちがい・バグ", ""], ["debug", "まちがいを直す", ""], ["syntax error", "文法エラー", "書き方のまちがい"], ["logic error", "論理エラー", "動くけど、結果がちがう"], ["runtime error", "実行時エラー", "動いている途中で止まる"], ["expected / actual result", "期待した結果／実際の結果", ""], ["test plan", "テスト計画", "何をためすかの表"]] },
    ],
  },
  // ───────────────────────── P7
  {
    label: "P7",
    brg: true,
    title: "課題を仕上げて提出しよう",
    en: "Completing a full assignment",
    goal: "英語の課題プリントから、完成プログラムとテスト結果の2つを自分で用意できるようになる",
    blocks: [
      { t: "p", h: "学校の課題と同じ形のプリントに、最初から最後まで取り組みます。大きな課題は、<b>小さく分けて、1つずつ動かしながら</b>作るのがコツです。" },
      { t: "h", h: "課題プリント" },
      { t: "sheet", title: "City Sorting Program", lines: [
        ["Using the pseudocode you studied, complete a Python program.", "学んだ疑似コードを使って、Python のプログラムを完成させなさい。", "P5 の形A か形B を使う"],
        ["1) Ask the user to input 10 cities", "ユーザーに、都市の名前を10個入力してもらう", "for で10回 input() して、リストに append"],
        ["2) Sort the cities in alphabetical order using a bubble sort", "バブルソートを使って、アルファベット順に並べる", "二重ループ ＋ 入れかえ。sort() は使わない"],
        ["3) Display the sorted cities", "並べかえた都市を表示する", "for で1行に1つずつ print()"],
        ["Use meaningful variable names. Add comments where necessary.", "意味のわかる変数名を使い、必要な所にコメントを付けなさい。", "cities, temp など。3つの部分に # で説明"],
        ["Test the program and attach evidence before submitting.", "提出する前にテストして、証拠を添付しなさい。", "実行結果を保存して、いっしょに出す"],
        ["Submit two files: the completed program and your test output.", "2つのファイルを提出：完成したプログラムと、テストの結果。", ".py ファイルと、結果の .txt（または画面の写真）"],
      ] },
      { t: "quiz", q: "この課題で、提出するものはいくつ？", c: ["1つ（プログラムだけ）", "2つ（プログラムと、テストの結果）", "3つ"], a: 1, why: "two files（2つのファイル）と書いてあります。プログラムだけ出して、テスト結果を忘れる人が多いので注意！" },
      { t: "h", h: "ステップ1：入力だけ作る" },
      { t: "try", id: "P7-1", q: "都市を<b>10個</b>入力してもらって <code>cities</code> に入れ、最後に<b>入力した数</b>を <b>10 cities entered</b> と表示するところまで作ってください。入力の時は <b>Enter city 1:</b> 〜 <b>Enter city 10:</b> と、番号も出しましょう。", en: "Ask the user to input 10 cities and store them in a list. Output how many cities were entered.", starter: "cities = []\n", tests: [{ in: TEN, lines: ["10 cities entered"], fn: (o) => (!/Enter city 1\b/.test(o) || /Enter city 0/.test(o) || !/Enter city 10/.test(o) ? "入力の時の番号が「Enter city 1」〜「Enter city 10」になっていないよ。" : true) }, { in: TEN_DUP, lines: ["10 cities entered"], after: 'assert len(cities) == 10, "cities の中身が10個になっていないよ"' }], hints: ["P2-1 と同じ部品です。4回が10回になるだけ。", "「Enter city 1:」の番号は、index から作れます。index は 0 から始まるから…", "入力した数は len(cities) でわかります。"], answer: 'cities = []\nfor index in range(10):\n    city = input(f"Enter city {index + 1}: ")\n    cities.append(city)\n\nprint()\nprint(len(cities), "cities entered")' },
      { t: "h", h: "ステップ2：並べかえだけ作る" },
      { t: "p", h: "テストのたびに10個も入力するのは大変です。そこで、<b>最初から中身の入ったリスト</b>を使って、並べかえの部分だけ先に作ります。これもプロがよくやる方法です。" },
      { t: "try", id: "P7-2", q: "<code>cities</code> の10個を、<b>バブルソート</b>でアルファベット順に並べて、1行に1つずつ表示してください。", en: "Sort the list into alphabetical order using a bubble sort and display it.", starter: "cities = [" + TEN.map((c) => `"${c}"`).join(", ") + "]\n\n# Bubble sort\n\n\n# Output\n", tests: [{ fn: all(bub, tail(TEN_S)) }], hints: ["データは10個。1周目は何回くらべる？ 全部で何周必要？", "P5-2 の 5 が 10 になるだけです。数字を変え忘れている所はないかな？", "並びきらない時は、P6 の「症状の表」を見てみよう。"], answer: "cities = [" + TEN.map((c) => `"${c}"`).join(", ") + "]\n\n# Bubble sort\nfor pass_no in range(1, 10):\n    for index in range(10 - pass_no):\n        if cities[index] > cities[index + 1]:\n            temp = cities[index]\n            cities[index] = cities[index + 1]\n            cities[index + 1] = temp\n\n# Output\nfor city in cities:\n    print(city)" },
      { t: "h", h: "ステップ3：つなげて、提出できる形にする" },
      { t: "try", id: "P7-3", case: true, save: "city_sorting", q: "ステップ1の入力と、ステップ2の並べかえと表示を<b>1つのプログラム</b>につなげてください。コメントも忘れずに。できたら ▶ 実行 で自分でも動かして、<b>「プログラムを保存」と「実行結果を保存」</b>の2つを押してみよう。これが提出する2つのファイルです。", en: "Complete the program. It must input 10 cities, sort them using a bubble sort and display the sorted cities. Add comments.", starter: "# City sorting program\n\n# Input\n\n\n# Bubble sort\n\n\n# Output\n", tests: [{ in: TEN, fn: all(bub, tail(TEN_S), (_, c) => (c.match(/#\s*\S/g) || []).length >= 3 || "コメントが少ないよ。入力・並べかえ・表示の3つの部分に、# で説明を付けよう。") }, { in: [...TEN_S].reverse(), fn: tail(TEN_S) }, { in: TEN_S, fn: tail(TEN_S) }, { in: TEN_DUP, fn: tail(TEN_DUP_S) }, { in: TEN_LAST, fn: tail(TEN_S) }], hints: ["順番は、入力 → 並べかえ → 表示。ステップ2の「最初から中身の入ったリスト」の代わりに、ステップ1で作ったリストを使います。", "cities = [] を2回書くと、せっかく入力した中身が消えてしまいます。", "答え合わせは、バラバラ・逆の順番・もう並んでいる・同じ値がある・最後だけ小さい、の5種類でテストしています。"], answer: FINAL },
      { t: "h", h: "ステップ4：テストの記録を作る" },
      { t: "p", h: "上のプログラムを動かして、結果を書きこみましょう。<b>Expected（期待した結果）は、動かす前に</b>自分で考えて書くのがルールです。表は保存して、そのまま提出の資料に使えます。" },
      { t: "testlog", id: "P7", title: "Test plan: City Sorting Program", rows: [["Normal data", "10 different cities in mixed order", "バラバラの順番の10個"], ["Reverse order", "10 cities from Z to A", "Z から A の逆の順番"], ["Already sorted", "10 cities from A to Z", "もう並んでいる10個"], ["Duplicate values", "The same city entered twice", "同じ都市が2回ある"]] },
      { t: "h", h: "提出する前のチェック" },
      { t: "checks", id: "P7", list: ["Your program must … の項目を、1つずつ指でさして、全部できているか確かめた", "授業で決めた変数名（variable names）を使っている", "入力・並べかえ・表示に、コメントが付いている", "sort() を使っていない", "2種類以上の入力でテストした", "DEBUG 用の print を消した", "プログラム（.py）と、テスト結果の、2つのファイルがある"] },
      { t: "say", h: "学校でプログラムのファイルが配られた時は、まず<b>もとのファイルに書いてあるコメントと変数名</b>を読もう。先生が決めた名前や形があったら、それに合わせて書くのが大事だよ。「自由に書く」ページにはりつけて動かせば、保存ボタンも使えるよ。" },
      { t: "h", h: "チャレンジ" },
      { t: "try", id: "P7-4", q: "P3 で見たように、このままだと <b>lima</b>（小文字）が <b>Tokyo</b> より後ろになります。<b>大文字・小文字を気にせず</b>アルファベット順に並べられるように、下のプログラムを変えてください。表示は、入力されたままの形にします。", en: "Amend the program so that the sort ignores upper and lower case.", starter: 'cities = []\nfor index in range(4):\n    cities.append(input("Enter a city: "))\n\nfor pass_no in range(1, 4):\n    for index in range(4 - pass_no):\n        if cities[index] > cities[index + 1]:\n            temp = cities[index]\n            cities[index] = cities[index + 1]\n            cities[index + 1] = temp\n\nprint()\nfor city in cities:\n    print(city)\n', tests: [{ in: ["Tokyo", "lima", "Rome", "accra"], fn: all(bub, tail(["accra", "lima", "Rome", "Tokyo"])) }, { in: ["b", "A", "D", "c"], fn: tail(["A", "b", "c", "D"]) }], hints: ["変えるのは、くらべる所だけ。リストの中身は変えません。", "会員ランクの問題（I3）で、大文字にそろえてからくらべたのを思い出そう。", "両方を .upper() してからくらべます。片方だけだとうまくいきません。"], answer: 'cities = []\nfor index in range(4):\n    cities.append(input("Enter a city: "))\n\nfor pass_no in range(1, 4):\n    for index in range(4 - pass_no):\n        if cities[index].upper() > cities[index + 1].upper():\n            temp = cities[index]\n            cities[index] = cities[index + 1]\n            cities[index + 1] = temp\n\nprint()\nfor city in cities:\n    print(city)' },
      { t: "try", id: "P7-5", q: "並べかえ以外の課題でも、やり方は同じです。次の<b>入力チェックの疑似コード</b>を、Python に直してください。<pre class='sample'>DECLARE Codes : ARRAY[1:3] OF STRING\nDECLARE Count : INTEGER\nDECLARE Code : STRING\nCount ← 0\nREPEAT\n    OUTPUT \"Enter a seat code\"\n    INPUT Code\n    IF LENGTH(Code) = 3 AND SUBSTRING(Code, 1, 1) >= \"A\"\n       AND SUBSTRING(Code, 1, 1) <= \"F\"\n      THEN\n        Count ← Count + 1\n        Codes[Count] ← Code\n      ELSE\n        OUTPUT \"Error: invalid seat code\"\n    ENDIF\nUNTIL Count = 3\nOUTPUT \"Seat code validation completed\"</pre>", en: "Convert the validation algorithm into a Python program.", starter: "codes = []\n", tests: [{ in: ["A12", "Z99", "B7", "C30", "", "F01"], lines: ["Error", "Error", "Error", "Seat code validation completed"], after: 'assert codes == ["A12", "C30", "F01"], "codes の中身は A12, C30, F01 のはずだよ。正しいコードだけを入れているかな？"' }, { in: ["A11", "B22", "C33"], lines: ["Seat code validation completed"], not: ["Error"] }], hints: ["REPEAT … UNTIL Count = 3 は「3つ集まるまで続ける」。Python なら while で「3つ集まっていない間」と書けます。集まった数は len(codes) でわかるね。", "LENGTH(Code) は len(code)。SUBSTRING(Code, 1, 1) は「最初の1文字」。Python では何番？", "からっぽの入力の時 code[0] はエラーになります。長さのチェックを and の左に書けば、先に調べてくれます。"], answer: 'codes = []\nwhile len(codes) < 3:\n    code = input("Enter a seat code: ")\n    if len(code) == 3 and code[0] >= "A" and code[0] <= "F":\n        codes.append(code)\n    else:\n        print("Error: invalid seat code")\n\nprint("Seat code validation completed")' },
      { t: "en", list: [["Complete the attached Python script.", "添付された Python のプログラムを完成させなさい。"], ["Use the variable names we discussed in class.", "授業で話した変数名を使いなさい。"], ["Attach a copy of your test output.", "テストの出力のコピーを添付しなさい。"], ["Your work must be submitted before the deadline.", "課題は、しめきり前に提出しなければなりません。"]] },
      { t: "words", list: [["requirement", "条件・要求", "やらなければならないこと"], ["completed program", "完成したプログラム", ""], ["test output", "テストの出力結果", ""], ["script", "プログラムのファイル", "Python script"], ["deadline / due date", "しめきり", ""], ["where necessary", "必要な所に", ""], ["duplicate", "重複した・同じ値", ""]] },
    ],
  },
];
