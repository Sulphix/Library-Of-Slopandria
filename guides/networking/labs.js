// All clocks are local. Pure models are shared with the regression tests.
(() => {
  const g=window.guide,models=g.models={};
  for(const s of g.items)s.variants=g.items.filter(r=>r.group===s.group).map(r=>r.id);
  g.items.find(s=>s.id==='input-delay').aliases='stall wait late turn blocking';
  g.items.find(s=>s.id==='reconciliation').aliases='ACK acknowledgment correction rebase input replay player rubber bands rubberbanding snaps back';
  g.items.find(s=>s.id==='snapshots').aliases='packet loss jitter packet drops';
  g.items.find(s=>s.id==='lag-compensation').aliases='server rewind hitscan hit validation';
  const delivery=['Gaffer on Games · Reliable ordered messages','https://gafferongames.com/post/reliable_ordered_messages/'];
  const lockstep=['Gaffer on Games · Deterministic lockstep','https://gafferongames.com/post/deterministic_lockstep/'];
  const ggpo=['GGPO · Developer guide','https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md?plain=1'];
  const sync=['Gaffer on Games · State synchronization','https://gafferongames.com/post/state_synchronization/'];
  const compression=['Gaffer on Games · Snapshot compression','https://gafferongames.com/post/snapshot_compression/'];
  const snapshots=['Gaffer on Games · Snapshot interpolation','https://gafferongames.com/post/snapshot_interpolation/'];
  const bandwidth=['Epic Games · Performance and bandwidth','https://dev.epicgames.com/documentation/unreal-engine/performance-and-bandwidth-tips-for-unreal-engine?lang=en-US'];
  const fixed=(n,d=1)=>Number(n).toFixed(d);
  const frames=(n,step=.25)=>({length:n*step,step,label:i=>'Frame '+i});
  const ms=(length,step=10)=>({length:length/1000,step:step/1000,label:i=>i*step+' ms'});
  const timing={
    'Local input':([,b,,e])=>ms(10*e+2*b+750),
    'Remote actors':()=>ms(3700),
    'Late inputs':()=>frames(23),
    'Hit registration':([,b])=>({length:(b+350)/250,step:.04,label:i=>i*10+' ms'}),
  };
  g.timeline=(s,v)=>timing[s.group]?.(v);
  // Start guided pairs when their policy decisions can be observed. A manual
  // pin keeps the current clock so a paused correction stays available.
  g.focusTime=(s,v)=>{
    const [,delay,turn]=v;
    const preferred={
      'Local input':.43,'Remote actors':1.68,'Late inputs':(delay+turn)/4,
      'Hit registration':delay/250,'Input scheduling':(5+v[0])/4,
      'Delivery policies':.5,'Three clocks':1.40,'Snapshot budgets':1.49,
      'Replication filters':1.5,'Hosting models':.06
    };
    return Math.min(preferred[s.group]??0,g.timeline(s,v).length-g.timeline(s,v).step);
  };
  const rules={
    'Late inputs':([mode])=>mode!==2?{3:'History is used when the policy is Rollback.'}:{}
  };
  g.inactive=(s,v)=>rules[s.group]?.(v)||{};
  models.commands=(mode,delay,rejected,interval,now)=>{
    const commands=Array.from({length:10},(_,i)=>({seq:i+1,sent:i*interval,step:1}));
    const pending=[],run=(pos,cmd)=>pos+cmd.step;
    let sent=0,server=0,ack=0,confirmed=0;
    for(const cmd of commands){
      if(cmd.sent>now)break;
      sent++;
      if(cmd.sent+delay<=now&&cmd.seq!==rejected)server=run(server,cmd);
      if(cmd.sent+2*delay<=now){
        ack=cmd.seq;
        if(cmd.seq!==rejected)confirmed=run(confirmed,cmd);
      }else pending.push(cmd);
    }
    const shown=mode===0?confirmed:mode===1?sent:pending.reduce(run,confirmed);
    return {sent,server,ack,confirmed,pending,shown};
  };
  models.turn=(mode,late,turn,history,frame)=>{
    const arrival=turn+late,states=[];
    let shown=0,replayed=0,local=0;
    function advance(direction){
      if(mode===2){
        states.push({frame:local,x:shown});
        if(states.length>history)states.shift();
      }
      local++;shown+=direction;
    }
    for(let i=0;i<=frame;i++){
      if(i===arrival&&mode===2){
        const index=states.findIndex(v=>v.frame===turn);
        if(index!==-1){
          shown=states[index].x;local=turn;
          states.splice(index);
          while(local<i){advance(-1);replayed++}
        }
      }
      if(i===frame)break;
      if(mode===0&&i>=turn&&i<arrival)continue;
      advance(i>=arrival?-1:1);
    }
    return {arrival,onTime:frame<=turn?frame:2*turn-frame,shown,states,replayed,
      stalled:!mode&&frame>=turn&&frame<arrival};
  };
  // A playout buffer shifts the start. A stall shifts the remaining schedule.
  timing['Input scheduling']=()=>frames(27);
  models.playout=([buffer,travel,jitter,window],now)=>{
    const inputs=Array.from({length:16},(_,i)=>({
      i,arrive:i+travel+(i%6===4?jitter:0),move:i%6<4?1:-1
    }));
    let next=0,stalls=0,x=0,replayed=0,corrections=0,wait=0;
    const run=[],log=[];
    for(let clock=0;clock<=now;clock++){
      for(let j=0;j<run.length;j++){
        const step=run[j];
        if(!step.predicted||step.arrive!==clock)continue;
        step.predicted=false;
        if(step.used===step.move)continue;
        x=step.start;corrections++;
        for(let l=j;l<run.length;l++){
          const cmd=run[l];
          cmd.start=x;
          cmd.used=cmd.predicted?(run[l-1]?.used??1):cmd.move;
          x+=cmd.used;replayed++;
        }
      }
      const cmd=inputs[next],unresolved=run.find(v=>v.predicted);
      if(!cmd){log.push('done');continue}
      if(clock<buffer){log.push('startup');wait++;continue}
      const predicted=cmd.arrive>clock;
      const oldest=unresolved?.i??(predicted?next:null);
      if(oldest!==null&&next-oldest>=window){log.push('stall');stalls++;continue}
      const used=predicted?(run.at(-1)?.used??1):cmd.move;
      run.push({...cmd,clock,used,predicted,start:x});x+=used;
      log.push(predicted?'guess':'known');next++;
    }
    return {inputs,run,log,stalls,replayed,x,corrections,wait};
  };
  g.add({
    group:'Input scheduling',
    controls:['Planned delay/0 7/ frames','Travel/0 5/ frames','Periodic spike/0 6/ frames/Inputs 4 and 10 receive extra delay.','Prediction window/0 8/ frames/Zero waits for every input.'],
    links:[lockstep,ggpo],
    heading:'Three ways to handle a missing input',
    evidence:'Each input belongs to a numbered frame. A planned delay shifts all inputs equally. A stall starts only when a required input is missing. This experiment runs at most one new frame per slot. With a positive window it can also repeat the last direction, save the old state and replay from a wrong guess when the real input arrives. The replay counter includes every repeated step.',
    experiment:'Set travel to two, remove the spike and use zero prediction. Change planned delay from zero to two. The initial pause becomes predictable. Add a spike and compare waiting with a four-frame prediction window.',
    rows:[
      ['lockstep','Deterministic lockstep',[0,2,3,0],
        'Waiting until every participant’s input is known lets identical simulations advance from the same state and input list.',
        'One slow participant can freeze everyone. Even perfect input delivery cannot fix divergent simulation math.',
        'Gold is time lost waiting. Read which input finally ran underneath it.',
        'Show a deterministic two-participant input trace. Preserve input order, mark waits and compare state hashes after identical input sequences.','desync game sync blocking deterministic wait stall'],
      ['fixed-delay','Fixed input delay',[3,2,3,0],
        'A short, consistent wait before processing each input gives remote input time to arrive. Predictable response can be easier to learn than intermittent freezes.',
        'Every local action pays the delay. A larger spike can still exhaust the buffer.',
        'Compare the gray lead-in with the gold stalls. Set the spike to zero.',
        'Budget a fixed delay in frames. Keep command order unchanged and report both planned latency and extra stalls.','playout buffer input latency jitter delay based netcode'],
      ['prediction-window','Bounded prediction',[2,2,3,4],
        'Running a few frames ahead absorbs brief spikes. Correcting a wrong guess spends extra simulation steps when its input arrives.',
        'Longer windows allow larger visible corrections. A finite window still stalls during a long gap.',
        'Find a red guess. Step until the late input turns up and the replay count rises.',
        'Compare planned delay with bounded rollback using the same trace. Limit the oldest unresolved frame and count replayed steps.','hybrid delay rollback netcode prediction horizon']
    ],
    render(k,s,v,t){
      const {head,foot,word,box,ink,teal,rust,paper}=k;
      const n=Math.floor((t+.0000001)*4)%27;
      const {inputs,run,log,x,stalls,replayed,corrections}=models.playout(v,n);
      head(s.title,'16 inputs · clock '+n);
      word('Input number',29,83,16);
      word('Arrival slot',29,131,16);
      for(const cmd of inputs){
        const x=169+cmd.i*32,arrived=cmd.arrive<=n;
        word(cmd.i,x,83,16,ink,650,'center');
        box(x-14,103,28,42,arrived?teal:'#d1dad7',5);
        word(cmd.arrive,x,131,16,arrived?paper:ink,600,'center');
      }
      word('Clock slot',30,191);
      const colors={startup:'#abbabe',stall:'#996315',known:teal,guess:rust,done:'#dfdfd5'};
      for(let i=0;i<27;i++){
        const left=34+i*24,entry=run.find(c=>c.clock===i);
        if(i%4===0)word(i,left+12,219,15,ink,550,'center');
        box(left,230,22,44,colors[log[i]]||'#e3e7e3',4,i===n?ink:null,3);
        if(entry)word(entry.i,left+12,257,14,paper,650,'center');
      }
      ['Lead-in','Stalled','Input known','Predicted'].forEach((a,i)=>{
        const x=38+i*161;box(x,301,17,17,Object.values(colors)[i],4);word(a,x+26,316,16);
      });
      word('Position '+x+' units   ·   '+run.length+' of 16 run   ·   '+corrections+' corrections',38,375,18);
      foot('Planned '+v[0]+'  ·  extra waits '+stalls,replayed+' replayed steps');
    }
  });
  timing['Delivery policies']=()=>ms(1650);
  rules['Delivery policies']=([mode,,loss])=>mode!==2||!loss?{4:'Choose reliable order and drop a message to use the retry timer.'}:{};
  models.deliver=([mode,delay,lost,bump,retry],now)=>{
    const packets=Array.from({length:9},(_,i)=>{
      const seq=i+1,sent=i*100,drop=seq===lost;
      const at=drop?mode===2?sent+retry+delay:Infinity:sent+delay+(seq===2?bump:0);
      return {seq,sent,drop,at};
    });
    const arrivals=packets.filter(p=>p.at<=now).sort((a,b)=>a.at-b.at||a.seq-b.seq);
    const delivered=[],queue=new Set(),stale=[];
    let current=0;
    for(const {seq} of arrivals){
      if(mode===2){
        queue.add(seq);
        while(queue.has(current+1)){
          queue.delete(++current);delivered.push(current);
        }
      }else if(mode===1&&seq<current)stale.push(seq);
      else {current=seq;delivered.push(seq)}
    }
    return {packets,arrivals,delivered,current,queue,stale};
  };
  g.add({
    group:'Delivery policies',variants:true,
    controls:['Receiver/Arrival order,Latest only,Reliable order','Base transit/20 200 10/ ms','Drop message/0 9//Zero delivers all nine.','Delay message 2/0 350 10/ ms','Retry after/80 500 10/ ms'],
    links:[delivery,['Gaffer on Games · Reliability and ordering','https://gafferongames.com/post/reliability_ordering_and_congestion_avoidance_over_udp/']],
    heading:'The sender’s order can differ from arrival order',
    evidence:'The sender issues nine messages at 100 ms intervals. Compare arrival order, a receiver that ignores older sequence numbers, and an ordered receiver that waits for gaps. The latter gets one guaranteed retry after a chosen interval. A dropped message 2 has no original arrival to delay. This model omits acknowledgments, duplicate retries and congestion control.',
    experiment:'Scrub to 500 ms with message 3 lost and message 2 delayed by 260 ms. Compare the receiver’s delivered sequence. Then step past the retry.',
    rows:[
      ['unordered','Unordered delivery',[0,60,3,260,400],
        'Independent messages can be used as they arrive. One missing update needn’t block unrelated events.',
        'An older position applied after a newer one can move an actor backwards. Lost one-off events disappear.',
        'Look at the order of numbers in the arrival row. Does the receiver ever go backwards?',
        'Trace independent deliveries, preserve their send timestamps and flag reversals caused by reordering.','unreliable datagram UDP out of order'],
      ['sequenced','Discard stale updates',[1,60,3,260,400],
        'Comparing sequence numbers keeps the freshest complete position even when an older update arrives late.',
        'This loses information if the discarded update was essential to a later delta or contained a unique event.',
        'The late message appears in red in the arrival strip and is absent below.',
        'Accept only newer complete snapshots. Keep independent actions on a channel with appropriate delivery guarantees.','unreliable sequenced snapshots freshness'],
      ['ordered','Reliable ordered delivery',[2,60,3,260,400],
        'Waiting for missing numbers before releasing the next instruction preserves a dependent sequence such as creating an object and equipping it.',
        'Later messages wait behind a gap. This head-of-line blocking can make a stream of rapidly superseded positions feel stale.',
        'Pause just before the retry arrives. Several later messages can be waiting in the queue.',
        'Preserve event order, deduplicate retries, measure time spent behind a missing message and keep unrelated snapshots independent.','head of line blocking retransmission reliable ordered channels']
    ],
    render(k,s,v,t){
      const {head,foot,word,box,teal,ink,rust,paper}=k;
      const now=Math.floor((t*1000+.0001)%1650),m=models.deliver(v,now);
      head(s.title,now+' ms · 100 ms spacing');
      const strip=(title,list,y)=>{
        word(title,28,y+27,17,ink,650);
        for(let i=0;i<9;i++){
          const x=159+i*58,n=list[i];
          let color=teal;
          if(y===84&&n===v[2])color=rust;
          if(y===181)color=m.stale.includes(n)?rust:m.queue.has(n)?'#996315':ink;
          box(x,y,52,45,n?color:'#d9e1de',6);
          if(n)word(n,x+26,y+30,20,paper,650,'center');
        }
      };
      strip('Sent',m.packets.filter(p=>p.sent<=now).map(p=>p.seq),84);
      strip('Arrived',m.arrivals.map(p=>p.seq),181);
      strip('Delivered',m.delivered,278);
      const retry=v[2]&&v[0]===2?m.packets[v[2]-1].at:null;
      word('Red send = lost'+(retry?'   ·   Retry reaches receiver at '+retry+' ms':''),159,155,15,rust);
      word(v[0]===2?'Gold = queued behind a gap':v[0]===1?'Red arrival = discarded as stale':'Numbers show original send order',159,251,15,ink);
      word('Receiver now uses '+(m.current?'message '+m.current:'no messages yet'),159,373,18);
      foot(m.delivered.length+' delivered  ·  '+m.queue.size+' waiting',m.stale.length+' discarded');
    }
  });
  const deliveryRules=rules['Delivery policies'];
  rules['Delivery policies']=v=>({...deliveryRules(v),...(v[2]===2?{3:'Message 2 was dropped. Choose another number or zero.'}:{})});
  timing['Three clocks']=()=>ms(2500,5);
  models.clocks=([tick,send,fps,delay],now)=>{
    const sample=(t,rate)=>Math.floor(t*rate/1000+1e-8)*1000/rate;
    const frame=sample(now,fps),packet=sample(Math.max(0,frame-delay),send);
    return {tick:sample(now,tick),packet,frame,display:sample(packet,tick)};
  };
  g.add({
    group:'Three clocks',
    controls:['Simulation/10 120 5/ Hz','Send/5 60 5/ Hz','Display/15 144 3/ fps','Network travel/0 200 5/ ms'],
    links:[['Gaffer on Games · Fixed simulation steps','https://gafferongames.com/post/fix_your_timestep/'],snapshots],
    heading:'One picture can be several ticks old',
    evidence:'The server steps at a fixed frequency. Each send takes the latest finished tick. Each display refresh holds the most recent packet that arrived in time. State zero is preloaded. This scaled timeline deliberately omits prediction, interpolation, loss and processing cost so you can separate the three clocks. The display rate is a simulated sample rate, independent of the screen you own.',
    experiment:'Set travel to zero and hold send frequency at 10 Hz. Compare 30 and 120 fps. Then increase send frequency. Read the simulated age again while advancing one step.',
    rows:[
      ['tick-rate','Simulation tick rate',[15,30,60,40],
        'Smaller fixed steps give the simulation more opportunities to incorporate changes. Two sends can still carry exactly the same completed tick.',
        'More ticks cost computation. Network delay and an infrequent send schedule still limit what a remote player sees.',
        'Check the spacing of the tick marks. Watch for sends using the same state.',
        'Separate the authoritative fixed tick from rendering. Hold the input trace and send cadence fixed while measuring the cost of smaller steps.','server tickrate fixed step physics Hz'],
      ['send-rate','Snapshot send rate',[60,10,60,40],
        'Sending more often shortens the usual wait between a finished tick and a packet that carries it.',
        'More frequent sends consume bandwidth and can carry duplicate state if they outpace the simulation.',
        'Keep the tick rate steady and watch the gold send marks spread apart.',
        'Measure snapshot cadence independently from simulation. Count duplicate ticks and compare network cost at equal payload size.','replication frequency snapshot rate network tickrate'],
      ['render-rate','Display sampling',[60,30,15,40],
        'A higher display rate lets a newly arrived packet reach the next picture sooner.',
        'Refreshing a held state more often does not create missing positions. With sparse sends it still moves in steps.',
        'Pause and scrub just past an arrival. Watch the bottom marker wait for the next screen refresh.',
        'Visualize simulation, send and render clocks. Keep timestamps in the same time base and report displayed state age.','FPS frame pacing render rate refresh']
    ],
    render(k,s,v,t){
      const {head,foot,word,box,line,oval,teal,rust,ink}=k;
      const now=(t*1000+.0001)%2500,m=models.clocks(v,now);
      head(s.title,'Time '+Math.floor(now)+' ms');
      const x=ms=>185+ms*.194;
      [now,m.tick,m.packet,m.display].forEach((a,i)=>{
        const y=84+i*42,color=[ink,teal,'#99620b',rust][i];
        word(['Continuous','Simulation','Packet used','Tick shown'][i],29,y+6,16,color,650);
        line([[185,y],[670,y]],'#cbd6d3',3);oval(x(a),y,9,9,color);
      });
      word('Clock pulses in the last 500 ms',29,261,16);
      v.slice(0,3).forEach((rate,i)=>{
        const y=292+i*39,color=[teal,'#99620b',ink][i];
        word(['Tick  ','Send  ','Frame  '][i]+rate+' Hz',29,y+6,16,color,650);
        box(185,y-11,485,22,'#dfe5df',4);
        for(let j=0;j<=Math.floor(now*rate/1000);j++){
          const px=670-(now-j*1000/rate)*.97;
          if(px>=185)line([[px,y-10],[px,y+10]],color,2);
        }
      });
      foot('Last refresh  '+fixed(m.frame)+' ms','State age  '+fixed(now-m.display)+' ms');
    }
  });
  timing['Snapshot budgets']=()=>ms(3000,10);
  models.cost=([bits,actors,rate,percent,period],now)=>{
    // One bit per entity in a delta's change mask. Full states omit that mask.
    const changed=Math.round(actors*percent/100),steps=2**bits-1;
    const full=actors*bits*3,delta=actors+changed*3*bits;
    const bps=(full+(period-1)*delta)*rate/period;
    const at=now/3000*100,decoded=Math.round(at*steps/100)*100/steps;
    return {full,delta,bps,changed,at,decoded,steps,halfStep:50/steps};
  };
  rules['Snapshot budgets']=v=>v[4]===1?{3:'Set a full-state interval above one to send deltas.'}:{};
  g.add({
    group:'Snapshot budgets',
    controls:['Bits per axis/3 16/ bits','Actors/10 250 10','Snapshots/5 60 5/ Hz','Changed actors/0 100 5/%','Full state every/1 12/ sends/Other sends use a shared baseline.'],
    links:[compression,bandwidth],
    heading:'Measure both the saved bits and the lost detail',
    evidence:'Round each of three coordinates to one of 2ⁿ levels spanning 100 m. A full update carries all coordinates. A delta assumes a shared baseline, one change flag per actor and three coordinates for each changed actor. The same changed count is assumed in each delta. Rates use decimal kilobits per second and omit packet overhead, IDs and all other state.',
    experiment:'Pause on a position between levels. Compare four and twelve bits. Then set all actors to changed and compare deltas with sending full states exclusively.',
    rows:[
      ['quantization','Position quantization',[4,100,20,20,5],
        'Mapping a bounded coordinate to a small integer saves bits. Rounding places the decoded point within half a step on each axis.',
        'Coarse steps cause visible snapping. A coordinate outside the agreed range needs another rule.',
        'The green position moves smoothly. The rust marker sits on the nearest level.',
        'Choose a world range and position precision. State the maximum per-axis error and measure the payload without hiding overhead.','network compression packing precision'],
      ['delta','Delta snapshots',[12,100,20,10,5],
        'A change mask lets unchanged actors reuse state both peers already possess. Quiet scenes can send much smaller updates.',
        'A receiver missing the baseline cannot reconstruct the update. If almost everything changes the mask can increase the cost.',
        'Raise the changed fraction until the short bars meet the full ones.',
        'Use acknowledged baselines for deltas, include a recovery path for missing state and compare bytes against full snapshots.','delta compression baseline acknowledgement'],
      ['full-state','Periodic full snapshots',[12,100,20,10,2],
        'A complete snapshot provides a fresh starting point. Periodically sending one bounds the time to the next independent update in a loss-free interval.',
        'Full snapshots produce bursts. Losing the next one extends recovery, and a rate average hides the largest packet.',
        'Read the peak size, then increase the interval between dark full-state bars.',
        'Compare full and delta payloads with equal actor counts. Budget the peak as well as the average and test recovery after a lost baseline.','keyframe network budget bandwidth replication']
    ],
    render(k,s,v,t){
      const {head,foot,word,line,box,oval,teal,rust,ink}=k;
      const now=(t*1000+.0001)%3000,m=models.cost(v,now),x=a=>46+a*6.2;
      head(s.title,v[0]+' bits   ·   '+(m.steps+1)+' levels');
      word('True  '+fixed(m.at,3)+' m',46,86,17,teal);word('Decoded  '+fixed(m.decoded,3)+' m',414,86,17,rust);
      for(const y of [114,157])line([[46,y],[666,y]],'#a7b8b9',2);
      for(let j=0;j<=m.steps;j+=Math.max(1,Math.ceil(m.steps/132))){
        const a=x(j*100/m.steps);line([[a,150],[a,164]],ink,1);
      }
      oval(x(m.at),114,9,9,teal);oval(x(m.decoded),157,9,9,rust);
      word('0 m',46,191,15);word('100 m',666,191,15,ink,550,'right');
      word('Maximum rounding error  ±'+fixed(m.halfStep,4)+' m',360,191,16,ink,550,'center');
      word('Full  '+m.full+' bits',46,243,17,ink,650);
      word('Delta  '+m.delta+' bits · '+m.changed+' changed',666,243,17,teal,650,'right');
      const peak=Math.max(m.full,v[4]===1?0:m.delta);
      for(let j=0;j<24;j++){
        const isFull=j%v[4]===0;
        const h=87*(isFull?m.full:m.delta)/peak;
        box(48+j*26,348-h,21,h,isFull?ink:teal,3);
      }
      word('24 sends in '+fixed(24/v[2],2)+' s  ·  '+v[1]+' actors  ·  '+v[2]+' Hz',46,382,16);
      foot('Mean payload  '+fixed(m.bps/1000,2)+' kbit/s','Peak  '+peak+' bits');
    }
  });
  timing['Replication filters']=()=>frames(25);
  models.replicate=([range,sleep,cap,observer],frame)=>{
    const actors=Array.from({length:60},(_,i)=>({
      i,x:26+(i%10)*38,y:24+Math.floor(i/10)*43,
      quiet:(i*17%60)<60*sleep/100,weight:0,last:-1
    }));
    for(let n=0;n<=frame;n++){
      for(const a of actors){
        a.sent=false;a.awake=!a.quiet||(n%12===6&&a.i%3===0);
        const d=Math.hypot(a.x-observer,a.y-132);
        a.inRange=d<=range;
        if(!a.awake||!a.inRange){a.weight=0;continue}
        a.weight+=1+(range-d)/range;
      }
      const ready=actors.filter(a=>a.weight>0).sort((a,b)=>b.weight-a.weight||a.i-b.i);
      for(const a of ready.slice(0,cap)){
        a.weight=0;a.sent=true;a.last=n;
      }
    }
    const selected=actors.filter(a=>a.inRange&&a.awake);
    return {actors,selected,sent:selected.filter(a=>a.sent).length};
  };
  g.add({
    group:'Replication filters',
    controls:['Interest radius/30 230 5/ m','Dormant share/0 100 5/%','Budget/1 30/ actors per tick','Observer position/20 375 5/ m'],
    links:[bandwidth,['Epic Games · Actor network dormancy','https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-network-dormancy-in-unreal-engine'],sync],
    heading:'Choose what to update for one connection',
    evidence:'Each map point is an actor. A radius filters relevance. Dormant actors are skipped, with a subset woken on ticks 6 and 18 to send a change. Eligible actors accumulate priority each tick, faster near the observer. Sending an actor clears its priority. This synthetic policy budgets equal-size updates and illustrates concepts used in replication systems.',
    experiment:'Set the budget to three and pause. Step several ticks. The selected actors rotate. Raise the dormant share to 100% and check the wake event on tick 6.',
    rows:[
      ['interest','Area of interest',[85,25,8,210],
        'Sending only state that matters to this observer saves work. A simple distance rule is easy to inspect and tune.',
        'Faraway objectives can matter, too. Sudden entry at a hard boundary can make an actor appear late.',
        'Move the observer left or right. Look for an actor that just crossed the circle.',
        'Define per-connection relevance. Include distant critical objectives and test what happens at the interest boundary.','relevancy network culling area of interest AOI'],
      ['dormancy','Network dormancy',[165,75,8,210],
        'A stationary, rarely changing object can sleep between updates. Waking it before changing its state reduces routine checks.',
        'A missed wake can leave clients with old properties indefinitely. Dormancy also needs an initial state for new arrivals.',
        'Scrub from tick 5 to 6. Outlined squares wake for one tick.',
        'Put stable actors to sleep after initialization. Wake before changes and verify that a late joiner gets a complete state.','wake flush dormant replication'],
      ['priority','Priority accumulation',[165,25,3,210],
        'Unsent actors gain weight each tick. A nearby actor usually wins early, while an older unsent one can catch up.',
        'A hard cap still causes stale state during heavy load. Equal actor counts hide differences in payload size.',
        'Follow the green dots over several ticks and compare the number left waiting.',
        'Allocate a replication budget with aging priority. Measure how long a low-priority actor goes without an update.','starvation bandwidth network priority']
    ],
    render(k,s,v,t){
      const {head,foot,word,box,oval,teal,rust,ink,c}=k;
      const n=Math.floor(t*4+.00001)%25,m=models.replicate(v,n);
      head(s.title,'Tick '+n+' · 60 actors');
      c.save();c.translate(28,85);box(0,0,395,267,'#e1e9e7',8);c.clip();
      oval(v[3],132,v[0],v[0],'#c1dfd8',teal,2);
      for(const a of m.actors){
        const color=a.sent?teal:!a.inRange?'#8f9e9e':a.awake?rust:'#778382';
        if(!a.awake)box(a.x-6,a.y-6,12,12,null,1,color,2);
        else oval(a.x,a.y,7,7,color);
        if(a.awake&&a.quiet)box(a.x-10,a.y-10,20,20,null,2,ink,1);
      }
      oval(v[3],132,9,9,ink,'white',3);c.restore();
      const names=['Sent this tick','Queued','Asleep in range','Outside range'];
      const counts=[m.sent,m.selected.length-m.sent,m.actors.filter(a=>a.inRange&&!a.awake).length,m.actors.filter(a=>!a.inRange).length];
      names.forEach((text,i)=>{
        const y=114+i*51,color=[teal,rust,ink,ink][i];
        word(text,457,y,17,color);word(counts[i],683,y,19,color,700,'right');
        box(457,y+10,counts[i]*3.7,6,color,3);
      });
      word('Black dot · observer',457,348,16);
      word('Some sleeping squares wake on ticks 6 and 18',29,383,16);
      foot('Eligible  '+m.selected.length+'    ·    sent  '+m.sent,'Budget  '+v[2]+' per tick');
    }
  });
  timing['Hosting models']=([mode,direct,host,peer])=>ms(2*(mode===2?host+peer:direct)+220,5);
  rules['Hosting models']=([mode])=>mode===2?{1:'Both legs go through the relay.'}:
    {2:'Choose the relay route to use this leg.',3:'Choose the relay route to use this leg.'};
  g.add({
    group:'Hosting models',variants:true,
    controls:['Route/Player host,Dedicated game server,Relayed player host','Direct travel/10 180 5/ ms','Guest to relay/5 130 5/ ms','Relay to host/5 130 5/ ms','Players/2 8'],
    links:[['Epic Games · Networking overview','https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-overview-for-unreal-engine'],['Unity · Relay servers','https://docs.unity.com/en-us/mps-sdk/networking/relay-servers']],
    heading:'Follow a command to the authority',
    evidence:'This design has one authoritative simulation. In a player-hosted game it runs beside one local player. A dedicated game server runs it separately. The relay in the third route only forwards traffic. Each remote player uses identical symmetric delays in this example. The moving dot follows a single request and reply, omitting server processing and render time.',
    experiment:'Give both the direct route and the sum of the relay legs 60 ms of one-way travel. Check the same guest round trip and locate who runs the world.',
    rows:[
      ['listen-server','Player-hosted game',[0,60,35,25,4],
        'One player runs the shared simulation and plays locally. Their commands skip the network hop to that simulation.',
        'The host has a latency advantage. A host leaving can end the session unless another participant takes over.',
        'Find the local seat in the dark box and count how many players need a connection.',
        'Draw a listen-server session. Distinguish the host player from remote clients and decide what happens on host departure.','listen server host advantage client server'],
      ['dedicated','Dedicated server',[1,60,35,25,4],
        'Running the simulation on a separate machine lets all players connect as clients and keeps the match independent of one player’s device.',
        'Hosting costs resources. A separate authority still leaves players at different distances from it.',
        'All seats sit on the client side. Nobody has a local shortcut.',
        'Design a dedicated authoritative session. Show round-trip cost per player and test that a departing client leaves the match intact.','dedicated authoritative server'],
      ['relay','Relayed host',[2,60,35,25,4],
        'A shared relay forwards messages between participants who can reach it. The player host still owns the simulation.',
        'The two legs add travel time. A relay alone cannot take over a departed host’s world.',
        'Increase just one link. Watch the dot slow along that leg and the round trip grow.',
        'Diagram a relayed player-hosted session. Show each network leg, authority location and the unrelated host migration policy.','peer routing relay hosted multiplayer']
    ],
    render(k,s,v,t){
      const [mode,direct,left,right,players]=v;
      const {head,foot,word,box,line,oval,ink,rust,teal,paper}=k;
      const relay=mode===2,host=mode!==1,one=relay?left+right:direct;
      const now=(t*1000+.0001)%(2*one+220),u=Math.max(0,one-Math.abs(now-one));
      const x=relay?u<left?120+240*u/left:360+240*(u-left)/right:120+480*u/direct;
      const clients=players-Number(host);
      head(s.title,Math.floor(now)+' ms · '+players+' players');
      for(let i=0;i<clients;i++)oval(37+25*i,113,9,9,teal);
      word(clients+' remote seats',36,87,16);
      word(host?'1 local seat':'No local seat',600,113,17,ink,650,'center');
      box(31,157,178,72,teal,10);word('Guest',120,200,20,paper,650,'center');
      box(510,157,180,72,ink,10);word(host?'Host + game':'Game server',600,200,19,paper,650,'center');
      if(relay){box(295,157,130,72,'#e7d7b6',10);word('Relay',360,200,18,ink,600,'center')}
      line([[120,229],[120,282],[600,282],[600,229]],ink,2);
      if(relay)line([[360,229],[360,282]],ink,2);
      oval(x,282,11,11,rust,paper,3);
      if(relay){
        word(left+' ms',240,319,17,ink,650,'center');word(right+' ms',480,319,17,ink,650,'center');
      }else word(one+' ms each way',360,319,17,ink,650,'center');
      word(now<one?'Sending command →':now<2*one?'← Returning state':'Reply received',360,379,19,teal,700,'center');
      foot('Guest round trip   '+2*one+' ms',host?'Host locally connected':'All players remote');
    }
  });
  g.focusPairs([
    ["fixed-delay","prediction-window",[3],"Wait vs predict through a spike","Planned delay and travel match. Check what happens when input 4 is late."],
    ["send-rate","render-rate",[1],"Send frequency at fixed display rate","Match the simulated display and server clocks. Compare which tick reaches each refresh."],
    ["quantization","delta",[0],"Coordinate precision","Pause on the same position. Compare rounding error with the mean payload."],
    ["interest","priority",[2],"Tighten the update budget","Watch the number of waiting actors inside the same interest radius."]
  ]);
  g.keywords([
    ["authority prediction reconciliation","client prediction server reconciliation latency movement feels delayed rubberbanding input lag multiplayer netcode"],
    ["snapshots interpolation extrapolation","interpolation buffer networking jitter packet loss smooth choppy enemies"],
    ["lag-compensation arrival rewind-cap","latency compensation hit registration lag peek rewind server history shot misses"],
    ["rollback input-delay guess","late input multiplayer rollback resimulation prediction GGPO"]
  ],{
    'prediction':'client prediction',
    'interpolation':'interpolation',
    'reconciliation':'reconciliation',
    'rollback':'rollback',
    'lag-compensation':'latency compensation'
  });
  g.questions([
    ["reconciliation","Why does my player snap back after I move?"],
    ["interpolation","Why do other players move in little jumps?"],
    ["rollback","Can a late input change a frame I already saw?"],
    ["lag-compensation","Why did a shot miss when the target was in my sights?"],
    ["prediction-window","How long can the game keep going without the next input?"],
    ["ordered","Why is a new message stuck behind an old one?"],
    ["send-rate","Why does the world still look delayed at high frame rates?"],
    ["quantization","How can I send fewer bits without losing too much detail?"],
    ["interest","Does every player need updates about the entire map?"],
    ["relay","Does a relay decide what happens in the game?"]
  ]);
})();
