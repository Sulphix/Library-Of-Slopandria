// Waymark keyboard experiments. Register without a DOM so the library can index each one.
(() => {
'use strict';
const g=window.guide;
const fields=(label,names,value,hint)=>[label,0,names.split('|').length-1,value,1,'',hint,names.split('|')];
const count=(label,min,max,d,unit='',step=1)=>[label,min,max,d,step,unit,'Adjust the fictional sample.'];
const debug=fields('Debug overlay','Off|On',1,'See the keyboard target, selected value or movement bounds.');
const names=['Cedar valley','Beacon ridge','River bend','Harbor steps','Juniper lake','Stone bridge'];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const pad=x=>String(x).padStart(2,'0');
const keys=e=>{e.preventDefault();e.stopPropagation()};
const btn=(name,attrs='')=>'<button type="button" '+attrs+'>'+name+'</button>';
const apg='https://www.w3.org/WAI/ARIA/apg/patterns/';
let group;
function lab(id,title,source,controls,why,watch,limit,goal,note,work){
  const key='way-'+id;
  g.sources[key]=['W3C APG · '+title,apg+source+'/'];
  const scene={
    render(v){return '<div class="wk"><p>'+watch+'</p><div class="wk-main"></div><div class="wk-echo" role="status"></div><div class="wk-debug" aria-hidden="true"'+(v.at(-1)?'':' hidden')+'></div></div>'},
    wire(body,state,draw,v,prefix){
      const box=body.querySelector('.wk-main'),out=body.querySelector('.wk-echo'),inspector=body.querySelector('.wk-debug');
      const display=(message,detail)=>{if(out.textContent!==message)out.textContent=message;inspector.textContent=detail};
      const one=q=>box.querySelector(q),all=q=>[...box.querySelectorAll(q)];
      work({box,v,prefix,display,one,all});
    }
  };
  const check={
    'tree-view':'Verify one Tab stop, arrow movement through visible rows, branch collapse, type-ahead and the chosen selection policy.',
    'reorder-listbox':'Move the same item to each end with the keyboard and buttons. Verify order, focus, selection and the announced position after each move.',
    'actions-menu':'Open at the first and last command. Check wrapping, Escape and Tab. Activate one action and confirm it runs exactly once.',
    'edit-grid':'Test Enter, F2, invalid numbers, cancellation, both Tab directions and pointer blur. Verify navigation resumes on the intended cell.',
    'calendar-grid':'Test January 31 into both a leap and a common February. Verify the last valid day receives focus and only explicit selection changes the saved date.',
    'mixed-checkbox':'Test zero, some and all checked. Verify the parent state, remembered subset and submitted child values after each step.',
    'dual-slider':'Check both thumb limits, current accessible bounds, numeric entry and the minimum span. Test the narrowest layout with a pointer and a keyboard.',
    'splitter':'Drag and use arrow keys to reach equivalent widths. Collapse and restore twice. Check the reported size and focus after each change.',
    'time-segments':'Check direct entry and step rounding. Move one step across midnight in both directions. Verify the visible time and accessible values agree.'
  };
  const preserve={
    'tree-view':'Keep expansion separate from selection. Preserve the active row when its siblings change.',
    'reorder-listbox':'Keep the moved item selected and focused when its index changes.',
    'actions-menu':'Keep the original trigger in the Tab order and preserve data on dismissal.',
    'edit-grid':'Preserve the last valid value on cancellation. Leave the grid with Tab or Shift+Tab.',
    'calendar-grid':'Preserve the selected date while focus crosses a month boundary.',
    'mixed-checkbox':'Keep the visible parent state in sync after each individual change.',
    'dual-slider':'Hold the opposite thumb still when one reaches its limit.',
    'splitter':'Keep the second pane reachable at both size limits.',
    'time-segments':'Preserve the configured minute increment at day boundaries.'
  };
  g.items.push({id,title,group,fields:[...controls,debug],refs:key,why,watch,limit,prompt:goal+' '+preserve[id],scene,verify:check[id]});
  g.studies.push([id,note[0],key,note[1],watch]);
}
function step(i,n,k,wrap=false){
  if(k==='Home')return 0;
  if(k==='End')return n-1;
  if(k!=='ArrowUp'&&k!=='ArrowDown')return null;
  const j=i+(k==='ArrowUp'?-1:1);
  return wrap?(j+n)%n:clamp(j,0,n-1);
}
function rove(list,i,focus=true){
  list.forEach((b,j)=>b.tabIndex=i===j?0:-1);
  if(focus)list[i]?.focus();
}
function prefixJump(items,first,e){
  if(e.key.length!==1||!/[a-z]/i.test(e.key)||e.ctrlKey||e.altKey||e.metaKey)return null;
  for(let n=1;n<=items.length;n++){
    const i=(first+n)%items.length;
    if(items[i].toLowerCase().startsWith(e.key.toLowerCase()))return i;
  }
  return null;
}
group='Keyboard navigation';
lab('tree-view','Tree view navigation','treeview',[
  fields('Open branches','Neither|Coast|Both',1,'Right opens a branch or enters its first child.'),
  fields('Selection','Enter to select|Follow focus',0,'Separate exploration from activation.')],
  'A hierarchy fits behind a single Tab stop. Right expands a branch, Down moves through visible nodes and Left can return to the parent.',
  'Focus Coast. Press Right, Down and Left. Compare the focus outline with the selected row. Try J to find Juniper in an open branch.',
  'Arrow conventions take practice. A short set of independent links usually needs only a disclosure button and ordinary Tab order.',
  'Implement a keyboard tree with exposed expansion, depth and selection. Check focus after collapsing a branch.',
  ['Which rows count as neighbors?','The APG tree pattern distinguishes focus from selection. Here a branch can itself be selected. Type-ahead searches one letter across visible rows.'],
  ({v:[opened,follow],box,display,all})=>{
    const nodes=['Coast','Harbor steps','Cedar valley','Inland','Juniper lake','River bend'];
    let expanded=[opened>0,opened>1],focus=0,selected=0;
    function paint(move=false){
      const row=i=>'<span class="wk-row" data-i="'+i+'">'+(i%3?'↳ ':expanded[i/3]?'▾ ':'▸ ')+nodes[i]+'</span>';
      const node=i=>'<div role="treeitem" aria-selected="'+(selected===i)+'" data-node="'+i+'" aria-label="'+nodes[i]+'" tabindex="'+(focus===i?0:-1)+'"'+(i%3?'':' aria-expanded="'+expanded[i/3]+'"')+'>'+row(i)+
        (i%3===0&&expanded[i/3]?'<div role="group">'+node(i+1)+node(i+2)+'</div>':'')+'</div>';
      box.innerHTML='<small>'+(follow?'Moving focus selects each row.':'Use Enter or Space to select the focused row.')+'</small><div role="tree" aria-label="Walks by region">'+node(0)+node(3)+'</div>';
      const list=all('[data-node]');
      if(move)list.find(x=>+x.dataset.node===focus)?.focus();
      display('Selected · '+nodes[selected],'Tab stop · '+nodes[focus]+'   /   depth '+(focus%3?2:1)+'   /   '+list.length+' visible');
    }
    function choose(i,activate=false){focus=i;if(follow||activate)selected=i;paint(true)}
    box.onclick=e=>{
      const hit=e.target.closest('[data-i]');if(!hit)return;
      const i=+hit.dataset.i;if(i%3===0)expanded[i/3]=!expanded[i/3];choose(i,true);
    };
    box.onkeydown=e=>{
      const order=all('[data-node]').map(x=>+x.dataset.node),i=order.indexOf(focus);
      const n=step(i,order.length,e.key)??prefixJump(order.map(j=>nodes[j]),i,e);
      let next=focus;
      if(n!==null)next=order[n];
      else if(e.key==='ArrowRight'){if(focus%3===0){if(expanded[focus/3])next++;else expanded[focus/3]=true}}
      else if(e.key==='ArrowLeft'){if(focus%3)next-=focus%3;else expanded[focus/3]=false}
      else if(e.key!=='Enter'&&e.key!==' ')return;
      keys(e);choose(next,e.key==='Enter'||e.key===' ');
    };
    paint();
  });
lab('reorder-listbox','Rearrangeable listbox','listbox/examples/listbox-rearrangeable',[
  count('Walks',3,6,4),fields('Reorder shortcut','Buttons only|Alt + arrows too',1,'Buttons provide a separate pointer path.')],
  'The moving choice keeps its identity as its position changes. A single focus stop inside the list makes it possible to review the order without tabbing through every row.',
  'Select a walk with Down. Move it up with the button or Alt + Up and check its new position. Try Home and End.',
  'Options cannot contain arbitrary interactive descendants. Put move commands beside the list or use a grid for rows with actions.',
  'Reorder an itinerary using a selectable list and separate controls. Announce the resulting position and test the first and last boundaries.',
  ['Does selection stay with the same walk?','The APG example moves options through commands. Here selection follows focus and the move buttons always return focus to the moved option.'],
  ({box,v:[count,shortcuts],display,all,one})=>{
    const walks=names.slice(0,count);let current=1;
    function paint(move=false){
      box.innerHTML='<div role="listbox" aria-label="Itinerary">'+walks.map((w,i)=>'<div role="option" data-i="'+i+'" aria-selected="'+(i===current)+'">'+(i+1)+' · '+w+'</div>').join('')+'</div><div class="ux-line">'+btn('Move up','data-step="-1"')+btn('Move down','data-step="1"')+'</div><small>'+(shortcuts?'Alt + ↑ / ↓ available':'Use move buttons')+'</small>';
      rove(all('[role=option]'),current,move);
      one('[data-step="-1"]').disabled=current===0;one('[data-step="1"]').disabled=current===count-1;
      display(walks[current]+' · '+(current+1)+' of '+count,'Active option · '+walks[current]+'   /   index '+current);
    }
    function shift(d){
      const j=clamp(current+d,0,count-1);
      [walks[current],walks[j]]=[walks[j],walks[current]];current=j;paint(true);
    }
    box.onclick=e=>{if(e.target.dataset.step)shift(+e.target.dataset.step);else if(e.target.dataset.i!=null){current=+e.target.dataset.i;paint(true)}};
    box.onkeydown=e=>{
      if(!e.target.matches('[role=option]'))return;
      if(e.altKey){if(shortcuts&&['ArrowUp','ArrowDown'].includes(e.key)){keys(e);shift(e.key==='ArrowUp'?-1:1)}return}
      const i=step(current,count,e.key)??prefixJump(walks,current,e);
      if(i!=null){keys(e);current=i;paint(true)}
    };paint();
  });
lab('actions-menu','Actions menu button','menu-button/examples/menu-button-actions',[
  count('Actions',2,5,4),fields('Arrow boundary','Stop|Wrap',1,'What happens after the last item?')],
  'Opening a command menu transfers focus to an action. Escape returns to the opener, so the keyboard user can leave without choosing.',
  'Focus Walk actions and press Up to open on the last choice. Try Down at the edge, then Escape and check where focus lands.',
  'Use command menus for actions. A list of website destinations can often use simpler links and a disclosure.',
  'Add an actions menu with directional opening, Escape, Tab exit and focus return. Verify that dismissing performs no command.',
  ['Who owns focus while the popup is open?','The APG example moves DOM focus to menu items. Here keyboard wrap is adjustable and every action changes only a fictional receipt.'],
  ({box,v:[count,wrap],display,one,all,prefix})=>{
    const labels=['Save walk','Copy name','Add note','Print map','Share plan'].slice(0,count);
    let at=0,receipt='No command chosen';
    box.innerHTML='<h3>Beacon ridge</h3>'+btn('Walk actions ▾','aria-haspopup="menu" aria-expanded="false" aria-controls="'+prefix+'actions"')+
      '<div role="menu" id="'+prefix+'actions" aria-label="Walk actions" hidden>'+labels.map(x=>btn(x,'role="menuitem" tabindex="-1"')).join('')+'</div><small>'+count+' actions · arrows '+(wrap?'wrap':'stop')+' at the ends. Demo commands stay here.</small>';
    const trigger=one('[aria-haspopup]'),popup=one('[role=menu]'),actions=all('[role=menuitem]');
    function status(){display(receipt,popup.hidden?'Closed · opener is in Tab order':'Menu · '+labels[at]+'   /   '+(at+1)+' of '+count)}
    function close(refocus){popup.hidden=true;trigger.setAttribute('aria-expanded','false');if(refocus)trigger.focus();status()}
    function open(i){at=i;popup.hidden=false;trigger.setAttribute('aria-expanded','true');actions[i].focus();status()}
    trigger.onclick=()=>popup.hidden?open(0):close(true);
    actions.forEach((b,i)=>b.onclick=()=>{receipt='Simulated · '+labels[i];close(true)});
    box.onfocusout=e=>{if(!box.contains(e.relatedTarget))close(false)};
    box.onkeydown=e=>{
      if(e.target===trigger&&['ArrowUp','ArrowDown'].includes(e.key)){keys(e);open(e.key==='ArrowUp'?count-1:0);return}
      if(popup.hidden)return;
      if(e.key==='Escape'){keys(e);close(true);return}
      if(e.key==='Tab'){close(true);return}
      const idx=step(at,count,e.key,!!wrap)??prefixJump(labels,at,e);
      if(idx!=null){keys(e);open(idx)}
    };status();
  });
group='Grids and group selection';
lab('edit-grid','Editable grid modes','grid',[
  count('Days',2,5,3),fields('When leaving an edit','Cancel|Save',0,'Tab and clicking outside use this policy. Escape always cancels.')],
  'The arrow keys move between cells until an edit starts. Inside the editor the same keys belong to the value, so the two tasks never compete.',
  'Use Right, then Enter. Change a number and press Escape. Try again with Enter to save. Tab leaves the grid.',
  'A table of information needs no custom movement. This grid handles one numeric editor at a time and has no bulk paste.',
  'Implement navigation and edit modes for numeric cells. Test Enter, Escape, Tab, directional movement and invalid input.',
  ['Which component consumes an arrow key?','The APG distinguishes navigation from operating an editor. Here Enter or F2 enters edit mode. The blur policy is a Waymark experiment.'],
  ({v:[days,save],box,display,one,all})=>{
    const values=Array.from({length:days*2},(_,i)=>i%2?10+i:2+i);
    let at=0,edit=null;
    const label=i=>'Day '+(Math.floor(i/2)+1)+' · '+(i%2?'minutes':'kilometers');
    function nav(message){
      display(message||label(at)+' · '+values[at],(edit?'Editing':'Navigation')+'   /   '+label(at)+'   /   '+(edit?'arrows change value':'arrows move cell'));
    }
    function finish(accept,focus=true){
      if(!edit)return;
      const valid=edit.value!==''&&edit.validity.valid;
      if(accept&&focus&&!valid){edit.reportValidity();return}
      if(accept&&valid)values[at]=edit.valueAsNumber;
      const cell=edit.parentElement;
      edit=null;cell.tabIndex=0;cell.textContent=values[at];cell.setAttribute('aria-label',label(at)+' '+values[at]);
      if(focus)cell.focus();
      nav((accept&&valid?'Saved':'Restored')+' · '+label(at)+' '+values[at]);
    }
    function start(){
      const cell=all('[role=gridcell]')[at];
      cell.tabIndex=-1;
      cell.innerHTML='<input aria-label="'+label(at)+'" type="number" min="0" max="99" required value="'+values[at]+'">';
      edit=one('input');edit.onblur=()=>finish(!!save,false);edit.focus();edit.select();nav('Edit a whole number from 0 to 99.');
    }
    box.innerHTML='<small>Leaving an edit · '+(save?'save valid input':'cancel')+'</small><table role="grid" aria-label="Walking plan"><thead><tr><th>Day</th><th>km</th><th>Rest min</th></tr></thead><tbody>'+
      Array.from({length:days},(_,r)=>'<tr><th scope="row">'+(r+1)+'</th>'+[2*r,2*r+1].map(i=>'<td role="gridcell" aria-label="'+label(i)+' '+values[i]+'" data-i="'+i+'">'+values[i]+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    const cells=all('[role=gridcell]');
    function move(i,focus=true){at=i;rove(cells,i,focus);nav()}
    box.onclick=e=>{if(e.target.matches('[role=gridcell]')){move(+e.target.dataset.i);start()}};
    box.onkeydown=e=>{
      if(edit){
        if(e.key==='Escape'||e.key==='Enter'){keys(e);finish(e.key==='Enter')}
        else if(e.key==='Tab'){
          // Move back to the roving cell before the browser chooses the next
          // Tab stop. Shift+Tab must not land on the just-closed editor's cell.
          finish(!!save,false);
          cells[at].focus();
        }
        return;
      }
      if(e.key==='Enter'||e.key==='F2'){keys(e);start();return}
      const i={ArrowLeft:at-at%2,ArrowRight:at-at%2+1,ArrowUp:at<2?at:at-2,ArrowDown:at+2>=values.length?at:at+2,Home:e.ctrlKey?0:at-at%2,End:e.ctrlKey?values.length-1:at-at%2+1}[e.key];
      if(i!=null){keys(e);move(i)}
    };move(0,false);
  });
lab('calendar-grid','Calendar grid navigation','combobox/examples/combobox-datepicker',[
  fields('Week starts','Sunday|Monday',1,'This changes the Home and End boundaries.'),
  count('Opening day',1,31,31),fields('Opening month','January|March|May|July',0,'The sample begins in 2028, a leap year.')],
  'One active day keeps Tab stops short. Up and Down move a week. A month jump keeps the day number when possible and clamps to the last valid day otherwise.',
  'From January 31 press Page Down. Check February 29 and the saved date. Use Home to find the start of the week and Enter to choose.',
  'This is the calendar inside a picker. A full picker also needs manual entry, localization, dismissal and focus return.',
  'Build a date grid with one Tab stop and a separate committed date. Test month ends, leap years, week starts and keyboard selection.',
  ['Moving through time without committing','The W3C date picker uses arrow keys, Home, End and month navigation. This inline example uses the Gregorian calendar, English labels and explicit date selection.'],
  ({v:[week,day,month],box,one,all,display})=>{
    const date=(y,m,d)=>new Date(Date.UTC(y,m,d)),fmt=(d,style='long')=>d.toLocaleDateString('en-US',{dateStyle:style,timeZone:'UTC'});
    let cursor=date(2028,month*2,day),saved=+cursor;
    function page(delta){
      const y=cursor.getUTCFullYear(),m=cursor.getUTCMonth()+delta;
      cursor=date(y,m,Math.min(cursor.getUTCDate(),date(y,m+1,0).getUTCDate()));
    }
    function paint(focus){
      const y=cursor.getUTCFullYear(),m=cursor.getUTCMonth(),title=cursor.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
      const start=(date(y,m,1).getUTCDay()+7-week)%7;
      const row=(i)=>date(y,m,i-start+1);
      const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      box.innerHTML='<div class="wk-month">'+btn('‹','aria-label="Previous month" data-page="-1"')+'<b>'+title+'</b>'+btn('›','aria-label="Next month" data-page="1"')+'</div><table class="wk-days" role="grid" aria-label="'+title+'"><thead><tr>'+
        days.map((_,i)=>days[(i+week)%7]).map(day=>'<th scope="col" abbr="'+day+'">'+day.slice(0,3)+'</th>').join('')+'</tr></thead><tbody>'+
        Array.from({length:Math.ceil((start+date(y,m+1,0).getUTCDate())/7)},(_,r)=>'<tr>'+Array.from({length:7},(_,c)=>{
          const d=row(r*7+c);
          return '<td role="gridcell" aria-selected="'+(+d===saved)+'" '+(d.getUTCMonth()!==m?'class="wk-adjacent"':'')+'>'+btn(d.getUTCDate(),'data-day="'+(+d)+'" aria-label="'+fmt(d)+'" tabindex="'+(+d===+cursor?0:-1)+'"')+'</td>';
        }).join('')+'</tr>').join('')+'</tbody></table>';
      display('Selected · '+fmt(new Date(saved)),'Tab stop · '+fmt(cursor)+'   /   week starts '+days[week]);
      if(focus)one(focus).focus();
    }
    box.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.page){page(+b.dataset.page);paint('[data-page="'+b.dataset.page+'"]')}
      else {cursor=new Date(+b.dataset.day);saved=+cursor;paint('[tabindex="0"]')}
    };
    box.onkeydown=e=>{
      if(!e.target.hasAttribute('data-day'))return;
      const offset=(cursor.getUTCDay()+7-week)%7;
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-offset,End:6-offset}[e.key];
      if(delta!=null)cursor.setUTCDate(cursor.getUTCDate()+delta);
      else if(['PageUp','PageDown'].includes(e.key))page((e.key==='PageUp'?-1:1)*(e.shiftKey?12:1));
      else return;
      keys(e);paint('[tabindex="0"]');
    };paint();
  });
lab('mixed-checkbox','Indeterminate checkboxes','checkbox/examples/checkbox-mixed',[
  count('Equipment items',3,6,5),count('Initially packed',0,3,2),
  fields('From empty','Choose all|Restore partial set',1,'Restoration uses the most recent partial set, if any.')],
  'The group control summarizes the children. A dash means some are checked. Remembering the last partial group gives the user a way to restore it.',
  'Use Space on All equipment twice. Toggle individual items, clear the group and try restoring it. Check the packed count each time.',
  'The dash is a visual state of the parent. Submitted values must come from the individual fields, and a surprising restore cycle needs explanation.',
  'Reflect child state in a native indeterminate checkbox. Preserve individual values and demonstrate select all, clear and restore.',
  ['Who owns the selected items?','The APG illustrates a mixed-state control. Waymark uses native checkboxes and records partial selections only within this example.'],
  ({v:[count,n,restore],box,all,display})=>{
    const items=['Water','Map','Torch','Jacket','Food','Compass'].slice(0,count);
    box.innerHTML='<fieldset><legend>Day pack</legend><label><input type="checkbox"> All equipment</label><small>From empty · '+(restore?'restore the last partial set when available':'select everything')+'</small>'+
      items.map((x,i)=>'<label><input type="checkbox" '+(i<n?'checked':'')+'> '+x+'</label>').join('')+'</fieldset>';
    const [main,...children]=all('input');let previous;
    function sync(){
      const packed=children.filter(x=>x.checked).length;
      main.checked=packed===count;main.indeterminate=packed>0&&packed<count;
      if(main.indeterminate)previous=children.map(x=>x.checked);
      display('Packed · '+packed+' / '+count,'Parent · '+(main.indeterminate?'mixed':main.checked?'checked':'clear')+'   /   remembered · '+(previous?items.filter((x,i)=>previous[i]).join(', '):'none'));
    }
    main.onchange=()=>{
      const use=restore&&previous&&children.every(x=>!x.checked);
      children.forEach((x,i)=>x.checked=use?previous[i]:main.checked);sync();
    };
    children.forEach(x=>x.onchange=sync);sync();
  });
group='Adjustable controls';
function drag(handle,track,update){
  const read=e=>{const r=track.getBoundingClientRect();update(clamp((e.clientX-r.left)/r.width,0,1))};
  handle.onpointerdown=e=>{
    if(e.button!==0)return;
    handle.setPointerCapture(e.pointerId);handle.focus();e.preventDefault();
  };
  handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))read(e)};
}
function scale(e,value,lo,hi,by){
  const next={Home:lo,End:hi,ArrowRight:value+by,ArrowLeft:value-by,ArrowDown:value-by,ArrowUp:value+by,PageUp:value+5*by,PageDown:value-5*by}[e.key];
  if(next==null)return null;keys(e);return clamp(next,lo,hi);
}
function rangeInfo(el,value,min,max,text){
  for(const [key,n] of Object.entries({now:value,min,max,text}))el.setAttribute('aria-value'+key,n);
}
lab('dual-slider','Two-thumb range','slider-multithumb',[
  count('Minimum span',1,5,2,' km'),count('Upper bound',12,30,20,' km',2)],
  'Two thumbs describe an interval. Each handle limits the other, while Tab always visits the lower end first.',
  'Drag the handles together or press End on the minimum. Tab to the maximum, then press Home. Watch each allowed interval.',
  'Two handles can crowd each other and be hard to drag with assistive technology. Separate labeled number inputs give a precise alternative.',
  'Implement a bounded distance range. Update both accessible bounds as it changes, preserve Tab order and support direct numeric entry.',
  ['Which limits depend on another value?','The APG describes sliders with several thumbs and dependent bounds. This sample splits the two handles vertically so near values remain reachable.'],
  ({v:[gap,max],box,all,one,display})=>{
    const values=[2,max-2],labels=['Minimum','Maximum'];
    box.innerHTML='<h3>Walk distance</h3><small>At least '+gap+' km apart · 0 to '+max+' km</small><div class="wk-track"><span></span>'+
      labels.map((x,i)=>'<div role="slider" tabindex="0" aria-label="'+x+' distance" data-index="'+i+'"></div>').join('')+'</div><div class="wk-pair">'+labels.map(x=>'<label>'+x+' (km)<input type="number" step="1" required></label>').join('')+'</div>';
    const controls=all('[role=slider]'),inputs=all('input'),track=one('.wk-track'),bar=one('.wk-track span');
    const bounds=i=>i?[values[0]+gap,max]:[0,values[1]-gap];
    function change(i,n){
      values[i]=clamp(Math.round(n),...bounds(i));
      controls.forEach((b,j)=>{
        const x=values[j],[lo,hi]=bounds(j);
        rangeInfo(b,x,lo,hi,x+' km');b.style.left=100*x/max+'%';b.textContent=x;
        Object.assign(inputs[j],{min:lo,max:hi,value:x});
      });
      bar.style.left=100*values[0]/max+'%';bar.style.width=100*(values[1]-values[0])/max+'%';
      display(values.join(' – ')+' km','Minimum bounds · '+bounds(0).join('…')+'   /   maximum bounds · '+bounds(1).join('…'));
    }
    controls.forEach((b,i)=>{
      drag(b,track,x=>change(i,x*max));
      b.onkeydown=e=>{const n=scale(e,values[i],...bounds(i),1);if(n!=null)change(i,n)};
      inputs[i].onchange=()=>change(i,Number.isFinite(inputs[i].valueAsNumber)?inputs[i].valueAsNumber:values[i]);
    });change(0,values[0]);
  });
