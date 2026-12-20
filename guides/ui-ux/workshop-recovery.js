// Deterministic service scenarios. No request, account, file or storage access.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,stop,walks,mdn,wc}=g.workshop;
const offline=['Android Developers · Offline-first apps','https://developer.android.com/topic/architecture/data-layer/offline-first'];
const online=mdn('API/Navigator/onLine','Connectivity hints');
const retry=mdn('HTTP/Reference/Headers/Retry-After','Retry-After');
const stale=mdn('HTTP/Reference/Headers/Cache-Control','Response freshness');
const abort=mdn('API/AbortController/abort','Aborting a request');
const status=wc('status-messages','Status messages');
const result=pick('Service result','Accept|Reject',1,'Resolve the fictional request by hand.');
const context=(key,value)=>`<div class="wx-tile"><small>${key}</small><strong>${value}</strong></div>`;
const network=group('Waiting and interruptions');

network({
  id:'optimistic-save',title:'Optimistic update and rollback',fields:[
    pick('Update display','After confirmation|Immediately',1,'The service record changes only when the request succeeds.'),result],
  refs:[['React · Optimistic state','https://react.dev/reference/react/useOptimistic'],status],
  related:['status','undo'],
  why:'A provisional update makes a slow action feel immediate. A pending marker keeps the visible preference distinct from the last confirmed state.',
  watch:'Save the walk. Compare the displayed bookmark with the service record. Resolve the request and retry after a rejection.',
  limit:'A provisional success can mislead when an action is hard to reverse. Overlapping edits also need a way to identify which response belongs to which change.',
  apply:'Show the bookmark as pending while waiting. Preserve the last confirmed value and restore it with an accessible retry if the operation fails.',
  check:'Exercise accept, reject, retry and rapid repeated activation. Verify the indicator and confirmed record agree after each final result.',
  note:['When does a save become final?','React documents optimistic presentation during a pending action. This simulation allows one outstanding save. It shows the two states explicitly and lets a retry succeed so the recovery path can be tested.']
},({v:[optimistic,reject],box,action,one,show})=>{
  let stored=false,pending=false,error=false,retrying=false;
  box.innerHTML=`<h3>Beacon ridge</h3><div class="wx-columns"></div>
  <div class="wx-row">${button('toggle','Save')}${button('resolve','Resolve request')}</div><small>${optimistic?'Show provisional value':'Wait for confirmation'} · first result ${reject?'rejected':'accepted'}</small>`;
  function paint(){
    const visible=pending&&optimistic?!stored:stored;
    one('.wx-columns').innerHTML=context('Bookmark',visible?'Saved':'Not saved')+context('Service record',stored?'Saved':'Not saved');
    action('toggle').textContent=error?'Retry':stored?'Remove':'Save';
    action('toggle').setAttribute('aria-disabled',pending);
    action('resolve').setAttribute('aria-disabled',!pending);
    show(pending?'Change pending…':error?'Change rejected. Previous bookmark restored.':'Up to date','Pending '+pending+'   /   view '+visible+'   /   record '+stored);
  }
  action('toggle').onclick=()=>{if(pending)return;retrying=error;error=false;pending=true;paint()};
  action('resolve').onclick=()=>{if(!pending)return;pending=false;error=reject&&!retrying;if(!error)stored=!stored;paint()};
  paint();
});

