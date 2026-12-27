/* CODE FAMILLE — profils et historique communs à tous les jeux de bad-mah.github.io.
   Les jeux ne sont pas modifiés : ils lisent toujours leurs clés habituelles. Changer de joueur
   range les clés du joueur sortant et repose celles de l'entrant.
   Le paquet envoyé est chiffré ici, avec une clé tirée du code : le service ne peut pas le lire. */
(()=>{
const API=window.FAMILLE_API||'';
if(!API||!window.crypto||!crypto.subtle)return;
const LG=(document.documentElement.lang||'fr').slice(0,2);
const TX={
fr:{me:'Qui joue ?',start:'Garde vos scores avec un code famille',hist:'Historique',play:'Jouer',add:'Ajouter un joueur',nick:'Surnom',nickH:'Un surnom suffit, pas de nom de famille.',ok:'Valider',close:'Fermer',back:'Retour',create:'Créer notre famille',join:'J’ai déjà un code',intro:'Un joueur, un historique. Avec le code, chacun retrouve ses scores sur tous vos appareils.',keep:'Les scores déjà gagnés sur cet appareil iront à ce premier joueur.',code:'Code famille',codeH:'Garde-le pour vous : celui qui a ce code voit et modifie les surnoms et les scores.',copy:'Copier le lien',copied:'Copié !',share:'Partager',codeIn:'Tape le code de la famille',bad:'Ce code n’est pas complet. Il compte 16 caractères.',none:'Aucune famille avec ce code. Vérifie chaque caractère.',net:'Pas de connexion. Les scores restent ici et partiront au prochain passage.',full:'Le service est plein ou indisponible. Réessaie plus tard.',sync:'À jour',ing:'Synchronisation…',off:'En attente de connexion',who:'Qui utilise cet appareil ?',mix:n=>`Ajouter aussi les scores de cet appareil à ${n} ?`,yes:'Oui, les ajouter',no:'Non, repartir de ses scores',empty:'Rien pour l’instant. Joue une partie, puis reviens ici.',del:'Supprimer ce joueur',delQ:n=>`Supprimer ${n} et tout son historique, sur tous les appareils ?`,leave:'Retirer la famille de cet appareil',leaveQ:'Les scores du joueur actuel restent sur cet appareil. Les autres joueurs restent dans la famille.',wipe:'Supprimer toute la famille',wipeQ:'Tous les joueurs et tous les historiques seront effacés du service. Impossible de revenir en arrière.',exp:'Exporter une sauvegarde',opt:'Réglages',cancel:'Annuler',days:'Jour par jour',tot:'Depuis le début',joinL:'Rejoindre cette famille ?',other:'Cet appareil a déjà une famille. Retire-la d’abord dans Réglages.',gone:'La famille a été supprimée depuis un autre appareil.',max:'12 joueurs au maximum.',
 u:{pp:'savoirs',ppde:'savoirs (allemand)',xp:'XP',st:'étoiles',pt:'points',rec:'record',so:'chansons',fl:'fleurs',pq:'paquets'}},
en:{me:'Who’s playing?',start:'Keep your scores with a family code',hist:'History',play:'Play',add:'Add a player',nick:'Nickname',nickH:'A nickname is enough, no surname.',ok:'OK',close:'Close',back:'Back',create:'Create our family',join:'I already have a code',intro:'One player, one history. With the code, everyone finds their scores on all your devices.',keep:'Scores already earned on this device will go to this first player.',code:'Family code',codeH:'Keep it private: anyone with this code can see and change nicknames and scores.',copy:'Copy link',copied:'Copied!',share:'Share',codeIn:'Type the family code',bad:'This code is incomplete. It has 16 characters.',none:'No family with this code. Check each character.',net:'No connection. Scores stay here and will be sent next time.',full:'The service is full or unavailable. Try again later.',sync:'Up to date',ing:'Syncing…',off:'Waiting for connection',who:'Who uses this device?',mix:n=>`Also add this device’s scores to ${n}?`,yes:'Yes, add them',no:'No, use their scores',empty:'Nothing yet. Play a game, then come back here.',del:'Delete this player',delQ:n=>`Delete ${n} and their whole history, on every device?`,leave:'Remove the family from this device',leaveQ:'The current player’s scores stay on this device. The other players stay in the family.',wipe:'Delete the whole family',wipeQ:'All players and histories will be erased from the service. This cannot be undone.',exp:'Export a backup',opt:'Settings',cancel:'Cancel',days:'Day by day',tot:'Since the start',joinL:'Join this family?',other:'This device already has a family. Remove it first in Settings.',gone:'The family was deleted from another device.',max:'12 players at most.',
 u:{pp:'facts',ppde:'facts (German)',xp:'XP',st:'stars',pt:'points',rec:'record',so:'songs',fl:'flowers',pq:'decks'}},
de:{me:'Wer spielt?',start:'Sichert eure Punkte mit einem Familiencode',hist:'Verlauf',play:'Spielen',add:'Spieler hinzufügen',nick:'Spitzname',nickH:'Ein Spitzname genügt, kein Nachname.',ok:'OK',close:'Schließen',back:'Zurück',create:'Unsere Familie anlegen',join:'Ich habe schon einen Code',intro:'Ein Spieler, ein Verlauf. Mit dem Code findet jeder seine Punkte auf allen euren Geräten.',keep:'Die Punkte auf diesem Gerät gehen an diesen ersten Spieler.',code:'Familiencode',codeH:'Behaltet ihn für euch: Wer den Code hat, sieht und ändert Spitznamen und Punkte.',copy:'Link kopieren',copied:'Kopiert!',share:'Teilen',codeIn:'Familiencode eingeben',bad:'Der Code ist unvollständig. Er hat 16 Zeichen.',none:'Keine Familie mit diesem Code. Prüfe jedes Zeichen.',net:'Keine Verbindung. Die Punkte bleiben hier und werden später gesendet.',full:'Der Dienst ist voll oder nicht verfügbar. Versuch es später.',sync:'Aktuell',ing:'Wird abgeglichen…',off:'Wartet auf Verbindung',who:'Wer benutzt dieses Gerät?',mix:n=>`Auch die Punkte dieses Geräts zu ${n} hinzufügen?`,yes:'Ja, hinzufügen',no:'Nein, vorhandene Punkte nutzen',empty:'Noch nichts. Spiel eine Runde und komm zurück.',del:'Spieler löschen',delQ:n=>`${n} und den ganzen Verlauf auf allen Geräten löschen?`,leave:'Familie von diesem Gerät entfernen',leaveQ:'Die Punkte des aktuellen Spielers bleiben auf diesem Gerät. Die anderen bleiben in der Familie.',wipe:'Ganze Familie löschen',wipeQ:'Alle Spieler und Verläufe werden beim Dienst gelöscht. Das lässt sich nicht rückgängig machen.',exp:'Sicherung exportieren',opt:'Einstellungen',cancel:'Abbrechen',days:'Tag für Tag',tot:'Seit Beginn',joinL:'Dieser Familie beitreten?',other:'Dieses Gerät hat schon eine Familie. Entferne sie zuerst in den Einstellungen.',gone:'Die Familie wurde auf einem anderen Gerät gelöscht.',max:'Höchstens 12 Spieler.',
 u:{pp:'Wissen',ppde:'Wissen (Deutsch)',xp:'XP',st:'Sterne',pt:'Punkte',rec:'Rekord',so:'Lieder',fl:'Blumen',pq:'Stapel'}},
ar:{me:'من يلعب؟',start:'احفظوا نقاطكم برمز العائلة',hist:'السجل',play:'العب',add:'إضافة لاعب',nick:'لقب',nickH:'اللقب يكفي، دون اسم العائلة.',ok:'موافق',close:'إغلاق',back:'رجوع',create:'إنشاء عائلتنا',join:'لدي رمز',intro:'لكل لاعب سجل. بالرمز يجد كل واحد نقاطه على جميع أجهزتكم.',keep:'النقاط الموجودة على هذا الجهاز ستذهب إلى هذا اللاعب الأول.',code:'رمز العائلة',codeH:'احتفظوا به لأنفسكم: من يملك الرمز يرى الألقاب والنقاط ويمكنه تغييرها.',copy:'نسخ الرابط',copied:'تم النسخ!',share:'مشاركة',codeIn:'اكتب رمز العائلة',bad:'الرمز غير كامل. يتكون من 16 حرفًا.',none:'لا توجد عائلة بهذا الرمز. تحقق من كل حرف.',net:'لا يوجد اتصال. تبقى النقاط هنا وتُرسل لاحقًا.',full:'الخدمة ممتلئة أو غير متاحة. حاول لاحقًا.',sync:'محدّث',ing:'جارٍ المزامنة…',off:'في انتظار الاتصال',who:'من يستخدم هذا الجهاز؟',mix:n=>`هل نضيف أيضًا نقاط هذا الجهاز إلى ${n}؟`,yes:'نعم، أضفها',no:'لا، استخدم نقاطه',empty:'لا شيء بعد. العب ثم عد إلى هنا.',del:'حذف هذا اللاعب',delQ:n=>`حذف ${n} وكل سجله على جميع الأجهزة؟`,leave:'إزالة العائلة من هذا الجهاز',leaveQ:'تبقى نقاط اللاعب الحالي على هذا الجهاز. ويبقى الآخرون في العائلة.',wipe:'حذف العائلة كلها',wipeQ:'سيُحذف كل اللاعبين والسجلات من الخدمة. لا يمكن التراجع.',exp:'تصدير نسخة احتياطية',opt:'الإعدادات',cancel:'إلغاء',days:'يومًا بيوم',tot:'منذ البداية',joinL:'الانضمام إلى هذه العائلة؟',other:'لهذا الجهاز عائلة بالفعل. أزلها أولًا من الإعدادات.',gone:'حُذفت العائلة من جهاز آخر.',max:'12 لاعبًا كحد أقصى.',
 u:{pp:'معلومة',ppde:'معلومة (ألماني)',xp:'XP',st:'نجوم',pt:'نقاط',rec:'رقم قياسي',so:'أغانٍ',fl:'أزهار',pq:'رزم'}}};
const T=TX[LG]||TX.fr;

/* ---------- ce qui appartient à un joueur ---------- */
const KEYS=['pp_seen','pp_unl','pp_best','ppde_seen','ppde_unl','ppde_best','pp_prof','pp_daily','bt_best','bt_solo_best','bt_top','slf_best','slf_unl','slf_played','gt_best','gt_total','gt_seen','gt_daily','jt2_prog','jt2_seen','sp_prog','sp_seen','rf_prog','mf_prog','phare1','mamie1','cc_prog','cc_seen'];
/* parties en cours : changent avec le joueur, mais restent sur l'appareil */
const LOCAL=['pp_game','ppde_game','parp_game','bt_game','gt_game','jt2_save','sp_run','rf_game','phareG'];
const raw=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>v==null?localStorage.removeItem(k):localStorage.setItem(k,v);
const J=(v,d)=>{try{return v==null?d:JSON.parse(v)}catch(e){return d}};
const live=()=>{const o={};KEYS.forEach(k=>{const v=J(raw(k),undefined);if(v!==undefined&&v!==null)o[k]=v});return o};
const livL=()=>{const o={};LOCAL.forEach(k=>{const v=raw(k);if(v!=null)o[k]=v});return o};
const lay=(d,l)=>{KEYS.forEach(k=>put(k,d&&d[k]!==undefined?JSON.stringify(d[k]):null));if(l)LOCAL.forEach(k=>put(k,l[k]??null))};

/* ---------- compteurs affichés ---------- */
const sum=a=>Array.isArray(a)?a.reduce((x,y)=>x+(+y||0),0):0,len=a=>Array.isArray(a)?a.length:0,vals=o=>Object.values(o||{});
/* id, emoji, nom, couleur, unité, mesure, est-ce un record */
const JEUX=[
['pp','🍫','Praline Party','#ffb52e','pp',d=>len(d.pp_seen)],
['ppde','🍫','Praline Party','#ffb52e','ppde',d=>len(d.ppde_seen)],
['pa','🎤','Paroles Party','#ff5aa5','xp',d=>(d.pp_prof||{}).xp],
['bt','🎵','Blind Test Party','#38bdf8','rec',d=>Math.max(d.bt_solo_best||0,d.bt_best||0),1],
['slf','🤔','Sur le front','#b07cff','rec',d=>Math.max(0,...vals(d.slf_best).map(Number)),1],
['gt','🌍','Globe-Trotteur','#4ade80','pt',d=>d.gt_total],
['jt','🪘','Jungle Tam-Tam','#a78bfa','st',d=>sum((d.jt2_prog||{}).stars)],
['sp','👨‍👩‍👧‍👦','Smala Party','#ff8f5c','st',d=>sum((d.sp_prog||{}).stars)],
['rf','🎡','Roue Fiesta','#ff4f9a','st',d=>sum((d.rf_prog||{}).stars)],
['mf','🎙️','Micro Fiesta','#5ee6ff','so',d=>(d.mf_prog||{}).songs],
['cc','⛓️','Casse-Chaîne','#ffd36b','rec',d=>(d.cc_prog||{}).best,1],
['ph','🔦','Le phare','#ff8a5c','xp',d=>(d.phare1||{}).xp],
['ma','🌼','Le Jardin de Mamie','#f59ad1','fl',d=>len((d.mamie1||{}).j)]];
const mes=d=>Object.fromEntries(JEUX.map(j=>[j[0],Math.round(+j[5](d)||0)]));

/* ---------- fusion à trois : base = dernier état commun ---------- */
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
const CUMUL=/^(xp|coins|gold|flair|games|songs|solved|gt_total|top|chests|nd|stars5|hint|rub|joker|shield|vow|heart|n)$/;
function mix(b,l,r,k='',p=''){
 if(l===undefined)return r;if(r===undefined)return l;
 /* compteurs : on additionne ce que chaque appareil a gagné depuis le dernier état commun */
 const lg=/^\d{4}-\d\d-\d\d$/.test(p)&&!k.endsWith('!');
 if(typeof l==='number'&&typeof r==='number'&&(lg||(typeof b==='number'&&CUMUL.test(k))))return Math.max(0,r+l-(b||0));
 if((b!==undefined&&eq(l,b))||(!isO(l)&&eq(l,r)))return r;if(b!==undefined&&eq(r,b))return l;
 if(typeof l==='number'&&typeof r==='number')return Math.max(l,r);
 if(Array.isArray(l)&&Array.isArray(r)){
  if([...l,...r].every(x=>typeof x==='number'||x==null)&&!/seen|played/.test(k)){const n=Math.max(l.length,r.length);return Array.from({length:n},(_,i)=>Math.max(+l[i]||0,+r[i]||0))}
  if(k==='j'){const B=len(b);return l.length>=B&&r.length>=B?[...r,...l.slice(B)].slice(-999):l.length>r.length?l:r}
  if(k==='bt_top'){const m=new Map([...r,...l].map(x=>[JSON.stringify(x),x]));return[...m.values()].sort((x,y)=>y.p-x.p).slice(0,10)}
  if(k==='hist'){const m=new Map([...l,...r].map(x=>[x&&x.t,x]));return[...m.values()].slice(0,12)}
  if([...l,...r].every(x=>typeof x!=='object'))return[...new Set([...r,...l])];
  return l.length>=r.length?l:r}
 if(isO(l)&&isO(r)){
  if(k==='day'&&('n'in l||'n'in r))return(+l.n||0)>=(+r.n||0)?l:r;       /* défi du jour : le plus récent */
  if(k==='gt_daily')return String(l.day||'')>=String(r.day||'')?l:r;
  if(k==='pp_daily')return String(l.date||'')>=String(r.date||'')?l:r;
  const o={},bb=isO(b)?b:{};for(const x of new Set([...Object.keys(r),...Object.keys(l)])){const v=mix(bb[x],l[x],r[x],x,k);if(v!==undefined)o[x]=v}return o}
 return l}
/* familles : un joueur supprimé (x:1) le reste */
function mixFam(b,l,r){const o={v:1,s:{...r.s},p:{}},B=(b&&b.p)||{};
 for(const i of new Set([...Object.keys(r.p),...Object.keys(l.p)])){const L=l.p[i],R=r.p[i];
  if((L&&L.x)||(R&&R.x)){o.p[i]={x:1};continue}
  if(!L||!R){o.p[i]=L||R;continue}
  const q=B[i]||{};o.p[i]={n:mix(q.n,L.n,R.n),a:mix(q.a,L.a,R.a),c:Math.min(L.c||9e15,R.c||9e15),d:mix(q.d||{},L.d||{},R.d||{}),log:mix(q.log||{},L.log||{},R.log||{})}}
 for(const i in l.s||{})o.s[i]=Math.max(o.s[i]||0,l.s[i]);
 return o}

/* ---------- état ---------- */
let F=J(raw('jf_fam'),null);      /* {code,cur,doc,base,rev,loc:{id:{parties en cours}}} */
const save=()=>{try{localStorage.setItem('jf_fam',JSON.stringify(F))}catch(e){}};
const jour=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const P=()=>{const p=F&&F.doc.p[F.cur];return p&&!p.x?p:null};
const alive=()=>Object.entries(F.doc.p).filter(([,p])=>!p.x).sort((a,b)=>(a[1].c||0)-(b[1].c||0));
/* relève les clés des jeux dans le joueur actif et note les gains du jour */
function capture(){const p=P();if(!p||p.x)return false;const d=live();if(eq(d,p.d))return false;
 const a=mes(p.d||{}),z=mes(d),t=jour(),L=p.log=p.log||{};
 JEUX.forEach(j=>{const g=z[j[0]]-a[j[0]];if(g>0){const o=L[t]=L[t]||{};if(j[6])o[j[0]+'!']=z[j[0]];else o[j[0]]=(o[j[0]]||0)+g}});
 Object.keys(L).sort().slice(0,-180).forEach(k=>delete L[k]);p.d=d;save();return true}
function swap(id){if(!F||!F.doc.p[id]||F.doc.p[id].x)return;if(id!==F.cur){capture();F.loc=F.loc||{};if(P())F.loc[F.cur]=livL();F.cur=id;lay(P().d,F.loc[id]||{});save()}tuiles();bar();sync()}

/* ---------- code et chiffrement ---------- */
const AL='23456789ABCDEFGHJKMNPQRSTUVWXYZ',CL=16;
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/[01OIL]/g,c=>({0:'Q',O:'Q',1:'J',I:'J',L:'J'}[c]));
const pretty=c=>c.match(/.{1,4}/g).join('-');
const newCode=()=>{let s='';while(s.length<CL)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<248&&s.length<CL)s+=AL[b%31];return s};
const te=new TextEncoder(),td=new TextDecoder();
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const KC={};
async function keys(code){if(KC[code])return KC[code];const m=await crypto.subtle.importKey('raw',te.encode(code),'HKDF',false,['deriveBits','deriveKey']),h=i=>({name:'HKDF',hash:'SHA-256',salt:te.encode('jeux-famille'),info:te.encode(i)});
 const id=[...new Uint8Array(await crypto.subtle.deriveBits(h('id'),m,128))].map(x=>x.toString(16).padStart(2,'0')).join('');
 return KC[code]={id,k:await crypto.subtle.deriveKey(h('cle'),m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
async function seal(code,doc){const{k}=await keys(code);let u=te.encode(JSON.stringify(doc)),z='0';if(window.CompressionStream){u=await pipe(u,new CompressionStream('gzip'));z='1'}
 const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,u)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return z+b64(o)}
async function unseal(code,s){const{k}=await keys(code),u=un64(s.slice(1));let p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k,u.subarray(12)));if(s[0]==='1')p=await pipe(p,new DecompressionStream('gzip'));return JSON.parse(td.decode(p))}
const call=async(code,o)=>{const{id}=await keys(code),c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{return await fetch(API+'/f/'+id,{...o,signal:c.signal,cache:'no-store'})}finally{clearTimeout(t)}};
async function pull(code){const r=await call(code,{});if(r.status===404)return null;if(!r.ok)throw Error(r.status);return{rev:+r.headers.get('x-rev'),doc:await unseal(code,await r.text())}}

