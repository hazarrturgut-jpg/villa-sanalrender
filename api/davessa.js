// The Davéssa: sipariş kaydı, sipariş takibi, yönetim paneli ve mağaza ayarları.
// Ziyaretçi yalnızca sipariş verebilir ve kendi siparişini (no + telefon) görebilir; geri kalanı panel oturumu ister.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// Tek kullanımlık kurulum anahtarının özeti (anahtarın kendisi kodda yoktur)
const KURULUM = '7097c64943bdb4def77c544b80d591b2fd1fe9eb4973105f560dc44e82c457d7';
const PAKET = { zarif: 'Zarif', premium: 'Premium', atolye: 'Atölye' };
const TASARIM = new Set([...Array(26)].map((_, i) => i + 1).concat(0)); // 0 = sıfırdan özel tasarım
const DURUM = new Set(['yeni', 'odendi', 'hazirlaniyor', 'onayda', 'teslim', 'iptal']);
const GUN = 86400;

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd.map(String)) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
const ozet = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const esit = (a, b) => { const x = Buffer.from(ozet(a)), y = Buffer.from(ozet(b)); return crypto.timingSafeEqual(x, y); };
const metin = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const rakam = v => String(v || '').replace(/\D/g, '');
const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const hata = (kod, m) => Object.assign(new Error(m), { kod });

