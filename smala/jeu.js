{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmt=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h};
/* questions ajoutées chaque jour (questions-plus.js) : toujours à la fin de chaque thème */
try{const P=window.QP||{};for(const L in P)if(Array.isArray(P[L])&&window.QS&&QS[L])P[L].forEach(([x,q])=>{if(QS[L][x]&&!QS[L][x].includes(q))QS[L][x].push(q)})}catch(e){}
let LANG='fr',T;try{LANG=localStorage.getItem('jeux_lang')||'fr'}catch(e){}if(!TX[LANG])LANG='fr';

/* ---------- plateaux et surprises ---------- */
const BOARDS=[
 {e:'🏠',bg:['#ff7a00','#c2185b'],tile:'#1488d8',deco:['🛋️','🔑','🧦','☎️','🪴']},
 {e:'🏖️',bg:['#0092b8','#f28a30'],tile:'#e0502f',deco:['🌴','🐚','☀️','🦀','🧳']},
 {e:'🍽️',bg:['#d62839','#f08a24'],tile:'#1d8a4e',deco:['🍕','🧀','🍓','🥐','🍝']},
 {e:'🎒',bg:['#2451b7','#17a398'],tile:'#e0641b',deco:['✏️','📚','🔔','📐','🍎']},
 {e:'🐾',bg:['#0b8a5f','#274c0c'],tile:'#d9730d',deco:['🐶','🐱','🦜','🐢','🦋']},
 {e:'🎉',bg:['#e01e84','#6a2be2'],tile:'#1295c9',deco:['🎈','🎂','🎁','🪩','🎊']},
 {e:'💼',bg:['#3a4a8c','#7d3c98'],tile:'#c9541c',deco:['☕','💻','📎','🔨','📌']},
 {e:'💘',bg:['#e0315e','#ef7f8d'],tile:'#7b2ff7',deco:['🌹','💌','🍫','💍','🕊️']},
 {e:'👵',bg:['#7b3fa0','#c2577f'],tile:'#1c8a8a',deco:['🧶','🍪','🕰️','🫖','🃏']},
 {e:'👑',bg:['#3a0a6b','#b8860b'],tile:'#c2185b',deco:['✨','🏆','💎','🎤','⭐']},
 /* saison 2 */
 {"e": "⚽", "bg": ["#1f9d55", "#0b5e8a"], "tile": "#e0641b", "deco": ["⚽", "🏀", "🎾", "🏅", "🚴"]},
 {"e": "🛒", "bg": ["#e65100", "#2e7d32"], "tile": "#1565c0", "deco": ["🛒", "🥖", "🧾", "🥫", "🍎"]},
 {"e": "🚗", "bg": ["#c62828", "#283593"], "tile": "#f9a825", "deco": ["🚗", "⛽", "🚦", "🗺️", "🛣️"]},
 {"e": "🧸", "bg": ["#ff6f91", "#ffb347"], "tile": "#2e86de", "deco": ["🧸", "🍼", "🎈", "🖍️", "🪀"]},
 {"e": "🎄", "bg": ["#b71c1c", "#1b5e20"], "tile": "#f9a825", "deco": ["🎄", "🎅", "🎁", "⛄", "🔔"]},
 {"e": "🎬", "bg": ["#1a1a2e", "#e94560"], "tile": "#f5a623", "deco": ["🎬", "🍿", "📺", "🎥", "⭐"]},
 {"e": "🌦️", "bg": ["#0277bd", "#558b2f"], "tile": "#ff8f00", "deco": ["🌳", "🌧️", "🌈", "🍄", "🦔"]},
 {"e": "👷", "bg": ["#ef6c00", "#37474f"], "tile": "#00897b", "deco": ["👩‍⚕️", "👨‍🚒", "👩‍🍳", "👮", "🧑‍🏫"]},
 {"e": "🦸", "bg": ["#4a148c", "#00838f"], "tile": "#ffb300", "deco": ["🦸", "🧙", "🐉", "🪄", "🛸"]},
 {"e": "🏙️", "bg": ["#263238", "#00acc1"], "tile": "#e91e63", "deco": ["🏙️", "🚇", "🚲", "🏪", "🚕"]}];
const NL=BOARDS.length;
const SP={x2:'✖️',coin:'🪙',hint:'🔍',heal:'🩹',time:'⏱️',bomb:'💣',open:'🗝️',x3:'🔥',jack:'💎'},SPK=Object.keys(SP);
const spFor=lv=>SPK.slice(0,Math.min(SPK.length,lv+2));

/* ---------- sauvegarde ---------- */
const DEF={stars:[],best:[],coins:100,inv:{hint:2,rub:1,joker:1},tro:{},top:0,day:{n:0,streak:0,p:0,t:0,m:''}};
let prog=Object.assign({},DEF,store.get('sp_prog',{}));
const saveP=()=>store.set('sp_prog',prog);
const unlocked=()=>{let u=0;while(u<NL-1&&prog.stars[u])u++;return u};
const clan=()=>[0,1,...BOARDS.map((_,i)=>i+2).filter(i=>prog.stars[i-2])];
let seen=store.get('sp_seen',{}),own=store.get('sp_own',[]),mute=store.get('sp_mute',false);
let conf=Object.assign({n:['',''],voice:false,rounds:4,th:'mix'},store.get('sp_conf',{}));

/* ---------- sons, confettis ---------- */
let AC=null;
function tone(f,d=.12,t='square',v=.07,w=0){if(mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+w;o.type=t;o.frequency.setValueAtTime(f,n);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d+.02)}catch(e){}}
const seq=(a,d,t,v,s)=>a.forEach((f,i)=>tone(f,d,t,v,i*s));
const SND={click:()=>tone(700,.05,'triangle',.06),ding:()=>seq([880,1320],.2,'triangle',.12,.08),top:()=>seq([784,988,1175,1568],.22,'triangle',.12,.07),bad:()=>{tone(130,.55,'sawtooth',.13);tone(98,.55,'square',.08)},buzz:i=>tone(i?330:440,.35,'square',.1),coin:()=>seq([1200,1800],.12,'square',.05,.07),tick:()=>tone(1400,.03,'square',.03),win:()=>seq([523,659,784,1047,1319],.25,'triangle',.11,.1),fan:()=>seq([392,523,659,784,659,784,1047],.22,'square',.07,.09),lose:()=>seq([392,349,311,262],.3,'triangle',.1,.18)};
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],fxOn=false;
const sizeFx=()=>{cv.width=innerWidth;cv.height=innerHeight;cv.style.cssText='width:'+innerWidth+'px;height:'+innerHeight+'px'};addEventListener('resize',sizeFx);sizeFx();
function boom(n=120,x=.5,y=.35){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const C=['#ffd23f','#ff2e88','#2ec5ff','#3ddc97','#9b5cff','#ff7a00','#fff'];for(let i=0;i<n;i++)parts.push({x:x*innerWidth,y:y*innerHeight,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,s:4+Math.random()*7,c:pick(C),r:Math.random()*6,vr:(Math.random()-.5)*.4,l:90+rnd(60)});if(!fxOn){fxOn=true;requestAnimationFrame(fx)}}
function fx(){cx.clearRect(0,0,cv.width,cv.height);parts=parts.filter(p=>p.l-->0&&p.y<innerHeight+40);for(const p of parts){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);cx.restore()}if(parts.length)requestAnimationFrame(fx);else fxOn=false}
function toast(h,ms=2000){$$('.toast').forEach(e=>e.remove());const d=document.createElement('div');d.className='toast';d.innerHTML=h;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}

/* ---------- les personnages ---------- */
const CH=[
 {s:'#e8b48c',h:'side',c:'#e9e9ef',b:'#2a7f62',g:1,m:'#e9e9ef'},{s:'#f3c9a5',h:'bun',c:'#d9d6e6',b:'#8e44ad',g:1,p:1},
 {s:'#c98e62',h:'quiff',c:'#2b1a12',b:'#e67e22',m:'#2b1a12'},{s:'#f6cfae',h:'long',c:'#c0392b',b:'#16a085',p:1},
 {s:'#8d5a3b',h:'curly',c:'#1d120c',b:'#f1c40f'},{s:'#f3c9a5',h:'pig',c:'#f0b429',b:'#e84393'},
 {cat:1,s:'#f39c3d',b:'#f39c3d'},{s:'#f8d3b5',h:'baby',c:'#a8652f',b:'#74c7ec'},
 {s:'#b5764a',h:'curly',c:'#5a2a6e',b:'#ff6f91',p:1,g:1},{s:'#e8b48c',h:'bald',c:'#6b3f1f',b:'#34495e',m:'#6b3f1f',w:1},
 {s:'#d9a066',h:'long',c:'#21170f',b:'#2ecc71',p:1},{s:'#f0c08f',h:'crown',c:'#f5f5f5',b:'#b3123f',m:'#f5f5f5',w:1}];
