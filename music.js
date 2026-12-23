'use strict';
/* Public-domain melodies in newly synthesized arrangements + published official players.
   External audio players load only when the listener opens the card or requests preview playback. */
(() => {
const catalog={
 'none':{title:'Sans musique',kind:'none'},
 'custom':{title:'Ma musique',desc:'Piste personnelle ou autorisée',kind:'local'},
 'jingle-bells':{title:'Jingle Bells',desc:'Clochettes · arrangement instrumental',kind:'local'},
 'we-wish':{title:'We Wish You a Merry Christmas',desc:'Clochettes festives · arrangement instrumental',kind:'local'},
 'deck-halls':{title:'Deck the Halls',desc:'Clochettes · arrangement instrumental',kind:'local'},
 'o-tannenbaum':{title:'Mon beau sapin (O Tannenbaum)',desc:'Piano · arrangement instrumental',kind:'local'},
 'joy-to-world':{title:'Joy to the World',desc:'Carillon · arrangement instrumental',kind:'local'},
 'sugar-plum':{title:'Dance of the Sugar Plum Fairy',desc:'Tchaïkovski · célesta, extrait arrangé',kind:'local'},
 'silent-night':{title:'Douce nuit (Silent Night)',desc:'Piano doux · arrangement instrumental',kind:'local'},
 'first-noel':{title:'The First Noel',desc:'Piano · arrangement instrumental',kind:'local'},
 'fete-kinshasa':{title:'Fête à Kinshasa',desc:'Instrumental original aux rythmes festifs',kind:'local'},
 'lelo':{title:'Lelo',desc:'Transco Léopard × Tidiane Mario',kind:'official',provider:'apple',album:'lelo-feat-tidiane-mario-single/6836793854'},
 'mulunge':{title:'Mulunge',desc:'Rebo × Transco Léopard',kind:'official',provider:'audiomack',artist:'rebotchulo',slug:'mulunge'},
 'auditorat':{title:'Auditorat Diabo',desc:'Transco Léopard',kind:'official',provider:'audiomack',artist:'transco-leopard',slug:'auditorat-diabo'},
 'grand-monde':{title:'Grand Monde',desc:'Transco Léopard',kind:'official',provider:'audiomack',artist:'transco-leopard',slug:'grand-monde'},
 'bilolo':{title:'Bilolo',desc:'Transco Léopard',kind:'official',provider:'audiomack',artist:'transco-leopard',slug:'bilolo'},
 'likolo':{title:'Likolo',desc:'Transco Léopard',kind:'official',provider:'audiomack',artist:'transco-leopard',slug:'likolo'},
 'eloko':{title:'Eloko Oyo',desc:'Fally Ipupa',kind:'official',video:'T4KNVT2w0mU'},
 'yo-pe':{title:'Yo Pe',desc:'Innoss’B',kind:'official',video:'uJpjHW07mwE'},
 'loi':{title:'Loi',desc:'Koffi Olomidé',kind:'official',video:'ETzJwQlXTsE'},
 'yolele':{title:'Yolele',desc:'Papa Wemba',kind:'official',video:'XxRPuK_kbOg'}
};
const el=id=>document.getElementById(id);
const audio=el('musicAudio');let current='none',mode='preview',volume=.45,playing=false,playRequest=0,customBlob='',customFileName='',customSource='';
let editorRange=null,activeRange=null,trimDuration=0,trimInvalid=false,trimTimer=null;
const MAX_DURATION=86400,MIN_CLIP=.5,MAX_CLIP=60;
function cleanTrim(value){if(!value||typeof value!=='object')return null;const{start,end}=value;if(typeof start!=='number'||typeof end!=='number'||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>MAX_DURATION||end-start<MIN_CLIP-1e-6)return null;const s=Math.round(start*10)/10;return {start:s,end:Math.min(Math.round(end*10)/10,s+MAX_CLIP)}}
function editorTrim(){return catalog[cleanMusic(el('music').value)].kind==='local'?cleanTrim(editorRange):null}
function formatTime(n){if(!Number.isFinite(n))return '—';const ticks=Math.max(0,Math.round(n*10));const secs=Math.floor(ticks/10);return Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+(ticks%10?','+(ticks%10):'')}
function clearTimer(){if(trimTimer!==null){clearTimeout(trimTimer);trimTimer=null}}
function syncTrimControls(){const total=trimDuration,r=editorRange||{start:0,end:total};const ready=total>=MIN_CLIP;for(const id of ['trimStart','trimEnd','trimStartSec','trimEndSec','listenTrim','resetTrim','confirmTrim'])el(id).disabled=!ready;for(const id of ['trimStart','trimStartSec']){el(id).max=Math.max(0,total-MIN_CLIP).toFixed(1);el(id).value=r.start}for(const id of ['trimEnd','trimEndSec']){el(id).min=MIN_CLIP;el(id).max=total||1;el(id).value=r.end||1}el('trimDuration').textContent=ready?formatTime(total):'—';el('trimStartTime').textContent=formatTime(r.start);el('trimEndTime').textContent=ready?formatTime(r.end):'—';el('trimSelection').style.left=ready?(r.start/total*100)+'%':'0%';el('trimSelection').style.width=ready?((r.end-r.start)/total*100)+'%':'100%';el('trimBadge').textContent=editorRange?formatTime(editorRange.start)+' – '+formatTime(editorRange.end):'Piste entière';el('resetTrim').textContent=total>MAX_CLIP?'Réinitialiser (1 min)':'Piste entière';el('trimStatus').textContent=ready?(editorRange?'Extrait de '+formatTime(r.end-r.start)+' · '+formatTime(r.start)+' – '+formatTime(r.end):'Piste entière · '+formatTime(total)):'Chargement de la durée…'}
function selectRange(which,value){if(mode!=='preview'||trimDuration<MIN_CLIP||!Number.isFinite(value))return;const r=editorRange||{start:0,end:trimDuration};let start=r.start,end=r.end;if(which==='start'){start=Math.max(0,Math.min(trimDuration-MIN_CLIP,Math.round(value*10)/10));if(end<start+MIN_CLIP||end>start+MAX_CLIP)end=Math.min(trimDuration,start+MAX_CLIP)}else{end=Math.min(trimDuration,Math.max(MIN_CLIP,Math.round(value*10)/10));if(start>end-MIN_CLIP||end-start>MAX_CLIP)start=Math.max(0,end-MAX_CLIP)}editorRange=start<=0&&end>=trimDuration?null:cleanTrim({start,end});activeRange=editorRange;trimInvalid=false;audio.loop=!activeRange;syncTrimControls();if(activeRange&&(audio.currentTime<start||audio.currentTime>=end)){try{audio.currentTime=start}catch{}}scheduleTrim()}
function resetRange(){editorRange=trimDuration>MAX_CLIP?{start:0,end:MAX_CLIP}:null;activeRange=editorRange;trimInvalid=false;audio.loop=!activeRange;clearTimer();syncTrimControls()}
function currentRange(){return activeRange}
function seekToStart(){if(activeRange)try{audio.currentTime=activeRange.start}catch{}}
function enforceTrim(){if(!activeRange||trimInvalid)return;if(audio.currentTime>=activeRange.end||audio.currentTime<activeRange.start-.08){seekToStart()}scheduleTrim()}
function scheduleTrim(){clearTimer();if(!activeRange||trimInvalid||audio.paused||audio.seeking||!Number.isFinite(audio.currentTime))return;const ms=(activeRange.end-audio.currentTime)*1000/Math.max(.1,audio.playbackRate||1);trimTimer=setTimeout(()=>{trimTimer=null;if(activeRange&&!audio.paused&&!audio.seeking){if(audio.currentTime>=activeRange.end-.04)seekToStart();scheduleTrim()}},Math.max(25,Math.min(ms,2147483647)))}
function readDuration(){if(catalog[current].kind!=='local')return;const length=audio.duration;trimDuration=Number.isFinite(length)&&length>0?Math.min(MAX_DURATION,Math.floor(length*10)/10):0;if(!activeRange&&trimDuration>MAX_CLIP){activeRange={start:0,end:MAX_CLIP};if(mode==='preview')editorRange=activeRange}if(activeRange){if(trimDuration<MIN_CLIP||activeRange.start>trimDuration-MIN_CLIP){if(mode==='preview'){resetRange()}else{trimInvalid=true;audio.pause();status('Cet extrait n’est plus disponible : durée de la piste modifiée.');el('receivedPlay').disabled=true;return}}else if(activeRange.end>trimDuration){activeRange=cleanTrim({start:activeRange.start,end:trimDuration});if(mode==='preview')editorRange=activeRange}if(activeRange&&(audio.currentTime<activeRange.start||audio.currentTime>=activeRange.end))seekToStart()}if(mode==='preview')syncTrimControls();else updateReceivedTrim();audio.loop=!activeRange}
function updateReceivedTrim(){const n=el('receivedTrim');n.classList.toggle('hidden',!activeRange);n.textContent=activeRange?'Extrait · '+formatTime(activeRange.start)+' – '+formatTime(activeRange.end):''}
const panel=()=>mode==='preview'?'preview':'received';
function cleanMusic(key){return typeof key==='string'&&Object.prototype.hasOwnProperty.call(catalog,key)?key:'none'}
function cleanCustom(value){
 if(!value||typeof value!=='object')return null;
 const title=typeof value.title==='string'?value.title.trim().slice(0,100):'';
 try{if(typeof value.url!=='string'||value.url.length>1000)return null;const u=new URL(value.url);if(u.protocol!=='https:'||u.username||u.password||u.hash||!u.hostname.includes('.')||! /\.(mp3|wav|m4a|ogg|aac|flac)(?:$)/i.test(u.pathname))return null;return {title:title||'Musique personnalisée',url:u.href}}catch{return null}
}
function editorCustom(){return cleanCustom({title:el('customTitle').value||customFileName,url:el('customUrl').value.trim()})}
function editorPreview(){return editorCustom()||{title:el('customTitle').value.trim()||customFileName||'Ma musique',url:null}}
function canShare(){return el('music').value!=='custom'||!!editorCustom()}
function setCustomVisible(){el('customMusic').classList.toggle('hidden',el('music').value!=='custom')}
function officialWrap(prefix){return el(prefix+'Official')}
function openPicker(){const picker=el('musicPicker')||el('music');picker.scrollIntoView({block:'center',behavior:'instant'});picker.focus({preventScroll:true});if(picker.id==='musicPicker')picker.click();else if(typeof picker.showPicker==='function'){try{picker.showPicker()}catch{}}}
function setChoice(key){const select=el('music');select.value=key;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}
function clearOfficial(prefix){const wrap=officialWrap(prefix);wrap.replaceChildren();delete wrap.dataset.provider;wrap.classList.add('hidden')}
function stopAll(){clearTimer();playRequest++;audio.pause();if('mediaSession' in navigator){try{navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState='none'}catch{}}try{audio.currentTime=0}catch{};for(const p of ['preview','received']){clearOfficial(p);const b=el(p+'Play');b.setAttribute('aria-pressed','false');b.textContent='▶';b.setAttribute('aria-label','Écouter la musique');el(p+'MusicStatus').textContent=''}playing=false}
function syncVolume(){for(const p of ['preview','received']){el(p+'Volume').value=Math.round(volume*100);el(p+'VolumeValue').textContent=Math.round(volume*100)+' %'}audio.volume=volume}
function status(t){el(panel()+'MusicStatus').textContent=t}
function updateButton(){const meta=catalog[current],btn=el(panel()+'Play');const open=meta.kind==='official'?!officialWrap(panel()).classList.contains('hidden'):playing;btn.textContent=open?(meta.kind==='official'?'×':'Ⅱ'):'▶';btn.setAttribute('aria-pressed',String(open));if(mode==='received'&&meta.kind==='local'){btn.textContent=open?'🔊':'🔇';btn.setAttribute('title',open?'Couper la musique':'Activer la musique');btn.setAttribute('aria-label',open?'Couper la musique':'Activer la musique');return}btn.removeAttribute('title');btn.setAttribute('aria-label',open?(meta.kind==='official'?'Fermer le lecteur officiel':'Mettre la musique en pause'):(meta.kind==='official'?'Ouvrir le lecteur officiel':'Écouter la musique'))}
function showTrack(key,context,custom=null,localPreview=false,range=null){
 stopAll();mode=context;current=cleanMusic(key);activeRange=catalog[current].kind==='local'?cleanTrim(context==='preview'?editorRange:range):null;trimDuration=0;trimInvalid=false;audio.loop=!activeRange;el('trimEditor').classList.toggle('hidden',context!=='preview'||catalog[current].kind!=='local');if(context==='preview')syncTrimControls();else updateReceivedTrim();const meta=catalog[current],p=panel(),container=el(context==='preview'?'previewMusic':'recipientMusic');container.classList.toggle('hidden',meta.kind==='none');if(context==='received'){container.dataset.playback=meta.kind==='local'?'background':'embedded'}el(p+'Play').disabled=false;customSource='';
 if(meta.kind==='none'){audio.removeAttribute('src');audio.load();return}
 if(current==='custom'){const info=custom||editorPreview();const safe=cleanCustom(info);customSource=safe?.url||(((context==='preview'||localPreview)&&customBlob)?customBlob:'');el(p+'TrackName').textContent=info.title||'Ma musique';el(p+'TrackDescription').textContent=customSource.startsWith('blob:')?'Fichier local · préécoute uniquement':safe?'Audio intégré · '+new URL(safe.url).hostname:'Ajoute un MP3 ou une adresse audio';el(p+'VolumeLine').classList.remove('hidden');if(context==='received'){el('receivedAudioSettings').classList.remove('hidden');el('receivedAudioSettings').open=false;}if(customSource){audio.preload=context==='preview'?'metadata':'none';audio.src=customSource}else{audio.removeAttribute('src');audio.load();el(p+'Play').disabled=true;el('trimEditor').classList.add('hidden');status('Choisis une piste audio.')}syncVolume();updateButton();return}
 el(p+'TrackName').textContent=meta.title;el(p+'TrackDescription').textContent=meta.desc+(meta.provider==='audiomack'?' · Audiomack':meta.provider==='apple'?' · aperçu Apple Music':meta.kind==='official'?' · lecteur officiel':'');el(p+'VolumeLine').classList.toggle('hidden',meta.kind!=='local');if(context==='received'){el('receivedAudioSettings').classList.toggle('hidden',meta.kind!=='local');el('receivedAudioSettings').open=false;}
 if(meta.kind==='local'){audio.preload=context==='preview'?'metadata':'none';audio.src='./music/'+current+'.mp3'}else{audio.removeAttribute('src');audio.load();status(meta.provider?'Écoute ce titre directement dans la carte.':'Le lecteur officiel s’ouvre sur demande. Tu peux régler le son dans le lecteur.')}syncVolume();updateButton()
}
async function startLocal(quiet=false){if(catalog[current].kind!=='local'||trimInvalid||(current==='custom'&&!customSource))return;if(activeRange&&(audio.currentTime<activeRange.start-.08||audio.currentTime>=activeRange.end-.04))seekToStart();const request=++playRequest;try{audio.volume=quiet?volume*.18:volume;await audio.play();if(request!==playRequest)return;playing=true;status('');updateButton();scheduleTrim();if(mode==='received'&&'mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:el('receivedTrackName').textContent,artist:'Éclat'});navigator.mediaSession.playbackState='playing'}catch{}}}catch{if(request!==playRequest)return;playing=false;status(mode==='received'?'Appuie sur l’icône pour activer le son.':'Appuie sur Écouter pour lancer la musique.');updateButton()}}
function openOfficial(){
 const meta=catalog[current];if(meta.kind!=='official')return;
 const wrap=officialWrap(panel());if(!wrap.classList.contains('hidden'))return;
 const frame=document.createElement('iframe');const a=document.createElement('a');a.className='official-link';a.target='_blank';a.rel='noopener noreferrer';
 const provider=meta.provider||'youtube';wrap.dataset.provider=provider;
 if(provider==='audiomack'){
  frame.src='https://audiomack.com/embed/'+meta.artist+'/song/'+meta.slug;
  frame.title=meta.desc+' — '+meta.title+' (lecteur Audiomack)';
  frame.allow='autoplay; encrypted-media; fullscreen';frame.setAttribute('scrolling','no');
  a.href='https://audiomack.com/'+meta.artist+'/song/'+meta.slug;a.textContent='Ouvrir sur Audiomack';
 }else if(provider==='apple'){
  frame.src='https://embed.music.apple.com/us/album/'+meta.album;
  frame.title=meta.desc+' — '+meta.title+' (aperçu Apple Music)';
  frame.allow='autoplay; encrypted-media';
  a.href='https://music.apple.com/us/album/'+meta.album;a.textContent='Ouvrir sur Apple Music';
 }else{
  frame.src='https://www.youtube-nocookie.com/embed/'+meta.video+'?autoplay=1&playsinline=1&rel=0';
  frame.title=meta.desc+' — '+meta.title+' (lecteur officiel YouTube)';
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  a.href='https://www.youtube.com/watch?v='+meta.video;a.textContent='Ouvrir le clip sur YouTube';
 }
 frame.allowFullscreen=true;frame.referrerPolicy=provider==='youtube'?'strict-origin-when-cross-origin':'no-referrer';
 wrap.replaceChildren(frame,a);wrap.classList.remove('hidden');
 status(provider==='apple'?'Appuie sur Lecture dans le lecteur pour écouter l’aperçu.':provider==='audiomack'?'Appuie sur Lecture dans le lecteur : tu restes dans Éclat.':'Le clip se lit ici. Si nécessaire, utilise le lien du lecteur officiel.');
 updateButton();
}
function openReceivedAudio(){if(mode==='received'&&catalog[current].provider)openOfficial()}
function toggle(){
 const meta=catalog[current];if(meta.kind==='none')return;
 if(meta.kind==='local'){if(!audio.paused){playRequest++;audio.pause();playing=false;updateButton()}else startLocal();return}
 const wrap=officialWrap(panel());if(!wrap.classList.contains('hidden')){clearOfficial(panel());updateButton();status('Lecteur fermé.');return}
 openOfficial();
}
for(const p of ['preview','received']){el(p+'Play').addEventListener('click',toggle);el(p+'Volume').addEventListener('input',e=>{volume=Number(e.target.value)/100;syncVolume()})}
audio.addEventListener('loadedmetadata',readDuration);audio.addEventListener('durationchange',()=>{if(Number.isFinite(audio.duration))readDuration()});audio.addEventListener('timeupdate',enforceTrim);audio.addEventListener('seeked',enforceTrim);audio.addEventListener('ratechange',scheduleTrim);audio.addEventListener('ended',()=>{if(activeRange&&!trimInvalid&&audio.ended){seekToStart();startLocal()}});audio.addEventListener('playing',()=>{playing=true;updateButton();scheduleTrim()});audio.addEventListener('pause',()=>{clearTimer();playing=false;updateButton();if('mediaSession' in navigator){try{navigator.mediaSession.playbackState='paused'}catch{}}});audio.addEventListener('error',()=>{if(catalog[current].kind==='local'){if(mode==='preview')el('trimStatus').textContent='Durée indisponible. Vérifie le fichier ou l’adresse audio.';clearTimer();status(current==='custom'?'Lecture impossible. Vérifie le format ou l’adresse du fichier.':'Piste momentanément indisponible. Réessaie.');playing=false;updateButton()}});
el('music').addEventListener('change',()=>{if(cleanMusic(el('music').value)!==current)editorRange=null;setCustomVisible();showTrack(el('music').value,'preview')});
function refreshCustom(){if(el('music').value==='custom')showTrack('custom','preview')}
el('customTitle').addEventListener('change',refreshCustom);
el('customUrl').addEventListener('change',()=>{const retained=customBlob&&editorCustom()?editorRange:null;editorRange=null;if(editorCustom()&&customBlob){clearFile(false);editorRange=retained;el('customFileStatus').textContent='La préécoute utilise le lien partagé. Vérifie que les mêmes repères correspondent à ton extrait.'}refreshCustom()});
function clearFile(resetTitle=true){editorRange=null;const previous=customFileName;if(customBlob){audio.pause();URL.revokeObjectURL(customBlob)}customBlob='';customFileName='';el('customFile').value='';el('customFileLabel').textContent='Choisir un fichier audio';el('customFileActions').classList.add('hidden');if(resetTitle&&el('customTitle').value===previous)el('customTitle').value='';el('customFileStatus').textContent='Écoute et teste ton fichier localement, sans l’envoyer sur un serveur.'}
el('customFile').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>25*1024*1024||(!f.type.startsWith('audio/')&&!/\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name))){el('customFileStatus').textContent='Choisis un fichier audio de moins de 25 Mo.';e.target.value='';return}editorRange=null;const before=customFileName,hadUrl=!!editorCustom();if(customBlob){audio.pause();URL.revokeObjectURL(customBlob)}customBlob=URL.createObjectURL(f);customFileName=f.name.replace(/\.[^.]+$/,'').slice(0,100);if(!el('customTitle').value||el('customTitle').value===before||hadUrl)el('customTitle').value=customFileName;el('customUrl').value='';el('customFileLabel').textContent='Remplacer le fichier audio';el('customFileActions').classList.remove('hidden');el('customFileStatus').textContent='Piste prête pour la préécoute : '+f.name;refreshCustom()});
el('clearCustomFile').addEventListener('click',()=>{clearFile();refreshCustom()});
for(const [id,which] of [['trimStart','start'],['trimEnd','end'],['trimStartSec','start'],['trimEndSec','end']])el(id).addEventListener(id.endsWith('Sec')?'change':'input',e=>{if(e.target.value!=='')selectRange(which,Number(e.target.value));else syncTrimControls()});
el('listenTrim').addEventListener('click',()=>{if(mode!=='preview'||trimDuration<MIN_CLIP)return;try{audio.currentTime=activeRange?.start||0}catch{}startLocal()});
el('resetTrim').addEventListener('click',()=>{resetRange();try{audio.currentTime=0}catch{}});
let savedRange=null;const trimDialog=el('trimDialog');
el('openTrim').addEventListener('click',()=>{savedRange=editorRange&&{...editorRange};audio.pause();syncTrimControls();trimDialog.showModal();if(trimDuration===0&&audio.src){audio.preload='metadata';if(audio.readyState===0)audio.load()}el('trimTitle').focus?.()});
function finishTrim(save){audio.pause();clearTimer();if(!save){editorRange=savedRange;activeRange=editorRange;audio.loop=!activeRange;syncTrimControls()}trimDialog.close();el('openTrim').focus({preventScroll:true})}
el('cancelTrim').addEventListener('click',()=>finishTrim(false));el('confirmTrim').addEventListener('click',()=>finishTrim(true));trimDialog.addEventListener('cancel',e=>{e.preventDefault();finishTrim(false)});
el('changeMusic').addEventListener('click',openPicker);
el('removeMusic').addEventListener('click',()=>{setChoice('none');(el('musicPicker')||el('music')).focus({preventScroll:true})});
if('mediaSession' in navigator){try{navigator.mediaSession.setActionHandler('play',()=>{if(mode==='received')startLocal()});navigator.mediaSession.setActionHandler('pause',()=>{playRequest++;audio.pause();playing=false;updateButton()})}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='preview'&&catalog[current].kind==='local'){playRequest++;audio.pause();playing=false;updateButton()}});
window.EclatMusic={cleanMusic,cleanCustom,cleanTrim,editorTrim,formatTime,sourceFor:(d)=>{const k=cleanMusic(d.music);return k==='custom'?(cleanCustom(d.customMusic)?.url||customBlob):catalog[k].kind==='local'?'./music/'+k+'.mp3':null},editorCustom,editorPreview,canShare,showTrack,stopAll,startLocal,openReceivedAudio,openPicker,kind:k=>catalog[cleanMusic(k)].kind};setCustomVisible();showTrack(el('music').value,'preview');
})();
