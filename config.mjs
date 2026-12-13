export const PREFIX="pl.djurum.injuries";
export const COMMAND=PREFIX+"/command";
export const REVEAL=PREFIX+"/reveal";
export const DRAW_MS=3000;
export const BASE=new URL("./",import.meta.url);
export const url=(page,params={})=>{
 const u=new URL(page,BASE);
 for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));
 return u.href;
};
export const popId=key=>PREFIX+"/"+key;
export const CARD_SIZE={width:255,height:185};
export const STRIP_SIZE={width:270,height:38};
export const PANEL_SIZE={width:270,height:82};
export const GEAR_SIZE={width:280,height:309};
