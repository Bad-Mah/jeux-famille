{
const D=JSON.parse(document.getElementById('d').textContent),$=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const keep=l=>{try{localStorage.setItem('jeux_lang',l)}catch{}};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.l)keep(a.dataset.l);else if(a.href.startsWith(new URL(D.play,location).href))keep(D.l)});
const hd=document.querySelector('header'),sees=(el,f,o={})=>new IntersectionObserver(r=>r.forEach(x=>f(x.isIntersecting)),o).observe(el);
sees(document.querySelector('.hero'),v=>hd.classList.toggle('n',!v),{rootMargin:'-80px 0px 0px 0px'});sees($('feux'),v=>v&&$('feux').classList.add('on'),{threshold:.5});
const cri=(h,g)=>{if(calm)return;const e=document.createElement('div');e.className='fko';e.setAttribute('aria-hidden','true');e.innerHTML=(g?`<img src="${D.img}crie.svg" alt="">`:'')+`<span>${D.cri}</span>`;h.append(e);e.onanimationend=()=>e.remove()};
function makeEngine(cfg){
 const N=cfg.n||7,S=N*N,F=cfg.fires,isF=new Uint8Array(S);F.forEach(f=>isF[f]=1);const NEED=cfg.need||3,MAXH=3;
 const O=[],K=[],Q=[];
 for(let i=0;i<S;i++){const x=i%N,y=i/N|0,at=(a,b)=>a>=0&&b>=0&&a<N&&b<N?b*N+a:-1;
  O[i]=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>at(x+d[0],y+d[1])).filter(v=>v>=0);
  K[i]=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].map(d=>at(x+d[0],y+d[1])).filter(v=>v>=0);
  Q[i]=(cfg.slide==='rook'?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]).map(d=>{const r=[];let a=x+d[0],b=y+d[1];while(at(a,b)>=0){r.push(at(a,b));a+=d[0];b+=d[1]}return r});}
 const ST=[];for(let i=0;i<S;i++)ST[i]=cfg.step==='king'?[...new Set([...O[i],...Q[i].map(r=>r[0]).filter(v=>v!==undefined)])]:O[i];
 // distance au feu le plus proche (pas orthogonaux)
 const near=new Int8Array(S);for(let i=0;i<S;i++)near[i]=Math.min(...F.map(f=>Math.abs(f%N-i%N)+Math.abs((f/N|0)-(i/N|0))));
 const start=()=>({b:new Int8Array(S),r:[cfg.res,cfg.res2||cfg.res],t:1,n:0});
 const clone=s=>({b:s.b.slice(),r:[s.r[0],s.r[1]],t:s.t,n:s.n||0});
 // coup : from*64+to ; pose : from=63
 function dests(s,i){const v=s.b[i],p=v>0?1:-1,h=Math.abs(v),out=[];const ok=j=>{const w=s.b[j];if(!w)return true;if((w>0)===(p>0))return Math.abs(w)+h<=MAXH;return cfg.strict?Math.abs(w)<h:Math.abs(w)<=h};
  if(h===1){for(const j of ST[i])if(ok(j))out.push(j)}else if(h===2){for(const j of K[i])if(ok(j))out.push(j)}
  else for(const r of Q[i])for(const j of r){if(ok(j))out.push(j);if(s.b[j])break}
  return out}
 function moves(s){const m=[],p=s.t;for(let i=0;i<S;i++)if(s.b[i]*p>0)for(const j of dests(s,i))m.push(i*64+j);
  if(s.r[p>0?0:1]>0)for(let i=0;i<S;i++)if((!s.b[i]&&!isF[i]&&(!cfg.adj||okPlace(s,i,p)))||(cfg.top&&s.b[i]*p>0&&s.b[i]*p<cfg.top&&!(cfg.nofire&&isF[i])))m.push(63*64+i);return m}
 function okPlace(s,i,p){const y=i/N|0;if(p>0?y===N-1:y===0)return true;for(const j of O[i])if(s.b[j]*p>0)return true;return false}
 const seen=new Int32Array(S);let stamp=0;const stack=new Int8Array(S+1),grp=new Int8Array(S+1);
 function surround(b,p){ // retire les groupes de p sans liberté, renvoie nb de galets
  let tot=0;const base=++stamp;for(let i=0;i<S;i++){if(b[i]*p<=0||seen[i]===base)continue;let sp=0,g=0,lib=false;stack[sp++]=i;seen[i]=base;while(sp){const c=stack[--sp];grp[g++]=c;const o=O[c];for(let k=0;k<o.length;k++){const j=o[k],w=b[j];if(!w)lib=true;else if(w*p>0&&seen[j]!==base){seen[j]=base;stack[sp++]=j}}}
   if(!lib)for(let k=0;k<g;k++){tot+=Math.abs(b[grp[k]]);b[grp[k]]=0}}return tot}
 const PAIR=[];for(let i=0;i<S;i++){const x=i%N,y=i/N|0;PAIR[i]=[];if(x>0&&x<N-1)PAIR[i].push([i-1,i+1]);if(y>0&&y<N-1)PAIR[i].push([i-N,i+N])}
 function siege(b,to,p){let tot=0;const hit=[];for(const j of O[to]){if(b[j]*p>=0)continue;if(cfg.siege==='pince'){if(PAIR[j].some(([a,c])=>b[a]*p>0&&b[c]*p>0&&(a===to||c===to)))hit.push(j)}else{let n=4-O[j].length;for(const k of O[j])if(b[k]*p>0)n++;if(n>=3)hit.push(j)}}for(const j of hit){tot+=Math.abs(b[j]);b[j]=0}return tot}
 // joue sur place ; info : {cap, enc}
 function play(s,m,info){const from=m>>6,to=m&63,p=s.t,me=p>0?0:1;let cap=0;
  if(from===63){s.b[to]+=p;s.r[me]--}else{const h=Math.abs(s.b[from]),w=s.b[to];s.b[from]=0;if(w*p>0)s.b[to]=p*(h+Math.abs(w));else{cap=Math.abs(w);s.b[to]=p*h}}
  let e=cfg.siege?siege(s.b,to,p):surround(s.b,-p);s.r[me]+=cap+e;const self=cfg.siege?0:surround(s.b,p);s.r[1-me]+=self;s.t=-p;s.n++;if(info){info.cap=cap;info.enc=e;info.self=self}return s}
 const held=(s,p)=>{let n=0;for(const f of F)if(s.b[f]*p>0)n++;return n};
 const winner=s=>{if(held(s,s.t)>=NEED)return s.t;if(cfg.dusk&&s.n>=cfg.dusk){const d=held(s,1)-held(s,-1);return d>0?1:d<0?-1:0}return 0}; // au début de son tour
 function evalu(s){ // du point de vue de s.t
  const b=s.b;let v=0;for(let i=0;i<S;i++){const w=b[i];if(!w)continue;const h=w>0?w:-w,p=w>0?1:-1;v+=p*([0,10,24,36][h]+(isF[i]?26+h*4:Math.max(0,4-near[i])*2.2))}
  v+=(s.r[0]-s.r[1])*5;const a=held(s,1),c=held(s,-1);if(a>=NEED)v+=120;if(c>=NEED)v-=120;return v*s.t+4}
 const WIN=1e5;let nodes=0,deadline=Infinity,TO={};
 function order(s,ms){const p=s.t,b=s.b,sc=new Float64Array(ms.length);for(let i=0;i<ms.length;i++){const f=ms[i]>>6,t=ms[i]&63;let x=0;const w=b[t];if(w*p<0)x+=50+20*Math.abs(w);if(isF[t])x+=45;if(f===63)x+=8-near[t]*2;else{if(isF[f])x-=30;if(w*p>0)x+=6;x+=3-near[t]}for(const j of O[t])if(b[j]*p<0)x+=3;sc[i]=x}
  const ix=Array.from(ms.keys()).sort((a,b)=>sc[b]-sc[a]);return ix.map(i=>ms[i])}
 function search(s,d,a,be,ply){nodes++;if((nodes&1023)===0&&Date.now()>deadline)throw TO;const wn=winner(s);if(wn)return wn===s.t?WIN-ply:ply-WIN;if(d<=0)return evalu(s);
  let ms=order(s,moves(s));if(!ms.length)return-WIN+ply;const lim=cfg.width&&ply>0?cfg.width:999;if(ms.length>lim)ms.length=lim;let best=-1e9;
  for(const m of ms){const v=-search(play(clone(s),m),d-1,-be,-a,ply+1);if(v>best){best=v;if(v>a)a=v;if(a>=be)break}}return best}
 const key=s=>s.b.join()+'|'+s.t;
 // renvoie coups notés, triés
 function rank(s,depth,opt={}){nodes=0;deadline=opt.ms?Date.now()+opt.ms:Infinity;let ms=order(s,moves(s)).filter(m=>!opt.ko||!opt.ko.has(key(play(clone(s),m))));let res=ms.map(m=>({m,v:0}));
  for(let d=1;d<=depth;d++){const r=[];let a=-1e9;try{for(const x of res){const w=opt.exact||0;const v=-search(play(clone(s),x.m),d-1,-1e9,-(a-w),1);r.push({m:x.m,v});if(v>a)a=v}}catch(e){if(e!==TO)throw e;break}r.sort((x,y)=>y.v-x.v);res=r;res.depth=d;if(r[0]&&r[0].v>WIN-50)break}
  return res}
 // coups qui forcent la victoire en k coups au plus (k=1 : l'adversaire ne peut plus empêcher)
 function force(s,k,ms){deadline=ms?Date.now()+ms:Infinity;const W=WIN-2*k-1,r=[];try{for(const m of order(s,moves(s))){const v=-search(play(clone(s),m),2*k-1,-W-1,-W,1);if(v>W)r.push(m)}}catch(e){if(e!==TO)throw e;return null}return r}
 return{force,N,S,F,isF,NEED,start,clone,dests,moves,play,held,winner,evalu,rank,key,O,WIN,nodes:()=>nodes}}
