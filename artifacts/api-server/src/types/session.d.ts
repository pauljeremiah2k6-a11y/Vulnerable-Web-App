import "express-session";

declare module "express-session" {
  interface SessionData {
    userId?: number;
    difficulty?: "low" | "medium" | "high";
  }
}
