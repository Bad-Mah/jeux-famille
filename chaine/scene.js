/* La grande finale : deux plateformes suspendues au-dessus d'un gouffre, dessinées image par image */
const SC=(()=>{
const NC=6,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv,c,W,H,run=false,t=0,last=0,th,S,parts,coins,embers,heads,flash,shake,open,endT,win,focus,intro,wide,stars,hook;
const R=Math.random,ease=x=>x<0?0:x>1?1:x*x*(3-2*x),lerp=(a,b,k)=>a+(b-a)*k;
const size=()=>{if(!cv)return;const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);wide=W>H*1.1;};
addEventListener('resize',()=>run&&size());
const home=i=>({x:W*(wide?(i?.7:.3):(i?.745:.255)),y:wide?H*.45:H*.385}),pw=()=>Math.min(wide?H*.36:W*.43,300),pool=()=>H*(endT!=null?lerp(wide?.7:.66,.8,ease((t-endT)/1.5)):(wide?.7:.66));
function start(theme,els,h){cv=document.getElementById('sc');c=cv.getContext('2d');th=theme;hook=h||(()=>{});size();t=0;last=0;S=[0,1].map(i=>({ch:Array(NC).fill(0),v:0,dy:0,rot:0,vr:0,sw:0,vs:0,fall:false,in:false,lamp:[],el:els[i],mood:0,ko:0}));
 parts=[];coins=[];flash=[];shake=0;open=0;endT=null;win=-1;focus=-1;intro=calm?9:0;
 embers=Array.from({length:46},()=>({x:R(),y:R(),s:.5+R()*2,v:.03+R()*.07,p:R()*6}));
 heads=Array.from({length:44},(_,i)=>({s:i%2,k:Math.floor(i/2),j:R()*6,c:R()}));
 if(!run){run=true;requestAnimationFrame(loop)}}
function stop(){run=false}
const alive=s=>s.ch.filter(x=>!x).length;
function puff(x,y,n,col,pow=6){for(let i=0;i<n;i++)parts.push({x,y,vx:(R()-.5)*pow,vy:-R()*pow,s:2+R()*4,l:.5+R()*.7,c:col[Math.floor(R()*col.length)],k:0})}
function hit(i){const s=S[i],o=s.ch.map((x,k)=>x?-1:k).filter(k=>k>=0);if(o.length<2)return;const L=[0,5,1,4,2,3],k=i?L.slice().map(x=>5-x).find(k=>!s.ch[k]):L.find(k=>!s.ch[k]);cut(i,k);s.vs+=(i?-1:1)*2.2;s.v+=2.6;shake=10}
function cut(i,k){const s=S[i],p=home(i),w=pw(),x=p.x+(k-(NC-1)/2)*w/NC,y=p.y*.55;s.ch[k]=t||.001;for(let j=0;j<9;j++)parts.push({x,y:y+j*11,vx:(R()-.5)*5,vy:-R()*4,s:6,l:2.4,c:'#ffd98a',k:1,r:R()*6,vr:(R()-.5)*.4});puff(x,y,calm?6:26,['#fff','#ffe27a','#ff9d3c'],11)}
const lamp=(i,ok)=>S[i].lamp.push(ok);
function end(w){win=w;endT=t;focus=-1;const l=S[1-w];l.ch.forEach((x,k)=>{if(!x)setTimeout(()=>{if(run){cut(1-w,k);hook('snap')}},120*k)});setTimeout(()=>{if(run){l.fall=true;l.vr=(1-w?1:-1)*.012;shake=16;hook('fall')}},820)}
function rr(x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function link(x,y,a,flat,hot){c.save();c.translate(x,y);c.rotate(a);c.lineWidth=3.2;c.strokeStyle=hot?'#ff7a45':flat?'#8b6a34':'#e9b75a';c.beginPath();flat?(c.moveTo(0,-7),c.lineTo(0,7)):c.ellipse(0,0,4.6,7.5,0,0,7);c.stroke();c.restore()}
function chain(x1,y1,x2,y2,hot){const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/11.5)),a=Math.atan2(y2-y1,x2-x1)-Math.PI/2;for(let i=0;i<=n;i++)link(lerp(x1,x2,i/n),lerp(y1,y2,i/n),a,i%2,hot)}
function vault(){const x=W/2,y=wide?H*.27:H*.2,r=Math.min(wide?H*.19:W*.2,170),o=ease(open);
 if(o>0){c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(t*.12);for(let i=0;i<14;i++){c.rotate(Math.PI/7);const g=c.createLinearGradient(0,0,0,Math.max(W,H)*.9);g.addColorStop(0,`rgba(255,214,102,${.5*o})`);g.addColorStop(1,'rgba(255,190,60,0)');c.fillStyle=g;c.beginPath();c.moveTo(-r*.12,0);c.lineTo(r*.12,0);c.lineTo(r*.9,Math.max(W,H));c.lineTo(-r*.9,Math.max(W,H));c.fill()}c.restore()}
 c.fillStyle='#0a0f12';c.beginPath();c.arc(x,y,r*1.16,0,7);c.fill();c.strokeStyle='#4b5c63';c.lineWidth=r*.1;c.stroke();
 for(let i=0;i<16;i++){const a=i*Math.PI/8;c.fillStyle='#9fb0b6';c.beginPath();c.arc(x+Math.cos(a)*r*1.16,y+Math.sin(a)*r*1.16,r*.032,0,7);c.fill()}
 if(o>0){const g=c.createRadialGradient(x,y,2,x,y,r*1.1);g.addColorStop(0,'#fffbe6');g.addColorStop(.5,'#ffd54a');g.addColorStop(1,'#a85a00');c.fillStyle=g;c.beginPath();c.arc(x,y,r*1.08,0,7);c.fill();
  c.fillStyle='#ffbe2e';for(let i=0;i<26;i++){const a=i*2.4,q=r*.95*Math.sqrt(i/26);c.beginPath();c.ellipse(x+Math.cos(a)*q,y+r*.62-Math.abs(Math.sin(a*1.7))*r*.45,r*.1,r*.055,0,0,7);c.fill();c.strokeStyle='#b06a00';c.lineWidth=1;c.stroke()}}
 /* porte ronde qui roule sur le côté */
 c.save();c.translate(x+o*r*2.15,y);c.rotate(o*3.4+Math.sin(t*.4)*.03);const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#c9d6da');g.addColorStop(.5,'#6d8087');g.addColorStop(1,'#39484e');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='#e9b75a';c.lineWidth=r*.06;c.beginPath();c.arc(0,0,r*.8,0,7);c.stroke();
 c.strokeStyle='#2a363b';c.lineWidth=r*.11;for(let i=0;i<5;i++){c.rotate(Math.PI*2/5);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.56);c.stroke();c.fillStyle='#e9b75a';c.beginPath();c.arc(0,-r*.58,r*.1,0,7);c.fill()}c.fillStyle='#e9b75a';c.beginPath();c.arc(0,0,r*.2,0,7);c.fill();c.restore()}
