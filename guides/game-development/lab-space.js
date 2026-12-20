// Coordinates and rigid frames. Each test uses the same asymmetric drone.
const transformBench=(()=>{
 const {field:f,dial,rad}=engineLab
 const {C,vec,quat,M,shift,tilt,transform,turn,size,apply,offset,point,line,loop,frame}=geometryBench
 const add=geometryBench.chapter(22,'space','Coordinate spaces & transforms',read)
 const node=['Three.js · Object and world transforms','https://threejs.org/docs/pages/Object3D.html']
 const matrices=['Three.js · Hierarchical matrices and scale','https://threejs.org/manual/pages/matrix-transformations.html']
 const basis=['Godot · Bases and 3D transforms','https://docs.godotengine.org/en/stable/tutorials/3d/using_transforms.html']
 const order=['Three.js · Matrix multiplication and shear','https://threejs.org/docs/pages/Matrix4.html']
 const angle=f('angle','Frame angle',-85,85,5,50,'°','Rotate the local frame around the vertical axis.')
 const roll=f('roll','Frame angle',-75,75,5,35,'°','Rotate in the plane of the screen before accounting for camera orbit.')
 const distance=f('distance','Travel',1,4.5,.1,3.8,'m','Move this far from the origin during the outward leg.')
 const arm=f('arm','Arm length',.65,2.1,.05,1.8,'m','Distance from the carrier center to the attachment.')
 const stretch=f('sx','X scale',.3,2,.1,1.8,'×','Scale only the horizontal axis.')
 const shiftX=f('x','Frame X',-.9,.9,.1,.7,'m','Offset the local origin along world X.')
 const clock=4
 add('','Local and world space',node,{
   question:'Why does my drone move sideways after I turn it?',vague:'Move it forward.',
   why:'An object’s local axes rotate with it. World axes stay fixed. A motion along local X follows the coral nose, while world X keeps crossing the rail in the same direction.',
   limit:'This first test uses a rigid frame and no scaled parent. Scale, gravity and collision response can all change the final world trajectory.',
   prompt:'Move the craft along its own forward axis. Preserve world speed and current orientation. Check the same input at several headings, including a quarter turn.',
   note:'Three.js distinguishes translation along a local axis from changes to a parent-space position. Here local +X points through the nose. The blue arrow is the drone’s local Z direction.',
   experiment:'Pin world travel and switch to local. Pause near the turnaround at two seconds. Set the frame angle to zero and check that the paths agree.',
   verify:'Rotate the object through 90° without changing its local command. Confirm that world travel turns by the same amount and keeps its length.',
   fields:[dial('local','Follow local X',1,'0 uses world X. 1 uses the drone’s forward axis.'),angle,distance],duration:clock,
   pair:[0,1,'World X','Local X',2],cue:'The coral arrow points along the nose. Compare it with the dotted route from the launch frame.'
 })
 add('parent','Parent transform inheritance',matrices,{
   why:'A child keeps a local offset inside its parent. Turning the parent rotates that offset in world space, carrying both the child and its facing around the pivot.',
   limit:'A freely flying object usually needs an independent world pose at release. Leaving it attached can keep pulling it along with the old parent.',
   prompt:'Attach a drone to a rotating carrier socket. Keep its local orientation and distance fixed. Inspect the socket at rest and through a full parent turn.',
   note:'The world matrix of a child is its parent’s world matrix multiplied by the local transform. This changes both position and orientation even when the child’s local values are constant.',
   experiment:'Pin the independent craft. Turn inheritance on and scrub the carrier from one end of the arc to the other. Check the distance to the center post.',
   verify:'Transform the child back into the parent frame on several ticks. The recovered local offset and orientation should be constant.',
   fields:[dial('inherit','Follow carrier',1,'0 leaves the drone on its original world waypoint. 1 attaches it to the rotating arm.'),arm,f('swing','Sweep each way',15,95,5,65,'°','Set the two extremes of the carrier’s rotation.')],duration:clock,
   pair:[0,1,'Independent pose','Attached pose',2],cue:'Watch the small gold end of the turning arm. The drone should ride that point throughout the sweep.'
 })
 add('inverse','World-to-local conversion',node,{
   why:'A world waypoint already includes its position in the scene. The inverse parent transform expresses it in the parent’s coordinates, preventing the parent offset and turn from being applied twice.',
   limit:'A zero scale makes this conversion singular. A moving parent also requires a fresh world matrix at the intended simulation time.',
   prompt:'Convert the target position into the attachment’s local frame. Preserve its world location as the parent turns. Check the local-to-world round trip.',
   note:'Three.js provides worldToLocal for this conversion. The correct path computes the local target with the inverse matrix, then reconstructs its world point. The readout measures the distance from the original waypoint.',
   experiment:'Pin raw coordinates, then enable conversion. Change Frame X and Frame angle independently. The landing error should stay at zero once converted.',
   verify:'Test translated and rotated parents. The reconstructed world point should agree with the requested target within the project’s position tolerance.',
   fields:[dial('convert','Convert waypoint',1,'0 treats world numbers as local. 1 removes the parent transform first.'),angle,shiftX],
   pair:[0,1,'Reuse world numbers','Apply inverse'],cue:'The dotted gold ring surrounds a fixed waypoint. Compare the drone center with that ring and read the measured miss distance.'
 })
 add('pivot','Rotation about a pivot',basis,{
   why:'Moving the origin of a turn changes the path. Rotating around the drone’s center changes its facing. Rotating around an external post also swings its center through an arc.',
   limit:'Changing a visual pivot may leave a collider or center of mass behind. Decide which points should follow the new transform.',
   prompt:'Rotate the object around a chosen hinge. Preserve its starting world pose and orbit radius. Check that the hinge stays fixed through the whole turn.',
   note:'Subtract the pivot position, rotate the remaining offset, then add the pivot back. The global transform is a translation, a rotation and the inverse translation. The dotted path samples that construction.',
   experiment:'Set the pivot distance to zero. Increase it while holding turn angle fixed and compare the endpoint and the nose orientation.',
   verify:'Measure the distance from the chosen pivot to a marked point throughout the turn. It should remain constant with no translation of the pivot.',
   fields:[f('radius','Pivot distance',0,2.3,.1,1.9,'m','Shift the center of rotation left of the initial drone.'),f('turn','Turn angle',30,145,5,110,'°','Total rotation about the upright axis.'),shiftX],duration:clock,
   pair:[0,1.9,'Spin in place','Swing about post',1.8],cue:'Compare the drone’s route with the gold pivot pin. Its final heading should be independent of the radius.'
 })
 add('order','Transform multiplication order',order,{
   why:'Scaling a translated point also scales its displacement from the origin. Translating an already scaled shape leaves the requested displacement intact.',
   limit:'The order in a written expression depends on vector and matrix conventions. Compare the effect on a known point before copying a formula between engines.',
   prompt:'Scale the model around its own center before placing it in the scene. Keep the requested offset fixed. Test a nonzero translation with two model scales.',
   note:'Three.js uses column vectors. In T × S the scale acts first, then translation. In S × T the translated center is scaled too. Both cases produce the same final drone size.',
   experiment:'Set scale to one. Toggle order and check that the results agree. Then double the scale and inspect the distance from the upright origin marker.',
   verify:'Apply the transform to the origin and a unit basis point. Confirm that the offset stays fixed while only the difference between the two points scales.',
   fields:[dial('place','Place after scale',1,'0 translates then scales. 1 scales then translates.'),f('scale','Uniform scale',.4,2,.1,1.7,'×','Scale both the body and wings.'),f('offset','Requested offset',.4,1.65,.05,1.5,'m','Distance to the intended center.')],
   pair:[0,1,'Scale placement too','Scale around center'],cue:'The distance along the gold arrow is the actual center offset. The white mark indicates the requested offset.'
 })
 add('attach','Reparenting in place',node,{
   why:'Changing parents changes the coordinate frame. Computing a new local transform from the old world pose keeps the attachment steady through the handoff.',
   limit:'A rotated, nonuniformly scaled parent can introduce shear that a position, quaternion and scale cannot represent exactly. This handoff uses only rigid transforms.',
   prompt:'Transfer the object between parents while keeping its world pose at the handoff. Preserve its later attachment to the receiving parent. Compare both position and orientation on the transfer frame.',
   note:'Three.js attach preserves the world transform for supported hierarchies. Here the local transform at one second is inverse(new parent world) × old object world. The incoming parent begins turning after that moment.',
   experiment:'Scrub across one second with the preserve switch off and on. Then continue the motion. The attached drone should move with the receiving frame after a continuous handoff.',
   verify:'Capture the full world transform immediately before and immediately after reparenting. Compare it within tolerance, then move the new parent independently.',
   fields:[dial('keep','Keep world pose',1,'0 reuses old local values. 1 recomputes them at the handoff.'),angle,f('spacing','Parent spacing',.6,2.2,.1,1.8,'m','Distance between the old and new parent axes.')],duration:3,
   pair:[0,1,'Old local pose','Preserved world pose',1.02],cue:'Scrub to one second. The receiving mount is on the right. Watch for a sudden translation or turn as it takes ownership.'
 })
 add('homogeneous','Points and directions',['Graphics Compendium · Positions and vectors','https://graphicscompendium.com/raytracing/12-transformations'],{
   why:'A position moves with a translated frame. A direction should only change with the frame’s linear part. The fourth homogeneous coordinate controls whether translation contributes.',
   limit:'A direction transformed by a scaled basis can change length. A surface normal has its own inverse-transpose rule.',
   prompt:'Transform the emitter position and its forward direction separately. Include translation for the point alone. Preserve the intended direction length and test a moving origin.',
   note:'In homogeneous coordinates a point has W = 1 and a direction has W = 0 before an affine transform. The gold arrow uses raw transformed XYZ so the unwanted translation is visible when a direction is treated as a point.',
   experiment:'Move the frame across zero. The origin dot should move in either mode. Compare the length and heading of the gold arrow.',
   verify:'Translate the parent without rotating it. The transformed direction should stay constant while the source point moves exactly with the translation.',
   fields:[dial('direction','Use W = 0',1,'0 applies the point rule to the arrow. 1 transforms a direction.'),roll,f('x','Frame shift',-1.6,1.6,.1,1.2,'m','Translate the local frame horizontally.')],
   pair:[0,1,'Direction as point','Direction as vector'],cue:'The red arrow shows the correct axis. The larger gold arrow should stay parallel as the origin moves.'
 })
 add('shear','Shear from a scaled parent',matrices,{
   why:'A child rotated inside a stretched parent takes its axes through that stretch. Formerly perpendicular edges can meet at a slant even though the child has no explicit shear setting.',
   limit:'Decomposing the resulting matrix into only position, rotation and scale can alter the shape. A rigid collider may be unable to follow the skew.',
   prompt:'Keep the rotating child orthogonal while resizing the asset. Isolate visual scale from the pivot hierarchy. Measure the angle between transformed edges.',
   note:'Three.js warns that transforms under nonuniform parent scales may not decompose cleanly. The gold and cream bars follow the same transformed axes as the rectangular platform. A dot product measures their angle.',
   experiment:'Pin the stretch in parent space, rotate the plate and then move the stretch into child space. Compare the corner angle at 45°.',
   verify:'Normalize two transformed perpendicular axes and measure their dot product. Check for zero throughout the rotation and inspect the resulting collision shape.',
   fields:[dial('parent','Stretch parent',1,'0 scales along the child axes. 1 scales along the parent axes after the turn.'),stretch,roll],
   pair:[1,0,'Parent stretch','Child stretch'],cue:'Trace the edges from the lower-left bolt in the plate’s own frame. Compare the corner angle with the number below.'
 })
 add('normal','Normal matrix',['Three.js · Inverse-transpose normal matrix','https://threejs.org/docs/pages/Matrix3.html'],{
   why:'Stretching a sloped surface changes its tangent. Applying the same stretch to its normal can leave the normal tilted along the surface. The inverse transpose restores perpendicularity.',
   limit:'A collapsed axis removes the inverse entirely. A mirrored surface can also reverse the face winding independently of its shading normal.',
   prompt:'Transform the surface normal with the inverse transpose of the linear transform. Normalize the result. Preserve the transformed surface and check against transformed tangents.',
   note:'Three.js computes a normal matrix from the inverse transpose of the upper three-by-three block. Here the local plane is horizontal, then rotated and stretched in world X. The displayed value is the angle between the transformed tangent and the chosen normal.',
   experiment:'At unit X scale both methods agree. Increase the scale, toggle the matrix and check for a right angle between the arrows.',
   verify:'For several nonuniform scales, check the dot product of the transformed normal with two independent surface tangents. Each should remain near zero.',
   fields:[dial('proper','Inverse transpose',1,'0 transforms both arrows alike. 1 transforms the normal with the normal matrix.'),stretch,roll],
   pair:[0,1,'Ordinary direction','Correct normal matrix'],cue:'The coral arrow lies along the plate. The gold arrow should stand perpendicular to it.'
 })
 add('orthonormal','Orthonormalizing a basis',basis,{
   why:'A frame whose axes drift in length or lean toward one another can distort an attached object. Rebuilding unit, mutually perpendicular axes restores a rigid orientation.',
   limit:'Orthonormalizing also removes intentional scale and shear. Preserve those separately if they belong to the asset.',
   prompt:'Repair numerical drift in the orientation basis while preserving the object origin. Separate authored scale. Verify unit lengths, perpendicularity and handedness.',
   note:'Godot recommends orthonormalization when repeated operations degrade a basis. The bench deliberately adds skew and scale. Gram–Schmidt keeps the first direction, removes its component from the second, then crosses those two unit axes for the third.',
   experiment:'Pin the damaged frame, enable repair and inspect the drone. Change the original frame angle to confirm the intended turn survives.',
   verify:'Check all three axis lengths, pairwise dot products and the determinant after repeated updates. Ensure the saved object scale is applied separately.',
   fields:[dial('fix','Repair axes',1,'0 keeps the introduced drift. 1 orthonormalizes the axes.'),f('skew','Skew',-.8,.8,.1,.7,'','Add local X to the upward axis before correction.'),roll],
   pair:[0,1,'Damaged basis','Orthonormal frame'],cue:'The dim arm shows the original tilted up axis. The mint arrow and winged body use the chosen basis.'
 })
 add('handedness','Handedness and reflection',['Unity · Coordinate handedness and rotations','https://docs.unity3d.com/cn/2023.2/Manual/QuaternionAndEulerRotationsInUnity.html'],{
   why:'Reflecting one basis axis reverses handedness. A rotation alone cannot produce that mirror image, even if the nose points in the right direction.',
   limit:'A full interchange also covers normals, winding, animation and units. Engines choose different up and forward axes. Check the actual source and destination conventions.',
   prompt:'Convert the object between the two known coordinate conventions. Preserve scale and forward motion. Check asymmetric markings, face winding and the orientation of a triad.',
   note:'Unity documents a left-handed system. This bench starts with a right-handed frame and negates its Z coordinate to show one possible change of handedness. The determinant changes sign. It is not a universal file conversion recipe.',
   experiment:'Orbit until both wing lamps are visible. Reflect Z and check which lamp comes forward. Rotate the model to confirm that rotation alone preserves the determinant sign.',
   verify:'Transform an asymmetric reference with labeled axes. Compare the transformed cross product and determinant signs against the destination convention.',
   fields:[dial('mirror','Reflect Z',1,'0 keeps the local basis. 1 negates its third axis.'),angle,roll],
   pair:[0,1,'Original basis','Reflected Z'],cue:'Find the green and yellow wing tips, then trace the blue axis. Reflection swaps the wings without reversing the nose.'
 })
 add('origin','Floating origin precision',['Godot · Large world coordinates','https://docs.godotengine.org/en/stable/tutorials/physics/large_world_coordinates.html'],{
   why:'A small movement can vanish when a very large position is rounded to a 32-bit float. Subtracting a nearby origin before rounding keeps fine steps visible.',
   limit:'Rebasing requires a consistent frame across rendering, physics and saved state. Subtracting after a value was already rounded cannot recover the lost precision.',
   prompt:'Keep local rendering stable at large coordinates. Preserve absolute world positions for systems that need them. Compare small movements near the origin and far away.',
   note:'Godot discusses precision loss and shifting the origin. The bench rounds one coordinate with single-precision arithmetic. At 2²⁴ metres the representable spacing to the next larger value is two metres. The gold point retains the higher-precision reference.',
   experiment:'At exponent 24, pin global rounding and scrub the drone slowly. Enable local rounding and compare its nose with the continuously moving gold guide.',
   verify:'Apply identical small motions at increasing world coordinates. Log displacement error before and after the origin shift, including one transition across a region boundary.',
   fields:[dial('local','Round locally',1,'0 rounds the global coordinate first. 1 subtracts the origin first.'),f('power','World distance exponent',14,25,1,24,'','The base world distance is two raised to this power in metres.'),distance],duration:clock,
   pair:[0,1,'Global float first','Local float first',1.31],cue:'The gold ball moves smoothly. The small red marker rounds at world scale. Watch which one the drone follows.'
 })
 const f32Distance=(local,power,delta)=>{
   const base=2**power
   return local?Math.fround(delta):Math.fround(base+delta)-base
 }
 function read(key,p,t){
   const d=frame(),u=loop(t),X=vec(1),Y=vec(0,1),Z=vec(0,0,1),zero=vec()
   function pin(origin){
     const foot=vec(origin.x,-2.57,origin.z)
     d.hub(C.ink,foot,.43,.12)
     d.rod(C.steel,foot,origin,.067)
     d.ball(C.gold,origin,.14)
   }
   function ring(center,r=.68){
     for(let i=0;i<32;i++){
       const a=Math.PI*i/16
       d.ball(C.gold,offset(center,vec(Math.cos(a),Math.sin(a)),r),.039)
     }
   }
   if(!key){
     const start=vec(-1.5,.1,.84),rotation=tilt(p.angle,Y)
     const dir=p.local?X.clone().applyQuaternion(rotation):X
     const pos=offset(start,dir,p.distance*u)
     pin(start);d.triad(transform(start,rotation),1.25)
     d.track(v=>offset(start,dir,p.distance*v),24,C.gold,.042)
     d.craft(transform(pos,rotation),.86)
     d.info=[p.local?'Along local X':'Along world X','Travel    '+point(p.distance*u)+' m']
     d.position=pos;d.forward=X.clone().applyQuaternion(rotation)
   }else if(key==='parent'){
     const angle=p.swing*(2*u-1),q=tilt(angle,Y),arm=vec(p.arm).applyQuaternion(q)
     pin(zero);d.rod(C.cream,zero,arm,.096);d.ball(C.gold,arm,.18)
     d.track(a=>vec(p.arm).applyQuaternion(tilt(p.swing*(2*a-1),Y)),22)
     const initial=tilt(-p.swing,Y)
     const pose=p.inherit?transform(arm,q):transform(vec(p.arm).applyQuaternion(initial),initial)
     d.craft(pose.multiply(shift(0,.37,0)),.82)
     d.info=[p.inherit?'Attached':'Independent','Carrier    '+point(angle,1)+'°']
   }else if(key==='inverse'){
     const origin=vec(p.x,-.3,0),parent=transform(origin,tilt(p.angle,Y)),goal=vec(1.62,.65,1.05)
     const local=p.convert?apply(parent.clone().invert(),goal):goal.clone(),pos=apply(parent,local)
     pin(origin);d.triad(parent);ring(goal,.78)
     d.rod(C.cream,origin,pos,.036);d.craft(transform(pos,tilt(p.angle,Y)),.64)
     d.info=[p.convert?'Converted point':'Raw point','Error    '+point(pos.distanceTo(goal),3)+' m']
     d.error=pos.distanceTo(goal)
   }else if(key==='pivot'){
     const center=vec(p.x+.66-p.radius,0,.76)
     const path=a=>offset(center,vec(p.radius).applyQuaternion(tilt(p.turn*a,Y)))
     pin(center);d.track(path)
     d.rod(C.cream,center,path(u),.043);d.craft(transform(path(u),tilt(p.turn*u,Y)),.82)
     d.info=['Radius    '+p.radius+' m','Turn    '+point(p.turn*u,1)+'°']
     d.radius=center.distanceTo(path(u))
   }else if(key==='order'){
     const origin=vec(-1.5,-.4,0),S=size(p.scale),T=shift(p.offset,0,0)
     const matrix=transform(origin).multiply(p.place?T.multiply(S):S.multiply(T))
     const pos=apply(matrix)
     pin(origin);d.arrow(C.gold,origin,pos)
     d.ball(C.white,offset(origin,X,p.offset),.116)
     d.craft(matrix.multiply(shift(0,.69/p.scale,0)),.66)
     d.info=[p.place?'Scale then translate':'Translate then scale','Offset    '+point(pos.x-origin.x)+' m']
     d.travel=pos.x-origin.x
   }else if(key==='attach'){
     const A=shift(-p.spacing/2,0,0),B=shift(p.spacing/2,0,0)
     const object=shift(.15,.55,.44).multiply(turn(-20,Y))
     const start=A.clone().multiply(object)
     const initial=B.clone().multiply(turn(p.angle,Y))
     const now=B.clone().multiply(turn(p.angle+Math.max(0,t-1)*35,Y))
     const local=p.keep?initial.clone().invert().multiply(start):object
     const pose=t<1?start:now.clone().multiply(local)
     for(const m of [A,now]){pin(apply(m));d.triad(m,.82)}
     d.rod(C.gold,apply(t<1?A:B),apply(pose));d.craft(pose,.82)
     d.info=[t<1?'On left mount':'On right mount',p.keep?'Keep world transform':'Copy local values']
     d.pose=pose
   }else if(key==='homogeneous'){
     const m=shift(p.x,0,0).multiply(turn(p.roll))
     const dir=vec(1.72).applyQuaternion(tilt(p.roll)),origin=apply(m)
     const raw=p.direction?dir:apply(m,vec(1.72))
     const v=origin.clone().add(vec(0,.4))
     pin(origin);d.arrow(C.red,origin,offset(origin,dir),.065)
     d.arrow(C.gold,v,offset(v,raw),.082)
     d.info=['Direction W    '+(p.direction?0:1),'Length    '+point(raw.length())]
     d.vector=raw
   }else if(key==='shear'||key==='normal'){
     const S=size(p.sx,1,1),R=turn(p.roll)
     const matrix=key==='shear'&&!p.parent?R.multiply(S):S.multiply(R)
     const tangent=X.clone().transformDirection(matrix)
     const normal=key==='normal'&&p.proper?Y.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(matrix)):Y.clone().transformDirection(matrix)
     if(key==='normal'){
       d.block(C.sea,zero,vec(3.35,.105,1.76),undefined,matrix)
       d.arrow(C.red,vec(0,.18,.04),offset(vec(0,.18,.04),tangent,1.85),.071)
       d.arrow(C.gold,vec(0,.18,.04),offset(vec(0,.18,.04),normal,1.88),.071)
       d.ball(C.white,vec(0,.18,.04),.13)
     }else{
       d.block(C.sea,zero,vec(2.4,1.85,.21),undefined,matrix)
       const a=apply(matrix,vec(-1.12,-.83,.15)),b=apply(matrix,vec(1.12,-.83,.15)),c=apply(matrix,vec(-1.12,.83,.15))
       d.rod(C.gold,a,b,.073);d.rod(C.cream,a,c,.073)
       for(const pos of [a,b,c,apply(matrix,vec(1.12,.83,.15))])d.ball(C.ink,pos,.115)
       d.craft(matrix.clone().multiply(shift(0,0,.67)),.43)
     }
     d.angle=tangent.angleTo(normal)/rad
     d.info=[key==='shear'?(p.parent?'Stretch parent':'Stretch child'):(p.proper?'Normal matrix':'Direction matrix'),'Angle    '+point(d.angle,1)+'°']
   }else if(key==='orthonormal'){
     const turnQ=tilt(p.roll)
     const a=vec(1.36).applyQuaternion(turnQ),b=vec(p.skew,.8).applyQuaternion(turnQ)
     d.rod(C.steel,zero,b.clone().multiplyScalar(1.68),.106)
     if(p.fix){
       a.normalize();b.addScaledVector(a,-a.dot(b)).normalize()
     }
     const m=M().makeBasis(a,b,Z)
     d.triad(m,1.65);d.craft(m.clone().multiply(shift(0,-.8,0)),.94)
     d.info=[p.fix?'Axes repaired':'Skewed frame','Axis angle    '+point(a.angleTo(b)/rad,1)+'°']
     d.matrix=m
   }else if(key==='handedness'){
     const m=turn(p.angle,Y).multiply(turn(p.roll)).multiply(size(1,1,p.mirror?-1:1))
     d.craft(shift(-.92,0,0).multiply(m),1.56);d.triad(shift(1.95,-.35,0).multiply(m),1.7)
     d.info=[p.mirror?'Left-handed basis':'Right-handed basis','Determinant    '+Math.round(m.determinant())]
     d.matrix=m
   }else{
     const delta=u*p.distance,actual=f32Distance(p.local,p.power,delta)
     const start=vec(-2.2,-.44,0)
     d.rod(C.steel,offset(start,X,-.2),offset(start,X,5.08),.053)
     for(let i=0;i<=20;i++)d.ball(i%4?C.steel:C.cream,offset(start,X,i*.25),i%4?.056:.096)
     d.ball(C.gold,offset(start,X,delta),.161)
     d.ball(C.red,vec(start.x+f32Distance(false,p.power,delta),-.8,0),.125)
     const pos=offset(start,X,actual)
     d.rod(C.mint,pos,offset(pos,Y,.59),.041)
     d.craft(transform(offset(pos,Y,.7)),.86)
     d.info=[p.local?'Round after rebasing':'Round global position','Error    '+point(Math.abs(actual-delta),4)+' m']
   }
   return d
 }
 return {read,f32Distance}
})()
