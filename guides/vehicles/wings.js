// Aerodynamic geometry and algebra for a fictional wing. No aerodynamic
// coefficient is inferred from a drawn shape or an animated hinge.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {round,turn,deg,dashed,arrow,dimension,pin,plate,study}=g.vehicle;
  const geometry=['NASA Glenn · Wing geometry','https://www.grc.nasa.gov/www/k-12/VirtualAero/BottleRocket/airplane/geom.html'];
  const contour=['Stanford · Four-digit NACA sections','https://web.stanford.edu/~cantwell/AA200_Course_Material/The%20NACA%20airfoil%20series.pdf#page=1'];
  const parts=['NASA Glenn · Airplane parts and function','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/airplane-parts-function/'];
  const area=['NASA Glenn · Wing area','https://www.grc.nasa.gov/www/k-12/VirtualAero/BottleRocket/airplane/area.html'];
  const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const closed=(k,pts,ink,fill,w=2)=>k.line([...pts,pts[0]],ink,w,fill);
  M.planform=(m,span,root,station)=>{
    const at=u=>{
      const v=Math.abs(u),c=root*[1,1-.6*v,Math.sqrt(Math.max(0,1-v*v)),1-.6*v,1-v][m];
      // Aft coordinate of each leading edge relative to the root quarter chord.
      const offset=[-.25*root,-.25*c,.25*root-.5*c,.5*span*v*Math.tan(26*Math.PI/180)-.25*c,.75*root-c][m];
      return {y:u*span/2,c,offset};
    };
    const S=root*span*[1,.7,Math.PI/4,.7,.5][m];
    return {at,S,AR:span**2/S,local:at(station/100)};
  };
  study({
    group:'Wing planforms',selector:'Outline',model:M.planform,
    question:'Which edges make a wing look swept, tapered or triangular from above?',
    controls:['Wingspan/7 16 0.5/ m','Root chord/1.6 4.6 0.1/ m','Measure along half-span/5 95 5/%'],
    defaults:[13,3,70],
    links:[['Arizona State · Wing planform families','https://control.asu.edu/Classes/MMAE441/Aircraft/441Lecture3.pdf#page=4'],geometry,area],
    heading:'One span, several chord distributions',
    evidence:'Chord runs from leading to trailing edge at a given station. Span is the tip-to-tip distance. Integrate the chord across the full span, including the center, to get this reference area S. Aspect ratio is span squared divided by S. The tapered and swept examples share a 0.4 tip-to-root ratio. The swept version offsets their quarter chords by 26°.',
    experiment:'Compare the tapered and swept wings at the same span and root chord. Move the measuring line outboard in both. Local chord, area and aspect ratio agree even as the leading edge falls back.',
    rows:[
      ['rectangular-wing','Rectangular wing','Parallel leading and trailing edges keep the same chord across the span. Area is simply span times chord.','Equal chords do not imply equal lift at every span station. Twist and wingtip effects matter.','Move the rust measuring line. Its length stays fixed from root to tip.','Draw a top view of a constant-chord wing. Preserve its span. Measure three stations and verify the full rectangular reference area.','straight rectangular planform airplane aircraft'],
      ['tapered-wing','Tapered wing','The chord gets shorter toward the tip. Here the leading and trailing edges converge around a fixed quarter-chord line.','An angled leading edge can appear even when quarter-chord sweep is zero. State which line measures sweep.','Compare the amber quarter-chord line with the slanted leading edge.','Use a linearly tapered wing with tip chord 40 percent of root. Keep the quarter-chord line straight across. Verify the trapezoidal area.','taper ratio narrow tip aircraft planform'],
      ['elliptical-wing','Elliptical wing','A smoothly curved outline narrows increasingly quickly near each tip. Its local chords follow the widths of an ellipse.','An elliptical planform does not guarantee an elliptical lift distribution. Twist and section choice affect loading.','Trace the rounded edge near the outermost station. Compare chord loss with the linear taper.','Shape a wing as a complete ellipse. Hold span and root chord. Verify area equals π times span times root chord divided by four.','rounded tip aircraft ellipse wing planform'],
      ['swept-wing','Swept wing','Moving each outboard section aft angles the whole quarter-chord line. The same sections can slide without changing their length or total area.','Leading-edge and quarter-chord sweep can differ. This sketch describes shape only.','Compare the diagonal gold line with the straight one on the matching tapered wing.','Sweep the quarter-chord line back by 26 degrees. Preserve span and the full chord distribution. Confirm projected area and aspect ratio do not change.','airplane sweepback aircraft planform'],
      ['delta-wing','Delta wing','The straight trailing edge meets a sharply swept leading edge at each tip. The resulting triangular planform fills half its bounding rectangle.','Real deltas can have cropped tips or multiple sweep angles. A triangular outline alone says little about handling.','Look at the straight rear edge and the chord shrinking to zero.','Create a simple triangular delta wing with a straight trailing edge. Preserve root chord and span. Verify the planform area against half the bounding rectangle.','aircraft triangle wing swept delta']
    ],
    render(k,s,[m,span,root,station]){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      const h=M.planform(m,span,root,station),scale=34,top=202;
      const point=(u,t=0)=>{const a=h.at(u);return [360+a.y*scale,top+(a.offset+t*a.c)*scale]};
      head(s.title,'Plan view · nose up');
      plate(k,21,59,678,334);
      dimension(k,360-span*scale/2,360+span*scale/2,96,span+' m span');
      const wing=series(120,t=>point(2*t-1)).concat(series(120,t=>point(1-2*t,1)));
      closed(k,wing,ink,k.gradient(0,155,0,323,'#3a8a8b','#13666f','#154456'),2.3);
      for(const d of [-1,1])for(let i=1;i<9;i++)line([point(d*i/9),point(d*i/9,1)],'#9cc9c8',.8);
      dashed(k,series(100,t=>point(2*t-1,.25)),k.gold,3.8,7);
      k.path('M360 103 Q337 110 339 161 L345 277 L351 316 L286 338 L283 353 L354 344 Q360 374 366 344 L437 353 L434 338 L369 316 L375 277 L381 161 Q383 110 360 103Z',k.gradient(338,0,378,0,'#c27838','#ffdf9a','#ec9b4e'),ink,2.1);
      k.path('M346 155 Q360 119 374 155 L371 176 Q360 166 349 176Z',ink);
      box(357,299,6,56,rust,2);
      const u=station/100,[x,y]=point(u),end=point(u,1);
      line([[x,y],end],'#ffcfaa',7);line([[x,y],end],rust,3.2);
      pin(k,x,y,4.7);pin(k,...end,4.7);
      word('Local chord   '+round(h.local.c,2)+' m',46,378,18,rust,680);
      word('Gold   ¼ chord',674,378,17,ink,600,'right');
      foot('Reference area   '+round(h.S,2)+' m²','Aspect ratio   '+round(h.AR,2));
    }
  });

  // Conventional four-digit thickness polynomial with the small finite
  // trailing-edge gap. Both surfaces offset normal to the mean line.
  M.airfoil=(camber,position,thickness,station)=>{
    const m=camber/100,p=position/100,t=thickness/100;
    const at=x=>{
      const before=x<p,f=m/(before?p*p:(1-p)**2);
      const z=before?f*(2*p*x-x*x):f*(1-2*p+2*p*x-x*x);
      const slope=Math.atan(2*f*(p-x));
      const y=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x**2+.2843*x**3-.1015*x**4);
      const skin=side=>[x-side*y*Math.sin(slope),z+side*y*Math.cos(slope)];
      return {mean:[x,z],upper:skin(1),lower:skin(-1),width:2*y};
    };
    return {at,local:at(station/100)};
  };
  const corners=(h,a=0,b=1)=>series(100,t=>h.at(a+(b-a)*t*t).upper).concat(series(100,t=>h.at(a+(b-a)*(1-t)**2).lower));
  study({
    group:'Airfoil sections',selector:'Section feature',model:M.airfoil,
    question:'How can two wings with equal thickness still curve differently?',
    controls:['Maximum camber/1 7/%','Camber location/20 80 10/% chord','Nominal thickness/6 20/% chord','Section station/5 95 5/% chord'],
    defaults:[4,40,15,30],
    links:[contour,['Virginia Tech · Airfoil geometry','https://archive.aoe.vt.edu/mason/Mason_f/ConfigAeroAppA.pdf#page=3'],['University of South Carolina · NACA section code','https://people.math.sc.edu/Burkardt/py_src/naca/naca.html']],
    heading:'Build the profile from a mean line and a thickness law',
    evidence:'The first digit of a classic cambered four-digit NACA profile specifies maximum mean-line height in percent chord. The second gives its position in tenths of chord. The final two give nominal maximum thickness in percent. This construction uses the conventional finite trailing-edge gap and offsets both surfaces normal to the local mean line. The drawing has the same scale on both axes.',
    experiment:'Compare 2412 with 4412 at a station near 30 percent chord. Change just the first digit. Then move the camber peak while watching the separate station gauge and thickness readout.',
    rows:[
      ['airfoil-chord','Section chord','A straight reference joins the nose and trailing-edge midpoint. Moving a station measures a fraction of that line even though the skin curves above and below it.','Length along the skin exceeds its chordwise projection. A rounded nose complicates geometric leading-edge measurements.','The heavy straight segment ends directly under or above the local mean-line point.','Show the reference chord and a movable station on an airfoil section. Preserve the curved skin. Check station distance along the straight chord instead of along the surface.','chord line leading edge trailing edge airfoil aerofoil'],
      ['mean-camber','Mean camber line','The curve halfway between paired upper and lower surface points sets the bending of the section. More camber raises that curve while the nominal thickness law stays fixed.','The two points are paired along a local normal. A vertical average at the same screen x need not find the same curve.','Watch the rust line rise while the dark, straight chord remains fixed.','Build a cambered NACA section from a mean line and symmetric thickness offsets. Preserve chord and nominal thickness. Verify the paired surface midpoints lie on the mean line.','airfoil curvature mean line profile camber'],
      ['camber-location','Camber position','The peak can slide forward or aft at constant height. Two parabolic pieces meet there with a horizontal tangent.','Maximum camber and maximum thickness generally occur in different places. The second digit loses its role for a symmetric profile.','Move the gold peak along the chord. Compare its position with the thickness gauge.','Move the maximum camber from 40 to 60 percent chord. Preserve its height and the thickness distribution. Check continuity and zero mean-line slope at the new peak.','NACA 4 digit maximum camber position'],
      ['thickness-ratio','Thickness ratio','The local thickness measures across the profile normal to its mean line. The nominal ratio controls the thickness envelope for the entire section.','A measurement at one arbitrary station need not be the maximum. The original polynomial leaves a small trailing-edge thickness.','Slide the gauge toward the nose and then toward the trailing edge. Find the broadest region.','Overlay paired upper and lower points on a four-digit profile. Preserve maximum camber and its position. Verify their separation along the local normal against the thickness law.','airfoil section thickness to chord t c ratio']
    ],
    render(k,s,[m,c,p,t,q]){
      const {head,foot,word,ink,teal,rust,line}=k;
      const h=M.airfoil(c,p,t,q),mark=h.local,scale=574;
      const map=([x,z])=>[77+scale*x,248-scale*z];
      head(s.title,'NACA '+c+p/10+String(t).padStart(2,'0'));
      plate(k,21,59,678,330);
      dimension(k,77,651,106,'One reference chord',teal);
      closed(k,corners(h).map(map),ink,k.gradient(0,145,0,283,'#fef9eb','#99c9c4','#518993'),2.4);
      dashed(k,[[65,248],[659,248]],ink,1.8);
      const peak=map(h.at(p/100).mean),u=map(mark.upper),l=map(mark.lower),q0=map([q/100,0]);
      const mid=map(mark.mean);
      line(series(110,t=>map(h.at(t).mean)),m===1?rust:teal,m===1?4:2.2);
      line([peak,[peak[0],248]],m===2?rust:teal,m===2?4:1.7);
      pin(k,...peak,6.1);
      line([u,l],m===3?rust:ink,m===3?4.7:2);
      if(m===0)line([[77,248],q0],rust,4.5);
      if(m===3){pin(k,...u,4);pin(k,...l,4)}
      dashed(k,[mid,[q0[0],322]],ink,1.6);
      dimension(k,77,q0[0],322,null,rust);
      word('Station   '+q+'% chord',51,365,19,rust,660);
      word('Peak   '+c+'% at '+p+'%',665,365,19,teal,660,'right');
      foot('Local camber   '+round(100*mark.mean[1],2)+'%','Local thickness   '+round(100*mark.width,2)+'%');
    }
  });

  M.device=(mode,panel,travel,period,time)=>{
    const phase=.5+.5*Math.cos(2*Math.PI*time/period);
    const f=panel/100,start=mode===4?0:mode===5?.42:1-f;
    const hinge=mode===4?f:start;
    const dx=[0,0,.066,.19,-.1,0][mode]*phase;
    const dz=[0,0,-.04,-.075,-.056,0][mode]*phase;
    // The translating flap travels first, then turns more strongly.
    const angle=(mode>=4?1:-1)*travel*(mode===3?phase**2:phase);
    const a=angle*Math.PI/180;
    function move([x,z],height){
      const u=x-hinge,v=z-height;
      return [hinge+dx+u*Math.cos(a)-v*Math.sin(a),height+dz+u*Math.sin(a)+v*Math.cos(a)];
    }
    return {start,end:start+f,hinge,dx,dz,angle,phase,move};
  };
  study({
    group:'Moving wing sections',selector:'Surface',model:M.device,motion:true,
    question:'Which wing panels hinge, slide, open a gap or lift clear of the skin?',
    controls:['Panel chord/15 32/%','Full deflection/10 45/°','Deployment cycle/2 8 0.5/ s'],
    defaults:[25,28,5],
    links:[['FAA · Airframe mechanisms and flaps','https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/amt_airframe_hb_vol_1.pdf#page=56'],['FAA · Flight controls and flap types','https://www.faa.gov/documentlibrary/media/advisory_circular/ac_65-15a.pdf#page=33'],parts,contour],
    heading:'Watch both the hinge and the panel',
    evidence:'The fixed reference is a NACA 2414 section. Gold marks the moving pivot. Rust marks the panel. Translation distances, cut positions and the order of motion are illustrative. Slots and clearances are deliberately simplified. The demonstration shows mechanism families and makes no prediction of air flow, stall angle or change in lift.',
    experiment:'Pause near full extension. Compare a plain flap with a split flap, then compare the pivot paths of a slotted and a Fowler flap. Restore playback and follow the leading-edge panel in the opposite direction.',
    rows:[
      ['plain-flap','Plain flap','Rotating the whole trailing section downward changes the profile’s curvature. Both skins turn around a fixed hinge.','A simple hinge changes the contour without the large deliberate rearward translation of a Fowler system.','The upper and lower trailing surfaces move together. The gold hinge stays fixed.','Hinge the complete rear section downward. Preserve the forward profile. Verify the hinge is stationary and the trailing tip follows a circular arc.','airplane plain hinged flap high lift'],
      ['split-flap','Split flap','A panel separates downward from the lower surface while the original upper edge stays put. The open wedge makes the split visible.','This simplified thin panel does not model cavity flow or hinge loads.','Watch the upper skin remain at the old trailing edge as the lower panel falls away.','Animate a lower-surface split flap. Keep the upper trailing edge fixed. Check that the open wedge closes cleanly on retraction.','underside wing flap airfoil'],
      ['slotted-flap','Slotted flap','A gap connects the lower side to the upper side of the deployed flap. Air through a suitably shaped slot can help flow stay attached over the flap.','A visible gap alone does not ensure the right flow. Gap, overlap and local curvature matter.','Follow the separation between the main section and the rust panel at full extension.','Open one visible slot before the deflected trailing panel. Preserve the base section. Check the gap stays distinct from a sealed plain hinge.','high lift trailing edge slot airflow'],
      ['fowler-flap','Fowler flap','The flap travels aft as it deploys. The longer exposed chord can add plan area as well as curvature.','Actual tracks and links set the path. Many Fowler systems are also slotted, so the two names can apply together.','The gold pivot moves well behind its starting position before the panel reaches full angle.','Move a Fowler flap rearward along a track and increase its deflection later in the stroke. Preserve the leading edge. Verify both translation and rotation.','translating flap track carriage high lift extension'],
      ['leading-slat','Leading-edge slat','A forward element moves away from the nose, opening a passage near the leading edge. Its position distinguishes it from a trailing flap.','A fixed slot and a sliding slat can produce similar gaps. The mechanism here uses one illustrative motion path.','Look at the round nose moving forward and down while the trailing edge stays put.','Deploy an original leading-edge slat ahead of the main section. Preserve the trailing edge and show the open slot. Check it closes when retracted.','slat leading edge high lift device'],
      ['wing-spoiler','Wing spoiler','A panel rises from the upper surface into the flow. It can reduce local lift and increase drag without moving the trailing edge.','Symmetric and asymmetric deployment have different effects. This single section cannot show the resulting aircraft motion.','Look for the raised rust plate on top and the unchanged rear edge.','Hinge an upper-surface spoiler upward. Keep both wing edges fixed. Verify flush retraction and compare its motion with a downward flap.','airbrake spoileron lift dumper upper panel']
    ],
    render(k,s,[m,f,angle,period],time){
      const {head,foot,word,ink,teal,rust,line}=k;
      const d=M.device(m,f,angle,period,time),h=M.airfoil(2,40,14,30);
      const project=([x,z])=>[96+485*x,187-485*z];
      head(s.title,'Profile · nose left');
      plate(k,21,59,678,336);
      const sheet=m===1||m===5,side=m===1?'lower':'upper';
      const original=sheet?series(65,u=>h.at(d.start+(d.end-d.start)*u)[side]):corners(h,d.start,d.end);
      const height=h.at(d.hinge)[sheet?side:'mean'][1];
      const neutral=[d.hinge,height],pivot=project(d.move(neutral,height));
      const body=m===4?corners(h,d.end,1):corners(h,0,sheet?1:d.start);
      closed(k,body.map(project),ink,k.gradient(0,141,0,222,'#badfd4','#379298','#1d4958'),2.4);
      dashed(k,original.map(project),ink,1.8);
      const moved=original.map(p=>project(d.move(p,height)));
      if(sheet)line(moved,rust,7.5);else closed(k,moved,ink,'#e3884d',2.2);
      dashed(k,series(28,t=>project(M.device(m,f,angle,period,period*t/2).move(neutral,height))),rust,2.4);
      pin(k,...pivot,6.4);
      arrow(k,66,103,156,103,teal,3.8);
      word('Airflow direction',174,109,17,teal,630);
      const col=m===4?427:47,bar=m===4?47:382;
      word('Pivot travel',col,304,18,ink,620);
      word('Along chord   '+round(100*d.dx,1)+'%',col,334,18,rust,650);
      word('Down   '+round(-100*d.dz,1)+'%',col,363,18,rust,650);
      k.box(bar,358,276,12,'#bacfca',6);
      k.box(bar,358,276*d.phase,12,rust,6);
      foot('Panel angle   '+round(Math.abs(d.angle),1)+'°','Stroke   '+round(d.phase*100,0)+'%');
    }
  });
})();
