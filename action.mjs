import OBR,{ready} from "./sdk.mjs";
import {bounded} from "./ready.mjs";
import {COMMAND,PREFIX} from "./config.mjs";
const buttons=[...document.querySelectorAll("button[data-tier],button[data-command]")];
const status=document.getElementById("startup-status");
const ACK=PREFIX+"/ack";
let seq=0,connectionId;
async function request(type,extra={},ms=3000){
 const token=Date.now()+"-"+(++seq)+"-"+Math.random().toString(36).slice(2);
 let unsub;
 try{
  return await bounded(new Promise((resolve,reject)=>{
   unsub=OBR.broadcast.onMessage(ACK,event=>{
    if(event.data?.token!==token)return;
    if(event.data.ok)resolve();else reject(new Error(event.data.error||"Błąd wtyczki."));
   });
   OBR.broadcast.sendMessage(COMMAND,{type,token,...extra},{destination:"LOCAL"}).catch(reject);
  }),"Moduł tła Djurum",ms);
 }finally{if(typeof unsub==="function")unsub()}
}
try{
 await ready();connectionId=await bounded(OBR.player.getConnectionId(),"Identyfikacja gracza");
 status.textContent="Łączenie z modułem tła…";
 let lastError;
 for(let i=0;i<3;i++){try{await request("ping",{},1500);lastError=null;break}catch(e){lastError=e}}
 if(lastError)throw lastError;
 status.textContent="";
 window.djurumStarted();
 buttons.forEach(b=>b.disabled=false);
 for(const b of buttons)b.addEventListener("click",async()=>{
  buttons.forEach(x=>x.disabled=true);
  try{await (b.dataset.command==="add-wound"?request("add-wound",{},5000):request("draw",{tier:Number(b.dataset.tier)},5000));status.textContent=""}
  catch(e){status.textContent=e.message;status.classList.add("error-message");console.error("Djurum:",e)}
  finally{setTimeout(()=>buttons.forEach(x=>x.disabled=false),500)}
 });
}catch(e){
 console.error("Djurum:",e);status.textContent=e.message;status.classList.add("error-message");window.djurumStarted();
 // The default action has enough height for the normal menu, expand only when reporting an error.
 if(OBR.isReady)void OBR.action.setHeight(138).catch(console.error);
}
