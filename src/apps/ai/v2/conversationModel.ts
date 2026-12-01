import { pool } from '../../../../db';

export interface Conversation {
  id: number;
  title: string;
  created_at: Date;
}

export interface Turn {
  id: number;
  conversation_id: number;
  prompt: string;
  response_text: string;
  created_at: Date;
}

const TURN_COLUMNS = 'id, conversation_id, prompt, response_text, created_at';

export async function findAll(): Promise<Conversation[]> {
  const result = await pool.query<Conversation>(
    'SELECT id, title, created_at FROM ai_conversations ORDER BY id DESC'
  );
  return result.rows;
}

export async function create(title: string): Promise<Conversation> {
  const result = await pool.query<Conversation>(
    'INSERT INTO ai_conversations (title) VALUES ($1) RETURNING id, title, created_at',
    [title]
  );
  return result.rows[0];
}

export async function exists(id: number): Promise<boolean> {
  const result = await pool.query('SELECT 1 FROM ai_conversations WHERE id = $1', [id]);
  return result.rows.length > 0;
}

// 指定した会話だけを対象に、最新 limit 往復を古い順で返す
export async function findRecentTurns(conversationId: number, limit: number): Promise<Turn[]> {
  const result = await pool.query<Turn>(
    `SELECT ${TURN_COLUMNS} FROM ai_conversation_turns
      WHERE conversation_id = $1 ORDER BY id DESC LIMIT $2`,
    [conversationId, limit]
  );
  return result.rows.reverse();
}

export async function createTurn(conversationId: number, prompt: string, responseText: string): Promise<Turn> {
  const result = await pool.query<Turn>(
    `INSERT INTO ai_conversation_turns (conversation_id, prompt, response_text)
     VALUES ($1, $2, $3) RETURNING ${TURN_COLUMNS}`,
    [conversationId, prompt, responseText]
  );
  return result.rows[0];
}