network({
  id:'stale-response',title:'Out-of-order search results',fields:[
    range('First request time',100,1500,1050,' ms','Query one starts at zero.',50),
    range('Second request time',100,1500,200,' ms','Query two starts 150 ms later.',50),
    pick('Render policy','Last response|Latest query',1,'The latest query has the larger request number.')],
  refs:[['React · Preventing race conditions in effects','https://react.dev/reference/react/useEffect'],abort],
  related:['combobox','response-time'],
  why:'An older suggestion request can arrive after a newer one. Keeping the newest query ID lets the view ignore a reply that belongs to earlier text.',
  watch:'Deliver both responses one at a time. Compare the typed word with the result. Switch the render policy and repeat.',
  limit:'Discarding a stale reply prevents an incorrect repaint. It cannot recover processing time already spent on the old query.',
  apply:'Associate each lookup with the current input revision. Preserve the latest query and ignore success or failure events from superseded requests.',
  check:'Return two overlapping requests in both orders. Clear the query before a response arrives. Verify old results and stale errors never replace the current view.',
  note:['Which result should win?','React’s fetching guidance demonstrates ignoring obsolete responses. This two-query model gives the newer request a 150 ms start delay and orders replies by delivery time. Equal times use request order.']
},({v:[first,second,guard],box,one,action,show})=>{
  const events=[{id:1,t:first,name:'River bend'},{id:2,t:150+second,name:'Ridge loop'}].sort((a,b)=>a.t-b.t);
  let index=0,shown=null;
  box.innerHTML=`<div class="wx-note">Query · <b>Ridge</b></div><div class="wx-stack"></div><div class="wx-row">${button('send','Deliver next reply')}${button('reset','Replay')}</div><small>${guard?'Latest query only':'Each reply replaces the list'}</small>`;
  function paint(info=''){
    one('.wx-stack').innerHTML=events.map((e,j)=>`<div class="wx-tile">${chip(j<index?'Received':'Waiting')} #${e.id} · ${e.name} · ${e.t} ms</div>`).join('');
    action('send').disabled=index===events.length;
    show('Results · '+(shown?.name||'waiting for Ridge'),'Typed at 0 and 150 ms   /   query #2\n'+(info||'Ready'));
  }
  action('send').onclick=()=>{
    if(index>=events.length)return;
    const e=events[index++],current=e.t<150?1:2;
    const keep=!guard||e.id===current;
    if(keep)shown=e;
    if(e.t<150)shown=null;
    paint('#'+e.id+' · '+(e.t<150?'arrived before next input, then cleared':keep?'rendered':'older revision ignored'));
  };
  action('reset').onclick=()=>{index=0;shown=null;paint()};paint();
});

network({
  id:'cancel-request',title:'Cancel an in-progress download',fields:[
    range('Archive size',4,16,10,' chunks','This local counter represents a streamed response.'),
    range('Chunks per step',1,4,2,'','Advance the response manually to test cancellation at exact boundaries.')],
  refs:[abort,mdn('API/Fetch_API/Using_Fetch','Canceling fetch and reading bodies'),status],
  related:['progress','inline-loading'],
  why:'A working Cancel action stops work the person has abandoned. Separating canceled, failed and complete states prevents a voluntary stop from looking like an error.',
  watch:'Read two chunks, cancel and try a late chunk. Start again and finish. Check when the new map replaces the old one.',
  limit:'Aborting the client does not guarantee a remote write was reversed. This example replaces a local map only after a complete response.',
  apply:'Connect Cancel to the active read and ignore late data from that attempt. Keep the last complete map available and distinguish a user cancellation from failure.',
  check:'Test cancel at zero, midstream and after completion. Retry with a fresh signal. Verify a partial map never replaces the previous version.',
  note:['How much work can the user stop?','AbortController can abort fetch and response-body consumption. This model uses a real AbortSignal with a manually stepped local reader. It transfers no files and starts a fresh attempt rather than simulating range requests.']
},({v:[size,step],box,action,one,show})=>{
  let reader=new AbortController(),n=0,late=0,version=1;
  box.innerHTML=`<h3>Offline map</h3><progress max="${size}" value="0" aria-label="Download"></progress><p></p><div class="wx-row">
    ${button('read','Read '+step)}${button('stop','Cancel')}${button('reset','Start again')}</div>`;
  function paint(){
    one('progress').value=n;one('p').textContent=n+' of '+size+' chunks · map v'+version+' available';
    const stopped=reader.signal.aborted;
    action('read').textContent=stopped?'Try late chunk':'Read '+step;
    action('read').disabled=n===size;
    action('stop').setAttribute('aria-disabled',stopped||n===size);
    show(stopped?'Canceled':n===size?'Download complete':'In progress','Signal aborted · '+stopped+'   /   ignored chunks '+late);
  }
  action('read').onclick=()=>{if(reader.signal.aborted)late++;else if(n<size){n=Math.min(size,n+step);if(n===size)version++}paint()};
  action('stop').onclick=()=>{if(n<size)reader.abort();paint()};
  action('reset').onclick=()=>{reader.abort();reader=new AbortController();n=late=0;paint()};paint();
  return {dispose:()=>reader.abort()};
});

