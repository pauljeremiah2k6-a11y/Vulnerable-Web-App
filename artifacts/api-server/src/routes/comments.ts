/**
 * VULNLAB — Comments Routes (Stored XSS)
 *
 * INTENTIONAL VULNERABILITIES:
 *   Low:    Content stored and returned as-is, no sanitisation
 *   Medium: Strips <script> tags but event-handler XSS still works
 *           e.g. <img src=x onerror="alert(1)">
 *   High:   Full HTML entity encoding (secure)
 *
 * Exploitation:
 *   Low:    <script>alert('XSS')</script>
 *   Medium: <img src=x onerror=alert(document.cookie)>
 *           <svg onload=alert(1)>
 *   High:   No bypass — properly escaped
 */

import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { vulnlabCommentsTable } from "@workspace/db";
import { PostCommentBody } from "@workspace/api-zod";
import { awardFlag } from "../lib/flags";
import { desc } from "drizzle-orm";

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
  // WEAK filter — strips <script> but misses event handlers, SVG, etc.
  return str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
}

// ── List comments ─────────────────────────────────────────────────────────────
router.get("/comments", async (req, res): Promise<void> => {
  const difficulty: string = req.session.difficulty ?? "low";

  const rows = await db
    .select()
    .from(vulnlabCommentsTable)
    .orderBy(desc(vulnlabCommentsTable.createdAt));

  res.json(
    rows.map((c) => {
      let content = c.content;

      if (difficulty === "medium") {
        content = stripScriptTags(content);
      } else if (difficulty === "high") {
        content = htmlEncode(content);
      }
      // Low: content returned raw (XSS payload intact)

      return {
        id: c.id,
        author: c.author,
        content,
        createdAt: c.createdAt.toISOString(),
      };
    }),
  );
});

// ── Post comment ──────────────────────────────────────────────────────────────
router.post("/comments", async (req, res): Promise<void> => {
  const parsed = PostCommentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { author, content } = parsed.data;
  const difficulty: string = req.session.difficulty ?? "low";

  // Store raw content regardless of difficulty — filtering happens on retrieval
  const [comment] = await db
    .insert(vulnlabCommentsTable)
    .values({ author, content })
    .returning();

  // Award flag if XSS payload detected (any HTML tags in content)
  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(content);
  if (hasHtmlTags && (difficulty === "low" || difficulty === "medium")) {
    await awardFlag(req.session.id, "FLAG{stored_xss_in_comments}");
  }

  let responseContent = comment.content;
  if (difficulty === "medium") {
    responseContent = stripScriptTags(responseContent);
  } else if (difficulty === "high") {
    responseContent = htmlEncode(responseContent);
  }

  res.status(201).json({
    id: comment.id,
    author: comment.author,
    content: responseContent,
    createdAt: comment.createdAt.toISOString(),
  });
});

export default router;
