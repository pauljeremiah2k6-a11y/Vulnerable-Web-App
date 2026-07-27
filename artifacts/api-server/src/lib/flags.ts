import { db } from "@workspace/db";
import { vulnlabEarnedFlagsTable } from "@workspace/db";
import { and, eq } from "drizzle-orm";

export const FLAG_DEFINITIONS = [
  {
    name: "FLAG{sql_injection_bypass}",
    description: "Bypass the login form using SQL injection",
    difficulty: "Low/Medium",
    hint: "What happens if you use a single quote in the username field?",
  },
  {
    name: "FLAG{idor_user_data_exposed}",
    description: "Access another user's private profile data via IDOR",
    difficulty: "Low/Medium",
    hint: "Try changing the ?id= parameter in the profile URL to other numbers.",
  },
  {
    name: "FLAG{unrestricted_file_upload}",
    description: "Upload a non-image file through the upload feature",
    difficulty: "Low/Medium",
    hint: "Try uploading a file with an unexpected extension — .php, .js, .html, etc.",
  },
  {
    name: "FLAG{stored_xss_in_comments}",
    description: "Inject a persistent XSS payload via the comments feature",
    difficulty: "Low/Medium",
    hint: "What happens if you post a comment containing <script>alert(1)</script>?",
  },
  {
    name: "FLAG{reflected_xss_in_search}",
    description: "Trigger a reflected XSS via the search feature",
    difficulty: "Low/Medium",
    hint: "Try searching for <script>alert(1)</script> and observe what the server reflects back.",
  },
  {
    name: "FLAG{os_command_injection}",
    description: "Execute an OS command via the admin ping tool",
    difficulty: "Low/Medium",
    hint: "What characters allow you to chain shell commands after a hostname?",
  },
  {
    name: "FLAG{admin_panel_discovered}",
    description: "Discover and access the hidden admin panel",
    difficulty: "Low",
    hint: "The admin panel isn't linked anywhere. Try /api/admin/* paths with common passwords.",
  },
  {
    name: "FLAG{sensitive_info_disclosed}",
    description: "Discover a sensitive backup configuration file",
    difficulty: "Low",
    hint: "Look for backup files or exposed configuration. Common patterns: .bak, .env, .config",
  },
];

export async function awardFlag(sessionId: string, flagName: string): Promise<boolean> {
  const existing = await db
    .select()
    .from(vulnlabEarnedFlagsTable)
    .where(
      and(
        eq(vulnlabEarnedFlagsTable.sessionId, sessionId),
        eq(vulnlabEarnedFlagsTable.flagName, flagName),
      ),
    );

  if (existing.length === 0) {
    await db
      .insert(vulnlabEarnedFlagsTable)
      .values({ sessionId, flagName });
    return true; // newly earned
  }
  return false; // already earned
}

export async function getEarnedFlags(sessionId: string): Promise<string[]> {
  const rows = await db
    .select()
    .from(vulnlabEarnedFlagsTable)
    .where(eq(vulnlabEarnedFlagsTable.sessionId, sessionId));
  return rows.map((r) => r.flagName);
}
