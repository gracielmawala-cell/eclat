'use strict';
/* Accessible, progressively enhanced selectors: the original values remain the
   source of truth for the card builder and native controls remain as fallback. */
(() => {
  if (!window.HTMLDialogElement || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
  const configs = {
    occasion: { title: 'Choisir une occasion', icons: {christmas:'❄',newyear:'✦',birthday:'✺',thanks:'♡',celebrate:'✧'} },
    effect: { title: 'Choisir une animation', icons: {all:'✦',snow:'❄',crystal:'◇',sparkle:'✧',none:'—'}, desc: {all:'Neige, ballons, confettis ou lumières selon l’occasion',snow:'Flocons animés en profondeur',crystal:'Cristaux et reflets glacés',sparkle:'Lumières dorées',none:'Carte fixe, sans particules'}, names:{all:'Effets 3D automatiques',snow:'Neige en profondeur',crystal:'Cristaux glacés',sparkle:'Étoiles et lumières dorées',none:'Sans animation'} },
    music: {title:'Choisir une musique',search:true,icons:{none:'—',custom:'＋'},names:{custom:'Importer ma musique'},desc:{none:'Aucun son à l’ouverture',custom:'Choisis un fichier depuis ton appareil'}}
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
      button.addEventListener('click',() => {
        select.value=opt.value;
        select.dispatchEvent(new Event('input',{bubbles:true}));
        select.dispatchEvent(new Event('change',{bubbles:true}));
        dialog.close();
        if(trigger.id==='quick-music'&&opt.value==='custom'){
          dialog.addEventListener('close',()=>{document.querySelector('.wizard-progress [data-step="3"]').click();document.getElementById('customFile')?.focus();},{once:true});
        }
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
    const quick=document.getElementById('quickChoices');
    let shortcut,summary;
    if(quick && id!=='occasion'){
      shortcut=node('button','quick-choice');
      shortcut.type='button';
      shortcut.id='quick-'+id;
      shortcut.setAttribute('aria-haspopup','dialog');
      shortcut.setAttribute('aria-expanded','false');
      shortcut.setAttribute('aria-controls','choiceDialog');
      const symbol=node('span','quick-symbol',id==='music'?'♫':'✦');
      symbol.setAttribute('aria-hidden','true');
      const copy=node('span','quick-copy');
      summary=node('span','quick-summary');
      copy.append(node('strong','',id==='music'?'Choisir une musique':'Choisir une animation'),summary);
      shortcut.append(symbol,copy);
      shortcut.addEventListener('click',()=>openPicker(select,config,shortcut));
      if(id==='music')quick.prepend(shortcut);else quick.append(shortcut);
      quick.hidden=false;
    }
    function sync(){
      const opt=select.selectedOptions[0];
      if(!opt)return;
      icon.textContent=config.icons?.[opt.value]||'♫';
      action.hidden=!opt.value; value.textContent=display(opt,config);if(summary&&!opt.value){summary.textContent=id==='music'?'Titres ou sans musique':'Effets ou sans animation';return;}if(summary)summary.textContent=id==='music'?value.textContent.split(' — ').pop():value.textContent;
    }
    select.after(trigger);
    select.hidden=true;
    select.addEventListener('input',sync);
    select.addEventListener('change',sync);
    trigger.addEventListener('click',()=>openPicker(select,config,trigger));
    sync();
    controls[id]=trigger;
  });
})();
