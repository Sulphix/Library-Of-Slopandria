// Additional Waymark experiments. The data, people and timings are illustrative.
(() => {
'use strict';
const g=window.guide;
function sources(publisher,base,paths,suffix='/'){
  for(const [key,path] of Object.entries(paths)){
    const label=path.replace(/^components\//,'').replaceAll('/',' · ').replaceAll('-',' ');
    g.sources[key]=[publisher+' · '+label,base+path+suffix];
  }
}
sources('WAI APG','https://www.w3.org/WAI/ARIA/apg/patterns/',{
 modal:'dialog-modal',combo:'combobox',spin:'spinbutton',switcher:'switch',sliding:'slider',bar:'toolbar',slides:'carousel'
});
sources('WCAG 2.2','https://www.w3.org/WAI/WCAG22/Understanding/',{
 drag:'dragging-movements',gestures:'pointer-gestures',skip:'bypass-blocks',obscured:'focus-not-obscured-minimum',help:'consistent-help',
 repeat:'redundant-entry',auth:'accessible-authentication-minimum',named:'label-in-name',hover:'content-on-hover-or-focus',
 alt:'non-text-content',keys:'keyboard',auto:'identify-input-purpose',financial:'error-prevention-legal-financial-data',pause:'pause-stop-hide'
},'.html');
sources('WAI tutorials','https://www.w3.org/WAI/tutorials/',{
 decision:'images/decision-tree',complex:'images/complex',functional:'images/functional',heads:'tables/two-headers',
 caption:'tables/caption-summary',multi:'forms/multi-page',regions:'page-structure/regions'
});
sources('GOV.UK','https://design-system.service.gov.uk/',{
 dates:'components/date-input',password:'components/password-input',upload:'components/file-upload',tasks:'components/task-list',
 address:'patterns/addresses',names:'patterns/names',email:'patterns/email-addresses',phone:'patterns/phone-numbers',
 multiple:'patterns/complete-multiple-tasks',cookies:'components/cookie-banner',warn:'components/warning-text',skiplink:'components/skip-link'
});
sources('Carbon','https://carbondesignsystem.com/components/',{
 dataTable:'data-table/usage',dataAccess:'data-table/accessibility',tip:'tooltip/usage',dialogs:'modal/usage',
 inline:'inline-loading/usage',toggleControl:'toggle/usage',rangeControl:'slider/usage',dropdown:'dropdown/usage'
});
for(const k of ['themes','color','spacing'])g.sources['ibm'+k]=['Carbon · '+k,'https://carbondesignsystem.com/elements/'+k+'/overview/'];
sources('Android Developers','https://developer.android.com/develop/ui/compose/layouts/adaptive/',{sizeClass:'use-window-size-classes',adapt:'build-adaptive-navigation'},'');
sources('Nielsen Norman Group','https://www.nngroup.com/articles/',{
 scent:'information-scent',tree:'tree-testing',sorting:'card-sorting-definition',principles:'ten-usability-heuristics',
 blueprint:'service-blueprints-definition',journey:'journey-mapping-101',heuristics:'how-to-conduct-a-heuristic-evaluation',
 affinity:'affinity-diagram',analysis:'task-analysis'
});
sources('GOV.UK Service Manual','https://www.gov.uk/service-manual/',{
 interview:'user-research/using-in-depth-interviews',context:'user-research/contextual-research-and-observation',
 observations:'user-research/analyse-a-research-session',map:'user-research/creating-an-experience-map',
 recruit:'user-research/find-user-research-participants',consent:'user-research/getting-users-consent-for-research',proto:'design/making-prototypes'
},'');
sources('W3C Internationalization','https://www.w3.org/International/',{intlName:'questions/qa-personal-names',rtl:'questions/qa-html-dir',bidi:'articles/inline-bidi-markup/index'},'');
const mdn='https://developer.mozilla.org/en-US/docs/Web/';
for(const [id,title,path] of [
 ['motionPref','Reduced motion','CSS/Reference/At-rules/@media/prefers-reduced-motion'],
 ['forced','Forced colors','CSS/Reference/At-rules/@media/forced-colors'],
 ['logical','Logical properties','CSS/Guides/Logical_properties_and_values/Basic_concepts'],
 ['numbers','Number formatting','JavaScript/Reference/Global_Objects/Intl/NumberFormat'],
 ['calendar','Date and time formatting','JavaScript/Reference/Global_Objects/Intl/DateTimeFormat'],
 ['autofill','Autocomplete','HTML/Reference/Attributes/autocomplete']
])g.sources[id]=['MDN · '+title,mdn+path];
for(const [id,label] of [[101,'Text display'],[102,'Contrast'],[103,'Additional cue channels'],[104,'Subtitles and captions'],[107,'Input'],[109,'Objective clarity'],[112,'Navigation'],[114,'UI context'],[117,'Motion settings']])
  g.sources['x'+id]=['Xbox '+id+' · '+label,'https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/'+id];
for(const id of ['cls','inp','lcp'])g.sources[id]=['web.dev · '+id.toUpperCase(),'https://web.dev/articles/'+id];
const pick=(label,names,hint)=>[label,0,names.split('|').length-1,0,1,'',hint,names.split('|')];
const range=(label,min,max,unit,hint,step=1)=>[label,min,max,min,step,unit,hint];
const width=range('Preview width',260,820,'px','The sample stops at the available width.',20);
const on=(label,hint)=>pick(label,'Off|On',hint);
const trails=['Cedar valley','Coast path','Beacon ridge','River bend','Harbor steps','Juniper lake'];
const buttons=(labels,active)=>labels.map((v,i)=>`<button data-index="${i}" aria-pressed="${active===i}">${v}</button>`).join('');
const rows=arr=>arr.map(x=>`<div class="ux-line">${x}</div>`).join('');
const pct=(n,total)=>Math.round(n/total*100)+'%';
let group;
function lab(fields,lessons,note,render,wire){
  const scene={render,wire};
  for(const [id,title,values,refs,why,watch,limit,prompt] of lessons){
    const knobs=fields.map((f,i)=>{const copy=f.slice();copy[3]=values[i];return copy});
    g.items.push({id,title,group,fields:knobs,refs,why,watch,limit,prompt,scene,verify:note[3]});
  }
  g.studies.push([lessons.map(row=>row[0]).join(' '),...note]);
}
group='Adaptive layouts & systems';
lab([width,pick('Navigation','Bottom bar|Side rail|Adaptive','Adaptive switches at the sample threshold.'),range('Rail threshold',320,780,'px','Match the threshold to content needs.',20),pick('Route detail','Replace list|Beside list','Try keeping the selected item visible.')],[
 ['bottom-nav','Bottom navigation',[360,0,540,0],'adapt sizeClass','A short bar keeps peer destinations available while the main pane changes. The selected destination anchors the user after each switch.','Switch to Saved, then open a walk. Watch how much width remains for the title.','A growing set of destinations crowds labels. Keep deep actions inside the destination.','Give the main destinations a persistent labeled bottom bar. Preserve the active destination and verify that long names fit.'],
 ['nav-rail','Navigation rail & breakpoints',[700,2,540,0],'sizeClass adapt','A side rail trades some width for vertical space. Switching by available width lets the same app adapt to a resized window.','Move the rail threshold across the preview width. Watch the current destination.','The threshold is a teaching value. A narrow desktop window may need the same layout as a phone.','Move primary navigation to a rail only when the content fits. Retain the selected route and test resizing through the breakpoint.'],
 ['list-detail','List–detail layout',[740,1,440,1],'sizeClass container','Keeping the list next to the selected item shortens comparison because neighboring options remain visible.','Choose two walks, then switch to Replace list and use Back.','Two panes can squeeze both sides. Stack or replace the list when either pane loses useful content.','Show the selected walk next to its list when room permits. Preserve selection and test Back on narrow screens.']
],['Choose the layout for the window','adapt sizeClass','Android describes adaptive navigation in terms of available space. This web exercise borrows the principle. Its CSS pixels and thresholds are independent of Android size classes.','Select a route, resize and check if you can still name your location and return to the same list.'],
([w,n,t,side],s)=>{
 const dest=s.dest||0, routes=[trails.slice(0,4),trails.slice(1,3),trails.slice(3)][dest], i=s.walk??0;
 return `<div class="ux-window" style="max-width:${w}px"><div class="ux-split" style="flex-direction:${n===1||n===2&&w>=t?'row':'column-reverse'}">
 <div class="ux-nav">${buttons(['Explore','Saved','Plans'],dest)}</div><div class="ux-fill ux-split"><div class="ux-landscape ux-trail" aria-hidden="true"></div>
 ${side||s.walk==null?'<div class="ux-list">'+routes.map((r,j)=>'<button data-walk="'+j+'" aria-pressed="'+(s.walk===j||side&&j===i)+'">'+r+'</button>').join('')+'</div>':''}
 ${side||s.walk!=null?`<div class="ux-card"><b>${routes[i]}</b><p>${3+i*2} km · ${35+i*18} min</p>${side?'Selected route':'<button data-back>Back to walks</button>'}</div>`:''}</div></div></div>
 <small>${["Bottom bar","Rail","Adaptive"][n]} · model width ${w}px · rail threshold ${t}px</small>`;
},(box,s,refresh)=>{
 box.onclick=e=>{const d=e.target.dataset;if(d.index!=null){s.dest=+d.index;s.walk=null;refresh('[data-index="'+d.index+'"]')}
 else if(d.walk!=null){s.walk=+d.walk;refresh('[data-back], [data-walk="'+d.walk+'"]')}
 else if(d.back!=null){const i=s.walk;s.walk=null;refresh('[data-walk="'+i+'"]')}};
});
lab([pick('Theme','Light|Dark|System colors','Use the same roles across themes.'),pick('Action token','Forest|Plum|Ocean','Both primary actions share one token.'),range('Spacing unit',3,10,'px','The outer padding uses three units.'),pick('Component state','Ready|Focused|Unavailable','Preview the boundary and label in each state.')],[
 ['tokens','Semantic design tokens',[0,0,6,0],'ibmcolor ibmthemes','A semantic token names a job such as primary action. Multiple components can follow that role without sharing unrelated brand colors.','Change the action token. Both filled buttons change together while the route text keeps its role.','A token shared by unrelated states can make an otherwise local change affect many screens.','Define surface, text and action tokens. Bind both primary buttons to the action role and check both themes.'],
 ['dark-mode','Dark themes & system colors',[1,2,6,1],'ibmthemes forced','A dark theme remaps surface, ink and action roles. In forced colors, the system may choose its own palette, so a real border can carry a boundary that a shadow loses.','Compare the outline and button faces in all three modes.','System colors here use browser color keywords. Verify with forced colors actually enabled on the target OS.','Map each semantic role across light and dark themes. Preserve visible boundaries and check the actual forced-colors mode.'],
 ['spacing-scale','Spacing scale & component states',[0,1,8,2],'ibmspacing ibmcolor','A spacing scale links related distances. Here the inner gap uses one unit and the card padding uses three, keeping the grouping legible as density changes.','Adjust the unit and compare the distance within each action group to the space around it.','A consistent ratio alone cannot guarantee comfortable targets or readable wrapping.','Use a shared spacing scale with closer spacing inside groups. Preserve action hit areas and inspect focus and unavailable states.']
],['Change a role, then inspect its dependents','ibmthemes forced','Theme mapping and system overrides are different mechanisms. Carbon documents reusable theme roles. MDN explains when a browser can replace author colors.','Choose a dark surface, focus a control, then inspect the same boundary using system colors.'],
([theme,a,u,state])=>{
 const [bg,ink,accent,label]=[['#fff','#173331',['#145649','#76345a','#184b82'][a],'white'],['#182f31','#fff',['#8ae3bb','#fab1d4','#9bd7ff'][a],'#122e31'],['Canvas','CanvasText','Highlight','HighlightText']][theme];
 return `<div style="background:${bg};color:${ink};padding:${3*u}px;border:1px solid;display:grid;gap:${u}px"><b>Coast path</b><span>6 km · ${u*3}px outer padding</span>${['Save walk','Start plan'].map((x,i)=>`<div class="ux-line" style="gap:${u}px;background:${bg};color:${ink}"><button style="background:${accent};color:${label};border-color:currentColor;outline:${state===1&&!i?'3px solid '+ink:'none'};outline-offset:2px" ${state===2?'disabled':''}>${x}</button>${state===2?'Unavailable':'Action · '+accent}</div>`).join('')}</div>`;
},box=>box.onclick=e=>{if(e.target.matches('button'))e.target.textContent='Done ✓'});

group='Controls & interaction';
lab([pick('Layer','Modal dialog|Inline panel','Open both versions and compare the Tab path.'),pick('Initial focus','Cancel|Heading','Choose a safe place to start.'),on('Explain consequence','State what will be removed.'),pick('Confirm label','OK|Remove walk','Name the outcome on the button.')],[
 ['modal','Modal dialog & focus return',[0,0,1,1],'modal dialogs','A modal moves the task to a separate focus context. Keeping background controls inactive prevents accidental edits while a decision is pending.','Open the review, Tab around, press Escape and find focus on the opener.','Frequent interruptions make repeated actions slow. An inline panel can keep nearby information available.','Use a native modal for this decision. Give it a name, focus Cancel and check Escape, Tab containment and return focus.'],
 ['destructive','Destructive confirmation',[1,1,1,0],'financial warn','An explicit verb and named object let the reader predict a consequence before committing. A vague OK makes them reread the explanation.','Switch OK to Remove walk and hide the consequence. What remains clear?','Confirmation fatigue is real. For reversible low-cost edits, a reliable undo may be easier.','Name the affected item and consequence. Make Cancel safe, preserve unrelated walks and test both decisions.']
],['Is a blocking decision necessary?','modal financial','The APG modal pattern covers focus behavior. WCAG error prevention for legal, financial and certain data changes offers more than one safeguard. This sample illustrates a design choice.','Try dismissing the modal and interacting outside the inline version. Compare the available actions.'],
([layer,focus,why,label],s,id)=>{
 const tag=layer?'section':'dialog';
 return `<div class="ux-card"><b>Saved walks</b><p>${s.removed?'Cedar valley removed':'Cedar valley · 4 km'}</p><button data-open>${s.removed?'Restore walk':'Review removal'}</button>
 <${tag} class="ux-review" aria-labelledby="${id}title" ${layer?'hidden':''}><h3 tabindex="-1" id="${id}title">Remove Cedar valley?</h3>${why?'<p>This removes the bookmark. Your plan stays intact.</p>':''}<div class="ux-line"><button data-cancel>Cancel</button><button data-go>${label?'Remove walk':'OK'}</button></div></${tag}>
 <p>${layer?'Inline review':'Modal review'} · focus on ${focus?'heading':'Cancel'} · ${label?'Remove walk':'OK'} · ${why?'consequence shown':'short version'}</p></div>`;
},(box,s,refresh,[layer,focus])=>{
 const dlg=box.querySelector('.ux-review'),open=box.querySelector('[data-open]');
 open.onclick=()=>{if(s.removed){s.removed=false;return refresh('[data-open]')}
 if(layer)dlg.hidden=false;else dlg.showModal();
 dlg.querySelector(focus?'h3':'button').focus()};
 dlg.onkeydown=e=>{e.stopPropagation();if(layer&&e.key==='Escape')dlg.querySelector('[data-cancel]').click()};
 dlg.querySelector('[data-cancel]').onclick=()=>{if(layer)dlg.hidden=true;else dlg.close();open.focus()};
 dlg.querySelector('[data-go]').onclick=()=>{if(!layer)dlg.close();s.removed=true;refresh('[data-open]')};
});
lab([pick('Matching','Starts with|Contains','Try the letter e.'),range('Suggestions',1,6,'','Limit visible results.'),pick('Initial query','All|C|Ridge|No match','Compare broad and narrow matches.')],[
 ['combobox','Autocomplete combobox',[0,4,1],'combo dropdown','An editable combobox narrows a choice set in place. The active suggestion can change while the text cursor stays in the input.','Type c, use the arrows, then Enter. Try Escape before committing.','Free text and a restricted list need different validation. Say which is allowed.','Provide an editable combobox with announced options and result count. Keep typing focus in the field and verify Enter and Escape.'],
 ['matching','Prefix vs substring search',[1,6,2],'combo search','Prefix matching rewards knowing the start of a name. Substring matching also finds a distinctive second word.','Use Ridge, then switch the matching rule and watch Beacon ridge appear.','Simple substring matching misses spelling variants, synonyms and many language rules.','Support matching a later word in a route title. Preserve the typed query and test a prefix, a partial name and an empty result.']
],['Suggestion focus is different from selection','combo','The APG describes several autocomplete behaviors. This example uses a manually selected suggestion and a listbox with an active descendant.','Navigate options without editing the input. Escape should dismiss the list and preserve the typed text.'],
([m,n,q],s,id)=>`<label for="${id}find">Find a walk</label><input id="${id}find" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="${id}list" value="${['','C','Ridge','Xyz'][q]}"><div id="${id}list" role="listbox" aria-label="Walks"></div><p role="status"></p><small>${m?'Contains':'Starts with'} · up to ${n} suggestions</small>`,
(box,s,refresh,[m,n],id)=>{
 const input=box.querySelector('input'),list=box.querySelector('[role=listbox]'),msg=box.querySelector('[role=status]');
 let i=-1,found=[];
 function close(){list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');i=-1;msg.textContent='Suggestions closed'}
 function choose(j){input.value=found[j];input.focus();close();msg.textContent='Selected '+input.value}
 function show(){
  found=trails.filter(x=>x.toLowerCase()[m?'includes':'startsWith'](input.value.toLowerCase())).slice(0,n);
  list.hidden=false;input.setAttribute('aria-expanded','true');
  list.innerHTML=found.map((v,j)=>`<div role="option" id="${id}o${j}" data-opt="${j}" aria-selected="${i===j}">${v}</div>`).join('');
  if(i>=0){input.setAttribute('aria-activedescendant',id+'o'+i);list.children[i].scrollIntoView({block:'nearest'})}
  else input.removeAttribute('aria-activedescendant');
  msg.textContent=found.length?found.length+' suggestions':'No results. Try a shorter word.';
 }
 input.oninput=input.onfocus=()=>{i=-1;show()};input.onblur=close;
 list.onmousedown=e=>e.preventDefault();
 list.onclick=e=>{if(e.target.dataset.opt!=null)choose(+e.target.dataset.opt)};
 input.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();close()}
  else if(e.key==='Enter'&&i>=0)choose(i);
  else if(['ArrowDown','ArrowUp'].includes(e.key)&&found.length){e.preventDefault();i=e.key==='ArrowDown'?(i+1)%found.length:i<=0?found.length-1:i-1;show()}
 };show();
});
lab([pick('Value entry','Slider|Number field|Both','Use arrow keys for one increment.'),pick('Increment','1 km|5 km|10 km','A large step reduces attainable precision.'),range('Distance',10,80,' km','Starting value before direct editing.',10),on('Apply immediately','Compare live effects with a staged change.')],[
 ['slider','Range slider',[0,1,30,1],'sliding rangeControl','A track makes position within a range legible. The step size determines which values can be reached.','Try setting 33 km with five-unit steps. Change the increment to one.','A fine scale can still be difficult by touch. Offer a numeric alternative for exact values.','Pair the distance slider with an exact number field. Keep them synchronized and verify bounds and arrow steps.'],
 ['spinbutton','Numeric stepper',[2,0,40,0],'spin sliding','A number field supports direct entry as well as incrementing a value. It makes exact edits practical across a wide range.','Type a distance, then step it with the keyboard. Compare the pending and applied values.','A numeric quantity has arithmetic meaning. Phone numbers and identifiers should keep their original characters.','Accept a distance from 0 to 100 km. Reject invalid steps and check keyboard entry without erasing a pending value.'],
 ['switch','Immediate switches',[1,2,20,1],'switcher toggleControl','A switch represents an on or off state. Here enabling automatic updates applies a pending value immediately.','Toggle Auto apply and watch the applied distance after each edit.','Avoid immediate effects when a group of changes needs review. Keep the switch label stable.','Use a labeled switch for auto apply. Keep its label fixed and verify whether a valid pending value takes effect immediately.']
],['Match the control to the commitment','switcher spin sliding','A slider gives bounded position. A spinbutton supports precise changes. A switch signals a binary setting, so a separate Save action can create uncertainty about its state.','Set a value, change the increment and try entering an invalid step. Check which value is actually applied.'],
([mode,step,v,live])=>`<div class="ux-card"><b>Maximum distance · 0–100 km</b>${['range','number'].map((t,i)=>mode===2||mode===i?`<input type="${t}" min="0" max="100" step="${[1,5,10][step]}" value="${v}" aria-label="Distance in km, ${t}">`:'').join('')}<label><input role="switch" type="checkbox" ${live?'checked':''}> Auto apply</label><button ${live?'hidden':''}>Apply</button><p role="status">Applied · ${v} km</p></div>`,
box=>{
 const inputs=[...box.querySelectorAll('input:not([type=checkbox])')],toggle=box.querySelector('[role=switch]'),apply=box.querySelector('button'),msg=box.querySelector('[role=status]');
 let value=inputs[0].value;
 const commit=()=>{msg.textContent='Applied · '+value+' km'};
 for(const input of inputs)input.oninput=()=>{
  const valid=input.value!==''&&input.checkValidity();apply.disabled=!valid;
  if(!valid){msg.textContent='Use 0–100 in steps of '+input.step+' km.';return}
  value=input.value;inputs.forEach(x=>{if(x!==input)x.value=value});
  if(toggle.checked)commit();else msg.textContent='Pending · '+value+' km';
 };
 toggle.onchange=()=>{apply.hidden=toggle.checked;if(toggle.checked&&!apply.disabled)commit()};
 apply.onclick=commit;
});
lab([range('Tools',3,6,'','Compare the number of Tab stops.'),on('Arrow navigation','One Tab stop with arrow keys inside the toolbar.'),on('Visible labels','Keep the full accessible name.'),on('Extra hint','Focus or hover over a tool, then press Escape.')],[
 ['toolbar','Toolbar & roving tabindex',[5,1,1,0],'bar keys','A composite toolbar can use one Tab stop and move focus within the group with arrow keys. This shortens repeated trips past the group.','Tab into the tools and try Left, Right, Home and End. Tab out, then come back.','Arrow navigation must be predictable. An ordinary group of buttons may be easier for a small set.','Group map tools with a labeled toolbar. Retain the last focused tool and test Tab, Shift+Tab, arrows and Home/End.'],
 ['tooltip','Hover and focus tips',[4,0,0,1],'hover tip','A short explanation can supplement an unfamiliar icon. Making it available on focus and hover gives keyboard and pointer users access.','Focus a tool, move the pointer into its hint, then dismiss the hint with Escape.','Essential instructions should remain visible. Touch users may have no hover. Use a dialog for interactive help.','Explain each unfamiliar tool on focus and hover. Keep the hint reachable by pointer, dismissible with Escape and free of interactive controls.'],
 ['label-name','Visible label & accessible name',[3,1,1,1],'named functional','Speech users may speak the visible label. Including those words in the accessible name helps connect the spoken command to the intended control.','Toggle labels and activate a symbol. Compare the name shown below with the label.','A descriptive name helps assistive technology but an unfamiliar icon can still confuse sighted users.','Keep the visible action words in the accessible name. Check the accessibility tree and test speech input with labels shown.']
],['Separate a name from a hint','named hover bar','The name identifies the action. A description adds context. Extra content triggered by hover or focus has dismissibility, persistence and hoverability requirements with defined exceptions.','Identify the action before showing the hint. Move focus to the next control after pressing Escape.'],
([n,roving,labels,hints],s,id)=>`<div class="ux-line" role="${roving?'toolbar':'group'}" aria-label="Map tools">${['Save','Pin','Print','Share','Locate','Edit'].slice(0,n).map((v,i)=>`<span class="ux-tool"><button aria-label="${v}" ${hints?'aria-describedby="'+id+i+'"':''} tabindex="${roving&&i?-1:0}">${['☆','⚑','▤','↗','◎','✎'][i]} ${labels?v:''}</button>${hints?`<span role="tooltip" id="${id}${i}">${['Keep offline','Mark start','Make a paper copy','Send a link','Find trailhead','Change stops'][i]}</span>`:''}</span>`).join('')}</div><p role="status">Select a tool to see its accessible name.</p><button>Leave tools</button>`,
(box,s,refresh,[n,roving])=>{
 const all=[...box.querySelectorAll('.ux-tool button')],msg=box.querySelector('p');
 all.forEach((b,i)=>{
  b.onfocus=()=>{delete b.parentNode.dataset.hide;if(roving)all.forEach(btn=>btn.tabIndex=btn===b?0:-1)};
  b.parentNode.onpointerenter=()=>delete b.parentNode.dataset.hide;
  b.onclick=()=>msg.textContent='Accessible name · '+b.getAttribute('aria-label');
  b.onkeydown=e=>{const j={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];if(roving&&j!=null){e.preventDefault();all[j].focus()}};
 });
 box.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();all.forEach(b=>b.parentNode.dataset.hide='1')}};
 box.querySelector('p+button').onclick=()=>msg.textContent='Outside toolbar';
});

