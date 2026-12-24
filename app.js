'use strict';
const $=id=>document.getElementById(id);
const show=(id,visible=true)=>$(id).classList.toggle('hidden',!visible);
const occasions={
 christmas:{title:'Joyeux Noël',caption:'LA MAGIE DES FÊTES',symbol:'✦',messages:['Que la magie de Noël illumine tes journées, apporte la paix à ton cœur et remplisse ta maison de joie. Très belles fêtes !','En ce Noël, je te souhaite des moments précieux, de beaux souvenirs et beaucoup de bonheur auprès de ceux qui te sont chers.']},
 newyear:{title:'Bonne année '+(new Date().getFullYear()+1),caption:'UN NOUVEAU CHAPITRE',symbol:'✧',messages:['Que cette nouvelle année soit remplie de belles réussites, de découvertes, de santé et de bonheur. Le meilleur reste à venir !','Une nouvelle année commence ! Je te souhaite de réaliser tes projets et de profiter de chaque petit moment de joie.']},
 birthday:{title:'Joyeux anniversaire',caption:'UNE JOURNÉE À CÉLÉBRER',symbol:'✷',messages:['Je te souhaite une merveilleuse journée, pleine de sourires, de surprises et de beaux souvenirs. Que cette année t’apporte de grandes joies !','Aujourd’hui, c’est ton jour ! Profite de chaque instant et garde précieusement tous les beaux souvenirs de cette journée.']},
 thanks:{title:'Merci pour tout',caption:'UNE PENSÉE RECONNAISSANTE',symbol:'❋',messages:['Merci pour ta présence, ta générosité et tous ces petits gestes qui font une grande différence. Je tenais à te le dire.','Ton soutien et tes encouragements comptent beaucoup. Merci d’être là et de rendre les moments partagés plus beaux.']},
 celebrate:{title:'Félicitations !',caption:'UNE BELLE RÉUSSITE',symbol:'✦',messages:['Bravo pour cette belle réussite ! Ton travail et ta détermination méritent d’être célébrés. Je te souhaite encore beaucoup de succès.','Une étape franchie, de nouveaux horizons à découvrir. Félicitations pour ton parcours et plein de réussite pour la suite !']}
};
const palettes={
 kin:{bg:'#151e3b',hi:'#93394b',ink:'#fff4db',gold:'#ffcf86',leaf:'#dea574',second:'#ff8e60',muted:'#ffd8b9'},
 lune:{bg:'#14143e',hi:'#403373',ink:'#faf5ff',gold:'#ffde9a',leaf:'#b7adff',second:'#baa1fc',muted:'#e0d6ff'},
 jardin:{bg:'#f9ead3',hi:'#fff9ed',ink:'#432c2b',gold:'#85461f',leaf:'#498258',second:'#a24f3d',muted:'#604337'},
 rubis:{bg:'#74152d',hi:'#b43d48',ink:'#fff5de',gold:'#f6d184',leaf:'#93ad82',second:'#c82748',muted:'#ffe0c4'},
 frost:{bg:'#b5dfeb',hi:'#f1fbff',ink:'#194868',gold:'#326a94',leaf:'#5d98ac',second:'#95cfe2',muted:'#2a5672'},
 forest:{bg:'#103b34',hi:'#38684e',ink:'#fff4dc',gold:'#f1cc80',leaf:'#83a67b',second:'#c56848',muted:'#dfd9bb'},
 night:{bg:'#111834',hi:'#343f72',ink:'#fdf1d7',gold:'#ffd590',leaf:'#869cca',second:'#b98ad5',muted:'#d4dbf0'},
 rose:{bg:'#edc0c1',hi:'#f9e3d8',ink:'#6c263f',gold:'#a36d46',leaf:'#9e735c',second:'#93364e',muted:'#7e4450'},
 cream:{bg:'#e3d5a8',hi:'#fff9e4',ink:'#344334',gold:'#a57b46',leaf:'#688264',second:'#a94b42',muted:'#5f6252'}
};
let theme='',color='',photoImage=null,photoMini=null,photoVersion=0,viewImage=null,viewData=null,previewMode=false,unlockTimer=null,animTimer=null,motionPaused=false;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),3200)}
function recipients(){return $('recipient').value.split(',').map(x=>x.trim()).filter(Boolean)}
function current(name,placeholder=false){return {occasion:$('occasion').value,theme,color:color==='original'?null:color,sender:$('sender').value.trim()||(placeholder?'Graciel MAWALA':''),recipient:name||recipients()[0]||(placeholder?'Une personne spéciale':''),message:$('message').value.trim()||(placeholder?'Que chaque instant soit rempli de bonheur, de douceur et de beaux souvenirs.': ''),open:$('date').value?new Date($('date').value).toISOString():null,effect:$('effect').value,photo:photoImage&&$('photoShare').checked?photoMini:null,music:EclatMusic.cleanMusic($('music').value),customMusic:$('music').value==='custom'?(placeholder?EclatMusic.editorPreview():EclatMusic.editorCustom()):null,musicTrim:EclatMusic.editorTrim(),hasVoice:!!EclatVoice.blob()}}
function clean(o){if(!o||typeof o!=='object'||!Object.prototype.hasOwnProperty.call(occasions,o.occasion)||!Object.prototype.hasOwnProperty.call(palettes,o.theme)||typeof o.sender!=='string'||typeof o.recipient!=='string'||typeof o.message!=='string'||o.sender.length>45||o.recipient.length>45||o.message.length>400)throw Error('Carte invalide');return {occasion:o.occasion,theme:o.theme,color:Object.prototype.hasOwnProperty.call(palettes,o.color)?o.color:null,sender:o.sender,recipient:o.recipient,message:o.message,open:o.open&&Number.isFinite(Date.parse(o.open))?new Date(o.open).toISOString():null,effect:['all','snow','crystal','sparkle','none'].includes(o.effect)?o.effect:'all',photo:typeof o.photo==='string'&&o.photo.length<=4500&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.photo)?o.photo:null,music:EclatMusic.cleanMusic(o.music),customMusic:EclatMusic.cleanCustom(o.customMusic),musicTrim:EclatMusic.kind(o.music)==='local'?EclatMusic.cleanTrim(o.musicTrim):null,hasVoice:o.hasVoice===true,hasClip:o.music==='custom'&&o.hasClip===true}}
function rnd(seed){let x=seed>>>0;return()=>((x=(1664525*x+1013904223)>>>0)/4294967296)}
function star(ctx,x,y,r,color){ctx.beginPath();for(let j=0;j<8;j++){const a=-Math.PI/2+j*Math.PI/4;const k=j%2===0?r:r*.22;ctx.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}ctx.closePath();ctx.fillStyle=color;ctx.fill()}
function branch(c,x,y,angle,scale,p){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.strokeStyle=p.leaf;c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(120,22,245,6);c.stroke();for(let i=15;i<235;i+=13){for(let sign of [-1,1]){c.globalAlpha=.9;c.lineWidth=2;c.beginPath();c.moveTo(i,4+Math.sin(i*.019)*8);c.quadraticCurveTo(i+15,sign*32,i+32,sign*(37+14*Math.sin(i*.024)));c.stroke();c.globalAlpha=.5;c.beginPath();c.moveTo(i,7);c.lineTo(i+10,sign*29);c.stroke()}}c.globalAlpha=1;c.restore()}
function ornament(c,x,y,r,p){c.save();c.strokeStyle=p.gold;c.lineWidth=1.4;c.beginPath();c.moveTo(x,0);c.lineTo(x,y-r-6);c.stroke();let g=c.createRadialGradient(x-r*.35,y-r*.42,1,x,y,r);g.addColorStop(0,p.gold);g.addColorStop(.24,p.second);g.addColorStop(1,p.bg);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle=p.gold;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;c.fillStyle=p.gold;c.fillRect(x-r*.2,y-r-6,r*.4,8);c.restore()}
function textLines(c,text,maxWidth){const lines=[];for(const para of String(text).replace(/\s*\n\s*/g,' ').split('\n')){if(!para){lines.push('');continue}let line='';for(const word of para.split(/\s+/)){if(c.measureText(word).width>maxWidth){if(line){lines.push(line);line=''}for(const ch of word){if(c.measureText(line+ch).width>maxWidth){lines.push(line);line=''}line+=ch}}else{let next=line?line+' '+word:word;if(c.measureText(next).width>maxWidth&&line){lines.push(line);line=word}else line=next}}lines.push(line)}return lines}
function fitText(c,text,w,size,min,face='Georgia'){let s=size;c.font='500 '+s+'px '+face;while(c.measureText(text).width>w&&s>min){s--;c.font='500 '+s+'px '+face}return s}
function center(c,text,x,y,color){c.fillStyle=color;c.textAlign='center';c.fillText(text,x,y)}
function illustration(c,key,p,w,h){
 const tau=Math.PI*2, random=rnd(742), gold=p.gold;
 const line=(x,y,u,v,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 const oval=(x,y,a,b,r,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fill()};
 c.save();
 if(key==='kin'){
   for(let j=0;j<3;j++){const d=25+8*j;c.strokeStyle=gold;c.lineWidth=j===1?3:1;c.strokeRect(d,d,w-2*d,h-2*d)}
   for(let i=0;i<53;i++){const a=Math.PI*i/52;line(420+61*Math.cos(a),167-61*Math.sin(a),420+150*Math.cos(a),167-150*Math.sin(a),'#ffcc7e99',i%3?1:3)}
   oval(420,131,51,51,0,'#ffd595');
   for(let i=0;i<2;i++){
     let x=0;while(x<w){const a=14+random()*38,y=178-random()*(i?60:103);c.fillStyle=i?'#172343':'#853547';c.fillRect(x,y,a,184-y);
       for(let j=x+5;j<x+a-3;j+=8)for(let k=y+7;k<178;k+=12)if(random()>.54){c.fillStyle='#ffdd93';c.fillRect(j,k,3,5)}x+=a}
   }
   for(const x of [145,695]){line(x,55,x,179,'#141e38',6);for(let i=-4;i<=4;i++)line(x,66,x+i*23,160,'#f6bc76',1.4)}
   line(0,160,w,160,gold,3);
   for(let i=0;i<6;i++)for(const x of [0,w]){const s=x?-1:1;line(x,h-240+i*21,x+s*193,h,gold,1.6)}
 }else if(key==='lune'){
   for(let i=0;i<200;i++){const x=random()*w,y=random()*h;if(y<175||x<65||x>w-65||y>985)star(c,x,y,1+random()*4,i%2?gold:p.ink)}
   for(let i=0;i<4;i++){c.beginPath();c.ellipse(420,95,235+i*76,37+i*7,i%2?.13:-.13,0,tau);c.strokeStyle='#c3cbff88';c.lineWidth=1.5;c.stroke()}
   c.shadowBlur=28;c.shadowColor='#fad190';oval(420,100,67,67,0,gold);c.shadowBlur=0;oval(442,82,62,62,0,'#30285e');
   star(c,449,87,21,p.ink);
   for(const x of [48,792]){line(x,210,x,850,gold,1);for(let i=0;i<7;i++)star(c,x,230+i*99,i%2?5:10,gold)}
   for(const x of [0,w])for(let i=0;i<8;i++){c.beginPath();c.arc(x,h,70+i*17,0,tau);c.strokeStyle='#b0ceff95';c.stroke()}
 }else{
   c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.roundRect(44,47,w-88,h-94,126);c.stroke();
   for(const flip of [false,true]){c.save();if(flip){c.translate(w,h);c.rotate(Math.PI);c.scale(.68,.82)}
     for(let i=0;i<21;i++){let x=i*14,y=145-i*5+22*Math.sin(i*.27);oval(x,y,53,13,i%2?-1.15:.65,i%3?'#577765':'#91a280');line(x-12,y+14,x+12,y-14,'#f2ddba',1)}
     for(const [x,y,n,k] of [[48,172,37,'#d76d57'],[143,95,56,'#ee9577'],[252,64,35,'#bd4851'],[51,36,40,'#a63748']]){
       for(let i=0;i<9;i++){let a=i*tau/9;oval(x+Math.cos(a)*n*.66,y+Math.sin(a)*n*.66,n*.74,n*.39,a,k);line(x,y,x+Math.cos(a)*n,y+Math.sin(a)*n,'#ffd2ac',2)}
       oval(x,y,n*.35,n*.35,0,'#8c4029');for(let i=0;i<12;i++)oval(x+Math.cos(i)*n*.26,y+Math.sin(i)*n*.26,3,3,0,'#ffdb86')
     }c.restore()}
 }
 c.restore();
}
function art(canvas,d,img=null){
 const date=d.open?new Date(d.open):new Date();
 const eventTitle=d.occasion==='newyear'?'Bonne année '+(date.getFullYear()+(date.getMonth()>=6?1:0)):occasions[d.occasion]?.title;
 canvas.setAttribute('aria-label',(eventTitle||'Carte de vœux')+' pour '+d.recipient+'. '+d.message+' De '+d.sender+'.');const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,p=palettes[d.color||d.theme]||palettes.forest,oc=occasions[d.occasion]||occasions.christmas;const isLight=['rose','cream','frost','jardin'].includes(d.color||d.theme);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,p.hi);g.addColorStop(.50,p.bg);g.addColorStop(1,p.bg);c.fillStyle=g;c.fillRect(0,0,w,h);
 const rand=rnd(98211);for(let i=0;i<4700;i++){c.globalAlpha=.045;c.fillStyle=i%2?'#fff':'#000';c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)}c.globalAlpha=1;
 if(['kin','lune','jardin'].includes(d.theme))illustration(c,d.theme,p,w,h);
 else{
 c.strokeStyle=p.gold;c.lineWidth=2;c.globalAlpha=.8;c.strokeRect(33,33,w-66,h-66);c.globalAlpha=.36;c.lineWidth=1;c.strokeRect(45,45,w-90,h-90);c.globalAlpha=1;
 for(let i=0;i<60;i++){let x=60+rand()*(w-120),y=58+rand()*(h-115);if((y<225||y>h-190||x<100||x>w-100)){c.globalAlpha=.22+rand()*.55;star(c,x,y,2+rand()*6,p.gold)}}c.globalAlpha=1;
 if(d.occasion==='christmas'){branch(c,0,80,-.22,1.30,p);branch(c,58,-8,1.15,.95,p);branch(c,w,65,Math.PI+.12,1.25,p);branch(c,w-45,-5,1.97,.83,p);ornament(c,128,157,27,p);ornament(c,w-124,174,34,p);ornament(c,75,237,18,p);ornament(c,w-70,235,19,p);for(const [bx,by] of [[90,85],[w-90,85],[150,54],[w-150,54]]){for(let i=0;i<3;i++){c.fillStyle=(d.color||d.theme)==='rubis'?'#ffc87c':'#b83843';c.beginPath();c.arc(bx+i*12,by+(i%2)*11,7,0,Math.PI*2);c.fill();c.fillStyle='#ffffff8a';c.beginPath();c.arc(bx+i*12-2,by+(i%2)*11-2,2,0,Math.PI*2);c.fill()}}branch(c,10,h-56,-.42,.65,p);branch(c,w-10,h-56,Math.PI+.42,.65,p)}
 else if(d.occasion==='birthday'){for(let i=0;i<42;i++){let x=65+rand()*(w-130),y=62+rand()*125;c.save();c.translate(x,y);c.rotate(rand()*Math.PI);c.fillStyle=i%3===0?p.second:i%3===1?p.gold:p.leaf;c.fillRect(-4,-12,7,20);c.restore()}}
 else {for(const [x,y,r] of [[125,140,44],[w-125,140,44],[92,h-108,27],[w-92,h-108,27]]){for(let i=0;i<12;i++){let a=i*Math.PI/6;c.strokeStyle=i%2?p.gold:p.leaf;c.globalAlpha=.65;c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.35);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke()}}c.globalAlpha=1}
 }
 c.textBaseline='middle';c.textAlign='center';c.font='600 17px Arial';center(c,oc.caption,w/2,204,p.gold);
 star(c,w/2,249,16,p.gold);c.strokeStyle=p.gold;c.lineWidth=1;c.beginPath();c.moveTo(w/2-82,249);c.lineTo(w/2-24,249);c.moveTo(w/2+24,249);c.lineTo(w/2+82,249);c.stroke();
 let title=eventTitle||oc.title;fitText(c,title,w-155,69,38);center(c,title,w/2,314,p.ink);
 c.font='italic 30px Georgia';center(c,'Pour',w/2,369,p.muted);fitText(c,d.recipient||'Toi',w-170,45,23,'Georgia');center(c,d.recipient||'Toi',w/2,414,p.ink);
 let upper=465,lower=865;
 if(img){const rr=78,x=w/2,y=550;const side=Math.min(img.width,img.height);c.save();c.beginPath();c.arc(x,y,rr,0,Math.PI*2);c.clip();c.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,x-rr,y-rr,rr*2,rr*2);c.restore();c.beginPath();c.arc(x,y,rr+3,0,Math.PI*2);c.lineWidth=2;c.strokeStyle=p.gold;c.stroke();upper=652}
 let fs=img?28:32,lines,lh;do{c.font=fs+'px Georgia';lines=textLines(c,d.message,w-166);lh=fs*1.33;if(lines.length*lh<=lower-upper)break;fs--}while(fs>12);
 c.font=fs+'px Georgia';let start=upper+Math.max(0,(lower-upper-lines.length*lh)/2)+lh/2;lines.forEach((ln,i)=>center(c,ln,w/2,start+i*lh,p.ink));
 c.strokeStyle=p.gold;c.lineWidth=1;c.beginPath();c.moveTo(w/2-55,889);c.lineTo(w/2+55,889);c.stroke();c.font='italic 23px Georgia';center(c,'Avec mes meilleurs vœux,',w/2,919,p.muted);fitText(c,d.sender||'Ton prénom',w-210,36,20);center(c,d.sender||'Ton prénom',w/2,958,p.ink);star(c,w/2,990,8,p.gold);c.font='600 11px Arial';center(c,'CONCEPTEUR : GRACIEL MAWALA',w/2,1017,p.gold);
}
function update(){
 const occasion=$('occasion').value,ready=!!occasion;
 $('stage').dataset.empty=String(!ready);
 $('emptyPrompt').textContent=occasion?'Choisis un modèle':theme?'Choisis une occasion':'Choisis une occasion et un modèle';
 $('suggest').disabled=!occasion;
 $('count').textContent=$('message').value.length;
 show('jumpPreview',ready&&(!!theme||matchMedia('(max-width:760px)').matches));
 if(ready){
   const draft=current(null,true);
   if(!theme)draft.theme='cream';
   art($('art'),draft,photoImage);
   const mini=$('miniArt'),ctx=mini.getContext('2d');
   ctx.imageSmoothingQuality='high';
   ctx.drawImage($('art'),0,0,mini.width,mini.height);
   $('jumpPreview').setAttribute('aria-label',theme?'Agrandir l’aperçu de la carte':'Agrandir l’exemple avant le choix du modèle');
   $('jumpPreview').querySelector('.mini-label').firstChild.textContent=theme?'Aperçu ':'Exemple ';
 }
 $('stage').dataset.theme=theme;$('formStatus').textContent=''}
