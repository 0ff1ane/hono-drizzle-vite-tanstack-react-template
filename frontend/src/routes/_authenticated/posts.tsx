import { createFileRoute } from "@tanstack/react-router";

import PostsView from "@/components/posts/posts-view";

export const Route = createFileRoute("/_authenticated/posts")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="h-full w-full flex flex-col items-center">
      <PostsView />
    </div>
  );
}
