// Direct dimensional checks on the actual polygon cross sections.
// Distances here are geometric, without process or material allowances.
(() => {
  'use strict';
  const M=window.meshLab;
  const {min,max,pi,cos,rad,list,add,sub,mul,dot,unit,polar,lathe,ring,loft,bridge,
    key,append,block,study,models,phase}=M;
  models.fit=(type,n,allowance)=>{
    const pegRadius=.91,bore=pegRadius+allowance/100;
    const r=type===1?bore/cos(pi/n):bore;
    const corners=type<2?n*8:n,rotation=type===3?pi/n:0;
    const peg=ring(pegRadius,.28,corners,rotation);
    const turns=ring(r,.43,n);
    const normals=turns.map((p,i)=>{
      const [x,y,z]=add(p,turns[(i+1)%n]);
      return unit([x,0,z]);
    });
    const margins=normals.map((axis,i)=>dot(axis,turns[i])-max(...peg.map(p=>dot(p,axis))));
    const margin=min(...margins);
    const m=lathe([[1.72,-.44],[1.72,.43],[r,.43],[r,-.44]],n,false,(i,j)=>j===2?2:0);
    bridge(m,list(n,i=>3*n+i),list(n,i=>i),2);
    append(m,loft([ring(pegRadius,-.79,corners,rotation),peg]),p=>p,false,1);
    m.guides=[];
    for(let i=0;i<n;i++){
      const axis=normals[i],a=dot(axis,turns[i]);
      const atRadius=x=>add([0,.47,0],mul(axis,x));
      const tint=margins[i]<0?[255,111,100]:[152,247,216];
      const side=mul([-axis[2],0,axis[0]],.09);
      // Brackets measure the bore flat against the peg's farthest support point.
      const p=atRadius(a),q=atRadius(a-margins[i]);
      m.guides.push([p,q,tint],[add(p,side),sub(p,side),tint],[add(q,side),sub(q,side),tint]);
      m.hot.add(key(2*n+i,2*n+(i+1)%n));
    }
    const label=margin<0?'Overlap':'Clear';
    return study(m,label+' · '+corners+' peg sides','Minimum flat margin '+margin.toFixed(4),1.85,
      {camera:[0,65],margin,turns,peg});
  };
  // Move a profiled key upward between two matching jaws, leaving the
  // front open so real overlaps can be measured in the cross section.
  models.draft=(type,angle,height,t=0)=>{
    const h=height/100,step=Math.tan(angle*rad)*h;
    const ys=[-.5,.2,.5].map(y=>y*h);
    const widths=type===0?[.92-step,.92-.3*step,.92]:
      type===1?[.92+step,.92+.3*step,.92]:[.92-.4*step,.92+.54*step,.92];
    const radius=y=>{
      const i=y<ys[1]?0:1;
      return widths[i]+(widths[i+1]-widths[i])*(y-ys[i])/(ys[i+1]-ys[i]);
    };
    const travel=.56*h*phase(t);
    const check=[...ys,...ys.map(y=>y+travel)].filter(y=>y>=ys[0]+travel&&y<=ys[2]);
    const margin=min(...check.map(y=>radius(y)-radius(y-travel)));
    const m=loft(ys.map((y,i)=>block(widths[i],y+travel,.52)));
    m.t.fill(margin< -1e-8?4:1);
    m.guides=[];
    for(const sign of [-1,1]){
      const wall=loft(ys.map((y,i)=>block(.5*(1.9-widths[i]),y,.46)
        .map(p=>add(p,[sign*.5*(1.9+widths[i]),0,0]))));
      append(m,wall);
      const points=ys.map((y,i)=>[sign*widths[i],y,.54]);
      m.guides.push([points[0],points[1]],[points[1],points[2]]);
    }
    return study(m,'Rise '+travel.toFixed(2)+' of '+h.toFixed(2),'Minimum side margin '+(Math.abs(margin)<1e-8?0:margin).toFixed(3),
      2.34,{camera:[-15,12],at:[0,.53,0],margin,travel});
  };
})();
