// Glassport is an original, synthetic blockout. Measurements belong to each
// model. The same 0–100% replay clock can show a walk or a longer encounter.
(() => {
  'use strict';
  window.atlas({
    title:'Level design & encounters',
    description:'Walk the piers of Glassport. Change a path, obstacle or event and follow the courier. The buttons under each study pause at useful moments.',
    scope:'These are miniature level experiments. Every plan, player trace, tuning value and timing example is synthetic. Read the notes to see exactly what each model measures. Try your own movement, camera and players before choosing production dimensions.',
    chapters:[], animated:true,
    paint:(...args)=>window.guide.port.paint(...args),
    setup:state=>window.guide.port.tools(state)
  });
  const g=window.guide,L=g.port={};
  const book='https://book.leveldesignbook.com/process/';
  const b=(name,path)=>['The Level Design Book · '+name,book+path];
  const xag='https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/';
  const sources={
    block:b('Blockout','blockout'), sizes:b('Metrics','blockout/metrics'),
    route:b('Flow and desire lines','layout/flow'), circulation:b('Circulation and lanes','layout/flow/circulation'),
    plan:b('Layout','layout'), types:b('Typology','layout/typology'), gates:b('Gates','layout/typology/gates'),
    sight:b('Composition and sightlines','blockout/massing/composition'), way:b('Wayfinding','blockout/wayfinding'),
    beats:b('Pacing and beats','preproduction/pacing'), encounter:b('Encounter design','combat/encounter'),
    cover:b('Cover','combat/cover'), balance:b('Map balance','combat/balance'),
    tests:b('Playtesting','blockout/playtesting'),
    red:['Amit Patel · Weighted paths on a graph','https://www.redblobgames.com/pathfinding/a-star/introduction.html'],
    isovist:['Hervé et al. · Isovists in simulated settlements','https://arxiv.org/abs/2204.03752'],
    landmarks:['Yesiltepe et al. · Local and distant landmarks in a navigation game (PDF)','https://researchportal.northumbria.ac.uk/ws/files/21802907/Yesiltepe_et_al_Usage_of_Landmarks_in_Virtual_Environments_for_Wayfinding.pdf'],
    puzzles:['Analog Game Studies · Computing models of escape rooms','https://analoggamestudies.org/2020/12/computing-models-of-escape-rooms/'],
    locks:['Smith, Padget & Vidler · Dungeon progression constraints (PDF)','https://pcgworkshop.com/archive/smith2018graphbased.pdf'],
    challenge:['Cornell · Challenge design','https://www.cs.cornell.edu/courses/cs3152/2024sp/labs/comm10/'],
    harris:['Harris, Hancock & Scott · Interdependent play (PDF)','https://markhancock.ca/pmwiki/uploads/Publications/p350-harris.pdf'],
    controller:['Unity · Character controller dimensions','https://docs.unity3d.com/6000.0/Documentation/Manual/class-CharacterController.html'],
    arc:['OpenStax · Projectile motion','https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion'],
    rhythm:['Smith et al. · Launchpad and rhythm groups (PDF)','https://mtreanor.com/publications/Smith-Launchpad-TCIAIG-2011.pdf'],
    platform:['Nowhere Studios · Designing platforming challenges','https://www.gamedeveloper.com/design/the-path-to-monochroma-platformer-design-elements'],
    retries:['Yacht Club Games · Iterating on checkpoints','https://www.yachtclubgames.com/blog/check-point-design/'],
    modes:['Epic Games · Spawn locations, teams and respawn waves','https://dev.epicgames.com/documentation/en-us/fortnite/mode-settings-in-fortnite-creative'],
    risk:['Tremblay et al. · Measuring risk in stealth games (PDF)','https://www.cs.mcgill.ca/~jtremb59/Papers/fdg2014_paper_33.pdf'],
    director:['Michael Booth, Valve · Pacing and intensity (PDF)','https://cdn.cloudflare.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf#page=81'],
    conflict:['Pete Ellis · Creating conflict through combat design (PDF)','https://media.gdcvault.com/gdceurope2016/presentations/Ellis_Peter_CreatingConflictCombat.pdf'],
    arena:['Kenneth Hullett · Level patterns and player behavior','https://escholarship.org/uc/item/1m25b5j5'],
    pvp:['GDC · Community level design for competitive play','https://www.gdcvault.com/play/1021868/Community-Level-Designfor-Competitive'],
    access:['Xbox Accessibility Guideline 103 · Multiple channels for cues',xag+'103'],
    goals:['Xbox Accessibility Guideline 109 · Objective clarity',xag+'109'],
    difficulty:['Xbox Accessibility Guideline 108 · Difficulty options',xag+'108'],
    traces:['Ramirez & Berland · Spatial game analytics (PDF)','https://press4.etc.cmu.edu/file/download/1965/2cbee986-62f7-4af6-814e-6ad4a5e968cb']
  };
  const last=new WeakMap();
  // Each lesson shares a family-level experiment. Its skill uses a separate
  // project check so verification does not depend on these docks or numbers.
  L.family=({build,draw,refs,rows,links=[],...chapter})=>{
    const ref=refs.split(' ').map(key=>{
      if(!sources[key])throw Error('Missing source '+key);
      return sources[key];
    });
    const lessons=g.series({...chapter,links:[...ref,...links],
      rows:rows.map(([id,title,why,limit,watch,apply,check,aliases])=>[id,title,why,limit,watch,apply,aliases])});
    lessons.forEach((s,i)=>{
      s.verify=rows[i][6];
      s.plan=build;
      s.sketch=draw;
    });
  };
  L.prepare=(s,v)=>{
    const key=v.join(' '),entry=last.get(s);
    if(entry?.key===key)return entry.model;
    const model=s.plan(v,s);
    last.set(s,{key,model});
    return model;
  };
  const tick=1/30,frames=240;
  g.timeline=()=>({step:tick,length:(frames+1)*tick,label:n=>Math.round(n*100/frames)+'% of replay'});
  g.focusTime=g.openPausedAt=(s,v)=>Math.round(frames*(L.prepare(g.preview(s,v),v).focus??.43))*tick;
  L.tools=state=>{
    if(state.before)return;
    const read=document.createElement('p'),marks=document.createElement('div');
    read.className='level-read';
    marks.className='level-jumps';
    marks.setAttribute('role','group');
    marks.setAttribute('aria-label','Pause the replay');
    state.tools.append(read,marks);
    const walk=L.walkTools?.(state);
    marks.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const cursor=document.getElementById('scrub');
      cursor.value=button.dataset.tick;
      cursor.dispatchEvent(new Event('input',{bubbles:true}));
    };
    return {
      ...walk,
      update(){
        const model=L.prepare(g.preview(state.item,state.values),state.values);
        walk?.update(model);
        read.textContent=model.summary;
        marks.replaceChildren();
        for(const [name,f] of model.marks){
          const button=document.createElement('button');
          button.type='button';
          button.dataset.tick=Math.round(f*frames);
          button.textContent=name;
          button.title='Pause at '+Math.round(f*100)+'%';
          marks.append(button);
        }
      },
      promptSettings(){
        const model=L.prepare(g.preview(state.item,state.values),state.values);
        return 'Synthetic level measurement for comparison only — '+model.summary+(walk?.detail()||'');
      }
    };
  };
  // Helpers for distances along a polyline. Each replay uses arc length unless
  // a chapter defines its own time base, for example a jumping courier.
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mix=(a,b,f)=>a+(b-a)*f;
  const clip=(x,l=0,h=1)=>Math.max(l,Math.min(x,h));
  const mainLength=points=>points.slice(1).reduce((s,p,i)=>s+length(points[i],p),0);
  function at(points,f){
    let target=clip(f)*mainLength(points);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],d=length(a,b);
      if(d>0&&(target<=d||i===points.length-1))return [mix(a[0],b[0],target/d),mix(a[1],b[1],target/d)];
      target-=d;
    }
    return points.at(-1);
  }
  Object.assign(L,{length,mix,clip,mainLength,at,percent:f=>Math.round(f*100)+'%',round:x=>Number(x.toFixed(1))});
  L.paint=(kit,s,v,t,state)=>{
    const plan=L.prepare(s,v);
    kit.head(s.title,plan.context,'#f8f4e9');
    const f=clip(t/(frames*tick));
    kit.c.save();
    kit.c.beginPath();kit.c.roundRect(16,54,688,295,10);kit.c.clip();
    try{s.sketch(L.drawKit(kit),plan,f,v,state?.manual)}finally{kit.c.restore()}
    // Two short, high-contrast outcome labels travel with the image, while the
    // same information appears below the map at normal type size on a phone.
    kit.word(plan.key,23,383,17,kit.ink,680,'left',350);
    kit.word(plan.value,697,383,18,plan.bad?kit.rust:kit.teal,720,'right',300);
    kit.foot(plan.cue,plan.units);
  };
})();
