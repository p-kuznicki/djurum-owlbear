import {CARD_SIZE, STRIP_SIZE, PANEL_SIZE, GEAR_SIZE} from "./config.mjs";
export const empty=()=>({version:1,panel:{x:55,y:110},cards:[]});
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
export function loadState(raw,engine){
 const seed=empty();
 if(!raw||raw.version!==1)return seed;
 if(finite(raw.panel))seed.panel=raw.panel;
 const ids=new Set();
 if(Array.isArray(raw.cards))seed.cards=raw.cards.filter(c=>c&&typeof c.id==="string"&&/^[\w-]{1,80}$/.test(c.id)&&!ids.has(c.id)&&ids.add(c.id)&&engine.cards.has(c.sourceId)&&[0,1,2].includes(c.wounds)&&Array.isArray(c.riders)&&[null,"E","EE"].includes(c.gear)&&(c.gear||c.wounds||c.riders.length)).map(c=>({...c,pos:finite(c.pos)?c.pos:{x:300,y:100},collapsed:!!c.collapsed}));
 return seed;
}
export const sizeFor=c=>c.gear?GEAR_SIZE:c.collapsed?STRIP_SIZE:CARD_SIZE;
export function clampPos(p,size,screen){
 const maxX=Math.max(8,screen.width-size.width-8),maxY=Math.max(8,screen.height-size.height-8);
 return {x:Math.round(Math.max(8,Math.min(maxX,p.x))),y:Math.round(Math.max(8,Math.min(maxY,p.y)))};
}
export function findPos(state,screen,size=CARD_SIZE){
 const occupied=[{...state.panel,...PANEL_SIZE},...state.cards.map(c=>({...c.pos,...sizeFor(c)}))];
 const free=(x,y)=>occupied.every(r=>x+size.width+9<=r.x||x>=r.x+r.width+9||y+size.height+9<=r.y||y>=r.y+r.height+9);
 for(let x=screen.width-size.width-24;x>=8;x-=size.width+18)
  for(let y=90;y+size.height<=screen.height-8;y+=size.height+18)if(free(x,y))return {x,y};
 return clampPos({x:screen.width-size.width-24-state.cards.length%5*20,y:90+state.cards.length%7*23},size,screen);
}
export function updateCard(state,id,update){
 const i=state.cards.findIndex(c=>c.id===id);if(i<0)return null;
 const next=update(state.cards[i]);
 if(next)state.cards[i]=next;else state.cards.splice(i,1);
 return {id,next};
}
