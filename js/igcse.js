// IGCSE授業サポート編（Cambridge IGCSE Computer Science 0478 の授業に合わせた編）
// lang: "pseudo" の練習問題は、疑似コードをそのまま動かして答え合わせする

const MEMBER_PS = `DECLARE MembershipLevel : STRING

// 1. 正しいランクが入力されるまで聞き直す
REPEAT
    OUTPUT "Enter your membership level:"
    INPUT MembershipLevel
    MembershipLevel ← UCASE(MembershipLevel)
    IF MembershipLevel <> "BRONZE" AND MembershipLevel <> "SILVER" AND
       MembershipLevel <> "GOLD" AND MembershipLevel <> "PLATINUM"
      THEN
        OUTPUT "Invalid membership option. Try again"
    ENDIF
UNTIL MembershipLevel = "BRONZE" OR MembershipLevel = "SILVER" OR
      MembershipLevel = "GOLD" OR MembershipLevel = "PLATINUM"

// 2. ランクごとの特典を表示する
CASE OF MembershipLevel
    "BRONZE"   : OUTPUT "5% discount"
    "SILVER"   : OUTPUT "10% discount"
    "GOLD"     : OUTPUT "Free delivery"
    "PLATINUM" : OUTPUT "Free delivery + gift"
ENDCASE`;

const MEMBER_PY = `# 1. 正しいランクが入力されるまで聞き直す
while True:
    level = input("Enter your membership level: ")
    level = level.upper()
    if level in ["BRONZE", "SILVER", "GOLD", "PLATINUM"]:
        break
    print("Invalid membership option. Try again")

# 2. ランクごとの特典を表示する
if level == "BRONZE":
    print("5% discount")
elif level == "SILVER":
    print("10% discount")
elif level == "GOLD":
    print("Free delivery")
else:
    print("Free delivery + gift")`;

const SEARCH_PS = `DECLARE BookTitle : ARRAY[1:5] OF STRING
DECLARE SearchTitle : STRING
DECLARE Found : BOOLEAN
DECLARE Position : INTEGER
DECLARE Index : INTEGER

BookTitle[1] ← "HOLES"
BookTitle[2] ← "WONDER"
BookTitle[3] ← "MOMO"
BookTitle[4] ← "MY BOOK"
BookTitle[5] ← "MATILDA"

OUTPUT "Enter a book title:"
INPUT SearchTitle
Found ← FALSE
FOR Index ← 1 TO 5
    IF BookTitle[Index] = UCASE(SearchTitle)
      THEN
        Found ← TRUE
        Position ← Index
    ENDIF
NEXT Index

IF Found = TRUE
  THEN
    OUTPUT "The book is in position ", Position
  ELSE
    OUTPUT "Sorry, we don't have that book"
ENDIF`;

const SEARCH_PY = `book_title = ["HOLES", "WONDER", "MOMO", "MY BOOK", "MATILDA"]

search_title = input("Enter a book title: ")
found = False
for index in range(5):
    if book_title[index] == search_title.upper():
        found = True
        position = index + 1   # Python は0から数えるので +1

if found == True:
    print("The book is in position", position)
else:
    print("Sorry, we don't have that book")`;

const BUBBLE_PS = `DECLARE Scores : ARRAY[1:6] OF INTEGER
DECLARE Index, Temp, Last : INTEGER
DECLARE Swapped : BOOLEAN

Scores[1] ← 42
Scores[2] ← 17
Scores[3] ← 88
Scores[4] ← 5
Scores[5] ← 63
Scores[6] ← 29

Last ← 5
REPEAT
    Swapped ← FALSE
    FOR Index ← 1 TO Last
        IF Scores[Index] > Scores[Index + 1]
          THEN
            Temp ← Scores[Index]
            Scores[Index] ← Scores[Index + 1]
            Scores[Index + 1] ← Temp
            Swapped ← TRUE
        ENDIF
    NEXT Index
    Last ← Last - 1
UNTIL NOT Swapped OR Last = 0

FOR Index ← 1 TO 6
    OUTPUT Scores[Index]
NEXT Index`;

const BUBBLE_PY = `scores = [42, 17, 88, 5, 63, 29]

last = 4                     # Python は0から数える
while True:
    swapped = False
    for index in range(last + 1):
        if scores[index] > scores[index + 1]:
            temp = scores[index]
            scores[index] = scores[index + 1]
            scores[index + 1] = temp
            swapped = True
    last = last - 1
    if not swapped or last < 0:
        break

for s in scores:
    print(s)`;

const BUBBLE_ANIM = `import game

data = [5, 2, 8, 1, 9, 3, 7, 4]
N = len(data)
game.screen(N, 10)
game.speed(2)
i = 0          # 今くらべている場所
end = N - 1    # まだ並んでいない部分の終わり
swapped = False

def draw(a, b, color):
    game.clear()
    for x in range(N):
        c = "blue"
        if x == a or x == b:
            c = color
        if x > end:
            c = "green"          # もう並べ終わった所
        for h in range(data[x]):
            game.fill(x, 9 - h, c)

def update():
    global i, end, swapped
    if end <= 0:
        end = -1
        draw(-1, -1, "blue")
        game.over("並べかえ完了！")
        return
    a = data[i]
    b = data[i + 1]
    if a > b:
        temp = data[i]
        data[i] = data[i + 1]
        data[i + 1] = temp
        swapped = True
        draw(i, i + 1, "red")
        game.text(f"{a} と {b} を入れかえ")
    else:
        draw(i, i + 1, "yellow")
        game.text(f"{a} と {b} はそのまま")
    i += 1
    if i == end:
        if swapped:
            end -= 1
        else:
            end = 0
        i = 0
        swapped = False

draw(-1, -1, "blue")
game.text("スタート")`;

