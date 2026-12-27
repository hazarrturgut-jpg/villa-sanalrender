(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { KAT, BOLUM, OZ, T, HEP, vitrin, MUZIK, MGR, mgrup, parca, ORNEK, AY, bul, kat, grup, sade, bolumler, ucretli, hesap, taban, ozelK, ekF, yol, para, kacis, istek } = window.DV;
const D = window.DVD || { en: false, c: s => s }, ce = s => D.c(s);
const R = 'img/k/', html = document.documentElement;
const oku = (d, k, y) => { try { return JSON.parse(d.getItem(k)) ?? y; } catch (e) { return y; } };
const yaz = (d, k, v) => { try { d.setItem(k, JSON.stringify(v)); } catch (e) {} };
let KISI = oku(localStorage, 'dv_kisi', {}) || {}; const DVK = window.DVK;
let AYAR = { fiyat: { dugun: 0, diger: 0, std: 0 }, ek: {}, wa: '', mail: '', insta: '', tiktok: '', teslim: '', satici: {}, yorum: null, odeme: { kart: [], havale: false } };
const olay = (ad, d) => dispatchEvent(new CustomEvent(ad, { detail: d }));

let toT; function toast(m) { const t = $('#to'); t.textContent = m; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), 2800); }

/* ---------- katmanlar: odak, kaydırma kilidi ve telefonun geri tuşu ---------- */
let acik = null, sonOdak = null, siradan = false; // siradan: önizleme, kayan davetiyelerden açıldı
function katAc(el, iz) {
  sesDur();
  if (acik && acik !== el) { acik.classList.remove('on'); if (acik.id === 'on') bosalt(); olay('dv-kapandi', acik.id); }
  else if (!acik) sonOdak = document.activeElement;
  acik = el; el.classList.add('on'); $('#sayfa').inert = true; html.style.overflow = 'hidden';
  const durum = { kat: el.id, iz }; history.state && history.state.kat ? history.replaceState(durum, '', iz) : history.pushState(durum, '', iz);
}
function katKapat(geriden) {
  if (!acik) return; sesDur(); const el = acik; acik = null; siradan = false; el.classList.remove('on'); $('#sayfa').inert = false; html.style.overflow = '';
  ksAc(false); if (el.id === 'on') setTimeout(() => { if (acik !== el) bosalt(); }, 420);
  if (el.id === 'sp') { byKapat(); if (adim === 5) { adim = 1; siparis = null; } }
  olay('dv-kapandi', el.id);
  if (!geriden && history.state && history.state.kat) history.back();
  if (sonOdak && sonOdak.focus) sonOdak.focus({ preventScroll: true });
}
/* önizleme kayan sıradan açıldıysa kapatınca sıraya döner */
function kapat() { if (acik && acik.id === 'on' && siradan && window.DVS) { siradan = false; ksAc(false); return window.DVS.sira(true); } katKapat(); }
addEventListener('popstate', e => {
  const k = e.state && e.state.kat; if (!k) return katKapat(true);
  if (k === 'on') { const d = T.find(x => '#' + x.s === e.state.iz); if (d) onAc(d.u); } else if (k === 'sp') spAc(); else if (k === 'hk' && window.DVS) window.DVS.sira(true);
});
addEventListener('keydown', e => {
  if (!acik) return;
  if (e.key === 'Escape') { if ($('#ks').classList.contains('on')) return ksAc(false); return kapat(); }
  if (acik.id === 'on' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'ArrowRight') gez(1); if (e.key === 'ArrowLeft') gez(-1); }
  if (e.key === 'Tab') { const f = [...acik.querySelectorAll('button,a[href],input,textarea,select,iframe')].filter(x => x.offsetParent && !x.disabled); if (!f.length) return; const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } }
});

/* ---------- koleksiyon ---------- */
const icinde = (d, k) => d.c === k || d.c2 === k, say = id => T.filter(d => icinde(d, id)).length, katAd = id => (KAT.find(k => k.id === id) || {}).ad || '';
const etiket = d => [d.r === 'cok' && '<b>En çok tercih edilen</b>', d.r === 'fav' && '<b class="f"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.3 3.5 9.3A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.5 2.1c0 6-8.5 11.2-8.5 11.2Z"/></svg>Favori</b>', d.ck && '<b class="c">Çocuk</b>', d.y && '<b class="y">Yeni</b>'].filter(Boolean).join('');
function kategoriCiz() {
  $('#flt').innerHTML = `<button class="cp ${suz ? '' : 'on'}" data-k="">Tümü<i>${T.length}</i></button>` + KAT.filter(k => say(k.id)).map(k => `<button class="cp ${suz === k.id ? 'on' : ''}" data-k="${k.id}">${k.ad}<i>${say(k.id)}</i></button>`).join('');
  $('#altK').innerHTML = KAT.filter(k => say(k.id)).map(k => `<a href="#koleksiyon" data-kat="${k.id}">${k.ad}</a>`).join('');
  $$('.mgi [data-kat],#mn [data-kat]').forEach(a => a.hidden = !say(a.dataset.kat));
}
let suz = ''; kategoriCiz();
/* gizli tasarımlar da çizilir, görünmez; panelde açılınca sayfa yenilenmeden belirir */
$('#grid').innerHTML = [...T, ...HEP.filter(d => !T.includes(d))].map(d => `<article class="kt1 rv" ${T.includes(d) ? '' : 'hidden'} data-c="${d.c}" data-d="${d.c2 || ''}" data-u="${d.u}">
 <button class="kr" style="--z:${(window.DVZ || {})[d.u] || '#e9dcd0'}" data-on="${d.u}" aria-label="${d.n} tasarımını önizle"><span class="ets">${etiket(d)}</span><span class="tel"><img src="${R}${d.u}a.webp" alt="" loading="lazy" decoding="async"><img class="b" src="${R}${d.u}b.webp" alt="" loading="lazy" decoding="async"><i class="cpr" aria-hidden="true"><b>© The Davéssa</b><small>Telif hakkı saklıdır</small></i></span></button>
 <h3>${d.n}</h3><b class="fy" hidden></b><span class="bkn" data-bk="${d.u}" hidden></span><p>${d.t}</p><div class="al"><button class="btn w" data-on="${d.u}">Önizle</button><button class="btn l" data-ek="${d.u}" aria-label="${d.n} tasarımını sepete ekle">Sepete ekle</button></div></article>`).join('');
