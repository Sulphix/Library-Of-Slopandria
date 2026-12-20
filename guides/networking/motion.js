// Reconstruct spatial motion from samples and measure the actual error.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const interpolation=['Glenn Fiedler · Position and orientation interpolation','https://gafferongames.com/post/snapshot_interpolation/'];
  const compression=['Glenn Fiedler · Snapshot compression','https://gafferongames.com/post/snapshot_compression/'];
  const quaternion=['Godot · Unit quaternions and rotation','https://docs.godotengine.org/en/stable/classes/class_quaternion.html'];
  const progress=i=>i+'%';
  m.orbit=([mode,turn,radius,speed],t)=>{
    const angle=turn*Math.PI/180,at=u=>[radius*Math.sin(angle*(u-.5)),-radius*Math.cos(angle*(u-.5))];
    const tangent=u=>[Math.cos(angle*(u-.5)),Math.sin(angle*(u-.5))].map(d=>d*radius*angle*speed/100);
    const a=at(0),b=at(1),v=tangent(0),w=tangent(1),truth=at(t);
    const shown=a.map((p,i)=>!mode?p*(1-t)+b[i]*t:
      (2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*v[i]+(3*t*t-2*t**3)*b[i]+(t**3-t*t)*w[i]);
    return {a,b,v,w,truth,shown,error:Math.hypot(shown[0]-truth[0],shown[1]-truth[1])};
  };
  g.networkLesson({
    group:'Rebuilding curved motion',question:'Why does a remote racer cut straight across a bend?',start:'hermite',
    selector:'Path',choices:['Linear chord','Hermite curve'],
    controls:['Turn angle/30 200 5/°','Bend radius/50 130 5/ px','Velocity sent/0 170 5/%/100% uses the actual endpoint velocities.'],
    defaults:[145,120,100],last:100,step:.048,label:progress,inspect:50,model:m.orbit,
    inactive:([mode])=>mode?{}:{3:'A chord uses positions only.'},
    links:[interpolation],
    heading:'Two samples agree at the ends but disagree in the middle',
    evidence:'The dark reference is a constant-speed circular arc in one normalized time interval. Linear interpolation draws its chord. Cubic Hermite interpolation also uses the two endpoint velocities scaled by segment duration. It matches the specified derivatives at the ends, even when those derivatives are a poor description of the middle. Both samples have arrived. This is separate from the delay needed to buffer them.',
    experiment:'Inspect halfway through the default turn. Compare the spatial error using positions alone and using the true velocities. Raise the transmitted velocity above 100% and watch for overshoot.',
    rows:[
      ['snapshot-chord','Linear position blend','Connecting two received positions with a straight segment gives a cheap, continuous route between them.','The chord can cut inside a curved track or through intervening cover. Faster rendering cannot restore the omitted curve.','Look at the gap between the bar across the bend and the arc at halfway.','Blend remote positions using normalized snapshot time. Preserve packet times, check both endpoints and measure middle error against a known curved trajectory.'],
      ['hermite','Hermite interpolation','A cubic path uses velocity as well as position. Matching the directions at both ends can recover much of the missing bend.','Velocities cost data. Incorrect tangents can push the displayed actor outside a corner, especially after an abrupt collision.','Follow the short gold tangents. Compare the middle of the green and dark paths.','Reconstruct buffered remote positions with cubic Hermite interpolation. Scale velocity by the snapshot interval. Preserve endpoints and compare deviation at sharp turns and mismatched velocities.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,at=t=>m.orbit(v,t),a=at(n/100);
      head(s.title,'Between samples  ·  '+n+'%');
      const p=([x,y])=>[212+x,290+y];
      const steps=Array.from({length:61},(_,i)=>at(i/60));
      line(steps.map(a=>p(a.truth)),ink,5);
      line(steps.map(a=>p(a.shown)),teal,3);
      if(v[0])for(const [pt,vel,dir] of [[a.a,a.v,1],[a.b,a.w,-1]]){
        const [x,y]=p(pt),l=Math.min(.09,63/Math.max(1,Math.hypot(...vel)));
        line([[x,y],[x+vel[0]*dir*l,y+vel[1]*dir*l]],k.gold,5);
      }
      for(const pt of [a.a,a.b])oval(...p(pt),7,7,paper,ink,2);
      line([p(a.truth),p(a.shown)],rust,3);
      oval(...p(a.truth),10,10,ink,paper,2);
      oval(...p(a.shown),8,8,teal,paper,2);
      word('Reference arc',435,122,18,ink,700);
      word('Displayed path',435,167,18,teal,700);
      word('Position error',435,241,16,rust,650);
      word(a.error.toFixed(2)+' px',435,282,29,rust,700);
      word('Start',p(a.a)[0],p(a.a)[1]+35,16,ink,600,'center');
      word('End',p(a.b)[0],p(a.b)[1]+35,16,ink,600,'center');
      foot(v[0]?'Position and velocity':'Position only','Turn  '+v[1]+'°');
      return n+'% through a '+v[1]+'° turn. Position error '+a.error.toFixed(2)+' pixels.';
    }
  });

  // One-axis rotations use just z and w. Work relative to the start
  // orientation to make the half-angle and choice of hemisphere explicit.
  m.rotation=([mode,from,to],t)=>{
    const raw=to-from,short=raw< -180?raw+360:raw;
    const theta=short*Math.PI/360;
    const normAngle=u=>Math.atan2(u*Math.sin(theta),1-u+u*Math.cos(theta))*360/Math.PI;
    const angle=u=>mode===0?raw*u:mode===1?normAngle(u):short*u;
    const lo=Math.max(0,t-.0001),hi=Math.min(1,t+.0001);
    const speed=(angle(hi)-angle(lo))/(hi-lo);
    const heading=(from+angle(t)+360)%360;
    return {heading,speed,turn:mode?short:raw};
  };
  g.networkLesson({
    group:'Rebuilding a turn',question:'Why does a remote character spin all the way around when facing crosses zero?',start:'slerp',
    selector:'Rotation',choices:['Raw degrees','Normalized blend','Spherical blend'],
    controls:['Starting yaw/190 355 5/°','Ending yaw/5 170 5/°'],
    defaults:[275,70],last:100,step:.048,label:progress,inspect:25,model:m.rotation,
    links:[interpolation,quaternion,['Unity · Spherical interpolation','https://docs.unity3d.com/ScriptReference/Quaternion.Slerp.html']],
    heading:'Choose the arc before choosing its speed',
    evidence:'The samples are one second apart and rotate only around a vertical axis. The first example interpolates the written degree values directly. Both quaternion examples select the shorter arc by aligning signs. Normalizing a linear blend changes angular speed within the interval. Spherical interpolation travels that arc at constant speed here. At exactly 180° this model picks the negative direction.',
    experiment:'Try 350° to 10°. Compare the total turns. Then choose 240° to 80° and scrub from an endpoint to the middle. Compare the changing speed of a normalized blend with the spherical blend.',
    rows:[
      ['raw-yaw','Raw angle interpolation','A direct blend of two degree readings moves uniformly through the written numbers.','Zero and 360 degrees describe the same heading. Crossing that boundary can produce almost a full extra spin.','Set the start to 350° and the end to 10°. Read the signed total turn.','Reproduce the yaw wrap issue on the same pair of network snapshots. Log signed rotation over the interval and identify when direct angle blending takes the long arc.'],
      ['nlerp','Normalized quaternion blend','Blending nearby, sign-aligned rotations and normalizing the result stays on the unit sphere with simple arithmetic.','Evenly spaced time samples can rotate unevenly, especially across a large angle.','Look for the amber speed curve rising toward the middle and falling near the endpoints.','Align quaternion signs before normalized linear interpolation. Keep packet timing fixed. Test equivalent signs and compare angular speed near the start, middle and end.'],
      ['slerp','Spherical quaternion blend','Spherical interpolation follows a short rotation at a steady angular speed between two orientations.','Two orientations cannot reveal a deliberate full spin between them. Animations with multiple turns need more information.','The speed curve stays level. Compare the signed turn with the raw degree blend.','Use shortest-arc spherical interpolation for remote orientations. Preserve both rotations and timestamps. Verify steady speed and correct behavior through the zero-degree boundary.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,a=m.rotation(v,n/100);
      const pt=(degree,r)=>[190+Math.sin(degree*Math.PI/180)*r,230-Math.cos(degree*Math.PI/180)*r];
      head(s.title,'One second  ·  '+n+'%');
      oval(190,230,121,121,'#e1e9e2',ink,2);
      for(let j=0;j<360;j+=15)line([pt(j,114),pt(j,120)],ink,1.5);
      for(let j=0;j<360;j+=90)word(j+'°',pt(j,143)[0],pt(j,143)[1]+6,16,ink,600,'center');
      line(Array.from({length:81},(_,i)=>pt(m.rotation(v,i/80).heading,100)),rust,6);
      oval(...pt(v[1],100),7,7,paper,ink,2);
      oval(...pt(v[2],100),7,7,ink,paper,2);
      line([[190,230],pt(a.heading,95)],teal,6);oval(...pt(a.heading,95),9,9,teal,paper,2);
      oval(190,230,13,13,teal);
      word('Speed through the turn',383,118,17,ink,650);
      const chart=Array.from({length:101},(_,i)=>[387+i*2.85,285-Math.abs(m.rotation(v,i/100).speed)*.385]);
      line([[387,285],[672,285]],gray,2);line(chart,amber,4);
      oval(...chart[n],7,7,k.gold,ink,2);
      word('0 s',387,310,15,ink,650);word('1 s',672,310,15,ink,650,'right');
      word(Math.abs(a.speed).toFixed(1)+'° per second',387,360,18,ink,650);
      foot('Heading  '+a.heading.toFixed(1)+'°','Total turn  '+a.turn+'°');
      return 'Heading '+a.heading.toFixed(1)+' degrees. Speed '+Math.abs(a.speed).toFixed(1)+' degrees per second. Turn '+a.turn+' degrees.';
    }
  });


  m.packRotation=([mode,bits,axis],frame)=>{
    const a=axis*Math.PI/180,u=frame*Math.PI/72;
    const q=[.8*Math.cos(a)*Math.sin(u),.8*Math.sin(a)*Math.sin(u),.6*Math.sin(u),Math.cos(u)];
    const peak=q.reduce((best,n,j)=>Math.abs(n)>Math.abs(q[best])?j:best,0);
    const skip=mode===0?-1:mode===1?3:peak;
    const signed=q.map(value=>skip>=0&&q[skip]<0?-value:value);
    const extent=mode===2?Math.SQRT1_2:1,levels=2**bits-1;
    const wire=signed.map((x,j)=>j===skip?null:Math.round((x/extent+1)*levels/2));
    const r=wire.map(x=>x===null?0:(x*2/levels-1)*extent);
    const left=1-r.reduce((a,b)=>a+b*b,0);
    if(skip>=0)r[skip]=Math.sqrt(Math.max(0,left));
    const length=Math.hypot(...r),decoded=r.map(x=>x/length);
    const dot=Math.abs(q.reduce((sum,x,j)=>sum+x*decoded[j],0));
    const error=360/Math.PI*Math.acos(Math.min(1,dot));
    return {q,wire,skip,decoded,error,total:bits*(mode?3:4)+(mode===2?2:0),clamped:skip>=0&&left<0};
  };
  g.networkLesson({
    group:'Sending rotations',start:'smallest-three',
    question:'How do I shrink rotation updates without a wobble near half a turn?',
    selector:'Packing',choices:['Four components','Rebuild W','Smallest three'],
    controls:['Bits each/3 14/ bits','Axis direction/0 90 2/°/Sweeps the rotation axis around a fixed tilt.'],
    defaults:[5,28],last:72,step:.088,label:i=>i*5+'°',inspect:35,model:m.packRotation,
    links:[compression,quaternion],
    heading:'The fourth component follows from unit length',
    evidence:'A unit quaternion has four components whose squares sum to one. Negating the entire quaternion preserves its rotation. We can make an omitted component positive and reconstruct it from the other three. Omitting the largest magnitude bounds each transmitted value by 1/√2 and needs two index bits. Our uniform rounding can make the square root invalid. The example clamps it to zero and normalizes. Angular error compares rotations, so opposite quaternion signs count as equal.',
    experiment:'Set Bits each to five. Step around 180° and compare omitting W with omitting the largest component. Try three bits, then increase precision. Read the resulting angle error and the actual bit total.',
    rows:[
      ['four-component','Four-component rotation','Quantizing all four quaternion values and normalizing the result gives a direct baseline for comparing compressed orientations.','Each rotation costs four fields. Independent rounding changes its direction even after length is restored.','Compare the dark wireframe with the reconstructed shape at three and at ten bits.','Quantize each quaternion component in the agreed range. Normalize the decoded value. Verify angular error across rotations, treating opposite signs as equivalent.'],
      ['omit-w','Reconstruct a fixed component','Choosing a consistent sign for W lets the receiver recover its magnitude from the other three components with no index bits.','Near a half turn W is tiny. Rounding the other components can dominate the value left under the square root.','Inspect the steps just before and after 180°. Look for a clamped root and the angular error.','Encode three rotation components with a canonical sign for W. Preserve orientation, bound the square root and test rounding around half a turn.'],
      ['smallest-three','Smallest-three rotation packing','Leaving out the largest component narrows the transmitted range and keeps the reconstructed value away from zero before quantization.','The receiver needs the omitted index. Very low precision can still produce visible errors or invalid component lengths.','Watch the missing component move between rows as the model rotates. Count the two extra index bits.','Transmit the three smallest quaternion components and the largest index. Canonicalize sign, restore unit length and measure angular error and bits across a full revolution.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line}=k,a=m.packRotation(v,n);
      head(s.title,'Rotation  '+n*5+'°');
      const vertices=[[130,0,0],[-84,-72,-34],[-84,72,-34],[-84,72,34],[-84,-72,34],[-49,0,76]];
      const edges=[[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1],[0,5],[4,5],[3,5]];
      function project([x,y,z,w]){
        return vertices.map(([a,b,c])=>{
          const u=2*(y*c-z*b),v=2*(z*a-x*c),t=2*(x*b-y*a);
          const X=a+w*u+y*t-z*v,Y=b+w*v+z*u-x*t,Z=c+w*t+x*v-y*u;
          const depth=560/(620-Z);
          return [193+X*depth,221-Y*depth,Z];
        });
      }
      const original=project(a.q),packed=project(a.decoded);
      const surfaces=[[0,1,2],[0,2,3],[0,3,5],[0,5,4],[0,4,1],[1,2,3,4],[3,4,5]];
      const depth=f=>f.reduce((d,j)=>d+packed[j][2],0)/f.length;
      for(const f of surfaces.sort((l,r)=>depth(l)-depth(r))){
        const shape=[...f,f[0]].map(j=>packed[j]);
        line(shape,teal,2,f.includes(5)?'#e5b970':f.includes(1)?'#9ed0c3':'#70ada7');
      }
      for(const [a,b] of edges)line([original[a],original[b]],ink,1.3);
      word('Source outline and decoded shape',193,382,16,ink,650,'center');
      ['Axis','Bits sent','Decoded'].forEach((a,i)=>word(a,[391,498,622][i],100,16,ink,700,'center'));
      a.wire.forEach((value,i)=>{
        const y=135+i*52;
        word('XYZW'[i],391,y+4,18,ink,700,'center');
        tile(k,443,y-19,109,value===null?'Rebuilt':value.toString(2).padStart(v[1],'0'),value===null?amber:teal,paper,37,15);
        word(a.decoded[i].toFixed(4),622,y+5,16,ink,600,'center');
      });
      const note=!v[0]?'All four values transmitted':a.clamped?'Root clamped to zero':v[0]===2?'Two index bits · '+a.skip.toString(2).padStart(2,'0'):'Positive W convention';
      word(note,382,354,16,a.clamped?rust:ink,650);
      const error=a.error.toFixed(3);
      foot('Angular error  '+error+'°',a.total+' bits per rotation');
      return a.total+' bits per rotation. '+error+' degrees of error. '+note+'.';
    }
  });

  m.selectionBits=([mode,changed,stride],n)=>{
    const ids=Array.from({length:changed},(_,i)=>(i*[1,3,7,17][stride]+3*n)%64).sort((a,b)=>a-b);
    const six=id=>id.toString(2).padStart(6,'0');
    const parts=mode===0?Array.from({length:64},(_,i)=>ids.includes(i)?'1':'0'):
      ids.map((id,i)=>mode===1||!i?six(id):id===ids[i-1]+1?'1':'0'+six(id));
    const wire=parts.join('');
    return {ids,wire,total:wire.length,parts};
  };
  g.networkLesson({
    group:'Locating changed actors',question:'Should I send a change bit for every object or just name the ones that moved?',start:'sparse-index',
    selector:'Index format',choices:['Change mask','Absolute IDs','Adjacent shortcut'],
    controls:['Moving actors/1 60','Distribution/Neighbors,Stride 3,Stride 7,Stride 17'],
    defaults:[9,0],last:21,step:.38,label:i=>'Send '+i,inspect:3,model:m.selectionBits,
    links:[compression,['Glenn Fiedler · Relative object indices','https://gafferongames.com/post/serialization_strategies/']],
    heading:'Count the cost of saying which objects changed',
    evidence:'The receiver already knows 64 slots. A mask uses one bit per slot. Each absolute index costs six bits. This example’s relative code sends the first index, then a one-bit shortcut for the next consecutive ID or a zero and six bits for a jump. We count just identification bits. Payload, headers, list length and format selection are excluded. The little matrix is in ascending row order.',
    experiment:'With nine changes compare all three totals. Increase to eleven and compare the mask with six-bit IDs. Hold the count fixed and change distribution to break up adjacent runs.',
    rows:[
      ['change-mask','Change bitmask','A flag per known actor gives a fixed indexing cost regardless of how many changed. Dense updates need no repeated actor numbers.','A large, mostly idle scene still pays for every slot. Both sides must agree which actor occupies each bit.','The 64-bit total stays fixed even as the green count changes.','Encode changed actors as one bit per shared slot. Preserve the mapping across peers. Test empty and dense updates and report mask overhead separately.'],
      ['sparse-index','Sparse changed IDs','Listing only the actors that changed makes indexing cost proportional to activity. This favors a quiet scene.','Once many actors change, the repeated IDs can exceed a fixed mask. The receiver also needs to know where the list ends.','Look at ten and eleven moving actors. Each costs six index bits.','Send explicit IDs for changed actors. Keep value encoding identical and calculate the break-even point against a fixed mask, including count overhead in the final format.'],
      ['relative-index','Relative object index','An ordered run of adjacent actor IDs needs only a short “next” indicator once the first ID is known.','Scattered changes turn shortcuts into extra flags. Random ID order can make this format larger than the absolute list.','Change Neighbors to Stride 7 and watch the short fields turn into long ones.','Sort changed IDs and encode consecutive values with a one-bit shortcut. Keep values paired with their IDs. Round-trip clustered and scattered sets and compare their encoded lengths.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box}=k,a=m.selectionBits(v,n);
      head(s.title,'Update  '+n);
      for(let j=0;j<64;j++){
        const x=34+(j%8)*38,y=75+Math.floor(j/8)*38,changed=a.ids.includes(j);
        tile(k,x,y,34,j,changed?teal:gray,changed?paper:ink,34,14);
      }
      word('First 48 index bits',372,94,17,ink,650);
      const stream=a.wire.slice(0,48);
      for(let j=0;j<48;j++){
        const x=373+j%12*25,y=112+Math.floor(j/12)*30;
        if(j>=stream.length)box(x,y,21,26,gray,4);
        else tile(k,x,y,21,stream[j],stream[j]==='1'?teal:ink,paper,26,14);
      }
      word('Moving  '+a.ids.length+' of 64',373,265,17,ink,650);
      word('Index cost  '+a.total+' bits',373,301,19,a.total>64?rust:teal,700);
      word(a.total===64?'Same as mask':Math.abs(64-a.total)+(a.total<64?' bits below mask':' bits above mask'),373,348,17,ink,600);
      foot('Positions and other payload excluded',a.total+' index bits');
      return a.ids.length+' moving actors. '+a.total+' bits for IDs, excluding the values.';
    }
  });
})();
