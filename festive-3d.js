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
/* Glyph outlines derived from Montserrat Bold.
Copyright 2024 The Montserrat.Git Project Authors (https://github.com/JulietaUla/Montserrat.git)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.*/
const outlines={"0":[679,[[[339,-12],[297,-9],[258,-1],[220,12],[185,30],[153,54],[124,82],[99,116],[78,154],[61,197],[49,244],[41,295],[39,350],[41,405],[49,456],[61,503],[78,546],[99,584],[124,617],[153,646],[185,670],[220,688],[258,702],[297,709],[339,712],[381,709],[421,701],[459,688],[494,670],[526,646],[554,618],[579,584],[600,546],[617,503],[629,456],[637,405],[639,350],[637,295],[629,244],[617,197],[600,154],[579,116],[554,83],[525,54],[494,30],[459,12],[421,-2],[381,-9],[339,-12]],[[339,125],[359,126],[377,131],[395,138],[410,148],[425,161],[438,178],[449,198],[458,221],[466,248],[472,278],[475,312],[476,350],[475,388],[472,422],[466,452],[458,479],[449,502],[438,522],[425,539],[410,552],[394,562],[377,569],[359,574],[339,575],[320,574],[301,569],[284,562],[268,552],[254,539],[241,522],[230,502],[220,479],[213,452],[207,422],[204,388],[203,350],[204,312],[207,278],[213,248],[220,221],[230,198],[241,178],[254,161],[268,148],[284,138],[301,131],[320,126],[339,125]]]],"1":[392,[[[147,0],[147,640],[217,570],[7,570],[7,700],[309,700],[309,0]]]],"2":[590,[[[33,0],[33,105],[303,360],[318,374],[331,388],[341,400],[350,412],[357,423],[363,434],[367,444],[370,454],[373,463],[374,472],[376,481],[376,489],[374,509],[369,526],[360,541],[348,554],[332,564],[312,570],[290,575],[264,576],[242,575],[222,572],[202,566],[182,559],[164,549],[148,537],[133,523],[119,506],[1,582],[23,610],[49,636],[79,658],[113,677],[150,692],[190,703],[233,710],[279,712],[317,710],[352,706],[385,698],[416,686],[443,672],[468,656],[489,637],[506,615],[520,591],[531,564],[537,536],[539,505],[538,488],[537,471],[534,454],[530,438],[525,421],[518,403],[508,385],[496,367],[482,348],[465,328],[445,306],[422,284],[198,73],[167,132],[562,132],[562,0]]]],"3":[592,[[[266,-12],[230,-11],[193,-7],[157,-1],[121,8],[86,19],[54,31],[25,46],[-1,63],[62,187],[83,173],[105,161],[129,150],[155,141],[182,134],[208,128],[235,125],[262,124],[291,126],[316,130],[339,138],[358,148],[373,161],[384,176],[391,194],[393,214],[391,233],[385,250],[376,264],[362,277],[344,287],[322,294],[294,299],[262,300],[188,300],[188,407],[383,628],[401,570],[34,570],[34,700],[524,700],[524,595],[330,374],[248,421],[295,421],[356,417],[408,406],[453,388],[490,363],[519,332],[540,297],[552,257],[556,214],[554,185],[548,157],[539,130],[525,104],[507,79],[486,57],[460,37],[430,20],[396,6],[357,-4],[314,-10],[266,-12]]]],"4":[689,[[[31,147],[31,256],[361,700],[531,700],[208,256],[129,279],[680,279],[680,147]],[[408,0],[408,147],[413,279],[413,410],[566,410],[566,0]]]],"5":[595,[[[277,-12],[241,-11],[204,-7],[168,-1],[132,8],[98,19],[66,31],[37,46],[10,63],[74,187],[95,173],[117,161],[141,150],[166,141],[193,134],[219,128],[246,125],[273,124],[302,126],[328,130],[350,138],[369,148],[384,161],[395,177],[402,195],[404,215],[403,228],[400,240],[396,252],[390,263],[382,273],[371,282],[357,289],[340,295],[321,300],[298,303],[271,305],[241,306],[62,306],[98,700],[525,700],[525,570],[156,570],[240,644],[215,363],[131,437],[279,437],[328,435],[373,430],[412,421],[446,408],[476,393],[501,375],[522,354],[539,331],[552,306],[561,279],[566,250],[568,220],[566,190],[560,160],[551,132],[537,106],[519,81],[498,58],[472,38],[442,20],[407,6],[368,-4],[325,-10],[277,-12]]]],"6":[637,[[[352,-12],[306,-10],[262,-2],[222,10],[186,28],[153,50],[123,77],[98,109],[77,145],[60,186],[48,231],[41,281],[39,335],[42,393],[50,447],[65,496],[84,540],[109,580],[139,614],[172,644],[210,668],[252,687],[297,701],[345,709],[396,712],[424,711],[451,709],[477,705],[503,700],[528,693],[550,685],[572,675],[591,664],[531,545],[516,554],[501,562],[485,568],[469,572],[452,576],[435,578],[418,580],[400,580],[357,577],[318,566],[285,549],[256,525],[233,494],[216,457],[206,413],[203,362],[203,353],[203,343],[203,333],[204,322],[204,311],[205,300],[207,289],[209,278],[164,320],[174,339],[186,356],[199,371],[213,386],[229,398],[246,409],[264,418],[284,426],[306,432],[328,436],[352,438],[376,439],[409,437],[440,432],[470,424],[498,412],[524,397],[547,380],[567,359],[584,336],[598,310],[609,283],[615,253],[617,221],[615,187],[608,155],[597,125],[582,98],[563,73],[540,51],[515,32],[486,16],[456,4],[423,-5],[388,-10],[352,-12]],[[343,109],[360,110],[375,112],[390,116],[404,122],[416,129],[427,137],[437,147],[445,158],[452,170],[456,184],[459,198],[460,213],[458,236],[452,256],[442,274],[428,290],[410,302],[390,311],[367,316],[341,318],[324,317],[307,315],[292,310],[278,304],[265,297],[254,288],[244,279],[236,268],[229,256],[224,242],[221,228],[220,213],[221,198],[224,185],[228,172],[235,160],[243,149],[253,139],[264,130],[277,122],[291,116],[307,112],[324,110],[343,109]]]],"7":[620,[[[151,0],[433,638],[475,568],[98,568],[170,644],[170,454],[26,454],[26,700],[587,700],[587,595],[327,0]]]],"8":[660,[[[329,-12],[286,-10],[246,-5],[209,3],[175,14],[144,29],[116,46],[92,67],[72,90],[56,115],[44,142],[37,172],[35,203],[37,234],[44,263],[56,290],[72,314],[92,335],[116,354],[143,369],[174,382],[208,392],[246,400],[286,404],[329,406],[373,405],[413,400],[451,393],[486,382],[517,369],[545,353],[568,335],[588,314],[604,290],[616,263],[623,234],[625,203],[623,172],[616,142],[604,115],[588,90],[568,67],[544,47],[516,29],[484,14],[450,3],[412,-6],[372,-10],[329,-12]],[[329,107],[358,109],[384,114],[406,122],[426,134],[441,149],[452,166],[459,186],[461,208],[459,230],[452,250],[441,267],[426,282],[406,293],[384,302],[358,306],[329,308],[301,306],[275,301],[253,293],[234,282],[219,267],[208,250],[201,230],[199,208],[201,186],[208,166],[219,149],[234,134],[253,122],[275,114],[301,109],[329,107]],[[329,419],[353,420],[375,425],[393,432],[410,442],[423,455],[432,469],[437,486],[439,505],[437,525],[431,542],[422,557],[408,570],[392,580],[373,587],[352,592],[329,593],[306,592],[286,587],[267,580],[251,570],[238,557],[228,542],[223,525],[221,505],[223,486],[228,469],[237,455],[250,442],[266,432],[284,425],[305,420],[329,419]],[[329,324],[290,325],[253,330],[219,336],[188,346],[159,358],[134,373],[112,391],[94,410],[79,432],[68,457],[62,484],[60,512],[62,542],[68,570],[79,595],[94,618],[113,639],[135,658],[160,674],[189,688],[221,698],[254,706],[291,710],[329,712],[368,710],[405,706],[439,698],[470,688],[499,674],[524,658],[547,640],[566,618],[581,595],[592,570],[598,542],[600,512],[598,484],[592,457],[581,433],[566,410],[548,390],[526,373],[501,358],[472,346],[440,336],[406,330],[369,325],[329,324]]]],"9":[637,[[[241,-12],[214,-11],[187,-9],[161,-5],[135,0],[110,7],[88,15],[66,25],[47,36],[107,155],[122,146],[137,138],[153,132],[169,128],[186,124],[203,122],[220,120],[238,120],[281,123],[319,134],[352,151],[382,175],[405,206],[422,243],[432,287],[435,338],[435,347],[435,357],[434,367],[434,378],[433,389],[432,400],[431,411],[429,422],[473,380],[464,361],[452,344],[440,329],[425,314],[409,302],[392,291],[373,282],[353,274],[332,268],[310,264],[286,262],[261,261],[228,263],[197,268],[168,276],[140,288],[114,303],[91,320],[70,341],[52,364],[38,390],[28,417],[22,447],[20,479],[22,514],[29,546],[40,576],[56,603],[75,628],[97,649],[123,668],[152,684],[183,696],[215,705],[249,710],[285,712],[332,710],[375,702],[415,690],[452,672],[485,650],[514,623],[539,591],[560,556],[577,515],[588,470],[596,420],[598,365],[595,307],[587,253],[572,204],[552,160],[527,120],[498,86],[465,56],[427,32],[385,13],[340,-1],[292,-9],[241,-12]],[[297,382],[314,383],[330,385],[345,390],[360,396],[373,403],[384,412],[394,422],[402,433],[409,445],[413,458],[416,472],[417,487],[416,502],[413,515],[409,528],[402,540],[394,551],[385,561],[374,570],[361,578],[347,584],[331,588],[314,590],[295,591],[278,590],[262,588],[248,584],[234,578],[222,571],[211,563],[201,554],[193,542],[186,530],[182,517],[179,502],[178,487],[180,464],[186,444],[196,426],[210,410],[228,398],[248,389],[271,384],[297,382]]]],"N":[808,[[[83,0],[83,700],[217,700],[630,196],[565,196],[565,700],[725,700],[725,0],[592,0],[178,504],[243,504],[243,0]]]],"O":[844,[[[423,-12],[382,-10],[343,-5],[306,3],[270,15],[236,30],[204,48],[174,68],[148,91],[123,117],[102,144],[83,174],[68,206],[55,240],[46,275],[41,312],[39,350],[41,388],[46,425],[55,460],[68,494],[84,526],[102,556],[124,583],[148,609],[175,632],[204,652],[236,670],[270,685],[306,697],[343,705],[382,710],[422,712],[463,710],[502,705],[539,697],[574,685],[608,670],[639,652],[669,632],[696,609],[720,583],[742,556],[760,526],[776,494],[789,461],[798,426],[803,389],[805,350],[803,312],[798,275],[789,239],[776,206],[760,174],[741,144],[720,116],[696,90],[669,67],[640,47],[608,30],[574,15],[539,3],[502,-5],[463,-10],[423,-12]],[[422,126],[445,127],[467,130],[488,135],[508,142],[527,151],[546,162],[562,174],[578,188],[592,204],[605,221],[615,239],[624,259],[631,280],[637,302],[640,326],[641,350],[640,374],[637,398],[632,420],[624,441],[615,461],[605,479],[592,496],[578,512],[563,526],[546,538],[528,549],[509,558],[489,565],[467,570],[445,573],[422,574],[399,573],[377,570],[356,565],[336,558],[317,549],[298,538],[282,526],[266,512],[252,496],[239,479],[229,461],[220,441],[213,420],[207,398],[204,374],[203,350],[204,326],[207,303],[212,281],[220,260],[229,240],[239,221],[252,204],[266,188],[281,174],[298,162],[316,151],[335,142],[355,135],[377,130],[399,127],[422,126]]]],"\u00cb":[671,[[[83,0],[83,700],[612,700],[612,570],[244,570],[244,130],[625,130],[625,0]],[[232,292],[232,418],[569,418],[569,292]],[[448,762],[434,763],[421,767],[410,773],[399,781],[390,791],[384,803],[380,816],[379,831],[380,846],[384,859],[390,871],[399,881],[410,889],[421,895],[434,899],[448,900],[462,899],[475,895],[487,889],[498,881],[507,871],[513,859],[517,846],[518,831],[517,816],[513,803],[506,791],[498,781],[487,773],[475,767],[462,763],[448,762]],[[246,762],[232,763],[219,767],[207,773],[196,781],[187,791],[181,803],[177,816],[176,831],[177,846],[181,859],[188,871],[196,881],[207,889],[219,895],[232,899],[246,900],[260,899],[273,895],[284,889],[295,881],[304,871],[310,859],[314,846],[315,831],[314,816],[310,803],[304,791],[295,781],[284,773],[273,767],[260,763],[246,762]]]],"L":[604,[[[83,0],[83,700],[245,700],[245,132],[596,132],[596,0]]]],"M":[955,[[[83,0],[83,700],[217,700],[515,206],[444,206],[737,700],[870,700],[872,0],[720,0],[719,467],[747,467],[513,74],[440,74],[201,467],[235,467],[235,0]]]],"E":[671,[[[83,0],[83,700],[612,700],[612,570],[244,570],[244,130],[625,130],[625,0]],[[232,292],[232,418],[569,418],[569,292]]]],"R":[735,[[[83,0],[83,700],[382,700],[451,696],[512,683],[564,662],[609,632],[644,595],[670,552],[685,502],[690,446],[688,408],[681,373],[669,341],[653,312],[633,285],[608,262],[580,242],[548,225],[512,212],[474,202],[431,197],[386,195],[173,195],[245,266],[245,0]],[[528,0],[353,254],[526,254],[703,0]],[[245,248],[173,324],[377,324],[412,326],[442,332],[468,342],[489,356],[505,374],[517,395],[524,419],[526,446],[524,473],[517,498],[505,518],[489,536],[468,550],[442,560],[412,566],[377,568],[173,568],[245,645]]]],"C":[724,[[[418,-12],[378,-10],[340,-5],[303,3],[268,14],[234,29],[203,46],[174,67],[147,90],[123,116],[102,143],[83,173],[68,205],[55,239],[46,274],[41,311],[39,350],[41,389],[46,426],[55,461],[68,495],[83,527],[102,557],[123,584],[148,610],[175,633],[204,653],[235,671],[268,686],[303,697],[340,706],[379,710],[419,712],[463,710],[506,704],[546,694],[584,680],[619,663],[651,642],[681,617],[707,588],[603,492],[584,511],[565,528],[544,542],[523,554],[500,563],[477,569],[452,573],[427,574],[403,573],[380,570],[358,565],[337,558],[317,549],[299,538],[282,526],[266,512],[252,496],[239,479],[229,461],[220,441],[213,420],[207,398],[204,374],[203,350],[204,326],[207,302],[212,280],[220,259],[229,239],[240,221],[252,204],[266,188],[282,174],[299,162],[317,151],[337,142],[358,135],[380,130],[403,127],[427,126],[452,127],[477,131],[500,138],[523,146],[544,158],[565,172],[584,189],[603,209],[707,113],[681,84],[651,59],[619,38],[584,20],[546,6],[506,-4],[463,-10],[418,-12]]]],"I":[328,[[[83,0],[83,700],[245,700],[245,0]]]],"B":[765,[[[83,0],[83,700],[425,700],[487,697],[541,688],[586,672],[624,650],[653,623],[674,592],[686,557],[690,518],[688,491],[683,467],[675,444],[663,422],[648,403],[631,386],[611,372],[589,360],[565,350],[538,344],[511,339],[481,338],[500,379],[532,378],[562,374],[591,367],[617,358],[641,346],[662,331],[681,314],[696,294],[709,272],[718,247],[723,220],[725,191],[721,148],[707,111],[685,78],[654,50],[614,28],[566,12],[510,3],[445,0]],[[244,122],[433,122],[463,123],[488,127],[510,134],[528,142],[542,154],[553,169],[559,187],[561,208],[559,229],[553,246],[543,261],[528,274],[510,283],[488,290],[463,294],[433,295],[232,295],[232,413],[405,413],[433,414],[457,418],[478,425],[496,434],[510,445],[519,460],[525,476],[527,496],[525,515],[519,532],[509,546],[496,558],[478,567],[457,573],[433,577],[405,578],[244,578]]]],"A":[766,[[[-9,0],[303,700],[463,700],[776,0],[606,0],[350,618],[414,618],[157,0]],[[147,150],[190,273],[550,273],[594,150]]]],"V":[746,[[[293,0],[-9,700],[166,700],[430,80],[327,80],[595,700],[756,700],[453,0]]]],"F":[639,[[[83,0],[83,700],[612,700],[612,570],[245,570],[245,0]],[[233,255],[233,385],[569,385],[569,255]]]],"\u00ca":[671,[[[83,0],[83,700],[612,700],[612,570],[244,570],[244,130],[625,130],[625,0]],[[232,292],[232,418],[569,418],[569,292]],[[146,757],[278,901],[416,901],[548,757],[434,757],[296,877],[398,877],[260,757]]]],"T":[618,[[[228,0],[228,568],[4,568],[4,700],[614,700],[614,568],[390,568],[390,0]]]]};
// Project extruded glyphs with a moving perspective camera. No external download.
function premiere(canvas,data,year) {
 const c=canvas.getContext('2d'), gold=data.effect==='midnight', ny=data.occasion==='newyear';
 const words={christmas:'NOËL',birthday:'FÊTE',thanks:'MERCI',celebrate:'BRAVO'};
 const greeting={christmas:'Joyeux Noël !',birthday:'Joyeux anniversaire !',thanks:'Merci du fond du cœur',celebrate:'Félicitations !',newyear:'Bonne année !'}[data.occasion];
 const stars=Array.from({length:230},()=>[Math.random(),Math.random(),rand(.4,1.7),rand(0,7)]);
 const sparks=Array.from({length:108},(_,i)=>[i*2.4,rand(.42,1),rand(.7,1.55)]);
 const flashes=[[.17,.31,'#ff71af'],[.83,.25,'#ffcd60'],[.52,.16,'#b18cff'],[.2,.65,'#81eaff'],[.78,.63,'#ffc482'],[.37,.27,'#ff819e'],[.72,.33,'#ffe9a6']];
 const beat=gold?5:4.3;
 const cues=[[0,'start'],[beat,'burst'],[beat+2.9,'final'],...flashes.map((_,i)=>[beat+i*.55,'fire'+i%5])];
 if(gold)for(let i=0;i<10;i++)cues.push([i*.5,'tick']);
 else cues.push([2.7,'approach']);
 cues.sort((a,b)=>a[0]-b[0]);
 function gradient(y,h,colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function title(str,x,y,w,h,angle,depth,neon){
  const letters=[...str].map(ch=>outlines[ch]),total=letters.reduce((s,a)=>s+a[0]+24,0);
  let offset=-total/2;
  const sin=Math.sin(angle),cos=Math.cos(angle),f=w*1.35;
  const paths=letters.map(([advance,loops])=>{
   const contours=loops.map(loop=>loop.map(([u,v])=>[(offset+u)*w/total,(350-v)*h/700]));
   offset+=advance+24;return contours;
  });
  const face=gradient(y-h*.55,h*1.1,neon?['#fffbd0','#fff','#fff','#ffda60']:['#fff2a8','#ffa540','#d24515','#ff9230','#922007']);
  for(let step=12;step>=0;step--){
   const z=depth*step/12;c.beginPath();
   for(const contours of paths)for(const loop of contours){
    let first=true;
    for(const [u,v] of loop){
     const scale=f/(f+z*cos-u*sin),px=x+(u*cos+z*sin)*scale,py=y+v*scale;
     if(first)c.moveTo(px,py);else c.lineTo(px,py);first=false;
    }c.closePath();
   }
   c.fillStyle=step?(step===1?'#ffcb54':gradient(y-h,h*2,['#9c4918','#411221','#170d19','#982e07'])):face;
   if(!step&&neon){c.shadowColor='#ffbf00';c.shadowBlur=h*.1;c.fill()}
   c.fill();c.shadowBlur=0;
   if(!step){c.strokeStyle='#fff6b0';c.lineWidth=Math.max(.6,h*.007);c.stroke()}
  }
 }
 function render(t){
  const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(1.6,devicePixelRatio||1,1350/Math.max(W,H));
  if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
  c.setTransform(d,0,0,d,0,0);
  const s=Math.min(W,H),night=gold?1:ease((t-2.6)/1.7),u=t-beat;
  c.fillStyle=gradient(0,H,['#675080','#efa683','#ffde94','#846887']);c.fillRect(0,0,W,H);
  glow(.19*W,H*.49,s*.6,'#fff9cd');
  c.globalAlpha=night;c.fillStyle=gradient(0,H,['#030410','#0c0b27','#331449','#0a081a']);c.fillRect(0,0,W,H);
  c.globalAlpha=1;
  for(const [x,y,r,p] of stars){
   c.globalAlpha=.5+.45*Math.sin(t*2+p);c.fillStyle=p>4?'#ffdf83':'white';
   c.fillRect(W*x,H*((y+t*r*.007)%1),r,r);
  }
  c.globalAlpha=1;
  c.globalCompositeOperation='lighter';
  flashes.forEach(([x,y,color],i)=>{
   const a=u-i*.55;if(a<-.44||a>1.7)return;
   const X=W*x,Y=H*y;
   if(a<0){glow(X,Y-a*H*1.9,8,'#ffd892');return}
   glow(X,Y,s*.34,color+'66');
   c.strokeStyle=color;c.lineWidth=1.95;c.lineCap='round';
   for(const [theta,r,life] of sparks){
    if(a>life)continue;
    const at=b=>s*.33*r*(1-Math.exp(-3.6*b)),dx=Math.cos(theta),dy=Math.sin(theta),b=Math.max(0,a-.175);
    c.globalAlpha=1-(a/life)**2;c.beginPath();c.moveTo(X+dx*at(b),Y+dy*at(b)+s*.11*b*b);c.lineTo(X+dx*at(a),Y+dy*at(a)+s*.11*a*a);c.stroke();
   }c.globalAlpha=1;
  });c.globalCompositeOperation='source-over';
  if(gold&&u<0){
   const p=t*2%1,h=s*(.51+.15*ease(p));
   glow(W/2,H/2,s*.7,'#fff4cb60');
   c.save();c.translate(W/2,H/2);c.rotate(t*.42);
   for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle='#fff3d510';c.beginPath();c.moveTo(0,0);c.lineTo(s*.8,-s*.035);c.lineTo(s*.8,s*.035);c.fill()}c.restore();
   title(String(10-Math.floor(t*2)),W/2,H/2,h*(t<.5?1.65:.84),h,(1-ease(p))*.4,h*.1,true);
  }else if(gold&&ny){
   const h=Math.min(W*.32,H*.205)*(1+.21*(1-ease(u/.65)));
   for(const i of [0,1])title(String(year).slice(i*2,i*2+2),W/2,H*.49+(i-.5)*h*1.09,h*1.94,h,.09*Math.sin(u),h*.12,true);
  }else{
   const pan=gold?1:ease(t/2.45),flip=ny?ease((u+.6)/1.2):0;
   const str=ny?String(u<0?year-1:year):words[data.occasion];
   const w=Math.min(W*.89,H*1.53)*(1+.55*(1-pan)-.06*ease(u/4)),h=w*(str.length>4?.199:.247);
   const x=W*(.5-.21*(1-pan)),y=H*.5,base=y+h*.55;
   const ang=.86*(1-pan)-.12*Math.sin(t*.83)+(flip<.5?flip:flip-1)*2.8;
   if(!gold){
    c.fillStyle=gradient(base,H-base,['#ecd3b86b','#22172f','#080719']);c.fillRect(0,base,W,H-base);
    c.strokeStyle='#fff4df42';c.lineWidth=.7;c.beginPath();
    for(let j=-8;j<=8;j++){c.moveTo(W*.5+j*s*.09,base);c.lineTo(W*.5+j*s*.42,H)}
    for(let j=1;j<=8;j++){const Y=base+(H-base)*(j/8)**2;c.moveTo(0,Y);c.lineTo(W,Y)}c.stroke();
    c.save();c.translate(0,base*2);c.scale(1,-1);c.globalAlpha=.29;title(str,x,y,w,h,ang,h*.25,false);c.restore();
   }
   title(str,x,y,w,h,ang,h*.25,gold||u>=0);
   if(ny){
    c.textAlign='center';c.fillStyle='white';c.font='bold '+Math.round(s*.053)+'px system-ui';c.shadowBlur=9;c.shadowColor='#481021';
    c.fillText(u<0?'A U   R E V O I R':'B I E N V E N U E',W/2,y-h*.77);c.shadowBlur=0;
   }
  }
  if(Math.abs(u)<.32){c.globalAlpha=.72*(1-Math.abs(u)/.32);c.fillStyle='#fff8d1';c.fillRect(0,0,W,H);c.globalAlpha=1}
 }
 return {render,cues,duration:beat+5,caption:t=>t>=beat?greeting:gold?'Le compte à rebours':ny?'Les derniers instants de '+(year-1):'Une surprise pour toi',dispose(){}};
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
 const custom=['monument','midnight'].includes(data.effect);
 const movie=custom?premiere(canvas,data,year):null;
 const duration=movie?movie.duration:story?9:18;
 const frameShade=document.createElement('div');
 frameShade.className='cinema-shade';layer.insertBefore(frameShade,caption);
 const credit=document.createElement('small');credit.className='cinema-name';
 credit.textContent=data.recipient?'Pour '+data.recipient:'';
 layer.insertBefore(credit,caption);
 const cues=movie?movie.cues:story?({
 birthday:[[0,'start'],[2.45,'bell0'],[2.77,'bell1'],[3.09,'bell2'],[3.41,'bell3'],[3.73,'bell4'],[6.15,'burst'],[7.5,'final']],
 thanks:[[0,'start'],[1.4,'bell0'],[2.2,'bell2'],[3.1,'bell3'],[4.3,'magic'],[6.6,'final']],
 celebrate:[[0,'approach'],[2,'bell1'],[3.4,'magic'],[5.8,'burst'],[7,'final']]
 })[data.occasion]:xmas?[[0,'start'],[3,'bell0'],[4,'bell1'],[5,'approach'],[6,'bell2'],[7,'bell3'],[9,'magic'],[10,'bell4'],[12,'gift'],[14,'burst'],[16,'final']]:[[0,'start'],[3,'approach'],[6,'tick3'],[7,'tick2'],[8,'tick1'],[9,'magic'],[11,'burst'],[11.2,'fire0'],[11.8,'fire1'],[12.4,'fire2'],[13,'fire3'],[13.6,'fire4'],[14.4,'fire0'],[15,'fire1'],[15.7,'fire2'],[16.4,'fire3'],[16.8,'final']];
 (movie?Promise.resolve():preload()).then(T=>{if(finished)return;try{engine=movie||build(T,canvas,xmas,year,data.occasion,data.effect);clearTimeout(timeout);let startTime=performance.now(),idx=0;function frame(now){if(finished)return;const t=(now-startTime)/1000;if(t>=duration){close(true);return}try{while(idx<cues.length&&cues[idx][0]<=t){if(t-cues[idx][0]<1)snd?.cue(cues[idx][1]);idx++}engine.render(t);canvas.style.opacity=String(.1+.9*ease(t/.78));
 canvas.style.opacity=String(Number(canvas.style.opacity)*(1-ease((t-duration+.58)/.58)));
 const finalBeat=movie?duration-4:story?6:15;
 credit.style.opacity=String(ease((t-finalBeat)/.55));
 const previous=caption.textContent;
 caption.textContent=movie?movie.caption(t):story?story[t<3?0:t<6?1:2]:xmas?(t<6?'La magie de Noël':t<12?'Une nuit merveilleuse':t<15?'Un cadeau pour toi':'Joyeux Noël !'):(t<6?'Les derniers instants de '+(year-1):t<9?String(3-Math.floor(t-6)):t<11?'Une nouvelle année approche':t<15?'Bonne année !':'Tous mes vœux de bonheur');if(previous!==caption.textContent)caption.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:410,easing:'ease-out'});
 bar.style.width=(t/duration*100)+'%';raf=requestAnimationFrame(frame)}catch{close(true)}}raf=requestAnimationFrame(frame)}catch{close(true)}}).catch(()=>close(true));
 return ()=>close(false);
}
window.EclatFestive={preload,start};
})();

