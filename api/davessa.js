// The Davéssa: sipariş kaydı, sipariş takibi, yönetim paneli, mağaza ayarları ve çiftlerin misafir listesi (LCV).
// Ziyaretçi sipariş verebilir, kendi siparişini (no + telefon) görebilir ve LCV yanıtı bırakabilir.
// Misafir listesini yalnızca şifresini bilen çift, siparişleri yalnızca panel oturumu görür.
const crypto = require('crypto');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
// Tek kullanımlık kurulum anahtarının özeti (anahtarın kendisi kodda yoktur)
const KURULUM = '7097c64943bdb4def77c544b80d591b2fd1fe9eb4973105f560dc44e82c457d7';
const URUN = { dugun: 'Düğün davetiyesi', std: 'Save the Date', diger: 'Diğer kutlama davetiyesi' };
const EK = { muzik: 'Müzik', harita: 'Konum ve harita', dil: 'Ek dil', lcv: 'LCV formu ve misafir listesi', dilek: 'Dilek ve temenniler', sayac: 'Geri sayım', program: 'Program', menu: 'Yemek menüsü', iban: 'Hediye hesabı', acilis: 'Açılış animasyonu', hikaye: 'Hikâyemiz', dress: 'Dress code', domain: 'Domain' };
const DUGUN = new Set([2, 4, 7]), STD = new Set([11, 13, 14, 19, 21, 22, 24]); // davessa/veri.js içindeki katalogla aynı
const NISANLIK = new Set([19]); // hem Save the Date hem nişan olarak satılan tasarım
const CIFT = new Set([...DUGUN, ...STD, 1, 3, 8, 27, 28]);
const TASARIM = new Set([...DUGUN, ...STD, 5, 6, 9, 12, 15, 16, 17, 18, 20, 23, 25, 26]);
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
// ek ücret kapsamı k: yok = ücretsiz, diger = düğün dışındaki davetiyelerde ücretli, hep = her davetiyede ücretli
const EKB = Object.fromEntries(Object.keys(EK).map(k => [k, { k: k === 'dil' || k === 'domain' ? 'hep' : k === 'muzik' ? 'diger' : 'yok', f: 0 }]));
const KARTB = Object.fromEntries([...Object.keys(URUN), ...Object.keys(EK)].map(k => [k, '']));
const BOS = { fiyat: { dugun: 0, diger: 0, std: 0 }, ek: EKB, kart: KARTB, wa: '', mail: '', insta: '', tiktok: '', havale: { ad: '', banka: '', iban: '' }, satici: { unvan: '', adres: '', vergi: '', mersis: '', tel: '' }, teslim: '' };
// tasarıma özel fiyat: anahtar tasarım numarası (Save the Date olarak satılan nişan tasarımında sonuna s). f: fiyat, l: Shopify linki. Panelden değişir
// her satır bir fiyat paketi: panelde son kayıttan sonra eklenen paketler kayıtlı fiyatların üstüne yazılır, panelden kaydedince panel geçerli olur
const PAKET = [{ 4: 5000, 22: 3000, 24: 3000 }, { 26: 3000, 2: 4500, 7: 4500, 23: 3500 }, { 11: 2500, 21: 3000, 5: 3000, 20: 2500, 18: 3000, 19: 2500, '19s': 2500, 25: 3000, 17: 2500, 13: 3000, 14: 3000, 16: 2500, 9: 2500, 6: 3000, 12: 2500, 15: 2500 }, { 9: 2000, 16: 2000, 15: 2000, 12: 2000, 17: 2000 }];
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
  o.ozel = ozelOku(a); if ((a.ekv || 0) < 1) for (const k in EKPAKET) o.ek[k] = { ...o.ek[k], ...EKPAKET[k] }; o.ozv = PAKET.length; o.ekv = 1; return o;
}
// Shopify "Create checkout link" bağlantısı: https://magaza.com/cart/123456:1
function kartCoz(u) {
  let x; try { x = new URL(u); } catch (e) { return null; }
  const m = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/cart\/(\d{5,20})(?::\d+)?\/?$/i.exec(x.pathname);
  return x.protocol === 'https:' && m ? { host: x.host, id: m[1] } : null;
}
const acikAyar = a => ({
  fiyat: a.fiyat, ozel: Object.fromEntries(Object.entries(a.ozel).filter(([, x]) => x.f > 0).map(([k, x]) => [k, { f: x.f, k: !!kartCoz(x.l || '') }])), ek: Object.fromEntries(Object.entries(a.ek).map(([k, x]) => [k, { k: x.k, f: x.f, ...(x.d ? { d: x.d } : {}) }])), wa: a.wa, mail: a.mail, insta: a.insta, tiktok: a.tiktok, teslim: a.teslim, satici: a.satici,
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
  o.teslim = metin(b.teslim, 80); return o;
}

/* ---------- sipariş ---------- */
const HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const yeniNo = () => 'DV' + Array.from({ length: 6 }, () => HARF[crypto.randomInt(HARF.length)]).join('');
const ucretli = (a, g, k) => a.ek[k].k === 'hep' || (a.ek[k].k === 'diger' && g !== 'dugun');
// Davetiyenin seçilen bölümleri: yalnızca bilinen alanlar, sınırlı uzunlukta
const TARIH = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '';
function bolumTemizle(b, g) {
  b = b && typeof b === 'object' ? b : {}; const o = {}, O = k => b[k] && typeof b[k] === 'object' ? b[k] : b[k] ? {} : null;
  const d = Array.isArray(b.dil) ? [...new Set(b.dil.map(x => metin(x, 24)).filter(Boolean))].slice(0, 5) : []; if (d.length) o.dil = d;
  if (O('muzik')) o.muzik = { ad: metin(b.muzik.ad, 160), link: metin(b.muzik.link, 300), bas: metin(b.muzik.bas, 12) };
  if (O('domain')) o.domain = { ad: metin(b.domain.ad, 80).toLowerCase() };
  if (g === 'dugun') {
    if (O('sayac')) o.sayac = { y: metin(b.sayac.y, 120) };
    if (O('acilis')) o.acilis = {};
    if (O('hikaye')) o.hikaye = { m: metin(b.hikaye.m, 1500) };
    if (O('dress')) o.dress = { s: metin(b.dress.s, 60), n: metin(b.dress.n, 300) };
    if (O('lcv')) o.lcv = { son: TARIH(b.lcv.son), kisi: b.lcv.kisi !== false };
    if (O('harita')) o.harita = { adres: metin(b.harita.adres, 300) };
    if (O('program')) o.program = { l: (Array.isArray(b.program.l) ? b.program.l : []).slice(0, 12).map(x => ({ s: /^\d\d:\d\d$/.test((x || {}).s) ? x.s : '', m: metin((x || {}).m, 80) })).filter(x => x.m) };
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
async function siparisAl(b, ip) {
  if (b.web) return { no: yeniNo() }; // bot tuzağı
  await sinir('siparis', ip, 10, 3600);
  const m = b.musteri || {}, mu = { ad: metin(m.ad, 80), tel: metin(m.tel, 24), wa: metin(m.wa, 24), mail: metin(m.mail, 120) };
  if (mu.ad.length < 3) throw hata(400, 'Ad soyad eksik.');
  if (rakam(mu.tel).length < 10) throw hata(400, 'Telefon numarası eksik.');
  if (!/^\S+@\S+\.\S{2,}$/.test(mu.mail)) throw hata(400, 'E-posta adresi hatalı.');
  if (b.onay !== true) throw hata(400, 'Devam etmek için koşulları onaylayın.');
  const L = Array.isArray(b.urunler) ? b.urunler.slice(0, 10) : []; if (!L.length) throw hata(400, 'Sepet boş.');
  const a = await ayarOku();
  const urunler = L.map(u => {
    const t = Number(u.t); if (!TASARIM.has(t) || (u.std ? !STD.has(t) : STD.has(t) && !NISANLIK.has(t))) throw hata(400, 'Sepette tanınmayan bir ürün var.');
    const g = u.std ? 'std' : DUGUN.has(t) ? 'dugun' : 'diger', bl = bolumTemizle(u.b, g), ek = eklerOf(a, g, bl);
    const oz = ozelK(t, !!u.std), of = +(a.ozel[oz] || {}).f || 0, taban = of || a.fiyat[g];
    const fiyatli = taban > 0 && ek.every(e => e.f > 0), fiyat = fiyatli ? taban + ek.reduce((x, e) => x + e.f * e.n, 0) : 0;
    return { t, ad: metin(u.ad, 60), g, ...(of ? { oz } : {}), fiyat, isim: metin(u.isim, 120), tarih: TARIH(u.tarih), saat: /^\d\d:\d\d$/.test(u.saat) ? u.saat : '', mekan: metin(u.mekan, 200), not: metin(u.not, 1000), b: bl, ek };
  });
  if (urunler.some(u => !u.isim)) throw hata(400, 'Davetiyede yazacak isim eksik.');
  const fiyatli = urunler.every(u => u.fiyat > 0), toplam = fiyatli ? urunler.reduce((x, u) => x + u.fiyat, 0) : 0;
  if (Number(b.toplam || 0) !== toplam) throw Object.assign(hata(409, 'Fiyatlar güncellendi. Lütfen yeni toplamı kontrol edip tekrar onaylayın.'), { ayar: acikAyar(a) });
  const s = { no: '', t: Date.now(), durum: 'yeni', musteri: mu, urunler, toplam, odeme: 'sonra', link: '', notum: '', dil: b.dil === 'en' ? 'en' : 'tr', gecmis: [{ d: 'yeni', t: Date.now() }], onay: Date.now() };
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
const acikYorum = y => ({ ad: y.ad, y: y.y, b: y.b, m: y.m, t: y.t, dg: !!y.no });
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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
  if (!URL_ || !TOK) return res.status(503).json({ hata: 'Sipariş sistemi şu an kapalı.' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'yok';
  try {
    if (req.method === 'GET') { const [a, y] = await Promise.all([ayarOku(), hepsi('dv:yo')]); return res.status(200).json({ ...acikAyar(a), yorum: y.slice(0, 60).map(acikYorum) }); }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ hata: 'Yöntem desteklenmiyor' }); }
    const b = typeof req.body === 'string' ? (json(req.body) || {}) : (req.body || {});
    switch (b.islem) {
      case 'siparis': return res.status(200).json(await siparisAl(b, ip));
      case 'yorum': return res.status(200).json(await yorumAl(b, ip));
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
        return res.status(200).json({ siparisler: ham.map(json).filter(Boolean), ayar: await ayarOku(), yorum: { bekleyen: await hepsi('dv:yb'), yayinda: await hepsi('dv:yo') } });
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
        // ödeme alındı olarak işaretlenince misafir listesi kendiliğinden açılır
        const sifreler = []; if (['odendi', 'hazirlaniyor', 'onayda', 'teslim'].includes(s.durum)) for (let i = 0; i < s.urunler.length; i++) if (s.urunler[i].b && s.urunler[i].b.lcv && !s.urunler[i].lk) sifreler.push(await listeAc(s, i));
        await redis(['SET', `dv:s:${no}`, JSON.stringify(s), 'XX']); return res.status(200).json({ siparis: s, sifreler });
      }
      case 'misafir-ac': {
        await oturumSart(req); const no = metin(b.no, 12), s = json(await redis(['GET', `dv:s:${no}`])); if (!s) throw hata(404, 'Sipariş bulunamadı.');
        const x = await listeAc(s, Number(b.i) || 0); await redis(['SET', `dv:s:${no}`, JSON.stringify(s), 'XX']); return res.status(200).json({ siparis: s, sifreler: [x] });
      }
      case 'sil': { await oturumSart(req); const no = metin(b.no, 12), e = json(await redis(['GET', `dv:s:${no}`])); for (const u of (e && e.urunler) || []) if (u.lk) { await redis(['DEL', 'dv:l:' + u.lk]); await redis(['DEL', 'dv:lm:' + u.lk]); } await redis(['DEL', `dv:s:${no}`]); await redis(['ZREM', 'dv:liste', no]); return res.status(200).json({ ok: true }); }
      case 'ayar': { await oturumSart(req); const a = ayarTemizle(b.ayar || {}); await redis(['SET', 'dv:ayar', JSON.stringify(a)]); return res.status(200).json({ ayar: a }); }
      default: throw hata(400, 'Geçersiz istek.');
    }
  } catch (e) {
    if (e.kod) return res.status(e.kod).json({ hata: e.message, ...(e.ayar ? { ayar: e.ayar } : {}) });
    console.error('davessa', e.message); return res.status(500).json({ hata: 'Bir sorun oluştu. Lütfen tekrar deneyin.' });
  }
};
