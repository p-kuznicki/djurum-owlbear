import OBR,{ready} from "./sdk.mjs";
import {COMMAND} from "./config.mjs";
export const root=document.getElementById("root");
export const params=new URLSearchParams(location.search);
export const send=message=>OBR.broadcast.sendMessage(COMMAND,message,{destination:"LOCAL"});
export function status(message){root.replaceChildren();const span=document.createElement("div");span.className="status";span.textContent=message;root.append(span)}
export const el=(tag,cls="",text="")=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
export async function connect(){await ready()}
export function button(text,cls,action){
 const b=el("button",cls,text);b.type="button";
 b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await action()}catch(e){console.error(e);status("Błąd połączenia z Djurum. Odśwież pokój.")}finally{b.disabled=false}};
 return b;
}
export function draggable(target,{move,toggle}){
 let gesture=null;
 target.addEventListener("pointerdown",e=>{
  if(e.button!==0||e.target.closest("button,[data-no-drag]"))return;
  gesture={id:e.pointerId,x:e.screenX,y:e.screenY,dx:0,dy:0,moved:false};
  target.setPointerCapture(e.pointerId);e.preventDefault();
 });
 target.addEventListener("pointermove",e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  gesture.dx=e.screenX-gesture.x;gesture.dy=e.screenY-gesture.y;
  if(Math.hypot(gesture.dx,gesture.dy)>5){gesture.moved=true;target.classList.add("dragging")}
 });
 function end(e,cancel=false){
  if(!gesture||gesture.id!==e.pointerId)return;
  const g=gesture;gesture=null;target.classList.remove("dragging");
  if(target.hasPointerCapture(e.pointerId))target.releasePointerCapture(e.pointerId);
  if(!cancel)void Promise.resolve(g.moved?move(g.dx,g.dy):toggle?.()).catch(console.error);
 }
 target.addEventListener("pointerup",e=>end(e));
 target.addEventListener("pointercancel",e=>end(e,true));
 target.addEventListener("lostpointercapture",e=>end(e,true));
 if(toggle){
  target.tabIndex=0;
  target.addEventListener("keydown",e=>{if(e.target===target&&["Enter"," "].includes(e.key)){e.preventDefault();void toggle().catch(console.error)}});
 }
}
