import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/store';
import { PostTags } from '@/components/PostTags';

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <article className="card">
      <Link href="/">← К списку</Link>
      <h1>{post.title}</h1>
      <p className="muted">
        {post.author} · {new Date(post.created_at).toLocaleString('ru-RU')}
      </p>
      <p>{post.body}</p>
      <PostTags tags={post.tags} />
    </article>
  );
}
