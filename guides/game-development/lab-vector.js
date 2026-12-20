// Vector operations in a marked work volume. Compare the input arrows,
// operation and measured output at one instant.
const vectorBench=(()=>{
 const {field:f,dial,rad}=engineLab
 const {C,vec,quat,M,shift,tilt,transform,turn,size,apply,offset,point,line,loop,frame}=geometryBench
 const add=geometryBench.chapter(24,'vector','Vectors & geometric measurements',read)
 const math=['Godot · Vector math','https://docs.godotengine.org/en/stable/tutorials/math/vector_math.html']
 const vector=['Three.js · Vector3 operations','https://threejs.org/docs/pages/Vector3.html']
 const magnitude=f('length','Input length',.5,2.4,.1,1.8,'m','Set the magnitude of the input arrow.')
 const elevation=f('elevation','Elevation',-65,65,5,25,'°','Lift the arrow away from the floor.')
 const heading=f('heading','Heading',-140,140,5,-20,'°','Turn the arrow horizontally.')
 const deviation=f('angle','Separation',0,180,5,55,'°','Set the angle between the two input directions.')
 const slope=f('angle','Slope',-45,45,5,15,'°','Tilt the contact plane, keeping the center fixed.')
 const incoming=f('incidence','Incidence angle',-65,65,5,50,'°','Set the incoming angle measured from the surface normal.')
 const elevationAxis=f('axis','Rail slope',-55,55,5,20,'°','Turn the reference line within the upright plane.')
 add('','Vector normalization',math,{
   question:'Why does a longer direction arrow change my speed?',vague:'Fix the speed.',
   why:'A vector carries both direction and length. Normalizing a nonzero vector keeps its heading while setting its length to one. A separate speed can then control the motion.',
   limit:'A zero vector has no direction. Normalizing very small sensor noise can turn it into a full-strength command, so define a minimum useful input first.',
   prompt:'Separate input direction from magnitude. Preserve the requested speed for nonzero directions and explicitly handle zero input. Compare short and long vectors at the same heading.',
   note:'Godot describes normalization as division by the vector’s length. Here the coral input and the gold result start at nearby anchors. One floor interval is one metre.',
   experiment:'Pin the raw output, enable normalization and vary Input length. The coral arrow changes while the gold one keeps unit length.',
   verify:'Test several nonzero magnitudes, a zero vector and a very small input. For valid inputs check unit output length and a positive dot product with the source.',
   fields:[dial('unit','Normalize output',1,'0 preserves the original length. 1 uses a unit direction.'),magnitude,heading],
   pair:[0,1,'Copy magnitude','Unit direction'],cue:'The coral arrow shows input. The gold arrow shows the result. Inspect the distance between its anchor and tip.'
 })
 add('dot','Dot product',math,{
   why:'The dot product measures alignment. For two unit directions it is one when they agree, zero at a right angle and negative when one points partly backward.',
   limit:'With unnormalized vectors the result also depends on both lengths. A raw dot threshold can therefore mistake a large distant vector for a better match.',
   prompt:'Classify whether a target lies ahead using normalized directions. Preserve the intended angular threshold. Test a target at the side and behind at multiple distances.',
   note:'Godot defines the dot product as the product of both lengths and the cosine of their angle. This scene keeps the reference at unit length. The gold marker gives the signed result along that reference.',
   experiment:'Set separation to 90° and vary input length. Then try 60° at length two and compare raw and normalized results.',
   verify:'Check parallel, perpendicular and opposite unit vectors. Expect 1, 0 and −1 respectively. Confirm that distance cannot move the angular threshold.',
   fields:[deviation,magnitude,dial('unit','Normalize input',1,'0 includes input length in the score. 1 compares directions alone.')],
   pair:[35,140,'Aligned component','Opposed component'],cue:'Watch the gold marker pass through the central bolt. The mint arrow identifies positive direction.'
 })
 add('cross','Cross product',math,{
   why:'The cross product gives a vector perpendicular to both inputs. Its length equals the parallelogram area they span. Reversing the inputs flips its direction.',
   limit:'Parallel inputs produce zero. A nearly zero cross product can be an unstable choice for the up axis of a camera or a character.',
   prompt:'Construct the perpendicular direction with the project’s handedness and operand order. Preserve the two input vectors. Check parallel inputs and a reversed order.',
   note:'Godot explains that the cross product of parallel vectors vanishes. The two base arrows here lie on a horizontal plane. The gold output points up or down according to the ordered pair in this right-handed frame.',
   experiment:'Set separation to 90° and reverse the operands. Move the angle toward 180° and check the shrinking area and output.',
   verify:'Measure the output’s dot product with both inputs. Both should be zero. Confirm antisymmetry and check that near-parallel cases take the intended fallback.',
   fields:[dial('reverse','Reverse operands',0,'0 uses mint crossed with coral. 1 swaps them.'),deviation,magnitude],
   pair:[0,1,'Mint × coral','Coral × mint'],cue:'Orbit upward to see the base parallelogram. The gold result extends above or below the meeting point.'
 })
 add('projection','Projection onto an axis',vector,{
   why:'Projection keeps only the component of a vector that points along a chosen line. A sideways component contributes nothing to travel along that rail.',
   limit:'A projection onto an infinite line can land beyond a physical rail. Clamp the parameter explicitly when the endpoints are real stops.',
   prompt:'Constrain the requested displacement to the rail axis. Preserve its signed along-rail component. Verify that a purely sideways command produces no movement.',
   note:'Three.js projectOnVector returns the projected vector. For a unit rail direction, multiplying that direction by its dot product with the input gives the same answer.',
   experiment:'Set the rail slope equal to the elevation, then separate them by 90°. The gold arrow shrinks to zero while the coral input keeps its length.',
   verify:'Subtract the projection from the original vector. Confirm the residual is perpendicular to the rail and that projecting twice gives the same result.',
   fields:[elevationAxis,elevation,magnitude],pair:[-50,25,'Across the rail','Along the rail'],
   cue:'Trace the dotted connector from the coral tip to the rail. It should meet the rail at a right angle in world space.'
 })
 add('plane','Projection onto a plane',vector,{
   why:'Removing motion along the surface normal leaves a component parallel to the surface. The remaining arrow follows the incline without pushing farther through it.',
   limit:'Geometric projection alone does not model friction, acceleration or multiple simultaneous contacts. It can also shorten the travel substantially.',
   prompt:'Project the desired movement onto the contact plane. Preserve tangential motion. Check a head-on impact, a shallow glide and transitions between slopes.',
   note:'Three.js projectOnPlane removes the component parallel to a normal. With a normalized normal n the formula is v − n(v · n). This contact is a single infinite plane.',
   experiment:'Set the incidence angle to zero. Then move it to 60° and change the slope. Watch the tangential arrow follow the surface.',
   verify:'Confirm the projected displacement has zero dot product with the normal. Its length cannot exceed the input length.',
   fields:[incoming,slope,magnitude],pair:[0,60,'Head-on request','Shallow request'],
   cue:'The mint shaft is the surface normal. The coral path arrives at the plate and the gold arrow shows the remaining travel along it.'
 })
 add('reflect','Vector reflection',vector,{
   why:'An ideal bounce preserves the tangential component of velocity and reverses the normal component. The outgoing ray leaves at the same angle to the normal as the incoming ray arrived.',
   limit:'This is a lossless geometric reflection at a single collision. A moving or rough surface can transfer energy or scatter the outgoing direction.',
   prompt:'Reflect the incident direction around a normalized surface normal. Preserve its magnitude. Check equal angles and a return along the incoming line at normal incidence.',
   note:'Three.js reflect expects a unit normal. The reflected vector is v − 2n(v · n). Subtracting the normal component twice reverses it while leaving components within the plane unchanged.',
   experiment:'Pin a straight-on reflection. Change the incidence angle and orbit until the plate is edge-on. Compare the two angles around the mint normal.',
   verify:'Check equal input and output lengths, reversed normal projection and unchanged tangential projection. Reflect twice to recover the original vector.',
   fields:[incoming,slope,magnitude],pair:[15,60,'Near the normal','Near the surface'],
   cue:'Follow the coral shaft toward the contact point and the gold shaft away. The mint arrow bisects the incoming and outgoing paths.'
 })
 add('distance','Signed distance to a plane',['Three.js · Plane distance and projection','https://threejs.org/docs/pages/Plane.html'],{
   why:'The shortest distance to a plane lies along its normal. A sign preserves which side the point occupies, making an actual crossing distinguishable from a close approach.',
   limit:'This plane extends infinitely. A small distance says nothing about whether the closest point lies inside the finite surface drawn in the scene.',
   prompt:'Track signed distance to the reference plane. Keep its normal orientation consistent. Compare crossings from both directions and a point moving parallel to the plane.',
   note:'Three.js Plane.distanceToPoint returns the signed distance. With unit n and a point p₀ in the plane, the value is n · (p − p₀). Reversing n leaves the geometric plane in place and flips the sign.',
   experiment:'Move the sphere through the sheet and read the sign. Flip the normal at a fixed sphere position. The connecting line should keep its length.',
   verify:'Test known points one unit on either side, one point on the plane and a reversed normal. Confirm that the reported distance has world units.',
   fields:[f('height','Point height',-1.8,1.8,.1,1.4,'m','Move the sample vertically, without sliding the plane.'),slope,dial('flip','Reverse normal',0,'0 starts with an upward normal. 1 points it the opposite way.')],
   pair:[-1.4,1.4,'Below the sheet','Above the sheet'],cue:'The mint arrow identifies the positive side. Compare the sphere’s vertical movement with the length of the gold perpendicular.'
 })
 add('segment','Closest point on a segment',['Three.js · Clamping the closest point to a segment','https://threejs.org/docs/pages/Line3.html'],{
   why:'A perpendicular projection finds the nearest point on an infinite line. Limiting its parameter to the interval from zero to one keeps the answer on a finite rail, including either end cap.',
   limit:'A segment with coincident endpoints needs a point-distance fallback. A bent route needs a comparison across all relevant segments.',
   prompt:'Find the nearest point on the finite rail. Keep the two endpoints fixed. Check samples beyond both ends, along the middle and on a zero-length rail.',
   note:'Three.js exposes a clamped closest-point parameter. Here the first bolt is zero and the second is one. When the unclamped parameter exceeds one the right endpoint is nearer than any other legal point.',
   experiment:'Pin the unbounded line. Drag the sample beyond the right bolt and enable clamping. Compare where the gold connector terminates.',
   verify:'Check that the clamped parameter lies between zero and one and the returned point minimizes distance over the finite segment. Include both exterior regions.',
   fields:[dial('finite','Clamp to rail',1,'0 projects onto the line. 1 stops at the endpoint.'),f('x','Point X',-3.6,3.6,.1,3.1,'m','Move the point through and beyond both rail ends.'),elevationAxis],
   pair:[0,1,'Infinite projection','Finite rail'],cue:'The bolts mark the legal segment. At an endpoint the shortest legal connector may no longer be perpendicular.'
 })
 add('barycentric','Barycentric attachment',['Three.js · Triangle barycentric coordinates','https://threejs.org/docs/pages/Triangle.html'],{
   why:'Three weights describe a point relative to the corners of a triangle. Reusing the same weights after a corner moves keeps a marker attached to the deforming surface.',
   limit:'The reference triangle must keep a meaningful identity. A collapsed triangle has no unique weights, and replacing its vertices can move a stored attachment.',
   prompt:'Bind the marker to a triangle with barycentric coordinates. Preserve the original point on the undeformed surface. Move each corner separately and verify the corresponding weighted displacement.',
   note:'The weights sum to one. This model assigns the upper vertex its selected share and divides the remainder between left and right. A 40% upper weight transfers 40% of its movement to the marker.',
   experiment:'Set the upper share to 40%. Raise the corner by one metre. Compare the gold marker’s movement with a pinned copy.',
   verify:'Check that the three weights reconstruct the initial point and sum to one. Displace a single vertex and compare the marker’s displacement with that vertex’s weight.',
   fields:[f('lift','Top corner lift',-.8,1,.1,.7,'m','Raise the upper vertex without changing attachment weights.'),f('top','Upper weight',0,85,5,40,'%','Fraction assigned to the moving vertex.'),f('split','Right share',0,100,5,55,'%','Fraction of the remaining weight assigned to the right vertex.')],
   pair:[-.6,.9,'Lowered corner','Raised corner'],cue:'The gold marker follows a weighted point inside the frame. The labels report the left, right and upper weights.'
 })
 add('lerp','Linear interpolation',vector,{
   why:'A fraction between zero and one picks a point along the straight segment from start to finish. Advancing that fraction at a constant rate gives uniform travel.',
   limit:'Repeatedly blending from the current point with a fixed fraction produces a different, frame-dependent response. An unclamped fraction can go beyond the endpoint.',
   prompt:'Interpolate between fixed endpoints using elapsed time divided by duration. Preserve the straight path. Check uniform movement and the desired behavior after arrival.',
   note:'Three.js lerp uses a position parameter with zero at the first point and one at the second. This study can let that parameter exceed one, exposing extrapolation along the same line.',
   experiment:'Compare the two policies after the scheduled arrival. Pause at half the selected duration and check that the marker is halfway between the bolts.',
   verify:'At the start, halfway point and endpoint compare position with the exact linear formula. Repeat with a different display rate and check the post-arrival policy.',
   fields:[dial('clamp','Stop at one',1,'0 allows linear extrapolation to 150%. 1 holds the destination.'),f('seconds','Arrival time',1,3,.1,2.1,'s','Time needed to reach the second endpoint.'),f('rise','Endpoint rise',-.9,1.2,.1,.8,'m','Move the destination along the vertical axis.')],duration:3.6,
   pair:[0,1,'Continue beyond','Hold endpoint',3.3],cue:'The gold points divide the path into equal intervals. Compare the coral sphere with the teal destination after the displayed fraction reaches one.'
 })
 const dots=(d,a,b)=>d.track(k=>a.clone().lerp(b,k),13,C.cream,.035)
 const pointAt=(q,s=1)=>vec(s).applyQuaternion(q)
 function read(key,p,t){
   const d=frame(),o=vec(),Y=vec(0,1)
   const {ball,block,rod,arrow}=d
   if(!key){
     const dir=pointAt(tilt(p.heading,Y),p.length)
     const a=vec(-.62,.49),b=vec(-.62,-.51)
     const v=p.unit?dir.clone().normalize():dir.clone()
     for(const [at,col,r] of [[a,C.red,dir],[b,C.gold,v]]){
       arrow(col,at,offset(at,r),.115);ball(C.cream,at,.14)
     }
     d.vector=v;d.input=dir;d.info=['Input    '+point(p.length),'Output    '+point(v.length())]
   }else if(key==='dot'||key==='cross'){
     const a=vec(1),b=pointAt(tilt(p.angle,Y),p.length)
     arrow(C.mint,o,a,.08);arrow(C.red,o,b,.076);ball(C.cream,o,.108)
     d.input=b
     if(key==='dot'){
       rod(C.steel,vec(-2.75,0,0),vec(2.75,0,0),.034)
       for(let j=-2;j<=2;j++)rod(C.cream,vec(j,-.1),vec(j,.1),.024)
       const end=p.unit?b.clone().normalize():b
       const score=a.dot(end),mark=vec(score)
       if(p.unit)ball(C.pink,end,.092)
       dots(d,end,mark);ball(C.gold,mark,.153)
       d.score=score
       d.info=[p.unit?'Unit directions':'Raw lengths','Dot product    '+point(score,3)]
     }else{
       const top=offset(a,b),v=p.reverse?b.clone().cross(a):a.clone().cross(b)
       dots(d,b,top);dots(d,a,top)
       arrow(C.gold,o,v,.091)
       d.vector=v;d.info=[p.reverse?'Coral × mint':'Mint × coral','Area    '+point(v.length())+' m²']
     }
   }else if(key==='projection'||key==='segment'){
     const axis=pointAt(tilt(p.axis)),a=axis.clone().multiplyScalar(-1.85),b=axis.clone().multiplyScalar(1.85)
     const probe=key==='segment'?vec(p.x,1.1,.2):pointAt(tilt(p.elevation),p.length)
     const target=key==='segment'?new THREE.Line3(a,b).closestPointToPoint(probe,!!p.finite,vec()):probe.clone().projectOnVector(axis)
     rod(C.steel,a,b,.073);for(const pt of [a,b])ball(C.cream,pt,.14)
     if(key==='projection'){arrow(C.red,o,probe,.065);arrow(C.gold,o,target,.108)}
     else{ball(C.red,probe,.178);rod(C.gold,probe,target,.055)}
     dots(d,probe,target);ball(C.gold,target,.12)
     d.target=target;d.input=probe;d.axis=axis
     d.info=key==='projection'?['Along rail    '+point(target.dot(axis))+' m','Across    '+point(probe.distanceTo(target))+' m']:
       ['Parameter    '+point((target.dot(axis)+1.85)/3.7),'Distance    '+point(probe.distanceTo(target))+' m']
   }else if(['plane','reflect','distance'].includes(key)){
     const q=tilt(p.angle),normal=Y.clone().applyQuaternion(q)
     if(p.flip)normal.negate()
     block(C.sea,vec(),vec(4.5,.075,2.1),q,null,.77)
     for(const j of [-1,1])rod(C.cream,vec(-2.3,0,j).applyQuaternion(q),vec(2.3,0,j).applyQuaternion(q),.025)
     arrow(C.mint,o,offset(o,normal,1.5),.059)
     if(key==='distance'){
       const input=vec(.97,p.height,.35),plane=new THREE.Plane(normal,0)
       const target=plane.projectPoint(input,vec())
       rod(C.gold,input,target,.063);ball(C.red,input,.174);ball(C.gold,target,.125)
       d.distance=plane.distanceToPoint(input)
       d.info=['Normal    '+(p.flip?'reversed':'upward'),'Signed distance    '+point(d.distance,3)+' m']
     }else{
       const input=normal.clone().multiplyScalar(-p.length).applyQuaternion(tilt(p.incidence))
       const result=key==='plane'?input.clone().projectOnPlane(normal):input.clone().reflect(normal)
       const origin=offset(o,normal,.115)
       arrow(C.red,origin.clone().sub(input),origin,.077);arrow(C.gold,origin,offset(origin,result),.077)
       ball(C.cream,origin,.119)
       d.input=input;d.vector=result;d.normal=normal
       d.info=['Incoming    '+point(p.length)+' m','Output    '+point(result.length())+' m']
     }
   }else if(key==='barycentric'){
     const top=p.top/100,right=(1-top)*p.split/100,left=1-top-right
     const a=vec(-2.35,-1,-.28),b=vec(2.35,-.65,.29),c=vec(-.52,1.27+p.lift,-.5)
     const target=a.clone().multiplyScalar(left).addScaledVector(b,right).addScaledVector(c,top)
     for(const [pt,next,col] of [[a,b,C.red],[b,c,C.blue],[c,a,C.mint]]){
       ball(col,pt,.18);rod(C.cream,pt,next,.045);dots(d,pt,target)
     }
     ball(C.gold,target,.215)
     d.target=target;d.weights=[left,right,top]
     d.info=['Left   /   Right   /   Top',d.weights.map(v=>point(v*100,1)+'%').join('   /   ')]
   }else{
     const a=vec(-2.6,-.6,.24),b=vec(1.27,p.rise,-.58)
     const value=Math.min(t/p.seconds,p.clamp?1:1.5),target=a.clone().lerp(b,value)
     rod(C.steel,a,b,.049);ball(C.cream,a,.17);ball(C.sea,b,.231)
     d.track(k=>a.clone().lerp(b,k),10,C.gold,.069)
     ball(C.red,target,.18);d.value=value;d.target=target
     d.info=[p.clamp?'Clamped':'Limited extrapolation','Fraction    '+point(value,3)]
   }
   return d
 }
 return {read}
})()
