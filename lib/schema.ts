import { z } from 'zod';

export const PostInput = z.object({
  title: z.string().trim().min(1, 'title is required').max(200),
  body: z.string().trim().min(1, 'body is required').max(10000),
  author: z.string().trim().min(1, 'author is required').max(100),
  tags: z.array(z.string().trim()).transform((tags) => tags.filter(Boolean)).optional(),
});

export const MessageInput = z.object({
  author: z.string().trim().min(1, 'author is required').max(50),
  text: z.string().trim().min(1, 'text is required').max(2000),
});

export type PostInputType = z.infer<typeof PostInput>;
export type MessageInputType = z.infer<typeof MessageInput>;
