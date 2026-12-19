// Shared by the library landing page and every guide. No requests or server needed.
(() => {
  'use strict';
  const guides = window.referenceGuides;
  const bar = document.getElementById('vr-bar');
  const current = guides.find(g => g.id === bar.dataset.guide);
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
    const grid=document.querySelector('.vr-grid');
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
      card.querySelector('h2').before(make('span','vr-count',guide.items.length+' topics'));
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
    const topic = byKey.get(current.id+'/'+(location.hash.slice(1) || current.items[0][0]));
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
  dialog.append(status);
  document.body.append(dialog);
  const topicLink = t => {
    const a = link(t.label,t.guide,t.id);
    a.append(make('small','',t.guide.label+' · '+t.group));
    return a;
  };
  function display() {
    const query = normalize(input.value);
    const words = query.split(' ');
    const fragment = document.createDocumentFragment();
    if (!query) {
      fragment.append(make('strong','','All guides'));
      for (const g of guides) {
        const a = link(g.title,g);
        a.append(make('small','',g.items.length+' topics'));
        fragment.append(a);
      }
      const recent = historyItems().filter(t=>t.guide!==current || t.id!==(location.hash.slice(1)||current.items[0][0]));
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
      for (const hit of hits) if(hit.score<3)fragment.append(topicLink(hit.t));
      for (const g of matched.filter(g=>!direct(g))) fragment.append(link(g.title+' · Guide',g));
      for (const hit of hits) if(hit.score>=3)fragment.append(topicLink(hit.t));
      if (!hits.length && !matched.length) {
        fragment.append(make('p','','No matches. Try a shorter term, or clear the search to browse all guides.'));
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
    if (event.key==='Enter' && event.target===input && input.value.trim()) {
      event.preventDefault();
      results.querySelector('a')?.click();
    }
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const nodes=[input,...results.querySelectorAll('a')];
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
