/* Leyla & Deniz: tek yaşayan gökyüzü. Boncuklar çizimdeki yönlerinde akar, sayfa değişince yalnız kâğıttaki içerik değişir. */
(() => {
'use strict';
const SW = 941, SH = 1672, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* ekrana uyum: uzun ekranda önce hafif yaklaşır, sonra kâğıdın orta bölümü uzar; kısa ekranda üst ve alt kırpılır */
const D0 = { ust: 96, alt: 112, z: [500, 1090, .70], yak: 1.075 };
function harita(Hs) {
  let g = 1; if (Hs > SH) { g = Math.min(D0.yak, Hs / SH); } const h = Hs / g; let f = h - SH, ku = 0, k = 1, sq = 1; const [a, b, enaz] = D0.z;
  if (f >= 0) k = 1 + f / (b - a); else { let e = -f; const C = D0.ust + D0.alt, c = Math.min(e, C); ku = c * D0.ust / C; e -= c; const r = Math.min(e, (b - a) * (1 - enaz)); k = 1 - r / (b - a); e -= r; if (e > .5) sq = h / (h + e); }
  const my = y => (y < a ? y - ku : y < b ? a - ku + (y - a) * k : a - ku + (b - a) * k + y - b) * sq;
  return { g, k, ku, sq, my, o: cl(k * sq, .8, 1) };
}
/* ---------- gölgelendiriciler ---------- */
const ORT = `precision highp float;uniform float t,Hs,Z,G;uniform vec4 M;
float my(float y){return (y<500.?y-M.x:y<1090.?500.-M.x+(y-500.)*M.y:500.-M.x+590.*M.y+y-1090.)*M.z;}
vec4 yer(vec2 p){p.x=470.5+(p.x-470.5)*G;p.y*=G;return vec4((p.x/470.5-1.)*Z,(1.-2.*p.y/Hs)*Z,0.,1.);}
vec2 don(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return vec2(k*p.x-s*p.y,s*p.x+k*p.y)-p;}
float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.45,1.,length((p-c)/r));}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
`;
/* çerçevenin salınımı: çiçekler, servi, dallar */
const SAL = `vec2 dalga(vec2 p){float w=1.-smoothstep(430.,1060.,p.y),a=p.x*.0165-t*1.25;return w*vec2(4.6*sin(p.y*.0135-t*.95+p.x*.004),8.6*sin(a+p.y*.0045)+3.2*sin(a*1.9-p.y*.008+1.3));}
vec2 oyna(vec2 p){vec2 d=dalga(p);
 d+=el(p,vec2(92.,1192.),vec2(92.,96.))*don(p,vec2(60.,1330.),.030*sin(t*1.15));
 d+=el(p,vec2(226.,1402.),vec2(82.,88.))*don(p,vec2(170.,1540.),.032*sin(t*1.3+1.));
 d+=el(p,vec2(810.,1546.),vec2(112.,104.))*don(p,vec2(830.,1700.),.030*sin(t*1.05+2.1));
 d+=el(p,vec2(95.,1420.),vec2(118.,112.))*don(p,vec2(70.,1560.),.020*sin(t*.95+.6));
 d+=el(p,vec2(140.,1610.),vec2(140.,90.))*vec2(2.6*sin(t*.9+p.y*.01),1.4*sin(t*1.1+p.x*.02));
 d+=el(p,vec2(310.,1640.),vec2(84.,70.))*vec2(2.2*sin(t*1.05+1.),1.2*sin(t*1.2+p.x*.02));
 d+=el(p,vec2(172.,1290.),vec2(52.,62.))*don(p,vec2(130.,1345.),.05*sin(t*1.6+.4));
 d+=el(p,vec2(40.,1090.),vec2(56.,70.))*don(p,vec2(20.,1160.),.045*sin(t*1.5));
 d+=el(p,vec2(925.,1470.),vec2(60.,110.))*don(p,vec2(910.,1640.),.026*sin(t*1.4+3.));
 float h=clamp((1500.-p.y)/640.,0.,1.);d.x+=smoothstep(812.,846.,p.x+max(0.,p.y-1180.)*.02)*step(860.,p.y)*h*h*(7.*sin(t*.85+p.y*.004)+2.4*sin(t*1.9+p.y*.013+p.x*.02));
 return d*smoothstep(0.,30.,p.x)*smoothstep(941.,911.,p.x)*smoothstep(-2.,34.,p.y);}`;
const GOK = `precision highp float;uniform sampler2D T,A,B;uniform float t,ak,kap,isik;uniform vec4 gol;varying vec2 v;varying vec2 pp;varying float is;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
const vec2 S=vec2(941.,1672.);
uniform float yb[7];
vec2 al(vec2 p){return (texture2D(A,p/S).xy*255.-127.5)/127.5;}
/* boncuğun s kadar önceki yeri: eğri yolu izlesin diye ara adımla */
vec2 onc(vec2 p,vec2 d,float s){vec2 m=p-d*s*.5;return p-al(m)*s;}
float yil(vec2 p,vec2 c,float r){return exp(-dot(p-c,p-c)/(r*r));}
vec3 gok(vec2 p){vec2 u=p/S;vec4 f=texture2D(A,u);vec2 d=(f.xy*255.-127.5)/127.5;float L=length(d);vec3 c;
 float su=smoothstep(1532.,1552.,p.y)*ar(mix(282.,430.,smoothstep(1585.,1625.,p.y)),mix(716.,610.,smoothstep(1580.,1640.,p.y)),18.,p.x);
 if(su>0.)u.x+=su*(3.4*sin(p.y*.34+t*1.9)+2.2*sin(p.y*.19-t*1.25))/941.;
 c=texture2D(T,u).rgb;
 if(L>.045){float n=.5*sin(p.x*.012+p.y*.006)+.5*sin(p.y*.014-p.x*.005),a=fract(ak+n),b=fract(ak+n+.5),w=abs(2.*a-1.);
  vec3 x=mix(texture2D(T,onc(p,d,(a-.5)*AMP)/S).rgb,texture2D(T,onc(p,d,(b-.5)*AMP)/S).rgb,w),m=texture2D(B,u).rgb;
  float k=clamp(L*1.7-.35,0.,1.);x=m+(x-m)*mix(1.,1./sqrt(w*w+(1.-w)*(1.-w)),k);c=mix(c,x,smoothstep(.045,.12,L));}
 float l=dot(c,vec3(.33));
 /* boncuk pırıltısı ve gökyüzünden geçen ışık */
 vec2 h=floor(p/11.),q=p-(h+.5)*11.;float r=rs(h),g=pow(max(0.,sin(t*(.5+r*1.3)+r*40.)),26.)*exp(-dot(q,q)/9.);
 c+=f.z*g*smoothstep(.22,.62,l)*vec3(.62,.60,.50);
 c*=1.+f.z*.20*sin(p.x*.017+p.y*.008-t*1.15)*sin(p.y*.013-p.x*.005+t*.62);
 if(p.y<640.){
  /* girdaplara doğru dönerek giren ışık */
  vec2 e=p-vec2(478.,178.);float r1=length(e)+1.,w1=(1.-smoothstep(95.,172.,r1))*smoothstep(4.,26.,r1);c*=1.+f.z*w1*.46*(pow(.5+.5*sin(2.*atan(e.y,e.x)+4.6*log(r1)-t*-1.7),3.)*1.55-.42);
  e=p-vec2(705.,325.);r1=length(e)+1.;w1=(1.-smoothstep(62.,112.,r1))*smoothstep(3.,20.,r1);c*=1.+f.z*w1*.46*(pow(.5+.5*sin(2.*atan(e.y,e.x)+4.6*log(r1)-t*-2.),3.)*1.55-.42);
  /* yıldızlar ve ay: sırayla söner, yeniden yanar */
  float g0=0.,g1=0.,y;
  y=yil(p,vec2(113.,52.),66.);g0+=y;g1+=y*yb[0];y=yil(p,vec2(250.,120.),52.);g0+=y;g1+=y*yb[1];y=yil(p,vec2(668.,143.),48.);g0+=y;g1+=y*yb[2];y=yil(p,vec2(646.,24.),36.);g0+=y;g1+=y*yb[3];y=yil(p,vec2(85.,365.),52.);g0+=y;g1+=y*yb[4];y=yil(p,vec2(55.,537.),64.);g0+=y;g1+=y*yb[5];y=yil(p,vec2(856.,122.),98.);g0+=y;g1+=y*yb[6];
  float k0=clamp(g0*1.35,0.,1.),yn=g1/max(g0,.001);c*=mix(vec3(1.),mix(vec3(.30,.33,.46),vec3(1.16,1.12,1.02),yn),k0);}
 /* köyün pencereleri */
 float ko=ar(1400.,1668.,6.,p.y)*ar(262.,772.,20.,p.x)*smoothstep(.22,.5,c.r-c.b)*smoothstep(.45,.7,c.r);vec2 z=floor(p/vec2(16.,19.));c*=1.+ko*(.20*sin(t*(1.+rs(z)*2.2)+rs(z+3.)*6.28)+.07);
 return c;}
`;
const ZVS = ORT + `attribute vec2 a;varying vec2 v;varying vec2 pp;varying float is;${SAL}
void main(){v=a;is=1.;vec2 q=a+oyna(a);q.y=my(q.y);pp=q;gl_Position=yer(q);}`;
const ZFS = GOK + `void main(){vec3 c=gok(v);float s=1.-gol.z*(exp(-max(pp.x-gol.x,0.)/110.)+exp(-max(gol.y-pp.x,0.)/110.));gl_FragColor=vec4(c*mix(vec3(.42,.40,.50),vec3(1.),isik)*max(s,.2),1.);}`;
/* kapak: iki kanat, kenarlarından ağır ağır açılır; m: açı, bükülme, yön, kalınlık kayması */
const KAN = `uniform vec4 m;
vec3 kanat(float s,float o){float k=m.y/470.+1e-5,A=m.x-m.y*.42,g=A+k*s;vec2 r=vec2((sin(g)-sin(A))/k,(cos(A)-cos(g))/k);r+=vec2(-sin(g),cos(g))*o;return vec3(r,g);}
vec4 yans(float X,float y,float z){float D=2500./(2500.-z);float x=470.5+(X-470.5)*D;if(m.z>.5)x=941.-x;float yy=Hs/G*.5+(y-Hs/G*.5)*D;return yer(vec2(x,yy));}`;
const KVS = ORT + KAN + SAL.slice(0, SAL.indexOf('vec2 oyna')) + `attribute vec2 a;varying vec2 v;varying vec2 pp;varying float is;
void main(){v=vec2(m.z>.5?941.-a.x:a.x,a.y);vec3 k=kanat(a.x,m.w);/* kâğıdın ortası ve mühür hiç oynamaz, yalnız boncuklar dalgalanır */vec2 sb=abs(v-vec2(462.,790.))/330.;sb*=sb;vec2 dl=dalga(v)*smoothstep(.90,1.22,pow(dot(sb,sb),.25))*smoothstep(0.,30.,a.x)*smoothstep(470.,440.,a.x)*smoothstep(-2.,34.,a.y);is=1.-.30*sin(clamp(k.z,0.,1.6))*(m.z>.5?.6:1.);pp=v;gl_Position=yans(k.x+(m.z>.5?-dl.x:dl.x)*cos(k.z),my(a.y+dl.y),k.y);}`;
const KFS = GOK + `void main(){vec3 c=gok(v);vec2 q=v-vec2(460.,780.);float r=length(q);
 float bd=q.x*.8+q.y*.6,sw=mod(t*150.,1150.)-420.;c+=(1.-smoothstep(150.,166.,r))*vec3(.55,.46,.27)*exp(-pow((bd-sw)/34.,2.))*smoothstep(.25,.75,c.r);
 gl_FragColor=vec4(c*is*isik,1.);}`;
/* kesit: yaldızlı kâğıt kenarı ve ikiye ayrılan mumun içi */
const SVS = ORT + KAN + `attribute vec2 a;varying vec2 w;varying float ic;
void main(){float dy=(a.y-780.)/163.,mu=abs(dy)<1.?30.*pow(1.-dy*dy,.32):0.;ic=mu;float o=mix(-17.,mu,a.x);w=vec2(o,a.y);vec3 k=kanat(470.,o);gl_Position=yans(k.x,my(a.y),k.y);}`;
const SFS = `precision highp float;varying vec2 w;varying float ic;uniform float t;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c;if(w.x<0.){float s=.82+.18*sin(w.x*1.1);c=mix(vec3(.62,.43,.17),vec3(1.,.86,.55),.5+.5*sin(w.y*.012+t*.8))*s;}
 else{float h=w.x/max(ic,1.);c=mix(vec3(.46,.30,.10),vec3(.80,.60,.28),h)*(.86+.2*rs(floor(vec2(w.x*.5,w.y*.16))));c=mix(c,vec3(1.,.88,.58),smoothstep(.82,1.,h));}gl_FragColor=vec4(c,1.);}`;
/* ---------- sayfalardaki çizimler ---------- */
const PVS = d => ORT + `attribute vec2 a;uniform vec4 k,n;uniform vec3 mr;uniform float gir;varying vec2 v;varying vec2 dy;${d}
void main(){vec2 p=k.xy+a*k.zw;v=p;vec2 q=mr.xy+(p-vec2(k.x+k.z*.5,k.y+k.w*.5)+oyna(p))*mr.z;dy=q;gl_Position=yer(q);}`;
const PFS = r => `precision highp float;varying vec2 v;varying vec2 dy;uniform sampler2D T,MA;uniform vec4 M;uniform float t,al,gir;uniform vec4 kt;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
vec4 al_(vec2 p){vec2 u=(p-kt.xy)/kt.zw;return texture2D(T,u)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
${r}
float ters(float y){y/=M.z;float a=500.-M.x,b=a+590.*M.y;return y<a?y+M.x:y<b?500.+(y-a)/M.y:1090.+y-b;}
void main(){gl_FragColor=renk(v)*al*texture2D(MA,vec2(dy.x/941.,ters(dy.y)/1672.)).a;}`;
const PARIL = (h, s) => `vec2 hh=floor(p/${h}.),qq=p-(hh+.5)*${h}.;float rr=rs(hh),g=pow(max(0.,sin(t*(.8+rr*1.8)+rr*40.)),18.)*exp(-dot(qq,qq)/${s});`;
const CIZ = {
 3: [`vec2 oyna(vec2 p){vec2 d=vec2(0.);float y=clamp((835.-p.y)/190.,0.,1.);
  float a=el(p,vec2(158.,712.),vec2(118.,150.))*(1.-smoothstep(206.,236.,p.x)*smoothstep(650.,680.,p.y)),b=el(p,vec2(778.,745.),vec2(78.,96.))*smoothstep(738.,768.,p.x);
  d+=a*y*vec2(7.*sin(t*1.2+p.y*.012)+2.2*sin(t*2.7+p.x*.06),2.2*sin(t*2.1+p.x*.05));d+=b*y*vec2(6.5*sin(t*1.3+1.4+p.y*.012)+2.2*sin(t*2.9+p.x*.06),2.*sin(t*2.2+p.x*.05));return d;}`,
  `vec4 renk(vec2 p){float w=smoothstep(836.,846.,p.y);p.x+=w*(3.6*sin(p.y*.46+t*2.1)+2.4*sin(p.y*.23-t*1.5));vec4 c=al_(p);float s=smoothstep(.20,.46,c.r-c.b)*smoothstep(.62,.80,c.r)*step(215.,p.x+w*200.);
  vec2 h=floor(vec2((p.x-15.)/40.,p.y<760.?0.:p.y<836.?1.:2.));float on=smoothstep(0.,.12,gir*1.35-(p.x-100.)/760.-rs(h)*.12);
  float f=.90+.13*sin(t*(1.+rs(h)*1.7)+rs(h+3.)*6.28)+.05*sin(t*7.+rs(h)*9.);c.rgb*=mix(vec3(1.),mix(vec3(.42,.34,.38),vec3(f)*vec3(1.05,1.02,.98),on),s);${PARIL(9, '6.')}c.rgb+=c.a*w*g*vec3(.5,.45,.3);return c;}`],
 4: [`uniform float no;vec2 oyna(vec2 p){if(no<.5)return don(p,vec2(212.,724.),.075*sin(t*1.5));
  if(no<1.5){float u=mod(t,3.4),a=.10*(1.-exp(-pow((u-1.)/.16,2.))*.0-smoothstep(.55,.95,u)*(1.-smoothstep(1.15,2.2,u)));a-=.028*exp(-max(u-.95,0.)*7.)*sin(max(u-.95,0.)*30.)*step(.95,u);return p.x<212.?don(p,vec2(172.,842.),-a):don(p,vec2(250.,842.),a);}
  if(no<2.5)return don(p,vec2(208.,902.),.06*sin(t*1.3));if(no<3.5){float u=mod(t+1.,4.6),k=smoothstep(0.,.5,u)*(1.-smoothstep(1.3,1.9,u));return don(p,vec2(207.,1046.),.045*k*sin(t*9.)*exp(-u*.6))+vec2(0.,-2.5*k);}
  return p.x<220.6?don(p,vec2(204.,1156.),.085*sin(t*2.4)):don(p,vec2(256.,1140.),.09*sin(t*2.4+1.2))+vec2(0.,-7.*abs(sin(t*2.4)));}`,
  `uniform float no;vec4 renk(vec2 p){vec4 c=al_(p);if(no>.5&&no<1.5&&p.y<757.&&p.x>192.&&p.x<232.&&c.r>c.b*1.7){float u=mod(t,3.4);c*=smoothstep(.85,1.,u)*(1.-smoothstep(1.5,2.3,u));}${PARIL(8, '5.')}c.rgb+=c.a*g*smoothstep(.4,.8,dot(c.rgb,vec3(.33))/max(c.a,.01))*vec3(.7,.66,.5);return c;}`],
 5: [`vec2 oyna(vec2 p){return p.x<404.?don(p,vec2(384.,592.),.05*sin(t*1.2)):p.x>536.?don(p,vec2(556.,592.),-.05*sin(t*1.2)):vec2(0.);}`,
  `vec4 renk(vec2 p){vec2 e=p-vec2(471.6,589.4);float r=length(e);if(r<59.){float a=t*.16,s=sin(a),k=cos(a);vec4 c=al_(vec2(471.6,589.4)+vec2(k*e.x-s*e.y,s*e.x+k*e.y));p=e;${PARIL(9, '6.')}c.rgb+=c.a*g*vec3(.6,.58,.5);float an=atan(e.y,e.x);c.rgb+=c.a*.16*pow(max(0.,cos(an+2.2+.5*sin(t*.6))),12.);return c;}vec4 c=al_(p);float b=mod(t*70.,420.)-40.;c.rgb+=c.a*vec3(.45,.40,.25)*exp(-pow((p.y-530.-b)/12.,2.));return c;}`],
 6: [`vec2 oyna(vec2 p){float h=clamp((962.-p.y)/440.,0.,1.),f=p.x*.0125;vec2 d=vec2(10.5*pow(h,1.15)*sin(t*1.75+f),3.4*h*sin(t*3.5+f*2.));
  float ay=1.-.8*smoothstep(912.,958.,p.y),e=clamp((p.y-705.)/190.,0.,1.);
  d+=el(p,vec2(285.,850.),vec2(150.,150.))*e*ay*vec2(8.*sin(t*2.1-p.y*.022+p.x*.012),4.6*sin(t*2.1+p.x*.045));
  d+=el(p,vec2(525.,860.),vec2(165.,150.))*e*ay*vec2(9.*sin(t*2.1-p.y*.02+p.x*.012+1.),5.*sin(t*2.1+p.x*.04+1.));
  d+=el(p,vec2(735.,840.),vec2(150.,150.))*e*ay*vec2(9.*sin(t*2.1-p.y*.02+p.x*.012+2.),5.4*sin(t*2.1+p.x*.04+2.));
  d+=smoothstep(745.,815.,p.x)*ar(700.,900.,40.,p.y)*vec2(6.*sin(t*2.1+p.y*.018),8.*sin(t*2.1+.6));
  d+=el(p,vec2(328.,565.),vec2(52.,84.))*don(p,vec2(322.,650.),.10*sin(t*1.75+1.2));
  d+=el(p,vec2(668.,570.),vec2(46.,86.))*don(p,vec2(652.,655.),.085*sin(t*1.75+2.2));return d;}`,
  `vec4 renk(vec2 p){vec4 c=al_(p);${PARIL(8, '5.')}float l=max(c.r,max(c.g,c.b))/max(c.a,.01),s=(max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))/max(c.a,.01),el=step(700.,p.y);c.rgb+=c.a*g*mix(smoothstep(.45,.8,l)*.6,1.,el*smoothstep(.10,.25,s))*vec3(.85,.83,.78);return c;}`],
 8: [`vec2 oyna(vec2 p){return vec2(1.6*sin(t*.8+p.y*.01),4.*sin(t*.9+p.x*.006));}`,
  `vec4 renk(vec2 p){vec4 c=al_(p);float x=(p.x-40.)/850.+.08*sin(p.y*.012)+.022*sin(p.y*.055+p.x*.03)+.012*sin(p.y*.17-p.x*.11),s=gir*1.38-.14,a=1.;float k=exp(-pow((s-x-.06)/.05,2.));c.rgb+=c.a*k*vec3(.55,.52,.38);
  ${PARIL(10, '7.')}float l=dot(c.rgb,vec3(.33))/max(c.a,.01);c.rgb+=c.a*g*smoothstep(.12,.4,l)*vec3(.75,.75,.7);float bd=p.x+p.y*.45,w=mod(t*210.,2600.)-200.;c.rgb+=c.a*vec3(.30,.34,.42)*exp(-pow((bd-w)/60.,2.))*smoothstep(.10,.5,l);return c;}`]
};
const TVS = ORT + `attribute vec4 a;attribute vec4 b;attribute vec4 r;varying vec4 u;varying vec4 c;void main(){u=b;c=r;gl_Position=yer(a.xy+a.zw);}`;
const TFS = `precision highp float;varying vec4 u;varying vec4 c;
void main(){vec4 o;if(u.z<1.5){float d=length(u.xy);float g=max(exp(-d*d*4.2)-.015,0.);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<2.5){vec2 p=abs(u.xy);float s=exp(-p.x*26.)*pow(max(1.-p.y,0.),2.2)+exp(-p.y*26.)*pow(max(1.-p.x,0.),2.2);vec2 q=abs(vec2(u.x+u.y,u.x-u.y))*.7071;s+=.45*(exp(-q.x*30.)*pow(max(1.-q.y*1.7,0.),2.)+exp(-q.y*30.)*pow(max(1.-q.x*1.7,0.),2.));s+=.8*exp(-dot(p,p)*70.);s=min(s,1.);o=vec4(c.rgb*s*c.a,s*c.a*u.w);}
 else{float x=(u.x+1.)*.5,g=pow(x,2.4)*exp(-u.y*u.y*7./(.12+x))*(1.-smoothstep(.96,1.,x));o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 gl_FragColor=o;}`;

/* ---------- motor ---------- */
window.Sahne = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs.replace(/AMP/g, OPT.amp || '54.')]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, at = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const ZP = prog(ZVS, ZFS), KP = prog(KVS, KFS), SP = prog(SVS, SFS), TP = prog(TVS, TFS), PP = []; const pr = i => CIZ[i] && (PP[i] || (PP[i] = prog(PVS(CIZ[i][0]), PFS(CIZ[i][1]))));
  const tampon = (v, x) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b, e, n: x.length }; };
  const izgara = (x0, y0, x1, y1, nx, ny) => { const v = [], x = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; x.push(a, a + 1, b, b, a + 1, b + 1); } return tampon(v, x); };
  const AG = izgara(0, 0, SW, SH, 80, 152), KG = izgara(0, 0, 470, SH, 26, 48), SG = izgara(0, 0, 1, SH, 6, 209), PG = izgara(0, 0, 1, 1, 100, 76), KUC = izgara(0, 0, 1, 1, 30, 24), sb = gl.createBuffer();
  const doku = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return t; };
  const D = {}; const yukle = ad => D[ad] && D[ad].s ? D[ad].s : (D[ad] = { s: new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { D[ad].i = ad == 'maske' ? i : 0; D[ad].t = doku(i); ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = () => { D[ad].s = null; er(ad); }; i.src = (OPT.resim || {})[ad] || OPT.yol + ad + (/^(ak|mas)/.test(ad) ? '.png' : '.webp'); }) }).s;
  let W = 1, H = 1, Hs = SH, M = harita(SH), dpr = 1;
  const boy = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 3); while (w * h * dpr * dpr > 2.6e6) dpr *= .94; W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * SW / w; M = harita(Hs); };
  let ZZ = 1; const kur = (P, t, Z) => { gl.useProgram(P.p); gl.uniform1f(P.u.t, t); gl.uniform1f(P.u.Hs, Hs); gl.uniform1f(P.u.Z, Z || 1); gl.uniform1f(P.u.G, M.g); P.u.M && gl.uniform4f(P.u.M, M.ku, M.k, M.sq, 0); };
  const ag = (P, g) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.e); gl.enableVertexAttribArray(P.at.a); gl.vertexAttribPointer(P.at.a, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
  const bag = (P, L) => L.forEach(([u, ad], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform1i(P.u[u], i); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  /* ışık tanecikleri: 1 hale, 2 yıldız, 3 kayan yıldız */
  const MAXS = 300, SV = new Float32Array(MAXS * 72), kose = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]; let sn = 0, MS = null;
  const tane = (x, y, gx, gy, a, tur, r, g, b, al, ek = 0) => { if (MS) al *= MS(x, y); if (sn >= MAXS || al <= .003) return; const s = Math.sin(a), c = Math.cos(a); let o = sn * 72; for (const [i, j] of kose) { const X = i * gx, Y = j * gy; SV[o++] = x; SV[o++] = y; SV[o++] = c * X - s * Y; SV[o++] = s * X + c * Y; SV[o++] = i; SV[o++] = j; SV[o++] = tur; SV[o++] = ek; SV[o++] = r; SV[o++] = g; SV[o++] = b; SV[o++] = al; } sn++; };
  const taneler = (t, Z) => { if (!sn) return; kur(TP, t, Z); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, sn * 72), gl.DYNAMIC_DRAW); for (const [n, o] of [['a', 0], ['b', 16], ['r', 32]]) { gl.enableVertexAttribArray(TP.at[n]); gl.vertexAttribPointer(TP.at[n], 4, gl.FLOAT, false, 48, o); } gl.drawArrays(gl.TRIANGLES, 0, sn * 6); for (const n of ['b', 'r']) gl.disableVertexAttribArray(TP.at[n]); sn = 0; };
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(20270918), Y = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), v: .6 + rnd() * .8, f: rnd() * 6.283, b: rnd(), d: rnd() * 2 - 1 }));
  const S = { t: 0, ak: 0, hiz: 0, gir: [0, 0, 0, 0, 0, 0, 0, 0, 0] };
  /* yıldızların ve ayın parlaklığı: her biri kendi sırasında söner, yeniden yanar (0..1) */
  const YB = new Float32Array(7), SR = [[6.4, 0], [5.2, 1.7], [5.8, 3.1], [4.6, .9], [5.5, 4.2], [6.8, 2.5], [8.6, 5.4]];
  const yan = t => SR.forEach(([L, f], i) => { const u = ((t + f) % L) / L; YB[i] = .06 + .94 * (1 - sm((u - .52) / .17) + sm((u - .80) / .18)) * (.93 + .07 * Math.sin(t * 5 + i * 2)); });
  const dal = (x, y) => { const w = (1 - sm((y - 430) / 630)) * sm(x / 30) * sm((941 - x) / 30) * sm((y + 2) / 36), t = S.t, a = x * .0165 - t * 1.25; return [x + w * 4.6 * Math.sin(y * .0135 - t * .95 + x * .004), y + w * (8.6 * Math.sin(a + y * .0045) + 3.2 * Math.sin(a * 1.9 - y * .008 + 1.3))]; };
  /* gökteki altın yıldızlar ve ay */
  const YIL = [[113, 52, 1.15], [250, 120, .95], [668, 143, .9], [646, 24, .7], [85, 365, .95], [55, 537, 1.1]];
  const gokyuzu = (t, al, kay) => { const m = y => M.my(y); YIL.forEach(([x0, y0, b], i) => { const k = YB[i], [x, y] = dal(x0, y0); tane(x, m(y), 104 * b * (.55 + .5 * k), 104 * b * (.55 + .5 * k), 0, 1, 1, .72, .26, .30 * al * k * k, .15); tane(x, m(y), 74 * b * (.35 + .8 * k), 74 * b * (.35 + .8 * k), .12 * Math.sin(t * .4 + i), 2, 1, .95, .74, .78 * al * k * k * k, .1); });
    { const k = YB[6], [x, y] = dal(845, 120), [a, c] = dal(812, 92); tane(x, m(y), 150, 150, 0, 1, 1, .78, .34, .26 * al * k * k, .1); tane(a, m(c), 52 * k, 52 * k, .2, 2, 1, .97, .82, .85 * al * Math.pow(k, 4), .1); }
    if (kay) for (let q = 0; q < 2; q++) { const L = q ? 11.3 : 7.1, T = (t + q * 4.7 + 2) / L, n = Math.floor(T), u = (T - n) * L / 1.25; if (u < 1) { const r = Y[(n * 7 + q * 31) % 90], a = .30 + r.d * .16, x0 = 120 + r.x * 330, y0 = 22 + r.b * 90, d = u * u * (3 - 2 * u) * (330 + 160 * r.y), al2 = Math.sin(Math.PI * u); tane(x0 + Math.cos(a) * d, m(y0) + Math.sin(a) * d, 92, 11, a, 3, 1, .97, .86, .95 * al * al2); tane(x0 + Math.cos(a) * (d + 86), m(y0) + Math.sin(a) * (d + 86), 26, 26, t, 2, 1, .98, .88, .9 * al * al2); } } };
  /* yükselen altın tozu */
  const toz = (n, t, al) => { const B = Hs / M.g + 80; for (let i = 0; i < n; i++) { const q = Y[i], T = t * q.v, y = B - ((q.y * B + T * 21) % B) - 40, x = q.x * 941 + 26 * Math.sin(T * .7 + q.f) + 9 * Math.sin(T * 1.7 + q.f * 2), k = Math.pow(.5 + .5 * Math.sin(T * 2.1 + q.f), 2), r = 3.2 + q.b * 4.2; tane(x, y, r, r, 0, 1, .86, .62, .20, al * (.22 + .78 * k), .75); if (i % 4 == 0) tane(x, y, r * 4.2, r * 4.2, q.d, 2, .98, .82, .46, al * k * .85, .35); } };
  const PL = OPT.plaka || {}, sira = i => (PL[i] || []);
  /* çizimdeki bir noktanın ekrandaki yeri */
  let DY = 0; const nok = (b, x, y) => { const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2; return [cx + (x - cx) * M.o, M.my(cy) + (y - cy) * M.o + DY]; };
  const cizimler = (i, t, al, dy, Z) => { const P = pr(i); if (!P || !D['m' + i] || !D['m' + i].t || al <= .003) return; kur(P, t, Z); const K = OPT.doku[i]; bag(P, [['T', 'm' + i], ['MA', 'maske']]); gl.uniform4f(P.u.kt, ...K); gl.uniform1f(P.u.al, al); P.u.gir && gl.uniform1f(P.u.gir, S.gir[i]); sira(i).forEach((b, j) => { gl.uniform4f(P.u.k, ...b); gl.uniform3f(P.u.mr, b[0] + b[2] / 2, M.my(b[1] + b[3] / 2) + dy, M.o); P.u.no && gl.uniform1f(P.u.no, j); ag(P, i == 4 ? KUC : PG); }); };
  const yildiz = (b, x, y, r, t, f, al, c = [1, .96, .80]) => { if (!b) return; const k = Math.pow(Math.max(0, Math.sin(t * 1.3 + f)), 7), p = nok(b, x, y); tane(p[0], p[1], r * (.5 + .6 * k), r * (.5 + .6 * k), .15 * Math.sin(t + f), 2, ...c, k * al, .25); };
  const CZ = { 1: [737, 921], 2: [776, 1048], 4: [577], 6: [1111], 7: [554, 1143] };
  const LAMBA = [168, 212, 270, 363, 438, 501, 622, 654, 724];
  const EK = (i, t, al, dy) => { (CZ[i] || []).forEach((y, j) => { const b = [254, y - 20, 433, 40]; [[470, y, 34], [420, y, 20], [518, y, 20]].forEach(([x, yy, r], n) => { const k = Math.pow(Math.max(0, Math.sin(t * 1.1 + j * 1.7 + n * 1.3)), 5), p = nok(b, x, yy); tane(p[0], p[1], r * (.5 + .7 * k), r * (.5 + .7 * k), 0, 2, 1, .86, .48, k * al * .95, .5); }); });
    if (i == 3) { const b = sira(3)[0]; LAMBA.forEach((x, j) => { const p = nok(b, x, 816), g = sm(S.gir[3] * 1.6 - (x - 100) / 760), k = .8 + .14 * Math.sin(t * 3.1 + j * 2) + .06 * Math.sin(t * 9 + j); tane(p[0], p[1], 24 * k, 24 * k, 0, 1, 1, .72, .26, .55 * al * k * g, .45); }); [[262, 716], [330, 718], [404, 706], [480, 694], [528, 692], [577, 690], [626, 680], [482, 778], [528, 774], [577, 770], [626, 770], [398, 780]].forEach(([x, y], j) => yildiz(b, x, y, 24, t, j * 1.9, al * S.gir[3])); }
    if (i == 5) { const b = sira(5)[0]; for (let j = 0; j < 7; j++) { const a = j * .9 + t * .16; yildiz(b, 471.6 + 46 * Math.cos(a), 589.4 + 46 * Math.sin(a), 24, t, j * 2.1, al); } yildiz(b, 384, 548, 22, t, 1, al); yildiz(b, 558, 546, 22, t, 3, al); }
    if (i == 4) [[0, 190, 660], [0, 236, 664], [1, 180, 770], [1, 238, 768], [2, 170, 925], [2, 240, 926], [2, 205, 872], [3, 207, 970], [3, 180, 1010], [3, 236, 1016], [4, 256, 1096], [4, 206, 1120]].forEach(([n, x, y], j) => yildiz(sira(4)[n], x, y, 26, t, j * 1.7, al));
    if (i == 6) { const b = sira(6)[0]; [[152, 634], [402, 648], [446, 648], [674, 524], [300, 770], [290, 880], [520, 760], [560, 850], [480, 900], [730, 790], [800, 850], [700, 900], [345, 800]].forEach(([x, y], j) => yildiz(b, x, y, j < 4 ? 26 : 30, t * 1.15, j * 1.57, al)); }
    if (i == 8) { const b = sira(8)[0]; [[110, 700], [330, 540], [250, 640], [160, 860], [330, 900], [440, 720], [520, 690], [470, 800], [640, 600], [760, 590], [860, 700], [800, 860], [610, 830], [880, 900], [560, 900], [720, 740]].forEach(([x, y], j) => yildiz(b, x, y, 36, t * 1.1, j * 2.3, al * sm(S.gir[8] * 1.6 - (x / 941)))); } };
  const zemin = (t, Z, isik, gol) => { kur(ZP, t, Z); bag(ZP, [['T', 'gok'], ['A', 'akis'], ['B', 'az']]); gl.uniform1f(ZP.u.ak, S.ak); gl.uniform1fv(ZP.u['yb[0]'], YB); gl.uniform1f(ZP.u.isik, isik); gl.uniform4f(ZP.u.gol, ...gol); ag(ZP, AG); };
  const hazir = i => !CIZ[i] || !!(D['m' + i] && D['m' + i].t);
  const icerik = (i, t, al, dy, Z) => { if (al <= .003) return; cizimler(i, t, al, dy, Z); DY = dy; MS = pencere; EK(i, t, al, dy); MS = null; DY = 0; taneler(t, Z); };
  /* kâğıt penceresi: x, ekrandaki y -> görünürlük */
  let MV = null; const ters = y => { y /= M.sq; const a = 500 - M.ku, b = a + 590 * M.k; return y < a ? y + M.ku : y < b ? 500 + (y - a) / M.k : 1090 + y - b; };
  const pencere = (x, y) => { if (!MV) return 1; const X = Math.round(x / 941 * 313), Y2 = Math.round(ters(y) / 1672 * 556); return X < 0 || Y2 < 0 || X > 313 || Y2 > 556 ? 0 : MV[(Y2 * 314 + X) * 4 + 3] / 255; };
  /* aynı pencere yazılar için: ekranın boyuna göre uzatılmış maske */
  const maske = () => { const i = D.maske && D.maske.i; if (!i) return ''; if (!MV) { const c = document.createElement('canvas'); c.width = 314; c.height = 557; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 314, 557); MV = x.getImageData(0, 0, 314, 557).data; } const c = document.createElement('canvas'), k = 360 / 941; c.width = 360; c.height = Math.round(Hs * k); const x = c.getContext('2d'), G = M.g, X0 = (470.5 - 470.5 * G) * k, W2 = 941 * G * k, q = i.width / 941; for (const [a, b] of [[0, 500], [500, 1090], [1090, 1672]]) { const y0 = M.my(a) * G * k, y1 = M.my(b) * G * k; x.drawImage(i, 0, a * q, i.width, (b - a) * q, X0, y0, W2, y1 - y0 + (b < 1672 ? .6 : 0)); } return c.toDataURL('image/png'); };
  /* iki sayfa arası: kâğıdın boyu */
  const ara = () => M.my(1292) - M.my(252);
  const Zt = t => 1.014 + .008 * Math.sin(t * .23);
  const sayfalar = (t, poz, Z) => { for (let i = Math.max(1, Math.floor(poz)); i <= Math.min(8, Math.ceil(poz)); i++) { const d = poz - i; if (Math.abs(d) < .999) icerik(i, t, 1, -d * ara(), 1); } };
  /* kapak: iki kanat aynı anda, aynı ağırlıkla açılır */
  const kapak = (e, t) => { if (e > .995) return; const th = 1.66 * Math.pow(e, 1.35), cu = .42 * Math.sin(Math.PI * Math.min(1, e * 1.12));
    for (const y of [0, 1]) { kur(KP, t, 1); bag(KP, [['T', 'kapak'], ['A', 'akis_k'], ['B', 'az_k']]); gl.uniform1f(KP.u.ak, S.ak); gl.uniform1fv(KP.u['yb[0]'], YB); gl.uniform1f(KP.u.isik, 1); gl.uniform4f(KP.u.m, th, cu, y, 0); ag(KP, KG); if (e > .002) { kur(SP, t, 1); gl.uniform4f(SP.u.m, th, cu, y, 0); ag(SP, SG); } } };
  const kenar = e => { const th = 1.66 * Math.pow(e, 1.35), cu = .42 * Math.sin(Math.PI * Math.min(1, e * 1.12)), k = cu / 470 + 1e-5, A = th - cu * .42, g = A + cu, X = (Math.sin(g) - Math.sin(A)) / k, z = (Math.cos(A) - Math.cos(g)) / k, Dd = 2500 / (2500 - z); return 470.5 + (X - 470.5) * Dd; };
  const ciz = (t, poz, e) => { S.t = t; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.05, .10, .24, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!D.gok || !D.gok.t) return; yan(t); const Z = Zt(t);
    if (e < 1) { const x = kenar(e); if (e > .0005) { zemin(t, mix(1.07, Z, sm(e)), mix(.25, 1, sm(e * 1.5)), [x, 941 - x, .62 * (1 - sm(e * 1.05)), 0]); gokyuzu(t, sm(e * 2 - .5), 0); taneler(t, Z); if (e > .17) icerik(1, t, sm((e - .2) / .3), 0, 1);
        const p = sm(e / .05) * (1 - sm((e - .10) / .50)); tane(470, Hs / M.g * .47, 60 + e * 900, Hs / M.g * .62, 0, 1, 1, .82, .46, .75 * p); taneler(t, 1); }
      kapak(e, t); if (e < .1) { gokyuzu(t, 1 - sm(e / .07), 0); [[236, 604, 0], [712, 551, 1.6], [167, 1017, 3.1], [710, 975, 4.6], [470, 690, 2.2], [462, 868, 5.2], [560, 720, 3.7], [350, 700, .8]].forEach(([a, b, f]) => { const k = Math.pow(Math.max(0, Math.sin(t * 1.15 + f)), 5); tane(a, M.my(b), 34 * (.5 + .7 * k), 34 * (.5 + .7 * k), 0, 2, 1, .90, .56, k * (1 - sm(e / .05)), .4); }); }
      if (e > .004) for (let i = 0; i < 90; i++) { const q = Y[i], k = 1 - Math.exp(-4.2 * e * q.v), a = sm(e / .05) * (1 - sm((e - .25 - q.b * .35) / .35)), r = 3 + q.b * 5; const x = 470 + q.d * 620 * k + 12 * Math.sin(t * 2 + q.f), y = Hs / M.g * (.06 + .88 * q.y) - 90 * e * q.v, l = .5 + .5 * Math.sin(t * 5 * q.v + q.f); tane(x, y, r, r, 0, 1, .98, .76, .34, a * (.35 + .65 * l), .7); if (i % 3 == 0) tane(x, y, r * 4.4, r * 4.4, q.d, 2, 1, .90, .60, a * l, .35); } taneler(t, 1); return; }
    zemin(t, Z, 1, [-2000, 3000, 0, 0]); gokyuzu(t, 1, 1); toz(poz > 7.5 ? 44 : 26, t, .8); taneler(t, Z); sayfalar(t, poz, Z); };
  /* her karede: akış hızı sayfa geçerken artar, görünen sayfanın girişi ilerler */
  const adim = (dt, poz, hiz, ac) => { S.hiz += (Math.min(Math.abs(hiz), 3) - S.hiz) * Math.min(1, dt * 5); S.ak = (S.ak + dt * (.36 + .22 * S.hiz)) % 1024; for (let i = 1; i < 9; i++) { const d = Math.abs(poz - i); if (d > .98) S.gir[i] = 0; else if (d < .6 && ac) S.gir[i] = Math.min(1, S.gir[i] + dt / 3.2); } };
  return { gl, boy, ciz, adim, kenar: e => e > .995 ? 0 : Math.max(0, 470.5 + (kenar(e) + 19 - 470.5) * M.g), yukle, hazir, S, my: y => M.my(y) * M.g, oran: () => M.o * M.g, x: x => 470.5 + (x - 470.5) * M.g, get g() { return M.g; }, get Hs() { return Hs; }, pr, maske, ara: () => ara() * M.g, get dpr() { return dpr; }, kis(k) { dpr *= k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
};
})();
