import { count, eq } from 'drizzle-orm';
import { NextFunction, Request, Response } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { adminUsers } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminRecord?: typeof adminUsers.$inferSelect;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

export function createRateLimiter(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const existing = rateBuckets.get(key);

    if (!existing || existing.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      const retrySeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySeconds));
      return res.status(429).json({
        error: 'Too many requests. Please try again shortly.',
      });
    }

    existing.count += 1;
    return next();
  };
}

function getConfiguredAdminAllowlist(): string[] {
  const raw = process.env.ADMIN_EMAIL || '';
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export async function verifyFirebaseUser(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    return next();
  } catch (error) {
    console.error('Auth token verification failed:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
  }
}

export async function resolveAdminAccount(decoded: DecodedIdToken) {
  const email = (decoded.email || '').trim().toLowerCase();
  const displayName = decoded.name || email.split('@')[0] || 'Admin';
  const allowlist = getConfiguredAdminAllowlist();

  // Check if already registered in admin_users
  const existingByUid = await db.select().from(adminUsers).where(eq(adminUsers.uid, decoded.uid)).limit(1);
  if (existingByUid[0]) {
    if (allowlist.length > 0 && (!email || !allowlist.includes(email))) {
      return { admin: null, canClaimInitialAdmin: false };
    }
    return { admin: existingByUid[0], canClaimInitialAdmin: false };
  }

  if (email) {
    const existingByEmail = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
    if (existingByEmail[0]) {
      const [updated] = await db
        .update(adminUsers)
        .set({ uid: decoded.uid, displayName, updatedAt: new Date() })
        .where(eq(adminUsers.id, existingByEmail[0].id))
        .returning();
      return { admin: updated, canClaimInitialAdmin: false };
    }
  }

  // If ADMIN_EMAIL is explicitly configured and matches verified email, auto-provision in DB
  if (allowlist.length > 0 && email && allowlist.includes(email) && decoded.email_verified !== false) {
    const [inserted] = await db
      .insert(adminUsers)
      .values({
        uid: decoded.uid,
        email,
        displayName,
        role: 'admin',
      })
      .onConflictDoUpdate({
        target: adminUsers.uid,
        set: { email, displayName, updatedAt: new Date() },
      })
      .returning();
    return { admin: inserted, canClaimInitialAdmin: false };
  }

  // Check if any admin exists yet for first-run bootstrap
  const [{ total }] = await db.select({ total: count() }).from(adminUsers);
  const canClaimInitialAdmin = total === 0 && allowlist.length === 0 && Boolean(email);

  return { admin: null, canClaimInitialAdmin };
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  await verifyFirebaseUser(req, res, async () => {
    if (!req.user) return;
    try {
      const { admin } = await resolveAdminAccount(req.user);
      if (!admin) {
        return res.status(403).json({
          error: 'Forbidden: This account is not authorized to access Jemjacket admin.',
        });
      }
      req.adminRecord = admin;
      return next();
    } catch (error) {
      console.error('Admin verification database error:', error);
      return res.status(500).json({ error: 'Unable to verify administrator privileges.' });
    }
  });
}
