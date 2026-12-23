(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { KAT, URUN, BOLUM, OZ, T, bul, grup, bolumler, ucretli, hesap, yol, para, kacis, istek } = window.DV;
const R = 'img/k/', html = document.documentElement;
const oku = (d, k, y) => { try { return JSON.parse(d.getItem(k)) ?? y; } catch (e) { return y; } };
const yaz = (d, k, v) => { try { d.setItem(k, JSON.stringify(v)); } catch (e) {} };
let KISI = oku(localStorage, 'dv_kisi', {}) || {}; const DVK = window.DVK;
let AYAR = { fiyat: { dugun: 0, diger: 0, std: 0 }, ek: {}, wa: '', mail: '', teslim: '', satici: {}, odeme: { kart: [], havale: false } };

let toT; function toast(m) { const t = $('#to'); t.textContent = m; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), 2800); }

/* ---------- katmanlar: odak, kaydırma kilidi ve telefonun geri tuşu ---------- */
let acik = null, sonOdak = null;
function katAc(el, iz) {
  if (acik && acik !== el) { acik.classList.remove('on'); if (acik.id === 'on') bosalt(); }
  else if (!acik) sonOdak = document.activeElement;
  acik = el; el.classList.add('on'); $('#sayfa').inert = true; html.style.overflow = 'hidden';
  const durum = { kat: el.id, iz }; history.state && history.state.kat ? history.replaceState(durum, '', iz) : history.pushState(durum, '', iz);
}
function katKapat(geriden) {
  if (!acik) return; const el = acik; acik = null; el.classList.remove('on'); $('#sayfa').inert = false; html.style.overflow = '';
  ksAc(false); if (el.id === 'on') setTimeout(() => { if (acik !== el) bosalt(); }, 420);
  if (el.id === 'sp') { byKapat(); if (adim === 5) { adim = 1; siparis = null; } }
  if (!geriden && history.state && history.state.kat) history.back();
  if (sonOdak && sonOdak.focus) sonOdak.focus({ preventScroll: true });
}
addEventListener('popstate', e => {
  const k = e.state && e.state.kat; if (!k) return katKapat(true);
  if (k === 'on') { const d = T.find(x => '#' + x.s === e.state.iz); if (d) onAc(d.u); } else if (k === 'sp') spAc();
});
addEventListener('keydown', e => {
  if (!acik) return;
  if (e.key === 'Escape') { if ($('#ks').classList.contains('on')) return ksAc(false); return katKapat(); }
  if (acik.id === 'on' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'ArrowRight') gez(1); if (e.key === 'ArrowLeft') gez(-1); }
  if (e.key === 'Tab') { const f = [...acik.querySelectorAll('button,a[href],input,textarea,select,iframe')].filter(x => x.offsetParent && !x.disabled); if (!f.length) return; const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } }
});

/* ---------- koleksiyon ---------- */
const say = id => T.filter(d => d.c === id).length, katAd = id => (KAT.find(k => k.id === id) || {}).ad || '';
const chip = (id, ad, n) => `<button class="cp" data-k="${id}">${ad}<i>${n}</i></button>`, nDugun = say('dugun');
$('#flt').innerHTML = `<button class="cp on" data-k="">Tümü<i>${T.length}</i></button>` + KAT.map(k => chip(k.id, k.ad, say(k.id)) + (k.id === 'dugun' ? chip('std', 'Save the Date', nDugun) : '')).join('');
$('#altK').innerHTML = KAT.map(k => `<a href="#koleksiyon" data-kat="${k.id}">${k.ad}</a>`).join('');
$('#grid').innerHTML = T.map(d => `<article class="kt1 rv" data-c="${d.c}" data-u="${d.u}">
 <button class="kr" style="--z:${(window.DVZ || {})[d.u] || '#e9dcd0'}" data-on="${d.u}" aria-label="${d.n} tasarımını önizle"><span class="tel"><img src="${R}${d.u}a.webp" alt="" loading="lazy" decoding="async"><img class="b" src="${R}${d.u}b.webp" alt="" loading="lazy" decoding="async"></span></button>
 <h3>${d.n}${d.y ? '<span class="yn">Yeni</span>' : ''}</h3><p>${d.t}</p><div class="al"><button class="btn w" data-on="${d.u}">Önizle</button><button class="btn l" data-ek="${d.u}" aria-label="${d.n} tasarımını sepete ekle">Sepete ekle</button></div></article>`).join('');
let suz = '';
function suzgec(k, git) {
  suz = k; $$('#flt .cp').forEach(b => { const s = b.dataset.k === k; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); if (s) $('#flt').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); });
  const kk = k === 'std' ? 'dugun' : k; $('#stdN').hidden = k !== 'std';
  $$('.kt1').forEach(c => { c.hidden = !!k && c.dataset.c !== kk; if (!c.hidden && k) c.classList.add('in'); });
  isaret(); if (git || $('#grid').getBoundingClientRect().top < 0) $('#flt').scrollIntoView({ block: 'start' });
}
const std = () => suz === 'std';
$('#flt').addEventListener('click', e => { const b = e.target.closest('.cp'); if (b) suzgec(b.dataset.k); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-kat]'); if (a) { e.preventDefault(); mgK(false); $('#mn').classList.remove('on'); $('#sayfa').inert = false; html.style.overflow = ''; suzgec(a.dataset.kat); $('#koleksiyon').scrollIntoView(); return; }
  const o = e.target.closest('[data-on]'); if (o) return onAc(+o.dataset.on);
  const k = e.target.closest('[data-ek]'); if (k) return ekle(+k.dataset.ek, std());
});
/* kart ekrana girince davetiyenin açılışı kendi içinde oynar ve açık hâlinde kalır; ekrandan çıkınca bırakılır */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches && !(navigator.connection || {}).saveData) {
  html.classList.add('kvd'); const dok = matchMedia('(hover:none)').matches;
  const oyna = c => {
    let v = c._v;
    if (!v) {
      v = c._v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
      v.addEventListener('timeupdate', () => { if (v.currentTime > .05) c.classList.add('oy'); }); v.onerror = () => birak(c, 1); v.src = `${R}${c.dataset.u}.mp4?v=1`; c.querySelector('.tel').append(v);
    }
    const p = v.play(); if (p) p.catch(() => { if (c._v === v && v.paused && c._g) birak(c, 1); }); // iPhone düşük güç modunda oynatmaz: açık hâli resim olarak gelir
  };
  const birak = (c, ac) => { const v = c._v; c._v = null; c.classList.remove('oy'); c.classList.toggle('ac', !!ac); if (v) { v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } };
  const io = new IntersectionObserver(es => es.forEach(x => {
    const c = x.target.closest('.kt1'); clearTimeout(c._z); c._g = x.isIntersecting && x.intersectionRatio > .5;
    if (c._g) c._z = setTimeout(() => { if (!acik) oyna(c); }, 350 + (dok ? 0 : [...c.parentNode.children].filter(k => !k.hidden).indexOf(c) % 4 * 160)); else if (!x.isIntersecting) birak(c); else if (c._v && !c._v.ended) c._v.pause();
  }), { rootMargin: dok ? '-8% 0px -8% 0px' : '0px', threshold: [0, .5, .6] });
  $$('.kt1').forEach(c => { io.observe(c.querySelector('.tel')); if (!dok) c.querySelector('.kr').addEventListener('mouseenter', () => { if (c._v && c._v.ended) { c._v.currentTime = 0; c._v.play().catch(() => {}); } }); });
}

