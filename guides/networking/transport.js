// Packet-scale traces. These are isolated comparisons of delivery decisions.
// A tick has no assumed duration unless the scrubber gives time units.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const tick=i=>'Slot '+i;
  const rfc=(id,title,anchor='')=>['IETF · '+title,'https://www.rfc-editor.org/rfc/rfc'+id+'.html'+anchor];
  const reliable=['Glenn Fiedler · Message acknowledgments','https://gafferongames.com/post/reliable_ordered_messages/'];
  const sequence=['Glenn Fiedler · Sequence number wraparound','https://gafferongames.com/post/reliability_ordering_and_congestion_avoidance_over_udp/'];
  m.receipts=([mode,loss,late,width],now)=>{
    const entries=Array.from({length:14},(_,i)=>{
      const id=i+1,arrive=id===loss?Infinity:id+(id===2?late:0);
      return {id,arrive,got:arrive<=now};
    });
    let head=0,through=0;
    const runs=[];
    for(const a of entries)if(a.got){
      if(a.id===through+1)through++;
      if(a.id===head+1&&runs.length)runs.at(-1)[1]=a.id;
      else runs.push([a.id,a.id]);
      head=a.id;
    }
    const bits=Array.from({length:width},(_,b)=>entries[head-b-1]?.got?'1':'0').join('');
    for(const a of entries)a.reported=mode===0?a.id<=through:mode===1?a.got&&a.id>head-width:a.got;
    return {entries,head,through,runs,bits};
  };
  g.networkLesson({
    group:'Reporting receipts',start:'ack-bits',
    question:'Which packets can one acknowledgment prove arrived?',
    selector:'Report',choices:['Contiguous prefix','Bit window','All runs'],
    controls:['Missing number/3 13','Delay number 2/0 9/ ticks','Window width/3 12/ bits'],
    defaults:[5,5,6],last:15,step:.36,label:tick,inspect:12,model:m.receipts,
    inactive:([mode])=>mode===1?{}:{3:'Only the bit window truncates the report to this width.'},
    links:[reliable,rfc(2018,'Cumulative and selective acknowledgment'),rfc(9000,'ACK ranges','#section-19.3.1')],
    heading:'The sender learns only what the receiver reports',
    evidence:'One numbered packet leaves each slot and arrives immediately except for a gap and a delay. A cumulative report here names the last complete packet in a prefix. A bit report starts at the greatest ID seen and lists that ID first, then counts backward. A range report names every uninterrupted run we still hold. These are teaching formats. TCP counts bytes, and real range reports have size limits. Only this one report is shown, without prior feedback.',
    experiment:'At slot six the receiver has a hole at two. Step to seven and watch the cumulative report advance. At slot 12 compare the IDs confirmed by one six-bit report with all received ranges.',
    rows:[
      ['cumulative-ack','Cumulative acknowledgment','One number can confirm every packet up to the first gap. Closing a gap may confirm several buffered packets at once.','A hole hides evidence that later packets arrived. Resending everything beyond the prefix can waste capacity.','Watch Through jump when number two finally arrives.','Report the highest complete prefix of numbered messages. Preserve out-of-order receipts. Verify that closing one hole advances through all following contiguous entries.'],
      ['ack-bits','Acknowledgment bitfield','One recent sequence number and a short bit window describe holes near the head. Sending overlapping windows repeats feedback about recent packets.','An older delivery can slide outside the window. An unreported ID is not proof of loss.','Read the leftmost bit as the most recent ID. Increase Window width and inspect which older receipts reappear.','Encode recent arrivals as a sequence number and bitfield. Document the first bit and window width. Test a late arrival inside and outside the report.'],
      ['ack-ranges','Acknowledgment ranges','A start and end for each contiguous run can represent older receipts on both sides of a gap.','Alternating receipts and losses require more ranges. A bounded report must choose which ranges to retain.','Look at the report as late packet two joins two runs.','Merge consecutive packet arrivals into acknowledgment ranges. Preserve sparse gaps and test that a late arrival merges adjacent ranges only when it closes the hole.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k;
      const {entries,head:top,through,runs,bits}=m.receipts(v,n);
      head(s.title,'Send slot  '+n);
      ['Arrived','In report'].forEach((a,i)=>word(a,21,130+i*76,16,ink,650));
      entries.forEach(({id,got,reported},i)=>{
        const x=111+41.8*i;
        word(id,x+18,86,16,ink,600,'center');
        tile(k,x,104,36,got?'✓':id<=n?'–':'',got?teal:id<=n?rust:gray,paper,42,19);
        tile(k,x,180,36,reported?'✓':'',reported?ink:gray,paper,42,19);
      });
      const description=['Through '+through,'From '+top+' backward    '+bits,runs.map(([a,b])=>a===b?a:a+'–'+b).join('     ')][v[0]];
      word('One acknowledgment at this instant',29,273,17,ink,600);
      tile(k,29,292,662,top?description:'No data yet',ink,paper,62,20);
      word('Red means absent so far. The report can leave out known arrivals.',30,382,16);
      const count=entries.filter(a=>a.got).length,shown=entries.filter(a=>a.reported).length;
      foot('Received  '+count,'Reported  '+shown);
      return count+' received. '+shown+' reported. '+(top?description:'');
    }
  });

  // Four-bit IDs wrap at 16. The absolute send index is available to the
  // reference trace only, except in mode 2 where an epoch travels too.
  m.serial=([mode,start,skip,late],n)=>{
    let local=start;
    const sent=[start,...Array.from({length:10},(_,i)=>start+skip+i)];
    const queue=sent.slice(1).map((abs,i)=>({abs,at:i+1+(i===0?late:0)})).sort((a,b)=>a.at-b.at||a.abs-b.abs);
    const history=[];
    for(const a of queue){
      if(a.at>n)break;
      const raw=a.abs%16,delta=(raw-local%16+16)%16;
      const accepted=mode===0?raw>local%16:mode===1?delta>0&&delta<8:a.abs>local;
      const ambiguous=mode===1&&delta===8;
      if(accepted)local=a.abs;
      history.push({...a,raw,delta,accepted,ambiguous,local});
    }
    const truth=history.reduce((v,r)=>Math.max(v,r.abs),start);
    return {local,history,truth};
  };
  g.networkLesson({
    group:'Sequence wraparound',start:'serial-order',
    question:'Why do updates freeze when a sequence number goes back to zero?',
    selector:'Compare',choices:['Plain integer','Half-range rule','Include epoch'],
    controls:['Last known/5 15','First advance/1 10/ IDs/Number of sequence steps to the first new packet.','Delay first/0 8/ slots'],
    defaults:[14,1,3],last:11,step:.52,label:tick,inspect:5,model:m.serial,
    links:[sequence,rfc(1982,'Serial number arithmetic','#section-3.2')],
    heading:'Recent and older depend on the comparison window',
    evidence:'A four-bit sequence number rolls over after 15. RFC 1982 defines serial ordering for distances smaller than half the number space. This example rejects the ambiguous distance of eight. Arrivals are sorted by slot, then by original send order for ties. A third policy sends a generation with every number so this short run has unique absolute IDs. The displayed absolute truth always means newest sent among packets already received.',
    experiment:'Start at 14 and delay the first packet three slots. Watch zero arrive before 15. Then remove the delay and set First advance to eight. Check the ambiguous result on the first arrival.',
    rows:[
      ['numeric-order','Plain sequence comparison','Comparing integers works when a newer number always increases. It is an easy reference for a short run that never wraps.','After rollover, a fresh zero looks older than 15. A late high value can displace newer wrapped packets.','Compare the selected absolute ID with the newest received ID after zero arrives.','Reproduce a receiver using plain numeric ordering. Start near rollover and preserve arrival order. Log the first incorrect freshness decision.'],
      ['serial-order','Modular sequence ordering','Counting forward around a finite ring handles rollover when genuine advances and delayed packets stay inside half the range.','Exactly half a turn has no defined ordering. Larger unseen jumps can look like old packets.','Watch which ring positions fall inside the green forward window. Try an advance of eight.','Use modular ordering for wrapped sequence IDs. Bound the outstanding range below half the space. Verify 15 to zero, late 15 after zero and the exact half-range case.'],
      ['sequence-epoch','Sequence epoch','Pairing each short number with a wider generation disambiguates different trips around the ring.','The generation costs bits and can itself wrap. Both peers must agree when it changes.','The report carries an epoch as well as a low number. Compare a jump beyond half a turn.','Extend short IDs with an explicit generation on the wire. Keep the low counter wrapping. Test a stale prior generation and a large forward jump.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,oval}=k;
      const {local,history,truth}=m.serial(v,n),last=history.at(-1);
      const full=id=>Math.floor(id/16)+' · '+id%16;
      head(s.title,'4 bits  ·  slot '+n);
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8,x=188+136*Math.sin(angle),y=227-136*Math.cos(angle);
        const d=(i-local%16+16)%16,usable=v[0]===0?i>local%16:v[0]===1?d>0&&d<8:i!==local%16;
        oval(x,y,20,20,!d?ink:usable?teal:gray);
        word(i,x,y+5,16,!d||usable?paper:ink,650,'center');
      }
      word('Selected',188,213,16,ink,600,'center');
      word(v[0]===2?full(local):local%16,188,253,27,ink,700,'center');
      word('Latest arrival',384,105,18,ink,700);
      const desc=last?last.accepted?'Accepted':last.ambiguous?'Ambiguous':'Rejected':'Waiting';
      tile(k,381,128,291,last?((v[0]===2?full(last.abs):last.raw)+'   ·   '+desc):desc,last&&!last.accepted?rust:ink,paper,51,19);
      word(v[0]===2?'Epoch · low number':v[0]===1?'Green · forward 1 to 7':'Green · larger numbers',383,218,16);
      word('Reference · absolute IDs',382,272,17,ink,700);
      word('Newest received  '+truth,382,310,17,teal,650);
      word('Selected  '+local,382,347,17,local===truth?teal:rust,650);
      foot(local===truth?'Latest update held':'Receiver fell behind','Gap  '+(truth-local));
      return 'Selected absolute ID '+local+'. Newest received '+truth+'. '+desc+'.';
    }
  });


  m.channels=([mode,chat,motion],now)=>{
    const entries=[['C1',chat],['G1',0],['M1',motion],['C2',0],['G2',0],['M2',0],['G3',0],['M3',0]]
      .map(([id,extra],i)=>({id,send:i,at:i+1+extra,channel:id[0]}));
    const waits={};
    for(const entry of entries){
      const key=mode?entry.channel:'all';
      const disposable=mode===2&&key==='M';
      entry.release=disposable?entry.at:Math.max(entry.at,waits[key]||0);
      waits[key]=entry.release;
    }
    const arrived=entries.filter(a=>a.at<=now);
    const delivered=entries.filter(a=>a.release<=now).sort((a,b)=>a.release-b.release||a.send-b.send);
    const used=[];
    let motionIndex=-1;
    for(const entry of delivered){
      if(entry.channel==='M'){
        if(entry.send<motionIndex){entry.stale=true;continue}
        motionIndex=entry.send;
      }
      used.push(entry);
    }
    return {entries,arrived,used};
  };
  g.networkLesson({
    group:'Independent streams',start:'split-channel',
    question:'Why does one delayed chat line stop an unrelated game action?',
    selector:'Delivery',choices:['One ordered lane','Three ordered lanes','Latest motion lane'],
    controls:['Extra wait for C1/0 9/ ticks','Extra wait for M1/0 8/ ticks'],
    defaults:[6,5],last:12,step:.48,label:tick,inspect:6,model:m.channels,
    links:[['Godot · Transfer modes and channels','https://docs.godotengine.org/en/stable/tutorials/networking/high_level_multiplayer.html#channels'],
      rfc(9000,'Separate streams and delivery order','#section-13.2'),rfc(8831,'Reliable and partially reliable data channels')],
    heading:'Put independent work on independent timelines',
    evidence:'C is chat, G a dependent game action and M a complete motion sample. One packet follows each send with a one-slot trip, plus selected delays. An ordered lane releases a message only when all older messages on that lane have arrived. Different streams still share the path. This simulation isolates receiver ordering and omits shared capacity, retries and congestion.',
    experiment:'At slot six compare G1 and M2 across the three policies. Step past the arrival of M1. Check that the newest-motion lane never rolls back the newer complete sample.',
    rows:[
      ['shared-stream','Shared ordered stream','Putting all messages on one ordered stream preserves a single sequence, even across message types.','A stalled chat message blocks gameplay and motion that have already arrived.','At slot six compare the arrival labels with the number released.','Reproduce head-of-line blocking with one ordered stream. Keep send order and delays fixed. Measure how long a received action waits for earlier chat.'],
      ['split-channel','Independent reliable channels','Keeping each dependent sequence in its own ordered lane lets game actions proceed while chat catches up.','Cross-lane order disappears. A message on one stream can now refer to an object still being created on another.','Watch G1 and G2 pass the delayed chat packet while C2 still waits.','Separate chat and gameplay into reliable ordered lanes. Preserve order within each. Delay chat and verify game progress, then test cross-channel dependencies.'],
      ['motion-channel','Latest-only motion channel','A complete position update can supersede an earlier one on its own lane. Reliable actions can still retain their order.','Dropping stale arrivals works only for replaceable information. Button presses and dependent deltas need different semantics.','Watch M2 arrive before M1. The delayed M1 should be marked stale.','Use a freshness check on an independent complete-motion stream. Keep actions ordered. Deliver M2 before M1 and verify the visible position never goes back to M1.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k;
      const {entries,arrived,used}=m.channels(v,n);
      head(s.title,'Slot '+n);
      word('C · chat            G · game action            M · motion',28,82,17,ink,650);
      ['Message','Arrives','At receiver','Released'].forEach((a,i)=>word(a,28,139+i*60,16,ink,650));
      const waiting=entries.filter(a=>a.at<=n&&a.release>n).length;
      entries.forEach((a,j)=>{
        const x=139+69*j,color=a.channel==='G'?teal:a.channel==='C'?ink:amber;
        tile(k,x,111,63,a.id,a.send<=n?color:gray,a.send<=n?paper:ink,42,18);
        word(a.at,x+31,199,17,a.at<=n?ink:'#5d6e73',650,'center');
        const status=a.at>n?'—':a.stale?'Old':a.release>n?'Wait':'Used';
        tile(k,x,231,63,status,a.at>n?gray:a.stale?rust:a.release>n?amber:teal,a.at>n?ink:paper,42);
        tile(k,x,291,63,used[j]?.id??'',used[j]?ink:gray,paper,42);
      });
      word('The bottom row follows release order. Old motion is discarded.',28,378,16);
      foot(arrived.length+' arrived  ·  '+used.length+' released',waiting+' waiting');
      return 'Used '+(used.map(a=>a.id).join(', ')||'none')+'. '+waiting+' waiting. '+entries.filter(a=>a.stale).length+' stale.';
    }
  });

  m.pieces=([mode,size,cap,p],slot)=>{
    const count=Math.ceil(size/cap),lost=Math.floor(count/2);
    const chunks=Array.from({length:count},(_,i)=>{
      const bytes=Math.min(cap,size-i*cap),sent=slot>=i+1,missing=i===lost;
      const retry=mode===1?count+3+i:mode===2&&missing?count+3:Infinity;
      const recovered=retry<=slot;
      return {i,bytes,sent,missing,retry,recovered,received:(sent&&!missing&&!(mode===1&&slot>=count+3))||recovered};
    });
    const data=chunks.reduce((a,b)=>a+b.bytes*(Number(b.sent)+Number(b.recovered)),0);
    const chance=(1-p/100)**count;
    return {count,lost,chunks,data,chance,complete:chunks.every(c=>c.received)};
  };
  g.networkLesson({
    group:'Splitting large updates',start:'fragment-loss',
    question:'Why does a large world update fail more often than a tiny one?',
    selector:'Repair',choices:['None','Send all again','Send missing slice'],
    controls:['Block size/1200 4800 200/ B','Per-packet data/400 1200 100/ B/Room for game data after reserving other headers.','Loss estimate/1 25/%/Used only for the independent probability, separately from the forced loss.'],
    defaults:[3600,600,5],last:26,step:.24,label:tick,inspect:([,size,cap])=>Math.ceil(size/cap)+3,model:m.pieces,
    links:[['Glenn Fiedler · Fragmentation and reassembly','https://gafferongames.com/post/packet_fragmentation_and_reassembly/'],
      ['Glenn Fiedler · Slice acknowledgments','https://gafferongames.com/post/sending_large_blocks_of_data/'],
      rfc(8085,'Message size guidelines','#section-3.2')],
    heading:'One missing part can invalidate an entire update',
    evidence:'These are application-level pieces sized to a chosen payload budget. For n independent packets at loss probability p, the chance of a complete first attempt is (1 − p)ⁿ. Separately, the animated example deliberately drops a middle piece, waits two slots for feedback and then delivers every selected retry. A whole retry starts reassembly from scratch. Byte totals exclude headers and feedback. Real failures can be correlated and the available path size varies.',
    experiment:'At the defaults inspect the first retry. Compare how many bytes it takes to finish a six-piece update. Double the payload budget while preserving total data. Check both the estimated success rate and the forced-loss trace.',
    rows:[
      ['fragment-loss','Fragment loss amplification','Splitting a large update lets each piece fit a smaller payload. Requiring every piece means more opportunities for one loss to ruin the whole update.','Independent loss is an assumption. A burst can erase several adjacent pieces and reassembly needs bounded storage.','Reduce Per-packet data. Watch the estimated first-attempt success shrink.','Split a fixed update to fit the chosen payload allowance. Account for protocol overhead separately. Drop one piece, bound partial reassembly and verify no incomplete state is applied.'],
      ['block-retry','Whole-block retry','Repeating the entire block after a failed transfer recovers the missing part without a detailed receipt map.','Every part consumes capacity again. Repeating large blocks during congestion can make delays worse.','Compare the repeated row with the original and watch the payload total.','Compare a bounded full retry with no retry on the same initial transfer. Keep the payload fixed. Verify the block is committed only once after all data is available.'],
      ['selective-retry','Selective slice retry','Remembering successful parts lets the sender repair only what the receiver still lacks.','Both sides need bounded state, identifiers and feedback. The simulation assumes the feedback and repair always arrive.','Only the missing slice should require a second send. Check bytes including a shorter last piece.','Track received slices for each bounded block. Retry only missing parts within the send budget. Verify completeness and count all payload and control bytes independently.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,sim=m.pieces(v,n);
      head(s.title,sim.count+' pieces  ·  slot '+n);
      word('Estimated first-try success',30,86,17,ink,700);
      word((sim.chance*100).toFixed(2)+'%',686,86,18,teal,700,'right');
      box(30,104,660,14,gray,5);box(30,104,660*sim.chance,14,teal,5);
      word('Replay with one forced loss',30,161,17,ink,700);
      ['First send','Retry','Held parts'].forEach((label,i)=>word(label,26,214+60*i,16,ink,650));
      const stride=556/sim.count;
      sim.chunks.forEach((part,i)=>{
        const x=134+i*stride;
        const cells=[!part.sent?'':part.missing?'×':part.i+1,part.recovered?part.i+1:'',part.received?part.bytes:''];
        cells.forEach((text,j)=>tile(k,x,186+60*j,stride-6,text,text===''?gray:text==='×'?rust:j===2?ink:teal,paper,41,j===2?14:17));
      });
      word('Held parts are labeled in bytes. Red marks the discarded piece.',29,382,16);
      foot(sim.complete?'Block complete':'Incomplete',sim.data+' B sent');
      return (sim.complete?'Complete. ':'Incomplete. ')+sim.data+' payload bytes sent. Estimated success on the first attempt '+(sim.chance*100).toFixed(1)+'%.';
    }
  });

  m.pacer=([mode,burst,service,capacity],n)=>{
    const rows=[];
    let backlog=0,queue=0,total=0,drops=0,received=0;
    for(let i=0;i<=n;i++){
      const phase=i%4;
      if(i<16&&!phase){backlog+=burst;total+=burst}
      const planned=mode===0?backlog:mode===1?
        Math.floor((phase+1)*burst/4)-Math.floor(phase*burst/4):service;
      const sent=Math.min(backlog,planned);backlog-=sent;
      const overflow=Math.max(0,queue+sent-capacity);drops+=overflow;
      queue+=sent-overflow;
      const drained=Math.min(service,queue);
      received+=drained;queue-=drained;
      rows.push({backlog,queue,overflow,sent,total,drops,received,drained});
    }
    return rows;
  };
  g.networkLesson({
    group:'Bursts and pacing',start:'packet-pacing',
    question:'Why do packets drop in bursts when my average bandwidth looks fine?',
    selector:'Dispatch',choices:['Burst now','Spread over four slots','Follow link budget'],
    controls:['Batch size/4 12/ packets','Drain each slot/1 4/ packets','Queue capacity/1 18/ packets'],
    defaults:[9,2,5],last:24,step:.25,label:tick,inspect:12,model:m.pacer,
    links:[rfc(8085,'Burst mitigation and pacing','#section-3.1.6'),rfc(9002,'Spreading packets over time','#section-7.7')],
    heading:'A small queue can overflow before it has time to drain',
    evidence:'Four batches of equal-size packets are generated four slots apart. Each slot first accepts what fits, discards excess arrivals and then drains the queue. The final method knows the exact drain rate and holds surplus packets at the sender. It illustrates the cost of a rate limit. A real network requires congestion control and measurement. Our fixed rate and equal packet sizes are deliberate simplifications.',
    experiment:'Set batch size to eight, drain to two and capacity to five. All three senders generate 32 packets. Compare loss when bursting and when spreading. Now raise batch size to twelve and inspect the sender backlog.',
    rows:[
      ['packet-burst','Burst transmission','Sending the whole batch immediately minimizes its local wait. The path must absorb every packet at almost the same time.','A brief spike can overflow the receiver queue even when average demand matches its drain rate.','Watch the red losses appear at the first bar in each group of four.','Replay the same update batches without pacing. Keep the link budget fixed and record peak arrivals, local waiting and queue overflow.'],
      ['packet-pacing','Packet pacing','Spreading sends across an interval lets queued packets leave before more arrive. This reduces peaks at unchanged average load.','Pacing cannot make a persistently overloaded path faster. Early packets in a batch can also arrive later.','Check whether the link queue returns to zero before the next batch.','Space transmissions within each existing update interval. Preserve total payload. Compare peak queue depth, drops and delivery time to a burst at the same average rate.'],
      ['sender-budget','Sender rate budget','Capping each dispatch at the known drain rate shifts excess demand to the sender, where the game can prioritize work.','A growing local backlog still means stale information. A tiny downstream queue can overflow even with this cap.','Compare the sender backlog with the link queue after several large batches.','Limit each send slot to a measured budget. Keep message order intact. Track pending data at the sender as well as transmitted, lost and delivered counts.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,rows=m.pacer(v,n),current=rows.at(-1);
      head(s.title,'Slot '+n);
      word('Sent each slot · red portions overflowed',30,86,17,ink,650);
      word('Still waiting  ·  gold at sender, green on link',30,251,17,ink,650);
      for(let j=0;j<=24;j++){
        const x=35+j*26,row=rows[j];
        if(!(j%4))word(j,x+10,214,15,ink,600,'center');
        box(x,103,20,87,gray,3);
        if(!row)continue;
        if(row.sent)box(x,190-row.sent*7,20,row.sent*7,ink,2);
        if(row.overflow)box(x,190-row.sent*7,20,row.overflow*7,rust,2);
        const h=row.backlog*2.7;
        if(h)box(x,364-h,20,h,k.gold,2);
        if(row.queue)box(x,364-h-2.7*row.queue,20,2.7*row.queue,teal,2);
      }
      k.line([[34,364],[681,364]],ink,1.5);
      word('Pending at sender  '+current.backlog+'   ·   link queue  '+current.queue,31,390,16,ink,650);
      foot('Delivered  '+current.received+' of '+current.total,current.drops+' dropped');
      return current.received+' of '+current.total+' delivered. '+current.drops+' dropped, '+current.backlog+' at sender, '+current.queue+' on link.';
    }
  });

  m.delayStats=([mode,base,extra,every],sample)=>{
    let jitter=0,previous=0,srtt=0,variation=0;
    const rows=[];
    for(let i=0;i<=sample;i++){
      const trip=base+(i&&!(i%every)?extra:0),round=base+trip;
      const deviation=i?Math.abs(trip-previous):0;
      jitter+=(deviation-jitter)/16;
      previous=trip;
      if(!i){srtt=round;variation=round/2}
      else{
        variation+=(Math.abs(srtt-round)-variation)/4;
        srtt+=(round-srtt)/8;
      }
      const raw=srtt+Math.max(1,4*variation);
      rows.push({trip,round,deviation,jitter,srtt,variation,raw,shown:[deviation,jitter,srtt,raw][mode]});
    }
    return rows;
  };
  g.networkLesson({
    group:'Reading a latency trace',start:'rtp-jitter',
    question:'Why can two connections with the same base ping feel so different?',
    selector:'Measure',choices:['Arrival deviation','RTP jitter','Smoothed RTT','Timer estimate'],
    controls:['Base per leg/20 180 10/ ms','Extra outbound/0 180 10/ ms','Spike every/2 7/ samples'],
    defaults:[60,120,4],last:20,step:.3,label:i=>'Sample '+i,inspect:9,model:m.delayStats,
    links:[rfc(3550,'RTP interarrival jitter','#section-6.4.1'),rfc(6298,'TCP retransmission time estimates','#section-2')],
    heading:'Variation, round trip and retry timing answer different questions',
    evidence:'A probe leaves every 200 ms. Extra travel affects only the outbound leg, and replies return without processing time. RTP jitter smooths the absolute change in one-way transit by one sixteenth. The TCP example tracks a smoothed round trip and absolute error using the previous estimate. Its raw timer adds the larger of 1 ms and four times the error estimate. RFC 6298 recommends rounding a computed timeout below one second up to one second. This isolates the raw estimator, excluding that floor, retransmission and backoff.',
    experiment:'Remove spikes first. The one-way jitter should remain zero despite a nonzero round trip. Restore spikes and step across the first delayed probe and the next normal one. Compare the immediate deviation with the smoothed trace.',
    rows:[
      ['arrival-variation','Interarrival deviation','Subtracting the send spacing from the receive spacing reveals how much travel time changed between two packets. Here the chart shows the magnitude.','A steady long trip can produce no variation. One absolute value also loses whether a gap grew or shrank.','A single delayed probe creates two deviations, one on the way in and one on return to normal.','Measure consecutive arrival spacing relative to timestamp spacing in matching units. Keep the delay trace fixed and verify that constant transit yields zero deviation.'],
      ['rtp-jitter','RTP jitter estimate','Moving one sixteenth toward each new absolute deviation smooths a noisy series into a less jumpy measure of packet spacing.','A single estimate hides rare extreme gaps. It does not say how many samples missed their playback deadlines.','Inspect the two small increases around a spike. Then watch the estimate decay.','Implement the RFC 3550 interarrival jitter calculation with consistent clock units. Preserve packet order and test constant delay followed by one delayed arrival.'],
      ['smoothed-rtt','Smoothed round trip','Giving a fresh round trip one eighth of the weight keeps older measurements relevant while following changes in travel time.','The filtered value follows a sudden increase slowly. It cannot replace a tail statistic or tell which leg was delayed.','Compare the height of the smoothed response with the jump in the current round trip.','Track a smoothed round-trip estimate from valid samples. Keep raw samples for diagnosis and verify step response and convergence on constant delay.'],
      ['rto-variance','Retransmission timer estimate','Using the recent prediction error adds a larger timing margin on unstable links. It can reduce early retries on a period of slow responses.','An estimate alone omits timer floors, backoff and sample eligibility. Copying this raw value into a sender can trigger needless retries.','Watch the initial margin settle on a stable stream. Restore the spike and inspect the increase.','Track round-trip variation before updating the smoothed round trip. Preserve the protocol’s timer bounds and backoff. Check the first-sample initialization and a later spike against RFC 6298.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,box}=k,rows=m.delayStats(v,n),d=rows.at(-1);
      head(s.title,'Sample  '+n);
      const scale=[200,180,560,1500][v[0]],x=i=>54+i*30.6,y=a=>259-a*135/scale;
      word('0 to '+scale+' ms',30,85,16,ink,650);
      word('One way  '+d.trip+' ms  ·  round trip  '+d.round+' ms',683,85,17,ink,650,'right');
      line([[52,259],[670,259]],'#9baead',2);
      for(let i=0;i<=20;i++){
        if(!(i%4))word(i,x(i),286,15,ink,600,'center');
        if(!rows[i])continue;
        const row=rows[i];
        if(row.trip>v[1])box(x(i)-10,113,20,146,'#eed8b9',3);
        if(i)line([[x(i-1),y(rows[i-1].shown)],[x(i),y(row.shown)]],teal,3);
        k.oval(x(i),y(row.shown),4,4,ink);
      }
      word('Tinted columns mark delayed outbound probes.',30,322,16);
      word('RTP jitter  '+d.jitter.toFixed(1)+'   ·   SRTT  '+d.srtt.toFixed(1)+'   ·   RTTVAR  '+d.variation.toFixed(1)+' ms',30,376,17,ink,650);
      foot(v[0]===3?'Raw value before the timer floor':s.title,d.shown.toFixed(2)+' ms');
      return s.title+' '+d.shown.toFixed(2)+' ms. One way '+d.trip+' ms, round trip '+d.round+' ms.';
    }
  });

  m.lossSignal=([mode,base,extra,gap,threshold],ms)=>{
    const arrival=extra?base+extra:Infinity;
    const later=Array.from({length:6},(_,i)=>base+(i+1)*gap);
    const packet=base+threshold*gap,time=Math.max(later[0],base*9/8);
    const rule=mode===0?packet:time,heard=ms>=arrival,declared=rule<arrival&&ms>=rule;
    return {arrival,later,heard,packet,time,rule,declared,spurious:heard&&declared};
  };
  g.networkLesson({
    group:'Loss or reordering?',start:'packet-threshold',
    question:'A later packet was acknowledged first. How soon is it reasonable to suspect a loss?',
    selector:'Test',choices:['Packet distance','Elapsed time'],
    controls:['Stable round trip/40 160 40/ ms','Extra on first/0 250 5/ ms/Zero removes its acknowledgment for this experiment.','Send spacing/5 35 5/ ms','Packet distance/3 6/ IDs'],
    defaults:[80,45,20,3],last:88,step:.07,label:i=>i*5+' ms',inspect:([,base,extra,gap,threshold])=>Math.max(base+extra,base+gap*threshold)/5,model:m.lossSignal,
    inactive:([mode])=>mode?{4:'The elapsed-time rule uses the round trip, independent of the distance rule.'}:{},
    links:[rfc(9002,'Packet and time thresholds','#section-6.1'),rfc(8085,'Timing and congestion control','#section-3.1')],
    heading:'A gap in feedback is evidence, not proof',
    evidence:'The first packet leaves at zero. Each later packet gets a prompt acknowledgment after the same stable round trip. One test waits for an acknowledged packet a chosen number of IDs ahead. The other requires a later acknowledgment and an age of at least nine eighths of the stable round trip. These are isolated comparisons based on RFC 9002. QUIC combines evidence and also accounts for measurement variation and clock granularity. This example only detects. It does not retransmit.',
    experiment:'At the defaults inspect 100, 125 and 140 ms. The original acknowledgment arrives at 125. Compare which rule already suspected loss. Then set Extra on first to zero and observe a permanent gap.',
    rows:[
      ['packet-threshold','Packet threshold for loss','Seeing several newer packet IDs acknowledged gives reordered traffic some room to arrive before declaring a gap.','When little else is sent, waiting for a distant acknowledgment can take a long time. Extensive reordering can still cause a false alarm.','Vary Send spacing and watch the decision deadline move while the first reply stays fixed.','Detect a missing packet using acknowledged ID distance. Keep actual arrival times available for evaluation. Count false loss declarations under reordering.'],
      ['time-threshold','Time threshold for loss','Once a later packet is acknowledged, comparing the original packet’s age with a round-trip estimate can reveal loss even in a short burst.','An unusually slow original reply may still arrive after the estimate. A missing acknowledgment alone cannot prove that the original data was lost.','Watch the suspect mark at the later of the first newer receipt and the age threshold.','Compare an age-based detector with packet distance using the same acknowledgment trace. Require later feedback, respect clock granularity and check both permanent gaps and late replies.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,ms=n*5,a=m.lossSignal(v,ms);
      head(s.title,ms+' ms');
      const x=t=>151+1.18*t;
      ['First ACK','Later ACKs','Packet rule','Time rule'].forEach((label,i)=>{
        const y=108+68*i;
        word(label,23,y+5,16,i===2+v[0]?teal:ink,i===2+v[0]?700:550);
        line([[151,y],[670,y]],i===2+v[0]?teal:gray,i===2+v[0]?4:2);
      });
      if(a.arrival!==Infinity){
        oval(x(a.arrival),108,9,9,a.heard?teal:paper,teal,2);
        word(a.arrival+' ms',x(a.arrival),86,15,ink,600,'center');
      }else word('No reply',665,95,16,rust,650,'right');
      a.later.forEach(at=>oval(x(at),176,Math.min(7,v[3]*.49),7,ms>=at?ink:paper,ink,1));
      [a.packet,a.time].forEach((at,i)=>{
        const y=244+i*68;
        oval(x(at),y,10,10,at<a.arrival?rust:teal,paper,2);
        word(at+' ms',x(at),y-17,15,ink,650,'center');
      });
      line([[x(ms),96],[x(ms),333]],amber,2);
      word('Red would signal before the first reply. Green allows it to arrive.',26,380,16);
      const verdict=a.spurious?'False alarm confirmed':a.heard?'Original reply received':a.declared?'Loss suspected':'Waiting for evidence';
      foot(verdict,'Test at  '+a.rule+' ms');
      return verdict+'. '+s.title+' test at '+a.rule+' ms.';
    }
  });
})();
