const { kakaoFetch } = require('../../lib/kakao');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { query, x, y, radius, page = '1', size = '15', sort = 'accuracy' } = req.query;
  if (!query) {
    return res.status(400).json({ error: 'query is required' });
  }

  const params = {
    query: String(query),
    page: String(page),
    size: String(size),
    sort: String(sort),
  };

  if (x && y) {
    params.x = String(x);
    params.y = String(y);
    if (radius) params.radius = String(radius);
  }

  try {
    const data = await kakaoFetch('/v2/local/search/keyword.json', params);
    res.status(200).json(data);
  } catch (err) {
    res.status(err.status || 500).json(err.data || { error: err.message });
  }
};
