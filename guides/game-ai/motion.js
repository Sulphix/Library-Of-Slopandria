// Constant-velocity interception and moving-disc avoidance. All distances,
// speed limits, delays and stopping rules in these scenes are example settings.
(() => {
  'use strict';
  const g=window.guide,y=g.yard;
  const {V,plus,minus,mult,unit,mag,dist,polar,clamp,toward,panel,status,register,
    green,purple,ink,amber,chalk,sea,slate,pale}=y;
  const {abs,sqrt,max,min,cos,sin,asin,atan2,round,PI}=Math;
  const warn='#a3392c';
  const dot=(a,b)=>a.x*b.x+a.y*b.y;
  const at=(p,v,t)=>plus(p,mult(v,t));
  const cross=(a,b)=>a.x*b.y-a.y*b.x;
  const fmt=v=>v<Infinity?v.toFixed(2):'—';
  const zero=V(0,0);
  // Cancellation-resistant roots, including the equal-speed linear case.
  function roots(a,b,c){
    if(abs(a)<1e-10)return abs(b)<1e-10?[]:[-c/b];
    const d=b*b-4*a*c;
    if(d<0)return [];
    const q=-.5*(b+(b<0?-1:1)*sqrt(d));
    return q===0?[0]:[q/a,c/q].sort((a,b)=>a-b);
  }
  function intercept(p,v,speed){
    const t=roots(dot(v,v)-speed*speed,2*dot(p,v),dot(p,p)).find(s=>s>=0);
    return t==null?null:{t,aim:at(p,v,t)};
  }
  // p is the initial offset to B. v is A's velocity relative to B.
  function approach(p,v,horizon,r=0){
    const v2=dot(v,v),t=v2?clamp(dot(p,v)/v2,0,horizon):0;
    const distance=mag(at(p,v,-t)),gap=distance-r;
    const enter=mag(p)<=r?0:abs(gap)<1e-7?t:
      roots(v2,-2*dot(p,v),dot(p,p)-r*r).find(s=>s>=0&&s<=horizon);
    return {t,distance,gap,risk:gap< -1e-7,enter};
  }
  function send(id,[speed,rise,height,extra]){
    const target=V(148,height),v=V(0,rise);
    const wait=['release-time','stale-aim'].includes(id)?extra:0;
    const release=at(target,v,wait);
    const fixed=id==='fixed-lead',direct=id==='direct-aim';
    const estimate=id==='stale-aim'?target:release;
    const lead=intercept(estimate,v,speed);
    const time=direct?0:fixed?extra:lead?.t;
    const cap=5;
    const aim=time!=null?at(estimate,v,time):null;
    const launched=!!aim&&(direct||fixed||time<=cap);
    const velocity=launched?mult(unit(aim),speed):zero;
    const miss=approach(release,minus(velocity,v),cap);
    const hit=launched&&miss.distance<1e-7;
    const end=launched?miss.t:cap;
    const focus=time==null?'No solution':!launched?'Beyond range':hit?'Delivered':'Missed';
    return {speed,target,v,release,wait,velocity,time,aim,cap,launched,hit,miss,end,focus};
  }
  function grid(b,x,y,w,h,step=34){
    for(let i=step;i<w;i+=step)b.line(V(x+i,y),V(x+i,y+h),'#d8e2d9',1);
    for(let i=step;i<h;i+=step)b.line(V(x,y+i),V(x+w,y+i),'#d8e2d9',1);
  }
  function aimBoard(o,d,u){
    const {target,v,release,wait,velocity,aim,miss,hit,launched,end,time}=d;
    const clock=min(wait+end,u*6.5),t=max(0,clock-wait),over=clock>=wait+end;
    const courier=at(target,v,clock),drop=mult(velocity,t);
    const last=at(release,v,end),ball=mult(velocity,end);
    const height=launched?[target.y,0,last.y,ball.y,aim.y]:[target.y,0,last.y];
    const low=min(...height),high=max(...height);
    const scale=min(412/max(148,ball.x),263/max(1,high-low));
    const map=p=>V(75+scale*p.x,220+scale*(p.y-(high+low)/2));
    const text=clock<wait?'Waiting':!launched||over?d.focus:'In flight';
    const tint=hit?green:warn;
    const labels={'direct-aim':'Current position','fixed-lead':'Fixed lead','intercept':'Solve travel time',
      'stale-aim':'Plan before delay','release-time':'Lead from release'};
    status(o,text,'Clock '+fmt(clock)+' s · '+(launched?'closest gap '+fmt(miss.distance)+' u':d.focus),u,tint);
    panel(o,(b,debug)=>{
      b.plate(14,14,533,391);b.plate(559,14,195,391);
      grid(b,28,66,505,301);
      b.text('Transfer lane',32,44,21);b.right(labels[o.id],526,44,18,slate);
      b.line(map(target),map(last),purple,3,[4,5]);
      if(debug){
        b.dot(map(target),8,chalk,purple,2);
        b.dot(map(last),12,null,purple,2,[4,3]);
        if(launched){
          b.line(map(zero),map(aim),amber,2,[4,5]);
          b.dot(map(aim),16,null,amber,2);
          b.line(map(zero),map(ball),green,2);
          b.line(map(last),map(ball),warn,3,[5,4]);
          b.dot(map(ball),9,null,tint,2);
        }
        if(wait)b.dot(map(release),8,chalk,amber,2);
      }
      b.pawn(map(zero),ink,19,'A');b.pawn(map(courier),purple,18,'B');
      if(clock>=wait&&launched)b.dot(map(drop),9,hit&&over?sea:green,chalk,3);
      if(over&&hit)b.dot(map(last),24,null,green,3);
      b.center('A sends   ·   B moves down   ·   gold ring marks aim',280,381,16,slate);
      for(const [i,[name,v]] of [
        ['Release',fmt(wait)+' s'],['Lead time',time==null?'None':fmt(time)+' s'],
        ['Flight so far',launched?fmt(t)+' s':'—'],['Closest gap',launched?fmt(miss.distance)+' u':'—']
      ].entries()){
        b.text(name,578,45+i*84,17,slate);
        b.text(v,578,79+i*84,23,i===3?tint:ink);
      }
      b.box(575,346,163,43,9,hit?'#d9f0e2':'#ffe6d8');b.center(d.focus,657,367,17,tint);
      b.strip('Pod '+d.speed+' u/s   ·   Courier '+v.y+' u/s','Clock '+fmt(clock)+' s');
    });
  }
  register('send',send,aimBoard);

  // The truncated velocity obstacle has two tangent rays and a near arc.
  // When the preferred velocity is unsafe, find its nearest safe boundary.
  function correction(p,v,h,r){
    if(!approach(p,v,h,r).risk)return zero;
    const center=mult(p,1/h),w=minus(v,center),s=dot(w,p);
    if((s<0&&s*s>r*r*dot(w,w))||mag(w)<1e-9){
      const n=mag(w)<1e-9?mult(unit(p),-1):unit(w);
      return minus(at(center,n,r/h),v);
    }
    const sign=cross(p,v)<0?-1:1;
    const side=polar(atan2(p.y,p.x)+sign*asin(r/mag(p)));
    return minus(mult(side,dot(v,side)),v);
  }
  function crossing(id,[h,offset,r,option]){
    const a=V(-135,-offset/2),b=V(135,offset/2);
    const p=minus(b,a),left=V(52,0),right=V(-44,0),v=minus(left,right);
    const radius=2*r;
    const before=approach(p,v,h,radius);
    const delta=correction(p,v,h,radius);
    const samples=[];
    let va=left,vb=right;
    if(id==='sample-steering'){
      for(let j=0;j<option;j++){
        const w=polar(2*PI*j/option,mag(left));
        const score=dist(left,w);
        const ok=!approach(p,minus(w,right),h,radius).risk;
        samples.push({w,score,ok});
      }
      va=samples.filter(t=>t.ok).sort((a,b)=>a.score-b.score)[0].w;
    }
    if(id==='velocity-obstacle')va=plus(left,delta);
    if(id==='reciprocal'||id==='missing-yield'){
      va=at(left,delta,.5);
      vb=at(right,delta,id==='reciprocal'?-.5:-option/200);
    }
    const after=approach(p,minus(va,vb),h,radius);
    const tau=id==='time-to-contact'?before.enter??h:id==='closest'?before.t:h;
    return {a,b,p,left,right,v,va,vb,delta,samples,before,after,tau,h,r,radius};
  }
  const titles={closest:'Closest approach','time-to-contact':'First touch','sample-steering':'Sample directions',
    'velocity-obstacle':'One yields',reciprocal:'Both yield','missing-yield':'Partial response'};
  function movement(o,d,u){
    const {a,b,p,left,right,va,vb,before,after,tau,h,r,radius}=d;
    const clock=min(tau,4*u),tint=after.risk?warn:green;
    const hit=after.enter!=null;
    const nextA=at(a,va,clock),nextB=at(b,vb,clock),close=dist(nextA,nextB)<=radius+1e-7;
    const endA=at(a,va,h),endB=at(b,vb,h);
    const scale=min(2.15,69/(r+max(abs(a.y),abs(endA.y),abs(endB.y))));
    const map=p=>V(384+p.x*scale,131+p.y*scale),near=V(166,318);
    const vel=p=>at(near,p,1.15);
    const title=titles[o.id];
    const state=after.risk?'Overlap predicted':hit?'Tangent pass':'Clear in window';
    status(o,state,'Closest centers '+fmt(after.distance)+' u · combined radius '+radius+' u',u,tint);
    panel(o,(brush,debug,c)=>{
      const z=brush;
      z.plate(14,14,740,198);z.plate(14,224,341,181);z.plate(367,224,387,181);
      grid(z,29,25,710,177);
      z.text(title,32,41,20);z.right('Look ahead '+fmt(h)+' s',732,41,17,slate);
      if(debug){
        z.line(map(a),map(at(a,left,h)),slate,2,[4,6]);
        z.line(map(b),map(at(b,right,h)),slate,2,[4,6]);
        for(const [start,v,to,tone] of [[a,va,endA,green],[b,vb,endB,purple]]){
          z.arrow(map(start),map(to),tone,3,7);
          z.dot(map(at(start,v,after.t)),scale*r,null,tone,2,[4,4]);
        }
      }
      for(const [q,color,label] of [[nextA,green,'A'],[nextB,purple,'B']]){
        z.pawn(map(q),color,scale*r,label);
      }
      if(close)z.dot(map(toward(nextA,nextB,.5)),scale*r+5,null,warn,3);
      // The orange set contains A velocities that enter the combined disc
      // before h if B keeps its preferred velocity. Coordinates are velocity.
      c.save();c.beginPath();c.rect(25,234,316,156);c.clip();
      const direction=atan2(p.y,p.x),theta=asin(radius/mag(p));
      const from=vel(right),center=vel(at(right,p,1/h)),size=1.15*radius/h;
      const lo=direction-theta,hi=direction+theta;
      const l=at(from,polar(lo),510),m=at(from,polar(hi),510);
      c.beginPath();c.moveTo(l.x,l.y);c.lineTo(m.x,m.y);
      c.arc(center.x,center.y,size,hi+PI/2,lo+1.5*PI);
      c.closePath();c.fillStyle='#ffdac1';c.fill();z.stroke(amber,1.5);
      z.line(V(31,near.y),V(341,near.y),slate,1,[3,4]);
      z.line(V(near.x,257),V(near.x,381),slate,1,[3,4]);
      if(debug){
        z.dot(near,mag(left)*1.15,null,slate,1,[4,4]);
        z.dot(from,5,purple);
        for(const s of d.samples)z.dot(vel(s.w),3,s.ok?green:warn);
      }
      z.arrow(near,vel(va),green,3,8);
      z.dot(vel(left),6,null,amber,2);
      z.dot(vel(va),4,green);
      c.restore();
      z.text('A velocities if B stays its course',30,245,16,slate);
      z.center('Orange risks overlap · ring is desired',184,387,15,ink);
      const note=after.enter!=null?fmt(after.enter)+' s':after.risk?'Contact':'None';
      const metric=(i,label,value,color=ink)=>{
        z.text(label,386,249+i*33,17,slate);
        z.right(value,733,249+i*33,18,color);
      };
      metric(0,'Gap before correction',fmt(before.gap)+' u',before.risk?warn:green);
      metric(1,'Gap after correction',fmt(abs(after.gap)<1e-7?0:after.gap)+' u',tint);
      metric(2,'First touch',note);
      metric(3,'Closest at',fmt(after.t)+' s');
      metric(4,'Velocity change · A / B',fmt(dist(va,left))+' / '+fmt(dist(vb,right)));
      z.strip(state+'   ·   t '+fmt(clock)+' s','Radius '+r+' u per disc');
    });
  }
  register('moving',crossing,movement);
  y.motion={roots,intercept,approach,correction};
})();