function fiyatYaz() { $$('#grid .kt1').forEach(e => { const u = +e.dataset.u, f = taban(AYAR, u, gz(u) ? 1 : 0), b = e.querySelector('.fy'); b.hidden = !f; b.textContent = f ? para(f) : ''; }); }
function suzgec(k, git) {
  suz = k; fiyatYaz(); $$('#flt .cp').forEach(b => { const s = b.dataset.k === k; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); if (s) $('#flt').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); });
  $('#stdN').hidden = k !== 'std';
  $$('.kt1').forEach(c => { c.hidden = !T.some(d => d.u === +c.dataset.u) || !!k && c.dataset.c !== k && c.dataset.d !== k; if (!c.hidden && k) c.classList.add('in'); });
  isaret(); olay('dv-duzen'); if (git || $('#grid').getBoundingClientRect().top < 0) $('#flt').scrollIntoView({ block: 'start' });
}
/* Save the Date olarak mı satılıyor? iki kategorili tasarım, ikinci kategorisi seçiliyken o kategorinin davetiyesidir */
const gz = u => { const d = bul(u); return !!d && d.c === 'std' && !(d.c2 && suz === d.c2); };
$('#flt').addEventListener('click', e => { const b = e.target.closest('.cp'); if (b) suzgec(b.dataset.k); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-kat]'); if (a) { e.preventDefault(); mgK(null); $('#mn').classList.remove('on'); $('#sayfa').inert = false; html.style.overflow = ''; suzgec(a.dataset.kat); $('#koleksiyon').scrollIntoView(); return; }
  const o = e.target.closest('[data-on]'); if (o) return onAc(+o.dataset.on);
  const k = e.target.closest('[data-ek]'); if (k) return ekle(+k.dataset.ek, gz(+k.dataset.ek), false, k);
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
async function oynat(e = ek, u = sim, bilgi = KISI, hazir) {
  const d = bul(u), ben = DVK.doluMu(d, bilgi); bosalt(e); const no = e.sira;
  e.innerHTML = `${ben ? '' : `<img class="pos" src="${R}${d.u}a.webp" alt="">`}<div class="dn"><i></i></div><div class="fl"></div>`; e.style.background = ben ? (window.DVZ || {})[d.u] : '';
  let h = null; if (ben) { try { h = await DVK.hazirla(d, bilgi); } catch (x) { h = null; } if (no !== e.sira || !acik) return; }
  const f = document.createElement('iframe'); f.title = d.n + ' canlı önizleme'; f.allow = 'autoplay'; if (h) f.srcdoc = h; else f.src = yol(d.u);
  e.insertBefore(f, e.querySelector('.dn')); const mx = { u: d.u, s: e === bek ? 0 : gz(d.u) ? 1 : 0 }, hz = () => { if (f.isConnected) { try { f.contentWindow.DVM.sec(muzikSec(mx), muzikAra(mx)); } catch (q) {} e.classList.add('hz'); if (hazir) hazir(f); } };
  f.addEventListener('load', () => { setTimeout(hz, 350); if (h) try { f.contentDocument.fonts.ready.then(() => DVK.sigdir(f.contentDocument, d.u, bilgi)); } catch (q) {}
    try { const b = f.contentDocument; b.addEventListener('click', q => { const l = q.target.closest && q.target.closest('a[href]'); if (l && !/^#/.test(l.getAttribute('href'))) { l.target = '_blank'; l.rel = 'noopener'; } }, true); // dış linkler önizlemeyi bozmasın
      b.addEventListener('keydown', q => { if (q.key === 'Escape') kapat(); }); if (D.en) { const l = b.querySelector('[data-l="en"]'); if (l) l.click(); } } catch (q) {} });
}
function olcek() { const s = $('.sah'), k = Math.min(1, (s.clientHeight - 60) / 862, (s.clientWidth - 190) / 408); ek.style.setProperty('--k', k); }
const simX = () => ({ u: sim, s: gz(sim) ? 1 : 0 });
function onAc(u) {
  const d = bul(u); if (!d) return; if (acik && acik.id === 'hk') siradan = true; if (sim !== d.u || !acik || acik.id !== 'on') syArt('o', d.u); sim = d.u; const x = simX(), S = sade(u);
  $('#oK').textContent = katAd(kat(d, x.s)); $('#oAd').textContent = $('#oAdM').textContent = d.n; $('#oT').textContent = d.t;
  $('#oO').innerHTML = S ? '' : [...d.v].map(h => `<li>${OZ[h]}</li>`).join(''); $('#oO').hidden = $('#oNt').hidden = S; $('#on').classList.toggle('sd', S);
  katAc($('#on'), '#' + d.s); olcek(); formlar(); oynat(); oDugme(); $('.byn').scrollTop = 0; olay('dv-ac', d.u);
}
const sirali = () => { const L = suz ? T.filter(d => icinde(d, suz)) : T; return L.some(d => d.u === sim) ? L : T; };
function gez(y) { const L = sirali(), i = L.findIndex(d => d.u === sim); onAc(L[(i + y + L.length) % L.length].u); }
const kod = (u, s) => u + (s ? 's' : ''), varMi = (u, s) => SEP.some(x => x.u === u && !!x.s === !!s);
function oDugme() {
  const x = simX(), v = varMi(sim, x.s), f = tutar(x).toplam;
  $('#oE').textContent = v ? 'Sepette, devam et' : ce('Sepete ekle') + (f ? ` · ${para(f)}` : ''); $('#kE').textContent = $('#oE').textContent; $('#oEM').textContent = v ? 'Sepette' : 'Sepete ekle';
}
[$('#oE'), $('#oEM'), $('#kE')].forEach(b => b.onclick = () => { const x = simX(); const y = !varMi(sim, x.s); if (y) ekle(sim, x.s, true, b); ksAc(false); siradan = false; if (y) { b.disabled = true; setTimeout(() => { b.disabled = false; if (acik && acik.id === 'on') spAc(1); }, 650); } else spAc(1); });
$('#oB').onclick = () => oynat(); $('#og').onclick = $('#ogM').onclick = () => gez(-1); $('#il').onclick = $('#ilM').onclick = () => gez(1);
$$('[data-ok]').forEach(b => b.onclick = kapat); addEventListener('resize', () => { if (acik && acik.id === 'on') olcek(); else if (acik) byBoy(); olay('dv-duzen'); });
$('#on').addEventListener('click', e => { if (e.target.id === 'on' || e.target.classList.contains('sah')) kapat(); });

/* ---------- kendi isimleriyle görme ---------- */
/* telefonda ekranın altındaki kısa yol: müzik, domain, ek dil */
function mCiz() {
  const e = $('#oM'), d = bul(sim); if (!d) return; const x = simX(), g = grup(d, x.s), s = secili(x), S = sade(sim); e.hidden = !S; if (!S) return;
  e.innerHTML = bolumler(sim).map(q => { const f = ekF(AYAR, g, q.k), on = !!s[q.k], oz = on && (bOzet(q.k, (bilgi(x).b || {})[q.k], x) || (q.k === 'domain' ? alanOrn(x) : '')); return `<button type="button" data-mo="${q.k}" class="${on ? 'on' : ''}"><b>${q.ad}</b><small>${on ? kacis(oz) : !ucretli(AYAR, g, q.k) ? 'Ücretsiz' : f ? '+' + para(f) : 'Ücretli'}</small></button>`; }).join('');
}
function formlar() {
  const d = bul(sim); if (!d) return; const A = DVK.alanlar(d), v = DVK.doluMu(d, KISI), x = simX();
  const E = { a: ['Gelin', 'Lara', 24], b: ['Damat', 'Hazar', 24], isim: [d.c === 'baby' ? 'Bebeğin adı' : 'İsim', (ORNEK[d.u] || ['Lara'])[0], 24], yas: ['Yaş', '3', 3], tarih: ['Tarih', '', 10], saat: ['Saat', '', 5], yer: ['Mekân, şehir', 'Sait Halim Paşa Yalısı, İstanbul', 60] };
  const h = `<h3>Kendi ${A.includes('a') ? 'isimlerinizle' : A.includes('isim') ? 'isminizle' : 'bilgilerinizle'} görün</h3><div class="ksy">${A.map(k => `<label class="al1 k-${k}"><span>${E[k][0]}</span><input name="${k}" value="${kacis(KISI[k] || '')}" placeholder="${E[k][1]}" maxlength="${E[k][2]}" ${k === 'tarih' ? 'type="date"' : k === 'saat' ? 'type="time"' : k === 'yas' ? 'inputmode="numeric"' : ''}></label>`).join('')}</div><div class="bt"><button class="btn c">Davetiyede göster</button>${v ? '<button type="button" class="btn lc" data-kst>Örneğe dön</button>' : ''}</div>${sade(sim) ? (v && ![34, 35, 36, 37].includes(+sim) ? '<p class="nt">Mühür ve fiyonktaki harfler siparişinizde sizinkiyle değişir.</p>' : '') : '<p class="nt">Mühürdeki harfler, kapak süsleri ve alt sayfalardaki örnek bilgiler siparişinizde sizinkiyle değişir.</p>'}`;
  $('#oF').innerHTML = h; $('#kF').innerHTML = h; $('#oNM').textContent = sade(sim) ? 'Kişiselleştir' : v ? 'İsmi değiştir' : 'İsminizi yazın';
  for (const q of ['#oX', '#kX']) { const e = $(q); e.hidden = !sade(sim); e.dataset.x = kod(x.u, x.s); e.innerHTML = sade(sim) ? '<h3 class="skb">İsterseniz ekleyin</h3>' + bolumler(sim).map(b => bKart(b, x)).join('') : ''; }
  mCiz();
}
const ksAc = a => { const k = $('#ks'); if (a === k.classList.contains('on')) return; k.classList.toggle('on', a); k.setAttribute('aria-hidden', !a); if (a) $('#kS').scrollTop = 0; else if (document.activeElement && k.contains(document.activeElement)) document.activeElement.blur(); };
function kisiYaz(f) { for (const i of f.querySelectorAll('input')) KISI[i.name] = i.value.trim(); KISI = { ...KISI, ...DVK.temiz(KISI) }; yaz(localStorage, 'dv_kisi', KISI); const x = simX(); Object.assign(bilgi(x), onYaz(x)); bKaydet(); }
function kisiSil() { KISI = {}; yaz(localStorage, 'dv_kisi', KISI); }
['#oF', '#kF'].forEach(q => { $(q).addEventListener('submit', e => { e.preventDefault(); kisiYaz(e.target); ksAc(false); formlar(); oynat(); });
  $(q).addEventListener('click', e => { if (e.target.closest('[data-kst]')) { kisiSil(); ksAc(false); formlar(); oynat(); } }); });
$('#oNM').onclick = () => ksAc(true); $('#oM').addEventListener('click', e => { const b = e.target.closest('[data-mo]'); if (!b) return; ksAc(true); const s = $('#kS'), c = s.querySelector(`[data-bk="${b.dataset.mo}"]`); if (c) s.scrollTop += c.getBoundingClientRect().top - s.getBoundingClientRect().top - 18; }); $('[data-kk]').onclick = () => ksAc(false);
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'dv-bas' && acik) { if (acik.id === 'on') oynat(); else if (byU) byOynat(); } });

/* ---------- sepet ---------- */
let SEP = oku(localStorage, 'dv_sepet', []); SEP = (Array.isArray(SEP) ? SEP : []).filter(x => x && bul(x.u)).map(x => { const d = bul(x.u); return { u: d.u, s: d.c === 'std' && (x.s || !d.c2) ? 1 : 0 }; }).filter((x, i, a) => a.findIndex(y => y.u === x.u && y.s === x.s) === i).slice(0, 10);
let BIL = oku(sessionStorage, 'dv_bilgi', null) || {}, adim = 1, sr = 0, siparis = null, yol1 = '', bekle = false; BIL.m = BIL.m || {}; BIL.u = BIL.u || {};
{ const S = oku(localStorage, 'dv_sec', {}) || {}; for (const k in S) { const v = BIL.u[k] = BIL.u[k] || {}; v.b = { ...S[k], ...(v.b || {}) }; } for (const k in BIL.u) { const m = (BIL.u[k].b || {}).muzik; if (m && !MUZIK.some(q => q.id === m.id)) delete BIL.u[k].b.muzik; } }
const DG = () => SEP.filter(x => !sade(x.u)); // bölümleri olan (düğün) davetiyeler
/* panelden gelen vitrin ayarı: sıra, etiket, gizleme */
function vitrinKur() {
  try { localStorage.setItem('dv_vitrin', JSON.stringify({ tas: AYAR.tas, sira: AYAR.sira })); } catch (e) {}
  if (!vitrin(AYAR.tas, AYAR.sira)) return; if (suz && !say(suz)) suz = ''; kategoriCiz(); const g = $('#grid'), E = Object.fromEntries($$('.kt1').map(e => [e.dataset.u, e]));
  T.forEach(d => { const e = E[d.u]; e.querySelector('.ets').innerHTML = etiket(d); g.append(e); e.classList.add('in'); }); $$('.kt1').forEach(c => { c.hidden = !T.some(d => d.u === +c.dataset.u) || !!suz && c.dataset.c !== suz && c.dataset.d !== suz; }); olay('dv-vitrin'); olay('dv-duzen');
}
function duyuruKur() {
  const d = AYAR.duyuru, e = $('#duy'), m = d ? (D.en && d.en) || d.tr : ''; html.classList.toggle('dyr', !!m); e.hidden = !m; if (!m) return; const a = d.link; e.innerHTML = a ? `<a href="${kacis(a)}"${/^https/.test(a) ? ' target="_blank" rel="noopener"' : ''}>${kacis(m)}</a>` : `<span>${kacis(m)}</span>`;
}
/* panelden eklenen sorular */
function sssKur() { $$('#qas .qae').forEach(e => e.remove()); (AYAR.sss || []).forEach(q => { const e = document.createElement('details'); e.className = 'qa qae'; e.innerHTML = `<summary>${kacis((D.en && q.se) || q.s)}</summary><p style="white-space:pre-line">${kacis((D.en && q.ce) || q.c)}</p>`; $('#qas').append(e); }); }
/* sayaç: kişi bilgisi tutmadan ziyaret, önizleme, sepete ekleme ve WhatsApp dokunuşu. Panele giren cihaz sayılmaz */
const SY = { o: {}, s: {}, w: 0, z: 0 }; let syVar = false, syPanel = false; try { syPanel = !!localStorage.getItem('dv_panel'); if (!sessionStorage.getItem('dv_z')) { sessionStorage.setItem('dv_z', 1); SY.z = 1; syVar = true; } } catch (e) {}
const syArt = (g, u) => { SY[g][u] = (SY[g][u] || 0) + 1; syVar = true; }, syYolla = () => { if (!syVar || syPanel) return; syVar = false; const b = JSON.stringify({ islem: 'say', ...SY }); SY.o = {}; SY.s = {}; SY.w = SY.z = 0; try { fetch('/api/davessa', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: b }).catch(() => {}); } catch (e) {} };
setTimeout(syYolla, 5000); document.addEventListener('visibilitychange', () => { if (document.hidden) syYolla(); }); addEventListener('dv-wa', () => { SY.w++; syVar = true; });
document.addEventListener('change', e => { if (e.target.id === 'onyG') { BIL.gor = e.target.checked; bKaydet(); } });
function rozet() { const n = $('#sepN'); n.hidden = !SEP.length; n.textContent = SEP.length; $('#sepAc').setAttribute('aria-label', SEP.length ? `Sepet, ${SEP.length} davetiye` : 'Sepet'); isaret(); }
function kaydet() { yaz(localStorage, 'dv_sepet', SEP); rozet(); }
function isaret() { $$('[data-ek]').forEach(b => { const u = +b.dataset.ek, v = varMi(u, gz(u)); b.classList.toggle('v', v); b.textContent = v ? 'Sepette' : 'Sepete ekle'; }); }
function ekle(u, s, sessiz, el) {
  s = s ? 1 : 0; if (varMi(u, s)) { if (!sessiz) spAc(1); return; }
  if (SEP.length >= 10) return toast('Sepete en fazla 10 davetiye eklenebilir');
  SEP.push({ u, s }); syArt('s', u); olay('dv-sepette', u); kaydet(); olay('dv-eklendi', { el, sepete: !sessiz }); if (!sessiz) toast(`${ce(bul(u).n)} ${ce('sepete eklendi')}`);
}
/* seçilen bölümler: kapatılanın yazdıkları saklanır ama siparişe gitmez */
const bilgi = x => BIL.u[kod(x.u, x.s)] = { ...onYaz(x), ...(BIL.u[kod(x.u, x.s)] || {}) };
function secili(x) { const b = bilgi(x).b || {}, o = {}; for (const q of bolumler(x.u)) { const y = b[q.k]; if (!y || !y.on) continue; if (q.k === 'dil') { if ((y.l || []).length) o.dil = y.l; } else o[q.k] = q.k === 'domain' ? { ...y, ad: adDuz(y.ad) } : y; } return o; }
function tutar(x) { return hesap(AYAR, grup(bul(x.u), x.s), secili(x), taban(AYAR, x.u, x.s)); }
const toplam = () => { let t = 0; for (const x of SEP) { const f = tutar(x).toplam; if (!f) return 0; t += f; } return t; };
function yontemler() {
  if (!toplam()) return []; const L = [];
  if (SEP.every(x => { const t = tutar(x), o = (AYAR.ozel || {})[ozelK(x.u, x.s)]; return (o && o.f ? o.k : AYAR.odeme.kart.includes(grup(bul(x.u), x.s))) && t.ek.every(e => AYAR.odeme.kart.includes(e.k + (e.d ? '_d' : ''))); })) L.push(['kart', 'Kredi veya banka kartı', 'Shopify’ın güvenli ödeme sayfasında ödersiniz. Kart bilgileriniz bize ulaşmaz.']);
  if (AYAR.odeme.havale) L.push(['havale', 'Havale / EFT', 'Hesap bilgileri ve sipariş numaranız bir sonraki ekranda çıkar.']);
  return L;
}
function spAc(a) { if (a) adim = a; if (adim !== 5 && !SEP.length) adim = 1; if (adim === 3 && !DG().length) adim = 2; sr = Math.min(sr, Math.max(0, DG().length - 1)); katAc($('#sp'), '#sepet'); ciz(); olay('dv-sepet'); setTimeout(() => $('#sp .sb .kpt').focus({ preventScroll: true }), 60); }
const isimEt = x => ({ dugun: ['Gelin ve damadın isimleri', 'Örn. Lara ve Hazar'], nisan: ['Çiftin isimleri', 'Örn. Lara ve Hazar'], std: ['Gelin ve damadın isimleri', 'Örn. Lara ve Hazar'], kina: ['Gelinin adı', 'Örn. Lara'], dogum: ['İsim ve yaş', 'Örn. Mira, 3 yaşında'], baby: ['Bebeğin veya annenin adı', 'Örn. Bebek Dora'], cinsiyet: ['Anne ve babanın isimleri', 'Örn. Lara ve Hazar'], sunnet: ['Çocuğun adı', 'Örn. Doruk'] }[kat(bul(x.u), x.s)]);
const alan = (ad, et, v, o = {}) => `<label class="al1"><span>${et}${o.ist ? ' <b>(isteğe bağlı)</b>' : ''}</span>${o.uzun ? `<textarea name="${ad}" maxlength="${o.max || 1000}" placeholder="${o.ph || ''}">${kacis(v)}</textarea>` : `<input name="${ad}" type="${o.tip || 'text'}" value="${kacis(v)}" placeholder="${o.ph || ''}" maxlength="${o.max || 120}" ${o.ek || ''}>`}<em>${o.h || 'Bu alanı doldurun.'}</em></label>`;
/* önizlemede yazılan bilgiler forma hazır gelir */
function onYaz(x) { const c = kat(bul(x.u), x.s), k = DVK.temiz(KISI), o = {}; if (['dugun', 'nisan', 'std'].includes(c)) { if (k.a && k.b) o.isim = `${k.a} ${D.en ? 'and' : 've'} ${k.b}`; } else if (c === 'kina') { if (k.a) o.isim = k.a; } else if (k.isim) o.isim = c === 'dogum' && k.yas ? `${k.isim}, ${k.yas}${D.en ? '' : ' yaşında'}` : k.isim; if (k.tarih) o.tarih = k.tarih; if (k.saat) o.saat = k.saat; if (k.yer) o.mekan = k.yer; return o; }
const minik = x => `<img src="${R}${x.u}a.webp" alt="">`;
const urAd = x => ce(bul(x.u).n) + (x.s ? ', Save the Date' : '');
/* seçilen ek hizmetin sağında ücreti yazar */
const ucr = e => e.f ? '+' + para(e.f * e.n) : 'Ücretli';
const ekSat = x => { const s = secili(x), g = grup(bul(x.u), x.s), t = tutar(x); return bolumler(x.u).filter(q => ['muzik', 'domain', 'dil'].includes(q.k) && s[q.k]).map(q => { const e = t.ek.find(y => y.k === q.k), n = bOzet(q.k, (bilgi(x).b || {})[q.k], x) || (q.k === 'domain' ? ce('Adresi birlikte seçeriz') : ''); return `<div class="ez"><span><i>${q.ad}</i>${n ? `<small>${kacis(n)}</small>` : ''}</span><b>${e ? ucr(e) : 'Ücretsiz'}</b></div>`; }).join(''); };

