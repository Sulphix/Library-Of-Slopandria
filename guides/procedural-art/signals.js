// Periodic coordinates, pixel footprints and a few practical domain maps.
(() => {
  'use strict';
  const {sin,cos,hypot,sqrt,PI,atan2,abs,min,max,log,exp,floor}=Math;
  const {helpers,sources,study,spin}=window.patternLab;
  const {smooth,mix,fract,mod,clamp}=helpers;
  const book='https://thebookofshaders.com/';
  const math='https://mathworld.wolfram.com/';
  Object.assign(sources,{
    uniform:['Gonzalez Vivo and Lowe · Fragment positions and uniforms',book+'03/'],
    webgl:['WebGL2 Fundamentals · Shaders and uniforms','https://webgl2fundamentals.org/webgl/lessons/webgl-shaders-and-glsl.html'],
    wave:['The Book of Shaders · Shaping functions',book+'05/'],
    shape:['The Book of Shaders · Shapes and polar coordinates',book+'07/'],
    transform:['The Book of Shaders · Moving, rotating and scaling the sample point',book+'08/'],
    repeat:['The Book of Shaders · Local coordinates, rows and tile patterns',book+'09/'],
    fract:['GLSL ES · Fractional part','https://docs.gl/el3/fract'],
    smooth:['GLSL ES · Smoothstep','https://docs.gl/el3/smoothstep'],
    fwidth:['GLSL ES · Screen footprint','https://docs.gl/el3/fwidth'],
    sample:['Pharr, Jakob and Humphreys · Sampling and antialiasing','https://pbr-book.org/3ed-2018/Texture/Sampling_and_Antialiasing'],
    filter:['Physically Based Rendering · Image reconstruction','https://www.pbr-book.org/4ed/Sampling_and_Reconstruction/Image_Reconstruction'],
    arch:['MathWorld · Archimedes’ spiral',math+'ArchimedesSpiral.html'],
    log:['MathWorld · Logarithmic spiral',math+'LogarithmicSpiral.html'],
    inversion:['MathWorld · Circle inversion',math+'Inversion.html']
  });
  const direction=(f,angle,phase)=>{
    const a=angle*PI/180,dx=f*cos(a),dy=f*sin(a);
    return (x,y)=>x*dx+y*dy+phase/360;
  };
  Object.assign(helpers,{direction});
  const stripe=(body,extra='')=>extra+'float sampleField(vec2 p, vec4 k) {\n'+
    '  float a = radians(k.y);\n  float u = k.x * dot(p, vec2(cos(a), sin(a))) + k.z / 360.0;\n  '+body+'\n}';
  const tilt=['Normal angle/0 90 5/°/Turn the direction across the bands. At zero the stripes are vertical.',25];
  study({
    group:'Shader signals',selector:'Wave shape',question:'How do I turn a repeating ramp into bands of ink?',
    controls:[['Cycles per unit/1 18 1//A unit covers half the picture height.',4],tilt,spin],
    refs:'wave fract uniform webgl',heading:'One coordinate, four repeating values',
    evidence:'A fragment shader runs a small function at each sample. Projecting the position onto a direction gives one coordinate. Its fractional part repeats every unit and always starts at zero, even to the left of the origin. The canvas maps the resulting number to ink. Grayscale shows the shader’s raw output. The probe evaluates the same rule in JavaScript, so samples right on a jump can differ through rounding.',
    experiment:'Set Normal angle to zero and choose Scan profile. Keep the cycles and phase fixed. Compare the sharp drop, flat ledge, sharp turn and rounded crest.',
    glsl:[stripe('return fract(u);'),stripe('return step(0.5, fract(u));'),stripe('return 1.0 - abs(2.0 * fract(u) - 1.0);'),stripe('return 0.5 - 0.5 * cos(6.28318530718 * u);')],
    rows:[
      ['sawtooth','Sawtooth ramp',(f,a,phase)=>{
        const u=direction(f,a,phase);
        return (x,y)=>fract(u(x,y));
      },'A value rises at a steady rate, then immediately returns to zero. Each stripe has a long fade and a hard edge.',
      'Filtering a jump can leave a seam. A rounded wave is easier to loop when the join must disappear.',
      'Trace the sudden orange-to-blue reset along each stripe.',
      'Drive the repeated fade with the fractional part of a coordinate. Preserve its direction, period and phase.',
      'Sample one period on either side of the origin. Values should increase linearly and wrap at every integer.','sawtooth wave fract modulo repeated gradient'],

      ['pulse-wave','Pulse train',(f,a,phase)=>{
        const u=direction(f,a,phase);
        return (x,y)=>Number(fract(u(x,y))>=.5);
      },'A threshold turns the second half of each cycle on. Every band now has two solid levels with a crisp boundary.',
      'Thin hard edges can flicker or break up when they approach the pixel spacing.',
      'Switch to Grayscale and look for equal runs of black and white.',
      'Make a binary stripe mask that switches halfway through each repeat. Keep the existing spacing and angle.',
      'At quarter and three-quarter phase the output should be zero and one. Zoom out to inspect aliasing.','square wave binary step duty cycle'],

      ['triangle-wave','Triangle wave',(f,a,phase)=>{
        const u=direction(f,a,phase);
        return (x,y)=>1-abs(2*fract(u(x,y))-1);
      },'Folding the ramp back on itself removes the sudden drop. The value changes at a constant speed between sharp turns.',
      'The abrupt change of slope can produce a crease in a highlight or a jerk in motion.',
      'Use Scan profile and find the straight runs meeting at a point.',
      'Fold each cycle into a symmetric up-and-down motion. Keep the period and extrema unchanged.',
      'Quarter and three-quarter phase should both produce one half. Check that the peak occurs at the middle.','ping pong repeating fold'],

      ['sine-wave','Sinusoidal bands',(f,a,phase)=>{
        const u=direction(f,a,phase);
        return (x,y)=>.5-.5*cos(2*PI*u(x,y));
      },'A cosine slows as it reaches the top and bottom. More of the stripe stays close to a dark or bright extreme.',
      'The soft crest is less suitable when you need uniform speed or a flat region.',
      'Compare the width of the brightest ridges with Triangle wave.',
      'Use one raised cosine per stripe so both turning points are smooth. Preserve the peak spacing and range.',
      'Check continuity through the phase wrap. The slope should approach zero at each peak and valley.','sine cosine oscillation gradient']
    ]
  });

  // One-dimensional antiderivative of the high half of a unit pulse.
  const pulseArea=t=>floor(t)*.5+max(0,fract(t)-.5);
  Object.assign(helpers,{pulseArea});
  study({
    group:'Filtering thin stripes',selector:'Pixel estimate',question:'Why do extra stripes appear as a pattern gets smaller?',
    controls:[['Cycles per unit/12 310 2//At 180 cycles every original pixel covers one whole period across a horizontal row.',136],tilt,spin],
    refs:'sample filter fwidth smooth',heading:'Estimate how much of the pixel is covered',
    evidence:'This study shades a 720 by 360 grid before the browser fits it into the page. A hard threshold samples the center. Supersampling checks four subpixels. The other two methods use the sum of the horizontal and vertical rates of change of the continuous phase. This gives a footprint to soften the boundary or integrate the signal. A one-dimensional box is exact for an axis-aligned stripe. At an angle it approximates the distribution across the square.',
    experiment:'Set Normal angle to zero and Cycles per unit to 180. Compare the center sample with the box average. Move Phase. An exact whole-period average stays at one half.',
    glsl:[
      stripe('return step(0.5, fract(u));'),
      stripe('vec2 v = 0.25 * vec2(dFdx(u), dFdy(u));\n  vec4 d = vec4(v.x + v.y, v.x - v.y, -v.x + v.y, -v.x - v.y);\n  return dot(step(vec4(0.5), fract(u + d)), vec4(0.25));'),
      stripe('float w = 0.5 * fwidth(u);\n  return smoothstep(-w, w, 0.25 - abs(fract(u - 0.25) - 0.5));'),
      stripe('float w = fwidth(u);\n  return (area(u + 0.5*w) - area(u - 0.5*w))/w;', 'float area(float t){return floor(t)*0.5+max(fract(t)-0.5,0.0);}\n')
    ],
    choices:['Point','Four samples','Soft footprint','Box average'],
    rows:[
      ['point-stripes','Single pixel sample',(f,a,phase)=>{
        const u=direction(f,a,phase);
        return (x,y)=>Number(fract(u(x,y))>=.5);
      },'Each pixel takes just one reading. A grid can repeatedly catch the same part of a narrow stripe, producing broad false bands.',
      'A stationary image can look acceptable until the phase shifts. Shrinking the preview adds another resampling step.',
      'Watch for unexpectedly wide stripes at high frequencies.',
      'Use a single center sample as the baseline for diagnosing stripe aliasing. Preserve the original frequency and render size.',
      'Slide the phase by half a period. Check whether broad bands move despite the fine spacing.','aliasing undersampling false bands'],

      ['subpixel-grid','Four subpixel samples',(f,a,phase)=>{
        const u=direction(f,a,phase),dx=cos(a*PI/180)*f/720,dy=sin(a*PI/180)*f/720;
        return (x,y)=>{
          const s=u(x,y);
          return ((fract(s+dx+dy)>=.5)+(fract(s+dx-dy)>=.5)+(fract(s-dx+dy)>=.5)+(fract(s-dx-dy)>=.5))*.25;
        };
      },'Four tests at quarter-pixel offsets give intermediate coverage when a stripe cuts through the pixel.',
      'A fixed grid can still lock onto a repeating signal. Four evaluations also cost more than one.',
      'Inspect the gray steps near an edge at 12 cycles per unit.',
      'Average a 2 by 2 grid of evenly spaced subpixel mask samples. Keep the output resolution and stripe rule fixed.',
      'Verify coverage changes in quarter steps and test at a second orientation for residual bands.','supersampling 2x2 subpixel mask'],

      ['fwidth-edge','Derivative edge width',(f,a,phase)=>{
        const u=direction(f,a,phase),w=f*(abs(cos(a*PI/180))+abs(sin(a*PI/180)))/360;
        return (x,y)=>smooth(-w,w,.25-abs(fract(u(x,y)-.25)-.5));
      },'Screen derivatives estimate the span of a pixel across the stripes. Softening a boundary over that span adapts its width to the viewing scale.',
      'A smooth threshold treats each edge locally. Several transitions inside one pixel can still leave ripples.',
      'Compare the edge softness at 12 and 136 cycles per unit.',
      'Use fwidth on the continuous stripe coordinate to feather each threshold. Keep period and phase fixed.',
      'Inspect shallow angles. Check the derivative before the phase wraps and compare with a many-sample reference.','fwidth smoothstep analytic antialiasing'],

      ['box-stripes','Integrated box average',(f,a,phase)=>{
        const u=direction(f,a,phase),w=f*(abs(cos(a*PI/180))+abs(sin(a*PI/180)))/180;
        return (x,y)=>{
          const s=u(x,y);
          return (pulseArea(s+w/2)-pulseArea(s-w/2))/w;
        };
      },'An accumulated area function counts every stripe inside a short interval. Dividing by its width yields a stable average for very fine repeats.',
      'At diagonal angles the pixel covers some phases more often than others. This equal-weight interval then gives an approximation.',
      'At zero degrees and 180 cycles per unit the whole field should settle to one tone.',
      'Integrate the periodic stripe mask across the projected pixel footprint. Preserve stripe positions and high-resolution appearance.',
      'Set the footprint to one or two full periods. Every phase should produce 50 percent coverage.','box filter prefilter integration']
    ]
  });

  Object.assign(sources,{
    transforms:['MIT · Inverse image warping and coordinates','https://visionbook.mit.edu/homogeneous_coordinates.html'],
    order:['University of Illinois Chicago · Composite transforms','https://www.cs.uic.edu/~jbell/CourseNotes/ComputerGraphics/2DTransforms.html'],
    moire:['MathWorld · Moiré pattern','https://mathworld.wolfram.com/MoirePattern.html'],
    ease:['Ken Perlin · Improving noise and the quintic fade','https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-5-implementing-improved-perlin-noise']
  });
  const fade=t=>t*t*t*(t*(t*6-15)+10);
  const lobes=(n,w)=> (x,y)=>clamp(.5+(cos(PI*(n*x+y*y*2))-.25)*50/w);
  Object.assign(helpers,{fade,lobes});
  study({
    group:'Feather a mask',selector:'Edge curve',question:'How can I hide the hard shoulders where a mask fades out?',
    controls:[['Transition width/10 120 5/%/Grow the input interval before it clamps to solid ink.',85],['Bend repeats/1 8 1//Change how often the curved stripe crosses the frame.',3]],
    refs:'smooth wave ease',heading:'The same transition endpoints can hide different slopes',
    evidence:'The mask clips a cosine into a flat interior and exterior. Linear interpolation meets those flat regions with a sudden change in slope. The cubic smoothstep has zero slope at each end. Perlin’s fifth-degree fade also makes the second derivative zero there. These are three blends across the same interval. A wider mask has a different effect from changing the easing curve.',
    experiment:'Set the transition width to 120 and use Scan profile. Compare the slope at the end of each flat step. Switch to Contours to see how closely equal-value lines cluster.',
    rows:[
      ['linear-feather','Linear feather',(w,n)=>lobes(n,w),
      'A straight ramp in the input mask gives equal output changes for equal changes of that input. Its edge positions are easy to predict.',
      'The flat sections meet the ramp at a corner in the transfer curve. Lighting a relief made from it can expose a ridge.',
      'Look for abrupt shoulders where the stripe becomes solid.',
      'Remap the mask through a clamped linear interval. Preserve its threshold and outer endpoints.',
      'Check the start, midpoint and end of the fade. A quarter of the input interval must give one quarter coverage.','linearstep clamp smooth mask'],
      ['smoothstep','Cubic smoothstep',(w,n)=>{
        const t=lobes(n,w);
        return (x,y)=>smooth(0,1,t(x,y));
      },'A cubic curve eases into and out of a transition. The fade meets the solid regions without a jump in slope.',
      'The middle becomes steeper. Very narrow edges can still shimmer and equal or reversed bounds have no defined result in GLSL.',
      'Trace the rounded shoulders at the top and bottom of the scan.',
      'Feather the mask using cubic smoothstep. Keep its transition width and midpoint fixed.',
      'Confirm the fade reaches exactly zero and one and the one-sided slopes flatten at both ends.','cubic Hermite interpolation'],
      ['quintic-fade','Quintic fade',(w,n)=>{
        const t=lobes(n,w);
        return (x,y)=>fade(t(x,y));
      },'A fifth-degree curve flattens both slope and curvature at the endpoints. This helps when another operation reads changes in the slope.',
      'The transition concentrates around the middle. It can look narrower even with the same numerical bounds.',
      'Compare how long the trace stays near each flat region.',
      'Use a quintic fade before deriving the surface normals. Keep the same threshold interval.',
      'Confirm zero first and second derivatives at both endpoints. Compare the middle slope with a cubic fade.','smootherstep fifth order Perlin']
    ]
  });

  // One asymmetric enamel feather makes rotations and reflections legible.
  const feather=(x,y)=>{
    const rim=hypot(x/.37,y/.185);
    const panel=.68+.25*cos(8*x-6*y);
    const eye=hypot(x-.177,y-.035);
    return mix(.05,
      panel-.32*smooth(.0,.04,abs(y-x*.18))+.35*(1-smooth(.043,.061,eye)),1-smooth(.94,1,rim));
  };
  Object.assign(helpers,{feather});
  study({
    group:'Move the sample point',selector:'Motion',question:'Why does my pattern orbit the origin when I want it to spin in place?',
    controls:[['Offset/0 110 5/%/100 means one coordinate unit to the right in the starting pose.',70],spin],
    refs:'transform order',heading:'Drawing with the inverse transform',
    evidence:'To draw an object at a new position, the shader asks which point of the original object belongs under each output pixel. It undoes the last visible move first. Translating then rotating carries the center around the origin. Rotating then translating leaves the center fixed. A counter-rotation can carry the object along the same path while keeping it upright.',
    experiment:'Set Phase to 90° and Offset to 70. Compare the location of the center and the direction of the small bright eye. Play phase to see the paths.',
    palette:'malachite',
    rows:[
      ['pivot-spin','Spin in place',(distance,phase)=>{
        const c=cos(phase*PI/180),s=sin(phase*PI/180),dx=distance/100;
        return (x,y)=>feather((x-dx)*c+y*s,y*c-(x-dx)*s);
      },'Subtracting the desired center first gives local coordinates. Rotating them turns the shape around its own center.',
      'A misplaced origin still produces an arc. The center must use the same units as the sample point.',
      'The eye turns while the center stays on the right.',
      'Rotate the motif about its own pivot. Preserve the pivot’s position in the frame and the period of the turn.',
      'Test a quarter and half turn. The center should remain fixed while the eye changes sides.','local rotation pivot origin matrix'],
      ['pivot-orbit','Orbit and turn',(distance,phase)=>{
        const c=cos(phase*PI/180),s=sin(phase*PI/180);
        return (x,y)=>feather(x*c+y*s-distance/100,y*c-x*s);
      },'Moving away from the origin before turning creates a circular path. The whole motif turns along with its position.',
      'A large orbit can move the motif outside the frame. Increase the field of view or reduce the radius.',
      'Follow the eye around the origin and see how it keeps pointing outward.',
      'Translate the motif along its local axis and rotate the whole arrangement around the shared origin. Keep the radius constant.',
      'After a quarter turn the center should sit above the origin. Check that the local axis rotated by the same angle.','transform order translation rotation'],
      ['pivot-counter','Counter-rotation',(distance,phase)=>{
        const dx=distance/100*cos(phase*PI/180),dy=distance/100*sin(phase*PI/180);
        return (x,y)=>feather(x-dx,y-dy);
      },'An orbit can move the center without rotating the motif. Computing the circular offset separately leaves the local axes upright.',
      'This keeps a label readable but makes a moving arrow point sideways through part of its route.',
      'Track the eye. It stays at the right of the motif throughout the orbit.',
      'Move the subject along the same circular path while canceling its inherited rotation. Preserve speed and radius.',
      'At zero, quarter and half turns compare the eye’s direction relative to the screen. It should stay horizontal.','world orientation locked rotation']
    ]
  });

  study({
    group:'Polar patterns',selector:'Coordinate',question:'How do I wind straight bands into a spiral with controllable spacing?',
    controls:[['Repeats/2 16 1//Use an integer count to meet at the angle wrap. Rings count radial periods per unit.',6],spin],
    refs:'shape arch log',heading:'A straight ramp can travel around a center',
    evidence:'An angle advances by one full turn around the origin. A periodic function with an integer number of cycles closes across the angular seam. Adding radius creates evenly spaced turns. Using log radius gives a constant scale factor between turns instead. The examples soften the very center because angle has no unique value at the origin.',
    experiment:'Choose Grayscale, keep the repeat count at six and compare a ray from the center to the right edge. Check whether successive ridges have equal gaps or equal radius ratios.',
    palette:'opal',
    rows:[
      ['radial-rings','Concentric rings',(n,phase)=>(x,y)=>.5+.5*cos(2*PI*(n*hypot(x,y)+phase/360)),
      'Equal distances from the center share a value. Applying a periodic function to radius turns each repeat into a ring.',
      'Circular spacing needs equal units on both axes. Stretching normalized screen coordinates produces ellipses.',
      'Measure adjacent rings on the horizontal and vertical axes.',
      'Drive evenly spaced rings with distance from the center. Preserve the spacing as the viewport changes shape.',
      'At the same radius all angles should have the same value. Check one horizontal and one vertical diameter.','polar radial gradient concentric circles'],
      ['angular-spokes','Angular spokes',(n,phase)=>(x,y)=>.5+.5*smooth(0,.06,hypot(x,y))*cos(n*atan2(y,x)+phase*PI/180),
      'Coordinates at the same angle share a value. Repeating around one turn makes spokes that widen with distance from the center.',
      'Angular samples crowd together at the hub. A fractional repeat count can leave a visible radial seam.',
      'Count bright sectors around the softened hub.',
      'Repeat a periodic mask around the full angle of the sample point. Keep the hub position fixed and soften the center.',
      'Count the spokes and compare both sides of the negative horizontal axis. There should be no broken sector.','atan2 polar starburst'],
      ['linear-spiral','Archimedean spiral',(n,phase)=>(x,y)=>{
        const r=hypot(x,y);
        return .5+.5*smooth(0,.04,r)*cos(n*(atan2(y,x)-5*r)+phase*PI/180);
      },'Turning the pattern by a fixed angle for each unit of radius makes the ridges wind around the center at even radial intervals.',
      'Equal radial gaps do not imply equal thickness perpendicular to an arm, especially near the hub.',
      'Compare the gaps along a straight ray as it crosses the arms.',
      'Use an Archimedean spiral field with evenly spaced arms. Preserve the center and repeat count.',
      'Take three consecutive peak radii on the same ray. Verify that successive differences match.','Archimedes spiral constant spacing'],
      ['log-spiral','Logarithmic spiral',(n,phase)=>(x,y)=>{
        const r=hypot(x,y);
        return .5+.5*smooth(.015,.1,r)*cos(n*(atan2(y,x)-2*log(max(.001,r)))+phase*PI/180);
      },'Turning by the logarithm of radius makes each winding a scaled copy. Outer gaps grow while the center tightens.',
      'Zero has no finite logarithm. Clamp its input and fade details too small to sample.',
      'Follow the growing gaps from the center toward the edge.',
      'Use a logarithmic spiral to increase spacing toward the rim. Keep the angular repeats and center fixed.',
      'Compare ratios of consecutive peak radii outside the softened hub. The ratios should agree.','equiangular growth spiral log polar']
    ]
  });

  study({
    group:'Overlapping grids',selector:'Overlay',question:'Where do the large wavy bands between two fine patterns come from?',
    controls:[['Line frequency/3 36 1//Keep the base spacing fixed while changing the second layer.',16],['Mismatch/1 18 1//The number sets degrees of rotation, percent frequency change or hundredths of an origin shift.',8]],
    refs:'moire sample',heading:'A second scale emerges from two layers',
    evidence:'Superimposed regular patterns form moiré when their alignment slowly slips. These illustrations multiply two nonnegative gratings, so areas where bright bands line up transmit more. The broad bands are present in the continuous product. Additional false patterns can come from the pixel grid when the preview shrinks.',
    experiment:'Pin the result. Increase the mismatch and count broad bands at unchanged line frequency. Enlarge the view to distinguish the two-layer pattern from display artifacts.',
    palette:'indigo',
    rows:[
      ['moire-angle','Rotated gratings',(f,k)=>{
        const a=k*PI/180,c=cos(a),s=sin(a);
        return (x,y)=>(1+cos(2*PI*f*x))*(1+cos(2*PI*f*(c*x+s*y)))/4;
      },'A small rotation lets parallel-looking lines drift into and out of alignment. Their product exposes a much coarser crossing rhythm.',
      'Closely aligned layers can make strong bands even when each layer looks clean on its own.',
      'Look for broad, nearly horizontal stripes crossing the fine vertical ones.',
      'Overlay two equal-density gratings at a small angle. Preserve their original spacing and multiply the two masks.',
      'Double the small angle. The broad bands should get closer while the base period stays fixed.','moiré interference angle screens'],
      ['moire-pitch','Unequal line spacing',(f,k)=>(x,y)=>(1+cos(2*PI*f*x))*(1+cos(2*PI*f*x*(1+k/100)))/4,
      'A small spacing mismatch makes one grating gain a full cycle on the other. The difference in frequency sets the broad repeat.',
      'A slight mismatch may require a wide frame before you can see an entire beat.',
      'Follow the wide vertical groups of lines across the picture.',
      'Combine parallel gratings with slightly different pitches. Keep the first frequency fixed and measure the resulting beat spacing.',
      'The continuous product includes a difference frequency equal to the absolute difference in cycles per unit. Compare this with a scan one coordinate unit wide.','beat frequency pitch interference'],
      ['moire-rings','Offset ring centers',(f,k)=>(x,y)=>(1+cos(2*PI*f*hypot(x-k/100,y)))*(1+cos(2*PI*f*hypot(x+k/100,y)))/4,
      'Two sets of rings agree along paths of constant distance difference. Those curved alignments form broad fans around the centers.',
      'Very small offsets produce little variation in the distance difference. The rings then look like a single set.',
      'Find the aligned vertical bisector between the two centers.',
      'Superimpose equal-period circular gratings from two separated origins. Keep both radii scales identical.',
      'Check the perpendicular bisector for equal phase and verify left-right symmetry after changing separation.','circular moire fringes']
    ]
  });
})();
