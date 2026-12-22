/* Shared multiplayer base: start screen, lobby, host-authoritative PeerJS rooms.
   A game passes: {id,title,sub,min,max,options,start(G),act(G,from,a,ctx),view(G,id),render(v,el,api),onLeave(G,id)} */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const COLORS=['#ff6b35','#ffd23f','#5fe0a0','#7ec8ff','#ff7eb6','#c39bff'];

/* Paare (Lobby-Karte „Paare“, gespeichert als Namen in G.opts.pairs = [[Person 1, Person 2], …]).
   mit: 'kreuz' = Spicy meist mit der Gegenposition im anderen Paar (Person 1 ↔ Person 2), 'partner' = meist eigener Partner, 'mix' = zufällig */
window.PAIR={
  find(G,id){const n=((G.players.find(p=>p.id===id)||{}).n||'').toLowerCase();for(const pr of G.opts.pairs||[]){const i=pr.findIndex(x=>x.toLowerCase()===n);if(i>=0)return{pr,i}}return null},
  idOf(G,name){const p=G.players.find(p=>p.n.toLowerCase()===String(name).toLowerCase()&&!p.left);return p?p.id:''},
  partner(G,id){const f=PAIR.find(G,id);return f?PAIR.idOf(G,f.pr[1-f.i]):''},
  cross(G,id){const f=PAIR.find(G,id);if(!f)return[];return(G.opts.pairs||[]).filter(pr=>pr!==f.pr).map(pr=>PAIR.idOf(G,pr[1-f.i])).filter(Boolean)},
  on(G){return(G.opts.pairs||[]).length>0},
  /* wer für {P} eingesetzt wird; others = aktive Mitspieler ohne id, fallback = Standardwahl des Spiels */
  CATS:['spicy','strip','party'],
  key:(G,a,b)=>[a,b].map(x=>(G.players.find(p=>p.id===x)||{}).n||'').map(x=>x.toLowerCase()).sort().join('|'),
  counts(G){if(!G.cc)G.cc=LS.get('party-cc',{});return G.cc},
  /* Kreuz-Paare ausgleichen: wie weit liegt das Kreuz-Paar von id hinter dem stärksten anderen? */
  lag(G,id){const cr=PAIR.cross(G,id);if(!cr.length||(G.opts.mit||'kreuz')!=='kreuz')return 0;const c=PAIR.counts(G);
    const mine=Math.min(...cr.map(x=>c[PAIR.key(G,id,x)]||0)),all=G.players.filter(p=>!p.left).flatMap(p=>PAIR.cross(G,p.id).map(x=>c[PAIR.key(G,p.id,x)]||0));
    return all.length?Math.max(...all)-mine:0},
  want(G,id){if(!PAIR.on(G))return false;const f=LS.get('party-first','');if(f&&(G.opts.mit||'kreuz')==='kreuz'){const y=PAIR.cross(G,id).find(x=>PAIR.key(G,id,x)===f);if(y&&(PAIR.heats(G)[f]||0)<3)return true}return PAIR.lag(G,id)>0},
  note(G,a,b){const c=PAIR.counts(G),k=PAIR.key(G,a,b);c[k]=(c[k]||0)+1;LS.set('party-cc',c)},
  pick(G,id,cat,others,fallback){const r=a=>a[Math.floor(Math.random()*a.length)];
    if(!PAIR.on(G)||!PAIR.CATS.includes(cat))return fallback;const pa=PAIR.partner(G,id),cr=PAIR.cross(G,id).filter(x=>others.includes(x)),x=Math.random(),m=G.opts.mit||'kreuz';
    if(m==='kreuz'&&cr.length){const c=PAIR.counts(G),lag=PAIR.lag(G,id),mine=Math.min(...cr.map(y=>c[PAIR.key(G,id,y)]||0));
      const lead=G.players.some(p=>!p.left&&PAIR.cross(G,p.id).some(y=>(c[PAIR.key(G,p.id,y)]||0)<mine));
      const pc=lag>0?.97:lead?.3:.7;
      const f=LS.get('party-first',''),fy=cr.find(y=>PAIR.key(G,id,y)===f);if(fy&&(PAIR.heats(G)[f]||0)<3&&x<.97)return fy;
      if(x<pc){const lo=cr.slice().sort((a,b)=>(c[PAIR.key(G,id,a)]||0)-(c[PAIR.key(G,id,b)]||0));return lo[0]}
      if(pa&&others.includes(pa)&&Math.random()<.6)return pa;const rest=others.filter(o=>!cr.includes(o));return rest.length?r(rest):fallback}
    if(m==='partner'&&pa&&others.includes(pa)&&x<.8)return pa;
    return fallback},
  /* Kuss-Leiter: Stufe einer Aufgabe aus dem Text (0 nichts, 1 Wange/Hand, 2 Hals/Körper, 3 Mund kurz, 4 Mund lang, 5 Zungenkuss/Knutschen).
     Gespeichert pro Namenspaar in localStorage 'party-heat' – gilt für alle Spiele und Kategorien. */
  HEAT:['Noch nichts','Wange & Hand','Hals & Schulter','Kuss auf den Mund','Langer Kuss','Zungenkuss'],
  heatOf(t){const s=String(t).toLowerCase();if(/^(verrate|erzähl|beschreib|frag|sag)|würdest|beinahe-kuss|ohne euch zu berühren/.test(s))return /beinahe/.test(s)?2:0;
    if(/zungenkuss|knutsch|mit der zunge|rummach/.test(s))return 5;
    const kiss=/kuss|küss|küsse|küsschen/.test(s);
    if(/langer kuss|langen kuss|lange auf den mund|lang auf den mund/.test(s)||(kiss&&/mund|lippen/.test(s)&&/sekunden lang|bis die runde|stopp|zählt/.test(s))||/küss \{p\} \d+ sekunden lang/.test(s))return 4;
    if(kiss&&/mund|lippen/.test(s)||/küss \{p\}[,.!]|küsst euch|beinahe-kuss|brüderschaft/.test(s))return 3;
    if(kiss&&/hals|nacken|schulter|schlüsselbein|ohr|bauch|rücken|oberschenkel|knie|seite|hüfte|genick|haut|stelle|wirbel|arm|bein|spur|wegküss/.test(s)||/beiß|puste|hauch/.test(s))return 2;
    if(kiss||/handkuss|luftkuss/.test(s))return 1;return 0},
  /* Abend-Uhr: gemeinsam für alle Spiele, beginnt beim ersten Spielstart (gilt 8 Stunden) */
  /* Spielzeit des Abends: läuft nur, solange gespielt wird (Lücken über 5 Min zählen nicht), nach 6 Std Pause neu */
  evening(){PAIR.mins();return Date.now()},
  mins(){const n=Date.now();let c=LS.get('party-t0',null);if(!c||typeof c!=='object')c={a:0,l:n};const gap=n-c.l;
    if(gap>6*3600000)c={a:0,l:n};else{if(gap<5*60000)c.a+=gap;c.l=n}
    if(!PAIR._w||Math.abs(n-PAIR._w)>5000){PAIR._w=n;LS.set('party-t0',c)}return c.a/60000},
  cap(){const m=PAIR.mins();return m<8?1:m<30?2:m<42?3:m<52?4:5},
  /* Höchste erlaubte Stufe für dieses Paar: Zeitplan, und ein „Zuerst dran“-Paar wird von den anderen nicht überholt */
  /* Pausen, damit es nicht auffällt: eine neue Stufe darf ein anderes Kreuz-Paar erst 10 Min nach dem ersten Paar bekommen,
     und nach einer Kuss-Aufgabe (ab Stufe 2) eines Paares gibt es für andere Paare 4 Min lang nur Harmloseres als das */
  GAP_NEW:10,GAP_ANY:4,
  capFor(G,a,b){let c=PAIR.cap();const f=LS.get('party-first',''),k=PAIR.key(G,a,b);
    if(PAIR.CROSSKEYS(G).includes(k)){const m=PAIR.mins(),ht=LS.get('party-ht',{}),mine=ht[k]||{};
      for(let L=2;L<=5;L++){if(mine[L]!=null)continue;const t=Object.entries(ht).filter(([k2])=>k2!==k&&PAIR.CROSSKEYS(G).includes(k2)).map(([,v])=>v[L]).filter(x=>x!=null);
        if(t.length&&m<Math.min(...t)+PAIR.GAP_NEW){c=Math.min(c,L-1);break}}
      const lk=LS.get('party-lk',null);if(lk&&lk.k!==k&&m-lk.m<PAIR.GAP_ANY)c=Math.min(c,Math.max(1,(lk.h||2)-1))}
    if(f&&f!==k&&PAIR.CROSSKEYS(G).includes(f)&&PAIR.CROSSKEYS(G).includes(k)){const hf=Math.ceil(PAIR.heats(G)[f]||0);if(hf<c)c=Math.min(c,Math.max(2,hf))}return c},
  /* Das „Zuerst dran“-Paar hat seinen ersten Kuss auf den Mund noch vor sich und der Zeitplan erlaubt ihn */
  urgent(G,id){if(!PAIR.on(G)||(G.opts.mit||'kreuz')!=='kreuz')return'';const f=LS.get('party-first',''),hh=PAIR.heats(G);
    if(f&&PAIR.cap()>=3){const y=PAIR.cross(G,id).find(x=>PAIR.key(G,id,x)===f);if(y&&(hh[f]||0)<3)return y}
    /* Nachzügler: liegt das eigene Kreuz-Paar beim Küssen hinter einem anderen und ist die nächste Stufe schon erlaubt, kommt erst der Kuss */
    for(const y of PAIR.cross(G,id)){const k=PAIR.key(G,id,y),H=Math.floor(hh[k]||0),C=PAIR.capFor(G,id,y);if(C>H&&H>=2&&(PAIR.CROSSKEYS(G).some(k2=>k2!==k&&Math.floor(hh[k2]||0)>H)||Math.random()<.6))return y}
    return''},
  CROSSKEYS(G){return G.players.flatMap(p=>PAIR.cross(G,p.id).map(x=>PAIR.key(G,p.id,x)))},
  heats(G){if(!G.hh)G.hh=LS.get('party-heat',{});return G.hh},
  heat(G,a,b){return Math.floor(PAIR.heats(G)[PAIR.key(G,a,b)]||0)},
  /* darf Aufgabe t zwischen id und pid kommen? Eigene Partner: immer. Sonst höchstens eine Stufe über dem Erreichten. */
  allowed(G,id,pid,t){if(!pid||pid===PAIR.partner(G,id))return true;return PAIR.heatOf(t)<=Math.min(PAIR.heat(G,id,pid)+1,PAIR.capFor(G,id,pid))},
  /* nach „Erledigt“: Stufe merken */
  done(G,id,card){if(!card||!card.hp||card.kind!=='p')return;const h=card.hl||0;if(h<1||card.hp===PAIR.partner(G,id))return;const H=PAIR.heats(G),k=PAIR.key(G,id,card.hp),cur=H[k]||0;
    {const ht=LS.get('party-ht',{});ht[k]=ht[k]||{};if(ht[k][h]==null){ht[k][h]=PAIR.mins();LS.set('party-ht',ht)}if(h>=2)LS.set('party-lk',{k,m:PAIR.mins(),h})}/* eine erledigte Aufgabe der nächsten Stufe = Stufe erreicht */if(h>Math.floor(cur)){H[k]=Math.min(h,Math.floor(cur)+1);LS.set('party-heat',H)}},
  tag(G,id,pid,card,raw){if(card&&pid&&card.kind==='p'){card.hp=pid;card.hl=PAIR.heatOf(raw)}return card},
  /* Auswahl mit Leiter: entfernt zu heiße Aufgaben, bevorzugt manchmal die nächste Stufe */
  ladder(G,id,pid,list,get){get=get||(x=>x);if(!pid||pid===PAIR.partner(G,id))return list;const H=PAIR.heat(G,id,pid),M=Math.min(H+1,PAIR.capFor(G,id,pid));
    const ok=list.filter(x=>!get(x).includes('{P}')||PAIR.heatOf(get(x))<=M);const nx=M>H?ok.filter(x=>get(x).includes('{P}')&&PAIR.heatOf(get(x))===M):[];
    const kk=PAIR.key(G,id,pid),hh=PAIR.heats(G),fk=LS.get('party-first','')===kk&&(hh[kk]||0)<3||PAIR.CROSSKEYS(G).includes(kk)&&PAIR.CROSSKEYS(G).some(k2=>k2!==kk&&Math.floor(hh[k2]||0)>H)||PAIR.CROSSKEYS(G).includes(kk)&&M>H&&Math.random()<.8;/* Nachzügler holt auf, und wer hinter dem Zeitplan liegt, bekommt meist die nächste Stufe */return nx.length&&(fk||Math.random()<.5)?nx:ok},
  /* wird aufgerufen, wenn eine Karte wirklich gezeigt wird: zählt Kreuz-Paare */
  used(G,id,pid){if(pid&&PAIR.on(G)&&PAIR.cross(G,id).includes(pid))PAIR.note(G,id,pid)},
  /* Strip-Aufgabe passend zur Kleidung. Gibt {text,pid} oder null. pickFn(lvlOk) wählt die Person. */
  body(G,id,others,fallback){if(!PROMPTS.body||!others.length)return null;const st=G.strip||{},me=st[id]||0;
    let pid=PAIR.pick(G,id,'strip',others,fallback);const ok=p=>PROMPTS.body.filter(b=>b.w==='p'?(st[p]||0)>=b.lvl:me>=b.lvl);
    const ok0=ok;const ok2=p=>ok0(p).filter(b=>PAIR.allowed(G,id,p,b.t));let L=ok2(pid);if(!L.length){const alt=others.filter(o=>ok2(o).length);if(!alt.length)return null;pid=alt[Math.floor(Math.random()*alt.length)];L=ok2(pid)}
    G.usedB=G.usedB||[];const top=Math.max(...L.map(b=>b.lvl));let L2=L.filter(b=>b.lvl>=top-1&&!G.usedB.includes(b.t));if(!L2.length)L2=L.filter(b=>!G.usedB.includes(b.t));if(!L2.length){G.usedB=[];L2=L}const b=L2[Math.floor(Math.random()*L2.length)];G.usedB.push(b.t);return{text:b.t,pid,hl:PAIR.heatOf(b.t)}},
  /* Paar-Karte zwischendurch für Spieler mit Partner */
  couple(G,id){return PAIR.on(G)&&!!PAIR.partner(G,id)&&!PAIR.want(G,id)&&Math.random()<.2}
};
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let AC=null,muted=LS.get('party-mute',false);
function sfx(k){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime;
  const tone=(f,d,type,v,at,f2)=>{at=at||0;const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t+at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+at+d);
    g.gain.setValueAtTime(v||.15,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(g).connect(AC.destination);o.start(t+at);o.stop(t+at+d+.02)};
  const noise=(d,v,at,fq)=>{const b=AC.createBuffer(1,Math.floor(AC.sampleRate*d),AC.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
    const s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=fq||1000;s.buffer=b;g.gain.value=v||.3;s.connect(fl).connect(g).connect(AC.destination);s.start(t+(at||0))};
  const S={click:()=>tone(600,.05,'square',.04),card:()=>noise(.09,.3,0,3500),turn:()=>{tone(660,.12,'sine',.12);tone(880,.16,'sine',.12,.12)},
    good:()=>{tone(523,.1,'triangle',.15);tone(659,.1,'triangle',.15,.1);tone(784,.2,'triangle',.15,.2)},bad:()=>tone(300,.32,'sawtooth',.07,0,140),
    win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.15,i*.13)),boom:()=>{noise(.7,.7,0,450);tone(120,.5,'sine',.3,0,40)},
    splash:()=>noise(.4,.25,0,1400),spin:()=>{for(let i=0;i<16;i++)tone(900,.03,'square',.035,i*i*.011)},pop:()=>tone(380,.09,'sine',.15,0,900),
    reveal:()=>{tone(392,.15,'triangle',.12);tone(523,.25,'triangle',.12,.15)},
    whoosh:()=>{const b=AC.createBuffer(1,Math.floor(AC.sampleRate*.35),AC.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/ch.length);
      const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(600,t);f.frequency.exponentialRampToValueAtTime(3200,t+.3);g.gain.value=.12;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start(t)},
    shuffle:()=>{for(let i=0;i<7;i++)noise(.05,.22,i*.045,4200)},
    coin:()=>{tone(988,.08,'square',.06);tone(1319,.25,'square',.06,.08)},
    tick:()=>tone(1500,.03,'square',.05),
    cheer:()=>{noise(1.2,.12,0,2500);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.5,'triangle',.08,.05*i))},
    drum:()=>{for(let i=0;i<10;i++)noise(.05,.15+i*.02,i*.06,900)},
    tap:()=>tone(440,.04,'sine',.06,0,660),
    error:()=>{tone(220,.12,'square',.06);tone(180,.2,'square',.06,.12)}};
  S[k]&&S[k]()}catch(e){}}

