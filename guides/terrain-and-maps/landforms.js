// Differential geometry, local horizon measurements and height filters.
// Use the same height unit on both map axes during all curvature operations.
function landformModel(t){
  const {W,H,N,base,hash,clamp,memo,grid,mix,at,valid,average,azimuth}=t
  const {abs,atan,atan2,PI,min,max,floor,round,hypot,sqrt,sin,cos,exp,ceil}=Math
  // Return signed quantities before applying any color mapping. Upward surface
  // normal and positive bowl convention. Border samples use the nearest edge.
  function derivative(h,mode,p={}){
    const out=grid(),d=p.step??1,z=p.z??35,s=z/(2*d),q=z/(d*d)
    const [sunX,sunY]=azimuth(p.azimuth??315),theta=(p.alt??35)*PI/180
    const light=sin(theta),lateral=cos(theta)
    const lights=mode==='single'?[[sunX,sunY]]:mode==='multi'?Array.from({length:p.lights},(_,k)=>
      azimuth(p.azimuth+(k-(p.lights-1)/2)*p.span/max(p.lights-1,1))):null
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W)
      const w=h[at(x-d,y)],e=h[at(x+d,y)],n=h[at(x,y-d)],b=h[at(x,y+d)]
      const nw=h[at(x-d,y-d)],ne=h[at(x+d,y-d)],sw=h[at(x-d,y+d)],se=h[at(x+d,y+d)]
      let a=(e-w)*s,c=(b-n)*s
      if(mode==='horn'){
        a=(ne+2*e+se-nw-2*w-sw)*s/4
        c=(se+2*b+sw-ne-2*n-nw)*s/4
      }
      const sq=a*a+c*c,den=sqrt(1+sq)
      if(mode==='horn'||mode==='center'){out[i]=atan(sqrt(sq))*180/PI;continue}
      if(mode==='aspect'){out[i]=sq>0?(atan2(-a,c)*180/PI+360)%360:NaN;continue}
      if(mode==='align'){out[i]=sq>0?(-a*sunX-c*sunY)/sqrt(sq):0;continue}
      if(mode==='single'||mode==='multi'){
        let v=0
        for(const [sx,sy] of lights){
          v+=max(0,(light-lateral*(a*sx+c*sy))/den)
        }
        out[i]=v/lights.length
        continue
      }
      const r=(e+w-2*h[i])*q,u=(n+b-2*h[i])*q,v=(se+nw-ne-sw)*q/4
      if(mode==='laplace')out[i]=r+u
      else if(mode==='gaussCurve')out[i]=(r*u-v*v)/((1+sq)**2)
      else if(mode==='meanCurve')out[i]=((1+c*c)*r-2*a*c*v+(1+a*a)*u)/(2*(1+sq)*den)
      else if(sq<1e-14)out[i]=NaN
      else if(mode==='profile')out[i]=(a*a*r+2*a*c*v+c*c*u)/(sq*den**3)
      else out[i]=(c*c*r-2*a*c*v+a*a*u)/(sq*(mode==='plan'?sqrt(sq):den))
    }
    return out
  }
  function vectorRuggedness(h,p){
    const vx=grid(),vy=grid(),vz=grid(),d=p.step
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W)
      const a=p.z*(h[at(x-d,y)]-h[at(x+d,y)])/(2*d)
      const b=p.z*(h[at(x,y-d)]-h[at(x,y+d)])/(2*d)
      vz[i]=1/sqrt(1+a*a+b*b);vx[i]=a*vz[i];vy[i]=b*vz[i]
    }
    const x=average(vx,p.radius),y=average(vy,p.radius),z=average(vz,p.radius)
    return z.map((v,i)=>max(0,1-sqrt(x[i]**2+y[i]**2+v*v)))
  }
  function variance(h,r){
    const mean=average(h,r),second=average(h.map(z=>z*z),r)
    return {mean,sd:second.map((v,i)=>sqrt(max(0,v-mean[i]*mean[i])))}
  }
  // Directions exactly aligned with cardinal and diagonal grid rays. For a flat
  // patch both angle means are 90 degrees. Negative horizons are kept.
  function horizons(h,p){
    const pos=grid(),neg=grid(),up=grid(),down=grid()
    const dirs=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]
    const rad=p.radius,skip=p.skip??0,scale=p.z,cutoff=p.angle??2
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W)
      let count=0,a=0,b=0
      for(const [dx,dy] of dirs){
        const len=dx&&dy?Math.SQRT2:1,step=dy*W+dx,d0=floor(skip/len)+1
        let hi=-Infinity,lo=Infinity
        for(let d=d0;d*len<=rad;d++){
          if(!valid(x+d*dx,y+d*dy))break
          const slope=(h[i+d*step]-h[i])*scale/(len*d)
          hi=max(hi,slope);lo=min(lo,slope)
        }
        if(hi===-Infinity)continue
        const zenith=90-atan(hi)*180/PI,nadir=90+atan(lo)*180/PI
        a+=zenith;b+=nadir;count++
        if(nadir-zenith>cutoff)up[i]++
        if(zenith-nadir>cutoff)down[i]++
      }
      pos[i]=count?a/count:NaN;neg[i]=count?b/count:NaN
      // Do not infer a full ternary pattern where a ray was unavailable.
      if(count<8)up[i]=down[i]=NaN
    }
    return {pos,neg,up,down}
  }
  // Separable Gaussian and square extrema. The second pass reads the frozen
  // output of the first, so traversing the map in reverse yields the same DEM.
  function axial(h,r,mode,sigma){
    const weights=mode==='gaussian'?Array.from({length:2*r+1},(_,i)=>exp(-((i-r)**2)/(2*sigma*sigma))):null
    let a=h
    for(const dir of [1,W]){
      const target=grid()
      for(let i=0;i<N;i++){
        const x=dir===1?i%W:floor(i/W),last=dir===1?W-1:H-1
        const first=max(-r,-x),stop=min(r,last-x)
        let v=weights?0:a[i],w=0
        for(let d=first;d<=stop;d++){
          const z=a[i+d*dir]
          if(weights){v+=z*weights[d+r];w+=weights[d+r]}
          else v=mode==='min'?min(v,z):max(v,z)
        }
        target[i]=weights?v/w:v
      }
      a=target
    }
    return a
  }
  function bilateral(h,r,delta){
    const out=grid(),kernel=[],f=1/(2*delta*delta),sigma=max(.75,r/2)
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      kernel.push([dx,dy,dx+W*dy,exp(-(dx*dx+dy*dy)/(2*sigma*sigma))])
    }
    for(let i=0;i<N;i++){
      const x=i%W,y=floor(i/W)
      let v=0,w=0
      for(const [dx,dy,step,k] of kernel){
        if(!valid(x+dx,y+dy))continue
        const z=h[i+step],weight=k*exp(-((z-h[i])**2)*f)
        v+=weight*z;w+=weight
      }
      out[i]=v/w
    }
    return out
  }
  function shape(h,mode,r){
    const lo=a=>axial(a,r,'min'),hi=a=>axial(a,r,'max')
    if(mode==='dilate')return hi(h)
    if(mode==='open'||mode==='white'){
      const cleaned=hi(lo(h))
      return mode==='open'?cleaned:cleaned.map((z,i)=>h[i]-z)
    }
    const cleaned=lo(hi(h))
    return mode==='close'?cleaned:cleaned.map((z,i)=>z-h[i])
  }
  function scene(mode,seed,p){
    const original=base(seed,'chain'),h=p.soften?average(original,p.soften):original
    const change=map=>({h,map,palette:'change',strength:.13})
    if(mode==='relief')return {h}
    if(['open','close','dilate','white','black','bilateral','smooth','sharp'].includes(mode)){
      const a=p.speck?h.map((z,i)=>z+(hash(i,10,seed)-.5)*p.speck/100):h
      const filtered=mode==='smooth'||mode==='sharp'?axial(a,p.radius,'gaussian',p.sigma):
        mode==='bilateral'?bilateral(a,p.radius,p.delta/1000):shape(a,mode,p.radius)
      if(mode==='white'||mode==='black')return {h:a,map:filtered.map(z=>z*1000/p.high),palette:'ice',strength:.2}
      const strength=mode==='sharp'?-p.amount/100:p.amount/100
      return {h:a.map((z,i)=>mix(z,filtered[i],strength))}
    }
    if(['pos','neg','pattern','neighborBalance'].includes(mode)){
      const data=horizons(h,p)
      if(mode==='pattern')return {h,map:data.up.map((z,i)=>(8-z-data.down[i])/8),palette:'heat'}
      if(mode==='neighborBalance')return change(data.down.map((z,i)=>.5+(z-data.up[i])/16))
      return change(data[mode].map(z=>.5+.5*(z-90)/p.scale))
    }
    if(mode==='vrm')return {h,map:vectorRuggedness(h,p).map(v=>v*3.5),palette:'heat'}
    if(mode==='dev'||mode==='dispersion'){
      const data=variance(h,p.radius)
      if(mode==='dev')return change(h.map((z,i)=>.5+.5*(z-data.mean[i])/max(p.floor/1000,data.sd[i])/p.scale))
      return {h,map:data.sd.map(v=>powTone(v*1000/p.high,p.gamma))}
    }
    const d=derivative(h,mode,p)
    if(mode==='aspect')return {h,map:d.map(z=>(z+p.rotate)%360/360),palette:'cycle',strength:.12}
    if(mode==='align')return change(d.map(z=>.5+.5*z))
    if(mode==='single'||mode==='multi')return {h,map:d,palette:'ink',strength:0,texture:0}
    if(mode==='horn'||mode==='center')return {h,map:d.map(z=>z/p.high),palette:'heat'}
    return change(d.map(z=>.5+.5*z/p.high))
  }
  const powTone=(n,g)=>Math.pow(n,g/100)
  return {scene,derivative,vectorRuggedness,variance,horizons,axial,bilateral,shape}
}
