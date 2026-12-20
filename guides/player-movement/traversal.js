// Clearance, movement assists and scripted traversals. The rectangular hull
// is shown when its width or height directly affects the contact decision.
(() => {
  'use strict';
  const {lab,path,deg,dt,round,at,clamp,approach}=window.guide.movement;
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,u)=>a+(b-a)*smooth(u);

  lab({
    group:'Crouch clearance',selector:'Resize rule',
    question:'Why do my feet float or my head clip through a tunnel when I stand up?',
    heading:'A smaller collider also needs the right position',refs:'physx component',
    evidence:'NVIDIA describes preserving a character controller’s bottom when changing height and checking that a larger shape fits before uncrouching. This diagnostic tunnel uses a 1.8 m standing box. The first two policies deliberately continue through invalid overlaps, shown in red. The checked policy waits for enough overhead space and repeats the test outside.',
    experiment:'Release crouch under the roof. Compare the lower edge of the two boxes and check which one intersects the ceiling. Raise the roof above standing height.',
    fields:[['Crouch height',.65,1.15,.95,.05,' m'],['Clearance',1.2,2,1.4,.05,' m'],['Stand at',3,6.8,4,.1,' m']],
    rows:[
      ['center-resize','Resize around the center','Changing only the collider’s height leaves its center fixed. The smaller box lifts both feet off the floor.','This is a fault demonstration. A falling or grounded character can appear to pop or become briefly airborne.','At Crouch inspect the gap between the feet and the walkway.','Expose the original and resized hull around the same center. Preserve the floor position while diagnosing the resulting foot gap.','Halve the collider height while standing still. Confirm a fixed center raises the feet by half the removed height before correcting the pivot.'],
      ['foot-anchor','Foot-anchored crouch','Moving the center down by half the lost height keeps the feet on the same floor during a crouch.','Anchoring the feet cannot prevent a taller hull penetrating a low overhead surface.','The bottom stays level, but standing under the roof turns the box red.','Resize the movement hull around its lower endpoint. Preserve world-space foot contact during crouch and stand.','Measure foot height before and after each change. Test the separate requirement for headroom in a low tunnel.'],
      ['stand-clearance','Check before standing','Querying the proposed standing hull before applying it lets the controller stay crouched until there is room.','A single center ray can miss a side obstruction. This test assumes an axis-aligned rectangular tunnel.','The crouch persists past the request marker when the roof is too low.','Check the full standing shape before expanding. Keep feet fixed, retain the stand request and retry when clear.','Request standing under a low overhang, then leave it. Verify no overlap, no foot pop and one successful expansion afterward.']
    ]
  },(m,low,roof,stand)=>{
    const start=2.2,end=5.8,w=.6;
    const r=path({duration:2.6,focus:stand/3+.03,bounds:[-.5,8.5,-.35,3.3],label:'Head',unit:'m',range:[0,2.1],platforms:[[start,roof+.35,end,.35]],poles:[[stand,'Stand']]},(t,d,i,mark)=>{
      const x=t*3,inside=x+w/2>start&&x-w/2<end;
      const crouch=x>=1&&(x<stand||m===2&&inside&&roof<1.8);
      const body=crouch?low:1.8,y=m===0?(1.8-body)/2:0,bad=inside&&y+body>roof+1e-8;
      if(x>=1)mark('Crouch',t);
      if(x>=stand)mark('Stand request',t);
      if(x>=stand&&!crouch)mark('Upright',t);
      return {x,y,vx:3,body,width:w,bad,out:y+body,raw:roof,state:bad?'Overlap':crouch?x>=stand?'Waiting for room':'Crouched':'Upright'};
    });
    r.summary='Overlap '+round(dt*r.points.filter(p=>p.bad).length)+' s';
    return r;
  });

  lab({
    group:'Overhead corners',selector:'Ceiling contact',
    question:'How do I stop a near-perfect jump catching a ceiling by one pixel?',
    heading:'Search for a legal neighboring position',refs:'forgive physics physx',
    evidence:'Maddy Makes Games describes a small horizontal correction when a jumping character clips a corner. Here the courier is 0.6 m wide and jumps straight up. Only the left side is open. The corrected version tests whether the whole overlap can be removed within its allowance before it changes position. Real levels also need a swept check for the neighboring space.',
    experiment:'Set Overlap to 0.15 m. Compare the peak with and without correction, then exceed the allowance by 0.01 m and inspect the fallback.',
    fields:[['Overlap',.01,.48,.12,.01,' m'],['Allowance',.01,.38,.16,.01,' m'],['Launch speed',7,11,9,.25,' m/s']],
    inactive:v=>v[0]?{}:{2:'Strict collision has no correction radius.'},
    rows:[
      ['ceiling-stop','Strict ceiling stop','A box that meets any part of the underside loses its upward motion, even when only a sliver overlaps.','A visually clear jump can feel blocked. Check the relationship between the visible silhouette and collision box.','Even the smallest overlap stops the upper edge at the shelf.','Stop rising motion on genuine ceiling contact. Expose the actual collision box and contact point before adding any assist.','Jump under the middle, near an edge and just outside the obstacle. Verify the exact threshold and absence of penetration.'],
      ['jump-corner','Jump corner correction','A small legal shift to the side can clear the lip and preserve the rest of the jump.','Too much tolerance can pull a player through tight passages. Reject a correction if its path or destination is blocked.','At Contact, watch the box shift sideways and keep rising.','Search a short horizontal distance for clear headroom on an upward corner hit. Preserve vertical speed only if the shifted hull and path are clear.','Test overlaps just below and above the limit, both sides of a ledge and a blocked destination. A failed correction must retain the normal ceiling stop.']
    ]
  },(m,over,budget,up)=>{
    const bottom=2.15,w=.6,h=1.2;
    let x=0,y=0,v=0,hit=false,done=false;
    const r=path({duration:1.8,focus:.5,bounds:[-3,3,-.25,4.7],platforms:[[w/2-over,bottom+.4,3.5,.4]],label:'Height',unit:'m',range:[0,3.5]},(t,d,i,mark)=>{
      if(i===24){v=up;mark('Jump',t)}
      if(i>24&&!done){
        const next=y+v*d-9*d*d;
        if(!hit&&next+h>=bottom&&v>0){
          hit=true;mark('Contact',t);
          if(m&&over<=budget+1e-8)x=-over;
          else{y=bottom-h;v=0;return {x,y,vx:0,vy:0,out:y,body:h,width:w,state:'Head hit'}}
        }
        y=next;v-=18*d;
        if(y<=0){y=v=0;done=true;mark('Land',t)}
      }
      return {x,y,vx:0,vy:v,out:y,body:h,width:w,state:!hit?'Approach':x?'Cleared corner':'Blocked'};
    });
    r.summary='Shift '+round(-x)+' m';
    return r;
  });

  lab({
    group:'Dash corners',selector:'Edge contact',
    question:'How do I let a horizontal dash skim onto a ledge?',
    heading:'A vertical correction during a horizontal move',refs:'forgive templates',
    evidence:'A horizontal dash can stop at a tiny lip. Maddy Makes Games describes correcting upward when the corner is close, and a separate treatment for crossing a semi-solid surface. Here a solid lip blocks if it exceeds the allowance. The one-way shelf ignores side contact and only promotes a close crossing onto its top.',
    experiment:'Set the lip just above the allowance. Compare a solid face with a one-way shelf. Reduce the lip and inspect the height of the foot before and after contact.',
    fields:[['Lip height',.02,.7,.15,.01,' m'],['Lift allowance',.02,.5,.2,.01,' m'],['Dash length',2.4,6,4,.1,' m']],
    inactive:v=>v[0]?{}:{2:'No lift is attempted on a strict solid.'},
    rows:[
      ['dash-block','Blocked dash','A strict side collision stops the dash when the lower edge clips a raised floor.','A small mismatch can cancel the whole traversal, even when there is plenty of headroom.','Look at the first contact of the lower front corner.','Sweep the full dash hull to its first blocking surface. Preserve the travel cap and do not pass through solid faces.','Run the same dash into a low curb and a tall wall. Check for exact contact and no penetration.'],
      ['dash-corner','Dash corner correction','Lifting the foot just enough to clear a small corner preserves horizontal dash travel.','A correction can slip through ceilings if it checks only the foot. This open-air example assumes unobstructed headroom.','Compare the height change at the corner with the retained horizontal distance.','Try a bounded upward clearance check during a dash into a small lip. Preserve the remaining dash only when the raised body fits.','Test a lip below, at and above the allowance, then repeat under a low ceiling. Verify blocked fallback where required.'],
      ['dash-platform-pop','Dash onto a one-way shelf','A one-way surface permits side entry. A small lift can finish a near-top crossing on the shelf without treating it as a side wall.','Allowing a large lift would turn travel below a shelf into an unwanted landing. Keep drop-through intent separate.','Increase lip height above the allowance. The dash continues through instead of stopping.','Recognize a shallow dash crossing of a one-way shelf. Offer a limited lift onto its top and keep deeper crossings nonblocking.','Compare a shallow overlap, a deep crossing and an intentional downward passage. Only the first should land on top.']
    ]
  },(m,lift,limit,len)=>path({duration:1.45,focus:.95,bounds:[-.7,6.9,-.35,2.7],label:'Distance',unit:'m',range:[0,6.3],
    platforms:[[2,lift,7,m===2?.1:lift,m===2?'one':'solid']]},(t,d,i,mark)=>{
    const aim=len*clamp((t-.3)/.65),hit=aim>=1.7,ok=hit&&m&&lift<=limit+1e-8;
    const x=hit&&!ok&&m!==2?1.7:aim;
    if(i===36)mark('Dash',t);
    if(hit)mark('Contact',t);
    return {x,y:ok?lift:0,body:1.2,width:.6,vx:t>.3&&t<.95&&x===aim?len/.65:0,out:x,raw:aim,state:!hit?'Approach':ok?'Lifted':m===2?'Through shelf':'Blocked'};
  }));

  lab({
    group:'Wall grip',selector:'Wall response',
    question:'How can I give players a little time to line up a wall jump?',
    heading:'Slow the descent or delay the departure',refs:'sticky climb forgive',
    evidence:'Rader-Scheitz describes briefly pausing motion when a player presses away from a wall. Climbing controllers can also suppress gravity while attached. This drill compares a slow wall slide, a temporary stick on departure and a grip that lasts for the whole held interval. The dashed marker indicates the same away command in all three trials.',
    experiment:'Press away earlier. Compare when the courier actually separates from the wall and how much height remains. The timed stick lasts 175 ms.',
    fields:[['Press away',300,1350,825,25,' ms'],['Start height',2.5,4.5,3.8,.1,' m']],
    rows:[
      ['wall-slide-cap','Wall slide speed','A maximum descent speed buys time to plan the next move while the character remains in contact.','The cap should stop affecting a character after departure. A low cap can also make deliberate descent slow.','Watch the constant low speed until the courier moves away.','Cap downward velocity while a valid wall slide is active. Preserve ordinary gravity on departure.','Record speed before, during and after contact. Confirm the cap ends on separation and cannot persist through a jump.'],
      ['wall-stick','Brief wall stick','A short pause after requesting departure leaves time to combine the direction change with a jump.','Holding the character too long can make an intentional exit feel ignored. Let explicit jump or cancel actions win.','Pause at Away and compare it with Leave. The vertical speed drops to zero during the delay.','Apply a short departure grace interval on eligible wall contact. Preserve an immediate explicit jump and clear the delay on cancellation.','Test a quick reversal, sustained departure and jump inside the interval. Confirm the character cannot be trapped by repeated resets.'],
      ['wall-grab','Held wall grip','Suppressing downward movement while grip is active lets the player choose when to leave without losing height first.','An unlimited grip changes route difficulty. A stamina budget and accessible hold alternatives may be appropriate.','The courier stays at the original height up to the command.','Offer a wall grip that suppresses descent until release. Preserve clear contact requirements and accessible hold or toggle controls.','Check no downward drift while attached, immediate release and return of gravity once the wall disappears.']
    ]
  },(m,ms,h)=>{
    const a=ms*.001,b=a+(m===1?.175:0),vy=m===2?0:-1.55;
    const r=path({duration:2.4,focus:a+.1,bounds:[-6,1,-.4,5.9],label:'Vertical',range:[-13,1],platforms:[[.3,6,1.6,6]]},(t,d,i,mark)=>{
      if(i===at(a))mark('Away',t);
      if(i===at(b))mark('Leave',t);
      const u=Math.max(0,t-b),fallSpeed=m===1?0:vy;
      const y=Math.max(0,h+vy*Math.min(a,t)+fallSpeed*u-9*u*u);
      const out=!y?0:t<a?vy:t<b?0:fallSpeed-18*u;
      return {x:-u*2.35,y,vy:out,vx:u?-2.35:0,out,body:1.2,width:.6,state:!y?'Floor':t<a?m===2?'Grip':'Sliding':t<b?'Pause':'Released'};
    });
    r.summary='Departure height '+round(h+vy*a)+' m';
    return r;
  });

  lab({
    group:'Wall-jump eligibility',selector:'Contact allowance',
    question:'Why do some wall jumps work after the character has already left the wall?',
    heading:'Nearby is different from recently touching',refs:'forgive sticky controller',
    evidence:'Maddy Makes Games documents small spatial windows for wall jumps. The temporal alternative here instead remembers the last contact for 100 ms. A character moving away quickly can still pass a time test after leaving a narrow spatial window. Differently shaped walls need additional checks for obstructed paths and whether the same surface still exists.',
    experiment:'Try a press 75 ms after separation at 1 m/s and at 4 m/s. Compare the maximum distance of 0.18 m with the timer and strict contact.',
    fields:[['Press delay',0,225,75,25,' ms'],['Departure speed',.5,5,1.5,.25,' m/s']],
    rows:[
      ['contact-wall-jump','Contact-only wall jump','Requiring current contact makes the visible wall the exact launch boundary.','A small separation while changing direction can reject a press that looks well timed.','Set Press delay to zero and then one step later.','Require valid wall contact on the jump tick. Keep the intended horizontal kick and show the contact flag in diagnostics.','Test a press on the last contact tick and the next tick. Confirm only the touching state grants launch.'],
      ['wall-distance-window','Wall proximity window','An allowed gap lets a nearby character jump from a wall without exact contact. The opportunity shortens as departure speed rises.','A wide search can grant jumps from an unrelated wall or through a thin divider. Confirm the path to the same surface.','Move faster until the visible gap exceeds 0.18 m.','Allow a short unobstructed probe toward an eligible wall on jump. Preserve the kick and keep the allowed gap independent of frame rate.','Test just inside and outside the spatial limit at two departure speeds. Compare rejection behind an obstruction.'],
      ['wall-time-window','Recent wall contact','Remembering the last valid wall for a limited time makes the opportunity last equally long at different departure speeds.','At high speed the character can already be far from the wall. Consider a separate maximum distance for visual consistency.','Change departure speed while keeping the delay inside 100 ms.','Store a timestamp and surface identity for the last usable wall. Consume the opportunity once and invalidate it after the grace interval.','Test two speeds at identical delays, including the final accepted tick. Verify no extra jump after consumption.']
    ]
  },(m,delay,s)=>{
    const wait=delay*.001,b=.4+wait;
    const ok=m===0?delay===0:m===1?s*wait<=.18+1e-8:delay<=100;
    const r=path({duration:1.85,focus:b+.19,bounds:[-7.5,1,-.4,5.6],label:'Vertical',range:[-14,8],platforms:[[.3,6,1.4,6]]},(t,d,i,mark)=>{
      const u=Math.max(0,t-.4),v=Math.max(0,t-b),k=ok&&t>=b;
      if(i===48)mark('Last contact',t);
      if(i===at(b))mark('Jump input',t);
      const y=Math.max(0,k?2.45-9*wait**2+7*v-9*v*v:2.45-9*u*u);
      const out=y?k?7-18*v:-18*u:0;
      return {x:k?-s*wait-4.1*v:-s*u,y,vx:k?-4.1:u?-s:0,vy:out,out,body:1.2,width:.6,
        state:t<b?'Leaving':k?'Jump accepted':'Jump missed'};
    });
    r.summary='Gap at press '+round(s*wait)+' m';return r;
  });

  lab({
    group:'Ledge traversal',selector:'Destination',
    question:'Should this move catch the ledge, climb on top or carry me past it?',
    heading:'The destination defines the traversal',refs:'vault warp templates',
    evidence:'Epic’s Game Animation Sample demonstrates climbing and vaulting on different obstacles. Motion warping can adapt root motion to a target. Here a scripted foot path instead uses a wall edge, a top point or a far landing. These are endpoint studies with clear headroom and an open landing. A production controller also needs a continuous clearance test.',
    experiment:'Increase obstacle depth while watching the end marker. Compare which moves depend on the far edge. Scrub through the approach, the lip and recovery.',
    fields:[['Obstacle height',1.25,2.4,1.8,.05,' m'],['Depth',.7,2.6,1.4,.1,' m'],['Duration',600,1800,1200,25,' ms','From the start of the approach to the final pose.']],
    rows:[
      ['ledge-catch','Ledge catch','A supported hang ends just outside the face with the grip aligned to the lip. The player can decide the next move while attached.','A visible edge is insufficient if there is no room below it. A moving lip needs to keep its local attachment point.','The courier stops outside the near face with its grip at the corner.','Find a reachable lip and clear hanging space, then attach to the face with the hands aligned. Preserve release and jump-away controls.','Check a low ledge, a tall ledge and an obstructed overhang. Confirm the feet stay outside the wall and the grip follows a moving support.'],
      ['mantle','Mantle onto a ledge','Lifting the foot above the lip before shifting inward lets the move finish on top of the obstacle.','An attractive endpoint can still hide a blocked path. The whole body must clear the upper edge and ceiling.','The path rises outside the front face and finishes on the top surface.','Find a standing point on a reachable ledge and clear the full body along the ascent. Preserve the ledge height and end on stable support.','Test several heights, an insufficient top depth and an overhead obstruction. Verify the final foot position and a safe cancellation path.'],
      ['vault','Vault over an obstacle','A vault uses the far edge and a landing beyond it, allowing the player to keep traveling instead of settling on top.','An obstacle too deep for the animation or a blocked landing should force a different move.','Move Depth and observe how the far landing moves with the obstacle.','Choose a legal landing beyond a low obstacle and adapt the traversal path to both edges. Keep the approach direction and clear the full hull.','Compare shallow and deep barriers, a blocked exit and a drop beyond the obstacle. Check clearance throughout and return to controllable travel.']
    ]
  },(m,h,w,ms)=>{
    const a=2.5,end=a+w,goal=[a-.31,a+.35,end+.8][m],time=ms*.001;
    const r=path({duration:2.5,focus:.25+time,bounds:[-.65,6.6,-.35,4.35],platforms:[[a,h,end,h]],label:'Height',unit:'m',range:[0,3],
      destination:[goal,m===0?h-1.08:m===1?h:0]},(t,d,i,mark)=>{
      const u=clamp((t-.25)/time),near=a-.31;
      let x=mix(0,near,u/.38),y=mix(0,h-1.08,(u-.13)/.25);
      if(u>=.38)mark('Grip',t);
      if(m&&u>.38){
        y=mix(h-1.08,h+.17,(u-.38)/.19);
        if(u>=.57)mark('Clear',t);
        x=mix(near,goal,(u-.57)/(m===1?.36:.29));
        if(u>.86)y=mix(h+.17,m===1?h:0,(u-.86)/.14);
      }
      if(u===1)mark('Finish',t);
      return {x,y,out:y,body:1.2,width:.6,grip:u>=.38&&(!m||u<.57)?[a,h]:null,
        state:u<.38?'Approach':!m?'Hanging':u<.57?'Pull up':u<1?'Clear lip':m===1?'On top':'Beyond'};
    });
    r.summary='Target x '+round(goal)+' m';return r;
  });

  lab({
    group:'Dash pacing',selector:'Distance curve',
    question:'How do I make a dash feel punchier without increasing its range?',
    heading:'Spend the same distance at different times',refs:'templates mover tween',
    evidence:'Epic’s template includes a dash, and Mover supports temporary movement contributions. Godot describes how easing changes the timing of an interpolation. These three example dash curves are linear, quadratic ease-out and cubic smoothstep. Distance and duration are identical across the curves. The clear test lane has no collision or invulnerability rules.',
    experiment:'Pause halfway through the dash. Compare how much of the target distance is already spent. Jump to Finish and confirm all three reach the same flag.',
    fields:[['Distance',1,7,5,.25,' m'],['Dash duration',150,900,450,25,' ms']],
    rows:[
      ['constant-dash','Constant-speed dash','Moving the same distance every tick makes the dash speed equal to distance divided by duration.','Entry and exit change speed abruptly. Physical interactions may require an explicit transfer policy.','The speed plot makes a flat rectangle between Start and Finish.','Cover a fixed dash distance at constant speed over a chosen duration. Preserve cooldown, collision and input direction.','Measure progress at 25%, 50% and 100% of the duration. Check distance is proportional to elapsed time.'],
      ['dash-ease-out','Front-loaded dash','A strong opening followed by steady braking covers three quarters of the route by the midpoint. The end remains at the same flag.','The high opening speed needs a swept collision check. Fast travel can also make the beginning hard to read.','Pause halfway and compare the courier with the finish marker.','Use normalized distance 1 − (1 − t)² for a dash. Preserve its total length and duration. Sweep the actual segment each tick.','Confirm 75% distance halfway, identical endpoint and no missed thin obstacle at the initial peak speed.'],
      ['smooth-dash','Smooth dash','A smoothstep distance curve starts and finishes at zero speed. It concentrates the burst near the midpoint.','An initially gentle response can feel late where an instant dodge is expected. Separate input feedback from movement onset.','The speed curve forms an arch. Travel is halfway complete at its highest point.','Use smoothstep on normalized dash progress. Preserve distance, duration and the time when the input is acknowledged.','Check zero endpoint speeds, midpoint distance and the peak speed near the middle. Test a short dash at the lowest supported tick rate.']
    ]
  },(m,L,ms)=>{
    const dur=ms/1000;
    const r=path({duration:1.8,focus:.35+dur*.5,bounds:[-.6,7.8,-.25,2.85],poles:[[L,'Finish']]},(t,d,i,mark)=>{
      const u=clamp((t-.35)/dur),p=[u,1-(1-u)**2,smooth(u)][m];
      const v=i>=42&&i<42+at(dur)?L/dur*[1,2*(1-u),6*u*(1-u)][m]:0;
      if(i===42)mark('Start',t);
      if(i===42+Math.round(at(dur)*.5))mark('Halfway',t);
      if(i===42+at(dur))mark('Finish',t);
      return {x:L*p,y:0,out:v,vx:v,state:'Distance used '+Math.round(p*100)+'%'};
    });
    r.summary='Peak '+round(Math.max(...r.points.map(p=>p.out)))+' m/s';return r;
  });

  lab({
    group:'Leaving a dash',selector:'Exit rule',
    question:'Why do I slide past the target after a dash finishes?',
    heading:'A temporary move must hand control back',refs:'mover launch component',
    evidence:'A temporary movement layer has an end time. The velocity handed to the ordinary motor at that boundary is a separate choice. This example starts from a run, replaces it with a 10 m/s dash for 350 ms, then releases all input. The three experiments apply the same constant brake afterward and change only the speed inherited at handoff.',
    experiment:'Pause at Handoff and step once. Compare stopping distance beyond the flag. Increase braking while keeping dash length and time fixed.',
    fields:[['Run-in speed',1,7,4,.25,' m/s'],['Braking',6,24,12,1,' m/s²']],
    inactive:v=>v[0]===0?{2:'No velocity remains to brake after a hard stop.'}:{},
    rows:[
      ['dash-stop','Stop at dash end','Resetting controllable speed at handoff makes the dash endpoint the stopping point when no input remains.','Erasing every velocity can also cancel a platform or recoil contribution. Keep those separate.','The courier stops exactly at the flag.','Clear only the temporary dash velocity on exit and start the ordinary motor from rest. Keep external motion intact.','Release input before the dash ends. Verify no extra controllable travel beyond the endpoint, including on a moving base.'],
      ['dash-restore','Restore pre-dash speed','Restoring the run-in speed makes a dash interrupt ordinary running without gifting its full burst speed afterward.','An old velocity can be wrong after a collision, direction change or movement-mode switch. Validate the saved state.','Change Run-in speed and compare the post-flag tail.','Save ordinary run velocity on dash entry and restore it on an unobstructed exit. Preserve separate braking and invalidate stale state after a hit.','Compare entry and exit speeds for slow and fast approaches. Test an interrupted dash and a change of ground state.'],
      ['dash-momentum','Carry dash momentum','Handing the burst speed directly to the ordinary motor lets braking determine how far the runner glides.','The additional stopping distance can exceed the dash itself. Repeated bursts need a speed budget.','The courier continues beyond the flag while speed falls from the dash value.','Pass dash-end velocity to the ground motor and apply ordinary deceleration. Preserve the intended dash duration.','Measure travel after release and compare with speed squared divided by twice braking acceleration. Verify repeated dashes respect the speed policy.']
    ]
  },(m,run,brake)=>{
    const finish=.8,exit=[0,run,10][m],terminal=run*.45+3.5;
    const r=path({duration:2.75,focus:1.24,bounds:[-1,16,-.6,4.3],poles:[[terminal,'Handoff']],range:[0,10.5]},(t,d,i,mark)=>{
      const u=clamp(t-finish,0,exit/brake);
      if(i===54)mark('Dash',t);
      if(i===96)mark('Handoff',t);
      const x=t<.45?t*run:t<finish?.45*run+(t-.45)*10:terminal+exit*u-.5*brake*u*u;
      const v=t<.45?run:t<finish?10:Math.max(0,exit-brake*u);
      if(i>=96&&v<=1e-8)mark('Stopped',t);
      return {x,y:0,out:v,vx:v,state:t<.45?'Running':t<finish?'Dashing':v>1e-8?'Coasting':'Stopped'};
    });
    r.summary='Extra '+round(exit*exit/(2*brake))+' m';return r;
  });
})();
