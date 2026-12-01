# TODOアプリ V1 テスト結果

## 記入ルール
- ✅＝確認済み、☐＝未確認。**Preview／Productionは自分で操作して記録する**（下の欄は未記入のまま）
- Localの結果は、開発時にローカルのPostgreSQL 16で確認したもの。**Neonでの確認は自分で行い、日付・結果を追記する**

## 1. API（Local）
| No | 操作 | 期待 | Local結果 |
| --- | --- | --- | --- |
| A1 | GET（0件） | 200 `{"data":[]}` | ✅ |
| A2 | POST `"  買い物  "` | 201、titleは「買い物」 | ✅ |
| A3 | POST 100文字 | 201 | ✅ |
| A4 | POST 101文字 | 422 | ✅ |
| A5 | POST 空白のみ／titleが数値 | 422 | ✅ |
| A6 | POST 壊れたJSON | 400 `INVALID_JSON` | ✅ |
| A7 | POST 本文が配列 | 400 `INVALID_BODY` | ✅ |
| A8 | PATCH `{"completed":true}` | 200、completed=true | ✅ |
| A9 | PATCH `{"completed":"true"}` | 422 | ✅ |
| A10 | PATCH 存在しないID | 404 | ✅ |
| A11 | PATCH／DELETE ID=`abc`、`0`、`1.5` | 400 | ✅ |
| A12 | DELETE 1回目／2回目 | 204／404 | ✅ |
| A13 | テーブルが無い状態でGET | 500（本文に内部情報なし） | ✅ |
| A14 | DB停止中にGET、`/api/db-check` | 503 | ✅ |
| A15 | SQLを2回実行 | エラーなし（IF NOT EXISTS） | ✅ |

## 2. 画面（Local）
| No | 操作 | 期待 | 結果 |
| --- | --- | --- | --- |
| U1 | `/todo` を0件で開く | 「TODOがありません」表示 | ✅（jsdomで確認） |
| U2 | 空白のみで追加 | エラーメッセージ、登録されない | ✅（jsdomで確認） |
| U3 | `<b>x</b>` を追加 | 文字としてそのまま表示 | ✅（jsdomで確認） |
| U4 | チェック／削除 | 取り消し線／一覧から消える | ✅（jsdomで確認） |
| U5 | 実ブラウザでU1〜U4 | 同じ | ☐ |
| U6 | `npm run build` → `npm start` で `/`、`/api/db-check`、`/todo` | 表示される | ☐（ビルドは成功、`dist/index.js` 起動は確認済み） |

## 3. 3環境の確認（自分で記入）
| 確認項目 | Local（Neon） | Vercel Preview | Production |
| --- | --- | --- | --- |
| 日付・URL | | | |
| `/` が表示される | ☐ | ☐ | ☐ |
| `/api/db-check` が `ok` | ☐ | ☐ | ☐ |
| `/todo` が表示される（`/todo` が404にならない） | ☐ | ☐ | ☐ |
| REQ-01 一覧（0件表示） | ☐ | ☐ | ☐ |
| REQ-02 登録 | ☐ | ☐ | ☐ |
| REQ-03 完了切替（再読込後も保持） | ☐ | ☐ | ☐ |
| REQ-04 削除（再読込後も戻らない） | ☐ | ☐ | ☐ |

## 4. 気づいた点・不具合
（自分で記入）
