import Link from 'next/link';
import { PostForm } from '@/components/PostForm';
import { PostTags } from '@/components/PostTags';
import { listPosts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }: { searchParams: { tag?: string | string[] } }) {
  const rawTag = Array.isArray(searchParams.tag) ? searchParams.tag[0] : searchParams.tag;
  const tag = rawTag?.trim() || undefined;
  const posts = await listPosts(tag);

  return (
    <section>
      <h1>Блог</h1>
      <PostForm />

      <form className="tag-filter" action="/" method="get">
        <label htmlFor="tag-filter">Фильтр по тегу</label>
        <input id="tag-filter" name="tag" defaultValue={tag ?? ''} placeholder="Например, api" />
        <button type="submit">Найти</button>
        {tag && <Link href="/">Сбросить</Link>}
      </form>

      {posts.length === 0 ? (
        <p className="muted">{tag ? `Постов с тегом «${tag}» нет.` : 'Постов пока нет — создайте первый.'}</p>
      ) : (
        <ul className="posts">
          {posts.map((post) => (
            <li key={post.id} className="card">
              <Link href={`/posts/${post.id}`}>
                <h3>{post.title}</h3>
              </Link>
              <p className="muted">
                {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
              </p>
              <p>{post.body.slice(0, 160)}{post.body.length > 160 ? '…' : ''}</p>
              <PostTags tags={post.tags} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
