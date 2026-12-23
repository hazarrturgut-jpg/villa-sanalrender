(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { KAT, PAKET, OZ, T, bul, yol, para, kacis, istek } = window.DV;
const PK = Object.keys(PAKET), R = 'img/k/', html = document.documentElement;
const oku = (d, k, y) => { try { return JSON.parse(d.getItem(k)) ?? y; } catch (e) { return y; } };
const yaz = (d, k, v) => { try { d.setItem(k, JSON.stringify(v)); } catch (e) {} };
let KISI = oku(localStorage, 'dv_kisi', {}) || {}; const DVK = window.DVK;
let AYAR = { fiyat: { zarif: 0, premium: 0, atolye: 0 }, wa: '', mail: '', teslim: '', satici: {}, odeme: { kart: [], havale: false } };
let paket = oku(localStorage, 'dv_paket', 'premium'); if (!PAKET[paket]) paket = 'premium';
const fiyat = p => +AYAR.fiyat[p] || 0;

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
  if (el.id === 'sp' && adim === 4) { adim = 1; siparis = null; }
  if (!geriden && history.state && history.state.kat) history.back();
  if (sonOdak && sonOdak.focus) sonOdak.focus({ preventScroll: true });
}
addEventListener('popstate', e => {
  const k = e.state && e.state.kat; if (!k) return katKapat(true);
  if (k === 'on') { const d = T.find(x => '#' + x.s === e.state.iz); if (d) onAc(d.u); } else if (k === 'sp') spAc();
});
addEventListener('keydown', e => {
  if (!acik) return;
  if (e.key === 'Escape') { if ($('#ks').classList.contains('on')) return ksAc(false); katKapat(); }
  if (acik.id === 'on' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'ArrowRight') gez(1); if (e.key === 'ArrowLeft') gez(-1); }
  if (e.key === 'Tab') { const f = [...acik.querySelectorAll('button,a[href],input,textarea,select,iframe')].filter(x => x.offsetParent && !x.disabled); if (!f.length) return; const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } }
});

/* ---------- koleksiyon ---------- */
const say = id => T.filter(d => d.c === id).length, katAd = id => (KAT.find(k => k.id === id) || {}).ad || '';
$('#flt').innerHTML = `<button class="cp on" data-k="">Tümü<i>${T.length}</i></button>` + KAT.map(k => `<button class="cp" data-k="${k.id}">${k.ad}<i>${say(k.id)}</i></button>`).join('');
const kl = KAT.map(k => `<a href="#koleksiyon" data-kat="${k.id}">${k.ad}</a>`).join(''); $('#mnK').innerHTML = kl; $('#altK').innerHTML = kl;
$('#grid').innerHTML = T.map(d => `<article class="kt1 rv" data-c="${d.c}" data-u="${d.u}">
 <button class="kr" style="--z:${(window.DVZ || {})[d.u] || '#e9dcd0'}" data-on="${d.u}" aria-label="${d.n} tasarımını önizle"><span class="tel"><img src="${R}${d.u}a.webp" alt="" loading="lazy" decoding="async"><img class="b" src="${R}${d.u}b.webp" alt="" loading="lazy" decoding="async"></span></button>
 <h3>${d.n}${d.y ? '<span class="yn">Yeni</span>' : ''}</h3><p>${d.t}</p><div class="al"><button class="btn w" data-on="${d.u}">Önizle</button><button class="btn l" data-ek="${d.u}" aria-label="${d.n} tasarımını sepete ekle">Sepete ekle</button></div></article>`).join('');
