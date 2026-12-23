// WI-FI MULTIPLAYER: two devices, host runs the world. local network, no server or internet.
let dc,linked,shadow,gOpen=null,tick=0,hosting=false,buf='',sentKeys='';
const up_=()=>dc?.readyState=='open',isGuest=()=>!!g.guest,send=o=>{if(!up_()||dc.bufferedAmount>2e6)return;const s=JSON.stringify(o);for(let i=0;i<s.length;i+=16000)dc.send((i+16000<s.length?'+':'.')+s.slice(i,i+16000))};
function link(){g.lan=1;g.p2??={x:g.p.x,y:g.p.y,hp:100,st:100,fx:0,fy:1,cd:0,stress:0,drive:null,tr:[],inv:g.p.inv};houseSpawn(g.p2,g.p);linked=g;shadow=g.m.map(r=>r.slice());gOpen=null;send({full:g})}
// player 2 starts inside a house: the one player 1 is in, or else the nearest
function houseSpawn(o,host){const far=b=>Math.hypot((b[0]+b[2]/2)*T-host.x,(b[1]+b[3]/2)*T-host.y),gap=([x,y])=>Math.hypot(x-host.x,y-host.y);
 for(const b of(g.B||[]).filter(b=>b[4]=='house'&&!b[5]).sort((a,b)=>far(a)-far(b))){const spots=[];
  for(let y=b[1]+1;y<b[1]+b[3]-1;y++)for(let x=b[0]+1;x<b[0]+b[2]-1;x++){const s=[x*T+8,y*T+8];if(g.m[y][x]==2&&free(...s)&&gap(s)>=12)spots.push(s)}
  if(!spots.length)continue;[o.x,o.y]=spots.sort((a,c)=>gap(a)-gap(c))[0];o.drive=null;o.riding=false;g.z=g.z.filter(z=>!inB(b,z.x,z.y));return}}
const near2=o=>[g.p,g.p2].some(p=>Math.abs(o.x-p.x)<420&&Math.abs(o.y-p.y)<320);
function snapshot(){if(!up_()||dc.bufferedAmount>30000)return;if(g!==linked)return link();g.z.forEach(z=>z.id??=rnd(1e9));const tiles=[];if(tick%5==0)g.m.forEach((r,y)=>r.forEach((v,x)=>{if(v!=shadow[y][x]){shadow[y][x]=v;tiles.push([x,y,v])}}));
 g.p.moving=!!(keys.w||keys.a||keys.s||keys.d);const x=g.x||{};
 send({s:{p:g.p,p2:g.p2,z:g.z.filter(near2),cars:g.cars,t:g.t,day:g.day,rain:g.rain,lan:1,bar:g.bar,drop:g.drop,lines:g.lines,crops:g.crops,sow:g.sow,dead:g.dead},x:{...x,npc:x.npc?.filter(near2)},tiles,box:tick++%5&&!gOpen?0:g.box,open:gOpen})}
let beat=0,lastMsg=0;
setInterval(()=>{if(!up_())return;if(hosting){if(beat++%2==0)snapshot();return}if(!isGuest())return;const k={arrowup:!!keys.w,arrowdown:!!keys.s,arrowleft:!!keys.a,arrowright:!!keys.d,',':!!keys.shift,c:!!keys.c},j=JSON.stringify(k);if(j!=sentKeys){sentKeys=j;send({keys:k})}},33);
// guest smoothing: predict own walking, glide everything else toward the host's positions
const keep=(o,was)=>{if(o){o.tx=o.x;o.ty=o.y;if(was&&Math.hypot(was.x-o.x,was.y-o.y)<64){o.x=was.x;o.y=was.y}}};
const glide=(o,r)=>{if(o?.tx!=null){o.x+=(o.tx-o.x)*r;o.y+=(o.ty-o.y)*r}};
function predict(dt){const p=g.p;if(!p)return;const dx=!!keys.d-!!keys.a,dy=!!keys.s-!!keys.w,walking=(dx||dy)&&!p.down&&p.drive==null;
 if(walking){p.fx=dx;p.fy=dx?0:dy;const l=Math.hypot(dx,dy),sp=keys.c?28:keys.shift&&p.st>1?78:46;move(p,dx/l*sp*dt,dy/l*sp*dt)}p.moving=!!walking;
 glide(p,Math.min(1,dt*(walking?1.5:8)));const r=Math.min(1,dt*15);glide(g.p2,r);g.z.forEach(z=>glide(z,r));g.cars?.forEach(c=>glide(c,r))}
