// Numerical checks for the field models, independent of the canvas snapshots.
// Run directly for a quick pass or via check.cjs alongside the full gallery.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const files=[...read('index.html').matchAll(/<script defer src="([a-z-]+\.js)(?:\?[^"]*)?"/g)]
  .map(m=>m[1]).filter(x=>x!=='guide.js')
const source=files.map(read).join('\n;\n')+'\nreturn {engine:fieldEngine(fieldPresets,studyModels),fieldPresets,pairs,chapters,reliefControls,notes:window.lessonNotes,topics}'
const {engine,fieldPresets,pairs,chapters,reliefControls,notes,topics}=new Function('window',source)({})
const {kit,models}=engine,{W,H,N,grid,average}=kit
const near=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<=tol,a+' ≠ '+b)
function fill(f){return grid().map((_,i)=>f(i%W,Math.floor(i/W)))}
const mid=Math.floor(H/2)*W+Math.floor(W/2)
const plane=fill((x,y)=>.01*x+.015*y)
const flat=grid(.5)
const newTopics=topics.filter(t=>pairs[t.pair].kind==='Field study')
for(const {id,pair} of newTopics){
  const key=pairs[pair]
  assert(noteValid(notes[id]),id+' research')
  assert(fieldPresets[key.a]&&fieldPresets[key.b],id+' reference + target')
  assert(reliefControls[id].length>=3,id+' controls')
  for(const name of [key.a,key.b]){
    const {h,map,mask,points=[]}=engine.scene(name,17)
    assert(h.length===N&&h.every(Number.isFinite),id+' valid heights')
    if(map)assert(map.length===N&&map.some(Number.isFinite)&&map.every(z=>Number.isNaN(z)||Number.isFinite(z)),name+' nonempty measurements')
    if(mask)assert(mask.length===N&&mask.every(Number.isFinite),id+' valid mask')
    assert(points.every(([i])=>i>=0&&i<N&&Number.isInteger(i)),id+' markers')
  }
}
function noteValid(n){return n?.note?.length>80&&n.verify?.length>30&&n.experiment?.length>30}
{
 const water=models.water,{basin,facets,distribute,transfer,hierarchy,along,pool,catchment}=water
 const outlets=(g,a)=>a.reduce((s,n,i)=>s+(g.next[i]===-1?n:0),0)
 for(const seed of [0,1,17,777,999999]){
  const g=basin(seed,{}),g4=basin(seed,{},true)
  for(const {h,next,order} of [g,g4]){
    for(const i of order){
      const j=next[i]
      if(j===-1){assert(i<W||i%W===0||i%W===W-1||i>=N-W);continue}
      assert(h[i]>h[j])
      if(next===g4.next)assert([1,W].includes(Math.abs(i-j)))
    }
  }
  for(const method of ['rho','freeman','dinfinity']){
    const a=distribute(g,method,seed,{draw:3,exponent:method==='freeman'?1.1:1})
    near(outlets(g,a),N,1e-6)
    assert(a.every(v=>Number.isFinite(v)&&v>=1))
    if(method==='rho')assert(a.every(Number.isInteger))
  }
  for(const p of [{},{spread:10,east:15},{loss:9},{capacity:15}]){
    const {input,stored,exported,incoming}=transfer(g,p)
    near(input,stored+exported,1e-6)
    if(!Object.keys(p).length)assert(incoming.every((v,i)=>v===g.acc[i]))
  }
  const sparse=along(g,240),dense=along(g,40)
  for(const i of g.order){
    const j=g.next[i]
    if(j>=0){
      const d=kit.distance(i,j)
      near(dense.length[i]-dense.length[j],d,5e-5)
      assert(dense.longest[j]+5e-5>=dense.longest[i]+d)
    }
    if(!Number.isNaN(sparse.drop[i])){
      assert(sparse.drop[i]>=dense.drop[i]-1e-5)
      assert(sparse.distanceTo[i]>=dense.distanceTo[i]-1e-5)
    }
  }
  const found=catchment(g,122,109,21)
  assert(kit.distance(found.outlet,109*W+122)<=21)
  assert.equal(found.mask.reduce((s,n)=>s+n),g.acc[found.outlet])
  assert.equal(catchment(g,123,110,0).outlet,110*W+123)
 }
 const nw=fill((x,y)=>-x-y),east=fill(x=>-x),half=fill((x,y)=>-x-Math.tan(Math.PI/8)*y)
 assert.equal(facets(east,mid).a,mid+1)
 assert.equal(facets(nw,mid).a,mid+W+1)
 near(facets(half,mid).share,.5,2e-5)
 const network={order:[0,1,2,3,4],next:[-1,0,0,1,1],acc:[5,3,1,1,1]}
 const {shreve,hack,links}=hierarchy(network,1)
 assert.deepEqual([...shreve],[3,2,1,1,1])
 assert.equal(hack[0],1);assert.equal(hack[1],1);assert.equal(hack[2],2)
 assert.deepEqual([...links],[1,2,2,3,3])
 const ring=grid(1)
 ring[mid]=0;ring[mid+W+1]=0
 assert.equal(pool(ring,.5,null,true)[mid],0)
 assert.equal(pool(ring,.5,mid,true)[mid+W+1],1)
 assert.equal(pool(ring,.5,mid,false)[mid+W+1],0)
 const sea=gap=>engine.scene('field.connected-coastal-inundation',17,{gap}).map
 assert(!Number.isFinite(sea(0)[mid]))
 assert(Number.isFinite(sea(7)[mid]))
}
{
 const {derivative,vectorRuggedness,variance,horizons,axial,bilateral,shape}=models.shape
 const x0=mid%W,y0=Math.floor(mid/W),p={z:1,step:1,radius:5}
 const bowl=fill((x,y)=>(x-x0)**2+(y-y0)**2)
 const saddle=fill((x,y)=>(x-x0)**2-(y-y0)**2)
 const channel=fill((x,y)=>(x-x0)**2+y-y0)
 const d=(h,k)=>derivative(h,k,p)[mid]
 for(const name of ['horn','center'])near(d(plane,name),Math.atan(Math.hypot(.01,.015))*180/Math.PI)
 for(const name of ['profile','tangent','plan','meanCurve','gaussCurve','laplace'])near(d(plane,name),0,.0001)
 near(d(bowl,'meanCurve'),2);near(d(bowl,'gaussCurve'),4)
 near(d(saddle,'meanCurve'),0);near(d(saddle,'gaussCurve'),-4)
 near(d(channel,'tangent'),Math.SQRT2);near(d(channel,'profile'),0)
 near(d(channel,'plan'),2)
 near(d(fill(x=>-x),'aspect'),90)
 near(d(fill((x,y)=>y),'aspect'),0)
 near(d(fill((x,y)=>-y),'aspect'),180)
 near(d(fill(x=>x),'aspect'),270)
 const aligned=a=>derivative(plane,'align',{...p,azimuth:a})[mid]
 near(aligned(0)+aligned(180),0)
 near(vectorRuggedness(plane,p)[mid],0)
 near(variance(flat,4).sd[mid],0)
 const normals=horizons(flat,p),pos=horizons(bowl,p),opp=horizons(bowl.map(z=>-z),p)
 near(normals.pos[mid],90);near(normals.neg[mid],90)
 near(pos.pos[mid],opp.neg[mid]);near(pos.neg[mid],opp.pos[mid])
 assert.equal(pos.up[mid],8);assert.equal(opp.down[mid],8)
 const spike=grid();spike[mid]=1
 near(d(spike,'laplace'),-4)
 const blur=axial(spike,4,'gaussian',2)
 near(blur.reduce((s,n)=>s+n),1)
 near(blur[mid-1],blur[mid+1])
 assert(axial(flat,5,'gaussian',1).every(v=>v===.5))
 assert(bilateral(spike,3,.1)[mid]>.99)
 const hills=kit.base(17,'chain'),open=shape(hills,'open',3),close=shape(hills,'close',3)
 assert(open.every((v,i)=>v<=hills[i]));assert(close.every((v,i)=>v>=hills[i]))
 assert.deepEqual(shape(open,'open',3),open);assert.deepEqual(shape(close,'close',3),close)
 assert.deepEqual(shape(hills.map(z=>-z),'white',3),shape(hills,'black',3))
 near(shape(spike,'dilate',3).reduce((s,n)=>s+n),49)
}
{
 const {multiscale,warp,cellQueries,kernels}=models.patterns
 const p={freq:1,octaves:4,gain:.5,weight:0,spin:0}
 const plain=multiscale('plain',17,p)
 assert.deepEqual(plain,multiscale('rotate',17,p))
 assert.deepEqual(plain,multiscale('weighted',17,p))
 assert(multiscale('multiply',17,{...p,modulation:0}).every(v=>v===.5))
 const field={strength:130,rate:90,octaves:1}
 assert.deepEqual(warp('cascade',17,field),warp('parallel',17,field))
 assert.deepEqual(warp('cascade',17,{...field,octaves:3,strength:0}),warp('curl',17,{...field,octaves:4,strength:0}))
 assert.deepEqual(kernels('gullies',17,{sites:35,cut:0}),kit.base(17,'chain'))
 const cells={cols:4,jitter:60,weight:0,limit:70}
 const nearSites=cellQueries('voronoi',17,cells).owner
 assert.deepEqual(nearSites,cellQueries('power',17,cells).owner)
 assert.deepEqual(nearSites,cellQueries('additive',17,cells).owner)
 for(const [norm,mode] of [[1,'taxicab'],[2,'euclidean']]){
   const a=cellQueries('minkowski',17,{...cells,norm})
   const b=cellQueries(mode,17,cells)
   assert.deepEqual(a.map,b.map)
 }
 const nearest=cellQueries('nearest',17,{...cells,amp:80}),runner=cellQueries('runner',17,{...cells,amp:80})
 assert(nearest.h.every((v,i)=>v<=runner.h[i]))
 const exact=cellQueries('bisector',17,{...cells,jitter:0,width:4})
 // Centers in the first row lie at x=30 and 90. Their boundary is x=60.
 near(exact.h[27*W+60],.85)
 near(exact.h[27*W+56],.29+.56/Math.E)
}
{
 const {samplePoints,fit,predict,resample,aggregate,fillGap,cloud}=models.survey
 const heights=kit.base(17,'chain')
 const p={count:20,power:2,error:0,reg:0,range:28,pitch:7,x:0,y:0}
 const sites=samplePoints(heights,17,p)
 for(const mode of ['ordinary','gaussian','thin','idw','uncertainty']){
   const a=predict(sites,mode,p)
   for(const s of sites)near(a[s.i],mode==='uncertainty'?0:s.height,.00001)
   assert(a.every(Number.isFinite))
 }
 const thin=fit(samplePoints(plane,17,p),'thin',p)
 near(thin(33,22),.33+.015*22)
 for(const mode of ['spot','bilinear','cubic','lanczos']){
   const a=resample(heights,mode,p)
   for(let x=0;x<W;x+=7)for(let y=0;y<H;y+=7)near(a[x+y*W],heights[x+y*W])
   assert(resample(flat,mode,{...p,x:50,y:30}).every(z=>z===.5))
 }
 const b=aggregate(heights,'mean',p),lo=aggregate(heights,'low',p),hi=aggregate(heights,'high',p)
 near(b.reduce((a,z)=>a+z,0)/N,heights.reduce((a,z)=>a+z,0)/N)
 assert(hi.every((z,i)=>z>=b[i]&&b[i]>=lo[i]))
 assert.deepEqual(hi,aggregate(heights,'quantile',{...p,quantile:100}))
 const gap=fillGap(heights,'patch',{size:40,range:15,passes:3})
 assert.equal(gap.missing[mid],1)
 assert(gap.h.every((z,i)=>gap.mask[i]||z===heights[i]))
 const fixture={bin:1,trees:100,shots:100,pass:100}
 const dense=cloud(17,fixture),low=cloud(17,{...fixture,pass:0})
 assert(dense.coverage.every(z=>z===1))
 assert(low.coverage.some(v=>!v))
 assert.deepEqual(dense.ground,cloud(17,{...fixture,trees:170}).ground)
 assert(dense.spread.every((z,i)=>Math.abs(2*z-dense.height[i])<1e-5))
}
console.log(newTopics.length+' live field studies and their numerical checks passed')
