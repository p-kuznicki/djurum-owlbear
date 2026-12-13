export function waitReady(OBR, timeout=8000){
 return new Promise((resolve,reject)=>{
  if(!OBR?.isAvailable){reject(new Error("SDK: brak osadzenia w pokoju Owlbear Rodeo."));return}
  if(OBR.isReady){resolve();return}
  let unsub,done=false;
  const timer=setTimeout(()=>finish(new Error("SDK: Owlbear nie potwierdził gotowości (8 s).")),timeout);
  function finish(error){
   if(done)return;done=true;clearTimeout(timer);
   if(typeof unsub==="function")unsub();
   if(error)reject(error);else resolve();
  }
  try{
   unsub=OBR.onReady(()=>finish());
   if(done&&typeof unsub==="function")unsub();
   if(OBR.isReady)finish();
  }catch(e){finish(e)}
 });
}
export async function bounded(promise,label,ms=8000){
 let timer;
 try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+" — brak odpowiedzi.")),ms)})])}
 finally{clearTimeout(timer)}
}
