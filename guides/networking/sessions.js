// The membership service and the actual simulation can disagree about who
// is present and what survived a departure. Replay the two layers separately.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber,ruler}=g.netInk;
  const unity='https://docs.unity.com/en-us/mps-sdk/';
  const join=['Unity · Join codes, browsing and reconnecting',unity+'join-session'];
  const events=['Unity · Session event delivery',unity+'session-event-delivery'];
  const photon=['Photon · Disconnect recovery and room retention','https://doc.photonengine.com/realtime/current/troubleshooting/analyzing-disconnects'];
  m.directory=([mode,party,game,target,cadence],t)=>{
    const rows=[['Ash',0,8,2],['Hill',1,6,2],['Cove',1,8,1,true],
      ['Keep',0,6,6],['Pier',1,6,4],['Dune',0,5,1]];
    return rows.map(([name,type,size,initial,hidden],i)=>{
      const free=Math.max(0,size-initial-Math.floor((t+i%3)/cadence));
      const found=mode===2?i===target:!hidden&&free>0&&(mode===0||type===game);
      return {name,type,size,free,hidden,found,fits:found&&free>=party};
    });
  };
  g.networkLesson({
    group:'Finding a room',start:'join-code',
    question:'My friend sent me a room code. Why is their lobby missing from the list?',
    selector:'Discovery',choices:['Public list','Filter by mode','Direct code'],
    controls:['Party size/1 6/ players','Requested activity/Race,Raid','Code points to/Ash,Hill,Cove,Keep,Pier,Dune','New occupant every/2 7/ s'],
    defaults:[3,1,2,4],last:16,step:.36,inspect:5,model:m.directory,
    inactive:([mode])=>({...((mode!==1)?{2:'Activity narrows only a filtered query.'}:{}),...(mode!==2?{3:'Choose Direct code to name a specific room.'}:{})}),
    links:[join,['Unity · Indexing public properties',unity+'update-session-data']],
    heading:'Discovery is a separate step from claiming seats',
    evidence:'A lobby is the group gathering before or during a session. Unity documents browsing public sessions, filtering on indexed public data and joining with a shared code. This server-side teaching view exposes every synthetic room so you can see exclusions. Players join over time. A code selects a room directly, but a full party still has to fit. A real join must check the seats again when it commits.',
    experiment:'At second five compare the public list and the Raid filter. Then enter Cove directly. Increase party size and scrub to second 16. The same address can now lead to a room without enough space.',
    rows:[
      ['lobby-browser','Public lobby browser','A list of public rooms with an open place lets players choose a session before joining.','An available seat is not a reservation. The list can change while a party decides.','Find the full public room and the private room. Both should be absent from the returned list.','List public joinable rooms, keep private rooms out of discovery and check capacity again for the full party when it joins.'],
      ['lobby-filter','Indexed lobby properties','Publishing a searchable mode lets the service return just the rooms relevant to that request.','A server cannot search an attribute it does not index. Publishing unnecessary data can reveal details the host intended only for members.','Switch Race to Raid and watch the results change without moving any occupants.','Index the public game mode for lobby discovery. Preserve private member fields. Test mode changes, private rooms and a party bigger than the remaining space.'],
      ['join-code','Join by code','A shared room code directs a friend to the intended session even when the room is absent from public listings.','Finding the session does not guarantee a place. A full, closed or expired room needs a specific explanation.','Select the private Cove, then try the full Keep.','Offer a direct session join code. Keep public browsing unchanged. Verify the private room stays unlisted and a full target explains why joining failed.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k,rooms=m.directory(v,n);
      head(s.title,'Server view  ·  '+n+' s');
      ['Room','Mode','Listed as','Free seats','Search result'].forEach((a,i)=>word(a,[70,166,272,406,593][i],84,16,ink,650,'center'));
      rooms.forEach(({name,type,hidden,size,free,found,fits},i)=>{
        const y=122+i*46;
        [name,type?'Raid':'Race',hidden?'Private':'Public'].forEach((a,j)=>word(a,[70,166,272][j],y,17,ink,600,'center'));
        for(let b=0;b<size;b++)k.oval(351+16*b,y-6,6,6,b<free?paper:ink,ink,1.5);
        tile(k,506,y-24,176,fits?'Party fits':found?free?'Too small':'Full':'Excluded',fits?teal:found?rust:gray,found?paper:ink,35);
      });
      const names=rooms.filter(r=>r.fits).map(r=>r.name);
      word('Open circles are free seats. This view also shows excluded rooms.',29,386,16);
      foot('Found  '+rooms.filter(r=>r.found).length+'  ·  Fit  '+names.length,'Party size  '+v[1]);
      return names.length?'Your whole party fits in '+names.join(', ')+'.':'No returned room fits the entire party.';
    }
  });

  m.lobbyChanges=([mode,lost,delay,period],n)=>{
    const patches=[['map','Grove'],['ready','Yes'],['map','Ford'],['host','Teo'],['ready','No'],['map','Jetty']]
      .map(([key,value],i)=>({key,value,id:i+1,sent:2*(i+1),at:lost===i+1?Infinity:2*(i+1)+(i===0?delay:0)}));
    const host={map:'Quay',host:'Mira',ready:'No'};
    let cache={...host},version=0,reads=0,updates=0;
    const history=[];
    for(let t=0;t<=n;t++){
      const refresh=()=>{
        cache={...host};version=Math.min(patches.length,Math.floor(t/2));reads++;
      };
      for(const p of patches)if(p.sent===t)host[p.key]=p.value;
      const prev=reads;
      if(mode===0){if(t>0&&t%period===0)refresh()}
      else for(const p of patches)if(p.at===t){
        updates++;
        if(mode===2){
          if(p.id<=version)continue;
          if(p.id!==version+1){refresh();continue}
        }
        version=p.id;cache[p.key]=p.value;
      }
      const same=Object.keys(host).every(k=>host[k]===cache[k]);
      history.push({same,refresh:prev!==reads});
    }
    return {host,cache,reads,updates,patches,history};
  };
  g.networkLesson({
    group:'Lobby updates',start:'gap-refresh',
    question:'Why do friends in the same room see different maps or hosts?',
    selector:'Refresh strategy',choices:['Poll state','Apply events','Check revisions'],
    controls:['Lose change/0 6//Zero keeps all changes.','Delay first change/0 9/ s','Read every/1 9/ s'],
    defaults:[4,7,5],last:18,step:.35,inspect:10,model:m.lobbyChanges,
    inactive:([mode])=>mode?{3:'A subscribed client does not poll on a timer here.'}:
      {1:'This reader gets full state and ignores the event stream.',2:'This reader does not consume events.'},
    links:[events,['Unity · Session and player data',unity+'session-data-and-player-data']],
    heading:'Small events save reads until a change goes missing',
    evidence:'Unity documents both change events and the possibility of loss or reordering. These three example clients start from the same complete room record. One polls on a timer. Another applies each field patch on arrival. The last expects consecutive revisions, skips stale ones and reads full state on a gap. The exercise assumes immediate reads, unlimited request capacity and one authoritative revision per change.',
    experiment:'Inspect second 10 with change four missing. Look at the host and the late map change. Then lose change six instead. A gap detector needs another event or an independent refresh to notice a lost final event.',
    rows:[
      ['lobby-poll','Lobby polling','Reading the full room periodically recovers from missed changes and bounds staleness when each read succeeds.','Short intervals waste requests when nothing changes. Service limits and travel time can lengthen the wait.','Change Read every. Count complete reads and red stale seconds.','Poll the full room record at a bounded interval. Preserve existing membership. Check request counts and the longest stale interval during a burst of changes.'],
      ['lobby-events','Lobby event subscription','Receiving only changed fields lets a quiet room stay up to date without repeated full reads.','Applying field changes blindly can leave a stale host or overwrite a newer map when an old patch arrives late.','Look at the map at seconds six and nine with the default delay.','Subscribe to room changes. Keep initial state intact, inject reordered and missing patches and identify the first divergent field.'],
      ['gap-refresh','Revision gap recovery','A revision number reveals a missing predecessor. Reading a fresh snapshot repairs all fields and allows older patches to be ignored.','If the last patch vanishes, no later revision exposes the gap. A periodic check or reconnect refresh may still be necessary.','Compare the check marks with stale seconds. Drop change six to test the blind spot.','Accept consecutive lobby changes once, ignore duplicates and fetch authoritative state when a revision is skipped. Test a dropped middle patch and a dropped final patch separately.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k;
      const {host,cache,reads,updates,history}=m.lobbyChanges(v,n);
      head(s.title,'Room age  '+n+' s');
      ['Map','Host','Ready'].forEach((a,j)=>word(a,242+j*176,86,17,ink,650,'center'));
      ['Service','Your screen'].forEach((label,i)=>{
        const y=102+i*60;
        word(label,31,y+32,17,ink,650);
        ['map','host','ready'].forEach((key,j)=>{
          const color=!i?ink:host[key]===cache[key]?teal:rust;
          tile(k,164+j*176,y,156,(i?cache:host)[key],color,paper,46,19);
        });
      });
      word('Each second · red shows stale data, ✓ marks a complete read',31,266,16,ink,650);
      for(let i=0;i<19;i++){
        const x=31+35*i,h=history[i];
        tile(k,x,289,31,h?.refresh?'✓':'',!h?gray:h.same?teal:rust,paper,43,19);
        if(i%3===0)word(i+' s',x+15,361,15,ink,600,'center');
      }
      const stale=Object.keys(host).filter(a=>host[a]!==cache[a]);
      foot(stale.length?'Stale  '+stale.join(', '):'Room records agree','Reads  '+reads+'  ·  Events  '+updates);
      return (stale.length?'Stale fields  '+stale.join(', '):'Room records agree')+'. '+g.netInk.count(reads,'full read')+' and '+g.netInk.count(updates,'event')+'.';
    }
  });


  m.rejoin=([mode,absence,handshake,seatTTL,roomTTL],now)=>{
    const arrival=absence+handshake;
    const playerUntil=mode===0?0:seatTTL,roomUntil=mode===2?roomTTL:Infinity;
    const oldSeat=arrival<Math.min(playerUntil,roomUntil),attempted=now>=arrival;
    const returned=attempted&&oldSeat,room=returned||now<roomUntil;
    const seat=returned||(room&&now<playerUntil);
    const status=returned?'Resumed':!room?'Room gone':!seat?'Place released':now<absence?'Away':'Reconnecting';
    return {arrival,playerUntil,roomUntil,returned,attempted,room,seat,status};
  };
  g.networkLesson({
    group:'Reconnecting',start:'rejoin-slot',question:'Why does a short disconnect sometimes cost me my place?',
    selector:'Departure',choices:['Leave permanently','Disconnect with peers','Last player disconnects'],
    controls:['Offline for/1 16/ s','Rejoin handshake/1 5/ s','Hold the seat/1 20/ s','Keep empty room/1 20/ s'],
    defaults:[6,2,12,7],last:22,step:.29,inspect:([,away,handshake])=>away+handshake,model:m.rejoin,
    inactive:([mode])=>({...(!mode?{3:'A permanent departure surrenders the place immediately.'}:{}),...(mode!==2?{4:'The empty-room clock starts only when the last player disconnects.'}:{})}),
    links:[photon,['Photon · Player and empty-room lifetimes','https://doc.photonengine.com/server/v5/applications/loadbalancing/webhooks-faq'],join],
    heading:'The room and the player have separate lifetimes',
    evidence:'Photon distinguishes leaving permanently from becoming inactive while disconnected. A retained actor can rejoin before the seat expires if the room still exists. In this example both clocks start at disconnect for the last connected player. A handshake has to finish strictly before both limits. A successful rejoin cancels expiry. An expired seat may permit a fresh join under different rules, which this test leaves out.',
    experiment:'Set the absence to six seconds and handshake to two. With twelve seconds of seat retention, rejoin once with peers and once as the last player. Raise empty-room retention from seven to eight and then nine.',
    rows:[
      ['permanent-leave','Permanent departure','Leaving deliberately releases the place immediately, so it can be offered to someone else.','Treating a temporary interruption this way loses the player’s place even if the room remains.','The room lasts, but the seat ends the instant the player leaves.','Distinguish a deliberate exit from a connection interruption. Keep the others playing. Verify an exited player cannot resume their old seat by reconnecting.'],
      ['rejoin-slot','Reconnect grace period','Holding an inactive seat briefly lets the same player return before the server considers the spot free.','Long holds delay replacement. A client coming back online still needs time to complete the rejoin.','Compare the end of the gold handshake with the held seat.','Reserve disconnected players’ places until a server deadline. Preserve their identity and match progress. Test rejoin requests that finish before, exactly at and after expiry.'],
      ['empty-room-ttl','Empty room lifetime','Keeping an empty room briefly lets the last participant rejoin even after everyone has disconnected.','A room that expires before its player reservations still takes every seat with it. An in-memory grace period cannot survive loss of the server itself.','Increase the room lifetime past the end of the handshake. Confirm that both clocks stop on success.','Set separate player and empty-room expiry rules. Keep the player hold constant and verify rejoin behavior when the last participant returns before and after the room expires.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k;
      const r=m.rejoin(v,n),x=a=>177+a*22;
      head(s.title,'Away from second 0  ·  '+n+' s');
      const end=Math.min(r.playerUntil,r.roomUntil);
      const event=r.returned?r.arrival:Infinity;
      for(const [j,label] of ['Connection','Seat','Room'].entries()){
        const y=114+j*86,until=j===1?end:r.roomUntil;
        word(label,31,y+5,18,ink,650);
        if(!j){
          box(x(0),y-16,x(v[1])-x(0),32,gray,5);
          box(x(v[1]),y-16,x(r.arrival)-x(v[1]),32,k.gold,5);
          box(x(r.arrival),y-16,x(22)-x(r.arrival),32,r.attempted?r.returned?teal:rust:gray,5);
          word('Request finishes at '+r.arrival+' s',178,y+43,16);
        }else{
          box(x(0),y-16,x(22)-x(0),32,until<Infinity?rust:teal,5);
          if(until>0)box(x(0),y-16,x(event<until?22:Math.min(22,until))-x(0),32,teal,5);
          word(until===Infinity?'Other players keep it open':event<until?'Expiry canceled':'Retained until '+until+' s',178,y+43,16);
        }
      }
      for(const y of [114,200,286])line([[x(n),y-23],[x(n),y+23]],ink,2);
      word('Gold · handshake       Green · available       Red · lost',31,378,17,ink,600);
      foot(r.status,r.attempted?'Request finished':'Request due at '+r.arrival+' s');
      return r.status+'. '+(r.room?'Room active.':'Room expired.')+' '+(r.seat?'Original place retained.':'Original place gone.')+' Handshake ends at '+r.arrival+' seconds.';
    }
  });

  // One collected coin per confirmed tick, with no collection during handoff.
  m.handoff=([mode,leave,delay,interval],n)=>{
    const elected=leave+delay,last=Math.min(n,leave-1);
    const checkpoint=Math.floor(last/interval)*interval;
    const restored=mode===0?0:mode===1?checkpoint:last;
    const active=n<leave||n>=elected;
    const score=n<leave?n:n<elected?null:restored+n-elected;
    return {elected,last,checkpoint,active,score,lost:last-restored,replay:mode===2?last-checkpoint:0};
  };
  g.networkLesson({
    group:'Changing the host',start:'migration-snapshot',
    question:'Why do we lose the last few pickups when the host quits?',
    selector:'Handoff',choices:['Elect only','Copy checkpoint','Replay after copy'],
    controls:['Host leaves at/5 15/ s','Election takes/1 5/ s','Save every/2 7/ s'],
    defaults:[12,3,4],last:22,step:.3,inspect:([,leave,delay])=>leave+delay,model:m.handoff,
    inactive:([mode])=>!mode?{3:'Election alone does not save game state.'}:{},
    links:[['Unity · Election and data migration',unity+'session-host-migration'],
      ['Microsoft · Rebuilding from a snapshot and later events','https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing'],
      ['Glenn Fiedler · Replaying deterministic input','https://gafferongames.com/post/deterministic_lockstep/']],
    heading:'Naming a new host does not copy the world',
    evidence:'Unity distinguishes electing a host from moving synchronized game data. Each completed second earns one coin. Departure interrupts that second before collection. This example assumes immediate durable checkpoints and no earnings until a full second after election. The third option also preserves an ordered log outside the failed host and replays only the missing ticks. Neither replay nor storage is provided by an election alone.',
    experiment:'Leave at 12 seconds with a four-second save interval. At handoff the last confirmed total is 11, and the last complete checkpoint has eight. Compare restoring that save with replaying ticks nine through eleven. Then leave at second 13.',
    rows:[
      ['host-election','Host election','Selecting a successor gives the room someone who can make decisions after the previous host leaves.','The new leader can have a valid assignment and an empty game. Lost progress needs its own recovery policy.','Compare the two totals at election. The room remains but the successor starts at zero.','Separate choosing a new session host from restoring gameplay. Preserve the participant list and verify the host change produces exactly one active leader before play resumes.'],
      ['migration-snapshot','Host migration checkpoint','A saved state outside the host lets its successor restore progress up to the last completed transfer.','Pickups after the last successful checkpoint can disappear. More frequent saves use time and capacity.','Watch the green save marks. Leave just before and just after one.','Store periodic transferable checkpoints outside the host. Preserve game time and entity identities. Measure lost progress after an abrupt departure on each side of a save boundary.'],
      ['migration-replay','Checkpoint plus replay','Replaying every confirmed command after the checkpoint can restore the missing tail of an interrupted match.','The log must survive separately. Repeating events that the checkpoint already includes can duplicate rewards.','Compare the gold replay count with the distance between the save and the last confirmed tick.','Restore the last valid checkpoint and replay subsequent ordered commands exactly once. Preserve simulation inputs. Compare the recovered state with an uninterrupted reference at the same tick.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k;
      const [mode,leave,,interval]=v,r=m.handoff(v,n),handed=n>=r.elected;
      head(s.title,'Session time  '+n+' s');
      const x=i=>36+i*29;
      word('One dot per coin earned',32,88,17,ink,650);
      for(let i=1;i<=22;i++){
        const now=i<=n,was=i<leave,earning=was||i>r.elected;
        const color=now?earning?was?ink:teal:rust:gray;
        tile(k,x(i-1),106,26,earning&&now?'●':now?'–':'',color,paper,40);
        if(was&&mode&&i%interval===0){
          box(x(i-1),151,26,7,now?teal:gray,3);
        }
        if(i===leave||i===r.elected||i%4===0)word(i,x(i-1)+13,181,14,ink,600,'center');
      }
      word('Leaves at '+leave+' s   ·   elected at '+r.elected+' s'+(mode?'   ·   green marks save points':''),33,223,17,ink,650);
      const stats=[['Confirmed',r.last],['Last save',mode?r.checkpoint:'—'],['Replayed',handed?r.replay:'—'],['Current coins',r.score??'Paused']];
      stats.forEach(([label,value],i)=>{
        const x=34+i*166;
        tile(k,x,252,151,label,i===3?teal:gray,i===3?paper:ink,38);
        word(value,x+75,336,23,ink,700,'center');
      });
      const stage=n<leave?'First host':handed?'New host':'Election pending';
      word(r.active?'One coin per completed second of play.':'Collection paused while the new host takes over.',33,382,16);
      foot(stage,handed?'Lost  '+g.netInk.count(r.lost,'coin'):'Last confirmed  '+r.last);
      return stage+'. Last confirmed '+r.last+' coins. '+(r.active?'Current total '+r.score+'.':'Collection paused.')+(handed?' Lost '+r.lost+'.':'');
    }
  });

  m.claim=([mode,second,third,reset],n)=>{
    const requests=[2,second,third].map((at,i)=>({at,id:'ABC'[i]}));
    const actions=[...requests,{at:reset,id:'Reset'}].sort((a,b)=>a.at-b.at||(a.id==='Reset'?-1:b.id==='Reset'?1:0));
    let owner='Free',revision=0;
    const history=[];
    for(const action of actions){
      if(action.at>n)break;
      const isReset=action.id==='Reset',empty=owner==='Free';
      const valid=isReset||!mode||(empty&&(mode===1||revision===0));
      if(valid){owner=isReset?'Free':action.id;revision++}
      history.push({...action,valid,owner,revision});
    }
    return {owner,revision,history,requests};
  };
  g.networkLesson({
    group:'Competing claims',start:'compare-swap',
    question:'Two people grabbed the same pickup. Who should get it?',
    selector:'Server rule',choices:['Last write','Must be free','Free and same version'],
    controls:['B arrives/1 11/ ticks','C arrives/1 11/ ticks','Item respawns/4 10/ ticks'],
    defaults:[3,8,6],last:12,step:.48,label:i=>'Tick '+i,inspect:([,,at,reset])=>Math.max(at,reset),model:m.claim,
    links:[['Photon · Check and swap for room properties','https://doc.photonengine.com/realtime/v5/gameplay/custom-properties'],
      ['Photon · Property update timing','https://doc.photonengine.com/pun/current/gameplay/synchronization-and-state'],
      ['IETF · Conditional updates with a matching version','https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1']],
    heading:'The same visible value can belong to a different item',
    evidence:'All players read an initialized free pickup at version zero. Requests arrive separately, with A first in a tie followed by B and C. Respawn runs before tied claims, clears the owner and advances the version. Photon describes conditional writes using the owner field. A version precondition, analogous to If-Match, can also reject a late claim for an earlier incarnation. The server checks and updates in one operation.',
    experiment:'Step from tick two to three and compare which writes succeed. After tick six the pickup is free again. Inspect C’s original request at tick eight with and without a version check.',
    rows:[
      ['last-write','Last write wins','Replacing the stored value on every arrival gives a single final owner on one ordered server.','A delayed request can overwrite a successful earlier claim. A unique item can appear to change hands twice.','Follow A and B in the first three ticks. Both requests can succeed.','Replay simultaneous requests with unconditional writes. Keep arrival order fixed and record every reported success, including overwritten winners.'],
      ['compare-swap','Compare and swap','An atomic check that the item is still free lets only one of several simultaneous claims succeed while it stays occupied.','The same pickup slot can become free again. An old request can then pass the value check after a respawn.','B fails while A holds the pickup. Does C win after it reappears?','Claim the initialized free pickup with one atomic conditional write. Preserve competing request IDs and verify only one winner before respawn.'],
      ['versioned-claim','Versioned claim','Comparing a revision as well as availability distinguishes the current pickup from an earlier one with the same visible state.','A legitimate retry after a respawn needs a fresh read of the new version.','C requested version zero. Read the version following the reset.','Require a matching item revision and owner in one operation. Advance the revision on every change, including respawn. Reject delayed old claims and accept a fresh valid one.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line}=k;
      const {owner,revision,history,requests}=m.claim(v,n);
      head(s.title,'Server tick  '+n);
      word('Each request saw Free · revision 0',30,86,17,ink,650);
      const x=t=>110+t*26;
      requests.forEach(({id,at},j)=>{
        const y=147+70*j;
        word('Actor '+id,29,y+6,16,ink,650);
        line([[110,y],[422,y]],gray,4);
        line([[110,y],[x(Math.min(n,at)),y]],teal,4);
        k.oval(x(at),y,8,8,n>=at?teal:paper,teal,2);
        word('Tick '+at,x(at),y-17,15,ink,600,'center');
      });
      line([[x(v[3]),103],[x(v[3]),314]],rust,2);
      word('Red line · respawn at '+v[3],28,365,16,rust,650);
      word('Server decisions',576,86,17,ink,650,'center');
      history.forEach(({at,id,valid,revision},i)=>{
        tile(k,464,103+i*62,226,at+'  ·  '+id+'  ·  '+(valid?'ok':'failed')+'  ·  v'+revision,id==='Reset'?amber:valid?teal:rust,paper,48,16);
      });
      foot('Current  '+owner,'Revision  '+revision);
      return 'Current holder  '+owner+'. Version '+revision+'. '+history.map(e=>e.id+(e.valid?' accepted':' rejected')).join(', ')+'.';
    }
  });
})();
