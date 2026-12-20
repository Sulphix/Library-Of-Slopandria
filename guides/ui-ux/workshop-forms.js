// Form journeys use made-up records. No addresses, accounts or real bookings.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,stop,walks,gov,wc,mdn}=g.workshop;
const structure=['GOV.UK Service Manual · Structuring forms','https://www.gov.uk/service-manual/design/form-structure'];
const question=gov('patterns/question-pages','Question pages');
const radios=gov('components/radios','Radio buttons');
const checks=gov('components/checkboxes','Checkboxes');
const validation=gov('patterns/validation','Recover from validation errors');
const answers=gov('patterns/check-answers','Check answers');
const dates=gov('patterns/dates','Choosing a date pattern');
const dateField=gov('components/date-input','Date fields');
const problem=gov('patterns/problem-with-the-service-pages','Unexpected problems');
const onInput=wc('on-input','On input');
const nameList=['Mira','Teo','Sam','Dani','Eli','Ash','Jo','Ren','Ari'];
const choices=(prefix,title,labels,selected=-1)=>`<fieldset><legend>${title}</legend>${labels.map((s,i)=>`<label><input type="radio" name="${prefix}choice" value="${i}" ${i===selected?'checked':''}>${s}</label>`).join('')}</fieldset>`;
const active=one=>Number(one('input[type=radio]:checked')?.value??-1);
const use=group('What to ask and when');

