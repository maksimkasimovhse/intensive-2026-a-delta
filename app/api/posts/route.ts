import { NextResponse } from 'next/server';
import { parsePost } from '@/lib/post-input';
import { createPost, listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const tag = new URL(request.url).searchParams.get('tag')?.trim() || undefined;
  return NextResponse.json(await listPosts(tag));
}

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = parsePost(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const post = await createPost(parsed.value);
  return NextResponse.json(post, { status: 201 });
}