function ciz() {
  const gv = $('#gv'), sa = $('#sa'), son = adim === 5, dg = DG(), bl = dg.length > 0; $('#adm').hidden = son || !SEP.length;
  $$('#adm li').forEach(l => { const n = +l.dataset.a; l.hidden = n === 3 && !bl; l.classList.toggle('on', n <= adim); }); $('#adm').style.gridTemplateColumns = `repeat(${bl ? 4 : 3},1fr)`;
  $('#to').classList.remove('on'); $('#spB').textContent = son ? 'Siparişiniz alındı' : adim === 1 ? 'Sepet' : 'Davetiyeniz'; sa.hidden = son || !SEP.length; $('#gr').hidden = adim === 1; $('#sp').classList.toggle('gen', adim === 3); $('#sp').classList.toggle('bit', son); if (adim !== 3) byKapat();
  tutarYaz(); $('#dv').disabled = bekle; $('#saN').textContent = '';
  const sona = () => toplam() ? 'Ödemeye geç' : 'Özete geç';
  if (adim === 1) {
    ackB = ''; $('#dv').textContent = 'Bilgilere geç'; $('#dv').disabled = bekle || !!AYAR.kapali; $('#saN').textContent = toplam() ? 'Fiyatlara vergiler dahildir. Kargo yoktur, davetiye link olarak gelir.' : '';
    gv.innerHTML = (AYAR.kapali && SEP.length ? `<p class="bilgi" style="margin-bottom:14px">${kacis(AYAR.kapali.m) || 'Şu an yeni sipariş alamıyoruz. Sepetiniz burada kalır.'}</p>` : '') + (SEP.length ? SEP.map((x, i) => { const d = bul(x.u), f = taban(AYAR, x.u, x.s), S = sade(x.u), e = S ? '' : ekSat(x); return `<div class="ur"><div class="rs">${minik(x)}</div><div><h3>${d.n}</h3><small>${katAd(kat(d, x.s))}</small></div><button class="cik" data-cik="${i}" aria-label="${d.n} ürününü çıkar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="d"><p>${d.t}</p>${f ? `<b>${para(f)}</b>` : ''}</div>${e ? `<div class="eks2">${e}</div>` : ''}${S ? `<div class="urx"><h4>İsterseniz ekleyin</h4><div class="sck" data-x="${kod(x.u, x.s)}">${bolumler(x.u).map(q => bKart(q, x, 1)).join('')}</div></div>` : ''}</div>`; }).join('')
      : '<div class="bs"><img src="img/bird_full.webp" alt=""><h3>Sepetiniz boş</h3><p>Beğendiğiniz tasarımı ekleyin, burada görünsün.</p><button class="btn w" data-sk2>Tasarımlara bak</button></div>');
  } else if (adim === 2) {
    const m = BIL.m; $('#dv').textContent = bl ? 'Bölümlere geç' : sona();
    gv.innerHTML = '<form class="frm" id="frm" novalidate>' +
      SEP.map(x => { const v = bilgi(x), [e, p] = isimEt(x), n = 'u.' + kod(x.u, x.s) + '.'; return `<h3>${urAd(x)}</h3>${alan(n + 'isim', e, v.isim, { ph: p, ek: 'required', h: 'Davetiyede yazacak ismi girin.' })}<div class="y">${alan(n + 'tarih', 'Tarih', v.tarih, { tip: 'date', ist: 1 })}${alan(n + 'saat', 'Saat', v.saat, { tip: 'time', ist: 1 })}</div>${alan(n + 'mekan', 'Mekân', v.mekan, { ist: 1, ph: 'Mekân adı ve şehir', max: 200 })}${sade(x.u) ? `${alan(n + 'not', 'Eklemek istedikleriniz', v.not, { ist: 1, uzun: 1, ph: 'Renk, metin veya başka bir isteğiniz' })}` : ''}`; }).join('') +
      `<h3>Size nasıl ulaşalım?</h3>${alan('m.ad', 'Ad soyad', m.ad, { ek: 'autocomplete="name" required', max: 80, h: 'Adınızı ve soyadınızı yazın.' })}<div class="y">${alan('m.tel', 'Telefon', m.tel, { tip: 'tel', ek: 'autocomplete="tel" inputmode="tel" required', ph: '05xx xxx xx xx', max: 24, h: 'Telefonunuzu eksiksiz yazın.' })}${alan('m.mail', 'E-posta', m.mail, { tip: 'email', ek: 'autocomplete="email" inputmode="email" required', h: 'Geçerli bir e-posta yazın.' })}</div>${alan('m.wa', 'WhatsApp numaranız', m.wa, { ist: 1, tip: 'tel', ek: 'inputmode="tel"', ph: 'Telefonunuzdan farklıysa yazın', max: 24 })}</form>`;
  } else if (adim === 3) {
    $('#dv').textContent = sr < dg.length - 1 ? 'Sıradaki davetiye' : sona(); bolumCiz(); byAc();
  } else if (adim === 4) {
    const Y = yontemler(); if (!Y.some(y => y[0] === yol1)) yol1 = Y.length ? Y[0][0] : '';
    $('#dv').textContent = bekle ? 'Gönderiliyor…' : yol1 === 'kart' ? 'Siparişi onayla ve öde' : 'Siparişi onayla';
    $('#saN').textContent = Y.length ? 'Siparişi onayladığınızda ödeme yükümlülüğü altına girersiniz.' : 'Şu an ödeme alınmaz.';
    gv.innerHTML = SEP.map(x => { const v = bilgi(x), t = tutar(x), s = secili(x), S = sade(x.u), i = S ? -1 : dg.indexOf(x), L = S ? [] : bolumler(x.u).filter(q => s[q.k] && !['muzik', 'dil', 'domain'].includes(q.k)).map(q => ce(q.ad));
        return `<div class="oz"><div><span>${urAd(x)}<small>${kacis([v.isim, v.tarih && tarihYaz(v.tarih), v.saat, v.mekan].filter(Boolean).join(' · '))}</small></span>${t.taban ? `<b>${para(t.taban)}</b>` : ''}</div>${ekSat(x)}${S ? `${v.not ? `<div><span><small class="nt2">${kacis(v.not)}</small></span></div>` : ''}<div><button class="kop" data-sz>Ekleri değiştir</button><button class="kop" data-dz>Düzenle</button></div>` : `<div><span><small>${L.length ? `<i>Bölümler</i>: ${L.join(', ')}` : 'Bölüm seçilmedi'}</small>${v.not ? `<small class="nt2">${kacis(v.not)}</small>` : ''}</span><button class="kop" data-bz="${i}">Düzenle</button></div>`}</div>`; }).join('') +
      `<div class="oz"><div><span>${kacis(BIL.m.ad)}<small>${kacis([BIL.m.tel, BIL.m.mail].join(' · '))}</small>${BIL.m.wa ? `<small>WhatsApp ${kacis(BIL.m.wa)}</small>` : ''}</span><button class="kop" data-dz>Düzenle</button></div></div><div class="frm"><h3>Ödeme</h3>` +
      (Y.length ? `<fieldset class="od">${Y.map(y => `<label><input type="radio" name="od" value="${y[0]}" ${y[0] === yol1 ? 'checked' : ''}><b>${y[1]}</b><small>${y[2]}</small></label>`).join('')}</fieldset>` : `<p class="bilgi">${toplam() ? 'Siparişiniz bize ulaşınca ödeme bilgisini size iletiriz. Siz onaylamadan hazırlığa başlamayız.' : 'Siparişiniz bize ulaşınca fiyatı ve ödeme bilgisini size iletiriz. Siz onaylamadan hazırlığa başlamayız.'}</p>`) +
      `</div><label class="ony"><input type="checkbox" id="ony"><span>${D.en ? 'I have read and accept the <a href="yasal/#on-bilgi" target="_blank">pre-contract information</a> and the <a href="yasal/#sozlesme" target="_blank">distance sales agreement</a>. My data is processed as described in the <a href="yasal/#kvkk" target="_blank">privacy notice</a>.' : '<a href="yasal/#on-bilgi" target="_blank">Ön bilgilendirme formunu</a> ve <a href="yasal/#sozlesme" target="_blank">mesafeli satış sözleşmesini</a> okudum, kabul ediyorum. Verilerim <a href="yasal/#kvkk" target="_blank">KVKK metninde</a> anlatıldığı gibi işlenir.'}</span></label><label class="ony"><input type="checkbox" id="onyG" ${BIL.gor ? 'checked' : ''}><span>Siparişimi sitedeki bildirimlerde ilk adım ve soyadımın baş harfiyle gösterebilirsiniz (örneğin “Lara H. satın aldı”). İsteğe bağlı.</span></label><div id="ht"></div>`;
  } else {
    const s = siparis, ad = (BIL.m.ad || '').split(' ')[0];
    gv.innerHTML = `<div class="tm"><img src="img/bird_full.webp" alt=""><h3>${ce('Teşekkürler')}${ad ? ' ' + kacis(ad) : ''}</h3><p>${s.odeme === 'kart' ? 'Siparişiniz kaydedildi. Ödeme sayfası açılmadıysa aşağıdaki düğmeye dokunun.' : s.odeme === 'havale' ? 'Aşağıdaki hesaba ödemenizi yapın, açıklamaya sipariş numaranızı yazın.' : s.toplam ? 'Siparişiniz bize ulaştı. Ödeme bilgisi için sizinle iletişime geçeceğiz.' : 'Siparişiniz bize ulaştı. Fiyat ve ödeme bilgisi için sizinle iletişime geçeceğiz.'}</p>
     <div class="no"><span>${s.no}</span><button class="kop" data-kop="${s.no}">Kopyala</button></div>` +
     (s.havale ? `<div class="hv">${[['Tutar', para(s.toplam)], ['Alıcı', s.havale.ad], s.havale.banka && ['Banka', s.havale.banka], ['IBAN', s.havale.iban, 1], ['Açıklama', s.no, 1]].filter(Boolean).map(h => `<div><span><small>${h[0]}</small><b>${kacis(h[1])}</b></span>${h[2] ? `<button class="kop" data-kop="${kacis(h[1])}">Kopyala</button>` : ''}</div>`).join('')}</div>` : '') +
     (s.lcv ? '<p class="bilgi" style="text-align:left;margin-top:20px">Misafir listenizin linkini ve şifresini, ödemeniz ulaştıktan sonra size göndeririz.</p>' : '') +
     `<div class="bt">${s.url ? `<a class="btn w" href="${kacis(s.url)}">Ödeme sayfasına geç</a>` : ''}${AYAR.wa ? `<a class="btn ${s.url ? 'l' : 'w'}" target="_blank" rel="noopener" href="${waLink(ce(`Merhaba, ${s.no} numaralı siparişi verdim.`))}">WhatsApp’tan yazın</a>` : ''}<a class="btn l" href="siparis/#${s.no}">Siparişi takip et</a></div></div>`;
    olay('dv-siparis');
  }
  gv.scrollTop = 0;
}
function tutarYaz() { const tp = toplam(); $('#tp').textContent = tp ? para(tp) : 'Sipariş sonrası iletilir'; $('#tp').classList.toggle('k', !tp); $('#adm li[data-a="4"]').textContent = tp ? 'Ödeme' : 'Onay'; }

