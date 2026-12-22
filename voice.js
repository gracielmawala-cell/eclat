'use strict';
(() => {
  const $=id=>document.getElementById(id), aud=$('voicePreview'), heard=$('receivedVoiceAudio'), music=$('musicAudio');
  let blob=null,url='',receivedUrl='',recorder=null,stream=null,timer=null,started=0,received=null,ducked=false,normalVolume=.45,intent=0,busy=false;
  const MAX_BYTES=400000, MAX_SEC=60, types=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'];
  const status=t=>$('voiceStatus').textContent=t;
  const baseType=t=>{const mime=String(t||'').split(';')[0].toLowerCase();return ({'audio/x-wav':'audio/wav','audio/x-m4a':'audio/mp4','audio/m4a':'audio/mp4','audio/mp3':'audio/mpeg'})[mime]||mime};
  const validType=t=>/^audio\/(webm|mp4|ogg|wav|mpeg)$/.test(t);
  function endTracks(){clearInterval(timer);timer=null;stream?.getTracks().forEach(t=>t.stop());stream=null}
  function update(){const has=!!blob;$('voiceRemove').classList.toggle('hidden',!has);aud.classList.toggle('hidden',!has);$('voiceShareConsent').classList.toggle('hidden',!has);$('voiceRecord').textContent=has?'Réenregistrer':'Enregistrer ma voix';$('voiceStop').classList.add('hidden');$('voiceRecord').disabled=false}
  function remove(){if(url)URL.revokeObjectURL(url);url='';blob=null;aud.pause();aud.removeAttribute('src');aud.load();$('voiceConsent').checked=false;update();status('Aucun message vocal.')}
  function stop(){intent++;if(recorder&&recorder.state!=='inactive'){try{recorder.stop()}catch{endTracks()}}}
  async function record(){if(recorder&&recorder.state!=='inactive')return;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status('Enregistrement non disponible sur ce navigateur. Tu peux importer un court fichier vocal.');return}const ticket=++intent;busy=true;EclatMusic.stopAll();aud.pause();$('voiceRecord').disabled=true;status('Autorise le microphone pour commencer…');let newStream=null;try{
    newStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});if(ticket!==intent){newStream.getTracks().forEach(t=>t.stop());busy=false;update();return}stream=newStream;
    const mime=types.find(t=>MediaRecorder.isTypeSupported(t));const candidate=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:32000});recorder=candidate;const chunks=[];let bytes=0;
    candidate.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);bytes+=e.data.size;if(bytes>MAX_BYTES)stop()}};
    candidate.onerror=()=>{busy=false;status('Enregistrement interrompu. Réessaie.');endTracks();update()};
    candidate.onstop=()=>{endTracks();busy=false;const next=new Blob(chunks,{type:baseType(candidate.mimeType||chunks[0]?.type)});if(next.size>0&&next.size<=MAX_BYTES&&validType(next.type))setBlob(next);else{update();status('Message trop volumineux ou format non pris en charge. Réduis sa durée.')}};
    started=performance.now();candidate.start(250);$('voiceStop').classList.remove('hidden');status('Enregistrement · 0:00 / 1:00');timer=setInterval(()=>{const sec=Math.floor((performance.now()-started)/1000);status('Enregistrement · '+Math.floor(Math.min(sec,MAX_SEC)/60)+':'+String(Math.min(sec,MAX_SEC)%60).padStart(2,'0')+' / 1:00');if(sec>=MAX_SEC)stop()},150);
  }catch{busy=false;newStream?.getTracks().forEach(t=>t.stop());endTracks();update();status('Micro indisponible ou permission refusée. Tu peux importer un fichier vocal.')}} 
  function setBlob(next){if(url)URL.revokeObjectURL(url);blob=next;url=URL.createObjectURL(blob);aud.src=url;$('voiceConsent').checked=false;update();status('Message vocal prêt · '+Math.ceil(blob.size/1024)+' Ko. Écoute-le avant de partager.')}
  async function importFile(f){if(!f)return;const mime=baseType(f.type)||({mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',webm:'audio/webm',ogg:'audio/ogg'}[f.name.split('.').pop().toLowerCase()]);if(!validType(mime)||f.size>MAX_BYTES){status('Choisis un fichier vocal audio de 400 Ko maximum.');return}const a=new Audio();const u=URL.createObjectURL(f);try{const duration=await new Promise((resolve,reject)=>{const fail=setTimeout(()=>reject(Error('timeout')),5000);a.onloadedmetadata=()=>{clearTimeout(fail);resolve(a.duration)};a.onerror=()=>{clearTimeout(fail);reject(Error('audio'))};a.src=u;a.preload='metadata'});if(!Number.isFinite(duration)||duration>MAX_SEC+.25){status('Le message doit durer au maximum une minute.');return}setBlob(new Blob([f],{type:mime}))}catch{status('Impossible de lire ce fichier vocal.')}finally{URL.revokeObjectURL(u);$('voiceImport').value=''}}
  function restoreMusic(){if(ducked){ducked=false;music.volume=normalVolume}}
  function duck(){if(!ducked){normalVolume=music.volume;ducked=true;music.volume=normalVolume*.23}}
  function clearReceived(){heard.pause();restoreMusic();heard.removeAttribute('src');heard.load();if(receivedUrl)URL.revokeObjectURL(receivedUrl);receivedUrl='';received=null;$('receivedVoice').classList.add('hidden')}
  function setupReceived(next){clearReceived();if(!next)return;received=next;$('receivedVoiceStatus').textContent='Une attention personnelle';receivedUrl=URL.createObjectURL(next);heard.src=receivedUrl;$('receivedVoice').classList.remove('hidden')}
  function playReceived(){if(!received)return;heard.currentTime=0;heard.play().catch(()=>{$('receivedVoiceStatus').textContent='Appuie sur Lecture pour écouter le message.'})}
  heard.addEventListener('playing',()=>{duck();$('receivedVoiceStatus').textContent='Message vocal en cours…'});heard.addEventListener('pause',restoreMusic);heard.addEventListener('ended',()=>{restoreMusic();$('receivedVoiceStatus').textContent='Message vocal terminé.'});
  // Music's volume controls can still be used while the voice is playing.
  for(const id of ['receivedVolume','previewVolume'])$(id).addEventListener('input',()=>{if(ducked){normalVolume=Number($(id).value)/100;music.volume=normalVolume*.23}});
  $('voiceRecord').onclick=record;$('voiceStop').onclick=stop;$('voiceRemove').onclick=remove;$('voiceImport').onchange=e=>importFile(e.target.files?.[0]);aud.addEventListener('play',()=>EclatMusic.stopAll());window.addEventListener('pagehide',()=>{stop();endTracks()});
  window.EclatVoice={blob:()=>blob,received:()=>received,consented:()=>!blob||$('voiceConsent').checked,recording:()=>busy,stop,clearReceived,setupReceived,playReceived,stopPreview:()=>{aud.pause();heard.pause()},validType,MAX_BYTES};update();
})();
