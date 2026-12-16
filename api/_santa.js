const crypto = require('crypto');

// Edit this list to change the players
const NAMES = ['Surya', 'Amiya', 'Amritha', 'Sandhwana', 'Anusree', 'Harison', 'Althaf'];

// Decides the draw. Type any long random text. Keep it private.
const SANTA_SECRET = 'xmas-office-8472-bluefox';

const secret = () => SANTA_SECRET;

// Names are sorted by a secret hash -> one fixed circle.
// Each person gives to the next in the circle, so nobody gets themselves.
function getMap() {
  const h = (n) => crypto.createHmac('sha256', secret()).update(n).digest('hex');
  const order = [...NAMES].sort((a, b) => h(a).localeCompare(h(b)));
  const map = {};
  order.forEach((n, i) => { map[n] = order[(i + 1) % order.length]; });
  return map;
}

function findName(input) {
  const x = String(input || '').trim().toLowerCase();
  return NAMES.find((n) => n.toLowerCase() === x) || null;
}

module.exports = { NAMES, getMap, findName };