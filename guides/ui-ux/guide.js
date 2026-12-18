// Presentation for the UI & UX guide only. Shared controls and state stay in the workbench.
(() => {
  const get=id=>document.getElementById(id);
  const icon=path=>`<svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const icons={
    search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
    star:'m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z',
    layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    arrow:'M20 12H4m7-7-7 7 7 7',
    skill:'m10 4 2.3 6.7L19 13l-6.7 2.3L10 22l-2.3-6.7L1 13l6.7-2.3ZM19 2v6m-3-3h6',
    controls:'M3 6h4m4 0h10M3 18h10m4 0h4M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    compare:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM12 3v18M6 7h3m-3 4h3m6 2h3m-3 4h3',
    restart:'M3 4v6h6M3 10a9 9 0 1 1 2.5 8.5',
    expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
    book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15',
    bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  const groups={
    'Interaction & intent':'M4 3l6 18 2-8 9-3zM15 15l6 6M16 5l2-2M11 4V2m9 6h2',
    'Layout & density':icons.grid,
    'Reading & type':'M3 7V4h18v3M12 4v16m-4 0h8',
    'Color & surfaces':'M12 2a10 10 0 0 0 0 20c4 0-1-6 4-6h1a5 5 0 0 0 5-5c0-5-5-9-10-9ZM7 11h.5M11 7h.5M16 8h.5',
    'Navigation & structure':'m3 11 18-8-8 18-2-8z',
    'Finding a walk':icons.search,
    'Actions & accessibility':'M12 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3M3 8l9 1 9-1m-9 1v5l-5 8m5-8 5 8',
    'Forms & validation':'M4 3h16v18H4zM8 8h8M8 12h4m-4 4 2 2 5-5',
    'Progress & feedback':'M21 12a9 9 0 1 1-9-9m0 9 8-8',
    'Adaptive layouts & systems':'M11 18H3V4h18v4M7 18v3m-2 0h5m5-10h7v11h-7z',
    'Controls & interaction':icons.controls,
    'Inclusive navigation':'M7 17a6 6 0 1 1 6-6h4m-4 6a6 6 0 1 0-6-6',
    'Forms, trust & localization':'M12 2 3 6v5q1 8 9 11 8-3 9-11V6zM8 12l3 3 5-6',
    'Tables & visualization':'M3 3v18h18M8 16v-6m5 6V5m5 11v-4',
    'Feedback, motion & speed':'M2 13h5L10 3l4 18 3-8h5',
    'Game interfaces':'M7 6h10q4 0 5 12-1 4-6-2H8q-5 6-6 2Q3 6 7 6Zm1 4v4m-2-2h4m6-1h.1m2 2h.1',
    'UX research & discovery':icons.book
  };
  const prepend=(selector,name)=>document.querySelector(selector).insertAdjacentHTML('afterbegin',icon(icons[name]));
  const bar=get('vr-bar');
  const switcher=bar.querySelector('.vr-switch');
  switcher.textContent='All guides';
  bar.querySelector('.vr-search span').textContent='Search all guides';
  bar.querySelector('.vr-search kbd').textContent=/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K';
  const help=document.createElement('button');
  help.innerHTML=icon(icons.book)+'<span>Guide help</span>';
  help.id='guide-help';
  help.setAttribute('aria-label','Guide help');
  help.onclick=()=>{
    closeTopics();
    get('help').open=true;
    get('help').querySelector('summary').focus({preventScroll:true});
    get('help').scrollIntoView({block:'start'});
  };
  bar.append(help);
  prepend('.find-topic','search');
  prepend('#saved','star');
  prepend('#all','layers');
  prepend('.settings h2','controls');
  prepend('.compare h2','compare');
  prepend('.takeaways h2','bulb');
  prepend('#quick-skill','skill');
  prepend('#copy','skill');
  get('prev').innerHTML=get('next').innerHTML=icon(icons.arrow);
  // The workbench updates these controls' text nodes (including on Escape).
  for(const [id,key] of [['star','star'],['full','expand'],['home','restart']]){
    const node=get(id);
    const glyph=()=>{
      if(id!=='star')node.title=node.textContent;
      if(!node.querySelector('svg'))node.insertAdjacentHTML('afterbegin',icon(icons[key]));
    };
    glyph();
    new MutationObserver(glyph).observe(node,{childList:true});
  }
  const families=get('families');
  function decorate(){
    const empty=families.querySelector(':scope > p');
    if(empty && get('saved').getAttribute('aria-pressed')==='true')
      empty.textContent='Select the star beside a topic title to save it here, or clear your search.';
    for(const d of families.querySelectorAll('details')){
      d.firstElementChild.insertAdjacentHTML('afterbegin',icon(groups[d.dataset.group]||icons.layers));
    }
  }
  decorate();
  new MutationObserver(decorate).observe(families,{childList:true});
  const browse=get('browse');
  function closeTopics(){
    if(browse.getAttribute('aria-expanded')==='true')browse.click();
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && get('library').classList.contains('open'))browse.focus();
  },true);
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#library,#browse'))closeTopics();
  });
  matchMedia('(max-width:1110px)').addEventListener('change',closeTopics);
  const fields=get('fields');
  function fill(){
    for(const input of fields.querySelectorAll('input[type=range]')){
      input.style.setProperty('--value',100*(input.valueAsNumber-input.min)/(input.max-input.min)+'%');
    }
  }
  fill();
  fields.addEventListener('input',fill);
  new MutationObserver(fill).observe(fields,{childList:true});
  // Both entry points open the same current snapshot. Keep the editor reachable
  // from the preview without making a second copy of the user's draft.
  const modal=document.querySelector('.vr-skill');
  const edit=document.createElement('button');
  edit.textContent='Edit instructions';
  edit.onclick=()=>{modal.close();get('request').focus();get('request').scrollIntoView({block:'center'})};
  modal.querySelector('.skill-row button').before(edit);
  get('quick-skill').onclick=()=>get('copy').click();
})();
