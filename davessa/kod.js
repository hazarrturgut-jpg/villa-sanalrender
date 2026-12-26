// Panelden eklenen kendi bölümlerin: HTML, CSS, JavaScript ve Liquid. Panel > Kendi kodum sayfasından yönetilir.
// Adresin sonuna ?kod=0 yazılırsa hiçbiri çalışmaz (bozuk bir kodu bulmak için).
(() => {
'use strict';
const sc = document.currentScript, KOK = sc.src.replace(/kod\.js.*$/, ''), Q = new URLSearchParams(location.search), ON = Q.has('kodon') && window !== parent, ANA = !!document.getElementById('koleksiyon'); if (Q.get('kod') === '0') return;
const YER = { ust: ['#hero', 0], 'koleksiyon-ust': ['#koleksiyon', 0], 'koleksiyon-alt': ['#koleksiyon', 1], 'lcv-alt': ['#lcv', 1], 'paylas-alt': ['#paylas', 1], 'nasil-alt': ['#nasil', 1], 'icd-alt': ['.icd', 1], 'sss-alt': ['#sss', 1], 'yorum-alt': ['#yorumlar', 1], 'son-alt': ['.son', 1] };
// tek davetiyenin sayfası: bilgisayarda sağdaki sütun, telefonda alttan açılan form
const DAV = { 'dav-ust': ['#oF', '#kF', 0], 'dav-form-alt': ['#oF', '#kF', 1], 'dav-alt': ['#oX', '#kX', 1] }, davMi = b => !!DAV[b.yer] || b.yer === 'sec' && !!b.dv, SAYFA = ANA ? '' : location.pathname.slice(new URL(KOK).pathname.length).split('/')[0], TEL = matchMedia('(max-width:860px)'); let SIM = 0;
const uyar = (b, d) => !b.hd || !!d && (b.hd === 'u:' + d.u || b.hd === 'k:' + d.c || b.hd === 'k:' + d.c2), degisken = b => davMi(b) && /\{[{%][^}]*\b(davetiye|product)\b/.test(b.kod);
const kutu = new Map(), EKSIK = new Set(); let L = [], motor = null, veriS = null;
const liquidMi = k => /\{\{|\{%/.test(k);

/* ---- Liquid ---- */
const yukle = u => new Promise((ok, er) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => er(new Error('Liquid yüklenemedi')); document.head.append(s); });
function motorKur() {
  return motor = motor || (async () => {
    if (!window.liquidjs) await yukle(KOK + 'liquid.js?v=1'); const { Liquid, Tag } = window.liquidjs, yok = d => { EKSIK.add(String(d).replace(/^.*\//, '').replace(/\.liquid$/, '')); return ''; }, e = new Liquid({ strictFilters: false, relativeReference: false, fs: { readFileSync: yok, readFile: async d => yok(d), existsSync: () => true, exists: async () => true, contains: async () => true, containsSync: () => true, resolve: (r, d) => d } });
    const ham = (ad, f) => e.registerTag(ad, { parse(t, kalan) { this.g = []; let bit = false; while (kalan.length) { const x = kalan.shift(); if (x.name === 'end' + ad) { bit = true; break; } this.g.push(x); } if (!bit) throw new Error(`{% ${ad} %} etiketi {% end${ad} %} ile kapatılmamış`); this.ham = this.g.map(x => x.getText()).join(''); this.s = f && ad !== 'javascript' && /\{\{|\{%/.test(this.ham) ? this.liquid.parse(this.ham) : null; }, * render(c, em) { if (f === null) return; const m = this.s ? yield this.liquid.renderer.renderTemplates(this.s, c) : this.ham; em.write(f(m)); } });
    const yer = () => document.documentElement.lang || 'tr'; e.registerFilter('upcase', v => String(v ?? '').toLocaleUpperCase(yer())); e.registerFilter('downcase', v => String(v ?? '').toLocaleLowerCase(yer())); e.registerFilter('capitalize', v => { v = String(v ?? ''); return v.charAt(0).toLocaleUpperCase(yer()) + v.slice(1).toLocaleLowerCase(yer()); });
    // Shopify'a özgü sarmalayan etiketler: içindekiler olduğu gibi gösterilir
    for (const ad of ['form', 'paginate']) e.registerTag(ad, { parse(t, kalan) { this.t = []; const a = this.liquid.parser.parseStream(kalan); a.on('tag:end' + ad, () => a.stop()).on('template', x => this.t.push(x)).on('end', () => { throw new Error(`{% ${ad} %} etiketi kapatılmamış`); }); a.start(); }, * render(c, em) { yield this.liquid.renderer.renderTemplates(this.t, c, em); } });
    ham('schema', null); ham('stylesheet', m => `<style>${m}</style>`); ham('style', m => `<style>${m}</style>`); ham('javascript', m => `<script>${m}<\/script>`);
    const para = v => v === '' || v == null ? '' : window.DV ? DV.para(+v || 0) : '₺' + v, ayn = v => v;
    for (const a of ['para', 'money', 'money_with_currency', 'money_without_trailing_zeros']) e.registerFilter(a, para);
    for (const a of ['asset_url', 'image_url', 'img_url', 'file_url', 't', 'translate', 'metafield_tag']) e.registerFilter(a, ayn);
    e.registerFilter('image_tag', (u, ...a) => { const o = Object.fromEntries(a.filter(Array.isArray)), es = s => String(s ?? '').replace(/[&"<>]/g, c => `&#${c.charCodeAt(0)};`); return u ? `<img src="${es(u)}" alt="${es(o.alt)}"${o.class ? ` class="${es(o.class)}"` : ''} loading="lazy">` : ''; });
    e.registerFilter('stylesheet_tag', u => `<link rel="stylesheet" href="${u}">`); e.registerFilter('script_tag', u => `<script src="${u}"><\/script>`);
    e.registerFilter('placeholder_svg_tag', (a, c) => `<svg class="${c || ''}" viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#eadfd3"/><path d="M130 200l55-70 40 48 25-28 45 50z" fill="#c9b7a5"/><circle cx="255" cy="105" r="18" fill="#c9b7a5"/></svg>`);
    return e;
  })();
}
// koddaki {% schema %} bilgisi: bölümün ayarları
function sema(k) { const m = /\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/.exec(k); if (!m) return null; try { return JSON.parse(m[1]); } catch (e) { return { hata: e.message }; } }
const varsay = (S, ay) => { const o = {}; for (const x of S || []) if (x && x.id) o[x.id] = ay && ay[x.id] !== undefined ? ay[x.id] : x.default ?? (x.type === 'checkbox' ? false : ''); return o; };
function veri() {
  return veriS = veriS || new Promise(async ok => {
    const D = window.DV; let a = window.DVA ? DVA.ayar() : null; if (D && (!a || !a.ozel)) { if (window.DVA) await new Promise(r => { addEventListener('dv-ayar', function f() { if (DVA.ayar().ozel) { removeEventListener('dv-ayar', f); r(); } }); setTimeout(r, 4000); }); else a = await D.istek().catch(() => null); if (window.DVA) a = DVA.ayar(); }
    a = a || {}; const K = new URL(KOK, location.href).href, en = !!(window.DVD && DVD.en), T = D ? D.T.map(d => ({ no: d.u, id: d.u, ad: d.n, title: d.n, aciklama: d.t, description: d.t, kategori: (D.KAT.find(k => k.id === d.c) || {}).ad, kategori_id: d.c, fiyat: (D.taban(a, d.u, d.c === 'std' ? 1 : 0) || ''), price: (D.taban(a, d.u, d.c === 'std' ? 1 : 0) || ''), link: (ANA ? '' : K) + '#' + d.s, url: (ANA ? '' : K) + '#' + d.s, kapak: K + `img/k/${d.u}a.webp`, gorsel: K + `img/k/${d.u}b.webp`, video: K + `img/k/${d.u}.mp4`, yeni: !!d.y, cocuk: !!d.ck, etiket: d.r === 'cok' ? 'En çok tercih edilen' : d.r === 'fav' ? 'Favori' : d.y ? 'Yeni' : '' })) : [];
    const site = { ad: 'The Davéssa', name: 'The Davéssa', url: K, whatsapp: a.wa || '', whatsapp_link: a.wa ? 'https://wa.me/' + a.wa : '', mail: a.mail || '', email: a.mail || '', instagram: a.insta ? 'https://www.instagram.com/' + a.insta : '', tiktok: a.tiktok ? 'https://www.tiktok.com/@' + a.tiktok : '', teslim: a.teslim || '' };
    ok({ dil: en ? 'en' : 'tr', site, shop: site, davetiyeler: T, products: T, kategoriler: D ? D.KAT.map(k => ({ id: k.id, ad: k.ad, adet: D.T.filter(d => d.c === k.id).length })) : [], yorumlar: (a.yorum || []).map(y => ({ ad: y.ad, metin: y.m, puan: y.y })), request: { locale: { iso_code: en ? 'en' : 'tr' }, design_mode: ON }, template: ANA ? 'index' : 'page' });
  });
}
async function cevir(b) {
  if (!liquidMi(b.kod)) return b.kod; const e = await motorKur(), S = sema(b.kod) || {}, V = await veri(); if (S.hata) throw new Error('{% schema %} içindeki JSON hatalı: ' + S.hata);
  const on = (S.presets || [])[0] || S.default || {}, bl = Array.isArray(on.blocks) ? on.blocks : [], tur = Object.fromEntries((S.blocks || []).map(q => [q.type, q.settings]));
  const bu = davMi(b) ? V.davetiyeler.find(q => q.no === SIM) : undefined; return e.parseAndRender(b.kod, { ...V, davetiye: bu, product: bu, section: { id: b.id, settings: varsay(S.settings, { ...(on.settings || {}), ...(b.ay || {}) }), blocks: bl.map((q, i) => ({ id: b.id + '-' + i, type: q.type, settings: varsay(tur[q.type], q.settings), shopify_attributes: '' })) } });
}

/* ---- sayfaya yerleştirme ---- */
// innerHTML ile gelen <script> çalışmaz: her biri sırasıyla yeniden kurulur
// Sayfa çoktan açılmış olur: koddaki DOMContentLoaded ve load beklemeden çalışır
let yama = 0; const hazirla = () => { if (yama) return; yama = 1; for (const [h, ad, ok] of [[document, 'DOMContentLoaded', () => document.readyState !== 'loading'], [window, 'DOMContentLoaded', () => document.readyState !== 'loading'], [window, 'load', () => document.readyState === 'complete']]) { const a = h.addEventListener; h.addEventListener = function (t, f, o) { if (t === ad && f && ok()) { setTimeout(() => (f.handleEvent || f).call(f.handleEvent ? f : h, new Event(ad)), 0); return; } return a.call(this || h, t, f, o); }; } };
async function calistir(k, tekrar) { hazirla(); const ol = window.onload; for (const e of [...k.querySelectorAll('script')]) { const t = (e.type || '').trim(); if (t && !/^(module|(text|application)\/(javascript|ecmascript))$/i.test(t)) continue; const s = document.createElement('script'); for (const a of e.attributes) s.setAttribute(a.name, a.value); if (e.src) { const w = e.async ? 0 : new Promise(r => { s.onload = s.onerror = r; setTimeout(r, 8000); }); s.async = false; e.replaceWith(s); await w; } else { s.textContent = tekrar && t !== 'module' ? `{${e.textContent}\n}` : e.textContent; e.replaceWith(s); } } if (window.onload && window.onload !== ol && document.readyState === 'complete') window.onload(new Event('load')); }
const bildir = (b, h) => { if (ON) parent.postMessage({ tur: 'dv-kod-hata', id: b.id, m: h ? String(h.message || h) : '', eksik: [...EKSIK] }, location.origin); else if (h) console.warn('Kendi kodum:', h.message || h); };
async function koy(b) {
  const imza = JSON.stringify(b) + (degisken(b) ? '#' + SIM : ''), e = kutu.get(b.id); if (e && e.imza === imza) return e; const x = { imza, el: null, n: e ? e.n || 0 : 0 }; kutu.set(b.id, x); let html = '';
  try { html = ON && !b.kod.trim() ? '<div style="margin:8px 0;padding:18px;border:2px dashed #c9a36a;border-radius:16px;text-align:center;font:600 14px/1.4 Montserrat,sans-serif;color:#8a5a10;background:#fff6e2">Kodunuz buraya gelecek</div>' : await cevir(b); } catch (h) { if (kutu.get(b.id) === x) { if (e && e.el) e.el.remove(); x.el = null; bildir(b, h); } return x; }
  if (kutu.get(b.id) !== x) return x; const k = document.createElement('div'); k.id = 'shopify-section-' + b.id; k.className = 'dvkod shopify-section' + (b.yer === 'bas' ? ' dvkod-bas' : davMi(b) ? ' dvkod-dav' : ''); k.dataset.kod = b.id; k.innerHTML = html;
  if (b.yer === 'bas') k.hidden = true; if (e && e.el) e.el.remove(); x.el = k; x.yer = b.yer; return x;
}
// yol: "grid>article@data-u=14>h3:0" gibi; bizim eklediğimiz bölümler sayılmaz
function coz(p) { const [r, ...A] = String(p || '').split('>'); let e = r === 'body' ? document.body : document.getElementById(r); for (const a of A) { if (!e) return null; const [, t, o] = /^([a-z0-9-]+)(.*)$/.exec(a) || [], C = [...e.children].filter(c => c.localName === t && !c.classList.contains('dvkod')); e = o && o[0] === '@' ? C.find(c => c.getAttribute(o.slice(1, o.indexOf('='))) === o.slice(o.indexOf('=') + 1)) : C[+o.slice(1)]; } return e || null; }
const bulY = q => document.querySelector(q);
// bölümün bu ekrandaki yeri: [öğe, 0 üstüne / 1 altına]
function hedef(b) {
  if (b.yer === 'sec') {
    let p = b.hedef; if (b.dv) { // bilgisayardaki sütun ile telefondaki form birbirinin karşılığıdır
      const m = TEL.matches ? { oF: 'kF', oX: 'kX' } : { kF: 'oF', kX: 'oX' }, r = p.split('>')[0]; if (m[r]) p = m[r] + p.slice(r.length);
      const e = coz(p); if (e && e.closest(TEL.matches ? '.byn' : '#ks,.mbas,.malt,#oM')) { const f = bulY('#oF'); return TEL.matches && f && e.compareDocumentPosition(f) & 4 ? [bulY('#kF'), 0] : [bulY(TEL.matches ? '#kX' : '#oX'), 1]; }
      return e ? [e, b.yon] : [bulY(TEL.matches ? '#kX' : '#oX'), 1]; }
    const e = coz(p); return e ? [e, b.yon] : ANA ? [bulY('.son'), 1] : null;
  }
  const y = DAV[b.yer]; if (y) return [bulY(y[TEL.matches ? 1 : 0]), y[2]]; const z = YER[b.yer]; return z ? [bulY(z[0]), z[1]] : null;
}
function yerlestir() {
  const d = SIM && window.DV && DV.bul(SIM), G = new Map();
  for (const b of L) { const x = kutu.get(b.id); if (!x || !x.el) continue; if (davMi(b)) x.el.hidden = !uyar(b, d); const y = hedef(b); if (!y || !y[0]) { if (!YER[b.yer] && !DAV[b.yer] && b.yer !== 'sec' && x.el.parentNode !== document.body) document.body.append(x.el); continue; } if (!G.has(y[0])) G.set(y[0], [[], []]); G.get(y[0])[y[1]].push(x.el); }
  for (const [h, [ust, alt]] of G) { let q = h; for (const e of ust.reverse()) { if (q.previousElementSibling !== e) q.before(e); q = e; } q = h; for (const e of alt) { if (q.nextElementSibling !== e) q.after(e); q = e; } }
  for (const b of L) { const x = kutu.get(b.id); if (!x || !x.el || x.ok || !x.el.isConnected) continue; x.ok = 1; if (x.el.closest('form')) x.el.querySelectorAll('button:not([type])').forEach(q => { q.type = 'button'; }); calistir(x.el, x.n++).then(() => bildir(b)).catch(h => bildir(b, h)); }
  gozle(); dispatchEvent(new Event('dv-kod-kondu'));
}
// sayfa kendi içeriğini yeniden yazınca (form, yorumlar) bölüm yerine geri konur
let gz = null, gt = 0; function gozle() { if (gz || !L.some(b => b.yer === 'sec')) return; gz = new MutationObserver(() => { if (gt || ![...kutu.values()].some(x => x.el && !x.el.isConnected) && !L.some(b => b.yer === 'sec' && !coz(b.hedef))) return; gt = setTimeout(() => { gt = 0; yerlestir(); }, 60); }); gz.observe(document.body, { childList: true, subtree: true }); }
let isl = Promise.resolve(); function goster(Y) {
  return isl = isl.then(async () => { L = (Y || []).filter(b => b && b.id && (b.yer === 'sec' ? (b.sf || '') === SAYFA : ANA || b.yer === 'bas' || b.yer === 'sabit')); for (const [id, x] of [...kutu]) if (!L.some(b => b.id === id)) { if (x.el) x.el.remove(); kutu.delete(id); } await Promise.all(L.filter(b => !davMi(b) || SIM && uyar(b, window.DV && DV.bul(SIM))).map(koy)); yerlestir(); }).catch(h => console.warn('Kendi kodum:', h));
}
// davetiye sayfası açılınca ya da başka davetiyeye geçilince o sayfanın bölümleri kurulur
addEventListener('dv-ac', e => { SIM = e.detail; if (ON) parent.postMessage({ tur: 'dv-kod-sim', u: SIM }, location.origin); if (L.some(davMi)) goster(L); }); TEL.addEventListener('change', () => { if (L.some(davMi)) yerlestir(); });
document.head.insertAdjacentHTML('beforeend', '<style>.dvkod-dav{min-width:0;max-width:100%;overflow-wrap:anywhere}.dvkod-dav[hidden]{display:none}.byn .dvkod-dav{margin-top:12px}.dvkod-dav img,.dvkod-dav video{max-width:100%}</style>');
// {{ davetiye.link }} adresleri aynı sayfada önizlemeyi açar
document.addEventListener('click', e => { const a = e.target.closest('.dvkod a[href^="#"]'); if (!a || !window.DVA || !window.DV) return; const d = DV.HEP.find(q => '#' + q.s === a.getAttribute('href')); if (d) { e.preventDefault(); DVA.onAc(d.u); } else if (a.getAttribute('href') === '#sepet') { e.preventDefault(); DVA.sepetAc(); } });

if (ON) {
  addEventListener('error', e => { if (/^(?!.*\/davessa\/).*$/.test(e.filename || '') || !e.filename) return; parent.postMessage({ tur: 'dv-kod-js', m: e.message }, location.origin); });
  addEventListener('message', e => { if (e.origin !== location.origin || !e.data || e.data.tur !== 'dv-kod') return; const sb = (e.data.liste || []).find(b => b.id === e.data.sec); if (sb && davMi(sb) && window.DVA) { const d = DV.bul(DVA.sim()); if (!d || !uyar(sb, d)) { const y = DV.T.find(q => q.u === e.data.sim && uyar(sb, q)) || DV.T.find(q => uyar(sb, q)) || DV.T[0]; SIM = y.u; DVA.onAc(y.u); } if (TEL.matches && e.data.git) DVA.formAc(true); }
    goster(e.data.liste).then(() => { const x = kutu.get(e.data.sec); if (x && x.el && e.data.git && sb && davMi(sb)) { x.el.scrollIntoView({ block: 'nearest' }); return; } if (x && x.el && e.data.git) { const h = x.el.getBoundingClientRect(); scrollTo({ top: Math.max(0, scrollY + h.top - 90), behavior: 'instant' }); } }); });
  document.documentElement.classList.add('kodon'); const hz = () => parent.postMessage({ tur: 'dv-kod-hazir' }, location.origin); document.readyState === 'complete' ? hz() : addEventListener('load', hz);
} else {
  if (window.DVA) SIM = DVA.sim() || 0; let e0 = null; try { e0 = JSON.parse(localStorage.getItem('dv_kod') || 'null'); } catch (e) {} if (e0 && e0.length) goster(e0);
  fetch('/api/davessa?kod=1').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; const y = j.kod || []; try { y.length ? localStorage.setItem('dv_kod', JSON.stringify(y)) : localStorage.removeItem('dv_kod'); } catch (e) {} if (y.length || e0 && e0.length) goster(y); }).catch(() => {});
}
window.DVKODS = { sema, coz, kutu, KOK, SAYFA }; if (window.DVA && DVA.sim()) { SIM = DVA.sim(); if (L.some(davMi)) goster(L); }
if (ON) { const s = document.createElement('script'); s.src = KOK + 'kod-sec.js?v=1'; document.head.append(s); }
})();
