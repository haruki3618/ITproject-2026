# TODOアプリ V1 実装手順書
順序：SQL → 一覧API → 登録API → 更新API → 削除API → TodoApi → 画面 → ローカル → Preview → PR → Production。
要件(01)・設計(02)・本書でカラム名・URL・機能名を揃えている（`todo_tasks`／`completed`／`/api/todo/v1/todos`）。

| # | 工程 | 対象ファイル | 作業 | 確認コマンド | 期待結果 | 失敗時に最初に見る場所 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | ブランチ | － | `git checkout main` → `git pull` → `git checkout -b feature/todo-app` | `git branch` | `feature/todo-app` が選択中 | ブランチ名の綴り |
| 1a | SQLをGitに保存 | `sql/todo/020_create_todo_tasks.sql` | ファイルを作成（この時点でDBは変わらない） | `git status` | 新規ファイルとして表示 | 保存場所 |
| 1b | SQLをNeonで実行（手動） | － | Neon SQL Editorに貼り付けて実行 | SQL末尾のSELECT | 0件でも列名が表示される | 接続先のブランチ／DB名、SQLの貼り付け漏れ |
| 2 | 一覧API(REQ-01) | `todoModel.ts` `todoController.ts` `todoRouter.ts` `index.ts` | `findAll`、`list`、ルート、`app.use('/api/todo/v1/todos', ...)` を追加。`tsconfig.json` の `include` に `src/**/*.ts` | `npm run dev` → `curl localhost:3000/api/todo/v1/todos` | 200 `{"data":[]}` | 起動ログ、`DATABASE_URL`、テーブル作成済みか |
| 3 | 登録API(REQ-02) | 同上 | `create` を追加 | `curl -X POST -H "Content-Type: application/json" -d '{"title":"test"}' ...` | 201。空白のみ・101文字は422 | JSONのクォート、`express.json()` |
| 4 | 更新API(REQ-03) | 同上 | `updateCompleted` を追加 | `curl -X PATCH ... /1 -d '{"completed":true}'` | 200。存在しないIDは404、`"true"` は422 | ルートの `:id`、IDの検証 |
| 5 | 削除API(REQ-04) | 同上 | `remove` を追加 | `curl -X DELETE .../1 -i` | 204。2回目は404 | `rowCount` の扱い |
| 6 | エラー集約 | `todoController.ts` `index.ts` | `errorHandler` を登録 | 壊れたJSONをPOST | 400 `INVALID_JSON`（HTML画面にならない） | 登録位置（ルートの後ろ） |
| 7 | TodoApi | `public/todo/todo.js` | `list/create/setCompleted/remove` と描画 | ブラウザのNetworkタブ | リクエストが `/api/todo/v1/todos` に飛ぶ | Consoleのエラー、URLの綴り |
| 8 | 画面 | `views/todo/index.ejs` | 画面と `/todo` ルート（`todoPageRouter`）。`express.static` に `{ redirect: false }` | ブラウザで `localhost:3000/todo` | 0件で「TODOがありません」、追加・チェック・削除が動く | `views` 配置、`/todo/todo.js` が200か |
| 9 | ローカル総合 | － | `npm run build` → `npm start` でも同じ確認 | `/`、`/api/db-check`、`/todo` | すべて表示・動作 | `tsconfig.json` の `include`、`dist/` |
| 10 | Commit/Push | － | `git add .` → `git commit -m "feat: TODOアプリV1"` → `git push -u origin feature/todo-app` | GitHubでブランチ確認 | ブランチが表示 | `.env` を含めていないか |
| 11 | Preview確認 | － | PRを作成しVercelのPreview URLで確認 | Preview URLの `/api/db-check`、`/todo` | ローカルと同じ動作 | Vercelの `DATABASE_URL`（Preview環境にも設定したか）、デプロイログ |
| 12 | PR→main | － | Preview確認後にマージ | GitHubのPR | Merged | レビュー指摘 |
| 13 | Production確認 | － | 本番URLで確認 | 本番URLの `/todo` | 4機能が動く | DeploymentがReadyか、環境変数 |

## 各機能の「完了と言える状態」
- REQ-01：データ0件ならGETのdataが空配列になり、画面に「TODOがありません」と表示されること
- REQ-02：前後の空白を除いたtitleが一覧の先頭に表示され、空白のみ・101文字は登録できないこと
- REQ-03：チェックの状態が再読込後も保持され、存在しないIDは404になること
- REQ-04：削除したTODOが再読込後も戻らず、同じIDの2回目は404になること

## 注意
- SQLの「Gitに保存」（工程1a）と「Neonで実行」（工程1b）は別作業
- `.env`、パスワード、接続文字列をAIや文書に貼らない
- 各工程の目的を自分の言葉で説明できることを確認する
