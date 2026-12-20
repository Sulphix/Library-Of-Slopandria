// Curves, rails and repeated parts. All sections share vertex order so
// adjacent rings can be joined directly, with no hidden mesh library.
(() => {
  'use strict';
  const M=window.meshLab;
  const {tau,pi,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell,study,models}=M;
  function bezier(points,t){
    let a=points;
    while(a.length>1)a=a.slice(1).map((p,i)=>mix(a[i],p,t));
    return a[0];
  }
  function interp(pts,type,t){
    const u=t*3,i=min(2,Math.floor(u)),f=u-i;
    if(type===0)return mix(pts[i],pts[i+1],f);
    if(type===1)return bezier(pts,t);
    if(type===2){
      const [a,b,c,d]=[i-1,i,i+1,i+2].map(j=>pts[clamp(j,0,3)]);
      return bezier([b,add(b,mul(sub(c,a),1/6)),sub(c,mul(sub(d,b),1/6)),c],f);
    }
    // Clamped quadratic B-spline with a single knot at 1/2.
    const [a,b,c,d]=pts,p=mix(b,c,.5);
    return t<.5?bezier([a,b,p],2*t):bezier([p,c,d],2*t-1);
  }
  function tube(path,section,closed=false){
    const n=path.length,r=section.length;
    let N=[0,1,0];
    const rows=path.map((p,i)=>{
      const prev=i?path[i-1]:closed?path[n-1]:p,next=i<n-1?path[i+1]:closed?path[0]:p;
      const T=unit(sub(next,prev)),B=unit(cross(T,N));
      N=unit(cross(B,T));
      return section.map(([x,y])=>add(p,add(mul(N,x),mul(B,y))));
    });
    const m=loft(rows,!closed,(i,j)=>i===0?1:0);
    if(closed)bridge(m,list(r,i=>(n-1)*r+i),list(r,i=>i),i=>i===0?1:0);
    return m;
  }
  function round(n,r){return list(n,i=>[r*cos(i*tau/n),r*sin(i*tau/n)])}
  models.spline=(type,bend,res)=>{
    const y=bend/100,pts=[[-2,-.48,0],[-.7,y,0],[.7,-y,0],[2,.48,0]];
    const count=res*3;
    const m=tube(list(count+1,i=>interp(pts,type,i/count)),round(8,.145));
    m.guides=pts.slice(1).map((p,i)=>[pts[i],p]);
    return study(m,'Gold control cage',count+' straight spans',1.72,{camera:[-12,19]});
  };
  models.section=(type,radius,steps)=>{
    const r=radius/100;
    const profiles=[round(12,r),round(4,r).map(([x,y])=>[(x-y)*.72,(x+y)*.72]),
      [[r,.32*r],[-r,.32*r],[-r,-.32*r],[r,-.32*r]],
      list(12,i=>mul2d(round(12,r)[i],i%2?.56:1))];
    function mul2d(q,x){return q.map(k=>k*x)}
    const path=list(steps+1,i=>{
      const a=i/steps;return [4*a-2,.67*sin(2*pi*a),-.45*cos(2*pi*a)];
    });
    const m=tube(path,profiles[type]),n=profiles[type].length;
    if(type===3){
      // A concave fluted cap needs a center fan. A corner fan on this
      // polygon would fill space outside the tooth valleys.
      const caps=m.f.splice(-2);m.t.splice(-2);
      for(const row of caps){
        const c=vertex(m,center(m,row));
        walk(row,(a,b)=>face(m,[a,b,c]));
      }
    }
    rim(m,list(n,i=>steps*n+i));
    return study(m,'Gold end section',n+' vertices around each section',1.86,{camera:[42,22]});
  };
  models.lathe=(type,width,steps)=>{
    const r=width/100;
    const n=8,m=mesh(),closed=type===0;
    for(let j=0;j<=steps-(closed?1:0);j++){
      const u=j/steps;
      const a=u*tau*(closed?1:2.5);
      const h=closed?0:2*(u-.5);
      const radius=type===2?1.32-.86*u:1;
      for(let i=0;i<n;i++){
        const s=i*tau/n;
        // A radial profile, followed by its rotation about Y.
        vertex(m,polar(radius+r*cos(s),a,h-r*sin(s)));
      }
    }
    const ids=j=>list(n,i=>j*n+i);
    for(let j=0;j<steps;j++)bridge(m,ids(j),ids((j+1)%(closed?steps:steps+1)),i=>i===3?1:0);
    if(!closed){
      face(m,ids(0).reverse(),1);face(m,ids(steps),1);
    }
    rim(m,ids(Math.floor(steps*.68)));
    return study(m,'Rotation about Y',closed?'1 turn · 0 rise':'2½ turns · 2 units of rise',1.86,{camera:[24,26]});
  };
  // Uniform rotations use the same section at repeated distances. A loft
  // can also interpolate between sections of different size and shape.
  models.loft=(type,top,height)=>{
    const r=top/100,h=height/100;
    const base=ring(1.17,-h,24),end=ring(r,h,24).map(([x,y,z])=>{
      const s=r/max(abs(x),abs(z));return [x*s,y,z*s];
    });
    const bands=12;
    const rows=list(bands+1,j=>base.map((p,i)=>{
      const t=j/bands,q=mix(p,end[i],t);
      if(type===0)return q;
      if(type===1)return [q[0],q[1],q[2]-.5*sin(pi*t)];
      const a=sin(pi*t)**2;
      return [q[0]*(1-.35*a),q[1],q[2]*(1+.29*a)];
    }));
    const m=loft(rows,true,(i,j)=>j===5||j===6?1:0);
    rim(m,list(24,i=>i));rim(m,list(24,i=>24*bands+i));
    return study(m,'Circle to square','24 matching points per section',2.09,{camera:[36,29]});
  };
  function rib(){
    const m=loft([block(.19,-.45,.34),block(.22,-.27,.36),block(.18,.34,.23),block(.14,.46,.18)],true,(i,j)=>j===2?1:0);
    return m;
  }
  models.repeat=(type,n,width)=>{
    const unit=rib(),m=mesh(),w=width/100;
    const curved=type!==0;
    for(let i=0;i<n;i++){
      const t=i/(n-1);
      const a=type===1?i*tau/n:type===2?tau*1.35*t:(t-.5)*1.8;
      const q=type===0?[4.4*(t-.5),0,0]:type===1||type===2?
        polar(1.18,a,type===2?2*(t-.5):0):[1.9*sin(a),0,1.9*cos(a)-1.4];
      const yaw=type===3?a:a+pi/2;
      append(m,unit,p=>{
        p=[p[0]*w,p[1],p[2]];
        return add(curved?turn(p,yaw):p,q);
      });
    }
    return study(m,curved?'Rotated modules':'Translated modules',n+' copies · '+unit.f.length+' faces each',
      type===0?1.86:2.11,{camera:[21,32]});
  };
  models.mirror=(type,width,depth)=>{
    // A wing from the center seam out. Remove the wall on the seam before joining.
    const h=depth/100;
    let part=grid(4,3,(u,v)=>[u*width/100,(v-.5)*(1.55-u)+.36*u*u,h*(1-.38*u)*(1-.32*(v-.5)**2)]);
    part=shell(part,([x,y])=>[x,y,-.19]);
    const keep=part.f.map(f=>f.some(i=>part.p[i][0]!==0));
    part.f=part.f.filter((f,i)=>keep[i]);part.t=part.t.filter((_,i)=>keep[i]);
    let m=mesh();
    for(const sign of [-1,1])append(m,part,([x,y,z])=>[sign*(x+(type===0?.12:0)),y,z],sign<0);
    if(type===2)m=weld(m);
    for(const {a,b,k} of inspect(m).edges.values())if(m.p[a][0]===0&&m.p[b][0]===0)m.hot.add(k);
    const open=inspect(m).boundary.length;
    return study(m,'Mirrored grip',open+' open edges · '+m.p.length+' vertices',1.71,{camera:[22,24],mode:6});
  };
  models.thickness=(type,size,slope)=>{
    const h=size/100,s=slope/100;
    const R=1.04+s/2;
    const outer=R+[0,h*.5,h][type];
    const profile=[[outer-s,-.89],[outer,.89]];
    const m=shell(lathe(profile,20,false),p=>polar(hypot(p[0],p[2])-h,Math.atan2(-p[2],p[0]),p[1]));
    return study(m,'Open tube','Outer Ø '+(2*outer).toFixed(2)+' · inner Ø '+(2*(outer-h)).toFixed(2),2.02,{camera:[30,44]});
  };
  M.bezier=bezier;M.interp=interp;M.tube=tube;
})();
