/** Djurum — independent rule engine. Every draw is with replacement. */
export const TIERS=Object.freeze({1:"1–3",2:"4–6",3:"7–9",4:"10–12"});
export const INITIAL_NAMES=Object.freeze({piotrek:"Piotrek",ania:"Ania",mg:"MG"});
export const newId=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
export function createEngine(definitions) {
 const cards=new Map(definitions.map(c=>[c.id,c]));
 if(cards.size!==40||[1,2,3,4].some(t=>definitions.filter(c=>c.tier===t).length!==10)) throw new Error("Nieprawidłowa talia.");
 const pool=tier=>definitions.filter(c=>c.tier===Number(tier));
 function draw(tier, rng=Math.random) {
  const available=pool(tier); if(!available.length)throw Error("Nieznany zakres obrażeń.");
  const n=rng();if(!(n>=0&&n<1))throw Error("Nieprawidłowe losowanie.");
  return available[Math.floor(n*available.length)];
 }
 function makeInstance(card, {id=newId(),pos=null}={}) {
  if(card.effects.includes("D")||card.effects.includes("Ś"))return null;
  const gear=card.effects.includes("E")?"E":card.effects.includes("EE")?"EE":null;
  const wounds=card.effects.includes("RR")?2:card.effects.includes("R")?1:0;
  const riders=card.effects.filter(x=>!["R","RR","E","EE"].includes(x));
  return {id,sourceId:card.id,wounds,riders,gear,pos,collapsed:false};
 }
 function display(instance) {
  if(instance.gear||instance.riders.length) return cards.get(instance.sourceId);
  return cards.get(instance.wounds===2?"28":"07");
 }
 function heal(instance) {
  if(instance.gear)throw Error("Najpierw rozpatrz osłonę.");
  if(instance.riders.length) return instance.wounds?{...instance,riders:[]}:null;
  return instance.wounds>1?{...instance,wounds:instance.wounds-1}:null;
 }
 function resolveArmor(instance,protection) {
  if(!instance.gear||!["shield","armor","none"].includes(protection))throw Error("Nieprawidłowa ochrona.");
  const wounds=protection==="shield"?0:protection==="armor"?(instance.gear==="EE"?1:0):(instance.gear==="EE"?2:1);
  return wounds?{...instance,gear:null,wounds,riders:[]}:null;
 }
 function actionLabel(instance){
  if(instance.gear)return "Rozpatrz osłonę";
  if(instance.riders.length&&instance.wounds)return "Usuń efekty dodatkowe";
  if(instance.wounds)return "Wylecz 1 ranę";
  return "Usuń kartę";
 }
 return {cards,pool,draw,makeInstance,display,heal,resolveArmor,actionLabel};
}
export function freshState(){
 return {version:2,viewer:"piotrek",players:Object.fromEntries(Object.entries(INITIAL_NAMES).map(([id,name])=>[id,{name,panel:{x:.035,y:.06},cards:[]}]))};
}
export function sanitizeState(value,engine){
 const seed=freshState();
 if(!value||value.version!==2||!value.players)return seed;
 for(const [id,p] of Object.entries(seed.players)){
  const s=value.players[id];if(!s)continue;
  if(typeof s.name==="string"&&s.name.trim())p.name=s.name.trim().slice(0,40);
  if(s.panel&&Number.isFinite(s.panel.x)&&Number.isFinite(s.panel.y))p.panel=s.panel;
  if(Array.isArray(s.cards)){
   const seen=new Set();
   p.cards=s.cards.filter(c=>c&&typeof c.id==="string"&&!seen.has(c.id)&&seen.add(c.id)&&engine.cards.has(c.sourceId)&&[0,1,2].includes(c.wounds)&&Array.isArray(c.riders)&&[null,"E","EE"].includes(c.gear)&&(c.gear||c.wounds||c.riders.length)).map(c=>({...c,collapsed:!!c.collapsed,pos:c.pos&&Number.isFinite(c.pos.x)&&Number.isFinite(c.pos.y)?c.pos:null}));
  }
 }
 if(seed.players[value.viewer])seed.viewer=value.viewer;
 return seed;
}
