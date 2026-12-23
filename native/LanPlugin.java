package com.deadlands.game;
import android.content.Context;
import android.net.nsd.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;

@CapacitorPlugin(name="Lan")
public class LanPlugin extends Plugin {
  static final String TYPE="_deadlands._tcp.";
  final ConcurrentHashMap<Integer,Socket> socks=new ConcurrentHashMap<>();
  final ExecutorService out=Executors.newSingleThreadExecutor();
  ServerSocket server; NsdManager.RegistrationListener reg; NsdManager.DiscoveryListener disc; int next=1;

  NsdManager nsd(){return (NsdManager)getContext().getSystemService(Context.NSD_SERVICE);}
  void emit(String ev,int id,String data){JSObject o=new JSObject();o.put("id",id);o.put("data",data);notifyListeners(ev,o);}
  void read(int id,Socket s){socks.put(id,s);try{s.setTcpNoDelay(true);}catch(Exception e){}new Thread(()->{
    try{BufferedReader r=new BufferedReader(new InputStreamReader(s.getInputStream(),"UTF-8"));String l;while((l=r.readLine())!=null)emit("msg",id,l);}catch(Exception e){}
    if(socks.remove(id,s))emit("left",id,"");}).start();}

  @PluginMethod public void host(PluginCall c){close();try{
    server=new ServerSocket(0);ServerSocket sv=server;
    new Thread(()->{try{while(true){Socket s=sv.accept();read(next++,s);}}catch(Exception e){}}).start();
    NsdServiceInfo i=new NsdServiceInfo();i.setServiceName(c.getString("name","Deadlands"));i.setServiceType(TYPE);i.setPort(sv.getLocalPort());
    reg=new NsdManager.RegistrationListener(){
      public void onServiceRegistered(NsdServiceInfo s){} public void onServiceUnregistered(NsdServiceInfo s){}
      public void onRegistrationFailed(NsdServiceInfo s,int e){emit("fail",0,"Could not announce game");} public void onUnregistrationFailed(NsdServiceInfo s,int e){}};
    nsd().registerService(i,NsdManager.PROTOCOL_DNS_SD,reg);c.resolve();
  }catch(Exception e){c.reject(e.getMessage());}}

  @PluginMethod public void find(PluginCall c){close();
    disc=new NsdManager.DiscoveryListener(){
      public void onDiscoveryStarted(String t){} public void onDiscoveryStopped(String t){} public void onServiceLost(NsdServiceInfo s){}
      public void onStartDiscoveryFailed(String t,int e){emit("fail",0,"Search failed");} public void onStopDiscoveryFailed(String t,int e){}
      public void onServiceFound(NsdServiceInfo s){resolve(s,3);}};
    nsd().discoverServices(TYPE,NsdManager.PROTOCOL_DNS_SD,disc);c.resolve();}
  void resolve(NsdServiceInfo s,int tries){nsd().resolveService(s,new NsdManager.ResolveListener(){
    public void onResolveFailed(NsdServiceInfo x,int e){if(tries>0)new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(()->resolve(s,tries-1),500);}
    public void onServiceResolved(NsdServiceInfo x){JSObject o=new JSObject();o.put("name",x.getServiceName());o.put("host",x.getHost().getHostAddress());o.put("port",x.getPort());notifyListeners("found",o);}});}

  @PluginMethod public void join(PluginCall c){new Thread(()->{try{
    Socket s=new Socket();s.connect(new InetSocketAddress(c.getString("host"),c.getInt("port")),5000);read(0,s);c.resolve();
  }catch(Exception e){c.reject("Could not connect");}}).start();}

  @PluginMethod public void send(PluginCall c){Socket s=socks.get(c.getInt("id",0));String d=c.getString("data");
    if(s==null){c.resolve();return;}out.execute(()->{try{OutputStream o=s.getOutputStream();o.write((d+"\n").getBytes("UTF-8"));o.flush();}catch(Exception e){try{s.close();}catch(Exception x){}}c.resolve();});}

  @PluginMethod public void hide(PluginCall c){try{if(reg!=null)nsd().unregisterService(reg);}catch(Exception e){}try{if(disc!=null)nsd().stopServiceDiscovery(disc);}catch(Exception e){}reg=null;disc=null;c.resolve();}
  void close(){try{if(reg!=null)nsd().unregisterService(reg);}catch(Exception e){}try{if(disc!=null)nsd().stopServiceDiscovery(disc);}catch(Exception e){}
    reg=null;disc=null;try{if(server!=null)server.close();}catch(Exception e){}
    for(Socket s:socks.values())try{s.close();}catch(Exception e){}socks.clear();}
  @PluginMethod public void stop(PluginCall c){close();c.resolve();}
}
