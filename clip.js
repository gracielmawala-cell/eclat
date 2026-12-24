'use strict';
// Mono 24 kHz, IMA ADPCM, low nibble first. Each clip starts at predictor/index 0.
window.VortexClip=(()=>{
 const rate=24000, limit=60*rate;
 const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
 const adjust=[-1,-1,-1,-1,2,4,6,8];
 function codec(){
   let index=0,last=0;
   function decode(n){
     const step=steps[index],d=(step>>3)+(n&4?step:0)+(n&2?step>>1:0)+(n&1?step>>2:0);
     last=Math.max(-32768,Math.min(32767,last+(n&8?-d:d)));
     index=Math.max(0,Math.min(88,index+adjust[n&7]));
     return last;
   }
   function encode(x){
     const delta=x-last,step=steps[index];
     const n=(delta<0?8:0)|Math.min(7,Math.floor(Math.abs(delta)*4/step));
     decode(n);return n;
   }
   return {encode,decode};
 }
 async function cut(file,range){
   let buffer;
   try{
     const ctx=new OfflineAudioContext(1,1,rate);
     buffer=await ctx.decodeAudioData(await file.arrayBuffer());
   }catch{throw Error('Audio illisible. Essaie un fichier MP3 ou WAV.')}
   const first=Math.round((range?.start||0)*rate);
   const end=Math.min(buffer.length,first+limit,Math.round((range?.end??60)*rate));
   const n=Math.floor((end-first)/2)*2;
   if(n<rate/2)throw Error('Sélectionne au moins une demi-seconde de musique.');
   const left=buffer.getChannelData(0),right=buffer.numberOfChannels>1?buffer.getChannelData(1):left;
   let peak=0,monoPeak=0;
   for(let i=first;i<first+n;i++){
     peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
     monoPeak=Math.max(monoPeak,Math.abs((left[i]+right[i])/2));
   }
   if(peak<0.0001)throw Error('Ce passage est silencieux. Choisis un autre extrait.');
   const bytes=new Uint8Array(n/2),{encode}=codec();
   for(let i=0;i<n;i++){
     const j=first+i;
     const sample=monoPeak<peak*.05?left[j]:(left[j]+right[j])/2;
     const fade=Math.min(1,i/120,(n-1-i)/120);
     bytes[i>>1]|=encode(Math.round(sample*fade*32767))<<((i&1)*4);
   }
   return bytes;
 }
 function wav(bytes){
   if(bytes.length<rate/4||bytes.length>limit/2)throw Error('Extrait invalide');
   const size=bytes.length*4,view=new DataView(new ArrayBuffer(44+size));
   const tag=(at,s)=>[...s].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
   const u32=(at,x)=>view.setUint32(at,x,true),u16=(at,x)=>view.setUint16(at,x,true);
   tag(0,'RIFF');u32(4,size+36);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
   u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);tag(36,'data');u32(40,size);
   const {decode}=codec();
   for(let i=0;i<bytes.length;i++){
     view.setInt16(44+4*i,decode(bytes[i]&15),true);
     view.setInt16(46+4*i,decode(bytes[i]>>4),true);
   }
   return new Blob([view.buffer],{type:'audio/wav'});
 }
 return {cut,wav};
})();