function setTheme(t){theme=t;document.querySelectorAll('.theme').forEach(b=>{let active=b.dataset.theme===t;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});update()}
document.querySelectorAll('.theme').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));
['occasion','sender','recipient','message','date','password','photoShare','music','customTitle','customUrl'].forEach(id=>$(id).addEventListener('input',update));
$('effect').addEventListener('change',()=>{buildEffects($('previewFx'),$('effect').value,false,$('occasion').value);update()});$('occasion').addEventListener('change',()=>buildEffects($('previewFx'),$('effect').value,false,$('occasion').value));
function photoStatus(text,state=''){const el=$('photoStatus');el.textContent=text;el.className='hint photo-status '+state}
function fileToDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Lecture impossible'));reader.readAsDataURL(file)})}
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Format non pris en charge'));im.src=src})}
function photoCanvas(image,maxSize=1000){const scale=Math.min(1,maxSize/Math.max(image.width,image.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);return c}
function miniature(image){let output='';for(const size of [220,180,145,115,90,72]){const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');const crop=Math.min(image.width,image.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.drawImage(image,(image.width-crop)/2,(image.height-crop)/2,crop,crop,0,0,size,size);for(const quality of [.68,.52,.36,.23]){output=c.toDataURL('image/jpeg',quality);if(output.length<=3300)return output}}return output.length<=4500?output:null}
async function importPhoto(file){if(!file)return;const version=++photoVersion;if(file.size>25*1024*1024){photoStatus('Cette image dépasse 25 Mo. Choisis une photo plus légère.','error');return}photoStatus('Chargement de ta photo…');try{let image,blobURL;try{blobURL=URL.createObjectURL(file);image=await loadImage(blobURL);image=photoCanvas(image)}catch(err){try{if(typeof createImageBitmap!=='function')throw err;const bm=await createImageBitmap(file,{imageOrientation:'from-image'});image=photoCanvas(bm);bm.close()}catch{image=photoCanvas(await loadImage(await fileToDataURL(file)))}}finally{if(blobURL)URL.revokeObjectURL(blobURL)}if(version!==photoVersion)return;if(!image.width||!image.height)throw Error('Image vide');photoImage=image;photoMini=miniature(image);$('photoThumb').src=image.toDataURL('image/jpeg',.8);show('photoThumb');show('removePhoto');show('photoShareLabel',!!photoMini);$('photoDrop').classList.add('has-photo');photoStatus('Photo importée avec succès · '+file.name,'success');update()}catch{if(version!==photoVersion)return;photoStatus('Impossible de lire cette image. Essaie une photo JPG, PNG ou WebP. Les fichiers HEIC ne sont pas compatibles avec tous les navigateurs.','error')}finally{if(version===photoVersion)$('photo').value=''}}
$('photo').addEventListener('change',e=>{importPhoto(e.target.files?.[0])});
$('photoDrop').addEventListener('dragover',e=>{e.preventDefault();$('photoDrop').classList.add('dragover')});
$('photoDrop').addEventListener('dragleave',()=>$('photoDrop').classList.remove('dragover'));
$('photoDrop').addEventListener('drop',e=>{e.preventDefault();$('photoDrop').classList.remove('dragover');importPhoto(e.dataTransfer.files?.[0])});
$('removePhoto').addEventListener('click',()=>{photoVersion++;photoImage=null;photoMini=null;$('photo').value='';$('photoThumb').removeAttribute('src');show('photoThumb',false);show('removePhoto',false);show('photoShareLabel',false);$('photoDrop').classList.remove('has-photo');photoStatus('JPG, PNG, WebP · jusqu’à 25 Mo');update()});
function exportPng(canvas,name){canvas.toBlob(blob=>{if(!blob){toast('Impossible de créer le fichier.');return}const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Vortex-'+(name||'carte').replace(/[^\p{L}\p{N}-]+/gu,'-').slice(0,50)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)},'image/png')}
$('download').addEventListener('click',()=>checkStyle()&&exportPng($('art'),recipients()[0]));
async function keyFor(pass,salt){const material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:310000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function tokenFor(data,pass){
 const bytes=EclatShare.pack(data);
 if(!pass)return '2'+EclatShare.encode64(bytes);
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(pass,salt);
 const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes));
 const packed=new Uint8Array(28+cipher.length);packed.set(salt);packed.set(iv,16);packed.set(cipher,28);
 return '3'+EclatShare.encode64(packed);
}
async function unlocked(token,pass){
 if(token.startsWith('3')){
  const packed=EclatShare.decode64(token.slice(1));if(packed.length<49)throw Error('Carte invalide');
  const key=await keyFor(pass,packed.subarray(0,16));
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:packed.subarray(16,28)},key,packed.subarray(28));
  return clean(EclatShare.unpack(new Uint8Array(plain)));
 }
 const [tag,salt,iv,cipher]=token.split('.');if(tag!=='p'||!salt||!iv||!cipher)throw Error('Carte invalide');
 const key=await keyFor(pass,from64(salt));return clean(JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv)},key,from64(cipher)))));
}
async function encodeVoice(blob,pass){if(!blob||blob.size>EclatVoice.MAX_BYTES||!EclatVoice.validType(blob.type))throw Error('Message vocal invalide');const bytes=new Uint8Array(await blob.arrayBuffer());if(!pass)return '1:'+blob.type+':'+b64(bytes);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(pass,salt),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes)),pack=new Uint8Array(28+cipher.length);pack.set(salt);pack.set(iv,16);pack.set(cipher,28);return '2:'+blob.type+':'+b64(pack)}
async function decodeVoice(value,pass){const [mode,mime,raw]=value.split(':');if(!EclatVoice.validType(mime)||!raw)throw Error('Message vocal invalide');let bytes=from64(raw);if(mode==='2'){if(!pass)throw Error('Mot de passe requis');const key=await keyFor(pass,bytes.slice(0,16));bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28)))}else if(mode!=='1'||pass)throw Error('Message vocal invalide');if(bytes.length>EclatVoice.MAX_BYTES)throw Error('Message trop volumineux');return new Blob([bytes],{type:mime})}
let currentCode=null;
async function encodeClip(file,range,pass){
 const bytes=await VortexClip.cut(file,range);
 if(!pass)return '1:'+b64(bytes);
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await keyFor(pass,salt);
 const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes));
 const block=new Uint8Array(28+cipher.length);
 block.set(salt);block.set(iv,16);block.set(cipher,28);
 return '2:'+b64(block);
}
async function receiveClip(code,pass){
 const raw=await EclatRemote.readClip(code);
 if(raw[0] !== (pass?'2':'1'))throw Error('Extrait invalide');
 let bytes=from64(raw.slice(2));
 if(pass){
   const key=await keyFor(pass,bytes.slice(0,16));
   bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},key,bytes.slice(28)));
 }
 return VortexClip.wav(bytes);
}
function releaseClip(){
 if(viewData?.customMusic?.clipUrl)URL.revokeObjectURL(viewData.customMusic.clipUrl);
}

