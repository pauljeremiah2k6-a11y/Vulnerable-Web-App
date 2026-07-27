/**
 * VULNLAB — Authentication Routes
 *
 * INTENTIONAL VULNERABILITIES:
 *   Low:    SQL injection via raw string concatenation in login query
 *   Medium: Basic single-quote stripping — bypass with UNION or double-quote tricks
 *   High:   Parameterized queries (secure)
 *
 * Exploitation examples (Low/Medium difficulty):
 *   username: admin' --
 *   username: ' OR '1'='1' --
 *   username: ' OR 1=1 --
 */

import { Router, type IRouter } from "express";
import { pool, db } from "@workspace/db";
import { vulnlabUsersTable } from "@workspace/db";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { awardFlag } from "../lib/flags";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// ── Register ─────────────────────────────────────────────────────────────────
router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, email, password, bio } = parsed.data;

  // Check duplicate username — use parameterized (registration is not a vulnerability target)
  const existing = await db
    .select()
    .from(vulnlabUsersTable)
    .where(eq(vulnlabUsersTable.username, username));

  if (existing.length > 0) {
    res.status(400).json({ error: "Username already taken" });
    return;
  }

  const [user] = await db
    .insert(vulnlabUsersTable)
    .values({
      username,
      email,
      password, // stored in plaintext intentionally
      bio: bio ?? null,
    })
    .returning();

  req.session.userId = user.id;

  res.status(201).json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      role: user.role,
      secretNote: user.secretNote,
      createdAt: user.createdAt.toISOString(),
    },
    message: "Registered successfully",
    flag: null,
  });
});

// ── Login ─────────────────────────────────────────────────────────────────────
router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { username, password } = parsed.data;
  const difficulty: string = req.session.difficulty ?? "low";

  let rows: any[] = [];
  let sqlInjectionDetected = false;

  try {
    if (difficulty === "low") {
      // ═══════════════════════════════════════════════════════════════════
      // INTENTIONALLY VULNERABLE — SQL Injection (Low)
      // No sanitisation whatsoever. String concatenation directly into query.
      // Bypass: username = admin' --
      // ═══════════════════════════════════════════════════════════════════
      const query = `SELECT * FROM vulnlab_users WHERE username='${username}' AND password='${password}'`;
      const result = await pool.query(query);
      rows = result.rows;

      // Detect SQL injection patterns for flag award
      if (/['";]|--|\/\*|OR\s+|UNION\s+|SELECT\s+/i.test(username + password)) {
        sqlInjectionDetected = true;
      }
    } else if (difficulty === "medium") {
      // ═══════════════════════════════════════════════════════════════════
      // INTENTIONALLY VULNERABLE — SQL Injection (Medium)
      // Single quotes are escaped, but UNION-based injection still works.
      // Bypass: username = x' UNION SELECT 1,'admin','admin@test.com',NULL,NULL,NULL,'admin','FLAG HERE',NOW() --
      // Note: doubling '' prevents basic ' OR '1'='1' but not UNION attacks.
      // ═══════════════════════════════════════════════════════════════════
      const safeUser = username.replace(/'/g, "''");
      const safePass = password.replace(/'/g, "''");
      const query = `SELECT * FROM vulnlab_users WHERE username='${safeUser}' AND password='${safePass}'`;
      const result = await pool.query(query);
      rows = result.rows;

      if (/UNION\s+|--|\/\*|SELECT\s+/i.test(username + password)) {
        sqlInjectionDetected = true;
      }
    } else {
      // HIGH — parameterized query (secure)
      const result = await pool.query(
        "SELECT * FROM vulnlab_users WHERE username = $1 AND password = $2",
        [username, password],
      );
      rows = result.rows;
    }
  } catch (err: any) {
    // SQL errors often reveal db structure — intentional on low difficulty
    if (difficulty === "low" || difficulty === "medium") {
      res.status(401).json({
        error: "Login failed",
        sqlError: err.message, // intentional info disclosure
      });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
    return;
  }

  if (rows.length === 0) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const user = rows[0];
  req.session.userId = user.id;

  let flag: string | null = null;
  if (sqlInjectionDetected) {
    await awardFlag(req.session.id, "FLAG{sql_injection_bypass}");
    flag = "FLAG{sql_injection_bypass}";
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatarUrl: user.avatar_url,
      role: user.role,
      secretNote: user.secret_note,
      createdAt: new Date(user.created_at).toISOString(),
    },
    message: "Logged in successfully",
    flag,
  });
});

// ── Logout ────────────────────────────────────────────────────────────────────
router.post("/auth/logout", (req, res): void => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

// ── Me ────────────────────────────────────────────────────────────────────────
router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db
    .select()
    .from(vulnlabUsersTable)
    .where(eq(vulnlabUsersTable.id, req.session.userId));

  if (!user) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    secretNote: user.secretNote,
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
