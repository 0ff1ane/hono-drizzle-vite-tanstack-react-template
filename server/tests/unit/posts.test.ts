import type { User } from "better-auth";
import { runMigrations, clearDb } from '../migrate'
import { auth } from '../../auth'
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { addPost, deletePost, getPostById, listPosts, updatePost } from "@server/services/posts";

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
        email: "testworkprogress@test.com",
        password: "testpassword133",
      }
    });
    otherUser = signUpRespOtherUser.user;

    // Create a test lead for work progress
    const testPost = await addPost({
      title: "post title",
      content: "some post content which should be valid",
    }, user);
    testPostId = testPost.id;
  });

  afterAll(async () => {
    await clearDb();
  });

  test("list work progress - empty initially", async () => {
    const postsList = await listPosts(user.id);
    expect(postsList.length).toBe(1);
  });

  test("add post", async () => {
    const newPost = await addPost({
      title: "daily diary",
      content: "lorem ipsum ipsum to get 20 chars",
    }, user);

    expect(newPost.id).toBeDefined();
    expect(newPost.title).toBe("daily diary");
    expect(newPost.content).toBe("lorem ipsum ipsum to get 20 chars");
    expect(newPost.authorId).toBe(user.id);
    expect(newPost.createdAt).toBeDefined();
    expect(newPost.updatedAt).toBeDefined();
  });

  test("list posts - after creation", async () => {
    const postsList = await listPosts(user.id);
    expect(postsList.length).toBe(2);
  });

  test("get post by id", async () => {
    const post = await getPostById(testPostId, user.id);

    expect(post).toBeDefined();
    expect(post?.id).toBe(testPostId);
    expect(post?.content).toBe("some post content which should be valid");
    expect(post?.authorId).toBe(user.id);
    expect(post?.createdAt).toBeDefined();
    expect(post?.updatedAt).toBeDefined();
  });

  test("any other user cannot get post by id", async () => {
    const post = await getPostById(testPostId, otherUser.id);
    expect(post).toBeUndefined();
  });

  test("update post", async () => {
    const updated = await updatePost(testPostId, {
      id: testPostId,
      title: "updated title",
      content: "updated post content long enough to get 20 chars",
    }, user.id);

    expect(updated.id).toBe(testPostId);
    expect(updated.title).toBe("updated title");
    expect(updated.content).toBe("updated post content long enough to get 20 chars");
    expect(updated.authorId).toBe(user.id);
    expect(updated.createdAt).toBeDefined();
    expect(updated.updatedAt).toBeDefined();
  });

  test("any other user cannot update post", async () => {
    const updated = await updatePost(testPostId, {
      id: testPostId,
      title: "updated title",
      content: "updated post content long enough to get 20 chars",
    }, otherUser.id);

    expect(updated).toBe(undefined);
  });


  test("delete post", async () => {
    // Create a new post to delete
    const newPost = await addPost({
      title: "post to delete",
      content: "content of post to delete. goodbye world",
    }, user);

    expect(newPost.id).toBeDefined();

    const deletedPost = await deletePost(newPost.id, user.id);
    expect(deletedPost.id).toBe(newPost.id);

    // Verify it's deleted
    const post = await getPostById(newPost.id, user.id);
    expect(post).toBeUndefined();
  });

  test("any other user cannot delete post", async () => {
    const deletedPost = await deletePost(testPostId, otherUser.id);
    expect(deletedPost).toBe(undefined);
  });
});
