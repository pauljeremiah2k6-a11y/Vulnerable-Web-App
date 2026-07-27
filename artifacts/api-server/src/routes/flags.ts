/**
 * VULNLAB — Flags Route
 * Returns all flag definitions with earned status for the current session.
 */

import { Router, type IRouter } from "express";
import { FLAG_DEFINITIONS, getEarnedFlags } from "../lib/flags";

const router: IRouter = Router();

router.get("/flags", async (req, res): Promise<void> => {
  const earnedNames = await getEarnedFlags(req.session.id);
  const earnedSet = new Set(earnedNames);

  // Also check earned flag values from the earned_flags table (to get earnedAt)
  const { db } = await import("@workspace/db");
  const { vulnlabEarnedFlagsTable } = await import("@workspace/db");
  const { eq } = await import("drizzle-orm");

  const earnedRows = await db
    .select()
    .from(vulnlabEarnedFlagsTable)
    .where(eq(vulnlabEarnedFlagsTable.sessionId, req.session.id));

  const earnedMap = new Map(earnedRows.map((r) => [r.flagName, r.earnedAt]));

  const flags = FLAG_DEFINITIONS.map((def) => ({
    name: def.name,
    description: def.description,
    difficulty: def.difficulty,
    hint: def.hint,
    earned: earnedSet.has(def.name),
    earnedAt: earnedMap.has(def.name) ? earnedMap.get(def.name)!.toISOString() : null,
    value: earnedSet.has(def.name) ? def.name : null,
  }));

  res.json(flags);
});

export default router;
