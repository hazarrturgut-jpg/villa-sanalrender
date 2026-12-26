// Panelden eklenen kendi bölümlerin: HTML, CSS, JavaScript ve Liquid. Panel > Kendi kodum sayfasından yönetilir.
// Adresin sonuna ?kod=0 yazılırsa hiçbiri çalışmaz (bozuk bir kodu bulmak için).
(() => {
'use strict';
const sc = document.currentScript, KOK = sc.src.replace(/kod\.js.*$/, ''), Q = new URLSearchParams(location.search), ON = Q.has('kodon') && window !== parent, ANA = !!document.getElementById('koleksiyon'); if (Q.get('kod') === '0') return;
const YER = { ust: ['#hero', 0], 'koleksiyon-ust': ['#koleksiyon', 0], 'koleksiyon-alt': ['#koleksiyon', 1], 'lcv-alt': ['#lcv', 1], 'paylas-alt': ['#paylas', 1], 'nasil-alt': ['#nasil', 1], 'icd-alt': ['.icd', 1], 'sss-alt': ['#sss', 1], 'yorum-alt': ['#yorumlar', 1], 'son-alt': ['.son', 1] };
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
  return e.parseAndRender(b.kod, { ...V, section: { id: b.id, settings: varsay(S.settings, { ...(on.settings || {}), ...(b.ay || {}) }), blocks: bl.map((q, i) => ({ id: b.id + '-' + i, type: q.type, settings: varsay(tur[q.type], q.settings), shopify_attributes: '' })) } });
}

/* ---- sayfaya yerleştirme ---- */
// innerHTML ile gelen <script> çalışmaz: her biri sırasıyla yeniden kurulur
// Sayfa çoktan açılmış olur: koddaki DOMContentLoaded ve load beklemeden çalışır
let yama = 0; const hazirla = () => { if (yama) return; yama = 1; for (const [h, ad, ok] of [[document, 'DOMContentLoaded', () => document.readyState !== 'loading'], [window, 'DOMContentLoaded', () => document.readyState !== 'loading'], [window, 'load', () => document.readyState === 'complete']]) { const a = h.addEventListener; h.addEventListener = function (t, f, o) { if (t === ad && f && ok()) { setTimeout(() => (f.handleEvent || f).call(f.handleEvent ? f : h, new Event(ad)), 0); return; } return a.call(this || h, t, f, o); }; } };
async function calistir(k) { hazirla(); const ol = window.onload; for (const e of [...k.querySelectorAll('script')]) { const t = (e.type || '').trim(); if (t && !/^(module|(text|application)\/(javascript|ecmascript))$/i.test(t)) continue; const s = document.createElement('script'); for (const a of e.attributes) s.setAttribute(a.name, a.value); if (e.src) { const w = e.async ? 0 : new Promise(r => { s.onload = s.onerror = r; setTimeout(r, 8000); }); s.async = false; e.replaceWith(s); await w; } else { s.textContent = e.textContent; e.replaceWith(s); } } if (window.onload && window.onload !== ol && document.readyState === 'complete') window.onload(new Event('load')); }
const bildir = (b, h) => { if (ON) parent.postMessage({ tur: 'dv-kod-hata', id: b.id, m: h ? String(h.message || h) : '', eksik: [...EKSIK] }, location.origin); else if (h) console.warn('Kendi kodum:', h.message || h); };
async function koy(b) {
  const imza = JSON.stringify(b), e = kutu.get(b.id); if (e && e.imza === imza) return e; const x = { imza, el: null }; kutu.set(b.id, x); let html = '';
  try { html = await cevir(b); } catch (h) { if (kutu.get(b.id) === x) { if (e && e.el) e.el.remove(); x.el = null; bildir(b, h); } return x; }
  if (kutu.get(b.id) !== x) return x; const k = document.createElement('div'); k.id = 'shopify-section-' + b.id; k.className = 'dvkod shopify-section' + (b.yer === 'bas' ? ' dvkod-bas' : ''); k.dataset.kod = b.id; k.innerHTML = html;
  if (b.yer === 'bas') k.hidden = true; if (e && e.el) e.el.remove(); x.el = k; x.yer = b.yer; return x;
}
function yerlestir() {
  const son = {}; for (const b of L) { const x = kutu.get(b.id); if (!x || !x.el) continue; const y = YER[b.yer]; let once = son[b.yer]; if (!y) { if (x.el.parentNode !== document.body) document.body.append(x.el); }
    else { const h = document.querySelector(y[0]); if (!h) continue; if (once) { if (once.nextElementSibling !== x.el) once.after(x.el); } else if (y[1]) { if (h.nextElementSibling !== x.el) h.after(x.el); } else { const ilk = L.find(q => q.yer === b.yer); if (ilk === b) { if (x.el.nextElementSibling !== h) h.before(x.el); } } son[b.yer] = x.el; }
    if (!x.ok) { x.ok = 1; calistir(x.el).then(() => bildir(b)).catch(h => bildir(b, h)); } }
  // hedefin üstüne konanlar: sıra korunur
  for (const y of ['ust', 'koleksiyon-ust']) { const h = document.querySelector(YER[y][0]); if (h) for (const b of L.filter(q => q.yer === y)) { const x = kutu.get(b.id); if (x && x.el && h.previousElementSibling !== x.el) h.before(x.el); } }
}
let isl = Promise.resolve(); function goster(Y) {
  return isl = isl.then(async () => { L = (Y || []).filter(b => b && b.id && (ANA || b.yer === 'bas' || b.yer === 'sabit')); for (const [id, x] of [...kutu]) if (!L.some(b => b.id === id)) { if (x.el) x.el.remove(); kutu.delete(id); } await Promise.all(L.map(koy)); yerlestir(); }).catch(h => console.warn('Kendi kodum:', h));
}
// {{ davetiye.link }} adresleri aynı sayfada önizlemeyi açar
document.addEventListener('click', e => { const a = e.target.closest('.dvkod a[href^="#"]'); if (!a || !window.DVA || !window.DV) return; const d = DV.HEP.find(q => '#' + q.s === a.getAttribute('href')); if (d) { e.preventDefault(); DVA.onAc(d.u); } else if (a.getAttribute('href') === '#sepet') { e.preventDefault(); DVA.sepetAc(); } });

if (ON) {
  addEventListener('error', e => { if (/^(?!.*\/davessa\/).*$/.test(e.filename || '') || !e.filename) return; parent.postMessage({ tur: 'dv-kod-js', m: e.message }, location.origin); });
  addEventListener('message', e => { if (e.origin !== location.origin || !e.data || e.data.tur !== 'dv-kod') return; goster(e.data.liste).then(() => { const x = kutu.get(e.data.sec); if (x && x.el && e.data.git) { const h = x.el.getBoundingClientRect(); scrollTo({ top: Math.max(0, scrollY + h.top - 90), behavior: 'instant' }); } }); });
  document.documentElement.classList.add('kodon'); const hz = () => parent.postMessage({ tur: 'dv-kod-hazir' }, location.origin); document.readyState === 'complete' ? hz() : addEventListener('load', hz);
} else {
  let e0 = null; try { e0 = JSON.parse(localStorage.getItem('dv_kod') || 'null'); } catch (e) {} if (e0 && e0.length) goster(e0);
  fetch('/api/davessa?kod=1').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; const y = j.kod || []; try { y.length ? localStorage.setItem('dv_kod', JSON.stringify(y)) : localStorage.removeItem('dv_kod'); } catch (e) {} if (y.length || e0 && e0.length) goster(y); }).catch(() => {});
}
window.DVKODS = { sema };
})();