function face(i,k=0){const f=CH[i],D='#2a1230';let h=`<svg viewBox="0 0 100 124" style="--i:${k}" aria-hidden="true">`;
 h+=`<path d="M8 126Q8 88 50 86Q92 88 92 126Z" fill="${f.b}"/>`;
 if(f.cat)h+=`<path d="M22 40L20 8L42 24ZM78 40L80 8L58 24Z" fill="${f.s}"/><path d="M26 30L25 16L36 25ZM74 30L75 16L64 25Z" fill="#ffb3c1"/><ellipse cx="50" cy="54" rx="34" ry="30" fill="${f.s}"/><path d="M50 26v12M40 28l2 9M60 28l-2 9" stroke="#b5611a" stroke-width="4" stroke-linecap="round"/><ellipse cx="50" cy="66" rx="15" ry="11" fill="#fff"/><path d="M46 59h8l-4 5z" fill="#e35d7a"/><path d="M20 58l-14-4M20 64l-14 2M80 58l14-4M80 64l14 2" stroke="#fff" stroke-width="2"/>`;
 else{
  if(f.h==='long')h+=`<path d="M18 50Q14 14 50 14Q86 14 82 50L86 96H14Z" fill="${f.c}"/>`;
  if(f.h==='pig')h+=`<circle cx="15" cy="46" r="13" fill="${f.c}"/><circle cx="85" cy="46" r="13" fill="${f.c}"/><circle cx="24" cy="42" r="4" fill="#e84393"/><circle cx="76" cy="42" r="4" fill="#e84393"/>`;
  if(f.h==='bun')h+=`<circle cx="50" cy="12" r="12" fill="${f.c}"/>`;
  if(f.h==='curly')h+=[[22,34],[30,20],[44,13],[58,13],[70,20],[78,34],[20,48],[80,48]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="13" fill="${f.c}"/>`).join('');
  h+=`<rect x="41" y="74" width="18" height="18" rx="8" fill="${f.s}"/><circle cx="22" cy="54" r="6" fill="${f.s}"/><circle cx="78" cy="54" r="6" fill="${f.s}"/><ellipse cx="50" cy="51" rx="28" ry="31" fill="${f.s}"/>`;
  if(f.w)h+=`<path d="M22 54Q22 90 50 91Q78 90 78 54Q72 70 50 68Q28 70 22 54Z" fill="${f.c}"/>`;
  const H={side:'M21 52Q16 30 26 28Q30 40 25 54ZM79 52Q84 30 74 28Q70 40 75 54ZM40 21q10-7 20 0q-10 3-20 0',bun:'M21 48Q20 16 50 16Q80 16 79 48Q68 30 50 29Q32 30 21 48Z',quiff:'M22 44Q18 26 30 20Q34 4 58 8Q82 10 78 44Q72 30 58 28Q38 30 22 44Z',long:'M22 50Q20 17 50 17Q80 17 78 50Q74 32 56 28Q40 40 22 50Z',curly:'M24 38Q30 20 50 20Q70 20 76 38Q50 26 24 38Z',pig:'M22 46Q20 17 50 17Q80 17 78 46Q68 34 50 21Q34 34 22 46Z',baby:'M46 22Q38 8 52 6Q60 6 57 13Q53 10 51 14Q51 18 54 22Z',bald:'M21 52Q17 40 24 36L26 54ZM79 52Q83 40 76 36L74 54Z',crown:'M22 34L18 4L36 17L50 0L64 17L82 4L78 34Z'};
  h+=`<path d="${H[f.h]}" fill="${f.h==='crown'?'#ffc928':f.c}"/>`;
  if(f.h==='crown')h+='<circle cx="50" cy="24" r="4" fill="#e0315e"/><circle cx="33" cy="26" r="3" fill="#2ec5ff"/><circle cx="67" cy="26" r="3" fill="#2ec5ff"/>';
  h+='<circle cx="33" cy="63" r="5" fill="#ff5c7a" opacity=".35"/><circle cx="67" cy="63" r="5" fill="#ff5c7a" opacity=".35"/>';
  if(f.p)h+='<circle cx="21" cy="64" r="3.5" fill="#ffd23f"/><circle cx="79" cy="64" r="3.5" fill="#ffd23f"/>'}
 const eye=x=>`<circle cx="${x}" cy="51" r="4.6" fill="${D}"/><circle cx="${x+1.6}" cy="49.4" r="1.6" fill="#fff"/>`,arc=x=>`<path d="M${x-6} 53q6-9 12 0" fill="none" stroke="${D}" stroke-width="3.6" stroke-linecap="round"/>`;
 const my=f.cat?71:72;
 h+=`<g class="m0">${eye(38)+eye(62)}<path d="M42 ${my}q8 6 16 0" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/></g>`;
 h+=`<g class="mh">${arc(38)+arc(62)}<path d="M38 ${my-3}h24q-1 14-12 14t-12-14z" fill="${D}"/><path d="M43 ${my+7}q7-5 14 0q-7 6-14 0" fill="#ff5c7a"/></g>`;
 h+=`<g class="ms">${eye(38)+eye(62)}<path d="M30 43l12-3M70 43l-12-3" stroke="${D}" stroke-width="3" stroke-linecap="round"/><path d="M42 ${my+5}q8-8 16 0" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/></g>`;
 if(f.g)h+='<g fill="#ffffff40" stroke="#4a2545" stroke-width="2.6"><circle cx="38" cy="51" r="10"/><circle cx="62" cy="51" r="10"/><path d="M48 51h4"/></g>';
 if(f.m)h+=`<path d="M50 64q-6-5-16 3q9 5 16 0q7 5 16 0q-10-8-16-3z" fill="${f.m}" stroke="#0002"/>`;
 return h+'</svg>'}
const crowd=(el,ids)=>el.innerHTML=ids.map((c,i)=>face(c,i)).join('');
let moodT;function mood(m){const e=$('#gc');clearTimeout(moodT);e.classList.remove('happy','sad');void e.offsetWidth;e.classList.add(m);moodT=setTimeout(()=>e.classList.remove(m),1500)}

/* ---------- questions et reconnaissance des réponses ---------- */
function parse(s){const p=s.split('|'),n=p.length-1,hh=hash(p[0]);let w=[];for(let i=0;i<n;i++)w.push(.7**i*(.9+((hh>>>(i*3))&7)/35));w.sort((a,b)=>b-a);const S=w.reduce((a,b)=>a+b,0),tot=88+hh%10;w=w.map(x=>Math.max(2,Math.round(x/S*tot)));for(let i=n-2;i>=0;i--)if(w[i]<=w[i+1])w[i]=w[i+1]+1;
 return{q:p[0],a:p.slice(1).map((r,i)=>{const k=r.split(/[,،]/).map(x=>x.trim()).filter(Boolean);return{d:k[0],k:[...new Set(k.map(norm).filter(Boolean))],p:w[i]}})}}
const STOP=new Set("le la les l un une des du de d a au aux en on y il elle je tu ses son sa mon ma mes ce c est se s qu que qui the an of my your to his her it is i der die das ein eine einen dem den ich im am zu".split(' '));
function norm(s){let t=s.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640\u0653-\u0655]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(' ');
 const k=t.filter(x=>!STOP.has(x));if(k.length)t=k;return t.map(x=>/^ال/.test(x)&&x.length>4?x.slice(2):x.length>3?x.replace(/[sx]$/,''):x).join(' ')}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function match(q,txt){const t=norm(txt);if(!t)return-2;let i=q.a.findIndex(a=>a.k.includes(t));if(i>=0)return i;
 const tight=t.replace(/ /g,'');i=q.a.findIndex(a=>a.k.some(k=>k.replace(/ /g,'')===tight));if(i>=0)return i;
 const has=(a,b)=>(' '+a+' ').includes(' '+b+' ');
 let best=-1,bl=2;q.a.forEach((a,x)=>a.k.forEach(k=>{if(k.length>bl&&has(t,k)){best=x;bl=k.length}}));if(best>=0)return best;
 let bd=9;q.a.forEach((a,x)=>a.k.forEach(k=>{const m=Math.min(k.length,t.length),lim=m<5?0:m<8?1:2,d=lev(t,k);if(d<=lim&&d<bd){bd=d;best=x}}));if(best>=0)return best;
 if(t.length>=4){const c=q.a.map((a,x)=>a.k.some(k=>has(k,t))?x:-1).filter(x=>x>=0);if(c.length===1)return c[0]}
 return-1}
const raw=r=>r[0]==='c'?own[r[1]]:QS[LANG][r[0]][r[1]];
function draw(th,n,not=[]){const S=seen[LANG]=seen[LANG]||{};let pool=[];if(th==='own')pool=own.map((_,i)=>['c',i]);else QS[LANG].forEach((t,x)=>{if(th==='mix'||th===x)t.forEach((_,i)=>pool.push([x,i]))});
 const ng=new Set(not.map(String));pool=shuffle(pool.filter(r=>!ng.has(String(r)))).sort((a,b)=>(S[a]||0)-(S[b]||0));const o=pool.slice(0,n);o.forEach(r=>S[r]=(S[r]||0)+1);store.set('sp_seen',seen);return shuffle(o)}

/* ---------- navigation ---------- */
let G=null,F=null,tok=0,REM=null,CL=null;
const later=(f,ms)=>{const k=tok;setTimeout(()=>{if(k===tok)f()},ms)};
function show(id){$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));scrollTo(0,0)}
function modal(h){$('#mbox').innerHTML=h;$('#modal').classList.add('on');$('#mbox').scrollTop=0;push()}
const closeM=()=>{$('#modal').classList.remove('on');push()};
const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
function theme(lv){const b=BOARDS[lv];document.body.style.background=`linear-gradient(160deg,${b.bg[0]},${b.bg[1]}) fixed`;document.documentElement.style.setProperty('--tile',b.tile);$('#deco').innerHTML=Array.from({length:9},(_,i)=>`<span style="left:${(i*37+11)%96}%;top:${(i*53+7)%92}%;animation-delay:-${i*1.3}s">${b.deco[i%5]}</span>`).join('');$('meta[name=theme-color]').content=b.bg[0]}
function goHome(){tok++;closeTV();leave();G=null;if(F)clearInterval(F.iv);F=null;closeM();home();show('home')}
const quitAsk=()=>{SND.click();goHome()};
on('quit',quitAsk);on('quit2',quitAsk);$$('[data-home]').forEach(b=>b.onclick=goHome);
function setLang(l){LANG=l;T=TX[l];try{localStorage.setItem('jeux_lang',l)}catch(e){}document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';$$('[data-t]').forEach(e=>e.textContent=T[e.dataset.t]);$$('[data-tt]').forEach(e=>e.textContent=T.tel[e.dataset.tt]);$('#lg').innerHTML=[['fr','FR'],['en','EN'],['de','DE'],['ar','ع']].map(x=>`<button data-l="${x[0]}" lang="${x[0]}" class="${x[0]===l?'on':''}">${x[1]}</button>`).join('');home()}
$('#lg').onclick=e=>{const b=e.target.closest('[data-l]');if(b){SND.click();setLang(b.dataset.l)}};
const muteI=()=>$('#mute').textContent=mute?'🔇':'🔊';on('mute',()=>{mute=!mute;store.set('sp_mute',mute);muteI();SND.click()});muteI();
const today=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,25))/864e5)};
function home(){const u=unlocked(),c=clan();theme(prog.stars[NL-1]?0:u);{const m=c.slice(-6),x=CH.map((_,i)=>i).filter(i=>!c.includes(i)).slice(0,6-m.length);$('#hero').innerHTML=m.map((i,k)=>face(i,k)).join('')+x.map(i=>`<span class="sil">${face(i)}</span>`).join('')}
 $('#hc').textContent='🪙 '+prog.coins;$('#hs').textContent='⭐ '+prog.stars.reduce((a,b)=>a+(b||0),0)+' / '+NL*3;const st=today()-prog.day.n<=1?prog.day.streak:0;$('#hd').textContent='🔥 '+st;
 $('#bsolo2').textContent=fmt(T.lvl,{n:u+1})+' · '+BOARDS[u].e+' '+T.themes[u];
 const r=store.get('sp_run',null);$('#rsm').innerHTML=r&&r.lang===LANG?`<div style="display:flex;gap:8px"><button class="btn gold" id="rgo" style="flex:1">▶ ${T.resume}</button><button class="btn ghost" id="rdel" style="width:54px;flex:none" aria-label="${T.del}">✕</button></div>`:'';
 on('rgo',()=>{SND.click();resume(r)});on('rdel',()=>{store.set('sp_run',null);home()});
 $('#map').innerHTML=BOARDS.map((b,i)=>{const s=prog.stars[i]||0,lk=i>u;return`<button class="lv ${lk?'lock':''} ${i===u&&!s?'next':''}" data-lv="${i}" style="background:linear-gradient(150deg,${b.bg[0]},${b.bg[1]})"><span class="n">${i+1}</span><span class="e">${lk?'🔒':b.e}</span><b>${T.themes[i]}</b><span class="st">${lk?'':'★'.repeat(s)+'☆'.repeat(3-s)}</span></button>`}).join('')}
$('#map').onclick=e=>{const b=e.target.closest('[data-lv]');if(!b)return;const i=+b.dataset.lv;SND.click();i>unlocked()?toast('🔒 '+T.locked):intro(i)};
on('bsolo',()=>{SND.click();intro(unlocked())});
const _hNew=home;home=function(){_hNew();try{const q=window.QNEW,d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 if(q&&q.d===ds&&q.n&&store.get('sp_newseen','')!==ds){store.set('sp_newseen',ds);const m={fr:'🆕 {n} nouvelles questions aujourd’hui !',en:'🆕 {n} new questions today!',de:'🆕 {n} neue Fragen heute!',ar:'🆕 {n} أسئلة جديدة اليوم!'};setTimeout(()=>toast(fmt(m[LANG]||m.fr,{n:q.n}),3800),700)}}catch(e){}};

function tro(k){if(prog.tro[k])return;prog.tro[k]=1;prog.coins+=50;saveP();setTimeout(()=>toast('🏆 '+T.tro[k][0]+' · 🪙 +50',2600),1300)}

/* ---------- solo ---------- */
function intro(lv){const b=BOARDS[lv],nw=lv?[SPK[lv+1]].filter(Boolean):SPK.slice(0,2),win=!prog.stars[lv];
 modal(`<div class="bige">${win&&CH[lv+2]?face(lv+2):b.e}</div><p style="margin:0">${fmt(T.lvl,{n:lv+1})}</p><h3>${b.e} ${T.themes[lv]}</h3>${win&&CH[lv+2]?`<p>${fmt(T.unlockC,{n:`<b style="color:var(--gold)">${T.names[lv+2]}</b>`})}</p>`:''}<p>${T.introD}</p>${nw.length?`<div class="card"><b>${T.newS}</b><br>${nw.map(k=>SP[k]+' '+T.sp[k]).join('<br>')}</div>`:''}<button class="btn gold" id="mgo1">${T.go}</button><button class="btn ghost" id="mno">${T.back}</button>`);
 on('mno',closeM);on('mgo1',()=>{closeM();newSolo(lv)})}
function newSolo(lv){tok++;theme(lv);G={mode:'solo',lang:LANG,lv,refs:draw(lv,4),i:0,score:0,max:0,extra:0,stat:{full:0}};G.fin=draw('mix',5,G.refs);const P=G.refs.map(r=>parse(raw(r))),Q=G.fin.map(r=>parse(raw(r)));const m=P.reduce((a,q)=>a+q.a.reduce((x,y)=>x+y.p,0),0)+Q.reduce((a,q)=>a+q.a[0].p,0);G.goal=[.45,.62,.8].map(x=>Math.round(m*x/5)*5);startQ()}
function saveRun(){const o={mode:G.mode,lang:LANG,lv:G.lv,refs:G.refs,fin:G.fin,i:G.i,score:G.score,extra:G.extra,goal:G.goal,stat:G.stat,teams:G.teams,rounds:G.rounds,voice:G.voice,lead:G.lead};store.set('sp_run',o)}
function resume(r){if(r.refs.concat(r.fin||[]).some(x=>!raw(x))){store.set('sp_run',null);home();return}tok++;G=r;theme(G.lv);G.i>=G.refs.length?(G.mode==='solo'?soloFinal():multiEnd()):startQ()}
function startQ(){const solo=G.mode!=='multi';if(G.mode!=='day')saveRun();
 G.q=parse(raw(G.refs[G.i]));G.x=0;G.pot=0;G.combo=0;G.lock=false;G.over=false;G.peek=false;G.last=-1;G.gift=-1;G.hist='';G.who=null;G.said='';G.step=(G.step||0)+1;G.hand=false;
 const ks=G.mode==='solo'?spFor(G.lv):['x2','x3','bomb','open','jack'],n=G.mode==='day'?0:G.mode==='multi'?1:1+Math.floor((G.lv+1)/3);
 shuffle(G.q.a.map((_,i)=>i).slice(1)).slice(0,n).forEach(i=>G.q.a[i].sp=pick(ks));
 if(!solo){G.mult=G.i===G.rounds-1?3:G.i===G.rounds-2?2:1;G.ph='buzz';G.cur=-1;G.best=null;G.tries=0;crowd($('#gc'),shuffle([...CH.keys()]).slice(0,6))}else{G.ph='play';crowd($('#gc'),clan().slice(-6))}
 show('game');render();say(solo?T.q&&(G.mode==='day'?fmt(T.dayN,{n:G.day}):fmt(T.q,{n:G.i+1,t:G.refs.length})):T.duel);ctl();SND.click()}
const say=(t,big)=>{const m=$('#msg');m.textContent=t;m.classList.remove('big');if(big){void m.offsetWidth;m.classList.add('big')}push()};
function render(){push();const multi=G.mode==='multi',a=G.q.a;
 if(multi)G.teams.forEach((t,i)=>{const s=$('#s'+i);s.hidden=false;s.className='sc'+(G.cur===i?' cur':'');s.innerHTML=`<small>${i?'🔵':'🔴'} ${esc(t.n)}</small><b>${t.s}</b>`});
 else{$('#s0').className='sc';$('#s0').innerHTML=G.mode==='day'?`<small>${T.daily}</small><b>${G.pot}</b>`:`<small>${BOARDS[G.lv].e} ${T.themes[G.lv]}</small><b>${G.score+(G.over?0:G.pot)}</b> <small style="display:inline">/ ${G.goal[0]} ⭐</small>`;$('#s1').hidden=true}
 $('#g1').textContent=multi?fmt(T.round,{n:G.i+1,t:G.rounds}):G.mode==='day'?'':fmt(T.q,{n:G.i+1,t:G.refs.length});
 $('#g2').textContent=multi?T.pot+' : '+G.pot+(G.mult>1?' ×'+G.mult:'')+(G.tel&&REM?' · 📱 '+REM.code:''):G.combo>1?'🔥 ×'+G.combo:'';
 $('#gx').innerHTML=[0,1,2].map(i=>`<i class="${i<G.x?'on':''}">✗</i>`).join('');
 $('#qb').textContent=G.q.q;const B=$('#board');B.style.gridTemplateRows=`repeat(${Math.ceil(a.length/2)},auto)`;
 const tap=multi&&G.voice&&!G.over&&G.ph!=='buzz'&&G.ph!=='choose';
 B.innerHTML=a.map((r,i)=>{const v=r.f||r.r;return`<button class="t ${r.f?'v':r.r?'r':''} ${i===G.last?'new':''} ${i===G.gift?'new gift':''} ${tap&&!v?'tap':''} ${G.peek&&!v?'peek':''}" data-i="${i}" ${tap&&!v?'':'tabindex="-1"'}>${v?`<span class="w" dir="auto">${esc(r.d)}</span><span class="p">${r.p}</span>`:G.peek?`<span class="no">${i+1}</span><span class="w" dir="auto">${esc(r.d)}</span>`:`<span class="no">${i+1}</span>${r.sp?'<span class="g">🎁</span>':''}`}</button>`}).join('');
 const P=$('#pw');P.hidden=G.mode!=='solo'||G.over;if(!P.hidden)P.innerHTML=[['hint','🔍'],['rub','🧽'],['joker','🃏']].map(([k,e])=>`<button data-p="${k}" ${!prog.inv[k]||(k==='rub'&&!G.x)?'disabled':''}>${e} ${T.pw[k]} ×${prog.inv[k]||0}</button>`).join('')}
function ctl(){push();const C=$('#ctl');
 if(G.over){C.innerHTML=`<button class="btn gold" id="cn">${T.next}</button>`;on('cn',nextQ);$('#cn').focus({preventScroll:true});return}
 if(G.tel&&!G.hand&&['duel','play','steal'].includes(G.ph)){C.innerHTML=`<div class="pwait">📱<p>${T.tel.ans}</p></div><button class="chip" id="c1" style="margin:0 auto;display:flex">⌨️ ${T.tel.here}</button>`;on('c1',()=>{G.hand=true;ctl()});return}
 if(G.ph==='buzz'){C.innerHTML=`<div class="buz">${G.teams.map((t,i)=>`<button data-z="${i}" style="background:${i?'linear-gradient(#3f8cff,#1546b8)':'linear-gradient(#ff5566,#b80d2b)'}">${T.buzz}<small>${esc(t.n)}</small></button>`).join('')}</div>`;C.querySelectorAll('[data-z]').forEach(b=>b.onpointerdown=b.onclick=()=>buzz(+b.dataset.z));return}
 if(G.ph==='choose'){C.innerHTML=`<div class="row2"><button class="btn gold" id="c1">${T.play}</button><button class="btn" id="c2">${T.giveUp}</button></div>`;const go=t=>{SND.click();G.who=null;G.ctl=G.cur=t;G.ph='play';render();turn();ctl()};on('c1',()=>go(G.cur));on('c2',()=>go(1-G.cur));return}
 if(G.mode==='multi'&&G.voice){C.innerHTML=`<p style="text-align:center;font-weight:700;margin:4px 0">${T.hostTap}</p><div class="row2"><button class="btn ghost" id="c1">${G.peek?T.eyeOff:T.eye}</button><button class="btn pink" id="c2">✗ ${T.wrong}</button></div>`;on('c1',()=>{G.peek=!G.peek;render();ctl()});on('c2',()=>hit(-1));return}
 C.innerHTML=`<form class="ask" id="af"><input type="text" id="ai" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="60" dir="auto" placeholder="${T.ph}" aria-label="${T.ph}"><button class="btn gold">${T.ok}</button></form><button class="chip" id="ap" style="margin:8px auto 0;display:flex">${T.pass}</button>`;
 const inp=$('#ai');$('#af').onsubmit=e=>{e.preventDefault();if(G.lock||G.over)return;const v=inp.value;inp.value='';inp.focus({preventScroll:true});const i=match(G.q,v);if(i>-2)hit(i)};on('ap',()=>hit(-1));inp.focus({preventScroll:true})}
$('#board').onclick=e=>{const b=e.target.closest('.tap');if(b&&G)hit(+b.dataset.i)};
function cross(n){const d=document.createElement('div');d.className='cross';d.textContent='✗'.repeat(n);document.body.appendChild(d);setTimeout(()=>d.remove(),850);const B=$('#board');B.classList.remove('shake');void B.offsetWidth;B.classList.add('shake')}
const left=()=>G.q.a.map((r,i)=>i).filter(i=>!G.q.a[i].f);
/* une réponse donnée : i = rang trouvé, -1 = absente du tableau */
function hit(i){if(!G||G.lock||G.over)return;const a=G.q.a[i];if(a&&a.f){toast(T.already);return}
 const solo=G.mode!=='multi';
 if(i<0){SND.bad();mood('sad');G.combo=0;G.hist+='🟥';if(solo||G.ph==='play')G.x++;cross(G.ph==='play'?G.x:1);render();say((G.said?G.said+' : ':'')+pick(T.miss),true);G.said='';G.lock=true;later(()=>{G.lock=false;solo?(G.x>=3?endQ():0):after(-1)},solo&&G.x<3?450:900);return}
 a.f=1;G.last=i;G.gift=-1;G.hist+='🟩';let p=a.p,m=i?pick(T.good):T.top;const sd=G.said;G.said='';if(!i){SND.top();boom(90);prog.top++;saveP();if(prog.top>=25)tro('top')}else SND.ding();mood('happy');
 if(G.mode==='solo'){G.combo++;if(G.combo>1){const b=(G.combo-1)*2;p+=b;m=fmt(T.combo,{n:G.combo,p:b})}}
 if(a.sp){const k=a.sp;m=SP[k]+' '+T.sp[k];later(SND.coin,250);if(k==='x2')p+=a.p;if(k==='x3')p+=a.p*2;if(k==='bomb'){p-=15;later(SND.bad,250)}if(k==='jack'){p+=50;boom(150)}if(k==='coin')prog.coins+=40;if(k==='hint')prog.inv.hint++;if(k==='heal')G.x=Math.max(0,G.x-1);if(k==='time')G.extra+=8;if(k==='open'){const l=left();if(l.length){const j=pick(l),o=G.q.a[j];o.f=1;o.sp=null;p+=o.p;G.gift=j;m=SP[k]+' '+T.sp[k]+' : « '+o.d+' » (+'+o.p+')'}}saveP()}
 G.pot=Math.max(0,G.pot+p);render();say(sd?sd+' : '+m:m,true);
 if(solo){if(!left().length){G.lock=true;later(endQ,700)}}else{G.lock=true;later(()=>{G.lock=false;after(i)},800)}}
$('#pw').onclick=e=>{const b=e.target.closest('[data-p]');if(!b||b.disabled||!G||G.lock||G.over)return;const k=b.dataset.p;prog.inv[k]--;saveP();
 if(k==='hint'){const w=[...G.q.a[left()[0]].d];SND.coin();render();say('🔍 '+fmt(T.hintIs,{l:w.slice(0,Math.max(3,Math.ceil(w.length*.4))).join('')+'…'}),true)}
 if(k==='rub'){G.x--;SND.coin();render();say('🧽 '+T.pwd.rub,true)}
 if(k==='joker')hit(left()[0]);const i=$('#ai');if(i)i.focus({preventScroll:true})};
function revealRest(done){const l=left();l.forEach((i,n)=>later(()=>{G.q.a[i].r=1;G.last=i;SND.tick();render()},300*(n+1)));later(done,300*l.length+250)}
function endQ(){const full=!left().length;G.lock=true;G.over=true;let pt=G.pot;
 if(full){SND.win();boom(160);tro('full');if(G.mode==='solo'){pt+=20;G.pot=pt}say(fmt(T.all,{p:G.mode==='solo'?20:G.pot}),true)}else say(T.strikes,true);
 $('#ctl').innerHTML='';G.score+=pt;render();if(G.mode==='solo'){G.i++;saveRun();G.i--}
 revealRest(()=>G.mode==='day'?dayEnd():ctl())}
function nextQ(){SND.click();G.i++;if(G.i<G.refs.length)return startQ();G.mode==='solo'?soloFinal():multiEnd()}

/* ---------- finale éclair ---------- */
function soloFinal(){const s=50+(G.extra||0);modal(`<div class="bige">⚡</div><h3>${T.fin}</h3><p>${fmt(T.finD,{s})}</p><p style="color:#fff;font-size:20px">${G.score} / ${G.goal[0]} ⭐</p><button class="btn gold" id="fg">${T.start}</button>`);show('final');$('#fb').innerHTML='';$('#fh').innerHTML='';on('fg',()=>{closeM();rapid({qs:G.fin.map(r=>parse(raw(r))),s,title:T.fin,done:(F0)=>reveal(F0.qs,[F0.res],t=>{G.score+=t;soloEnd()})})})}
function rapid(o){F=Object.assign(o,{res:o.qs.map(()=>null),todo:o.qs.map((_,i)=>i),end:Date.now()+o.s*1000,sec:o.s});show('final');$('#fh').innerHTML=`<small>${esc(o.title)}</small><b id="fc"></b>`;
 $('#fb').innerHTML=`<div class="tm"><i id="ft"></i></div><div class="sec" id="fs">${o.s}</div><div class="qb" id="fq"></div><div class="msg" id="fm"></div><div id="fa"></div>`;ask();
 if(F.who){$('#fa').hidden=true;$('#fa').insertAdjacentHTML('beforebegin',`<div class="pwait" id="fw0">📱<p>${esc(o.title)}</p><button class="chip" id="fh0" style="margin:auto">⌨️ ${T.tel.here}</button></div>`);on('fh0',()=>{$('#fa').hidden=false;$('#fw0').remove();const i=$('#fi');if(i)i.focus()})}
 F.iv=setInterval(()=>{const l=Math.max(0,F.end-Date.now()),s=Math.ceil(l/1000);$('#ft').style.width=l/F.s/10+'%';if(s!==F.sec){F.sec=s;$('#fs').textContent=s;if(s<=10)SND.tick()}if(!l){SND.bad();stop()}},100)}
function stop(){clearInterval(F.iv);const f=F;F=null;push();$('#fb').innerHTML=`<div class="msg big">${f.todo.length?T.time:''}</div>`;later(()=>f.done(f),600)}
function ask(){if(!F.todo.length)return stop();const k=F.todo[0],q=F.qs[k];$('#fc').textContent=(F.qs.length-F.todo.length+1)+' / '+F.qs.length;$('#fq').textContent=q.q;
 const skip=()=>{F.todo.push(F.todo.shift());SND.click();ask()},put=(i,txt)=>{if(F.taken&&i>=0&&F.taken[k]&&F.taken[k].i===i){SND.bad();$('#fm').textContent=T.said;return}F.res[k]={i,txt};F.todo.shift();SND.click();$('#fm').textContent='';ask()};F.put=put;F.skip=skip;push();
 if(F.voice){$('#fa').innerHTML=`<div class="opts">${q.a.map((a,i)=>[a.d,i]).sort((x,y)=>x[0].localeCompare(y[0])).map(([d,i])=>`<button data-i="${i}">${esc(d)}</button>`).join('')}</div><div class="row2"><button class="btn pink" id="fw">✗ ${T.wrong}</button><button class="btn ghost" id="fk">${T.skip}</button></div>`;$('#fa .opts').onclick=e=>{const b=e.target.closest('[data-i]');if(b)put(+b.dataset.i,q.a[b.dataset.i].d)};on('fw',()=>put(-1,'✗'))}
 else{if(!$('#fi')){$('#fa').innerHTML=`<form class="ask" id="ff"><input type="text" id="fi" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="60" dir="auto" placeholder="${T.ph}" aria-label="${T.ph}"><button class="btn gold">${T.ok}</button></form><button class="btn ghost" id="fk">${T.skip}</button>`}
  const f=$('#fi');$('#ff').onsubmit=e=>{e.preventDefault();const v=f.value.trim();f.value='';f.focus({preventScroll:true});const i=match(q,v);if(i>-2)put(i,v)};f.focus({preventScroll:true})}
 on('fk',skip)}
function reveal(qs,all,done){let tot=0,n=0;$('#fh').innerHTML=`<small>${T.total}</small><b id="fc">0</b>`;$('#fb').innerHTML='<div class="fl" id="fl"></div><div id="fn"></div>';const L=$('#fl');
 const steps=[];all.forEach((r,pl)=>qs.forEach((q,k)=>steps.push([q,r[k],pl])));
 const st=()=>{if(n>=steps.length){$('#fn').innerHTML=`<button class="btn gold" id="fz">${T.next}</button>`;on('fz',()=>{SND.click();done(tot)});push();$('#fn').scrollIntoView({block:'end'});return}
  const[q,r,pl]=steps[n++],p=r&&r.i>=0?q.a[r.i].p:0;tot+=p;L.insertAdjacentHTML('beforeend',`<div class="fr"><small>${all.length>1?fmt(T.finP,{n:pl+1}).split(/[,،]/)[0]+' · ':''}${esc(q.q)}</small><div><span dir="auto">${esc(r&&r.txt||T.nothing)}</span><b>+${p}</b></div>${r&&r.i===0?`<small>🎯 ${T.top}</small>`:`<small>${fmt(T.best,{a:esc(q.a[0].d)})}</small>`}</div>`);$('#fc').textContent=tot;p?(r.i?SND.ding():SND.top()):SND.bad();L.lastElementChild.scrollIntoView({block:'nearest'});later(st,850)};later(st,300)}
function soloEnd(){store.set('sp_run',null);const lv=G.lv,sc=G.score,s=sc>=G.goal[2]?3:sc>=G.goal[1]?2:sc>=G.goal[0]?1:0,g=fmt(T.goalS,{a:G.goal[0],b:G.goal[1],c:G.goal[2]});prog.best[lv]=Math.max(prog.best[lv]||0,sc);
 if(!s){prog.coins+=20;saveP();SND.lose();modal(`<div class="bige sad">${face(clan().at(-1))}</div><h3>${T.lose}</h3><p style="color:#fff;font-size:22px">${sc} ${T.pts}</p><p>${fmt(T.loseD,{n:G.goal[0]})}</p><p>🪙 +20</p><button class="btn gold" id="e1">${T.retry}</button><button class="btn ghost" id="e2">${T.home}</button>`);on('e1',()=>{closeM();newSolo(lv)});on('e2',goHome);return}
 const first=!prog.stars[lv],nb=lv+1<NL&&first;prog.stars[lv]=Math.max(prog.stars[lv]||0,s);const c=Math.floor(sc/10)+s*30;prog.coins+=c;saveP();tro('first');if(s===3)tro('three');const n=clan().length;if(n>=7)tro('five');if(n>=12)tro('all');
 modal(`<div class="bige ${first?'happy':''}">${first&&CH[lv+2]?face(lv+2):BOARDS[lv].e}</div><h3>${T.win}</h3>${first&&CH[lv+2]?`<p style="color:var(--gold);font-size:18px">${fmt(T.joins,{n:T.names[lv+2]})}</p>`:''}<div class="stars">${[1,2,3].map(i=>`<span>${i<=s?'⭐':'☆'}</span>`).join('')}</div><p style="color:#fff;font-size:24px">${sc} ${T.pts}</p><p>${g}</p><p>🪙 +${c}</p><button class="btn pink" id="e0">🎁 ${T.chest}</button><button class="btn gold" id="e1" hidden>${nb?`${T.goNext} ${BOARDS[lv+1].e}`:T.home}</button><button class="btn ghost" id="e2">${T.home}</button>`);
 $('#e2').hidden=!nb;SND.fan();boom(240);$$('.stars span').forEach((e,i)=>setTimeout(()=>e.classList.add('on'),300+i*300));
 on('e0',function(){const r=Math.random();let t;if(r<.4){const k=100+rnd(5)*50;prog.coins+=k;t='🪙 +'+k}else{const k=pick(['hint','rub','joker']);prog.inv[k]=(prog.inv[k]||0)+1;t=T.pw[k]+' +1'}saveP();SND.win();boom(110);$('#e0').outerHTML=`<p style="color:var(--gold);font-size:24px">✨ ${t}</p>`;$('#e1').hidden=false});
 on('e1',()=>{if(nb){closeM();tok++;home();show('home');intro(lv+1)}else goHome()});on('e2',goHome)}

/* ---------- en équipes ---------- */
const md=()=>conf.mode==='tel'&&LINK?'tel':conf.voice?'vo':'kb';
function setup(){[0,1].forEach(i=>{$('#l'+i).textContent=fmt(T.team,{n:i+1});const e=$('#t'+i);e.value=conf.n[i];e.placeholder=T.tdef[i]});
 $('#smode').innerHTML=[['kb',T.kb,T.kbD],['vo',T.vo,T.voD],...(LINK?[['tel','📱 '+T.tel.m,T.tel.md]]:[])].map(x=>`<button data-v="${x[0]}" class="${md()===x[0]?'on':''}">${x[1]}<small>${x[2]}</small></button>`).join('');
 $$('#srnd button').forEach(b=>b.classList.toggle('on',+b.dataset.v===conf.rounds));
 $('#sth').innerHTML=[['mix','🎲 '+T.mix],['own','✍️ '+T.mine],...T.themes.map((t,i)=>[i,BOARDS[i].e+' '+t])].map(x=>`<button data-v="${x[0]}" class="${String(conf.th)===String(x[0])?'on':''}">${x[1]}</button>`).join('')}
const sc=()=>{store.set('sp_conf',conf);setup()};
const segOn=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('[data-v]');if(b){SND.click();f(b.dataset.v);sc()}};
segOn('#smode',v=>{conf.mode=v;conf.voice=v==='vo'});segOn('#srnd',v=>conf.rounds=+v);segOn('#sth',v=>conf.th=isNaN(v)?v:+v);
[0,1].forEach(i=>$('#t'+i).oninput=e=>{conf.n[i]=e.target.value;store.set('sp_conf',conf)});
$$('.pav').forEach(e=>e.innerHTML=PS.btn(e.dataset.i==='me'?'me':+e.dataset.i));
on('bmulti',()=>{SND.click();setup();show('setup')});
on('mgo',()=>{if(conf.th==='own'&&own.length<3)return toast(fmt(T.ownNeed,{n:3}),3000);SND.click();md()==='tel'?openTV():startTeams()});
function startTeams(){let n=conf.rounds,refs=draw(conf.th,n);if(refs.length<n){if(conf.th==='own'){if(refs.length<3)return toast(fmt(T.ownNeed,{n:3}),3000);n=refs.length}else n=refs.length}
 tok++;G={mode:'multi',lang:LANG,lv:typeof conf.th==='number'?conf.th:rnd(NL),refs,i:0,rounds:n,voice:conf.voice,lead:0,teams:[0,1].map(i=>({n:PS.tag(i,conf.n[i].trim()||T.tdef[i]),s:0}))};theme(G.lv);G.tel=!!REM;if(REM)REM.on=true;startQ()}
const nm=i=>G.teams[i].n;
function buzz(t,p){if(!G||G.ph!=='buzz')return;SND.buzz(t);if(p){G.who=p.id;toast('📱 '+esc(p.n)+' !')}G.cur=t;G.ph='duel';render();turn();ctl()}
addEventListener('keydown',e=>{if(G&&G.ph==='buzz'&&!e.repeat){const k=e.key.toLowerCase();if(k==='a'||k==='q')buzz(0);if(k==='l'||k==='p')buzz(1);if('aqlp'.includes(k))e.preventDefault()}});
function turn(){say(fmt({duel:T.turnD,choose:T.choose,play:T.turnP,steal:T.steal}[G.ph],{n:nm(G.cur)})+(G.ph==='choose'?' '+T.chooseD:''),true)}
function take(t){G.who=null;G.cur=G.ctl=t;G.ph=left().length?'choose':'play';if(!left().length)return endR(t);render();turn();ctl()}
function after(i){
 if(G.ph==='duel'){if(i===0)return take(G.cur);const second=G.tries%2;G.tries++;
  if(second){if(i>0&&(!G.best||i<G.best.i))return take(G.cur);if(G.best)return take(G.best.t);if(G.tries>=4)return take(1-G.cur)}else if(i>0)G.best={t:G.cur,i};
  G.cur=1-G.cur;G.who=null;render();turn();ctl();return}
 if(G.ph==='play'){if(!left().length)return endR(G.ctl);if(i<0&&G.x>=3){G.ph='steal';G.cur=1-G.ctl;SND.fan()}render();turn();ctl();return}
 if(G.ph==='steal')endR(i>=0?G.cur:G.ctl,i>=0)}
function endR(w,stolen){PS.pop(nm(w),1);const p=G.pot*G.mult;G.over=true;G.cur=w;G.lead=w;G.teams[w].s+=p;render();$('#ctl').innerHTML='';say(fmt(stolen?T.stolen:T.wins,{n:nm(w),p}),true);SND.win();boom(140,w?.75:.25);G.i++;saveRun();G.i--;revealRest(ctl)}
function podium(){const o=[0,1].sort((a,b)=>G.teams[b].s-G.teams[a].s);return`<div style="display:grid;gap:7px;margin:10px 0">${o.map((t,i)=>`<div class="it" style="margin:0;${i?'':'background:linear-gradient(#ffe27a,#ffb703);color:#3a1a00'}"><span class="e">${i?'🥈':'🥇'}</span><div><b>${esc(nm(t))}</b></div><b>${G.teams[t].s}</b></div>`).join('')}</div>`}
function multiEnd(){const[a,b]=G.teams,w=a.s===b.s?G.lead:a.s>b.s?0:1,TG=150;G.w=w;tro('fam');SND.fan();boom(220);show('final');$('#fb').innerHTML='';$('#fh').innerHTML=`<small>${T.fin}</small><b data-win>${esc(nm(w))}</b>`;
 modal(`<div class="bige">🏆</div><h3>${fmt(T.gwin,{n:esc(nm(w))})}</h3>${podium()}<p>${fmt(T.target,{n:TG})}</p><button class="btn gold" id="e1">⚡ ${T.fin}</button><button class="btn ghost" id="e2">${T.home}</button>`);
 on('e2',()=>{store.set('sp_run',null);goHome()});on('e1',()=>{const qs=draw('mix',5,G.refs).map(r=>parse(raw(r)));
  const go=(j,prev)=>{const s=j?45:35,pp=G.tel&&REM?finP(w,j):null;if(REM)REM.fin=pp&&pp.id;modal(`<div class="bige">${face(j?3:2)}</div><h3>${pp?'📱 '+esc(pp.n):fmt(T.finP,{n:j+1})}</h3><p>${j?T.finP2:T.finP1}</p><p>${fmt(T.finD,{s})}</p><button class="btn gold" id="fg">${T.start}</button>`);on('fg',()=>{closeM();rapid({qs,s,voice:G.voice,taken:prev,who:pp&&pp.id,title:(pp?pp.n:nm(w))+' · '+(j+1)+'/2',done:f=>{if(REM&&j)REM.fin=null;return j?reveal(qs,[prev,f.res],t=>{store.set('sp_run',null);const ok=t>=TG;if(ok){tro('jack');SND.fan();boom(300)}else SND.lose();modal(`<div class="bige">${ok?'💎':'🎈'}</div><h3>${ok?T.jackpot:T.noJack}</h3><p style="color:#fff;font-size:26px">${t} / ${TG}</p>${podium()}<button class="btn gold" id="e1">${T.again}</button><button class="btn ghost" id="e2">${T.home}</button>`);on('e1',()=>{if(REM)return toLobby();goHome();setup();show('setup')});on('e2',goHome)}):go(1,f.res)}})})};go(0,null)})}

/* ---------- question du jour ---------- */
on('bday',()=>{SND.click();const d=today();if(prog.day.n===d&&prog.day.m)return dayCard();const fl=QS[LANG].flatMap((t,x)=>t.map((_,i)=>[x,i])),r=fl[(((d*37+11)%fl.length)+fl.length)%fl.length];tok++;G={mode:'day',lv:r[0],refs:[r],i:0,score:0,extra:0,day:d};theme(r[0]);startQ()});
function dayEnd(){const d=G.day;prog.day={n:d,streak:prog.day.n===d-1&&prog.day.m?prog.day.streak+1:1,p:G.pot,t:G.q.a.reduce((a,b)=>a+b.p,0),m:G.hist};prog.coins+=30+G.q.a.filter(a=>a.f).length*5;saveP();if(prog.day.streak>=3)tro('day');$('#ctl').innerHTML=`<button class="btn gold" id="cn">${T.next}</button>`;on('cn',dayCard)}
function dayCard(){const y=prog.day,url=/github\.io$/.test(location.hostname)?'\n'+location.href.split(/[?#]/)[0]:'',tx=`Smala Party · ${fmt(T.dayN,{n:y.n})}\n${y.m} ${y.p}/${y.t}\n🔥 ${y.streak}${url}`;
 modal(`<div class="bige">📅</div><h3>${fmt(T.dayN,{n:y.n})}</h3><p style="font-size:24px;letter-spacing:2px">${y.m}</p><p style="color:#fff;font-size:22px">${fmt(T.dayR,{p:y.p,t:y.t})}</p><p>🔥 ${fmt(T.streak,{n:y.streak})}</p><p>${T.dayDone}</p><button class="btn pink" id="e1">${T.copy}</button><button class="btn gold" id="e2">${T.home}</button>`);
 on('e1',()=>{const ok=()=>toast(T.copied);const alt=()=>{const a=document.createElement('textarea');a.value=tx;a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();r?ok():toast(esc(tx).replace(/\n/g,'<br>'),6000)};try{navigator.clipboard.writeText(tx).then(ok,alt)}catch(e){alt()}});on('e2',goHome)}

/* ---------- nos questions ---------- */
function ownR(){$('#oq').placeholder=T.ownQp;$('#oa').placeholder=T.ownAp;$('#olist').innerHTML=own.length?own.map((s,i)=>{const q=parse(s);return`<div class="it" style="background:var(--card)"><div><b dir="auto">${esc(q.q)}</b><small dir="auto">${q.a.map(a=>esc(a.d)).join(' · ')}</small></div><button data-x="${i}" aria-label="${T.del}">✕</button></div>`}).join(''):`<p style="text-align:center;font-weight:700">${T.ownNone}</p>`}
on('bown',()=>{SND.click();ownR();show('own')});
on('oadd',()=>{const c=s=>s.replace(/\|/g,' ').trim(),q=c($('#oq').value),a=$('#oa').value.split('\n').map(c).filter(x=>norm(x)).slice(0,8);if(!q||a.length<3){SND.bad();toast(T.ownErr,3000);return}own.push([q,...a].join('|'));store.set('sp_own',own);$('#oq').value='';$('#oa').value='';SND.win();ownR()});
$('#olist').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;own.splice(+b.dataset.x,1);store.set('sp_own',own);const r=store.get('sp_run',null);if(r&&r.refs.some(x=>x[0]==='c'))store.set('sp_run',null);SND.click();ownR()};

/* ---------- smala, boutique, trophées, règles ---------- */
const okB=()=>`<button class="btn gold" id="mx">${T.ok}</button>`,okO=()=>on('mx',()=>{closeM();home()});
on('bsma',()=>{SND.click();const c=clan();modal(`<h3>${T.smala}</h3><p>${fmt(T.youHave,{n:c.length})}</p><div class="gal happy">${CH.map((_,i)=>{const h=c.includes(i);return`<div class="${h?'':'off'}">${face(i,i%3)}${h?T.names[i]:'🔒 '+fmt(T.lvl,{n:i-1})}</div>`}).join('')}</div>${okB()}`);okO()});
const SHOP=[['hint','🔍',80],['rub','🧽',120],['joker','🃏',180]];
function shop(){modal(`<h3>${T.shop}</h3><p>🪙 ${prog.coins}</p>${SHOP.map(([k,e,c])=>`<div class="it"><span class="e">${e}</span><div><b>${T.pw[k]} ×${prog.inv[k]||0}</b><small>${T.pwd[k]}</small></div><button data-b="${k}" ${prog.coins<c?'disabled':''}>🪙 ${c}</button></div>`).join('')}<p>${T.shopNote}</p>${okB()}`);okO();$$('[data-b]').forEach(b=>b.onclick=()=>{const s=SHOP.find(x=>x[0]===b.dataset.b);prog.coins-=s[2];prog.inv[s[0]]=(prog.inv[s[0]]||0)+1;saveP();SND.coin();shop()})}
on('bshop',()=>{SND.click();shop()});
const TRE={first:'🥇',three:'⭐',full:'✅',top:'🧠',five:'🍽️',all:'👑',fam:'🎉',jack:'💎',day:'🔥'};
on('btro',()=>{SND.click();modal(`<h3>${T.trophies}</h3><div class="gal">${Object.keys(TRE).map(k=>`<div class="${prog.tro[k]?'':'off'}"><span>${TRE[k]}</span>${T.tro[k][0]}<br><small style="font-weight:700;font-size:13px">${T.tro[k][1]}</small></div>`).join('')}</div>${okB()}`);okO()});
on('bhow',()=>{SND.click();modal(`<h3>${T.how}</h3><ol class="rules">${T.rules.map(r=>`<li>${r}</li>`).join('')}</ol><div class="card" style="text-align:start">${SPK.map(k=>SP[k]+' '+T.sp[k]).join('<br>')}</div><p>${T.note}</p>${okB()}`);okO()});

/* ================= TÉLÉ + TÉLÉPHONES EN BUZZERS (PeerJS, comme Roue Fiesta) ================= */
const URLP=new URLSearchParams(location.search),LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),LINK=LOCAL||/\.github\.io$/.test(location.hostname);
const PO=LOCAL&&URLP.get('ph')?{host:'localhost',port:+URLP.get('ph'),path:'/',secure:false,debug:0}:{debug:0};
const LIB={peer:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',qr:'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'},lj={};
const load=u=>lj[u]||(lj[u]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete lj[u];s.remove();ko()};document.head.appendChild(s)}));
const myId=(()=>{let v=store.get('sp_cid',null);if(!v){v=Math.random().toString(36).slice(2,12);store.set('sp_cid',v)}return v})();
let wl=null;async function wake(){try{if('wakeLock'in navigator&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(REM||CL)){wake();if(CL&&!(CL.conn&&CL.conn.open))retry()}});
const TC=['linear-gradient(#ff5566,#b80d2b)','linear-gradient(#3f8cff,#1546b8)'],TBG=['linear-gradient(160deg,#d3243f,#6b0f3a)','linear-gradient(160deg,#1f63d6,#2a1370)'];
$('#telrow').hidden=!LINK;

/* ---------- l'écran de télé (hôte) ---------- */
const tname=i=>PS.tag(i,conf.n[i].trim()||T.tdef[i]),team=i=>REM.ps.filter(p=>p.team===i),send=(p,o)=>{try{if(p.c&&p.c.open)p.c.send(o)}catch(e){}};
const online=p=>!!(p.c&&p.c.open);
function openTV(){tone(1,.01,'sine',.0001);wake();show('tv');
 if(REM){lobby();return}
 REM={code:store.get('sp_code',null)||newCode(),ps:[],on:false};$('#tvst').textContent=T.tel.load;$('#tvqr').innerHTML='';lobby();const R=REM;
 Promise.all([load(LIB.peer),load(LIB.qr)]).then(()=>{if(REM===R)host()},()=>{if(REM===R)$('#tvst').textContent=T.tel.err})}
const newCode=()=>Array.from({length:4},()=>pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('');
function host(){const R=REM,p=R.peer=new Peer('smalaparty-'+R.code,PO);
 p.on('open',()=>{if(REM!==R)return;store.set('sp_code',R.code);R.ready=true;$('#tvst').textContent='';qr();lobby()});
 p.on('error',e=>{if(REM!==R)return;if(e.type==='unavailable-id'){p.destroy();R.code=newCode();host()}else if(['network','server-error','socket-error','browser-incompatible'].includes(e.type)&&!R.ready)$('#tvst').textContent=T.tel.err});
 p.on('disconnected',()=>setTimeout(()=>{try{if(REM===R&&!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},1500));
 p.on('connection',c=>{c.on('data',d=>{if(REM===R)hostGot(c,d)});c.on('close',()=>{const q=R.ps.find(x=>x.c===c);if(q){q.c=null;if(REM===R){lobby();push()}}})})}
function qr(){const u=location.origin+location.pathname+'?join='+REM.code+(LOCAL&&PO.port?'&ph='+PO.port:'');try{const q=qrcode(0,'M');q.addData(u);q.make();$('#tvqr').innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){}$('#tvcode').textContent=REM.code;$('#tvurl').textContent=u.replace(/^https?:\/\//,'')}
function lobby(){if(!REM)return;$('#tvteams').innerHTML=[0,1].map(i=>`<div class="tt" style="background:${TBG[i]}"><b>${i?'🔵':'🔴'} ${esc(tname(i))}</b>${team(i).map(p=>`<span>${online(p)?'📱':'📴'} ${esc(p.n)}</span>`).join('')||'<span>…</span>'}</div>`).join('');const ok=[0,1].every(i=>team(i).some(online)),b=$('#tvgo');b.disabled=!ok;b.textContent=ok?T.start:T.tel.need}
function hostGot(c,d){if(!d||typeof d!=='object')return;const str=(v,n)=>String(v==null?'':v).slice(0,n);
 if(d.t==='hello'){const id=str(d.id,20),n=(PS.ok(d.a)?d.a+' ':'')+(str(d.name,14).trim()||'?');if(!id)return;let p=REM.ps.find(x=>x.id===id);if(!p){if(REM.ps.length>=16){try{c.send({t:'full'})}catch(e){}return}p={id,team:-1};REM.ps.push(p);SND.coin();toast('📱 '+esc(n))}p.n=n;p.c=c;lobby();push();return}
 const p=REM.ps.find(x=>x.c===c);if(!p)return;
 if(d.t==='team'){if((d.v===0||d.v===1)&&(!REM.on||p.team<0)){p.team=d.v;SND.buzz(d.v);lobby();push()}return}
 if(p.team<0)return;
 if(d.t==='next'){const b=nextBtn();if(b&&nid(b)===d.k&&mayNext(p))b.click();return}
 if(F){if(finWho()!==p||d.k!==F.todo[0]||!F.put)return;if(d.t==='ans'){const v=str(d.v,60).trim(),i=match(F.qs[d.k],v);if(i>-2)F.put(i,v)}if(d.t==='skip')F.skip();push();return}
 if(!G||!G.tel||G.over||G.lock||$('#modal.on'))return;
 if(d.t==='buzz'&&G.ph==='buzz'){buzz(p.team,p);return}
 if(p.team!==G.cur||(G.who&&G.who!==p.id&&online(REM.ps.find(x=>x.id===G.who)||{})))return;
 if(d.t==='choose'&&G.ph==='choose'){const b=$(d.v?'#c1':'#c2');if(b)b.click();return}
 if(!['duel','play','steal'].includes(G.ph)||d.k!==G.step)return;
 if(d.t==='ans'){const v=str(d.v,60).trim(),i=match(G.q,v);if(i>-2){G.said=p.n+' « '+v+' »';hit(i)}}
 if(d.t==='pass'){G.said=p.n;hit(-1)}}
/* le bouton « suite » visible à l'écran, que les téléphones peuvent aussi presser */
const nids=new WeakMap();let nidn=0;const nid=b=>{if(!nids.has(b))nids.set(b,++nidn);return nids.get(b)};
const nextBtn=()=>{const b=$('#modal.on')?$('#mbox .btn.gold'):$('#tv.on')?$('#tvgo'):$('#final.on')?$('#fz'):$('#cn');return b&&!b.disabled&&!b.hidden?b:null};
const mayNext=p=>$('#tv.on')?REM.ps.find(x=>x.team>=0&&online(x))===p:REM.fin&&$('#modal.on')?REM.fin===p.id:true;
const finWho=()=>REM&&F&&F.who?REM.ps.find(p=>p.id===F.who):null;
/* qui joue la finale : deux téléphones de l'équipe, ou deux fois le même */
const finP=(w,j)=>{const t=team(w).filter(online);return t.length?t[j%t.length]:null};
let pq=0;function push(){if(!REM||pq)return;pq=setTimeout(()=>{pq=0;if(!REM)return;
 const m=$('#modal.on'),b=nextBtn(),s={t:'s',on:REM.on,teams:[0,1].map(i=>({n:tname(i),s:REM.on&&G&&G.teams?G.teams[i].s:0})),ph:'wait',msg:'',q:''};
 if($('#tv.on'))s.ph='lobby';else if(m)s.msg=($('#mbox h3')||{}).textContent||'';
 else if(F){s.ph='fin';s.k=F.todo[0];s.q=F.qs[s.k]?F.qs[s.k].q:'';s.left=Math.max(0,F.end-Date.now());s.msg=$('#fm')?$('#fm').textContent:'';s.who=F.who}
 else if(G&&G.tel&&$('#game.on')){s.ph=G.over?'over':G.ph;s.cur=G.cur;s.q=G.q.q;s.msg=$('#msg').textContent;s.x=G.x;s.k=G.step;s.lock=G.lock;s.who=G.who&&online(REM.ps.find(x=>x.id===G.who)||{})?G.who:null}
 for(const p of REM.ps)send(p,{...s,me:p.id,team:p.team,nx:b&&p.team>=0&&mayNext(p)?{k:nid(b),l:b.textContent}:null})},30)}
function closeTV(){if(!REM)return;const R=REM;R.ps.forEach(p=>send(p,{t:'bye'}));REM=null;setTimeout(()=>{try{R.peer&&R.peer.destroy()}catch(e){}},300)}
function toLobby(){tok++;if(F)clearInterval(F.iv);F=null;G=null;REM.on=false;REM.fin=null;closeM();store.set('sp_run',null);show('tv');lobby();push()}
on('btv',()=>{SND.click();conf.mode='tel';conf.voice=false;sc();show('setup')});
on('tvx',()=>{SND.click();goHome();setup();show('setup')});
on('tvgo',()=>{if(REM&&!$('#tvgo').disabled)startTeams()});

/* ---------- le téléphone (buzzer) ---------- */
function openJoin(code,err){show('join');theme(5);$('#jc').value=code||'';$('#jn').value=store.get('sp_me','');$('#je').textContent=err||''}
on('bjoin',()=>{SND.click();openJoin('')});
$('#jf').onsubmit=e=>{e.preventDefault();const c=$('#jc').value.toUpperCase().replace(/[^A-Z0-9]/g,''),n=$('#jn').value.trim();if(c.length!==4){$('#je').textContent=T.tel.bad;return}if(!n){$('#je').textContent=T.tel.name;$('#jn').focus();return}store.set('sp_me',n);join(c,n)};
function join(code,name){leave();SND.click();wake();const C=CL={code,name,key:''};show('pad');$('#pb').innerHTML=`<div class="msg big">${T.tel.conn}</div>`;$('#ps').innerHTML='';note('');
 load(LIB.peer).then(()=>{if(CL!==C)return;const p=C.peer=new Peer(PO);p.on('open',link);
  p.on('error',e=>{if(CL!==C)return;if(e.type==='peer-unavailable'&&!C.ok){leave();openJoin(code,T.tel.nf)}else retry()});p.on('disconnected',()=>{if(CL===C)retry()})},()=>{if(CL===C){leave();openJoin(code,T.tel.err)}})}
function link(){const C=CL;if(!C||!C.peer||C.peer.destroyed||C.peer.disconnected||(C.conn&&C.conn.open))return;try{const c=C.conn=C.peer.connect('smalaparty-'+C.code,{reliable:true});c.on('open',()=>c.send({t:'hello',id:myId,name:C.name,a:PS.me()}));c.on('data',d=>{if(CL===C&&C.conn===c)got(d)});c.on('close',()=>{if(CL===C&&C.conn===c)retry()});c.on('error',()=>{if(CL===C&&C.conn===c)retry()})}catch(e){retry()}}
let rt=0;function retry(){if(!CL||rt)return;if(CL.ok)note(T.tel.lost);rt=setTimeout(()=>{rt=0;if(!CL||!CL.peer||CL.conn&&CL.conn.open&&!CL.peer.disconnected)return;if(CL.peer.disconnected&&!CL.peer.destroyed){try{CL.peer.reconnect()}catch(e){}retry()}else{link();setTimeout(()=>{if(CL&&!(CL.conn&&CL.conn.open))retry()},4000)}},1800)}
const note=t=>$('#pn').textContent=t;
function leave(){const C=CL;CL=null;if(C){clearInterval(C.iv);try{C.peer&&C.peer.destroy()}catch(e){}}}
const act=o=>{if(CL&&CL.conn&&CL.conn.open)CL.conn.send(o);else retry()};
const vib=a=>{try{navigator.vibrate&&navigator.vibrate(a)}catch(e){}};
on('pq',()=>{leave();goHome()});on('jx',goHome);
function got(d){if(!d||typeof d!=='object')return;if(d.t==='full'){leave();openJoin('',T.tel.full);return}if(d.t==='bye'){leave();goHome();toast('📺 '+T.tel.end,3000);return}if(d.t!=='s')return;
 CL.ok=true;note('');const t=d.team,mine=t===d.cur&&(!d.who||d.who===d.me),ts=d.teams||[],nm=i=>esc((ts[i]||{}).n);document.body.style.background=(t<0?'linear-gradient(160deg,#ff7a00,#c2185b)':TBG[t])+' fixed';
 $('#ps').innerHTML=t<0?`<small>${esc(CL.name)}</small>`:`<small>${esc(CL.name)} · ${nm(t)}</small>${d.on?`<b>${[0,1].map(i=>(i?'🔵 ':'🔴 ')+(+ts[i].s||0)).join(' · ')}</b>`:''}`;
 const key=[d.ph,t,d.cur,d.who,d.q,d.k,d.nx&&d.nx.k,d.on].join('|');const B=$('#pb');
 if(key!==CL.key){const old=CL.key;CL.key=key;clearInterval(CL.iv);const q=d.q?`<div class="qb">${esc(d.q)}</div>`:'',m='<div class="msg" id="pm"></div>',wait=x=>`<div class="pwait">${x}</div>`,form=(l,b)=>`<div class="pyou">${l}</div><form class="ask" id="pf"><input type="text" id="pi" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="60" dir="auto" placeholder="${T.ph}" aria-label="${T.ph}"><button class="btn gold">${T.ok}</button></form><button class="btn ghost" id="pp">${b}</button>`;
  let h='';
  if(t<0)h=`<h2>${T.tel.pick}</h2><div class="buz">${[0,1].map(i=>`<button data-j="${i}" style="background:${TC[i]}">${nm(i)}</button>`).join('')}</div>`;
  else if(d.ph==='lobby')h=wait('📺<p>'+T.tel.in+'</p>')+`<button class="btn ghost" data-j="${1-t}">${T.tel.chg}</button>`;
  else if(d.ph==='buzz')h=q+`<button class="bigbuzz" id="bz" style="background:${TC[t]}">${T.buzz}</button>`;
  else if(d.ph==='choose')h=q+m+(mine?`<div class="row2"><button class="btn gold" id="p1">${T.play}</button><button class="btn" id="p2">${T.giveUp}</button></div>`:wait('👀'));
  else if(['duel','play','steal'].includes(d.ph))h=q+m+(mine?form(T.tel.you,T.pass):wait('👀<p>'+T.tel.look+'</p>'));
  else if(d.ph==='fin')h=d.who===d.me?`<div class="sec" id="pt"></div>`+q+m+form(T.tel.you,T.skip):wait('⚡<p>'+T.tel.look+'</p>');
  else h=q+m+wait('📺');
  if(d.nx)h+=`<button class="btn gold" id="nx">${esc(d.nx.l)}</button>`;B.innerHTML=h;
  B.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{SND.click();act({t:'team',v:+b.dataset.j})});
  const z=$('#bz');if(z){z.onpointerdown=()=>{if(z.disabled)return;z.disabled=true;act({t:'buzz'});SND.buzz(t);vib(90);setTimeout(()=>z.disabled=false,1200)};if(!old.startsWith('buzz'))vib([60,50,60])}
  on('p1',()=>act({t:'choose',v:1}));on('p2',()=>act({t:'choose',v:0}));on('nx',()=>{SND.click();act({t:'next',k:d.nx.k})});
  on('pp',()=>{SND.click();act({t:d.ph==='fin'?'skip':'pass',k:d.k})});
  const f=$('#pf');if(f){const i=$('#pi');f.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!v||CL.lock)return;i.value='';act({t:'ans',v,k:d.k})};i.focus({preventScroll:true});if(d.ph!=='fin')vib(70)}
  if($('#pt')){CL.end=Date.now()+(+d.left||0);const tick=()=>{const e=$('#pt');if(e&&CL)e.textContent=Math.max(0,Math.ceil((CL.end-Date.now())/1000))};tick();CL.iv=setInterval(tick,200)}}
 CL.lock=!!d.lock;const pm=$('#pm');if(pm)pm.textContent=String(d.msg||'')+(d.x?'  '+'✗'.repeat(Math.min(3,+d.x||0)):'')}
if(LINK&&URLP.get('join')){const c=URLP.get('join').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4),n=store.get('sp_me','');later(()=>n&&store.get('sp_last','')===c?join(c,n):openJoin(c),0);store.set('sp_last',c)}

window.__sp={get REM(){return REM},match,parse,norm,get G(){return G},get F(){return F}};
setLang(LANG);
}
