// For the tunnel, the active anchor remains stationary relative to the wall
// marks. Release and regain wall contact in a short overlap at each handoff.
(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint,clamp}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  function serpent(d,path,w,t,profile=false){
    const {ink,dark,teal,sea,gold,cream,body,patch,stroke,tube,trace,eye,brick}=d;
    const n=path.length-1;
    const r=u=>w*min(1,.08+5*u)*(1-.24*clamp((u-.83)*9));
    const [lo,hi]=tube(path,r,dark);
    if(!d.black){
      const offset=path.map((p,i)=>blend(p,hi[i],.21));
      tube(offset,u=>.72*r(u),teal,teal,.6);
      for(let i=3;i<n-2;i+=6){
        const p=blend(path[i],hi[i],.22),q=path[i+1];
        const theta=atan2(q[1]-path[i][1],q[0]-path[i][0]);
        patch(p,r(i/n)*.42,r(i/n)*.58,i%4===1?sea:gold,theta);
        patch(p,r(i/n)*.15,r(i/n)*.25,dark,theta);
      }
    }
    const a=path[n-3],b=path[n],theta=atan2(b[1]-a[1],b[0]-a[0]);
    const tip=move(b,w*1.52,theta);
    const tongue=move(tip,11+6*sin(4*tau*t),theta);
    stroke([b,tongue],brick,2);
    for(const sign of [-1,1])stroke([tongue,move(tongue,7,theta+sign*.45)],brick,1.8);
    body(b,w*1.64,w*1.2,teal,ink,1.5,theta);
    patch(move(b,-w*.44,theta),w*.54,w*.63,sea,theta);
    for(const sign of profile?[-1]:[-1,1]){
      const e=move(move(b,w*.4,theta),w*(profile?.31:.74),theta+sign*PI/2);
      eye(e,w*.29);
      patch(move(move(b,w*1.29,theta),w*.25,theta+sign*PI/2),1.9,1.9,ink);
    }
    trace(path.filter((_,i)=>!(i%4)),false);
    return [lo,hi];
  }
  function trail(width,phase){
    // Integrate heading along equal-length links over exactly two waves.
    const all=[[0,0]];
    for(let i=0;i<128;i++)all.push(move(all[i],width/128,1.04*cos(tau*((i+.5)/64+phase))));
    const y=all.map(p=>p[1]),dy=220-(max(...y)+min(...y))*.5;
    return all.map(p=>add(p,355-all[128][0]*.5,dy));
  }
  function arch(q,x0,x1,x2,x3){
    const x=clamp(min((q-x0)/(x1-x0),(x3-q)/(x3-x2)));
    return x*x*(3-2*x);
  }
  function fold(len,q){
    const center=.89-.78*arch(q,.06,.42,.55,.89);
    const angles=[1-.48*arch(q,.48,.57,.88,.96),center,center,.52+.48*arch(q,.38,.48,.96,1)];
    const all=[[0,0]];
    for(let i=0;i<128;i++){
      const a=angles[Math.floor(i/32)];
      all.push(move(all[i],len/128,1.28*a*cos(tau*(i+.5)/32)));
    }
    return {all,extent:all.at(-1)[0]};
  }
  function tunnel(len,q){
    const extended=fold(len,.48),bunched=fold(len,.96);
    const upper=extended.extent,lower=bunched.extent,travel=upper-lower;
    const movement=fold(len,q),front=q>=.48&&q<.96;
    const gain=q>=.96?travel:front?upper-movement.extent:0;
    const x=351-(upper+lower)*.25+gain-q*travel;
    const path=movement.all.map(p=>add(p,x,220));
    return {path,travel,front,wall:bunched.all[8][1]};
  }
  function scute(cycle,i){
    const p=unit(cycle+i*.09),u=clamp((p-.64)/.36);
    return {offset:18*(.32-p+u*u*(3-2*u)),height:8*sin(PI*u)**2,grounded:p<.64};
  }
  Object.assign(N,{serpent,trail,tunnel,scute});
  N.labs.crawl=(d,s,[m,len,r],t)=>{
    const {box,ink,dark,teal,light,trace,gold,cream,patch,tag,word,arrow,stroke,line,body}=d;
    if(m===0){
      const path=trail(len,2*t);
      const run=path[128][0]-path[0][0];
      const p=path.slice(64).map(q=>add(q,run*.5,0)).filter(q=>q[0]<685);
      const b=path.slice(0,65).map(q=>add(q,-run*.5,0)).filter(q=>q[0]>35);
      line([...b,...path,...p],d.brick,3);
      serpent(d,path,r,t);
      arrow([298,340],[418,340],d.dark,3);
      tag([354,98],'Shared path');
      return ['Top view  ·  follow the centerline','One continuous track'];
    }
    if(m===1){
      // A horizontal wave selects posture. The second wave lifts the bends
      // between contacts. The contact centers have zero velocity in the sand.
      const phases=ramp(128,u=>tau*(2*u+2*t));
      const path=phases.map((p,i)=>[350+len*.81*(i/128-.5),224+144/PI*sin(p)]);
      const lift=p=>clamp(.65+.83*cos(p));
      const shadow=path.map((p,i)=>add(p,0,9+36*lift(phases[i])));
      if(!d.black){
        for(let i=0;i<8;i++){
          const y=96+unit(i/8-2*t)*288;
          for(let x=45;x<622;x+=51)line([[x,y],[x+14,y-6]],'#946c4263',1.8);
        }
        line(shadow,'#69482932',r*1.7);
      }
      const [edge]=serpent(d,path,r,t);
      for(let i=0;i<128;i++)if(!lift(phases[i]))line([edge[i],edge[i+1]],d.ember,5);
      arrow([650,170],[650,300],dark,3);
      tag([341,96],'Orange sections touch sand');
      return ['Top view  ·  gaps cast longer shadows','Travel across the body'];
    }
    if(m===2){
      const q=unit(2*t),{path,front,travel,wall}=tunnel(len,q);
      for(const side of [-1,1]){
        const y=220+side*(wall+r);
        box(30,y+(side<0?-27:0),660,27,'#ab8657');
        line([[30,y],[690,y]],d.dark,2);
        for(let i=0;i<30;i++){
          const x=38+travel*.25*(i-unit(8*t));
          if(x<34||x>666)continue;
          line([[x,y+side*6],[x+11,y+side*19]],cream,2);
        }
      }
      serpent(d,path,r,t);
      for(const i of front?[104,120]:[8,24]){
        const [x,y]=path[i],cy=220+Math.sign(y-220)*(wall+r);
        line([[x-12,cy],[x+12,cy]],d.ember,6);
      }
      arrow([283,338],[425,338],dark,3);
      tag([351,94],front?'Front bends brace':'Rear bends brace');
      return ['Top view  ·  orange shows support','Alternating wall contact'];
    }
    const y=231,n=22,plates=[];
    for(let i=0;i<n;i++){
      const {offset,height,grounded}=scute(4*t,i);
      const x=350+len*(.74*i/n-.32)+offset;
      const p=[x,y+r-height+2],a=[x-offset,y-4];
      d.limb(a,p,r*.42,7,grounded?d.ember:d.sea);
      if(grounded)line([[x-6,y+r+10],[x+6,y+r+10]],d.brick,3);
      plates.push([a,p]);
    }
    d.floorAt(y+r+12,352,219,-72*t);
    const path=ramp(128,u=>[350+len*(u-.5),y-6-4*sin(PI*u)]);
    serpent(d,path,r,t,true);
    for(const p of plates)d.trace(p);
    arrow([282,332],[422,332],dark,3);
    tag([352,104],'Belly skin moves under a straight spine');
    return ['Side view  ·  orange grips the ground','Skin movement enlarged'];
  };
})();
