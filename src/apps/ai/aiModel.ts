import { pool } from '../../../db';

export interface AiQuestion {
  id: number;
  prompt: string;
  response_text: string;
  created_at: Date;
}

const COLUMNS = 'id, prompt, response_text, created_at';

// 最新20件を古い順で返す
export async function findRecent(): Promise<AiQuestion[]> {
  const result = await pool.query<AiQuestion>(
    `SELECT ${COLUMNS} FROM ai_questions ORDER BY id DESC LIMIT 20`
  );
  return result.rows.reverse();
}

export async function create(prompt: string, responseText: string): Promise<AiQuestion> {
  const result = await pool.query<AiQuestion>(
    `INSERT INTO ai_questions (prompt, response_text) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [prompt, responseText]
  );
  return result.rows[0];
}