/* ---------- önizleme ---------- */
let sim = 0; const ek = $('#ek'), bek = $('#bek');
function bosalt(e = ek) { e.sira = (e.sira || 0) + 1; e.innerHTML = ''; e.classList.remove('hz'); }
/* davetiyeyi bir telefon çerçevesinde açar; bilgi doluysa ziyaretçinin isimleriyle */
async function oynat(e = ek, u = sim, bilgi = KISI) {
  const d = bul(u), ben = DVK.doluMu(d, bilgi); bosalt(e); const no = e.sira;
  e.innerHTML = `${ben ? '' : `<img class="pos" src="${R}${d.u}a.webp" alt="">`}<div class="dn"><i></i></div><div class="fl"></div>`; e.style.background = ben ? (window.DVZ || {})[d.u] : '';
  let h = null; if (ben) { try { h = await DVK.hazirla(d, bilgi); } catch (x) { h = null; } if (no !== e.sira || !acik) return; }
  const f = document.createElement('iframe'); f.title = d.n + ' canlı önizleme'; f.allow = 'autoplay'; if (h) f.srcdoc = h; else f.src = yol(d.u);
  e.insertBefore(f, e.querySelector('.dn')); const hz = () => { if (f.isConnected) e.classList.add('hz'); };
  f.addEventListener('load', () => { setTimeout(hz, 350); if (h) try { f.contentDocument.fonts.ready.then(() => DVK.sigdir(f.contentDocument, d.u, bilgi)); } catch (q) {}
    try { const b = f.contentDocument; b.addEventListener('click', q => { const l = q.target.closest && q.target.closest('a[href]'); if (l && !/^#/.test(l.getAttribute('href'))) { l.target = '_blank'; l.rel = 'noopener'; } }, true); // dış linkler önizlemeyi bozmasın
      b.addEventListener('keydown', q => { if (q.key === 'Escape') katKapat(); }); } catch (q) {} });
}
function olcek() { const s = $('.sah'), k = Math.min(1, (s.clientHeight - 60) / 862, (s.clientWidth - 190) / 408); ek.style.setProperty('--k', k); }
function onAc(u) {
  const d = bul(u); if (!d || !d.u) return; sim = d.u;
  $('#oK').textContent = std() ? 'Save the Date' : katAd(d.c); $('#oAd').textContent = $('#oAdM').textContent = d.n; $('#oT').textContent = d.t;
  $('#oO').innerHTML = [...d.v].map(h => `<li>${OZ[h]}</li>`).join('');
  katAc($('#on'), '#' + d.s); olcek(); formlar(); oynat(); oDugme();
}
const sirali = () => { const k = std() ? 'dugun' : suz, L = k ? T.filter(d => d.c === k) : T; return L.some(d => d.u === sim) ? L : T; };
function gez(y) { const L = sirali(), i = L.findIndex(d => d.u === sim); onAc(L[(i + y + L.length) % L.length].u); }
const kod = (u, s) => u + (s ? 's' : ''), varMi = (u, s) => SEP.some(x => x.u === u && !!x.s === !!s), stdOlur = u => grup(bul(u)) === 'dugun', gz = u => std() && stdOlur(u);
function oDugme() {
  const v = varMi(sim, gz(sim)), f = +AYAR.fiyat[grup(bul(sim), gz(sim))] || 0;
  $('#oE').textContent = v ? 'Sepette, devam et' : 'Sepete ekle' + (f ? ` · ${para(f)}` : ''); $('#oEM').textContent = v ? 'Sepette' : 'Sepete ekle';
}
[$('#oE'), $('#oEM')].forEach(b => b.onclick = () => { if (!varMi(sim, gz(sim))) ekle(sim, gz(sim), true); spAc(); });
$('#oB').onclick = () => oynat(); $('#og').onclick = $('#ogM').onclick = () => gez(-1); $('#il').onclick = $('#ilM').onclick = () => gez(1);
$$('[data-ok]').forEach(b => b.onclick = () => katKapat()); addEventListener('resize', () => { if (acik && acik.id === 'on') olcek(); else if (acik) byBoy(); });
$('#on').addEventListener('click', e => { if (e.target.id === 'on' || e.target.classList.contains('sah')) katKapat(); });

/* ---------- kendi isimleriyle görme ---------- */
function formlar() {
  const d = bul(sim); if (!d || !d.u) return; const A = DVK.alanlar(d), v = DVK.doluMu(d, KISI);
  const E = { a: ['Gelin', 'Ayşe', 24], b: ['Damat', 'Mehmet', 24], isim: [d.c === 'baby' ? 'Bebeğin adı' : 'İsim', 'Defne', 24], yas: ['Yaş', '3', 3], tarih: ['Tarih', '', 10], yer: ['Mekân, şehir', 'Sait Halim Paşa Yalısı, İstanbul', 60] };
  const h = `<h3>Kendi ${A.includes('a') ? 'isimlerinizle' : A.includes('isim') ? 'isminizle' : 'bilgilerinizle'} görün</h3><div class="ksy">${A.map(k => `<label class="al1 k-${k}"><span>${E[k][0]}</span><input name="${k}" value="${kacis(KISI[k] || '')}" placeholder="${E[k][1]}" maxlength="${E[k][2]}" ${k === 'tarih' ? 'type="date"' : k === 'yas' ? 'inputmode="numeric"' : ''}></label>`).join('')}</div><div class="bt"><button class="btn c">Davetiyede göster</button>${v ? '<button type="button" class="btn lc" data-kst>Örneğe dön</button>' : ''}</div><p class="nt">Mühürdeki harfler, kapak süsleri ve alt sayfalardaki örnek bilgiler siparişinizde sizinkiyle değişir.</p>`;
  $('#oF').innerHTML = h; $('#kF').innerHTML = h; $('#oNM').textContent = v ? 'İsmi değiştir' : 'İsminizi yazın';
}
const ksAc = a => { $('#ks').classList.toggle('on', a); $('#ks').setAttribute('aria-hidden', !a); if (!a && document.activeElement) document.activeElement.blur(); };
function kisiYaz(f) { for (const i of f.querySelectorAll('input')) KISI[i.name] = i.value.trim(); KISI = { ...KISI, ...DVK.temiz(KISI) }; yaz(localStorage, 'dv_kisi', KISI); }
function kisiSil() { KISI = {}; yaz(localStorage, 'dv_kisi', KISI); }
['#oF', '#kF'].forEach(q => { $(q).addEventListener('submit', e => { e.preventDefault(); kisiYaz(e.target); ksAc(false); formlar(); oynat(); });
  $(q).addEventListener('click', e => { if (e.target.closest('[data-kst]')) { kisiSil(); ksAc(false); formlar(); oynat(); } }); });
$('#oNM').onclick = () => ksAc(true); $('[data-kk]').onclick = () => ksAc(false);
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'dv-bas' && acik) { if (acik.id === 'on') oynat(); else if (byU) byOynat(); } });

