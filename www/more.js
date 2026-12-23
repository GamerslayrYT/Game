// MORE: roaming car spawns, new multi-storey buildings, new crops and fictional drugs
Object.assign(ITEMS,{potato:{n:'Potato',w:.2,food:18},tomato:{n:'Tomato',w:.1,food:8,drink:10,rot:4},
 pseed:{n:'Potato seeds (use to plant)',w:.1,sow:['potato',3]},tseed:{n:'Tomato seeds (use to plant)',w:.1,sow:['tomato',2]},
 dseed:{n:'Dreamleaf seeds (use to plant)',w:.1,sow:['leaf',4]},leaf:{n:'Dreamleaf',w:.1,drug:'leaf'},
 pills:{n:'Painkillers',w:.1,drug:'pills'},rush:{n:'Rush stimulant',w:.1,drug:'rush'}});
LOOT.house.push('pseed','tseed','pills');LOOT.shed.push('pseed','tseed','dseed');
Object.assign(LOOT,{apartment:[...LOOT.house,'pills','rush'],office:['water','battery','pills','rush','scrap','cloth'],
 pharmacy:['pills','pills','rush','bandage','medkit','water'],warehouse:['plank','nails','scrap','parts','parts','fuel','rope'],barn:['pseed','tseed','dseed','log','axe','potato'],gasstation:['fuel','fuel','water','beans','battery','scrap','parts'],mall:['beans','water','apple','bandage','apple','battery','scrap','nails']});
Object.assign(SIGN,{apartment:'#8a6ad0',office:'#4a90c0',pharmacy:'#3fbf6a',warehouse:'#d08a30',barn:'#c04a3a',gasstation:'#e4b52e',mall:'#b56acb'});
function addWorld(){g.more=1;g.sow??={};const slot={n:g.B.filter(b=>b[5]).length};
 const clear=(x,y,w,h)=>{if(Math.hypot(x-g.p.x/T,y-g.p.y/T)<24)return false;for(let j=y-2;j<y+h+3;j++)for(let i=x-2;i<x+w+2;i++)if(![0,7].includes(g.m[j]?.[i]))return false;return true};
 for(const[t,w,h,floors,count]of[['apartment',13,11,4,6],['office',11,10,5,4],['pharmacy',9,8,2,4],['warehouse',13,11,1,5],['barn',9,8,2,5],['gasstation',13,10,1,3],['mall',25,19,2,1]])
  for(let made=0,tries=0;made<count&&tries<5000;tries++){const x=3+rnd(W-w-6),y=3+rnd(GH-h-8);if(clear(x,y,w,h)){building(x,y,w,h,t,floors,slot);made++}}
 // Large, walkable parking areas with marked bays. They are placed beside existing roads.
 g.parkingLots??=[];
 for(let made=0,tries=0;made<5&&tries<7000;tries++){const w=18,h=13,x=3+rnd(W-w-6),y=3+rnd(GH-h-6);
  let free=true;for(let j=y;j<y+h&&free;j++)for(let i=x;i<x+w;i++)if(![0,7].includes(g.m[j]?.[i])){free=false;break}if(!free)continue;
  const roadSide=[g.m[y+h]?.[x],g.m[y-1]?.[x],g.m[y]?.[x-1],g.m[y]?.[x+w]].some(v=>v==1);if(!roadSide)continue;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)g.m[j][i]=1;
  g.parkingLots.push({x,y,w,h});made++}
 g.z=g.z.filter(z=>!solid(tile(z.x,z.y)));
 g.cars??=newCars();const road=(x,y)=>g.m[y]?.[x]==1;
 for(let made=0,tries=0;made<45&&tries<9000;tries++){const x=2+rnd(W-4),y=2+rnd(GH-4),flat=road(x-2,y)&&road(x+2,y),tall=road(x,y-2)&&road(x,y+2);
  if(!road(x,y)||!(flat||tall)||g.cars.some(c=>Math.hypot(c.x-x*T,c.y-y*T)<90)||Math.hypot(x*T-g.p.x,y*T-g.p.y)<80)continue;
  g.cars.push({x:x*T+8,y:y*T+8,a:flat?0:1.57,v:0,hp:rnd(3)?45+rnd(55):5+rnd(30),col:['#a8392f','#3d6d8c','#c49a36','#6b7a52','#888f99'][rnd(5)]});made++}}
