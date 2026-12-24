'use strict';
/* No names, content, card links, IP addresses or device fingerprint are stored. */
(() => {
 const c=window.EclatBackendConfig||{}, url=c.url, key=c.publishableKey;
 const kinds=['christmas','newyear','birthday','thanks','celebrate'];
 const songs=['none','custom','jingle-bells','we-wish','deck-halls','o-tannenbaum','joy-to-world','sugar-plum','silent-night','first-noel','fete-kinshasa','lelo','mulunge','auditorat','grand-monde','eloko','yo-pe','loi','yolele','bilolo','likolo'];
 const allowed=()=>{try{return navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=='1'&&window.doNotTrack!=='1'&&localStorage.getItem('eclat_analytics_off')!=='1'}catch{return false}};
 const device=()=>{
  const ua=navigator.userAgent||'';
  if(/iPhone/i.test(ua))return 'iphone';
  if(/Android/i.test(ua))return /Mobile/i.test(ua)?'android':'tablet';
  if(/iPad/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return 'tablet';
  if(/Windows NT|Macintosh|X11|CrOS/.test(ua))return 'desktop';
  const narrow=matchMedia('(max-width: 640px)').matches, touch=matchMedia('(pointer: coarse)').matches;return touch?(narrow?'mobile':'tablet'):'desktop'};
 const row=(event_kind,occasion=null,music=null)=>({event_kind,device:device(),occasion,music});
 const occasionOf=v=>kinds.includes(v)?v:'other';
 const songOf=v=>songs.includes(v)?v:'other';
 async function send(rows){
  if(!allowed()||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url||'')||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key||'')||!rows.length)return false;
  try{const r=await fetch(url+'/rest/v1/eclat_analytics_events',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(rows),keepalive:true,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});return r.ok}catch{return false}
 }
 function day(){return new Intl.DateTimeFormat('fr-CA',{timeZone:'Africa/Kinshasa',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
 let countedVisit=false;
 async function visit(){
  if(countedVisit||!allowed()||document.visibilityState==='hidden')return;countedVisit=true;
  let marker=false;try{marker=sessionStorage.getItem('eclat_session_day')!==day()}catch{}
  const rows=[row('visit')];if(marker)rows.push(row('session'));
  if(await send(rows)&&marker){try{sessionStorage.setItem('eclat_session_day',day())}catch{}}
 }
 const seen=new WeakSet();
 function created(cards){return send(cards.slice(0,10).map(d=>row('card_created',occasionOf(d.occasion),songOf(d.music))))}
 function opened(d){if(!d||typeof d!=='object'||seen.has(d))return;seen.add(d);return send([row('card_opened',occasionOf(d.occasion),songOf(d.music))])}
 function shared(occasion){return send([row('share_click',occasionOf(occasion))])}
 function update(){document.querySelectorAll('[data-analytics-toggle]').forEach(b=>{b.textContent=allowed()?'Statistiques anonymes : actives':'Statistiques anonymes : désactivées';b.setAttribute('aria-pressed',String(!allowed()));if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')b.disabled=true;})}
 document.querySelectorAll('[data-analytics-toggle]').forEach(b=>b.addEventListener('click',()=>{try{if(allowed())localStorage.setItem('eclat_analytics_off','1');else localStorage.removeItem('eclat_analytics_off')}catch{}update();if(allowed())visit()}));
 window.addEventListener('storage',e=>{if(e.key==='eclat_analytics_off'||e.key===null)update()});
 window.addEventListener('pageshow',update);
 update();if(document.visibilityState==='visible')visit();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')visit()});
 window.EclatAnalytics={created,opened,shared};
})();
