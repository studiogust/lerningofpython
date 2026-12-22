// ゲームを作ろう編（G1〜）
// after: 答え合わせの時に、あなたのコードの後ろに付け足して実行するチェック用のコード

const TTT = `board = [[" ", " ", " "],
         [" ", " ", " "],
         [" ", " ", " "]]

def show():
    print("  0 1 2")
    for y in range(3):
        print(y, "|".join(board[y]))

def winner():
    lines = []
    for i in range(3):
        lines.append(board[i])                                  # よこ
        lines.append([board[0][i], board[1][i], board[2][i]])   # たて
    lines.append([board[0][0], board[1][1], board[2][2]])       # ななめ
    lines.append([board[0][2], board[1][1], board[2][0]])       # ななめ
    for line in lines:
        if line[0] != " " and line[0] == line[1] == line[2]:
            return line[0]
    return None

turn = "O"
count = 0
while True:
    show()
    x = int(input(f"{turn}の番 よこ(0-2): "))
    y = int(input(f"{turn}の番 たて(0-2): "))
    if board[y][x] != " ":
        print("そこはもう置いてあるよ")
        continue
    board[y][x] = turn
    count += 1
    if winner():
        show()
        print(f"{turn}の勝ち！")
        break
    if count == 9:
        show()
        print("引き分け")
        break
    if turn == "O":
        turn = "X"
    else:
        turn = "O"`;

export const RACING = `import random
import game

game.screen(3, 10)
game.speed(2)

car = 1        # 車のレーン（0, 1, 2）
rocks = []     # 岩のリスト。1つの岩は [x, y]
score = 0

def draw():
    game.clear()
    for rock in rocks:
        game.fill(rock[0], rock[1], "gray")
    game.fill(car, 9, "red")
    game.text(f"スコア {score}")

def check_hit():
    for rock in rocks:
        if rock[0] == car and rock[1] == 9:
            game.over(f"ゲームオーバー！ スコア {score}")

def on_key(key):
    global car
    if key == "left" and car > 0:
        car -= 1
    if key == "right" and car < 2:
        car += 1
    draw()
    check_hit()

def update():
    global rocks, score
    # 1. 岩を1マス下へ。画面の下から出た岩は消す
    new_rocks = []
    for rock in rocks:
        rock[1] += 1
        if rock[1] < 10:
            new_rocks.append(rock)
    rocks = new_rocks
    # 2. 3回に1回、岩の列を出す（1つのレーンは必ずあける）
    score += 1
    if score % 3 == 0:
        gap = random.randint(0, 2)
        for x in range(3):
            if x != gap and random.randint(1, 3) != 1:
                rocks.append([x, 0])
    # 3. 10点ごとに少しずつ速くする（いちばん速くて1秒に10回）
    game.speed(min(2 + score // 10, 10))
    draw()
    check_hit()`;

export const TTT_TAP = `import game

game.screen(3, 3)
board = [[" ", " ", " "],
         [" ", " ", " "],
         [" ", " ", " "]]
turn = "O"
count = 0
colors = {"O": "cyan", "X": "pink"}
game.text("O の番です。マスをタップしてね")

def winner():
    lines = []
    for i in range(3):
        lines.append(board[i])                                  # よこ
        lines.append([board[0][i], board[1][i], board[2][i]])   # たて
    lines.append([board[0][0], board[1][1], board[2][2]])       # ななめ
    lines.append([board[0][2], board[1][1], board[2][0]])       # ななめ
    for line in lines:
        if line[0] != " " and line[0] == line[1] == line[2]:
            return line[0]
    return None

def put(x, y):
    global turn, count
    board[y][x] = turn
    count += 1
    game.mark(x, y, turn, colors[turn])
    if winner():
        game.over(f"{turn} の勝ち！")
    elif count == 9:
        game.over("引き分け")
    else:
        if turn == "O":
            turn = "X"
        else:
            turn = "O"
        game.text(f"{turn} の番です")

def on_click(x, y):
    if board[y][x] == " ":
        put(x, y)`;

export const TETRIS = `import random
import game

W = 10
H = 20
game.screen(W, H)
game.speed(2)

# 盤面：固まったブロックの色を入れる（None は空き）
field = []
for y in range(H):
    field.append([None] * W)

# 7種類のブロック：(0, 0) を中心にした4マスの座標と色
SHAPES = [
    ([(-1, 0), (0, 0), (1, 0), (2, 0)], "cyan"),      # I
    ([(0, 0), (1, 0), (0, 1), (1, 1)], "yellow"),     # O
    ([(-1, 0), (0, 0), (1, 0), (0, -1)], "purple"),   # T
    ([(-1, -1), (-1, 0), (0, 0), (1, 0)], "blue"),    # J
    ([(1, -1), (-1, 0), (0, 0), (1, 0)], "orange"),   # L
    ([(0, -1), (1, -1), (-1, 0), (0, 0)], "green"),   # S
    ([(-1, -1), (0, -1), (0, 0), (1, 0)], "red"),     # Z
]

def new_block():
    cells, color = random.choice(SHAPES)
    return {"cells": cells, "color": color, "x": 4, "y": 1}

def can_put(cells, bx, by):
    for cx, cy in cells:
        x = bx + cx
        y = by + cy
        if x < 0 or x >= W or y >= H:
            return False
        if y >= 0 and field[y][x] is not None:
            return False
    return True

def rotate(cells):
    new_cells = []
    for cx, cy in cells:
        new_cells.append((-cy, cx))
    return new_cells

def move(dx, dy):
    if can_put(block["cells"], block["x"] + dx, block["y"] + dy):
        block["x"] += dx
        block["y"] += dy
        return True
    return False

def fix_block():
    global block, score
    # 1. ブロックを盤面に固める
    for cx, cy in block["cells"]:
        field[block["y"] + cy][block["x"] + cx] = block["color"]
    # 2. そろった行を消して、いちばん上に空の行を足す
    lines = 0
    for y in range(H):
        if None not in field[y]:
            field.pop(y)
            field.insert(0, [None] * W)
            lines += 1
    score += [0, 100, 300, 500, 800][lines]
    game.speed(2 + score // 500)
    # 3. 次のブロック。置けなければゲームオーバー
    block = new_block()
    if not can_put(block["cells"], block["x"], block["y"]):
        game.over(f"ゲームオーバー！ スコア {score}")

def draw():
    game.clear()
    for y in range(H):
        for x in range(W):
            if field[y][x] is not None:
                game.fill(x, y, field[y][x])
    for cx, cy in block["cells"]:
        game.fill(block["x"] + cx, block["y"] + cy, block["color"])
    game.text(f"スコア {score}")

def on_key(key):
    if key == "left":
        move(-1, 0)
    if key == "right":
        move(1, 0)
    if key == "down":
        move(0, 1)
    if key == "up" and block["color"] != "yellow":   # 四角は回さない
        new_cells = rotate(block["cells"])
        if can_put(new_cells, block["x"], block["y"]):
            block["cells"] = new_cells
    draw()

def update():
    if not move(0, 1):
        fix_block()
    draw()

block = new_block()
score = 0
draw()`;

export const CLASS_DEMO = `class Block:
    def __init__(self, cells, color):
        self.cells = cells
        self.color = color
        self.x = 4
        self.y = 1

    def rotate(self):
        new_cells = []
        for cx, cy in self.cells:
            new_cells.append((-cy, cx))
        self.cells = new_cells

    def positions(self):
        result = []
        for cx, cy in self.cells:
            result.append((self.x + cx, self.y + cy))
        return result

t = Block([(-1, 0), (0, 0), (1, 0), (0, -1)], "purple")
print(t.color, t.positions())
t.x += 2
t.rotate()
print(t.color, t.positions())

o = Block([(0, 0), (1, 0), (0, 1), (1, 1)], "yellow")
print(o.color, o.positions())`;

