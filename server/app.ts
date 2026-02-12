import { Hono } from "hono";

import { auth } from "./auth";
import { authRoute } from "./routes/auth";
import { postsRoute } from "./routes/posts";

const app = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null
  }
}>();

app.use("*", async (ctx, next) => {
  const session = await auth.api.getSession({ headers: ctx.req.raw.headers });

  if (!session || session.user.isActive === false) {
    ctx.set("user", null);
    ctx.set("session", null);
    await next();
    return;
  }

  ctx.set("user", session.user);
  ctx.set("session", session.session);
  await next();
});


export const apiRoutes = app
  .basePath("/api")
  .route("/auth", authRoute)
  .route("/posts", postsRoute)
