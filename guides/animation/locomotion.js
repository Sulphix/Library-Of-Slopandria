// A stride is the time between two contacts of the same foot. The
// opposing boot is half a cycle away. A planted target cancels root travel.
// Each leg then solves onto its ankle, including the sole's moving pivot.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,foot,floor,ankle,clamp,smooth,mix,interval,ease,tau}=g.rig;
  const {sin,cos,round,max,sqrt,PI,floor:fl}=Math;
  const wrap=t=>t-fl(t);
  const reach=(y,x,feet,yaw=.85)=>{
    // Lower the hips just enough to avoid clipping either reach circle.
    for(const [i,s] of feet.entries()){
      const [a,b]=ankle(s),d=a-x-(i*2-1)*(13-10*yaw);
      y=max(y,b-sqrt(max(0,109.8**2-d*d)));
    }
    return y;
  };
  function shoe(px,t,stride,duty,clearance,roll){
    const support=t<duty,w=interval(t,duty,1),p=clamp(t/duty);
    const placement=roll===3?ease(w,.12,.87):smooth(w);
    const x=px+stride*(duty/2-t+placement);
    const y=floor-clearance*sin(PI*w)**1.45;
    let angle;
    if(roll===0)angle=0;
    else if(roll===2)angle=16+9*smooth(p)-9*w;
    else if(roll===3)angle=24+14*smooth(p)-14*w;
    else if(support)angle=-16*(1-ease(p,0,.24))+26*ease(p,.61,1);
    else angle=26-42*ease(w,.25,.89);
    const target=foot(x,y,angle,angle<0?-10:21);
    target.support=support;
    target.time=t;
    return target;
  }
  function footbeats(k,s){
    for(const [i,leg] of s.actor.legs.entries()){
      if(!leg.shoe.support)continue;
      const x=leg.shoe.x;
      k.line([[x-10,floor+3+i*4],[x+21,floor+3+i*4]],i?'#963a2d':'#125766',3.3);
      k.oval(x+leg.shoe.pivot,floor,2.7,2.7,'#fff5b4','#4a263d',1);
    }
  }
  function walkFrame(t,opts){
    const {x=220,stride=96,duty=.6,height=16,roll=1,bob=5,push=0,arm=0,
      style=0,lean=7,shift=0,how=0,upper=0,lag=.06,extension=0}=opts;
    const run=duty<.5;
    const near=wrap(t),far=wrap(t+.5);
    const feet=[far,near].map(q=>shoe(x,q,stride,duty,height,roll));
    const s=cos(tau*2*(near-.09)),swing=cos(tau*near);
    const bounce=run?cos(tau*2*(near-duty/2)):s;
    const y=reach(219+(run?0:push)+bob*bounce,x,feet);
    const headAngle=style===1?20+15*swing:style===2?18+4*cos(2*tau*(t-.2)):style===3?-6:4;
    const body=lean+(style===2?6*cos(2*tau*(t-.12)):0);
    const arms=[-1,1].map(side=>{
      const strength=style===1?9:style===2?21:style===3?32:run?41:26;
      const main=-side*strength*(arm===1?-1:1);
      const handDelay=arm===2?lag:0;
      const a=main*cos(tau*t),b=main*cos(tau*(t-handDelay)),w=main*cos(tau*(t-handDelay*1.6));
      const base=style===1?side*31:style===2?-15:run?-26:-9;
      const elbow=style===1?58:style===2?6:run?60:14;
      return {upper:a+base+upper,lower:b+elbow+extension,wrist:w+elbow+extension};
    });
    const actor=rig({x,y,yaw:.85,twist:.75-swing*.18,tilt:body,neck:body*.34,
      head:{turn:.78,angle:headAngle,eyeX:.72,eyeY:style===1?.85:0,open:style===1?.83:1},
      feet,arms,ribbon:[6+s*9,8+14*sin(tau*2*t),11-10*s]});
    const count=feet.reduce((n,f)=>n+Number(f.support),0);
    const lead=actor.legs[1],tag=near<.06?'Contact':near<.2?'Down':near<.32?'Passing':near<.5?'Up':
      near<.56?'Far contact':near<.7?'Far down':near<.82?'Far passing':'Far up';
    return {actor,shift,count,focus:lead[2],near,feet,phase:tag,ankle:lead[2],
      note:count===2?'Both feet on stage':count===0?'Neither foot on stage':feet[1].support?'Near foot planted':'Far foot planted'};
  }
  const stride='Stride length/72 128 4/ u/Distance from one near-foot contact to the next.';
  const period='Stride time/16 36 4/ frames/Each stride contains two steps. Fewer frames means faster playback.';
  const marks=n=>[[0,'Contact'],[n/8,'Down'],[n/4,'Passing'],[3*n/8,'Up'],[n/2,'Other foot']];
  const ranges=(n,camera)=>({n,marks:marks(n),focus:n/8,track:'Near ankle',over:footbeats,camera});
  g.lesson({
    group:'Foot contact rhythm',selector:'Support pattern',question:'How can I see the difference between a walk and a run in slow motion?',
    controls:[period,stride],defaults:[24,104],view:0,citations:'walk ground duty',
    heading:'Count the feet on the ground',
    evidence:'Duty factor is the share of a stride one foot spends in contact. Here the boots alternate exactly half a cycle apart. Above half there is overlap, below half there is flight. The 60%, 50% and 36% values are examples. A review of grounded running describes running without a flight phase. Contact count alone cannot classify every gait.',
    experiment:'Set Stride time to 24. Step over the first three frames, then over frames 9 to 12. Count the colored contact bars. Check whether each handoff briefly has two feet, one foot or neither.',
    rows:[
      ['double-support','Double support','The next heel arrives before the other toe leaves. Both legs briefly share the stage.','A long overlap can make a nimble stride look cautious.','At Contact, look under both boots for short colored bars.','Give the walking cycle overlapping foot plants. Keep each stride the same length and duration.','Step through each transfer and verify a brief two-foot interval.'],
      ['instant-exchange','Instant support exchange','When each plant lasts exactly half a stride, one boot releases on the frame the other lands.','Small timing errors can turn a clean swap into a hidden float or overlap.','The chart stays at one contact across the entire stride.','Set the two support windows to meet exactly. Preserve the cadence.','Verify one supporting foot at every sample, including the loop boundary.'],
      ['flight-phase','Running flight phase','Each foot leaves early enough to create a gap before the other lands. The hips rise between supports.','A run can remain grounded. Excess air time can make the stride look like a bound.','Pause shortly before Other foot and count the bars under the soles.','Shorten the foot plants and give the airborne interval a rise in the hips. Preserve step rhythm.','Count the zero-contact frames before each footfall.']
    ],
    clip([mode,n,size]){
      const duty=[.6,.5,.36][mode];
      return {...ranges(n),focus:round(n*.43),name:'Planted feet',unit:'',precision:0,range:[0,2],step:true,
        marks:[[0,'Near foot'],[n*.25,'Mid step'],[n*.43,'Exchange'],[n*.5,'Far foot']],
        sample(f){
          const s=walkFrame(f/n,{stride:size,duty,height:mode===2?29:17,bob:mode===2?10:4,lean:mode===2?16:6});
          return {...s,value:s.count,phase:['In flight','One foot','Two feet'][s.count]};
        }};
    }
  });
  g.lesson({
    group:'Sole pivots',selector:'Contact style',question:'Why do the shoes move like flat boards?',
    controls:[period,stride,'Swing clearance/8 32 2/ u/Extra ground clearance during the free swing.'],
    defaults:[24,104,16],view:0,citations:'skate walk sneak',
    heading:'The ankle can move without the support slipping',
    evidence:'Kovar, Schreiner and Gleicher describe a foot plant with heel or ball-of-foot constraints. The drawn sole here is a rigid segment. Its dot marks the active pivot. The heel rises around the toe during push-off. The whole target moves backward because this camera travels with the performer.',
    experiment:'Watch the first footfall at frame zero. Step through the end of stance. Compare the angle chart and the dot at the toe. Keep the same swing clearance in all three views.',
    rows:[
      ['flat-foot','Flat foot plant','Keeping the sole level lets the whole foot touch at once. The ankle follows the same height as the sole.','A rigid plant can make a flexible character look like a toy.','The angle stays at zero even as the knee bends.','Use a level sole throughout contact for a stiff boot. Keep stride length and beat.','Inspect the whole planted interval for rocking or sliding.'],
      ['heel-to-toe','Heel-to-toe roll','The heel meets the stage first. The sole rolls flat and the heel rises as the toe takes over.','Rotating around the ankle instead of a point on the sole can push the toe through the ground.','Watch the light dot move from heel to toe.','Pivot on the heel at landing and on the toe at release. Preserve contact times.','Trace each active pivot against the floor through contact.'],
      ['forefoot-plant','Forefoot plant','Keeping the heel raised concentrates contact at the front of the foot and changes the ankle path.','Continuous tiptoe contact can suggest stealth or tension when neither is intended.','Check whether the back of the boot ever reaches the stage.','Set the toe as the support throughout the plant. Keep the cadence.','Check that the heel remains clear while the toe bears the contact.']
    ],
    clip([mode,n,size,height]){
      return {...ranges(n),focus:0,name:'Near boot angle',unit:'°',range:[-17,28],
        marks:[[0,'Land'],[n*.25,'Mid stance'],[n*.55,'Push'],[n*.75,'Swing']],
        sample(f){const s=walkFrame(f/n,{stride:size,roll:mode,height});
          return {...s,value:s.feet[1].angle,phase:s.feet[1].support?'Contact':'Swing'};}};
    }
  });
  g.lesson({
    group:'Arm swing',selector:'Arm rhythm',question:'How should the hands move against the walking legs?',
    controls:[period,stride],defaults:[28,100],citations:'walk size overlap',view:0,
    heading:'Use the opposite leg as a clock',
    evidence:'In a conventional walk, one arm swings with the opposite leg. Nathaniel Seymour shows how same-side motion can instead preserve a quirk seen in reference. He also uses staggered upper arm, elbow and wrist timing. The art here keeps the lower-body cycle fixed and changes only the arms.',
    experiment:'Pause at contact and find the forward leg. Follow the nearer wrist to the passing pose. Switch from opposed to trailing and step through the arm reversal.',
    rows:[
      ['contralateral-swing','Opposed arm swing','The near hand swings back as the near leg goes forward. This separates the leading arm and leg across the body.','An exact, stiff opposition can feel like a marching drill.','Check which hand leads the first forward leg.','Swing each arm against its same-side leg. Keep both foot plants.','Check the opposing directions at both contact poses.'],
      ['ipsilateral-swing','Same-side swing','The hand travels with the leg below it. The paired landmarks make a less familiar rhythm.','The arm can disappear against the thigh, especially in side view.','Compare where the near wrist sits relative to the near knee.','Give the gait a same-side arm accent supported by character reference. Preserve leg motion.','Verify the pairing on both steps and check hand clearance.'],
      ['trailing-forearm','Trailing forearm','The shoulder reverses first, then the forearm and wrist. Their offsets soften the turnaround.','Too much delay makes the lower arm look detached from the shoulder.','Step through the shoulder reversal and watch the wrist continue.','Offset the forearm behind the upper arm and let the wrist arrive last. Preserve the step timing.','Compare the frame of peak swing at each joint.']
    ],
    clip([mode,n,size]){
      return {...ranges(n),focus:n/4,name:'Wrist from hip',track:'Wrist',
        sample(f){const s=walkFrame(f/n,{stride:size,arm:mode,lag:.105});
          const focus=s.actor.hands[1][2];
          return {...s,focus,value:focus[0]-s.actor.hip[0]};}};
    }
  });
  g.lesson({
    group:'Walk acting',selector:'Performance',question:'Can I change this walk’s intention without changing speed?',
    controls:[period,stride],defaults:[32,96],view:0,citations:'sneak posture walk',
    heading:'Keep the cadence and change the performance',
    evidence:'Natasha Krinsky builds a sneak from ordinary contact and passing poses, then lowers the body, raises the heels and changes the arms. The other walks here are original acting choices. Read the changing silhouette with the face hidden before assigning it an emotion. A cue is not a diagnosis.',
    experiment:'Set a 32-frame stride. Look at back angle, toe contact and the swing leg on Passing. Try Silhouette. Ask another viewer what action they infer without naming the lesson.',
    rows:[
      ['sneak-walk','Sneak walk','A low posture, raised heels and a foot that waits before swinging suggest a careful placement.','Continuous crouching can look strenuous. Add a reason to move quietly.','Follow the lifted heel and the hand held ahead of the chest.','Build a cautious walk with a delayed swing, low hips and guarded arms. Keep travel fixed.','Check that the toe reaches its mark and the next step stays readable in silhouette.'],
      ['dragging-walk','Dragging walk','A bent trunk sways over low swings. Limited clearance makes the return step appear costly.','An actual floor intersection reads as a clipping error. The boot here still clears.','Compare the free toe with the floor at each passing pose.','Reduce swing clearance and let the upper torso hang behind the effort. Keep the step length.','Inspect each toe for clearance and compare the two down poses.'],
      ['high-step','High-stepping walk','The swing foot rises far above the ground while the trunk stays upright. A clear gap opens under each boot.','A high step can look like avoiding imaginary obstacles if the arms and posture stay casual.','Catch the highest boot and compare it with knee height.','Emphasize swing-leg lift and an upright torso. Preserve the contact spacing.','Verify a strong high passing pose without changing the horizontal pace.']
    ],
    clip([mode,n,size]){
      return {...ranges(n),focus:n*.82,name:'Near foot lift',track:'Near foot',
        sample(f){const s=walkFrame(f/n,{stride:size,style:mode+1,height:[24,5,45][mode],roll:[3,0,1][mode],
          bob:[5,4,8][mode],push:[20,8,2][mode],lean:[24,22,-3][mode]});
          return {...s,value:floor-s.feet[1].y};}};
    }
  });
  g.lesson({
    group:'Root travel and slip',selector:'Movement',question:'Why do the feet skate even though the walking loop looks right?',
    controls:['Animated stride/72 104 4/ u','Stride time/20 36 4/ frames'],defaults:[88,28],
    citations:'root warp skate',view:0,heading:'Match backward foot speed to forward travel',
    evidence:'An in-place walk sends the planted leg backward relative to the body. The ground must move with it or root travel must cancel it. The mismatch example moves the body 25% farther per stride than its planted foot can cancel. The warped example scales the foot path to match. Epic describes stride warping as a way to adapt animated steps to movement speed.',
    experiment:'Compare Matched, Sliding and Warped at the same stride. Follow the near boot against the floor squares. Motion path marks its screen position and the graph measures position relative to the floor.',
    rows:[
      ['treadmill-cycle','In-place walk cycle','The body stays near screen center and the stage marks move beneath it. This isolates the looping pose.','Playing this clip over stationary ground without root travel makes every support slide backward.','Look at the marks moving beside the planted boot.','Author the walk in place and preview it against a moving ground reference. Keep cadence fixed.','Check that the stance foot and the ground move backward together.'],
      ['matched-root','Matched root travel','Translating the body by one stride per cycle cancels the backward path of a planted foot.','A change of movement speed will spoil the cancellation unless timing or stride also changes.','The dotted reference stays beneath the planted foot.','Translate the root by the stride distance each cycle. Preserve the leg motion.','Verify constant ground position throughout each stance.'],
      ['stance-slide','Foot sliding','Moving the root farther than the animated stride drags a planted foot forward.','A moving camera can hide the slide. Measure against a stable surface feature.','Watch the sole drift relative to the small ticks during contact.','Expose a stride mismatch against a reference grid. Keep the base walk and compare expected with actual travel.','Measure foot displacement during stance to identify the direction of slip.'],
      ['stride-warp','Stride warping','The contact path stretches to match the faster root. The foot can stay anchored without speeding up the whole cycle.','A large stretch can force a knee straight. Check leg reach and switch gait when necessary.','Compare the stance plateau with the Sliding trace.','Scale the planted leg path for the requested movement speed while preserving cadence.','Check for planted-foot drift and knee overextension at the new speed.']
    ],
    choices:['In place','Matched','Sliding','Warped'],
    clip([mode,size,n]){
      const drift=mode>1?1.25:1,span=size*(mode===3?1.25:1),travel=size*drift;
      const first=mode===0?215:109;
      return {...ranges(n*2),name:'Boot on floor',track:'Near ankle',focus:n*.42,
        marks:[[0,'Plant'],[n*.5,'Transfer'],[n,'Next stride'],[n*1.5,'Transfer']],
        under(k,s){
          for(let j=-10;j<24;j++){
            const x=first+span*.3+j*21-s.shift;
            k.line([[x,331],[x,337]],'#ffe0a6',2);
          }
        },
        sample(f){
          const t=f/n,shift=mode===0?t*travel:0,x=first+t*travel-shift;
          const s=walkFrame(t,{stride:span,x,shift,roll:0});
          return {...s,value:s.feet[1].x+shift-first,phase:s.feet[1].support?'Near plant':'Near swing',
            note:'Root '+travel+' u  /  stride '+span+' u'};
        }};
    }
  });
  g.lesson({
    group:'Stair cycles',selector:'Pattern',question:'How do I climb a staircase without catching the step edges?',
    controls:['Riser/8 18 2/ u','Tread depth/44 62 2/ u','Step time/12 22 2/ frames'],defaults:[14,54,16],view:0,
    citations:'stairs skate',
    heading:'Translate the floor marks in height as well as distance',
    evidence:'Loris Vodeb builds climbing animation around step-sized translations and deliberate foot plants. This rig moves between numbered treads. The foot lifts before advancing on ascent and stays high until it clears the edge on descent. A step-to pattern moves both feet onto one tread before continuing.',
    experiment:'Set the same tread depth and riser. Step between landings and watch how far the hips travel. Look under the toe as it crosses the step edge. Trace the near ankle for the full route.',
    rows:[
      ['alternating-ascent','Alternating stair climb','Each foot passes the planted leg to land one riser higher. The moving foot gains two risers between its own contacts.','A low straight interpolation can send the toe through the riser.','Follow the near foot from one landing to its next. Count the treads.','Animate alternating foot contacts on a stair blockout. Keep tread spacing fixed.','Check toe clearance on approach and a stable sole during support.'],
      ['step-to','Step-to climb','The second foot joins the first on the same step. The body advances only once for every two contacts.','A copy of an alternating stride will overshoot the shared tread.','Compare hip travel across the first two landings.','Bring the trailing foot onto the occupied step before climbing again. Preserve the riser dimensions.','Verify that both feet share a tread before the next advance.'],
      ['stair-descent','Stair descent','The foot travels forward above the edge before lowering. The supporting knee bends to lower the body toward the next contact.','Moving the foot down too early makes the boot intersect the edge.','Step through a transfer and watch when the descending heel clears the edge.','Animate descent with forward clearance before the lower plant. Keep stair geometry fixed.','Inspect heel clearance and the supporting-leg bend before contact.']
    ],
    clip([mode,r,w,n]){
      const down=mode===2,stepTo=mode===1;
      const index=k=>stepTo?fl(k/2):k;
      const level=j=>(down?253:300)+(down?1:-1)*r*j;
      const run=j=>143+w*j;
      const make=(t,i)=>{
        const offset=1-i,k=fl((t-offset)/2)*2+offset;
        const u=ease(t-k,1.08,2);
        const a=index(k),b=index(k+2);
        const dx=ease(u,.17,.82),dy=down?ease(u,.47,.97):ease(u,.02,.53);
        const shoe=foot(mix(run(a),run(b),dx),mix(level(a),level(b),dy)-24*sin(PI*u));
        shoe.support=u===0||u===1;
        return shoe;
      };
      return {n:n*4+1,focus:n*2.35,name:'Hip height',track:'Near ankle',camera:[.76,252,205,252,225],
        marks:[[0,'First'],[n,'Second'],[2*n,'Third'],[3*n,'Fourth'],[4*n,'Finish']],
        under(k,s){
          for(let j=-3;j<9;j++){
            const x=run(j)-w/2,y=level(j);
            k.box(x,y,w+.2,396-y,j%2?'#7d4a3e':'#8c5440');
            k.box(x,y,w+1,5,'#e0ad74');
            for(const h of [6,w-6])k.oval(x+h,y+11,1.6,1.6,'#492d35');
          }
        },
        sample(f){
          const t=f/n,indexT=stepTo?(t-.5)/2:t-.5;
          const x=run(indexT),feet=[make(t,0),make(t,1)];
          const y=reach(level(indexT)-106+4*sin(tau*t),x,feet);
          const actor=rig({x,y,feet,tilt:down?3:14,yaw:.85,neck:7,head:{angle:down?22:5,eyeY:.8,eyeX:.8},
            arms:[-1,1].map(a=>({upper:-8-a*24*cos(PI*t),lower:19-a*22*cos(PI*(t-.15))}))});
          return {actor,value:floor-y,focus:actor.legs[1][2],phase:feet.every(s=>s.support)?'Two supports':'Transferring',
            note:'Riser '+r+' u  /  tread '+w+' u'};
        }};
    }
  });
  g.walkFrame=walkFrame;
})();
