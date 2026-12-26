// The Davéssa: sipariş kaydı, sipariş takibi, yönetim paneli, mağaza ayarları ve çiftlerin misafir listesi (LCV).
// Ziyaretçi sipariş verebilir, kendi siparişini (no + telefon) görebilir ve LCV yanıtı bırakabilir.
// Misafir listesini yalnızca şifresini bilen çift, siparişleri yalnızca panel oturumu görür.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// Tek kullanımlık kurulum anahtarının özeti (anahtarın kendisi kodda yoktur)
const KURULUM = 'a4799e105b8d871dca9d66c5525c6b079c737a0b3be509bc71de7616289b898b';
const URUN = { dugun: 'Düğün davetiyesi', std: 'Save the Date', diger: 'Diğer kutlama davetiyesi' };
const EK = { muzik: 'Müzik', harita: 'Konum ve harita', dil: 'Ek dil', lcv: 'LCV formu ve misafir listesi', dilek: 'Dilek ve temenniler', sayac: 'Geri sayım', program: 'Program', menu: 'Yemek menüsü', sarki: 'Şarkı önerisi', iban: 'Hediye hesabı', acilis: 'Açılış animasyonu', hikaye: 'Hikâyemiz', dress: 'Dress code', domain: 'Domain' };
const DUGUN = new Set([2, 4, 7, 29, 30]), STD = new Set([11, 13, 14, 21, 22, 24, 33]), COCUK = new Set([5, 6, 12, 15, 18, 25, 37]); // COCUK: çocuk doğum günü, şarkı seçilemez. davessa/veri.js içindeki katalogla aynı
const NISANLIK = new Set([]); // hem Save the Date hem nişan olarak satılan tasarım (19 artık yalnızca nişan)
const CIFT = new Set([...DUGUN, ...STD, 1, 3, 8, 19, 27, 28, 32, 34]);
const TASARIM = new Set([...DUGUN, ...STD, 5, 6, 9, 12, 15, 16, 17, 18, 19, 20, 23, 25, 26, 31, 32, 34, 35, 36, 37]);
const DURUM = new Set(['yeni', 'odendi', 'hazirlaniyor', 'onayda', 'teslim', 'iptal']);
const GUN = 86400;

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd.map(String)) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
// birden çok komut tek istekte
async function redisler(L) {
  if (!L.length) return [];
  const r = await fetch(URL_.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(L.map(c => c.map(String))) });
  const j = await r.json(); if (!Array.isArray(j)) throw new Error(j.error || 'pipeline'); return j.map(x => { if (x.error) throw new Error(x.error); return x.result; });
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
  await redis(['SET', `dv:oturum:${ozet(t)}`, await redis(['GET', 'dv:pv']) || 1, 'EX', 30 * GUN]); return t;
}
async function oturumSart(req) {
  const t = String(req.headers['x-panel'] || '');
  const [o, pv] = t ? await redis(['MGET', `dv:oturum:${ozet(t)}`, 'dv:pv']) : []; if (!o || String(o) !== String(pv || 1)) throw hata(401, 'Oturum kapalı. Tekrar giriş yapın.');
  return t;
}

