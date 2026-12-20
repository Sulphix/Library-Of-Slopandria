// Rotations on an asymmetric airframe. The gold path marks where the nose
// points, independently of any roll about the fuselage.
const orientationBench=(()=>{
 const {field:f,dial,rad}=engineLab
 const {C,vec,quat,M,shift,tilt,transform,turn,size,apply,offset,point,line,loop,frame}=geometryBench
 const add=geometryBench.chapter(23,'orientation','Rotation & aiming',read)
 const qref=['Three.js · Quaternion methods','https://threejs.org/docs/pages/Quaternion.html']
 const basis=['Godot · Rotation order, gimbal lock and interpolation','https://docs.godotengine.org/en/stable/tutorials/3d/using_transforms.html']
 const angle=f('turn','Target angle',0,175,5,160,'°','Set the total change of orientation.')
 const bank=f('bank','Bank angle',-80,80,5,45,'°','Roll around the drone’s nose axis.')
 const pitch=f('pitch','Elevation',-65,65,5,35,'°','Raise the target above the horizon or lower it below.')
 const heading=f('yaw','Heading',-110,110,5,55,'°','Swing the target around the upright axis.')
 const tiltAxis=f('axis','Axis tilt',-65,65,5,25,'°','Tip the rotation axis away from vertical.')
 add('','Shortest rotation across 180 degrees',basis,{
   question:'Why does my object spin the long way around?',vague:'Smooth the turn.',
   why:'An angle just above −180° is close in orientation to one just below +180°. Interpolating the displayed numbers directly can send the drone nearly a full turn around. A shortest-arc blend takes the nearby route.',
   limit:'Two endpoint orientations cannot specify intentional extra revolutions. Wheels, flips and spinning effects may need a continuous angle or additional keys.',
   prompt:'Blend the orientation across the signed angle boundary by the shortest arc. Preserve both key poses and their timing. Check a crossing from +170° to −170°.',
   note:'Godot describes the failures of independently interpolating Euler angles. This one-axis example isolates wrapping. Spherical interpolation between unit quaternions crosses the signed boundary by the shorter route.',
   experiment:'Pin direct angles and switch to the short route. Scrub through the midpoint. The dotted path records the tip of the nose direction.',
   verify:'For endpoints +170° and −170°, measure the total rotation along the path. Expect 20° for the short version while retaining exactly the two endpoints.',
   fields:[dial('short','Shortest arc',1,'0 blends signed headings directly. 1 uses the short quaternion path.'),f('start','Starting angle',105,175,5,155,'°','Initial positive angle.'),f('end','Ending angle',-175,-105,5,-135,'°','Finish on the negative side of the wrap.')],duration:4,
   pair:[0,1,'Blend signed angles','Take short arc',2],cue:'The coral nose follows the gold dots. At the halfway point the two paths face in opposite directions.'
 })
 add('order','Euler rotation order',['Three.js · Euler angles and axis order','https://threejs.org/docs/pages/Euler.html'],{
   why:'Turning around one local axis moves the next local axis with it. Applying the same three angles in a different order can put the wings and nose in different places.',
   limit:'Rotation order names depend on whether axes are fixed or move with the object. Match the engine’s convention when transferring key data.',
   prompt:'Match the source Euler order and local-axis convention. Preserve all three authored angles. Verify three transformed basis vectors against the reference pose.',
   note:'Three.js stores Euler angles together with an order. This example compares intrinsic XYZ and ZYX using an X bank, a Y heading and a fixed 25° Z turn.',
   experiment:'Set the heading and bank to zero. Toggle the order. The results agree with a single active axis. Restore the bank and compare the two wing tips.',
   verify:'Test one-axis turns first, then a compound turn with no zero components. Compare the transformed axes rather than the displayed angles.',
   fields:[dial('reverse','Euler order',1,'0 uses XYZ. 1 uses ZYX.'),bank,heading],pair:[0,1,'Intrinsic XYZ','Intrinsic ZYX'],
   cue:'Compare the coral nose and the wing lamps with the little orientation axes on the right.'
 })
 add('gimbal','Gimbal lock',basis,{
   why:'At a right-angle middle turn, the first and third rotation axes in this Euler order line up. Equal and opposite changes on those two channels can cancel instead of producing two independent motions.',
   limit:'Switching the stored pose to a quaternion cannot recover information already lost while editing an Euler sequence. Choose controls that stay meaningful near the pole.',
   prompt:'Keep orientation controls predictable near the vertical pose. Preserve the desired aim. Sweep across the singular angle and compare independent axis commands.',
   note:'Godot explains the loss of a degree of freedom when two gimbal axes align. For XYZ here, the first and last axes become parallel at +90° about Y. The gold pointer tracks the first control even when the final pose hardly moves.',
   experiment:'Set the middle angle to 90° and watch the gold pointer. Reduce the middle angle to 45°. Compare how much the drone responds to the same paired input.',
   verify:'Vary the first and last channels in equal opposite steps at and away from the singular angle. Measure the orientation difference and confirm continuous controls in the replacement scheme.',
   fields:[f('middle','Middle Y angle',0,100,1,80,'°','At +90° the first and last axes coincide.'),f('range','Opposing input',10,95,5,65,'°','Turn X and Z by equal and opposite amounts.'),f('base','Initial bank',-60,60,5,15,'°','Set an initial X rotation before applying the paired input.')],duration:4,
   pair:[45,90,'Axes separate','Axes aligned',1.8],cue:'The coral and blue arrows on the right follow the two rotation axes. At the lock the short blue arrow overlays the longer coral one.'
 })
 add('axis','Axis-angle rotation',qref,{
   why:'An axis chooses the line that stays fixed. The angle says how far to turn around that line. A point off the axis follows a circle in a plane perpendicular to it.',
   limit:'An axis needs a nonzero direction. At zero rotation many axes describe the same pose, so extracting a stable axis from a nearly stationary object takes care.',
   prompt:'Rotate the model about the specified unit axis through its center. Preserve the pivot and angular sweep. Verify that a marked point on the axis stays fixed.',
   note:'Three.js expects a normalized direction in setFromAxisAngle. The bench builds that unit vector from a tilt and an azimuth, then applies the turn to each marked sample.',
   experiment:'Pin a vertical axis at zero tilt. Tilt it by 45° and drag the camera underneath the dotted path. The path plane follows the shaft.',
   verify:'Rotate two points on the axis and one outside it. Check that the axial points remain fixed and the third keeps a constant perpendicular distance.',
   fields:[tiltAxis,heading,angle],duration:4,pair:[0,55,'Upright shaft','Tilted shaft',2],
   cue:'The mint shaft remains fixed. Check the nose path against it. Heading controls the plane in which the axis tilts.'
 })
 add('slerp','Spherical linear interpolation',['Arseny Kapoulkine · Approximating SLERP','https://zeux.io/2015/07/23/approximating-slerp/'],{
   why:'With a linear time parameter, spherical interpolation travels equal angles in equal time. A normalized straight blend of the same quaternion components starts slower and speeds up near the middle.',
   limit:'For short turns the difference is small. A deliberately eased time curve also changes speed, even when the rotation uses spherical interpolation.',
   prompt:'Interpolate these poses at a constant angular speed over the specified duration. Keep the end orientation unchanged. Compare angular steps at equal time intervals.',
   note:'Kapoulkine discusses the timing error of normalized linear interpolation. Both methods here use unit quaternions on the same hemisphere. The gold dots show the nose at equal time intervals, with no easing of the slider.',
   experiment:'Keep a 160° turn. Compare the angle readout at one second and three seconds. Inspect the spacing of the dots near both ends.',
   verify:'Record orientation differences at equal time steps over the motion. Compare the measured angles with the total angle divided by the number of intervals.',
   fields:[dial('sphere','Spherical blend',1,'0 uses normalized linear interpolation. 1 uses spherical interpolation.'),angle,tiltAxis],duration:4,
   pair:[0,1,'Normalized linear','Spherical',1],cue:'Use the one-second mark. Both methods agree at the ends and the midpoint, so halfway alone hides the speed difference.'
 })
 add('hemisphere','Quaternion hemisphere correction',['Gábor Szauer · Quaternion interpolation','https://gabormakesgames.com/blog_quats_interpolate.html'],{
   why:'A quaternion and its negative describe the same orientation. Blending their components without matching signs can take a long route between nearby poses or approach a zero-length intermediate value.',
   limit:'Sign correction makes a useful shortest-path choice. It cannot infer intended spins from two endpoint orientations.',
   prompt:'Before blending unit quaternions, choose a consistent hemisphere. Keep the endpoint rotations. Verify that negating one input leaves the resulting orientation path unchanged.',
   note:'Szauer compares normalized linear and spherical interpolation. The target here is deliberately stored with the opposite sign. When the dot product is negative the corrected version negates the entire target quaternion before mixing.',
   experiment:'Set a small target angle and pin the uncorrected path. Enable sign correction, then scrub through two seconds. Compare the sample spacing and heading.',
   verify:'Run the blend once with q and once with −q for the second endpoint. Corresponding output orientations should match up to sign and remain normalized.',
   fields:[dial('correct','Match signs',1,'0 blends the signed components directly. 1 matches hemispheres first.'),f('turn','Physical turn',10,110,5,45,'°','The stored target uses the opposite sign in both takes.'),tiltAxis],duration:4,
   pair:[0,1,'Opposite signs','Matched hemisphere',2],cue:'Small turns can produce a large spin with mismatched signs. The gold dots show the path at equal time intervals.'
 })
 add('speed','Angular step limit',qref,{
   why:'A maximum angle per second gives a predictable turn rate. Limiting the final step to the remaining angle lands on the target without overshooting it.',
   limit:'A rate limit changes arrival time with target distance. A fixed-duration camera move may need a different schedule.',
   prompt:'Limit angular travel by elapsed time and a maximum speed. Keep the target pose. Test short and long turns at several frame rates and check for overshoot.',
   note:'Three.js rotateTowards accepts an angular step and stops at the target. For a fixed axis the equivalent total travel is the lesser of the requested angle and rate multiplied by elapsed seconds.',
   experiment:'Set the target to 150° and rate to 75° per second. Inspect the pose at one, two and three seconds. The target should be held after two.',
   verify:'Measure total angular movement over equal real time at two display rates. Check that a final partial step reaches the goal without crossing it.',
   fields:[f('rate','Maximum turn rate',20,180,5,75,'°/s','Apply this many degrees per second until arrival.'),angle,tiltAxis],duration:4,
   pair:[40,140,'40° per second','140° per second',1.15],cue:'The mint marker is the final nose direction. Scrub to the arrival time and check that the remaining angle reaches zero.'
 })
 add('local','Local and world rotation axes',['Three.js · Rotating in local and world space','https://threejs.org/docs/pages/Object3D.html'],{
   why:'An already banked object has its own tilted up axis. Turning about that local axis sends the nose through a different plane from a turn about the fixed world vertical.',
   limit:'An additional rotated parent changes which multiplication represents world space. This example starts without a rotated parent.',
   prompt:'Choose the intended yaw axis explicitly. Preserve the starting bank. Inspect the nose path with the object level and after a large roll.',
   note:'Three.js distinguishes rotateOnAxis and rotateOnWorldAxis. The local turn multiplies the current orientation on the right. The world turn multiplies it on the left in this convention.',
   experiment:'Toggle the turn space with bank set to zero. Then add 60° of bank and compare the vertical movement during the turn.',
   verify:'Test at zero and nonzero bank. The world-up yaw should preserve the nose elevation while a banked local yaw can change it.',
   fields:[dial('local','Turn about local up',1,'0 uses world up. 1 uses the banked up axis.'),bank,angle],duration:4,
   pair:[0,1,'World up','Banked local up',2],cue:'The mint shaft shows the actual turn axis. The dotted path lies perpendicular to that shaft.'
 })
 add('look','Look-at up vector',['Three.js · Look-at orientation and up vector','https://threejs.org/docs/pages/Object3D.html'],{
   why:'A target fixes where the nose points but leaves the wings free to roll. A reference up vector selects the remaining orientation about that sight line.',
   limit:'When the reference up vector and sight line become parallel, their cross product vanishes. Keep a previous valid side axis or choose a stable fallback near that pole.',
   prompt:'Aim the object at a world target with an explicit reference up. Preserve its position. Test a high target and check that roll stays continuous across the intended path.',
   note:'Three.js uses the up vector to orient a look-at frame. Here the local X axis is forward. The side direction comes from forward crossed with reference up, and the final up vector is perpendicular to both.',
   experiment:'Pin the frame with reference tilt at zero. Turn that reference while the target stays still. Inspect the wing lamps and the fixed gold aim line.',
   verify:'Confirm the forward vector remains aligned to the target. Project the reference up into the perpendicular plane and compare it with the resulting frame up.',
   fields:[f('up','Reference tilt',-75,75,5,45,'°','Turn the reference about world X.'),heading,pitch],
   pair:[0,65,'World vertical reference','Tilted reference'],cue:'The long gold sight line stays on the mint ball. The small upright guide on the right shows the input reference.'
 })
 add('from-to','From-to rotation',qref,{
   why:'Two unit directions define a shortest alignment turn. Applying that rotation carries the nose onto the target even when no desired roll was supplied.',
   limit:'Opposite directions admit many equally short half-turns. Near that case a poorly chosen fallback axis can create rolls or abrupt changes.',
   prompt:'Align the model’s actual forward axis to the target direction using a shortest rotation. Keep the pivot fixed. Provide and test an explicit opposite-direction policy.',
   note:'Three.js setFromUnitVectors builds a quaternion from normalized directions. Here the source is local +X. The gold path follows the alignment on a sphere. It has no additional roll target.',
   experiment:'Raise the requested turn toward 175°. Change the plane of approach and watch the wing orientation at the end. Compare with a target near the forward axis.',
   verify:'Rotate the original unit direction and compare its dot product with the destination against one. Test matching, nearly opposite and exactly opposite inputs.',
   fields:[angle,f('plane','Approach plane',-90,90,5,35,'°','Turn the target around the initial X direction.'),f('range','Target distance',1.8,2.4,.1,2.2,'m','Move the marker along the same ray before normalization.')],duration:4,
   pair:[30,145,'Small correction','Large correction',3.3],cue:'The gold pointer follows the nose. The length of the mint target ray changes marker distance without changing the required turn.'
 })
 add('swing','Swing–twist decomposition',['Allen Chou · Swing and twist about a chosen axis','https://allenchou.net/2018/05/game-math-swing-twist-interpolation-sterp/'],{
   why:'A swing moves the nose onto a new direction. A twist changes the bank about that nose. Separating them lets the wings roll while the aim stays steady.',
   limit:'A half-turn that sends the twist axis exactly backward has no unique split. Choose a fallback and a consistent multiplication order for the intended joint.',
   prompt:'Separate swing from twist about the local forward axis. Keep the aim fixed while applying a twist limit. Verify reconstruction and behavior near the opposite-axis case.',
   note:'Chou describes projecting the vector part of a unit quaternion onto the twist axis and normalizing the resulting quaternion. Here local X is that axis. Multiplying the original orientation by the inverse twist yields swing.',
   experiment:'Pin the tilted target with all twist included. Remove the twist and compare the wing lamps. The gold aim marker should not move.',
   verify:'Compose the extracted swing and twist to recover the original orientation. Removing twist must keep the transformed forward direction unchanged.',
   fields:[f('amount','Twist retained',0,100,5,65,'%','Keep a fraction of the extracted local twist.'),bank,heading],
   pair:[100,0,'Full twist','Swing only'],cue:'Use the gold marker on the nose axis. The wings change roll while that marker and the nose stay lined up.'
 })
 const duration=4
 const X=()=>vec(1),Y=()=>vec(0,1),Z=()=>vec(0,0,1)
 function negative(q){return new THREE.Quaternion(-q.x,-q.y,-q.z,-q.w)}
 function nlerp(target,k,correct){
   const b=correct&&target.w<0?negative(target):target
   return new THREE.Quaternion(k*b.x,k*b.y,k*b.z,1-k+k*b.w).normalize()
 }
 function split(target){
   const twist=new THREE.Quaternion(target.x,0,0,target.w)
   if(twist.lengthSq()<1e-10)return {twist:quat(),swing:target.clone()}
   twist.normalize()
   return {twist,swing:target.clone().multiply(twist.clone().invert())}
 }
 function read(key,p,t){
   const d=frame(),u=t/duration,zero=vec()
   let path,pose,axis,origin=zero
   const ref=vec(2.24,-.36,0),radius=2.14
   const tip=(q,len=radius)=>offset(origin,X().applyQuaternion(q),len)
   if(!key){
     const a=tilt(p.start,Y()),b=tilt(p.end,Y())
     path=k=>p.short?a.clone().slerp(b,k):tilt(p.start+k*(p.end-p.start),Y())
     d.sweep=p.short?360-p.start+p.end:p.start-p.end
     d.info=[p.short?'Shortest arc':'Signed angle blend','Total turn    '+d.sweep+'°']
   }else if(key==='order'){
     const order=p.reverse?'ZYX':'XYZ'
     origin=vec(-.78,0,0)
     pose=quat().setFromEuler(new THREE.Euler(p.bank*rad,p.yaw*rad,25*rad,order))
     d.triad(transform(ref,pose),1.3)
     d.info=['Axis order    '+order,'X '+p.bank+'°    Y '+p.yaw+'°    Z 25°']
   }else if(key==='gimbal'){
     origin=vec(-1.07,0,0)
     const delta=p.range*(2*loop(t)-1)
     const q=tilt(p.base+delta,X()),q2=q.clone().multiply(tilt(p.middle,Y()))
     pose=q2.clone().multiply(tilt(-delta,Z()))
     const last=Z().applyQuaternion(q2),other=vec(1.23,-.27,0)
     d.arrow(C.red,other,offset(other,X(),2.13),.082)
     d.arrow(C.blue,other,offset(other,last,1.56),.127)
     d.arrow(C.gold,other,offset(other,Y().applyQuaternion(q),1.42),.061)
     d.ball(C.cream,other,.13)
     d.info=['Y    '+p.middle+'°','Axis angle    '+point(X().angleTo(last)/rad,1)+'°']
   }else if(key==='axis'){
     axis=Y().applyQuaternion(tilt(p.axis)).applyQuaternion(tilt(p.yaw,Y()))
     path=k=>tilt(k*p.turn,axis)
     d.info=['Axis-angle','Turn    '+point(p.turn*u,1)+'°']
   }else if(['slerp','hemisphere','speed'].includes(key)){
     const dir=Y().applyQuaternion(tilt(p.axis,X()))
     const goal=tilt(p.turn,dir)
     if(key==='speed'){
       path=k=>quat().rotateTowards(goal,k*duration*p.rate*rad)
       d.info=[p.rate+'° per second','Remaining    '+point(Math.max(0,p.turn-p.rate*t),1)+'°']
     }else if(key==='hemisphere'){
       path=k=>nlerp(negative(goal),k,p.correct)
       d.info=[p.correct?'Signs matched':'Opposite signs','Target    '+p.turn+'°']
     }else{
       path=k=>p.sphere?quat().slerp(goal,k):nlerp(goal,k,true)
       d.info=[p.sphere?'Spherical':'Normalized linear','Turn    '+point(path(u).angleTo(quat())/rad,1)+'°']
     }
     d.ball(C.mint,tip(goal),.108)
   }else if(key==='local'){
     const initial=tilt(p.bank,X())
     axis=p.local?Y().applyQuaternion(initial):Y()
     path=k=>tilt(k*p.turn,axis).multiply(initial)
     d.info=[p.local?'Local up':'World up','Initial bank    '+p.bank+'°']
   }else if(key==='look'){
     const aim=X().applyQuaternion(tilt(p.pitch)).applyQuaternion(tilt(p.yaw,Y()))
     const up=Y().applyQuaternion(tilt(p.up,X())),side=aim.clone().cross(up)
     if(side.lengthSq()<1e-10)side.set(1,0,0)
     side.normalize()
     const corrected=side.clone().cross(aim).normalize()
     pose=quat().setFromRotationMatrix(M().makeBasis(aim,corrected,side))
     origin=vec(-.76,0,0)
     d.rod(C.gold,origin,offset(origin,aim,2.29),.032);d.ball(C.mint,offset(origin,aim,2.29),.12)
     d.arrow(C.mint,ref,offset(ref,up,1.54));d.ball(C.cream,ref,.13)
     d.target=aim;d.info=['Look-at orientation','Reference tilt    '+p.up+'°']
   }else if(key==='from-to'){
     const target=X().applyQuaternion(tilt(p.turn)).applyQuaternion(tilt(p.plane,X()))
     const goal=quat().setFromUnitVectors(X(),target)
     d.rod(C.mint,zero,target.clone().multiplyScalar(p.range),.044)
     d.ball(C.mint,target.clone().multiplyScalar(p.range),.137)
     path=k=>quat().slerp(goal,Math.min(1,k*1.25));d.target=target
     d.info=['Align two directions','Required    '+p.turn+'°']
   }else{
     const desired=tilt(p.yaw,Y()).multiply(tilt(p.bank,X()))
     const {swing,twist}=split(desired)
     pose=swing.multiply(quat().slerp(twist,p.amount/100))
     d.rod(C.gold,zero,tip(desired));d.ball(C.gold,tip(desired),.125)
     d.target=X().applyQuaternion(desired)
     d.info=['Swing plus twist','Retained    '+point(p.bank*p.amount/100,1)+'°']
   }
   if(path){
     pose=path(u)
     d.track(k=>tip(path(k)),24,C.gold,.042)
     d.rod(C.gold,origin,tip(pose),.024)
     d.ball(C.cream,tip(pose),.083)
   }
   if(axis){
     d.rod(C.mint,offset(origin,axis,-1.94),offset(origin,axis,1.94),.036)
     d.arrow(C.mint,offset(origin,axis,1.83),offset(origin,axis,2.15),.067)
   }
   d.pose=pose
   d.craft(transform(origin,pose),1.36)
   return d
 }
 return {read,nlerp,split}
})()
