import { MessageInput, type MessageInputType } from './schema';

export type ParseResult =
  | { ok: true; value: MessageInputType }
  | { ok: false; error: string };

  // проверяет текст и автора сообщения
export function parseMessage(raw: unknown): ParseResult {
  const parsed = MessageInput.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'invalid message',
    };
  }

  return { ok: true, value: parsed.data };
}
