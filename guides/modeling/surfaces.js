// Cage density, normal sharing and silhouette are independent parameters.
(() => {
  'use strict';
  const M=window.meshLab;
  const {tau,pi,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell,study,models}=M;
  models.subdivide=(type,level,width)=>{
    const r=width/100;
    let m=loft([block(1.05,-1,.89),block(1.05,-.42,.89),block(r,.48,.72),block(r,1,.72)],true,(i,j)=>j===1?2:0);
    if(type===2){m=triangulate(m);m.hot.clear()}
    const prev=m.f.length;
    m=repeat(m,level,type===2?loopRefine:p=>refine(p,type===1));
    return study(m,'Refinement '+level,prev+' → '+m.f.length+' faces',1.72,{camera:[30,25]});
  };
  models.crease=(type,n,radius)=>{
    const r=radius/100;
    // The control cage ends at Y=1. The inner top support ring is .09
    // narrower. A second support ring sits .09 below the rim on the side.
    const profile=[[.95,-1],[1.14,-.6],[r,.27]];
    if(type===2)profile.push([r,.91]);
    profile.push([r,1]);
    if(type===2)profile.push([r-.09,1]);
    const m=lathe(profile,n,true,(i,j)=>j===1?2:0);
    const start=(type===2?4:3)*n;
    rim(m,list(n,i=>start+i));
    if(type===1)m.sharp=new Set(m.hot);
    const out=repeat(m,2,refine);
    const high=max(...out.p.map(p=>p[1]));
    return study(out,'Gold control rim','Highest point at y = '+high.toFixed(3),1.75,{camera:[27,24]});
  };
  models.profile=(type,span,facets)=>{
    const r=span/100;
    const profile=[[1.18,-.93],[1.28,-.83],[1.28,.9-r]];
    if(type===1||type===2)for(let i=1;i<6;i++){
      const a=i/6*pi/2;
      if(type===1)profile.push([1.28-r+r*cos(a),.9-r+r*sin(a)]);
      else profile.push([1.28-r*sin(a),.9-r*cos(a)]);
    }
    if(type===3)profile.push([1.28-r*.6,.9-r],[1.28-r*.6,.9-r*.37],[1.28-r,.9-r*.37]);
    profile.push([1.28-r,.9]);
    const m=lathe(profile,facets,true,(i,j)=>j>=2?1:0);
    return study(m,'Gold edge profile',(profile.length-3)+(profile.length===4?' band':' bands')+' across bevel',1.76,{camera:[18,23]});
  };
  models.shading=(type,count,width)=>{
    const r=width/100;
    const m=lathe([[1.1-r,-.91],[1.1,-.77],[1.1,.64],[1.1-r,.96]],count);
    m.style=['flat','smooth','area','angle'][type];
    return study(m,'Same vertex positions',
      ['One normal per face','Equal face votes','Votes by face area','Votes by corner angle'][type],1.61,{camera:[49,28],mode:2});
  };
  models.split=(type,sides,drop)=>{
    const h=drop/100;
    const m=lathe([[.95,-.94],[1.19,-.74],[1.19,.67],[1.19-h,.96]],sides);
    m.style='smooth';
    for(const {a,b,k,faces} of inspect(m).edges.values()){
      const cap=faces.some(i=>m.f[i].length>4);
      if(type===0&&cap||type===1&&Math.floor(a/sides)===Math.floor(b/sides)||type===2&&a%sides===b%sides){
        m.sharp.add(k);m.hot.add(k);
      }
    }
    return study(m,'Try Faces + edges',m.sharp.size+' hard edges',1.76,{camera:[35,29],mode:2});
  };
  models.poles=(type,elevation,level)=>{
    const n=[4,3,5,6][type];
    const m=mesh();
    vertex(m,[0,elevation/100,0]);
    const inner=list(n,i=>vertex(m,polar(.93,tau*i/n)));
    const outer=list(n,i=>vertex(m,polar(1.41,tau*(i+.5)/n)));
    for(let i=0;i<n;i++)face(m,[0,inner[i],outer[i],inner[(i+1)%n]],i===0?2:0);
    const out=repeat(m,level,refine);
    out.pins.add(0);
    for(const e of inspect(out).incident[0])out.hot.add(e.k);
    return study(out,'All-quad patch','Center valence '+inspect(out).incident[0].length,1.34,
      {at:[0,.16,0],camera:[14,49]});
  };
  models.diagonal=(type,warp,count)=>{
    // A warped grid whose cells alternate between different shortest diagonals.
    let m=grid(count,count,(u,v)=>[3*u-1.5,(warp/100)*sin(1.62*pi*u)*cos(1.54*pi*v),1.5-3*v]);
    m=triangulate(m,(f,i)=>{
      const [a,b,c,d]=f.map(k=>m.p[k]);
      const choice=dist(b,d)<dist(a,c)?1:0;
      return [0,1,choice,1-choice][type];
    });
    let total=0;
    for(const e of inspect(m).edges.values())if(m.hot.has(e.k))total+=dist(m.p[e.a],m.p[e.b]);
    return study(m,'Gold diagonals','Diagonal length sum '+total.toFixed(2),2.08,{camera:[25,42]});
  };
  const averageStep=(m,neighbors,weight,fixed)=>{
    m.p=m.p.map((p,i)=>fixed.has(i)?p:mix(p,mean(neighbors[i].map(j=>m.p[j])),weight));
  };
  models.relax=(type,steps,ripple)=>{
    const m=lathe(list(9,i=>[1,-1.23+i*.3075]),16,false);
    m.p=m.p.map(([x,y,z],i)=>{
      const r=1+(i%2===0?1:-1)*cos(pi*y*3.25)*ripple/100;
      return [x*r,y,z*r];
    });
    const {incident,boundary}=inspect(m);
    const neighbors=incident.map((es,i)=>es.map(e=>other(e,i)));
    const fixed=new Set();
    if(type===2)for(const e of boundary){fixed.add(e.a);fixed.add(e.b);m.hot.add(e.k)}
    for(let i=0;i<steps;i++){
      averageStep(m,neighbors,.45,fixed);
      if(type===1)averageStep(m,neighbors,-.47,fixed);
    }
    const height=max(...m.p.map(p=>p[1]))-min(...m.p.map(p=>p[1]));
    const average=m.p.reduce((s,[x,y,z])=>s+hypot(x,z),0)/m.p.length;
    return study(m,'Initial height 2.46','Height '+height.toFixed(2)+' · mean radius '+average.toFixed(2),1.85,{camera:[18,26]});
  };
  models.simplify=(type,count,relief)=>{
    // Dense even grid in parameter space. Exact dissolve on straight
    // panel strips, or paired vertex merges that change the cross-section.
    const n=count*2,h=relief/100;
    const p=(u,v)=>[3.8*u-1.9,2.1*v-1.05,h*cos(2*tau*u)];
    let m;
    if(type===0)m=grid(n,1,p);
    if(type===1){
      m=grid(n,n,p);
      const points=[],ids=[];
      m.p.forEach((v,i)=>{
        const x=i%(n+1);
        if(x>0&&x%2===0&&x<n){
          ids.push(ids.at(-1));points[ids.at(-1)]=mix(points[ids.at(-1)],v,.5);
        }else ids.push(points.push(v)-1);
      });
      m=remap(m,ids,points);
    }
    if(type===2)m=grid(count,count,p);
    const nFaces=m.f.length;
    return study(m,'From '+n*n+' quads',nFaces+' remaining · '+Math.round(100*nFaces/(n*n))+'%',1.98,
      {camera:[36,25]});
  };
})();
