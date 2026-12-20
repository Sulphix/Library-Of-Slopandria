// An arm flourish, a bow and a tossed ball isolate the effects of timing,
// interpolation, extrapolation and graphic marks in a single shot.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,foot,floor,add,clamp,smooth,mix,tween,tau}=g.rig;
  const {floor:fl,round,sin,PI}=Math;
  const sweep=(angle,options={})=>{
    const actor=rig({x:204,tilt:1,yaw:.79,head:{angle:8-angle*.12,eyeX:.8,eyeY:clamp(1.2-angle/68,-1,1)},
      arms:[{upper:-21,lower:19},{upper:angle-16,lower:angle+16,wrist:angle,grip:'point'}],...options});
    return {actor,focus:actor.hands[1][2]};
  };
  const arc='Arm sweep/72 128 4/°/Keep the angular distance fixed when comparing spacing.';
  const duration='Rise duration/12 36 2/ frames/Count the steps from low hand to high hand.';
  g.lesson({
    group:'Timing and spacing',selector:'Spacing',question:'How can two gestures take just as long but land with different force?',
    controls:[duration,arc],defaults:[24,112],citations:'spacing principles timing',
    heading:'Timing places the keys. Spacing places the wrist.',
    evidence:'In hand-drawn terminology, a slow out leaves the first pose gently. A slow in settles into the next. Some software labels ease by the part of the interval. Specify the end you mean. Here each wrist dot is one frame later and the shoulder stays still, so the gaps reveal changes in speed.',
    experiment:'Set the rise to 24 frames. Compare where the wrist is at frames 6 and 18, then confirm that it reaches the same place at frame 24. Switch Inspection to Artwork to judge the result.',
    rows:[
      ['even-spacing','Even spacing','The wrist covers the same angle every frame. Its speed stays steady until it hits a pose.','The sudden stop can look mechanical on a relaxed arm.','Follow the equally spaced dots from the hip to the high hand.','Divide the arm sweep into equal angular increments. Preserve the endpoint poses and duration.','Check equal travel on successive frames away from the turn.'],
      ['slow-out','Slow out of a pose','Small gaps grow larger. The wrist starts gently and gathers speed toward the finish.','There is no braking here. A soft destination needs a second change in spacing.','Watch the dots widen as the arm rises.','Ease out of the first pose into the swing. Keep the final beat and avoid shifting the hand arc.','Verify that the second half covers more distance than the first.'],
      ['slow-in','Slow into a pose','Large gaps shrink near the end. The hand loses speed before it comes to rest.','A small contact may lose its impact if you brake too early.','Watch the cluster of dots beside the high hand.','Let the wrist approach the last pose in progressively smaller steps. Preserve the start, route and length.','Check that the last few gaps shrink toward contact.'],
      ['slow-both','Slow in and slow out','The hand eases out of one pose and slows into the next. Most of the travel falls in the middle.','Using this on every change can make a sharp action feel floaty.','Look for the widest gaps halfway up the arc.','Ease the hand away from rest and brake it before the end pose. Preserve the beat and arc.','Compare the first and last three gaps with the gaps in the middle.']
    ],
    clip([mode,n,span]){
      const P=t=>[t,t*t,t*(2-t),smooth(t)][mode];
      return {n:n+13,focus:round(n*.27),marks:[[0,'Begin'],[n/2,'Halfway'],[n,'Arrive']],
        name:'Wrist travel',track:'Wrist',unit:'%',range:[0,100],
        sample(f){
          const u=clamp(f/n),p=P(u),gap=p-P(clamp((f-1)/n));
          return {...sweep(14+span*p),value:100*p,note:(span*gap).toFixed(1)+'° since previous frame',phase:f>=n?'At rest':f?'Rising':'Start'};
        }};
    }
  });
  g.lesson({
    group:'Drawing exposure',selector:'New drawings',question:'Why does a character look choppy while the video is still 24 fps?',
    controls:['Rise duration/12 36 6/ frames/Each setting fits whole groups of two and three frames.',arc],defaults:[24,124],
    citations:'exposure timing onion',heading:'A frame can reuse the previous drawing',
    evidence:'Exposure is the time a drawing stays visible. At 24 playback frames per second, an uninterrupted passage on twos uses twelve drawings per second. The renderer holds the entire pose, including the eyes. The pale line shows the underlying arm channel. The green trace shows what reaches the screen.',
    experiment:'Set the rise to 24 frames. Jump to frame zero and press Step six times. Count pose changes. Look at frame 0, 1, 2 and 3 first, then compare the middle section.',
    rows:[
      ['on-ones','Animation on ones','Sampling a new pose on every frame keeps the visible steps small during a fast sweep.','More drawings will not fix a kink in the original path.','Count the separate wrist dots through the fast middle.','Expose each drawing for one output frame. Keep the delivery rate, keys and action length fixed.','Step through the sweep and verify a new pose on each moving frame.'],
      ['on-twos','Animation on twos','Holding each drawing for two frames gives the movement a more pronounced rhythm at the same playback rate.','Large gaps can make the hand hard to follow against a moving background.','Step between frames 0 and 1, then advance to 2.','Expose the character on twos without slowing the scene. Keep the background clock unchanged.','Check that the pose changes every second frame and lands on the original key.'],
      ['on-threes','Animation on threes','One drawing spans three output frames. A continuous move becomes a sequence of bold poses.','A brief accent inside a hold can disappear completely.','Compare the number of flat steps across the same rise.','Hold each drawing for three frames. Keep the shot length and preserve critical keys.','Inspect the largest jump for a lost action or an unreadable silhouette.'],
      ['mixed-exposure','Mixed exposure','Holding quiet poses longer frees more changes for the fast middle of the action.','Changing cadence at a conspicuous point can create an unintended hitch.','Watch the drawing number change faster through the middle third.','Use twos at the slow ends and ones through the fast section. Keep the original duration.','Step across both cadence changes and check the final beat.']
    ],
    clip([mode,n,span]){
      function held(f){
        if(f>=n)return n;
        if(mode===3)return f>=n/3&&f<2*n/3?f:fl(f/2)*2;
        return fl(f/(mode+1))*(mode+1);
      }
      return {n:n+7,focus:5,marks:[[0,'Start'],[n/3,'Fast section'],[2*n/3,'Slow down'],[n,'Arrive']],
        name:'Arm channel',track:'Wrist',unit:'°',step:true,chartLabel:'Green · visible pose',ghostStep:2,
        sample(f){
          const h=held(f),q=span*smooth(h/n);
          return {...sweep(14+q),value:q,ref:span*smooth(f/n),
            note:'Drawing from frame '+h+'  /  output '+f,phase:f>=n?'At rest':h===f?'New drawing':'Held drawing'};
        }};
    }
  });
  g.lesson({
    group:'Blocking a shot',selector:'Between poses',question:'Can I check whether a bow reads before polishing every frame?',
    controls:['Lowest pose/12 28 2/ frames/Move the middle key without moving the finish.','Bow angle/18 54 3/°/Change the depth of the central pose.'],
    defaults:[18,42],view:2,citations:'blocking tangent principles',heading:'A pose test and its inbetweens',
    evidence:'Animation Mentor describes stepped blocking as a way to judge the storytelling poses. Autodesk also offers a stepped-next option that shows the arriving pose early. The two smoothness choices here connect exactly the same three body keys. Flat tangents slow the turn at each key.',
    experiment:'Step from one frame before the low key to one frame after it. Compare the transition into the bow, then change the frame of the lowest pose while keeping the recovery end fixed.',
    rows:[
      ['stepped-blocking','Stepped blocking','Holding each key until the next makes the important silhouettes easy to judge in isolation.','A held pose can hide an impossible path between keys.','Find the exact frame the bow first appears.','Block the action as held storytelling poses before adding inbetweens. Preserve the shot length.','Check each silhouette and the time available to read it.'],
      ['stepped-next','Stepped next','Each interval jumps to its destination as soon as the previous key has passed. This previews the incoming shape early.','The pose can appear much earlier than the key where you placed it.','Advance one frame after the first key and after the lowest key.','Preview intervals using the next key immediately after the outgoing key. Preserve key times.','Verify the keyed frame itself and the following frame separately.'],
      ['linear-between-keys','Linear inbetweens','Angles change by equal amounts on each side of the low key. The reversal makes a sharp corner in the graph.','A constant rate in a joint does not guarantee constant speed at the hand.','Look for the corner at maximum bend.','Connect adjacent pose keys with straight segments in the angle channel. Keep all keyed values.','Check the rate on each side of the reversal.'],
      ['flat-tangents','Flat key tangents','A horizontal tangent eases the bend into each key and starts the next movement from rest.','Flattening a passing pose inserts an unwanted pause halfway through a continuous action.','Compare the shoulder spacing either side of the lowest pose.','Set zero angular slope on arrival and departure at the bow keys. Keep the key poses and times.','Check for a smooth reversal with no dip below the deepest pose.']
    ],
    clip([mode,low,depth]){
      const K=(p)=>[p===1?1:0,p===0?0:1,p,smooth(p)][mode];
      return {n:49,focus:round(low*.64),name:'Back angle',unit:'°',track:'Head',step:mode<2,
        marks:[[0,'Stand'],[low,'Bow'],[40,'Recover']],
        sample(f){
          const u=f<=low?K(f/low):1-K(clamp((f-low)/(40-low)));
          const actor=rig({x:218-15*u,y:216+6*u,tilt:depth*u,yaw:.84,neck:depth*u,
            arms:[{upper:-14+u*40,lower:10},{upper:-15,lower:14+u*16}],
            feet:[foot(201),foot(233)],head:{angle:depth*u,open:1-u*.68}});
          return {actor,focus:actor.crown,value:depth*u,phase:f<low?'Descent':f===low?'Low key':f<40?'Return':'Finish',note:'Three keys at 0, '+low+' and 40'};
        }};
    }
  });
  g.lesson({
    group:'Wrist breakdowns',selector:'Hand route',question:'Why does an arm take an awkward shortcut between two good poses?',
    controls:['Travel/46 80 2/ u/Separate the two endpoint heights.','Reach/34 48 2/ u/Move both endpoints away from the body.','Move duration/14 36 2/ frames'],
    defaults:[68,40,24],citations:'principles interpolation blocking',heading:'Design the route separately from the rhythm',
    evidence:'A breakdown is a deliberately chosen pose between storytelling keys. It can change the route to a destination. Here the wrist is an IK target and the elbow bends to reach it. Each route keeps the same vertical interpolation. The graph measures the signed horizontal detour from the straight path.',
    experiment:'Set the duration to 24. Compare the wrist at frames 6, 12 and 18 with the pale chord between the two key positions. Keep the endpoints in place.',
    rows:[
      ['straight-reach','Straight wrist path','A straight track moves the hand along a guide while the elbow changes shape underneath.','Unconstrained limbs can look stiff if every reach takes a straight shortcut.','Watch the wrist rise on the pale guide.','Guide the hand directly between its two positions. Preserve the endpoint poses and duration.','Check that the hand stays on the straight guide while the elbow bends.'],
      ['outside-breakdown','Outside breakdown','Sending the wrist away from the torso mid-reach creates a broader arc and more open silhouette.','A wide arc can run out of reach or clip a nearby object.','Watch the hand move to the right of the dotted chord.','Place an outside wrist breakdown while keeping the same reach endpoints and timing.','Inspect the elbow and silhouette at maximum extension.'],
      ['inside-breakdown','Inside breakdown','Drawing the wrist toward the body during the move makes a tighter route.','The hand can disappear into the jacket silhouette.','Follow the shrinking space between the hand and ribs.','Bring the hand inward on the passing pose. Preserve both keys and the action length.','Scrub the gap between the hand and torso to catch intersections.'],
      ['reversing-arc','Reversing hand arc','Opposite bends on successive breakdowns give the wrist a weaving path through the same endpoints.','An extra bend can read as a wobble if it has no purpose.','Compare the wrist side at one quarter and three quarters.','Place opposing hand breakdowns on either side of the direct path. Keep the endpoint poses.','Check for one deliberate crossing of the guide between keys.']
    ],
    clip([mode,len,reach,n]){
      const a=[216+reach,150+len/2],b=[216+reach,150-len/2];
      return {n:n+8,focus:round(n*.25),name:'Wrist detour',track:'Wrist',range:[-18,18],
        marks:[[0,'Start'],[n/4,'Quarter'],[n/2,'Middle'],[3*n/4,'Late'],[n,'End']],
        under(k){k.line([a,b],'#fff4c2',2);for(const q of [a,b])k.oval(...q,5,5,null,'#fff4c2',1.8)},
        sample(f){
          const t=clamp(f/n),offset=[0,17*sin(PI*t),-17*sin(PI*t),15*sin(tau*t)][mode];
          const target=add(tween(a,b,t),[offset,0]);
          const actor=rig({x:204,tilt:0,yaw:.77,head:{angle:10-23*t,eyeX:1},arms:[{upper:-18,lower:3},{target,wrist:116}]});
          const focus=actor.hands[1][2];
          return {actor,focus,value:focus[0]-a[0],phase:f>=n?'High key':offset>1?'Outward':offset< -1?'Inward':'On guide',note:'Pale line · direct route'};
        }};
    }
  });
  g.lesson({
    group:'Curve handles',selector:'At the two hold keys',question:'Why does a wrist drift even with two identical keys?',
    controls:['Hold length/8 24 2/ frames','Swing angle/62 102 2/°'],defaults:[16,88],citations:'tangent speed',
    heading:'A level pair of keys can hide an arch',
    evidence:'A spline uses the neighboring slopes to shape a curve. Here a centered finite difference gives the two hold keys opposite slopes. The resulting cubic overshoots. Autodesk describes clamped and plateau tangents as ways to avoid unwanted travel around close values. The equations here isolate those behaviors in one angle channel.',
    experiment:'Pause halfway through the hold. Compare the measured angle to the keyed peak. Then step across the first hold key to see whether the curve also slows before arriving.',
    rows:[
      ['spline-overshoot','Spline overshoot','A positive slope into the first peak keeps the arm climbing after it reaches its key. The next key pulls it back.','Unwanted overshoot can lift a planted hand off a surface.','Look for a rounded arch between the two amber marks.','Retain the smooth neighboring slopes across equal arm keys. Preserve both keyed values.','Measure the extra angle midway through the hold and check clearance.'],
      ['broken-tangents','Broken tangents','Separating the entering and leaving slopes lets a moving hand stop abruptly and stay still.','The sudden speed change can look like a mechanical stop.','Find the sharp join where the rising curve becomes horizontal.','Break the tangents at each end of the hold. Keep the incoming motion and flatten the held side.','Verify constant position through the hold and a distinct change in speed at the boundary.'],
      ['plateau-tangents','Plateau tangents','Flattening both sides of the high keys brings the hand to rest before the hold and eases it away afterward.','A plateau removes a deliberate follow-through as readily as an accidental drift.','Watch the approach curve flatten before the hold begins.','Flatten the slopes around equal high keys while preserving their timing.','Check for zero drift and a gradual slowdown on approach.']
    ],
    clip([mode,gap,a]){
      const start=14,end=14+gap,n=end+15,velocity=a/(14+gap);
      const hermite=(t,x,y,A,B)=>mix(x,y,smooth(t))+t*(t-1)*((t-1)*A+t*B);
      return {n,focus:start+gap/2,name:'Raise angle',unit:'°',track:'Wrist',range:[0,a*1.2],
        marks:[[start,'First peak'],[start+gap/2,'Mid hold'],[end,'Second peak']],
        sample(f){
          const q=mode===2?0:velocity;
          const p=f<start?hermite(f/start,0,a,0,q*start):
            f<=end?hermite((f-start)/gap,a,a,mode?0:q*gap,mode?0:-q*gap):
            hermite((f-end)/14,a,0,-q*14,0);
          return {...sweep(18+p),value:p,ref:a,note:'Keyed raise '+a+'°',phase:f<start?'Approach':f>end?'Exit':p>a+.01?'Overshooting':'Holding'};
        }};
    }
  });
  g.lesson({
    group:'After the last key',selector:'Extension',question:'Can a two-key gesture repeat, reverse or continue without new keys?',
    controls:['Key interval/10 22 2/ frames','Turn per phrase/20 34 2/°'],defaults:[14,30],
    citations:'infinity tangent',heading:'Extrapolation uses the end of the curve',
    evidence:'Interpolation samples between keys. Extrapolation decides what happens outside. These are the five post-infinity behaviors in Autodesk’s graph editor. The original turn follows a quadratic curve with a nonzero final slope. Extrapolating the slope and repeating the turn therefore produce different results.',
    experiment:'Compare the first frame after the last key with the key itself. Repeat at the second seam. Watch what happens to both position and direction.',
    rows:[
      ['constant-after','Constant extrapolation','Keeping the final value parks the hand exactly where the last key left it.','The wrist stops instantly if the curve still had speed at that key.','Look for an unchanging angle after the first phrase.','Hold the final joint value beyond the last key. Preserve the authored interval.','Sample several later frames and verify zero drift.'],
      ['continue-slope','Linear extrapolation','Projecting the final slope carries the hand onward at the exit speed.','An unbounded channel can eventually exceed a joint limit.','Follow the straight segment extending from the last authored turn.','Continue the final angular slope beyond the keyed section. Preserve the keys.','Compare consecutive increments on the extension and inspect the new range.'],
      ['repeat-curve','Cycle without offset','Replaying the original values starts each new turn from its old low point.','A difference between first and last keys creates a visible snap at the seam.','Step forward once from the last authored key.','Repeat the keyed curve at its original values and preserve the period.','Measure the seam jump and check whether a reset is intended.'],
      ['cycle-offset','Cycle with offset','Adding the change from the previous phrase lets each turn build on the last one.','The value joins up, but a change in endpoint slopes can still cause a hitch.','Compare the rise during the first and second phrases.','Repeat the angle curve with its net change added on each cycle. Keep the original duration.','Check equal gains per cycle and inspect speed at the seams.'],
      ['oscillate-curve','Oscillating playback','Playing the curve backward after each forward turn returns the hand along the same route.','A nonzero endpoint slope creates an abrupt reversal.','Look for matching values equally far from the turnaround.','Alternate forward and reversed sampling of the same keys. Keep the original interval.','Confirm that symmetric frames match and check the speed change at each turn.']
    ],
    clip([mode,n,a]){
      return {n:n*3+1,focus:n+round(.52*n),name:'Joint travel',unit:'°',track:'Wrist',
        marks:[[0,'First key'],[n,'Last key'],[n+1,'Next frame'],[2*n,'Second seam']],
        sample(f){
          const t=f/n,k=fl(t),u=t-k;
          const turn=p=>p*(.55+.45*p);
          // Repeat the same n samples following the first key. Keep the
          // endpoint on every cycle, with the reset on the frame after it.
          const val=a*(t<=1?turn(t):[1,1+(t-1)*1.45,turn(u||1),k+turn(u),turn(k%2?1-u:u)][mode]);
          return {...sweep(18+val),value:val,note:'Original keys 0 and '+n,phase:f<=n?'Authored':'Extended'};
        }};
    }
  });
})();
