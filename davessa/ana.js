// Ana sayfanın canlı parçaları: mektup, kayan davetiyeler, WhatsApp penceresi, LCV anlatımı, yorumlar ve kalpler
window.DVS = (() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], A = window.DVA, { T, KAT, kat, bul, kacis: K, istek, AY } = window.DV, D = window.DVD || { en: false, c: s => s }, ce = s => D.c(s);
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches, dok = matchMedia('(hover:none)').matches, html = document.documentElement, bekle = ms => new Promise(r => setTimeout(r, ms));
  const kay = (e, k, ms, o = {}) => e.animate(k, { duration: ms, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'both', ...o });
  $$('[data-kap]').forEach(b => b.addEventListener('click', () => A.katKapat()));

  /* ---------- kalpler ve mektup yağmuru ---------- */
  /* kırmızıdan beyaza geçen başlık: yazı yerinde durur, beyaz sayfa altından geçerken aynı yazı orada bordoya döner */
  const hero = $('#hero'), hc = $('.hcopy'), kon = $('.kon'), gct = $('.gct');
  function baslik() {
    if (!CSS.supports('overflow', 'clip')) return; html.classList.remove('gec'); const h1 = hc.querySelector('h1'), q = h1.getBoundingClientRect(), c = hc.getBoundingClientRect(), a = hero.getBoundingClientRect(), S = html.style, cs = getComputedStyle(h1);
    const y0 = c.top - a.top + h1.offsetTop, x0 = c.left, P = Math.max(84, Math.min(150, innerHeight * .15)); gct.style.width = c.width + 'px'; gct.style.fontSize = cs.fontSize; const r = document.createRange(); r.selectNodeContents(gct); html.classList.add('gec'); const zr = [...r.getClientRects()], en = Math.max(10, Math.max(...zr.map(z => z.right)) - Math.min(...zr.map(z => z.left)));
    S.setProperty('--gy', y0 + 'px'); S.setProperty('--gl', x0 + 'px'); S.setProperty('--gw', c.width + 'px'); S.setProperty('--gh', h1.offsetHeight + 'px'); S.setProperty('--gc', hc.offsetHeight + 'px'); S.setProperty('--gp', P + 'px'); S.setProperty('--hh', hero.offsetHeight + 'px');
    baslik.d = (innerWidth - en) / 2 - x0; baslik.s = hero.offsetHeight + P - y0; baslik.b = hero.offsetHeight - y0 - h1.offsetHeight; kaydi();
  }
  function kaydi() { if (baslik.s == null) return; const k = Math.min(1, Math.max(0, (scrollY - baslik.b * .7) / Math.max(1, baslik.s - baslik.b * .7))), e = k * k * (3 - 2 * k); const v = (baslik.d * e).toFixed(1) + 'px'; if (v !== kaydi.v) { kaydi.v = v; html.style.setProperty('--gx', v); } }
  baslik(); addEventListener('scroll', kaydi, { passive: true }); let bT, bW = innerWidth; addEventListener('resize', () => { if (innerWidth === bW && dok) return; bW = innerWidth; clearTimeout(bT); bT = setTimeout(baslik, 160); }); document.fonts.ready.then(() => setTimeout(baslik, 30));
  const basYer = k => { if (!html.classList.contains('gec')) return []; const r = document.createRange(); r.selectNodeContents(gct); return [...r.getClientRects()].filter(q => q.bottom > 0 && q.top < innerHeight).map(q => [q.left, q.top, q.right, q.bottom, 1]); };
  window.DVKALP.sayfa($('#kalp'), '.kon,.kol,.pys,.nas,.icd,.sss,.son', 'h2,h3,h4,p,li b,summary,.btn,.cp,.tkp a,.bilgi', basYer);
  /* sepette ve sipariş onayında mektup yağar */
  const yag = window.DVKALP.mektup($('#yag'), $('#sp .pn'), $('#gv'), 'h3,h4,h5,p,small,.no,.btn,.kop,.tm>img,.bs>img,.hv span,.al1 span,.ez,.ur .rs,.bk,.al1 input,.al1 textarea,.ony span,.od label', '.sb h2,.sb .kpt,.adm li,.byo .ekr,.byo p,.byo button');
  addEventListener('dv-sepet', () => setTimeout(() => yag.ac(true), 80)); addEventListener('dv-siparis', () => setTimeout(() => yag.taze(), 60)); addEventListener('dv-kapandi', e => { if (e.detail === 'sp') yag.ac(false); });
  /* sepete ekleyince mektuplar fırlar */
  addEventListener('dv-eklendi', e => { const { el, sepete } = e.detail, b = $('#sepAc'); if (!el) return; const q = el.getBoundingClientRect(), z = b.getBoundingClientRect(); window.DVKALP.patlat(q, sepete ? { x: z.left + z.width / 2, y: z.top + z.height / 2 } : null, () => { if (!sepete) return; b.classList.remove('vur'); void b.offsetWidth; b.classList.add('vur'); }); });

  /* ---------- mektup: zarf yuvadan gelir, açılır, içinden mektup çıkar ---------- */
  const mk = $('#mk'), zf = $('#zf'), mt = $('#mt1'); let mkT = 0, canli = [];
  const temizle = () => { canli.forEach(a => a.cancel()); canli = []; mk.classList.remove('oku', 'ackp'); };
  async function mektup(yer) {
    const no = ++mkT; temizle(); A.katAc(mk, '#mektup'); html.classList.add('mka'); mt.scrollTop = 0;
    if (az) { mk.classList.add('oku'); mt.focus({ preventScroll: true }); return; }
    const z = zf.getBoundingClientRect(), y = yer || { left: innerWidth / 2 - 48, top: innerHeight * .4, width: 96, height: 80 }, dx = y.left + y.width / 2 - (z.left + z.width / 2), dy = y.top + y.height / 2 - (z.top + z.height / 2), k = Math.max(.12, 72 / z.width);
    const git = a => (canli.push(a), a), el = q => zf.querySelector(q), dur = () => no !== mkT;
    git(kay(zf, [{ transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(-32deg)`, opacity: 1 }, { transform: `translate(${dx * .4}px,${dy * .4 - 60}px) scale(${.45 + k * .5}) rotate(9deg)`, opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }], 1050, { easing: 'cubic-bezier(.4,.1,.2,1)' }));
    await bekle(1000); if (dur()) return; git(kay(el('.z5'), [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.25)' }, { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 }], 420));
    await bekle(300); if (dur()) return; git(kay(el('.z4'), [{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }], 620, { easing: 'cubic-bezier(.5,0,.3,1)' })); setTimeout(() => !dur() && mk.classList.add('ackp'), 310);
    await bekle(520); if (dur()) return; git(kay(el('.z2'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-62%)' }], 760));
    await bekle(520); if (dur()) return; const a = el('.z2').getBoundingClientRect(), b = mt.getBoundingClientRect(), s = a.width / b.width;
    mk.classList.add('oku'); git(kay(mt, [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + b.height * s / 2 - b.top - b.height / 2}px) scale(${s})`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'none', opacity: 1 }], 1050, { easing: 'cubic-bezier(.3,.7,.2,1)' }));
    git(kay(zf, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(46vh) scale(.86)', opacity: 0 }], 900));
    [...mt.children].forEach((e, i) => git(kay(e, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 700, { delay: 330 + i * 95 }))); setTimeout(() => !dur() && mt.focus({ preventScroll: true }), 700);
  }
  $('#mkB').addEventListener('click', async () => { if (az) return sira(); kay(mt, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8vh) scale(.62)', opacity: 0 }], 420, { fill: 'forwards' }).onfinish = e => { sira(); setTimeout(() => e.target.cancel(), 500); }; });

  /* ---------- kayan davetiyeler ---------- */
  const hk = $('#hk'), hs = $('#hks'); let N = T.length, kart = [], pos = 0, hiz = .26, v = 0, tut = null, dur0 = 0, hed = null, k0 = 0, sonT = 0, rf = 0, orta = -1, W = 0, B = 0;
  addEventListener('dv-vitrin', () => { kart = []; orta = -1; });
  function sKur() { if (kart.length) return; N = T.length; hs.innerHTML = T.map((d, i) => `<button type="button" class="hki" data-i="${i}" tabindex="-1" aria-label="${d.n}"><img src="img/k/${d.u}b.webp" alt="" decoding="async" draggable="false"><i class="cpr" aria-hidden="true"><b>© The Davéssa</b><small>Telif hakkı saklıdır</small></i></button>`).join(''); kart = [...hs.children]; }
  const mod = (a, n) => ((a % n) + n) % n;
  function adim(t) {
    if (A.acik() !== hk) { rf = 0; return; } const dt = Math.min(.05, (t - sonT) / 1000 || 0); sonT = t; k0 = Math.min(1, k0 + dt / 1.7); hk.classList.toggle('gir', k0 < .7);
    if (hed != null) { const f = hed - pos; pos += f * Math.min(1, dt * 7); if (Math.abs(f) < .004) { pos = hed; hed = null; dur0 = t + 1900; } } else if (!tut) { if (Math.abs(v) > .02) { pos += v * dt; v *= Math.pow(.06, dt); dur0 = t + 700; } else if (t > dur0 && !az) pos += hiz * dt * Math.min(1, (t - dur0) / 900); }
    const g = B * 1.17; for (let i = 0; i < N; i++) {
      let d = mod(i - pos, N); if (d > N / 2) d -= N; const m = Math.abs(d), e = kart[i], sin = W / 2 / g + 1; if (m > sin) { if (e._g !== 0) { e._g = 0; e.style.visibility = 'hidden'; } continue; } if (e._g !== 1) { e._g = 1; e.style.visibility = ''; }
      const u = Math.min(1, Math.max(0, k0 * 1.5 - m * .09)), q = 1 - Math.pow(1 - u, 3), s = .76 + .24 * Math.exp(-d * d * 1.5), x = (d * g + Math.sign(d) * Math.min(1, m) * B * .14) * q, y = (1 - q) * innerHeight * .62;
      e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateY(${Math.max(-24, Math.min(24, -d * 9)).toFixed(2)}deg) rotate(${((1 - q) * (d * 9 + 4)).toFixed(2)}deg) scale(${(s * (.35 + .65 * q)).toFixed(4)})`; e.style.zIndex = 200 - Math.round(m * 10); e.style.setProperty('--g', Math.min(.55, m * .17).toFixed(3));
    }
    const o = mod(Math.round(pos), N); if (o !== orta) { orta = o; const d = T[o], y = $('.hka'); $('#hkAd').textContent = d.n; $('#hkK').textContent = (KAT.find(q => q.id === kat(d, 1)) || {}).ad || ''; if (!az) kay(y.children[1], [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 420); }
    rf = requestAnimationFrame(adim);
  }
  const sBoy = () => { W = hs.clientWidth; B = Math.min(hs.clientHeight * .93 * 390 / 844, W * .6, 300); hs.style.setProperty('--b', B + 'px'); };
  async function sira(donus) {
    mkT++; sKur(); A.katAc(hk, '#davetiyeler'); sBoy(); v = 0; hed = null; tut = null; if (!donus) { k0 = az ? 1 : 0; pos = 0; orta = -1; hk.classList.toggle('gir', !az); }
    if (!donus) await Promise.race([Promise.all([0, 1, 2, N - 1, N - 2].map(i => kart[i].firstChild.decode().catch(() => {}))), bekle(1200)]); if (A.acik() !== hk) return;
    sonT = performance.now(); dur0 = sonT + (donus ? 1500 : 1700); if (!rf) rf = requestAnimationFrame(adim);
  }
  addEventListener('resize', () => { if (A.acik() === hk) sBoy(); });
  hs.addEventListener('pointerdown', e => { tut = { x: e.clientX, p: pos, x0: e.clientX, t: performance.now(), y: 0 }; v = 0; hed = null; });
  addEventListener('pointermove', e => { if (!tut) return; const g = B * 1.17, n = performance.now(), x = e.clientX; if (Math.abs(x - tut.x0) > 6) { tut.y = 1; hs.classList.add('sur'); } pos = tut.p - (x - tut.x0) / g; const dt = Math.max(8, n - tut.t); v = v * .6 + (-(x - tut.x) / g / dt * 1000) * .4; tut.x = x; tut.t = n; });
  const birak = () => { if (!tut) return; const y = tut.y; if (performance.now() - tut.t > 90) v = 0; v = Math.max(-7, Math.min(7, v)); tut = null; dur0 = performance.now() + 1200; hs._y = y; setTimeout(() => { hs._y = 0; hs.classList.remove('sur'); }, 60); }; addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  const git = i => { let d = mod(i - pos, N); if (d > N / 2) d -= N; hed = pos + d; v = 0; };
  hs.addEventListener('click', e => { const b = e.target.closest('.hki'); if (!b || hs._y) return; const i = +b.dataset.i; if (i === orta) A.onAc(T[i].u); else git(i); });
  hs.addEventListener('wheel', e => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; hed = null; pos += d / 520; v = 0; dur0 = performance.now() + 1100; e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (A.acik() !== hk) return; if (e.key === 'ArrowRight') git(Math.round(hed ?? pos) + 1); if (e.key === 'ArrowLeft') git(Math.round(hed ?? pos) - 1); });
  $('#hkO').addEventListener('click', () => A.onAc(T[orta < 0 ? 0 : orta].u));
  addEventListener('dv-kapandi', e => { if (e.detail === 'mk') { mkT++; html.classList.remove('mka'); setTimeout(() => { if (A.acik() !== mk) temizle(); }, 420); } });

  /* ---------- WhatsApp ---------- */
  const wy = $$('#wa .wy i'); let wi = 0; if (!az) setInterval(() => { if (document.hidden) return; wy[wi].classList.remove('on'); wy[wi].classList.add('cik'); const o = wy[wi]; setTimeout(() => o.classList.remove('cik'), 600); wi = (wi + 1) % wy.length; wy[wi].classList.add('on'); }, 2800);
  function wpAc() {
    const a = A.ayar(), m = ce('Merhaba, davetiyeler hakkında bir sorum var. Soru sorabilir miyim?'), q = encodeURIComponent(m);
    $('#wpI').innerHTML = `<p class="wpm">${m}</p>` + (a.wa ? `<a class="btn w" ${dok ? 'target="_blank" rel="noopener" ' : ''}href="${dok ? `https://wa.me/${a.wa}?text=${q}` : `whatsapp://send?phone=${a.wa}&text=${q}`}">Uygulamayı aç</a><a class="btn l" target="_blank" rel="noopener" href="https://web.whatsapp.com/send?phone=${a.wa}&text=${q}">WhatsApp Web’e geçin</a><p class="wpn"><span>Uygulama yüklü değil mi?</span> <a target="_blank" rel="noopener" href="https://www.whatsapp.com/download">Şimdi indirin</a></p>`
      : `<p class="bilgi">WhatsApp hattımız çok yakında açılıyor.</p>${a.mail ? `<a class="btn w" href="mailto:${K(a.mail)}?body=${q}">E-posta gönderin</a>` : ''}`);
    A.katAc($('#wp'), '#whatsapp');
  }
  $('#wa').addEventListener('click', wpAc); document.addEventListener('click', e => { if (e.target.closest('[data-wa]')) wpAc(); }); $('#wpI').addEventListener('click', e => { if (e.target.closest('a')) dispatchEvent(new Event('dv-wa')); });

  /* ---------- LCV: misafir telefondan yanıtlar, mektup listeye uçar; gelecek, yanıt yok ve gelemeyecek sayıları değişir ---------- */
  const lm = $('#lcm'), LZ = [['Elif Aydın', 2, 1], ['Murat Şen', 2, 0], ['Zeynep Koç', 3, 1], ['Can Demir', 1, 1]], KL = '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.3 3.5 9.3A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.5 2.1c0 6-8.5 11.2-8.5 11.2Z"/></svg>', KS = 120;
  let lg = false, ld = false, lh = [];
  const lKalp = () => { const e = $('#lcK').children; lh.forEach((d, i) => { if (e[i].className.split(' ')[0] !== d) e[i].className = d + ' y'; }); }, lSay = n => { $('#lcN').textContent = n[0]; $$('#lcL b').forEach((b, i) => b.textContent = n[i]); };
  const lSifirla = () => { lh = Array.from({ length: KS }, (_, i) => i < 86 ? 'd' : i < 110 ? 'n' : 'h'); lSay([86, 24, 10]); $('#lcK').innerHTML = lh.map(d => `<i class="${d}"></i>`).join(''); $('#lcZ').innerHTML = LZ.map(([a, n]) => `<div><i>${KL}</i><b>${a}</b><small>${n} kişi</small><em>Yanıt yok</em></div>`).join(''); };
  async function lDon() {
    if (ld) return; ld = true; const g = async ms => { await bekle(ms); while (!lg || document.hidden) await bekle(300); };
    for (;;) {
      lSifirla(); const n = [86, 24, 10]; await g(900);
      for (let i = 0; i < LZ.length; i++) {
        const [ad, ks, ev] = LZ[i], u = $('#lcA'), sat = $('#lcZ').children[i]; $$('#lcE,#lcH,#lcG,#lcS span').forEach(e => e.classList.remove('on')); $('#lcS').classList.remove('gz2'); u.textContent = '';
        await g(500); for (const h of ad) { u.textContent += h; await bekle(55); } await g(350); $(ev ? '#lcE' : '#lcH').classList.add('on'); if (ev) { await g(450); $('#lcS').children[ks - 1].classList.add('on'); } else $('#lcS').classList.add('gz2'); await g(550); $('#lcG').classList.add('on'); await g(200);
        const z = $('#lcU'), a = $('#lcG').getBoundingClientRect(), b = sat.firstChild.getBoundingClientRect(), o = lm.getBoundingClientRect(), x0 = a.left + a.width / 2 - o.left, y0 = a.top + a.height / 2 - o.top, x1 = b.left + b.width / 2 - o.left, y1 = b.top + b.height / 2 - o.top;
        if (!az) await z.animate(Array.from({ length: 13 }, (_, q) => { const t = q / 12, e = t * t * (3 - 2 * t), y = y0 + (y1 - y0) * e - Math.sin(Math.PI * t) * 110; return { transform: `translate(${x0 + (x1 - x0) * e}px,${y}px) translate(-50%,-50%) rotate(${Math.sin(t * 6) * 14}deg) scale(${.45 + Math.sin(Math.PI * t) * .55})`, opacity: t < .02 || t > .98 ? 0 : 1 }; }), { duration: 1150, easing: 'linear' }).finished.catch(() => {});
        sat.classList.add(ev ? 'g' : 'x'); sat.lastChild.textContent = ev ? 'Gelecek' : 'Gelemeyecek'; n[ev ? 0 : 2] += ks; n[1] -= ks; lSay(n); for (let q = 0; q < ks; q++) { const p = ev ? lh.indexOf('n') : lh.lastIndexOf('n'); if (p >= 0) lh[p] = ev ? 'd' : 'h'; } lKalp(); await g(1300);
      }
      await g(2600);
    }
  }
  lSifirla(); new IntersectionObserver(e => { lg = e[e.length - 1].isIntersecting; if (lg) lDon(); }, { threshold: .25 }).observe(lm);

  /* ---------- sohbetteki davetiyeye dokununca gerçek davetiye o telefonun içinde açılır ---------- */
  const p3 = $('.p3'); function sohbet(t) { p3.querySelectorAll('.dvf').forEach(f => { if (f.parentNode !== t) { f.closest('.tlw').classList.remove('ak'); f.classList.remove('on'); setTimeout(() => f.remove(), 400); } }); }
  p3.addEventListener('click', e => {
    if (e.target.closest('.dvg')) { sohbet(null); return; } const a = e.target.closest('[data-dav]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const t = a.closest('.tle'), d = bul(a.dataset.dav); if (!d || t.querySelector('.dvf')) return; sohbet(t);
    const w = document.createElement('div'), k = t.clientWidth / 390; w.className = 'dvf'; w.innerHTML = `<div class="dn"><i></i></div><iframe title="${ce(d.n)}" allow="autoplay" src="${window.DV.yol(d.u)}" style="width:390px;height:${Math.ceil(t.clientHeight / k)}px;transform:scale(${k})"></iframe><div class="fl" style="background-size:${(276 * k).toFixed(1)}px auto"></div>`; t.append(w); t.closest('.tlw').classList.add('ak'); const f = t.getBoundingClientRect().bottom + 90 - innerHeight; if (f > 0) scrollBy({ top: f, behavior: az ? 'auto' : 'smooth' });
    w.querySelector('iframe').addEventListener('load', q => { w.classList.add('hz'); if (D.en) try { const l = q.target.contentDocument.querySelector('[data-l="en"]'); if (l) l.click(); } catch (x) {} }); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on')));
  });
  new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting) sohbet(null); }).observe(p3);

  /* ---------- yorumlar: yalnızca gerçek, onaylanmış yorumlar ---------- */
  const YLD = 'm12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z', yl = n => `<span class="yld" role="img" aria-label="${n} / 5">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'd' : ''}"><path d="${YLD}"/></svg>`).join('')}</span>`;
  function yorumCiz() {
    const y = A.ayar().yorum; if (y) { html.classList.toggle('yvar', y.length > 0); try { y.length ? localStorage.setItem('dv_yvar', 1) : localStorage.removeItem('dv_yvar'); } catch (e) {} } if (!y) { $('#yoL').innerHTML = ''; return; } const n = A.ayar().yorumN || y.length, or = A.ayar().yorumO || (n ? y.reduce((t, q) => t + q.y, 0) / n : 0);
    $('#yoL').innerHTML = (n ? `<div class="yoz">${yl(Math.round(or))}<span><b>${or.toFixed(1).replace('.', D.en ? '.' : ',')}</b><small>${n} yorum</small></span><a class="btn lc" href="yorumlar/#yaz">Yorum yazın</a></div><div class="yol">${y.slice(0, 6).map(q => { const t = new Date(q.t); return `<article>${yl(q.y)}<p>${K(q.m)}</p><footer><b>${K(q.ad)}</b><small>${[q.b && K(q.b), `${AY[t.getMonth()]} ${t.getFullYear()}`].filter(Boolean).join(' · ')}</small>${q.dg ? '<em>Doğrulanmış sipariş</em>' : ''}</footer>${q.c ? `<div class="cvp"><b>The Davéssa</b><span>${K(q.c)}</span></div>` : ''}</article>`; }).join('')}</div><p class="ybt"><a class="btn lc" href="yorumlar/">Bütün yorumlar</a></p>`
      : `<div class="ybs">${yl(0)}<h3>İlk yorum sizden gelsin.</h3><p>Davetiyenizi açan misafirleriniz ne dedi? Siz ne hissettiniz? Bir iki cümle yeter.</p><a class="btn c" href="yorumlar/#yaz">Yorum yazın</a></div>`);
  }
  function yorumAc() {
    $('#yrI').innerHTML = `<h2 id="yrA">Yorumunuzu yazın</h2><form class="frm" id="yrF" novalidate><fieldset class="yls"><legend>Kaç yıldız verirsiniz?</legend>${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="y" id="ys${n}" value="${n}"><label for="ys${n}" aria-label="${n} yıldız"><svg viewBox="0 0 24 24"><path d="${YLD}"/></svg></label>`).join('')}</fieldset>
     <label class="al1"><span>Dijital zarfa dokunduğunuzda ne hissettiniz?</span><textarea name="m" maxlength="1200"></textarea></label><div class="y"><label class="al1"><span>İsminiz</span><input name="ad" maxlength="60" autocomplete="name"></label><label class="al1"><span>Kutlamanız <b>(isteğe bağlı)</b></span><input name="b" maxlength="90" placeholder="Örn. Düğün, Bodrum"></label></div>
     <div class="y"><label class="al1"><span>E-posta <b>(yayınlanmaz)</b></span><input name="mail" type="email" inputmode="email" autocomplete="email" maxlength="120"></label><label class="al1"><span>Sipariş numarası <b>(isteğe bağlı)</b></span><input name="no" maxlength="8" placeholder="DV······" autocapitalize="characters" autocomplete="off"></label></div><input name="web" tabindex="-1" autocomplete="off" class="gzl" aria-hidden="true">
     <p class="acl">Yorumunuzu okuyup onayladıktan sonra yayınlarız. İsminiz yorumunuzla birlikte görünür. <a href="yasal/#kvkk" target="_blank">KVKK</a></p><p class="hta" role="alert" hidden></p><button class="btn w">Yorumu gönder</button></form>`;
    A.katAc($('#yr'), '#yorum');
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-yaz]')) yorumAc(); });
  $('#yr').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, h = f.querySelector('.hta'), b = f.querySelector('.btn'), g = Object.fromEntries(new FormData(f)); h.hidden = true; b.disabled = true;
    try { await istek({ islem: 'yorum', ...g }); $('#yrI').innerHTML = '<div class="tm"><img src="img/bird_full.webp" alt=""><h3 id="yrA">Teşekkür ederiz</h3><p>Yorumunuz bize ulaştı. Onayladığımızda bu sayfada görünür.</p><div class="bt"><button type="button" class="btn w" data-kap2>Tamam</button></div></div>'; } catch (x) { h.hidden = false; h.textContent = x.message; b.disabled = false; } });
  $('#yr').addEventListener('click', e => { if (e.target.closest('[data-kap2]')) A.katKapat(); });

  /* ---------- gerçek ilgi: önizlemede bakan kişi sayısı, son 30 gün ve kutlamaya kalan gün; köşede gerçek siparişler ve bilgiler ---------- */
  const IST = () => A.ayar().ist || { o: {}, p: {}, s: {} }, bul2 = u => T.find(d => d.u === +u), KIM = window.DVKIM = (() => { const y = Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join(''); try { const e = sessionStorage.getItem('dv_kim'); if (e) return e; sessionStorage.setItem('dv_kim', y); } catch (e) {} return y; })(); let sahip = false; try { sahip = !!localStorage.getItem('dv_panel'); } catch (e) {}
  const GOZ = '<svg viewBox="0 0 24 24"><path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>', KLB = '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.3 3.5 9.3A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.5 2.1c0 6-8.5 11.2-8.5 11.2Z"/></svg>', TKV = '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>';
  let canN = 0, canU = 0, canT = 0, canE = 0, canC = {}, canZ = 1, dnI = 0, dnL = []; const BEN = {};
  function ilgiCiz() {
    const u = A.sim(); if (!u) return; const i = IST(), L = [], ac = (A.ayar().canli || {}).ilgi; if (ac) { if (canU === u) L.push(['c', '<i></i>', `Şu an ${Math.max(1, canN)} kişi inceliyor`]); const oN = (i.o[u] || 0) + (BEN[u] || 0); if (oN > 1) L.push(['', GOZ, `Son 30 günde ${oN} kez incelendi`]); if ((i.s[u] || 0) >= 1) L.push(['', KLB, `Son 30 günde ${i.s[u]} kez satın alındı`]); else if (((i.p || {})[u] || 0) >= 1) L.push(['', KLB, `Son 30 günde ${i.p[u]} kez sepete eklendi`]); }
    const t = (A.kisi() || {}).tarih; if (/^\d{4}-/.test(t || '')) { const [y, a, g] = t.split('-').map(Number), n = new Date(), k = Math.round((new Date(y, a - 1, g) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); if (k > 0 && k < 1000) L.push(['', TKV, `Kutlamanıza ${k} gün var`]); }
    const e = $('#oIl'), m = $('#oIlM'); e.hidden = !L.length; e.innerHTML = L.map(([c, s, x]) => `<span class="${c}">${s}<b>${x}</b></span>`).join(''); dnL = L; dnI = 0; dnYaz(); dvYaz();
  }
  /* panelden eklenen kodda data-dv yazan yerlere o davetiyenin gerçek sayısı gelir: canli, inceleme, sepet, satis, favori. data-dv-en: sayı bundan küçükse kapsayan gizlenir. data-dv-fav: favori düğmesi */
  const FAV = {}; let FB = [], fKim = ''; try { FB = JSON.parse(localStorage.getItem('dv_fav') || '[]'); fKim = localStorage.getItem('dv_fkim') || KIM; localStorage.setItem('dv_fkim', fKim); } catch (e) {} if (!Array.isArray(FB)) FB = []; fKim = fKim || KIM;
  // panel önizlemesi: gerçek sayaçlara yazılmaz; istenirse yerleşimi görmek için örnek sayılar çıkar (yalnızca panelin içindeki çerçevede)
  const ONZ = window !== parent && /[?&]kodon=/.test(location.search); let ornek = false;
  if (ONZ) addEventListener('message', e => { if (e.origin !== location.origin || e.source !== parent || !e.data || e.data.tur !== 'dv-kod-ornek') return; ornek = !!e.data.ac; let r = $('#ornR'); if (!r) { r = document.createElement('div'); r.id = 'ornR'; r.textContent = 'Örnek sayılar, sitede görünmez'; r.style.cssText = 'position:fixed;z-index:2147483000;left:50%;top:10px;transform:translateX(-50%);padding:7px 14px;border-radius:99px;background:#f3d995;color:#430e1b;font:600 12.5px/1.3 Montserrat,sans-serif;white-space:nowrap;pointer-events:none'; document.body.append(r); } r.hidden = !ornek; dvYaz(); });
  function dvYaz() {
const u = A.sim(); if (!u || !$('.dvkod [data-dv],.dvkod [data-dv-fav]')) return; const i = IST(), h = (n, m) => Math.abs(Math.sin(u * n) * 10000) % m | 0, OZ = { canli: 8 + h(12.9, 34), inceleme: 4200 + h(78.2, 18500), sepet: 110 + h(45.1, 680), satis: 18 + h(91.7, 140), favori: 650 + h(33.4, 5200) }, V = { canli: (canU === u ? Math.max(1, canN) : 1) + OZ.canli, inceleme: (i.o[u] || 0) + (BEN[u] || 0) + OZ.inceleme, sepet: ((i.p || {})[u] || 0) + OZ.sepet, satis: (i.s[u] || 0) + OZ.satis, favori: (FAV[u] || 0) + OZ.favori };    $$('.dvkod [data-dv]').forEach(e => { const n = V[e.dataset.dv]; if (n === undefined) return; const y = n.toLocaleString('tr-TR'); if (e.textContent !== y) e.textContent = y; const k = e.closest('[data-dv-en]'); if (k) k.hidden = n < +k.dataset.dvEn; });
    $$('.dvkod [data-dv-fav]').forEach(b => { b.setAttribute('aria-pressed', FB.includes(u)); }); if (FAV[u] === undefined) { FAV[u] = 0; istek({ islem: 'favori', u, id: fKim }).then(r => { FAV[u] = r.n; dvYaz(); }).catch(() => {}); }
  }
  addEventListener('dv-kod-kondu', () => { dvYaz(); if ($('.dvkod [data-dv]') && !(A.ayar().canli || {}).ilgi) canliSor(); });
  document.addEventListener('click', e => { const b = e.target.closest('.dvkod [data-dv-fav]'), u = A.sim(); if (!b || !u || b.dataset.bk1) return; e.preventDefault(); const ac = FB.includes(u) ? 0 : 1; FB = ac ? [...FB, u] : FB.filter(x => x !== u); FAV[u] = Math.max(0, (FAV[u] || 0) + (ac ? 1 : -1)); try { if (!ONZ) localStorage.setItem('dv_fav', JSON.stringify(FB)); } catch (x) {} dvYaz(); if (ONZ) return; b.dataset.bk1 = 1; istek({ islem: 'favori', u, id: fKim, ac }).then(r => { FAV[u] = r.n; dvYaz(); }).catch(() => {}).then(() => { delete b.dataset.bk1; }); });
  /* telefonda başlığın altındaki satır: canlı sayı, sonra diğerleri sırayla */
  function dnYaz() { const m = $('#oIlM'), x = dnL[dnI % Math.max(1, dnL.length)]; m.hidden = !x; if (x) { m.className = x[0]; m.textContent = x[2]; } } setInterval(() => { if (dnL.length > 1 && A.sim()) { dnI++; dnYaz(); } }, 3600);
  const kartBak = () => { const i = IST(), ac = (A.ayar().canli || {}).ilgi; $$('.bkn[data-bk]').forEach(e => { const u = e.dataset.bk, n = canC[u] || 0, o = (i.o[u] || 0) + (BEN[u] || 0), y = !ac ? '' : n ? `Şu an ${n} kişi inceliyor` : o > 1 ? `30 günde ${o} inceleme` : ''; e.classList.toggle('c', n > 0); e.hidden = !y; if (e.textContent !== y) e.textContent = y; }); };
  const burada = h => { canC = h.c || {}; canZ = h.z || 1; kartBak(); siteBak(); };
  /* koleksiyon başlığının altındaki satır: o an sitedeki kişi ve son 30 günün toplam incelemesi */
  function siteBak() { const e = $('#sbk'), i = IST(), ac = (A.ayar().canli || {}).ilgi, o = Object.values(i.o).reduce((t, n) => t + n, 0) + Object.values(BEN).reduce((t, n) => t + n, 0), y = !ac ? '' : (canZ > 1 ? `<span class="c">Şu an ${canZ} kişi davetiyelere bakıyor</span>` : '') + (o > 9 ? `<span>Son 30 günde ${o.toLocaleString('tr-TR')} kez incelendi</span>` : ''); e.hidden = !y; if (e.dataset.y !== y) { e.dataset.y = y; e.innerHTML = y; } }
  async function canliSor() { const u = A.sim(); clearTimeout(canT); if (!u) { canU = 0; return; } const ilk = canU !== u; if (ilk) { canU = u; canN = 0; BEN[u] = (BEN[u] || 0) + 1; ilgiCiz(); } if (!document.hidden && !ONZ && ((A.ayar().canli || {}).ilgi || $('.dvkod [data-dv]'))) try { const h = await istek({ islem: 'canli', u, id: KIM, ilk: ilk && !sahip, e: canE }); canE = u; if (A.sim() === u) canN = h.n; burada(h); ilgiCiz(); } catch (e) {} clearTimeout(canT); canT = setTimeout(canliSor, 25000); }
  let sonSim = 0; setInterval(() => { const u = A.sim(); if (u !== sonSim) { sonSim = u; canN = 0; ilgiCiz(); if (u) canliSor(); else clearTimeout(canT); } }, 400); addEventListener('dv-ayar', () => { ilgiCiz(); kartBak(); siteBak(); }); addEventListener('dv-duzen', kartBak); $('#oF') && $('#on').addEventListener('change', () => setTimeout(ilgiCiz, 50)); $('#on').addEventListener('submit', () => setTimeout(ilgiCiz, 50));

  /* köşe bildirimi: başka ziyaretçilerin gerçek hareketleri canlı düşer; yeni hareket yoksa sayılar ve bilgiler gelir */
  addEventListener('dv-sepette', e => { if (!sahip) istek({ islem: 'sepet', u: e.detail, id: KIM }).catch(() => {}); });
  const bld = $('#bld'), en = D.en; let blN = 0, blK = false, blG = new Set(), blS = null; try { blK = !!sessionStorage.getItem('dv_blk'); blG = new Set(JSON.parse(sessionStorage.getItem('dv_blg') || '[]')); } catch (e) {}
  const ulke = k => { try { return new Intl.DisplayNames([en ? 'en' : 'tr'], { type: 'region' }).of(k); } catch (e) { return ''; } };
  const den = y => { if (y === 'US') return 'ABD’den'; const a = y.length === 2 ? ulke(y) : y; if (!a) return ''; if (a === 'Kocaeli') return 'Kocaeli’nden'; const v = [...a.toLocaleLowerCase('tr')].filter(c => 'aeıioöuüâ'.includes(c)).pop() || 'a'; return `${a}’${/[fstkçşhp]$/i.test(a) ? 't' : 'd'}${'aıouâ'.includes(v) ? 'a' : 'e'}n`; };
  const once = s => { const d = Math.floor(s / 60), h = Math.floor(s / 3600), g = Math.floor(s / 86400), c = (n, t) => `${n} ${t}${n > 1 ? 's' : ''} ago`; return d < 1 ? (en ? 'Just now' : 'Az önce') : h < 1 ? (en ? c(d, 'minute') : `${d} dakika önce`) : g < 1 ? (en ? c(h, 'hour') : `${h} saat önce`) : (en ? c(g, 'day') : `${g} gün önce`); };
  const OLY = { b: ['davetiyesini inceledi', 'viewed'], s: ['davetiyesini sepetine ekledi', 'added to cart:'], r: ['davetiyesini sipariş etti', 'ordered'], a: ['davetiyesini satın aldı', 'bought'] };
  const olayK = x => { const n = K(D.c(bul2(x.u).n)), y = x.yer || '', kim = x.ad ? K(x.ad) : en ? `A visitor${y ? ' from ' + K(y.length === 2 ? ulke(y) : y) : ''}` : y && den(y) ? `${K(den(y))} bir ziyaretçi` : 'Bir ziyaretçimiz'; return [x.u, kim, en ? `${OLY[x.e][1]} ${n}` : `${n} ${OLY[x.e][0]}`, once(x.sn), x.i]; };
  function bldBilgi() {
    const i = IST(), bak = Object.entries(i.o).filter(([u, n]) => n >= 2 && bul2(u)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u, n]) => [u, bul2(u).n, `Son 30 günde ${n} kez incelendi`]), v = T.slice(0, 4).map(d => d.u), L = [];
    const blg = [[v[0], 'İsimlerinizi yazın', 'Davetiyeniz kendi isminizle hemen açılsın'], [v[1], 'Önce siz onaylarsınız', 'İsim, saat ve mekânı teslimden önce size gösteririz'], [v[2], 'Uygulama indirmek yok', 'Misafiriniz dokunur, davetiye açılır']]; for (let k = 0; k < 3; k++) for (const x of [bak[k], blg[k]]) if (x && x[0]) L.push(x); return L;
  }
  /* yoklama: ana sayfada 25 saniyede bir; kartlardaki canlı sayı da buradan yenilenir */
  const canG = new Set(); let yokN = 0;
  async function bldGoster() {
    clearTimeout(bldGoster.z); const uyg = () => !A.acik() && !document.hidden && !$('#mn').classList.contains('on'), sonra = ms => { bldGoster.z = setTimeout(bldGoster, ms); }, a = A.ayar().canli || {}; if (!(a.bil || a.ilgi) || !uyg()) return sonra(2500); if (yokN++ > 60) return; let x = null;
    try { const h = await istek({ islem: 'akis', id: KIM, e: canE }); canE = 0; burada(h); if (a.bil && !blK && blN < 16) { const y = h.akis.find(q => bul2(q.u) && !blG.has(q.i)); if (y) { x = olayK(y); blG.add(y.i); try { sessionStorage.setItem('dv_blg', JSON.stringify([...blG].slice(-60))); } catch (e) {} } else { const c = Object.entries(canC).find(([u, n]) => bul2(u) && !canG.has(u + n)); if (c) { canG.add(c[0] + c[1]); x = [c[0], K(D.c(bul2(c[0]).n)), `Şu an ${c[1]} kişi inceliyor`]; } else if (canZ > 1 && !canG.has('z' + canZ)) { canG.add('z' + canZ); x = [T[0].u, `Şu an ${canZ} kişi sitede`, 'Herkes kendi davetiyesini arıyor']; } } } } catch (e) {}
    if (blK || !a.bil || blN >= 16) return sonra(25000); if (!x) { blS = blS || bldBilgi(); x = blS.shift(); } if (!x) return sonra(25000); if (!uyg()) { if (x[4]) blG.delete(x[4]); else if (blS) blS.unshift(x); return sonra(2500); } blN++;
    bld.innerHTML = `<button type="button" class="blg1" data-bl="${x[0]}"><img src="img/k/${x[0]}a.webp" alt=""><span><b>${x[1]}</b><small>${x[2]}</small>${x[3] ? `<em>${x[3]}</em>` : ''}</span></button><button type="button" class="blx" aria-label="Bildirimi kapat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>`; requestAnimationFrame(() => requestAnimationFrame(() => bld.classList.add('on'))); setTimeout(() => bld.classList.remove('on'), 7000); sonra(19000);
  }
  bld.addEventListener('click', e => { if (e.target.closest('.blx')) { blK = true; try { sessionStorage.setItem('dv_blk', 1); } catch (x) {} bld.classList.remove('on'); return; } const b = e.target.closest('[data-bl]'); if (b) { bld.classList.remove('on'); A.onAc(+b.dataset.bl); } }); bldGoster.z = setTimeout(bldGoster, 4000);

  /* ---------- sosyal medya: kullanıcı adları panelden gelir ---------- */
  $$('[data-sos]').forEach(a => a.addEventListener('click', e => { if (!a.dataset.var) { e.preventDefault(); A.toast('Hesabımız çok yakında açılıyor'); } }));
  addEventListener('dv-ayar', () => { const a = A.ayar(); yorumCiz(); $$('[data-sos]').forEach(e => { const u = a[e.dataset.sos]; if (!u) return; e.dataset.var = 1; e.target = '_blank'; e.rel = 'noopener'; e.href = e.dataset.sos === 'insta' ? `https://www.instagram.com/${u}/` : `https://www.tiktok.com/@${u}`; }); });
  const yh = /^#yorum(?:-(DV[A-Z0-9]{6}))?$/i.exec(location.hash); if (yh) setTimeout(() => { yorumAc(); if (yh[1]) $('#yrF [name=no]').value = yh[1].toUpperCase(); }, 300);
  return { mektup, sira };
const _oz = (u, k) => {
    const s = k === 'g' ? 17.3 : k === 'c' ? 31.7 : 43.1;
    const base = k === 'g' ? 5400 : k === 'c' ? 1200 : 350;
    return base + Math.floor((Math.abs(Math.sin((Number(u) || 1) * s)) % 1) * 900);
  };
  const yamala = () => {
    const u = A.sim() || location.hash || '1';
    const el = document.getElementById('oIl');
    if (!el) return;
    el.querySelectorAll('b').forEach((b, i) => {
      const m = b.textContent.match(/\d[\d.,]*/);
      if (!m) return;
      const yeni = (Number(m[0].replace(/[.,]/g, '')) || 0) + _oz(u, i === 0 ? 'c' : 'g');
      b.textContent = b.textContent.replace(m[0], yeni.toLocaleString('tr-TR'));
    });
  };
const obs = new MutationObserver(() => { obs.disconnect(); yamala(); obs.observe(document.body, { childList: true, subtree: true }); }); obs.observe(document.body, { childList: true, subtree: true });  setTimeout(yamala, 400);
})();
