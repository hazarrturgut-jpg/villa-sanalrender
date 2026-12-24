/* Lara & Hazar: çift çerçeveleriyle hafifçe salınır, kırmızı kalpler yükselir. Fotoğraflar hiç bükülmez, çerçeveyle birlikte tek parça hareket eder. */
window.SAHNE = E => {
'use strict';
const { gl, ORT, tane, taneler, rnd, sm, mix, SW, SH } = E;
/* kâğıt: köşe fiyonkları usulca döner */
const VS = ORT + `attribute vec2 a;varying vec2 v;
void main(){v=a;float r=.075*sin(t*1.3);vec2 e=vec2(38.),q=a+el(a,vec2(43.,38.),e)*don(a,vec2(43.,38.),r)+el(a,vec2(898.,38.),e)*don(a,vec2(898.,38.),-r)+el(a,vec2(43.,1633.),e)*don(a,vec2(43.,1633.),-r)+el(a,vec2(898.,1633.),e)*don(a,vec2(898.,1633.),r);q.y=my(q.y);gl_Position=yer(q);}`;
/* çift: çerçeve, eller ve fotoğraf tek parça döner; etekte hareket biter */
const CK = [118, 512, 704, 472], CV = ORT + `attribute vec2 a;varying vec2 v;
void main(){v=(a-vec2(118.,512.))/vec2(704.,472.);vec2 p=a,q=a;float w=1.-smoothstep(752.,945.,p.y),T=t*1.45,sag=step(491.,p.x);float f=sin(T-sag*.7);
 q+=w*(don(p,mix(vec2(317.,965.),vec2(648.,968.),sag),.0225*f)+vec2(0.,-3.2*abs(f)));
 q.x+=el(p,vec2(566.,850.),vec2(46.,92.))*clamp((p.y-770.)/110.,0.,1.)*4.2*sin(T*1.25-1.1-p.y*.012)+el(p,vec2(778.,835.),vec2(44.,110.))*clamp((p.y-735.)/130.,0.,1.)*5.*sin(T*1.25-1.4-p.y*.012);
 q.y=my(q.y);gl_Position=yer(q);}`, CF = `precision highp float;varying vec2 v;uniform sampler2D T;uniform float isik;void main(){vec4 c=texture2D(T,v);gl_FragColor=vec4(c.rgb*mix(vec3(.80,.77,.76),vec3(1.),isik),c.a);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D T;uniform float isik;void main(){gl_FragColor=vec4(texture2D(T,v/vec2(941.,1672.)).rgb*mix(vec3(.80,.77,.76),vec3(1.),isik),1.);}`;
const P = E.prog(VS, FS), AG = E.izgara(0, 0, SW, SH, 67, 119), CP = E.prog(CV, CF), CG = E.izgara(CK[0], CK[1], CK[0] + CK[2], CK[1] + CK[3], 88, 59), KR = [[.72, .05, .07], [.64, .03, .05], [.80, .12, .14]];
const YUK = Array.from({ length: 15 }, (_, i) => ({ x: [96, 150, 468, 800, 852][i % 5] + (rnd() - .5) * 34, s: 6.5 + rnd() * 7, f: rnd() * 6.283, L: 6.5 + rnd() * 3.5, o: rnd() * 10, d: i % 3 == 0 ? 1 : 0, c: KR[i % 3] }));
/* çiftin iki yanından yükselen ince çizgi kalpler: yüzlerin üstüne gelmez */
const kalpler = (tp, t) => { const al = sm((tp - .8) / 1.6); if (al <= 0) return; for (const q of YUK) { const u = ((t + q.o) % q.L) / q.L, y = 985 - 470 * u, x = q.x + 15 * Math.sin(t * 1.2 + q.f), k = sm(u / .16) * (1 - sm((u - .62) / .38)), s = q.s * (.6 + .4 * sm(u / .3)); tane(x, E.M.f(y), s, s, .22 * Math.sin(t * 1.5 + q.f), 6, ...q.c, .85 * al * k, q.d); } };
const PT = Array.from({ length: 64 }, (_, i) => ({ vx: (rnd() - .5) * 1500, vy: -(180 + rnd() * 1050), f: rnd() * 6.283, s: 5.5 + rnd() * 8.5, c: KR[i % 3], g: 120 + rnd() * 90, x: rnd() * 2 - 1, d: rnd() * .5, o: i % 4 ? 1 : 0 }));
/* zarf açılırken içinden kalpler savrulur, sonra süzülüp iner */
const sacil = (e, tp) => { const u0 = e < 1 ? (e - .16) * 3.4 : (1 - .16) * 3.4 + Math.max(0, tp - 1.4); if (u0 <= 0 || u0 > 9) return; for (const q of PT) { const u = u0 - q.d; if (u <= 0) continue; const k = (1 - Math.exp(-1.8 * u)) / 1.8, x = 470 + q.x * 90 + q.vx * k + 20 * Math.sin(u * 1.7 + q.f), y = 760 + q.vy * k + q.g * u + 12 * u * u; if (y > E.Hs + 30) continue; tane(x, y, q.s * (.55 + .45 * Math.abs(Math.cos(u * 1.6 + q.f))), q.s, .5 * Math.sin(u * 1.4 + q.f), 6, ...q.c, sm(u / .15) * (1 - sm((u - 5.4) / 2)), q.o); } };
return {
 ciz(t, e, tp, Z) { E.kur(P, E.M, t, Z); E.bag(P, [['T', 'p1']]); gl.uniform1f(P.u.isik, sm(e * 1.6)); E.ag(P, AG); kalpler(tp, t); sacil(e, tp); taneler(E.M, t, Z); /* kalpler çiftin arkasından geçer, fotoğrafları kapatmaz */
  E.kur(CP, E.M, t, Z); E.bag(CP, [['T', 'cift']]); gl.uniform1f(CP.u.isik, sm(e * 1.6)); E.ag(CP, CG); }
};
};
