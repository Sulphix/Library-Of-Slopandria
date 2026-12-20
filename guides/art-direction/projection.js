// The studio changes the 3D projection matrix. The small inset shows three
// world-unit vectors measured from that very matrix after the latest orbit.
(() => {
  const sources={
    camera:['Three.js · Orthographic camera','https://threejs.org/manual/pages/cameras.html'],
    axon:['Brown University · Axonometric projections','https://cs.brown.edu/stc/summer/viewing_history/viewing_history_19.html'],
    angles:['De Anza College · Pictorial projections (PDF)','https://www.deanza.edu/dmt/documents/books/egd_lamit/EGD_Chapter_13.pdf#page=5'],
    oblique:['Drexel University · Cabinet and cavalier projection (PDF)','https://www.cs.drexel.edu/~deb39/Classes/CS430/Lectures/L-12_Intro3DViewing.pdf#page=19'],
    plan:['Columbia GSAPP · Preserving a plan or elevation','https://smorgasbord.cdp.arch.columbia.edu/modules/13-arch-drawing/13-2_projection/']
  };
  const shader=`
    float r=res.y*.094;
    vec2 p=q-vec2(1.33*r,1.31*r);
    float ring=length(p)/r;
    vec3 b=mix(c,#0b2232,.91*(1.-smoothstep(1.12,1.18,ring)));
    for(int i=0;i<3;i++){
      vec2 d=artAxes[i].xy*r;
      float t=clamp(dot(p,d)/max(.001,dot(d,d)),0.,1.);
      float line=length(p-t*d);
      vec2 f=abs(p-d);
      float cap=i==0?length(f):i==1?max(f.x,f.y):.76*(f.x+f.y);
      float width=max(1.15,r*.032);
      float stroke=min(line-width,cap-2.56*width);
      vec3 ink=i==0?#ff8d78:i==1?#95eca5:#7bcafa;
      b=mix(b,ink,1.-smoothstep(-.6,.6,stroke));
    }
    return mix(b,#fff9d6,1.-smoothstep(1.4,2.4,length(p)));
  `;
  const size=['View scale',50,'Enlarge the drawing without converging parallel edges.'];
  const corner=['Visible corner',0,'Move between four diagonal views of the island.'];
  const shear=['Depth angle',50,'Swing the receding direction from shallow to steep.'];
  const roll=['Roll',50,'Rotate the drawing within its picture plane.'];
  const reset=' Begin at Reset view. The camera controls can take this example away from the named construction.';
  addArtStudies('Projection drawing',sources,[
    ['orthographic','Orthographic view','camera axon',
      'Parallel sight lines keep the projected size of a face independent of its distance. Objects far apart can be compared without perspective shrinking the farther one.',
      'Compare the nearby boat and the distant shoreline with Natural daylight. Zoom and look for the lack of perspective convergence.',
      'Removing size change removes one clue to depth. The angle of a plane can still shorten its apparent length, so a tilted face is not automatically measurable.',
      'Use an orthographic camera for a scale comparison. Preserve the subject and framing center. Verify equal parallel test edges appear equally long at different distances.',
      [['View direction',50,'Orbit horizontally about the subject.'],['View elevation',26,'Look farther down on the island.'],size],shader,
      'An orthographic camera uses a parallel projection. This study changes the lens used to render the scene. The inset shows three equal world units on the X, Y and Z axes after projection. A face parallel to the image plane has scale one.',
      'Pin Natural daylight. Switch to Orthographic view at the same orbit and compare the width of the far cloud field against the tower. Change View scale without changing the angle.',
      'Compare two equal front-parallel bars at different depths and verify equal screen lengths. Repeat with a tilted bar to separate foreshortening from perspective.'],
    ['isometric','Isometric projection','axon angles',
      'Looking equally along three coordinate directions makes an equal unit on each axis project to the same length. The three rays in the inset are equally spaced at the starting corner.',
      'Check the three lengths below the scene. Change View scale and Roll without orbiting. The projected lengths should remain equal.',
      'Equal scaling applies along the three principal axes. Other directions can shorten differently.'+reset,
      'Use a true isometric projection and preserve the original world dimensions. Verify the three principal unit vectors have equal projected lengths and meet at the expected angles.',
      [corner,roll,size],shader,
      'Brown University distinguishes isometric views by equal scale along the three axes. Looking down a cube diagonal places the camera at 45 degrees in plan and roughly 35.264 degrees above horizontal. One projected world unit is then √(2/3), about 0.816 of a front-facing unit.',
      'Use Reset view and Reset. Compare the three lengths and turn Roll. Now orbit one step using an arrow key and see which equalities disappear.',
      'With a cube and the default corner, check projected unit lengths are √(2/3) of a front-facing unit. Confirm the three positive rays are 120 degrees apart.'],
    ['dimetric','Dimetric projection','axon angles',
      'Two axes share a scale while the third looks longer or shorter. A lower view can make the vertical walls more prominent without changing the symmetry of the ground grid.',
      'Inspect the paired X and Z scales. At the starting elevation a ground diagonal rises about one unit for two across the screen.',
      'At one special elevation all three directions become equal. The name describes the projected lengths, independent of how the image is labeled.'+reset,
      'Use parallel projection with matching horizontal axis scales and a distinct vertical scale. Verify the slope of a ground grid and compare the unit lengths numerically.',
      [corner,['Elevation',50,'At 50 percent use 30 degrees of elevation and a two-to-one ground slope.'],size],shader,
      'A dimetric projection has two equal scales. With a 45-degree diagonal view in plan, the projected slope of each ground axis is the sine of the elevation. The default 30 degrees gives a slope of one half. This is a geometric result for this camera setup.',
      'Pin Isometric projection and switch to Dimetric projection. Compare the slopes under the same lighthouse. Change Elevation and watch the two horizontal scale readings stay matched.',
      'Measure the projected X and Z unit vectors and verify they match each other. Check the Y vector remains distinct. At 30 degrees elevation confirm a rise of one for two across.'],
    ['trimetric','Trimetric projection','axon angles',
      'An uneven viewing direction gives all three axes different projected scales. This can put one face forward and still show the neighboring faces without perspective convergence.',
      'Compare all three scale readings. Use the horizontal control to favor one wall without moving the model.',
      'There is no single scale factor to apply on all three axes. A changed angle can also turn a trimetric view into a two-scale view.'+reset,
      'Use a trimetric view to favor the front while keeping the side and roof visible. Check three unequal projected unit lengths and verify parallel edges remain parallel.',
      [['Horizontal angle',41,'Change the balance of the two ground directions.'],['Elevation',52,'Change the balance of height and plan.'],size],shader,
      'In Brown University’s comparison, trimetric projection gives the three principal directions different scale factors. This study changes azimuth and elevation independently. Its scale readout comes directly from the live projection matrix.',
      'Use the starting view and inspect the three different scale factors. Adjust Horizontal angle and watch for two axes approaching equal lengths.',
      'Measure three orthogonal world-unit edges in the output. Confirm the three projected lengths differ and that a second parallel sample of each has the same length.'],
    ['cabinet','Cabinet oblique','oblique plan',
      'The face toward the viewer keeps its own shape. Receding edges are drawn at half scale so that a deep object takes up less room in the picture.',
      'Look for X and Y at one and Z at one half. Swing Depth angle and check whether the projected depth length changes.',
      'The front elevation stays measurable only while it is aligned to the picture plane. The inclined depth direction can hide parts of a complex model.'+reset,
      'Use a cabinet projection with the front elevation undistorted and receding dimensions halved. Verify a front square stays square while its equal depth is shown at half scale.',
      [shear,roll,size],shader,
      'Drexel’s viewing notes distinguish cabinet from cavalier by the half-length depth axis. The renderer shears a parallel viewing volume around the shared target before drawing the island. The axes below are measured after that shear.',
      'Reset both view and controls. Pin the cabinet view and switch to Cavalier oblique. Inspect how far the rear roofline shifts from the front wall.',
      'Render a known unit box. Measure a unit on each front axis and verify an equal receding edge projects to half that length. Repeat with a second receding angle.'],
    ['cavalier','Cavalier oblique','oblique plan',
      'An undistorted front elevation and a full-scale inclined depth axis make a box easy to dimension in three directions. The receding side looks particularly deep.',
      'Compare X, Y and Z. Unlike cabinet drawing the receding unit is full length. The front horizontal and vertical directions still meet at a right angle.',
      'Equal axis lengths do not make a view isometric. Here the front axes meet at a right angle, so the object can look stretched in depth.'+reset,
      'Retain the front elevation in a cavalier projection. Draw receding edges at full scale. Verify the right angle on the front and compare a unit on each axis.',
      [shear,roll,size],shader,
      'Drexel describes full length along the receding direction in a cavalier view. This choice and the front-plane right angle separate it from true isometric projection, which applies equal foreshortening to three equally inclined directions.',
      'Compare with Isometric projection. Find the right angle between the coral and green directions, then compare the blue length as it swings through different angles.',
      'Check a frontal unit square remains square. Verify a receding unit projects to the same length as a frontal unit and the projected frontal axes meet at 90 degrees.'],
    ['plan-oblique','Plan oblique','plan oblique',
      'The ground plan keeps its true geometry while height projects in a chosen direction. A diagram can preserve the footprint and still show the building walls.',
      'Compare the X and Z unit lengths. Rotate the plan in its own plane and observe the angle between the two ground directions.',
      'A tall building can overlap its neighbor. A plan oblique keeps the ground measurable, while an elevation oblique instead keeps a front face measurable.'+reset,
      'Preserve the ground plan at equal scale and carry building height along an oblique axis. Check a square footprint, a known wall height and overlaps between structures.',
      [['Plan rotation',43,'Turn the ground without changing its proportions.'],['Height scale',51,'Change only the projected length of the vertical axis.'],size],shader,
      'Columbia’s architectural drawing examples distinguish keeping the plan true from keeping an elevation true. This renderer looks straight down and then shears the viewing volume to send world height upward on screen. The X and Z axes remain orthogonal.',
      'Pin a small Height scale. Increase only that control. Compare the roof and the base of the tower, then check the X and Z measurements.',
      'Measure a right angle and two equal ground dimensions. Change the height scale and verify the ground outline remains fixed relative to a chosen ground-plane reference.']
  ],[
    ['original','orthographic','Perspective or parallel projection?','Compare the size of far objects relative to the nearby boat. Orbit slowly and inspect parallel roof edges.'],
    ['isometric','dimetric','Three equal scales or two?','Use Reset view. Compare the lengths of the projected ground and vertical units.'],
    ['dimetric','trimetric','Matched ground axes or unequal ones?','Compare the inset angles and look at which wall is more prominent.'],
    ['cabinet','cavalier','Half depth or full depth?','Check the blue depth axis and the separation between the front and rear of each building.'],
    ['cavalier','plan-oblique','Keep the front or the footprint true?','Identify the two principal directions that stay perpendicular.']
  ],'uniform mat3 artAxes;');
  const radians=Math.PI/180;
  const cornerAngle=a=>Math.PI/4+Math.PI*.5*Math.min(3,Math.floor(a/25));
  const span=s=>7.9-.045*s;
  const projection={
    orthographic:([a,t,s])=>[(a-50)*.027,(4.+.72*t)*radians,0,span(s),0,0],
    isometric:([a,r,s])=>[cornerAngle(a),Math.asin(1/Math.sqrt(3)),(r-50)*.009,span(s),0,0],
    dimetric:([a,t,s])=>[cornerAngle(a),(10.+.4*t)*radians,0,span(s),0,0],
    trimetric:([a,t,s])=>[(10.+.32*a)*radians,(13.+.34*t)*radians,0,span(s),0,0],
    'plan-oblique':([r,t,s])=>[0,Math.PI/2,(r-50)*.014,span(s),0,-(.17+.009*t)]
  };
  for(const [id,d] of [['cavalier',1],['cabinet',.5]]){
    projection[id]=([angle,r,s])=>{
      const a=(15.+.6*angle)*radians;
      return [0,0,(r-50)*.009,span(s),d*Math.cos(a),d*Math.sin(a)];
    };
  }
  for(const [id,plan] of Object.entries(projection))styles.find(s=>s.id===id).parallelView=plan;
})();
