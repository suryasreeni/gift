const crypto = require('crypto');

// Edit this list to change the players
const NAMES = ['Surya', 'Amiya', 'Amritha', 'Sandhwana', 'Anusree', 'Harison', 'Althaf'];

// Starting seed (used until you press Clear in admin, which makes a new random one)
const DEFAULT_SEED = 'xmas-office-8472-bluefox';

// Same seed -> same draw. Nobody gets themselves (one circle).
function getMap(seed) {
  const h = (n) => crypto.createHmac('sha256', seed).update(n).digest('hex');
  const order = [...NAMES].sort((a, b) => h(a).localeCompare(h(b)));
  const map = {};
  order.forEach((n, i) => { map[n] = order[(i + 1) % order.length]; });
  return map;
}

function findName(input) {
  const x = String(input || '').trim().toLowerCase();
  return NAMES.find((n) => n.toLowerCase() === x) || null;
}

// Finds the Upstash/Vercel KV settings under whatever prefix Vercel used.
function redisConfig() {
  const keys = Object.keys(process.env);
  const urlKey = keys.find((k) => /REST(_API)?_URL$/.test(k));
  const tokenKey = keys.find((k) => /REST(_API)?_TOKEN$/.test(k) && !/READ_ONLY/.test(k));
  return { url: urlKey && process.env[urlKey], token: tokenKey && process.env[tokenKey] };
}

async function redis(command) {
  const { url, token } = redisConfig();
  if (!url || !token) {
    const seen = Object.keys(process.env).filter((k) => /KV|REDIS|UPSTASH|STORAGE/i.test(k));
    throw new Error('no database settings found. Related variables seen: ' + (seen.join(', ') || 'none'));
  }
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body: JSON.stringify(command),
  });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

async function getSeed() {
  const s = await redis(['GET', 'santa:seed']);
  return s || DEFAULT_SEED;
}

module.exports = { NAMES, getMap, findName, redis, getSeed };