/* ---------- seçenekler: istenen açılır, istenmeyen kapatılır. Düğünde bölümler, diğerlerinde müzik, domain ve ek dil ---------- */
const PROG = [['18:00', 'Karşılama'], ['19:00', 'Nikâh'], ['20:00', 'Yemek'], ['21:30', 'İlk dans']], GIY = ['Black tie', 'Resmî kıyafet', 'Kokteyl', 'Şık ve rahat'];
const YEMEK = [['Başlangıç', 'Zeytinyağlı yaprak sarma, haydari ve muhammara'], ['Ara sıcak', 'Peynirli su böreği'], ['Ana yemek', 'İç pilav eşliğinde kuzu tandır'], ['Tatlı', 'Kaymaklı fıstık baklavası']];
const DIL = ['İngilizce', 'Almanca', 'Fransızca', 'İtalyanca', 'Rusça', 'Arapça'];
const aktif = () => DG()[sr], bv = (x, k) => { const v = bilgi(x); v.b = v.b || {}; return v.b[k] = v.b[k] || {}; };
function bKaydet() { yaz(sessionStorage, 'dv_bilgi', BIL); const S = {}; for (const k in BIL.u) { const b = BIL.u[k].b || {}, o = {}; for (const q of ['muzik', 'domain', 'dil']) if (b[q]) o[q] = b[q]; if (Object.keys(o).length) S[k] = o; } yaz(localStorage, 'dv_sec', S); tutarYaz(); }
let ackB = '';
/* ilk girişte temel bölümler açık gelir; ücretli olan kendiliğinden açılmaz */
function bIlk(x) { const v = bilgi(x); if (v.ilk) return; v.ilk = 1; for (const k of ['acilis', 'sayac', 'harita']) if (!ucretli(AYAR, 'dugun', k)) bv(x, k).on = 1; bKaydet(); }
const ong = (x, k) => { const d = bv(x, k); if (k === 'muzik' && !d.id) { d.id = parca(x.u); d.ad = (MUZIK.find(m => m.id === d.id) || {}).ad; delete d.link; } if (k === 'program' && !d.l) d.l = PROG.map(([s, m]) => ({ s, m: ce(m) })); if (k === 'menu' && !d.l) d.l = YEMEK.map(([s]) => ({ s: ce(s), m: '' })); if (k === 'lcv') { if (d.kisi === undefined) d.kisi = true; const t = bilgi(x).tarih; if (d.son === undefined) { d.son = ''; if (t) { const q = new Date(t + 'T12:00:00'); q.setDate(q.getDate() - 14); if (q > new Date()) d.son = q.toISOString().slice(0, 10); } } } return d; };
const rozetF = (g, k) => { if (!ucretli(AYAR, g, k)) return '<i class="uz">Ücretsiz</i>'; const f = ekF(AYAR, g, k); return f ? `<i class="uz p">+${para(f)}${k === 'dil' ? ` / ${ce('dil')}` : ''}</i>` : '<i class="uz p">Ücretli</i>'; };
const ba = (ad, et, v, o) => alan('b.' + ad, et, v, o);
const harfle = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => 'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).normalize('NFD').replace(/[^a-z0-9]/g, '');
/* yazılan adresin internette görüneceği hâli */
const adDuz = s => { let a = String(s || '').trim().toLocaleLowerCase('tr-TR').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '').split('.').map(q => q.split('-').map(harfle).filter(Boolean).join('-')).filter(Boolean).join('.'); return a && !/\.[a-z]{2,}$/.test(a) ? a + '.com' : a; };
addEventListener('input', e => { const i = e.target; if (!/domain\.ad$/.test(i.name || '')) return; const k = i.closest('[data-bk]') || document, b = k.querySelector('[data-adb]'); if (b) b.textContent = adDuz(i.value) || b.dataset.adb; });
/* alan adı önerisi: kutlamaya ve yazılan isme göre. Lara ve Hazar, Doruk’un sünneti, Mina 1 yaşında, kız mı erkek mi */
const alanOrn = x => {
  const d = bul(x.u), c = kat(d, x.s), t = String(bilgi(x).isim || ''), p = t.split(/,|\s+(?:ve|and|&|\+)\s+/i).map(q => q.trim()).filter(Boolean), [oi, oy] = ORNEK[x.u] || ['Lara', ''], ilk = (q, y) => (/\p{L}+/u.exec(String(q || '').replace(/^(bebek|baby)\s+/i, '')) || [y])[0], ad = ilk(p[0], oi), yas = t ? (/(\d{1,3})/.exec(t) || [])[1] || '' : oy, h = harfle, en = D.en;
  if (['dugun', 'std', 'nisan'].includes(c)) { const i = p.length > 1; return `${h(i ? ilk(p[0], 'Lara') : 'Lara')}${en ? 'and' : 've'}${h(i ? ilk(p[1], 'Hazar') : 'Hazar')}.com`; } // yalnızca ön adlar; tek isim yazıldıysa örnek değişmez
  if (c === 'sunnet') return en ? `${h(ad)}scelebration.com` : `${h(ad + DVK.in_(ad))}sunneti.com`;
  if (c === 'kina') return en ? `${h(ad)}shennanight.com` : `${h(ad + DVK.in_(ad))}kinasi.com`;
  if (c === 'cinsiyet') return en ? 'boyorgirl.com' : 'kizmierkekmi.com';
  if (c === 'baby') return en ? `welcomebaby${h(ad)}.com` : `hosgeldin${h(ad)}.com`;
  return yas ? (en ? `${h(ad)}turns${yas}.com` : `${h(ad)}${yas}yasinda.com`) : en ? `${h(ad)}sbirthday.com` : `${h(ad + DVK.in_(ad))}dogumgunu.com`;
};
const DMN = `<dl class="adl"><div><dt>Adresi siz seçersiniz</dt><dd>Türkçe harf ve boşluk kullanılmaz; ç yerine c, ş yerine s yazılır. Boş olup olmadığına biz bakarız, doluysa yakın seçenekler göndeririz.</dd></div><div><dt>Kurulumu biz yaparız</dt><dd>Adresi alır, davetiyenize bağlarız. Sizin bir şey yapmanız gerekmez.</dd></div><div><dt>Bir yıl açık kalır</dt><dd>Alınan adres sonradan değiştirilemez, bu yüzden yazımını önce size onaylatırız.</dd></div></dl><p class="acl">Domain zorunlu değildir. Almazsanız davetiyeniz aynı şekilde çalışır, size The Davéssa linkiyle gelir.</p>`;
/* parçanın çalacak bölümü: d.bas = "0:32-1:18", yazılmamışsa parçanın tamamı */
const ARA = 15, sn = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, araOku = (m, d) => { const q = /^(\d+):(\d\d)-(\d+):(\d\d)$/.exec((d || {}).bas || ''), b = q ? +q[1] * 60 + +q[2] : 0, s = q ? +q[3] * 60 + +q[4] : m.s; return s <= m.s && s - b >= ARA ? [b, s] : [0, m.s]; };
const araYaz = (m, [b, s]) => b || s < m.s ? `${sn(b)} – ${sn(s)}` : 'Parçanın tamamı', cub = (m, [b, s]) => i => (i + .5) / 60 * m.s >= b && (i + .5) / 60 * m.s <= s;
const araHtml = (m, d) => { const a = araOku(m, d), ic = cub(m, a), r = (k, v, ad) => `<input type="range" data-ar="${k}" min="0" max="${m.s}" step="1" value="${v}" aria-label="${ad}" aria-valuetext="${sn(v)}">`;
  return `<div class="ara" data-ara="${m.id}"><div class="arb"><b>Çalacak bölüm</b><span>${araYaz(m, a)}</span></div><div class="ard"><div class="arv" aria-hidden="true">${[...m.d].map((h, i) => `<u class="${ic(i) ? 'on' : ''}" style="height:${h * 10 + 8}%"></u>`).join('')}</div>${r('b', a[0], 'Başladığı yer')}${r('s', a[1], 'Bittiği yer')}<em></em></div><div class="arz"><small>Uçları kaydırın, davetiyenizde yalnızca bu bölüm çalsın.</small><button type="button" data-ar0 ${a[0] || a[1] < m.s ? '' : 'hidden'}>Tamamı</button></div></div>`; };
