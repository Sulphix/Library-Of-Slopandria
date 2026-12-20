// Real focus, DOM attributes and native controls. No screen-reader impersonation.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,stop,clamp,walks,wc,apg,mdn}=g.workshop;
const wai='https://www.w3.org/WAI/';
const keyboard=['W3C APG · Keyboard interface',wai+'ARIA/apg/practices/keyboard-interface/'];
const tabs=apg('tabs','Tab lists and panels');
const names=['W3C APG · Names and descriptions',wai+'ARIA/apg/practices/names-and-descriptions/'];
const count=range('Open routes',2,5,3,'','Each open route has a separate panel.');
const places=['Pier','Ridge','Lake','Dunes','Valley'];
const routes=['South pier','Beacon ridge','Juniper lake','West dunes','Cedar valley'];
const tablist=(prefix,ids,selected)=>`<div role="tablist" aria-label="Open routes" class="wx-row">${ids.map(i=>button('t'+i,places[i],`role="tab" aria-selected="${selected===i}" tabindex="${selected===i?0:-1}" aria-controls="${prefix}panel${i}" id="${prefix}tab${i}"`)).join('')}</div>
  ${ids.map(i=>`<div class="wx-tile" role="tabpanel" tabindex="0" id="${prefix}panel${i}" aria-labelledby="${prefix}tab${i}" ${i!==selected?'hidden':''}><strong>${routes[i]}</strong> · ${[2,5,8,4,7][i]} km</div>`).join('')}`;
function rove(list,index,move=true){
  list.forEach((b,j)=>b.tabIndex=j===index?0:-1);
  if(move)list[index].focus();
}
function neighbor(key,start,n){
  return ({Home:0,End:n-1,ArrowRight:(start+1)%n,ArrowLeft:(start+n-1)%n})[key];
}

const focus=group('Focus and selection');
focus({
  id:'tab-activation',title:'Manual vs automatic tabs',fields:[
    pick('Activation','On Enter or Space|On focus',0,'Move through the strip without committing, or load on each move.'),count,
    range('Panel delay',0,1200,450,' ms','Simulate fetching an uncached panel.',50)],
  refs:[tabs,wc('on-focus','On focus')],related:['tabs','response-time'],
  why:'A manual tab strip lets someone cross several labels with the arrow keys while keeping the current panel open. Only a deliberate selection starts the next load.',
  watch:'Focus Pier. Press Right twice, then Enter. Compare the request count with activation on focus.',
  limit:'When every panel is ready immediately, requiring an extra key can slow down a quick comparison.',
  apply:'Use manual activation for slow panels. Keep names and arrow order stable. Let Enter, Space or a click select the focused tab.',
  check:'Delay a panel. Arrow past it without loading, activate the next panel and verify only that panel appears. Tab should leave the strip.',
  note:['Does moving focus need to fetch data?','W3C recommends automatic activation when the new panel appears without noticeable delay. In this example the initial panel is already available. Switching cancels the previous timer. Latency and request counts here are synthetic.']
},({v:[auto,n,lag],prefix,box,all,show})=>{
  let active=0,at=0,calls=0,timer;
  box.innerHTML=tablist(prefix,Array.from({length:n},(_,i)=>i),0)+`<small>${auto?'Moving focus opens a panel.':'Arrows explore. Enter or Space opens.'} · ${lag} ms per load</small>`;
  const strip=all('[role=tab]'),panels=all('[role=tabpanel]');
  const report=()=>show('Open · '+places[active]+'   /   '+calls+' requests','Tab stop · '+places[at]+'   /   panel '+(timer?'loading':'ready'));
  function choose(i){
    if(i===active)return report();
    active=i;calls++;clearTimeout(timer);timer=null;
    strip.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);panels[j].hidden=j!==i;panels[j].removeAttribute('aria-busy')});
    panels[i].textContent='Loading '+routes[i]+'…';panels[i].setAttribute('aria-busy','true');
    const ready=()=>{timer=null;panels[i].removeAttribute('aria-busy');panels[i].textContent=routes[i]+' · '+[2,5,8,4,7][i]+' km';report()};
    if(lag)timer=setTimeout(ready,lag);else ready();
    report();
  }
  strip.forEach((b,i)=>{
    b.onfocus=()=>{at=i;rove(strip,i,false);if(auto)choose(i);else report()};
    b.onclick=()=>{b.focus();choose(i)};
    b.onkeydown=e=>{
      const next=neighbor(e.key,i,n);
      if(next!==undefined){stop(e);strip[next].focus()}
    };
  });
  box.querySelector('[role=tablist]').addEventListener('focusout',e=>{
    if(!strip.includes(e.relatedTarget)){at=active;rove(strip,active,false);report()}
  });
  report();
  return {dispose:()=>clearTimeout(timer)};
});

