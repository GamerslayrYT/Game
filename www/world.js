// EXPANSION: districts, weather, needs, power, vehicles' fuel, skills, radio, survivors, map
Object.assign(ITEMS,{fuel:{n:'Fuel can',w:2},battery:{n:'Battery',w:.2},generator:{n:'Generator',w:5,place:'gen'},campfire:{n:'Campfire kit',w:2,place:'fire'}});
LOOT.shed.push('fuel','fuel','battery');LOOT.shop.push('battery','battery','fuel');LOOT.police.push('battery','fuel');LOOT.house.push('battery');
RECIPES.campfire=['log log cloth',1];RECIPES.generator=['parts parts scrap scrap',1];
const WX=['Clear','Cloudy','Fog','Rain','Heavy rain','Storm'],DARK=[0,.1,.05,.12,.2,.3],pick=a=>a[rnd(a.length)];
const district=(x,y)=>{x/=T;y/=T;return y>=GH?'Upstairs':y<23&&x<76?'Old Suburbs':x<76?'Farmland':x<150?'Residential':x<250?'Downtown':x<356?'Police & Hospital Quarter':'Industrial East'};
const road=()=>{for(;;){const x=rnd(W),y=rnd(GH);if(g.m[y][x]==1)return{x:x*T+8,y:y*T+8}}};
function X0(){if(g.x)return g.x;if(g.day==1)g.z=g.z.filter(z=>Math.hypot(z.x-g.p.x,z.y-g.p.y)>180);
 return g.x={w:0,next:rnd(6),wt:90,fade:0,temp:37,bleed:0,grid:1,gens:[],sk:{},marks:[],seen:{},npc:Array.from({length:24},(_,i)=>({...road(),a:rnd(7),k:i%3,done:0}))}}
const level=k=>(X0().sk[k]||0)/5|0,xp=(k,n=1)=>{const s=X0().sk;const l=level(k);s[k]=(s[k]||0)+n;if(level(k)>l)say(k+' level '+level(k))};
const nearThing=(k,r)=>X0().gens.find(o=>o.k==k&&(k!='gen'||o.fuel>0)&&Math.hypot(o.x-g.p.x,o.y-g.p.y)<r);
const powered=()=>X0().grid||!!nearThing('gen',320);
// update
const upW=update;update=dt=>{const t=g.t,hp=g.p.hp,p=g.p,x=X0();upW(dt);if(g.t===t||p.hp<=0)return;const m=(g.t-t+1440)%1440;
 if((x.wt-=m)<=0){x.w=x.next;x.next=Math.max(0,Math.min(5,x.w+rnd(3)-1));x.wt=120+rnd(180)}
 g.rain=x.w>2?1:0;x.fade+=(DARK[x.w]-x.fade)*dt*.3;
 if(x.grid&&g.day>=3&&Math.random()<m/2000){x.grid=0;say('The power grid has failed.')}
 for(const o of x.gens)if(o.k=='gen'&&o.fuel>0)o.fuel=Math.max(0,o.fuel-m/10);
 const warm=nearThing('fire',48),aim=warm?37.5:37-(night()>.3?1.2:0)-(g.rain&&!indoors(p.x,p.y)?1.5:0)-((p.wear?.wet||0)>60?1:0)+(ITEMS[p.wear?.id]?.def?.6:0);
 x.temp+=(aim-x.temp)*Math.min(1,m/60);if(x.temp<35.5){p.hp-=dt*.15;p.st=Math.max(0,p.st-dt*3)}
 if(p.hp<hp-5&&p.drive==null&&Math.random()<.4){x.bleed=1;say('You are bleeding. Use a bandage.')}if(x.bleed)p.hp-=dt*.5;
 g.cars?.forEach((c,i)=>{c.fuel??=20+rnd(60);if(p.drive===i){c.fuel=Math.max(0,c.fuel-Math.abs(c.v)*dt/90);if(!c.fuel)c.v=0}});
 const team=[p,g.p2].filter(Boolean);for(const q of team)x.seen[(q.x/T>>4)+','+(q.y/T>>4)]=1;
 for(const n of x.npc){if(team.every(q=>Math.abs(n.x-q.x)>500||Math.abs(n.y-q.y)>350))continue;const z=g.z.find(z=>Math.hypot(z.x-n.x,z.y-n.y)<60);
  if(z)n.a=Math.atan2(n.y-z.y,n.x-z.x);else if(Math.random()<dt*.4)n.a=rnd(7);const ox=n.x,oy=n.y;move(n,Math.cos(n.a)*(z?40:14)*dt,Math.sin(n.a)*(z?40:14)*dt);if(n.x==ox&&n.y==oy)n.a+=2}};
