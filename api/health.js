const { getKakaoKey } = require('./lib/kakao');

module.exports = async (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({ ok: true, kakao: Boolean(getKakaoKey()) });
};
