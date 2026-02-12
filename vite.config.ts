/// <reference types="vitest/config" />

import { resolve } from "node:path";
import devServer, { defaultOptions } from "@hono/vite-dev-server";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import viteCompression from "vite-plugin-compression";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { analyzer } from "vite-bundle-analyzer";
import "dotenv/config";

const port = process.env.NODE_SERVER_PORT
  ? Number.parseInt(process.env.NODE_SERVER_PORT, 10)
  : 3000;
const host = process.env.NODE_SERVER_HOST || "localhost";

const ssrBuild = {
  outDir: "dist/server",
  ssrEmitAssets: false,
  copyPublicDir: false,
  emptyOutDir: false,
  rollupOptions: {
    input: resolve(__dirname, "./entry-server.tsx"),
    output: {
      entryFileNames: "index.js",
      chunkFileNames: "assets/[name]-[hash].js",
      assetFileNames: "assets/[name]-[hash][extname]",
    },
    external: ['node:path']
  },
  ssr: true,
  cssCodeSplit: true,
};

const clientBuild = {
  outDir: "dist/client",
  copyPublicDir: true,
  emptyOutDir: true,
  rollupOptions: {
    treeshake: true,
    input: resolve(__dirname, "./entry-client.tsx"),
    output: {
      entryFileNames: "static/[name].js",
      chunkFileNames: "static/[name]-[hash].js",
      assetFileNames: "static/[name]-[hash][extname]",
      manualChunks: {
        ui: [
          "@mantine/core",
          "@mantine/notifications",
        ],
        icons: [
          "lucide-react"
        ]
      },
    },
    external: ['node:path']
  },
  manifest: true,
  cssCodeSplit: true,
};

export default defineConfig(({ mode }) => {
  return {
    plugins: [
      tanstackRouter({
        autoCodeSplitting: true,
        routesDirectory: "frontend/src/routes",
        generatedRouteTree: "frontend/src/routeTree.gen.ts"
      }),
      viteReact({
        babel: {
          plugins: ["babel-plugin-react-compiler"],
        },
      }),
      ViteImageOptimizer({
        png: { quality: 80 },
        jpeg: { quality: 75 },
        webp: { quality: 80 },
        avif: { quality: 70 },
      }),
      viteCompression({
        algorithm: 'gzip',
        ext: '.gz',
        threshold: 10240,
        deleteOriginFile: false,
      }),
      viteCompression({
        algorithm: 'brotliCompress',
        ext: '.br',
        threshold: 10240,
        deleteOriginFile: false,
      }),
      tailwindcss(),
      devServer({
        entry: "./entry-server.tsx",
        injectClientScript: false,
        exclude: [
          /^\/src\/.+/, // Allow Vite to handle /src/ requests
          ...defaultOptions.exclude,
        ],
      }),
      // Add bundle analyzer only when --analyze flag is used
      ...(process.argv.includes("--analyze") ? [analyzer()] : []),
    ],
    build: mode === "client" ? clientBuild : ssrBuild,
    // define: process.env.VITEST ? {} : { global: 'window' },
    test: {
      globals: true,
      environment: "happy-dom",
      setupFiles: 'frontend/tests/setup.ts',
    },
    resolve: {
      alias: {
        "@server": resolve(__dirname, "./server"),
        "@": resolve(__dirname, "./frontend/src"),
      },
    },
    server: {
      host,
      port,
    },
    // Ensure proper dev server handling
    optimizeDeps: {
      include: ["react", "react-dom", "@tanstack/react-router"],
      exclude: ["web-vitals"],
    },
  };
});
