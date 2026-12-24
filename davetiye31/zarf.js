/* The Davéssa: gerçek zarf. Kapak üst kenarından ağır ağır kalkar, alt bölüm aynı anda iner; mühür tek parça, kapağın üstünde sabit durur. */
(() => {
'use strict';
const SW = 941, SH = 1672, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* ekrana uyum: yalnız boş bölgeler uzar ya da kısalır. z: [baş, son, en az oran, uzama payı]; ust/alt: kısa ekranda kırpılabilen pay; yak: uzun ekranda en çok yaklaşma */
function harita(D, Hs) {
  let g = 1, fark = Hs - SH; if (D.yak && fark > 0) { g = Math.min(D.yak, Hs / SH); fark = Hs / g - SH; }
  let ku = 0, kk = D.z.map(() => 1), sq = 1;
  if (fark >= 0) { const T = D.z.reduce((s, z) => s + z[3], 0); D.z.forEach((z, j) => kk[j] = 1 + fark * z[3] / T / (z[1] - z[0])); }
  else { let e = -fark; const C = D.ust + D.alt, k = Math.min(e, C); if (C) ku = k * D.ust / C; e -= k; const cap = D.z.map(z => (z[1] - z[0]) * (1 - z[2])), S = cap.reduce((a, b) => a + b, 0), r = Math.min(e, S); D.z.forEach((z, j) => kk[j] = 1 - r * cap[j] / S / (z[1] - z[0])); e -= r; if (e > .5) sq = Hs / (Hs + e); }
  const P = [[0, -ku]]; let y = 0, d = -ku; D.z.forEach((z, j) => { if (z[0] > y) { d += z[0] - y; P.push([z[0], d]); } d += (z[1] - z[0]) * kk[j]; y = z[1]; P.push([y, d]); }); if (y < SH) P.push([SH, d + SH - y]);
  P.forEach(p => p[1] *= sq); while (P.length < 14) P.push([P[P.length - 1][0] + 1, P[P.length - 1][1] + 1]);
  const f = v => { for (let j = 0; j < 13; j++) if (v <= P[j + 1][0] || j == 12) return P[j][1] + (v - P[j][0]) * (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]); };
  return { P, f, g, sq, u: new Float32Array(P.flat()) };
}
const ORT = `precision highp float;uniform float t,Hs,Z,G;uniform vec2 K[14];
float my(float y){float r=y;for(int i=0;i<13;i++){if(y>=K[i].x)r=K[i].y+(y-K[i].x)*(K[i+1].y-K[i].y)/max(K[i+1].x-K[i].x,.001);}return r;}
vec4 yer(vec2 p){p.x=470.5+(p.x-470.5)*G;p.y*=G;return vec4((p.x/470.5-1.)*Z,(1.-2.*p.y/Hs)*Z,0.,1.);}
vec2 don(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return vec2(k*p.x-s*p.y,s*p.x+k*p.y)-p;}
float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.45,1.,length((p-c)/r));}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
`;
/* m: tür (0 gövde, 1 kapak, 2 mühür), açı, bükülme, kalınlık kayması. n: yukarı kayma, düz gölge mi, gölge kayması. q: kapak boyu, mühür ortası */
const ZVS = ORT + `attribute vec2 a;varying vec2 v;varying float is;uniform vec4 m,n;uniform vec2 q;
void main(){v=a;is=1.;vec2 r=a;
 if(m.x>.5){float s=m.x>1.5?q.y:a.y,k=m.z/q.x+1e-5,A=m.y-m.z*.42,g=A+k*s;float Y=(sin(g)-sin(A))/k,z=(cos(A)-cos(g))/k;if(m.x>1.5){float d=a.y-q.y;Y+=cos(g)*d;z+=sin(g)*d;}
  Y-=sin(g)*m.w;z+=cos(g)*m.w;Y+=n.x;is=1.+.13*sin(min(g*1.5,3.1));if(n.y>.5)r=vec2(a.x+z*.10,Y+z*.16)+n.zw;else{float D=3300./(3300.-z);r=vec2(470.5+(a.x-470.5)*D,560.+(Y-560.)*D);}}
 else{r.y=my(a.y)+n.x;r+=n.zw;}gl_Position=yer(r);}`;
const ZFS = `precision highp float;varying vec2 v;varying float is;uniform sampler2D T;uniform vec4 r,ol;uniform float t,sim,aci,ms;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec4 c=texture2D(T,(v-ol.xy)/ol.zw);if(r.a<0.){gl_FragColor=vec4(r.rgb,1.)*c.a*(-r.a);return;}
 vec3 k=c.rgb*is;
 if(sim>0.){/* sim: çizimdeki her tane kendi anında parlar, üstünden ağır bir ışık geçer */
  float l=max(k.r,max(k.g,k.b)),s=smoothstep(.16,.55,l)*sim;vec2 h=floor(v/6.5);float q=rs(h),f=.74+1.6*pow(.5+.5*sin(t*(.9+q*2.3)+q*44.+aci*(20.+q*30.)),5.),b=v.x*.80+v.y*.60,w=mod(t*170.,3100.)-500.;
  k*=mix(1.,f+1.25*exp(-pow((b-w)/150.,2.)),s);k+=c.a*sim*vec3(.012,.012,.014)*exp(-pow((b-w)/260.,2.));}
 if(ms>0.){float b=v.x*.8+v.y*.6,w=mod(t*210.,1900.)+300.;k+=c.a*vec3(1.,.97,.93)*ms*exp(-pow((b-w)/26.,2.))*smoothstep(.02,.55,max(k.r,max(k.g,k.b)));}
 gl_FragColor=vec4(k*r.rgb,c.a)*r.a;}`;
const TVS = ORT + `attribute vec4 a;attribute vec4 b;attribute vec4 r;varying vec4 u;varying vec4 c;void main(){u=b;c=r;gl_Position=yer(a.xy+a.zw);}`;
/* 1 hale, 2 yıldız, 4 ışık beneği, 5 pul, 6 kalp, 7 ışık huzmesi */
const TFS = `precision highp float;varying vec4 u;varying vec4 c;
void main(){vec4 o;float d=length(u.xy);if(u.z<1.5){float g=max(exp(-d*d*4.2)-.015,0.);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<2.5){vec2 p=abs(u.xy);float s=exp(-p.x*26.)*pow(max(1.-p.y,0.),2.2)+exp(-p.y*26.)*pow(max(1.-p.x,0.),2.2);vec2 q=abs(vec2(u.x+u.y,u.x-u.y))*.7071;s+=.35*(exp(-q.x*30.)*pow(max(1.-q.y*1.7,0.),2.)+exp(-q.y*30.)*pow(max(1.-q.x*1.7,0.),2.));s+=.8*exp(-dot(p,p)*70.);s=min(s,1.);o=vec4(c.rgb*s*c.a,s*c.a*u.w);}
 else if(u.z<4.5){float g=1.-smoothstep(.25,1.,d);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<5.5){float k=.72+.28*u.x+.12*u.y;o=vec4(c.rgb*k,1.)*c.a;}
 else if(u.z<6.5){vec2 p=vec2(u.x,-u.y+.12)*1.32;float q=dot(p,p)-1.,f=q*q*q-p.x*p.x*p.y*p.y*p.y;vec2 g=vec2(6.*p.x*q*q-2.*p.x*p.y*p.y*p.y,6.*p.y*q*q-3.*p.x*p.x*p.y*p.y);float s=f/max(length(g),.35),k=u.w>.5?1.-smoothstep(-.03,.05,s):1.-smoothstep(.035,.085,abs(s));o=vec4(c.rgb,1.)*k*c.a;}
 else{float x=(u.x+1.)*.5,w=.05+.95*x;float g=exp(-pow(u.y/w,2.)*3.6)*pow(1.-x,1.5)*smoothstep(0.,.05,x);o=vec4(c.rgb*g*c.a,0.);}
 gl_FragColor=o;}`;

window.Zarf = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const ZP = prog(ZVS, ZFS), TP = prog(TVS, TFS);
  const tampon = (v, x) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b, e, n: x.length }; };
  const izgara = (x0, y0, x1, y1, nx, ny) => { const v = [], x = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; x.push(a, a + 1, b, b, a + 1, b + 1); } return tampon(v, x); };
  const Q = OPT.zarf, MU = Q.mu, KG = izgara(0, 0, SW, Q.uc, 24, 60), GG = izgara(0, 0, SW, SH, 2, 96), MG = izgara(MU[0], MU[1], MU[0] + MU[2], MU[1] + MU[3], 2, 2), sb = gl.createBuffer();
  const doku = (im, yakin) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, yakin ? gl.NEAREST : gl.LINEAR); return t; };
  const D = {}, yukle = ad => D[ad] && D[ad].s ? D[ad].s : (D[ad] = { s: new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { D[ad].t = doku(i, /^no$/.test(ad)); ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = () => { D[ad].s = null; er(ad); }; i.src = (OPT.resim || {})[ad] || OPT.yol + ad + ((OPT.png || []).includes(ad) ? '.png' : '.webp'); }) }).s;
  let W = 1, H = 1, Hs = SH, dpr = 1, MZ, MP; const DZ = Q.duzen || { ust: 0, alt: 0, yak: 1.06, z: [[Q.mu[1] + Q.mu[3] + 14, 1672, .45, 1]] };
  const boy = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 3); while (w * h * dpr * dpr > 2.9e6) dpr *= .94; W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * SW / w; MZ = harita(DZ, Hs); MP = harita(OPT.duzen, Hs); };
  const kur = (P, M, t, Z) => { gl.useProgram(P.p); gl.uniform1f(P.u.t, t); gl.uniform1f(P.u.Hs, Hs); gl.uniform1f(P.u.Z, Z || 1); gl.uniform1f(P.u.G, M.g); P.u.K && gl.uniform2fv(P.u.K, M.u); };
  const ag = (P, g) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.e); gl.enableVertexAttribArray(P.at.a); gl.vertexAttribPointer(P.at.a, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
  const bag = (P, L) => L.forEach(([u, ad], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform1i(P.u[u], i); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const MAXS = 460, SV = new Float32Array(MAXS * 72), kose = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]; let sn = 0;
  /* x, y ekranda (kaynak ölçeğinde) */
  const tane = (x, y, gx, gy, a, tur, r, g, b, al, ek = 0) => { if (sn >= MAXS || al <= .003) return; const s = Math.sin(a), c = Math.cos(a); let o = sn * 72; for (const [i, j] of kose) { const X = i * gx, Y = j * gy; SV[o++] = x; SV[o++] = y; SV[o++] = c * X - s * Y; SV[o++] = s * X + c * Y; SV[o++] = i; SV[o++] = j; SV[o++] = tur; SV[o++] = ek; SV[o++] = r; SV[o++] = g; SV[o++] = b; SV[o++] = al; } sn++; };
  const taneler = (M, t, Z) => { if (!sn) return; kur(TP, M, t, Z); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, sn * 72), gl.DYNAMIC_DRAW); for (const [n, o] of [['a', 0], ['b', 16], ['r', 32]]) { gl.enableVertexAttribArray(TP.at[n]); gl.vertexAttribPointer(TP.at[n], 4, gl.FLOAT, false, 48, o); } gl.drawArrays(gl.TRIANGLES, 0, sn * 6); for (const n of ['b', 'r']) gl.disableVertexAttribArray(TP.at[n]); sn = 0; };
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(OPT.tohum || 77);
  const E = { gl, prog, ORT, izgara, kur, ag, bag, tane, taneler, D, rnd, sm, mix, cl, get M() { return MP; }, get Hs() { return Hs; }, SW, SH }, SY = OPT.sahne(E);
  const TH = e => 1.55 * Math.pow(Math.sin(e * Math.PI / 2), .62), CU = e => .62 * Math.sin(Math.PI * Math.min(1, e * 1.08)), HY = e => -190 * sm((e - .46) / .40), KY = e => e * (Hs / MZ.g * 1.03 - (Q.yan || 420));
  const zarf = (e, t) => { if (e > .999) return; const u = ZP.u, kay = KY(e), th = TH(e), cu = CU(e), hy = HY(e); kur(ZP, MZ, t, 1); gl.uniform1i(u.T, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(u.aci, th); gl.uniform1f(u.ms, 0); gl.uniform2f(u.q, Q.uc, MU[1] + MU[3] / 2);
    const ciz = (ad, g, m, n, r, ol = [0, 0, SW, SH], sim = 0, ms = 0) => { gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform4f(u.m, ...m); gl.uniform4f(u.n, ...n); gl.uniform4f(u.r, ...r); gl.uniform4f(u.ol, ...ol); gl.uniform1f(u.sim, sim); gl.uniform1f(u.ms, ms); ag(ZP, g); }, KO = [0, 0, SW, Q.uc], go = Q.golge || [.1, .08, .08];
    { const g = sm(e / .05); for (const [o, a] of [[-5, .085], [-11, .075], [-19, .062], [-29, .048], [-42, .034]]) ciz('govde', GG, [0, 0, 0, 0], [kay, 0, 0, o], [...go, -a * g * (Q.gk || 1)]); ciz('govde', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, 1], undefined, Q.sim || 0); const ga = 1 - sm(e / .16); if (ga > 0) ciz('golge', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, ga]); }
    if (e < .96) { const ks = sm(e / .03) * (1 - sm((e - .25) / .6)) * (Q.gk || 1); if (ks > 0) for (const [o, a] of [[4, .06], [12, .05], [22, .04], [34, .03]]) ciz('kapak', KG, [1, th, cu, 0], [hy, 1, o * .4, o], [...go, -a * ks], KO);
      const kl = sm(e / .02), L = Q.kat, A0 = th - cu * .42, ks2 = cu / Q.uc + 1e-5, sc = MU[1] + MU[3] / 2, g = A0 + ks2 * sc, Y = (Math.sin(g) - Math.sin(A0)) / ks2 + hy, z = (Math.cos(A0) - Math.cos(g)) / ks2, on = -Math.sin(g) * (560 - Y) + Math.cos(g) * (3300 - z) > 0;
      const kapak = () => { if (kl > 0) for (let j = 8; j > 0; j--) { const c = mix(1, .74, j / 8); ciz('kapak', KG, [1, th, cu, -j * 1.7], [hy, 0, 0, 0], [L[0] * c, L[1] * c, L[2] * c, -1], KO); } ciz('kapak', KG, [1, th, cu, 0], [hy, 0, 0, 0], [1, 1, 1, 1], KO, Q.sim || 0); };
      const muhur = () => { if (kl > 0) for (let j = 0; j < 9; j++) { const c = mix(.55, 1, j / 8), M = Q.muk; ciz('muhur', MG, [2, th, cu, j * 1.6 * kl], [hy, 0, 0, 0], [M[0] * c, M[1] * c, M[2] * c, -1], MU); } ciz('muhur', MG, [2, th, cu, 14.4 * kl], [hy, 0, 0, 0], [1, 1, 1, 1], MU, 0, .55 * (1 - sm(e / .1))); };
      if (on) { kapak(); muhur(); } else { muhur(); kapak(); } }
    /* zarfın üstündeki iri yıldızlar */
    const y = Q.yildiz; if (y) { const k0 = 1 - sm(e / .05), k1 = 1 - sm((e - .3) / .4); for (let i = 0; i < y.length; i++) { const [x, yy, r, k] = y[i], al = (k ? k0 : k1) * (.25 + .75 * Math.pow(.5 + .5 * Math.sin(t * (1.1 + (i % 5) * .22) + i * 2.1), 3)); tane(x, MZ.f(yy) + (k ? 0 : kay), r, r, .06 * Math.sin(t * .7 + i), 2, 1, .98, .95, al, .1); } taneler(MZ, t, 1); } };
  const ciz = (t, e, tp) => { gl.viewport(0, 0, cv.width, cv.height); const c = OPT.zemin; gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); const Z = e < 1 ? 1 + .05 * (1 - sm(e * 1.1)) : 1; SY.ciz(t, e, tp, Z); if (e < 1) zarf(e, t); SY.ust && SY.ust(t, e, tp); };
  return { gl, boy, ciz, yukle, my: y => MP.f(y) * MP.g, x: x => 470.5 + (x - 470.5) * MP.g, oran: () => cl(MP.sq, .72, 1) * MP.g, zy: y => MZ.f(y) * MZ.g, get zg() { return MZ.g; }, get Hs() { return Hs; }, kis(k) { dpr *= k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
};
})();
