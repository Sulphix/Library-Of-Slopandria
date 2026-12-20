// Deterministic message exchanges. The viewer can scrub every event without a connection.
(() => {
  const g=window.guide,oldTimeline=g.timeline,focus=g.focusTime,blocked=g.inactive;
  const durations={'Clock estimates':660,'Visual correction':1800,'Commands in transit':1600};
  g.timeline=(s,v)=>durations[s.group]?{length:durations[s.group]/1000,step:.01,label:i=>i*10+' ms'}:oldTimeline(s,v);
  g.focusTime=(s,v)=>({'Clock estimates':.55,'Visual correction':.45,'Commands in transit':.84})[s.group]??focus(s,v);
  g.inactive=(s,v)=>{
    if(s.group==='Visual correction'&&!v[0])return {2:'A snap has no smoothing interval.'};
    if(s.group==='Commands in transit'&&v[0]!==1)return {3:'Repeat depth applies to input redundancy.'};
    return blocked(s,v);
  };
  const timeSource=['IETF · RFC 5905 time exchange and offset','https://www.rfc-editor.org/rfc/rfc5905.html#section-8'];
  const sync=['Gaffer on Games · State synchronization','https://www.gafferongames.com/post/state_synchronization/'];
  g.models.timestamps=(up,down,offset,wait)=>{
    const a=0,b=up+offset,c=b+wait,d=up+wait+down;
    const rtt=(d-a)-(c-b),estimate=((b-a)+(c-d))/2;
    return {stamp:[a,b,c,d],rtt,estimate,bias:estimate-offset};
  };
  g.series({
    group:'Clock estimates',question:'Why does half the ping give the wrong travel time?',start:'asymmetry',
    controls:['Outbound/20 180 10/ ms','Return/20 180 10/ ms','Server offset/-80 80 10/ ms','Server work/20 100 10/ ms'],
    defaults:[120,60,30,50],
    links:[timeSource],heading:'Observe four timestamps',
    evidence:'The client stamps departure A and receipt D. The server stamps arrival B and reply C. The network round trip is (D − A) − (C − B). The midpoint estimate for server offset is ((B − A) + (C − D)) ÷ 2. A difference between outbound and return delays biases that estimate by half their difference. This is one sample with fixed clock rates, far simpler than a full time service.',
    experiment:'Set both legs to 90 ms. Change only server work. Then move 30 ms of travel from the return leg to the outbound leg and compare round trip and offset error.',
    rows:[
      ['rtt','Network round trip','Subtracting the time spent on the server separates network travel from processing.','A round trip cannot identify which leg was slow.','Watch the horizontal server segment grow while travel stays fixed.','Log the four timestamps for one simulated ping. Preserve both link delays. Verify that increasing server work leaves the network round trip unchanged.','RTT ping latency'],
      ['offset','Clock offset estimate','Pairing send and receive timestamps estimates how far the server clock is ahead of the client.','The midpoint assumes equal delays in both directions.','Set equal travel times. Compare estimated offset to the known server offset.','Estimate server time from a four-timestamp exchange. Preserve independent clock origins. Check the error with symmetric delays.'],
      ['asymmetry','Asymmetric delay','When packets take longer to reach the server than to return, half the round trip underestimates the outbound delay. The estimated server clock then appears too far ahead.','The real path split is normally unknown. This example reveals it for comparison.','Swap the two delays and look for the sign of the bias to reverse.','Simulate unequal outbound and return delays while keeping total travel fixed. Report clock bias before and after swapping directions.']
    ],
    render(k,s,[m,up,down,offset,wait],t){
      const {head,foot,line,word,box,oval,teal,ink,rust,paper,gold}=k;
      const {stamp,rtt,estimate,bias}=g.models.timestamps(up,down,offset,wait);
      const xs=[0,up,up+wait,up+wait+down].map(n=>138+n*1.1),ys=[124,236,236,124];
      head(s.title,'One exchange · ms');
      for(const [label,y] of [['Client',124],['Server',236]]){
        word(label,25,y+6,18,ink,650);line([[110,y],[678,y]],'#a1aea5',2);
      }
      for(let j=0;j<4;j++){
        const x=xs[j],y=ys[j];
        if(j)line([[xs[j-1],ys[j-1]],[x,y]],j===2?rust:teal,4);
        oval(x,y,6,6,ink);
        word('ABCD'[j]+'  '+stamp[j],x+(j===1?-5:j===2?5:0),y+(j===0||j===3?-21:33),16,ink,650,j===1?'right':j===2?'left':'center');
      }
      const now=Math.min(t*1000,460);
      const y=now<up?124+112*now/up:now<up+wait?236:Math.max(124,236-112*(now-up-wait)/down);
      oval(Math.min(xs[3],138+now*1.1),y,10,10,gold,ink,2);
      [rtt,estimate,bias].forEach((value,i)=>{
        const x=28+222*i;
        box(x,304,208,78,m===i?teal:'#e0e5dd',6);
        word(['Travel','Est. offset','Bias'][i],x+16,330,16,m===i?paper:ink,600);
        word(value+' ms',x+16,364,23,m===i?paper:ink,700);
      });
      foot('Elapsed  '+stamp[3]+' ms','True offset  '+offset+' ms');
    }
  });
  g.models.remaining=(m,amount,scale,age)=>age<0?amount:m===0?0:amount*(m===1?Math.max(0,1-age/scale):Math.pow(.5,age/scale));
  g.series({
    group:'Visual correction',question:'Can the server fix my position without the character popping?',start:'smooth-linear',
    controls:['Correction/20 260 10/ px','Interval/80 700 20/ ms/Duration for linear motion or half-life for exponential decay.','Arrival/100 600 20/ ms'],
    defaults:[170,340,260],
    links:[['Epic · Network smoothing modes','https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/ENetworkSmoothingMode?lang=en-US'],sync],
    heading:'Separate the visual offset from game state',
    evidence:'The authoritative position changes once. The top marker represents the simulation and the lower marker represents the displayed mesh. Linear smoothing removes a fixed distance per unit time. Exponential smoothing removes a constant fraction. The half-life here is a display control, not an engine default.',
    experiment:'Pause after arrival and scrub one interval forward. Compare the remaining offset for each method. Only the displayed marker should differ.',
    rows:[
      ['snap','Snap correction','Moving the display with the simulation removes all disagreement as soon as the update arrives.','Large corrections appear as a pop.','Watch both markers jump on the same tick.','Snap the mesh to a confirmed teleport. Keep the simulation authoritative and verify the displayed offset is zero on arrival.'],
      ['smooth-linear','Linear correction','Removing the visual gap at constant speed gives a predictable finish time.','The abrupt start and stop may look mechanical, especially when updates overlap.','Watch the constant slope and the moment the gap closes.','Spread the same visual correction over a fixed duration. Keep the collision state unchanged. Verify zero visual offset at the deadline.'],
      ['smooth-decay','Exponential correction','A fixed half-life closes large errors quickly and eases the final approach.','The residual never reaches exactly zero without a cutoff.','Step ahead by one interval and check that half the gap remains.','Decay only the visual position error using a time-based half-life. Preserve collision state. Compare residuals at the same timestamps across frame rates.']
    ],
    render(k,s,[m,amount,scale,arrival],t){
      const {head,foot,word,line,oval,ink,rust,teal,gold}=k;
      const ms=t*1000,age=ms-arrival,err=a=>g.models.remaining(m,amount,scale,a);
      head(s.title,'One correction');
      const target=283+amount;
      for(let i=0;i<2;i++){
        const y=98+i*78;
        word(i?'Display':'Simulation',28,y+6,18,ink,650);
        line([[158,y],[680,y]],'#abbdb6',3);
        oval(target,y,17,17,null,ink,2);
        oval(target-(i?err(age):age<0?amount:0),y,13,13,i?rust:teal);
      }
      const x=n=>44+632*n/1800;
      word('Visual correction left to apply',42,234,17,ink,650);
      line([[44,370],[676,370]],ink,2);
      line([[x(arrival),250],[x(arrival),370]],teal,2);
      const path=Array.from({length:181},(_,i)=>[x(10*i),370-err(i*10-arrival)*.42]);
      line(path,rust,4);oval(x(ms),370-err(age)*.42,8,8,gold,ink,2);
      foot(age<0?'Waiting for the update':'Display gap  '+err(age).toFixed(1)+' px','Arrival  '+arrival+' ms');
    }
  });
  g.models.recover=(m,drop,burst,depth)=>{
    const arrival=Array(10).fill(Infinity),payloads=[];
    for(let i=0;i<10;i++){
      const missing=i>=drop-1&&i<drop-1+burst;
      const ids=Array.from({length:m===1?Math.min(depth+1,i+1):1},(_,j)=>i-j);
      payloads.push({ids,missing});
      if(!missing)for(const id of ids)arrival[id]=Math.min(arrival[id],100*i+80);
      else if(m===2)arrival[i]=100*i+340;
    }
    return {arrival,payloads};
  };
  g.series({
    group:'Commands in transit',question:'How can the next packet rescue a missing button press?',start:'redundancy',
    controls:['First lost/1 8','Burst/1 3/ packets','Past inputs/1 4'],
    defaults:[4,2,2],
    links:[sync,['Gaffer on Games · Reliable messages','https://gafferongames.com/post/reliable_ordered_messages/']],
    heading:'Compare the cost of sending an input again',
    evidence:'A command ships every 100 ms and arrives 80 ms later unless dropped. One strategy adds recent command IDs to each new packet. Another resends a lost command after a simulated timeout of 260 ms. Retries always succeed here. The receiver deduplicates IDs. Counts measure command copies, excluding headers, acknowledgments and retransmission costs beyond this single retry.',
    experiment:'Drop two successive packets. Compare one and two past inputs. Move the burst to the end and check what happens when there is no later packet to carry a copy.',
    rows:[
      ['one-shot','Send once','Each press gets one chance to reach the receiver. This keeps the payload small.','A lost press can disappear permanently even if the next position arrives.','Find the gap in the receiver row after the burst.','Simulate a single send per press. Keep the loss schedule fixed. Record exactly which command IDs arrive.'],
      ['redundancy','Input redundancy','Including recent inputs lets a later packet repair a short gap without waiting for a retry.','Long bursts and the end of the stream can leave missing inputs. Copies cost bandwidth.','Raise Past inputs and inspect the stacked copies below each packet.','Bundle a short history with each input packet. Deduplicate command IDs. Compare recovered inputs and payload cost for the same burst.'],
      ['resend','Timeout retransmission','Sending a missing command again after a timeout can repair a gap even after the input stream ends.','A delayed command can miss its simulation deadline. Real senders need feedback and congestion control.','Compare the amber recovery times with the last original send.','Model a bounded retry for unconfirmed commands. Keep sequence numbers stable. Verify late arrival time and exactly-once application in the test.']
    ],
    render(k,s,[m,drop,burst,depth],t){
      const {head,foot,word,box,ink,rust,teal,gold,paper}=k;
      const {arrival,payloads}=g.models.recover(m,drop,burst,depth);
      const now=t*1000;
      head(s.title,'Ten inputs · 100 ms apart');
      word('Sent copies · crossed packets are lost',34,79,18,ink,600);
      word('Earliest arrival in ms',34,284,18,ink,600);
      let copies=0,recovered=0;
      payloads.forEach(({ids,missing},i)=>{
        const x=35+65*i;
        ids.forEach((id,j)=>{
          const y=93+j*31;
          box(x,y,56,28,now<i*100?'#d9ddd9':missing?rust:teal,4);
          word((missing?'× ':'')+(id+1),x+28,y+20,16,now<i*100?ink:paper,700,'center');
        });
        copies+=ids.length+(m===2&&missing?1:0);
        const arrived=arrival[i]<=now;
        if(arrived&&missing)recovered++;
        box(x,303,56,70,arrived?(missing?gold:teal):'#d9ddd9',5);
        const color=arrived&&!missing?paper:ink;
        word('#'+(i+1),x+28,329,15,color,600,'center');
        word(arrived?arrival[i]:'—',x+28,358,16,color,700,'center');
      });
      foot('Recovered  '+recovered+' of '+burst,'Total copies  '+copies);
    }
  });
})();
