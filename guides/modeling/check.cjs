// Run from the repository root with node guides/modeling/check.cjs.
// This complements ?check. Distinct pixels alone cannot establish that the
// displayed mesh is consistent or that a teaching claim still holds.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const file of require('../studio-files.cjs')('modeling'))require('../'+file+'.js');
const g=window.guide,M=window.meshLab;
const {inspect,models,cornerNormals,sub,dot,cross,dist,list,rad}=M;
const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,'Expected '+b+', saw '+a);
const volume=m=>m.f.reduce((sum,f)=>{
  for(let i=2;i<f.length;i++)sum+=dot(m.p[f[0]],cross(m.p[f[i-1]],m.p[f[i]]))/6;
  return sum;
},0);
const manifold=m=>{
  const d=inspect(m);
  assert.equal(d.boundary.length,0);
  assert.equal(d.flips.length,0);
  assert.equal(d.forks.length,0);
  for(const [v,faces] of d.around.entries())assert.equal(M.fan(d,v,faces[0]).length,faces.length);
  return d;
};
function checkPose(s,v,t){
  const m=s.build(...v,t),d=inspect(m);
  assert(m.p.length>0&&m.p.length<65536&&m.f.length>0);
  assert(m.p.every(p=>p.length===3&&p.every(Number.isFinite)));
  assert(m.f.every(f=>f.length>=3&&new Set(f).size===f.length&&f.every(i=>Number.isInteger(i)&&m.p[i])));
  assert.equal(m.f.length,m.t.length);
  assert(m.t.every(i=>Number.isInteger(i)&&i>=0&&i<7));
  assert(d.area.every(a=>a>1e-12));
  assert(d.around.every(f=>f.length));
  assert(d.tris>=m.f.length);
  assert([...m.hot,...m.sharp].every(k=>d.edges.has(k)));
  assert([...m.pins].every(i=>m.p[i]));
  assert(d.normals.every(p=>Math.abs(Math.hypot(...p)-1)<1e-8));
  for(const row of cornerNormals(m,d)||[])for(const n of row)close(Math.hypot(...n),1);
  assert.equal(d.forks.length,s.id==='divider-face'?v[1]:s.id==='branch-contact'?1:0);
  assert.equal(d.flips.length,['flipped-band','orientation-conflict'].includes(s.id)?2*v[1]:0);

  // Reference and control lines need to fit too. Manual zoom is unrestricted.
  const [a,b]=m.camera.map(q=>q*rad),X=[Math.cos(a),0,-Math.sin(a)];
  const Y=[-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b)];
  for(const p of m.p.concat((m.guides||[]).flatMap(([a,b])=>[a,b]))){
    const v=sub(p,m.at||[0,0,0]);
    assert(Math.abs(dot(v,X))*310/m.radius<710&&Math.abs(dot(v,Y))*310/m.radius<350,'outside view');
  }
}
let cases=0;
for(const item of g.items){
  const v=item.fields.map(f=>f[3]);
  for(const [field,min,max,d,step] of item.fields){
    assert(min<=d&&d<=max&&min<max&&step>0,field);
    close((d-min)/step,Math.round((d-min)/step));
  }
  assert.equal(g.preview(item,v),item);
  assert(item.verify&&item.prompt&&item.watch&&item.limit&&item.why);
  for(const i of item.refs.split(' '))assert.match(g.sources[i][1],/^https:\/\//);
  function range(i){
    if(i===v.length){
      for(const t of item.motion?[0,1,2]:[0]){
        try{checkPose(item,v,t);cases++}
        catch(error){throw new Error(item.id+' at '+v+' time '+t,{cause:error})}
      }
      return;
    }
    for(const n of new Set(item.fields[i].slice(1,4))){v[i]=n;range(i+1)}
  }
  range(1);
}
for(const [a,b] of g.pairs){
  const [A,B]=[a,b].map(id=>g.items.find(i=>i.id===id));
  const fixture=i=>{
    const m=i.build(...i.fields.map(f=>f[3]),0);
    return [m.p,m.f,m.t,m.style,...m.sharp,...m.hot];
  };
  assert.notDeepEqual(fixture(A),fixture(B),'indistinguishable models for '+a+', '+b);
}

// Primitive topology, cap valence and subdivision stencils.
for(let level=1;level<=3;level++){
  const spheres=list(4,i=>models.sphere(i,level,100));
  const info=spheres.map(manifold);
  for(const [i,m] of spheres.entries()){
    for(const p of m.p)close(Math.hypot(...p),1);
    assert.equal(info[i].chi,2);
  }
  assert.equal(spheres[1].f.length,20*4**level);
  assert.equal(info[1].incident.filter(r=>r.length===5).length,12);
  assert.equal(spheres[2].f.length,6*4**level);
  assert.deepEqual(spheres[2].f,spheres[3].f);
  const ratio=d=>Math.max(...d.area)/Math.min(...d.area);
  if(level>1)assert(ratio(info[2])>ratio(info[3]));
  for(const type of [0,1,2]){
    const m=models.subdivide(type,level,78);
    assert.equal(m.f.length,(type===2?28:14)*4**level);
    assert.equal(manifold(m).chi,2);
  }
}
for(const x of M.refine(M.box()).p[0])close(Math.abs(x),5/9);
for(const n of [2,3,4,5,6]){
  assert.equal(inspect(models.cap(0,n,90)).boundary.length,4*n);
  for(const type of [1,2,3]){
    const m=models.cap(type,n,90),d=manifold(m);
    assert.equal(d.chi,2);
    assert.equal(m.f.length-16*n-1,[0,1,4*n,n*n][type]);
  }
}
for(const type of [0,1,2]){
  const m=models.mirror(type,176,65);
  assert.equal(inspect(m).boundary.length,type===2?0:16);
  if(type===2)assert.equal(manifold(m).chi,2);
  assert.equal(manifold(models.genus(type,161,38)).chi,2-2*type);
  const contact=models.contact(type,66,45),d=inspect(contact);
  assert.equal(d.around.filter((fs,v)=>M.fan(d,v,fs[0]).length!==fs.length).length,[1,2,0][type]);
}
for(const w of [28,48,66])for(const offset of [-21,0,40]){
  const body=3.14*2*.96,tool=(2*w/100)*1.06*2.04,overlap=(2*w/100)*1.06*.96;
  const expected=[body+tool-overlap,body-overlap,overlap];
  for(const [i,x] of expected.entries()){
    const m=models.boolean(i,w,offset);
    assert.equal(manifold(m).chi,i===1?0:2);
    close(volume(m),x);
  }
}
assert(volume(models.winding(0,12,100))>0);
assert(volume(models.winding(2,12,100))<0);
const axis=list(16,i=>3*(i/15-.5));
const sphere=M.isosurface(axis,axis,axis,(x,y,z)=>Math.hypot(x,y,z)-1);
assert.equal(manifold(sphere).chi,2);
close(volume(sphere),4*Math.PI/3,.15);

// Analytic profiles before sampling, then the actual clearance of the mesh.
for(const type of [0,1,2,3,4]){
  const {A,B,left,right}=models.continuity(type,64,52);
  close(dist(left.at(-1),right[0]),0);
  assert.equal(dist(M.unit(A.v),M.unit(B.v))<1e-8,type!==0);
  assert.equal(dist(A.v,B.v)<1e-8,type===2||type===4);
  assert.equal(Math.abs(A.k-B.k)<1e-8,type>=3);
  assert.equal(dist(A.a,B.a)<1e-8,type===4);
}
const [uniform,equal,adaptive]=list(3,i=>models.spacing(i,7,190));
assert(equal.ratio<uniform.ratio&&adaptive.error<uniform.error);
for(const angle of [65,90,120,130]){
  const [quad,cubic,exact]=list(3,i=>models.arc(i,angle,8));
  assert(quad.curveError>cubic.curveError&&cubic.curveError>exact.curveError);
  close(exact.curveError,0);
  assert(exact.meshError>models.arc(2,angle,16).meshError);
}
for(const n of [4,6,9,16]){
  const c=Math.cos(Math.PI/n);
  const expected=[.97*c-.91,.06,.06*c,.97*c-.91];
  for(const [i,x] of expected.entries())close(models.fit(i,n,6).margin,x);
}
const jaws=list(3,i=>models.draft(i,12,178,0));
assert(jaws[0].margin>0&&jaws[1].margin<0&&jaws[2].margin<0);
for(const i of [0,1,2])close(models.draft(i,12,178,2).margin,0);

// Modifier order, shared-pivot skinning and the rest pose.
for(const angle of [60,120,150]){
  const c=Math.cos(rad*angle/2);
  for(const type of [0,1]){
    const m=models.stack(type,angle,2);
    const mid=m.p.filter(p=>Math.abs(p[1])<1e-8);
    close(Math.max(...mid.map(p=>Math.hypot(p[0],p[2]))),Math.hypot(.83,.68)*(type?1:c));
  }
  for(const type of [0,1,2]){
    for(const t of [0,2]){
      const m=models.twistSkin(type,angle,100,t);
      for(const p of m.p.slice(108,120))close(Math.hypot(p[1],p[2]),type===0&&t===0?.53*c:.53);
    }
  }
}
console.log('Verified '+cases+' fixtures across '+g.items.length+' lessons and '+g.pairs.length+' guided comparisons.');
