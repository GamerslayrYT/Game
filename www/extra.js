// Traits, guns, tools, animation, local co-op, main menu
const TRAITS={athlete:['Athlete','Sprinting tires you half as fast'],strong:['Strong','Carry 20kg, hit harder'],quiet:['Light-footed','Half as much noise'],marksman:['Marksman','Easier aim, more gun damage'],medic:['Medic','Healing works 50% better'],frugal:['Small appetite','Hunger and thirst drain slower'],tough:['Thick-skinned','Zombies hurt 30% less'],handy:['Handy','Extra plank, nail or cloth when crafting']};
let picks=[['athlete','quiet'],['strong','medic']],players=1,diff=1,fx=[];
const has_=(t,p=g.p)=>p.tr?.includes(t),DIFF=[['Easy',.6],['Normal',1],['Hard',1.6]];
const as=(p,fn)=>{const a=g.p;g.p=p;try{return fn()}finally{g.p=a}};
const TOOL={plank:'saw|axe',nails:'hammer',cloth:'knife|machete',rope:'knife|machete',bandage:'knife|machete',medkit:'knife|machete',axe:'hammer',club:'hammer',machete:'hammer',lantern:'hammer',stew:'pot',tee:'needle',hoodie:'needle',jacket:'needle',raincoat:'needle',vest:'hammer',Wall:'hammer',Door:'hammer',Window:'hammer','Clothes line':'hammer','Storage crate':'hammer',Bed:'hammer'};
const tool=t=>!t||g.p.inv.some(i=>t.split('|').includes(i.id)),tname=t=>t.split('|').map(i=>ITEMS[i].n).join(' or ');
const ui0=ui;ui=()=>{ui0();if(crafting)for(const b of $('ui').querySelectorAll('[data-c]')){const t=TOOL[b.dataset.c];if(t){b.innerHTML+=`<br><small>tool: ${tname(t)}</small>`;if(!tool(t))b.style.opacity=.4}}
 else for(const b of $('ui').querySelectorAll('[data-a^=use_]')){const i=g.p.inv[b.dataset.a.slice(4)];if(ITEMS[i.id].q)b.append(` ×${i.q??ITEMS[i.id].q}`)}};
const click0=$('ui').onclick;$('ui').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.c,t=TOOL[n];if(n&&!tool(t))return say('You need: '+tname(t));
 const hp=g.p.hp,count=id=>g.p.inv.filter(i=>i.id==id).length,had=n&&count(n);click0(e);
 if(has_('medic')&&g.p.hp>hp)g.p.hp=Math.min(100,g.p.hp+(g.p.hp-hp)*.5);
 if(has_('handy')&&['plank','nails','cloth'].includes(n)&&count(n)>had){g.p.inv.push({id:n,age:0,wet:0});ui()}};
const bar0=barricade;barricade=()=>tool('hammer')?bar0():say('You need a hammer.');
const atk0=attack;attack=()=>{const p=g.p,G=ITEMS[p.eq]?.gun;if(p.down||p.drive!=null)return;
 if(!G){const before=g.z.map(z=>[z,z.hp]);atk0();if(has_('strong'))for(const[z,h]of before)if(z.hp<h)z.hp-=(h-z.hp)*.35;return reap()}
 if(p.cd>0)return;const n=p.inv.findIndex(i=>i.id==G.ammo);if(n<0){p.cd=.4;return say('Click. No '+ITEMS[G.ammo].n+'.')}
 const a=p.inv[n];a.q=(a.q??ITEMS[G.ammo].q)-1;if(!a.q)p.inv.splice(n,1);p.cd=G.cd;
 const face=Math.atan2(p.fy,p.fx),sp=G.spread*(has_('marksman')?1.6:1),off=z=>{const d=Math.atan2(z.y-p.y,z.x-p.x)-face;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))},dist=z=>Math.hypot(z.x-p.x,z.y-p.y);
 let t=g.z.filter(z=>dist(z)<G.range&&off(z)<Math.max(sp,8/dist(z))&&see(p,z)).sort((a,b)=>dist(a)-dist(b));if(p.eq!='shotgun')t=t.slice(0,1);
 for(const z of t){z.hp-=G.hit*(has_('marksman')?1.35:1);z.stun=.4}
 const end=t[0]||{x:p.x+p.fx*G.range,y:p.y+p.fy*G.range};fx.push({x:p.x,y:p.y-3,a:end.x,b:end.y-3,t:performance.now()});noise(p.x,p.y,G.loud);reap();ui()};