function bAlan(k, d, x) {
  if (k === 'muzik') { const S = d.id || parca(x.u), g = mgrup(x.u), sat = m => `<div class="${S === m.id ? 'on' : ''}"><button type="button" class="cal ${sesId === m.id ? 'on' : ''}" data-cal="${m.id}" aria-label="${m.ad} parçasını dinle"><svg class="a" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="b" viewBox="0 0 24 24"><path d="M7 5.5h3.4v13H7zM13.6 5.5H17v13h-3.4z"/></svg></button><button type="button" class="sec" role="radio" aria-checked="${S === m.id}" data-muz="${m.id}"><b>${m.ad}</b><small>${m.k}</small></button><i></i></div>${S === m.id ? araHtml(m, d) : ''}`, kutu = (l, ad) => `<div class="mzl" role="radiogroup" aria-label="${ad}">${l.map(sat).join('')}</div>`, gen = MUZIK.filter(m => !m.g);
    return g ? `<div class="mzb">${MGR[g]}</div>${kutu(MUZIK.filter(m => m.g === g), MGR[g])}<details class="ned mzd" ${gen.some(m => m.id === S) ? 'open' : ''}><summary>Diğer parçalarımız</summary>${kutu(gen, 'Diğer parçalarımız')}</details>` : `<div class="mzb">Parçalarımız</div>${kutu(gen, 'Parçalarımız')}`; }
  if (k === 'domain') return `${ba('domain.ad', 'İstediğiniz adres', d.ad, { ist: 1, max: 80, ph: alanOrn(x), ek: 'autocapitalize="none" autocomplete="off" spellcheck="false" inputmode="url"' })}<div class="adb"><div aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="10.5" width="12" height="9" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg><span data-adb="${alanOrn(x)}">${adDuz(d.ad) || alanOrn(x)}</span></div><small>Misafiriniz bu adresi görür</small></div>${DMN}`;
  if (k === 'dil') { const L = d.l || [], b = L.find(y => !DIL.includes(y)) || ''; return `<div class="chp">${DIL.map(y => `<button type="button" class="cp ${L.includes(y) ? 'on' : ''}" aria-pressed="${L.includes(y)}" data-dil="${y}">${y}</button>`).join('')}</div>${ba('dil.b', 'Başka bir dil', b, { ist: 1, max: 24, ph: 'Örn. İspanyolca' })}`; }
  if (k === 'hikaye') return ba('hikaye.m', 'Hikâyenizi anlatın', d.m, { uzun: 1, max: 1500, ph: 'Nasıl tanıştınız, evlenmeye nasıl karar verdiniz?' }) + '<p class="acl">Kısa notlar da yeterli, metni davetiyenize göre düzenleriz.</p>';
  if (k === 'dress') return `<div class="chp">${GIY.map(y => `<button type="button" class="cp ${d.s === y ? 'on' : ''}" aria-pressed="${d.s === y}" data-giy="${y}">${y}</button>`).join('')}</div>${ba('dress.n', 'Kıyafet notunuz', d.n, { ist: 1, max: 300, ph: 'Örn. Beyaz giyilmemesini rica ederiz' })}`;
  if (k === 'lcv') return `${ba('lcv.son', 'Son yanıt tarihi', d.son, { tip: 'date', ist: 1 })}<label class="tik"><input type="checkbox" name="b.lcv.kisi" ${d.kisi !== false ? 'checked' : ''}><span>Kaç kişi geleceklerini de sor</span></label><p class="acl">Ödemenizden sonra size özel bir link ve şifre gelir. Gelecek, gelmeyecek ve yanıt vermeyen misafirlerinizi orada görürsünüz.</p>`;
  if (k === 'harita') return ba('harita.adres', 'Nikâh ve yemek yerinin adresi', d.adres, { ist: 1, uzun: 1, max: 300, ph: bilgi(x).mekan ? kacis(bilgi(x).mekan) : 'Açık adres veya Google Haritalar linki' });
  if (k === 'menu') return `${(d.l || []).map((q, i) => ba(`menu.l.${i}.m`, YEMEK[i][0], q.m, { ist: 1, max: 160, ph: YEMEK[i][1] })).join('')}<p class="acl">Menünüz henüz belli değilse boş bırakın, sonra alırız.</p>`;
  if (k === 'sarki') return `${ba('sarki.y', 'Kutucuğun üstünde yazsın', d.y, { ist: 1, max: 160, ph: 'Sizi dans pistine çağıran şarkıyı bizimle paylaşır mısınız?' })}<p class="acl">Misafiriniz şarkının adını yazıp “Listeye ekle”ye dokunur. Öneriler, katılım yanıtıyla birlikte misafir listenize gelir; bu yüzden LCV formuyla beraber açılır.</p>`;
  if (k === 'sayac') return ba('sayac.y', 'Sayacın üstünde yazsın', d.y, { ist: 1, ph: 'Düğüne kalan' });
  if (k === 'program') return `<div class="stl">${(d.l || []).map((q, i) => `<div><input type="time" name="b.program.l.${i}.s" value="${kacis(q.s)}" aria-label="Saat"><input name="b.program.l.${i}.m" value="${kacis(q.m)}" maxlength="80" placeholder="Ne olacak?" aria-label="Program satırı"><button type="button" class="cik" data-stc="${i}" aria-label="Satırı sil"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`).join('')}</div>${(d.l || []).length < 12 ? '<button type="button" class="kop" data-ste>Satır ekle</button>' : ''}`;
  if (k === 'iban') return `<div class="y">${ba('iban.ad', 'Hesap sahibi', d.ad, { h: 'Hesap sahibinin adını yazın.' })}${ba('iban.banka', 'Banka', d.banka, { ist: 1 })}</div>${ba('iban.iban', 'IBAN', d.iban, { ph: 'TR', max: 34, ek: 'autocomplete="off"', h: 'IBAN hatalı görünüyor, kontrol edin.' })}<p class="acl">Şimdi yazmak istemezseniz boş bırakın, siparişten sonra alırız.</p>`;
  return '';
}
function bOzet(k, d, x) {
  d = d || {}; if (k === 'dil') return (d.l || []).map(ce).join(', '); if (k === 'muzik') { const m = MUZIK.find(q => q.id === (d.id || parca(x.u))); if (!m) return ''; const a = araOku(m, d); return ce(m.ad) + (a[0] || a[1] < m.s ? ` · ${sn(a[0])} – ${sn(a[1])}` : ''); } if (k === 'domain') return adDuz(d.ad);
  if (k === 'lcv') return d.son ? `${ce('Son yanıt')} ${tarihYaz(d.son)}` : ''; if (k === 'program') return (d.l || []).filter(q => q.m).map(q => (q.s ? q.s + ' ' : '') + q.m).join(', ');
  if (k === 'menu') return (d.l || []).map(q => (q.m || '').trim()).filter(Boolean).join(', '); if (k === 'hikaye') return d.m || ''; if (k === 'dress') return [d.s && ce(d.s), d.n].filter(Boolean).join(', '); if (k === 'iban') return d.iban || ''; if (k === 'harita') return d.adres || bilgi(x).mekan || ''; return d.y || '';
}
const SOR = { muzik: ['Müzik ister misiniz?', 'Önizlemede duyduğunuz gibi, davetiyeniz açılırken seçtiğiniz parça çalar.'], domain: ['Özel domain ister misiniz?'], dil: ['Ek dil ister misiniz?', 'Yabancı misafirleriniz davetiyeyi kendi dilinde de okur.'] };
function bKart(q, x, z) { // z: sepetin içinde. Seçilen kutu orada kapalı durur, seçimi özetler
  const g = grup(bul(x.u), x.s), d = (bilgi(x).b || {})[q.k] || {}, S = sade(x.u), on = !!d.on, form = q.k !== 'acilis', Z = S && !!z, ac = on && form && (S && !Z || ackB === kod(x.u, x.s) + q.k), oz = bOzet(q.k, d, x) || (Z && q.k === 'domain' ? 'Adresi birlikte seçeriz' : ''), [ad, a0] = S && !(Z && on) ? SOR[q.k] : [q.ad, S ? SOR[q.k][1] : q.a], a = q.k === 'domain' ? `Davetiyenizin internetteki kendi adresi. Misafirinize uzun bir link yerine ${alanOrn(x)} gönderirsiniz; akılda kalır, adınızla açılır.` : a0,
    ned = S && !on && q.k === 'domain' ? `<div class="dmn">${Z ? '' : `<div class="adb"><div aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="10.5" width="12" height="9" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg><span data-adb="${alanOrn(x)}">${adDuz(d.ad) || alanOrn(x)}</span></div><small>Misafiriniz bu adresi görür</small></div>`}<details class="ned"><summary>Domain nedir, nasıl çalışır?</summary>${DMN}</details></div>` : '', uc = Z && on && !ac && q.k === 'dil' && ekF(AYAR, g, 'dil') && (d.l || []).length ? `<i class="uz p">+${para(ekF(AYAR, g, 'dil') * d.l.length)}</i>` : rozetF(g, q.k);
  return `<div class="bk ${on ? 'on' : ''} ${ac ? 'ac' : ''}" data-bk="${q.k}"><div class="bh"><span class="im">${q.i}</span><div><h4>${ad}${uc}</h4><p>${on && oz && !ac && (!S || Z) ? kacis(oz) : a}</p></div><button type="button" class="sv" role="switch" aria-checked="${on}" aria-label="${ad}" data-bs></button></div>${ac ? `<div class="bf">${bAlan(q.k, d, x)}${S && !Z ? '' : '<button type="button" class="kop" data-bd>Tamam</button>'}</div>` : on && form ? '<button type="button" class="kop dz" data-bd>Düzenle</button>' : ned}</div>`;
}
function bolumCiz() {
  const x = aktif(), n = DG().length; bIlk(x); const v = bilgi(x), id = kod(x.u, x.s);
  $('#gv').innerHTML = `<div class="blm">${n > 1 ? `<p class="kacinci">${sr + 1} / ${n}</p>` : ''}<h3>${urAd(x)}</h3><p class="lead">İstediğiniz bölümleri açın, istemediklerinizi kapatın. Yazdıklarınızı davetiyenize biz yerleştiririz.</p><button type="button" class="btn l onz" data-by="a">Önizlemeyi gör</button>
   <div class="sck" data-x="${id}">${bolumler(x.u).map(q => bKart(q, x)).join('')}</div><div class="frm">${alan('u.' + id + '.not', 'Eklemek istedikleriniz', v.not, { ist: 1, uzun: 1, ph: 'Renk, metin veya başka bir isteğiniz' })}</div></div>`;
}
function bYenile(x, k, odak) {
  const id = kod(x.u, x.s), L = bolumler(x.u), sp = acik && acik.id === 'sp', gv = $('#gv'), st = gv.scrollTop;
  $$(`[data-x="${id}"]`).forEach(e => e.querySelectorAll('[data-bk]').forEach(c => { const q = L.find(y => y.k === c.dataset.bk), t = document.createElement('div'); t.innerHTML = bKart(q, x, gv.contains(c)); const n0 = c.querySelector('.ned'), n1 = t.querySelector('.ned'); if (n0 && n1 && n0.open) n1.open = true; if (q.k === k || c.outerHTML !== t.innerHTML) c.replaceWith(t.firstChild); }));
  bKaydet(); if (!sp) { oDugme(); mCiz(); } gv.scrollTop = st; if (sp && !sade(x.u)) atla(k, x);
  if (odak) { const kap = sp ? gv : $('#ks').classList.contains('on') ? $('#kS') : $('.byn'), c = kap.querySelector(`[data-x="${id}"] [data-bk="${k}"]`); if (!c) return; const i = c.querySelector('.bf :is(input,textarea)'); if (i && matchMedia('(hover:hover)').matches) i.focus({ preventScroll: true });
    const a = c.getBoundingClientRect(), b = kap.getBoundingClientRect(), alt = b.bottom - (sp ? 10 : 96); if (a.bottom > alt) kap.scrollTo({ top: kap.scrollTop + Math.min(a.bottom - alt + 14, a.top - b.top - 14), behavior: 'smooth' }); }
}
function ibanOk(s) { s = String(s || '').replace(/\s/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s) || (s.startsWith('TR') && s.length !== 26)) return false; let r = 0; for (const c of s.slice(4) + s.slice(0, 4)) for (const d of parseInt(c, 36).toString()) r = (r * 10 + +d) % 97; return r === 1; }
/* bir sonraki adıma geçmeden: açık ama eksik bırakılanlar */
function bEksik(x) {
  const b = bilgi(x).b || {}, var_ = k => bolumler(x.u).some(q => q.k === k) && b[k] && b[k].on, git = (k, m) => { ackB = kod(x.u, x.s) + k; bYenile(x, k, 1); toast(m); return true; };
  if (var_('dil') && !(b.dil.l || []).length) return git('dil', 'Ek dil için bir dil seçin ya da kapatın');
  const d = b.iban; if (!var_('iban') || (!(d.ad || '').trim() && !(d.iban || '').trim()) || (ibanOk(d.iban) && (d.ad || '').trim())) return false;
  git('iban', 'Hediye hesabını tamamlayın ya da boş bırakın'); $$('#gv [data-bk="iban"] .al1').forEach(l => { const i = l.querySelector('input'); l.classList.toggle('er', i.name === 'b.iban.ad' ? !i.value.trim() : i.name === 'b.iban.iban' && !ibanOk(i.value)); }); return true;
}
/* şarkı önerileri LCV yanıtıyla gelir: ikisi birlikte açık kalır */
function sarkiLcv(x, k, d) { if (!bolumler(x.u).some(q => q.k === 'sarki')) return; if (k === 'sarki' && d.on) { const l = ong(x, 'lcv'); if (!l.on) { l.on = 1; toast('LCV formunu da açtık, şarkılar yanıtlarla birlikte gelir'); } } if (k === 'lcv' && !d.on && bv(x, 'sarki').on) { bv(x, 'sarki').on = 0; toast('Şarkı önerisi de kapandı, LCV formuyla birlikte çalışır'); } }
const kapX = c => { const k = c.closest('[data-x]'); if (!k) return null; const v = k.dataset.x; return { u: parseInt(v, 10), s: v.endsWith('s') ? 1 : 0 }; };
let ses = null, sesId = ''; const sesDur = () => { sesId = ''; if (ses) { ses.pause(); ses = null; } $$('.cal.on').forEach(b => b.classList.remove('on')); $$('.ara.ca').forEach(b => b.classList.remove('ca')); };
/* parçayı dinlet: seçili parçada yalnızca çalacak bölüm */
function sesCal(x, a) {
  const m = MUZIK.find(q => q.id === a), d = (bilgi(x).b || {}).muzik || {}, [b, s] = (d.id || parca(x.u)) === a ? araOku(m, d) : [0, m.s], au = new Audio(`muzik/${a}.m4a${b ? '#t=' + b : ''}`), yer = () => $$(`[data-ara="${a}"]`).forEach(e => { e.style.setProperty('--p', Math.min(1, au.currentTime / m.s)); });
  dvm(q => q.dur()); ses = au; sesId = a; au.onended = sesDur; au.onloadedmetadata = () => { if (b && au.currentTime < b - .5) au.currentTime = b; yer(); $$(`[data-ara="${a}"]`).forEach(e => e.classList.add('ca')); };
  au.ontimeupdate = () => { if (ses !== au) return; yer(); if (s < m.s && au.currentTime >= s) sesDur(); }; au.play().catch(() => { if (ses === au) sesDur(); }); $$(`[data-cal="${a}"]`).forEach(q => q.classList.add('on'));
}
/* aralık uçları: kaydırırken yazı ve dalga, bırakınca kayıt ve ses */
function araKay(i, son) {
  const x = kapX(i), k = i.closest('[data-ara]'), m = k && MUZIK.find(q => q.id === k.dataset.ara); if (!x || !m) return; const d = ong(x, 'muzik'), e = araOku(m, d), v = +i.value;
  const a = i.dataset.ar === 'b' ? [Math.max(0, Math.min(v, e[1] - ARA)), e[1]] : [e[0], Math.min(m.s, Math.max(v, e[0] + ARA))], tum = !a[0] && a[1] >= m.s; if (tum) delete d.bas; else d.bas = `${sn(a[0])}-${sn(a[1])}`;
  $$(`[data-x="${kod(x.u, x.s)}"] [data-ara="${m.id}"]`).forEach(c => { const ic = cub(m, a); c.querySelectorAll('u').forEach((u, n) => u.classList.toggle('on', ic(n))); c.querySelectorAll('[data-ar]').forEach(r => { const y = a[r.dataset.ar === 'b' ? 0 : 1]; if (+r.value !== y) r.value = y; r.setAttribute('aria-valuetext', sn(y)); }); c.querySelector('.arb span').textContent = araYaz(m, a); c.querySelector('[data-ar0]').hidden = tum; });
  if (!son) return; bKaydet(); if (!(acik && acik.id === 'sp')) mCiz(); dvm(q => q.sec(muzikSec(x), muzikAra(x))); if (sesId === m.id) { sesDur(); sesCal(x, m.id); }
}
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-ar]')) araKay(e.target); });
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-ar]')) araKay(e.target, 1); });
/* açık önizlemedeki davetiyenin müziği */
const dvm = f => { for (const e of [ek, bek]) try { const w = e.querySelector('iframe'); if (w && w.contentWindow.DVM) f(w.contentWindow.DVM); } catch (q) {} };
const muzikSec = x => { const y = (bilgi(x).b || {}).muzik; return y && y.on && y.id ? y.id : parca(x.u); }, muzikAra = x => { const y = (bilgi(x).b || {}).muzik; return y && y.on && y.id && y.bas || ''; };
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; if (t.closest('[data-by="a"]')) { $('#byo').classList.add('mob'); byBoy(); return; }
  const c = t.closest('[data-bk]'), x = c && kapX(c); if (!x) return; const k = c.dataset.bk, id = kod(x.u, x.s) + k;
  if (t.closest('[data-bs]')) { const d = ong(x, k); d.on = d.on ? 0 : 1; if (k === 'muzik') { sesDur(); dvm(q => q.sec(muzikSec(x), muzikAra(x))); } ackB = d.on ? id : ackB === id ? '' : ackB; sarkiLcv(x, k, d); return bYenile(x, k, d.on); }
  if (t.closest('[data-bd]')) { ong(x, k); ackB = ackB === id ? '' : id; return bYenile(x, k, ackB === id); }
  const l = t.closest('[data-dil]'); if (l) { const d = bv(x, 'dil'), y = l.dataset.dil; d.l = (d.l || []).includes(y) ? d.l.filter(q => q !== y) : [...(d.l || []), y].slice(0, 5); return bYenile(x, 'dil'); }
  const g = t.closest('[data-giy]'); if (g) { const d = bv(x, 'dress'); d.s = d.s === g.dataset.giy ? '' : g.dataset.giy; return bYenile(x, 'dress'); }
  const m = t.closest('[data-muz]'); if (m) { const d = bv(x, 'muzik'), y = MUZIK.find(q => q.id === m.dataset.muz); if (d.id !== y.id) delete d.bas; d.id = y.id; d.ad = y.ad; if (sesId && sesId !== y.id) sesDur(); dvm(q => q.sec(y.id, d.bas)); return bYenile(x, 'muzik'); }
  const n = t.closest('[data-cal]'); if (n) { const a = n.dataset.cal, c0 = sesId === a; sesDur(); if (!c0) sesCal(x, a); return; }
  if (t.closest('[data-ar0]')) { delete bv(x, 'muzik').bas; const c0 = sesId; sesDur(); dvm(q => q.sec(muzikSec(x), '')); bYenile(x, 'muzik'); if (c0) sesCal(x, c0); return; }
  const s = t.closest('[data-stc]'); if (s) { bv(x, 'program').l.splice(+s.dataset.stc, 1); return bYenile(x, 'program'); }
  if (t.closest('[data-ste]')) { bv(x, 'program').l.push({ s: '', m: '' }); return bYenile(x, 'program'); }
});
document.addEventListener('input', e => {
  const i = e.target; if (!i.name || !i.name.startsWith('b.')) return; const x = kapX(i); if (!x) return; const p = i.name.split('.'), d = bv(x, p[1]);
  if (p[1] === 'dil') d.l = [...(d.l || []).filter(y => DIL.includes(y)), i.value.trim()].filter(Boolean).slice(0, 5);
  else if (p[2] === 'l') d.l[+p[3]][p[4]] = i.value; else d[p[2]] = i.type === 'checkbox' ? i.checked : i.value;
  $$(`[data-x="${kod(x.u, x.s)}"] [name="${i.name}"]`).forEach(y => { if (y !== i && y.type !== 'checkbox') y.value = i.value; });
  bKaydet(); const l = i.closest('.al1'); if (l) l.classList.remove('er');
});

