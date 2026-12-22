'use strict';
/* Public-domain melodies in newly synthesized arrangements + published official players.
   External video is never loaded before the listener explicitly requests it. */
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
 'lelo':{title:'Lelo',desc:'Transco Léopard × Tidiane Mario',kind:'official',video:'Q_JazNlhiU8'},
 'mulunge':{title:'Mulunge',desc:'Rebo × Transco Léopard',kind:'official',video:'UJIxKxZNEyo'},
 'auditorat':{title:'Auditorat Diabo',desc:'Transco Léopard',kind:'official',video:'dQOsS3x2n4Q'},
 'grand-monde':{title:'Grand Monde',desc:'Transco Léopard',kind:'official',video:'zkbRWYiqDrI'},
 'eloko':{title:'Eloko Oyo',desc:'Fally Ipupa',kind:'official',video:'T4KNVT2w0mU'},
 'yo-pe':{title:'Yo Pe',desc:'Innoss’B',kind:'official',video:'uJpjHW07mwE'},
 'loi':{title:'Loi',desc:'Koffi Olomidé',kind:'official',video:'ETzJwQlXTsE'},
 'yolele':{title:'Yolele',desc:'Papa Wemba',kind:'official',video:'XxRPuK_kbOg'}
};
const el=id=>document.getElementById(id);
const audio=el('musicAudio');let current='none',mode='preview',volume=.45,playing=false,playRequest=0,customBlob='',customFileName='',customSource='';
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
function clearOfficial(prefix){const wrap=officialWrap(prefix);wrap.replaceChildren();wrap.classList.add('hidden')}
function stopAll(){playRequest++;audio.pause();try{audio.currentTime=0}catch{};for(const p of ['preview','received']){clearOfficial(p);const b=el(p+'Play');b.setAttribute('aria-pressed','false');b.textContent='▶';b.setAttribute('aria-label','Écouter la musique');el(p+'MusicStatus').textContent=''}playing=false}
function syncVolume(){for(const p of ['preview','received']){el(p+'Volume').value=Math.round(volume*100);el(p+'VolumeValue').textContent=Math.round(volume*100)+' %'}audio.volume=volume}
function status(t){el(panel()+'MusicStatus').textContent=t}
function updateButton(){const meta=catalog[current],btn=el(panel()+'Play');const open=meta.kind==='official'?!officialWrap(panel()).classList.contains('hidden'):playing;btn.textContent=open?(meta.kind==='official'?'×':'Ⅱ'):'▶';btn.setAttribute('aria-pressed',String(open));btn.setAttribute('aria-label',open?(meta.kind==='official'?'Fermer le lecteur officiel':'Mettre la musique en pause'):(meta.kind==='official'?'Ouvrir le lecteur officiel':'Écouter la musique'))}
function showTrack(key,context,custom=null,localPreview=false){
 stopAll();mode=context;current=cleanMusic(key);const meta=catalog[current],p=panel(),container=el(context==='preview'?'previewMusic':'recipientMusic');container.classList.toggle('hidden',meta.kind==='none');el(p+'Play').disabled=false;customSource='';
 if(meta.kind==='none'){audio.removeAttribute('src');audio.load();return}
 if(current==='custom'){const info=custom||editorPreview();const safe=cleanCustom(info);customSource=((context==='preview'||localPreview)&&customBlob)?customBlob:safe?.url||'';el(p+'TrackName').textContent=info.title||'Ma musique';el(p+'TrackDescription').textContent=customSource.startsWith('blob:')?'Fichier local · préécoute uniquement':safe?'Audio intégré · '+new URL(safe.url).hostname:'Ajoute un MP3 ou une adresse audio';el(p+'VolumeLine').classList.remove('hidden');if(customSource){audio.src=customSource;audio.preload='none'}else{audio.removeAttribute('src');audio.load();el(p+'Play').disabled=true;status('Choisis une piste audio.')}syncVolume();updateButton();return}
 el(p+'TrackName').textContent=meta.title;el(p+'TrackDescription').textContent=meta.desc+(meta.kind==='official'?' · lecteur officiel':'');el(p+'VolumeLine').classList.toggle('hidden',meta.kind!=='local');
 if(meta.kind==='local'){audio.src='./music/'+current+'.mp3';audio.preload='none'}else{audio.removeAttribute('src');audio.load();status('Le lecteur officiel s’ouvre sur demande. Tu peux régler le son dans le lecteur.')}syncVolume();updateButton()
}
async function startLocal(){if(catalog[current].kind!=='local'||(current==='custom'&&!customSource))return;const request=++playRequest;try{audio.volume=volume;await audio.play();if(request!==playRequest)return;playing=true;status('');updateButton()}catch{if(request!==playRequest)return;playing=false;status('Appuie sur Écouter pour lancer la musique.');updateButton()}}
function toggle(){
 const meta=catalog[current];if(meta.kind==='none')return;
 if(meta.kind==='local'){if(!audio.paused){playRequest++;audio.pause();playing=false;updateButton()}else startLocal();return}
 const wrap=officialWrap(panel());if(!wrap.classList.contains('hidden')){clearOfficial(panel());updateButton();status('Lecteur fermé.');return}
 const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+meta.video+'?autoplay=1&playsinline=1&rel=0';frame.title=meta.desc+' — '+meta.title+' (lecteur officiel YouTube)';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 const a=document.createElement('a');a.className='official-link';a.href='https://www.youtube.com/watch?v='+meta.video;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Écouter sur YouTube (clip officiel)';
 wrap.replaceChildren(frame,a);wrap.classList.remove('hidden');status('Si la lecture intégrée est indisponible, utilise le lien du clip officiel.');updateButton();
}
for(const p of ['preview','received']){el(p+'Play').addEventListener('click',toggle);el(p+'Volume').addEventListener('input',e=>{volume=Number(e.target.value)/100;syncVolume()})}
audio.addEventListener('playing',()=>{playing=true;updateButton()});audio.addEventListener('pause',()=>{playing=false;updateButton()});audio.addEventListener('error',()=>{if(catalog[current].kind==='local'){status(current==='custom'?'Lecture impossible. Vérifie le format ou l’adresse du fichier.':'Piste momentanément indisponible. Réessaie.');playing=false;updateButton()}});
el('music').addEventListener('change',()=>{setCustomVisible();showTrack(el('music').value,'preview')});
function refreshCustom(){if(el('music').value==='custom')showTrack('custom','preview')}
el('customTitle').addEventListener('change',refreshCustom);el('customUrl').addEventListener('change',refreshCustom);
el('customFile').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>25*1024*1024||(!f.type.startsWith('audio/')&&!/\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name))){el('customFileStatus').textContent='Choisis un fichier audio de moins de 25 Mo.';e.target.value='';return}if(customBlob)URL.revokeObjectURL(customBlob);customBlob=URL.createObjectURL(f);customFileName=f.name.replace(/\.[^.]+$/,'').slice(0,100);if(!el('customTitle').value)el('customTitle').value=customFileName;el('customFileStatus').textContent='Piste prête pour la préécoute : '+f.name;refreshCustom()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&catalog[current].kind==='local'){playRequest++;audio.pause();playing=false;updateButton()}});
window.EclatMusic={cleanMusic,cleanCustom,editorCustom,editorPreview,canShare,showTrack,stopAll,startLocal,kind:k=>catalog[cleanMusic(k)].kind};setCustomVisible();showTrack(el('music').value,'preview');
})();