lab('splitter','Resizable split panes','windowsplitter',[
  count('List width',25,70,40,'%',5),count('Arrow increment',1,10,5,'%')],
  'The divider represents the size of the first pane. Giving it focus lets the keyboard adjust the same boundary a pointer can drag.',
  'Focus the divider. Press Left or Right, then Enter twice to collapse and restore. Check what happens to the list width.',
  'A split view can compress both panes beyond usefulness. Switch to a single pane if the content cannot fit. The APG splitter pattern is still under development.',
  'Label the vertical separator and report the primary pane size. Preserve the last open size after collapse and test drag and key paths.',
  ['Who controls the primary pane?','The draft APG splitter guidance describes a focusable separator. Waymark reserves room for the second pane and adds small step buttons as a drag alternative.'],
  ({v:[start,by],box,display,one,all,prefix})=>{
    box.innerHTML='<small>Arrow step · '+by+'%</small><div class="wk-split"><div id="'+prefix+'list"><b>Walks</b><p>Cedar</p><p>River</p><p>Beacon</p></div>'+
      '<div role="separator" aria-controls="'+prefix+'list" aria-label="Walks" aria-orientation="vertical" tabindex="0">⋮</div>'+
      '<div><b>Cedar valley</b><p>6 km · Forest path</p><p>Return via the river footbridge.</p></div></div><div class="ux-line">'+btn('Narrower')+btn('Wider')+btn('Collapse')+'</div>';
    const sep=one('[role=separator]'),track=one('.wk-split'),[less,more,toggle]=all('button');
    let width=start,previous=start;
    function resize(n){
      width=clamp(Math.round(n),0,80);if(width)previous=width;
      track.style.setProperty('--pos',width+'%');
      track.firstChild.style.visibility=width?'visible':'hidden';
      rangeInfo(sep,width,0,80,width?width+' percent':'Collapsed');
      toggle.textContent=width?'Collapse':'Restore';
      display('List width · '+width+'%','Available · 0–80%   /   previous open size · '+previous+'%');
    }
    less.onclick=()=>resize(width-by);more.onclick=()=>resize(width+by);
    toggle.onclick=()=>resize(width?0:previous);
    drag(sep,track,x=>resize(x*100));
    sep.onkeydown=e=>{
      if(e.key==='Enter'){keys(e);toggle.click()}
      else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))resize(scale(e,width,0,80,by));
    };resize(width);
  });
