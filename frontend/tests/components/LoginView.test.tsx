import { describe, it, expect } from "bun:test";
import { render, screen } from "@testing-library/react";
import { RouterProvider } from "@tanstack/react-router";

import { createRouterWithComponent } from "../router-utils";
import LoginView from "@/components/login/login-view";

describe("Nav Link", () => {
  it("should highlight when the nav link when is the current page link", async () => {
    const router = createRouterWithComponent(<LoginView />);
    // Mock server mode
    router.isServer = true;
    await router.load();
    const page = render(<RouterProvider router={router} />);

    // uncomment this to view the rendered page
    // page.debug();

    expect(
      await screen.findByText("Welcome to Hono React Tanstack Template!"),
    ).toBeDefined();
    expect(await screen.findByText("Sign in")).toBeDefined();
    expect(
      await screen.findByText("Don't have an account? Sign up"),
    ).toBeDefined();
  });
});