/* ---------- sepet ---------- */
let SEP = oku(localStorage, 'dv_sepet', []); SEP = (Array.isArray(SEP) ? SEP : []).filter(x => x && bul(x.u)).map(x => ({ u: x.u, s: x.s && stdOlur(x.u) ? 1 : 0 })).filter((x, i, a) => a.findIndex(y => y.u === x.u && y.s === x.s) === i).slice(0, 10);
let BIL = oku(sessionStorage, 'dv_bilgi', { m: {}, u: {} }), adim = 1, sr = 0, siparis = null, yol1 = '', bekle = false;
function rozet() { const n = $('#sepN'); n.hidden = !SEP.length; n.textContent = SEP.length; $('#sepAc').setAttribute('aria-label', SEP.length ? `Sepet, ${SEP.length} davetiye` : 'Sepet'); isaret(); }
function kaydet() { yaz(localStorage, 'dv_sepet', SEP); rozet(); }
function isaret() { $$('[data-ek]').forEach(b => { const u = +b.dataset.ek, v = varMi(u, gz(u)); b.classList.toggle('v', v); b.textContent = v ? 'Sepette' : 'Sepete ekle'; }); }
function ekle(u, s, sessiz) {
  s = s && stdOlur(u) ? 1 : 0; if (varMi(u, s)) { if (!sessiz) spAc(1); return; }
  if (SEP.length >= 10) return toast('Sepete en fazla 10 davetiye eklenebilir');
  SEP.push({ u, s }); kaydet(); if (!sessiz) toast(`${bul(u).n} sepete eklendi`);
}
/* seçilen bölümler: kapatılanın yazdıkları saklanır ama siparişe gitmez */
const bilgi = x => BIL.u[kod(x.u, x.s)] = { ...onYaz(bul(x.u)), ...(BIL.u[kod(x.u, x.s)] || {}) };
function secili(x) { const v = bilgi(x), b = v.b || {}, o = {}; for (const q of bolumler(x.s)) { const y = b[q.k]; if (!y) continue; if (q.m) { if (q.k === 'mesaj' ? (y.t || '').trim() : q.k === 'dil' ? (y.l || []).length : (y.a || y.b || '').trim()) o[q.k] = q.k === 'mesaj' ? y.t : q.k === 'dil' ? y.l : y; } else if (y.on) o[q.k] = y; } return o; }
const tutar = x => hesap(AYAR, grup(bul(x.u), x.s), secili(x));
const toplam = () => { let t = 0; for (const x of SEP) { const f = tutar(x).toplam; if (!f) return 0; t += f; } return t; };
function yontemler() {
  if (!toplam()) return []; const L = [];
  if (SEP.every(x => { const t = tutar(x); return [grup(bul(x.u), x.s), ...t.ek.map(e => e.k)].every(k => AYAR.odeme.kart.includes(k)); })) L.push(['kart', 'Kredi veya banka kartı', 'Shopify’ın güvenli ödeme sayfasında ödersiniz. Kart bilgileriniz bize ulaşmaz.']);
  if (AYAR.odeme.havale) L.push(['havale', 'Havale / EFT', 'Hesap bilgileri ve sipariş numaranız bir sonraki ekranda çıkar.']);
  return L;
}
function spAc(a) { if (a) adim = a; if (adim !== 5 && !SEP.length) adim = 1; sr = Math.min(sr, Math.max(0, SEP.length - 1)); katAc($('#sp'), '#sepet'); ciz(); setTimeout(() => $('#sp .sb .kpt').focus({ preventScroll: true }), 60); }
const isimEt = d => ({ dugun: ['Gelin ve damadın isimleri', 'Örn. Ayşe ve Mehmet'], nisan: ['Çiftin isimleri', 'Örn. Ayşe ve Mehmet'], kina: ['Gelinin adı', 'Örn. Ayşe'], dogum: ['İsim ve yaş', 'Örn. Defne, 3 yaşında'], baby: ['Bebeğin veya annenin adı', 'Örn. Bebek Defne'], cinsiyet: ['Anne ve babanın isimleri', 'Örn. Ayşe ve Mehmet'], sunnet: ['Çocuğun adı', 'Örn. Kerem'] }[d.c] || ['Davetiyede yazacak isimler', 'Örn. Ayşe ve Mehmet']);
const alan = (ad, et, v, o = {}) => `<label class="al1"><span>${et}${o.ist ? ' <b>(isteğe bağlı)</b>' : ''}</span>${o.uzun ? `<textarea name="${ad}" maxlength="${o.max || 1000}" placeholder="${o.ph || ''}">${kacis(v)}</textarea>` : `<input name="${ad}" type="${o.tip || 'text'}" value="${kacis(v)}" placeholder="${o.ph || ''}" maxlength="${o.max || 120}" ${o.ek || ''}>`}<em>${o.h || 'Bu alanı doldurun.'}</em></label>`;
/* önizlemede yazılan bilgiler forma hazır gelir */
function onYaz(d) { const k = DVK.temiz(KISI), o = {}; if (['dugun', 'nisan'].includes(d.c)) { if (k.a && k.b) o.isim = `${k.a} ve ${k.b}`; } else if (d.c === 'kina') { if (k.a) o.isim = k.a; } else if (k.isim) o.isim = d.c === 'dogum' && k.yas ? `${k.isim}, ${k.yas} yaşında` : k.isim; if (k.tarih) o.tarih = k.tarih; if (k.yer) o.mekan = k.yer; return o; }
const minik = x => `<img src="${R}${x.u}a.webp" alt="">`;

