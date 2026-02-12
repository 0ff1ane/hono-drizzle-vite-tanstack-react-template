import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";

import type { auth } from "@server/auth";
import { addPost, deletePost, listPosts, updatePost } from "@server/services/posts";
import { createPostSchema, updatePostSchema } from "@server/schemas/posts";

export const postsRoute = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null
  }
}>()
  .get("/",
    async (ctx) => {
      const user = ctx.get("user")
      if (!user) { throw new Error("Unauthorized") }

      const posts = await listPosts(user.id);
      return ctx.json({ success: true, posts });
    })
  .post("/",
    zValidator(
      "json",
      createPostSchema,
      (result, c) => {
        if (!result.success) {
          return c.json({ success: false, errors: result.error.issues }, 400)
        }
      }
    ),
    async (ctx) => {
      const user = ctx.get("user")
      if (!user) { throw new Error("Unauthorized") }
      const postData = ctx.req.valid("json");

      const added = await addPost(postData, user);
      ctx.status(201);
      return ctx.json({ success: true, post: added });
    })
  .put("/:id{[a-zA-Z0-9]+}",
    zValidator(
      "json",
      updatePostSchema,
      (result, c) => {
        if (!result.success) {
          return c.json({ success: false, errors: result.error.issues }, 400)
        }
      }
    ),
    async (ctx) => {
      const user = ctx.get("user")
      if (!user) { throw new Error("Unauthorized") }

      const postId = ctx.req.param('id');
      const postData = ctx.req.valid("json");

      const updated = await updatePost(postId, postData, user.id);
      return ctx.json({ success: true, post: updated });
    })
  .delete("/:id{[a-zA-Z0-9]+}",
    async (ctx) => {
      const user = ctx.get("user")
      if (!user) { throw new Error("Unauthorized") }

      const postId = ctx.req.param('id');
      const deleted = await deletePost(postId, user.id);
      return ctx.json({ success: true, post: deleted });
    })