focus({
  id:'close-tab',title:'Focus after closing a tab',fields:[count,
    pick('Open at','First|Middle|Last',1,'Try a tab with and without a neighbor to its right.'),
    pick('When empty','Add route|Restore all',0,'Choose the next logical task after the last tab closes.')],
  refs:[tabs,keyboard],related:['undo','order'],
  why:'A predictable destination for focus lets a keyboard user keep working when the control they were using disappears.',
  watch:'Focus a route tab. Press Delete repeatedly. Follow the focus ring when there is no tab on the right, then no tab at all.',
  limit:'Closing an unsaved document may require a separate save or discard decision. These panels hold no edits.',
  apply:'On close, move focus to the next surviving tab or the previous one at the end. Preserve the remaining order and provide a logical empty-state action.',
  check:'Close first, middle, last and only tabs with Delete and the visible button. Verify focus, active panel and remaining IDs after each close.',
  note:['Where should the cursor land after removal?','The APG tabs pattern treats Delete as optional. Its example focus rule follows the remaining sequence. Closing the final tab requires an explicit destination outside the vanished tab set.']
},({v:[n,pos,restore],box,prefix,all,action,show})=>{
  const initial=Array.from({length:n},(_,i)=>i);
  let ids=initial.slice(),at=[0,Math.floor(n/2),n-1][pos];
  function paint(move=false){
    const current=ids[at];
    box.innerHTML=(ids.length?tablist(prefix,ids,current)+`<div class="wx-row">${button('drop','Close '+places[current])}</div>`:'<p>No open routes.</p>')+
      `<small>Last close → ${restore?'Restore all':'Add route'}</small>`+button('start',restore?'Restore all':'Add route',ids.length===n?'disabled':'');
    const list=all('[role=tab]');
    function drop(){ids.splice(at,1);at=Math.max(0,Math.min(ids.length-1,at));paint(true)}
    if(ids.length)action('drop').onclick=drop;
    list.forEach((b,i)=>{
      b.onclick=()=>{at=i;paint(true)};
      b.onkeydown=e=>{
        if(e.key==='Delete'){stop(e);drop();return}
        const next=neighbor(e.key,i,list.length);
        if(next!==undefined){stop(e);at=next;paint(true)}
      };
    });
    action('start').onclick=()=>{
      const next=initial.find(i=>!ids.includes(i));
      if(restore)ids=initial.slice();else ids.push(next);
      at=ids.indexOf(next);paint(true);
    };
    if(move)(list[at]||action('start')).focus();
    show(ids.length?places[current]+' open':'Choose a new route','Remaining IDs · '+(ids.join(', ')||'none')+'   /   target · '+(list[at]?.textContent||action('start').textContent));
  }
  paint();
});

focus({
  id:'multi-listbox',title:'Multi-select listbox',fields:[
    range('Available walks',4,8,5,'','Try more options than fit in the viewport.'),
    pick('Initial selection','Empty|First|First and last',1,'An arrow move need not erase earlier choices.')],
  refs:[apg('listbox','Multiple selection'),keyboard],related:['reorder-listbox','mixed-checkbox'],
  why:'Separate the active row from the checked set and people can visit several options without holding a modifier or losing earlier choices.',
  watch:'Press Down twice. Space toggles a row. Move farther, then press Shift+Space to add a range from your last selection.',
  limit:'A listbox flattens the contents of each option. For rows with links or other controls use a grid or a list of independent controls.',
  apply:'Create a labelled multi-select listbox with a single Tab stop. Preserve selected options during arrow navigation and explain the range shortcut.',
  check:'Navigate without modifiers, toggle with Space, extend with Shift+Space and try a letter. Check aria-selected for every row and the focus target on re-entry.',
  note:['Which item is active, and which belong to the set?','The APG describes two selection models. Here arrows move focus, Space toggles selection and the optional Shift+Space selects a contiguous range. When there is no anchor it starts a new selection.']
},({v:[n,preset],box,one,all,show})=>{
  const selected=new Set(preset===2?[0,n-1]:preset?[0]:[]);
  let at=0,anchor=preset?0:null;
  box.innerHTML=`<div class="wx-stack" role="listbox" aria-label="Walk shortlist" aria-multiselectable="true">${walks.slice(0,n).map((w,i)=>`<div class="wx-tile" role="option" tabindex="${i?-1:0}">${w}</div>`).join('')}</div>
    <div class="wx-row">${button('all','Select all')}${button('clear','Clear all')}</div>`;
  const list=all('[role=option]');
  function paint(){
    list.forEach((b,j)=>{b.setAttribute('aria-selected',selected.has(j));b.innerHTML=`<span aria-hidden="true">${selected.has(j)?'✓':'○'}</span> ${walks[j]}`});
    show(selected.size+' chosen · '+([...selected].sort().map(i=>walks[i]).join(', ')||'none'),'Active · '+walks[at]+'   /   anchor · '+(anchor===null?'none':walks[anchor]));
  }
  function toggle(i,extend){
    if(extend&&anchor!==null){
      for(let j=Math.min(anchor,i);j<=Math.max(anchor,i);j++)selected.add(j);
    }else if(selected.has(i)){selected.delete(i);if(anchor===i)anchor=null}
    else {selected.add(i);anchor=i}
    paint();
  }
  list.forEach((b,i)=>{
    b.onfocus=()=>{at=i;rove(list,i,false);paint()};
    b.onclick=e=>{b.focus();toggle(i,e.shiftKey)};
    b.onkeydown=e=>{
      if(e.key===' '){stop(e);toggle(i,e.shiftKey);return}
      let next=({ArrowUp:Math.max(i-1,0),ArrowDown:Math.min(i+1,n-1),Home:0,End:n-1})[e.key];
      if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[a-z]$/i.test(e.key)){
        for(let j=1;j<=n;j++)if(walks[(i+j)%n][0].toLowerCase()===e.key.toLowerCase()){next=(i+j)%n;break}
      }
      if(next!==undefined){stop(e);list[next].focus()}
    };
  });
  one('[data-do=all]').onclick=()=>{list.forEach((_,i)=>selected.add(i));anchor=0;paint()};
  one('[data-do=clear]').onclick=()=>{selected.clear();anchor=null;paint()};
  one('[role=listbox]').addEventListener('focusout',e=>{
    if(!list.includes(e.relatedTarget)){at=Math.min(...selected,n);if(at===n)at=0;rove(list,at,false);paint()}
  });
  paint();
});