/* ---------- sağdaki telefon: yalnızca davetiyenin kendisi. Bir bölüm açılınca davetiyede o bölüme gider ---------- */
let byU = '', byT, hedef = '';
const byBilgi = () => { const x = aktif(), v = bilgi(x), k = { ...KISI, tarih: v.tarih || KISI.tarih, yer: v.mekan || KISI.yer }, p = String(v.isim || '').split(/\s+(?:ve|and|&|\+)\s+/i); if (p.length === 2) { k.a = p[0]; k.b = p[1]; } return DVK.temiz(k); };
function byBoy() { const s = $('.bys'); if (!s.clientHeight) return; bek.style.setProperty('--k', Math.min(1, (s.clientHeight - 24) / 862, (s.clientWidth - 24) / 408)); }
function byOynat() { const x = aktif(); oynat(bek, x.u, byBilgi(), () => { if (hedef) { const h = hedef; hedef = ''; setTimeout(() => atla(h, x), 250); } }); }
function byAc() { const x = aktif(), id = kod(x.u, x.s) + JSON.stringify(byBilgi()); ackB = ''; requestAnimationFrame(byBoy); if (byU !== id) { byU = id; hedef = ''; clearTimeout(byT); byT = setTimeout(byOynat, 350); } }
function byKapat() { $('#byo').classList.remove('mob'); if (byU) { byU = ''; hedef = ''; clearTimeout(byT); bosalt(bek); } }
$('#byo').addEventListener('click', e => { const b = e.target.closest('[data-by]'); if (!b) return; if (b.dataset.by === 'x') return $('#byo').classList.remove('mob'); if (b.dataset.by === 'r') { hedef = ''; byOynat(); } });
/* davetiyenin içindeki sayfalar */
const SAYFA = { 2: { sayac: '#p2', harita: '#p3', program: '#p4', dress: '#p5', lcv: '#p6' }, 4: { sayac: '#s2', hikaye: '#s3', harita: '#s4', program: '#s5', dress: '#s6', iban: '#s7', lcv: '#s9' }, 7: { sayac: '#c3', harita: '#v3', dress: '#c4', iban: '#c5', lcv: '#c6' }, 29: { sayac: 2, harita: 3, menu: 4, sarki: 5, lcv: 6 }, 30: { sayac: 2, harita: 3, program: 4, menu: 5, dress: 6, lcv: 7 } };
function atla(k, x) {
  const v = (bilgi(x).b || {})[k] || {}, h = (SAYFA[x.u] || {})[k], f = bek.querySelector('iframe'); if (!v.on || !byU) return;
  if (k === 'acilis') { if (f) byOynat(); return; } if (!h) return; if (!f || !bek.classList.contains('hz')) { hedef = k; return; }
  try {
    const w = f.contentWindow; if (typeof h === 'number') return w.DVSAYFA && w.DVSAYFA(h); const b = w.document, c = b.body.classList; let kap = b.scrollingElement;
    if (x.u === 7) { kap = b.getElementById('main'); if (!c.contains('names')) { b.getElementById('cover').style.display = 'none'; c.add('tapped'); const vd = b.getElementById('vid'); try { vd.currentTime = Math.max(0, (vd.duration || 0) - .05); } catch (q) {} w.names(); } }
    else if (c.contains('closed')) { c.remove('closed'); c.add('opening', 'playing', 'vdone', 'shown', 'split', 'open', 'ready'); const kv = b.getElementById('kv'); if (kv) kv.pause(); }
    requestAnimationFrame(() => { const e = b.querySelector(h); if (!e) return; const y = e.getBoundingClientRect().top + kap.scrollTop - (h === '#v3' ? 90 : 0); kap.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); });
  } catch (q) {}
}
const tarihYaz = s => { const [y, a, g] = s.split('-').map(Number); return a ? `${g} ${AY[a - 1]} ${y}` : ''; };
const waLink = m => `https://wa.me/${AYAR.wa}?text=${encodeURIComponent(m)}`;
function gecerli(i) { const v = i.value.trim(); if (!i.required) return true; if (i.name === 'm.ad') return v.length > 2; if (i.type === 'tel') return v.replace(/\D/g, '').length >= 10; if (i.type === 'email') return /^\S+@\S+\.\S{2,}$/.test(v); return !!v; }
$('#gv').addEventListener('input', e => {
  const i = e.target; if (i.name === 'od') { yol1 = i.value; const k = $('#ony').checked, st = $('#gv').scrollTop; ciz(); $('#ony').checked = k; $('#gv').scrollTop = st; return; }
  if (i.id === 'ony') { i.closest('.ony').classList.remove('er'); return; } if (!i.name || i.name.startsWith('b.')) return;
  const p = i.name.split('.'); if (p[0] === 'm') BIL.m[p[1]] = i.value; else (BIL.u[p[1]] = BIL.u[p[1]] || {})[p[2]] = i.value; yaz(sessionStorage, 'dv_bilgi', BIL);
  const l = i.closest('.al1'); if (l && l.classList.contains('er') && gecerli(i)) l.classList.remove('er');
});
$('#gv').addEventListener('submit', e => { e.preventDefault(); $('#dv').click(); });
$('#gv').addEventListener('click', e => { const t = e.target;
  const c = t.closest('[data-cik]'); if (c) { SEP.splice(+c.dataset.cik, 1); kaydet(); return ciz(); }
  const z = t.closest('[data-bz]'); if (z) { sr = +z.dataset.bz; adim = 3; return ciz(); }
  if (t.closest('[data-dz]')) { adim = 2; return ciz(); } if (t.closest('[data-sz]')) { adim = 1; return ciz(); }
  if (t.closest('[data-sk2]')) { katKapat(); setTimeout(() => $('#koleksiyon').scrollIntoView(), 80); return; }
  const k = t.closest('[data-kop]'); if (k) kopyala(k.dataset.kop); });