const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Konfetti / Funken */
function burst(opts){opts=opts||{};if(!opts.spark&&!opts.silent)sfx('coin');if(RM)return;const cv=document.getElementById('fx-canvas')||document.body.appendChild(Object.assign(document.createElement('canvas'),{id:'fx-canvas'}));
  const dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const cols=opts.colors||['#ff4d6d','#ffd166','#5fe0a0','#7ec8ff','#c39bff','#ffffff'],n=opts.n||150,ox=opts.x??W/2,oy=opts.y??H*.35,spark=opts.spark;
  const P=Array.from({length:n},()=>{const a=Math.random()*Math.PI*2,v=(spark?3:5)+Math.random()*(spark?5:9);return{x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(spark?1:6),r:spark?1.5+Math.random()*2:4+Math.random()*5,c:cols[Math.floor(Math.random()*cols.length)],rot:Math.random()*6,vr:Math.random()*.4-.2,life:1}});
  let t0=performance.now();cv._run=(cv._run||0)+1;const run=cv._run;
  (function f(t){if(run!==cv._run)return;const dt=Math.min(32,t-t0)/16;t0=t;g.clearRect(0,0,W,H);let alive=0;
    for(const p of P){p.vy+=.22*dt;p.vx*=.99;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.life-=(spark?.025:.006)*dt;if(p.life<=0||p.y>H+20)continue;alive++;
      g.globalAlpha=Math.max(0,Math.min(1,p.life*1.5));g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.rot);if(spark){g.beginPath();g.arc(0,0,p.r,0,7);g.fill()}else g.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);g.restore()}
    if(alive)requestAnimationFrame(f);else g.clearRect(0,0,W,H)})(t0)}
