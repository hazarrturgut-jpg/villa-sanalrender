/* Esin: üstteki sim aşağı dökülür, tane tane parlayarak iner ve altta birikir. */
window.SAHNE = E => {
'use strict';
const { gl, ORT, rnd, sm, cl, SW, SH } = E;
/* kâğıt: üst sim tepeye, alt sim dibe bağlıdır; ekran uzayınca yalnız aradaki boş kâğıt açılır */
const VS = ORT + `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,a.y*Hs);gl_Position=yer(v);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D T,N,M;uniform float t,Hs,isik,yig;
/* her gözde bir pul: yeri, boyu ve parlama anı rastgele */
float pul(vec2 p,float o,float t,float aci,float g){vec2 h=floor(p/o);vec4 n=texture2D(N,(h*vec2(41.,29.)+h.yx*vec2(19.,53.)+.5)/256.),m=texture2D(N,(h*vec2(23.,61.)+h.yx*vec2(47.,13.)+vec2(97.5,31.5))/256.);float r=o*(.10+.17*m.b*m.b),d=length(p-(h+.5)*o-(vec2(n.b,m.r)-.5)*(o-2.6*r)),y=t*(.7+1.6*n.g)+n.r*6.283+aci*(9.+15.*m.g),f=pow(.5+.5*sin(y),10.),a=max(f,g*step(.55,m.g)*pow(.5+.5*sin(y*2.3+1.),3.));return a*(1.-smoothstep(r*.72,r*1.12,d)+.32*exp(-d*d/(r*r*3.4)));}
vec3 al(vec2 p){return texture2D(T,p/vec2(941.,1672.)).rgb;}
void main(){float ek=Hs-1672.,o=Hs*.5,g=smoothstep(o-110.,o+110.,v.y),yb=v.y-ek;vec2 pu=v,pa=vec2(v.x,yb);vec4 n=texture2D(N,(g<.5?pu:pa)/256.);
 vec3 a=al(pu),b=al(pa);float za=texture2D(M,pu/vec2(941.,1672.)).r,zb=texture2D(M,pa/vec2(941.,1672.)).r;
 /* alttaki yığın: dökülen taneler dipten yukarı birikir */
 float q=smoothstep(1105.,1160.,yb);
 if(q>0.&&yig<1.){float nx=abs(v.x-470.5)/470.5,he=(190.+165.*(nx*nx*.6+nx*.4)+230.)*yig*1.12-60.,va=smoothstep(-6.,16.,he-(1672.-yb)+(n.r-.5)*96.+18.*sin(v.x*.021+1.3)*(1.-yig));vec3 bos=al(vec2(v.x,yb-520.));b=mix(b,mix(bos,b,va),q);zb*=mix(1.,va,q);}
 vec3 c=mix(a,b,g);float z=mix(za,zb,g);
 if(z>.02){vec2 vv=g<.5?pu:pa;float bb=v.x*.80+v.y*.60,w=mod(t*240.,3200.)-500.,k=exp(-pow((bb-w)/170.,2.)),p=pul(vv,12.,t,0.,k)+pul(vv+vec2(61.,137.),21.,t*.85,0.,k)*1.2;
  float l=dot(c,vec3(.3,.55,.15));c*=1.+z*.10*sin(t*(.8+1.5*n.g)+n.r*6.283)*smoothstep(.25,.6,l);c=mix(c,vec3(1.,.988,.965),clamp(p,0.,1.)*z);c+=max(p-.9,0.)*z*.3;}
 gl_FragColor=vec4(c*mix(vec3(.92,.905,.895),vec3(1.),isik),1.);}`;
/* dökülen taneler: hepsi ekran kartında hesaplanır, dönen ince pullar ışığı yakalayınca çakar */
const DV = `precision highp float;attribute vec4 a,b;uniform float t,Hs,Z,bas,son,px;varying vec4 c;varying vec3 d;
void main(){float L=3.1+2.7*b.x,u=fract((t+a.y*L)/L),dog=t-u*L,yo=smoothstep(bas-.05,bas+.9,dog)*mix(1.,.24,smoothstep(son-1.6,son+1.4,dog));
 float x0=470.5+sign(a.x)*pow(abs(a.x),.72)*474.,nx=abs(x0-470.5)/470.5,ns=nx*nx*.6+nx*.4,y0=205.+165.*ns-190.*a.z*a.z,y1=Hs-(185.+165.*ns)+150.*b.y,w=mix(u*u,u,.42),y=mix(y0,y1,w);
 float x=x0+(a.w-.5)*70.*u+(6.+15.*b.z)*sin(t*(.8+.9*b.y)+b.w*6.283)*min(1.,u*3.);
 float al=smoothstep(0.,.07,u)*(1.-smoothstep(.90,1.,u))*step(b.w*.98+.01,yo),bo=mix(2.7,7.4,pow(b.z,2.8))*(1.-.12*b.x);
 float dn=t*(2.6+5.*a.w)+b.x*40.,yz=cos(dn);c=vec4(yz,b.y,b.w,al);d=vec3(cos(dn*.37+a.x*9.),sin(dn*.37+a.x*9.),b.z);
 gl_Position=vec4((x/470.5-1.)*Z,(1.-2.*y/Hs)*Z,0.,1.);gl_PointSize=al>0.?bo*3.*px:0.;}`;
const DF = `precision highp float;varying vec4 c;varying vec3 d;
void main(){if(c.a<=.003)discard;vec2 p=(gl_PointCoord-.5)*3.;vec2 g=p-vec2(.16,.30);float go=.20*exp(-dot(g,g)*2.6);p=vec2(p.x*d.x-p.y*d.y,p.x*d.y+p.y*d.x);float en=.34+.66*abs(c.x);p.y/=en;
 vec2 q=abs(p);float k=max(max(q.x*.88+q.y*.48,q.y)-.62,0.);float m=1.-smoothstep(.0,.16,k);
 /* metal pul: gümüş, şampanya, gül altını; bir yüzü ışıkta, öbür yüzü gölgede */
 vec3 gu=mix(vec3(.74,.73,.75),vec3(.86,.70,.50),step(.38,c.y));gu=mix(gu,vec3(.76,.55,.42),step(.80,c.y));float e=.5+.5*c.x,f=pow(max(c.x,0.),9.),yu=clamp(.5+(p.x*.55-p.y*.35)*sign(c.x),0.,1.);
 vec3 r=gu*mix(.80,1.14,e)*mix(.80,1.20,yu)+vec3(1.,.97,.90)*(f*.85+pow(yu,4.)*.28);float ha=f*.62*exp(-dot(gl_PointCoord-.5,gl_PointCoord-.5)*20.);
 float A=m*(.80+.20*f);vec4 o=vec4(r*A,A);o.rgb+=vec3(1.,.97,.92)*ha*(1.-A);o.a=o.a+(1.-o.a)*max(go*(1.-A),ha*.45);gl_FragColor=min(o,1.)*c.a;}`;
const P = E.prog(VS, FS), PG = E.izgara(0, 0, SW, 1, 1, 1), DP = E.prog(DV, DF), N = 1500;
const V = new Float32Array(N * 8); for (let i = 0; i < N * 8; i++) V[i] = i % 8 ? rnd() : rnd() * 2 - 1; const VB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
/* iri ışıltılar: simin en parlak tanelerinde kısa yıldızlar yanıp söner. [x, y, boy, alt mı] */
const IS = window.ISILTI || { ust: [], alt: [] };
/* dk: sim dökülmeye başladığından beri geçen süre */
return {
 dk: -1,
 ciz(t, e, tp, Z) { const dk = this.dk, yig = dk < 0 ? 0 : sm((dk - 1.5) / 5.2);
  E.kur(P, E.M, t, Z); E.bag(P, [['T', 'sayfa'], ['N', 'no'], ['M', 'sim']]); gl.uniform1f(P.u.isik, sm(e * 1.6)); gl.uniform1f(P.u.yig, yig); E.ag(P, PG);
  const y = (L, ek, k) => { for (let i = 0; i < L.length; i++) { const q = L[i], a = Math.pow(.5 + .5 * Math.sin(t * (1.05 + (i % 7) * .19) + i * 2.4), 9) * k; if (a > .02) E.tane(q[0], q[1] + ek, q[2], q[2], .35 * Math.sin(i), 2, 1, .985, .95, a, .12); } };
  y(IS.ust, 0, 1); y(IS.alt, E.Hs - SH, sm((yig - .7) / .3)); E.taneler(E.M, t, Z);
  if (dk >= 0) { gl.useProgram(DP.p); const u = DP.u; gl.uniform1f(u.t, dk + 40); gl.uniform1f(u.Hs, E.Hs); gl.uniform1f(u.Z, Z || 1); gl.uniform1f(u.bas, 40); gl.uniform1f(u.son, 46.2); gl.uniform1f(u.px, gl.drawingBufferWidth / SW);
   gl.bindBuffer(gl.ARRAY_BUFFER, VB); for (const [n, o] of [['a', 0], ['b', 16]]) { gl.enableVertexAttribArray(DP.at[n]); gl.vertexAttribPointer(DP.at[n], 4, gl.FLOAT, false, 32, o); } gl.drawArrays(gl.POINTS, 0, N); gl.disableVertexAttribArray(DP.at.b); } }
};
};
