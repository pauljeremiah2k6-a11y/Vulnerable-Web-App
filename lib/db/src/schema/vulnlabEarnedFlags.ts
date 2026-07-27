import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const vulnlabEarnedFlagsTable = pgTable("vulnlab_earned_flags", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  flagName: text("flag_name").notNull(),
  earnedAt: timestamp("earned_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VulnlabEarnedFlag = typeof vulnlabEarnedFlagsTable.$inferSelect;
