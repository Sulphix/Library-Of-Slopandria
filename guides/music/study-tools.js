// Every entry creates a new score in eighth-note grid units. Graphics,
// the event reader and the Web Audio player use those same note events.
(() => {
  'use strict';
  const g=window.guide;
  const {score,render,pitch}=g.music;
  function study({arrange,draw=render,checks,...chapter}){
    const entries=g.series({...chapter,render:draw});
    entries.forEach((s,i)=>{
      s.arrange=arrange;
      // The guide exercise may refer to a particular lane or bar. Carry an
      // independent project-level check in the exported skill when available.
      if(checks)s.verify=typeof checks==='string'?checks:checks[i];
    });
    return entries;
  }
  const theory=(name,id)=>['Music Theory for the 21st-Century Classroom · '+name,
    'https://musictheory.pugetsound.edu/mt21c/'+id+'.html'];
  const omt=(name,page)=>['Open Music Theory · '+name,'https://openmusictheory.github.io/'+page+'.html'];
  const pc=n=>((n%12)+12)%12;
  const flat=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
  const name=(n,preferFlat=false)=>preferFlat?flat[pc(n)]+(Math.floor(n/12)-1):pitch(n);
  const label=(q,e)=>e.spelling||name(e.n,q.flat);
  // A common pitch axis is more useful than independently scaled lanes for
  // comparing two voicings, leaps or distances within the same chord.
  function grid(k,s,v,t,state){
    const {head,foot,word,box,line,teal,rust,ink,gold}=k;
    const q=g.score(s,v),left=70,width=620,top=90,bottom=354,dx=width/q.length;
    const low=Math.min(...q.notes.map(e=>e.n),q.low??127),high=Math.max(...q.notes.map(e=>e.n),q.high??0);
    const dy=(bottom-top)/(high-low+1),colors=[teal,rust,'#495f91','#76512b'];
    head(s.title,q.bpm+' BPM · '+(q.step*q.length).toFixed(2)+' s loop');
    for(let n=low;n<=high;n++){
      const y=top+(high-n)*dy,black=[1,3,6,8,10].includes(pc(n));
      box(left,y,width,dy-.55,black?'#dce2de':'#fffdf7');
      const visible=dy>=15||pc(n)===0||(dy>=5&&[4,7].includes(pc(n)));
      if(visible)word(name(n,q.flat),left-10,y+dy*.5+4,14,ink,550,'right');
    }
    const marks=q.boundaries||Array.from({length:Math.ceil(q.length/q.grid)},(_,i)=>[i*q.grid,q.marks?.[i]??i+1]);
    marks.forEach(([at,title],i)=>{
      const x=left+at*dx,w=((marks[i+1]?.[0]??q.length)-at)*dx;
      word(title,x+3,75,16,ink,670,'left',Math.max(3,w-7));
      line([[x,top-5],[x,bottom]],'#9eb9ae',1.25);
    });
    for(const e of q.notes){
      const x=left+dx*e.x,w=dx*e.w,y=top+(high-e.n)*dy;
      const h=Math.min(33,dy*.92),a=y+(dy-h)/2;
      box(x,a,w,h,colors[e.lane%colors.length],Math.min(4,w/3,h/3));
      const size=Math.min(15,Math.max(10,h-1));
      if(w>28&&h>=8)word(label(q,e),x+5,y+dy/2+size*.34,size,'white',620,'left',w-9);
    }
    const beat=g.audio.beat(state);
    if(beat!=null)line([[left+beat*dx,80],[left+beat*dx,bottom+1]],gold,4);
    word(q.detail,26,385,17,ink,590,'left',668);
    foot(q.caption,q.legend||'One row = one semitone');
  }
  // Voices are supplied bottom to top. By default the lowest note belongs
  // to the bass lane. Labels at the top mark each new chord, even if the
  // harmonic rhythm changes inside the phrase.
  function blocks({bpm,caption,detail,events,shift=0,gate=.94,bass=.70,voice=.52,flat=false}){
    let length=0;
    for(const [,pitches,duration=2] of events)length+=duration;
    const q=score(bpm,length,['Upper','Bass'],caption,detail);
    q.boundaries=[];q.flat=flat;
    let at=0;
    for(const [text,pitches,duration=2] of events){
      q.boundaries.push([at,text]);
      pitches.forEach((n,j)=>q.add(j?0:1,at,n+shift,duration*gate,j?'reed':'bass',j?voice:bass));
      at+=duration;
    }
    q.legend='Red = bass · green = upper parts';
    return q;
  }
  // Scale degrees use zero for the home note. Wrapping a negative index
  // puts the leading tone a semitone below that note in major.
  function degree(d,scale=[0,2,4,5,7,9,11]){
    return Math.floor(d/scale.length)*12+scale[(d%scale.length+scale.length)%scale.length];
  }
  Object.assign(g.music,{study,theory,omt,pc,name,label,grid,blocks,degree});
})();