network({
  id:'retry-after',title:'Retry countdown and backoff',fields:[
    range('Requested wait',0,60,15,' s','The simulated service supplies this delay in seconds.',5),
    range('Time per step',1,15,5,' s','Advance the simulated clock without waiting in real time.'),
    pick('Response','Rate limit · 429|Unavailable · 503',0,'Keep the cause visible during the wait.')],
  refs:[retry,mdn('HTTP/Reference/Status/429','Too many requests'),['IETF · HTTP semantics and Retry-After','https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after']],
  related:['banner','response-time'],
  why:'A visible wait and a clear retry time tell someone when another attempt is useful. Repeated clicks during the wait need not create new traffic.',
  watch:'Press Retry before and after the requested delay. Inspect the sent attempts while the clock advances.',
  limit:'A service can send a date, a delay or no retry guidance. A countdown forecasts when to try again, without promising recovery.',
  apply:'Preserve the draft and respect a valid retry delay. Explain the cause, show when a retry becomes available and keep one attempt in flight.',
  check:'Test zero delay, exact expiry, repeated activation during cooldown and a later successful response. Verify only eligible actions send a new request.',
  note:['How can someone tell a retry is worth attempting?','HTTP Retry-After can use an HTTP date or seconds. This deterministic exercise uses seconds and a manual clock. It counts only synthetic attempts and does not poll a service.']
},({v:[wait,step,unavailable],box,action,one,show})=>{
  let time=0,sent=1;
  box.innerHTML=`<strong>${unavailable?'Service temporarily unavailable':'Too many requests'}</strong>
    <p class="wx-note">Draft · Cedar valley, 2 walkers</p>
    <div class="wx-row">${button('retry','Retry')}${button('next','Advance '+step+' s')}</div>`;
  function paint(){
    const remaining=Math.max(0,wait-time);
    action('retry').setAttribute('aria-disabled',remaining>0||sent>1);
    show(sent>1?'Saved':remaining?'Try again in '+remaining+' seconds':'Retry available',(unavailable?503:429)+'   /   Retry-After '+wait+' s   /   clock '+time+' s   /   attempts '+sent);
  }
  action('retry').onclick=()=>{if(time>=wait&&sent===1)sent++;paint()};
  action('next').onclick=()=>{time+=step;paint()};paint();
});

network({
  id:'network-hint',title:'Connectivity hints vs actual reachability',fields:[
    pick('Browser hint','Offline|Online',1,'The device can see a network without reaching this service.'),
    pick('Request outcome','No response|Response received',0,'The sample simulates the service independently of the connection hint.')],
  refs:[online,offline],related:['banner','retry-after'],
  why:'A connection indicator reports a device signal. Sending a request tests whether this particular service can respond. Leaving Retry available covers a wrong or stale hint.',
  watch:'Keep the online hint and try to refresh without a response. Reverse both settings. Observe when the displayed map actually changes.',
  limit:'One successful request cannot establish that the next one will work. A failed operation may have other causes.',
  apply:'Treat network state as a hint. Preserve the last useful content, keep a retry action and report the actual outcome of the requested operation.',
  check:'Exercise all four combinations of connection hint and request result. Verify the cache changes only on a successful response.',
  note:['Why can the page say online while a request fails?','MDN warns that navigator.onLine relies on platform-specific heuristics. Neither the hint nor the response in this example comes from the real device. The two independent switches expose the difference.']
},({v:[connected,works],box,action,one,show})=>{
  let attempts=0,version=1;
  box.innerHTML=`<div class="wx-row">${chip(connected?'Online hint':'Offline hint',connected?'':'wx-warn')}<b></b></div>
    <div class="ux-landscape"></div><div class="wx-row">${button('update','Refresh map')}<small>Service · ${works?'responds':'no response'}</small></div>`;
  function paint(){
    one('b').textContent='Available map · v'+version;
    show(!attempts?'Cached copy ready':works?'Map updated':'Refresh failed. Showing the saved copy.','Hint '+!!connected+'   /   received '+(attempts?!!works:'untested')+'   /   attempts '+attempts);
  }
  action('update').onclick=()=>{attempts++;if(works)version++;paint()};paint();
});