focus({
  id:'toolbar-radio',title:'Radio choices in a toolbar',fields:[
    pick('Container','Standalone group|Toolbar',1,'Standalone arrows select. Toolbar arrows travel between tools.'),
    pick('Initial map','Trails|Terrain|Transit',0,'Start with one checked radio.')],
  refs:[apg('radio','Radios in toolbars'),apg('toolbar','Toolbar navigation')],related:['toolbar','radio'],
  why:'In a toolbar the same arrow key must pass through several commands. Moving through radio options without applying each one leaves the current map intact.',
  watch:'Arrow past Terrain toward Print. In the toolbar, press Space to change the map. Compare the standalone group.',
  limit:'A custom toolbar adds a keyboard convention. A short set of independent choices can use native radios.',
  apply:'Let arrows traverse all controls in the toolbar without changing the radio choice. Keep one selected value and use Space to commit.',
  check:'Move both ways across the radio group into adjacent commands. Verify one toolbar Tab stop and a stable checked state until activation.',
  note:['Why does Right mean something different here?','The APG distinguishes radios inside a toolbar from a standalone radio group. Standalone arrows move and check together. A toolbar reserves arrows for movement between all its tools.']
},({v:[bar,chosen],box,all,one,show})=>{
  const labels=['Trails','Terrain','Transit'];
  let at=chosen;
  box.innerHTML=`<div class="wx-row" ${bar?'role="toolbar" aria-label="Map controls"':''}>
   ${bar?button('home','Overview'):''}
   <div role="radiogroup" aria-label="Map layer" class="wx-row">${labels.map((s,i)=>button(i,s,'role="radio"')).join('')}</div>
   ${bar?button('print','Print'):''}</div><div class="wx-land"></div>`;
  const list=all('button'),radios=all('[role=radio]');
  function paint(event=''){
    radios.forEach((b,j)=>{b.setAttribute('aria-checked',j===chosen);b.innerHTML='<span aria-hidden="true">'+(j===chosen?'● ':'○ ')+'</span>'+labels[j]});
    one('.wx-land').innerHTML=`<div class="wx-note">${['Trails · Cedar footpath','Terrain · Contours every 10 m','Transit · Bus 14 to Pier'][chosen]}</div>`;
    show(event||'Active map · '+labels[chosen],(bar?'Toolbar':'Standalone')+'   /   Tab stop · '+list[at].textContent+'   /   checked · '+labels[chosen]);
  }
  list.forEach((b,i)=>{
    b.onfocus=()=>{at=i;rove(list,at,false);paint()};
    b.onclick=()=>{b.focus();if(radios.includes(b)){chosen=radios.indexOf(b);paint()}else paint(b.textContent+' preview · '+labels[chosen])};
    b.onkeydown=e=>{
      const key=!bar&&e.key==='ArrowDown'?'ArrowRight':!bar&&e.key==='ArrowUp'?'ArrowLeft':e.key;
      const next=neighbor(key,i,list.length);
      if(next!==undefined){stop(e);if(!bar)chosen=next;list[next].focus();paint()}
    };
  });
  if(bar)at=0;
  rove(list,at,false);paint();
});


