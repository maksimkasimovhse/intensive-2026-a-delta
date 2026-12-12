import Link from 'next/link';

export function PostTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;

  return (
    <div className="tags" aria-label="Теги">
      {tags.map((tag, index) => (
        <Link key={`${tag}-${index}`} className="badge" href={{ pathname: '/', query: { tag } }}>
          {tag}
        </Link>
      ))}
    </div>
  );
}