group='Inclusive navigation';
lab([range('Links before content',3,10,'','Count the Tab stops.'),on('Skip link','Jump to the route list.'),range('Sticky header',32,96,'px','Try a taller header.',8),on('Scroll clearance','Reserve the header height above the target.')],[
 ['skip-links','Skip links & landmarks',[8,1,48,1],'skip skiplink regions','A skip link bypasses repeated navigation. A named region also lets assistive technology users navigate by structure.','Activate Skip to walks and continue with Tab. Compare the number of stops without it.','A visible shortcut and landmark navigation serve overlapping audiences. Neither repairs a confusing content order.','Add a keyboard skip link before repeated navigation and label the route region. Verify the next Tab enters the list.'],
 ['sticky-focus','Focus behind sticky headers',[6,1,80,0],'obscured focus-visible','A sticky layer occupies space even when a browser scrolls the focused control to the top edge. Scroll clearance reserves that space.','Activate Skip to walks with clearance off, then repeat with it on.','WCAG 2.2 AA concerns complete obstruction by author content. Aim for full visibility and check overlays at large zoom.','Keep focus visible below the sticky bar. Match scroll clearance to header height and test forward and backward navigation.']
],['Scroll the correct container','skip obscured','An internal scroller and the outer page have separate scroll positions. This example deliberately aligns a focused control at the start of the inner scroller.','Try the tallest header and reverse through the controls. Repeat at a narrow width.'],
([n,skip,h,pad])=>`<div class="ux-scroll" style="scroll-padding-top:${pad?h+6:0}px"><div style="position:sticky;top:0;background:#163e40;color:white;height:${h}px;padding:6px;z-index:3">Waymark</div>${skip?'<button data-jump>Skip to walks</button>':''}<nav aria-label="Sample routes">${rows(Array.from({length:n},(_,i)=>'<button>Region '+(i+1)+'</button>'))}</nav><section aria-label="Walks">${rows(trails.map(x=>'<button>'+x+'</button>'))}</section></div><p role="status">Choose a region or walk.</p>`,
box=>box.onclick=e=>{if(e.target.matches('[data-jump]')){const b=box.querySelector('section button');b.focus();b.scrollIntoView({block:'start'})}else if(e.target.matches('button'))box.querySelector('p').textContent=e.target.textContent});
lab([range('Stops',3,6,'','Length of the route.'),on('Move buttons','Provide a single-pointer alternative.'),range('Map zoom',1,4,'×','Magnify the central route.'),on('Zoom buttons','Allow zooming without a gesture.')],[
 ['drag-alternative','Alternatives to drag and drop',[4,1,1,0],'drag keys','A drag requires continuous control while moving. Move buttons split the same reorder into discrete actions.','Drag a stop on desktop or use Move up and Move down. Verify the resulting order.','Keyboard support alone does not give a single-pointer alternative. The drag example uses desktop browser dragging.','Keep drag sorting and add labeled move buttons. Preserve focus on the moved item and announce the new position.'],
 ['gesture','Gesture alternatives',[3,0,2,1],'gestures drag','A single tap on a zoom button can replace a multipoint pinch. Both should lead to the same range of useful scales.','Change zoom with the buttons. Watch the route around the center marker.','This model illustrates a zoom alternative and does not implement pinch. Dragging and path gestures have separate WCAG criteria.','Pair pinch zoom with single-tap controls. Keep the focal point stable and test both scale limits.']
],['Separate a gesture from its outcome','gestures drag','WCAG addresses multipoint or path-based gestures separately from dragging. Check whether each underlying action has a simple pointer route unless an exception applies.','Reorder the first stop to last without dragging. Repeat zooming using only taps.'],
([n,move,z,zoom],s)=>{
 if(s.order?.length!==n)s.order=trails.slice(0,n);
 return `<svg viewBox="0 0 300 72" role="img" aria-label="Trail map at ${z} times zoom" style="width:100%;background:#dfebdd"><g transform="translate(150 36) scale(${z})"><path d="M-145 24Q-90 -60 0 0T145 -24" stroke="#28665b" stroke-width="4" fill="none"/><circle r="5" fill="#b84614"/></g></svg>
 <div class="ux-line">${zoom?'<button data-zoom="-1">−</button><button data-zoom="1">+</button>':''}${z}×</div>${rows(s.order.map((v,i)=>`<div draggable="true" data-pos="${i}">${i+1}. ${v} ${move?[-1,1].map(d=>`<button data-move="${d}" aria-label="Move ${v} ${d<0?'up':'down'}" ${i+d<0||i+d>=n?'disabled':''}>${d<0?'↑':'↓'}</button>`).join(''):''}</div>`))}<div role="status">${s.msg||''}</div>`;
},(box,s,refresh,[n,move,z])=>{
 let from;
 function shift(i,j){const v=s.order.splice(i,1)[0];s.order.splice(j,0,v);s.msg=v+' moved to position '+(j+1);refresh('[data-pos="'+j+'"] button:enabled')}
 box.querySelectorAll('[data-pos]').forEach((el,i)=>{el.ondragstart=e=>{from=i;e.dataTransfer.setData('text/plain',String(i))};el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();if(from!=null)shift(from,i)}});
 box.onclick=e=>{const d=e.target.dataset;if(d.move){const i=+e.target.parentElement.dataset.pos;shift(i,i+Number(d.move))}
 if(d.zoom){const slider=document.getElementById('slider2');slider.value=Math.max(1,Math.min(4,z+Number(d.zoom)));slider.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#after [data-zoom="'+d.zoom+'"]')?.focus({preventScroll:true})}};
});
lab([pick('Image purpose','Decorative|Informative|Action','Use the image in three contexts.'),pick('Alternative','None|Appearance|Purpose','Compare what the text conveys.'),on('Text-only view','Remove the artwork to inspect the message.')],[
 ['alt-text','Contextual alt text',[1,2,0],'decision alt','The same picture can decorate a heading or explain a route. The information lost when the picture disappears determines the useful alternative.','Switch the image purpose and then remove the artwork. Is the detour still clear?','The text-only view is illustrative. Inspect the accessibility tree and actual reading order.','Give the route map a concise alternative identifying the detour. Keep decorative repeats silent and verify the information without images.'],
 ['functional-image','Functional images',[2,1,0],'functional named','For an image-only button the useful name is its action. A visual inventory of lines and dots does not say where pressing it leads.','Compare Appearance with Purpose in the action context, then activate the map.','Visible text alongside an icon may already name the control. Avoid repeating that label.','Name the map button by its destination, keep decorative shapes silent and verify its name with the image hidden.']
],['Decide what the picture contributes','decision functional','WAI separates decoration, information and functionality. A complex route map may also need a longer equivalent description.','Remove the artwork. Can a reader still name the action or identify which crossing to take?'],
([purpose,alt,text])=>{
 const name=['','Green line with two circles',['','Use the east bridge. West crossing closed.','Open route directions'][purpose]][alt];
 const image=text?name||'No alternative':`<svg viewBox="0 0 260 96" width="100%" ${name?'role="img" aria-label="'+name+'"':'aria-hidden="true"'}><rect width="260" height="96" fill="#dfebe1"/><path d="M0 50H260" stroke="#92bbcd" stroke-width="16"/><path d="M35 83H205V14" fill="none" stroke="#075744" stroke-width="5"/><circle cx="35" cy="83" r="6"/><circle cx="205" cy="14" r="6"/><text x="20" y="34">West closed</text><text x="123" y="70">East bridge</text></svg>`;
 return `<h3>${['Walk of the day','Crossing change','Directions'][purpose]}</h3>${purpose===2?'<button style="width:100%">'+image+'</button>':image}<p>Alternative · ${name||'Empty'}</p><p role="status"></p>`;
},box=>box.onclick=e=>{if(e.target.closest('button'))box.querySelector('[role=status]').textContent='Turn east at the fork. Cross the east bridge.'});
group='Forms, trust & localization';
lab([pick('Identity fields','Full name|Given + family','Try a single name.'),pick('Sample name','Amara Okafor|Sari|林 小雨','Fictional test data.'),on('Autofill purpose','Expose standard autocomplete tokens.'),on('Reuse details','Reuse the saved contact for this plan.')],[
 ['personal-names','Names across cultures',[1,1,0,0],'names intlName','A mandatory family name can block a person who uses a single name. A single full-name field avoids guessing how components should be split.','Select Sari, then compare both forms. Look at the empty second box.','Ask for separate parts when the service actually uses them. This sample split is deliberately naive.','Use a full-name field unless the workflow needs separate parts. Preserve spacing, accents and single names through review.'],
 ['autocomplete','Input purpose & autofill',[0,0,1,0],'auto autofill','A standard autocomplete token identifies what personal information belongs in a field. A visible label identifies it for the reader.','Toggle Autofill purpose and inspect the tokens below the sample values.','The model displays metadata. Actual autofill depends on browser settings and saved data.','Pair visible labels with appropriate autocomplete tokens for the user’s contact details. Test keyboard navigation and autofill in a real form.'],
 ['redundant-entry','Reuse previous answers',[0,2,1,1],'repeat multi','Carrying answers into a later step reduces recall and repeated typing. Here a saved contact can be reused or changed.','Turn reuse off, then on. Compare how much typing remains before review.','Some values must be re-entered for security or because they expired. Avoid exposing another person’s data.','Offer to reuse valid contact details in this process. Preserve an edit path and verify that changing an answer updates review.']
],['Test international names and repeat steps','intlName repeat','Do not infer a family name from the last word. WCAG 2.2 addresses redundant entry within one process and permits exceptions. These fields contain fictional data.','Compare a single name and a family-first name, then inspect the final review rather than just the field labels.'],
([parts,i,auto,reuse])=>{
 const name=['Amara Okafor','Sari','林 小雨'][i],bits=name.split(' ');
 return `<b>Previous contact · ${name}</b><p>${reuse?'Reusing details · edit below':'Enter contact for this plan'}</p>${(parts?[['Given name','given-name',bits[0]],['Family name','family-name',bits[1]]]:[['Full name','name',name]]).concat([['Email','email','guest@example.invalid']]).map(([label,token,v])=>`<label>${label}<input autocomplete="${auto?token:'off'}" value="${reuse?v||'':''}" placeholder="${v||'Missing part'}"></label><small>${auto?token:'No purpose token'}</small>`).join('')}<button>Review contact</button><p role="status"></p>`;
},box=>box.querySelector('button').onclick=()=>box.querySelector('p:last-child').textContent=Array.from(box.querySelectorAll('input'),x=>x.value||'Missing').join(' · '));
lab([pick('Locale','US English|German|Arabic','Date order, digits and punctuation follow the locale.'),on('Right-to-left layout','Set the base direction.'),range('Distance',1,10,' km','Format a fractional distance.'),on('Isolate route code','Wrap the mixed-direction code in bdi.')],[
 ['rtl','Right-to-left layout',[2,1,5,0],'rtl logical','Document direction shifts inline start and end. Logical padding and borders follow the writing direction without mirroring every symbol.','Toggle the layout. Watch the colored edge and the alignment of the Arabic text.','A compass or real map describes space. Do not mirror geographic meaning when switching direction.','Use the correct document direction and logical spacing. Keep geographic directions stable and test mixed-script content.'],
 ['bidi','Bidirectional text isolation',[2,1,4,1],'bidi rtl','Isolating a run of unknown direction limits its effect on nearby punctuation and numbers. This matters when an Arabic sentence includes a Latin identifier.','Toggle isolation and inspect the code next to the punctuation. Try copying the identifier.','Some combinations look identical. Check the underlying reading order with real localized content.','Isolate embedded route identifiers in localized sentences. Preserve the exact string and verify punctuation and copy order.'],
 ['locale','Localized dates & numbers',[1,0,7,1],'calendar numbers dates','One instant and one quantity can appear in different orders and numeral systems. Locale-aware formatting keeps the underlying data separate from presentation.','Switch between the three locales. Check day and month order and the decimal separator.','Locale does not establish a time zone. This example holds UTC constant.','Format distances and dates with the reader’s locale and the specified time zone. Compare the same trip across three locales.']
],['Direction and formatting solve different problems','rtl bidi calendar numbers','The base direction governs layout. Isolates scope mixed text. Intl formats values. Testing all three separately can uncover bugs hidden by a translated screenshot.','Compare the Arabic sample in both directions. Verify that the underlying route ID and UTC date stay fixed.'],
([i,rtl,k,iso])=>{
 const locale=['en-US','de-DE','ar-EG'][i],code=iso?'<bdi>AB-12</bdi>':'AB-12';
 return `<div class="ux-card" dir="${rtl?'rtl':'ltr'}" lang="${locale}" style="border-inline-start:6px solid #b66327;text-align:start"><b>${['Route','Wanderweg','المسار'][i]} · ${code} (3)</b><h3>${new Intl.DateTimeFormat(locale,{dateStyle:'short',timeZone:'UTC'}).format(Date.UTC(2027,3,7))}</h3>${new Intl.NumberFormat(locale,{style:'unit',unit:'kilometer'}).format(k+.45)}</div><p>7 April 2027 · UTC · ${iso?'Isolated code':'Inline code'}</p>`;
});

lab([pick('Task','Sign in|Add a file|Choose cookies','All three exercises use sample data only.'),on('Explain the choice','Explain requirements before the action.'),on('Offer a second path','Compare recovery options.')],[
 ['accessible-auth','Accessible authentication',[0,1,1],'auth password','Requiring recall or manual transcription can block sign-in. Password manager support, paste and suitable alternatives reduce that burden.','Reveal the fictional password and look for the alternative way to sign in.','This is a nonfunctional sign-in mockup. A real flow needs separate security and accessibility testing at every step.','Allow password manager autofill and paste. Make reveal reversible and test every authentication step without relying on recall.'],
 ['file-upload','File selection & recovery',[1,1,1],'upload forms/notifications','File limits shown before selection help people choose a usable file. A specific rejection can explain what to change.','Try the large file and then the small file. Check which action recovers from rejection.','These are simulated sizes. Actual validation must still happen on the server.','Show file limits before selection. Name a rejected file, explain why and allow replacement without losing other answers.'],
 ['cookie-choice','Consent choices',[2,1,1],'cookies','Choice architecture changes how easy it is to say no. Parallel actions let people compare optional tracking choices at the same point.','Compare the paths to accept and reject. Turn the second path off to see the missing choice.','A demonstration of controls does not establish legal compliance. No preferences or cookies are stored here.','Give optional analytics equally clear accept and reject controls. Explain the effect and verify both outcomes.']
],['Find the unavailable path','auth upload cookies','These flows share a design question. Can someone proceed after a constraint, failure or refusal? The sample deliberately lets you remove a choice to expose the failure.','Disable the alternative action and state what a person would need to do next. Restore it and count the steps.'],
([mode,hint,option])=>`<div class="ux-card"><h3>${['Sign in','Add route photo','Optional analytics'][mode]}</h3>
 ${hint?['Use a saved password or paste it.','JPEG up to 5 MB.','Analytics helps count visits. The planner works without it.'][mode]:''}
 ${mode===0?'<p><output>••••••••</output> <button data-show>Show</button></p>':''}
 <div class="ux-line">${buttons([['Continue','Use a sign-in link'],['ridge.jpg · 9 MB','lake.jpg · 2 MB'],['Accept analytics','Reject analytics']][mode].slice(0,option+1),-1)}</div><p role="status">Simulation only</p></div>`,
(box,s,r,[mode])=>box.onclick=e=>{
 const b=e.target;if(b.dataset.show!=null){const show=b.textContent==='Show';b.textContent=show?'Hide':'Show';box.querySelector('output').textContent=show?'demoOnly':'••••••••'}
 if(b.dataset.index!=null)box.querySelector('[role=status]').textContent=[['Demo session','Sign-in link requested'],['ridge.jpg exceeds 5 MB. Choose a smaller JPEG.','lake.jpg accepted'],['Analytics accepted','Analytics rejected']][mode][+b.dataset.index]
});
lab([pick('Entry','Address|Email|Phone','Use only the fictional sample values.'),on('Explain format','Provide an example or next step.'),on('Flexible input','Compare manual entry and forgiving formats.')],[
 ['address-entry','Address lookup fallback',[0,1,1],'address autofill','A postcode lookup shortens familiar addresses but can miss newly built homes and international addresses. A manual path keeps those people moving.','Try the unlisted address. Disable flexible input and look for the way forward.','A form tied to a specific delivery area may still need an eligibility check after entry.','Provide manual address entry when lookup fails. Preserve typed values and check a new property and an international address.'],
 ['email-entry','Email entry & verification',[1,1,1],'email autofill','A format check can catch a missing domain. It cannot tell whether the person has access to that mailbox. Allowing paste avoids an unnecessary transcription step.','Try the incomplete address, then paste a fictional address. Compare a format check with ownership verification.','Only request mailbox verification if the service needs it. This sample never sends mail.','Allow pasted email, label the field and explain why it is needed. Distinguish invalid format from an unverified address.'],
 ['phone-entry','Phone numbers as text',[2,1,1],'phone auto','Phone numbers are identifiers. A text-like telephone control preserves a leading zero, plus sign and separators, even when a numeric keypad is useful.','Test the spaced number with flexible input on and off. Check whether punctuation blocks progress.','This exercise compares format rules. Real parsing needs a country context and cannot establish reachability.','Use a tel field with a visible example. Accept common separators and country codes, then verify the original number survives review.']
],['Decide what needs validating','address email phone','Lookup coverage, correct formatting and proof of ownership are three different questions. This sample uses local checks with reserved example data.','Try the suggested input, explain why it was rejected and decide whether the service really needs that restriction.'],
([mode,hint,flex])=>`<div class="ux-card"><b>${['Mailing address','Contact email','Telephone'][mode]}</b>
 <p>${hint?['Try a postcode or enter an unlisted address.','For your itinerary. Try walker@example.invalid.','Include the country code if needed.'][mode]:'Use fictional data only.'}</p>
 <label>${['Postcode','Email','Phone'][mode]}<input type="${['text','email','tel'][mode]}" required autocomplete="off" value="${['NEW 123','walker@','+44 7700 900123'][mode]}"></label>
 <button>${mode?'Check format':'Find address'}</button> <small>${flex?['Manual fallback offered','Allow pasted addresses and + tags','Allow separators and country code'][mode]:['Lookup only','Strict sample rule excludes + tags','Digits only'][mode]}</small>
 <p role="status"></p>${mode===0&&flex?'<details><summary>Enter address manually</summary><label>Full address<textarea rows="2"></textarea></label></details>':''}</div>`,
(box,s,r,[mode,,flex])=>{
 const input=box.querySelector('input'),out=box.querySelector('[role=status]');
 box.querySelector('button').onclick=()=>{
  const text=input.value.trim();
  if(!mode)out.textContent='No match in the sample list.'+(flex?' Enter the address below.':'');
  if(mode===1)out.textContent=!input.validity.valid?'Enter an address with a domain.':!flex&&text.includes('+')?'The strict rule rejects + tags.':'Format accepted. Mailbox ownership is unknown.';
  if(mode===2)out.textContent=(flex?/^\+?[0-9 ()-]*\d[0-9 ()-]*$/:/^\d+$/).test(text)?'Format accepted · '+text:'The format rule rejected this number.';
 };
});
lab([range('Required tasks',2,5,'','The final step depends on the earlier tasks.'),on('Show dependencies','Explain a locked step.'),on('Consistent help','Keep the help action in the same relative order.')],[
 ['task-list','Task lists & dependencies',[5,1,1],'tasks multiple','A task list tracks completion across several activities. Independent tasks can be completed in any order, while a dependent task needs a clear prerequisite.','Finish the middle task first. Watch when the final action becomes available.','A simple linear flow may need only a step indicator. A task list is useful when people choose what to do next.','Expose task status and prerequisites. Allow independent work in any order and verify that changing an earlier answer updates the final step.'],
 ['consistent-help','Consistent help placement',[4,0,0],'help tasks','Moving an assistance link between steps makes the reader search again. Keeping the same relative order lets people reuse what they learned.','Complete the first task and watch where Help moves. Repeat with consistent placement enabled.','WCAG addresses repeated help mechanisms across a set of pages. This single-panel analogy cannot establish conformance.','Keep recurring Help in the same relative order across screens. Verify keyboard position and check help before and after each step.']
],['Progress and help serve different needs','multiple help','The task list tells the visitor what remains. A help mechanism offers a way to resolve uncertainty. The example uses simulated steps without submitting a plan.','Try the last step first, then finish the prerequisites out of order. Check if you can find Help again.'],
([n,why,fixed],s)=>{
 s.done??=new Set();
 const tasks=['Pick a walk','Choose a date','Add supplies','Pick a meeting point'].slice(0,n-1),count=tasks.filter((_,i)=>s.done.has(i)).length;
 const help='<details><summary>Help with the plan</summary>Complete the available tasks in any order before review.</details>';
 return `<h3>Trip preparation · ${count} of ${n-1}</h3>${fixed||count%2===0?help:''}
 ${rows(tasks.map((v,i)=>`<label><input type="checkbox" data-task="${i}" ${s.done.has(i)?'checked':''}> ${v}</label>`))}
 <button ${count<n-1?'disabled':''}>Review plan</button>${why?'<small>Review unlocks when all preparation tasks are complete.</small>':''}
 ${!fixed&&count%2?help:''}<p role="status">${fixed?'Fixed help':'Moving help'} · demo</p>`;
},(box,s,refresh)=>{
 box.onchange=e=>{const i=+e.target.dataset.task;s.done[e.target.checked?'add':'delete'](i);refresh('[data-task="'+i+'"]')};
 box.querySelector('button').onclick=()=>box.querySelector('[role=status]').textContent='Ready for review. No plan submitted.';
});
g.sources.axes=['UK Analysis Function · Chart axes','https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/'];
group='Tables & visualization';
lab([range('Rows',2,6,'','Change the size of the sample.'),on('Select rows','Expose batch selection.'),on('Expand details','Reveal optional route notes.'),pick('Order','Name|Distance','Sort the entire collection.')],[
 ['batch-actions','Bulk selection & actions',[5,1,0,0],'dataTable dataAccess','Selection changes the scope of an action. A count next to the action makes it easier to tell which records will change.','Select two walks and change sort order. Check that the selected names stay the same.','Select all is ambiguous with pagination or filters. This exercise selects visible rows only.','Keep selection bound to record IDs across sorting. Display the selected count and verify which rows a bulk action affects.'],
 ['expand-row','Expandable table rows',[3,0,1,1],'dataTable disclosure','An expandable row keeps secondary details close to the record while leaving a compact comparison surface.','Expand two walks at once. Compare how easily you can still scan the distance column.','Details behind an extra action are poor candidates for values compared frequently.','Keep common comparison columns visible. Allow row details to expand independently and test keyboard access after sorting.'],
 ['table-headers','Headers, captions & sort state',[4,0,0,1],'heads caption dataAccess','A caption names the dataset. Row and column headers supply context for each value even when the whole table is not visible.','Change Order and follow the arrow in the header. Check a distance against its row and column.','An arrow alone cannot expose sort direction to assistive technology. This sample also sets aria-sort.','Use a caption and scoped row and column headers. Mark the active sort direction and verify each value in the accessibility tree.']
],['Track identities through a sort','dataTable heads','Carbon separates table operations from row-level expansion. WAI describes the programmatic relationships between header cells and data cells.','Select an item near the bottom, expand it, then change the sort order. Confirm that selection and detail still belong to that item.'],
([n,sel,expand,sort],s)=>{
 s.selected??=new Set();s.open??=new Set();
 const data=trails.slice(0,n).map((v,i)=>({v,i,d:[9,4,8,2,7,5][i]})).sort((a,b)=>sort?a.d-b.d:a.v.localeCompare(b.v));
 const selected=data.filter(x=>s.selected.has(x.i));
 return `<table><caption>Walks near the harbor</caption><thead><tr><th scope="col" ${sort?'':'aria-sort="ascending"'}>Walk ${sort?'':'↑'}</th><th scope="col" ${sort?'aria-sort="ascending"':''}>km ${sort?'↑':''}</th></tr></thead><tbody>${data.map(({v,i,d})=>`<tr><th scope="row">${sel?`<input type="checkbox" data-row="${i}" aria-label="Select ${v}" ${s.selected.has(i)?'checked':''}>`:''}${v}${expand?`<details data-row="${i}" ${s.open.has(i)?'open':''}><summary>Notes</summary>${i%2?'Stone steps':'Level gravel'} · ${d*15} minutes</details>`:''}</th><td>${d}</td></tr>`).join('')}</tbody></table>
 ${sel?`<button ${selected.length?'':'disabled'}>Review ${selected.length} selected</button><p role="status" hidden>${selected.map(x=>x.v).join(', ')}</p>`:''}`;
},(box,s,refresh)=>{
 box.onchange=e=>{const i=+e.target.dataset.row;s.selected[e.target.checked?'add':'delete'](i);refresh('input[data-row="'+i+'"]')};
 box.querySelectorAll('details').forEach(el=>el.ontoggle=()=>s.open[el.open?'add':'delete'](+el.dataset.row));
 box.onclick=e=>{if(e.target.matches('button'))box.querySelector('p').hidden=false};
});
lab([range('Start scale at',0,78,'','Shorten the axis to exaggerate differences.'),range('Second count',82,100,'','Compare against 80 saves.'),on('Show values','Print the counts at the bars.'),on('Text equivalent','Describe the comparison without color.')],[
 ['chart-baseline','Bar chart baseline',[70,86,1,0],'axes complex use-of-color','Bar length encodes distance from the baseline. Starting at 70 turns counts of 80 and 86 into lengths of 10 and 16, visually amplifying a modest gap.','Move the baseline to zero while keeping both numbers fixed. Compare apparent differences.','A line chart can use a narrower labeled range when the question concerns variation rather than absolute length.','Plot both counts from zero on a shared scale. Keep labels visible and verify bar lengths against the data.'],
 ['chart-description','Chart text alternatives',[0,92,0,1],'complex alt','A useful description reports the comparison the reader needs. A short chart title alone cannot convey the magnitude of the gap.','Hide direct labels. Can you recover the two values and the difference from text?','A single sentence can miss important distributions. Offer structured data for complex charts.','Provide a concise trend summary plus accessible values. Verify that the comparison remains possible without seeing the bars.']
],['Keep the denominator visible','complex','The length calculation here is (count minus baseline) divided by (100 minus baseline). WAI recommends representing essential information from complex images in text.','Set the count to 90 and predict how the visual ratio changes when the axis starts at 75.'],
([base,v,show,alt])=>`<h3>Saved routes · sample counts</h3><div role="img" aria-label="Saves by week">${[80,v].map((x,i)=>`<p>Week ${i+1} ${show?'· '+x:''}</p><div class="ux-track"><div style="width:${(x-base)/(100-base)*100}%"></div></div>`).join('')}<small>Scale ${base} – 100</small></div>${alt?`<p>Weekly saves increased from 80 to ${v}, a gain of ${v-80}.</p>`:''}`);
group='Feedback, motion & speed';
lab([range('Delay',200,2600,' ms','Simulated wait, independent of network speed.',200),on('Acknowledge immediately','Show the pending state on activation.'),on('Reserve image space','Hold the final image height before loading.'),on('Simulate failure','Try a recoverable error.')],[
 ['inline-loading','Inline loading & retry',[1200,1,1,1],'inline status-messages','A pending indicator near the triggering action explains which operation is in flight. Keeping context makes retry easier.','Press Load photo. Compare immediate feedback with a silent wait. Retry after the failure.','A pending label cannot resolve a stuck request. Define a timeout and recovery behavior.','Acknowledge the request at the button, prevent duplicate submissions and preserve inputs on retry. Test a slow failure.'],
 ['layout-shift','Layout stability · CLS',[1000,1,0,0],'cls lcp','When late content has no reserved space, existing elements move. Reserving the image slot lets surrounding content keep its position.','Load the photo with reservation off and watch the route title. Repeat with it on.','This shows movement, not a CLS score. Recent user input and layout shift windows affect the actual metric.','Reserve image dimensions and test late loads on slow connections. Measure layout shifts separately from load time.'],
 ['response-time','Interaction latency · INP',[2000,0,1,0],'inp inline','Feedback on the next paint tells a user the input registered. Finishing the operation can take longer. These are separate moments.','Compare the first visible reaction with the arrival of the image.','The timer simulates delayed feedback. INP measures actual interaction-to-paint latency across eligible interactions and needs browser instrumentation.','Render an immediate response to input. Separate deferred work and measure interaction latency on the target device.']
],['Three clocks for one request','inp cls lcp','Response latency, visual stability and delivery of the largest content element answer different questions. This timer does not measure Web Vitals.','Watch the button, the title and the image separately. Which changes when only the reserved space changes?'],
([delay,ack,space,fail])=>`<button>Load photo</button><small> ${delay} ms · ${ack?'pending label':'silent'} · ${fail?'first attempt fails':'success'}</small><p role="status"></p><div class="ux-photo" style="min-height:${space?110:0}px"></div><h3>Beacon ridge</h3>4 km · bring water`,
(box,s,r,[delay,ack,space,fail])=>{
 let pending=false,attempt=0,timer;
 const b=box.querySelector('button'),msg=box.querySelector('p'),image=box.querySelector('.ux-photo');
 b.onclick=()=>{if(pending)return;pending=true;msg.textContent=ack?'Loading…':'';image.innerHTML='';
 timer=setTimeout(()=>{pending=false;if(fail&&!attempt++){msg.textContent='Photo unavailable. Try again.';b.textContent='Retry';return}
 msg.textContent='Photo ready';b.textContent='Replay';image.innerHTML='<div class="ux-landscape" role="img" aria-label="Illustrated mountain ridge"></div>'},delay)};
 return {dispose:()=>clearTimeout(timer)};
});
lab([range('Cards',2,6,'','Available walks.'),range('Slide time',1,5,' s','Delay between automatic changes.'),on('Reduce motion','Remove the entrance transition.'),on('Position label','Show the current card number.')],[
 ['carousel','Carousel playback',[5,2,0,1],'slides pause','A carousel shows one item at a time. Manual controls and a position label make the hidden collection easier to navigate.','Start rotation, then move focus to Next. Check that automatic changes stop.','Important material can remain unseen. Compare with a list when users need to scan every choice.','Start the carousel paused. Provide previous, next and stop controls, and stop rotation on focus or pointer entry.'],
 ['reduced-motion','Reduced motion',[3,3,1,1],'x117 motionPref animation-from-interactions','A transition can show where a panel went. A direct state change preserves the result when motion is distracting.','Press Next with reduction on and off. The OS preference also suppresses motion.','Removing motion should leave the new location and state understandable. Test the actual platform setting.','Respect reduced motion and provide direct transitions. Keep the current position visible and verify the same navigation works.']
],['Pausing is different from reducing movement','slides pause motionPref','Pausing stops future automatic changes. Reducing motion can suppress a transition even during manual navigation. The example begins paused.','Try Next, then start playback and move keyboard focus to a different control. Check which behavior changes.'],
([n,t,reduce,pos])=>`<div class="ux-line"><button>Play</button><button>Previous</button><button>Next</button></div><div class="ux-card"><div class="ux-landscape"></div><h3></h3></div><small>${n} walks · ${t}s · ${reduce?'Cut':'Slide'} · ${pos?'numbered':'titles only'}</small>`,
(box,s,r,[n,t,reduce,pos])=>{
 const [play,prev,next]=box.querySelectorAll('button'),h=box.querySelector('h3'),card=box.querySelector('.ux-card');
 let timer,i=0;
 function stop(){clearInterval(timer);timer=null;play.textContent='Play'}
 function move(d){i=(i+d+n)%n;h.textContent=(pos?(i+1)+' / '+n+' · ':'')+trails[i];card.firstElementChild.style.filter='hue-rotate('+i*24+'deg)';if(d&&!reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{transform:'translateX(12%)'}, {transform:'none'}],{duration:280})}
 move(0);play.onclick=()=>{if(timer)return stop();play.textContent='Pause';timer=setInterval(()=>move(1),t*1000)};
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 box.onfocusin=box.onpointerenter=stop;
 return {dispose:stop};
});

