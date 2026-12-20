// Position of a tracked foot point relative to a translating or rotating support.
(() => {
  'use strict';
  const {lab,path,flight,deg,dt,round,at,clamp}=window.guide.movement;

  lab({
    group:'Riding a platform',selector:'Carry rule',
    question:'Why does a moving platform slide out from under an idle player?',
    heading:'Match a point of support',refs:'ride physics body',
    evidence:'Catlike Coding computes the motion of the supporting body and uses relative velocity. Maddy Makes Games distinguishes a rider carried by a platform from an actor pushed by contact. Here a wide deck oscillates horizontally. Markers on the deck let you inspect slip. The lagged version follows deck speed with a finite acceleration budget.',
    experiment:'Set Relative walk to zero and watch the notch underneath the rider as the platform reverses. Add a slow walk and compare distance relative to the deck.',
    fields:[['Swing distance',.5,2.4,1.8,.1,' m'],['Cycle time',1500,3000,2450,50,' ms'],['Relative walk',-.6,.6,0,.1,' m/s']],
    rows:[
      ['unsupported-carry','World-space walking','Using only the player’s world-space movement leaves an idle character at a fixed world point. The platform is free to move underneath.','This is a diagnostic baseline. It can leave the character behind on a narrow platform.','Watch the traffic stripe slide past the stationary foot.','Expose world motion and platform motion independently. Preserve player command speed while diagnosing platform slip.','Stand on a reversing support. Measure drift relative to its marked point and confirm an idle world-space controller cannot follow it unaided.'],
      ['traction-carry','Limited platform traction','A bounded change toward deck velocity lets a rider slip when the deck starts or reverses faster than the motor can match.','The platform may outrun the rider. An attachment rule can be more predictable for precision jumps.','Compare the response lag behind the dashed platform speed.','Approach the support velocity with a finite traction limit and add the player’s own walk. Preserve relative movement controls.','Record relative drift at both reversals and confirm drift decreases when platform acceleration is reduced.'],
      ['platform-carry','Support-relative walking','Adding the support displacement once per tick carries the rider through a reversal. Walking changes only the position relative to the marked point.','Adding the same movement through both parenting and explicit displacement doubles it. A rotating surface needs its local contact point.','At zero walk, the same deck marker stays beneath the courier.','Apply the change of the supporting point once per physics tick before relative walking. Preserve the player’s local walking pace.','Ride a translating platform through two reversals, then walk in both directions. Check zero drift at rest and the correct relative speed.']
    ]
  },(m,dist,cycle,walk)=>{
    const w=2*Math.PI*1000/cycle;
    let vx=0,x=0;
    const r=path({duration:3.2,focus:cycle/4000,floor:false,bounds:[-8,8,-.75,3.8]},(t,d,i,mark)=>{
      const deck=dist*Math.sin(t*w),v=dist*w*Math.cos(t*w);
      if(i===at(cycle/4000))mark('Reverse',t);
      if(i===at(3*cycle/4000))mark('Return',t);
      if(m===1)vx+=clamp(v-vx,-8*d,8*d);
      if(m===2){x=deck+walk*t;vx=v}else x+=(vx+walk)*d;
      return {x,y:0,deck:[deck,0,14],vx:walk,out:vx+walk,raw:v,state:'Relative '+round(x-deck)+' m'};
    });
    r.summary='Peak slip '+round(Math.max(...r.points.map((p,i)=>Math.abs(p.x-p.deck[0]-walk*i*dt))))+' m';
    return r;
  });

  lab({
    group:'Rotating platforms',selector:'Contact point',
    question:'How do I keep a rider attached to a spinning disk?',
    heading:'The center can stand still while the rim moves',refs:'ride component',
    evidence:'A rotating body changes the world position of an off-center contact, even if its center has zero linear velocity. Catlike Coding tracks that local point. Epic can pass tangential base velocity to a jumping character. This overhead study stops contact at Release, then shows a free horizontal projection with or without the last tangent.',
    experiment:'Move the rider farther from the pivot and pause at Release. Compare the direction and length of the exit path, then halve the rotation rate.',
    fields:[['Radius',.5,2.5,1.75,.25,' m'],['Rotation',30,165,90,5,'°/s'],['Release',600,1800,1200,25,' ms']],
    rows:[
      ['base-origin','Base origin only','Following just the deck center works for translation. On a turntable that point stays put, so a rider at the rim receives no motion.','This deliberately incomplete model loses all angular motion, even while the surface marker is moving.','The crosshair turns away from the stationary courier.','Compare the platform origin with the actual supporting point. Keep the deck transform unchanged while diagnosing angular drift.','Stand at several radii. Confirm origin-only tracking agrees with the deck at the pivot and fails away from it.'],
      ['local-support','Local attachment point','Transforming the contact from deck space to world space carries the rider in a circular path. Here horizontal motion stops when contact ends.','Leaving a fast rotor without its tangential speed can feel like an invisible brake.','The courier stays with the rotating mark and then freezes at release.','Store a standing contact in the platform’s local coordinates. Apply its world displacement once per tick and detach cleanly.','Compare travel on the same rotating mark at multiple radii. Check detachment stops further rotation of the rider.'],
      ['tangent-launch','Tangential platform launch','At release the instantaneous velocity points along the tangent. Multiplying angular speed in radians by radius gives the horizontal launch speed.','Adding angular velocity as if it were linear velocity gives the wrong direction and scale. The free projection here has no friction.','The exit path leaves at a right angle to the radial spoke.','When the rider detaches, add the supporting point’s tangential velocity once. Preserve the player’s separate jump velocity.','Double the radius or spin rate and check for double exit speed. Verify the added motion is perpendicular to the radius at release.']
    ]
  },(m,radius,rate,release)=>{
    const w=rate*deg,leave=release/1000;
    const r=path({kind:'plan',disk:2.9,duration:leave+.9,focus:leave+.37},(t,d,i,mark)=>{
      const angle=Math.min(t,leave)*w,co=Math.cos(angle),si=Math.sin(angle);
      if(i===at(leave))mark('Release',t);
      const live=m&&(t<leave||m===2),vx=live?-radius*w*si:0,vy=live?radius*w*co:0;
      const x=m?radius*co+vx*Math.max(0,t-leave):radius,y=m?radius*si+vy*Math.max(0,t-leave):0;
      return {x,y,vx,vy,spin:w*t,radius,out:Math.hypot(vx,vy),raw:w*radius,state:t<leave?'On deck':'Off deck'};
    });
    r.summary='Exit '+round(r.points.at(-1).out)+' m/s';
    return r;
  });

  lab({
    group:'Leaving a lift',selector:'Inherited speed',
    question:'Why does jumping off a descending platform shorten the jump?',
    heading:'Decide which parts of platform velocity to keep',refs:'body component ride',
    evidence:'Godot offers three ways to leave a moving platform. One adds the last velocity, one discards downward speed and one contributes nothing. In this example the deck moves until takeoff and then stops. The flight resolves against the lower floor only. The launch point and the courier’s own jump velocity are fixed in every comparison.',
    experiment:'Set Vertical deck speed negative. Compare the peak with all three rules. Try a positive value, then change the horizontal speed to see which rules carry it across.',
    fields:[['Vertical deck speed',-2.5,2.5,-2,.25,' m/s'],['Horizontal deck speed',-2,3,2,.25,' m/s']],
    rows:[
      ['leave-no-speed','Ignore departure velocity','Keeping only the courier’s own takeoff gives the same world-space jump from a known release point.','The runner can drop behind a sideways platform or lose an expected lift boost.','Change deck speed while checking that the arc after departure stays in place.','Detach without adding base velocity. Keep the world-space takeoff speed and remove ongoing parenting.','Compare two platform velocities at the same launch point. Check equal peaks and landing positions.'],
      ['leave-full-speed','Full departure velocity','Adding both deck components preserves the support’s motion. Jumping while the support descends now starts with less upward speed.','A descending lift can make a normal jump miss a ledge. Fast platforms may launch the player far beyond a planned landing.','The launch peak drops below the other versions when the deck moves down.','Add the last valid base velocity once at takeoff. Preserve the character’s separate jump impulse and stop carrying after separation.','Jump upward and downward from the same world point at equal platform speeds. Compare launch components with the expected sums.'],
      ['leave-upward-speed','Ignore downward carry','Keeping sideways and upward motion while rejecting a negative vertical contribution protects jump height on a descending lift.','This is asymmetric. Switching between artificial gravity directions requires a local up vector.','The landing moves sideways even though the downward speed is rejected.','Copy the support velocity at detachment but discard only its negative component along local up. Preserve tangential motion.','Compare rising, falling and sideways platforms. A falling platform must not reduce jump height and tangential speed must still transfer.']
    ]
  },(m,v,h)=>{
    const launch=.6,H=1.65;
    const r=flight({height:H,up:8+(m===1?v:m===2?Math.max(0,v):0),speed:3+(m?h:0),launch,action:'Leave',duration:2.2,focus:1.04,
      bounds:[-3,9,-.35,5.75],range:[-14,12]});
    for(const [i,p] of r.points.entries()){
      const rel=Math.min(0,i*dt-launch);
      p.deck=[rel*h,H+rel*v,2.1];
      if(i<at(launch))Object.assign(p,{x:rel*h,y:H+rel*v,out:v,state:'Riding'});
    }
    return r;
  });

  lab({
    group:'Lift timing',selector:'Momentum memory',
    question:'Can I keep a lift boost when I jump just after the platform stops?',
    heading:'Remember the last moving sample for a short window',refs:'forgive body',
    evidence:'Maddy Makes Games describes saving a lift’s most recent momentum briefly after it stops. Our synthetic lift rises for half a second and brakes. One rule forgets its velocity immediately. Another stores it for 150 ms. A third fades that stored value linearly across the same window. All launch from the same point.',
    experiment:'Jump 100 ms after the stop. Compare peaks with a 150 ms delay and a 175 ms delay. Which policy makes the boundary easiest to notice?',
    fields:[['Jump delay',25,350,100,25,' ms'],['Lift speed',.5,4,3,.25,' m/s']],
    rows:[
      ['current-lift','Current lift speed','Sampling the platform only on the jump tick gives no extra lift after it has already stopped.','A small input delay around a sudden stop can change the possible jump height sharply.','The platform comes to rest before the courier leaves. A later jump keeps the same peak.','Use current platform speed at launch without a grace period. Preserve the ordinary jump once the support has stopped.','Stand on a lift and jump at several delays after its stop. Each delayed launch should have the same baseline lift.'],
      ['lift-memory','Stored lift momentum','Remembering the last upward speed briefly lets a slightly late jump keep its boost.','A step at the end of the storage window can still produce inconsistent landings. Clear the stored boost when support changes.','Move the delay one tick past the memory window and compare the peak.','Cache upward platform motion for a short grace period. Apply it once on a qualifying jump and clear it on loss of the relevant support.','Test before, at and after expiry, plus a jump from another surface. Confirm no second use or stale boost.'],
      ['fading-lift','Fading lift momentum','Gradually reducing the remembered speed softens the boundary between a boosted launch and an ordinary jump.','The launch height now varies continuously with timing. This may complicate a tightly tuned route.','Delay the press from 25 to 150 ms and watch the boost shrink.','Fade the cached upward boost to zero over a bounded interval. Preserve ordinary takeoff and consume the cache once.','Measure initial vertical speed at the start, halfway mark and expiry. Check a linear reduction of the bonus rather than the whole jump.']
    ]
  },(m,delay,s)=>{
    const extra=m===0?0:m===1?+(delay<=150):clamp(1-delay/150),launch=.5+delay/1000;
    const r=flight({height:2,speed:3.5,up:7+s*extra,launch,action:'Jump',duration:2.4,focus:launch+.49,bounds:[-1.6,7,-.4,6.3],range:[-14,12]});
    for(const [i,p] of r.points.entries()){
      const t=i*dt,h=2+s*Math.min(0,t-.5);
      p.deck=[0,h,2];
      if(i<at(launch))Object.assign(p,{y:h,out:t<.5?s:0,state:t<.5?'Rising deck':'Lift stopped'});
    }
    r.marks.unshift(['Brake',60]);r.summary='Extra lift '+round(extra*s)+' m/s';
    return r;
  });

  lab({
    group:'One-way platforms',selector:'Collision rule',
    question:'How can I jump through a platform, land on it and drop back down?',
    heading:'Recognize which side crossed the surface',refs:'oneway effector',
    evidence:'Godot and Unity both support one-way contacts. This example tests a thin horizontal shelf against the foot’s previous and predicted heights while descending. A down command in the third version ignores only this shelf until the body clears it. Solid collision instead checks the head on ascent. Horizontal motion is removed to isolate the test.',
    experiment:'Choose enough launch speed to clear the shelf. Compare the first contact, then scrub past the Down command. Raise the shelf until the peak never clears it.',
    fields:[['Shelf height',1.45,3.25,1.85,.05,' m'],['Upward speed',6,11,9,.25,' m/s']],
    rows:[
      ['solid-platform','Solid overhead platform','A solid platform has an underside. The head collides on ascent and the upward velocity is canceled.','A floor drawn like a pass-through shelf can teach the wrong expectation if its underside is solid.','The helmet touches the underside before the feet reach the shelf.','Treat the shelf as solid on both sides. Preserve its visible thickness and stop rising movement at an underside collision.','Approach from above and below. Verify the body stops at its correct extremity without penetrating the platform.'],
      ['one-way-platform','One-way platform','Ignoring upward motion and catching a downward crossing lets the character jump through a shelf and stand on top.','An overlap test alone can land the player inside the shelf. Use a previous position or a continuous crossing test.','The character passes through on the rise and stops with feet on the top surface.','Accept descending crossings from above while ignoring upward motion through the same platform. Preserve ordinary solid walls.','Check a high jump, a jump that stops below the top, and a fast descent crossing the surface in one tick.'],
      ['drop-through','Drop through a platform','A drop command temporarily excludes the current shelf so the player can leave downward without touching the sides.','Disabling all platforms can also skip the next one below. Clear the exclusion once the body leaves this shelf.','Pause at Down. The rider passes through the same shelf that just caught the landing.','On a deliberate drop, exclude only the supporting one-way platform until the body clears it. Preserve all lower surfaces.','Try two shelves in a stack. Ensure the current shelf releases, the next catches and the original can receive a later landing.']
    ]
  },(m,h,up)=>{
    let y=0,v=0,land=false,deck=false;
    const r=path({duration:2.45,focus:1.76,bounds:[-4.5,4.5,-.4,5.5],platforms:[[-2.8,h,2.8,.16,m?'one':'solid']],label:'Height',unit:'m',range:[0,3.5]},(t,d,i,mark)=>{
      if(i===24){v=up;mark('Jump',t)}
      if(i===180){
        mark('Down',t);
        if(m===2&&deck){deck=false;land=false}
      }
      if(i>24&&!land){
        const next=y+v*d-9*d*d;
        v-=18*d;
        if(!m&&next+1.2>=h-.16&&v>=0){y=h-1.36;v=0;mark('Head hit',t)}
        else if(m&&y>=h&&next<=h&&v<0&&!(m===2&&i>=180)){y=h;v=0;deck=land=true;mark('Catch',t)}
        else if(next<=0){v=0;y=0;land=true;mark('Floor',t)}
        else y=next;
      }
      return {x:0,y,vy:v,out:y,raw:h,body:1.2,state:deck?'Supported':!i||i<24?'Ready':land?'Floor':v>0?'Rising':'Descending'};
    });
    r.summary=m===0?'Solid shelf':m===1?'One way':'Drop requested';
    return r;
  });
})();
