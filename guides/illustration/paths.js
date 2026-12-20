// The red path handle writes to ordinary workbench sliders. Pinning, reset,
// session restore and skill export use exactly the same coordinates.
(() => {
  const g=window.guide;
  const {mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  function direct(st){
    if(st.before)return;
    const cv=st.canvas;
    const controller=new AbortController();
    const listen=(name,fn)=>cv.addEventListener(name,fn,{signal:controller.signal});
    const note=document.createElement('span');
    note.textContent='Drag the red handle or focus the drawing and use the arrow keys. Shift moves farther.';
    note.id='vector-instructions';st.tools.append(note);
    cv.setAttribute('aria-describedby',note.id);
    cv.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight');
    cv.classList.add('drawing');cv.tabIndex=0;
    cv.style.touchAction='none';cv.style.cursor='crosshair';
    let id=null;
    function move(x,y){
      if(!Number.isFinite(x)||!Number.isFinite(y))return;
      for(const [i,n] of [[1,x],[2,y]]){
        const slider=document.getElementById('slider'+i);
        if(!slider)continue;
        slider.value=Math.round(n);
        if(+slider.value!==st.values[i])slider.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }
    const pointer=e=>{
      if(id!==e.pointerId)return;
      const b=cv.getBoundingClientRect();
      move((e.clientX-b.left)*720/b.width,(e.clientY-b.top)*460/b.height);
    };
    listen('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      id=e.pointerId;cv.setPointerCapture(id);pointer(e);
    });
    listen('pointermove',pointer);
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,e=>{
      if(e.pointerId===id)id=null;
    });
    listen('keydown',e=>{
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(!dir)return;
      e.preventDefault();
      const step=e.shiftKey?16:2;
      move(st.values[1]+step*dir[0],st.values[2]+step*dir[1]);
    });
    return {dispose(){
      controller.abort();
      cv.classList.remove('drawing');
      cv.style.removeProperty('touch-action');cv.style.removeProperty('cursor');
      for(const name of ['tabindex','aria-keyshortcuts','aria-describedby'])cv.removeAttribute(name);
    }};
  }
  function casteljau(points,t){
    const steps=[points];
    while(points.length>1){
      points=points.slice(1).map(([x,y],i)=>[mix(points[i][0],x,t),mix(points[i][1],y,t)]);
      steps.push(points);
    }
    return steps;
  }
  function leftHandle(mode,x,y){
    const d=Math.hypot(x-360,y-206);
    const scale=mode===2?1:89/d;
    return mode===0?[248,117]:[360-(x-360)*scale,206-(y-206)*scale];
  }
  Object.assign(g.illustrator,{direct,casteljau,leftHandle});
  function marker(k,p,active=false){
    k.oval(...p,active?10:5,active?10:5,active?k.rust:ivory,active?ivory:k.ink,2);
    if(active)k.oval(...p,3,3,ivory);
  }
  function anchor(k,p){k.box(p[0]-5,p[1]-5,10,10,ivory,0,k.ink,2)}
  function mesh(k,pts){
    k.c.setLineDash([6,4]);k.line(pts,muted,1.8);k.c.setLineDash([]);
  }
  const paths=['W3C · SVG path geometry','https://www.w3.org/TR/SVG/paths.html'];
  const mdn=['MDN · Quadratic and cubic paths','https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Paths'];
  series({
    group:'Pen segments',question:'Why does my vector outline miss the handle I dragged?',tools:direct,
    controls:['Handle X/85 580/ units','Handle Y/82 352/ units','Parameter/0 100/%','Construction/Hidden,Shown'],
    defaults:[222,91,37,1],
    links:[paths,mdn,['UC Berkeley · De Casteljau construction (PDF)','https://cs184.eecs.berkeley.edu/sp25/assets/lectures/07-curves.pdf#page=61']],
    heading:'Separate the path from the construction polygon',
    evidence:'A line segment reaches both of its endpoints. A quadratic Bézier has one additional control point and a cubic has two. Both curves touch the endpoints and generally miss the inner controls. The construction interpolates neighboring points by the same fraction until one remains. The orange marker tracks this parameter, which does not usually measure distance traveled. Each straight section uses half the slider.',
    experiment:'Set the parameter to 50%. Move the red handle up and down. Compare the connected lines with the quadratic arch, then the cubic. Switch construction off and check the outline alone.',
    rows:[
      ['polyline','Polyline','Connected line segments meet at each specified point. Dragging the corner moves a point directly on the outline.',
       'Sparse straight segments leave angles on a shape intended to turn continuously.',
       'The midpoint marker meets the red corner when Parameter reaches 50%.',
       'Build the silhouette with explicit straight segments through the chosen landmarks. Preserve both endpoints.',
       'Check that every intended corner lies on the path and that the segments between corners are straight.'],
      ['quadratic-bezier','Quadratic Bézier','One off-curve handle determines both end directions. Moving it reshapes the entire arch while the endpoints stay fixed.',
       'A single quadratic segment cannot create a genuine S-shaped inflection.',
       'At 50%, the orange marker bisects the short green construction line.',
       'Use a quadratic Bézier for a single smooth bow. Preserve the endpoints and set the shared handle from the desired tangents.',
       'Compare the curve direction at each endpoint with the line to the handle. Check that the arc has no unintended corner.'],
      ['cubic-bezier','Cubic Bézier','Two off-curve handles give the ends separate directions. The outline can turn one way and then the other.',
       'Long handles that cross can produce an unwanted bulge or loop.',
       'Drag the red handle below the right-hand handle. The endpoint directions can now oppose one another.',
       'Fit a cubic Bézier to a changing contour. Keep both anchors fixed and use independent end handles.',
       'Compare both endpoint tangents. Inspect the inflection at delivery size and reject accidental loops or kinks.']
    ],
    render(k,s,[mode,x,y,value,show]){
      const {head,foot,c,box,path,oval,word,line,gradient,teal,ink}=k;
      head(s.title,'Move the red point');
      const p=[93,286],end=[632,224],h=[x,y],fixed=[477,111];
      const pts=mode===2?[p,h,fixed,end]:[p,h,end];
      const t=value/100;
      const steps=casteljau(mode?pts:t<.5?[p,h]:[h,end],mode?t:(t<.5?t*2:t*2-1));
      const mark=steps.at(-1)[0];
      pane(k,20,57,680,338,gradient(0,57,0,390,'#dbece3','#f9d799'),()=>{
        oval(578,132,46,46,'#fff9dc');
        path('M17 294 Q201 261 337 252 L488 207 L715 295 V421 H20Z','#a5bdb1');
        const curve='M'+p+' '+['L','Q','C'][mode]+pts.slice(1).join(' ');
        path(curve+' L701 342 V405 H12 V325Z',gradient(0,99,0,355,'#52897e','#235062'));
        path(curve,null,ink,4.5);
        if(show){
          mesh(k,pts);
          for(const [i,row] of steps.slice(1,-1).entries()){
            set(k,row,i?'#bc592d':teal);
          }
          if(mode===2)marker(k,fixed);
        }
        anchor(k,p);anchor(k,end);marker(k,h,true);
        oval(...mark,7,7,'#ffb939',ink,2);
      });
      function set(k,row,color){
        k.line(row,color,2.4);for(const q of row)k.oval(...q,4,4,color,ivory,1);
      }
      foot('Parameter   '+value+'%','Point   '+Math.round(mark[0])+' , '+Math.round(mark[1]));
    }
  });
  series({
    group:'Joining curves',question:'How do I keep a seam smooth while changing only one handle?',tools:direct,
    controls:['Handle X/393 565/ units','Handle Y/87 336/ units','Ink width/2 22/ units'],
    defaults:[525,133,7],
    links:[paths,['Inkscape · Cusp, smooth and symmetric nodes','https://inkscape-manuals.readthedocs.io/en/latest/node-types.html']],
    heading:'Compare the two tangents meeting at an anchor',
    evidence:'Two cubic segments meet at the central square. With independent handles the left one stays fixed. A smooth node keeps the handles on one straight line and allows unequal lengths. A symmetric node also locks their lengths together, matching the first derivatives for equal segment parameter ranges. This alone does not force the curvature to match.',
    experiment:'Drag the red point to the right while keeping it above the center. Compare the response of the white point and read both lengths. Increase ink width to check the joint at the final line weight.',
    rows:[
      ['cusp-node','Cusp node','Independent handles let the outline enter at one angle and leave at another. The point can form a deliberate corner.',
       'A tiny unintended change of angle can become an obvious notch at a large scale.',
       'The white handle stays still when you drag the red handle.',
       'Break the handle alignment at the intended corner. Preserve the shared anchor and surrounding curves.',
       'Move the outgoing control point. Confirm the segment entering the anchor is unchanged.'],
      ['smooth-node','Smooth node','Opposing handles lie on one line. The outline can pass through the anchor without a corner while the two lengths differ.',
       'Unequal lengths can still produce a fast change in curvature near the join.',
       'Turn the red handle. The white handle rotates but keeps its original length.',
       'Align the two handles through the joint and allow unequal lengths. Keep the adjacent anchors fixed.',
       'Verify that both handles are collinear and point in opposite directions from the anchor. Inspect the join at high magnification.'],
      ['symmetric-node','Symmetric node','The second handle mirrors the first across the anchor. They have opposite directions and equal lengths.',
       'Matching the lengths can force an unwanted change into a short neighboring curve.',
       'Watch the two lengths change by the same amount.',
       'Use linked symmetric handles at the central join while preserving the endpoint positions.',
       'Check that the anchor is the exact midpoint between the handles. Inspect the entire neighboring segment for unwanted bends.']
    ],
    render(k,s,[mode,x,y,w]){
      const {head,foot,c,box,path,oval,word,line,gradient,teal,ink}=k;
      const a=[360,206],b=leftHandle(mode,x,y),p=[x,y];
      head(s.title,'Edit a shared anchor');
      pane(k,20,57,680,338,ivory,()=>{
        const d='M74 233 C143 56 '+b+' '+a+' C'+p+' 616 360 647 221';
        path(d+' L641 324 Q374 393 83 331Z','#bed9ca');
        path(d,null,ink,w);
        mesh(k,[b,a,p]);
        marker(k,b);marker(k,p,true);anchor(k,[74,233]);anchor(k,[647,221]);anchor(k,a);
        word('Joint',360,236,16,ink,630,'center');
      });
      const length=([x,y])=>Math.round(Math.hypot(x-a[0],y-a[1]));
      foot('Left handle   '+length(b),'Right handle   '+length(p));
    }
  });
})();


