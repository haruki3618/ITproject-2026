// Geminiへ渡す contents を組み立てる: 過去の「質問(user)→回答(model)」＋今回の質問(user)
import { Content } from '@google/genai';
import { Turn } from './conversationModel';

export function buildContents(history: Pick<Turn, 'prompt' | 'response_text'>[], prompt: string): Content[] {
  return [
    ...history.flatMap((turn): Content[] => [
      { role: 'user', parts: [{ text: turn.prompt }] },
      { role: 'model', parts: [{ text: turn.response_text }] },
    ]),
    { role: 'user', parts: [{ text: prompt }] },
  ];
}