// zombie types: every 5th runner, every 7th night hunter
const aiW=ai;ai=(z,dt)=>{z.k??=rnd(35);aiW(z,dt*(z.k%5==0?1.3:z.k%7==0&&night()>.3?1.35:1))};
// interaction
let lootOnly=false;
const useW=interact;interact=()=>{const p=g.p,x=X0();if(p.drive==null){
 const n=x.npc.find(n=>Math.hypot(n.x-p.x,n.y-p.y)<20);
 if(n){if(n.done)return say('"Stay safe out there."');if(n.k==0){add(pick(['beans','water','bandage']));n.done=1;say('"Here, take this. You need it."')}
  else if(n.k==1){const i=p.inv.findIndex(q=>q.id=='beans');if(i<0)return say('"Bring me canned beans and I\'ll trade fuel."');p.inv.splice(i,1);add('fuel');n.done=1;say('"Fair trade."')}
  else{const s=stash();n.done=1;say('"Supplies near '+district(s.x,s.y)+'. Check your map."')}return ui()}
 const o=x.gens.find(o=>o.k=='gen'&&Math.hypot(o.x-p.x,o.y-p.y)<20),f=p.inv.findIndex(q=>q.id=='fuel');
 if(o&&f>=0){p.inv.splice(f,1);o.fuel=100;say('Generator fuelled.');return ui()}
 const c=g.cars[nearCar()];if(c&&f>=0&&(c.fuel??50)<60){p.inv.splice(f,1);c.fuel=100;say('Car refuelled.');return ui()}}
 else if(!g.cars[p.drive].fuel)say('Out of fuel.');
 const before=open;useW();if(open&&open!==before){const s=(x.searched??={});if(!s[open]){s[open]=1;xp('Scavenging');if(Math.random()<level('Scavenging')*.1)g.box[open].push({id:pick(LOOT.shop),age:0})}
  if($('ui').hidden){lootOnly=true;$('ui').hidden=false}ui()}};
// Loot panel is separate from the backpack
const uiW=ui;ui=()=>{uiW();const u=$('ui');if(!lootOnly)return;if(!open){lootOnly=false;u.hidden=true;return}const br=u.querySelector('br');while(br?.nextSibling)br.nextSibling.remove()};
const keyW=onkeydown;onkeydown=e=>{const k=e.key.toLowerCase();if(!paused()&&!e.repeat){
 if(k=='i'&&lootOnly){lootOnly=false;return ui()}if(k=='k')lootOnly=false;if(k=='m')return showMap();if(k=='r')return radio()}keyW(e)};
const clickW=$('ui').onclick;$('ui').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=g.p,x=X0(),a=b.dataset.a||'',n=+a.slice(4),id=a.startsWith('use_')&&p.inv[n]?.id;
 if(ITEMS[id]?.place){x.gens.push({k:ITEMS[id].place,x:p.x,y:p.y,fuel:0});p.inv.splice(n,1);xp('Building',2);say('Placed.');return ui()}
 if(b.dataset.c=='stew'&&!powered()&&!nearThing('fire',48))return say('Cooking needs power or a campfire.');
 if(b.dataset.c=='generator'&&level('Crafting')<1)return say('Needs Crafting level 1.');
 const len=p.inv.length,key=p.inv.map(i=>i.id)+'';clickW(e);const changed=key!=p.inv.map(i=>i.id)+'';
 if(b.dataset.c&&changed)xp(b.dataset.c=='stew'||ITEMS[b.dataset.c]?.cooked?'Cooking':'Crafting');if((id=='bandage'||id=='medkit')&&changed){x.bleed=0;xp('First aid')}};
function stash(){const q=road(),k=K(q.x/T|0,q.y/T|0);(g.drop??={})[k]=['beans','water','medkit','battery','fuel','ammo9'].map(id=>({id,age:0}));X0().marks.push({...q,c:'#fc4'});return q}
function radio(){const p=g.p,x=X0();if(!x.grid&&!nearThing('gen',320)){const i=p.inv.findIndex(q=>q.id=='battery');if(i<0)return say('Radio needs a battery or power.');p.inv.splice(i,1);ui()}
 if(x.w==5)return say('Radio: static. The storm kills the signal.');
 if(x.day!=g.day){x.day=g.day;const s=stash();return say('EMERGENCY: supply drop in '+district(s.x,s.y)+' (map).')}
 say(pick(['Weather report: '+WX[x.next]+' coming.','Survivor: "Police stations still have guns."','Survivor: "Runners out there. Stay quiet."']))}
