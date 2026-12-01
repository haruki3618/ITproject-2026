// Gemini APIの呼び出し（V1・V2で使う）。APIキーはサーバーの環境変数だけで扱う。
import { GoogleGenAI, Content } from '@google/genai';
import { AiApiError } from './aiValidation';

const DEFAULT_MODEL = 'gemini-3.8-flash';
const TIMEOUT_MS = 60_000;
export async function generateAnswer(contents: Content[]): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiApiError(503, 'AI_NOT_CONFIGURED', 'AIの設定が完了していません。管理者に確認してください');
  }

  let text: string | undefined;
  try {
    // retryOptionsを指定しないので、SDKは自動再送しない
    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: TIMEOUT_MS } });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      contents,
    });
    text = response.text;
  } catch (error) {
    const { status, name } = (error ?? {}) as { status?: number; name?: string };
    if (status === 429) {
      throw new AiApiError(429, 'AI_RATE_LIMITED', 'AIの利用回数の上限に達しました。時間をおいて再度お試しください', { cause: error });
    }
    if (status === 504 || name === 'AbortError' || name === 'TimeoutError') {      throw new AiApiError(504, 'AI_TIMEOUT', 'AIの応答が時間内に返りませんでした。もう一度お試しください', { cause: error });
    }
    throw new AiApiError(502, 'AI_ERROR', 'AIから回答を取得できませんでした。時間をおいて再度お試しください', { cause: error });
  }

  // 空の回答は失敗扱い（保存しない）
  const answer = (text ?? '').replace(/\u0000/g, '').trim();
  if (!answer) {
    throw new AiApiError(502, 'AI_EMPTY_RESPONSE', 'AIから回答を取得できませんでした。質問を変えてお試しください');
  }
  return answer;
}