export const GAME_LESSONS = [
  // ───────────────────────── G1
  {
    label: "G1",
    dev: true,
    title: "マス目の世界：2次元リスト",
    en: "2D lists",
    goal: "リストの中にリストを入れて、ゲームの盤面を表せるようになる",
    blocks: [
      { t: "say", h: "卒業おめでとう！ ここからは「ゲームを作ろう編」。○×ゲーム、レーシング、そしてテトリスまで、本物のゲームを自分の手で作っていくよ。ぼくもちょっとパワーアップしたんだ。" },
      { t: "p", h: "○×ゲームもテトリスも、ゲームの舞台は<b>マス目</b>です。マス目をプログラムで表すには、<b>リストの中にリストを入れます</b>。これを<b>2次元リスト</b>と言います。" },
      { t: "code", code: 'board = [["O", " ", "X"],\n         [" ", "O", " "],\n         ["X", " ", " "]]\n\nprint(board[0])\nprint(board[0][2])\nprint(board[1][1])' },
      { t: "fig", f: "grid" },
      { t: "point", h: "<code>board[y][x]</code> の順番で書きます。<b>先に y（上から何行目）、次に x（左から何列目）</b>。どちらも 0 から数えます。" },
      { t: "h", h: "盤面を見やすく表示する" },
      { t: "p", h: "<code>\"|\".join(リスト)</code> は、リストの中身を <code>|</code> でつないで1つの文字にします。" },
      { t: "code", code: 'board = [["O", " ", "X"],\n         [" ", "O", " "],\n         ["X", " ", " "]]\n\nboard[2][1] = "O"\nfor row in board:\n    print("|".join(row))' },
      { t: "h", h: "大きなマス目は for で作る" },
      { t: "p", h: "テトリスの盤面は よこ10 × たて20 = 200マス。手で書くのは大変なので、for と append で作ります。<code>[\".\"] * 10</code> は「\".\" が10個入ったリスト」です。" },
      { t: "code", code: 'field = []\nfor y in range(20):\n    field.append(["."] * 10)\n\nfield[19][0] = "#"\nfield[18][0] = "#"\nfield[19][1] = "#"\nfor row in field:\n    print("".join(row))' },
      { t: "quiz", q: '上の図の board で、board[2][0] に入っているのは？', c: ['"X"', '"O"', '" "（空白）'], a: 0, why: "上から2行目（0から数えて）の、左から0列目なので左下の X です。" },
      { t: "try", id: "G1-1", q: '3×3 のマス目の<b>右上</b>に <b>"X"</b>、<b>左下</b>に <b>"O"</b> を入れて表示してください。<pre class="sample">..X\n...\nO..</pre>', en: "Place X in the top-right corner and O in the bottom-left corner of the board.", starter: 'board = [[".", ".", "."],\n         [".", ".", "."],\n         [".", ".", "."]]\n\n# ここで、右上に "X"、左下に "O" を入れよう\n\nfor row in board:\n    print("".join(row))', tests: [{ exact: "..X\n...\nO.." }], hints: ["右上は y=0、x=2 です。", 'board[0][2] = "X"', '左下は y=2、x=0 なので board[2][0] = "O"'], answer: 'board = [[".", ".", "."],\n         [".", ".", "."],\n         [".", ".", "."]]\n\nboard[0][2] = "X"\nboard[2][0] = "O"\n\nfor row in board:\n    print("".join(row))' },
      { t: "try", id: "G1-2", q: 'for と append を使って、<b>たて4・よこ6</b> の、全部 <b>"."</b> のマス目を作って表示してください。', en: "Use a loop to create a 6-by-4 grid filled with dots and print it.", starter: "field = []\n\n", tests: [{ exact: "......\n......\n......\n......", code: /append/ }], hints: ["for y in range(4): の中で field.append(...) をします。", '1行は ["."] * 6', 'for row in field: print("".join(row)) で表示'], answer: 'field = []\nfor y in range(4):\n    field.append(["."] * 6)\n\nfor row in field:\n    print("".join(row))' },
      { t: "en", list: [["Create a 3x3 grid using a nested list.", "入れ子のリストを使って3×3のマス目を作りなさい。"], ["Access the element in row 1, column 2.", "1行目・2列目の要素を取り出しなさい。"]] },
      { t: "words", list: [["2D list / nested list", "2次元リスト", "リストの中のリスト"], ["row", "行", "よこのならび"], ["column", "列", "たてのならび"], ["grid", "マス目", ""], ["board", "盤", "ゲームの盤面"], ["join", "つなげる", "リストを1つの文字に"]] },
    ],
  },
  // ───────────────────────── G2
  {
    label: "G2",
    dev: true,
    title: "○×ゲームを作ろう（文字版）",
    en: "Tic-tac-toe",
    goal: "2次元リスト・関数・while を組み合わせて、2人で遊べる○×ゲームを完成させる",
    blocks: [
      { t: "p", h: "1つ目のゲームは<b>○×ゲーム</b>（英語では <b>tic-tac-toe</b>）。3×3のマスに O と X を交代で置いて、たて・よこ・ななめのどれかに3つ並べたら勝ちです。" },
      { t: "h", h: "作る前に、部品に分ける" },
      { t: "table", head: ["部品", "使うもの"], rows: [["盤面を覚えておく", "2次元リスト board"], ["盤面を表示する", "関数 show()"], ["勝ったか調べる", "関数 winner()"], ["交代で置く", "while と input()"], ["引き分けを調べる", "置いた回数 count"]] },
      { t: "h", h: "勝ちの判定：ラインは全部で8本" },
      { t: "p", h: "3つ並ぶラインは、よこ3本・たて3本・ななめ2本の<b>8本</b>です。winner() では、この8本をリスト <code>lines</code> に集めて、1本ずつ「3つとも同じマークか」を調べます。" },
      { t: "p", h: "<code>line[0] == line[1] == line[2]</code> は「3つとも等しい」という意味です。空白（\" \"）が3つ並んでいるのは勝ちではないので、<code>line[0] != \" \"</code> も一緒に調べています。" },
      { t: "h", h: "完成したゲーム" },
      { t: "p", h: "実行して、だれかと2人で（1人2役でも）遊んでみましょう。マスの場所は「よこ」と「たて」の数字で入力します。" },
      { t: "code", code: TTT, file: "tictactoe.py" },
      { t: "p", h: "初めて出てくる書き方が2つあります。<br>・<code>continue</code>：while や for の中で使うと、<b>その回の残りを飛ばして、くり返しの最初に戻ります</b>。置いてあるマスを選んだ時に、同じ人がもう一度入力できるようにしています。<br>・<code>None</code>：「何もない」という意味の特別な値です。winner() はだれも勝っていない時に None を返します。if winner(): では、None は「いいえ」と同じあつかいになります。" },
      { t: "say", h: "40行くらいで本物のゲームが1つできたね！ 文字だけでも、ちゃんと遊べるでしょ？" },
      { t: "p", h: "<b>まだ弱いところ</b>：3 や -1 を入力するとエラーになったり、変な場所に置けたりします。どう直せばいいか考えてみよう（ヒント：<code>if x < 0 or x > 2:</code>）。" },
      { t: "quiz", q: "○×ゲームで、3つ並んだかを調べるラインは全部で何本？", c: ["6本", "8本", "9本"], a: 1, why: "よこ3本＋たて3本＋ななめ2本で8本です。" },
      { t: "try", id: "G2-1", q: "winner() 関数が、まだ<b>ななめ</b>を調べていません。ななめの2本を lines に追加して、完成させてください。", en: "Complete the winner function so that it also checks the two diagonals.", starter: 'board = [["X", "O", " "],\n         ["O", "X", " "],\n         [" ", " ", "X"]]\n\ndef winner():\n    lines = []\n    for i in range(3):\n        lines.append(board[i])                                  # よこ\n        lines.append([board[0][i], board[1][i], board[2][i]])   # たて\n    # ここに、ななめの2本を追加しよう\n\n    for line in lines:\n        if line[0] != " " and line[0] == line[1] == line[2]:\n            return line[0]\n    return None\n\nprint(winner())', tests: [{ lines: ["X"], after: 'board[:] = [["X","O"," "],["O","X"," "],[" "," ","X"]]\nassert winner() == "X", "左上から右下へのななめが、調べられていないよ"\nboard[:] = [[" "," ","O"],[" ","O","X"],["O","X"," "]]\nassert winner() == "O", "右上から左下へのななめが、調べられていないよ"\nboard[:] = [["X","O","X"],["X","O","O"],["O","X","X"]]\nassert winner() is None, "だれも3つ並んでいない時は None を返そう"' }], hints: ["左上から右下は board[0][0]、board[1][1]、board[2][2] です。", "lines.append([board[0][0], board[1][1], board[2][2]])", "もう1本は board[0][2]、board[1][1]、board[2][0]"], answer: 'board = [["X", "O", " "],\n         ["O", "X", " "],\n         [" ", " ", "X"]]\n\ndef winner():\n    lines = []\n    for i in range(3):\n        lines.append(board[i])                                  # よこ\n        lines.append([board[0][i], board[1][i], board[2][i]])   # たて\n    lines.append([board[0][0], board[1][1], board[2][2]])\n    lines.append([board[0][2], board[1][1], board[2][0]])\n    for line in lines:\n        if line[0] != " " and line[0] == line[1] == line[2]:\n            return line[0]\n    return None\n\nprint(winner())' },
      { t: "try", id: "G2-2", q: "3 や -1 のように、<b>0〜2 以外の数</b>を入力されるとエラーになってしまいます。そんな時は <b>0〜2で入力してね</b> と表示して、同じ人にもう一度入力してもらうようにしてください。", en: "If the player enters a number outside 0 to 2, show a message and ask again.", starter: TTT, file: "tictactoe.py", tests: [{ in: ["3", "0", "0", "-1", "0", "3", "-1", "0", "0", "0", "1", "0", "1", "1", "2", "0", "2", "2"], lines: ["0〜2で入力してね", "0〜2で入力してね", "0〜2で入力してね", "0〜2で入力してね", "Oの勝ち！"] }], hints: ["x と y を受け取った、すぐ後に調べます（board[y][x] を使う前！）。", "if x < 0 or x > 2 or y < 0 or y > 2:", "その中で print(\"0〜2で入力してね\") と continue"], answer: TTT.replace('    if board[y][x] != " ":', '    if x < 0 or x > 2 or y < 0 or y > 2:\n        print("0〜2で入力してね")\n        continue\n    if board[y][x] != " ":') },
      { t: "en", list: [["Write a tic-tac-toe game for two players.", "2人用の○×ゲームを書きなさい。"], ["Check if a player has three in a row.", "プレイヤーが3つ並べたか調べなさい。"], ["The game ends in a draw when the board is full.", "盤がうまったら、ゲームは引き分けで終わる。"]] },
      { t: "words", list: [["tic-tac-toe", "○×ゲーム", ""], ["player", "プレイヤー", ""], ["turn", "番・順番", ""], ["three in a row", "3つ並び", ""], ["diagonal", "ななめ", ""], ["draw / tie", "引き分け", ""]] },
    ],
  },
  // ───────────────────────── G3
  {
    label: "G3",
    dev: true,
    title: "ゲーム画面に絵をかこう",
    en: "Drawing on the game screen",
    goal: "game ライブラリで、マス目の画面に色をぬれるようになる",
    blocks: [
      { t: "p", h: "ここからは文字だけでなく、<b>ゲーム画面</b>を使います。このサイトには、マス目の画面に色をぬれる道具箱 <code>game</code> が用意されています。" },
      { t: "code", code: 'import game\n\ngame.screen(5, 5)\ngame.fill(0, 0, "red")\ngame.fill(4, 4, "blue")\ngame.fill(2, 2, "yellow")' },
      { t: "p", h: "<code>game.screen(よこ, たて)</code> でマス目の画面を作り、<code>game.fill(x, y, 色)</code> でマスをぬります。" },
      { t: "fig", f: "screenxy" },
      { t: "point", h: "ゲーム画面の座標は、<b>左上が (0, 0)</b>。x は右へ、<b>y は下へいくほど大きく</b>なります。算数のグラフと上下が逆なので注意！" },
      { t: "h", h: "使える道具" },
      { t: "table", head: ["書き方", "やること"], rows: [["game.screen(よこ, たて)", "マス目の画面を作る（1〜30マス）"], ["game.fill(x, y, 色)", "マスをぬる"], ["game.mark(x, y, 文字)", "マスに文字を書く（O や X など）"], ["game.erase(x, y)", "マスを消す"], ["game.clear()", "画面を全部消す"], ["game.get(x, y)", "マスの色を調べる（何もなければ None）"], ["game.text(文字)", "画面の下にメッセージを出す"], ["game.over(文字)", "ゲームオーバーにする（G6で使う）"]] },
      { t: "p", h: "使える色：red, blue, green, yellow, orange, purple, cyan, pink, gray, white, black, brown" },
      { t: "h", h: "for を使うと線や四角がかける" },
      { t: "code", code: 'import game\n\ngame.screen(8, 8)\nfor x in range(8):\n    game.fill(x, 0, "orange")\n    game.fill(x, 7, "orange")\nfor y in range(8):\n    game.fill(0, y, "green")\n    game.fill(7, y, "green")\ngame.mark(3, 3, "O")\ngame.mark(4, 4, "X", "yellow")\ngame.text("わくができた！")' },
      { t: "h", h: "2次元リストからドット絵をかく" },
      { t: "p", h: "G1で習った2次元リスト（ここでは文字のリスト）を使うと、データからそのまま絵がかけます。テトリスの盤面も、これと同じしくみで表示します。" },
      { t: "code", code: 'import game\n\nart = ["..RR..RR..",\n       ".RRRRRRRR.",\n       ".RRRRRRRR.",\n       "..RRRRRR..",\n       "...RRRR...",\n       "....RR...."]\ncolors = {"R": "red"}\n\ngame.screen(10, 6)\nfor y in range(6):\n    for x in range(10):\n        ch = art[y][x]\n        if ch in colors:\n            game.fill(x, y, colors[ch])' },
      { t: "p", h: "<code>colors = {\"R\": \"red\"}</code> は<b>辞書（dict）</b>です。「R という見出しには red」のように、見出しと中身をセットで覚えておけます。<code>colors[\"R\"]</code> で \"red\" が取り出せます。<code>if ch in colors:</code> は「ch という見出しが colors の中にあるか」を調べています。\".\" は見出しにないので、ぬられません。" },
      { t: "quiz", q: "game.screen(5, 5) の画面で、いちばん右下のマスは？", c: ["(5, 5)", "(4, 4)", "(0, 4)"], a: 1, why: "0 から数えるので、5マスの最後は 4。右下は x=4、y=4 です。" },
      { t: "try", id: "G3-1", q: '5×5 の画面の<b>いちばん下の行</b>を、for を使って全部 <b>"green"</b> でぬってください。', en: "Use a for loop to fill the bottom row of the screen with green.", starter: "import game\n\ngame.screen(5, 5)\n", tests: [{ code: /for/, after: 'for _x in range(5):\n    assert game.get(_x, 4) == "green", f"いちばん下の行（y=4）の x={_x} が green になっていないよ"\nassert len(game._colored()) == 5, "いちばん下の行だけをぬろう"' }], hints: ["いちばん下の行は y=4 です。", "for x in range(5): の中で game.fill(x, 4, \"green\")"], answer: 'import game\n\ngame.screen(5, 5)\nfor x in range(5):\n    game.fill(x, 4, "green")' },
      { t: "try", id: "G3-2", q: "自由にドット絵をかいてみよう。<b>10マス以上</b>ぬれたらクリアです。キャラクター、乗り物、国旗、なんでもOK！", en: "Draw your own pixel art using at least 10 cells.", starter: 'import game\n\ngame.screen(10, 10)\n', tests: [{ after: 'assert len(game._colored()) >= 10, "10マス以上ぬって絵をかこう"' }], hints: ["上の「ドット絵」の例をまねして、art の中身を変えるとかんたんです。", "colors に \"B\": \"blue\" のように色を追加できます。"], answer: 'import game\n\nart = ["....YY....",\n       "...YYYY...",\n       "..YYYYYY..",\n       "YYYYYYYYYY",\n       ".YYYYYYYY.",\n       "..YYYYYY..",\n       "..YY..YY..",\n       ".YY....YY."]\ncolors = {"Y": "yellow"}\n\ngame.screen(10, 8)\nfor y in range(8):\n    for x in range(10):\n        if art[y][x] in colors:\n            game.fill(x, y, colors[art[y][x]])' },
      { t: "en", list: [["Draw a square on the screen.", "画面に四角をかきなさい。"], ["The origin (0, 0) is at the top-left corner.", "原点 (0, 0) は左上の角にある。"]] },
      { t: "words", list: [["screen", "画面", ""], ["fill", "ぬる", ""], ["pixel art", "ドット絵", ""], ["coordinate", "座標", "(x, y) の位置"], ["dictionary (dict)", "辞書", "見出しと中身のセット"], ["library", "ライブラリ", "便利な道具箱"]] },
    ],
  },
  // ───────────────────────── G4
  {
    label: "G4",
    dev: true,
    title: "ゲームループで動かそう",
    en: "The game loop",
    goal: "update() と global を使って、画面の中のものを動かせるようになる",
    blocks: [
      { t: "p", h: "ゲームの画面は、じつは<b>パラパラまんが</b>です。少しずつちがう絵を、1秒に何回も見せることで動いて見えます。" },
      { t: "fig", f: "gameloop" },
      { t: "p", h: "<code>update</code> という名前の関数を作っておくと、ゲーム画面が自動でくり返し呼び出してくれます。何回呼ぶかは <code>game.speed(1秒あたりの回数)</code> で決めます。" },
      { t: "code", code: 'import game\n\ngame.screen(10, 3)\ngame.speed(5)\nx = 0\n\ndef update():\n    global x\n    game.clear()\n    game.fill(x, 1, "red")\n    x += 1\n    if x == 10:\n        x = 0', note: "実行すると動き続けます。■ 停止 で止めよう。" },
      { t: "h", h: "global：関数の外の変数を書きかえる合図" },
      { t: "p", h: "update() の中で <code>x += 1</code> と書きかえています。関数の中で<b>外の変数を書きかえる</b>時は、関数の最初に <code>global x</code> と書く決まりです。書き忘れるとエラーになります。" },
      { t: "code", code: 'score = 0\n\ndef add():\n    score = score + 10\n\nadd()\nprint(score)', note: "わざとエラーになるコードです。2行目のあとに global を足して直してみよう。" },
      { t: "point", h: "<b>読むだけ</b>なら global はいりません。<b>書きかえる</b>（= や += を使う）時だけ global が必要です。" },
      { t: "h", h: "動きの基本パターン" },
      { t: "p", h: "① 画面を消す（clear） → ② 今の場所にかく（fill） → ③ 場所を変える。これをくり返すだけで、いろいろな動きが作れます。はね返るボールも作ってみましょう。" },
      { t: "code", code: 'import game\n\ngame.screen(9, 7)\ngame.speed(8)\nx = 0\ny = 0\ndx = 1\ndy = 1\n\ndef update():\n    global x, y, dx, dy\n    game.clear()\n    game.fill(x, y, "yellow")\n    x += dx\n    y += dy\n    if x == 0 or x == 8:\n        dx = -dx\n    if y == 0 or y == 6:\n        dy = -dy' },
      { t: "quiz", q: "game.speed(10) のとき、update() は1秒に何回呼ばれる？", c: ["1回", "10回", "100回"], a: 1, why: "speed に入れた数が、1秒あたりに update() が呼ばれる回数です。" },
      { t: "try", id: "G4-1", q: "雨つぶ（cyan）を、x=2 の列で<b>上から下へ</b>落としてください。いちばん下（y=9）まで来たら、また上（y=0）から落ちてくるようにします。", en: "Make a raindrop fall from the top to the bottom. When it reaches the bottom, start again from the top.", starter: 'import game\n\ngame.screen(5, 10)\ngame.speed(8)\ny = 0\n\ndef update():\n    global y\n    game.clear()\n    game.fill(2, y, "cyan")\n    # ここで y を1ふやして、10になったら0に戻そう\n', tests: [{ after: '_pos = []\nfor _i in range(25):\n    update()\n    _c = game._colored()\n    assert len(_c) == 1, "画面の雨つぶが1つになっていないよ（game.clear() を消していない？）"\n    _pos.append(_c[0])\n_ys = [p[1] for p in _pos]\nassert all(p[0] == 2 for p in _pos), "雨つぶは x=2 の列を落ちてほしいな"\nassert 0 in _ys and 9 in _ys, "y=0 から y=9 まで、全部のマスを通ろう"\nassert len(set(_ys)) >= 8, "雨つぶが下に動いていないみたい"\nassert any(_ys[i + 1] < _ys[i] for i in range(len(_ys) - 1)), "いちばん下まで来たら、上に戻そう"' }], hints: ["y += 1 で1マス下に動きます。", "if y == 10: の中で y = 0"], answer: 'import game\n\ngame.screen(5, 10)\ngame.speed(8)\ny = 0\n\ndef update():\n    global y\n    game.clear()\n    game.fill(2, y, "cyan")\n    y += 1\n    if y == 10:\n        y = 0' },
      { t: "try", id: "G4-2", q: "よこ10 × たて3 の画面で、ボールを<b>左右に往復</b>させてください。右はし（x=9）に着いたら左へ、左はし（x=0）に着いたら右へ向きを変えます。（はね返るボールの例を、よこだけにした形です）", en: "Make a ball move left and right, bouncing at both edges.", starter: "import game\n\ngame.screen(10, 3)\ngame.speed(8)\nx = 0\ndx = 1\n\ndef update():\n    global x, dx\n    game.clear()\n    game.fill(x, 1, \"yellow\")\n    # ここで x を動かして、はしで向きを変えよう\n", tests: [{ after: "_xs = []\nfor _i in range(30):\n    update()\n    _c = game._colored()\n    assert len(_c) == 1, \"ボールは1つだけ表示しよう\"\n    _xs.append(_c[0][0])\nassert min(_xs) >= 0 and max(_xs) <= 9, \"ボールが画面の外に出ているよ\"\nassert 0 in _xs and 9 in _xs, \"左はしから右はしまで動かそう\"\nassert all(abs(_xs[i + 1] - _xs[i]) == 1 for i in range(len(_xs) - 1)), \"1回に1マスずつ動かそう\"" }], hints: ["x += dx で、dx の向きに1マス動きます。", "if x == 0 or x == 9: の中で dx = -dx"], answer: "import game\n\ngame.screen(10, 3)\ngame.speed(8)\nx = 0\ndx = 1\n\ndef update():\n    global x, dx\n    game.clear()\n    game.fill(x, 1, \"yellow\")\n    x += dx\n    if x == 0 or x == 9:\n        dx = -dx" },
      { t: "en", list: [["The update function is called every frame.", "update 関数は毎フレーム呼ばれる。"], ["Use the global keyword to change a variable inside a function.", "関数の中で変数を変えるには global キーワードを使いなさい。"]] },
      { t: "words", list: [["game loop", "ゲームループ", "update のくり返し"], ["frame", "フレーム", "パラパラまんがの1枚"], ["global", "グローバル", "関数の外の変数"], ["speed", "速さ", ""], ["animation", "アニメーション", "動き"]] },
    ],
  },
  // ───────────────────────── G5
  {
    label: "G5",
    dev: true,
    title: "キーとタップで操作しよう",
    en: "Keyboard and tap events",
    goal: "on_key() と on_click() で、プレイヤーの操作に反応できるようになる",
    blocks: [
      { t: "p", h: "ゲームには操作が必要です。<code>on_key</code> という名前の関数を作っておくと、キーが押されるたびに自動で呼ばれます。どのキーかは引数 <code>key</code> に入っています。" },
      { t: "fig", f: "events" },
      { t: "table", head: ["key に入る文字", "キー"], rows: [['"left"', "← 左"], ['"right"', "→ 右"], ['"up"', "↑ 上"], ['"down"', "↓ 下"], ['"space"', "スペース"]] },
      { t: "p", h: "スマホやタブレットでは、ゲーム画面の下に出る <b>← ↑ ↓ →</b> ボタンで操作できます。" },
      { t: "code", code: 'import game\n\ngame.screen(7, 7)\nx = 3\ny = 3\ngame.fill(x, y, "pink")\n\ndef on_key(key):\n    global x, y\n    if key == "left" and x > 0:\n        x -= 1\n    if key == "right" and x < 6:\n        x += 1\n    if key == "up" and y > 0:\n        y -= 1\n    if key == "down" and y < 6:\n        y += 1\n    game.clear()\n    game.fill(x, y, "pink")' },
      { t: "p", h: "<code>x > 0</code> などの条件で、画面のはしから出ないようにしています。" },
      { t: "h", h: "イベント：「待っている」プログラム" },
      { t: "p", h: "これまでのプログラムは、上から順番に進んで終わりでした。ゲームのプログラムは、<b>何かが起きるのを待っていて、起きたら関数を呼ぶ</b>という動き方をします。この「何かが起きること」を<b>イベント</b>と言います。" },
      { t: "point", h: "update() は<b>時間がたつと</b>呼ばれる。on_key() は<b>キーを押すと</b>呼ばれる。on_click(x, y) は<b>マスをタップすると</b>呼ばれる。自分で呼ばなくても、ゲーム画面が呼んでくれます。" },
      { t: "h", h: "タップしたマスをぬる" },
      { t: "code", code: 'import game\n\ngame.screen(8, 8)\ngame.text("マスをタップしてね")\n\ndef on_click(x, y):\n    game.fill(x, y, "purple")\n    game.text(f"({x}, {y}) をタップしたよ")' },
      { t: "p", h: "練習問題で出てくる言葉：<br>・<code>pass</code>：「何もしない」という命令です。def の中身がまだ空っぽの時に、とりあえず書いておきます。<br>・<code>is None</code>：「None（何もない）かどうか」を調べる書き方です。<code>game.get(x, y) is None</code> は「そのマスはまだぬられていない」という意味です。" },
      { t: "quiz", q: "→ キーを押した時、on_key(key) の key に入るのは？", c: ['"right"', '"→"', '"ArrowRight"'], a: 0, why: 'このサイトのゲーム画面では、→ キーは "right" という文字で届きます。' },
      { t: "try", id: "G5-1", q: '3レーンの道（よこ3 × たて5）で、いちばん下にある赤い車を <b>← → キーで左右に</b>動かせるようにしてください。車は道の外（0より左・2より右）に出ないようにします。', en: "Move the car left and right with the arrow keys, without leaving the road.", starter: 'import game\n\ngame.screen(3, 5)\ncar = 1\ngame.fill(car, 4, "red")\n\ndef on_key(key):\n    global car\n    # ここに書こう\n    \n', tests: [{ after: 'on_key("left")\nassert car == 0, "左を1回押したら、車は1つだけ左へ動くはず"\non_key("right")\nassert car == 1, "右を1回押したら、車は1つだけ右へ動くはず"\nfor _i in range(3):\n    on_key("left")\nassert car == 0, "左を3回押したら、car は 0 で止まってほしいな"\nfor _i in range(5):\n    on_key("right")\nassert car == 2, "右を5回押したら、car は 2 で止まってほしいな"\nassert game.get(2, 4) is not None, "動いた先（y=4）に車をかこう（game.fill）"\nassert game.get(0, 4) is None and game.get(1, 4) is None, "前の場所の車を消そう（game.clear()）"' }], hints: ['if key == "left" and car > 0: の中で car -= 1', "最後に game.clear() してから、game.fill(car, 4, \"red\") でかき直します。"], answer: 'import game\n\ngame.screen(3, 5)\ncar = 1\ngame.fill(car, 4, "red")\n\ndef on_key(key):\n    global car\n    if key == "left" and car > 0:\n        car -= 1\n    if key == "right" and car < 2:\n        car += 1\n    game.clear()\n    game.fill(car, 4, "red")' },
      { t: "try", id: "G5-2", q: "タップしたマスに色をぬり、<b>もう一度タップしたら消える</b>ようにしてください。（game.get と game.erase を使います）", en: "Fill a cell when it is tapped, and erase it when it is tapped again.", starter: 'import game\n\ngame.screen(6, 6)\n\ndef on_click(x, y):\n    # ここに書こう\n    pass\n', tests: [{ after: 'on_click(2, 3)\nassert game.get(2, 3) is not None, "タップしたマスに色をぬろう"\non_click(2, 3)\nassert game.get(2, 3) is None, "もう一度タップしたら消そう（game.erase）"\non_click(0, 0)\non_click(5, 5)\nassert game.get(0, 0) and game.get(5, 5), "ほかのマスもぬれるかな？"' }], hints: ["game.get(x, y) が None なら、まだぬられていないマスです。", "if game.get(x, y) is None: なら fill、else: なら erase"], answer: 'import game\n\ngame.screen(6, 6)\n\ndef on_click(x, y):\n    if game.get(x, y) is None:\n        game.fill(x, y, "orange")\n    else:\n        game.erase(x, y)' },
      { t: "en", list: [["Move the player when an arrow key is pressed.", "矢印キーが押されたら、プレイヤーを動かしなさい。"], ["Handle mouse clicks on the grid.", "マス目のマウスクリックを処理しなさい。"]] },
      { t: "words", list: [["event", "イベント", "起きたこと"], ["key", "キー", ""], ["click / tap", "クリック／タップ", ""], ["press", "押す", ""], ["arrow key", "矢印キー", ""], ["player", "プレイヤー", "操作する人・キャラ"]] },
    ],
  },
  // ───────────────────────── G6
  {
    label: "G6",
    dev: true,
    title: "3レーン・レーシングを作ろう",
    en: "A three-lane racing game",
    goal: "ゲームループ・キー操作・リスト・random を組み合わせて、アクションゲームを完成させる",
    blocks: [
      { t: "p", h: "2つ目のゲームは<b>3レーンのレーシング</b>。上から落ちてくる岩を、← → でよけ続けます。だんだん速くなるので、どこまでスコアをのばせるかな？" },
      { t: "h", h: "部品に分ける" },
      { t: "table", head: ["部品", "使うもの", "習った所"], rows: [["車の場所", "変数 car（0〜2）", "3. 変数"], ["たくさんの岩", "リスト rocks（1つの岩は [x, y]）", "10. リスト"], ["岩を落とす", "update()", "G4"], ["車を動かす", "on_key()", "G5"], ["ランダムに岩を出す", "random.randint", "12. random"], ["ぶつかったか", "関数 check_hit()", "11. 関数"]] },
      { t: "h", h: "完成したゲーム" },
      { t: "code", code: RACING, file: "racing.py", note: "実行したら ← → で岩をよけよう！" },
      { t: "h", h: "update() の中でやっていること" },
      { t: "p", h: "① すべての岩を1マス下へ動かす（<code>rock[1] += 1</code>。rock[1] は岩の y）。画面の下から出た岩は、新しいリストに入れないことで消す<br>② スコアを1ふやし、3回に1回、岩の列を出す<br>③ <code>game.speed()</code> で、10点ごとに少しずつ速くする<br>④ 絵をかいて（draw）、ぶつかったか調べる（check_hit）" },
      { t: "h", h: "かならず通れる道を残す" },
      { t: "p", h: "岩をでたらめに出すと、3つのレーンが全部ふさがって<b>絶対によけられない壁</b>ができてしまうことがあります。それではゲームとして不公平です。" },
      { t: "p", h: "そこで、岩の列を出す時に、まず <code>gap = random.randint(0, 2)</code> で<b>あけておくレーン</b>を1つ決めます。<code>x != gap</code>（gap ではない）のレーンにだけ岩を置くので、どの列にも必ず通り道が1つ残ります。さらに列と列の間を2マスあけて、レーンを移動する時間も作っています。" },
      { t: "point", h: "<code>game.over(メッセージ)</code> を呼ぶと、ゲームオーバーになります。そのあとは update() も on_key() も呼ばれなくなり、画面に<b>「もう一度あそぶ」ボタン</b>が出ます。" },
      { t: "say", h: "draw() で「かく」仕事をまとめたのもポイント。update() でも on_key() でも同じ絵をかくから、関数にしておくと便利なんだ。" },
      { t: "quiz", q: "このゲームで、どの列にも必ず通り道が残るのはどの部分のおかげ？", c: ["rock[1] += 1", "if x != gap", "game.speed(...)"], a: 1, why: "gap に決めたレーンには岩を置かないので、どの列にも通り道が1つ残ります。" },
      { t: "quiz", q: "game.speed(min(2 + score // 10, 10)) で、スコアが35の時は1秒に何回 update() が呼ばれる？", c: ["2回", "5回", "10回"], a: 1, why: "35 // 10 は 3。2 + 3 = 5 で、10 より小さいので5回です。" },
      { t: "try", id: "G6-1", q: "ぶつかったらすぐゲームオーバー、ではなく<b>ライフ制</b>にしよう。変数 <b>life</b> を 3 で始めて、ぶつかったら life を1へらし、<b>岩を全部消して</b>（rocks = []）続ける。life が 0 になったら game.over() にしてください。", en: "Give the player three lives. Lose one life on each crash, and end the game when no lives are left.", starter: RACING, file: "racing.py", tests: [{ after: 'assert "life" in globals(), "変数 life を作ろう（life = 3）"\nassert life == 3, "life は 3 から始めよう"\nrocks = [[car, 9]]\ncheck_hit()\nassert life == 2, "ぶつかったら life を1へらそう（check_hit の中で）"\nassert not game._is_over(), "life が残っている間は、game.over() を呼ばないでね"\ncheck_hit()\nassert life == 2, "ぶつかった岩を消さないと、同じ岩で何回もへってしまうよ（rocks = []）"\nrocks = [[car, 9]]\ncheck_hit()\nassert life == 1 and not game._is_over(), "life が1残っている間は、まだゲームオーバーにしないでね"\nrocks = [[car, 9]]\ncheck_hit()\nassert life == 0 and game._is_over(), "life が 0 になったら game.over() を呼ぼう"' }], hints: ["score = 0 の下に life = 3 を足します。", "check_hit() の最初に global life, rocks と書きます。", "ぶつかったら life -= 1 と rocks = []。そのあと if life == 0: で game.over(...)。最後に return でぬけると安全です。"], answer: RACING.replace("score = 0\n", "score = 0\nlife = 3\n").replace('def check_hit():\n    for rock in rocks:\n        if rock[0] == car and rock[1] == 9:\n            game.over(f"ゲームオーバー！ スコア {score}")', 'def check_hit():\n    global life, rocks\n    for rock in rocks:\n        if rock[0] == car and rock[1] == 9:\n            life -= 1\n            rocks = []\n            if life == 0:\n                game.over(f"ゲームオーバー！ スコア {score}")\n            return').replace('game.text(f"スコア {score}")', 'game.text(f"スコア {score}  ライフ {life}")') },
      { t: "h", h: "コードの量をくらべてみよう" },
      { t: "lines" },
      { t: "p", h: "あなたはもう、40行くらいのゲームを読んで、改造できるようになりました。次は G7 で○×ゲームを画面で遊べるようにしてから、G8・G9 でいよいよ <b>テトリス</b> を作ります。" },
      { t: "try", id: "G6-2", q: "スコアが <b>30以上</b> になったら、岩の色を <b>orange</b> に変えて「危険ゾーン」を表しましょう。draw() を改造してください。", en: "Change the color of the rocks to orange when the score is 30 or more.", starter: RACING, file: "racing.py", tests: [{ after: "rocks = [[0, 3]]\nscore = 5\ndraw()\nassert game.get(0, 3) == \"gray\", \"スコアが30より小さい時は gray のままにしよう\"\nscore = 29\ndraw()\nassert game.get(0, 3) == 'gray', 'スコアが29の時は、まだ gray だよ（30以上から orange）'\nscore = 30\ndraw()\nassert game.get(0, 3) == \"orange\", \"スコアが30以上なら orange にしよう\"" }], hints: ["draw() の中で、岩の色を変数 color に入れておきます。", "if score >= 30: color = \"orange\" / else: color = \"gray\"", "game.fill(rock[0], rock[1], color)"], answer: RACING.replace('    game.clear()\n    for rock in rocks:\n        game.fill(rock[0], rock[1], "gray")', '    game.clear()\n    if score >= 30:\n        color = "orange"\n    else:\n        color = "gray"\n    for rock in rocks:\n        game.fill(rock[0], rock[1], color)') },
      { t: "en", list: [["Avoid the obstacles falling from the top.", "上から落ちてくる障害物をよけなさい。"], ["The game speeds up as your score increases.", "スコアが上がるとゲームが速くなる。"], ["The player has three lives.", "プレイヤーにはライフが3つある。"]] },
      { t: "words", list: [["obstacle", "障害物", ""], ["lane", "レーン・車線", ""], ["collision", "衝突", "ぶつかること"], ["game over", "ゲームオーバー", ""], ["life", "ライフ・残りの命", ""], ["score", "スコア・得点", ""]] },
    ],
  },
  // ───────────────────────── G7
  {
    label: "G7",
    dev: true,
    title: "○×ゲームをタップで遊ぼう",
    en: "Tic-tac-toe on the game screen",
    goal: "G2のルールをそのまま使って、タップで遊べる○×ゲームにする",
    blocks: [
      { t: "p", h: "G2で作った○×ゲームを、ゲーム画面でタップして遊べるようにします。じつは、<b>勝ちの判定 winner() は G2 とまったく同じ</b>。変わるのは「入力」と「表示」の部分だけです。" },
      { t: "table", head: ["", "G2（文字版）", "G7（画面版）"], rows: [["置く場所を聞く", "input() を2回", "on_click(x, y)"], ["盤を見せる", "show() で print", "game.mark() でマスに書く"], ["勝ちの判定", "winner()", "winner()（同じ！）"], ["終わり", "break", "game.over()"]] },
      { t: "code", code: TTT_TAP, file: "tictactoe_tap.py", note: "実行して、マスをタップ（クリック）して遊ぼう。" },
      { t: "point", h: "ゲームの<b>ルール</b>（winner）と<b>見た目</b>（画面に書く部分）を分けて作っておくと、見た目だけ取りかえられます。本物のゲーム作りでも、とても大事な考え方です。" },
      { t: "p", h: "<code>put(x, y)</code> は「マスに置いて、勝ち負けを調べて、番を交代する」関数です。<code>colors = {\"O\": \"cyan\", \"X\": \"pink\"}</code> は辞書で、<code>colors[turn]</code> で今の番の色を取り出しています。" },
      { t: "quiz", q: "G2 から G7 に作りかえる時、変えなくてよかった関数は？", c: ["show()", "winner()", "input() を使う部分"], a: 1, why: "勝ち負けのルールは画面が変わっても同じなので、winner() はそのまま使えます。" },
      { t: "try", id: "G7-1", q: "<b>コンピューター対戦</b>にしよう。あなた（O）が置いたら、コンピューターが<b>空いているマスにランダムに X を置く</b>ようにしてください。ゲームが終わっていたら（<code>game.is_over()</code> が True なら）置きません。", en: "Make the computer play X by choosing a random empty cell after each of your moves.", starter: TTT_TAP, file: "tictactoe_tap.py", tests: [{ after: 'on_click(1, 1)\n_o = sum(r.count("O") for r in board)\n_x = sum(r.count("X") for r in board)\nassert _o == 1 and _x == 1, "O を置いたあと、コンピューターが X を1つ置いてほしいな"\non_click(1, 1)\nassert sum(r.count("X") for r in board) == 1, "置いてあるマスをタップしても、何も起きないようにしよう"\nfor _i in range(4):\n    if game.is_over():\n        break\n    _e = [(x, y) for y in range(3) for x in range(3) if board[y][x] == " "]\n    on_click(*_e[0])\nassert sum(r.count("X") for r in board) <= sum(r.count("O") for r in board), "X が O より多くなっているよ"' }, { after: 'board[:] = [[" ", "X", "O"], ["X", "O", " "], ["X", "O", "X"]]\ncount = 7\non_click(0, 0)\nassert board[1][2] == "X", "空いているマスが1つだけの時は、コンピューターはそこに置くはず（9マス全部を調べているかな？）"' }], hints: ["import random を最初に足します。", "空いているマスを集める：for y in range(3): の中で for x in range(3):、さらに if board[y][x] == \" \": なら empty.append([x, y])", "pos = random.choice(empty) で1つ選んで put(pos[0], pos[1])。on_click の中で、put のあと if not game.is_over(): cpu()"], answer: TTT_TAP.replace("import game\n", "import random\nimport game\n").replace('def on_click(x, y):\n    if board[y][x] == " ":\n        put(x, y)', 'def cpu():\n    empty = []\n    for y in range(3):\n        for x in range(3):\n            if board[y][x] == " ":\n                empty.append([x, y])\n    pos = random.choice(empty)\n    put(pos[0], pos[1])\n\ndef on_click(x, y):\n    if board[y][x] != " ":\n        return\n    put(x, y)\n    if not game.is_over():\n        cpu()') },
      { t: "try", id: "G7-2", q: "マークだけでなく、置いたマスに<b>色もぬろう</b>。O のマスは <b>blue</b>、X のマスは <b>red</b> でぬってください（マークは白で見やすく）。", en: "Fill the cell with blue for O and red for X.", starter: TTT_TAP, file: "tictactoe_tap.py", tests: [{ after: "on_click(0, 0)\nassert game.get(0, 0) == \"blue\", \"O のマスは blue でぬろう\"\non_click(1, 0)\nassert game.get(1, 0) == \"red\", \"X のマスは red でぬろう\"" }], hints: ["辞書 colors の中身を {\"O\": \"blue\", \"X\": \"red\"} に変えます。", "put() の中で、game.mark の前に game.fill(x, y, colors[turn])", "マークは game.mark(x, y, turn, \"white\") にすると見やすいよ"], answer: TTT_TAP.replace('colors = {"O": "cyan", "X": "pink"}', 'colors = {"O": "blue", "X": "red"}').replace('    game.mark(x, y, turn, colors[turn])', '    game.fill(x, y, colors[turn])\n    game.mark(x, y, turn, "white")') },
      { t: "en", list: [["Let the player click on a cell to place a mark.", "プレイヤーがマスをクリックして印を置けるようにしなさい。"], ["The computer chooses a random empty cell.", "コンピューターは空いているマスをランダムに選ぶ。"]] },
      { t: "words", list: [["cell", "マス", ""], ["empty", "空の", ""], ["opponent", "対戦相手", ""], ["separate", "分ける", "ルールと見た目を分ける"], ["reuse", "再利用する", "同じコードをまた使う"]] },
    ],
  },
  // ───────────────────────── G8
  {
    label: "G8",
    dev: true,
    title: "テトリスの部品を作ろう",
    en: "Tetris parts: blocks, rotation and collisions",
    goal: "ブロックの形・回転・当たり判定を、小さな関数として作る",
    blocks: [
      { t: "say", h: "いよいよテトリス！ いきなり全部は作らないよ。まずは部品を1つずつ作って、ためしてから組み立てよう。" },
      { t: "h", h: "部品1：ブロックの形はマスの座標のリスト" },
      { t: "p", h: "テトリスのブロックは、どれも4つのマスでできています。中心のマスを <code>(0, 0)</code> として、残りのマスがどこにあるかを座標で書きます。" },
      { t: "code", code: 'T = [(-1, 0), (0, 0), (1, 0), (0, -1)]\n\nfor cx, cy in T:\n    print("x:", cx, " y:", cy)' },
      { t: "p", h: "<code>(-1, 0)</code> のように ( ) で囲んだものを<b>タプル</b>と言います。リストと似ていますが、中身を変えられない「セット」です。<code>for cx, cy in T:</code> と書くと、タプルの中身を cx と cy に分けて取り出せます。" },
      { t: "h", h: "部品2：回転" },
      { t: "fig", f: "rotate" },
      { t: "p", h: "各マスの座標 <code>(x, y)</code> を <code>(-y, x)</code> に変えると、ブロック全体が<b>90度回ります</b>。下のコードで、↑ キーを押してためしてみましょう。" },
      { t: "code", code: 'import game\n\ngame.screen(5, 5)\nT = [(-1, 0), (0, 0), (1, 0), (0, -1)]\n\ndef rotate(cells):\n    new_cells = []\n    for cx, cy in cells:\n        new_cells.append((-cy, cx))\n    return new_cells\n\ndef draw():\n    game.clear()\n    for cx, cy in T:\n        game.fill(2 + cx, 2 + cy, "purple")\n    game.text("↑ で回転")\n\ndef on_key(key):\n    global T\n    if key == "up":\n        T = rotate(T)\n    draw()\n\ndraw()', file: "rotate.py" },
      { t: "h", h: "部品3：当たり判定" },
      { t: "p", h: "ブロックを動かしたり回したりする前に、<b>「そこに置けるか」</b>を調べます。置けないのは次の3つの時です。<br>① 左右の壁からはみ出す（x が 0 より小さい、または 幅 以上）<br>② 床より下に出る（y が 高さ 以上）<br>③ 盤面に、もう固まったブロックがある" },
      { t: "code", code: 'W = 10\nH = 20\nfield = []\nfor y in range(H):\n    field.append([None] * W)\nfield[19][4] = "gray"   # 下に固まったブロックが1つ\n\ndef can_put(cells, bx, by):\n    for cx, cy in cells:\n        x = bx + cx\n        y = by + cy\n        if x < 0 or x >= W or y >= H:\n            return False\n        if y >= 0 and field[y][x] is not None:\n            return False\n    return True\n\nT = [(-1, 0), (0, 0), (1, 0), (0, -1)]\nprint(can_put(T, 4, 5))    # まん中の上のほう\nprint(can_put(T, 0, 5))    # 左の壁からはみ出す\nprint(can_put(T, 4, 19))   # 固まったブロックと重なる', file: "can_put.py" },
      { t: "point", h: "ブロックの場所は「中心の座標 (bx, by)」＋「各マスのずれ (cx, cy)」で計算します。<code>x = bx + cx</code>、<code>y = by + cy</code> がそのマスの本当の場所です。" },
      { t: "quiz", q: "(x, y) を (-y, x) に変えると、(2, 0) のマスはどこへ行く？", c: ["(0, 2)", "(-2, 0)", "(0, -2)"], a: 0, why: "x=2、y=0 なので (-0, 2) = (0, 2) です。" },
      { t: "try", id: "G8-1", q: "can_put() が、まだ<b>左右の壁</b>しか調べていません。<b>床</b>（y が H 以上）と、<b>固まったブロック</b>（field[y][x] が None ではない）も調べるようにしてください。", en: "Complete can_put so that it also checks the floor and the blocks already on the field.", starter: 'W = 10\nH = 20\nfield = []\nfor y in range(H):\n    field.append([None] * W)\n\ndef can_put(cells, bx, by):\n    for cx, cy in cells:\n        x = bx + cx\n        y = by + cy\n        if x < 0 or x >= W:\n            return False\n        # ここに床と、固まったブロックのチェックを足そう\n\n    return True\n', tests: [{ after: '_T = [(-1, 0), (0, 0), (1, 0), (0, -1)]\nassert can_put(_T, 4, 5) == True, "何もない所には置けるはず"\nassert can_put(_T, 0, 5) == False, "左の壁からはみ出す時は False"\nassert can_put(_T, 4, 20) == False, "床より下（y が H 以上）は False にしよう"\nassert can_put(_T, 1, 5) and can_put(_T, 8, 5) and can_put(_T, 4, 19)\nassert can_put(_T, 9, 5) == False\nfield[10][4] = "gray"\nassert can_put(_T, 4, 10) == False, "固まったブロックと重なる時は False にしよう"\nassert can_put(_T, 4, 12) == True, "重ならない時は True"\nassert can_put(_T, 4, 0) == True, "画面の上に少しはみ出す（y が 0 より小さい）のはOKにしよう"\nfield[0][3] = 1\nassert can_put([(0, 0), (1, 0)], 2, 0) == False and can_put([(0, 0), (1, 0)], 4, 0) == True' }], hints: ["床のチェック：if y >= H: return False", "ブロックのチェック：if y >= 0 and field[y][x] is not None: return False", "y >= 0 を先に調べるのは、field[-1] だといちばん下の行を見てしまうからです。"], answer: 'W = 10\nH = 20\nfield = []\nfor y in range(H):\n    field.append([None] * W)\n\ndef can_put(cells, bx, by):\n    for cx, cy in cells:\n        x = bx + cx\n        y = by + cy\n        if x < 0 or x >= W:\n            return False\n        if y >= H:\n            return False\n        if y >= 0 and field[y][x] is not None:\n            return False\n    return True\n' },
      { t: "try", id: "G8-2", q: "回転の関数 <b>rotate(cells)</b> を自分で書いてください。各マスの (x, y) を (-y, x) にした新しいリストを返します。", en: "Write a function that rotates a block by 90 degrees.", starter: 'def rotate(cells):\n    new_cells = []\n    # ここに書こう\n    return new_cells\n\nprint(rotate([(-1, 0), (0, 0), (1, 0), (0, -1)]))', tests: [{ after: 'assert rotate([(2, 0)]) == [(0, 2)], "(2, 0) を回すと (0, 2) になるはず"\n_T = [(-1, 0), (0, 0), (1, 0), (0, -1)]\nassert rotate(_T) == [(0, -1), (0, 0), (0, 1), (1, 0)], "T の形がうまく回っていないみたい"\nassert rotate(rotate(rotate(rotate(_T)))) == _T, "4回まわすと元にもどるはず"' }], hints: ["for cx, cy in cells: の中で new_cells.append(...) をします。", "new_cells.append((-cy, cx)) ※かっこが2重になるのに注意"], answer: 'def rotate(cells):\n    new_cells = []\n    for cx, cy in cells:\n        new_cells.append((-cy, cx))\n    return new_cells\n\nprint(rotate([(-1, 0), (0, 0), (1, 0), (0, -1)]))' },
      { t: "en", list: [["Check whether the block can be placed at the new position.", "ブロックを新しい位置に置けるか調べなさい。"], ["Rotate the block 90 degrees clockwise.", "ブロックを時計回りに90度回転させなさい。"]] },
      { t: "words", list: [["tuple", "タプル", "( ) で囲んだ、変えられないセット"], ["rotate", "回転する", ""], ["collision", "衝突・当たり判定", ""], ["wall / floor", "壁／床", ""], ["clockwise", "時計回り", ""], ["position", "位置", ""]] },
    ],
  },
  // ───────────────────────── G9
  {
    label: "G9",
    dev: true,
    title: "テトリスを完成させよう",
    en: "Finishing Tetris",
    goal: "部品を組み立てて、落下・固定・ライン消去・ゲームオーバーのあるテトリスを完成させる",
    blocks: [
      { t: "p", h: "G8 の部品（形・回転・当たり判定）に、「落ちる」「固まる」「そろったら消える」を足して組み立てます。" },
      { t: "table", head: ["部品", "関数", "やること"], rows: [["新しいブロック", "new_block()", "7種類からランダムに1つ選ぶ"], ["置けるか", "can_put()", "G8 で作った当たり判定"], ["回転", "rotate()", "G8 で作った (-y, x)"], ["動かす", "move(dx, dy)", "置ければ動かして True を返す"], ["固める・消す", "fix_block()", "盤面に固め、そろった行を消す"], ["かく", "draw()", "盤面と落ちているブロックをかく"]] },
      { t: "h", h: "完成したテトリス" },
      { t: "code", code: TETRIS, file: "tetris.py", note: "← → で移動、↑ で回転、↓ で速く落とす。" },
      { t: "h", h: "落ちているブロックは辞書で覚える" },
      { t: "p", h: "<code>block = {\"cells\": ..., \"color\": ..., \"x\": 4, \"y\": 1}</code> のように、ブロックの形・色・場所を1つの辞書にまとめています。<code>block[\"x\"] += 1</code> で右へ動きます。中身を変えるだけなら global はいりません（<code>block = new_block()</code> のように丸ごと入れかえる時だけ必要）。" },
      { t: "h", h: "落ちて、固まって、次のブロックへ" },
      { t: "p", h: "update() は毎回 <code>move(0, 1)</code> で1マス下へ動かそうとします。下に置けなくて <code>False</code> が返ってきたら、床かブロックについたということ。<code>fix_block()</code> で盤面 field に色を書きこんで固め、次のブロックを出します。新しいブロックが最初から置けなければ、ゲームオーバーです。" },
      { t: "h", h: "そろった行を消す" },
      { t: "fig", f: "lineclear" },
      { t: "p", h: "<code>None not in field[y]</code> は「その行に空きが1つもない」という意味です。そろった行は <code>field.pop(y)</code> で取り出して捨て、<code>field.insert(0, [None] * W)</code> でいちばん上に空の行を足します。すると、上の行が全部1段ずつ下がります。" },
      { t: "p", h: "得点の <code>[0, 100, 300, 500, 800][lines]</code> は、リストを作ってすぐに番号で取り出しています。消した行が1行なら [1] の 100 点、4行同時なら [4] の 800 点です。" },
      { t: "say", h: "参考にしたTkinterの記事は約300行。このテトリスは回転つきで約80行。画面やキー入力を game 道具箱がやってくれるから、テトリスのルールだけに集中できるんだ。" },
      { t: "quiz", q: "update() で move(0, 1) が False を返したのは、どんな時？", c: ["ブロックが右の壁についた時", "ブロックがこれ以上下に動けない時", "ゲームオーバーの時"], a: 1, why: "下に1マス動かそうとして置けなかった = 床か、固まったブロックについた、ということです。" },
      { t: "try", id: "G9-1", q: "<b>スペースキーで一気に下まで落とす</b>（ハードドロップ）機能を足してください。落としたら、すぐに固めて次のブロックにします。", en: "Add a hard drop: pressing space drops the block straight to the bottom.", starter: TETRIS, file: "tetris.py", tests: [{ after: 'for _y in range(H):\n    for _x in range(W):\n        field[_y][_x] = None\nblock = {"cells": [(-1, 0), (0, 0), (1, 0), (2, 0)], "color": "cyan", "x": 4, "y": 1}\non_key("space")\nassert field[19][3:7] == ["cyan"] * 4, "スペースで、いちばん下まで落ちて固まってほしいな"\nassert block["color"] != "cyan" or block["y"] == 1, "固めたあと、次のブロックが出てくるようにしよう（fix_block）"' }], hints: ['on_key に if key == "space": を足します。', "move(0, 1) は動けた時に True を返すので、while move(0, 1): と書くと、動けなくなるまで落とせます。中身は pass。", "ループのあとに fix_block()。pass は「何もしない」という意味（G5）です。"], answer: TETRIS.replace('    if key == "down":\n        move(0, 1)\n', '    if key == "down":\n        move(0, 1)\n    if key == "space":\n        while move(0, 1):\n            pass\n        fix_block()\n') },
      { t: "h", h: "もっと改造するなら" },
      { t: "p", h: "・消した行の数を数えて表示する<br>・次に出てくるブロックを、画面のはしに表示する（画面を少し広くする）<br>・スコアの計算を変える（4行同時に消したら大ボーナス！）<br>・ブロックの色や形を、自分で考えたものに変える" },
      { t: "try", id: "G9-2", q: "これまでに<b>消した行の合計</b>を数える変数 <b>total_lines</b> を作り、画面のメッセージに「<b>スコア 300  ライン 2</b>」のように表示してください。", en: "Count the total number of cleared lines and show it on the screen.", starter: TETRIS, file: "tetris.py", tests: [{ after: "assert \"total_lines\" in globals(), \"変数 total_lines を作ろう（total_lines = 0）\"\nfor _y in range(H):\n    for _x in range(W):\n        field[_y][_x] = None\nfor _x in range(W):\n    if _x not in (3, 4, 5, 6):\n        field[19][_x] = \"gray\"\n_before = total_lines\nblock = {\"cells\": [(-1, 0), (0, 0), (1, 0), (2, 0)], \"color\": \"cyan\", \"x\": 4, \"y\": 19}\nfix_block()\nassert total_lines == _before + 1, \"1行消したら total_lines を1ふやそう（fix_block の中で）\"" }], hints: ["score = 0 の下に total_lines = 0 を足します。", "fix_block() の global に total_lines を足して、lines を数えたあとに total_lines += lines", "draw() の game.text を f\"スコア {score}  ライン {total_lines}\" に"], answer: TETRIS.replace("score = 0\ndraw()", "score = 0\ntotal_lines = 0\ndraw()").replace("    global block, score\n", "    global block, score, total_lines\n").replace("    score += [0, 100, 300, 500, 800][lines]\n", "    score += [0, 100, 300, 500, 800][lines]\n    total_lines += lines\n").replace('game.text(f"スコア {score}")', 'game.text(f"スコア {score}  ライン {total_lines}")') },
      { t: "en", list: [["Remove a row when it is completely filled.", "行が完全にうまったら、その行を消しなさい。"], ["The game is over when a new block cannot be placed.", "新しいブロックが置けなくなったらゲームオーバー。"], ["Press space to drop the block instantly.", "スペースを押すとブロックが一瞬で落ちる。"]] },
      { t: "words", list: [["fall / drop", "落ちる／落とす", ""], ["fix / lock", "固定する", ""], ["clear a line", "ラインを消す", ""], ["field", "フィールド・盤面", ""], ["hard drop", "ハードドロップ", "一気に落とすこと"], ["next block", "次のブロック", ""]] },
    ],
  },
  // ───────────────────────── G10
  {
    label: "G10",
    dev: true,
    title: "おまけ：クラスで整理しよう",
    en: "Bonus: organizing code with classes",
    goal: "クラスの考え方を知り、大きなプログラムを読む準備をする",
    blocks: [
      { t: "p", h: "プログラムが大きくなると、データと関数がたくさんになって、どれがどれの仲間かわかりにくくなります。そこで使うのが<b>クラス（class）</b>です。クラスは、<b>データと、それを使う関数をひとまとめにした「設計図」</b>です。" },
      { t: "code", code: CLASS_DEMO, file: "block_class.py" },
      { t: "table", head: ["辞書で書くと（G9）", "クラスで書くと"], rows: [['block["x"]', "block.x"], ["rotate(block[\"cells\"])", "block.rotate()"], ["new_block()", "Block(形, 色)"]] },
      { t: "p", h: "・<code>class Block:</code> で設計図を作り、<code>Block(...)</code> で本物（<b>インスタンス</b>）を作ります。同じ設計図から、いくつでも作れます。<br>・<code>__init__</code> は、作った時に最初に1回だけ呼ばれる関数です。<br>・クラスの中の関数を<b>メソッド</b>と言います。最初の引数 <code>self</code> は「自分自身」という意味で、<code>self.x</code> は「自分の x」です。" },
      { t: "h", h: "参考記事のテトリスを読んでみよう" },
      { t: "p", h: "Tkinter で作るテトリスの記事では、プログラムを7つのクラスに分けています。このサイトのテトリスと比べると、こうなります。" },
      { t: "table", head: ["記事のクラス", "役割", "このサイトでは"], rows: [["TetrisSquare", "1つのマス", "(x, y) のタプル"], ["TetrisBlock", "落ちてくるブロック", "辞書 block"], ["TetrisField", "盤面・ライン消去", "field と fix_block()"], ["TetrisCanvas", "画面にかく", "draw() と game 道具箱"], ["TetrisGame", "ゲーム全体の流れ", "update() と move()"], ["EventHandller", "キーやタイマー", "on_key() と game.speed()"], ["Application", "ウィンドウを作る", "game.screen()"]] },
      { t: "say", h: "やっていることは、ほとんど同じなんだ。記事はウィンドウやタイマーも自分で作っているから長いけど、ここまで来たキミなら、どこで何をしているか読めるはず！" },
      { t: "quiz", q: "クラスの中の関数で、self.x と書いた時の意味は？", c: ["クラスの外の変数 x", "そのインスタンス自身が持っている x", "x という名前の関数"], a: 1, why: "self は「自分自身」。self.x はそのインスタンスが持っている x です。" },
      { t: "try", id: "G10-1", q: "Block クラスに、ブロックを動かすメソッド <b>move(dx, dy)</b> を足してください。self.x に dx、self.y に dy をたします。", en: "Add a method called move that changes the position of the block.", starter: CLASS_DEMO, file: "block_class.py", tests: [{ after: '_b = Block([(0, 0)], "red")\n_b.move(2, 3)\nassert _b.x == 6 and _b.y == 4, "move(2, 3) で x が 2、y が 3 ふえてほしいな"\n_b.move(-1, 0)\nassert _b.x == 5, "マイナスの数でも動けるかな？"' }], hints: ["class Block: の中に、ほかのメソッドと同じ字下げで def move(self, dx, dy): を書きます。", "中身は self.x += dx と self.y += dy"], answer: CLASS_DEMO.replace("    def positions(self):", "    def move(self, dx, dy):\n        self.x += dx\n        self.y += dy\n\n    def positions(self):") },
      { t: "h", h: "ゲームを作ろう編 卒業！" },
      { t: "p", h: "○×ゲーム、レーシング、テトリス。3つのゲームを自分の手で作りました。2次元リスト、ゲームループ、イベント、当たり判定、そしてクラス。どれも、プロのゲーム作りで毎日使われている考え方です。<a href='#play'>自由に書く</a>のページで、オリジナルのゲームを作ってみよう！" },
      { t: "try", id: "G10-2", q: "Block クラスに、ブロックの<b>いちばん下のマスの y</b> を返すメソッド <b>bottom()</b> を足してください。positions() を使うとかんたんです。", en: "Add a method that returns the y position of the lowest cell of the block.", starter: CLASS_DEMO, file: "block_class.py", tests: [{ after: "_b = Block([(0, 0), (0, 1)], \"red\")\nassert _b.bottom() == 2, \"y=1 から下に2マスなので、いちばん下は y=2 のはず\"\n_t = Block([(-1, 0), (0, 0), (1, 0), (0, -1)], \"purple\")\nassert _t.bottom() == 1, \"T の形（中心が y=1）のいちばん下は y=1 のはず\"" }], hints: ["def bottom(self): を class の中に、ほかのメソッドと同じ字下げで書きます。", "self.positions() で (x, y) のリストがもらえます。", "ys = [] に y を集めて return max(ys)"], answer: CLASS_DEMO.replace("\nt = Block(", "\n    def bottom(self):\n        ys = []\n        for x, y in self.positions():\n            ys.append(y)\n        return max(ys)\n\nt = Block(") },
      { t: "en", list: [["Define a class called Block.", "Block というクラスを定義しなさい。"], ["Create an instance of the class.", "そのクラスのインスタンスを作りなさい。"], ["Add a method to the class.", "クラスにメソッドを追加しなさい。"]] },
      { t: "words", list: [["class", "クラス", "設計図"], ["instance / object", "インスタンス／オブジェクト", "設計図から作った本物"], ["method", "メソッド", "クラスの中の関数"], ["self", "自分自身", ""], ["attribute", "属性", "self.x のような、持っているデータ"]] },
    ],
  },
];

// これから作るレッスン（ホームに「準備中」として表示）
export const GAME_SOON = [];

// 行数くらべ（G6 で表示）
export const LINE_COMPARE = [
  { name: "じゃんけん（卒業制作）", n: 11 },
  { name: "○×ゲーム（G2）", n: 0, code: TTT },
  { name: "レーシング（G6）", n: 0, code: RACING },
  { name: "テトリス（G9）", n: 0, code: TETRIS },
  { name: "参考記事のテトリス", n: 300, goal: true },
].map((r) => ({ ...r, n: r.code ? r.code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length : r.n }));
