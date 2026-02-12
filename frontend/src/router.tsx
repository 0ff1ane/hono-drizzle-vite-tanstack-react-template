import { BProgress } from "@bprogress/core";
import type { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanstackRouter } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";
import type { RouterContext } from "./types/router";

export interface CreateRouterOptions {
	head?: string;
	appCssHrefs?: string[];
	queryClient?: QueryClient;
}

export function createRouter(options: CreateRouterOptions = {}) {
	const context: RouterContext = {
		head: options.head ?? "",
		appCssHrefs: options.appCssHrefs ?? [],
		queryClient: options.queryClient ?? undefined,
	};

	const router = createTanstackRouter({
		routeTree,
		context,
		defaultPreload: "intent",
		scrollRestoration: true,
		defaultStructuralSharing: true,
		defaultPreloadStaleTime: 0,
	});
	BProgress.configure({
		showSpinner: false,
	});
	router.subscribe("onBeforeLoad", ({ fromLocation, pathChanged }) => {
		// Don't show the progress bar on initial page load, seems like the onLoad event doesn't fire in that case
		if (fromLocation && pathChanged) {
			BProgress.start();
		}
	});
	router.subscribe("onLoad", () => {
		BProgress.done();
	});
	return router;
}

// Register the router instance for type safety
declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createRouter>;
	}
}
