/* The Davéssa: kurdele çözülür, iki kanat ağır ağır açılır, içerideki sayfa boncuk boncuk işlenir, kırlangıç uçup yerine konar. Kapak ve sayfa ekran boyuna göre düz kumaş kısmından uzar ya da kısalır; hiçbir çizim çekilmez, kırpılmaz. */
(() => {
'use strict';
const AW = 940, AH = 1672, TK = 1.3, cl = (x, a, b) => x < a ? a : x > b ? b : x, yum = x => { x = cl(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
/* düz kumaş aralıkları: P boncuk aralığı, ek uzarken kullanılan yer, kes kısalırken çıkarılan yerler [son satır, en çok kaç boncuk] */
const KAPAK = { P: 17.08, yer: 604, kes: [[604, 5], [476, 2], [377, 1]], pay: 22 }, SAYFA = { P: 14.02, yer: 655, kes: [[655, 12]], pay: 12 };
function plan(K, Hs) { const ek = Hs - AH; if (ek >= 0) { const n = Math.round(ek / K.P); return { n, ek: n * K.P, kes: [] }; } let n = Math.max(0, Math.ceil((-ek - K.pay) / K.P)); const kes = []; for (const [y, c] of K.kes) { const q = Math.min(c, n); if (q) kes.push([y, q * K.P]); n -= q; } return { n: 0, ek: -kes.reduce((s, k) => s + k[1], 0), kes }; }
function kur(im, K, Hs) {
  const c = document.createElement('canvas'), w = c.width = Math.round(AW * TK), h = c.height = Math.round(Hs * TK), x = c.getContext('2d'), sx = im.naturalWidth / AW, p = plan(K, Hs), b = document.createElement('canvas'), bx = b.getContext('2d');
  x.imageSmoothingQuality = bx.imageSmoothingQuality = 'high';
  /* üstü yumuşak geçen dilim */
  const dilim = (s0, s1, y, f) => { const dh = (s1 - s0) * TK; b.width = w; b.height = Math.ceil(dh); bx.globalCompositeOperation = 'source-over'; bx.drawImage(im, 0, s0 * sx, im.naturalWidth, (s1 - s0) * sx, 0, 0, w, dh); if (f) { const g = bx.createLinearGradient(0, 0, 0, f * TK); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = g; bx.fillRect(0, 0, w, b.height); } x.drawImage(b, 0, y * TK); };
  const F = K.P * .9;
  if (p.n) { dilim(0, K.yer, 0, 0); const adim = 3 * K.P; for (let y = K.yer - K.P; y < K.yer + p.ek - K.P + .5; y += adim) dilim(K.yer - 4 * K.P, K.yer, y, F); dilim(K.yer - K.P, AH, K.yer + p.ek - K.P, F); }
  else if (p.kes.length) { const L = p.kes.slice().sort((a, b) => a[0] - b[0]); let kay = 0, s = 0; for (const [y, d] of L) { dilim(Math.max(0, s - F), y - d, s - kay - (s ? F : 0), s ? F : 0); kay += d; s = y; } dilim(s - F, AH, s - kay - F, F); }
  else dilim(0, AH, 0, 0);
  const alt = AH + p.ek; if (alt < Hs) x.drawImage(c, 0, Math.round((alt - 9) * TK), w, Math.round(7 * TK), 0, Math.floor((alt - 2) * TK), w, Math.ceil((Hs - alt + 2) * TK) + 1);
  /* çizimdeki bir satırın ekrandaki yeri */
  const nere = y => p.n ? (y > K.yer ? y + p.ek : y) : p.kes.reduce((q, [k, d]) => y >= k ? q - d : q, y);
  return { c, nere, ek: p.ek, yer: p.n ? K.yer : p.kes.length ? Math.max(...p.kes.map(k => k[0])) : 0 };
}
const VS = `attribute vec2 a;varying vec2 v;uniform vec4 k;uniform vec2 S;uniform float z;
/* k: menteşe x, açı, yön, bakış uzaklığı */
void main(){v=a;vec2 p=a;float w=1.;if(k.w>0.){float d=a.x-k.x;p.x=k.x+d*cos(k.y);float q=abs(d)*sin(k.y);w=(k.w-q)/k.w;}p=(p-S*.5)*z;gl_Position=vec4(p.x/S.x*2.,-p.y/S.y*2.,0.,w);}`;
const ORT = `precision highp float;varying vec2 v;uniform vec2 S;uniform sampler2D T;uniform float t;
float hs(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
/* altın boncuklar: ağır bir ışık geçişi ve tek tek parlayan taneler */
vec3 parla(vec3 c,vec2 p,float g){float al=smoothstep(.16,.42,c.r-c.b)*smoothstep(.42,.8,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.55,.15)),b=p.x*.82+p.y*.57,w=mod(t*250.,3000.)-450.,s=exp(-pow((b-w)/120.,2.));vec2 h=floor(p/17.);float y=pow(.5+.5*sin(t*(.8+1.5*hs(h+7.))+6.283*hs(h)),18.);return c+g*al*vec3(1.,.93,.74)*(s*.42*smoothstep(.3,.85,l)+y*.55*smoothstep(.62,.9,l));}
`;
const FS1 = ORT + `uniform sampler2D M,Z,J;uniform vec3 y;uniform vec2 kn;uniform float o,g,n,w;
void main(){vec2 p=v;float ic=step(y.x,p.y)*step(p.y,y.x+max(y.y,0.)),ys=p.y<y.x?p.y:p.y-y.y;vec3 m=texture2D(M,vec2(p.x/940.,ys/1672.)).rgb;vec2 d=(m.rg-128./255.)*2.*(1.-ic);d*=step(vec2(.012),abs(d));float f=m.b*6.283;
 vec2 k=vec2(d.x*6.*(sin(t*.85+f)+.35*sin(t*1.9+f*1.7)),d.y*6.*(sin(t*1.25+f)+.3*sin(t*2.3+f)));float yz=mix(ys,y.x,ic);vec3 j=texture2D(J,vec2((p.x-k.x)/940.,(yz-k.y*(1.-ic))/1672.)).rgb;float tt=j.r*4.5+(p.y<y.x?y.y:ic>.5?y.x+y.y-p.y:0.)*.002,m1_=smoothstep(0.,.2,n-tt);
 k*=m1_;vec3 c=texture2D(T,(p-k)/S).rgb;if(m1_<1.||n-tt<.7){vec3 z=texture2D(Z,p/S).rgb;float fk=dot(abs(c-z),vec3(1.)),f1=exp(-pow((n-tt-.13)/.15,2.));c=mix(z,c,m1_);c+=vec3(1.,.84,.55)*f1*smoothstep(.10,.60,fk)*.24*(1.-.55*smoothstep(.55,.95,dot(c,vec3(.333))));}
 c=parla(c,p,g);c+=j.g*w*vec3(1.,.60,.20)*(.70+.10*sin(t*1.7+p.x*.031)+.06*sin(t*4.3+p.x*.017+p.y*.02));
 float x=abs(p.x/S.x-.5)*2.;c*=mix(1.,.44+.30*(1.-x*x),1.-o);float m1=max(0.,p.x-kn.x),m2=max(0.,kn.y-p.x);c*=1.-(1.-o*o)*(.34*exp(-m1/42.)+.34*exp(-m2/42.));gl_FragColor=vec4(c,1.);}`;
const FS2 = ORT + `uniform sampler2D V,M;uniform vec4 r;uniform vec4 k;uniform float g,ka;
void main(){vec2 p=v;if(ka>0.){gl_FragColor=vec4(mix(vec3(.80,.87,.94),vec3(.55,.65,.76),sin(k.y)*.25)*(1.-.18*sin(k.y)),1.);return;}
 vec3 c=texture2D(T,p/S).rgb;float ko=0.;
 if(r.y>0.){vec2 q=vec2(p.x/940.,(p.y-r.z)/r.w);if(q.y>0.&&q.y<1.){ko=texture2D(M,q).r*r.y;c=mix(c,texture2D(V,q).rgb,ko);}}
 c=parla(c,p,g*(1.-ko));
 /* kanat ışığa döndükçe önce hafifçe parlar, sonra gölgelenir */
 float u=abs(p.x-k.x)/470.,s=sin(k.y);c*=1.+.05*s*(1.-s)*4.*u-.34*s*s-.20*s*(1.-u);gl_FragColor=vec4(c,1.);}`;
const VS3 = `attribute vec4 a;attribute vec2 b;varying vec2 u;varying float l;uniform vec2 S;void main(){u=b;l=a.w;vec2 p=a.xy+b*a.z;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);}`;
const FS3 = `precision highp float;varying vec2 u;varying float l;void main(){vec2 p=abs(u);float s=exp(-p.x*24.)*pow(max(1.-p.y,0.),2.4)+exp(-p.y*24.)*pow(max(1.-p.x,0.),2.4)+.7*exp(-dot(p,p)*60.)+.10*exp(-dot(p,p)*7.);s*=1.-smoothstep(.8,1.,max(p.x,p.y));gl_FragColor=vec4(vec3(1.,.95,.82)*min(s,1.)*l*.82,0.);}`;

/* kırlangıç: gölgesi ve kendisi; u yaprak içi konum, kanat çırpışı gövdeye dik eksende */
const VS4 = `attribute vec2 a;varying vec2 u;uniform vec2 S;uniform vec4 b;uniform vec3 d;/* b: yer, açı, boy · d: çırpış, gölge kayması */
void main(){u=a;vec2 q=a*170.667-vec2(82.5,78.2);float s0=.2425,c0=.9702;/* gövde ekseni -14° */vec2 g=vec2(q.x*c0-q.y*s0,q.x*s0+q.y*c0);g.y*=d.x;g*=b.w;float c=cos(b.z),s=sin(b.z);vec2 p=b.xy+d.yz+vec2(g.x*c-g.y*s,g.x*s+g.y*c);gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);}`;
const FS4 = `precision highp float;varying vec2 u;uniform sampler2D K;uniform vec2 h;/* h: saydamlık, gölge yumuşaklığı */
void main(){if(h.y>0.){float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=u+(vec2(float(i),float(j))-1.5)*h.y;a+=texture2D(K,clamp(q,.002,.998)).a;}gl_FragColor=vec4(vec3(.10,.12,.16)*0.,a/16.*h.x);return;}
 vec4 c=texture2D(K,u);gl_FragColor=vec4(c.rgb*c.a*h.x,c.a*h.x);}`;
/* uçuş yolu: soldan girer, sayfanın üstünden geniş bir kavis çizer, döner ve yerine konar */
const YOL = (() => { const P = [[-420, 1010], [-150, 890], [130, 770], [420, 668], [668, 520], [716, 352], [585, 232], [375, 180], [170, 128], [18, 142], [-28, 232], [22, 292], [100.5, 274], [178, 252]], L = []; for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 40; k++) { const t = k / 40, c = d => { const [a, b, e, f] = [P[i - 1][d], P[i][d], P[i + 1][d], P[i + 2][d]]; return .5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t * t * t); }; L.push([c(0), c(1), 0]); } L.push([100.5, 274, 0]); for (let i = 1; i < L.length; i++) L[i][2] = L[i - 1][2] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); const N = L[L.length - 1][2]; return x => { const s = cl(x, 0, 1) * N; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m][2] <= s ? a = m : b = m; } const f = (s - L[a][2]) / Math.max(1e-6, L[b][2] - L[a][2]); return [L[a][0] + (L[b][0] - L[a][0]) * f, L[a][1] + (L[b][1] - L[a][1]) * f]; }; })();
const UC = [.7, 3.7], ucus = x => { x = cl(x, 0, 1); return 1 - Math.pow(1 - x, 1.55) * (1 + .55 * x); };

