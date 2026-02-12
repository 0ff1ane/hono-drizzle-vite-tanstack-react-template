import "dotenv/config";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";

import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serveStatic } from "hono/bun";
import { compress } from "hono/compress";
import { secureHeaders } from "hono/secure-headers";
import {
  createRequestHandler,
  RouterServer,
  renderRouterToString,
} from "@tanstack/react-router/ssr/server";

import { apiRoutes } from "@server/app.ts";
import type { auth } from "@server/auth/index.ts";
import { createRouter } from "./frontend/src/router.tsx";

interface ViteManifestChunk {
  file: string;
  assets?: string[];
  css?: string[];
}

type ViteManifest = Record<string, ViteManifestChunk>;

let cachedProdAppCssHrefs: string[] | null = null;

function getProdAppCssHrefs(): string[] {
  if (cachedProdAppCssHrefs) return cachedProdAppCssHrefs;

  try {
    const manifestPath = resolve(
      process.cwd(),
      "dist/client/.vite/manifest.json",
    );
    const raw = readFileSync(manifestPath, "utf8");
    const manifest = JSON.parse(raw) as ViteManifest;
    const entry = manifest["entry-client.tsx"];

    if (!entry) {
      console.warn(
        "Could not find ./entry-client.tsx in Vite manifest. CSS will not be linked.",
      );
      cachedProdAppCssHrefs = [];
      return cachedProdAppCssHrefs;
    }

    const cssFiles = new Set<string>();
    for (const href of entry.css ?? []) {
      if (href.endsWith(".css")) cssFiles.add(href);
    }
    for (const href of entry.assets ?? []) {
      if (href.endsWith(".css")) cssFiles.add(href);
    }

    cachedProdAppCssHrefs = Array.from(cssFiles).map((file) =>
      file.startsWith("/") ? file : `/${file}`,
    );
    return cachedProdAppCssHrefs;
  } catch (error) {
    console.warn("Failed to read Vite manifest for CSS assets:", error);
    cachedProdAppCssHrefs = [];
    return cachedProdAppCssHrefs;
  }
}

function getAppCssHrefs(): string[] {
  if (process.env.NODE_ENV === "production") {
    return getProdAppCssHrefs();
  }

  // In dev we want SSR to include immediate styling.
  return ["/frontend/src/styles.css"];
}

const port = process.env.NODE_SERVER_PORT
  ? Number.parseInt(process.env.NODE_SERVER_PORT, 10)
  : 3000;
const host = process.env.NODE_SERVER_HOST || "localhost";

const app = new Hono<{
  Variables: {
    user: typeof auth.$Infer.Session.user | null;
    session: typeof auth.$Infer.Session.session | null;
  };
}>();

// Security headers
app.use(secureHeaders());

// Logger - only in development or for API routes
if (!import.meta.env.PROD) {
  app.use(logger());
}

// CORS - scope to /api and configure via environment variable
const allowedOrigin = process.env.CORS_ORIGIN || "*";
app.use(
  "/api/*",
  cors({
    origin: allowedOrigin,
    credentials: allowedOrigin !== "*",
  }),
);

// Setup API routes
app.route("/", apiRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(compress());

  app.use(
    "/*",
    serveStatic({
      root: "./dist/client",
      precompressed: true,
      onFound: (_path, c) => {
        c.header("Cache-Control", `public, immutable, max-age=3600`);
      },
    }),
  );
}

app.use("*", async (c) => {
  const appCssHrefs = getAppCssHrefs();

  const handler = createRequestHandler({
    request: c.req.raw,
    createRouter: () => {
      return createRouter({
        head: "",
        appCssHrefs,
      });
    },
  });

  return await handler(({ responseHeaders, router }) => {
    try {
      return renderRouterToString({
        responseHeaders,
        router,
        children: <RouterServer router={router} />,
      });
    } catch (error) {
      console.error(error);
      return new Promise(() => ({ responseHeaders, router }));
    }
  });
});

// Start server in both development and production
if (process.env.NODE_ENV === "production") {
  Bun.serve({
    fetch: app.fetch,
    port: port,
    hostname: host,
  });
}

export default app;
