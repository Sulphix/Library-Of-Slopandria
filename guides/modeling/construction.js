// The same source polygons feed the whole chapter. Selections change
// indexed points and rings before the viewport derives any triangles.
(() => {
  'use strict';
  const M=window.meshLab;
  const {tau,pi,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell}=M;
  const models=M.models={};
  const study=M.study=(m,label,metric,radius,extra)=>Object.assign(m,{label,metric,radius},extra);
  function closedPanel(u,v){
    const m=shell(grid(u,v,(a,b)=>[4*a-2,2.4*b-1.2,.25]),([x,y])=>[x,y,-.25]);
    m.hot.clear();
    m.t.fill(2,u*v);
    return m;
  }
  function pin(m,indices){for(const k of indices)m.pins.add(k)}
  function distancePath(m,start,end){
    const {incident}=inspect(m);
    const cost=m.p.map(()=>Infinity),open=new Set([start]),back=[];
    cost[start]=0;
    while(open.size){
      const a=Array.from(open).reduce((a,b)=>cost[a]<=cost[b]?a:b);
      open.delete(a);
      if(a===end)break;
      for(const e of incident[a]){
        const b=other(e,a),n=cost[a]+dist(m.p[a],m.p[b]);
        if(cost[b]<=n+1e-10)continue;
        cost[b]=n;back[b]=a;open.add(b);
      }
    }
    let b=end;
    while(b!==start){const a=back[b];m.hot.add(key(a,b));b=a}
    pin(m,[start,end]);
    return cost[end];
  }
  models.element=(type,lift,place)=>{
    const m=closedPanel(8,4),i=place+2*9;
    const points=[[i],[i,i+1],[i,i+1,i+10,i+9]][type];
    for(const v of points)m.p[v][2]+=lift/100;
    pin(m,points);
    if(type===1)m.hot.add(key(i,i+1));
    if(type===2){rim(m,points);m.t[2*8+place]=1}
    return study(m,'Gold selection',points.length+' moving '+(type?'vertices':'vertex'),1.98,{camera:[31,26]});
  };
  models.select=(type,n,waist)=>{
    const m=lathe([[.83,-1.23],[.96,-1.12],[1.13,-.57],[1.13,-.24],[waist/100,.39],[.57,.79],[.57,1.08],[.65,1.18]],n,false);
    face(m,list(n,i=>n-1-i));
    let label='Selected edges';
    if(type===0)rim(m,list(n,i=>3*n+i));
    if(type===1)for(let i=0;i<n;i++)m.hot.add(key(3*n+i,4*n+i));
    if(type===2)rim(m,list(n,i=>7*n+i));
    if(type===3){
      const length=distancePath(m,Math.floor(.61*n),7*n+Math.floor(.94*n));
      label=length.toFixed(2)+' units along mesh';
    }
    return study(m,label,m.hot.size+' edges in gold',1.72,{camera:[18,28]});
  };
  models.pull=(type,length,span)=>{
    const base=box(span/100,.92,.61);
    const top=5,h=length/100;
    const origin=center(base,base.f[top]);
    const m=extrude(base,[top],p=>{
      const q=type===2?mix(origin,p,.46):type===3?turn(p,pi/6):p;
      return add(q,[type===1?.7*h:0,h,0]);
    });
    return study(m,'Teal base · gold cap','Rise '+h.toFixed(2)+' units',2.22,{at:[.15,.62,0],camera:[24,18]});
  };
  // Inset one connected strip or each of its faces. A zero-height extrusion
  // creates the border. A second operation moves the enclosed panels.
  models.panel=(type,columns,margin,depth)=>{
    let m=closedPanel(columns,1);
    const sets=type===0?[list(columns,i=>i)]:list(columns,i=>[i]);
    for(const sel of sets){
      const mid=mean(sel.map(i=>center(m,m.f[i])));
      const dx=margin/100,rx=type===0?2:2/columns;
      m=extrude(m,sel,([x,y,z])=>[mid[0]+(x-mid[0])*(1-dx/rx),y*(1-dx/1.2),z]);
    }
    for(const sel of sets){
      const mid=mean(sel.map(i=>center(m,m.f[i])));
      const dz=type===2?depth/100:-depth/100;
      m=extrude(m,sel,p=>add(mix(mid,p,type===2?.76:1),[0,0,dz]),1,0);
    }
    for(let i=0;i<columns;i++)rim(m,m.f[i]);
    return study(m,'Inset strip',sets.length+' separate '+(sets.length>1?'panels':'panel'),1.95,{camera:[25,21]});
  };
  // Parameterize the four sides of a square as an oriented circle. The grid
  // ring reuses every existing mouth vertex, including its four corners.
  function gridCap(m,start,n,r,y){
    const size=n/4,rows=[];
    for(let j=0;j<=size;j++){
      const row=[];
      for(let i=0;i<=size;i++){
        const x=2*i/size-1,z=2*j/size-1,mag=max(abs(x),abs(z));
        const side=mag<1e-9?0:x>=abs(z)?z/x:z>=abs(x)?2-x/z:x<=-abs(z)?4+z/x:6-x/z;
        const t=(side+1)*pi/4;
        row.push(mag===1?start+Math.round(t*n/tau)%n:vertex(m,polar(mag*r,t,y)));
      }
      if(j)bridge(m,rows.at(-1),row,1,false);
      rows.push(row);
    }
  }
  models.cap=(type,side,radius)=>{
    const n=side*4,r=radius/100;
    const m=lathe([[1,-.97],[1.12,-.78],[1.12,.45],[r,.83],[r,.98]],n,false,(i,j)=>j===0||j===3?2:0);
    face(m,list(n,i=>n-i-1),2);
    const start=n*4,ids=list(n,i=>i+start);
    rim(m,ids);
    const base=m.f.length;
    if(type===1)face(m,ids,1);
    if(type===2){
      const c=vertex(m,[0,.98,0]);m.pins.add(c);
      walk(ids,(a,b)=>face(m,[a,b,c],1));
    }
    if(type===3)gridCap(m,start,n,r,.98);
    const count=m.f.length-base;
    return study(m,'Gold rim',n+' rim vertices · '+count+(count===1?' cap face':' cap faces'),1.7,{camera:[22,47]});
  };
  models.bridge=(type,count,span)=>{
    const h=span/100;
    const a=ring(1.05,-h,count),b=ring(.8,h,count);
    const twist=type===1||type===2;
    const offset=twist?1:0;
    const end=list(count,i=>b[(i+offset)%count]);
    const middle=[];
    if(type===2)for(let i=1;i<6;i++)middle.push(ring(1.05-.25*i/6-.28*sin(pi*i/6),-h+2*h*i/6,count,tau*i/6/count));
    const m=loft([a,...middle,end],true,(i,j)=>i===0?1:0);
    for(let i=0;i<=middle.length;i++){
      m.hot.add(key(i*count,(i+1)*count));
      m.hot.add(key(i*count+1,(i+1)*count+1));
    }
    return study(m,'Bridge span',count+' sides · '+(middle.length+1)+' bridge bands',1.73,{camera:[95,16]});
  };
  // Closed UV sphere with a single vertex at each pole.
  function latitude(n){
    const rings=list(n/2-1,j=>{const a=pi*(j+1)/(n/2);return ring(sin(a),-cos(a),n)});
    const m=loft(rings,false),lo=vertex(m,[0,-1,0]),hi=vertex(m,[0,1,0]),last=(rings.length-1)*n;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(m,[lo,j,i]);face(m,[hi,last+i,last+j]);
    }
    pin(m,[lo,hi]);return m;
  }
  // Start with two offset pentagons and polar caps. Reuse an edge midpoint
  // between adjacent triangles, then project each new vertex onto the sphere.
  function ico(level){
    let m=mesh();
    const h=1/sqrt(5),r=2*h;
    m.p=[[0,-1,0],...ring(r,-h,5),...ring(r,h,5,pi/5),[0,1,0]];
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      face(m,[0,1+j,1+i]);face(m,[11,6+i,6+j]);
      face(m,[1+i,1+j,6+i]);face(m,[1+j,6+j,6+i]);
    }
    for(let k=0;k<level;k++){
      const out=mesh(),mid=new Map();
      out.p=m.p.slice();
      for(const f of m.f){
        const ids=f.map((a,i)=>{
          const b=f[(i+1)%3],edge=key(a,b);
          if(!mid.has(edge))mid.set(edge,vertex(out,unit(add(m.p[a],m.p[b]))));
          return mid.get(edge);
        });
        face(out,ids);
        f.forEach((v,i)=>face(out,[v,ids[i],ids[(i+2)%3]]));
      }
      m=out;
    }
    pin(m,list(12,i=>i));return m;
  }
  models.sphere=(type,level,height)=>{
    const m=type===0?latitude(4*2**level):type===1?ico(level):repeat(box(),level,x=>refine(x,false));
    if(type>=2)pin(m,list(8,i=>i));
    m.p=m.p.map(p=>{
      let q=p;
      if(type===2)q=unit(p);
      if(type===3)q=p.map((x,i)=>{
        const a=p[(i+1)%3]**2,b=p[(i+2)%3]**2;
        return x*sqrt(1-(a+b)/2+a*b/3);
      });
      return [q[0],q[1]*height/100,q[2]];
    });
    const {area}=inspect(m);
    return study(m,'Gold poles','Largest / smallest face area ≈ '+(max(...area)/min(...area)).toFixed(2)+'×',1.22,{camera:[19,35]});
  };
  M.latitude=latitude;
  M.ico=ico;
  M.closedPanel=closedPanel;
  M.distancePath=distancePath;
})();
