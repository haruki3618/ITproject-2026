-- AI質問アプリ V1: 質問と回答の履歴（Neon SQL Editorで実行する）
CREATE TABLE IF NOT EXISTS ai_questions (
  id            SERIAL PRIMARY KEY,
  prompt        TEXT NOT NULL CHECK (char_length(prompt) BETWEEN 1 AND 2000),
  response_text TEXT NOT NULL CHECK (char_length(response_text) >= 1),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
