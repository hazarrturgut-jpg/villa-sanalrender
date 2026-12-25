/* The Davéssa: altın perde. Dokununca altın teller ağır ağır iki yana açılır, baş harfler altın toza dönüşür, tozlar isimleri yazar. */
(() => {
'use strict';
const SW = 941, SH = 1672, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* ekrana uyum: yalnız boş bölgeler uzar ya da kısalır. z: [baş, son, en az oran, uzama payı]; ust/alt: kısa ekranda kırpılabilen pay */
function harita(D, Hs) {
  let fark = Hs - SH, ku = 0, sq = 1; const kk = D.z.map(() => 1);
  if (fark >= 0) { const T = D.z.reduce((s, z) => s + z[3], 0); D.z.forEach((z, j) => kk[j] = 1 + fark * z[3] / T / (z[1] - z[0])); }
  else { let e = -fark; const C = D.ust + D.alt, k = Math.min(e, C); if (C) ku = k * D.ust / C; e -= k; const cap = D.z.map(z => (z[1] - z[0]) * (1 - z[2])), S = cap.reduce((a, b) => a + b, 0), r = Math.min(e, S); D.z.forEach((z, j) => kk[j] = 1 - r * cap[j] / S / (z[1] - z[0])); e -= r; if (e > .5) sq = Hs / (Hs + e); }
  const P = [[0, -ku]]; let y = 0, d = -ku; D.z.forEach((z, j) => { if (z[0] > y) { d += z[0] - y; P.push([z[0], d]); } d += (z[1] - z[0]) * kk[j]; y = z[1]; P.push([y, d]); }); if (y < SH) P.push([SH, d + SH - y]);
  P.forEach(p => p[1] *= sq); while (P.length < 18) P.push([P[P.length - 1][0] + 1, P[P.length - 1][1] + 1]);
  const f = v => { for (let j = 0; j < 17; j++) if (v <= P[j + 1][0] || j == 16) return P[j][1] + (v - P[j][0]) * (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]); };
  return { f, sq, u: new Float32Array(P.flat()) };
}
const ORT = `precision highp float;uniform float t,s,Hs;uniform vec2 K[18];
float my(float y){float r=y;for(int i=0;i<17;i++){if(y>=K[i].x)r=K[i].y+(y-K[i].x)*(K[i+1].y-K[i].y)/max(K[i+1].x-K[i].x,.001);}return r;}
vec4 yer(vec2 p){return vec4(p.x/470.5-1.,1.-2.*p.y/Hs,0.,1.);}
float c01(float x){return clamp(x,0.,1.);}
float yum(float x){x=c01(x);return x*x*x*(x*(6.*x-15.)+10.);}
`, RS = `float rs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rs(i),rs(i+vec2(1.,0.)),f.x),mix(rs(i+vec2(0.,1.)),rs(i+1.),f.x),f.y);}
`;
/* lacivert kâğıt; alttaki sis yavaş yavaş süzülür */
const KVS = ORT + `attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=yer(vec2(a.x,my(a.y)));}`;
const KFS = `precision highp float;varying vec2 v;uniform sampler2D T;uniform float al,sis,t;` + RS + `
void main(){vec3 c=texture2D(T,v/vec2(941.,1672.)).rgb;
 if(sis>0.&&v.y>1230.){float b=smoothstep(1250.,1440.,v.y)*(1.-.45*smoothstep(1560.,1672.,v.y));vec2 q=vec2(v.x*.0052,v.y*.0125);
  float n=gn(q+vec2(-t*.085,t*.02))*.55+gn(q*2.1+vec2(t*.13,-t*.035))*.30+gn(q*4.3+vec2(-t*.16,t*.05))*.15;c*=mix(1.,.78+.46*n,b*sis);c+=vec3(.020,.062,.110)*max(n-.40,0.)*1.7*b*sis;}
 gl_FragColor=vec4(c,1.)*al;}`;
/* perdenin hareketi: kapaktaki teller ortadan iki yana açılır, içerideki yağmur tavandan iner. x: telin yeri, g: yükseklik (0-1), n: rastgele */
const PER = `uniform float say;
vec3 per(float x,float g,float n){float k=abs(x-470.5)/470.5;if(say<.5){float T=c01((s-.7-k*.5-g*.75-n*.22)/3.3),e=yum(T),yon=x<470.5?-1.:1.;return vec3(yon*e*(640.-k*300.)-yon*34.*g*sin(3.1416*T)*(1.+.4*sin(s*4.+n*6.)),-26.*e*g,1.-smoothstep(.62,1.,T));}
 float T=c01((s-1.55-n*.8-(1.-k)*.35)/3.1);return vec3(0.,-pow(1.-T,3.2)*(760.+240.*n),smoothstep(0.,.22,T));}
float sal(float x,float g){return (1.6+3.4*g)*sin(t*.62+x*.011+g*1.7);}
`;
/* altın teller (tur 0), iri ışıklar (1), yerdeki pullar (2). b: tel ortası, evre, tür, yarıçap; c: ışık ortası */
const AVS = ORT + PER + `attribute vec2 a,c;attribute vec4 b;varying vec2 v,m;varying vec4 w;varying float al;
void main(){v=a;w=b;m=c;al=1.;float n=fract(b.y*7.31),k=abs(b.x-470.5)/470.5;vec2 p=vec2(a.x,my(a.y));
 if(b.z<.5){float g=a.y/1672.;vec3 q=per(b.x,g,n);p+=q.xy;p.x+=sal(a.x,g);al=q.z;}
 else if(b.z<1.5){float o=1.+.13*sin(t*(.7+n)+b.y*40.),g=c.y/1672.;vec3 q=per(c.x,g,n);p=vec2(c.x+(a.x-c.x)*o,my(c.y)+(a.y-c.y)*o)+q.xy;p.x+=sal(c.x,g);al=q.z;}
 else{if(say<.5)al=1.-smoothstep(1.2,3.2,s);else al=smoothstep(0.,1.,(s-2.7-k*1.4-n*.3)/1.4);}
 gl_Position=yer(p);}`;
const AFS = `precision highp float;varying vec2 v,m;varying vec4 w;varying float al;uniform sampler2D T,F;uniform float t,s,say;` + RS + `
float par(vec2 q){float h=gn(q*.058)*1.6+gn(q*.013+7.)*3.;return .78+1.35*pow(.5+.5*sin(t*1.35+h*6.2832),6.);}
void main(){vec3 k=vec3(0.);
 if(w.z<.5){/* çizimdeki her sim yerinde durur, kendi anında parlar */
  k=texture2D(T,v/vec2(941.,1672.)).rgb*par(v)*(1.-(say>.5?smoothstep(1440.,1466.,v.y):smoothstep(1528.,1552.,v.y)));float d=min(v.x-w.x+w.w,w.x+w.w-v.x);k*=smoothstep(0.,7.,d+3.5);}
 else if(w.z<1.5){float n=fract(w.y*7.31);k=texture2D(F,v/vec2(941.,1672.)).rgb*(1.-smoothstep(.8,1.,length(v-m)/w.w));k*=.84+.5*pow(.5+.5*sin(t*(.75+n*1.1)+w.y*44.),2.);}
 else{float e=say>.5?smoothstep(1440.,1466.,v.y):smoothstep(1528.,1552.,v.y),h=gn(v*vec2(.030,.085))*1.7;k=texture2D(T,v/vec2(941.,1672.)).rgb*e*(.55+1.75*pow(.5+.5*sin(t*1.5+h*6.2832+v.x*.006),4.));}
 gl_FragColor=vec4(k*al,0.);}`;
/* yazı yaprağı: baş harfler toza dağılır, isimler tozdan belirir. o: kutu, z: (tür, başlangıç, süre, 0) */
const YVS = ORT + `attribute vec2 a;varying vec2 v,u;uniform vec4 o;uniform vec2 y0;void main(){v=a;u=o.xy+a*o.zw;gl_Position=yer(vec2(470.5+(u.x-470.5)*y0.y,y0.x+(a.y-.5)*o.w*y0.y));}`;
const YFS = `precision highp float;varying vec2 v,u;uniform sampler2D T;uniform vec4 z;uniform float t,s;` + RS + `
void main(){vec4 c=texture2D(T,v);float n=.65*rs(floor(u/2.6))+.35*gn(u*.05),L=max(c.r,max(c.g,c.b)),is=1.,A=1.;
 float b=u.x*.86+u.y*.5,w=mod(t*230.,2300.)-250.;is+=.6*exp(-pow((b-w)/46.,2.))*smoothstep(.25,.9,L);is+=1.1*pow(.5+.5*sin(t*(1.+2.*n)+n*70.),14.)*smoothstep(.5,.95,L)*step(.6,n);
 if(z.x<.5){float x=s-(z.y+v.x*z.z+n*.6);A=1.-smoothstep(0.,.5,x);is+=1.6*smoothstep(-.55,0.,x)+1.1*exp(-pow((s-.22)/.2,2.));}
 else{float x=s-(z.y+v.x*z.z+n*.5);A=smoothstep(0.,.55,x);is+=1.25*exp(-max(x,0.)*1.7);}
 gl_FragColor=vec4(c.rgb*is,c.a)*A;}`;
/* altın toz. a: çıkış, varış; b: rastgele; c: çıkış anı, varış anı, tür */
const DVS = ORT + `attribute vec4 a,b;attribute vec3 c;varying vec4 k;uniform float px;
void main(){float u=c01((s-c.x)/(c.y-c.x)),e=u*u*(3.-2.*u);e=mix(e,yum(u),.5);float g=sin(3.1416*pow(u,.8)),R=(50.+230.*b.w*b.w)*g,o=b.z*6.2832+u*(2.4+3.*b.x)*(b.y>.5?1.:-1.);vec2 p=mix(a.xy,a.zw,e)+vec2(cos(o)*1.25,sin(o)*.8)*R;p.y-=70.*g*(1.-u);
 float al=smoothstep(c.x-.05,c.x+.12,s)*(c.z>.5?1.-smoothstep(c.y-.1,c.y+1.2,s):1.-smoothstep(c.y+.15,c.y+.9,s));float f=.45+.75*pow(.5+.5*sin(t*(3.+5.*b.x)+b.y*50.),2.);
 k=vec4(mix(vec3(1.,.55,.16),vec3(1.,.80,.42),b.x*b.x*.8+.25*f),al*f);gl_PointSize=max(1.5,(1.8+3.2*b.w*b.w+1.4*g)*px*2.);gl_Position=al>.004?yer(p):vec4(3.,3.,0.,1.);}`;
/* tellerden aşağı akan simler. a: yer (x, y), evre, hız; b: rastgele */
const FVS = ORT + PER + `attribute vec4 a,b;varying vec4 k;uniform float px;
void main(){float L=230.+170.*b.x,u=fract(t/(5.+4.*a.w)+a.z),y=a.y+(u-.42)*L,g=clamp(y/1672.,0.,1.);vec3 q=per(a.x,g,b.z);vec2 p=vec2(a.x+sal(a.x,g)+1.6*sin(t*1.7+b.y*40.),my(y))+q.xy;
 float f=.35+.9*pow(abs(cos(t*(1.1+2.2*b.y)+b.w*30.)),4.),al=sin(3.1416*u)*q.z*(1.-smoothstep(1500.,1560.,y))*step(-8.,y);k=vec4(mix(vec3(1.,.62,.22),vec3(1.,.88,.60),b.w*.6+f*.3),al*f);gl_PointSize=max(1.5,(1.5+2.6*b.y*b.y*b.y)*px*2.);gl_Position=al>.004?yer(p):vec4(3.,3.,0.,1.);}`;
/* havada süzülen simler */
const HVS = ORT + `attribute vec4 a,b;varying vec4 k;uniform float px,ic;
void main(){float H=Hs+60.,y=mod(a.y*H+t*(26.+44.*b.x),H)-30.,x=a.x*941.+(10.+16.*b.y)*sin(t*(.4+.5*b.z)+b.w*6.28);float q=y/Hs;float or=smoothstep(330.,425.,abs(x-470.5)),al=mix(1.,mix(1.,or,smoothstep(.22,.34,q)),ic)*(1.-.55*smoothstep(.85,1.,q));
 float f=.25+.75*pow(abs(cos(t*(1.2+2.*b.y)+b.z*30.)),3.);k=vec4(mix(vec3(1.,.66,.28),vec3(1.,.90,.66),f),al*f*.85);gl_PointSize=(1.6+3.6*b.x*b.x)*px*2.;gl_Position=yer(vec2(x,y));}`;
const NFS = `precision highp float;varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.,g=exp(-d*d*7.)+.55*exp(-d*d*2.2)*(1.-smoothstep(.6,1.,d));gl_FragColor=vec4(k.rgb*g*k.a,0.);}`;
const TVS = ORT + `attribute vec4 a,b,r;varying vec4 u,c;void main(){u=b;c=r;gl_Position=yer(a.xy+a.zw);}`;
const TFS = `precision highp float;varying vec4 u,c;void main(){float d=length(u.xy),g;if(u.z<1.5)g=max(exp(-d*d*4.2)-.015,0.);else{vec2 p=abs(u.xy);float s=exp(-p.x*26.)*pow(max(1.-p.y,0.),2.2)+exp(-p.y*26.)*pow(max(1.-p.x,0.),2.2);vec2 q=abs(vec2(u.x+u.y,u.x-u.y))*.7071;s+=.35*(exp(-q.x*30.)*pow(max(1.-q.y*1.7,0.),2.)+exp(-q.y*30.)*pow(max(1.-q.x*1.7,0.),2.));g=min(s+.8*exp(-dot(p,p)*70.),1.);}gl_FragColor=vec4(c.rgb*g*c.a,0.);}`;

window.Perde = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [y, k] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(y); gl.shaderSource(h, k); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const KP = prog(KVS, KFS), AP = prog(AVS, AFS), YP = prog(YVS, YFS), DP = prog(DVS, NFS), FP = prog(FVS, NFS), HP = prog(HVS, NFS), TP = prog(TVS, TFS);
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(OPT.tohum || 77), dizi = (v, h) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), h || gl.STATIC_DRAW); return b; };
  const doku = im => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return x; };
  const D = {}, nokta = {}, FB = {}, FN = 1500;
  const akan = (ad, im) => { const n = 314, m = 557, c = document.createElement('canvas'); c.width = n; c.height = m; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, m); const d = g.getImageData(0, 0, n, m).data, L = [], v = new Float32Array(FN * 8), alt = (ad == 'gs' ? 1430 : 1520) / SH * m; for (let i = 0; i < n * Math.floor(alt); i++) if (d[i * 4] > 80) L.push(i); if (!L.length) L.push(0); for (let i = 0; i < FN; i++) { const q = L[rnd() * L.length | 0]; v.set([(q % n + rnd()) / n * SW, ((q / n | 0) + rnd()) / m * SH, rnd(), rnd(), rnd(), rnd(), rnd(), rnd()], i * 8); } FB[ad] = dizi(v); };
  /* yazının üstünden rastgele noktalar: tozlar buradan çıkar, buraya konar */
  const ornek = (ad, im) => { const [x, y, w, h] = OPT.kutu[ad], n = 420, m = Math.round(n * h / w), c = document.createElement('canvas'); c.width = n; c.height = m; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, m); const d = g.getImageData(0, 0, n, m).data, L = []; for (let i = 0; i < n * m; i++) if (d[i * 4 + 3] > 110 && d[i * 4] > 120) L.push([x + (i % n + .5) / n * w, y + ((i / n | 0) + .5) / m * h]); nokta[ad] = L.length ? L : [[470, 800]]; };
  const yukle = ad => D[ad] && D[ad].s ? D[ad].s : (D[ad] = { s: new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { D[ad].t = doku(i); if (OPT.kutu[ad]) ornek(ad, i); if (ad == 'gk' || ad == 'gs') akan(ad, i); ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = () => { D[ad].s = null; er(ad); }; i.src = (OPT.resim || {})[ad] || ad + '.webp'; }) }).s;
  /* perde ağı */
  const perde = (teller, isik, yer0, alt) => { const v = [], x = []; const kare = (x0, y0, x1, y1, ny, b, c) => { const n = v.length / 8; for (let j = 0; j <= ny; j++) for (const X of [x0, x1]) v.push(X, y0 + (y1 - y0) * j / ny, ...b, ...c); for (let j = 0; j < ny; j++) { const a = n + j * 2; x.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
    for (const [a, b, h] of teller) { const o = (a + b) / 2, r = (b - a) / 2; kare(a - 3.5, 0, b + 3.5, h, Math.max(4, Math.ceil(h / 40)), [o, rnd(), 0, r], [0, 0]); } for (let i = 0; i < 24; i++) kare(i * SW / 24, yer0, (i + 1) * SW / 24, alt, 6, [(i + .5) * SW / 24, rnd(), 2, 0], [0, 0]); for (const [X, Y, r] of isik) kare(X - r, Y - r, X + r, Y + r, 1, [X, rnd(), 1, r], [X, Y]);
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b: dizi(v), e, n: x.length }; };
  const G0 = perde(OPT.t0, OPT.y0, 1528, SH), G1 = perde(OPT.t1, OPT.y1, 1440, SH);
  const KG = (() => { const v = [], x = []; for (let j = 0; j <= 80; j++) v.push(0, SH * j / 80, SW, SH * j / 80); for (let j = 0; j < 80; j++) { const a = j * 2; x.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b: dizi(v), e, n: x.length }; })(), BK = dizi([0, 0, 1, 0, 0, 1, 1, 1]);
  let W = 1, H = 1, Hs = SH, dpr = 1, MK, MP, DB, DN = 0; const TZ = OPT.toz || 5200, YR = OPT.yerToz || 900, HN = 90, HB = dizi(Array.from({ length: HN * 8 }, rnd));
  const ALAN = { ss: [.55, .95], ad: [3.15, 1.9] };
  const tozlar = () => { if (!nokta.ss || !nokta.ad) return; const r0 = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(4099), S = nokta.ss, A = nokta.ad, v = new Float32Array((TZ + YR) * 11), [sx, sy, sw, sh] = OPT.kutu.ss, [ax, ay, aw, ah] = OPT.kutu.ad, q = cl(MK.sq, .72, 1), p = cl(MP.sq, .72, 1), sc = MK.f(sy + sh / 2), ac = MP.f(ay + ah / 2); let o = 0;
    for (let i = 0; i < TZ + YR; i++) { const s = S[r0() * S.length | 0], d = A[r0() * A.length | 0], yr = i >= TZ, X = 470.5 + (s[0] - 470.5) * q, Y = sc + (s[1] - sy - sh / 2) * q, cik = ALAN.ss[0] + (s[0] - sx) / sw * ALAN.ss[1] + r0() * .6; let bx, by, var_; if (yr) { bx = r0() * SW; by = MP.f(1475 + r0() * 180); var_ = cik + 2.2 + r0() * 1.6; } else { bx = 470.5 + (d[0] - 470.5) * p; by = ac + (d[1] - ay - ah / 2) * p; var_ = ALAN.ad[0] + (d[0] - ax) / aw * ALAN.ad[1] + r0() * .5 + .05; }
      v.set([X, Y, bx, by, r0(), r0(), r0(), r0(), cik, var_, yr ? 1 : 0], o); o += 11; } DB && gl.deleteBuffer(DB); DB = dizi(v); DN = TZ + YR; };
  const boy = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 3); while (w * h * dpr * dpr > 2.6e6) dpr *= .94; W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * SW / w; MK = harita(OPT.duzen0, Hs); MP = harita(OPT.duzen, Hs); tozlar(); };
  const kur = (P, M, t, s) => { gl.useProgram(P.p); const u = P.u; u.t && gl.uniform1f(u.t, t); u.s && gl.uniform1f(u.s, s); gl.uniform1f(u.Hs, Hs); u.K && gl.uniform2fv(u.K, M.u); u.px && gl.uniform1f(u.px, cv.width / SW); };
  const nit = (P, L, adim) => { for (const [n, k, o] of L) if (P.at[n] >= 0) { gl.enableVertexAttribArray(P.at[n]); gl.vertexAttribPointer(P.at[n], k, gl.FLOAT, false, adim, o); } }, kapa = P => { for (const n in P.at) gl.disableVertexAttribArray(P.at[n]); };
  const dk = (P, u, i, ad) => { if (!P.u[u]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform1i(P.u[u], i); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const kagit = (ad, M, al, sis, t, s) => { kur(KP, M, t, s); dk(KP, 'T', 0, ad); gl.uniform1f(KP.u.al, al); gl.uniform1f(KP.u.sis, sis); gl.bindBuffer(gl.ARRAY_BUFFER, KG.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, KG.e); nit(KP, [['a', 2, 0]], 0); gl.drawElements(gl.TRIANGLES, KG.n, gl.UNSIGNED_SHORT, 0); kapa(KP); };
  const altin = (G, T, F, say, M, t, s) => { kur(AP, M, t, s); dk(AP, 'T', 0, T); dk(AP, 'F', 1, F); gl.uniform1f(AP.u.say, say); gl.bindBuffer(gl.ARRAY_BUFFER, G.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.e); nit(AP, [['a', 2, 0], ['b', 4, 8], ['c', 2, 24]], 32); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0); kapa(AP);
    kur(FP, M, t, s); gl.uniform1f(FP.u.say, say); gl.bindBuffer(gl.ARRAY_BUFFER, FB[T]); nit(FP, [['a', 4, 0], ['b', 4, 16]], 32); gl.drawArrays(gl.POINTS, 0, FN); kapa(FP); };
  const yazi = (ad, M, z, t, s) => { const k = OPT.kutu[ad]; kur(YP, M, t, s); dk(YP, 'T', 0, ad); gl.uniform4f(YP.u.o, ...k); gl.uniform2f(YP.u.y0, M.f(k[1] + k[3] / 2), cl(M.sq, .72, 1)); gl.uniform4f(YP.u.z, ...z, 0); gl.bindBuffer(gl.ARRAY_BUFFER, BK); nit(YP, [['a', 2, 0]], 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); kapa(YP); };
  const MAXS = 40, SV = new Float32Array(MAXS * 72), kose = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]], sb = gl.createBuffer(); let sn = 0;
  const tane = (x, y, g, a, tur, r, gr, b, al) => { if (sn >= MAXS || al <= .003) return; const s = Math.sin(a), c = Math.cos(a); let o = sn * 72; for (const [i, j] of kose) { SV.set([x, y, (c * i - s * j) * g, (s * i + c * j) * g, i, j, tur, 0, r, gr, b, al], o); o += 12; } sn++; };
  const taneler = (M, t, s) => { if (!sn) return; kur(TP, M, t, s); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, sn * 72), gl.DYNAMIC_DRAW); nit(TP, [['a', 4, 0], ['b', 4, 16], ['r', 4, 32]], 48); gl.drawArrays(gl.TRIANGLES, 0, sn * 6); kapa(TP); sn = 0; };
  let ilk = 0;
  /* s: dokunuştan beri geçen saniye */
  const ciz = (t, e, tp) => { if (!ilk) { ilk = 1; tozlar(); } const s = tp >= 0 ? OPT.yaz + tp : e > 0 ? e * OPT.sure : 0; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...OPT.zemin, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const gec = sm((s - 1.1) / 3); if (gec < 1) kagit('k0', MK, 1, 0, t, s); if (gec > 0) kagit('p1', MP, gec, sm((s - 1.8) / 3), t, s);
    if (s > 1.5) altin(G1, 'gs', 'fs', 1, MP, t, s); if (s < 5.6) altin(G0, 'gk', 'fk', 0, MK, t, s);
    /* isimlerin arkasında beliren altın ışık */
    if (s > 2.8) { const [x, y, w, h] = OPT.kutu.ad, k = sm((s - 3) / 2), n = .05 + .19 * Math.exp(-Math.pow((s - 5.2) / .9, 2)) + .02 * Math.sin(t * .9); for (const i of [.24, .5, .76]) tane(x + w * i, MP.f(y + h * .48), 330, 0, 1, 1, .66, .28, k * n * .55); taneler(MP, t, s); }
    kur(HP, MP, t, s); gl.uniform1f(HP.u.ic, sm((s - 2) / 2)); gl.bindBuffer(gl.ARRAY_BUFFER, HB); nit(HP, [['a', 4, 0], ['b', 4, 16]], 32); gl.drawArrays(gl.POINTS, 0, HN); kapa(HP);
    if (s < 3) yazi('ss', MK, [0, ...ALAN.ss], t, s); if (s > 3) yazi('ad', MP, [1, ...ALAN.ad], t, s);
    if (s > .4 && s < 9 && DB) { kur(DP, MP, t, s); gl.bindBuffer(gl.ARRAY_BUFFER, DB); nit(DP, [['a', 4, 0], ['b', 4, 16], ['c', 3, 32]], 44); gl.drawArrays(gl.POINTS, 0, DN); kapa(DP); }
    /* harflerin üstünde gezen iri parıltılar */
    const g = (ad, M, i, k) => { const L = nokta[ad], T = 2.6 + (i % 3) * .5, f = t / T + i * .37, n = Math.floor(f), p = f - n, q = L[(n * 7919 + i * 104729) % L.length], c = OPT.kutu[ad][1] + OPT.kutu[ad][3] / 2, o = cl(M.sq, .72, 1), a = Math.pow(Math.sin(Math.PI * p), 3) * k; tane(470.5 + (q[0] - 470.5) * o, M.f(c) + (q[1] - c) * o, 30 + 16 * (i % 3), .15 * Math.sin(t + i), 2, 1, .93, .78, a * .95); };
    if (s < 1.2) for (let i = 0; i < 4; i++) g('ss', MK, i, 1 - sm(s / .9)); if (s > 5.2) for (let i = 0; i < 6; i++) g('ad', MP, i, sm((s - 5.2) / 1.2));
    if (s > .02 && s < 1.6) { const k = sm(s / .22) * (1 - sm((s - .3) / 1.1)), [x, y, w, h] = OPT.kutu.ss; tane(470, MK.f(y + h / 2), 520, 0, 1, 1, .74, .38, .55 * k); }
    if (s > 3.1 && s < 5.6) { /* yazan uç */ const [x, y, w, h] = OPT.kutu.ad, u = (s - 3.2) / ALAN.ad[1], k = sm(u * 8) * (1 - sm((u - 1.02) / .2)); if (k > 0) { const X = x + w * cl(u, 0, 1), Y = MP.f(y + h * .5) + 34 * Math.sin(u * 15); tane(X, Y, 120, .5 * s, 2, 1, .92, .74, .9 * k); tane(X, Y, 150, 0, 1, 1, .74, .38, .5 * k); } }
    { const [x, y, w, h] = OPT.kutu.cz, k = sm((s - 6.6) / .8); if (k > 0) { const n = .5 + .5 * Math.sin(t * 1.3); tane(470.5, MP.f(y + h / 2), 46 + 14 * n, .25 * Math.sin(t * .5), 2, 1, .9, .7, k * (.35 + .5 * n)); } }
    taneler(MP, t, s); };
  return { gl, boy, ciz, yukle, my: y => MP.f(y), x: x => x, oran: () => cl(MP.sq, .72, 1), zy: y => MK.f(y), get zg() { return cl(MK.sq, .72, 1); }, get Hs() { return Hs; }, kis(k) { dpr *= k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
};
})();
