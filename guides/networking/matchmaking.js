// A ticket, a team and a server placement are different decisions.
// Each experiment replays a small fixed pool, without calling a live service.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber,ruler}=g.netInk;
  const aws='https://docs.aws.amazon.com/gameliftservers/latest/';
  const playfab='https://learn.microsoft.com/en-us/gaming/playfab/multiplayer/matchmaking/';
  const matching=['PlayFab · Ticket filtering and team constraints',playfab+'how-matchmaking-works'];
  const options=['Amazon GameLift · Acceptance and backfill',aws+'flexmatchguide/match-configuration-options.html'];

  m.ticketPool=([mode,base,wait,growth],now)=>{
    const trials=[[0,10,false],[0,155,true],[6,112,true],[12,70,true],[24,24,true]];
    const pool=trials.map(([arrival,gap,build],i)=>{
      const first=Array.from({length:31},(_,i)=>i).find(t=>t>=arrival&&build&&gap<=limit(t));
      function limit(t){
        const age=[0,t,t-arrival,t-arrival/2][mode];
        return base+Math.max(0,Math.floor(age/wait))*growth;
      }
      return {id:'ABCDE'[i],arrival,gap,build,first,limit:limit(now),ready:first<=now};
    });
    const first=pool.filter(x=>x.ready).sort((a,b)=>a.first-b.first||a.gap-b.gap)[0];
    return {pool,first};
  };
  g.networkLesson({
    group:'Finding an opponent',start:'expand-oldest',
    question:'Why do opponents get less evenly matched after a long queue?',
    selector:'Use the age of',choices:['Neither ticket','Oldest ticket','Newest ticket','Both on average'],
    controls:['Opening gap/15 130 5/ pts/Maximum difference in rating.','Widen every/3 12/ s','Add each time/15 85 5/ pts'],
    defaults:[35,7,45],last:30,inspect:16,model:m.ticketPool,
    inactive:([mode])=>mode?{}:{2:'A fixed window never widens.',3:'Choose a ticket age to widen the search.'},
    links:[matching,['Unity · Age types for relaxing a rule','https://docs.unity.com/en-us/mps-sdk/matchmaking/rule-relaxations'],
      ['Amazon GameLift · Expanding a skill range',aws+'flexmatchguide/match-rulesets-components-expansion.html']],
    heading:'Which clock widens the search?',
    evidence:'A ticket records a request to play. Our ticket enters at second zero. A through E have fixed arrival times and rating gaps. Build compatibility stays mandatory. Unity describes oldest, youngest and average ticket ages for relaxing rules. The example uses those ages in a simple two-ticket test, adding points at whole intervals. Each row runs independently so you can also see later options. The first possible match wins, with smaller gaps breaking ties.',
    experiment:'At the defaults inspect second 16. Compare the first match using the oldest and newest tickets. Check that A stays blocked even with a wide gap limit. Then lower the opening gap enough to miss E with a fixed window.',
    rows:[
      ['fixed-skill-window','Fixed skill window','A hard limit keeps opponents close in rating regardless of how long they have waited.','A small or uneven queue may never produce a compatible opponent.','Watch E arrive at second 24 with a 24-point gap.','Apply a maximum skill difference in the duel queue. Preserve build compatibility and verify eligibility just below, at and above the threshold.'],
      ['expand-oldest','Oldest-ticket expansion','The person waiting longest can widen the search for both players. A new arrival can qualify immediately.','A newcomer may enter a much wider match than their own wait would justify.','Compare D’s rating gap with the allowed limit at its arrival.','Relax the rating range in steps using the older ticket. Keep hard constraints unchanged. Test a new arrival immediately before and after the threshold.'],
      ['expand-newest','Newest-ticket expansion','Waiting for the newest ticket to age prevents a fresh arrival from immediately inheriting a broad search.','Frequent late additions can keep a proposed group at strict limits for a long time.','Follow D from second 12 until its own first expansion.','Use the youngest ticket in each candidate group to age the skill range. Preserve compatibility filters. Compare wait and skill gaps against oldest-ticket expansion.'],
      ['expand-average','Mean ticket age','The average gives both waits a say. A fresh arrival reduces the age used to pick the search range.','The average hides individual waits. Expansion still occurs in jumps at the chosen thresholds.','Check C at seconds 16 and 17. Its mean wait reaches 14 seconds.','Use the mean ticket age to relax the same skill filter. Preserve individual timestamps. Verify the transition with one long wait and one late arrival.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot}=k;
      const {pool,first}=m.ticketPool(v,n);
      head(s.title,'Queue time  '+n+' s');
      ['ID','Arrives','Skill gap','Allowed','Current result'].forEach((a,i)=>word(a,[54,144,264,390,558][i],84,16,ink,650,'center'));
      pool.forEach(({id,arrival,gap,limit,ready,build},i)=>{
        const y=120+44*i,here=n>=arrival;
        word(id,54,y,20,ink,700,'center');
        word(arrival+' s',144,y,18,ink,550,'center');
        word(gap,264,y,18,ink,550,'center');
        word(here?limit:'—',390,y,18,ready?teal:ink,650,'center');
        tile(k,464,y-23,194,!here?'Not here yet':!build?'Wrong build':ready?(first.id===id?'First match':'Also eligible'):'Too far apart',
          !here?gray:!build?rust:ready?teal:amber,!here?ink:paper,33);
      });
      ruler(k,57,382,604,n,30,[[0,'0 s'],[6,'C'],[12,'D'],[24,'E'],[30,'30 s']]);
      const verdict=first?'First match  '+first.id+' at '+first.first+' s':'Still searching';
      foot(verdict,first?'Gap  '+first.gap+' points':'Candidates  '+pool.filter(x=>x.arrival<=n).length);
      return verdict+(first?' with a '+first.gap+'-point gap.':'.')+' Eligible so far  '+(pool.filter(x=>x.ready).map(x=>x.id).join(', ')||'none')+'.';
    }
  });

  // Fix A on the left. A set of three other players gives one of C(7,3)
  // distinct partitions. Order by bit mask for a stable, replayable scan.
  m.draft=([mode,a,h],tested)=>{
    const scores=[a,1430,1630,1710,1270,1290,1530,h];
    const splits=[];
    for(let bits=1;bits<256;bits+=2){
      const side=scores.map((_,i)=>Boolean(bits&(1<<i)));
      if(side.filter(Boolean).length!==4)continue;
      const grouped=side[1]&&side[5]===side[6];
      const mirror=grouped&&!side[5],roles=mirror&&side[2]!==side[7];
      const legal=[true,grouped,mirror,roles][mode];
      const means=[true,false].map(t=>scores.reduce((sum,n,i)=>sum+(side[i]===t?n:0),0)/4);
      splits.push({side,legal,means,diff:Math.abs(means[0]-means[1])});
    }
    const seen=splits.slice(0,tested),valid=seen.filter(r=>r.legal);
    const best=valid.reduce((top,r)=>!top||r.diff<top.diff?r:top,undefined);
    return {scores,splits,valid,best,row:best||seen.at(-1)};
  };
  g.networkLesson({
    group:'Building teams',start:'party-ticket',question:'Can friends stay together without stacking one side?',
    selector:'Protect',choices:['Skill only','Keep duos','One duo each','Duo and medic each'],
    controls:['Player A/1200 1800 10/ pts','Player H/1200 1800 10/ pts'],
    defaults:[1750,1230],last:34,step:.15,label:i=>'Split '+(i+1),inspect:34,model:m.draft,
    links:[matching,['PlayFab · Players on one ticket stay together',playfab+'config-examples'],
      ['PlayFab · Ticket size and team validation',playfab+'rule-weights'],
      ['Amazon GameLift · Example role quotas',aws+'flexmatchguide/match-examples-3.html']],
    heading:'Constrain first, then minimize the difference',
    evidence:'Eight players can form two groups of four in 35 distinct ways if swapping team names counts as the same split. This small solver tries all 35. A and B booked together, as did F and G. C and H are medics. Each option adds a hard requirement before choosing the smallest difference between team means. If nothing fits yet, the last attempted split appears. This is an exhaustive illustration, not a reconstruction of a commercial matchmaker.',
    experiment:'Compare the final split for each constraint. Count valid options and note how much average skill balance you spend to keep the duos intact and then to give each team a medic.',
    rows:[
      ['skill-balance','Team skill balance','Two teams can have nearly identical average ratings even with several very strong and very new players.','A close average can mask a lopsided role matchup and split friends across teams.','Read the mean gap, then locate A and B.','Minimize the difference between average ratings for two equal teams. Keep the candidate pool fixed. Check every possible split of a small example.'],
      ['party-ticket','Party tickets','Putting friends on one matchmaking ticket lets the solver keep them together while moving individual players around them.','A large party removes many possible splits. Both duos can still end up on one team.','Look for the two pairs marked I and II and compare the number of legal splits.','Treat each party as indivisible while keeping team size fixed. Verify no party splits, then compare the best achievable team averages.'],
      ['party-parity','Party size parity','Matching one duo against another gives both sides the same number of premade teammates.','Identical party size says little about coordination or how often a group plays together.','Check which team gets each duo and whether both medics land together.','Match the distribution of premade group sizes. Keep parties intact. Compare the legal roster count and rating gap with the unconstrained draft.'],
      ['role-quota','Team role quotas','Requiring one medic per side removes otherwise balanced teams that lack a necessary role.','An undersupplied role can halt the queue. Declared roles may also differ from actual play.','Find C and H, then compare the legal count against one duo each.','Reserve one medic for each team alongside the party rules. Preserve team sizes and return no match if a role is missing. Test the shortage explicitly.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k;
      const {scores,splits,valid,best,row}=m.draft(v,n+1);
      const names='ABCDEFGH',tags=['Duo I','Duo I','Medic','Solo','Solo','Duo II','Duo II','Medic'];
      head(s.title,(n+1)+' of 35 splits tried');
      const groups=[];
      for(let j=0;j<2;j++){
        const color=j?rust:teal,x=29+340*j;
        word(j?'Ochre':'Jade',x,85,19,color,700);
        word('Mean '+row.means[j],x+312,85,17,ink,600,'right');
        const ids=scores.map((_,i)=>i).filter(i=>row.side[i]===!j);
        groups.push(ids.map(i=>names[i]).join(''));
        ids.forEach((i,u)=>{
          const y=98+48*u;
          box(x,y,312,43,'#fffcf6',6);
          tile(k,x,y,49,names[i],color,paper,43,20);
          word(tags[i],x+67,y+28,17,ink,600);
          word(scores[i],x+294,y+28,18,color,700,'right');
        });
      }
      word('Splits · green meets all rules, outlined is best so far.',29,326,16,ink,600);
      splits.forEach((r,i)=>box(29+i*18.9,346,15,32,i>n?gray:r.legal?teal:rust,3,best===r?ink:null,3));
      const verdict=best?'Best mean gap  '+best.diff:'No valid split yet';
      foot(verdict,valid.length+' legal so far');
      return (best?'Best so far  ':'Attempt  ')+groups.join(' versus ')+'. '+verdict+'. '+g.netInk.count(valid.length,'valid split')+'.';
    }
  });


  m.placement=([mode,west,east,cap],ms)=>{
    const routes=[[20,25,35,west],[62,68,72,89],[50,54,70,east]];
    const choices=routes.map((rtt,id)=>{
      const mean=rtt.reduce((a,b)=>a+b)/rtt.length,peak=Math.max(...rtt);
      return {id,rtt,mean,peak,valid:mode!==2||peak<=cap};
    });
    const ready=choices.every(r=>r.peak<=ms);
    const decision=choices.filter(r=>r.valid).sort((a,b)=>
      (mode===1?a.peak-b.peak:0)||a.mean-b.mean||a.id-b.id)[0];
    return {choices,ready,decision:ready?decision:undefined};
  };
  g.networkLesson({
    group:'Server placement',question:'Why do three friends get good ping while the fourth always lags?',start:'latency-cap',
    selector:'Placement goal',choices:['Lowest mean','Lowest peak','Mean within cap'],
    controls:['West to D/30 200 5/ ms','East to D/30 200 5/ ms','Player ceiling/60 200 5/ ms/Reject a region if anyone exceeds this round trip.'],
    defaults:[160,105,115],last:50,step:.12,label:i=>i*5+' ms',inspect:40,model:m.placement,
    inactive:([mode])=>mode===2?{}:{3:'Choose Mean within cap to reject high latency.'},
    links:[['Amazon GameLift · Placement with a group of latency reports',aws+'apireference/API_StartGameSessionPlacement.html'],
      ['Amazon GameLift · Capping per-player latency',aws+'developerguide/queues-design-latency.html']],
    heading:'The best average can hide a slow connection',
    evidence:'Each row is a candidate region. Four players send probes at the same time. The exercise waits for all 12 round trips. GameLift documents ordering regions by average latency and filtering by per-player limits. A third policy here minimizes the largest measurement. Each region has room. Real placement must also consider capacity, sampling noise, loss and player movement between networks.',
    experiment:'At the final reading compare all three goals. Then lower the ceiling below 89 ms with the other settings unchanged. The capped search should have no valid region.',
    rows:[
      ['mean-latency','Lowest average ping','Choosing the lowest mean minimizes total measured delay across players who count equally.','One very slow route can hide behind several fast connections.','Compare the West mean with D’s individual round trip.','Choose the lowest average round trip across the whole party. Keep the candidate regions fixed and also report the slowest route.'],
      ['minimax-latency','Minimize the worst ping','Comparing the slowest trip to each region protects the player with the longest delay.','A small gain for one person can come at considerable cost to several others.','Compare the Peak column first and use Mean to break ties.','Select the region with the smallest maximum measured delay. Keep the party together and compare average and worst ping with mean-only placement.'],
      ['latency-cap','Per-player latency cap','Rejecting a region as soon as one player exceeds a ceiling protects every admitted participant. The survivors still compete on average.','A tight ceiling can rule out every shared region. The game needs a clear fallback or wait state.','Lower the ceiling below every peak and look for the empty selection.','Check each player’s reported delay against a shared ceiling before ranking by average. Preserve the party, report excluded locations and test the no-region case.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,ms=n*5;
      const {choices,ready,decision}=m.placement(v,ms);
      head(s.title,'Probe time  '+ms+' ms');
      const labels=['West','Central','East'];
      ['Region','A','B','C','D','Mean','Peak'].forEach((a,i)=>word(a,[79,174,257,340,423,544,638][i],87,17,ink,700,'center'));
      choices.forEach(({rtt,mean,peak,id,valid})=>{
        const y=144+78*id,done=peak<=ms,picked=decision?.id===id;
        box(26,y-40,668,69,picked?'#d8ebe4':'#fffcf6',8,picked?teal:null,2);
        word(labels[id],79,y+2,18,picked?teal:ink,700,'center');
        rtt.forEach((value,i)=>{
          const x=174+83*i,arrived=value<=ms,over=v[0]===2&&value>v[3];
          word(arrived?value:'…',x,y-4,17,arrived&&over?rust:ink,600,'center');
          box(x-32,y+9,64,6,gray,3);
          box(x-32,y+9,64*Math.min(ms,value)/200,6,!arrived?k.gold:over?rust:teal,3);
        });
        word(done?mean.toFixed(1):'—',544,y+3,18,picked?teal:ink,650,'center');
        tile(k,602,y-24,72,done?peak:'—',done?!valid?rust:picked?teal:ink:gray,done?paper:ink,40);
      });
      const chosen=!ready?'Waiting for all 12 replies':decision?'Place in '+labels[decision.id]:'No region fits';
      word(v[0]===2?'Red exceeds '+v[3]+' ms. Compare the remaining means.':'Bars share a 200 ms scale. Gold means the probe is still out.',33,379,17,ink,600);
      foot(chosen,decision?'Peak  '+decision.peak+' ms':ready?'Still in queue':'Probing');
      return chosen+(decision?' with a '+decision.mean.toFixed(1)+' ms mean and a '+decision.peak+' ms maximum.':'.');
    }
  });

  m.invitation=([mode,last,deadline,fill],now)=>{
    const times=[1,2,3,last];
    const missed=last>deadline,complete=Math.max(...times);
    const start=mode===0?0:missed?mode===1?Infinity:deadline:complete;
    const substitute=mode===2&&missed?deadline+fill:Infinity;
    const fail=mode===1&&missed&&now>=deadline;
    const slots=times.map((time,i)=>{
      if(fail)return i===3?'Expired':'Requeued';
      if(mode===2&&i===3&&missed&&now>=deadline)return now>=substitute?'E joined':'Open seat';
      return now>=time?'Joined':mode===0?'Loading':'Pending';
    });
    return {slots,start,substitute,fail,started:now>=start,joined:slots.filter(s=>s==='Joined'||s==='E joined').length};
  };
  g.networkLesson({
    group:'Proposals and vacancies',start:'ready-check',
    question:'Why does a match appear and then send everyone back to the queue?',
    selector:'Launch policy',choices:['Assign now','Require all','Start short and fill'],
    controls:['D responds after/3 14/ s','Response limit/4 12/ s','Replacement takes/1 8/ s'],
    defaults:[10,7,5],last:23,step:.28,inspect:([mode,,deadline])=>mode?deadline:4,model:m.invitation,
    inactive:([mode,last,deadline])=>({
      ...(!mode?{2:'Direct assignment has no acceptance deadline.'}:{}),
      ...(mode!==2||last<=deadline?{3:'Choose Start short and fill, then make D miss the deadline.'}:{})
    }),
    links:[options,['PlayFab · Server backfill tickets','https://learn.microsoft.com/en-us/xbox/playfab/multiplayer/matchmaking/backfill-tickets'],
      ['Amazon GameLift · Stages in a match',aws+'flexmatchguide/gamelift-match-howitworks.html']],
    heading:'A proposal differs from an occupied seat',
    evidence:'Each player has a separate ticket and responds once. A through C need one, two and three seconds. Here a reply at the limit counts, and a response is enough to mark the seat occupied. A ready check models the FlexMatch behavior of returning accepted tickets to the pool if another fails. The alternative launches with three and requests a new player for the unfilled seat. Replacement delay is a chosen example, with no connection failures.',
    experiment:'Set D to the response limit, then one second beyond. Pause at the deadline in all three policies and count who is seated, who is back in the pool and who can still join later.',
    rows:[
      ['direct-assignment','Direct match assignment','Starting immediately removes a confirmation round. Each reserved player can enter when ready.','The session can start empty and spend part of its running time short of players.','Watch the match start before the last person responds.','Assign a session without an acceptance round. Preserve the roster and measure launch time separately from the time all players are present.'],
      ['ready-check','Match ready check','Requiring every player to accept reveals absent players before launching the session.','One missed deadline can undo an otherwise complete proposal. Returning every ticket can put the absent player right back into the queue.','At the deadline look for three requeued tickets and one expired ticket.','Require player acceptance before session placement. Preserve party boundaries, return accepted tickets on timeout and check exact-deadline behavior.'],
      ['backfill','Match backfill','An already running session can advertise an unfilled place to the matchmaker. The other players keep their spots.','A replacement may arrive after an important event. A late original reply must not claim the same place.','Find the gap between D’s expiry and E’s arrival.','Launch once the minimum roster has accepted. Keep current assignments, request one compatible replacement and verify a late original reply cannot overfill the session.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line}=k;
      const state=m.invitation(v,n);
      head(s.title,'Proposal age  '+n+' s');
      const x=a=>148+16*a;
      word('Responses',29,87,17,ink,650);
      word('Seat or ticket',601,87,17,ink,650,'center');
      if(v[0])line([[x(v[2]),100],[x(v[2]),328]],rust,6);
      [1,2,3,v[1]].forEach((time,i)=>{
        const y=130+i*54,status=state.slots[i];
        word('Player '+'ABCD'[i],29,y+6,17,ink,600);
        line([[148,y],[516,y]],gray,5);
        const arrive=state.substitute<Infinity&&i===3?state.substitute:time;
        line([[148,y],[x(Math.min(n,arrive)),y]],ink,4);
        const late=v[0]&&time>v[2];
        k.oval(x(time),y,9,9,late?rust:teal,paper,2);
        if(arrive!==time)k.oval(x(arrive),y,9,9,k.gold,ink,2);
        tile(k,534,y-17,140,status,/Pending|Loading/.test(status)?ink:/Joined|joined/.test(status)?teal:status==='Open seat'?amber:rust,paper,35);
      });
      line([[x(n),100],[x(n),328]],amber,2);
      word(v[0]?'Red line · response limit at '+v[2]+' s. Gold tracks time.':'No confirmation deadline. D arrives at '+v[1]+' s.',29,375,17);
      const status=state.started?'Running since '+state.start+' s':state.fail?'Proposal canceled':'Waiting for replies';
      foot(status,state.joined+' of 4 seats filled');
      return status+'. '+state.joined+' of 4 seats filled. D’s slot · '+state.slots[3]+'.';
    }
  });

  m.partyRating=([mode,low,high,tolerance],attempt)=>{
    const members=[low,1500,high];
    const value=[(low+1500+high)/3,high,low][mode];
    const rivals=[1500,1750,1250,1625,1375,1875,1125].map((r,i)=>({
      r,seen:i<attempt,diff:Math.abs(value-r),worst:Math.max(...members.map(a=>Math.abs(a-r)))
    }));
    const best=rivals.filter(r=>r.seen&&r.diff<=tolerance).sort((a,b)=>a.diff-b.diff)[0];
    return {members,value,rivals,best};
  };
  g.networkLesson({
    group:'Mixed-skill parties',question:'Which rating should the queue use when a beginner joins two experienced friends?',
    selector:'Party rating',choices:['Average','Highest','Lowest'],
    controls:['Novice/1050 1500 10/ pts','Veteran/1500 1950 10/ pts','Allowed gap/0 200 5/ pts'],
    defaults:[1200,1800,75],last:6,step:.8,label:i=>'Offer '+(i+1),inspect:6,model:m.partyRating,
    links:[['Amazon GameLift · Party aggregation rules',aws+'flexmatchguide/match-rules-reference-ruletype.html'],matching],
    heading:'A party is one ticket, yet its members have different needs',
    evidence:'FlexMatch supports the mean, maximum and minimum for a party attribute. This simulation uses the chosen summary for a whole trio. Each candidate team has three players of identical rating. The closest eligible team seen so far wins, with earlier offers breaking a tie. The largest personal gap shows the experience obscured by the ticket score. Ratings cannot measure how enjoyable a pairing will be.',
    experiment:'Set the novice and veteran to equal distances below and above 1500. Compare all three policies at the last offer. Then narrow the allowed gap until the veteran-based score cannot find a match.',
    rows:[
      ['party-mean','Average party rating','An average lets every member move the ticket score. Opposing teams can look equal overall even when individual strengths vary.','A small group gap can conceal one member who is far above or below every opponent.','Compare the selected ticket gap with the largest personal gap.','Use mean rating per premade group. Keep all members together. Log individual opponent gaps as well as differences between party scores.'],
      ['party-max','Strongest-member rating','Using the strongest member prevents a lower-rated guest from pulling a veteran into a lower search band.','Less experienced friends may face opponents far above their current rating.','Keep the veteran fixed and lower the novice rating. Watch which gap changes.','Use the highest rating in each ticket. Preserve whole parties. Test how far a novice remains from the selected opposition.'],
      ['party-min','Lowest-member rating','Using the lowest rating anchors the search to the newest member when that person also has the lowest estimate.','A veteran can end up much stronger than the other side. Experience and measured rating are different.','Move just the veteran slider. Check the unchanged group target and changing personal gap.','Compare a minimum-rating rule with a mean rule on the same trios. Preserve the rating scale and report the largest personal mismatch.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line}=k;
      const {members,value,rivals,best}=m.partyRating(v,n+1);
      const x=r=>56+(r-1000)*.608;
      head(s.title,'Offer  '+(n+1)+' of 7');
      word('Your trio  ·  '+members.join('  ·  '),34,83,17,ink,650);
      word('Ticket score  '+value.toFixed(1),680,83,18,teal,700,'right');
      line([[56,142],[664,142]],gray,7);
      members.forEach(v=>k.oval(x(v),142,10,10,ink,paper,1));
      word('1000',56,120,15,ink,650,'center');
      word('1500',360,120,15,ink,650,'center');
      word('2000',664,120,15,ink,650,'center');
      line([[x(value),136],[x(value),193]],teal,3);
      k.oval(x(value),193,8,8,teal);
      word('Other trios · closest eligible offer in green',34,244,17,ink,650);
      rivals.forEach((r,i)=>{
        const x=34+i*94;
        tile(k,x,263,89,r.r,!r.seen?gray:best===r?teal:r.diff<=v[3]?ink:rust,r.seen?paper:ink,45,19);
        word(r.seen?'Δ '+r.diff.toFixed(1):'—',x+44,342,16,ink,600,'center');
      });
      const msg=best?'Selected  '+best.r+' · gap '+best.diff.toFixed(1):'No eligible rival';
      word('Δ measures distance from the ticket score. Red is out of range.',34,382,16);
      foot(msg,best?'Worst personal gap  '+best.worst:'Limit  '+v[3]);
      return 'Group score '+value.toFixed(1)+'. '+msg+(best?'. Largest individual gap '+best.worst+'.':'.');
    }
  });
})();