// These previews use Canvas path operations. The stroke geometry and winding
// rules are also named by the SVG spec, so the exported task is editor-neutral.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  const svg=['W3C · SVG fill and stroke geometry','https://www.w3.org/TR/SVG/painting.html'];
  const joinRatio=angle=>1/Math.sin(angle*deg/2);
  g.illustrator.joinRatio=joinRatio;
  series({
    group:'Stroke caps',selector:'End shape',question:'Why do dashed ink strokes touch even though the path has gaps?',
    controls:['Stroke width/12 56 2/ units','Gap on path/8 76 2/ units','Endpoints/Hidden,Shown'],defaults:[38,46,1],
    links:[svg,['MDN · Canvas line caps','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/lineCap']],
    heading:'Measure the path endpoint and the visible stroke separately',
    evidence:'The cap belongs to the stroke around an open path. Round and square caps project half a stroke width beyond each endpoint. In the straight test line two facing caps together use a full stroke width of the geometric gap. The readout measures clear space along the centerline. The lower sample follows a curved path and can have different edge spacing.',
    experiment:'Set the geometric gap equal to the stroke width. Inspect the two facing caps. Keep the path unchanged and cycle the end shapes, then increase the width.',
    rows:[
      ['butt-cap','Butt cap','A flat cap stops at the endpoint. Thickening a straight stroke leaves the centerline gap unchanged.',
       'A wide open stroke can still clip a nearby corner off its centerline.',
       'The two flat faces stop at the orange ticks.',
       'Use butt caps where the visible marks must end at measured anchors. Keep the centerline lengths fixed.',
       'Increase stroke width. Verify that neither end extends beyond its marked endpoint.'],
      ['round-cap','Round cap','A semicircle extends each mark past its anchor. Small dashes turn into pills and narrow gaps can close.',
       'Touching centers can leave little triangular openings at the upper and lower edges.',
       'Compare the space along the centerline and the upper edge.',
       'Round the stroke tips. Preserve the underlying curve and allow for cap extension when spacing the dashes.',
       'Measure the gap at the center and at the edges. Confirm that neighboring marks remain separate where required.'],
      ['square-cap','Square cap','An added half-width rectangle makes a straight stroke longer without moving its endpoints.',
       'If facing caps meet, the square faces can merge into one continuous band.',
       'Look for the dark stripe extending beyond each orange tick.',
       'Set projecting square ends while keeping the path geometry fixed. Correct the gap for the added rectangles.',
       'Verify that visible length equals centerline length plus one full stroke width on an isolated straight mark.']
    ],
    render(k,s,[mode,w,gap,show]){
      const {head,foot,c,box,word,line,oval,path,teal,ink}=k;
      head(s.title,'Identical open paths');
      box(20,56,680,338,ivory,7);
      const x=360-gap/2;
      c.save();c.lineCap=['butt','round','square'][mode];
      line([[85,151],[x,151]],teal,w);
      line([[720-x,151],[635,151]],teal,w);
      c.setLineDash([74,gap]);path('M87 304 C226 142 449 460 631 247',null,ink,w);
      c.restore();
      if(show)for(const x0 of [85,x,720-x,635]){
        line([[x0,105],[x0,197]],orange,2);oval(x0,151,4.2,4.2,ivory,ink,1.3);
      }
      foot('Center gap   '+Math.max(0,gap-(mode?w:0))+' units','Path gap   '+gap);
    }
  });
  const joins=series({
    group:'Stroke joins',selector:'Join',question:'Why did the sharp corner of my vector drawing turn flat?',
    controls:['Corner angle/24 144 2/°','Stroke width/10 42 2/ units','Miter limit/1 8 0.25','Center path/Hidden,Shown'],defaults:[36,34,4,1],
    links:[svg,['W3C · Miter limit formula','https://www.w3.org/TR/SVG11/painting.html#StrokeMiterlimitProperty'],
      ['MDN · Canvas line joins','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/lineJoin']],
    heading:'Compare the ratio with the limit',
    evidence:'For two straight lines the miter ratio is one divided by the sine of half the corner angle. The ratio increases sharply as the angle closes. A conventional miter join becomes a bevel if the ratio exceeds its limit. The limit is a ratio, so it has the same threshold at different stroke widths. SVG also defines other join styles.',
    experiment:'Set Miter limit to 4. Compare 28 and 30 degrees. Change width while keeping the same angle and check whether the fallback itself moves.',
    rows:[
      ['miter-join','Miter join','Extending both outer stroke edges produces a sharp tip. A limit prevents excessively long spikes at narrow angles.',
       'A small angle change can switch a miter to a flat bevel at the limit.',
       'Compare the ratio and the limit while watching the peak.',
       'Use miter joins for angular contours. Keep the center path fixed and choose a limit consistent with the narrowest intended point.',
       'Inspect angles just above and below the cutoff. Check the visible tip extent at the final line weight.'],
      ['round-join','Round join','A circular join rounds the outside of a corner. The center path still changes direction abruptly.',
       'A rounded outside does not smooth the inner corner or change the underlying vector path.',
       'Find the pointed guide beneath the rounded peak.',
       'Apply a round join to the stroke. Preserve the original corner positions and line weight.',
       'Verify a circular outer boundary at sharp turns and check the inside corners for pinching.'],
      ['bevel-join','Bevel join','Joining the two outer endpoints directly clips off the sharp tip and leaves a straight facet.',
       'At small sizes the flat face may look like an accidental cut.',
       'Follow the short straight edge across the top.',
       'Bevel the outer turns while preserving the original anchors and stroke width.',
       'Check that a straight facet replaces each outer tip and that no separate spike survives.']
    ],
    render(k,s,[mode,angle,w,limit,show]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const a=angle*deg/2,l=166,dx=l*Math.sin(a),dy=l*Math.cos(a);
      head(s.title,'One angular path');
      box(20,56,680,338,ivory,7);
      const pts=[[263-dx,181+dy],[263,181],[263+dx,181+dy]];
      c.save();c.lineJoin=['miter','round','bevel'][mode];c.lineCap='butt';c.miterLimit=limit;
      line(pts,teal,w);c.restore();
      if(show){line(pts,'#ffb666',2);for(const q of pts)oval(...q,4,4,ivory,ink,1.5)}
      const ratio=joinRatio(angle),clipped=ratio>limit;
      word('Corner',490,141,16,muted,640);
      word(angle+'°',490,180,31,ink,650);
      word('Join drawn',490,233,16,muted,640);
      word(mode?mode===1?'Round':'Bevel':clipped?'Bevel':'Miter',490,270,24,ink,680);
      foot(mode?'Outer corner':'Ratio   '+ratio.toFixed(3)+'    Limit   '+limit,
        mode===0&&clipped?'Over limit':'Width   '+w);
    }
  });
  for(const item of joins)item.off=v=>v[0]?{3:'Only a miter join uses the miter limit.'}:{};
  series({
    group:'Holes in paths',selector:'Fill rule',question:'Why does the hole in my vector shape fill in when I export it?',
    choices:['Nonzero','Even–odd'],
    controls:['Inner direction/Same,Reversed','Opening radius/28 88 2/ units','Offset/-36 36 2/ units'],defaults:[0,68,16],
    links:[svg,['MDN · Canvas fill rules','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/fill']],
    heading:'Count crossings or add their signs',
    evidence:'The two contours on the left are subpaths of one compound shape. A ray from the inner center crosses each path once to the right in this example. Even–odd tests parity. Nonzero adds signed crossings and fills when the sum is nonzero. The dashed paths on the right show direction independently of the fill.',
    experiment:'Keep the inner circle inside the outer one. Compare both rules with the same direction. Reverse the inner contour and check which result changes.',
    rows:[
      ['nonzero-winding','Nonzero winding','Nested contours with matching directions add their winding counts. Reversing the inner one cancels the outer winding inside the hole.',
       'A path conversion that flips just one subpath can change the filled area.',
       'Watch the center of the solid shape as you reverse the inner arrow.',
       'Use nonzero winding and reverse each inner contour intended as a hole. Keep the coordinates fixed.',
       'Inspect the signed winding in the rim and center. Verify the opening stays empty in the exported vector.'],
      ['evenodd-winding','Even–odd fill','Two crossings are even. The inner area stays empty whichever way you trace the inner contour.',
       'An overlapping pair of filled shapes can unexpectedly lose its shared area when combined under this rule.',
       'Reverse the inner direction. The arrows change while the hole remains.',
       'Set an explicit even–odd fill rule on a compound path. Preserve the shape and subpath orientations.',
       'Test both directions of the inner contour. The same opening should survive the export in both cases.']
    ],
    render(k,s,[mode,rev,r,offset]){
      const {c,head,foot,box,line,oval,ink,teal,word}=k;
      head(s.title,'One compound path');
      for(const x of [190,530]){
        pane(k,x-161,57,322,336,ivory,()=>{
          for(let i=0;i<13;i++)line([[x-161,76+25*i],[x+161,76+25*i]],'#e4dbbd',1.8);
          c.beginPath();c.arc(x,215,132,0,tau);
          c.moveTo(x+offset+r,215);c.arc(x+offset,215,r,0,rev?-tau:tau,!!rev);
          if(x===190){c.fillStyle=teal;c.fill(mode?'evenodd':'nonzero')}
          else{
            c.setLineDash([6,4]);c.lineWidth=2;c.strokeStyle=ink;c.stroke();c.setLineDash([]);
            for(const [a,b,d] of [[x,132,1],[x+offset,r,rev?-1:1]]){
              line([[a-21*d,215-b],[a+21*d,215-b]],ink,2.4);
              line([[a+10*d,208-b],[a+21*d,215-b],[a+10*d,222-b]],ink,2.4);
            }
            line([[x+offset,215],[x+150,215]],orange,2);
            for(const a of [x+offset,x+offset+r,x+132])oval(a,215,4.5,4.5,orange,ivory,1.2);
          }
          word(x===190?'Fill':'Contour directions',x,376,17,ink,650,'center');
        });
      }
      foot('Center crossings   2','Winding magnitude   '+(rev?0:2));
    }
  });
})();


