const {app,BrowserWindow}=require('electron'),path=require('path');
app.whenReady().then(()=>{const w=new BrowserWindow({width:1280,height:800,backgroundColor:'#0d100e',autoHideMenuBar:true});
w.removeMenu();w.loadFile(path.join(__dirname,'www/index.html'));
w.webContents.on('before-input-event',(e,i)=>{if(i.type=='keyDown'&&i.key=='F11'){w.setFullScreen(!w.isFullScreen());e.preventDefault()}})});
app.on('window-all-closed',()=>app.quit());
