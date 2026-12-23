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
}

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
  if(k>=1){stage='drop';envT=t}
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
new IntersectionObserver(e=>{gor=e[e.length-1].isIntersecting&&!document.hidden;if(gor){if(dur){dur=0;requestAnimationFrame(frame)}if(kdur){kdur=0;last=performance.now();requestAnimationFrame(snow)}}}).observe(hero);
})();