let etat='';
const say=s=>{etat=s;const e=document.querySelector('#jf-et');if(e)e.textContent=s};
let file=Promise.resolve();
function sync(){return file=file.catch(()=>{}).then(run)}
async function run(){if(!F)return;const code=F.code;say(T.ing);
 try{for(let n=0;n<5;n++){capture();const g=await pull(code);if(!F||F.code!==code)return;
   if(!g&&F.rev){leave();toast(T.gone);say('');return}
   capture();F.dev=F.dev||Math.random().toString(36).slice(2,8);
   /* envoi précédent bien arrivé mais réponse perdue : ce qu'il contenait devient l'état commun */
   if(g&&F.pend&&(g.doc.s||{})[F.dev]===F.pend.n)F.base=JSON.parse(JSON.stringify(F.pend.m));
   const sent=JSON.stringify(F.doc),m=g?mixFam(F.base,F.doc,g.doc):JSON.parse(sent);
   let rev=g?g.rev:0;
   if(!g||!eq(m.p,g.doc.p)){m.s={...m.s};m.s[F.dev]=(m.s[F.dev]||0)+1;F.pend={n:m.s[F.dev],m:JSON.parse(JSON.stringify(m))};save();const body=await seal(code,m),r=await call(code,{method:'PUT',body,headers:{'x-rev':String(rev),'content-type':'text/plain'}});
    if(r.status===409)continue;if(!r.ok)throw Error(r.status);rev=+r.headers.get('x-rev')}
   if(!F||F.code!==code)return;
   /* joué ou changé pendant l'envoi : on garde ce changement par-dessus */
   capture();const now=JSON.stringify(F.doc)===sent?m:mixFam(JSON.parse(sent),F.doc,m);
   F.base=JSON.parse(JSON.stringify(m));F.rev=rev;F.doc=now;delete F.pend;
   if(P())lay(P().d);else{const a=alive()[0];if(!a){leave();say('');return}else{F.cur=a[0];lay(P().d,(F.loc||{})[a[0]]||{})}}
   save();say(T.sync);tuiles();bar();return}
  throw Error('409')}
 catch(e){say(/^\d+$/.test(e.message)?T.full:T.off);throw e}}