group='Game interfaces';
lab([range('Text size',12,28,'px','Size of HUD and dialogue.',2),range('Backdrop',0,100,'%','Separate text from the sky.',10),pick('Dialogue','Speech only|Speaker|Speaker + sounds','Compare available information without audio.'),on('Objective reminder','Show the next step alongside the marker.')],[
 ['hud','HUD hierarchy & objective cues',[16,80,0,1],'x109 x114','A waypoint answers where to go. The objective explains what to do when you arrive. Displaying both reduces the need to reopen a quest log.','Hide the reminder and try to name the next action using just the marker.','Persistent overlays can compete with the play area. Let experienced players hide or recall them.','Pair the waypoint with a short active objective and a way to recall it. Verify the goal remains clear after returning to play.'],
 ['captions','Subtitles vs sound captions',[18,70,2,0],'x104 x103','Speech alone leaves out sounds that explain the action. Speaker labels and directional sound descriptions can make offscreen events understandable.','Switch to speech only. What happened on the left, and who is speaking?','This still frame tests content and placement. Test timing, line breaks and competing dialogue during actual play.','Caption relevant non-speech cues and identify offscreen speakers. Keep the objective clear and test with sound muted.'],
 ['hud-scale','HUD scale & text backing',[22,30,1,1],'x101 x102','A backing separates the text from unpredictable scenery. Scaling the text changes both reading distance and the area it occupies.','Lower backdrop opacity over the bright sky. Increase text size and check for collisions.','These browser sizes are sample values. Test at target viewing distance and across actual scenes.','Provide independent HUD text scaling and backing opacity. Stress long dialogue over light and dark environments.']
],['Test the information lost with a channel','x103 x104 x109','Xbox accessibility guidance distinguishes spoken dialogue, significant non-speech cues and task objectives. This scene is a fictional still with scripted text.','Hide the reminder and sound descriptions separately. Ask someone to identify the next action and which side the signal came from.'],
([font,opacity,mode,goal])=>`<div class="ux-game" style="font-size:${font}px;--back:rgba(7,22,28,${opacity/100})"><div>${goal?'Light the beacon · ':''}180 m ↗</div><strong>◇</strong><div>${mode===2?'[Bell rings to the left]<br>':''}${mode?'Rowan · ':''}Take the upper path.</div></div>`);
lab([pick('Input','Keyboard|Gamepad','Preview device-specific labels.'),pick('Interact','E / A|F / X|Q / Y','Swap action bindings together.'),pick('Activation','Press|Hold|Toggle','Compare sustained and discrete input.'),on('Update prompts','Match on-screen hints to the current mapping.')],[
 ['remapping','Control remapping',[0,1,0,1],'x107 x112','Remapping changes the relationship between an action and a physical input. Hard-coded prompts can keep teaching the old binding.','Swap Interact and disable prompt updates. Compare the control legend with the action button.','These are simulated mappings. Real remapping also needs conflict handling and a reset path.','Bind controls by action. Update hints and menus after remapping and verify conflicting assignments have a recovery path.'],
 ['input-hints','Device-aware input prompts',[1,2,0,1],'x107 x114','An action name stays constant across devices while the displayed key or button changes. A consistent name keeps instructions understandable.','Switch device and check whether both labels still identify Interact.','Avoid rapid hint changes from noisy device signals. This example uses a manual selector.','Generate prompts from the active input device and current bindings. Verify a controller swap during a tutorial.'],
 ['hold-toggle','Hold vs toggle',[1,0,2,1],'x107','Sustaining pressure can be difficult during another action. A toggle trades that physical demand for a remembered state.','Press and release in Hold mode. In Toggle mode check what happens after a second press.','A latched action needs clear status and an obvious exit. Check the effect of losing focus.','Offer hold and toggle behavior for the same action. Indicate the active state and check release, cancellation and repeated activation.']
],['Separate binding, prompt and behavior','x107 x114','A binding selects the physical control. A prompt explains it. The activation model determines whether the action lasts after release.','Use the on-screen button with mouse or keyboard. Verify that releasing a hold ends the action even outside the button.'],
([device,binding,type,update])=>{
 const names=device?['A','X','Y']:['E','F','Q'];
 return `<div class="ux-card"><b>${device?'Gamepad':'Keyboard'} · Interact = ${names[binding]}</b><p>${['Press','Hold','Toggle'][type]} · ${update?'Live binding':'Original binding'}</p><button>${names[update?binding:0]} · Interact</button><p role="status">Ready</p></div>`;
},(box,s,r,[,,mode])=>{
 const b=box.querySelector('button'),msg=box.querySelector('[role=status]');
 let active=false,count=0;
 const set=v=>{active=v;msg.textContent=v?'Active':'Released';if(mode===2)b.setAttribute('aria-pressed',v)};
 if(mode===1){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true)};b.onlostpointercapture=b.onpointercancel=b.onblur=()=>set(false);
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key))set(true)};b.onkeyup=()=>set(false);
 }else b.onclick=()=>{if(mode===2)set(!active);else msg.textContent='Activated '+(++count)+' times'};
});
group='UX research & discovery';
lab([pick('Method','Interview|Observe|Usability test','Choose evidence for the research question.'),pick('Prompt','Neutral|Leading','Look for words that reveal the intended answer.'),pick('Participant','New walker|Returning walker|Keyboard user','Compare experience and access needs.'),on('Record with consent','Review participation terms before recording.')],[
 ['interview','User interviews',[0,0,1,0],'interview consent','An open question about a recent event can uncover goals, context and workarounds. The answer is a recollection.','Compare both prompts. Which lets the walker describe an unexpected reason?','What people remember doing may differ from actual behavior. Observe the task when sequence matters.','Prepare neutral prompts about a recent planning experience. Preserve the participant’s language and list follow-up probes.'],
 ['contextual','Contextual inquiry',[1,0,2,0],'context interview','Seeing a task in its usual setting can reveal interruptions and equipment that a scripted session leaves out.','Switch from Interview to Observe and inspect the evidence to capture.','Observation changes behavior too. Respect bystanders and agree what can be recorded.','Plan an observation in a familiar setting. Separate observed steps from interpretation and note interruptions without recording unnecessary data.'],
 ['moderated','Moderated usability testing',[2,1,0,1],'usertest proto','A goal-based task shows whether the interface supports a realistic outcome. Naming the exact control removes the discovery problem.','Replace the leading instruction with the neutral version. Decide what would count as unassisted success.','Moderator help can change a result. Track assistance separately and avoid treating this planning sample as a session.','Write a neutral usability task for finding an easy walk. Define success and record assistance, errors and recovery separately.'],
 ['recruitment','Recruitment & informed consent',[2,0,2,1],'recruit consent','Selecting likely users and accommodating access needs changes which problems a study can reveal. Recording calls for a clear agreement.','Change participant and inspect the setup. Compare recording with notes only.','A small sample cannot establish prevalence. This planning card collects no personal information.','Plan recruitment around relevant experience and access needs. Explain purpose, data handling and withdrawal before collecting evidence.']
],['Ask, observe or test?','interview context usertest consent','Choose interviews for accounts of experience, observation for real surroundings and task testing for behavior with a design. The exercise creates a discussion guide, never research results.','Keep the same participant and change only the method. Write one question that the resulting evidence cannot answer.'],
([m,lead,p,record])=>`<div class="ux-card"><b>${['Interview','Field observation','Usability test'][m]} · fictional session plan</b>
 <p>${['First-time walker · avoid assuming trail vocabulary.','Returning walker · ask about their last real plan.','Keyboard user · allow their familiar input setup.'][p]}</p>
 <h3>${[['Tell me about the last time you chose a walk.','How helpful was our excellent route filter?'],['Show me how you normally plan a day out.','Show me how you use Saved to plan a walk.'],['Find a gentle walk you could finish in one hour.','Tap Filter, choose Easy and set 60 minutes.']][m][lead]}</h3>
 <p>Capture · ${['Events, motivations and exact words','Tools, environment, handoffs and interruptions','First attempt, assistance and final outcome'][m]}</p>
 <small>Explain purpose and withdrawal. ${record?'Agree on recording, access and deletion before starting.':'Agree on note-taking. No recording.'}</small></div>`);
