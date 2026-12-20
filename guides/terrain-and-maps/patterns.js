// Pattern generators share a small height grid and stable site coordinates.
// A field of local kernels, a layered fractal and a nearest-site query each
// answer a different question about how the next feature gets positioned.
function patternModel(t){
  const {W,H,N,grid,hash,noise,layers,mix,clamp,at,azimuth,base}=t
  const {sin,cos,PI,abs,sqrt,hypot,floor,max,min,exp,round,atan2,pow}=Math
  const tau=2*PI
  function kernels(mode,seed,p){
    const re=grid(),im=grid(),reference=base(seed,'chain')
    const rad=p.radius??13,sigma2=rad*rad,cut=3*rad
    const [ux,uy]=azimuth(p.angle??45)
    const freq=tau/(p.wave??22)
    for(let n=0;n<p.sites;n++){
      const x=hash(n,3,seed)*W,y=hash(n,5,seed)*H
      const phase=tau*hash(n,7,seed),jitter=(hash(n,2,seed)-.5)*PI*(p.scatter??40)/100
      let dx=ux*cos(jitter)-uy*sin(jitter),dy=ux*sin(jitter)+uy*cos(jitter)
      if(mode==='gullies'){
        // Wave direction crosses the downhill tangent. Pick one normal sign
        // locally so the ridges of the wave follow the slope at this site.
        const u=floor(x),v=floor(y)
        const a=reference[at(u+3,v)]-reference[at(u-3,v)]
        const b=reference[at(u,v+3)]-reference[at(u,v-3)]
        const length=hypot(a,b)
        if(length>1e-8){dx=-b/length;dy=a/length}
      }
      const y1=min(H-1,floor(y+cut)),x1=min(W-1,floor(x+cut))
      for(let v=max(0,floor(y-cut));v<=y1;v++)for(let u=max(0,floor(x-cut));u<=x1;u++){
        const d=(u-x)**2+(v-y)**2
        if(d>cut*cut)continue
        const weight=exp(-.5*d/sigma2),i=v*W+u
        if(mode==='impulses'){
          re[i]+=weight*sin(phase)
        }else{
          const phi=phase+freq*((u-x)*dx+(v-y)*dy)
          re[i]+=weight*cos(phi)
          im[i]+=weight*sin(phi)
        }
      }
    }
    const gain=.24/sqrt(max(.5,p.sites*PI*sigma2/N))
    return re.map((v,i)=>{
      if(mode==='phasor'||mode==='gullies'){
        const norm=hypot(v,im[i]),z=norm<1e-6?0:v/norm
        if(mode==='gullies')return reference[i]-(p.cut/1000)*(.5+.5*z)**2*min(1,norm)
        return .5+.26*z
      }
      return .5+gain*v*(p.amp??100)/100
    })
  }
  // Synthesize a finite sum of random-phase waves directly. The frequencies are
  // log-spaced, so the falloff control is an amplitude rule per doubling.
  function spectrum(seed,p){
    const h=grid()
    let power=0
    for(let j=0;j<p.count;j++){
      const f=2**(j*4/max(1,p.count-1))
      const weight=f**(-p.fall/100),k=tau*f/p.wave
      const a=hash(j,1,seed)*PI,dx=k*cos(a),dy=k*sin(a),phase=tau*hash(j,6,seed)
      power+=weight*weight
      for(let i=0;i<N;i++)h[i]+=weight*sin(dx*(i%W)+dy*floor(i/W)+phase)
    }
    return h.map(z=>.5+.22*z/sqrt(power))
  }
  function multiscale(mode,seed,p){
    const {gain=.53,octaves=5,feedback=1.6}=p
    const [sx,sy]=azimuth(p.angle??0)
    return grid().map((_,i)=>{
      const x=i%W-W/2,y=floor(i/W)-H/2
      let a=(x*(-sy)+y*sx)*p.freq/42+2.123,b=(x*sx+y*sy)*p.freq/42/(p.stretch??1)+1.123
      let z=0,m=1,weight=0,local=1,product=1
      for(let j=0;j<octaves;j++){
        const n=noise(a,b,seed+j*101,true),signed=2*n-1
        let value=n
        if(mode==='fold'){
          const u=n*(p.folds??2)
          value=1-abs(u-2*floor(u/2)-1)
        }
        if(mode==='multiply'){
          product*=max(.05,1+signed*m*(p.modulation/100))
        }else if(mode==='hybrid'){
          const amp=max(0,n+p.offset/100)
          z+=amp*m*local
          local=clamp(local*feedback*amp)
        }else if(mode==='ridgeLoop'){
          const crest=max(0,p.offset/100-abs(signed))**2*local
          z+=crest*m
          local=clamp(crest*feedback)
        }else if(mode==='weighted'){
          z+=signed*m*local
          local*=mix(1,clamp(n),p.weight/100)
        }else z+=value*m
        weight+=m
        const ax=2*a,by=2*b
        a=ax+17.1;b=by-8.3
        if(mode==='rotate'){
          const c=cos(p.spin*PI/180),s=sin(p.spin*PI/180)
          a=c*ax-s*by+17.1;b=s*ax+c*by-8.3
        }
        m*=gain
      }
      if(mode==='multiply')return .5+.4*(product-1)
      if(mode==='weighted')return .5+.5*z/weight
      return z/weight
    })
  }
  function warp(mode,seed,p){
    const k=p.rate/100
    // A rotated central difference of a scalar noise field provides a 2D
    // divergence-free displacement velocity under the same central stencil.
    return grid().map((_,i)=>{
      const x=i%W/42+3.7,y=floor(i/W)/42+1.23
      let u=x,v=y,mag=p.strength/100,f=k
      if(mode==='curl'){
        const d=.02
        const scalar=(a,b)=>noise(a,b,seed+21,true)
        u+=mag*(scalar(k*x,k*y+d)-scalar(k*x,k*y-d))/(2*d)
        v-=mag*(scalar(k*x+d,k*y)-scalar(k*x-d,k*y))/(2*d)
      }else for(let j=0;j<p.octaves;j++){
        const a=f*(mode==='cascade'?u:x),b=f*(mode==='cascade'?v:y)
        u+=mag*(noise(a,b,seed+21+j*73)-.5)
        v+=mag*(noise(a,b,seed+55+j*73)-.5)
        f*=2;mag*=.5
      }
      return layers(u,v,seed,mode==='curl'?p.octaves:4,.5,2.1,'ridge')
    })
  }
  // Deterministic jittered sites. No wrap or ghost copies outside the tile.
  function sites(seed,p){
    const a=[],cols=p.cols,rows=round(cols*H/W)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=(i+.5+(hash(i,j,seed)-.5)*p.jitter/100)*W/cols
      const y=(j+.5+(hash(i,j,seed+84)-.5)*p.jitter/100)*H/rows
      const r=hash(i,j,seed+29)*(p.weight??0)*W/cols/100
      a.push({x,y,r,id:a.length})
    }
    return a
  }
  function cellQueries(mode,seed,p){
    const points=sites(seed,p),spacing=W/p.cols
    const territory=mode==='additive'||mode==='power'||mode==='voronoi'
    const metric=['taxicab','chess','euclidean','minkowski'].includes(mode)
    const radius=mode==='disks'?points.map(a=>{
      let r=Infinity
      for(const b of points)if(a!==b)r=min(r,hypot(a.x-b.x,a.y-b.y)/2)
      return r
    }):null
    const inverse=mode==='bisector'?points.map(v=>points.map(z=>z===v?0:.5/hypot(v.x-z.x,v.y-z.y))):null
    const h=grid(),owner=new Int32Array(N)
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W)
      let best=Infinity,second=Infinity,tag=0
      for(let j=0;j<points.length;j++){
        const v=points[j],u=abs(x-v.x),w=abs(y-v.y),d2=u*u+w*w
        let d=d2
        if(mode==='additive')d=sqrt(d2)-v.r
        if(mode==='power')d=d2-v.r*v.r
        if(mode==='taxicab')d=u+w
        if(mode==='chess')d=max(u,w)
        if(mode==='minkowski')d=pow(u,p.norm)+pow(w,p.norm)
        if(d<best){second=best;best=d;tag=j}
        else if(d<second)second=d
      }
      owner[i]=tag
      if(territory){
        h[i]=.08+.84*hash(tag,47,seed)
        continue
      }
      if(metric){
        const d=mode==='minkowski'?pow(best,1/p.norm):mode==='euclidean'?sqrt(best):best
        h[i]=clamp(d/p.limit)
        continue
      }
      const d1=sqrt(best),d2=sqrt(second)
      if(mode==='bisector'){
        const v=points[tag]
        let gap=Infinity
        for(const z of points)if(z!==v){
          // Distance from the sample to the perpendicular bisector of v and z.
          const q=((x-z.x)**2+(y-z.y)**2-best)*inverse[tag][z.id]
          gap=min(gap,q)
        }
        h[i]=.29+.56*exp(-gap/p.width)
      }else if(mode==='cellGap')h[i]=.29+.56*exp(-(d2-d1)/p.width)
      else if(mode==='disks')h[i]=.19+.57*sqrt(max(0,1-(d1/(radius[tag]*p.fill/100))**2))
      else h[i]=.13+.7*clamp((mode==='runner'?d2:d1)/spacing*p.amp/100)
    }
    const dots=points.map(v=>[floor(v.y)*W+floor(v.x),'#fff7dd',5])
    if(territory){
      const map=h.slice()
      for(let i=0;i<N;i++)if(i%W&&owner[i]!==owner[i-1]||i>=W&&owner[i]!==owner[i-W])map[i]=0
      return {h:base(seed,'river'),map,palette:'cycle',strength:.52,points:dots,owner}
    }
    if(metric)return {h:base(seed,'river'),map:h,palette:'heat',strength:.16,points:dots}
    return {h}
  }
  function scene(mode,seed,p){
    switch(mode){
      case 'impulses':case 'gabor':case 'phasor':case 'gullies':return {h:kernels(mode,seed,p)}
      case 'spectrum':return {h:spectrum(seed,p)}
      case 'base':return {h:base(seed,'chain')}
      case 'fold':case 'rotate':case 'stretch':case 'multiply':case 'hybrid':case 'ridgeLoop':case 'weighted':case 'plain':
        return {h:multiscale(mode,seed,p)}
      case 'cascade':case 'parallel':case 'curl':return {h:warp(mode,seed,p)}
      default:return cellQueries(mode,seed,p)
    }
  }
  return {scene,kernels,spectrum,multiscale,warp,sites,cellQueries}
}
