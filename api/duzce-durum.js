// Düzce ARZ UNİPORT satış durumu: GET herkese açık (site okur), POST sadece panel şifresiyle.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'duzce:durum', LOG = 'duzce:log', NOT = 'duzce:not';   // NOT: daire notları, yalnızca panel şifresiyle okunur; herkese açık cevapta asla yer almaz
const OK = new Set(['müsait', 'satıldı', 'rezerve', 'kiralandı']);
const BLOK = new Set(['A', 'B']);
const DAIRE = { has: n => Number.isInteger(n) && n >= 1 && n <= 140 };
async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
function sifreDogru(s) {
  const a = Buffer.from(String(s || '')), b = Buffer.from(String(process.env.PANEL_SIFRE_DUZCE || ''));
  return b.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Veritabanı bağlı değil' });
  try {
    if (req.method === 'GET') {
      const arr = (await redis(['HGETALL', KEY])) || [], durum = {}; let aktif = false;
      for (let i = 0; i < arr.length; i += 2) { if (arr[i] === '_aktif') aktif = true; else durum[arr[i]] = arr[i + 1]; }
      if (req.query && req.query.log !== undefined) {
        if (!sifreDogru(req.headers['x-panel-sifre'])) return res.status(401).json({ hata: 'Şifre yanlış' });
        const [L, N] = await Promise.all([redis(['LRANGE', LOG, 0, 49]), redis(['HGETALL', NOT])]), coz = x => { try { return JSON.parse(x); } catch (e) { return null; } };
        const log = (L || []).map(coz).filter(Boolean), notlar = {}; for (let i = 0; i < (N || []).length; i += 2) { const n = coz(N[i + 1]); if (n) notlar[N[i]] = n; }
        return res.status(200).json({ durum, aktif, log, notlar });
      }
      return res.status(200).json({ durum, aktif });
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!sifreDogru(req.headers['x-panel-sifre'])) { await new Promise(r => setTimeout(r, 800)); return res.status(401).json({ hata: 'Şifre yanlış' }); }
      if (b.kontrol) return res.status(200).json({ ok: true });
      if (b.toplu && typeof b.toplu === 'object') {   // { 'A-12': 'satıldı', ... } tek seferde (ilk kurulum)
        const cmd = ['HSET', KEY, '_aktif', '1'];
        for (const [k, v] of Object.entries(b.toplu)) { const m = /^([AB])-(\d{1,3})$/.exec(k), d = String(v).toLocaleLowerCase('tr-TR'); if (m && DAIRE.has(+m[2]) && OK.has(d) && d !== 'müsait') cmd.push(k, d); }
        await redis(cmd); await redis(['LPUSH', LOG, JSON.stringify({ k: 'toplu', durum: 'aktarım', t: Date.now() })]); return res.status(200).json({ ok: true });
      }
      const blok = String(b.blok || '').toUpperCase(), daire = parseInt(b.daire), durum = String(b.durum || '').toLocaleLowerCase('tr-TR');
      if (b.not !== undefined) {   // daireye özel not: boş gelirse silinir
        if (!BLOK.has(blok) || !DAIRE.has(daire)) return res.status(400).json({ hata: 'Geçersiz bilgi' });
        const m = String(b.not == null ? '' : b.not).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 1000), n = `${blok}-${daire}`, kayit = m ? { m, t: Date.now() } : null;
        await redis(kayit ? ['HSET', NOT, n, JSON.stringify(kayit)] : ['HDEL', NOT, n]); return res.status(200).json({ ok: true, k: n, not: kayit });
      }
      if (!BLOK.has(blok) || !DAIRE.has(daire) || !OK.has(durum)) return res.status(400).json({ hata: 'Geçersiz bilgi' });
      const k = `${blok}-${daire}`;
      await redis(['HSET', KEY, '_aktif', '1']);   // panel kullanılmaya başlandı → site artık sadece panel verisini gösterir
      if (durum === 'müsait') await redis(['HDEL', KEY, k]); else await redis(['HSET', KEY, k, durum]);
      await redis(['LPUSH', LOG, JSON.stringify({ k, durum, t: Date.now() })]); await redis(['LTRIM', LOG, 0, 199]);
      return res.status(200).json({ ok: true, k, durum });
    }
    res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ hata: 'Yöntem desteklenmiyor' });
  } catch (e) { return res.status(500).json({ hata: 'Sunucu hatası' }); }
};