focus({
  id:'menubar',title:'Application menu bar',fields:[
    range('Commands per menu',2,4,3,'','Each command group keeps its own children.'),
    pick('Arrow movement','Stop at ends|Wrap',1,'Compare the first and last command.')],
  refs:[apg('menubar','Menu and menubar'),['W3C · Application menus',wai+'tutorials/menus/application-menus/']],
  related:['actions-menu','safety-cones'],
  why:'A persistent menu bar lets someone move between command groups with Left and Right, then use Up and Down to choose a command within one group.',
  watch:'Focus File. Press Down, Right and End. Escape returns to the parent. Tab leaves the menu bar.',
  limit:'A list of site links rarely needs desktop-style arrow keys. This pattern adds key handling and focus management.',
  apply:'Build a keyboard command bar for related editing actions. Keep a single top-level Tab stop and expose which submenu is expanded.',
  check:'Test arrow travel, first and last items, a command, Escape, Tab and Shift+Tab. Check focus returns to the correct parent and hidden commands are unreachable.',
  note:['What owns the keyboard while a menu is open?','The APG distinguishes a persistent menubar from a popup menu. This example wraps or clamps arrow movement. A leaf command records a local action. It never writes a file or modifies the clipboard.']
},({v:[n,wrap],box,action,all,one,show,prefix})=>{
  const labels=['File','Edit','View'],groups=[['New','Open','Save','Print'],['Undo','Redo','Cut','Paste'],['List','Grid','Split','Full']];
  let at=0,expanded=false,last='No command chosen';
  box.innerHTML=`<div class="wx-row" role="menubar" aria-label="Plan commands">${labels.map((s,i)=>button(i,s,`role="menuitem" id="${prefix}m${i}" aria-haspopup="menu" aria-expanded="false" tabindex="${i?-1:0}"`)).join('')}</div>
    <div role="menu" class="wx-stack" hidden></div><small>${n} commands per menu · ${wrap?'Wrap around':'Stop at ends'}</small>${button('outside','Return to plan')}`;
  const parents=all('[role=menubar] button'),menu=one('[role=menu]');
  const advance=(i,d,m)=>wrap?(i+m+d)%m:clamp(i+d,0,m-1);
  function paint(){show(last,'Group · '+labels[at]+'   /   '+(expanded?'active command · '+document.activeElement.textContent:'closed'))}
  function close(move=false){
    expanded=false;menu.hidden=true;
    parents.forEach(b=>b.setAttribute('aria-expanded','false'));
    if(move)parents[at].focus();
    paint();
  }
  function open(i,row=0){
    close();at=i;expanded=true;rove(parents,at,false);
    menu.setAttribute('aria-labelledby',parents[i].id);
    menu.hidden=false;
    menu.innerHTML=groups[i].slice(0,n).map((cmd,j)=>button('cmd'+j,cmd,'role="menuitem" tabindex="-1"')).join('');
    parents[i].setAttribute('aria-expanded','true');
    const children=all('[role=menu] button');
    children.forEach((b,j)=>{
      b.onfocus=paint;
      b.onclick=()=>{last=labels[i]+' → '+groups[i][j]+' · preview';close(true)};
      b.onkeydown=e=>{
        if(e.key==='Escape'){stop(e);close(true);return}
        if(e.key==='Tab'){close(true);return}
        if(['ArrowLeft','ArrowRight'].includes(e.key)){stop(e);open(advance(i,e.key==='ArrowLeft'?-1:1,parents.length));return}
        const row=({ArrowDown:advance(j,1,n),ArrowUp:advance(j,-1,n),Home:0,End:n-1})[e.key];
        if(row!==undefined){stop(e);children[row].focus()}
      };
    });
    children[row].focus();
  }
  parents.forEach((b,i)=>{
    b.onfocus=()=>{at=i;rove(parents,at,false);paint()};
    b.onclick=()=>{if(b.getAttribute('aria-expanded')==='true')close(true);else open(i)};
    b.onkeydown=e=>{
      if(['ArrowDown','ArrowUp'].includes(e.key)){stop(e);open(i,e.key==='ArrowDown'?0:n-1);return}
      if(e.key==='Escape'&&expanded){stop(e);close(true);return}
      const next=({ArrowRight:advance(i,1,3),ArrowLeft:advance(i,-1,3),Home:0,End:2})[e.key];
      if(next!==undefined){stop(e);close();parents[next].focus()}
    };
  });
  box.addEventListener('focusout',e=>{if(expanded&&e.relatedTarget&&!menu.contains(e.relatedTarget)&&!parents.includes(e.relatedTarget))close()});
  box.addEventListener('pointerdown',e=>{if(expanded&&!e.target.closest('[role=menu],[role=menubar]'))close()});
  action('outside').onclick=()=>{last='Plan active';close()};paint();
});

