# ニョロと学ぶ はじめてのPython

中学生向けのPython入門サイトです。ビルド作業は不要で、このフォルダをそのままCloudflareに置けば動きます。

## Cloudflareへのデプロイ（GitHubから自動）

このリポジトリの `main` ブランチにコミットすると、Cloudflare Pagesが自動で公開し直します。最初に1回だけ、次の設定をします。

1. Cloudflareのダッシュボードで「Workers & Pages」→「作成」→「Pages」→「Gitに接続（Import an existing Git repository）」
2. GitHubアカウントを連携し、`studiogust/lerningofpython` を選ぶ
3. ビルドの設定
   - フレームワーク プリセット：なし（None）
   - ビルドコマンド：空欄
   - ビルド出力ディレクトリ：`/`（空欄でも可）
4. 「保存してデプロイ」

ビルド作業はありません。リポジトリの中身がそのまま公開されます。

## しくみ

- Pythonは「Pyodide」というしくみで、見ている人のブラウザの中で動きます。書いたコードはサーバーに送りません。サーバー側の処理は、レッスンの感想（5段階評価とメモ）の保存だけです（`worker/index.js` と Cloudflare D1。集計は `admin.html`）。
- Pyodide本体（約13MB）は `pyodide/` フォルダに同梱しています。外部のCDNに頼らないので、学校のネットワークでも動きやすい構成です。最初の1回だけ読みこみに数秒かかり、2回目からはブラウザのキャッシュで速くなります。
- 進み具合と「自由に書く」のコードは、見ている人のブラウザ（localStorage）にだけ保存されます。
- 対応ブラウザ：Chrome / Edge / Safari / Firefox の最新版（スマホ・タブレットも可）

## ファイル構成

| ファイル | 中身 |
|---|---|
| `index.html` | 入口のページ |
| `css/style.css` | デザイン |
| `js/lessons.js` | **レッスンの文章・例題・クイズ・練習問題（内容を直したい時はここ）** |
| `js/games.js` | ゲームを作ろう編（G1〜G10）のレッスン |
| `js/igcse.js` | IGCSE授業サポート編（I1〜I5）のレッスンと、疑似コードのお手本 |
| `js/bridge.js` | 課題完成編（P1〜P7）のレッスン。疑似コード→Python、バブルソート、テスト、提出 |
| `js/widgets.js` | 課題完成編の部品（課題プリント、翻訳ドリル、1行ずつ実行、テスト記録、ファイル保存） |
| `js/pseudo-py.js` | 疑似コードを動かす変換プログラム（自動生成。元は `tools/pseudo.py`） |
| `tools/` | 疑似コード変換の元ファイル。編集したら `python3 tools/build_pseudo.py` を実行 |
| `js/figs.js` | 図解（SVG） |
| `js/app.js` | ページの切りかえ、答え合わせ、進み具合の保存 |
| `js/judge.js` | 練習問題の答え合わせの判定 |
| `js/editor.js` | コードを書く場所と実行結果の表示 |
| `js/errors.js` | エラーの日本語解説、全角文字のチェック |
| `js/runner.js` / `js/py-worker.js` | Pythonを動かす部分（ゲーム画面の `game` 道具箱もここ） |
| `pyodide/` | Python本体（Pyodide 314.0.8、MPL-2.0ライセンス） |
| `_headers` | Cloudflare用のキャッシュ設定 |

## 内容を直したい時

`js/lessons.js` を開くと、レッスンごとに文章が並んでいます。`p:` の文章や、`code:` の例題を書きかえて、もう一度アップロードすれば反映されます。練習問題の答え合わせ条件は `tests:` に書かれています。