const urAd = x => bul(x.u).n + (x.s ? ', Save the Date' : '');
function ciz() {
  const gv = $('#gv'), sa = $('#sa'), son = adim === 5; $('#adm').hidden = son || !SEP.length; $$('#adm li').forEach((l, i) => l.classList.toggle('on', i < adim));
  $('#to').classList.remove('on'); $('#spB').textContent = son ? 'Siparişiniz alındı' : adim === 1 ? 'Sepet' : 'Davetiyeniz'; sa.hidden = son || !SEP.length; $('#gr').hidden = adim === 1; $('#sp').classList.toggle('gen', adim === 3); if (adim !== 3) byKapat();
  tutarYaz(); $('#dv').disabled = bekle; $('#saN').textContent = '';
  if (adim === 1) {
    $('#dv').textContent = 'Bilgilere geç'; $('#saN').textContent = toplam() ? 'Fiyatlara vergiler dahildir. Kargo yoktur, davetiye link olarak gelir.' : '';
    gv.innerHTML = SEP.length ? SEP.map((x, i) => { const d = bul(x.u), f = +AYAR.fiyat[grup(d, x.s)] || 0; return `<div class="ur"><div class="rs">${minik(x)}</div><div><h3>${d.n}</h3><small>${x.s ? 'Save the Date' : katAd(d.c)}</small></div><button class="cik" data-cik="${i}" aria-label="${d.n} ürününü çıkar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="d"><p>${d.t}</p>${f ? `<b>${para(f)}</b>` : ''}</div></div>`; }).join('')
      : '<div class="bs"><img src="img/bird_full.webp" alt=""><h3>Sepetiniz boş</h3><p>Beğendiğiniz tasarımı ekleyin, burada görünsün.</p><button class="btn w" data-sk2>Tasarımlara bak</button></div>';
  } else if (adim === 2) {
    const m = BIL.m; $('#dv').textContent = 'Bölümlere geç';
    gv.innerHTML = '<form class="frm" id="frm" novalidate>' +
      SEP.map(x => { const d = bul(x.u), v = bilgi(x), [e, p] = isimEt(d), n = 'u.' + kod(x.u, x.s) + '.'; return `<h3>${urAd(x)}</h3>${alan(n + 'isim', e, v.isim, { ph: p, ek: 'required', h: 'Davetiyede yazacak ismi girin.' })}<div class="y">${alan(n + 'tarih', 'Tarih', v.tarih, { tip: 'date', ist: 1 })}${alan(n + 'saat', 'Saat', v.saat, { tip: 'time', ist: 1 })}</div>${alan(n + 'mekan', 'Mekân', v.mekan, { ist: 1, ph: 'Mekân adı ve şehir', max: 200 })}`; }).join('') +
      `<h3>Size nasıl ulaşalım?</h3>${alan('m.ad', 'Ad soyad', m.ad, { ek: 'autocomplete="name" required', max: 80, h: 'Adınızı ve soyadınızı yazın.' })}<div class="y">${alan('m.tel', 'Telefon', m.tel, { tip: 'tel', ek: 'autocomplete="tel" inputmode="tel" required', ph: '05xx xxx xx xx', max: 24, h: 'Telefonunuzu eksiksiz yazın.' })}${alan('m.mail', 'E-posta', m.mail, { tip: 'email', ek: 'autocomplete="email" inputmode="email" required', h: 'Geçerli bir e-posta yazın.' })}</div></form>`;
  } else if (adim === 3) {
    $('#dv').textContent = sr < SEP.length - 1 ? 'Sıradaki davetiye' : toplam() ? 'Ödemeye geç' : 'Özete geç'; bolumCiz(); byAc();
  } else if (adim === 4) {
    const Y = yontemler(); if (!Y.some(y => y[0] === yol1)) yol1 = Y.length ? Y[0][0] : '';
    $('#dv').textContent = bekle ? 'Gönderiliyor…' : yol1 === 'kart' ? 'Siparişi onayla ve öde' : 'Siparişi onayla';
    $('#saN').textContent = Y.length ? 'Siparişi onayladığınızda ödeme yükümlülüğü altına girersiniz.' : 'Şu an ödeme alınmaz.';
    gv.innerHTML = SEP.map((x, i) => { const v = bilgi(x), t = tutar(x), s = secili(x), L = bolumler(x.s).filter(q => s[q.k]).map(q => q.ad);
        return `<div class="oz"><div><span>${urAd(x)}<small>${kacis([v.isim, v.tarih && tarihYaz(v.tarih), v.saat, v.mekan].filter(Boolean).join(' · '))}</small></span>${t.taban ? `<b>${para(t.taban)}</b>` : ''}</div>${t.ek.map(e => `<div class="ez"><span>${e.k === 'dil' ? s.dil.map(kacis).join(', ') : e.ad}</span><b>${e.f ? '+' + para(e.f * e.n) : 'Ekstra ücretli'}</b></div>`).join('')}${L.length ? `<div><span><small>Bölümler: ${L.join(', ')}</small></span><button class="kop" data-bz="${i}">Düzenle</button></div>` : `<div><span><small>Ek bölüm seçilmedi</small></span><button class="kop" data-bz="${i}">Ekle</button></div>`}</div>`; }).join('') +
      `<div class="oz"><div><span>${kacis(BIL.m.ad)}<small>${kacis(BIL.m.tel)} · ${kacis(BIL.m.mail)}</small></span><button class="kop" data-dz>Düzenle</button></div></div><div class="frm"><h3>Ödeme</h3>` +
      (Y.length ? `<fieldset class="od">${Y.map(y => `<label><input type="radio" name="od" value="${y[0]}" ${y[0] === yol1 ? 'checked' : ''}><b>${y[1]}</b><small>${y[2]}</small></label>`).join('')}</fieldset>` : '<p class="bilgi">Siparişiniz bize ulaşınca fiyatı ve ödeme bilgisini size iletiriz. Siz onaylamadan hazırlığa başlamayız.</p>') +
      `</div><label class="ony"><input type="checkbox" id="ony"><span><a href="yasal/#on-bilgi" target="_blank">Ön bilgilendirme formunu</a> ve <a href="yasal/#sozlesme" target="_blank">mesafeli satış sözleşmesini</a> okudum, kabul ediyorum. Verilerim <a href="yasal/#kvkk" target="_blank">KVKK metninde</a> anlatıldığı gibi işlenir.</span></label><div id="ht"></div>`;
  } else {
    const s = siparis, ad = (BIL.m.ad || '').split(' ')[0];
    gv.innerHTML = `<div class="tm"><img src="img/bird_full.webp" alt=""><h3>Teşekkürler${ad ? ' ' + kacis(ad) : ''}</h3><p>${s.odeme === 'kart' ? 'Siparişiniz kaydedildi. Ödeme sayfası açılmadıysa aşağıdaki düğmeye dokunun.' : s.odeme === 'havale' ? 'Aşağıdaki hesaba ödemenizi yapın, açıklamaya sipariş numaranızı yazın.' : 'Siparişiniz bize ulaştı. Fiyat ve ödeme bilgisi için sizinle iletişime geçeceğiz.'}</p>
     <div class="no"><span>${s.no}</span><button class="kop" data-kop="${s.no}">Kopyala</button></div>` +
     (s.havale ? `<div class="hv">${[['Tutar', para(s.toplam)], ['Alıcı', s.havale.ad], s.havale.banka && ['Banka', s.havale.banka], ['IBAN', s.havale.iban, 1], ['Açıklama', s.no, 1]].filter(Boolean).map(h => `<div><span><small>${h[0]}</small><b>${kacis(h[1])}</b></span>${h[2] ? `<button class="kop" data-kop="${kacis(h[1])}">Kopyala</button>` : ''}</div>`).join('')}</div>` : '') +
     (s.lcv ? '<p class="bilgi" style="text-align:left;margin-top:20px">Misafir listenizin linkini ve şifresini, ödemeniz ulaştıktan sonra size göndeririz.</p>' : '') +
     `<div class="bt">${s.url ? `<a class="btn w" href="${kacis(s.url)}">Ödeme sayfasına geç</a>` : ''}${AYAR.wa ? `<a class="btn ${s.url ? 'l' : 'w'}" target="_blank" rel="noopener" href="${waLink(`Merhaba, ${s.no} numaralı siparişi verdim.`)}">WhatsApp’tan yazın</a>` : ''}<a class="btn l" href="siparis/#${s.no}">Siparişi takip et</a></div></div>`;
  }
  gv.scrollTop = 0;
}
function tutarYaz() { const tp = toplam(); $('#tp').textContent = tp ? para(tp) : 'Sipariş sonrası iletilir'; $('#tp').classList.toggle('k', !tp); $$('#adm li')[3].textContent = tp ? 'Ödeme' : 'Onay'; }

