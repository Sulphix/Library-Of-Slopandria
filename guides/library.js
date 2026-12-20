// Shared by the library landing page and every guide. No requests or server needed.
(() => {
  'use strict';
  const bar = document.getElementById('vr-bar');
  const id = bar.dataset.guide;
  const guides = window.referenceGuides.slice();
  // A new workbench can already be opened from disk before the next build.
  // Keep the guide usable and show its local topics until its card is indexed.
  if (id && !guides.some(g=>g.id===id)) {
    const title=document.title.split(' · ')[0]||id;
    const items=(window.guide?.items||[]).map(t=>[t.id,t.title,t.group,t.aliases||'',t.entry||'']);
    guides.push({id,title,label:bar.dataset.label||title,items});
  }
  const subjects = [
    ["gameplay","Game design","mechanics combat game-ai game-camera player-movement level-design puzzle-design game-accessibility narrative economy"],
    ["code","Code & testing","game-development game-architecture networking performance game-testing"],
    ["arts","Art & characters","art-direction illustration color pixel-art character-design fashion creature-design animation modeling procedural-art visual-effects"],
    ["worlds","Worlds & objects","terrain-and-maps cartography architecture interiors urban-design vegetation vehicles"],
    ["design","Interfaces & graphics","ui-ux frontend typography icon-design data-visualization"],
    ["media","Film & audio","cinematography photography compositing music sound-design audio-mixing"]
  ].map(([key,title,keys])=>({key,title,items:guides.filter(g=>keys.split(' ').includes(g.id))}));
  // A new guide remains visible before an editor assigns it a subject.
  const ungrouped=guides.filter(g=>!subjects.some(s=>s.items.includes(g)));
  if(ungrouped.length)subjects.push({key:'more',title:'Other guides',items:ungrouped});
  const current = guides.find(g => g.id === id);
  const browse = document.getElementById('browse');
  const home = current ? '../../index.html' : 'index.html';
  const make = (tag, cls, text = '') => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  function link(label, guide, key, cls = '') {
    const a = make('a', cls, label);
    if (!guide) a.href = home;
    else if (guide.files) a.href=(current?'../':'guides/')+guide.id+'/'+guide.files[key||guide.items[0][0]];
    else if (guide === current) a.href = key ? '#'+key : location.href;
    else a.href = (current ? '../' : 'guides/') + guide.id + '/index.html' + (key ? '#'+key : '');
    if (guide === current && !key) a.setAttribute('aria-current','page');
    return a;
  }
  const strip = make('div','vr-strip');
  strip.setAttribute('role','navigation');
  strip.setAttribute('aria-label','Guides');
  const switcher = make('button','vr-switch',current?.label || 'Guides');
  switcher.setAttribute('aria-label','Switch guides');
  switcher.setAttribute('aria-haspopup','dialog');
  const search = make('button','vr-search');
  search.setAttribute('aria-label','Search all guides');
  search.setAttribute('aria-haspopup','dialog');
  search.setAttribute('aria-keyshortcuts','Control+k Meta+k /');
  const glass = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L21 21"/></svg>';
  search.innerHTML = glass + '<span>Search all</span><kbd>/</kbd>';
  bar.append(strip,switcher,search);
  if (browse) bar.append(browse);
  for (const guide of guides) {
    const a = link(guide.label,guide);
    a.title = guide.title;
    strip.append(a);
  }
  // Keep whole links around the current subject. The switcher always lists all guides.
  const links=Array.from(strip.children);
  const focusIndex=Math.max(0,guides.indexOf(current));
  function fitGuides(){
    if(!strip.clientWidth)return;
    switcher.textContent='All guides';
    for(const node of links)node.style.display='';
    const gap=parseFloat(getComputedStyle(strip).columnGap);
    const sizes=links.map(node=>node.getBoundingClientRect().width);
    let remaining=strip.clientWidth-sizes[focusIndex],lo=focusIndex,hi=focusIndex;
    while(lo>0||hi<links.length-1){
      const left=lo>0?gap+sizes[lo-1]:Infinity;
      const right=hi<links.length-1?gap+sizes[hi+1]:Infinity;
      if(Math.min(left,right)>remaining)break;
      if(left<=remaining&&(right>remaining||focusIndex-lo<hi-focusIndex)){lo--;remaining-=left}
      else {hi++;remaining-=right}
    }
    links.forEach((node,i)=>{if(i<lo||i>hi)node.style.display='none'});
  }
  function updateGuides(){
    if(!strip.clientWidth){switcher.textContent=current?.label||'Guides';return}
    fitGuides();
  }
  updateGuides();
  new ResizeObserver(updateGuides).observe(strip);
  if (current) {
    const footer = document.getElementById('others');
    footer.setAttribute('role','navigation');
    footer.setAttribute('aria-label','More guides');
    footer.append(link('← Library home'));
    for (const guide of guides) if (guide !== current) footer.append(link(guide.label,guide));
  } else {
    // The release shelf uses real topic records. Removed entries drop away and
    // renamed titles update with the generated catalog without duplicating copy.
    const shelf=document.getElementById('whats-new'),release=document.getElementById('vr-release');
    if(shelf&&release){
      const other=document.getElementById('vr-other-release');
      const previous=document.getElementById('vr-previous');
      let archive=false;
      const toggle=shelf.querySelector('button'),panel=document.getElementById('vr-additions');
      const picker=document.getElementById('vr-new-guide'),list=document.getElementById('vr-new-list');
      const groups=new Map();
      let count=0;
      function loadEdition(old){
        const last=picker.value;
        archive=old;
        const ids=JSON.parse((archive?previous:release).textContent);
        picker.replaceChildren();
        groups.clear();
        count=0;
        for(const guide of guides.slice().sort((a,b)=>a.title.localeCompare(b.title))){
          const keys=new Set(ids[guide.id]?.split(' '));
          const items=guide.items.filter(row=>keys.has(row[0]));
          if(!items.length)continue;
          count+=items.length;
          groups.set(guide.id,{guide,items});
          picker.add(new Option(guide.title+' · '+items.length,guide.id));
        }
        if(groups.has(last))picker.value=last;
        other.textContent=archive?'Return to latest topics':'Browse the previous update';
        other.href=archive?'#whats-new':'#previous';
        shelf.hidden=count===0;
      }
      function paint(){
        const entry=groups.get(picker.value);
        if(!entry)return;
        list.replaceChildren();
        const sections=new Map();
        for(const [id,title,group] of entry.items){
          const name=group.replace(/ · Worked example$/,'');
          if(!sections.has(name)){
            const section=make('section','');
            section.append(make('h3','',name));
            list.append(section);sections.set(name,section);
          }
          sections.get(name).append(link(title,entry.guide,id));
        }
      }
      function expand(open){
        toggle.setAttribute('aria-expanded',String(open));
        toggle.textContent=open?(archive?'Hide previous topics':'Hide new topics'):'Browse '+count+' new topics';
        panel.hidden=!open;
        if(open)paint();
      }
      function rememberShelf(){
        try{
          const fragment=panel.hidden?'':(archive?'#previous/':'#whats-new/')+picker.value;
          history.replaceState(null,'',location.href.split('#')[0]+fragment);
        }catch{/* Fragment storage is optional on local files. */}
      }
      function restoreShelf(){
        const [target,id]=location.hash.split('/');
        const old=target==='#previous';
        if(!groups.size||old!==archive)loadEdition(old);
        if(groups.has(id))picker.value=id;
        expand(old||target==='#whats-new');
        if(!panel.hidden&&location.hash!=='#whats-new')shelf.scrollIntoView({block:'start'});
      }
      toggle.onclick=()=>{
        if(archive)loadEdition(false);
        expand(panel.hidden);
        rememberShelf();
      };
      picker.onchange=()=>{paint();rememberShelf()};
      window.addEventListener('hashchange',restoreShelf);
      restoreShelf();
    }
    const grid=document.querySelector('.vr-grid'),filters=document.getElementById('guides');
    const cards=new Map();
    for(const guide of guides){
      let card=grid.querySelector('article h2 a[href^="guides/'+guide.id+'/"]')?.closest('article');
      // Keep newly discovered guides reachable before an illustrated tile is added.
      if(!card){
        card=make('article','');
        const h=make('h2',''),links=make('div','');
        h.append(link(guide.label,guide));
        for(const [id,title] of guide.items.slice(0,2))links.append(link(title,guide,id));
        card.append(h,make('p','',guide.title),links);
        grid.append(card);
      }
      cards.set(guide,card);
      card.querySelector('h2').before(make('span','vr-count',guide.items.length+' topics'));
    }
    if(filters){
      const choices=[{key:'all',title:'All guides',items:guides},
        {key:'new',title:'New guides',items:guides.filter(g=>cards.get(g).hasAttribute('data-new'))},
        ...subjects].filter(s=>s.items.length);
      const buttons=choices.map(({key,title,items})=>{
        const a=make('a','',title);
        a.href='#guides/'+key;
        a.append(make('span','',String(items.length)));
        filters.append(a);
        return a;
      });
      function applySubject(){
        const [target,key]=location.hash.split('/');
        const chosen=target==='#guides'&&choices.find(s=>s.key===key)||choices[0];
        for(const [g,card] of cards)card.hidden=!chosen.items.includes(g);
        buttons.forEach((a,i)=>{
          if(choices[i]===chosen)a.setAttribute('aria-current','true');
          else a.removeAttribute('aria-current');
        });
        if(target==='#guides')filters.scrollIntoView({block:'start'});
      }
      window.addEventListener('hashchange',applySubject);
      applySubject();
    }
  }

  function normalize(s) {
    return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\*/g,' star ')
      .replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').trim();
  }
  const topics = guides.flatMap(guide => guide.items.map(([id,label,group,extra='',entry='']) => ({
    guide,id,label,group,key:guide.id+'/'+id,name:normalize(label),entry:normalize(entry),category:normalize(group),
    tags:normalize([id,group,guide.title,extra].join(' '))
  })));
  const byKey = new Map(topics.map(t => [t.key,t]));
  // File URLs and private browsing may isolate or disable storage. All links still work.
  const storageKey = 'visual-references.recent.v1';
  function historyItems() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]').map(k=>byKey.get(k)).filter(Boolean);
    } catch { return []; }
  }
  function remember() {
    if (!current || new URLSearchParams(location.search).has('check')) return;
    strip.querySelector('[aria-current]').href = location.href;
    const topic = byKey.get(current.id+'/'+(location.hash.slice(1) || current.items[0]?.[0]));
    if (!topic) return;
    const recent = [topic,...historyItems().filter(t=>t!==topic)].slice(0,8);
    try { localStorage.setItem(storageKey,JSON.stringify(recent.map(t=>t.key))); } catch {}
  }
  function updateRecent() {
    if (current) return remember();
    const host = document.getElementById('vr-recent');
    if (!host) return;
    const recent = historyItems().slice(0,3);
    host.hidden = !recent.length;
    host.replaceChildren(make('strong','','Recently viewed'));
    for (const t of recent) host.append(link(t.label,t.guide,t.id));
  }
  window.addEventListener('pageshow',updateRecent);
  window.addEventListener('hashchange',remember);
  // Topic changes can replace the full tab title without changing the hash.
  // Read the site name from the shared home link so all four guide engines agree.
  if (current) {
    const suffix=' · '+bar.querySelector('.vr-brand span').textContent;
    const onTitle=()=>{
      if (!document.title.endsWith(suffix)) document.title+=suffix;
      else remember();
    };
    new MutationObserver(onTitle).observe(document.querySelector('title'),{childList:true});
    onTitle();
  }
  updateRecent();

  const dialog = make('dialog','vr-dialog');
  dialog.setAttribute('aria-label','Find a guide or topic');
  dialog.innerHTML = '<div class="vr-input">'+glass+
    '<input type="search" autocomplete="off" placeholder="Search guides and topics" aria-label="Search guides and topics">'+
    '<button aria-label="Close search">×</button></div><div class="vr-results"></div>';
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.vr-results');
  const status = make('div','vr-status');
  status.setAttribute('role','status');
  document.body.append(dialog);
  const topicLink = t => {
    const a = link(t.label,t.guide,t.id);
    a.dataset.key=t.key;
    a.append(make('small','',t.guide.label+' · '+t.group));
    return a;
  };
  // file:// cannot fetch a binary model. Load the local script pair on the
  // first search that needs it, keeping the initial guide and direct hits fast.
  const assets = document.currentScript.src;
  let loading;
  function loadSearch(){
    if (window.referenceRelated) return Promise.resolve(window.referenceRelated);
    const script = file => new Promise((resolve,reject)=>{
      const node = document.createElement('script');
      node.src = new URL(file,assets).href;
      node.onload=()=>{node.remove();resolve()};
      node.onerror=()=>{node.remove();reject(new Error(file))};
      document.head.append(node);
    });
    return loading ??= (async()=>{
      if (!window.referenceRank) await script('search-model.js');
      await script('search-index.js');
      if(!window.referenceRelated)throw Error('Missing local search index');
      return window.referenceRelated;
    })().catch(error=>{loading=null;throw error});
  }

  // A miss means there were no direct results in the chosen scope. Keep one
  // record per phrase and scope, and never write raw input on each keystroke.
  const missesKey='visual-references.missed.v1';
  const privacyKey=missesKey+'.disabled';
  const localInput=current&&document.getElementById('query');
  const pending=new Map();
  let reviewing=false,storageOK=true;
  const footer=make('div','vr-search-footer');
  const review=make('button','vr-review');
  footer.append(status,review);
  dialog.append(footer);
  function recorded(){
    try{
      const data=JSON.parse(localStorage.getItem(missesKey)||'[]');
      return Array.isArray(data)?data.filter(r=>r&&typeof r.query==='string'&&typeof r.scope==='string'&&Number.isInteger(r.count)).slice(0,100):[];
    }catch{storageOK=false;return []}
  }
  function logging(){
    try{return storageOK&&!localStorage.getItem(privacyKey)&&!new URLSearchParams(location.search).has('check')}
    catch{storageOK=false;return false}
  }
  function updateReview(){
    const n=recorded().length;
    review.textContent=reviewing?'Back to search':'Missed searches'+(n?' · '+n:'');
    review.setAttribute('aria-expanded',String(reviewing));
  }
  function storeMisses(rows){
    try{
      if(rows.length)localStorage.setItem(missesKey,JSON.stringify(rows.slice(0,100)));
      else localStorage.removeItem(missesKey);
    }catch{storageOK=false}
    updateReview();
  }
  function markMiss(field,scope,missing){
    const query=field.value.trim().replace(/\s+/g,' ');
    pending.delete(field);
    if(!missing||!logging()||query.length<3||query.length>160||!normalize(query)||
       /@|:\/\/|\b(?:password|bearer|token|secret|api[_ -]?key)\b|\d{8,}/i.test(query))return;
    pending.set(field,{query,scope});
  }
  function finish(field){
    const row=pending.get(field);
    pending.delete(field);
    if(!row||!logging())return;
    const rows=recorded();
    const previous=rows.find(r=>r.scope===row.scope&&normalize(r.query)===normalize(row.query));
    storeMisses([{...row,count:(previous?.count||0)+1,time:Date.now()},...rows.filter(r=>r!==previous)]);
  }
  for(const field of [input,localInput].filter(Boolean)){
    field.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='Escape')finish(field)},true);
    field.addEventListener('blur',()=>finish(field));
  }
  dialog.addEventListener('close',()=>finish(input));
  window.addEventListener('pagehide',()=>{for(const field of pending.keys())finish(field)});
  function showMisses(){
    reviewing=true;
    const rows=recorded();
    updateReview();
    const panel=make('section','vr-misses');
    const info=make('p','',storageOK?'Searches with no direct results, even if a related topic appeared. Saved only in this browser when you submit or leave the field. Up to 100 recent searches.':'This browser does not allow local history here. Search still works.');
    const tools=make('div','vr-miss-tools');
    const toggle=make('button','',logging()?'Pause logging':'Resume logging');
    toggle.disabled=!storageOK;
    toggle.onclick=()=>{
      pending.clear();
      try{
        if(logging())localStorage.setItem(privacyKey,'1');
        else localStorage.removeItem(privacyKey);
      }catch{storageOK=false}
      showMisses();
      results.querySelector('button').focus();
    };
    tools.append(toggle);
    if(rows.length){
      const clear=make('button','','Clear history');
      clear.onclick=()=>{
        pending.clear();storeMisses([]);showMisses();review.focus();
      };
      const save=make('button','','Export JSON');
      save.onclick=()=>{
        const a=make('a','');
        a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));
        a.download='missed-searches.json';
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      };
      tools.append(save,clear);
    }
    panel.append(make('strong','','Missed searches'),info,tools);
    for(const row of rows){
      const item=make('button','vr-retry');
      const scope=guides.find(g=>g.id===row.scope)?.label||'All guides';
      const outcome=row.suggestions?.length?'Related':row.suggestions?'No match':'';
      item.append(make('span','',row.query),make('small','',[scope,outcome,row.count+'×'].filter(Boolean).join(' · ')));
      item.onclick=()=>{input.value=row.query;display();input.focus()};
      panel.append(item);
    }
    results.replaceChildren(panel);
    results.scrollTop=0;
    status.textContent=rows.length+' saved · '+(logging()?'Logging on':'Logging off');
  }
  review.onclick=()=>{if(reviewing){display();input.focus()}else{showMisses();results.querySelector('button:enabled')?.focus()}};
  updateReview();

  // An old query may complete after a new one. Only update its own still-mounted
  // placeholder. Filtering happens before ranking, including starred-only mode.
  function suggest(host,raw,{scope,allowed,exclude=new Set(),empty=true}={}){
    const box=make('section','vr-related');
    box.setAttribute('aria-live','polite');
    host.append(box);
    if(empty)box.append(make('p','','Looking for related topics…'));
    const finishSearch=async()=>{
      if(!box.isConnected)return;
      try{
        const search=await loadSearch();
        if(!box.isConnected)return;
        const eligible=key=>!exclude.has(key)&&byKey.has(key)&&(!scope||key.startsWith(scope+'/'))&&(!allowed||allowed(key.slice(scope.length+1)));
        const matches=search.scoped(raw,eligible);
        box.replaceChildren();
        const render=(list,label)=>{
          if(!list.length)return;
          box.append(make('strong','',label));
          for(const row of list){
            const t=byKey.get(row.key);
            const a=topicLink(t);
            if(scope&&scope===t.guide.id)a.dataset.localTopic=t.id;
            box.append(a);
          }
        };
        render(matches,'Related topics');
        if(!matches.length&&scope&&!allowed){
          render(search.scoped(raw,key=>byKey.has(key)&&!key.startsWith(scope+'/')),'In other guides');
        }
        const links=Array.from(box.querySelectorAll('a'));
        if(empty){
          const record=pending.get(scope?localInput:input);
          if(record)record.suggestions=links.map(a=>a.dataset.key);
          if(scope&&links.length){
            // Preserve the host guide's count element and its next normal update.
            const counter=document.getElementById('count').firstChild;
            if(counter?.nodeType===3)counter.nodeValue=links.length+(matches.length?' related':' elsewhere');
          }
        }
        if(!box.childElementCount&&empty)box.append(make('p','',allowed?'No matches in this filter.':'No close match. Try a shorter phrase or a different word.'));
        if(!scope&&empty)status.textContent=matches.length?matches.length+' related · no direct results':'No direct results';
        if(!box.childElementCount)box.remove();
      }catch{
        if(!box.isConnected)return;
        if(!empty){box.remove();return}
        box.replaceChildren(make('p','','Related search is unavailable. Try a shorter term or check the local search files.'));
      }
    };
    setTimeout(finishSearch,100);
  }
  if(localInput){
    const local=make('div','vr-local-suggestions');
    document.querySelector('#library .search').after(local);
    function refreshLocal(){
      const raw=localInput.value.trim();
      local.replaceChildren();
      const styles=document.getElementById('families');
      const area=styles||document.getElementById('matches')||document.getElementById('results');
      const miss=!!normalize(raw)&&!area.querySelector(styles?'.style':'a');
      const starred=document.getElementById('saved')?.getAttribute('aria-pressed')==='true';
      const filtered=['spatial','renders','moving'].some(id=>document.getElementById(id)?.checked);
      markMiss(localInput,current.id,miss&&!starred&&!filtered&&document.activeElement===localInput);
      if(!miss)return;
      const allowed=starred?id=>window.guideState.isStarred?.(id):filtered?id=>{
        const anchor=document.querySelector('#topics a[href="#'+CSS.escape(id)+'"]');
        return anchor&&!anchor.hidden;
      }:null;
      const old=styles?.querySelector('p')||document.getElementById('empty');
      if(old)old.hidden=true;
      if(area.id==='results')area.replaceChildren();
      suggest(local,raw,{scope:current.id,allowed});
      const all=make('button','vr-search-everywhere','Search all guides');
      all.onclick=()=>{open();input.value=raw;display()};
      local.append(all);
    }
    const count=document.getElementById('count');
    new MutationObserver(refreshLocal).observe(count,{childList:true});
    if(localInput.value)refreshLocal();
    localInput.addEventListener('keydown',event=>{
      if(event.key!=='Enter'||event.isComposing)return;
      const first=local.querySelector('a');
      if(first){event.preventDefault();event.stopImmediatePropagation();first.click()}
    },true);
    local.addEventListener('click',event=>{
      const a=event.target.closest('a[data-local-topic]');
      if(!a||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      localInput.value='';
      localInput.dispatchEvent(new Event('input',{bubbles:true}));
      if(a.hash===location.hash&&browse?.getAttribute('aria-expanded')==='true')browse.click();
    });
  }
  function display() {
    reviewing=false;
    updateReview();
    pending.delete(input);
    const query = normalize(input.value);
    const words = query.split(' ');
    const fragment = document.createDocumentFragment();
    if (!query) {
      for(const subject of subjects){
        if(!subject.items.length)continue;
        fragment.append(make('strong','',subject.title));
        for (const g of subject.items) {
          const a = link(g.title,g);
          a.append(make('small','',g.items.length+' topics'));
          fragment.append(a);
        }
      }
      const recent = historyItems().filter(t=>t.guide!==current || t.id!==(location.hash.slice(1)||current.items[0]?.[0]));
      if (recent.length) fragment.append(make('strong','','Recently viewed'),...recent.map(topicLink));
      status.textContent = topics.length+' topics across '+guides.length+' guides';
    } else {
      const matched = guides.filter(g => words.every(w=>normalize(g.title).includes(w)));
      const direct = g=>normalize(g.title).includes(query)||normalize(g.label)===query;
      // Preserve direct guide shortcuts. Loose matches across a guide title
      // come after exact concepts, e.g. “design systems” in Web design.
      for (const g of matched.filter(direct)) fragment.append(link(g.title+' · Guide',g));
      const hits = [];
      for (const t of topics) {
        const score = t.name===query ? 0 : t.entry===query ? 1 : t.category===query ? 2 :
          t.name.startsWith(query) ? 3 : t.name.includes(query) ? 4 :
          words.every(w=>t.name.includes(w)) ? 5 :
          words.every(w=>t.name.includes(w)||t.tags.includes(w)) ? 6 : -1;
        if (score>=0) hits.push({t,score});
      }
      hits.sort((a,b)=>a.score-b.score);
      // Keep short searches responsive even when they match thousands of topics.
      const rows=[...hits.filter(h=>h.score<3),...matched.filter(g=>!direct(g)),...hits.filter(h=>h.score>=3)];
      let cursor=0;
      function batch(parent){
        const stop=Math.min(cursor+60,rows.length);
        for(;cursor<stop;cursor++){
          const hit=rows[cursor];
          parent.append(hit.t?topicLink(hit.t):link(hit.title+' · Guide',hit));
        }
        if(cursor<rows.length){
          const more=make('button','vr-more','Show more results · '+(rows.length-cursor)+' left');
          more.onclick=()=>{
            const next=document.createDocumentFragment();
            batch(next);
            const first=next.firstElementChild;
            more.replaceWith(next);
            first.focus();
          };
          parent.append(more);
        }
      }
      batch(fragment);
      const empty=!hits.length&&!matched.length;
      markMiss(input,'all',empty);
      if(empty||(!matched.length&&hits.length<=8&&hits[0].score>=4)){
        suggest(fragment,input.value,{empty,exclude:new Set(hits.map(h=>h.t.key))});
      }
      status.textContent = hits.length+' matching topic'+(hits.length===1?'':'s')+
        (matched.length ? ' · '+matched.length+' guide'+(matched.length===1?'':'s') : '');
    }
    results.replaceChildren(fragment);
    results.scrollTop=0;
  }
  function open(focus=true) {
    if (browse?.getAttribute('aria-expanded')==='true') browse.click();
    input.value='';
    display();
    const target = focus ? input : results.querySelector('[aria-current]') || results.querySelector('a');
    target.autofocus = true;
    dialog.showModal();
    target.focus();
    target.autofocus = false;
  }
  search.onclick=()=>open();
  switcher.onclick=()=>open(false);
  const find = document.getElementById('vr-find');
  if (find) {
    find.innerHTML=glass+'<span>Search all '+topics.length+' topics</span><kbd>/</kbd>';
    find.onclick=()=>open();
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  input.oninput=display;
  dialog.addEventListener('click',event=>{
    if (event.target===dialog) {
      const rect=dialog.getBoundingClientRect();
      if (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close();
    }
    const a=event.target.closest('a');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    dialog.close();
  });
  bar.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if (a?.hasAttribute('aria-current') && current && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      window.scrollTo(0,0);
    }
  });
  results.addEventListener('click',event=>{
    const a=event.target.closest('a');
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (a.hasAttribute('aria-current')||a.getAttribute('href').startsWith('#')) {
      if (a.hasAttribute('aria-current')||a.hash===location.hash) event.preventDefault();
      window.scrollTo(0,0);
    }
  });
  dialog.addEventListener('keydown',event=>{
    event.stopPropagation();
    if (event.key==='Escape') {event.preventDefault();dialog.close();return;}
    if (event.key==='Enter' && !reviewing && event.target===input && input.value.trim()) {
      event.preventDefault();
      results.querySelector('a')?.click();
    }
    if (!['ArrowDown','ArrowUp'].includes(event.key)||event.target===review) return;
    event.preventDefault();
    const nodes=[input,...results.querySelectorAll('a,button:enabled')];
    const next=nodes.indexOf(document.activeElement)+(event.key==='ArrowDown'?1:-1);
    nodes[(next+nodes.length)%nodes.length].focus();
  });
  document.addEventListener('keydown',event=>{
    if (event.defaultPrevented||event.altKey||document.querySelector('dialog[open]')) return;
    const key=event.key.toLowerCase();
    if (((event.ctrlKey||event.metaKey)&&key==='k') ||
      (key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.target.closest('input,textarea,select,[contenteditable]'))) {
      event.preventDefault();
      open();
    }
  });
})();
