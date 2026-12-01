// Express 5 は async 関数の例外を自動でエラーハンドラー（aiErrorHandler）へ渡す
import { Request, Response } from 'express';
import * as aiModel from './aiModel';
import { generateAnswer } from './aiService';
import { PROMPT_MAX, requireJsonObject, requireText } from './aiValidation';

export async function list(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ items: await aiModel.findRecent() });
}

// 回答の取得と保存の両方が成功した場合だけ201を返す
export async function ask(req: Request, res: Response): Promise<void> {
  const prompt = requireText(requireJsonObject(req).prompt, '質問', PROMPT_MAX);
  const answer = await generateAnswer([{ role: 'user', parts: [{ text: prompt }] }]);
  res.status(201).json({ item: await aiModel.create(prompt, answer) });
}