const noise0=noise;noise=(x,y,r)=>noise0(x,y,has_('quiet')?r*.5:r);
// ZOMBIES chase the nearest standing player
const ai0=ai;ai=(z,dt)=>{const all=[g.p,g.p2].filter(p=>p&&!p.down&&p.hp>0),d=p=>Math.hypot(p.x-z.x,p.y-z.y),t=all.sort((a,b)=>d(a)-d(b))[0];if(!t)return;
 as(t,()=>{const h=t.hp;ai0(z,dt);if(t.hp<h)t.hp=h-(h-t.hp)*DIFF[diff][1]*(has_('tough')?.7:1)})};
// CO-OP: shared backpack, separate health
const CAM=()=>g.p2&&!g.lan&&g.p.drive==null?{x:(g.p.x+g.p2.x)/2,y:(g.p.y+g.p2.y)/2}:g.p;
const apart=()=>!g.lan&&(Math.abs(g.p.x-g.p2.x)>380||Math.abs(g.p.y-g.p2.y)>220),join=(a,b)=>{a.x=b.x;a.y=b.y};
let k2={},pad={};
function use2(){const a=g.p,b=g.p2;if(!b||b.down||a.drive!=null)return;
 if(a.down&&Math.hypot(a.x-b.x,a.y-b.y)<24)return revive(a);
 as(b,()=>{const n=near();if(n&&[4,5,6,9,11].includes(g.m[n[1]][n[0]])){interact0();if(apart()||!g.lan&&(b.y>=GH*T)!=(a.y>=GH*T))join(a,b)}
  else{const i=b.inv.findIndex(q=>q.id=='bandage'||q.id=='medkit');if(i>=0&&b.hp<80){b.hp=Math.min(100,b.hp+ITEMS[b.inv[i].id].heal);b.inv.splice(i,1);say('Player 2 patches up.');ui()}}})}
function revive(p){const i=g.p.inv.findIndex(q=>q.id=='bandage'||q.id=='medkit');if(i<0)return say('Need a bandage to revive.');g.p.inv.splice(i,1);p.down=false;p.hp=35;say('Back on your feet.');ui()}
const interact0=interact;interact=()=>{const a=g.p,b=g.p2;if(a.down)return;if(b?.down&&Math.hypot(a.x-b.x,a.y-b.y)<24)return revive(b);interact0();if(b&&!b.down&&(apart()||!g.lan&&(a.y>=GH*T)!=(b.y>=GH*T)))join(b,a)};
function act2(k){if(!g.p2||g.p2.down||paused())return;if(k=='enter')as(g.p2,()=>{const w=g.p.inv.filter(i=>ITEMS[i.id].dmg&&i.id!=g.p.wear?.id).sort((x,y)=>!!ITEMS[y.id].gun-!!ITEMS[x.id].gun||ITEMS[y.id].dmg-ITEMS[x.id].dmg)[0];g.p.eq=w?.id;attack()});if(k=='/')use2();if(k=='.')as(g.p2,()=>barricade())}
function step2(dt){const b=g.p2,a=g.p;if(b.inv!==a.inv)b.inv=a.inv;b.cd-=dt;
 const gp=navigator.getGamepads?.()[0];let dx=!!k2.arrowright-!!k2.arrowleft,dy=!!k2.arrowdown-!!k2.arrowup,run=k2[','];
 if(gp){if(Math.abs(gp.axes[0])>.4)dx=Math.sign(gp.axes[0]);if(Math.abs(gp.axes[1])>.4)dy=Math.sign(gp.axes[1]);run||=gp.buttons[5]?.pressed;for(const[i,k]of[[0,'enter'],[2,'/'],[1,'.']]){const on=gp.buttons[i]?.pressed;if(on&&!pad[i])act2(k);pad[i]=on}}
 if(a.drive==null)b.riding=false;else if(!g.lan||b.riding||Math.hypot(a.x-b.x,a.y-b.y)<40){b.riding=true;join(b,a);b.moving=false;return}
 b.moving=!b.down&&!!(dx||dy);run=run&&b.st>1&&b.moving;b.st=Math.max(0,Math.min(100,b.st+dt*(run?(has_('athlete',b)?-6:-12):6)));
 if(b.moving){b.fx=dx;b.fy=dx?0:dy;const l=Math.hypot(dx,dy),sp=k2.c?28:run?78:46,x=b.x,y=b.y;move(b,dx/l*sp*dt,dy/l*sp*dt);if(apart()){b.x=x;b.y=y}if(Math.random()<dt*2)as(b,()=>noise(b.x,b.y,run?110:k2.c?12:40))}}
