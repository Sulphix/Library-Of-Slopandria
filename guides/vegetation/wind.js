// Blade angles are offsets from the vertical. Integrating tangents rather than
// stretching offsets keeps every visible link at its rest length.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {step,rand,tau,within,stage,rad,colors,lance,blend}=B;
  Object.assign(B.refs,{
    grassWave:['GPU Gems · Rendering countless blades of waving grass','https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-7-rendering-countless-blades-waving-grass'],
    wind:['GPU Gems 3 · Main bending, detail bending and leaf phase','https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis'],
    woody:['GPU Gems 3 · Procedural wind animation for trees','https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees']
  });
  const grass=['#153d37','#195741','#427a42','#72a140','#b4c35c','#ebd177'];
  function arc(origin,angle,length,bend,flutter=0,hinge=false,parts=14){
    const points=[origin];
    for(let i=0;i<parts;i++){
      const u=(i+.5)/parts;
      const a=angle*(.38+u*.88)+bend*(hinge?1:1.75*u)+flutter*(u**4);
      points.push(step(points[i],a,length/parts));
    }
    return points;
  }
  function blade(k,pts,w,palette=grass,dark=1,light=3){
    for(const sign of [-1,1]){
      const flank=[];
      for(let j=0;j<pts.length;j++){
        const [px,py]=pts[j],last=pts[Math.max(j-1,0)],next=pts[Math.min(j+1,pts.length-1)];
        const a=Math.atan2(next[1]-last[1],next[0]-last[0]),u=j/(pts.length-1);
        flank.push(step([px,py],a,w*sign*(1-u**1.23)*(.86+.14*Math.sin(Math.PI*u))));
      }
      const c=k.c;
      c.beginPath();c.moveTo(...pts[0]);
      for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);
      for(let j=pts.length-1;j>=0;j--)c.lineTo(...flank[j]);
      c.closePath();
      c.fillStyle=k.gradient(...pts[0],...pts.at(-1),palette[dark],palette[light+(sign<0?1:0)]);
      c.fill();
    }
  }
  function bends(mode,time,x,phase,strength){
    // Wind packet moves right. In a gust only one part of the meadow is strong.
    const spatial=mode===2?-x*.019:mode===4?phase:0;
    const wave=time+spatial;
    const high=mode===3?.62*strength*Math.sin(5.2*time+phase):0;
    const swing=mode===2?strength*(.11+.9*(.5+.5*Math.sin(wave))**5):
      strength*(.37+.60*Math.sin(wave)+.08*Math.sin(2.8*wave));
    return [swing,high,mode===0];
  }
  function meadow(k,s,[mode,amount,rate,phaseOffset,tufts],seconds){
    const power=amount*rad,phase=(seconds+.42)*.01*rate*tau+phaseOffset*rad;
    const rng=rand(7081),list=[];
    for(let j=0;j<tufts;j++){
      const dx=338/tufts,cx=51+(j+.5)*dx;
      const y=332+14*rng(),size=.74+rng()*.25;
      for(let i=0;i<17;i++){
        list.push({x:cx+(rng()-.5)*Math.min(49,dx*1.25),y:y+rng()*15,angle:(rng()-.5)*1.62,
          h:(107+123*rng())*size,seed:tau*rng(),w:1.62+2.7*rng(),gold:rng()>.57});
      }
    }
    list.sort((a,b)=>a.y-b.y);
    const exemplar=list.reduce((a,b)=>Math.abs(a.x-222)+.43*(220-a.h)<Math.abs(b.x-222)+.43*(220-b.h)?a:b);
    const {x,seed}=exemplar;
    const sample=phase=>arc([0,60],0,132,...bends(mode,phase,x,seed,power));
    const trail=Array.from({length:35},(_,i)=>sample(phase-.045*(34-i)).at(-1));
    stage(k,s,'Animated stem study',()=>{
      B.ground(k,363,396,219);
      B.frame(k,17,56,428,330,()=>{
        k.oval(221,352,200,12,'#496642');
        k.oval(223,348,171,14,'#335744');
        for(const sprig of list){
          const {x,y,h,angle,seed,w,gold}=sprig;
          const path=arc([x,y],angle,h,...bends(mode,phase,x,seed,power));
          blade(k,path,w,grass,y<349?1:0,gold?4:3);
        }
        // Wind samples along the strip share the same blade-specific phase.
        for(let i=0;i<10;i++){
          const x=34+i*40,d=bends(mode,phase,x,seed,power)[0];
          if(Math.abs(d)<.041)k.oval(x,83,2,2,k.rust);
          else B.arrow(k,x,83,x+Math.sign(d)*(7+Math.min(27,35*Math.abs(d))),83,k.rust);
        }
      });
      const pose=sample(phase);
      B.lens(k,'Fixed root • tip trail',()=>{
        B.dash(k,arc([0,60],0,132,0),'#e2cb87');
        k.line(trail,'#eb9474',2.2);
        blade(k,pose,8,grass,2,4);
        for(let i=0;i<pose.length;i+=2)B.ring(k,...pose[i],i===0?5:2.4,'#e1ce86',i===0?'#eb7356':'#f1e7a5');
      },['Hinge rotation','Curved blade','Passing gust','Fast tip flutter','Individual timing'][mode]);
    },'Arrows sample the bend field',tufts+' tufts • '+list.length+' blades');
  }
  B.chapter({
    group:'Wind in grass',selector:'Motion',choices:['Hinge','Distributed bend','Moving gust','Tip flutter','Phase variation'],
    question:'Why does my grass wave like one rigid carpet?',start:'moving-gust',moves:true,
    controls:['Bend strength/6 40 2/°/Scale for the angular response. The arc can turn farther near the tip.','Cycles per minute/12 78 3','Phase offset/-120 120 5/°/Shift the wave while paused.','Tufts/4 16'],
    defaults:[30,33,0,9],sources:'grassWave wind',
    heading:'Separate the bend across the meadow from the bend within one blade',
    evidence:'GPU Gems describes moving grass in groups and assigning lower and upper vertices different motion. Sousa describes main bending, faster detail and phase variation in plant shaders. These drawings use sine waves and equal-length links in place of a vertex shader or fluid simulation. The inset isolates the same wind sample on a standard blade. Its dashed line is the rest pose. The settings are illustrative.',
    experiment:'Pause on a strong lean. Compare Hinge with Distributed bend, then drag Phase offset with Moving gust selected. Resume at quarter speed to separate fast tips from the slower whole-blade motion.',
    render:meadow,
    rows:[
      ['grass-hinge','Root pivot','A rigid blade can sway around its planted end. One rotation moves the tip farthest because it is farthest from the pivot.','When every blade turns by the same angle, the tuft resembles a rotating cutout. Curved motion matters more in close views.','Check the red anchor and the spacing of the pale dots.','Rotate each grass blade about its own ground attachment. Keep the rest curve and length fixed. Verify the root stays planted and the whole blade turns through one angle.','grass blade wind rigid blade'],
      ['grass-bend','Distributed bending','Larger turns higher up let the tip lean while the lower part resists. Walking along fixed-length links keeps the blade from growing in a gust.','A height mask on position alone can stretch a blade. This drawing constrains length but omits collisions and elastic forces.','Compare the tilt of the lowest two links with the tip.','Bend the grass more near each tip. Preserve every segment length and the base position. Verify that a strong gust creates an arc and the tip drops as it leans.','height mask wind weights tip bend plant deformation'],
      ['moving-gust','Travelling wind gust','Sampling one wave at different ground positions makes a strong bend arrive at nearby tufts in sequence.','A regular wave repeats visibly over a long shot. Complex terrain can also shelter individual patches.','Follow the row of arrows from left to right, then the grass beneath.','Move a gust across world-space grass positions. Preserve local root anchors and the same tuft layout. Verify that one patch bends before the next and the pattern stays in the field when the camera moves.','traveling wave ripples meadow wind field vertex shader'],
      ['tip-flutter','Tip flutter','A faster oscillation weighted toward the blade end breaks up a slow common sway. The lower part still follows the main wind.','Fast detail can flicker at distance or alias at low frame rates. Reduce its amplitude before adding more frequencies.','Watch the little loops in the tip trail at quarter speed.','Layer fast phase-offset flutter onto grass tips. Keep the main bend and ground contacts. Verify that the lower links follow the broad sway and the high-frequency motion fades with distance.','secondary motion grass detail bending'],
      ['wind-phase','Per-blade phase','A stable timing offset gives each blade a different moment of maximum lean. The phases repeat coherently between frames.','Completely independent phases can erase the impression of wind travelling across a meadow. Combine them with a broader field when that direction matters.','Look for neighboring blades leaning at different times under a common sample arrow.','Assign each blade a persistent wind phase. Keep the speed and tuft placements. Verify that different blades peak at different times and that pausing or revisiting the same instant reproduces their poses.','asynchronous vegetation wind animation variation']
    ]
  });
  Object.assign(B,{arc,blade,bends,grass});
})();

