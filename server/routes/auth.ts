import { z } from "zod";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { APIError, type User } from "better-auth";

import { db } from "../db";
import { auth } from "../auth";
import { updateUserSchema } from "../schemas/accounts";

const signUpSchema = z.object({
  name: z.string().min(3).max(20),
  email: z.email(),
  password: z.string().min(8)
});
const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8)
});

export const authRoute = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null
  }
}>()
  .get("/me",
    async (ctx) => {
      const currentUser = ctx.get("user")
      if (!currentUser?.id) {
        ctx.status(401)
        return ctx.json({ "message": "Unauthorized" })
      }
      return ctx.json(user, 200)
    })
  .post("/signin", zValidator("json", loginSchema), async (ctx) => {
    const { email, password } = ctx.req.valid("json");
    try {
      const resp = await auth.api.signInEmail({
        body: {
          email, password
        },
        returnHeaders: true,
        asResponse: true
      });
      const respClone = resp.clone();
      const respJson = await respClone.json();
      if (respJson.user?.isActive === false) {
        return ctx.json({ "code": 401, "message": "Your account has been deactivated" }, 401)
      }
      return resp;
    } catch (e) {
      if (e instanceof APIError && e.body !== null) {
        if (e.body?.code == auth.$ERROR_CODES.USER_EMAIL_NOT_FOUND) {
          return ctx.json({ "message": "Email not found. Please Signup first" }, 404)
        }
      }
      return ctx.json({ "code": 401, "message": "Invalidcredentials" }, 401)
    }
  })
  .post("/signout", async (ctx) => {
    try {
      const resp = await auth.api.signOut({
        headers: ctx.req.header(),
      });
      return ctx.json(resp)
    } catch (e) {
      console.error(e);
      return ctx.json({ "message": "Invalidcredentials" }, 401)
    }
  })
  .post(
    "/signup",
    zValidator("json", signUpSchema),
    async (ctx) => {
      const { name, email, password } = ctx.req.valid("json");
      try {
        const newUserResp = await auth.api.signUpEmail({
          body: {
            name,
            email,
            password,
            // phone: user.phone
          },
          returnHeaders: true,
          asResponse: true
        });
        if (newUserResp.ok) {
          const newUser = (await newUserResp.json()) as { token: string, user: User }
          return ctx.json({ success: true, user: newUser.user })
        } else {
          return ctx.json({ success: false, error: newUserResp.statusText })
        }
      } catch (e) {
        console.error(e);
        if (e instanceof APIError && e.body !== null) {
          if (e.body?.code == auth.$ERROR_CODES.USER_ALREADY_EXISTS || e.body?.code === auth.$ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL) {
            return ctx.json({ "message": "User with this email already exists" }, 401)
          }
        }
        return ctx.json({ "message": "Invalidcredentials" }, 401)
      }
    })