function confetti(){sfx('cheer');burst({n:180});setTimeout(()=>burst({n:120,x:innerWidth*.2,y:innerHeight*.4}),250);setTimeout(()=>burst({n:120,x:innerWidth*.8,y:innerHeight*.4}),450)}
function shake(el){if(!el||RM)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
/* 3D-Hand: cards = [{id, html, ok}] ; onPlay(id, rect) */
let handSel=null,flyRect=null,flyId=null,landed=new Set(),prevHand=null;
function hand(box,cards,onPlay,o){o=o||{};const cw=o.cw||Math.max(58,Math.min(84,box.clientWidth/5.2||70));
  box.classList.add('fan');box.classList.toggle('dim',!!o.dim);box.style.setProperty('--cw',cw+'px');box.style.height=(cw*1.45+58)+'px';
  if(handSel&&!cards.some(c=>c.id===handSel&&c.ok))handSel=null;
  box.innerHTML=cards.map(c=>`<div class="slot${c.ok?' ok':''}${c.id===handSel?' sel':''}" data-hid="${c.id}" style="--w:${cw}px">${c.html}</div>`).join('');
  const slots=[...box.children],n=slots.length,W=box.clientWidth||340;
  const spread=Math.min(44,n*5.5),step=n>1?spread/(n-1):0,gap=n>1?Math.max(10,Math.min(cw*.62,(W-cw*2.1)/(n-1))):0;
  slots.forEach((s,i)=>{const k=i-(n-1)/2,a=k*step;s.style.setProperty('--fx',(k*gap)+'px');s.style.setProperty('--fy',(Math.abs(a)*.55+k*k*.15)+'px');s.style.setProperty('--fr',a+'deg');s.style.zIndex=i+1;
    s.querySelectorAll('button').forEach(b=>{b.disabled=false;b.tabIndex=-1});
    s.onclick=e=>{e.preventDefault();const id=+s.dataset.hid,c=cards.find(c=>c.id===id);
      if(!c.ok){s.classList.remove('no');void s.offsetWidth;s.classList.add('no');sfx('bad');if(o.why)toast(o.why);return}
      if(handSel===id||o.direct){const r=s.firstElementChild.getBoundingClientRect();flyRect=r;flyId=id;handSel=null;sfx('card');onPlay(id,r)}
      else{handSel=id;slots.forEach(x=>x.classList.toggle('sel',+x.dataset.hid===id));sfx('click');const h=box.parentElement&&box.parentElement.querySelector('.handhint');if(h)h.textContent='Nochmal tippen zum Ausspielen'}}});
  // Neigung beim Ziehen über die gewählte Karte
  box.onpointermove=e=>{const s=box.querySelector('.slot.sel');if(!s)return;const r=s.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    s.style.setProperty('--ty',(px*22)+'deg');s.style.setProperty('--tx',(-py*18)+'deg');s.style.setProperty('--gx',(100-(px+.5)*90)+'%')};
  box.onpointerleave=()=>{const s=box.querySelector('.slot.sel');if(s){s.style.removeProperty('--ty');s.style.removeProperty('--tx');s.style.removeProperty('--gx')}};
  // Austeilen / Ziehen animieren
  const ids=cards.map(c=>c.id),prev=prevHand;prevHand=ids;
  if(!RM&&prev){const fresh=ids.filter(id=>!prev.includes(id)),deal=fresh.length>=3;
    fresh.forEach((id,j)=>{const s=box.querySelector(`[data-hid="${id}"]`);if(!s)return;const el=s.firstElementChild;
      let fr=null;if(o.from&&!deal){const r=el.getBoundingClientRect();fr=`translate(${o.from.left+o.from.width/2-(r.left+r.width/2)}px,${o.from.top+o.from.height/2-(r.top+r.height/2)}px) rotate(-10deg) scale(${o.from.width/r.width})`}
      el.animate(deal?[{transform:'translateY(-260px) rotate(-25deg) scale(.5)',opacity:0},{transform:'none',opacity:1}]:[{transform:fr||'translate(-40px,-220px) rotate(14deg) scale(.7)',opacity:fr?1:.2},{transform:'none',opacity:1}],
        {duration:deal?480:420,delay:deal?j*55:0,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})});
    if(fresh.length&&!deal)sfx('card');if(deal)sfx('shuffle')}
  const hint=box.parentElement&&box.parentElement.querySelector('.handhint');if(hint&&!handSel)hint.textContent=o.hint||'';
}
function resetHand(deal){prevHand=deal?[]:null;handSel=null}
/* Karte auf dem Tisch landen lassen (eigene fliegt aus der Hand, fremde fällt ein) */
function land(el,id,from,mid){if(!el||landed.has(id))return;landed.add(id);if(landed.size>400)landed=new Set([id]);if(RM)return;
  if(flyId===(mid??id)&&flyRect){const r=el.getBoundingClientRect(),dx=flyRect.left+flyRect.width/2-(r.left+r.width/2),dy=flyRect.top+flyRect.height/2-(r.top+r.height/2),sc=flyRect.width/r.width;
    el.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(-8deg)`},{transform:'translateY(-14px) scale(1.06) rotate(3deg)',offset:.75},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});flyId=null;flyRect=null}
  else el.animate([{transform:`translate(${from==='left'?-120:from==='right'?120:0}px,${from==='bottom'?160:-150}px) rotate(${Math.random()*40-20}deg) scale(1.25)`,opacity:0},{transform:'scale(1.04)',opacity:1,offset:.8},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})}
/* Karte als Overlay von A nach B fliegen lassen */
let lastWh=0;function fly(html,from,to,o){o=o||{};if(RM||!from||!to||!to.width)return Promise.resolve();const nw=performance.now();if(nw-lastWh>140){lastWh=nw;setTimeout(()=>sfx('whoosh'),o.delay||0)}const d=document.createElement('div');d.className='flyer';d.innerHTML=html;
  Object.assign(d.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});d.style.setProperty('--w',to.width+'px');document.body.appendChild(d);
  const dx=from.left+from.width/2-(to.left+to.width/2),dy=from.top+from.height/2-(to.top+to.height/2),sc=Math.max(.2,from.width/to.width),r0=o.r0??(Math.random()*40-20);
  const an=d.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(${r0}deg)`,opacity:o.fade0?0:1},{transform:`translate(${dx*.45}px,${dy*.45-50}px) scale(${(sc+1)/2*1.15}) rotate(${r0/2}deg)`,offset:.5,opacity:1},{transform:`rotate(${o.r1||0}deg)`,opacity:o.fade1?0:1}],
    {duration:o.d||560,delay:o.delay||0,easing:'cubic-bezier(.3,.7,.2,1)',fill:'both'});
  return an.finished.then(()=>d.remove(),()=>d.remove())}
