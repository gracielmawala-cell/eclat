'use strict';
(() => {
  const config = window.EclatBackendConfig || {};
  const endpoint = typeof config.url==='string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url) ? config.url.replace(/\/$/,'') : '';
  const key = typeof config.publishableKey==='string' && /^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey) ? config.publishableKey : '';
  const configured = !!(endpoint && key);
  const validCode = code => typeof code==='string' && /^[A-Za-z0-9_-]{16}$/.test(code);
  const validToken = value => typeof value==='string' && value.length>=10 && value.length<=15000 && /^[23][A-Za-z0-9_-]+$/.test(value);
  async function rpc(name, args) {
    if(!configured) throw Error('Service de liens courts non connecté');
    const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),60000);
    try {
      const response=await fetch(endpoint+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('Service de liens courts indisponible');
      return await response.json();
    } finally {clearTimeout(timeout)}
  }
  async function create(token){
    if(!validToken(token))throw Error('Carte invalide');
    const result=await rpc('eclat_create_card',{p_payload:token});
    if(!validCode(result))throw Error('Identifiant invalide');
    return result;
  }
  async function read(code){
    if(!validCode(code))throw Error('Lien invalide');
    const token=await rpc('eclat_read_card',{p_code:code});
    if(token===null)return null;
    if(!validToken(token))throw Error('Carte invalide');
    return token;
  }
  async function createVoice(token,voice){if(!validToken(token)||typeof voice!=='string'||voice.length>600000||! /^[12]:audio\/(webm|mp4|ogg|wav|mpeg):[A-Za-z0-9_-]+$/.test(voice))throw Error('Message vocal invalide');const code=await rpc('eclat_create_with_voice',{p_payload:token,p_voice:voice});if(!validCode(code))throw Error('Identifiant invalide');return code}
  async function readVoice(code){if(!validCode(code))throw Error('Lien invalide');const result=await rpc('eclat_read_voice',{p_code:code});if(typeof result!=='string'||result.length>600000||! /^[12]:audio\/(webm|mp4|ogg|wav|mpeg):[A-Za-z0-9_-]+$/.test(result))throw Error('Message vocal indisponible');return result}
  async function createClip(token,clip,voice){
    if(!validToken(token)||!clip||clip.length>960100)throw Error('Extrait invalide');
    const code=await rpc('eclat_create_with_clip',{p_payload:token,p_clip:clip,p_voice:voice});
    if(!validCode(code))throw Error('Code invalide');
    return code;
  }
  async function readClip(code){
    if(!validCode(code))throw Error('Lien invalide');
    const raw=await rpc('eclat_read_clip',{p_code:code});
    if(typeof raw!=='string'||raw.length>960100||!/^[12]:[a-zA-Z0-9_-]+$/.test(raw))throw Error('Extrait indisponible');
    return raw;
  }
  window.EclatRemote={configured,createClip,readClip,create,read,validCode,createVoice,readVoice};
})();

