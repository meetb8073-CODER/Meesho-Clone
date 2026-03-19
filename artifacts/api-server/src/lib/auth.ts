import { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";

export function hashPassword(password: string): string {
  const salt = "meesho_salt_2024";
  return createHash("sha256").update(password + salt).digest("hex");
}

export function generateToken(): string {
  return randomBytes(32).toString("hex");
}

const tokenStore = new Map<string, { userId: number; expiresAt: Date }>();

export function createSession(userId: number): string {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  tokenStore.set(token, { userId, expiresAt });
  return token;
}

export function getSession(token: string): { userId: number } | null {
  const session = tokenStore.get(token);
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    tokenStore.delete(token);
    return null;
  }
  return { userId: session.userId };
}

export function deleteSession(token: string): void {
  tokenStore.delete(token);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const session = getSession(token);
  if (!session) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
  if (!user || !user.isActive) {
    res.status(401).json({ error: "User not found or inactive" });
    return;
  }

  (req as any).user = user;
  next();
}

export async function requireRole(...roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await requireAuth(req, res, async () => {
      const user = (req as any).user;
      if (!roles.includes(user.role)) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
      next();
    });
  };
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (token) {
    const session = getSession(token);
    if (session) {
      db.select().from(usersTable).where(eq(usersTable.id, session.userId)).then(([user]) => {
        if (user) (req as any).user = user;
        next();
      }).catch(() => next());
      return;
    }
  }
  next();
}
