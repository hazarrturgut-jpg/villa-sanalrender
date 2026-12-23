// Açılış sahnesi: ağaç, kuş, mektup ve kar. Ekranda değilken tamamen durur.
(()=>{
const $=s=>document.querySelector(s),isTouch=matchMedia('(pointer:coarse)').matches,az=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gor=true,dur=0,kdur=0,son=0;
/* ================= AĞAÇ ================= */
const svg=$('#tree'),NS='http://www.w3.org/2000/svg',hero=$('#hero');
let HW=0,HH=0,NEST={x:0,y:0},PERCH={x:0,y:0},nestFront;
function rnd(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
function drawTree(){
 HW=hero.clientWidth;HH=hero.clientHeight;svg.setAttribute('viewBox',`0 0 ${HW} ${HH}`);svg.innerHTML='';
 const mob=HW<900,R=rnd(7);
 const g=document.createElementNS(NS,'g');svg.appendChild(g);
 const defs=document.createElementNS(NS,'defs');defs.innerHTML=`<linearGradient id="bark" x1="0" x2="1"><stop offset="0" stop-color="#22060d"/><stop offset=".55" stop-color="#3a0d18"/><stop offset="1" stop-color="#5a1a28"/></linearGradient>
 <filter id="soft"><feGaussianBlur stdDeviation=".6"/></filter>`;svg.appendChild(defs);
 const S=Math.min(HW,HH*1.3)/1000; // ölçek
 NEST={x:mob?HW*.30:HW*.235,y:mob?HH*.30:HH*.44};
 const branches=[];
 function curve(p0,p1,p2,w0,w1,depth,snow=true){branches.push({p0,p1,p2,w0,w1,depth,snow})}
 // gövde
 const tb={x:mob?-HW*.06:-HW*.02,y:HH*1.05},tt={x:mob?HW*.05:HW*.07,y:-HH*.05};
 curve(tb,{x:tb.x+HW*.09,y:HH*.55},tt,70*S*(mob?1.4:1.6),26*S,0,false);
 // ana dal (yuvaya)
 const mb0={x:mob?HW*.0:HW*.035,y:NEST.y+HH*.12};
 curve(mb0,{x:NEST.x*.55,y:NEST.y+HH*.06},{x:NEST.x+60*S,y:NEST.y+10*S},28*S,9*S,1);
 curve({x:NEST.x+40*S,y:NEST.y+12*S},{x:NEST.x+120*S,y:NEST.y},{x:NEST.x+210*S,y:NEST.y-34*S},9*S,1.2,2);
 PERCH={x:NEST.x+105*S,y:NEST.y+4*S};
 // yan dallar (rastgele)
 function grow(p,ang,len,w,d){if(d>4||len<14)return;const e={x:p.x+Math.cos(ang)*len,y:p.y+Math.sin(ang)*len};
  const c={x:(p.x+e.x)/2+Math.cos(ang+1.57)*len*.12*(R()-.5)*2,y:(p.y+e.y)/2+Math.sin(ang+1.57)*len*.12*(R()-.5)*2};
  curve(p,c,e,w,w*.45,d);const n=1+(R()<.6?1:0);for(let i=0;i<n;i++){const t=.45+R()*.45;const q={x:p.x+(e.x-p.x)*t,y:p.y+(e.y-p.y)*t};grow(q,ang+(R()-.5)*1.1-(.25),len*(.55+R()*.15),w*.5,d+1)}
  grow(e,ang+(R()-.5)*.6,len*.6,w*.45,d+1)}
 const big=mob?.75:1;
 grow({x:tt.x-HW*.005,y:HH*.18},-1.05,260*S*big,18*S,1);
 grow({x:tt.x+HW*.004,y:HH*.08},-0.55,300*S*big,16*S,1);
 if(!mob)grow({x:tb.x+HW*.06,y:HH*.72},-0.25,240*S*big,20*S,1);
 grow({x:NEST.x*.4,y:NEST.y+HH*.09},-1.2,150*S*big,8*S,2);
 grow({x:NEST.x*.75,y:NEST.y+HH*.035},-0.9,120*S*big,6*S,2);
 grow({x:tt.x,y:HH*.32},mob?-0.7:-0.15,200*S*big,12*S,2);
 grow({x:tt.x+HW*.002,y:HH*.5},-0.35,170*S*big,12*S,2);
 grow({x:NEST.x*.2,y:NEST.y+HH*.11},0.25,120*S*big,7*S,3);
 // telefonda ve dik tablette çiftin oturduğu dal
 if(mob){const y=HH*.158;curve({x:HW*.045,y:y+HH*.05},{x:HW*.3,y:y+HH*.004},{x:HW*.74,y:y+HH*.004},13*S,3.4*S,2);curve({x:HW*.6,y:y+HH*.005},{x:HW*.7,y:y-HH*.004},{x:HW*.82,y:y-HH*.022},4*S,1.4*S,3);curve({x:HW*.68,y:y+HH*.004},{x:HW*.78,y:y+HH*.01},{x:HW*.88,y:y+HH*.006},3.4*S,1.2*S,3);curve({x:HW*.36,y:y+HH*.012},{x:HW*.39,y:y-HH*.012},{x:HW*.45,y:y-HH*.034},3.6*S,1.2*S,3)}
 // çiz
 const pt=(b,t)=>{const u=1-t;return{x:u*u*b.p0.x+2*u*t*b.p1.x+t*t*b.p2.x,y:u*u*b.p0.y+2*u*t*b.p1.y+t*t*b.p2.y}};
 let bark='',edge='',snow='';
 let gB='',gE='';branches.forEach((b,bi)=>{const N=18,L=[],Rr=[];for(let i=0;i<=N;i++){const t=i/N,p=pt(b,t),q=pt(b,Math.min(1,t+.01)),r=pt(b,Math.max(0,t-.01));let dx=q.x-r.x,dy=q.y-r.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   const w=(b.w0+(b.w1-b.w0)*t)/2;L.push([p.x-dy*w,p.y+dx*w]);Rr.push([p.x+dy*w,p.y-dx*w])}
  const poly=[...L,...Rr.reverse()].map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
  if(bi)bark+=`<polygon points="${poly}"/>`;else gB=`<polygon points="${poly}"/>`;
  // üst kenar çizgisi (gravür)
  const top=(L[0][1]<Rr[Rr.length-1][1]?L:L).map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
  if(bi)edge+=`<polyline points="${top}"/>`;else gE=`<polyline points="${top}"/>`;
  if(b.snow){const up=[];for(let i=2;i<=N;i++){const t=i/N,p=pt(b,t),q=pt(b,Math.min(1,t+.01)),r=pt(b,Math.max(0,t-.01));let dx=q.x-r.x,dy=q.y-r.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    if(Math.abs(dy)>.8)continue;let nx=-dy,ny=dx;if(ny>0){nx=-nx;ny=-ny}const w=(b.w0+(b.w1-b.w0)*t)/2;up.push([p.x+nx*w,p.y+ny*w])}
   if(up.length>2)snow+=`<polyline points="${up.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" stroke-width="${Math.max(1.2,Math.min(6,b.w0*.22)).toFixed(1)}"/>`}
 });
 g.innerHTML=`<g fill="url(#bark)">${bark}</g><g fill="none" stroke="#f3dcc6" stroke-opacity=".42" stroke-width="1.1">${edge}</g><g fill="none" stroke="#fffaf6" stroke-linecap="round" stroke-linejoin="round" opacity=".92" filter="url(#soft)">${snow}</g><g fill="url(#bark)">${gB}</g><g fill="none" stroke="#f3dcc6" stroke-opacity=".3" stroke-width="1.1">${gE}</g>`;
 // yuva
 const nw=120*S*(mob?1.2:1),nh=46*S*(mob?1.2:1);
 const nest=document.createElementNS(NS,'g');nest.setAttribute('transform',`translate(${NEST.x} ${NEST.y})`);
 let back=`<ellipse cx="0" cy="-${nh*.18}" rx="${nw*.44}" ry="${nh*.32}" fill="#1a0409"/>`;let front='';const NR=rnd(3);
 for(let i=0;i<26;i++){const a0=NR()*Math.PI,y=(NR()-.3)*nh*.5;const x1=-nw/2+NR()*nw*.2,x2=nw/2-NR()*nw*.2;
  front+=`<path d="M${x1.toFixed(1)} ${(y).toFixed(1)} Q 0 ${(y+nh*.55+NR()*nh*.2).toFixed(1)} ${x2.toFixed(1)} ${(y-NR()*6).toFixed(1)}" stroke="${['#c9a37a','#a87b55','#e6cfb2','#8e6444'][i%4]}" stroke-opacity="${.55+NR()*.4}" stroke-width="${(1+NR()*1.6).toFixed(1)}" fill="none"/>`}
 front=`<path d="M${-nw/2} 0 Q 0 ${nh*1.05} ${nw/2} 0 Q 0 ${nh*.35} ${-nw/2} 0Z" fill="#3a1a12"/>`+front+`<path d="M${-nw*.46} ${-nh*.05} Q 0 ${nh*.2} ${nw*.46} ${-nh*.05}" stroke="#fffaf6" stroke-width="${3*S+1}" fill="none" opacity=".85" stroke-linecap="round"/>`;
 nest.innerHTML=`<g id="nestBack">${back}</g>`;svg.appendChild(nest);
 nestFront=document.createElementNS(NS,'g');nestFront.setAttribute('transform',`translate(${NEST.x} ${NEST.y})`);nestFront.innerHTML=front;
 svg._front=nestFront;
 konuklar(branches,pt,S,mob);
}

/* ================= DALLARDA OTURAN KUŞLAR: bir çift ve iki tek. Uçmazlar; bakınır, kuyruk oynatır, dokununca zıplarlar ================= */
const KONUK=`<svg viewBox="0 0 150 128" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round" stroke="#5e1224" fill="#f7eee5"><g class="kk"><path stroke-width="2.2" d="M92 78 C108 86 128 98 146 116 C131 113 121 110 113 106 C119 112 124 118 127 125 C110 117 96 104 84 88Z"/><g fill="none" stroke-width="1.1"><path d="M97 86 C111 93 126 103 138 112"/><path d="M94 90 C104 99 113 108 122 119"/><path d="M100 82 C113 88 124 95 134 104"/></g></g><g class="kb"><path stroke-width="2.3" d="M33 45 C26 58 27 75 40 87 C53 99 76 99 92 90 C103 84 101 72 92 62 C82 50 68 44 58 32 C52 40 40 44 33 45Z"/><g fill="none" stroke-width="1.05" stroke="#8a4a58"><path d="M32 60 q3 2 6 1"/><path d="M31 67 q3 2 6 1"/><path d="M33 74 q3 2 6 1"/><path d="M38 81 q3 1.5 6 0"/><path d="M41 66 q3 2 6 1"/><path d="M43 74 q3 2 6 1"/><path d="M46 83 q3 1.5 6 0"/><path d="M55 88 q3 1.5 6 0"/><path d="M65 91 q3 1 6 -.5"/><path d="M75 90 q3 0 6 -2"/><path d="M53 79 q3 2 6 1"/><path d="M39 57 q3 2 6 1"/></g><path class="kn" stroke-width="2.2" d="M54 45 C48 58 52 72 66 80 C80 88 98 90 118 97 C108 82 98 66 82 54 C72 46 62 42 54 45Z"/><g fill="none" stroke-width="1.15"><path d="M57 55 C64 62 74 65 84 64"/><path d="M57 62 C66 70 78 74 92 74"/><path d="M60 69 C70 78 86 82 103 85"/><path d="M66 76 C78 83 94 87 110 91"/><path d="M59 50 q5 4 11 4"/><path d="M66 48 q5 5 11 6"/><path d="M63 57 q3 3 7 3"/><path d="M73 60 q3 3 7 2"/><path d="M69 67 q4 3 8 2"/><path d="M81 69 q3 2 7 1"/></g></g><g class="kf"><path stroke-width="2.3" d="M31 47 C22 40 21 25 31 17 C41 9 57 12 61 24 C64 34 57 43 48 47 C42 50 36 50 31 47Z"/><path stroke-width="1.9" d="M25 27 L10.5 31.5 L25 36 C27 33 27 30 25 27Z"/><path fill="none" stroke-width="1.2" d="M11.5 31.5 L25.5 31.5"/><g fill="none" stroke-width="1.1"><path d="M28 39 q4 5 11 7"/><path d="M32 38 q4 5 11 6"/><path d="M37 37.5 q4 4 10 4"/></g><g fill="none" stroke-width="1.05" stroke="#8a4a58"><path d="M43 16 q4 1 7 4"/><path d="M49 22 q4 2 6 5"/><path d="M46 29 q4 2 7 5"/><path d="M37 15 q2 0 4 1"/><path d="M50 33 q3 1 4 4"/></g><circle class="kg" cx="35.5" cy="27" r="3.3" fill="#5e1224" stroke="none"/><circle cx="34.5" cy="25.9" r="1" stroke="none"/></g><g fill="none" stroke-width="2.3" stroke="#c9a37a"><path d="M58 95 L57 105 M51 105.5 q6 -1.5 13 .5"/><path d="M70 96 L70 105 M64 105.5 q6 -1.5 13 .5"/></g></g></svg>`,KLB='<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.3 3.5 9.3A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.5 2.1c0 6-8.5 11.2-8.5 11.2Z"/></svg>';
function konuklar(D,pt,S,mob){
 const K=$('#kuslar');if(!K)return;
 // istenen yere en yakın, yatık ve kuşu taşıyacak kalınlıkta dal noktası
 const bul=(x,y,en)=>{let b=null;for(const d of D.slice(1))for(let t=.12;t<.93;t+=.03){const w=d.w0+(d.w1-d.w0)*t;if(w<en*S)continue;const p=pt(d,t),q=pt(d,Math.min(1,t+.02)),e=Math.atan2(q.y-p.y,q.x-p.x);let a=e;if(Math.abs(a)>1.57)a-=Math.sign(a)*Math.PI;if(Math.abs(a)>.62)continue;const m=Math.hypot(p.x-x*HW,(p.y-y*HH)*1.3);if(!b||m<b.m)b={m,x:p.x,y:p.y-w/2*Math.cos(a),a}}return b};
 const B=mob?Math.max(34,HW*.1):Math.max(46,Math.min(74,HW*.048)),L=mob?[[.56,.163,3,1,1],[.1,.3,4,.86,0],[.19,.352,9,.86,2]]:[[.215,.283,3,1,1],[.145,.665,6,1.05,0],[.335,.6,1.6,.8,2]];let h='';
 L.forEach(([x,y,en,k,tur],i)=>{const p=bul(x,y,en);if(!p)return;const b=B*k,a=(p.a*57.3*.55).toFixed(1);
  h+=`<div class="kns" style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px;--b:${b.toFixed(1)}px;--a:${a}deg;--g:${i*1.7}s">${tur===1?`<span class="r">${KONUK}</span><span>${KONUK}</span><i>${KLB}</i>`:`<span${tur===2?'':' class="r"'}>${KONUK}</span>`}</div>`});
 K.innerHTML=h;
}
$('#hero').addEventListener('pointermove',e=>{for(const k of document.querySelectorAll('.kns')){const r=k.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left,e.clientY-r.top+20);if(d<70&&!k._z){k._z=1;k.classList.add('zip');setTimeout(()=>{k.classList.remove('zip');k._z=0},760)}}},{passive:true});

/* ================= KUŞ ================= */
const bird=$('#bird'),wu=$('#bwu'),wf=$('#bwf'),env=$('#env'),envHit=$('#envHit'),envTip=$('#envTip');
let BW=230,stage='fly',t0=0,landT=0,envT=0,envLanded=false;
function sizes(){BW=hero.clientWidth<900?Math.max(130,hero.clientWidth*.34):Math.min(250,hero.clientWidth*.17);bird.style.setProperty('--bw',BW+'px');env.style.setProperty('--bw',BW+'px')}
// kuş görselinde: göbek/ayak noktası (42.6%,78%), zarf merkezi (17%,74.7%)
const BH=()=>BW*450/564;
function placeBird(x,y,rot,sc=1){ // x,y = ayak noktasının hero içindeki konumu
 const ox=BW*.426,oy=BH()*.78;bird.style.transform=`translate(${x-ox}px,${y-oy}px) rotate(${rot}deg) scale(${sc})`}
function placeEnv(x,y,rot,sc){ // x,y = zarf merkezinin konumu
 const ox=BW*.17,oy=BH()*.747;env.style.transformOrigin=`17% 74.7%`;env.style.transform=`translate(${x-ox}px,${y-oy}px) rotate(${rot}deg) scale(${sc})`}
function bez(p0,p1,p2,p3,t){const u=1-t;return{x:u*u*u*p0.x+3*u*u*t*p1.x+3*u*t*t*p2.x+t*t*t*p3.x,y:u*u*u*p0.y+3*u*u*t*p1.y+3*u*t*t*p2.y+t*t*t*p3.y}}
const easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const FLY=4.6;
function frame(now){
 if(!t0)t0=now;if(son&&now-son>400)t0+=now-son-16;son=now;const t=(now-t0)/1000;
 const P0={x:HW+BW*1.2,y:HH*.16},P1={x:HW*.72,y:-HH*.04},P2={x:NEST.x+HW*.30,y:NEST.y-HH*.42},P3={x:PERCH.x,y:PERCH.y};
 const envOff=()=>({x:-(.426-.17)*BW,y:-(.78-.747)*BH()});
 if(stage==='fly'){
  const k=Math.min(1,t/FLY),u=easeIO(k);const p=bez(P0,P1,P2,P3,u),q=bez(P0,P1,P2,P3,Math.min(1,u+.01));
  const tilt=Math.max(-14,Math.min(16,Math.atan2(q.y-p.y,p.x-q.x)*57.3*.55));
  const bob=Math.sin(t*9)*4*(1-k);
  placeBird(p.x,p.y+bob,tilt*(1-k*.6),1);
  const fl=k<.82?1:Math.max(0,1-(k-.82)/.18*.5);const ph=t*(k>.6?13:10);
  wu.style.transform=`rotate(${(Math.sin(ph)*20*fl-2)}deg)`;wf.style.transform=`rotate(${(-Math.sin(ph)*17*fl+2)}deg)`;
  const eo=envOff();placeEnv(p.x+eo.x,p.y+bob+eo.y,tilt*(1-k*.6),1);
  if(k>=1){stage='drop';envT=t;hero.classList.add('kondu')}
 }else{
  // konmuş
  const dt=t-envT;const settle=Math.min(1,dt/.6);
  const hop=dt<.6?Math.sin(dt/.6*Math.PI)*-6:0;
  const breath=Math.sin(t*2.2)*1.2;
  placeBird(PERCH.x,PERCH.y+hop+breath*.4,-4*settle,1);
  // kanatları topla
  const fold=easeIO(Math.min(1,dt/.9));const ruffle=(Math.floor(t)%6===0)?Math.sin(t*30)*4*Math.max(0,1-(t%1)*2):0;
  wu.style.transform=`rotate(${30*fold+ruffle}deg) scale(${1-.12*fold})`;wf.style.transform=`rotate(${-24*fold-ruffle}deg) scale(${1-.1*fold})`;
  // zarf yuvaya düşer
  const eo=envOff();const sx=PERCH.x+eo.x,sy=PERCH.y+eo.y;const ex=NEST.x,ey=NEST.y-BH()*.02;
  const k2=Math.min(1,dt/.75),g=k2*k2;
  if(!envLanded){placeEnv(sx+(ex-sx)*k2,sy+(ey-sy)*g-Math.sin(k2*Math.PI)*BH()*.12,-4+(-28)*k2,1-.25*k2);
   if(k2>=1){envLanded=true;svg.appendChild(svg._front);envHit.style.display='block';const r=hero.getBoundingClientRect();
    envHit.style.left=(NEST.x-45)+'px';envHit.style.top=(NEST.y-50)+'px';envTip.style.left=NEST.x+'px';envTip.style.top=(NEST.y-BH()*.5-30)+'px';setTimeout(()=>envTip.classList.add('on'),400)}}
  else{const w=Math.sin(t*1.6)*1.2;placeEnv(ex,ey+w*.3,-32+w,.75)}
 }
 if(gor)requestAnimationFrame(frame);else dur=1;
}
envHit.onclick=()=>window.DVS&&window.DVS.mektup(envHit.getBoundingClientRect());
function startScene(){drawTree();sizes();if(envLanded){svg.appendChild(svg._front);envHit.style.left=(NEST.x-45)+'px';envHit.style.top=(NEST.y-50)+'px';envTip.style.left=NEST.x+'px';envTip.style.top=(NEST.y-BH()*.5-30)+'px'}}
let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(startScene,120)});
Promise.all(['img/b_body.webp','img/b_wu.webp','img/b_wf.webp','img/b_env.webp'].map(s=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=s}))).then(()=>{startScene();document.documentElement.classList.add('hazir');placeBird(HW+BW*2,0,0);placeEnv(HW+BW*2,0,0,1);if(az){t0=performance.now()-20000;}setTimeout(()=>requestAnimationFrame(frame),az?0:350)});

