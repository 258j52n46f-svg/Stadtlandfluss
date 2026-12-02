/* Shared multiplayer base: start screen, lobby, host-authoritative PeerJS rooms.
   A game passes: {id,title,sub,min,max,options,start(G),act(G,from,a,ctx),view(G,id),render(v,el,api),onLeave(G,id)} */
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const COLORS=['#ff6b35','#ffd23f','#5fe0a0','#7ec8ff','#ff7eb6','#c39bff'];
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
    reveal:()=>{tone(392,.15,'triangle',.12);tone(523,.25,'triangle',.12,.15)}};
  S[k]&&S[k]()}catch(e){}}
window.esc=esc;window.toast=toast;window.shuffle=shuffle;window.sfx=sfx;window.LSget=LS.get;window.LSset=LS.set;

window.Party=function(cfg){
  const $=s=>document.querySelector(s),app=$('#app'),dock=$('#dock');
  const PFX='lxparty-'+cfg.id+'-';
  let peer=null,isHost=false,myId='',code='',conns=new Map(),hostConn=null,G=null,wake=null;

  async function keepAwake(){try{if(navigator.wakeLock&&document.visibilityState==='visible')wake=await navigator.wakeLock.request('screen')}catch(e){}}
  document.addEventListener('visibilitychange',()=>{if(peer)keepAwake()});
  function setDock(h){dock.classList.toggle('hide',!h);dock.firstElementChild.innerHTML=h||''}
  function newCode(){const a='ABCDEFGHJKLMNPRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=a[Math.floor(Math.random()*a.length)];return s}

  /* ---------- start screen ---------- */
  function startScreen(){
    app.innerHTML=`<a class="back" href="../">← Alle Spiele</a><h1>${cfg.title}</h1><p class="sub">${cfg.sub}</p>
    <div class="card"><label for="pname">Dein Name</label><input type="text" id="pname" maxlength="16" autocomplete="nickname" placeholder="z. B. Leon"></div>
    <div class="card"><button class="pri" id="create" style="width:100%">Neues Spiel erstellen</button>
      <p class="status" style="text-align:center;margin:12px 0">oder mit Code beitreten</p>
      <div class="row"><input type="text" id="joincode" maxlength="4" placeholder="CODE" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.15em"><button id="join">Beitreten</button></div></div>
    <p class="status" id="conn">${window.Peer?'Kein Login nötig: Freunde öffnen diese Website und geben deinen Code ein.':'Die Verbindungs-Bibliothek konnte nicht geladen werden – bitte Internet prüfen und neu laden.'}</p>
    ${cfg.rules?`<details class="card"><summary style="font-weight:700;cursor:pointer">Spielregeln</summary>${cfg.rules}</details>`:''}`;
    setDock('');
    $('#pname').value=LS.get('party-name',LS.get('slf-name',LS.get('svk-name','')));
    const name=()=>{const n=$('#pname').value.trim().slice(0,16);if(!n){toast('Bitte gib zuerst deinen Namen ein');$('#pname').focus();return''}LS.set('party-name',n);return n};
    $('#create').onclick=()=>{const n=name();if(n)enter(newCode(),true,n)};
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
        const opts={};(cfg.options||[]).forEach(o=>{let v=LS.get('party-opt-'+cfg.id+'-'+o.k,o.def);if(o.multi&&(!Array.isArray(v)||!v.every(x=>o.choices.some(c=>c[0]===x))||!v.length))v=o.def;if(!o.multi&&!o.choices.some(c=>c[0]===v))v=o.def;opts[o.k]=v});
        G={ph:'lobby',players:[],opts};handle(myId,{t:'join',n:name});
        p.on('connection',cn=>{cn.on('open',()=>{conns.set(cn.peer,cn)});cn.on('data',d=>handle(cn.peer,d));
          let g=false;const gone=()=>{if(g)return;g=true;conns.delete(cn.peer);leave(cn.peer)};cn.on('close',gone);cn.on('error',gone)});
        res()}
      else{hostConn=p.connect(id,{reliable:true});
        hostConn.on('open',()=>{done=true;clearTimeout(to);peer=p;hostConn.send({t:'join',n:name});res()});
        hostConn.on('data',d=>{if(d&&d.t==='v'&&d.v)render(d.v);else if(d&&d.t==='err')toast(String(d.m))});
        hostConn.on('close',()=>{if(done){toast('Verbindung zum Host verloren');app.innerHTML=header()+'<div class="card"><h2>Verbindung verloren</h2><p class="sub">Der Host ist nicht mehr erreichbar. Tritt mit einem neuen Code wieder bei.</p></div>';setDock('');bindHeader()}})}})})}

  function reply(to,m){if(to===myId)toast(m.m);else{const c=conns.get(to);try{c&&c.send(m)}catch(e){}}}
  const P=id=>G.players.find(p=>p.id===id);
  function viewFor(id){return{ph:G.ph,code,host:G.players[0]&&G.players[0].id,opts:G.opts,
    players:G.players.map(p=>({id:p.id,n:p.n,c:p.c,left:!!p.left})),game:G.ph==='lobby'?null:cfg.view(G,id)}}
  function push(){if(!isHost||!G)return;conns.forEach((c,id)=>{try{c.open&&c.send({t:'v',v:viewFor(id)})}catch(e){}});render(viewFor(myId))}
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
    if(a.t==='_lobby'){if(from!==myId)return;G={ph:'lobby',players:G.players.filter(p=>!p.left),opts:G.opts};push();return}
    if(G.ph==='lobby')return;
    const err=cfg.act(G,from,a,ctx);if(typeof err==='string'&&err)reply(from,{t:'err',m:err});push()}

  function leave(id){if(!G)return;const p=P(id);if(!p)return;
    if(G.ph==='lobby')G.players=G.players.filter(x=>x.id!==id);else{p.left=true;cfg.onLeave&&cfg.onLeave(G,id,ctx)}
    toast(p.n+' hat das Spiel verlassen');push()}

  function act(a){if(isHost)handle(myId,{t:'act',a});else if(hostConn&&hostConn.open)hostConn.send({t:'act',a});else toast('Keine Verbindung zum Host')}

  /* ---------- rendering ---------- */
  function header(){return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><div class="status">Spielcode</div><span class="code">${esc(code)}</span></div><div class="row" style="flex:none;gap:6px"><button id="mute" style="padding:8px 10px;font-weight:600" aria-label="Ton an oder aus">${muted?'Ton aus':'Ton an'}</button><button id="leave">Verlassen</button></div></div>`}
  function bindHeader(){const l=$('#leave');if(l)l.onclick=()=>{try{peer&&peer.destroy()}catch(e){}location.reload()};
    const m=$('#mute');if(m)m.onclick=()=>{muted=!muted;LS.set('party-mute',muted);m.textContent=muted?'Ton aus':'Ton an';if(!muted)sfx('click')}}

  function render(v){
    const me=v.players.find(p=>p.id===myId);
    if(!me){app.innerHTML=header()+'<div class="card"><h2>Kein Platz</h2><p class="sub">Das Spiel läuft schon oder ist voll.</p></div>';setDock('');bindHeader();return}
    if(v.ph==='lobby'){renderLobby(v);bindHeader();return}
    const keepY=window.scrollY;
    if(!$('#gamebox')){app.innerHTML=header()+'<div id="gamebox"></div>';bindHeader()}
    cfg.render(v.game,$('#gamebox'),{act,me:myId,isHost,players:v.players,dock:setDock,toLobby:()=>act({t:'_lobby'}),P:id=>v.players.find(p=>p.id===id)});
    window.scrollTo(0,keepY);
  }
  function renderLobby(v){
    const ok=v.players.length>=cfg.min;
    app.innerHTML=header()+`<p class="sub" style="margin-top:10px">Freunde öffnen diese Website und geben den Code ein (${cfg.min}–${cfg.max} Spieler).${cfg.lateJoin?' Man kann auch später noch einsteigen.':''}</p>${cfg.lobbyNote||''}
    <div class="card"><h2>Mitspieler (${v.players.length}/${cfg.max})</h2><ul class="players">${v.players.map((p,i)=>`<li><span><span class="dot" style="background:${esc(p.c)}"></span><b>${esc(p.n)}</b>${p.id===myId?' <span class="you">(du)</span>':''}</span><span class="you">${i===0?'Host':''}</span></li>`).join('')}</ul></div>
    ${(cfg.options||[]).map(o=>`<div class="card"><h2>${esc(o.label)}</h2><div class="seg">${o.choices.map(([val,lab])=>`<button data-k="${esc(o.k)}" data-v="${esc(val)}" class="${(o.multi?(v.opts[o.k]||[]).includes(val):v.opts[o.k]===val)?'on':''}" ${isHost?'':'disabled'}>${esc(lab)}</button>`).join('')}</div>${o.note?`<p class="status" style="margin:8px 0 0">${o.note}</p>`:''}</div>`).join('')}
    ${cfg.rules?`<details class="card"><summary style="font-weight:700;cursor:pointer">Spielregeln</summary>${cfg.rules}</details>`:''}`;
    app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const o=cfg.options.find(o=>o.k===b.dataset.k);const c=o&&o.choices.find(c=>String(c[0])===b.dataset.v);if(!c)return;sfx('click');
      if(o.multi){const cur=(v.opts[o.k]||[]).slice(),i=cur.indexOf(c[0]);if(i>=0){if(cur.length<2){toast('Mindestens eine Auswahl');return}cur.splice(i,1)}else cur.push(c[0]);act({t:'_opt',k:o.k,v:cur})}else act({t:'_opt',k:o.k,v:c[0]})});
    setDock(isHost?`<button class="pri" id="go" ${ok?'':'disabled'}>${ok?'Spiel starten':'Warte auf Mitspieler …'}</button>`:`<button disabled>Warte, bis der Host startet …</button>`);
    const go=$('#go');if(go)go.onclick=()=>act({t:'_start'});
  }
  startScreen();
};
})();
