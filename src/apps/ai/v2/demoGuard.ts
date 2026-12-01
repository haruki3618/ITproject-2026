// 公開環境ではV2のAPIを停止する（503）。評価はローカルで行う。
import { Request, Response, NextFunction } from 'express';
import { AiApiError } from '../aiValidation';

export function isV2Stopped(env: NodeJS.ProcessEnv = process.env): boolean {
  // VERCELはVercel上（Preview・Production）で自動設定される
  return Boolean(env.VERCEL) || env.NODE_ENV === 'production' || env.AI_V2_DEMO_STOP === 'true';
}

export function demoGuard(_req: Request, _res: Response, next: NextFunction): void {
  if (isV2Stopped()) {
    next(new AiApiError(503, 'DEMO_STOPPED', 'この環境ではAI質問V2を停止しています'));
    return;
  }
  next();
}
