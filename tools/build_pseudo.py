# tools/pseudo.py を js/pseudo-py.js に書き出す（ブラウザの中の Python で読みこむため）
import pathlib
here = pathlib.Path(__file__).parent
src = (here / "pseudo.py").read_text(encoding="utf-8")
assert "`" not in src and "${" not in src
(here.parent / "js" / "pseudo-py.js").write_text(
    "// 自動生成ファイル：tools/pseudo.py を編集して tools/build_pseudo.py を実行してください\n"
    "export const PSEUDO_PY = String.raw`" + src + "`;\n", encoding="utf-8")
print("ok")