function kopyala(m) { const ok = () => toast('Kopyalandı'); if (navigator.clipboard) navigator.clipboard.writeText(m).then(ok, () => toast('Kopyalanamadı, elle seçin')); }
$('#gr').onclick = () => { const n = DG().length; if (adim === 3 && sr > 0) sr--; else if (adim === 4) { adim = n ? 3 : 2; sr = Math.max(0, n - 1); } else adim--; sesDur(); ciz(); };
$('#dv').onclick = async () => {
  sesDur(); if (adim === 1) { for (const x of SEP) if (sade(x.u) && bEksik(x)) return; adim = 2; return ciz(); }
  if (adim === 2) { const b = [...$('#frm').querySelectorAll('input,textarea')].filter(i => { if (i.name.startsWith('b.')) return false; const o = gecerli(i); i.closest('.al1').classList.toggle('er', !o); return !o; }); if (b.length) { b[0].focus(); b[0].scrollIntoView({ block: 'center' }); return; }
    adim = DG().length ? 3 : 4; sr = 0; return ciz(); }
  if (adim === 3) { if (bEksik(aktif())) return; if (sr < DG().length - 1) sr++; else adim = 4; return ciz(); }
  if (!$('#ony').checked) { const o = $('#ony').closest('.ony'); o.classList.add('er'); o.scrollIntoView({ block: 'center' }); return toast('Devam etmek için koşulları onaylayın'); }
  if (bekle) return; bekle = true; $('#dv').disabled = true; $('#dv').textContent = 'Gönderiliyor…'; $('#ht').innerHTML = '';
  try {
    siparis = await istek({ islem: 'siparis', musteri: BIL.m, onay: true, gor: !!BIL.gor, id: window.DVKIM || '', web: '', dil: D.en ? 'en' : 'tr', odeme: yol1 || 'sonra', toplam: toplam(), urunler: SEP.map(x => { const v = bilgi(x); return { t: x.u, std: !!x.s, ad: bul(x.u).n, isim: v.isim, tarih: v.tarih, saat: v.saat, mekan: v.mekan, not: v.not, b: secili(x) }; }) });
    siparis.lcv = SEP.some(x => secili(x).lcv); bekle = false; adim = 5; SEP = []; kaydet(); BIL.u = {}; bKaydet(); ciz();
    if (siparis.url) setTimeout(() => { location.href = siparis.url; }, 1600);
  } catch (h) {
    bekle = false; if (h.ayar) ayarKur({ ...h.ayar, yorum: AYAR.yorum }); ciz(); $('#ony').checked = !h.ayar;
    $('#ht').innerHTML = `<p class="hta" role="alert"><span>${kacis(h.message)}</span>${AYAR.wa && !h.ayar ? ` <a style="text-decoration:underline" target="_blank" rel="noopener" href="${waLink(ce('Merhaba, sitede sipariş verirken sorun yaşadım.'))}">WhatsApp’tan yazın</a>` : ''}</p>`; $('#ht').scrollIntoView({ block: 'end' });
  }
};
$('#sepAc').onclick = () => spAc(adim === 5 ? 1 : adim); $$('[data-sk]').forEach(b => b.onclick = () => katKapat());

