// Time is simulated, never measured from player reaction speed. The two
// clocks make a UI extension distinct from slowing the world simulation.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const s=n=>(Math.round(n*1000)/1000)+' s';
  h.games.gate=([m,start,duration],events)=>{
    const end=m===3?Infinity:start+duration*(m===1?2:1),speed=m===0 ? .5 : 1;
    let wall=0,world=0,paused=false,passed=false,last='Ready';
    for(const a of events){
      if(a===4){world=wall=0;paused=passed=false;last='Reset';continue}
      if(passed)continue;
      if(a<2){
        const dt=a===0?1:.25;
        wall+=dt;
        if(!paused)world+=dt*speed;
        last=paused?'Clock held':'Waited';
      }else if(a===2){
        if(paused&&m!==2)last='Resume first';
        else if(world<start)last='Too early';
        else if(world>=end)last='Too late';
        else{passed=true;last='Crossed'}
      }else{paused=!paused;last=paused?'Paused':'Resumed'}
    }
    const open=world>=start&&world<end;
    const label=['Half speed','Wide opening','Act while paused','Stay open','Fixed opening'][m];
    const interval=s(start)+(Number.isFinite(end)?' to '+s(end):' onward');
    return {
      label:'Tide gate',buttons:['Wait 1 s','Wait ¼ s','Cross','Pause or resume','Retry'],
      goal:'Cross while the gate is open. Opening is '+interval+' on the game clock. Wait advances simulated time only.',
      status:last+'. Wall '+s(wall)+'. Game '+s(world)+'. Gate '+(open?'open.':'closed.')+(paused?' Paused.':''),
      footer:last,measure:'Wall '+s(wall)+' · Game '+s(world),world,wall,open,passed,paused,start,end,
      draw(k){
        h.waves(k);
        middle(k,label,196,105,294,19,white);
        h.dinghy(k,passed?573:170,191,1.3);
        h.pier(k,365,119,1.09);h.pier(k,365,235,1.09);
        k.line([[365,143],[open?298:365,open?143:209]],open?mint:red,12);
        h.badge(k,open?'GATE OPEN':'GATE CLOSED',462,91,191,open);
        const x=t=>60+594*clamp(t/12,0,1);
        k.box(58,282,600,26,navy,9);
        k.box(x(start),282,x(end)-x(start),26,mint,8);
        k.line([[x(world),270],[x(world),317]],gold,5);
        k.word('0',59,331,14,fog);k.word('12 s',654,331,14,fog,600,'right');
        middle(k,'Game window · '+interval,358,356,578,19,white);
      }
    };
  };
  scene('gate',{
    group:'Gameplay timing',selector:'Gate behavior',
    question:'Can I make the crossing easier to time without changing the route?',
    controls:['Opening starts/1 4 0.5/ s','Base opening/0.5 4 0.5/ s/The upper boundary is excluded. Stay open removes the deadline.'],
    defaults:[2,1],links:['speed','timing','x108','modifiers'],
    heading:'A longer window is different from a slower world',
    evidence:'Changing game speed can give more real time to process events. Extending one interaction changes its relative timing against everything else. This drill advances by exact button steps. Half speed scales all game time. Wide opening doubles only the duration. All modes allow a pause, but only one accepts Cross during it.',
    experiment:'Send Wait 1 s three times and Cross. Replay with a wide opening, then half speed. Start over, reach the opening and pause before crossing. Compare which clock moves while paused.',
    rows:[
      ['half-speed','Slow simulation time','Every second of input time advances the game by half a second. The gate opens later and stays open longer in wall time.','Slowing the entire world can change music, scripted cues and multiplayer timing. Choose what shares the clock.','Watch the two clocks split. Four seconds of waiting reaches the default opening.','Expose an optional world time scale while preserving gate order and UI response. Keep the original speed available.','Compare simulated timestamps and wall duration. At half speed check that reaching the same game event takes twice as long in real time.'],
      ['action-window','Widen one timing window','Only the gate stays open longer. Surrounding events still occur at their original times.','A wider interval still ends. Offer an untimed option if the deadline serves no necessary purpose.','At three seconds compare the gate state against Fixed opening.','Let the player widen one interaction window independently. Keep the start cue, other event clocks and success result intact.','Test the new start, last valid instant and exact closing instant. Check unrelated actors still move at the same speed.'],
      ['pause-command','Act during pause','A chosen action remains available while game time stands still. The player can inspect the scene and make a deliberate move.','If the action takes effect only after resuming, its target may already be gone. Resolve pending choices against a defined state.','Pause during the green interval. Wait, then Cross while still paused.','Allow a selected action from a paused planning view. Keep the world clock stopped and prevent duplicate commands on resume.','Pause at a valid moment, wait and act. Confirm one result, no hidden timer drift and a clean resume.'],
      ['remove-deadline','Remove a gameplay deadline','The gate still opens at its story cue, then waits for a deliberate crossing. No countdown competes with the decision.','Removing urgency may change the point of a timed challenge. Preserve the original timing as an option.','Wait well past the normal closing time and try Cross.','Offer an untimed version of this interaction. Keep its opening condition and the same result once chosen.','Attempt the action before its trigger, leave it pending far beyond the original deadline and then complete it once.'],
      ['timed-baseline','Bounded gameplay window','A clear interval links an event to a response. Tracking the exact opening and closing points exposes the real time demand.','Entering the interval is useless if the cue arrives too late to react. Announce both state and available alternatives.','Start from zero and wait exactly three seconds. Compare with a crossing at 2.75 seconds.','Instrument the exact start and end of a timed interaction. Keep the original challenge and pair it with configurable alternatives.','Compare responses immediately before the start, on the start, just inside the end and exactly at the end. Verify the cues match the accepted interval.']
    ]
  });

  h.games.timeout=([m,limit,delay],events)=>{
    let elapsed=0,expiry=limit,result='',extended=0,reading=false,read=0;
    for(const a of events){
      if(result)break;
      if(a===0||a===1){
        const dt=a===0?5:1;elapsed+=dt;
        if(reading&&m===2)expiry+=dt;
        if(reading)read+=dt;
        if(m!==3&&elapsed>=expiry)result='Returned to lobby';
      }else if(a===2){
        if(m===0){expiry+=limit;extended++}
        if(m===1){expiry=elapsed+limit;extended++}
      }else if(a===3){reading=!reading}
      else if(a===4){result='Stayed in crew'}
      else result='Left by choice';
    }
    const left=Math.max(0,expiry-elapsed);
    const label=['Add time','Restart timeout','Hold while reading','No timeout'][m];
    const remaining=m===3?'No countdown':left+' s left';
    const warning=m!==3&&left<=delay&&!result;
    return {
      label:'Private lobby',buttons:['Wait 5 s','Wait 1 s','Extend','Read or close','Stay','Leave'],
      goal:'Choose Stay before this private lobby closes. Read or close toggles the invitation. Extend works with Add time or Restart timeout.',
      status:(result||remaining)+'. '+(reading?'Invitation open.':'Invitation closed.')+(warning?' Time warning.':'')+' Extensions '+extended+'.',
      footer:result||label,measure:remaining+' · '+read+' s reading',
      left,elapsed,expiry,extended,result,warning,
      draw(k){
        h.harbor(k);
        h.panel(k,121,86,478,275);
        middle(k,label,360,122,442,22,white);
        middle(k,result||remaining,360,175,439,31,warning?gold:mint,700);
        h.meter(k,161,203,398,m===3?1:left,m===3?1:Math.max(limit,left),m===3?0:delay);
        middle(k,reading?'Crew invite · Help tow the rescue boat':'Stay with the harbor crew?',360,262,442,19,white);
        middle(k,m===3?'Stay or leave whenever ready':'Warning at '+s(delay)+' · Base '+s(limit),360,304,438,17,warning?gold:fog);
        middle(k,terms(extended,'extension')+' · '+s(read)+' reading',360,338,407,15,fog);
      }
    };
  };
  scene('timeout',{
    group:'Lobby decisions',selector:'Timeout policy',
    question:'How do I keep a menu from closing before I finish reading?',
    controls:['Starting allowance/30 90 5/ s','Warn with/20 30 5/ s'],
    defaults:[40,20],links:['x116','x115','timing'],
    heading:'UI timeouts include the time to understand the message',
    evidence:'Xbox 116 covers time limits outside core play and treats unavoidable timers as exceptions. It gives separate guidance for warning and extension. These are policy comparisons in a fictional private lobby. They do not model a remote server or establish compliance. The warning mark shows seconds remaining, so changing the allowance also changes its position.',
    experiment:'Wait ten seconds, press Extend and compare adding time with restarting the allowance. Open the invitation, wait, then close it. Check which policy preserves the same time remaining while reading.',
    rows:[
      ['timeout-extension','Add time to a decision','An accessible extension adds a whole allowance to whatever time is still left. It preserves time the player already had.','Extending an unexplained countdown can feel arbitrary. Avoid the timer when nothing requires it.','Wait ten seconds and Extend with 30 seconds remaining. Forty more seconds brings the total to 70.','When a session limit is essential, warn early and provide a single action to add time without losing progress. Preserve the user’s pending choice.','Use the extension repeatedly near expiry. Verify the displayed and actual expiration move together and no pending input is lost.'],
      ['renew-timeout','Renew a timeout','Restarting the budget gives the same amount of time after each renewal. It does not bank unused seconds.','Extending near the beginning can add very little. Clearly show the resulting deadline.','Extend immediately, then after a wait. Compare remaining time with Add time.','Allow renewal of an unavoidable timeout. Preserve the menu and restore a full response interval after each accepted renewal.','Renew at two points and verify the new time remaining is identical. Check the warning is reachable using the active input method.'],
      ['reading-hold','Pause a timer while reading','Opening the invitation stops its deadline from advancing against the reader. Closing it resumes the previous balance.','A server may still expire independently. Freeze the authoritative limit or disclose what keeps running.','Open the invitation and wait. Close it and repeat the same wait.','Suspend a local timeout while players inspect required instructions. Keep user progress and resume with the original time remaining.','Open and close the text repeatedly. Compare the elapsed wall time and the budget, then verify only the intended timer pauses.'],
      ['untimed-menu','Player-paced menu','The invitation stays available until the player chooses Stay or Leave. Reading speed no longer determines the outcome.','A live queue may need a deadline. Use this alternative only where the session can genuinely wait.','Wait beyond the timed examples and then decide whether to stay.','Remove the timeout from a local decision. Preserve both outcomes and offer an explicit exit in the same place.','Wait far beyond the previous limit, navigate away and back where supported, then verify exactly one deliberate decision is applied.']
    ]
  });

  h.games.hull=([m,power,capacity],events)=>{
    let points=capacity,shield=0,steps=0,hits=0,saved=false,cost=0;
    const danger=[1,2,4,6,7];
    const eventsDone=[];
    for(const a of events){
      if(steps===8||!points)break;
      steps++;
      const hit=a===0&&danger.includes(steps);
      if(hit)hits++;
      cost+=a===1?2:1;
      let damage=hit?power:0;
      if(m===0)damage*=.5;
      if(m===1&&shield)damage=0;
      if(m===2&&damage>=points&&!saved){damage=points-1;saved=true}
      if(m===3)damage=0;
      if(m===1)shield=damage?1:0;
      points=Math.max(0,points-damage);
      eventsDone.push({a,damage});
    }
    const policy=['Half damage','Grace on next tile','Survive once','No damage','Full damage'][m];
    return {
      label:'Reef crossing',buttons:['Sail','Detour'],
      goal:'Reach tile 8. Reefs on 1, 2, 4, 6 and 7 cost hull strength. A detour avoids the reef and costs two ticks instead of one.',
      status:(points?steps===8?'Docked.':'Next · tile '+(steps+1)+(danger.includes(steps+1)?', reef.':', clear.'):'Hull empty. Undo or start over.')+' Hull '+points+' of '+capacity+'. Hits '+hits+'.',
      footer:points?steps===8?'Docked':'Travel '+steps+' of 8':'Out of hull strength',measure:cost+' ticks · '+hits+' hits',
      points,steps,hits,cost,saved,shield,
      draw(k){
        h.waves(k);
        k.word(policy,49,103,23,white,680);
        k.word('Base hit '+power,669,103,18,gold,650,'right');
        for(let i=1;i<=8;i++){
          const x=45+(i-1)*80;
          k.box(x,139,70,94,i===steps+1?'#357684':navy,8,i===steps+1?gold:fog,1.5);
          middle(k,i,x+35,167,61,17,white);
          if(danger.includes(i))h.icon(k,1,x+35,203,17,red);
          else k.oval(x+35,201,7,7,mint);
          const sample=eventsDone[i-1];
          if(sample)middle(k,sample.a?'Around':sample.damage?'−'+sample.damage:'Safe',x+35,263,73,16,sample.damage?gold:mint);
        }
        h.meter(k,48,301,617,points,capacity);
        k.word('Hull '+points+' / '+capacity,49,356,21,white,650);
        k.word(shield?'Protected next':saved?'Rescue spent':policy,670,356,17,mint,610,'right');
      }
    };
  };
  scene('hull',{
    group:'Adjusting damage',selector:'Protection',
    question:'Can I make collisions less punishing while keeping the route decisions?',
    controls:['Reef damage/2 10 2','Hull capacity/4 24 2'],
    defaults:[4,12],links:['x108','modifiers','adjust','challenge'],
    heading:'A contact, a penalty and a failure are separate events',
    evidence:'Xbox recommends considering individual mechanics as well as overall difficulty. Martinez and colleagues distinguish barriers to getting into a game from the challenges of playing it. This route keeps the same reefs and detour costs. Only the consequence of a collision changes. A player can prefer hard route choices and adjustable penalties.',
    experiment:'Sail five times at four damage and twelve hull. Compare the second consecutive collision with the isolated fourth tile. Undo and detour at the fourth tile. Check both cost and remaining hull.',
    rows:[
      ['damage-slider','Reduced incoming damage','Each collision removes half as much hull. The pattern of contacts and the detour cost stay visible.','Less damage can still add up over a long stretch. A single bundled difficulty setting changes more than this option.','Sail twice. Each contact costs two hull at the default setting.','Offer a separate incoming-damage scale. Preserve obstacle timing, route, feedback and other difficulty choices.','Replay the same route at two scales. Verify matching contacts, the stated health loss per hit and identical progress.'],
      ['damage-grace','Protection after a hit','One tile of immunity after a damaging contact prevents a tight cluster from draining several hits at once.','Widely separated contacts still cost full health. Make the duration and end of protection readable.','Sail through 1 and 2, then to 4. Compare the second and third losses.','Add optional brief protection after taking damage. Keep physical contact and show when protection expires.','Test adjacent hits, a hit just after protection and a blocked hit. Verify blocked hits do not extend immunity forever.'],
      ['lethal-rescue','One-time survival assist','The first fatal collision leaves one point of hull. The next one can still end the run.','A rescue is useful only if a safe next move exists. Signal that the spare chance is gone.','At default strength sail to tile 4. Choose whether to detour at 6.','Offer a one-time rescue on a would-be fatal hit. Preserve the route and other resources and make its availability explicit.','Try exact-lethal and excess damage. Confirm the rescue is consumed once and leaves a recoverable state.'],
      ['no-damage','Damage immunity','The game records contacts without taking hull. The route and the time cost of avoiding reefs remain intact.','A game can still fail through timers or other conditions. Explain which consequences remain.','Sail into the reefs. The hits increase while the hull meter stays full.','Offer optional impact immunity. Keep contact feedback, route choices and unrelated objectives.','Cross all hazards and compare the contact log with full damage. Verify hull never drops and normal progress still triggers.'],
      ['independent-health','Separate health reserve','A larger reserve changes the total number of hits a player can survive without changing the cost of each mistake.','Changing maximum health can also change percentage-based pickups or alerts. Verify those interactions separately.','Compare twelve and fourteen hull after the third four-point contact.','Expose maximum health separately from damage and challenge pacing. Keep the same contact rules and alert thresholds in mind.','Check survival at an exact damage multiple and just above it. Validate the health display and any percentage-based rules.']
    ]
  });

  const base=window.guide.inactive;
  window.guide.inactive=(item,v)=>{
    if(item.scene==='gate'&&v[0]===3)return {2:'Stay open ignores the closing time.'};
    if(item.scene==='timeout'&&v[0]===3)return {1:'This decision is untimed.',2:'There is no warning without a deadline.'};
    return base(item,v);
  };
})();