async function sinir(ad, ip, adet, sure) {
  const k = `dv:rl:${ad}:${ozet(ip).slice(0, 24)}`, n = await redis(['INCR', k]);
  if (Number(n) === 1) await redis(['EXPIRE', k, sure]);
  if (Number(n) > adet) throw hata(429, 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.');
}
const scrypt = (s, tuz) => crypto.scryptSync(String(s), tuz, 48).toString('hex');
async function sifreDogru(s) {
  if (process.env.PANEL_SIFRE_DAVESSA && esit(s, process.env.PANEL_SIFRE_DAVESSA)) return true;
  const k = await redis(['GET', 'dv:sifre']); if (!k) return false;
  const [tuz, h] = k.split(':'); return esit(scrypt(s, tuz), h);
}
async function oturumAc() {
  const t = crypto.randomBytes(32).toString('base64url');
  await redis(['SET', `dv:oturum:${ozet(t)}`, 1, 'EX', 30 * GUN]); return t;
}
async function oturumSart(req) {
  const t = String(req.headers['x-panel'] || '');
  if (!t || !(await redis(['GET', `dv:oturum:${ozet(t)}`]))) throw hata(401, 'Oturum kapalı. Tekrar giriş yapın.');
  return t;
}

/* ---------- ayarlar ---------- */
const BOS = { fiyat: { zarif: 0, premium: 0, atolye: 0 }, kart: { zarif: '', premium: '', atolye: '' }, wa: '', mail: '', havale: { ad: '', banka: '', iban: '' }, satici: { unvan: '', adres: '', vergi: '', mersis: '', tel: '' }, teslim: '' };
async function ayarOku() {
  const a = json(await redis(['GET', 'dv:ayar'])) || {}, o = {};
  for (const k in BOS) o[k] = typeof BOS[k] === 'object' ? { ...BOS[k], ...(a[k] || {}) } : (a[k] || BOS[k]);
  return o;
}
// Shopify "Create checkout link" bağlantısı: https://magaza.com/cart/123456:1
function kartCoz(u) {
  let x; try { x = new URL(u); } catch (e) { return null; }
  const m = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/cart\/(\d{5,20})(?::\d+)?\/?$/i.exec(x.pathname);
  return x.protocol === 'https:' && m ? { host: x.host, id: m[1] } : null;
}
const kartAcik = a => { const c = Object.keys(PAKET).map(p => a.fiyat[p] > 0 ? kartCoz(a.kart[p]) : null); return c.some(Boolean); };
const acikAyar = a => ({
  fiyat: a.fiyat, wa: a.wa, mail: a.mail, teslim: a.teslim, satici: a.satici,
  odeme: { kart: Object.keys(PAKET).filter(p => a.fiyat[p] > 0 && kartCoz(a.kart[p])), havale: !!(a.havale.iban && a.havale.ad) }
});
function ibanTamam(s) {
  s = s.replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  if (s.startsWith('TR') && s.length !== 26) return false;
  let r = 0; for (const c of (s.slice(4) + s.slice(0, 4))) for (const d of parseInt(c, 36).toString()) r = (r * 10 + +d) % 97; return r === 1;
}
function ayarTemizle(b) {
  const o = JSON.parse(JSON.stringify(BOS));
  for (const p in PAKET) {
    const f = Math.round(Number((b.fiyat || {})[p]) || 0); if (f < 0 || f > 1e6) throw hata(400, `${PAKET[p]} fiyatı geçersiz.`); o.fiyat[p] = f;
    const k = metin((b.kart || {})[p], 400); if (k && !kartCoz(k)) throw hata(400, `${PAKET[p]} için ödeme linki tanınmadı. Shopify'da ürünü açıp "Create checkout link" ile kopyaladığınız linki yapıştırın.`); o.kart[p] = k;
  }
  const hostlar = new Set(Object.values(o.kart).filter(Boolean).map(k => kartCoz(k).host)); if (hostlar.size > 1) throw hata(400, 'Ödeme linkleri aynı mağazadan olmalı.');
  let w = rakam(b.wa); if (w) { if (w.startsWith('00')) w = w.slice(2); if (w.length === 11 && w[0] === '0') w = '9' + w; if (w.length === 10 && w[0] === '5') w = '90' + w; if (w.length < 10 || w.length > 15) throw hata(400, 'WhatsApp numarası geçersiz.'); } o.wa = w;
  o.mail = metin(b.mail, 120); if (o.mail && !/^\S+@\S+\.\S+$/.test(o.mail)) throw hata(400, 'E-posta adresi geçersiz.');
  const h = b.havale || {}; o.havale = { ad: metin(h.ad, 120), banka: metin(h.banka, 80), iban: metin(h.iban, 50).toUpperCase() };
  if (o.havale.iban && !ibanTamam(o.havale.iban)) throw hata(400, 'IBAN hatalı görünüyor, kontrol edin.');
  const s = b.satici || {}; o.satici = { unvan: metin(s.unvan, 160), adres: metin(s.adres, 300), vergi: metin(s.vergi, 80), mersis: metin(s.mersis, 40), tel: metin(s.tel, 40) };
  o.teslim = metin(b.teslim, 80); return o;
}

/* ---------- sipariş ---------- */
const HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const yeniNo = () => 'DV' + Array.from({ length: 6 }, () => HARF[crypto.randomInt(HARF.length)]).join('');
function kartUrl(a, s) {
  const say = {}; let host = '';
  for (const u of s.urunler) { const k = kartCoz(a.kart[u.p]); if (!k || !(a.fiyat[u.p] > 0)) return null; host = k.host; say[k.id] = (say[k.id] || 0) + 1; }
  const q = new URLSearchParams(); q.set('checkout[email]', s.musteri.mail); q.set('note', 'The Davéssa sipariş no: ' + s.no); q.set('attributes[siparis_no]', s.no);
  return `https://${host}/cart/${Object.entries(say).map(([i, n]) => `${i}:${n}`).join(',')}?${q}`;
}
async function siparisAl(b, ip) {
  if (b.web) return { no: yeniNo() }; // bot tuzağı
  await sinir('siparis', ip, 10, 3600);
  const m = b.musteri || {}, mu = { ad: metin(m.ad, 80), tel: metin(m.tel, 24), mail: metin(m.mail, 120) };
  if (mu.ad.length < 3) throw hata(400, 'Ad soyad eksik.');
  if (rakam(mu.tel).length < 10) throw hata(400, 'Telefon numarası eksik.');
  if (!/^\S+@\S+\.\S{2,}$/.test(mu.mail)) throw hata(400, 'E-posta adresi hatalı.');
  if (b.onay !== true) throw hata(400, 'Devam etmek için koşulları onaylayın.');
  const L = Array.isArray(b.urunler) ? b.urunler.slice(0, 10) : []; if (!L.length) throw hata(400, 'Sepet boş.');
  const a = await ayarOku();
  const urunler = L.map(u => {
    const t = Number(u.t), p = String(u.p); if (!TASARIM.has(t) || !PAKET[p] || (t === 0 && p !== 'atolye')) throw hata(400, 'Sepette tanınmayan bir ürün var.');
    return { t, ad: metin(u.ad, 60), p, fiyat: a.fiyat[p], isim: metin(u.isim, 120), tarih: /^\d{4}-\d\d-\d\d$/.test(u.tarih) ? u.tarih : '', saat: /^\d\d:\d\d$/.test(u.saat) ? u.saat : '', mekan: metin(u.mekan, 200), not: metin(u.not, 1000) };
  });
  if (urunler.some(u => !u.isim)) throw hata(400, 'Davetiyede yazacak isim eksik.');
  const fiyatli = urunler.every(u => u.fiyat > 0), toplam = fiyatli ? urunler.reduce((x, u) => x + u.fiyat, 0) : 0;
  if (Number(b.toplam || 0) !== toplam) throw Object.assign(hata(409, 'Fiyatlar güncellendi. Lütfen yeni toplamı kontrol edip tekrar onaylayın.'), { ayar: acikAyar(a) });
  const s = { no: '', t: Date.now(), durum: 'yeni', musteri: mu, urunler, toplam, odeme: 'sonra', link: '', notum: '', gecmis: [{ d: 'yeni', t: Date.now() }], onay: Date.now() };
  let url = null, havale = null;
  if (toplam && b.odeme === 'kart') { s.no = 'X'; if (!kartUrl(a, s)) throw hata(400, 'Kartla ödeme şu an kullanılamıyor, diğer seçenekleri deneyin.'); s.odeme = 'kart'; }
  else if (toplam && b.odeme === 'havale') { if (!a.havale.iban) throw hata(400, 'Havale bilgisi şu an kullanılamıyor.'); s.odeme = 'havale'; }
  for (let i = 0; ; i++) { s.no = yeniNo(); if (await redis(['SET', `dv:s:${s.no}`, JSON.stringify(s), 'NX'])) break; if (i > 5) throw new Error('no'); }
  await redis(['ZADD', 'dv:liste', s.t, s.no]);
  if (s.odeme === 'kart') url = kartUrl(a, s);
  if (s.odeme === 'havale') havale = a.havale;
  return { no: s.no, toplam, odeme: s.odeme, url, havale };
}
async function takip(b, ip) {
  await sinir('takip', ip, 20, 3600);
  const no = metin(b.no, 12).toUpperCase().replace(/\s/g, ''), son = rakam(b.tel).slice(-4);
  const s = /^DV[A-Z0-9]{6}$/.test(no) && son.length === 4 ? json(await redis(['GET', `dv:s:${no}`])) : null;
  if (!s || rakam(s.musteri.tel).slice(-4) !== son) throw hata(404, 'Bu bilgilerle bir sipariş bulamadık. Sipariş numaranızı ve telefonunuzu kontrol edin.');
  const a = await ayarOku(), bekliyor = s.durum === 'yeni' && s.toplam > 0;
  return { no: s.no, t: s.t, durum: s.durum, toplam: s.toplam, odeme: s.odeme, link: s.link, urunler: s.urunler.map(u => ({ t: u.t, ad: u.ad, p: u.p, isim: u.isim })), gecmis: s.gecmis,
    url: bekliyor && s.odeme === 'kart' ? kartUrl(a, s) : null, havale: bekliyor && s.odeme === 'havale' && a.havale.iban ? a.havale : null };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Sipariş sistemi şu an kapalı.' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'yok';
  try {
    if (req.method === 'GET') return res.status(200).json(acikAyar(await ayarOku()));
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ hata: 'Yöntem desteklenmiyor' }); }
    const b = typeof req.body === 'string' ? (json(req.body) || {}) : (req.body || {});
    switch (b.islem) {
      case 'siparis': return res.status(200).json(await siparisAl(b, ip));
      case 'takip': return res.status(200).json(await takip(b, ip));
      case 'giris': {
        await sinir('giris', ip, 10, 900);
        if (!(await sifreDogru(b.sifre))) throw hata(401, 'Şifre yanlış.');
        return res.status(200).json({ oturum: await oturumAc() });
      }
      case 'kurulum': { // panel şifresini ilk kez belirleme; anahtar bir kez çalışır
        await sinir('kurulum', ip, 10, 900);
        if (ozet(b.anahtar) !== KURULUM) throw hata(401, 'Kurulum linki geçersiz.');
        const s = String(b.sifre || ''); if (s.length < 8 || s.length > 200) throw hata(400, 'Şifre en az 8 karakter olmalı.');
        if (!(await redis(['SET', 'dv:kuruldu:' + KURULUM.slice(0, 12), Date.now(), 'NX']))) throw hata(409, 'Bu link daha önce kullanılmış. Şifrenizle giriş yapın.');
        const tuz = crypto.randomBytes(16).toString('hex'); await redis(['SET', 'dv:sifre', tuz + ':' + scrypt(s, tuz)]);
        return res.status(200).json({ oturum: await oturumAc() });
      }
      case 'cikis': { const t = await oturumSart(req); await redis(['DEL', `dv:oturum:${ozet(t)}`]); return res.status(200).json({ ok: true }); }
      case 'panel': {
        await oturumSart(req);
        const nolar = await redis(['ZREVRANGE', 'dv:liste', 0, 299]);
        const ham = nolar.length ? await redis(['MGET', ...nolar.map(n => `dv:s:${n}`)]) : [];
        return res.status(200).json({ siparisler: ham.map(json).filter(Boolean), ayar: await ayarOku() });
      }
      case 'guncelle': {
        await oturumSart(req);
        const no = metin(b.no, 12), s = json(await redis(['GET', `dv:s:${no}`])); if (!s) throw hata(404, 'Sipariş bulunamadı.');
        if (b.durum !== undefined) { if (!DURUM.has(b.durum)) throw hata(400, 'Geçersiz durum.'); if (b.durum !== s.durum) { s.durum = b.durum; s.gecmis.push({ d: b.durum, t: Date.now() }); s.gecmis = s.gecmis.slice(-30); } }
        if (b.link !== undefined) { const l = metin(b.link, 300); if (l && !/^https:\/\/[^\s"'<>]+$/.test(l)) throw hata(400, 'Davetiye linki https:// ile başlamalı.'); s.link = l; }
        if (b.notum !== undefined) s.notum = metin(b.notum, 2000);
        await redis(['SET', `dv:s:${no}`, JSON.stringify(s), 'XX']); return res.status(200).json({ siparis: s });
      }
      case 'sil': { await oturumSart(req); const no = metin(b.no, 12); await redis(['DEL', `dv:s:${no}`]); await redis(['ZREM', 'dv:liste', no]); return res.status(200).json({ ok: true }); }
      case 'ayar': { await oturumSart(req); const a = ayarTemizle(b.ayar || {}); await redis(['SET', 'dv:ayar', JSON.stringify(a)]); return res.status(200).json({ ayar: a }); }
      default: throw hata(400, 'Geçersiz istek.');
    }
  } catch (e) {
    if (e.kod) return res.status(e.kod).json({ hata: e.message, ...(e.ayar ? { ayar: e.ayar } : {}) });
    console.error('davessa', e.message); return res.status(500).json({ hata: 'Bir sorun oluştu. Lütfen tekrar deneyin.' });
  }
};