// guest's action runs on the host as player 2, without touching the host's screen
function asGuest(fn){g.p2.food??=80;g.p2.water??=80;g.p2.tired??=0;const o=open,l=lootOnly,h=$('ui').hidden;open=gOpen;try{as(g.p2,fn)}finally{gOpen=open;open=o;lootOnly=l;$('ui').hidden=h;ui()}snapshot()}
let seen='';
function receive(m){
 if(m.full&&!hosting){g=m.full;g.guest=1;[g.p,g.p2]=[g.p2,g.p];open=null;M.hidden=true;box.hidden=true;return ui()}
 if(m.s&&isGuest()){const{p,p2,...rest}=m.s,mine=g.p,other=g.p2,zs=new Map(g.z.map(z=>[z.id,z])),cs=g.cars;Object.assign(g,rest,{p:p2,p2:p,x:m.x});keep(g.p,mine);keep(g.p2,other);g.z.forEach(z=>keep(z,zs.get(z.id)));g.cars?.forEach((c,i)=>keep(c,cs?.[i]));if(g.p.mt&&g.p.mt!=lastMsg){lastMsg=g.p.mt;msg=g.p.msg;msgT=4}for(const[x,y,v]of m.tiles)g.m[y][x]=v;if(m.box)g.box=m.box;
  open=m.open;const now=JSON.stringify([g.p.inv,g.p.eq,open,open&&g.box[open]]);if(now!=seen){seen=now;if(open&&$('ui').hidden){lootOnly=true;$('ui').hidden=false}ui()}return}
 if(!hosting||!g.lan||paused())return;
 if(m.keys)Object.assign(k2,m.keys);
 else if(m.act=='e')asGuest(()=>{if(nearCar()>=0&&!g.p.down)return say('Only the host can drive.');const k=K(g.p.x/T|0,g.p.y/T|0),d=g.drop?.[k];if(d?.length)while(d.length&&weight()+ITEMS[d.at(-1).id].w<=cap())g.p.inv.push(d.pop());else interact()});
 else if(m.act==' ')asGuest(()=>attack());else if(m.act=='b')asGuest(()=>barricade());else if(m.act=='r')asGuest(()=>radio());
 else if(m.click)asGuest(()=>{const b={dataset:m.click,closest:()=>b};$('ui').onclick({target:b})})}
