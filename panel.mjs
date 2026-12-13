import {root,el,button,connect,send,draggable} from "./ui.mjs";
import {TIERS} from "./engine.mjs";
await connect();
root.replaceChildren();
const title=el("h1","","Obrażenia"), row=el("div","ranges");
let cooldown=false;
for(let t=1;t<=4;t++){
 const b=button(TIERS[t],"tier"+t,async()=>{
  if(cooldown)return;cooldown=true;
  const buttons=[...row.querySelectorAll("button")];
  buttons.forEach(x=>x.disabled=true);
  try{await send({type:"draw",tier:t})}
  finally{setTimeout(()=>{cooldown=false;buttons.forEach(x=>x.disabled=false)},500)}
 });
 b.setAttribute("aria-label","Obrażenia "+TIERS[t]);
 row.append(b);
}
root.append(title,row);
draggable(root,{move:(dx,dy)=>send({type:"move",key:"panel",dx,dy})});

window.djurumStarted();