function beam(x,a,col,al){c.save();c.globalCompositeOperation='lighter';c.translate(x,-10);c.rotate(a);const L=H*.95,g=c.createLinearGradient(0,0,0,L);g.addColorStop(0,col+al);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(L*.13,L);c.lineTo(-L*.13,L);c.fill();c.restore()}
function crowd(){const base=wide?H*.62:H*.56;for(let s=0;s<2;s++){const w=wide?W*.13:W*.1;c.fillStyle='#05090bdd';c.beginPath();const x0=s?W:0,d=s?-1:1;c.moveTo(x0,base-H*.05);c.quadraticCurveTo(x0+d*w,base-H*.03,x0+d*w*1.05,base+H*.02);c.lineTo(x0+d*w*.9,H);c.lineTo(x0,H);c.fill()}
 for(const h of heads){const w=wide?W*.12:W*.09,row=h.k%4,col=Math.floor(h.k/4),x=(h.s?W:0)+(h.s?-1:1)*(col/5.5*w+row*3),y=base-H*.035+row*15+Math.sin(t*(endT!=null?9:2.2)+h.j)*(endT!=null?5:1.6);c.fillStyle=['#10191d','#152228','#1b2b32'][row%3];c.beginPath();c.arc(x,y,8,0,7);c.fill();c.fillRect(x-9,y+6,18,14)}
 if(R()<(endT!=null?.35:.05))flash.push({x:(R()<.5?R()*W*.12:W-R()*W*.12),y:base-H*.03+R()*46,l:1});
 flash=flash.filter(f=>(f.l-=.12)>0);for(const f of flash){c.fillStyle=`rgba(255,255,255,${f.l})`;c.beginPath();c.arc(f.x,f.y,3+9*f.l,0,7);c.fill()}}