let suz = '';
function suzgec(k, git) {
  suz = k; $$('#flt .cp').forEach(b => { const s = b.dataset.k === k; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); if (s) $('#flt').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); });
  $$('.kt1').forEach(c => { c.hidden = !!k && c.dataset.c !== k; if (!c.hidden && k) c.classList.add('in'); });
  if (git || $('#grid').getBoundingClientRect().top < 0) $('#flt').scrollIntoView({ block: 'start' });
}
$('#flt').addEventListener('click', e => { const b = e.target.closest('.cp'); if (b) suzgec(b.dataset.k); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-kat]'); if (a) { e.preventDefault(); $('#mn').classList.remove('on'); $('#sayfa').inert = false; html.style.overflow = ''; suzgec(a.dataset.kat); $('#koleksiyon').scrollIntoView(); return; }
  const o = e.target.closest('[data-on]'); if (o) return onAc(+o.dataset.on);
  const k = e.target.closest('[data-ek]'); if (k) return ekle(+k.dataset.ek, paket);
});
/* dokunmatik ekranda ortadaki kart kendiliğinden içini gösterir */
if (matchMedia('(hover:none)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(x => { clearTimeout(x.target._z); if (x.isIntersecting) x.target._z = setTimeout(() => x.target.classList.add('ac'), 900); else x.target.classList.remove('ac'); }), { rootMargin: '-28% 0px -28% 0px', threshold: .6 });
  $$('.kt1').forEach(c => io.observe(c));
}

/* ---------- önizleme ---------- */
let sim = 0; const ek = $('#ek');
function bosalt() { ek.innerHTML = ''; ek.classList.remove('hz'); }
let sira = 0;
async function oynat() {
  const d = bul(sim), no = ++sira, ben = DVK.doluMu(d, KISI); bosalt();
  ek.innerHTML = `${ben ? '' : `<img class="pos" src="${R}${d.u}a.webp" alt="">`}<div class="dn"><i></i></div><div class="fl"></div>`; ek.style.background = ben ? (window.DVZ || {})[d.u] : '';
  let h = null; if (ben) { try { h = await DVK.hazirla(d, KISI); } catch (e) { h = null; } if (no !== sira || !acik) return; }
  const f = document.createElement('iframe'); f.title = d.n + ' canlı önizleme'; f.allow = 'autoplay'; if (h) f.srcdoc = h; else f.src = yol(d.u);
  ek.insertBefore(f, ek.querySelector('.dn')); const hz = () => { if (f.isConnected) ek.classList.add('hz'); };
  f.addEventListener('load', () => { setTimeout(hz, 350); if (h) try { f.contentDocument.fonts.ready.then(() => DVK.sigdir(f.contentDocument, d.u, KISI)); } catch (q) {}
    try { const b = f.contentDocument; b.addEventListener('click', e => { const l = e.target.closest && e.target.closest('a[href]'); if (l && !/^#/.test(l.getAttribute('href'))) { l.target = '_blank'; l.rel = 'noopener'; } }, true); // dış linkler önizlemeyi bozmasın
      b.addEventListener('keydown', e => { if (e.key === 'Escape') katKapat(); }); } catch (h) {} });
}
function olcek() { const s = $('.sah'), k = Math.min(1, (s.clientHeight - 60) / 862, (s.clientWidth - 190) / 408); ek.style.setProperty('--k', k); }
function onAc(u) {
  const d = bul(u); if (!d || !d.u) return; sim = d.u;
  $('#oK').textContent = katAd(d.c); $('#oAd').textContent = $('#oAdM').textContent = d.n; $('#oT').textContent = d.t;
  $('#oO').innerHTML = [...d.v].map(h => `<li>${OZ[h]}</li>`).join('');
  katAc($('#on'), '#' + d.s); olcek(); formlar(); oynat(); oPaket();
}
const sirali = () => { const L = suz ? T.filter(d => d.c === suz) : T; return L.some(d => d.u === sim) ? L : T; };
function gez(y) { const L = sirali(), i = L.findIndex(d => d.u === sim); onAc(L[(i + y + L.length) % L.length].u); }
const paketler = (s, ek2) => PK.map(p => `<button type="button" data-p="${p}" ${ek2 || ''} class="${p === s ? 'on' : ''}" aria-pressed="${p === s}">${PAKET[p]}${fiyat(p) ? `<small>${para(fiyat(p))}</small>` : ''}</button>`).join('');
function oPaket() {
  $('#oP').innerHTML = paketler(paket); const v = SEP.some(x => x.u === sim), m = v ? 'Sepette, görüntüle' : 'Sepete ekle' + (fiyat(paket) ? ` · ${para(fiyat(paket))}` : '');
  $('#oE').textContent = m; $('#oEM').textContent = v ? 'Sepette' : 'Sepete ekle';
}
$('#oP').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; paketSec(b.dataset.p); const x = SEP.find(s => s.u === sim); if (x) { x.p = paket; kaydet(); } oPaket(); });
[$('#oE'), $('#oEM')].forEach(b => b.onclick = () => { if (!SEP.some(x => x.u === sim)) ekle(sim, paket, true); spAc(); });
$('#oB').onclick = oynat; $('#og').onclick = $('#ogM').onclick = () => gez(-1); $('#il').onclick = $('#ilM').onclick = () => gez(1);
$$('[data-ok]').forEach(b => b.onclick = () => katKapat()); addEventListener('resize', () => acik && acik.id === 'on' && olcek());
$('#on').addEventListener('click', e => { if (e.target.id === 'on' || e.target.classList.contains('sah')) katKapat(); });

/* ---------- kendi isimleriyle görme ---------- */
function formlar() {
  const d = bul(sim); if (!d || !d.u) return; const A = DVK.alanlar(d), v = DVK.doluMu(d, KISI);
  const E = { a: ['Gelin', 'Ayşe', 24], b: ['Damat', 'Mehmet', 24], isim: [d.c === 'baby' ? 'Bebeğin adı' : 'İsim', 'Defne', 24], yas: ['Yaş', '3', 3], tarih: ['Tarih', '', 10], yer: ['Mekân, şehir', 'Sait Halim Paşa Yalısı, İstanbul', 60] };
  const h = `<h3>Kendi ${A.includes('a') ? 'isimlerinizle' : A.includes('isim') ? 'isminizle' : 'bilgilerinizle'} görün</h3><div class="ksy">${A.map(k => `<label class="al1 k-${k}"><span>${E[k][0]}</span><input name="${k}" value="${kacis(KISI[k] || '')}" placeholder="${E[k][1]}" maxlength="${E[k][2]}" ${k === 'tarih' ? 'type="date"' : k === 'yas' ? 'inputmode="numeric"' : ''}></label>`).join('')}</div><div class="bt"><button class="btn c">Davetiyede göster</button>${v ? '<button type="button" class="btn lc" data-kst>Örneğe dön</button>' : ''}</div><p class="nt">Mühürdeki harfler, kapak süsleri ve alt sayfalardaki örnek bilgiler siparişinizde sizinkiyle değişir.</p>`;
  $('#oF').innerHTML = h; $('#kF').innerHTML = h; $('#oNM').textContent = v ? 'İsmi değiştir' : 'İsminizi yazın';
}
const ksAc = a => { $('#ks').classList.toggle('on', a); $('#ks').setAttribute('aria-hidden', !a); if (!a && document.activeElement) document.activeElement.blur(); };
function kisiYaz(f) { for (const i of f.querySelectorAll('input')) KISI[i.name] = i.value.trim(); KISI = { ...KISI, ...DVK.temiz(KISI) }; yaz(localStorage, 'dv_kisi', KISI); ustForm(); }
function kisiSil() { KISI = {}; yaz(localStorage, 'dv_kisi', KISI); ustForm(); }
['#oF', '#kF'].forEach(q => { $(q).addEventListener('submit', e => { e.preventDefault(); kisiYaz(e.target); ksAc(false); formlar(); oynat(); });
  $(q).addEventListener('click', e => { if (e.target.closest('[data-kst]')) { kisiSil(); ksAc(false); formlar(); oynat(); } }); });
$('#oNM').onclick = () => ksAc(true); $('[data-kk]').onclick = () => ksAc(false);
function ustForm() { const f = $('#uF'); f.a.value = KISI.a || ''; f.b.value = KISI.b || ''; $('#uS').hidden = !(KISI.a || KISI.b); }
$('#uF').addEventListener('submit', e => { e.preventDefault(); kisiYaz(e.target); if (!KISI.a || !KISI.b) return toast('Gelin ve damadın ismini yazın'); document.activeElement.blur(); toast(`Önizlemeler artık ${KISI.a} ve ${KISI.b} ismiyle açılıyor`); $('#flt').scrollIntoView(); });
$('#uS').onclick = () => { kisiSil(); toast('Örnek isimlere dönüldü'); }; ustForm();
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'dv-bas' && acik && acik.id === 'on') oynat(); });