network({
  id:'stale-while-refreshing',title:'Freshness and background refresh',fields:[
    range('Age of saved copy',0,120,40,' s','Count seconds since this sample result was stored.',5),
    range('Fresh for',10,60,30,' s','Past this age the sample requests an update.',5),
    range('Extra display window',0,60,30,' s','Permit a stale preview only inside this window.',5)],
  refs:[stale,['web.dev · Stale while revalidating','https://web.dev/articles/stale-while-revalidate']],
  related:['loading','network-hint'],
  why:'A recently expired result can appear immediately while the service refreshes it. A maximum age limits how long the old result may be displayed.',
  watch:'For a 30 second fresh period and 30 extra seconds, compare ages 20, 40 and 80. Resolve the update and watch the version number.',
  limit:'A stale copy can be misleading for availability or rapidly changing decisions. Define how the interface handles failures and which data must be checked first.',
  apply:'Display eligible cached results with a freshness cue while updating. Preserve the active selection and withhold expired results beyond the permitted window.',
  check:'Test a fresh copy, both policy boundaries, a stale-but-allowed copy and an expired copy. Confirm the label and network behavior agree.',
  note:['When should the old list stay visible?','HTTP stale-while-revalidate allows eligible caches to serve stale content during revalidation. This simplified UI model treats age below the freshness limit as fresh and uses a half-open extra window. Real caches also evaluate validators and other directives.']
},({v:[age,fresh,extra],box,action,one,show})=>{
  let version=1;
  box.innerHTML=`<div class="wx-tile"></div><div class="wx-row">${button('age','Advance 10 s')}${button('resolve','Resolve refresh')}</div>`;
  function paint(){
    const updating=age>=fresh,visible=age<fresh+extra;
    one('.wx-tile').innerHTML=visible?`<strong>${5+version} walks</strong> · list v${version}<small>Saved ${age} s ago</small>`:'Waiting for an updated list…';
    action('resolve').setAttribute('aria-disabled',!updating);
    show(updating?(visible?'Refreshing a previous list':'Saved list expired'):'Fresh list','Age '+age+' s   /   fresh below '+fresh+' s   /   withhold from '+(fresh+extra)+' s');
  }
  action('age').onclick=()=>{age+=10;paint()};
  action('resolve').onclick=()=>{if(age>=fresh){version++;age=0;paint()}};paint();
});


const preserve=group('Preserving work');
preserve({
  id:'safe-retry',title:'Duplicate submissions and idempotency',fields:[
    pick('Retry identity','New operation|Same operation',1,'Reuse the identifier only for the same intended submission.'),
    pick('First failure','Before processing|After processing',1,'A missing receipt alone cannot tell you whether the request succeeded.')],
  refs:[['Stripe · Idempotent requests','https://docs.stripe.com/api/idempotent_requests'],wc('error-prevention-all','Preventing errors')],
  related:['confirmation','review'],
  why:'A lost receipt can hide a successful submission. Reusing the same operation ID lets a supporting service recognize the retry and return the existing outcome.',
  watch:'Submit once, then retry after the simulated lost receipt. Compare the number of records when the retry starts a new operation.',
  limit:'A disabled button alone cannot protect against a lost response. The service must define identity, retention and behavior when a payload changes.',
  apply:'Use one operation identifier per intended submission and keep it across retries of that same request. Preserve the draft while the outcome is uncertain.',
  check:'Drop the request before processing and the reply after processing. Retry both. Verify one record for each intended action and a distinct ID for an intentional new action.',
  note:['Did the request fail or did the receipt go missing?','Stripe documents an API that recognizes repeated idempotency keys. This simplified local reservation model keeps every processed record for the life of the example. The key is an operation label, separate from the receipt number.']
},({v:[reuse,late],box,action,one,show})=>{
  const records=new Map();let tries=0,receipt=null;
  box.innerHTML=`<h3>Reserve one trail guide</h3><div class="wx-row">${button('submit','Submit')}${button('again','Retry same reservation')}</div>
    <small>First request fails ${late?'after':'before'} processing · ${reuse?'keep':'change'} operation ID on retry</small><div class="wx-stack"></div>`;
  function paint(){
    action('submit').setAttribute('aria-disabled',tries!==0);
    action('again').setAttribute('aria-disabled',tries!==1);
    one('.wx-stack').innerHTML=Array.from(records,([id,r])=>context('Record '+r,'1 guide · '+id)).join('')||'<p>No recorded reservations</p>';
    show(receipt?'Receipt '+receipt:tries?'Receipt missing. Outcome unknown to the client.':'Ready','Requests '+tries+'   /   service records '+records.size+'   /   receipts '+Number(!!receipt));
  }
  function send(){
    tries++;
    const key=reuse?'A':tries===1?'A':'B';
    if((late||tries>1)&&!records.has(key))records.set(key,records.size+1);
    if(tries>1)receipt=records.get(key);
    paint();
  }
  action('submit').onclick=()=>{if(!tries)send()};
  action('again').onclick=()=>{if(tries===1)send()};paint();
});

