import type { User } from "better-auth";
import { testClient } from 'hono/testing';
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { runMigrations, clearDb } from '../migrate'
import app from "@server/../entry-server";
import type { ApiRoutes } from "@server/api";
import { addPost } from "@server/services/posts";
import { auth } from '../../auth'

let user: User = {
  id: "invalid",
  name: "invalid",
  email: "invalid",
  emailVerified: false,
  createdAt: new Date(),
  updatedAt: new Date()
};

let otherUser: User = {
  id: "invalid",
  name: "invalid",
  email: "invalid",
  emailVerified: false,
  createdAt: new Date(),
  updatedAt: new Date()
};


const client = testClient<ApiRoutes>(app);
let cookies: string | null = null;
let testPostId: string;

describe("Posts CRUD tests", () => {
  beforeAll(async () => {
    await clearDb();
    await runMigrations();
    const signUpResp = await auth.api.signUpEmail({
      body: {
        name: "testuser",
        email: "testuser@test.com",
        password: "testpassword122",
      }
    });
    user = signUpResp.user;
    const signUpRespOtherUser = await auth.api.signUpEmail({
      body: {
        name: "otheruser",
        email: "otheruser@test.com",
        password: "testpassword133",
      }
    });
    otherUser = signUpRespOtherUser.user;

    // Create a test lead for work progress
    const testPost = await addPost({
      title: "post title",
      content: "some post content long enough to get 20 chars",
    }, user);
    testPostId = testPost.id;

    const signinRes = await client.api.auth.signin.$post({
      json: {
        email: "testuser@test.com",
        password: "testpassword122",
      }
    }, {
      init: {
        credentials: 'include',
      },
    });
    cookies = signinRes.headers.get('set-cookie');
  });

  afterAll(async () => {
    await clearDb();
  });

  test("list work progress without auth", async () => {
    const res = await client.api.posts.$get();
    expect(res.status).toBe(500);
  });

  test("list work progress with auth", async () => {

    const res = await client.api.posts.$get({}, { headers: { Cookie: cookies ?? "" } });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.posts.length).toEqual(1)
  });

  test("add post", async () => {
    const res = await client.api.posts.$post(
      {
        json: {
          title: "daily diary",
          content: "lorem ipsum ipsum. adding a new post",
        }
      },
      {
        headers: {
          Cookie: cookies ?? "",
        },
      })
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json).toHaveProperty("post");
    if ("post" in json) {
      expect(json.post.id).toBeDefined();
      expect(json.post.title).toBe("daily diary");
      expect(json.post.content).toBe("lorem ipsum ipsum. adding a new post");
      expect(json.post.authorId).toBe(user.id);
      expect(json.post.createdAt).toBeDefined();
      expect(json.post.updatedAt).toBeDefined();
    }
  });


  test("update post", async () => {
    const res = await client.api.posts[":id{[a-zA-Z0-9]+}"].$put(
      {
        param: { id: testPostId },
        json: {
          id: testPostId,
          title: "new title update",
          content: "lets write a new post with interesting content?"
        }
      },
      {
        headers: {
          Cookie: cookies ?? "",
        },
      })
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json).toHaveProperty("post");
    if ("post" in json) {
      expect(json.post.id).toBe(testPostId);
      expect(json.post.title).toBe("new title update");
      expect(json.post.content).toBe("lets write a new post with interesting content?");
      expect(json.post.authorId).toBe(user.id);
      expect(json.post.createdAt).toBeDefined();
      expect(json.post.updatedAt).toBeDefined();
    }

  });

  test("delete post", async () => {
    const res = await client.api.posts[":id{[a-zA-Z0-9]+}"].$delete(
      {
        param: { id: testPostId },
      },
      {
        headers: {
          Cookie: cookies ?? "",
        },
      })
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json).toHaveProperty("post");
    if ("post" in json) {
      expect(json.post.id).toBe(testPostId);
      expect(json.post.title).toBe("new title update");
      expect(json.post.content).toBe("lets write a new post with interesting content?");
      expect(json.post.authorId).toBe(user.id);
      expect(json.post.createdAt).toBeDefined();
      expect(json.post.updatedAt).toBeDefined();
    }
  });
});
