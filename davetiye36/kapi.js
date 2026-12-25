/* The Davéssa: kurdele çözülür, iki kanat ağır ağır açılır. Kapak ve sayfa ekran boyuna göre düz kumaş kısmından uzar ya da kısalır; hiçbir çizim çekilmez, kırpılmaz. */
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
const FS1 = ORT + `uniform sampler2D M;uniform vec3 y;uniform vec2 kn;uniform float o,g;
void main(){vec2 p=v;float ic=step(y.x,p.y)*step(p.y,y.x+max(y.y,0.)),ys=p.y<y.x?p.y:p.y-y.y;vec3 m=texture2D(M,vec2(p.x/940.,ys/1672.)).rgb;vec2 d=(m.rg-128./255.)*2.*(1.-ic);d*=step(vec2(.012),abs(d));float f=m.b*6.283;
 vec2 k=vec2(d.x*6.*(sin(t*.85+f)+.35*sin(t*1.9+f*1.7)),d.y*6.*(sin(t*1.25+f)+.3*sin(t*2.3+f)));vec3 c=texture2D(T,(p-k)/S).rgb;c=parla(c,p,g);
 float x=abs(p.x/S.x-.5)*2.;c*=mix(1.,.44+.30*(1.-x*x),1.-o);float m1=max(0.,p.x-kn.x),m2=max(0.,kn.y-p.x);c*=1.-(1.-o*o)*(.34*exp(-m1/42.)+.34*exp(-m2/42.));gl_FragColor=vec4(c,1.);}`;
const FS2 = ORT + `uniform sampler2D C,V;uniform vec4 r;uniform vec4 k;uniform float g,ka;
void main(){vec2 p=v;if(ka>0.){gl_FragColor=vec4(mix(vec3(.80,.87,.94),vec3(.55,.65,.76),fract(p.x)*0.+sin(k.y)*.25)*(1.-.18*sin(k.y)),1.);return;}
 vec3 c=texture2D(C,p/S).rgb;if(r.x<1.)c=mix(texture2D(T,p/S).rgb,c,r.x);
 if(r.y>0.){vec2 q=vec2(p.x/940.,(p.y-r.z)/r.w);if(q.y>0.&&q.y<1.){vec2 e=vec2(clamp(q.x,.001,.999),clamp(q.y,.002,.998));vec3 F=texture2D(V,vec2(e.x,e.y*720./1632.)).rgb;float a=texture2D(V,vec2(e.x,(720.+e.y*720.)/1632.)).g,h=texture2D(V,vec2(e.x*.25,(1440.+e.y*180.)/1632.)).g*.6375;a=smoothstep(.04,.96,a);vec3 z=c*(1.-h*vec3(1.,.93,.84));c=mix(c,mix(z,F,a),r.y);}}
 c=parla(c,p,g);
 /* kanat ışığa döndükçe önce hafifçe parlar, sonra gölgelenir */
 float u=abs(p.x-k.x)/470.,s=sin(k.y);c*=1.+.05*s*(1.-s)*4.*u-.34*s*s-.20*s*(1.-u);gl_FragColor=vec4(c,1.);}`;
const VS3 = `attribute vec4 a;attribute vec2 b;varying vec2 u;varying float l;uniform vec2 S;void main(){u=b;l=a.w;vec2 p=a.xy+b*a.z;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);}`;
const FS3 = `precision highp float;varying vec2 u;varying float l;void main(){vec2 p=abs(u);float s=exp(-p.x*24.)*pow(max(1.-p.y,0.),2.4)+exp(-p.y*24.)*pow(max(1.-p.x,0.),2.4)+.7*exp(-dot(p,p)*60.)+.10*exp(-dot(p,p)*7.);s*=1.-smoothstep(.8,1.,max(p.x,p.y));gl_FragColor=vec4(vec3(1.,.95,.82)*min(s,1.)*l*.82,0.);}`;