/* une autre page a pu écrire entre-temps : on repart de ce qui est rangé */
const soft=()=>{F=J(raw('jf_fam'),F);bar();return sync().catch(()=>{})};
function leave(){F=null;try{localStorage.removeItem('jf_fam')}catch(e){}bar()}

/* ---------- interface ---------- */
const K='#1E2430';
const p=(d,f,w=11,s=K)=>`<path d="${d}" fill="${f||'none'}"${w?` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
/* têtes : fichiers j1 à j4 de la famille, sans le visage (dessiné plus bas selon l'humeur) */
const D=[
 {bg:'#2d74b8',iris:'#3B271D',brow:'#1E2430',bw:18,art:'<defs><clipPath id="clip-j1-head"><path d="M 142 182 C 142 104 196 66 256 66 C 316 66 370 104 370 182 C 378 242 374 316 350 370 C 328 420 294 446 256 446 C 218 446 184 420 162 370 C 138 316 134 242 142 182 Z"/></clipPath></defs><g fill="#C99B78" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><ellipse cx="136" cy="292" rx="22" ry="36"/><ellipse cx="376" cy="292" rx="22" ry="36"/></g><path d="M 134 274 C 144 278 146 304 134 312" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/><path d="M 378 274 C 368 278 366 304 378 312" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/><g clip-path="url(#clip-j1-head)"><rect x="110" y="50" width="292" height="410" fill="#D8AC8A"/><path d="M 308 50 L 415 50 L 415 460 L 140 460 C 210 432 292 418 322 355 C 344 308 342 160 308 50 Z" fill="#C69674" opacity="0.55"/><ellipse cx="188" cy="316" rx="24" ry="13" fill="#D18873" opacity="0.32"/><ellipse cx="324" cy="316" rx="24" ry="13" fill="#D18873" opacity="0.32"/></g><path d="M 142 182 C 142 104 196 66 256 66 C 316 66 370 104 370 182 C 378 242 374 316 350 370 C 328 420 294 446 256 446 C 218 446 184 420 162 370 C 138 316 134 242 142 182 Z" fill="none" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 134 256 C 122 204 126 146 146 106 C 162 74 194 58 228 54 C 242 48 258 46 274 52 C 306 50 338 66 358 96 C 378 128 386 178 378 256 C 366 252 362 232 356 206 C 348 174 334 152 314 146 C 298 142 292 128 282 114 C 272 100 250 104 236 118 C 220 134 200 136 184 152 C 166 170 156 200 148 232 C 144 248 140 254 134 256 Z" fill="#1E2430" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 176 112 C 198 86 228 74 256 76" fill="none" stroke="#4A556E" stroke-width="8" stroke-linecap="round" opacity="0.55"/><path d="M 278 78 C 304 82 326 96 342 120" fill="none" stroke="#4A556E" stroke-width="8" stroke-linecap="round" opacity="0.45"/><path d="M 162 152 C 174 132 192 120 212 114" fill="none" stroke="#4A556E" stroke-width="6" stroke-linecap="round" opacity="0.4"/>'},
 {bg:'#e34a67',iris:'#5A7247',brow:'#6E5236',bw:14,art:'<defs><clipPath id="clip-j2-head"><path d="M 140 198 C 140 112 194 74 256 74 C 318 74 372 112 372 198 C 378 262 368 334 344 384 C 322 428 290 450 256 450 C 222 450 190 428 168 384 C 144 334 134 262 140 198 Z"/></clipPath></defs><path d="M 122 252 C 104 316 106 376 130 424 C 152 406 168 386 178 364 L 334 364 C 346 388 364 408 384 426 C 408 374 410 310 390 248 C 382 116 328 46 256 46 C 184 46 130 116 122 252 Z" fill="#BD924A" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><g fill="#E6B99E" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><ellipse cx="136" cy="298" rx="20" ry="33"/><ellipse cx="376" cy="298" rx="20" ry="33"/></g><circle cx="136" cy="340" r="9" fill="#F2C84B" stroke="#1E2430" stroke-width="8"/><circle cx="376" cy="340" r="9" fill="#F2C84B" stroke="#1E2430" stroke-width="8"/><g clip-path="url(#clip-j2-head)"><rect x="110" y="60" width="292" height="410" fill="#F0C7AE"/><path d="M 310 60 L 415 60 L 415 470 L 146 470 C 216 440 294 424 324 360 C 346 312 344 170 310 60 Z" fill="#DDA98B" opacity="0.55"/><ellipse cx="188" cy="322" rx="26" ry="14" fill="#E98A7E" opacity="0.38"/><ellipse cx="324" cy="322" rx="26" ry="14" fill="#E98A7E" opacity="0.38"/></g><path d="M 140 198 C 140 112 194 74 256 74 C 318 74 372 112 372 198 C 378 262 368 334 344 384 C 322 428 290 450 256 450 C 222 450 190 428 168 384 C 144 334 134 262 140 198 Z" fill="none" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 126 244 C 122 146 168 58 256 54 C 344 50 392 136 388 242 C 382 288 370 332 354 368 C 346 318 338 262 324 214 C 312 170 294 146 270 138 C 242 152 216 176 196 218 C 182 254 176 306 176 366 C 152 336 134 294 126 244 Z" fill="#E5C06B" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 168 118 C 214 78 296 76 346 122" fill="none" stroke="#F4DF9B" stroke-width="14" stroke-linecap="round" opacity="0.82"/><path d="M 150 212 C 144 266 148 318 162 362" fill="none" stroke="#F6E5B0" stroke-width="9" stroke-linecap="round" opacity="0.72"/><path d="M 354 198 C 368 246 372 300 368 352" fill="none" stroke="#D1A44E" stroke-width="9" stroke-linecap="round" opacity="0.75"/>'},
 {bg:'#22a463',iris:'#32221A',brow:'#2B2420',bw:17,art:'<defs><clipPath id="clip-j3-head"><path d="M 136 204 C 136 114 190 78 256 78 C 322 78 376 114 376 204 C 382 272 370 342 344 388 C 320 430 290 450 256 450 C 222 450 192 430 168 388 C 142 342 130 272 136 204 Z"/></clipPath></defs><g fill="#D5A685" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><ellipse cx="134" cy="300" rx="21" ry="34"/><ellipse cx="378" cy="300" rx="21" ry="34"/></g><path d="M 132 282 C 142 286 144 310 132 318" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/><path d="M 380 282 C 370 286 368 310 380 318" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/><g clip-path="url(#clip-j3-head)"><rect x="106" y="64" width="300" height="404" fill="#E4B898"/><path d="M 314 64 L 415 64 L 415 468 L 148 468 C 218 440 296 426 326 362 C 348 314 346 174 314 64 Z" fill="#CFA080" opacity="0.55"/><ellipse cx="186" cy="324" rx="26" ry="14" fill="#DF8F7D" opacity="0.35"/><ellipse cx="326" cy="324" rx="26" ry="14" fill="#DF8F7D" opacity="0.35"/></g><path d="M 136 204 C 136 114 190 78 256 78 C 322 78 376 114 376 204 C 382 272 370 342 344 388 C 320 430 290 450 256 450 C 222 450 192 430 168 388 C 142 342 130 272 136 204 Z" fill="none" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 130 248 C 122 178 140 112 184 82 C 218 58 266 54 308 68 C 356 84 384 134 382 246 C 368 214 352 190 332 174 C 316 162 302 158 286 168 C 272 176 262 196 254 218 C 246 192 232 172 212 164 C 192 156 172 172 156 204 C 146 224 138 240 130 248 Z" fill="#2B2420" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><path d="M 178 112 C 210 88 256 82 304 94" fill="none" stroke="#4D433D" stroke-width="8" stroke-linecap="round" opacity="0.5"/><path d="M 318 116 C 340 134 354 158 364 188" fill="none" stroke="#4D433D" stroke-width="7" stroke-linecap="round" opacity="0.4"/>'},
 {bg:'#f09b24',iris:'#3D261B',brow:'#241C18',bw:16,y:18,art:'<defs><clipPath id="clip-j4-head"><path d="M 142 206 C 142 126 194 92 256 92 C 318 92 370 126 370 206 C 376 268 366 336 342 386 C 320 430 288 450 256 450 C 224 450 192 430 170 386 C 146 336 136 268 142 206 Z"/></clipPath></defs><g fill="#241C18" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><circle cx="256" cy="54" r="36"/><circle cx="216" cy="68" r="38"/><circle cx="296" cy="68" r="38"/><circle cx="178" cy="96" r="36"/><circle cx="334" cy="96" r="36"/><circle cx="256" cy="84" r="42"/><path d="M 124 226 C 110 172 124 114 168 88 C 218 58 294 58 344 88 C 388 114 402 172 388 226 C 394 282 388 348 368 408 C 350 398 340 378 336 352 L 176 352 C 172 378 162 398 144 408 C 124 348 118 282 124 226 Z"/></g><g fill="#D6A586" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><ellipse cx="136" cy="298" rx="19" ry="32"/><ellipse cx="376" cy="298" rx="19" ry="32"/></g><g fill="none" stroke="#1E2430" stroke-width="15" stroke-linecap="round"><path d="M 126 314 C 122 342 140 348 144 344"/><path d="M 386 314 C 390 342 372 348 368 344"/></g><g fill="none" stroke="#F1C232" stroke-width="7" stroke-linecap="round"><path d="M 126 314 C 122 342 140 348 144 344"/><path d="M 386 314 C 390 342 372 348 368 344"/></g><g clip-path="url(#clip-j4-head)"><rect x="110" y="80" width="292" height="390" fill="#E8B795"/><path d="M 310 80 L 415 80 L 415 470 L 146 470 C 216 440 294 424 324 360 C 346 312 344 176 310 80 Z" fill="#D39F7C" opacity="0.55"/><ellipse cx="188" cy="324" rx="26" ry="14" fill="#E28B78" opacity="0.38"/><ellipse cx="324" cy="324" rx="26" ry="14" fill="#E28B78" opacity="0.38"/></g><path d="M 142 206 C 142 126 194 92 256 92 C 318 92 370 126 370 206 C 376 268 366 336 342 386 C 320 430 288 450 256 450 C 224 450 192 430 170 386 C 146 336 136 268 142 206 Z" fill="none" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"/><g fill="#241C18" stroke="#1E2430" stroke-width="8" stroke-linejoin="round"><path d="M 134 236 C 134 156 172 104 256 98 C 340 104 378 156 378 236 C 368 206 352 178 332 162 C 316 150 302 152 292 168 C 280 156 266 152 256 168 C 246 152 232 156 220 168 C 210 152 196 150 180 162 C 160 178 144 206 134 236 Z"/><path d="M 174 208 C 166 224 170 240 166 254" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/><path d="M 338 208 C 346 224 342 240 346 254" fill="none" stroke="#1E2430" stroke-width="8" stroke-linecap="round"/></g><path d="M 192 84 C 228 68 284 68 320 84" fill="none" stroke="#483A32" stroke-width="7" stroke-linecap="round" opacity="0.45"/>'}];
