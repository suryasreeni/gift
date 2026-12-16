const crypto = require('crypto');
const { getMap } = require('./_santa');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = String(req.query.key || '');
  const real = process.env.ADMIN_KEY || '';
  const a = Buffer.from(key), b = Buffer.from(real);
  const ok = real && a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: 'Wrong key' });
  res.status(200).json(getMap());
};