// For opaque silhouettes the pixel coverage of set operations can be illustrated
// with Canvas compositing. No vector path editing or node generation is claimed.
(() => {
  const g=window.guide;
  const {within,pane,series,direct,muted,ivory,blue,orange}=g.illustrator;
  series({
    group:'Shape operations',selector:'Combine',question:'How do I cut a crescent out of two overlapping circles?',start:'shape-difference',tools:direct,
    controls:['Cutter X/117 270/ units','Cutter Y/148 272/ units','Cutter radius/45 82/ units'],
    defaults:[236,184,78],
    links:[['Inkscape · Boolean operations','https://inkscape-manuals.readthedocs.io/en/latest/boolean-operations.html'],
      ['MDN · Canvas compositing operations','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation']],
    heading:'Make the two input regions explicit',
    evidence:'Inkscape describes these operations on paths. This demonstration combines solid shapes on a separate raster layer, so it models which regions remain. It does not produce editable vector nodes. A is the larger fixed circle. B is the movable circle. Only the difference operation here depends on which shape comes first.',
    experiment:'Drag the red center until the second circle lies completely inside the first. Compare Difference and Exclusion. Then move part of B outside A and check which operation keeps the overhanging crescent.',
    rows:[
      ['shape-union','Shape union','A point in either shape belongs to the result. Shared edges vanish inside one silhouette.',
       'Combining silhouettes can remove a seam needed for separate shading.',
       'Move the second circle across the edge and look for the unbroken exterior.',
       'Unite the overlapping shapes into one silhouette. Preserve all areas covered by either input.',
       'Check that neither outside lobe is lost and the overlap contains no internal stroke or hole.'],
      ['shape-intersection','Shape intersection','Only the region belonging to both inputs survives. Two offset circles can form a lens.',
       'A tiny overlap can collapse to nothing if the inputs are moved apart.',
       'Find the lens shared by both contours in the left drawing.',
       'Intersect the two shapes and keep only their shared region. Preserve the original inputs separately.',
       'Test a partial overlap and a fully enclosed cutter. Verify that every point in the result lies inside both shapes.'],
      ['shape-difference','Shape difference','Subtracting B removes the overlapping area from A. The order determines which side of the crescent survives.',
       'When B reaches the outside edge the enclosed hole opens into a notch.',
       'Slide the cutter right. Notice that its far side never adds material.',
       'Subtract the top circle from the base to form a crescent. Preserve the base circle’s outer radius.',
       'Confirm that the result contains no region outside the base and that the intended hole or notch remains open.'],
      ['shape-exclusion','Shape exclusion','Keeping areas occupied by exactly one shape cuts out the overlap but retains both outer lobes.',
       'An unplanned sliver can survive where the cutter protrudes beyond the base.',
       'Move the second circle outward and inspect the second crescent.',
       'Apply exclusive-or to the two silhouettes. Preserve both regions that belong to only one input.',
       'Compare with intersection. The shared area must be empty and both non-overlapping lobes must remain.']
    ],
    render(k,s,[mode,x,y,r]){
      const {head,foot,c,box,word,line,oval,path,teal,ink,rust}=k;
      head(s.title,'Move circle B');
      box(14,56,348,336,ivory,7);
      box(376,56,330,336,'#e1dbcb',7);
      function shape(i){
        const args=i?[x,y,r]:[178,216,108];
        oval(args[0],args[1],args[2],args[2],i?'#dd96614a':'#5aada79c',i?rust:teal,2.4);
      }
      shape(0);shape(1);
      oval(x,y,10,10,rust,ivory,2);oval(x,y,3,3,ivory);
      const layer=document.createElement('canvas');
      layer.width=690;layer.height=606;
      const ctx=layer.getContext('2d');
      ctx.scale(2,2);ctx.translate(-10,-56);
      ctx.fillStyle=teal;
      for(const [a,b,size] of [[178,216,108],[x,y,r]]){
        ctx.beginPath();ctx.arc(a,b,size,0,Math.PI*2);ctx.fill();
        ctx.globalCompositeOperation=['source-over','destination-in','destination-out','xor'][mode];
      }
      c.drawImage(layer,366,56,345,303);
      word('A  fixed      B  movable',188,376,16,ink,660,'center');
      word(['A or B','A and B','A minus B','A or B but never both'][mode],541,376,16,ink,660,'center');
      foot('A   radius 108','B   radius '+r);
    }
  });
})();
