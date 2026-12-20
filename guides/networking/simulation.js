// Paired simulations. The server and replay use identical inputs except
// for the single discrepancy explicitly named in each experiment.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const rollback=['SnapNet · Input decay and handling effects','https://snapnet.dev/blog/netcode-architectures-part-2-rollback/'];
  const ggpo=['GGPO · State save, load and replay','https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md?plain=1'];
  const sync=['Glenn Fiedler · Matching local and remote state','https://gafferongames.com/post/state_synchronization/'];
  const frame=i=>'Frame '+i;
  m.stick=([mode,missing,actual,fade],n)=>{
    let hold=0,forecast=0;
    for(let i=0;i<Math.min(n,missing);i++){
      hold++;
      forecast+=mode?Math.max(0,1-i/fade):0;
    }
    const a=actual/100,newPosition=n*a;
    return {
      held:n>missing?newPosition:hold,predicted:n>missing?newPosition:forecast,truth:newPosition,
      delta:forecast-Math.min(missing,n)*a,base:hold-Math.min(missing,n)*a
    };
  };
  g.networkLesson({
    group:'Predicting a stick release',start:'input-decay',
    question:'Can I keep a missing stick update from sending my rival too far?',
    selector:'Prediction',choices:['Assume neutral','Fade toward neutral'],
    controls:['Missing frames/2 10/ frames','Actual input/-100 100 25/%/Positive continues right, negative reverses.','Reach zero after/1 8/ frames'],
    defaults:[6,-50,3],last:11,step:.48,label:frame,inspect:([,n])=>n,model:m.stick,
    inactive:([mode])=>!mode?{3:'Neutral input starts at zero.'}:{},links:[rollback,ggpo],
    heading:'The best guess depends on what the other player did',
    evidence:'The last known input was full right. Starting on frame one the actual input changes, but does not arrive until the frame after the missing interval. Full input moves one unit per frame. The forecast either stops immediately or decreases linearly from the held value. The comparison row keeps full right. On arrival both estimates are replaced by the correct result. There is no acceleration or collision in this experiment.',
    experiment:'Pause on the last missing frame and compare errors. Change Actual input from −50% to 100%. The old input that overshot a reversal now wins. Step once to show the correction.',
    rows:[
      ['neutral-input','Neutral input prediction','Stopping on a missing update avoids inventing another frame of movement when someone released the stick.','A player who kept moving now appears to freeze and then jump forward at correction.','Set Actual input to zero and compare the two pre-correction errors.','Predict neutral analog movement while an update is missing. Keep the last confirmed state fixed and compare correction size during a release, a reversal and continued movement.'],
      ['input-decay','Analog input decay','Fading an old command gives brief gaps some motion while limiting travel during longer gaps.','A fast fade underpredicts continuous movement. Applying the same technique to a one-shot action could fabricate presses.','Increase Reach zero after and watch the forecast move toward the full-hold row.','Decay only old analog movement toward neutral. Preserve confirmed commands. Replay fixed traces for held, released and reversed controls and compare correction distance.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,r=m.stick(v,n);
      head(s.title,'Frame '+n+'  ·  reply at '+(v[1]+1));
      const x=a=>415+22*a;
      line([[415,82],[415,294]],'#98aaa7',2);
      [r.truth,r.held,r.predicted].forEach((value,i)=>{
        const y=114+i*75,color=[ink,rust,teal][i];
        word(['Actual','Full hold','Forecast'][i],24,y+6,17,color,650);
        line([[158,y],[672,y]],gray,4);
        line([[415,y],[x(value),y]],color,4);
        oval(x(value),y,11,11,color,paper,2);
      });
      word('← −10',160,326,16);word('0',415,326,16,ink,600,'center');word('+10 →',674,326,16,ink,600,'right');
      const status=n>v[1]?'Replayed  ·  errors before correction':'Waiting  ·  absolute position errors';
      word(status,27,377,17,ink,650);
      const old=Math.abs(r.base).toFixed(2),test=Math.abs(r.delta).toFixed(2);
      foot('Full hold  '+old,'Forecast  '+test);
      return status+'. Full hold '+old+' units. Forecast '+test+' units.';
    }
  });

  m.replayFx=([mode,late,outcome,lifetime],n)=>{
    const predicted=3,reply=predicted+late;
    const starts=[];
    if(mode!==2)starts.push(predicted);
    if(outcome&&mode!==1)starts.push(reply);
    const cancel=mode===1&&!outcome?reply:Infinity;
    const begun=starts.filter(t=>t<=n);
    const active=begun.filter(t=>n-t<lifetime&&n<cancel);
    return {begun,active,reply,starts,cancel,known:n>=reply};
  };
  g.networkLesson({
    group:'Effects during replay',start:'dedupe-events',
    question:'Why do hit particles play twice after a network correction?',
    selector:'Presentation',choices:['Play every pass','Predict once','Wait for proof'],
    controls:['Confirmation delay/1 8/ frames','Confirmed outcome/Miss,Hit','Effect duration/2 10/ frames'],
    defaults:[4,1,7],last:21,step:.28,label:frame,inspect:([,delay])=>3+delay,model:m.replayFx,
    inactive:([mode,,outcome])=>mode===2&&!outcome?{3:'A confirmed miss has no ripple to time.'}:{},
    links:[rollback,['Photon Quantum · Predicted and synced events','https://doc.photonengine.com/quantum/v3/manual/quantum-ecs/game-events'],ggpo],
    heading:'Rolling back state does not erase what a person already saw',
    evidence:'A speculative hit on frame three starts a ripple. Corrected input later resimulates that same frame. The second policy uses one identity for this hit across passes, skips a repeat and cancels an unconfirmed ongoing ripple. A third policy emits only confirmed effects. Real event matching must distinguish separate hits on the same frame and clean up records when replay history expires.',
    experiment:'Compare the number of starts for a confirmed hit. Then change Confirmed outcome to Miss. Increase the ripple lifetime past the reply and compare a canceled ripple with one that was never played.',
    rows:[
      ['replay-side-effect','Repeated replay side effects','Running presentation every time simulation code reports a hit keeps the trigger simple and immediate.','Replaying the same hit can start the effect twice. Resimulation alone cannot retract an earlier false flash.','At confirmation, look for a second start under the same hit.','Reproduce a repeated visual effect during rollback. Preserve simulation results and record effect starts per logical hit before changing presentation.'],
      ['dedupe-events','Predicted event deduplication','A stable event identity lets the view recognize a replayed hit. It can keep one instance on confirmation or stop it on rejection.','If identities collide, distinct events can disappear. Already displayed frames cannot be unseen.','Toggle the confirmed result while the first ripple is still alive. Check the cancellation on a miss.','Key predicted effects by stable event identity. Keep authoritative damage untouched. Confirm, deduplicate or cancel each effect and test two distinct hits in one tick.'],
      ['confirmed-event','Confirmed-only effects','Waiting for verified input prevents an incorrect hit from producing the effect at all.','A long round trip puts the response visibly behind the action. This can feel poor for immediate controls.','The first possible ripple moves with the confirmation marker.','Emit the selected one-shot effect only after its simulation frame is confirmed. Preserve responsive motion and verify zero emissions on a miss, one on a hit and the added delay.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,oval,line}=k;
      const a=m.replayFx(v,n);
      head(s.title,'Frame  '+n);
      box(31,83,268,277,ink,12);
      oval(165,219,23,23,a.known?v[2]?teal:rust:'#637d83',paper,2);
      a.active.forEach((start,i)=>{
        const r=31+90*(n-start)/v[3];
        oval(165,219,r,r,null,start===3?k.gold:'#9ae2da',5);
      });
      word(n<3?'Before prediction':a.known?v[2]?'Confirmed hit':'Confirmed miss':'Unverified hit',336,116,19,ink,650);
      word('Prediction  ·  3',336,158,17,ink,600);
      word('Verification  ·  '+a.reply,336,193,17,teal,650);
      word('Effect lifetimes',336,248,17,ink,700);
      for(let j=0;j<2;j++){
        const start=a.begun[j],x=i=>337+i*15,y=265+j*39;
        box(337,y,316,28,gray,5);
        if(start!==undefined){
          const end=Math.min(n+1,start+v[3],a.cancel);
          box(x(start),y,(end-start)*15,28,start===3?amber:teal,5);
        }
      }
      line([[337+15*n,260],[337+15*n,343]],ink,2);
      const canceled=n>=a.cancel&&3+v[3]>a.cancel;
      word(canceled?'Stopped when corrected':'One row for each start',336,376,16,canceled?rust:ink,650);
      foot('Starts  '+a.begun.length,'Visible now  '+a.active.length);
      return 'Effect starts '+a.begun.length+'. Visible '+a.active.length+'. '+(a.known?v[2]?'Hit confirmed.':'Miss confirmed.':'Awaiting confirmation.');
    }
  });

  // A tiny repeatable sequence for the demonstration. No dependency on
  // a particular engine or the browser's own random generator.
  m.randomStream=([mode,seed,when,extra],n)=>{
    const step=s=>s*16807%2147483647;
    const roll=s=>1+s%9;
    let a=seed,b=seed,visual=seed+1234,totalA=0,totalB=0;
    const draws=[],particles=[];
    for(let i=1;i<=n;i++){
      if(mode===2)a=b=seed+i;
      if(i===when)for(let j=0;j<extra;j++){
        if(mode===1)visual=step(visual);
        else b=step(b);
        particles.push(roll(mode===1?visual:b));
      }
      a=step(a);b=step(b);
      totalA+=roll(a);totalB+=roll(b);
      draws.push({a:roll(a),b:roll(b),sameState:a===b});
    }
    return {draws,totalA,totalB,visual,a,b,particles};
  };
  g.networkLesson({
    group:'Matching random choices',start:'split-streams',
    question:'Why do two machines with the same seed roll different rewards?',
    selector:'Random source',choices:['One stream','Separate visuals','Reset each frame'],
    controls:['Start seed/1 99','Local effect on/1 9//The frame that triggers the local effect.','Visual draws/1 5/ draws'],
    defaults:[42,3,2],last:11,step:.6,label:frame,inspect:9,model:m.randomStream,
    links:[['Godot · Seeds and independent generators','https://docs.godotengine.org/en/stable/tutorials/math/random_number_generation.html'],['Epic Games · Random Streams','https://dev.epicgames.com/documentation/en-us/unreal-engine/random-streams-in-unreal-engine'],['Glenn Fiedler · Frame seeds in lockstep','https://gafferongames.com/post/deterministic_lockstep/']],
    heading:'A repeatable sequence only helps when both runners take the same steps',
    evidence:'Each machine earns one to nine points per frame from a small illustrative generator. On one client, particles consume extra draws just before that frame’s reward. Compare sharing one generator, putting particles on a different one and reseeding gameplay from the starting seed plus the frame. The last policy bounds the draw offset, but a wrong reward can persist. Matching random calls alone cannot establish determinism across builds or machines.',
    experiment:'Step across the marker with two visual draws. Check both the numbers and the internal state marks. With a frame seed, later draws match again. Compare the total already earned. Then separate the streams.',
    rows:[
      ['shared-random-stream','Shared random stream','A shared seed reproduces a sequence when each participant consumes the same draws in the same order.','An extra cosmetic draw shifts every later choice. A few matching rewards can hide different internal states.','Look below the reward rows. A cross marks unequal generator states even when the rewards match.','Replay the same gameplay sequence with and without local particles. Keep the seed fixed and report the first difference in generator state and earned points.'],
      ['split-streams','Independent gameplay and effect streams','A separate generator for local effects lets visuals consume extra values without changing gameplay rolls.','A gameplay call made in a different order can still diverge. Replay must restore the state of every gameplay stream it uses.','Change Visual draws. The small gold particles change, but the paired reward rows and totals stay equal.','Isolate gameplay randomness from local effects. Save gameplay stream state with rollback snapshots. Compare replayed rewards and final state across machines with particles on and off.'],
      ['frame-seed','Frame-based random seeds','Starting a repeatable sequence each frame keeps an extra draw from shifting the entire future sequence.','A bad draw within the affected frame can still change cumulative state. A simplistic seed mapping can introduce visible correlations.','After the marked frame, check for matching generator states alongside unequal totals.','Give the specified simulation subsystem a deterministic sequence per tick. Preserve replay inputs, perturb one draw and verify later per-tick sequences and accumulated state separately.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line}=k,r=m.randomStream(v,n);
      head(s.title,'Frame  '+n);
      word('Seed  '+v[1],26,91,19,ink,700);
      r.particles.forEach((value,i)=>k.oval(152+i*30,84,5+value*.8,5+value*.8,k.gold,amber,1));
      word('Local effect  ·  '+g.netInk.count(v[3],'draw')+' on frame '+v[2],679,91,17,amber,650,'right');
      const x=i=>159+i*48;
      line([[x(v[2]-1)+2,141],[x(v[2]-1)+36,141]],k.gold,4);
      ['Machine A','Machine B','State'].forEach((text,j)=>word(text,26,184+68*j,17,ink,700));
      for(let i=0;i<11;i++){
        const d=r.draws[i];
        word(i+1,x(i)+19,133,16,ink,650,'center');
        tile(k,x(i),154,39,d?d.a:'·',d?ink:gray,d?paper:ink,46,19);
        tile(k,x(i),222,39,d?d.b:'·',!d?gray:d.a===d.b?teal:rust,d?paper:ink,46,19);
        word(!d?'·':d.sameState?'=':'×',x(i)+19,320,24,d&&!d.sameState?rust:teal,700,'center');
      }
      const mismatch=r.draws.findIndex(d=>!d.sameState);
      const note=mismatch===-1?'Generator states match so far':'First different state on frame '+(mismatch+1);
      word(note,26,378,17,ink,650);
      word(v[0]===1?'Separate visuals':v[0]?'Restart per frame':'One stream',686,378,17,teal,650,'right');
      foot('A earned  '+r.totalA,'B earned  '+r.totalB);
      return note+'. Scores '+r.totalA+' and '+r.totalB+'.';
    }
  });

  // Units are tenths. Integer grid arithmetic isolates quantization from
  // floating-point rounding in the trace and keeps the ties explicit.
  m.drift=([mode,speed,spacing,cadence],n)=>{
    const quantize=v=>spacing*Math.round(v/spacing);
    let source=0,remote=0,largest=0;
    const path=[{source,remote,ideal:0,correction:0,sent:false}];
    for(let t=1;t<=n;t++){
      source=mode?quantize(source)+quantize(speed):source+speed;
      remote+=quantize(speed);
      const sent=t%cadence===0;
      const correction=sent?quantize(source)-remote:0;
      largest=Math.max(largest,Math.abs(correction));
      remote+=correction;
      path.push({source,remote,ideal:t*speed,correction,sent});
    }
    return {path,largest,source,remote,ideal:n*speed,transmittedSpeed:quantize(speed)};
  };
  g.networkLesson({
    group:'Precision inside simulation',start:'both-sides',
    question:'Why does a player keeping constant speed still need repeated position fixes?',
    selector:'Rounding',choices:['Wire only','Both simulations'],
    controls:['Speed/2 25/ tenths per tick','Grid interval/1 15/ tenths','Send every/2 8/ ticks'],
    defaults:[13,10,5],last:24,step:.29,label:i=>'Tick '+i,inspect:20,model:m.drift,
    links:[sync,['Glenn Fiedler · Snapshot compression','https://gafferongames.com/post/snapshot_compression/']],
    heading:'Agreement and fidelity can pull in different directions',
    evidence:'The dark reference is uninterrupted motion in tenths of a unit. The receiver advances with a rounded speed. At each send it immediately replaces position with the rounded source position. The second policy also rounds position and velocity at the sender before every step. This keeps both in sync here but alters motion itself. The grid rounds ties upward. This one-dimensional example has no latency, collision or packet loss.',
    experiment:'Compare the two policies with speed 13 and grid 10. Look for red corrections, then compare the source to the dark reference. Try speed four on the same grid. Finally choose a grid interval of one.',
    rows:[
      ['wire-rounding','Rounding transmitted state','Sending a coarse velocity leaves local motion intact and reduces the number of distinct levels a limited range needs.','A receiver stepping at a slightly different speed drifts even in a perfect network. Position updates cause visible snaps.','Find the red jumps where the receiver replaces its estimate with the transmitted position.','Apply bounded precision only to the sent movement state. Preserve source motion. At fixed cadence measure encoded size and the largest receiver correction over slow and fast traces.'],
      ['both-sides','Quantization on both sides','Using the same rounded state before simulation makes both sides advance from matching values. In this example the corrections disappear.','Coarse rounding changes the source too. A slow object can stop entirely and a contact solver can react to small position jumps.','Check the distance between the teal source and dark reference after the red corrections disappear.','Test matched sender and receiver quantization before each step. Preserve tick timing. Compare drift, speed bias and collision behavior against a high-precision reference before selecting a grid.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,line,oval}=k,r=m.drift(v,n);
      const x=t=>41+25.8*t,y=z=>320-z*.32,u=z=>(z/10).toFixed(1);
      head(s.title,'Tick  '+n);
      word('Intended  '+u(v[1]),28,93,17,ink,700);
      word('Received  '+u(r.transmittedSpeed),227,93,17,rust,700);
      word('Grid  '+u(v[2]),678,93,17,teal,700,'right');
      line([[41,111],[41,320],[660,320]],gray,2);
      for(let t=v[3];t<=24;t+=v[3])line([[x(t),107],[x(t),323]],gray,2);
      line([[41,320],[x(24),y(24*v[1])]],ink,7);
      if(n){
        line(r.path.map((d,i)=>[x(i),y(d.source)]),teal,5);
        const remotePath=r.path.flatMap((d,i)=>[[x(i),y(d.remote-d.correction)],[x(i),y(d.remote)]]);
        line(remotePath,rust,2);
        r.path.forEach((d,i)=>{if(d.sent)oval(x(i),y(d.remote),4,4,paper,rust,2)});
      }
      line([[x(n),y(r.ideal)],[x(n),y(r.source)]],k.gold,3);
      oval(x(n),y(r.source),8,8,teal,paper,2);
      oval(x(n),y(r.remote),4,4,rust,paper,1);
      ['Reference  '+u(r.ideal),'Source  '+u(r.source),'Remote  '+u(r.remote)].forEach((text,j)=>word(text,30+221*j,370,17,[ink,teal,rust][j],700));
      foot('Largest snap  '+u(r.largest),'Source error  '+u(Math.abs(r.ideal-r.source)));
      return 'Largest snap '+u(r.largest)+'. Source position '+u(r.source)+', receiver '+u(r.remote)+', ideal '+u(r.ideal)+'.';
    }
  });
})();
