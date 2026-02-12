import { relations } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user as usersTable } from "./auth";

export const postsTable = pgTable(
  "posts",
  {
    id: text("id").primaryKey().$defaultFn(createId),
    title: text("title").notNull(),
    content: text("content").notNull(), // mail/message

    authorId: text("author_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().$onUpdate(() => (new Date()).toISOString()).notNull(),
  },
);
export const postsRelations = relations(postsTable, ({ one }) => ({
  author: one(usersTable)
}));
