(function(){
 const root=document.getElementById("root");
 let stopped=false;
 function fail(message){
  if(stopped)return;stopped=true;
  const current=document.getElementById("startup-status");
  if(current){current.textContent="Djurum: "+message;current.classList.add("error-message")}
  else if(root.dataset.starting==="true"){root.textContent="Djurum: "+message}
 }
 window.djurumStarted=()=>{stopped=true;clearTimeout(timer);delete root.dataset.starting};
 window.djurumFail=fail;
 root.dataset.starting="true";
 const timer=setTimeout(()=>fail("inicjalizacja trwa zbyt długo. Sprawdź konsolę (F12)."),18000);
 // Captures failed static module loads, unlike a perpetual loading screen.
 window.addEventListener("error",event=>{
  if(event.target instanceof HTMLScriptElement)fail("nie udało się załadować modułu JS. Uruchom npm run dev.");
  else if(event.message)fail(event.message);
 },true);
 window.addEventListener("unhandledrejection",event=>fail(event.reason?.message||"błąd inicjalizacji"));
})();
