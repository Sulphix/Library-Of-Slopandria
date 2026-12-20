// Cover, guard patterns, route cost and encounter staging. Collision and
// visibility are independent game rules. Distances in plan view use pixels.
(() => {
  'use strict';
  const L=window.guide.port,{family,clip,mix,mainLength,at,length,round,percent,rays,hit,blocked,limits,room,sample}=L;
  const tau=Math.PI*2;
  const tactical=['Game Developer · The metrics of space','https://www.gamedeveloper.com/design/the-metrics-of-space-tactical-level-design'];
  const first=['Game Developer · Landmarks and occlusion','https://www.gamedeveloper.com/design/practical-guide-on-first-person-level-design'];
  function probe(m,h,eye,f){
    const duck=f>=.28&&f<.78,high=duck?.82:1.55;
    const source=[0,eye],target=[8,high];
    const current=m===3&&f>.58?.24:h;
    const wall=[5,0,.4,current];
    const contact=hit(source,target,wall);
    const stop=contact!=null;
    return {duck,source,target,wall,contact,high,current,stop,hidden:m!==2&&stop,safe:m!==1&&stop};
  }
  family({
    group:'Properties of cover',selector:'Barrier rule',
    question:'Why can the player hide here but still get tagged?',start:'concealment',
    controls:['Screen height/0.4 2.8 0.1/ m','Beacon height/0.7 3.3 0.1/ m'],
    defaults:[1.5,2],refs:'cover sight',links:[first],
    heading:'Run two independent line tests',
    evidence:'The level designer can assign separate rules to a visibility test and a hit test. In this side view the same segment connects a game beacon to a target point. The cyan sight check and the gold tagging pulse test different blocking rules. Crouching lowers the target. In the last case a scripted event lowers the barrier after 58 percent of the replay.',
    experiment:'Pause while crouched and compare a cloth screen with a transparent shield. Increase beacon height until the segment clears the top regardless of material.',
    rows:[
      ['solid-cover','Hard cover','An opaque solid barrier can interrupt both sight and a game hit test. The segment must intersect the barrier for either effect to apply.','A visible crouch animation may not lower the actual target point. Check its location in the simulation.','Compare the standing and lowered target rays at the top of the crate.','Block sight and game hits with the same solid cover geometry. Preserve the movement path.','Check both tests separately in each stance and from an elevated source.'],
      ['concealment','Concealment','A screen can hide a character visually while allowing a game pulse to pass through.','Players may assume that an opaque object protects them. Show the difference through material and feedback.','The mint ray stops on the cloth while the gold pulses continue.','Mark the curtain as visual concealment. Keep movement and hit rules separate.','Check visibility, collision and pulse contact independently. Confirm the player can anticipate each result.'],
      ['transparent-cover','Transparent shield','A clear barrier lets the player survey the other side while stopping game hits.','A transparent shield needs a legible boundary or players may expect clear passage.','The mint ray reaches the courier while the gold pulse stops at the panel.','Add a transparent blocking barrier with a visible edge. Preserve line of sight.','Confirm that the target remains visible, the contact test stops and the effect reads against several backgrounds.'],
      ['temporary-cover','Temporary cover','A barrier that loses height changes the usable shelter over time. The same position can become exposed during a fight.','A sudden loss without advance warning leaves little time to choose a new route.','Pause before and after the barrier drops while the courier remains crouched.','Stage a clearly warned change in cover height. Keep a second escape option.','Compare contact and visibility before and after the event. Verify the player has time to move.']
    ],
    build([m,h,eye]){
      const mid=probe(m,h,eye,.4),final=probe(m,h,eye,.7);
      const text=a=>(a.hidden?'Hidden':'Seen')+' · '+(a.safe?'shielded':'taggable');
      const key='Crouching · '+text(mid),value=m===3?'Later · '+text(final):'Standing · '+text(probe(m,h,eye,0));
      return {context:'Two line tests',key,value,probe:f=>probe(m,h,eye,f),summary:key+'. '+value+'. The beacon and target are eight game meters apart.',
        cue:'Mint · sight',units:'Gold · tagging pulse',focus:m===3?.67:.4,
        marks:[['Stand',.1],['Crouch',.4],['Later',.72]]};
    },
    draw(k,M,f,[m]){
      const {hidden,safe,current,duck,contact,source,target}=M.probe(f),X=x=>89+66*x,Y=y=>302-y*67;
      k.skyline(317);k.pier(12,302,697);
      k.box(82,Y(source[1]),14,source[1]*67,k.ink);k.oval(89,Y(source[1]),15,15,k.ink);
      const w=X(5),h=67*current;
      if(m===0||m===3)k.crate(w,302-h,26,h);
      if(m===1){
        k.box(w,302-h,26,h,'#994d73',3,k.ink,1.2);
        for(let i=0;i<3;i++)k.box(w+3+8*i,302-h,3,h,'#df8a97');
      }
      if(m===2){k.box(w,302-h,26,h,'#adfff575',1,k.teal,3);k.line([[w+7,293],[w+7,313-h]],'white',3)}
      k.person(X(8),302,duck?1.9:3.47);
      const ray=t=>[X(t*8),Y(mix(source[1],target[1],t))];
      const a=ray(0),b=ray(hidden?contact:1);
      k.line([a,b],k.ink,5);k.line([a,b],k.foam,2.4);
      const p=ray((f*6%1)*(safe?contact:1));
      k.oval(...p,7,7,k.yellow,k.ink,2);
      k.oval(...ray(1),5,5,k.fire,k.ink,1.7);
      k.badge(295,83,(hidden?'Hidden':'Seen')+' · '+(safe?'shielded':'taggable'),safe?k.teal:k.rust);
    }
  });

  function longest(list,value){
    let hi=0,streak=0;
    for(const n of list){streak=n===value?streak+1:0;hi=Math.max(hi,streak)}
    return hi;
  }
  function cone(k,origin,walls,center,spread,range=780,tint='#f2824060'){
    const dots=rays(origin,[...walls,...limits],center-spread/2,spread,range,88);
    k.line([origin,...dots,origin],'#b6422775',1.5,tint);
    k.oval(...origin,13,13,k.rust,k.ink,2);k.oval(...origin,5,5,k.yellow);
    k.line([origin,[origin[0]+Math.cos(center)*18,origin[1]+Math.sin(center)*18]],'white',2.2);
  }
  family({
    group:'Cover layout',selector:'Placement',question:'How much of the crossing is exposed between obstacles?',
    controls:['Total obstacle width/108 324 6/ px/Keep the total amount of solid cover fixed across patterns.','Courier lane/242 305/ px/Move the walk toward or away from the screens.'],
    defaults:[180,275],refs:'cover arena',links:[tactical],
    heading:'Check the longest exposed interval as well as the total',
    evidence:'The same amount of cover can form one continuous obstruction or many short breaks. Here a fixed source checks 300 evenly spaced midpoints along a straight crossing. Each sample represents two plan pixels. This geometric comparison assumes an unchanging direction and speed. It measures visibility with no guessing about actual damage.',
    experiment:'Keep total width at 180. Compare the central slab and the spaced islands. Find a layout where total exposure and the longest continuous interval give different impressions.',
    rows:[
      ['central-cover','Central cover','A wide block in the center creates one large hidden region. The ends of the crossing can still be open.','One central object can also hide the exit or make the approach predictable.','Read the length of the continuous mint band.','Place one central cover object to create a substantial pause. Keep the route endpoints and travel speed fixed.','Record both exposed stretches separately and check the next exit is discoverable from shelter.'],
      ['edge-cover','Edge cover','Separating cover into two sides can shelter the start and end while leaving the center as a commitment.','A long uncovered middle can make crossing unattractive even when both ends are comfortable.','Find the longest rust segment between the two outer shelters.','Protect the approach and exit while leaving a readable middle crossing. Preserve total cover width.','Measure the central exposure from both directions and confirm the far shelter is reachable.'],
      ['cover-islands','Cover islands','Several small objects interrupt exposure at multiple points, allowing repeated movement between stops.','Objects too small for the moving body may look safe when only the center point is hidden.','Compare the number of short rust gaps with the single central slab.','Distribute small shelters along a crossing. Preserve the total cover width and the player speed.','Sweep the full character bounds along the route. Record both time out of cover and the longest gap.'],
      ['offset-cover','Staggered cover','Moving alternate obstacles closer to the source changes the reach of their shadows without changing their widths.','Cover that works from one source can expose the same location to a second angle.','Compare the different wedges behind the four obstacles.','Offset alternating shelter positions in depth. Keep the total width unchanged.','Check the resulting sightline gaps from each likely source and repeat at a second crossing depth.']
    ],
    build([m,w,y]){
      const centers=[[360],[228,492],[188,302,418,532],[188,302,418,532]][m],size=w/centers.length;
      const walls=centers.map((x,i)=>[x-size/2,m===3?151+49*(i%2):182,size,19]);
      const origin=[360,91];
      const travel=f=>[60+600*f,y];
      const seen=Array.from({length:300},(_,i)=>!blocked(origin,travel((i+.5)/300),walls));
      const key=percent(seen.filter(Boolean).length/300)+' of walk exposed';
      const value='Longest gap · '+longest(seen,true)*2+' px';
      return {context:'One fixed source',key,value,walls,origin,travel,seen,summary:key+'. '+value+'. Tested every two plan pixels.',
        cue:'Rust band · exposed',units:'Mint · screened',marks:[['Enter',0],['Cross',.5],['Exit',1]]};
    },
    draw(k,{origin,walls,travel,seen},f){
      room(k,walls);cone(k,origin,walls,Math.PI/2,Math.PI);
      k.dash([travel(0),travel(1)],k.ink,2.8);
      const p=travel(f);
      if(!blocked(origin,p,walls))k.line([origin,p],k.rust,2);
      k.runner(...p);
      k.gemBar(60,331,600,seen,f,k.fire,k.foam);
    }
  });

  function viewGuard(a,p,walls){
    const [u,theta,angle,range]=a;
    const delta=Math.atan2(p[1]-u[1],p[0]-u[0])-theta;
    return Math.cos(delta)>=Math.cos(angle/2)-1e-8&&length(u,p)<=range&&!blocked(u,p,walls);
  }
  function sentries(m,t,aperture){
    const q=t*tau/6,angle=aperture*Math.PI/180;
    return [
      [[[360,137],q,angle,235]],
      [[[360,106],Math.PI/2+1.12*Math.sin(q),angle,300]],
      [[[360+186*Math.sin(q),106],Math.PI/2,angle,251]],
      [[[201,107],Math.PI/2+.92*Math.sin(q),angle,256],[[515,107],Math.PI/2-.92*Math.sin(q),angle,256]]
    ][m];
  }
  family({
    group:'Patrol timing',selector:'Watcher pattern',question:'Where could the courier slip through a moving field of view?',start:'guard-sweep',
    controls:['Sweep width/20 130 5/°/Full angle of each active view cone.','Start delay/0 5.9 0.1/ s/Patrols repeat every six seconds.','Travel time/3 10 0.25/ s'],
    defaults:[60,2.4,6],refs:'risk challenge cover',
    links:[['GDC · Level building for stealth gameplay','https://gdcvault.com/play/1013435/Level-Building-for-Stealth']],
    heading:'Sample exposure in space and time',
    evidence:'Tremblay and colleagues compared several risk measures in a stealth game study. Path distance to an enemy best matched judgments in their small study. This drill asks a narrower question. At 241 samples, is the courier inside at least one unobstructed view cone? The measured time is an estimate. It is not a prediction of fear, difficulty or detection by sound.',
    experiment:'Pause at the first exposed sample if one exists. Increase start delay by half a second and compare the rust sections. Check whether a continuous run can avoid the cones entirely.',
    rows:[
      ['rotating-light','Rotating lookout','A full rotation gives each direction a recurring blind interval. Arrival time and sight range decide whether the route overlaps the beam.','An unbroken rotating pattern can demand long waits near a single crossing.','Find the blank side behind the indicator as the beam passes.','Time a revolving lookout around a visible cycle. Keep the route and traversal speed fixed.','Scan start delays for a reachable crossing and verify an observable cue before the beam returns.'],
      ['guard-sweep','Sweeping lookout','A reversing sweep spends more time near its extremes. A route can be exposed on both the outward and return pass.','A sweep that reverses off-screen may feel unpredictable. Make the limits visible from the waiting spot.','Watch the cone slow before reversing direction. Check both visits to the same lane.','Place a sweeping sentry with a readable reversal. Preserve its view limits and the route geometry.','Sample both sweep directions at multiple arrival times. Confirm a repeatable opening at ordinary movement speed.'],
      ['patrol-lane','Patrol lane','A moving observer changes the sightline around each obstacle. A spot hidden at one end of the patrol can be exposed at the other.','This path reverses smoothly and ignores sounds or investigation. Actual alert states can change its timing.','Pause when the light passes the end of the screen and compare its shadow.','Place an observer on a lateral patrol. Preserve the existing cover and provide a readable wait point.','Test hiding positions across the entire route, including both turnarounds and the middle crossing.'],
      ['overlap-watch','Overlapping patrols','Two fields can cover one another’s blind intervals. A crossing must avoid both at the same time.','A route that works against each observer separately may have no joint opening.','Look at the areas where both moving cones overlap.','Coordinate two lookout fields around one shared crossing. Preserve the single-observer ranges.','Evaluate exposure to either field at each instant. Check the joint safe window at several speeds.']
    ],
    build([m,a,delay,duration]){
      const walls=[[244,179,73,25],[434,165,65,21]];
      const pos=f=>[59+602*f,257],guards=f=>sentries(m,delay+duration*f,a);
      const seen=sample(241,f=>guards(f).some(q=>viewGuard(q,pos(f),walls)));
      const hits=seen.filter(Boolean).length,first=seen.indexOf(true);
      const key=hits+' of 241 points exposed';
      const value='About '+(hits*duration/241).toFixed(2)+' s in view';
      return {context:'Six-second patrol',walls,pos,guards,seen,key,value,bad:hits>0,
        summary:key+'. '+value+' on a '+duration+' second crossing.',
        cue:'Rust band · in a cone',units:'Mint · out of sight',
        marks:[['Start',0],[first<0?'Midpoint':'First exposure',first<0?.5:first/240],['Exit',1]],focus:first<0?.5:clip(first/240+.02)};
    },
    draw(k,{pos,guards,seen,walls},f,[m,a,delay,duration]){
      room(k,walls);k.dash([pos(0),pos(1)],k.ink,2);
      const runner=pos(f);
      for(const q of guards(f)){
        cone(k,q[0],walls,q[1],q[2],q[3]);
        if(viewGuard(q,runner,walls))k.line([q[0],runner],k.rust,2);
      }
      k.runner(...runner);k.flag(...pos(1));
      k.gemBar(59,298,602,seen,f,k.rust,k.teal);
      k.badge(100,92,(delay+duration*f).toFixed(2)+' s');
    }
  });

  family({
    group:'Risk routes',selector:'Route preference',
    question:'Why do players ignore the long path I built beside the main crossing?',start:'sheltered-route',
    controls:['Light position/220 500 5/ px','Run speed/65 155 5/ px per s/Movement on all three lanes.','Screen width/125 305 5/ px'],
    defaults:[480,105,205],refs:'risk route balance red',
    links:[['Klei · A stealth game postmortem','https://www.gamedeveloper.com/design/classic-postmortem-klei-entertainment-s-i-mark-of-the-ninja-i-']],
    heading:'A route can lose on distance and win on another cost',
    evidence:'These are three authored candidate walks. The watch light has a 218 pixel radius and the screen blocks it. The model samples 240 midpoints on each lane. Direct minimizes seconds, sheltered minimizes seconds in view and the compromise adds half the exposed time to travel time. The treasure walk requires visiting the optional pickup. None predicts player preference.',
    experiment:'Compare travel time and exposed time for all preferences. Move the watch light off center. Check which lane changes and whether the far side still earns its extra distance.',
    rows:[
      ['fast-route','Fastest route','A direct crossing saves movement time. That can outweigh exposure for a player racing a timer.','Distance is a poor proxy for time if different surfaces, locks or waits affect speed.','The courier takes the shortest centerline through the watch light.','Measure the fastest route with actual movement constraints. Keep start and finish fixed.','Time each route from identical starts and check whether any shortcut invalidates the intended decision.'],
      ['sheltered-route','Sheltered route','A longer path can spend less time in view by going behind a screen. That gives the detour a practical purpose.','Exposure time ignores repeated sightings, alert memory and the cost of reaching shelter.','Inspect the longer bottom lane and the dark edge behind the screen.','Provide a low-exposure route beside the fast lane. Keep travel speed fixed.','Measure walking time and visible time separately and test the route from several alert states.'],
      ['weighted-route','Time and exposure tradeoff','A weighted cost compares travel time with an extra cost for visible seconds. Changing a sightline can change the preferred route.','The tradeoff weight is a hypothesis about priorities. Players may value safety quite differently.','Move the light across the edge of the screen and see which lane wins.','Compare routes using explicit movement and exposure costs. Preserve the underlying map when changing those weights.','Vary each cost independently. Report when the selected route changes and whether observed choices agree.'],
      ['reward-detour','Optional reward detour','A valuable side object gives an exposed branch a separate purpose. The fastest exit can remain available.','If the reward is essential later, the branch has become mandatory for that goal.','Follow the upper lane through the gold pickup. Compare its visible seconds with the central lane.','Place an optional pickup on the exposed branch. Preserve a clear exit that avoids the reward.','Finish without the pickup. Compare travel and exposure for the collection route and the direct route.']
    ],
    build([m,x,speed,w]){
      const a=[57,200],b=[659,200];
      const routes=[[a,b],[a,[158,288],[561,288],b],[a,[230,140],[510,140],b]];
      const origin=[x,102],walls=[[360-w/2,227,w,22]];
      const paths=routes.map((path,i)=>{
        const travel=mainLength(path)/speed;
        const exposed=Array.from({length:240},(_,j)=>at(path,(j+.5)/240)).filter(p=>length(p,origin)<=218&&!blocked(p,origin,walls)).length*travel/240;
        return {i,path,travel,exposed,score:[travel,exposed,travel+.5*exposed,i===2?0:1][m]};
      });
      const best=[...paths].sort((a,b)=>a.score-b.score||a.travel-b.travel)[0];
      const key=round(best.travel)+' s walking';
      const value=round(best.exposed)+' s exposed';
      const picked=['Middle','Lower','Upper'][best.i];
      return {context:'Three approaches',origin,walls,paths,best,key,value,cue:'Solid · selected lane',units:picked+' route',
        summary:picked+' route. '+key+' and '+value+'. '+(m===2?'Weighted cost is '+round(best.score)+'.':'Compare the alternatives on the same map.'),
        marks:[['Depart',0],['Cross',.5],['Exit',1]]};
    },
    draw(k,{origin,walls,paths,best},f){
      room(k,walls);cone(k,origin,walls,Math.PI/2,Math.PI,218);
      for(const row of paths)k.dash(row.path,k.ink,2.4,6);
      k.line(best.path,k.teal,7.5);k.dash(best.path,k.foam,2,6);
      k.jewel(370,140);k.flag(...best.path.at(-1));
      const p=at(best.path,f);
      if(length(p,origin)<=218&&!blocked(p,origin,walls))k.line([origin,p],k.rust,2);
      k.onPath(best.path,f);
      k.badge(541,96,round(best.travel*f)+' s elapsed');
    }
  });

  const devices='https://dev.epicgames.com/documentation/en-us/fortnite/';
  const trigger=['Epic Games · Trigger delay and reset rules',devices+'using-trigger-devices-in-fortnite-creative'];
  family({
    group:'Arena entrances',selector:'Opening',question:'Can players read the fight before they step into it?',
    controls:['Entry line/25 60/%/Move the start signal along the walk.','Response delay/0.1 2.5 0.1/ s','Travel time/5 12 0.5/ s'],
    defaults:[40,1.3,8],refs:'encounter conflict arena',links:[trigger],
    heading:'Separate the preview from the start signal',
    evidence:'The Level Design Book distinguishes opening situations by who sees whom and who can act. This replay tracks when the player first sees the encounter and when the patrol becomes active. In the lookout case the guards activate at a second line one fifth of the course later. The timeline shows the actual programmed delay, independent of how long a player chooses to observe.',
    experiment:'Pin the visible approach and compare an ambush on the same line. Move that line later. Check whether the player gains warning time or only more empty walking.',
    rows:[
      ['foothold','Entry foothold','A visible but inactive group gives the player a starting position from which to read the arena. The crossing starts the response clock.','If every task can be completed from the entrance there is little reason to move into the arena.','Patrol markers are visible before the courier reaches the trigger.','Give players an initial observation point. Keep the fight and encounter roster fixed.','Record first sight and first pressure at several entry speeds. Confirm players can identify a viable first move.'],
      ['ambush','Ambush trigger','An empty approach changes when the courier crosses the activation line. The useful warning starts only when the patrol appears.','Repeated surprises lose their effect and can make every empty room feel suspicious.','The visible-warning band begins at the entry line.','Reveal the group after a clear threshold. Preserve a response interval and a reachable shelter.','Enter at full speed on a first attempt and after a retry. Check the first cue and the earliest possible response.'],
      ['preview-gate','One-way preview','The player sees the arena in advance, crosses a commitment point and receives a delayed response at the second line.','Unfinished side objectives or a poor view can turn a committed entry into a trap.','The gate closes behind the courier before the second line starts the response.','Preview the challenge from above before a deliberate one-way entry. Preserve time to orient after landing.','Check the view, commitment cue, escape policy and first active enemy from every entrance.'],
      ['staged-group','Staged reveal','A visible first group establishes the threat. A second group enters after the trigger, changing what the first view implied.','A second group appearing in plain sight can look like a technical fault. Stage a believable entrance.','One pair is visible in the first view. Another arrives at the signal.','Reveal a small initial group and bring in reinforcements from readable entrances. Preserve the original encounter total.','Compare the visible roster before and after the trigger. Confirm both entry paths and first responses are legible.']
    ],
    build([m,gate,delay,time]){
      const first=gate/100,line=first+(m===2?.2:0),seen=m===1?first:0;
      const active=line+delay/time;
      const total=Math.max(1,active+.12);
      const key='First sight · '+round(seen*time)+' s',value='Warning · '+round((active-seen)*time)+' s';
      return {context:'Encounter timing',first,line,active,seen,total,time,key,value,
        summary:key+'. '+value+' before patrol activation at '+round(active*time)+' seconds. '+(m===3?'Reinforcements enter at the signal.':''),
        cue:'Mint · visible before activation',units:'Rust · patrol active',focus:first*.8/total,
        marks:[['Approach',first*.7/total],['Signal',line/total],['Action',active/total]]};
    },
    draw(k,{first,line,active,seen,total,time},f,[m]){
      const t=total*f,x=p=>60+596*p;
      room(k,[[452,127,60,30],[453,235,60,30]]);
      const p=x(Math.min(1,t));
      if(t>=active)k.box(414,70,272,249,'#e4774a55');
      k.dash([[x(line),71],[x(line),304]],k.rust,3);
      if(m===2){
        const shut=t>=first;
        k.box(x(first)-5,70,10,shut?220:75,k.ink,2);
        k.box(x(first)-5,248,10,61,k.ink,2);
        k.arrow([x(first)-28,196],[x(first)+15,196],k.teal,9);
      }
      k.badge(x(line),91,'Signal');
      [[552,116],[619,116],[552,262],[619,262]].forEach(([a,b],i)=>{
        if(t<seen||m===3&&t<first&&i>=2)return;
        const shift=clip((t-active)*2.1)*70;
        k.runner(a-shift,b+(i<2?1:-1)*shift*.5,Math.PI,t>=active?k.fire:k.foam);
      });
      k.dash([[60,196],[656,196]],k.ink);
      k.runner(p,196);k.flag(656,196);
      k.badge(142,271,(t*time).toFixed(1)+' s');
      k.gemBar(60,300,596,sample(160,z=>z*total<active),f,k.teal,k.rust);
      if(seen>0)k.box(60,300,596*seen/total,10,k.ink);
    }
  });
  Object.assign(L,{cone,viewGuard,sentries,probe,devices,trigger});
})();
