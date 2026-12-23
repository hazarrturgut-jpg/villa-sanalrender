// Beyaz bölümlerde durmadan yağan küçük bordo kalpler ve sipariş onayında yağan mektuplar.
// Her zaman yazıların arkasında kalır, bir yazıya gelince silinir, fareden ve parmaktan kaçar. Görünmediği yerde durur.
window.DVKALP = (() => {
  'use strict';
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const kalp = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 6, 0, 60); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(32, 58); x.bezierCurveTo(6, 40, 3, 27, 3, 20); x.bezierCurveTo(3, 9, 11, 4, 18, 4); x.bezierCurveTo(25, 4, 30, 8, 32, 14); x.bezierCurveTo(34, 8, 39, 4, 46, 4); x.bezierCurveTo(53, 4, 61, 9, 61, 20); x.bezierCurveTo(61, 27, 58, 40, 32, 58); x.fill(); return c; };
  /* yazıların satır satır yeri; kaydırma payı eklenmiş hâlde saklanır */
  function yerler(kok, sec, ky, ox, oy) {
    const L = [], r = document.createRange(); for (const e of kok.querySelectorAll(sec)) { if (!e.offsetParent) continue;
      if (/^(BUTTON|IMG|INPUT|A|DIV)$/.test(e.tagName) && !e.closest('p')) { const q = e.getBoundingClientRect(); L.push([q.left - ox, q.top - oy + ky, q.right - ox, q.bottom - oy + ky]); continue; }
      r.selectNodeContents(e); for (const q of r.getClientRects()) if (q.width > 3 && q.height > 5) L.push([q.left - ox, q.top - oy + ky, q.right - ox, q.bottom - oy + ky]); } return L;
  }
  /* cv: tuval · olc(): [genişlik, yükseklik] · yazi(): yerler · kay(): o anki kaydırma · resim: çizilecekler · boy: [en küçük, en büyük] */
  function kur({ cv, olc, yazi, kay, resim, boy, adet, canli, hiz = 1, o = [.3, .75] }) {
    const cx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, P = [], Y = [], Z = [], acik = false, son = 0, ry = 0, rz = 0, mx = -1e4, my = -1e4, ma = 0, kare = 0;
    const yeni = ilk => { const t = Math.random() ** 1.5, r = boy[0] + t * (boy[1] - boy[0]); return { x: Math.random() * W, y: ilk ? Math.random() * H : -r - Math.random() * 60, r, i: resim[Math.random() * resim.length | 0], vx: 0, vy: 0, h: (.3 + t * .42 + Math.random() * .16) * hiz, f: Math.random() * 6.28, g: Math.random() * 6.28, fs: .006 + Math.random() * .012, gs: .012 + Math.random() * .018, a: 0, o: o[0] + Math.random() * (o[1] - o[0]) }; };
    function boyut(zor) { const [w, h] = olc(); if (!zor && w === W && Math.abs(h - H) < 130) return; W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const n = adet(W, H); while (P.length < n) P.push(yeni(true)); P.length = n; ry = 0; }
    function adim(t) {
      if (!acik) { kare = 0; return; } const dt = Math.min(2.5, (t - son) / 16.7 || 1); son = t; const k = kay();
      if (t - ry > 1400) { ry = t; Y = yazi(); rz = 0; } if (t - rz > 120) { rz = t; Z = Y.filter(q => q[4] || (q[3] - k > -40 && q[1] - k < H + 40)); if (canli) Z = Z.concat(canli(k)); } // yalnızca ekrandaki yazılar
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); const R = 130;
      for (const p of P) {
        p.f += p.fs * dt; p.g += p.gs * dt; const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (ma && d2 < R * R && d2 > 1) { const d = Math.sqrt(d2), q = (1 - d / R) ** 2; p.vx += (dx / d * 1.5 - dy / d * .5) * q * dt; p.vy += (dy / d * 1.5 + dx / d * .5) * q * dt; }
        const s = Math.pow(.95, dt); p.vx *= s; p.vy *= s; p.x += (p.vx + Math.sin(p.f) * .34) * dt; p.y += (p.vy + p.h) * dt;
        if (p.y > H + p.r * 2 || p.x < -60 || p.x > W + 60) { Object.assign(p, yeni(false)); continue; }
        let g = 1; const m = p.r * .7 + 5, y0 = p.y + k; for (const q of Z) { const y = q[4] ? p.y : y0; if (p.x > q[0] - m && p.x < q[2] + m && y > q[1] - m && y < q[3] + m) { g = 0; break; } }
        p.a += (g - p.a) * (g ? .045 : .16) * dt; if (p.a < .012) continue; if (p.a > 1) p.a = 1;
        const c = Math.cos(p.f * .7) * .42, w = .62 + .38 * Math.abs(Math.cos(p.g)), b = p.r * 2, e = p.i.height / p.i.width; // kendi çevresinde yavaşça döner
        cx.globalAlpha = p.a * p.o; cx.setTransform(dpr * Math.cos(c) * w, dpr * Math.sin(c) * w, -dpr * Math.sin(c), dpr * Math.cos(c), p.x * dpr, p.y * dpr); cx.drawImage(p.i, -b / 2, -b * e / 2, b, b * e);
      }
      cx.globalAlpha = 1; if (!az) kare = requestAnimationFrame(adim);
    }
    const it = (x, y, a) => { const q = cv.getBoundingClientRect(); mx = x - q.left; my = y - q.top; ma = a; };
    addEventListener('pointermove', e => acik && it(e.clientX, e.clientY, 1), { passive: true }); addEventListener('pointerdown', e => acik && it(e.clientX, e.clientY, 1), { passive: true });
    addEventListener('touchend', () => setTimeout(() => ma = 0, 500), { passive: true }); document.addEventListener('mouseleave', () => ma = 0); addEventListener('resize', () => acik && boyut());
    return { ac(a) { if (a === acik) return; acik = a; if (a) { boyut(true); son = 0; if (!kare) kare = requestAnimationFrame(t => { son = t; if (az) for (const p of P) p.a = 1; adim(t); }); } else { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); } }, taze() { ry = 0; } };
  }
  const RENK = () => [kalp('#8f2a40', '#5e1224'), kalp('#a34a5d', '#7a1a30'), kalp('#74182c', '#4a0f1d')];
  /* sayfadaki kalpler: beyaz bölümlerden biri ekrandayken yağar */
  function sayfa(cv, bolum, sec, canli) {
    if (!cv) return null; const L = [...document.querySelectorAll(bolum)], gor = new Set();
    const k = kur({ cv, olc: () => [innerWidth, Math.max(innerHeight, cv.clientHeight)], kay: () => scrollY, resim: RENK(), boy: [3.4, 10.5], o: [.34, .85], adet: (w, h) => Math.max(70, Math.min(170, Math.round(w * h / 8200))), canli, yazi: () => L.filter(e => gor.has(e)).flatMap(e => yerler(e, sec, scrollY, 0, 0)) });
    const bak = () => k.ac(gor.size > 0 && !document.hidden); const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? gor.add(e.target) : gor.delete(e.target)); k.taze(); bak(); }); L.forEach(e => io.observe(e));
    document.addEventListener('visibilitychange', bak); addEventListener('dv-duzen', () => k.taze()); return k;
  }
  const mktR = (f, yol) => { const i = new Image(); i.src = yol || 'img/mektup.webp'; const y = () => { if (!i.naturalWidth) return; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); f(c); }; i.complete ? y() : i.onload = y; };
  /* sepet ve sipariş onayı: kuşun gagasındaki mektuplar yağar. ic: kayan bölüm, sabit: yerinde duran yazılar */
  function mektup(cv, kok, ic, sec, sabit) {
    let k = null, is = false;
    return { ac(a) { is = a; if (!a) { if (k) k.ac(false); return; } mktR(c => { if (!is) return;
      k = k || kur({ cv, olc: () => [cv.clientWidth, cv.clientHeight], kay: () => ic.scrollTop, resim: [c], boy: [9, 17], hiz: 1.35, o: [.7, 1], adet: (w, h) => Math.max(16, Math.min(46, Math.round(w * h / 17000))), yazi: () => { const q = cv.getBoundingClientRect(); return [...yerler(ic, sec, ic.scrollTop, q.left, q.top), ...yerler(kok, sabit, 0, q.left, q.top).map(y => [...y, 1])]; } }); k.ac(true); k.taze(); }); }, taze() { if (k) k.taze(); } };
  }
  /* sepete ekleme: düğmeden mektuplar fırlar, sepet simgesine uçar. hedef yoksa havada süzülüp kaybolur */
  function patlat(yer, hedef, bitti) {
    if (az) return bitti && bitti(); mktR(im => {
      const cv = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:140;pointer-events:none'; cv.width = W * d; cv.height = H * d; document.body.append(cv);
      const x = cv.getContext('2d'), n = hedef ? 15 : 24, P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.5 + (Math.random() - .5) * .3, v = 330 + Math.random() * 330; return { x: yer.left + yer.width * (.25 + Math.random() * .5), y: yer.top + yer.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * 7, b: 26 + Math.random() * 22, g: .5 + i * .035 + Math.random() * .12, u: 0 }; });
      let t0 = 0, son = 0, vur = false; const kare = t => { if (!t0) { t0 = t; son = t; } const s = (t - t0) / 1000, dt = Math.min(.04, (t - son) / 1000); son = t; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); let kal = 0;
        for (const p of P) { let o = Math.min(1, .05 + s / .1), b = p.b;
          if (hedef && s > p.g) { if (!p.k) { p.k = 1; p.x0 = p.x; p.y0 = p.y; p.cx = (p.x + hedef.x) / 2 + (Math.random() - .5) * 160; p.cy = Math.min(p.y, hedef.y) - 40 - Math.random() * 120; p.s = .62 + Math.random() * .22; } p.u = Math.min(1, (s - p.g) / p.s); const e = p.u * p.u * (3 - 2 * p.u), q = 1 - e; p.x = q * q * p.x0 + 2 * q * e * p.cx + e * e * hedef.x; p.y = q * q * p.y0 + 2 * q * e * p.cy + e * e * hedef.y; b *= 1 - .62 * e; if (p.u >= 1) { if (!vur) { vur = true; bitti && bitti(); } continue; } }
          else { p.vy += (hedef ? 520 : 420) * dt; const f = Math.pow(.32, dt); p.vx *= f; if (p.vy > 150) p.vy = 150; p.x += (p.vx + Math.sin(s * 3 + p.r) * 30) * dt; p.y += p.vy * dt; if (!hedef) o *= Math.max(0, 1 - Math.max(0, s - 1.1) / .9); if (o <= 0) continue; }
          p.r += p.vr * dt; kal = 1; const h = b * im.height / im.width, c = Math.cos(p.r * .5) * .5; x.globalAlpha = o; x.setTransform(d * Math.cos(c), d * Math.sin(c), -d * Math.sin(c), d * Math.cos(c), p.x * d, p.y * d); x.drawImage(im, -b / 2, -h / 2, b, h); }
        if (kal && s < 4) requestAnimationFrame(kare); else { cv.remove(); if (!vur && bitti) bitti(); } }; requestAnimationFrame(kare); });
  }
  return { sayfa, mektup, patlat };
})();
