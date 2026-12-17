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

// Tiny Redis helper (Upstash REST). Env vars are added automatically
// when the Upstash Redis database is connected to the project in Vercel.
async function redis(command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Redis not connected');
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
