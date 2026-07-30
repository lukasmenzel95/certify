import {
  getRedis, normalizeName, isValidPin, hashPin,
  isRateLimited, recordAuthFailure, clearAuthFailures, parseJsonBody,
} from './_lib/auth.js';

function parseList(list) {
  return (list || []).map(item => (typeof item === 'string' ? JSON.parse(item) : item));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const { name, pin } = await parseJsonBody(req);
  const normalized = normalizeName(name);
  if (!normalized || !isValidPin(pin)) {
    return res.status(400).json({ error: 'Enter a name and a 4-digit PIN.' });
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
  const pinHash = hashPin(pin, normalized);

  if (!existingRaw) {
    await redis.set(userKey, JSON.stringify({ pinHash, createdAt: Date.now() }));
    return res.status(200).json({ name: normalized, attempts: [], runs: [] });
  }

  const existing = typeof existingRaw === 'string' ? JSON.parse(existingRaw) : existingRaw;
  if (existing.pinHash !== pinHash) {
    await recordAuthFailure(normalized);
    return res.status(401).json({ error: 'Wrong PIN for that name.' });
  }
  await clearAuthFailures(normalized);

  const [attemptsRaw, runsRaw] = await Promise.all([
    redis.lrange(`attempts:${normalized}`, 0, -1),
    redis.lrange(`runs:${normalized}`, 0, -1),
  ]);

  return res.status(200).json({
    name: normalized,
    attempts: parseList(attemptsRaw),
    runs: parseList(runsRaw),
  });
}
