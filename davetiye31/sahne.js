/* Büşra 29: disko toplarının taşları kendi sıralarında döner, ışıklar siyah kâğıtta gezer, pullar yağar. */
window.SAHNE = E => {
'use strict';
const { gl, ORT, tane, taneler, D, rnd, sm, mix, cl, SW, SH } = E;
const VS = ORT + `attribute vec2 a;varying vec2 v;void main(){v=a;vec2 q=a;q.y=my(q.y);gl_Position=yer(q);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D T,A,N,B;uniform float t,isik;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float no(vec2 p){return floor(texture2D(N,p/vec2(941.,900.)).r*255./16.+.5);}
void main(){vec2 S=vec2(941.,1671.5);vec3 c=texture2D(T,v/S).rgb;
 if(v.y<899.){float n=no(v);if(n>.5){
  /* her taş bir komşusunun yerine kayar: iki evre arası tam bir taş boyu olduğu için ızgara hep net kalır, tepedeki parıltı yerinde durur */
  vec2 d=(texture2D(A,v/vec2(941.,900.)).xy*255.-127.5)/127.5*20.;float hz=.34+.10*rs(vec2(n,3.)),a=fract(t*hz+rs(vec2(n,1.))),b=fract(a+.5),w=abs(2.*a-1.);
  vec2 p=v-d*(a-.5)*2.,q=v-d*(b-.5)*2.;float ga=(1.-w)*step(abs(no(p)-n),.5)+.0005,gb=w*step(abs(no(q)-n),.5)+.0005;ga=ga*ga*(3.-2.*ga);gb=gb*gb*(3.-2.*gb);w=gb/(ga+gb);
  vec3 L=texture2D(B,v/S).rgb,x=mix(texture2D(T,p/S).rgb*(L+.05)/(texture2D(B,p/S).rgb+.05),texture2D(T,q/S).rgb*(L+.05)/(texture2D(B,q/S).rgb+.05),w);c=x;
  /* tek tek yanan taşlar */
  float tw=max(length(d),5.);vec2 h=floor(v/tw),e=v/tw-h-.5;float r=rs(h+n*7.),g=pow(max(0.,sin(t*(.8+r*1.5)+r*50.)),30.)*exp(-dot(e,e)*7.),l=dot(c,vec3(.33));c+=g*smoothstep(.05,.35,l)*vec3(1.,.96,.88);
  c*=1.+.16*sin(v.x*.012+v.y*.007-t*.9+n);}
 else{c*=1.+.10*sin(t*.7+v.x*.01)*smoothstep(160.,0.,v.y);}}
 gl_FragColor=vec4(c*isik,1.);}`;
const P = E.prog(VS, FS), AG = E.izgara(0, 0, SW, SH, 2, 120), Y = Array.from({ length: 120 }, () => ({ x: rnd(), y: rnd(), v: .65 + rnd() * .7, f: rnd() * 6.283, b: rnd(), d: rnd() * 2 - 1 }));
/* topların parladığı noktalar */
const PAR = [[470, 25, 46], [522, 44, 60], [620, 62, 52], [601, 330, 64], [462, 72, 44], [566, 268, 38], [178, 134, 40], [228, 118, 34], [277, 130, 34], [370, 255, 40], [286, 266, 34], [457, 262, 34], [668, 183, 54], [819, 217, 36], [930, 106, 60], [865, 153, 40], [62, 245, 48], [72, 128, 34], [16, 118, 40], [170, 278, 40], [56, 508, 48], [92, 364, 44], [220, 462, 48], [270, 524, 42], [472, 415, 70], [352, 428, 44], [590, 428, 44], [540, 340, 40], [768, 450, 78], [668, 372, 56], [733, 382, 48], [680, 448, 40], [850, 540, 36], [34, 750, 46], [891, 662, 46], [320, 24, 26]];
const GUM = [[1, .98, .95], [.95, .93, .90], [1, .90, .76], [.86, .90, 1]];
const toz = (t, al) => { const B = E.Hs / E.M.g + 60; for (let i = 0; i < 54; i++) { const q = Y[i], T = t * q.v, y = ((q.y * B + T * 9) % B) - 30, x = q.x * 941 + 14 * Math.sin(T * .5 + q.f), k = Math.pow(.5 + .5 * Math.sin(T * 1.9 + q.f), 4), r = 2 + q.b * 2.6; tane(x, y, r, r, 0, 1, 1, .97, .92, al * (.12 + .88 * k), .2); if (i % 3 == 0) tane(x, y, 9 + q.b * 16, 9 + q.b * 16, q.d * .3, 2, 1, .97, .92, al * k * .9, .1); } };
/* toplardan yansıyan benekler */
const benek = (t, al) => { const B = E.Hs / E.M.g; for (let i = 0; i < 40; i++) { const q = Y[i + 40], u = (q.x + t * .021 * (i % 2 ? 1 : -1) + 40) % 1, la = q.y, A = (u - .5) * 2.7, x = 470 + Math.tan(A * .52) * 560, y = 520 + la * (B - 560) + 90 * Math.pow(A, 2) * (la - .2) * .5, s = 9 + q.b * 15, k = sm((y - 560) / 140) * (.55 + .45 * Math.sin(t * 1.4 + q.f)); tane(x, y, s * (1.1 + Math.abs(A) * .5), s * .62, A * .35, 4, .95, .92, .86, .13 * al * k, 0); } };
const huzme = (t, al) => { [[752, 40, 2.25, .26, 1150, .10, 0], [748, 96, 2.05, .30, 1200, .09, 2.1], [470, -30, 1.57, .52, 1500, .05, 4.2]].forEach(([x, y, a, s, L, g, f]) => { const A = a + s * Math.sin(t * .42 + f), y0 = E.M.f(y); tane(x + Math.cos(A) * L / 2, y0 + Math.sin(A) * L / 2, L / 2, 190, A, 7, .86, .88, .96, g * al * (.8 + .2 * Math.sin(t * .9 + f)), 0); }); };
/* gümüş pullar: ismin yazıldığı anda patlar, sonra usul usul yağmayı sürdürür */
const pul = (x, y, s, f, t, al, c) => { const e = Math.cos(t * 3.1 + f), k = Math.pow(Math.abs(e), .7), par = .30 + .85 * Math.pow(.5 + .5 * Math.sin(t * 3.1 + f + .6), 3); tane(x, y, s * (.16 + .84 * k), s * .72, f + t * .9 * (f > 3 ? 1 : -1), 5, c[0] * par, c[1] * par, c[2] * par, al); if (par > 1.02) tane(x, y, s * 3.4, s * 3.4, 0, 2, 1, .98, .94, al * (par - 1) * 5, .1); };
const PT = Array.from({ length: 130 }, (_, i) => ({ vx: (rnd() - .5) * 1500, vy: -(260 + rnd() * 1250), f: rnd() * 6.283, s: 5 + rnd() * 7, c: GUM[i % 4], g: 105 + rnd() * 85, x: rnd() * 2 - 1, d: rnd() * .25 }));
const patla = tp => { if (!(tp > 0) || tp > 11) return; const y0 = E.M.f(760); for (const q of PT) { const u = tp - q.d; if (u <= 0) continue; const k = (1 - Math.exp(-1.9 * u)) / 1.9, x = 470 + q.x * 120 + q.vx * k + 22 * Math.sin(u * 1.8 + q.f), y = y0 + q.vy * k + q.g * u + 14 * u * u; if (y > E.Hs / E.M.g + 30) continue; pul(x, y, q.s, q.f, u, sm(u / .12) * (1 - sm((u - 8.5) / 2.2)), q.c); } const h = 1 - sm(tp / .9); if (h > 0) { tane(470, y0 - 20, 300 + tp * 700, 220 + tp * 500, 0, 1, 1, .95, .86, .38 * h, 0); } };
const yag = (tp, t) => { const al = sm((tp - 3) / 3); if (al <= 0) return; const B = E.Hs / E.M.g + 60; for (let i = 0; i < 20; i++) { const q = Y[i + 90 > 119 ? i : i + 90], T = t * (.8 + q.v * .5), y = ((q.y * B + T * 62) % B) - 30, x = q.x * 980 - 20 + 34 * Math.sin(T * .7 + q.f); pul(x, y, 4.5 + q.b * 4.5, q.f, T, al * .85, GUM[i % 4]); } };
return {
 ciz(t, e, tp, Z) { E.kur(P, E.M, t, Z); E.bag(P, [['T', 'p1'], ['A', 'akis'], ['N', 'no'], ['B', 'az']]); gl.uniform1f(P.u.isik, mix(.35, 1, sm(e * 1.5))); E.ag(P, AG); const al = sm(e * 2.2);
  huzme(t, al); taneler(E.M, t, Z); benek(t, al); PAR.forEach(([x, y, r], i) => { const k = Math.pow(Math.max(0, Math.sin(t * (.9 + (i % 7) * .13) + i * 1.93)), 6); tane(x, E.M.f(y), r * (.55 + .75 * k), r * (.55 + .75 * k), 0, 2, 1, .97, .90, al * (.10 + .90 * k), .05); if (k > .3) tane(x, E.M.f(y), r * .9, r * .9, 0, 1, 1, .94, .85, .26 * al * k, 0); }); toz(t, al * .9); if (e >= 1) yag(tp, t); taneler(E.M, t, Z); },
 /* zarf aralanırken içeriden ışık ve sim taşar; pullar her şeyin önünde uçar */
 ust(t, e, tp) { if (e > .01 && e < .97) { const a = sm((e - .03) / .14) * (1 - sm((e - .45) / .4)); for (let i = 0; i < 90; i++) { const q = Y[i], k = 1 - Math.exp(-3.4 * e * q.v), x = 470 + q.d * 560 * k + 12 * Math.sin(t * 2 + q.f), y = 640 - 60 * q.y + (q.y - .62) * 1500 * k - 120 * e, l = .5 + .5 * Math.sin(t * 6 * q.v + q.f), r = 2.4 + q.b * 3.4; tane(x, y, r, r, 0, 1, 1, .97, .92, a * (.3 + .7 * l), .1); if (i % 3 == 0) tane(x, y, r * 5, r * 5, q.d, 2, 1, .97, .92, a * l, .1); } }
  patla(tp - 1.25); taneler(E.M, t, 1); }
};
};