preserve({
  id:'version-conflict',title:'Concurrent edit conflicts',fields:[
    pick('Save rule','Always overwrite|Require matching version',1,'Compare the original version with the one on the service.'),
    pick('Other editor','No change|Changed the route|Changed the note',1,'A disjoint edit can often be retained alongside yours.')],
  refs:[mdn('HTTP/Reference/Headers/If-Match','Conditional writes'),mdn('HTTP/Reference/Status/412','Precondition failed'),['IETF · HTTP If-Match','https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match']],
  related:['safe-retry','review'],
  why:'A version check stops an older copy from silently erasing someone else’s work. A comparison gives the editor a chance to resolve the difference.',
  watch:'Save the draft based on v1 after the other editor changes the route. Apply just your note to their route. Compare with an unconditional save.',
  limit:'A version mismatch identifies a conflict without deciding who is right. Two changes to the same field need a deliberate resolution.',
  apply:'Submit edits against the version that was opened. On mismatch keep both versions visible and preserve the local draft until the editor resolves the conflict.',
  check:'Test an unchanged record, independent edits and conflicting notes. Verify no remote field is silently overwritten and the retry uses the reviewed revision.',
  note:['Which version was the draft based on?','HTTP If-Match can guard a write against a changed representation. In this example v1 and v2 stand for strong version identifiers. A simulated 412 keeps both copies until the user applies or discards the note.']
},({v:[guard,other],box,one,action,show})=>{
  const base={route:'Cedar',note:'Meet at gate'};
  const mine={...base,note:'Meet at café'};
  let theirs={...base},rev=other?2:1,phase=0;
  if(other===1)theirs.route='Beacon';
  if(other===2)theirs.note='Meet by lake';
  const describe=d=>d.route+' · '+d.note;
  box.innerHTML=`<div class="wx-columns"></div>
    <div class="wx-row">${button('save','Save draft')}${button('apply','Apply only my note')}${button('keep','Keep service copy')}</div>
    <small>${guard?'Require v1':'No precondition'}</small>`;
  function paint(){
    one('.wx-columns').innerHTML=context('Draft from v1',describe(mine))+context('Service v'+rev,describe(theirs));
    action('save').setAttribute('aria-disabled',phase!==0);
    for(const id of ['apply','keep'])action(id).hidden=phase!==1;
    show(['Draft ready','Conflict · review both copies','Saved','Service copy retained'][phase],
      'Version when opened · v1   /   service v'+rev+'   /   '+(phase===1?'412 · stale draft':guard?'conditional':'unconditional'));
  }
  action('save').onclick=()=>{
    if(phase)return;
    if(guard&&rev!==1)phase=1;else {theirs={...mine};rev++;phase=2}
    paint();
  };
  action('apply').onclick=()=>{theirs.note=mine.note;rev++;phase=2;paint();action('save').focus()};
  action('keep').onclick=()=>{phase=3;paint();action('save').focus()};paint();
});

