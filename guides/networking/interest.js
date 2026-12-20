// Which object updates belong in each connection? All coordinates and
// byte sizes here are deliberately synthetic, with one update per object.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const fusion=['Photon Fusion · Object, player and nested interest','https://doc.photonengine.com/fusion/v2/manual/advanced/interest-management'];
  const relevancy=['Epic Games · Actor relevancy and ownership','https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-relevancy-in-unreal-engine'];
  const graph=['Epic Games · Replication graph nodes','https://dev.epicgames.com/documentation/en-us/unreal-engine/replication-graph-in-unreal-engine'];
  const tick=i=>'Tick '+i;

  m.cells=([mode,range,size,track],n)=>{
    const x=48+10*n,y=track;
    const actors=Array.from({length:84},(_,id)=>({
      x:13+32*(id%12)+(id*7%12),
      y:13+37*Math.floor(id/12)+(id*11%18)
    }));
    const cells=new Map();
    const cell=a=>Math.floor(a/size);
    for(const a of actors){
      const key=cell(a.x)+','+cell(a.y);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(a);
      a.near=(a.x-x)**2+(a.y-y)**2<=range**2;
    }
    const l=mode?cell(x-range):cell(x)-1,r=mode?cell(x+range):cell(x)+1;
    const t=mode?cell(y-range):cell(y)-1,b=mode?cell(y+range):cell(y)+1;
    let tested=0;
    for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
      for(const a of cells.get(i+','+j)||[]){
        tested++;
        a.sent=!mode||a.near;
      }
    }
    return {actors,x,y,l,t,r,b,tested,lookups:(r-l+1)*(b-t+1),
      sent:actors.filter(a=>a.sent).length,
      extra:actors.filter(a=>a.sent&&!a.near).length,
      missed:actors.filter(a=>!a.sent&&a.near).length};
  };
  g.networkLesson({
    group:'Finding nearby objects',question:'Can a grid find nearby objects without testing every player against the entire map?',
    selector:'Grid query',choices:['Nine cells','Exact circle'],
    controls:['Reference radius/30 110 5/ m/The circle marks the objects this observer should receive.','Cell width/20 95 5/ m','Route height/35 225 5/ m'],
    defaults:[80,45,115],last:30,step:.22,label:tick,inspect:14,model:m.cells,
    links:[['Mirror · Spatial hashing interest management','https://mirror-networking.gitbook.io/docs/manual/interest-management/spatial-hashing'],graph],
    heading:'A grid narrows the search before the final relevance decision',
    evidence:'Each of 84 actors belongs to one square bucket. The observer moves across the same route. One query takes the current cell and its eight neighbors. Compare that approximation against the circle. The second query visits all cells touched by the bounding square, then checks the circle exactly. Counts show bucket lookups, candidates and sent objects. The cost of maintaining the index and drawing the reference circle is excluded. These counts do not measure runtime.',
    experiment:'At a radius of 80, change cell width from 20 to 95. Track missed and extra sends. Switch to Exact circle and compare the number of bucket lookups with the number of candidate actors at both settings.',
    rows:[
      ['spatial-hash','Spatial hash neighborhood','A lookup in nearby grid cells reuses a spatial index and gives a short, predictable list of buckets to visit.','The square neighborhood can include objects outside a desired radius and miss others inside it. Crossing a cell edge changes the set abruptly.','Compare the shaded cells with the circle as the observer moves. Red rings are missed actors.','Index replicated actors by grid cell. Keep a brute-force radius query as a reference. Test boundary crossings and compare candidate count, missed objects and extra sends.'],
      ['indexed-interest','Indexed radius query','The square covering a circle gives a conservative set of cells. Testing only their candidates by distance recovers the exact circle.','Very fine grids require many lookups. A crowded cell can still require a long scan, and moving objects must update the index.','Vary cell width at one tick. The highlighted actor set stays fixed while the shaded area and lookup count change.','Use a grid to narrow candidates before an exact distance test. Preserve the reference radius and verify identical sets across cell boundaries and sparse and crowded scenes. Measure index maintenance separately.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line,oval,c}=k,r=m.cells(v,n);
      head(s.title,'Tick  '+n);
      c.save();c.translate(27,92);
      box(0,0,395,267,'#e1e9e7',9);c.clip();
      box(r.l*v[2],r.t*v[2],(r.r-r.l+1)*v[2],(r.b-r.t+1)*v[2],'#bdd8d1');
      for(let x=0;x<=395;x+=v[2])line([[x,0],[x,267]],paper,1);
      for(let y=0;y<=267;y+=v[2])line([[0,y],[395,y]],paper,1);
      oval(r.x,r.y,v[1],v[1],null,ink,2.4);
      for(const a of r.actors){
        const color=a.sent?a.near?teal:amber:a.near?rust:'#95a7a5';
        oval(a.x,a.y,6,6,a.sent||!a.near?color:paper,color,a.sent||!a.near?0:3);
      }
      oval(r.x,r.y,9,9,ink,paper,2);
      c.restore();
      const names=['Cell lookups','Candidates','Sent inside','Extra sends','Missed'];
      [r.lookups,r.tested,r.sent-r.extra,r.extra,r.missed].forEach((value,i)=>{
        const color=[ink,ink,teal,amber,rust][i],y=118+50*i;
        word(names[i],454,y,17,color,650);word(value,680,y,20,color,700,'right');
      });
      word('Shaded cells are queried. The black dot is the observer.',26,387,16,ink,600);
      foot('Sent  '+r.sent+' of 84',v[0]?r.tested+' distance tests':'No distance test to send');
      return r.lookups+' cells visited. '+r.tested+' candidates. '+r.sent+' sent, '+r.extra+' extra and '+r.missed+' missed.';
    }
  });

  m.audience=([mode,players,owner,allies],n)=>{
    const recipients=Array.from({length:players},(_,i)=>{
      const id=i+1,friend=(id-owner+players)%players<=allies;
      const chosen=!mode||mode===1&&id===owner||mode===2&&friend;
      return {id,friend,chosen,updates:chosen?n:0};
    });
    const copies=recipients.filter(a=>a.chosen).length;
    return {recipients,copies,total:n*copies};
  };
  g.networkLesson({
    group:'Choosing recipients',start:'explicit-interest',question:'Who needs to receive a squad marker if everyone can see the same map?',
    selector:'Recipients',choices:['All players','Only the owner','Listed players'],
    controls:['Connected players/6 12','Marker owner/1 6','Squadmates/1 4//The next player numbers form the squad, wrapping to one.'],
    defaults:[10,4,2],last:8,step:.62,label:i=>'Update '+i,inspect:5,model:m.audience,
    links:[fusion,relevancy],
    heading:'Receiving replicated state and being able to change it are separate choices',
    evidence:'The same marker changes once per step. For illustration, the squad includes the owner and the next IDs around the circle. All players are connected and in the same game. Lines connect the server to recipients. Copy counts are logical object deliveries, excluding transport overhead, compression and retries. Selecting who receives this object does not assign control of it.',
    experiment:'Move the owner to player six and reduce connected players to six. Compare who receives each update as the squad wraps around. Choose All players and increase the population. Compare the total copies.',
    rows:[
      ['global-interest','Global replication interest','Giving every connection updates keeps shared objectives visible even when the object is far away.','Unrelated players also get every change. Frequent updates can become expensive as the audience grows.','Everyone has a line from the center. Add two players and check how many copies each change now needs.','Replicate the global objective to every participant. Preserve ownership rules and compare logical deliveries and actual network bytes at two player counts.'],
      ['owner-interest','Owner-only replication','A state value needed only by the owning player can travel to that connection alone.','Other players cannot build a shared view from an owner-only value. Ownership changes require a fresh recipient decision.','Move the owner while keeping the player count fixed. Only one connection receives the trace.','Limit the personal indicator to the owning connection. Keep its authoritative state unchanged. Transfer ownership and verify the resulting recipients for later updates.'],
      ['explicit-interest','Explicit recipient list','A chosen list can include exactly the members who need a team signal, independent of their location.','Membership must stay current after joins, departures and team changes. A previously received value may remain on screen unless retired.','Compare the teal connections with the owner and squad rings, then change the squad size.','Build an explicit recipient set for each squad marker. Preserve control of the marker. Verify additions, removals and changes to squad membership, including stale local markers.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,r=m.audience(v,n);
      head(s.title,'Update  '+n);
      const points=r.recipients.map((a,i)=>[207+142*Math.sin(2*Math.PI*i/v[1]),230-142*Math.cos(2*Math.PI*i/v[1])]);
      points.forEach((p,i)=>{if(r.recipients[i].chosen)line([[207,230],p],teal,3)});
      oval(207,230,41,41,ink);
      word('Server',207,236,16,paper,650,'center');
      points.forEach((p,i)=>{
        const a=r.recipients[i];
        oval(...p,20,20,a.chosen?teal:gray,a.id===v[2]?ink:a.friend?amber:paper,a.friend?4:1);
        word(a.id,p[0],p[1]+6,17,a.chosen?paper:ink,700,'center');
      });
      word('Owner  ·  '+v[2],411,121,19,ink,700);
      word('Allies  ·  '+r.recipients.filter(a=>a.friend&&a.id!==v[2]).map(a=>a.id).join(', '),411,161,18,amber,650);
      word('Receiving this marker',411,230,17,teal,650);
      word(r.copies+' of '+v[1],411,275,32,teal,700);
      word('One line per recipient',411,339,16,ink,600);
      foot('Copies so far  '+r.total,'Changes  '+n);
      return 'Owner '+v[2]+'. Recipients '+r.recipients.filter(a=>a.chosen).map(a=>a.id).join(', ')+'. '+r.total+' copies so far.';
    }
  });

  m.views=([mode,bodyRadius,cameraRadius,position],n)=>{
    const camera=90+14*n;
    const actors=Array.from({length:24},(_,i)=>{
      const x=12+24*i;
      const body=Math.abs(x-position)<=bodyRadius,feed=Math.abs(x-camera)<=cameraRadius;
      return {x,body,feed,sent:feed||!!mode&&body};
    });
    const overlap=actors.filter(a=>a.body&&a.feed).length;
    return {actors,camera,overlap,sent:actors.filter(a=>a.sent).length,blind:actors.filter(a=>a.body&&!a.sent).length};
  };
  g.networkLesson({
    group:'Remote cameras',start:'multiple-views',question:'Why does the area around my character stop updating when I operate a drone?',
    selector:'Active regions',choices:['Camera replaces body','Both at once'],
    controls:['Body radius/30 140 5/ m','Drone radius/30 140 5/ m','Body location/100 465 5/ m'],
    defaults:[95,75,215],last:28,step:.24,label:tick,inspect:19,model:m.views,
    links:[fusion,graph],
    heading:'One player can look at more than one place',
    evidence:'In this one-dimensional strip, a stationary character controls a moving camera. Each of the 24 objects needs one update if selected. The upper two rows show nearby objects at both locations. The lower row shows the updates selected for this connection. The shared-mode example in Photon Fusion replaces the previous area when adding one. Its server modes can combine several regions. Other engines may offer different mechanisms.',
    experiment:'Set the body at 215 and inspect tick nine, when the drone passes it. Compare overlap and sends. Then move to tick 28 and compare how many objects near the body are missing.',
    rows:[
      ['replace-view','Single active interest region','Switching an observer to the active camera keeps traffic focused on the place that is currently visible.','While the drone is distant, changes near the character can go unseen. Returning control may require a fresh state transfer.','Check the body row for objects missing from the sent row as the camera moves away.','Track a single active observation region as the player takes over a remote camera. Preserve camera motion. Verify changes near the abandoned body and the refresh on return.'],
      ['multiple-views','Multiple interest regions','Combining the two regions keeps nearby state current at the character and the drone. Overlapping objects need only one copy.','Disjoint views can expand a connection’s update budget. A mode supporting just one region needs another way to keep important objects current.','At overlap, count the shared objects once. Separate the regions and check the increased total.','Combine the character and remote camera interest sets per player where supported. Preserve both radii. Verify identical objects are sent once and measure additional deliveries when the views separate.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,oval,line}=k,r=m.views(v,n);
      head(s.title,'Tick  '+n);
      const x=a=>57+1.05*a;
      ['Character','Drone','Sent to connection'].forEach((label,j)=>{
        const y=131+j*99,center=j===0?v[3]:r.camera,color=[ink,amber,teal][j];
        const shown=r.actors.filter(a=>j===2?a.sent:j?a.feed:a.body).length;
        word(label,31,y-32,17,color,700);
        word(shown+' of 24',682,y-32,17,color,650,'right');
        line([[x(0),y],[x(576),y]],gray,3);
        if(j<2){
          const l=Math.max(0,center-v[1+j]),h=Math.min(576,center+v[1+j]);
          box(x(l),y-17,x(h)-x(l),34,j?'#f0dfc7':'#d6dfdb',5,color,1.5);
          line([[x(center),y+17],[x(center),y+30]],color,3);
        }
        r.actors.forEach(a=>{
          const active=j===2?a.sent:j?a.feed:a.body;
          const missing=j===2&&!active&&a.body;
          oval(x(a.x),y,8,8,active?color:missing?paper:'#b7c5c3',missing?rust:paper,missing?3:1.5);
        });
      });
      word('Red rings show objects missing near the character.',31,384,16,ink,600);
      foot('Overlap  '+r.overlap,'Missing at body  '+r.blind);
      return 'Drone position '+r.camera+' meters. '+r.overlap+' shared objects. '+r.sent+' sent and '+r.blind+' missing near the character.';
    }
  });

  m.attached=([mode,range,offset,detail],n)=>{
    const observer=300,carrier=88+12*n,child=carrier+offset;
    const dist=Math.abs(observer-carrier),root=dist<=range;
    const sent=mode===0?Math.abs(observer-child)<=range:mode===1?root:root&&dist<=detail;
    const count=(root?1:0)+(sent?1:0);
    return {observer,carrier,child,root,sent,count};
  };
  g.networkLesson({
    group:'Attached network objects',start:'inherited-interest',question:'How can I see a character but lose the pack that travels with them?',
    selector:'Attachment',choices:['Separate object','Follow carrier','Close detail'],
    controls:['Base radius/60 170 5/ m','Attached offset/-70 70 5/ m','Detail radius/20 95 5/ m'],
    defaults:[125,60,55],last:36,step:.22,label:tick,inspect:26,model:m.attached,
    inactive:([mode])=>mode===2?{}:{3:'Only the close detail policy uses a second radius.'},
    links:[relevancy,fusion,graph],
    heading:'The parent and its detail can have different update rules',
    evidence:'The dark figure carries a second network object at an exaggerated offset. One policy tests world-space positions independently. Another uses the carrier’s relevance for both. The third sends optional detail only when the carrier is relevant and close. A real nested object may store a local transform. Convert it to world space for an independent test or deliberately choose an interest proxy. A gray item has no update in this tick. Visibility, hiding stale state and lifecycle events need separate handling.',
    experiment:'At tick 26 the carrier is inside the base radius but its attachment is beyond it. Reverse the offset, then scrub through entry and exit. With Close detail, count when the extra object becomes eligible.',
    rows:[
      ['independent-interest','Independent attachment relevance','Testing each world position lets an object qualify according to its own location, even when its carrier is farther away.','The attachment can be selected without a current parent. Treating a local offset as a world position makes this worse.','Look for a sent pack paired with a missing carrier as they approach the left boundary.','Compute independent object relevance in world space. Keep the character path unchanged. Check both crossing directions and show when attachment and carrier receive different updates.'],
      ['inherited-interest','Inherited carrier relevance','Using the carrier as the interest proxy keeps the attached object and its parent on the same update list.','A small or distant detail can now cost a full update whenever the carrier qualifies. Detaching it must restore an appropriate policy.','Move the offset while paused near an edge. Both status cards still switch together.','Base attached-object relevance on its carrier. Preserve local transforms and verify paired updates at the interest boundary. Restore independent relevance when the object detaches.'],
      ['detail-interest','Distance-gated network detail','A nearby viewer can receive a detailed rig while more distant viewers receive only the base pose. Requiring the parent first keeps the detail attached.','When detail becomes eligible, a visible change or extra initial state can appear all at once. Essential gameplay state must remain available.','Notice the smaller green region. At the outer edge only the carrier receives updates.','Send optional rig detail only for close observers who also receive the root. Preserve essential pose state. Measure traffic and inspect first-frame alignment at entry and exit.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,oval,line}=k,r=m.attached(v,n);
      head(s.title,'Tick  '+n);
      const cx=r.carrier+60,px=r.child+60,ox=r.observer+60;
      word('Base range',30,95,17,ink,650);
      word(v[0]===2?'Extra detail nearby':'Observer at center',680,95,17,teal,650,'right');
      box(ox-v[1],120,2*v[1],119,'#dbe6e1',8,ink,1.5);
      if(v[0]===2){const a=Math.min(v[3],v[1]);box(ox-a,122,a*2,115,'#b3d9d2',6,teal,2)}
      line([[ox,113],[ox,247]],ink,2);
      line([[cx,200],[px,154]],amber,3);
      oval(cx,187,13,13,r.root?ink:gray,paper,2);
      box(cx-18,202,36,26,r.root?ink:gray,8,paper,2);
      box(px-13,134,26,32,r.sent?teal:gray,6,paper,2);
      for(const a of [-v[1],0,v[1]])word(a?a+' m':'0',ox+a,271,15,ink,650,'center');
      tile(k,38,309,300,'Carrier  ·  '+(r.root?'Sent':'No update'),r.root?ink:gray,r.root?paper:ink,52,18);
      tile(k,378,309,300,'Detail  ·  '+(r.sent?'Sent':'No update'),r.sent?teal:gray,r.sent?paper:ink,52,18);
      foot('Offset  '+v[2]+' m','Updates  '+r.count+' / 2');
      return 'Carrier '+(r.root?'sent':'omitted')+'. Detail '+(r.sent?'sent':'omitted')+'. Offset '+v[2]+' meters.';
    }
  });
})();
