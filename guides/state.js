// Each guide owns its data, including when a browser isolates individual file URLs.
window.guideState = (() => {
  'use strict';
  const get = id => document.getElementById(id);
  const name = get('vr-bar').dataset.guide;
  const key = 'visual-references.guide.v1.' + name;
  const test = new URLSearchParams(location.search).has('check');
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const number = (v, min, max, fallback) => Number.isFinite(v) && v >= min && v <= max ? v : fallback;
  const flag = (v, fallback=false) => typeof v === 'boolean' ? v : fallback;
  const speed = v => ['.25','.5','1','2'].includes(v) ? v : '1';
  const mode = (v, fallback) => ['before','after','compare'].includes(v) ? v : fallback;
  function read() {
    if (test) return {};
    try { return obj(JSON.parse(localStorage.getItem(key))); }
    catch { return {}; }
  }
  const saved = read();
  const records = obj(saved.records);
  const record = id => obj(records[id]);
  let sameTopic = false;
  // Each guide visit owns one history entry. Renderers that already selected
  // the topic only need to update the address, without firing hashchange.
  function setTopic(id) {
    const hash = '#' + id;
    if (location.hash === hash) return;
    try { history.replaceState(history.state,'',hash); }
    catch { location.replace(hash); }
  }
  function resume(items, drafts) {
    const ids = new Set(items.map(item=>item.id));
    const requested = location.hash.slice(1);
    if (!requested && ids.has(saved.topic)) setTopic(saved.topic);
    // Let the browser send hashchange for links, including search results.
    // Cross-guide links, downloads and opening another tab keep native behavior.
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.target || link.hasAttribute('download') ||
          !ids.has(link.hash.slice(1))) return;
      event.preventDefault();
      if (location.hash !== link.hash) location.replace(link.hash);
    });
    sameTopic = ids.has(saved.topic) && saved.topic === location.hash.slice(1);
    for (const id of ids) {
      const text = record(id).draft;
      if (typeof text==='string') drafts.set(id,text);
    }
    const include = get('attach') || get('include');
    include.checked = flag(saved.include,include.checked);
    if (sameTopic && typeof saved.query==='string') get('query').value=saved.query;
    return sameTopic;
  }
  // Accept known keys and legal slider values only. Ignore obsolete fields after a catalogue edit.
  function sliders(fields, values) {
    return Object.fromEntries(fields.map(([key,,min,max,step,base])=>{
      const n = number(values?.[key],min,max,base);
      const ticks = (n-min)/step;
      return [key,Math.abs(ticks-Math.round(ticks))<1e-6 ? n : base];
    }));
  }
  let favorites;
  function restoreStyles(items, drafts, stars, art=false) {
    favorites=stars;
    const resumeHere=resume(items,drafts);
    const values=(item,raw)=>item.fields.map((f,i)=>{
      const key=item.keys?.[i] ?? f[0];
      const min=art?0:f[1], max=art?100:f[2], step=art?1:f[4], base=art?f[1]:f[3];
      const n=number(raw?.[key],min,max,base);
      return Math.abs((n-min)/step-Math.round((n-min)/step))<1e-6?n:base;
    });
    for(const item of items) {
      const r=record(item.id);
      if(r.star===true) stars.add(item.id);
      item.values=values(item,r.values);
    }
    const pinned=items.find(item=>item.id===saved.pin?.id);
    return {
      here:resumeHere,
      starred:resumeHere && saved.starred===true,
      pin:pinned ? {item:pinned,values:values(pinned,saved.pin.values)} : null
    };
  }
  const keyed=(item,values)=>Object.fromEntries(item.fields.map((f,i)=>[item.keys?.[i]??f[0],values[i]]));
  function styles(items,stars,pin,art=false) {
    const entries={};
    for (const item of items) {
      const changed=item.values.some((v,i)=>v!==item.fields[i][art?1:3]);
      if(changed || stars.has(item.id)) entries[item.id]={
        values:changed ? keyed(item,item.values) : undefined,star:stars.has(item.id)
      };
    }
    return {records:entries,pin:pin ? {id:pin.item.id,values:keyed(pin.item,pin.values)} : null};
  }
  function bind(drafts, snapshot) {
    if (test) return;
    let saving=true,timer;
    const message=document.createElement('span');
    const clear=document.createElement('button');
    clear.textContent='Clear saved guide';
    const panel=document.createElement('div');
    panel.className='vr-saving';
    panel.append(message,clear);
    get('others').after(panel);
    clear.onclick=()=>{
      if (!confirm('Clear this guide’s saved settings, comparisons, stars and skill instruction edits in this browser?')) return;
      try {
        localStorage.removeItem(key);
        saving=false;
        location.reload();
      } catch { unavailable(); }
    };
    function unavailable(){
      message.textContent='Changes could not be saved. Check browser storage permissions and available space.';
      if (!panel.classList.contains('vr-warning')) {
        panel.classList.add('vr-warning');
        panel.setAttribute('role','alert');
        get('vr-bar').after(panel);
      }
    }
    const families=get('families')||get('library');
    const notes=[...document.querySelectorAll('main details.notes')];
    if (sameTopic) {
      notes.forEach((node,i)=>node.open=flag(saved.notes?.[i]));
      if (Number.isFinite(saved.rail)) families.scrollTop=saved.rail;
      if (saved.scroll>0) window.scrollTo(0,saved.scroll);
    }
    // Merge edits by topic so a second open tab doesn't discard unrelated experiments.
    const serialize=map=>new Map(Object.entries(map).map(([id,value])=>[id,JSON.stringify(value)]));
    let prior=serialize(records);
    function save() {
      clearTimeout(timer);
      if (!saving) return;
      try {
        const {records:entries,...state}=snapshot();
        for(const [id,draft] of drafts) (entries[id]??={}).draft=draft;
        const next=serialize(entries);
        const merged=obj(read().records);
        for(const id of prior.keys()) if(!next.has(id)) delete merged[id];
        for(const [id,value] of next) if(prior.get(id)!==value) merged[id]=entries[id];
        const data={...state,records:merged,scroll:window.scrollY,rail:families.scrollTop,
          query:get('query').value,include:(get('attach')||get('include')).checked,
          notes:notes.map(node=>node.open)};
        localStorage.setItem(key,JSON.stringify(data));
        prior=next;
        if (panel.classList.contains('vr-warning')) {
          panel.classList.remove('vr-warning');panel.removeAttribute('role');get('others').after(panel);
        }
        message.textContent='Settings and skill instruction edits saved in this browser.';
      } catch { unavailable(); }
    }
    function schedule(){clearTimeout(timer);timer=setTimeout(save,160);}
    for (const event of ['input','change','click','pointerup','keyup','toggle','scroll'])
      document.addEventListener(event,schedule,true);
    window.addEventListener('hashchange',schedule);
    window.addEventListener('pagehide',save);
    window.addEventListener('pageshow',e=>{if(e.persisted)schedule()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
    save();
  }
  return {saved,record,number,flag,mode,speed,sliders,setTopic,resume,restoreStyles,styles,bind,
    isStarred:id=>favorites?.has(id)===true};
})();
