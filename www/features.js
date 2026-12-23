// WINDOWS (22 = open), FURNITURE, COOKING, WATER CONTAINERS
const OPEN=22,FURN={6:'Storage crate',8:'Bed',16:'Table',17:'Chair',18:'Bookshelf',19:'Rain barrel',20:'Stove'};
['#6b4a2a','#35492f','#7a6248','#7a6248','#7a6248','#7a6248','#7a6248'].forEach((c,i)=>COL[16+i]=c);
for(const[v,n]of Object.entries(FURN))ITEMS['f'+v]={n,w:3,tile:+v};
Object.assign(ITEMS,{empty:{n:'Empty bottle',w:.1},dirty:{n:'Dirty water',w:1,drink:35},jug:{n:'Empty jerrycan',w:.8},jugd:{n:'Jerrycan (dirty)',w:3,q:4},jugc:{n:'Jerrycan (clean)',w:3,q:4},
rice:{n:'Dry rice',w:.4},potato:{n:'Potato',w:.3,food:6,rot:6},egg:{n:'Egg',w:.1,food:6,rot:4},flour:{n:'Flour',w:.5}});
const dish=(id,n,need,food,drink=0,tool)=>{ITEMS[id]={n,w:.5,food,drink,rot:3,cooked:1};RECIPES[id]=[need,1];if(tool)TOOL[id]=tool};
dish('boiledrice','Boiled rice','rice water',40,5,'pot');dish('bakedpotato','Baked potato','potato',28);dish('omelette','Omelette','egg egg',35);
dish('soup','Vegetable soup','potato beans water',55,30,'pot');dish('pie','Apple pie','flour apple apple egg',70,5);
for(const[n,need,v]of[['Table','plank plank nails',16],['Chair','plank nails',17],['Bookshelf','plank plank plank nails',18],['Rain barrel','plank plank scrap nails',19],['Stove','scrap scrap scrap parts',20]]){RECIPES[n]=[need,0,v];TOOL[n]='hammer'}
RECIPES.jug=['scrap scrap',1];
LOOT.house.push('rice','potato','egg','flour','empty','potato','egg');LOOT.shop.push('rice','flour','potato','empty','jug');LOOT.shed.push('jug','empty');
const barrels=()=>X0().barrels??={};
const heat=()=>{if(nearThing('fire',48))return true;const c=g.p.x/T|0,r=g.p.y/T|0;for(let y=r-2;y<=r+2;y++)for(let x=c-2;x<=c+2;x++)if(g.m[y]?.[x]==20&&powered())return true;return false};
near=()=>{const p=g.p,c=p.x/T|0,r=p.y/T|0;return[[0,0],[Math.sign(p.fx),Math.sign(p.fy)],[0,-1],[0,1],[-1,0],[1,0]].map(([a,b])=>[c+a,r+b]).find(([x,y])=>[4,5,6,8,9,11,12,13,16,17,18,19,20,OPEN].includes(g.m[y]?.[x]))};
function boil(){let n=0;for(const i of g.p.inv){const to={dirty:'water',jugd:'jugc'}[i.id];if(to){i.id=to;n++}}if(n){say('Water boiled. Safe to drink.');ui()}return n}
const occupied=(x,y)=>[g.p,g.p2,...g.z].some(o=>o&&Math.abs(o.x-x*T-8)<12&&Math.abs(o.y-y*T-8)<12);
const useF=interact;interact=()=>{const p=g.p;if(p.drive!=null||nearCar()>=0)return useF();
 if(nearThing('fire',24)&&boil())return;
 const n=near();if(!n)return useF();const[x,y]=n,v=g.m[y][x],k=K(x,y);
 if(v==9&&!(g.bar[k]>20)){g.m[y][x]=OPEN;noise(p.x,p.y,40);return say('Window opened. You can climb through.')}
 if(v==OPEN){if(occupied(x,y))return say('Something is in the way.');g.m[y][x]=9;noise(p.x,p.y,30);return say('Window closed.')}
 if(v==18){g.box[k]??=[];g.m[y][x]=6;useF();g.m[y][x]=18;return}
 if(v==19){const b=barrels(),i=p.inv.findIndex(q=>q.id=='empty'||q.id=='jug'),jug=p.inv[i]?.id=='jug',need=jug?4:1;
  if(i<0)return say('Barrel holds '+(b[k]|0)+'. Bring an empty bottle or jerrycan.');if((b[k]|0)<need)return say('Not enough rainwater yet.');
  b[k]-=need;p.inv[i]={id:jug?'jugd':'dirty',age:0};say('Filled. Boil it before drinking.');return ui()}
 if(v==20){if(!powered())return say('The stove has no power.');if(!boil())say('Stove is hot. Open MAKE to cook.');return}
 if(v==16||v==17)return say(FURN[v]+'. Press BLOCK to pick it up.');
 useF()};
