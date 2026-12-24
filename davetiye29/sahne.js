/* Özüm & Özkan: sahneler. Bütün hareket tek tuvalde, ekran kartında hesaplanır; resimler kesilmez, kendi dokusu bükülür. */
(() => {
'use strict';
const SW = 941, SH = 1672, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/* her sayfanın boyu ekrana göre açılır: yalnız boş kâğıt bölgeleri uzar ya da kısalır. ust/alt: kısa ekranda kırpılabilen pay, z: [baş, son, en az oran, uzama payı] */
const DUZEN = [
  { ust: 0, alt: 0, z: [[930, 1672, .5, 1]] },
  { ust: 55, alt: 20, z: [[548, 1040, .78, 1]] },
  { ust: 150, alt: 100, z: [[0, 200, .98, .25], [215, 690, .85, .45], [1530, 1672, .98, .3]] },
  { ust: 60, alt: 55, z: [[0, 200, .98, .15], [332, 396, .4, .15], [1046, 1600, .84, .5], [1600, 1672, .98, .2]] },
  { ust: 66, alt: 74, z: [[0, 90, .98, .25], [600, 1100, .92, .35], [1590, 1672, .98, .4]] },
  { ust: 90, alt: 120, z: [[748, 1480, .88, .75], [1480, 1672, .98, .25]] },
  { ust: 8, alt: 22, z: [[458, 1200, .84, .72], [1200, 1650, .86, .28]] }];
function harita(i, Hs) {
  const D = DUZEN[i]; let g = 1, fark = Hs - SH; if (!i && fark > 0) { g = Math.min(1.066, Hs / SH); fark = Hs / g - SH; }
  let ku = 0, kk = D.z.map(() => 1), sq = 1;
  if (fark >= 0) { const T = D.z.reduce((s, z) => s + z[3], 0); D.z.forEach((z, j) => kk[j] = 1 + fark * z[3] / T / (z[1] - z[0])); }
  else { let e = -fark; const C = D.ust + D.alt, k = Math.min(e, C); if (C) ku = k * D.ust / C; e -= k; const cap = D.z.map(z => (z[1] - z[0]) * (1 - z[2])), S = cap.reduce((a, b) => a + b, 0), r = Math.min(e, S); D.z.forEach((z, j) => kk[j] = 1 - r * cap[j] / S / (z[1] - z[0])); e -= r; if (e > .5) sq = Hs / (Hs + e); }
  const P = [[0, -ku]]; let y = 0, d = -ku; D.z.forEach((z, j) => { if (z[0] > y) { d += z[0] - y; P.push([z[0], d]); } d += (z[1] - z[0]) * kk[j]; y = z[1]; P.push([y, d]); }); if (y < SH) P.push([SH, d + SH - y]);
  P.forEach(p => p[1] *= sq); while (P.length < 10) P.push([P[P.length - 1][0] + 1, P[P.length - 1][1] + 1]);
  const f = v => { for (let j = 0; j < 9; j++) if (v <= P[j + 1][0] || j == 8) return P[j][1] + (v - P[j][0]) * (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]); };
  const o = v => { let r = 1; D.z.forEach((z, j) => { if (v >= z[0] && v <= z[1]) r = kk[j]; }); return r * sq; };
  return { P, f, o, g, u: new Float32Array(P.flat()) };
}

/* ---------- gölgelendiriciler ---------- */
const ORT = `precision highp float;uniform float t,Hs,Z,salla,O;uniform vec2 K[10];
float my(float y){float r=y;for(int i=0;i<9;i++){if(y>=K[i].x)r=K[i].y+(y-K[i].x)*(K[i+1].y-K[i].y)/max(K[i+1].x-K[i].x,.001);}return r;}
/* O: sayfanın şeritteki yeri */
vec4 yer(vec2 p){vec2 q=vec2(p.x/470.5-1.,1.-2.*p.y/Hs)*Z;q.y-=2.*O/Hs;return vec4(q,0.,1.);}
vec2 don(vec2 p,vec2 c,float a){p-=c;float s=sin(a),k=cos(a);return vec2(k*p.x-s*p.y,s*p.x+k*p.y)-p;}
float el(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.45,1.,length((p-c)/r));}
float ar(float a,float b,float f,float x){return smoothstep(a-f,a,x)*(1.-smoothstep(b,b+f,x));}
`;
const VS = d => ORT + `attribute vec2 a;varying vec2 v;varying vec2 pp;${d}
void main(){v=a;vec2 q=a+oyna(a);q.y=my(q.y);pp=vec2(q.x,q.y/Hs);gl_Position=yer(q);}`;
const FS = c => `precision highp float;varying vec2 v;varying vec2 pp;uniform sampler2D T,T2;uniform float t,isik;uniform vec2 F;
float rs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
${c}
void main(){vec3 c=renk(v);float a=(F.x>0.?smoothstep(0.,F.x,pp.y):1.)*F.y;gl_FragColor=vec4(c*mix(vec3(.86,.70,.60),vec3(1.),isik)*a,a);}`;
const DUZ = 'vec3 renk(vec2 p){return texture2D(T,p/vec2(941.,1672.)).rgb;}';
const liste = (n, L) => `vec4 ${n}(int i){${L.map((v, i) => `if(i==${i})return vec4(${v.map(x => (+x).toFixed(3)).join(',')});`).join('')}return vec4(0.);}`;
/* avize taşları: x, üst, alt, yarı genişlik */
const TAS = [[314, 338, 430, 21], [358, 376, 477, 21], [386, 372, 434, 14], [410, 400, 494, 16], [438, 378, 455, 14], [472, 424, 520, 27], [502, 388, 427, 9], [521, 384, 472, 20], [557, 396, 497, 18], [585, 372, 452, 15], [619, 356, 433, 23], [651, 300, 385, 15], [287, 302, 381, 15], [386, 184, 246, 16], [543, 182, 235, 13], [525, 232, 275, 14]];
/* alevler: x, fitil, uç, yarı genişlik */
const ALEV = [[411, 139, 100, 13], [292, 299, 263, 11], [331, 273, 227, 13], [420, 273, 233, 13], [505, 274, 234, 12], [611, 271, 224, 13], [648, 297, 256, 10], [234, 1087, 1065, 9], [386, 1106, 1084, 9], [565, 1071, 1051, 9], [645, 1114, 1095, 8], [710, 1095, 1076, 8]];
const HAR = [null,
`${liste('tas', TAS)}${liste('alev', ALEV)}
vec2 oyna(vec2 p){float T=t*1.72;vec2 d=vec2(0.);
 if(p.y<660.){
  float L=pow(clamp(p.y/520.,0.,1.),1.25),m=1.-smoothstep(552.,655.,p.y);
  d=vec2(L*(15.*sin(T-.55-p.y*.002+p.x*.0016)*(.75+.25*salla)+4.6*sin(t*2.5+p.x*.021-p.y*.004)),L*3.*cos(T-.4+p.x*.012))*m;
  float th=.043*salla*sin(T)+.007*sin(t*.83+1.),hw=mix(mix(27.,94.,smoothstep(88.,114.,p.y)),194.,smoothstep(204.,244.,p.y)),f=mix(9.,36.,smoothstep(80.,260.,p.y));
  float w=(1.-smoothstep(hw,hw+f,abs(p.x-470.)))*(1.-smoothstep(532.,625.,p.y));
  vec2 c=don(p,vec2(466.,-70.),-th);
  for(int i=0;i<16;i++){vec4 q=tas(i);float g=(1.-smoothstep(q.w*.8,q.w*1.35,abs(p.x-q.x)))*smoothstep(q.y-4.,q.y+16.,p.y)*(1.-smoothstep(q.z+2.,q.z+16.,p.y));if(g>0.)c+=g*don(p,q.xy,.085*sin(t*(2.5+.13*float(i))+float(i)*1.9)+.55*salla*.043*cos(T-.5));}
  d=mix(d,c,w);
 }else{
  float fl=smoothstep(1300.,1080.,p.y)*smoothstep(1040.,1075.,p.y),mum=1.;
  mum*=smoothstep(12.,30.,abs(p.x-234.))*smoothstep(12.,30.,abs(p.x-387.))*smoothstep(12.,30.,abs(p.x-565.))*smoothstep(12.,30.,abs(p.x-645.))*smoothstep(12.,30.,abs(p.x-710.));
  float cc=ar(120.,372.,30.,p.x)+ar(580.,850.,20.,p.x);
  d+=fl*mum*cc*vec2(5.5*sin(t*1.5+p.x*.017)+2.*sin(t*2.7+p.x*.05),2.4*sin(t*1.9+p.x*.03));
  for(int i=0;i<3;i++){vec3 q=i==0?vec3(484.,1476.,1660.):i==1?vec3(651.,1446.,1622.):vec3(792.,1424.,1606.);float h=clamp((p.y-q.y)/(q.z-q.y),0.,1.1);d+=ar(q.x-44.,q.x+46.,16.,p.x)*step(q.y,p.y)*(1.-smoothstep(q.z,q.z+14.,p.y))*vec2(8.*pow(h,1.3)*sin(t*1.7-h*2.4+float(i)*1.3),3.*h*sin(t*2.1+float(i)));}
  float ort=ar(20.,345.,30.,p.x)*smoothstep(1330.,1470.,p.y)*(1.-smoothstep(1640.,1668.,p.y));d+=ort*vec2(4.6*sin(t*1.25-p.x*.03+p.y*.004),1.6*sin(t*1.25-p.x*.03+1.));
 }
 for(int i=0;i<12;i++){vec4 q=alev(i);float b=q.y-q.z,h=(q.y-p.y)/b;if(h>-.05&&h<1.5&&abs(p.x-q.x)<q.w*2.2){float s=float(i)*2.37,w=(1.-smoothstep(q.w*1.1,q.w*2.1,abs(p.x-q.x)))*(1.-smoothstep(1.08,1.45,h))*max(h,0.);
  d+=w*vec2(q.w*(.42*sin(t*7.3+s-h*2.)+.26*sin(t*12.7+s*2.)+.15*sin(t*21.+s))*pow(max(h,0.),.6),-b*(.085*sin(t*9.1+s)+.07*sin(t*14.3+s*1.7)));}}
 return d;}`,
`vec2 oyna(vec2 p){vec2 d=vec2(0.);if(p.y<640.)return d;
 float ay=clamp((1480.-p.y)/700.,0.,1.);
 d.x+=3.2*sin(t*1.15)*ay*(1.-smoothstep(285.,330.,p.x))+3.2*sin(t*1.05+2.)*ay*smoothstep(615.,680.,p.x);
 d+=el(p,vec2(228.,765.),vec2(82.,112.))*don(p,vec2(186.,850.),.085*sin(t*2.15));
 d+=el(p,vec2(338.,782.),vec2(80.,70.))*don(p,vec2(282.,842.),.075*sin(t*2.45+1.));
 d+=el(p,vec2(668.,825.),vec2(66.,122.))*don(p,vec2(716.,930.),-.075*sin(t*2.25+2.));
 d+=el(p,vec2(758.,802.),vec2(94.,62.))*don(p,vec2(815.,852.),.06*sin(t*2.6+.7));
 d.x+=el(p,vec2(80.,1310.),vec2(140.,240.))*10.*sin(t*1.45-p.y*.011)*clamp((p.y-1090.)/330.,0.,1.);
 d.x+=el(p,vec2(236.,1235.),vec2(72.,170.))*6.*sin(t*1.7-p.y*.012+1.)*clamp((p.y-1070.)/240.,0.,1.);
 d+=el(p,vec2(655.,1385.),vec2(170.,165.))*vec2(11.*sin(t*1.45-p.x*.012-p.y*.005),6.*sin(t*1.45-p.x*.014+1.));
 d.x+=el(p,vec2(655.,1220.),vec2(70.,150.))*10.*sin(t*2.05-p.y*.021);
 d.x+=el(p,vec2(765.,1290.),vec2(84.,190.))*7.5*sin(t*1.55-p.y*.012+2.)*clamp((p.y-1090.)/260.,0.,1.);
 d.x+=el(p,vec2(915.,1370.),vec2(115.,220.))*10.*sin(t*1.5-p.y*.011+.8)*clamp((p.y-1170.)/280.,0.,1.);
 d.x+=el(p,vec2(490.,1100.),vec2(260.,440.))*3.*sin(t*1.1)*ay;d.y+=el(p,vec2(490.,1000.),vec2(240.,380.))*2.*sin(t*2.2);
 d+=el(p,vec2(436.,850.),vec2(80.,92.))*don(p,vec2(420.,935.),.02*sin(t*1.1));
 d+=el(p,vec2(525.,892.),vec2(76.,96.))*don(p,vec2(520.,970.),-.022*sin(t*1.1+.6));
 d+=el(p,vec2(588.,1090.),vec2(105.,120.))*don(p,vec2(500.,1050.),.034*sin(t*1.7));
 return d;}`,
`vec2 oyna(vec2 p){vec2 d=vec2(0.);float bina=max(ar(262.,488.,26.,p.x)*ar(428.,960.,22.,p.y),ar(270.,742.,26.,p.x)*ar(706.,960.,26.,p.y));
 float gok=(1.-bina)*ar(410.,740.,60.,p.y)*ar(90.,850.,50.,p.x);d+=gok*vec2(9.*sin(t*.42+p.y*.012)+3.*sin(t*.9+p.x*.02),4.*sin(t*.55+p.x*.013));
 float a1=el(p,vec2(138.,862.),vec2(118.,130.)),a2=el(p,vec2(808.,860.),vec2(100.,132.));
 d+=a1*vec2(7.*sin(t*1.35+p.y*.012)+2.5*sin(t*2.9+p.x*.06),2.5*sin(t*2.2+p.x*.05))*clamp((985.-p.y)/190.,0.,1.);
 d+=a2*vec2(7.*sin(t*1.25+1.5+p.y*.012)+2.5*sin(t*2.7+p.x*.06),2.5*sin(t*2.3+p.x*.05))*clamp((985.-p.y)/190.,0.,1.);
 d.x+=ar(285.,660.,40.,p.x)*ar(966.,1034.,12.,p.y)*(2.8*sin(p.y*.42+t*2.6)+2.*sin(p.y*.21-t*1.7));
 d+=el(p,vec2(716.,722.),vec2(34.,30.))*vec2(1.*sin(t*4.),2.6*sin(t*4.4-p.x*.16))*clamp((740.-p.x)/40.,0.,1.);
 return d;}`,
`vec2 oyna(vec2 p){float ic=1.-smoothstep(.62,1.18,length((p-vec2(470.,870.))/vec2(270.,390.)));float k=(1.-ic)*ar(250.,1590.,70.,p.y);
 float ug=length((p-vec2(470.,900.))/vec2(330.,480.));
 return k*vec2(8.5*sin(t*1.2+p.y*.0085)+3.4*sin(t*2.3+p.x*.03+p.y*.012),6.5*sin(t*1.05+p.x*.0095+1.)+2.6*sin(t*2.5+p.y*.03))*mix(.75,1.15,clamp(ug-.6,0.,1.));}`,
`vec2 oyna(vec2 p){float top=1.-smoothstep(.86,1.12,length((p-vec2(463.,470.))/vec2(262.,300.))),zin=1.-ar(436.,500.,10.,p.x)*step(p.y,300.);
 float L=pow(clamp(p.y/900.,0.,1.2),1.15),m=1.-smoothstep(985.,1090.,p.y);
 return (1.-top)*zin*m*vec2(L*(15.*sin(t*1.35-p.y*.0055+p.x*.012)+5.5*sin(t*2.6+p.x*.085-p.y*.006))+1.5*sin(t*1.8+p.x*.05)*step(20.,p.y),L*3.*sin(t*1.7+p.x*.06));}`,
`vec2 oyna(vec2 p){vec2 d=vec2(0.);if(p.y>475.)return d;
 float tl=el(p,vec2(318.,235.),vec2(190.,140.))*smoothstep(478.,300.,p.x)*smoothstep(110.,170.,p.y);
 d+=tl*vec2(6.*sin(t*1.9-p.x*.019+p.y*.01),12.*sin(t*1.9-p.x*.023));
 d+=el(p,vec2(330.,385.),vec2(190.,86.))*smoothstep(500.,360.,p.x)*vec2(4.5*sin(t*1.5-p.x*.02),4.*sin(t*1.5-p.x*.022+1.));
 float kr=el(p,vec2(335.,128.),vec2(112.,86.))*smoothstep(418.,330.,p.x)*(1.-smoothstep(170.,196.,p.y));d+=kr*vec2(4.*sin(t*2.6+p.x*.03),11.*sin(t*2.6+p.x*.038));
 d+=el(p,vec2(420.,62.),vec2(84.,74.))*don(p,vec2(432.,112.),.05*sin(t*1.6));
 d+=el(p,vec2(205.,372.),vec2(112.,96.))*don(p,vec2(218.,440.),.05*sin(t*1.45+.5))+el(p,vec2(690.,368.),vec2(120.,100.))*don(p,vec2(655.,442.),.05*sin(t*1.35+2.));
 d.x+=1.6*sin(t*1.1)*clamp((440.-p.y)/320.,0.,1.)*ar(440.,592.,20.,p.x);
 return d;}`];
const RENK = [null, DUZ, DUZ,
`vec3 renk(vec2 p){vec3 c=texture2D(T,p/vec2(941.,1672.)).rgb;float s=smoothstep(.13,.42,(c.r+c.g)*.5-c.b)*step(255.,p.x)*step(p.x,690.)*step(440.,p.y)*step(p.y,1036.);vec2 h=floor(p/vec2(25.,30.));
 float n=.5+.5*sin(t*(1.1+rs(h)*2.2)+rs(h+7.)*6.28);c+=s*(n-.35)*vec3(.16,.11,.02);return c;}`,
`vec3 renk(vec2 p){vec3 c=texture2D(T,p/vec2(941.,1672.)).rgb;float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));float w=sin(p.x*.011+t*.5)*sin(p.y*.009-t*.38);return c+s*w*vec3(.03,-.07,.05);}`,
/* disko topu: çizimdeki taş sıraları aynı kalır, sıralar boyunca döner */
`vec3 renk(vec2 p){vec3 c=texture2D(T,p/vec2(941.,1672.)).rgb;vec2 e=(p-vec2(TCX,TCY))/vec2(TRX,TRY);float r=length(e);if(r<1.012&&p.y>283.6){
  float y=p.y,s=0.,q=1.;for(int i=0;i<7;i++){float C=EGR(y),yl=y+C,h=sqrt(max(1.-pow((yl-TCY)/TRY,2.),.0016));s=clamp((p.x-TCX)/(TRX*h),-1.,1.);q=sqrt(max(1.-s*s,0.));y=p.y-C*(1.-q);}
  float fi=asin(s),u=fi/6.2831853+t*.026,vv=clamp((y-284.)/454.,.002,.998);
  vec3 k=texture2D(T2,vec2(u,vv)).rgb;k=mix(k,vec3(1.,.985,.95),.26*exp(-pow((fi+.62)/.26,2.))*(.75+.25*sin(vv*40.+t))+.14*exp(-pow((fi-.86)/.2,2.)));
  float is=1.-.55*length(e-vec2(-.30,-.34));k=mix(k*mix(vec3(.93,.80,.84),vec3(1.04),smoothstep(-.1,.75,q)),vec3(1.,.97,.95),smoothstep(.55,1.,is)*.30);
  c=mix(c,k,1.-smoothstep(.985,1.008,r));c=mix(c,c,1.);}
 return c;}`, DUZ];
const SVS = ORT + `attribute vec4 a;attribute vec4 b;attribute vec4 r;varying vec4 u;varying vec4 c;
void main(){u=b;c=r;vec2 q=vec2(a.x,my(a.y))+a.zw;gl_Position=yer(q);}`;
const SFS = `precision highp float;varying vec4 u;varying vec4 c;uniform sampler2D T;
void main(){vec4 o;if(u.z<.5)o=texture2D(T,u.xy)*c.a*vec4(c.rgb,1.);
 else if(u.z<1.5){float d=length(u.xy);float g=exp(-d*d*4.2)-.015;g=max(g,0.);o=vec4(c.rgb*g*c.a,g*c.a*u.w);}
 else if(u.z<2.5){vec2 p=abs(u.xy);float s=exp(-p.x*26.)*pow(max(1.-p.y,0.),2.2)+exp(-p.y*26.)*pow(max(1.-p.x,0.),2.2);vec2 q=abs(vec2(u.x+u.y,u.x-u.y))*.7071;s+=.45*(exp(-q.x*30.)*pow(max(1.-q.y*1.7,0.),2.)+exp(-q.y*30.)*pow(max(1.-q.x*1.7,0.),2.));s+=.8*exp(-dot(p,p)*70.);s=min(s,1.);o=vec4(c.rgb*s*c.a,s*c.a);}
 else{float d=length(u.xy);float g=(1.-smoothstep(.35,1.,d));o=vec4(c.rgb*g*c.a,g*c.a);}
 gl_FragColor=o;}`;
/* zarf */
const ZVS = ORT + `attribute vec2 a;varying vec2 v;varying float is;uniform vec4 m;uniform vec4 n;uniform float G;
void main(){v=a;is=1.;vec2 q=a;
 if(m.x>.5){float s=a.y,k=m.z/905.+1e-5,A=m.y-m.z*.42,g=A+k*s;float Y=(sin(g)-sin(A))/k,z=(cos(A)-cos(g))/k;Y+=sin(g)*m.w;z-=cos(g)*m.w;Y+=n.x;is=1.+.13*sin(min(g*1.5,3.1));
  if(n.y>.5){q=vec2(a.x+z*.10,Y+z*.16)+n.zw;}else{float D=3300./(3300.-z);q=vec2(470.5+(a.x-470.5)*D,560.+(Y-560.)*D);}q.y*=G;}
 else{q.y=my(a.y)*G+n.x;q+=n.zw;}
 q.x=470.5+(q.x-470.5)*G;gl_Position=yer(q);}`;
const ZFS = `precision highp float;varying vec2 v;varying float is;uniform sampler2D T;uniform vec4 r;uniform vec2 ol;
void main(){vec4 c=texture2D(T,v/ol);if(r.a<0.)gl_FragColor=vec4(r.rgb,1.)*c.a*(-r.a);else gl_FragColor=vec4(c.rgb*is*r.rgb,c.a)*r.a;}`;

/* ---------- motor ---------- */
window.Sahne = function (cv, OPT) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const KR = OPT.kure, sabit = s => s.replace(/TCX/g, KR.cx.toFixed(2)).replace(/TCY/g, KR.cy.toFixed(2)).replace(/TRX/g, KR.rx.toFixed(2)).replace(/TRY/g, KR.ry.toFixed(2)).replace(/EGR\(y\)/g, 'egr(y)');
  const EG = `float egr(float y){float x=(y-510.)/230.;float w=(y-510.5)/229.;w*=w;w*=w;return max(0.,1.-w*w)*(${KR.c.map(x => `(${x.toFixed(4)})`).reduce((a, b, i) => i ? `(${a}*x+${b})` : b, '')});}\n`;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h), s.split('\n').length); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } const at = {}; const m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < m; i++) { const a = gl.getActiveAttrib(p, i).name; at[a] = gl.getAttribLocation(p, a); } return { p, u, at }; };
  const PR = []; const pr = i => PR[i] || (PR[i] = prog(VS(HAR[i]), FS(i == 5 ? EG + sabit(RENK[5]) : RENK[i])));
  const SP = prog(SVS, SFS), ZP = prog(ZVS, ZFS);
  const tampon = (v, x) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); return { b, e, n: x.length }; };
  const izgara = (L) => { const v = [], x = []; for (const [x0, y0, x1, y1, nx, ny] of L) { const o = v.length / 2; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; x.push(a, a + 1, b, b, a + 1, b + 1); } } return tampon(v, x); };
  const AG = izgara([[0, 0, SW, SH, 126, 224]]), ALG = izgara(ALEV.map(([x, y, z, w]) => { const b = y - z; return [x - w * 2.3, z - b * .55, x + w * 2.3, y + 3, 14, 18]; })), ZG = izgara([[0, 0, SW, 910, 24, 60]]), GG = izgara([[0, 0, SW, SH, 2, 48]]);
  const sb = gl.createBuffer();
  const doku = (im, tekrar) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); const pot = !(im.width & (im.width - 1)) && !(im.height & (im.height - 1)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tekrar && pot ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
  const D = {}; const yukle = ad => D[ad] && D[ad].s ? D[ad].s : (D[ad] = { s: new Promise((ok, er) => { const i = new Image; i.decoding = 'async'; i.onload = () => { const b = () => { D[ad].t = doku(i, ad == 'kure'); ok(); }; i.decode ? i.decode().then(b, b) : b(); }; i.onerror = () => { D[ad].s = null; er(ad); }; i.src = OPT.yol + ad + '.webp'; }) }).s;
  let W = 1, H = 1, Hs = SH, M = [], dpr = 1;
  const boy = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 3); while (w * h * dpr * dpr > 3.1e6) dpr *= .94; W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); Hs = h * SW / w; M = DUZEN.map((_, i) => harita(i, Hs)); };
  let OF = 0; const kur = (P, i, t, Z) => { gl.useProgram(P.p); gl.uniform1f(P.u.t, t); gl.uniform1f(P.u.Hs, Hs); gl.uniform1f(P.u.Z, Z || 1); gl.uniform1f(P.u.O, OF); P.u.K && gl.uniform2fv(P.u.K, M[i].u); P.u.salla && gl.uniform1f(P.u.salla, S.salla); };
  const ag = (P, g) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.e); gl.enableVertexAttribArray(P.at.a); gl.vertexAttribPointer(P.at.a, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  /* parçacıklar */
  const MAXS = 420, SV = new Float32Array(MAXS * 72); let sn = 0;
  const kose = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]];
  const tane = (x, y, gx, gy, a, kind, uv, r, g, b, al, ek = 0, egx = 0) => { if (sn >= MAXS || al <= .003) return; const s = Math.sin(a), c = Math.cos(a); let o = sn * 72; for (const [i, j] of kose) { const X = i * gx + j * egx, Y = j * gy; SV[o++] = x; SV[o++] = y; SV[o++] = c * X - s * Y; SV[o++] = s * X + c * Y; if (kind == 0) { SV[o++] = i < 0 ? uv[0] : uv[2]; SV[o++] = j < 0 ? uv[1] : uv[3]; } else { SV[o++] = i; SV[o++] = j; } SV[o++] = kind; SV[o++] = ek; SV[o++] = r; SV[o++] = g; SV[o++] = b; SV[o++] = al; } sn++; };
  const taneler = (i, t, Z) => { if (!sn) return; kur(SP, i, t, Z); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, D.parca && D.parca.t || null); gl.uniform1i(SP.u.T, 0); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SV.subarray(0, sn * 72), gl.DYNAMIC_DRAW); for (const [n, o] of [['a', 0], ['b', 16], ['r', 32]]) { gl.enableVertexAttribArray(SP.at[n]); gl.vertexAttribPointer(SP.at[n], 4, gl.FLOAT, false, 48, o); } gl.drawArrays(gl.TRIANGLES, 0, sn * 6); for (const n of ['b', 'r']) gl.disableVertexAttribArray(SP.at[n]); sn = 0; };
  const AT = OPT.atlas, rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(20271008);
  const TON = [[1, 1, 1], [1, .84, .92], [.97, .68, .84], [1, .92, .82]];
  /* süzülen yapraklar: her sayfada kendi sayısı */
  const Y = Array.from({ length: 64 }, (_, i) => ({ x: rnd(), y: rnd(), v: .65 + rnd() * .7, b: .7 + rnd() * .75, f: rnd() * 6.28, d: rnd() * 2 - 1, k: AT.yaprak[i % 5], o: AT.tohum[i % AT.tohum.length], c: TON[(i * 3) % 4] })), TOH = AT.tohum;
  const yaprak = (n, t, al, toh) => { const boyu = Hs + 120; for (let i = 0; i < n; i++) { const q = Y[i], T = t * q.v; const y = ((q.y * boyu + T * 46) % boyu) - 60; const x = q.x * 1040 - 50 + 34 * Math.sin(T * .8 + q.f) + 14 * Math.sin(T * 1.9 + q.f * 2); const K = toh && i % 5 > 1 ? q.o : q.k, w = K[2] * q.b * .5, h = K[3] * q.b * .5; serbest(x, y, w * (.35 + .65 * Math.abs(Math.cos(T * 1.25 + q.f))), h, T * q.d * .9 + .6 * Math.sin(T * 1.1 + q.f), K, al, K === q.k ? q.c : TON[0]); } };
  const serbest = (x, yd, w, h, a, k, al, c) => tane(x, ters(yd), w, h, a, 0, k[0], c[0], c[1], c[2], al);
  let mi = 1; const ters = yd => { const P = M[mi].P; for (let j = 0; j < 9; j++) if (yd <= P[j + 1][1] || j == 8) return P[j][0] + (yd - P[j][1]) * (P[j + 1][0] - P[j][0]) / Math.max(P[j + 1][1] - P[j][1], .001); };
  /* sinekkuşu: gövde + hızla çırpan kanat */
  const kus = (x, y, o, yon, egim, t, f, al) => { const K = AT.kus, s = o, c = Math.cos(egim) * yon, e = Math.sin(egim) * yon; const cz = (k, px, py, a, sy, al2) => { /* px,py: gövde içindeki dönme noktası */ const ca = Math.cos(a), sa = Math.sin(a), M2 = (u, v) => { let X = (u - px), Y2 = (v - py) * 1; const X1 = X * ca - Y2 * sa * 1, Y1 = X * sa + Y2 * ca; X = (px - K.ox) + X1 * sy[0]; Y2 = (py - K.oy) + Y1 * sy[1]; const gx = X * s * yon, gy = Y2 * s; const ce = Math.cos(egim * yon), se = Math.sin(egim * yon); return [gx * ce - gy * se, gx * se + gy * ce]; }; if (sn >= MAXS) return; let q = sn * 72; const [u0, v0, u1, v1] = k.uv, [bx, by, bw, bh] = k.kutu; for (const [i, j] of kose) { const p = M2(i < 0 ? bx : bx + bw, j < 0 ? by : by + bh); SV[q++] = x; SV[q++] = y; SV[q++] = p[0]; SV[q++] = p[1]; SV[q++] = i < 0 ? u0 : u1; SV[q++] = j < 0 ? v0 : v1; SV[q++] = 0; SV[q++] = 0; SV[q++] = 1; SV[q++] = 1; SV[q++] = 1; SV[q++] = al2; } sn++; };
    const cir = tt => .5 + .5 * Math.sin(tt * 52 + f), kn = (tt, a) => { const q = cir(tt); cz(K.kanat, K.px, K.py, mix(-.10, 1.45, q), [mix(1, .82, q), mix(1, .9, q)], a); };
    kn(t, .34 * al); kn(t - .012, .24 * al); cz(K.govde, K.px, K.py, 0, [1, 1], al); kn(t + .009, .9 * al); kn(t - .004, .42 * al); };
  const S = { salla: 1, t: 0 };
  const parla = (x, y, r, t, f, al, c = [1, .99, .93]) => { const k = Math.pow(Math.max(0, Math.sin(t * 1.25 + f)), 6); tane(x, y, r * (.55 + .6 * k), r * (.55 + .6 * k), .12 * Math.sin(t + f), 2, 0, c[0], c[1], c[2], k * al); };
  const avize = (x, y, t) => { const th = -(.043 * S.salla * Math.sin(t * 1.72) + .007 * Math.sin(t * .83 + 1)), X = x - 466, Y2 = y + 70, s = Math.sin(th), c = Math.cos(th); return [466 + c * X - s * Y2, -70 + s * X + c * Y2]; };
  /* 2. sayfa: konukların attığı yapraklar */
  const AVUC = [[240, 712, 1], [350, 764, 1], [642, 752, -1], [722, 782, -1]], AT2 = Array.from({ length: 52 }, (_, i) => ({ e: AVUC[i % 4], f: rnd() * 6.2, s: 5.2 + rnd() * 1.8, vx: 60 + rnd() * 150, vy: 150 + rnd() * 120, b: .8 + rnd() * .7, d: rnd() * 4 - 2, k: AT.yaprak[(i * 7) % 5], c: TON[(i * 5) % 4], q: rnd() * 6.28 }));
  const EKLER = [null,
    (t, al) => { for (let i = 0; i < ALEV.length; i++) { const [x, y, z, w] = ALEV[i], f = i * 2.37, k = .75 + .16 * Math.sin(t * 9.1 + f) + .1 * Math.sin(t * 14.3 + f * 1.7), p = i < 7 ? avize(x, (y + z) / 2, t) : [x, (y + z) / 2]; const R = i < 7 ? 58 : 44; tane(p[0], p[1], R * k, R * k, 0, 1, 0, 1, .74, .28, .34 * al * k, .55); tane(p[0], p[1] + 2, w * 1.1, (y - z) * .5, 0, 1, 0, 1, .96, .78, .42 * al * k, .5); }
      TAS.forEach(([x, a, b], i) => { const p = avize(x - 3 + (i % 3) * 4, b - 26 - (i % 4) * 5, t); parla(p[0], p[1], 21, t, i * 1.37, .95 * al); }); yaprak(9, t, al); },
    (t, al) => { for (const q of AT2) { const T = (t + q.f) % q.s, n = Math.floor((t + q.f) / q.s), e = q.e, u = T; let x = e[0] + e[2] * q.vx * (1 - Math.exp(-u * 1.5)) * 1.15 + 16 * Math.sin(u * 2.2 + q.q), y = e[1] - q.vy * u * Math.exp(-u * 1.15) * 1.5 + 34 * u * u * .55 + 26 * u; const a = al * sm(u / .25) * (1 - sm((T - q.s + 1) / 1)); const w = q.k[2] * q.b * .5, h = q.k[3] * q.b * .5; tane(x, Math.min(y, 1660), w * (.35 + .65 * Math.abs(Math.cos(u * 2.6 + q.q))), h, u * q.d + q.q, 0, q.k[0], q.c[0], q.c[1], q.c[2], a); } yaprak(7, t, al); },
    (t, al) => { /* büyük kuş başlığın üstünde süzülür, küçükler gezer */
      const d = Math.sin(t * .33), g = sm(d * .5 + .5); let x = 775 - 28 * Math.sin(t * .7), y = 165 + 15 * Math.sin(t * 1.3) + 6 * Math.sin(t * 2.9); kus(x, y, 1, 1, .05 * Math.sin(t * 1.3 + .6), t, 0, al);
      kus(722 + 20 * Math.sin(t * .62 + 1), 52 + 9 * Math.sin(t * 1.7), .44, 1, .06 * Math.sin(t), t, 2, al); kus(632 - 22 * Math.sin(t * .54 + 2), 196 + 10 * Math.sin(t * 1.5 + 1), .43, 1, .06 * Math.sin(t + 2), t, 4, al);
      /* otelin önünden geçen kuş */ const L = 15, k = ((t + 3) % L) / L, n = Math.floor((t + 3) / L) % 2, X = n ? mix(1010, -70, k) : mix(-70, 1010, k); kus(X, 640 + 120 * Math.sin(k * 5.2 + n) + 8 * Math.sin(t * 2.6), .5, n ? 1 : -1, .1 * Math.cos(k * 5.2), t, 1, al);
      kus(156 + 9 * Math.sin(t * .8), 1552 + 9 * Math.sin(t * 1.6), .55, -1, .06 * Math.sin(t * .9), t, 3, al); yaprak(5, t, al * .9); },
    (t, al) => yaprak(15, t, al),
    (t, al) => { /* dönen ışık benekleri */ for (let i = 0; i < 40; i++) { const q = Y[i], la = q.x, a = (q.y + t * .026) % 1, A = (a - .5) * 3.1, X = Math.sin(A), kk = Math.cos(A), y = 40 + la * 1640 + 50 * kk, c = [[1, .42, .66], [1, .60, .22], [.86, .42, .9], [1, .78, .3]][i % 4], b = 17 + q.v * 17, x = 463 + X * 640, dx = (x - 463) / 262, dy = (y * SH / Hs * 1 - 510) / 250, dis = sm((dx * dx + dy * dy - 1) / .4); tane(x, ters(y * Hs / SH), b * (.45 + .6 * kk), b * .8, X * .5, 3, 0, c[0], c[1], c[2], .27 * al * kk * dis * (.72 + .28 * Math.sin(t * 2 + i))); }
      [[127, 205, 40], [210, 330, 30], [85, 515, 42], [572, 208, 26], [867, 140, 46], [752, 370, 38], [812, 445, 26], [882, 452, 20], [843, 765, 34], [604, 420, 78], [336, 540, 60], [618, 610, 38], [420, 340, 34], [520, 660, 40], [250, 440, 30], [640, 520, 32]].forEach(([x, y, r], i) => parla(x, y, r * 1.25, t * 1.15, i * 1.71, 1 * al)); },
    (t, al) => yaprak(22, t, al, 1)];
  const SAYI = { ad: i => 'p' + i };
  const hazir = i => !!(D['p' + i] && D['p' + i].t) && (i != 5 || D.kure && D.kure.t);
  const sayfa = (i, t, of, k, m, Z, isik) => { if (!hazir(i) || k <= .002) return; mi = i; OF = of; const P = pr(i); kur(P, i, t, Z); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, D['p' + i].t); gl.uniform1i(P.u.T, 0); if (i == 5) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, D.kure.t); gl.uniform1i(P.u.T2, 1); } gl.uniform2f(P.u.F, m / Hs, k); gl.uniform1f(P.u.isik, isik); ag(P, AG); if (i == 1) ag(P, ALG); if (D.parca && D.parca.t) EKLER[i](t, k); taneler(i, t, Z); OF = 0; };
  /* bütün sayfalar tek şerit: hepsi aynı hızda kayar, birleşme yeri kâğıt payında yumuşakça erir */
  const OV = 130, ara = () => Hs - OV, gir = f => sm(f / .1), erime = f => Math.min(OV, (1 - f) * ara() * 1.2);
  /* zarf: p 0 kapalı, 1 açık. Kapak ile alt bölüm aynı değerle hareket eder */
  const zarf = (e, t) => { if (!D.kapak || !D.kapak.t || !D.govde || !D.govde.t) return; const u = ZP.u; kur(ZP, 0, t, 1); gl.uniform1f(u.G, M[0].g); gl.uniform1i(u.T, 0); gl.activeTexture(gl.TEXTURE0);
    const kay = e * (Hs * 1.03 - 250), th = 1.55 * Math.pow(Math.sin(e * Math.PI / 2), .62), cu = .62 * Math.sin(Math.PI * Math.min(1, e * 1.08)), hy = -170 * sm((e - .46) / .40);
    const ciz = (ad, g, m, n, r, ol) => { gl.bindTexture(gl.TEXTURE_2D, D[ad].t); gl.uniform4f(u.m, ...m); gl.uniform4f(u.n, ...n); gl.uniform4f(u.r, ...r); gl.uniform2f(u.ol, SW, ol); ag(ZP, g); };
    if (e < .999) { const g = sm(e / .05); for (const [o, a] of [[-5, .085], [-11, .075], [-19, .062], [-29, .048], [-42, .034]]) ciz('govde', GG, [0, 0, 0, 0], [kay, 0, 0, o], [.36, .10, .04, -a * g], SH); ciz('govde', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, 1], SH);
      const ga = 1 - sm(e / .16); if (ga > 0 && D.golge && D.golge.t) ciz('golge', GG, [0, 0, 0, 0], [kay, 0, 0, 0], [1, 1, 1, ga], SH); }
    if (e < .94) { const ks = sm(e / .03) * (1 - sm((e - .25) / .6)); if (ks > 0) for (const [o, a] of [[4, .06], [12, .05], [22, .04], [34, .03]]) ciz('kapak', ZG, [1, th, cu, 0], [hy, 1, o * .4, o], [.36, .10, .04, -a * ks], 910);
      const kl = sm(e / .02); if (kl > 0) for (let j = 9; j > 0; j--) { const c = .80 + .24 * (1 - j / 9); ciz('kapak', ZG, [1, th, cu, j * 1.75], [hy, 0, 0, 0], [c, c * .80, c * .64, -1], 910); }
      ciz('kapak', ZG, [1, th, cu, 0], [hy, 0, 0, 0], [1, 1, 1, 1], 910); } };
  const ciz = (t, poz, e) => { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.99, .955, .915, 1); gl.clear(gl.COLOR_BUFFER_BIT); S.t = t; const i = cl(Math.floor(poz), 1, 6), f = cl(poz - i, 0, 1); if (e < 1) { sayfa(1, t, 0, 1, 0, 1 + .05 * (1 - sm(e * 1.1)), mix(.12, 1, sm(e * 1.25))); zarf(e, t); return; } sayfa(i, t, -f * ara(), 1, 0, 1, 1); if (f > .0005 && i < 6) sayfa(i + 1, t, (1 - f) * ara(), gir(f), erime(f), 1, 1); };
  return { gl, boy, ciz, yukle, hazir, S, ara, OV, my: (i, y) => M[i].f(y) * M[i].g, oran: (i, y) => M[i].o(y) * M[i].g, get Hs() { return Hs; }, pr, get dpr() { return dpr; }, kis(k) { dpr *= k; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } };
};
})();