(() => {
  'use strict';
  const g=window.guide;
  const {study,field}=g.yard;
  Object.assign(g.sources,{
    aimTime:['Game Developer · Predictive aim mathematics for AI targeting','https://www.gamedeveloper.com/programming/predictive-aim-mathematics-for-ai-targeting'],
    unaligned:['OpenSteer · Unaligned collision avoidance','https://opensteer.sourceforge.net/doc.html'],
    movingDisc:['Fiorini and Shiller · Motion planning in dynamic environments using velocity obstacles','https://www.ariel.ac.il/sites/shiller/papers/fiorini98motion.pdf'],
    orca:['van den Berg et al. · Reciprocal n-body collision avoidance','https://gamma.cs.unc.edu/ORCA/publications/ORCA.pdf']
  });
  const launch=[field('Pod speed',32,115,84,1,' u/s'),field('Courier speed',5,62,36,1,' u/s'),
    field('Starting height offset',-100,35,-42,1,' u','Negative starts above the sender.')];
  const delayed=[...launch,field('Release delay',0,1.5,.8,.1,' s')];
  const hint='Scrub to compare the gold aim ring, the purple receiver and the teal pod. One unit is an arbitrary map distance.';
  study('Aiming at a moving target','send','aimTime','Which point will both objects reach at once?',
    'A sends a pod to B across a lane 148 units wide. A straight flight of duration t reaches a circle of radius speed × t. B follows a straight line. Equating the squared distances gives a quadratic, or a linear equation at equal speeds. We take the earliest nonnegative solution and reject flights longer than five seconds. The animation stops at closest approach or the time limit. There is no gravity, drag, turn or collision radius.',
    'Keep the default speeds. Compare the three approaches. Then set both speeds to 40 and start the courier below the sender. Explain the missing solution using the distance each object can cover.',[
      ['direct-aim','Aim at the current position',launch,
        'Aiming at the point you see leaves the entire flight time for the receiver to move. A fast delivery makes that gap smaller.',
        'Follow the gold ring at B’s starting point. The red segment joins the two positions at closest approach.',
        'This can work for an instant effect or a wide catch radius. It gives no guarantee of a meeting for moving points.',
        'Add a direct-aim baseline to the moving receiver test. Preserve the speed of both objects and record where they are at the same instant.',
        'Measure minimum separation during a perpendicular crossing. Hold the receiver still as a control, then increase flight speed and compare the miss.'],
      ['fixed-lead','Fixed-time aim lead',[...launch,field('Time ahead',0,4,1,.05,' s')],
        'A fixed lead points along the receiver’s path. It helps when the guessed travel time is close to the actual flight time.',
        'Try 1.80 seconds. Keep that setting and change only pod speed to see the miss grow again.',
        'Multiplying velocity by one chosen delay ignores how far away the new aim point is. A long lead can overshoot.',
        'Add a tunable constant lead to the delivery direction. Preserve the actual flight speed and expose the prediction point.',
        'Find a lead that nearly meets one receiver. Replay with a second speed and measure the new gap before retuning.'],
      ['intercept','Constant-speed interception',launch,
        'The receiver and the pod can meet only if both take the same time to reach a point. Solving for that time automatically moves the aim point as the speed changes.',
        'Read the calculated lead and closest gap. A receiver moving away faster than the pod may have no future meeting point.',
        'The solution assumes a straight receiver path and instantaneous launch. A turn, a delayed release or a ballistic arc changes the equation.',
        'Solve a constant-velocity intercept from the actual release point. Preserve pod speed and reject unreachable or excessively late arrivals.',
        'Substitute each returned time into both position equations. Test equal speeds, a receding receiver, two positive roots and a solution beyond the flight cap.']
    ],{question:'Why does my NPC miss a moving target even with perfect aim?',hint});
  study('Aiming through a delay','send','aimTime','When does the flight clock actually start?',
    'The receiver moves throughout the launch animation. A committed aim uses the position at the start of the animation. A compensated aim first advances B by the known release delay, then solves a separate flight from A. These are illustrative timing choices for the same constant-velocity equations.',
    'Turn the delay down to zero and compare. Restore 0.8 seconds and look at B’s release marker. The stale direction is already behind at launch.',[
      ['stale-aim','Aim committed before release',delayed,
        'A windup can give the player time to read a throw. If the direction locks then, a moving receiver can leave the predicted path before the pod launches.',
        'Watch B move while the pod is waiting. The original lead stays fixed when only the release delay changes.',
        'This deliberate miss can support an avoidable attack. A cooperative pass usually needs a fresh target estimate.',
        'Lock a telegraphed direction at windup start. Preserve the displayed cue and the real release frame even if the receiver moves.',
        'Record the chosen direction before release. Confirm the pod follows that direction and cannot turn silently toward a dodging target.'],
      ['release-time','Release-time compensation',delayed,
        'Starting the prediction at the release frame gives the receiver credit for the distance it travels during the windup.',
        'Compare release time with lead time. Add the two to predict the delivery clock.',
        'An unknown delay or an unexpected turn still produces an error. Re-aiming at release can contradict an earlier visual cue.',
        'Advance the moving receiver to the scheduled release time, then solve the flight. Preserve the windup length and keep the preview consistent with the final direction.',
        'Verify zero delay agrees with ordinary interception. Add a known windup, compare both objects at impact and check an impossible pass is declined.']
    ],{question:'Why is a throw late after I add a windup animation?',hint});
  const axes=[field('Look ahead',1.5,4,3.5,.05,' s'),field('Lane separation',-38,38,10,1,' u'),field('Disc radius',8,18,12,1,' u')];
  const board='The upper view shows positions. The small plot shows possible velocities for A while B keeps its original velocity. A negative gap means overlap.';
  study('Predicting contact','moving','unaligned movingDisc','Do their paths meet at the same time?',
    'A moves right at 52 units per second and B moves left at 44. Closest approach minimizes squared distance over a finite time window. First contact solves for when the center distance first equals the two radii added together. The example uses circles moving at constant velocities. It freezes each replay at the event under study.',
    'Set lane separation equal to twice the radius. The discs just graze. Move one unit closer and compare the times. Now shorten the look-ahead window until it ends before either event.',[
      ['closest','Closest point of approach',axes,
        'Subtracting the two velocities turns a pair of moving objects into one moving point and one fixed point. The smallest future separation reveals whether their sizes fit.',
        'Watch the dashed circles at closest approach. The positions can overlap well after the first touch.',
        'A closest point outside the look-ahead window is clipped to its edge. A turn or sudden stop invalidates the prediction.',
        'Predict minimum center distance over a finite horizon using relative position and velocity. Preserve both agents’ radii.',
        'Check equal velocities, separating motion and a minimum beyond the window. Compare against direct distance samples and subtract both radii for the gap.'],
      ['time-to-contact','Time to first contact',axes,
        'The first time two boundaries touch gives a deadline for steering. Waiting for the smallest distance may already put one character inside the other.',
        'Read First touch and Closest at. The first clock stops earlier whenever the discs will overlap.',
        'Touching without entering is a grazing pass. A game with safety margins may still choose to steer before that point.',
        'Estimate the first future boundary contact of two moving discs. Preserve the collision shapes and distinguish grazing from predicted overlap.',
        'Check an initial overlap, a tangent, a clean miss and a head-on encounter with known closing speed. Ignore future hits outside the configured window.']
    ],{question:'How soon will two moving NPCs collide?',hint:board});
  study('Avoiding moving neighbors','moving','movingDisc orca','Which change avoids the moving neighbor?',
    'A velocity obstacle collects velocities that would make two discs overlap before a chosen deadline. The orange region assumes B holds course. Steering samples a finite ring or projects to the closest point of the truncated obstacle boundary. The last two examples split that correction. This is a single two-body decision using the preferred velocities, without the repeated updates, maximum-speed constraints and multiple half-plane solve of a crowd system. Tangency counts as allowed here.',
    'At the default separation compare a sampled turn with a continuous correction. Split the same change in half. Reduce B’s response to zero and look for the negative gap returning.',[
      ['sample-steering','Sampled safe directions',[...axes,field('Headings tested',16,144,24,8)],
        'Testing a ring of possible headings finds a turn that keeps the current speed. More samples give the agent finer choices around the unsafe region.',
        'Look at the small dots on the ring. A chooses the closest safe sample to the gold circle.',
        'A sampled ring can miss a narrow opening. It cannot discover a solution that requires slowing down.',
        'Test fixed-speed headings against a moving neighbor and choose a safe candidate nearest the desired velocity. Preserve the look-ahead time.',
        'Compare coarse and fine angular samples. Recheck clearance for the chosen heading and define a fallback for an empty safe set.'],
      ['velocity-obstacle','Velocity obstacle',axes,
        'A heading and speed together describe a point on the lower plot. Moving that point just outside the unsafe region gives a small course correction while the other character goes straight.',
        'The gold ring marks A’s original velocity. Its teal point moves to the orange boundary, and only A changes course.',
        'The calculation assumes B keeps its velocity for the whole window. A safe velocity can still be unreachable under limited acceleration.',
        'Build a finite-horizon velocity obstacle for one moving disc. Adjust A to the nearest admissible velocity and preserve B’s predicted motion.',
        'Check that an already clear trajectory is unchanged. For a corrected pair, inspect the minimum distance throughout the window and test the end cap as well as both sides.'],
      ['reciprocal','Reciprocal collision avoidance',axes,
        'When both agents can steer, each can take half of the relative velocity change. The same separation is achieved with a smaller adjustment per agent.',
        'Read the two change magnitudes. A can remain in the orange set because that plot assumes B would keep going straight.',
        'This two-agent projection assumes compatible responses. Many neighbors can impose conflicting constraints and require a joint solve in velocity space.',
        'Split a two-disc avoidance correction equally when both actors follow the same rule. Preserve their original preferences wherever the shared constraints allow.',
        'Compare with one actor yielding alone. Verify opposite half corrections and the same corrected relative velocity, then test a pair already moving apart.'],
      ['missing-yield','Uncooperative neighbor',[...axes,field('B follows its half',0,100,0,5,'%')],
        'An NPC expecting shared effort can steer too little when the neighbor is a player or an object following a script.',
        'Move B from zero to full response. A keeps its half while the predicted gap closes toward zero from below.',
        'One observed mismatch does not reveal what the player will do next. A conservative policy may need to take the whole correction or replan.',
        'Test reciprocal avoidance against an actor that only partly follows its predicted correction. Preserve the commanded motion of the external actor.',
        'Run zero, partial and full cooperation. Log missed clearance and compare with a policy that assigns all responsibility to the controllable actor.']
    ],{question:'Why do two NPCs still bump into each other after steering apart?',hint:board});
  g.pairs.push(
    ['direct-aim','intercept','Where should the pass go?','Keep both speeds fixed and compare the gap at closest approach.'],
    ['stale-aim','release-time','Does the windup count?','Compare the two launch directions after the same 0.8 second delay.'],
    ['closest','time-to-contact','When is contact first made?','Compare the freeze positions and the two times.'],
    ['sample-steering','velocity-obstacle','How large a turn is needed?','Compare the sampled ring with the smallest continuous correction.'],
    ['velocity-obstacle','reciprocal','Who should yield?','Compare the velocity change for A and B at the same final clearance.'],
    ['reciprocal','missing-yield','What if B ignores the plan?','A takes half in both examples. Inspect the remaining overlap.']
  );
})();
