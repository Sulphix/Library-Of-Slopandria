// The same fixed-tick traces drive the preview, comparison, readout and tests.
// No input devices, remote assets or browser globals are needed for simulation.
(() => {
  'use strict';
  window.atlas({
    title:'Player movement & controls',
    description:'Follow an input from the stick or button to the path of a little courier. Compare two movement rules on one clock.',
    scope:'These are original, deterministic controller studies. Distances are illustrative game metres. Use the values as design examples. No hardware or shipped game was measured here. Each study isolates a few rules and describes what it leaves out.',
    animated:true,chapters:[],
    paint:(...args)=>window.guide.paintMovement(...args),
    setup:state=>window.guide.movementTools(state)
  });
  const g=window.guide;
  const references={
    mover:["Epic · Temporary layered moves","https://dev.epicgames.com/documentation/en-us/unreal-engine/mover-features-and-concepts-in-unreal-engine"],
    tween:["Godot · Transitions and easing","https://docs.godotengine.org/en/stable/classes/class_tween.html"],
    warp:["Epic · Motion warping and targets","https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine"],
    controller:["Godot · Character floor and wall checks","https://docs.godotengine.org/en/stable/tutorials/physics/using_character_body_2d.html"],
    disambiguation:["Unity · Simultaneous controls on one action","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/api/UnityEngine.InputSystem.InputActionType.html"],
    unity:["Unity · Stick and axis processors","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/Processors.html"],
    press:["Unity · Press, hold, tap and multi-tap","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/Interactions.html"],
    hysteresis:["Unity · Button release threshold","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/api/UnityEngine.InputSystem.InputSettings.html"],
    xinput:["Microsoft · XInput stick range and dead zones","https://learn.microsoft.com/en-us/windows/win32/xinput/getting-started-with-xinput"],
    pad:["Godot · Controller input and dead zones","https://docs.godotengine.org/en/stable/tutorials/inputs/controllers_gamepads_joysticks.html"],
    actions:["Godot · Action strength and get_vector","https://docs.godotengine.org/en/stable/classes/class_input.html"],
    hyper:["Hypersect · Calibrating analog sticks","https://blog.hypersect.com/interpreting-analog-sticks/"],
    sutphin:["Josh Sutphin · Comparing dead zones","https://joshsutphin.com/blog/doing-thumbstick-dead-zones-right.html"],
    thumb:["Minimuino · Scaled, hybrid and directional responses","https://minimuino.github.io/thumbstick-deadzones/"],
    rigid:["Catlike Coding · Physics-based movement","https://catlikecoding.com/unity/tutorials/movement/physics/"],
    surface:["Catlike Coding · Surface contact, snap and stairs","https://catlikecoding.com/unity/tutorials/movement/surface-contact/"],
    ride:["Catlike Coding · Moving ground and connection velocity","https://catlikecoding.com/unity/tutorials/movement/moving-the-ground/"],
    climb:["Catlike Coding · Climbing controls","https://catlikecoding.com/unity/tutorials/movement/climbing/"],
    swim:["Catlike Coding · Submergence and water drag","https://catlikecoding.com/unity/tutorials/movement/swimming/"],
    gravity:["Catlike Coding · Custom gravity","https://catlikecoding.com/unity/tutorials/movement/custom-gravity/"],
    fields:["Catlike Coding · Gravity sources","https://catlikecoding.com/unity/tutorials/movement/complex-gravity/"],
    deltas:["Catlike Coding · Velocity changes on two axes","https://catlikecoding.com/unity/tutorials/movement/rolling/"],
    slide:["Catlike Coding · Normalizing, limiting and accelerating","https://catlikecoding.com/unity/tutorials/movement/sliding-a-sphere/"],
    quake:["id Software · Movement code, PM_Friction and PM_Accelerate","https://raw.githubusercontent.com/id-Software/Quake-III-Arena/master/code/game/bg_pmove.c"],
    key:["Unity · Legacy digital axis parameters","https://docs.unity3d.com/2022.3/Documentation/Manual/class-InputManager.html"],
    towards:["Unity · MoveTowards","https://docs.unity3d.com/ScriptReference/Mathf.MoveTowards.html"],
    component:["Epic · Character movement properties","https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/CharacterMovementComponent"],
    body:["Godot · CharacterBody2D motion and support","https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html"],
    physx:["NVIDIA · PhysX character controllers","https://nvidia-omniverse.github.io/PhysX/physx/5.4.1/docs/CharacterControllers.html"],
    rapier:["Rapier · Kinematic character controllers","https://rapier.rs/docs/user_guides/javascript/character_controller/"],
    pittman:["Kyle Pittman · Building a Better Jump (PDF)","https://media.gdcvault.com/gdc2016/Presentations/Pittman_Kyle_BuildingBetterJump.pdf"],
    toolkit:["Game Maker’s Toolkit · Platformer controller code","https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code"],
    forgive:["Maddy Makes Games · Forgiveness in platform movement","https://www.mattmakesgames.com/articles/celeste_and_forgiveness/index.html"],
    physics:["Maddy Makes Games · Carrying, pushing and subpixels","https://www.mattmakesgames.com/articles/celeste_and_towerfall_physics/index.html"],
    character:["Epic · Jump counts and hold duration","https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/Character"],
    sticky:["Matthew Rader-Scheitz · Wall stick and jumping","https://www.radermatthew.com/game-dev-blog/2d-platformer-controller-update"],
    stop:["Epic · Stopping jump input","https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/ACharacter/StopJumping"],
    xag:["Microsoft · Input accessibility guideline 107","https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107"],
    bind:["Unity · Action bindings and composites","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/ActionBindings.html"],
    enhanced:["Epic · Enhanced Input","https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine"],
    spring:["Glenn Fiedler · Spring forces and damping","https://gafferongames.com/post/spring_physics/"],
    damped:["Godot · Damped spring controls","https://docs.godotengine.org/en/stable/classes/class_dampedspringjoint2d.html"],
    distance:["Unity · Fixed and maximum joint distance","https://docs.unity3d.com/Manual/class-DistanceJoint2D.html"],
    launch:["Epic · Launch velocity overrides","https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Character/LaunchCharacter"],
    templates:["Epic · Platforming and dash examples","https://dev.epicgames.com/documentation/en-us/unreal-engine/variants-in-game-templates"],
    area:["Godot · Area gravity and damping","https://docs.godotengine.org/en/stable/classes/class_area2d.html"],
    events:["Unity · Timestamps and event processing","https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/Events.html"],
    steam:["Valve · Stick gates, outer ring and D-pad mappings","https://partner.steamgames.com/doc/features/steam_controller/input_source_modes"],
    rotate:["Unity · RotateTowards","https://docs.unity3d.com/ScriptReference/Vector3.RotateTowards.html"],
    oneway:["Godot · One-way collision shapes","https://docs.godotengine.org/en/stable/classes/class_collisionshape2d.html"],
    stairs:["Rapier · Autostep conditions","https://rapier.rs/docs/user_guides/javascript/character_controller_stairs/"],
    vault:["Epic · Game Animation Sample traversal","https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine"],
    effector:["Unity · Platform Effector 2D","https://docs.unity3d.com/Manual/class-PlatformEffector2D.html"],
    digra:["Fasterholdt, Pichlmair & Holmgård · Measuring platform jumps","https://dl.digra.org/index.php/dl/article/view/771"],
    jstudy:["Fasterholdt et al. · Jump measurements (PDF)","https://dl.digra.org/index.php/dl/article/download/771/771/768"],
    access:["SpecialEffect · Accessible controls (PDF)","https://specialeffectdevkit.info/downloads/en/SpecialEffectDevKit.pdf"],
    fixed:["Glenn Fiedler · Fixed simulation intervals","https://gafferongames.com/post/fix_your_timestep/"],
    damp:["Rory Driscoll · Frame-rate independent damping","https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/"]
  };
  const rate=120,dt=1/rate,deg=Math.PI/180;
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
  const approach=(x,target,step)=>x+clamp(target-x,-step,step);
  const from=(x,target,seconds,step=dt)=>target+(x-target)*2**(-step/seconds);
  const round=(n,places=2)=>Number(n.toFixed(places));
  const at=t=>Math.max(0,Math.round(t*rate));
  const pct=n=>Math.round(100*n)+'%';
  const frame=(run,t)=>run.points[clamp(at(t),0,run.points.length-1)];
  // A trace includes both endpoints. Markers always refer to real samples.
  function trace(meta,sample){
    const run={kind:'side',ticks:at(meta.duration),marks:[],unit:'m/s',...meta,points:[]};
    const mark=(name,t)=>{
      const tick=clamp(at(t),0,run.ticks);
      if(!run.marks.some(([key])=>name===key))run.marks.push([name,tick]);
    };
    for(let i=0;i<=run.ticks;i++){
      const point=sample(i*dt,i?dt:0,i,mark,run);
      run.points.push(point);
    }
    run.marks.sort((a,b)=>a[1]-b[1]);
    return run;
  }
  // One small cache per visible study keeps scrubbing O(1). A pinned comparison
  // can retain its original settings even when editing that same study.
  const cache=new WeakMap();
  function course(item,v){
    const key=v.join(',');
    let bin=cache.get(item);
    if(!bin){bin=new Map();cache.set(item,bin)}
    if(!bin.has(key)){
      if(bin.size>=3)bin.delete(bin.keys().next().value);
      const run=item.simulate(...v);
      run.focus=clamp(at(run.focus??run.duration*.52),0,run.ticks)*dt;
      bin.set(key,run);
    }
    return bin.get(key);
  }
  function lab(spec,simulate){
    const {group,question,selector,heading,refs,evidence,experiment,fields,rows,choices,start}=spec;
    const items=g.series({
      group,question,selector,heading,evidence,experiment,choices,start,
      links:refs.split(' ').map(key=>{if(!references[key])throw Error('Missing reference '+key);return references[key]}),
      defaults:fields.map(f=>f[3]),
      controls:fields.map(([name,lo,hi,,step])=>name+'/'+lo+' '+hi+' '+(step??1)),
      rows:rows.map(([id,title,why,limit,watch,request,,aliases])=>[id,title,why,limit,watch,request,aliases])
    });
    for(const [i,item] of items.entries()){
      // Unit strings may contain a slash. Assign them after parsing the ranges.
      fields.forEach((f,j)=>{item.fields[j+1][5]=f[5]||'';item.fields[j+1][6]=f[6]||''});
      item.simulate=simulate;
      item.verify=rows[i][6];
      item.measure=spec.measure;
      item.disabled=spec.inactive;
    }
  }
  g.inactive=(item,v)=>item.disabled?.(v)??{};
  g.timeline=(item,v)=>{
    const run=course(item,v);
    return {step:dt,length:(run.ticks+1)*dt,label:n=>(n*dt).toFixed(2)+' s · '+n};
  };
  g.focusTime=g.openPausedAt=(item,v)=>course(item,v).focus;
  // Positive Y points up. Samples refer to the courier's feet except in plan
  // view, where the marker is the tracked center. Each run carries the same
  // scene geometry used by its collision tests and its drawing.
  function path(meta,sample){
    const run=trace({label:'Speed',...meta},sample);
    const all=run.points,last=all.at(-1),first=all[0];
    run.summary??='Travel '+round(last.x-first.x)+' m';
    run.range??=[Math.min(0,...all.flatMap(p=>[p.out,p.raw??0])),Math.max(1,...all.flatMap(p=>[p.out,p.raw??0]))];
    return run;
  }
  const pad={x:193,y:184,radius:91};
  g.movement={lab,trace,path,course,frame,at,dt,rate,deg,clamp,round,from,approach,pct,pad};
})();
