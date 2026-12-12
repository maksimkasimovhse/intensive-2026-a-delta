import { PostInput, type PostInputType } from './schema';

export type ParseResult =
  | { ok: true; value: PostInputType }
  | { ok: false; error: string };

  // проверяет заголовок, текст и автора поста
export function parsePost(raw: unknown): ParseResult {
  const parsed = PostInput.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'invalid post',
    };
  }

  return { ok: true, value: parsed.data };
}