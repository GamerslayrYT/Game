const {contextBridge,ipcRenderer}=require('electron'),Lan={addListener:(ev,fn)=>{ipcRenderer.on('lan:'+ev,(_,d)=>fn(d))}};
for(const f of['host','find','join','send','stop','hide'])Lan[f]=a=>ipcRenderer.invoke('lan',f,a);
contextBridge.exposeInMainWorld('Capacitor',{Plugins:{Lan}});