lab('time-segments','Segmented time input','spinbutton',[
  fields('Minute step','1 minute|5 minutes|15 minutes',1,'Each step is a local booking increment.'),
  fields('At minute limit','Stop|Carry into next hour',1,'Compare independent segments with a linked clock.'),
  count('Starting hour',0,23,17)],
  'Hour and minute segments give each arrow key a clear unit. Carrying across the boundary changes two values, so the resulting time needs to be visible together.',
  'Focus minutes and press End, then Up. Check whether the hour changes. Enter an hour directly and compare the combined time.',
  'This is a 24-hour time without dates or time zones. Midnight wraps to zero. A booking flow needs to explain any day change.',
  'Give a time editor labeled hour and minute fields. Test direct entry, keyboard increments, rounding and the midnight boundary.',
  ['What happens after the final minute?','The APG describes discrete spinbutton steps, labels and boundaries. Rounding to the nearest available minute and rolling over at midnight are specific sample policies.'],
  ({v:[mode,carry,start],box,all,display})=>{
    const step=[1,5,15][mode],last=60-step,val=[start,last];
    box.innerHTML='<h3>Departure time</h3><small>'+step+' min increments · '+(carry?'carry hours':'stop at the edge')+' · off-step entry rounds to a valid minute.</small><div class="wk-pair">'+
      ['Hour','Minute'].map((x,i)=>'<label>'+x+'<input type="number" min="0" max="'+(i?last:23)+'" step="'+(i?step:1)+'" required></label>').join('')+'</div>';
    const inputs=all('input');
    function update(){
      inputs.forEach((x,i)=>{x.value=pad(val[i]);x.setAttribute('aria-valuetext',pad(val[i])+(i?' minutes':' hours'))});
      display('Departure · '+val.map(pad).join(':'),'Hour · 00–23   /   minutes · 00–'+last+'   /   step '+step);
    }
    inputs.forEach((input,i)=>{
      const by=i?step:1,hi=i?last:23;
      input.onchange=()=>{if(Number.isFinite(input.valueAsNumber))val[i]=clamp(Math.round(input.valueAsNumber/by)*by,0,hi);update()};
      input.onkeydown=e=>{
        if(e.key==='Enter'){keys(e);input.onchange();return}
        if(!['Home','End','ArrowUp','ArrowDown'].includes(e.key))return;
        if(input.value!==pad(val[i]))input.onchange();
        if(i&&carry&&(e.key==='ArrowUp'&&val[1]===last||e.key==='ArrowDown'&&val[1]===0)){
          keys(e);const up=e.key==='ArrowUp';val[0]=(val[0]+(up?1:23))%24;val[1]=up?0:last;
        }else val[i]=scale(e,val[i],0,hi,by);
        update();
      };
    });update();
  });
g.pairs.push(
  ['tree-view','reorder-listbox','Depth or position?','Move Down. Is that the next visible branch or a different walk in a single list?'],
  ['edit-grid','calendar-grid','Editing or selecting?','Press Enter and check what the next arrow changes.'],
  ['dual-slider','splitter','One boundary or two?','Compare the range of motion and the number of focus stops.']
);
})();
