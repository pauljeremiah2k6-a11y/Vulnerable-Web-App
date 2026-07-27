import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vulnlabUsersTable = pgTable("vulnlab_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(), // plain text – intentionally insecure for training
  email: text("email").notNull(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  role: text("role").notNull().default("user"),
  secretNote: text("secret_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertVulnlabUserSchema = createInsertSchema(vulnlabUsersTable).omit({
  id: true,
  createdAt: true,
});
export type InsertVulnlabUser = z.infer<typeof insertVulnlabUserSchema>;
export type VulnlabUser = typeof vulnlabUsersTable.$inferSelect;
