/* Éclat | WebGL cinematic intros, original procedural audio. */
(() => {
'use strict';
const URL3D='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
let pending;
const preload=()=>pending||(pending=import(URL3D).catch(e=>{pending=null;throw e}));
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), ease=n=>{n=clamp(n);return n*n*(3-2*n)}, lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a);
function audio(){
 let c,g,rev,noise,muted=false,volume=.55;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  c=new AC();g=c.createGain();g.gain.value=.25;const limiter=c.createDynamicsCompressor();limiter.threshold.value=-18;limiter.ratio.value=5;g.connect(limiter);limiter.connect(c.destination);
  rev=c.createConvolver();const ir=c.createBuffer(2,c.sampleRate,c.sampleRate);for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3*.3}rev.buffer=ir;const wet=c.createGain();wet.gain.value=.22;rev.connect(wet);wet.connect(g);
  noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;c.resume().catch(()=>{});
 }catch(e){if(c)c.close().catch(()=>{});return null}
 function route(a,p){if(c.createStereoPanner){const s=c.createStereoPanner();s.pan.value=p;a.connect(s);s.connect(g);s.connect(rev)}else{a.connect(g);a.connect(rev)}}
 function tone(f,d=.4,v=.05,p=0,end=f,typ='sine',delay=0){
  const t=c.currentTime+.015+delay,o=c.createOscillator(),a=c.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.045,d*.2));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);route(a,p);o.start(t);o.stop(t+d+.01);
 }
 function air(d=.8,v=.08,p=0,from=300,to=3000){
  const t=c.currentTime+.015,o=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();o.buffer=noise;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.1,d*.3));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f);f.connect(a);route(a,p);o.start(t,0,Math.min(d,1.95));o.stop(t+d+.02);
 }
 const bell=(f,p=0,d=0)=>{tone(f,.75,.08,p,f,'sine',d);tone(f*2.01,.38,.022,p,f*2.01,'sine',d)};
 function cue(id){
  if(c.state!=='running')return;
  if(id==='start'||id==='approach'){[130.81,196,261.63,329.63].forEach((f,i)=>tone(f,2.4,.033,(i-1.5)*.28,f,'triangle',i*.1));air(1.4,.045,-.3,350,1500)}
  if(id.startsWith('tick')){tone(880,.13,.05);tone(86,.27,.09,0,45)}
  if(id==='magic'||id==='gift'||id==='final'){air(.95,.085,.2,450,4400);[523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(f,(i-1.5)*.34,i*.14))}
  if(id==='burst'){tone(96,.7,.13,0,38);air(.9,.12,0,2000,240);[261.63,329.63,392,523.25].forEach((f,i)=>tone(f,2,.04,(i-1.5)*.25,f,'triangle',i*.07))}
  if(id.startsWith('fire')){const p=[-.75,.75,0,-.4,.5][Number(id.slice(4))%5];air(.55,.11,p,2200,240);tone(115,.38,.075,p,43);bell(784,p,.16)}
  if(id.startsWith('bell')){const i=Number(id.slice(4));bell([523.25,587.33,659.25,783.99,698.46,880][i%6],i%2?.5:-.5)}
 }
 const gain=()=>g.gain.setTargetAtTime(muted?0:volume*.45,c.currentTime,.04);
 return {cue,resume:()=>c.resume().catch(()=>{}),mute(v){muted=v;gain()},volume(v){volume=v;gain()},close(){try{g.gain.setTargetAtTime(0,c.currentTime,.02);setTimeout(()=>c.close().catch(()=>{}),100)}catch{}}};
}
function build(T,canvas,xmas,year){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const mobile=matchMedia('(max-width:700px)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.35:1.75));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const scene=new T.Scene();scene.background=new T.Color(xmas?0x071b31:0x080b24);scene.fog=new T.FogExp2(xmas?0x10283f:0x0b1028,.024);
 const cam=new T.PerspectiveCamera(48,1,.1,160);scene.add(new T.HemisphereLight(0xd4eaff,0x233348,2.1));
 for(const [col,int,x,y,z] of [[0xffddb0,3,-6,9,8],[0x82b6ff,2.5,6,5,-7]]){const l=new T.DirectionalLight(col,int);l.position.set(x,y,z);scene.add(l)}
 const lamp=new T.PointLight(0xffc06a,30,30,2);lamp.position.set(0,4,3);scene.add(lamp);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.46,...extra});
 const gold=mat(0xf5bd53,{metalness:.68,roughness:.24,emissive:0x6c3207,emissiveIntensity:.35}), warm=mat(0xffd58c,{emissive:0xffab41,emissiveIntensity:1.9}), snow=mat(0xe3f2ff,{roughness:.94}), red=mat(0xc21e47,{metalness:.25}), green=mat(0x0b654a), wall=mat(xmas?0x895b63:0x243858), wood=mat(0x6e422d);
 const group=(p=scene)=>{const g=new T.Group();p.add(g);return g}, mesh=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
 const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z), ball=(p,r,m,x,y,z)=>mesh(p,new T.SphereGeometry(r,12,8),m,x,y,z), cone=(p,r,h,m,x,y,z,n=28)=>mesh(p,new T.ConeGeometry(r,h,n),m,x,y,z);
 const floor=mesh(scene,new T.PlaneGeometry(150,150),xmas?snow:mat(0x13213c,{metalness:.4}),0,-.08,0);floor.rotation.x=-Math.PI/2;
 for(const side of [-1,1])for(let i=0;i<(mobile?7:10);i++){
  const g=group(),x=side*rand(5.2,13),z=3-i*3.2,w=rand(1.7,2.7),h=xmas?rand(1.4,2.6):rand(3,8),d=rand(1.6,2.5);g.position.set(x,0,z);box(g,w,h,d,wall,0,h/2,0);
  if(xmas){const roof=cone(g,w*.78,1.5,snow,0,h+.5,0,4);roof.rotation.y=Math.PI/4;box(g,.3,.65,.3,wood,.4,h+.55,0)}else box(g,w*.83,.11,d*.83,gold,0,h,0);
  for(let row=0;row<Math.min(5,Math.floor(h/.75));row++)for(let j=0;j<2;j++)if(Math.random()>.2)box(g,.28,.37,.035,warm,(j-.5)*w*.46,.5+row*.72,d/2+.025);
 }
 for(let i=0;i<10;i++)for(const s of [-1,1])ball(scene,.10,warm,s*3.7,.08,5-i*2.5);
 function points(n,color,size,range,opacity=1){const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rand(...range[0]);a[i*3+1]=rand(...range[1]);a[i*3+2]=rand(...range[2])}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(geo,new T.PointsMaterial({color,size,transparent:true,opacity,depthWrite:false}));scene.add(p);return {p,a,geo}}
 points(300,0xe2edff,.12,[[-40,40],[6,38],[-60,-8]],.8);
 const flakes=points(mobile?220:420,xmas?0xffffff:0xffdb91,xmas?.1:.065,[[-18,18],[0,18],[-24,12]],.8);
 const segs=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'];
 const coords={a:[0,1,0],b:[.53,.52,1],c:[.53,-.52,1],d:[0,-1,0],e:[-.53,-.52,1],f:[-.53,.52,1],g:[0,0,0]};
 const shape=new T.Shape();shape.moveTo(-.48,0);shape.lineTo(-.32,.15);shape.lineTo(.32,.15);shape.lineTo(.48,0);shape.lineTo(.32,-.15);shape.lineTo(-.32,-.15);shape.closePath();
 const sg=new T.ExtrudeGeometry(shape,{depth:.29,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:2,curveSegments:1});
 function digit(p,n,x){const g=group(p);g.position.x=x;for(const k of segs[Number(n)]||''){const [a,b,r]=coords[k],m=mesh(g,sg,gold,a,b,0);if(r)m.rotation.z=Math.PI/2}return g}
 const years=group();years.position.set(0,2.4,-2);const a=String(year-1),b=String(year);const old=[],next=[];
 for(let i=0;i<a.length;i++){old.push(digit(years,a[i],(i-1.5)*1.55));next.push(a[i]===b[i]?null:digit(years,b[i],(i-1.5)*1.55));if(next[i])next[i].visible=false}
 const counters=group();counters.position.set(0,2.4,-1);counters.scale.setScalar(1.6);const nums=[3,2,1].map(n=>digit(counters,n,0));counters.visible=false;
 const tree=group();tree.position.set(0,0,-2);tree.visible=xmas;box(tree,.65,1,.65,wood,0,.45,0);
 for(let i=0;i<5;i++)cone(tree,2.1-i*.34,1.7,green,0,1.2+i*.85,0,36);
 for(let i=0;i<58;i++){const y=rand(.9,4.8),r=(5.5-y)*.39,angle=rand(0,Math.PI*2);ball(tree,rand(.08,.14),[red,gold,warm][i%3],Math.cos(angle)*r,y,Math.sin(angle)*r)}
 const ss=new T.Shape();for(let i=0;i<10;i++){const ang=Math.PI/2+i*Math.PI/5,r=i%2?.24:.55,x=Math.cos(ang)*r,y=Math.sin(ang)*r;i?ss.lineTo(x,y):ss.moveTo(x,y)}ss.closePath();
 const star=mesh(tree,new T.ExtrudeGeometry(ss,{depth:.15,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2}),warm,0,5.45,0);
 const gift=group(),lid=group(gift),letter=group(gift);gift.visible=false;gift.position.set(0,1.05,1.8);
 if(xmas){box(gift,1.9,1.25,1.7,red);box(gift,.25,1.27,1.72,gold);box(gift,1.92,1.27,.25,gold);lid.position.y=.73;box(lid,2.03,.24,1.83,red);box(lid,.27,.26,1.85,gold);box(lid,2.05,.26,.27,gold);for(const s of [-1,1]){const o=mesh(lid,new T.TorusGeometry(.25,.06,8,20),gold,s*.25,.2,0);o.rotation.z=s*.5}}
 else{box(gift,2.75,1.7,.25,gold);box(gift,2.62,1.57,.27,mat(0xf5dca1));const f=new T.Shape();f.moveTo(-1.34,0);f.lineTo(1.34,0);f.lineTo(0,-.9);f.closePath();lid.position.set(0,.79,.17);mesh(lid,new T.ExtrudeGeometry(f,{depth:.07,bevelEnabled:false}),gold);ball(lid,.15,red,0,-.68,.12)}
 box(letter,xmas?1.3:2.2,1.1,.08,mat(0xfff5db));for(let i=0;i<3;i++)box(letter,xmas?.85:1.6,.025,.02,gold,0,.2-i*.18,.05);letter.visible=false;
 const bursts=[];for(let i=0;i<6;i++){const obj=points(mobile?85:150,[0xffca66,0x8edbff,0xff91be,0xfff2ba,0x9fffd4,0xffdd99][i],.14,[[0,0],[0,0],[0,0]]);obj.p.material.blending=T.AdditiveBlending;obj.p.visible=false;obj.p.frustumCulled=false;const v=[];for(let j=0;j<obj.a.length/3;j++){const a=rand(0,Math.PI*2),u=rand(-1,1),r=Math.sqrt(1-u*u),speed=rand(2,4.7);v.push([Math.cos(a)*r*speed,u*speed,Math.sin(a)*r*speed])}bursts.push({...obj,v})}
 let last=0,w=0,h=0;
 function render(t){
  const W=Math.max(1,canvas.clientWidth),H=Math.max(1,canvas.clientHeight);if(W!==w||H!==h){w=W;h=H;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const portrait=Math.max(1,.87/cam.aspect),dt=Math.min(.065,Math.max(0,t-last));last=t;
  for(let i=0;i<flakes.a.length;i+=3){flakes.a[i]+=Math.sin(t+i)*dt*.13;flakes.a[i+1]-=dt*(xmas?.8:.17);if(flakes.a[i+1]<0)flakes.a[i+1]=18}flakes.geo.attributes.position.needsUpdate=true;
  const k=ease(t/6);let cx=lerp(7,0,k),cy=lerp(5.5,3,k),cz=lerp(17,12,k)*portrait,lookY=xmas?2.7:2.5,lookZ=-2;
  if(xmas){years.visible=false;counters.visible=false;star.rotation.y=t*.8;warm.emissiveIntensity=.65+ease((t-8)/3)*2.4;lamp.intensity=15+ease((t-8)/3)*30}
  else{years.visible=t<6||t>=9;counters.visible=t>=6&&t<9;nums.forEach((o,i)=>o.visible=i===Math.min(2,Math.floor(t-6)));const q=ease((t-9)/1.8);old.forEach((o,i)=>{if(next[i]){o.visible=q<.99;o.scale.setScalar(Math.max(.01,1-q));o.rotation.y=q*Math.PI;next[i].visible=q>.05;next[i].scale.setScalar(Math.max(.01,q));next[i].rotation.y=(1-q)*Math.PI}});if(t>=11&&t<14){cz+=2;lookY=3.8}}
  const start=xmas?12:15;gift.visible=t>=start;letter.visible=t>=start+1.65;const rise=ease((t-start)/1.2),open=ease((t-start-1.1)/1.4);
  if(gift.visible){const m=ease((t-start)/.95);cx=lerp(cx,1.2,m);cy=lerp(cy,2.2,m);cz=lerp(cz,7.8*portrait,m);lookY=lerp(lookY,1.65,m);lookZ=lerp(lookZ,1.8,m);gift.position.y=.25+rise*.95;gift.rotation.y=.35*Math.sin(t*1.1)*(1-open);if(xmas){lid.position.y=.73+open*1.7;lid.rotation.z=open*.65}else lid.rotation.x=-open*2.6;letter.position.set(0,.2+open*1.65,.38);letter.scale.setScalar(Math.max(.01,open))}
  for(let i=0;i<bursts.length;i++){const o=bursts[i],at=xmas?(i<3?13.6+i*.6:16+i*.3):(i===5?9.5:11+i*.66),age=t-at,active=age>=0&&age<2;o.p.visible=active;if(active){const center=xmas?[0,2.8,1.8]:i===5?[2.3,2.4,-2]:[[-4,4,0,-3,3][i],6.3+(i%3)*.7,-6];for(let j=0;j<o.v.length;j++){const v=o.v[j];o.a[j*3]=center[0]+v[0]*age;o.a[j*3+1]=center[1]+v[1]*age-age*age*.65;o.a[j*3+2]=center[2]+v[2]*age}o.geo.attributes.position.needsUpdate=true;o.p.material.opacity=1-age/2}}
  cam.position.set(cx,cy,cz);cam.lookAt(0,lookY,lookZ);renderer.render(scene,cam);
 }
 function dispose(){const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material)});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()}
 return {render,dispose};
}
function start(data,done){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){done();return ()=>{}}
 const xmas=data.occasion==='christmas',date=data.open?new Date(data.open):new Date(),year=Number.isFinite(date.getTime())?date.getFullYear()+(date.getMonth()>=6?1:0):new Date().getFullYear()+1;
 const layer=document.createElement('section');layer.setAttribute('aria-label','Introduction cinématographique');layer.style.cssText='position:fixed;inset:0;z-index:9999;background:#070b19;color:#fff;overflow:hidden;display:grid;place-items:center;font-family:system-ui,sans-serif';
 const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';canvas.setAttribute('aria-hidden','true');layer.append(canvas);
 const caption=document.createElement('div');caption.style.cssText='position:absolute;bottom:13%;left:5%;right:5%;text-align:center;font:600 clamp(20px,5vw,42px) Georgia,serif;letter-spacing:.04em;text-shadow:0 2px 18px #000;pointer-events:none';caption.textContent='Préparation de ta surprise…';layer.append(caption);
 const controls=document.createElement('div');controls.style.cssText='position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;left:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap';layer.append(controls);
 function btn(label){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:10px 13px;border:1px solid #ffffff60;border-radius:30px;background:#111b30e8;color:white;cursor:pointer;font:500 13px system-ui';controls.append(b);return b}
 const mute=btn('Couper le son'),full=btn('Plein écran'),skip=btn('Passer');const volume=document.createElement('input');volume.type='range';volume.min='0';volume.max='100';volume.value='55';volume.setAttribute('aria-label','Volume de l’introduction');volume.style.cssText='width:78px;accent-color:#ffc66a';controls.prepend(volume);
 const bar=document.createElement('div');bar.style.cssText='position:absolute;bottom:0;left:0;height:3px;width:0;background:#ffd17e';layer.append(bar);document.body.append(layer);
 const snd=audio();let finished=false,raf=0,engine=null,muted=false,timeout;
 function close(run){if(finished)return;finished=true;clearTimeout(timeout);cancelAnimationFrame(raf);snd?.close();if(engine)try{engine.dispose()}catch{};if(document.fullscreenElement===layer)document.exitFullscreen().catch(()=>{});layer.remove();if(run)done()}
 mute.onclick=()=>{muted=!muted;snd?.mute(muted);if(!muted)snd?.resume();mute.textContent=muted?'Activer le son':'Couper le son';mute.setAttribute('aria-pressed',String(muted))};volume.oninput=()=>snd?.volume(Number(volume.value)/100);
 if(!snd){mute.disabled=true;volume.disabled=true;mute.textContent='Son indisponible'}
 full.onclick=()=>{if(document.fullscreenElement===layer)document.exitFullscreen().catch(()=>{});else layer.requestFullscreen?.().catch(()=>{})};if(!layer.requestFullscreen)full.hidden=true;
 skip.onclick=()=>close(true);skip.focus({preventScroll:true});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();close(true)});timeout=setTimeout(()=>close(true),9000);
 const cues=xmas?[[0,'start'],[3,'bell0'],[4,'bell1'],[5,'approach'],[6,'bell2'],[7,'bell3'],[9,'magic'],[10,'bell4'],[12,'gift'],[14,'burst'],[16,'final']]:[[0,'start'],[3,'approach'],[6,'tick3'],[7,'tick2'],[8,'tick1'],[9,'magic'],[11,'burst'],[11.2,'fire0'],[11.8,'fire1'],[12.4,'fire2'],[13,'fire3'],[13.6,'fire4'],[15,'gift'],[16.8,'final']];
 preload().then(T=>{if(finished)return;try{engine=build(T,canvas,xmas,year);clearTimeout(timeout);let startTime=performance.now(),idx=0;function frame(now){if(finished)return;const t=(now-startTime)/1000;if(t>=18){close(true);return}try{while(idx<cues.length&&cues[idx][0]<=t){if(t-cues[idx][0]<1)snd?.cue(cues[idx][1]);idx++}engine.render(t);caption.textContent=xmas?(t<6?'La magie de Noël':t<12?'Une nuit merveilleuse':t<15?'Un cadeau pour toi':'Joyeux Noël !'):(t<6?'Les derniers instants de '+(year-1):t<9?String(3-Math.floor(t-6)):t<11?'Une nouvelle année approche':t<15?'Bonne année '+year+' !':'Une surprise pour toi');bar.style.width=(t/18*100)+'%';raf=requestAnimationFrame(frame)}catch{close(true)}}raf=requestAnimationFrame(frame)}catch{close(true)}}).catch(()=>close(true));
 return ()=>close(false);
}
window.EclatFestive={preload,start};
})();