/* ---------- paketler ---------- */
function paketSec(p) { paket = p; yaz(localStorage, 'dv_paket', p); }
$('#paketL').addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (!b) return; const p = b.dataset.pk;
  if (p === 'atolye') { ekle(0, 'atolye', true); return spAc(); }
  paketSec(p); toast(`${PAKET[p]} seçildi. Şimdi tasarımınızı seçin.`); $('#koleksiyon').scrollIntoView(); });

/* ---------- sepet ---------- */
let SEP = oku(localStorage, 'dv_sepet', []); SEP = Array.isArray(SEP) ? SEP.filter(x => x && bul(x.u) && PAKET[x.p]).slice(0, 10) : [];
let BIL = oku(sessionStorage, 'dv_bilgi', { m: {}, u: {} }), adim = 1, siparis = null, yol1 = '', bekle = false;
function rozet() { const n = $('#sepN'); n.hidden = !SEP.length; n.textContent = SEP.length; $('#sepAc').setAttribute('aria-label', SEP.length ? `Sepet, ${SEP.length} davetiye` : 'Sepet'); isaret(); }
function kaydet() { yaz(localStorage, 'dv_sepet', SEP); rozet(); }
function isaret() { $$('[data-ek]').forEach(b => { const v = SEP.some(x => x.u === +b.dataset.ek); b.classList.toggle('v', v); b.textContent = v ? 'Sepette' : 'Sepete ekle'; }); }
function ekle(u, p, sessiz) {
  const v = SEP.find(x => x.u === u); if (v) { if (!sessiz) spAc(1); return; }
  if (SEP.length >= 10) return toast('Sepete en fazla 10 davetiye eklenebilir');
  SEP.push({ u, p: u ? p : 'atolye' }); kaydet(); if (!sessiz) toast(`${bul(u).n} sepete eklendi`);
}
const hepsiFiyatli = () => SEP.length && SEP.every(x => fiyat(x.p) > 0), toplam = () => hepsiFiyatli() ? SEP.reduce((a, x) => a + fiyat(x.p), 0) : 0;
function yontemler() {
  if (!toplam()) return []; const L = [];
  if (SEP.every(x => AYAR.odeme.kart.includes(x.p))) L.push(['kart', 'Kredi veya banka kartı', 'Shopify’ın güvenli ödeme sayfasında ödersiniz. Kart bilgileriniz bize ulaşmaz.']);
  if (AYAR.odeme.havale) L.push(['havale', 'Havale / EFT', 'Hesap bilgileri ve sipariş numaranız bir sonraki ekranda çıkar.']);
  return L;
}
function spAc(a) { if (a) adim = a; if (adim !== 4 && !SEP.length) adim = 1; katAc($('#sp'), '#sepet'); ciz(); setTimeout(() => $('#sp .sb .kpt').focus({ preventScroll: true }), 60); }
const isimEt = d => ({ dugun: ['Gelin ve damadın isimleri', 'Örn. Ayşe ve Mehmet'], nisan: ['Çiftin isimleri', 'Örn. Ayşe ve Mehmet'], kina: ['Gelinin adı', 'Örn. Ayşe'], dogum: ['İsim ve yaş', 'Örn. Defne, 3 yaşında'], baby: ['Bebeğin veya annenin adı', 'Örn. Bebek Defne'], cinsiyet: ['Anne ve babanın isimleri', 'Örn. Ayşe ve Mehmet'], sunnet: ['Çocuğun adı', 'Örn. Kerem'] }[d.c] || ['Davetiyede yazacak isimler', 'Örn. Ayşe ve Mehmet']);
const alan = (ad, et, v, o = {}) => `<label class="al1"><span>${et}${o.ist ? ' <b>(isteğe bağlı)</b>' : ''}</span>${o.uzun ? `<textarea name="${ad}" maxlength="${o.max || 1000}" placeholder="${o.ph || ''}">${kacis(v)}</textarea>` : `<input name="${ad}" type="${o.tip || 'text'}" value="${kacis(v)}" placeholder="${o.ph || ''}" maxlength="${o.max || 120}" ${o.ek || ''}>`}<em>${o.h || 'Bu alanı doldurun.'}</em></label>`;
/* önizlemede yazılan bilgiler forma hazır gelir */
function onYaz(d) { if (!d.u) return {}; const k = DVK.temiz(KISI), o = {}; if (['dugun', 'nisan'].includes(d.c)) { if (k.a && k.b) o.isim = `${k.a} ve ${k.b}`; } else if (d.c === 'kina') { if (k.a) o.isim = k.a; } else if (k.isim) o.isim = d.c === 'dogum' && k.yas ? `${k.isim}, ${k.yas} yaşında` : k.isim; if (k.tarih) o.tarih = k.tarih; if (k.yer) o.mekan = k.yer; return o; }
const minik = x => x.u ? `<img src="${R}${x.u}a.webp" alt="">` : '<img class="ks" src="img/bird_full.webp" alt="">';

