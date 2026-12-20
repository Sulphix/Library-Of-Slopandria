// Constructive solid geometry on an aligned cell complex. Exact for these
// boxes. The implicit labs below make the cost of sampling curved forms visible.
(() => {
  'use strict';
  const M=window.meshLab;
  const {min,max,abs,hypot,list,mix,sub,cross,dot,normal,center,key,mesh,vertex,face,weld,inspect,study,models}=M;
  const directions=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  function cubes(xs,ys,zs,test){
    const m=mesh(),cells=new Map();
    const nx=xs.length-1,ny=ys.length-1,nz=zs.length-1;
    const at=(i,j,k)=>((i+1)*(ny+2)+j+1)*(nz+2)+k+1;
    const mid=(arr,i)=>(arr[i]+arr[i+1])/2;
    let volume=0;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
      const tag=test(mid(xs,i),mid(ys,j),mid(zs,k));
      if(tag===false)continue;
      cells.set(at(i,j,k),[i,j,k,tag]);
      volume+=(xs[i+1]-xs[i])*(ys[j+1]-ys[j])*(zs[k+1]-zs[k]);
    }
    const ids=new Map();
    for(const [i,j,k,t] of cells.values())for(const [dx,dy,dz] of directions){
      if(cells.has(at(i+dx,j+dy,k+dz)))continue;
      const sign=dx+dy+dz,a=dx?0:dy?1:2,b=(a+1)%3,c=(a+2)%3;
      const id=(u,v)=>{
        const index=[i,j,k];
        index[a]+=sign>0?1:0;index[b]+=u;index[c]+=v;
        const code=at(...index);
        if(!ids.has(code))ids.set(code,vertex(m,[xs[index[0]],ys[index[1]],zs[index[2]]]));
        return ids.get(code);
      };
      const f=[id(0,0),id(1,0),id(1,1),id(0,1)];
      face(m,sign>0?f:f.reverse(),t);
    }
    return {m,volume,cells:cells.size};
  }
  models.boolean=(type,width,offset)=>{
    const a=offset/100,r=width/100;
    const {m,volume}=cubes([-1.57,a-r,a+r,1.57],[-1,-.53,.53,1],[-1.02,-.48,.48,1.02],
      (x,y,z)=>{
        const A=abs(z)<.48,B=abs(x-a)<r&&abs(y)<.53;
        if(![A||B,A&&!B,A&&B][type])return false;
        return B?1:0;
      });
    if(type===1)m.f.forEach((f,i)=>{
      const [x,y,z]=center(m,f);
      if(abs(x)<1.569&&abs(y)<.999&&abs(z)<.479)m.t[i]=1;
    });
    return study(m,'Exact box operations','Volume '+volume.toFixed(2)+' cubic units',2.21,{camera:[29,21]});
  };
  // Six tetrahedra on a common body diagonal. The shared sample IDs also
  // identify cut edges across neighboring cubes, including face diagonals.
  const tetrahedra=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
  function isosurface(x,y,z,field){
    const nx=x.length,ny=y.length,nz=z.length,n=nx*ny*nz;
    const idx=(i,j,k)=>(i*ny+j)*nz+k;
    const pos=list(n,i=>[x[Math.floor(i/(ny*nz))],y[Math.floor(i/nz)%ny],z[i%nz]]);
    const data=pos.map(v=>field(...v)||1e-8);
    const m=mesh(),cut=new Map();
    function crossing(a,b){
      const code=key(a,b);
      if(!cut.has(code))cut.set(code,vertex(m,mix(pos[a],pos[b],data[a]/(data[a]-data[b]))));
      return cut.get(code);
    }
    function make(f,away){
      if(dot(normal(m,f),away)<0)f.reverse();
      face(m,f);
    }
    for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++)for(let k=0;k<nz-1;k++){
      const start=idx(i,j,k),ids=[start,start+1,start+nz,start+nz+1];
      ids.push(...ids.map(s=>s+ny*nz));
      if(ids.every(h=>data[h]>=0)||ids.every(h=>data[h]<0))continue;
      for(const row of tetrahedra){
        const inside=[],outside=[];
        for(const v of row)(data[ids[v]]<0?inside:outside).push(ids[v]);
        const [a,b]=inside,[u,v]=outside;
        if(!inside.length||!outside.length)continue;
        const away=sub(pos[u],pos[a]);
        if(inside.length===1)make(outside.map(h=>crossing(a,h)),away);
        if(inside.length===3)make(inside.map(h=>crossing(h,u)),away);
        if(inside.length===2){
          const p=crossing(a,u),q=crossing(a,v),r=crossing(b,v),s=crossing(b,u);
          make([p,q,r],away);make([p,r,s],away);
        }
      }
    }
    return m;
  }
  // Hard union uses min(d1,d2). The smooth version lowers the field by
  // k/4 at equal distances and rejoins the same arcs beyond the blend width.
  function union(a,b,k){
    if(k<=0)return min(a,b);
    const p=max(k-abs(a-b),0)/k;
    return min(a,b)-p*p*k*.25;
  }
  models.volume=(type,n,spread)=>{
    const coords=list(n+1,i=>3.6*(i/n-.5)),d=spread/100;
    const field=(x,y,z)=>union(hypot(x-d,y-.12,z)-.741,hypot(x+d,y+.12,z)-.844,type===2?.76:0);
    const m=type===0?cubes(coords,coords,coords,(x,y,z)=>field(x,y,z)<0?0:false).m:
      isosurface(coords,coords,coords,field);
    return study(m,'Cell width '+(3.6/n).toFixed(2),n+'³ cells · '+m.f.length+' faces',1.72,{camera:[23,23]});
  };
  M.cubes=cubes;M.isosurface=isosurface;
})();