const up0=update;update=dt=>{if(paused())return;const a=g.p,b=g.p2,{st,food,water,x,y}=a,held=keys;if(a.down)keys={};up0(dt);keys=held;
 if(has_('athlete')&&a.st<st)a.st+=(st-a.st)/2;if(has_('frugal')){if(a.food<food)a.food+=(food-a.food)*.4;if(a.water<water)a.water+=(water-a.water)*.4}
 if(!b)return;if(apart()&&a.drive==null&&Math.hypot(a.x-x,a.y-y)<8){a.x=x;a.y=y}step2(dt);
 for(const[p,o]of[[a,b],[b,a]]){if(p.hp<=0&&!p.down&&!o.down&&o.hp>0){p.down=true;say('Player down! Partner: use a bandage on them.')}if(p.down){if(o.down||o.hp<=0){a.hp=b.hp=0}else p.hp=1}}};
const kd=onkeydown;onkeydown=e=>{const k=e.key.toLowerCase();if(k=='escape')return openMenu();if(paused())return;
 if(g.p2&&(k.startsWith('arrow')||[',','.','/','enter'].includes(k))){e.preventDefault();k2[k]=1;if(!e.repeat)act2(k);return}if(!g.p.down)kd(e)};
const ku=onkeyup;onkeyup=e=>{delete k2[e.key.toLowerCase()];ku(e)};
// ANIMATED CHARACTERS (used when no sprite art is present)
const actor0=actor;actor=(kind,e,x,y,now,walk,face,hit,hurt,shirt,skin)=>{if(ART[kind]||ART[kind+(e.v+1)])return actor0(kind,e,x,y,now,walk,face,hit,hurt,shirt,skin);
 const Z=kind=='zombie',s=walk?Math.sin(now/(Z?170:90)+(e.v||0)*2):0,bob=walk?-Math.abs(s):Math.sin(now/400+(e.v||0))*.5,d=face<-.1?(e.flip=1,-1):face>.1?(e.flip=0,1):e.flip?-1:1;
 if(e.down){rect('#7a1f1fcc',x-10,y+2,20,6);rect(shirt,x-8,y,11,6);return rect(skin,x+3,y,6,6)}
 X.save();X.translate(x,y);rect('#0006',-6,6,12,3);X.scale(d,1);if(Z)X.rotate(.14+s*.08);const c=hurt?'#fff':shirt;
 rect('#252a38',-4+s*2,2,3,6-Math.max(0,s)*2);rect('#252a38',1-s*2,2,3,6-Math.max(0,-s)*2);
 rect(c,-4,-5+bob,8,8);rect(hurt?'#fff':skin,-3,-12+bob,7,7);rect(Z?'#2f3a22':'#2a1b10',-3,-13+bob,7,3);rect(Z?'#e33':'#111',2,-9+bob,2,2);
 if(Z){rect(skin,2,-4+bob+s,hit?11:8,2);rect(skin,1,-1+bob-s,hit?10:7,2)}else if(hit){rect(skin,3,-3+bob,8,2);rect('#bbb',10,-5+bob,3,5)}else{rect(c,-6+s*2,-4+bob,2,6);rect(skin,4-s*2,-4+bob,2,6)}X.restore()};