focus({
  id:'article-feed',title:'Keyboard access in a growing feed',fields:[
    range('Articles per batch',2,5,3,'','Move onto the final loaded article for the next batch.'),
    pick('Total count','Unknown|Known',0,'Expose an unknown size as −1 until the feed ends.')],
  refs:[apg('feed','Article feed'),wc('focus-order','Focus order')],related:['pagination','skip-links'],
  why:'Loading at the reading position lets a keyboard user reach new articles without a wheel. Dedicated exits let them get past a long feed.',
  watch:'Focus an article and press Page Down. Follow the loaded count. Ctrl+End jumps past the feed and Ctrl+Home goes before it.',
  limit:'Page keys can conflict with browsing commands. For a finite catalogue, visible pagination may be easier to revisit and share.',
  apply:'Expose named articles and position in a feed. Keep the current article mounted when appending. Provide a visible route past the feed.',
  check:'Move through two load boundaries by keyboard and scrolling. Verify positions, unknown and final totals, stable focus, busy state and exits in both directions.',
  note:['How does someone reach the next batch without scrolling?','The APG suggests Page Down and Page Up inside a feed. This finite twelve-article example also offers a skip and a load button. The batch is synchronous, so aria-busy is cleared before the next input. Test the actual assistive technology combination you support.']
},({v:[batch,known],box,action,one,all,show,prefix})=>{
  let loaded=0,at=-1;
  box.innerHTML=`<div class="wx-row">${button('skip','Skip updates')}${button('load','Load more')}</div>
   <div role="feed" aria-label="Trail notices" class="wx-stack" style="max-height:230px;overflow:auto;padding:6px"></div>
   ${button('end','Back to updates')}`;
  const feed=one('[role=feed]');
  const report=()=>show(loaded+' notices loaded'+(loaded===walks.length?' · end of feed':''),'Batch '+batch+'   /   position '+(at<0?'—':at+1)+'   /   aria-setsize '+(known||loaded===walks.length?walks.length:-1));
  function load(){
    feed.setAttribute('aria-busy','true');
    const end=Math.min(walks.length,loaded+batch);
    for(let i=loaded;i<end;i++)feed.insertAdjacentHTML('beforeend',`<article tabindex="0" class="wx-tile" aria-posinset="${i+1}" aria-labelledby="${prefix}h${i}" aria-describedby="${prefix}t${i}"><strong id="${prefix}h${i}">${i+1}. ${walks[i]}</strong><small id="${prefix}t${i}">${['Path reopened','Bridge work next week','New trail map'][i%3]}</small></article>`);
    loaded=end;
    all('article').forEach(el=>el.setAttribute('aria-setsize',known||loaded===walks.length?walks.length:-1));
    action('load').setAttribute('aria-disabled',loaded===walks.length);
    feed.setAttribute('aria-busy','false');report();
  }
  function go(i){one('[aria-posinset="'+(i+1)+'"]')?.focus()}
  feed.addEventListener('focusin',e=>{at=+e.target.getAttribute('aria-posinset')-1;if(at+1===loaded&&loaded<walks.length)load();else report()});
  feed.onscroll=()=>{if(feed.scrollHeight-feed.scrollTop-feed.clientHeight<8&&loaded<walks.length)load()};
  feed.onkeydown=e=>{
    if(e.ctrlKey&&['Home','End'].includes(e.key)){stop(e);action(e.key==='End'?'end':'load').focus();return}
    if(e.key==='PageUp'||e.key==='PageDown'){stop(e);go(clamp(at+(e.key==='PageUp'?-1:1),0,walks.length-1))}
  };
  action('skip').onclick=()=>action('end').focus();
  action('end').onclick=()=>go(Math.max(0,at));
  action('load').onclick=()=>{if(loaded<walks.length)load()};
  load();
});

focus({
  id:'scoped-shortcuts',title:'Character shortcut scope',fields:[
    pick('Shortcut','When focused|Modifier required|Off',0,'A character shortcut may collide with typing or speech input.'),
    pick('Action key','B|M|S',0,'The visible hint and event handler use the same key.')],
  refs:[wc('character-key-shortcuts','Character key shortcuts'),keyboard],related:['remapping','input-hints'],
  why:'A single letter can be a command or part of someone’s dictation. Limiting the shortcut to its own focused control prevents ordinary typing elsewhere from firing it.',
  watch:'Focus the bookmark and use its advertised shortcut. Type the same letter in the note, then disable the shortcut and use Space.',
  limit:'Modifier combinations can conflict with browser or assistive commands. Keep a visible action and test the actual keyboard layouts and software.',
  apply:'Scope optional letter shortcuts to the focused control. Let people turn them off or require a modifier. Preserve the visible native action.',
  check:'Try the shortcut, text entry, key repeat and an active composition session. Check an unrelated field never triggers the action and the native button still works.',
  note:['How can people opt out of letter commands?','WCAG 2.2 criterion 2.1.4 allows a way to turn character-only shortcuts off, remap them to include non-character keys or make them active only on component focus. This lab always scopes its listener to one button.']
},({v:[policy,key],box,action,one,show})=>{
  const letter='BMS'[key],combo=policy===2?'':(policy?'Alt+':'')+letter;
  let saved=false;
  box.innerHTML=`<div class="wx-row">${button('save','Bookmark','aria-pressed="false"'+(combo?' aria-keyshortcuts="'+combo+'"':''))}${chip(combo||'Shortcut off')}</div><label>Private practice note<input autocomplete="off" placeholder="Type ${letter} here"></label>`;
  const btn=action('save');
  const paint=event=>{btn.setAttribute('aria-pressed',saved);show(saved?'Bookmarked':'Not bookmarked','Key · '+letter+'   /   '+event+'   /   target · Bookmark')};
  btn.onclick=()=>{saved=!saved;paint('button activated')};
  btn.onkeydown=e=>{
    if(policy===2||e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey!==!!policy||e.key.toUpperCase()!==letter)return;
    stop(e);saved=!saved;paint('shortcut accepted');
  };
  one('input').oninput=()=>paint('typing left alone');paint('ready');
});


