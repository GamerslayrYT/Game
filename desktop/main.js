const {app,BrowserWindow,ipcMain}=require('electron'),path=require('path');
app.whenReady().then(()=>{const w=new BrowserWindow({width:1280,height:800,backgroundColor:'#0d100e',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false}});
const lan=require('./lan')((ev,d)=>{if(!w.isDestroyed())w.webContents.send('lan:'+ev,d)});ipcMain.handle('lan',(e,f,a)=>lan[f](a||{}));
w.removeMenu();w.loadFile(path.join(__dirname,'www/index.html'));
w.webContents.on('before-input-event',(e,i)=>{if(i.type=='keyDown'&&i.key=='F11'){w.setFullScreen(!w.isFullScreen());e.preventDefault()}})});
app.on('window-all-closed',()=>app.quit());
