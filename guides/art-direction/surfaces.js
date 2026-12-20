// Reconstruct spatial properties from the existing 3D coast, on the GPU.
// The sky writes no depth. Its diagram color is independent of the drawn geometry.
(() => {
  const sources={
    "gooch": [
      "Gooch et al. · Color and light in technical illustration",
      "https://users.cs.northwestern.edu/~ago820/SIG98/paper/drawing.html"
    ],
    "saito": [
      "Saito & Takahashi · Rendering shape features (PDF)",
      "https://www.eecs.umich.edu/courses/eecs498-2/papers/saito90.pdf#page=1"
    ],
    "mat": [
      "Blender · Studio lighting and MatCaps",
      "https://docs.blender.org/manual/en/4.1/render/workbench/lighting.html"
    ],
    "cavity": [
      "Blender · Cavity shading",
      "https://docs.blender.org/manual/en/latest/render/workbench/options.html"
    ],
    "fresnel": [
      "Unity · View angle and Fresnel power",
      "https://docs.unity.cn/Packages/com.unity.shadergraph%4017.2/manual/Fresnel-Effect-Node.html"
    ],
    "tri": [
      "Unity · Triplanar projection",
      "https://docs.unity.cn/Packages/com.unity.shadergraph%4017.0/manual/Triplanar-Node.html"
    ],
    "analysis": [
      "Autodesk · Isophotes and zebra analysis",
      "https://help.autodesk.com/cloudhelp/2026/ENU/VRED-Basics/files/VRED-Editors-and-Modules/Rendering/VRED_Rendering_The_Surface_Analysis_Dialog_Box.html"
    ],
    "zebra": [
      "Rhino · Reflection stripes across joins",
      "https://docs.mcneel.com/rhino/9/help/en-us/commands/zebra.htm"
    ],
    "hatch": [
      "Praun et al. · Real-time hatching",
      "https://hhoppe.com/proj/hatching/"
    ],
    "kuwahara": [
      "Kyprianidis · Kuwahara filters and their variants (PDF)",
      "https://www.kyprianidis.com/p/npar2011/jkyprian-npar2011.pdf#page=2"
    ],
    "bilateral": [
      "Tomasi & Manduchi · Bilateral filtering (PDF)",
      "https://users.cs.duke.edu/~tomasi/papers/tomasi/tomasiIccv98.pdf#page=1"
    ],
    "xdog": [
      "Winnemöller et al. · Extended difference of Gaussians",
      "https://www.kyprianidis.com/p/cag2012/"
    ],
    "lic": [
      "Cabral & Leedom · Imaging vector fields with LIC (PDF)",
      "https://courses.cs.duke.edu/cps296.8/spring03/papers/cabralLineIntegralConvolutions.pdf#page=1"
    ],
    "flow": [
      "Kyprianidis & Döllner · Structure-adaptive filtering",
      "https://www.kyprianidis.com/p/tpcg2008/"
    ]
  };
  Object.assign(sources,{
    "sobel": [
      "GIMP · Sobel edges",
      "https://docs.gimp.org/3.0/en/gimp-filter-edge-sobel.html"
    ],
    "dogs": [
      "GIMP · Difference of Gaussians",
      "https://docs.gimp.org/3.0/en/gimp-filter-difference-of-gaussians.html"
    ],
    "sharp": [
      "GIMP · Unsharp masking",
      "https://docs.gimp.org/3.0/en_GB/gimp-filter-unsharp-mask.html"
    ],
    "press": [
      "GIMP · Lighting an embossed image",
      "https://docs.gimp.org/2.10/en/gimp-filter-emboss.html"
    ]
  });
  const geometry=`
    vec3 screenPoint(vec2 u){
      return vec3((u*2.-1.)*artExtent,-1.)*depthAt(u);
    }
    vec3 worldPoint(vec2 u){return artEye+artRotation*screenPoint(u);}
    // Prefer the closer neighbor at silhouettes. Very thin shapes can still
    // borrow a neighbor's normal, a limitation called out in these studies.
    vec3 leastJump(vec2 u,vec3 p,vec2 du){
      vec3 a=p-screenPoint(u-du),b=screenPoint(u+du)-p;
      return abs(a.z)<abs(b.z)?a:b;
    }
    vec3 screenN(vec2 u){
      vec3 p=screenPoint(u);
      vec3 n=cross(leastJump(u,p,vec2(px.x,0.)),leastJump(u,p,vec2(0.,px.y)));
      return normalize(vec3(0.,0.,1.e-10)+n*(dot(p,n)>0.?-1.:1.));
    }
    float solidA(vec2 u){return 1.-smoothstep(35.,75.,depthAt(u));}
    vec3 sheetA(vec2 u,vec3 c,vec3 b){
      return mix(mix(vec3(.96,.93,.87),c,.18),b,solidA(u));
    }
    vec3 trimA(vec2 u,vec3 c,vec3 b){return mix(.14*c+vec3(.025,.069,.11),b,solidA(u));}
    float stepDepth(vec2 u,float width) {
      vec2 d=px*width;
      float z=depthAt(u);
      vec4 dz=vec4(depthAt(u+vec2(d.x,0.)),depthAt(u-vec2(d.x,0.)),
                   depthAt(u+vec2(0.,d.y)),depthAt(u-vec2(0.,d.y)))-z;
      return max(max(dz.x,dz.y),max(dz.z,dz.w))/max(z,.01);
    }
    // Fade high frequencies at grazing angles and with distance.
    float stripeA(float value,float weight){
      float a=abs(fract(value)-.5),w=max(fwidth(value),.0001);
      return mix(1.-smoothstep((weight-w)*.5,(weight+w)*.5,a),weight,smoothstep(.35,1.,w));
    }
    float printA(vec2 u,float weight){return max(stripeA(u.x,weight),stripeA(u.y,weight));}
  `;
  addArtStudies('Technical lighting',sources,[
    ['gooch','Gooch shading','gooch saito',
      'A surface turns from cool to warm as it faces the light. Keeping both colors in the middle of the brightness range leaves room for dark outlines and white glints.',
      'Turn the sun past the lighthouse. Look for a moving warm side and a cool side where you can still see the railing.',
      'Strong local colors can compete with the temperature cue. The preview recovers surface directions from visible depth, so fine edges can flicker.',
      'Shade the form from cool shadow to warm light. Reserve black for edges and white for glints. Verify that turning the light reveals form without losing either accent.',
      [['Temperature split',76,'Push the two ends from gray toward blue and ochre.'],['Object color',28,'Let the model’s own hues through.'],['Contour',62,'Darken borders around the major planes.']],
      `vec3 n=artRotation*screenN(uv),eye=normalize(artEye-worldPoint(uv));
       float t=.5+.5*dot(artSun,n);
       vec3 b=mix(vec3(.47+.25*t),mix(#4865ae,#ffd76c,t),k.x);
       b=mix(b,.56*c+.35*t+.09,.81*k.y);
       float spec=pow(max(0.,dot(eye,reflect(-artSun,n))),40.);
       b=mix(b,vec3(1.),spec);
       return sheetA(uv,c,mix(b,#172039,k.z*edge(uv,1.22)));`,
      'Gooch and colleagues map surface orientation to changes in both hue and brightness for explanatory drawing. The study blends colors by the angle between a face and the sun. Its outline comes from a second image operation.',
      'Set Object color and Contour to zero. Pin the warm and cool view. Reduce Temperature split, then rotate the shared sun past the roof.',
      'Compare shaded and lit faces at two sun angles. Check that the faces stay midtone enough to distinguish a black stroke and a white highlight.','unlit'],
    ['matcap','MatCap · material capture','mat',
      'Each visible surface direction looks up a color on a shaded sphere facing the camera. Two faces pointing the same way pick up the same studio reflection.',
      'Rotate the camera, then the sun. Watch which movement shifts the white reflection on the tower.',
      'View-locked lighting can slide over a moving model. It has no information about reflections of nearby objects or the shadow cast by another part.',
      'Use a view-facing material capture with a broad studio reflection. Preserve the silhouette. Verify that the highlight follows the view and stays fixed when only the world light turns.',
      [['Light angle',39,'Move the bright patch around the reference sphere.'],['Highlight width',38,'Spread the reflection across more directions.'],['Copper finish',78,'Blend cool pewter into warm copper.']],
      `vec3 n=screenN(uv);
       vec2 d=axisA(.18+5.51*k.x);
       float l=smoothstep(-.97,.92,dot(n,vec3(d*.8,.6)));
       float spot=exp(-dot(n.xy-.5*d,n.xy-.5*d)/(.006+.25*k.y*k.y));
       vec3 metal=mix(#a7b9d1,#ed803c,k.z)*(.23+.78*l);
       metal+=.19*pow(1.-abs(n.z),2.)+.61*spot;
       return sheetA(uv,c,metal);`,
      'Blender offers prelit spheres as MatCaps. A shader can treat a face’s horizontal and vertical direction in camera space as a location on that sphere. This preview draws the sphere mathematically. No external texture is required.',
      'Pause on the tower. Change Sun direction without touching Light angle, then restore Sun direction and orbit the scene.',
      'Match the reflections of two parallel faces. Compare a camera turn and a light-only turn to check which space drives the material.','unlit'],
    ['facing-rim','Fresnel-style rim','fresnel',
      'Surfaces seen almost edge-on get a brighter color. A rounded wall can gain a luminous border even when its center remains dark.',
      'Watch the curved sides of the lighthouse as the power rises. A front-facing window edge can stay dark.',
      'This artistic ramp skips the material properties and reflected scene needed for physical Fresnel reflection. It can brighten the sea at a shallow viewing angle.',
      'Add a view-angle rim to the silhouette. Keep front-facing panels readable. Orbit and verify that the rim moves to newly grazing surfaces.',
      [['Rim power',34,'Narrow the glow toward shallow viewing angles.'],['Light strength',81,'Lift the cyan edge.'],['Base darkness',68,'Quiet the surface beneath it.']],
      `float t=1.-clamp(dot(screenN(uv),normalize(-screenPoint(uv))),0.,1.);
       float rim=pow(t,.55+5.9*k.x);
       vec3 b=c*(1.-.91*k.z)+#65edff*(1.9*k.y*rim);
       return trimA(uv,c,b);`,
      'Unity’s Fresnel Effect node uses one minus the surface normal’s dot product with the viewing direction, raised to a power. A larger power suppresses intermediate angles. The added cyan light here makes that factor visible.',
      'Raise Rim power alone. Tilt the camera down to look more directly at the water and inspect the change in its glow.',
      'Use a curved test surface and a flat front-facing card. Inspect both at the same exposure and verify a grazing response without a uniform stroke.'],
    ['cavity','Cavity shading','cavity saito',
      'Giving a light accent to ridges and a darker one to recesses separates shallow details on an otherwise plain surface.',
      'Look for opposite accents along the projecting roof and the recess directly below it.',
      'Screen neighbors on opposite sides of a gap can belong to unrelated objects. This local cue cannot estimate how much light actually reaches a recess.',
      'Accent raised and recessed details separately. Keep the main light stable. Inspect fine grooves at two distances for false halos.',
      [['Reach',31,'Look farther across the image for relief.'],['Ridge light',83,'Brighten protruding details.'],['Valley shade',77,'Darken recessed details.']],
      `vec3 p=screenPoint(uv),n=screenN(uv);
       float response=0.;
       for(int i=0;i<8;i++){
         vec2 u=uv+px*(1.+11.*k.x)*axisA(float(i)*.785398);
         vec3 delta=screenPoint(u)-p;
         float r=length(delta);
         response+=dot(n,delta)/max(r,.0001)*(1.-smoothstep(.15,.83,r));
       }
       vec3 b=vec3(.28+.57*v);
       b+=.3*(k.y*min(1.7,max(0.,-response))-k.z*min(2.2,max(0.,response)));
       return sheetA(uv,c,b);`,
      'Blender Workbench exposes ridge and valley contributions separately. This illustrative screen-space version compares eight neighbors against the tangent plane of the center point. It suppresses very distant neighbors to reduce halos.',
      'Set both accent sliders to zero. Add only Valley shade first. Compare that pin against the same settings with Ridge light restored.',
      'Check a convex ridge, a concave groove and an unrelated silhouette. Confirm each accent affects the intended side and check for background bleed.','clay'],
    ['zebra-stripes','Zebra reflection lines','zebra analysis',
      'Curved surfaces bend the reflection of a striped environment. A break in a stripe can reveal a sudden jump in the surface direction.',
      'Follow one white stripe across consecutive tower facets while orbiting. Compare the reflection to the roof plane.',
      'The bands reflect a synthetic environment from sampled face directions. A break on this faceted model cannot establish the smoothness of an underlying design surface.',
      'Inspect the model under reflected zebra stripes. Keep geometry fixed. Rotate the model and trace interruptions across each intended smooth join.',
      [['Stripe density',21,'Pack more bands into the reflected field.'],['Stripe tilt',27,'Turn the virtual stripe pattern.'],['White width',41,'Change the balance of white and dark areas.']],
      `vec3 reflectDir=reflect(normalize(screenPoint(uv)),screenN(uv));
       float u=dot(reflectDir,vec3(axisA(3.141593*k.y),.08));
       float a=stripeA((2.+10.*k.x)*u,.19+.62*k.z);
       return sheetA(uv,c,mix(#111a30,#f9f8f2,a)*(.83+.17*v));`,
      'Rhino uses a striped reflection environment to inspect continuity. The reflected ray depends on both the view and the normal. Here the stripes are analytic and very dense frequencies fade with distance to limit shimmer.',
      'Lower Stripe density and orbit until a white bar crosses the tower. Compare neighboring panels, then rotate Stripe tilt without moving the camera.',
      'Inspect joins with at least two stripe directions and a moving view. Distinguish intentional facets from unexpected kinks or breaks.','unlit'],
    ['isophotes','Isophote bands','analysis',
      'A line joining points of equal illumination makes small changes in surface direction visible. Contours crowd where that response changes quickly.',
      'Move the sun along the roof. Compare the bands on its flat faces with the distribution on the round tower.',
      'One light direction cannot distinguish all changes in orientation. Entire planes can fall in the same band and thin lines may vanish on small facets.',
      'Overlay equal-illumination bands from one directional light. Keep the underlying shape. Test how the spacing changes when the light moves.',
      [['Band count',35,'Subdivide the angular lighting response.'],['Line weight',27,'Widen the dark level marks.'],['Light tilt',52,'Adjust the height of the analysis light.']],
      `vec3 n=artRotation*screenN(uv);
       vec3 light=normalize(vec3(artSun.x,k.z*2.-.42,artSun.z));
       float t=.5+.5*dot(light,n);
       float stripe=stripeA(t*(3.+17.*k.x),.08+.68*k.y);
       vec3 b=mix(#25738d,#f9e580,t);
       return sheetA(uv,c,mix(b,#192943,stripe));`,
      'Autodesk describes isophotes among its surface analysis modes. This study bands a remapped normal-to-light cosine, including back-facing directions. It ignores shadowing so that cast shadows never introduce analysis lines.',
      'Pause. Keep the camera still while rotating Sun direction. Now orbit at a fixed sun angle to see how this differs from reflected zebra stripes.',
      'Compare the same planes with the light held fixed while orbiting. Change the light direction separately to reveal faces previously grouped together.','unlit']
  ],[
    ['gooch','matcap','World light or studio sphere?','Change Sun direction first. Then orbit. Compare the two kinds of lighting on the round tower.'],
    ['cel','facing-rim','Outline or angle-based rim?','Watch inside the lighthouse wall. A window can have an outline with no grazing surface.'],
    ['zebra-stripes','isophotes','Reflection or equal light?','Orbit with a fixed sun. Compare stripes that depend on the viewing angle with bands tied to the analysis light.']
  ],geometry);

  addArtStudies('Lines in 3D',sources,[
    ['depth-outlines','Depth discontinuity outlines','saito',
      'A stroke appears where the visible surface jumps away from the viewer. An overlap can stay clear even when two objects have the same paint.',
      'Trace the tower against the sky. Turn the sun and check that its moving shadow never earns a line of its own.',
      'A sharp fold with no gap can go unmarked. Shallow angles and tiny distant gaps can produce intermittent strokes.',
      'Draw lines where visible depth jumps. Keep shadows and painted patterns out of the line mask. Verify a crossing between two identically painted shapes.',
      [['Probe width',23,'Look across a wider gap in screen pixels.'],['Minimum jump',26,'Ignore smaller shifts relative to distance.'],['Surface color',22,'Show more original color behind the lines.']],
      `float t=.002+.12*k.y;
       float ink=smoothstep(t,t*1.6,stepDepth(uv,.7+4.*k.x));
       return mix(mix(#fcf7e9,c,k.z*.94),#203552,ink);`,
      'Saito and Takahashi extract geometric features from auxiliary images. This study samples depth in four directions. Dividing the increase by the center distance makes the cutoff relative. Only the nearer side of a jump receives ink.',
      'Set Surface color to zero and follow the sail against the water. Raise Minimum jump to remove smaller gaps first.',
      'Vary the illumination over a flat surface. Check that lighting boundaries do not leave strokes. Verify only the nearer side of a large depth jump receives ink.'],
    ['normal-creases','Normal crease lines','saito',
      'When adjoining faces point in different directions, a line can reveal their fold even where they meet without a gap.',
      'Zoom into the rocks. Raise the angle threshold and check which facet boundaries remain.',
      'Normals recovered from low-resolution depth can turn noisy. On smooth geometry a wide probe can mistake gradual bending for a hard crease.',
      'Mark changes of face direction. Keep flat decoration quiet. Test a flat panel, a shallow fold and a right-angle join at two distances.',
      [['Crease threshold',24,'Raise the required change in face direction.'],['Probe width',23,'Compare normals farther apart.'],['Light wash',34,'Restore some color beneath the linework.']],
      `vec3 n=screenN(uv);
       float bend=0.,t=.018+1.23*k.x;
       for(int i=0;i<4;i++){
         vec2 u=uv+px*(1.+3.*k.y)*axisA(1.570796*float(i));
         float gap=abs(depthAt(u)-depthAt(uv))/max(.01,depthAt(uv));
         bend=max(bend,(1.-dot(n,screenN(u)))*(1.-smoothstep(.012,.065,gap)));
       }
       vec3 base=mix(#fff4d8,c,.91*k.z);
       return mix(base,#802a29,smoothstep(t,t+.066,bend));`,
      'The geometry-image approach can separate depth jumps from orientation changes. This study compares neighboring normal directions and suppresses large depth jumps first. The threshold is based on one minus their dot product.',
      'Use little Light wash. Compare the rock facets with Depth discontinuity outlines at the same camera angle.',
      'Test a sharply bent sheet, a coplanar seam and two planes separated in depth. Check that the crease mask responds to a shared fold.'],
    ['height-contours','World-height contours','saito',
      'Each horizontal line follows one elevation around the object. As you orbit the island, those levels stay anchored above the water.',
      'Find a band on the lighthouse and follow it across the corner. Tilt the camera without moving the band up the wall.',
      'Near-horizontal surfaces can fall entirely inside a band. The lines show visible surfaces only, so they cannot replace a terrain survey.',
      'Draw constant-height contours around the existing forms. Keep contour spacing in world units. Verify that a camera move leaves each level at the same elevation.',
      [['Vertical interval',34,'Increase the distance between horizontal planes.'],['Line weight',31,'Widen the stripe at each level.'],['Level offset',43,'Move the entire set of planes upward.']],
      `vec3 p=worldPoint(uv);
       float stripe=stripeA(p.y/(.1+.75*k.x)-.94*k.z,.07+.36*k.y);
       vec3 b=mix(#23819b,#f3d16f,smoothstep(-.4,5.9,p.y))*(.53+.68*v);
       return sheetA(uv,c,mix(b,#1a2343,stripe));`,
      'Saito and Takahashi show contour lines as an aid to reading form. Here depth reconstructs the visible point in the island’s coordinate system. Repeating a stripe along its vertical coordinate slices every visible object at shared levels.',
      'Set Vertical interval high. Find a line near a window and tilt the camera, then change Level offset on its own.',
      'Compare points of equal elevation on different objects. Verify that stripe phase stays fixed to their world heights as the viewpoint changes.'],
    ['view-slices','Camera-depth slices','saito',
      'Parallel planes facing the camera mark equal steps away from the image plane. A sloping surface can pick up many lines while a front-facing plane has a single tone.',
      'Tilt down toward the sea. Follow the bands as they swing across the flat water and the shoreline.',
      'These slices turn with the camera. They measure forward depth, so equal distance from the lens in every direction would produce different bands.',
      'Mark equal steps in camera-space depth. Preserve the scene geometry and verify the bands turn with the view rather than staying at one world height.',
      [['Slice spacing',41,'Space the camera planes farther apart.'],['Stripe width',36,'Cover a larger portion of each interval.'],['Plane shift',26,'Slide the planes away from the camera.']],
      `float z=depthAt(uv);
       float stripe=stripeA(z/(.24+2.64*k.x)-.95*k.z,.06+.5*k.y);
       vec3 b=mix(#dda853,#3979a0,smoothstep(8.,23.,z))*(.54+.7*v);
       return sheetA(uv,c,mix(b,#17324b,stripe));`,
      'The same line construction can use the depth buffer’s linearized forward distance instead of world elevation. Here a fixed step in that distance sets the interval. Very distant bands fade as their spacing becomes too fine to draw.',
      'Compare World-height contours with Camera-depth slices. Tilt the view and watch the sea, which has nearly uniform elevation.',
      'Inspect a plane perpendicular to the viewing direction. It should share one depth coordinate. Orbit to verify the bands sweep over static objects.'],
    ['triplanar','Triplanar grid','tri',
      'Projecting a texture from three axes covers vertical walls as well as floors. Surface direction determines which projections should dominate.',
      'Inspect the lighthouse and sloping roof. Increase Axis preference until the grid changes direction sharply at a seam.',
      'Blending can double marks on diagonal faces. This mapping lives in world space, so moving objects pass through a stationary pattern.',
      'Project a test grid from three world axes with direction-weighted blending. Verify squares on steep walls and check seams on diagonal forms as the camera moves.',
      [['Grid size',40,'Widen the checks in world space.'],['Axis preference',46,'Favor the most face-on projection.'],['Line weight',28,'Thicken the grid lines.']],
      `vec3 p=worldPoint(uv)/(.12+.84*k.x);
       vec3 w=pow(abs(artRotation*screenN(uv)),vec3(.21+9.*k.y));
       w/=max(.00001,w.x+w.y+w.z);
       float width=.04+.37*k.z;
       vec3 ink=vec3(printA(p.yz,width),printA(p.xz,width),printA(p.xy,width));
       vec3 base=w.x*#e2725e+w.y*#39aba2+w.z*#7391dd;
       return sheetA(uv,c,mix(base*(.62+.54*v),#ffefcc,dot(w,ink)));`,
      'Unity describes three planar projections with weights derived from surface direction. Here coral, teal and blue indicate the relative contributions. Broad blends can show two grids at once. No model-specific texture coordinates are needed.',
      'Pin a face with low Axis preference and raise it slowly. Inspect where two projected grids become one and where a change of axis becomes abrupt.',
      'Check front, top and side test faces, then a diagonal face. Verify grid scale on each axis and inspect the blend at their boundaries while orbiting.'],
    ['surface-hatching','Surface-anchored hatching','hatch tri',
      'A line pattern measured in scene units turns with each static plane. As a face darkens, broader strokes and a second direction build up the shade.',
      'Pause and orbit the roof. Compare its strokes with Crosshatching, where the line pattern stays aligned with the screen.',
      'A world projection can swim on the moving boat. Blended projections can cross on diagonal faces and receding strokes eventually merge.',
      'Anchor hatch marks to the surface, then add strokes as it darkens. Verify apparent attachment during an orbit and check moving objects for sliding marks.',
      [['Mark spacing',37,'Increase the physical pitch.'],['Hatch angle',24,'Rotate marks on the projected planes.'],['Crossing shade',56,'Bring a second direction into lighter tones.']],
      `vec3 p=worldPoint(uv)/(.055+.19*k.x);
       vec3 w=pow(abs(artRotation*screenN(uv)),vec3(7.));w/=max(.00001,w.x+w.y+w.z);
       float a=3.0*k.y,ink=0.;
       for(int i=0;i<3;i++){
         vec2 h=turnA(i==0?p.yz:i==1?p.xz:p.xy,a);
         float s=stripeA(h.x,.045+.71*(1.-v));
         float t=stripeA(h.y,.38)*(1.-smoothstep(.05+.56*k.z,.36+.59*k.z,v));
         ink+=w[i]*max(s,t);
       }
       vec3 b=mix(#fcebc8,#443240,max(ink,.55*edge(uv,.85)));
       return sheetA(uv,c,b);`,
      'Praun and colleagues use nested stroke images called tonal art maps to stabilize hatching over scale and tone. This smaller demonstration projects analytic stripes from three axes. Strokes widen with darkness and fine bands blend in the distance.',
      'Pause the animation and turn the camera to check the static wall. Play again and look for the world-space pattern sliding across the boat.',
      'Compare camera motion with object motion. Check whether stroke positions remain attached where intended and whether fine marks fade without distracting shimmer.']
  ],[
    ['depth-outlines','normal-creases','Overlap or fold?','Inspect where the rock faces touch and where the island meets open sky. One line tests distance and the other tests direction.'],
    ['height-contours','view-slices','Height or camera depth?','Tilt the camera. Follow a stripe on the lighthouse and compare the bands on the sea.'],
    ['paint-crosshatch','surface-hatching','Screen strokes or anchored strokes?','Pause and orbit the nearest roof. Check whether one line travels with the roof or cuts across it.']
  ],geometry);

  const filters=`
    // A compact separable binomial approximation to a Gaussian.
    float gaussianA(vec2 u,float radius){
      vec2 d=px*radius;
      vec2 h=vec2(d.x,0.),t=vec2(0.,d.y);
      float lod=max(0.,log2(radius)-1.);
      float a=4.*bwA(u,lod);
      a+=2.*(bwA(u+h,lod)+bwA(u-h,lod)+bwA(u+t,lod)+bwA(u-t,lod));
      a+=bwA(u+d,lod)+bwA(u-d,lod)+bwA(u+vec2(d.x,-d.y),lod)+bwA(u+vec2(-d.x,d.y),lod);
      return a*.0625;
    }
    vec2 sobelA(vec2 u,float d){
      vec2 stepX=px*vec2(d,0.),stepY=px*vec2(0.,d);
      float a=bwA(u-stepX-stepY,0.),b=bwA(u-stepY,0.),c=bwA(u+stepX-stepY,0.);
      float d0=bwA(u-stepX,0.),f=bwA(u+stepX,0.);
      float g=bwA(u-stepX+stepY,0.),h=bwA(u+stepY,0.),i=bwA(u+stepX+stepY,0.);
      return vec2((c+2.*f+i)-(a+2.*d0+g),(g+2.*h+i)-(a+2.*b+c))*.25;
    }
    // A local direction is unoriented. Flip the sign when needed to continue
    // the same path instead of retracing the previous step.
    vec2 tangentA(vec2 u,float width,vec2 previous){
      vec2 d=px*width;
      float tx=bwA(u+vec2(d.x,0.),width*.33)-bwA(u-vec2(d.x,0.),width*.33);
      float ty=bwA(u+vec2(0.,d.y),width*.33)-bwA(u-vec2(0.,d.y),width*.33);
      vec2 t=vec2(-ty,tx);
      if(dot(t,previous)<0.)t=-t;
      return normalize(t+.023*previous);
    }
    float grainSample(vec2 u,float pitch){return hash(floor(u*res/pitch));}
  `;
  addArtStudies('Image filters',sources,[
    ['sobel','Sobel edge detection','sobel',
      'A stroke follows a change in brightness. Horizontal and vertical differences can be inspected separately, so a painted stripe counts even on a flat wall.',
      'Move Direction across its range. At one end the tower sides stand out, at the other the horizon does.',
      'Two colors with equal brightness can disappear in this grayscale test. Surface decoration can look just as important as the outer silhouette.',
      'Use Sobel gradients on brightness. Keep the underlying view unchanged. Check vertical and horizontal boundaries separately before combining them.',
      [['Direction',50,'Favor vertical edges at the left, both at center and horizontal edges at the right.'],['Reach',23,'Read pixels farther apart.'],['Minimum contrast',23,'Drop weaker differences.']],
      `vec2 grad=sobelA(uv,1.+3.*k.y)*min(vec2(1.),vec2(2.-2.*k.x,2.*k.x));
       float t=.015+.36*k.z;
       float a=smoothstep(t,t+.17,length(grad));
       return mix(#0d1832,#92eacc,a);`,
      'GIMP separates the two Sobel directions. Here the shader converts to brightness first. It takes the weighted difference of opposing columns and rows, giving the middle sample twice the weight. The two responses are combined by their vector length.',
      'Set Direction to each extreme and compare the tower edges. Restore the middle setting and compare a strong painted stripe with a change of depth.',
      'Test horizontal, vertical and diagonal bars. Check low-contrast lines near the cutoff and verify that equally bright color changes can be absent.'],
    ['gaussian-difference','Difference of Gaussians','dogs xdog',
      'Subtracting two differently blurred versions of one picture isolates changes at selected scales. Flat areas largely cancel and a boundary creates neighboring light and dark responses.',
      'Look for a blue and rust pair at the edge of the lighthouse. Enlarge the sampling scale to see nearby ripples merge.',
      'Thin details may disappear together with fine noise. These two compact weighted kernels approximate Gaussian smoothing and can show repeated edges when spread too far.',
      'Isolate medium-scale detail with two blur radii. Keep the original framing and verify that broad flat color cancels while nearby changes stay visible.',
      [['Inner scale',40,'Smooth away finer structure in both copies.'],['Scale ratio',48,'Separate the two sampling radii.'],['Response gain',62,'Emphasize small positive and negative differences.']],
      `float d=.85+3.*k.x;
       float a=gaussianA(uv,d)-gaussianA(uv,d*(1.2+1.65*k.y));
       return mix(#f1e7cd,mix(#144776,#ba442f,step(0.,a)),clamp(abs(a)*(2.+24.*k.z),0.,1.));`,
      'The difference-of-Gaussians operator subtracts two scales of smoothing. The blue and red colors here label the sign of that difference. Both kernels have weights summing to one, so a constant patch maps to the paper color.',
      'Pin the default. Increase Inner scale while keeping Scale ratio and Response gain unchanged. Compare the smallest roof details with the broad edge of a cloud.',
      'Use a uniform patch and a high-contrast step. Confirm the uniform patch cancels and the step produces opposite responses on its two sides.'],
    ['xdog','XDoG ink threshold','xdog dogs',
      'A softened threshold turns amplified differences in brightness into dark outlines and filled shapes. A single control can turn a pale line into a broad patch of ink.',
      'Look at the boundary between the tower and the roof shadow. Move the threshold, then alter the softness at the same value.',
      'A hard threshold can make fine lines blink during motion. The compact screen filter has no knowledge of the objects an artist would choose to emphasize.',
      'Apply an extended difference-of-Gaussians ink pass. Preserve the subject’s silhouette. Tune the threshold and edge softness separately and check moving edges.',
      [['Edge emphasis',45,'Amplify the difference between blur levels.'],['Ink threshold',52,'Include more of the middle tones as dark ink.'],['Soft transition',31,'Roll gradually into the paper value.']],
      `float a=gaussianA(uv,1.3),b=gaussianA(uv,2.4);
       float t=a+(1.+24.*k.x)*(a-b)-(.09+.79*k.y);
       float paper=1.-tanh(max(-t,0.)/(.018+.44*k.z));
       return mix(#231a2a,#fff4d6,paper);`,
      'Winnemöller and colleagues explore extensions of difference-of-Gaussians filtering. This approximation adds the scaled difference to the narrower blur. Values above the cutoff become paper, while a hyperbolic tangent softens the transition below it.',
      'Lower Edge emphasis and raise Ink threshold until the roof turns dark. Reintroduce edge emphasis and check which fine strokes return.',
      'Inspect a smooth ramp and a moving silhouette. Verify that changing transition softness affects the shoulder below the cutoff and check for unstable flecks.'],
    ['unsharp','Unsharp masking','sharp dogs',
      'The difference between a picture and its blur identifies local detail. Adding some of it back steepens edges so a small feature appears crisper.',
      'Inspect the lighthouse rail with a wide radius. Raise the amount until a bright band begins to surround the dark line.',
      'Too much sharpening produces light and dark halos. Sharpening cannot recover a missing railing or resolve the original detail from an already merged shape.',
      'Sharpen local contrast by adding a controlled residual. Keep the image dimensions fixed and check a high-contrast edge for halos at final size.',
      [['Blur radius',23,'Broaden the scale of detail being enhanced.'],['Sharpening amount',54,'Add more of the residual back.'],['Threshold',16,'Reject weak changes on smoother surfaces.']],
      `float delta=v-gaussianA(uv,.95+5.25*k.x);
       float gate=smoothstep(.13*k.z,.13*k.z+.04,abs(delta));
       return c+(3.2*k.y*delta*gate);`,
      'GIMP describes radius, amount and threshold as distinct controls. Here a small weighted approximation to a blur is subtracted from the original brightness. Adding the residual equally to all three channels limits shifts in hue until a channel clips.',
      'Raise Blur radius and pin the picture. Change only Sharpening amount. Look at a bright cloud edge and a dark fence post.',
      'Check a smooth background, a thin dark line and an edge near white. Verify the effect in the delivered resolution and reduce the amount if visible halos appear.'],
    ['emboss-filter','Image embossing','press sobel',
      'Treating brightness as height makes painted details catch a virtual light. Opposite sides of a dark stripe receive alternating light and shade.',
      'Rotate Light direction. Watch the highlight move from one side of the painted tower stripe to the other.',
      'A painted shadow becomes an apparent dent. The lighting in this effect follows image brightness and does not measure the model’s actual relief.',
      'Create shallow image relief from brightness. Preserve the picture’s framing. Reverse the virtual light and verify that highlights and shadows trade sides.',
      [['Light direction',35,'Turn the virtual light around the image.'],['Relief',54,'Steepen the slopes made from brightness.'],['Light height',41,'Raise the virtual light above the sheet.']],
      `vec3 n=normalize(vec3(-sobelA(uv,1.5)*(.35+12.*k.y),1.));
       vec3 l=normalize(vec3(axisA(5.62*k.x),.16+1.9*k.z));
       return #cbbda3*(.45+.7*dot(l,n));`,
      'The GIMP emboss controls include light azimuth and elevation. This version estimates the slope of a brightness field using the same two weighted directions as Sobel. Shading the resulting tilted surface gives the impression of relief.',
      'Compare the embossed picture with Cavity shading. Move a real cast shadow with Sun direction and inspect which view treats its edge as a ridge.',
      'Compare a painted stripe on a flat card with a real raised ridge. Check that the intended brightness features generate relief and remove distracting shadow artifacts.']
  ],[
    ['depth-outlines','sobel','Object overlap or painted contrast?','Inspect roof shadows and small decorations. Which lines can change when the sun moves?'],
    ['gaussian-difference','xdog','Edges or pools of ink?','Compare the signed difference with the dark masses that appear after thresholding.'],
    ['cavity','emboss-filter','Real geometry or brightness relief?','Rotate the sun. Watch for an embossed ridge wherever a moving shadow crosses a flat surface.']
  ],filters);

  addArtStudies('Painterly filters',sources,[
    ['bilateral','Bilateral smoothing','bilateral',
      'A nearby pixel gets more say if its color is already close to the center. Small changes smooth out while a strong border can stay sharp.',
      'Raise Color tolerance near a bright roof edge. Check when a patch of sky starts to mix into the roof.',
      'Fine marks close to their surroundings in color can vanish. Sharp boundaries can develop flat shelves when the tolerance is too restrictive.',
      'Smooth gentle color variation with a bilateral pass. Protect strong boundaries. Check the fine trim at the same scale before and after the filter.',
      [['Search radius',47,'Reach farther from the center.'],['Color tolerance',38,'Let more dissimilar colors mix.'],['Distance falloff',31,'Reduce distant neighbors’ influence.']],
      `vec3 total=vec3(0.);
       float weight=0.,r=.7+5.9*k.x,range=.018+.54*k.y;
       for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
         vec2 p=vec2(float(i),float(j));
         vec3 b=(i==0&&j==0)?c:soft(uv+px*p*r,max(0.,log2(r)-.9));
         vec3 change=b-c;
         float w=exp(-dot(p,p)*(.042+.65*k.z)-.5*dot(change,change)/(range*range));
         total+=b*w;weight+=w;
       }
       return total/weight;`,
      'Tomasi and Manduchi combine spatial proximity with similarity of value or color. This implementation uses a sparse five-by-five grid and display RGB distance. It cannot provide equal visual weighting for all colors, and widely spaced samples can leave small ghosts.',
      'Reduce Color tolerance and move Search radius. Restore tolerance gradually and inspect whether the tower paint crosses the edge into the sky.',
      'Compare a shallow gradient and a color boundary at equal viewing size. Verify that small variations soften before the boundary begins to bleed.'],
    ['kuwahara','Kuwahara filter','kuwahara',
      'Each pixel borrows the average from the most even of four overlapping neighborhoods. A window that crosses a strong edge usually loses to a quieter one on the same side.',
      'Inspect the steps on the edge of a cloud. Increase Window size until broad square patches become visible.',
      'Two windows can be almost equally uniform. Tiny changes can flip the winner between frames and produce distracting blocks.',
      'Simplify the picture using the lowest-variance of four overlapping neighborhoods. Preserve large silhouettes and check moving edges for abrupt changes of winner.',
      [['Window size',43,'Reach farther into the four corners.'],['Sample softness',24,'Prefilter the colors before comparing windows.'],['Original detail',14,'Bring back the unfiltered picture.']],
      `vec3 best=c;
       float bestVar=10.,radius=1.+7.*k.x;
       for(int j=0;j<4;j++){
         vec2 signAB=vec2(j<2?1.:-1.,j%2==0?1.:-1.);
         vec3 mean=vec3(0.);float sum=0.,squares=0.;
         for(int y=0;y<3;y++)for(int x=0;x<3;x++){
           vec3 b=soft(uv+px*vec2(float(x),float(y))*radius*signAB,k.y*3.);
           float l=lum(b);
           mean+=b;sum+=l;squares+=l*l;
         }
         float variance=squares/9.-sum*sum/81.;
         if(variance<bestVar){bestVar=variance;best=mean/9.;}
       }
       return mix(best,c,k.z);`,
      'Kyprianidis describes the original four-window rule before developing a directional alternative. Here each window contains nine samples, including the center. Brightness variance selects the winner and its RGB average supplies the output.',
      'Pin the picture with little Sample softness. Increase Window size and play the animation. Look for sudden switches in the sail and the waves.',
      'Inspect a strong step edge and a low-contrast moving shape. Compare the chosen side of the edge in consecutive frames and watch for block-shaped flicker.'],
    ['anisotropic-kuwahara','Directional Kuwahara','kuwahara flow',
      'Sampling farther along an edge than across it creates longer patches. Combining several sectors gives a softer handoff when two regions are nearly tied.',
      'Look for the change in stroke direction around the clouds. Lower Directionality and compare the width and length of the patches.',
      'The short local gradient estimate is unreliable in flat regions and at crossings. This compact version omits the multiscale stabilization used for larger abstractions.',
      'Stretch an edge-aware neighborhood along the local contour. Blend sectors by variance. Compare sloped and curved edges and check stability during motion.',
      [['Patch width',61,'Expand the sampling ellipse.'],['Directionality',71,'Stretch patches along local edges.'],['Sector preference',56,'Give more weight to low-variance sectors.']],
      `vec2 grad=sobelA(uv,2.);
       float stretch=1.+2.6*k.y*smoothstep(.02,.35,length(grad));
       vec2 along=normalize(vec2(-grad.y,grad.x)+vec2(.0001,.00011));
       vec2 across=vec2(-along.y,along.x);
       vec3 total=vec3(0.);float count=0.;
       for(int j=0;j<6;j++){
         vec3 avg=soft(uv,2.1);float l=lum(avg),sq=l*l;
         for(int i=-1;i<=1;i++){
           vec2 d=axisA(float(j)*1.047198+float(i)*.45);
           vec2 o=(d.x*along*stretch+d.y*across/sqrt(stretch))*(1.1+8.8*k.x);
           vec3 b=soft(uv+o*px,1.2+1.9*k.x);
           avg+=b;l+=lum(b);sq+=lum(b)*lum(b);
         }
         float variance=max(0.,sq*.25-l*l*.0625);
         float w=1./(1.+variance*(28.+4500.*k.z));
         total+=avg*.25*w;count+=w;
       }
       return total/count;`,
      'Anisotropic Kuwahara methods orient an elliptical neighborhood to the image and combine sectors according to local variation. This demonstration uses a gradient, six sparse sectors and one scale. In the published approach a smoothed measure of structure gives a more stable orientation.',
      'Compare the four-window filter with this one at the roof. Raise Directionality slowly and watch whether the longest marks follow or cross its slope.',
      'Compare marks on horizontal and diagonal boundaries at matched scale. Check direction changes around corners and repeat with the camera moving.'],
    ['tangent-smoothing','Edge-tangent smoothing','flow bilateral',
      'Near a clear boundary, pixels along its length often belong to the same shape. Filtering along that direction can remove uneven marks while keeping the edge narrow.',
      'Inspect the red roof. Raise Stroke reach and compare the long roof edge with its sharp corner.',
      'At a corner several directions compete. A straight sampling path can cut across another shape. In nearly flat areas this version defaults toward a horizontal stroke.',
      'Smooth colors locally along an edge tangent. Keep the cross-edge transition narrow. Verify both a long slope and a corner where the direction changes.',
      [['Stroke reach',71,'Extend samples along the boundary.'],['Direction scale',49,'Estimate direction from a broader neighborhood.'],['Color tolerance',59,'Allow more variation along a stroke.']],
      `vec2 t=tangentA(uv,.7+5.1*k.y,vec2(1.,0.));
       vec3 sum=c;float count=1.;
       for(int i=1;i<=7;i++){
         for(int j=0;j<2;j++){
           float d=float(i)*(j==0?1.:-1.);
           vec3 b=soft(uv+px*t*d*(.42+3.*k.x),1.34);
           vec3 delta=b-c;
           float w=exp(-.017*d*d-dot(delta,delta)/(.006+.85*k.z*k.z));
           sum+=w*b;count+=w;
         }
       }
       return sum/count;`,
      'Structure-adaptive filtering uses the local image direction to guide smoothing. This study samples a straight line tangent to the central brightness gradient with an additional color-similarity weight. It stops short of tracing a curve.',
      'Set Color tolerance high. Raise Stroke reach at one long diagonal and at its tip. Lower tolerance to see when the tip regains its separation.',
      'Check edge width across a long diagonal and along it. Inspect the nearest corner for crossing strokes or leaks into a second object.'],
    ['flow-grain','Line integral convolution','lic flow',
      'Averaging random dots along short curves turns grain into flowing strands. Here the curves follow brightness contours, revealing changes of direction across the picture.',
      'Trace the fine marks around the clouds and compare them with the horizontal strands in quieter areas of the sky.',
      'These strands show a direction inferred from image contrast. They do not measure wind or the actual motion of the water. Weak gradients need an arbitrary starting direction.',
      'Visualize the local contour field by averaging noise along paths in both directions. Keep the original framing and verify that the markings follow curved edges.',
      [['Path length',61,'Trace longer paths through the grain.'],['Grain size',33,'Use larger noise cells.'],['Direction scale',49,'Estimate the contour over a broader area.']],
      `float pitch=.92+4.*k.y;
       float a=grainSample(uv,pitch);
       for(int j=0;j<2;j++){
         vec2 p=uv,t=vec2(j==0?1.:-1.,0.);
         for(int i=0;i<6;i++){
           t=tangentA(p,.84+3.*k.z,t);
           p+=px*t*(.24+2.35*k.x);
           a+=grainSample(p,pitch);
         }
       }
       vec3 b=mix(#163457,#f4dea0,v);
       return mix(c,b,.44)+(a/13.-.5)*.81;`,
      'Cabral and Leedom’s line integral convolution samples a texture along streamlines of a vector field. This synthetic example estimates an edge tangent at each step. It takes six steps in each direction and averages the noise values along that path.',
      'Reduce Path length to see the noise cells. Raise it with the other settings held constant. Follow the strands around the tower rather than tracking individual speckles.',
      'Test a constant direction field and a curved one. Verify the texture stretches along the paths and confirm the direction source is identified in the legend.']
  ],[
    ['bilateral','kuwahara','Soft neighborhoods or a winning patch?','Compare the same roof edge while the scene moves. Look for gradual transitions versus sudden square patches.'],
    ['kuwahara','anisotropic-kuwahara','Square windows or directional patches?','Compare the angle of the marks against a sloping roof and a cloud.'],
    ['tangent-smoothing','flow-grain','Smooth color or draw the flow?','Inspect where the strokes follow the cloud. The first view averages color and the second averages noise.']
  ],filters);
})();
