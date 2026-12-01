# TODOアプリ V1 設計書
`01_requirements.md` のREQ-01〜REQ-04を変更せずに参照する。

## 1. 作るものとファイルの役割
```
プロジェクト直下/
├── index.ts                      既存。todoRouterの登録だけを追記
├── db.ts                         既存。DB接続（pool）をそのまま使う
├── public/todo/todo.js           ブラウザ用。TodoApiクラスと画面更新
├── views/todo/index.ejs          TODO画面（/todo）
├── src/apps/todo/
│   ├── todoRouter.ts             URLとControllerの対応
│   ├── todoController.ts         入力検証・ステータス決定・エラー集約
│   └── todoModel.ts              SQLの実行（DB処理）
├── sql/todo/020_create_todo_tasks.sql
└── docs/todo/01〜04
```
実際の配置は提供されたZIPの構成に合わせた（`index.ts`・`db.ts`・`tsconfig.json`・`package.json` は直下）。

## 2. リクエストはどこを通るか
```
ブラウザ(todo.js / TodoApi)
  → index.ts  app.use('/api/todo/v1/todos', todoRouter)
  → todoRouter → todoController（検証）→ todoModel（SQL）→ db.ts(pool) → Neon
  ← JSON   エラーは next(error) で todoController.errorHandler に集約
```
画面は `app.use('/todo', todoPageRouter)` が `views/todo/index.ejs` を返す。

## 3. DBの設計：`todo_tasks`
| 列 | 型 | 制約・既定値 | 意味 |
| --- | --- | --- | --- |
| id | INTEGER | IDENTITY、主キー | TODOのID |
| title | VARCHAR(100) | NOT NULL、CHECK(空白除去後1〜100文字) | タイトル |
| completed | BOOLEAN | NOT NULL、既定 FALSE | 完了状態 |
| created_at | TIMESTAMPTZ | NOT NULL、既定 NOW() | 作成日時 |
| updated_at | TIMESTAMPTZ | NOT NULL、既定 NOW() | 更新日時 |

SQLは `sql/todo/020_create_todo_tasks.sql`（`IF NOT EXISTS` で再実行しても安全）。

## 4. APIの共通ルール
- ベースURL：`/api/todo/v1/todos`、JSON（`Content-Type: application/json`）
- 成功：`{"data":...}`、失敗：`{"error":{"code","message"}}`
- 並び順：新しい順（`created_at DESC, id DESC`）

## 5. 各機能の設計
### 5.1 REQ-01 一覧
| 項目 | 内容 |
| --- | --- |
| メソッド・URL | GET `/api/todo/v1/todos` |
| 本文 | なし |
| 成功 | 200 `{"data":[{id,title,completed,created_at,updated_at}]}`（0件は `[]`） |
| 失敗 | 500 `INTERNAL_ERROR`／503 `DB_UNAVAILABLE` |
| DB処理 | `SELECT ... FROM todo_tasks ORDER BY created_at DESC, id DESC` |
| TodoApi | `list()` |
| 確認 | `/todo` を開く、`curl` |

### 5.2 REQ-02 登録
| 項目 | 内容 |
| --- | --- |
| メソッド・URL | POST `/api/todo/v1/todos` |
| 本文 | `{"title":"..."}` |
| 成功 | 201 `{"data":{登録行}}` |
| 失敗 | 400 `INVALID_BODY`／`INVALID_JSON`、422 `VALIDATION_ERROR`、500、503 |
| DB処理 | `INSERT INTO todo_tasks (title) VALUES ($1) RETURNING ...`（trim後の値） |
| TodoApi | `create(title)` |
| 確認 | 画面で追加、空白のみ・101文字の拒否 |

### 5.3 REQ-03 完了状態
| 項目 | 内容 |
| --- | --- |
| メソッド・URL | PATCH `/api/todo/v1/todos/:id`（完了状態のみの更新なのでPUTではなくPATCH） |
| 本文 | `{"completed":true}` |
| 成功 | 200 `{"data":{更新後の行}}` |
| 失敗 | 400 `INVALID_ID`／`INVALID_BODY`、404 `NOT_FOUND`、422、500、503 |
| DB処理 | `UPDATE todo_tasks SET completed=$1, updated_at=NOW() WHERE id=$2 RETURNING ...` |
| TodoApi | `setCompleted(id, completed)` |
| 確認 | チェック→再読込 |

### 5.4 REQ-04 削除
| 項目 | 内容 |
| --- | --- |
| メソッド・URL | DELETE `/api/todo/v1/todos/:id` |
| 本文 | なし |
| 成功 | 204（本文なし） |
| 失敗 | 400 `INVALID_ID`、404 `NOT_FOUND`、500、503 |
| DB処理 | `DELETE FROM todo_tasks WHERE id=$1`（削除行数0なら404） |
| TodoApi | `remove(id)` |
| 確認 | 削除→再読込、同じIDを2回削除 |

## 6. 画面とTodoApiの設計
- `views/todo/index.ejs`：入力欄（maxlength=100）、追加ボタン、メッセージ欄、一覧、空表示「TODOがありません」
- `public/todo/todo.js`：`TodoApi`（`list/create/setCompleted/remove`）がfetchを担当し、失敗時はAPIのメッセージを例外にして返す。画面側は操作→再取得→描画を `run()` に共通化
- タイトルは `textContent` で表示し、HTMLとして解釈させない（XSS対策）
- 画面側でも1〜100文字を事前チェックするが、正は常にAPI側の検証

## 7. エラーはどこで処理するか
| 発生場所 | 内容 | 結果 |
| --- | --- | --- |
| Controller | ID・title・completedの検証 | 400／422 |
| Controller | 対象行がない | 404 |
| express.json | JSON構文エラー | 400 `INVALID_JSON` |
| db / pg | 接続不可（ECONNREFUSED、接続タイムアウト等） | 503 |
| その他 | 想定外 | 500（詳細はサーバーログのみ。接続文字列は出さない） |
すべて `errorHandler` で `{"error":{...}}` に変換する。

## 8. 実装への注意事項
- `index.ts` の変更は最小限：importと `app.use` の追加。ただし `express.static` に `{ redirect: false }` を付けた（`public/todo/` があると `/todo` が `/todo/` へ転送されるため）
- `tsconfig.json` の `include` に `src/**/*.ts` を追加（追加しないとビルドに含まれない）
- `.env` はGitに入れない。VercelにはEnvironment Variablesで `DATABASE_URL` を登録する
- SQLの実行はNeon SQL Editorで手動（Gitに保存するだけではDBは変わらない）