/* ---------- bölümler: istenen açılır, istenmeyen kapatılır ---------- */
const MESAJ = { dugun: ['Hayatımızın en güzel gününde sevdiklerimizle aynı sofrada olmak istiyoruz. Mutluluğumuza ortak olmanız dileğiyle.', 'Birlikte yazdığımız hikâyenin yeni sayfasını sizinle açmak istiyoruz. Düğünümüze bekliyoruz.'], nisan: ['Evliliğe attığımız ilk adımda yanımızda olmanızı çok isteriz.', 'Verdiğimiz sözü sevdiklerimizle kutluyoruz. Nişanımıza davetlisiniz.'], kina: ['Türküler söylenirken, kınam yakılırken yanımda olmanızı çok isterim.', 'Baba evindeki son gecemi sizinle paylaşmak istiyorum. Kına geceme bekliyorum.'], dogum: ['Pastamız hazır, balonlar şişti. Bu neşeli günde sizi de aramızda görmek istiyoruz.', 'Bir yaş daha büyüyoruz! Oyun, müzik ve bol kahkaha için sizi bekliyoruz.'], baby: ['Bebeğimize kavuşmamıza az kaldı. Bu tatlı bekleyişi sizinle kutlamak istiyoruz.', 'Minik misafirimiz yolda. Onu sevgiyle beklediğimiz bu güne davetlisiniz.'], cinsiyet: ['Kız mı, erkek mi? Cevabı hep birlikte öğreneceğiz. Tahmininizi yapın, aramıza katılın.', 'Büyük sırrı sizinle birlikte öğrenmek istiyoruz. Kutlamamıza davetlisiniz.'], sunnet: ['Oğlumuzun sünnet düğününde sizi de aramızda görmekten mutluluk duyarız.', 'Bu gururlu günümüzde yanımızda olmanız dileğiyle, sünnet törenimize davetlisiniz.'], std: ['Tarihi şimdiden ayırın, davetiyemiz yolda.', 'Büyük günümüz belli oldu. Takviminizde yerimizi ayırın.'] };
const PROG = { dugun: [['18:00', 'Karşılama'], ['19:00', 'Nikâh'], ['20:00', 'Yemek'], ['21:30', 'İlk dans']], nisan: [['19:00', 'Karşılama'], ['20:00', 'Yüzük takma'], ['20:30', 'Yemek']], kina: [['19:00', 'Karşılama'], ['20:30', 'Kına yakımı'], ['21:30', 'Eğlence']], dogum: [['15:00', 'Karşılama'], ['15:30', 'Oyunlar'], ['17:00', 'Pasta']], baby: [['14:00', 'Karşılama'], ['15:00', 'Oyunlar'], ['16:00', 'Pasta']], cinsiyet: [['18:00', 'Karşılama'], ['19:00', 'Büyük sır'], ['19:30', 'İkramlar']], sunnet: [['18:00', 'Karşılama'], ['19:00', 'Mevlit'], ['20:00', 'Yemek']] };
const DIL = ['İngilizce', 'Almanca', 'Fransızca', 'İtalyanca', 'Rusça', 'Arapça'];
const aktif = () => SEP[sr], bv = k => { const v = bilgi(aktif()); v.b = v.b || {}; return v.b[k] = v.b[k] || {}; }, bKaydet = () => { yaz(sessionStorage, 'dv_bilgi', BIL); tutarYaz(); };
let ackB = '';
/* ilk girişte ücretsiz temel bölümler açık gelir; ücretli olan kendiliğinden açılmaz */
function bIlk(x) { const v = bilgi(x); if (v.b) return; v.b = {}; const g = grup(bul(x.u), x.s); for (const k of ['acilis', 'sayac', 'harita']) if (!ucretli(AYAR, g, k) && bolumler(x.s).some(q => q.k === k)) v.b[k] = { on: 1 }; bKaydet(); }
const ong = (k, d) => { if (k === 'program' && !d.l) d.l = (PROG[bul(aktif().u).c] || PROG.dugun).map(([s, m]) => ({ s, m })); if (k === 'menu' && !d.l) d.l = ['', '', '']; if (k === 'lcv') { if (d.kisi === undefined) d.kisi = true; const t = bilgi(aktif()).tarih; if (d.son === undefined) { d.son = ''; if (t) { const q = new Date(t + 'T12:00:00'); q.setDate(q.getDate() - 14); if (q > new Date()) d.son = q.toISOString().slice(0, 10); } } } if (k === 'harita' && d.adres === undefined) d.adres = ''; return d; };
const rozetF = (g, k) => { if (!ucretli(AYAR, g, k)) return '<i class="uz">Ücretsiz</i>'; const f = +AYAR.ek[k].f || 0; return `<i class="uz p">${f ? '+' + para(f) + (k === 'dil' ? ' / dil' : '') : 'Ekstra ücretli'}</i>`; };
const ba = (ad, et, v, o) => alan('b.' + ad, et, v, o);
function bAlan(k, d) {
  const x = aktif(), c = bul(x.u).c;
  if (k === 'mesaj') return `<div class="hzr">${(MESAJ[x.s ? 'std' : c] || MESAJ.dugun).map((m, i) => `<button type="button" data-hz="${i}">${m}</button>`).join('')}</div>${ba('mesaj.t', 'Metniniz', d.t, { uzun: 1, max: 700, ph: 'Kendi cümlelerinizi yazın ya da yukarıdan birini seçin' })}`;
  if (k === 'dil') { const L = d.l || [], b = L.find(y => !DIL.includes(y)) || ''; return `<div class="chp">${DIL.map(y => `<button type="button" class="cp ${L.includes(y) ? 'on' : ''}" aria-pressed="${L.includes(y)}" data-dil="${y}">${y}</button>`).join('')}</div>${ba('dil.b', 'Başka bir dil', b, { ist: 1, max: 24, ph: 'Örn. İspanyolca' })}`; }
  if (k === 'aile') return ['dugun', 'nisan'].includes(c) ? `<div class="y">${ba('aile.a', 'Gelinin ailesi', d.a, { ph: 'Ayşe ve Ali Yıldız' })}${ba('aile.b', 'Damadın ailesi', d.b, { ph: 'Zehra ve Mehmet Demir' })}</div>` : ba('aile.a', c === 'kina' ? 'Gelinin ailesi' : 'Anne ve babanın isimleri', d.a, { ph: 'Ayşe ve Ali Yıldız' });
  if (k === 'lcv') return `${ba('lcv.son', 'Son yanıt tarihi', d.son, { tip: 'date', ist: 1 })}<label class="tik"><input type="checkbox" name="b.lcv.kisi" ${d.kisi !== false ? 'checked' : ''}><span>Kaç kişi geleceklerini de sor</span></label><p class="acl">Ödemenizden sonra size özel bir link ve şifre gelir. Gelecek, gelmeyecek ve yanıt vermeyen misafirlerinizi orada görürsünüz.</p>`;
  if (k === 'dilek') return ba('dilek.y', 'Başlık altı yazısı', d.y, { ist: 1, max: 200, ph: 'Bize bırakacağınız birkaç satır, bu günün en güzel hatırası olacak.' });
  if (k === 'harita') return ba('harita.adres', 'Açık adres veya Google Haritalar linki', d.adres, { ist: 1, max: 300, ph: bilgi(x).mekan ? kacis(bilgi(x).mekan) : 'Mekânın adresi' });
  if (k === 'sayac') return ba('sayac.y', 'Sayacın üstünde yazsın', d.y, { ist: 1, ph: 'Büyük güne kalan süre' });
  if (k === 'program') return `<div class="stl">${(d.l || []).map((q, i) => `<div><input type="time" name="b.program.l.${i}.s" value="${kacis(q.s)}" aria-label="Saat"><input name="b.program.l.${i}.m" value="${kacis(q.m)}" maxlength="80" placeholder="Ne olacak?" aria-label="Program satırı"><button type="button" class="cik" data-stc="program.${i}" aria-label="Satırı sil"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`).join('')}</div>${(d.l || []).length < 12 ? '<button type="button" class="kop" data-ste="program">Satır ekle</button>' : ''}`;
  if (k === 'menu') return `<div class="stl m">${(d.l || []).map((q, i) => `<div><input name="b.menu.l.${i}" value="${kacis(q)}" maxlength="90" placeholder="${['Örn. Mevsim salatası', 'Örn. Fırında kuzu', 'Örn. Fıstıklı baklava'][i] || 'Yemek'}" aria-label="Menü satırı"><button type="button" class="cik" data-stc="menu.${i}" aria-label="Satırı sil"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`).join('')}</div>${(d.l || []).length < 12 ? '<button type="button" class="kop" data-ste="menu">Satır ekle</button>' : ''}<p class="acl">Menünüz henüz belli değilse boş bırakın, sonradan ekleriz.</p>`;
  if (k === 'iban') return `<div class="y">${ba('iban.ad', 'Hesap sahibi', d.ad, { h: 'Hesap sahibinin adını yazın.' })}${ba('iban.banka', 'Banka', d.banka, { ist: 1 })}</div>${ba('iban.iban', 'IBAN', d.iban, { ph: 'TR', max: 34, ek: 'autocomplete="off"', h: 'IBAN hatalı görünüyor, kontrol edin.' })}`;
  if (k === 'muzik') return `<div class="y">${ba('muzik.ad', 'Parça adı', d.ad, { ph: 'Sanatçı ve şarkı', max: 160 })}${ba('muzik.bas', 'Kaçıncı saniyeden başlasın?', d.bas, { ist: 1, ph: '0:45', max: 8 })}</div>${ba('muzik.link', 'Parçanın linki', d.link, { ist: 1, max: 300, ph: 'YouTube veya Spotify linki' })}<p class="acl">Ses dosyanız varsa siparişten sonra WhatsApp’tan gönderebilirsiniz.</p>`;
  return '';
}
function bOzet(k, d) {
  if (k === 'mesaj') return d.t; if (k === 'dil') return (d.l || []).join(', '); if (k === 'aile') return [d.a, d.b].filter(Boolean).join(' · ');
  if (k === 'lcv') return d.son ? 'Son yanıt ' + tarihYaz(d.son) : ''; if (k === 'program') return (d.l || []).filter(q => q.m).map(q => (q.s ? q.s + ' ' : '') + q.m).join(', '); if (k === 'menu') return (d.l || []).filter(Boolean).join(', ');
  if (k === 'iban') return d.iban || ''; if (k === 'muzik') return d.ad || d.link || ''; if (k === 'harita') return d.adres || bilgi(aktif()).mekan || ''; return d.y || '';
}
function bKart(q) {
  const x = aktif(), g = grup(bul(x.u), x.s), d = (bilgi(x).b || {})[q.k] || {}, oz = bOzet(q.k, d), on = q.m ? !!oz : !!d.on, ac = ackB === q.k, form = q.k !== 'acilis';
  return `<div class="bk ${on ? 'on' : ''} ${ac ? 'ac' : ''}" data-bk="${q.k}"><div class="bh"><span class="im">${q.i}</span><div><h4>${q.ad}${q.m && !ucretli(AYAR, g, q.k) ? '' : rozetF(g, q.k)}</h4><p>${on && oz && !ac ? kacis(oz) : q.a}</p></div>${q.m ? `<button type="button" class="kop" data-bd>${ac ? 'Tamam' : on ? 'Düzenle' : 'Ekle'}</button>` : `<button type="button" class="sv" role="switch" aria-checked="${on}" aria-label="${q.ad}" data-bs></button>`}</div>${ac ? `<div class="bf">${bAlan(q.k, d)}${q.m ? '' : '<button type="button" class="kop" data-bd>Tamam</button>'}</div>` : on && form && !q.m ? '<button type="button" class="kop dz" data-bd>Düzenle</button>' : ''}</div>`;
}
function bolumCiz() {
  const x = aktif(); bIlk(x); const L = bolumler(x.s), v = bilgi(x);
  $('#gv').innerHTML = `<div class="blm">${SEP.length > 1 ? `<p class="kacinci">${sr + 1} / ${SEP.length}</p>` : ''}<h3>${urAd(x)}</h3><p class="lead">İstediğiniz bölümleri açın, istemediklerinizi kapatın. Yazdıklarınızı davetiyenize biz yerleştiririz.</p><button type="button" class="btn l onz" data-by="a">Önizlemeyi gör</button>
   <h5>Davet metinleri</h5>${L.filter(q => q.m).map(bKart).join('')}<h5>Bölümler</h5>${L.filter(q => !q.m).map(bKart).join('')}<div class="frm">${alan('u.' + kod(x.u, x.s) + '.not', 'Eklemek istedikleriniz', v.not, { ist: 1, uzun: 1, ph: 'Renk, kıyafet önerisi veya başka bir isteğiniz' })}</div></div>`;
}
function bYenile(k, odak) { const st = $('#gv').scrollTop, L = bolumler(aktif().s); $$('#gv [data-bk]').forEach(e => { const q = L.find(y => y.k === e.dataset.bk), t = document.createElement('div'); t.innerHTML = bKart(q); if (e.outerHTML !== t.innerHTML || q.k === k) e.replaceWith(t.firstChild); }); $('#gv').scrollTop = st; bKaydet(); bolumOn(k); if (odak) { const i = $(`#gv [data-bk="${k}"] .bf :is(input,textarea)`); if (i && matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true }); const c = $(`#gv [data-bk="${k}"]`), a = c.getBoundingClientRect(), b = $('#gv').getBoundingClientRect(); if (a.bottom > b.bottom - 10) $('#gv').scrollTo({ top: $('#gv').scrollTop + Math.min(a.bottom - b.bottom + 24, a.top - b.top - 14), behavior: 'smooth' }); } }
function ibanOk(s) { s = String(s || '').replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s) || (s.startsWith('TR') && s.length !== 26)) return false; let r = 0; for (const c of s.slice(4) + s.slice(0, 4)) for (const d of parseInt(c, 36).toString()) r = (r * 10 + +d) % 97; return r === 1; }
/* bir sonraki adıma geçmeden: açık ama eksik bırakılan hediye hesabı */
function bEksik() { const d = (bilgi(aktif()).b || {}).iban; if (!d || !d.on || aktif().s || (ibanOk(d.iban) && (d.ad || '').trim())) return false; ackB = 'iban'; bYenile('iban', 1); $$('#gv [data-bk="iban"] .al1').forEach(l => { const i = l.querySelector('input'); l.classList.toggle('er', i.name === 'b.iban.ad' ? !i.value.trim() : i.name === 'b.iban.iban' && !ibanOk(i.value)); }); toast('Hediye hesabını tamamlayın ya da kapatın'); return true; }
$('#gv').addEventListener('click', e => {
  if (adim !== 3) return; const t = e.target, c = t.closest('[data-bk]'), k = c && c.dataset.bk;
  if (t.closest('[data-by="a"]')) { $('#byo').classList.add('mob'); byBoy(); return; } if (!c) return;
  if (t.closest('[data-bs]')) { const d = ong(k, bv(k)); d.on = d.on ? 0 : 1; ackB = d.on && k !== 'acilis' ? k : ackB === k ? '' : ackB; return bYenile(k, d.on); }
  if (t.closest('[data-bd]')) { ong(k, bv(k)); ackB = ackB === k ? '' : k; return bYenile(k, ackB === k); }
  const h = t.closest('[data-hz]'); if (h) { bv('mesaj').t = h.textContent; $('#gv [name="b.mesaj.t"]').value = h.textContent; bKaydet(); return bolumOn('mesaj'); }
  const l = t.closest('[data-dil]'); if (l) { const d = bv('dil'), y = l.dataset.dil; d.l = (d.l || []).includes(y) ? d.l.filter(q => q !== y) : [...(d.l || []), y].slice(0, 5); return bYenile('dil'); }
  const s = t.closest('[data-stc]'); if (s) { const [a, i] = s.dataset.stc.split('.'); bv(a).l.splice(+i, 1); return bYenile(a); }
  const y = t.closest('[data-ste]'); if (y) { const a = y.dataset.ste; bv(a).l.push(a === 'menu' ? '' : { s: '', m: '' }); return bYenile(a); }
});

