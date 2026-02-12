import { hc } from "hono/client";
import { queryOptions } from "@tanstack/react-query";
import type { ApiRoutes } from "@server/api";

export const api = hc<ApiRoutes>("/").api;

export async function getCurrentUserFn() {
  const res = await api.auth.me.$get();
  if (res.status !== 200) {
    throw new Error("server error");
  }
  const data = await res.json();
  return data;
}

export const userQueryOptions = queryOptions({
  queryKey: ["get-current-user"],
  queryFn: getCurrentUserFn,
  staleTime: Infinity,
});