preserve({
  id:'offline-outbox',title:'Offline edits and an outbox',fields:[
    pick('Queue policy','Every change|Latest value per walk',1,'Collapse only repeated assignments to the same record.'),
    pick('First sync attempt','Succeeds|Fails',1,'A failed queued action remains pending.')],
  refs:[offline,online],related:['network-hint','optimistic-save'],
  why:'A local copy can reflect edits immediately while an outbox records the work still owed to the service. A visible pending count explains why another device can differ.',
  watch:'Toggle Cedar twice and Beacon once. Sync one change at a time. Compare all changes with the latest value per walk.',
  limit:'Collapsing assignments works for this final bookmark state. It would discard meaningful events such as independent orders or messages.',
  apply:'Show each local edit immediately and track unsynced operations separately. Preserve pending work after a failed sync and label incomplete records.',
  check:'Edit two records offline, reverse one and fail a sync. Retry until empty. Check that the local and service copies converge without losing independent operations.',
  note:['Which queued changes can be combined?','Android’s offline-first guidance covers queued writes, local data and synchronization. This outbox stores absolute bookmark values and exists in memory only. A production offline queue needs durable storage and a conflict policy.']
},({v:[squash,fail],box,action,one,show})=>{
  const local=[false,false],remote=[false,false];
  let pending=[],tries=0;
  box.innerHTML=`<div class="wx-row">${button(0,'Cedar')}${button(1,'Beacon')}</div>
    <div class="wx-tile"></div><div class="wx-row">${button('sync','Sync next')}</div>
    <small>${squash?'One pending value per walk':'Send every change'} · first sync ${fail?'fails':'succeeds'}</small>`;
  function paint(message=''){
    local.forEach((value,i)=>action(i).setAttribute('aria-pressed',value));
    one('.wx-tile').textContent='Service bookmarks · '+(remote.flatMap((v,i)=>v?[walks[i]]:[]).join(', ')||'none');
    action('sync').setAttribute('aria-disabled',!pending.length);
    show((message?message+' · ':'')+pending.length+' pending','Attempts '+tries+'   /   queue · '+(pending.map(([i,v])=>walks[i].split(' ')[0]+(v?' +':' −')).join(' → ')||'empty'));
  }
  local.forEach((_,i)=>action(i).onclick=()=>{local[i]=!local[i];if(squash)pending=pending.filter(([j])=>i!==j);pending.push([i,local[i]]);paint()});
  action('sync').onclick=()=>{
    if(!pending.length)return;
    if(++tries===1&&fail){paint('Failed. Try again');return}
    const [i,v]=pending.shift();remote[i]=v;paint('Synced one change');
  };
  paint();
});

preserve({
  id:'autosave-draft',title:'Draft checkpoints and recovery',fields:[
    range('Save every',1,5,3,' edits','Use edit steps instead of wall time for a repeatable comparison.'),
    pick('On page hide','No extra save|Save current draft',1,'A sudden stop may never deliver the page-hide signal.')],
  refs:[mdn('API/Document/visibilitychange_event','Visibility change'),mdn('API/Window/sessionStorage','Tab session storage')],
  related:['version-conflict','status'],
  why:'A checkpoint puts a limit on how many unsaved changes can disappear after interruption. A final save on page hide can narrow the gap further.',
  watch:'Append four stops and compare the current draft with its checkpoint. Try Hide and resume, then repeat with Sudden stop.',
  limit:'A lifecycle event can be missed and storage can fail. The checkpoint here is in memory only and contains no personal data.',
  apply:'Checkpoint non-sensitive drafts at suitable boundaries, show which revision is saved and offer recovery without overwriting newer edits.',
  check:'Interrupt before and after a checkpoint. Test a normal hide and a sudden exit. Confirm which revision is restored and that failures are visible.',
  note:['What would survive an interruption?','MDN describes the hidden visibility state as a useful point to save application state. This manual simulation never writes browser storage. Save frequency, retention and consent are separate product decisions.']
},({v:[every,hide],box,one,action,show})=>{
  let draft=[],saved=[],index=0;
  box.innerHTML=`<div class="wx-columns"></div><div class="wx-row">
    ${button('add','Append stop')}${button('hide','Hide and resume')}${button('stop','Sudden stop')}</div>
    <small>Every ${every} edits · ${hide?'also on hide':'no extra save'}</small>`;
  function paint(msg=''){
    const list=arr=>arr.join(' → ')||'Empty';
    one('.wx-columns').innerHTML=context('Draft',list(draft))+context('Checkpoint',list(saved));
    show(msg||(draft.length===saved.length?'All changes saved':'Unsaved edits'),'Current '+draft.length+'   /   checkpoint '+saved.length+'   /   at risk '+(draft.length-saved.length));
  }
  function interrupt(canSave){
    if(canSave&&hide)saved=draft.slice();
    const dropped=draft.length-saved.length;draft=saved.slice();paint('Restored · '+dropped+' lost');
  }
  action('add').onclick=()=>{draft.push(walks[index++%walks.length].split(' ')[0]);if(draft.length-saved.length===every)saved=draft.slice();paint()};
  action('hide').onclick=()=>interrupt(true);action('stop').onclick=()=>interrupt(false);paint();
});

