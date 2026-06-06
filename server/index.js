const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PROXY_PORT || 5050;
const KAKAO_KEY = process.env.REACT_APP_KAKAO_REST_API_KEY || process.env.KAKAO_REST_API_KEY;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, kakao: Boolean(KAKAO_KEY) });
});

app.get('/api/kakao/local/keyword', async (req, res) => {
  if (!KAKAO_KEY) {
    return res.status(503).json({ error: 'KAKAO_REST_API_KEY not configured' });
  }

  const { query, x, y, radius, page = '1', size = '15', sort = 'accuracy' } = req.query;
  if (!query) {
    return res.status(400).json({ error: 'query is required' });
  }

  const params = new URLSearchParams({
    query: String(query),
    page: String(page),
    size: String(size),
    sort: String(sort),
  });

  if (x && y) {
    params.set('x', String(x));
    params.set('y', String(y));
    if (radius) params.set('radius', String(radius));
  }

  try {
    const response = await fetch(
      `https://dapi.kakao.com/v2/local/search/keyword.json?${params}`,
      { headers: { Authorization: `KakaoAK ${KAKAO_KEY}` } }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/kakao/local/category', async (req, res) => {
  if (!KAKAO_KEY) {
    return res.status(503).json({ error: 'KAKAO_REST_API_KEY not configured' });
  }

  const {
    category_group_code = 'FD6',
    x,
    y,
    radius = '1500',
    page = '1',
    size = '15',
    sort = 'distance',
  } = req.query;

  if (!x || !y) {
    return res.status(400).json({ error: 'x, y are required' });
  }

  const params = new URLSearchParams({
    category_group_code: String(category_group_code),
    x: String(x),
    y: String(y),
    radius: String(radius),
    page: String(page),
    size: String(size),
    sort: String(sort),
  });

  try {
    const response = await fetch(
      `https://dapi.kakao.com/v2/local/search/category.json?${params}`,
      { headers: { Authorization: `KakaoAK ${KAKAO_KEY}` } }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`find-food proxy → http://localhost:${PORT}`);
  console.log(`Kakao API: ${KAKAO_KEY ? 'ready' : 'NO KEY (.env에 REACT_APP_KAKAO_REST_API_KEY 설정)'}`);
});
