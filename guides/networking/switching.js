// Three separate meanings of switching. These are deterministic teaching traces,
// not OS predictions, transport implementations or measured network traffic.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber,ruler}=g.netInk;
  const android=['Android Developers · Changes to the default network','https://developer.android.com/develop/connectivity/network-ops/reading-network-state'];
  const mobility=['IETF RFC 3753 · Handover terminology','https://www.rfc-editor.org/rfc/rfc3753.html#section-4.3'];
  const quic=['IETF RFC 9000 · Connection migration','https://www.rfc-editor.org/rfc/rfc9000.html#section-9'];
  const validation=['IETF RFC 9000 · Path validation','https://www.rfc-editor.org/rfc/rfc9000.html#section-8.2'];
  const ms=n=>n*25+' ms';
  m.handover=([mode,loss,setup,rtt],tick)=>{
    // Preparation can start at 200 ms. The break-first client waits for loss.
    const start=mode===0?loss:200;
    const link=start+setup,ready=link+rtt*(mode===2?1:2),now=tick*25;
    const cut=Math.min(loss,ready),gap=ready-cut;
    const path=now<cut?'Wi-Fi':now<ready?'Waiting':'Cellular';
    const missing=[];
    for(let i=0;i<32;i++)if(i*50>=cut&&i*50<ready)missing.push(i);
    return {start,link,ready,cut,gap,path,missing,now};
  };
  g.networkLesson({
    group:'Network switching',question:'Can I switch from Wi-Fi to mobile data without dropping out of a match?',
    selector:'Handover',choices:['Break first','Prepare early','Migrate QUIC'],
    controls:['Wi-Fi ends/300 800 25/ ms','Radio setup/50 400 25/ ms','Round trip/25 200 25/ ms'],
    defaults:[650,225,150],last:64,step:.12,label:ms,inspect:26,model:m.handover,
    links:[android,mobility,quic,validation],
    heading:'A new default route and a usable game connection are different events',
    evidence:'Android can change the default network for new connections while previous connections still exist. A path change need not move an existing socket. In this synthetic match the phone may start cellular setup at 200 ms. A replacement game connection takes two round trips after setup by design. The migration example assumes a confirmed QUIC connection, permission to migrate, available connection IDs and a successful path check. Our app waits one round trip for validation before sending game updates. QUIC does not impose this exact timing. Each mark is one send opportunity, spaced 50 ms apart. A gap does not by itself prove a lost input or a disconnected session.',
    experiment:'Set Wi-Fi loss to 650 ms, setup to 225 ms and round trip to 150 ms. Compare the three policies. Expect gaps of 525, 75 and 0 ms. Move Wi-Fi loss to 300 ms to make even migration miss the deadline.',
    rows:[
      ['break-before-make','Break-before-make handover','The client waits until the old connection ends before it starts a new one. Only one path needs to be active at a time.','The player waits for both setup and reconnection. A long pause may exceed the server’s rejoin window.','Look for the empty stretch after the last Wi-Fi send.','Model a Wi-Fi to mobile data handoff that starts after loss. Preserve the player identity and input timeline. Check how long it takes to send the next update and whether rejoin expires.','network switching wifi to cellular mobile internet network change handoff'],
      ['make-before-break','Make-before-break handover','Preparing cellular service while Wi-Fi still works hides some or all of the setup time. The old path carries play until the new one is ready or Wi-Fi fails.','The device must allow overlap. An early start still leaves a gap if the old path disappears too soon.','Compare the end of the orange setup band with the Wi-Fi cutoff.','Prepare the alternate connection early where supported. Preserve one player session and switch once ready. Test both sides of the Wi-Fi loss deadline and check for duplicated actions.','seamless network switching switching networks wifi cellular handoff mobile data failover'],
      ['connection-migration','QUIC connection migration','A connection ID lets the peer associate traffic from a new address with an existing connection. A path challenge and response can check reachability.','A peer may disable active migration. A blocked or slow new path can still interrupt play. The game server itself has not changed.','The short check band replaces the longer reconnect band. Look for an uninterrupted send row.','Compare QUIC migration with reconnecting to the same server after a Wi-Fi change. Preserve session and command IDs. Verify continuity after validation and test fallback when migration is unavailable.','network switching switch networks connection handoff IP address changes wifi mobile data seamless gameplay']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k;
      const r=m.handover(v,n),x=t=>170+t*510/1600;
      head(s.title,ms(n));
      const row=(y,label)=>{word(label,26,y+20,16,ink,650,'left',136);box(170,y,510,30,gray,5)};
      const band=(y,a,b,c)=>box(x(a),y,x(b)-x(a),30,c,4);
      row(89,'Wi-Fi available');band(89,0,v[1],teal);
      row(137,'Cellular setup');band(137,r.start,r.link,amber);
      row(185,v[0]===2?'Check path':'Reconnect');band(185,r.link,r.ready,rust);
      row(233,'Active path');band(233,0,r.cut,teal);band(233,r.ready,1600,ink);
      if(r.gap)band(233,r.cut,r.ready,rust);
      word('Send every 50 ms',26,301,15,ink,650,'left',138);
      for(let i=0;i<32;i++){
        const skip=r.missing.includes(i);
        box(x(50*i),280,13,26,skip?rust:50*i<r.cut?teal:ink,2);
        if(skip)word('×',x(50*i)+6.5,299,14,paper,700,'center');
      }
      line([[x(r.now),76],[x(r.now),318]],ink,2);
      ruler(k,170,365,510,n,64,[[0,'0'],[16,'400'],[32,'800'],[48,'1200'],[64,'1600 ms']]);
      tile(k,26,329,120,r.path,r.path==='Waiting'?rust:ink);
      foot('Gap  '+r.gap+' ms',r.missing.length+' missed sends');
      return ms(n)+'. '+r.path+'. New path ready at '+r.ready+' ms. Total gap '+r.gap+' ms, '+r.missing.length+' missed send opportunities.';
    }
  });

  // PC A uses port 1. B uses port 2. B's last frame is the only lesson
  // about B in this window. A's outgoing requests cannot refresh B's entry.
  m.ethernet=([mode,ports,lastSeen,life],n)=>{
    const seen=n>=lastSeen;
    const age=seen?n-lastSeen:null;
    const known=mode>0&&seen&&(mode===1||age<life);
    const outputs=known?[2]:Array.from({length:ports-1},(_,i)=>i+2);
    return {known,age,outputs,expired:mode===2&&seen&&!known};
  };
  g.networkLesson({
    group:'Ethernet switching',question:'Why does a switch send the same Ethernet frame to several ports?',
    selector:'Forwarding',choices:['Unknown destination','Learn source','Age out entries'],
    controls:['Ports in VLAN/3 6/ ports','B last sent/1 7/ s','Entry lifetime/2 12/ s'],
    defaults:[5,3,6],last:18,step:.48,inspect:6,model:m.ethernet,
    inactive:([mode])=>mode===2?{}:{3:'Only the aging experiment expires learned entries during the trace.'},
    links:[['Juniper · Bridging, learning and VLANs','https://www.juniper.net/documentation/us/en/software/junos/multicast-l2/topics/topic-map/bridging-and-vlans.html'],
      ['Cisco · Unicast flooding in switched networks','https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6000-series-switches/23563-143.html'],
      ['Juniper · MAC table aging','https://www.juniper.net/documentation/us/en/software/junos/multicast-l2/topics/topic-map/mac-table-aging.html']],
    heading:'Learn the source port, then look up the destination',
    evidence:'Each second A sends a unicast frame to B. B sends one frame just before the marked request. A learning bridge can associate its source MAC address with port 2 in this VLAN. If no entry exists, our switch floods to all other forwarding ports in that VLAN. This trace isolates B’s entry and assumes one access VLAN per port, no blocked ports, no flood suppression and no loops. The first mode suppresses learning. The second keeps the entry for the trace. The third expires it at the chosen age. Timer values are illustrative seconds.',
    experiment:'Inspect second 6 with five ports. Compare four outgoing copies with one. Scrub to second 9 and check whether the entry expires. Reduce the VLAN size and count copies again.',
    rows:[
      ['unknown-unicast','Unknown unicast flooding','When a switch lacks a destination entry, sending copies to eligible ports can still reach B. The incoming port is excluded.','Every extra copy consumes capacity. A unicast frame keeps its destination address even when the switch floods it.','Follow the branches from A. Gray ports outside this VLAN stay quiet.','Show unknown unicast forwarding on a small Ethernet LAN. Preserve B’s address. Verify that copies leave every eligible port except the ingress and none leave unrelated VLANs.','ethernet switch network switching VLAN flooding'],
      ['mac-learning','MAC address learning','The switch records the port where a source address arrived. After B speaks, a later frame for B needs only one outgoing copy.','Traffic going to B alone cannot teach the switch where B lives. An old mapping can stop being useful if B moves.','Scrub across B’s first frame. Watch the forwarding table fill and the branches collapse.','Animate a learning Ethernet switch. Preserve port membership and destination. Compare the egress set immediately before and after B transmits and verify the learned port.','network switching network switch layer 2 ethernet bridge MAC table forwarding learning LAN'],
      ['mac-aging','MAC table aging','Expiring an unused source entry prevents a switch from keeping stale locations indefinitely. The next unknown destination is flooded again.','A short timer causes extra flooding for quiet devices. Actual aging schedules vary.','A keeps sending to B, yet the age of B’s entry increases until the row disappears.','Age the forwarding database from the last frame sent by B. Keep A’s requests steady. Check the last learned frame, the expiry tick and the resulting VLAN flood.','network switch expiration aging ethernet learning']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k;
      const r=m.ethernet(v,n);
      head(s.title,'Second '+n);
      tile(k,30,160,103,'A  ·  1',ink);
      line([[133,179],[215,179]],ink,4);
      word('A → B',173,165,15,ink,600,'center');
      box(215,97,195,166,ink,12);
      word('Ethernet switch',312,126,19,paper,700,'center');
      word('B in this VLAN',312,162,15,gray,500,'center');
      tile(k,233,174,159,r.known?'Port 2':r.expired?'Expired':'Unknown',r.known?teal:rust);
      word(v[1]+' member ports',312,241,15,paper,500,'center');
      for(let j=2;j<=6;j++){
        const y=95+46*(j-2),out=r.outputs.includes(j),member=j<=v[1];
        const color=out?(j===2?teal:rust):gray;
        line([[410,125+(j-2)*27],[450,125+(j-2)*27],[498,y],[538,y]],color,out?4:2);
        tile(k,538,y-17,145,(j===2?'B  ·  ':'Port ')+j+(member?(out?'  ←':''):'  ·  other'),color,out?paper:ink,34);
      }
      word('B sends at '+v[2]+' s',31,302,16,ink,600,'left');
      word(r.age===null?'No frame from B yet':'Last source frame '+r.age+' s ago',31,330,16,ink,500,'left');
      if(v[0]===2)word('Lifetime '+v[3]+' s',31,358,16,ink,500,'left');
      ruler(k,330,360,338,n,18,[[0,'0 s'],[9,'9 s'],[18,'18 s']]);
      foot(r.known?'Known destination':'Flood in VLAN',r.outputs.length+' outgoing '+(r.known?'copy':'copies'));
      return 'At second '+n+' B is '+(r.known?'known on port 2':r.expired?'expired':'unknown')+'. Frame leaves on '+r.outputs.join(', ')+'.';
    }
  });

  m.multiplex=([policy,burst,period,capacity],n)=>{
    const queue=[],trace=[];
    let sent=0,lost=0,worst=0,total=0;
    for(let i=0;i<24;i++){
      const incoming=(i%8===0?'A'.repeat(burst):'')+(i%period===1?'B':'');
      total+=incoming.length;
      let drops=0;
      for(const src of incoming){
        if(queue.length<capacity)queue.push({src,at:i});
        else drops++;
      }
      const turn=i%2?'B':'A';
      const index=policy===1?(queue.length?0:-1):queue.findIndex(p=>p.src===turn);
      const packet=index>=0?queue.splice(index,1)[0]:policy===2?queue.shift():null;
      if(i<=n){
        lost+=drops;
        if(packet){sent++;worst=Math.max(worst,i-packet.at)}
      }
      trace.push({incoming,drops,turn,packet,waiting:queue.map(p=>p.src).join('')});
    }
    return {trace,now:trace[n],sent,lost,worst,total};
  };
  g.networkLesson({
    group:'Packet switching',question:'Why does a short upload make the next game update wait?',
    selector:'Link policy',choices:['Reserved slots','Single queue','Borrow idle slots'],
    controls:['Burst from A/2 8/ packets','B interval/2 7/ slots','Queue space/2 12/ packets'],
    defaults:[6,4,8],last:23,step:.32,label:i=>'Slot '+i,inspect:7,model:m.multiplex,
    links:[['Princeton COS 461 · Circuit and datagram switching','https://www.cs.princeton.edu/courses/archive/spr23/cos461/lectures/lec03-network.pdf'],
      ['Peterson and Davie · Sharing network resources','https://book.systemsapproach.org/foundation/requirements.html'],
      ['IETF RFC 7567 · Tail drop and queue management','https://www.rfc-editor.org/rfc/rfc7567.html#section-2.1']],
    heading:'One link can serve only one of these equal packets per slot',
    evidence:'A uploads a burst every eight slots. B sends one update starting at slot 1. Both enter a finite shared buffer before service, A first on ties. Arrivals that do not fit are dropped. Reserved turns model the fixed allocation idea of a time-division circuit at one bottleneck. They do not simulate circuit setup. A first-in first-out packet scheduler instead takes the oldest queued packet. Our third policy keeps alternating preferences but lends an unused turn. Packet switching permits many scheduling rules. Slot lengths and traffic are invented.',
    experiment:'At slot 7, compare idle turns and B’s wait under the three policies. Raise the burst and lower queue space. Count packets sent, dropped and left in the queue. An idle turn can coexist with a backlog under fixed allocation.',
    rows:[
      ['reserved-slots','Circuit switching and fixed slots','Giving each stream predictable turns isolates its service opportunities from competing bursts.','A reserved turn can go unused while the other stream waits. The shared input buffer here can still overflow.','Compare the reserved row with the output row. A dash means no transmission.','Reserve alternating turns for two equal-sized streams. Preserve the arrival trace and link rate. Verify that unused B slots stay idle even while A waits.','circuit switching time division multiplexing network switching'],
      ['packet-switching','Packet switching and shared queues','A busy sender can use the whole output link when the other is quiet. Queuing lets packets from different sources share a link.','A burst at the front delays later inputs. A full buffer can discard a new packet.','Look at where the first B arrives and the slot where it finally leaves.','Share one output link with a finite FIFO queue. Keep the two arrival traces and packet size fixed. Measure waiting time, idle slots and tail drops under bursts.','network switching packet switching statistical multiplexing congestion tail drop FIFO'],
      ['slot-borrowing','Borrowing idle slots','If the preferred source has nothing queued, another source can use that turn. A later update can still get its next preferred turn.','This policy changes service order across sources. It cannot deliver more packets than there are slots.','Find an A output in a B turn, then check whether the next waiting B gets its turn.','Use alternating preferences with borrowing on an idle turn. Preserve FIFO order within each stream. Check utilization and delay against fixed slots and one shared FIFO.','network packet switching scheduling work conserving multiplexing']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k;
      const r=m.multiplex(v,n),column=i=>151+i*22;
      head(s.title,'Slot '+n);
      ['Arrivals','Preference','Output','Waiting','Dropped'].forEach((a,i)=>word(a,26,112+i*46,16,ink,650,'left'));
      r.trace.forEach(({incoming,drops,turn,packet,waiting},i)=>{
        const x=column(i);
        if(i===n)box(x-1,79,22,227,'#efca84',5);
        const row=(j,text,c)=>tile(k,x,90+46*j,20,text,c,c===gray?ink:paper,32,14);
        // A is teal and B is rust throughout. Mark simultaneous arrivals with a plus.
        const hasB=incoming.includes('B');
        const a=incoming.length-Number(hasB);
        row(0,a|| (hasB?'B':'·'),a?teal:hasB?rust:gray);
        if(a&&hasB)word('+B',x+10,86,11,rust,700,'center');
        row(1,v[0]===1?'·':turn,gray);
        row(2,packet?.src||'–',!packet?gray:packet.src==='A'?teal:rust);
        row(3,waiting.length,gray);
        row(4,drops||'·',drops?amber:gray);
      });
      word('Queue after slot '+n,26,346,15,ink,650,'left');
      word('Teal numbers count uploads from A. Each B is one game update.',26,384,15,ink,500,'left');
      for(let j=0;j<v[3];j++){
        const src=r.now.waiting[j];
        tile(k,199+39*j,322,35,src||'·',!src?gray:src==='A'?teal:rust,src?paper:ink,33);
      }
      foot(r.sent+' sent · '+r.lost+' dropped','Longest served wait  '+r.worst+' slots');
      return 'Through slot '+n+', '+r.sent+' sent, '+r.lost+' dropped. Queue '+(r.now.waiting||'empty')+'. Longest completed wait '+r.worst+' slots.';
    }
  });
  // A phone changing paths and a device forwarding frames are different questions.
  g.keywords([],{'make-before-break':'network switching','mac-learning':'network switch'});
})();