;
/* ---- les pièces, dessinées ---- */
const L=['#fff6e4','#e7d3ab','#b79c6d'],B=['#41639a','#2a4675','#142541'];
const defs=()=>{const g=(id,a,b,c)=>`<radialGradient id="${id}" cx=".36" cy=".28" r=".85"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`,l=(id,a,b)=>`<linearGradient id="${id}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;return`<defs>${g('gl',L[0],L[0],L[1])}${g('gd',B[0],B[1],B[1])}${l('el',L[1],L[2])}${l('ed',B[1],B[2])}${g('gb','#7d3f22','#4a1f10','#2a0e06')}</defs>`};
const tour=(v,x,y)=>{const p=v>0,n=Math.abs(v),q=p?'l':'d',c=p?L:B;let o=`<ellipse cx="${x+7}" cy="${y+16}" rx="38" ry="28" fill="#1c0c04" opacity=".34"/>`;for(let k=0;k<n;k++){const Y=y-k*15,R=35-k*2.5;o+=`<ellipse cx="${x}" cy="${Y+10}" rx="${R}" ry="${R*.84}" fill="url(#e${q})"/><ellipse cx="${x}" cy="${Y}" rx="${R}" ry="${R*.84}" fill="url(#g${q})"/>`}for(let k=0;k<n;k++)o+=`<circle cx="${x+(k-(n-1)/2)*14}" cy="${y-(n-1)*15+3}" r="4.6" fill="${p?c[2]:'#8ba3c9'}"/>`;return o};
const flamme=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="fl" d="M0-26C3-11 15-6 15 7A15 15 0 0 1-15 7C-15-2-9-5-8-13-4-10-1-7 0-3 3-9 2-16 0-26z" fill="#ff5a38"/><path class="fl i" d="M0-8C2 0 8 2 8 9A8 8 0 0 1-8 9C-8 4-3 3 0-8z" fill="#ffd873"/></g>`;
/* ---- l'essai : cinq coups, trois feux, avec le vrai moteur du jeu ---- */
const E=makeEngine({n:5,fires:[10,12,14],res:9,step:'orth',top:3,adj:1,siege:'pince',strict:1}),SC=[15*64+10,63*64+21,21*64+12,63*64+19,19*64+14],ET=[0,1,1,2,2];let s,k,sel;
const mine=n=>{const q=D.img+n+'.svg';if($('fogo').getAttribute('src')!==q)$('fogo').src=q};const xy=i=>[60+i%5*100,60+(i/5|0)*100];
function neuf(){s=E.start();s.b[15]=1;s.b[21]=1;s.b[9]=1;s.b[14]=-3;s.b[18]=1;k=0;sel=null;dessine();$('fin').hidden=true}
function dessine(foc){const m=SC[k],f=m>>6,but=m==null?-1:f===63||sel===f?m&63:f;let o=defs()+'<rect width="520" height="520" rx="46" fill="#6b3f22"/><rect x="8" y="4" width="504" height="504" rx="40" fill="#a87342"/>';
 for(let i=0;i<25;i++){const[x,y]=xy(i),F=E.isF[i],v=s.b[i];o+=`<g class="c" data-i="${i}" tabindex="${i===but?0:-1}" role="button" aria-label="${'ABCDE'[i%5]}${5-(i/5|0)}"><rect class="q" x="${x-46}" y="${y-46}" width="92" height="92" rx="20" fill="${F?'#7a3b26':(i+(0))%2?'#dcb27c':'#efd0a0'}"/>${F?`<circle cx="${x}" cy="${y}" r="39" fill="url(#gb)" stroke="#e39a3b" stroke-width="5"/>`:''}</g>`}
 for(let i=0;i<25;i++)if(s.b[i]){const[x,y]=xy(i);o+=`<g id="p${i}" pointer-events="none">${tour(s.b[i],x,y)}${E.isF[i]&&s.b[i]>0?flamme(x+30,y-26-(s.b[i]-1)*8,1.05):''}</g>`}
 if(but>=0){const[x,y]=xy(but);o+=`<rect class="gl" pointer-events="none" x="${x-45}" y="${y-45}" width="90" height="90" rx="20" fill="none" stroke="${sel===f&&f!==63?'#fff':'#ffc93c'}" stroke-width="8"/>`}
 $('essai').innerHTML=o;if(foc)document.querySelector(`#essai [data-i="${but}"]`)?.focus({preventScroll:true});
 $('dis').textContent=m==null?D.won:D.hi[k];mine(m==null?'crie':k>2?'tenaille':'empile');[...$('pas').children].forEach((li,j)=>{const e=m==null?3:ET[k];li.classList.toggle('ok',j<e);li.classList.toggle('on',j===e)})}
function touche(i,foc){const m=SC[k];if(m==null)return;const f=m>>6,to=m&63;if(f!==63&&i===f&&sel!==f){sel=f;return dessine(foc)}
 if(i!==to||(f!==63&&sel==null&&!E.isF[to])){$('dis').textContent=D.no;mine('boude');const b=$('essai');b.classList.remove('shake');b.getBoundingClientRect();b.classList.add('shake');return}
 const g=E.clone(s);E.play(s,m,{});s.t=1;k++;sel=null;dessine(foc);const e=$('p'+to),[x,y]=xy(to);
 if(!calm&&e?.animate){if(f===63)e.animate([{transform:'translateY(-90px)',opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'ease-in'});else{const[a,c]=xy(f);e.animate([{transform:`translate(${a-x}px,${c-y}px)`},{transform:`translate(${(a-x)/2}px,${(c-y)/2-50}px)`},{transform:'none'}],{duration:340,easing:'ease-in-out'})}
  for(let j=0;j<25;j++)if(g.b[j]&&!s.b[j]&&j!==f){const[X,Y]=xy(j),q=document.createElementNS('http://www.w3.org/2000/svg','g');q.innerHTML=tour(g.b[j],X,Y);$('essai').append(q);q.animate([{transform:'none',opacity:1},{transform:'translateY(-60px)',opacity:1,offset:.4},{transform:'translateY(260px)',opacity:0}],{duration:620,easing:'ease-in'}).onfinish=()=>q.remove()}}
 if(k===SC.length){$('fin').hidden=false;setTimeout(()=>cri($('essai').parentNode,1),350)}}
$('essai').addEventListener('click',e=>{const c=e.target.closest('.c');c&&touche(+c.dataset.i)});$('essai').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.c');if(c){e.preventDefault();touche(+c.dataset.i,true)}});$('enc').onclick=neuf;neuf();
/* ---- la partie en 3D, chargée après le reste ---- */
const BD={fires:[10,22,24,26,38],res:12,step:'orth',top:3,adj:1,siege:'pince',strict:1,dusk:80},MD=[[4077,4035,2918,4032,4063,4033,2008,4037,4057,4036,1626,4032],[4077,4033,4079,4038,4079,397,3046,66,4063,4052,4070,1293,4071,131,4071,202,2522,4049,2008,4049],[4077,4036,4078,4034,4071,259,4071,4041,2520,202,4078,4049,4078,1098,2955,663,727,4035,2918,586,1494,194],[4077,4035,4078,202,2918,4035,4063,4042,2008,4038,4057,665,4063,202,4063,1638,4077,4033,2006,4037,2918,4049]];
const js=u=>new Promise((r,j)=>{const x=document.createElement('script');x.src=u;x.onload=r;x.onerror=j;document.head.append(x)});
async function demo(){const h=$('demo');let V;try{await js(D.play+'three.min.js');await js(D.play+'vue3d.js');V=Foko3D(()=>{})}catch{return}
 const e=makeEngine(BD),C=[...L,...B];let p=0,n=0,x=e.start(),last=null,vu=true,g=0;V.canvas.tabIndex=-1;V.canvas.setAttribute('role','img');V.canvas.setAttribute('aria-label',D.demoA);
 const show=()=>V.show(h,{g,n:7,fires:BD.fires,b:x.b,t:x.t,flip:false,sel:null,place:[],dests:[],last,danger:[],arrows:[],colors:C});
 if(calm)for(const m of MD[0]){x=e.play(e.clone(x),m,{});last=m}
 show();h.querySelector('img')?.remove();V.lost=()=>V.canvas.remove();if(calm)return;sees(h,v=>vu=v);
 setInterval(()=>{if(!vu||document.hidden)return;const v=MD[p];if(n>=v.length){if(n++<v.length+2)return;p=(p+1)%MD.length;n=0;x=e.start();last=null;g++;return show()}
  const o=x.b,m=v[n++];x=e.play(e.clone(x),m,{});last=m;show();V.play(m,o);if(e.held(x,-x.t)>=e.NEED)setTimeout(()=>cri(h),420)},1250)}
const go=()=>setTimeout(demo,60);document.readyState==='complete'?go():addEventListener('load',go);
}
