// Runtime layers, animation timing edits and finite-sample inspection.
(() => {
  'use strict';
  const g=window.guide;
  const {rig,floor,clamp,smooth,mix,ease,tau,distance,drawPerson}=g.rig;
  const {sin,cos,abs,round,exp,max}=Math;
  const {walkFrame}=g;
  const layerWeight='Layer weight/20 100 5/%';
  const wrist=a=>a.hands[1][2];
  const walkArm=(t,amount,mode)=>{
    const swing=cos(t*tau);
    const base=walkFrame(t,{stride:98});
    const alt=[67,124,80];
    const channel=(a,b)=>mode===0?a+amount*b:mix(a,b,amount);
    const arms=base.actor.hands.map((a,i)=>{
      const x=-9+(i?-1:1)*26*swing,y=14+(i?-1:1)*26*swing;
      if(!i&&mode===2)return {upper:x,lower:y,wrist:y};
      return {upper:channel(x,alt[0]),lower:channel(y,alt[1]),wrist:channel(y,alt[2]),grip:'point'};
    });
    const center=base.actor.hip;
    const actor=rig({x:center[0],y:center[1],feet:base.feet,yaw:.85,twist:.75-swing*.18,
      tilt:7,neck:7*.34,arms,head:base.actor.head,ribbon:base.actor.ribbon});
    return {actor,base:base.actor};
  };
  g.lesson({
    group:'Animation layers',selector:'Gesture layer',question:'How can my character point while the walk keeps playing?',
    controls:[layerWeight,'Gesture length/20 40 4/ frames'],defaults:[85,32],view:0,citations:'layer mask',
    heading:'A layer can add a change or replace a channel',
    evidence:'Autodesk and Unity distinguish additive layers from overrides. A mask determines which channels participate. This demonstration blends angles in one plane. The additive pose is a delta from zero and the override pose is an absolute target. Both leave the walking legs alone. The graph follows the far wrist so a masked arm remains visible.',
    experiment:'Set the weight to 100%. Compare the two hand positions at frames 15 and 26. Check the unmodified far-hand curve in pale blue. Watch the feet to confirm that the lower layer persists.',
    rows:[
      ['additive-gesture','Additive gesture','Adding an angular change to the walking arms keeps their swing underneath the gesture.','The summed rotations may exceed a joint’s comfortable range or spoil a steady point.','Both hands still bob as the gesture reaches full influence.','Add the gesture as relative rotations over the walk. Preserve the leg and root channels.','Verify the underlying swing survives and inspect the combined range.'],
      ['override-gesture','Override gesture','Blending toward an absolute arm pose replaces more of the walking swing as the layer gains weight.','A full override can freeze an arm that should still react to the step. The moving shoulder can still carry the wrist.','Compare the remaining wrist motion against the pale base track.','Override the arm rotations with an absolute presenting pose. Preserve the lower body.','Check the arm angles at full weight and inspect both blend boundaries.'],
      ['arm-mask','Single-arm mask','Restricting the gesture to the near arm leaves the far arm following its original walk curve.','An abrupt mask at the shoulder can break the flow into the chest.','The far wrist trace follows its original path while the near hand points.','Mask the presenting layer to one arm. Keep the opposite arm, feet and body on the base walk.','Compare the unmasked joints against the base clip frame by frame.']
    ],
    clip([mode,weight,len]){
      return {n:len+18,focus:15,name:'Far wrist height',chartLabel:'Pale · walking arm',track:'Far wrist',
        marks:[[5,'Start'],[14,'Active'],[len,'Fade'],[len+10,'Walk']],
        sample(f){
          const q=weight/100*(ease(f,5,14)-ease(f,len,len+10));
          const {actor,base}=walkArm(f/26,q,mode),focus=actor.hands[0][2];
          return {actor,focus,value:floor-focus[1],ref:floor-base.hands[0][2][1],phase:round(q*100)+'% contribution',
            note:mode===2?'Near arm only':'Both arms active'};
        }};
    }
  });
  const phase=(u,off)=>u<off?.5*u/off:.5+.5*(u-off)/(1-off);
  g.lesson({
    group:'Synchronizing clips',selector:'Time mapping',question:'Why do two walking clips drift apart at the footfalls?',
    controls:['Leader stride/24 40 4/ frames','Leader far contact/45 65 5/%/Place the opposite step within the first stride.'],
    defaults:[32,60],view:0,citations:'sync walk',
    heading:'Matching the period does not guarantee matching footfalls',
    evidence:'Epic describes synchronizing clip lengths and synchronizing progress between shared markers. Two versions of Sola walk side by side. The left clip leads. Its far contact is adjustable. The right clip normally lasts 20 frames and places that contact 35% into the stride. The graph measures leg phase after the chosen remapping.',
    experiment:'Set the leader to 32 frames with its far contact at 60%. Compare the near legs at Far foot and at Next stride. The third mode maps both named contacts together.',
    rows:[
      ['independent-clocks','Independent clip clocks','Playing both clips at their authored rates lets their cycles drift even when they start together.','Blending these unsynchronized poses can combine a swing with a planted foot.','Watch the far foot of the right performer land early.','Play both motions independently against a common clock for diagnosis. Keep their source rates.','Compare the relative contact phase after one full lead stride.'],
      ['normalized-sync','Normalized time sync','Playing the same fraction of each clip aligns the start and end of the strides, even when their lengths differ.','An event inside the cycle still drifts when it occupies a different fraction of each clip.','The traces meet at Next stride but separate around Far foot.','Match normalized time across both cycles. Preserve the source timing within each one.','Verify aligned cycle boundaries and measure any interior contact offset.'],
      ['sync-markers','Footfall sync markers','Stretching the intervals between matching footfalls independently brings both contacts into phase.','Bad or missing markers can force the wrong match. Strong retiming also changes the perceived pace.','Both near legs reverse together even with unequal source timing.','Remap progress between matching near and far foot contacts. Preserve their order.','Verify both sets of contact frames and inspect speed inside each remapped interval.']
    ],
    clip([mode,n,pct]){
      const lead=pct/100;
      return {n:n*2,focus:round(lead*n),name:'Right leg phase',unit:'%',range:[0,100],track:'Right ankle',chartLabel:'Pale · left clip',
        marks:[[0,'Begin'],[n*lead,'Far foot'],[n,'Next stride'],[n*(1+lead),'Far foot']],
        under(k,s,f,view){
          k.oval(s.other.hip[0],floor+1,54,5,'#80322853');
          drawPerson(k,s.other,view===4?'silhouette':'color');
          for(const [a,i] of [[s.other,0],[s.actor,1]]){
            for(const l of a.legs)if(l.shoe.support)k.line([[l.shoe.x-9,333],[l.shoe.x+19,333]],i?'#963a2d':'#125766',3);
          }
        },
        sample(f){
          const u=f%n/n,p=phase(u,lead);
          const input=mode===0?f%20/20:mode===1?u:u<lead?.35*u/lead:.35+.65*(u-lead)/(1-lead);
          const b=phase(input,.35),a=walkFrame(p,{x:151}),r=walkFrame(b,{x:350});
          return {actor:r.actor,other:a.actor,focus:r.ankle,ref:p*100,value:b*100,
            note:'Left · leader   /   Right · follower',phase:'Left '+round(p*100)+'%'};
        }};
    }
  });
  function gesture(angle){
    const actor=rig({x:209,tilt:1,yaw:.86,head:{angle:8-angle*.13,eyeY:1-angle/76,eyeX:.8},
      arms:[{upper:-15,lower:5},{upper:angle-12,lower:angle+12,wrist:angle,grip:'point'}]});
    return {actor,focus:wrist(actor)};
  }
  g.lesson({
    group:'Dope sheet edits',selector:'Time edit',question:'How can I shift an accent and keep the following beats where I need them?',
    controls:['Time change/-6 10 2/ frames/Move the first accent earlier or later.','Swing range/46 84 2/°'],defaults:[8,70],
    citations:'dope timing',heading:'Move a key, push later keys or rescale the phrase',
    evidence:'A dope sheet lays keys out in time. A local move changes the gaps around one selected key. A ripple moves downstream keys by the same amount. Scaling from a pivot multiplies the intervals. Here the original accent and recovery are on frames 16 and 32. The pale reference keeps their old timing.',
    experiment:'Use a change of eight frames. Read the new accent and recovery buttons. Compare which version leaves the recovery on 32, moves it by eight, or scales it by a factor of 1.5.',
    rows:[
      ['local-key-move','Move one key','Changing only the accent borrows time from one side and gives it to the other. The later cue stays put.','A key too close to the next one can force an abrupt return.','The return to rest stays on frame 32.','Move the isolated accent while holding both neighboring cue frames fixed.','Check the new approach and return durations.'],
      ['ripple-keys','Ripple downstream keys','Moving the whole tail with the accent preserves the interval from the accent to recovery.','Downstream contacts or audio markers can fall out of sync.','Count 16 frames from Accent to Recover after the move.','Shift the selected key and all following animation by the same offset. Keep earlier keys fixed.','Verify that the internal spacing of the shifted section is unchanged.'],
      ['scale-key-times','Scale key times','Stretching time about frame zero changes both halves of the gesture in proportion.','Any keyed event away from the pivot will also move.','Compare the two halves after stretching the first to 24 frames.','Scale the whole keyed phrase around its start. Preserve the pose values.','Check that all time intervals change by the same factor.']
    ],
    clip([mode,move,a]){
      const at=16+move,end=32+mode*move;
      const raise=(t,u,v)=>a*(ease(t,0,u)-ease(t,u,v));
      return {n:61,focus:32,name:'Arm raise',unit:'°',range:[0,a],track:'Wrist',chartLabel:'Pale · original',
        marks:[[0,'Start'],[at,'Accent'],[end,'Recover']],
        sample(f){
          const q=raise(f,at,end);
          return {...gesture(16+q),value:q,ref:raise(f,16,32),note:'Return duration '+(end-at)+' frames',
            phase:f<at?'Rising':f===at?'Accent':f<end?'Returning':'At rest'};
        }};
    }
  });
  const sourceCurve=(f,at,amount)=>
    23+53*(ease(f,0,13)-ease(f,34,48))+amount*(ease(f,at-2,at)-ease(f,at,at+2));
  function linear(sample,keys,i){
    let j=0;
    while(j<keys.length-2&&keys[j+1]<i)j++;
    const a=keys[j],b=keys[j+1];
    return mix(sample[a],sample[b],(i-a)/(b-a));
  }
  function bake(mode,span,a){
    const n=49,accent=19;
    const raw=Array.from({length:n},(_,f)=>sourceCurve(f,accent,a));
    const keys=[];
    if(mode<2){
      for(let f=0;f<n-1;f+=span)keys.push(f);
      keys.push(n-1);
      if(mode===1){
        for(const i of [accent-2,accent,accent+2])if(!keys.includes(i))keys.push(i);
        keys.sort((a,b)=>a-b);
      }
    }else{
      const budget=Math.ceil((n-1)/span)+1;
      keys.push(0,n-1);
      while(keys.length<budget){
        let maxError=0,index=-1;
        for(let i=1;i<n-1;i++){
          const error=abs(raw[i]-linear(raw,keys,i));
          if(error>maxError&&!keys.includes(i)){index=i;maxError=error}
        }
        if(index<0)break;
        keys.push(index);keys.sort((a,b)=>a-b);
      }
    }
    const result=raw.map((q,i)=>linear(raw,keys,i));
    const errors=raw.map((q,i)=>abs(q-result[i])),mx=max(...errors);
    return {n,keys,focus:accent,name:'Arm angle',unit:'°',range:[0,128],track:'Wrist',chartLabel:'Pale · original',
      marks:errors.indexOf(mx)===accent?[[0,'Start'],[accent,'Accent · Worst gap']]:
        [[0,'Start'],[accent,'Accent'],[errors.indexOf(mx),'Worst gap']].sort((a,b)=>a[0]-b[0]),
      sample(f){return {...gesture(result[f]),ref:raw[f],value:result[f],
        phase:errors[f].toFixed(1)+'° error',note:keys.length+' keys  /  max gap '+mx.toFixed(1)+'°'};}};
  }
  g.bake=bake;
  g.lesson({
    group:'Baking and reduction',selector:'Key placement',question:'Why did my short hand flick disappear in the exported animation?',
    controls:['Sample every/3 12/ frames/For adaptive placement this sets the same key budget as the regular samples.','Flick amplitude/18 48 2/°'],
    defaults:[8,36],view:0,citations:'baking reduction',
    heading:'Check the missing frames as well as the saved keys',
    evidence:'Baking evaluates a motion and writes keys. A wide sample interval can miss a short accent. Compression tools also consider tolerances, sometimes including end-effectors. This exercise compares regular intervals, extra protected events and a small greedy reducer. It adds a key at the largest angular error until it reaches the regular key budget. No engine codec is reproduced.',
    experiment:'Choose an interval of eight. Look at frame 19 and at Worst gap. Compare the number of keys and the greatest error. Watch the hand for a visible consequence of the angle difference.',
    rows:[
      ['uniform-bake','Uniform baking','Writing keys at regular intervals makes sampling predictable. A fast flick between those instants can disappear.','Reconstructing with straight segments changes curved motion even when the peak survives.','Look at the missing peak in green at frame 19.','Bake the gesture at a fixed sample interval. Preserve its duration and retain the original for reference.','Compare all source frames, especially narrow peaks between samples.'],
      ['protected-keys','Protected event keys','Adding keys at the start, peak and end of the flick preserves it despite the coarse background samples.','More protected events increase the data size. Unprotected parts can still change.','Look for three additional keys around the accent.','Keep the event keys during the bake and use coarser spacing elsewhere. Preserve shot length.','Verify exact event timing and compare errors on the remaining frames.'],
      ['adaptive-key-reduction','Error-driven key placement','Spending the next key where the current reconstruction is furthest away concentrates keys around difficult motion.','A small angle error can still move a fingertip visibly. This simple choice is not guaranteed optimal.','Compare missed angles at equal key counts with uniform baking.','Reduce the curve by repeatedly restoring the largest-error sample within the available key budget.','Check maximum channel error and inspect the end-effector path after reduction.']
    ],
    clip:v=>bake(...v)
  });
  g.lesson({
    group:'Cleaning captured motion',selector:'Filter',question:'How do I remove a tracking spike without blurring the actual movement?',
    controls:['Window radius/1 5/ frames/Use the same number of frames before and after each sample.','Spike size/12 48 3/°'],
    defaults:[2,36],citations:'mean gaussian median peaks',
    heading:'A stray sample and an intentional accent can look alike',
    evidence:'A uniform mean weights every sample equally. A Gaussian window favors the center. A median chooses the middle ordered value. Each filter here is symmetric, repeats the nearest value outside the clip and operates on a synthetic angle trace. It sees future samples, so a live filter will need another timing policy.',
    experiment:'The solitary peak at 16 is an inserted error. The wider pulse at 32 is intentional. Compare the green filtered curve to the pale input, then increase the radius. Check what happens to both peaks.',
    rows:[
      ['boxcar-motion','Uniform smoothing','Averaging several frames distributes a one-frame spike across its neighbors. This lowers the peak but widens its influence.','The same averaging rounds an intended snap and can move a hand before its cue.','Compare the flat shoulder around 16 with the raw spike.','Smooth the noisy angle with a centered mean while keeping the raw track.','Compare the neighboring frames around the fault and verify the intended accent remains.'],
      ['gaussian-motion','Gaussian smoothing','Giving nearby samples more weight keeps a narrow change more local than a flat average of the same radius.','A bad center sample still receives substantial weight. A large spike may remain visible.','Inspect the smaller rounded peak at the inserted spike.','Apply a centered Gaussian smoothing pass to the noisy channel. Keep the key events for comparison.','Check the residual spike and the shape of the deliberate pulse.'],
      ['median-motion','Median cleanup','Selecting the middle value rejects an isolated extreme surrounded by similar samples.','A brief intentional hit can vanish for the same reason. Check contact against the source.','Look at the small peak at 16, then inspect the intended one at 32.','Use an odd-width median window to reject isolated tracking errors. Preserve the original and the cue sheet.','Verify the isolated outlier disappears and short intentional accents survive.']
    ],
    clip([mode,r,spike]){
      const n=49,raw=Array.from({length:n},(_,f)=>22+46*(ease(f,2,12)-ease(f,37,48))
        +(f===16?spike:0)+33*(ease(f,28,32)-ease(f,32,36))+1.1*sin(f*2));
      const values=raw.map((value,i)=>{
        const local=Array.from({length:r*2+1},(_,k)=>raw[clamp(i+k-r,0,n-1)]);
        if(mode===2)return local.sort((a,b)=>a-b)[r];
        const w=local.map((_,k)=>mode===1?exp(-.5*((k-r)/max(.6,r/2))**2):1);
        return local.reduce((s,n,j)=>s+n*w[j],0)/w.reduce((s,n)=>s+n,0);
      });
      return {n,focus:16,name:'Filtered angle',unit:'°',range:[0,119],track:'Wrist',chartLabel:'Pale · noisy input',
        marks:[[16,'Fault'],[28,'Prepare'],[32,'Real flick'],[42,'Return']],
        sample(f){return {...gesture(values[f]),ref:raw[f],value:values[f],
          note:'Window '+(2*r+1)+' frames',phase:'Input '+raw[f].toFixed(1)+'°'};}};
    }
  });
  g.lesson({
    group:'Measuring spacing',selector:'Inspection plot',question:'Where exactly does a smooth-looking gesture hitch?',
    controls:['Timing hitch/1 5/ frames/Repeat the pose, then jump back to the original schedule.','Sweep length/18 38 2/ frames'],
    defaults:[3,30],citations:'trails speed spacing',heading:'Compare position, frame distance and changes of speed',
    evidence:'A motion trail shows the route through space. The same path can hide timing faults. This example freezes the gesture for several samples and then catches up to the original timing. The charts use wrist height, distance from the preceding sample, or the change in that scalar distance. The last measure omits direction changes.',
    experiment:'Jump to Resume and step backward. The same wrist pose repeats before a large gap. Switch the inspection plot while keeping the sight line and timing fixed.',
    rows:[
      ['position-plot','Position trace','A flat section in a height curve can reveal a repeated frame or a horizontal movement. The wrist dots tell those cases apart.','One axis hides sideways travel. Check the trajectory as well.','Find the plateau and compare it with the path.','Plot one joint coordinate against output frame while preserving the original clip.','Confirm whether a plateau means a stop or movement on another axis.'],
      ['frame-distance','Frame distance','The distance between successive wrist samples measures travel per frame, even when the path curves.','Distance alone cannot show whether the hand reversed direction.','Watch the graph fall to zero, then spike at the catch-up frame.','Plot successive wrist distances on a fixed frame clock. Preserve the chosen joint and coordinate space.','Find the largest gap and inspect the preceding frames for repeated samples.'],
      ['speed-difference','Change in frame speed','Subtracting the previous frame distance highlights sudden starts, stops and catch-up jumps.','This scalar difference is not vector acceleration. It can miss a direction change at constant speed.','Look at the positive and negative spikes on either side of Resume.','Compare adjacent changes in frame travel while retaining the path plot.','Inspect abrupt changes in speed and separately check reversals and intended impact frames.']
    ],
    clip([mode,count,n]){
      const stop=n/2,after=stop+count+1;
      const frames=Array.from({length:n+8},(_,f)=>gesture(13+115*smooth((f>stop&&f<after?stop:f)/n)));
      const d=frames.map((s,i)=>i?distance(s.focus,frames[i-1].focus):0);
      const values=frames.map((s,f)=>[floor-s.focus[1],d[f],d[f]-(d[f-1]||0)][mode]);
      return {n:frames.length,focus:after,name:['Wrist height','Travel per frame','Speed change'][mode],track:'Wrist',
        marks:[[stop,'Stop'],[after-1,'Last repeat'],[after,'Resume'],[n,'Arrive']],
        sample(f){return {...frames[f],value:values[f],phase:f>stop&&f<after?'Frozen':f===after?'Catch up':'Normal',
          note:'Gap '+d[f].toFixed(1)+' u since previous frame'};}};
    }
  });
})();
