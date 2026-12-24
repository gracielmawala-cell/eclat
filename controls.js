'use strict';
/* Accessible, progressively enhanced selectors: the original values remain the
   source of truth for the card builder and native controls remain as fallback. */
(() => {
  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const configs = {
    tone: {title:'Ton du message',icons:{all:'✦',0:'✎',1:'♡',2:'☻',3:'♥',4:'✧'}},

    occasion: { title: 'Choisir une occasion', icons: {christmas:'❄',newyear:'✦',birthday:'✺',thanks:'♡',celebrate:'✧'} },
    effect: { title: 'Choisir une animation', icons: {monument:'◆',midnight:'✺',all:'✦',none:'—'}, desc: {monument:'Lettres en relief, sol miroir et ciel de fête',midnight:'Compte à rebours, or et feux d’artifice',all:'Introduction adaptée à l’occasion',none:'Carte fixe, sans particules'}, names:{all:'Auto · selon l’occasion',none:'Sans animation'} },
    music: {title:'Choisir une musique',search:true,icons:{none:'—',custom:'＋'},names:{custom:'Importer ma musique'},desc:{'we-wish':'Clochettes · instrumental','noel-soukous':'Guitares et grelots · instrumental',none:'Aucun son à l’ouverture',custom:'Choisis un fichier depuis ton appareil'}}
  };
  const node = (tag, cls, content) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (content !== undefined) e.textContent = content;
    return e;
  };
  const normal = value => value.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const dialog = node('dialog','picker-dialog');
  dialog.id = 'choiceDialog';
  dialog.setAttribute('aria-labelledby','choiceTitle');
  const handle = node('div','picker-handle');
  handle.setAttribute('aria-hidden','true');
  const header = node('div','picker-header');
  const title = node('h2','picker-title');
  title.id = 'choiceTitle';
  const close = node('button','picker-close','×');
  close.type = 'button';
  close.setAttribute('aria-label','Fermer le menu');
  header.append(title,close);
  const searchWrap = node('div','picker-search');
  const search = node('input','',undefined);
  search.type = 'search';
  search.placeholder = 'Rechercher un titre ou un artiste';
  search.setAttribute('aria-label','Rechercher une musique');
  search.autocomplete = 'off';
  searchWrap.append(search);
  const list = node('div','picker-list');
  list.setAttribute('role','group');
  list.setAttribute('aria-labelledby','choiceTitle');
  const empty = node('p','picker-empty','Aucun résultat. Essaie un autre mot.');
  empty.setAttribute('role','status');
  dialog.append(handle,header,searchWrap,list,empty);
  document.body.append(dialog);
  let active = null;
  let entries = [];
  let groups = [];
  // Keep the pending audition separate from the editor's audio and trim range.
  const bar=node('div','audition');
  const toggle=node('button','audition-toggle','▶');
  const info=node('div','audition-info');
  const track=node('strong','','Touche un titre pour l’écouter');
  const state=node('small','','Écoute avant de valider');
  const confirm=node('button','audition-save','Valider');
  toggle.type=confirm.type='button';
  track.setAttribute('aria-live','polite');
  state.setAttribute('role','status');
  info.append(track,state);
  bar.append(toggle,info,confirm);
  bar.hidden=true;
  dialog.append(bar);
  let pending=null;
  function discard(){
    const old=pending;
    pending=null;
    if(old){
      old.icon.textContent='▶';
      old.player.pause();
      old.player.removeAttribute('src');
      old.player.load();
      old.player.remove();
    }
    toggle.disabled=confirm.disabled=true;
    toggle.textContent='▶';
    toggle.setAttribute('aria-label','Écouter');
    track.textContent='Touche un titre pour l’écouter';
    state.textContent='Écoute avant de valider';
  }
  function choose(value){
    const select=active.select;
    discard();
    if(select.value!==value){
      select.value=value;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
    dialog.close();
  }
  function renderPlayer(){
    if(!pending)return;
    const {player,icon,failed,started}=pending;
    const playing=!player.paused&&!failed;
    toggle.textContent=icon.textContent=playing?'Ⅱ':'▶';
    toggle.setAttribute('aria-label',playing?'Pause':'Écouter');
    confirm.disabled=failed||!started;
    state.textContent=failed?'Lecture impossible. Réessaie.':!started?'Chargement…':player.ended?'Écoute terminée':playing?'En lecture':'En pause';
  }
  function play(){
    const item=pending;
    if(!item)return;
    if(item.failed){item.failed=false;item.player.load()}
    item.player.play().catch(err=>{
      if(pending!==item||err.name==='AbortError')return;
      item.failed=true;renderPlayer();
    });
    renderPlayer();
  }
  function togglePlaying(){
    if(!pending)return;
    if(pending.player.paused||pending.failed)play();
    else pending.player.pause();
  }
  function listen(item,label,icon){
    if(item===pending?.item){togglePlaying();return}
    discard();
    EclatMusic.stopAll();
    const player=document.createElement('audio');
    player.hidden=true;
    player.volume=.65;
    bar.append(player);
    const draft={item,player,icon,started:false,failed:false};
    pending=draft;
    for(const row of entries)row.button.setAttribute('aria-pressed',String(item===row));
    track.textContent=label;
    toggle.disabled=false;
    for(const event of ['playing','pause','ended','error']){
      player.addEventListener(event,()=>{
        if(pending!==draft)return;
        if(event==='playing')draft.started=true;
        if(event==='error')draft.failed=true;
        renderPlayer();
      });
    }
    player.src=EclatMusic.sourceFor({music:item.value});
    play();
  }
  toggle.onclick=togglePlaying;
  confirm.onclick=()=>{if(pending&&!confirm.disabled)choose(pending.item.value)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pending?.player.pause()});
  window.addEventListener('pagehide',()=>pending?.player.pause());
  const controls = {};
  const display = (opt,config) => config.names?.[opt.value] || opt.textContent.trim();
  const filter = () => {
    const q = normal(search.value.trim());
    let visible = 0;
    for (const item of entries) {
      item.button.hidden = !!q && !item.key.includes(q);
      if (!item.button.hidden) visible++;
    }
    for (const group of groups) group.el.hidden = group.items.every(item => item.button.hidden);
    empty.hidden = visible > 0;
    list.scrollTop = 0;
  };
  function openPicker(select,config,trigger) {
    active = {select,config,trigger};
    discard();
    const isMusic=select.id==='music';
    bar.hidden=!isMusic;
    title.textContent = config.title;
    searchWrap.hidden = !config.search;
    search.value = '';
    entries = [];
    groups = [];
    list.replaceChildren();
    function addOption(opt,container,group='') {
      const label = display(opt,config);
      const desc = config.desc?.[opt.value];
      const button = node('button','picker-option');
      button.type = 'button';
      button.setAttribute('aria-pressed',String(opt.selected));
      button.disabled = opt.disabled || (opt.parentElement.tagName==='OPTGROUP' && opt.parentElement.disabled);
      const icon = node('span','picker-option-icon',config.icons?.[opt.value] || '♫');
      icon.setAttribute('aria-hidden','true');
      const text = node('span','picker-option-text');
      text.append(node('strong','',label));
      if(desc) text.append(node('small','',desc));
      const check = node('span','picker-check','✓');
      check.setAttribute('aria-hidden','true');
      button.append(icon,text,check);
      const item = {button,key:normal([label,opt.textContent,desc||'',group].join(' ')),value:opt.value};
      const song=isMusic&&opt.value!=='custom'&&opt.value!=='none';
      if(song)icon.textContent='▶';
      button.addEventListener('click',()=>{
        if(song)listen(item,label,icon);
        else choose(opt.value);
      });
      container.append(button);
      entries.push(item);
      return item;
    }
    for(const child of select.children) {
      if(child.tagName==='OPTGROUP') {
        const group = node('section','picker-group');
        const heading = node('h3','picker-group-title',child.label);
        group.append(heading);
        const items = [...child.children].map(opt=>addOption(opt,group,child.label));
        groups.push({el:group,items});
        list.append(group);
      } else if(child.tagName==='OPTION'&&child.value) addOption(child,list);
    }
    filter();
    trigger.setAttribute('aria-expanded','true');
    dialog.showModal();
    document.documentElement.classList.add('picker-open');
    close.focus({preventScroll:true});
  }
  close.addEventListener('click',()=>dialog.close());
  search.addEventListener('input',filter);
  dialog.addEventListener('click',event => { if(event.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close();
  }});
  dialog.addEventListener('close',()=> {
    discard();
    document.documentElement.classList.remove('picker-open');
    if(active) {
      const t=active.trigger;
      t.setAttribute('aria-expanded','false');
      t.focus({preventScroll:true});
    }
    active=null;
  });
  list.addEventListener('keydown',event=>{
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    const buttons=entries.filter(item=>!item.button.hidden&&!item.button.disabled).map(item=>item.button);
    if(!buttons.length)return;
    const current=buttons.indexOf(document.activeElement);
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:event.key==='ArrowDown'?(current+1)%buttons.length:(current-1+buttons.length)%buttons.length;
    event.preventDefault();
    buttons[next].focus();
  });
  Object.entries(configs).forEach(([id,config])=>{
    const select=document.getElementById(id);
    const label=document.querySelector('label[for="'+id+'"]');
    if(!select||!label)return;
    if(id==='occasion'){
      const group=document.getElementById('events');
      for(const opt of select.options){
        if(!opt.value)continue;
        const b=node('button','event-choice');
        b.type='button';
        b.dataset.event=opt.value;
        const icon=node('span','',config.icons[opt.value]);
        icon.setAttribute('aria-hidden','true');
        b.append(icon,document.createTextNode(opt.textContent));
        b.setAttribute('aria-pressed','false');
        b.onclick=()=>{
          select.value=opt.value;
          select.dispatchEvent(new Event('input',{bubbles:true}));
          select.dispatchEvent(new Event('change',{bubbles:true}));
        };
        group.append(b);
      }
      select.onchange=()=>{for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.event===select.value))};
      select.onchange();select.hidden=true;group.hidden=false;label.htmlFor='';
      return;
    }
    const trigger=node('button','select-trigger');
    trigger.id=id+'Picker';
    trigger.type='button';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls','choiceDialog');
    trigger.setAttribute('aria-expanded','false');
    label.id=id+'Label';
    label.htmlFor=trigger.id;
    const icon=node('span','select-icon');
    icon.setAttribute('aria-hidden','true');
    const value=node('span','select-value');
    value.id=id+'Value';
    const chevron=node('span','select-chevron');
    chevron.setAttribute('aria-hidden','true');
    trigger.setAttribute('aria-labelledby',label.id+' '+value.id);
    const action=node('span','choice-action','Choisir');
    action.setAttribute('aria-hidden','true');
    trigger.append(icon,value,action,chevron);
    function sync(){
      const opt=select.selectedOptions[0];
      if(!opt)return;
      icon.textContent=config.icons?.[opt.value]||'♫';
      action.hidden=!opt.value; value.textContent=display(opt,config);
    }
    select.after(trigger);
    select.hidden=true;
    select.addEventListener('input',sync);
    select.addEventListener('change',sync);
    trigger.addEventListener('click',()=>openPicker(select,config,trigger));
    sync();
    if(id==='music'){
      const wish=document.getElementById('wishListen');
      wish.hidden=false;
      wish.onclick=()=>{
        openPicker(select,config,trigger);
        entries.find(row=>row.value==='we-wish')?.button.click();
      };
    }
    controls[id]=trigger;
  });
})();