lab([pick('Exercise','Card sorting|Tree testing|First click','Separate grouping from finding.'),pick('Labels','Vague|Task based','Compare destination clues.'),pick('Target','Saved walk|Trail conditions|Change units','Choose a realistic goal.')],[
 ['card-sorting','Card sorting',[0,1,0],'sorting','People group related content into categories. This closed sort supplies labels so you can spot ambiguous fits.','Choose a category for each target, then change the labels. Which placement felt forced?','A closed sort constrains the vocabulary. An open sort lets participants name their own groups.','Plan a card sort with realistic content. Record uncertain placements and compare the proposed groups in a separate findability test.'],
 ['tree-testing','Tree testing',[1,1,1],'tree','A text hierarchy removes most visual clues so you can test whether category labels and nesting lead to a destination.','Choose a branch, inspect its children and backtrack if necessary. Compare with vague labels.','This small tree is an exercise. A successful lookup here says little about layout, search or real success rates.','Test the navigation tree with neutral tasks. Capture direct paths, backtracking and wrong destinations before adding visual styling.'],
 ['information-scent','Information scent & first click',[2,0,2],'scent tree','The words near a link help predict where it goes. The first choice gives a clue about expectations before the destination is revealed.','Predict a destination, choose a label and inspect its contents. Try the other label set.','A first click is a signal about expectations. Finishing the task may still require several decisions.','Replace ambiguous categories with destination clues. Keep the underlying hierarchy fixed and compare first choices and final outcomes.']
],['Grouping and finding run in opposite directions','sorting tree scent','Card sorting starts with content and asks where it belongs. Tree testing starts with a goal and follows a proposed hierarchy. A first click captures only the start.','Try a target before seeing the child labels. Compare your prediction with the proposed destination.'],
([m,clear,i])=>`<small>${['Closed sort','Text tree','First choice'][m]}</small><h3>${['A walk you bookmarked','Whether the path is open','Switch kilometers to miles'][i]}</h3>
 <p>${['Choose a group for the card','Open a branch, then select the item','Where would you start?'][m]}</p><div class="ux-line">${buttons(clear?['Saved trips','Route updates','Preferences']:['My space','More','Manage'],-1)}</div><div role="status"></div>`,
(box,s,r,[m,,target])=>{
 const out=box.querySelector('[role=status]');const path=[];
 box.onclick=e=>{
  const i=e.target.dataset.index;if(i==null)return;
  const names=['Saved walks','Trail conditions','Change units'];
  if(e.target.closest('[role=status]')){out.textContent=(path.at(-1)===target&&i==='0'?'Found':'Different destination')+' · '+path.length+' branches tried';return}
  path.push(+i);out.innerHTML=m===1?`<p>Branch ${path.length} · choose another parent to backtrack</p>${buttons([names[i],'Help'],-1)}`:
  (m===0?'Placed under ':'First choice · ')+e.target.textContent+' · contains '+names[i];
  if(m===2){
   box.querySelectorAll('[data-index]').forEach(b=>b.disabled=true);
   const again=document.createElement('button');again.textContent='Try again';again.onclick=()=>r();out.append(' ',again);
  }
 };
});
lab([pick('View','Experience map|Service blueprint|Task analysis','Choose the level of detail.'),pick('Stage','Discover|Book|Arrive','Trace one stage.'),on('Show breakdown','Add a missed handoff.')],[
 ['journey-map','Journey & experience maps',[0,0,1],'journey map','A journey map follows the person over time, including moments before and after the screen. A gap can become obvious between channels.','Move from Discover to Arrive. Watch how the question changes after the booking.','This is a fictional journey. Mark assumptions and validate them with observations before prioritizing fixes.','Map the walk from discovery to arrival. Separate actions, goals and evidence gaps, then check the cross-channel handoff.'],
 ['service-blueprint','Service blueprint',[1,1,1],'blueprint map','A service blueprint connects visible interactions to backstage work. A late permit can explain an apparent interface failure.','Compare the visible receipt to the backstage permit state. Turn the breakdown off.','A plausible backstage explanation is a hypothesis until verified with operators and records.','Pair each visible booking step with backstage actions and ownership. Trace one failed handoff and identify a recovery path.'],
 ['task-analysis','Task analysis',[2,2,0],'analysis context','Breaking one goal into decisions and actions reveals prerequisites hidden inside a broad step such as Arrive.','Switch from the journey to task analysis and compare the number of decisions at the gate.','A single successful path misses exceptions. Observe more than one way to finish.','Decompose arrival into prerequisites, decisions and observable actions. Test the missing-permit branch without changing the user’s goal.']
],['Change the unit of analysis','journey blueprint analysis','A journey follows a person across stages, a blueprint adds service delivery, and task analysis examines the work inside a stage. All examples here are hypotheses.','Locate the earliest stage where a late permit could be detected and the first place the walker would notice it.'],
([view,i,fail])=>`<div class="ux-line">${['Discover','Book','Arrive'].map((x,j)=>j===i?'<b>● '+x+'</b>':x).join(' → ')}</div>
 ${rows([['Walker asks · Which walk suits me?','Walker asks · Is my place confirmed?','Walker asks · How do I enter?'][i],['Channel · '+['Search results','Email','Trail gate'][i],'Backstage · '+['Publish availability','Issue permit','Validate QR code'][i],['Choose distance → compare grades → pick a date','Check slots → provide details → confirm','Find code → present at gate → check entry'][i]][view],fail?['Availability stale','Receipt sent, permit delayed','No code at gate'][i]:['Slots available','Permit issued','Entry approved'][i]])}<small>Fictional scenario · investigate before acting</small>`);

