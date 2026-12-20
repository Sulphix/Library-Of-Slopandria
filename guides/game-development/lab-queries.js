// A query reports geometry. The moving probes stop at a result for inspection.
// They never apply impulses or alter the objects they hit.
const queryBench=(()=>{
 const {field:f,dial,rad}=engineLab
 const {C,vec,quat,M,shift,tilt,transform,turn,size,apply,offset,point,line,loop,frame}=geometryBench
 const add=geometryBench.chapter(25,'query','Rays & shape queries',read)
 const ray=['Three.js · Ray intersections','https://threejs.org/docs/pages/Ray.html']
 const caster=['Three.js · Picking, distance order and range','https://threejs.org/docs/pages/Raycaster.html']
 const box=['Box2D · Shape casts and collision primitives','https://box2d.org/documentation/md_collision.html']
 const filters=['Godot · Ray exceptions and collision masks','https://docs.godotengine.org/en/stable/tutorials/physics/ray-casting.html']
 const radius=f('radius','Probe radius',0,1.1,.05,.6,'m','Zero is a mathematical ray. Positive values sweep a sphere.')
 const sizeB=f('size','Target radius',.3,1.1,.05,.7,'m','Size the stationary teal target.')
 const clearance=f('y','Target height',0,1.7,.1,1,'m','Distance of the target center above the probe’s center line.')
 const y=f('y','Ray height',-1,1,.05,.05,'m','Move the whole probe line vertically.')
 const reach=f('range','Query range',1,7.8,.1,7.6,'m','Reject contacts farther than this distance from the launch point.')
 const originY=f('y','Probe Y',-1.6,1.6,.1,.7,'m','Move the query point vertically.')
 add('','Raycast and sphere cast',box,{
   question:'Why does a clear center line still lead to a collision?',vague:'Check the projectile path.',
   why:'A ray has no width. A sphere cast sweeps the projectile’s radius along the same route, so the outside of the object can hit an obstacle that the center line misses.',
   limit:'This analytical example sweeps against one stationary sphere. Starting overlaps, rotating shapes and engine-specific hit-normal rules require separate checks.',
   prompt:'Replace the line-only clearance test with a swept sphere matching the moving object. Keep the route unchanged. Compare a clear miss, a grazing touch and a central hit.',
   note:'Box2D describes shape casts as translating a whole proxy. Here the equivalent three-dimensional sphere test expands the fixed radius by the moving radius. The first center point on that expanded sphere is the stopping location.',
   experiment:'Pin radius zero at height one. Raise the radius to 0.6 and pause after two seconds. Compare the center path and the actual contact point.',
   verify:'For two stationary sphere centers at contact, compare their separation with the sum of the radii. Test the zero-radius limit and handle an initial overlap explicitly.',
   fields:[radius,clearance,sizeB],duration:3,
   pair:[0,.6,'Ray misses','Sphere touches',2.45],cue:'The white dots mark the center line. Look for the gold contact on the teal sphere, offset from the moving center.'
 })
 add('hits','Nearest and all ray hits',caster,{
   why:'A nearest-hit query answers what blocks the ray first. A sorted sequence of intersections also identifies the surfaces farther along that same line.',
   limit:'A list of intersections is not a list of unique objects. A mesh can contribute multiple triangles. Here only the entry point of each solid ball is counted.',
   prompt:'Collect and sort valid ray entries by distance. Preserve the existing range and filters. Verify nearest selection, ties and any requested per-object deduplication.',
   note:'Three.js Raycaster returns intersections in ascending distance order. The three targets here use closed-form sphere entries, one per ball, so their order is unambiguous at the default height.',
   experiment:'Compare the nearest mark with all entries. Shorten the range until the back ball drops out and then raise the line above the middle sphere.',
   verify:'On a known row of targets, confirm distances increase, the nearest result equals the first valid hit and nothing beyond the endpoint is included.',
   fields:[dial('all','Report all entries',1,'0 stops at the nearest entry. 1 reports every eligible target.'),y,reach],
   pair:[0,1,'First entry','All entries'],cue:'Trace the gold marks on the rail beneath the targets. Each reports a separate entry distance.'
 })
 add('exclude','Raycast self-exclusion',filters,{
   why:'A sensor near its owner can strike the owner’s outline first. Excluding that one body lets the same query continue to the next valid surface.',
   limit:'The exception belongs to the query. It does not remove physical contacts with the owner, and an actor made of several bodies may need several exceptions.',
   prompt:'Exclude the sensor’s owning body from its own query. Preserve detection of other actors in the same class. Test near the body and after reattaching the sensor.',
   note:'Godot accepts explicit ray query exclusions. The coral ball nearest the emitter represents the owner. It remains in the scene and is skipped solely by identity.',
   experiment:'Disable the exception and pin the near hit. Enable it and move the ray through another coral target to confirm that the other object remains eligible.',
   verify:'Test the owner, a second body with the same category and a third category. Verify only the intended instance is excluded.',
   fields:[dial('exclude','Skip owner',1,'0 includes the nearest coral target. 1 excludes only that body.'),y,reach],
   pair:[0,1,'Owner blocks','Owner excluded'],cue:'Inspect the gold stop marker. The second coral sphere remains eligible even when the first is ignored.'
 })
 add('mask','Ray query mask',filters,{
   why:'A query mask selects whole groups of surfaces. Ignoring the prop group lets a path probe see the structure behind several decorative objects at once.',
   limit:'A query mask is a selection rule for this probe. It need not match the two-way collision rules that govern the moving body.',
   prompt:'Filter the query to the categories relevant to traversal. Preserve all physical collision settings. Check the returned hit with and without decorative occluders.',
   note:'Godot recommends masks for large sets of excluded objects. The two coral balls share one layer. The mint structure has its own layer. This scene tests the query mask before accepting the nearest contact.',
   experiment:'Compare all groups against structures only. Shorten the ray until it cannot reach the structure. The result should now be empty even with props nearby.',
   verify:'Build a small table of query masks and expected hit groups. Test each combination independently of the object’s own collision mask.',
   fields:[dial('structure','Structures only',1,'0 includes both categories. 1 rejects the coral props.'),y,reach],
   pair:[0,1,'All categories','Structure only'],cue:'The two coral targets share a category. Watch whether the gold endpoint reaches the mint target or stops at the first prop.'
 })
 add('plane','Ray–plane intersection',ray,{
   why:'A ray meets a plane at the distance where its normal component closes the initial gap. A shallow direction needs a long path to cover the same perpendicular distance.',
   limit:'A parallel ray may never reach the plane. An intersection behind the origin belongs to the infinite line, outside the forward ray. The display also clips the beam to a finite range.',
   prompt:'Solve a forward ray against the placement plane. Preserve the plane’s normal. Reject parallel, behind-origin and out-of-range solutions without producing invalid positions.',
   note:'Three.js offers ray intersections with a plane. In this example divide the starting height by the downward component of a unit ray. Only a positive value within the selected range gives a visible hit.',
   experiment:'Lower the downward angle toward zero and watch the contact move away. Continue into upward angles. The mathematical line can still cross behind the source.',
   verify:'Substitute the returned point into the plane equation and check a nonnegative ray parameter. Include nearly parallel and exactly parallel cases.',
   fields:[f('angle','Downward angle',-10,80,5,30,'°','Zero is parallel to the test surface.'),f('rise','Emitter height',.35,2.8,.05,1.8,'m','Lift the source above the sheet.'),reach],
   pair:[10,45,'Beyond range','On the plane'],cue:'The mint arrow is the plane normal. Compare the length of the gold ray with the vertical gap at the left.'
 })
 add('triangle','Ray–triangle intersection',ray,{
   why:'A hit on a plane is only a candidate. A triangle also requires that the contact lie within its three edges. A one-sided test can discard the back approach too.',
   limit:'Numerical ties on a shared edge need a consistent rule. A query against a simplified collider may differ from a visible triangle mesh.',
   prompt:'Pick the actual triangle under the pointer. Preserve the mesh transform. Check the hit point, triangle edges and intended back-face policy from both directions.',
   note:'Three.js Ray.intersectTriangle tests a ray against three vertices with an optional backface restriction. This example uses a fixed triangle in the XY plane. The visible frame and query share all three vertices.',
   experiment:'Shift the ray past the inclined edge. Compare a front and back approach at the same position, then move it outside the triangle.',
   verify:'Reconstruct each reported point from nonnegative barycentric weights. Check misses outside the triangle and the chosen behavior at its back side.',
   fields:[f('x','Probe X',-2.5,2.5,.1,.2,'m','Slide across the two angled edges.'),originY,dial('back','Back approach',0,'0 starts on the front side. 1 starts behind this single-sided triangle.')],
   pair:[.2,2.3,'Inside triangle','Outside triangle'],cue:'Orbit to see the beam travel in depth. A gold contact should appear only inside the frame on the front approach.'
 })
 add('slabs','Ray–box slab test',['Tavian Barnes · Ray and box intersection boundaries','https://tavianator.com/2022/ray_box_boundary.html'],{
   why:'Each pair of opposite box faces gives an interval of ray travel. A hit exists only where the allowed intervals along all axes overlap.',
   limit:'Parallel directions and boundary touches need explicit handling. A bounding-box hit still requires a finer test when the actual object leaves empty space inside its bounds.',
   prompt:'Intersect the ray with a closed axis-aligned box. Return the entry and exit distances. Verify parallel directions, boundary touches, misses and a start inside the box.',
   note:'Barnes describes slabs and robust boundary handling. This implementation intersects three closed intervals and checks zero direction components separately. The gold portion shows the final intersection interval.',
   experiment:'Start with a level ray. Increase its slope until the box is missed. Change the box height and find the slope where the entry and exit nearly coincide.',
   verify:'Check that the ray lies inside every slab throughout the reported interval. Sample just outside both ends when the interval is not clipped by the ray limits.',
   fields:[f('slope','Vertical direction',-.7,.7,.05,.25,'','Rise per unit of horizontal travel.'),f('height','Box height',.8,3.8,.1,2.5,'m','Keep the center fixed as the top and bottom move.'),f('depth','Depth offset',-1.6,1.6,.1,.3,'m','Move the beam sideways relative to the parallel Z faces.')],
   pair:[.1,.65,'Overlapping intervals','Misses upper face'],cue:'The segment inside the teal cage is gold. Slide the beam out of the depth slab without changing its slope.'
 })
 add('overlap','Sphere overlap query',['Three.js · Sphere intersection tests','https://threejs.org/docs/pages/Sphere.html'],{
   why:'A volume can touch an object whose center is outside its radius. Testing both radii captures the large objects that a center-only rule misses.',
   limit:'For irregular geometry a bounding sphere may include empty space. A gameplay rule that intentionally checks centers can give different, equally deliberate results.',
   prompt:'Find all collider volumes touching the effect sphere. Preserve the separate center-based targeting rule where needed. Test a large object barely touching the boundary.',
   note:'Two closed spheres overlap when center distance is at most the sum of their radii. The simplified selection uses that exact sphere test or the stricter condition that a center lies in the query.',
   experiment:'Pin center-only selection. Use the same query radius with full shapes enabled. Follow the outermost gold object as you resize the targets.',
   verify:'Test separated spheres, an exact tangent and a fully contained sphere. Check that the selected set is independent of traversal order.',
   fields:[dial('volume','Use full volume',1,'0 accepts only centers. 1 accepts any sphere contact.'),f('range','Query radius',.6,2.5,.1,1.5,'m','Resize the wire selection sphere.'),f('size','Target radius',.1,.65,.05,.45,'m','Change the size of every target without moving the centers.')],
   pair:[0,1,'Center inside','Volume touching'],cue:'The mint rings outline the query sphere. Gold targets pass the current test, including any grazing contacts.'
 })
 add('capsule','Capsule overlap',box,{
   why:'A capsule is a segment surrounded by a radius. The closest point on that segment automatically switches between the straight middle and the two rounded ends.',
   limit:'This test uses one capsule and one sphere. A moving or rotating shape can cross between overlap samples, so use a sweep when the whole path matters.',
   prompt:'Implement capsule-to-sphere overlap using a clamped closest point. Preserve the center segment when changing radius. Verify side and end contacts independently.',
   note:'Box2D defines capsules by two centers and a radius. The same distance rule extends to a segment in 3D. A contact occurs when the center-to-segment distance is no greater than the two radii combined.',
   experiment:'Slide the orange ball from the middle past the upper cap. The gold connector should stop climbing along the shaft after it reaches the upper center.',
   verify:'Compare distance to the finite center segment with the sum of the radii. Include a zero-length segment as the limiting sphere case.',
   fields:[f('height','Probe height',-2,2,.1,1.4,'m','Sweep vertically past the straight side and caps.'),f('gap','Side offset',.35,2,.05,.9,'m','Distance of the probe center from the vertical axis.'),f('radius','Capsule radius',.25,1,.05,.55,'m','Keep both cap centers fixed.')],
   pair:[.4,1.9,'Side contact','Past top cap'],cue:'Watch the gold connector pivot around the upper cap. The outer ball turns mint on contact.'
 })
 add('pick','Screen picking ray',caster,{
   why:'A screen coordinate defines a viewing ray through the camera. Extending that ray into the world finds the surface underneath a cursor, even when the view changes.',
   limit:'Browser coordinates need the actual viewport bounds and origin convention. Transparent overlays and custom camera projections may have different picking rules.',
   prompt:'Build a world-space picking ray from the canvas-relative cursor. Preserve the active camera projection. Check center and corner hits after resize and camera movement.',
   note:'Three.js Raycaster uses normalized device coordinates. The small camera looks along +X. Its gold view rectangle represents an imaginary screen at unit distance. The display camera can orbit this whole construction independently.',
   experiment:'Center both coordinates and change the lens angle. The center ray stays put. Move the horizontal cursor toward an edge and compare the resulting hit locations.',
   verify:'Project the returned world point through the same camera. Its normalized coordinates should recover the input within tolerance. Check vertical orientation explicitly.',
   fields:[f('u','Screen X',-1,1,.05,.4,'','−1 is left and +1 is right in normalized coordinates.'),f('v','Screen Y',-1,1,.05,.2,'','−1 is bottom and +1 is top.'),f('fov','Vertical field',20,50,5,40,'°','The virtual camera has a square view.')],
   pair:[-.6,.6,'Cursor left','Cursor right'],cue:'Follow the gold ray from the dark camera through the small frame to the far plate. Orbit the whole rig to inspect the depth.'
 })
 function slabs(o,v,half){
   let near=0,far=Infinity
   for(const axis of ['x','y','z']){
     if(Math.abs(v[axis])<1e-10){
       if(Math.abs(o[axis])>half[axis])return null
       continue
     }
     const a=(-half[axis]-o[axis])/v[axis],b=(half[axis]-o[axis])/v[axis]
     near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
     if(near>far)return null
   }
   return [near,far]
 }
 function cage(d,m,h,col,r=.025){
   const corners=Array.from({length:8},(_,i)=>apply(m,vec(i&1?h.x:-h.x,i&2?h.y:-h.y,i&4?h.z:-h.z)))
   for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(i&bit))d.rod(col,corners[i],corners[i+bit],r)
 }
 function read(key,p,t){
   const d=frame(),o=vec(),X=vec(1),Z=vec(0,0,1)
   const {ball,hub,block,rod,arrow}=d
   if(!key){
     const center=vec(0,p.y,0),sum=p.size+p.radius
     const impact=p.y<=sum?-Math.sqrt(sum*sum-p.y*p.y):null
     const x=Math.min(-3.9+Math.min(1,t/2.2)*7.8,impact??3.9)
     ball(C.sea,center,p.size)
     d.track(k=>vec(7.8*k-3.9,0,0),34,C.white,.035)
     ball(C.red,vec(x),Math.max(p.radius,.06))
     if(impact!=null){
       const at=vec(impact),touch=at.clone().lerp(center,p.radius/sum)
       ball(C.gold,touch,.115);rod(C.gold,at,center,.022)
     }
     d.impact=impact
     d.info=[p.radius?'Sphere sweep':'Center ray',impact==null?'Clear route':'Hit at    '+point(impact+3.9)+' m']
   }else if(['hits','exclude','mask'].includes(key)){
     const start=vec(-3.9,p.y),ray=new THREE.Ray(start,X)
     const entries=[]
     for(let i=0;i<3;i++){
       const pt=vec(-2+i*2,[.23,-.27,.33][i]),sphere=new THREE.Sphere(pt,.64)
       const skip=(p.exclude&&i===0)||(p.structure&&i<2)
       const hit=ray.intersectSphere(sphere,vec())
       ball(i<2?C.red:C.mint,pt,.64,null,skip?.28:.78)
       if(hit&&!skip&&hit.distanceTo(start)<=p.range)entries.push(hit)
     }
     const hits=p.all?entries:entries.slice(0,1)
     const end=hits.length&&!p.all?hits[0]:offset(start,X,p.range)
     rod(C.steel,vec(-3.9,-1.39),vec(3.9,-1.39),.057)
     rod(C.gold,start,end,.048);ball(C.white,start,.121)
     for(const hit of hits){
       const at=vec(hit.x,-1.39)
       rod(C.gold,hit,at,.027);ball(C.gold,hit,.102);ball(C.gold,at,.132)
     }
     d.hits=hits
     d.info=[hits.length+' reported '+(hits.length===1?'entry':'entries'),hits.length?'Nearest    '+point(hits[0].distanceTo(start))+' m':'No eligible hit']
   }else if(key==='plane'){
     const start=vec(-3.65,p.rise-.92),dir=X.clone().applyQuaternion(tilt(-p.angle))
     const distance=dir.y<0?-p.rise/dir.y:Infinity
     const hit=distance<=p.range,end=offset(start,dir,hit?distance:p.range)
     block(C.sea,vec(.16,-1.01,0),vec(8.7,.18,2.25))
     for(let i=0;i<8;i++)block(C.white,vec(i-3.65,-.91,.86),vec(.041,.025,.32))
     ball(C.red,start,.144);rod(C.gold,start,end,.05)
     if(hit){ball(C.gold,end,.13);arrow(C.mint,end,offset(end,vec(0,1.25)))}
     d.distance=hit?distance:null
     d.info=['Ray range    '+p.range+' m',hit?'Hit    '+point(distance)+' m':p.angle===0?'Parallel':p.angle<0?'Intersection behind':'Beyond range']
   }else if(key==='triangle'){
     const a=vec(-2.4,-1.7),b=vec(2.4,-1.7),c=vec(-.15,1.9)
     for(const [u,v] of [[a,b],[b,c],[c,a]]){rod(C.sea,u,v,.078);ball(C.cream,u,.11)}
     const start=vec(p.x,p.y,p.back?-2.45:2.45),dir=p.back?Z:Z.negate()
     const hit=new THREE.Ray(start,dir).intersectTriangle(a,b,c,true,vec())
     rod(hit?C.gold:C.red,start,hit||offset(start,dir,4.9),.048)
     ball(C.white,start,.15);if(hit)ball(C.gold,hit,.151)
     d.hit=hit
     d.info=[p.back?'Approach from back':'Approach from front',hit?'Inside triangle':p.back?'Back face rejected':'Outside triangle']
   }else if(key==='slabs'){
     const h=vec(1.35,p.height/2,1.03),start=vec(-3.9,-.15,p.depth),dir=vec(1,p.slope).normalize()
     const result=slabs(start,dir,h)
     cage(d,M(),h,C.mint,.031)
     ball(C.red,start,.15);rod(C.cream,start,offset(start,dir,Math.min(7.8,2.25/Math.max(.001,Math.abs(dir.y)))),.024)
     if(result){
       const [a,b]=result.map(v=>offset(start,dir,v))
       rod(C.gold,a,b,.081);ball(C.gold,a,.12);ball(C.gold,b,.12)
     }
     d.interval=result
     d.info=['Slab intersection',result?result.map(v=>point(v)+' m').join('   →   '):'Empty interval']
   }else if(key==='overlap'){
     const positions=[[-.5,-.4,.33],[1.23,.33,-.87],[-1.28,.8,.93],[1.88,-.4,.18],[-2.25,-.5,-.7],[.55,1.8,.46],[2.65,.85,-.54],[-3.13,.77,.17]]
     const sphere=new THREE.Sphere(o,p.range)
     const result=[]
     for(const arr of positions){
       const point=vec(...arr),selected=p.volume?sphere.intersectsSphere(new THREE.Sphere(point,p.size)):sphere.containsPoint(point)
       result.push(selected);ball(selected?C.gold:C.steel,point,p.size)
     }
     for(const axis of [X,vec(0,1),Z]){
       const base=(axis.x?Z:X).clone().multiplyScalar(p.range)
       const sample=i=>base.clone().applyAxisAngle(axis,i*Math.PI/20)
       for(let i=0;i<40;i++)rod(C.mint,sample(i),sample(i+1),.019)
     }
     d.selected=result.filter(Boolean).length
     d.info=[p.volume?'Test complete spheres':'Test centers',d.selected+' of '+positions.length+' selected']
   }else if(key==='capsule'){
     const source=vec(p.gap,p.height,0),nearest=vec(0,engineLab.clamp(p.height,-1,1),0)
     const distance=source.distanceTo(nearest)-p.radius-.4
     rod(C.sea,vec(0,-1),vec(0,1),p.radius,null,.49)
     for(const y of [-1,1]){ball(C.sea,vec(0,y),p.radius,null,.5);ball(C.cream,vec(0,y),.082)}
     rod(C.steel,vec(0,-1),vec(0,1),.034)
     ball(distance<=0?C.mint:C.red,source,.4)
     rod(C.gold,nearest,source,.05);ball(C.gold,nearest,.099)
     d.distance=distance
     d.info=[distance<=0?'Contact':'Clear','Signed gap    '+point(distance,3)+' m']
   }else{
     d.view=[-.68,.25]
     const eye=vec(-2.42),camera=new THREE.PerspectiveCamera(p.fov,1,.05,30)
     camera.position.copy(eye);camera.lookAt(o);camera.updateMatrixWorld()
     const ray=new THREE.Raycaster()
     ray.setFromCamera(new THREE.Vector2(p.u,p.v),camera)
     const hit=ray.ray.intersectPlane(new THREE.Plane(X,-2.42),vec())
     const screen=ray.ray.intersectPlane(new THREE.Plane(X,1.42),vec())
     const h=Math.tan(p.fov*rad*.5)
     block(C.ink,vec(-2.82),vec(.71,.7,1.02))
     hub(C.steel,vec(-2.46),.29,.34,tilt(90));ball(C.gold,eye,.115)
     cage(d,shift(-1.42,0,0),vec(.014,h,h),C.gold,.02)
     block(C.sea,vec(2.53),vec(.19,4.72,4.72))
     for(const y of [-1,1])for(const z of [-1,1]){
       rod(C.cream,eye,vec(2.42,y*4.84*h,z*4.84*h),.014)
     }
     rod(C.gold,eye,hit,.042);ball(C.red,screen,.073);ball(C.gold,hit,.163)
     d.uv=hit.clone().project(camera)
     d.info=['Cursor    '+p.u+'  /  '+p.v,'Hit Y, Z    '+point(hit.y)+'  /  '+point(hit.z)]
   }
   return d
 }
 return {read,cage,slabs}
})()
