{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmt=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let LANG='fr',T;try{LANG=localStorage.getItem('jeux_lang')||'fr'}catch(e){}if(!TX[LANG])LANG='fr';
const num=n=>Number(n).toLocaleString(LANG==='ar'?'ar-u-nu-latn':LANG);

/* ---------- réglages du jeu ---------- */
const LAD=[20,50,100,200,300,450,700,1000],GOAL=1000,NQ=5;
const LVQ=[[0,0,0,1],[0,1,1,2],[1,2,2,3],[3,4,4,5]];
/* repaires : fond haut, fond bas, lueur, niveaux des questions, adresse des robots */
const AR=[{c:['#1f6b78','#0b2a33','#ffb43c'],q:[0,0,1],s:.5,e:'🗝️'},{c:['#2f6fb0','#0d2747','#ff8a4c'],q:[0,1,1,2],s:.56,e:'⚓'},{c:['#a4471d','#33130a','#ffa02e'],q:[1,1,2,2],s:.62,e:'🔨'},{c:['#93203f','#2e0817','#ffd05a'],q:[1,2,2,3],s:.68,e:'🎭'},{c:['#3c8fb5','#0d2f47','#8ff0ff'],q:[2,3,3,4],s:.72,e:'🧊'},{c:['#8c1c13','#1c0705','#ff5a1f'],q:[3,4,4,5],s:.78,e:'🌋'}];
const DEF={won:[],gold:0,best:0,tro:{},flair:0,day:{n:0,streak:0,p:0}};
let prog=Object.assign({},DEF,store.get('cc_prog',{})),mute=store.get('cc_mute',false),seen=store.get('cc_seen',{});
let conf=Object.assign({me:'',ps:[{n:'',lv:2},{n:'',lv:2}],bots:1,ans:'qcm',pace:1,voice:false,mode:'fam'},store.get('cc_conf',{}));
const saveP=()=>store.set('cc_prog',prog),saveC=()=>store.set('cc_conf',conf);
const rankI=()=>[0,2000,6000,14000,30000,60000].filter(x=>prog.gold>=x).length-1;

/* ---------- sons ---------- */
let AC=null;
function tone(f,d=.12,t='square',v=.07,w=0,to){if(mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+w;o.type=t;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d+.02)}catch(e){}}
function noise(d=.3,v=.15,f=1800,w=0){if(mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*d,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;g.gain.value=v;s.connect(l).connect(g).connect(AC.destination);s.start(AC.currentTime+w)}catch(e){}}
const seq=(a,d,t,v,s)=>a.forEach((f,i)=>tone(f,d,t,v,i*s));
const SND={click:()=>tone(620,.05,'triangle',.06),ok:l=>seq([440*1.122**l,660*1.122**l],.16,'triangle',.12,.07),bad:()=>{noise(.25,.3,2600);tone(180,.45,'sawtooth',.12,0,60);noise(.5,.12,900,.1)},bank:()=>{seq([1050,1400,1750,2100],.12,'square',.045,.06);noise(.12,.1,5000)},tick:()=>tone(1500,.03,'square',.035),beat:()=>{tone(70,.16,'sine',.2,0,42)},end:()=>{tone(98,.9,'sawtooth',.1);tone(147,.9,'square',.05)},fall:()=>tone(900,.9,'triangle',.13,0,90),splash:()=>{noise(.7,.35,500);seq([300,420,260,380],.1,'sine',.09,.06)},drum:()=>{for(let i=0;i<22;i++)noise(.07,.05+i*.006,240,i*.075)},gong:()=>{tone(82,2.2,'sine',.24);tone(165,1.8,'triangle',.07);noise(.5,.1,700)},snap:()=>{noise(.18,.4,3200);tone(1500,.1,'square',.09,0,240);tone(90,.3,'sine',.2)},fan:()=>{seq([392,392,392,523,659,523,659,784],.3,'sawtooth',.06,.13);seq([196,196,196,262,330,262,330,392],.3,'triangle',.09,.13);seq([1047,1319,1568,2093],.5,'triangle',.07,.26)},open:()=>{tone(55,1.6,'sawtooth',.09,0,110);noise(1.2,.14,300)},vote:()=>tone(240,.12,'triangle',.12)};
const HK={snap:()=>SND.snap(),fall:()=>SND.fall(),splash:()=>SND.splash(),open:()=>{SND.open();setTimeout(SND.fan,700)}};
function speak(t){if(!conf.voice||mute||!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang={fr:'fr-FR',en:'en-GB',de:'de-DE',ar:'ar-SA'}[LANG];u.rate=1.12;speechSynthesis.speak(u)}catch(e){}}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
const vib=a=>{try{navigator.vibrate&&navigator.vibrate(a)}catch(e){}};

/* ---------- questions ---------- */
function make(l,i,r){const p=QB[LANG][l][i].split('|'),o=shuffle([0,1,2,3],r);return{l,q:p[0],o:o.map(k=>p[k+1]),good:o.indexOf(0)}}
function drawQ(l){const k=LANG+l,B=QB[LANG][l];let s=(seen[k]||[]).filter(i=>i<B.length);if(s.length>=B.length-1)s=s.slice(-Math.floor(B.length/4));let i;const z=new Set(s);do i=rnd(B.length);while(z.has(i));s.push(i);seen[k]=s;store.set('cc_seen',seen);return make(l,i)}
const rngOf=p=>G.mode==='solo'?AR[G.ar].q:LVQ[p.lv];
function qFor(p,f){const a=rngOf(p);return drawQ(a[Math.min(a.length-1,Math.floor((Math.random()*.65+f*.5)*a.length))])}

