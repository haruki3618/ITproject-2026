-- AI質問アプリ V2: 会話と往復（Neon SQL Editorで実行する。V1の ai_questions は変更しない）
CREATE TABLE IF NOT EXISTS ai_conversations (
  id         SERIAL PRIMARY KEY,
  title      TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_conversation_turns (
  id              SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES ai_conversations (id) ON DELETE CASCADE,
  prompt          TEXT NOT NULL CHECK (char_length(prompt) BETWEEN 1 AND 2000),
  response_text   TEXT NOT NULL CHECK (char_length(response_text) >= 1),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ai_conversation_turns_conversation_id_id
  ON ai_conversation_turns (conversation_id, id DESC);
