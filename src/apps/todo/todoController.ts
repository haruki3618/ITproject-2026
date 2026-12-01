import { Request, Response, NextFunction } from 'express';
import * as todoModel from './todoModel';

// ---- 共通のエラー形式: { "error": { "code": "...", "message": "..." } } ----
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

const TITLE_MAX = 100;

// IDは1以上の整数のみ許可（"1.5" "abc" "0" "-1" は400）
export function parseId(raw: string): number {
  if (!/^[1-9][0-9]*$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw) > 2147483647) {
    throw new ApiError(400, 'INVALID_ID', 'IDは1以上の整数で指定してください');
  }
  return Number(raw);
}

// 本文がJSONオブジェクトでなければ400
export function requireJsonObject(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'リクエスト本文はJSONオブジェクトで送信してください');
  }
  return body as Record<string, unknown>;
}

// REQ-01
export async function list(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.status(200).json({ data: await todoModel.findAll() });
  } catch (error) {
    next(error);
  }
}

// REQ-02
export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = requireJsonObject(req.body);
    if (typeof body.title !== 'string') {
      throw new ApiError(422, 'VALIDATION_ERROR', 'titleは文字列で指定してください');
    }
    const title = body.title.trim();
    if (title.length < 1 || title.length > TITLE_MAX) {
      throw new ApiError(422, 'VALIDATION_ERROR', `titleは前後の空白を除いて1〜${TITLE_MAX}文字で入力してください`);
    }
    res.status(201).json({ data: await todoModel.create(title) });
  } catch (error) {
    next(error);
  }
}

// REQ-03
export async function updateCompleted(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(String(req.params.id));
    const body = requireJsonObject(req.body);
    if (typeof body.completed !== 'boolean') {
      throw new ApiError(422, 'VALIDATION_ERROR', 'completedはtrueまたはfalseで指定してください');
    }
    const task = await todoModel.updateCompleted(id, body.completed);
    if (!task) {
      throw new ApiError(404, 'NOT_FOUND', '指定されたTODOが見つかりません');
    }
    res.status(200).json({ data: task });
  } catch (error) {
    next(error);
  }
}

// REQ-04
export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(String(req.params.id));
    if (!(await todoModel.remove(id))) {
      throw new ApiError(404, 'NOT_FOUND', '指定されたTODOが見つかりません');
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

// DBに接続できない系のエラーコード（503にする）
const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN',
  '57P01', '57P03', '08000', '08001', '08003', '08006',
]);

// エラーの集約: ここで 400 / 404 / 422 / 500 / 503 を決める
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'サーバー内部でエラーが発生しました';

  const e = err as { type?: string; code?: string; message?: string };
  if (err instanceof ApiError) {
    status = err.status;
    code = err.code;
    message = err.message;
  } else if (e?.type === 'entity.parse.failed') {
    status = 400;
    code = 'INVALID_JSON';
    message = 'JSONの形式が正しくありません';
  } else if (e?.code && DB_UNAVAILABLE_CODES.has(e.code)) {
    status = 503;
    code = 'DB_UNAVAILABLE';
    message = 'データベースに接続できません。時間をおいて再度お試しください';
  } else if (e?.message && /timeout exceeded when trying to connect|Connection terminated/i.test(e.message)) {
    status = 503;
    code = 'DB_UNAVAILABLE';
    message = 'データベースに接続できません。時間をおいて再度お試しください';
  }

  if (status >= 500) {
    console.error('TODO APIエラー:', err); // 接続文字列などはログに出さない
  }
  res.status(status).json({ error: { code, message } });
}
