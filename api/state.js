import {
  getRedis, normalizeName, isValidPin, hashPin,
  isRateLimited, recordAuthFailure, clearAuthFailures, parseJsonBody,
} from './_lib/auth.js';

const EVENT_TYPES = new Set(['attempt', 'run', 'reset']);

// Append-only by design: attempts/runs are Redis Lists and each save does a single RPUSH,
// which is atomic regardless of request ordering — no read-modify-write race like a
// full-JSON-blob overwrite would have if two saves for the same user overlapped.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const { name, pin, event } = await parseJsonBody(req);
  const normalized = normalizeName(name);
  if (!normalized || !isValidPin(pin)) {
    return res.status(400).json({ error: 'Missing or invalid credentials.' });
  }
  if (!event || !EVENT_TYPES.has(event.type)) {
    return res.status(400).json({ error: 'Invalid event.' });
  }
  if (event.type !== 'reset' && (typeof event.payload !== 'object' || event.payload === null)) {
    return res.status(400).json({ error: 'Invalid event payload.' });
  }

  let redis;
  try {
    redis = getRedis();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server storage is not configured yet.' });
  }

  if (await isRateLimited(normalized)) {
    return res.status(429).json({ error: 'Too many attempts for this name. Try again in an hour.' });
  }

  const userKey = `user:${normalized}`;
  const existingRaw = await redis.get(userKey);
  if (!existingRaw) {
    return res.status(401).json({ error: 'Unknown user — log in first.' });
  }
  const existing = typeof existingRaw === 'string' ? JSON.parse(existingRaw) : existingRaw;
  const pinHash = hashPin(pin, normalized);
  if (existing.pinHash !== pinHash) {
    await recordAuthFailure(normalized);
    return res.status(401).json({ error: 'Wrong PIN.' });
  }
  await clearAuthFailures(normalized);

  if (event.type === 'reset') {
    await Promise.all([
      redis.del(`attempts:${normalized}`),
      redis.del(`runs:${normalized}`),
    ]);
    return res.status(200).json({ ok: true });
  }

  const listKey = event.type === 'attempt' ? `attempts:${normalized}` : `runs:${normalized}`;
  await redis.rpush(listKey, JSON.stringify(event.payload));
  return res.status(200).json({ ok: true });
}