/* ---------- navigation ---------- */
let G=null,tok=0,REM=null,CL=null;
const later=(f,ms)=>{const k=tok;setTimeout(()=>{if(k===tok)f()},ms)};
function show(id){$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));document.body.classList.toggle('playing',id==='game'||id==='final');scrollTo(0,0);push()}
function modal(h){$('#mbox').innerHTML=h;$('#modal').classList.add('on');$('#mbox').scrollTop=0;push()}
const closeM=()=>{$('#modal').classList.remove('on');push()};
const on=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f};
function toast(h,ms=2000){$$('.toast').forEach(e=>e.remove());const d=document.createElement('div');d.className='toast';d.innerHTML=h;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}
function theme(i){const c=AR[i].c,s=document.documentElement.style;s.setProperty('--b1',c[0]);s.setProperty('--b2',c[1]);s.setProperty('--gl',c[2]);$('meta[name=theme-color]').content=c[1]}
function goHome(){tok++;hush();SC.stop();closeTV();leave();G=null;closeM();home();show('home')}
const quitAsk=()=>{SND.click();if(!G)return goHome();const h=G.hold;G.hold=true;modal(`<h3>${T.quit}</h3><button class="btn" id="q1">${T.stay}</button><button class="btn dark" id="q2">${T.leave}</button>`);on('q1',()=>{if(G)G.hold=h;closeM()});on('q2',()=>REM?toLobby():goHome())};
$$('.quit').forEach(b=>b.onclick=quitAsk);$('#host').innerHTML=HOST;$$('[data-home]').forEach(b=>b.onclick=()=>{SND.click();goHome()});
function setLang(l){LANG=l;T=TX[l];try{localStorage.setItem('jeux_lang',l)}catch(e){}document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';$$('[data-t]').forEach(e=>e.textContent=T[e.dataset.t]);$$('[data-tt]').forEach(e=>e.textContent=T.tel[e.dataset.tt]);$('#lg').innerHTML=[['fr','FR'],['en','EN'],['de','DE'],['ar','ع']].map(x=>`<button data-l="${x[0]}" lang="${x[0]}" class="${x[0]===l?'on':''}">${x[1]}</button>`).join('');$('#me').placeholder=T.tel.name;home()}
$('#lg').onclick=e=>{const b=e.target.closest('[data-l]');if(b){SND.click();setLang(b.dataset.l)}};
const icoS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>',muteI=()=>$('#mute').innerHTML=icoS+(mute?'<path d="M17 9l5 6M22 9l-5 6"':'<path d="M16.500 8.500q3 3.500 0 7M19 6q5 6 0 12"')+' fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
on('mute',()=>{mute=!mute;store.set('cc_mute',mute);muteI();hush();SND.click()});muteI();
const today=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,26))/864e5)};
const open=i=>i===0||!!prog.won[i-1];
function home(){const u=Math.min(5,AR.findIndex((_,i)=>!prog.won[i])<0?5:AR.findIndex((_,i)=>!prog.won[i]));theme(u);$('#hostH').innerHTML=HOST;$('#hsay').textContent=pick(T.hi);const r=rankI();
 $('#hr').innerHTML=`<b>${T.rank[r]}</b><span>${num(prog.gold)} ${T.pcs}</span>`;$('#hd').textContent=today()-prog.day.n<=1&&prog.day.streak?fmt(T.streak,{n:prog.day.streak}):T.daily;$('#cnt').textContent=fmt(T.cnt,{n:num(QB[LANG].reduce((a,b)=>a+b.length,0))});
 $('#bsolo2').textContent=T.arn[u]+' · '+T.arl[u];$('#me').value=conf.me;$('#meb').innerHTML=PS.btn(0);
 $('#map').innerHTML=AR.map((a,i)=>`<button class="lv${open(i)?'':' lock'}${i===u&&!prog.won[i]?' next':''}" data-lv="${i}" style="--x:${a.c[0]};--y:${a.c[1]}"><span class="e">${a.e}</span><span><b>${T.arn[i]}</b><small>${T.arl[i]}</small></span><i>${prog.won[i]?'★':open(i)?'':'🔒'}</i></button>`).join('')}
$('#map').onclick=e=>{const b=e.target.closest('[data-lv]');if(!b)return;const i=+b.dataset.lv;SND.click();open(i)?newSolo(i):toast(T.locked)};
$('#me').oninput=e=>{conf.me=e.target.value;saveC()};
function tro(k){if(prog.tro[k])return;prog.tro[k]=1;saveP();setTimeout(()=>toast('🏆 '+T.troL[k][0],2600),900)}