/* ---------- sağdaki telefon: davetiyenin kendisi ya da düzenlenen bölümün görünümü ---------- */
let byU = '', byT;
const byBilgi = () => { const x = aktif(), d = bul(x.u), v = bilgi(x), k = { ...KISI, tarih: v.tarih || KISI.tarih, yer: v.mekan || KISI.yer }, p = String(v.isim || '').split(/\s+(?:ve|&|\+)\s+/i); if (['dugun', 'nisan'].includes(d.c) && p.length === 2) { k.a = p[0]; k.b = p[1]; } else if (d.c === 'kina') k.a = v.isim; else if (d.c === 'dogum') { const m = /^(.*?)[,\s]+(\d{1,3})(?:\s*yaş.*)?$/i.exec(v.isim || ''); k.isim = m ? m[1] : v.isim; if (m) k.yas = m[2]; } else k.isim = v.isim; return DVK.temiz(k); };
function byBoy() { const s = $('.bys'); if (!s.clientHeight) return; bek.style.setProperty('--k', Math.min(1, (s.clientHeight - 24) / 862, (s.clientWidth - 24) / 408)); }
function byOynat() { const x = aktif(); oynat(bek, x.u, byBilgi()); }
function byAc() { const x = aktif(), id = kod(x.u, x.s) + JSON.stringify(byBilgi()); ackB = ''; requestAnimationFrame(byBoy); if (byU !== id) { byU = id; clearTimeout(byT); byT = setTimeout(byOynat, 350); } byGor('d'); }
function byKapat() { $('#byo').classList.remove('mob'); if (byU) { byU = ''; clearTimeout(byT); bosalt(bek); } }
function byGor(m) { $$('.byk [data-by]').forEach(b => b.classList.toggle('on', b.dataset.by === m)); const p = bek.querySelector('.bp'); if (m === 'd') { if (p) p.remove(); } }
$('#byo').addEventListener('click', e => { const b = e.target.closest('[data-by]'); if (!b) return; const m = b.dataset.by; if (m === 'x') return $('#byo').classList.remove('mob'); if (m === 'r') { byGor('d'); return byOynat(); } if (m === 'd') return byGor('d'); bolumOn(ackB || Object.keys(secili(aktif())).find(k => k !== 'acilis') || 'mesaj'); });
let syT;
function bolumOn(k) {
  if (k === 'acilis') return byGor('d'); const x = aktif(), d = bul(x.u), v = bilgi(x), D = (v.b || {})[k] || {}, q = BOLUM.find(y => y.k === k), E = m => kacis(m), tr = v.tarih ? new Date(v.tarih + 'T' + (v.saat || '19:00') + ':00') : null; clearInterval(syT);
  const H = { mesaj: () => `<p class="bm">${E(D.t || (MESAJ[x.s ? 'std' : d.c] || MESAJ.dugun)[0])}</p>`,
    dil: () => `<h4>Dil seçimi</h4><div class="bd">${['Türkçe', ...(D.l || [])].map((y, i) => `<span class="${i ? '' : 'on'}">${E(y)}</span>`).join('')}</div>`,
    aile: () => `<h4>Ailelerimizle birlikte</h4><div class="bi">${[D.a || 'Ayşe ve Ali Yıldız', ['dugun', 'nisan'].includes(d.c) && (D.b || 'Zehra ve Mehmet Demir')].filter(Boolean).map(y => `<p class="bm">${E(y)}</p>`).join('')}</div>`,
    lcv: () => `<h4>Katılım durumunuz</h4><small>${D.son ? E(tarihYaz(D.son)) + ' tarihine kadar yanıt vermenizi rica ederiz.' : 'Sizi aramızda görmek isteriz.'}</small><u>Ad soyad</u><b class="on">Memnuniyetle katılacağım</b><b>Üzülerek katılamıyorum</b>${D.kisi !== false ? '<div class="bn"><span>1</span><span class="on">2</span><span>3</span><span>4</span></div>' : ''}<b class="gn">Gönder</b>`,
    dilek: () => `<h4>Dilek ve temennileriniz</h4><small>${E(D.y || 'Bize bırakacağınız birkaç satır, bu günün en güzel hatırası olacak.')}</small><u>Ad soyad</u><u class="uz2">Mesajınız</u><b class="gn">Gönder</b>`,
    harita: () => `<h4>Nerede?</h4><p class="bm">${E(v.mekan || 'Mekânınızın adı')}</p>${D.adres && !/^https?:/.test(D.adres) ? `<small>${E(D.adres)}</small>` : ''}<b class="gn">Yol tarifi al</b>`,
    sayac: () => `<h4>${E(D.y || 'Büyük güne kalan süre')}</h4><div class="bs4">${['Gün', 'Saat', 'Dakika', 'Saniye'].map(y => `<span><i>–</i>${y}</span>`).join('')}</div>`,
    program: () => `<h4>Günün akışı</h4><div class="bpg">${(D.l || []).filter(y => y.m).map(y => `<p><i>${E(y.s)}</i>${E(y.m)}</p>`).join('') || '<p>Program satırlarınız</p>'}</div>`,
    menu: () => `<h4>Menü</h4><div class="bmn">${((D.l || []).filter(Boolean).length ? D.l.filter(Boolean) : ['Mevsim salatası', 'Fırında kuzu', 'Fıstıklı baklava']).map(y => `<p>${E(y)}</p>`).join('')}</div>`,
    iban: () => `<h4>Hediye hesabı</h4><small>En güzel hediye yanımızda olmanız. Yine de dilerseniz:</small><p class="bm">${E(D.ad || 'Hesap sahibi')}</p><small>${E([D.banka, D.iban || 'TR00 0000 0000 0000 0000 0000 00'].filter(Boolean).join(' · '))}</small><b class="gn">IBAN’ı kopyala</b>`,
    muzik: () => `<h4>Müzik</h4><div class="bmz"><i></i><i></i><i></i><i></i><i></i></div><p class="bm">${E(D.ad || 'Seçtiğiniz parça')}</p>` }[k]();
  let p = bek.querySelector('.bp'); if (!p) { p = document.createElement('div'); p.className = 'bp'; const f = bek.querySelector('.fl'); if (!f) return; bek.insertBefore(p, f); }
  p.style.setProperty('--z', (window.DVZ || {})[d.u] || '#e9dcd0'); p.innerHTML = `<div class="bpi">${H}</div><em>Örnek görünüm. Renk ve yazılar tasarımınıza uyarlanır.</em>`; byGor('b');
  if (k === 'sayac') { const T4 = p.querySelectorAll('.bs4 i'), say4 = () => { if (!p.isConnected) return clearInterval(syT); const f = Math.max(0, tr ? (tr - Date.now()) / 1000 : 86400 * 48 + 5e4 - Date.now() / 1000 % 60); [f / 86400, f / 3600 % 24, f / 60 % 60, f % 60].forEach((n, i) => T4[i].textContent = String(Math.floor(n)).padStart(2, '0')); }; say4(); syT = setInterval(say4, 1000); }
}
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihYaz = s => { const [y, a, g] = s.split('-').map(Number); return a ? `${g} ${AY[a - 1]} ${y}` : ''; };
const waLink = m => `https://wa.me/${AYAR.wa}?text=${encodeURIComponent(m)}`;
function gecerli(i) { const v = i.value.trim(); if (!i.required) return true; if (i.name === 'm.ad') return v.length > 2; if (i.type === 'tel') return v.replace(/\D/g, '').length >= 10; if (i.type === 'email') return /^\S+@\S+\.\S{2,}$/.test(v); return !!v; }
$('#gv').addEventListener('input', e => {
  const i = e.target; if (i.name === 'od') { yol1 = i.value; const k = $('#ony').checked, st = $('#gv').scrollTop; ciz(); $('#ony').checked = k; $('#gv').scrollTop = st; return; }
  if (i.id === 'ony') { i.closest('.ony').classList.remove('er'); return; } if (!i.name) return;
  const p = i.name.split('.'); if (p[0] === 'm') BIL.m[p[1]] = i.value; else if (p[0] === 'b') {
    const d = bv(p[1]); if (p[1] === 'dil') { d.l = [...(d.l || []).filter(y => DIL.includes(y)), i.value.trim()].filter(Boolean).slice(0, 5); } else if (p[2] === 'l') { if (p.length === 5) d.l[+p[3]][p[4]] = i.value; else d.l[+p[3]] = i.value; } else d[p[2]] = i.type === 'checkbox' ? i.checked : i.value;
    bKaydet(); bolumOn(p[1]);
  } else (BIL.u[p[1]] = BIL.u[p[1]] || {})[p[2]] = i.value; yaz(sessionStorage, 'dv_bilgi', BIL);
  const l = i.closest('.al1'); if (l && l.classList.contains('er') && gecerli(i)) l.classList.remove('er');
});
$('#gv').addEventListener('submit', e => { e.preventDefault(); $('#dv').click(); });
$('#gv').addEventListener('click', e => { const t = e.target;
  const c = t.closest('[data-cik]'); if (c) { SEP.splice(+c.dataset.cik, 1); kaydet(); return ciz(); }
  const z = t.closest('[data-bz]'); if (z) { sr = +z.dataset.bz; adim = 3; return ciz(); }
  if (t.closest('[data-dz]')) { adim = 2; return ciz(); }
  if (t.closest('[data-sk2]')) { katKapat(); setTimeout(() => $('#koleksiyon').scrollIntoView(), 80); return; }
  const k = t.closest('[data-kop]'); if (k) kopyala(k.dataset.kop); });