function ciz() {
  const gv = $('#gv'), sa = $('#sa'); $('#adm').hidden = adim === 4 || !SEP.length; $$('#adm li').forEach((l, i) => l.classList.toggle('on', i < adim));
  $('#spB').textContent = adim === 4 ? 'Siparişiniz alındı' : 'Sepet'; sa.hidden = adim === 4 || !SEP.length; $('#gr').hidden = adim === 1;
  const tp = toplam(); $('#tp').textContent = tp ? para(tp) : 'Sipariş sonrası iletilir'; $('#tp').classList.toggle('k', !tp); $('#dv').disabled = bekle; $('#saN').textContent = ''; $$('#adm li')[2].textContent = tp ? 'Ödeme' : 'Onay';
  if (adim === 1) {
    $('#dv').textContent = 'Bilgilere geç'; $('#saN').textContent = tp ? 'Fiyatlara vergiler dahildir. Kargo yoktur, davetiye link olarak gelir.' : '';
    gv.innerHTML = SEP.length ? SEP.map((x, i) => { const d = bul(x.u); return `<div class="ur"><div class="rs">${minik(x)}</div><div><h3>${d.n}</h3><small>${d.u ? katAd(d.c) : 'Atölye paketi'}</small></div><button class="cik" data-cik="${i}" aria-label="${d.n} ürününü çıkar"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="d">${d.u ? `<div class="ps" role="group" aria-label="${d.n} paketi">${paketler(x.p, `data-i="${i}"`)}</div>` : `<small>${d.t}${fiyat('atolye') ? ' · ' + para(fiyat('atolye')) : ''}</small>`}</div></div>`; }).join('')
      : '<div class="bs"><img src="img/bird_full.webp" alt=""><h3>Sepetiniz boş</h3><p>Beğendiğiniz tasarımı ekleyin, burada görünsün.</p><button class="btn w" data-sk2>Tasarımlara bak</button></div>';
  } else if (adim === 2) {
    const m = BIL.m; $('#dv').textContent = tp ? 'Ödemeye geç' : 'Özete geç';
    gv.innerHTML = `<form class="frm" id="frm" novalidate><h3>Size nasıl ulaşalım?</h3>${alan('m.ad', 'Ad soyad', m.ad, { ek: 'autocomplete="name" required', max: 80, h: 'Adınızı ve soyadınızı yazın.' })}<div class="y">${alan('m.tel', 'Telefon', m.tel, { tip: 'tel', ek: 'autocomplete="tel" inputmode="tel" required', ph: '05xx xxx xx xx', max: 24, h: 'Telefonunuzu eksiksiz yazın.' })}${alan('m.mail', 'E-posta', m.mail, { tip: 'email', ek: 'autocomplete="email" inputmode="email" required', h: 'Geçerli bir e-posta yazın.' })}</div>` +
      SEP.map(x => { const d = bul(x.u), v = BIL.u[x.u] = { ...onYaz(d), ...(BIL.u[x.u] || {}) }, [e, p] = isimEt(d), n = 'u.' + x.u + '.'; return `<h3>${d.n}</h3>${alan(n + 'isim', e, v.isim, { ph: p, ek: 'required', h: 'Davetiyede yazacak ismi girin.' })}<div class="y">${alan(n + 'tarih', 'Tarih', v.tarih, { tip: 'date', ist: 1 })}${alan(n + 'saat', 'Saat', v.saat, { tip: 'time', ist: 1 })}</div>${alan(n + 'mekan', 'Mekân', v.mekan, { ist: 1, ph: 'Mekân adı ve şehir', max: 200 })}${alan(n + 'not', d.u ? 'Notunuz' : 'Nasıl bir tasarım istiyorsunuz?', v.not, { ist: 1, uzun: 1, ph: d.u ? 'Müzik, renk, dil, program gibi istekleriniz' : 'Tema, renkler, beğendiğiniz örnekler' })}`; }).join('') + '</form>';
  } else if (adim === 3) {
    const Y = yontemler(); if (!Y.some(y => y[0] === yol1)) yol1 = Y.length ? Y[0][0] : '';
    $('#dv').textContent = bekle ? 'Gönderiliyor…' : yol1 === 'kart' ? 'Siparişi onayla ve öde' : 'Siparişi onayla';
    $('#saN').textContent = Y.length ? 'Siparişi onayladığınızda ödeme yükümlülüğü altına girersiniz.' : 'Şu an ödeme alınmaz.';
    gv.innerHTML = SEP.map(x => { const d = bul(x.u), v = BIL.u[x.u] || {}; return `<div class="oz"><div><span>${d.n}, ${PAKET[x.p]}<small>${kacis([v.isim, v.tarih && tarihYaz(v.tarih), v.saat, v.mekan].filter(Boolean).join(' · '))}</small></span>${fiyat(x.p) ? `<b>${para(fiyat(x.p))}</b>` : ''}</div></div>`; }).join('') +
      `<div class="oz"><div><span>${kacis(BIL.m.ad)}<small>${kacis(BIL.m.tel)} · ${kacis(BIL.m.mail)}</small></span><button class="kop" data-dz>Düzenle</button></div></div><div class="frm"><h3>Ödeme</h3>` +
      (Y.length ? `<fieldset class="od">${Y.map(y => `<label><input type="radio" name="od" value="${y[0]}" ${y[0] === yol1 ? 'checked' : ''}><b>${y[1]}</b><small>${y[2]}</small></label>`).join('')}</fieldset>` : '<p class="bilgi">Siparişiniz bize ulaşınca fiyatı ve ödeme bilgisini size iletiriz. Siz onaylamadan hazırlığa başlamayız.</p>') +
      `</div><label class="ony"><input type="checkbox" id="ony"><span><a href="yasal/#on-bilgi" target="_blank">Ön bilgilendirme formunu</a> ve <a href="yasal/#sozlesme" target="_blank">mesafeli satış sözleşmesini</a> okudum, kabul ediyorum. Verilerim <a href="yasal/#kvkk" target="_blank">KVKK metninde</a> anlatıldığı gibi işlenir.</span></label><div id="ht"></div>`;
  } else {
    const s = siparis, ad = (BIL.m.ad || '').split(' ')[0];
    gv.innerHTML = `<div class="tm"><img src="img/bird_full.webp" alt=""><h3>Teşekkürler${ad ? ' ' + kacis(ad) : ''}</h3><p>${s.odeme === 'kart' ? 'Siparişiniz kaydedildi. Ödeme sayfası açılmadıysa aşağıdaki düğmeye dokunun.' : s.odeme === 'havale' ? 'Aşağıdaki hesaba ödemenizi yapın, açıklamaya sipariş numaranızı yazın.' : 'Siparişiniz bize ulaştı. Fiyat ve ödeme bilgisi için sizinle iletişime geçeceğiz.'}</p>
     <div class="no"><span>${s.no}</span><button class="kop" data-kop="${s.no}">Kopyala</button></div>` +
     (s.havale ? `<div class="hv">${[['Tutar', para(s.toplam)], ['Alıcı', s.havale.ad], s.havale.banka && ['Banka', s.havale.banka], ['IBAN', s.havale.iban, 1], ['Açıklama', s.no, 1]].filter(Boolean).map(h => `<div><span><small>${h[0]}</small><b>${kacis(h[1])}</b></span>${h[2] ? `<button class="kop" data-kop="${kacis(h[1])}">Kopyala</button>` : ''}</div>`).join('')}</div>` : '') +
     `<div class="bt">${s.url ? `<a class="btn w" href="${kacis(s.url)}">Ödeme sayfasına geç</a>` : ''}${AYAR.wa ? `<a class="btn ${s.url ? 'l' : 'w'}" target="_blank" rel="noopener" href="${waLink(`Merhaba, ${s.no} numaralı siparişi verdim.`)}">WhatsApp’tan yazın</a>` : ''}<a class="btn l" href="siparis/#${s.no}">Siparişi takip et</a></div></div>`;
  }
  gv.scrollTop = 0;
}
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihYaz = s => { const [y, a, g] = s.split('-').map(Number); return a ? `${g} ${AY[a - 1]} ${y}` : ''; };
const waLink = m => `https://wa.me/${AYAR.wa}?text=${encodeURIComponent(m)}`;
function gecerli(i) { const v = i.value.trim(); if (!i.required) return true; if (i.name === 'm.ad') return v.length > 2; if (i.type === 'tel') return v.replace(/\D/g, '').length >= 10; if (i.type === 'email') return /^\S+@\S+\.\S{2,}$/.test(v); return !!v; }
$('#gv').addEventListener('input', e => {
  const i = e.target; if (i.name === 'od') { yol1 = i.value; const k = $('#ony').checked, st = $('#gv').scrollTop; ciz(); $('#ony').checked = k; $('#gv').scrollTop = st; return; }
  if (i.id === 'ony') { i.closest('.ony').classList.remove('er'); return; } if (!i.name) return;
  const p = i.name.split('.'); if (p[0] === 'm') BIL.m[p[1]] = i.value; else (BIL.u[p[1]] = BIL.u[p[1]] || {})[p[2]] = i.value; yaz(sessionStorage, 'dv_bilgi', BIL);
  const l = i.closest('.al1'); if (l.classList.contains('er') && gecerli(i)) l.classList.remove('er');
});
$('#gv').addEventListener('submit', e => { e.preventDefault(); $('#dv').click(); });
$('#gv').addEventListener('click', e => { const t = e.target;
  const c = t.closest('[data-cik]'); if (c) { SEP.splice(+c.dataset.cik, 1); kaydet(); return ciz(); }
  const p = t.closest('.ps [data-i]'); if (p) { SEP[+p.dataset.i].p = p.dataset.p; kaydet(); const st = $('#gv').scrollTop; ciz(); $('#gv').scrollTop = st; return; }
  if (t.closest('[data-dz]')) { adim = 2; return ciz(); }
  if (t.closest('[data-sk2]')) { katKapat(); setTimeout(() => $('#koleksiyon').scrollIntoView(), 80); return; }
  const k = t.closest('[data-kop]'); if (k) kopyala(k.dataset.kop); });
