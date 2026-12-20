// Analytic profiles and the polygon strips sampled from them are distinct.
// Compare their derivatives, arc lengths, tolerances and fitting errors.
(() => {
  'use strict';
  const M=window.meshLab;
  const {pi,rad,cos,sin,abs,max,min,hypot,list,unit,dot,add,sub,mul,cross,dist,mix,clamp,key,
    grid,bezier,models,study}=M;
  const front=p=>[p[0],p[1],.81],aqua=[147,246,243];
  function sheet(samples,paint){
    const m=grid(samples.length-1,3,(u,v,i)=>[samples[i][0],samples[i][1],.8-1.6*v],paint);
    m.trace=list(samples.length-1,i=>[i,i+1]);
    return m;
  }
  function velocity(c){return c.slice(1).map((p,i)=>mul(sub(p,c[i]),c.length-1))}
  function jet(c,t){
    const first=velocity(c),second=velocity(first);
    const v=bezier(first,t),a=bezier(second,t),speed=hypot(...v);
    return {v,a,speed,k:cross(v,a)[2]/speed**3};
  }
  models.continuity=(type,length,depth)=>{
    const l=length/100,r=[0,1,3].includes(type)?.59*l:l,h=depth/100;
    const left=[[-2.15,-.88,0],[-1.23,-h,0],[-l,0,0],[0,0,0]];
    const right=[[0,0,0],[r,type===0?.37:0,0],[type===4?4*l-1.23:1.38,
      type<3?.48*h:-h*(r/l)**2,0],[2.15,-.88,0]];
    const A=jet(left,1),B=jet(right,0);
    const turn=Math.acos(clamp(dot(unit(A.v),unit(B.v)),-1,1))/rad;
    const n=15;
    const points=list(2*n+1,i=>i<n?bezier(left,i/n):bezier(right,(i-n)/n));
    const m=sheet(points,i=>i<n?0:1);
    m.guides=[];
    for(const c of [left,right]){
      for(let j=0;j<3;j++)m.guides.push([front(c[j]),front(c[j+1])]);
      // Cyan whiskers on the near profile. Length follows curvature,
      // with a common display scale and a cap only on very tight curls.
      for(let j=0;j<=12;j++){
        const t=j/12,p=front(bezier(c,t)),{v,k}=jet(c,t);
        const d=unit([-v[1],v[0],0]);
        m.guides.push([p,add(p,mul(d,clamp(.24*k,-.64,.64))),aqua]);
      }
    }
    for(let i=0;i<3;i++)m.hot.add(key(n+i*(2*n+1),n+(i+1)*(2*n+1)));
    m.pins.add(n);
    const speed=(B.speed/A.speed).toFixed(2);
    return study(m,'Curvature '+A.k.toFixed(2)+' → '+B.k.toFixed(2),'Turn '+turn.toFixed(1)+'° · speed ratio '+speed,1.56,
      {at:[0,-.24,0],camera:[-12,22],left,right,A,B});
  };

  function gap(point,a,b){
    const d=sub(b,a),t=clamp(dot(sub(point,a),d)/dot(d,d),0,1);
    return dist(point,mix(a,b,t));
  }
  function span(path,a,b){
    const u=path(a),v=path(b);
    let error=0,worst=(a+b)*.5;
    for(let i=1;i<32;i++){
      const t=a+(b-a)*i/32,d=gap(path(t),u,v);
      if(d>error){error=d;worst=t}
    }
    return {a,b,error,worst};
  }
  function spacing(type,n,path){
    if(!type)return list(n+1,i=>i/n);
    if(type===1){
      // Invert the cumulative length of a 1024-chord approximation.
      const basis=list(1025,i=>path(i/1024)),lens=[0];
      for(let i=1;i<basis.length;i++)lens.push(lens[i-1]+dist(basis[i],basis[i-1]));
      let j=0;
      return list(n+1,i=>{
        const target=lens[1024]*(i/n);
        while(j<1023&&lens[j+1]<target)j++;
        return (j+(target-lens[j])/(lens[j+1]-lens[j]))/1024;
      });
    }
    // Split the largest estimated local deviation, holding the budget fixed.
    const spans=[span(path,0,1)];
    while(spans.length<n){
      const worst=spans.reduce((a,b)=>a.error>b.error?a:b);
      const {a,b,worst:t}=worst;
      spans.splice(spans.indexOf(worst),1,span(path,a,t),span(path,t,b));
    }
    return [0,...spans.map(s=>s.b)];
  }
  models.spacing=(type,count,bend)=>{
    const h=bend/100,points=[[-2.2,-.8,0],[-2.2,h,0],[-1.85,h*.8,0],[2.2,-.8,0]];
    const path=t=>bezier(points,t);
    const ts=spacing(type,count,path),samples=ts.map(path),m=sheet(samples);
    const lengths=samples.slice(1).map((p,i)=>dist(p,samples[i]));
    const error=max(...ts.slice(1).map((t,i)=>span(path,ts[i],t).error));
    const ratio=max(...lengths)/min(...lengths);
    m.guides=list(80,i=>[front(path(i/80)),front(path((i+1)/80)),aqua]);
    samples.forEach((p,i)=>m.pins.add(i));
    return study(m,'Estimated gap '+error.toFixed(4),'Longest ÷ shortest chord '+ratio.toFixed(2),1.71,
      {at:[0,.12,0],camera:[-10,23],ts,error,ratio});
  };
  function arc(type,half){
    const s=sin(half),c=cos(half),w=type===2?c:1;
    const p=[-s,c,0],q=[s,c,0],k=4*Math.tan(half/2)/3;
    const cps=[p,add(p,[k*c,k*s,0]),add(q,[-k*c,k*s,0]),q];
    // End weights are one. A rational quadratic uses homogeneous control
    // coordinates and divides by the last coordinate after evaluation.
    return t=>{
      if(type===1)return bezier(cps,t);
      const v=bezier([[p[0],p[1],1],[0,w/c,w],[q[0],q[1],1]],t);
      return [v[0]/v[2],v[1]/v[2],0];
    };
  }
  models.arc=(type,angle,n)=>{
    const half=angle*rad/2,profile=arc(type,half),r=2.15;
    const path=t=>mul(profile(t),r);
    const reference=t=>[r*sin((2*t-1)*half),r*cos((2*t-1)*half),0];
    const samples=list(n+1,i=>path(i/n)),m=sheet(samples);
    const radial=p=>abs(hypot(...p)/r-1)*100;
    const curveError=max(...list(257,i=>radial(path(i/256))));
    const meshError=max(...samples.map(radial),...samples.slice(1).map((q,i)=>100*abs(gap([0,0,0],samples[i],q)/r-1)));
    m.guides=list(80,i=>[front(reference(i/80)),front(reference((i+1)/80)),aqua]);
    samples.forEach((p,i)=>m.pins.add(i));
    return study(m,'Mesh '+meshError.toFixed(3)+'%','Sampled curve error '+curveError.toFixed(4)+'%',1.95,
      {at:[0,1.83,0],camera:[-11,19],curveError,meshError});
  };
  Object.assign(M,{jet,spacing,arc});
})();