function drawP2(now){const b=g.p2;if(b&&g.p.drive==null){actor('survivor',b,b.x,b.y,now,b.moving,b.fx,b.cd>.3,false,'#3f8f7a','#c08a62');X.fillStyle='#8fe';X.font='8px monospace';X.fillText(`P${g.guest?1:2} ${Math.max(0,b.hp)|0}`,b.x-10,b.y-17)}
 fx=fx.filter(f=>now-f.t<90);for(const f of fx){X.strokeStyle='#ffe9a0';X.lineWidth=1;X.beginPath();X.moveTo(f.x,f.y);X.lineTo(f.a,f.b);X.stroke();rect('#fc6',f.x-3,f.y-3,6,6)}}
// MAIN MENU
const M=document.createElement('div');M.id='main';document.body.append(M);
const css=document.createElement('style');css.textContent='#main{position:fixed;inset:0;max-width:none;margin:0;padding:16px;overflow:auto;touch-action:pan-y;z-index:8;background:#0d100ef2;text-align:center}#main[hidden]{display:none}#main h1{font-size:40px;letter-spacing:6px;color:#c4483c;margin:8px}#main button{padding:9px 14px}#main .on{background:#8a5a2a}';document.head.append(css);
function paused(){return !M.hidden}
let page='home';function openMenu(){keys={};k2={};page='home';M.hidden=false;render()}
const B=(a,t,on)=>`<button data-m="${a}" class="${on?'on':''}">${t}</button>`;
function render(){let h='<h1>DEADLANDS</h1>';
 if(page=='home')h+=`<p>${B('resume','Continue')}${B('new1','New game')}${B('new2','Local co-op (2 players)')}</p><p>${[1,2,3].map(n=>B('save'+n,'Save '+n)+B('load'+n,'Load '+n)).join(' ')}</p><p>Zombie damage: ${DIFF.map((d,i)=>B('diff'+i,d[0],i==diff)).join('')}</p><p>${B('help','How to play')}</p><p>${msgT>0?msg:''}</p>`;
 else if(page=='help')h+='<p>P1: WASD move, Shift run, C sneak, E use, Space attack or shoot, B barricade, I bag, K craft, Esc menu. Touch buttons also work.</p><p>P2: arrows move, comma run, Enter attack, / use, period barricade, or a gamepad.</p><p>Crafting needs tools. Guns need matching ammo; police stations are the best place to look.</p>'+B('home','Back');
 else{for(let i=0;i<players;i++)h+=`<p>Player ${i+1}: choose two traits</p>`+Object.entries(TRAITS).map(([k,[n,d]])=>B('t'+i+k,`${n}<br><small>${d}</small>`,picks[i].includes(k))).join('');h+=`<p>${B('home','Back')}${B('start','Start (replaces autosave)')}</p>`}
 M.innerHTML=h}
M.onclick=e=>{const a=e.target.closest('button')?.dataset.m;if(!a)return;
 if(a=='resume')M.hidden=true;else if(a=='help'||a=='home')page=a;else if(a.startsWith('new')){players=+a[3];page='new'}else if(a.startsWith('diff'))diff=+a[4];
 else if(a.startsWith('save')||a.startsWith('load'))$('sv').onclick({target:{dataset:{[a[0]=='s'?'s':'l']:a[4]},blur(){}}});
 else if(a=='start'){newGame();g.p.tr=[...picks[0]];if(players==2)g.p2={x:g.p.x+10,y:g.p.y,hp:100,st:100,fx:0,fy:1,cd:0,stress:0,drive:null,tr:[...picks[1]],inv:g.p.inv};slot=null;M.hidden=true;ui()}
 else{const i=+a[1],k=a.slice(2),l=picks[i];if(!l.includes(k)){l.push(k);if(l.length>2)l.shift()}}
 render()};
render();
let saved;try{saved=localStorage.getItem('deadlandsauto')}catch{}if(!saved){newGame();render()}
