import { z } from "zod";
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

import { postsTable } from "@server/db/models/posts";

const postSchema = {
  id: z.string(),
  title: z.string().min(5, "Must be at least 5 characters").max(20, "Must be at most 20 characters"),
  content: z.string().min(20, "Must be at least 20 characters").max(100, "Must be at most 100 characters"),
  authorId: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
}
export const selectPostSchema = createSelectSchema(postsTable, postSchema);
export const createPostSchema = createInsertSchema(postsTable, postSchema).omit({
  id: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
});
export const updatePostSchema = createInsertSchema(postsTable, postSchema).omit({
  authorId: true,
  createdAt: true,
  updatedAt: true,
});


export type SelectPost = z.infer<typeof selectPostSchema>;
export type CreatePost = z.infer<typeof createPostSchema>;
export type UpdatePost = z.infer<typeof updatePostSchema>;
