// Isolate the consequences of changing one animation control. The standard
// arm is 40 + 39 stage units. FK angles in this 2D rig are measured from down.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,foot,floor,add,sub,along,clamp,mix,tween,interval,ease,rad,distance,chain}=g.rig;
  const {sin,abs,round,exp,PI,atan2}=Math;
  const working=[1.43,234,157,245,194];
  const posture={x:200,y:218,tilt:0,yaw:.75,head:{angle:4,eyeX:1},feet:[foot(181),foot(215)]};
  const shoulder=rig(posture).hands[1][0];
  const limb=(hand,stance={})=>rig({...posture,...stance,arms:[{upper:-24,lower:4},hand]});
  const direction=vector=>atan2(vector[0],vector[1])/rad;
  const angles=([a,b,c])=>[direction(sub(b,a)),direction(sub(c,b))];
  const drawTarget=(k,s)=>{
    const [x,y]=s.target;
    k.oval(x,y,6,6,null,'#fff0c1',1.8);
    k.oval(x,y,7.5,7.5,null,'#8e382b',1.35);
    k.line([[x-12,y],[x+12,y]],'#942e2a',1.35);
    k.line([[x,y-12],[x,y+12]],'#942e2a',1.35);
    if(distance(s.target,s.actor.hands[1][2])>2){
      k.c.save();k.c.setLineDash([2,3]);k.line([s.target,s.actor.hands[1][2]],'#8f2d2b',1.8);k.c.restore();
    }
  };
  const handState=(actor,target,phase,note)=>{
    const focus=actor.hands[1][2];
    return {actor,target,focus,value:distance(focus,target),phase,note};
  };
  g.lesson({
    group:'Directing a reach',selector:'Arm control',question:'Should I animate the arm angles or the hand target?',
    controls:['Target distance/38 70 2/ u','Shoulder travel/6 20 2/ u'],defaults:[56,16],view:3,
    citations:'skeleton hint blend',
    heading:'Work from the shoulder or solve backward from the wrist',
    evidence:'Forward kinematics, or FK, places the hand through joint rotations. Inverse kinematics, or IK, computes the rotations from a target. Both versions begin on the same spot. The shoulder moves left. A third option blends the two rotation solutions halfway. The red cross is the desired wrist location.',
    experiment:'At Start, check that the wrist meets the red target. Jump to Shifted. Change Target distance to 70 and Shoulder travel to 20. Does the 79-unit arm still reach?',
    rows:[
      ['shoulder-fk','Shoulder-led FK','Holding the arm angles lets the hand travel with the moving shoulder. The resulting offset is useful when the pose belongs to the body.','A world-space contact will slip as the torso moves.','Watch the wrist leave the cross as the shoulder moves left.','Keep the upper arm and elbow rotations in the parent pose. Preserve the torso move.','Compare the wrist offset from the shoulder before and after the shift.','forward kinematics hand contact'],
      ['pinned-ik','IK wrist pin','A target fixed in stage space makes the elbow open to absorb the shoulder motion. The hand stays in place while the target remains reachable.','Past maximum reach the solver can only point toward the target.','Read the gap as the elbow opens.','Pin the wrist in world space with a two-bone IK target. Preserve the moving shoulder.','Verify the gap at maximum separation and inspect elbow direction.','inverse kinematics attach hand'],
      ['ik-fk-weight','Weighted IK and FK','Blending the two joint-angle solutions lets the arm follow part of the body move and part of the target correction.','A half blend of angles does not guarantee a wrist halfway between the two positions.','Compare the smaller gap with the pure FK version.','Blend the free and constrained arm rotations with equal influence. Keep the parent motion.','Measure actual wrist drift rather than inferring it from the blend weight.']
    ],
    clip([mode,d,shift]){
      const target=add(shoulder,[d,5]),base=angles(chain(shoulder,target,40,39));
      return {n:57,focus:27,marks:[[0,'Start'],[14,'Moving'],[27,'Shifted'],[52,'Return']],
        name:'Target gap',track:'Wrist',camera:working,over:drawTarget,
        sample(f){
          const x=posture.x-shift*(ease(f,5,24)-ease(f,32,52));
          const corrected=angles(chain(add(shoulder,[x-posture.x,0]),target,40,39));
          const weight=[0,1,.5][mode];
          const actor=limb({upper:mix(base[0],corrected[0],weight),lower:mix(base[1],corrected[1],weight)},{x});
          return handState(actor,target,'IK weight '+100*weight+'%','Shoulder travel '+(posture.x-x).toFixed(1)+' u');
        }};
    }
  });
  g.lesson({
    group:'Elbow direction',selector:'Bend side',question:'How can the hand hit every mark while the elbow flips?',
    controls:['Wrist distance/34 70 2/ u','Wrist rise/10 28 2/°'],defaults:[50,20],view:3,
    citations:'pole hint stretch',
    heading:'The wrist position alone does not choose the elbow',
    evidence:'A rotating-plane solver uses a pole vector or hint to influence bend direction. A planar two-link chain can have two elbow positions for the same wrist. This side-view diagram chooses a sign relative to the shoulder-to-wrist line. At full extension the alternatives coincide. Real 3D pole control includes out-of-plane motion.',
    experiment:'Jump to one frame before the middle and press Step. Watch the elbow and the wrist separately. Compare the direct sign change with the version that goes through full extension.',
    rows:[
      ['pole-hint','Stable elbow hint','Keeping the same bend side picks one branch of the joint solution throughout the reach.','An unsuitable hint can send the elbow through the body even with perfect wrist contact.','Follow the elbow dot on one side of the shoulder-to-wrist line.','Keep a consistent elbow hint through the arm move. Preserve wrist targets.','Verify a continuous elbow path without losing contact.'],
      ['pole-flip','Bend-plane flip','Choosing the opposite branch abruptly moves the elbow across the line even though the wrist barely changes.','A hard sign change can look like a broken arm. Use it here to diagnose a solver fault.','Step from frame 19 to 20 and compare the elbow with the cross.','Reproduce the branch change while holding the intended hand path. Then stabilize the elbow hint.','Check one frame on each side for a large elbow jump with little wrist movement.'],
      ['straight-switch','Switch at extension','At full extension the two possible elbows meet. A change of branch there can keep the elbow path continuous.','The temporary reach changes the wrist path and may violate a contact. A real joint may also forbid the second branch.','Watch the arm straighten before it bends to the other side.','Route the wrist through a reachable straight-arm pose for an intentional bend-side change. Keep the end poses.','Verify a continuous elbow crossing and confirm joint limits permit the change.']
    ],
    clip([mode,d,angle]){
      return {n:41,focus:24,camera:working,name:'Signed elbow gap',track:'Elbow',marks:[[10,'Bend'],[19,'Before'],[20,'Middle'],[30,'After']],
        range:[-40,40],over(k,s){k.line([shoulder,s.target],'#ffe7b4',1.2);drawTarget(k,s)},
        sample(f){
          const sign=mode&&f>=20?-1:1;
          const radius=mode===2?d+(79-d)*sin(PI*f/40)**2:d;
          const target=add(shoulder,along(90+angle*(2*ease(f,0,40)-1),radius));
          const actor=limb({target,bend:sign,wrist:90});
          const focus=actor.hands[1][1],v=sub(target,shoulder),u=sub(focus,shoulder);
          const value=(u[1]*v[0]-u[0]*v[1])/radius;
          return {actor,target,focus,value,phase:abs(value)<.01?'Straight':value>0?'First side':'Other side',note:'Wrist reach '+radius.toFixed(1)+' u'};
        }};
    }
  });
  g.lesson({
    group:'At maximum reach',selector:'Solver limit',question:'Why does the elbow pop straight just before contact?',
    controls:['Requested reach/82 106 2/ u','Time to extend/12 30 2/ frames'],defaults:[94,22],view:3,citations:'stretch soft hint',
    heading:'Keep length, keep contact or soften the last few units',
    evidence:'Toolchefs describes easing the target distance before full extension. Here the soft version starts at 65 units and exponentially approaches the 79-unit limit. Epic exposes a separate stretch cap. This demonstration allows up to 20% lengthening. Those thresholds are examples. Watch joint shape and contact error separately.',
    experiment:'Jump to Extended. Compare the wrist gap with the arm length in the footer. Set the request above 95 to see the stretch cap. Inspect the elbow in the last frames before extension.',
    rows:[
      ['hard-ik-limit','Hard reach limit','Clamping the hand at the sum of the segment lengths preserves the limb. The last bend can disappear very quickly.','The wrist stops following the target beyond reach.','Track the elbow as it approaches the line of the arm.','Clamp the endpoint to the chain length. Keep both bone lengths fixed.','Measure the target error and check for a sudden straightening near full reach.'],
      ['soft-ik','Soft IK','Easing the requested distance before the limit keeps a little bend and reduces the abrupt change in elbow motion.','The hand begins losing exact contact before it reaches the geometric limit.','Compare the final elbow bend with the hard clamp.','Ease the last part of the reach toward full extension. Preserve bone lengths.','Check joint speed near the limit and measure any early loss of contact.'],
      ['stretch-ik','Limited stretch IK','Scaling the segments after they straighten extends the wrist’s usable range. The cap sets a new limit.','Stretch can change costume proportions. Once the cap is reached the hand slips again.','Read both arm length and remaining target gap at the farthest point.','Allow a capped stretch on the two arm bones while preserving their length ratio.','Check the contact before and after the cap and inspect the deformed sleeve.']
    ],
    clip([mode,d,n]){
      return {n:n*2+10,focus:n+3,camera:working,name:'Target gap',track:'Elbow',over:drawTarget,
        marks:[[0,'Bent'],[n-4,'Approach'],[n+3,'Extended'],[2*n+5,'Return']],
        sample(f){
          const amt=interval(f,0,n)-interval(f,n+5,n*2+5),reach=mix(46,d,amt);
          const active=mode===1&&reach>65?79-14*exp(-(reach-65)/14):reach;
          const scale=mode===2?clamp(reach/79,1,1.2):1;
          const target=add(shoulder,[reach,0]);
          const actor=limb({target:add(shoulder,[active,0]),scale,wrist:90});
          const state=handState(actor,target,reach>79?'Past reach':'Approach','Arm length '+(79*scale).toFixed(1)+' u');
          return {...state,focus:actor.hands[1][1]};
        }};
    }
  });
  g.lesson({
    group:'Changing control modes',selector:'Switch method',question:'Why does the hand jump on the frame I switch the arm controls?',
    controls:['Switch frame/12 28 2/ frames','Target gap/8 28 2/ u/Distance between the wrist and an unmatched target at the switch.'],
    defaults:[20,20],view:3,citations:'blend effector skeleton',
    heading:'Evaluate the old pose before activating the new controller',
    evidence:'Maya can move an IK handle onto the current end effector. Here the free arm swings toward a soft bend, then a target becomes active. One cut leaves a mismatch. A matching key starts at the old wrist and travels to the goal. The angle blend instead fades between the two solutions.',
    experiment:'Jump to Before and press Step once. Inspect the change in wrist position and the gap to the fixed destination. Compare what happens over the next eight frames.',
    rows:[
      ['unmatched-switch','Unmatched control switch','Switching on a target in a different location immediately changes the wrist position. The jump exposes an unmatched control.','An apparent pop can also come from a different elbow branch even when the wrist matches.','Step across Switch and look for the empty gap between dots.','Reproduce the direct switch to an unmatched IK control. Preserve the original swing for diagnosis.','Measure the first-frame jump and identify which transform needs matching.'],
      ['match-ik','Match before switching','Copying the old wrist position into the incoming target keeps the wrist continuous at the change. The target then takes it to the destination.','Matching position alone cannot preserve hand orientation or bend direction on a 3D rig.','Look at the first new frame and follow the shorter path to the cross.','Match the incoming control to the evaluated pose before enabling it. Keep the destination and move toward it afterward.','Compare the last free pose and first constrained pose for position and elbow continuity.'],
      ['control-crossfade','IK and FK crossfade','Fading from old to new joint rotations spreads the mismatch across several frames. The wrist follows a curved route.','The wrist may miss a required straight path during the blend.','Compare the curve of the intermediate wrist dots to the matched target path.','Fade the two arm solutions over a short interval. Keep the old pose at the start and the constrained pose at the end.','Inspect the whole hand path and ensure contact begins when the blend completes.']
    ],
    clip([mode,at,gap]){
      const base=limb({upper:34,lower:114,wrist:90});
      const start=base.hands[1][2],target=add(start,[0,-gap]);
      const goal=angles(chain(shoulder,target,40,39));
      return {n:48,focus:at+1,camera:working,name:'Destination gap',track:'Wrist',over:drawTarget,
        marks:[[at-1,'Before'],[at,'Switch'],[at+4,'Halfway'],[at+8,'Lock']],
        sample(f){
          const q=ease(f,at,at+8),swing=ease(f,0,at-1);
          let a;
          if(f<at)a={upper:mix(-8,34,swing),lower:mix(31,114,swing)};
          else if(mode===2)a={upper:mix(34,goal[0],q),lower:mix(114,goal[1],q)};
          else a={target:mode===0?target:tween(start,target,q)};
          const actor=limb({...a,wrist:90});
          return handState(actor,target,f<at?'Free swing':f<at+8?'Switch':'Locked','Switch on frame '+at);
        }};
    }
  });
  g.lesson({
    group:'Moving between rigs',selector:'Transfer',question:'Why does the same animation miss the handle on a shorter character?',
    controls:['Receiving arm/65 115 5/%/Scale both arm segments. The original totals 79 units.','Source reach/46 74 2/ u'],
    defaults:[75,70],view:3,citations:'retarget skeleton',
    heading:'Joint rotation and contact are separate constraints',
    evidence:'Epic’s retargeter distinguishes chain transfer from matching hand and foot positions. A shorter arm copying the same joint rotations preserves the pose angles but misses the world target. This planar model can solve again for the hand and then shift the shoulder through a small body translation if needed.',
    experiment:'Compare the three transfers at Contact. Increase the receiving arm to 100%. The discrepancy should disappear. Shorten it again and inspect both reach and body compensation.',
    rows:[
      ['rotation-retarget','Rotation transfer','The receiving arm copies both source angles. Its altered segment lengths move the wrist away from the original point.','Matching the silhouette does not guarantee a shared contact.','Compare the wrist location and the moving cross.','Transfer the source joint rotations to the new proportions. Preserve the angular motion.','Measure the resulting wrist offset at the original contact frame.'],
      ['goal-retarget','Contact retargeting','Solving the receiving joints toward the original hand position gives up some angle fidelity to recover contact.','Shorter limbs may still fall short at maximum extension.','Look for the elbow straightening early on a short arm.','Retarget the wrist goal in world space while preserving receiving bone lengths.','Measure contact error and inspect each bend for a snap.'],
      ['body-compensation','Body compensation','Shifting the body toward a distant target can bring it within reach of a shorter limb.','A body shift can disturb the feet or change the balance of a shot. The 22-unit cap here leaves a small gap at the shortest setting and longest reach.','Watch the hips move forward as the target reaches its farthest point.','Add limited body compensation when contact exceeds the new reach. Keep the feet on their marks.','Verify the wrist gap, sole positions and balance at maximum displacement.']
    ],
    clip([mode,pct,d]){
      const scale=pct/100;
      return {n:53,focus:26,name:'Retarget gap',track:'Wrist',over:drawTarget,
        marks:[[0,'Begin'],[13,'Reach'],[26,'Contact'],[50,'Release']],
        sample(f){
          const q=ease(f,1,24)-ease(f,31,51);
          const amount=mix(32,d,q),target=add(shoulder,[amount,0]);
          const [upper,lower]=angles(chain(shoulder,target,40,39));
          const shift=mode===2?clamp(amount-scale*79,0,22):0;
          const actor=limb({scale,upper,lower,target:mode?target:null,wrist:90},{x:200+shift,feet:[foot(189),foot(221)]});
          return handState(actor,target,'Arm '+pct+'%','Body shift '+shift.toFixed(1)+' u');
        }};
    }
  });
  g.lesson({
    group:'Parent switching',selector:'On pickup',question:'How can I make a prop follow the hand without popping into place?',
    controls:['Grip offset/9 22/ u/Vertical distance from wrist to lantern center at pickup.','Lift duration/12 32 2/ frames'],
    defaults:[17,20],view:0,citations:'space constraint',
    heading:'Store the difference at the handoff',
    evidence:'Epic describes compensating transform keys during space switching. A parent change without compensation can snap a prop to a new origin. Here the lantern starts at a stage mark. When attached, its position is the hand position plus a stored offset. This example handles translations only. A rotating hand also needs a rotated local offset.',
    experiment:'Jump to Before and step once to Pick up. Compare the lantern center as its reference changes. Then step through the lift to check the gap to the wrist.',
    rows:[
      ['world-space-prop','World-space prop','The lantern keeps its stage coordinates even as the arm rises. This is useful while the prop belongs to the setting.','Leaving the world constraint in charge after a pickup makes the hand pass through the prop.','Compare the lantern with the fixed stand at the top of the lift.','Keep a prop fixed in world space while the hand moves past it. Preserve its resting placement.','Verify no parent motion leaks into the stationary prop.'],
      ['parent-snap','Parent snap','Reusing a zero local offset places the lantern center directly on the control at the switch.','A snap is visible when the new parent origin differs from the intended grip point.','Look for the center jumping up as soon as the hand takes control.','Preview direct attachment to the hand origin. Preserve the two original transforms for diagnosis.','Measure the discontinuity caused by the uncorrected space change.'],
      ['parent-offset','Compensated parent switch','The pickup stores the difference between hand and prop. Adding it back on each later frame preserves the starting position and the grip.','A constant world offset cannot track a rotating grip. Convert the full transform for a rotating parent.','The lantern stays on the stand through pickup, then travels below the palm.','Switch the prop from world to hand space with a compensating local offset. Preserve the pickup pose.','Check both sides of the switch and the grip throughout travel.']
    ],
    clip([mode,gap,len]){
      const start=14,anchor=[259,207];
      return {n:len+29,focus:start+round(len*.66),name:'Lantern rise',track:'Lantern',camera:[1.32,242,168,250,184],
        marks:[[13,'Before'],[start,'Pick up'],[start+len/2,'Raise'],[start+len,'Hold']],
        under(k){k.box(228,225,65,95,'#774340');k.box(223,223,74,7,'#3b3042',3)},
        over(k,s,f,view){
          const [x,y]=s.focus,dark=view===4,ink='#233241';
          k.line([[x-7,y-14],[x-7,y-gap-1],[x+3,y-gap-1],[x+3,y-14]],ink,2.1);
          k.box(x-13,y-13,26,27,dark?ink:'#f7bd4c',5,ink,1.8);
          k.box(x-11,y-16,22,5,ink,1);k.box(x-11,y+12,22,4,ink,1);
          if(!dark){
            k.box(x-7,y-10,14,20,'#fff9b8',4);k.line([[x-7,y-14],[x-7,y+13]],ink,2);
            k.line([[x+7,y-13],[x+7,y+13]],ink,2);
          }
        },
        sample(f){
          const q=ease(f,start,start+len),reach=ease(f,0,start);
          const hand=tween([226,202],[259,207-gap],reach);
          hand[0]-=10*q;hand[1]-=72*q;
          const actor=limb({target:hand,wrist:66,grip:'closed'});
          const wrist=actor.hands[1][2];
          const focus=f<start||mode===0?anchor:add(wrist,[0,mode===2?gap:0]);
          return {actor,focus,value:anchor[1]-focus[1],phase:f<start||mode===0?'World space':'Hand space',
            note:'Wrist to center '+distance(wrist,focus).toFixed(1)+' u'};
        }};
    }
  });
})();
