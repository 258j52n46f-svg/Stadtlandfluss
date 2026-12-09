window.Peer=function(id){const self=this;this.id=id||('p'+Math.random().toString(36).slice(2,8));const bc=new BroadcastChannel('fakepeer');const h={};
this.on=(e,f)=>{(h[e]=h[e]||[]).push(f)};const emit=(e,...a)=>(h[e]||[]).forEach(f=>f(...a));this.conns={};
function mk(remote){const ch={};const c={peer:remote,open:false,on(e,f){(ch[e]=ch[e]||[]).push(f)},send(d){bc.postMessage({k:'data',to:remote,from:self.id,d:JSON.parse(JSON.stringify(d))})},_open(){c.open=true;(ch.open||[]).forEach(f=>f())},_data(d){(ch.data||[]).forEach(f=>f(d))}};return c}
bc.onmessage=ev=>{const m=ev.data;if(m.to!==self.id)return;
 if(m.k==='connect'){const c=mk(m.from);self.conns[m.from]=c;emit('connection',c);setTimeout(()=>{c._open();bc.postMessage({k:'accept',to:m.from,from:self.id})},10)}
 else if(m.k==='accept'){self.conns[m.from]._open()}else if(m.k==='data'){const c=self.conns[m.from];c&&c._data(m.d)}};
this.connect=rid=>{const c=mk(rid);self.conns[rid]=c;bc.postMessage({k:'connect',to:rid,from:self.id});return c};
this.destroy=()=>bc.close();this.reconnect=()=>{};setTimeout(()=>emit('open',self.id),10)}
