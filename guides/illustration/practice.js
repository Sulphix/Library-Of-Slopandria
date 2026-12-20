// A recorded stroke is the common input to every version. Redraw it directly
// or restore the small example. Auxiliary lines never become part of the path.
(() => {
  const g=window.guide;
  const {tau,mix,random,within,pane,series,ivory,orange,blue}=g.illustrator;
  function pad(spec,padSample){
    // Separate tool identities load the right sample when changing families.
    const items=series({...spec,tools:st=>g.drawingPad(st)});
    items.forEach(item=>item.padSample=padSample);
  }
  function paper(k,s,st,paint){
    const {head,word,c,line,oval,rust,ink}=k;
    head(s.title,st.kind==='Sample'?'Draw to replace sample':'Your drawing');
    pane(k,12,56,696,338,ivory,()=>{
      const total=st.paths.reduce((n,x)=>n+x.length,0);
      let count=Math.ceil(st.progress*total);
      const shown=[];
      for(const path of st.paths){
        if(count<=0)break;
        shown.push(count>=path.length?path:path.slice(0,count));
        count-=path.length;
      }
      c.lineCap=c.lineJoin='round';
      paint(shown);
      if(!total)word('Draw here or choose Sample strokes',360,236,20,ink,600,'center');
      if(st.cursor){
        const [x,y,,down]=st.cursor;oval(x,y,10,10,null,rust,2);
        line([[x-16,y],[x+16,y]],down?rust:ink,1.7);line([[x,y-16],[x,y+16]],down?rust:ink,1.7);
      }
    });
  }
  // Draw either a polyline or a list of cubic spans. Keep a single tap visible.
  function trace(c,pts,color,w,spans){
    if(pts.length===1){
      c.fillStyle=color;c.beginPath();c.arc(...pts[0].slice(0,2),w/2,0,tau);c.fill();
      return;
    }
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
    if(spans)for(const [a,b,e] of spans)c.bezierCurveTo(...a,...b,...e.slice(0,2));
    else for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
    c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function sketch(curves,roughness=0,steps=24){
    const jitter=random();
    return curves.map(([first,...rows])=>{
      let a=first;
      const pts=[[...a,-1]];
      for(const [x,y,u,v,r,s] of rows){
        for(let i=1;i<=steps;i++){
          const t=i/steps,z=1-t;
          const coord=(a,b,c,d)=>a*z*z*z+3*z*z*t*b+3*z*t*t*c+t*t*t*d+(i===steps?0:(jitter()-.5)*roughness);
          pts.push([coord(a[0],x,u,r),coord(a[1],y,v,s),-1]);
        }
        a=[r,s];
      }
      return pts;
    });
  }
  function arabesque(){
    return sketch([
      [[363,219],[336,177,349,125,395,93],[472,165,380,215,369,161],[361,116,430,121,399,157],[388,171,377,159,391,153]],
      [[378,110],[379,101,386,90,408,79],[405,89,403,94,402,98]],
      [[415,173],[438,148,417,100,456,122],[452,133,440,134,441,124]],
      [[383,195],[402,192,430,192,439,180]]
    ]);
  }
  function copies(mode,n){
    const out=[];
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      if(mode===2){
        // Translate along a circle. The first instance stays at the cursor.
        out.push([360+54*(Math.cos(a)-1),225+54*Math.sin(a),0,1]);
      }else{
        out.push([360,225,a,1]);
        if(mode===1)out.push([360,225,a,-1]);
      }
    }
    return out;
  }
  g.illustrator.copies=copies;
  pad({
    group:'Multiple brushes',question:'How can I draw a snowflake without retracing every branch?',
    selector:'Brush layout',choices:['Radial','Snowflake','Offset cluster'],
    controls:['Positions/3 12','Brush width/1 11/ units','Highlight original/Off,On'],defaults:[6,4,1],
    links:[
      ['Krita · Multibrush positions and mirror modes','https://docs.krita.org/en/reference_manual/tools/multibrush.html'],
      ['Krita · Mirror axes','https://docs.krita.org/en/user_manual/mirror_tools.html'],
      ['Adobe · Making radial repeats','https://helpx.adobe.com/illustrator/desktop/paint-and-fill/create-and-edit-patterns/repeat-patterns-overview.html']
    ],
    heading:'One input can drive several simultaneous marks',
    evidence:'Each sample is transformed in drawing coordinates. Radial and Snowflake use the fixed center of the paper. Snowflake reflects across the vertical before repeating the pair. The offset cluster translates the path around a 54-unit circle, with one brush on the pointer. The example uses a fixed brush width. Copies are clipped at the paper edge.',
    experiment:'Draw an uneven hook beside the center of the pad. Press Replay. Find which tips reverse the turn, then highlight the input and increase Positions. Use Sample strokes to restore the flourish.',
    rows:[
      ['radial-brush','Radial drawing','Rotating a stroke in equal steps around a hub gives the design a repeated rhythm. Every hook still curls the same way.',
       'Marks near the center can merge as the number of copies grows. A stroke too far from the hub can leave the paper.',
       'Follow the little curl at the end of each arm. Highlight original marks the path you draw.',
       'Repeat each live stroke around one fixed center at equal angles. Retain the original path, turning direction and brush width.',
       'Draw an off-center hook. Count the copies, check the last gap against the first and undo the whole group with one action.'],
      ['snowflake-brush','Mirrored radial drawing','Each branch has a reversed partner. Repeating the pair around a point makes matching details on either side of every spoke.',
       'Straddling the mirror can double an edge or hide the intended opening between two strokes.',
       'Try a single off-axis mark near the middle. Count two impressions per position.',
       'Reflect a stroke across one axis and rotate each pair at equal intervals. Keep the hub fixed and preserve the original stroke for editing.',
       'Draw a crooked branch. Check that each side curves toward its partner and that undo removes every reflected copy.'],
      ['translate-brush','Offset brush cluster','Each brush follows the pointer at a fixed offset. The whole cluster keeps its orientation even as your hand rounds a corner.',
       'Curves can overlap because the offsets stay fixed on the page. A nib that turns with the stroke would behave differently.',
       'Tap once to reveal the ring of tips. Draw a hook and look for the same turn in every copy.',
       'Attach a ring of translated brushes to the pointer with one tip under it. Preserve both stroke orientation and the offsets while drawing.',
       'Compare each tip’s displacement at the start and end of an S curve. Confirm that undo removes all copies together.']
    ],
    render(k,s,[mode,n,width,show],t,st){
      const instances=copies(mode,n);
      paper(k,s,st,paths=>{
        if(mode!==2&&paths.length){
          k.c.setLineDash([3,5]);
          for(let j=0;j<n;j++)k.line([[360,225],[360+440*Math.sin(tau*j/n),225-440*Math.cos(tau*j/n)]],'#afa697a6',1.25);
          k.c.setLineDash([]);k.oval(360,225,4,4,orange);
        }
        for(let i=instances.length-1;i>=0;i--){
          const [x,y,a,xscale]=instances[i];
          within(k.c,x,y,()=>{
            k.c.translate(-360,-225);
            for(const path of paths)trace(k.c,path,show&&i===0?k.rust:k.ink,width);
          },a,xscale,1);
        }
      });
      k.foot(show?'Original in red':'All marks in ink',instances.length+' brush tips');
    }
  },arabesque);

  // The drawing keeps its input samples even when the displayed path has far fewer.
  function bird(){
    return sketch([
      [[94,239],[123,216,160,169,221,195],[183,142,163,108,117,84],[212,80,330,135,392,216],
       [469,195,554,190,649,205],[600,216,579,223,555,238],[589,249,612,268,646,287],
       [559,271,499,263,434,270],[367,347,247,324,198,256],[169,225,142,226,94,239]],
      [[208,218],[284,226,355,246,473,367],[424,340,326,352,247,289],[269,291,286,294,310,299]],
      [[363,221],[405,160,468,133,566,103],[517,147,505,168,495,196]],
      [[236,188],[265,163,313,196,349,218]],
      [[163,210],[158,198,177,196,174,208],[172,217,162,215,163,210]]
    ],4.2,19);
  }
  const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
  const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  function segmentDistance2(p,a,b){
    const den=sq(a,b);
    if(!den)return sq(p,a);
    const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/den;
    return sq(p,blend(a,b,Math.max(0,Math.min(1,t))));
  }
  function simplify(mode,path,d){
    const end=path.length-1;
    if(end<2||d===0)return path;
    if(mode===0){
      const keep=[path[0]];
      for(let i=1;i<end;i++)if(sq(path[i],keep.at(-1))>=d*d)keep.push(path[i]);
      keep.push(path[end]);
      return keep;
    }
    if(mode===1){
      // Explicit stack so deeply subdivided strokes do not overflow the call stack.
      const keep=new Uint8Array(path.length);
      keep[0]=keep[end]=1;
      const stack=[[0,end]];
      while(stack.length){
        const [a,b]=stack.pop();
        let k=0,worst=d*d;
        for(let i=a+1;i<b;i++){
          const q=segmentDistance2(path[i],path[a],path[b]);
          if(q>worst){k=i;worst=q}
        }
        if(k){keep[k]=1;stack.push([a,k],[k,b])}
      }
      return path.filter((_,i)=>keep[i]);
    }
    // Visvalingam–Whyatt. Only the two neighbors of a removed sample
    // change area. A min-heap orders current candidates for longer sketches.
    const nodes=path.map((p,i)=>({p,a:i-1,b:i+1,v:0,keep:true})),queue=[];
    function enqueue(i){
      if(!i||i===end)return;
      const n=nodes[i],p=n.p,a=nodes[n.a].p,b=nodes[n.b].p;
      const area=Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))*.5;
      const entry={i,area,v:++n.v};
      if(area>=d*d)return;
      let j=queue.length;
      while(j&&queue[(j-1)>>1].area>area){queue[j]=queue[(j-1)>>1];j=(j-1)>>1}
      queue[j]=entry;
    }
    function pull(){
      const first=queue[0],last=queue.pop();
      if(queue.length){
        let j=0;
        while(2*j+1<queue.length){
          let k=j*2+1;
          if(k+1<queue.length&&queue[k+1].area<queue[k].area)k++;
          if(queue[k].area>=last.area)break;
          queue[j]=queue[k];j=k;
        }
        queue[j]=last;
      }
      return first;
    }
    for(let i=1;i<end;i++)enqueue(i);
    while(queue.length){
      const {i,v}=pull(),n=nodes[i];
      if(!n.keep||n.v!==v)continue;
      n.keep=false;
      nodes[n.a].b=n.b;nodes[n.b].a=n.a;
      enqueue(n.a);enqueue(n.b);
    }
    return nodes.filter(n=>n.keep).map(n=>n.p);
  }
  Object.assign(g.illustrator,{simplify,segmentDistance2,bird});

  function cutCorners(points){
    if(points.length<3)return points;
    const out=[points[0]];
    for(let i=1;i<points.length-1;i++){
      out.push(blend(points[i],points[i-1],.25),blend(points[i],points[i+1],.25));
    }
    out.push(points.at(-1));
    return out;
  }
  function spline(mode,pts){
    if(pts.length<3)return {pts};
    if(mode===0)return {pts:cutCorners(cutCorners(cutCorners(pts)))};
    const spans=[];
    if(mode===1){
      // A cubic uniform B-spline with tripled end knots represented as
      // equivalent cubic Bézier pieces. Endpoints of the paths are clamped.
      const support=[pts[0],pts[0],...pts,pts.at(-1),pts.at(-1)];
      for(let i=1;i<support.length-2;i++){
        const a=support[i],b=support[i+1],c=support[i+2];
        spans.push([blend(a,b,1/3),blend(a,b,2/3),blend(b,blend(a,c,.5),1/3)]);
      }
    }else{
      // The tangent at each knot blends the two adjacent secants by
      // their opposite intervals. Express the segment in its local time.
      const intervals=pts.slice(1).map((b,i)=>mode===2?1:Math.pow(sq(b,pts[i]),.25));
      const secant=(a,b,h)=>h?[(b[0]-a[0])/h,(b[1]-a[1])/h]:[0,0];
      const tangent=pts.map((p,i)=>{
        const h=intervals[i-1],k=intervals[i];
        if(!h)return k?secant(p,pts[i+1],k):[0,0];
        if(!k)return secant(pts[i-1],p,h);
        return blend(secant(pts[i-1],p,h),secant(p,pts[i+1],k),h/(h+k));
      });
      const handle=(a,v,h)=>[a[0]+h*v[0]/3,a[1]+h*v[1]/3];
      for(const [i,h] of intervals.entries()){
        spans.push([handle(pts[i],tangent[i],h),handle(pts[i+1],tangent[i+1],-h),pts[i+1]]);
      }
    }
    return {pts,spans};
  }
  Object.assign(g.illustrator,{cutCorners,spline});
  function cleanup(curved){
    return (k,s,[mode,d,width,overlay],t,st)=>{
      let retained=0,samples=0;
      paper(k,s,st,paths=>{
        if(overlay===1){
          for(const path of paths)trace(k.c,path,'#dfa879',width+3);
          k.c.setLineDash([6,3]);
          for(const path of paths)trace(k.c,path,ivory,1.35);
          k.c.setLineDash([]);
        }
        for(const path of paths){
          const knots=simplify(curved?1:mode,path,d);
          retained+=knots.length;samples+=path.length;
          if(overlay===2){
            k.c.setLineDash([4,3]);trace(k.c,knots,'#c48158',1.8);k.c.setLineDash([]);
          }
          const {pts,spans}=curved?spline(mode,knots):{pts:knots};
          trace(k.c,pts,k.ink,width,spans);
          if(overlay===2)for(const [x,y] of knots)k.oval(x,y,4.2,4.2,ivory,k.rust,2);
        }
      });
      const units=mode===2&&!curved?'Area   '+d*d+' units²':(curved?'Knot tolerance   ':mode===0?'Spacing   ':'Tolerance   ')+d+' units';
      k.foot(units,retained+' of '+samples+(curved?' as guides':' retained'));
    };
  }
  const editing=['Paper.js · Smoothing or simplifying a path','https://paperjs.org/tutorials/paths/smoothing-simplifying-flattening/'];
  const dp=['PostGIS · Douglas–Peucker tolerance','https://postgis.net/docs/ST_Simplify.html'];
  const pen=['Line width/1 13/ units','Overlay/Off,Input path,Guide points'];
  pad({
    group:'Freehand simplification',question:'How do I remove bumps from a drawn line without losing the corners?',
    selector:'Keep points by',choices:['Spacing','Deviation','Triangle area'],
    controls:['Detail threshold/2 38 2/ units/Area mode squares this distance to set its triangle threshold.',...pen],defaults:[14,4,2],
    links:[
      editing,
      ['Vladimir Agafonkin · Radial distance filter in Simplify.js','https://github.com/mourner/simplify-js/blob/master/simplify.js#L47-L72'],
      dp,
      ['PostGIS · Visvalingam–Whyatt area','https://postgis.net/docs/ST_SimplifyVW.html'],
      ['Esri · Comparing line simplification algorithms','https://pro.arcgis.com/en/pro-app/3.4/tool-reference/cartography/how-simplify-line-works.htm']
    ],
    heading:'A smaller list of points can still describe a silhouette',
    evidence:'These polyline algorithms operate on the recorded samples. The same setting gives a minimum spacing, a maximum allowed deviation at recorded points or the side length of a square whose area sets a triangle cutoff. None promises that filled regions, junctions or holes survive. Endpoints are always kept. The editable source stays available.',
    experiment:'Draw an uneven zigzag and a small closed loop, then pin the result. Switch Overlay between Input path and Guide points. Raise Detail threshold until a point or the entire loop disappears. Compare the other rules at that size.',
    rows:[
      ['radial-distance','Radial distance filter','A sample that falls too close to the last kept point can be skipped. This thins slow, densely sampled lines quickly.',
       'A tight turn can occur entirely inside the skip distance. The final point is kept even when close to its neighbor.',
       'Watch the gaps between consecutive points along a long straight edge. Test a tiny loop near the start.',
       'Thin an input polyline using a minimum distance from the last retained point. Keep both endpoints and the original recorded path.',
       'Measure spacing on a straight stroke. Compare small hooks and loops before and after filtering at the intended display size.'],
      ['douglas-peucker','Douglas–Peucker simplification','Connect the endpoints. If a sample is too far from that segment, keep the farthest one and repeat on each side. Strong corners survive longer than shallow wiggles.',
       'A very short loop can collapse. The distance test does not protect intersections or the area inside a contour.',
       'Compare the long lines and sharp tail tips. Toggle Input path to see the largest departures.',
       'Use Ramer–Douglas–Peucker on an editable copy of each stroke. Preserve endpoints and specify a deviation tolerance in drawing units.',
       'Test every original sample against its replacement segment and check the outline for new crossings and lost openings.','RDP polyline line simplification path cleanup'],
      ['visvalingam','Visvalingam–Whyatt simplification','The triangle through three neighbors measures how much area a corner contributes. Removing the smallest corner changes both neighboring triangles.',
       'A tall, narrow spike can enclose little area. This cutoff cannot guarantee a maximum distance error.',
       'Check the eye and the beak as the displayed area increases. Compare a broad turn with a narrow point.',
       'Reduce line complexity by repeatedly removing the smallest neighboring triangle below an area threshold. Recompute affected areas and preserve the original strokes.',
       'Record the threshold in squared units. Inspect narrow landmarks and holes and compare the retained point count against the source.']
    ],
    render:cleanup(false)
  },bird);
  pad({
    group:'Rounding a sketch',question:'Why does smoothing my sketch make it miss the points I drew?',
    selector:'Curve',choices:['Corner cutting','B-spline','Uniform','Centripetal'],
    controls:['Knot tolerance/2 32 2/ units/First simplify the recorded samples by distance from a segment.',...pen],defaults:[10,5,2],
    links:[
      editing,dp,
      ['PostGIS · Chaikin corner cutting','https://postgis.net/docs/ST_ChaikinSmoothing.html'],
      ['D3 · Basis splines and Catmull–Rom','https://d3js.org/d3-shape/curve'],
      ['Yuksel, Schaefer and Keyser · Catmull–Rom parameterization','https://www.cemyuksel.com/research/catmullrom_param/']
    ],
    heading:'Where must the ink pass through a guide point?',
    evidence:'First, Douglas–Peucker turns each stroke into a smaller set of guide points. The overlay marks those points. Corner cutting here makes three passes. A clamped cubic B-spline approaches the interior controls. Both Catmull–Rom versions pass through them. End tangents use the neighboring segment. Each recorded path is treated as open, even when its endpoints coincide.',
    experiment:'Draw a compact zigzag next to a long line. Pin the uniform curve, then choose Centripetal. Look for deviations between guide points. Compare with the B-spline near the same sharp point.',
    rows:[
      ['corner-cutting','Chaikin corner cutting','Two replacement points sit a quarter of the way from a corner toward its neighbors. Repeating the cuts rounds the shape and keeps the original endpoints.',
       'Repeated cuts add vertices and pull a pointed silhouette inward. The point count shown here is for the input guides.',
       'Find where the rounded line passes inside the sharp tip of the wing. Compare the original overlay.',
       'Round an open polyline with a small number of Chaikin passes. Fix the two endpoints and keep the original controls editable.',
       'Measure how far the tightest corner retreats. Check both endpoints, the resulting vertex count and the smallest opening.'],
      ['basis-spline','Cubic B-spline','Neighboring controls influence overlapping sections of a smooth line. Clamping fixes the endpoints while letting the line cut inside the other corners.',
       'The finished stroke can miss an interior point that was meant to touch another outline.',
       'The beak and wing tips pull away from the guide dots. Check the first point on a new stroke.',
       'Fit a clamped uniform cubic B-spline to the guide polygon. Preserve endpoints and keep the control points editable.',
       'Check that the ends coincide with their controls. Compare any required interior contacts and mark those that need interpolation instead.'],
      ['uniform-catmull','Uniform Catmull–Rom','Giving each span equal parameter time makes a continuous curve through all the guide points. The neighboring points orient the tangent at a join.',
       'A short span between long ones can acquire long handles and bulge or loop beyond the intended curve.',
       'Compare the close guide points near the eye with the longer strokes along the wing.',
       'Draw an interpolating uniform Catmull–Rom curve through the retained guides. Keep their order, locations and endpoints.',
       'Confirm that the curve reaches every guide. Inspect uneven spacing for reversals, loops and unwanted overshoot.'],
      ['centripetal-catmull','Centripetal Catmull–Rom','Spacing the curve parameter by the square root of each chord length helps short spans turn without folding back on themselves.',
       'The local result for nondegenerate cubic segments does not prevent distant parts of a stroke from crossing. Coincident controls need a fallback.',
       'Compare the same unevenly spaced points with Uniform. Look at the short stretch beside a long span.',
       'Use centripetal Catmull–Rom for unevenly sampled line art. Keep the interpolation points, handle coincident input safely and preserve stroke ends.',
       'Test tight turns beside long spans and repeated points. Check for finite coordinates, correct point hits and crossings between distant segments.']
    ],
    render:cleanup(true)
  },bird);
})();
