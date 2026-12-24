'use strict';
(() => {
 const $=id=>document.getElementById(id), config=window.EclatBackendConfig||{};
 const endpoint=config.url, key=config.publishableKey, valid=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(endpoint||'')&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(key||'');
 const fmt=new Intl.NumberFormat('fr-FR');
 const dayFmt=new Intl.DateTimeFormat('fr-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Africa/Kinshasa'});
 const displayDay=new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'short',timeZone:'Africa/Kinshasa'});
 const hourFmt=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',hourCycle:'h23',timeZone:'Africa/Kinshasa'});
 const labels={android:'Téléphone Android',iphone:'iPhone',mobile:'Téléphone non précisé',tablet:'Tablette',desktop:'Ordinateur',unknown:'Inconnu',christmas:'Noël',newyear:'Nouvel An',birthday:'Anniversaire',thanks:'Remerciements',celebrate:'Félicitations',none:'Sans musique',custom:'Musique personnelle',other:'Autre',lelo:'Lelo',mulunge:'Mulunge',auditorat:'Auditorat Diabo','grand-monde':'Grand Monde',bilolo:'Bilolo',likolo:'Likolo','eloko':'Eloko Oyo','yo-pe':'Yo Pe',loi:'Loi',yolele:'Yolele','fete-kinshasa':'Fête à Kinshasa','jingle-bells':'Jingle Bells','we-wish':'We Wish You a Merry Christmas','deck-halls':'Deck the Halls','o-tannenbaum':'Mon beau sapin','joy-to-world':'Joy to the World','sugar-plum':'Dance of the Sugar Plum Fairy','silent-night':'Douce nuit','first-noel':'The First Noel'};
 let token='',activeRequest=0;
 function dayKey(date){const p=Object.fromEntries(dayFmt.formatToParts(date).filter(v=>v.type!=='literal').map(v=>[v.type,v.value]));return p.year+'-'+p.month+'-'+p.day}
 async function request(path,opts={}){
  if(!valid)throw Error('Service non configuré.');
  const headers={apikey:key,...(opts.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})};
  const abort=new AbortController(), timer=setTimeout(()=>abort.abort(),15000);
  try{const r=await fetch(endpoint+path,{method:opts.method||'GET',headers,body:opts.body?JSON.stringify(opts.body):undefined,signal:abort.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok){const e=Error(r.status===401?'Session expirée ou identifiants incorrects.':'Service indisponible ('+r.status+').');e.status=r.status;throw e}return r.status===204?null:await r.json()}finally{clearTimeout(timer)}
 }
 async function signOut(message=''){
  activeRequest++;const hadToken=!!token;try{if(hadToken)await request('/auth/v1/logout?scope=local',{method:'POST'})}catch{}finally{token='';$('dashboard').hidden=true;$('login').hidden=false;$('password').value='';$('login-status').textContent=message;$('email').focus()}
 }
 $('login-form').addEventListener('submit',async e=>{
  e.preventDefault();$('login-submit').disabled=true;$('login-status').textContent='Connexion…';
  try{const data=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:$('email').value.trim(),password:$('password').value}});$('password').value='';if(typeof data?.access_token!=='string')throw Error('Connexion non confirmée.');token=data.access_token;
   const admin=await request('/rest/v1/eclat_analytics_admins?select=user_id&limit=1');
   if(!Array.isArray(admin)||!admin.length){await signOut('Ce compte n’a pas accès à l’administration.');return}
   try {
    localStorage.setItem('eclat_analytics_off','1');
    $('device-info').textContent='Tes prochaines visites et actions sur ce navigateur sont exclues des statistiques, même après déconnexion. Sur chaque autre appareil, connecte-toi ici avant de créer tes cartes.';
   } catch {
    $('device-info').textContent='Le stockage local est bloqué. Impossible de mémoriser l’exclusion de ce navigateur.';
   }
   $('login').hidden=true;$('dashboard').hidden=false;$('login-status').textContent='';await load();
  }catch(err){if(token)await signOut('Accès indisponible. Réessaie.');else $('login-status').textContent=err.status===400||err.status===401?'Identifiants incorrects ou compte non activé.':'Connexion indisponible. Réessaie.'}
  finally{$('login-submit').disabled=false}
 });
 function sum(rows,kind){return rows.filter(r=>r.event_kind===kind).reduce((a,r)=>a+Number(r.total||0),0)}
 function grouped(rows,kind,field){const m=new Map();for(const r of rows){if(r.event_kind!==kind||!r[field])continue;m.set(r[field],(m.get(r[field])||0)+Number(r.total||0))}return [...m].sort((a,b)=>b[1]-a[1])}
 function bars(id,entries,empty='Aucune donnée pour cette période.'){
  const box=$(id);box.replaceChildren();if(!entries.length||entries.every(x=>x[1]===0)){const p=document.createElement('p');p.className='empty';p.textContent=empty;box.append(p);return}
  const peak=Math.max(1,...entries.map(e=>e[1]));
  entries.forEach(([name,n])=>{const r=document.createElement('div'),label=document.createElement('label'),bar=document.createElement('progress'),v=document.createElement('span');r.className='bar';label.textContent=labels[name]||name;bar.max=peak;bar.value=n;bar.setAttribute('aria-label',(labels[name]||name)+' : '+fmt.format(n));v.textContent=fmt.format(n);r.append(label,bar,v);box.append(r)})
 }
 async function load(){
  const version=++activeRequest;const days=Number($('period').value)===30?30:7;
  const now=new Date(), today=dayKey(now), midnight=Date.parse(today+'T00:00:00+01:00'), start=new Date(midnight-(days-1)*86400000), end=new Date(midnight+86400000);
  $('refresh').disabled=true;$('dash-status').textContent='Chargement des statistiques…';
  try{
   const rows=[], base='/rest/v1/eclat_analytics_hourly?select=hour_bucket,event_kind,device,occasion,music,total&hour_bucket=gte.'+encodeURIComponent(start.toISOString())+'&hour_bucket=lt.'+encodeURIComponent(end.toISOString())+'&order=hour_bucket.asc,event_kind.asc,device.asc,occasion.asc.nullsfirst,music.asc.nullsfirst&limit=1000';
   for(let offset=0;;offset+=1000){const page=await request(base+'&offset='+offset);if(version!==activeRequest)return;if(!Array.isArray(page))throw Error('Réponse invalide.');rows.push(...page);if(page.length<1000)break;if(offset>=99000)throw Error('Trop de données. Choisis une période plus courte.')}
   const byDay=new Map(), byHour=new Map();
   for(let i=0;i<days;i++){const d=new Date(start.getTime()+i*86400000);byDay.set(dayKey(d),[displayDay.format(d),0])}
   rows.filter(r=>r.event_kind==='visit').forEach(r=>{const d=new Date(r.hour_bucket),k=dayKey(d),h=hourFmt.format(d)+' h';const existing=byDay.get(k);if(existing)existing[1]+=Number(r.total||0);byHour.set(h,(byHour.get(h)||0)+Number(r.total||0))});
   $('date-range').textContent=displayDay.format(start)+' – '+displayDay.format(now)+' · heure de Kinshasa';
   $('visits-today').textContent=fmt.format(byDay.get(today)?.[1]||0);$('sessions').textContent=fmt.format(sum(rows,'session'));$('created').textContent=fmt.format(sum(rows,'card_created'));$('opened').textContent=fmt.format(sum(rows,'card_opened'));$('shares').textContent=fmt.format(sum(rows,'share_click'));$('total-visits').textContent=fmt.format(sum(rows,'visit'))+' visites';
   bars('daily-chart',[...byDay.values()]);bars('hour-chart',[...byHour].sort((a,b)=>b[1]-a[1]).slice(0,6));bars('music-list',grouped(rows,'card_created','music').slice(0,10));bars('occasion-list',grouped(rows,'card_opened','occasion'));bars('device-list',grouped(rows,'visit','device'));
   $('dash-status').textContent='Actualisé à '+new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Kinshasa',hour:'2-digit',minute:'2-digit'}).format(new Date());
  }catch(err){if(version!==activeRequest)return;if(err.status===401){await signOut('Session expirée. Connecte-toi de nouveau.');return}$('dash-status').textContent='Impossible de charger les statistiques. Réessaie.'}
  finally{if(version===activeRequest)$('refresh').disabled=false}
 }
 $('refresh').addEventListener('click',load);$('period').addEventListener('change',load);$('logout').addEventListener('click',()=>signOut());
})();
