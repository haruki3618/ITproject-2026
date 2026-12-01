import { Request, Response } from 'express';
import { ApiError, parseId, requireJsonObject } from '../todoController';
import * as model from './todoV2Model';

const TITLE_MAX = 100;
const STATUS: Record<string, boolean | null> = { all: null, active: false, completed: true };

function invalid(message: string): ApiError {
  return new ApiError(422, 'VALIDATION_ERROR', message);
}

function requirePriority(value: unknown): model.Priority {
  if (!model.PRIORITIES.includes(value as model.Priority)) {
    throw invalid('priorityは low / medium / high のいずれかで指定してください');
  }
  return value as model.Priority;
}

// GET ?status=all|active|completed&priority=all|low|medium|high（省略時は all）
export async function list(req: Request, res: Response): Promise<void> {
  const { status = 'all', priority = 'all' } = req.query;
  if (typeof status !== 'string' || !Object.hasOwn(STATUS, status)) {
    throw invalid('statusは all / active / completed のいずれかで指定してください');
  }
  const filter = priority === 'all' ? null : requirePriority(priority);
  res.status(200).json({ data: await model.findAll(STATUS[status], filter) });
}

export async function create(req: Request, res: Response): Promise<void> {
  const body = requireJsonObject(req.body);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (title.length < 1 || title.length > TITLE_MAX) {
    throw invalid(`titleは前後の空白を除いて1〜${TITLE_MAX}文字の文字列で入力してください`);
  }
  const priority = body.priority === undefined ? 'medium' : requirePriority(body.priority);
  res.status(201).json({ data: await model.create(title, priority) });
}

export async function update(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));
  const body = requireJsonObject(req.body);
  if (body.completed === undefined && body.priority === undefined) {
    throw invalid('completedまたはpriorityを指定してください');
  }
  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    throw invalid('completedはtrueまたはfalseで指定してください');
  }
  const priority = body.priority === undefined ? null : requirePriority(body.priority);
  const task = await model.update(id, (body.completed as boolean | undefined) ?? null, priority);
  if (!task) {
    throw new ApiError(404, 'NOT_FOUND', '指定されたTODOが見つかりません');
  }
  res.status(200).json({ data: task });
}
