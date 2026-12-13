// Bundle built locally from the official npm package, no runtime CDN.
import OBR from "./vendor/obr.mjs";
import {waitReady} from "./ready.mjs";
export default OBR;
export const ready=()=>waitReady(OBR);
