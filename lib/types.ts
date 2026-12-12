export interface Post {
  id: string;
  title: string;
  body: string;
  author: string;
  tags: string[];
  created_at: string;
}

export interface Message {
  id: string;
  author: string;
  text: string;
  created_at: string;
}

export interface Db {
  posts: Post[];
  messages: Message[];
}
