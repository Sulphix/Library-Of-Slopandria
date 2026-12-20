// A 2D rehearsal stage, in 720 × 460 design coordinates. Amber diamonds
// mark selectable beats. Each dot on a motion path is one frame apart.
(() => {
  'use strict';
  const g=window.guide;
  const {floor,clamp,rad,drawPerson}=g.rig;
  const {max,abs,round,PI}=Math;
  const colors={teal:'#127569',amber:'#eea331',red:'#b33827',ivory:'#fff8df',ink:'#142d39'};
  function stage(k,shift){
    const {box,oval,line,path,gradient,c}=k;
    box(0,17,495,316,gradient(0,25,0,323,'#748ca5','#f6c699','#fee1a0'));
    // A tall arched window looks toward the old theater roofs.
    oval(368,120,31,31,'#ffecb3');
    for(let i=0;i<18;i++){
      const x=12+(i*1801)%430,y=62+(i*691)%126;
      oval(x,y,i%3===0?1.27:.66,i%3===0?1.27:.66,'#fff6d8');
    }
    path('M0 245 Q41 168 144 224 Q228 259 318 194 Q408 156 511 193 L520 318 L0 320Z','#c39c96');
    path('M0 216 Q101 252 185 233 Q293 196 408 222 Q472 238 501 203 L503 307 L0 307Z','#9a8d91');
    for(let i=0;i<15;i++){
      const x=i*34-2,y=210+(i*127)%53;
      box(x,y,38,86,i%3?'#92838a':'#827888');
      k.line([[x-3,y],[x+17,y-14],[x+41,y]],'#867180',2,'#867180');
      for(let j=0;j<3;j++)box(x+6+j*10,y+9,4,8,(i+j)%3?'#efc68d':'#776b7a');
    }
    for(const x of [49,125,373,449])box(x,35,6,260,'#766777');
    box(35,181,430,5,'#766777');
    box(5,290,480,22,'#615565');
    box(5,287,480,5,'#cf9866');
    box(0,302,499,52,gradient(0,300,0,354,'#bf7853','#ecac6e'));
    for(let i=-5;i<13;i++){
      const x=235+i*78-(shift%78);
      line([[x,302],[x+(x-235)*.38,353]],'#be7555',1);
      box(x,329,15,1.3,'#905549');
    }
    for(const h of [312,324,341])line([[5,h],[492,h]],'#b76d4b',.9);
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(506,0);c.scale(-1,1)}
      path('M0 36 L99 36 Q88 122 39 227 L46 308 Q31 316 0 307Z','#754152');
      path('M0 36 L76 36 Q77 117 29 224 L35 310 L0 310Z','#9d4c50');
      path('M36 40 Q46 119 24 226 Q67 102 55 37Z','#b85e54');
      line([[12,224],[41,223]],'#edb856',5);
      box(38,223,4,28,'#edb856',2);oval(40,251,4,6,'#edb856');
      c.restore();
    }
  }
  function ball(k,b,solid){
    const {x,y,r=12,ratio=1,angle=0}=b;
    const {c,oval,path,line}=k;
    c.save();c.translate(x,y);c.rotate(angle*rad);c.scale(ratio,b.thickness??1/ratio);
    if(b.length){
      line([[-b.length,0],[0,0]],solid||'#f08a2b',r*1.65);
      line([[-b.length*.9,-.6*r],[0,-.6*r]],solid||'#ffd671',r*.42);
    }
    oval(0,0,r,r,solid||'#e55527',solid||'#8a3025',1.45);
    if(!solid){
      c.save();c.clip();c.rotate(b.spin||0);
      oval(-r*.34,-r*.19,r*.86,r*.92,'#ff9b37');
      path('M-25 -9 Q0 -3 25 -9 L20 -3 Q0 3 -21 -3Z','#ffde77');
      path('M-21 2 Q0 8 21 2 L20 6 Q0 13 -21 6Z','#ffeeb7');
      c.restore();
      oval(-.34*r,-.51*r,r*.18,r*.11,'white');
    }
    c.restore();
  }
  g.paintBall=ball;
  function silhouette(k,s,tint=''){
    if(s.actor)drawPerson(k,s.actor,tint||'color');
    if(s.ball)ball(k,s.ball,tint);
  }
  function lines(k,m){
    const {line,oval}=k;
    if(!m)return;
    const [leg0,leg1]=m.legs,[arm0,arm1]=m.hands;
    for(const path of [leg0,arm0,[m.crown,m.upper,m.hip],[leg0[0],leg1[0]],[arm0[0],arm1[0]],leg1,arm1]){
      line(path,'#14283b',4.4);
      line(path,'#c1f7df',2.2);
      for(const p of path)oval(...p,3.8,3.8,'#fff3bb','#172d41',1.5);
    }
  }
  function motion(k,plan,f){
    const {line,oval}=k,{samples}=plan;
    const pts=samples.map(s=>s.focus);
    const scale=1/max(1,plan.camera?.[0]||1);
    if(!pts[0])return;
    if(!plan.dotsOnly){
      line(pts,'#ffefcc',3.3*scale);
      line(pts,'#573947',1.25*scale);
    }
    const p=f=>pts[f];
    for(let i=0;i<pts.length;i++){
      const other=(i%4?1.75:2.65)*scale;
      oval(...p(i),other,other,i<=f?'#8f392d':'#0d5554','#ffefcc',.94*scale);
    }
    oval(...p(f),5.4*scale,5.4*scale,'#ffda79','#18344a',2*scale);
  }
  function diagram(k,plan,f,current){
    const {box,word,line,oval,ink}=k;
    const x=519,y=171,w=160,h=96;
    const Y=n=>y+h-clamp((n-plan.min)/(plan.max-plan.min))*h;
    const X=n=>x+w*n/(plan.n-1);
    const display=plan.display||(n=>n.toFixed(plan.precision).replace(/^-0\.0$/,'0.0')+plan.unit);
    const value=display(current.value);
    box(500,53,198,298,colors.ink,12);
    word(plan.name,518,85,16,'#a8e3cc',660,'left',166);
    word(value,518,125,25,colors.ivory,700,'left',168);
    if(plan.extraChart)plan.extraChart(k,current,f,plan);
    else{
      for(let i=0;i<5;i++){
        const a=y+i*h/4;
        line([[x,a],[x+w,a]],i%2?'#314852':'#49626c',1);
      }
      if(plan.min<0&&plan.max>0)line([[x,Y(0)],[x+w,Y(0)]],'#acc3cb',1.1);
      const points=plan.samples.map((s,i)=>[X(i),Y(s.value)]);
      if(current.ref!==undefined){
        const reference=plan.samples.map((s,i)=>[X(i),Y(s.ref)]);
        line(reference,'#a7c7d7',1.6);
      }
      if(plan.step){
        for(let i=1;i<points.length;i++){
          const [a,b]=points[i-1],[u,v]=points[i];
          line([[a,b],[u,b],[u,v]],'#7adac3',2);
        }
      }else line(points,'#7adac3',2.4);
      if(plan.keys){
        for(const i of plan.keys)oval(...points[i],2.65,2.65,colors.ink,'#efeabd',1.4);
      }
      const a=X(f);
      line([[a,y-6],[a,y+h+8]],'#ffe098',1.1);
      for(const [mark] of plan.marks){
        oval(...points[mark],2.65,2.65,colors.ink,'#ffe5af',1.1);
      }
      oval(...points[f],4.6,4.6,'#ffc554','#142d39',1.2);
      word(plan.chartLabel||'Across the shot',x,y-19,13,'#c5dae0',500,'left',165);
      word('0',x,y+h+22,12,'#c5dae0',500,'left',27);
      word('F '+(plan.n-1),x+w,y+h+22,12,'#c5dae0',500,'right',75);
    }
    const mark=plan.marks.filter(([m])=>m<=f).at(-1)?.[1];
    const label=current.phase||mark||'Ready';
    box(513,305,172,33,'#f8e9be',8);
    word(label,599,328,16,ink,710,'center',152);
    return plan.name+' '+value+' · '+label;
  }
  function drawStage(k,plan,f,mode){
    const {c,box,oval}=k,current=plan.samples[f];
    c.save();
    box(21,53,467,298,'#f5d6a8',12);c.clip();stage(k,current.shift||0);
    const [zoom,cx,cy,dx=252,dy=205]=plan.camera||[1,252,205];
    c.translate(dx,dy);c.scale(zoom,zoom);c.translate(-cx,-cy);
    if(current.actor){
      const x=current.actor.hip[0];
      const shadow=clamp(1-(216-current.actor.hip[1])/210,.3,1);
      oval(x,floor+1,56*shadow,5*shadow,'#80322853');
    }
    if(current.ball&&current.ball.y<=floor)oval(current.ball.x,floor+1,14,3,'#80322854');
    plan.under?.(k,current,f,mode);
    if(mode===2){
      const step=plan.ghostStep||3;
      for(const t of [-2,2,-1,1]){
        const sample=plan.samples[f+t*step];
        if(!sample)continue;
        c.save();c.globalAlpha=abs(t)===1?.26:.13;
        silhouette(k,sample,t<0?'#9c3224':'#005963');c.restore();
      }
    }
    silhouette(k,current,mode===4?colors.ink:'');
    plan.over?.(k,current,f,mode);
    if(mode===1)motion(k,plan,f);
    if(mode===3)lines(k,current.actor);
    c.restore();
  }
  const frameNumber=n=>String(n).padStart(2,'0');
  g.paint=(k,item,values,time,state,paused)=>{
    const plan=g.plan(item,values),f=clamp(round(time*24),0,plan.n-1);
    const s=plan.samples[f],mode=values.at(-1),{head,foot,line,word,box,ink,c}=k;
    head(item.title,'24 FPS   /   '+frameNumber(f)+' F','#f8f2e5');
    drawStage(k,plan,f,mode);
    const report=diagram(k,plan,f,s);
    const x=i=>30+655*i/(plan.n-1);
    box(21,361,677,36,'#e7dfc9',9);
    for(let i=0;i<plan.n;i++){
      line([[x(i),387],[x(i),i%4?381:376]],i<=f?'#12685d':'#ac9d85',1.4);
    }
    for(const [m] of plan.marks){
      c.save();c.translate(x(m),372);c.rotate(PI/4);box(-3,-3,6,6,'#b94627');c.restore();
    }
    line([[x(f),365],[x(f),393]],ink,2.7);
    const label=['Clean artwork','One dot per frame','Rust past · Teal future','Joint centers','Silhouette'][mode];
    foot(s.note||plan.note||'Sola’s rehearsal',mode===1&&plan.track?plan.track+' · dots':label);
    state.audio?.tick(plan,f,paused);
    if(!state.before&&state.readback){
      const describe=report+(s.note?' · '+s.note:'');
      if(state.readback.textContent!==describe)state.readback.textContent=describe;
    }
  };
  g.bookmarks=state=>{
    if(state.before)return;
    const tools=state.tools;
    const readback=state.readback=document.createElement('span');
    readback.className='motion-readout';
    const group=document.createElement('div');
    group.className='motion-marks';
    group.setAttribute('role','group');group.setAttribute('aria-label','Jump to a rehearsal beat');
    tools.append(readback,group);
    readback.id='motion-readout';state.canvas.setAttribute('aria-describedby',readback.id);
    state.audio=g.audioTool?.(state);
    const jump=e=>{
      if(!e.target.dataset.at)return;
      const strip=document.getElementById('scrub');
      strip.max=g.plan(state.item,state.values).n-1;
      strip.value=e.target.dataset.at;
      strip.dispatchEvent(new Event('input',{bubbles:true}));
    };
    group.addEventListener('click',jump);
    return {dispose(){state.audio?.dispose()},update(){
      const plan=g.plan(state.item,state.values);
      state.audio?.update(plan);
      group.replaceChildren();
      for(const [n,label] of plan.marks){
        const button=document.createElement('button');button.type='button';
        button.dataset.at=n;
        button.textContent=label+' · '+n;
        button.setAttribute('aria-label',label+' · pause at frame '+n);
        group.append(button);
      }
    }};
  };
})();