lab([pick('Lens','Raw notes|Affinity groups|Heuristic review','Choose how the evidence is organized.'),range('Observations',2,6,'','Use a smaller or larger sample.'),on('Include interpretation','Separate hypotheses from observed events.')],[
 ['affinity','Affinity mapping',[1,6,0],'affinity observations','Grouping observations by a recurring theme can reveal patterns across sessions. A short label should remain traceable to the original notes.','Switch to Raw notes. Check which sessions contributed to each group.','Many sticky notes can come from one person. A cluster size is not a population estimate.','Group observations by theme with links back to each session. Preserve contradictory cases and check how many distinct people contributed.'],
 ['evidence','Observation vs inference',[0,4,1],'observations context','A recorded action differs from an explanation for it. Writing the two separately makes it possible to test a competing explanation.','Hide the interpretation. Which statements remain directly supported by the fictional notes?','Even observations reflect what the researcher chose to notice. Keep the surrounding task and setup.','Separate observed actions, hypotheses and design proposals. List an alternative explanation and how to test it.'],
 ['heuristic','Heuristic evaluation',[2,5,1],'heuristics principles','Heuristics give reviewers a common vocabulary for potential issues such as unclear system status. They help structure a review before user testing.','Compare the finding under each principle with the original session note.','A reviewer’s prediction does not establish impact. Investigate frequency, cost and recovery with users.','Review the flow against usability heuristics. Record evidence, affected step, proposed repair and a user test for the most consequential issue.']
],['Keep the evidence chain intact','observations affinity heuristics','A heuristic review can be performed without a study. Here a reviewer applies principles to the same fictional incidents used in a synthesis exercise, so you can contrast the questions each method asks.','Look for a repeated participant ID. Compare the number of incidents with the number of people.'],
([mode,n,interpret])=>{
 const data=[['A','Pressed Save twice',0],['B','Opened three menus',1],['A','Checked Saved immediately',0],['C','Searched for a bookmark',1],['D','Tapped again during sync',0],['B','Returned to the home page',1]].slice(0,n);
 const list=items=>rows(items.map(([id,text,k])=>'Session '+id+' · '+text+(interpret?'<small>Hypothesis · '+['Unclear feedback','Unfamiliar terms'][k]+'</small>':'')));
 return `<small>Fictional · ${n} notes from ${new Set(data.map(x=>x[0])).size} sessions</small>`+(mode?[0,1].map(k=>'<h3>'+[[],['After saving','Finding saved items'],['Visibility of system status','Match with the real world']][mode][k]+'</h3>'+list(data.filter(x=>x[2]===k))).join(''):list(data));
});
lab([range('Started',50,100,'','Unique simulated attempts.',5),range('Reached review',30,50,'','Reached a decision point.',5),range('Finished',10,30,'','Received confirmation.',5),range('Assisted completions',0,10,'','A subset needed moderator help.')],[
 ['funnel','Completion funnels',[100,40,25,5],'metric hrt','A funnel shows how many attempts reach each stage. The overall completion rate uses starts as its denominator. A step rate uses the preceding stage.','Hold completions steady and change review visits. Watch which rate changes.','Define eligible attempts, repeats and the observation window before trusting a funnel. Counts alone cannot explain abandonment.','Define start, review and confirmed completion events. Deduplicate attempts and compare overall conversion to each step rate.'],
 ['benchmark','Usability benchmarking',[60,45,30,4],'timing usertest','A repeatable task and consistent definition of success let you compare versions. Unassisted completion is stricter than completion with moderator help.','Increase assisted completions. Notice that total completion can stay constant.','Synthetic counts teach the arithmetic. Real comparisons need comparable participants, tasks and uncertainty estimates.','Benchmark the same realistic task on both versions. Distinguish assisted and independent completion and keep recruitment criteria consistent.'],
 ['heart','HEART goals, signals & metrics',[80,50,20,8],'hrt metric','HEART covers happiness, engagement, adoption, retention and task success. Choose a goal first, identify observable signals, then define a metric. Here the goal is independent planning.','Compare review visits with unassisted completion. Which signal matches the goal?','This example measures one aspect of task success. Completion alone cannot tell you whether people are satisfied.','Define the goal of finishing without help. Specify an observable signal, metric and denominator, plus a separate satisfaction measure.']
],['Do not change the denominator mid-comparison','metric timing hrt','Here each fictional attempt contributes at most once to each stage. Assisted finishes are a subset of confirmed finishes. Percentages are rounded for display.','Set 100 starts, 40 reviews, 20 finishes and 5 assisted finishes. Predict the independent success rate before reading the result.'],
([start,review,done,help])=>`<small>Synthetic attempts · one cohort</small>${[start,review,done,done-help].map((x,i)=>`<p>${['Start','Review','Finish','Independent finish'][i]} · ${x} / ${start} · ${pct(x,start)}</p><div class="ux-track"><div style="width:${pct(x,start)}"></div></div>`).join('')}<p>Review → finish · ${done} / ${review} = ${pct(done,review)}</p>`);
g.pairs.push(
 ['bottom-nav','nav-rail','Bar or rail?','Check how much space remains for route details.'],
 ['slider','spinbutton','Estimate or enter exactly?','Try reaching 33 km in each version.'],
 ['modal','destructive','Blocking or inline review?','Compare the review controls and focus path.'],
 ['interview','moderated','Ask or observe?','Compare the question with the evidence it can provide.'],
 ['journey-map','service-blueprint','Journey or blueprint?','Match the walker’s question to the work behind it.'],
 ['funnel','benchmark','Total or independent completion?','Track which attempts had help and compare denominators.']
);
const original=g.mount;
let serial=0;
g.mount=(root,tools,initial,initialValues)=>{
  let old,item,values,state={},cleanup;
  const id='ux'+(++serial)+'-';
  root.inert=root.id==='before';
  function draw(selector){
    cleanup?.();cleanup=null;
    const box=document.createElement('div');
    box.className='ux-stage';
    box.innerHTML=`<div class="ux-brand"><b>${g.mountain}Waymark</b><span>${item.title}</span></div><div class="ux-body">${item.scene.render(values,state,id)}</div>`;
    root.replaceChildren(box);
    const body=box.querySelector('.ux-body');
    cleanup=item.scene.wire?.(body,state,draw,values,id)?.dispose;
    if(selector)body.querySelector(selector)?.focus({preventScroll:true});
  }
  function set(next,v){
    // Keep an in-progress keyboard interaction intact when only its inspector changes.
    if(item===next&&next.fields.at(-1)?.[0]==='Debug overlay'&&v.slice(0,-1).every((n,i)=>n===values[i])){
      const overlay=root.querySelector('.wk-debug');
      if(overlay){values=v.slice();overlay.hidden=!v.at(-1);return}
    }
    if(item!==next)state={};
    item=next;values=v.slice();
    if(item.scene){old?.dispose();old=null;draw()}
    else if(old)old.set(next,v);
    else {cleanup?.();cleanup=null;old=original(root,tools,next,v)}
  }
  function reset(){if(old)old.reset();else{state={};draw()}}
  return {set,draw(){},reset,dispose(){cleanup?.();old?.dispose();root.replaceChildren()}};
};
g.intro='Try the controls inside Waymark or adjust the experiment. Use Restart to reset the sample. Research scenarios, participants and data are fictional. Guide settings and skill instructions persist.';
g.description='Interactive Waymark example or research exercise with fictional data.';
})();
