// Content and world QA. The same seeds and geometry run in every comparison.
(() => {
  'use strict';
  const {lab,range,sum,mean,fmt,pct,ratio,note,check,report,strips,paired,unique,rng,shuffle}=window.qaSuite;
  const boards=(caption,width,height,...grids)=>({panel:{type:'boards',caption,width,height,grids}});
  const validation=['Epic · Data validation rules','https://dev.epicgames.com/documentation/en-us/unreal-engine/data-validation?application_version=4.27'];
  const bundles=['Unity · Handling dependencies between AssetBundles','https://docs.unity3d.com/6000.0/Documentation/Manual/AssetBundles-Dependencies.html'];
  const steps=(i,w,h)=>[i-w,i+w,i%w?i-1:-1,i%w<w-1?i+1:-1].filter(j=>j>=0&&j<w*h);
  function route(w,h,start,goal,allowed){
    if(!allowed(start)||!allowed(goal))return {status:'Invalid',path:[]};
    const queue=[start],via=new Map([[start,null]]);
    const dist=i=>Math.abs(i%w-goal%w)+Math.abs(Math.floor(i/w)-Math.floor(goal/w));
    let closest=start;
    for(const i of queue){
      if(dist(i)<dist(closest))closest=i;
      if(i===goal)break;
      for(const j of steps(i,w,h))if(!via.has(j)&&allowed(j)){via.set(j,i);queue.push(j)}
    }
    const path=[];
    for(let i=closest;i!==null;i=via.get(i))path.unshift(i);
    return {path,status:closest===goal?'Complete':'Partial'};
  }
  lab({
    id:'generator',group:'Generator quality',question:'Do different dungeon seeds produce playable and meaningfully different levels?',
    links:[['Khalifa et al. · PCG benchmark','https://arxiv.org/abs/2503.21474'],
      ['Expanding Expressive Range · Generator evaluation (PDF)','https://cdn.aaai.org/ojs/13012/13012-52-16529-1-2-20201228.pdf#page=1']],
    heading:'Measure validity, variety and control separately',
    evidence:'Generator benchmarks separate quality, diversity and controllability. Expressive range compares two design measurements across a sample. This local version builds 48 small maps with 11 by 7 tiles. A finite seed pool can repeat layouts. The requested wall count varies by up to three. Carving an L-shaped escape guarantees a route and also removes walls. Our exact layout, dead-end and wall measures are teaching choices. None measures fun.',
    experiment:'Set Pool to 12 and inspect 48 maps. Compare distinct layouts with occupied design cells. Enable Carve route. Count how many maps now connect both corners but miss the requested wall count.',
    controls:['Target walls/6 36','Pool/4 48 4/ seeds','Repair/Raw,Carve route'],defaults:[23,12,0],
    rows:[
      ['generator-validity','Playable seed rate','Running the same reachability check across a batch reveals how often a generator returns a map with a connected entrance and exit.','A connected map might still lack required keys, resources or enough time to finish. Reused seeds are dependent.','Each grid shows a sampled map. Teal paths reach the bottom-right exit.','Validate a recorded batch of procedural seeds against the game’s traversal rules. Keep starting inventory and agent size fixed.','Report the numerator, denominator and distinct seed count. Replay at least one failing seed without manual edits.'],
      ['layout-diversity','Exact layout diversity','Comparing complete tile arrays catches a generator that returns the same level under many requested runs.','Rotated or nearly identical rooms may count as distinct despite feeling alike.','Compare layout count with the pool of seeds and the 48 runs.','Compare generated layouts in a fixed sample using a documented representation of occupied tiles. Preserve each seed and layout.','Insert a deliberate duplicate and verify it is found. Check near-duplicates and symmetries separately.'],
      ['generation-control','Controllability test','Checking realized wall counts after repairs reveals when an input slider stops controlling the final map.','A narrow count tolerance may penalize repairs that substantially improve playability.','Switch the route repair on. The requested count stays fixed while walls are removed.','Record both the requested and realized generator parameter after postprocessing. Keep the seed batch unchanged.','Report how many outputs stay within the agreed tolerance and identify which repair altered the worst offender.'],
      ['expressive-range','Expressive range test','Grouping maps by two observable features shows clusters and empty regions that a simple count of unique maps hides.','Results depend on the chosen axes, bins and sample. Empty cells do not prove a design is impossible.','Read the grid by wall count across and dead ends down. Cell values count runs.','Plot generator outputs on two meaningful design axes. Preserve the seed list, bin edges and handling of invalid levels.','Verify the histogram sums to the sample size. Inspect representative maps from dense and sparse regions.']
    ],
    model(m,target,pool,repair){
      const samples=range(48).map(i=>{
        const random=rng(Math.imul(1+i%pool,0x9e3779b1));
        random(); // The first draws from related seeds cluster in a narrow interval.
        const count=target+Math.floor(random()*7)-3;
        const walls=new Set(shuffle(range(75).map(n=>n+1),random).slice(0,count));
        if(repair)for(const j of [...walls])if(j<11||j%11===10)walls.delete(j);
        const cells=range(77).map(j=>walls.has(j)?'#':'.');
        const dead=range(77).filter(j=>!walls.has(j)&&steps(j,11,7).filter(k=>!walls.has(k)).length===1).length;
        const {status,path}=route(11,7,0,76,j=>!walls.has(j));
        const valid=status==='Complete';
        const paint=cells.map((v,j)=>path.includes(j)?valid?'+':'!':v);
        paint[0]=paint[76]='*';
        return {valid,signature:cells.join(''),wallCount:walls.size,dead,paint};
      });
      const bins=range(4).map(()=>range(5).map(()=>0));
      for(const s of samples)bins[Math.min(3,Math.floor(s.dead/4))][Math.floor(s.wallCount/8)]++;
      const playable=samples.filter(t=>t.valid).length;
      const distinct=unique(samples.map(t=>t.signature)).length;
      const controlled=samples.filter(t=>Math.abs(t.wallCount-target)<=1).length;
      const occupied=bins.flat().filter(Boolean).length;
      const selected=[note('Connected','Of 48 runs',playable),note('Different maps','Of 48 runs',distinct),
        note('Within ±1 wall','Of 48 runs',controlled),note('Occupied cells','Of 20 bins',occupied)][m];
      const inspect=[0,1,pool<48?pool:2];
      return report(['Walkable corner to corner','Distinct tile layouts','Target '+target+' walls','Density and dead ends'][m],pool+' distinct seeds',
        [note('Walls','Low to high',Math.min(...samples.map(t=>t.wallCount))+' to '+Math.max(...samples.map(t=>t.wallCount))),
          note('Seed pool','Repeated runs',48-pool),selected],
        m===3?strips('Wall bins start at 0, 8, 16, 24 and 32. Dead ends per map run down.',
          ...bins.map((row,i)=>[['0–3 ends','4–7 ends','8–11 ends','12+ ends'][i],row.map(n=>[n,n?'ok':'off'])])):
          boards('Gold marks the endpoints. Red paths stop short. Black squares are walls.',11,7,
            ...inspect.map(i=>['Run '+(i+1)+' · '+samples[i].wallCount+' walls',samples[i].paint])));
    }
  });

  lab({
    id:'nav',group:'Navigation regressions',question:'Why does a large NPC plan a route through a gate it cannot fit through?',
    links:[['Unity · Navigation path status','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AI.NavMeshPathStatus.html'],
      ['Unity · Baked agent radius','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AI.NavMeshBuildSettings-agentRadius.html'],
      ['Red Blob Games · Graph search','https://www.redblobgames.com/pathfinding/a-star/implementation.html']],
    heading:'A route exists for which body?',
    evidence:'A point can pass a one-cell opening. For a square body, a center cell is safe only when the entire footprint fits. The teaching planner uses four-way moves on a 15 by 9 grid and breadth-first search. A partial route ends at the reachable point closest to the goal by grid distance. An invalid query has a blocked endpoint. A last-minute gate closure can also invalidate a previously usable path.',
    experiment:'Use a three-cell body and a one-cell gap. Compare the point query with the clearance-aware route. Widen the gate to three cells and close it after planning. Watch where the replay first collides.',
    controls:['Opening/0 7/ cells','Body/1 5 2/ cells','After planning/Unchanged,Gate shuts,Block goal'],defaults:[1,3,0],
    rows:[
      ['partial-path','Partial path check','A nonempty path can end near the goal when no complete route exists. Checking the terminal status catches a false success.','A successful center-point query can ignore the actual agent width.','Close the gap completely. A short red route is still returned.','Test complete, partial and invalid navigation queries on a known scene. Preserve the requested destination and report the terminal status.','Verify that only a complete route reaching the goal counts as success. Include an invalid endpoint as a separate case.'],
      ['agent-clearance','Agent footprint check','Rejecting center positions that overlap the walls makes pathfinding respect the footprint of a wider character.','Square footprints and a grid omit rotation, slope, acceleration and continuous cornering.','Compare the reachable cells for the point and the actual body.','Run the same doorway query for every supported agent size using the corresponding navigation data. Keep the endpoints fixed.','Check one opening below, at and above each clearance limit. Confirm the character traverses without clipping.'],
      ['path-revalidation','Route revalidation','Rechecking planned steps against the current collision grid exposes a newly blocked path before it is reported as a successful traversal.','Detecting a blockage does not ensure the agent can replan or recover.','Choose a wide gap, then close the gate after planning. Compare the new route with the blocked replay.','Plan through an open gate, then change collision state before the next waypoint. Keep the original route for comparison.','Verify the first blocked step is identified and the agent stops or replans. Reject an invalid destination separately.']
    ],
    model(m,gap,body,change){
      const w=15,h=9,start=62,goal=72,r=(body-1)/2;
      const walls=range(w*h).map(i=>i%w===7&&Math.abs(Math.floor(i/w)-4+.5*(gap%2===0))>=gap/2);
      const live=walls.map((b,i)=>b||change===1&&i%w===7||change===2&&i===goal);
      const canPlace=(grid,rad)=>i=>{
        const x=i%w,y=Math.floor(i/w);
        if(x<rad||x+rad>=w||y<rad||y+rad>=h)return false;
        for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++)if(grid[i+dy*w+dx])return false;
        return true;
      };
      const point=route(w,h,start,goal,canPlace(walls,0));
      const sized=route(w,h,start,goal,canPlace(walls,r));
      const safe=canPlace(live,r),now=route(w,h,start,goal,safe);
      const blocked=sized.path.findIndex(i=>!safe(i));
      const completion=blocked>=0?'Blocked':sized.status;
      function draw(grid,probe,replay=false){
        return grid.map((v,i)=>{
          const j=probe.path.indexOf(i);
          if(replay&&blocked>=0&&j===blocked)return '!';
          if(v)return '#';
          if(i===start||i===goal)return '*';
          if(j>=0)return probe.status==='Complete'&&(!replay||blocked<0||j<blocked)?'+':'!';
          return '.';
        });
      }
      const result=[point.status,sized.status,completion][m];
      return report(result==='Complete'?'Route reached target':'Inspect route',result,
        [note('Planned','Point / body',point.status+' / '+sized.status),note('Fresh body query','After change',now.status),
          check(['Point','Body','Replay'][m],'Complete',result)],
        boards('Gold endpoints. Teal is clear. Rust means incomplete or blocked.',w,h,
          ['Point plan',draw(walls,point)],['Body plan',draw(walls,sized)],['Replay now',draw(live,sized,true)]));
    }
  });

  lab({
    id:'animation',group:'Animation event timing',question:'Why does a footstep play twice or disappear at a low frame rate?',
    links:[['Unity · Animation event markers','https://docs.unity3d.com/6000.0/Documentation/Manual/script-AnimationWindowEvent.html'],
      ['Unity · Normalized exit times','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Animations.AnimatorStateTransition-exitTime.html']],
    heading:'Test markers between sampled phases',
    evidence:'The animation loops every 12 timeline ticks. One footfall belongs to each loop. Three loops give three expected markers. The fixture compares matching exact sample times with crossing each marker in the interval after the preceding sample through the current sample. The demo then checks a teaching deadline of two ticks. The two algorithms are local examples and do not claim to emulate an engine’s event system.',
    experiment:'Set Marker to 7, Sample every to 5. No sample hits the exact marker times 7, 19 or 31. The interval check finds all three, but some fire more than two ticks late.',
    controls:['Marker/1 11/ ticks','Sample every/1 16/ ticks'],defaults:[7,5],
    rows:[
      ['marker-sampling','Exact marker sampling','Checking only the phase at each sample can miss events between frames. The test compares emitted counts with authored markers.','A dense sampling rate can pass even with a brittle equality check.','Try a step of one and then five ticks. Check each authored time.','Run a looping animation at several sample intervals. Keep the timeline and event positions fixed.','Verify the emitted count and event IDs against the authored markers, including samples that jump over a contact.'],
      ['marker-crossing','Marker crossing test','Inspecting the whole elapsed interval catches every crossed marker, even when the update spans a loop boundary.','A count alone can pass while the event arrives too late to match the pose.','With a 16-tick step, one update may cross more than one footfall.','Test event dispatch over elapsed intervals with a clear boundary rule. Preserve the authored times and playback direction.','Verify each crossed marker fires once, including exact endpoints, loop wraps and more than a loop in a single update.'],
      ['event-lag','Animation event lag','Subtracting the authored time from the actual dispatch time separates a present event from an on-time event.','The animation timestamp may precede audio output or visible presentation. End-to-end timing needs a separate measurement.','Inspect the final row for delays above two ticks.','Measure the offset of each animation event relative to its authored contact under varied frame times. Keep gameplay speed fixed.','Check the worst offset against the project tolerance and record the precise sample interval of any missed deadline.']
    ],
    model(m,mark,dt){
      const expected=[mark,mark+12,mark+24],sent=[];
      for(let prev=0;prev<36;prev+=dt){
        const now=Math.min(36,prev+dt);
        for(const target of expected)if(!m?target===now:prev<target&&target<=now)sent.push([target,now]);
      }
      const actual=expected.map(t=>sent.find(([key])=>key===t)?.[1]);
      const lags=actual.map((n,i)=>n==null?null:n-expected[i]);
      const late=lags.filter(n=>n!==null&&n>2).length;
      const selected=m===2?check('Later than 2 ticks',0,late):check('Events',3,sent.length);
      return report(selected[3]?'Selected check passed':'Timing mismatch',sent.length+' footfalls',
        [note('Assigned ticks','Timeline',expected.join(' · ')),note('Observed ticks','Dispatch',actual.map(n=>n??'Miss').join(' · ')),selected],
        strips('Three loops of 12 ticks. Each column represents one footfall.',
          ['Marker',expected],['Dispatched',actual.map(t=>t==null?['Miss','fail']:[t,'pick'])],
          ['Lag',lags.map(n=>n==null?'—':[n,n>2?'fail':'ok'])]));
    }
  });

  lab({
    id:'manifest',group:'Content validation',question:'Which broken link in a prefab chain will fail only in the packaged build?',
    links:[validation,bundles],
    heading:'Check the exported graph, including indirect files',
    evidence:'A scene references a prop. The prop references a material, which references a texture. The package should contain each reachable file, names should follow local type-prefix rules and this small loader forbids reference cycles. Engine validation tools let projects define such rules. Hard and soft references, optional downloads and legal cycles depend on the project.',
    experiment:'Start at Scene with Missing texture. Compare the naming result and the unresolved link. Then add a back edge to the prop and change the root to Material.',
    controls:['Manifest/Working,Bad name,Missing texture,Back edge','Scan from/Scene,Prop,Material'],defaults:[2,0],
    rows:[
      ['asset-naming','Asset naming validation','Checking a local type prefix before packaging catches files an automated importer would classify incorrectly.','A correct prefix cannot tell whether the asset exists in the package or renders properly.','Select Bad name and compare the affected file with the expected prefix.','Validate asset names against the project’s documented per-type convention. Keep existing identifiers intact while reporting mismatches.','Add one correctly named file and one deliberately misnamed fixture. Verify only the intended case is flagged.'],
      ['reference-integrity','Missing dependency test','Following references recursively from an entry scene reveals a missing file even when the scene itself loads.','Optional or streamed dependencies need a declared availability policy. Treating every reference as mandatory creates false failures.','Trace Scene to Prop, Material and Texture. The final target is absent in one build.','Resolve every required dependency from the packaged scene manifest. Preserve optional-content rules and log the referring chain.','Remove a nested test texture and verify the report identifies its parent. Confirm a clean install can load the restored chain.'],
      ['cycle-detection','Dependency cycle test','Walking a dependency already on the active traversal stack reveals a reference loop. That differs from merely sharing a common file.','Some formats intentionally support cycles. Reject them only where the loader requires an acyclic order.','Add Back edge. The texture reaches the prop already on the stack.','Test the required acyclic load graph using a traversal stack. Preserve legal reuse of shared assets.','Verify a back edge produces an explicit loop and two separate users of one shared dependency pass.']
    ],
    model(m,version,from){
      const files=['S_Hub',version===1?'Door':'P_Door','M_Brass','T_Dull'];
      const edges=[[1],[2],[3],version===3?[1]:[]],stack=[],visited=new Set(),problems=[[],[],[]];
      const walk=i=>{
        if(version===2&&i===3){problems[1].push(files[i]);return}
        if(stack.includes(i)){problems[2].push([...stack.slice(stack.indexOf(i)),i].map(j=>'SPMT'[j]).join('→'));return}
        if(visited.has(i))return;
        visited.add(i);
        if(!files[i].startsWith('SPMT'[i]+'_'))problems[0].push(files[i]);
        stack.push(i);edges[i].forEach(walk);stack.pop();
      };
      walk(from);
      const list=range(4).slice(from);
      return report(problems[m].length?'Manifest issue':'Selected rule met',visited.size+' files visited',
        [note('Entry','Root',files[from]),note('Evidence','First issue',problems[m][0]||'None'),
          check(['Wrong names','Missing files','Cycles'][m],0,problems[m].length)],
        strips('S scene    P prop    M material    T texture. The last row shows references.',
          ['Type prefix',list.map(i=>'SPMT'[i]+'_')],['Present',list.map(i=>!visited.has(i)?['Missing','fail']:[files[i],problems[0].includes(files[i])?'fail':'ok'])],
          ['Links to',list.map(i=>edges[i].length?'SPMT'[edges[i][0]]:'—')]));
    }
  });

  lab({
    id:'pack',group:'Bundle layout',question:'Why did adding another map double a shared texture download?',
    links:[bundles,validation],
    heading:'One source asset may become several copies',
    evidence:'Each map adds 2 MB of unique data. All maps also reference one texture. The embedded build packages a separate copy per map. The shared build stores it once. In the late-load fixture the map requests the shared texture before that bundle is ready. This simple accounting assumes no compression, patch deltas or other metadata. The 24 MB limit is illustrative.',
    experiment:'Choose four maps and a 5 MB texture. Compare 28 MB embedded with 13 MB shared. Move the shared load after map activation and inspect the first missing reference.',
    controls:['Layout/Embedded,Shared first,Shared late','Maps/2 6','Texture/1 10/ MB'],defaults:[0,4,5],
    rows:[
      ['duplicate-bundles','Duplicate bundle data','Grouping identical asset IDs across output bundles reveals extra copies of the same source texture.','An intentional extra copy can make independent packs cheaper to load. Compare actual delivery patterns.','Read the extra MB above a single shared texture.','Inspect the built content manifest for repeated assets. Preserve required standalone packages and group copies by stable asset ID.','Confirm the repeated byte count from the build report and compare an intentionally shared layout.'],
      ['bundle-budget','Package budget gate','Summing shipped bytes rather than counting source files catches a build that grows unexpectedly when dependencies are included.','On-disk size, compressed download size and active memory are different measurements.','Adjust Maps until the total first passes 24 MB.','Measure the actual published bundle set against a declared size budget. Keep compression settings and supported content fixed.','Check below, at and above the threshold. Report the largest contributors and duplicates separately.'],
      ['bundle-readiness','Dependency readiness','A file can exist in the installation and still be unavailable when the map first asks for it. Replaying load order reveals the gap.','Preloading everything can hide timing bugs and increase memory use. Include cold and cached paths.','Compare Shared first with Shared late. The total bytes are identical.','Launch a map with its shared bundle delayed in a controlled harness. Preserve the manifest and asset references.','Verify activation waits for required dependencies and identifies a missing resource clearly. Repeat with the dependency already cached.']
    ],
    model(m,layout,n,size){
      const copies=layout===0?n:1,total=2*n+copies*size;
      const sequence=layout===0?['Map + texture','Activate']:layout===1?['Texture','Map','Activate']:['Map','Activate','Texture'];
      const ready=sequence.slice(0,sequence.indexOf('Activate')).some(s=>s.toLowerCase().includes('texture'));
      const test=[check('Extra copies',0,copies-1),check('Pack size','≤ 24 MB',total+' MB',total<=24),check('Ready at launch',true,ready)][m];
      return report(test[3]?'Selected rule met':'Inspect packaging',total+' MB across maps',
        [note('Shared texture','Copies',copies),note('Duplication','Extra MB',(copies-1)*size),test],
        strips('Map values are MB. A separate shared file is counted only once.',
          ['Map bundles',range(n).map(()=>2+(!layout?size:0))],['Shared MB',[layout?size:0]],
          ['Startup',sequence.map(s=>[s,s==='Activate'?(ready?'ok':'fail'):'pick'])]));
    }
  });

  lab({
    id:'golden',group:'Image comparison scores',question:'Why does a missing pickup pass my screenshot test?',
    links:[['Epic · Local and global screenshot error','https://dev.epicgames.com/documentation/unreal-engine/screenshot-comparison-tool-in-unreal-engine?lang=en-US'],
      ['Matplotlib · Root-mean-square image error','https://matplotlib.org/3.9.0/api/testing_api.html'],
      ['Wang · Structural similarity (PDF)','https://ece.uwaterloo.ca/~z70wang/publications/SSIM_Chap.pdf#page=6'],
      ['scikit-image · Image quality measures','https://scikit-image.org/docs/stable/api/skimage.metrics.html']],
    heading:'A large sky can dilute a small mistake',
    evidence:'The approved frame contains a two-pixel pickup above a platform. We compare 8-bit grayscale values on a fixed grid. The difference image is amplified fourfold. The local rule looks at the worst aligned 4 by 4 tile. The structural similarity example averages equally weighted, non-overlapping 4 by 4 windows with population moments, K1 = 0.01 and K2 = 0.03. It illustrates the formula and will differ from libraries with Gaussian or overlapping windows. All limits are examples.',
    experiment:'Set brightness to zero and remove the pickup. Compare the mean absolute error with the worst local tile. Then restore the item and add a uniform brightness change. Inspect which scores react most.',
    controls:['Pickup/Correct,Missing,Shifted','Brightness/0 36 2'],defaults:[1,0],
    rows:[
      ['absolute-image-error','Mean absolute image error','Averaging absolute differences expresses a frame-wide change in the original channel units. Positive and negative differences cannot cancel.','A small critical icon occupies so little of the frame that its disappearance can remain below the limit.','Remove the pickup with no brightness change and inspect the tiny difference relative to the whole frame.','Compare deterministic reference and candidate screenshots in the same color space. Report the mean absolute channel error.','Test identical images, a uniform offset and a removed pickup. Add a dedicated rule for small critical details.'],
      ['rms-image-error','RMS image error','Squaring differences before averaging gives large errors more influence. Taking the square root returns a score in channel units.','A single alignment change can dominate the value. The score cannot identify which game object is wrong.','Compare the root mean square with the absolute mean when the pickup disappears.','Compute root-mean-square image error on aligned frames. Preserve camera, resolution and frame index.','Verify the score on an identical image and a known uniform change. Record the unscaled difference view for local inspection.'],
      ['local-image-error','Worst tile error','Checking each tile separately prevents thousands of unchanged background pixels from overwhelming a small damaged region.','Tile boundaries can split a defect. Try multiple offsets or an object-specific crop for critical UI.','A bright spot heats up one tile even when most of the picture is unchanged.','Partition a deterministic frame into declared local windows. Measure the average absolute error within each window.','Report the worst tile coordinates and verify a deliberately missing small item is detected even if a global measure passes.'],
      ['structural-similarity','Structural similarity','Comparing local means, variances and covariance distinguishes a uniform tone change from an altered pattern of edges.','The score is sensitive to window size and alignment. A high result cannot certify every gameplay element is correct.','Restore the pickup, then raise brightness and compare the structural score with the magnitude-based checks.','Compare aligned captures with a declared SSIM implementation. Specify data range, windowing and color handling. Keep critical-object checks separate.','Verify identical captures score one. Compare a brightness offset with a displaced pickup and inspect the local differences.']
    ],
    model(m,mode,lift){
      const w=20,h=12;
      function frame(variant,add){
        return range(w*h).map(i=>{
          const x=i%w,y=Math.floor(i/w);
          const pickup=variant!==1&&x===(variant===2?13:10)&&y>=5&&y<=6;
          const ground=y>=9||x>=7&&x<=14&&y===8;
          return Math.min(255,(pickup?225:ground?116:28+y*3)+add);
        });
      }
      const a=frame(0,0),b=frame(mode,lift),errors=a.map((n,i)=>Math.abs(n-b[i]));
      const mae=mean(errors),rms=Math.sqrt(mean(errors.map(n=>n*n)));
      const windows=range(15).map(j=>{
        const start=Math.floor(j/5)*w*4+(j%5)*4;
        const cells=range(16).map(i=>start+(i%4)+Math.floor(i/4)*w);
        const mu=mean(cells.map(i=>a[i])),nu=mean(cells.map(i=>b[i]));
        const vx=mean(cells.map(i=>(a[i]-mu)**2)),vy=mean(cells.map(i=>(b[i]-nu)**2));
        const cov=mean(cells.map(i=>(a[i]-mu)*(b[i]-nu)));
        const c1=(255*.01)**2,c2=(255*.03)**2;
        return {error:mean(cells.map(i=>errors[i])),ssim:(2*mu*nu+c1)*(2*cov+c2)/((mu*mu+nu*nu+c1)*(vx+vy+c2))};
      });
      const worst=Math.max(...windows.map(t=>t.error)),ssim=mean(windows.map(t=>t.ssim));
      const rows=[check('Mean absolute','≤ 5',fmt(mae,2),mae<=5),check('RMS','≤ 10',fmt(rms,2),rms<=10),
        check('Worst tile','≤ 12',fmt(worst,2),worst<=12),check('Mean SSIM','≥ 0.97',fmt(ssim,4),ssim>=.97)];
      return report(rows[m][3]?'Within this comparison rule':'Image difference flagged',mode===0?'Pickup in place':mode===1?'Pickup absent':'Pickup shifted',
        rows.map((r,i)=>i===m?r:note(r[0],'Observed',r[2])),
        boards('Look for the bright pickup over the platform. Difference values are scaled.',w,h,
          ['Approved',a],['Candidate',b],['Difference ×4',errors.map(n=>Math.min(255,4*n))]));
    }
  });

  lab({
    id:'camera',group:'Camera coverage',question:'Why does the camera test pass while the player is still hidden?',
    links:[['Unity · World point to viewport','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Camera.WorldToViewportPoint.html'],
      ['Godot · Stretch and visible area','https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html']],
    heading:'A projected center says little about occlusion',
    evidence:'This one-dimensional framing fixture projects a front-facing player into a 32-column viewport. The player spans six columns. The foreground pillar covers its selected columns. The center, the complete projected bounds and the count of unoccluded columns answer different questions. A 3D test should also check depth, occluder layers and the shape used for sampling. The 75% target belongs to this example.',
    experiment:'Center the player behind a six-column pillar. Compare all three checks. Move the player to the screen edge. Then remove the obstruction and verify exactly which conditions still fail.',
    controls:['Player center/0 32','Pillar width/0 12 2'],defaults:[16,6],
    rows:[
      ['projected-center','Projected center test','Projecting a character anchor into the viewport quickly reveals when the tracked point leaves the picture.','The point may still be covered by foreground geometry or leave parts of the character outside the frame.','A centered anchor remains inside even behind the pillar.','Project the tracked character point into the actual camera viewport. Preserve the scripted route and report negative depth or off-screen coordinates.','Check a point inside, outside and behind the camera. Compare the result with a recorded frame at the same tick.'],
      ['framing-bounds','Projected bounds test','Checking the full projected extent catches clipping that a test of the character’s center overlooks.','A bounding volume can contain empty corners. Keeping it inside the frame cannot prevent foreground blockage.','Move the center to column one. Part of the character leaves the frame first.','Project the character bounds at each camera sample. Preserve the intended pose and account for deliberate framing exceptions.','Record the worst clipped edge and test the same path at narrow and wide aspect ratios.'],
      ['occlusion-probe','Occlusion sample test','Counting visible samples across a target distinguishes being inside the viewport from actually being visible.','Sparse probes can miss a hidden face or thin obstacle. Verify the important region with a real frame.','Compare the visible columns with the six-column silhouette as the pillar widens.','Compare target visibility before and after foreground occlusion along a fixed camera path. Preserve the target region and occlusion layers.','Check an unobstructed view, partial blockage and full blockage. Inspect the first captured frame below the project criterion.']
    ],
    model(m,x,size){
      const columns=range(6).map(i=>x-3+i);
      const screen=columns.filter(i=>i>=0&&i<32),blocked=i=>i>=16-size/2&&i<16+size/2;
      const visible=screen.filter(i=>!blocked(i));
      const tests=[check('Anchor inside',true,x>=0&&x<32),check('Columns in frame',6,screen.length),
        check('Unobstructed','≥ 75%',pct(visible.length/6),visible.length/6>=.75)];
      const views=range(3).map(phase=>range(32*14).map(i=>{
        const u=i%32,y=Math.floor(i/32),subject=columns.includes(u)&&y>=3&&y<=11;
        if(phase===1&&blocked(u))return '#';
        if(subject)return phase===2&&blocked(u)?'!':'+';
        return y>11?'o':'.';
      }));
      return report(tests[m][3]?'Selected visibility rule met':'Inspect the frame',ratio(visible.length,6)+' columns visible',
        tests.map((r,i)=>i===m?r:note(r[0],'Observed',r[2])),
        boards('Teal is the target. Rust marks covered columns inside the picture.',32,14,
          ['Projected',views[0]],['With pillar',views[1]],['Occlusion mask',views[2]]));
    }
  });
})();
