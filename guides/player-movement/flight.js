// Flat-floor flight. Units are game metres. Integrate the constant vertical
// acceleration on each tick, then solve the last partial tick at y=0.
(() => {
  'use strict';
  const engine=window.guide.movement;
  const {lab,path,deg,dt,at,round,clamp,approach}=engine;
  const runSpeed=['Run speed',2.5,8,6.5,.25,' m/s'];
  const rise=['Launch speed',6,11,9,.25,' m/s','Initial upward speed.'];
  function flight(settings,change){
    const {up=9,g=18,speed=5,height=0,launch=.3,action='Jump',offset=0}=settings;
    const start=at(launch),state={vy:up,vx:speed,x:offset,y:height,land:false};
    let event='',end=0;
    const run=path({duration:2.5,focus:.86,label:'Vertical',...settings},(t,d,i,mark,run)=>{
      if(i===start)mark(action,t);
      if(i<start)return {x:offset,y:height,out:0,vx:0,vy:0,state:'Ready',base:height};
      if(i>start&&!state.land){
        state.g=g;state.stop=Infinity;
        event=change?.(state,i-start-1,(i-start-1)*dt,(name)=>mark(name,t-d),run)||'';
        const s=state;
        // The action belongs to the beginning of this interval. Show its new
        // state and instantaneous vertical impulse at the marker itself.
        const prev=run.points[i-1];
        prev.state=event||(s.vy>0?'Rising':'Falling');
        prev.raw=s.raw;
        if(!settings.horizontal)prev.out=prev.vy=s.vy;
        const old=s.vy,now=Math.max(-s.stop,s.vy-s.g*d);
        let step=d;
        if(s.y+(old+now)*d/2<=1e-8&&now<0){
          const a=(old-now)/d;
          step=clamp(a>1e-8?(old+Math.sqrt(old*old+2*a*s.y))/a:s.y/(-old),0,d);
          s.y=0;s.land=true;end=t;mark('Land',t);
          s.vy=0;
        }else{s.y+=(old+now)*d/2;s.vy=now}
        s.x+=s.vx*step;
      }
      const s=state;
      const vx=s.land?0:s.vx;
      return {x:s.x,y:s.y,vx,vy:s.vy,out:settings.horizontal?vx:s.vy,raw:s.raw,base:height,
        state:s.land?'Landed':event||(s.vy>0?'Rising':'Falling')};
    });
    const apex=run.points.reduce((best,p,i)=>p.y>run.points[best].y?i:best,0);
    run.peak=run.points[apex].y;
    run.reach=run.points.at(-1).x-offset;
    run.airtime=end?end-launch:undefined;
    // Leave a short pause for measurement, including for a short hop. A long
    // maximum-time buffer should not strand a player on a static final picture.
    if(end&&end+.5<run.duration){
      run.ticks=at(end+.5);run.duration=run.ticks*dt;run.points.length=run.ticks+1;
    }
    if(apex>start&&run.points[apex].state==='Rising')run.points[apex].state='Peak';
    if(apex>start)run.marks.push(['Peak',apex]);
    run.marks.sort((a,b)=>a[1]-b[1]);
    run.summary='Peak '+round(run.peak)+' m · Δx '+round(run.reach)+' m';
    return run;
  }
  engine.flight=flight;

  lab({
    group:'Designing a jump',selector:'Design constraint',
    question:'How do I choose a jump height and hit the intended landing tile?',
    heading:'Choose the top of the arc first',refs:'pittman toolkit fixed',
    evidence:'Pittman derives launch speed and gravity from peak height H and time to peak T. With positive Y upward, launch at 2H/T and accelerate downward at 2H/T². For a fixed gap with equal start and end heights, set T to half the gap divided by horizontal speed. The width example defines its gap using a reference speed of 5 m/s. This model assumes constant horizontal speed, no obstacles and no drag.',
    experiment:'At 5 m/s the two paths coincide. Pin one, change run speed and check whether time in the air or the horizontal landing position stays fixed.',
    fields:[['Peak height',1,4,2.5,.25,' m'],['Reference rise',300,750,500,25,' ms','For fixed width this sets half the gap at 5 m/s.'],runSpeed],
    rows:[
      ['apex-time','Jump height and apex time','Designing the peak and its timing gives a predictable jump rhythm. A faster run widens the arc without changing when it lands.','Travel depends on run speed. A required gap may be impossible when starting slowly.','Hold height and timing fixed. Change Run speed and compare the landing marker with the clock.','Derive gravity and takeoff speed from the desired height and time to apex. Preserve horizontal control and use consistent world units.','Measure the highest foot position, time to peak and return to takeoff height. With no air steering, travel should be twice rise time times horizontal speed.','platformer jump arc height duration gravity formula'],
      ['jump-distance','Jump by horizontal distance','A required gap and the current horizontal speed determine airtime. Solving for gravity then keeps height and travel fixed together.','Near zero speed the required time grows without bound. Clamp the design range or use another stationary jump rule.','Adjust Run speed. The landing position stays fixed while time to peak shifts.','Choose the intended level-to-level travel and peak height, then solve for rise time from horizontal speed. Preserve the target gap over a documented speed range.','Test two run speeds on flat ground. Check both land at the target, reach the same peak and stay within the allowed time range.']
    ]
  },(m,H,ms,s)=>{
    const T=ms/1000*(m?5/s:1),g=2*H/T**2,up=2*H/T;
    const r=flight({speed:s,g,up,duration:3.55,focus:.3+T,bounds:[-1,13,-.65,4.7]});
    r.summary='Launch '+round(up)+' m/s · g '+round(g)+' m/s²';
    r.launchSpeed=up;r.gravity=g;
    return r;
  });

  lab({
    group:'Run-up and takeoff',selector:'Launch rule',
    question:'How can building speed before a jump make the player jump higher?',
    heading:'Takeoff can remember the run-up',refs:'jstudy pittman',
    evidence:'Fasterholdt, Pichlmair and Holmgård found uniform, speed-banded and continuously speed-dependent takeoff behavior in the games they measured. These demonstrations use original ranges. Running changes horizontal travel in every case. Only the two coupled models also feed running speed into the vertical launch. Gravity stays at 18 m/s².',
    experiment:'Compare 3.75 and 4 m/s. Watch the peak as you cross the middle band. Then adjust the base launch independently.',
    fields:[['Run-up',0,8,5.25,.25,' m/s'],['Base lift',5,9,7,.25,' m/s','Takeoff speed from rest.']],
    rows:[
      ['independent-lift','Independent takeoff','Vertical launch speed stays constant when run speed changes. A sprint jump travels farther without reaching a higher ledge.','A standing player can reach the same height as a sprinter. That removes one possible reason to build momentum.','The peak stays level even as the landing moves.','Set a fixed upward launch independent of run-up speed. Preserve horizontal momentum.','Compare standing, walking and running takeoffs. Check equal peaks and increasing horizontal range.'],
      ['speed-band-lift','Speed-banded takeoff','Crossing a run-speed threshold grants another step of upward speed. Distinct bands can make a running jump a learnable move.','Nearly identical approaches can give different clearance. The player needs a cue for the active band.','Cross 2, 4 and 6 m/s and watch for a jump in peak height.','Select upward launch speed from explicit run-speed bands. Preserve horizontal momentum and expose which band is active.','Test just below, exactly on and just above every threshold. Measure jump height and make the transition visible to the player.'],
      ['speed-lift','Continuous speed bonus','Adding lift in proportion to approach speed makes every bit of a run-up matter. Because height depends on launch speed squared, the gain in height is nonlinear.','Small speed changes now shift both peak and landing. A precise jump may become less repeatable.','Compare a slow approach and a sprint using the same Base lift.','Increase upward launch continuously with horizontal run speed, up to a documented cap. Preserve a usable standing jump.','Measure several run speeds. Verify launch changes smoothly, height follows the ballistic equation and the fastest jump cannot bypass protected routes.']
    ]
  },(m,s,base)=>flight({speed:s,up:base+(m===0?0:m===1?Math.min(3,Math.floor(s/2)):s*3/8),duration:2.05,focus:.88,bounds:[-.8,11.8,-.4,4.7]}));

  lab({
    group:'Short and long jumps',selector:'Release rule',
    question:'How can the same jump button produce a hop or a full leap?',
    heading:'What changes when the button comes up?',refs:'jstudy toolkit stop',
    evidence:'The DiGRA study measured several ways to shorten an ascent, including an immediate upward brake and a stronger downward force. The Platformer Toolkit also increases gravity after early release. The held-thrust model here adds upward force only while held and rising. Press duration is measured from takeoff. Releasing while falling never cuts the descent.',
    experiment:'Set Press length to 125 ms and compare the velocity just after Release. Try 650 ms and check which variations stop responding after the apex.',
    fields:[['Press length',25,750,150,25,' ms','Time after takeoff before the button is released.'],rise],measure:1,
    rows:[
      ['jump-brake','Release brake','Canceling the remaining upward velocity on release ends the climb immediately. Holding longer lets the ascent continue.','A flat, abrupt apex can look mechanical. Very short taps may give almost no clearance.','The velocity trace drops directly to zero at release.','Stop positive vertical velocity on early jump release. Preserve sideways speed and leave downward motion alone.','Release early, at the apex and while descending. Check for an immediate upward stop only on the first trial.'],
      ['jump-cut','Proportional jump cut','Removing a fraction of upward speed keeps a little lift after release. This example keeps 45% of the remaining climb speed.','The same multiplier removes more speed near takeoff than near the top. Tiny timing changes can affect low jumps.','Look at the vertical step in the speed curve and the short climb that remains.','Scale remaining upward speed once when jump is released. Preserve downward speed and the full held jump.','Compare vertical speed immediately before and after release. Confirm the multiplier is applied once and horizontal travel remains continuous.'],
      ['release-gravity','Release gravity','Increasing downward acceleration after release bends the remaining ascent into a shorter curve without a velocity cut.','Leaving the extra gravity on during descent changes landing speed too. This example restores ordinary gravity at the top.','Find the steeper velocity slope after release, followed by a gentler descent.','Use stronger gravity during a released ascent, returning to normal at the peak. Keep launch speed unchanged.','Compare short and long presses from the same launch. Verify vertical velocity is continuous at release and descent uses the intended gravity.'],
      ['held-thrust','Held jump thrust','While the button stays down, a smaller upward force opposes gravity. Holding longer extends the climb without resetting vertical speed.','Adding too much thrust can suspend the character. Limit thrust to the ascent and cap how long it may run.','The ascent starts with a gentler velocity slope and steepens at release.','Offset part of gravity while jump is held and the character is rising. Preserve a finite ascent and an unassisted descent.','Test several hold times. Confirm the upward velocity always decreases, early release ends the assistance and a continued hold never arrests the fall.']
    ]
  },(m,hold,up)=>{
    const n=at(hold/1000);
    return flight({up,focus:.3+hold/1000+.12,duration:2.55,bounds:[-.7,10,-.45,5.3]},(s,i,t,mark)=>{
      if(i===n)mark('Release');
      if(s.vy>0){
        if(i===n&&m<2)s.vy*=m===0?0:.45;
        if(i>=n&&m===2)s.g*=3;
        if(i<n&&m===3)s.g*=.65;
      }
      return i<n?'Jump held':'Released';
    });
  });

  lab({
    group:'Apex and landing',selector:'Gravity profile',
    question:'How can I give players more time to aim a landing without slowing the entire jump?',
    heading:'Separate the peak from the fall',refs:'forgive toolkit pittman',
    evidence:'Maddy Makes Games describes reducing gravity around the top of a held jump. The Platformer Toolkit can increase downward acceleration after the peak. This lab uses a held jump, half gravity inside a vertical speed band and a double-strength fall outside it when selected. The speed-band crossing is checked once per tick.',
    experiment:'Compare the time spent near zero vertical speed and the landing time. Try the combined rule and inspect which effect takes precedence near the top.',
    fields:[rise,['Base gravity',14,25,18,.5,' m/s²']],
    rows:[
      ['constant-gravity','Symmetric jump','With a fixed downward acceleration and equal takeoff and landing height, the descent lasts as long as the ascent.','Symmetry can give little time for fine adjustments near the top or a slower landing than desired.','The vertical velocity trace is a straight line until contact.','Use a constant downward acceleration throughout an unassisted jump. Preserve horizontal movement.','Measure the time from launch to peak and from peak to level ground. They should agree within the sampling interval.'],
      ['apex-gravity','Apex hang time','Reducing gravity near zero vertical velocity stretches the part of the jump where the player can make small landing corrections.','The peak rises and the gap grows if launch speed is unchanged. Check existing clearance and timing.','The velocity curve flattens between +2 and −2 m/s.','Temporarily lower gravity inside a narrow vertical-speed band around the jump apex. Preserve launch and normal fall outside it.','Measure time in the band, peak height and total travel against the baseline. Verify an ordinary fall does not acquire an unintended hover.'],
      ['fall-multiplier','Faster descent','Greater gravity on the way down shortens the return to ground while leaving the upward arc almost unchanged.','Landing speed increases and the player loses time to correct the horizontal position.','The mint line becomes steeper after crossing zero.','Increase downward gravity after the vertical speed changes sign. Preserve the upward launch and climb.','Compare peak time, landing time and speed before contact. The peak should stay put and the descent should shorten.'],
      ['apex-and-fall','Hang then drop','A gentle apex followed by a stronger fall gives a longer decision window near the peak and a sharper return below it.','Abrupt changes in acceleration can be visible in a slow replay. The order of the two rules matters.','Step down from the peak. The fast drop starts only after the slow band ends.','Combine a low-gravity apex band with stronger gravity below it. Let the band take priority and preserve the original launch.','Log the active profile before, inside and after the peak. Verify the two multipliers never stack and inspect the resulting jump range.']
    ]
  },(m,up,g)=>flight({up,g,focus:.3+up/g+.06,duration:2.45,bounds:[-.75,10,-.4,5.4]},s=>{
    if((m===1||m===3)&&Math.abs(s.vy)<2){s.g*=.5;return 'Low gravity'}
    if(m>=2&&s.vy<=0){s.g*=2;return 'Fast fall'}
  }));

  lab({
    group:'Falling speed',selector:'Fall limiter',
    question:'How do I keep a deep drop readable without changing a short hop?',
    heading:'A speed ceiling differs from gradual resistance',refs:'jstudy component damp',
    evidence:'The measured platformer examples in Fasterholdt et al. include a terminal-speed limit. In the first model downward acceleration ends at a cap. The second uses resistance proportional to speed and the third uses speed squared. Coefficients are chosen for the same limiting speed in a continuous fall. The simulation samples acceleration every tick and omits body shape.',
    experiment:'Set a tall drop and pause halfway down. Compare the approach to the same limiting speed. Shorten the drop and compare which rule already changed the early fall.',
    fields:[['Drop height',3,10,8,.25,' m'],['Limit',4,11,6,.25,' m/s']],
    rows:[
      ['terminal-speed','Terminal speed clamp','A hard cap stops downward speed increasing beyond the chosen limit. Short falls below the cap are unaffected.','A flat speed plateau can feel artificial. A high cap still requires robust collision detection.','Look for a horizontal section in the falling velocity.','Clamp downward movement speed after gravity. Preserve rising velocity and the start of short falls.','Compare a short step and a deep drop. Confirm neither exceeds the cap and the short fall matches an uncapped baseline.'],
      ['linear-fall-drag','Linear fall drag','Resistance proportional to speed reduces acceleration from the start. The fall approaches its limit smoothly.','Even a shallow drop changes. Matching terminal speed alone does not match landing time.','The speed plot bends gently instead of breaking at a hard corner.','Use downward acceleration g times (1 − speed divided by limit) during a fall. Preserve the rising trajectory.','Measure acceleration from rest, at half the limit and near the limit. Expect full, half and almost zero acceleration.'],
      ['quadratic-fall-drag','Quadratic fall drag','A squared speed ratio keeps more of the initial acceleration than linear resistance while approaching the same limit.','This is a scalar game model. It omits wind, body orientation and drag on sideways motion.','At half the limiting speed the downward acceleration still has three quarters of its initial value.','Use a quadratic speed ratio for downward resistance. Preserve the nominal limiting speed and horizontal controls.','Check acceleration at half speed and near terminal speed. Compare landing time against linear resistance on the same drop.']
    ]
  },(m,h,cap)=>{
    const r=flight({height:h,up:0,action:'Drop',speed:2.8,duration:3.35,focus:.95,bounds:[-2,11,-.4,11.2],platforms:[[-1.85,h,0,.24]],range:[-12,0]},s=>{
      if(!m)s.stop=cap;
      else s.g*=1-(-s.vy/cap)**m;
      s.raw=-cap;
    });
    r.summary='Air time '+round(r.airtime)+' s';
    return r;
  });

  lab({
    group:'Second jumps',selector:'Air jump',
    question:'Why does a double jump behave differently if I press it while falling?',
    heading:'The speed already in flight',refs:'character toolkit launch',
    evidence:'Epic exposes a jump count, and its launch action can either add to velocity or override a component. The Platformer Toolkit compensates for current vertical speed to obtain a consistent new launch. Each experiment here accepts one extra jump and no more. These are velocity policies for that input, independent of how the jump count is stored or restored.',
    experiment:'Move the second press from 200 ms to 700 ms. Compare immediately after the press and after landing. A first launch at 9 m/s reaches its peak at 500 ms.',
    fields:[['Second press',100,925,150,25,' ms','Delay after takeoff.'],['Air jump speed',3,10,5,.25,' m/s']],
    rows:[
      ['reset-air-jump','Reset vertical speed','Replacing vertical speed gives a repeatable amount of extra climb whether the character is rising or falling.','The same climb from a lower starting point still gives a lower final altitude. Very early use can cancel a faster ascent.','At the second press, speed returns to the selected launch value.','Set upward speed to the designed second-jump speed. Keep horizontal momentum and restore the jump count only on valid support.','Trigger during ascent, at the apex and while falling. Check equal launch speeds, consistent height gained after the press and no third jump.'],
      ['add-air-jump','Additive air jump','Adding a vertical impulse rewards using it while already rising. During a fall some or all of it is spent canceling downward speed.','At a steep enough descent the player may continue falling even though the jump was consumed.','Compare the height of the step in velocity with the final upward speed.','Add the air-jump velocity change to the current vertical velocity. Preserve lateral speed and make the stacking policy explicit.','Test early and late inputs. The change in vertical velocity before gravity should be constant even if the late attempt never rises.'],
      ['air-jump-floor','Minimum air-jump speed','A floor raises falling or slowly rising motion to the requested upward speed without cutting a faster existing ascent.','An early press may spend a jump without creating visible lift. Consider whether that input should consume the count.','Use a weak second jump during a fast ascent and check for a missing speed step.','Raise upward velocity to at least the air-jump speed. Preserve a faster ascent and document when to spend a charge.','Compare launches below, at and above the threshold. No successful activation should reduce an existing positive vertical speed.']
    ]
  },(m,press,lift)=>{
    const n=at(press/1000);
    const r=flight({duration:3.1,focus:.3+press/1000+.12,bounds:[-.8,13,-.45,10]},(s,i,t,mark)=>{
      if(i===n){mark('Air jump');s.vy=m===0?lift:m===1?s.vy+lift:Math.max(s.vy,lift)}
      return i>=n?'Air jump spent':'One jump left';
    });
    r.summary='Peak '+round(r.peak)+' m · Δx '+round(r.reach)+' m';
    return r;
  });

  lab({
    group:'Air steering',selector:'Control policy',
    inactive:v=>!v[0]?{3:'Locked motion ignores air acceleration.'}:{},
    question:'How much should a direction change in midair move the landing?',
    heading:'Steering an existing horizontal velocity',refs:'jstudy component toolkit',
    evidence:'The DiGRA study identified jumps with locked horizontal speed and others with air acceleration. Epic’s movement component also exposes a low-speed boost for air control. This drill fixes the jump itself and commands 5 m/s to the left at a chosen delay. The boost doubles the ordinary air rate only while lateral speed is below 2 m/s.',
    experiment:'Pin the locked model, then steer at 350 ms. Compare landing positions and the instant when horizontal speed changes sign. Move the input closer to landing.',
    fields:[['Steer after',0,800,250,25,' ms'],['Takeoff speed',0,7,4.5,.25,' m/s'],['Air acceleration',2,18,8,.5,' m/s²']],
    rows:[
      ['locked-air','Committed jump','Keeping the horizontal speed set at takeoff makes the landing predictable from the run-up alone.','There is no correction after a misjudged takeoff. A change to jump duration still changes travel.','The gold input reverses, yet horizontal speed stays flat.','Lock horizontal speed for the free-flight portion of a jump. Preserve the takeoff velocity and restore steering on landing.','Replay opposite inputs at several delays. Horizontal landing should remain fixed unless another rule, such as a collision, intervenes.'],
      ['air-acceleration','Limited air acceleration','A bounded change per tick allows corrections while carrying momentum. An early input has more time to affect the landing.','If the available time is shorter than the braking time, even full opposite input cannot reverse direction.','Compare the moment of input with the later zero crossing.','Steer toward the requested horizontal speed in air with a separate acceleration limit. Preserve the vertical path.','Apply the same command shortly after takeoff and just before landing. Check a larger correction in the first case and matching peak height.'],
      ['air-boost','Low-speed air control boost','A higher steering rate near zero helps a slow jump get moving or finish a reversal without raising the full speed cap.','A sharp threshold changes acceleration abruptly. Players can feel the switch during delicate corrections.','Watch the steeper section of the horizontal speed plot between +2 and −2 m/s.','Temporarily increase air acceleration below a horizontal speed threshold. Preserve target speed and normal high-speed control.','Compare a standing jump and a fast run-up. Log the rate inside and outside the band and verify the same top speed.']
    ]
  },(m,press,speed,a)=>{
    const n=at(press/1000);
    return flight({speed,duration:1.75,focus:.3+press/1000+.16,horizontal:true,label:'Lateral',range:[-5.5,7.5],
      bounds:[-5,8,-.4,3.8]},(s,i,t,mark)=>{
      if(i===n)mark('Steer left');
      s.raw=i<n?speed:-5;
      if(i>=n&&m)s.vx=approach(s.vx,-5,a*dt*(m===2&&Math.abs(s.vx)<2?2:1));
      return i<n?'Carry right':'Request left';
    });
  });

  lab({
    group:'Launch pads',selector:'Velocity transfer',
    question:'How can a jump pad send every approach to the same target?',
    heading:'Choose which velocity components survive',refs:'launch gravity',
    evidence:'Epic’s Launch Character action treats the horizontal and vertical override flags independently. The courier reaches a trigger moving right and downward. Each model combines the same diagonal launch request with that incoming motion. The trigger is above the floor so an upward launch can still lose height if the incoming fall is faster.',
    experiment:'Scrub to Launch and compare the angle of departure, peak and horizontal landing. Change incoming speed and see which variants still land at the original position.',
    fields:[['Approach',1,5,3.5,.25,' m/s'],['Pad angle',35,85,65,5,'°','Launch angle above the horizontal.'],['Pad speed',6,11,9,.25,' m/s']],
    rows:[
      ['launch-override','Override launch velocity','Replacing both components sends the same starting point through the same arc from any incoming speed.','An abrupt change can erase a deliberate run-up. Differences in the actual contact point can still change the landing.','Change Approach. The path after the trigger stays fixed.','Replace incoming velocity with the pad’s launch vector at contact. Preserve the trigger position and other movement rules.','Approach at multiple speeds and compare launch velocity, peak and landing from the same trigger point.'],
      ['launch-lateral','Keep lateral approach','Adding horizontal approach speed while replacing upward speed rewards an accurate run-in without changing jump height.','The same pad can overshoot a small platform at high speed.','Compare the longest horizontal reach at a fixed peak.','Keep incoming horizontal speed in the pad launch while overriding the vertical component. Preserve the same launch point.','Check equal peak height at two approach speeds. Horizontal travel should increase by the speed difference times flight duration.'],
      ['launch-vertical','Keep vertical approach','Adding only the incoming vertical speed lets a fall weaken the upward launch. The lateral launch stays predictable.','Changing fall speed changes airtime, so even a fixed sideways velocity can land in a different place.','The trigger subtracts the incoming fall speed from the lift but keeps the new lateral component.','Override lateral speed while adding the launch’s vertical component to the current vertical speed. Keep the pad direction visible.','Try rising and falling approaches. Check the horizontal speed is fixed and recorded vertical speed is the sum of incoming and requested components.'],
      ['launch-additive','Add the launch vector','Adding both components preserves all incoming movement. Entering faster can lengthen the path and a downward approach reduces lift.','A carefully designed destination becomes less reliable. A separate cap may be needed after repeated boosts.','Watch both the incoming slope and the flight after the pad.','Apply the launch as a velocity change on both axes. Preserve incoming motion and define any cap separately.','Record both velocity components before and after the trigger. Their differences must match the requested launch vector, accounting for gravity on the next tick.']
    ]
  },(m,s,angle,speed)=>{
    const x0=speed*Math.cos(angle*deg)+(m%2?s:0),y0=speed*Math.sin(angle*deg)-(m>=2?3:0);
    const r=flight({height:1.2,speed:x0,up:y0,launch:.5,action:'Launch',duration:2.1,focus:.78,
      bounds:[-3,13,-.6,6.1],pad:[0,1.2,angle*deg]});
    for(let i=0;i<60;i++){
      const t=i*dt-.5;
      Object.assign(r.points[i],{x:t*s,y:1.2-3*t,vx:s,vy:-3,out:-3,state:'Approaching'});
    }
    r.range=[-14,12];
    return r;
  });
})();
