// Drive both gates from the same synthetic tilt. Angles increase toward screen-up.
(() => {
  'use strict';
  const {lab,trace,deg,clamp,pct,round}=window.guide.movement;
  const polar=(r,a)=>[r*Math.cos(a*deg),r*Math.sin(a*deg)];
  const shifted=(x,d)=>Math.sign(x)*clamp((Math.abs(x)-d)/(1-d));
  const tilt=t=>clamp(Math.min((t-.12)/1.16,(2.93-t)/1.16));
  const heading=['Direction',-179,180,17,1,'°','Zero points right. At 45° both axes contribute equally.'];
  const reach=['Stick reach',0,100,86,1,'%','How far the synthetic thumb moves toward the rim.'];
  const inner=['Inner threshold',0,55,26,1,'%','Raw travel to reject near the center.'];
  function stick(meta,raw,apply){
    const run=trace({kind:'stick',duration:3,focus:1.45,unit:'%',range:[0,105],...meta},(t,d,i,mark)=>{
      const [x,y]=raw(t),[ox,oy]=apply(x,y);
      const a=Math.hypot(x,y),b=Math.hypot(ox,oy);
      if(b>.00001)mark('First output',t);
      const direction=Math.atan2(oy,ox)/deg;
      return {x,y,ox,oy,raw:100*a,out:100*b,state:b<.00001?'Idle':'Heading '+round(direction,1)+'°'};
    });
    const peak=Math.max(...run.points.map(p=>p.out));
    run.summary='Peak output '+round(peak,1)+'%';
    return run;
  }

  lab({
    group:'Stick drift',selector:'Center filter',
    question:'How do I stop a character creeping forward with a resting stick?',
    heading:'A circle or a cross around center',refs:'xinput sutphin thumb unity',
    evidence:'Microsoft advises checking several controllers because idle readings vary. Sutphin contrasts per-axis rejection with a radius test. A hard gate suddenly exposes the full raw value at its edge. Remapping the remaining travel removes that step. The hybrid shown here follows Minimuino, adding scaled axis thresholds proportional to the other component after the circular test.',
    experiment:'Set Direction to 17° and scrub slowly across the first output. Compare the output heading with the raw angle, then try a 45° push and the same threshold.',
    fields:[inner,heading,reach],
    rows:[
      ['axial-deadzone','Axial dead zone','Testing each axis separately keeps a shallow diagonal on a straight rail until the smaller input clears its own threshold.','A small course correction can disappear entirely. A diagonal must travel farther to wake up than a push along one axis.','Watch the vertical component switch on late, or stay at zero.','Gate each stick component independently before movement. Keep the existing maximum speed.','Sweep the stick slowly along both axes and both diagonals. Log each component immediately before and after the threshold.'],
      ['radial-deadzone','Hard radial dead zone','A circle rejects short pushes in every direction. Once the stick clears it, the raw angle and length pass through together.','The first accepted speed jumps from zero to the edge of the circle. That can spoil a slow walk.','Pause at First output. Compare the height of the step with the circle radius.','Test stick magnitude against a circular inner threshold. Preserve direction and pass the original vector outside it.','Measure the smallest accepted magnitude in eight directions. Verify the idle disk and the abrupt jump at its boundary.'],
      ['scaled-radial','Scaled radial dead zone','Spreading the usable part of the radius over the full speed range lets motion start gently outside the idle circle.','A large dead zone leaves less physical room for speed control. Direction can still wobble close to center.','Look at the rising edge of the mint trace. It starts near zero instead of leaping to the raw value.','Remap the active stick radius linearly from zero to full while preserving heading. Keep keyboard movement unchanged.','Check center, inner edge, midpoint of the usable range and rim. Expect zero, zero, half speed and full speed.','analog drift slow walk radial stick'],
      ['hybrid-deadzone','Hybrid dead zone','A radial filter calms the center. A second filter suppresses small sideways deviations more strongly as the other axis grows.','The second pass changes the angle and can reduce diagonal speed even at the rim.','At 17° compare both direction and length with the scaled radial version.','Apply scaled radial filtering first, then a sloped, rescaled threshold per axis. Use the same input pair to compute both thresholds.','Try small circular motions and nearly straight runs. Confirm the center stays quiet and measure any speed lost on diagonals.']
    ]
  },(m,zone,a,r)=>stick({zone:zone/100,gate:m===0?'cross':'circle'},t=>polar(r/100*tilt(t),a),(x,y)=>{
    const d=zone/100,l=Math.hypot(x,y);
    if(!m)return [Math.abs(x)>d?x:0,Math.abs(y)>d?y:0];
    if(l<=d)return [0,0];
    if(m===1)return [x,y];
    const k=clamp((l-d)/(1-d))/l,X=x*k,Y=y*k;
    return m===2?[X,Y]:[shifted(X,d*Math.abs(Y)),shifted(Y,d*Math.abs(X))];
  }));

  lab({
    group:'Stick travel',selector:'Rim behavior',
    question:'Why does pushing the stick all the way still leave me walking?',
    heading:'Where full speed begins',refs:'hyper unity steam access',
    evidence:'Hypersect describes checking the hardware around the whole rim, including after rotating the stick. A smaller outer threshold can recover full speed on a worn controller. Valve also documents a separate outer ring that can trigger a sprint action. Here the ring switches directly to full speed as a design example.',
    experiment:'Choose 84% stick reach and a full-speed ring at 80%. Compare the last part of the push, then lower reach until the ring is missed.',
    fields:[['Full-speed ring',56,100,80,1,'%','Radius that grants the highest speed.'],['Stick reach',0,100,84,1,'%'],['Idle radius',0,40,12,1,'%'],['Direction',-179,180,33,1,'°']],
    rows:[
      ['outer-deadzone','Outer dead zone','Mapping the distance between two circles onto the whole speed range lets a short-travel stick reach full speed.','An outer circle too close to the center makes fine control harder because a short push covers more of the speed range.','The output reaches the rim before the raw stick does.','Rescale travel between independent inner and outer radii. Preserve direction and cap speed at the outer radius.','Test a slow push on each cardinal and diagonal. Full speed should start at the outer threshold and remain stable farther out.'],
      ['sprint-ring','Outer ring sprint','Crossing a radius can turn on a separate sprint action. Below that line this example reserves three tenths of top speed for sprinting.','A worn stick may never activate sprint. Near the threshold the action can flicker without a lower release point.','At the dashed ring, the output jumps across the reserved speed band.','Reserve ordinary stick travel for walking and trigger sprint at the rim. Preserve an alternative sprint binding.','Approach the threshold from both sides with noisy input. Verify the walk cap, sprint transition and behavior on a short-travel device.']
    ]
  },(m,ring,r,idle,a)=>stick({zone:idle/100,gate:'circle',outer:ring/100},t=>polar(r/100*tilt(t),a),(x,y)=>{
    const raw=100*Math.hypot(x,y),n=clamp((raw-idle)/(ring-idle));
    return polar(m&&raw+1e-8<ring ? .7*n : n,a);
  }));

  lab({
    group:'Analog response',selector:'Curve',
    question:'How can I make walking easier to control without slowing a full run?',
    heading:'Where a little more tilt buys more speed',refs:'hyper thumb access',
    evidence:'A magnitude curve redistributes sensitivity without rotating the stick. Minimuino shows powers above and below one. The third example divides two powers into a bounded S curve. These are illustrative response laws. They act on the radius left after calibration, so acceleration over time is a separate choice.',
    experiment:'Push to 50%, then to 90%. Compare output across curves. Set Power to one and look for the raw and mapped traces to coincide.',
    fields:[['Power',1,4,2,0.1,'','One leaves the radius unchanged.'],['Stick reach',0,100,65,1,'%'],heading],
    rows:[
      ['power-response','Power response','Squaring the radius turns half tilt into quarter speed. More physical travel is available for small speeds.','Powerful curves concentrate most of the speed change near the rim. Reaching a steady jog can get harder.','Compare the height of the two curves before the stick reaches its peak.','Raise calibrated stick radius to an adjustable exponent above one. Keep the heading and top speed.','At power two, check quarter speed at half tilt, rest at zero and full speed at the rim.'],
      ['root-response','Root response','Taking a root makes a short push produce more movement. A smaller physical range can reach a useful travel speed.','Any drift left after center calibration also gets amplified. Small speeds become harder to select.','Follow the steep initial response before full tilt.','Use a root response after drift rejection. Preserve the direction and maximum radius.','At power two confirm quarter tilt gives half speed. Inspect idle noise and let players reduce the gain.'],
      ['s-curve','S-shaped response','A gentle start, sensitive middle and gentle finish give more travel to very slow and nearly full movement.','Midrange changes can feel abrupt. The curve has no memory, so it cannot smooth jitter between samples.','The output falls below the raw value before half tilt and rises above it afterward.','Map normalized radius r to rᵖ divided by the sum of rᵖ and (1−r)ᵖ. Preserve heading.','Check symmetry around half speed and exact results at zero, half and full tilt. Sweep the middle slowly.']
    ]
  },(m,p,r,a)=>stick({},t=>polar(r/100*tilt(t),a),(x,y)=>{
    const l=clamp(Math.hypot(x,y)),q=l**p;
    return polar(m===0?q:m===1?l**(1/p):q/(q+(1-l)**p),a);
  }));

  lab({
    group:'Direction gates',selector:'Direction rule',
    question:'How do I stop diagonals slipping into a four-way movement game?',
    heading:'Which directions are legal?',refs:'steam thumb bind',
    evidence:'Valve documents four-way and eight-way gates for digital directions. This experiment keeps the analog length while constraining only direction. A third, continuous mapping multiplies the angle from the nearest cardinal by a factor that rises from zero to one before the diagonal. The three rules deliberately share one sweeping input.',
    experiment:'Scrub across 45° and compare the size of the turn. Increase the sweep to inspect more direction boundaries. Watch the final heading rather than the unchanged speed.',
    fields:[['Center heading',-179,180,29,1,'°'],['Sweep',10,175,70,1,'°','Total angle covered by the stick.'],reach],
    rows:[
      ['four-way','Four-way movement','Rounding to the nearest quarter turn restricts a continuous input to the four directions allowed by an orthogonal grid.','Tiny changes near a diagonal can switch the command by 90°. This demo assigns exact ties to the next counterclockwise sector.','Look for the output arrow jumping directly from right to up.','Constrain movement to the closest cardinal while retaining stick strength. Keep the existing dead zone.','Sweep through every diagonal in both directions. Verify the permitted headings, tie policy and retained strength.'],
      ['eight-way','Eight-way movement','Dividing a circle into eight wedges adds diagonals while limiting each turn between neighbors to 45°.','A diagonal chosen from a wedge cannot steer toward a target just a few degrees away.','Pause at the first new output heading and compare it with the raw stick.','Divide the active stick circle into eight equal sectors. Keep the same speed on straight and diagonal moves.','Check all eight sector centers and both sides of their boundaries. Verify diagonal vectors have the same length as cardinal ones.'],
      ['soft-cardinal','Soft cardinal guidance','Pulling the angle toward a nearby axis makes straight travel easier while leaving a continuous range between axes.','A stronger pull can hide a deliberate shallow turn. Corrections can speed up near the edge of the assisted sector.','Watch the arrow linger near horizontal before smoothly catching the raw angle.','Ease headings toward the nearest cardinal within 30°. Preserve stick length and let diagonals pass untouched.','Rotate into and out of every assisted sector. Check for continuity and compare raw versus corrected heading at 10°, 30° and 45°.']
    ]
  },(m,a,s,r)=>{
    const run=stick({sectors:[4,8,4][m],soft:m===2,angle:true,heading:a},t=>polar(r/100,a-s*.5*Math.cos(t*2*Math.PI/3)),(x,y)=>{
      const angle=Math.atan2(y,x)/deg,k=m===1?45:90,b=Math.floor(angle/k+.5+1e-10)*k,d=angle-b;
      return polar(r/100,b+(m===2?d*clamp(Math.abs(d)/30):0));
    });
    run.marks=[['Sweep start',0],['Sweep end',180]];
    run.summary='Travel '+s+'° · '+r+'% strength';
    return run;
  });

  lab({
    group:'Diagonal speed',selector:'Vector limit',
    question:'Why does holding two directions make the player move faster?',
    heading:'One direction, two active axes',refs:'bind actions slide quake',
    evidence:'Two perpendicular unit inputs sum to a vector of length √2. Unity offers normalized and unnormalized digital composites. Godot limits the length of get_vector. The final alternative follows the idea in id Software’s PM_CmdScale, using the strongest component as the intended speed. Here both axes can be partially pressed to expose differences hidden by digital keys.',
    experiment:'Start both axes at 100%. Then set both to 40%. Check which methods collapse every nonzero input to a run and which retain partial speed.',
    fields:[['Horizontal',-100,100,100,1,'%'],['Vertical',-100,100,85,1,'%']],
    rows:[
      ['unbounded-axes','Independent axis speeds','Each axis can reach full speed independently. Moving diagonally then covers more ground per second.','On a timed route, players using two keys can outrun players using one.','The raw corner extends beyond the circular speed limit.','Expose the combined length of independent movement axes. Keep the per-axis speeds and measure the diagonal advantage before changing it.','Compare one and two fully pressed keys. A unit square corner should measure about 1.414 times the cardinal speed.'],
      ['unit-direction','Unit direction','Dividing a nonzero vector by its length gives every heading the same speed. This works well for digital directions.','Any accepted tilt now commands a full run. Apply drift rejection first and handle zero explicitly.','The output touches its circle as soon as the push starts.','Normalize nonzero digital directions to unit length. Keep analog strength separate and preserve the idle state.','Try no keys, every cardinal and every diagonal. Confirm no invalid direction at rest and equal speed elsewhere.'],
      ['magnitude-limit','Clamp vector length','Only inputs longer than one are shortened. Diagonal boosts disappear while small analog movements stay small.','Independent directional speed limits, such as a slow backpedal, require a different boundary.','The output follows the input until it hits the unit circle.','Limit the combined input vector to length one before applying run speed. Preserve the angle and every vector inside the circle.','Check a 0.3 by 0.4 input keeps length 0.5 and a full diagonal lands on the unit circle.'],
      ['strongest-axis','Strongest axis scaling','Using the larger absolute component as speed keeps partial diagonal presses as slow as their strongest single axis.','A circular stick at 45° cannot reach full output under this rule. It suits a square command range better.','Set both axes to 50%. The arrow ends at half speed, short of the raw diagonal.','Set the combined heading from both axes but scale its length to the stronger component. Preserve zero and avoid division at rest.','Check equal half presses produce half speed, and a 1 by 0.5 press keeps full length at the expected angle.']
    ]
  },(m,x,y)=>stick({square:true,range:[0,145]},t=>[tilt(t)*x/100,tilt(t)*y/100],(a,b)=>{
    const l=Math.hypot(a,b);
    const f=!l?0:[1,1/l,1/Math.max(1,l),Math.max(Math.abs(a),Math.abs(b))/l][m];
    return [a*f,b*f];
  }));
})();