function kopyala(m) { const ok = () => toast('Kopyalandı'); if (navigator.clipboard) navigator.clipboard.writeText(m).then(ok, () => toast('Kopyalanamadı, elle seçin')); }
$('#gr').onclick = () => { adim--; ciz(); };
$('#dv').onclick = async () => {
  if (adim === 1) { adim = 2; return ciz(); }
  if (adim === 2) { const b = [...$('#frm').querySelectorAll('input,textarea')].filter(i => { const o = gecerli(i); i.closest('.al1').classList.toggle('er', !o); return !o; }); if (b.length) { b[0].focus(); b[0].scrollIntoView({ block: 'center' }); return; } adim = 3; return ciz(); }
  if (!$('#ony').checked) { const o = $('#ony').closest('.ony'); o.classList.add('er'); o.scrollIntoView({ block: 'center' }); return toast('Devam etmek için koşulları onaylayın'); }
  if (bekle) return; bekle = true; $('#dv').disabled = true; $('#dv').textContent = 'Gönderiliyor…'; $('#ht').innerHTML = '';
  try {
    siparis = await istek({ islem: 'siparis', musteri: BIL.m, onay: true, web: '', odeme: yol1 || 'sonra', toplam: toplam(), urunler: SEP.map(x => ({ t: x.u, ad: bul(x.u).n, p: x.p, ...(BIL.u[x.u] || {}) })) });
    bekle = false; adim = 4; SEP = []; kaydet(); BIL.u = {}; yaz(sessionStorage, 'dv_bilgi', BIL); ciz();
    if (siparis.url) setTimeout(() => { location.href = siparis.url; }, 900);
  } catch (h) {
    bekle = false; if (h.ayar) ayarKur(h.ayar); ciz(); $('#ony').checked = !h.ayar;
    $('#ht').innerHTML = `<p class="hta" role="alert">${kacis(h.message)}${AYAR.wa && !h.ayar ? ` <a style="text-decoration:underline" target="_blank" rel="noopener" href="${waLink('Merhaba, sitede sipariş verirken sorun yaşadım.')}">WhatsApp’tan yazın</a>` : ''}</p>`; $('#ht').scrollIntoView({ block: 'end' });
  }
};
$('#sepAc').onclick = () => spAc(adim === 4 ? 1 : adim); $$('[data-sk]').forEach(b => b.onclick = () => katKapat());

