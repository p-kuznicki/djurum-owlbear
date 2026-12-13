import {root,el,button,connect,send,draggable,params} from "./ui.mjs";
import {url} from "./config.mjs";
import {createEngine} from "./engine.mjs";
const [definitions]=await Promise.all([fetch(url("cards.json")).then(r=>r.json()),connect()]);
const engine=createEngine(definitions);
const id=params.get("id"),card=engine.cards.get(params.get("card")),wounds=Number(params.get("wounds")),gear=params.get("gear"),collapsed=params.get("collapsed")==="1";
if(!card||!id)throw Error("Nieprawidłowa karta.");
root.replaceChildren();root.setAttribute("aria-label",card.name);
const img=el("img","art");img.src=url(card.image);img.alt=card.name;img.draggable=false;
const command=(type,extra={})=>send({type,id,...extra});
if(collapsed){
 root.classList.add("collapsed");
 const label=el("span","title",card.name);label.title=card.name;
 root.append(label,el("span","wounds",wounds===2?"RR":wounds===1?"R":""));
 let hoverTimer;
 const stop=()=>{clearTimeout(hoverTimer);void command("unhover").catch(console.error)};
 root.addEventListener("pointerenter",()=>{hoverTimer=setTimeout(()=>void command("hover").catch(console.error),400)});
 root.addEventListener("pointerleave",stop);
 root.addEventListener("pointerdown",stop);

}else root.append(img);
if(gear){
 root.classList.add("gear");
 const choices=el("div","gear-controls");
 choices.append(el("strong","","Wybierz ochronę"));
 for(const [protection,label] of [["shield","Tarcza"],["armor","Pancerz"],["none","Brak ochrony"]]){
  choices.append(button(label,"gear-choice",()=>command("gear",{protection})));
 }
 root.append(choices);
}else{
 const x=button("×","card-x",()=>command("heal"));
 x.title=card.effects.some(e=>!["R","RR"].includes(e))?(wounds?"Usuń efekty dodatkowe":"Usuń kartę"):"Wylecz 1 ranę";
 x.setAttribute("aria-label",x.title);
 root.append(x);
}
draggable(root,{move:(dx,dy)=>command("move",{dx,dy}),toggle:gear?null:()=>command("toggle")});

window.djurumStarted();
