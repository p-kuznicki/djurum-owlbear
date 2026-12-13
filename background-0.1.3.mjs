import OBR,{ready} from "./sdk.mjs";
import {bounded} from "./ready.mjs";
import {PREFIX,COMMAND,REVEAL,url,popId} from "./config.mjs";
import {createEngine} from "./engine.mjs";
import {loadState} from "./state.mjs";
import {createController} from "./controller-0.1.3.mjs";
await ready();
const [definitions,playerId,connectionId]=await bounded(Promise.all([
 fetch(url("cards.json")).then(r=>{if(!r.ok)throw Error("Nie udało się pobrać talii.");return r.json()}),
 OBR.player.getId(),OBR.player.getConnectionId()
]),"Inicjalizacja gracza");
const engine=createEngine(definitions),storageKey=PREFIX+"/v1/"+OBR.room.id+"/"+playerId;
let saved;
try{saved=JSON.parse(localStorage.getItem(storageKey))}catch(e){console.warn("Djurum: odczyt zapisu",e)}
const state=loadState(saved,engine);
const report=e=>{console.error("Djurum",e)};
let screenFallback={width:1280,height:800};
const screen=async()=>{
 try{
  const [width,height]=await Promise.all([OBR.viewport.getWidth(),OBR.viewport.getHeight()]);
  if(width>0&&height>0)screenFallback={width,height};
 }catch(e){console.warn("Djurum: rozmiar widoku",e)}
 return screenFallback;
};
function save(state){
 try{localStorage.setItem(storageKey,JSON.stringify(state))}
 catch(e){report(e);if(OBR.notification?.show)void OBR.notification.show("Djurum: przeglądarka zablokowała zapis kart.", "WARNING").catch(report)}
}
const opened=new Set();
async function close(key){
 if(!opened.has(key))return;
 await OBR.popover.close(popId(key));opened.delete(key);
}
async function open(key,size,pos,params){
 // An existing SDK popover has no setPosition method. Reopen at the new anchor.
 await close(key);
 const page=key.startsWith("card/")?"card":key;
 await OBR.popover.open({
  id:popId(key),url:url(page+".html",params),
  width:size.width,height:size.height,
  anchorReference:"POSITION",anchorPosition:{left:pos.x,top:pos.y},
  anchorOrigin:{horizontal:"LEFT",vertical:"TOP"},
  transformOrigin:{horizontal:"LEFT",vertical:"TOP"},
  hidePaper:true,disableClickAway:true,marginThreshold:0
 });
 opened.add(key);
}
const controller=createController({engine,state,screen,save,open,close,
 sendReveal:event=>OBR.broadcast.sendMessage(REVEAL,event,{destination:"REMOTE"}),
 playerName:()=>OBR.player.getName(),onError:report});
OBR.broadcast.onMessage(COMMAND,event=>{
 // Commands are sent locally, never accept room-wide commands from other clients.
 if(event.connectionId!==connectionId)return;
 const msg=event.data;
 if(!msg||typeof msg!=="object")return;
 const ack=(ok,error)=>msg.token?OBR.broadcast.sendMessage(PREFIX+"/ack",{token:msg.token,ok,error},{destination:"LOCAL"}):Promise.resolve();
 if(msg.type==="ping"){void ack(true).catch(report);return}
 void controller.command(msg).then(()=>ack(true),e=>{report(e);return ack(false,e.message)}).catch(report);
});
OBR.broadcast.onMessage(REVEAL,event=>{
 if(event.connectionId===connectionId)return;
 // Never trust a remote-supplied instance id.
 const d=event.data;if(d)controller.receive({eventId:d.eventId,card:d.card,name:d.name});
});
// Warm the image cache without delaying startup.
for(const c of definitions){const img=new Image();img.src=url(c.image)}
await controller.restore();
document.getElementById("root").textContent="Djurum gotowy.";
window.djurumStarted();
