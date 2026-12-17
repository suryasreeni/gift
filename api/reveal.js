const { getMap, findName, redis, getSeed } = require('./_santa');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const who = findName(req.query.name);
  if (!who) return res.status(404).json({ error: 'Name not found. Enter your name as in the list.' });
  try {
    const seed = await getSeed();
    await redis(['SADD', 'santa:seen', who]);
    res.status(200).json({ name: who, friend: getMap(seed)[who] });
  } catch (e) {
    res.status(500).json({ error: 'Database not connected. Tell the admin.' });
  }
};