/* ---------- les concurrents ---------- */
const alive=()=>G.ps.filter(p=>!p.out),hum=p=>p&&p.hum,me=()=>G.mode==='solo'?G.ps[0]:null;
const av=(p,m=0)=>p.hum?`<span class="pa">${PS.draw(p.av,m)}</span>`:`<span class="pa fc ${m===1?'happy':m>=2?'sad':''}">${face(p.ch)}</span>`;
const human=(n,a,lv,x)=>({hum:true,n,av:a,lv,out:false,r:0,w:0,g:0,tr:0,tw:0,tg:0,side:0,...x});
function robots(n,skill){return shuffle([...CH.keys()]).slice(0,n).map((c,i)=>({hum:false,n:CN[c],ch:c,lv:2,sk:Math.max(.3,Math.min(.92,skill+(i-(n-1)/2)*.07)),out:false,r:0,w:0,g:0,tr:0,tw:0,tg:0,side:0}))}
const score=p=>p.tr+p.tw?p.tr/(p.tr+p.tw)*10+p.tr*.4+p.tg/120:5,sorted=()=>alive().slice().sort((a,b)=>score(b)-score(a)||b.r-a.r);
function stage(){$('#stage').innerHTML=G.ps.map((p,i)=>`<div class="ct${p.out?' gone':''}" id="ct${i}"><i class="ch"></i><div class="who">${av(p)}</div><b>${esc(p.n)}</b></div>`).join('');$('#stage').style.setProperty('--n',G.ps.length)}
const ct=p=>$('#ct'+G.ps.indexOf(p));
function mood(p,m,ms=1300){const e=ct(p);if(!e)return;const w=e.querySelector('.who');w.innerHTML=av(p,m);if(m)setTimeout(()=>{if(w.isConnected&&!e.classList.contains('gone'))w.innerHTML=av(p)},ms)}
const cis=(k,m)=>{const e=$('#say');e.textContent=Array.isArray(k)?pick(k):k;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');$('#host').className=m||''};

/* ---------- la chaîne ---------- */
function chainUI(brk){const L=$('#chain');if(brk!=null){L.classList.remove('brk');void L.offsetWidth;L.classList.add('brk')}
 L.innerHTML=LAD.map((v,i)=>`<li class="${i<G.link?'on':''}${i===G.link-1?' tip':''}${brk!=null&&i<brk?' cut':''}"><span>${v}</span></li>`).join('');
 const full=G.mode==='day'?null:GOAL;$('#bk').innerHTML=`<small>${T.chest}</small><b>${num(G.bank)}</b>`;$('#bkf').style.width=(full?Math.min(100,G.bank/full*100):0)+'%';$('#tr').innerHTML=`<small>${T.tre}</small><b>${num(G.chest)}</b>`}
function clock(){const s=Math.max(0,Math.ceil(G.left/1000)),e=$('#clk');e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');e.classList.toggle('hot',s<=10&&G.ph==='run')}
let lastT=0;setInterval(()=>{const n=performance.now(),dt=Math.min(400,n-lastT);lastT=n;if(!G||G.hold||!G.run)return;const s=Math.ceil(G.left/1000);G.left-=dt;const z=Math.ceil(G.left/1000);
 if(G.ph==='run'){if(z!==s){clock();if(z<=10&&z>0)SND.tick();else if(z%2===0)SND.beat()}if(G.left<=0)endRound('time')}
 else{const b=$('#ftm');if(b)b.style.width=Math.max(0,G.left/G.max*100)+'%';if(z!==s&&z<=5&&z>0)SND.tick();if(G.left<=0){G.run=false;G.onT&&G.onT()}}},100);

/* ---------- lancer une partie ---------- */
function newGame(o){tok++;G=Object.assign({ro:0,chest:0,bank:0,link:0,left:0,k:0,back:false,shadow:0,f:null},o);theme(G.ar);show('game');stage();$('#rn').textContent='';chainUI();startRound()}
function newSolo(i){const p=human(conf.me.trim()||T.def,PS.av(0),2);newGame({mode:'solo',ar:i,ps:[p,...shuffle(robots(4,AR[i].s))],dur:[70,80,80,85,85,90][i],ans:'qcm'})}
on('bsolo',()=>{SND.click();newSolo(Math.max(0,prog.won.filter(Boolean).length>5?5:AR.findIndex((_,i)=>!prog.won[i])))});
const panel=h=>{$('#panel').innerHTML=h;push()};
function startRound(){tok++;const al=alive();G.ro++;G.gold=al.length===2;const best=G.ro>1?sorted()[0]:pick(al);al.forEach(p=>p.tr=p.tw=p.tg=0);G.ph='ready';G.run=false;G.hold=false;G.bank=0;G.link=0;G.good=null;G.turn=al.indexOf(best);G.dur2=Math.max(40,G.dur-(G.ro-1)*7);G.left=G.dur2*1000;G.p=null;
 $('#rn').textContent=G.gold?T.gold:fmt(T.round,{n:G.ro});chainUI();clock();$$('.ct').forEach(e=>e.classList.remove('cur'));if(G.ro===1)cis(T.hi);SND.gong();
 panel(`<div class="big"><h2>${G.gold?T.gold:fmt(T.round,{n:G.ro})}</h2><p>${G.dur2} s · ${T.goalUp.replace(/[!！]/,'').trim()} : ${num(GOAL)}</p></div><button class="btn next" id="go">${T.start}</button>`);on('go',()=>{SND.click();G.ph='run';G.run=true;ask()});focusB('go')}
const focusB=id=>{const b=$('#'+id);if(b)b.focus({preventScroll:true})};
const RL=()=>1-Math.max(0,alive().length-2)/Math.max(1,G.ps.length-1);

/* ---------- une question ---------- */
function ask(){const al=alive();G.turn%=al.length;const p=G.p=al[G.turn];G.k++;G.lock=false;G.good=null;G.idx=null;G.pk=null;G.shown=false;G.ps.forEach(x=>x.pk=null);G.q=G.mode==='day'?dayQ():qFor(p,RL());
 $$('.ct').forEach(e=>e.classList.remove('cur'));if(ct(p))ct(p).classList.add('cur');qUI();if(p.hum){if(G.mode==='solo'||G.mode==='day')vib(35);speak(G.q.q)}else bot(p)}
const dots=l=>`<span class="dots" aria-label="${l+1}/6">${'●'.repeat(l+1)}<i>${'●'.repeat(5-l)}</i></span>`;
function qUI(){const p=G.p,fl=G.mode==='solo'&&!p.hum,oral=G.ans==='oral',b=G.link>0&&!G.lock&&p.hum,g=G.good!=null;
 const opts=oral?(p.hum?(g?`<div class="ora">${esc(G.q.o[G.q.good])}</div>`:G.shown?`<div class="ora">${esc(G.q.o[G.q.good])}</div><div class="two"><button class="btn green" id="oy">✓ ${T.right}</button><button class="btn red" id="on">✗ ${T.wrong}</button></div>`:`<button class="btn" id="os">${T.see}</button>`):g?`<div class="ora">${esc(G.q.o[G.q.good])}</div>`:'<div class="ora wait">…</div>')
  :`<div class="op" id="op">${G.q.o.map((x,i)=>`<button data-i="${i}" class="${g?(i===G.q.good?'ok':i===G.idx?'ko':'dim'):''}${G.pk===i?' pk':''}" ${g||!(p.hum||fl)?'disabled':''}><i>${'ABCD'[i]}</i><span dir="auto">${esc(x)}</span></button>`).join('')}</div>`;
 panel(`<div class="tn ${p.hum?'mine':''}">${G.mode==='day'?'':fmt(p.hum?T.you:T.turn,{n:esc(p.n)})}${dots(G.q.l)}</div><div class="qb" dir="auto">${esc(G.q.q)}</div>${opts}${p.hum?`<button class="bank" id="bank" ${b?'':'disabled'}><span>${T.bank}</span><b>${G.link?'+'+num(LAD[G.link-1]):'0'}</b></button>`:fl?`<p class="fl">${T.flair}${G.shadow?' · +'+G.shadow*10:''}</p>`:''}`);
 on('bank',()=>bankIt());on('os',()=>{G.shown=true;qUI()});on('oy',()=>resolve(true));on('on',()=>resolve(false));
 const O=$('#op');if(O)O.onclick=e=>{const x=e.target.closest('[data-i]');if(!x||x.disabled||G.lock)return;const i=+x.dataset.i;if(p.hum)resolve(i===G.q.good,i);else if(G.pk==null){G.pk=i;SND.click();qUI()}}}
function bankIt(){if(!G||G.ph!=='run'||G.lock||!G.link)return;const v=LAD[G.link-1];G.bank+=v;G.p.g+=v;G.p.tg+=v;G.link=0;SND.bank();cis(T.qB,'joy');chainUI();const b=$('#bk');b.classList.remove('got');void b.offsetWidth;b.classList.add('got');if(G.mode!=='day'&&G.bank>=GOAL)return endRound('goal');if(G.p.hum)qUI()}
function bot(p){const s=G.mode==='solo'?1.75:1,nerve=[0,.06,.16,.34,.42,.6,.75,.85][G.link]||0;later(()=>{if(G.link&&(G.left<9000||Math.random()<nerve))bankIt();if(!G||G.ph!=='run')return;later(()=>{const c=p.sk-(G.mode==='solo'?0:(G.q.l-2)*.07),ok=Math.random()<c;let i=G.q.good;if(!ok)do i=rnd(4);while(i===G.q.good);resolve(ok,i)},(900+rnd(900))*s)},380*s)}
function resolve(ok,i){if(!G||G.lock||G.ph!=='run')return;const p=G.p;G.lock=true;G.idx=i==null?null:i;G.good=ok;hush();ok?(p.r++,p.tr++):(p.w++,p.tw++);
 if(G.mode==='solo'&&!p.hum&&G.pk===G.q.good){G.shadow++;prog.flair++;if(prog.flair>=100)tro('flair')}
 if(G.mode==='tel')G.ps.forEach(x=>{if(x!==p&&x.pk===G.q.good)x.side++});
 if(ok){G.link++;SND.ok(G.link);chainUI();mood(p,1);if(Math.random()<.4)cis(T.qR,'joy')}else{const b=G.link;G.link=0;SND.bad();vib([40,40,90]);chainUI(b);mood(p,2,1700);G.hold=true;cis(T.qW,'snip')}
 qUI();if(G.link===8){tro('chain');const v=LAD[7];G.bank+=v;p.g+=v;p.tg+=v;G.link=0;later(()=>G.mode==='day'?(chainUI(),SND.bank(),step()):endRound('chain'),900);return}
 later(step,ok?620:1550)}
function step(){G.hold=false;G.turn++;ask()}
function endRound(why){tok++;hush();G.run=false;G.hold=false;G.ph='end';G.good=null;const lost=G.link?LAD[G.link-1]:0,win=G.bank*(G.gold?2:1);SND.end();G.link=0;if(G.mode==='day')return dayEnd();G.chest+=win;$$('.ct').forEach(e=>e.classList.remove('cur'));chainUI();if(why!=='time')setTimeout(SND.fan,350);
 const more=alive().length>2;panel(`<div class="big"><h2>${why==='time'?T.timeUp:why==='chain'?T.chainUp:T.goalUp}</h2><p class="gain">+${num(win)}</p><p>${fmt(T.in,{p:num(win)})}</p>${lost?`<p class="lost">${fmt(T.lost,{p:num(lost)})}</p>`:''}</div><button class="btn next" id="go">${more?T.toVote:T.finT}</button>`);on('go',()=>{SND.click();more?vote():finIntro()});focusB('go')}

/* ---------- le vote ---------- */
const wh=p=>G.ps.indexOf(p),card=(p,x='')=>`<button class="vc" data-v="${wh(p)}">${av(p)}<b>${esc(p.n)}</b><small>✓ ${p.tr} · ✗ ${p.tw}</small>${x}</button>`;
function botVote(p){const o=sorted().filter(x=>x!==p),r=Math.random();return wh(r<.64?o[o.length-1]:r<.86||G.ro<2?pick(o):o[0])}
function vote(){tok++;G.ph='vote';G.votes={};cis(T.qV,'snip');alive().filter(p=>!p.hum).forEach(p=>G.votes[wh(p)]=botVote(p));G.vq=alive().filter(hum);if(G.mode==='tel'){tvVote();return}nextVoter()}
function nextVoter(){const p=G.vq.shift();if(!p)return reveal();const ballot=()=>{panel(`<h2>${T.voteT}</h2><p class="sub">${G.mode==='solo'?T.voteP:esc(p.n)+' · '+T.voteP}</p><div class="vg">${alive().filter(x=>x!==p).map(x=>card(x)).join('')}</div>`);$('.vg').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;SND.vote();G.votes[wh(p)]=+b.dataset.v;nextVoter()}};
 if(G.mode==='solo'||alive().filter(hum).length===1)return ballot();panel(`<div class="big"><div class="huge">${av(p)}</div><h2>${fmt(T.pass,{n:esc(p.n)})}</h2><p>${T.passD}</p></div><button class="btn" id="go">${fmt(T.iam,{n:esc(p.n)})}</button>`);on('go',()=>{SND.click();ballot()})}
function tvVote(){const w=alive().filter(hum),d=w.filter(p=>wh(p)in G.votes);if(G.ph!=='vote')return;if(w.every(p=>wh(p)in G.votes||!online(rp(p))))if(d.length)return later(reveal,500);
 panel(`<h2>${T.voteT}</h2><p class="sub">${T.tvVote}</p><div class="vg">${alive().map(p=>`<div class="vc">${av(p)}<b>${esc(p.n)}</b><small>✓ ${p.tr} · ✗ ${p.tw}</small>${p.hum?`<em>${wh(p)in G.votes?'✓':'…'}</em>`:''}</div>`).join('')}</div><p class="sub">${fmt(T.voted,{n:d.length,t:w.length})}</p>${d.length?`<button class="btn dark" id="go">${T.force}</button>`:''}`);on('go',()=>reveal())}
function reveal(){tok++;G.ph='reveal';const V=shuffle(Object.entries(G.votes).map(([a,b])=>[G.ps[a],G.ps[b]]));panel(`<h2>${T.voteT}</h2><div class="rv" id="rv"></div>`);SND.drum();const n=new Map();
 V.forEach(([a,b],i)=>later(()=>{n.set(b,(n.get(b)||0)+1);SND.vote();$('#rv').insertAdjacentHTML('beforeend',`<div>${av(a)}<span>${esc(a.n)}</span><i>✂</i>${av(b,2)}<b>${esc(b.n)}</b></div>`);$('#rv').lastElementChild.scrollIntoView({block:'nearest'});mood(b,3,900)},500+i*620));
 later(()=>{const m=Math.max(...n.values()),t=[...n].filter(x=>x[1]===m).map(x=>x[0]);if(t.length===1)return fall(t[0],m);const s=sorted()[0],c=t.filter(x=>x!==s),txt=fmt(T.tie,{n:esc(s.n)});
  if(s.hum&&G.mode!=='tel'){panel(`<h2>${txt}</h2><div class="vg">${c.map(x=>card(x)).join('')}</div>`);$('.vg').onclick=e=>{const b=e.target.closest('[data-v]');if(b){SND.vote();fall(G.ps[+b.dataset.v],m)}};return}
  const v=G.ps[G.votes[wh(s)]],o=c.includes(v)?v:c.sort((a,b)=>score(a)-score(b))[0];panel(`<div class="big"><div class="huge">${av(s,3)}</div><h2>${txt}</h2></div>`);later(()=>fall(o,m),2300)},900+V.length*620)}
function drop(p){const e=ct(p);p.out=true;if(!e)return;e.querySelector('.who').innerHTML=av(p,3);e.classList.add('snipped');SND.snap();setTimeout(SND.fall,260);setTimeout(()=>{e.classList.add('gone');SND.splash()},1200)}
function fall(p,m){tok++;G.ph='out';const s=sorted(),st=s[0],ru=s[s.length-1];if(p.hum&&G.mode==='solo'&&!G.back)return comeback(p);cis(T.qO,'snip');panel(`<div class="big"><div class="huge">${av(p,2)}</div><h2>${fmt(T.falls,{n:esc(p.n)})}</h2></div>`);drop(p);
 later(()=>{if(p.hum&&G.mode==='solo')return soloLose();panel(`<div class="big"><h2>${fmt(T.falls,{n:esc(p.n)})}</h2><p>${fmt(T.votes,{n:m})}</p><p class="st">🔩 ${fmt(T.steel,{n:esc(st.n)})}</p><p class="st ru">🟤 ${fmt(T.rust,{n:esc(ru.n)})}</p></div><button class="btn next" id="go">${T.next}</button>`);on('go',()=>{SND.click();startRound()});focusB('go')},1900)}
/* une seconde chance en solo */
function comeback(p){G.back=true;const o=sorted().filter(x=>x!==p),v=o[o.length-1];SND.gong();panel(`<div class="big"><div class="huge">✨</div><h2>${T.backT}</h2><p>${fmt(T.backD,{n:esc(v.n)})}</p></div><button class="btn next" id="go">${T.backB}</button>`);
 on('go',()=>{SND.drum();const a=AR[G.ar].q,q=G.q=drawQ(a[a.length-1]);G.ph='back';G.left=G.max=15000;G.run=true;G.lock=false;
  const end=(ok,i)=>{if(G.lock)return;G.lock=true;G.run=false;$$('#op button').forEach((b,k)=>{b.disabled=true;b.classList.add(k===q.good?'ok':k===i?'ko':'dim')});if(ok){SND.fan();tro('back');mood(p,1,2500);later(()=>{G.ph='out';cis(T.qO,'snip');panel(`<div class="big"><div class="huge">${av(p,1)}</div><h2>${fmt(T.backOk,{n:esc(v.n)})}</h2></div><button class="btn next" id="go">${T.next}</button>`);drop(v);on('go',()=>{SND.click();startRound()})},1100)}else{SND.bad();later(()=>{drop(p);later(soloLose,1700)},1300)}};
  G.onT=()=>end(false,-1);panel(`<div class="ftm"><i id="ftm"></i></div><div class="qb gold" dir="auto">${esc(q.q)}</div><div class="op" id="op">${q.o.map((x,i)=>`<button data-i="${i}"><i>${'ABCD'[i]}</i><span dir="auto">${esc(x)}</span></button>`).join('')}</div>`);$('#op').onclick=e=>{const b=e.target.closest('[data-i]');if(b)end(+b.dataset.i===q.good,+b.dataset.i)}})}
function soloLose(){const c=Math.round(G.chest*.15/10)*10+G.shadow*10;prog.gold+=c;saveP();SND.end();const i=G.ar;modal(`<div class="huge">${av(me(),2)}</div><h3>${T.lose}</h3><p>${fmt(T.loseD,{p:num(c)})}</p><button class="btn" id="e1">${T.retry}</button><button class="btn dark" id="e2">${T.home}</button>`);on('e1',()=>{closeM();newSolo(i)});on('e2',goHome)}

/* ---------- LA GRANDE FINALE ---------- */
function finIntro(){tok++;G.ph='fini';const a=sorted();G.f={pl:a.slice(),cur:0,n:[0,0],w:[0,0],sd:false};SND.drum();const f=G.f.pl;panel(`<div class="big"><h2>${T.finT}</h2><div class="vs">${av(f[0],1)}<i>⚡</i>${av(f[1],1)}</div><p class="gain">${num(G.chest)} ${T.pcs}</p><p>${T.finD}</p></div><button class="btn next" id="go">${T.finGo}</button>`);on('go',()=>{SND.click();finale()});focusB('go')}
const fav=(i,m)=>{const e=$('#fa'+i);e.innerHTML=av(G.f.pl[i],m||0)};
function finale(){tok++;G.ph='fin';G.good=null;G.p=null;G.q=null;$('#panel').innerHTML='';$('#final').classList.remove('won');show('final');fav(0);fav(1);$('#fp').className='fp';$('#fp').innerHTML='';$('#fn0').textContent=G.f.pl[0].n;$('#fn1').textContent=G.f.pl[1].n;$('#fch').textContent=num(G.chest);const t=$('#ft');t.innerHTML=`<span>${T.finT}</span>`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
 SC.start(AR[G.ar].c,[$('#fa0'),$('#fa1')],k=>HK[k]());SND.gong();later(SND.drum,900);later(()=>{SND.gong();finAsk()},3500)}
const flash=(s,c)=>{const e=$('#fl');e.textContent=s;e.className='';void e.offsetWidth;e.className='on '+(c||'')};
function finWin(){const f=G.f,[a,b]=f.n,[x,y]=f.w;if(!f.sd){if(x>y+NQ-b)return 1;if(y>x+NQ-a)return 0;if(a===NQ&&b===NQ){if(x!==y)return x<y?0:1;f.sd=true;f.base=x;SND.gong();flash(T.sd,'red');cisF(T.sdD);return-2}return-1}return a===b&&x!==y?(x<y?0:1):-1}
const cisF=t=>{$('#fs').textContent=t};
function finAsk(){const w=finWin();if(w>=0)return finEnd(w);if(w===-2)return later(finAsk,2000);const f=G.f;f.cur=f.n[0]<=f.n[1]?0:1;const p=G.p=f.pl[f.cur],a=rngOf(p);G.k++;G.lock=false;G.good=null;G.idx=null;G.pk=null;G.shown=false;G.ps.forEach(x=>x.pk=null);const lo=a[a.length-1];G.q=drawQ(f.sd?lo:a[Math.max(0,a.length-2+(f.n[f.cur]>2?1:0))]);
 SC.focus(f.cur);cisF(f.sd?T.sd:fmt(T.q,{n:f.n[f.cur]+1}));G.max=G.left=p.hum?22000:9e6;G.run=p.hum&&G.ans!=='oral';G.hold=false;G.onT=()=>finRes(false,-1);finUI();$('#fp').classList.add('on');if(p.hum){vib(40);speak(G.q.q)}else later(()=>{const c=p.sk-.04-(G.mode==='solo'?0:(G.q.l-2)*.06),ok=Math.random()<c;let i=G.q.good;if(!ok)do i=rnd(4);while(i===G.q.good);finRes(ok,i)},2300+rnd(1700));if(!p.hum)SND.drum()}
function finUI(){const p=G.p,g=G.good!=null,oral=G.ans==='oral';$('#fp').innerHTML=`<div class="tn ${p.hum?'mine':''}">${fmt(p.hum?T.you:T.turn,{n:esc(p.n)})}${dots(G.q.l)}</div>${G.run||g&&p.hum&&!oral?`<div class="ftm"><i id="ftm" style="width:${G.left/G.max*100}%"></i></div>`:''}<div class="qb" dir="auto">${esc(G.q.q)}</div>${oral&&p.hum?(g||G.shown?`<div class="ora">${esc(G.q.o[G.q.good])}</div>${g?'':`<div class="two"><button class="btn green" id="oy">✓ ${T.right}</button><button class="btn red" id="on">✗ ${T.wrong}</button></div>`}`:`<button class="btn" id="os">${T.see}</button>`):`<div class="op" id="op">${G.q.o.map((x,i)=>`<button data-i="${i}" class="${g?(i===G.q.good?'ok':i===G.idx?'ko':'dim'):''}" ${g||!p.hum?'disabled':''}><i>${'ABCD'[i]}</i><span dir="auto">${esc(x)}</span></button>`).join('')}</div>`}`;
 on('os',()=>{G.shown=true;finUI()});on('oy',()=>finRes(true));on('on',()=>finRes(false));const O=$('#op');if(O)O.onclick=e=>{const b=e.target.closest('[data-i]');if(b&&!b.disabled)finRes(+b.dataset.i===G.q.good,+b.dataset.i)};push()}
function finRes(ok,i){if(!G||G.lock||G.ph!=='fin')return;hush();const f=G.f,c=f.cur;G.lock=true;G.run=false;G.good=ok;G.idx=i==null?null:i;f.n[c]++;if(!ok)f.w[c]++;if(G.mode==='tel')G.ps.forEach(x=>{if(x!==G.p&&x.pk===G.q.good)x.side++});finUI();
 later(()=>{SC.lamp(c,ok);if(ok){SND.ok(5);fav(c,1);flash(T.holds,'green')}else{SC.hit(c);SND.snap();vib([60,40,120]);fav(c,3);flash(T.snap,'red')}setTimeout(()=>{if(G&&G.f&&SC.on&&G.ph==='fin')fav(c)},1500)},250);
 later(()=>$('#fp').classList.remove('on'),ok?1500:2100);later(finAsk,ok?1950:2550)}
function finEnd(w){tok++;G.ph='win';G.run=false;const f=G.f,W=f.pl[w],L=f.pl[1-w];$('#fp').classList.remove('on');SC.focus(1-w);cisF('');SND.drum();fav(1-w,3);fav(w,3);
 later(()=>{$('#final').classList.add('won');SC.end(w);fav(1-w,2);later(()=>fav(w,1),1300);later(()=>flash(num(G.chest)+' '+T.pcs,'gold'),3300);later(()=>fav(1-w,3),2600)},1500);later(()=>result(W,w),7600)}
function result(W,w){const solo=G.mode==='solo',ar=G.ar,f=G.f;let h='';
 if(solo){const m=me(),ok=W===m,x=G.shadow*10;if(ok){const nw=!prog.won[ar];prog.won[ar]=1;prog.gold+=G.chest+x;prog.best=Math.max(prog.best,G.chest);saveP();tro('first');if(!f.w[w])tro('perf');if(AR.every((_,i)=>prog.won[i]))tro('all');h=`<h3>${T.winS}</h3><p class="gain">${num(G.chest)} ${T.pcs}</p>${x?`<p>+${x} · ${T.flair.split(/[!！]/)[0]}</p>`:''}<p>${T.rank[rankI()]} · ${num(prog.gold)} ${T.pcs}</p>${nw&&ar<5?`<p class="st">🔓 ${fmt(T.unl,{n:T.arn[ar+1]})}</p>`:''}`}else return soloLose()}
 else{tro('fam');const s=G.ps.slice().sort((a,b)=>b.side-a.side)[0];h=`<h3>${fmt(T.win,{n:esc(W.n)})}</h3><p class="gain">${num(G.chest)} ${T.pcs}</p><div class="tbl">${G.ps.slice().sort((a,b)=>(b===W)-(a===W)||b.r/(b.r+b.w||1)-a.r/(a.r+a.w||1)).map(p=>`<div>${av(p,p===W?1:0)}<b>${esc(p.n)}</b><span>✓ ${p.r} · ✗ ${p.w}</span></div>`).join('')}</div>${s&&s.side?`<p class="st">🌒 ${fmt(T.side,{n:esc(s.n),p:s.side})}</p>`:''}`}
 modal(`<div class="huge">${av(W,1)}</div>${h}<button class="btn next" id="e1">${solo&&ar<5?T.next:T.again}</button><button class="btn dark" id="e2">${T.home}</button>`);const mode=G.mode;on('e1',()=>{SND.click();SC.stop();if(mode==='tel')return toLobby();if(solo){closeM();newSolo(Math.min(5,ar+1))}else{closeM();startFam()}});on('e2',goHome)}

/* ---------- défi du jour ---------- */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dayQ(){const l=Math.min(5,G.link<2?0:G.link<4?1:G.link<5?2:G.link<6?3:G.link<7?4:5),d=G.dq;if(!d[l])d[l]=shuffle([...QB[LANG][l].keys()],rng(G.day*7919+l*131));const n=d[l+'n']=(d[l+'n']||0)+1,i=d[l][(n-1)%d[l].length];return make(l,i,rng(G.day*31+l*17+i))}
on('bday',()=>{SND.click();const d=today();if(prog.day.n===d&&prog.day.done)return dayCard();modal(`<div class="huge">📅</div><h3>${fmt(T.dayT,{n:d})}</h3><p>${T.dayD}</p><button class="btn next" id="e1">${T.start}</button><button class="btn dark" id="e2">${T.back}</button>`);on('e2',closeM);
 on('e1',()=>{closeM();tok++;G={mode:'day',day:d,dq:{},ar:((d%6)+6)%6,ps:[human(conf.me.trim()||T.def,PS.av(0),2)],ro:1,chest:0,bank:0,link:0,k:0,turn:0,ans:'qcm',left:90000,ph:'run',run:true,hold:false,shadow:0};theme(G.ar);show('game');stage();$('#rn').textContent=T.daily;chainUI();clock();cis(T.hi);SND.gong();ask()})});
function dayEnd(){const y=prog.day,p=G.bank;prog.day={n:G.day,done:1,p,r:G.ps[0].r,w:G.ps[0].w,streak:y.n===G.day-1&&y.done?y.streak+1:1};prog.gold+=Math.round(p/2);prog.best=Math.max(prog.best,p);saveP();if(prog.day.streak>=3)tro('day');SND.fan();dayCard()}
function dayCard(){const y=prog.day,url=/github\.io$/.test(location.hostname)?location.href.split(/[?#]/)[0]:'',tx=`⛓️ Casse-Chaîne · ${fmt(T.dayT,{n:y.n})}\n💰 ${fmt(T.dayR,{p:num(y.p)})}\n✅ ${y.r} ❌ ${y.w} 🔥 ${y.streak}`;modal(`<div class="huge">⛓️</div><h3>${fmt(T.dayT,{n:y.n})}</h3><p class="gain">${fmt(T.dayR,{p:num(y.p)})}</p><p>✓ ${y.r} · ✗ ${y.w}</p><p>🔥 ${fmt(T.streak,{n:y.streak})}</p><p>${T.dayDone}</p><button class="btn" id="e1">${T.share}</button><button class="btn dark" id="e2">${T.home}</button>`);on('e2',goHome);
 on('e1',()=>{const copy=()=>{try{navigator.clipboard.writeText(tx+'\n'+url).then(()=>toast(T.copied),()=>toast(esc(tx).replace(/\n/g,'<br>'),6000))}catch(e){toast(esc(tx).replace(/\n/g,'<br>'),6000)}};if(navigator.share)navigator.share({text:tx,url:url||undefined}).catch(e=>{if(e.name!=='AbortError')copy()});else copy()})}

/* ---------- réglages en famille ---------- */
const seg=(id,a,v)=>$(id).innerHTML=a.map(x=>`<button data-v="${x[0]}" class="${String(x[0])===String(v)?'on':''}" aria-pressed="${String(x[0])===String(v)}">${x[1]}${x[2]?`<small>${x[2]}</small>`:''}</button>`).join('');
function setup(){const tel=conf.mode==='tel';theme(2);$('#spl').hidden=tel;$('#sans').hidden=tel;$('#sh').textContent=tel?T.tv:T.multi;$('#rows').innerHTML=conf.ps.map((p,i)=>`<div class="pr">${PS.btn(i)}<div><input type="text" maxlength="12" data-n="${i}" value="${esc(p.n)}" placeholder="${T.def} ${i+1}" aria-label="${T.def} ${i+1}"><div class="lvs" data-r="${i}" role="group" aria-label="${T.lvT}">${T.lv.map((l,k)=>`<button data-v="${k}" class="${p.lv===k?'on':''}">${l}</button>`).join('')}</div></div>${conf.ps.length>2?`<button class="x" data-x="${i}" aria-label="✕">✕</button>`:''}</div>`).join('');$('#addp').hidden=conf.ps.length>=8;
 const mx=tel?6:8-conf.ps.length;conf.bots=Math.min(conf.bots,mx);if(!tel&&conf.ps.length+conf.bots<3)conf.bots=1;seg('#sbot',[0,1,2,3,4].filter(x=>x<=mx&&(tel||conf.ps.length+x>=3)).map(x=>[x,x]),conf.bots);seg('#sans2',[['qcm',T.qcm,T.qcmD],['oral',T.oral,T.oralD]],conf.ans);seg('#space',T.pc.map((x,i)=>[i,x,[60,90,130][i]+' s']),conf.pace);$('#svo').checked=conf.voice;saveC()}
$('#rows').oninput=e=>{const i=e.target.dataset.n;if(i!=null){conf.ps[i].n=e.target.value;saveC()}};
$('#rows').addEventListener('click',e=>{const x=e.target.closest('[data-x]'),v=e.target.closest('.lvs [data-v]');if(x){SND.click();conf.ps.splice(+x.dataset.x,1);setup()}else if(v){SND.click();conf.ps[+v.parentElement.dataset.r].lv=+v.dataset.v;setup()}});
on('addp',()=>{SND.click();conf.ps.push({n:'',lv:2});if(conf.ps.length+conf.bots>8)conf.bots=8-conf.ps.length;setup()});
const segOn=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('[data-v]');if(b){SND.click();f(b.dataset.v);setup()}};segOn('#sbot',v=>conf.bots=+v);segOn('#sans2',v=>conf.ans=v);segOn('#space',v=>conf.pace=+v);$('#svo').onchange=e=>{conf.voice=e.target.checked;saveC();if(conf.voice)speak(T.hi[0])};
on('bmulti',()=>{SND.click();conf.mode='fam';setup();show('setup')});on('mgo',()=>{SND.click();conf.mode==='tel'?openTV():startFam()});
function startFam(){const ps=conf.ps.map((p,i)=>human(p.n.trim()||T.def+' '+(i+1),PS.av(i),p.lv));newGame({mode:'fam',ar:rnd(6),ps:shuffle([...ps,...robots(conf.bots,.62)]),dur:[60,90,130][conf.pace],ans:conf.ans})}

/* ---------- règles, trophées ---------- */
const okB=`<button class="btn" id="mx"></button>`,okO=()=>{$('#mx').textContent=T.ok;on('mx',closeM)};
on('bhow',()=>{SND.click();modal(`<h3>${T.how}</h3><ol class="rules">${T.rules.map(r=>`<li>${r}</li>`).join('')}</ol>${okB}`);okO()});
const TRE={first:'🥇',all:'👑',chain:'⛓️',back:'✨',perf:'🛡️',fam:'🎉',day:'🔥',flair:'🌒'};
on('btro',()=>{SND.click();modal(`<h3>${T.tro}</h3><p>${T.rank[rankI()]} · ${num(prog.gold)} ${T.pcs} · ${T.best} ${num(prog.best)}</p><div class="gal">${Object.keys(TRE).map(k=>`<div class="${prog.tro[k]?'':'off'}"><span>${TRE[k]}</span><b>${T.troL[k][0]}</b><small>${T.troL[k][1]}</small></div>`).join('')}</div>${okB}`);okO()});

/* ================= TÉLÉ + TÉLÉPHONES (PeerJS, comme Smala Party) ================= */
const URLP=new URLSearchParams(location.search),LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),LINK=LOCAL||/\.github\.io$/.test(location.hostname);
const PO=LOCAL&&URLP.get('ph')?{host:'localhost',port:+URLP.get('ph'),path:'/',secure:false,debug:0}:{debug:0},ID='cassechaine-';
const LIB=LOCAL&&URLP.get('ph')?{peer:'/peerjs.min.js',qr:'/qrcode.js'}:{peer:'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',qr:'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'},lj={};
const load=u=>lj[u]||(lj[u]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete lj[u];s.remove();ko()};document.head.appendChild(s)}));
const myId=(()=>{let v=store.get('cc_cid',null);if(!v||URLP.get('fresh')){v=Math.random().toString(36).slice(2,12);store.set('cc_cid',v)}return v})();
let wl=null;async function wake(){try{if('wakeLock'in navigator&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(REM||CL)){wake();if(CL&&!(CL.conn&&CL.conn.open))retry()}});
$('#telrow').hidden=!LINK;if(!LINK)$('a.hubl').style.visibility='hidden';
const online=p=>!!(p&&p.c&&p.c.open),rp=p=>REM&&REM.ps.find(x=>x.id===p.pid),send=(p,o)=>{try{if(online(p))p.c.send(o)}catch(e){}};
const newCode=()=>Array.from({length:4},()=>pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('');
function openTV(){wake();show('tv');if(REM){lobby();return}REM={code:store.get('cc_code',null)||newCode(),ps:[],on:false};$('#tvst').textContent=T.tel.load;$('#tvqr').innerHTML='';lobby();const R=REM;Promise.all([load(LIB.peer),load(LIB.qr)]).then(()=>{if(REM===R)host()},()=>{if(REM===R)$('#tvst').textContent=T.tel.err})}
function host(){const R=REM,p=R.peer=new Peer(ID+R.code,PO);p.on('open',()=>{if(REM!==R)return;store.set('cc_code',R.code);R.ready=true;$('#tvst').textContent='';qr();lobby()});
 p.on('error',e=>{if(REM!==R)return;if(e.type==='unavailable-id'){p.destroy();R.code=newCode();host()}else if(['network','server-error','socket-error','browser-incompatible'].includes(e.type)&&!R.ready)$('#tvst').textContent=T.tel.err});
 p.on('disconnected',()=>setTimeout(()=>{try{if(REM===R&&!p.destroyed&&p.disconnected)p.reconnect()}catch(e){}},1500));
 p.on('connection',c=>{c.on('data',d=>{if(REM===R)hostGot(c,d)});c.on('close',()=>{const q=R.ps.find(x=>x.c===c);if(q){q.c=null;if(REM===R){lobby();if(G&&G.ph==='vote')tvVote();push()}}})})}
function qr(){const u=location.origin+location.pathname+'?join='+REM.code+(LOCAL&&PO.port?'&ph='+PO.port:'');try{const q=qrcode(0,'M');q.addData(u);q.make();$('#tvqr').innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){}$('#tvcode').textContent=REM.code;$('#tvurl').textContent=u.replace(/^https?:\/\//,'')}
function lobby(){if(!REM)return;const P=REM.ps;$('#tvps').innerHTML=P.map(p=>`<div class="${online(p)?'':'off'}"><span class="pa">${PS.draw(p.a)}</span><b>${esc(p.n)}</b><small>${T.lv[p.lv]}</small></div>`).join('')||`<p>${T.tel.need}</p>`;const ok=P.filter(online).length>0,b=$('#tvgo');b.disabled=!ok;b.textContent=ok?T.start:T.tel.need}
function startTel(){const P=REM.ps=REM.ps.filter(online);if(!P.length)return lobby();REM.on=true;const n=Math.max(0,Math.min(8-P.length,Math.max(conf.bots,3-P.length)));newGame({mode:'tel',ar:rnd(6),ps:shuffle([...P.map(p=>human(p.n,p.a,p.lv,{pid:p.id})),...robots(n,.62)]),dur:[60,90,130][conf.pace],ans:'qcm'})}
on('tvgo',()=>{if(REM&&!$('#tvgo').disabled){SND.click();startTel()}});on('tvx',()=>{SND.click();goHome();conf.mode='tel';setup();show('setup')});on('btv',()=>{SND.click();conf.mode='tel';setup();show('setup')});
function hostGot(c,d){if(!d||typeof d!=='object')return;const str=(v,n)=>String(v==null?'':v).slice(0,n);
 if(d.t==='hello'){const id=str(d.id,20),n=str(d.name,12).trim()||'?';if(!id)return;let p=REM.ps.find(x=>x.id===id);if(!p){if(REM.ps.length>=8||REM.on){try{c.send({t:'full'})}catch(e){}return}p={id,lv:2,a:PS.free(d.a,REM.ps.map(x=>x.a))};REM.ps.push(p);SND.bank()}p.n=n;p.c=c;lobby();push();return}
 const p=REM.ps.find(x=>x.c===c);if(!p)return;
 if(d.t==='lv'){if(!REM.on&&[0,1,2,3].includes(d.v)){p.lv=d.v;lobby();push()}return}
 if(d.t==='next'){const b=nextBtn();if(b&&nid(b)===d.k)b.click();return}
 if(!G||G.mode!=='tel'||$('#modal.on'))return;const q=G.ps.find(x=>x.pid===p.id);if(!q)return;
 if(d.t==='vote'){if(G.ph==='vote'&&!q.out&&!(wh(q)in G.votes)&&G.ps[d.v]&&!G.ps[d.v].out&&G.ps[d.v]!==q){G.votes[wh(q)]=d.v;SND.vote();tvVote();push()}return}
 if(d.k!==G.k||G.lock||!['run','fin'].includes(G.ph))return;
 if(d.t==='bank'){if(G.p===q)bankIt();return}
 if(d.t==='ans'&&[0,1,2,3].includes(d.v)){if(G.p===q)G.ph==='run'?resolve(d.v===G.q.good,d.v):finRes(d.v===G.q.good,d.v);else if(q.pk==null){q.pk=d.v;push()}}}
const nids=new WeakMap();let nidn=0;const nid=b=>{if(!nids.has(b))nids.set(b,++nidn);return nids.get(b)};
const nextBtn=()=>{const b=$('#modal.on')?$('#mbox .btn.next'):$('#tv.on')?$('#tvgo'):$('#game.on')?$('#panel .btn.next'):null;return b&&!b.disabled?b:null};
let pq=0;function push(){if(!REM||pq)return;pq=setTimeout(()=>{pq=0;if(!REM)return;const m=$('#modal.on'),b=nextBtn(),t=G&&G.mode==='tel',s={t:'s',on:REM.on,ph:$('#tv.on')?'lobby':m?'msg':t?G.ph:'wait',nx:b?{k:nid(b),l:b.textContent}:null,msg:m?($('#mbox h3')||{}).textContent||'':t&&!['run','vote','fin'].includes(G.ph)?($('#panel h2')||{}).textContent||'':''};
 if(t&&!m){s.chest=G.chest;if((G.ph==='run'||G.ph==='fin')&&G.q&&G.p){s.q=G.q.q;s.o=G.q.o;s.k=G.k;s.cur=G.p.pid||'';s.cn=G.p.n;s.bank=G.ph==='run'&&G.link?LAD[G.link-1]:0;s.g=G.good!=null?G.q.good:-1}if(G.ph==='vote')s.c=alive().map(p=>({i:wh(p),n:p.n,s:`✓ ${p.tr} · ✗ ${p.tw}`,id:p.pid||''}))}
 for(const p of REM.ps){const q=t?G.ps.find(x=>x.pid===p.id):null;send(p,{...s,me:p.id,a:p.a,lv:p.lv,out:!!(q&&q.out),side:q?q.side:0,pk:q?q.pk:null,vd:!!(q&&G.votes&&wh(q)in G.votes)})}},30)}
function closeTV(){if(!REM)return;const R=REM;R.ps.forEach(p=>send(p,{t:'bye'}));REM=null;setTimeout(()=>{try{R.peer&&R.peer.destroy()}catch(e){}},300)}
function toLobby(){tok++;hush();SC.stop();G=null;REM.on=false;closeM();show('tv');lobby();push()}

/* ---------- le téléphone ---------- */
function openJoin(code,err){show('join');theme(1);$('#jc').value=code||'';$('#jn').value=store.get('cc_me','')||conf.me;$('#jav').innerHTML=PS.btn('me');$('#je').textContent=err||''}
on('bjoin',()=>{SND.click();openJoin('')});on('jx',()=>goHome());on('pq',()=>{leave();goHome()});
$('#jf').onsubmit=e=>{e.preventDefault();const c=$('#jc').value.toUpperCase().replace(/[^A-Z0-9]/g,''),n=$('#jn').value.trim();if(c.length!==4){$('#je').textContent=T.tel.bad;return}if(!n){$('#je').textContent=T.tel.name;$('#jn').focus();return}store.set('cc_me',n);join(c,n)};
const note=t=>$('#pn').textContent=t;
function join(code,name){leave();SND.click();wake();const C=CL={code,name,key:''};show('pad');$('#pb').innerHTML=`<div class="big"><h2>${T.tel.conn}</h2></div>`;note('');load(LIB.peer).then(()=>{if(CL!==C)return;const p=C.peer=new Peer(PO);p.on('open',link);p.on('error',e=>{if(CL!==C)return;if(e.type==='peer-unavailable'&&!C.ok){leave();openJoin(code,T.tel.nf)}else retry()});p.on('disconnected',()=>{if(CL===C)retry()})},()=>{if(CL===C){leave();openJoin(code,T.tel.err)}})}
function link(){const C=CL;if(!C||!C.peer||C.peer.destroyed||C.peer.disconnected||(C.conn&&C.conn.open))return;try{const c=C.conn=C.peer.connect(ID+C.code,{reliable:true});c.on('open',()=>c.send({t:'hello',id:myId,name:C.name,a:PS.me()}));c.on('data',d=>{if(CL===C&&C.conn===c)got(d)});c.on('close',()=>{if(CL===C&&C.conn===c)retry()});c.on('error',()=>{if(CL===C&&C.conn===c)retry()})}catch(e){retry()}}
let rt=0;function retry(){if(!CL||rt)return;if(CL.ok)note(T.tel.lost);rt=setTimeout(()=>{rt=0;if(!CL||!CL.peer||CL.conn&&CL.conn.open&&!CL.peer.disconnected)return;if(CL.peer.disconnected&&!CL.peer.destroyed){try{CL.peer.reconnect()}catch(e){}retry()}else{link();setTimeout(()=>{if(CL&&!(CL.conn&&CL.conn.open))retry()},4000)}},1800)}
function leave(){const C=CL;CL=null;if(C)try{C.peer&&C.peer.destroy()}catch(e){}}
const act=o=>{if(CL&&CL.conn&&CL.conn.open)CL.conn.send(o);else retry()};
function got(d){if(!d||typeof d!=='object')return;if(d.t==='full'){leave();openJoin('',T.tel.full);return}if(d.t==='bye'){leave();goHome();toast(T.tel.end,3000);return}if(d.t!=='s')return;CL.ok=true;note('');
 const mine=d.cur===d.me,key=JSON.stringify([d.ph,d.k,d.cur,d.bank,d.g,d.pk,d.vd,d.nx&&d.nx.k,d.lv,d.out,d.msg,d.on]);if(key===CL.key)return;const nq=CL.k!==d.k;CL.key=key;CL.k=d.k;const a=PS.ok(d.a)?d.a:PS.EM[0];
 $('#pt').innerHTML=`<span class="pa">${PS.draw(a)}</span><b>${esc(CL.name)}</b>${d.side?`<small>🌒 ${+d.side}</small>`:''}`;const wait=x=>`<div class="big"><div class="huge">📺</div><h2>${x}</h2></div>`;let h='';
 if(d.ph==='lobby')h=`<div class="big"><h2>${T.tel.in}</h2><p>${T.lvT}</p></div><div class="lvs" id="plv">${T.lv.map((l,k)=>`<button data-v="${k}" class="${d.lv===k?'on':''}">${l}</button>`).join('')}</div>`;
 else if((d.ph==='run'||d.ph==='fin')&&Array.isArray(d.o)){const dn=d.g>=0;h=`<div class="tn ${mine?'mine':''}">${fmt(mine?T.you:T.turn,{n:esc(mine?CL.name:d.cn)})}</div>${mine?'':`<p class="fl">${T.tel.shadow}</p>`}<div class="qb" dir="auto">${esc(d.q)}</div><div class="op" id="op">${d.o.map((x,i)=>`<button data-i="${i}" class="${dn?(i===d.g?'ok':i===d.pk?'ko':'dim'):''}${d.pk===i?' pk':''}" ${dn||!mine&&d.pk!=null?'disabled':''}><i>${'ABCD'[i]}</i><span dir="auto">${esc(x)}</span></button>`).join('')}</div>${mine&&d.ph==='run'?`<button class="bank" id="bank" ${d.bank&&!dn?'':'disabled'}><span>${T.bank}</span><b>+${num(d.bank||0)}</b></button>`:''}`}
 else if(d.ph==='vote'&&!d.out&&!d.vd)h=`<h2>${T.voteT}</h2><p class="sub">${T.voteP}</p><div class="vg txt">${(d.c||[]).filter(c=>c.id!==d.me).map(c=>`<button class="vc" data-v="${+c.i}"><b>${esc(c.n)}</b><small>${esc(c.s)}</small></button>`).join('')}</div>`;
 else if(d.ph==='vote'&&d.vd)h=wait(T.tel.vdone);else h=wait(d.msg?esc(d.msg):d.out?T.tel.outT:T.tel.look);
 if(d.nx)h+=`<button class="btn next" id="nx">${esc(d.nx.l)}</button>`;$('#pb').innerHTML=h;if(nq&&mine&&d.g<0)vib([60,40,60]);
 const O=$('#op');if(O)O.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;SND.click();b.classList.add('pk');O.querySelectorAll('button').forEach(x=>x.disabled=true);act({t:'ans',v:+b.dataset.i,k:d.k})};
 on('bank',()=>{SND.bank();$('#bank').disabled=true;act({t:'bank',k:d.k})});on('nx',()=>{SND.click();act({t:'next',k:d.nx.k})});const V=$('#pb .vg');if(V)V.onclick=e=>{const b=e.target.closest('[data-v]');if(b){SND.vote();act({t:'vote',v:+b.dataset.v})}};const L=$('#plv');if(L)L.onclick=e=>{const b=e.target.closest('[data-v]');if(b){SND.click();act({t:'lv',v:+b.dataset.v})}}}
if(LINK&&URLP.get('join')){const c=URLP.get('join').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4),n=store.get('cc_me','');later(()=>n&&store.get('cc_last','')===c?join(c,n):openJoin(c),0);store.set('cc_last',c)}
window.__cc={get G(){return G},get REM(){return REM},endRound,finIntro,finale,resolve,finRes,AR};
setLang(LANG);
}