/* ---------- ayarlar (fiyat, iletişim) panelden gelir ---------- */
function ayarKur(a) {
  AYAR = { ...AYAR, ...a, odeme: { kart: [], havale: false, ...(a.odeme || {}) } };
  $$('[data-f]').forEach(e => { const f = fiyat(e.dataset.f); e.hidden = !f; e.innerHTML = f ? `${para(f)}<small>tek seferlik</small>` : ''; });
  $('#pno').textContent = PK.every(fiyat) ? 'Fiyatlara vergiler dahildir.' : 'Fiyat ve ödeme bilgisi siparişinizden sonra size iletilir.';
  if (AYAR.wa) { $('#wa').hidden = false; $('#wa').href = waLink('Merhaba, dijital davetiyeleriniz hakkında bilgi almak istiyorum.'); }
  if (AYAR.teslim) $('#qTes').textContent = `Bilgileriniz bize ulaştıktan sonra davetiyenizi ${AYAR.teslim} içinde hazırlayıp onayınıza sunarız.`;
  $('#sssY').textContent = AYAR.wa ? 'Aradığınız burada yoksa WhatsApp’tan yazın.' : '';
  $('#altI').innerHTML = (AYAR.wa ? `<a target="_blank" rel="noopener" href="https://wa.me/${AYAR.wa}">WhatsApp</a>` : '') + (AYAR.mail ? `<a href="mailto:${kacis(AYAR.mail)}">${kacis(AYAR.mail)}</a>` : '');
  if (acik && acik.id === 'on') oPaket(); if (acik && acik.id === 'sp' && adim === 1) ciz();
}
ayarKur({}); istek().then(ayarKur).catch(() => {});

/* ---------- üst çubuk, menü, beliriş ---------- */
const ust = $('#ust'), ustS = () => { ust.classList.toggle('dolu', scrollY > innerHeight * .72); $('#wa').classList.toggle('gz', scrollY < innerHeight * .8); }; addEventListener('scroll', ustS, { passive: true }); ustS();
const mn = $('#mn'), mnK = a => { mn.classList.toggle('on', a); $('#sayfa').inert = a; html.style.overflow = a ? 'hidden' : ''; };
$('#mnAc').onclick = () => { mnK(true); mn.querySelector('.ik').focus(); }; mn.addEventListener('click', e => { if (e.target.closest('[data-mk],a.b')) mnK(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && mn.classList.contains('on')) mnK(false); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 }); $$('.rv').forEach(e => io.observe(e));
rozet();
window.DVAC = () => onAc(21);
/* doğrudan linkle gelen: /davessa/#zambak */
const d0 = T.find(d => '#' + d.s === location.hash); if (d0) { history.replaceState(null, '', location.pathname); onAc(d0.u); } else if (location.hash === '#sepet') { history.replaceState(null, '', location.pathname); spAc(); }
})();
