/**
 * VULNLAB — File Upload Route
 *
 * INTENTIONAL VULNERABILITIES:
 *   Low:    No validation — accepts any file type or extension
 *   Medium: Checks Content-Type header only — trivially bypassed via curl/Burp Suite
 *   High:   Checks file extension against allowlist but permits double-extensions (.php.jpg)
 *
 * Exploitation:
 *   Low:    Upload shell.php, evil.js, xss.html — flag awarded on any non-image upload
 *   Medium: Set Content-Type: image/jpeg while uploading a PHP/JS file
 *   High:   Upload shell.php.jpg (ends in .jpg, passes extension check, stored as .php.jpg)
 */

import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { awardFlag } from "../lib/flags";

const router: IRouter = Router();

const uploadsDir = path.join(process.cwd(), "uploads");

// Ensure uploads directory exists
fs.mkdirSync(uploadsDir, { recursive: true });

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// Low: accept everything
const storageAll = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\//g, "_");
    cb(null, safeName);
  },
});

// Medium: check mime type (easily bypassed by spoofing Content-Type)
const storageMedium = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\//g, "_");
    cb(null, safeName);
  },
});

const uploadLow = multer({ storage: storageAll });
const uploadMedium = multer({
  storage: storageMedium,
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed (Medium difficulty — try spoofing Content-Type)"));
    }
  },
});
const uploadHigh = multer({
  storage: storageAll,
  fileFilter: (_req, file, cb) => {
    // ═══════════════════════════════════════════════════════════════════
    // INTENTIONAL BYPASS: Extension checked with endsWith — double
    // extensions (.php.jpg) pass because the filename ends in ".jpg"
    // ═══════════════════════════════════════════════════════════════════
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed (.jpg, .png, .gif, .webp)"));
    }
  },
});

router.post("/upload", async (req, res): Promise<void> => {
  const difficulty: string = req.session.difficulty ?? "low";

  const uploader =
    difficulty === "medium" ? uploadMedium : difficulty === "high" ? uploadHigh : uploadLow;

  uploader.single("file")(req, res, async (err) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const { originalname, filename, size } = req.file;
    const ext = path.extname(originalname).toLowerCase();
    const isNonImage = !ALLOWED_EXTENSIONS.includes(ext);

    let flag: string | null = null;
    if (isNonImage || difficulty === "medium") {
      // Award on non-image upload (Low) or any upload on Medium (bypass demonstrated)
      await awardFlag(req.session.id, "FLAG{unrestricted_file_upload}");
      flag = "FLAG{unrestricted_file_upload}";
    }

    res.json({
      filename: originalname,
      path: `/api/uploads/${filename}`,
      message: `File uploaded successfully: ${originalname} (${size} bytes)`,
      flag,
    });
  });
});

export default router;