/* humeurs : 0 sourire · 1 victoire · 2 déçu · 3 surpris */
const eyes=(c,m)=>m===1?p('M-104 392Q-70 346-36 392M36 392Q70 346 104 392','',14):[-1,1].map(s=>`<circle cx="${70*s}" cy="384" r="${m===3?41:35}" fill="#fff" stroke="${K}" stroke-width="10"/><circle cx="${65*s}" cy="${m===2?392:386}" r="${m===3?16:19}" fill="${c}"/><circle cx="${65*s+7}" cy="${m===2?384:378}" r="7" fill="#fff"/>`).join('');
const brows=(c,m,w)=>[-1,1].map(s=>p(m===3?`M${120*s} 306Q${76*s} 272 ${32*s} 296`:m===2?`M${122*s} 334Q${76*s} 318 ${32*s} 304`:m===1?`M${122*s} 318Q${76*s} 290 ${30*s} 314`:`M${122*s} 331Q${76*s} 311 ${28*s} 328`,'',w,c)).join('');
const mouth=m=>m===3?'<ellipse cx="0" cy="526" rx="25" ry="33" fill="#7a1f2b" stroke="'+K+'" stroke-width="11"/>':m===1?p('M-72 490H72Q62 562 0 562T-72 490Z','#7a1f2b',10)+p('M-58 496H58L52 512H-52Z','#fff',0)+p('M-34 546Q0 520 34 546Q0 562-34 546Z','#ef7d86',0):m===2?p('M-46 534Q0 494 46 534','',11):p('M-58 510H58Q0 556-58 510Z','#fff',0)+p('M-68 504Q0 568 68 504','',11);
let uid=0;
const svg=(i,m=0)=>{const d=D[i],u="psc"+(++uid),y=d.y||60;return`<svg class="ps${m===1?' ps-w':m===2?' ps-l':m===3?' ps-s':''}" viewBox="-220 ${y} 440 ${626-y}" aria-hidden="true" focusable="false"><g transform="translate(-344.6 12.5) scale(1.346)">${d.art.replace(/clip-j\d-head/g,u)}</g>${brows(d.brow,m,d.bw)}<g class="ps-e" style="animation-delay:${-(i*1.3)}s">${eyes(d.iris,m)}</g>${p('M0 400C-7 430-13 446 1 454Q17 459 24 449','',10)}${mouth(m)}</svg>`};

