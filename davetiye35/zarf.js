/* The Davéssa: gerçek zarf. Kapak üst kenarından ağır ağır kalkar, alt bölüm aynı anda iner; mühür tek parça, kapağın üstünde sabit durur. Sim taneleri tek tek parlar. */
(() => {
'use strict';
const SW = 941, SH = 1672, GH = 2380, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* sim ve kâğıt hiç uzatılmaz; uzun ekranda zarfın devamı görünür */
const DUZ = { f: y => y, g: 1, sq: 1 };
const ORT = `precision highp float;uniform float t,Hs,Z,G;
float my(float y){return y;}
vec4 yer(vec2 p){p.x=470.5+(p.x-470.5)*G;p.y*=G;return vec4((p.x/470.5-1.)*Z,(1.-2.*p.y/Hs)*Z,0.,1.);}
vec2 don(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return vec2(k*p.x-s*p.y,s*p.x+k*p.y)-p;}
float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.45,1.,length((p-c)/r));}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
`;
/* m: tür (0 gövde, 1 kapak, 2 mühür), açı, bükülme, kalınlık kayması. n: yukarı kayma, düz gölge mi, gölge kayması. q: kapak boyu, mühür ortası */
const ZVS = ORT + `attribute vec2 a;varying vec2 v;varying float is;uniform vec4 m,n;uniform vec2 q;
void main(){v=a;is=1.;vec2 r=a;
 if(m.x>.5){float s=m.x>1.5?q.y:a.y,k=m.z/q.x+1e-5,A=m.y-m.z*.42,g=A+k*s;float Y=(sin(g)-sin(A))/k,z=(cos(A)-cos(g))/k;if(m.x>1.5){float d=a.y-q.y;Y+=cos(g)*d;z+=sin(g)*d;}
  Y-=sin(g)*m.w;z+=cos(g)*m.w;Y+=n.x;is=1.-.085*sin(min(g*1.35,3.1));if(n.y>.5)r=vec2(470.5+(a.x-470.5)*1.14+z*.08,Y+z*.13)+n.zw;else{float D=3300./(3300.-z);r=vec2(470.5+(a.x-470.5)*D,560.+(Y-560.)*D);}}
 else{r.y=my(a.y)+n.x;r+=n.zw;}gl_Position=yer(r);}`;
const ZFS = `precision highp float;varying vec2 v;varying float is;uniform sampler2D T;uniform vec4 r,ol;uniform sampler2D N;uniform float t,sim,aci,ms;
/* her gözde bir pul: yeri, boyu ve parlama anı rastgele */
float pul(vec2 p,float o,float t,float aci,float g){vec2 h=floor(p/o);vec4 n=texture2D(N,(h*vec2(41.,29.)+h.yx*vec2(19.,53.)+.5)/256.),m=texture2D(N,(h*vec2(23.,61.)+h.yx*vec2(47.,13.)+vec2(97.5,31.5))/256.);float r=o*(.10+.17*m.b*m.b),d=length(p-(h+.5)*o-(vec2(n.b,m.r)-.5)*(o-2.6*r)),y=t*(.7+1.6*n.g)+n.r*6.283+aci*(9.+15.*m.g),f=pow(.5+.5*sin(y),10.),a=max(f,g*step(.55,m.g)*pow(.5+.5*sin(y*2.3+1.),3.));return a*(1.-smoothstep(r*.72,r*1.12,d)+.32*exp(-d*d/(r*r*3.4)));}
void main(){vec4 c=texture2D(T,(v-ol.xy)/ol.zw);if(r.a<0.){gl_FragColor=vec4(r.rgb,1.)*c.a*(-r.a);return;}
 vec3 k=c.rgb*is;
 if(sim>0.){/* sim: yuvarlak pullar tek tek çakar, üstlerinden ağır bir ışık geçerken çoğalır */
  float l=dot(k,vec3(.3,.55,.15)),b=v.x*.80+v.y*.60,w=mod(t*210.,3500.)-500.,g=exp(-pow((b-w)/170.,2.)),s=smoothstep(.42,.78,l)*sim;
  float p=pul(v,13.,t,aci,g)+pul(v+vec2(61.,137.),24.,t*.8,aci,g)*1.35;k*=1.+.035*g;k=mix(k,c.a*vec3(1.,.992,.975),clamp(p,0.,1.)*s);k+=c.a*s*max(p-1.,0.)*.25;}
 if(ms>0.){float b=v.x*.8+v.y*.6,w=mod(t*210.,1900.)+300.;k+=c.a*vec3(1.,.97,.93)*ms*exp(-pow((b-w)/26.,2.))*smoothstep(.02,.55,max(k.r,max(k.g,k.b)));}
 gl_FragColor=vec4(k*r.rgb,c.a)*r.a;}`;
const TVS = ORT + `attribute vec4 a;attribute vec4 b;attribute vec4 r;varying vec4 u;varying vec4 c;void main(){u=b;c=r;gl_Position=yer(a.xy+a.zw);}`;
/* 1 hale, 2 yıldız, 4 ışık beneği, 5 pul, 6 kalp, 7 ışık huzmesi */
const TFS = `precision highp float;varying vec4 u;varying vec4 c;
void main(){vec4 o;float d=length(u.xy);if(u.z<1.5){float g=max(exp(-d*d*4.2)-.015,0.);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<2.5){vec2 p=abs(u.xy);float s=exp(-p.x*26.)*pow(max(1.-p.y,0.),2.2)+exp(-p.y*26.)*pow(max(1.-p.x,0.),2.2);vec2 q=abs(vec2(u.x+u.y,u.x-u.y))*.7071;s+=.35*(exp(-q.x*30.)*pow(max(1.-q.y*1.7,0.),2.)+exp(-q.y*30.)*pow(max(1.-q.x*1.7,0.),2.));s+=.8*exp(-dot(p,p)*70.);s=min(s,1.);o=vec4(c.rgb*s*c.a,s*c.a*u.w);}
 else if(u.z<4.5){float g=1.-smoothstep(.25,1.,d);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<5.5){float k=.72+.28*u.x+.12*u.y;o=vec4(c.rgb*k,1.)*c.a;}
 else if(u.z<6.5){vec2 p=vec2(abs(u.x)*.64,.55-u.y*.64),q=p-.5*max(p.x+p.y,0.),k=p-vec2(0.,1.),m=p-vec2(.25,.75);float s=p.x+p.y>1.?length(m)-.35355:sqrt(min(dot(k,k),dot(q,q)))*sign(p.x-p.y),a=u.w>.5?1.-smoothstep(-.03,.03,s):1.-smoothstep(.022,.06,abs(s+.045));o=vec4(c.rgb,1.)*a*c.a;}
 else{float x=(u.x+1.)*.5,w=.05+.95*x;float g=exp(-pow(u.y/w,2.)*3.6)*pow(1.-x,1.5)*smoothstep(0.,.05,x);o=vec4(c.rgb*g*c.a,0.);}
 gl_FragColor=o;}`;

window.Zarf = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const ZP = prog(ZVS, ZFS), TP = prog(TVS, TFS);
  const tampon = (v, x) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b, e, n: x.length }; };
  const izgara = (x0, y0, x1, y1, nx, ny) => { const v = [], x = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; x.push(a, a + 1, b, b, a + 1, b + 1); } return tampon(v, x); };
  const Q = OPT.zarf, MU = Q.mu, KG = izgara(0, 0, SW, Q.uc, 24, 60), GG = izgara(0, 0, SW, GH, 2, 120), MG = izgara(MU[0], MU[1], MU[0] + MU[2], MU[1] + MU[3], 2, 2), sb = gl.createBuffer();
  const doku = (im, karo) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, karo ? gl.REPEAT : gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, karo ? gl.NEAREST : gl.LINEAR); return t; };
  const D = {}, yukle = ad => D[ad] && D[ad].s ? D[ad].s : (D[ad] = { s: new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { D[ad].t = doku(i, /^no$/.test(ad)); ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = () => { D[ad].s = null; er(ad); }; i.src = (OPT.resim || {})[ad] || OPT.yol + ad + ((OPT.png || []).includes(ad) ? '.png' : '.webp'); }) }).s;
  let W = 1, H = 1, Hs = SH, dpr = 1, MZ = DUZ, MP = DUZ;
  const boy = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 3); while (w * h * dpr * dpr > 2.9e6) dpr *= .94; W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * SW / w; MZ = DUZ; MP = DUZ; };
  const kur = (P, M, t, Z) => { gl.useProgram(P.p); gl.uniform1f(P.u.t, t); gl.uniform1f(P.u.Hs, Hs); gl.uniform1f(P.u.Z, Z || 1); gl.uniform1f(P.u.G, M.g); };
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
  const zarf = (e, t) => { if (e > .999) return; const u = ZP.u, kay = KY(e), th = TH(e), cu = CU(e), hy = HY(e); kur(ZP, MZ, t, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, D.no.t); gl.uniform1i(u.N, 1); gl.uniform1i(u.T, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(u.aci, th); gl.uniform1f(u.ms, 0); gl.uniform2f(u.q, Q.uc, MU[1] + MU[3] / 2);
    const ciz = (ad, g, m, n, r, ol = [0, 0, SW, GH], sim = 0, ms = 0) => { gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform4f(u.m, ...m); gl.uniform4f(u.n, ...n); gl.uniform4f(u.r, ...r); gl.uniform4f(u.ol, ...ol); gl.uniform1f(u.sim, sim); gl.uniform1f(u.ms, ms); ag(ZP, g); }, KO = [0, 0, SW, Q.uc], go = Q.golge || [.1, .08, .08];
    { const g = sm(e / .05); ciz('gg', GG, [0, 0, 0, 0], [kay, 0, 0, -9], [...go, -.46 * g * (Q.gk || 1)], [0, 0, SW, SH]); ciz('govde', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, 1], undefined, Q.sim || 0); const ga = 1 - sm(e / .075); if (ga > 0) ciz('golge', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, ga], [0, 0, SW, SH]); }
    if (e < .96) { const ks = sm(e / .03) * (1 - sm((e - .25) / .6)) * (Q.gk || 1); if (ks > 0) ciz('kg', KG, [1, th, cu, 0], [hy, 1, 8, 58], [...go, -.25 * ks], KO);
      const kl = sm(e / .02), L = Q.kat, A0 = th - cu * .42, ks2 = cu / Q.uc + 1e-5, sc = MU[1] + MU[3] / 2, g = A0 + ks2 * sc, Y = (Math.sin(g) - Math.sin(A0)) / ks2 + hy, z = (Math.cos(A0) - Math.cos(g)) / ks2, on = -Math.sin(g) * (560 - Y) + Math.cos(g) * (3300 - z) > 0;
      const kapak = () => { if (kl > 0) for (let j = 8; j > 0; j--) { const c = mix(1, .74, j / 8); ciz('kapak', KG, [1, th, cu, -j * 1.7], [hy, 0, 0, 0], [L[0] * c, L[1] * c, L[2] * c, -1], KO); } ciz('kapak', KG, [1, th, cu, 0], [hy, 0, 0, 0], [1, 1, 1, 1], KO, Q.sim || 0); };
      const muhur = () => { if (kl > 0) for (let j = 0; j < 9; j++) { const c = mix(.55, 1, j / 8), M = Q.muk; ciz('muhur', MG, [2, th, cu, j * 1.6 * kl], [hy, 0, 0, 0], [M[0] * c, M[1] * c, M[2] * c, -1], MU); } ciz('muhur', MG, [2, th, cu, 14.4 * kl], [hy, 0, 0, 0], [1, 1, 1, 1], MU, 0, .55 * (1 - sm(e / .1))); };
      if (on) { kapak(); muhur(); } else { muhur(); kapak(); } }
    /* zarfın üstündeki iri yıldızlar */
    const y = Q.yildiz; if (y) { const k0 = 1 - sm(e / .05), k1 = 1 - sm((e - .3) / .4); for (let i = 0; i < y.length; i++) { const [x, yy, r, k] = y[i], al = (k ? k0 : k1) * (.10 + .90 * Math.pow(.5 + .5 * Math.sin(t * (1.1 + (i % 5) * .22) + i * 2.1), 4)); tane(x, MZ.f(yy) + (k ? 0 : kay), r, r, .06 * Math.sin(t * .7 + i), 2, 1, .98, .95, al, .1); } taneler(MZ, t, 1); } };
  const ciz = (t, e, tp) => { gl.viewport(0, 0, cv.width, cv.height); const c = OPT.zemin; gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); const Z = e < 1 ? 1 + .05 * (1 - sm(e * 1.1)) : 1; SY.ciz(t, e, tp, Z); if (e < 1) zarf(e, t); SY.ust && SY.ust(t, e, tp); };
  return { gl, boy, ciz, yukle, get Hs() { return Hs; }, kis(k) { dpr *= k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
};
})();