preserve({
  id:'session-extension',title:'Adjustable time limits',fields:[
    range('Warning window',5,45,20,' s','The example clock runs only when you advance it.',5),
    range('Extensions allowed',1,12,10,'','Count the opportunities to extend a timed task.')],
  refs:[wc('timing-adjustable','Timing adjustable'),wc('timeouts','Timeouts')],related:['progress','consistent-help'],
  why:'A warning and a simple way to extend give someone reading or operating slowly a chance to finish without starting over.',
  watch:'Advance to the warning and extend repeatedly. Compare 15 with 20 seconds, then reduce the allowed extensions below ten.',
  limit:'The two numbers shown test one route through a WCAG requirement. They do not cover the alternatives, exceptions, warning delivery or actual task accessibility.',
  apply:'Remove unnecessary time limits first. If extensions are the chosen route, warn early, keep the extension operable and preserve work through the decision.',
  check:'Test with the keyboard at the warning boundary, after multiple extensions and at expiry. For the extension route verify at least 20 seconds to act and at least ten extensions.',
  note:['Which thresholds apply to extending time?','WCAG 2.2 criterion 2.2.1 gives several ways to address timing. Its extension option specifies a simple action, at least 20 seconds to respond and at least ten opportunities. This manual 60-second clock examines just those quantities.']
},({v:[warning,limit],box,one,action,show})=>{
  let remaining=60,used=0;
  box.innerHTML=`<strong>Practice clock · no real timeout</strong><div class="wx-note"></div>
    <div class="wx-row">${button('advance','Jump to warning')}${button('time','Advance 5 s')}${button('extend','Extend to 60 s')}</div>`;
  function paint(){
    one('.wx-note').textContent=remaining>warning?'Draft active':remaining===0?'Session ended':used<limit?'Time nearly up. Extend to continue.':'No extensions remaining.';
    action('advance').setAttribute('aria-disabled',remaining<=warning);
    action('extend').setAttribute('aria-disabled',remaining===0||remaining>warning||used>=limit);
    action('time').setAttribute('aria-disabled',remaining===0);
    show(remaining+' seconds left · '+used+' extensions used','Window '+warning+' s   /   opportunities '+limit+'\n'+(warning>=20&&limit>=10?'Both numeric checks met':'Check the 20 s window and 10 opportunities'));
  }
  action('advance').onclick=()=>{if(remaining>warning){remaining=warning;paint()}};
  action('time').onclick=()=>{remaining=Math.max(0,remaining-5);paint()};
  action('extend').onclick=()=>{if(remaining>0&&remaining<=warning&&used<limit){used++;remaining=60;paint()}};paint();
});