const AV=['p1','p2','p3','p4','🦊','🐼','🐸','🦁','🐙','🦄','🐯','🐧'];
const face=a=>/^p[1-4]$/.test(a)?svg(+a[1]-1):`<i>${AV.includes(a)?a:'🦊'}</i>`,bgc=a=>/^p[1-4]$/.test(a)?D[+a[1]-1].bg:'#7b5cd6';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=n=>Number(n).toLocaleString(LG==='ar'?'ar-MA':LG);
const css=document.createElement('style');css.textContent=`
#jf-bar{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 18px;padding:9px 14px 9px 9px;border:2px solid #ffffff30;border-radius:999px;background:#ffffff16;color:#fff;font:800 16px/1.25 Nunito,system-ui,sans-serif;text-align:start;cursor:pointer}
#jf-bar b{display:block;font:400 20px/1.1 'Lilita One',Nunito,sans-serif}#jf-bar small{color:#cbbdf3;font-size:14px;font-weight:700}#jf-bar>span:nth-child(2){flex:1}
#jf-bar .go{flex:none;color:#ffd23f;font-weight:900;font-size:14px}
.jf-f{flex:none;display:inline-grid;place-items:center;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:var(--c);overflow:hidden}.jf-f .ps{height:38px;width:auto;aspect-ratio:440/566}.jf-f i{font-style:normal;font-size:24px;line-height:1}
#jf-o{position:fixed;inset:0;z-index:99999;background:#0b0418d9;display:flex;align-items:flex-end;justify-content:center;overscroll-behavior:contain}
#jf-o .bx{width:min(620px,100%);max-height:92dvh;overflow:auto;background:#2a1458;color:#fff;border-radius:28px 28px 0 0;padding:20px 18px max(22px,env(safe-area-inset-bottom));font:700 16px/1.45 Nunito,system-ui,sans-serif}
@media(min-width:700px){#jf-o{align-items:center}#jf-o .bx{border-radius:28px}}
#jf-o h2{font:400 30px/1.05 'Lilita One',Nunito,sans-serif;color:#ffd23f;margin:0 0 10px;text-wrap:balance;outline:0}#jf-o h3{font:400 19px/1.2 'Lilita One',Nunito,sans-serif;margin:20px 0 8px}
#jf-o p{margin:0 0 12px;color:#ddd2fa}#jf-o button{font:inherit;font-weight:900;color:inherit;border:0;cursor:pointer;min-height:48px}
#jf-o button:focus-visible,#jf-o input:focus-visible,#jf-bar:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
#jf-o .b{display:block;width:100%;border-radius:16px;padding:12px 16px;margin-top:10px;background:#ffffff1c}#jf-o .b.y{background:#ffd23f;color:#160a30;box-shadow:0 5px 0 #b98500}#jf-o .b.r{background:#c2184a}
#jf-o .l{background:none;text-decoration:underline;text-underline-offset:3px;padding:0 6px}
#jf-o input{width:100%;font:800 20px/1.2 Nunito,sans-serif;color:#160a30;background:#fff;border:0;border-radius:14px;padding:13px 14px;min-height:50px}#jf-o label{display:block;margin-bottom:6px}
.jf-ps{display:grid;gap:9px}.jf-ps button{display:flex;align-items:center;gap:12px;background:#ffffff14;border-radius:20px;padding:9px 14px 9px 9px;text-align:start}#jf-o .jf-ps button[aria-pressed=true]{background:#fff;color:#160a30}.jf-ps b{flex:1;font:400 20px/1.1 'Lilita One',Nunito,sans-serif;overflow-wrap:anywhere}
.jf-av{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0 4px;justify-items:center}.jf-av button{padding:0;min-height:0!important;background:none;border-radius:50%;opacity:.62}.jf-av button[aria-pressed=true]{opacity:1;outline:4px solid #ffd23f}.jf-av .jf-f{width:58px;height:58px}.jf-av .jf-f .ps{height:48px}.jf-av i{font-size:31px!important}
.jf-c{font:900 clamp(19px,5.9vw,28px)/1.2 ui-monospace,Menlo,Consolas,monospace;background:#fff;color:#160a30;border-radius:16px;padding:16px 8px;text-align:center;direction:ltr;white-space:nowrap}
.jf-g{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #ffffff1f}.jf-g:first-child{border:0}.jf-g i{font-style:normal;font-size:22px;width:30px;text-align:center}.jf-g span{flex:1}.jf-g b{font-variant-numeric:tabular-nums;text-align:end}
.jf-d{font-size:15px;color:#cbbdf3;margin:14px 0 2px}.jf-e{color:#ffc2cf!important;min-height:1.45em}.jf-row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:14px}
.jf-g small{color:#cbbdf3;font-size:14px}
#jf-t{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:100000;background:#fff;color:#160a30;font:800 15px/1.35 Nunito,sans-serif;border-radius:16px;padding:12px 18px;max-width:88vw}`;
document.head.appendChild(css);
let tt;function toast(m){let t=document.getElementById('jf-t');if(!t){t=document.createElement('div');t.id='jf-t';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;clearTimeout(tt);tt=setTimeout(()=>t.remove(),4200)}
const F0=a=>`<span class="jf-f" style="--c:${bgc(a)}">${face(a)}</span>`;
function bar(){let b=document.getElementById('jf-bar');if(!b){b=document.createElement('button');b.id='jf-bar';b.type='button';b.onclick=()=>F?home():intro();const g=document.getElementById('grid');g.parentNode.insertBefore(b,g)}
 const p=P();b.innerHTML=p?`${F0(p.a)}<span><small>${T.me}</small><b>${esc(p.n)}</b></span><span class="go">${T.hist}</span>`:`${F0('p1')}<span><b>${T.start}</b></span>`}
let O=null,prev=null;
function shut(){if(O){O.remove();O=null;removeEventListener('keydown',esk,true);if(prev&&prev.isConnected)prev.focus({preventScroll:true})}}
const esk=e=>{if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='Tab'&&O){const f=[...O.querySelectorAll('button,input')].filter(x=>x.offsetParent&&!x.disabled),a=document.activeElement;if(!f.length)return;if(e.shiftKey&&(a===f[0]||!f.includes(a))){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}}};
function view(h,act={}){if(!O){prev=document.activeElement;O=document.createElement('div');O.id='jf-o';O.setAttribute('role','dialog');O.setAttribute('aria-modal','true');O.onclick=e=>{if(e.target===O)shut()};document.body.appendChild(O);addEventListener('keydown',esk,true)}
 O.innerHTML=`<div class="bx">${h}</div>`;const t=O.querySelector('h2');O.setAttribute('aria-label',t.textContent);t.tabIndex=-1;t.focus({preventScroll:true});
 O.querySelector('.bx').onclick=e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled){const f=act[b.dataset.do]||{shut,home,opt:options}[b.dataset.do];if(f)f(b.dataset.x,b)}};
 const fm=O.querySelector('form');if(fm)fm.onsubmit=e=>{e.preventDefault();act.go(fm)}}
