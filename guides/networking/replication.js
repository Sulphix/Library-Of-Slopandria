// Object lifetime, one-off messages and sampled state. Each lesson replays
// the same fixture for its alternative policies and labels assumptions.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber,ruler}=g.netInk;
  const fusion='https://doc.photonengine.com/fusion/v2/manual/';
  const rpc=['Photon · Remote procedure calls and late joining',fusion+'data-transfer/rpcs'];
  const state=['Unity · Synchronizing new clients with NetworkVariable','https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.4/manual/basics/networkvariable.html'];
  const object=['Photon · Identity, spawning and authority',fusion+'network-object'];
  const tick=i=>'Tick '+i;
  m.beacon=([mode,light,join,travel],now)=>{
    // Joining before the broadcast on a tied tick. A new copy starts dark.
    const arrival=light+travel;
    const actors=[0,join].map(at=>{
      const event=mode!==1&&at<=light;
      const change=event?arrival:mode===0?Infinity:Math.max(light,at)+travel;
      return {at,change,on:now>=change,chime:event&&now>=arrival};
    });
    return {actors,on:now>=light};
  };
  g.networkLesson({
    group:'Late joiners',start:'join-state',
    question:'Why does someone joining halfway through see a closed door that everyone already opened?',
    selector:'Send',choices:['One message','Current state','State and cue'],
    controls:['Light activates/2 10/ ticks','Guest joins/1 13/ ticks','Network travel/1 6/ ticks'],
    defaults:[5,9,2],last:20,step:.32,label:tick,inspect:([,on,join,delay])=>Math.max(on,join)+delay,model:m.beacon,
    links:[rpc,state],
    heading:'The light persists, the chime is an event',
    evidence:'The beacon lights once and stays on. A remote procedure call (RPC) asks currently connected clients to light it and play a chime. Synchronized state also initializes later arrivals. The combined policy sends durable state plus a transient chime only to clients present at activation. We assume fixed one-way travel, no loss, no event backlog and a guest who joins before an activation on the same tick. The bell indicator records delivery silently.',
    experiment:'Join after activation, pause after both replies and compare the two lamps. Then join on the activation tick. In the combined policy both viewers should have light, but only those present for the event get the cue.',
    rows:[
      ['transient-rpc','Transient RPC','A remote procedure call asks everyone currently listening to perform an action once. This suits a short-lived cue.','A late joiner has no earlier call to replay. A lasting world change can be absent even if delivery was reliable.','At the default join time, compare the light on the first client with the guest.','Send a one-shot cue to current listeners. Keep its recipients explicit and test a guest who connects after the event.'],
      ['join-state','Persistent replicated state','Synchronizing the current value lets a new observer see the light even when the change happened before they joined.','The final value cannot say how many times it changed, or when to play old one-shot effects.','Move the join after activation. Wait one network trip for the new copy.','Replicate the durable object state on spawn and subsequent changes. Preserve event timing separately. Compare the late joiner’s view with a player who was present throughout.'],
      ['state-and-event','State plus one-shot cue','Sending the lasting value and a separate transient event gives late arrivals the right world without replaying old sounds.','Separate messages can arrive in the wrong order. A cue that depends on state must be coordinated with it.','Check that both lamps light while only the original listener has a chime receipt.','Replicate the final state and deliver a distinct cue once to current listeners. Keep the two paths separate. Verify existing, late and reconnecting players get the right combination.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line,oval}=k;
      const {actors,on}=m.beacon(v,n);
      head(s.title,'Beacon  ·  tick '+n);
      [null,...actors].forEach((a,i)=>{
        const x=126+i*234,here=!i||n>=a.at,lit=here&&(i?a.on:on);
        word(['Server','First client','Guest'][i],x,90,18,ink,650,'center');
        box(x-97,107,194,163,here?ink:gray,10);
        if(here){
          if(lit){
            oval(x,173,55,55,'#735629');
            for(let j=0;j<8;j++){
              const u=j*Math.PI/4;
              line([[x+Math.cos(u)*38,173+Math.sin(u)*38],[x+Math.cos(u)*48,173+Math.sin(u)*48]],k.gold,3);
            }
          }
          box(x-13,185,26,34,'#a4b9b8',5);
          oval(x,173,26,26,lit?k.gold:'#708c8c',paper,2);
          word(lit?'Lit':'Dark',x,253,17,paper,650,'center');
        }else word('Not joined',x,196,17,ink,650,'center');
        const status=!i?'On at tick '+v[1]:!here?'Joins at '+a.at:a.chime?'Chime received':n<v[1]+v[3]?'Waiting':'No chime';
        word(status,x,304,16,i&&a.chime?teal:ink,650,'center');
      });
      ruler(k,44,375,632,n,20,[[0,'0'],[v[1],'Light'],[20,'20']]);
      const guest=actors[1];
      const result=n<v[2]?'Guest absent':guest.on?'Guest sees light':'Guest sees darkness';
      foot(result,'Chime receipts  '+actors.filter(a=>a.chime).length);
      return result+'. '+g.netInk.count(actors.filter(a=>a.chime).length,'client')+' received the cue.';
    }
  });

  m.pulses=([mode,cadence,width,rest],n)=>{
    let count=0,last=0,previous=0,seen=0;
    const trace=[];
    for(let i=0;i<=n;i++){
      const phase=(i-1)%(width+rest),on=i>0&&phase<width;
      const start=i>0&&phase===0;
      if(start){count++;last=i}
      const sample=i%cadence===0;
      const value=[Number(on),count,last][mode];
      let added=0;
      if(sample){
        added=mode===1?count-previous:mode===2?Number(last>previous):Number(on&&!previous);
        previous=value;seen+=added;
      }
      trace.push({on,start,sample,value,added});
    }
    return {trace,count,seen,previous};
  };
  g.networkLesson({
    group:'Fast changes',start:'event-counter',
    question:'Why can another player miss an entire attack between two network updates?',
    selector:'Replicated field',choices:['Active flag','Activation count','Last start tick'],
    controls:['Send every/2 8/ ticks','Active length/1 4/ ticks','Rest length/1 5/ ticks'],
    defaults:[6,1,2],last:24,step:.24,label:tick,inspect:12,model:m.pulses,
    links:[['Photon · Encoding rapid changes',fusion+'data-transfer/networked-properties'],
      ['Photon · Why replicated states can skip changes','https://doc.photonengine.com/fusion/v2/concepts-and-patterns/reliability-exceptions']],
    heading:'A current flag cannot describe all prior transitions',
    evidence:'A recurring action begins at tick one. The receiver samples only at send ticks, without any loss or delay. A flag reveals rising edges it actually observes. A cumulative count reveals how many actions began between samples. Recording the latest start tick preserves one exact time. All counters start at zero and the exercise ends before any wraparound.',
    experiment:'At the defaults inspect tick 12. Four actions began, but no flag was sampled while active. Compare counts and start times. Then lengthen the active window to see more sampled edges.',
    rows:[
      ['sampled-flag','Sampled action flag','A single flag cheaply says whether an action is active at a sampled instant.','An action that starts and stops before the next send can leave no trace. Two separate actions can also look continuous.','Check whether any vertical send marks land inside a green action.','Publish a current active flag. Keep the source timeline and network cadence fixed. Count observed rising edges against actual starts, including an action shorter than one interval.'],
      ['event-counter','Replicated event counter','Incrementing a counter once per action lets the receiver subtract its previous sample and recover how many starts occurred.','Counts do not preserve exact times or individual payloads. A reset or number wrap needs a policy.','Read numbers greater than one on the receiver row. They represent several starts in one sample.','Replicate a monotonically increasing activation count. Preserve the active flag if needed. Deduplicate samples and test multiple starts in one interval, join initialization and wrap handling.'],
      ['last-event-tick','Last event timestamp','Sending the most recent start tick tells the receiver which part of the current effect to display when that time is known.','Several starts can collapse into a single timestamp. Without aligned clocks even a correct time can give the wrong phase.','Read the last sampled tick number, then compare how many starts that sample hides.','Replicate the latest activation tick on the simulation clock. Keep action duration fixed and verify effect age after a delayed update and two quick starts.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k;
      const {trace,count,seen,previous}=m.pulses(v,n);
      head(s.title,'Tick  '+n);
      ['Source','Field','Detected'].forEach((a,i)=>word(a,21,139+i*92,16,ink,650));
      const x=j=>109+23.4*j;
      for(let j=0;j<=24;j++){
        const a=trace[j],left=x(j);
        if(j%3===0)word(j,left+10,88,14,ink,600,'center');
        if(j%v[1]===0)line([[left+10,96],[left+10,349]],'#8ea6a2',2);
        box(left,109,21,47,a?.on?teal:gray,3);
        if(a?.start)word('↑',left+10,140,20,paper,700,'center');
        if(a?.sample){
          tile(k,left,201,21,a.value,ink,paper,47,15);
          tile(k,left,293,21,a.added,a.added?teal:gray,a.added?paper:ink,47,15);
        }
      }
      word('↑ start   ·   vertical lines are sends   ·   latest field  '+previous,28,381,16);
      foot('Starts  '+count+'   ·   Detected  '+seen,count-seen+' unseen so far');
      return g.netInk.count(count,'start')+'. '+seen+' detected. Latest sampled value '+previous+'.';
    }
  });


  m.gateControl=([mode,requested,cap,travel,cadence],now)=>{
    // One command at tick 1. The authoritative state is published at
    // regular multiples of cadence. Sends follow commands on a tied tick.
    const writesAt=mode===0?1+travel:mode===1?1:Infinity;
    const valid=mode===0?Math.min(requested,cap):mode===1?requested:0;
    const published=Math.floor((now-travel)/cadence)*cadence;
    const remote=published>=writesAt?valid:0;
    const source=now>=writesAt?valid:0;
    const local=mode===0?remote:mode===1?source:now>=1&&published<1?requested:0;
    return {source,local,remote,writesAt,first:Math.ceil((mode===2?1:writesAt)/cadence)*cadence+travel};
  };
  g.networkLesson({
    group:'Who controls an object?',start:'input-authority',
    question:'My lever moves on my screen but nobody else sees it. Who owns the change?',
    selector:'Your role',choices:['Input authority','State authority','Proxy'],
    controls:['Lever target/20 100 5/%','Server cap/20 100 5/%','Travel/1 5/ ticks','Publish every/2 6/ ticks'],
    defaults:[90,60,2,4],last:18,step:.32,label:tick,inspect:([mode,,,travel,cadence])=>travel+cadence-(mode===2?1:0),model:m.gateControl,
    inactive:([mode])=>mode?{2:'The server applies this limit only to incoming commands in the first model.'}:{},
    links:[object,['Photon · Replicated properties',fusion+'data-transfer/networked-properties']],
    heading:'The source of commands can differ from the source of truth',
    evidence:'In Photon Fusion server modes, input authority identifies whose input the simulation reads. State authority determines which values replicate. Here a lever command leaves at tick one. The server caps it in the first case. In the shared-authority example the controlling player writes the value directly. A proxy changes its own display only. Our simple publisher first sends a complete value after one interval, then repeats even when unchanged. That last assumption makes the overwrite easy to see.',
    experiment:'Set the target above the server cap. Compare all three final lever heights, then slow the publish cadence to reveal the time a proxy can look correct locally.',
    rows:[
      ['input-authority','Input authority','A player can control a lever by supplying commands while the server decides how far it actually moves.','Commands and confirmed updates travel in opposite directions. Without local feedback the control feels delayed.','Watch the authoritative copy stop at the server’s cap before either remote view updates.','Assign a single input source for the lever. Preserve the authoritative movement limit. Verify all observers eventually receive the capped result.'],
      ['state-authority','State authority','The designated writer can change the replicated lever directly. Its own view updates before remote copies receive the value.','Changing who publishes the result changes where validation must happen. This direct writer omits the separate server cap.','Compare the player’s lever with the observer’s before the first published update arrives.','Make the designated state authority the only writer of this object. Keep observers read-only. Verify a change propagates from that authority after the expected send interval.'],
      ['proxy-write','Local proxy override','A local copy can look different for a while because editing it changes what that client draws. The next authoritative sample restores the shared value.','A proxy edit cannot communicate a lasting gameplay decision. The controls may appear to work until the next publication.','Watch the second lever rise alone, then return to zero when the next full value arrives.','Separate cosmetic proxy motion from authoritative state. Keep shared physics unchanged. Apply a local-only edit and verify no other peer sees it and the next full sample restores the copy.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line,oval}=k;
      const a=m.gateControl(v,n);
      head(s.title,'Lever · tick '+n);
      [a.source,a.local,a.remote].forEach((value,i)=>{
        const x=126+234*i,y=294-1.6*value,color=[ink,rust,teal][i];
        word([v[0]===1?'Your authority':'Server','Your view','Other player'][i],x,87,18,color,700,'center');
        box(x-76,105,152,216,'#e5e9e2',10);
        box(x-6,124,12,180,gray,6);
        for(let r=0;r<=100;r+=25)line([[x-46,294-r*1.6],[x-31,294-r*1.6]],'#809496',2);
        line([[x,294],[x,y]],color,6);oval(x,y,15,15,color,paper,3);
        word(value+'%',x,356,24,color,700,'center');
      });
      const who=v[0]===2?'Local write cleared at ':'Published value reaches peer at ';
      foot(who+'tick '+a.first,'Target  '+v[1]+'%');
      return 'Authoritative '+a.source+'%. Local '+a.local+'%. Other player '+a.remote+'%.';
    }
  });

  m.identity=([mode,leave,delay,newAt],t)=>{
    const at=1+delay,replace=leave+newAt;
    const label=(first)=>['Slot 7',first?'Net 42':'Net 97',first?'7 · gen 1':'7 · gen 2'][mode];
    const current=i=>i<leave?'Blue':i<replace?'Empty':'Fern';
    const target=current(at);
    const accepted=target==='Blue'||(target==='Fern'&&mode===0);
    return {
      sent:label(true),at,replace,occupant:current(t),key:current(t)==='Empty'?'—':label(t<leave),
      received:t>=at,accepted:t>=at&&accepted,affected:t>=at&&accepted?target:null
    };
  };
  g.networkLesson({
    group:'Object lifetime',start:'generation-id',
    question:'Why did a delayed effect appear on a completely different character?',
    selector:'Address by',choices:['Recycled slot','Stable network ID','Slot with generation'],
    controls:['Blue leaves/2 7/ ticks','Message travel/1 13/ ticks','Reuse after/1 6/ ticks'],
    defaults:[4,9,2],last:16,step:.36,label:tick,inspect:([,,delay])=>1+delay,model:m.identity,
    links:[object,['Flecs · Recycling IDs and keeping a generation','https://www.flecs.dev/flecs/EntitiesComponents.html']],
    heading:'A storage location can outlive the entity inside it',
    evidence:'The same storage slot holds Blue, then Fern. A delayed effect targets the character present at send time. Photon describes consistent network identifiers for object references. Flecs describes generation counts that change on reuse. Here those are alternative teaching schemes. Replacement runs before a delivery on the same tick. A miss drops the effect. The stable identifiers are unique throughout this trace.',
    experiment:'At the defaults inspect tick ten. Compare the sent address with the current one. Then move arrival into the empty gap and test once more while Blue is still present.',
    rows:[
      ['reused-slot','Reused slot aliasing','Looking up a numeric slot finds its current occupant quickly. The same number can silently name someone else after reuse.','An old message for a deleted object can hit its replacement. Even identical slot numbers across peers cannot prevent this.','Check whether the old effect reaches Fern after Blue leaves.','Reproduce an old effect arriving after a slot is reused. Keep entity lifetimes fixed and mark incorrect deliveries before changing the addressing policy.'],
      ['network-id','Stable network identity','Giving each spawned object a shared identifier lets every peer resolve a reference independently of its local storage location.','The identifier still needs a lifetime rule. Reassigning it while old messages remain possible brings the same bug back.','At arrival compare Net 42 in the message with the current Net 97.','Resolve remote object references by a shared identity. Preserve local storage freedom and reject a message whose original object has despawned.'],
      ['generation-id','Generational object handle','A generation counter distinguishes two lives of the same slot. Matching both parts rejects a stale reference after reuse.','A finite generation can wrap. The sender and receiver need a shared assignment scheme or a translation between their local handles.','Watch slot seven keep its number while the generation advances.','Use a slot plus generation for object references. Increment on reuse. Keep the delivery trace fixed and verify an old generation never modifies the replacement.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,box}=k;
      const a=m.identity(v,n);
      head(s.title,'Object table · tick '+n);
      const x=i=>48+39*i;
      word('Effect sent at tick 1',32,82,17,ink,650);
      word('Arrival at '+a.at,685,82,17,ink,650,'right');
      tile(k,32,101,270,a.sent,ink,paper,58,21);
      tile(k,413,101,270,a.occupant+'  ·  '+a.key,a.occupant==='Empty'?gray:teal,a.occupant==='Empty'?ink:paper,58,20);
      line([[308,130],[405,130]],ink,3);
      k.oval(308+97*Math.min(1,Math.max(0,n-1)/(a.at-1)),130,9,9,k.gold,ink,2);
      word('Slot 7 on the receiver',32,211,17,ink,650);
      for(let i=0;i<=16;i++){
        const color=i<v[1]?ink:i<a.replace?gray:teal;
        box(x(i)-16,239,32,51,color,5,i===n?k.gold:null,4);
        word(i<v[1]?'B':i<a.replace?'–':'F',x(i),271,17,color===gray?ink:paper,700,'center');
        if(i%2===0)word(i,x(i),317,15,ink,600,'center');
      }
      word('Blue leaves at '+v[1]+'   ·   Fern appears at '+a.replace,32,376,17);
      const msg=!a.received?n?'In flight':'Waiting to send':!a.accepted?'Effect dropped':'Applied to '+a.affected;
      foot(msg,a.affected==='Fern'?'Wrong character':'Target  Blue');
      return msg+'. Current occupant '+a.occupant+'. Message '+a.sent+'.';
    }
  });

  m.spawnOrder=([mode,notice,wait,hold,load],n)=>{
    const spawn=notice+load;
    // Spawn request at zero. A full initial state is captured at spawn only
    // in the third case. The one change was made on authoritative tick one.
    const arrival=1+wait;
    const early=arrival<spawn;
    const pending=mode===1&&early&&n>=arrival&&n<Math.min(spawn,arrival+hold);
    const apply=mode===2?spawn:!early?arrival:mode===1&&spawn<=arrival+hold?spawn:Infinity;
    return {arrival,early,pending,apply,exists:n>=spawn,on:n>=apply};
  };
  g.networkLesson({
    group:'Messages before spawn',start:'defer-spawn',
    question:'What happens when the pickup update arrives before the pickup exists?',
    selector:'Initialization',choices:['Discard early','Defer with deadline','Current spawn state'],
    controls:['Spawn notice/2 12/ ticks','Update travel/1 8/ ticks','Hold for/1 8/ ticks','Local loading/0 3/ ticks/Time from spawn notice until the local object exists.'],
    defaults:[8,2,6,0],last:15,step:.38,label:tick,inspect:([,notice,,,load])=>notice+load,model:m.spawnOrder,
    inactive:([mode])=>({...((mode!==1)?{3:'Only the deferred queue has an expiry.'}:{}),...(mode===2?{2:'The latest value is included at spawn with no independent update.'}:{})}),
    links:[['Unity · SpawnTimeout for deferred messages','https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.4/api/Unity.Netcode.NetworkConfig.html#Unity_Netcode_NetworkConfig_SpawnTimeout'],
      ['Photon · Initial values when a remote object spawns',fusion+'spawning'],state],
    heading:'The first local copy may be created later',
    evidence:'The server lights a pickup at tick one. Local creation requires a spawn notice and any additional loading. The independent update may arrive first. Unity documents a deadline for messages waiting on a missing object. Photon describes later remote spawns initialized with later state. This simplified comparison includes only one persistent value. A spawn tied with arrival runs first. A spawn exactly on the deadline can consume the pending change.',
    experiment:'With local spawn at eight and arrival at three, shorten Hold for to four ticks. Compare it to five ticks. Then try sending the current value at spawn and check that no transient cue is required.',
    rows:[
      ['early-drop','Discard early updates','Ignoring a message for an absent object keeps the receiver from applying it to an invalid target.','Dropping the only copy of a persistent change can leave the object wrong for its entire life.','Find the update mark to the left of the local spawn. The object stays dark.','Trace updates addressed to an object before its local creation. Keep stable IDs. Count every discard and check whether later full state corrects the missing value.'],
      ['defer-spawn','Defer until spawn','A small queue keyed by object identity can deliver an early update once its target exists. A deadline bounds how long entries wait.','A deadline too short still loses the update. A missing object can retain many messages unless the queue is also bounded by size.','Step from Held to Applied or Expired. Change Hold for by a single tick.','Buffer early messages by object identity with time and size limits. Preserve order and test creation before expiry, at expiry and after expiry.'],
      ['spawn-state','Initialize from current state','Supplying the current value when an object becomes visible removes the need to recover every earlier transition.','A current state cannot recreate every transient event that occurred before visibility.','The local object appears lit immediately at spawn.','Initialize a new replica with current authoritative properties. Preserve its identity. Delay visibility until after a state change and compare the first rendered frame with the server.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,a=m.spawnOrder(v,n),spawn=v[1]+v[4];
      head(s.title,'Tick  '+n);
      const current=v[0]===2?'Bundled with spawn':a.pending?'Held':a.on?'Applied':n<a.arrival?'Traveling':n<a.arrival+(v[0]===1?v[3]:0)?'Held':'Discarded';
      const rows=['Server','Update','Local'];
      rows.forEach((label,i)=>{
        const y=114+78*i;
        word(label,31,y+10,17,ink,650);
        for(let j=0;j<=15;j++){
          const r=m.spawnOrder(v,j),mark=i===0?j?'On':'Off':i===1?v[0]===2?j===spawn?'In':null:j===r.arrival?'+':r.pending?'…':null:r.on?'On':r.exists?'Off':null;
          const x=126+j*35;
          if(!i)word(j,x+15,77,14,ink,550,'center');
          tile(k,x,y-18,31,mark||'',!mark?gray:mark==='Off'?rust:i===1?amber:teal,paper,45,14);
          if(j===n)box(x,y-18,31,45,null,4,ink,3);
        }
      });
      const timing=v[0]===2?'Bundled state at tick '+spawn:'Update at '+a.arrival+'  ·  local spawn at '+spawn+(v[0]===1?'  ·  deadline '+(a.arrival+v[3]):'');
      word(timing,31,352,17,ink,650);
      word('Each column is a tick. The outline shows the selected time.',31,381,16);
      const status=a.on?'Lit':a.exists?'Dark':'Absent';
      foot('Local pickup  '+status,current);
      return 'Pickup '+status+'. Update '+current+'. '+timing+'.';
    }
  });

  m.deltaTrace=([mode,loss,lag,keep],n)=>{
    // A successful delivery and decode earns a later confirmation. The
    // receiver has the previous "keep" sequence positions plus this slot.
    const decoded=new Map([[0,0]]),log=[];
    let confirmed=0,display=0;
    for(let i=1;i<=n;i++){
      if(decoded.has(i-lag))confirmed=i-lag;
      const base=mode===0?i-1:confirmed;
      const full=mode===2&&i-base>keep;
      const value=i*i+2*i;
      const payload=full?value:value-(base*base+2*base);
      const lost=i===loss;
      const canDecode=full||i-base<=keep&&decoded.has(base);
      if(!lost&&canDecode){
        display=full?payload:decoded.get(base)+payload;
        decoded.set(i,display);
      }
      log.push({base,full,lost,ok:!lost&&canDecode,payload,value,display});
    }
    return log;
  };
  g.networkLesson({
    group:'Recovering a baseline',start:'acked-baseline',
    question:'Why do tiny updates stop working after just one missing packet?',
    selector:'Encode against',choices:['Previous send','Last confirmation','Confirmation with fallback'],
    controls:['Lose packet/1 11','Feedback age/1 6/ sends','Retain for/1 6/ sends'],
    defaults:[3,3,3],last:12,step:.43,label:i=>'Send '+i,inspect:6,model:m.deltaTrace,
    inactive:([mode])=>!mode?{2:'A chain uses the last packet without checking feedback.',3:'The chain needs only the immediate predecessor, regardless of deeper history.'}:{},
    links:[['Glenn Fiedler · Acknowledged delta baselines','https://gafferongames.com/post/snapshot_compression/']],
    heading:'A small difference is useful only against a shared value',
    evidence:'A delta carries the change from an identified snapshot. Both peers start with snapshot zero. One packet is sent per slot with no forward travel delay. A successful decode earns a confirmation after the chosen feedback age. A receiver can use a baseline up to the retention age, inclusive. For the last policy the sender also knows that limit and switches to an independent value if its reference would be too old.',
    experiment:'Lose packet three and inspect send six. With a three-send feedback age, the confirmed reference can still be packet two. Increase retention from three to four and compare with the fallback policy.',
    rows:[
      ['delta-chain','Unconfirmed delta chain','Encoding each change from the previous send keeps the time between referenced values short.','One lost update breaks the chain. Even later packets that arrive intact can be undecodable.','Watch the cross for a lost packet turn into a run of question marks.','Trace previous-send deltas with one dropped baseline. Keep the source motion fixed and count subsequent decode failures separately from actual losses.'],
      ['acked-baseline','Acknowledged baseline','Referencing a snapshot the receiver already decoded skips an unconfirmed loss. Later deltas can restore the newest value directly.','The acknowledged reference may have aged out of the receiver’s history. Long feedback delay calls for a larger history or a fresh full value.','Check which number the Base row uses after the loss and compare it with the retention age.','Track the latest successfully decoded baseline per receiver. Preserve snapshot IDs and test recovery after loss with enough receiver history.'],
      ['baseline-fallback','Baseline expiry fallback','A complete value can restart decoding when an acknowledged reference is beyond the receiver’s known history horizon.','Long feedback times can force almost every update to become a full value. A loss can still remove the fallback itself.','Watch for Full labels. Set retention shorter than the feedback age.','Fall back to a complete snapshot when a usable base is unavailable. Preserve update cadence. Measure fallback frequency and verify exact recovery on the next independently decodable packet.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k,log=m.deltaTrace(v,n);
      head(s.title,'Send  '+n);
      ['Send','Base','Payload','Result','Shown'].forEach((a,i)=>word(a,24,97+i*59,16,ink,650));
      for(let j=0;j<12;j++){
        const x=110+48*j,a=log[j];
        const labels=[j+1,a?.full?'Full':a?.base,a?.payload,!a?null:a.lost?'×':a.ok?'✓':'?',a?.display];
        labels.forEach((value,i)=>{
          const color=!a?gray:i===0?ink:i===1&&a.full?amber:i>=3&&!a.ok?rust:teal;
          tile(k,x,69+i*59,43,value??'',color,a?paper:ink,42,i===3?19:14);
        });
      }
      word('× lost   ·   ? missing reference   ·   gold means a complete value',24,384,16,ink,650);
      const gaps=log.filter(a=>!a.ok&&!a.lost).length,last=log.at(-1);
      const summary='Source '+(last?.value||0)+'  ·  shown '+(last?.display||0);
      foot(summary,'Decode failures  '+gaps);
      return summary+'. '+g.netInk.count(gaps,'decode failure')+' and '+log.filter(a=>a.lost).length+' lost.';
    }
  });
})();
