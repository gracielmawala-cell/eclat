'use strict';
(() => {
 const $=id=>document.getElementById(id),W=720,H=900;let cancelled=false,running=false,outputUrl='';
 const variants={christmas:['❄','✦','❅'],newyear:['✷','✦','✧'],birthday:['●','✺','◆'],thanks:['♥','❋','✿'],celebrate:['✦','◆','✷']},colors={kin:['#151e3b','#ffcf86'],jardin:['#435845','#ffe2b4'],lune:['#211a49','#ffde9a'],rubis:['#75142b','#f3d092'],forest:['#123d32','#f2d18a'],night:['#24284f','#f1ce82'],rose:['#804058','#ffe0c9'],cream:['#a18a52','#fff4d6'],frost:['#2c5b78','#d8f5ff']};
 function mimeFor(audio){const choices=audio?['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];return choices.find(x=>MediaRecorder.isTypeSupported(x))}
 function frame(ctx,card,data,t,duration){const [bg,gold]=colors[data.theme]||colors.forest;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);const glow=ctx.createRadialGradient(W/2,H*.3,3,W/2,H*.4,H*.8);glow.addColorStop(0,'#ffffff25');glow.addColorStop(1,'#00000055');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  const motions=({snow:['❄','❅','•'],crystal:['◇','✧','◆'],sparkle:['✦','✧','⋆']})[data.effect]||variants[data.occasion]||variants.christmas;
  if(data.effect!=='none'){for(let i=0;i<45;i++){const z=(i%7+1)/7,x=(i*97+Math.sin(t*.8+i)*60+W*2)%W,y=((i*129+t*(15+z*45))%(H+45))-25;ctx.globalAlpha=.16+z*.58;ctx.fillStyle=i%3?gold:'#ffffff';ctx.font=(10+z*22)+'px Georgia';ctx.fillText(data.effect==='snow'?'❄':data.effect==='crystal'?'◇':data.effect==='sparkle'?'✦':motions[i%motions.length],x,y)}ctx.globalAlpha=1}
  if(t<1.25){const f=t/1.25;ctx.save();ctx.translate(W/2,H*.5);ctx.scale(1+.14*Math.sin(f*Math.PI),1+.1*Math.sin(f*Math.PI));ctx.fillStyle='#ead09a';ctx.shadowColor='#0007';ctx.shadowBlur=28;ctx.fillRect(-180,-113,360,226);ctx.shadowBlur=0;ctx.fillStyle='#fff0c6';ctx.beginPath();ctx.moveTo(-180,-113);ctx.lineTo(0,20);ctx.lineTo(180,-113);ctx.closePath();ctx.fill();ctx.fillStyle='#7a343d';ctx.beginPath();ctx.arc(0,20,24,0,Math.PI*2);ctx.fill();ctx.fillStyle=gold;ctx.font='26px Georgia';ctx.textAlign='center';ctx.fillText('✦',0,29);ctx.restore()}
  else {const f=Math.min(1,(t-1.25)/.65),ease=1-Math.pow(1-f,3),w=590*(.80+.20*ease),h=w*card.height/card.width;ctx.save();ctx.translate(W/2,H/2+Math.sin(t*1.3)*4);ctx.rotate(Math.sin(t*.8)*.007);ctx.scale(.97+.03*ease,1);ctx.shadowColor='#0008';ctx.shadowBlur=32;ctx.drawImage(card,-w/2,-h/2,w,h);ctx.restore();ctx.shadowBlur=0}
  ctx.fillStyle=gold;ctx.font='600 16px Arial';ctx.textAlign='center';ctx.fillText('VORTEX  ·  GRACIEL MAWALA',W/2,H-24);
 }
 async function exportVideo(card,data,voiceBlob,includeSound){
  if(running)return;if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){$('videoStatus').textContent='Ce navigateur ne permet pas l’export vidéo. Essaie Chrome ou Edge.';return}
  running=true;cancelled=false;$('videoStart').disabled=true;$('videoCancel').classList.remove('hidden');$('videoDownload').classList.add('hidden');if(outputUrl)URL.revokeObjectURL(outputUrl);let ctxAudio,media,rec,raf,tracks=[],musicSource,voiceSource;const status=t=>$('videoStatus').textContent=t;
  const durationBase=Number($('videoDuration').value)||15;
  try{
    EclatMusic.stopAll();EclatVoice.stopPreview();status('Préparation de la carte et des pistes…');
    let musicBuf=null,voiceBuf=null;
    if(includeSound&&(EclatMusic.kind(data.music)==='local'||voiceBlob)){
     const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Le mixage audio n’est pas pris en charge. Décoche le son pour exporter.');
     ctxAudio=new AC();await ctxAudio.resume();
     if(EclatMusic.kind(data.music)==='local'){
      const url=EclatMusic.sourceFor(data);if(!url)throw Error('Audio introuvable. Désactive le son ou choisis une piste disponible.');
      try{const r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error();musicBuf=await ctxAudio.decodeAudioData(await r.arrayBuffer())}catch{throw Error('Cette piste ne peut pas être intégrée à la vidéo (format ou accès audio). Choisis un fichier local ou une piste intégrée.')}
     }else if(EclatMusic.kind(data.music)==='official'){status('Le lecteur officiel ne peut pas être incorporé à la vidéo.')}
     if(voiceBlob)voiceBuf=await ctxAudio.decodeAudioData(await voiceBlob.arrayBuffer());
    }else if(includeSound&&EclatMusic.kind(data.music)==='official')throw Error('La musique du lecteur officiel ne peut pas être enregistrée dans la vidéo. Choisis un fichier audio, ou exporte sans son.');
    if(cancelled)throw Error('Export annulé.');
    const duration=Math.max(durationBase,voiceBuf?Math.ceil(voiceBuf.duration+2):0);
    const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');frame(cx,card,data,0,duration);
    media=c.captureStream(24);tracks=[...media.getTracks()];
    if(ctxAudio&&(musicBuf||voiceBuf)){
      const dest=ctxAudio.createMediaStreamDestination(),now=ctxAudio.currentTime+.15,end=now+duration;for(const tr of dest.stream.getAudioTracks()){media.addTrack(tr);tracks.push(tr)}
      if(musicBuf){musicSource=ctxAudio.createBufferSource();musicSource.buffer=musicBuf;const clip=data.musicTrim;let start=clip?Math.min(clip.start,musicBuf.duration-.25):0,stop=clip?Math.min(clip.end,start+60,musicBuf.duration):Math.min(60,musicBuf.duration);if(stop<=start+.1)throw Error('Extrait indisponible pour cette piste.');musicSource.loop=true;musicSource.loopStart=start;musicSource.loopEnd=stop;const g=ctxAudio.createGain();const volume=voiceBuf ? .18 : .46;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volume,now+.6);if(voiceBuf){const after=Math.min(now+1.3+voiceBuf.duration,end-1);g.gain.setValueAtTime(volume,after);g.gain.linearRampToValueAtTime(.46,Math.min(after+.45,end-.1))}g.gain.linearRampToValueAtTime(0,end);musicSource.connect(g).connect(dest);musicSource.start(now,start);musicSource.stop(end)}
      if(voiceBuf){voiceSource=ctxAudio.createBufferSource();voiceSource.buffer=voiceBuf;const g=ctxAudio.createGain();g.gain.value=.9;voiceSource.connect(g).connect(dest);voiceSource.start(now+1.3)}
    }
    const mime=mimeFor(media.getAudioTracks().length>0);if(!mime)throw Error('Aucun format vidéo compatible.');rec=new MediaRecorder(media,{mimeType:mime,videoBitsPerSecond:1600000,audioBitsPerSecond:96000});const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const stopped=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=()=>reject(Error('Encodage vidéo interrompu.'))});
    rec.start(250);const start=performance.now();
    await new Promise(resolve=>{function tick(now){const elapsed=(now-start)/1000;if(cancelled||elapsed>=duration){resolve();return}frame(cx,card,data,elapsed,duration);status('Export en cours · '+Math.round(elapsed/duration*100)+' % — garde cet écran ouvert.');$('videoProgress').value=elapsed/duration*100;raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)});
    if(rec.state!=='inactive')rec.stop();await stopped;if(cancelled)throw Error('Export annulé.');
    const format=rec.mimeType.includes('mp4')?'mp4':'webm',out=new Blob(chunks,{type:format==='mp4'?'video/mp4':'video/webm'});if(out.size<500)throw Error('Le fichier vidéo est vide.');
    outputUrl=URL.createObjectURL(out);const a=$('videoDownload');a.href=outputUrl;a.download='Vortex-'+String(data.recipient||'carte').replace(/[^\p{L}\p{N}-]+/gu,'-').slice(0,50)+'.'+format;a.textContent='Télécharger la vidéo '+format.toUpperCase();a.classList.remove('hidden');$('videoProgress').value=100;status('Vidéo prête · '+format.toUpperCase()+' · '+(out.size/1048576).toFixed(1)+' Mo'+(includeSound&&EclatMusic.kind(data.music)==='official'?' (voix uniquement)':''));
  }catch(e){status(e.message||'Export impossible.')}finally{if(raf)cancelAnimationFrame(raf);if(rec?.state==='recording')rec.stop();tracks.forEach(t=>t.stop());try{musicSource?.stop();voiceSource?.stop()}catch{};await ctxAudio?.close().catch(()=>{});running=false;$('videoStart').disabled=false;$('videoCancel').classList.add('hidden')}
 }
 $('videoCancel').onclick=()=>{cancelled=true};$('videoClose').onclick=()=>{if(running){cancelled=true;}else $('videoDialog').close()};$('videoDialog').addEventListener('cancel',e=>{if(running){e.preventDefault();cancelled=true}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)cancelled=true});
 window.EclatVideo={exportVideo};
})();

