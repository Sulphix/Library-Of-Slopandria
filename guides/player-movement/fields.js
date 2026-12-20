// Distinct movement modes. Parameters here are chosen for visible changes on
// one screen and are not estimates of real bodies or environmental forces.
(() => {
  'use strict';
  const {lab,path,deg,dt,round,pct,clamp,from,approach}=window.guide.movement;

  lab({
    group:'Entering water',selector:'Submergence',
    question:'Why does my swimmer bounce at the waterline?',
    heading:'The first splash and full immersion are different states',refs:'swim component',
    evidence:'Catlike Coding uses a measure of submergence to scale drag and buoyancy. This rectangular study measures the wet fraction of a 1.2 m hull. It compares switching both effects on when the first edge or the center gets wet with weighting them by the immersed fraction. The pool bottom arrests descent. The buoyancy control is the ratio of fully immersed lift to gravity.',
    experiment:'Set Lift ratio to 1.5. Watch the lower edge as it meets the surface. Compare the deepest point and the oscillations after first contact.',
    fields:[['Lift ratio',.8,2.4,1.5,.1,'×'],['Water damping',1,7,3,.25,' /s'],['Entry speed',1,5,3,.25,' m/s','Downward speed at the start of the drop.']],
    rows:[
      ['foot-submergence','First-contact buoyancy','Switching on full buoyancy when the feet touch water gives immediate lift. It can keep shallow contact from sinking far.','A small wave can flip all of the lift on or off. A high setting can make a body skim the surface.','The force indicator reaches full strength the moment the feet enter.','Use the first wet contact as an explicit swimming-state trigger. Preserve a clear distinction between contact and actual immersion.','Track the first contact, center crossing and fully submerged state. Check whether a full-force step produces chatter.'],
      ['center-submergence','Center immersion threshold','Waiting until the middle crosses the surface delays the switch. Ankles can enter water while the character still uses ordinary movement.','The force still changes suddenly. A single threshold can flicker when the center hovers near the waterline.','Look at the dashed half-height line before lift begins.','Switch into the water mode only after a chosen body-depth threshold. Keep wading separate from swimming.','Lower the character through the waterline in small increments. Verify activation depth and transition stability on the way out.'],
      ['weighted-buoyancy','Proportional buoyancy','Ramping lift with submerged depth makes it grow as more of the body goes below the waterline. Partial immersion can settle into balance.','Height fraction is only a volume proxy. Irregular shapes, waves and currents require more information.','The mint force fraction follows the gold immersed fraction continuously.','Scale buoyancy and water damping by a measured immersion fraction. Preserve gravity in air and full response underwater.','Compare dry, half-wet and fully submerged motion. For a uniform hull and lift ratio above one, check the settled immersed fraction approaches its reciprocal.']
    ]
  },(m,b,drag,s)=>{
    let y=4.2,v=-s,deep=y;
    const h=1.2,level=3.35;
    const r=path({duration:3.6,focus:1.04,water:level,bounds:[-4.5,4.5,-.35,5.9],label:'Force share',unit:'%',range:[0,105]},(t,d,i,mark)=>{
      const wet=clamp((level-y)/h),w=m===0?+(wet>0):m===1?+(wet>=.5):wet;
      if(wet)mark('Splash',t);
      if(w)mark('Lift',t);
      const old=v;
      v+=d*(9*(b*w-1)-drag*v*w);
      if(v>=0&&old<0)mark('Turn',t);
      const p={x:0,y,body:h,vy:old,out:100*w,raw:100*wet,state:'Immersed '+pct(wet)};
      y=Math.max(0,y+v*dt);
      if(!y&&v<0)v=0;
      deep=Math.min(deep,p.y);
      return p;
    });
    r.summary='Max depth '+round(level-deep)+' m';return r;
  });

  lab({
    group:'Swimming with a current',selector:'Reference frame',
    question:'Why does swimming upstream still carry me backward?',
    heading:'Measure travel against the bank and against the water',refs:'swim ride spring',
    evidence:'Catlike Coding treats a moving water body as a source of relative velocity. Here a uniform current stands in for that motion. One controller ignores it, a second adds relative swim speed to water velocity, and a third approaches that combined speed with a finite response. This horizontal model assumes depth is held and the current is constant.',
    experiment:'Match Swim speed to Current speed. Watch the distance from the bank marker before and after the swimmer stops stroking. Then increase current speed alone.',
    fields:[['Current speed',.25,3,1.75,.25,' m/s','Water moves to the right.'],['Swim speed',.25,3,1.5,.25,' m/s','The swimmer faces upstream.'],['Stroke duration',450,1950,1450,25,' ms']],
    rows:[
      ['world-swim','Swim in world space','A world-speed controller moves relative to the shore and can ignore the water’s translation. The swimmer stays still after input ends.','Moving water can look decorative if it has no effect on travel. Use this deliberately for precise traversal.','The courier keeps moving left even when the surface markers move right faster.','Keep the swimmer’s commanded speed fixed relative to the world. Expose water motion separately and preserve depth.','Test several water velocities. Verify identical travel relative to shore and no drift after stroke release.'],
      ['relative-swim','Swim relative to water','Adding water velocity to the swim command lets the current carry an idle swimmer and oppose upstream motion.','A current faster than the maximum stroke can make a route impassable. Check exits at every speed.','At equal speeds the courier stays aligned with the bank while actively swimming.','Combine the local water velocity once with the swimmer’s relative command. Keep the swim cap relative to the water.','Compare idle drift, equal opposing speeds and a stronger current. Verify the ground speed is the signed sum.'],
      ['current-drag','Gradual flow coupling','Approaching the combined velocity gradually lets the swimmer retain some momentum after a stroke or current change.','A slow response can carry players past an exit. This simple damping rule has no vortices or depth profile.','Look for a rounded speed change as the current takes over after the stroke.','Ease world velocity toward local water velocity plus the swim command. Preserve the equilibrium speed and choose a time-based response.','Test entry from rest and release while moving upstream. Verify a continuous transition and convergence to the correct drift velocity.']
    ]
  },(m,current,speed,ms)=>{
    let v=0,x=0;
    const r=path({duration:2.7,focus:1.35,water:2.2,flow:current,poles:[[0,'Bank']],bounds:[-6.8,8.5,-.3,4],range:[-3,3]},(t,d,i,mark)=>{
      const active=t>=.25&&t<.25+ms*.001;
      if(i===30)mark('Swim',t);
      if(t>=.25+ms*.001)mark('Rest',t);
      const target=(m?current:0)-(active?speed:0);
      v=m===2?from(v,target,.22,d):target;x+=v*d;
      return {x,y:.75,vx:v,face:-1,swim:true,out:v,raw:current,state:active?'Stroke left':'Coast'};
    });
    r.summary='Bank shift '+round(x)+' m';return r;
  });

  lab({
    group:'Gravity sources',selector:'Gravity direction',
    question:'How do I make jumping around a little planet feel consistent?',
    heading:'Local down and the strength of the pull',refs:'gravity fields area',
    evidence:'Godot supports a fixed gravity vector or a gravity point. Its point field can have constant strength or inverse-square falloff outside a chosen reference distance. Here a small probe leaves the top of a circular world at a tangent. All three models start at the same strength. The trace stops at contact and is integrated at 120 Hz, so it illustrates control choices rather than a precise orbit.',
    experiment:'Try a launch faster than 4 m/s. Compare the direction of the force arrow, distance from center and whether the probe comes back to the surface.',
    fields:[['Side speed',2,8,5.5,.25,' m/s'],['Gravity',2,9,5,.25,' m/s²','Strength at 3 m from the center.']],
    rows:[
      ['uniform-gravity','Uniform gravity','A fixed downward acceleration makes every jump share one vertical direction, even far from the starting point.','On a small planet, global down eventually points away from local ground. A distant fall can miss the surface entirely.','The amber arrow stays parallel to itself as the probe moves.','Use a fixed gravity vector for a flat traversal space. Align grounded checks and launch direction with the same up frame.','Launch identical probes from distinct positions. Confirm matching acceleration vectors and equal curvature in world coordinates.'],
      ['radial-gravity','Constant radial gravity','Pointing gravity toward a center changes the direction of down as the player travels. This version keeps its strength fixed.','At the center there is no unique direction. A constant pull can trap a fast-moving player in a long orbit.','The force arrow keeps aiming through the center dot.','Compute local down toward the world center and preserve a constant pull outside the core. Use the same up vector for jumping and support.','Sample several radii and angles. Check direction toward center, constant strength and a safe rule at zero distance.'],
      ['inverse-square-gravity','Inverse-square gravity','A pull that drops with squared distance is much weaker far out. A launch can coast farther from the same starting strength.','The force grows rapidly near the center. Cap the inner model or stop at the planet surface.','Watch the amber arrow shrink as the trajectory opens up.','Scale point gravity by the square of reference radius divided by current radius. Keep an explicit core radius and collision rule.','Check equal reference strength and one quarter strength at twice the radius. Verify finite results in the protected core.']
    ]
  },(m,s,g)=>{
    let x=0,y=3,vx=s,vy=0,stuck=false;
    const r=path({kind:'space',planet:1.4,duration:2.85,focus:1.36,label:'Radius',unit:'m'},(t,d,i,mark)=>{
      const l=Math.hypot(x,y),k=m===2?g*(3/Math.max(1.4,l))**2:g;
      const ax=m?-k*x/l:0,ay=m?-k*y/l:-g;
      if(stuck)mark('Surface',t);
      const point={x,y,vx,vy,ax,ay,out:l,raw:3,state:stuck?'Contact':'Pull '+round(k)+' m/s²'};
      if(!stuck){
        vx+=ax*dt;vy+=ay*dt;x+=vx*dt;y+=vy*dt;
        const radius=Math.hypot(x,y);
        if(radius<=1.4){x=x*1.4/radius;y=y*1.4/radius;vx=vy=0;stuck=true}
      }
      return point;
    });
    r.summary='Farthest '+round(Math.max(...r.points.map(p=>p.out)))+' m';return r;
  });

  lab({
    group:'Overlapping forces',selector:'Field rule',
    question:'What happens when the same jump crosses a low-gravity zone?',
    heading:'Decide whether a zone adds, replaces or blends',refs:'area fields',
    evidence:'Godot distinguishes combining a field with existing gravity from replacing it. The third rule here instead blends between two opposing accelerations, with a linear fade across each outer quarter of the zone. The courier launches with 6 m/s upward speed under 12 m/s² downward acceleration. The colored strip is a fixed spatial region, so a faster crossing gives it less time to act.',
    experiment:'Set Upward field to 12 m/s² and inspect the vertical velocity at entry and exit. Compare a flat speed segment with a reversal and a gradual change.',
    fields:[['Upward field',2,15,12,.5,' m/s²'],['Zone width',.8,3,2,.1,' m'],['Crossing speed',3,6,4,.25,' m/s']],
    rows:[
      ['gravity-add','Additive gravity zone','Adding an upward field to a downward baseline can reduce or cancel the net pull. Canceling acceleration leaves the current vertical speed intact.','Zero gravity does not stop existing velocity. A fast entry may carry the player through the zone unexpectedly.','At equal field strengths the vertical speed line becomes flat while inside.','Sum the local acceleration with world gravity while the player is in the volume. Preserve velocity at the boundary.','Enter with nonzero vertical speed and equal opposing fields. Verify constant speed inside and immediate restoration of normal acceleration on exit.'],
      ['gravity-replace','Gravity override','Replacing the world field lets an area define its own down direction and strength. A positive upward field now accelerates the player upward.','An abrupt field reversal can flip orientation or interrupt support checks. Overlapping overrides need a priority rule.','Compare the upward slope of the speed line with the additive mode at the same values.','Override the baseline gravity in a marked volume. Preserve velocity continuity, specify priority and restore the original field on exit.','Test entry, exit and overlapping volumes. Confirm the override is used alone and does not accumulate every tick.'],
      ['gravity-blend','Blended field boundary','A gradual blend changes acceleration over distance. The velocity curve bends into the new regime rather than acquiring a sharp corner.','Very fast characters may cross the fade in only one update. The blend can also create a zero-force band.','Look at both edges of the blue region. Compare the rounded speed curve with the abrupt override.','Interpolate between baseline and local gravity using distance from the boundary. Preserve the intended core field.','Measure force at the border, through the ramp and at the center. Repeat at higher crossing speeds and inspect missed transitions.']
    ]
  },(m,g,w,speed)=>{
    const a=1.25,b=a+w;
    let x=0,y=0,v=6,land=false;
    const r=path({duration:2.95,focus:(a+w*.7)/speed,zone:[a,b,m===2],label:'Vertical'},(t,d,i,mark)=>{
      const live=x>=a&&x<b,k=clamp(Math.min((x-a)*4/w,(b-x)*4/w));
      const acc=!live?-12:m===0?g-12:m===1?g:-12+k*(12+g);
      if(live)mark('Enter',t);
      if(x>=b)mark('Exit',t);
      const p={x,y,vx:land?0:speed,vy:v,out:v,state:land?'Grounded':live?'In field':'World gravity'};
      if(!land){x+=speed*dt;y+=v*dt+acc*dt*dt/2;v+=acc*dt;if(y<=0){y=v=0;land=true;mark('Land',t+dt)}}
      return p;
    });
    r.summary='Peak '+round(Math.max(...r.points.map(p=>p.y)))+' m';return r;
  });

  lab({
    group:'Grapple lines',selector:'Tether',
    question:'How do I make a grapple line go slack instead of pushing the player away?',
    heading:'A fixed length, a maximum length or a restoring force',refs:'distance spring damped fixed',
    evidence:'Unity distinguishes a fixed distance joint from one that only limits maximum separation. Fiedler derives spring forces from displacement and damping from relative speed. This probe begins moving toward its anchor. A rod removes radial motion, a rope can go slack, and the spring can compress or stretch. Rigid constraints are projected each tick. The spring uses a unit mass and 120 Hz integration.',
    experiment:'Look just after launch. Compare the distance curve with the gold rest length and inspect whether the motion toward the anchor survives. Follow the first moment the rope tightens.',
    fields:[['Line length',1.5,3.8,2.75,.25,' m'],['Inward speed',1,6,4,.25,' m/s'],['Start angle',30,80,65,5,'°','Measured away from the downward vertical.']],
    rows:[
      ['rigid-tether','Fixed-length tether','Keeping both ends at a fixed separation prevents motion toward the pivot as well as motion away. The path follows a circle.','A rigid bar can push. It cannot represent a loose line while the player jumps toward the hook.','The mint length trace stays on top of the gold reference.','Use a fixed-distance constraint for a rigid pivot. Preserve tangential motion and remove radial velocity consistently.','Launch toward and away from the pivot. Check that length remains fixed within solver tolerance and the angle is free to change.'],
      ['slack-rope','Maximum-length rope','A rope limits separation but permits closer motion. The player can fly freely until the line becomes taut.','Removing outward velocity at the limit can dissipate energy. A sudden catch may need a softer model.','The line bows as the probe approaches the hook, then straightens at maximum length.','Enforce only the outer distance limit. Allow inward radial movement, then remove excess outward motion at full extension.','Test slack, first catch and sustained swing. Confirm the probe is never pushed outward by a slack line.'],
      ['spring-tether','Damped elastic tether','A spring applies a restoring force toward its rest length and damps radial motion. It can briefly compress or extend beyond that length.','The line can overshoot and push during compression. A tension-only rope needs a different force law.','The length oscillates on both sides of the gold line.','Use a radial spring and relative-speed damper around a chosen rest length. Preserve tangential velocity and use a stable integration step.','Release from compression and extension. Check the direction of the restoring force and compare peak stretch at a smaller step.']
    ]
  },(m,L,entry,a)=>{
    const sn=Math.sin(a*deg),cs=Math.cos(a*deg);
    let x=-L*sn,y=-L*cs,vx=m?entry*sn:0,vy=m?entry*cs:0;
    const r=path({kind:'space',anchor:[0,0],rest:L,tether:m,duration:3.35,focus:.49,label:'Line length',unit:'m',range:[0,L+1.6]},(t,d,i,mark)=>{
      const radius=Math.hypot(x,y),dx=x/radius,dy=y/radius,closing=vx*dx+vy*dy;
      const p={x,y,vx,vy,out:radius,raw:L,state:!m?'Rigid':m===1?radius<L-.001?'Slack':'Taut':radius<L?'Compressed':'Extended'};
      if(m===1&&i>1&&radius>L-.001)mark('Catch',t);
      if(m===2&&radius>L+.001)mark('Extension',t);
      const pull=m===2?-46*(radius-L)-2.5*closing:0;
      vx+=pull*dx*dt;vy+=(pull*dy-10)*dt;
      x+=vx*dt;y+=vy*dt;
      const l=Math.hypot(x,y);
      if(!m||m===1&&l>L){
        const X=x/l,Y=y/l,r=vx*X+vy*Y;
        x=X*L;y=Y*L;
        const remove=m===1?Math.max(0,r):r;
        vx-=remove*X;vy-=remove*Y;
      }
      return p;
    });
    r.summary='Shortest '+round(Math.min(...r.points.map(p=>p.out)))+' m';return r;
  });
})();
