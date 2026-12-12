// MSK İnşaat satış durumu: GET herkese açık (site okur), POST sadece panel şifresiyle.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'msk:durum', LOG = 'msk:log';
const OK = new Set(['müsait', 'satıldı', 'rezerve']);
const BLOK = new Set(['A', 'B', 'C']);
const DAIRE = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 101, 102]);
async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
function sifreDogru(s) {
  const a = Buffer.from(String(s || '')), b = Buffer.from(String(process.env.PANEL_SIFRE_MSK || ''));
  return b.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Veritabanı bağlı değil' });
  try {
    if (req.method === 'GET') {
      const arr = (await redis(['HGETALL', KEY])) || [], durum = {};
      for (let i = 0; i < arr.length; i += 2) durum[arr[i]] = arr[i + 1];
      if (req.query && req.query.log !== undefined) {
        if (!sifreDogru(req.headers['x-panel-sifre'])) return res.status(401).json({ hata: 'Şifre yanlış' });
        const log = ((await redis(['LRANGE', LOG, 0, 49])) || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean);
        return res.status(200).json({ durum, log });
      }
      return res.status(200).json({ durum });
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!sifreDogru(req.headers['x-panel-sifre'])) { await new Promise(r => setTimeout(r, 800)); return res.status(401).json({ hata: 'Şifre yanlış' }); }
      if (b.kontrol) return res.status(200).json({ ok: true });
      const blok = String(b.blok || '').toUpperCase(), daire = parseInt(b.daire), durum = String(b.durum || '').toLocaleLowerCase('tr-TR');
      if (!BLOK.has(blok) || !DAIRE.has(daire) || !OK.has(durum)) return res.status(400).json({ hata: 'Geçersiz bilgi' });
      const k = `${blok}-${daire}`;
      if (durum === 'müsait') await redis(['HDEL', KEY, k]); else await redis(['HSET', KEY, k, durum]);
      await redis(['LPUSH', LOG, JSON.stringify({ k, durum, t: Date.now() })]); await redis(['LTRIM', LOG, 0, 199]);
      return res.status(200).json({ ok: true, k, durum });
    }
    res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ hata: 'Yöntem desteklenmiyor' });
  } catch (e) { return res.status(500).json({ hata: 'Sunucu hatası' }); }
};
