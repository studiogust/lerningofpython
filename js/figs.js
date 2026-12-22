// 図解（すべて手書きのSVG）
// 色はCSSのクラスで指定：bx=箱, k=線, t=文字, b=青, y=黄, r=赤, g=緑, w=白文字, m=等幅

export const mascot = (size = 56) => `
<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <path d="M8 56 C4 44 22 46 30 40 C38 34 30 28 26 24" stroke="#2fa35a" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M8 56 C4 44 22 46 30 40" stroke="#ffd43b" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>
  <ellipse cx="32" cy="18" rx="17" ry="14" fill="#3cbf6b"/>
  <circle cx="25" cy="16" r="5" fill="#fff"/><circle cx="39" cy="16" r="5" fill="#fff"/>
  <circle cx="26" cy="17" r="2.6" fill="#1b2440"/><circle cx="40" cy="17" r="2.6" fill="#1b2440"/>
  <circle cx="27" cy="16" r="0.9" fill="#fff"/><circle cx="41" cy="16" r="0.9" fill="#fff"/>
  <path d="M26 25 Q32 30 38 25" stroke="#1b2440" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M32 29 L32 34 M32 34 L29 37 M32 34 L35 37" stroke="#ff6b5b" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="19" cy="22" r="2.5" fill="#ff9d8f" opacity=".7"/><circle cx="45" cy="22" r="2.5" fill="#ff9d8f" opacity=".7"/>
</svg>`;

// 開発者モードに進化したニョロ（ゴーグルとヘッドセット）
export const mascotDev = (size = 56) => `
<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <path d="M8 56 C4 44 22 46 30 40 C38 34 30 28 26 24" stroke="#2fa35a" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M8 56 C4 44 22 46 30 40" stroke="#ffd43b" stroke-width="3" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>
  <ellipse cx="32" cy="20" rx="17" ry="14" fill="#3cbf6b"/>
  <path d="M15 16 Q32 -2 49 16" stroke="#26324f" stroke-width="3.5" fill="none"/>
  <rect x="11" y="15" width="7" height="11" rx="3" fill="#ff6b5b"/><rect x="46" y="15" width="7" height="11" rx="3" fill="#ff6b5b"/>
  <path d="M14 25 Q16 33 24 33" stroke="#26324f" stroke-width="2" fill="none"/><circle cx="25" cy="33" r="2" fill="#26324f"/>
  <rect x="19" y="13" width="26" height="11" rx="5.5" fill="#26324f"/>
  <circle cx="26" cy="18.5" r="4" fill="#7fd4ff"/><circle cx="38" cy="18.5" r="4" fill="#7fd4ff"/>
  <circle cx="27.2" cy="17.4" r="1.3" fill="#fff"/><circle cx="39.2" cy="17.4" r="1.3" fill="#fff"/>
  <path d="M27 28 Q33 32 39 27" stroke="#1b2440" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M32 31 L32 36 M32 36 L29 39 M32 36 L35 39" stroke="#ff6b5b" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>`;

const arrow = (x1, y1, x2, y2, cls = "k") => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 9;
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="2.5"/><path class="${cls}f" d="M${x2} ${y2} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Z"/>`;
};
const svg = (w, h, body, label) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const box = (x, y, w, h, cls = "bx", r = 10) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const txt = (x, y, s, size = 18, cls = "t", anchor = "middle", weight = 500) =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>`;
const diamond = (cx, cy, w, h, cls = "y") => `<path class="${cls}" d="M${cx} ${cy - h / 2} L${cx + w / 2} ${cy} L${cx} ${cy + h / 2} L${cx - w / 2} ${cy} Z"/>`;