function kopyala(m) { const ok = () => toast('Kopyalandı'); if (navigator.clipboard) navigator.clipboard.writeText(m).then(ok, () => toast('Kopyalanamadı, elle seçin')); }
$('#gr').onclick = () => { if (adim === 3 && sr > 0) sr--; else { adim--; if (adim === 3) sr = SEP.length - 1; } ciz(); };
$('#dv').onclick = async () => {
  if (adim === 1) { adim = 2; return ciz(); }
  if (adim === 2) { const b = [...$('#frm').querySelectorAll('input,textarea')].filter(i => { const o = gecerli(i); i.closest('.al1').classList.toggle('er', !o); return !o; }); if (b.length) { b[0].focus(); b[0].scrollIntoView({ block: 'center' }); return; } adim = 3; sr = 0; return ciz(); }
  if (adim === 3) { if (bEksik()) return; if (sr < SEP.length - 1) sr++; else adim = 4; return ciz(); }
  if (!$('#ony').checked) { const o = $('#ony').closest('.ony'); o.classList.add('er'); o.scrollIntoView({ block: 'center' }); return toast('Devam etmek için koşulları onaylayın'); }
  if (bekle) return; bekle = true; $('#dv').disabled = true; $('#dv').textContent = 'Gönderiliyor…'; $('#ht').innerHTML = '';
  try {
    siparis = await istek({ islem: 'siparis', musteri: BIL.m, onay: true, web: '', odeme: yol1 || 'sonra', toplam: toplam(), urunler: SEP.map(x => { const v = bilgi(x); return { t: x.u, std: !!x.s, ad: bul(x.u).n, isim: v.isim, tarih: v.tarih, saat: v.saat, mekan: v.mekan, not: v.not, b: secili(x) }; }) });
    siparis.lcv = SEP.some(x => secili(x).lcv); bekle = false; adim = 5; SEP = []; kaydet(); BIL.u = {}; yaz(sessionStorage, 'dv_bilgi', BIL); ciz();
    if (siparis.url) setTimeout(() => { location.href = siparis.url; }, 900);
  } catch (h) {
    bekle = false; if (h.ayar) ayarKur(h.ayar); ciz(); $('#ony').checked = !h.ayar;
    $('#ht').innerHTML = `<p class="hta" role="alert">${kacis(h.message)}${AYAR.wa && !h.ayar ? ` <a style="text-decoration:underline" target="_blank" rel="noopener" href="${waLink('Merhaba, sitede sipariş verirken sorun yaşadım.')}">WhatsApp’tan yazın</a>` : ''}</p>`; $('#ht').scrollIntoView({ block: 'end' });
  }
};
$('#sepAc').onclick = () => spAc(adim === 5 ? 1 : adim); $$('[data-sk]').forEach(b => b.onclick = () => katKapat());