(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,rad,rand,colors}=B;
  // Absolute orientation = inherited orientation + local angular offset.
  function gustPose(rest,mode,phase,scale){
    const pose=[];
    for(const [i,n] of rest.entries()){
      if(n.parent<0){pose.push({...n,twist:0});continue}
      const parent=pose[n.parent],origin=rest[n.parent].p;
      const root=scale*(.18+.63*Math.sin(phase)+.17*Math.sin(2.4*phase));
      const local=mode===0?0:scale*(.08+n.depth*.057)*(
        Math.sin((1+n.depth*.4)*phase+i*.65)+.39*Math.cos(phase*3.1-i*.61));
      const twist=n.depth===1?root:parent.twist+local;
      const offset=B.rot([n.p[0]-origin[0],n.p[1]-origin[1]],twist);
      const p=[parent.p[0]+offset[0],parent.p[1]+offset[1]];
      pose.push({...n,p,twist});
    }
    return pose;
  }
  B.chapter({
    group:'Wind in trees',selector:'Animation',choices:['Trunk only','Branch joints','Leaf detail'],moves:true,
    question:'How do I make the branches move without sliding off the trunk?',start:'branch-wind',
    controls:['Swing scale/3 15/°','Cycles per minute/9 39 3','Phase offset/-145 145 5/°/Scrub the pose while paused.','Fork angle/19 41 2/°'],
    defaults:[10,24,0,29],sources:'woody wind',
    heading:'Pass motion from the trunk to each fork',
    evidence:'The GPU Gems examples describe connected rigid branches, frequency bands, simpler motion in distant views and finer motion at leaves. Here every branch inherits its parent’s rotation and can add a local oscillation around their shared joint. Leaf detail adds a separate fan at each tip. Oscillations illustrate visual hierarchy and do not estimate load or real bending strength.',
    experiment:'Set slow playback and pause. Compare Trunk only with Branch joints. Adjust Phase offset and follow the pale skeleton against its rest pose. Switch to Leaf detail and verify the skeleton stays the same.',
    render(k,s,[mode,amount,rate,offset,angle],seconds){
      const rest=B.scaffold(1,5,angle,.77);
      for(const node of rest)node.p=[216+(node.p[0]-217)*.84,365+(node.p[1]-362)*.91];
      const phase=tau*(seconds+.49)*rate/60+offset*rad;
      const moving=gustPose(rest,mode,phase,amount*rad);
      const rng=rand(753);
      function leaves(lens){
        for(let i=1;i<moving.length;i++){
          const n=moving[i];
          if(n.children)continue;
          const [x,y]=n.p;
          const hue=Math.min(3,Math.max(1,Math.floor(4.5-rest[i].p[1]/77)));
          if(!lens)k.oval(x,y,11.8,11.8,colors[hue]);
          for(let j=0;j<12;j++){
            const ripple=mode===2?.41*Math.sin(6.7*phase+i*1.41+j*3.6)*amount/10:0;
            const a=(j+rng()*.6)*tau/12+n.twist+ripple;
            const w=4.7+1.6*rng(),len=14+rng()*15;
            if(lens){
              if(j%4===0)k.line([n.p,B.step(n.p,a,len)],'#ebba65',1.8);
            }else B.lance(k,x,y,a,len,w,colors,hue+(j%3===0?1:0));
          }
        }
      }
      stage(k,s,'Animated branch study',()=>{
        B.ground(k,365,364,214);
        B.timber(k,moving,{radius:1.55,highlight:true});
        leaves(false);
        B.lens(k,'Rest and current pose',()=>within(k,-113,-118,0,()=>{
          B.timber(k,rest,{wire:3,color:'#71928b'});
          B.timber(k,moving,{wire:3.3,color:'#d2f3dd'});
          if(mode===2)leaves(true);
          B.notch(k,...moving[0].p,7);
        },.52),['One root pivot','Added local rotations','Gold tracks leaf axes'][mode]);
      },'Attached joints • fixed lengths','Trunk '+(moving[1].twist/rad).toFixed(1)+'°');
    },
    rows:[
      ['tree-wind','Trunk sway','A slow rotation around the tree base moves the entire crown through a large arc. One shared motion can carry a distant silhouette.','At close range every branch keeps exactly the same angle to its parent, so the crown can feel like a stiff cutout.','Compare the spacing of the outer forks as the whole tree tips.','Add one low-frequency root sway to distant trees. Preserve the branch angles and ground contacts. Verify that the silhouette moves while the trunk foot stays anchored in every frame.','animation level of detail SLOD wind distant trees'],
      ['branch-wind','Hierarchical branch motion','A child branch rides its parent’s motion and adds a smaller turn at their junction. The fork moves without opening a gap.','Summing large rotations down a long chain can throw twigs too far. Reduce local angles or limit the animated depth.','Follow a pale fork where the current pose departs from the darker rest pose.','Inherit the trunk transform at each branch, then rotate around local attachment points. Keep every link length fixed. Check shared endpoints through the gust and verify that tips no longer move in lockstep.','hierarchical tree procedural wind sway child joint'],
      ['leaf-wind','Leaf fan animation','Fast rotations on the outer leaves add small contour changes after the branch has moved. The trunk can stay calm while the edge flickers.','At a distance these tiny changes can read as aliasing. Fade the detail before the leaf is smaller than the screen can resolve.','Watch the gold rays turn around the ends of the same pale branches.','Add phase-offset leaf rotations after the branch transforms. Preserve the existing trunk and fork motion. Verify that leaf bases stay attached in a close shot and fade secondary movement at long range.','leaf flutter canopy vibration']
    ]
  });
  B.gustPose=gustPose;
})();
