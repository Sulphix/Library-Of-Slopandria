// Shared workbench shell. Every variant owns its own explanation, prompt
// and verification, while a chapter shares a fixture and research note.
(() => {
  'use strict';
  const M=window.meshLab;
  window.atlas({
    title:'3D modeling & topology',animated:true,chapters:[],
    description:'Drag to orbit a real polygon mesh. Inspect its edges, shaded surface and boundaries. Use the same angle to compare two construction methods.',
    scope:'Original instructional models in arbitrary units. The count names refer to indexed polygons and their edges. Tris counts the triangles needed to fan-fill those polygons. The orthographic software renderer uses a depth buffer, with one surface normal per polygon or interpolated corner normals in shading studies. These examples demonstrate geometric principles. The sources describe related methods and the behavior of particular tools.',
    paint:M.render,setup:M.turntable
  });
  const g=window.guide;
  g.motion=item=>!!item.motion;
  g.timeline=item=>item.motion?{step:1/60,length:4,
    label:n=>(n/60).toFixed(2)+' s · '+Math.round(M.phase(n/60)*100)+'% pose'}:null;
  const blender=(label,path,release='latest')=>['Blender · '+label,'https://docs.blender.org/manual/en/'+release+'/modeling/'+path+'.html'];
  const rhino=(label,id)=>['Rhino · '+label,'https://docs.mcneel.com/rhino/8/help/en-us/commands/'+id+'.htm'];
  const refs={
    primitives:blender('Mesh primitives','meshes/primitives'),
    structure:blender('Mesh structure','meshes/structure','5.2'),
    loops:blender('Loops, rings and borders','meshes/selecting/loops','5.2'),
    paths:blender('Shortest paths and linked selection','meshes/selecting/linked'),
    extrude:blender('Extrude faces','meshes/editing/face/extrude_faces'),
    inset:blender('Inset borders and depth','meshes/editing/face/inset_faces','5.0'),
    grid:blender('Grid fill','meshes/editing/face/grid_fill'),
    bridge:blender('Bridging edge loops','meshes/editing/edge/bridge_edge_loops','5.2'),
    cut:blender('Loop cut and slide','meshes/editing/edge/loopcut_slide','5.0'),
    subd:['OpenSubdiv · Subdivision, creases and irregular vertices','https://opensubdiv.org/docs/subdivision_surfaces.html'],
    cubeSphere:['Jasper Flick · Cube sphere mappings','https://catlikecoding.com/unity/tutorials/procedural-meshes/cube-sphere/']
  };
  const study=({model,group,question,selector,choices,defaults,controls,sources,heading,evidence,experiment,rows,pair,motion=false,start})=>{
    if(!M.models[model])throw Error('Missing model '+model);
    const topics=g.series({group,question,selector,choices,start,defaults,controls,heading,evidence,experiment,pair,
      links:sources.map(s=>typeof s==='string'?refs[s]:s),
      rows:rows.map(([id,title,why,limit,watch,request,check,tags])=>[id,title,why,limit,watch,request,tags])});
    topics.forEach((s,i)=>Object.assign(s,{model,build:M.models[model],verify:rows[i][6],motion}));
  };
  Object.assign(M,{blender,rhino,refs,lesson:study});

  study({
    model:'sphere',group:'Round forms',question:'Why does my sphere pinch near the top?',selector:'Construction',
    choices:['Latitude rings','Icosahedron','Radial cube','Redistributed cube'],defaults:[2,100],
    controls:['Detail/1 3//Each step increases sampling on the original seed.','Vertical scale/65 125 5/%/Stretch after projection. Use 100% for a sphere.'],
    sources:['primitives','cubeSphere','subd'],heading:'Where do the faces gather?',
    evidence:'Latitude rings end at two shared vertices. Subdividing an icosahedron spreads irregular junctions over the surface. The two cube versions use the same connectivity. They differ in how the six grids map onto a sphere. Gold points mark unusual junctions for each layout. The ratio uses projected polygon areas at this resolution. Different seeds have different face budgets.',
    experiment:'Set Vertical scale to 100%. Compare the two cube methods at Detail 3. Their face counts match. Watch the size of the corner faces and the area ratio. Switch to Top to compare the latitude pole.',
    pair:['radial-cube','cube-sphere','Radial vs redistributed cube','Check the corner faces and the displayed area ratio at the same detail level.'],
    rows:[
      ['uv-sphere','UV sphere','Each ring has the same number of columns. Those columns squeeze together as the rings shrink toward the poles.',
        'Small polar triangles can pinch during deformation. A latitude layout can still suit a globe or a lathed part.',
        'Choose Top and count how many spokes meet the central gold point.',
        'Build the round form from latitude rings with shared pole vertices. Keep its radius and vertical axis.',
        'Inspect both poles and the equator. Confirm a single joined tip at each end and no split meridian.','latitude longitude sphere topology'],
      ['ico-sphere','Icosphere','Splitting each triangle into four and projecting its midpoints back to the sphere spreads detail around twelve five-way junctions.',
        'The triangles vary in area. They also interrupt the long, paired edge paths available on a quad grid.',
        'Find a gold junction and count its five edges. Step Detail up once.',
        'Use an icosahedron as the seed. Share edge midpoints on each split and preserve the original radius.',
        'Each refinement should multiply triangle count by four. Check for twelve degree-five vertices and no holes.'],
      ['radial-cube','Radial cube sphere','A cube supplies six square grids. Projecting each point outward from the center makes their shared borders meet on a sphere.',
        'The corners have more samples per unit area. Equal grid spacing on the cube changes during projection.',
        'Compare a face in the center of a panel with one beside a gold corner.',
        'Project a welded cube grid onto a sphere along radial directions. Preserve the six panel layouts.',
        'Check the radius before stretching, continuity at all cube edges and face sizes near the eight corners.'],
      ['cube-sphere','Redistributed cube sphere','Adjusting each coordinate using the other two spreads the cube samples more evenly over the sphere.',
        'The mapping still leaves eight three-way junctions. More even spacing does not guarantee equal face area.',
        'Compare the area ratio against Radial cube at the same detail.',
        'Redistribute a cube sphere’s samples for more even coverage. Preserve its grid connectivity, radius and face count.',
        'Measure the largest and smallest face areas before and after mapping. Inspect shared edges for cracks.']
    ]
  });
  study({
    model:'element',group:'Mesh components',question:'Why does moving one point pull the surrounding surface?',selector:'Selected element',
    defaults:[90,4],controls:['Lift/20 130 5/ hundredths/Move the selected points toward the front of the plate.','Column/1 6//Move along the same row of cells.'],
    sources:['structure'],heading:'One position can belong to several polygons',
    evidence:'A vertex stores a position. An edge joins two vertices. A face uses an ordered boundary of edges. Moving any selected element moves its constituent vertices. Adjacent polygons use those same positions, so they change too. Twisted quads in this study are filled along a consistent diagonal.',
    experiment:'Switch between point, edge and face at the same lift. Check the counts below the viewport. No geometry has been added. Orbit toward the end of the plate to see the ridge.',
    rows:[
      ['vertex-edit','Vertex edit','A single moved point makes a peak because all connected faces still share its position.',
        'A sharp rise can fold neighboring polygons or make an ambiguous nonplanar face.',
        'Trace four wires away from the single gold point.',
        'Lift one shared vertex in the panel. Keep every other position and the original face list.',
        'Inspect adjacent faces from the side. Confirm the point stays joined and the vertex count stays fixed.'],
      ['edge-edit','Edge edit','Moving both endpoints by the same amount translates an edge. Neighboring faces form a short ridge.',
        'A two-point edit can still warp the faces at either end of the ridge.',
        'Follow the gold segment between the two elevated points.',
        'Raise the selected edge as a unit. Preserve its length, orientation and surrounding connectivity.',
        'Compare both endpoint offsets. Inspect the ridge ends for folds and check that no new boundary formed.'],
      ['face-edit','Face translation','Moving all four corners lifts a small flat patch while its neighbors stretch to meet it.',
        'The stretched sides borrow existing faces. A separate vertical wall needs new geometry.',
        'Look at the four lifted corners and the sloped faces immediately outside them.',
        'Translate the selected quad as a rigid patch. Keep the surrounding vertices fixed.',
        'Check that the face stays flat and the polygon count stays unchanged. Inspect the adjoining slopes.']
    ]
  });
  study({
    model:'select',group:'Following edges',question:'How do I select a row around a curved surface?',selector:'Selection',
    defaults:[16,76],controls:['Sides/10 26 2//Set the number of segments around the vessel.','Neck radius/44 108 4/ hundredths/Change the path lengths near the shoulder.'],
    sources:['loops','paths'],heading:'Following connections instead of screen direction',
    evidence:'On a regular quad strip, an edge loop continues through a vertex. An edge ring crosses each quad to its opposite edge. Borders follow one-face edges. The shortest route here minimizes total 3D edge length using Dijkstra’s algorithm. The endpoint positions are selected by fractional column indices.',
    experiment:'Choose X-ray and compare loop and ring. Both selections can have the same count while sharing no edges. Increase Sides and check where the shortest path changes direction.',
    rows:[
      ['edge-loop','Edge loop','Following connected edges through regular four-way junctions picks a continuous line around the vessel.',
        'At a pole or branch the next edge may be ambiguous. A loop can stop before it closes.',
        'The gold edges touch end to end around the broad shoulder.',
        'Find a continuous shoulder loop for a profile edit. Keep the surrounding rings unchanged.',
        'Walk the selected edges back to the start. Check for a single closed cycle and no accidental branch.'],
      ['edge-ring','Edge ring','Crossing each quad to the opposite edge selects a band of separate struts. These can all be split at the same fraction.',
        'A triangle has no opposite edge. The same selection rule cannot continue through that face.',
        'Compare the gold struts with the dark horizontal edges between them.',
        'Select opposite edges across the quad strip for a consistent cut. Preserve the strip boundaries.',
        'Confirm each traversed face has two opposite selected sides and no diagonal shortcuts.'],
      ['open-border','Boundary loop','An opening has edges with only one incident face. Following that chain isolates the mouth of the vessel.',
        'Extra holes and unjoined seams can also present as borders. Inspect the intended opening before filling.',
        'Look through the gold rim. Change to Check borders to confirm the same selection.',
        'Isolate the open mouth by testing edge incidence. Keep the capped base and side walls intact.',
        'Verify the selected edges each have one incident face and join into one closed rim.'],
      ['mesh-path','Shortest edge path','Every edge has a length. Adding those lengths lets the path trade fewer steps for a shorter trip along the mesh.',
        'An edge route is constrained to the wire network. A free route over the surface could cut across faces.',
        'Find the two gold endpoints and compare the reported distance as the neck changes.',
        'Trace a minimum-length route along existing edges between two anchor vertices. Preserve all geometry.',
        'Sum the edge lengths and compare against an independent shortest-path calculation. Check that the endpoints match.']
    ]
  });
  study({
    model:'pull',group:'Building from a face',question:'How can I build a raised block without stretching the original sides?',selector:'Pull',
    defaults:[117,97],controls:['Rise/30 180 3/ hundredths/Move the new cap along vertical Y.','Base half-width/62 132 5/ hundredths/Keep this fixed between edits.'],
    sources:['extrude','structure'],heading:'Create side walls and then shape the new cap',
    evidence:'Extruding the top polygon replaces it with a displaced cap and a boundary strip. Each example uses the same four new points. A further offset, scale or turn changes where they land. This model uses a rectangular top and a single band of connecting walls.',
    experiment:'Choose Front. Verify that every method keeps the original shoulder at the same height. Use Top to spot a sideways offset, a smaller cap or a rotated outline.',
    rows:[
      ['extrude-face','Face extrusion','Pulling a new copy of the top outward creates four connecting walls. The lower block keeps its original corners.',
        'An extrusion left at zero distance can create collapsed faces and duplicate positions.',
        'The gold cap moves. The horizontal shoulder under the darker band stays put.',
        'Extend the top face along its normal and connect the perimeter. Preserve the base and original shoulder.',
        'Confirm four new vertices, four lateral quads and one exterior cap with no hidden divider.'],
      ['offset-extrude','Offset extrusion','Moving the cap sideways as it rises creates a lean while keeping the top parallel to the base.',
        'A long sideways offset can make a very thin wall in projection or collide with nearby parts.',
        'Choose Front and compare the center of the cap with the base center.',
        'Extrude along a fixed oblique direction. Preserve the cap size and base footprint.',
        'Measure the sideways and vertical offsets separately. Check that corresponding edges remain parallel.'],
      ['tapered-extrude','Tapered extrusion','Shrinking the new cap about its center inclines all four side walls inward.',
        'Collapsing the cap almost to a point leaves narrow faces. A true peak is often cleaner as one shared vertex.',
        'Use Top to see the even gap between the cap and shoulder.',
        'Taper the raised section about its center while preserving its height and the original bottom outline.',
        'Compare both cap dimensions to the specified scale. Check the centerline and the four sloping sides.'],
      ['rotated-extrude','Rotated extrusion','Turning the cap changes the correspondence between upper and lower corners. The connecting strip twists.',
        'One band can leave warped quads. Add intermediate rings for a larger turn or a smoother silhouette.',
        'Choose Top and inspect the thirty-degree turn. Orbit to see the connecting strip.',
        'Rotate the extruded cap about the central axis while retaining its size and vertical offset.',
        'Inspect the triangulated side faces and check that the cap has turned without stretching or changing height.']
    ]
  });
})();