/* ---------- ayarlar (fiyat, iletişim, yorumlar) panelden gelir ---------- */
function ayarKur(a) {
  AYAR = { ...AYAR, ...a, odeme: { kart: [], havale: false, ...(a.odeme || {}) } };
  if (AYAR.teslim) $('#qTes').textContent = `${ce('Bilgileriniz bize ulaştıktan sonra davetiyenizi hazırlayıp onayınıza sunma süremiz:')} ${ce(AYAR.teslim)}.`;
  $('#altI').innerHTML = (AYAR.wa ? `<a target="_blank" rel="noopener" href="https://wa.me/${AYAR.wa}">WhatsApp</a>` : '') + (AYAR.mail ? `<a href="mailto:${kacis(AYAR.mail)}">${kacis(AYAR.mail)}</a>` : '');
  if (a.tas) vitrinKur(); duyuruKur(); sssKur(); fiyatYaz(); { const f = ekF(AYAR, 'diger', 'domain'); $('#qDom').textContent = f ? `${ce('Ücreti bütün davetiyelerde aynıdır:')} ${para(f)}.` : ''; } if (acik && acik.id === 'on') { formlar(); oDugme(); } if (acik && acik.id === 'sp' && adim === 1) ciz(); olay('dv-ayar');
}
window.DVA = { sim: () => (acik && acik.id === 'on' ? sim : 0), kisi: () => KISI, katAc, katKapat, onAc, toast, ekle, waLink, ayar: () => AYAR, acik: () => acik, sepetAc: () => spAc(1), formAc: a => ksAc(a) };
setTimeout(() => { ayarKur({}); istek().then(ayarKur).catch(() => ayarKur({ yorum: [] })); }, 0);

/* ---------- üst çubuk, menü, beliriş ---------- */
const ust = $('#ust'), ustS = () => { ust.classList.toggle('dolu', scrollY > innerHeight * .72 || ust.classList.contains('mgo')); html.classList.toggle('ustte', scrollY < innerHeight * .6); }; addEventListener('scroll', ustS, { passive: true }); ustS();
/* açılan menüler: Davetiyeler, Sorular ve Yorumlar */
const MG = [['#mgAc', '#mg'], ['#mg2Ac', '#mg2']].map(q => q.map(k => $(k)));
function mgK(a) { for (const [b, p] of MG) { const y = a === b; if (y) p.hidden = false; b.setAttribute('aria-expanded', y); requestAnimationFrame(() => p.classList.toggle('on', y)); if (!y) setTimeout(() => { if (b.getAttribute('aria-expanded') === 'false') p.hidden = true; }, 380); } requestAnimationFrame(() => { ust.classList.toggle('mgo', !!a); ustS(); }); }
const mgA = () => MG.find(q => q[0].getAttribute('aria-expanded') === 'true');
MG.forEach(([b, p]) => { b.onclick = () => mgK(b.getAttribute('aria-expanded') === 'true' ? null : b); p.addEventListener('click', e => { if (e.target.closest('a:not([data-kat])')) mgK(null); }); });
document.addEventListener('pointerdown', e => { if (mgA() && !ust.contains(e.target)) mgK(null); }); addEventListener('keydown', e => { const a = mgA(); if (e.key === 'Escape' && a) { mgK(null); a[0].focus(); } }); addEventListener('scroll', () => { if (mgA()) mgK(null); }, { passive: true });
const mn = $('#mn'), mnK = a => { mn.classList.toggle('on', a); $('#sayfa').inert = a; html.style.overflow = a ? 'hidden' : ''; };
$('#mnAc').onclick = () => { mnK(true); mn.querySelector('.ik').focus(); }; mn.addEventListener('click', e => { if (e.target.closest('[data-mk],a.b')) mnK(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && mn.classList.contains('on')) mnK(false); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }); $$('.rv').forEach(e => io.observe(e));
rozet(); $$('[data-yil]').forEach(e => e.textContent = new Date().getFullYear());
/* doğrudan linkle gelen: /davessa/#zambak */
const d0 = T.find(d => '#' + d.s === location.hash); if (d0) { history.replaceState(null, '', location.pathname + location.search); onAc(d0.u); } else if (location.hash === '#sepet') { history.replaceState(null, '', location.pathname + location.search); spAc(); }
})();
