// Event schedules use explicit model seconds, separate from the shared
// replay percentage. No simulated count is a measure of a human emotion.
(() => {
  'use strict';
  const L=window.guide.port,{family,clip,length,at,mainLength,round,mix,sample,percent,devices,trigger}=L;
  const spawner=['Epic Games · Wave timers and active limits',devices+'using-creature-spawner-devices-in-fortnite-creative'];
  const pressure=['Pete Ellis · Pacing and gameplay beats','https://worldofleveldesign.com/categories/wold-members-tutorials/peteellis/level-design-pacing-gameplay-beats-part2.php'];
  const Rix=['Matt Rix · Level design case studies (PDF)','https://media.gdcvault.com/gdc2012/slides/Design%20Track/Rix_Matt_Level_Design_Casestudies.pdf'];
  const hint=['Game Developer · Invisible tutorials','https://www.gamedeveloper.com/design/methods-of-creating-invisible-tutorials'];
  function waves(m,n,clear){
    const events=[];
    function add(time,enter){
      events.push({time,enter});
    }
    const runs=[];
    let free=0;
    for(let i=0;i<3*n;i++){
      const group=Math.floor(i/n);
      // The service clock is serial. A cleared slot can be reused instantly.
      const enter=m===0?0:m===1?group*3:m===2?
        group?runs[group*n-1].end+1.5:0:
        i<5?0:runs[i-5].end;
      const end=Math.max(free,enter)+clear;
      free=end;
      runs.push({i,enter,end});
      add(enter,1);add(end,-1);
    }
    events.sort((a,b)=>a.time-b.time||a.enter-b.enter);
    let load=0,peak=0,peakTime=0;
    for(const entry of events){
      load+=entry.enter;entry.live=load;
      if(load>peak){peak=load;peakTime=entry.time}
    }
    return {runs,events,peak,peakTime,finish:free};
  }
  family({
    group:'Reinforcement pressure',selector:'Arrival policy',
    question:'My waves pile up faster than the player can finish them. Which trigger should I change?',start:'wave-overlap',
    controls:['Spirits per group/2 7/ units/Each trial has three equal groups.','Time per clear/0.4 2.4 0.1/ s/Assume the player clears one spirit at a time.'],
    defaults:[4,1.2],refs:'encounter conflict',links:[spawner],
    heading:'The number alive and the total spawned answer different questions',
    evidence:'Epic exposes separate controls for total spawns, maximum active count and wave timing. Here each spirit takes the same uninterrupted time to clear, one after another. A cleared slot becomes available before a new arrival on the same tick. The chart measures concurrent activity. It ignores target type, layout and attack damage.',
    experiment:'Set four spirits per group. Compare timed arrivals with a clear gate at 0.6 and 1.2 seconds per clear. Check both the peak and the final completion time.',
    rows:[
      ['frontloaded-encounter','Front-loaded encounter','Putting everyone in the room at once creates the highest initial count. The load then falls as the player makes progress.','Too many simultaneous actions can hide the intended first decision. Count alone says little about readability.','The live count begins at the full encounter budget.','Stage the entire group at entry. Keep the total population fixed and make the initial threat legible.','Count visible actors and overlapping actions at entry. Compare the same roster released in smaller groups.'],
      ['wave-overlap','Timed reinforcement waves','A fixed interval is predictable, but unfinished groups remain when the next wave arrives. Slow clears can accumulate into a peak.','A timer tuned for expert players may overload someone who needs more time.','Find the upward steps at three and six simulated seconds.','Introduce fixed-interval reinforcement waves. Preserve the full roster and record the active population.','Test several clear rates. Measure unfinished actors at each release and the maximum overlap.'],
      ['clear-gated-wave','Clear-gated waves','Waiting for the previous group to finish prevents overlap. The replay adds a short empty interval before the next group.','One lost or unreachable actor can block the rest of the encounter. Provide a recovery policy.','Each group reaches zero before the next one arrives.','Advance waves after a verified clear and a short recovery. Preserve the encounter total.','Leave one actor outside the active area. Confirm the recovery path, and ensure the following group never starts twice.'],
      ['population-cap','Active population cap','Filling freed slots keeps the active count bounded even with a large remaining queue.','Continuous refill can remove the moment of relief players expect after a group falls.','The live population stays near five until the reserve runs out.','Limit concurrent actors and refill only freed slots. Preserve the total budget.','Simulate simultaneous removals, repeated spawns and an empty reserve. Verify the cap throughout.']
    ],
    build([m,n,clear]){
      const r=waves(m,n,clear),duration=r.finish+.35;
      const key='Peak · '+r.peak+' active',value='Clear at '+round(r.finish)+' s';
      return {...r,context:'Three groups',duration,key,value,cue:'Warm marks · active spirits',units:'Chart · live count',
        summary:key+' out of '+n*3+' spirits. '+value+'. The ribbons show when each one enters and leaves.',
        marks:[['Start',0],['Peak',r.peakTime/duration],['Cleared',r.finish/duration]],focus:Math.max(.09,r.peakTime/duration)};
    },
    draw(k,{runs,duration,events},f){
      k.sea();
      const t=duration*f,active=runs.filter(e=>e.enter<=t&&e.end>t);
      const x=u=>312+351*u/duration;
      k.plate(42,91,226,229);
      for(const {i,enter,end} of runs){
        const y=77+i*6.8,w=x(end)-x(enter);
        k.box(x(enter),y,w,4.7,enter<=t&&t<end?k.fire:'#679998',2);
        const a=78+i%5*38,b=123+Math.floor(i/5)*41;
        if(t<enter)k.oval(a,b,9,9,null,'#846e56',1.8);
        else if(t<end){
          const bob=Math.cos(i+4*t)*3;
          k.oval(a,b+bob,11,12,k.fire,k.ink,1.8);
          k.oval(a-4,b+bob-1,2.1,2,k.ink);k.oval(a+4,b+bob-1,2.1,2,k.ink);
        }else k.oval(a,b,3.8,3.8,'#95816a');
      }
      k.badge(157,85,active.length+' active');
      let last=0;
      const pts=[[312,307]];
      for(const e of events){pts.push([x(e.time),307-last*3.4],[x(e.time),307-e.live*3.4]);last=e.live}
      k.line(pts,k.foam,2.6);
      k.line([[x(t),70],[x(t),318]],k.yellow,2);
      k.badge(x(t),329,t.toFixed(1)+' s');
    }
  });

  // Synthetic pressure envelope. All decisions use the previous sample
  // after decay. The two thresholds demonstrate a release hysteresis.
  function pace(m,pulse,decay){
    const points=[];
    let score=0,hold=false,resume=0;
    for(let tick=0;tick<=72;tick++){
      const t=tick*.5;
      score=Math.max(0,score-(tick?decay*.5:0));
      if(hold&&(m===2?t>=resume:score<=18))hold=false;
      const emit=m===0?tick%6===0:m===1?[0,8,14,18,20].includes(tick%24):!hold&&tick%4===0;
      if(emit)score=Math.min(100,score+pulse);
      if(emit&&m>=2&&score>=60&&!hold){hold=true;resume=t+5}
      points.push({t,score,hold,emit});
    }
    return points;
  }
  family({
    group:'Dramatic pacing',selector:'Event scheduler',question:'How can I give players a breather when a difficult section runs long?',start:'adaptive-rest',
    controls:['Load per event/8 42/ units','Recovery rate/3 15/ units per s'],
    defaults:[28,7],refs:'director beats',links:[pressure],
    heading:'Decide when to stop adding pressure',
    evidence:'In Michael Booth’s Valve talk the director builds intensity, sustains a peak, fades and relaxes. This smaller model adds a chosen load per event, caps at 100 and subtracts recovery every half second. A threshold of 60 can suspend events. It resumes after five seconds or after falling to 18, depending on policy. The score is a design proxy, not a reading of player emotion.',
    experiment:'Set load to 28 and recovery to seven. Pin a fixed cooldown, switch to adaptive rest, then slow recovery. Compare the empty stretches in the event ribbon.',
    rows:[
      ['fixed-cadence','Fixed pacing','Spaced events arrive at predictable times. The schedule keeps running even when pressure from the last event has barely fallen.','A slow recovery can turn intended pauses into sustained high demand.','Look at the evenly spaced tick marks under the graph.','Schedule a fixed event cadence as a baseline. Preserve individual event strength.','Measure residual load before each event at several recovery rates. Check how often the score saturates.'],
      ['crescendo','Crescendo and rest','Bunching events near the end of a phrase creates a local peak. A longer gap then gives the accumulated load room to fall.','A faster player may finish before the intended peak. A slower one may enter it with unfinished work.','Each cluster shortens the gap, then a wider quiet interval follows.','Build a short rising sequence and follow it with a quiet interval. Preserve the event types.','Mark event spacing and observe first-time and repeat players. Confirm the break occurs after the peak.'],
      ['fixed-cooldown','Fixed recovery period','A high-load crossing pauses new events for a fixed minimum time. The scheduler checks for new events every two seconds.','Elapsed time alone cannot guarantee that pressure has fallen sufficiently.','Compare the amber event ticks before and after the threshold crossing.','Pause reinforcement for a fixed interval after high load. Keep the normal scheduling rhythm.','Replay a fast and a slow recovery. Measure the load at the first event after the pause.'],
      ['adaptive-rest','Adaptive recovery','Separate stop and resume thresholds let an overloaded run stay quiet longer. Faster recovery can release events sooner.','A proxy that never falls can stall the entire schedule. Define a recovery or timeout policy.','Watch the shaded rest continue until the score reaches the lower dashed line.','Gate optional pressure using separate stop and resume thresholds. Preserve required story events.','Record state transitions for slow, fast and stalled recovery. Check that the schedule cannot oscillate around one boundary.']
    ],
    build([m,pulse,decay]){
      const points=pace(m,pulse,decay);
      const peak=points.reduce((best,p)=>p.score>best.score?p:best,points[0]),end=points.find(p=>p.hold);
      const key=points.filter(p=>p.emit).length+' events in 36 s';
      const value='Peak load · '+round(peak.score)+' of 100';
      return {context:'Pressure model',key,value,points,peak,cue:'Gold ticks · new events',units:'Shading · scheduler paused',
        summary:key+'. '+value+'. '+points.slice(0,-1).filter(p=>p.hold).length*.5+' seconds suspended.',
        marks:[['Start',0],[end?'First rest':'Peak',(end||peak).t/36],['End',1]],focus:clip((end||peak).t/36,.16,.9)};
    },
    draw(k,{points},f,[m]){
      k.sea();
      const x=t=>62+t*16.5,y=n=>263-n*1.63;
      for(const p of points.slice(0,-1))if(p.hold)k.box(x(p.t),83,8.5,184,'#529f9265');
      for(const n of [0,18,60,100]){
        k.dash([[62,y(n)],[658,y(n)]],n===60||n===18?'#f8c6778c':'#ffffff65',1.6);
        k.word(String(n),55,y(n)+4,13,'white',590,'right',33);
      }
      k.line(points.map(p=>[x(p.t),y(p.score)]),k.foam,2.8);
      for(const p of points)if(p.emit)k.box(x(p.t)-3,285,6,16,k.yellow,1);
      const live=points[Math.floor(f*72)];
      k.line([[x(f*36),80],[x(f*36),311]],'white',1.5);
      k.jewel(x(live.t),y(live.score));
      k.badge(584,322,(f*36).toFixed(1)+' s');
      k.badge(143,322,live.hold?'Paused':'Scheduling');
    }
  });

  family({
    group:'Trigger crossings',selector:'Trigger rule',question:'Why does walking back through a doorway replay the same event?',
    controls:['Trigger position/20 80/%','Pass time/2 7 0.5/ s/Time from one end of the pier to the other.','Signal delay/0 3 0.1/ s/Accepted crossings enqueue a signal after this delay.'],
    defaults:[70,3,1.1],refs:'encounter gates',links:[trigger],
    heading:'Separate an entry from a delayed event',
    evidence:'Epic’s trigger options distinguish activation limits, delay before transmission, activation count and reset delay. This model crosses one thin volume in alternating directions on six passes. A cooldown begins at acceptance. A delayed signal already in the queue is preserved when a new crossing occurs. Test both movement directions in your engine.',
    experiment:'Move the trigger near one end so the courier crosses it twice in quick succession. Keep the delay fixed. Compare crossing count with delivered events under each rule.',
    rows:[
      ['single-trigger','Single-use trigger','The first crossing consumes the trigger. Returning along the same route cannot repeat its event.','A missed or interrupted event can leave the player unable to retry. Check completion separately.','Only the first crossing produces a gold signal.','Make the story trigger single-use. Preserve its completion state across normal backtracking.','Cross repeatedly, interrupt the event and reload. Confirm the story advances exactly once.'],
      ['rearming-trigger','Rearming trigger','Every new entry creates a signal. A short reversal near the volume creates two signals close together.','Standing inside a volume should not create repeated entries every update.','Each top marker connects to one lower signal.','Rearm a repeatable event after the actor leaves. Preserve a clear entry condition.','Hold inside the volume and then step out and back. Count one activation per true re-entry.'],
      ['trigger-cooldown','Trigger cooldown','A minimum interval after an accepted entry filters rapid reversals. Longer visits can trigger again.','A long cooldown can suppress an intended return. Activation delay and rearming time serve different purposes.','Gray markers fall within four seconds of the previous accepted entry.','Suppress repeated crossings for a short reset interval. Keep signal delay independent.','Test just before, at and after reset. Check whether already queued signals still arrive.'],
      ['count-trigger','Counted crossings','A counter turns every second crossing into one signal. It can represent a complete out-and-back visit on this simple path.','An alternate exit or a second actor can break the assumption that two crossings equal one trip.','The second, fourth and sixth markers send the signal.','Count qualifying visits before triggering the next event. Preserve explicit reset rules.','Add an alternate exit and a second actor. Verify the counter still corresponds to the intended action.']
    ],
    build([m,p,time,delay]){
      let last=-Infinity;
      const crossings=Array.from({length:6},(_,i)=>{
        const t=(i+(i%2?1-p/100:p/100))*time;
        const yes=[!i,true,t-last>=4-1e-8,i%2===1][m];
        if(yes)last=t;
        return {t,yes,signal:t+delay};
      });
      const accepted=crossings.filter(q=>q.yes),duration=6*time+delay;
      const key='6 crossings · '+accepted.length+' signal'+(accepted.length===1?'':'s'),value='First signal · '+round(accepted[0].signal)+' s';
      return {context:'Backtracking',key,value,crossings,accepted,duration,p:p/100,time,cue:'Gray · filtered out',units:'Gold · signal sent',
        summary:key+'. '+value+'. Accepted entries wait '+delay+' seconds before delivery.',
        marks:[['First entry',crossings[0].t/duration],['First signal',accepted[0].signal/duration],['Finish',1]]};
    },
    draw(k,{crossings,accepted,duration,p,time},f){
      k.sea();
      const t=duration*f,r=clip(t/time,0,6),u=r%2<=1?r%2:2-r%2,x=t=>75+564*t/duration;
      k.bridge([[64,155],[654,155]],55);
      k.box(64+590*p-7,112,14,86,'#a43535a8',3);
      k.runner(64+590*u,155,r%2<1?0:Math.PI);
      for(const e of crossings){
        k.oval(x(e.t),244,6,6,e.yes?k.foam:'#889899');
        if(e.yes){
          k.line([[x(e.t),251],[x(e.signal),285]],'#c5ddca',1.6);
          k.jewel(x(e.signal),293,k.yellow,8);
        }
      }
      k.line([[x(t),227],[x(t),310]],'white',1.7);
      k.badge(186,86,accepted.filter(e=>e.signal<=t).length+' delivered');
    }
  });

  family({
    group:'Teaching a traversal',selector:'Teaching beat',question:'How can I teach a jump before asking the player to risk anything?',start:'safe-practice',
    controls:['Gap/2 4.5 0.1/ m','Takeoff before lip/0 1.6 0.05/ m/Move the start of the jump away from the edge.'],
    defaults:[3.1,.85],refs:'beats platform arc',links:[Rix,hint],
    heading:'Separate learning the move from paying for a mistake',
    evidence:'Matt Rix describes introducing skills gradually and returning to them. The Level Design Book describes a teach, test and twist progression. Glassport uses a solved jump arc, an optional practice net and a mirrored variation with a higher deck. The white launch mark shows the range of takeoff positions that fit the landing. The courier uses a point contact and fixed speed.',
    experiment:'Set takeoff to 1.5 meters before the lip. Watch a miss in practice. Move takeoff into the white interval, switch to the unmarked test, then try the higher deck without changing speed.',
    rows:[
      ['safe-practice','Safe rehearsal','A safety net turns a missed jump into a local lesson. Seeing where the attempt fell short can make the correction easier to understand.','A net can teach an unintended route if players can skip the required action from below.','Move takeoff away from the edge until the net catches the courier.','Offer a safe first rehearsal of the required movement. Preserve the final jump physics.','Fail deliberately. Confirm immediate recovery and test that the safety route cannot skip the lesson.'],
      ['guided-jump','Guided attempt','Marking a successful takeoff interval makes an invisible timing constraint visible while preserving the jump itself.','A player who learns only the mark may struggle once the cue disappears.','Align the courier’s start with the white strip on the launch deck.','Indicate the legal takeoff region on the training platform. Preserve the real launch and landing geometry.','Verify both endpoints of the marked interval and retest after removing the cue.'],
      ['unprompted-test','Unprompted test','Removing the cue while keeping the jump unchanged asks whether the player recognizes the opportunity without help.','Repeating one placement can test memory of the exact spot. Add variation before concluding the skill transfers.','Compare the same attempt with the mark hidden.','Repeat a familiar movement without its training cue. Preserve distance, timing and controls.','Observe whether first-time players identify the move. Separate failure to recognize it from a timing miss.'],
      ['transfer-test','Transfer test','A reversed approach and higher destination ask the player to adapt a familiar action to a new setting.','Changing several cues at once makes a failed attempt hard to diagnose. Reintroduce one cue at a time.','The courier jumps from right to left. The higher landing shortens airtime.','Reuse the learned move with a changed approach. Preserve the controls and a solvable landing.','Verify geometric feasibility first. Test a mirrored version separately from a height change to isolate the difficulty.']
    ],
    build([m,gap,lead]){
      const speed=4.6,j=L.jump(m===3?1:0,speed),delta=j.reach-lead-gap;
      const lo=Math.max(0,j.reach-gap-1.6),hi=Math.min(1.6,j.reach-gap);
      const possible=hi>=lo-1e-8,ok=delta>=-1e-8&&delta<=1.6+1e-8;
      const key=possible?Math.max(0,hi-lo).toFixed(2)+' m launch window':'No valid takeoff';
      const value=ok?'Landed':m===0?'Caught by net':delta<0?'Short':'Overshot';
      return {context:'Training room',key,value,j,speed,lo,hi,possible,ok,bad:!ok,cue:'Landing width · 1.6 m',units:'Speed · 4.6 m/s',
        summary:key+'. '+value+'. '+(possible?'Valid takeoff '+lo.toFixed(2)+' to '+hi.toFixed(2)+' m before the lip.':'Move the decks closer.'),
        marks:[['Launch',0],['Crossing',.75],['Outcome',1]],focus:.58};
    },
    draw(k,{j,speed,ok,lo,hi,possible},f,[m,gap,lead]){
      const x=175,y=232,n=59,dx=x+n*gap,dy=y-j.dy*n;
      k.skyline(315);k.c.save();
      if(m===3){k.c.translate(720,0);k.c.scale(-1,1)}
      k.pier(15,y,160);k.pier(dx,dy,n*1.6);
      if(!m){
        k.line([[x,295],[dx,295]],k.teal,7);
        for(let i=0;i<20;i++)k.line([[x+i*(dx-x)/20,295],[x+(i+1)*(dx-x)/20,309]],k.foam,2);
        k.line([[x,309],[dx,309]],k.teal,3);
      }
      if(m<=1&&possible)k.box(x-hi*n,222,Math.max(2,(hi-lo)*n),9,'white',2,k.teal,2);
      const t=clip(f/.75)*j.flight,drop=clip((f-.75)/.22);
      const travel=x+n*(speed*t-lead),height=y-n*j.height(t);
      const bottom=m===0?295:372;
      k.oval(x-lead*n,y+3,4,4,k.ink);
      k.person(travel,ok?height:mix(height,bottom,drop),1.2);
      k.flag(dx+n*1.4,dy);
      k.c.restore();
      k.badge(362,85,['Net and mark','Marked takeoff','No cue','Higher return'][m]);
    }
  });

  family({
    group:'Group composition',selector:'Enemy role mix',question:'Why does the same number of enemies demand more attention in one layout?',
    controls:['Entry separation/0.4 2.4 0.1/ s','Travel distance/100 240 5/ px/Use the same starting distance for every role.'],
    defaults:[1,180],refs:'encounter conflict arena',links:[pressure],
    heading:'Count overlapping demands, then inspect their types',
    evidence:'Pete Ellis advises varying encounter composition as well as quantity. This rehearsal compares four training spirits. A runner travels 110 pixels per second and occupies the last point for 1.6 seconds. A beacon emits for one second after a 2.4 second warning. A heavy spirit moves at 50 pixels per second and stays for 3.2 seconds. The rows mark active demand, independent of damage or player response.',
    experiment:'Keep the distance and roster size fixed. Compare runners with mixed roles. Align different arrivals by moving the start distance and inspect when two demands coincide.',
    rows:[
      ['pursuer-group','Closing group','Several fast arrivals create short, repeated demands around the same location. Their overlap depends on the interval between entries.','Four identical actors may ask the player to repeat one response instead of learning a new choice.','Inspect the matching short intervals in the right-hand timeline.','Introduce a small closing group with staggered entries. Keep the route length fixed.','Time each arrival and the longest overlap. Check whether the player can respond to the first cue before the second.'],
      ['area-pressure','Delayed area pressure','A stationary beacon gives a warning before a short active period. It changes when a location is usable without needing to approach it.','A warning behind the player may be invisible. Provide redundant feedback or reposition the source.','Read the dotted warning period before each brief amber bar.','Add a visible delayed area effect to the encounter. Preserve a clear alternative route.','Verify the warning has a detectable beginning and that a player can leave before the effect activates.'],
      ['durable-presence','Persistent area holder','A slow role reaches the destination late but occupies it longer. Fewer actors can be moving while more remain active together.','Long occupancy on every route can reduce choices to waiting.','The active intervals are wider and begin after the slower approach.','Give a slow actor a sustained presence around the objective. Preserve a usable alternate approach.','Measure the time each route is obstructed and confirm there is a readable opening.'],
      ['enemy-palette','Mixed enemy roles','Different approach speeds and warning periods can make separate roles demand attention at the same instant.','Too many unfamiliar signals make it difficult to identify why an encounter changed.','Compare when the slow first spirit and the quick third spirit become active.','Mix already learned roles to create a deliberate response sequence. Keep the total population fixed.','Log each warning, activation and release. Playtest whether players can identify the response required by each role.']
    ],
    build([m,d,range]){
      const rows=Array.from({length:4},(_,i)=>{
        const id=m===3?[2,1,0,1][i]:m;
        const enter=i*d,start=enter+[range/110,2.4,range/50][id];
        return {id,enter,start,end:start+[1.6,1,3.2][id]};
      });
      const peak=rows.reduce((best,e)=>{
        const active=rows.filter(q=>q.start<=e.start&&q.end>e.start+1e-8).length;
        return active>best.n?{n:active,t:e.start}:best;
      },{n:0,t:0});
      const duration=Math.max(...rows.map(q=>q.end))+.25;
      const key='First demand · '+round(Math.min(...rows.map(q=>q.start)))+' s';
      const value='Peak · '+peak.n+' of 4 active';
      return {context:'Four training spirits',rows,duration,key,value,peak,range,cue:'Dashes · warning or travel',units:'Amber · active',
        summary:key+'. '+value+'. The same four entry times are used across role mixes.',
        marks:[['Entry',0],['Peak',peak.t/duration],['Release',1]],focus:(peak.t+.15)/duration};
    },
    draw(k,{rows,duration,range},f){
      const t=duration*f,x=t=>405+262*t/duration;
      k.sea();k.plate(42,79,328,236);
      rows.forEach(({id,enter,start,end},i)=>{
        const y=115+54*i,active=t>=start&&t<end;
        const u=clip((t-enter)/(start-enter)),p=338-range+(id===1?0:u*range);
        k.line([[338-range,y],[338,y]],'#97745377',2);
        k.oval(338,y,17,17,active?'#ec805d99':'#efd092',active?k.rust:'#af825c',1.8);
        if(t>=enter&&t<end){
          if(id===1){
            k.jewel(p,y,k.fire);k.dash([[p+8,y],[338,y]],k.rust,2);
          }else if(id===2)k.crate(p-13,y-13,26,26);
          else k.runner(p,y,0,k.foam,8);
        }
        k.dash([[x(enter),y],[x(start),y]],k.foam,2);
        k.box(x(start),y-9,x(end)-x(start),18,k.fire,4);
      });
      k.line([[x(t),86],[x(t),305]],'white',1.8);
      k.badge(x(t),325,t.toFixed(1)+' s');
    }
  });
  Object.assign(L,{waves,pace});
})();
