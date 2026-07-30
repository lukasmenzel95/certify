// Shared helpers for the login/state API routes. Node runtime required (uses node:crypto).
// Files/dirs prefixed with "_" are ignored by Vercel's /api router, so this isn't itself an endpoint.
import { Redis } from '@upstash/redis';
import crypto from 'crypto';

let _redis = null;

// Vercel's Storage-tab Redis integration usually injects UPSTASH_REDIS_REST_URL/TOKEN, but it
// can also use a custom prefix (e.g. KV_REST_API_URL/TOKEN) depending on how it was provisioned.
// Check the Vercel project's env vars after provisioning and add the real names here if neither matches.
export function getRedis() {
  if (_redis) return _redis;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error(
      'Redis env vars not found. Check the Vercel Storage tab for the exact names it injected ' +
      'and update the fallbacks in api/_lib/auth.js if they differ.'
    );
  }
  _redis = new Redis({ url, token });
  return _redis;
}

export function normalizeName(name) {
  return String(name || '').trim().toLowerCase().slice(0, 60);
}

export function isValidPin(pin) {
  return /^\d{4}$/.test(String(pin ?? ''));
}

// PIN hash is salted with the normalized name so identical PINs across users don't hash identically.
export function hashPin(pin, normalizedName) {
  return crypto.createHash('sha256').update(`${normalizedName}:${pin}`).digest('hex');
}

// A 4-digit PIN is only 10,000 combinations, so failed-PIN attempts (not all requests — real
// traffic re-sends the correct PIN on every write) are rate-limited per normalized name.
const MAX_AUTH_FAILURES = 10;
const FAILURE_WINDOW_SECONDS = 3600;

export async function isRateLimited(normalizedName) {
  const redis = getRedis();
  const count = await redis.get(`ratelimit:authfail:${normalizedName}`);
  return Number(count || 0) >= MAX_AUTH_FAILURES;
}

export async function recordAuthFailure(normalizedName) {
  const redis = getRedis();
  const key = `ratelimit:authfail:${normalizedName}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, FAILURE_WINDOW_SECONDS);
}

export async function clearAuthFailures(normalizedName) {
  const redis = getRedis();
  await redis.del(`ratelimit:authfail:${normalizedName}`);
}

export async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}
