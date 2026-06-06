function getKakaoKey() {
  return process.env.REACT_APP_KAKAO_REST_API_KEY || process.env.KAKAO_REST_API_KEY;
}

async function kakaoFetch(path, params) {
  const key = getKakaoKey();
  if (!key) {
    const err = new Error('KAKAO_REST_API_KEY not configured');
    err.status = 503;
    throw err;
  }

  const qs = new URLSearchParams(params);
  const response = await fetch(`https://dapi.kakao.com${path}?${qs}`, {
    headers: { Authorization: `KakaoAK ${key}` },
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.message || 'Kakao API error');
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

module.exports = { getKakaoKey, kakaoFetch };