function abyss(front){const y=pool();
 if(!front){const g=c.createLinearGradient(0,y-H*.25,0,H);g.addColorStop(0,th[2]+'00');g.addColorStop(.55,th[2]+'66');g.addColorStop(1,th[2]);c.fillStyle=g;c.fillRect(0,y-H*.25,W,H)}
 /* la piscine à balles, tout en bas */
 const B=['#ff4d6d','#ffd23f','#2ec5ff','#3ddc97','#ff8a2a','#b98cff'],rw=wide?26:20;for(let r=front?1:0;r<(front?26:1);r++)for(let i=-1;i<W/rw+1;i++){const x=i*rw+(r%2)*rw/2,yy=y+r*rw*.72+Math.sin(t*1.6+i*.7+r)*3;if(yy>H+rw)continue;c.fillStyle=B[(i*7+r*5+70)%6];c.beginPath();c.arc(x,yy,rw*.56,0,7);c.fill();c.fillStyle='#ffffff55';c.beginPath();c.arc(x-rw*.17,yy-rw*.18,rw*.13,0,7);c.fill()}
 if(front){const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,'#0000');g.addColorStop(1,'#000b');c.fillStyle=g;c.fillRect(0,y-4,W,H-y+4)}}
function plat(i,dt){const s=S[i],p=home(i),w=pw(),n=alive(s);
 let x=p.x,y=p.y;
 if(intro<2.2){y=lerp(-H*.35,p.y,ease((intro-.5-i*.25)/1.3))}
 if(endT!=null&&i===win){const k=ease((t-endT-1.6)/1.8);x=lerp(p.x,W/2,k);y=lerp(p.y,wide?H*.55:H*.47,k)}
 const L=s.ch.slice(0,3).filter(q=>!q).length,Rr=s.ch.slice(3).filter(q=>!q).length,aim=s.fall?s.rot:(L-Rr)*-.045;
 if(!s.fall){s.vs+=((aim-s.rot)*46-s.vs*2.4)*dt;s.rot+=s.vs*dt;s.v+=(((NC-n)*(H*.007)-s.dy)*60-s.v*4)*dt*(1);s.dy+=s.v*dt*1}
 else if(!s.in){s.v=Math.max(s.v,0)+H*1.9*dt;s.dy+=s.v*dt;s.rot+=s.vr;if(y+s.dy>pool()+14){s.in=true;s.ko=t;shake=14;hook('splash');const B=['#ff4d6d','#ffd23f','#2ec5ff','#3ddc97','#ff8a2a','#b98cff'];for(let q=0;q<(calm?12:70);q++)parts.push({x:x+(R()-.5)*w,y:pool(),vx:(R()-.5)*13,vy:-6-R()*15,s:9+R()*5,l:2.6,c:B[q%6],k:2})}}
 const sway=s.fall||endT!=null&&i===win?0:Math.sin(t*1.1+i*2)*.012*(1+NC-n),rot=s.rot+sway;y+=s.dy;
 if(!s.in){const ca=Math.cos(rot),sa=Math.sin(rot);
  for(let k=0;k<NC;k++){const o=(k-(NC-1)/2)*w/NC,px=x+o*ca,py=y+o*sa,tx=(endT!=null&&i===win?x:p.x)+o*.92,ty=-20;
   if(!s.ch[k])chain(tx,ty,px,py,n===1);else{const a=t-s.ch[k],l=y*.4,sw=Math.sin(a*5)*Math.exp(-a*.8)*.5;chain(tx,ty,tx+Math.sin(sw)*l,ty+Math.cos(sw)*l);if(!s.fall)chain(px,py,px+Math.sin(a*4)*4,py+18)}}
  c.save();c.translate(x,y);c.rotate(rot);const h=Math.max(20,w*.13),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffdf94');g.addColorStop(.25,'#c98a2c');g.addColorStop(1,'#5e3710');c.fillStyle='#0006';rr(-w/2+4,8,w,h,8);c.fill();c.fillStyle=g;rr(-w/2,0,w,h,8);c.fill();c.strokeStyle='#2c1804';c.lineWidth=2;c.stroke();
  for(let q=0;q<5;q++){const v=s.lamp.length>5?s.lamp[s.lamp.length-5+q]:s.lamp[q],lx=(q-2)*w*.17,ly=h*.55;c.fillStyle=v==null?'#24160a':v?'#59ff9c':'#ff3b4f';if(v!=null){c.shadowColor=c.fillStyle;c.shadowBlur=14}c.beginPath();c.arc(lx,ly,h*.24,0,7);c.fill();c.shadowBlur=0}
  c.restore()}
 const e=s.el;if(e){let ey=y,er=rot,sc=1;if(s.in){const a=t-s.ko;ey=pool()+H*.05*(a<.9?1.6:0)+Math.sin(t*2.4)*5+(a>=.9?10:0);er=Math.sin(t*1.7)*.12;e.style.opacity=a<.9?0:1;e.style.zIndex=1}else{e.style.opacity=1}
  if(endT!=null&&i===win){const k=ease((t-endT-1.6)/1.8);sc=1+.28*k;ey-=Math.abs(Math.sin(t*5))*14*k}
  e.style.width=w*.62+'px';e.style.transform=`translate(${x-w*.31}px,${ey}px) translateY(-100%) rotate(${er}rad) scale(${sc})`}}
