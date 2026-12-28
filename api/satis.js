// Proje satış panelleri. Site (GET ?p=proje) yalnızca daire durumunu görür;
// alıcı adı, telefon ve notlar sadece panel oturumuyla okunur.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// kur: tek kullanımlık kurulum anahtarının özeti (anahtarın kendisi kodda yoktur)
const PROJE = {
  northgarden: { on: 'ng', daire: n => n >= 1 && n <= 42 || n >= 101 && n <= 104, // 1-42 daire, 101-104 dükkan
     kur: 'f3300804e12af94c434abe63feb28484eee43c0215a80f9da118c80bbe723a0d' },
  hiralife: { on: 'hl', daire: n => n >= 1 && n <= 21,
     kur: 'bd1bd99d4298dc2bcb5df3538ca5752f59825904c18db569bd8f6cc73b29158c' },
  // blok-daire numarası: A-1 … A-24, B-1 … B-24
  velora: { on: 'vl', metin: true, daire: n => /^[AB]-([1-9]|1\d|2[0-4])$/.test(n),
     kur: '6c0cb8d82df6584b80a0db3ad4907d037e378c9eb3b1e37d9bc6a54cc6d41408' },
  // A-1 … A-48, B-1 … B-48 (altı konut katı, katta sekiz daire), V-1 … V-3 (dubleks villalar)
  nabelvista: { on: 'nv', metin: true, daire: n => /^([AB]-([1-9]|[1-3]\d|4[0-8])|V-[1-3])$/.test(n),
     kur: '327e7a4918d3d5ec023b3f95484073542b429cff949e8d5aa3a3524c6508d34c' },
  // A-1 … A-15 (katta üç daire), B-1 … B-10 (katta iki daire)
  panoramavadi: { on: 'pv', metin: true, daire: n => /^(A-([1-9]|1[0-5])|B-([1-9]|10))$/.test(n),
     kur: '2d8997458d8922eb21e06e0f6fb35cbb2731e70234e5a3b12e8eb5fe19d5e3e6' },
  // A ve B: 1 … 22 (3+1) ve D1 … D4 dükkan; C ve D: 1 … 31 (2+1) ve D1 … D6 dükkan
  nehirlife: { on: 'nl', metin: true, daire: n => /^([AB]-([1-9]|1\d|2[0-2]|D[1-4])|[CD]-([1-9]|[12]\d|3[01]|D[1-6]))$/.test(n),
     kur: 'bce11728492c0752f041a65de94ee8662ed8bdb50f1975ad05294e8b32c66363' },
  // A-1 … A-8, B-1 … B-8 (zemin ve üç kat, katta iki daire)
  gulseren: { on: 'gs', metin: true, daire: n => /^[AB]-[1-8]$/.test(n),
     kur: '0446ae6f316f80a8f4187e3b1d114552853ce0817ac753c9c65516142e8fafa6' },
  // bölüm adı 'blok-kat-daire' (dubleks alt katıyla); no: panelden girilen daire numarası sitede de görünür
  zera: { on: 'zr', metin: true, no: true, daire: n => /^([AB]-[1-5]-[TB][LR]|C-[1-5]-[WE]|C-6-W|D-[0-5]-[TB][LMR]|D-6-[TB]R)$/.test(n),
     kur: 'ed8e4fd95a02b1d74c7defad72cb96ca88e037ef99da951b962e2c0e7639744f' }
};
const DURUM = new Set(['müsait', 'rezerve', 'satıldı']), GUN = 86400;
async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd.map(String)) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
const ozet = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const esit = (a, b) => crypto.timingSafeEqual(Buffer.from(ozet(a)), Buffer.from(ozet(b)));
const metin = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const hata = (kod, m) => Object.assign(new Error(m), { kod });
const scrypt = (s, tuz) => crypto.scryptSync(String(s), tuz, 48).toString('hex');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Veritabanı bağlı değil.' });
  try {
    const b = req.method === 'POST' ? (typeof req.body === 'string' ? json(req.body) || {} : req.body || {}) : {};
    const ad = String((req.method === 'POST' ? b.p : req.query && req.query.p) || ''), P = Object.prototype.hasOwnProperty.call(PROJE, ad) ? PROJE[ad] : null;
    if (!P) throw hata(404, 'Proje bulunamadı.');
    const A = k => `st:${P.on}:${k}`;
    const oku = async () => { const a = (await redis(['HGETALL', A('d')])) || [], d = {}; let aktif = false; for (let i = 0; i < a.length; i += 2) { if (a[i] === '_aktif') aktif = true; else { const v = json(a[i + 1]); if (v) d[a[i]] = v; } } return { aktif, d }; };
    if (req.method === 'GET') {
      res.setHeader('Access-Control-Allow-Origin', '*'); // yalnızca herkese açık daire durumu
      const { aktif, d } = await oku(), durum = {}; for (const n in d) if (d[n].d !== 'müsait') durum[n] = d[n].d;
      if (!P.no) return res.status(200).json({ aktif, durum });
      const no = {}; for (const n in d) if (d[n].no) no[n] = d[n].no;
      return res.status(200).json({ aktif, durum, no });
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); throw hata(405, 'Yöntem desteklenmiyor.'); }

    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0];
    const sinir = async is => { const k = A(`rl:${is}:${ozet(ip).slice(0, 24)}`), n = Number(await redis(['INCR', k])); if (n === 1) await redis(['EXPIRE', k, 900]); if (n > 10) throw hata(429, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.'); };
    const sifre = () => redis(['GET', A('sifre')]), dogru = (s, k) => { if (!k) return false; const [tuz, h] = k.split(':'); return esit(scrypt(s, tuz), h); };
    const sifreYaz = async s => { const y = metin(s, 80); if (y.length < 8) throw hata(400, 'Şifre en az 8 karakter olmalı.'); const tuz = crypto.randomBytes(16).toString('hex'), k = tuz + ':' + scrypt(y, tuz); await redis(['SET', A('sifre'), k]); return k; };
    // oturum şifreye bağlıdır: şifre değişince eski oturumlar kapanır
    const oturumAc = async k => { const t = crypto.randomBytes(32).toString('base64url'); await redis(['SET', A('o:' + ozet(t)), ozet(k).slice(0, 16), 'EX', 30 * GUN]); return t; };
    const oturum = async () => { const t = String(req.headers['x-panel'] || ''), v = t && await redis(['GET', A('o:' + ozet(t))]), k = v && await sifre(); if (!k || v !== ozet(k).slice(0, 16)) throw hata(401, 'Oturum kapalı. Tekrar giriş yapın.'); return t; };
    const kayit = async o => { await redis(['LPUSH', A('log'), JSON.stringify({ ...o, t: Date.now() })]); await redis(['LTRIM', A('log'), 0, 199]); };
    const hepsi = async () => { const { aktif, d } = await oku(); return { aktif, daire: d, log: ((await redis(['LRANGE', A('log'), 0, 29])) || []).map(json).filter(Boolean) }; };

    switch (b.islem) {
      case 'kurulum': {
        await sinir('kur'); if (!P.kur || !esit(ozet(b.anahtar), P.kur)) throw hata(401, 'Kurulum linki geçersiz.');
        if (metin(b.sifre, 80).length < 8) throw hata(400, 'Şifre en az 8 karakter olmalı.');
        if (!(await redis(['SET', A('kuruldu:' + P.kur.slice(0, 12)), Date.now(), 'NX']))) throw hata(409, 'Bu link daha önce kullanılmış. Şifrenizle giriş yapın.');
        return res.status(200).json({ oturum: await oturumAc(await sifreYaz(b.sifre)) });
      }
      case 'giris': { await sinir('giris'); const k = await sifre(); if (!dogru(metin(b.sifre, 80), k)) throw hata(401, k ? 'Şifre yanlış.' : 'Şifre henüz belirlenmedi. Kurulum linkini açın.'); return res.status(200).json({ oturum: await oturumAc(k) }); }
      case 'cikis': { const t = await oturum(); await redis(['DEL', A('o:' + ozet(t))]); return res.status(200).json({ ok: true }); }
      case 'panel': await oturum(); return res.status(200).json(await hepsi());
      case 'baslat': await oturum(); await redis(['HSET', A('d'), '_aktif', '1']); return res.status(200).json(await hepsi());
      case 'sifre': { await oturum(); await sinir('sifre'); if (!dogru(metin(b.eski, 80), await sifre())) throw hata(400, 'Şu anki şifreniz yanlış.'); return res.status(200).json({ oturum: await oturumAc(await sifreYaz(b.yeni)) }); }
      case 'kaydet': {
        await oturum(); const n = P.metin ? String(b.n || '') : Number(b.n), d = String(b.durum || ''); if (!(P.metin || Number.isInteger(n)) || !P.daire(n) || !DURUM.has(d)) throw hata(400, 'Geçersiz bilgi.');
        const e = json(await redis(['HGET', A('d'), n])) || { d: 'müsait' }, y = { d, ad: metin(b.ad, 80), tel: metin(b.tel, 30), not: metin(b.not, 1000), son: d === 'rezerve' && /^\d{4}-\d\d-\d\d$/.test(b.son || '') ? b.son : '', t: e.d === d && e.t ? e.t : Date.now() }; if (P.no) y.no = metin(b.no, 8);
        await redis(['HSET', A('d'), '_aktif', '1']); // panel kullanılmaya başladı: site artık yalnızca bu bilgiyi gösterir
        if (d === 'müsait' && !y.ad && !y.tel && !y.not && !y.no) await redis(['HDEL', A('d'), n]); else await redis(['HSET', A('d'), n, JSON.stringify(y)]);
        if (e.d !== d) await kayit({ n, d, e: e.d }); return res.status(200).json(await hepsi());
      }
    }
    throw hata(400, 'Geçersiz istek.');
  } catch (e) { if (!e.kod) console.error('satis', e && e.message); return res.status(e.kod || 500).json({ hata: e.kod ? e.message : 'Bir sorun oluştu. Tekrar deneyin.' }); }
};
