# AI質問アプリ V2 実装手順書

コードは作成済み。以下は自分の環境で順に適用・確認する手順。

| ID | REQ／DES | 作業（確認先） | 期待する結果・次へ進む条件 |
| --- | --- | --- | --- |
| TASK-V2-01 | 06／05 | V1を実Geminiで確認し、結果を記録（`docs/ai/04_test_results.md`） | 回答・201・履歴を確認 |
| TASK-V2-02 | 01・02／02・03 | Neonで `040_create_ai_conversations.sql` を実行し、A・Bを作成（`conversationModel.ts`） | 一覧と空の履歴を取得。両方のIDを記録（開発者ツール） |
| TASK-V2-03 | 03〜05／03・04 | Aで2回、Bで1回質問（`buildContents.ts`） | 201と保存。Bに合言葉が引き継がれない |
| TASK-V2-04 | 01・02・05／01 | 画面でA→B→A、再読み込み、失敗操作（`public/ai/v2/ai.js`） | 再開でき、失敗時は入力が残る |
| TASK-V2-05 | 01〜06／01〜05 | `04_test_results.md` に実測を記録し、PRを作成 | 提出 |

失敗の確認例: `npm run dev` を停止して送信すると通信失敗になる。入力が残ることを確認して再起動する。
停止の確認: `.env` に `AI_V2_DEMO_STOP=true` を追加して再起動し、確認後に削除する。
コマンド: 起動 `npm run dev`、型検査とビルド `npm run build`。
