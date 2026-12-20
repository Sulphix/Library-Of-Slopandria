(() => {
  'use strict';
  const g=window.guide,C=g.camera;
  const {min,max,abs,sin,cos,tan,atan}=Math;
  const {round,bearing,hz,deg}=C;
  const night='#112934',panel='#1c3b44',cream='#fff4d9',sand='#ffc15e',mint='#84e7bf',muted='#a3bfbe',coral='#f68c6b';
  function map(k,run,f){
    const {c,box,word,line,oval}=k;
    const spatial=run.spatial;
    const x=503,y=48,w=205,h=270;
    box(x,y,w,h,panel,9);
    word(spatial?'YARD  /  TOP':'ROUTE  /  SIDE',x+13,y+25,14,muted,690);
    c.save();c.beginPath();c.rect(x+3,y+34,w-6,156);c.clip();
    const [a,b]=run.limits.x;
    const [d,e]=run.limits[spatial?'z':'y'];
    const extra=spatial?1.8:9.1;
    const scale=min((w-23)/(b-a+extra*2),131/(e-d+(spatial?3.5:9.5)));
    const X=n=>x+w/2+(n-(a+b)*.5)*scale;
    const Y=n=>y+110+(n-(d+e)*.5)*scale*(spatial?1:-1);
    const pos=q=>[X(q.x),Y(spatial?q.z:q.y)];
    const mark=(q,color,r=4)=>oval(...pos(q),r,r,color,night,1.3);
    const trace=(id,color,width)=>{
      const points=run.frames.filter((q,j)=>j%3===0&&q[id]).map(q=>pos(q[id]));
      if(points.length)line(points,color,width);
    };
    for(let i=-16;i<=18;i++){
      line([[X(i*3),y+34],[X(i*3),y+190]],'#39535b',.65);
      line([[x,Y(i*3)],[x+w,Y(i*3)]],'#39535b',.65);
    }
    if(!spatial){
      for(const [a,b,h] of f.platforms||[[-80,f.end??80,0]])line([[X(a),Y(h)],[X(b),Y(h)]],'#769d7a',2.4);
      if(f.track)line(f.track.map(pos),muted,1.7);
      if(f.gate)for(const a of f.gate)line([[X(a),Y(-.1)],[X(a),Y(3)]],coral,3);
      if(f.door!=null)line([[X(f.door),y+34],[X(f.door),y+190]],coral,1.6);
      if(f.end!=null)line([[X(f.end),y+34],[X(f.end),y+190]],coral,1.6);
      const screen=(px,width)=>{
        const sh=scale*f.span*9/16;
        box(X(px-width/2),Y(f.eye.y)-sh/2,width*scale,sh,'#93e7ca1c',0,mint,1.8);
      };
      if(f.split){screen(f.p.x,8);screen(f.b.x,8)}
      else screen(f.eye.x,f.span);
      trace('p','#dcbc7c',1.3);trace('eye','#6bb8a4',1.2);
      if(f.goal)mark(f.goal,cream,3.8);
    }else{
      if(f.volume){
        const [u,v]=f.volume;
        box(X(u),y+34,(v-u)*scale,156,'#8fe09924');
      }
      trace('eye','#659d99',1.25);trace('p','#bf9d6d',1.3);
      if(f.candidates)for(const q of f.candidates)mark(q,muted,3.2);
      if(f.requested){
        c.setLineDash([4,3]);line([pos(f.aim),pos(f.requested)],cream,1.7);
        c.setLineDash([]);mark(f.requested,cream,4.2);
      }
      const yaw=bearing(f.eye,f.aim),field=atan(tan(f.fov*deg*.5)*f.ratio);
      const len=max(4,C.distance(f.eye,f.aim))*scale*1.3;
      const at=d=>[X(f.eye.x)+sin(yaw+d)*len,Y(f.eye.z)-cos(yaw+d)*len];
      line([at(-field),pos(f.eye),at(field)],'#81dbc0',1.35,'#84e7bf27');
      line([pos(f.eye),pos(f.aim)],f.blocked?coral:cream,1.3);
      for(const q of f.walls||[])box(X(q.lo.x),Y(q.lo.z),q.w*scale,q.d*scale,coral,0,night,1);
      const u=pos(f.pivot||f.p);line([u,[u[0]+sin(f.heading)*10,u[1]-cos(f.heading)*10]],sand,2);
      if(f.probe)oval(...pos(f.eye),f.probe*scale,f.probe*scale,null,mint,1.3);
      if(f.b2)mark(f.b2,'#d58bdd',5);
    }
    if(f.b)mark(f.b,'#7cddeb',5);
    if(!f.split)mark(f.eye,mint,5.2);
    mark(f.p,sand,4.7);
    c.restore();
    for(let j=0;j<2;j++){
      const cy=y+209+j*32;
      line([[x+14,cy],[x+29,cy]],j?mint:sand,3.4);
      word(run.labels[j],x+37,cy+5,15,cream,550,'left',92);
      word(String(round(f.trace[j],2)),x+w-12,cy+5,15,j?mint:sand,690,'right',54);
    }
  }

  function graph(k,run,f){
    const {c,box,line,oval,word}=k;
    const x=12,y=328,w=696,h=75;
    box(x,y,w,h,panel,8);
    const X=t=>x+11+(w-22)*t/6;
    const Y=n=>y+h-11-(h-22)*(n-run.min)/(run.max-run.min);
    const pulse=run.frames.filter(sample=>sample.signal);
    if(pulse.length)box(X(pulse[0].t),y+5,X(pulse.at(-1).t)-X(pulse[0].t),h-10,'#dc95644f');
    for(let i=0;i<=6;i++)line([[X(i),y+6],[X(i),y+h-6]],'#416165',i%3===0?1.4:.75);
    if(run.min<=0&&run.max>0)line([[X(0),Y(0)],[X(6),Y(0)]],'#567173',1);
    for(let j=0;j<2;j++){
      c.save();
      if(j===1)c.setLineDash([5,3]);
      line(run.frames.map(q=>[X(q.t),Y(q.trace[j])]),j?mint:sand,j?2.45:1.9);
      c.restore();
    }
    line([[X(f.t),y+5],[X(f.t),y+h-5]],cream,1.5);
    for(let j=0;j<2;j++)oval(X(f.t),Y(f.trace[j]),4,4,j?mint:sand,night,1.6);
  }

  let solo=false;
  C.paint=(k,item,values,time,state)=>{
    const {c,word,box,line}=k;
    const run=C.compute(item,values),index=C.clamp(Math.round(time*hz),0,C.last),f=run.frames[index];
    box(0,0,720,460,night);
    word(item.title,16,30,19,cream,730,'left',495);
    word((index/hz).toFixed(2)+' s   /   '+String(index).padStart(3,'0')+' F',704,29,16,muted,640,'right',184);
    const w=solo?720:480,h=w*9/16;
    c.save();c.translate(solo?0:12,48);
    if(run.spatial)C.drawYard(k,f,w,h,!solo);
    else if(f.split){
      C.drawSide(k,f,w/2,h,0,!solo);
      c.save();c.translate(w/2,0);C.drawSide(k,f,w/2,h,1,!solo);c.restore();
      line([[w*.5,0],[w*.5,h]],night,3);
    }else C.drawSide(k,f,w,h,0,!solo);
    c.restore();
    if(!solo){
      map(k,run,f);graph(k,run,f);
      word(f.cue,17,438,17,cream,625,'left',376);
      word(f.metric,703,438,17,mint,625,'right',302);
    }
    state.detail?.(f,run);
  };
  C.tools=state=>{
    if(state.before)return {};
    const div=document.createElement('div'),detail=document.createElement('span'),toggle=document.createElement('button');
    detail.className='yard-readout';detail.id='yard-readout';
    state.canvas.setAttribute('aria-describedby',detail.id);
    div.className='yard-jumps';
    div.setAttribute('role','group');div.setAttribute('aria-label','Pause on an event');
    toggle.type='button';
    const display=()=>{
      toggle.textContent=solo?'Show diagnostics':'Scene only';
      state.redraw();
    };
    toggle.onclick=()=>{solo=!solo;display()};
    display();
    state.tools.append(detail,div,toggle);
    state.detail=(f,run)=>{
      const text=f.cue+' · '+f.metric+' · '+run.labels[0]+' '+round(f.trace[0],2)+' · '+run.labels[1]+' '+round(f.trace[1],2);
      if(detail.textContent!==text)detail.textContent=text;
    };
    function update(){
      const run=C.compute(state.item,state.values);
      div.replaceChildren();
      for(const [name,time] of run.marks){
        const jump=document.createElement('button');
        const frame=C.clamp(Math.round(time*hz),0,C.last);
        jump.type='button';jump.textContent=name;
        jump.title='Pause at frame '+frame;
        jump.onclick=()=>{
          const cursor=document.getElementById('scrub');
          cursor.value=frame;
          cursor.dispatchEvent(new Event('input',{bubbles:true}));
        };
        div.append(jump);
      }
    }
    return {update,saveView:()=>({solo}),restoreView:(v,here)=>{if(here){solo=!!v?.solo;display()}}};
  };
})();
