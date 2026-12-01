import { Request, Response } from 'express';
import { generateAnswer } from '../aiService';
import { AiApiError, PROMPT_MAX, requireJsonObject, requireText } from '../aiValidation';
import * as model from './conversationModel';
import { buildContents } from './buildContents';

const TITLE_MAX = 50;
const DISPLAY_TURNS = 20; // 画面に表示する往復数
const CONTEXT_TURNS = 5; // Geminiに渡す過去の往復数

// IDの形式（400）を確認してから、会話の存在（404）を確認する
function parseId(raw: string): number {
  if (!/^[1-9][0-9]*$/.test(raw) || Number(raw) > 2147483647) {
    throw new AiApiError(400, 'INVALID_ID', '会話IDは1以上の整数で指定してください');
  }
  return Number(raw);
}

async function requireConversation(id: number): Promise<void> {
  if (!(await model.exists(id))) {
    throw new AiApiError(404, 'NOT_FOUND', '指定された会話が見つかりません');
  }
}

export async function list(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ items: await model.findAll() });
}

export async function create(req: Request, res: Response): Promise<void> {
  const title = requireText(requireJsonObject(req).title, '会話名', TITLE_MAX);
  res.status(201).json({ item: await model.create(title) });
}

export async function listTurns(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));
  await requireConversation(id);
  res.status(200).json({ items: await model.findRecentTurns(id, DISPLAY_TURNS) });
}

// 入力と存在の確認 → 履歴取得 → contents組み立て → Gemini → 保存 → 201
export async function createTurn(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));
  const prompt = requireText(requireJsonObject(req).prompt, '質問', PROMPT_MAX);
  await requireConversation(id);
  const history = await model.findRecentTurns(id, CONTEXT_TURNS);
  const answer = await generateAnswer(buildContents(history, prompt));
  res.status(201).json({ item: await model.createTurn(id, prompt, answer) });
}
