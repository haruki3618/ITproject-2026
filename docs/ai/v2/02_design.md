# AI質問アプリ V2 設計書

## DES-V2-01 画面（REQ-V2-01・02・05）
`/ai/v2/` に新規会話欄、会話一覧、履歴、質問欄を置く。再読み込み後は一覧を取り直して選ぶ。
通信中は操作を止め、終了後に戻す。未送信の入力は会話ごとに保持する（ページを開いている間のみ）。
文字列は `textContent` で描画する。

## DES-V2-02 API（REQ-V2-01・02・05）
| メソッドとURL | 入力 | 成功 |
| --- | --- | --- |
| GET `/api/ai/v2/conversations` | なし | 200 `{items}`（新しい順） |
| POST `/api/ai/v2/conversations` | `{title}` | 201 `{item}` |
| GET `/api/ai/v2/conversations/:id/turns` | なし | 200 `{items}`（最新20、古い順） |
| POST `/api/ai/v2/conversations/:id/turns` | `{prompt}` | 保存後に201 `{item}` |

不正なID・本文は400、本文の16KiB超は413、存在しない会話は404（いずれもGeminiを呼ばない）。
AIの失敗は429・502・504、DB接続不可・キー未設定は503、保存失敗は500。

## DES-V2-03 DB（REQ-V2-02〜05）
`sql/ai/040_create_ai_conversations.sql`
- `ai_conversations`: id（主キー）、title、created_at
- `ai_conversation_turns`: id（主キー）、conversation_id（外部キー）、prompt、response_text、created_at

パラメーター化したSQLで会話IDを絞り、ID降順で20件または5件を取り、古い順に戻す。

## DES-V2-04 送信の順序（REQ-V2-03〜05）
入力と会話の存在確認 → 同じ会話の最新5往復 → user／modelを順に並べ、今回の質問を末尾のuserに追加
→ Gemini → 1往復を保存 → 201。Geminiの失敗・空回答・保存失敗では201を返さない。

## DES-V2-05 分離と公開停止（REQ-V2-06）
コードは `src/apps/ai/v2/`、テーブルはV2専用。Geminiの呼び出し・入力検証はV1と共通。
`VERCEL` がある、`NODE_ENV=production`、`AI_V2_DEMO_STOP=true` のいずれかで、
`/api/ai/v2` 以下の全リクエストに503を返す（本文の読み取り前に判定）。画面は開けるが、操作は停止の案内になる。

## 既知の制限
同じ会話を複数のタブから同時に送ると、互いの質問を文脈に含まないまま保存される（単一利用者が前提）。
