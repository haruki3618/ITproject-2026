# AI質問アプリ V1 実装手順書

| No | 作業 | 完了条件 |
| --- | --- | --- |
| 1 | `npm install`（`@google/genai` が入る） | エラーなし |
| 2 | `.env` に `GEMINI_API_KEY=（自分のキー）` を追加 | `git status` に `.env` が出ない |
| 3 | Neon SQL Editorで `sql/ai/030_create_ai_questions.sql` を実行 | `ai_questions` ができる |
| 4 | `npm run build` | エラーなし |
| 5 | `npm run dev` → `/ai` で1回質問 | 実際の回答が出て、開発者ツールで201、再読み込み後も残る |
| 6 | `/`、`/todo`、`/api/db-check` を確認 | 従来どおり |

Previewや本番でV1を使う場合は、Vercelの環境変数にも `GEMINI_API_KEY` を登録して再デプロイする。
V1には認証と回数制限がないため、URLを知る人は誰でも質問でき、履歴も見られる。
