/**
 * VULNLAB — Search Route (Reflected XSS)
 *
 * INTENTIONAL VULNERABILITIES:
 *   Low:    Query parameter reflected verbatim in htmlSnippet with no encoding
 *   Medium: Only <script> tags stripped — event-handler XSS still works
 *   High:   Full HTML entity encoding (secure)
 *
 * Exploitation:
 *   Low:    ?q=<script>alert(1)</script>
 *   Medium: ?q=<img src=x onerror=alert(document.cookie)>
 *   High:   No bypass
 *
 * The frontend renders htmlSnippet with dangerouslySetInnerHTML — this is
 * the intentional sink that makes reflected XSS exploitable.
 */

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { vulnlabUsersTable } from "@workspace/db";
import { like, or } from "drizzle-orm";
import { awardFlag } from "../lib/flags";

const router: IRouter = Router();

function htmlEncode(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function stripScriptTags(str: string): string {
  return str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
}

router.get("/search", async (req, res): Promise<void> => {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const difficulty: string = req.session.difficulty ?? "low";

  // Search users by username or email (parameterized — the DB query itself is safe)
  const results = await db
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
    .where(
      or(
        like(vulnlabUsersTable.username, `%${q}%`),
        like(vulnlabUsersTable.email, `%${q}%`),
      ),
    );

  // ═══════════════════════════════════════════════════════════════════════
  // INTENTIONAL REFLECTED XSS: the query string is embedded in htmlSnippet
  // Low:    raw reflection — no encoding
  // Medium: <script> tags stripped but event handlers pass through
  // High:   fully encoded — secure
  // ═══════════════════════════════════════════════════════════════════════
  let safeQ: string;
  if (difficulty === "high") {
    safeQ = htmlEncode(q);
  } else if (difficulty === "medium") {
    safeQ = stripScriptTags(q);
  } else {
    safeQ = q; // raw — vulnerable to XSS
  }

  const htmlSnippet = `<p>Search results for: <strong>${safeQ}</strong> — ${results.length} user(s) found</p>`;

  // Award flag if XSS chars detected
  if (/<[a-z][\s\S]*>/i.test(q) && difficulty !== "high") {
    await awardFlag(req.session.id, "FLAG{reflected_xss_in_search}");
  }

  res.json({
    query: q,
    results: results.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    })),
    htmlSnippet,
  });
});

export default router;
