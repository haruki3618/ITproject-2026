# sql フォルダー

SQLは「Gitに保存する」ことと「Neonで実行する」ことを別の作業として扱います。
Gitに保存しただけではDBは変わりません。Neon SQL Editor で手動実行してください。

| ファイル | 内容 | 実行場所 |
| --- | --- | --- |
| `000_check_connection.sql` | 接続確認（`SELECT 1`） | Neon SQL Editor |
| `010_setup_sample_products.sql` | 第2回の商品一覧演習用（演習した人のみ。このリポジトリには未収録） | Neon SQL Editor |
| `todo/020_create_todo_tasks.sql` | TODOアプリ用テーブル作成（今回） | Neon SQL Editor |

PreviewとProductionは同じNeon DBを参照するため、実行は1回で足ります。
