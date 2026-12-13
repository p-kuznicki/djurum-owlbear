import {url} from "./config.mjs";
const id=new URLSearchParams(location.search).get("card");
if(!/^\d{2}$/.test(id))throw Error("Nieprawidłowa karta.");
const art=document.createElement("img");art.className="art";art.src=url("cards/"+id+".webp");art.alt="Podgląd karty";art.draggable=false;
document.getElementById("root").append(art);

window.djurumStarted();