function takeFly(){const r=flyRect,id=flyId;flyRect=null;flyId=null;return r?{rect:r,id}:null}
/* Sitzplätze am Tisch: others = [{id,n,c,count,on,out,tag}] im Uhrzeigersinn ab links */
function seats(others,o){o=o||{};const k=others.length;return others.map((p,i)=>{const th=(k===1?90:160-i*(140/(k-1)))*Math.PI/180,x=Math.max(20,Math.min(80,50+44*Math.cos(th))),y=(o.cy||62)-46*Math.sin(th);
  const m=Math.min(p.count||0,9),fan=Array.from({length:m},(_,j)=>`<i style="transform:rotate(${(j-(m-1)/2)*(m>5?8:11)}deg)"></i>`).join('');
  return`<div class="seat2${p.on?' on':''}${p.out?' out':''}" data-seat="${esc(p.id)}" style="left:${x}%;top:${y}%"><div class="minifan">${fan}</div><div class="nm"><span class="ava" style="--pc:${esc(p.c)}">${esc((p.n||'?').charAt(0).toUpperCase())}</span>${esc(p.n)}<small>${p.count??''}</small>${p.tag?`<span class="tag2">${esc(p.tag)}</span>`:''}</div></div>`}).join('')}
window.FX={burst,confetti,shake,hand,resetHand,land,fly,takeFly,seats};

/* ---------- Hintergrundmusik (live erzeugt, kein Download) ---------- */
const MUSIC=(()=>{let on=LS.get('party-music',true),theme=null,ctx=null,out=null,timer=null,step=0,next=0,bar=0;
  const mf=m=>440*Math.pow(2,(m-69)/12);
  const T={
    lounge:{bpm:92,prog:[[50,53,57,60],[43,47,50,53],[48,52,55,59],[45,49,52,55]],st:'lounge'},
    mystic:{bpm:64,prog:[[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,56]],st:'mystic'},
    club:{bpm:118,prog:[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],st:'club'},
    warm:{bpm:100,prog:[[48,55,60,64],[43,50,55,59],[45,52,57,60],[41,48,53,57]],st:'warm'},
    show:{bpm:124,prog:[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],st:'show'},
    noir:{bpm:78,prog:[[45,52,57,60],[41,48,53,57],[45,52,57,60],[40,47,52,56]],st:'noir'},
    sea:{bpm:68,prog:[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]],st:'sea'},
    paper:{bpm:104,prog:[[48,55,60,64],[41,48,53,57],[43,50,55,59],[48,55,60,64]],st:'paper'}};
  function env(g,t,a,d,v){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  function osc(type,f,t,a,d,v,dest,det){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;if(det)o.detune.value=det;env(g,t,a,d,v);o.connect(g).connect(dest||out);o.start(t);o.stop(t+a+d+.05)}
  let nb=null;function noiseBuf(){if(nb)return nb;nb=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;return nb}
  function nz(t,d,v,fq,type){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf();f.type=type||'highpass';f.frequency.value=fq;env(g,t,.002,d,v);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+d+.05)}
  const kick=(t,v)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);env(g,t,.003,.28,v||.5);o.connect(g).connect(out);o.start(t);o.stop(t+.35)};
  const hat=(t,v,d)=>nz(t,d||.04,v||.08,7000),snare=(t,v)=>{nz(t,.16,v||.18,1500,'bandpass');osc('triangle',190,t,.002,.1,(v||.18)*.6)},clap=(t,v)=>{[0,.012,.024].forEach(x=>nz(t+x,.09,v||.15,1200,'bandpass'))};
  const pad=(ns,t,d,v,cut)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut||900;f.connect(out);ns.forEach(n=>{osc('sawtooth',mf(n),t,d*.35,d*.7,v||.022,f,-7);osc('sawtooth',mf(n),t,d*.35,d*.7,v||.022,f,7)})};
  const pluck=(n,t,v,d)=>{osc('triangle',mf(n),t,.004,d||.3,v||.07);osc('sine',mf(n+12),t,.004,(d||.3)*.6,(v||.07)*.4)};
  const bell=(n,t,v)=>{osc('sine',mf(n),t,.004,1.4,v||.05);osc('sine',mf(n)*2.76,t,.002,.5,(v||.05)*.35)};
  const bass=(n,t,d,v)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=420;f.connect(out);osc('triangle',mf(n),t,.01,d,v||.16,f);osc('sine',mf(n),t,.01,d,(v||.16)*.8,f)};
  const keys=(ns,t,v,d)=>ns.forEach(n=>{osc('triangle',mf(n+12),t,.005,d||.35,v||.03);osc('sine',mf(n+24),t,.005,(d||.35)*.5,(v||.03)*.3)});
  function play(s,t,sp){const th=T[theme],ch=th.prog[bar%th.prog.length],r=ch[0],b=s%16,beat=b%4===0,q=Math.floor(b/4);
    switch(th.st){
      case 'lounge':if(b%2===0)hat(t,.035,.06);if(b===4||b===12)nz(t,.18,.05,2500,'bandpass');if(b===0||b===8)kick(t,.25);if(beat)bass([r,r+4,r+7,r+10][q]-12,t,sp*3.5,.14);if(b===6||b===14)keys(ch,t,.028,.3);if(b===0)pad(ch,t,sp*16,.012,700);break;
      case 'mystic':if(b===0)pad(ch,t,sp*16,.02,1100);if(b%2===0&&Math.random()<.75)bell(ch[(b/2+bar)%4]+12+(Math.random()<.3?12:0),t,.035);if(b===0)bass(r-12,t,sp*14,.12);break;
      case 'club':if(beat)kick(t,.42);if(b%4===2)hat(t,.09,.05);if(b===4||b===12)clap(t,.12);if(b%2===0)bass((b%4===2?r:r-12),t,sp*1.6,.15);if(b===0)pad(ch,t,sp*16,.014,1400);if(b%2===1)pluck(ch[(b>>1)%4]+12,t,.03,.15);break;
      case 'warm':if(b%2===0)pluck(ch[(b/2)%4]+(b%8===6?12:0),t,.08,.5);if(b%1===0)hat(t,.02,.03);if(b===0)kick(t,.2);if(b===0||b===8)bass(r-12,t,sp*7,.13);break;
      case 'show':if(b===0||b===8)kick(t,.4);if(b===4||b===12)snare(t,.16);if(b%2===0)hat(t,.06);if(b%2===0)bass(b%4===0?r-12:r-5,t,sp*1.5,.15);if(b%4===2)keys(ch,t,.032,.2);if(b===14)clap(t,.08);break;
      case 'noir':if(b===0)pad([r-12,r,r+3],t,sp*16,.02,500);if(b===0||b===3)kick(t,b?.2:.32);if(beat)hat(t,.03,.02);if(b===10&&bar%2)bell(r+13,t,.03);break;
      case 'sea':if(b===0)pad(ch,t,sp*16,.018,800);if(b===0&&bar%2===0)bell(r+24,t,.045);if(b===0)bass(r-12,t,sp*15,.1);if(b===8)nz(t,.9,.02,600,'lowpass');break;
      case 'paper':if(b%4===0||b%4===3)keys(ch,t,.03,.25);if(b%2===0)hat(t,.025,.03);if(b===0||b===8)kick(t,.22);if(b===0||b===8)bass(r-12,t,sp*6,.12);if(b%4===2)pluck(ch[3]+12,t,.04,.2);break}}
  function tick(){if(!ctx||!theme)return;const th=T[theme],sp=60/th.bpm/4;while(next<ctx.currentTime+.15){play(step,next,sp);step++;if(step%16===0)bar++;next+=sp}}
  function start(){if(!on||!theme)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
    if(!out){const comp=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=0;out.connect(comp).connect(ctx.destination)}
    out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(.55,ctx.currentTime,.6);
    if(!timer){next=ctx.currentTime+.1;timer=setInterval(tick,40)}}catch(e){}}
  function stop(){if(out&&ctx)out.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>{if(!on){clearInterval(timer);timer=null}},700)}
  function set(t){theme=t;if(on)start()}
  function toggle(){on=!on;LS.set('party-music',on);on?start():stop();return on}
  const unlock=()=>{if(on&&theme)start()};['pointerdown','keydown'].forEach(e=>document.addEventListener(e,unlock,{once:false,passive:true}));
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():on&&ctx.resume()});
  function mount(t,o){set(t);o=o||{};const b=document.createElement('button');b.className='musicbtn';b.setAttribute('aria-label','Musik an oder aus');
    const draw=()=>{b.innerHTML=on?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/></svg>'};
    draw();b.onclick=e=>{e.stopPropagation();toggle();draw()};Object.assign(b.style,{position:'fixed',bottom:'calc(88px + env(safe-area-inset-bottom))',right:'12px',zIndex:30,width:'42px',height:'42px',minHeight:'42px',padding:0,borderRadius:'50%',display:'grid',placeItems:'center'});document.body.appendChild(b)}
  return{set,toggle,start,stop,mount,get on(){return on}}})();
