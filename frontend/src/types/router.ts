import type { QueryClient } from "@tanstack/react-query";

export interface RouterContext {
	head: string;
	appCssHrefs: string[];
	queryClient?: QueryClient;
}
