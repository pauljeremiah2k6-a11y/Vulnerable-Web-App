/**
 * VULNLAB — Admin Routes
 *
 * THIS PANEL IS INTENTIONALLY HIDDEN — not linked from any UI.
 * Discoverable via directory brute-forcing tools (gobuster, ffuf, dirb).
 * Protected by weak hardcoded password: admin123
 *
 * INTENTIONAL VULNERABILITIES:
 *
 * 1. Weak authentication — single hardcoded password "admin123" in query param
 *
 * 2. OS Command Injection (POST /admin/ping):
 *    Low:    Raw exec — no sanitisation
 *            Bypass: 8.8.8.8; cat /etc/passwd
 *                    8.8.8.8 && whoami
 *                    8.8.8.8 | id
 *    Medium: Strips ; | & but backtick/subshell bypass works
 *            Bypass: 8.8.8.8`whoami`
 *                    8.8.8.8$(cat /etc/passwd)
 *    High:   IP validation regex but newline injection bypasses it
 *            Bypass: "8.8.8.8\nwhoami" (URL-encode the newline)
 *
 * Flag: FLAG{admin_panel_discovered} — awarded on any successful admin access
 */

import { Router, type IRouter } from "express";
import { exec } from "child_process";
import { promisify } from "util";
import { db } from "@workspace/db";
import { vulnlabUsersTable, vulnlabCommentsTable } from "@workspace/db";
import { PingHostBody, ListAdminUsersQueryParams, GetAdminStatsQueryParams } from "@workspace/api-zod";
import { awardFlag } from "../lib/flags";

const router: IRouter = Router();
const execAsync = promisify(exec);

const ADMIN_PASSWORD = "admin123"; // intentionally weak hardcoded password

function checkAdminAuth(password: string | undefined): boolean {
  return password === ADMIN_PASSWORD;
}

// ── Admin: list users with plaintext passwords ────────────────────────────────
router.get("/admin/users", async (req, res): Promise<void> => {
  const params = ListAdminUsersQueryParams.safeParse(req.query);
  const password = params.success ? params.data.password : undefined;

  if (!checkAdminAuth(password)) {
    res.status(403).json({ error: "Forbidden — provide correct admin password" });
    return;
  }

  await awardFlag(req.session.id, "FLAG{admin_panel_discovered}");

  const users = await db
    .select()
    .from(vulnlabUsersTable)
    .orderBy(vulnlabUsersTable.id);

  res.json(
    users.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      password: u.password, // plaintext exposure — intentional
      secretNote: u.secretNote,
    })),
  );
});

// ── Admin: stats ──────────────────────────────────────────────────────────────
router.get("/admin/stats", async (req, res): Promise<void> => {
  const params = GetAdminStatsQueryParams.safeParse(req.query);
  const password = params.success ? params.data.password : undefined;

  if (!checkAdminAuth(password)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  await awardFlag(req.session.id, "FLAG{admin_panel_discovered}");

  const users = await db.select().from(vulnlabUsersTable);
  const comments = await db.select().from(vulnlabCommentsTable);

  res.json({
    totalUsers: users.length,
    totalComments: comments.length,
    serverInfo: `VulnLab v1.0 — Node.js ${process.version} — Running on ${process.platform}`,
    flag: "FLAG{admin_panel_discovered}",
  });
});

// ── Admin: ping (OS command injection) ────────────────────────────────────────
router.post("/admin/ping", async (req, res): Promise<void> => {
  const parsed = PingHostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing host parameter" });
    return;
  }

  const { host } = parsed.data;
  const difficulty: string = req.session.difficulty ?? "low";

  let flag: string | null = null;

  // Detect command injection patterns
  const injectionPattern = /[;&|`$()\\n\r]/;
  if (injectionPattern.test(host)) {
    await awardFlag(req.session.id, "FLAG{os_command_injection}");
    flag = "FLAG{os_command_injection}";
  }

  try {
    let output: string;

    if (difficulty === "low") {
      // ═══════════════════════════════════════════════════════════════════
      // INTENTIONALLY VULNERABLE — Raw exec, no sanitisation
      // Bypass: 8.8.8.8; cat /etc/passwd
      //         8.8.8.8 && whoami
      //         8.8.8.8 | id
      // ═══════════════════════════════════════════════════════════════════
      const { stdout, stderr } = await execAsync(`ping -c 2 ${host}`, { timeout: 8000 });
      output = stdout || stderr;
    } else if (difficulty === "medium") {
      // ═══════════════════════════════════════════════════════════════════
      // INTENTIONALLY VULNERABLE — Strips common separators but misses
      // backtick and $() subshell substitution
      // Bypass: 8.8.8.8`whoami`
      //         8.8.8.8$(id)
      // ═══════════════════════════════════════════════════════════════════
      const sanitized = host.replace(/[;&|]/g, "");
      const { stdout, stderr } = await execAsync(`ping -c 2 ${sanitized}`, { timeout: 8000 });
      output = stdout || stderr;
    } else {
      // ═══════════════════════════════════════════════════════════════════
      // HIGH — Validates IPv4 format but newline injection can bypass
      // the regex check by injecting after a valid IP:
      // Bypass (URL-encoded): 8.8.8.8%0Aid  (newline + id command)
      // The regex only validates the first line.
      // ═══════════════════════════════════════════════════════════════════
      const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
      const firstLine = host.split(/[\n\r]/)[0];
      if (!ipRegex.test(firstLine)) {
        res.json({ output: "Error: Invalid IP address format", flag: null });
        return;
      }
      const { stdout, stderr } = await execAsync(`ping -c 2 ${host}`, { timeout: 8000 });
      output = stdout || stderr;
    }

    res.json({ output: output || "No output", flag });
  } catch (err: any) {
    // Return error output — often contains useful info for injection
    const output = err.stdout || err.stderr || err.message || "Command failed";
    res.json({ output, flag });
  }
});

export default router;