window.MUSIC=MUSIC;
window.esc=esc;window.toast=toast;window.shuffle=shuffle;window.sfx=sfx;window.LSget=LS.get;window.LSset=LS.set;

window.Party=function(cfg){
  const $=s=>document.querySelector(s),app=$('#app'),dock=$('#dock');
  const PFX='lxparty-'+cfg.id+'-';
  let peer=null,isHost=false,myId='',code='',conns=new Map(),hostConn=null,G=null,wake=null,solo=false,focus='';

  async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible')wake=await navigator.wakeLock.request('screen')}catch(e){}}
  document.addEventListener('visibilitychange',()=>{if(peer)keepAwake()});
  function setDock(h){dock.classList.toggle('hide',!h);dock.firstElementChild.innerHTML=h||''}
  function newCode(){const a='ABCDEFGHJKLMNPRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}

  /* ---------- start screen ---------- */
const IC={"snd": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 9v6h4l5 4V5L8 9z\"/><path d=\"M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13\"/></svg>", "mut": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 9v6h4l5 4V5L8 9z\"/><path d=\"M17 9l5 6M22 9l-5 6\"/></svg>", "out": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4\"/><path d=\"M10 16l-4-4 4-4M6 12h10\"/></svg>", "shr": "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12M7 8l5-5 5 5\"/><path d=\"M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6\"/></svg>", "mus": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M9 18V5l11-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/></svg>", "mus0": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M9 18V5l11-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/><path d=\"M3 3l18 18\"/></svg>"};
  function startScreen(){
    const hero=cfg.hero||`<div class="orn"><i style="--r:-16deg;--x:-56px;--d:0s"></i><i style="--r:3deg;--x:0px;--d:.4s"></i><i style="--r:18deg;--x:56px;--d:.8s"></i></div>`;
    app.innerHTML=`<a class="back" href="../">‹ Alle Spiele</a>
    <header class="hero">${hero}<h1 class="gtitle">${cfg.title}</h1><p class="sub">${cfg.sub}</p></header>
    <div class="card glass">
      <label for="pname">Dein Name</label><div class="namefield"><span class="ava" id="pava" style="--pc:var(--acc)">?</span><input type="text" id="pname" maxlength="16" autocomplete="nickname" placeholder="z. B. Leon"></div>
      <button class="pri big" id="create">Neues Spiel erstellen</button>
      <div class="or"><span>oder mit Code beitreten</span></div>
      <div class="joinrow"><input type="text" id="joincode" class="codein" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off" spellcheck="false"><button id="join">Beitreten</button></div>
      ${cfg.bot?'<div class="or"><span>oder alle an einem Handy</span></div><button class="soft big" id="solo">📱 Ein Handy für alle</button><p class="status center" style="margin:8px 0 0">Das Handy liegt in der Mitte und wandert reihum. Braucht keine Verbindung zu anderen Handys.</p>':''}
    </div>
    <p class="status center" id="conn">${window.Peer?'Kein Login nötig – Freunde öffnen diese Seite und geben deinen Code ein.':'Die Verbindungs-Bibliothek konnte nicht geladen werden – bitte Internet prüfen und neu laden.'}</p>
    ${cfg.rules?`<details class="card rules"><summary>Spielregeln</summary>${cfg.rules}</details>`:''}`;
    const pv=()=>{const n=$('#pname').value.trim();$('#pava').textContent=(n.charAt(0)||'?').toUpperCase()};$('#pname').addEventListener('input',pv);setTimeout(pv);
    setDock('');
    $('#pname').value=LS.get('party-name',LS.get('slf-name',LS.get('svk-name','')));
    const name=()=>{const n=$('#pname').value.trim().slice(0,16);if(!n){toast('Bitte gib zuerst deinen Namen ein');$('#pname').focus();return''}LS.set('party-name',n);return n};
    $('#create').onclick=()=>{const n=name();if(n)enter(newCode(),true,n)};
    const so=$('#solo');if(so)so.onclick=()=>{const n=name();if(!n)return;solo=true;isHost=true;myId='me';code='';hostSetup(n);keepAwake()};
    $('#join').onclick=()=>{const n=name();const c=$('#joincode').value.trim().toUpperCase();if(!n)return;if(!/^[A-Z0-9]{4}$/.test(c)){toast('Der Code hat 4 Zeichen');return}enter(c,false,n)};
  }

  async function enter(c,host,name){
    const btns=[$('#create'),$('#join')];btns.forEach(b=>b.disabled=true);$('#conn').textContent='Verbinde …';let tries=0;isHost=host;
    while(true){code=c;try{await connect(c,host,name);break}catch(e){if(host&&e.message==='taken'&&tries++<4){c=newCode();continue}
      btns.forEach(b=>b.disabled=false);const m=e.message==='taken'?'Bitte nochmal versuchen':e.message;$('#conn').textContent=m;toast(m);return}}
    code=c;keepAwake();
    if(!isHost){app.innerHTML=header()+'<div class="card"><h2>Verbunden</h2><p class="sub">Warte auf den Host …</p></div>';bindHeader()}
  }

  /* ---------- networking ---------- */
  function connect(c,host,name){return new Promise((res,rej)=>{
    const id=PFX+c.toLowerCase(),p=host?new Peer(id):new Peer();let done=false;
    const fail=m=>{if(done)return;done=true;try{p.destroy()}catch(e){}rej(new Error(m))};
    const to=setTimeout(()=>fail(host?'Server nicht erreichbar':'Spiel nicht gefunden – stimmt der Code und ist der Host online?'),12000);
    p.on('error',e=>{const t=e&&e.type;if(t==='unavailable-id')fail('taken');else if(t==='peer-unavailable')fail('Spiel nicht gefunden – stimmt der Code und ist der Host online?');else if(!done)fail('Verbindung fehlgeschlagen')});
    p.on('disconnected',()=>{try{p.reconnect()}catch(e){}});
    p.on('open',pid=>{myId=pid;
      if(host){done=true;clearTimeout(to);peer=p;
        hostSetup(name);
        p.on('connection',cn=>{cn.on('open',()=>{conns.set(cn.peer,cn)});cn.on('data',d=>handle(cn.peer,d));
          let g=false;const gone=()=>{if(g)return;g=true;conns.delete(cn.peer);leave(cn.peer)};cn.on('close',gone);cn.on('error',gone)});
        res()}
      else{hostConn=p.connect(id,{reliable:true});
        hostConn.on('open',()=>{done=true;clearTimeout(to);peer=p;hostConn.send({t:'join',n:name});res()});
        hostConn.on('data',d=>{if(d&&d.t==='v'&&d.v)render(d.v);else if(d&&d.t==='err')toast(String(d.m))});
        hostConn.on('close',()=>{if(done){toast('Verbindung zum Host verloren');app.innerHTML=header()+'<div class="card"><h2>Verbindung verloren</h2><p class="sub">Der Host ist nicht mehr erreichbar. Tritt mit einem neuen Code wieder bei.</p></div>';setDock('');bindHeader()}})}})})}

  function hostSetup(name){const opts={};(cfg.options||[]).forEach(o=>{let v=LS.get('party-opt-'+cfg.id+'-'+o.k,o.def);if(o.multi&&(!Array.isArray(v)||!v.every(x=>o.choices.some(c=>c[0]===x))||!v.length))v=o.def;if(!o.multi&&!o.choices.some(c=>c[0]===v))v=o.def;opts[o.k]=v});
    if(cfg.pairs){opts.mit=LS.get('party-mit','kreuz');const pp=LS.get('party-pairs',[]);opts.pairs=Array.isArray(pp)?pp.filter(p=>Array.isArray(p)&&p.length===2):[]}
    G={ph:'lobby',players:[],opts};handle(myId,{t:'join',n:name})}
  /* Spieler an diesem Handy: Wer gerade etwas tun muss, erkennt das Spiel an cfg.bot(G,id) */
  const locals=()=>G?G.players.filter(p=>(p.id===myId||p.loc)&&!p.left).map(p=>p.id):[myId];
  const pending=id=>{try{return!!cfg.bot(G,id)}catch(e){return false}};
  function pickFocus(){if(!isHost||!G||G.ph!=='play'||!cfg.bot)return myId;const L=locals();if(L.length<2)return myId;
    if(focus&&L.includes(focus)&&pending(focus))return focus;return L.find(pending)||myId}
  function reply(to,m){if(to===myId||(P(to)||{}).loc)toast(m.m);else{const c=conns.get(to);try{c&&c.send(m)}catch(e){}}}
  const P=id=>G.players.find(p=>p.id===id);
  function viewFor(id){return{ph:G.ph,code,host:G.players[0]&&G.players[0].id,opts:G.opts,
    players:G.players.map(p=>({id:p.id,n:p.n,c:p.c,left:!!p.left,bot:!!p.bot,loc:!!p.loc})),game:G.ph==='lobby'?null:cfg.view(G,id)}}
  function push(){if(!isHost||!G)return;conns.forEach((c,id)=>{try{c.open&&c.send({t:'v',v:viewFor(id)})}catch(e){}});const f0=focus;focus=pickFocus();if(focus!==f0&&f0)window._open=false;render(viewFor(focus||myId));scheduleBots()}
  const BOTN=['Anna','Ben','Clara','Dave','Emma','Finn','Greta','Hugo','Ida'];let botT=null,botK;
  function nextBot(){for(const b of G.players.filter(p=>p.bot&&!p.left)){let a=null;try{a=cfg.bot(G,b.id)}catch(e){console.error(e)}if(a)return{id:b.id,a}}return null}
  /* Bot-Aktion darf _w (Wartezeit in ms) und _k (Schlüssel der Situation) enthalten: Ändert sich _k vorher, wird neu geplant. */
  function scheduleBots(){if(!isHost||!G||!cfg.bot)return;
    if(G.ph==='lobby'){clearTimeout(botT);botT=null;return}
    if(botT&&botK===undefined)return;
    const n=nextBot();if(botT){if(n&&n.a._k===botK)return;clearTimeout(botT);botT=null}
    if(!n)return;botK=n.a._k;
    botT=setTimeout(()=>{botT=null;if(!G||G.ph==='lobby')return;let a2=null;try{a2=cfg.bot(G,n.id)}catch(e){}if(a2)handle(n.id,{t:'act',a:a2});else scheduleBots()},(n.a._w??cfg.botDelay??900)+Math.random()*600)}
  const ctx={push,later(fn,ms){setTimeout(()=>{if(G){fn();push()}},ms)},P:id=>P(id)};

  function handle(from,d){if(!isHost||!d||typeof d!=='object'||!G)return;const me=P(from);
    if(d.t==='join'){if(me)return;if(G.ph!=='lobby'&&!cfg.lateJoin){reply(from,{t:'err',m:'Das Spiel läuft schon – warte auf die nächste Runde'});return}
      if(G.players.length>=cfg.max){reply(from,{t:'err',m:'Das Spiel ist voll (max. '+cfg.max+')'});return}
      const used=G.players.map(p=>p.c);G.players.push({id:from,n:String(d.n||'Spieler').slice(0,16),c:COLORS.find(c=>!used.includes(c))||COLORS[0]});if(G.ph!=='lobby'&&cfg.onJoin)cfg.onJoin(G,from,ctx);push();return}
    if(!me||d.t!=='act'||!d.a||typeof d.a!=='object')return;const a=d.a;
    if(a.t==='_start'){if(from!==myId||G.ph!=='lobby')return;if(G.players.length<cfg.min){toast('Mindestens '+cfg.min+' Spieler');return}
      G={ph:'play',players:G.players,opts:G.opts};cfg.start(G,ctx);push();return}
    if(a.t==='_opt'){if(from!==myId||G.ph!=='lobby')return;const o=(cfg.options||[]).find(o=>o.k===a.k);if(!o)return;
      if(o.multi){if(!Array.isArray(a.v)||!a.v.length||!a.v.every(x=>o.choices.some(c=>c[0]===x)))return}else if(!o.choices.some(c=>c[0]===a.v))return;
      G.opts[a.k]=a.v;LS.set('party-opt-'+cfg.id+'-'+a.k,a.v);push();return}
    if(a.t==='_addbot'){if(from!==myId||G.ph!=='lobby'||!cfg.bot)return;if(G.players.length>=cfg.max){toast('Das Spiel ist voll');return}
      const used=G.players.map(p=>p.c),nb=G.players.filter(p=>p.bot).map(p=>p.n),name=BOTN.find(n=>!nb.includes('Bot '+n))||'Bot';
      G.players.push({id:'bot-'+Math.random().toString(36).slice(2,8),n:'Bot '+name,bot:true,c:COLORS.find(c=>!used.includes(c))||COLORS[0]});sfx('pop');push();return}
    if(a.t==='_mit'){if(from!==myId||G.ph!=='lobby'||!['kreuz','partner','mix'].includes(a.v))return;G.opts.mit=a.v;push();return}
    if(a.t==='_pairs'){if(from!==myId||G.ph!=='lobby'||!cfg.pairs)return;const v=a.v;if(!Array.isArray(v)||v.length>6||!v.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'&&x.trim()&&x.length<=16)&&p[0].toLowerCase()!==p[1].toLowerCase()))return;
      const all=v.flat().map(x=>x.toLowerCase());if(new Set(all).size!==all.length){toast('Jeder kann nur in einem Paar sein');return}
      G.opts.pairs=v.map(p=>p.map(x=>x.trim()));LS.set('party-pairs',G.opts.pairs);push();return}
    if(a.t==='_addp'){if(from!==myId||G.ph!=='lobby'||!cfg.bot)return;if(G.players.length>=cfg.max){toast('Das Spiel ist voll');return}
      const used=G.players.map(p=>p.c),n=String(a.n||'').trim().slice(0,16);if(!n){toast('Bitte einen Namen eingeben');return}
      if(G.players.some(p=>p.n.toLowerCase()===n.toLowerCase())){toast('Den Namen gibt es schon');return}
      G.players.push({id:(a.bot?'bot-':'loc-')+Math.random().toString(36).slice(2,8),n,bot:!!a.bot,loc:!a.bot,c:COLORS.find(c=>!used.includes(c))||COLORS[0]});sfx('pop');push();return}
    if(a.t==='_rmbot'){if(from!==myId||G.ph!=='lobby')return;G.players=G.players.filter(p=>!((p.bot||p.loc)&&p.id===a.id));push();return}
    if(a.t==='_lobby'){if(from!==myId)return;G={ph:'lobby',players:G.players.filter(p=>!p.left),opts:G.opts};push();return}
    if(G.ph==='lobby')return;
    const err=cfg.act(G,from,a,ctx);if(typeof err==='string'&&err)reply(from,{t:'err',m:err});push()}

  function leave(id){if(!G)return;const p=P(id);if(!p)return;
    if(G.ph==='lobby')G.players=G.players.filter(x=>x.id!==id);else{p.left=true;cfg.onLeave&&cfg.onLeave(G,id,ctx)}
    toast(p.n+' hat das Spiel verlassen');push()}

  function act(a){if(isHost)handle(a&&String(a.t).startsWith('_')?myId:(focus||myId),{t:'act',a});else if(hostConn&&hostConn.open)hostConn.send({t:'act',a});else toast('Keine Verbindung zum Host')}

  /* ---------- rendering ---------- */
  function header(){if(solo)return`<div class="topbar"><span class="codepill" style="pointer-events:none"><span>📱 Ein Handy</span></span>
      <div class="tb">${cfg.music?`<button class="ghost" id="music" aria-label="Musik an oder aus">${MUSIC.on?IC.mus:IC.mus0}</button>`:''}<button class="ghost" id="mute" aria-label="Ton an oder aus">${muted?IC.mut:IC.snd}</button><button class="ghost" id="leave" aria-label="Spiel verlassen">${IC.out}</button></div></div>`;
    const tiles=[...String(code||'····')].map(ch=>`<b>${esc(ch)}</b>`).join('');
    return`<div class="topbar"><button class="codepill" id="share" aria-label="Code teilen"><span>Code</span><span class="tiles">${tiles}</span>${IC.shr}</button>
      <div class="tb">${cfg.music?`<button class="ghost" id="music" aria-label="Musik an oder aus">${MUSIC.on?IC.mus:IC.mus0}</button>`:''}<button class="ghost" id="mute" aria-label="Ton an oder aus">${muted?IC.mut:IC.snd}</button><button class="ghost" id="leave" aria-label="Spiel verlassen">${IC.out}</button></div></div>`}
  function bindHeader(){const mu=$('#music');if(mu)mu.onclick=()=>{const o=MUSIC.toggle();mu.innerHTML=o?IC.mus:IC.mus0};
const l=$('#leave');if(l)l.onclick=()=>{try{peer&&peer.destroy()}catch(e){}location.reload()};
    const m=$('#mute');if(m)m.onclick=()=>{muted=!muted;LS.set('party-mute',muted);m.innerHTML=muted?IC.mut:IC.snd;if(!muted)sfx('click')};
    const sh=$('#share');if(sh)sh.onclick=async()=>{const url=location.href.split('#')[0],text=`Spiel mit bei ${cfg.title}! Code: ${code}`;
      try{if(navigator.share){await navigator.share({title:cfg.title,text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
      try{await navigator.clipboard.writeText(text+' '+url);toast('Einladung kopiert – einfach in den Chat einfügen')}catch(e){toast('Code: '+code)}}}

  function render(v){
    const fid=isHost&&focus?focus:myId,me=v.players.find(p=>p.id===fid);
    if(!me){app.innerHTML=header()+'<div class="card"><h2>Kein Platz</h2><p class="sub">Das Spiel läuft schon oder ist voll.</p></div>';setDock('');bindHeader();return}
    if(v.ph==='lobby'){renderLobby(v);bindHeader();return}
    const keepY=window.scrollY;
    if(!$('#gamebox')){app.innerHTML=header()+'<div id="passbar"></div><div id="gamebox"></div>';bindHeader()}
    const multi=isHost&&locals().length>1,pb=$('#passbar');
    if(pb)pb.innerHTML=multi?`<div class="passbar" style="--pc:${esc(me.c)}"><span class="ava">${esc(me.n.charAt(0).toUpperCase())}</span><span>Handy bei <b>${esc(me.n)}</b></span></div>`:'';
    if(multi&&cfg.secret&&window._shown!==fid){if(window._shown===fid+'#')return;window._shown=fid;
      $('#gamebox').innerHTML=`<div class="card pass"><span class="ava big" style="--pc:${esc(me.c)}">${esc(me.n.charAt(0).toUpperCase())}</span><h2>Gib das Handy an ${esc(me.n)}</h2><p class="sub">Die anderen schauen kurz weg.</p></div>`;
      setDock(`<button class="pri" id="iam">Ich bin ${esc(me.n)}</button>`);sfx('turn');$('#iam').onclick=()=>{sfx('click');window._shown=fid;render(v)};window._shown=fid+'#';return}
    const gb=$('#gamebox');gb.style.minHeight=gb.offsetHeight+'px';
    cfg.render(v.game,gb,{act,me:fid,isHost,players:v.players,dock:setDock,toLobby:()=>act({t:'_lobby'}),P:id=>v.players.find(p=>p.id===id)});
    if(Math.abs(window.scrollY-keepY)>2)window.scrollTo(0,keepY);requestAnimationFrame(()=>{gb.style.minHeight=''});
  }
  function renderLobby(v){
    const ok=v.players.length>=cfg.min;if(window._pc!==undefined&&v.players.length>window._pc)sfx('pop');window._pc=v.players.length;
    app.innerHTML=header()+`
    ${solo?'':`<section class="invite"><div class="status">Lade deine Freunde ein</div><div class="bigcode">${[...String(code)].map((ch,i)=>`<b style="--i:${i}">${esc(ch)}</b>`).join('')}</div>
      <p class="sub" style="margin:6px 0 12px">Seite öffnen, Code eingeben – fertig. ${cfg.min}–${cfg.max} Spieler${cfg.lateJoin?', Einstieg auch später möglich':''}.</p>
      <button id="share2" class="soft">${IC.shr} Einladung teilen</button></section>`}
    <div class="card"><h2>Mitspieler <span class="count">${v.players.length}/${cfg.max}</span></h2><div class="pgrid">${v.players.map((p,i)=>`<div class="ptile pin" style="animation-delay:${i*.05}s;--pc:${esc(p.c)}"><span class="ava big">${esc((p.n||'?').trim().charAt(0).toUpperCase())}</span><b>${esc(p.n)}</b><small>${p.id===myId?'du':p.loc?'an diesem Handy':p.bot?'Bot':i===0?'Host':'bereit'}</small>${i===0&&!solo?'<em class="crown">HOST</em>':''}${(p.bot||p.loc)&&isHost?`<button class="x" data-rmbot="${esc(p.id)}" aria-label="Entfernen">×</button>`:''}</div>`).join('')}
      ${cfg.bot&&isHost&&v.players.length<cfg.max?`<button class="ptile add" id="addp"><span class="ava big plus">+</span><b>Spieler</b><small>hinzufügen</small></button>`:''}</div>
      ${cfg.bot&&isHost?`<p class="status" style="margin:10px 0 0">Mit „+ Spieler“ fügst du Leute hinzu, die an diesem Handy mitspielen (das Handy wandert dann reihum), oder Bots. ${cfg.botNote||'Bots spielen automatisch mit.'}</p><button id="addbot" hidden></button>`:''}</div>
    ${cfg.pairs?`<div class="card"><h2 id="pairsh">Paare</h2>${(v.opts.pairs||[]).length?`<div class="pairs">${v.opts.pairs.map((p,i)=>`<div class="pairrow"><b>${esc(p[0])}</b><span>❤</span><b>${esc(p[1])}</b>${isHost?`<button class="x" data-rmpair="${i}" aria-label="Paar entfernen">×</button>`:''}</div>`).join('')}</div>`:'<p class="status" style="margin:0 0 8px">Noch keine Paare.</p>'}
      ${isHost?'<button class="soft" id="addpair">+ Paar festlegen</button>':''}<p class="status" style="margin:10px 0 0">Paare bekommen zwischendurch eigene Paar-Aufgaben. Namen genau wie bei den Spielern schreiben.</p>
      ${isHost&&window._sec&&(v.opts.pairs||[]).length>1?(()=>{const c=LS.get('party-cc',{}),pr=v.opts.pairs,ks=[];pr.forEach((p,i)=>pr.forEach((q,j)=>{if(i<j)ks.push([p[0],q[1]],[p[1],q[0]])}));const first=LS.get('party-first','');const mit=v.opts.mit||'kreuz';
        return`<div class="secret"><b>🤫 Geheim-Einstellungen</b><p class="status" style="margin:4px 0 8px">Nur hier sichtbar. Zum Schließen nochmal 5× auf „Paare“ tippen.</p>
        <div class="seg">${[['kreuz','Über Kreuz'],['partner','Eigener Partner'],['mix','Gemischt']].map(([k,l])=>`<button class="${mit===k?'on':''}" data-mit="${k}">${l}</button>`).join('')}</div>
        <p class="status" style="margin:6px 0 10px">Über Kreuz: Person 1 trifft meist Person 2 des anderen Paares (Leon & Mia + Laurenz & Minza → Leon ↔ Minza, Laurenz ↔ Mia).</p>
        <label>Zuerst dran (wird bevorzugt und bekommt den ersten Kuss auf den Mund)</label><div class="seg">${[['','Niemand'],...ks.map(k=>[k.map(x=>x.toLowerCase()).sort().join('|'),k[0]+' & '+k[1]])].map(([k,l])=>`<button class="${first===k?'on':''}" data-first="${esc(k)}">${esc(l)}</button>`).join('')}</div>
        ${ks.map(k=>{const kk=k.map(x=>x.toLowerCase()).sort().join('|');const hv=Math.floor(LS.get('party-heat',{})[kk]||0);return`<span class="ccbox"><b class="ccn">${esc(k[0])} & ${esc(k[1])}</b><span class="ccrow">dran <button class="ghost cc" data-cc="${esc(kk)}" data-d="-1">−</button><b>${c[kk]||0}×</b><button class="ghost cc" data-cc="${esc(kk)}" data-d="1">+</button></span><span class="ccrow">Stufe <button class="ghost cc" data-hh="${esc(kk)}" data-d="-1">−</button><b>${esc(PAIR.HEAT[hv])}</b><button class="ghost cc" data-hh="${esc(kk)}" data-d="1">+</button></span></span>`}).join('')}
        <p class="status" style="margin:6px 0 8px">Zeitplan (Spielzeit): Hals & Schulter ab ca. 8 Min, Strip ab ca. 30 Min, Kuss auf den Mund ab ca. 30 Min, langer Kuss ab ca. 42 Min, Zungenkuss ab ca. 52 Min – nach ca. 1,5 Std ist alles passiert. Läuft seit: ${Math.round(PAIR.mins())} Min.</p>
        <button class="ghost" id="ccr" style="min-height:36px;font-size:13px">Alles zurücksetzen (neuer Abend)</button></div>`})():''}</div>`:''}
    ${(cfg.options||[]).map(o=>`<div class="card"><h2>${esc(o.label)}</h2><div class="seg">${o.choices.map(([val,lab])=>`<button data-k="${esc(o.k)}" data-v="${esc(val)}" class="${(o.multi?(v.opts[o.k]||[]).includes(val):v.opts[o.k]===val)?'on':''}" ${isHost?'':'disabled'}>${esc(lab)}</button>`).join('')}</div>${o.note?`<p class="status" style="margin:10px 0 0">${o.note}</p>`:''}</div>`).join('')}
    ${cfg.rules?`<details class="card rules"><summary>Spielregeln</summary>${cfg.rules}</details>`:''}`;
    const s2=$('#share2');if(s2)s2.onclick=()=>$('#share').click();
    const ab=$('#addbot');if(ab)ab.onclick=()=>act({t:'_addbot'});
    app.querySelectorAll('[data-rmpair]').forEach(b=>b.onclick=()=>{const pr=(v.opts.pairs||[]).slice();pr.splice(+b.dataset.rmpair,1);act({t:'_pairs',v:pr})});
    app.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{const c=LS.get('party-cc',{}),k=b.dataset.cc;c[k]=Math.max(0,(c[k]||0)+(+b.dataset.d));LS.set('party-cc',c);sfx('click');render(v)});
    app.querySelectorAll('[data-hh]').forEach(b=>b.onclick=()=>{const c=LS.get('party-heat',{}),k=b.dataset.hh;c[k]=Math.min(5,Math.max(0,Math.floor(c[k]||0)+(+b.dataset.d)));LS.set('party-heat',c);sfx('click');render(v)});
    const ccr=$('#ccr');if(ccr)ccr.onclick=()=>{LS.set('party-cc',{});LS.set('party-heat',{});LS.set('party-t0',null);LS.set('party-ht',{});LS.set('party-lk',null);toast('Zurückgesetzt – der Abend beginnt beim nächsten Start neu');render(v)};
    const ph=$('#pairsh');if(ph)ph.onclick=()=>{const t=Date.now();window._tp=(window._tp||[]).filter(x=>t-x<3000).concat(t);if(window._tp.length>=5){window._tp=[];window._sec=!window._sec;render(v)}};
    app.querySelectorAll('[data-mit]').forEach(b=>b.onclick=()=>{LS.set('party-mit',b.dataset.mit);act({t:'_mit',v:b.dataset.mit})});
    app.querySelectorAll('[data-first]').forEach(b=>b.onclick=()=>{LS.set('party-first',b.dataset.first);act({t:'_mit',v:v.opts.mit||'kreuz'})});
    const apr=$('#addpair');if(apr)apr.onclick=()=>{const taken=(v.opts.pairs||[]).flat().map(x=>x.toLowerCase()),free=v.players.filter(p=>!taken.includes(p.n.toLowerCase()));
      if(free.length<2){toast('Erst alle Spieler hinzufügen – es fehlen noch freie Spieler');return}
      const opt=free.map(p=>`<option>${esc(p.n)}</option>`).join(''),m=document.createElement('div');m.className='modal';
      m.innerHTML=`<div><h2>Paar festlegen</h2><label>Person 1</label><select id="pa1">${opt}</select><label style="margin-top:10px;display:block">Person 2</label><select id="pa2">${opt}</select>
        <div style="display:grid;gap:8px;margin-top:14px"><button class="pri" id="pok">Speichern</button><button class="ghost" id="px">Abbrechen</button></div></div>`;
      document.body.appendChild(m);m.querySelector('#pa2').selectedIndex=1;
      m.querySelector('#pok').onclick=()=>{const a1=m.querySelector('#pa1').value,a2=m.querySelector('#pa2').value;if(a1===a2){toast('Zwei verschiedene Personen wählen');return}m.remove();act({t:'_pairs',v:[...(v.opts.pairs||[]),[a1,a2]]})};
      m.querySelector('#px').onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()}};
    const ap=$('#addp');if(ap)ap.onclick=()=>{const m=document.createElement('div');m.className='modal';
      m.innerHTML=`<div><h2>Spieler hinzufügen</h2><label for="npn">Name</label><input type="text" id="npn" maxlength="16" placeholder="z. B. Anna" autocomplete="off">
        <div class="col" style="display:grid;gap:8px;margin-top:12px"><button class="pri" id="npl">📱 Spielt an diesem Handy</button><button id="npb">🤖 Als Bot (spielt selbst)</button><button class="ghost" id="npx">Abbrechen</button></div></div>`;
      document.body.appendChild(m);const inp=m.querySelector('#npn');setTimeout(()=>inp.focus(),50);
      const go=bot=>{let n=inp.value.trim();if(!n&&bot){const nb=G?G.players.map(p=>p.n):[];n=BOTN.find(x=>!nb.includes('Bot '+x));n=n?'Bot '+n:''}if(!n){toast('Bitte einen Namen eingeben');inp.focus();return}m.remove();act({t:'_addp',n,bot})};
      m.querySelector('#npl').onclick=()=>go(false);m.querySelector('#npb').onclick=()=>go(true);m.querySelector('#npx').onclick=()=>m.remove();
      inp.onkeydown=e=>{if(e.key==='Enter')go(false)};m.onclick=e=>{if(e.target===m)m.remove()}};app.querySelectorAll('[data-rmbot]').forEach(b=>b.onclick=()=>act({t:'_rmbot',id:b.dataset.rmbot}));
    app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const o=cfg.options.find(o=>o.k===b.dataset.k);const c=o&&o.choices.find(c=>String(c[0])===b.dataset.v);if(!c)return;sfx('click');
      if(o.multi){const cur=(v.opts[o.k]||[]).slice(),i=cur.indexOf(c[0]);if(i>=0){if(cur.length<2){toast('Mindestens eine Auswahl');return}cur.splice(i,1)}else cur.push(c[0]);act({t:'_opt',k:o.k,v:cur})}else act({t:'_opt',k:o.k,v:c[0]})});
    setDock(isHost?`<button class="pri" id="go" ${ok?'':'disabled'}>${ok?'Spiel starten':'Warte auf Mitspieler …'}</button>`:`<button disabled>Warte, bis der Host startet …</button>`);
    const go=$('#go');if(go)go.onclick=()=>act({t:'_start'});
  }
  if(cfg.music)MUSIC.set(cfg.music);
  startScreen();
};
})();