// drawing
const drW=draw;draw=now=>{drW(now);const p=g.p,x=X0(),cx=Math.max(0,Math.min(W*T-480,CAM().x-240))|0,cy=Math.max(0,Math.min(H*T-300,CAM().y-150))|0;
 const at=(o,f)=>{const a=o.x-cx,b=o.y-cy;if(a>-20&&a<500&&b>-20&&b<320)f(a,b)};
 for(const o of x.gens)at(o,(a,b)=>{if(o.k=='fire'){rect('#6b3f22',a-6,b+3,12,3);rect(now/150&1?'#f80':'#fc3',a-3,b-5,6,8)}else{rect('#b33',a-7,b-5,14,10);rect(o.fuel?'#7f7':'#333',a+2,b-3,3,3)}});
 for(const n of x.npc)if(n.y<GH*T)at(n,(a,b)=>{actor('survivor',{v:n.k},a,b,now,true,Math.cos(n.a),false,false,['#3f8f7a','#7a5a9a','#4a6a8c'][n.k],'#d9a77c');rect('#8fe',a-1,b-32,3,3)});
 rect(`rgba(40,50,60,${x.fade})`,0,0,480,300);if(x.w==2)rect('#bcc5c855',0,0,480,300);if(x.w==5&&now%7000<90)rect('#fff8',0,0,480,300);
 if(night()>.3&&indoors(p.x,p.y)&&powered())rect('#ffcc6630',0,0,480,300);
 X.fillStyle='#eee';X.font='9px monospace';X.fillText(`${district(p.x,p.y)} · ${WX[x.w]} · ${x.temp.toFixed(1)}°C · Power ${powered()?'ON':'OFF'} · ${weight().toFixed(1)}/${cap()}kg${x.bleed?' · BLEEDING':''}`,6,23)};
// map: tap to add a marker
const O=document.createElement('div');O.id='map';O.hidden=true;O.style.cssText='position:fixed;inset:0;margin:0;max-width:none;z-index:7;background:#090b0aee;text-align:center';
O.innerHTML='<button type="button" data-map-action="zoom">Zoom</button><button type="button" data-map-action="safehouse">Safehouse here</button><button type="button" data-map-action="close">Close map ✕</button><br><canvas width="440" height="280" style="height:80%;width:auto;max-width:100%"></canvas><br><small></small>';document.body.append(O);
const C=O.querySelector('canvas'),Q=C.getContext('2d');let zoom=1,view;
function paint(){const x=X0(),w=440/zoom,h=280/zoom,l=zoom>1?g.p.x/T-w/2:0,t=zoom>1?g.p.y/T-h/2:0;view={l,t};Q.setTransform(zoom,0,0,zoom,-l*zoom,-t*zoom);Q.fillStyle='#000';Q.fillRect(l,t,w,h);
 for(const k in x.seen){const[a,b]=k.split(',').map(n=>n*16);for(let j=b;j<b+16&&j<GH;j++)for(let i=a;i<a+16&&i<W;i++){const v=g.m[j][i];Q.fillStyle=v==1?'#888':v==3?'#d9a066':v==7?'#1e3320':'#35492f';Q.fillRect(i,j,1,1)}}
 Q.fillStyle='#fff';Q.font=`${9/Math.sqrt(zoom)}px monospace`;for(const[n,a,b]of[['Old Suburbs',5,20],['Farmland',5,130],['Residential',80,60],['Downtown',170,100],['Police & Hospital',255,140],['Industrial',365,200]])Q.fillText(n,a,b);
 for(const m of[...x.marks,{...g.p,c:'#f33'}]){Q.fillStyle=m.c;Q.fillRect(m.x/T-2,m.y/T-2,4,4)}O.querySelector('small').textContent='Tap to mark. Skills: '+(Object.keys(x.sk).map(k=>k+' '+level(k)).join(', ')||'none yet')}
function showMap(){O.hidden=!O.hidden;if(!O.hidden)paint()}
O.onclick=e=>{const action=e.target.closest('[data-map-action]')?.dataset.mapAction;if(action==='close'){O.hidden=true;return}if(action==='zoom'){zoom=zoom==4?1:zoom*2;paint();return}if(action==='safehouse'){X0().marks.push({x:g.p.x,y:g.p.y,c:'#4cf'});paint();return}
 else if(e.target==C){const r=C.getBoundingClientRect(),k=Math.min(r.width/440,r.height/280);X0().marks.push({x:(view.l+(e.clientX-r.left-(r.width-440*k)/2)/k/zoom)*T,y:(view.t+(e.clientY-r.top)/k/zoom)*T,c:'#d6f'});paint()}};
const tools=document.createElement('div');tools.style.cssText='position:fixed;top:52px;left:4px;margin:0;z-index:2';tools.innerHTML='<button>MAP</button><button>RADIO</button>';document.body.append(tools);
tools.onclick=e=>{if(paused())return;e.target.textContent=='MAP'?showMap():radio()};

// Close the map reliably with Escape; M toggles it from the keyboard.
document.addEventListener('keydown',e=>{if(O.hidden)return;if(e.key==='Escape'){e.preventDefault();O.hidden=true}else if(e.key.toLowerCase()==='m'){e.preventDefault();showMap()}});
