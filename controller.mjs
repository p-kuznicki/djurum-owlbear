// No browser dependency. The controller runs in the background iframe.
import {DRAW_MS,PANEL_SIZE, CARD_SIZE, GEAR_SIZE, STRIP_SIZE} from "./config.mjs";
import {sizeFor,clampPos,findPos,updateCard} from "./state.mjs";
import {newId} from "./engine.mjs";
export function createController({engine,state,screen,save,open,close,sendReveal,playerName,onError=console.error,clock=()=>Date.now(),sleep=ms=>new Promise(r=>setTimeout(r,ms))}){
 let lastDraw=-Infinity,queue=[],showing=false,chain=Promise.resolve(),hoverId=null;
 const hidden=new Set(),seen=new Set();
 const serial=fn=>{const job=chain.then(fn);chain=job.catch(onError);return job;};
 const showPanel=async()=>{
  state.panel=clampPos(state.panel,PANEL_SIZE,await screen());
  await open("panel",PANEL_SIZE,state.panel,{});
 };
 const showCard=async c=>{
  if(hidden.has(c.id))return;
  const size=sizeFor(c);
  c.pos=clampPos(c.pos,size,await screen());
  const card=engine.display(c);
  await open("card/"+c.id,size,c.pos,{id:c.id,card:card.id,wounds:c.wounds,collapsed:Number(c.collapsed&&!c.gear),gear:c.gear||""});
 };
 const clearHover=async()=>{if(hoverId!==null){hoverId=null;await close("preview")}};
 const restore=async()=>{await clearHover();for(const c of state.cards)await showCard(c);await save(state)};
 async function revealLoop(){
  if(showing)return;showing=true;
  try{
   while(queue.length){
    const event=queue.shift(), viewport=await screen();
    const width=Math.max(220,Math.min(560,viewport.width-32,Math.floor((viewport.height-70)*88/63)));
    const height=Math.ceil(width*63/88)+43;
    try{
     await serial(clearHover);
     await open("reveal",{width,height},{x:Math.max(8,(viewport.width-width)/2),y:Math.max(8,(viewport.height-height)/2)},{card:event.card,name:event.name});
     await sleep(DRAW_MS);
    }catch(error){onError(error)}
    finally{
     await close("reveal").catch(onError);
     if(event.instanceId){await serial(async()=>{
      hidden.delete(event.instanceId);
      const c=state.cards.find(x=>x.id===event.instanceId);
      if(c){await showCard(c);await save(state)}
     }).catch(onError)}
    }
   }
  }finally{showing=false;if(queue.length)void revealLoop()}
 }
 function enqueue(event){
  if(!event||typeof event.eventId!=="string"||seen.has(event.eventId)||!engine.cards.has(event.card)||typeof event.name!=="string")return;
  seen.add(event.eventId);if(seen.size>500)seen.delete(seen.values().next().value);
  queue.push({...event,name:event.name.slice(0,100)});void revealLoop();
 }
 async function draw(tier){
  if(![1,2,3,4].includes(tier)||clock()-lastDraw<500)return;
  lastDraw=clock();
  const card=engine.draw(tier), instance=engine.makeInstance(card);
  if(instance){
   instance.pos=findPos(state,await screen(),instance.gear?GEAR_SIZE:CARD_SIZE);
   state.cards.push(instance);hidden.add(instance.id);await save(state);
  }
  const event={eventId:newId(),card:card.id,name:await playerName()};
  enqueue({...event,instanceId:instance?.id});
  await sendReveal(event).catch(onError);
 }
 async function addWound(){
  // Direct R: no draw, public reveal or broadcast. Persist exactly one independent card.
  const instance=engine.makeInstance(engine.cards.get("07"));
  instance.pos=findPos(state,await screen(),CARD_SIZE);
  state.cards.push(instance);await save(state);
  await showCard(instance);
 }
 async function command(msg){
  if(!msg||typeof msg!=="object")return;
  if(msg.type==="restore")return restore();
  if(msg.type==="unhover"){if(hoverId===msg.id)await clearHover();return;}
  if(msg.type==="draw")return draw(Number(msg.tier));
  if(msg.type==="add-wound")return addWound();
  if(msg.type==="move"&&msg.key==="panel"){
   if(!Number.isFinite(msg.dx)||!Number.isFinite(msg.dy))return;
   state.panel={x:state.panel.x+msg.dx,y:state.panel.y+msg.dy};
   await showPanel();await save(state);return;
  }
  const card=state.cards.find(c=>c.id===msg.id);
  if(!card||hidden.has(card.id))return;
  if(msg.type==="hover"&&card.collapsed&&!card.gear&&!showing){
   await clearHover();
   const v=await screen(),width=Math.min(350,v.width-16),height=Math.ceil(width*63/88);
   const below=card.pos.y+STRIP_SIZE.height+8;
   const above=card.pos.y-height-8;
   if(below+height>v.height-8&&above<8)return;
   const pos=clampPos({x:card.pos.x,y:below+height<=v.height-8?below:above},{width,height},v);
   hoverId=card.id;
   await open("preview",{width,height},pos,{card:engine.display(card).id});
   return;
  }
  if(hoverId===card.id)await clearHover();
  if(msg.type==="move"&&Number.isFinite(msg.dx)&&Number.isFinite(msg.dy)){
   card.pos={x:card.pos.x+msg.dx,y:card.pos.y+msg.dy};
   await showCard(card);await save(state);return;
  }
  if(msg.type==="toggle"&&!card.gear){
   card.collapsed=!card.collapsed;await showCard(card);await save(state);return;
  }
  let changed;
  if(msg.type==="heal"&&!card.gear)changed=updateCard(state,card.id,engine.heal);
  if(msg.type==="gear"&&card.gear&&["shield","armor","none"].includes(msg.protection))changed=updateCard(state,card.id,c=>engine.resolveArmor(c,msg.protection));
  if(changed){
   await save(state);
   if(changed.next)await showCard(changed.next);else await close("card/"+changed.id);
  }
 }
 return {command:msg=>serial(()=>command(msg)),restore:()=>serial(restore),receive:event=>enqueue(event)};
}
