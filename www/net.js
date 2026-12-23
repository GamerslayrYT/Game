// WI-FI MULTIPLAYER: two devices, host runs the world. WebRTC, no server or internet.
let pc,dc,linked,shadow,gOpen=null,tick=0,hosting=false,buf='',sentKeys='';
const up_=()=>dc?.readyState=='open',isGuest=()=>!!g.guest,send=o=>{if(!up_()||dc.bufferedAmount>2e6)return;const s=JSON.stringify(o);for(let i=0;i<s.length;i+=16000)dc.send((i+16000<s.length?'+':'.')+s.slice(i,i+16000))};
function link(){g.lan=1;g.p2??={x:g.p.x,y:g.p.y,hp:100,st:100,fx:0,fy:1,cd:0,stress:0,drive:null,tr:[],inv:g.p.inv};linked=g;shadow=g.m.map(r=>r.slice());gOpen=null;send({full:g})}
const near2=o=>[g.p,g.p2].some(p=>Math.abs(o.x-p.x)<420&&Math.abs(o.y-p.y)<320);
function snapshot(){if(!up_())return;if(g!==linked)return link();const tiles=[];g.m.forEach((r,y)=>r.forEach((v,x)=>{if(v!=shadow[y][x]){shadow[y][x]=v;tiles.push([x,y,v])}}));
 g.p.moving=!!(keys.w||keys.a||keys.s||keys.d);const x=g.x||{};
 send({s:{p:g.p,p2:g.p2,z:g.z.filter(near2),cars:g.cars,t:g.t,day:g.day,rain:g.rain,bar:g.bar,drop:g.drop,lines:g.lines,crops:g.crops,dead:g.dead},x:{...x,npc:x.npc?.filter(near2)},tiles,box:tick++%5&&!gOpen?0:g.box,open:gOpen,msg,msgT})}
setInterval(()=>{if(!up_())return;if(hosting)return snapshot();if(!isGuest())return;const k={arrowup:!!keys.w,arrowdown:!!keys.s,arrowleft:!!keys.a,arrowright:!!keys.d,',':!!keys.shift,c:!!keys.c},s=JSON.stringify(k);if(s!=sentKeys){sentKeys=s;send({keys:k})}},100);
// guest's action runs on the host as player 2, without touching the host's screen
function asGuest(fn){const o=open,l=lootOnly,h=$('ui').hidden;open=gOpen;try{as(g.p2,fn)}finally{gOpen=open;open=o;lootOnly=l;$('ui').hidden=h;ui()}snapshot()}
let seen='';
function receive(m){
 if(m.full&&!hosting){g=m.full;g.guest=1;[g.p,g.p2]=[g.p2,g.p];open=null;M.hidden=true;box.hidden=true;return ui()}
 if(m.s&&isGuest()){const{p,p2,...rest}=m.s;Object.assign(g,rest,{p:p2,p2:p,x:m.x});for(const[x,y,v]of m.tiles)g.m[y][x]=v;if(m.box)g.box=m.box;msg=m.msg;msgT=m.msgT;
  open=m.open;const now=JSON.stringify([g.p.inv,g.p.eq,open,open&&g.box[open]]);if(now!=seen){seen=now;if(open&&$('ui').hidden){lootOnly=true;$('ui').hidden=false}ui()}return}
 if(!hosting||!g.lan||paused())return;
 if(m.keys)Object.assign(k2,m.keys);
 else if(m.act=='e')asGuest(()=>{if(nearCar()>=0&&!g.p.down)return say('Only the host can drive.');const k=K(g.p.x/T|0,g.p.y/T|0),d=g.drop?.[k];if(d?.length)while(d.length&&weight()+ITEMS[d.at(-1).id].w<=cap())g.p.inv.push(d.pop());else interact()});
 else if(m.act==' ')asGuest(()=>attack());else if(m.act=='b')asGuest(()=>barricade());else if(m.act=='r')asGuest(()=>radio());
 else if(m.click)asGuest(()=>{const b={dataset:m.click,closest:()=>b};$('ui').onclick({target:b})})}