const blockF=barricade;barricade=()=>{const p=g.p,n=p.drive==null&&near();if(!n)return blockF();const[x,y]=n,v=g.m[y][x],k=K(x,y);
 if(v==OPEN)return say('Close the window first.');if(!FURN[v])return blockF();
 if(g.box[k]?.length)return say('Empty it first.');if(weight()+3>cap())return say('Too heavy.');
 g.m[y][x]=indoors(x*T+8,y*T+8)?2:0;delete g.box[k];delete barrels()[k];add('f'+v);noise(p.x,p.y,60);say('Picked up '+FURN[v]+'. Use it in your bag to place it.');ui()};
const clickF=$('ui').onclick;$('ui').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=g.p,a=b.dataset.a||'',c=b.dataset.c,n=+a.slice(4),it=a.startsWith('use_')&&p.inv[n],d=it&&ITEMS[it.id];
 if(d?.tile){const x=(p.x/T|0)+Math.sign(p.fx),y=(p.y/T|0)+Math.sign(p.fy);if(![0,2].includes(g.m[y]?.[x])||occupied(x,y))return say('Face a clear tile.');g.m[y][x]=d.tile;if(d.tile==6||d.tile==18)g.box[K(x,y)]=[];p.inv.splice(n,1);return ui()}
 if(it&&(it.id=='jugd'||it.id=='jugc')){p.water=Math.min(100,p.water+35);if(it.id=='jugd'){p.hp-=4;say('That water was dirty.')}it.q=(it.q??4)-1;if(!it.q)p.inv[n]={id:'jug',age:0};return ui()}
 if(ITEMS[c]?.cooked&&!heat())return say('Cooking needs a campfire or a powered stove.');
 const count=id=>p.inv.filter(i=>i.id==id).length,had=count('water'),id=it&&it.id;clickF(e);const used=had-count('water');
 if(used>0){for(let i=0;i<used;i++)add('empty');ui()}
 if(id=='dirty'&&!p.inv.includes(it)){p.hp-=10;add('empty');say('That water was dirty.');ui()}};
const decoF=deco;deco=(v,a,b,x,y)=>{decoF(v,a,b,x,y);
 if(v==OPEN){rect('#1a1d20',a+2,b+4,12,8);rect('#eee',a+1,b+2,3,12);rect('#eee',a+12,b+2,3,12)}
 if(v==16){rect('#a9743f',a+1,b+4,14,7);rect('#3a2a18',a+2,b+11,2,4);rect('#3a2a18',a+12,b+11,2,4)}
 if(v==17){rect('#a9743f',a+4,b+2,8,6);rect('#8a5a2a',a+4,b+8,8,4);rect('#3a2a18',a+4,b+12,2,3);rect('#3a2a18',a+10,b+12,2,3)}
 if(v==18){rect('#4a3422',a+1,b+1,14,14);for(let i=3;i<14;i+=5){rect('#c4483c',a+3,b+i,3,3);rect('#4a8fc4',a+7,b+i,3,3);rect('#d0b24a',a+11,b+i,2,3)}}
 if(v==19){rect('#5a3d22',a+3,b+2,10,13);rect('#4a8fc4',a+4,b+3,8,(barrels()[K(x,y)]|0)?4:1);rect('#888',a+3,b+9,10,1)}
 if(v==20){rect('#bbb',a+2,b+3,12,12);rect('#333',a+3,b+4,4,4);rect('#333',a+9,b+4,4,4);rect(powered()?'#f60':'#555',a+4,b+10,8,3)}};
const upF=update;update=dt=>{const t=g.t;upF(dt);if(g.t===t||!g.rain)return;const m=(g.t-t+1440)%1440,b=barrels();
 g.m.length&&Object.keys(b).forEach(k=>b[k]=Math.min(20,b[k]+m/30))};
// register new barrels so they collect rain
setInterval(()=>{if(g.guest)return;const p=g.p,c=p.x/T|0,r=p.y/T|0;for(let y=r-2;y<=r+2;y++)for(let x=c-2;x<=c+2;x++)if(g.m[y]?.[x]==19)barrels()[K(x,y)]??=0},500);
