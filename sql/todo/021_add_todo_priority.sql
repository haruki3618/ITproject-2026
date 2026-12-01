-- TODOアプリ V2: 優先度の列を追加する（020の実行後に、Neon SQL Editorで実行する）
-- 既定値があるので、既存の行とV1の登録はそのまま動く。2回実行してもエラーにならない。
ALTER TABLE todo_tasks
  ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'medium'
  CONSTRAINT todo_tasks_priority_check CHECK (priority IN ('low', 'medium', 'high'));