/* ---------- ayarlar (fiyat, iletişim) panelden gelir ---------- */
function ayarKur(a) {
  AYAR = { ...AYAR, ...a, odeme: { kart: [], havale: false, ...(a.odeme || {}) } };
  if (AYAR.wa) { $('#wa').hidden = false; $('#wa').href = waLink('Merhaba, dijital davetiyeleriniz hakkında bilgi almak istiyorum.'); }
  if (AYAR.teslim) $('#qTes').textContent = `Bilgileriniz bize ulaştıktan sonra davetiyenizi ${AYAR.teslim} içinde hazırlayıp onayınıza sunarız.`;
  $('#sssY').textContent = AYAR.wa ? 'Aradığınız burada yoksa WhatsApp’tan yazın.' : '';
  $('#altI').innerHTML = (AYAR.wa ? `<a target="_blank" rel="noopener" href="https://wa.me/${AYAR.wa}">WhatsApp</a>` : '') + (AYAR.mail ? `<a href="mailto:${kacis(AYAR.mail)}">${kacis(AYAR.mail)}</a>` : '');
  if (acik && acik.id === 'on') oDugme(); if (acik && acik.id === 'sp' && adim === 1) ciz();
}
ayarKur({}); istek().then(ayarKur).catch(() => {});

/* ---------- üst çubuk, menü, beliriş ---------- */
const ust = $('#ust'), ustS = () => { ust.classList.toggle('dolu', scrollY > innerHeight * .72 || ust.classList.contains('mgo')); $('#wa').classList.toggle('gz', scrollY < innerHeight * .8); }; addEventListener('scroll', ustS, { passive: true }); ustS();
/* Davetiyeler menüsü */
const mg = $('#mg'), mgB = $('#mgAc'); function mgK(a) { if (a) mg.hidden = false; mgB.setAttribute('aria-expanded', a); requestAnimationFrame(() => { ust.classList.toggle('mgo', a); ustS(); }); if (!a) setTimeout(() => { if (mgB.getAttribute('aria-expanded') === 'false') mg.hidden = true; }, 380); }
mgB.onclick = () => mgK(mgB.getAttribute('aria-expanded') !== 'true'); document.addEventListener('pointerdown', e => { if (mgB.getAttribute('aria-expanded') === 'true' && !ust.contains(e.target)) mgK(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !mg.hidden) { mgK(false); mgB.focus(); } }); addEventListener('scroll', () => { if (mgB.getAttribute('aria-expanded') === 'true') mgK(false); }, { passive: true });
const mn = $('#mn'), mnK = a => { mn.classList.toggle('on', a); $('#sayfa').inert = a; html.style.overflow = a ? 'hidden' : ''; };
$('#mnAc').onclick = () => { mnK(true); mn.querySelector('.ik').focus(); }; mn.addEventListener('click', e => { if (e.target.closest('[data-mk],a.b')) mnK(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && mn.classList.contains('on')) mnK(false); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }); $$('.rv').forEach(e => io.observe(e));
rozet(); $$('[data-yil]').forEach(e => e.textContent = new Date().getFullYear());
window.DVAC = () => onAc(21);
/* doğrudan linkle gelen: /davessa/#zambak */
const d0 = T.find(d => '#' + d.s === location.hash); if (d0) { history.replaceState(null, '', location.pathname); onAc(d0.u); } else if (location.hash === '#sepet') { history.replaceState(null, '', location.pathname); spAc(); }
})();
