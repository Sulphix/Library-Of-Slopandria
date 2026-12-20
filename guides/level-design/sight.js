// Plan geometry and a matching perspective view. A sightline is a finite
// segment. Test its entry and exit heights against each wall, including the
// case where an eye starts horizontally inside a wall but sees over it.
(() => {
  'use strict';
  const L=window.guide.port,{family,clip,mix,length,percent,round,at,mainLength}=L;
  function hit(a,b,[x,y,w,h,z=Infinity]){
    let lo=0,hi=1;
    for(const [s,t,low,high] of [[a[0],b[0],x,x+w],[a[1],b[1],y,y+h]]){
      const d=t-s;
      if(Math.abs(d)<1e-8){
        if(s<low||s>high)return null;
      }else{
        const left=(low-s)/d,right=(high-s)/d;
        lo=Math.max(lo,Math.min(left,right));
        hi=Math.min(hi,Math.max(left,right));
        if(hi<lo)return null;
      }
    }
    const p=a[2]||0,q=b[2]||0;
    if(mix(p,q,lo)<=z)return lo;
    if(mix(p,q,hi)<=z)return (z-p)/(q-p);
    return null;
  }
  function blocked(a,b,walls){return walls.some(r=>hit(a,b,r)!=null)}
  const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
  function project([x,y,z=0],eye){
    const u=x-eye[0],v=y-eye[1],dx=Math.cos(.29),dy=-Math.sin(.29);
    const depth=u*dx+v*dy,scale=213/Math.max(.15,depth);
    return [210+(-u*dy+v*dx)*scale,228-(z-eye[2])*scale,depth];
  }
  function camera(m,lane,H,h,landmarks){
    const eyeAt=f=>[3+16*f,lane,1.6];
    const main=[28,6,H];
    const targets=landmarks?
      [[main],[[24,11,H*.7,'local']],[main,[24,11,H*.7,'local']],[main,[28,11,H],[28,2,H]]][m]:
      [main];
    const walls=landmarks?[[15,1,1,10.8,h],[22,1,1,6.8,h]]:[
      [[15,1,1,6,h]],
      [[15,1,1,10.8,h]],
      [[15,1,1,8.35,h],[15,11.1,1,1.65,h]],
      [[12,1,1,10.7,h],[19,9.8,1,2.95,h]]
    ][m];
    // Count roof/signal tips in frame. A motif can still be partly visible
    // after its tip leaves the image, so this is deliberately a point test.
    function seen(f){
      const eye=eyeAt(f);
      return targets.map(p=>{
        const [x,y,z]=project(p,eye);
        return x>=16&&x<=405&&y>=54&&y<=349&&z>0&&!blocked(eye,p,walls);
      });
    }
    const counts=sample(161,t=>seen(t).filter(Boolean).length);
    const flags=counts.map(n=>n>0);
    const intervals=flags.filter((yes,i)=>yes&&!flags[i-1]).length;
    const visible=flags.filter(Boolean).length/flags.length;
    const first=flags.indexOf(true);
    const flip=flags.findIndex((v,i)=>i>0&&flags[i-1]!==v);
    const key=percent(visible)+' of walk with a visible tip';
    const value=landmarks?'Up to '+Math.max(...counts)+' in view':intervals+' clear interval'+(intervals===1?'':'s');
    const focus=flip<0?.45:clip(flip/160+.03,.02,.99);
    return {walls,targets,eyeAt,counts,flags,seen,intervals,key,value,focus,context:'Eye view and plan',
      summary:key+' over 161 sampled positions. '+value+'. '+(first>=0?'First sight at '+percent(first/160)+'.':'No clear tip along this walk.'),
      cue:'Mint strip · tip in sight',units:'Eye height 1.6 m',
      marks:[['Arrival',0],[flip>=0?'View changes':'Midpoint',flip>=0?flip/160:.5],['Last view',1]]};
  }
  function drawCamera(k,M,f){
    const {box,oval,line,c,badge,ink,fire,foam,yellow,gradient}=k;
    const {walls,targets,eyeAt,flags}=M,eye=eyeAt(f),seen=M.seen(f);
    const proj=p=>project(p,eye).slice(0,2);
    const panel=(corners,col,border=ink)=>{
      // Clip faces crossing the near plane before projection.
      const fixed=[];
      for(let j=0;j<corners.length;j++){
        const a=corners[j],b=corners[(j+1)%corners.length];
        const p=project(a,eye)[2],q=project(b,eye)[2];
        if(p>=.2)fixed.push(a);
        if((p<.2)!==(q<.2))fixed.push(a.map((x,i)=>mix(x,b[i],(.2-p)/(q-p))));
      }
      if(fixed.length>=3)line([...fixed,fixed[0]].map(proj),border,1.1,col);
    };
    k.sea();c.save();
    c.beginPath();c.rect(16,54,389,295);c.clip();
    box(16,54,389,175,gradient(0,54,0,228,'#75bfda','#ffecb7'));
    oval(115,120,28,28,'#fff6ca');
    box(16,228,389,124,'#337d82');
    for(let i=0;i<16;i++){
      const x=16+i*26,h=10+Math.cos(i*3+.4)*9;
      box(x,228-h,28,h,'#90a997');
      line([[x,228-h],[x+13,223-h],[x+26,228-h]],'#728f85',1.2,'#728f85');
    }
    for(let x=32;x>=Math.floor(eye[0])-2;x-=1){
      panel([[x,0,0],[x,18,0],[x+1,18,0],[x+1,0,0]],x%2?'#e7b873':'#dcab68','#c18d59');
    }
    for(const [x,y,h,kind] of targets){
      const [u,v]=proj([x,y]),[a,b]=proj([x,y,h]);
      c.save();c.translate(u,v);c.scale((v-b)/55,(v-b)/55);
      if(kind){
        box(-3,-47,6,47,ink);
        box(-18,-55,36,23,foam,2,ink,2);
        line([[-10,-44],[10,-44]],ink,3);line([[4,-50],[11,-44],[4,-38]],ink,3);
      }else k.tower(0,0,fire);
      c.restore();
    }
    for(const [x,y,w,d,h] of [...walls].reverse()){
      const a=[x,y,0],b=[x,y+d,0],p=[x+w,y+d,0],q=[x+w,y,0];
      const up=[x,y,h],v=[x,y+d,h],t=[x+w,y+d,h],r=[x+w,y,h];
      if(eye[1]>y+d)panel([b,p,t,v],'#3e6770');
      if(eye[1]<y)panel([a,q,r,up],'#3e6770');
      if(eye[0]<x){
        panel([a,b,v,up],'#609099');
        for(let i=1;i<d;i++)line([proj([x,y+i,0]),proj([x,y+i,h])],'#456d75',1);
        panel([[x,y,h-.14],[x,y+d,h-.14],v,up],'#ffcf92');
      }
      if(eye[0]>x+w)panel([p,q,r,t],'#47717a');
      if(eye[2]>h)panel([up,v,t,r],'#f6d395');
    }
    c.restore();
    const ui=p=>[421+p[0]*9.2,110+p[1]*10];
    k.plate(425,106,267,186,'#edcf95');
    line([ui(eyeAt(0)),ui(eyeAt(1))],k.teal,3.8);
    for(const [x,y,w,h] of walls)box(...ui([x,y]),w*9.2,h*10,ink,2);
    targets.forEach((p,i)=>{
      const x=ui(eye),y=ui(p);
      if(seen[i])line([x,y],'#016f58',2.4);
      else k.dash([x,y],k.rust,2);
      k.jewel(...y,p[3]?foam:fire,7);
    });
    k.runner(...ui(eye),-.29,k.fire,8);
    const count=seen.filter(Boolean).length;
    badge(555,81,count+(count===1?' tip visible':' tips visible'));
    k.gemBar(432,315,252,flags,f,foam);
  }
  const framing=['Pier offset/13 16 0.25/ m/Slide the whole walk across the pier.','Tower height/2.5 6.5 0.25/ m','Screen height/1 6 0.25/ m'];
  const projection=['Scratchapixel · Virtual pinhole camera','https://www.scratchapixel.com/lessons/3d-basic-rendering/3d-viewing-pinhole-camera/virtual-pinhole-camera-model.html'];
  const shaver=['David Shaver · Invisible Intuition (GDC slides)','https://media.gdcvault.com/gdc2018/presentations/DShaver_Invisible_Intuition_GDC2018.pdf#page=74'];
  family({
    group:'Revealing the goal',selector:'Approach',question:'How can I hide the destination until a particular point on the walk?',start:'screen-reveal',
    controls:framing,defaults:[14,4.25,4.5],refs:'sight way',links:[projection,shaver],
    heading:'The first glimpse depends on the walking line',
    evidence:'The plan and eye view share a pinhole projection and the same walls. Glassport casts a segment to the roof tip from each of 161 fixed eye positions along a straight pier. Solid lines mean that tip is clear and in frame. A dashed line can mean obstruction or cropping. Seeing a few pixels is only a prerequisite for noticing the destination.',
    experiment:'Pin the side screen. Move the entire walk out one meter, keep both heights fixed and pause at the view change. Compare when the roof first appears.',
    rows:[
      ['open-vista','Open vista','An unobstructed view previews the destination before the player reaches it. The tower grows steadily as you move closer.','The first glance can give away a surprise. A visible tower also says little about how to reach it.','Watch the unbroken mint strip under the plan.','Give the approach a clear long view of the destination. Preserve the final camera and walk speed.','Walk both edges of the route at player eye height and verify the focal detail remains visible.'],
      ['screen-reveal','Screened reveal','A wall masks the destination until the walking line clears its far edge. The reveal happens through movement.','A taller avatar or different approach can reveal the roof several steps early.','Raise the screen until the mint strip starts later.','Hide the goal behind a foreground screen until the intended step. Preserve the goal and movement controls.','Record first sight on both edges of the path, from the shortest and tallest supported viewpoints.'],
      ['framed-gap','Framed glimpse','A slot between two screens offers an early view of the goal, then closes it as the courier moves.','A narrow glimpse can pass unnoticed at sprint speed. Leave another cue on the far side.','Find the break between two segments on the mint strip.','Frame an early glimpse between two blockers. Keep the final approach clear.','Measure the exposure duration at walking and sprint speeds and test whether the glimpse is optional.'],
      ['staggered-reveal','Staggered reveals','Two offset screens hide and return the same landmark at different points. The returning shape can help the player reorient.','An unfamiliar silhouette may look like two destinations when it reappears.','Trace the dashed sightline to the alternating edges.','Repeat a recognizable focal point through successive openings. Preserve the destination and travel direction.','Sample visibility along likely paths and ask players whether both glimpses belong to the same place.']
    ],
    build:v=>camera(...v,false),draw:drawCamera
  });
  family({
    group:'Landmarks and signs',selector:'Wayfinding cue',question:'Should I use a tall beacon or a sign at the turn?',
    controls:['Pier offset/13 16 0.25/ m','Signal scale/70 145 5/%/Scales all signals from their bases.','Screen height/1 6 0.25/ m'],
    defaults:[14,110,3.75],refs:'way landmarks goals',links:[shaver],
    heading:'Count cue opportunities, then test recognition',
    evidence:'Yesiltepe and colleagues compared local landmarks with local plus distant landmarks in a navigation game. Their preliminary results did not show a significant wayfinding advantage from the additional global cues. This scene counts visible signal tips, including duplicates. A distant beacon can orient a route and a local sign can tell you where to turn. Test those tasks separately.',
    experiment:'Switch from one tower to identical towers. Count the tips that can be seen, then try to identify the destination from the eye view alone. Compare with a local arrow.',
    rows:[
      ['global-landmark','Distant landmark','A tall, unique silhouette can supply a common bearing across several rooms.','Players still need to learn what the landmark means. A nearby building can hide the base.','Move the camera path and compare which edge of the roof clears the wall.','Use a distinct distant silhouette as a bearing. Preserve the path layout.','At several decision points ask players to indicate the destination without opening the map.'],
      ['local-landmark','Local turn sign','A sign placed at a decision point gives an instruction just where it becomes useful.','A tiny sign can be visible in the model long before a person can read it.','The mint sign is close to the route and grows rapidly near the end.','Place a recognizable directional sign at the junction. Preserve the main vista.','Check reading distance and route choice from every legal entry and after backtracking.'],
      ['cue-hierarchy','Destination and direction','A tower answers where the destination is. A shorter arrow answers which step to take next.','The two cues can disagree if a detour moves away from the destination. Explain that detour locally.','Watch the tower and sign disappear behind different walls.','Pair a long-range reference with an immediate turn cue. Keep the two signals visually distinct.','Check orientation and next-turn decisions separately with one cue hidden at a time.'],
      ['duplicate-landmark','Landmark ambiguity','Identical towers give more chances to see a tower, while making it harder to know which one marks the exit.','Repeating a shape works for marking an entire district. A specific meeting point needs a distinguishing feature.','Count visible roof tips, then identify the middle tower without the plan.','Differentiate the meeting point from repeated district landmarks. Preserve the family resemblance of the other towers.','From several routes ask a player to pick the specific tower, including when its neighbors overlap it.']
    ],
    build:([m,y,s,h])=>camera(m,y,s*.045,h,true),draw:drawCamera
  });

  // Sample an isovist by connecting evenly spaced rays at the first blocker.
  function rays(p,walls,start,span,range,n=120){
    return sample(n+1,f=>{
      const a=start+span*f;
      const end=[p[0]+range*Math.cos(a),p[1]+range*Math.sin(a)];
      let distance=1;
      for(const r of walls){
        const d=hit(p,end,r);
        if(d!==null)distance=Math.min(d,distance);
      }
      return [mix(p[0],end[0],distance),mix(p[1],end[1],distance)];
    });
  }
  function area(poly){
    let a=0;
    for(let i=1;i<poly.length;i++)a+=poly[i][0]*poly[i-1][1]-poly[i-1][0]*poly[i][1];
    return Math.abs(a/2);
  }
  const limits=[[15,55,18,295],[687,55,20,295],[32,53,656,16],[32,322,656,29]];
  function room(k,walls){
    k.sea();
    k.plate(33,69,654,253,'#dfc79c');
    for(let i=0;i<16;i++)k.line([[53+i*41,71],[53+i*41,320]],'#bfac8b',1);
    for(let i=0;i<6;i++)k.line([[34,92+i*41],[684,92+i*41]],'#bfac8b',1);
    for(const [x,y,w,h] of walls)k.plate(x,y,w,h,'#426171',k.ink);
  }
  family({
    group:'Visible space',selector:'Room shape',question:'Where does this hallway suddenly open up?',start:'compression-release',
    controls:['Block length/52 204 4/ px','Open width/44 154 2/ px/Change the gap between the opposing masses.'],
    defaults:[144,68],refs:'isovist sight types',
    heading:'An isovist is the space visible from one point',
    evidence:'Hervé and colleagues used isovists to analyze generated settlements. Here 240 evenly spaced rays stop at the room boundary or first opaque block. The mint area and the graph below estimate visible floor area along a centerline. These samples can miss a narrow slot. A full-turn plan view also includes space behind the player.',
    experiment:'Pause at the narrowest view and widest view. Compare the graph for a single neck with a narrow approach of the same width. Widen the gap and trace the change again.',
    rows:[
      ['isovist','Isovist','From the same position, changing a wall changes both the floor behind it and the cone of space it hides. The visible polygon shows the difference.','The polygon assumes vision in every horizontal direction. A fixed camera sees only part of it.','Watch the mint boundary wrap around the ends of the wall.','Draw a visibility polygon from sampled player positions. Keep the floor outline fixed.','Check rays against the nearest obstacle. Compare a clear room with one known blocker.'],
      ['compression-release','Compression and release','A narrow approach limits the view. Moving past both ends of the corridor uncovers a wide room at once.','Players who already inspected the room from above may not experience the same surprise.','Find the steep rise in view area as the courier exits the channel.','Approach the main room through a compressed view. Preserve traversal speed and the room itself.','Plot visible area over the approach and check the transition from the actual player camera.'],
      ['neck','Chokepoint','Opposing blocks create a shared narrow passage between wider spaces. Different approaches must converge at the gap.','A visible bottleneck can be easy to bypass when jumping, climbing or teleportation is available.','The mint shape pinches near the middle of the walk.','Put a legible narrow connection between the two spaces. Keep both destination rooms usable.','Check every supported route, measure traffic through the opening and confirm the intended capacity.'],
      ['staggered-screen','Alternating sight breaks','Offset blocks reveal one side at a time. A player can inspect each side while remaining screened from part of the next.','Blind areas can hide necessary context as effectively as they hide surprises.','Follow the two cuts in the mint polygon.','Stagger the edges of two walls. Keep a continuous central route and preserve destination access.','Walk both ways at player eye height and check visibility of the next decision before crossing it.']
    ],
    build([m,w,h]){
      const a=196-h/2,b=196+h/2;
      const top=x=>[x,69,w,a-69],low=x=>[x,b,w,322-b];
      const walls=[[top(357-w/2)],[top(34),low(34)],[top(357-w/2),low(357-w/2)],[top(230-w/2),low(483-w/2)]][m];
      const position=f=>[58+600*f,196];
      const sight=f=>rays(position(f),[...walls,...limits],0,Math.PI*2,780,240);
      const sizes=sample(51,t=>area(sight(t))/(654*253));
      const min=Math.min(...sizes),max=Math.max(...sizes);
      const narrow=sizes.indexOf(min)/50,wide=sizes.indexOf(max)/50;
      const key='Least visible · '+percent(min),value='Most visible · '+percent(max);
      return {context:'360° plan view',walls,position,sight,sizes,narrow,wide,key,value,focus:(narrow+wide)/2,
        cue:'Mint · visible floor',units:'Chart · area along path',summary:key+'. '+value+'. Percentages use the whole room footprint, including walls. Estimated at 51 positions.',
        marks:[['Narrow view',narrow],['Widest view',wide],['Exit',1]]};
    },
    draw(k,{walls,sight,sizes,position},f){
      room(k,walls);
      const p=position(f),poly=sight(f);
      k.line(poly,'#007466',1.8,'#2fb8a776');
      for(let i=0;i<240;i+=6)k.line([p,poly[i]],'#00525650',1);
      k.dash([position(0),position(1)],k.ink);
      k.runner(...p);
      k.box(33,302,654,44,k.ink,4);
      const chart=sizes.map((a,i)=>[58+12*i,341-a*35]);
      k.line(chart,k.foam,2.4);
      k.line([[p[0],305],[p[0],344]],k.yellow,2);
      k.badge(p[0],158,percent(area(poly)/(654*253)));
    }
  });

  family({
    group:'Guidance around corners',selector:'Navigation aid',
    question:'Why does the quest arrow point straight at a wall?',start:'objective-bearing',
    controls:['Reading range/55 175 5/ px/Radius of the illustrated local cue or guidance overlay.','Dogleg depth/62 162 5/ px/Length of each vertical turn.'],
    defaults:[90,132],refs:'way goals route',
    heading:'The bearing to a goal and the next legal step can differ',
    evidence:'Xbox Accessibility Guideline 109 recommends making guidance available when needed. This model checks 161 walking positions. A physical symbol must be ahead on the path, in range and unoccluded. The floating bearing and highlighted route are overlays. A dotted line turns red when a direct segment to the flag would hit a wall. It does not predict whether a player will follow it.',
    experiment:'Pause just before the first turn and compare the objective bearing with the route overlay. Shorten reading range until gaps appear between physical signs.',
    rows:[
      ['decision-sign','Decision point signs','A sign at the actual turn tells the player when to change direction. The straight stretch does not need repeated directions.','An occluded or late sign can be missed before the player commits to a branch.','Watch the sign become solid as it enters the reading circle.','Place legible turn signs at the last reversible choice. Preserve existing walls and the goal location.','Approach from each legal entrance and verify at least one sign is readable before each decision.'],
      ['breadcrumb-trail','Breadcrumb trail','Repeated small markers can confirm that a long or winding stretch still leads the right way.','Long gaps lose continuity. Dense markers can compete with important objects or make exploration feel compulsory.','Find the first new marker to enter the reading circle after each turn.','Add optional repeated confirmation markers along the route. Keep the same decision points.','Walk and sprint with and without the aid. Check for long stretches with no confirmation.'],
      ['objective-bearing','Objective bearing','A direct arrow retains the bearing to the goal while the corridor turns away. The arrow can point through solid walls.','Following the direction literally can lead into a blocked corner or past the correct turn.','The red dashed segment crosses a blue wall even when the flag is close.','Show the bearing to the destination and clearly distinguish it from turn guidance. Preserve the actual objective.','Place a wall on the direct line. Check that the player can still identify a legal route around it.'],
      ['route-overlay','Route overlay','A line following legal turns shows the next steps even when the final destination lies behind a wall.','A stale line can direct players through a changed door. Always allow players to hide guidance.','Compare the mint line with the straight dotted bearing.','Offer a toggleable path along reachable ground. Preserve unguided play.','Close a door, move off route and reopen it. Verify guidance updates, ends at the objective and can be turned off.']
    ],
    build([m,range,h]){
      const a=195-h/2,b=195+h/2;
      const path=[[66,b],[180,b],[180,a],[430,a],[430,b],[642,b]],len=mainLength(path);
      const walls=[[232,a+26,140,321-a-26],[44,70,95,b-114],[477,69,160,b-111]];
      const forks=path.slice(1,-1).map((_,i)=>mainLength(path.slice(0,i+2))/len);
      const cues=m===1?Array.from({length:Math.ceil(len/72)},(_,i)=>Math.min(.997,(i+1)*72/len)):forks.concat(1);
      const view=f=>{
        const eye=at(path,f),blockedRoute=blocked(eye,path.at(-1),walls);
        const shown=cues.map(p=>p>=f&&length(at(path,p),eye)<=range&&!blocked(eye,at(path,p),walls));
        return {eye,blockedRoute,shown};
      };
      const steps=sample(161,view);
      const span=m<2?steps.filter(p=>p.shown.some(Boolean)).length/steps.length:1;
      const blockedShare=steps.filter(p=>p.blockedRoute).length/steps.length;
      const key='Cue available · '+percent(span),value='Direct line blocked · '+percent(blockedShare);
      return {context:'Route to the ferry',path,walls,len,cues,range,view,forks,key,value,focus:forks[0]-.028,
        cue:'Circle · reading range',units:'Flag · exact goal',
        summary:key+'. '+value+' of sampled positions on this walk.',
        marks:[['First turn',forks[0]],['Far turn',forks[2]],['Arrival',1]]};
    },
    draw(k,M,f,[m]){
      const {path,walls,len,cues,range,view}=M;
      const {eye,blockedRoute,shown}=view(f);
      room(k,walls);
      k.dash(path,'#65594383',2);
      k.oval(...eye,range,range,'#f5f8c246',k.teal,1.3);
      k.flag(...path.at(-1));k.dash([eye,path.at(-1)],blockedRoute?k.rust:'#276568',2.4);
      if(m===0||m===1)cues.forEach((v,i)=>{
        const p=at(path,v),q=at(path,Math.min(v+.03,1));
        const active=shown[i],col=active?k.teal:'#6a766d';
        if(m===1)k.jewel(...p,active?k.yellow:'#cac7a3',active?8:6);
        else if(v<1){k.oval(...p,14,14,col);k.arrow(p,q,'white',8,.16)}
      });
      if(m===2){
        const goal=path.at(-1),p=Math.min(1,range/Math.max(1,length(eye,goal)));
        const tip=eye.map((x,i)=>mix(x,goal[i],p));
        k.line([eye,tip],k.ink,4);k.arrow(eye,tip,k.ink,10,1);
      }
      if(m===3){
        const end=Math.min(1,f+range/len),pts=[eye,...cues.filter(v=>v>f&&v<end).map(v=>at(path,v)),at(path,end)];
        k.line(pts,k.teal,10);k.dash(pts,k.foam,3,7);
      }
      k.onPath(path,f);
    }
  });
  Object.assign(L,{hit,blocked,rays,area,sample,limits,room,camera,project});
})();