const parkingDeco=deco;deco=(v,a,b,x,y)=>{parkingDeco(v,a,b,x,y);for(const lot of(g.parkingLots||[]))if(x>=lot.x&&x<lot.x+lot.w&&y>=lot.y&&y<lot.y+lot.h){
 // White bay dividers and a darker driving aisle, all painted over walkable pavement.
 const rx=x-lot.x,ry=y-lot.y;if(rx%4===0&&ry>1&&ry<lot.h-1)rect('#e8e6d0',a+1,b+2,1,T-4);
 if(ry===lot.h-3)rect('#3338',a,b,T,2);
 }};
const moreUp=update;update=dt=>{if(!g.guest&&g.B&&!g.more)addWorld();moreUp(dt);if(!g.guest)for(const p of[g.p,g.p2])if(p?.crash>0&&(p.crash-=dt)<=0){p.tired=Math.min(100,p.tired+40);say('A Rush wears off. Crash.')}};
const moreClick=$('ui').onclick;$('ui').onclick=e=>{const a=e.target.closest('button')?.dataset.a||'',n=+a.slice(4),p=g.p,it=a.startsWith('use_')&&p.inv[n],d=it&&ITEMS[it.id];
 if(g.guest||!d||!(d.sow||d.drug))return moreClick(e);
 if(d.sow){const x=(p.x/T|0)+Math.sign(p.fx),y=(p.y/T|0)+Math.sign(p.fy),k=K(x,y);if(![0,15].includes(g.m[y]?.[x]))return say('Face clear soil.');g.m[y][x]=12;g.crops[k]=g.day+d.sow[1];(g.sow??={})[k]=d.sow[0];say('Planted.')}
 else if(d.drug=='pills'){p.hp=Math.min(100,p.hp+15);p.stress=Math.max(0,p.stress-15);say('The pain dulls.')}
 else if(d.drug=='leaf'){p.stress=0;p.tired=Math.min(100,p.tired+10);p.food=Math.max(0,p.food-8);say('Calm, sleepy and hungry.')}
 else{if(p.crash>0){p.hp-=25;say('Too much. Your heart hammers.')}else say('A surge of energy.');p.st=100;p.tired=Math.max(0,p.tired-25);p.stress=Math.min(100,p.stress+25);p.crash=60}
 p.inv.splice(n,1);ui()};
const moreUse=interact;interact=()=>{const s=g.p.drive==null&&near();if(s){const[x,y]=s,k=K(x,y),crop=g.sow?.[k];if(g.m[y][x]==12&&crop){
 if(g.day<g.crops[k])return say('Not ripe yet.');for(let i=2+rnd(2);i>0;i--)g.p.inv.push({id:crop,age:0,wet:0});
 const seed={potato:'pseed',tomato:'tseed',leaf:'dseed'}[crop];g.p.inv.push({id:seed,age:0,wet:0});g.m[y][x]=0;delete g.sow[k];say('Harvested '+ITEMS[crop].n+'.');return ui()}}moreUse()};
const moreDeco=deco;deco=(v,a,b,x,y)=>{moreDeco(v,a,b,x,y);const c=v==12&&g.sow?.[K(x,y)];if(c&&g.day>=g.crops[K(x,y)]){rect('#5a3d22',a,b,T,T);for(let i=2;i<14;i+=5){rect('#4f8a3a',a+i,b+5,4,8);rect({potato:'#c8a46a',tomato:'#d8402f',leaf:'#7ee0a0'}[c],a+i,b+3,4,4)}}};
