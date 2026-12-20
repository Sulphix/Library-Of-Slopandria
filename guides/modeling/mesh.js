// Indexed polygon meshes, right-handed with Y up. Polygon sides are real
// edges. Raster triangles are a separate derived representation.
(() => {
  'use strict';
  const pi=Math.PI,tau=2*pi,rad=pi/180,{sin,cos,hypot,sqrt,min,max,abs}=Math;
  const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const add=([x,y,z],[a,b,c])=>[x+a,y+b,z+c], sub=([x,y,z],[a,b,c])=>[x-a,y-b,z-c];
  const mul=([x,y,z],s)=>[x*s,y*s,z*s], dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c;
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=v=>mul(v,1/(hypot(...v)||1));
  const mix=(p,q,t)=>add(p,mul(sub(q,p),t)), mean=vs=>mul(vs.reduce(add,[0,0,0]),1/(vs.length||1));
  const dist=(a,b)=>hypot(...sub(a,b));
  const turn=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)];
  const spin=([x,y,z],a)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z];
  const tilt=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)];
  const polar=(r,a,y=0)=>[r*cos(a),y,-r*sin(a)], clamp=(x,a,b)=>min(b,max(a,x));
  const normal=(m,f)=>{ // twice projected area, winding aware for any polygon
    const a=m.p[f[0]];let sum=[0,0,0];
    for(let i=2;i<f.length;i++)sum=add(sum,cross(sub(m.p[f[i-1]],a),sub(m.p[f[i]],a)));
    return sum;
  };
  const center=(m,f)=>mean(f.map(k=>m.p[k]));
  const key=(a,b)=>min(a,b)*65536+max(a,b);
  const walk=(f,fn)=>f.forEach((v,i)=>fn(v,f[(i+1)%f.length],i));
  const mesh=()=>({p:[],f:[],t:[],hot:new Set(),pins:new Set(),sharp:new Set()});
  const vertex=(m,p)=>m.p.push(p)-1;
  function face(m,indices,t=0){m.t.push(t);return m.f.push(indices)-1}
  function rim(m,f){walk(f,(a,b)=>m.hot.add(key(a,b)));return f}
  function bridge(m,a,b,t=0,wrap=true){
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length;
      face(m,[a[i],a[j],b[j],b[i]],typeof t==='function'?t(i):t);
    }
  }
  function block(x,y,z){return [[x,y,z],[x,y,-z],[-x,y,-z],[-x,y,z]]}
  // A list of closed contours from bottom to top. Last two polygons are caps.
  function loft(rows,cap=true,paint=()=>0){
    const m=mesh();
    const rings=rows.map(row=>row.map(p=>vertex(m,p)));
    rings.slice(1).forEach((r,j)=>bridge(m,rings[j],r,i=>paint(i,j)));
    if(cap){face(m,rings[0].slice().reverse());face(m,rings.at(-1))}
    return m;
  }
  const box=(x=1,y=1,z=1)=>loft([block(x,-y,z),block(x,y,z)]);
  const ring=(r,y,n,a=0)=>list(n,i=>polar(r,tau*i/n+a,y));
  const lathe=(profile,n,cap=true,paint)=>loft(profile.map(([r,y,a=0])=>ring(r,y,n,a)),cap,paint);
  function grid(nx,ny,position,paint=()=>0){
    const m=mesh();
    const rows=list(ny+1,j=>list(nx+1,i=>vertex(m,position(i/nx,j/ny,i,j))));
    for(let j=0;j<ny;j++)bridge(m,rows[j],rows[j+1],i=>paint(i,j),false);
    return m;
  }
  // Copy into another mesh, optionally changing position, handedness or material.
  function append(m,part,change=p=>p,reverse=false,paint=null){
    const start=m.p.length;
    part.p.forEach((p,i)=>vertex(m,change(p,i)));
    part.f.forEach((f,i)=>face(m,(reverse?f.slice().reverse():f).map(k=>k+start),paint??part.t[i]));
    for(const mode of ['hot','sharp'])for(const k of part[mode])m[mode].add(k+start*65537);
    for(const k of part.pins)m.pins.add(k+start);
    return m;
  }
  function remap(m,ids,points){
    const out=mesh();out.p=points;
    m.f.forEach((f,i)=>{
      const row=[...new Set(f.map(k=>ids[k]))];
      if(row.length>=3)face(out,row,m.t[i]);
    });
    for(const mode of ['hot','sharp'])for(const k of m[mode]){
      const a=ids[Math.floor(k/65536)],b=ids[k%65536];
      if(a!==b&&a!==undefined&&b!==undefined)out[mode].add(key(a,b));
    }
    for(const k of m.pins)if(ids[k]!==undefined)out.pins.add(ids[k]);
    return out;
  }
  function compact(m){
    const used=new Set(m.f.flat()),points=[];
    return remap(m,m.p.map((p,i)=>used.has(i)?points.push(p)-1:undefined),points);
  }
  // Only for points already coincident to floating point precision.
  function weld(m){
    const table=new Map(),points=[];
    return remap(m,m.p.map(p=>{
      const s=p.map(x=>Math.round(x*1e7)).join(',');
      if(!table.has(s))table.set(s,points.push(p)-1);
      return table.get(s);
    }),points);
  }
  function inspect(m){
    const edges=new Map(),around=m.p.map(()=>[]),incident=m.p.map(()=>[]);
    const raw=m.f.map(f=>normal(m,f)),normals=raw.map(unit),centers=m.f.map(f=>center(m,f));
    const area=raw.map(n=>hypot(...n)/2);
    m.f.forEach((f,i)=>walk(f,(a,b)=>{
      const k=key(a,b);
      if(!edges.has(k)){
        const e={k,a,b,faces:[],directions:[]};
        edges.set(k,e);incident[a].push(e);incident[b].push(e);
      }
      const e=edges.get(k);
      e.faces.push(i);e.directions.push(e.a===a?1:-1);around[a].push(i);
    }));
    const boundary=[],forks=[],flips=[];
    for(const e of edges.values()){
      if(e.faces.length===1)boundary.push(e);
      if(e.faces.length>2)forks.push(e);
      if(e.faces.length===2&&e.directions[0]===e.directions[1])flips.push(e);
    }
    const tris=m.f.reduce((n,f)=>n+f.length-2,0);
    return {edges,around,incident,raw,normals,centers,area,boundary,forks,flips,tris,
      chi:m.p.length-edges.size+m.f.length};
  }
  const other=(e,v)=>e.a===v?e.b:e.a;
  // Connected face fan at a vertex. Hard edges can split a fan into
  // several shading neighborhoods without duplicating mesh positions.
  function fan(info,v,seed,blocked){
    const seen=new Set([seed]);
    for(const i of seen)for(const e of info.incident[v])
      if(e.faces.includes(i)&&e.faces.length===2&&!blocked?.has(e.k))e.faces.forEach(j=>seen.add(j));
    return Array.from(seen);
  }
  function cornerNormals(m,info){
    if(!m.style||m.style==='flat')return null;
    const {normals,raw,around}=info;
    const compute=(v,fs)=>{
      if(m.style==='area')return unit(fs.map(i=>raw[i]).reduce(add,[0,0,0]));
      if(m.style==='angle')return unit(fs.map(i=>{
        const f=m.f[i],j=f.indexOf(v),n=f.length;
        const u=unit(sub(m.p[f[(j+n-1)%n]],m.p[v])),w=unit(sub(m.p[f[(j+1)%n]],m.p[v]));
        return mul(normals[i],Math.acos(clamp(dot(u,w),-1,1)));
      }).reduce(add,[0,0,0]));
      return unit(fs.map(i=>normals[i]).reduce(add,[0,0,0]));
    };
    if(m.sharp.size)return m.f.map((f,i)=>f.map(v=>compute(v,fan(info,v,i,m.sharp))));
    const vertexNormals=around.map((fs,v)=>compute(v,fs));
    return m.f.map(f=>f.map(k=>vertexNormals[k]));
  }
  function triangulate(m,choice){
    const out=mesh();out.p=m.p.slice();
    m.f.forEach((f,i)=>{
      const n=f.length,s=choice?choice(f,i):0;
      for(let j=1;j<n-1;j++){
        face(out,[f[s],f[(s+j)%n],f[(s+j+1)%n]],m.t[i]);
        if(j>1)out.hot.add(key(f[s],f[(s+j)%n]));
      }
    });
    return out;
  }
  // Catmull–Clark face, edge and vertex masks. Boundary edges use the
  // cubic spline rule. Two flagged edges make a crease, three a corner.
  function refine(m,smooth=true){
    const out=mesh(),info=inspect(m),{centers,edges,incident,around}=info;
    const sharp=e=>e.faces.length!==2||m.sharp.has(e.k),mid=e=>mix(m.p[e.a],m.p[e.b],.5);
    out.p=m.p.map((p,v)=>{
      if(!smooth)return p;
      const es=incident[v],n=es.length,hard=es.filter(sharp);
      if(hard.length===2)return mix(p,mean(hard.map(e=>m.p[other(e,v)])),.25);
      if(hard.length>2||!n)return p;
      const F=mean(around[v].map(i=>centers[i])),R=mean(es.map(mid));
      return mul(add(add(F,mul(R,2)),mul(p,n-3)),1/n);
    });
    const faceIds=centers.map(p=>vertex(out,p));
    for(const e of edges.values()){
      e.newId=vertex(out,smooth&&!sharp(e)?mix(mid(e),mean(e.faces.map(i=>centers[i])),.5):mid(e));
      for(const field of ['sharp','hot'])if(m[field].has(e.k))
        for(const v of [e.a,e.b])out[field].add(key(e.newId,v));
    }
    m.f.forEach((f,i)=>walk(f,(a,b,j)=>face(out,[a,edges.get(key(a,b)).newId,faceIds[i],
      edges.get(key(f[(j+f.length-1)%f.length],a)).newId],m.t[i])));
    return out;
  }
  function loopRefine(m){
    const out=mesh(),{edges,incident}=inspect(m);
    out.p=m.p.map((p,v)=>{
      const es=incident[v],n=es.length,border=es.filter(e=>e.faces.length===1);
      if(border.length===2)return mix(p,mean(border.map(e=>m.p[other(e,v)])),.25);
      const w=5/8-(3/8+cos(tau/n)/4)**2;
      return mix(p,mean(es.map(e=>m.p[other(e,v)])),w);
    });
    for(const e of edges.values()){
      const q=mix(m.p[e.a],m.p[e.b],.5);
      const opposite=e.faces.map(i=>m.p[m.f[i].find(k=>k!==e.a&&k!==e.b)]);
      e.newId=vertex(out,e.faces.length===2?mix(q,mean(opposite),.25):q);
    }
    m.f.forEach((f,i)=>{
      const children=f.map((a,j)=>edges.get(key(a,f[(j+1)%3])).newId);
      f.forEach((v,j)=>face(out,[v,children[j],children[(j+2)%3]],m.t[i]));
      face(out,children,m.t[i]);
    });
    return out;
  }
  function repeat(m,n,fn){for(let j=0;j<n;j++)m=fn(m);return m}
  // Displace a face region as a single patch. One ring of side faces only
  // follows the boundary, leaving interior edges shared by the new cap.
  function extrude(m,selection,change,cap=1,wall=2){
    const sel=new Set(selection),ids=new Map(),info=inspect(m),out=mesh();
    out.p=m.p.slice();
    m.f.forEach((f,i)=>{
      if(!sel.has(i)){face(out,f,m.t[i]);return}
      for(const k of f)if(!ids.has(k))ids.set(k,vertex(out,change(m.p[k],k)));
      face(out,f.map(k=>ids.get(k)),cap);
    });
    for(const i of sel)walk(m.f[i],(a,b)=>{
      if(info.edges.get(key(a,b)).faces.filter(j=>sel.has(j)).length===1){
        face(out,[a,b,ids.get(b),ids.get(a)],wall);
        out.hot.add(key(ids.get(a),ids.get(b)));
      }
    });
    return compact(out);
  }
  function shell(m,offset){
    const out=mesh(),info=inspect(m),n=m.p.length;
    append(out,m);
    append(out,m,offset,true,2);
    for(const {a,b} of info.boundary){
      face(out,[b,a,a+n,b+n],1);
      out.hot.add(key(a,b));
    }
    return out;
  }
  window.meshLab={pi,tau,rad,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell};
})();