function loop(n){if(!run)return;requestAnimationFrame(loop);const dt=Math.min(.04,last?(n-last)/1000:.016);last=n;t+=dt;intro+=dt;
 c.save();if(shake>.3&&!calm){c.translate((R()-.5)*shake,(R()-.5)*shake);shake*=.88}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04080b');g.addColorStop(.45,th[1]);g.addColorStop(1,'#020405');c.fillStyle=g;c.fillRect(-20,-20,W+40,H+40);
 /* colonnes du fond */
 c.fillStyle='#ffffff08';for(let i=0;i<9;i++){const x=W*i/8;c.fillRect(x-W*.022,0,W*.044,pool())}
 abyss(false);if(endT!=null&&t-endT>2.1){if(!open)hook('open');open=Math.min(1,open+dt/1.6)}vault();
 for(const e of embers){e.y-=e.v*dt*2;if(e.y<0){e.y=1;e.x=R()}const yy=lerp(H*.05,pool(),e.y);c.fillStyle=th[2];c.globalAlpha=.75*e.y;c.beginPath();c.arc(e.x*W+Math.sin(t+e.p)*14,yy,e.s,0,7);c.fill();c.globalAlpha=1}
 const a0=focus<0?Math.sin(t*.9)*.34:Math.atan2(home(focus).x-W*.08,H*.42),a1=focus<0?-Math.sin(t*.9+.7)*.34:Math.atan2(home(focus).x-W*.92,H*.42);S.a0=lerp(S.a0==null?a0:S.a0,a0,.07);S.a1=lerp(S.a1==null?a1:S.a1,a1,.07);
 crowd();plat(0,dt);plat(1,dt);
 beam(W*.08,-S.a0,'#ffe9b0',focus<0?'3a':'55');beam(W*.92,-S.a1,'#ffe9b0',focus<0?'3a':'55');if(intro<3||endT!=null){beam(W*.35,Math.sin(t*2.1)*.6,th[2],'44');beam(W*.65,-Math.sin(t*1.8)*.6,th[2],'44')}
 abyss(true);
 if(open>.3&&coins.length<(calm?0:130)&&R()<.7)coins.push({x:R()*W,y:-20,v:2+R()*3,r:R()*6,s:7+R()*6});
 for(const o of coins){o.y+=o.v;o.v+=.06;o.r+=.16;if(o.y>H+20){o.y=-20;o.v=2+R()*3;o.x=R()*W}c.fillStyle='#ffcf3f';c.strokeStyle='#a86400';c.lineWidth=1.5;c.beginPath();c.ellipse(o.x,o.y,Math.abs(Math.cos(o.r))*o.s+1,o.s,0,0,7);c.fill();c.stroke()}
 parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=.42;p.x+=p.vx;p.y+=p.vy;if(p.k===1){p.r+=p.vr;link(p.x,p.y,p.r,0)}else{c.globalAlpha=Math.min(1,p.l*2);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill();c.globalAlpha=1}}
 c.restore()}
return{start,stop,hit,lamp,end,focus:i=>focus=i,get on(){return run},left:i=>alive(S[i])}})();