export const FIGS = {
  idxmap: () =>
    svg(640, 236, `
      ${txt(96, 52, "疑似コード", 15, "t", "middle", 700)}${txt(96, 72, "1から", 14, "r", "middle", 700)}
      ${txt(96, 186, "Python", 15, "t", "middle", 700)}${txt(96, 206, "0から", 14, "b2", "middle", 700)}
      ${["Ana", "Ben", "Mia"].map((n, i) => {
        const x = 180 + i * 150;
        return `${txt(x + 60, 60, `Names[${i + 1}]`, 17, "t m", "middle", 700)}${arrow(x + 60, 68, x + 60, 90, "k")}
          ${box(x, 94, 120, 56, "b", 8)}<rect class="bx" x="${x + 10}" y="102" width="100" height="40" rx="6"/>${txt(x + 60, 129, n, 20, "t", "middle", 700)}
          ${arrow(x + 60, 176, x + 60, 154, "k")}${txt(x + 60, 196, `names[${i}]`, 17, "t m", "middle", 700)}`;
      }).join("")}
      ${txt(390, 26, "同じ箱を、ちがう番号で呼んでいる", 16, "t", "middle", 700)}
      ${txt(390, 226, "Python の番号 ＝ 疑似コードの番号 − 1", 15, "t", "middle", 700)}
    `, "疑似コードの配列は1番から、Pythonのリストは0番から。同じ箱を指している"),

  rotate: () => {
    const cell = (ox, oy, pts, cls, c = 30) => pts.map(([x, y]) => `<rect class="${cls}" x="${ox + x * c}" y="${oy + y * c}" width="${c - 3}" height="${c - 3}" rx="5"/>`).join("") +
      `<circle class="r" cx="${ox + 13}" cy="${oy + 13}" r="5"/>`;
    const T = [[-1, 0], [0, 0], [1, 0], [0, -1]];
    const R = T.map(([x, y]) => [-y, x]);
    return svg(640, 250, `
      ${cell(110, 110, T, "b")}
      ${txt(125, 200, "(-1,0) (0,0) (1,0) (0,-1)", 14, "t m")}
      ${arrow(220, 115, 300, 115)}${txt(260, 100, "回転", 15, "t", "middle", 700)}
      ${cell(410, 110, R, "g")}
      ${txt(425, 200, "(0,-1) (0,0) (0,1) (1,0)", 14, "t m")}
      ${box(150, 214, 340, 32, "code", 8)}${txt(320, 236, "(x, y) → (-y, x)", 17, "w m")}
      ${txt(560, 112, "赤い点 = (0, 0)", 14, "r", "middle", 700)}${txt(560, 136, "ここを中心に回る", 14)}
      ${txt(125, 40, "回す前", 16, "t", "middle", 700)}${txt(425, 40, "右に90度回した後", 16, "t", "middle", 700)}
    `, "ブロックの回転。各マスの座標 x,y を -y,x に変えると90度回る");
  },

  lineclear: () =>
    svg(640, 240, `
      ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => { const full = r === 2; const on = full || (r === 3 && c !== 2) || (r === 1 && c === 1); return `<rect class="${on ? (full ? "y" : "b") : "bx"}" x="${40 + c * 30}" y="${40 + r * 30}" width="27" height="27" rx="4"/>`; }).join("")).join("")}
      ${txt(255, 125, "← そろった！", 15, "r", "start", 700)}
      ${arrow(350, 100, 410, 100)}
      ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => { const on = (r === 3 && c !== 2) || (r === 2 && c === 1); return `<rect class="${on ? "b" : "bx"}" x="${430 + c * 30}" y="${40 + r * 30}" width="27" height="27" rx="4"/>`; }).join("")).join("")}
      ${txt(130, 185, "field.pop(y) で消して", 15, "t m")}
      ${txt(520, 185, "field.insert(0, 空の行)", 15, "t m")}
      ${txt(320, 222, "上の行が1段ずつ下がる", 16, "t", "middle", 700)}
    `, "そろった行を消し、いちばん上に空の行を足すと、上の行が1段下がる"),

  grid: () =>
    svg(640, 292, `
      ${txt(150, 26, "board[y][x]", 20, "t m", "middle", 700)}
      ${[0, 1, 2].map((x) => txt(110 + x * 70, 58, "x=" + x, 15, "b2 m", "middle", 700)).join("")}
      ${[0, 1, 2].map((y) => txt(48, 108 + y * 70, "y=" + y, 15, "r m", "middle", 700)).join("")}
      ${[0, 1, 2].map((y) => [0, 1, 2].map((x) => box(76 + x * 70, 72 + y * 70, 66, 66, x === 2 && y === 0 ? "y" : "bx", 8)).join("")).join("")}
      ${txt(250, 117, "X", 30, "t", "middle", 800)}${txt(110, 117, "O", 30, "t", "middle", 800)}${txt(110, 257, "X", 30, "t", "middle", 800)}
      ${txt(180, 187, "O", 30, "t", "middle", 800)}
      ${txt(470, 90, "board[0][2] は", 17, "t m", "middle", 700)}
      ${txt(470, 116, "上から0行目、左から2列目", 15)}
      ${txt(470, 162, "board[1][1] は", 17, "t m", "middle", 700)}
      ${txt(470, 188, "まん中", 15)}
      ${txt(470, 240, "y（たて）が先、x（よこ）が後！", 16, "r", "middle", 700)}
    `, "2次元リストはマス目。board[y][x]で、yが行、xが列"),

  screenxy: () =>
    svg(640, 260, `
      ${arrow(60, 30, 340, 30, "k")}${txt(352, 36, "x", 20, "t m", "start", 700)}
      ${arrow(40, 50, 40, 236, "k")}${txt(40, 256, "y", 20, "t m", "middle", 700)}
      ${[0, 1, 2, 3, 4].map((y) => [0, 1, 2, 3, 4].map((x) => box(60 + x * 54, 46 + y * 40, 50, 36, x === 3 && y === 1 ? "r" : x === 0 && y === 0 ? "y" : "bx", 6)).join("")).join("")}
      ${txt(85, 70, "0,0", 13, "t m")}${txt(247, 110, "3,1", 13, "w m")}
      ${txt(490, 80, "左上が (0, 0)", 17, "t", "middle", 700)}
      ${txt(490, 120, "y は下にいくほど大きい", 16, "r", "middle", 700)}
      ${box(380, 150, 230, 46, "code", 8)}${txt(495, 179, 'game.fill(3, 1, "red")', 15, "w m")}
      ${txt(490, 225, "よこ3、たて1 のマスが赤になる", 14)}
    `, "ゲーム画面の座標。左上が0,0で、yは下向き"),

  gameloop: () =>
    svg(640, 260, `
      <circle cx="220" cy="130" r="92" fill="none" class="k" stroke-width="3" stroke-dasharray="8 6"/>
      ${box(140, 18, 160, 54, "g")}${txt(220, 52, "update()", 19, "w m", "middle", 700)}
      ${box(270, 160, 170, 54, "b")}${txt(355, 194, "画面が変わる", 17, "w", "middle", 700)}
      ${box(10, 160, 160, 54, "bx")}${txt(90, 194, "少し待つ", 17)}
      ${txt(220, 136, "くり返し", 18, "t", "middle", 700)}
      ${txt(530, 90, "game.speed(5) なら", 16, "t m", "middle", 700)}
      ${txt(530, 118, "1秒に5回", 16, "r", "middle", 700)}
      ${txt(530, 146, "update() が呼ばれる", 16)}
      ${txt(530, 200, "パラパラまんがと同じ！", 16, "t", "middle", 700)}
    `, "ゲームループ。update関数が自動でくり返し呼ばれて画面が変わる"),

  events: () =>
    svg(640, 230, `
      ${box(20, 40, 150, 70, "bx")}${txt(95, 82, "← キー", 20, "t", "middle", 700)}
      ${box(20, 130, 150, 70, "bx")}${txt(95, 172, "マスをタップ", 18, "t", "middle", 700)}
      ${arrow(176, 75, 250, 75)}${arrow(176, 165, 250, 165)}
      ${box(256, 44, 210, 62, "code", 10)}${txt(361, 82, 'on_key("left")', 17, "w m")}
      ${box(256, 134, 210, 62, "code", 10)}${txt(361, 172, "on_click(x, y)", 17, "w m")}
      ${txt(560, 92, "何か起きた時に", 15)}${txt(560, 118, "自動で呼ばれる", 15, "r", "middle", 700)}
      ${txt(560, 170, "＝ イベント", 17, "t", "middle", 700)}
    `, "キーを押すとon_key、タップするとon_clickが自動で呼ばれる"),

  recipe: () =>
    svg(640, 250, `
      ${txt(150, 26, "料理のレシピ", 17, "t", "middle", 700)}
      ${[["1", "お湯をわかす"], ["2", "めんを入れる"], ["3", "3分まつ"]].map(([n, s], i) => `
        ${box(40, 42 + i * 68, 220, 48)}
        <circle class="y" cx="66" cy="${66 + i * 68}" r="15"/>${txt(66, 72 + i * 68, n, 17, "t", "middle", 700)}
        ${txt(170, 72 + i * 68, s, 18)}
        ${i < 2 ? arrow(150, 91 + i * 68, 150, 108 + i * 68) : ""}`).join("")}
      ${txt(490, 26, "プログラム", 17, "t", "middle", 700)}
      ${box(370, 42, 240, 184, "code", 12)}
      ${["print(\"A\")", "print(\"B\")", "print(\"C\")"].map((s, i) => txt(396, 82 + i * 58, s, 19, "w m", "start")).join("")}
      ${arrow(596, 60, 596, 214, "yl")}
      ${txt(315, 140, "同じ！", 18, "r", "middle", 700)}
      ${txt(490, 246, "上から順番に1行ずつ実行される", 15)}
    `, "レシピもプログラムも上から順番に進む"),

  print: () =>
    svg(640, 170, `
      ${box(20, 40, 270, 80, "code", 12)}
      ${txt(155, 88, 'print("こんにちは")', 20, "w m")}
      ${arrow(300, 80, 360, 80)}
      ${txt(330, 64, "実行", 15)}
      ${box(370, 22, 250, 120, "bx", 12)}
      <rect class="b" x="370" y="22" width="250" height="26" rx="12"/><rect class="b" x="370" y="36" width="250" height="12"/>
      <circle cx="388" cy="35" r="5" fill="#ff6b5b"/><circle cx="404" cy="35" r="5" fill="#ffd43b"/><circle cx="420" cy="35" r="5" fill="#3cbf6b"/>
      ${txt(495, 100, "こんにちは", 24, "t", "middle", 700)}
      ${txt(155, 150, "\" \" の中の文字が", 15)}${txt(495, 166, "そのまま画面に出る", 15)}
    `, "printの中の文字が画面に表示される"),

  zenkaku: () =>
    svg(640, 200, `
      ${box(20, 20, 290, 160, "bx", 12)}
      <circle class="g" cx="52" cy="52" r="18"/>${txt(52, 59, "○", 18, "w", "middle", 700)}
      ${txt(82, 58, "半角（はんかく）", 18, "t", "start", 700)}
      ${txt(165, 118, 'print("Hi")', 26, "t m")}
      ${txt(165, 160, "( \" ) が細い", 15)}
      ${box(330, 20, 290, 160, "bx", 12)}
      <circle class="r" cx="362" cy="52" r="18"/>${txt(362, 59, "×", 18, "w", "middle", 700)}
      ${txt(392, 58, "全角（ぜんかく）", 18, "t", "start", 700)}
      ${txt(475, 118, "ｐｒｉｎｔ（”Hi”）", 24, "r")}
      ${txt(475, 160, "日本語入力のままだとこうなる", 15)}
    `, "コードは半角で書く。全角はエラーになる"),

  variable: () =>
    svg(640, 230, `
      ${box(20, 70, 280, 64, "code", 12)}
      ${txt(160, 110, 'name = "タロウ"', 22, "w m")}
      <path class="k" d="M240 140 C230 190 120 190 100 145" fill="none" stroke-width="2.5" stroke-dasharray="6 5"/>
      <path class="kf" d="M100 145 L95 158 L108 154 Z"/>
      ${txt(160, 210, "右の値を、左の名前の箱に入れる", 15)}
      <path class="y" d="M380 90 L460 60 L600 60 L520 90 Z"/>
      ${box(380, 90, 140, 110, "b", 4)}
      <path class="bd" d="M520 90 L600 60 L600 170 L520 200 Z"/>
      <rect class="bx" x="396" y="104" width="108" height="34" rx="6"/>
      ${txt(450, 128, "name", 20, "t m", "middle", 700)}
      ${txt(450, 178, "タロウ", 22, "w", "middle", 700)}
      ${txt(490, 40, "変数 = 名前のついた箱", 17, "t", "middle", 700)}
    `, "変数は名前のついた箱"),

  strnum: () =>
    svg(640, 200, `
      ${txt(160, 30, "文字（str）どうしの +", 17, "t", "middle", 700)}
      ${box(30, 50, 70, 60, "y")}${txt(65, 89, '"3"', 22, "t m")}
      ${txt(120, 90, "+", 26)}
      ${box(140, 50, 70, 60, "y")}${txt(175, 89, '"4"', 22, "t m")}
      ${txt(232, 90, "→", 24)}
      ${box(252, 50, 70, 60, "y")}${txt(287, 89, '"34"', 22, "t m")}
      ${txt(176, 145, "くっつくだけ", 17, "r", "middle", 700)}
      ${txt(480, 30, "数字（int）どうしの +", 17, "t", "middle", 700)}
      ${box(360, 50, 70, 60, "b")}${txt(395, 89, "3", 24, "w m")}
      ${txt(450, 90, "+", 26)}
      ${box(470, 50, 70, 60, "b")}${txt(505, 89, "4", 24, "w m")}
      ${txt(560, 90, "→", 24)}
      ${box(575, 50, 55, 60, "b")}${txt(602, 89, "7", 24, "w m")}
      ${txt(495, 145, "計算される", 17, "b2", "middle", 700)}
      ${txt(320, 188, '" " があるかないかで、まったく別のものになる', 15)}
    `, "文字の3と4をつなぐと34、数字の3と4を足すと7"),

  input: () =>
    svg(640, 220, `
      <rect class="bx" x="16" y="70" width="130" height="70" rx="10"/>
      ${[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect class="kb" x="${28 + c * 23}" y="${80 + r * 18}" width="18" height="13" rx="3"/>`).join("")).join("")}
      ${txt(81, 165, "キーボード", 15)}
      ${arrow(152, 105, 190, 105)}
      ${txt(171, 92, "14", 15, "r", "middle", 700)}
      ${box(196, 75, 110, 60, "code", 10)}${txt(251, 111, "input()", 19, "w m")}
      ${arrow(312, 105, 346, 105)}
      ${box(352, 72, 80, 66, "y", 8)}${txt(392, 98, "文字", 13)}${txt(392, 124, '"14"', 20, "t m", "middle", 700)}
      ${arrow(438, 105, 472, 105)}
      ${box(476, 82, 60, 46, "code", 8)}${txt(506, 111, "int()", 16, "w m")}
      ${arrow(540, 105, 568, 105)}
      ${box(572, 72, 56, 66, "b", 8)}${txt(600, 98, "数字", 13, "w")}${txt(600, 124, "14", 20, "w m", "middle", 700)}
      ${txt(392, 172, "input() は必ず「文字」", 15, "r", "middle", 700)}
      ${txt(560, 172, "計算するなら int()", 15)}
    `, "キーボードから入力した14はまず文字になり、intで数字になる"),

  ifflow: () =>
    svg(640, 300, `
      ${diamond(320, 60, 220, 84)}${txt(320, 66, "age >= 13 ?", 19, "t m", "middle", 700)}
      ${arrow(210, 60, 130, 60)}${arrow(130, 60, 130, 130)}${txt(170, 48, "はい", 15, "g2", "middle", 700)}
      ${arrow(430, 60, 510, 60)}${arrow(510, 60, 510, 130)}${txt(470, 48, "いいえ", 15, "r", "middle", 700)}
      ${box(30, 134, 200, 56, "g")}${txt(130, 168, "中学生以上だね", 17, "w")}
      ${box(410, 134, 200, 56, "r")}${txt(510, 168, "小学生かな？", 17, "w")}
      ${arrow(130, 190, 130, 240)}${arrow(510, 190, 510, 240)}
      <line class="k" x1="130" y1="240" x2="510" y2="240" stroke-width="2.5"/>
      ${arrow(320, 240, 320, 254)}
      ${box(250, 256, 140, 36, "bx")}${txt(320, 280, "おわり", 16)}
    `, "if文で、条件がはいの時といいえの時で道が分かれる"),

  indent: () =>
    svg(640, 200, `
      ${box(20, 20, 600, 160, "code", 12)}
      ${txt(46, 64, 'if age >= 13', 22, "w m", "start")}
      <rect class="r" x="${46 + 12 * 13.2}" y="42" width="18" height="30" rx="4"/>${txt(46 + 12 * 13.2 + 9, 64, ":", 22, "w m")}
      <rect class="y" x="46" y="84" width="54" height="34" rx="5" opacity=".9"/>
      ${txt(73, 106, "4つ", 13, "t", "middle", 700)}
      ${txt(104, 108, 'print("中学生以上")', 22, "w m", "start")}
      ${txt(46, 154, "else:", 22, "w m", "start")}
      ${txt(430, 64, "← 最後に : （コロン）", 16, "yl", "start", 700)}
      ${txt(372, 108, "← スペース4つ下げる", 16, "yl", "start", 700)}
    `, "ifの行の最後にコロン、次の行はスペース4つ字下げ"),

  elif: () =>
    svg(640, 260, `
      ${[["score >= 90", "A"], ["score >= 70", "B"], ["score >= 50", "C"]].map(([c, g], i) => `
        ${diamond(100 + i * 190, 60, 170, 70)}${txt(100 + i * 190, 66, c, 16, "t m", "middle", 700)}
        ${i < 2 ? arrow(185 + i * 190, 60, 205 + i * 190, 60) : ""}
        ${arrow(100 + i * 190, 95, 100 + i * 190, 150)}
        ${txt(112 + i * 190, 128, "はい", 14, "g2", "start", 700)}
        ${box(55 + i * 190, 152, 90, 50, "g")}${txt(100 + i * 190, 184, g, 22, "w", "middle", 700)}`).join("")}
      ${txt(588, 46, "いいえ", 13, "r", "middle", 700)}
      ${arrow(565, 60, 600, 60)}${arrow(600, 60, 600, 150)}
      ${box(560, 152, 70, 50, "r")}${txt(595, 184, "D", 22, "w", "middle", 700)}
      ${txt(320, 240, "上から順に調べて、最初に「はい」になった所だけ実行", 15)}
    `, "elifは上から順に条件を調べる"),

  forloop: () =>
    svg(640, 220, `
      ${box(20, 20, 260, 56, "code", 10)}${txt(150, 56, "for i in range(5):", 19, "w m")}
      ${[0, 1, 2, 3, 4].map((n, i) => `${box(40 + i * 112, 110, 76, 64, i === 0 ? "y" : "bx")}${txt(78 + i * 112, 151, n, 26, "t m", "middle", 700)}${i < 4 ? arrow(118 + i * 112, 142, 150 + i * 112, 142) : ""}`).join("")}
      ${txt(78, 200, "1回目", 14)}${txt(526, 200, "5回目", 14)}
      ${txt(460, 54, "i に 0,1,2,3,4 が順に入る", 16, "t", "middle", 700)}
      ${txt(460, 84, "5 は入らない！", 15, "r", "middle", 700)}
    `, "range(5)は0から4までの5回"),

  whileloop: () =>
    svg(640, 270, `
      ${diamond(240, 70, 240, 90)}${txt(240, 76, "count > 0 ?", 19, "t m", "middle", 700)}
      ${arrow(240, 115, 240, 150)}${txt(252, 138, "はい", 14, "g2", "start", 700)}
      ${box(150, 152, 180, 70, "g")}${txt(240, 182, "print(count)", 16, "w m")}${txt(240, 206, "count を1へらす", 15, "w")}
      <path class="k" d="M150 187 L70 187 L70 70 L112 70" fill="none" stroke-width="2.5"/>
      <path class="kf" d="M120 70 L110 65 L110 75 Z"/>
      ${txt(64, 132, "もどる", 14, "t", "end", 700)}
      ${arrow(360, 70, 450, 70)}${txt(405, 58, "いいえ", 14, "r", "middle", 700)}
      ${box(455, 40, 160, 60, "r")}${txt(535, 76, "ループを出る", 17, "w")}
      ${txt(430, 186, "条件が「はい」の間", 16, "t", "start", 700)}
      ${txt(430, 212, "ずっとくり返す", 16, "t", "start", 700)}
    `, "whileは条件がはいの間くり返す"),

  list: () =>
    svg(640, 230, `
      ${txt(320, 30, 'fruits = ["りんご", "バナナ", "みかん"]', 18, "t m", "middle", 700)}
      ${["りんご", "バナナ", "みかん"].map((f, i) => `
        ${box(70 + i * 175, 56, 150, 120, "b", 8)}
        <rect class="bx" x="${84 + i * 175}" y="70" width="122" height="64" rx="6"/>
        ${txt(145 + i * 175, 110, f, 20, "t", "middle", 700)}
        <circle class="y" cx="${145 + i * 175}" cy="155" r="14"/>${txt(145 + i * 175, 161, i, 17, "t m", "middle", 700)}
        ${txt(145 + i * 175, 208, `fruits[${i}]`, 16, "t m")}`).join("")}
      ${txt(32, 160, "番号", 14, "r", "middle", 700)}
    `, "リストは番号つきのロッカー。番号は0から"),

  func: () =>
    svg(640, 220, `
      ${txt(70, 70, "21", 30, "t m", "middle", 700)}${txt(70, 100, "入れる（引数）", 13)}
      ${arrow(110, 62, 200, 62)}
      <rect class="b" x="206" y="22" width="228" height="120" rx="16"/>
      <rect class="bx" x="230" y="44" width="180" height="40" rx="8"/>
      ${txt(320, 71, "double", 22, "t m", "middle", 700)}
      ${txt(320, 116, "n * 2 を返す", 16, "w")}
      <circle class="y" cx="236" cy="132" r="8"/><circle class="y" cx="404" cy="132" r="8"/>
      ${arrow(440, 62, 530, 62)}
      ${txt(575, 70, "42", 30, "t m", "middle", 700)}${txt(575, 100, "出てくる（return）", 13)}
      ${txt(320, 190, "関数 = 入れると、決まった仕事をして結果を出してくれる機械", 15)}
    `, "関数は入れたものを加工して返す機械"),

  dice: () =>
    svg(640, 190, `
      ${[[2, 60], [5, 200]].map(([n, x]) => {
        const pts = { 2: [[0.28, 0.28], [0.72, 0.72]], 5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]] }[n];
        return `<rect class="bx" x="${x}" y="40" width="100" height="100" rx="16" stroke-width="3"/>` + pts.map(([a, b]) => `<circle class="${n === 2 ? "r" : "tf"}" cx="${x + a * 100}" cy="${40 + b * 100}" r="9"/>`).join("");
      }).join("")}
      ${box(360, 56, 250, 68, "code", 10)}${txt(485, 98, "random.randint(1, 6)", 18, "w m")}
      ${txt(485, 160, "1〜6 のどれかが、毎回ちがって出る", 15)}
    `, "randomでサイコロのように毎回ちがう数を出す"),

  janken: () =>
    svg(640, 220, `
      ${[["1", "人の手を", "入力する", "input()"], ["2", "コンピューターの", "手を決める", "random"], ["3", "勝ち負けを", "判定する", "if / elif"], ["4", "結果を", "表示する", "print()"]].map(([n, a, b, c], i) => `
        ${box(14 + i * 156, 30, 140, 150, i % 2 ? "bx" : "bx")}
        <circle class="y" cx="${84 + i * 156}" cy="56" r="17"/>${txt(84 + i * 156, 63, n, 18, "t", "middle", 700)}
        ${txt(84 + i * 156, 104, a, 15)}${txt(84 + i * 156, 126, b, 15)}
        <rect class="code" x="${28 + i * 156}" y="140" width="112" height="28" rx="6"/>${txt(84 + i * 156, 160, c, 14, "w m")}
        ${i < 3 ? arrow(150 + i * 156, 105, 168 + i * 156, 105) : ""}`).join("")}
      ${txt(320, 210, "大きなプログラムも、小さな部品の組み合わせ", 15)}
    `, "じゃんけんゲームは4つのステップでできている"),
};
