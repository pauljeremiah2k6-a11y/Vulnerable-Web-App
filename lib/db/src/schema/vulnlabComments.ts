import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const vulnlabCommentsTable = pgTable("vulnlab_comments", {
  id: serial("id").primaryKey(),
  author: text("author").notNull(),
  content: text("content").notNull(), // stored as-is – intentionally XSS-vulnerable on Low
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VulnlabComment = typeof vulnlabCommentsTable.$inferSelect;
