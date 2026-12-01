-- TODOアプリ V1: todo_tasks テーブルの作成
-- 実行場所: Neon SQL Editor（手動実行）。何度実行しても壊れないよう IF NOT EXISTS を使う。
-- 架空の授業用データのみを保存し、個人情報は入れない。

CREATE TABLE IF NOT EXISTS todo_tasks (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       VARCHAR(100) NOT NULL,
  completed   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  -- 前後の空白を除いて1〜100文字（API側の検証と二重に守る）
  CONSTRAINT todo_tasks_title_length CHECK (char_length(btrim(title)) BETWEEN 1 AND 100)
);

-- 確認用（0件でも列が表示されればOK）
SELECT id, title, completed, created_at FROM todo_tasks ORDER BY id DESC;