/* ---------- ayarlar ---------- */
// ek ücret kapsamı k: yok = ücretsiz, diger = düğün dışındaki davetiyelerde ücretli, hep = her davetiyede ücretli
const EKB = Object.fromEntries(Object.keys(EK).map(k => [k, { k: k === 'dil' || k === 'domain' ? 'hep' : k === 'muzik' ? 'diger' : 'yok', f: 0 }]));
const KARTB = Object.fromEntries([...Object.keys(URUN), ...Object.keys(EK)].map(k => [k, '']));
const BOS = { fiyat: { dugun: 0, diger: 0, std: 0 }, ek: EKB, kart: KARTB, wa: '', mail: '', insta: '', tiktok: '', havale: { ad: '', banka: '', iban: '' }, satici: { unvan: '', adres: '', vergi: '', mersis: '', tel: '' }, teslim: '' };
// tasarıma özel fiyat: anahtar tasarım numarası (Save the Date olarak satılan nişan tasarımında sonuna s). f: fiyat, l: Shopify linki. Panelden değişir
// her satır bir fiyat paketi: panelde son kayıttan sonra eklenen paketler kayıtlı fiyatların üstüne yazılır, panelden kaydedince panel geçerli olur
const PAKET = [{ 4: 5000, 22: 3000, 24: 3000 }, { 26: 3000, 2: 4500, 7: 4500, 23: 3500 }, { 11: 2500, 21: 3000, 5: 3000, 20: 2500, 18: 3000, 19: 2500, '19s': 2500, 25: 3000, 17: 2500, 13: 3000, 14: 3000, 16: 2500, 9: 2500, 6: 3000, 12: 2500, 15: 2500 }, { 9: 2000, 16: 2000, 15: 2000, 12: 2000, 17: 2000 }, { 30: 5000 }];
const ozelOku = a => { const o = {}, v = a.ozv ?? (a.ozel ? 1 : 0); for (const [k, x] of Object.entries(a.ozel || {})) o[k] = { f: +(x || {}).f || 0, l: (x || {}).l || '' }; PAKET.slice(v).forEach(p => { for (const k in p) o[k] = { l: (o[k] || {}).l || '', f: p[k] }; }); return o; };
const ozelK = (t, std) => t + (std && NISANLIK.has(t) ? 's' : ''), ozelGec = k => /^\d{1,2}s?$/.test(k) && TASARIM.has(parseInt(k, 10));
// eklerin ücreti. f: fiyat, d: düğün davetiyesindeki farklı fiyat, dl: onun Shopify linki
const EKPAKET = { domain: { k: 'hep', f: 1500 }, muzik: { k: 'diger', f: 500 }, dil: { k: 'hep', f: 300, d: 500 } };
const ekD = (a, g, k) => g === 'dugun' && a.ek[k].d > 0;
async function ayarOku() {
  const a = json(await redis(['GET', 'dv:ayar'])) || {}, o = {};
  for (const k in BOS) {
    if (typeof BOS[k] !== 'object') { o[k] = a[k] || BOS[k]; continue; }
    o[k] = {}; for (const q in BOS[k]) o[k][q] = (a[k] || {})[q] ?? BOS[k][q]; // eski paket alanları okunmaz
  }
  o.ozel = ozelOku(a); if ((a.ekv || 0) < 1) for (const k in EKPAKET) o.ek[k] = { ...o.ek[k], ...EKPAKET[k] }; o.ozv = PAKET.length; o.ekv = 1;
  o.tas = a.tas || {}; o.sira = a.sira || []; o.duyuru = { ac: 0, tr: '', en: '', link: '', ...a.duyuru }; o.kapali = { ac: 0, m: '', ...a.kapali }; o.sss = a.sss || []; o.canli = { ilgi: 1, bil: 1, ...a.canli }; return o;
}
// Shopify "Create checkout link" bağlantısı: https://magaza.com/cart/123456:1
function kartCoz(u) {
  let x; try { x = new URL(u); } catch (e) { return null; }
  const m = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/cart\/(\d{5,20})(?::\d+)?\/?$/i.exec(x.pathname);
  return x.protocol === 'https:' && m ? { host: x.host, id: m[1] } : null;
}
const acikAyar = a => ({
  fiyat: a.fiyat, ozel: Object.fromEntries(Object.entries(a.ozel).filter(([, x]) => x.f > 0).map(([k, x]) => [k, { f: x.f, k: !!kartCoz(x.l || '') }])), ek: Object.fromEntries(Object.entries(a.ek).map(([k, x]) => [k, { k: x.k, f: x.f, ...(x.d ? { d: x.d } : {}) }])), wa: a.wa, mail: a.mail, insta: a.insta, tiktok: a.tiktok, teslim: a.teslim, satici: a.satici, tas: a.tas, sira: a.sira, duyuru: a.duyuru.ac ? a.duyuru : null, kapali: a.kapali.ac ? { m: a.kapali.m } : null, sss: a.sss, canli: a.canli,
  odeme: { kart: [...Object.keys(a.kart).filter(k => kartCoz(a.kart[k])), ...Object.keys(a.ek).filter(k => kartCoz(a.ek[k].dl || '')).map(k => k + '_d')], havale: !!(a.havale.iban && a.havale.ad) }
});
function ibanTamam(s) {
  s = s.replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  if (s.startsWith('TR') && s.length !== 26) return false;
  let r = 0; for (const c of (s.slice(4) + s.slice(0, 4))) for (const d of parseInt(c, 36).toString()) r = (r * 10 + +d) % 97; return r === 1;
}
function ayarTemizle(b) {
  const o = JSON.parse(JSON.stringify(BOS));
  const tl = (v, ad) => { const f = Math.round(Number(v) || 0); if (f < 0 || f > 1e6) throw hata(400, `${ad} fiyatı geçersiz.`); return f; };
  for (const p in URUN) o.fiyat[p] = tl((b.fiyat || {})[p], URUN[p]);
  for (const e in EK) { const x = (b.ek || {})[e] || {}; o.ek[e] = { k: ['yok', 'diger', 'hep'].includes(x.k) ? x.k : EKB[e].k, f: tl(x.f, EK[e]) }; const d = tl(x.d, EK[e]), dl = metin(x.dl, 400); if (dl && !kartCoz(dl)) throw hata(400, `${EK[e]}, düğün için ödeme linki tanınmadı.`); if (d) o.ek[e].d = d; if (dl) o.ek[e].dl = dl; }
  for (const p in KARTB) { const k = metin((b.kart || {})[p], 400); if (k && !kartCoz(k)) throw hata(400, `${URUN[p] || EK[p]} için ödeme linki tanınmadı. Shopify'da ürünü açıp "Create checkout link" ile kopyaladığınız linki yapıştırın.`); o.kart[p] = k; }
  o.ozv = PAKET.length; o.ekv = 1; o.ozel = {}; for (const [k, x] of Object.entries(b.ozel && typeof b.ozel === 'object' ? b.ozel : ozelOku({}))) { if (!ozelGec(k)) continue; const f = tl((x || {}).f, 'Tasarım'), l = metin((x || {}).l, 400); if (l && !kartCoz(l)) throw hata(400, 'Tasarıma özel ödeme linki tanınmadı. Shopify\'da ürünü açıp "Create checkout link" ile kopyaladığınız linki yapıştırın.'); if (f || l) o.ozel[k] = { f, l }; }
  const hostlar = new Set([...Object.values(o.kart), ...Object.values(o.ozel).map(x => x.l), ...Object.values(o.ek).map(x => x.dl)].filter(Boolean).map(k => kartCoz(k).host)); if (hostlar.size > 1) throw hata(400, 'Ödeme linkleri aynı mağazadan olmalı.');
  let w = rakam(b.wa); if (w) { if (w.startsWith('00')) w = w.slice(2); if (w.length === 11 && w[0] === '0') w = '9' + w; if (w.length === 10 && w[0] === '5') w = '90' + w; if (w.length < 10 || w.length > 15) throw hata(400, 'WhatsApp numarası geçersiz.'); } o.wa = w;
  o.mail = metin(b.mail, 120); if (o.mail && !/^\S+@\S+\.\S+$/.test(o.mail)) throw hata(400, 'E-posta adresi geçersiz.');
  for (const k of ['insta', 'tiktok']) { const v = metin(b[k], 200).replace(/^https?:\/\/(www\.)?(instagram|tiktok)\.com\//i, '').replace(/[/?#].*$/, '').replace(/^@/, ''); if (v && !/^[\w.]{2,30}$/.test(v)) throw hata(400, (k === 'insta' ? 'Instagram' : 'TikTok') + ' kullanıcı adı geçersiz.'); o[k] = v; }
  const h = b.havale || {}; o.havale = { ad: metin(h.ad, 120), banka: metin(h.banka, 80), iban: metin(h.iban, 50).toUpperCase() };
  if (o.havale.iban && !ibanTamam(o.havale.iban)) throw hata(400, 'IBAN hatalı görünüyor, kontrol edin.');
  const s = b.satici || {}; o.satici = { unvan: metin(s.unvan, 160), adres: metin(s.adres, 300), vergi: metin(s.vergi, 80), mersis: metin(s.mersis, 40), tel: metin(s.tel, 40) };
  o.teslim = metin(b.teslim, 80);
  // vitrin: gizlenen tasarım (g), etiketi (e: cok, fav, yeni, yok) ve sıra
  o.tas = {}; for (const [k, x] of Object.entries(b.tas || {})) { if (!TASARIM.has(+k) || !x) continue; const y = {}; if (x.g) y.g = 1; if (['cok', 'fav', 'yeni', 'yok'].includes(x.e)) y.e = x.e; if (Object.keys(y).length) o.tas[+k] = y; }
  o.sira = [...new Set((Array.isArray(b.sira) ? b.sira : []).map(Number).filter(t => TASARIM.has(t)))];
  const d = b.duyuru || {}, dl = metin(d.link, 300); if (dl && !/^(https:\/\/|#)[^\s"'<>]+$/.test(dl)) throw hata(400, 'Duyuru linki https:// ile başlamalı.'); o.duyuru = { ac: d.ac ? 1 : 0, tr: metin(d.tr, 140), en: metin(d.en, 140), link: dl }; if (o.duyuru.ac && !o.duyuru.tr) throw hata(400, 'Duyuru metnini yazın ya da duyuruyu kapatın.');
  o.kapali = { ac: (b.kapali || {}).ac ? 1 : 0, m: metin((b.kapali || {}).m, 200) };
  o.canli = { ilgi: (b.canli || {}).ilgi === 0 || (b.canli || {}).ilgi === false ? 0 : 1, bil: (b.canli || {}).bil === 0 || (b.canli || {}).bil === false ? 0 : 1 };
  o.sss = (Array.isArray(b.sss) ? b.sss : []).slice(0, 12).map(x => ({ s: metin((x || {}).s, 160), c: metin((x || {}).c, 1200), se: metin((x || {}).se, 160), ce: metin((x || {}).ce, 1200) })).filter(x => x.s && x.c); return o;
}

/* ---------- kendi kodu: panelden sayfaya eklenen bölümler ---------- */
// yer: bölümün sayfadaki yeri, dav-: tek davetiyenin sayfası (hd: yalnızca bir tür ya da tek davetiye). bas = her sayfada çalışan görünmez kod, sabit = ekranda sabit duran parça (yerler davessa/kod.js ile aynı)
const KODYER = new Set(['sec', 'dav-ust', 'dav-form-alt', 'dav-alt', 'ust', 'koleksiyon-ust', 'koleksiyon-alt', 'lcv-alt', 'paylas-alt', 'nasil-alt', 'icd-alt', 'sss-alt', 'yorum-alt', 'son-alt', 'sabit', 'bas']);
// hedef: önizlemede dokunulan yer (en yakın kimlikli öğeden başlayan yol), yon: 0 üstü, 1 altı
const KODHEDEF = /^[\w-]{1,40}(>[a-z0-9-]{1,20}(:\d{1,3}|@[a-z-]{1,16}=[\w-]{1,40})){0,16}$/;
const kodOku = async () => json(await redis(['GET', 'dv:kod'])) || [];
function kodTemizle(L) {
  if (!Array.isArray(L) || L.length > 30) throw hata(400, 'En fazla 30 bölüm eklenebilir.'); const ids = new Set();
  const o = L.map(x => {
    x = x || {}; const id = metin(x.id, 12); if (!/^[a-z0-9]{4,12}$/.test(id) || ids.has(id)) throw hata(400, 'Bölüm kaydedilemedi, sayfayı yenileyin.'); ids.add(id);
    const kod = String(x.kod || '').replace(/\u0000/g, ''); if (kod.length > 120000) throw hata(400, `“${metin(x.ad, 60) || 'Bölüm'}” çok uzun. Bir bölüm en fazla 120.000 karakter olabilir.`);
    const ay = {}; for (const [k, v] of Object.entries(x.ay && typeof x.ay === 'object' ? x.ay : {}).slice(0, 80)) if (/^[\w-]{1,60}$/.test(k) && ['string', 'number', 'boolean'].includes(typeof v)) ay[k] = typeof v === 'string' ? v.slice(0, 6000) : v;
    const o = { id, ad: metin(x.ad, 80) || 'Adsız bölüm', yer: KODYER.has(x.yer) ? x.yer : 'son-alt', ac: x.ac ? 1 : 0, kod, ay, ...((/^dav-/.test(x.yer) || (x.yer === 'sec' && x.dv)) && /^(k:[a-z]{2,12}|u:\d{1,3})$/.test(x.hd) ? { hd: x.hd } : {}), ...(x.yer === 'sec' && KODHEDEF.test(x.hedef) ? { hedef: x.hedef, yon: x.yon ? 1 : 0, et: metin(x.et, 60), ...(x.dv ? { dv: 1 } : {}), ...(/^(yorumlar|siparis|telif|yasal)$/.test(x.sf) ? { sf: x.sf } : {}) } : {}) };
    if (o.yer === 'sec' && !o.hedef) o.yer = 'son-alt'; return o;
  });
  if (JSON.stringify(o).length > 700000) throw hata(400, 'Bölümlerin toplamı çok büyük. Kullanmadıklarınızı silin.'); return o;
}
const kodEski = async () => ((await redis(['LRANGE', 'dv:kode', 0, 9])) || []).map(json).filter(Boolean);
const kodAcik = L => L.filter(x => x.ac && x.kod.trim()).map(({ id, yer, kod, ay, hd, hedef, yon, dv, sf }) => ({ id, yer, kod, ay, hd, hedef, yon, dv, sf }));

/* ---------- sipariş ---------- */
const HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const yeniNo = () => 'DV' + Array.from({ length: 6 }, () => HARF[crypto.randomInt(HARF.length)]).join('');
const ucretli = (a, g, k) => a.ek[k].k === 'hep' || (a.ek[k].k === 'diger' && g !== 'dugun');
// Davetiyenin seçilen bölümleri: yalnızca bilinen alanlar, sınırlı uzunlukta
const TARIH = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '';
function bolumTemizle(b, g, t) {
  b = b && typeof b === 'object' ? b : {}; const o = {}, O = k => b[k] && typeof b[k] === 'object' ? b[k] : b[k] ? {} : null;
  const d = Array.isArray(b.dil) ? [...new Set(b.dil.map(x => metin(x, 24)).filter(Boolean))].slice(0, 5) : []; if (d.length) o.dil = d;
  if (O('muzik') && !COCUK.has(t)) o.muzik = { ad: metin(b.muzik.ad, 160), link: metin(b.muzik.link, 300), bas: metin(b.muzik.bas, 12) };
  if (O('domain')) o.domain = { ad: metin(b.domain.ad, 80).toLowerCase() };
  if (g === 'dugun') {
    if (O('sayac')) o.sayac = { y: metin(b.sayac.y, 120) };
    if (O('acilis')) o.acilis = {};
    if (O('hikaye')) o.hikaye = { m: metin(b.hikaye.m, 1500) };
    if (O('dress')) o.dress = { s: metin(b.dress.s, 60), n: metin(b.dress.n, 300) };
    if (O('lcv')) o.lcv = { son: TARIH(b.lcv.son), kisi: b.lcv.kisi !== false };
    if (O('harita')) o.harita = { adres: metin(b.harita.adres, 300) };
    if (O('program')) o.program = { l: (Array.isArray(b.program.l) ? b.program.l : []).slice(0, 12).map(x => ({ s: /^\d\d:\d\d$/.test((x || {}).s) ? x.s : '', m: metin((x || {}).m, 80) })).filter(x => x.m) };
    if (O('menu')) o.menu = { l: (Array.isArray(b.menu.l) ? b.menu.l : []).slice(0, 8).map(x => ({ s: metin((x || {}).s, 40), m: metin((x || {}).m, 200) })).filter(x => x.m) };
    if (O('sarki')) { o.sarki = { y: metin(b.sarki.y, 200) }; if (!o.lcv) o.lcv = { son: '', kisi: true }; } // şarkılar LCV yanıtıyla gelir
    if (O('iban')) { const x = { ad: metin(b.iban.ad, 120), banka: metin(b.iban.banka, 80), iban: metin(b.iban.iban, 50).toUpperCase() }; if ((x.ad || x.iban) && (!x.ad || !ibanTamam(x.iban))) throw hata(400, 'Hediye hesabındaki IBAN veya ad hatalı görünüyor.'); o.iban = x; }
  }
  return o;
}
const eklerOf = (a, g, b) => Object.keys(EK).filter(k => b[k] && ucretli(a, g, k)).map(k => ({ k, n: k === 'dil' ? b.dil.length : 1, f: ekD(a, g, k) ? a.ek[k].d : a.ek[k].f }));
function kartUrl(a, s) {
  const say = {}; let host = ''; const ekle = (p, n, l) => { const k = kartCoz((l === undefined ? a.kart[p] : l) || ''); if (!k) return false; host = k.host; say[k.id] = (say[k.id] || 0) + n; return true; };
  for (const u of s.urunler) { if (!u.g || !(u.oz ? ekle('', 1, (a.ozel[u.oz] || {}).l || '') : ekle(u.g, 1))) return null; for (const e of u.ek || []) if (!(ekD(a, u.g, e.k) ? ekle('', e.n, a.ek[e.k].dl || '') : ekle(e.k, e.n))) return null; }
  const q = new URLSearchParams(); q.set('checkout[email]', s.musteri.mail); q.set('note', 'The Davéssa sipariş no: ' + s.no); q.set('attributes[siparis_no]', s.no);
  return `https://${host}/cart/${Object.entries(say).map(([i, n]) => `${i}:${n}`).join(',')}?${q}`;
}
async function siparisAl(b, ip, req) {
  if (b.web) return { no: yeniNo() }; // bot tuzağı
  await sinir('siparis', ip, 10, 3600);
  const m = b.musteri || {}, mu = { ad: metin(m.ad, 80), tel: metin(m.tel, 24), wa: metin(m.wa, 24), mail: metin(m.mail, 120) };
  if (mu.ad.length < 3) throw hata(400, 'Ad soyad eksik.');
  if (rakam(mu.tel).length < 10) throw hata(400, 'Telefon numarası eksik.');
  if (!/^\S+@\S+\.\S{2,}$/.test(mu.mail)) throw hata(400, 'E-posta adresi hatalı.');
  if (b.onay !== true) throw hata(400, 'Devam etmek için koşulları onaylayın.');
  const L = Array.isArray(b.urunler) ? b.urunler.slice(0, 10) : []; if (!L.length) throw hata(400, 'Sepet boş.');
  const a = await ayarOku(); if (a.kapali.ac) throw hata(403, a.kapali.m || 'Şu an yeni sipariş alamıyoruz. Kısa süre sonra tekrar deneyin.');
  const urunler = L.map(u => {
    const t = Number(u.t); if (t === 19) u.std = false; if (!TASARIM.has(t) || (u.std ? !STD.has(t) : STD.has(t) && !NISANLIK.has(t))) throw hata(400, 'Sepette tanınmayan bir ürün var.'); if ((a.tas[t] || {}).g) throw hata(400, `${metin(u.ad, 60) || 'Bir tasarım'} şu an satışta değil. Sepetinizden çıkarıp devam edin.`);
    const g = u.std ? 'std' : DUGUN.has(t) ? 'dugun' : 'diger', bl = bolumTemizle(u.b, g, t), ek = eklerOf(a, g, bl);
    const oz = ozelK(t, !!u.std), of = +(a.ozel[oz] || {}).f || 0, taban = of || a.fiyat[g];
    const fiyatli = taban > 0 && ek.every(e => e.f > 0), fiyat = fiyatli ? taban + ek.reduce((x, e) => x + e.f * e.n, 0) : 0;
    return { t, ad: metin(u.ad, 60), g, ...(of ? { oz } : {}), fiyat, isim: metin(u.isim, 120), tarih: TARIH(u.tarih), saat: /^\d\d:\d\d$/.test(u.saat) ? u.saat : '', mekan: metin(u.mekan, 200), not: metin(u.not, 1000), b: bl, ek };
  });
  if (urunler.some(u => !u.isim)) throw hata(400, 'Davetiyede yazacak isim eksik.');
  const fiyatli = urunler.every(u => u.fiyat > 0), toplam = fiyatli ? urunler.reduce((x, u) => x + u.fiyat, 0) : 0;
  if (Number(b.toplam || 0) !== toplam) throw Object.assign(hata(409, 'Fiyatlar güncellendi. Lütfen yeni toplamı kontrol edip tekrar onaylayın.'), { ayar: acikAyar(a) });
  const s = { no: '', t: Date.now(), durum: 'yeni', musteri: mu, urunler, toplam, odeme: 'sonra', link: '', notum: '', dil: b.dil === 'en' ? 'en' : 'tr', gecmis: [{ d: 'yeni', t: Date.now() }], onay: Date.now(), kim: kimOf(b.id), yer: yerOf(req), gor: b.gor === true ? Date.now() : 0 };
  let url = null, havale = null;
  if (toplam && b.odeme === 'kart') { s.no = 'X'; if (!kartUrl(a, s)) throw hata(400, 'Kartla ödeme şu an kullanılamıyor, diğer seçenekleri deneyin.'); s.odeme = 'kart'; }
  else if (toplam && b.odeme === 'havale') { if (!a.havale.iban) throw hata(400, 'Havale bilgisi şu an kullanılamıyor.'); s.odeme = 'havale'; }
  for (let i = 0; ; i++) { s.no = yeniNo(); if (await redis(['SET', `dv:s:${s.no}`, JSON.stringify(s), 'NX'])) break; if (i > 5) throw new Error('no'); }
  await redis(['ZADD', 'dv:liste', s.t, s.no]); await redis(['DEL', 'dv:ist']);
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
  return { no: s.no, t: s.t, durum: s.durum, toplam: s.toplam, odeme: s.odeme, link: s.link, urunler: s.urunler.map(u => ({ t: u.t, ad: u.ad, g: u.g, isim: u.isim, lk: s.durum === 'iptal' ? '' : u.lk || '' })), gecmis: s.gecmis,
    url: bekliyor && s.odeme === 'kart' ? kartUrl(a, s) : null, havale: bekliyor && s.odeme === 'havale' && a.havale.iban ? a.havale : null };
}

/* ---------- misafir listesi (LCV) ---------- */
const kodTamam = k => /^[A-Z0-9]{10}$/.test(k);
const SOZ = 'inci lale gonca kadife saten altin gumus mavi beyaz bahar yildiz deniz ada orkide papatya zambak defne nergis yasemin kumru serce bulut melodi vals keman fener mercan safir opal amber'.split(' ');
const sifreUret = () => { const a = SOZ[crypto.randomInt(SOZ.length)]; let b; do b = SOZ[crypto.randomInt(SOZ.length)]; while (b === a); return `${a}-${b}-${crypto.randomInt(1000, 10000)}`; };
const sade = s => String(s).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
const bugun = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye saati
const omur = t => t ? Math.max(Math.round((Date.parse(t + 'T00:00:00Z') - Date.now()) / 1000) + 180 * GUN, 30 * GUN) : 365 * GUN; // etkinlikten 6 ay sonra kendiliğinden silinir
const listeOku = async kod => json(await redis(['GET', 'dv:l:' + kod]));
async function listeYaz(l) { await redis(['SET', 'dv:l:' + l.kod, JSON.stringify(l), 'EX', omur(l.tarih)]); if (await redis(['EXISTS', 'dv:lm:' + l.kod])) await redis(['EXPIRE', 'dv:lm:' + l.kod, omur(l.tarih)]); }
async function misafirler(kod) { const h = await redis(['HGETALL', 'dv:lm:' + kod]) || []; const L = []; if (Array.isArray(h)) for (let i = 1; i < h.length; i += 2) L.push(json(h[i])); else for (const k in h) L.push(json(h[k])); return L.filter(Boolean); }
const misafirYaz = async (l, L) => { for (let i = 0; i < L.length; i += 100) await redis(['HSET', 'dv:lm:' + l.kod, ...L.slice(i, i + 100).flatMap(m => [m.id, JSON.stringify(m)])]); await redis(['EXPIRE', 'dv:lm:' + l.kod, omur(l.tarih)]); };
const kisiSay = v => Math.min(Math.max(Math.round(Number(v) || 1), 1), 20);
// Siparişteki davetiye için liste açar; her çağrıda yeni şifre üretir ve şifreyi yalnızca bu yanıtta verir
async function listeAc(s, i) {
  const u = s.urunler[i]; if (!u || !u.b || !u.b.lcv) throw hata(400, 'Bu davetiyede LCV seçilmemiş.');
  let l = u.lk ? await listeOku(u.lk) : null; const sifre = sifreUret(), tuz = crypto.randomBytes(12).toString('hex');
  if (!l) { const kod = Array.from({ length: 10 }, () => HARF[crypto.randomInt(HARF.length)]).join(''); l = { kod, no: s.no, son: u.b.lcv.son || '', t: Date.now(), v: 0 }; u.lk = kod; }
  Object.assign(l, { ad: u.isim, tur: CIFT.has(u.t) ? 'cift' : 'tek', tarih: u.tarih, saat: u.saat, mekan: u.mekan, kisi: u.b.lcv.kisi !== false, sifre: tuz + ':' + scrypt(sifre, tuz), v: l.v + 1 });
  await listeYaz(l); return { i, kod: l.kod, sifre };
}
async function ciftOturum(req) {
  const t = String(req.headers['x-misafir'] || ''), v = t ? await redis(['GET', 'dv:lo:' + ozet(t)]) : null, [kod, n] = String(v || '').split(':');
  const l = kod ? await listeOku(kod) : null; if (!l || String(l.v) !== n) throw hata(401, 'Oturum kapalı. Şifrenizle tekrar girin.'); return l;
}
async function ciftOturumAc(l) { const t = crypto.randomBytes(32).toString('base64url'); await redis(['SET', 'dv:lo:' + ozet(t), l.kod + ':' + l.v, 'EX', 30 * GUN]); return t; }
const acikListe = l => ({ kod: l.kod, ad: l.ad, tur: l.tur, tarih: l.tarih, saat: l.saat, mekan: l.mekan, son: l.son, kisi: l.kisi });
async function lcvYanit(b, ip) {
  if (b.web) return { ok: true };
  await sinir('lcv', ip, 150, 3600);
  const kod = metin(b.kod, 12).toUpperCase(), l = kodTamam(kod) ? await listeOku(kod) : null; if (!l) throw hata(404, 'Bu davetiyenin katılım formu bulunamadı.');
  if (l.son && bugun() > l.son) throw hata(410, 'Yanıt süresi doldu. Katılım durumunuzu davet sahiplerine doğrudan bildirin.');
  const ad = metin(b.ad, 80).replace(/\s+/g, ' '); if (ad.length < 2) throw hata(400, 'Adınızı ve soyadınızı yazın.');
  if (!['evet', 'hayir'].includes(b.durum)) throw hata(400, 'Katılıp katılmayacağınızı seçin.');
  const L = await misafirler(kod), n = sade(ad), v = L.find(m => sade(m.ad) === n); if (!v && L.length >= 2000) throw hata(400, 'Liste dolu.');
  const m = { ...(v || { id: crypto.randomBytes(6).toString('hex'), ad, tel: '', taraf: '', t: Date.now(), y: 1 }), d: b.durum, k: b.durum === 'evet' ? (l.kisi && b.kisi ? kisiSay(b.kisi) : v ? v.k : 1) : v ? v.k : 1, on: Date.now(), msj: metin(b.mesaj, 600) || (v && v.msj) || '' };
  await misafirYaz(l, [m]); return { ok: true };
}

/* ---------- yorumlar: ziyaretçi yazar, panelden onaylanınca sitede görünür ---------- */
const hepsi = async k => { const h = await redis(['HGETALL', k]) || [], L = []; if (Array.isArray(h)) for (let i = 1; i < h.length; i += 2) L.push(json(h[i])); else for (const q in h) L.push(json(h[q])); return L.filter(Boolean).sort((a, b) => b.t - a.t); };
const acikYorum = y => ({ ad: y.ad, y: y.y, b: y.b, m: y.m, t: y.t, dg: !!y.no, ...(y.o ? { o: 1 } : {}), ...(y.c ? { c: y.c } : {}) });
async function yorumAl(b, ip) {
  if (b.web) return { ok: true };
  await sinir('yorum', ip, 5, 3600);
  const y = Math.round(Number(b.y)), ad = metin(b.ad, 60), m = metin(b.m, 1200), mail = metin(b.mail, 120), no = metin(b.no, 12).toUpperCase();
  if (!(y >= 1 && y <= 5)) throw hata(400, 'Kaç yıldız verdiğinizi seçin.');
  if (ad.length < 2) throw hata(400, 'İsminizi yazın.');
  if (!/^\S+@\S+\.\S{2,}$/.test(mail)) throw hata(400, 'Geçerli bir e-posta yazın.');
  if (m.length < 10) throw hata(400, 'Birkaç cümleyle anlatır mısınız?');
  if (Number(await redis(['HLEN', 'dv:yb'])) >= 300) throw hata(429, 'Şu an yorum alamıyoruz. Lütfen daha sonra tekrar deneyin.');
  const s = /^DV[A-Z0-9]{6}$/.test(no) ? json(await redis(['GET', 'dv:s:' + no])) : null, uyar = s && s.musteri.mail.toLowerCase() === mail.toLowerCase();
  const o = { id: crypto.randomBytes(6).toString('hex'), y, ad, b: metin(b.b, 90), m, mail, no: uyar ? no : '', t: Date.now() };
  await redis(['HSET', 'dv:yb', o.id, JSON.stringify(o)]); return { ok: true };
}

/* ---------- sayaç: kişi bilgisi tutmadan günlük toplamlar (ziyaret, önizleme, sepete ekleme, WhatsApp) ---------- */
async function sayacYaz(b, ip) {
  await sinir('say', ip, 80, 3600);
  const g = bugun(), k = 'dv:say:' + g.slice(0, 7), C = [], ek = (f, n) => { n = Math.min(20, Math.max(0, Math.round(Number(n) || 0))); if (n) C.push(['HINCRBY', k, g.slice(8) + '.' + f, n]); };
  if (b.z) ek('z', 1); if (b.w) ek('w', 1);
  for (const [p, o] of [['o', b.o], ['s', b.s]]) for (const t of Object.keys(o && typeof o === 'object' ? o : {}).slice(0, 25)) if (TASARIM.has(+t)) ek(p + +t, o[t]);
  if (C.length) await redisler([...C, ['EXPIRE', k, 430 * GUN]]); return { ok: true };
}
async function sayacOku() {
  const d = new Date(Date.now() + 3 * 3600e3), ay = [0, 1, 2].map(n => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - n, 1)).toISOString().slice(0, 7)), R = await redisler(ay.map(x => ['HGETALL', 'dv:say:' + x])), o = {};
  R.forEach((h, i) => { const E = Array.isArray(h) ? h.reduce((t, x, j) => (j % 2 ? t[t.length - 1].push(x) : t.push([x]), t), []) : Object.entries(h || {}); for (const [f, n] of E) { const [g, q] = f.split('.'); (o[ay[i] + '-' + g] = o[ay[i] + '-' + g] || {})[q] = +n; } }); return o;
}
/* ---------- gerçek hareketler: önizleme, sepete ekleme, sipariş ve ödeme. Konum yalnızca il ya da ülkedir. İsim, yalnızca sipariş verirken izin verip ödeyen müşterinin adı ve soyadının baş harfidir ---------- */
const IL = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Amasya,Ankara,Antalya,Artvin,Aydın,Balıkesir,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Isparta,Mersin,İstanbul,İzmir,Kars,Kastamonu,Kayseri,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Kahramanmaraş,Mardin,Muğla,Muş,Nevşehir,Niğde,Ordu,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Şanlıurfa,Uşak,Van,Yozgat,Zonguldak,Aksaray,Bayburt,Karaman,Kırıkkale,Batman,Şırnak,Bartın,Ardahan,Iğdır,Yalova,Karabük,Kilis,Osmaniye,Düzce'.split(','), PARALI = ['odendi', 'hazirlaniyor', 'onayda', 'teslim'];
const yerOf = req => { const c = String(req.headers['x-vercel-ip-country'] || '').toUpperCase(), g = Number(req.headers['x-vercel-ip-country-region']); return c === 'TR' ? IL[g - 1] || '' : /^[A-Z]{2}$/.test(c) ? c : ''; };
const kimOf = id => /^[a-z0-9]{8,16}$/.test(id = metin(id, 16)) ? ozet('kim:' + id).slice(0, 12) : '', gorAd = a => { const p = metin(a, 80).split(/\s+/).filter(Boolean).map(x => x[0].toLocaleUpperCase('tr') + x.slice(1).toLocaleLowerCase('tr')); return p.length ? p[0].slice(0, 20) + (p.length > 1 ? ' ' + p[p.length - 1][0] + '.' : '') : ''; };
// aynı kişi aynı tasarımla saatte bir kez yazılır
async function akisYaz(e, u, k, yer) { if (!k || !(await redis(['SET', `dv:ak1:${e}:${u}:${k}`, '1', 'NX', 'EX', 3600]))) return; await redisler([['LPUSH', 'dv:ak', JSON.stringify({ i: crypto.randomBytes(5).toString('hex'), e, u, k, yer, t: Date.now() })], ['LTRIM', 'dv:ak', 0, 119], ['EXPIRE', 'dv:ak', 30 * GUN]]); }
async function ilgi() {
  const h = json(await redis(['GET', 'dv:ist'])); if (h) return h;
  const [C, N] = await Promise.all([sayacOku(), redis(['ZREVRANGE', 'dv:liste', 0, 149])]), S = N.length ? (await redis(['MGET', ...N.map(n => 'dv:s:' + n)])).map(json).filter(Boolean) : [], o = {}, p = {}, s = {}, son = [], sinirT = Date.now() - 30 * GUN * 1000, g0 = new Date(sinirT + 3 * 3600e3).toISOString().slice(0, 10);
  for (const g in C) if (g > g0) for (const k in C[g]) { const q = k[0] === 'o' ? o : k[0] === 's' ? p : null, u = k.slice(1); if (q && u) q[u] = (q[u] || 0) + C[g][k]; }
  for (const x of S) if (x.t > sinirT && x.durum !== 'iptal') { const al = PARALI.includes(x.durum), t = al ? (x.gecmis.find(g => PARALI.includes(g.d)) || x).t : x.t; x.urunler.forEach((u, n) => { if (al) s[u.t] = (s[u.t] || 0) + 1; if (x.kaynak !== 'elle' && (al || Date.now() - t < 3 * GUN * 1000)) son.push({ i: ozet(x.no + n + al).slice(0, 10), e: al ? 'a' : 'r', u: u.t, k: x.kim || '', yer: x.yer || '', t, ...(al && x.gor ? { ad: gorAd(x.musteri.ad) } : {}) }); }); }
  const y = { o, p, s, son: son.sort((a, b) => b.t - a.t).slice(0, 30) }; await redis(['SET', 'dv:ist', JSON.stringify(y), 'EX', 120]); return y;
}
const acikIlgi = i => i && { o: i.o, p: i.p, s: i.s };
// kendi hareketiniz size gösterilmez; bakma bir gün, sepet yedi gün sonra akıştan düşer
// o an sitede olanlar: tek listede "tasarım:rastgele kod" (0 = ana sayfa), 75 saniye haber gelmeyen düşer. n = o tasarıma bakan herkes, c = sizden başka bakanlar, z = sitedeki kişi
async function buradakiler(t, id, onceki) {
  const z = Date.now(), R = await redisler([['ZREM', 'dv:cn', `${Number(onceki) || 0}:${id}`], ['ZADD', 'dv:cn', z, `${t}:${id}`], ['ZREMRANGEBYSCORE', 'dv:cn', 0, z - 75000], ['ZREVRANGE', 'dv:cn', 0, 4999], ['EXPIRE', 'dv:cn', 300]]), c = {}, K = new Set(); let n = 0;
  for (const x of R[3] || []) { const [u, k] = String(x).split(':'); K.add(k); if (+u === t) n++; if (+u && k !== id) c[u] = (c[u] || 0) + 1; } return { n: n || 1, c, z: K.size || 1 };
}
async function akis(b, ip) {
  await sinir('akis', ip, 400, 3600); const k = kimOf(b.id), z = Date.now(); if (!k) throw hata(400, 'Geçersiz istek.'); const [L, i, h] = await Promise.all([redis(['LRANGE', 'dv:ak', 0, 119]), ilgi(), buradakiler(0, k, b.e)]);
  return { ...h, akis: [...(L || []).map(json).filter(x => x && z - x.t < (x.e === 'b' ? 1 : 7) * GUN * 1000), ...i.son].filter(x => x.k !== k).sort((p, q) => q.t - p.t).slice(0, 24).map(x => ({ i: x.i, e: x.e, u: x.u, yer: x.yer, ad: x.ad, sn: Math.max(0, Math.round((z - x.t) / 1000)) })) };
}
async function sepetYaz(b, ip, req) { await sinir('olay', ip, 40, 3600); const u = Number(b.u); if (!TASARIM.has(u)) throw hata(400, 'Geçersiz istek.'); await akisYaz('s', u, kimOf(b.id), yerOf(req)); return { ok: true }; }
async function canliBak(b, ip, req) {
  await sinir('canli', ip, 400, 3600); const t = Number(b.u), id = kimOf(b.id); if (!TASARIM.has(t) || !id) throw hata(400, 'Geçersiz istek.');
  const h = await buradakiler(t, id, b.e); if (b.ilk) await akisYaz('b', t, id, yerOf(req)); return h;
}
/* ---------- panelden elle sipariş ---------- */
const listelerAc = async s => { const S = []; if (['odendi', 'hazirlaniyor', 'onayda', 'teslim'].includes(s.durum)) for (let i = 0; i < s.urunler.length; i++) if (s.urunler[i].b && s.urunler[i].b.lcv && !s.urunler[i].lk) S.push(await listeAc(s, i)); return S; };
const fiyatTL = v => { const f = Math.round(Number(v) || 0); if (f < 0 || f > 1e6) throw hata(400, 'Tutar geçersiz.'); return f; };
async function elleEkle(b) {
  const mu = { ad: metin(b.ad, 80), tel: metin(b.tel, 24), wa: '', mail: metin(b.mail, 120) }, t = Number(b.t), std = !!b.std, f = fiyatTL(b.toplam), simdi = Date.now();
  if (mu.ad.length < 2) throw hata(400, 'Müşterinin adını yazın.'); if (mu.mail && !/^\S+@\S+\.\S{2,}$/.test(mu.mail)) throw hata(400, 'E-posta adresi hatalı.');
  if (!TASARIM.has(t) || (std ? !STD.has(t) : STD.has(t) && !NISANLIK.has(t))) throw hata(400, 'Tasarımı seçin.');
  const durum = DURUM.has(b.durum) ? b.durum : 'yeni', g = std ? 'std' : DUGUN.has(t) ? 'dugun' : 'diger', isim = metin(b.isim, 120) || mu.ad;
  const s = { no: '', t: simdi, durum, musteri: mu, urunler: [{ t, ad: metin(b.urun, 60), g, fiyat: f, isim, tarih: TARIH(b.tarih), saat: /^\d\d:\d\d$/.test(b.saat) ? b.saat : '', mekan: metin(b.mekan, 200), not: metin(b.not, 1000), b: b.lcv ? { lcv: { son: '', kisi: true } } : {}, ek: [] }], toplam: f, odeme: 'elle', link: '', notum: '', dil: 'tr', gecmis: [{ d: 'yeni', t: simdi }, ...(durum !== 'yeni' ? [{ d: durum, t: simdi }] : [])], kaynak: 'elle' };
  for (let i = 0; ; i++) { s.no = yeniNo(); if (await redis(['SET', `dv:s:${s.no}`, JSON.stringify(s), 'NX'])) break; if (i > 5) throw new Error('no'); }
  await redis(['DEL', 'dv:ist']); await redis(['ZADD', 'dv:liste', s.t, s.no]); const sifreler = await listelerAc(s); if (sifreler.length) await redis(['SET', `dv:s:${s.no}`, JSON.stringify(s), 'XX']); return { siparis: s, sifreler };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Sipariş sistemi şu an kapalı.' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'yok';
  try {
    if (req.method === 'GET' && /[?&]kod=1\b/.test(req.url || '')) { const L = kodAcik(await kodOku()); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10'); return res.status(200).json({ kod: L }); }
    if (req.method === 'GET' && /[?&]g=/.test(req.url || '')) {
      const id = (/[?&]g=([a-f0-9]{16})\b/.exec(req.url) || [])[1], x = id ? json(await redis(['GET', 'dv:g:' + id])) : null; if (!x) throw hata(404, 'Görsel bulunamadı.');
      res.statusCode = 200; res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable'); res.setHeader('Content-Type', x.t); return res.end(Buffer.from(x.d, 'base64'));
    }
    if (req.method === 'GET') { const [a, y, ist] = await Promise.all([ayarOku(), hepsi('dv:yo'), ilgi().catch(() => null)]); const n = y.length, hep = /[?&]yorum=hepsi\b/.test(req.url || ''); return res.status(200).json({ ...acikAyar(a), yorum: y.sort((p, q) => (q.o || 0) - (p.o || 0) || q.t - p.t).slice(0, hep ? 1000 : 12).map(acikYorum), yorumN: n, ist: acikIlgi(ist), yorumO: n ? Math.round(y.reduce((t, q) => t + q.y, 0) / n * 10) / 10 : 0 }); }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ hata: 'Yöntem desteklenmiyor' }); }
    const b = typeof req.body === 'string' ? (json(req.body) || {}) : (req.body || {});
    switch (b.islem) {
      case 'siparis': return res.status(200).json(await siparisAl(b, ip, req));
      case 'yorum': return res.status(200).json(await yorumAl(b, ip));
      case 'say': return res.status(200).json(await sayacYaz(b, ip));
      case 'favori': { // gerçek favori sayısı: her cihaz bir tasarımı bir kez favoriye alır, geri de alabilir
        const t = Number(b.u), id = kimOf(b.id); if (!TASARIM.has(t) || !id) throw hata(400, 'Geçersiz istek.'); const yz = b.ac === 0 || b.ac === 1; await sinir(yz ? 'fav' : 'favo', ip, yz ? 80 : 600, 3600);
        if (yz) await redis(b.ac ? ['HSET', 'dv:fv:' + t, id, Date.now()] : ['HDEL', 'dv:fv:' + t, id]); return res.status(200).json({ n: Number(await redis(['HLEN', 'dv:fv:' + t])) || 0 });
      }
      case 'canli': return res.status(200).json(await canliBak(b, ip, req));
      case 'sepet': return res.status(200).json(await sepetYaz(b, ip, req));
      case 'akis': return res.status(200).json(await akis(b, ip));
      case 'takip': return res.status(200).json(await takip(b, ip));
      case 'lcv-bilgi': { await sinir('lcvb', ip, 300, 3600); const k = metin(b.kod, 12).toUpperCase(), l = kodTamam(k) ? await listeOku(k) : null; if (!l) throw hata(404, 'Bu davetiyenin katılım formu bulunamadı.'); return res.status(200).json({ ...acikListe(l), kapali: !!(l.son && bugun() > l.son) }); }
      case 'lcv-yanit': return res.status(200).json(await lcvYanit(b, ip));
      case 'misafir-giris': {
        await sinir('mgiris', ip, 12, 900); const k = metin(b.kod, 12).toUpperCase(), l = kodTamam(k) ? await listeOku(k) : null;
        if (l) await sinir('mkod', l.kod, 60, 3600);
        const [tuz, h] = l ? l.sifre.split(':') : ['x', ''], g = scrypt(metin(b.sifre, 80), tuz); if (!l || !esit(g, h)) throw hata(401, 'Şifre yanlış. Size gönderdiğimiz mesajdaki şifreyi yazın.');
        return res.status(200).json({ oturum: await ciftOturumAc(l) });
      }
      case 'misafir': { const l = await ciftOturum(req); return res.status(200).json({ bilgi: acikListe(l), liste: await misafirler(l.kod) }); }
      case 'misafir-ekle': {
        const l = await ciftOturum(req), V = await misafirler(l.kod), ad = new Set(V.map(m => sade(m.ad))), Y = [];
        for (const x of (Array.isArray(b.liste) ? b.liste : []).slice(0, 1000)) { const a = metin((x || {}).ad, 80).replace(/\s+/g, ' '), n = sade(a); if (n.length < 2 || ad.has(n)) continue; ad.add(n); Y.push({ id: crypto.randomBytes(6).toString('hex'), ad: a, tel: metin(x.tel, 24), k: kisiSay(x.k), d: 'yok', taraf: ['a', 'b'].includes(x.taraf) ? x.taraf : '', t: Date.now(), msj: '' }); }
        if (V.length + Y.length > 2000) throw hata(400, 'Listeye en fazla 2000 davetli eklenebilir.');
        if (Y.length) await misafirYaz(l, Y); return res.status(200).json({ eklenen: Y.length, liste: await misafirler(l.kod) });
      }
      case 'misafir-duzen': {
        const l = await ciftOturum(req), id = metin(b.id, 16), m = json(await redis(['HGET', 'dv:lm:' + l.kod, id])); if (!m) throw hata(404, 'Bu davetli listede yok.');
        if (b.ad !== undefined) { const a = metin(b.ad, 80); if (a.length < 2) throw hata(400, 'İsim boş olamaz.'); m.ad = a; } if (b.tel !== undefined) m.tel = metin(b.tel, 24); if (b.k !== undefined) m.k = kisiSay(b.k);
        if (b.taraf !== undefined) m.taraf = ['a', 'b'].includes(b.taraf) ? b.taraf : ''; if (['evet', 'yok', 'hayir'].includes(b.d) && b.d !== m.d) { m.d = b.d; m.on = 0; m.el = Date.now(); } if (b.y === 0) delete m.y;
        await misafirYaz(l, [m]); return res.status(200).json({ misafir: m });
      }
      case 'misafir-sil': { const l = await ciftOturum(req); await redis(['HDEL', 'dv:lm:' + l.kod, metin(b.id, 16)]); return res.status(200).json({ ok: true }); }
      case 'misafir-ayar': {
        const l = await ciftOturum(req); let t; if (b.son !== undefined) l.son = TARIH(b.son);
        if (b.yeni !== undefined) { const [tz, h] = l.sifre.split(':'); if (!esit(scrypt(metin(b.eski, 80), tz), h)) throw hata(400, 'Şu anki şifreniz yanlış.'); const y = metin(b.yeni, 80); if (y.length < 8) throw hata(400, 'Yeni şifre en az 8 karakter olmalı.'); const q = crypto.randomBytes(12).toString('hex'); l.sifre = q + ':' + scrypt(y, q); l.v++; t = await ciftOturumAc(l); }
        await listeYaz(l); return res.status(200).json({ bilgi: acikListe(l), ...(t ? { oturum: t } : {}) });
      }
      case 'misafir-cikis': { await redis(['DEL', 'dv:lo:' + ozet(String(req.headers['x-misafir'] || ''))]); return res.status(200).json({ ok: true }); }
      case 'giris': {
        await sinir('giris', ip, 10, 900);
        if (!(await sifreDogru(b.sifre)) && !(await sifreDogru(String(b.sifre || '').trim()))) throw (await redis(['EXISTS', 'dv:sifre'])) ? hata(401, 'Şifre yanlış. “Göster”e dokunup yazdığınızı kontrol edin.') : hata(409, 'Panel şifresi henüz belirlenmemiş. Önce size verilen şifre belirleme linkini açın.');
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
        const nolar = await redis(['ZREVRANGE', 'dv:liste', 0, 499]);
        const ham = nolar.length ? await redis(['MGET', ...nolar.map(n => `dv:s:${n}`)]) : [];
        return res.status(200).json({ siparisler: ham.map(json).filter(Boolean), ayar: await ayarOku(), yorum: { bekleyen: await hepsi('dv:yb'), yayinda: await hepsi('dv:yo') }, sayac: await sayacOku() });
      }
      // panel açıkken dakikada bir sorulur: yeni sipariş veya yorum var mı
      case 'panel-kisa': { await oturumSart(req); const [n, y] = await redisler([['ZREVRANGE', 'dv:liste', 0, 0], ['HLEN', 'dv:yb']]); return res.status(200).json({ son: (n || [])[0] || '', yorum: Number(y) || 0 }); }
      case 'siparis-ekle': { await oturumSart(req); return res.status(200).json(await elleEkle(b.siparis || {})); }
      case 'listeler': {
        await oturumSart(req); const K = (Array.isArray(b.kodlar) ? b.kodlar : []).map(k => metin(k, 12).toUpperCase()).filter(kodTamam).slice(0, 100), R = await redisler(K.flatMap(k => [['GET', 'dv:l:' + k], ['HVALS', 'dv:lm:' + k]]));
        // yalnızca sayılar döner; davetlilerin adı ve telefonu panele gelmez
        return res.status(200).json({ listeler: K.map((k, i) => { const l = json(R[2 * i]), M = (R[2 * i + 1] || []).map(json).filter(Boolean), n = d => M.filter(m => !d || m.d === d).reduce((t, m) => t + (+m.k || 1), 0); return { kod: k, yok: !l, son: l ? l.son : '', davetli: n(), evet: n('evet'), hayir: n('hayir'), bekleyen: n('yok') }; }) });
      }
      case 'yorum-duzen': {
        await oturumSart(req); const id = metin(b.id, 16), k = 'dv:yo', y = json(await redis(['HGET', k, id])); if (!y) throw hata(404, 'Yorum bulunamadı.');
        if (b.o !== undefined) { if (b.o) y.o = 1; else delete y.o; } if (b.c !== undefined) { const c = metin(b.c, 600); if (c) y.c = c; else delete y.c; } // müşterinin yazdığı metin ve yıldız değiştirilemez
        await redis(['HSET', k, id, JSON.stringify(y)]); return res.status(200).json({ yorum: { bekleyen: await hepsi('dv:yb'), yayinda: await hepsi('dv:yo') } });
      }
      case 'sifre-degistir': {
        await oturumSart(req); await sinir('giris', ip, 10, 900); if (!(await sifreDogru(b.eski))) throw hata(400, 'Şu anki şifreniz yanlış.');
        const s = String(b.yeni || ''); if (s.length < 8 || s.length > 200) throw hata(400, 'Yeni şifre en az 8 karakter olmalı.');
        const tuz = crypto.randomBytes(16).toString('hex'); await redis(['SET', 'dv:sifre', tuz + ':' + scrypt(s, tuz)]); await redis(['SET', 'dv:pv', Date.now()]); return res.status(200).json({ oturum: await oturumAc() });
      }
      case 'yorum-onay': {
        await oturumSart(req); const id = metin(b.id, 16), K = b.yayin ? ['dv:yb', 'dv:yo'] : ['dv:yo', 'dv:yb'], y = await redis(['HGET', K[0], id]); if (!y) throw hata(404, 'Yorum bulunamadı.');
        await redis(['HSET', K[1], id, y]); await redis(['HDEL', K[0], id]); return res.status(200).json({ yorum: { bekleyen: await hepsi('dv:yb'), yayinda: await hepsi('dv:yo') } });
      }
      case 'yorum-sil': { await oturumSart(req); const id = metin(b.id, 16); await redis(['HDEL', 'dv:yb', id]); await redis(['HDEL', 'dv:yo', id]); return res.status(200).json({ yorum: { bekleyen: await hepsi('dv:yb'), yayinda: await hepsi('dv:yo') } }); }
      case 'guncelle': {
        await oturumSart(req);
        const no = metin(b.no, 12), s = json(await redis(['GET', `dv:s:${no}`])); if (!s) throw hata(404, 'Sipariş bulunamadı.');
        if (b.durum !== undefined) { if (!DURUM.has(b.durum)) throw hata(400, 'Geçersiz durum.'); if (b.durum !== s.durum) { s.durum = b.durum; s.gecmis.push({ d: b.durum, t: Date.now() }); s.gecmis = s.gecmis.slice(-30); } }
        if (b.link !== undefined) { const l = metin(b.link, 300); if (l && !/^https:\/\/[^\s"'<>]+$/.test(l)) throw hata(400, 'Davetiye linki https:// ile başlamalı.'); s.link = l; }
        if (b.notum !== undefined) s.notum = metin(b.notum, 2000);
        if (b.gor === 0) s.gor = 0; // isim izni yalnızca geri alınabilir, izni müşteri verir
        await redis(['DEL', 'dv:ist']);
        if (b.yi !== undefined) s.yi = b.yi ? Date.now() : 0; // yorum istendi işareti
        if (b.toplam !== undefined) s.toplam = fiyatTL(b.toplam);
        if (b.musteri) { const q = b.musteri; if (q.ad !== undefined) { const v = metin(q.ad, 80); if (v.length < 2) throw hata(400, 'Müşterinin adı boş olamaz.'); s.musteri.ad = v; } for (const [k, n] of [['tel', 24], ['wa', 24], ['mail', 120]]) if (q[k] !== undefined) s.musteri[k] = metin(q[k], n); }
        if (Array.isArray(b.urunler)) for (let i = 0; i < Math.min(b.urunler.length, s.urunler.length); i++) {
          const q = b.urunler[i] || {}, u = s.urunler[i]; if (q.isim !== undefined) { const v = metin(q.isim, 120); if (!v) throw hata(400, 'Davetiyedeki isim boş olamaz.'); u.isim = v; }
          if (q.tarih !== undefined) u.tarih = TARIH(q.tarih); if (q.saat !== undefined) u.saat = /^\d\d:\d\d$/.test(q.saat) ? q.saat : ''; if (q.mekan !== undefined) u.mekan = metin(q.mekan, 200); if (q.not !== undefined) u.not = metin(q.not, 1000);
          const l = u.lk ? await listeOku(u.lk) : null; if (l) { Object.assign(l, { ad: u.isim, tarih: u.tarih, saat: u.saat, mekan: u.mekan }); await listeYaz(l); }
        }
        // ödeme alındı olarak işaretlenince misafir listesi kendiliğinden açılır
        const sifreler = await listelerAc(s);
        await redis(['SET', `dv:s:${no}`, JSON.stringify(s), 'XX']); return res.status(200).json({ siparis: s, sifreler });
      }
      case 'misafir-ac': {
        await oturumSart(req); const no = metin(b.no, 12), s = json(await redis(['GET', `dv:s:${no}`])); if (!s) throw hata(404, 'Sipariş bulunamadı.');
        const x = await listeAc(s, Number(b.i) || 0); await redis(['SET', `dv:s:${no}`, JSON.stringify(s), 'XX']); return res.status(200).json({ siparis: s, sifreler: [x] });
      }
      case 'sil': { await oturumSart(req); const no = metin(b.no, 12), e = json(await redis(['GET', `dv:s:${no}`])); for (const u of (e && e.urunler) || []) if (u.lk) { await redis(['DEL', 'dv:l:' + u.lk]); await redis(['DEL', 'dv:lm:' + u.lk]); } await redis(['DEL', 'dv:ist']); await redis(['DEL', `dv:s:${no}`]); await redis(['ZREM', 'dv:liste', no]); return res.status(200).json({ ok: true }); }
      case 'ayar': { await oturumSart(req); const a = ayarTemizle(b.ayar || {}); await redis(['SET', 'dv:ayar', JSON.stringify(a)]); return res.status(200).json({ ayar: a }); }
      case 'kod': { await oturumSart(req); return res.status(200).json({ liste: await kodOku(), eski: await kodEski() }); }
      case 'kod-eski': { await oturumSart(req); const x = json(await redis(['GET', 'dv:kode:' + (Number(b.t) || 0)])); if (!x) throw hata(404, 'Bu kayıt artık yok.'); return res.status(200).json({ liste: x }); }
      case 'kod-kaydet': {
        await oturumSart(req); const L = kodTemizle(b.liste), once = await redis(['GET', 'dv:kod']);
        if (once && once !== JSON.stringify(L)) { const t = Date.now(); await redis(['SET', 'dv:kode:' + t, once, 'EX', 15552000]); await redis(['LPUSH', 'dv:kode', JSON.stringify({ t, n: (json(once) || []).length })]); await redis(['LTRIM', 'dv:kode', 0, 9]); }
        await redis(['SET', 'dv:kod', JSON.stringify(L)]); return res.status(200).json({ liste: L, eski: await kodEski() });
      }
      case 'gorsel': {
        await oturumSart(req); const m = /^data:(image\/(?:webp|jpeg|png|gif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(b.v || '')); if (!m) throw hata(400, 'Görsel okunamadı. JPG, PNG veya WebP yükleyin.'); if (m[2].length > 900000) throw hata(400, 'Görsel çok büyük.');
        const id = ozet(m[2]).slice(0, 16); await redis(['SET', 'dv:g:' + id, JSON.stringify({ t: m[1], d: m[2] })]); return res.status(200).json({ url: '/api/davessa?g=' + id });
      }
      default: throw hata(400, 'Geçersiz istek.');
    }
  } catch (e) {
    if (e.kod) return res.status(e.kod).json({ hata: e.message, ...(e.ayar ? { ayar: e.ayar } : {}) });
    console.error('davessa', e.message); return res.status(500).json({ hata: 'Bir sorun oluştu. Lütfen tekrar deneyin.' });
  }
};
