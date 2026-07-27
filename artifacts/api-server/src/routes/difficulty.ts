/**
 * VULNLAB — Difficulty Routes
 * Controls the security level of all vulnerabilities (low / medium / high).
 */

import { Router, type IRouter } from "express";
import { SetDifficultyBody } from "@workspace/api-zod";

const router: IRouter = Router();

const DIFFICULTY_DESCRIPTIONS: Record<string, string> = {
  low: "All vulnerabilities fully enabled. No mitigations. Intended for beginners.",
  medium:
    "Basic mitigations in place — blacklist filtering, Content-Type checks. Can be bypassed with common techniques.",
  high: "Stronger mitigations with subtle flaws. Requires knowledge of bypass techniques.",
};

router.get("/difficulty", (req, res): void => {
  const level = req.session.difficulty ?? "low";
  res.json({
    level,
    description: DIFFICULTY_DESCRIPTIONS[level] ?? DIFFICULTY_DESCRIPTIONS.low,
  });
});

router.put("/difficulty", (req, res): void => {
  const parsed = SetDifficultyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const { level } = parsed.data;
  if (!["low", "medium", "high"].includes(level)) {
    res.status(400).json({ error: "Level must be low, medium, or high" });
    return;
  }

  req.session.difficulty = level as "low" | "medium" | "high";

  res.json({
    level,
    description: DIFFICULTY_DESCRIPTIONS[level],
  });
});

export default router;