const read=group('Accessible context');
read({
  id:'accessible-description',title:'Accessible names and descriptions',fields:[
    pick('Hint source','Visible hint only|Linked description|Included in the label',1,'Compare the same instruction in the name and in a separate description.'),
    pick('Format','Six digits|Three letters|Two letters, four digits',0,'Keep the field purpose stable when its requirements change.')],
  refs:[names,wc('label-in-name','Label in name')],related:['label-name','labels'],
  why:'A short name identifies the field. Linking a separate description to the input also exposes the extra instruction when someone reaches it directly.',
  watch:'Tab into Permit code. Compare the label with the linked hint in the inspector. Use Insert example to see a valid format.',
  limit:'Assistive software can vary how and when it presents a description. A requirement that blocks completion should also remain visible.',
  apply:'Keep the visible label concise. Associate the persistent format requirement with its field through aria-describedby and retain the same name when the format changes.',
  check:'Inspect the browser accessibility tree and tab directly into the field. Verify the name and description separately with a supported screen reader.',
  note:['What should a short name leave out?','APG guidance distinguishes a concise accessible name from supplementary information. The inspector reads the specific label and ID reference in this sample. Actual speech depends on the browser, assistive technology and user preferences.']
},({v:[kind,format],box,action,one,prefix,show})=>{
  const hint=['Enter six digits.','Enter three letters.','Enter two letters followed by four digits.'][format];
  const sample=['304721','FIR','WM2470'][format];
  box.innerHTML=`<label for="${prefix}code">Permit code${kind===2?' · '+hint:''}</label>
    ${kind===2?'':`<small id="${prefix}hint">${hint}</small>`}
    <input id="${prefix}code" autocomplete="off" ${kind===1?'aria-describedby="'+prefix+'hint"':''}>
    ${button('example','Insert example')}`;
  const input=one('input');
  const paint=event=>show(event,'Name · '+input.labels[0].textContent+'\nDescription · '+(input.hasAttribute('aria-describedby')?one('small').textContent:'none linked'));
  action('example').onclick=()=>{input.value=sample;input.focus()};
  input.onfocus=()=>paint('Field focused');input.onblur=()=>paint('Field left');paint('');
});

read({
  id:'descriptive-links',title:'Link purpose out of context',fields:[
    pick('Link words','Details|Details plus hidden name|Route and action',2,'Keep surrounding paragraphs constant.'),
    range('Routes',2,5,3,'','Each route has a different destination.')],
  refs:[wc('link-purpose-in-context','Link purpose in context'),['W3C · Descriptive link text',wai+'WCAG22/Techniques/general/G91']],
  related:['information-scent','label-name'],
  why:'Specific link text lets someone distinguish destinations when scanning links without reading every surrounding paragraph.',
  watch:'Turn on Links only. Find the link to Beacon ridge, then switch to hidden names and inspect the name list.',
  limit:'A list of link names omits useful surrounding context. WCAG 2.4.4 also permits purpose made clear by programmatically associated context.',
  apply:'Name repeated links by action and destination. Keep the visible words in the accessible name and avoid unnecessary duplication.',
  check:'Scan the visible text and a links list separately. Verify each link identifies its actual destination and works with Enter.',
  note:['What survives when the paragraph disappears?','Here each paragraph contains the walk and its link. The practice view removes the surrounding text visually. Its inspector reads the link contents including any visually hidden suffix. Check your actual names with assistive technology.']
},({v:[mode,n],prefix,box,one,all,action,show})=>{
  box.innerHTML=button('list','Links only','aria-pressed="false"')+walks.slice(0,n).map((w,i)=>`<p><span>${w} · ${2+i} km. </span><a href="#${prefix}walk${i}">${mode===2?'View '+w:'Details'+(mode===1?'<span class="wx-clip"> for '+w+'</span>':'')}</a></p>`).join('')+`<div class="wx-note" tabindex="-1" hidden></div>`;
  const rows=all('a'),list=action('list'),details=one('.wx-note');
  const paint=msg=>show(msg,'Link content · '+rows.map(a=>a.textContent).join('  /  '));
  list.onclick=()=>{
    const condensed=list.getAttribute('aria-pressed')==='false';
    list.setAttribute('aria-pressed',condensed);
    all('p>span').forEach(el=>el.classList.toggle('wx-clip',condensed));paint('');
  };
  rows.forEach((a,i)=>a.onclick=e=>{
    stop(e);details.id=prefix+'walk'+i;details.hidden=false;details.textContent=walks[i]+' · '+(i+2)+' km · '+['Coastal','Woodland'][i%2]+' route';
    details.focus();paint('Opened '+walks[i]);
  });
  paint('');
});

