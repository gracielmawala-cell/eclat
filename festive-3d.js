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
function build(T,canvas,xmas,year,occasion,effect='all'){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'default'});
 const mobile=matchMedia('(max-width:760px), (pointer:coarse)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.2:1.75));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const scene=new T.Scene();scene.background=new T.Color(xmas?0x071b31:0x080b24);scene.fog=new T.FogExp2(xmas?0x10283f:0x0b1028,.024);
 const cam=new T.PerspectiveCamera(48,1,.1,160);scene.add(new T.HemisphereLight(0xd4eaff,0x233348,2.1));
 for(const [col,int,x,y,z] of [[0xffddb0,3,-6,9,8],[0x82b6ff,2.5,6,5,-7]]){const l=new T.DirectionalLight(col,int);l.position.set(x,y,z);scene.add(l)}
 const lamp=new T.PointLight(0xffc06a,30,30,2);lamp.position.set(0,4,3);scene.add(lamp);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.46,...extra});
 const gold=mat(0xf5bd53,{metalness:.68,roughness:.24,emissive:0x6c3207,emissiveIntensity:.35}), warm=mat(0xffd58c,{emissive:0xffab41,emissiveIntensity:1.9}), snow=mat(0xe3f2ff,{roughness:.94}), red=mat(0xc21e47,{metalness:.25}), green=mat(0x0b654a), wall=mat(xmas?0x895b63:0x243858), wood=mat(0x6e422d);
 const group=(p=scene)=>{const g=new T.Group();p.add(g);return g}, mesh=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
 const box=(p,w,h,d,m,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z), ball=(p,r,m,x,y,z)=>mesh(p,new T.SphereGeometry(r,12,8),m,x,y,z), cone=(p,r,h,m,x,y,z,n=28)=>mesh(p,new T.ConeGeometry(r,h,n),m,x,y,z);
 const tau=Math.PI*2;
 const ring=(parent,r,tube,m,y)=>{const o=mesh(parent,new T.TorusGeometry(r,tube,8,64),m,0,y,0);o.rotation.x=Math.PI/2;return o};
 const column=(parent,r,h,y,m,r2=r)=>mesh(parent,new T.CylinderGeometry(r,r2,h,48),m,0,y,0);
 const stars=new T.Shape();
 for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.46:1;stars[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}stars.closePath();
 const starGeo=new T.ExtrudeGeometry(stars,{depth:.18,bevelThickness:.035,bevelSize:.035,bevelSegments:2});
 const animate=[],special=!['christmas','newyear'].includes(occasion);
 const centerpiece=group();centerpiece.position.z=-2;
 const plum=mat(0x752b58),ivory=mat(0xffefcd),coral=mat(0xf17278),jade=mat(0x299277),blue=mat(0x4276ba);
 if(special){
   const birthday=occasion==='birthday',garden=occasion==='thanks';
   const base=garden?0x093838:birthday?0x311332:0x0b173d;
   scene.background.setHex(base);scene.fog.color.setHex(base);
   const podium=mat(base,{roughness:.32,metalness:.24});
   column(centerpiece,2.5,.32,.08,podium);ring(centerpiece,2.46,.046,gold,.22);
   for(let i=0;i<3;i++){
     const halo=mesh(scene,new T.TorusGeometry(3.4+i*.27,.018,6,100),gold,0,2.35,-4.1);
     halo.rotation.y=i*.2-.2;
     animate.push(t=>{halo.rotation.y=.42*Math.sin(.6*t+i);halo.rotation.x=.14*Math.cos(t+i)});
   }
   if(birthday){
     const cake=group(centerpiece);
     for(let i=0;i<2;i++){
       const y=.28+i*1.08,r=1.7-i*.54,part=group(cake);
       column(part,r,1.05,.53,i?coral:plum);column(part,r+.035,.16,1,ivory);
       ring(part,r,.045,gold,.15);
       for(let j=0;j<24;j++){const a=tau*j/24;
         ball(part,.126,ivory,r*Math.cos(a),.93,r*Math.sin(a)).scale.y=1.1+.85*(j%2);
         if(j%3===0)ball(part,.16,red,(r-.16)*Math.cos(a),1.16,(r-.16)*Math.sin(a));
       }
       animate.push(t=>{part.position.y=y+2.5*(1-ease((t-i*.55)/1.35));part.scale.setScalar(Math.max(.001,ease((t-i*.5)/.8)))});
     }
     for(let i=0;i<5;i++){
       const candle=group(cake),a=tau*i/5;candle.position.set(.6*Math.cos(a),2.42,.6*Math.sin(a));
       column(candle,.075,.81,.4,[blue,coral,jade,gold,plum][i]);
       const flame=ball(candle,.104,warm,0,1.03,0);
       animate.push(t=>{candle.scale.y=Math.max(.001,ease((t-1.9)/.5));flame.visible=t>2.45+i*.32&&t<6.15+i*.045;flame.scale.y=1.78+.25*Math.sin(t*14+i);flame.position.x=.037*Math.sin(t*8+i)});
     }
     for(let i=0;i<8;i++){
       const balloon=group(scene);
       ball(balloon,.49,[red,blue,gold,jade][i%4],0,0,0).scale.y=1.24;
       cone(balloon,.06,.11,gold,0,-.62,0);
       const path=new T.CatmullRomCurve3([new T.Vector3(0,-.64,0),new T.Vector3(.12,-1.2,.1),new T.Vector3(-.08,-2,0)]);
       mesh(balloon,new T.TubeGeometry(path,10,.008,4,false),ivory);
       animate.push(t=>balloon.position.set((i%2?1:-1)*(2.6+.33*Math.sin(t+i)),.7+i*.58+.2*Math.sin(2*t+i)+Math.pow(Math.max(0,t-6),2),-3-i%3));
     }
   }else if(garden){
     const vase=new T.LatheGeometry([[.04,0],[.58,0],[.81,.4],[.84,.75],[.52,1.27],[.56,1.48],[.46,1.48]].map(v=>new T.Vector2(...v)),48);
     mesh(centerpiece,vase,ivory,0,.26,0);ring(centerpiece,.56,.05,gold,1.73);ring(centerpiece,.805,.034,gold,.69);
     const petal=new T.SphereGeometry(1,12,8);
     for(let i=0;i<9;i++){
       const a=tau*i/8,x=i===8?0:1.31*Math.cos(a),y=i===8?4.17:3.08+.52*Math.sin(a),z=i===8?0:.76*Math.sin(a*3);
       const path=new T.CatmullRomCurve3([new T.Vector3(0,1,0),new T.Vector3(x*.3,2,z*.32),new T.Vector3(x,y,z)]);
       mesh(centerpiece,new T.TubeGeometry(path,10,.037,5,false),jade);
       const leaf=mesh(centerpiece,petal,jade,x*.67,2.24,z*.62);leaf.scale.set(.17,.63,.09);leaf.rotation.z=-Math.sign(x)*.95;
       const flower=group(centerpiece);flower.position.set(x,y,z);flower.rotation.y=x*.33;flower.rotation.x=-.38;
       ball(flower,.205,gold,0,0,.1);
       for(let j=0;j<9;j++){const b=tau*j/9,o=mesh(flower,petal,[ivory,coral,red][i%3],Math.cos(b)*.34,Math.sin(b)*.34,0);o.rotation.z=b;o.scale.set(.34,.17,.12)}
       animate.push(t=>{flower.scale.setScalar(.01+ease((t-1-i*.4)/1.3));flower.rotation.z=.15*Math.sin(t+i)+.7*(1-ease((t-1-i*.4)/1.6))});
     }
   }else{
     const cup=group(centerpiece);
     column(cup,1.02,.38,.47,blue,1.18);ring(cup,1.02,.045,gold,.65);
     const profile=[[.01,.67],[.91,.67],[.8,.83],[.39,.95],[.2,1.24],[.19,1.64],[.46,1.84],[.86,2.1],[1.12,2.56],[1.23,3.38],[1.16,3.38],[1.05,2.6],[.81,2.2],[.01,1.95]];
     mesh(cup,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),64),gold);
     ring(cup,1.21,.083,gold,3.38);
     for(const sign of [-1,1]){
       const path=new T.CatmullRomCurve3([[1.18,3.15],[1.89,3.26],[1.7,2.48],[.88,2.13]].map(([x,y])=>new T.Vector3(sign*x,y,0)));
       mesh(cup,new T.TubeGeometry(path,24,.099,9,false),gold)
     }
     const badge=mesh(cup,starGeo,blue,0,2.78,1.16);badge.scale.setScalar(.42);badge.rotation.x=-.2;
     const prize=mesh(cup,starGeo,warm,0,4.12,0);
     animate.push(t=>{cup.rotation.y=(1-ease(t/3.8))*tau;cup.position.y=-1.2*(1-ease(t/2));prize.position.y=3+ease((t-3)/1.8)*1.35+.09*Math.sin(3*t);prize.scale.setScalar(.001+.61*ease((t-3)/1.8));prize.rotation.y=t*1.9});
   }
 }
 // Dawn gradient and soft optical highlights, drawn once per scene.
 const tree=group();tree.position.set(0,0,-2);tree.visible=xmas;
 const textures=[];
 function texture(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);return tex
 }
 const soft=texture(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48);
   for(const [p,a] of [[0,1],[.12,.82],[.35,.34],[.68,.07],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,96,96)
 });
 const bgColors={christmas:['#071735','#305485','#dcaa8d'],newyear:['#030922','#232459','#b87676'],birthday:['#210c37','#813159','#ffb970'],thanks:['#04292c','#197469','#f7bc9e'],celebrate:['#060d31','#1d417d','#dd9046']}[occasion];
 scene.background=texture(32,512,c=>{const g=c.createLinearGradient(0,0,0,512);[0,.42,.78].forEach((p,i)=>g.addColorStop(p,bgColors[i]));c.fillStyle=g;c.fillRect(0,0,32,512)});
 scene.fog=new T.FogExp2(special?0x211635:xmas?0x899dc2:0x463368,.014);
 const shine=(parent,x,y,z,r,col,alpha)=>{
   const light=new T.Sprite(new T.SpriteMaterial({map:soft,color:col,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}));
   light.position.set(x,y,z);light.scale.set(r,r,1);parent.add(light);return light;
 };
 shine(scene,0,3,-9,19,occasion==='thanks'?0x99ffcc:0xffb46c,.46);
 const shadow=mesh(scene,new T.PlaneGeometry(special?8:10,6),new T.MeshBasicMaterial({color:0x080517,map:soft,transparent:true,opacity:.96,depthWrite:false}),0,-.06,-2);shadow.rotation.x=-Math.PI/2;
 const orbit=group();orbit.position.set(0,2,-2);
 for(let i=0;i<16;i++){
   const o=shine(orbit,0,0,0,.25+i%5*.14,i%3?0xffc460:0xfff3ce,.76);
   animate.push(t=>{const a=t*1.45+i*.13,r=3.4-.37*Math.min(6,t)+.14*i;
     o.position.set(Math.sin(a)*r,Math.sin(.9*t+i*.13)*1.76,Math.cos(a)*r);
     o.material.opacity=(1-i/17)*.84*(1-ease((t-4.4)/1.6))})
 }
 if(xmas){

   const boughGeo=new T.ConeGeometry(.21,1.05,6),boughs=new T.InstancedMesh(boughGeo,green,380),o=new T.Object3D();
   for(let i=0;i<380;i++){
     const f=i/380,a=2.4*i,r=(1-f)*1.88+.13;
     o.position.set(r*Math.sin(a),.8+4.52*f,r*Math.cos(a));
     o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-Math.sin(a),1.7,-Math.cos(a)).normalize());
     o.scale.setScalar((1-.48*f)*rand(.76,1.18));o.updateMatrix();boughs.setMatrixAt(i,o.matrix);
     boughs.setColorAt(i,new T.Color(i%3?0x91cfa4:0xd5ffda))
   }
   tree.add(boughs);
   for(let i=0;i<29;i++){
     const f=i/29,a=tau*5*f,r=(1-f)*1.99+.41;
     const l=shine(tree,r*Math.cos(a),.83+4.2*f,r*Math.sin(a),.52,0xffba43,1);
     animate.push(t=>l.material.opacity=ease((t-2-6*f)/.52)*(.83+.17*Math.sin(t*3+i)))
   }
   for(let i=0;i<16;i++){
     const p=group();p.position.set((i%2?1:-1)*rand(3.2,9),0,-5-i*1.1);
     p.scale.setScalar(rand(.6,1.25));for(let k=0;k<3;k++){cone(p,1.18-k*.22,2.6,green,0,1.4+k*.87,0);cone(p,1.04-k*.22,2.41,snow,0,1.59+k*.87,0)}
   }
 }
 if(!special&&!xmas){
   shine(scene,0,3,-5,10,0xfc9c46,.7);
   const moon=ball(scene,.68,ivory,6.3,8.5,-11);shine(moon,0,0,.3,6,0xffdb98,.7);
 }
 const floor=mesh(scene,new T.PlaneGeometry(150,150),xmas?snow:mat(0x13213c,{metalness:.4}),0,-.08,0);floor.rotation.x=-Math.PI/2;
 if(special){floor.visible=false;shadow.scale.set(2,2,1);shadow.material.opacity=.8}
 if(!special)for(const side of [-1,1])for(let i=0;i<(mobile?7:10);i++){
  const g=group(),x=side*rand(6.1,13),z=-2-i*3.2,w=rand(1.7,2.7),h=xmas?rand(1.4,2.6):rand(3,8),d=rand(1.6,2.5);g.position.set(x,0,z);box(g,w,h,d,wall,0,h/2,0);
  if(xmas){const roof=cone(g,w*.78,1.5,snow,0,h+.5,0,4);roof.rotation.y=Math.PI/4;box(g,.3,.65,.3,wood,.4,h+.55,0)}else box(g,w*.83,.11,d*.83,gold,0,h,0);
  for(let row=0;row<Math.min(5,Math.floor(h/.75));row++)for(let j=0;j<2;j++)if(Math.random()>.2)box(g,.28,.37,.035,warm,(j-.5)*w*.46,.5+row*.72,d/2+.025);
 }
 if(!special)for(let i=0;i<10;i++)for(const s of [-1,1])ball(scene,.10,warm,s*3.7,.08,5-i*2.5);
 function points(n,color,size,range,opacity=1){const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rand(...range[0]);a[i*3+1]=rand(...range[1]);a[i*3+2]=rand(...range[2])}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(geo,new T.PointsMaterial({color,map:soft,size:size*2.2,transparent:true,opacity,depthWrite:false}));scene.add(p);return {p,a,geo}}
 points(300,0xe2edff,.12,[[-40,40],[6,38],[-60,-8]],.8);
 const winter=effect==='snow'||(effect==='all'&&xmas);
 const flakes=points(mobile?220:420,winter?0xffffff:effect==='crystal'?0x99eaff:0xffdb91,winter?.14:.103,[[-18,18],[0,18],[-24,12]],.85);
 if(effect==='crystal'||effect==='sparkle'){
   const shape=texture(64,64,c=>{
     c.fillStyle='white';c.beginPath();
     if(effect==='crystal'){c.moveTo(32,0);c.lineTo(51,32);c.lineTo(32,64);c.lineTo(13,32)}
     else for(let i=0;i<8;i++){const r=i%2?6:32;c.lineTo(32+r*Math.cos(i*Math.PI/4),32+r*Math.sin(i*Math.PI/4))}
     c.closePath();c.fill()
   });
   flakes.p.material.map=shape;flakes.p.material.size=.19;
   animate.push(t=>{flakes.p.material.opacity=.68+.2*Math.sin(t*3.2);flakes.p.rotation.y=.065*t});
 }
 // Rounded, continuous 3D strokes, including rollover years.
 const strokes=[
 [[0,1],[.5,.75],[.56,0],[.5,-.75],[0,-1],[-.5,-.75],[-.56,0],[-.5,.75],[0,1]],
 [[-.45,.59],[.02,1],[.02,-1]],
 [[-.54,.53],[-.36,.89],[.17,1],[.53,.74],[.51,.28],[-.55,-1],[.58,-1]],
 [[-.51,.8],[-.05,1],[.43,.85],[.51,.46],[.31,.14],[-.12,.04],[.31,-.05],[.56,-.43],[.38,-.86],[-.1,-1],[-.54,-.78]],
 [[.34,-1],[.34,1],[-.61,-.38],[.63,-.38]],
 [[.49,1],[-.43,1],[-.51,.05],[.06,.2],[.51,-.1],[.52,-.63],[.17,-.98],[-.5,-.84]],
 [[.4,1],[-.35,.44],[-.57,-.3],[-.37,-.87],[.13,-1],[.56,-.6],[.43,-.03],[0,.15],[-.56,-.15]],
 [[-.57,1],[.56,1],[-.32,-1]],
 [[0,0],[-.48,.4],[-.34,.9],[0,1],[.4,.86],[.48,.42],[0,0],[-.53,-.41],[-.37,-.89],[0,-1],[.42,-.86],[.54,-.36],[0,0]],
 [[-.39,-1],[.33,-.44],[.56,.3],[.37,.87],[-.13,1],[-.56,.6],[-.43,.03],[0,-.15],[.56,.15]]
 ];
 const polished=mat(0xffcd63,{roughness:.25,metalness:.39,emissive:0x854009,emissiveIntensity:.38});
 function digit(p,n,x){
   const g=group(p);g.position.x=x;
   const vectors=strokes[n].map(([x,y])=>new T.Vector3(x,y,0));
   const curve=new T.CatmullRomCurve3(vectors,false,'catmullrom',.42);
   if('147'.includes(n))curve.tension=0;
   mesh(g,new T.TubeGeometry(curve,96,.139,12,false),polished);
   for(const v of [vectors[0],vectors.at(-1)])ball(g,.14,polished,v.x,v.y,0);
   return g;
 }
 const years=group();years.position.set(0,2.4,-2);const a=String(year-1),b=String(year);const old=[],next=[];
 for(let i=0;i<a.length;i++){old.push(digit(years,a[i],(i-1.5)*1.55));next.push(a[i]===b[i]?null:digit(years,b[i],(i-1.5)*1.55));if(next[i])next[i].visible=false}
 const counters=group();counters.position.set(0,2.4,-1);counters.scale.setScalar(1.6);const nums=[3,2,1].map(n=>digit(counters,n,0));counters.visible=false;
 box(tree,.65,1,.65,wood,0,.45,0);
 for(let i=0;i<5;i++)cone(tree,2.1-i*.34,1.7,green,0,1.2+i*.85,0,36);
 for(let i=0;i<58;i++){const y=rand(.9,4.8),r=(5.55-y)*.404+.28,angle=rand(0,Math.PI*2);ball(tree,rand(.105,.158),[red,gold,warm][i%3],Math.cos(angle)*r,y,Math.sin(angle)*r)}
 const ss=new T.Shape();for(let i=0;i<10;i++){const ang=Math.PI/2+i*Math.PI/5,r=i%2?.24:.55,x=Math.cos(ang)*r,y=Math.sin(ang)*r;i?ss.lineTo(x,y):ss.moveTo(x,y)}ss.closePath();
 const star=mesh(tree,new T.ExtrudeGeometry(ss,{depth:.15,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2}),warm,0,5.45,0);
 if(xmas)shine(tree,0,5.45,.25,2.45,0xffc349,.95);
 const gift=group(),lid=group(gift),letter=group(gift);gift.visible=false;gift.position.set(0,1.05,1.8);
 if(xmas){box(gift,1.9,1.25,1.7,red);box(gift,.25,1.27,1.72,gold);box(gift,1.92,1.27,.25,gold);lid.position.y=.73;box(lid,2.03,.24,1.83,red);box(lid,.27,.26,1.85,gold);box(lid,2.05,.26,.27,gold);for(const s of [-1,1]){const o=mesh(lid,new T.TorusGeometry(.25,.06,8,20),gold,s*.25,.2,0);o.rotation.z=s*.5}}
 box(letter,xmas?1.3:2.2,1.1,.08,mat(0xfff5db));for(let i=0;i<3;i++)box(letter,xmas?.85:1.6,.025,.02,gold,0,.2-i*.18,.05);letter.visible=false;
 const bursts=[];for(let i=0;i<6;i++){const obj=points(mobile?85:150,[0xffca66,0x8edbff,0xff91be,0xfff2ba,0x9fffd4,0xffdd99][i],.14,[[0,0],[0,0],[0,0]]);obj.p.material.blending=T.AdditiveBlending;obj.p.visible=false;obj.p.frustumCulled=false;const v=[];for(let j=0;j<obj.a.length/3;j++){const a=rand(0,Math.PI*2),u=rand(-1,1),r=Math.sqrt(1-u*u),speed=rand(2,4.7);v.push([Math.cos(a)*r*speed,u*speed,Math.sin(a)*r*speed])}bursts.push({...obj,v})}
 if(xmas){
   const path=[];
   for(let i=0;i<=160;i++){
     const f=i/160,a=tau*5*f,r=2.38-1.97*f,y=.83+4.2*f;
     const v=new T.Vector3(r*Math.cos(a),y,r*Math.sin(a));path.push(v);
     if(i%2===0){
       const light=ball(tree,.065,i%6?warm:gold,v.x,y,v.z);
       animate.push(t=>light.scale.setScalar(.02+ease((t-2-6*f)/.52)*(1+.24*Math.sin(4*t+i))));
     }
   }
   mesh(tree,new T.TubeGeometry(new T.CatmullRomCurve3(path),180,.018,4,false),gold);
   for(const sign of [-1,1]){
     const loop=mesh(lid,new T.TorusGeometry(.29,.064,8,32),gold,sign*.32,.31,0);
     loop.scale.set(1.24,.59,1);loop.rotation.z=sign*.5;
   }
   animate.push(t=>{star.scale.setScalar(.07+ease((t-7.4)/1.1)*(1+.09*Math.sin(t*4)));tree.rotation.y=.32*Math.sin(.55*t)});
 }else if(!special){
   for(let i=0;i<3;i++)ring(scene,3.22+i*.34,.022,gold,.02+i*.025).position.z=-2;
   animate.push(t=>{const q=t-Math.floor(t);counters.scale.setScalar(1.45+.32*ease(q));counters.rotation.y=.54*(1-ease(q*3));years.position.y=2.5+.12*Math.sin(t*1.9)});
 }
 let last=0,w=0,h=0;
 function render(t){
  const W=Math.max(1,canvas.clientWidth),H=Math.max(1,canvas.clientHeight);if(W!==w||H!==h){w=W;h=H;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const portrait=Math.max(1,(xmas?.56:.81)/cam.aspect),dt=Math.min(.065,Math.max(0,t-last));last=t;
  for(let i=0;i<flakes.a.length;i+=3){flakes.a[i]+=Math.sin(t+i)*dt*.13;flakes.a[i+1]-=dt*(winter?.9:effect==='sparkle'?-.48:.26);if(flakes.a[i+1]<0)flakes.a[i+1]=18;else if(flakes.a[i+1]>18)flakes.a[i+1]=0}flakes.geo.attributes.position.needsUpdate=true;
  const k=ease(t/6);let cx=lerp(6.5,0,k),cy=lerp(5.8,3,k),cz=lerp(15,xmas?9.95:10.4,k)*portrait,lookY=xmas?2.7:2.5,lookZ=-2;
  for(const fn of animate)fn(t);
  if(special){
    years.visible=false;tree.visible=false;counters.visible=false;
    const angle=.8*(1-ease(t/4))+.16*Math.sin(t*.87);
    const dist=(9.6+3.3*(1-ease(t/4))+.85*ease((t-6)/2))*Math.max(1,.68/cam.aspect);
    cx=Math.sin(angle)*dist;cz=Math.cos(angle)*dist-2;cy=4.4+2.3*(1-ease(t/4));lookY=2.05;
    lamp.intensity=24+18*ease((t-2)/3);lamp.position.x=2*Math.sin(t*.8);
    centerpiece.rotation.y=.12*Math.sin(t*.65);
  }else if(xmas){years.visible=false;counters.visible=false;star.rotation.y=.4*Math.sin(t*1.8);warm.emissiveIntensity=.65+ease((t-8)/3)*2.4;lamp.intensity=15+ease((t-8)/3)*30}
  else{years.visible=t<6||t>=9;counters.visible=t>=6&&t<9;nums.forEach((o,i)=>o.visible=i===Math.min(2,Math.floor(t-6)));const q=ease((t-9)/1.8);old.forEach((o,i)=>{if(next[i]){o.visible=q<.99;o.scale.setScalar(Math.max(.01,1-q));o.rotation.y=q*Math.PI;next[i].visible=q>.05;next[i].scale.setScalar(Math.max(.01,q));next[i].rotation.y=(1-q)*Math.PI}});const lift=ease((t-10)/1.3)*(1-ease((t-13.5)/1.5));cz+=2*lift;lookY+=1.3*lift;cx+=1.5*lift*Math.sin(t-10)}
  const start=12;gift.visible=xmas&&t>=start;letter.visible=t>=start+1.1;const rise=ease((t-start)/1.2),open=ease((t-start-1.1)/1.4);
  if(gift.visible){years.visible=false;tree.visible=xmas&&t<start+1.4;tree.scale.setScalar(1-.999*ease((t-start)/1.4));gift.scale.setScalar(.001+.999*rise);const m=ease((t-start)/.95);cx=lerp(cx,.64,m);cy=lerp(cy,2.2,m);cz=lerp(cz,7.8*portrait,m);lookY=lerp(lookY,1.65,m);lookZ=lerp(lookZ,1.8,m);gift.position.y=.25+rise*.95;gift.rotation.y=.35*Math.sin(t*1.1)*(1-open);{lid.position.set(-open*1.55,.73+open*1.29,-open*1.7);lid.rotation.z=open*.85;lid.scale.setScalar(1-.64*open);lid.visible=open<.985}letter.position.set(0,.2+open*1.65,.58);letter.scale.setScalar(Math.max(.01,open))}
  for(let i=0;i<bursts.length;i++){const o=bursts[i],at=special?(occasion==="thanks"?3.6:5.8)+i*.43:xmas?(i<3?13.6+i*.6:16+i*.3):(i===5?9.5:11+i*.66),age=t-at-(!xmas&&!special&&t>=at+3.4?3.4:0),active=age>=0&&age<2;o.p.visible=active;if(active){const center=special?[(i%2?1:-1)*(1.4+i*.16),3.5+i%3*.65,-3.5]:xmas?[0,2.8,1.8]:i===5?[2.3,2.4,-2]:[[-4,4,0,-3,3][i],6.3+(i%3)*.7,-6];for(let j=0;j<o.v.length;j++){const v=o.v[j];o.a[j*3]=center[0]+v[0]*age;o.a[j*3+1]=center[1]+v[1]*age-age*age*.65;o.a[j*3+2]=center[2]+v[2]*age}o.geo.attributes.position.needsUpdate=true;o.p.material.opacity=1-age/2;o.p.material.size=.65-.2*age}}
  if(!special&&!xmas&&t>=14){
     const f=ease((t-14)/4);
     cx-=f*1.22;cy-=.8*f;
     cz-=f*1.66;years.rotation.y=-f*.09;
     years.scale.setScalar(1+.065*f);
   }
   if(special&&t>6){const zoom=ease((t-6)/3);cz-=.88*zoom;cy-=.58*zoom}
  cam.position.set(cx,cy,cz);cam.lookAt(0,lookY,lookZ);renderer.render(scene,cam);
 }
 function dispose(){const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material)});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(tex=>tex.dispose());scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});renderer.dispose();renderer.forceContextLoss()}
 return {render,dispose};
}
function start(data,done){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){done();return ()=>{}}
 const xmas=data.occasion==='christmas',date=data.open?new Date(data.open):new Date(),year=Number.isFinite(date.getTime())?date.getFullYear()+(date.getMonth()>=6?1:0):new Date().getFullYear()+1;
 const layer=document.createElement('section');layer.setAttribute('aria-label','Introduction cinématographique');layer.style.cssText='position:fixed;inset:0;z-index:9999;background:#070b19;color:#fff;overflow:hidden;display:grid;place-items:center;font-family:system-ui,sans-serif';
 const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';canvas.setAttribute('aria-hidden','true');layer.append(canvas);
 const caption=document.createElement('div');caption.style.cssText='position:absolute;bottom:9%;left:5%;right:5%;text-align:center;font:600 clamp(18px,4.5vw,38px) Georgia,serif;letter-spacing:.04em;text-shadow:0 2px 18px #000;pointer-events:none';caption.textContent='Préparation de ta surprise…';layer.append(caption);
 layer.className='cinema';caption.className='cinema-caption';const controls=document.createElement('div');controls.className='cinema-controls';controls.style.cssText='position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;left:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap';layer.append(controls);
 function btn(label){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:10px 13px;border:1px solid #ffffff60;border-radius:30px;background:#111b30e8;color:white;cursor:pointer;font:500 13px system-ui';controls.append(b);return b}
 const mute=btn('Couper le son'),full=btn('Plein écran'),skip=btn('Passer');const volume=document.createElement('input');volume.type='range';volume.min='0';volume.max='100';volume.value='55';volume.setAttribute('aria-label','Volume de l’introduction');volume.style.cssText='width:78px;accent-color:#ffc66a';controls.prepend(volume);skip.className='cinema-skip';
 const bar=document.createElement('div');bar.style.cssText='position:absolute;bottom:0;left:0;height:3px;width:0;background:#ffd17e';layer.append(bar);document.body.append(layer);
 const snd=audio();let finished=false,raf=0,engine=null,muted=false,timeout;
 function close(run){if(finished)return;finished=true;clearTimeout(timeout);cancelAnimationFrame(raf);snd?.close();if(engine)try{engine.dispose()}catch{};if(document.fullscreenElement===layer)document.exitFullscreen().catch(()=>{});layer.remove();if(run)done()}
 mute.onclick=()=>{muted=!muted;snd?.mute(muted);if(!muted)snd?.resume();mute.textContent=muted?'Activer le son':'Couper le son';mute.setAttribute('aria-pressed',String(muted))};volume.oninput=()=>snd?.volume(Number(volume.value)/100);
 if(!snd){mute.disabled=true;volume.disabled=true;mute.textContent='Son indisponible'}
 full.onclick=()=>{if(document.fullscreenElement===layer)document.exitFullscreen().catch(()=>{});else layer.requestFullscreen?.().catch(()=>{})};if(!layer.requestFullscreen)full.hidden=true;
 skip.onclick=()=>close(true);skip.focus({preventScroll:true});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();close(true)});timeout=setTimeout(()=>close(true),9000);
 const story={
 birthday:['Un vœu à faire…','Souffle les bougies !','Joyeux anniversaire !'],
 thanks:['Une petite attention','Chaque geste compte','Merci du fond du cœur'],
 celebrate:['Un moment à célébrer','Une belle réussite','Félicitations !']
 }[data.occasion];
 const duration=story?9:18;
 const frameShade=document.createElement('div');
 frameShade.className='cinema-shade';layer.insertBefore(frameShade,caption);
 const credit=document.createElement('small');credit.className='cinema-name';
 credit.textContent=data.recipient?'Pour '+data.recipient:'';
 layer.insertBefore(credit,caption);
 const cues=story?({
 birthday:[[0,'start'],[2.45,'bell0'],[2.77,'bell1'],[3.09,'bell2'],[3.41,'bell3'],[3.73,'bell4'],[6.15,'burst'],[7.5,'final']],
 thanks:[[0,'start'],[1.4,'bell0'],[2.2,'bell2'],[3.1,'bell3'],[4.3,'magic'],[6.6,'final']],
 celebrate:[[0,'approach'],[2,'bell1'],[3.4,'magic'],[5.8,'burst'],[7,'final']]
 })[data.occasion]:xmas?[[0,'start'],[3,'bell0'],[4,'bell1'],[5,'approach'],[6,'bell2'],[7,'bell3'],[9,'magic'],[10,'bell4'],[12,'gift'],[14,'burst'],[16,'final']]:[[0,'start'],[3,'approach'],[6,'tick3'],[7,'tick2'],[8,'tick1'],[9,'magic'],[11,'burst'],[11.2,'fire0'],[11.8,'fire1'],[12.4,'fire2'],[13,'fire3'],[13.6,'fire4'],[14.4,'fire0'],[15,'fire1'],[15.7,'fire2'],[16.4,'fire3'],[16.8,'final']];
 preload().then(T=>{if(finished)return;try{engine=build(T,canvas,xmas,year,data.occasion,data.effect);clearTimeout(timeout);let startTime=performance.now(),idx=0;function frame(now){if(finished)return;const t=(now-startTime)/1000;if(t>=duration){close(true);return}try{while(idx<cues.length&&cues[idx][0]<=t){if(t-cues[idx][0]<1)snd?.cue(cues[idx][1]);idx++}engine.render(t);canvas.style.opacity=String(.1+.9*ease(t/.78));
 canvas.style.opacity=String(Number(canvas.style.opacity)*(1-ease((t-duration+.58)/.58)));
 const finalBeat=story?6:15;
 credit.style.opacity=String(ease((t-finalBeat)/.55));
 const previous=caption.textContent;
 caption.textContent=story?story[t<3?0:t<6?1:2]:xmas?(t<6?'La magie de Noël':t<12?'Une nuit merveilleuse':t<15?'Un cadeau pour toi':'Joyeux Noël !'):(t<6?'Les derniers instants de '+(year-1):t<9?String(3-Math.floor(t-6)):t<11?'Une nouvelle année approche':t<15?'Bonne année !':'Tous mes vœux de bonheur');if(previous!==caption.textContent)caption.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:410,easing:'ease-out'});
 bar.style.width=(t/duration*100)+'%';raf=requestAnimationFrame(frame)}catch{close(true)}}raf=requestAnimationFrame(frame)}catch{close(true)}}).catch(()=>close(true));
 return ()=>close(false);
}
window.EclatFestive={preload,start};
})();

