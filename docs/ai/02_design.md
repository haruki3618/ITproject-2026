# AI質問アプリ V1 設計書

## 画面とAPI
| 対象 | 内容 |
| --- | --- |
| GET `/ai` | 質問画面（`views/ai/index.ejs`、`public/ai/ai.js`、`public/ai/common.js`） |
| GET `/api/ai/v1/questions` | 200 `{ "items": [...] }`（最新20件、古い順） |
| POST `/api/ai/v1/questions` | `{ "prompt": "..." }` → 201 `{ "item": {...} }` |

エラー形式は `{ "error": { "code", "message" } }`。

| 状況 | 状態コード |
| --- | --- |
| 入力・JSON・Content-Typeの不正 | 400 |
| 本文が16KiB超 | 413 |
| AIの利用上限 | 429 |
| AIの失敗・空回答 | 502 |
| AIが30秒以内に応答しない | 504 |
| APIキー未設定、DBに接続できない | 503 |
| その他（保存失敗を含む） | 500（固定の案内） |

## DB（`sql/ai/030_create_ai_questions.sql`）
`ai_questions`: `id`（主キー）、`prompt`、`response_text`、`created_at`

## ファイルの役割
| ファイル | 役割 |
| --- | --- |
| `aiRouter.ts` | URLの定義 |
| `aiController.ts` | 入力確認と応答 |
| `aiService.ts` | Geminiの呼び出し（SDKの自動再送は使わない） |
| `aiModel.ts` | SQL |
| `aiValidation.ts` | 入力検証とエラー処理 |

モデルは `GEMINI_MODEL`（省略時 `gemini-3.8-flash`）。画面の文字列は `textContent` で描画する。