read({
  id:'heading-outline',title:'Section headings and hierarchy',fields:[
    pick('Section titles','Repeated|Descriptive',1,'A heading list removes the supporting paragraphs.'),
    pick('Details','Flat sections|Nested sections',1,'A section can contain a narrower topic.'),
    range('Routes',2,4,2,'','Compare the outline as the article grows.')],
  refs:[['W3C · Headings',wai+'tutorials/page-structure/headings/'],wc('headings-and-labels','Headings and labels')],
  related:['hierarchy','skip-links'],
  why:'Heading levels show which details belong together. Distinct names give people recognizable destinations when they jump through the outline.',
  watch:'Pick a heading from the outline. Compare a flat article with nested route details, then repeat with identical titles.',
  limit:'A perfect hierarchy cannot make “More” explain the section. A clear page can also have only one level of sections.',
  apply:'Mark up sections with descriptive headings. Preserve their visual design while using levels that express the parent and child relationships.',
  check:'Review a heading list without paragraphs and jump to each section. Confirm that the visible heading and its level match the content.',
  note:['How can someone skim a page by section?','W3C’s tutorial recommends headings nested by rank and descriptive content. The embedded sample starts at level three to fit this guide. Closing a subsection and returning to a higher level is expected.']
},({v:[named,nested,n],box,all,one,show})=>{
  box.innerHTML=`<label>Jump by heading<select></select></label>`+walks.slice(0,n).map((w,i)=>`<div class="wx-tile">
    <h3 tabindex="-1">${named?w:'Route'}</h3><p>${w} · ${3+i} km</p>
    <h${nested?4:3} tabindex="-1">${named?(nested?'Getting there':'Getting to '+w):'Details'}</h${nested?4:3}>
    <p>Bus ${14+i} from Central.</p></div>`).join('');
  const headings=all('h3,h4'),select=one('select');
  select.innerHTML='<option value="">Choose a section</option>'+headings.map((h,i)=>`<option value="${i}">${h.tagName} · ${h.textContent}</option>`).join('');
  select.onchange=()=>{
    if(select.value==='')return;
    const h=headings[+select.value];h.focus();h.scrollIntoView({block:'nearest'});select.value='';
  };
  show('',headings.map(h=>(h.tagName==='H4'?'   ':'')+h.tagName+'  '+h.textContent).join('\n'));
});

read({
  id:'language-parts',title:'Language changes within a page',fields:[
    pick('Trail notice','Spanish|French|Japanese|Arabic',0,'The surrounding page is in English.'),
    pick('Language metadata','Inherit English|Mark this phrase',1,'The words stay the same while the language attribute changes.')],
  refs:[wc('language-of-parts','Language of parts'),['W3C · Internationalization and localization','https://www.w3.org/International/questions/qa-i18n']],
  related:['rtl','bidi'],
  why:'A language tag can tell a speech engine which pronunciation rules apply to one passage inside a differently written page.',
  watch:'Switch the phrase metadata. Inspect its inherited language. The translated words stay fixed. Toggle the English gloss.',
  limit:'A tag cannot supply a missing voice, translate the message or set its text direction. Check both the language and the reading order.',
  apply:'Tag substantial foreign-language passages with an accurate lang value. Preserve the surrounding page language, original copy and appropriate text direction.',
  check:'Inspect the inherited language on both sides of the passage and inside it. Test voice changes on a supported screen reader with both languages available.',
  note:['What changes without changing the letters?','WCAG 3.1.2 asks that language changes in passages and phrases be determinable. It gives exceptions including proper names and technical terms. Here the local direction is set independently with dir="auto".']
},({v:[i,mark],box,action,one,show})=>{
  const [lang,copy]=[['es','El puente está cerrado.'],['fr','Le pont est fermé.'],['ja','橋は通行止めです。'],['ar','الجسر مغلق.']][i];
  box.innerHTML=`<strong>Notice at the gate</strong><p dir="auto" class="wx-note" ${mark?'lang="'+lang+'"':''}>${copy}</p>
    ${button('translate','English meaning','aria-expanded="false"')}<p hidden>The bridge is closed.</p>`;
  action('translate').onclick=()=>{
    const phrase=one('p:last-child');phrase.hidden=!phrase.hidden;action('translate').setAttribute('aria-expanded',!phrase.hidden);
  };
  show('','Passage language · '+one('.wx-note').closest('[lang]').lang+'   /   expected '+lang+'   /   surrounding '+box.closest('[lang]').lang);
});