window.Kapi = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const P1 = prog(VS, FS1), P2 = prog(VS, FS2), P3 = prog(VS3, FS3), tb = gl.createBuffer(), sb = gl.createBuffer();
  gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const doku = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([169, 196, 223])); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return x; };
  const D = { kapak: doku(), kanat: doku(), sayfa: doku(), harita: doku(), film: doku() }, im = {}, koy = (ad, s) => { gl.bindTexture(gl.TEXTURE_2D, D[ad]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); };
  const yukle = (ad, u) => new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { im[ad] = i; ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = er; i.src = u; });
  let W = 1, H = 1, Hs = AH, dpr = 1, kis = 1, kE = 0, kY = 0, sE = 0, sY = 0, kN = y => y, sN = y => y, son = '';
  const boy = (w, h) => { W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 3) * kis; while (w * h * dpr * dpr > 3.2e6) dpr *= .94; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * AW / w; dokular(); };
  const dokular = () => { const k = Hs.toFixed(1); if (k === son || !im.sayfa || !im.kapak || !im.kanat) return; son = k; for (const ad of ['kapak', 'kanat']) { const r = kur(im[ad], KAPAK, Hs); koy(ad, r.c); kE = r.ek; kY = r.yer; kN = r.nere; r.c.width = 1; } const r = kur(im.sayfa, SAYFA, Hs); koy('sayfa', r.c); sE = r.ek; sY = r.yer; sN = r.nere; r.c.width = 1; koy('harita', im.harita); };
  const dik = (P, x0, y0, x1, y1) => { gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(P.at.a); gl.vertexAttribPointer(P.at.a, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const bag = (P, L) => L.forEach(([u, ad], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, D[ad]); gl.uniform1i(P.u[u], i); });
  const ORTA = 470.6, SV = new Float32Array(6 * 6 * 40);
  /* yıldız ışıltıları çizimdeki yıldızların tam üstünde */
  const yildiz = (L, N, t, g) => { let n = 0; for (const [x, y, r, f] of L) { const p = Math.pow(.5 + .5 * Math.sin(t * (1.1 + f * .5) + f * 9), 5) * g; if (p < .02 || n >= 40) continue; const Y = N(y); let o = n * 36; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) { SV[o++] = x; SV[o++] = Y; SV[o++] = r * (.75 + .35 * p); SV[o++] = p; SV[o++] = i; SV[o++] = j; } n++; } if (!n) return; gl.useProgram(P3.p); gl.uniform2f(P3.u.S, AW, Hs); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, n * 36), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(P3.at.a); gl.vertexAttribPointer(P3.at.a, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(P3.at.b); gl.vertexAttribPointer(P3.at.b, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.TRIANGLES, 0, n * 6); gl.disableVertexAttribArray(P3.at.b); gl.disable(gl.BLEND); };
  /* e: kanatlar 0..1, u: gerçek fiyonktan çözülen fiyonga geçiş, k: kurdele görünürlüğü */
  const ciz = (t, e, u, k, yg = 1) => {
    gl.viewport(0, 0, cv.width, cv.height); const a = e * 1.72;
    if (e > 0) { gl.useProgram(P1.p); bag(P1, [['T', 'sayfa'], ['M', 'harita']]); const q = P1.u; gl.uniform1f(q.t, t); gl.uniform2f(q.S, AW, Hs); gl.uniform4f(q.k, 0, 0, 0, 0); gl.uniform1f(q.z, 1 + .045 * Math.pow(1 - e, 2)); gl.uniform3f(q.y, sY || 0, sE, 0); gl.uniform1f(q.o, cl(e * 1.25, 0, 1)); gl.uniform1f(q.g, cl(e * 2 - 1, 0, 1)); const kn = y => { const L = y < 0 ? ORTA : AW - ORTA, w = 1 - L * Math.sin(a) / 2300, X = y < 0 ? L * Math.cos(a) : AW - L * Math.cos(a); return e < 1 ? 470 + (X - 470) / w : y < 0 ? -999 : 1999; }; gl.uniform2f(q.kn, kn(-1), kn(1)); dik(P1, 0, 0, AW, Hs); if (e > .8) yildiz(OPT.sayfaY, sN, t, (e - .8) * 5); }
    if (e < 1) { gl.useProgram(P2.p); bag(P2, [['T', 'kapak'], ['C', 'kanat'], ['V', 'film']]); const q = P2.u; gl.uniform1f(q.t, t); gl.uniform2f(q.S, AW, Hs); gl.uniform1f(q.z, 1); gl.uniform4f(q.r, u, k, 680 / 1080 * AW + kE, 720 / 1080 * AW); gl.uniform1f(q.g, 1 - e);
      for (const y of [-1, 1]) { const hx = y < 0 ? 0 : AW, ic = ORTA; gl.uniform4f(q.k, hx, a, y, 2300); gl.uniform1f(q.ka, 0); y < 0 ? dik(P2, 0, 0, ic, Hs) : dik(P2, ic, 0, AW, Hs); if (a > .01) { gl.uniform1f(q.ka, 1); y < 0 ? dik(P2, ic - 2.4, 0, ic, Hs) : dik(P2, ic, 0, ic + 2.4, Hs); } }
      if (e <= 0 && yg > 0) yildiz(OPT.kapakY, kN, t, yg); }
  };
  return { gl, im, yukle, boy, ciz, dokular, film: v => koy('film', v), kucult: f => { kis = Math.max(.45, kis * f); boy(W, H); }, get Hs() { return Hs; }, get sayfaEk() { return sE; }, get kapakEk() { return kE; } };
};
})();