async function attachVoice(data,pass=''){if(data.hasClip){
 data.musicTrim=null;data.customMusic=null;
 try{data.clipBlob=await receiveClip(currentCode,pass)}catch{data.clipUnavailable=true}
 }
 if(!data.hasVoice)return data;try{if(!currentCode)throw Error();data.voiceBlob=await decodeVoice(await EclatRemote.readVoice(currentCode),pass)}catch{data.voiceUnavailable=true}return data}
// La création produit une seule fenêtre de partage. Les anciens liens restent lisibles.
let shareState={items:[],selected:0,variant:'full',protected:false,remoteFailed:false};
function shareLink(token){const u=new URL('./',location.href);u.hash=token;u.search='';return u.href}
function activeShare(){const item=shareState.items[shareState.selected];return item?{item,link:shareState.variant==='light'&&item.lightLink?item.lightLink:item.link}:null}
function refreshShare(){
 const active=activeShare();if(!active)return;const {item,link}=active;
 $('shareTo').textContent='Pour '+item.name;
 $('shareOccasion').textContent=occasions[item.occasion]?.title||'Carte de vœux';
 $('shareMessage').textContent=item.message;
 show('shareChoice',!!item.lightLink);
 document.querySelectorAll('[data-link-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.linkChoice===shareState.variant)));
 $('shareUrl').value=link;$('shareView').href=link;
 $('shareCaption').value=item.caption??'Une petite attention pour toi ✨';
 updateWhatsApp();

 show('shareNative',typeof navigator.share==='function');
 $('shareLinkInfo').textContent=item.remote?'Lien court · valable 90 jours':(shareState.remoteFailed?'Lien direct de secours · ':'Lien direct · ')+link.length+' caractères'+(shareState.variant==='light'?' · photo retirée':'');
 $('sharePrivacy').textContent=(item.remote?'La carte est enregistrée sur le serveur ; son lien expire après 90 jours. ':'La carte est contenue dans le lien. ')+(shareState.protected?'Le contenu est chiffré : communique le mot de passe séparément.':'Toute personne possédant le lien peut l’ouvrir.');
 $('shareStatus').textContent='';
 document.querySelectorAll('#shareRecipients button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===shareState.selected)));
}
function updateWhatsApp(){const active=activeShare();if(!active)return;active.item.caption=$('shareCaption').value;const themed=new URL('partage/'+(shareState.protected?'carte':active.item.occasion)+'.html',location.href);themed.hash=new URL(active.link).hash;$('shareWhatsApp').href='https://wa.me/?text='+encodeURIComponent(($('shareCaption').value.trim()||'Une carte pour toi !')+'\n'+($('waCover').checked?themed.href:active.link))}
$('waCover').addEventListener('change',updateWhatsApp);$('shareCaption').addEventListener('input',updateWhatsApp);
$('shareWhatsApp').addEventListener('click',()=>{const active=activeShare();if(active)window.EclatAnalytics?.shared(active.item.occasion)});
function beginShare(){
 $('shareTitle').textContent='Ta carte est presque prête';
 $('shareSubtitle').textContent='Nous préparons le lien de partage.';
 show('shortIssue',false);show('shareBusy');show('shareContent',false);
 if(!$('shareDialog').open)$('shareDialog').showModal();
}
function finishShare(items,protectedLink,remoteFailed){
 $('waCover').checked=false;
 shareState={items,selected:0,variant:'full',protected:protectedLink,remoteFailed};
 $('shareTitle').textContent=items.length===1?'Ta carte est prête !':'Tes cartes sont prêtes !';
 $('shareSubtitle').textContent=remoteFailed?'Un lien long a été choisi pour les cartes sans lien court.':'Choisis comment envoyer ta surprise.';
 const select=$('shareRecipients');select.replaceChildren();
 items.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=item.name;b.setAttribute('aria-pressed',String(i===0));b.onclick=()=>{shareState.selected=i;shareState.variant='full';refreshShare()};select.append(b)});
 show('shareRecipients',items.length>1);show('shareBusy',false);show('shareContent');refreshShare();
}
$('closeShare').onclick=()=>$('shareDialog').close();
$('shareDialog').addEventListener('click',e=>{if(e.target===$('shareDialog')){const r=$('shareDialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('shareDialog').close()}});
document.querySelectorAll('[data-link-choice]').forEach(b=>b.addEventListener('click',()=>{shareState.variant=b.dataset.linkChoice;refreshShare()}));
$('shareUrl').addEventListener('click',()=>$('shareUrl').select());
$('shareCopy').addEventListener('click',async()=>{
 const active=activeShare();if(!active)return;
 let ok=false;
 try{await navigator.clipboard.writeText(active.link);ok=true}catch{try{$('shareUrl').focus();$('shareUrl').select();ok=document.execCommand('copy')}catch{}}
 if(ok)window.EclatAnalytics?.shared(active.item.occasion);
 $('shareStatus').textContent=ok?'Lien copié. Tu peux maintenant l’envoyer.':'Sélectionne et copie le lien manuellement.';
});
$('shareNative').addEventListener('click',async()=>{
 const active=activeShare();if(!active||!navigator.share)return;
 try{await navigator.share({title:'Carte de vœux Vortex',text:$('shareCaption').value.trim()||'Une carte de vœux pour toi !',url:active.link});window.EclatAnalytics?.shared(active.item.occasion);$('shareStatus').textContent='Partage terminé.'}catch(err){if(err.name!=='AbortError')$('shareStatus').textContent='Copie le lien ou utilise WhatsApp.'}
});
let wizardStep=1,editing=false;
const screens=[null,
 ['L’occasion','Quel moment veux-tu célébrer ?'],
 ['Le modèle','Choisis le décor de ta carte.'],
 ['Les couleurs','Garde les couleurs du modèle ou choisis une autre palette.'],
 ['Ta signature','Comment souhaites-tu signer ta carte ?'],
 ['Les destinataires','Qui va recevoir ta carte ?'],
 ['Ton message','22 idées pour cette occasion. Tu peux aussi écrire ton texte.'],
 ['La photo','Ajoute une image si tu le souhaites.'],
 ['L’animation','Auto adapte les effets à l’occasion. Choisis « Sans animation » pour une carte fixe.'],
 ['La musique','Les musiques de Noël sont en tête de liste.'],
 ['Ton fichier audio','Importe ta chanson depuis ton appareil.'],
 ['L’extrait musical','Écoute et ajuste le passage à partager.'],
 ['Le message vocal','Ajoute ta voix si tu le souhaites.'],
 ['L’ouverture','Laisse la date vide pour une ouverture immédiate.'],
 ['La confidentialité','Ajoute un mot de passe si tu le souhaites.'],
 ['Ta carte','Appuie sur une ligne pour la modifier.']
];
const colors={original:'Du modèle',rubis:'Rubis',forest:'Émeraude',night:'Minuit',rose:'Rosé',cream:'Or & ivoire',frost:'Givre'};
function syncColors(){
 for(const b of $('colors').children){
   const key=b.dataset.color,p=palettes[key==='original'?theme:key];
   if(p)b.style.setProperty('--sample','linear-gradient(120deg,'+p.bg+','+p.hi+' 70%,'+p.gold+' 70%)');
   b.setAttribute('aria-pressed',String(color===key));
 }
}
for(const [key,name] of Object.entries(colors)){
 const b=document.createElement('button');b.type='button';b.dataset.color=key;b.textContent=name;
 b.onclick=()=>{color=key;syncColors();update()};$('colors').append(b);
}
function journey(){
 const music=$('music').value;
 return screens.map((_,i)=>i).filter(i=>i&& (i!==10||music==='custom')&&(i!==11||EclatMusic.kind(music)==='local'));
}
function summaryValues(){
 const r=EclatMusic.editorTrim();
 return [null,$('occasion').selectedOptions[0].textContent,document.querySelector('.theme.active')?.textContent.trim(),colors[color],
 $('sender').value,recipients().join(', '),$('message').value,photoImage?($('photoShare').checked?'Incluse':'Aperçu uniquement'):'Sans photo',
 $('effect').selectedOptions[0].textContent,$('music').selectedOptions[0].textContent,EclatMusic.editorPreview().title,
 r?EclatMusic.formatTime(r.start)+' – '+EclatMusic.formatTime(r.end):'Piste entière',EclatVoice.blob()?'Inclus':'Sans message vocal',
 $('date').value?new Date($('date').value).toLocaleString('fr-FR'):'Immédiate',$('password').value?'Mot de passe activé':'Lien simple'];
}
function updateReview(){
 const values=summaryValues();$('recap').replaceChildren();
 for(const i of journey().slice(0,-1)){
   const b=document.createElement('button'),k=document.createElement('span'),v=document.createElement('strong');
   b.type='button';b.dataset.edit=i;k.textContent=screens[i][0];v.textContent=values[i];
   b.append(k,v);b.onclick=()=>{editing=true;goStep(i)};$('recap').append(b);
 }
}
function progress(){
 const path=journey(),pos=path.indexOf(wizardStep)+1;
 $('progress').max=path.length;$('progress').value=pos;
 $('counter').textContent='Étape '+pos+' sur '+path.length;
 $('phase').textContent=wizardStep<=3?'Style':wizardStep<=7?'Personnalisation':wizardStep<=12?'Ambiance':wizardStep<=14?'Accès':'Vérification';
 const optional={7:!photoImage,12:!EclatVoice.blob()&&!EclatVoice.recording(),13:!$('date').value,14:!$('password').value};
 const editDone=editing&&!(wizardStep===9&&path.includes(11)||wizardStep===10);
 $('wizardNext').textContent=editDone?'Valider':wizardStep===8&&$('effect').value==='all'?'Continuer en auto':optional[wizardStep]?'Passer cette étape':wizardStep===11?'Valider l’extrait':'Suivant  ›';
}
function goStep(n,focus=true){
 if(!journey().includes(n))return;
 clearTimeout(toast.t);$('toast').classList.remove('show');
 if(wizardStep===12&&EclatVoice.recording()){$('formStatus').textContent='Arrête ton enregistrement avant de continuer.';return}
 if(wizardStep===11||wizardStep===12){EclatMusic.stopAll();EclatVoice.stopPreview()}
 wizardStep=n;if(n===15)editing=false;
 $('studio').classList.remove('show-mobile-preview');
 for(let i=1;i<screens.length;i++)show('step'+i,i===n);
 $('studio').dataset.step=n;
 $('stepTitle').textContent=screens[n][0];$('stepDescription').textContent=screens[n][1];
 show('wizardBack',n>1||editing);show('wizardNext',n!==15);show('generate',n===15);
 show('jumpPreview',!!$('occasion').value&&(!!theme||matchMedia('(max-width:760px)').matches));
 show('testOpen',n===15);show('openVideo',n===15);
 show('download',n===15);
 document.querySelector('.preview-foot').classList.toggle('hidden',n!==15);
 $('formStatus').textContent='';
 if(n===3)syncColors();
 if(n===15){update();updateReview()}
 progress();
 if(focus){$('stepTitle').focus({preventScroll:true});document.querySelector('.editor').scrollIntoView({block:'start',behavior:'instant'})}
}
function validateStep(i){
 const names=recipients();
 const errors={
  1:!$('occasion').value&&'Choisis une occasion.',
  2:!theme&&'Choisis un modèle.',
  3:!color&&'Choisis une palette ou conserve celle du modèle.',
  4:!$('sender').value.trim()&&'Indique ton prénom.',
  5:(!names.length||names.length>10||names.some(n=>n.length>45))&&'Entre 1 à 10 prénoms de 45 caractères maximum.',
  6:!$('message').value.trim()&&'Écris un message ou choisis une idée.',
  7:$('photoStatus').textContent.startsWith('Chargement')&&'Ta photo est en cours de chargement.',
  9:!$('music').value&&'Choisis une musique ou « Sans musique ».',
  10:!EclatMusic.canShare()&&'Choisis un fichier audio ou indique un lien audio direct.',
  12:EclatVoice.recording()?'Arrête ton enregistrement avant de continuer.':!EclatVoice.consented()&&'Coche la case pour inclure le message vocal ou retire-le.',
  13:!$('date').validity.valid&&'Vérifie la date et l’heure.',
  14:$('password').value.length>0&&$('password').value.length<8&&'Le mot de passe doit faire au moins 8 caractères.'
 };
 if(!errors[i])return true;
 if(wizardStep!==i||$('studio').classList.contains('show-mobile-preview'))goStep(i);
 $('formStatus').textContent=errors[i];$('formStatus').scrollIntoView({block:'nearest'});return false;
}
function validateAll(){return journey().every(validateStep)}
function checkStyle(){return [1,2,3].every(validateStep)}
function checkSound(){return journey().filter(i=>[8,9,10].includes(i)).every(validateStep)}
document.querySelectorAll('#step9 [data-song]').forEach(button=>button.onclick=()=>{
 const select=$('music');
 select.value=button.dataset.song;
 for(const event of ['input','change'])select.dispatchEvent(new Event(event,{bubbles:true}));
 nextStep();
});
function nextStep(){
 if(!validateStep(wizardStep))return;
 const path=journey(),next=path[path.indexOf(wizardStep)+1];
 if(next===15||editing&&next!==10&&next!==11){if(validateAll())goStep(15);return}
 if(next)goStep(next);
}
$('wizardNext').onclick=nextStep;
$('wizardBack').onclick=()=>{
 const path=journey();
 if(editing&&wizardStep!==10&&wizardStep!==11){if(validateAll())goStep(15);return}
 goStep(path[path.indexOf(wizardStep)-1]);
};
$('cardForm').addEventListener('input',progress);
$('cardForm').addEventListener('change',progress);
function syncMiniEffects(){
 const fx=$('miniFx');
 if(!matchMedia('(max-width:760px)').matches||!$('effect').value||$('effect').value==='none'){fx.replaceChildren();return}
 buildEffects(fx,$('effect').value,false,$('occasion').value);
 while(fx.children.length>10)fx.lastChild.remove();
}
for(const id of ['occasion','effect'])$(id).addEventListener('change',syncMiniEffects);
matchMedia('(max-width:760px)').addEventListener('change',()=>{update();syncMiniEffects()});
for(const id of ['voiceStatus','photoStatus'])new MutationObserver(progress).observe($(id),{childList:true,subtree:true,characterData:true});
$('editSharedMusic').addEventListener('click',()=>{$('shareDialog').close();editing=true;goStep(9);EclatMusic.openPicker()});
$('returnReview').addEventListener('click',()=>{$('shareDialog').close();goStep(15)});
goStep(1,false);
show('remoteNotice',EclatRemote.configured);
$('cardForm').addEventListener('submit',async e=>{
 e.preventDefault();if(wizardStep!==15){nextStep();return}if(!validateAll())return;const names=recipients(),pass=$('password').value;
const file=EclatMusic.file();const voiceBlob=EclatVoice.blob();const data=names.map(name=>current(name));$('generate').disabled=true;$('formStatus').textContent='';beginShare();
 try{
  let clip=null;
  if(file){
    $('shareSubtitle').textContent='Découpe de la musique sur ton appareil…';
    clip=await encodeClip(file,data[0].musicTrim,pass);
    if(!$('shareDialog').open)return;
    for(const card of data){card.hasClip=true;card.musicTrim=null;card.customMusic=null}
    $('shareSubtitle').textContent='Envoi de l’extrait et création du lien court…';
  }
  const voice=voiceBlob?await encodeVoice(voiceBlob,pass):null;
  const jobs=await Promise.all(data.map(async d=>({card:d,token:await tokenFor(d,pass),code:null})));
  while(true){
    await Promise.all(jobs.filter(j=>!j.code).map(async j=>{
      try{j.code=clip?await EclatRemote.createClip(j.token,clip,voice):voice?await EclatRemote.createVoice(j.token,voice):await EclatRemote.create(j.token)}catch{}
    }));
    if(!$('shareDialog').open)return;
    const failed=jobs.filter(j=>!j.code);
    if(!failed.length)break;
    show('shareBusy',false);show('shortIssue');show('useLong',!voice&&!clip);
    $('shareTitle').textContent='Lien court indisponible';
    $('shareSubtitle').textContent=clip?'Envoi de la musique impossible. Réessaie pour inclure ton extrait.':voice?'Réessaie pour inclure le message vocal.':"Réessaie ou choisis un lien long qui contient la carte.";
    const choice=await new Promise(resolve=>{
      const dialog=$('shareDialog');
      const close=()=>finish('cancel');
      function finish(value){
        dialog.removeEventListener('close',close);
        $('retryShort').onclick=$('useLong').onclick=null;
        resolve(value);
      }
      dialog.addEventListener('close',close);
      $('retryShort').onclick=()=>finish('retry');
      $('useLong').onclick=()=>finish('long');
      $('retryShort').focus();
    });
    show('shortIssue',false);
    if(choice==='cancel')return;
    if(choice==='long'&&!voice&&!clip)break;
    beginShare();
  }
  const links=await Promise.all(jobs.map(async ({card:d,code,token})=>({
    name:d.recipient,occasion:d.occasion,message:d.message,link:shareLink(code?'s'+code:token),remote:!!code,
    lightLink:!code&&d.photo?shareLink(await tokenFor({...d,photo:null},pass)):null
  })));
  EclatHistory.save(links,!!pass);window.EclatAnalytics?.created(data);finishShare(links,!!pass,links.some(x=>!x.remote));
 }catch(err){
  if($('shareDialog').open)$('shareDialog').close();
  $('formStatus').textContent=file||voiceBlob?err.message:'Impossible de générer le lien. Vérifie ton navigateur ou réessaie.';
 }finally{$('generate').disabled=false}
});
function screenViewer(){cancelIntro();clearTimeout(animTimer);EclatVoice.stopPreview();EclatVoice.stop();EclatVoice.clearReceived();EclatMusic.stopAll();show('studio',false);document.querySelector('header').classList.add('hidden');show('viewer');['unlock','waitCard','envelopeWrap','reveal'].forEach(id=>show(id,false));$('viewerError').textContent='';window.scrollTo(0,0)}
function resetStudio(){releaseClip();cancelIntro();routeVersion++;currentCode=null;EclatVoice.clearReceived();EclatMusic.showTrack($('music').value,'preview');$('viewerFx').replaceChildren();clearInterval(unlockTimer);clearTimeout(animTimer);show('viewer',false);show('studio');document.querySelector('header').classList.remove('hidden');history.replaceState(null,'',location.pathname+location.search);previewMode=false;$('backStudio').textContent='Créer une carte';goStep(wizardStep,false);window.scrollTo(0,0)}
function beginView(data,preview=false){
 releaseClip();
 if(data.clipBlob)data.customMusic={title:'Musique de la carte',clipUrl:URL.createObjectURL(data.clipBlob)};
 viewData=data;previewMode=preview;viewImage=null;screenViewer();show('createOwn',!preview);EclatVoice.setupReceived(preview?EclatVoice.blob():data.voiceBlob);if(data.voiceUnavailable){show('receivedVoice');$('receivedVoiceAudio').classList.add('hidden');$('receivedVoiceStatus').textContent='Message vocal indisponible.'}else $('receivedVoiceAudio').classList.remove('hidden');EclatMusic.showTrack(data.music,'received',data.customMusic,preview,data.musicTrim);$('viewer').dataset.theme=data.theme;motionPaused=false;$('viewer').dataset.motion=data.effect==='none'?'off':'on';$('envelope').style.animationPlayState=data.effect==='none'?'paused':'running';$('toggleMotion').setAttribute('aria-pressed','false');$('toggleMotion').textContent='Suspendre les effets';buildEffects($('viewerFx'),data.effect||'all',true,data.occasion);if(data.photo&&!preview)loadImage(data.photo).then(img=>{if(viewData===data){viewImage=img;if(!$('reveal').classList.contains('hidden'))art($('receivedArt'),data,img)}}).catch(()=>{});$('backStudio').textContent=preview?'Retour à l’atelier':'Créer une carte';clearInterval(unlockTimer);if(!preview&&data.open&&Date.parse(data.open)>Date.now()){show('waitCard');$('openDate').textContent=new Date(data.open).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'});const tick=()=>{let s=Math.ceil((Date.parse(data.open)-Date.now())/1000);if(s<=0){clearInterval(unlockTimer);show('waitCard',false);ready();return}let days=Math.floor(s/86400);let h=Math.floor(s%86400/3600);let m=Math.floor(s%3600/60);let sec=s%60;$('timer').textContent=days+'j '+String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(sec).padStart(2,'0')+'s'};tick();unlockTimer=setInterval(tick,1000);return}ready()}

let introCancel=null;
const isFestive=()=>viewData?.effect!=='none'&&!!viewData?.occasion&&!motionPaused;
function cancelIntro(){if(introCancel){const cancel=introCancel;introCancel=null;cancel()}}
function openSurprise(){
 if(!viewData||$('openEnv').disabled||introCancel)return;
 if(!isFestive()||!window.EclatFestive){reveal();return}
 const data=viewData;let completed=false;
 EclatMusic.startLocal(true); // Keep the user gesture for the local audio; restore normal volume after the intro.
 try{
  $('envelope').classList.add('open');const cancel=EclatFestive.start(data,()=>{completed=true;introCancel=null;if(viewData===data&&!$('viewer').classList.contains('hidden'))reveal(true)});
  if(!completed)introCancel=cancel;
 }catch{introCancel=null;reveal()}
}
function ready(){show('envelopeWrap');show('reveal',false);$('viewerName').textContent=viewData.recipient;$('envelope').classList.remove('open');$('openEnv').disabled=false;$('envelope').disabled=false;if(isFestive())window.EclatFestive?.preload().catch(()=>{})}
function reveal(fromFilm=false){if(!viewData||$('openEnv').disabled)return;EclatMusic.startLocal();EclatVoice.playReceived();$('openEnv').disabled=true;$('envelope').disabled=true;$('envelope').classList.add('open');animTimer=setTimeout(()=>{art($('receivedArt'),viewData,previewMode?photoImage:viewImage);show('envelopeWrap',false);show('reveal');if(!previewMode)window.EclatAnalytics?.opened(viewData);EclatMusic.openReceivedAudio()},fromFilm||viewData.effect==='none'||motionPaused||window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:950)}
$('envelope').onclick=openSurprise;$('openEnv').onclick=openSurprise;$('again').onclick=()=>{EclatVoice.setupReceived(previewMode?EclatVoice.blob():viewData?.voiceBlob);EclatMusic.showTrack(viewData?.music,'received',viewData?.customMusic,previewMode,viewData?.musicTrim);ready();openSurprise()};$('receivedDownload').onclick=()=>exportPng($('receivedArt'),viewData?.recipient);
let beforePreview=0;
$('mobileBack').onclick=()=>{
 $('studio').classList.remove('show-mobile-preview');
 $('jumpPreview').focus({preventScroll:true});
 window.scrollTo({top:beforePreview,behavior:'instant'});
};
$('jumpPreview').onclick=()=>{if(EclatVoice.recording()){toast('Arrête ton enregistrement avant d’agrandir la carte.');return}beforePreview=window.scrollY;EclatMusic.stopAll();EclatVoice.stopPreview();$('studio').classList.add('show-mobile-preview');$('apercu').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})};$('testOpen').onclick=()=>{if(EclatVoice.recording()){toast('Arrête d’abord le message vocal.');return}if(checkStyle()&&checkSound())beginView(current(null,true),true)};$('backStudio').onclick=resetStudio;
// Compatibilité avec les pages d’accueil déjà mises en cache.
if ($('howBtn') && $('howDialog') && $('closeHow')) { $('howBtn').onclick=()=>$('howDialog').showModal(); $('closeHow').onclick=()=>$('howDialog').close(); }
let protectedToken='';
$('unlockForm').addEventListener('submit',async e=>{e.preventDefault();$('unlockStatus').textContent='Déverrouillage…';const btn=$('unlockForm').querySelector('button');btn.disabled=true;try{const version=routeVersion,pass=$('unlockPass').value;const data=await attachVoice(await unlocked(protectedToken,pass),pass);if(version!==routeVersion)return;$('unlockPass').value='';beginView(data)}catch{$('unlockStatus').textContent='Mot de passe incorrect ou carte endommagée.'}finally{btn.disabled=false}});
let routeVersion=0;
async function route(){
 const version=++routeVersion;currentCode=null;let token=location.hash.slice(1);if(!token)return;
 try{
  if(token.length>20000)throw Error('Lien trop long');token=decodeURIComponent(token).trim();
  if(token.startsWith('s')){
   const code=token.slice(1);
   if(!EclatRemote.validCode(code))throw Error('Code invalide');
   screenViewer();$('viewerError').textContent='Chargement de ta carte…';
   let remote;
   try{remote=await EclatRemote.read(code)}catch{
    if(version===routeVersion)$('viewerError').textContent='Le service de cartes est momentanément indisponible. Réessaie un peu plus tard.';
    return;
   }
   if(version!==routeVersion||location.hash.slice(1)!=='s'+code)return;
   if(!remote){$('viewerError').textContent='Cette carte n’est plus disponible ou son lien a expiré.';return}
   token=remote;currentCode=code;
  }
  if(token.startsWith('2')){const data=await attachVoice(clean(EclatShare.unpack(EclatShare.decode64(token.slice(1)))));if(version===routeVersion)beginView(data);return}
  if(token.startsWith('c.')){beginView(clean(JSON.parse(dec.decode(from64(token.slice(2))))));return}
  if(token.startsWith('3')||token.startsWith('p.')){protectedToken=token;screenViewer();show('unlock');return}
  throw Error('Code inconnu');
 }catch{if(version===routeVersion){screenViewer();$('viewerError').textContent='Ce lien de carte est incomplet ou invalide. Demande à l’expéditeur de copier à nouveau le lien entier.'}}
}
window.addEventListener('hashchange',()=>{if(location.hash)route();else resetStudio()});
function buildEffects(container,effect,full,occasion='christmas'){container.replaceChildren();container.classList.remove('paused');if(!effect||!occasion||effect==='none')return;const compact=window.matchMedia('(max-width:700px)').matches;const xs=full?(compact?48:72):(compact?28:40);const adapted={christmas:['snow','snow','crystal','sparkle'],newyear:['firework','sparkle','confetti'],birthday:['balloon','confetti','sparkle'],thanks:['petal','heart','sparkle'],celebrate:['firework','confetti','medal']};const kinds=effect==='all'?(adapted[occasion]||adapted.christmas):effect==='snow'?['snow']:effect==='crystal'?['crystal']:['sparkle'];for(let i=0;i<xs;i++){const kind=kinds[i%kinds.length],el=document.createElement('span'),r=Math.random(),size=kind==='crystal'?10+r*20:kind==='snow'?8+r*26:7+r*17;el.className='fx '+kind+(r>.72?' near':'');el.textContent=kind==='snow'?(i%3===0?'❄':i%3===1?'❅':'•'):kind==='sparkle'?'✦':({firework:'✷',confetti:'',balloon:'',petal:'✿',heart:'♥',medal:'✦'}[kind]||'');el.style.setProperty('--x',Math.random()*100+'%');el.style.setProperty('--size',size.toFixed(1)+'px');el.style.setProperty('--time',(8+Math.random()*11).toFixed(2)+'s');el.style.setProperty('--delay',(-Math.random()*19).toFixed(2)+'s');el.style.setProperty('--depth',(-210+r*300).toFixed(1)+'px');el.style.setProperty('--drift',((Math.random()-.5)*190).toFixed(1)+'px');el.style.setProperty('--alpha',(0.45+r*.49).toFixed(2));el.style.setProperty('--scale',(0.55+r*.55).toFixed(2));container.append(el)}}
function tilt(element){const reset=()=>{element.style.setProperty('--rx','0deg');element.style.setProperty('--ry','0deg')};element.addEventListener('pointermove',e=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=element.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;element.style.setProperty('--rx',(-y*12).toFixed(1)+'deg');element.style.setProperty('--ry',(x*14).toFixed(1)+'deg')});element.addEventListener('pointerleave',reset);element.addEventListener('pointerup',reset);element.addEventListener('pointercancel',reset)}
tilt($('tiltCard'));tilt($('receivedTilt'));
$('toggleMotion').addEventListener('click',()=>{motionPaused=!motionPaused;$('viewerFx').classList.toggle('paused',motionPaused);$('envelope').style.animationPlayState=motionPaused?'paused':'running';$('toggleMotion').setAttribute('aria-pressed',String(motionPaused));$('toggleMotion').textContent=motionPaused?'Reprendre les effets':'Suspendre les effets'});
buildEffects($('previewFx'),$('effect').value,false,$('occasion').value);
let videoContext=null;
function openExport(received=false){if(EclatVoice.recording()){toast('Arrête d’abord le message vocal.');return}videoContext=received?{canvas:$('receivedArt'),data:viewData,voice:EclatVoice.received()}:{canvas:$('art'),data:current(null,true),voice:EclatVoice.blob()};$('videoStatus').textContent='L’export se fait sur ton appareil, en temps réel.';$('videoProgress').value=0;show('videoDownload',false);$('videoHint').textContent=EclatMusic.kind(videoContext.data.music)==='official'?'Les lecteurs officiels ne sont pas intégrés à la vidéo ; une voix personnelle reste exportable.':'La voix est conservée en entier. MP4 ou WebM selon le navigateur.';$('videoDialog').showModal()}
$('openVideo').onclick=()=>checkStyle()&&checkSound()&&openExport(false);$('receivedVideo').onclick=()=>openExport(true);$('videoStart').onclick=()=>{if(videoContext)EclatVideo.exportVideo(videoContext.canvas,videoContext.data,videoContext.voice,$('videoSound').checked)};
for(const canvas of document.querySelectorAll('.motif')){
 const k=canvas.parentElement.dataset.theme, p=palettes[k],c=canvas.getContext('2d');
 c.fillStyle=p.hi;c.fillRect(0,0,336,100);c.scale(.4,.48);illustration(c,k,p,840,1040);
}
update();route();