read({
  id:'route-title',title:'Page titles after navigation',fields:[
    pick('Tab label','Brand only|Section then brand|Specific page first',2,'Compare what survives at the left of a short tab.'),
    range('Visible characters',8,30,18,'','A simplified clipping budget. Real tabs use available width.')],
  refs:[wc('page-titled','Page titled'),wc('focus-order','Focus order')],related:['current','breadcrumbs'],
  why:'A distinct page title lets someone recognize a destination among similar tabs or history entries. The first words often survive when the end is clipped.',
  watch:'Visit two routes and use Back. Compare the highlighted tab, full simulated document title and keyboard focus.',
  limit:'The practice strip counts characters. Browser fonts, window width and tab behavior vary. A new title alone does not move focus into replaced content.',
  apply:'Update the document title on each meaningful route change and restore it on Back. Keep the product name recognizable and move focus deliberately when replacing the page.',
  check:'Compare two detail tabs, a list view and a Back transition. Verify distinct page titles and a useful focus target after each navigation.',
  note:['Can a page be recognized from the tab strip?','WCAG 2.4.2 addresses a page title that identifies topic or purpose. This mock browser keeps the real guide title and history untouched. The focus move is a separate design choice.']
},({v:[type,width],box,one,action,show})=>{
  const pages=['All walks','Cedar valley','Beacon ridge'];
  const titles=pages.map((p,i)=>type===0?'Waymark':type===1?(i?'Walk details':'Walks')+' · Waymark':p+' · Waymark');
  const history=[0];
  const clip=s=>s.length>width?s.slice(0,width-1)+'…':s;
  function paint(move=false){
    const i=history.at(-1);
    box.innerHTML=`<div class="wx-preview"><div class="wx-stack">${titles.map((s,j)=>`<div class="wx-tile" ${j===i?'data-current':''}>${j===i?'● ':''}${clip(s)}</div>`).join('')}</div>
    ${button('back','Back',history.length<2?'disabled':'')}</div><h3 tabindex="-1">${pages[i]}</h3>
    <div class="wx-row">${pages.map((p,j)=>j===i?'':button(j,p)).join('')}</div>`;
    action('back').onclick=()=>{history.pop();paint(true)};
    pages.forEach((_,j)=>{if(j!==i)action(j).onclick=()=>{history.push(j);paint(true)}});
    if(move)one('h3').focus();
    show('','Simulated title · '+titles[i]+'\nClip at '+width+' characters   /   history depth '+history.length);
  }
  paint();
});

read({
  id:'focus-area',title:'Focus area and state contrast',fields:[
    pick('Indicator','Outside ring|Bottom bar',0,'Compare a full perimeter with one shorter edge.'),
    range('Thickness',1,9,2,'px','A short bar may need more area than a thin outline.'),
    range('Indicator gray',0,225,95,'','Zero is black. Compare the same pixels against white.')],
  refs:[wc('focus-appearance','Focus appearance'),wc('non-text-contrast','Non-text contrast')],related:['focus','control-contrast'],
  why:'A small or faint change is easy to overlook. The area of the changed pixels and the contrast between states are separate checks.',
  watch:'Use a 2 px ring, then a 2 px bottom bar. Increase the bar to 6 px. Move gray from 148 to 149 and inspect the unrounded decision.',
  limit:'This checks the two measurements in a simplified WCAG AAA example. It omits exceptions, neighboring colors, clipping and actual keyboard visibility.',
  apply:'Size the focus indicator by its changed area and contrast between focused and unfocused states. Preserve button size and text legibility.',
  check:'Measure the area relative to a two CSS pixel perimeter and compare the same pixels in both states. Test visible focus separately over the real backgrounds.',
  note:['Can a short line have enough area?','For a 90 by 30 CSS pixel rectangle, WCAG 2.4.13 uses 4 × (90 + 30), or 480 square CSS pixels, as the minimum area. The qualifying change needs at least 3 to 1 contrast. Both examples add a grayscale marker over white outside the control.']
},({v:[bar,t,gray],box,action,one,show})=>{
  const channel=gray/255,L=channel<=.04045?channel/12.92:Math.pow((channel+.055)/1.055,2.4),ratio=1.05/(L+.05);
  const area=bar?90*t:(90+2*t)*(30+2*t)-90*30,ink=`rgb(${gray},${gray},${gray})`;
  box.innerHTML=`<div style="background:white;padding:28px 14px;text-align:center;border-radius:7px">
    <span style="display:inline-grid;place-items:center;width:90px;height:30px;background:#dce7df;color:#163930;position:relative">Open
      <i aria-hidden="true" style="position:absolute;${bar?'top:100%;left:0;width:90px;height:'+t+'px;background:'+ink:'inset:-'+t+'px;border:'+t+'px solid '+ink}"></i>
    </span></div><div class="wx-row">${button('view','Show indicator','aria-pressed="true"')}</div>
    <div class="wx-columns"><div class="wx-tile">${chip(area>=480?'Area met':'Area short',area>=480?'':'wx-warn')}<b class="wx-number">${area} px²</b></div>
    <div class="wx-tile">${chip(ratio>=3?'Contrast met':'Contrast short',ratio>=3?'':'wx-warn')}<b class="wx-number">${ratio.toFixed(3)} ∶ 1</b></div></div>`;
  action('view').onclick=()=>{const marker=one('i');marker.hidden=!marker.hidden;action('view').setAttribute('aria-pressed',!marker.hidden)};
  show('Illustration · '+(area>=480&&ratio>=3?'both measurements met':'revise this marker'),'Area target · 480 px²   /   ratio target · 3 ∶ 1\nGray '+gray+'   /   '+(bar?'90 × '+t:'outer area − button area')+' = '+area);
});
g.pairs.push(
  ['tab-activation','close-tab','Switching or removing a tab?','Compare the separate focus and selection states with the focus destination after removal.'],
  ['accessible-description','descriptive-links','What survives without the paragraph?','Compare an instruction linked to a field with a destination named inside a link.']
);
})();