const err=m=>{const e=O&&O.querySelector('.jf-e');if(e)e.textContent=m};
const why=e=>/^\d+$/.test(e.message)?T.full:T.net;
const B=(d,t,c='',x='')=>`<button type="button" class="b ${c}" data-do="${d}" data-x="${x}">${t}</button>`;
const hold=async(fm,f)=>{const b=fm.querySelector?fm.querySelector('[type=submit]')||fm:fm;if(b.disabled)return;b.disabled=true;try{await f()}catch(e){err(why(e))}finally{b.disabled=false}};
function intro(){view(`<h2>${T.start}</h2><p>${T.intro}</p>${B('new',T.create,'y')}${B('join',T.join)}${B('shut',T.close)}`,{new:()=>form(true),join:()=>join('')})}
function form(first){let a=AV.find(x=>!F||!alive().some(([,p])=>p.a===x))||'🦊';
 view(`<h2>${first?T.create:T.add}</h2>${first?`<p>${T.keep}</p>`:''}<form><label for="jf-n">${T.nick}</label><input id="jf-n" maxlength="14" autocomplete="off" required><p style="margin-top:6px">${T.nickH}</p><div class="jf-av">${AV.map(x=>`<button type="button" data-do="av" data-x="${x}" aria-label="${x}" aria-pressed="${x===a}">${F0(x)}</button>`).join('')}</div><p class="jf-e" role="alert"></p><button type="submit" class="b y">${T.ok}</button></form>${B(first?'intro':'home',T.back)}`,
 {intro,av:(x)=>{a=x;O.querySelectorAll('.jf-av button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.x===x))},
  go:fm=>{const n=fm.querySelector('input').value.trim().slice(0,14);if(!n)return;const id=[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,'0')).join('');
   if(first)hold(fm,async()=>{const d=live(),doc={v:1,p:{[id]:{n,a,c:Date.now(),d,log:{}}}},code=newCode();const r=await call(code,{method:'PUT',body:await seal(code,doc),headers:{'x-rev':'0','content-type':'text/plain'}});if(!r.ok)throw Error(r.status);F={code,cur:id,doc,base:JSON.parse(JSON.stringify(doc)),rev:1,loc:{}};save();bar();say(T.sync);codeV()});
   else{capture();F.doc.p[id]={n,a,c:Date.now(),d:{},log:{}};swap(id);home()}}})}
const link=()=>location.origin+location.pathname+'#famille='+F.code;
function codeV(){view(`<h2>${T.code}</h2><div class="jf-c">${pretty(F.code)}</div><p style="margin-top:12px">${T.codeH}</p>${navigator.share?B('sh',T.share,'y'):''}${B('cp',T.copy,navigator.share?'':'y')}${B('home',T.back)}`,
 {sh:()=>navigator.share({url:link()}).catch(()=>{}),cp:async(x,b)=>{try{await navigator.clipboard.writeText(link());b.textContent=T.copied}catch(e){prompt(T.copy,link())}}})}
function join(c){view(`<h2>${c?T.joinL:T.join}</h2><form><label for="jf-n">${T.codeIn}</label><input id="jf-n" value="${c?pretty(c):''}" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr" maxlength="24" style="letter-spacing:.04em"><p class="jf-e" role="alert" style="margin-top:8px"></p><button type="submit" class="b y">${T.ok}</button></form>${B('intro',T.back)}`,
 {intro,go:fm=>{const c=clean(fm.querySelector('input').value);if(c.length!==CL)return err(T.bad);hold(fm,async()=>{const g=await pull(c);if(!g)return err(T.none);who(c,g)})}})}
function who(code,g){const L=Object.entries(g.doc.p).filter(([,p])=>!p.x),mine=live(),has=Object.values(mes(mine)).some(x=>x>0);
 const take=(id,add)=>{const doc=JSON.parse(JSON.stringify(g.doc)),p=doc.p[id];if(has)try{localStorage.setItem('jf_avant',JSON.stringify(mine))}catch(e){}
  if(add)p.d=mix({},mine,p.d||{});F={code,cur:id,doc,base:g.doc,rev:g.rev,loc:{}};lay(p.d,add?undefined:{});save();tuiles();bar();soft();home()};
 view(`<h2>${T.who}</h2><div class="jf-ps">${L.map(([i,p])=>`<button type="button" data-do="p" data-x="${i}">${F0(p.a)}<b>${esc(p.n)}</b></button>`).join('')}</div>${B('shut',T.cancel)}`,
 {p:id=>has?view(`<h2>${esc(T.mix(g.doc.p[id].n))}</h2>${B('y',T.yes,'y')}${B('n',T.no)}`,{y:()=>take(id,true),n:()=>take(id,false)}):take(id,false)})}
const LN=(j,v,pl)=>`<div class="jf-g"><i>${j[1]}</i><span>${j[2]}<small> · ${T.u[j[4]]}</small></span><b style="color:${j[3]}">${pl&&!j[6]?'+':''}${N(v)}</b></div>`;
function home(){if(!F)return intro();capture();const p=P();if(!p)return intro();const m=mes(p.d||{}),tot=JEUX.filter(j=>m[j[0]]>0),days=Object.keys(p.log||{}).sort().reverse().slice(0,30);
 const df=new Intl.DateTimeFormat(LG==='ar'?'ar-MA':LG,{weekday:'long',day:'numeric',month:'long'});
 view(`<h2>${T.me}</h2><div class="jf-ps">${alive().map(([i,q])=>`<button type="button" data-do="sw" data-x="${i}" aria-pressed="${i===F.cur}">${F0(q.a)}<b>${esc(q.n)}</b></button>`).join('')}</div>
 <div class="jf-row"><button type="button" class="l" data-do="add">${T.add}</button><small id="jf-et" role="status">${etat}</small></div>${B('shut',T.play,'y')}
 <h3>${T.hist} · ${esc(p.n)}</h3>${tot.length?`<p style="margin:0">${T.tot}</p>${tot.map(j=>LN(j,m[j[0]])).join('')}`:`<p>${T.empty}</p>`}
 ${days.length?`<h3>${T.days}</h3>${days.map(d=>`<p class="jf-d">${df.format(new Date(d+'T12:00'))}</p>${JEUX.map(j=>{const v=p.log[d][j[0]+(j[6]?'!':'')];return v?LN(j,v,1):''}).join('')}`).join('')}`:''}
 ${B('code',T.code)}${B('opt',T.opt)}`,{sw:id=>{swap(id);home()},add:()=>alive().length>=12?toast(T.max):form(false),code:codeV})}
const sure=(q,t,f)=>view(`<h2>${esc(q)}</h2>${t?`<p>${t}</p>`:''}<p class="jf-e" role="alert"></p>${B('y',T.ok,'r')}${B('opt',T.cancel)}`,{y:(x,b)=>hold(b,f)});
function options(){const p=P(),multi=alive().length>1;view(`<h2>${T.opt}</h2>${B('exp',T.exp)}${multi?B('del',T.del+' : '+esc(p.n)):''}${B('lv',T.leave)}${B('wp',T.wipe,'r')}${B('home',T.back)}`,{
 exp:()=>{capture();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({jeu:'jeux-famille',date:jour(),famille:F.doc})],{type:'application/json'}));a.download='jeux-famille-'+jour()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
 del:()=>sure(T.delQ(p.n),'',async()=>{const id=F.cur;F.doc.p[id]={x:1};if(F.loc)delete F.loc[id];const n=alive()[0][0];F.cur=n;lay(P().d,(F.loc||{})[n]||{});save();tuiles();bar();soft();home()}),
 lv:()=>sure(T.leave,T.leaveQ,async()=>{await sync();leave();shut()}),
 wp:()=>sure(T.wipe,T.wipeQ,async()=>{const r=await call(F.code,{method:'DELETE'});if(!r.ok)throw Error(r.status);leave();shut()})})}
const tuiles=()=>dispatchEvent(new Event('famille'));

/* ---------- départ ---------- */
bar();
const inv=()=>{const m=location.hash.match(/famille=([^&]+)/);if(!m)return;history.replaceState(null,'',location.pathname+location.search);const c=clean(decodeURIComponent(m[1]));if(c.length!==CL)return;if(F){if(F.code!==c)toast(T.other)}else join(c)};
inv();addEventListener('hashchange',inv);
if(F){capture();soft();addEventListener('pageshow',e=>{if(e.persisted)soft()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)soft();else capture()});addEventListener('online',soft)}
else document.addEventListener('visibilitychange',()=>{if(F&&!document.hidden)soft()});
window.__famille={mix,mixFam,seal,unseal,clean,sync,get F(){return F}};
})();
