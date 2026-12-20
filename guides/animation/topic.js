// The Lantern Rehearsal. All shots and performances are original examples.
// Each clip stores one integer clock and one array of frame samples. Visuals,
// bookmarks, measurements and the guided comparison query the same samples.
(() => {
  'use strict';
  window.atlas({
    title:'Character animation',animated:true,chapters:[],
    description:'Rehearse with Sola on a little stage. Scrub or step through the 24 fps animation. The dots sample one point in space and the graph tracks one value over time.',
    scope:'Original animated exercises in timing, motion, balance, acting and animation controls. The 2D rig solves the limbs in the drawing plane. These choices illustrate craft and simplified mechanics. Distances are stage units unless stated. Timing and proportions are starting points for the exercise. Check actual shots against reference at their delivery frame rate.',
    paint:(...args)=>window.guide.paint(...args),setup:state=>window.guide.bookmarks(state)
  });
  const g=window.guide;
  g.reading={
    mean:["SciPy · Uniform filtering","https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.uniform_filter1d.html"],
    median:["SciPy · Median filtering","https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.median_filter.html"],
    gaussian:["Autodesk · Gaussian smoothing","https://help.autodesk.com/cloudhelp/2025/ENU/Maya-Animation/files/GUID-71E97615-D2BD-4C22-8747-9BCB370838AA.htm"],
    dope:["Autodesk · Editing time in the dope sheet","https://help.autodesk.com/cloudhelp/2025/ENU/Maya-Animation/files/GUID-4F522818-67E8-4844-81C8-B6F113CDAF76.htm"],
    peaks:["Autodesk · Peak removal","https://help.autodesk.com/cloudhelp/2022/ENU/Maya-Animation/files/GUID-09B03CCB-CD03-402D-A03F-C701657DDB12.htm"],
    soft:["Toolchefs · Soft IK solver and soft distance","https://github.com/Toolchefs/softIkSolver"],
    stretch:["Epic · Two-bone IK and stretch limits","https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-two-bone-ik-in-unreal-engine"],
    trails:["Autodesk · Editing motion trails","https://help.autodesk.com/cloudhelp/2024/ENU/Maya-Animation/files/GUID-2F2ADC71-0DC5-4F2F-96C8-0B2F061F0703.htm"],
    baking:["Autodesk · Channel sampling","https://help.autodesk.com/cloudhelp/2022/ENU/Maya-Animation/files/GUID-64A361AD-06EE-4F02-92D9-0BDE35A37313.htm"],
    reduction:["Epic · Animation compression and error controls","https://dev.epicgames.com/documentation/unreal-engine/animation-compression-codec-reference-in-unreal-engine?lang=en-US"],
    constraint:["Autodesk · Parent constraint workflow","https://help.autodesk.com/cloudhelp/2015/ENU/MayaLT/files/CSCo_Parent_constraint_workflow.htm"],
    layer:["Autodesk · Adding and overriding animation channels","https://help.autodesk.com/cloudhelp/2024/ENU/Maya-Animation/files/GUID-BBCA0BC3-7608-4E86-8E9F-B4099C316156.htm"],
    mask:["Unity · Layer masks and blending types","https://docs.unity3d.com/6000.0/Documentation/Manual/AnimationLayers.html"],
    gaze:["Andrist et al. · Head and eye coordination in virtual characters (PDF)","https://graphics.cs.wisc.edu/Papers/2012/APMG12a/APMG12a.pdf#page=2"],
    dart:["Frontiers in Virtual Reality · Saccadic undershooting in virtual characters","https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2026.1806316/full"],
    hold:["Shawn Kelly · Moving holds","https://www.animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold/"],
    take:["School of Motion · Building a reaction","https://schoolofmotion.com/blog/how-to-animate-character-takes"],
    vowel:["Princeton · Nominal vowel resonances after Peterson and Barney","https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html"],
    viseme:["Microsoft · Viseme timing and speech sounds","https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-speech-synthesis-viseme"],
    jali:["JALI · Jaw and lip controls for expressive speech (PDF)","https://dgp.toronto.edu/~elf/JALISIG16.pdf#page=5"],
    period:["OpenStax · Pendulum timing","https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums"],
    damping:["OpenStax · Damped oscillations","https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations"],
    root:["Epic · Root motion","https://dev.epicgames.com/documentation/en-us/unreal-engine/root-motion-in-unreal-engine"],
    ground:["BMJ Open Sport & Exercise Medicine · Grounded running review","https://bmjopensem.bmj.com/content/6/1/e000963"],
    warp:["Epic · Stride warping","https://dev.epicgames.com/documentation/unreal-engine/pose-warping-in-unreal-engine?lang=en-US"],
    retarget:["Epic · Retargeting poses and contacts","https://dev.epicgames.com/documentation/en-us/unreal-engine/retargeting-operation-stack-in-unreal-engine-5-8"],
    balance:["Animator Island · Center of gravity and support","https://www.animatorisland.com/principles-of-animation-physics-part-4/"],
    turn:["Jason Martinsen · Animating a turnaround","https://www.animationmentor.com/blog/animate-a-character-turnaround/"],
    weight:["Animation Mentor · Creating believable weight","https://www.animationmentor.com/blog/how-to-create-believable-weight-in-animation/"],
    posture:["Natasha Krinsky · Acting through the body","https://www.animationmentor.com/blog/tutorial-animating-emotion-through-body-language/"],
    impulse:["OpenStax · Momentum, force and impulse","https://openstax.org/books/physics/pages/8-1-linear-momentum-force-and-impulse"],
    smear:["Toon Boom · Étienne Côté on smears and multiples","https://www.toonboom.com/etienne-cote-on-animating-smear-frames-and-multiples-in-ednora"],
    speedMarks:["Traditional Animation · Drawing speed","https://www.traditionalanimation.com/2017/smear-speed-motion-blur-effects-in-animation/"],
    squash:["Animation Mentor · Squash, stretch and volume","https://www.animationmentor.com/blog/squash-and-stretch-the-12-basic-principles-of-animation/"],
    spacing:["Animation Mentor · Slow in and slow out","https://www.animationmentor.com/blog/slow-in-and-slow-out-the-12-basic-principles-of-animation/"],
    principles:['Lasseter · Traditional principles in computer animation (SIGGRAPH)','https://www.cs.utexas.edu/~fussell/courses/cs384g-fall2011/projects/animator/lasseter.pdf#page=1'],
    blocking:['Animation Mentor · Stepped and spline blocking','https://www.animationmentor.com/blog/stepped-vs-spline-blocking-in-animation/'],
    timing:['Animation Mentor · Timing a shot','https://www.animationmentor.com/blog/timing-the-12-basic-principles-of-animation/'],
    onion:['Toon Boom · Onion skinning','https://docs.toonboom.com/help/game-studio-24/game-asset-editor/paperless-animation/about-onion-skin.html'],
    exposure:['Toon Boom · Drawing exposure','https://docs.toonboom.com/help/harmony-24/essentials/timing/about-creating-exposure.html'],
    tangent:['Autodesk · Graph editor tangents','https://help.autodesk.com/cloudhelp/2026/ENU/Maya-Animation/files/GUID-43A4FE2C-4863-4EA6-B6AE-6D2B6757F6C7.htm'],
    infinity:['Autodesk · Curves beyond the keys','https://help.autodesk.com/cloudhelp/2026/ENU/Maya-Animation/files/GUID-619CAE9C-107D-4504-A769-227DDC847153.htm'],
    interpolation:['Adobe · Temporal and spatial interpolation','https://helpx.adobe.com/after-effects/using/keyframe-interpolation.html'],
    speed:['Adobe · Speed changes between keys','https://helpx.adobe.com/after-effects/using/speed.html'],
    walk:['Jason Martinsen · Human walk cycles','https://www.animationmentor.com/blog/tutorial-animating-human-walk-cycle/'],
    sneak:['Natasha Krinsky · Animating a sneak','https://www.animationmentor.com/blog/tutorial-animating-sneak-walk-cycle-with-personality/'],
    stairs:['Loris Vodeb · Animating stair climbing','https://www.animationmentor.com/blog/tutorial-animate-character-climbing-stairs/'],
    size:['Nathaniel Seymour · Scale, timing and character','https://www.animationmentor.com/blog/tutorial-animating-big-and-small-characters/'],
    skate:['Kovar, Schreiner & Gleicher · Footskate cleanup (PDF)','https://research.cs.wisc.edu/graphics/Papers/Gleicher/Mocap/cleanup.pdf#page=1'],
    duty:['Linking Gait Dynamics to Mechanical Cost of Legged Locomotion','https://pmc.ncbi.nlm.nih.gov/articles/PMC7805771/'],
    overlap:['Animation Mentor · Follow-through and overlap','https://www.animationmentor.com/blog/follow-through-and-overlapping-action-the-12-basic-principles-of-animation/'],
    delay:['Animation Mentor · Offsetting a chain','https://www.animationmentor.com/blog/tutorial-animate-overlap-and-follow-through/'],
    load:['Denis Dvoryankin · Lifting a heavy object','https://www.animationmentor.com/blog/how-to-animate-weight-and-force-lifting-heavy-object/'],
    pendulum:['Animation Mentor · Pendulum overlap','https://www.animationmentor.com/blog/tutorial-overlap-pendulum-motion-animation/'],
    anticipate:['Animation Mentor · Anticipation','https://www.animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/'],
    jump:['Animation Mentor · Animating a jump and landing','https://www.animationmentor.com/blog/tutorial-animate-a-jump-and-land/'],
    gravity:['NASA Glenn · Ballistic flight equations','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ballistic-flight-equations/'],
    blink:['Natasha Krinsky · Blinks and eye movements','https://www.animationmentor.com/blog/tutorial-animate-blinks-eye-movement/'],
    dialogue:['Animation Mentor · Animating dialogue','https://www.animationmentor.com/blog/some-tips-for-animating-dialogue/'],
    thought:['Shawn Kelly · Blink for a reason','https://www.animationmentor.com/blog/blink-for-a-reason-acting-advice-from-ilm-lead-animator-shawn-kelly/'],
    face:['Animation Mentor · Facial animation','https://www.animationmentor.com/blog/facial-animation-101/'],
    lip:['Animation Mentor · Jaw and lip passes','https://www.animationmentor.com/blog/tutorial-how-to-animate-believable-lip-sync-for-dialogue-scenes/'],
    beats:['Animation Mentor · Acting beats and rhythm','https://www.animationmentor.com/blog/10-advanced-acting-performance-tips-for-animators/'],
    pole:['Autodesk · Rotate plane solver','https://help.autodesk.com/cloudhelp/2022/ENU/Maya-CharacterAnimation/files/GUID-9942FFB5-65C2-46E2-B5A3-297667A9FB5D.htm'],
    effector:['Autodesk · IK handles','https://help.autodesk.com/cloudhelp/2023/ENU/Maya-CharacterAnimation/files/GUID-8AFE1FEB-C69C-4841-9787-3C196FDA9A1F.htm'],
    blend:['Autodesk · Blending IK and FK','https://help.autodesk.com/cloudhelp/2023/ENU/Maya-CharacterAnimation/files/GUID-8ED4C957-0C42-40EA-A9AB-AFBC7CB70ECA.htm'],
    skeleton:['Autodesk · Skeletons and joint controls','https://help.autodesk.com/cloudhelp/2023/ENU/Maya-CharacterAnimation/files/GUID-360A07B4-9C74-4996-92EC-3BF4E9045DA3.htm'],
    hint:['Unity · Two bone IK constraint','https://docs.unity3d.com/Packages/com.unity.animation.rigging@1.2/manual/constraints/TwoBoneIKConstraint.html'],
    space:['Epic · Reparenting controls','https://dev.epicgames.com/documentation/unreal-engine/reparent-control-rig-controls-in-realtime-in-unreal-engine'],
    sync:['Epic · Animation sync groups and markers','https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-sync-groups-in-unreal-engine'],
  };
  const views='Inspection/Artwork,Motion path,Onion skin,Joint lines,Silhouette//Choose a clean frame, timing dots, adjacent poses, rig or solid shape.';
  g.lesson=({clip,citations,rows,view=1,controls,defaults,...spec})=>{
    const links=citations.split(' ').map(key=>{
      if(!g.reading[key])throw Error('Missing source '+key);
      return g.reading[key];
    });
    const data=rows.map(([id,title,why,limit,watch,request,check,aliases])=>[id,title,why,limit,watch,request+' '+check,aliases]);
    const created=g.series({...spec,links,rows:data,controls:[...controls,views],defaults:[...defaults,view]});
    for(const [i,t] of created.entries()){
      t.clip=clip;t.verify=rows[i][6];
    }
  };
  // Keep the live and pinned versions cached, including when both use one key.
  const cache=[];
  g.plan=(s,v)=>{
    const sig=s.group+'|'+v.join('|');
    const hit=cache.find(r=>r.sig===sig);
    if(hit)return hit;
    const plan=s.clip(v.slice());
    plan.sig=sig;
    plan.samples=Array.from({length:plan.n},(_,i)=>plan.sample(i));
    const series=plan.samples.map(r=>r.value);
    plan.min=plan.range?.[0]??Math.min(...series,0);
    plan.max=plan.range?.[1]??Math.max(...series,0);
    if(plan.max<=plan.min){plan.max+=1;plan.min-=1}
    plan.name=plan.name||'Position';
    plan.scale=plan.scale||1;
    plan.unit=plan.unit??' u';
    plan.precision=plan.precision??1;
    plan.focus=Math.max(0,Math.min(plan.n-1,Math.round(plan.focus??plan.n/2)));
    plan.marks=(plan.marks||[]).map(([time,label])=>[Math.round(time),label]);
    cache.push(plan);if(cache.length>4)cache.shift();
    return plan;
  };
  g.timeline=(s,v)=>{
    const n=g.plan(s,v).n;
    return {length:n/24,step:1/24,label:f=>'Frame '+f+' · '+(f/24).toFixed(2)+' s'};
  };
  g.focusTime=g.openPausedAt=(s,v)=>g.plan(s,v).focus/24;
})();
