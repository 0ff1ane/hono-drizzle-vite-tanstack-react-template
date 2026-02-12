import { db } from "@server/db";
import { postsTable } from "@server/db/models/posts";
import { createPostSchema, updatePostSchema, type CreatePost, type UpdatePost } from "@server/schemas/posts";
import type { User } from "better-auth";
import { and, eq } from "drizzle-orm";

async function listPosts(authorId: string) {
  const posts = await db.query.postsTable.findMany({
    where: eq(postsTable.authorId, authorId)
  });

  return posts;
}

async function getPostById(id: string, authorId: string) {
  const post = await db
    .select()
    .from(postsTable)
    .where(and(
      eq(postsTable.id, id),
      eq(postsTable.authorId, authorId)
    ))
    .then(res => res[0]);

  return post;
}

async function addPost(post: CreatePost, user: User) {
  const validatedPost = createPostSchema.parse(post);
  const insertedPost = await db
    .insert(postsTable)
    .values({ ...validatedPost, authorId: user.id })
    .returning()
    .then((res) => res[0]);

  return insertedPost;
}

async function updatePost(
  postId: string,
  post: UpdatePost,
  authorId: string,
) {
  const validatedPost = updatePostSchema.parse(post);

  const updated = await db
    .update(postsTable)
    .set(validatedPost)
    .where(and(
      eq(postsTable.id, postId),
      eq(postsTable.authorId, authorId)
    ))
    .returning()
    .then((res) => res[0]);

  return updated;
}

async function deletePost(postId: string, authorId: string) {

  const deleted = await db
    .delete(postsTable)
    .where(and(
      eq(postsTable.id, postId),
      eq(postsTable.authorId, authorId)
    ))
    .returning()
    .then((res) => res[0]);

  return deleted;
}

export {
  listPosts,
  getPostById,
  addPost,
  updatePost,
  deletePost,
}
