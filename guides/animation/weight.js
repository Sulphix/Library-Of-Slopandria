// Local puppet motion around a translated root. The hip path is a proxy for
// the body trajectory. It is not a full-body mass model or a force solver.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,foot,floor,clamp,smooth,interval,ease}=g.rig;
  const {sin,abs,PI}=Math;
  const jumpDistance='Travel/64 184 4/ u/Horizontal distance covered between launch and contact.';
  const jumpHeight='Apex height/24 66 2/ u/Change height without changing time. This also changes the implied acceleration.';
  function jump({start=2,path=0,shape=0,land=1,travel=128,height=46}){
    const depart=24,touch=44,peak=34;
    // The top of a constant-acceleration flight is halfway in time when
    // release and landing share a height. The other curves break that rule
    // deliberately so their spacing can be compared on the same shot.
    const altitude=t=>{
      const v=1-abs(2*t-1);
      return [4*t*(1-t),v,smooth(v),clamp(v/.7)*(2-clamp(v/.7))][path];
    };
    return {n:73,camera:[.81,249,193,248,219],name:'Hip rise',track:'Hips',
      marks:[[16,'Prepare'],[depart,'Launch'],[peak,'Apex'],[touch,'Land'],[50,'Settle']],
      focus:peak,
      sample(f){
        const p=interval(f,depart,touch),air=sin(PI*p),glide=air*air;
        const prep=ease(f,4,16)-ease(f,16,depart);
        const load=start?prep:0,back=start===2?prep:0;
        const wind=ease(f,17,25)-ease(f,34,47);
        const release=ease(f,17,24)-ease(f,24,30);
        const fall=ease(f,38,touch)-ease(f,touch,49);
        const depth=[2,28,21,24][land];
        const rise=land===2?4:6;
        const sink=ease(f,touch,touch+rise)-ease(f,touch+rise,land===2?55:65);
        const bob=land===2?ease(f,49,56)-ease(f,56,64):0;
        const hover=land===3?ease(f,38,43)-ease(f,44,50):0;
        const torso=height*altitude(p);
        const x=246-travel/2+travel*p;
        const y=216+32*load+depth*sink-5.7*bob-torso;
        const tilt=6+load*22+sink*18-wind*7;
        const feet=[-1,1].map((side,i)=>{
          const tuck=shape===1?glide:0;
          const split=shape===2?glide:0;
          const offset=shape===3?sin(PI*clamp((p-(i?0:.18))/.82))**2:0;
          const stretch=shape===0?glide:0;
          const lead=side>0?1:0;
          const toe=release*20+(1-lead)*hover*24+air*8;
          return foot(x+side*(14+split*44)+tuck*2+offset*7,
            floor-torso-4*stretch-37*tuck-23*split-34*offset-(1-lead)*hover*22,
            toe+(1-lead)*(tuck*22+split*10+offset*24)-lead*split*18,21);
        });
        const actor=rig({x,y,tilt,neck:tilt*.56,feet,
          head:{angle:tilt*.27-8*air,eyeY:fall*.8-wind*.65,open:1-sink*.45,mouth:2*wind},
          arms:[-1,1].map(s=>({upper:8+17*s-67*back+(start===2?116:54)*wind+31*sink,
            lower:26+10*s-66*back+(start===2?114:56)*wind+33*sink,wrist:39-80*back+90*wind})),
          ribbon:[13-26*load+23*wind-48*fall,19-22*load+36*wind-50*fall,11-14*load+40*wind-40*fall]});
        const phase=f<5?'Ready':f<depart?(f<17?'Prepare':'Push off'):f<peak?'Ascending':f===peak?'Apex':
          f<touch?'Descending':f===touch?'Contact':f<=touch+rise?'Compression':f>=65?'At rest':'Recover';
        return {actor,focus:actor.hip,value:216-y,phase,note:'Flight 20 frames  /  travel '+travel+' u',
          contact:f<=depart||f>=touch};
      }};
  }
  g.lesson({
    group:'Preparing a jump',selector:'Takeoff',question:'Why does this jump look as if the character was lifted by a wire?',
    controls:[jumpDistance,jumpHeight],defaults:[128,46],citations:'jump anticipate principles',view:0,
    heading:'The effort is visible before departure',
    evidence:'The animation exercise at Animation Mentor separates compression, launch and flight. A counter-movement sends the hips down before they rise. The arm swing can carry the eye into that change. To isolate how the preparation reads, all three trials deliberately share one flight, regardless of the effort shown.',
    experiment:'Pin the unprepared launch. Pause on Prepare and inspect the hips and hands. Step to Launch, then Apex. Confirm that the upward preparation changed while the hip apex stayed put.',
    rows:[
      ['unprepared-jump','Unprepared launch','Removing the wind-up makes departure immediate. The hips start their ascent from a quiet standing pose.','Without a visible source of force the launch may look weightless.','At Prepare, the performer is still upright.','Cut the preparatory crouch for a sudden upward release. Preserve the release frame and flight.','Verify the stillness before launch and compare whether the cut reads as an external force.'],
      ['countermovement-jump','Countermovement jump','A short dip compresses the legs. Straightening them gives the eye a cause for the rise.','Too long at the bottom can turn a quick jump into a squat followed by a separate action.','Trace the dip before the hip track leaves the floor line.','Add a crouch and extension before takeoff. Keep the launch beat and airborne keys fixed.','Check for planted feet during the dip and one continuous rise through launch.'],
      ['arm-drive','Arm drive','Sweeping the arms back during the crouch gives them room to swing up through the departure.','Hands that arrive too soon stop leading the rise. The demo keeps the flight independent of the swing.','Compare where both wrists sit on Prepare and Launch.','Coordinate a backward arm sweep with the crouch and drive the arms up into flight. Keep the trajectory.','Check the wrist direction at departure and the silhouette at the apex.']
    ],
    clip([mode,travel,height]){return {...jump({start:mode,travel,height}),focus:16}}
  });
  g.lesson({
    group:'Airborne timing',selector:'Height curve',question:'What makes a jump float too long at the top?',
    controls:[jumpHeight,jumpDistance],defaults:[54,156],citations:'gravity jump',
    heading:'Distinguish a natural slowdown from an inserted hold',
    evidence:'Ignoring drag, a freely moving center of mass has constant vertical acceleration. With equal takeoff and landing heights its rise is 4H t(1−t), where H is the peak and t runs from zero to one. The stage uses the hips as a proxy. The triangle, eased halves and held apex are deliberate departures from that model.',
    experiment:'Hold height, travel and flight time fixed. Step from frame 31 to 37 and compare the vertical gaps. Look at horizontal travel while the hips stay high.',
    rows:[
      ['ballistic-jump','Ballistic hip arc','Gravity reduces upward speed every frame, then builds downward speed. Horizontal travel stays even.','Moving the limbs can shift the hips relative to the true center of mass. This is a trajectory guide.','Look at the horizontal gaps near the highest dots.','Give the airborne center a parabolic height track with constant lateral speed. Keep contact times.','Check equal horizontal steps and constant second differences in vertical position.'],
      ['triangular-jump','Triangular jump path','A straight rise and straight fall keep vertical steps equal until their direction flips suddenly.','The sharp turn at the top reads as a collision unless a force explains it.','Find the point where the graph changes direction without slowing.','Make the vertical leg of the jump linear on each side for a deliberately abrupt reversal. Preserve its apex.','Check equal height changes except for the sign of the turnaround.'],
      ['double-eased-flight','Eased flight halves','Easing each half independently slows the performer near takeoff and landing as well as at the top.','An unassisted launch needs speed as it leaves the ground. Easing there can look like levitation.','Compare the first three upward gaps to the middle of the climb.','Ease both halves for a buoyant supernatural lift. Keep departure, apex and contact fixed.','Verify near-zero vertical speed at the ends and judge whether the effect matches the cause.'],
      ['apex-hold','Held apex','Keeping height steady over several frames lets the audience read a pose while the body keeps moving sideways.','A visible height plateau breaks a free-flight arc. Reserve it for a stylized beat.','Step around Apex. The dots form a short horizontal ledge.','Insert a short level hold around the apex. Preserve horizontal travel and contact beats.','Count the flat-height frames and check that sideways motion never pauses.']
    ],
    clip([mode,height,travel]){return {...jump({path:mode,travel,height}),focus:31}}
  });
  g.lesson({
    group:'Airborne poses',selector:'Leg action',question:'How do I change a jump silhouette without breaking the flight path?',
    controls:[jumpDistance,jumpHeight],defaults:[136,46],view:0,citations:'jump principles',
    heading:'The silhouette can change around a shared root',
    evidence:'The jump study by Jason Martinsen shows a lead leg rising before the other. The rig here separates the translating hip channel from two independently posed legs. A staggered tuck uses the same lift on each side at different times. This isolates posing from the body trajectory.',
    experiment:'Compare the lead and trailing knees at frames 31, 34 and 37. Switch to Silhouette. Pin one pose and check the hip height in the graph on both views.',
    rows:[
      ['extended-flight','Extended airborne legs','Low feet continue the upward line of the push-off, making the pose feel stretched.','A leg that never clears an obstacle can undermine an otherwise convincing jump.','Follow the narrow gap between the boots.','Extend the legs beneath the rising hips. Preserve clearance, root path and contact.','Check the silhouette for a readable upward line and any foot intersections.'],
      ['tucked-flight','Tucked flight','Pulling the feet toward the hips folds the knees forward and compresses the shape at the peak.','The tighter pose may hide one thigh behind the other.','Pause at Apex and compare the feet with the waist.','Fold both knees on the way up and reopen them for landing. Keep hip travel fixed.','Check the shortest hip-to-ankle distance and the transition back to contact.'],
      ['split-flight','Split stride in flight','Sending one foot ahead and the other back opens negative space around the legs.','At extreme separation the ankle targets can pull a short leg straight.','Inspect the gap between the boots in Silhouette.','Separate the feet along the direction of travel at the jump peak. Preserve hip height and timing.','Inspect both knees for snaps near maximum stride.'],
      ['leg-offset','Staggered leg tuck','The leading knee lifts first. The trailing knee catches up as the leading one starts down.','Too much delay makes the trailing limb look disconnected from the jump.','Step three frames before and after the peak and find which knee is higher.','Offset the two leg tucks around the apex. Keep the pelvis curve and floor contacts.','Check that the lead knee reverses before the trailing knee.']
    ],
    clip([mode,travel,height]){return {...jump({shape:mode,travel,height}),focus:31}}
  });
  g.lesson({
    group:'Landing response',selector:'Absorption',question:'How do I show the force of a landing after the feet touch down?',
    controls:[jumpDistance,jumpHeight],defaults:[128,48],citations:'jump impulse weight',
    heading:'Contact starts a second movement',
    evidence:'For a given change of momentum, a longer stopping time reduces the average net force. Animation can suggest that extra time with a bend after impact. These shots vary the poses after the same approach. They show no force estimate and do not prescribe a landing technique.',
    experiment:'Pause on frame 44. Follow the boots and hips through the next six frames. Compare the first contact, maximum compression and return to rest.',
    rows:[
      ['stiff-landing','Stiff landing','The feet and hips stop almost together. Little movement remains to absorb the visible approach speed.','An abrupt stop can look weightless or mechanical unless the impact is meant to be extreme.','Watch how little the hips travel after Land.','Use a sharp stop with minimal compression for a rigid character. Preserve incoming speed.','Confirm that the landing beat holds and no foot skates away.'],
      ['compression-landing','Landing compression','The feet stop first. A lower hip pose lets the body continue downward before recovering.','Deep compression on every jump can make a short hop feel laborious.','Compare hip position on Land and Settle.','Let the hips sink after touchdown and recover through a longer rise. Keep the first contact fixed.','Verify a downward follow-through against two planted feet.'],
      ['rebound-landing','Recovery overshoot','A rise slightly above neutral followed by a smaller drop adds spring to the return.','A large rebound can read as a second jump.','Find the small rise above the starting hip level after compression.','Add a modest overshoot on recovery. Preserve touchdown and final standing height.','Check that the boots stay fixed while the hips pass and return to neutral.'],
      ['offset-landing','Offset footfalls','One boot meets the stage while the trailing foot is still descending. The second contact breaks the symmetry.','A long gap reads as a running step rather than a two-foot stop.','Watch the trailing boot between Land and Settle.','Stage a leading contact and a later trailing contact. Keep the hip recovery and destination.','Verify that the first foot stays put while the other completes its descent.']
    ],
    view:0,clip([mode,travel,height]){return {...jump({land:mode,travel,height}),focus:46}}
  });
  g.lesson({
    group:'Transferring weight',selector:'Pelvis timing',question:'Why does a lifted foot make the body look as if it should tip over?',
    controls:['Half stance/19 33 2/ u','Foot lift/14 47 3/ u'],defaults:[27,29],view:0,citations:'balance turn weight',
    heading:'Check the support before the foot leaves',
    evidence:'At static balance, the projected center of gravity lies over the base of support. Motion can pass outside that base. Here the dashed guide projects only the hip midpoint onto the stage. The graph shows its sideways distance from the planted ankle. It helps compare poses without claiming to measure balance.',
    experiment:'Pause on the first frame after Lift. Compare the dashed line with the supporting boot. Try a wider stance and look at the time needed to cross the added distance.',
    rows:[
      ['transfer-first','Weight transfer before lift','Moving the pelvis over the support while both feet are down gives the rising leg a visible release.','A long preparation can burden a quick or deliberately off-balance action.','At Lift the dashed line has already reached the planted ankle.','Shift the body toward the support foot before lifting the other. Keep both floor marks.','Check the last two-foot pose and the first one-foot pose against the intended balance.'],
      ['transfer-together','Overlapping weight transfer','The pelvis is still traveling as the second foot leaves. The change reads as a continuous shift.','Too little travel by release may make a slow balance look unstable.','Compare the line at Lift and at the top of the leg raise.','Overlap sideways travel with the foot release. Preserve the final balance pose.','Check that the shift continues through liftoff and settles over the remaining foot.'],
      ['transfer-late','Delayed weight transfer','The leg lifts first. A late move of the pelvis can suggest an unexpected loss of balance.','Holding that offset without momentum or support can look physically impossible.','Watch the gap between the dashed line and the planted foot just after Lift.','Delay the body shift for a short wobble. Preserve the support-point location.','Verify a visible recovery after the offset and no sliding of the planted boot.']
    ],
    clip([mode,span,lift]){
      const x=235,support=x-span;
      return {n:65,focus:20,name:'Hip offset',track:'Hips',range:[0,span],
        marks:[[8,'Prepare'],[18,'Lift'],[32,'Balance'],[48,'Lower'],[57,'Return']],
        over(k,s){
          const {c,line,oval}=k,px=s.actor.hip[0];
          c.save();c.setLineDash([4,3]);line([s.actor.hip,[px,floor]],'#fff9cd',2.4);c.restore();
          oval(px,floor,4,4,'#fffaaf','#1c324a',1.2);
          line([[support-10,floor+5],[support+19,floor+5]],'#164a54',3.3);
        },
        sample(f){
          const start=[4,11,18][mode],shift=ease(f,start,start+14)-ease(f,48,62);
          const up=ease(f,18,32)-ease(f,35,48);
          const px=x-shift*span;
          const actor=rig({x:px,y:222,tilt:1,yaw:0,neck:0,
            feet:[foot(support),foot(x+span*(1-.74*up),floor-up*lift,6*up,22)],
            arms:[{upper:-18-36*up,lower:-8-42*up},{upper:24+38*up,lower:15+36*up}],
            head:{turn:0,eyeX:-.3,eyeY:.3,angle:5*up}});
          return {actor,focus:actor.hip,value:px-support,phase:up>0?'One foot':'Two feet',note:'Dashed line · hip projection'};
        }};
    }
  });
  g.lesson({
    group:'Resistance and lifting',selector:'Load response',question:'How do I make the very same box look heavier?',
    controls:['Raise distance/50 86 3/ u','Finish frame/44 60 2/ frames'],defaults:[74,52],view:0,citations:'load weight',
    heading:'Watch the interval between grip and release',
    evidence:'Denis Dvoryankin breaks a lift into approach, grip, effort and recovery. The performer here starts in a crouch with hands already on the crate. A delayed departure, a preparatory pull and slower early travel change the perceived effort. The box size and the two handle points stay fixed.',
    experiment:'Use the same raise distance. Compare the box and shoulders at Grip, Pull and Finish. Step across the first frame in which the box leaves the stand.',
    rows:[
      ['light-pickup','Light pickup','The crate starts upward as the performer rises. There is little hesitation after the grip.','An immediate lift can contradict a performance that is meant to show heavy resistance.','Compare the crate with the stand at frame 14.','Start the prop moving with the first rise. Keep the grip and end position fixed.','Check that the hands stay on the handles and the prop leaves without a wait.'],
      ['resisted-lift','Resisted lift','A preparatory body pull precedes a slower start for the crate. That gap suggests resistance.','A long pause without changing body tension reads as indecision.','Look at the elbows while the crate is still on the stand.','Pull against the stationary load before it rises. Keep prop dimensions and finish time.','Check for visible effort before separation and locked hand contacts throughout.'],
      ['failed-pull','Failed first pull','A short rise falls back to the stand before a second, larger effort. The interruption gives the object apparent weight.','If the hands slide on the way down, the attempt can look like a rig error.','Watch the small first peak and return in the height graph.','Stage a short failed lift before the successful pickup. Preserve the final height and grip.','Verify a return to the stand before the second effort, with no prop penetration.']
    ],
    clip([mode,rise,finish]){
      const marks=[[4,'Grip'],[15,'Pull'],[24,mode===2?'Retry':'Carry'],[finish,'Finish']];
      return {n:finish+14,focus:20,name:'Crate rise',track:'Handle',marks,
        under(k){
          k.box(215,282,110,48,'#6a4046');k.box(209,278,122,10,'#4c3541',3);
          k.box(220,291,6,36,'#c38b5d');k.box(314,291,6,36,'#c38b5d');
        },
        over(k,s,f,mode){
          const x=s.focus[0],y=s.focus[1];
          const {box,line,oval}=k,dark=mode===4;
          box(x-27,y-22,54,44,dark?'#19233a':'#bd6a35',3,'#492d35',2);
          if(!dark){
            for(const h of [-17,14])box(x-24,y+h,48,4,'#edb265',1);
            line([[x-22,y+12],[x+23,y-13]],'#f6bc68',5);
            for(const a of [-20,20])for(const b of [-14,14])oval(x+a,y+b,1.8,1.8,'#492d35');
            line([[x-13,y-8],[x-13,y+8]],'#663a32',6);
            const palm=s.actor.hands[1][2];
            oval(...palm,6.5,6.7,'#ef8758','#b64b34',1);
          }
        },
        sample(f){
          const first=ease(f,6,14)-ease(f,14,22);
          const p=mode===0?ease(f,5,finish):mode===1?ease(f,18,finish)**1.25:
            ease(f,25,finish)+first*.14;
          const value=rise*p,stress=mode===1?(ease(f,4,15)-ease(f,16,29)):mode===2?first:0;
          const cx=252-7*p,cy=256-value;
          const y=261-value*.57-6*stress;
          const lean=28-17*p-4*stress;
          const actor=rig({x:199+7*p,y,tilt:lean,neck:lean*.6,feet:[foot(179),foot(212)],
            arms:[{target:[cx+7,cy],grip:'closed'},{target:[cx-13,cy],grip:'closed'}],
            head:{angle:10+8*stress,eyeX:1,eyeY:1,open:1-.65*stress,browAngle:-18*stress,smile:-stress}});
          return {actor,value,focus:[cx,cy],phase:f>=finish?'Raised':p<.0001?'On the stand':mode===2&&f<22?'First attempt':'Lifting',note:'Fixed handle spacing'};
        }};
    }
  });
})();
