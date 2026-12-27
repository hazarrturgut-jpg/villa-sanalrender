/* The Davéssa davetiyelerinin ortak alt şeridi: telif bildirimi ve (LCV seçildiyse) katılım formu.
   Kullanım: <script src="/davessa/alt.js" data-d="21" data-lcv="KOD" defer></script>
   data-d  : tasarım numarası (alttaki yazılar şeride değmesin diye)
   data-lcv: çiftin misafir listesi kodu. Linke ?l=KOD yazmak da aynı işi görür.
   data-m  : açılışta çalacak parça (davessa/muzik/<ad>.m4a). Yazılmazsa tasarımın kendi parçası, "yok" yazılırsa sessiz. Linke ?m=ad da yazılabilir.
   data-ma : parçanın çalacak bölümü, siparişteki gibi "0:32-1:18". Yazılmazsa parçanın tamamı çalar. Linke ?ma=0:32-1:18 de yazılabilir. */
(() => {
  'use strict';
  const sc = document.currentScript; if (!sc || window.DVL) return;
  const kok = new URL('.', sc.src).href, d = sc.dataset.d || '', kod = (sc.dataset.lcv || new URLSearchParams(location.search).get('l') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const yil = new Date().getFullYear(), K = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const istek = async o => { let r, j; try { r = await fetch(new URL('../api/davessa', kok).href.replace(new URL(kok).origin, location.origin === 'null' || !/^http/.test(location.origin) ? new URL(kok).origin : location.origin), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); j = await r.json(); } catch (e) { throw new Error('Bağlantı kurulamadı. Lütfen tekrar deneyin.'); } if (!r.ok) throw new Error(j.hata || 'Bir sorun oluştu.'); return j; };

  /* davetiyenin kendi LCV formu buradan gönderir; kod yoksa örnek davetiyedir, yalnızca teşekkür gösterilir */
  let mesgul = 0;
  window.DVL = { kod, async yolla(o, tamam, hata) { if (!kod) return tamam(); if (mesgul) return; mesgul = 1; try { await istek({ islem: 'lcv-yanit', kod, ...o }); tamam(); } catch (e) { hata(e.message); } mesgul = 0; } };

  /* alt kenardaki yazı ve düğmeler şeridin üstünde kalsın */
  const yk = '{translate:0 calc(-1*var(--dvs))}', sah = '#sahne{top:calc(50% - var(--dvs)/2)!important;width:max(100vw,calc((100dvh - var(--dvs))*.5625))!important}@media(min-aspect-ratio:2/3){#sahne{width:auto!important;height:calc(100dvh - var(--dvs))!important}}#basa{top:calc(max(0px,(100% - 100dvh + var(--dvs))/2) + 12px)!important}';
  const YUK = { '*': '#rst,#snd,#snd0' + yk, 1: '.hint' + yk + 'body{padding-bottom:var(--dvs)}', 2: '.hint' + yk + 'body{padding-bottom:var(--dvs)}', 3: 'body{padding-bottom:var(--dvs)}', 4: '#nxt' + yk + 'body{padding-bottom:var(--dvs)}', 7: '#main{padding-bottom:var(--dvs)}', 8: '#main{padding-bottom:var(--dvs)}', 18: sah, 19: sah, 20: sah, 22: sah, 25: sah, 34: sah, 27: '#hint' + yk + 'body{padding-bottom:var(--dvs)}', 28: '.ph,#cover{height:calc(100dvh - var(--dvs))!important}' };
  const st = document.createElement('style'); st.textContent = `:root{--dvs:calc(40px + env(safe-area-inset-bottom))}`; document.head.append(st);

  for (const [n, u] of [['ital', 'U+0000-00FF,U+0131,U+2000-206F'], ['ext', 'U+0100-02BA,U+1E00-1EFF']]) { const f = new FontFace('DV Playfair', `url(${kok}f/playfair-display-latin-${n === 'ext' ? 'ext-' : ''}wght-italic.woff2)`, { style: 'italic', weight: '400 700', unicodeRange: u }); document.fonts.add(f); }
  for (const [n, u] of [['', 'U+0000-00FF,U+0131,U+2000-206F'], ['ext-', 'U+0100-02BA,U+1E00-1EFF']]) document.fonts.add(new FontFace('DV Montserrat', `url(${kok}f/montserrat-latin-${n}wght-normal.woff2)`, { weight: '400 700', unicodeRange: u }));

  const ev = document.createElement('div'); ev.id = 'dv-alt'; ev.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:0;z-index:2147483000;pointer-events:none';
  const g = ev.attachShadow({ mode: 'open' });
  g.innerHTML = `<style>
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}button,input,textarea{font:inherit;color:inherit}button{background:none;border:0;cursor:pointer}[hidden]{display:none!important}
.s,.k,.l,.o{pointer-events:auto;font-family:"DV Montserrat",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.s{position:absolute;left:0;right:0;bottom:0;height:calc(40px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);display:flex;align-items:center;justify-content:center;gap:11px;color:#fff;background:linear-gradient(#1c0f0b8c,#1c0f0ba8);text-align:left;width:100%}
.s img{width:31px;height:auto;filter:brightness(0) invert(1);opacity:.92}.s b{display:block;font:italic 500 14.5px/1.15 "DV Playfair",Georgia,serif;letter-spacing:.01em}.s span span{display:block;font-size:8.6px;font-weight:600;line-height:1.35;letter-spacing:.13em;opacity:.92;white-space:nowrap}
.s:focus-visible,button:focus-visible{outline:2px solid #e6c48f;outline-offset:-3px}
.k{position:absolute;left:14px;right:14px;bottom:calc(50px + env(safe-area-inset-bottom));max-width:400px;margin:0 auto;padding:20px 22px 18px;border-radius:20px;background:#fffdfbf5;color:#4a2b33;box-shadow:0 24px 60px -12px #1c0f0b80;opacity:0;transform:translateY(12px);visibility:hidden;transition:opacity .35s,transform .45s cubic-bezier(.22,.8,.24,1),visibility .35s}
.k.on{opacity:1;transform:none;visibility:visible}.k h2{font:italic 500 21px/1.2 "DV Playfair",Georgia,serif;color:#5e1224}.k p{margin:9px 0 14px;font-size:13.5px;line-height:1.62;text-wrap:pretty}.k a{display:inline-block;padding:6px 0 3px;color:#5e1224;font-size:13px;font-weight:700;text-decoration:none;border-bottom:1.5px solid #5e122466}
.l{position:absolute;left:50%;bottom:calc(54px + env(safe-area-inset-bottom));transform:translate(-50%,14px);height:46px;padding:0 24px;border-radius:99px;background:#5e1224;color:#fbf3ea;font-size:14px;font-weight:600;white-space:nowrap;box-shadow:0 14px 34px -8px #1c0f0b99;opacity:0;pointer-events:none;transition:opacity .6s,transform .6s cubic-bezier(.22,.8,.24,1)}.l.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.o{position:fixed;inset:0;background:#1c0f0b8c;display:flex;align-items:flex-end;justify-content:center;opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}.o.on{opacity:1;visibility:visible}
.f{position:relative;width:min(460px,100%);max-height:94%;overflow:auto;padding:30px 24px calc(24px + env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fbf7f2;color:#34101a;transform:translateY(40px);transition:transform .5s cubic-bezier(.22,.8,.24,1);display:grid;gap:13px}.o.on .f{transform:none}@media(min-width:620px){.o{align-items:center}.f{border-radius:28px}}
.f h2{font:italic 500 30px/1.15 "DV Playfair",Georgia,serif;color:#5e1224;padding-right:44px}.f>p{font-size:14px;line-height:1.6;color:#7d5a63;margin-top:-5px}
.f label{display:grid;gap:6px;font-size:13.5px;font-weight:500}.f input,.f textarea{width:100%;min-height:50px;padding:12px 15px;border-radius:14px;border:1px solid #5e12242e;background:#fffdfb;font-size:16px;outline:0;-webkit-appearance:none}.f textarea{min-height:84px;resize:none;line-height:1.5}.f input:focus,.f textarea:focus{border-color:#5e1224;box-shadow:0 0 0 3px #5e122417}
.d{display:grid;gap:8px}.d button{min-height:52px;border-radius:16px;border:1px solid #5e12242e;background:#fffdfb;font-size:15px;font-weight:600;transition:.25s}.d .on{background:#5e1224;border-color:#5e1224;color:#fbf3ea}
.n{display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:500}.n div{display:flex;align-items:center;gap:6px}.n button{width:44px;height:44px;border-radius:50%;border:1px solid #5e122433;font-size:20px;color:#5e1224;line-height:1}.n b{width:34px;text-align:center;font-size:18px;font-variant-numeric:tabular-nums}
.g{min-height:54px;border-radius:99px;background:#5e1224;color:#fbf3ea;font-size:15px;font-weight:600;margin-top:4px}.g[disabled]{opacity:.55}.e{color:#a8231d;font-size:13.5px;line-height:1.5}.x{position:absolute;right:16px;top:18px;width:44px;height:44px;border-radius:50%;background:#5e12240d;color:#5e1224;display:grid;place-items:center}.x svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round}
.m{position:absolute;right:max(8px,env(safe-area-inset-right));bottom:calc(1px + env(safe-area-inset-bottom));width:44px;height:38px;display:grid;place-items:center;color:#fff;pointer-events:auto}.m svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.m .y{display:none}.m.k0 .y{display:block}.m.k0 .d1{display:none}
.t{text-align:center;padding:14px 0 6px;display:grid;gap:10px;justify-items:center}.t img{width:104px}.t h2{padding:0}.t p{font-size:15px;line-height:1.6;color:#7d5a63}
@media(prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}
</style>
<button class="s" aria-expanded="false"><img src="${kok}img/bird_full.webp" alt=""><span><b>© The Davéssa</b><span>ÖZGÜN TASARIM · TELİF HAKKI SAKLIDIR</span></span></button>
<div class="k" role="dialog" aria-label="Telif hakkı bildirimi"><h2>© ${yil} The Davéssa</h2><p>Bu davetiye The Davéssa atölyesinde tasarlandı. Kurgusu, görsel düzeni, animasyonu ve yazılımı 5846 sayılı Fikir ve Sanat Eserleri Kanunu kapsamındadır. Yazılı iznimiz olmadan çoğaltılamaz, benzeri üretilemez, başka bir hizmette kullanılamaz ve yapay zekâ araçlarına örnek olarak verilemez. Aksi hâlde yasal haklarımızı kullanırız.</p><a href="${kok}telif/" target="_blank" rel="noopener">Telif koşulları</a></div>
<button class="m k0" aria-label="Müziği aç veya kapat" hidden><svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path class="d1" d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.7a7.5 7.5 0 0 1 0 10.6"/><path class="y" d="m16 9.5 5 5M21 9.5l-5 5"/></svg></button><button class="l">Katılım durumunuzu bildirin</button><div class="o" role="dialog" aria-modal="true" aria-label="Katılım formu"></div>`;
  const $ = s => g.querySelector(s), S = $('.s'), KT = $('.k');
  const telif = a => { KT.classList.toggle('on', a); S.setAttribute('aria-expanded', a); };
  // davetiyenin "dokunun" hareketleri şeride basınca çalışmasın
  for (const e of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel', 'keydown']) ev.addEventListener(e, x => { x.stopPropagation(); }, { passive: true });
  S.addEventListener('click', () => telif(!KT.classList.contains('on')));
  document.addEventListener('pointerdown', () => telif(false), { passive: true, capture: false }); addEventListener('keydown', e => { if (e.key === 'Escape') { telif(false); form(false); } });

  /* katılım formu: tasarımın kendi formu yoksa davetiye açıldıktan sonra düğme belirir */
  const O = $('.o'); let durum = '', kisi = 1, B = null, form = () => {};
  if (kod) {
    const kendi = document.getElementById('ad') && document.getElementById('err');
    document.querySelectorAll('#ok small').forEach(s => { if (/kaydedilmez/.test(s.textContent)) s.remove(); });
    istek({ islem: 'lcv-bilgi', kod }).then(b => { B = b; if (!kendi && !b.kapali) { let z = 0; const ac = () => { if (z) return; z = 1; setTimeout(() => $('.l').classList.add('on'), 6500); }; addEventListener('pointerup', ac, { once: true, passive: true }); addEventListener('scroll', ac, { once: true, passive: true }); } }).catch(() => {});
    const ciz = () => { O.innerHTML = `<form class="f" novalidate><button type="button" class="x" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><h2>Aramızda olacak mısınız?</h2><p>${B.son ? K(B.son.split('-').reverse().join('.')) + ' tarihine kadar yanıtlamanızı rica ederiz.' : 'Yanıtınız doğrudan davet sahiplerine ulaşır.'}</p><label>Ad soyad<input name="ad" autocomplete="name" maxlength="80"></label><div class="d"><button type="button" data-v="evet">Memnuniyetle katılacağım</button><button type="button" data-v="hayir">Üzülerek katılamıyorum</button></div>${B.kisi ? '<div class="n" hidden><span>Sizinle birlikte kaç kişi?</span><div><button type="button" data-n="-1" aria-label="Azalt">−</button><b>1</b><button type="button" data-n="1" aria-label="Artır">+</button></div></div>' : ''}<label>Mesajınız (isteğe bağlı)<textarea name="msj" maxlength="600"></textarea></label><p class="e" role="alert" hidden></p><button class="g">Gönder</button></form>`; };
    form = a => { if (a && !O.querySelector('form')) { durum = ''; kisi = 1; ciz(); } O.classList.toggle('on', a); };
    $('.l').onclick = () => form(true);
    O.addEventListener('click', e => { const t = e.target; if (t === O || t.closest('.x')) return form(false); const v = t.closest('[data-v]'), n = t.closest('[data-n]');
      if (v) { durum = v.dataset.v; O.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b === v)); const q = O.querySelector('.n'); if (q) q.hidden = durum !== 'evet'; } if (n) { kisi = Math.min(10, Math.max(1, kisi + +n.dataset.n)); O.querySelector('.n b').textContent = kisi; } });
    O.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, h = O.querySelector('.e'), y = m => { h.hidden = !m; h.textContent = m || ''; }, ad = f.ad.value.trim(); y('');
      if (ad.length < 2) { y('Adınızı ve soyadınızı yazın.'); return f.ad.focus(); } if (!durum) return y('Katılıp katılmayacağınızı seçin.'); const b = f.querySelector('.g'); b.disabled = true;
      try { await istek({ islem: 'lcv-yanit', kod, ad, durum, kisi, mesaj: f.msj.value }); O.innerHTML = `<div class="f"><button type="button" class="x" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="t"><img src="${kok}img/bird_full.webp" alt=""><h2>Teşekkür ederiz</h2><p>${durum === 'evet' ? 'Sizi aramızda görmek için sabırsızlanıyoruz.' : 'Yanıtınız ulaştı. Sizi özleyeceğiz.'}</p></div></div>`; $('.l').classList.remove('on'); } catch (x) { y(x.message); b.disabled = false; } });
  }
  document.documentElement.append(ev);

  /* müzik: davetiye ilk dokunuşla açılırken başlar, düğmeyle susar, "başa dön" ile kapanır, sayfa arka plana gidince durur */
  const KENDI = { 2: 'inci-valsi', 4: 'akdeniz-aksami', 7: 'kadife', 11: 'kadife', 13: 'kanon', 14: 'gymnopedie', 19: 'inci-valsi', 21: 'kanon', 22: 'akdeniz-aksami', 24: 'gymnopedie', 34: 'akdeniz-aksami' };
  const dogru = p => /^[a-z0-9-]{2,40}$/.test(p || '') && p !== 'yok' ? p : ''; const M = $('.m'), eskiD = [...document.querySelectorAll('#snd,#snd0')];
  let parca = sc.dataset.m || new URLSearchParams(location.search).get('m') || KENDI[d] || '', au = null, calan = '', istendi = false, basladi = false, tz; parca = dogru(parca);
  // çalacak bölüm: [başlangıç, bitiş] saniye; bitişe gelince kısılıp başa döner
  const aralik = s => { const q = /^(\d+):(\d\d)-(\d+):(\d\d)$/.exec(s || ''), a = q && [+q[1] * 60 + +q[2], +q[3] * 60 + +q[4]]; return a && a[1] - a[0] >= 5 ? a : null; }; let ara = aralik(sc.dataset.ma || new URLSearchParams(location.search).get('ma')), donus = false;
  // çocuk doğum günü davetiyesi, müzik seçilmediyse sessizdir ve müzik düğmesi görünmez; data-m yazılınca (ya da mağaza önizlemesinde) gelir
  const GIZ = '#snd,#snd0{display:none!important}'; let sessiz = [5, 6, 12, 15, 18, 25, 37].includes(+d) && !parca; if (sessiz) { st.textContent += GIZ; eskiD.forEach(b => { b.disabled = true; }); }
  const goster = () => { const c = !!au && !au.paused; if (parca) { M.hidden = !basladi || eskiD.length > 0; M.classList.toggle('k0', !c); eskiD.forEach(b => b.classList.toggle('mute', !c)); } };
  const kis = (h, ms, son) => { clearInterval(tz); if (!au) return son && son(); const a = au, b = a.volume, t0 = performance.now(); tz = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); try { a.volume = b + (h - b) * k; } catch (e) {} if (k === 1) { clearInterval(tz); son && son(); } }, 40); };
  const bolum = (a, b, s) => { const bas = () => { if (a.currentTime < b - .5) a.currentTime = b; }; a.addEventListener('loadedmetadata', bas); a.addEventListener('ended', () => { a.currentTime = b; donus = false; if (istendi) a.play().catch(() => {}); });
    a.addEventListener('timeupdate', () => { if (a !== au || donus || !istendi || a.currentTime < s - .8) return; donus = true; kis(0, 700, () => { a.currentTime = b; donus = false; if (istendi) kis(.8, 900); }); }); };
  const kur = () => { if (au && calan === parca) return; if (au) { au.pause(); au.removeAttribute('src'); } au = new Audio(`${kok}muzik/${parca}.m4a${ara && ara[0] ? '#t=' + ara[0] : ''}`); au.loop = !ara; au.preload = 'auto'; calan = parca; if (ara) bolum(au, ...ara); au.addEventListener('play', goster); au.addEventListener('pause', goster); };
  const cal = () => { if (!parca) return; istendi = true; donus = false; kur(); au.volume = 0; const p = au.play(); if (p) p.catch(() => { goster(); }); kis(.8, 1400); };
  const dur = () => { istendi = false; if (au && !au.paused) kis(0, 420, () => { if (!istendi) au.pause(); }); };
  window.DVM = { sec(p, a) { p = dogru(p); if (p && sessiz) { sessiz = false; st.textContent = st.textContent.replace(GIZ, ''); eskiD.forEach(b => { b.disabled = false; }); } a = aralik(a); if (p === parca && String(a) === String(ara)) return; const c = istendi; ara = a; donus = false; if (au) { au.pause(); au = null; calan = ''; } parca = p; if (c && parca) cal(); goster(); }, cal, dur, get parca() { return parca; }, get acik() { return !!au && !au.paused; } };
  M.onclick = () => istendi ? dur() : cal();
  const bak = e => { const t = e.target; if (!parca || !t || !t.closest || e.composedPath().includes(ev)) return;
    if (t.closest('#snd,#snd0')) { if (e.type === 'click') { e.stopImmediatePropagation(); e.preventDefault(); basladi = true; istendi ? dur() : cal(); } return; }
    if (t.closest('#re,#basa,#rst')) { if (e.type === 'click') { dur(); basladi = false; setTimeout(goster, 500); } return; }
    if (basladi || t.closest('a[href],#lang,[data-l],input,textarea,select')) return; basladi = true; cal(); goster(); };
  for (const o of ['click', 'touchend']) document.addEventListener(o, bak, { capture: true, passive: false });
  document.addEventListener('visibilitychange', () => { if (!au) return; if (document.hidden) au.pause(); else if (istendi) au.play().catch(() => {}); });
  st.textContent += (YUK['*'] || '') + (YUK[d] || '');
})();
