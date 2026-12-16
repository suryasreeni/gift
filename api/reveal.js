const { getMap, findName } = require('./_santa');

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const who = findName(req.query.name);
  if (!who) return res.status(404).json({ error: 'Name not found. Enter your name as in the list.' });
  res.status(200).json({ name: who, friend: getMap()[who] });
};
