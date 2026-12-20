// Route structure, return cost and inventory-aware graph traversal.
(() => {
  'use strict';
  const L=window.guide.port,{family,mainLength,length,round,mix,clip,at}=L;
  const edge=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
  function simplePaths(edges,start,end){
    const paths=[];
    function walk(nodes){
      const u=nodes.at(-1);
      if(u===end){paths.push(nodes);return}
      for(const [a,b] of edges){
        const v=a===u?b:b===u?a:null;
        if(v!=null&&!nodes.includes(v))walk([...nodes,v]);
      }
    }
    walk([start]);return paths;
  }
  const spans=path=>path.slice(1).map((b,i)=>edge(path[i],b));
  function quay(k,pts,edges,width){
    k.sea();
    for(const [a,b] of edges)k.bridge([pts[a],pts[b]],width);
    for(const index of new Set(edges.flat())){
      const [x,y]=pts[index];
      k.plate(x-23,y-21,46,42);
      for(const dx of [-17,17])for(const dy of [-15,15])k.oval(x+dx,y+dy,1.8,1.8,'#945732');
    }
  }
  family({
    group:'Paths between places',selector:'Route network',
    question:'Which bridges must everyone cross even if the level looks open?',start:'branch-choke',
    controls:['Wing depth/60 107/ px/Move the outer piers away from the center.','Junction offset/-42 42 2/ px/Move the middle dock sideways.','Bridge width/12 36 2/ px/Changes walkable width while the centerlines stay put.'],
    defaults:[94,0,22],refs:'types circulation red',
    heading:'Count alternatives between the same two docks',
    evidence:'The Level Design Book distinguishes hub, corridor and branching layouts. A simple path visits no dock twice. The replay enumerates those paths, picks the shortest by centerline distance and marks every bridge they all share in rust. A spoke can invite exploration yet add no simple route to the exit. Width can change crowding without changing this count.',
    experiment:'Compare the hub with the double fork. Check the rust spans, then widen every bridge. The number of required spans should stay constant.',
    rows:[
      ['corridor','Linear corridor','A single chain makes the order of discoveries predictable. Every link carries the entire route.','One blocked link cuts off the exit. Width alone cannot provide a bypass.','Count the rust bridges between the two flags.','Stage a single approach to the reveal. Preserve walking speed and the two endpoints.','Trace every legal route. Verify no optional connection skips a required reveal.'],
      ['hub-spokes','Hub and spokes','Several destinations share one recognizable return point. The side piers end there on the way back.','If the hub never changes, each errand repeats familiar ground.','The two loose ends add destinations while the central crossing stays mandatory.','Put optional activities around a recognizable hub. Preserve the main entrance and exit.','Visit each activity in a different order. Check that the player can always find the hub again.'],
      ['branch-choke','Branch and rejoin','Two routes let a player choose an approach. A shared exit gathers both routes before the next scene.','The choice can feel empty if both arms offer the same costs and discoveries.','Trace the two arms between the rust entry and exit bridges.','Split the approach into distinct routes and reunite them before the story trigger. Keep the end rooms fixed.','Walk both branches and verify the shared scene runs once from either direction.'],
      ['string-of-pearls','String of pearls','A sequence of forks gives several local choices while preserving the order of shared rooms.','Repeated symmetric forks can make each choice predictable.','Four complete paths pass through the same middle dock.','Place independent branch choices on either side of one mandatory room. Keep that room in sequence.','Cross all combinations. Check that every route reaches the shared room once.'],
      ['mesh','Interconnected routes','Cross links let players switch from one lane to another before reaching the exit.','Extra links can erase the commitment that made choosing a lane interesting.','Look at the vertical links and the number of simple paths.','Connect neighboring lanes at deliberate decision points. Preserve the outer boundaries.','Disable a lane and check both the alternate route and the time it takes to switch.']
    ],
    build([m,h,b,w]){
      const x=342+b;
      const pts=[[63,203],[187,203-.30*h],[x,203],[505,203+.30*h],[651,203],[x,203-h],[x,203+h],[189,203+h],[507,203-h]];
      const edges=[
        [[0,1],[1,2],[2,3],[3,4]],
        [[0,1],[1,2],[2,3],[3,4],[2,5],[2,6]],
        [[0,1],[1,5],[5,3],[1,6],[6,3],[3,4]],
        [[0,1],[1,2],[0,7],[7,2],[2,3],[3,4],[2,8],[8,4]],
        [[0,1],[0,7],[1,5],[7,6],[5,8],[6,3],[3,4],[8,4],[1,7],[8,3],[5,2],[2,6]]
      ][m];
      const paths=simplePaths(edges,0,4);
      const points=indices=>indices.map(i=>pts[i]);
      paths.sort((a,b)=>mainLength(points(a))-mainLength(points(b)));
      const route=points(paths[0]);
      const shared=spans(paths[0]).filter(e=>paths.every(p=>spans(p).includes(e)));
      const value=shared.length+' required bridge'+(shared.length===1?'':'s');
      const key=paths.length+' simple path'+(paths.length===1?'':'s');
      return {context:'Harbor plan',pts,edges,route,paths,shared,w,key,value,cue:'Rust spans are unavoidable',units:'Dashes · shortest walk',
        summary:key+' from start to finish, '+value+'. The courier takes a shortest path of '+Math.round(mainLength(route))+' plan pixels.',
        marks:[['Depart',0],['Midpoint',.5],['Exit',1]]};
    },
    draw(k,{pts,route,edges,shared,w},f){
      quay(k,pts,edges,w);
      for(const [a,b] of edges)if(shared.includes(edge(a,b)))k.line([pts[a],pts[b]],k.rust,8);
      k.dash(route,k.ink,3.8,7);
      k.flag(...pts[0],k.foam);k.flag(...pts[4]);k.onPath(route,f);
    }
  });
  family({
    group:'Return journeys',selector:'Return link',
    question:'Can I bring players back to the entrance without making them retrace the whole dungeon?',start:'loopback',
    controls:['Jetty length/175 345 5/ px','Channel width/90 185 5/ px','Walk speed/2 6 0.5/ m per s/Movement speed along the centerline.'],
    defaults:[290,145,4],refs:'types gates route',heading:'Measure the return leg separately',
    evidence:'A loopback can lead into familiar ground through a fresh doorway. An unlockable shortcut is a connection the player earns. Here the outbound walk is identical in each study. A dashed link lowers at the parcel. The plans use 20 pixels per meter and a fixed walk speed. The animation shows trip progress, so compare simulated seconds in the readout.',
    experiment:'Make the channel narrow and extend the jetty. Pause at Pickup. Compare total time and the percentage of return distance spent on familiar spans.',
    rows:[
      ['retracing','Retracing a route','Walking back over the same ground lets the changed objective give a familiar room a new use.','Unchanged hazards and scenery can make the return feel like work.','The return trace covers the outbound span from end to end.','Route the return through familiar space. Change a task on the way back and preserve the exit cue.','Measure repeated distance and test recognition from the opposite direction.'],
      ['loopback','Loopback exit','The far side of the loop brings the player back to the start through new space.','A visible early connection needs a reason it cannot bypass the outward journey.','Follow the west edge as the parcel heads directly home.','Give the completed objective a distinct return corridor to a familiar entrance. Keep the outbound route intact.','Compare both walk times and test that the return door cannot be used at the start.'],
      ['earned-shortcut','Unlockable shortcut','Opening a bridge from the far side reduces backtracking while keeping a familiar final approach.','If the player misses the release mechanism, the saved trip may never happen.','After pickup the dashed bridge leads to the lower junction.','Release a return bridge from the objective side. Preserve the first visit and its travel time.','Attempt the shortcut before pickup, after pickup and after reloading the completed objective.'],
      ['one-way-drop','One-way drop','A directed exit lets the player recognize the arrival pier without climbing back to the objective.','An irreversible drop can strand an unfinished task on the upper side.','The arrow shows where the courier can descend but cannot return.','Connect the completed upper area to the departure dock with a one-way drop. Keep the main approach unchanged.','Try climbing back with every available ability. Check outstanding tasks before committing.']
    ],
    build([m,l,h,speed]){
      const y=202+h/2;
      const p=[[81,y],[241,y],[241+l,y],[241+l,y-h],[241,y-h],[81,y-h]];
      const a=[0,1,2,3,4],b=[[4,3,2,1,0],[4,5,0],[4,1,0],[4,0]][m],path=[...a,...b.slice(1)].map(i=>p[i]);
      const go=mainLength(a.map(i=>p[i])),back=mainLength(b.map(i=>p[i])),total=go+back;
      const pickup=go/total,repeated=m===0?1:m===2?160/back:0;
      const key='Return · '+round(back/20)+' m';
      const value=L.percent(repeated)+' retraced';
      const units=round(total/20/speed)+' s round trip';
      return {context:'Out and back',seconds:total/20/speed,path,p,a,b,pickup,go,back,repeated,key,value,cue:'Gold parcel · mint start',units,
        summary:key+', '+value+' on foot. '+units+' at '+speed+' m per second.',
        marks:[['Start',0],['Pickup',pickup],['Home',1]],focus:pickup+.11};
    },
    draw(k,{p,path,a,b,pickup,seconds},f,[m]){
      const outbound=a.slice(1).map((v,i)=>[a[i],v]),ret=b.slice(1).map((v,i)=>[b[i],v]);
      const open=f>=pickup-.002;
      quay(k,p,[...outbound,...(open||m===3?ret:[])],22);
      const out=a.map(i=>p[i]),home=b.map(i=>p[i]);
      if(m&&!open)k.dash(home,'#ffec92',3);
      k.line(out,k.teal,4);
      if(open||m===3)k.dash(home,k.rust,5,7);
      k.arrow(p[1],p[2],k.teal);k.arrow(p[3],p[4],k.teal);
      if(open||m===3)k.arrow(p[b[0]],p[b[1]],k.rust);
      k.flag(...p[0],k.foam);
      if(!open)k.jewel(...p[4]);
      k.onPath(path,f);
      const [x,y]=at(path,f);
      if(open)k.jewel(x,y-20,k.yellow,7);
      k.badge(370,203,(open?'Returning':'Find the parcel')+' · '+(seconds*f).toFixed(1)+' s');
    }
  });

  // Search states include spent keys and opened doors. The two lock bits
  // correspond to the same two gates in either direction of traversal.
  function solve(nodes,m,speed){
    const edges=[[0,1],[1,2,1],[2,3,2],[3,4],[1,5],[2,6]];
    const start={i:0,time:0,keys:0,opened:0},q=[{...start,log:[start]}],seen=new Set();
    let far=start;
    while(q.length){
      q.sort((a,b)=>a.time-b.time);
      const state=q.shift(),{i,keys,opened,time,log}=state;
      const name=[i,keys,opened].join('-');
      if(seen.has(name))continue;
      seen.add(name);
      if(i===4)return {...state,won:true,edges};
      if(i<=4&&(i>far.i||i===far.i&&keys>far.keys))far=state;
      for(const [a,b,bit] of edges){
        if(i!==a&&i!==b)continue;
        const j=i===a?b:a;
        let wait=0;
        if(bit&&!(opened&bit)){
          const n=(bits)=>(bits&1)+((bits&2)>>1);
          if(m===0&&!keys)continue;
          if(m===1&&n(keys)<=n(opened))continue;
          if(m===2&&!(keys&bit))wait=2.3;
          if(m===3&&!(keys&2))continue;
        }
        const move=length(nodes[i],nodes[j])/20/speed;
        const event={i:j,keys:keys|(j===5?1:j===6?2:0),opened:opened|bit,time:time+wait+move,wait};
        q.push({...event,log:[...log,event]});
      }
    }
    return {...far,won:false,edges};
  }
  family({
    group:'Locks and progression',selector:'Gate behavior',
    question:'Can a key end up behind its own locked door?',start:'key-deadlock',
    controls:['First spur/48 105/ px','Second spur/48 105/ px','Travel speed/2 6 0.5/ m per s/Door bypasses take a fixed time in the soft gate example.'],
    defaults:[75,102,4],refs:'gates locks red',
    heading:'A visited room can still have a new state',
    evidence:'Smith, Padget and Vidler distinguish consumable and reusable keys in their dungeon constraints. Here a travel-time search tracks the room, keys collected and doors opened. A key cannot be picked up twice. Unlocking is permanent. A soft gate also admits a fixed 2.3 second bypass. A failed search traces one reachable dead end.',
    experiment:'Set speed to four. Compare both key rules. Try the soft gates and vary the depths of the two branches. The runner changes course when a round trip takes longer than the bypass.',
    rows:[
      ['reusable-key','Reusable key','The first key authorizes both crossings, so the second spur can remain optional.','The same key can empty a later challenge of its purpose.','Count how many key icons disappear before the exit.','Authorize both gates with one persistent key. Keep the second detour optional.','Reach both gates with one key, cross again in reverse and verify that starting without it still blocks progress.'],
      ['consumable-key','Consumable keys','Spending a key at each new gate makes the second pickup necessary. Open gates remain open.','Optional locked rooms can drain the reserve needed for a required exit.','Follow the second detour after the first key is spent.','Spend one key per new lock while preserving opened doors. Keep both pickups obtainable.','Try each spending order. Check that revisiting a collected key never duplicates it and no mandatory route can be stranded.'],
      ['soft-gate','Soft gate','A fixed delay competes with the time needed to fetch the matching key. Fast travelers can favor a different route.','A small penalty that always beats the detour makes the key irrelevant.','Look for the bypass pause when the branch grows too long.','Allow a slower bypass at each locked door. Keep existing keys useful for a fast approach.','Measure bypass and fetch times at slow and fast movement speeds. Check for a reason to consider each option.'],
      ['key-deadlock','Key behind its own lock','The first gate requires the blue key. That key is reachable only after the gate opens. Searching inventory states exposes the circular requirement.','An unmodeled teleport or trade could provide another solution. Check every source of the required item.','The gold key is reachable but does not open the blue lock.','Find closed dependency cycles in the level. Preserve the final lock and place a valid key before the first gate.','Run a reachability check from a fresh save. Confirm at least one route acquires the required item before spending it.']
    ],
    build([m,h,b,speed]){
      const nodes=[[55,195],[177,195],[368,195],[539,195],[657,195],[177,195-h],[368,195+b]];
      const result=solve(nodes,m,speed);
      const key=result.won?'Earliest exit · '+round(result.time)+' s':'Exit unreachable';
      const delays=result.log.filter(e=>e.wait).length;
      const value=result.won?delays+(delays===1?' bypass delay':' bypass delays'):'Blue key beyond first gate';
      return {...result,nodes,speed,key,value,bad:!result.won,context:'Inventory search',
        summary:key+'. '+value+'. The search checks room, collected keys and open locks.',
        marks:[['Depart',0],['First stop',result.log[1].time/result.time],['Last stop',1]],
        cue:'Diamonds · one pickup each',units:'20 px per meter'};
    },
    draw(k,M,f,[m]){
      const {nodes,edges,time,log}=M;
      const t=time*f,progress=log.filter(e=>e.time<=t+1e-6);
      const at=progress.at(-1),next=log[progress.length];
      quay(k,nodes,edges,23);
      k.flag(...nodes[4]);
      for(const [i,j,bit] of edges)if(bit){
        const x=mix(nodes[i][0],nodes[j][0],.5);
        const col=m===3||m===2&&bit===2?'#236695':k.rust;
        const unlocked=(at.opened&bit)||(next&&(next.opened&bit)&&t>=at.time+next.wait);
        k.box(x-8,161,16,unlocked?19:68,col,4,k.ink,1.3);
        k.oval(x,169,4,4,unlocked?k.foam:'white');
        k.box(x-8,210,16,19,col,4,k.ink,1.3);
        if(m===2)k.badge(x,254,'2.3 s');
      }
      if(!(at.keys&1))k.jewel(...nodes[5]);
      if(!(at.keys&2))k.jewel(...nodes[6],m===3||m===2?'#398ed7':k.yellow);
      const path=log.map(e=>nodes[e.i]);
      k.dash(path,k.ink,3.8,7);
      const [x,y]=nodes[at.i],b=next?nodes[next.i]:[x,y];
      const wait=next&&t<at.time+next.wait;
      const p=next?clip((t-at.time-next.wait)/(next.time-at.time-next.wait)):0;
      k.runner(mix(x,b[0],p),mix(y,b[1],p),Math.atan2(b[1]-y,b[0]-x));
      // Elapsed time marks along a 1 s grid even when the best path is short.
      k.badge(586,105,(wait?'Bypass · ':'Walk · ')+t.toFixed(1)+' s');
      if(!M.won)k.badge(568,292,'Blocked','#943e27');
    }
  });

  family({
    group:'Puzzle dependencies',selector:'Puzzle order',
    question:'Can two people work on different parts of this puzzle at once?',start:'parallel-tasks',
    controls:['Crane task/2 15/ s','Pump task/3 19/ s'],
    defaults:[6,11],refs:'puzzles locks harris',
    heading:'Separate puzzle order from room order',
    evidence:'Escape room analysis describes the benefit and limits of dividing work. The drawing represents dependencies, not distances. Two players start available tasks immediately. Releasing the exit takes three more seconds. The optional design stops work on the slower task when either solution qualifies. A circular requirement leaves neither station available.',
    experiment:'Set both tasks to six seconds. Compare the sequential and parallel finishes. Increase just one duration and watch which finish time moves.',
    rows:[
      ['serial-puzzles','Serial puzzle chain','Completing the crane unlocks the pump. Each solved clue enables exactly the next action.','One difficult clue can stall the entire party.','Watch the pump bar wait for the crane bar to fill.','Organize the puzzle as a deliberate sequence. Keep both tasks and their individual durations.','Attempt the second action early, then retry after the first clue. Confirm the transition is discoverable.'],
      ['parallel-tasks','Parallel prerequisites','Both players can work at once, but the exit still needs both results. The slower task controls the opening time.','Separate jobs can leave a faster partner idle or unaware of the other result.','Both bars advance together until the shorter job finishes.','Split the required work into independent tasks and merge results at the final door. Preserve total puzzle content.','Time each role and swap players. Check that either finishing order unlocks the door once.'],
      ['alternate-solution','Alternative solution','Either job can release the final latch. A second solution gives a stuck player another way to progress.','If the easiest solution is always obvious, the longer route can go unseen.','Increase the crane time beyond the pump time to change the first solution.','Accept either independently valid puzzle outcome. Keep one shared exit.','Complete each route in isolation and both on the same tick. Verify one completion event and a consistent exit state.'],
      ['dependency-cycle','Circular prerequisites','Each puzzle waits for the other. Tracing which tasks can start exposes a deadlock before anyone enters the room.','A cycle is harmless if one input is already available or a reset breaks it.','Follow both curved arrows. Neither bar can begin.','Validate the starting inputs of the puzzle chain. Keep the intended final dependency and break a circular prerequisite.','Test with an empty inventory and with every allowed starting item. Verify that a full sequence can start and finish.']
    ],
    build([m,a,b]){
      const pre=m===0?a+b:m===1?Math.max(a,b):m===2?Math.min(a,b):Infinity;
      const finish=pre+3,duration=m===3?Math.max(a,b)+3:finish;
      const spans=[[0,a],[m===0?a:0,b],[pre,3]];
      const key=m===3?'No legal first action':'Exit opens at '+finish+' s';
      const value=['Crane then pump','Both results required','First result accepted','Each waits for the other'][m];
      return {context:'Two available players',pre,duration,finish,spans,key,value,bad:m===3,
        summary:key+'. '+value+'. Crane takes '+a+' seconds. Pump takes '+b+' seconds. The last latch takes three.',
        cue:'Arrows show prerequisites',units:'Bar length · task time',
        marks:[['Start',0],['Halfway',.5],['End',1]]};
    },
    draw(k,{spans,duration,pre},f,[m]){
      k.sea();
      const p=[[238,132],[238,273],[546,205]];
      const t=f*duration;
      const wire=(points,col=k.foam)=>{
        k.line(points,col,3);k.arrow(points.at(-2),points.at(-1),col,7,.95);
      };
      if(m===0){wire([[238,161],[238,241]]);wire([[342,273],[424,273],[455,219]])}
      if(m===1||m===2){wire([[342,132],[402,132],[449,193]]);wire([[342,273],[402,273],[449,217]])}
      if(m===3){
        wire([[148,135],[72,135],[72,273],[145,273]],k.fire);
        wire([[323,273],[397,273],[397,132],[335,132]],k.fire);
        wire([[338,258],[448,217]],'#799caa');
      }
      p.forEach(([x,y],i)=>{
        const [start,len]=spans[i];
        const time=i===2?t:Math.min(t,pre);
        const n=m===3?0:clip((time-start)/len);
        const width=166*len/19;
        k.plate(x-95,y-34,190,68,'#f8eaca');
        k.word(['Crane','Pump','Exit latch'][i],x-82,y-7,18,k.ink,710);
        k.word(len+' s',x+81,y-7,16,k.ink,600,'right');
        k.box(x-82,y+6,width,16,'#c7c5ad',3);
        if(n>0)k.box(x-82,y+6,n*width,16,n>=1?k.teal:'#d6703b',3);
        if(n>=1)k.jewel(x+82,y+14,k.yellow,7);
      });
      k.badge(543,96,t.toFixed(1)+' s');
      k.badge(545,288,['Then','Both','Either','Stalled'][m]);
    }
  });

  family({
    group:'Cooperative spaces',selector:'Team interaction',
    question:'Why does one co-op player spend most of this room waiting?',
    controls:['Amber detour/35 100 5/ px/Move the first plate further from the shared start.','Mint pace/36 130 2/ px per s/Amber always travels at 64 pixels per second.'],
    defaults:[80,76],refs:'harris puzzles gates',
    heading:'The same walk can create different dependencies',
    evidence:'Harris, Hancock and Scott discuss asymmetries between players. Glassport isolates the schedule. Both players run a fixed centerline from a shared start through two separate switches. In the relay, mint must wait at the start. In the timed version the two first touches must occur within one second. Waiting here is mechanical time lost at a gate.',
    experiment:'Match the two switch times as closely as possible in the synchronized room. Use the same settings for the relay. Compare how much of the second player’s wait happens before moving.',
    rows:[
      ['independent-lanes','Independent lanes','Separate switches open separate onward paths. A fast partner can keep moving while the other completes a longer task.','If neither action changes the other route, playing together may feel incidental.','The first courier can continue past a plate while the other is still approaching.','Give each partner an independently traversable path. Preserve the shared goal.','Time each route alone, then together. Check that progress on one side never waits for the other.'],
      ['paired-plates','Paired pressure plates','A common latch requires both arrivals. The earlier partner waits at the plate for the slower partner.','A large difference in travel time leaves a player idle unless the waiting spot has something to do.','Compare arrival times and watch the earlier courier pause.','Open the onward paths when both partners occupy their plates. Preserve both approach lengths.','Test each player arriving first, stepping off early and returning. Verify both releases are synchronized.'],
      ['relay-switch','Relay switch','One route enables the other. The second player begins only after the first reaches a switch.','A long initial journey can exclude the waiting player from the opening action.','Mint stays by the start until amber reaches the first plate.','Create a visible relay from one path to the next. Keep both travel distances fixed.','Test the second entrance before and after the first switch. Measure the idle interval for the waiting role.'],
      ['timed-latch','Simultaneous activation window','Both touches must occur within a one-second window. A small route-length change can turn a silent failure into a synchronized opening.','A narrow window can punish players who need more time. Provide clear feedback and a more generous setting.','Tune mint speed until the two plate times differ by at most one second.','Connect two cues to a timed latch. Preserve the existing route geometry and offer an adjustable timing window.','Test either player first, an exact boundary tie and a late touch. Verify failure explains how to retry.']
    ],
    build([m,h,b]){
      const routes=[[[72,201],[165,201-h],[375,201-h],[548,201-h],[645,201]],
        [[72,201],[189,291],[375,291],[536,291],[645,201]]];
      const speed=[64,b],approach=routes.map(r=>mainLength(r.slice(0,3)));
      const contact=approach.map((d,i)=>d/speed[i]);
      const start=[0,m===2?contact[0]:0];
      contact[1]+=start[1];
      const gap=Math.abs(contact[0]-contact[1]),bad=m===3&&gap>1;
      const wait=contact.map(t=>m===1||m===3?Math.max(...contact)-t:0);
      const duration=bad?Math.max(...contact)+1.5:Math.max(...routes.map((r,i)=>mainLength(r)/speed[i]+start[i]+wait[i]));
      const key='Touch · '+round(contact[0])+' s and '+round(contact[1])+' s';
      const value=bad?'Window missed':round(wait[0]+wait[1]+start[1])+' s forced wait';
      return {context:'Two couriers',contact,start,wait,duration,routes,approach,bad,gap,speed,key,value,
        summary:key+'. '+value+'. The two couriers travel at '+speed.join(' and ')+' pixels per second.',
        marks:[['Depart',0],['First touch',Math.min(...contact)/duration],['Second touch',Math.max(...contact)/duration]],
        focus:(contact[0]+contact[1])/(duration*2),cue:'Amber above · mint below',units:'Same start and finish'};
    },
    draw(k,{routes,contact,start,speed,duration,bad,wait,approach},f,[m]){
      const t=duration*f;
      k.sea();
      for(const path of routes)k.bridge(path,28);
      k.flag(...routes[0].at(-1));
      routes.forEach((path,i)=>{
        const travel=clip(t-start[i],0,duration);
        const pause=bad?Math.max(t-contact[i],0):clip(t-contact[i],0,wait[i]);
        const p=clip((travel-pause)*speed[i]/mainLength(path));
        const [x,y]=path[2],col=i?k.foam:k.fire;
        const open=!bad&&t>=contact[i]+wait[i];
        k.dash(path,k.ink,2.4);
        k.oval(x,y,16,16,t>=contact[i]?col:k.ink,k.ink,2);
        if(!open)k.box(x+42,y-22,9,44,k.rust,3);
        if(i&&t<start[1])k.box(99,204,8,35,k.rust,3);
        k.onPath(path,p,col);
      });
      k.badge(376,210,t.toFixed(1)+' s');
    }
  });
  Object.assign(L,{simplePaths,solve,quay});
})();