export const IGCSE_LESSONS = [
  // ───────────────────────── I1
  {
    label: "I1",
    igc: true,
    title: "疑似コード（pseudocode）を読もう",
    en: "Reading pseudocode",
    goal: "Cambridge式の疑似コードのキーワードを読んで、Pythonと行き来できるようになる",
    blocks: [
      { t: "say", h: "授業で先生が黒板に書く、英語だらけのコード。あれが<b>疑似コード（pseudocode）</b>だよ。こわくないから、1つずつ読みといていこう！" },
      { t: "h", h: "まず、見くらべてみよう" },
      { t: "p", h: "「点数を入力してもらい、60以上なら Pass、そうでなければ Fail と表示する」。この同じ手順を、2つの書き方で書いてみました。<b>意味はまだわからなくて大丈夫</b>。ふんいきだけ見くらべて、両方 ▶ 実行 してみましょう。" },
      { t: "pair", ps: 'DECLARE Score : INTEGER\nOUTPUT "Enter your score"\nINPUT Score\nIF Score >= 60\n  THEN\n    OUTPUT "Pass"\n  ELSE\n    OUTPUT "Fail"\nENDIF', py: 'score = int(input("Enter your score: "))\nif score >= 60:\n    print("Pass")\nelse:\n    print("Fail")' },
      { t: "p", h: "疑似コードのほうは、大文字の英語が多くて、最後に <code>ENDIF</code> が付いています。でも、<b>やっていることも、その順番も同じ</b>です。Python がわかるなら、もう半分は読めたようなものです。" },
      { t: "h", h: "Python があるのに、なぜ習うの？" },
      { t: "p", h: "正直に言うと、自分で Python のプログラムを作るだけなら、疑似コードを知らなくても困りません。では、なぜ授業で習うのでしょう？" },
      { t: "p", h: "<b>理由1：世界中の学校で、同じ試験をするため。</b>習う言語は、学校によって Python だったり Java だったりします。Python で問題を出すと、Java を習った人が困ってしまいます。そこで、<b>みんなが読める共通の書き方</b>を決めました。それが Cambridge式の疑似コードです。" },
      { t: "p", h: "<b>理由2：「どう解くか」を考える力を見るため。</b>どの言語でも、「入力する → くらべる → 表示する」のような手順は同じです。この手順を<b>アルゴリズム</b>と言います。疑似コードは、手順だけに集中して書くための道具です。" },
      { t: "point", h: "IGCSE の試験（Paper 2）では、<b>コードを書く問題は、最後の大きな問題（15点）以外、疑似コードで答えます</b>。Python で書いても点になりません（最後の問題だけは、Python でもOK）。だから、Python と疑似コードの両方がわかることが大事です。" },
      { t: "say", h: "新しい言語を、もう1つ覚えるわけじゃないよ。考え方は Python と同じで、<b>書き方のちがいを覚えるだけ</b>。だからこの編では、いつも Python と並べて見ていくね。" },
      { t: "p", h: "このサイトでは、<b>疑似コードもそのまま実行できます</b>。▶ 実行を押すと、本当に動きます。" },
      { t: "h", h: "キーワードの辞書" },
      { t: "table", head: ["疑似コード", "意味", "Python では"], rows: [["DECLARE Count : INTEGER", "変数を作る（宣言）", "count = 0"], ["Count ← 5", "代入（右の値を左に入れる）", "count = 5"], ["INPUT Name", "入力を受け取る", "name = input()"], ["OUTPUT \"Hi \", Name", "表示する", "print(\"Hi\", name)"], ["IF … THEN … ELSE … ENDIF", "もし〜なら", "if …: / else:"], ["CASE OF … ENDCASE", "値で場合分け", "if / elif"], ["FOR I ← 1 TO 10 … NEXT I", "決まった回数くり返す", "for i in range(1, 11):"], ["WHILE … DO … ENDWHILE", "条件が TRUE の間くり返す", "while …:"], ["REPEAT … UNTIL …", "条件が TRUE になるまでくり返す", "while True: … break"], ["PROCEDURE / FUNCTION", "手続き・関数を作る", "def"], ["MOD(10, 3) / DIV(10, 3)", "あまり（1）／整数のわり算（3）", "10 % 3 / 10 // 3"]] },
      { t: "table", head: ["記号", "意味", "Python では"], rows: [["←", "入れる（代入）", "="], ["=", "等しい", "=="], ["<>", "等しくない", "!="], ["AND / OR / NOT", "かつ／または／ではない", "and / or / not"], ["TRUE / FALSE", "正しい／正しくない", "True / False"]] },
      { t: "point", h: "いちばん大事なちがい：疑似コードの <code>=</code> は<b>「等しい」</b>（Python の <code>==</code>）。値を入れる時は <code>←</code> を使います。<code>←</code> は、記号ボタンか、<code>&lt;-</code> と打ってもOK。" },
      { t: "table", head: ["データの型", "意味", "例"], rows: [["INTEGER", "整数", "15, -3"], ["REAL", "小数", "3.5, 0.0"], ["STRING", "文字列", "\"Hello\""], ["CHAR", "1文字", "'A'"], ["BOOLEAN", "TRUE か FALSE", "TRUE"]] },
      { t: "h", h: "くらべてみよう：入力と表示" },
      { t: "pair", ps: 'DECLARE Name : STRING\nOUTPUT "What is your name?"\nINPUT Name\nOUTPUT "Hello, ", Name', py: 'name = input("What is your name? ")\nprint("Hello,", name)' },
      { t: "p", h: "<code>OUTPUT \"Hello, \", Name</code> は、カンマで区切ったものを<b>そのままくっつけて</b>表示します。あいだにスペースがほしい時は、\" \" の中に入れておきます。" },
      { t: "h", h: "くらべてみよう：IF" },
      { t: "pair", ps: 'DECLARE Age : INTEGER\nOUTPUT "Enter your age"\nINPUT Age\nIF Age >= 13\n  THEN\n    OUTPUT "Teenager"\n  ELSE\n    OUTPUT "Child"\nENDIF', py: 'age = int(input("Enter your age: "))\nif age >= 13:\n    print("Teenager")\nelse:\n    print("Child")' },
      { t: "p", h: "<b>Cambridge式の書き方のルール</b><br>・キーワード（IF、THEN など）は<b>大文字</b><br>・変数の名前は大文字で始めて、単語の区切りも大文字（<code>TotalScore</code>）<br>・中身は4スペース下げる。THEN と ELSE だけは2スペース<br>・IF は ENDIF、FOR は NEXT、REPEAT は UNTIL、WHILE は ENDWHILE で必ず閉じる<br>・<code>//</code> から後ろはコメント" },
      { t: "h", h: "くらべてみよう：FOR と合計" },
      { t: "pair", ps: 'DECLARE Total : INTEGER\nDECLARE Count : INTEGER\nTotal ← 0\nFOR Count ← 1 TO 5\n    Total ← Total + Count\nNEXT Count\nOUTPUT "Total: ", Total', py: 'total = 0\nfor count in range(1, 6):\n    total = total + count\nprint("Total:", total)' },
      { t: "point", h: "疑似コードの <code>FOR Count ← 1 TO 5</code> は、<b>5も入ります</b>（1, 2, 3, 4, 5）。Python の <code>range(1, 6)</code> と同じです。" },
      { t: "say", h: "疑似コードで、動きはするけど Cambridge式とちがう書き方をすると、黄色い「Cambridge式メモ」が出るよ。試験で減点されないように、メモに合わせて直してみよう。" },
      { t: "quiz", q: "疑似コードの <code>Count ← Count + 1</code> の意味は？", c: ["Count と Count + 1 が等しいか調べる", "Count に 1 をたして、Count に入れ直す", "Count を1にする"], a: 1, why: "← は「右の値を左の変数に入れる」。今の Count に1たした値を、Count に入れ直します。" },
      { t: "quiz", q: "疑似コードで「等しくない」を表す記号は？", c: ["!=", "<>", "=/="], a: 1, why: "疑似コードでは <> を使います。Python では != です。" },
      { t: "try", id: "I1-1", lang: "pseudo", q: "長方形の<b>横（Width）</b>と<b>縦（Height）</b>を入力してもらい、<b>Area: 15</b> のように面積を表示する疑似コードを書いてください。", en: "Write pseudocode that inputs the width and height of a rectangle and outputs its area.", starter: "DECLARE Width : INTEGER\nDECLARE Height : INTEGER\nDECLARE Area : INTEGER\n", tests: [{ in: ["5", "3"], lines: ["Area: 15"] }, { in: ["12", "10"], lines: ["Area: 120"] }], hints: ["INPUT Width と INPUT Height で受け取ります（前に OUTPUT で質問を出すとていねい）。", "Area ← Width * Height", 'OUTPUT "Area: ", Area'], answer: 'DECLARE Width : INTEGER\nDECLARE Height : INTEGER\nDECLARE Area : INTEGER\nOUTPUT "Enter the width"\nINPUT Width\nOUTPUT "Enter the height"\nINPUT Height\nArea ← Width * Height\nOUTPUT "Area: ", Area' },
      { t: "try", id: "I1-2", lang: "pseudo", q: "FOR を使って、<b>2, 4, 6, 8, 10</b> を1行に1つずつ表示する疑似コードを書いてください。", en: "Use a FOR loop to output the even numbers from 2 to 10.", starter: "DECLARE Count : INTEGER\n", tests: [{ exact: "2\n4\n6\n8\n10" }], hints: ["FOR Count ← 1 TO 5 で5回くり返し、Count * 2 を表示する方法があります。", "STEP を使うと、FOR Count ← 2 TO 10 STEP 2 とも書けます。", "最後は NEXT Count で閉じます。"], answer: "DECLARE Count : INTEGER\nFOR Count ← 2 TO 10 STEP 2\n    OUTPUT Count\nNEXT Count" },
      { t: "en", list: [["Write pseudocode to input two numbers and output the larger one.", "2つの数を入力し、大きいほうを出力する疑似コードを書きなさい。"], ["Declare all the variables you use.", "使う変数をすべて宣言しなさい。"], ["Use meaningful identifiers.", "意味のわかる名前（識別子）を使いなさい。"]] },
      { t: "words", list: [["pseudocode", "疑似コード", "設計図のための書き方"], ["declare", "宣言する", "変数を作ると知らせる"], ["assign", "代入する", "← で値を入れる"], ["identifier", "識別子", "変数などの名前"], ["data type", "データ型", "INTEGER など"], ["algorithm", "アルゴリズム", "問題を解く手順"], ["integer / real", "整数／小数", ""], ["Boolean", "ブール型", "TRUE か FALSE"]] },
    ],
  },
  // ───────────────────────── I2
  {
    label: "I2",
    igc: true,
    title: "入力チェック（validation）と聞き直すループ",
    en: "Validation and REPEAT…UNTIL",
    goal: "入力をチェックして、正しい値が入るまで聞き直すプログラムを、疑似コードとPythonで書けるようになる",
    blocks: [
      { t: "p", h: "<b>validation（入力チェック）</b>とは、入力された値が<b>ルールに合っているか</b>をコンピューターが調べることです。合っていなければエラーを表示して、もう一度入力してもらいます。たとえば、テストの点数に 250 や -3 が入ったら困りますよね。" },
      { t: "table", head: ["英語", "日本語", "例"], rows: [["range check", "範囲チェック", "点数が 0〜100 の間か"], ["length check", "長さチェック", "パスワードが8文字以上か"], ["type check", "種類チェック", "整数が入力されたか"], ["presence check", "入力ありチェック", "空っぽ（\"\"）ではないか"], ["format check", "形式チェック", "郵便番号が「123-4567」の形か"], ["check digit", "チェックディジット", "バーコードの最後の数字で、読みまちがいを見つける"]] },
      { t: "p", h: "似た言葉に <b>verification（確認）</b>があります。こちらは「入力した人がまちがえていないか」を確かめることで、<b>double entry check</b>（2回入力して同じか比べる）と <b>visual check</b>（画面を目で見て確かめる）があります。" },
      { t: "h", h: "REPEAT … UNTIL：条件が TRUE になるまでくり返す" },
      { t: "p", h: "<code>REPEAT</code> と <code>UNTIL 条件</code> の間を、<b>条件が TRUE（正しい）になるまで</b>くり返します。条件を調べるのは最後なので、中身は<b>必ず1回は</b>実行されます。「まず聞いて、だめならもう一度」という入力チェックにぴったりです。" },
      { t: "pair", ps: 'DECLARE Score : INTEGER\nREPEAT\n    OUTPUT "Enter a score (0 to 100)"\n    INPUT Score\n    IF Score < 0 OR Score > 100\n      THEN\n        OUTPUT "Error: the score must be 0 to 100"\n    ENDIF\nUNTIL Score >= 0 AND Score <= 100\nOUTPUT "Accepted: ", Score', py: 'while True:\n    score = int(input("Enter a score (0 to 100): "))\n    if score >= 0 and score <= 100:\n        break\n    print("Error: the score must be 0 to 100")\nprint("Accepted:", score)', note: "実行して、150 や -5 を入れてみよう。" },
      { t: "point", h: "IF の条件は「<b>まちがっている時</b>」（0より小さい <b>OR</b> 100より大きい）、UNTIL の条件は「<b>正しい時</b>」（0以上 <b>AND</b> 100以下）。ちょうど反対になっています。Python には REPEAT がないので、<code>while True:</code> と <code>break</code> で同じ動きを作ります。" },
      { t: "h", h: "正しい値を、いくつも集めて配列に入れる" },
      { t: "p", h: "授業のプリントによく出るのが、この形です。<b>Count（今までに集まった正しい値の数）</b>を使うのがポイント。正しい時だけ Count を1ふやして、その番号の場所に入れます。Count が目標の数になったら終わりです。" },
      { t: "code", lang: "pseudo", code: 'DECLARE Temps : ARRAY[1:5] OF REAL\nDECLARE Count : INTEGER\nDECLARE Temp : REAL\n\nCount ← 0\nREPEAT\n    OUTPUT "Enter temperature number ", Count + 1\n    INPUT Temp\n    IF Temp >= -10.0 AND Temp <= 45.0\n      THEN\n        Count ← Count + 1\n        Temps[Count] ← ROUND(Temp, 1)\n      ELSE\n        OUTPUT "Error: must be between -10 and 45. Try again"\n    ENDIF\nUNTIL Count = 5\nOUTPUT "Temperature validation completed"', file: "temperature.txt" },
      { t: "table", head: ["行", "やっていること"], rows: [["DECLARE Temps : ARRAY[1:5] OF REAL", "小数を5つ入れられる配列を作る"], ["Count ← 0", "まだ1つも集まっていない"], ["IF … THEN", "ルールに合っていたら"], ["Count ← Count + 1", "集まった数を1ふやして"], ["Temps[Count] ← ROUND(Temp, 1)", "小数第1位までに丸めて、その番号に入れる"], ["ELSE OUTPUT \"Error…\"", "合っていなければエラーを出す（Count はふえない）"], ["UNTIL Count = 5", "5つ集まったら終わり"]] },
      { t: "say", h: "この形を覚えたら、IF の条件を取りかえるだけで、いろいろな入力チェックが作れるよ。範囲、長さ、偶数…どれも同じ形なんだ。" },
      { t: "h", h: "条件の書き方の例" },
      { t: "table", head: ["チェックしたいこと", "疑似コードの条件"], rows: [["1〜6 の範囲", "Dice >= 1 AND Dice <= 6"], ["3〜8文字", "LENGTH(Name) >= 3 AND LENGTH(Name) <= 8"], ["空っぽではない", "Name <> \"\""], ["3の倍数", "MOD(Number, 3) = 0"], ["1文字が数字", "Ch >= '0' AND Ch <= '9'"], ["1文字が大文字", "Ch >= 'A' AND Ch <= 'Z'"]] },
      { t: "h", h: "テストデータの種類" },
      { t: "p", h: "プログラムが正しく動くか確かめるために、わざといろいろな値を入れてみます。試験では、この4種類の名前と例がよく聞かれます。点数（0〜100）の場合で考えてみましょう。" },
      { t: "table", head: ["英語", "意味", "0〜100 の例"], rows: [["normal", "ふつうの正しい値", "50, 73"], ["abnormal", "受け付けてはいけない値", "-20, 150, \"abc\""], ["extreme", "受け付ける値の、いちばんはし", "0, 100"], ["boundary", "受け付ける・受け付けないの境目の両側", "0 と -1、100 と 101"]] },
      { t: "quiz", q: "REPEAT … UNTIL の中身は、最低何回実行される？", c: ["0回", "1回", "2回"], a: 1, why: "条件を調べるのは UNTIL（最後）なので、中身は必ず1回は実行されます。" },
      { t: "quiz", q: "1〜10 を受け付けるプログラムで、boundary data（境目のデータ）の組み合わせはどれ？", c: ["5 と 6", "0 と 1、10 と 11", "-100 と 100"], a: 1, why: "受け付ける値のはし（1 と 10）と、そのすぐ外（0 と 11）がセットです。" },
      { t: "try", id: "I2-1", lang: "pseudo", q: "サイコロの目（<b>1〜6</b>）を入力してもらいます。範囲の外なら <b>Error</b> で始まるメッセージを出して聞き直し、正しく入ったら <b>You rolled 4</b> のように表示する疑似コードを書いてください。REPEAT … UNTIL を使いましょう。", en: "Use a REPEAT...UNTIL loop to input a dice number between 1 and 6. Output an error message if the number is out of range.", starter: "DECLARE Dice : INTEGER\nREPEAT\n    \nUNTIL \n", tests: [{ in: ["9", "0", "4"], lines: ["Error", "Error", "You rolled 4"] }, { in: ["6"], lines: ["You rolled 6"], not: ["Error"] }, { in: ["1"], lines: ["You rolled 1"], not: ["Error"] }, { in: ["7", "2"], lines: ["Error", "You rolled 2"] }], hints: ["REPEAT の中で OUTPUT（質問）→ INPUT Dice → IF（まちがっている時）OUTPUT \"Error…\" の順に書きます。", "IF Dice < 1 OR Dice > 6 THEN … ENDIF", "UNTIL Dice >= 1 AND Dice <= 6。ループの後に OUTPUT \"You rolled \", Dice"], answer: 'DECLARE Dice : INTEGER\nREPEAT\n    OUTPUT "Enter the dice number (1 to 6)"\n    INPUT Dice\n    IF Dice < 1 OR Dice > 6\n      THEN\n        OUTPUT "Error: please enter 1 to 6"\n    ENDIF\nUNTIL Dice >= 1 AND Dice <= 6\nOUTPUT "You rolled ", Dice' },
      { t: "try", id: "I2-2", lang: "pseudo", q: "ユーザー名を<b>3つ</b>集めて、配列 <b>Usernames[1:3]</b> に入れます。ユーザー名は<b>3〜8文字</b>だけ受け付け、それ以外は <b>Error</b> で始まるメッセージを出して聞き直します。3つ集まったら <b>Username validation completed</b> と表示し、そのあと3つの名前を1行ずつ表示してください。", en: "Input three usernames. Each username must be 3 to 8 characters long. Store only valid usernames in an array and output a completion message.", starter: "DECLARE Usernames : ARRAY[1:3] OF STRING\nDECLARE Count : INTEGER\nDECLARE Name : STRING\nCount ← 0\n", tests: [{ in: ["Al", "Bobby", "VeryLongName", "Kim", "Sam"], lines: ["Error", "Error", "Username validation completed", "Bobby", "Kim", "Sam"] }, { in: ["Abc", "Abcdefghi", "Abcdefgh", "Ab", "Xyz1"], lines: ["Error", "Error", "Username validation completed", "Abc", "Abcdefgh", "Xyz1"] }], hints: ["上の「気温」の例と同じ形です。条件を長さのチェックに取りかえます。", "IF LENGTH(Name) >= 3 AND LENGTH(Name) <= 8 THEN の中で Count ← Count + 1 と Usernames[Count] ← Name", "UNTIL Count = 3。最後に FOR Count ← 1 TO 3 で OUTPUT Usernames[Count]"], answer: 'DECLARE Usernames : ARRAY[1:3] OF STRING\nDECLARE Count : INTEGER\nDECLARE Name : STRING\nCount ← 0\nREPEAT\n    OUTPUT "Enter a username"\n    INPUT Name\n    IF LENGTH(Name) >= 3 AND LENGTH(Name) <= 8\n      THEN\n        Count ← Count + 1\n        Usernames[Count] ← Name\n      ELSE\n        OUTPUT "Error: 3 to 8 characters only"\n    ENDIF\nUNTIL Count = 3\nOUTPUT "Username validation completed"\nFOR Count ← 1 TO 3\n    OUTPUT Usernames[Count]\nNEXT Count' },
      { t: "try", id: "I2-3", q: "I2-1 のサイコロの問題を、今度は <b>Python</b> で書いてください（REPEAT の代わりに while True: と break）。", en: "Write the same dice validation program in Python.", starter: "while True:\n    ", tests: [{ in: ["9", "0", "4"], lines: ["Error", "Error", "You rolled 4"] }, { in: ["6"], lines: ["You rolled 6"], not: ["Error"] }, { in: ["7", "1"], lines: ["Error", "You rolled 1"] }, { in: ["1"], lines: ["You rolled 1"], not: ["Error"] }], hints: ["dice = int(input(\"Enter the dice number (1 to 6): \"))", "if dice >= 1 and dice <= 6: なら break、そうでなければ print(\"Error…\")", "ループの後に print(\"You rolled\", dice)"], answer: 'while True:\n    dice = int(input("Enter the dice number (1 to 6): "))\n    if dice >= 1 and dice <= 6:\n        break\n    print("Error: please enter 1 to 6")\nprint("You rolled", dice)' },
      { t: "try", id: "I2-4", lang: "pseudo", q: "<b>5の倍数</b>を<b>3つ</b>集めて、配列 <b>Fives[1:3]</b> に入れます。5の倍数でなければ <b>Error</b> で始まるメッセージを出して聞き直し、3つ集まったら <b>Validation completed</b> と表示してください。", en: "Input three multiples of 5. Reject any other number with an error message. Store only valid numbers in the array.", starter: "DECLARE Fives : ARRAY[1:3] OF INTEGER\nDECLARE Count, Number : INTEGER\nCount ← 0\n", tests: [{ in: ["10", "7", "0", "12", "25"], lines: ["Error", "Error", "Validation completed"] }, { in: ["5", "-15", "100"], lines: ["Validation completed"], not: ["Error"] }], hints: ["形は I2-2 と同じ。変わるのは IF の条件だけです。", "「5で割ったあまりが0」なら5の倍数。あまりを求めるのは何だったかな？", "上の「条件の書き方の例」の、3の倍数の行を見てみよう。"], answer: 'DECLARE Fives : ARRAY[1:3] OF INTEGER\nDECLARE Count, Number : INTEGER\nCount ← 0\nREPEAT\n    OUTPUT "Enter a multiple of 5"\n    INPUT Number\n    IF MOD(Number, 5) = 0\n      THEN\n        Count ← Count + 1\n        Fives[Count] ← Number\n      ELSE\n        OUTPUT "Error: not a multiple of 5"\n    ENDIF\nUNTIL Count = 3\nOUTPUT "Validation completed"' },
      { t: "en", list: [["Write an algorithm to validate the input.", "入力を検証するアルゴリズムを書きなさい。"], ["Use a REPEAT...UNTIL loop to ensure only valid data is accepted.", "REPEAT...UNTIL ループを使い、正しいデータだけを受け付けるようにしなさい。"], ["Output an appropriate error message.", "適切なエラーメッセージを出力しなさい。"], ["Give one example of boundary data.", "境界データの例を1つ挙げなさい。"]] },
      { t: "words", list: [["validation", "検証・入力チェック", ""], ["verification", "確認", "入力ミスがないか確かめる"], ["range check", "範囲チェック", ""], ["length check", "長さチェック", ""], ["presence check", "入力ありチェック", ""], ["format check", "形式チェック", ""], ["test data", "テストデータ", ""], ["valid / invalid", "正しい／正しくない", ""]] },
    ],
  },
  // ───────────────────────── I3
  {
    label: "I3",
    igc: true,
    title: "CASE と 文字列の処理",
    en: "CASE statements and string handling",
    goal: "UCASE・LENGTH・SUBSTRING と CASE OF を使えるようになる",
    blocks: [
      { t: "h", h: "文字列を処理する道具" },
      { t: "table", head: ["疑似コード", "意味", "例 → 結果", "Python では"], rows: [["LENGTH(S)", "文字数", "LENGTH(\"Hello\") → 5", "len(s)"], ["UCASE(S)", "大文字にする", "UCASE(\"Gold\") → \"GOLD\"", "s.upper()"], ["LCASE(S)", "小文字にする", "LCASE(\"Gold\") → \"gold\"", "s.lower()"], ["SUBSTRING(S, 開始, 文字数)", "一部を取り出す", "SUBSTRING(\"COMPUTER\", 4, 3) → \"PUT\"", "s[3:6]"]] },
      { t: "point", h: "Cambridge の疑似コードでは、文字の位置は<b>1番目から</b>数えます（Python は0番目から）。<code>SUBSTRING(\"COMPUTER\", 1, 3)</code> は先頭から3文字で \"COM\" です。" },
      { t: "code", lang: "pseudo", code: 'DECLARE Word : STRING\nWord ← "Computer"\nOUTPUT LENGTH(Word)\nOUTPUT UCASE(Word)\nOUTPUT LCASE(Word)\nOUTPUT SUBSTRING(Word, 1, 3)\nOUTPUT SUBSTRING(Word, LENGTH(Word), 1)', file: "strings.txt" },
      { t: "p", h: "<b>なぜ大文字にそろえるの？</b> 人によって \"gold\"、\"Gold\"、\"GOLD\" と打ち方がちがいます。<code>UCASE</code> で全部大文字にしてから比べれば、どれも同じものとしてあつかえます。" },
      { t: "h", h: "CASE OF：値で場合分けする" },
      { t: "p", h: "1つの変数の値によって、やることを分けたい時は <code>CASE OF</code> が便利です。IF をたくさん重ねるより、すっきり書けます。どれにも当てはまらない時は <code>OTHERWISE</code> の行が実行されます。" },
      { t: "code", lang: "pseudo", code: 'DECLARE Grade : CHAR\nOUTPUT "Enter your grade (A, B or C)"\nINPUT Grade\nCASE OF UCASE(Grade)\n    "A"       : OUTPUT "Excellent"\n    "B"       : OUTPUT "Good"\n    "C"       : OUTPUT "Keep trying"\n    OTHERWISE : OUTPUT "Unknown grade"\nENDCASE', file: "grade.txt" },
      { t: "h", h: "授業の問題を読みとこう：会員ランクの特典" },
      { t: "p", h: "授業で出た「Customer Membership Rewards」の問題です。ノートに写したコードを、きれいに整えたものが下です。I2 の「聞き直すループ」と、CASE を組み合わせています。" },
      { t: "pair", ps: MEMBER_PS, py: MEMBER_PY, note: "gold や Diamond など、いろいろ入れてためそう。" },
      { t: "table", head: ["部分", "やっていること"], rows: [["MembershipLevel ← UCASE(MembershipLevel)", "入力を大文字にそろえる"], ["IF … <> … AND … <> …", "4つのどれでもなければ（= まちがい）エラー"], ["UNTIL … = … OR … = …", "4つのどれかなら（= 正しい）ループを出る"], ["CASE OF MembershipLevel", "ランクごとに特典を表示"]] },
      { t: "point", h: "「どれでもない」は <b>AND</b>（\"BRONZE\" でもなく、かつ \"SILVER\" でもなく…）、「どれかである」は <b>OR</b>。ここは試験でもまちがえやすい所です。" },
      { t: "quiz", q: 'SUBSTRING("SCHOOL", 2, 3) の結果は？', c: ['"CHO"', '"HOO"', '"SCH"'], a: 0, why: "2文字目の C から3文字なので \"CHO\" です。" },
      { t: "quiz", q: "「入力が A でも B でもなければエラー」の条件で正しいのは？", c: ['Letter <> "A" OR Letter <> "B"', 'Letter <> "A" AND Letter <> "B"', 'Letter = "A" AND Letter = "B"'], a: 1, why: "「A ではなく、かつ B でもない」なので AND です。OR にすると、どんな文字でも TRUE になってしまいます。" },
      { t: "try", id: "I3-1", lang: "pseudo", q: "曜日の番号（1〜7）を入力すると、<b>1 なら Monday、2 なら Tuesday … 7 なら Sunday</b> と表示し、それ以外なら <b>Invalid day</b> と表示する疑似コードを、CASE OF を使って書いてください。", en: "Use a CASE statement to output the name of the day for a number from 1 to 7.", starter: 'DECLARE DayNumber : INTEGER\nOUTPUT "Enter a day number (1 to 7)"\nINPUT DayNumber\n', tests: [{ in: ["1"], lines: ["Monday"], not: ["Invalid"] }, { in: ["5"], lines: ["Friday"], not: ["Invalid"] }, { in: ["7"], lines: ["Sunday"], not: ["Invalid"] }, { in: ["9"], lines: ["Invalid day"] }, { in: ["2"], lines: ["Tuesday"], not: ["Invalid"] }, { in: ["3"], lines: ["Wednesday"], not: ["Invalid"] }, { in: ["4"], lines: ["Thursday"], not: ["Invalid"] }, { in: ["6"], lines: ["Saturday"], not: ["Invalid"] }, { in: ["0"], lines: ["Invalid day"] }], hints: ["CASE OF DayNumber のあと、1行に1つずつ「1 : OUTPUT \"Monday\"」と書きます。", "Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", "最後に OTHERWISE : OUTPUT \"Invalid day\" と ENDCASE"], answer: 'DECLARE DayNumber : INTEGER\nOUTPUT "Enter a day number (1 to 7)"\nINPUT DayNumber\nCASE OF DayNumber\n    1 : OUTPUT "Monday"\n    2 : OUTPUT "Tuesday"\n    3 : OUTPUT "Wednesday"\n    4 : OUTPUT "Thursday"\n    5 : OUTPUT "Friday"\n    6 : OUTPUT "Saturday"\n    7 : OUTPUT "Sunday"\n    OTHERWISE : OUTPUT "Invalid day"\nENDCASE' },
      { t: "try", id: "I3-2", lang: "pseudo", q: "名前を入力してもらい、<b>頭文字を大文字</b>にして <b>Your initial is T</b>、続けて <b>Length: 4</b> のように文字数を表示する疑似コードを書いてください。", en: "Input a name. Output the first letter in uppercase and the length of the name.", starter: 'DECLARE Name : STRING\nOUTPUT "Enter your name"\nINPUT Name\n', tests: [{ in: ["taro"], lines: ["Your initial is T", "Length: 4"], not: ["is TA", "is Ta"] }, { in: ["Hanako"], lines: ["Your initial is H", "Length: 6"], not: ["is HA", "is Ha"] }], hints: ["頭文字は SUBSTRING(Name, 1, 1)", "それを UCASE( ) で囲むと大文字になります。", 'OUTPUT "Your initial is ", UCASE(SUBSTRING(Name, 1, 1)) と OUTPUT "Length: ", LENGTH(Name)'], answer: 'DECLARE Name : STRING\nOUTPUT "Enter your name"\nINPUT Name\nOUTPUT "Your initial is ", UCASE(SUBSTRING(Name, 1, 1))\nOUTPUT "Length: ", LENGTH(Name)' },
      { t: "h", h: "文字を1つずつチェックする" },
      { t: "p", h: "「何文字か」だけでなく、「その文字が<b>アルファベットか、数字か</b>」を調べる問題もよく出ます。SUBSTRING で1文字取り出して、<b>はしの文字とくらべます</b>。UCASE で大文字にそろえておくと、A〜Z だけ調べればすみます。" },
      { t: "code", lang: "pseudo", code: 'DECLARE Word, Ch : STRING\nWord ← "Ab7"\nCh ← UCASE(SUBSTRING(Word, 1, 1))\nIF Ch >= "A" AND Ch <= "Z"\n  THEN\n    OUTPUT "First: letter"\nENDIF\nCh ← SUBSTRING(Word, LENGTH(Word), 1)\nIF Ch >= "0" AND Ch <= "9"\n  THEN\n    OUTPUT "Last: digit"\nENDIF', file: "check_character.txt" },
      { t: "try", id: "I3-3", lang: "pseudo", q: "ロッカーの番号を入力してもらいます。正しい番号は<b>ちょうど4文字</b>で、<b>最初の1文字が数字</b>です（例：<b>7ABC</b>）。合っていなければ <b>Error</b> で始まるメッセージを出して聞き直し、正しければ <b>Locker 7ABC accepted</b> のように表示してください。", en: "A locker code must be exactly 4 characters long and must start with a digit. Validate the input using a REPEAT...UNTIL loop.", starter: "DECLARE Code, First : STRING\nDECLARE Valid : BOOLEAN\nREPEAT\n    Valid ← FALSE\n    OUTPUT \"Enter a locker code\"\n    INPUT Code\n    \nUNTIL Valid = TRUE\n", tests: [{ in: ["ABCD", "7AB", "12345", "7ABC"], lines: ["Error", "Error", "Error", "Locker 7ABC accepted"] }, { in: ["0000"], lines: ["Locker 0000 accepted"], not: ["Error"] }, { in: ["A123", "9XYZ"], lines: ["Error", "Locker 9XYZ accepted"] }], hints: ["調べることは2つ。「長さ」と「最初の文字」。両方合っている時だけ、Valid を TRUE にします。", "最初の1文字は SUBSTRING で取り出せます。開始の位置は何番？（疑似コードは1から）", "数字かどうかは、\"0\" 以上 かつ \"9\" 以下。上の例の、後ろ半分と同じ形です。"], answer: 'DECLARE Code, First : STRING\nDECLARE Valid : BOOLEAN\nREPEAT\n    Valid ← FALSE\n    OUTPUT "Enter a locker code"\n    INPUT Code\n    First ← SUBSTRING(Code, 1, 1)\n    IF LENGTH(Code) = 4 AND First >= "0" AND First <= "9"\n      THEN\n        Valid ← TRUE\n      ELSE\n        OUTPUT "Error: 4 characters, starting with a digit"\n    ENDIF\nUNTIL Valid = TRUE\nOUTPUT "Locker ", Code, " accepted"' },
      { t: "try", id: "I3-4", lang: "pseudo", q: "空港のコードを入力してもらいます。正しいコードは<b>ちょうど3文字</b>で、<b>3文字ともアルファベット</b>です（例：<b>MEX</b>、<b>nrt</b>）。FOR で1文字ずつ調べ、正しければ <b>Valid</b>、そうでなければ <b>Error</b> と表示してください（聞き直しはしなくてOK）。", en: "Check that an airport code is exactly 3 characters long and that every character is a letter.", starter: "DECLARE Code, Ch : STRING\nDECLARE Index : INTEGER\nDECLARE Valid : BOOLEAN\nOUTPUT \"Enter an airport code\"\nINPUT Code\nValid ← TRUE\n", tests: [{ in: ["MEX"], lines: ["Valid"], not: ["Error"] }, { in: ["nrt"], lines: ["Valid"], not: ["Error"] }, { in: ["N7T"], lines: ["Error"], not: ["Valid"] }, { in: ["AB"], lines: ["Error"], not: ["Valid"] }, { in: ["ABCD"], lines: ["Error"], not: ["Valid"] }, { in: ["7AB"], lines: ["Error"], not: ["Valid"] }, { in: ["AB7"], lines: ["Error"], not: ["Valid"] }, { in: ["ZAZ"], lines: ["Valid"], not: ["Error"] }], hints: ["最初は「正しい」ことにしておき（Valid ← TRUE）、だめな所を見つけたら FALSE にする、という考え方です。", "まず長さを調べます。3文字でなければ Valid ← FALSE。", "FOR Index ← 1 TO LENGTH(Code) で、1文字ずつ UCASE(SUBSTRING(Code, Index, 1)) を取り出します。「A より前、または Z より後ろ」なら、だめな文字です。"], answer: 'DECLARE Code, Ch : STRING\nDECLARE Index : INTEGER\nDECLARE Valid : BOOLEAN\nOUTPUT "Enter an airport code"\nINPUT Code\nValid ← TRUE\nIF LENGTH(Code) <> 3\n  THEN\n    Valid ← FALSE\nENDIF\nFOR Index ← 1 TO LENGTH(Code)\n    Ch ← UCASE(SUBSTRING(Code, Index, 1))\n    IF Ch < "A" OR Ch > "Z"\n      THEN\n        Valid ← FALSE\n    ENDIF\nNEXT Index\nIF Valid = TRUE\n  THEN\n    OUTPUT "Valid"\n  ELSE\n    OUTPUT "Error"\nENDIF' },
      { t: "en", list: [["Convert the input to uppercase.", "入力を大文字に変換しなさい。"], ["Use a CASE statement to display the reward.", "CASE 文を使って特典を表示しなさい。"], ["Extract the first three characters of the string.", "文字列の最初の3文字を取り出しなさい。"]] },
      { t: "words", list: [["string handling", "文字列の処理", ""], ["uppercase / lowercase", "大文字／小文字", ""], ["substring", "部分文字列", "文字列の一部"], ["length", "長さ・文字数", ""], ["character", "文字", ""], ["otherwise", "それ以外の場合", ""]] },
    ],
  },
  // ───────────────────────── I4
  {
    label: "I4",
    igc: true,
    title: "配列と線形探索",
    en: "Arrays, standard methods and linear search",
    goal: "配列をループで使い、合計・カウント・最大・最小・平均と線形探索ができるようになる",
    blocks: [
      { t: "p", h: "<b>配列（array）</b>は、たくさんのデータを番号つきで入れておく箱です。Python のリストと同じですが、疑似コードでは<b>大きさと型を最初に決めて</b>、番号は<b>1から</b>始めることが多いです。" },
      { t: "pair", ps: 'DECLARE Names : ARRAY[1:3] OF STRING\nDECLARE Index : INTEGER\nFOR Index ← 1 TO 3\n    OUTPUT "Enter name ", Index\n    INPUT Names[Index]\nNEXT Index\nFOR Index ← 1 TO 3\n    OUTPUT Index, ": ", Names[Index]\nNEXT Index', py: 'names = []\nfor index in range(1, 4):\n    names.append(input(f"Enter name {index}: "))\nfor index in range(3):\n    print(f"{index + 1}: {names[index]}")' },
      { t: "h", h: "試験に出る「決まったやり方」（standard methods）" },
      { t: "p", h: "IGCSE では、合計（totalling）、数を数える（counting）、最大・最小・平均を、<b>ループで自分で計算する</b>やり方が問われます。Python の sum() や max() は使わずに考えます。" },
      { t: "code", lang: "pseudo", code: 'DECLARE Marks : ARRAY[1:6] OF INTEGER\nDECLARE Index, Total, PassCount, Highest, Lowest : INTEGER\nDECLARE Average : REAL\n\nMarks[1] ← 72\nMarks[2] ← 45\nMarks[3] ← 88\nMarks[4] ← 51\nMarks[5] ← 39\nMarks[6] ← 64\n\nTotal ← 0\nPassCount ← 0\nHighest ← Marks[1]\nLowest ← Marks[1]\nFOR Index ← 1 TO 6\n    Total ← Total + Marks[Index]            // totalling\n    IF Marks[Index] >= 50\n      THEN\n        PassCount ← PassCount + 1          // counting\n    ENDIF\n    IF Marks[Index] > Highest\n      THEN\n        Highest ← Marks[Index]             // maximum\n    ENDIF\n    IF Marks[Index] < Lowest\n      THEN\n        Lowest ← Marks[Index]              // minimum\n    ENDIF\nNEXT Index\nAverage ← Total / 6                        // average\n\nOUTPUT "Total: ", Total\nOUTPUT "Passed: ", PassCount\nOUTPUT "Highest: ", Highest\nOUTPUT "Lowest: ", Lowest\nOUTPUT "Average: ", ROUND(Average, 1)', file: "marks.txt" },
      { t: "point", h: "最大（Highest）と最小（Lowest）は、<b>最初に配列の1番目の値</b>を入れておきます。0 から始めると、全部マイナスの数の時に最大がまちがってしまうからです。" },
      { t: "h", h: "線形探索（linear search）" },
      { t: "p", h: "配列の中から目的のものを、<b>1番目から順番に1つずつ</b>調べて探すやり方です。授業の「Library Book Search」の問題を、整えたものが下です。" },
      { t: "pair", ps: SEARCH_PS, py: SEARCH_PY, note: "my book や Momo を入れてためそう。" },
      { t: "point", h: "<code>Found</code> は<b>見つかったかどうかを覚えておく旗（フラグ）</b>です。最初は FALSE にしておき、見つかったら TRUE にします。ループが終わったあとに Found を見れば、見つかったかどうかがわかります。" },
      { t: "quiz", q: "Highest（最大値）の最初の値として、いちばん安全なのは？", c: ["0", "配列の1番目の値", "100"], a: 1, why: "配列の中の値から始めれば、どんな数が入っていても正しく最大値が見つかります。" },
      { t: "quiz", q: "線形探索で、Found ← FALSE を書く場所は？", c: ["FOR ループの前", "FOR ループの中", "ループが終わった後"], a: 0, why: "ループの中に書くと、1回ずつ FALSE に戻ってしまいます。ループの前に1回だけ書きます。" },
      { t: "try", id: "I4-1", lang: "pseudo", q: "数を<b>5つ</b>入力してもらって配列 <b>Numbers[1:5]</b> に入れ、ループで合計と平均を計算して、<b>Total: 66</b> と <b>Average: 13.2</b> のように表示してください。", en: "Input five numbers into an array. Use a loop to calculate and output the total and the average.", starter: "DECLARE Numbers : ARRAY[1:5] OF INTEGER\nDECLARE Index, Total : INTEGER\nDECLARE Average : REAL\n", tests: [{ in: ["4", "8", "15", "16", "23"], lines: ["Total: 66", "Average: 13.2"] }, { in: ["10", "10", "10", "10", "10"], lines: ["Total: 50", "Average: 10"] }], hints: ["1つ目の FOR で INPUT Numbers[Index]", "Total ← 0 にしてから、2つ目の FOR で Total ← Total + Numbers[Index]", "Average ← Total / 5"], answer: 'DECLARE Numbers : ARRAY[1:5] OF INTEGER\nDECLARE Index, Total : INTEGER\nDECLARE Average : REAL\nFOR Index ← 1 TO 5\n    OUTPUT "Enter number ", Index\n    INPUT Numbers[Index]\nNEXT Index\nTotal ← 0\nFOR Index ← 1 TO 5\n    Total ← Total + Numbers[Index]\nNEXT Index\nAverage ← Total / 5\nOUTPUT "Total: ", Total\nOUTPUT "Average: ", Average' },
      { t: "try", id: "I4-2", lang: "pseudo", q: "配列 <b>Colours</b> に5つの色が入っています。色の名前を入力してもらい、線形探索で探して、見つかったら <b>Found at position 3</b>、なければ <b>Not found</b> と表示してください。大文字・小文字はどちらで入力しても見つかるようにします。", en: "Use a linear search to find a colour in the array. Output its position, or 'Not found'.", starter: 'DECLARE Colours : ARRAY[1:5] OF STRING\nDECLARE Search : STRING\nDECLARE Found : BOOLEAN\nDECLARE Position, Index : INTEGER\nColours[1] ← "RED"\nColours[2] ← "GREEN"\nColours[3] ← "BLUE"\nColours[4] ← "YELLOW"\nColours[5] ← "BLACK"\nOUTPUT "Enter a colour"\nINPUT Search\n', tests: [{ in: ["blue"], lines: ["Found at position 3"], not: ["Not found"] }, { in: ["Black"], lines: ["Found at position 5"], not: ["Not found"] }, { in: ["pink"], lines: ["Not found"], not: ["position"] }, { in: ["Red"], lines: ["Found at position 1"], not: ["Not found"] }], hints: ["Found ← FALSE をループの前に。", "FOR Index ← 1 TO 5 の中で IF Colours[Index] = UCASE(Search) なら Found ← TRUE と Position ← Index", "ループの後で IF Found = TRUE … ELSE … ENDIF"], answer: 'DECLARE Colours : ARRAY[1:5] OF STRING\nDECLARE Search : STRING\nDECLARE Found : BOOLEAN\nDECLARE Position, Index : INTEGER\nColours[1] ← "RED"\nColours[2] ← "GREEN"\nColours[3] ← "BLUE"\nColours[4] ← "YELLOW"\nColours[5] ← "BLACK"\nOUTPUT "Enter a colour"\nINPUT Search\nFound ← FALSE\nFOR Index ← 1 TO 5\n    IF Colours[Index] = UCASE(Search)\n      THEN\n        Found ← TRUE\n        Position ← Index\n    ENDIF\nNEXT Index\nIF Found = TRUE\n  THEN\n    OUTPUT "Found at position ", Position\n  ELSE\n    OUTPUT "Not found"\nENDIF' },
      { t: "try", id: "I4-3", lang: "pseudo", q: "1週間の最高気温が配列 <b>Temps</b> に入っています。<b>30度以上の日が何日あるか</b>数えて（counting）、<b>Hot days: 3</b> のように表示してください。", en: "Count how many days had a temperature of 30 or more.", starter: "DECLARE Temps : ARRAY[1:7] OF INTEGER\nDECLARE Index, HotCount : INTEGER\nTemps[1] ← 31\nTemps[2] ← 28\nTemps[3] ← 33\nTemps[4] ← 29\nTemps[5] ← 26\nTemps[6] ← 27\nTemps[7] ← 30\n", tests: [{ lines: ["Hot days: 3"] }], hints: ["HotCount ← 0 から始めます。", "FOR の中で IF Temps[Index] >= 30 なら HotCount ← HotCount + 1"], answer: 'DECLARE Temps : ARRAY[1:7] OF INTEGER\nDECLARE Index, HotCount : INTEGER\nTemps[1] ← 31\nTemps[2] ← 28\nTemps[3] ← 33\nTemps[4] ← 29\nTemps[5] ← 26\nTemps[6] ← 27\nTemps[7] ← 30\nHotCount ← 0\nFOR Index ← 1 TO 7\n    IF Temps[Index] >= 30\n      THEN\n        HotCount ← HotCount + 1\n    ENDIF\nNEXT Index\nOUTPUT "Hot days: ", HotCount' },
      { t: "en", list: [["Perform a linear search through the array.", "配列を線形探索しなさい。"], ["Report whether the item is found.", "見つかったかどうかを報告しなさい。"], ["Calculate the total and the average of the values.", "値の合計と平均を計算しなさい。"], ["Count the number of values greater than 50.", "50より大きい値の数を数えなさい。"]] },
      { t: "words", list: [["array", "配列", ""], ["index", "添字・番号", ""], ["element", "要素", "配列の中の1つ1つ"], ["linear search", "線形探索", "順番に探す"], ["flag", "フラグ", "TRUE/FALSE で状態を覚える"], ["totalling", "合計を出すこと", ""], ["counting", "数えること", ""], ["maximum / minimum", "最大／最小", ""]] },
    ],
  },
  // ───────────────────────── I5
  {
    label: "I5",
    igc: true,
    title: "バブルソート",
    en: "Bubble sort",
    goal: "バブルソートのしくみを理解して、疑似コードとPythonで並べかえができるようになる",
    blocks: [
      { t: "say", h: "このレッスンは、新しいことが一度にたくさん出てきます。むずかしいと感じたら、先に<b>課題完成編の <a href='#lesson-31'>P3（くらべて入れかえる）</a> と <a href='#lesson-32'>P4（ループの中のループ）</a></b> で、部品を1つずつ練習してからもどってこよう。" },
      { t: "p", h: "<b>ソート（sort）</b>は、データを順番に並べかえることです。IGCSE で習う並べかえは<b>バブルソート（bubble sort）</b>。考え方はかんたんです。" },
      { t: "p", h: "① <b>となりどうし</b>をくらべる<br>② 順番が逆なら<b>入れかえる（swap）</b><br>③ これを最後まで続けると、いちばん大きい値が一番うしろに行く（泡がぷかっと浮かぶみたいに）<br>④ 入れかえが1回も起きなくなるまで、①〜③をくり返す" },
      { t: "h", h: "動きを見てみよう" },
      { t: "code", code: BUBBLE_ANIM, file: "bubble_anim.py", note: "黄色は「そのまま」、赤は「入れかえ」、緑は「並べ終わった所」。" },
      { t: "h", h: "1周ごとの変化（トレース）" },
      { t: "p", h: "[5, 3, 8, 1] を並べかえる時、1周（pass）するごとに配列はこう変わります。試験では、このように<b>1段階ずつ値を書き出す表（トレース表）</b>もよく出ます。" },
      { t: "table", head: ["", "配列の中身", "メモ"], rows: [["最初", "5, 3, 8, 1", ""], ["1周目のあと", "3, 5, 1, 8", "いちばん大きい 8 が一番うしろへ"], ["2周目のあと", "3, 1, 5, 8", "5 がうしろから2番目へ"], ["3周目のあと", "1, 3, 5, 8", "並べかえ完了"], ["4周目", "1, 3, 5, 8", "入れかえなし → 終わり"]] },
      { t: "h", h: "入れかえ（swap）には Temp が必要" },
      { t: "p", h: "コップAのジュースとコップBのお茶を入れかえるには、空のコップがもう1つ必要ですよね。プログラムも同じで、<b>Temp（一時置き場）</b>を使います。<br><code>Temp ← A</code> → <code>A ← B</code> → <code>B ← Temp</code>" },
      { t: "h", h: "疑似コードと Python" },
      { t: "pair", ps: BUBBLE_PS, py: BUBBLE_PY },
      { t: "table", head: ["部分", "やっていること"], rows: [["Swapped ← FALSE", "この周で入れかえがあったかを覚える旗"], ["FOR Index ← 1 TO Last", "となりどうしを順番にくらべる"], ["IF Scores[Index] > Scores[Index + 1]", "前のほうが大きければ（逆の順番なら）"], ["Temp ← … / … ← Temp", "入れかえ"], ["Last ← Last - 1", "うしろは並べ終わったので、次の周は1つ手前まで"], ["UNTIL NOT Swapped OR Last = 0", "入れかえがなかったら（もう並んでいる）終わり"]] },
      { t: "point", h: "<b>大きい順</b>（descending）にしたい時は、<code>&gt;</code> を <code>&lt;</code> に変えるだけです。名前（文字列）も同じように、アルファベット順に並べかえられます。" },
      { t: "quiz", q: "入れかえに Temp を使う理由は？", c: ["速くするため", "片方の値が消えてしまわないように、一時的に取っておくため", "Temp がないと配列が作れないから"], a: 1, why: "A ← B と先に書くと、もとの A の値が消えてしまいます。Temp に取っておけば消えません。" },
      { t: "quiz", q: "バブルソートが終わるのはいつ？", c: ["1周したら", "1周の間に入れかえが1回もなかった時", "配列の大きさの2倍だけくり返した時"], a: 1, why: "入れかえがなかったということは、もう全部並んでいるということです。" },
      { t: "try", id: "I5-1", lang: "pseudo", q: "配列 <b>Nums</b> の5つの数を、バブルソートで<b>小さい順</b>に並べかえて、1行に1つずつ表示する疑似コードを完成させてください。", en: "Complete the pseudocode to sort the array into ascending order using a bubble sort.", starter: "DECLARE Nums : ARRAY[1:5] OF INTEGER\nDECLARE Index, Temp, Last : INTEGER\nDECLARE Swapped : BOOLEAN\nNums[1] ← 9\nNums[2] ← 4\nNums[3] ← 7\nNums[4] ← 1\nNums[5] ← 5\nLast ← 4\nREPEAT\n    Swapped ← FALSE\n    // ここに FOR で、となりどうしをくらべて入れかえる処理を書こう\n\n    Last ← Last - 1\nUNTIL NOT Swapped OR Last = 0\nFOR Index ← 1 TO 5\n    OUTPUT Nums[Index]\nNEXT Index\n", tests: [{ exact: "1\n4\n5\n7\n9" }], hints: ["FOR Index ← 1 TO Last … NEXT Index", "その中で IF Nums[Index] > Nums[Index + 1] THEN", "Temp ← Nums[Index]、Nums[Index] ← Nums[Index + 1]、Nums[Index + 1] ← Temp、Swapped ← TRUE"], answer: "DECLARE Nums : ARRAY[1:5] OF INTEGER\nDECLARE Index, Temp, Last : INTEGER\nDECLARE Swapped : BOOLEAN\nNums[1] ← 9\nNums[2] ← 4\nNums[3] ← 7\nNums[4] ← 1\nNums[5] ← 5\nLast ← 4\nREPEAT\n    Swapped ← FALSE\n    FOR Index ← 1 TO Last\n        IF Nums[Index] > Nums[Index + 1]\n          THEN\n            Temp ← Nums[Index]\n            Nums[Index] ← Nums[Index + 1]\n            Nums[Index + 1] ← Temp\n            Swapped ← TRUE\n        ENDIF\n    NEXT Index\n    Last ← Last - 1\nUNTIL NOT Swapped OR Last = 0\nFOR Index ← 1 TO 5\n    OUTPUT Nums[Index]\nNEXT Index\n" },
      { t: "try", id: "I5-2", q: "Python で、点数のリストを<b>大きい順</b>（descending）に並べかえて表示してください。<b>sort() や sorted() は使わずに</b>、バブルソートで書きます。", en: "Write a Python program that sorts the scores into descending order using a bubble sort. Do not use sort() or sorted().", starter: "scores = [55, 92, 38, 71, 64]\n\n", tests: [{ exact: "92\n71\n64\n55\n38", fn: (out, code) => !/\bsort(ed)?\s*\(/.test(code) || "sort() や sorted() を使わずに、自分で入れかえて並べよう" }], hints: ["上の Python のバブルソートをもとにします。", "大きい順なので、くらべる記号を < にします：if scores[index] < scores[index + 1]:", "最後に for s in scores: print(s)"], answer: "scores = [55, 92, 38, 71, 64]\n\nlast = 3\nwhile True:\n    swapped = False\n    for index in range(last + 1):\n        if scores[index] < scores[index + 1]:\n            temp = scores[index]\n            scores[index] = scores[index + 1]\n            scores[index + 1] = temp\n            swapped = True\n    last = last - 1\n    if not swapped or last < 0:\n        break\n\nfor s in scores:\n    print(s)" },
      { t: "en", list: [["Sort the names into alphabetical order.", "名前をアルファベット順に並べかえなさい。"], ["Use a bubble sort to sort the array into ascending order.", "バブルソートを使って配列を昇順（小さい順）に並べかえなさい。"], ["Complete the trace table for the algorithm.", "そのアルゴリズムのトレース表を完成させなさい。"]] },
      { t: "words", list: [["sort", "並べかえる", ""], ["bubble sort", "バブルソート", ""], ["swap", "入れかえる", ""], ["ascending / descending", "昇順（小さい順）／降順（大きい順）", ""], ["alphabetical order", "アルファベット順", ""], ["pass", "1周", ""], ["trace table", "トレース表", "値の変化を書く表"], ["temporary (temp)", "一時的な", ""]] },
    ],
  },
];

// 自由に書くページの、疑似コードのお手本
export const PS_TEMPLATES = [
  { name: "あいさつ", code: 'DECLARE Name : STRING\nOUTPUT "What is your name?"\nINPUT Name\nOUTPUT "Hello, ", Name' },
  { name: "入力チェック", code: IGCSE_LESSONS[1].blocks.find((b) => b.t === "pair").ps },
  { name: "会員ランク（CASE）", code: MEMBER_PS },
  { name: "線形探索", code: SEARCH_PS },
  { name: "バブルソート", code: BUBBLE_PS },
  { name: "ファイルの読み書き", code: 'DECLARE Line : STRING\n\nOPENFILE "names.txt" FOR WRITE\nWRITEFILE "names.txt", "Aiko"\nWRITEFILE "names.txt", "Ben"\nCLOSEFILE "names.txt"\n\nOPENFILE "names.txt" FOR READ\nWHILE NOT EOF("names.txt") DO\n    READFILE "names.txt", Line\n    OUTPUT Line\nENDWHILE\nCLOSEFILE "names.txt"' },
  { name: "PROCEDURE と FUNCTION", code: 'DECLARE Total : INTEGER\nTotal ← 0\n\nPROCEDURE AddPoints(Points : INTEGER)\n    Total ← Total + Points\nENDPROCEDURE\n\nFUNCTION Square(N : INTEGER) RETURNS INTEGER\n    RETURN N * N\nENDFUNCTION\n\nCALL AddPoints(5)\nCALL AddPoints(Square(3))\nOUTPUT "Total: ", Total' },
];