window.Kapi = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const P1 = prog(VS, FS1), P2 = prog(VS, FS2), P3 = prog(VS3, FS3), P4 = prog(VS4, FS4), tb = gl.createBuffer(), sb = gl.createBuffer();
  gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const doku = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([169, 196, 223])); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return x; };
  const D = { kanat: doku(), sayfa: doku(), zemin: doku(), zaman: doku(), harita: doku(), film: doku(), ortu: doku(), kus: doku() }, im = {}, koy = (ad, s, f = gl.RGB) => { gl.bindTexture(gl.TEXTURE_2D, D[ad]); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, s); };
  const yukle = (ad, u) => new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { im[ad] = i; ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = er; i.src = u; });
  let filmli = 0, W = 1, H = 1, Hs = AH, dpr = 1, kis = 1, kE = 0, sE = 0, sY = 0, kN = y => y, sN = y => y, son = '';
  const boy = (w, h) => { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 3) * kis; while (w * h * dpr * dpr > 3.2e6) dpr *= .94; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * AW / w; dokular(); };
  let sabit = 0; const dokular = () => { const k = Hs.toFixed(1); if (k === son || ['sayfa', 'kanat', 'zemin', 'harita', 'zaman', 'ortu', 'bant', 'kus'].some(q => !im[q])) return; son = k; let r = kur(im.kanat, KAPAK, Hs); koy('kanat', r.c); kE = r.ek; kN = r.nere; r.c.width = 1; r = kur(im.zemin, SAYFA, Hs); koy('zemin', r.c); r.c.width = 1; r = kur(im.sayfa, SAYFA, Hs); koy('sayfa', r.c); sE = r.ek; sY = r.yer; sN = r.nere; r.c.width = 1; if (!sabit) { sabit = 1; koy('harita', im.harita); koy('zaman', im.zaman); koy('ortu', im.ortu); if (!filmli) koy('film', im.bant); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); koy('kus', im.kus, gl.RGBA); } };
  const dik = (P, x0, y0, x1, y1) => { gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(P.at.a); gl.vertexAttribPointer(P.at.a, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const bag = (P, L) => L.forEach(([u, ad], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, D[ad]); gl.uniform1i(P.u[u], i); });
  const ORTA = 470.6, EN = 120, SV = new Float32Array(6 * 6 * EN);
  /* yıldız ışıltıları çizimdeki yıldızların tam üstünde */
  let sn = 0; const tane = (x, y, r, p) => { if (p < .02 || sn >= EN) return; let o = sn++ * 36; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) { SV[o++] = x; SV[o++] = y; SV[o++] = r; SV[o++] = p; SV[o++] = i; SV[o++] = j; } };
  const tanele = () => { const n = sn; sn = 0; if (!n) return; gl.useProgram(P3.p); gl.uniform2f(P3.u.S, AW, Hs); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, n * 36), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(P3.at.a); gl.vertexAttribPointer(P3.at.a, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(P3.at.b); gl.vertexAttribPointer(P3.at.b, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.TRIANGLES, 0, n * 6); gl.disableVertexAttribArray(P3.at.b); gl.disable(gl.BLEND); };
  const yildiz = (L, N, t, g) => { for (const [x, y, r, f] of L) { const p = Math.pow(.5 + .5 * Math.sin(t * (1.1 + f * .5) + f * 9), 5) * g; tane(x, N(y), r * (.75 + .35 * p), p); } };
  /* işlemenin ucunda ve kırlangıcın ardında parlayan taneler */
  const kisa = x => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * Math.pow(x, .6)), IZ = []; for (let i = 0; i < 74; i++) { const q = (i + .5) / 74, h = i * 2.39996; IZ.push([q, Math.cos(h) * (5 + 11 * ((i * 7) % 5) / 4), Math.sin(h) * (5 + 11 * ((i * 3) % 5) / 4), 9 + 13 * ((i * 11) % 7) / 6]); }
  const dikis = (n, g) => { const ek = sE * .002, uy = Hs / AH; for (const [x, y, T0] of OPT.olay) { const T = T0 + (y < sY ? ek : 0), s = (n - T) / .55; if (s > 0 && s < 1) tane(x, sN(y), 22 + (x * 7 % 13), kisa(s) * .95 * g); }
    for (const [q, dx, dy, r] of IZ) { const w = ucus(q), s = (n - UC[0] - ek - q * UC[1]) / (.75 + .4 * (r % 3) / 3); if (s > 0 && s < 1) { const [x, y] = YOL(w); tane(x + dx, yolY(y, w) + dy + 34 * s * s, r, kisa(s) * .8 * g); } } };
  /* uzun ekranda yolun girişi de aşağı uzar, konduğu yer hep çizimdeki yeridir */
  const yolY = (y, w) => y + sE * cl((y - 300) / 700, 0, 1) * .8;
  const kus = n => { const ek = sE * .002, x = (n - UC[0] - ek) / UC[1]; if (x <= 0 || x > 1.16) return; const w = ucus(x), P = q => { const [a, b] = YOL(q); return [a, yolY(b, q)]; }, [X, Y] = P(w), A = P(Math.max(0, w - .012)), Bq = P(Math.min(1, w + .012)); let ac = Math.atan2(Bq[1] - A[1], Bq[0] - A[0]); const kon = yum((x - .80) / .20); let d = ac + .2443; d = Math.atan2(Math.sin(d), Math.cos(d)); ac = -.2443 + d * (1 - kon); const yk = 1 - kon, cir = 1 - yk * (.20 + .20 * Math.sin(n * 15.5)) * (.55 + .45 * Math.sin(n * 2.1 + 1)), bo = 1 + .22 * yk, op = x < 1.07 ? 1 : cl((1.16 - x) / .09, 0, 1);
    gl.useProgram(P4.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, D.kus); gl.uniform1i(P4.u.K, 0); gl.uniform2f(P4.u.S, AW, Hs); gl.uniform4f(P4.u.b, X, Y, ac, bo); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (yk > .01 || x < 1.07) { gl.uniform3f(P4.u.d, cir, 5 + 24 * yk, 7 + 40 * yk); gl.uniform2f(P4.u.h, (.34 - .10 * yk) * op * (x > 1 ? cl((1.07 - x) / .07, 0, 1) : 1), .012 + .034 * yk); dik(P4, 0, 0, 1, 1); }
    gl.uniform3f(P4.u.d, cir, 0, 0); gl.uniform2f(P4.u.h, op, 0); dik(P4, 0, 0, 1, 1); gl.disable(gl.BLEND); };
  /* e: kanatlar 0..1, k: kurdele, n: işlemenin saniyesi (99: bitmiş) */
  const ciz = (t, e, k, yg = 1, n = 99) => {
    gl.viewport(0, 0, cv.width, cv.height); const a = e * 1.72;
    if (e > 0) { gl.useProgram(P1.p); bag(P1, [['T', 'sayfa'], ['M', 'harita'], ['Z', 'zemin'], ['J', 'zaman']]); const q = P1.u; gl.uniform1f(q.t, t); gl.uniform1f(q.n, n); gl.uniform1f(q.w, yum((n - 2.5) / 1.9)); gl.uniform2f(q.S, AW, Hs); gl.uniform4f(q.k, 0, 0, 0, 0); gl.uniform1f(q.z, 1 + .045 * Math.pow(1 - e, 2)); gl.uniform3f(q.y, sY || 0, sE, 0); gl.uniform1f(q.o, cl(e * 1.25, 0, 1)); gl.uniform1f(q.g, cl(e * 2 - 1, 0, 1) * cl(n - 3.6, 0, 1)); const kn = y => { const L = y < 0 ? ORTA : AW - ORTA, w = 1 - L * Math.sin(a) / 2300, X = y < 0 ? L * Math.cos(a) : AW - L * Math.cos(a); return e < 1 ? 470 + (X - 470) / w : y < 0 ? -999 : 1999; }; gl.uniform2f(q.kn, kn(-1), kn(1)); dik(P1, 0, 0, AW, Hs); if (n < 9) { kus(n); dikis(n, 1); } const yp = cl((e - .8) * 5, 0, 1) * cl(n - 3.4, 0, 1); if (yp > 0) yildiz(OPT.sayfaY, sN, t, yp); tanele(); }
    if (e < 1) { gl.useProgram(P2.p); bag(P2, [['T', 'kanat'], ['V', 'film'], ['M', 'ortu']]); const q = P2.u; gl.uniform1f(q.t, t); gl.uniform2f(q.S, AW, Hs); gl.uniform1f(q.z, 1); gl.uniform4f(q.r, 1, k, 640 / 1080 * AW + kE, 600 / 1080 * AW); gl.uniform1f(q.g, 1 - e);
      for (const y of [-1, 1]) { const hx = y < 0 ? 0 : AW, ic = ORTA; gl.uniform4f(q.k, hx, a, y, 2300); gl.uniform1f(q.ka, 0); y < 0 ? dik(P2, 0, 0, ic, Hs) : dik(P2, ic, 0, AW, Hs); if (a > .01) { gl.uniform1f(q.ka, 1); y < 0 ? dik(P2, ic - 2.4, 0, ic, Hs) : dik(P2, ic, 0, ic + 2.4, Hs); } }
      if (e <= 0 && yg > 0) { yildiz(OPT.kapakY, kN, t, yg); tanele(); } }
  };
  return { gl, im, yukle, boy, ciz, dokular, film: v => { filmli = 1; koy('film', v); }, kucult: f => { kis = Math.max(.45, kis * f); boy(W, H); }, get Hs() { return Hs; }, get sayfaEk() { return sE; }, get kapakEk() { return kE; } };
};
})();