use({
  id:'question-protocol',title:'Question protocol',fields:[
    pick('Service','Download a route|Reserve a seat|Post a map',0,'Each task requires different information.'),
    pick('Scope','All available data|Only used answers',1,'Check which fields have an explicit decision behind them.')],
  refs:[structure,question],related:['personal-names','redundant-entry'],
  why:'A question earns its place when an answer changes a decision or enables the requested service. Mapping those uses first exposes unnecessary work.',
  watch:'Compare a download with a posted map. Ask why each field is needed. Switch to all available data and find the unused answers.',
  limit:'A workshop cannot establish that a real team needs a field. Check each declared purpose with the people who process the answers.',
  apply:'Document what each response enables and who uses it. Keep the requested outcome unchanged while removing fields with no supported purpose.',
  check:'Walk each task branch with the receiving team. Confirm every requested value is used and the service can complete without excluded fields.',
  note:['What would break if we removed this question?','A question protocol records the purpose of each answer before designing the form. The fictional workflow below models operational uses only. Optional research and marketing would need separate consideration.']
},({v:[task,lean],box,action,all,one,show})=>{
  const rows=[['Route','Choose the correct map.',[0,1,2]],['Seat count','Check available seats.',[1]],['Departure','Pick the right shuttle.',[1]],['Postal address','Label the parcel.',[2]],['Favorite color','',[]]];
  const shown=rows.filter(([, ,ids])=>!lean||ids.includes(task));
  box.innerHTML=`<h3>${['Download a route','Reserve a seat','Post a map'][task]}</h3><div class="wx-stack">${shown.map(([label],i)=>button(i,label+' · why?')).join('')}</div><div class="wx-note">Choose a question to trace its purpose.</div>`;
  shown.forEach(([label,purpose,ids],i)=>action(i).onclick=()=>{all('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));one('.wx-note').textContent=label+' · '+(ids.includes(task)?purpose:'No recorded use for this task.')});
  show(shown.length+' questions','Used '+shown.filter(([, ,ids])=>ids.includes(task)).length+'   /   unused '+shown.filter(([, ,ids])=>!ids.includes(task)).length);
});

use({
  id:'service-fit',title:'Early suitability check',fields:[
    pick('Party size','Two people|Eight people|Unsure',1,'The fictional self-service route is for one to six guests.'),
    pick('Check timing','After details|Before details',1,'Move the same routing question through the journey.')],
  refs:[gov('patterns/check-a-service-is-suitable','Check a service is suitable'),structure,validation],related:['task-list','errors'],
  why:'An early routing question can direct someone to the right path before they enter details a service cannot use.',
  watch:'Try a group of eight. Count the questions before the group route appears. Change to Unsure and inspect the next step.',
  limit:'Eligibility is an outcome of the service rules. Presenting an ineligible answer as invalid pressures people to change an honest response.',
  apply:'Check suitability before expensive entry. Preserve a clear route for people outside the self-service rules and for those who need help deciding.',
  check:'Try both sides of the limit and an uncertain answer. Verify each valid response leads to an actionable next step without a field error.',
  note:['Could the first question save a whole form?','GOV.UK recommends helping people determine whether a service fits their situation. This simulation counts two additional detail questions when the same decision comes late. Its six-seat threshold is fictional.']
},({v:[party,early],box,one,action,show})=>{
  let step=0;
  const order=early?['Party size','Pickup stop','Departure']:['Pickup stop','Departure','Party size'];
  const values={'Party size':['2','8','Unsure'][party],'Pickup stop':'Pier','Departure':'09:00'};
  box.innerHTML=`<small>Self-service · 1 to 6 guests · sample ${values['Party size']}</small><div class="wx-note"></div>${button('next','Answer and continue')}`;
  function paint(){
    const routed=party&&step>order.indexOf('Party size'),finished=routed||step===order.length;
    one('.wx-note').textContent=routed?(party===1?'Use the group request for seven or more guests.':'Check your party size with the booking team.'):finished?'Ready to choose seats.':order[step]+' · '+values[order[step]];
    action('next').textContent=finished?'Try again':'Answer and continue';
    action('next').onclick=()=>{step=finished?0:step+1;paint()};
    show(step+' questions answered','Check position '+(order.indexOf('Party size')+1)+'   /   '+(finished?'routed':'in progress'));
  }
  paint();
});

use({
  id:'one-thing',title:'One decision per page',fields:[
    pick('Grouping','Single decision|Related pair|All on one page',0,'Vary page size without changing the decisions.'),
    range('Decisions',3,6,4,'','A longer task changes the number of page transitions.')],
  refs:[question,structure],related:['steps','grouping'],
  why:'A short page makes the current decision easier to locate. Grouping closely related questions can reduce travel when someone needs to compare their answers.',
  watch:'Choose values, go forward and back, and count the decisions visible together. Compare the same task on a single page.',
  limit:'More pages introduce more transitions. A long form and a long sequence can both be costly. Test with realistic corrections and navigation.',
  apply:'Group related decisions into understandable steps. Keep all answers across navigation and retain a short route back to a correction.',
  check:'Complete the flow at a narrow width, revisit an earlier decision and compare page transitions and correction errors between groupings.',
  note:['How many tasks are on this screen?','GOV.UK recommends starting with one thing per page and testing when it makes sense to combine questions. This miniature form has independent, editable selections and measures page changes, not actual completion time.']
},({v:[grouping,n],box,all,one,action,show})=>{
  const labels=['Route','Time','Pickup','Return','Seat','Guide'],options=['Cedar|Ridge','09:00|10:00','Pier|Square','14:00|17:00','Front|Back','Printed|Digital'];
  const span=[1,2,n][grouping],pages=Math.ceil(n/span),selected=Array(n).fill(0);
  let page=0,transitions=0;
  function paint(move=false){
    const from=page*span,until=Math.min(n,from+span),review=page===pages;
    const value=i=>options[i].split('|')[selected[i]];
    box.innerHTML=`<h3 tabindex="-1">${review?'Check choices':'Step '+(page+1)+' of '+pages}</h3>
      ${review?selected.map((_,i)=>`<p>${labels[i]} · ${value(i)}</p>`).join(''):labels.slice(from,until).map((label,j)=>`<label>${label} <select>${options[from+j].split('|').map((s,k)=>`<option ${selected[from+j]===k?'selected':''}>${s}</option>`).join('')}</select></label>`).join('')}
      <div class="wx-row">${button('back','Back',page?'':'disabled')}${button('next',review?'Start again':'Continue')}</div>`;
    all('select').forEach((s,j)=>s.onchange=()=>{selected[from+j]=s.selectedIndex});
    action('back').onclick=()=>{page--;transitions++;paint(true)};
    action('next').onclick=()=>{page=review?0:page+1;transitions++;paint(true)};
    if(move)one('h3').focus();
    show('','Decisions '+n+'   /   visible '+(review?0:until-from)+'   /   page changes '+transitions);
  }
  paint();
});

use({
  id:'conditional-reveal',title:'Conditional follow-up field',fields:[
    pick('Initial answer','Walking|Taking the shuttle',1,'Only shuttle riders need a pickup stop.'),
    pick('Switch away','Remember stop|Clear stop',0,'The hidden answer is excluded from submission in both versions.')],
  refs:[radios,mdn('HTML/Reference/Attributes/disabled','Disabled fields'),onInput],related:['disclosure','redundant-entry'],
  why:'A short follow-up beside its trigger lets someone answer only what applies. Keeping irrelevant fields out of submission prevents old answers from contradicting the selected path.',
  watch:'Type a pickup stop, switch to Walking and inspect the submitted keys. Switch back to the shuttle.',
  limit:'Long branches can be hard to notice below a choice. A separate step is often clearer when an answer opens several questions.',
  apply:'Reveal the relevant follow-up immediately after its trigger without moving focus. Disable irrelevant fields, preserve intentional edits where appropriate and validate the active branch on the service.',
  check:'Use arrows to change the answer and Tab into the revealed field. Toggle away and back. Inspect submitted keys and test an invalid hidden value.',
  note:['Did the hidden answer leave the form?','GOV.UK demonstrates conditional radio content. A disabled control is excluded from standard form submission. The demo reads actual FormData in memory. Keeping a hidden draft is a separate choice.']
},({v:[initial,clear],box,one,all,prefix,show})=>{
  box.innerHTML=`<form>${choices(prefix,'How will you arrive?',['Walking','Taking the shuttle'],initial)}
    <label class="wx-note">Pickup stop<input name="pickup" autocomplete="off" value="Pier"></label></form><small>${clear?'Clear':'Retain'} the stop while hidden.</small>`;
  const pickup=one('[name=pickup]');
  function paint(){
    const shuttle=active(one)===1;
    pickup.disabled=!shuttle;pickup.parentElement.hidden=!shuttle;
    if(!shuttle&&clear)pickup.value='';
    const data=new FormData(one('form'));
    show(shuttle?'Pickup applies':'No pickup required','Submitted keys · arrival'+(data.has('pickup')?', pickup':'')+'   /   stop draft '+(pickup.value?'retained':'empty'));
  }
  one('form').onsubmit=stop;all('input').forEach(el=>el.oninput=paint);paint();
});

use({
  id:'exclusive-none',title:'Exclusive “none” in a checkbox group',fields:[
    pick('Starting selection','Empty|Map and compass|None',1,'No answer and an explicit negative answer have different meanings.'),
    pick('Conflict handling','Clear on change|Check on continue',0,'Compare an immediate rule with the submission fallback.')],
  refs:[checks,validation],related:['mixed-checkbox','checkbox'],
  why:'An explicit negative answer distinguishes “I need nothing” from an unanswered question. It cannot coexist with a positive selection.',
  watch:'Select None while two items are checked. Choose an item again. Switch to checking on Continue to see the conflicting submission.',
  limit:'An exclusive option only works when it truly rules out every other choice. Recheck conflicting values at submission even when the interface clears them.',
  apply:'Add a clearly worded exclusive choice. Keep unanswered separate from none and validate contradictions on the receiving side.',
  check:'Choose an item then none, reverse the order and submit an empty group. Send contradictory values directly to the validator and check its correction text.',
  note:['Does an empty group mean “nothing”?','GOV.UK recommends a specific negative response when none is a valid answer. Its exclusive behavior clears incompatible options. This exercise also models the fallback when that behavior is unavailable.']
},({v:[preset,deferred],box,all,action,show})=>{
  const labels=['Map','Compass','First aid pouch','I need no supplies'];
  box.innerHTML=`<fieldset><legend>What should we lend you?</legend>${labels.map((s,j)=>`${j===3?'<small>or</small>':''}<label><input type="checkbox" ${preset===1&&j<2||preset===2&&j===3?'checked':''}>${s}</label>`).join('')}</fieldset>
    <div class="wx-row">${button('send','Continue')}<small>${deferred?'Validate on continue':'Clear incompatible selections'}</small></div>`;
  const boxes=all('input');
  function report(validate=false){
    const a=boxes.filter(b=>b.checked),none=boxes.at(-1).checked,conflict=none&&a.length>1;
    const error=!a.length?'Choose supplies or say you need none.':conflict?'Choose either supplies or none.':'Selection accepted.';
    show(validate?error:'','Checked '+a.length+'   /   explicit none '+none+'   /   conflict '+conflict);
  }
  boxes.forEach((b,j)=>b.onchange=()=>{
    if(!deferred&&b.checked)boxes.forEach((c,k)=>{if((j===3)!==(k===3))c.checked=false});
    report();
  });
  action('send').onclick=()=>report(true);report();
});

use({
  id:'unknown-answer',title:'Unknown, skipped and negative answers',fields:[
    pick('Question','Required|Optional',0,'A skipped optional question stays blank.'),
    pick('Uncertainty','No unsure option|Offer “Not sure”',1,'An unknown answer can route to help instead of forcing a guess.')],
  refs:[radios,question],related:['radio','exclusive-none'],
  why:'A known “no”, an unknown answer and a skipped question convey different information. Keeping them separate avoids turning missing knowledge into an invented fact.',
  watch:'Continue without answering. Then compare No with Not sure. Switch between required and optional.',
  limit:'Offer an uncertainty option only when you can handle it honestly. A decision that requires verified information may need a separate lookup step.',
  apply:'Keep explicit negative, unknown and absent values distinct. Mark optional questions and route uncertainty to a useful next step.',
  check:'Submit every option and a blank value. Verify stored states remain distinct and a missing required response gets a correction.',
  note:['Can a radio set return to blank?','GOV.UK notes that once people select a radio they cannot ordinarily deselect the entire group. This optional example offers a clear action. The trace shows sample values, not an actual submitted record.']
},({v:[optional,uncertain],box,all,one,prefix,action,show})=>{
  box.innerHTML=choices(prefix,'Do you already have a route map?'+(optional?' (optional)':''),uncertain?['Yes','No','Not sure']:['Yes','No'])+
    `<div class="wx-row">${button('next','Continue')}${optional?button('clear','Clear answer'):''}</div>`;
  function paint(sent=false){
    const index=active(one),value=['yes','no','unknown'][index]||'absent';
    const result=index===-1?(optional?'Skipped':'Select an answer.'):['Bring your map.','Collect a map.','Check your pack or ask at the desk.'][index];
    show(sent?result:'','Value · '+value+'   /   '+(optional?'optional':'required')+'   /   unsure offered '+!!uncertain);
  }
  all('input').forEach(b=>b.onchange=()=>paint());action('next').onclick=()=>paint(true);
  if(optional)action('clear').onclick=()=>{all('input').forEach(b=>b.checked=false);paint()};paint();
});

use({
  id:'add-to-list',title:'Repeatable records',fields:[
    range('Initial walkers',1,4,2,'','Each person has a separate stable ID.'),
    range('Group capacity',4,8,6,'','Stop offering additions at this sample capacity.')],
  refs:[['HMRC · Add to a list','https://design.tax.service.gov.uk/hmrc-design-patterns/add-to-a-list/'],gov('components/summary-list','Summary cards')],
  related:['batch-actions','review'],
  why:'A list of completed records lets someone add one person at a time and correct an earlier one without losing the rest.',
  watch:'Add a walker, change the last name and remove the first record. Compare the remaining record IDs with the row numbers.',
  limit:'Repeated individual entry can become slow for large groups. Removing a record that has consequences deserves a reversible or confirmed action.',
  apply:'Use stable record IDs for a repeated group. Give each edit and remove action a distinct name. Retain the other records and return focus logically after a change.',
  check:'Insert to capacity, edit after deleting an earlier row and remove the last record. Confirm IDs, action names, remaining values and focus stay aligned.',
  note:['Does row two still refer to the same person?','HMRC’s pattern allows adding, editing and removing records from a list. This sample cycles invented names and increments a stable ID on each addition. Numeric positions are derived from the current order.']
},({v:[n,capacity],box,one,all,action,show})=>{
  let next=n;
  const rows=Array.from({length:n},(_,i)=>({id:i,name:i}));
  function paint(target=''){
    box.innerHTML=`<div class="wx-stack">${rows.map(({id,name},j)=>`<div class="wx-tile">
    <strong>${j+1}. ${nameList[name]}</strong>
    <div class="wx-row">${button('edit'+id,'Change name',`aria-label="Change name for ${nameList[name]}, row ${j+1}"`)}${button('drop'+id,'Remove',`aria-label="Remove ${nameList[name]}, row ${j+1}"`)}</div></div>`).join('')}</div>
    ${button('add','Add walker',rows.length>=capacity?'disabled':'')}`;
    action('add').onclick=()=>{if(rows.length>=capacity)return;rows.push({id:next,name:next%nameList.length});next++;paint('edit'+(next-1))};
    rows.forEach((record,j)=>{
      action('edit'+record.id).onclick=()=>{record.name=(record.name+1)%nameList.length;paint('edit'+record.id)};
      action('drop'+record.id).onclick=()=>{rows.splice(j,1);paint(rows.length?'edit'+(rows[j]||rows.at(-1)).id:'add')};
    });
    if(target)action(target).focus();
    show(rows.length+' / '+capacity+' walkers','Stable IDs · '+(rows.map(r=>'W'+(r.id+1)).join(', ')||'none'));
  }
  paint();
});


const timing=group('Choosing a date');
const parts=['Day','Month','Year'];
const entry=(values,precision=0)=>`<fieldset><legend>Last visit</legend>
  <div class="wx-row">${parts.slice(precision).map((label,j)=>`<label>${label}<input type="text" inputmode="numeric" autocomplete="off" style="width:${label==='Year'?8:6}ch;padding:5px" value="${values[precision+j]}"></label>`).join('')}</div></fieldset>`;
function assess(raw,precision=0){
  const [day,month,year]=[...Array(precision).fill('1'),...raw.map(s=>s.trim())];
  const y=+year,m=+month,d=+day;
  if(!/^[0-9]{4}$/.test(year)||!y)return [2-precision,'Enter the four-digit year.'];
  if(!/^[0-9]{1,2}$/.test(month)||m<1||m>12)return [1-precision,'Enter a month from 1 to 12.'];
  const leap=y%4===0&&(y%100!==0||y%400===0);
  const max=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
  if(!/^[0-9]{1,2}$/.test(day)||d<1||d>max)return [0,'Enter a day from 1 to '+max+' for this month.'];
  const pad=n=>String(n).padStart(2,'0');
  return [-1,year+(precision<2?'-'+pad(m):'')+(precision===0?'-'+pad(d):'')];
}
timing({
  id:'date-validation',title:'Validate a date as a whole',fields:[
    range('February day',27,31,29,'','Test a valid field combination and a day outside the month.'),
    pick('Year','1900|2000|2024|2025',3,'Century years require the full Gregorian leap-year rule.')],
  refs:[dateField,validation,mdn('HTML/Reference/Elements/input/date','Calendar date values')],
  related:['calendar-grid','errors'],
  why:'A plausible day, month and year can still describe no date. A group check catches impossible combinations without silently rolling a date into the next month.',
  watch:'Check 29 February in 1900 and 2000. Correct just the flagged part. Try 31 April and a missing year.',
  limit:'A real date can still fall outside an allowed window. Keep calendar validity separate from rules about booking or entitlement.',
  apply:'Validate day, month and year together and focus the affected control. Preserve the submitted strings and show a useful correction without changing the user’s date.',
  check:'Test century leap years, 30 and 31 day boundaries, blanks and non-numeric text. Keep valid values intact and reject automatic rollover.',
  note:['Would the calendar accept all three parts?','GOV.UK recommends grouped inputs for memorable dates. The exercise applies the Gregorian rule over years 0001 to 9999. The string shown after a successful check is a calendar value with no time zone.']
},({v:[day,year],box,action,all,one,prefix,show})=>{
  box.innerHTML=entry([day,2,[1900,2000,2024,2025][year]])+`<div id="${prefix}error" class="wx-error"></div>${button('check','Check date')}`;
  const inputs=all('input'),error=one('.wx-error');
  function paint(check=false){
    const raw=inputs.map(el=>el.value),[at,text]=assess(raw);
    inputs.forEach((el,j)=>{
      el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
      if(check&&j===at){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',error.id)}
    });
    error.textContent=check&&at>=0?text:'';
    if(check&&at>=0)inputs[at].focus();
    show(check&&at===-1?'Accepted · '+text:'','Parts · '+raw.join(' / ')+'   /   '+(at<0?'valid date':'review '+parts[at]));
  }
  inputs.forEach(el=>el.oninput=()=>paint());action('check').onclick=()=>paint(true);paint();
});

timing({
  id:'approximate-date',title:'Approximate dates and precision',fields:[
    pick('Known detail','Full date|Month and year|Year only',1,'Ask only for the precision available.'),
    range('Sample year',1995,2025,2018,'','This is a fictional past visit.')],
  refs:[dates,question],related:['date-validation','unknown-answer'],
  why:'Someone may remember the month but have no idea which day they visited. Saving the precision prevents an invented first day of the month from looking like a fact.',
  watch:'Save the same visit at each precision. Check where the stored value ends. Type a different month and save again.',
  limit:'Use this only when a coarse answer is acceptable. A meeting time or exact deadline can require full precision.',
  apply:'Accept an approximate date where the task allows it. Store the stated precision explicitly and preserve missing components when showing or editing the answer.',
  check:'Save and reopen a year, a year and month, and a complete date. Verify no unknown part is filled with a fabricated value.',
  note:['Do we really need the exact day?','GOV.UK distinguishes memorable, approximate and relative dates. This sample stores a text key at the supplied precision. An application could also store nullable date parts and a precision field.']
},({v:[precision,year],box,action,all,show})=>{
  box.innerHTML=entry([19,5,year],precision)+button('save','Save visit');
  const inputs=all('input'),grain=['day','month','year'][precision];
  function paint(store=false){
    const [at,value]=assess(inputs.map(el=>el.value),precision);
    if(store&&at>=0)inputs[at].focus();
    show(store?(at===-1?'Saved · '+value:value):'','Precision · '+grain+'   /   '+(at===-1?'key '+value:'incomplete')+'   /   supplied parts '+inputs.length);
  }
  inputs.forEach(el=>el.oninput=()=>paint());action('save').onclick=()=>paint(true);paint();
});

timing({
  id:'relative-date-entry',title:'Reminders relative to an event',fields:[
    range('Days before',0,7,2,' days','Zero means the event day.'),
    pick('If the event moves','Keep original date|Follow the event',1,'Choose whether the offset is a live relationship.')],
  refs:[dates,mdn('JavaScript/Reference/Global_Objects/Intl/DateTimeFormat','Localized dates')],
  related:['relative-time','instant-vs-date'],
  why:'A reminder such as “two days before the walk” expresses a relationship. Showing its resolved weekday and date makes the consequence visible.',
  watch:'Move the walk forward three days. Compare a fixed reminder with one that stays two days before the walk.',
  limit:'A past reminder may need an immediate alternative. Calendar days also differ from fixed hours when local clocks change.',
  apply:'Let someone choose a relative offset, show the resulting date and make the rescheduling policy explicit. Preserve the user’s chosen relationship.',
  check:'Move the event across a month and year boundary. Verify both a fixed date and a live offset including zero days.',
  note:['What should move with a rescheduled booking?','GOV.UK advises allowing relative dates for reminders and showing a weekday when useful. This exercise resolves dates on a UTC calendar. Whether the reminder follows later changes is a product choice.']
},({v:[gap,live],box,action,one,show})=>{
  const f=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const date=d=>f.format(Date.UTC(2026,11,30+d));
  let move=0;
  box.innerHTML=`<div class="wx-tile"></div><div class="wx-row">${button('move','Move walk 3 days later')}${button('undo','Restore date')}</div>`;
  function paint(){
    const alert=(live?move:0)-gap;
    one('.wx-tile').innerHTML='Walk · <b>'+date(move)+'</b><p>Reminder · <b>'+date(alert)+'</b></p>';
    show('Reminder '+(move-alert)+' days before','Policy · '+(live?'relative':'fixed')+'   /   initial offset '+gap+'   /   moved +'+move+' days');
  }
  action('move').onclick=()=>{move+=3;paint()};action('undo').onclick=()=>{move=0;paint()};paint();
});

const service=group('Service navigation and recovery');
service({
  id:'start-page',title:'Before you start',fields:[
    pick('What appears early','Task only|Task and prerequisites',1,'The service requires a booking reference on the second step.'),
    pick('Available now','No reference|Reference ready',0,'Check whether you can finish before entering details.')],
  refs:[gov('patterns/start-using-a-service','Starting a service'),structure],related:['service-fit','task-list'],
  why:'A short start page lets someone decide whether to begin, gather a missing reference or use another route before spending time in a form.',
  watch:'Try a session without the reference. Compare the number of screens reached before the missing item is explained.',
  limit:'Long introductions can bury the start action. Include only information that helps someone decide or prepare.',
  apply:'Summarize the task, time commitment and essential materials before entry. Keep the start action prominent and provide a route to obtain missing information.',
  check:'Try ready and unprepared scenarios. Confirm the requirements are visible before data entry and a missing item has an actionable solution.',
  note:['Can a person finish with what they have nearby?','GOV.UK start guidance focuses on the information needed to decide and prepare. The exercise uses a fictional booking reference and counts screens reached, not actual user effort.']
},({v:[early,ready],box,one,action,show})=>{
  let step=0;
  const initialReady=ready;
  box.innerHTML=`<small>Practice situation · ${ready?'reference ready':'reference missing'}</small><div class="wx-note"></div>${button('next','Start')}`;
  function paint(){
    const blocked=!ready&&(step===2||early&&step===0);
    one('.wx-note').textContent=step===0?'Change a booking.'+(early?' Find your reference on the receipt before starting.':''):step===1?'Confirm a walk · Cedar valley.':ready?'Your reference matches the booking.':'Reference needed. Check your receipt.';
    action('next').textContent=blocked?'Find sample receipt':step===2?'Run again':step?'Continue':'Start';
    show('Screen '+(step+1),'Reference '+(ready?'ready':'missing')+'   /   required item shown '+!!(early||step===2));
    one('small').textContent='Practice situation · '+(ready?'reference ready':'reference missing');
    action('next').onclick=()=>{if(blocked)ready=true;else {step=(step+1)%3;if(!step)ready=initialReady}paint()};
  }
  paint();
});

service({
  id:'branch-back',title:'Back through a branching form',fields:[
    pick('Transport','Walk|Shuttle',1,'Walkers skip the pickup question.'),
    pick('Back destination','Previous template|Last visited step',1,'Observe whether Back invents a skipped question.')],
  refs:[gov('components/back-link','Back link'),structure,mdn('API/History_API/Working_with_the_History_API','History API')],
  related:['conditional-reveal','steps'],
  why:'Remembering the pages a person actually visited lets Back retrace the path that led here. A fixed previous page can reveal an irrelevant question.',
  watch:'Choose Walk. Advance to Review and go Back. Compare the two policies, change the answer and follow the new branch.',
  limit:'A saved path can become invalid when an earlier choice changes. Re-evaluate the next step before replaying old history.',
  apply:'Track the visited steps, restore earlier answers and recompute future branches after edits. Preserve normal browser Back behavior.',
  check:'Test every route, including a skipped question and an answer change after Back. Verify the review contains only relevant data and there is no navigation loop.',
  note:['Is the previous template the previous page?','The GOV.UK back link pattern is intended to revisit the previous page in a transaction. These buttons model an internal history stack. They leave the enclosing guide’s URL and browser history untouched.']
},({v:[ride,history],box,one,action,show})=>{
  const path=[0],labels=['Arrival','Pickup','Review'];
  let pickup=0;
  function paint(focus=false){
    const at=path.at(-1),arrival=ride?'Shuttle':'Walk',stop=pickup?'Square':'Pier';
    box.innerHTML=`<div class="wx-row">${button('back','Back',path.length===1?'disabled':'')}${chip(history?'Visited path':'Page order')}</div><h3 tabindex="-1">${labels[at]}</h3>
      ${at===0?button('toggle',arrival+' · change'):at===1?button('toggle',stop+' · change'):`<p>${arrival}${ride?' · '+stop:''}</p>`}
      <div class="wx-row">${button('next',at===2?'Start again':'Continue')}</div>`;
    if(at!==2)action('toggle').onclick=()=>{if(!at)ride=+!ride;else pickup=+!pickup;paint();action('toggle').focus()};
    action('next').onclick=()=>{if(at===2)path.splice(1);else path.push(!at&&ride?1:2);paint(true)};
    action('back').onclick=()=>{if(!history&&at===2&&path.at(-2)===0)path[path.length-1]=1;else path.pop();paint(true)};
    if(focus)one('h3').focus();
    show(at===1&&!ride?'Unexpected pickup question':'','Path · '+path.map(j=>labels[j]).join(' → ')+'   /   '+arrival);
  }
  paint();
});

service({
  id:'review-return',title:'Return directly after an edit',fields:[
    pick('Edit','Route|Passengers|Pickup',0,'Only some choices have downstream effects.'),
    pick('Return path','Replay remaining steps|Review unless affected',1,'Changing the route invalidates the chosen pickup.')],
  refs:[answers,gov('components/summary-list','Summary lists')],related:['review','branch-back'],
  why:'Returning straight to the review after a small edit avoids repeating unrelated questions. An answer that invalidates a later choice still needs that choice checked.',
  watch:'Change passenger count, then change route. Compare the remaining steps and see when the pickup is checked.',
  limit:'Skipping too far can leave an invalid dependent answer in place. A direct return needs an explicit dependency rule.',
  apply:'Return an edited answer to the review page. Preserve other valid answers and revisit any dependent question whose old answer no longer applies.',
  check:'Edit an independent value and a parent answer. Verify focus returns to review, affected answers are rechecked and unrelated steps are skipped.',
  note:['Which questions still apply?','The check-answers guidance offers targeted changes. Here a route determines the pickup alternatives, while a passenger-count change has no effect on them. The dependency is specific to this fictional service.']
},({v:[field,direct],box,one,action,show})=>{
  const labels=['Route','Passengers','Pickup'];
  const values=['Cedar','2','Pier'];
  let todo=[],visits=0;
  function paint(){
    const line=todo.length?'Confirm '+labels[todo[0]].toLowerCase():'Review';
    box.innerHTML=`<h3 tabindex="-1">${line}</h3>${labels.map((s,i)=>`<p>${s} · <strong>${values[i]}</strong></p>`).join('')}
      ${button('next',todo.length?'Confirm and continue':'Change '+labels[field].toLowerCase())}
      <small>${direct?'Only affected questions':'All later questions'}</small>`;
    action('next').onclick=()=>{
      if(todo.length){const i=todo.shift();if(i===2&&values[2]==='Check again')values[2]=values[0]==='Cedar'?'Pier':'Square';visits++}
      else{
        visits=0;
        if(!field){values[0]=values[0]==='Cedar'?'Beacon':'Cedar';values[2]='Check again'}
        if(field===1)values[1]=values[1]==='2'?'3':'2';
        if(field===2)values[2]=values[2]==='Pier'?'East pier':'Pier';
        todo=direct?(!field?[2]:[]):[1,2].filter(i=>i>field);
      }
      paint();one('h3').focus();
    };
    show('','Remaining · '+(todo.map(i=>labels[i]).join(', ')||'none')+'   /   revisited '+visits);
  }
  paint();
});

service({
  id:'interruption-page',title:'A deliberate interruption',fields:[
    pick('Message','Arrival changed|Optional photo tip',0,'A required change and a tip have different consequences.'),
    pick('Placement','Inline notice|Separate step',1,'Hold the rest of the booking flow steady.')],
  refs:[gov('patterns/interruption-pages','Interruption pages'),gov('components/notification-banner','Notification banners')],
  related:['banner','disclosure'],
  why:'A separate, short step can give an important change room to be read before the next decision. A low-priority tip rarely justifies blocking progress.',
  watch:'Compare a new meeting point with a photo tip. Continue through each version and count the extra actions.',
  limit:'Clicking Continue does not prove comprehension. Repeated interruptions can train people to skip every message.',
  apply:'Reserve an interrupting page for information needed before the next step. Preserve the pending task and use an inline notice for background advice.',
  check:'Try each priority level, count extra actions and ask a participant to explain the changed detail before continuing.',
  note:['Does this message need to stop the task?','GOV.UK recommends using interruption pages sparingly. This exercise measures an extra step only. Testing recall or understanding needs people performing a realistic task.']
},({v:[tip,separate],box,one,action,show})=>{
  let clicks=0;
  const message=tip?'Morning light is good for photos.':'Meet at the east gate instead of the pier.';
  function paint(){
    const done=clicks>separate,hold=separate&&!clicks;
    box.innerHTML=`<h3 tabindex="-1">${done?'Plan saved':hold?'Before continuing':'Review plan'}</h3>
      ${!clicks?'<div class="wx-note">'+message+'</div>':''}${!hold&&!done?'<p>Cedar valley · 2 places</p>':''}
      ${button('next',done?'Again':hold?'Continue':'Save plan')}`;
    action('next').onclick=()=>{clicks=done?0:clicks+1;paint();one('h3').focus()};
    show('','Placement · '+(separate?'interrupting':'inline')+'   /   actions '+clicks+'   /   recall unknown');
  }
  paint();
});


service({
  id:'service-failure',title:'Input error or service failure?',fields:[
    pick('Problem','Invalid answer|Unexpected failure|Planned closure',1,'Only one problem can be solved by editing the answer.'),
    pick('Draft','Unavailable|Saved',1,'Show only the recovery promise the service can keep.')],
  refs:[validation,problem,gov('patterns/service-unavailable-pages','Planned unavailability')],
  related:['errors','retry-after'],
  why:'A correction is useful when someone can fix the answer. An outage needs a service explanation, the state of the draft and a realistic route back.',
  watch:'Compare a missing passenger count with an unexpected failure. Follow the recovery action. Change the draft state.',
  limit:'A service cannot promise that answers are safe unless persistence is confirmed. A missing receipt may also require checking whether a submission succeeded.',
  apply:'Separate field validation, unexpected failure and planned closure. Preserve confirmed data, explain what was saved and offer the appropriate next step.',
  check:'Simulate each failure with and without a restorable draft. Confirm recovery avoids unnecessary re-entry and never asks the user to correct a service fault.',
  note:['Who can resolve this error?','GOV.UK separates validation, unexpected service problems and deliberate periods of unavailability. The planned reopening time here is fictional. An unsaved draft has no restorable copy in this model.']
},({v:[kind,saved],box,action,one,show})=>{
  const labels=['Enter the number of walkers','We could not load your plan','Bookings reopen at 14:00'];
  const actions=['Correct the answer','Retry after recovery','Return at 14:00'];
  box.innerHTML=`<h3>${labels[kind]}</h3><div class="wx-note">${saved?'Previous answers saved.':'No saved copy.'}</div>
    ${button('next',actions[kind])}<div class="wx-stack"></div>`;
  action('next').onclick=()=>{
    one('.wx-stack').innerHTML=`<label>Route<input value="${saved?'Cedar':''}" autocomplete="off"></label>
      <label>Walkers<input inputmode="numeric" autocomplete="off" value="${saved&&kind?'2':''}"></label>`;
    const target=one(kind===0?'input[inputmode]':'input');target.focus();
    show(saved?'Restored available answers':'Enter the missing details','Focus · '+target.labels[0].textContent+'   /   draft '+!!saved);
  };
  show('','Recovery owner · '+(kind?'service':'person entering the answer')+'   /   draft '+!!saved);
});

service({
  id:'not-found',title:'Broken-link recovery',fields:[
    pick('Entry','Typed address|Saved link|Internal link',1,'A typo and an obsolete route have different repair paths.'),
    range('Suggested routes',0,3,2,'','Limit suggestions to plausible destinations.')],
  refs:[gov('patterns/page-not-found-pages','Page not found'),gov('patterns/contact-a-department-or-service-team','Contact routes')],
  related:['no-results','service-failure'],
  why:'A missing page is a dead end for one address. A route to search, the parent collection or support lets people keep the task they came to do.',
  watch:'Try a mistyped address and an internal link. Reduce the suggestions to zero and check which actions remain.',
  limit:'Automatically redirecting every broken address to a generic home page can hide the failure. A suggestion must never imply it is the requested resource.',
  apply:'Provide a clear missing-page response with a useful route back. Keep the requested context available for diagnosis without exposing sensitive query values.',
  check:'Try a typo, an obsolete bookmark and a broken internal link. Ensure a missing URL has the correct response status, an accessible heading and a keyboard path out.',
  note:['What can someone do with an invalid address?','GOV.UK discusses incorrect URLs and broken links. The lab knows the synthetic entry path only because you selected it. Real services often cannot tell how an address was reached. It performs no network navigation.']
},({v:[origin,n],box,action,one,all,show})=>{
  box.innerHTML=`<h3>We cannot find this route</h3><p>${['Check the spelling of the address.','An older bookmark may no longer work.','This link may be out of date.'][origin]}</p>
    <div class="wx-row">${button('browse','Browse walks')}${button('report','Report missing page')}</div>
    ${n?'<strong>Other walks</strong><div class="wx-row">'+walks.slice(0,n).map((w,j)=>button(j,w)).join('')+'</div>':''}`;
  const report=msg=>show(msg,'Simulated 404   /   suggestions '+n+'   /   source '+['typed','saved','internal'][origin]);
  all('button').forEach(b=>b.onclick=()=>report(b.dataset.do==='report'?'Report preview · nothing sent':b.dataset.do==='browse'?'Walk collection opened':'Alternate route · '+b.textContent));
  report('');
});

service({
  id:'contact-routing',title:'Choosing a support channel',fields:[
    pick('Availability','Team on duty|Outside opening hours',1,'A live channel needs an alternative when closed.'),
    pick('Need','Quick answer|Written reply|Cannot use voice',2,'Prioritize a channel the person can use.')],
  refs:[gov('patterns/contact-a-department-or-service-team','Contact routes'),wc('consistent-help','Consistent help')],
  related:['consistent-help','service-failure'],
  why:'Showing availability and response expectations beside each channel helps people choose a route they can use now.',
  watch:'Switch the team off duty. Try a channel that needs a live agent. Compare the available written alternatives.',
  limit:'“Fastest” varies with capacity and the user’s needs. Avoid promising a reply time the service cannot meet.',
  apply:'List service channels in a consistent order with hours and response expectations. Preserve a non-voice path and avoid directing people to a closed queue.',
  check:'Test during and outside opening hours with voice unavailable. Confirm every suggested path is usable and alternative routes remain discoverable.',
  note:['Can a person actually use the offered help?','GOV.UK advises ordering contact channels using evidence about users and support capacity. This example keeps the positions fixed while the recommended channel changes. All wait times are illustrative.']
},({v:[closed,need],box,all,show})=>{
  const names=['Phone','Text chat','Message'],preferred=closed||need===1?2:need===2?1:0;
  box.innerHTML=`<strong>${['Quick answer','Written reply','Text only'][need]}</strong><div class="wx-stack">${names.map((s,j)=>button(j,s+' · '+(j<2&&closed?'closed':['2 min','4 min','next day'][j])+(j===preferred?' · suggested':''))).join('')}</div>`;
  const report=msg=>show(msg,'Live team '+(closed?'closed':'available')+'   /   suggestion · '+names[preferred]);
  all('button').forEach((b,j)=>b.onclick=()=>report(j<2&&closed?'Closed. Leave a message instead.':'Preview · '+names[j]+'. No contact made.'));
  report('');
});

g.pairs.push(
  ['question-protocol','one-thing','Remove or reorganize questions?','Count how many values are actually needed before adjusting the number of pages.'],
  ['exclusive-none','unknown-answer','Nothing, unknown or skipped?','Compare an explicit negative with a missing response.'],
  ['date-validation','approximate-date','Exact day or known month?','Inspect the accepted precision without inventing unknown date parts.'],
  ['branch-back','review-return','Back or change one answer?','Compare revisiting a visited step with correcting just one answer from review.'],
  ['service-failure','not-found','Outage or missing resource?','Check whether a retry, an input correction or a route to another destination makes sense.']
);
})();