// guest: no local simulation, actions go to the host
const upN=update;update=dt=>{if(isGuest())return predict(dt);const b=g.lan&&g.p2,t0=g.t;if(b){b.food??=80;b.water??=80;b.tired??=0}if(g.lan&&!up_()){delete g.p2;delete g.lan;for(const k in k2)delete k2[k]}upN(dt);if(b&&g.p2===b&&b.hp>0){const m=(g.t-t0+1440)%1440;b.food=Math.max(0,b.food-m*.05);b.water=Math.max(0,b.water-m*.08);b.tired=Math.min(100,b.tired+m*.07);if(!b.food)b.hp-=dt*.3;if(!b.water)b.hp-=dt*.8}};
const keyN=onkeydown;onkeydown=e=>{const k=e.key.toLowerCase();if(isGuest()&&!paused()&&['e',' ','b','r'].includes(k)){e.preventDefault();if(!e.repeat)send({act:k});return}keyN(e)};
const clickN=$('ui').onclick;$('ui').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d={...b.dataset};if(!isGuest())return clickN(e);if(d.a=='close'){open=null;send({click:d});return ui()}send({click:d})};
const toolN=tools.onclick;tools.onclick=e=>{if(isGuest()&&e.target.textContent=='RADIO')return send({act:'r'});toolN(e)};
const svN=$('sv').onclick;$('sv').onclick=e=>{if(isGuest()){if(e.target.dataset.s)return say('Only the host can save.');dc.close();delete g.guest}svN(e)};
const newN=newGame;newGame=()=>{if(isGuest()){dc?.close();delete g.guest}newN()};
// pairing screen: games on this Wi-Fi are listed, tap one to join
const LAN=window.Capacitor?.Plugins?.Lan;
const box=document.createElement('div');box.hidden=true;box.style.cssText='position:fixed;inset:0;margin:0;max-width:none;z-index:10;background:#0d100e;padding:12px;overflow:auto;text-align:center;touch-action:pan-y';
box.innerHTML='<b>Wi-Fi multiplayer</b><p id="nstat"></p><div id="nlist"></div><button data-n="host">Host game</button><button data-n="join">Find games</button><button data-n="back">Back</button>';document.body.append(box);
const stat=t=>$('nstat').textContent=t;
let peerId=null;
// looks like the old data channel, but runs over the Android LAN plugin
function channel(id){return{id,readyState:'open',bufferedAmount:0,send(d){this.bufferedAmount+=d.length;LAN.send({id,data:d}).finally(()=>this.bufferedAmount-=d.length)},close(){this.readyState='closed';LAN.stop()}}}
function wire(c,host){dc=c;hosting=host;buf='';peerId=c.id;
 c.onmessage=e=>{buf+=e.data.slice(1);if(e.data[0]=='.'){const m=JSON.parse(buf);buf='';receive(m)}};
 c.onclose=()=>{if(c!==dc)return;c.readyState='closed';say('Connection lost.');if(isGuest()){box.hidden=false;stat('Disconnected. Press Back, then start or load a game.')}};
 LAN.hide();if(host){link();M.hidden=true;box.hidden=true;say('Player 2 joined.')}else{stat('Connected. Loading the world...');send({hello:1})}}
let waiting=false;
function reset(){waiting=false;dc?.readyState=='open'&&dc.close();dc=null;$('nlist').textContent='';LAN.stop()}
if(LAN){
 LAN.addListener('msg',e=>{if(!dc&&waiting&&e.id){waiting=false;wire(channel(e.id),true)}if(dc&&e.id==peerId)dc.onmessage(e)});
 LAN.addListener('left',e=>{if(dc&&e.id==peerId)dc.onclose()});
 LAN.addListener('fail',e=>stat(e.data));
 LAN.addListener('found',f=>{if([...$('nlist').children].some(b=>b.textContent==f.name))return;const b=document.createElement('button');b.textContent=f.name;b.style.cssText='display:block;width:80%;margin:6px auto;padding:12px';
  b.onclick=async()=>{stat('Connecting...');try{await LAN.join({host:f.host,port:f.port});wire(channel(0),false)}catch{stat('Could not connect. Tap Find games and try again.')}};$('nlist').append(b)})}
box.onclick=async e=>{const n=e.target.dataset.n;if(!n)return;if(n=='back'){box.hidden=true;if(waiting){waiting=false;LAN.stop()}return}
 if(!LAN)return stat('LAN play needs the Android app.');
 reset();try{if(n=='host'){await LAN.host({name:`Deadlands, day ${g.day}`});waiting=true;stat('Waiting for player 2...')}
  else{await LAN.find();stat('Games on this Wi-Fi. Tap one to join.')}}catch{stat('That did not work. Check Wi-Fi is on.')}};
const renderN=render;render=()=>{renderN();const two=M.querySelector('[data-m=new2]');if(!two)return;two.innerHTML='Split controls (1 screen)';const b=document.createElement('button');b.textContent='Wi-Fi multiplayer';b.onclick=()=>{box.hidden=false;stat('Both phones on the same Wi-Fi or hotspot.')};two.before(b)};
render();
