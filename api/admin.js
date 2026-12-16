const crypto = require('crypto');
const { getMap } = require('./_santa');

// Your admin password. Use it in the link: /?admin=surya2026
const ADMIN_KEY = 'surya2026';

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = String(req.query.key || '');
  const a = Buffer.from(key), b = Buffer.from(ADMIN_KEY);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: 'Wrong key' });
  res.status(200).json(getMap());
};