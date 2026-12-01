// AI APIの共通部分（V1・V2で使う）: エラー型、入力検証、エラーハンドラー
import { Request, Response, NextFunction } from 'express';

export class AiApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    options?: { cause?: unknown }
  ) {
    super(message, options);
  }
}

export const PROMPT_MAX = 2000;

// 本文はJSONオブジェクトだけを受け付ける（HTMLフォームからの送信も拒否する）
export function requireJsonObject(req: Request): Record<string, unknown> {
  const body: unknown = req.body;
  if (!req.is('application/json') || typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new AiApiError(400, 'INVALID_BODY', 'リクエスト本文はJSONオブジェクトで送信してください');
  }
  return body as Record<string, unknown>;
}

// 前後の空白を除き、Unicodeコードポイント数で長さを検証する（絵文字も1文字）
export function requireText(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string') {
    throw new AiApiError(400, 'VALIDATION_ERROR', `${label}は文字列で指定してください`);
  }
  const text = value.trim();
  const length = [...text].length;
  if (length < 1 || length > max) {
    throw new AiApiError(400, 'VALIDATION_ERROR', `${label}は前後の空白を除いて1〜${max}文字で入力してください`);
  }
  if (text.includes('\u0000')) {
    throw new AiApiError(400, 'VALIDATION_ERROR', `${label}に使用できない文字が含まれています`);
  }
  return text;
}

const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN',
  '57P01', '57P03', '08000', '08001', '08003', '08006',
]);

// 利用者には固定の案内だけを返し、内部の詳細はサーバーのログに残す
export function aiErrorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'サーバー内部でエラーが発生しました';

  const e = err as { type?: string; code?: string; message?: string };
  if (err instanceof AiApiError) {
    ({ status, code, message } = err);
  } else if (e?.type === 'entity.parse.failed') {
    [status, code, message] = [400, 'INVALID_JSON', 'JSONの形式が正しくありません'];
  } else if (e?.type === 'entity.too.large') {
    [status, code, message] = [413, 'BODY_TOO_LARGE', 'リクエスト本文が大きすぎます（16KiBまで）'];
  } else if (
    (e?.code && DB_UNAVAILABLE_CODES.has(e.code)) ||
    /timeout exceeded when trying to connect|Connection terminated/i.test(e?.message ?? '')
  ) {
    [status, code, message] = [503, 'DB_UNAVAILABLE', 'データベースに接続できません。時間をおいて再度お試しください'];
  }

  if (status >= 500 && code !== 'DEMO_STOPPED') {
    console.error('AI APIエラー:', code, err instanceof AiApiError ? err.cause ?? '' : err);
  }
  res.status(status).json({ error: { code, message } });
}
