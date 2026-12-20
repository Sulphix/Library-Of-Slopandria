// Flow paths in a finite tile. Border cells are outlets. A small positive
// increment in the existing priority flood orders flats without making cycles.
function drainageModel(t){
  const {W,H,N,base,hash,clamp,memo,grid,drain,distance,mix}=t
  const {abs,atan2,PI,min,max,floor,round,hypot,sqrt,exp,log,log1p,pow}=Math
  const edge=[1,W+1,W,W-1,-1,-W-1,-W,1-W]
  function basin(seed,p,cardinal=false){
    const tilt=p.tilt??0,burn=p.burn??0,width=p.width??3,soft=p.soften??0
    return memo([p.landform||'river',seed,cardinal,tilt,burn,width,soft].join(':'),()=>{
      const river=base(seed,p.landform||'river'),surface=soft?t.average(river,soft):river
      const raw=surface.map((z,i)=>{
        const x=i%W,y=floor(i/W)/H
        const d=(x-W*(.55+.103*Math.sin(y*7+seed*.8)))/width
        return z+tilt/100*(x/W-.5)-burn/100*max(0,1-abs(d))
      })
      const h=raw.slice()
      return {h,raw,...drain(h,true,cardinal)}
    })
  }
  // Test all eight triangular facets. First check their boundary rays. An
  // interior optimum is only possible when the gradient falls inside a facet.
  function facets(h,i){
    let a=-1,b=-1,share=0,slope=0
    for(let k=0;k<8;k++){
      const j=i+edge[k],m=(h[i]-h[j])*(k&1?Math.SQRT1_2:1)
      if(m>slope){a=j;b=-1;share=0;slope=m}
    }
    for(let k=0;k<8;k+=2){
      const j=i+edge[k],u=h[i]-h[j]
      if(u<=0)continue
      for(let d=-1;d<=1;d+=2){
        const l=i+edge[(k+d+8)&7],v=h[j]-h[l]
        if(v<=0||v>=u)continue
        const m=sqrt(u*u+v*v)
        if(m>slope){a=j;b=l;share=atan2(v,u)*4/PI;slope=m}
      }
    }
    return {a,b,share,slope}
  }
  function distribute(g,method,seed,p={}){
    const {h,next,order}=g
    const a=new Float64Array(N).fill(1),weights=new Float64Array(8)
    for(let k=order.length-1;k>=0;k--){
      const i=order[k],j=next[i]
      if(j<0)continue
      if(method==='dinfinity'){
        const f=facets(h,i)
        a[f.a]+=a[i]*(1-f.share)
        if(f.b!==-1)a[f.b]+=a[i]*f.share
      }else{
        let total=0
        for(let n=0;n<8;n++){
          const slope=max(0,h[i]-h[i+edge[n]])*(n&1?Math.SQRT1_2:1)
          weights[n]=pow(slope,p.exponent??1)
          total+=weights[n]
        }
        if(method==='rho'){
          let r=hash(i,seed,p.draw)*total,chosen=j
          for(let n=0;n<8;n++){
            r-=weights[n]
            if(r<0){chosen=i+edge[n];break}
          }
          a[chosen]+=a[i]
        }else for(let n=0;n<8;n++){
          if(weights[n])a[i+edge[n]]+=a[i]*weights[n]/total
        }
      }
    }
    return a
  }
  // Material balances. Each site emits its own load exactly once.
  function transfer(g,p){
    const {next,order}=g
    const incoming=new Float64Array(N),trapped=new Float64Array(N)
    const released=new Float64Array(N)
    let input=0,stored=0,exported=0
    for(let k=order.length-1;k>=0;k--){
      const i=order[k],j=next[i]
      const dx=i%W-(p.east??50)*(W-1)/100,dy=floor(i/W)-(p.south??38)*(H-1)/100
      const amount=p.spread?exp(-(dx*dx+dy*dy)/(2*p.spread*p.spread)):1
      input+=amount;incoming[i]+=amount
      const remain=j===-1?1:pow(1-(p.loss??0)/100,distance(i,j))
      released[i]=min(p.capacity??Infinity,incoming[i]*remain)
      trapped[i]=incoming[i]-released[i]
      stored+=trapped[i]
      if(j===-1)exported+=released[i]
      else incoming[j]+=released[i]
    }
    return {incoming,trapped,released,input,stored,exported}
  }
  function hierarchy(g,threshold){
    const {order,next,acc}=g,n=next.length
    const shreve=new Int32Array(n),hack=new Int32Array(n),links=new Int32Array(n),inlets=new Uint8Array(n)
    const lead=new Int32Array(n).fill(-1)
    for(let k=order.length-1;k>=0;k--){
      const i=order[k],j=next[i]
      if(acc[i]<threshold)continue
      if(!shreve[i])shreve[i]=1
      if(j<0)continue
      shreve[j]+=shreve[i];inlets[j]++
      if(lead[j]===-1||acc[i]>acc[lead[j]])lead[j]=i
    }
    for(const i of order){
      const j=next[i]
      if(acc[i]<threshold)continue
      links[i]=j===-1?1:links[j]+(inlets[j]>1)
      hack[i]=j===-1?1:hack[j]+(lead[j]!==i)
    }
    return {shreve,hack,links,inlets}
  }
  function along(g,threshold){
    const {order,next,h,acc}=g
    const length=grid(),distanceTo=grid(NaN),drop=grid(NaN),longest=grid()
    for(const i of order){
      const j=next[i]
      if(j>=0)length[i]=length[j]+distance(i,j)
      if(acc[i]>=threshold){distanceTo[i]=drop[i]=0;continue}
      if(j>=0){
        distanceTo[i]=distanceTo[j]+distance(i,j)
        drop[i]=drop[j]+h[i]-h[j]
      }
    }
    for(let k=order.length-1;k>=0;k--){
      const i=order[k],j=next[i]
      if(j>=0)longest[j]=max(longest[j],longest[i]+distance(i,j))
    }
    return {length,distanceTo,drop,longest}
  }
  function catchment(g,x,y,radius){
    const {order,next,acc}=g
    let outlet=y*W+x
    for(let v=max(0,y-radius);v<=min(H-1,y+radius);v++)for(let u=max(0,x-radius);u<=min(W-1,x+radius);u++){
      const i=v*W+u
      if((u-x)**2+(v-y)**2<=radius**2&&acc[i]>acc[outlet])outlet=i
    }
    const mask=new Uint8Array(N)
    for(const i of order)mask[i]=+(i===outlet||mask[next[i]]===1)
    return {outlet,mask}
  }
  // Fill a level connected set from a selected source or from every edge.
  function pool(h,level,seed,eight){
    const queue=new Int32Array(N),wet=new Uint8Array(N)
    let n=0
    function add(i){if(!wet[i]&&h[i]<level){queue[n++]=i;wet[i]=1}}
    if(seed!=null)add(seed)
    else for(let i=0;i<N;i++)if(i%W===0||i%W===W-1||i<W||i>=N-W)add(i)
    for(let k=0;k<n;k++){
      const i=queue[k]
      for(let d=0;d<8;d+=eight?1:2){
        const j=i+edge[d]
        if(j>=0&&j<N&&abs(i%W-j%W)<=1)add(j)
      }
    }
    return wet
  }
  function paintedWater(mode,seed,p){
    const level=p.stage/100
    const h=base(seed,'chain').map((v,i)=>{
      const x=(i%W)/W,y=floor(i/W)/H
      const basin=hypot((x-.59)/.35,(y-.46)/.40)
      return .23+.26*v+.13*exp(-((basin-1)**2)*44)-.19*exp(-1.3*basin*basin)
        -p.gap/100*exp(-(((x-.94)/.044)**2+((y-.46)/.065)**2))
    })
    let index=0
    for(let i=1;i<N;i++)if(h[i]<h[index])index=i
    const wet=mode==='bathtub'?h.map(v=>+(v<level)):pool(h,level,mode==='lake'?index:null,true)
    return {h,map:h.map((z,i)=>wet[i] ? .32+(level-z)*p.depth/24:NaN),palette:'water',
      points:mode==='lake'?[[index]]:[]}
  }
  function scene(mode,seed,p){
    if(['bathtub','seaReach','lake'].includes(mode))return paintedWater(mode,seed,p)
    const g=basin(seed,mode==='fillDepth'?{...p,landform:'chain'}:p,mode==='d4'),{h,raw,acc,next}=g
    const logFlow=a=>({h,map:a.map(z=>log1p(z)/log1p(p.cap??600)),palette:'water'})
    if(['d4','d8','burn'].includes(mode))return logFlow(acc)
    if(['dinfinity','freeman','rho'].includes(mode))return logFlow(distribute(g,mode,seed,p))
    if(mode==='rainInput'||mode==='decay'||mode==='supply'){
      const model=transfer(g,p)
      if(mode==='supply')return {h,map:model.trapped.map(z=>log1p(z)/log1p(p.cap)),palette:'heat'}
      return logFlow(model.incoming)
    }
    if(mode==='fillDepth'){
      return {h:raw,map:h.map((z,i)=>z-raw[i]>p.minimum/1000 ? .25+(z-raw[i])*p.depth/12:NaN),palette:'water'}
    }
    if(mode==='pour'){
      const x=round(p.east*(W-1)/100),y=round(p.south*(H-1)/100)
      const found=catchment(g,x,y,p.snap)
      return {h,map:acc.map((v,i)=>found.mask[i] ? .57+log1p(v)/23:log1p(v)/26),
        palette:'basin',points:[[W*y+x,'#ffb05b',14],[found.outlet,'#fff9df',6]]}
    }
    if(mode==='wetness'||mode==='power'||mode==='gradient'){
      const map=grid(NaN)
      for(let i=0;i<N;i++){
        const j=next[i]
        if(j<0)continue
        const s=(h[i]-h[j])*p.z/distance(i,j)
        if(mode==='gradient'){
          if(acc[i]>=p.head)map[i]=s/p.high
        }else if(mode==='power')map[i]=log1p(acc[i]*s)/log1p(p.cap)
        else map[i]=log(acc[i]/max(s,p.floor/1000))/p.high
      }
      return {h,map,palette:mode==='wetness'?'water':'heat'}
    }
    if(['length','longest','drop','distanceTo'].includes(mode)){
      const a=along(g,p.head??1)[mode]
      const map=a.map(z=>pow(z/p.high,p.gamma/100))
      return {h,map,palette:'heat'}
    }
    const data=hierarchy(g,p.head)
    const map=mode==='strahler'?t.streamRanks(g,p.head):data[mode]
    const line=mode==='hack'||mode==='links'?z=>1-clamp((z-1)/p.ceiling):z=>clamp(log(z)/log(p.ceiling))
    function trace(ctx){
      const ramp=['#87e2eb','#36c3d4','#109aca','#166ab0','#163b77','#122950']
      ctx.lineCap='round'
      for(let k=g.order.length-1;k>=0;k--){
        const i=g.order[k],j=next[i]
        if(!map[i]||j<0)continue
        const q=line(map[i])
        ctx.strokeStyle=ramp[round(q*5)]
        ctx.lineWidth=p.stroke/100*(1.9+5.8*q)
        ctx.beginPath();ctx.moveTo(i%W*4+2,floor(i/W)*4+2);ctx.lineTo(j%W*4+2,floor(j/W)*4+2);ctx.stroke()
      }
    }
    return {h,trace}
  }
  return {scene,basin,facets,distribute,transfer,hierarchy,along,pool,catchment}
}
