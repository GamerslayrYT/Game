// PC side of android's LanPlugin: mDNS _deadlands._tcp + newline-delimited TCP
const net=require('net'),{Bonjour}=require('bonjour-service');
module.exports=emit=>{let server,bj,next=1;const socks=new Map();
function read(id,s){let buf='';socks.set(id,s);s.setEncoding('utf8');s.setNoDelay(true);s.on('error',()=>{});
 s.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){emit('msg',{id,data:buf.slice(0,i)});buf=buf.slice(i+1)}});
 s.on('close',()=>{if(socks.get(id)===s){socks.delete(id);emit('left',{id,data:''})}})}
const hide=()=>{const b=bj;bj=null;if(b)b.unpublishAll(()=>b.destroy())};
const stop=()=>{hide();server?.close();server=null;for(const s of socks.values())s.destroy();socks.clear()};
const mdns=()=>bj=new Bonjour({},()=>emit('fail',{data:'Network discovery failed'}));
return{hide,stop,
 host:({name})=>new Promise((ok,no)=>{stop();server=net.createServer(s=>read(next++,s));server.on('error',no);server.listen(0,()=>{mdns().publish({name:name+' (PC '+(Math.random()*900+100|0)+')',type:'deadlands',port:server.address().port});ok(server.address().port)})}),
 find:()=>{stop();mdns().find({type:'deadlands'},s=>{const ip=(s.addresses||[]).find(a=>/^\d+\./.test(a)&&!a.startsWith('169.254'))||s.referer?.address;if(ip)emit('found',{name:s.name,host:ip,port:s.port})})},
 join:({host,port})=>new Promise((ok,no)=>{const s=net.connect({host,port});const t=setTimeout(()=>s.destroy(Error('timeout')),5000);s.once('error',no);s.once('connect',()=>{clearTimeout(t);read(0,s);ok()})}),
 send:({id=0,data})=>new Promise(ok=>{const s=socks.get(id);if(!s)return ok();s.write(data+'\n',()=>ok())})}};
