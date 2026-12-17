const crypto = require('crypto');
const { NAMES, getMap, redis, getSeed } = require('./_santa');

// Your admin password. Use it in the link: /?admin=surya2026
const ADMIN_KEY = 'surya2026';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = String(req.query.key || '');
  const a = Buffer.from(key), b = Buffer.from(ADMIN_KEY);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: 'Wrong key' });

  try {
    if (req.query.clear) {
      // New random draw + forget who has revealed
      await redis(['SET', 'santa:seed', crypto.randomBytes(16).toString('hex')]);
      await redis(['DEL', 'santa:seen']);
    }
    const seed = await getSeed();
    const seen = (await redis(['SMEMBERS', 'santa:seen'])) || [];
    const map = getMap(seed);
    const matches = {};
    seen.forEach((n) => { if (map[n]) matches[n] = map[n]; });
    const pending = NAMES.filter((n) => !seen.includes(n));
    res.status(200).json({ matches, pending });
  } catch (e) {
    res.status(500).json({ error: 'Redis not connected. Connect the database in Vercel Storage.' });
  }
};