preserve({
  id:'reauthentication',title:'Resume after sign-in expires',fields:[
    pick('Interrupted step','Route|Group|Review',1,'Preserve the current step as well as the data.'),
    pick('Restore','Start over|Answers only|Answers and position',2,'Simulate a return to the same account.')],
  refs:[wc('re-authenticating','Re-authenticating'),wc('timeouts','Timeouts')],related:['accessible-auth','autosave-draft'],
  why:'Restoring both the answers and the place in the task reduces re-entry after a session expires. Someone can review what survived before continuing.',
  watch:'Change the sample route, expire the session and resume as the same user. Compare the restored step and route.',
  limit:'Recovering a draft must respect account boundaries and what may be retained. No identity or credential handling occurs in this exercise.',
  apply:'After same-account sign-in, restore authorized draft values and the interrupted step. Keep deliberate submission separate from reauthentication.',
  check:'Expire on several steps. Verify a successful return preserves all permitted inputs and the task position. Verify a different user cannot see the previous draft.',
  note:['Did the person finish or just sign back in?','WCAG 2.2 criterion 2.2.5 at Level AAA addresses continuing without data loss after reauthentication. This uses a fictional account and retained memory to show the experience only.']
},({v:[step,policy],box,one,action,show})=>{
  let route=0,expired=false,at=step;
  const labels=['Route','Group','Review'];
  box.innerHTML=`<div class="wx-note"></div><div class="wx-row">${button('edit','Change route')}${button('go','Expire session')}</div>
    <small>Sample account · ${['restart','restore answers','restore answers and step'][policy]}</small>`;
  function paint(){
    one('.wx-note').textContent=expired?'Sign-in expired. Resume the practice account.':labels[at]+' · '+(route===null?'Route missing':walks[route]);
    action('edit').hidden=expired;action('go').textContent=expired?'Resume as same user':'Expire session';
    show(expired?'Waiting for return':'Draft open','Interrupted step · '+labels[step]+'   /   current · '+(expired?'paused':labels[at]));
  }
  action('edit').onclick=()=>{route=route===null?0:(route+1)%3;paint()};
  action('go').onclick=()=>{if(expired){if(policy===0)route=null;if(policy<2)at=0}expired=!expired;paint()};paint();
});

preserve({
  id:'undo-history',title:'Undo and redo history',fields:[
    range('Undo depth',1,6,3,' changes','The oldest snapshot is discarded at capacity.'),
    pick('Group edits','Each waypoint|Two-stop segments',0,'Choose what counts as one reversible action.')],
  refs:[['Redux · Undo history','https://redux.js.org/usage/implementing-undo-history'],wc('error-prevention-all','Preventing submission errors')],related:['undo','autosave-draft'],
  why:'Restoring a previous snapshot lets someone explore edits without rebuilding their plan. Defining the unit of history determines how much one Undo removes.',
  watch:'Add three segments. Undo, then Redo. Undo again and add a different segment. Check which future states remain.',
  limit:'Reverting local state cannot recall an already sent external action. A bounded history also loses its oldest states.',
  apply:'Store bounded undo and redo stacks for local route edits. Group related changes as a single operation and discard the old redo branch after a new edit.',
  check:'Add past capacity, reverse to the oldest retained state and redo. Undo once, branch with another edit and check redo is unavailable.',
  note:['What counts as one change?','Redux illustrates a past, present and future history. This version models each segment as two additions and can snapshot them separately or as a unit. The depth limit applies to undoable operations.']
},({v:[max,pair],box,action,one,show})=>{
  const past=[],future=[];let current=[],next=0;
  box.innerHTML=`<div class="wx-tile"></div><div class="wx-row">${button('add','Add segment')}${button('undo','Undo')}${button('redo','Redo')}</div>
    <small>${pair?'Each pair':'Each stop'} · history limit ${max}</small>`;
  function paint(){
    action('undo').setAttribute('aria-disabled',!past.length);action('redo').setAttribute('aria-disabled',!future.length);
    one('.wx-tile').textContent=current.join(' → ')||'Empty plan';
    show(current.length+' stops','Past '+past.length+'   /   present '+current.length+' stops   /   future '+future.length);
  }
  function record(){past.push(current);if(past.length>max)past.shift()}
  action('add').onclick=()=>{
    future.length=0;record();
    current=current.concat(walks[next++%walks.length].split(' ')[0]);if(!pair)record();
    current=current.concat(walks[next++%walks.length].split(' ')[0]);paint();
  };
  action('undo').onclick=()=>{if(past.length){future.push(current);current=past.pop();paint()}};
  action('redo').onclick=()=>{if(future.length){record();current=future.pop();paint()}};paint();
});
g.pairs.push(
  ['network-hint','offline-outbox','Offline reading or pending writes?','Compare the cached map with edits still waiting to reach another device.'],
  ['safe-retry','version-conflict','Repeated or competing changes?','A missing receipt and an outdated edit require different checks before retrying.'],
  ['autosave-draft','undo-history','Checkpoint or undo?','Compare the revision that survives interruption with the changes that can be reversed.']
);
})();
