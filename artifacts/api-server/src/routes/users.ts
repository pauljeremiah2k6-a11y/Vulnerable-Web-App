/**
 * VULNLAB — User Routes
 *
 * INTENTIONAL VULNERABILITIES:
 *   Low:    No authentication check on GET /users/:id — anyone (even unauthenticated) can view any profile
 *   Medium: Auth required, but no ownership check — any logged-in user can view any profile (IDOR)
 *   High:   Auth required, ownership checked, but type-coercion bypass exists:
 *           req.session.userId == id (loose equality) allows "1 " or "01" to match
 *
 * Exploitation:
 *   Navigate to /users/2, /users/3, etc. to view other users' secret notes and plaintext passwords (admin panel)
 */

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { vulnlabUsersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { awardFlag } from "../lib/flags";

const router: IRouter = Router();

// ── List users ────────────────────────────────────────────────────────────────
router.get("/users", async (req, res): Promise<void> => {
  const users = await db
    .select({
      id: vulnlabUsersTable.id,
      username: vulnlabUsersTable.username,
      email: vulnlabUsersTable.email,
      bio: vulnlabUsersTable.bio,
      avatarUrl: vulnlabUsersTable.avatarUrl,
      role: vulnlabUsersTable.role,
      secretNote: vulnlabUsersTable.secretNote,
      createdAt: vulnlabUsersTable.createdAt,
    })
    .from(vulnlabUsersTable)
    .orderBy(vulnlabUsersTable.id);

  res.json(
    users.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    })),
  );
});

// ── Get user by ID ────────────────────────────────────────────────────────────
router.get("/users/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const difficulty: string = req.session.difficulty ?? "low";

  // ═══════════════════════════════════════════════════════════════════════
  // INTENTIONAL IDOR VULNERABILITY
  // Low:    No auth check at all
  // Medium: Auth required but no ownership check (classic IDOR)
  // High:   Ownership check with loose == (type coercion bypass)
  // ═══════════════════════════════════════════════════════════════════════
  if (difficulty === "medium" || difficulty === "high") {
    if (!req.session.userId) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
  }

  if (difficulty === "high") {
    // Loose equality — intentional bypass: "1 " == 1 is true in JS
    // eslint-disable-next-line eqeqeq
    if (req.session.userId != id) {
      res.status(403).json({ error: "Access denied: you can only view your own profile" });
      return;
    }
  }

  const [user] = await db
    .select()
    .from(vulnlabUsersTable)
    .where(eq(vulnlabUsersTable.id, id));

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  // Award IDOR flag if viewing someone else's profile while logged in
  if (req.session.userId && req.session.userId !== id) {
    await awardFlag(req.session.id, "FLAG{idor_user_data_exposed}");
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    secretNote: user.secretNote, // intentionally exposed
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
