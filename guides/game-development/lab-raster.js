// A target and an intervening shield. Each pass makes one pipeline decision
// visible. The 2D reference uses the same dimensions, tests and layer order.
const rasterBench=(()=>{
 const {field:f,dial,chapter,hud,rad,clamp}=engineLab
 const {floor,round,abs,min,max,sin,cos,hypot}=Math
 const add=chapter(20,'raster','Depth, clipping & masks',fallback)
 const mdn=(method,title)=>['MDN · '+title,'https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/'+method]
 const material=['Three.js · Material write masks and tests','https://threejs.org/docs/pages/Material.html']
 const frustum=['LearnOpenGL · Projection and clipping','https://learnopengl.com/Getting-started/Coordinate-Systems']
 const test=mdn('depthFunc','Depth comparison functions')
 const at=(field,value)=>field.map((v,i)=>i===5?value:v)
 const x=f('x','Shield center',-2,2,.1,.7,'m','Move the teal shield in front of the signal.')
 const w=f('w','Shield width',.8,4,.1,2.1,'m','Vary how much of the target overlaps the shield.')
 const yaw=f('yaw','Tilt',-60,65,5,35,'°','Turn the test panel around its upright axis.')
 const size=f('size','Signal radius',.6,1.3,.05,.95,'m','Change the size of all three markers.')
 const step=f('step','Depth spacing',1,3,.1,2,'m','Distance between consecutive marker centers along the viewing axis.')
 const radius=f('radius','Opening radius',.3,2.3,.1,1.1,'m','Resize the round opening.')
 const offset=f('offset','Opening center',-1.6,1.6,.1,.4,'m','Slide the opening sideways over the signal.')
 const axis=f('axis','Horizontal shift',-1.5,1.5,.1,.4,'m','Move the signal along the rail.')
 const tilt=f('yaw','Tilt',10,72,2,58,'°','Increase the difference in depth between the left and right edges.')
 const tiles=f('tiles','Cells across',2,14,1,6,'','Subdivide the same surface more finely.')
 add('','Depth testing',test,{
   question:'Why does a distant object show through a solid wall?',vague:'Fix the draw order.',
   why:'An earlier pass stores how far away the shield is. Testing the next surface against that depth keeps the distant signal hidden where the two overlap.',
   limit:'A depth test needs a useful stored value. If the first surface never wrote depth, testing later fragments cannot bring its occlusion back.',
   prompt:'Make opaque props hide objects behind them. Preserve their transforms and draw the rear object last. Verify that occlusion survives a change in draw order.',
   note:'WebGL compares the incoming depth against the stored value. This scene uses the ordinary convention in which smaller numbers are nearer. The orange signal is deliberately drawn after the teal shield.',
   experiment:'Pin the test with comparison off. Turn it on and move the shield horizontally. The exposed part of the signal should stay visible.',
   verify:'Reverse submission order for two overlapping opaque meshes and check that the nearest surface wins in both views.',
   fields:[dial('enabled','Test the signal',1,'0 draws it over everything. 1 checks its depth.'),x,w],
   pair:[0,1,'Ignore stored depth','Test stored depth'],cue:'The round signal is behind the upright teal shield. Orbit sideways to check the actual gap between them.'
 })
 add('write','Depth write mask',mdn('depthMask','Depth writes'),{
   why:'Drawing a surface and remembering its depth are separate choices. When the shield writes color alone, the later signal has no record of that obstacle.',
   limit:'Disabling writes on a front surface does not stop that surface testing against earlier geometry. Blended materials often need a different ordering policy.',
   prompt:'Restore depth writes on the opaque occluder. Keep the rear material’s comparison enabled. Check a third draw at a depth between the two.',
   note:'The WebGL depth mask is a write permission. The comparison on the rear signal stays enabled in both takes. Only the shield’s ability to update the depth buffer changes.',
   experiment:'Set the shield center to zero. Disable its depth writes, then increase its width. Compare the signal with the visible teal region on each side.',
   verify:'Read back a diagnostic depth view after drawing the occluder. Confirm that the depth changes only where it covers samples.',
   fields:[dial('enabled','Write shield depth',1,'0 records color alone. 1 also records the distance to the shield.'),at(x,-.6),at(w,1.6)],
   pair:[0,1,'Writes off','Writes on'],cue:'Watch the part of the signal that overlaps teal. The shield is drawn in both versions.'
 })
 add('proxy','Depth-only occluder',material,{
   why:'A hidden proxy can block later geometry by writing depth without writing color. The existing background stays visible through the missing slice of the signal.',
   limit:'The proxy must align with the intended foreground and draw before the objects it should hide. A mismatch looks like a bite taken from a silhouette.',
   prompt:'Occlude virtual objects with an invisible proxy. Preserve the background image and camera alignment. Check the boundary as the view moves.',
   note:'Three.js exposes a color write mask independently of depth writes. Here an opaque teal proxy is switched to depth-only rendering. The small markers on the floor show its outer limits.',
   experiment:'Turn off color writes, then slide the proxy across the target. Verify that the missing region still follows the moving boundaries.',
   verify:'Compare the background color before and after the proxy pass. Depth should change inside its silhouette while every original background pixel remains intact.',
   fields:[dial('proxy','Hide proxy color',1,'0 shows the solid proxy. 1 leaves only its depth footprint.'),at(x,.2),at(w,1.5)],
   pair:[0,1,'Visible shield','Depth only'],cue:'The gold tabs mark the proxy edges. Look at the wall visible where part of the amber target is hidden.'
 })
 add('hidden','Occluded silhouette pass',test,{
   why:'A second draw can accept only fragments behind a nearer obstacle. The bright silhouette marks the concealed portion of an object without recoloring its exposed face.',
   limit:'The greater-than comparison assumes conventional depth. Reversed depth needs the opposite sense. A closed mesh may also need face selection to avoid highlighting its own far side.',
   prompt:'Reveal only the part of a selected target blocked by scenery. Preserve its visible shading. Check it fully visible, fully hidden and crossing a thin edge.',
   note:'WebGL offers greater as well as less comparisons. Here a flat silhouette tests against the front shield before the regular signal is drawn. It never writes depth and therefore cannot hide the visible signal.',
   experiment:'Turn on the hidden pass and move the shield. The gold fill should stop exactly at the teal edge. Slide the shield past the circle.',
   verify:'Use a moving occluder. Check that the reveal vanishes on an unobstructed target and never changes the depth of subsequent geometry.',
   fields:[dial('hidden','Reveal hidden area',1,'0 draws the visible target only. 1 adds a hidden-surface pass.'),x,w],
   pair:[0,1,'Ordinary occlusion','Hidden area highlighted'],cue:'Look for a solid yellow disc segment on the shield. The exposed concentric rings keep their original colors.'
 })
 add('precision','Depth precision and Z-fighting',['NVIDIA · Visualizing depth precision','https://developer.nvidia.com/blog/visualizing-depth-precision/'],{
   why:'Nearby surfaces can round to the same stored depth. The last surface then wins some ties, creating a pattern that crawls as the viewing angle changes.',
   limit:'This shader deliberately rounds projected depth to a selected number of fixed-point bits. These are diagnostic settings, not a readout of your graphics hardware.',
   prompt:'Locate Z-fighting on close parallel surfaces. Preserve camera framing. Compare depth spacing and projection choices, then check a slow move for unstable pixels.',
   note:'Perspective depth is nonlinear. NVIDIA shows why standard projections allocate more precision near the camera. The rear teal plate is drawn second with a less-or-equal test. Teal bands appear only where the two quantized depths tie.',
   experiment:'Start near 12 bits. Decrease the gap and rotate the panel. Raise precision and see whether the orange front remains continuous.',
   verify:'Capture raw depths for both surfaces at several distances. Check the number of depth codes between them and repeat with the camera moving.',
   fields:[f('bits','Depth precision',10,19,1,13,'bits','Quantize both surfaces after projection.'),f('gap','Plate gap',1,12,1,3,'cm','Separate the plates along their local normal.'),yaw],
   pair:[12,18,'12-bit depth','18-bit depth'],cue:'Orange is in front. Look for teal bands appearing through the orange plate, then drag the viewpoint a few degrees.'
 })
 add('offset','Polygon offset',mdn('polygonOffset','Polygon depth offset'),{
   why:'A decal exactly on its support can fail a strict nearer-than test. A small depth offset gives the paint priority without moving the geometry.',
   limit:'Too much bias can bring paint through another surface. Offset sign and useful magnitude depend on depth convention, slope, precision and hardware.',
   prompt:'Give the coplanar marking just enough depth priority to remain visible. Preserve the mesh. Test grazing angles and an object passing just in front of the paint.',
   note:'WebGL adds a slope term and a resolution-dependent term before the comparison. This panel holds the slope factor at zero and switches the constant units from zero to a negative value under ordinary depth.',
   experiment:'Use a strict less test by leaving this example unchanged. Toggle the offset, vary the stripe count and orbit from either side.',
   verify:'Check that the decal remains attached at several angles and disappears behind a real foreground edge. Inspect the result on each target platform.',
   fields:[dial('enabled','Offset the marking',1,'0 gives equal depths. 1 biases the marking toward the camera.'),f('stripes','Paint stripes',2,10,1,6,'','Change the number of diagonal safety marks.'),yaw],
   pair:[0,1,'Equal depths','Offset paint'],cue:'The decal shares every vertex with the teal panel. Look for the diagonal yellow markings when their depth receives priority.'
 })
 add('near','Near clipping plane',frustum,{
   why:'The camera cuts away geometry closer than the near plane. A prop can lose its front before the rest disappears because triangles are clipped at the plane.',
   limit:'Pulling the near plane very close to the eye can spend much of a conventional depth buffer on a small foreground interval. Check distant surfaces too.',
   prompt:'Prevent a foreground prop from being sliced by the near plane. Preserve field of view. Check the closest pose and a distant coplanar detail for artifacts.',
   note:'The projection clips against a plane perpendicular to the view direction. Here the eye starts ten metres from the middle sphere and looks straight along the row’s depth axis. Near and far settings use distance along this axis.',
   experiment:'Set spacing to two and radius to one. Move the near plane from 6 to 10. The nearest sphere begins clipping near 7 and is gone near 9 at the default view.',
   verify:'At the closest required camera pose, test the nearest point of the entire mesh. Confirm that the intended near plane retains it throughout the animation.',
   fields:[f('near','Near plane',5,11,.1,8.2,'m','Clip everything nearer than this view depth.'),size,step],
   pair:[6,8.4,'Near at 6 m','Near at 8.4 m'],cue:'Start at the coral sphere on the left. The plane slices the shell. Orbit to change the view-space distances.'
 })
 add('far','Far clipping plane',frustum,{
   why:'A far plane limits how deep the camera can see. It cuts through surfaces at a shared view depth even when their object centers remain in range.',
   limit:'Switching a whole object off at a distance has different edge behavior. A far plane can leave a sliced silhouette and is not a substitute for a streaming policy.',
   prompt:'Keep the distant landmark completely inside the view volume. Preserve the lens. Test both near and far extents while orbiting the object.',
   note:'The projection has a finite depth interval. The back sphere starts two metres beyond the middle one. Increasing its radius makes the interval in which the sphere is only partly visible wider.',
   experiment:'Vary the far plane through 11 to 13 with a one-metre radius and two-metre spacing. Watch the mint sphere enter a cap at a time.',
   verify:'Move a known sphere across the far boundary. Compare the first visible and fully visible positions with its center depth minus and plus its radius.',
   fields:[f('far','Far plane',9,16,.1,11.4,'m','Clip geometry farther than this distance along the viewing direction.'),size,step],
   pair:[10.8,13.4,'Short view volume','Long view volume'],cue:'The mint sphere is farthest from the camera at the starting angle. Compare its visible contour with the nearer two.'
 })
 add('section','Material clipping plane',material,{
   why:'A plane can hide one side of selected materials while leaving the rest of the world intact. The section opens a view into the nested shells.',
   limit:'Discarding fragments does not build a cut surface or change collision. A solid engineering section needs separate caps and a policy for shadows.',
   prompt:'Add an inspection cut to the outer housing. Preserve internal components and physics. Move and rotate the plane to verify that only the housing clips.',
   note:'Three.js supports per-material clipping planes in world coordinates. The shader removes the negative half-space of the plane. The amber core here has no clipping plane.',
   experiment:'Pin the intact sphere, slide the plane across its center and turn the cut. The inner core should appear without being sliced itself.',
   verify:'Move the camera while the plane stays fixed in world coordinates. Check material selection, exposed faces and shadow behavior separately.',
   fields:[f('cut','Plane offset',-2,2,.05,.2,'m','Positive offsets remove more of the outer shell.'),f('angle','Plane angle',-75,75,5,20,'°','Rotate the boundary in the front plane.'),f('core','Core radius',.4,1.45,.05,1,'m','Size the untouched amber core.')],
   pair:[-2,.35,'Complete shell','Cutaway'],cue:'Trace the straight cut across the teal sphere. The amber core stays whole. Tilt the view to inspect the open shell.'
 })
 add('faces','Back-face culling',mdn('cullFace','Triangle face culling'),{
   why:'A single-sided surface disappears when you see its back. Inside an open tube that can remove the far wall, even though its triangles are present.',
   limit:'Rendering both sides costs more and can hide reversed geometry. A thin double-sided surface still lacks the thickness of a solid pipe.',
   prompt:'Show the inside of a one-sided shell where needed. Keep opaque closed meshes culled. Check both ends of the tube and the lighting on its inner wall.',
   note:'A face culling rule rejects triangles with the selected facing. The test tube has outward winding and open ends. Two-sided rendering retains the back faces on the far side.',
   experiment:'Turn the tube sideways enough to see into one end. Switch the inner surface off and on while looking through the near opening.',
   verify:'Inspect the same triangles from inside and outside. Check winding before opting into a two-sided material.',
   fields:[dial('both','Show both sides',1,'0 discards back faces. 1 keeps the two orientations.'),f('lean','Axis tilt',15,78,3,51,'°','Tip the opening toward the camera.'),f('length','Tube length',1,3.8,.2,2.4,'m','Pull the open ends apart.')],
   pair:[0,1,'Outside only','Inner wall visible'],cue:'Look just inside the golden rim. With back faces culled, the rear half of the tube can show the wall behind it.'
 })
 add('winding','Triangle winding',['LearnOpenGL · Face culling and winding','https://learnopengl.com/Advanced-OpenGL/Face-culling'],{
   why:'The order of the three projected vertices determines which way a triangle faces. Swap two vertices and a previously visible triangle can become a hole.',
   limit:'A mirrored transform or a different graphics convention can reverse the test. Changing shading normals alone does not repair how the vertices are ordered.',
   prompt:'Repair inconsistent triangle winding. Preserve vertex positions and material sidedness. Check the same mesh from both sides with culling enabled.',
   note:'The two triangles in each tile share a diagonal. The right half of each tile reverses its vertex order in the damaged mesh. The rasterizer rejects only back-facing triangles.',
   experiment:'Reverse one triangle in every tile, then rotate the panel. The diagonal gaps should remain attached to the same corners.',
   verify:'Check signed projected areas under the engine’s winding convention. Inspect mirrored instances as well as the original mesh.',
   fields:[dial('repair','Consistent winding',1,'0 reverses one triangle of each pair. 1 uses the same order throughout.'),tiles,yaw],
   pair:[0,1,'Reversed triangles','Consistent faces'],cue:'The dark triangles are missing faces. Look through the holes as you orbit the tile grid.'
 })
 add('stencil','Stencil mask',['Microsoft · Stencil masks and drawing passes','https://learn.microsoft.com/en-us/windows/uwp/graphics-concepts/stencil-buffers'],{
   why:'A first draw marks samples inside an opening. A second draw checks those marks so the signal appears only within the round aperture.',
   limit:'A stencil mask is a screen-space decision. It does not create another camera view, move geometry or solve the depth relationships of a portal.',
   prompt:'Confine the reveal to the projected aperture. Preserve the surrounding scene and clear the mask before the next view. Verify a moving boundary.',
   note:'Stencil operations can store a small integer per sample. This example writes one inside the aperture without writing color or depth. The signal then passes only where that value equals one.',
   experiment:'Pin the unrestricted target. Enable the stencil, change the radius and slide the yellow ring off center. Look for fragments escaping the ring.',
   verify:'Test overlapping and disjoint mask positions. Check the pixels outside the aperture against a frame without the reveal pass.',
   fields:[dial('mask','Use stencil',1,'0 ignores the aperture. 1 draws only inside it.'),radius,offset],
   pair:[0,1,'Full target','Stencil aperture'],cue:'Watch the part of the amber target outside the ring disappear. The wall behind it stays in place.'
 })
 add('outline','Stencil outline',['LearnOpenGL · Outlining with a stencil pass','https://learnopengl.com/Advanced-OpenGL/Stencil-testing'],{
   why:'Marking the original silhouette lets a larger copy draw only outside it. The center keeps its detail while the exposed ring reads as a selection outline.',
   limit:'Scaling around one origin changes the apparent width on uneven shapes and at different distances. A screen-space edge method may suit a fixed pixel width better.',
   prompt:'Outline the selected mesh with a stencil exclusion pass. Preserve interior shading. Verify occlusion and outline thickness near and far.',
   note:'LearnOpenGL demonstrates recording a silhouette and rejecting its interior on a scaled second draw. This circular signal uses a larger flat disc as the shell. Its expanded radius is measured in world space.',
   experiment:'Increase the outline width, then switch the exclusion test off. The larger disc covers the detail when it can write inside the original silhouette.',
   verify:'Compare the interior before and after the outline pass. Check that the added color appears only outside the original target and follows its motion.',
   fields:[dial('mask','Exclude interior',1,'0 draws the full larger silhouette. 1 rejects original signal samples.'),f('line','Expansion',.04,.5,.02,.22,'m','Add this radius before rejecting the marked area.'),axis],
   pair:[0,1,'Unmasked shell','Exterior outline'],cue:'Look for a mint edge around the signal. Switch off interior exclusion to see the shape used for the second pass.'
 })
 add('scissor','Scissor test',mdn('scissor','Drawing inside a screen rectangle'),{
   why:'The scissor test limits a draw to a rectangular part of the framebuffer. The camera and projected size stay unchanged when you crop the signal.',
   limit:'A screen rectangle cannot follow an irregular object outline. Vertex work may still run outside it, and the pixel coordinates must match the drawing buffer.',
   prompt:'Restrict the second pass to its exact screen rectangle. Preserve projection and scale. Confirm no writes escape the region after a resize.',
   note:'WebGL locates its scissor box from the lower-left corner. The full view here is 800 by 540 drawing-buffer pixels. A fixed pass draws the background first and only the signal uses the scissor.',
   experiment:'Move the crop across the target and orbit the scene. The gold rectangle stays aligned to the screen while the target moves underneath.',
   verify:'Compare the projected size inside the crop with the full draw. Test the screen corners and verify that the next pass restores the full buffer.',
   fields:[f('crop','Crop width',50,670,10,220,'px','Limit drawing to these horizontal pixels.'),f('center','Crop center X',260,540,10,380,'px','Shift the center in drawing-buffer pixels.'),f('height','Crop height',80,460,10,240,'px','Limit drawing vertically around the screen center.')],
   pair:[620,180,'Wide rectangle','Narrow rectangle'],cue:'The rectangle changes how much of the target is drawn. Check that the ring spacing inside it stays fixed.'
 })
 add('perspective','Perspective-correct interpolation',['Scratchapixel · Perspective-correct attributes','https://www.scratchapixel.com/lessons/3d-basic-rendering/rasterization-practical-implementation/perspective-correct-interpolation-vertex-attributes.html'],{
   why:'A tile farther from the eye should occupy fewer pixels. Weighting texture coordinates by reciprocal clip distance restores the correct spacing across a tilted surface.',
   limit:'Perspective correction cannot remove aliasing when far checks become smaller than a pixel. Too little tessellation can also make an intended curved shape look flat.',
   prompt:'Interpolate UVs with perspective correction. Keep the two-triangle panel and the same projection. Rotate it and check straight grid lines across the diagonal.',
   note:'Affine interpolation averages projected vertex attributes directly. Perspective interpolation divides a weighted attribute-over-W sum by a weighted reciprocal-W sum. The shader can undo the usual correction to expose the affine error.',
   experiment:'Compare the two versions at a steep tilt. Trace a line across the diagonal and then turn the board nearly face-on.',
   verify:'Check projected grid intersections against known points on the plane. The diagonal should introduce no visible bend and the two methods should converge at equal depth.',
   fields:[dial('correct','Correct for depth',1,'0 interpolates across the screen. 1 uses reciprocal depth.'),tilt,tiles],
   pair:[0,1,'Screen-linear UV','Perspective correct'],cue:'Trace a horizontal cream line across the hidden diagonal. The far end should narrow without a kink.'
 })
 add('barycentric','Barycentric wireframe',['Wunk · Wireframes with fragment barycentrics','https://wunkolo.github.io/post/2022/07/gl_ext_fragment_shader_barycentric-wireframe/'],{
   why:'Three weights locate a sample inside a triangle. At an edge, the weight of the opposite vertex reaches zero. The shader colors a narrow band near each edge.',
   limit:'A weight threshold alone gives different pixel widths on different triangles. Here the shader estimates the rate of change on screen. Internal triangulation diagonals remain visible.',
   prompt:'Display triangle edges with barycentric weights and pixel-aware widths. Preserve the filled surface. Check tiny and oblique triangles for disappearing interiors.',
   note:'The shader assigns the three unit basis vectors to the triangle corners and interpolates them. Screen derivatives convert each coordinate into an approximate edge distance. The display smooths the edge transition over one derivative interval.',
   experiment:'Change the subdivision count and pin the thin wireframe. Increase the width. Locate triangles where the colored bands meet in the center.',
   verify:'Check the three corner weights and the opposite edges. Compare apparent line thickness on large and small projected triangles at the same target width.',
   fields:[f('line','Edge band',.25,4,.25,1.25,'px','Approximate width inward from each triangle edge.'),tiles,yaw],
   pair:[.5,3,'Fine mesh lines','Wide edge bands'],cue:'Find the diagonals inside the square cells. Each diagonal belongs to two triangles, each with its own inward edge band.'
 })
 const scale=270/Math.tan(20*rad)
 const pick=(key,p)=>{
   switch(key){
     case '':return ['Signal depth test',p.enabled?'Enabled':'Disabled']
     case 'write':return ['Shield depth write',p.enabled?'Enabled':'Disabled']
     case 'proxy':return ['Shield output',p.proxy?'Depth only':'Color and depth']
     case 'hidden':return ['Occluded part',p.hidden?'Highlight behind shield':'Hidden']
     case 'precision':return [p.bits+'-bit depth','Surface gap    '+p.gap+' cm']
     case 'offset':return ['Strictly nearer',p.enabled?'Bias    −8 units':'No offset']
     case 'near':return ['Near clipping plane',p.near+' m']
     case 'far':return ['Far clipping plane',p.far+' m']
     case 'section':return ['Shell cut    '+p.cut+' m','Core radius    '+p.core+' m']
     case 'faces':return [p.both?'Two-sided shell':'Back faces culled','Tilt    '+p.lean+'°']
     case 'winding':return [p.repair?'Consistent order':'Mixed winding',p.tiles*p.tiles*(p.repair?2:1)+' front triangles']
     case 'stencil':return [p.mask?'Read stencil 1':'No mask','Aperture    '+p.radius+' m']
     case 'outline':return [p.mask?'Reject stencil 1':'No exclusion','Expansion    '+p.line+' m']
     case 'scissor':return ['Drawing buffer    800 × 540',p.crop+' × '+p.height+' px']
     case 'perspective':return [p.correct?'Perspective correct':'Affine coordinates','Tilt    '+p.yaw+'°']
     case 'barycentric':return ['Triangle edges',p.tiles*p.tiles*2+' triangles']
   }
 }
 function caption(c,key,p){
   if(key==='scissor'){
     c.strokeStyle='#ffcb6d';c.lineWidth=3
     c.strokeRect(p.center-p.crop/2,270-p.height/2,p.crop,p.height)
   }
   hud(c,...pick(key,p))
 }
 function depth(z,bits){
   const code=2**bits-1
   return round(250*(z-.05)/((250-.05)*z)*code)
 }
 function fallback(c,key,p){
   const ink='#143e4f',teal='#0d8a88',gold='#ffd168',red='#f4693a',mint='#99edd4'
   const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const disc=(color,x,y,r,s=r)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,s,0,0,2*Math.PI);c.fill()}
   const target=(x=400,r=146)=>{
     for(const [f,color] of [[1,red],[.83,ink],[.68,gold],[.54,red],[.3,ink],[.13,gold]])disc(color,x,270,r*f)
   }
   rect('#284958',0,0,800,540)
   for(let j=0;j<800;j+=44)rect('#214251',j,0,5,540)
   if(['','write','proxy','hidden'].includes(key)){
     const start=400+(p.x-p.w/2)*80,width=p.w*80
     if(!p.enabled&&key!=='proxy'&&key!=='hidden'){
       rect(teal,start,95,width,350);target()
     }else{
       target()
       if(p.proxy){
         rect('#284958',start,95,width,350)
         for(let j=0;j<800;j+=44){
           const a=max(start,j),b=min(start+width,j+5)
           if(a<b)rect('#214251',a,95,b-a,350)
         }
       }else rect(teal,start,95,width,350)
       if(p.hidden){
         c.save();c.beginPath();c.rect(start,95,width,350);c.clip();disc(gold,400,270,146);c.restore()
       }
     }
     for(const x of [start,start+width])rect(gold,x-5,452,10,14)
   }else if(key==='near'||key==='far'){
     for(let i=1;i>=-1;i--){
       const z=10+i*p.step,d=clamp(z,p.near??0,p.far??100)-z
       if(abs(d)<p.size){
         const r=Math.sqrt(p.size*p.size-d*d)*scale/z
         disc([red,gold,mint][i+1],400+i*2.7*scale/z,270,r)
       }
     }
   }else if(key==='section'){
     disc(gold,400,270,p.core*74)
     c.save();c.translate(400,270);c.rotate(-p.angle*rad)
     c.beginPath();c.rect(p.cut*74,-148,292,296);c.clip();disc(teal,0,0,148);c.restore()
   }else if(key==='faces'){
     const dy=37*p.length*cos(p.lean*rad),r=117*sin(p.lean*rad)
     disc(gold,400,270-dy,120,r+4);disc(ink,400,270-dy,117,r)
     rect(teal,283,270-dy,234,2*dy)
     disc(gold,400,270+dy,120,r+4);disc(p.both?ink:'#284958',400,270+dy,117,r)
     if(p.both){c.save();c.clip();disc('#284958',400,270-dy,117,r);c.restore()}
   }else if(key==='stencil'){
     disc(gold,400+p.offset*78,270,p.radius*78+5)
     disc('#284958',400+p.offset*78,270,p.radius*78)
     c.save();if(p.mask)c.clip();target();c.restore()
   }else if(key==='outline'){
     disc(mint,400+p.axis*74,270,146+p.line*74)
     if(p.mask)target(400+p.axis*74)
   }else if(key==='scissor'){
     c.save();c.beginPath();c.rect(p.center-p.crop/2,270-p.height/2,p.crop,p.height);c.clip();target();c.restore()
   }else{
     // Invert the tilted board projection, one column at a time.
     const h=2.24,w=3.65,theta=rad*p.yaw
     const panel=c.createImageData(800,480),b=panel.data
     for(let i=0;i<800;i++){
       const sx=(i+.5-400)/scale,local=sx*10/(cos(theta)-sx*sin(theta))
       if(abs(local)>w)continue
       const z=10+local*sin(theta),u=.5+local/(2*w)
       const affine=u*(10+w*sin(theta))/z
       const depthFront=depth(z,p.bits||16),depthBack=depth(z+((p.gap||0)/100)/(cos(theta)-sx*sin(theta)),p.bits||16)
       for(let j=0;j<480;j++){
         const v=.5+(270-j-.5)*z/(scale*2*h)
         if(v<0||v>1)continue
         let rgb=0x168583
         if(key==='precision')rgb=depthFront===depthBack?0x138585:0xf16a36
         if(key==='offset'&&p.enabled&&((u+.3*v)*p.stripes%1)<.45)rgb=0xffcc54
         const a=(u*p.tiles)%1,d=(v*p.tiles)%1
         if(key==='winding'){
           if(a+d>1&&!p.repair)continue
           rgb=a+d>1?0xffbe55:0x078880
         }
         if(key==='barycentric'){
           const pad=(p.line+.5)*p.tiles/340
           if(min(a,1-a,d,1-d,abs(1-a-d))<pad)rgb=0xffda76
         }
         if(key==='perspective'){
           const k=p.correct?u:affine,l=p.correct?v:u+v<1?v*(10-w*sin(theta))/z:1-(1-v)*(10+w*sin(theta))/z
           if(((k*p.tiles)%1)<.07||((l*p.tiles)%1)<.07)rgb=0xffe6ae
           else if((floor(l*p.tiles)+floor(k*p.tiles))%2)rgb=0x1d4554
         }
         const ix=4*(j*800+i);b[ix]=rgb>>16;b[ix+1]=(rgb>>8)&255;b[ix+2]=rgb&255;b[ix+3]=255
       }
     }
     // putImageData replaces transparent pixels too. Preserve a visible matte.
     for(let i=0;i<b.length;i+=4)if(!b[i+3]){b[i]=40;b[i+1]=73;b[i+2]=88;b[i+3]=255}
     c.putImageData(panel,0,0)
   }
   caption(c,key,p)
 }
 return {caption,depth}
})()
