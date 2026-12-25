'use strict';
/* Compact, portable card links. No server, external service or browser-specific compression API.
   Binary format: two-byte metadata length, UTF-8 JSON metadata, optional raw JPEG.
   Default choices are omitted. The JPEG is encoded in base64 only once. */
(() => {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const occasions = ['christmas','newyear','birthday','thanks','celebrate'];
  const themes = ['rubis','forest','night','rose','cream','frost','kin','lune','jardin'];
  const effects = ['all','snow','crystal','sparkle','none','monument','midnight'];
  const music = ['jingle-bells','none','custom','we-wish','deck-halls','o-tannenbaum','joy-to-world','sugar-plum','silent-night','first-noel','fete-kinshasa','lelo','mulunge','auditorat','grand-monde','eloko','yo-pe','loi','yolele','bilolo','likolo','nde-na-tingamo','papa-sec','noel-kin','etoile-noel','minuit-fleuve','bougies','noel-soukous','wish-choir','melodie-fete'];
  function encode64(bytes) {
    let s = '';
    for (let i=0; i<bytes.length; i+=8192) s += String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode64(s) {
    if (typeof s!=='string' || !s.length || s.length>20000 || !/^[A-Za-z0-9_-]+$/.test(s)) throw Error('Code invalide');
    return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
  }
  function choice(values, value) { const n=values.indexOf(value); if(n<0) throw Error('Choix invalide'); return n; }
  function selected(values, index=0) {
    if (!Number.isInteger(index) || index<0 || index>=values.length) throw Error('Choix invalide');
    return values[index];
  }
  function pack(card) {
    const opts={};
    for (const [key,values,value] of [['o',occasions,card.occasion],['t',themes,card.theme],['e',effects,card.effect],['m',music,card.music]]) {
      const n=choice(values,value); if(n) opts[key]=n;
    }
    if (card.open) opts.d=Date.parse(card.open);
    if (card.customMusic) opts.a=[card.customMusic.title,card.customMusic.url];
    if (card.musicTrim) opts.r=[card.musicTrim.start,card.musicTrim.end];
    if(themes.includes(card.color)) opts.c=card.color;
    if(card.hasClip) opts.b=1;
    if (card.hasVoice) opts.v=1;
    const meta=encoder.encode(JSON.stringify(Object.keys(opts).length?[card.sender,card.recipient,card.message,opts]:[card.sender,card.recipient,card.message]));
    const photo=card.photo?decode64(card.photo.replace(/^data:image\/jpeg;base64,/,'').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')):new Uint8Array(0);
    if(meta.length>6144 || photo.length>3375) throw Error('Carte trop volumineuse');
    const bytes=new Uint8Array(2+meta.length+photo.length);
    bytes[0]=meta.length>>8; bytes[1]=meta.length&255;
    bytes.set(meta,2); bytes.set(photo,2+meta.length);
    return bytes;
  }
  function unpack(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length<5 || bytes.length>9521) throw Error('Carte invalide');
    const n=(bytes[0]<<8)|bytes[1];
    if(n<3 || n>6144 || n+2>bytes.length || bytes.length-n-2>3375) throw Error('Longueur invalide');
    const fields=JSON.parse(decoder.decode(bytes.subarray(2,2+n)));
    if(!Array.isArray(fields)||fields.length<3||fields.length>4||fields.slice(0,3).some(v=>typeof v!=='string')) throw Error('Champs invalides');
    const [sender,recipient,message,opts={}]=fields;
    if(!opts||typeof opts!=='object'||Array.isArray(opts)) throw Error('Options invalides');
    const photo=bytes.subarray(2+n);
    if(photo.length && (photo.length<4 || photo[0]!==255 || photo[1]!==216 || photo[photo.length-2]!==255 || photo[photo.length-1]!==217)) throw Error('Photo incomplète');
    const date=typeof opts.d==='number'&&Number.isFinite(opts.d)&&Number.isFinite(new Date(opts.d).getTime())?new Date(opts.d).toISOString():null;
    const customMusic=Array.isArray(opts.a)&&opts.a.length===2?{title:opts.a[0],url:opts.a[1]}:null;
    const musicTrim=Array.isArray(opts.r)&&opts.r.length===2?{start:opts.r[0],end:opts.r[1]}:null;
    const photo64=photo.length?encode64(photo):'';
    const photoData=photo64?'data:image/jpeg;base64,'+photo64.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-photo64.length%4)%4):null;
    return {sender,recipient,message,occasion:selected(occasions,opts.o),theme:selected(themes,opts.t),color:themes.includes(opts.c)?opts.c:null,effect:selected(effects,opts.e),music:selected(music,opts.m),open:date,customMusic,photo:photoData,...(musicTrim?{musicTrim}:{}),...(opts.b===1?{hasClip:true}:{}),...(opts.v===1?{hasVoice:true}:{})};
  }
  window.EclatShare={pack,unpack,encode64,decode64};
})();

