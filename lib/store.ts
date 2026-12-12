import { randomUUID } from 'node:crypto';
import { ensureDb, pool } from './db';
import type { PostInputType } from './schema';
import type { Message, Post } from './types';

const POST_COLUMNS = 'id, title, body, author, tags, created_at';
const MESSAGE_COLUMNS = 'id, author, text, created_at';

export async function listPosts(tag?: string): Promise<Post[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts${tag === undefined ? '' : ' WHERE $1 = ANY(tags)'} ORDER BY created_at DESC`,
    tag === undefined ? [] : [tag]
  );
  return rows as Post[];
}

export async function getPost(id: string): Promise<Post | undefined> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${POST_COLUMNS} FROM posts WHERE id = $1`,
    [id]
  );
  return rows[0] as Post | undefined;
}

export async function createPost(input: PostInputType): Promise<Post> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO posts (id, title, body, author, tags)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${POST_COLUMNS}`,
    [randomUUID(), input.title, input.body, input.author, input.tags ?? []]
  );
  return rows[0] as Post;
}

export async function deletePost(id: string): Promise<boolean> {
  await ensureDb();
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0;
}

export async function listMessages(limit = 50): Promise<Message[]> {
  await ensureDb();
  const { rows } = await pool.query(
    `SELECT ${MESSAGE_COLUMNS} FROM messages ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return (rows as Message[]).reverse();
}

export async function createMessage(input: {
  author: string;
  text: string;
}): Promise<Message> {
  await ensureDb();
  const { rows } = await pool.query(
    `INSERT INTO messages (id, author, text)
     VALUES ($1, $2, $3)
     RETURNING ${MESSAGE_COLUMNS}`,
    [randomUUID(), input.author, input.text]
  );
  return rows[0] as Message;
}
