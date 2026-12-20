// Character dimensions change the space a level actually offers. All meters
// here are pedagogical game units. This is not a building or safety standard.
(() => {
  'use strict';
  const L=window.guide.port,{family,round,mix,clip,percent,sample}=L;
  family({
    group:'Passage clearance',selector:'Who must fit',
    question:'My character fits through the door alone. Why does the escort get stuck?',start:'passing-width',
    controls:['Free width/0.8 3.6 0.1/ m/Distance between the two solid jambs.','Body diameter/0.4 1.2 0.05/ m/Effective horizontal collider width.','Wall margin/0 0.35 0.05/ m/Extra clear space on each side.'],
    defaults:[1.9,.8,.15],refs:'sizes controller block',
    heading:'Fit the bodies that use a doorway',
    evidence:'A visible mesh and its collision footprint can differ. This plan uses discs in a straight opening. Wall margin is a design allowance per side. Two-abreast and passing tests reserve room for two diameters. A carried box extends half a diameter past either shoulder. The entire group stops before a failed test. More flexible steering may find a way through.',
    experiment:'Set free width to 1.9 meters, diameter to 0.8 and each margin to 0.15. Two discs just fit. Increase either margin and compare with a single traveler.',
    rows:[
      ['collider-clearance','Collider clearance','A doorway has to clear the body and the extra space required on both sides. A silhouette alone can make a blocked doorway look usable.','A straight centered test misses turning, acceleration and contact with a projecting handle.','Compare the amber body with the dashed margin lines at the doorway.','Measure the actual collision footprint at entrances. Preserve the character art and adjust only the access geometry.','Test centered, off-center and diagonal approaches with the largest supported body.'],
      ['formation-width','Formation width','Keeping two travelers abreast requires the sum of their widths. A single-player doorway can split a formation.','An escort that can queue and reform may tolerate a narrower opening.','Both travelers approach from the same side. Check their combined width.','Size the escort route for its required formation. Preserve body size and speed.','Pass the group through each constriction and measure separation and reassembly time.'],
      ['passing-width','Two-way passing space','Opposing traffic needs a passing place even if each traveler can fit alone. A narrow shared door can produce a standstill.','Yielding or a one-way rule changes the result. This test reserves space for both travelers at once.','Both discs meet in the doorway. Widen it until their paths can cross.','Give opposing travelers a passing place or a clear yield rule. Keep the route endpoints fixed.','Start arrivals simultaneously and slightly offset. Check that neither traveler stays permanently blocked.'],
      ['load-clearance','Carrying clearance','A carried object widens the usable footprint. The return journey can demand a different opening from the outbound trip.','A rotatable box might fit on edge. This test keeps the load perpendicular to travel.','Watch the crate extend beyond the courier on both sides.','Check doorway clearance with the quest object attached. Preserve its visible size.','Make both trips with actual collision enabled. Attempt the narrowest passage while carrying the object.']
    ],
    build([m,w,d,margin]){
      const needed=d*(m?2:1)+2*margin,delta=w-needed,bad=delta< -1e-8;
      const key='Needs '+Number(needed.toFixed(2))+' m';
      const value=bad?'Short by '+Number((-delta).toFixed(2))+' m':'Fits · '+Number(delta.toFixed(2))+' m spare';
      return {context:'Door test · plan',bad,needed,delta,key,value,cue:'Dash · allowed body edge',units:'Centered trial',
        summary:key+' including both margins. '+value+'. Opening width is '+w+' meters.',
        marks:[['Approach',.1],['Threshold',.5],['Result',1]],focus:.5};
    },
    draw(k,{bad},f,[m,w,d,g]){
      const scale=63,r=d*scale/2,a=197-w*scale/2,b=197+w*scale/2;
      L.room(k,[[328,69,64,a-69],[328,b,64,322-b]]);
      for(const y of [a+g*scale,b-g*scale])k.dash([[238,y],[482,y]],k.rust,2);
      const n=m===1||m===2?2:1;
      for(let j=0;j<n;j++){
        const right=m===2&&j;
        const x=bad?Math.min(328-r-5,mix(86,634,f)):mix(86,634,f);
        const u=right?720-x:x,y=197+(n===2?(j?1:-1)*r:0);
        k.line([[88,y],[632,y]],'#344f5c60',2);
        k.arrow([right?620:85,y],[right?540:165,y],k.teal,9);
        k.oval(u,y,r,r,bad?'#c94e3566':'#0a796568',bad?k.rust:k.teal,2.4);
        if(m===3)k.crate(u-r*.7,y-2*r,1.4*r,4*r);
        k.runner(u,y,right?Math.PI:0,j?k.foam:k.fire,Math.min(13,r*.7));
      }
      k.badge(550,99,w.toFixed(1)+' m clear');
    }
  });
  family({
    group:'Changes in elevation',selector:'Connection',question:'Why does a walkable-looking stair stop the character?',
    controls:['Rise/0.2 2.4 0.1/ m','Run/1.2 6 0.2/ m/Horizontal distance between the bottom and top test marks.'],
    defaults:[1.8,3.8],refs:'controller sizes route',
    heading:'Compare the limit that actually governs the ascent',
    evidence:'A character controller can impose different limits for steps and continuous slopes. This simplified test allows steps up to 0.32 meters and ramps up to 30 degrees. Stairs divide the rise evenly across one step per complete 0.45 meters of run. The lift moves the floor and bypasses both checks. No ceiling or synchronization is modeled.',
    experiment:'Keep the rise fixed and shorten the run. Notice when a whole step disappears and when the ramp crosses its angle limit. The two thresholds can disagree.',
    rows:[
      ['step-height','Step height','One abrupt rise asks the controller to clear the entire vertical change at once. A long surface beyond the edge cannot help the first step.','An automatic mantle or a jump can bypass the walking limit.','Reduce Rise until the single ledge becomes walkable.','Test the first vertical edge with the walking controller. Preserve the intended jump route.','Approach without jumping at several angles and verify which side of the measured step limit succeeds.'],
      ['stair-risers','Stair risers','Dividing a tall rise into steps can keep every individual contact under the step limit.','Very shallow treads may skip contacts between simulation ticks. Art and collision steps can disagree.','Shorten Run and watch the step count drop by whole numbers.','Fit a climbable stair to the required total rise. Keep each collision riser within controller limits.','Inspect the actual risers and walk in both directions at minimum and maximum speed.'],
      ['ramp-slope','Ramp slope','A continuous floor trades the step limit for an angle limit. Extending the run reduces the required slope.','Steep surfaces, edge seams and downhill braking can still interrupt motion.','The angle changes continuously even while stair counts stay fixed.','Connect the same elevations with a walkable ramp. Keep the rise and player speed fixed.','Measure the collision slope and test uphill, downhill and diagonal travel.'],
      ['vertical-lift','Moving lift','A platform moves the floor beneath the rider. It can connect heights that a walking controller cannot climb.','Waiting, dismount clearance and movement relative to the platform need separate checks.','The courier rides vertically first, then walks the remaining distance.','Connect the floors with a moving platform. Preserve each floor’s elevation and corridor access.','Board at both ends, step off during motion and check that movement never leaves a rider stranded.']
    ],
    build([m,rise,run]){
      const n=m===1?Math.max(1,Math.floor(run/.45+1e-6)):1;
      const step=rise/n,angle=Math.atan2(rise,run)*180/Math.PI;
      const bad=m===3?false:m===2?angle>30+1e-7:step>.32+1e-7;
      const key=m===2?round(angle)+'° slope':m===3?rise+' m lift':n+' × '+Number(step.toFixed(2))+' m';
      const value=bad?'Walking limit exceeded':m===3?'Lift carries the rider':'Walkable in this model';
      return {context:'Side elevation',n,step,angle,bad,key,value,
        summary:key+'. '+value+'. Test limits are 0.32 m per step and 30° on a ramp.',
        cue:'Step limit · 0.32 m',units:'Ramp limit · 30°',
        marks:[['Approach',.12],['Ascent',.5],['Top',1]]};
    },
    draw(k,{n,bad},f,[m,rise,run]){
      k.skyline(316);
      const x=172,y=288,w=run*63,h=rise*63,high=y-h;
      k.pier(12,y,x-12);k.pier(x+w,high,710-x-w);
      if(m===2)k.line([[x,y],[x+w,high],[x+w,352],[x,352],[x,y]],'#ffc678',5,'#85584a');
      else if(m===3){
        k.line([[x+27,y],[x+27,high]],k.ink,6);
        k.plate(x-4,y-h*clip((f-.25)/.28),w+7,12,k.foam);
      }else for(let i=0;i<n;i++)k.pier(x+i*w/n,y-(i+1)*h/n,w/n+.4,240,bad?k.fire:'#f9ce8d');
      k.flag(x+w+79,high);
      const p=clip((f-.25)/.5);
      let u=x+w*p,v=high;
      if(f<.25){u=mix(45,x,f/.25);v=y}
      else if(bad){u=x-11;v=y}
      else if(m===2)v=y-h*p;
      else if(m===3){u=x+clip((f-.53)/.22)*w;v=y-clip((f-.25)/.28)*h}
      else v=y-Math.min(n,Math.floor(p*n)+1)*h/n;
      if(f>.75&&!bad)u=x+w+70*(f-.75)/.25;
      k.person(u,v,1.28);
      k.badge(236,88,run.toFixed(1)+' m run');
      k.badge(607,85,rise.toFixed(1)+' m rise');
    }
  });

  // One ideal stepped-free trajectory. The arrival root is on the downward
  // leg. An overhead stop discards upward velocity instead of reflecting it.
  function jump(mode,speed){
    const gravity=18,up=8,dy=[0,.95,-.85,0][mode];
    const stop=mode===3?(up-Math.sqrt(up*up-2*gravity*.82))/gravity:up/gravity;
    const peak=up*stop-gravity*stop*stop/2;
    const flight=stop+Math.sqrt(2*(peak-dy)/gravity);
    const y=t=>t<=stop?up*t-gravity*t*t/2:peak-gravity*(t-stop)**2/2;
    return {flight,peak,reach:flight*speed,height:y,dy,stop};
  }
  function liftPath(k,j,speed,x0,y0,scale,f){
    const pos=t=>[x0+speed*t*scale,y0-j.height(t)*scale];
    const points=sample(51,t=>pos(t*j.flight));
    k.dash(points,k.ink,2.5);
    const [x,y]=points.at(-1);
    k.oval(x,y,6,6,k.yellow,k.ink,1.5);
    k.person(...pos(f*j.flight),1.12);
  }
  family({
    group:'Jump geometry',selector:'Landing profile',question:'Can this jump be completed with the current movement settings?',start:'landing-margin',
    controls:['Gap/1.5 5.5 0.1/ m','Horizontal speed/2.5 7.5 0.1/ m per s','Landing width/0.6 3.2 0.1/ m'],
    defaults:[3.2,4.6,1.7],refs:'platform arc sizes',
    heading:'Use the descending crossing, then check both edges',
    evidence:'The courier launches from the lip at 8 m per second upward with gravity of 18 m per second squared. The height is initial upward speed times time minus half the gravitational acceleration times time squared. The second crossing of landing height decides the result. The test treats feet as a point and ignores side collisions, air control and recovery after landing.',
    experiment:'Keep horizontal speed fixed and compare landing heights. Narrow the landing until a jump that clears the near edge passes the far edge. The gold dot marks the tested crossing.',
    rows:[
      ['landing-margin','Landing margin','Clearing the first edge is only half the test. The landing must also include the point where the courier comes back down.','A jump from the last possible pixel may be mathematically valid and still hard to read or repeat.','Place the gold projection between the two edges of the second pier.','Size the landing for actual jump reach. Preserve the movement settings.','Sample several takeoff positions and speeds. Record shortfalls and overshoots separately.'],
      ['raised-landing','Raised landing','The descending arc meets a higher deck sooner. An otherwise identical gap can become unreachable.','If the deck rises above the jump apex there is no crossing at all.','Compare the gold point with the same gap at equal height.','Raise the target while preserving movement physics. Adjust horizontal distance only as needed.','Verify the apex clears the ledge and measure where the downward arc first contacts its top.'],
      ['lower-landing','Drop landing','A lower surface allows more time in the air. Extra horizontal travel can turn a once comfortable gap into an overshoot.','A camera that hides the lower landing makes a feasible drop difficult to judge.','Look at the gold point moving toward the far edge.','Place a lower landing inside the expected downward trajectory. Preserve speed and show the destination before takeoff.','Test short and full approaches. Check for overshoot and for an opportunity to see the landing.'],
      ['head-bump','Overhead clearance','An overhead beam removes upward velocity early. The resulting drop shortens the horizontal reach.','Sloped ceilings, head shape and different collision responses can yield a different arc.','The roof catches the courier at 0.82 m of foot rise. The arc turns downward immediately.','Inspect head clearance over the launch. Preserve the deck spacing and move the interfering beam.','Track the first head collision and measure how much airtime and distance are lost. Retest after moving the ceiling.']
    ],
    build([m,gap,speed,width]){
      const j=jump(m,speed),delta=j.reach-gap;
      const bad=delta< -1e-7||delta>width+1e-7;
      const key='Reach · '+Number(j.reach.toFixed(2))+' m';
      const value=bad?(delta<0?'Short by ':'Overshoot by ')+Number(Math.abs(delta<0?delta:delta-width).toFixed(2))+' m':
        'Nearest edge · '+Number(Math.max(0,Math.min(delta,width-delta)).toFixed(2))+' m';
      return {context:'Side view · one leap',j,bad,key,value,delta,cue:'Gold dot · descending crossing',units:j.flight.toFixed(2)+' s in air',
        summary:key+' in '+j.flight.toFixed(2)+' seconds. '+value+'. '+(bad?'Misses the top.':'Contacts the top.'),
        marks:[['Takeoff',0],['Apex',j.stop/j.flight],['Crossing',1]],focus:.85};
    },
    draw(k,{j,bad},f,[m,gap,speed,width]){
      k.skyline(312);
      const x=160,y=249,n=54,dx=x+n*gap,dy=y-j.dy*n;
      k.pier(15,y,x-15);k.pier(dx,dy,n*width,207,bad?k.fire:k.foam);
      if(m===3)k.plate(119,y-.82*n-51,155,12,k.ink);
      k.dash([[x-18,dy],[664,dy]],'#2544506e',1.5);
      liftPath(k,j,speed,x,y,n,f);
      k.badge((x+dx)/2,317,gap.toFixed(1)+' m gap');
      k.badge(dx+n*width/2,dy+33,width.toFixed(1)+' m deck');
    }
  });

  family({
    group:'Moving platforms',selector:'Platform motion',question:'Which takeoff times actually reach a moving ledge?',
    controls:['Oscillation/0.2 1.4 0.1/ m/Distance to either side of the midpoint.','Period/1.2 5.2 0.2/ s','Takeoff phase/0 99/%/Select the launch moment within the repeating cycle.'],
    defaults:[.9,3.2,15],refs:'arc platform rhythm',
    heading:'The landing moves while the courier is airborne',
    evidence:'These synthetic piers move sinusoidally. Takeoff speed is 4.5 meters per second relative to the world, with no inherited motion. The endpoint must land on the moving 1.4 meter deck. The strip samples 100 equally spaced launches per cycle and checks the deck at arrival. A moving takeoff uses the lip position at launch.',
    experiment:'Pin the single moving target and switch to shared motion. Pause at Landing. Change the launch phase, then the period. Watch how the green windows move or disappear.',
    rows:[
      ['moving-landing','Moving landing','A moving target can leave the destination before the jump finishes. Its future position determines whether a launch works.','The strip samples discrete phases. A very brief successful interval could fall between samples.','The vertical mark picks one launch from the mint windows.','Place a moving landing so its arrival window overlaps the player’s jump. Preserve horizontal speed.','Sweep launch times over a complete cycle and check the platform position at touchdown.'],
      ['moving-takeoff','Moving takeoff','Waiting lets the launch edge carry the courier closer to a fixed target. Range from the edge stays constant.','Games that add platform velocity to the jump need a different launch calculation.','The departure line moves relative to the stationary second pier.','Use a translating departure platform with a clear launch cue. Keep the landing fixed.','Test takeoff near both extremes and at maximum platform speed. Record how inherited velocity is handled.'],
      ['shared-phase','In-phase platforms','Two platforms moving together keep the instantaneous gap constant. During a jump the target still travels, so takeoff time can matter.','A constant-looking gap can conceal a narrow timing window. Provide a motion reference.','Watch the aligned piers and the fixed gold landing point during the leap.','Synchronize the two moving piers without changing their resting gap. Preserve jump physics.','Compare takeoff and landing positions one airtime apart. Verify the available timing window at both travel directions.'],
      ['opposed-phase','Opposing platforms','Opposite motion alternately pinches and expands the gap. A near approach can offer an obvious launch cue.','The smallest present gap may not coincide with a good landing one flight later.','Check whether the nearest approach lines up with a mint window.','Move the two platforms in opposite phases. Keep their midpoint separation fixed.','Check minimum separation throughout a cycle. Verify a repeatable launch and landing with room for input error.']
    ],
    build([m,a,period,phase]){
      const speed=4.5,j=jump(0,speed),q=phase/100;
      const wave=z=>a*Math.sin(2*Math.PI*z);
      const left=z=>m===0?0:wave(z);
      const right=z=>4+(m===1?0:(m===3?-1:1)*wave(z));
      const error=z=>right(z+j.flight/period)-left(z)-j.reach;
      const ok=z=>Math.abs(error(z))<=.7+1e-8;
      const flags=Array.from({length:100},(_,i)=>ok(i/100));
      const good=flags.filter(Boolean).length;
      const key=good+' of 100 launch times fit';
      const value=ok(q)?'This jump lands':'This jump misses';
      return {context:'Timed launch',key,value,flags,q,j,speed,left,right,period,error,bad:!ok(q),cue:'Mint · valid launch',units:'100 samples per cycle',
        summary:key+'. '+value+' with '+Math.abs(error(q)).toFixed(2)+' m between the feet and the deck center at touchdown.',
        marks:[['Launch',0],['Apex',.5],['Landing',1]],focus:.95};
    },
    draw(k,{j,left,right,period,q,flags,bad,speed},f){
      k.skyline(315);
      const x=175,y=239,n=71,z=q+f*j.flight/period;
      const base=x+n*left(q),a=x+n*left(z),b=x+n*right(z);
      k.dash([[x-100,y+48],[x+100,y+48]],k.ink);
      k.dash([[x+2.6*n,y+48],[x+5.4*n,y+48]],k.ink);
      k.plate(a-85,y,85,23,k.yellow);k.plate(b-.7*n,y,n*1.4,23,k.foam);
      k.line([[base,y-12],[base,y+21]],'#cc582d',2.4);
      liftPath(k,j,speed,base,y,n,f);
      k.badge(554,92,'Phase '+Math.round(q*100)+'%');
      k.box(52,308,620,30,k.ink,6);k.gemBar(65,318,594,flags,q,k.foam,'#bb5d40');
    }
  });

  family({
    group:'Rhythm groups',selector:'Obstacle spacing',
    question:'Why do evenly timed jumps stop working in the middle of this stretch?',
    controls:['Run speed/100 285 5/ px per s','Action recovery/0.15 0.85 0.05/ s/Delay before the same action can trigger again.'],
    defaults:[180,.45],refs:'rhythm beats platform',
    heading:'Measure the time between required actions',
    evidence:'Smith and colleagues use rhythm groups to connect movement timing with geometry in platform levels. These six gates form one strip. The courier attempts an action at each gate. A successful action starts recovery. A miss does not restart it. Red marks show missed inputs in this deterministic drill, independent of player skill.',
    experiment:'Match every action at a steady pace. Pin that strip, then choose a compressed ending. Compare the last two arrivals with the recovery interval.',
    rows:[
      ['regular-rhythm','Regular pulse','Even spacing creates a repeatable action interval at a fixed speed. The interval can be checked directly against recovery time.','Steady spacing stops producing steady timing if the player accelerates or has to land first.','Watch the six vertical marks pass the courier at equal intervals.','Set a repeating obstacle interval from measured travel speed. Preserve the recovery rules.','Measure consecutive action times and test a slower and faster traversal.'],
      ['accelerating-rhythm','Accelerating sequence','Decreasing the spacing shortens later intervals without increasing the player’s actual speed.','A final gap below the action recovery time cannot be solved by better rhythm alone.','The last marks cluster. Look for red crosses at the end.','Tighten spacing progressively through the final stretch. Keep the number of actions fixed.','Check the shortest interval against movement and recovery limits at the fastest allowed speed.'],
      ['alternating-rhythm','Alternating intervals','A short interval followed by a longer one forms a repeatable pair. The long interval can restore room for recovery.','An average interval that looks safe may hide an impossible short beat.','Inspect the narrow pairs of marks. Test whether the second input in each pair succeeds.','Arrange alternating short and long action intervals. Preserve total duration.','Test every adjacent pair. Confirm the shorter interval is achievable without slowing down unexpectedly.'],
      ['recovery-platform','Recovery stretch','A larger gap splits the sequence into two clusters and gives the player a moment without required input.','Compressing the remaining beats to keep the total length fixed can make both clusters harder.','Pause in the middle gap. Compare the narrow spacing on either side.','Insert a recovery stretch between two challenge groups. Keep the overall travel distance fixed.','Measure the longest break and the shortest remaining input window. Verify each cluster separately.']
    ],
    build([m,speed,cool]){
      const intervals=[[96,96,96,96,96],[136,116,96,76,56],[60,150,60,150,60],[64,64,224,64,64]][m];
      const gates=[118];
      for(const size of intervals)gates.push(gates.at(-1)+size);
      let ready=0;
      const hits=gates.map(x=>{
        const t=(x-56)/speed;
        if(t+1e-7<ready)return false;
        ready=t+cool;return true;
      });
      const times=intervals.map(d=>d/speed);
      const misses=hits.filter(a=>!a).length;
      const key='Tightest interval · '+Math.min(...times).toFixed(2)+' s';
      const value=misses?misses+' missed action'+(misses===1?'':'s'):'All six actions fit';
      return {context:'Required inputs',key,value,gates,hits,intervals,times,bad:!!misses,
        cue:'Mint · ready on arrival',units:'Bars · recovery distance',
        summary:key+'. '+value+'. Full traverse takes '+(608/speed).toFixed(2)+' seconds.',
        marks:[['First gate',62/608],['Middle',.5],['Last gate',542/608]]};
    },
    draw(k,{gates,hits},f,[m,speed,cool]){
      k.skyline(309);k.pier(14,230,695);
      const x=56+608*f;
      let h=0;
      gates.forEach((g,i)=>{
        const col=hits[i]?k.teal:k.rust;
        k.box(g-4,164,9,65,col,3);
        k.badge(g,141,hits[i]?'✓':'×',col,'white',28);
        k.line([[g,270],[g,312]],'#fad8a894',2);
        if(hits[i])k.box(g,277,speed*cool,10,k.foam,3);
        const t=(x-g)/speed;
        if(t>=0&&t<cool&&hits[i])h=32*Math.sin(Math.PI*t/cool);
      });
      k.line([[x,103],[x,315]],'#fff9e198',1.8);
      k.person(x,230-h,1.3);
      k.badge(132,83,(608*f/speed).toFixed(2)+' s');
    }
  });

  family({
    group:'Hazard timing',selector:'Barrier cycle',
    question:'How do I tell whether there is a safe time to cross every barrier?',start:'timing-window',
    controls:['Crossing time/1.6 6 0.1/ s/Time from the first end of the pier to the other.','Open fraction/20 95 5/%/Each gate repeats every two seconds.','Start phase/0 99/%/Choose when the walk begins.'],
    defaults:[4,50,20],refs:'platform rhythm challenge',
    heading:'Intersect the open times along the route',
    evidence:'Each vertical barrier has a two-second cycle. The drill checks the exact crossing time of a point traveler at each gate. A launch succeeds only if all three checks succeed. The last layout allows waiting just before a closed gate. The meter samples 100 start phases and ignores reaction, body width and acceleration.',
    experiment:'Set the crossing time to four seconds. Compare synchronized gates with staggered gates. Increase the open fraction and identify the first continuous safe stretch for the chosen schedule.',
    rows:[
      ['timing-window','Synchronized hazards','Three barriers sharing one clock can close during the same traversal. The openings must line up with arrival times.','A single safe moment can be too short to discover or execute. Check the width of the window.','The three gate bars turn mint together. Check the launch strip below.','Coordinate hazards on a shared clock. Preserve travel speed and stage length.','Sample starts across an entire cycle and log failed crossings by gate. Verify a usable band of valid starts.'],
      ['traveling-window','Traveling window','Delayed openings can follow the player down the pier. A safe interval moves from gate to gate.','A slower player can lose the window even when every individual gate is generous.','Watch each gate change a half cycle later than its neighbor.','Phase the barriers to follow the intended running pace. Preserve each open duration.','Test a range of player speeds and early and late launches. Confirm a readable opening crosses the full path.'],
      ['phase-offset','Staggered hazard phases','Independent offsets create a pattern that can require waiting or a change of speed halfway through.','Three individually passable barriers can leave no continuous run at the chosen speed.','Compare the mismatched gate bars with the combined strip.','Offset the hazard cycles to create an intentional timing problem. Preserve an accessible route.','Check the intersection of valid starting times. If empty, add a safe waiting place or adjust the offset.'],
      ['waiting-pocket','Safe waiting pockets','A safe place before each barrier splits a compound timing test into separate local decisions.','Waiting is useful only when the player can stop, recognize safety and resume in time.','The courier stops before a closed barrier, then resumes when it opens.','Place sheltered recovery pockets between independent hazard cycles. Keep individual timings intact.','Arrive during every closed phase and confirm the player can wait safely and restart without taking damage.']
    ],
    build([m,time,open,phase]){
      const delay=[[0,0,0],[0,.5,1],[0,.28,.67],[0,.28,.67]][m],q=phase/100;
      const gates=[.25,.5,.75],angle=(i,t,start)=>((t/2+start-delay[i]+2)%1);
      const run=start=>{
        let waiting=0;
        const arrivals=gates.map((p,i)=>{
          const a=time*p+waiting,phi=angle(i,a,start),clear=phi<open/100-1e-8||phi>1-1e-8;
          const hold=clear||m!==3?0:(1-phi)*2;
          waiting+=hold;
          return {i,p,arrive:a,hold,clear:clear||m===3};
        });
        return {waiting,arrivals,total:time+waiting,ok:arrivals.every(e=>e.clear)};
      };
      const path=run(q),success=Array.from({length:100},(_,i)=>run(i/100).ok);
      const count=success.filter(Boolean).length;
      const key=count+' of 100 starts clear';
      const value=m===3?round(path.waiting)+' s waiting':path.ok?'All clear':'Barrier contact';
      return {context:'Walk and wait',key,value,bad:!path.ok,angle,gates,path,success,q,
        cue:'Bottom strip · clear starts',units:'One cycle · 2 s',
        summary:key+'. '+value+'. The recorded trip takes '+path.total.toFixed(2)+' seconds including waits.',
        marks:path.arrivals.map(e=>['Gate '+(e.i+1),e.arrive/path.total])};
    },
    draw(k,{angle,gates,path,success,q},f,[m,time,open]){
      k.sea();k.plate(42,108,635,145);
      const t=path.total*f;
      let held=0;
      path.arrivals.forEach(({i,p,hold,arrive,clear})=>{
        held+=clip(t-arrive,0,hold);
        const x=61+600*p,phase=angle(i,t,q);
        const closed=phase>=open/100-1e-8&&phase<=1-1e-8;
        if(m===3)k.box(x-39,152,42,58,'#6dc8ad',5);
        k.box(x-6,106,12,closed?148:32,closed?k.rust:k.teal,3);
        k.box(x-6,221,12,32,closed?k.rust:k.teal,3);
        k.gemBar(x-60,80,120,Array.from({length:100},(_,j)=>j<open),phase,k.foam,'#c37457');
        k.badge(x,275,clear?hold?round(hold)+' s wait':'Clear':'Hit',clear?k.teal:k.rust);
      });
      k.flag(662,181);k.runner(61+600*(t-held)/time,181);
      k.gemBar(60,313,600,success,q,k.foam,'#c37457');
    }
  });

  family({
    group:'Retries and loss',selector:'Checkpoint rule',
    question:'How much time does a player lose repeating this walk to the boss?',start:'checkpoint-spacing',
    controls:['Mistake position/54 96 1/%/The same obstacle stops the runner on each failed attempt.','Failed attempts/1 6/ tries','Walk speed/2 7 0.5/ m per s/The complete route is 60 meters.'],
    defaults:[87,3,4],refs:'retries difficulty tests',
    heading:'Separate the hard problem from the walk back to it',
    evidence:'Yacht Club Games describes experiments with hidden, paid and breakable checkpoints. Here a sequence of identical failures precedes one successful attempt. Restarting is instantaneous. A lost checkpoint trades its function for an illustrative reward. The strip estimates repeated walking only. It cannot tell whether repeating the earlier rooms is helpful practice.',
    experiment:'Set three failures at 87 percent of the route. Compare restarting a 60 meter level with restarting at each room entrance. Move the mistake just before a checkpoint.',
    rows:[
      ['full-restart','Full-level restart','Replaying the entire approach gives the whole sequence a shared consequence for failure.','A faraway difficulty spike can force players to repeat mastered content more often than they practice the hard part.','Each return arc lands at the start. Read the repeated distance.','Use a full restart only where the complete run is the intended test. Keep individual room difficulty stable.','Measure repeated travel separately from time spent attempting the difficult action. Check an assisted restart option.'],
      ['checkpoint-spacing','Room checkpoints','A checkpoint at each room entrance caps the distance repeated on most failures. A small shift in obstacle position can change the active checkpoint.','A checkpoint placed in danger can create a death loop. Validate the restored state as well as the position.','Cross the 75 percent marker with the mistake slider and watch the retry origin jump.','Save at safe room entrances. Preserve encounter order and the intended challenge inside each room.','Fail before and after each save. Verify restored inventory, enemy state and time to the next meaningful decision.'],
      ['boss-runback','Pre-encounter checkpoint','Starting close to the encounter focuses practice on the obstacle itself.','A very close restart can omit the recovery or preparation a player needs.','The final checkpoint moves with the challenge, leaving a short six-meter approach.','Put a safe restart shortly before the difficult encounter. Preserve the encounter and approach cue.','Retry several times. Verify there is time to prepare and no mandatory repeated errand.'],
      ['breakable-checkpoint','Breakable checkpoint','Giving up the latest checkpoint in exchange for a reward makes the player choose how much progress to risk.','An accidental activation can remove a needed recovery point. Explain the cost and require a deliberate action.','The crossed marker is inactive. Follow the return to the preceding checkpoint.','Offer an explicit reward for voluntarily giving up a checkpoint. Preserve a safe earlier recovery option.','Compare keeping and spending the checkpoint. Check confirmation, reward persistence and exact restart location.']
    ],
    build([m,pos,n,speed]){
      const failure=pos*.6;
      const rooms=[0,15,30,45],past=rooms.filter(x=>x<=failure);
      const lost=m===3?past.at(-1):null;
      const saves=m===0?[0]:m===2?[0,failure-6]:rooms;
      const resume=saves.filter(x=>x<=failure&&x!==lost).at(-1);
      const repeat=failure-resume,total=60+n*repeat;
      const key=round(repeat*n)+' m walked again',value=round(repeat*n/speed)+' s added';
      const runner=f=>{
        const d=f*total,count=d<failure?0:Math.min(n,Math.floor((d-failure)/repeat+1e-8)+1);
        return {position:d-count*repeat,count};
      };
      return {context:'60 m route',saves,lost,resume,failure,n,speed,runner,total,key,value,
        cue:'Curved arrow · reset',units:'Last attempt succeeds',
        summary:key+' over '+n+' failed attempts. '+value+' before the eventual finish. Reset point at '+round(resume)+' meters.',
        marks:[['Failure',Math.max(0,failure/total-.006)],['Retry',failure/total+.003],['Complete',1]],
        focus:failure/total+.025};
    },
    draw(k,{saves,lost,resume,failure,n,speed,runner,total},f){
      const X=x=>60+x*10,p=runner(f);
      k.skyline();k.pier(15,236,695);
      for(const x of [15,30,45])k.dash([[X(x),241],[X(x),311]],'#fff9cd',1.8);
      for(const x of saves){
        k.flag(X(x),236,x===lost?k.fire:k.foam);
        if(x===lost){k.line([[X(x)-8,204],[X(x)+22,234]],k.rust,4);k.line([[X(x)-8,234],[X(x)+22,204]],k.rust,4)}
      }
      k.flag(X(60),236);
      const q=sample(33,t=>[mix(X(failure),X(resume),t),173-62*Math.sin(Math.PI*t)]);
      k.line(q,k.rust,3);k.arrow(q.at(-4),q.at(-1),k.rust,8,1);
      k.line([[X(failure),180],[X(failure),239]],k.rust,4);
      k.person(X(p.position),236,1.1);
      k.badge(136,86,'Attempt '+(p.count+1)+' of '+(n+1));
      k.badge(558,84,(f*total/speed).toFixed(1)+' s walked');
      k.badge(X(resume),283,'Save · '+round(resume)+' m');
    }
  });
  L.jump=jump;
})();
