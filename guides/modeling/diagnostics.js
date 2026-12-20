// Failure cases are intentional and isolated. An edge-incidence test can
// miss disconnected fans at a point, coincident seams or a reversed shell.
(() => {
  'use strict';
  const M=window.meshLab;
  const {tau,pi,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell,study,models,cubes,closedPanel}=M;
  models.integrity=(type,n,radius)=>{
    const r=radius/100;
    const m=lathe([[1,-1.15],[1,-.72],[r,-.15],[r,.51],[.89,.97],[.89,1.15]],n);
    const start=3*n,ids=list(n,i=>start+i);
    if(type===0){
      m.f.pop();m.t.pop();
    }else if(type===1){
      face(m,ids,1);
    }else if(type===2){
      for(let i=0;i<n;i++)m.f[start+i].reverse();
    }
    return study(m,['Missing cap','Internal divider','Reversed band','Connected shell'][type],
      'Check incidence',1.8,{mode:6,camera:[19,39]});
  };
  models.winding=(type,n,height)=>{
    const h=height/100;
    const m=lathe([[1.1,-h],[1.1,.37],[.79,h]],n);
    for(let i=0;i<m.f.length;i++)if(type===1&&i>=n&&i<2*n||type===2)m.f[i].reverse();
    const d=inspect(m);
    return study(m,'Closed form',d.flips.length+' winding conflicts',1.7,{camera:[19,34],mode:4});
  };
  models.seam=(type,rows,bend)=>{
    const s=bend/100;
    const side=(sign,n)=>grid(3,n,(u,v)=>[1.82*(sign<0?u-1:u),2*v-1,sign*s*(sign<0?1-u:u)],()=>sign<0?0:2);
    const m=mesh();
    append(m,side(-1,type===0?rows:2*rows));
    append(m,side(1,2*rows));
    const out=type===1?m:weld(m);
    const border=inspect(out).boundary.filter(e=>out.p[e.a][0]===0&&out.p[e.b][0]===0);
    for(const {a,b,k} of border){out.hot.add(k);out.pins.add(a);out.pins.add(b)}
    return study(out,'Two strips',border.length+' open edges at the seam',1.71,{camera:[29,21]});
  };
  // Contact on a lower-dimensional set does not automatically make a
  // solid union. For the last case the coincident internal faces are removed.
  models.contact=(type,height,depth)=>{
    const h=height/100,d=depth/100;
    const axes=[[-1.42,0,1.42],type===0?[-2*h,0,2*h]:[-h,h],type===2?[-d,d]:[-2*d,0,2*d]];
    const {m}=cubes(...axes,(x,y,z)=>{
      if(type===2)return x>0?1:0;
      if(x*z<0||type===0&&x*y<0)return false;
      return x<0?0:1;
    });
    const data=inspect(m);
    const bad=m.p.filter((p,v)=>{
      const ids=data.around[v];
      const split=fan(data,v,ids[0]).length!==ids.length;
      if(split)m.pins.add(v);
      return split;
    });
    for(const e of data.forks)m.hot.add(e.k);
    return study(m,'Touching blocks',bad.length+' split fans · '+data.forks.length+' branch edges',2.47,
      {camera:[-37,25]});
  };
  models.genus=(type,width,thick)=>{
    const r=.43,h=thick/100,w=width/100;
    const xs=type===0?[-w,w]:type===1?[-w,-r,r,w]:[-w,-.77-r,-.77+r,.77-r,.77+r,w];
    const {m}=cubes(xs,[-.98,-r,r,.98],[-h,h],(x,y,z)=>{
      if(abs(y)<r&&(type===1&&abs(x)<r||type===2&&abs(abs(x)-.77)<r))return false;
      return 0;
    });
    const d=inspect(m);
    for(const e of d.edges.values()){
      const [x,y,z]=mix(m.p[e.a],m.p[e.b],.5);
      if(z===h&&abs(x)<w-.001&&abs(y)<.96&&type>0&&
        ((type===1&&abs(x)<=r+1e-8||type===2&&abs(abs(x)-.77)<=r+1e-8)&&abs(y)<=r+1e-8))m.hot.add(e.k);
    }
    return study(m,'Genus '+type,'V − E + F = '+m.p.length+' − '+d.edges.size+' + '+m.f.length+' = '+d.chi,
      1.77,{camera:[29,24]});
  };
  models.segments=(type,bands,position)=>{
    const rows=[[-1.2,1.16],[-.73,1.16],[.73,.69],[1.15,.84]];
    const u=position/100;
    const points=type===0?[u]:type===1?[u-.09,u+.09]:[u-.03,u,u+.03];
    // Preserve the straight host edge. Equal offsets in Y aren't equal
    // distances on this sloped profile.
    for(const t of points)rows.push([-.73+1.46*t,1.16-.47*t]);
    rows.sort(([a],[b])=>a-b);
    const m=lathe(rows.map(([y,r])=>[r,y]),bands);
    for(let i=0;i<points.length;i++)rim(m,list(bands,j=>(i+2)*bands+j));
    return study(m,'New edge loops',points.length*bands+' extra vertices',1.79,{camera:[26,17]});
  };
})();
