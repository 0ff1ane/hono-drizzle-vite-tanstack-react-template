import type { CreatePost, UpdatePost } from "@server/schemas/posts";
import { api } from "../api";

export async function listPostsFn() {
  const res = await api.posts.$get()
  const data = await res.json();
  return data;
}

export type ListPostsResponse = Awaited<ReturnType<typeof listPostsFn>>;
export type ListPostsResponseItem = ListPostsResponse["posts"][number];

export async function addPostFn({ post }: { post: CreatePost }) {
  const res = await api.posts.$post({
    json: post
  })
  const data = await res.json();
  return data;
}

export async function updatePostFn({ id, post }: { id: string, post: UpdatePost }) {
  const res = await api.posts[":id{[a-zA-Z0-9]+}"].$put({
    param: { id },
    json: post
  })
  const data = await res.json();
  return data;
}

export async function deletePostFn({ id }: { id: string }) {
  const res = await api.posts[":id{[a-zA-Z0-9]+}"].$delete({
    param: { id },
  })
  const data = await res.json();
  return data;
}
