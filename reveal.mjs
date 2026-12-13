import {url} from "./config.mjs";
const root=document.getElementById("root"),params=new URLSearchParams(location.search);
const id=params.get("card");
if(!/^\d{2}$/.test(id))throw Error("Nieprawidłowa karta.");
root.replaceChildren();
const name=document.createElement("div");name.className="draw-name";name.textContent=params.get("name")||"Gracz";
const art=document.createElement("img");art.className="art";art.src=url("cards/"+id+".webp");art.alt="Wylosowana karta";art.draggable=false;
root.append(name,art);

window.djurumStarted();
