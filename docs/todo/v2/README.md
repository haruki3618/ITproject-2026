# TODOアプリ V2（発展）

## 要件
V1（`/todo`、`/api/todo/v1/todos`）を維持し、優先度と絞り込みを追加する。

## 設計
- 画面: `/todo/v2`
- DB: `sql/todo/021_add_todo_priority.sql` で `priority`（low／medium／high、既定値 medium）を追加
- GET `/api/todo/v2/todos?status=all|active|completed&priority=all|low|medium|high`
- POST `{title, priority?}` → 201
- PATCH `/:id` `{completed?, priority?}`（どちらか必須） → 200
- DELETE `/:id` → 204
- 不正な値は422、不正なIDは400、存在しないIDは404

## 手順
Neonで021のSQLを実行 → `npm run dev` → `/todo/v2` と `/todo` を確認 → PR。

## テスト結果
開発時（2026-12-01、AIが実施。ローカルのPostgreSQL 16）: 登録・更新・削除・絞り込み・入力エラー・V1の動作・SQLの2回実行を確認 ✅

| 自分で確認する項目 | Local（Neon） | Preview | Production |
| --- | --- | --- | --- |
| `/todo/v2` で優先度の登録・変更 | ✅ | ✅ | ☐ |
| 状態と優先度の絞り込み | ✅ | ✅ | ☐ |
| 再読み込み後も保持 | ☐ | ✅ | ☐ |
| `/todo`（V1）が従来どおり | ✅ | ✅ | ☐ |

Local・Previewの✅は、2026-12-01の本人の確認報告に基づく。☐は未確認。
