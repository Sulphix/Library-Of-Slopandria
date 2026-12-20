// Flat ground, steering and collisions. The runner's starting state and the
// input schedule are explicit so both sides of a comparison are reproducible.
(() => {
  'use strict';
  const {lab,path,deg,at,round,clamp,from,approach,pct}=window.guide.movement;
  const speed=['Run speed',3,8,6,.25,' m/s'];
  const push=['Press length',100,1500,925,25,' ms','Compare a tap with a sustained run.'];
  const accel=['Acceleration',3,30,12,1,' m/s²'];
  const timing=['Rise time',150,1050,600,25,' ms','Time to top speed, or 90% of it for the exponential response.'];

  lab({
    group:'Starting a run',selector:'Speed ramp',
    question:'How do I make a character get up to speed without feeling heavy?',
    heading:'The first few metres matter',refs:'towards toolkit damp digra tween',
    evidence:'The Platformer Toolkit separates horizontal acceleration from braking. Here the mint trace is actual speed and gold is the desired speed. The linear and smooth ramps reach the cap at the chosen time. The exponential model closes 90% of the gap in that time. All three brake at the same fixed rate after release.',
    experiment:'Set Press length below Rise time. Compare distance before release, then repeat with a long hold. Watch the first few ticks at quarter speed.',
    fields:[timing,push,speed],measure:2,
    rows:[
      ['speed-ramp','Constant acceleration','An equal speed gain each tick creates a predictable distance to full speed. A short press can stop well below that speed.','At one fixed rate a higher cap takes longer to reach. In this example the rate is derived from the chosen cap and time.','The mint line rises straight toward the gold target.','Accelerate toward the requested speed at a fixed rate derived from run speed divided by rise time. Preserve braking.','Record speed halfway through a sustained start and at the end of the ramp. Expect half and full speed within one tick.'],
      ['smooth-start','Eased start','A smoothstep ramp has zero slope at both ends. The character eases into a run, gains speed quickly in the middle and settles onto the cap.','A small tap lands in the slow part of the curve and may feel unresponsive. This version models one start from rest.','Check the first quarter of the rise before the curve steepens.','Shape a start from rest with a cubic smoothstep speed ramp. Preserve time to full speed and braking.','Check speed at the start, halfway mark and end. Compare short-tap displacement with a linear ramp of the same duration.'],
      ['exponential-start','Exponential acceleration','A speed change proportional to the remaining gap gives a strong initial push and a soft approach to the requested speed.','The last few percent take a long time. Exact speed checks can miss the intended run state.','The curve climbs fastest just after press and flattens near the target.','Use a time-based exponential approach to run speed. Keep release braking separate and specify time to 90%.','Replay a sustained start at different sample rates. Check the 90% time and the first few metres before changing the cap.']
    ]
  },(m,ms,hold,cap)=>{
    let x=0,v=0;
    const rise=ms/1000,release=24+at(hold/1000);
    return path({duration:2.6,focus:.2+Math.min(rise,hold/1000)*.46,bounds:[-1,15,-.6,3.8]},(t,d,i,mark)=>{
      const pressed=i>=24&&i<release;
      if(i===24)mark('Press',t);
      if(i===release)mark('Release',t);
      if(i>release&&!v)mark('Stopped',t);
      if(pressed){
        const u=clamp((t-.2)/rise);
        v=m===0?cap*u:m===1?cap*u*u*(3-2*u):from(v,cap,rise/Math.log2(10),i===24?0:d);
      }else if(i>release)v=approach(v,0,16*d);
      x+=v*d;
      return {x,y:0,out:v,raw:pressed?cap:0,vx:v,state:pressed?'Right held':v?'Braking':'Rest'};
    });
  });

  lab({
    group:'Walking speeds',selector:'Throttle',
    question:'Should a half tilt mean a slower walk or a longer run-up?',
    heading:'Map input to speed or acceleration',refs:'jstudy component actions',
    evidence:'Fasterholdt and colleagues measured different relationships between input strength and horizontal speed across platform games. Epic exposes a minimum analog walk speed. This study holds peak acceleration and the full-run cap fixed and changes how tilt feeds them. In the acceleration version even a weak sustained request can eventually build to full speed.',
    experiment:'Use a quarter tilt for a full run. Compare top speeds, then increase acceleration and see which eventual limits stay fixed.',
    fields:[['Tilt',10,100,35,5,'%'],accel,speed],
    rows:[
      ['analog-speed','Proportional walk speed','A fraction of stick travel requests the same fraction of top speed. A partial push can hold a slow walk indefinitely.','Without a minimum useful speed the smallest input may look like an animation stall.','Find the low plateau after a partial push.','Use the filtered stick magnitude to scale target speed. Preserve the full-speed cap and acceleration rate.','Hold a quarter, half and full tilt until settled. Verify the three speed ratios and no movement at neutral.'],
      ['minimum-walk','Minimum analog walk speed','A floor below the requested walk speed makes even a small accepted tilt produce a readable stride.','Movement begins with a speed step. Fine positioning at the edge of a platform becomes harder.','Lower Tilt below 45%. The requested speed stops shrinking.','Add a minimum nonzero target speed after drift rejection. Keep neutral at rest and top speed unchanged.','Test zero, just outside the dead zone, just below the floor and full travel. Ensure only active movement uses the minimum.'],
      ['analog-thrust','Analog thrust','Scaling acceleration instead of top speed changes how long a push takes to build momentum. A light push can still reach a full run.','Holding a stable slow speed may require repeated taps. A short test can disguise the shared cap.','The target stays high while the slope changes with tilt.','Use stick strength to scale thrust toward a fixed top speed. Keep neutral braking and the cap independent.','Compare time to the same speed at two input strengths, then hold long enough to verify the shared cap.']
    ]
  },(m,tilt,a,cap)=>{
    const x0=tilt/100,target=cap*(m===0?x0:m===1?Math.max(.45,x0):1);
    let x=0,v=0;
    return path({duration:3,focus:1.55,bounds:[-1,22,-.8,5.3],range:[0,8]},(t,d,i,mark)=>{
      const held=t>=.2&&t<2.6;
      if(i===24)mark('Push',t);
      if(i===312)mark('Release',t);
      v=approach(v,held?target:0,d*(held?a*(m===2?x0:1):18));
      x+=v*d;
      if(v===target)mark('At cap',t);
      return {x,y:0,out:v,raw:held?target:0,vx:v,state:held?tilt+'% tilt':v?'Braking':'Idle'};
    });
  });

  lab({
    group:'Stopping distance',selector:'Brake model',
    question:'Why do my controls feel slippery after I let go?',
    heading:'Which part of braking makes the tail?',refs:'component quake damp',
    evidence:'Epic separates a constant loss of speed from speed-proportional braking. The id Software movement code uses a minimum reference speed to keep friction effective near rest. This comparison scales each brake from one reference time, uses metres instead of engine units and omits surface changes. The stop marker uses a 0.02 m/s tolerance.',
    experiment:'Pause at Release. Step forward until Stopped and compare travel after the white line. Double entry speed without changing Brake time.',
    fields:[['Entry speed',2,9,7,.25,' m/s'],['Brake time',200,1250,825,25,' ms','Time to zero for constant braking or a 90% reduction for drag.']],
    rows:[
      ['constant-braking','Constant braking','Losing the same amount of speed every tick reaches zero in a finite time. This model clamps there to prevent backward drift.','A fixed deceleration takes longer to stop a fast runner. Here the rate is calculated from entry speed and the requested time.','The speed plot descends in a straight line.','Subtract a constant speed change after release. Preserve steering and clamp the sign before crossing zero.','Check time from release to rest and compare the distance with half the entry speed times the braking duration.'],
      ['drag-braking','Speed-proportional braking','A fast character loses more speed per tick than a slow one. Near zero that same rule creates a long coast.','Without a rest tolerance the last fraction of speed can persist. A large tolerance gives a visible final snap.','Compare the low tail with the quick fall just after release.','Apply time-based exponential braking after release. Preserve grounded acceleration and document the rest tolerance.','Check speed after one and two brake times. Before the rest threshold it should be near one tenth and one hundredth of entry speed.'],
      ['stop-speed','Minimum friction speed','A lower bound on the speed used to calculate drag preserves a strong brake close to rest. The actual character is still allowed to reach zero.','Too high a reference speed erases the coast and can make delicate positioning abrupt.','The curved descent becomes nearly straight below 30% of entry speed.','Calculate drag from the larger of current speed and a stop-speed reference. Preserve high-speed friction.','Log the change per tick above and below the reference. Verify a finite stop without negative movement.'],
      ['combined-braking','Combined braking','Adding a steady deceleration to speed-based drag cuts the long tail while retaining a strong initial slowdown.','The two contributions stack. Tuning both independently to a full stop can produce a jolt.','Compare how steeply the curve starts and how quickly it actually reaches zero.','Combine a constant brake with proportional drag. Keep separate coefficients and preserve normal acceleration.','Measure high-speed and low-speed stopping distances. Disable each contribution separately to verify that both affect the response.']
    ]
  },(m,v0,ms)=>{
    let x=0,v=v0,dist=0;
    const time=ms/1000,k=Math.log(10)/time,line=v0*.5;
    const run=path({duration:3.6,focus:.5+time*.67,bounds:[-1,12,-.6,3.3],poles:[[line,'Release']]},(t,d,i,mark)=>{
      if(i===60)mark('Release',t);
      const prev=v;
      if(i>60){
        v=m===0?Math.max(0,v-v0*d/time):m===1?v*Math.exp(-k*d):m===2?Math.max(0,v-Math.max(v,v0*.3)*k*d):Math.max(0,v-(v*k+v0*.4/time)*d);
        if(v<(m===0?1e-8:.02)){v=0;mark('Stopped',t)}
        dist+=d*(prev+v)/2;
      }
      x+=d*(prev+v)/2;
      return {x,y:0,out:v,vx:v,state:i<60?'Hold right':v?'Released':'Stopped'};
    });
    run.summary='After release '+round(dist)+' m';
    return run;
  });

  lab({
    group:'Turning around',selector:'Reversal',
    question:'How do I tighten a backward turn while keeping the normal run-up?',
    heading:'Treat steering against momentum separately',refs:'toolkit jstudy component',
    evidence:'Measurements by Fasterholdt and colleagues include how quickly characters change direction. The Platformer Toolkit checks for opposite signs and gives that interval its own rate. The three experiments use identical acceleration after crossing zero. The instant brake is intentionally abrupt so you can see which part of the turn introduces overrun.',
    experiment:'At Reverse, watch how far the courier travels past the flag before returning. Change Acceleration while keeping entry speed fixed.',
    fields:[['Entry speed',2,7,5,.25,' m/s'],accel,['Reverse at',300,850,600,25,' ms']],
    rows:[
      ['through-zero','Continuous reversal','Using the same acceleration through the entire turn keeps velocity continuous. Momentum carries the character past the reversal point.','A full-speed reversal can take twice as long as a start from rest. Short ledges leave little room for that overshoot.','Compare Reverse with the later zero crossing.','Move continuously from current to opposite target speed at one acceleration rate. Keep release braking separate.','Measure the distance beyond the reversal point and time to the opposite cap. Compare with starting from rest.'],
      ['turn-braking','Stronger turn braking','Greater braking only while input opposes motion reduces overrun without shortening a normal start.','Tiny reversals around neutral can erase inertia unless the input has been filtered.','The steep segment ends when velocity changes sign.','Use a higher rate while command and velocity have opposite signs. Return to the ordinary run-up at zero.','Compare a start, neutral stop and full reversal. Only the opposing segment should change.'],
      ['turn-reset','Instant turn reset','Discarding the old horizontal speed starts the new run from rest on the reversal tick.','This can cancel a physical shove or a conveyor’s contribution unless those velocities are kept separate.','The speed drops to center at the flag and builds in the other direction.','Reset controllable horizontal speed on a deliberate reversal. Preserve external impulses and the normal acceleration profile.','Reverse during a run and while riding a moving surface. Check zero controllable overrun and intact platform displacement.']
    ]
  },(m,cap,a,ms)=>{
    const flip=at(ms/1000),line=flip*cap/120;
    let x=0,v=cap,furthest=0;
    const run=path({duration:2.65,focus:flip/120+.23,bounds:[-12,14,-1,5.4],poles:[[line,'Reverse']]},(t,d,i,mark)=>{
      if(i===flip)mark('Reverse',t);
      x+=v*d;
      furthest=Math.max(furthest,x);
      if(i===flip&&m===2)v=0;
      if(i>flip){
        const factor=v>0&&m===1?2.6:1;
        v=approach(v,v>0?0:-cap,a*d*factor);
      }
      if(v<=0)mark('Zero',t);
      return {x,y:0,out:v,raw:i<flip?cap:-cap,vx:v,state:i<flip?'Right':v>0?'Skidding':'Left'};
    });
    run.summary='Overrun '+round(furthest-line)+' m';
    return run;
  });

  lab({
    group:'Fractional movement',selector:'Position rule',
    question:'Why does a slow walk disappear on a pixel grid?',
    heading:'Carry fractions across movement ticks',refs:'physics fixed',
    evidence:'Maddy Makes Games describes integer positions and a separate fractional remainder. Constant motion under half a pixel per update can disappear if every update is rounded separately. The green trace shows cumulative distance. Gold is the unrounded target. The fine grid and this lab’s units represent game pixels, not screen pixels.',
    experiment:'Set 35 hundredths of a pixel per update. Step through several updates. Compare accumulated displacement after one second and inspect the remainder.',
    fields:[['Step size',10,140,35,5,' × 0.01 px','Intended movement per update.'],['Motor rate',10,60,30,5,' Hz']],
    rows:[
      ['round-delta','Round each displacement','Rounding the requested displacement before every move makes the simulation land on grid points, but throws away the fraction each time.','Small steps can vanish. Larger ones can accumulate a large speed error. This is a failure case to recognize.','Look at the gap between the intended and actual tracks.','Diagnose per-tick rounding in the movement code. Keep the pixel grid and compare measured travel with the unrounded request.','Run 100 updates at 0.35 px. Verify the uncorrected rule stalls, then retain fractional progress before shipping.'],
      ['subpixel-remainder','Subpixel remainder','Keeping the unused fraction lets several small commands eventually move a whole pixel. Collision tests can still work on integers.','When a solid blocks movement the remaining fraction needs a deliberate policy. This lane has no obstacles.','At the first pixel step the remainder goes negative because rounding borrowed a fraction.','Accumulate fractional displacement and subtract only the whole-pixel request passed to movement. Keep collision positions integral.','Run 100 updates at 0.35 px and verify 35 px of movement. Test reversing after a partial step and colliding with a wall.'],
      ['fractional-position','Continuous position','A fractional simulation position preserves movement at every update. Rendering can snap a separate copy to the art grid.','Drawing at subpixel locations can blur pixel art. Rounding the simulation position for rendering reintroduces drift.','The courier advances between grid points while the two distance curves agree.','Store continuous motion separately from an optional rounded draw position. Preserve collision precision and the camera grid.','At 0.35 px per update confirm the model advances on each update and reaches 35 px after 100, regardless of render snapping.']
    ]
  },(m,step,hz)=>{
    let x=0,error=0,count=0;
    const n=step/100,extent=Math.max(2,Math.max(n,Math.round(n))*hz*1.6);
    const r=path({duration:1.6,focus:.6,bounds:[-.07*extent,1.08*extent,-.05*extent,.22*extent],label:'Distance',unit:'px',pixel:true},(t,d,i,mark)=>{
      const tick=Math.floor(t*hz+1e-8),before=x;
      if(tick>count){
        if(m===0)x+=Math.round(n);
        if(m===1){const move=Math.round(error+n);error+=n-move;x+=move}
        if(m===2)x+=n;
        count=tick;
      }
      if(before!==x)mark('First step',t);
      if(i===120)mark('One second',t);
      return {x,y:0,vx:n*hz,out:x,raw:tick*n,state:'Update '+tick+(m===1?' · remainder '+round(error):'')};
    });
    r.summary='Error '+round(x-count*n)+' px';
    return r;
  });

  lab({
    group:'Steering a turn',selector:'Turn law',
    question:'Why do diagonal turns feel quicker than turning on one axis?',
    heading:'A square or circular acceleration budget',refs:'deltas rigid rotate',
    evidence:'Catlike Coding shows that limiting velocity changes along two separate axes can create direction-dependent acceleration. A joint limit gives the whole vector one budget. A third option rotates the velocity through a limited angle, holding its length. The arrow shows actual travel and the thin dashed ray shows the requested heading.',
    experiment:'Set Turn to 90°. Pause at the corner and step through the bend. Inspect the minimum speed and where the three endpoints land.',
    fields:[['Turn',25,150,90,5,'°'],['Response',2,14,6,1,'','In m/s² for velocity changes or tenths of a radian per second for rotation.'],speed],
    rows:[
      ['axis-acceleration','Per-axis acceleration','Each axis can spend a full acceleration allowance on the same tick. When both components change together the combined gain can be larger.','A controller tuned on a straight line can change velocity up to √2 times as fast across two axes.','Watch the speed dip around the right-angle corner.','Allow independent per-axis velocity changes where directional bias is intentional. Preserve the final speed vector.','Compare the largest single-axis change with a tick that spends both allowances. Check the combined vector length.'],
      ['vector-acceleration','Vector acceleration limit','Capping the length of the velocity change makes one acceleration budget apply at every angle.','Moving on a straight line between velocity vectors briefly loses speed in a tight turn. At a reversal it can drop to zero.','The courier cuts the corner less abruptly than with separate axis limits.','Clamp the desired change in velocity as one vector before adding it. Preserve target heading and speed.','Track velocity deltas through several turn angles. Their magnitudes must stay within acceleration times tick duration.'],
      ['turn-rate','Turn-rate limit','Rotating a velocity vector without shrinking it rounds out a turn while keeping travel speed constant.','Holding speed forces a wider bend at higher speeds. This can prevent tight corrections.','The speed plot stays flat even as the courier curves away.','Limit angular change per second while preserving speed. Keep input magnitude and handling at rest explicit.','Drive a sustained turn at two speeds. Check angular change per tick and the larger path radius at higher speed.']
    ]
  },(m,turn,rate,s)=>{
    let x=0,y=0,vx=s,vy=0,angle=0;
    const goal=turn*deg;
    const r=path({kind:'plan',duration:2.4,focus:1.04,range:[0,s*1.1]},(t,d,i,mark)=>{
      const h=t<.5?0:goal,X=s*Math.cos(h),Y=s*Math.sin(h);
      if(i===60)mark('Turn',t);
      if(i>60){
        if(!m){vx=approach(vx,X,rate*d);vy=approach(vy,Y,rate*d)}
        else if(m===1){
          const k=Math.min(1,rate*d/(Math.hypot(X-vx,Y-vy)||1));
          vx+=(X-vx)*k;vy+=(Y-vy)*k;
        }else{
          angle=approach(angle,h,rate*.1*d);
          vx=Math.cos(angle)*s;vy=Math.sin(angle)*s;
        }
      }
      x+=vx*d;y+=vy*d;
      return {x,y,vx,vy,wish:h,out:Math.hypot(vx,vy),state:'Heading '+round(Math.atan2(vy,vx)/deg,1)+'°'};
    });
    r.summary='Slowest '+round(Math.min(...r.points.map(p=>p.out)))+' m/s';
    return r;
  });

  lab({
    group:'Strafing in air',selector:'Speed budget',
    question:'How can steering sideways in the air add speed above the run cap?',
    heading:'Limiting a projection leaves sideways speed intact',refs:'quake deltas',
    evidence:'In PM_Accelerate, the active branch of id Software’s movement code compares the desired speed with the velocity projected onto the input direction. It preserves speed across that direction. This overhead model isolates the calculation using a fixed wish speed of 6 m/s, no friction and one sustained command. The alternatives cap total speed or steer toward one target vector.',
    experiment:'Set Wish angle to 90°. Read the final speed, then compare the velocity heading. Repeat with a shallower angle to expose the role of the dot product.',
    fields:[['Wish angle',15,125,90,5,'°','New direction relative to the starting run.'],['Incoming speed',1,6,5,.25,' m/s'],['Air acceleration',2,12,8,.5,' m/s²']],
    rows:[
      ['projected-speed','Projected speed limit','A sideways command sees little existing speed along its own axis. It can add that missing component while keeping the old one.','The length of the full velocity can exceed the nominal wish speed. Repeated steering needs a deliberate global speed policy.','The mint speed curve rises above the gold wish-speed line.','Limit acceleration using speed projected onto the command direction. Preserve perpendicular velocity and document the intended total-speed policy.','Start at 5 m/s and add a perpendicular 6 m/s component. Without friction the final length should be √61 m/s.','air strafe momentum strafe jumping'],
      ['speed-cap','Total speed cap','Adding acceleration and then shortening the result to a maximum length keeps the whole run inside one speed circle.','Clamping rescales the old sideways component too. It can erase an external boost or redirect carried momentum.','The path bends as speed settles at the cap.','Apply a total vector-length cap after controllable acceleration. Keep separately applied impulses outside the limit if needed.','Accelerate straight and perpendicular to the incoming direction. Verify magnitude never exceeds the cap and inspect the heading.'],
      ['wish-velocity','Target velocity steering','Moving the current velocity toward one target vector spends part of the budget canceling old sideways motion.','A strong sideways command can cost speed before it changes direction. This differs from preserving momentum.','Look for a speed dip as velocity moves toward the new command.','Use a bounded step toward the desired velocity vector. Preserve the target speed and avoid overshooting it.','Compare steering parallel and perpendicular to the initial run. Check the size of the velocity change each step and the final vector.']
    ]
  },(m,angle,s,a)=>{
    let x=0,y=0,vx=s,vy=0;
    const h=angle*deg,X=Math.cos(h),Y=Math.sin(h),limit=6;
    const r=path({kind:'plan',duration:2.1,focus:1.36,range:[0,9]},(t,d,i,mark)=>{
      if(i===36)mark('Steer',t);
      if(i>36){
        if(m===0){
          const gain=clamp(limit-vx*X-vy*Y,0,a*d);
          vx+=X*gain;vy+=Y*gain;
        }else if(m===1){
          vx+=X*a*d;vy+=Y*a*d;
          const k=limit/Math.max(limit,Math.hypot(vx,vy));
          vx*=k;vy*=k;
        }else{
          const dx=limit*X-vx,dy=limit*Y-vy,k=Math.min(1,a*d/(Math.hypot(dx,dy)||1));
          vx+=dx*k;vy+=dy*k;
        }
      }
      x+=vx*d;y+=vy*d;
      return {x,y,vx,vy,wish:i>=36?h:0,raw:limit,out:Math.hypot(vx,vy),state:i>=36?'Along input '+round(vx*X+vy*Y)+' m/s':'Coasting'};
    });
    r.summary='End speed '+round(r.points.at(-1).out)+' m/s';
    return r;
  });

  lab({
    group:'Wall response',selector:'Obstacle response',
    question:'How do I keep moving along a wall after a diagonal impact?',
    heading:'Split motion across and along the wall',refs:'physx slide quake',
    evidence:'PhysX describes collide-and-slide controllers. A flat wall allows a simple split. Here a point moving right meets a vertical boundary. Removing the incoming horizontal component leaves the tangent. The alternatives stop completely, restore the original speed along the tangent, or reflect the inward speed. The model splits the contact tick at the hit time.',
    experiment:'Pause at Contact. Compare speed immediately after contact at 15° and 60°. The angle is measured from the inward horizontal direction.',
    fields:[['Approach angle',5,65,35,5,'°'],speed,['Wall distance',1,3,2,.25,' m']],
    rows:[
      ['wall-stop','Stop at a wall','Canceling the whole move prevents penetration even when the approach was diagonal. It is the strictest response in this test.','Parallel movement disappears too. A grazing touch can make the controller feel sticky.','The trajectory ends at the barrier.','Add a blocking response for surfaces that must halt the whole move. Preserve exact contact and keep ordinary slide surfaces distinct.','Approach the barrier head-on and at a glancing angle. Confirm no component survives the impact.'],
      ['wall-slide','Slide along a wall','Removing only the velocity into the wall keeps the component pointing along it. A grazing approach loses little speed.','A nearly head-on approach leaves little sliding speed. Multiple walls require checks against every active contact.','The arrow points along the wall and shrinks on impact.','Project the remaining displacement onto the wall tangent. Preserve elapsed movement time and remove only the inward component.','Compare speed after impact with incoming speed times the sine of the approach angle. Test a flat wall and an inside corner.'],
      ['full-slide','Full-speed wall slide','Renormalizing the tangent keeps movement fast even after an oblique impact.','Tiny sideways inputs can become a full-speed slide. Head-on contact has no tangent direction to normalize.','The path reaches farther up the wall even at a shallow angle.','Optionally restore desired speed along a valid wall tangent. Preserve a clear stop for near-zero tangent input.','Compare 5° and 60° impacts. Check unchanged speed after a valid slide and a stable stop at exactly zero tangent.'],
      ['wall-reflection','Reflect a wall hit','Reversing the component into the wall turns a collision into a bounce while retaining tangential speed.','A full reflection adds no braking. A held input can immediately steer back into the barrier.','The outgoing path mirrors the incoming angle.','Reflect inward velocity across the contact normal and advance the remaining time. Keep tangential speed.','Check equal approach and departure angles for a lossless collision and no penetration on a tick spanning the hit.']
    ]
  },(m,angle,s,wall)=>{
    const X=s*Math.cos(angle*deg),Y=s*Math.sin(angle*deg),hit=wall/X;
    const vx=m===3?-X:0,vy=!m?0:m===2?s:Y;
    const r=path({kind:'plan',wall,duration:Math.max(1.9,hit+.8),focus:hit+.38,range:[0,9]},(t,d,i,mark)=>{
      const h=Math.min(t,hit),rest=t-h,b=t>=hit;
      if(b)mark('Contact',t);
      return {x:h*X+rest*vx,y:h*Y+rest*vy,vx:b?vx:X,vy:b?vy:Y,out:b?Math.hypot(vx,vy):s,
        state:b?['Stopped','Sliding','Full slide','Reflected'][m]:'Approaching'};
    });
    r.summary='After hit '+round(Math.hypot(vx,vy))+' m/s';
    return r;
  });
})();
