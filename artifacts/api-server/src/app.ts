import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET ?? "vulnlab-insecure-default-secret",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
  }),
);

// Serve uploaded files statically — no auth check (IDOR on uploads)
const uploadsDir = path.join(process.cwd(), "uploads");
app.use("/api/uploads", express.static(uploadsDir));

// ===================================================================
// INTENTIONAL INFO DISCLOSURE: Backup config file exposed at /api/config.bak
// This is a deliberate vulnerability for security training purposes.
// Flag: FLAG{sensitive_info_disclosed}
// ===================================================================
app.get("/api/config.bak", (req, res) => {
  res.type("text/plain").send(
    `# VulnLab Application Config — BACKUP — DO NOT EXPOSE
# Generated: 2024-01-15 by sysadmin@vulnlab.local
# TODO: Remove before committing to git!!!

DATABASE_URL=postgresql://vulnlab_admin:Sup3rS3cr3tDB_P@ss!@localhost:5432/vulnlab
ADMIN_PASSWORD=admin123
JWT_SECRET=vulnlab-jwt-secret-hardcoded-2024
BACKUP_FTP_USER=ftpbackup
BACKUP_FTP_PASSWORD=backup_ftp_p@ssw0rd!
SMTP_PASSWORD=smtp_mail_pass_123
API_INTERNAL_KEY=sk-internal-vulnlab-9f8e7d6c5b4a

# Hidden admin endpoints (discovered via this config):
# GET  /api/admin/users?password=admin123
# GET  /api/admin/stats?password=admin123
# POST /api/admin/ping  { "host": "target" }
`,
  );
});

app.use("/api", router);

export default app;