// guest: no local simulation, actions go to the host
const upN=update;update=dt=>{if(isGuest())return;if(g.lan&&!up_()){delete g.p2;delete g.lan;for(const k in k2)delete k2[k]}upN(dt)};
const keyN=onkeydown;onkeydown=e=>{const k=e.key.toLowerCase();if(isGuest()&&!paused()&&['e',' ','b','r'].includes(k)){e.preventDefault();if(!e.repeat)send({act:k});return}keyN(e)};
const clickN=$('ui').onclick;$('ui').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d={...b.dataset};if(!isGuest())return clickN(e);if(d.a=='close'){open=null;send({click:d});return ui()}send({click:d})};
const toolN=tools.onclick;tools.onclick=e=>{if(isGuest()&&e.target.textContent=='RADIO')return send({act:'r'});toolN(e)};
const svN=$('sv').onclick;$('sv').onclick=e=>{if(isGuest()){if(e.target.dataset.s)return say('Only the host can save.');dc.close();delete g.guest}svN(e)};
const newN=newGame;newGame=()=>{if(isGuest()){dc?.close();delete g.guest}newN()};
// pairing screen
const box=document.createElement('div');box.hidden=true;box.style.cssText='position:fixed;inset:0;margin:0;max-width:none;z-index:10;background:#0d100e;padding:12px;overflow:auto;text-align:center;touch-action:pan-y;user-select:text;-webkit-user-select:text';
box.innerHTML='<b>Wi-Fi multiplayer</b><p id="nstat"></p><textarea id="ncode" rows="4" style="width:90%;user-select:text;-webkit-user-select:text" placeholder="Paste the other phone\'s code here"></textarea><br><button data-n="host">1. Host</button><button data-n="join">Join (paste host code first)</button><button data-n="accept">Host: accept reply</button><button data-n="copy">Copy code</button><button data-n="back">Back</button>';document.body.append(box);
const stat=t=>$('nstat').textContent=t;
const zip=async(s,T_)=>new Response(new Blob([s]).stream().pipeThrough(new T_('deflate-raw'))).arrayBuffer();
const pack=async d=>btoa(String.fromCharCode(...new Uint8Array(await zip(JSON.stringify(d),CompressionStream))));
const unpack=async c=>JSON.parse(new TextDecoder().decode(await zip(Uint8Array.from(atob(c.replace(/\s/g,'')),q=>q.charCodeAt(0)),DecompressionStream)));
function wire(c,host){dc=c;hosting=host;buf='';c.onopen=()=>{if(host){link();M.hidden=true;box.hidden=true;say('Player 2 joined.')}else stat('Connected. Loading the world...')};
 c.onmessage=e=>{buf+=e.data.slice(1);if(e.data[0]=='.'){const m=JSON.parse(buf);buf='';receive(m)}};
 c.onclose=()=>{if(c!==dc)return;say('Connection lost.');if(isGuest()){box.hidden=false;stat('Disconnected. Press Back, then start or load a game.')}}}
function peer(){dc=null;pc?.close();pc=new RTCPeerConnection({iceServers:[]});return pc}
async function local(d){await pc.setLocalDescription(d);if(pc.iceGatheringState!='complete')await new Promise(r=>{pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&r();setTimeout(r,3000)});$('ncode').value=await pack(pc.localDescription)}
box.onclick=async e=>{const n=e.target.dataset.n,c=$('ncode');if(!n)return;try{
 if(n=='back')box.hidden=true;
 if(n=='copy'){c.select();try{await navigator.clipboard.writeText(c.value)}catch{document.execCommand('copy')}stat('Copied. Send it to the other phone.')}
 if(n=='host'){peer();wire(pc.createDataChannel('g'),true);await local(await pc.createOffer());stat('Send this code to player 2, then paste their reply here and press "accept reply".')}
 if(n=='join'){const offer=await unpack(c.value);peer();pc.ondatachannel=e=>wire(e.channel,false);await pc.setRemoteDescription(offer);await local(await pc.createAnswer());stat('Send this reply code back to the host and wait.')}
 if(n=='accept'){await pc.setRemoteDescription(await unpack(c.value));stat('Connecting...')}
}catch{stat('That code did not work. Check it was copied in full, and do the steps in order.')}};
const renderN=render;render=()=>{renderN();const two=M.querySelector('[data-m=new2]');if(!two)return;two.innerHTML='Split controls (1 screen)';const b=document.createElement('button');b.textContent='Wi-Fi multiplayer';b.onclick=()=>{box.hidden=false;stat('Both phones on the same Wi-Fi or hotspot.')};two.before(b)};
render();