/* ================= KAR ================= */
const cv=$('#snow'),cx=cv.getContext('2d');let SW,SH,dpr,fl=[],mx=-999,my=-999,mActive=0,wind=0,tiltW=0;
function sres(){dpr=Math.min(devicePixelRatio||1,2);SW=hero.clientWidth;SH=hero.clientHeight;cv.width=SW*dpr;cv.height=SH*dpr;
 const n=Math.round(Math.min(150,SW*SH/9000));while(fl.length<n)fl.push(mk(true));fl.length=n}
function mk(any){const r=Math.random()**2*2.6+.6;return{x:Math.random()*SW,y:any?Math.random()*SH:-10,r,vx:0,vy:.3+r*.32,ph:Math.random()*6.28,sp:.4+Math.random()*.8,o:.45+Math.random()*.5}}
sres();addEventListener('resize',sres);
const RAD=isTouch?110:140;
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;mActive=1},{passive:true});
hero.addEventListener('pointerdown',e=>{const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;mActive=1;burst(mx,my)},{passive:true});
hero.addEventListener('pointerleave',()=>{mActive=0});
addEventListener('touchend',()=>{setTimeout(()=>mActive=0,400)},{passive:true});
function burst(x,y){for(let i=0;i<14;i++){const a=Math.random()*6.28,s=1+Math.random()*3;fl.push({x,y,r:Math.random()*2+.6,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,ph:0,sp:1,o:.9,life:1})}}
let last=performance.now(),glow=0;
function snow(now){const dt=Math.min(2,(now-last)/16.7);last=now;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,SW,SH);
 wind+=(Math.sin(now/4000)*.25+tiltW*.9-wind)*.01;
 glow+=((mActive?1:0)-glow)*.08;
 if(glow>.02&&!isTouch){const g=cx.createRadialGradient(mx,my,0,mx,my,RAD);g.addColorStop(0,`rgba(255,248,240,${.10*glow})`);g.addColorStop(1,'rgba(255,248,240,0)');cx.fillStyle=g;cx.beginPath();cx.arc(mx,my,RAD,0,6.283);cx.fill()}
 for(let i=fl.length-1;i>=0;i--){const f=fl[i];
  f.ph+=.02*f.sp*dt;
  if(mActive){const dx=f.x-mx,dy=f.y-my,d2=dx*dx+dy*dy;if(d2<RAD*RAD&&d2>1){const d=Math.sqrt(d2),k=(1-d/RAD);f.vx+=(dx/d*1.6+(-dy/d)*1.1)*k*k*dt;f.vy+=(dy/d*1.6+(dx/d)*1.1)*k*k*dt}}
  f.vx*=.96;f.vy+=( (.3+f.r*.32)-f.vy)*.03*dt;
  f.x+=(f.vx+Math.sin(f.ph)*.35+wind*f.r*.5)*dt;f.y+=f.vy*dt;
  if(f.life!=null){f.life-=.012*dt;if(f.life<=0){fl.splice(i,1);continue}}
  if(f.y>SH+10||f.x<-20||f.x>SW+20){if(f.life!=null){fl.splice(i,1);continue}Object.assign(f,mk(false));f.x=Math.random()*SW}
  const a=f.o*(f.life!=null?f.life:1);
  cx.fillStyle=`rgba(120,40,55,${a*.18})`;cx.beginPath();cx.arc(f.x+.6,f.y+.8,f.r,0,6.283);cx.fill();
  cx.fillStyle=`rgba(255,255,255,${a})`;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill();
 }
 if(gor)requestAnimationFrame(snow);else kdur=1}
requestAnimationFrame(snow);
new IntersectionObserver(e=>{gor=e[e.length-1].isIntersecting&&!document.hidden;hero.classList.toggle('uyku',!gor);if(gor){if(dur){dur=0;requestAnimationFrame(frame)}if(kdur){kdur=0;last=performance.now();requestAnimationFrame(snow)}}}).observe(hero);
})();
