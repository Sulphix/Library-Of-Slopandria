function terrainEngine(W=480,H=324){
 // Original software-rendered terrain. One simulation sample per 2 × 2 display pixels.
 // Rendering functions use the same seed on both sides unless seed is the lesson.
 const area=W*H
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
 const mix=(a,b,t)=>a+(b-a)*t
 const smooth=x=>x*x*(3-2*x)
 const {min,max,abs,sqrt,floor,sin,cos,exp,PI,hypot}=Math
 function hash(x,y,s){
  let h=Math.imul(x,1597334677)^Math.imul(y,3812015801)^Math.imul(s,747796405)
  h=Math.imul(h^h>>>16,0x7feb352d)
  h=Math.imul(h^h>>>15,0x846ca68b)
  return ((h^h>>>16)>>>0)/4294967296
 }
 function random(s){let k=0;return ()=>hash(++k,9,s)}
 const slopes=Array.from({length:32},(_,i)=>[cos(i*PI/16),sin(i*PI/16)])
 function noise(x,y,s,gradient=false,angle=0,interp=1){
  const u=floor(x),v=floor(y),a=x-u,b=y-v
  function at(i,j){
    const t=hash(u+i,v+j,s)
    if(!gradient)return t
    const g=slopes[(floor(t*32)+angle)&31]
    return .5+.85*(g[0]*(a-i)+g[1]*(b-j))
  }
  const fade=t=>mix(t,t*t*t*(t*(6*t-15)+10),interp)
  return mix(mix(at(0,0),at(1,0),fade(a)),mix(at(0,1),at(1,1),fade(a)),fade(b))
 }
 function layers(x,y,s,n=6,g=.52,l=2.06,mode='plain'){
  let total=0,a=1,weight=0
  for(let k=0;k<n;k++){
    let t=noise(x,y,s+31*k,mode==='gradient')
    if(mode==='ridge')t=1-abs(2*t-1)
    if(mode==='billow')t=abs(2*t-1)
    total+=a*t;weight+=a;a*=g;x=x*l+17.1;y=y*l-8.3
  }
  return total/weight
 }
 function distances(x,y,s){
  let a=10,b=10
  for(let i=floor(x)-1;i<=floor(x)+1;i++)for(let j=floor(y)-1;j<=floor(y)+1;j++){
   const d=(i+hash(i,j,s)-x)**2+(j+hash(i,j,s+42)-y)**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  return [sqrt(a),sqrt(b)]
 }
 function planetHeight(lon,lat,s,scale){
  let x=cos(lat)*cos(lon)*scale,y=cos(lat)*sin(lon)*scale,z=sin(lat)*scale
  let height=0
  for(let k=0;k<6;k++){
    const j=floor(z),seed=s+719*k
    height+=mix(noise(x,y,seed+j),noise(x,y,seed+j+1),smooth(z-j))*2**(-k-1)
    x*=2;y*=2;z*=2
  }
  return height
 }
 function specialBase(type,s,h,p){
  const r=random(s)
  if(type==='fault'||type==='fewfault'){
    for(let k=0;k<(type==='fault'?(p.cuts??120):12);k++){
      const angle=r()*PI*2,dx=cos(angle),dy=sin(angle),level=r()*W*.82-W*.41
      for(let i=0;i<area;i++)if((i%W-W/2)*dx+(floor(i/W)-H/2)*dy>level)h[i]+=1/(1+k*(p.decay??.047))
    }
    let lo=Infinity,hi=-Infinity
    for(const z of h){lo=min(z,lo);hi=max(z,hi)}
    return h.map(z=>.12+.78*(z-lo)/max(1e-6,hi-lo))
  }
  const w=120,b=81,grid=new Float32Array(w*b).fill(.42),fixed=new Uint8Array(w*b)
  for(let y=0;y<b;y++)for(const [x,z] of [[floor(32+11*sin(y/16+s)),p.ridgeHeight??.94],[floor(85+9*cos(y/9+s)),.12]]){
     grid[y*w+x]=z;fixed[y*w+x]=1
  }
  if(type==='diffuse')for(let k=0;k<(p.rounds??1200);k++)for(let i=0;i<grid.length;i++)if(!fixed[i]){
    grid[i]=(grid[i%w?i-1:i]+grid[i%w===w-1?i:i+1]+(grid[i-w]??grid[i])+(grid[i+w]??grid[i]))*.25
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=floor(y/4)*w+floor(x/4),j=i%w===w-1?i:i+1
    const lerpRow=k=>mix(grid[i+k],grid[j+k],x%4/4)
    h[y*W+x]=mix(lerpRow(0),lerpRow(i+w>=grid.length?0:w),y%4/4)
  }
  return h
 }
 function base(type,s,p={}){
  const h=new Float32Array(area)
  if(['fault','fewfault','sketch','diffuse'].includes(type))return specialBase(type,s,h,p)
  const step=p.preview?2:1,rotation=(p.direction??0)*PI/180
  const freq=p.frequency??(type==='fine'?2.7:type==='broad'?.47:1)
  const wx=(p.spacing??1)*(8*cos(rotation)-4*sin(rotation)),wy=(p.spacing??1)*(4*cos(rotation)+8*sin(rotation))
  const island=['isle','shore','basin','shelf','sea','bay','land','edge'].includes(type)
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
    const i=y*W+x
    const u=x/W,v=y/H
    let a=6*u+2.123,b=4*v+1.123
    if(['warp','fold','chain','uplift','isle','shore','land','shelf','bay','sea','edge','basin','rift','dunes','river'].includes(type)){
      const warp=p.warp??1.36,rate=p.warpRate??.6
      a+=warp*(layers(a*rate,b*rate,s+1,3)-.5)
      b+=warp*(layers(a*rate,b*rate,s+2,3)-.5)
    }
    let z
    if(type==='sphere')z=planetHeight(x/(W-1)*2*PI-PI,y/(H-1)*PI-PI/2,s,p.planetScale??3)
    else if(type==='valley'||type==='trough'){
      const d=abs(u-.5+.06*sin(v*6+s))
      z=.15+.64*clamp(type==='valley'?d*3.1:(d*3.3*100/(p.valleyWidth??100))**(p.profile??2.4))+.19*(layers(a,b,s,4)-.5)
    }else if(type==='white')z=hash(x,y,s)
    else if(type==='cells'||type==='plates'){
      const [d,e]=distances(a,b,s)
      z=type==='cells'?1-clamp(d):.16+.58*exp(-6*(e-d)*100/(p.border??100))+(p.edgeNoise??.24)*layers(a,b,s,4)
    }else if(type==='dunes')z=.3+.3*(.5+.5*cos(a*wx+b*wy))**1.6+.17*layers(a,b,s,4)
    else if(type==='river'){
      const line=.47+.117*sin(v*8+s)+.048*sin(17*v+s*.75)
      z=.12+.34*(1-v)+.74*abs(u-line)+.18*layers(a,b,s,5)
    }else{
      const mode=['ridge','warp','fold','chain','uplift','rift'].includes(type)?'ridge':type
      const n=p.octaves??6,g=p.gain??(type==='grain'?.77:.52),l=p.ratio??(type==='gap'?3.25:2.06)
      if(type==='single')z=noise(a*freq,b*freq,s,false,0,(p.interp??100)/100)
      else if(type==='gradient')z=mix(noise(a,b,s),noise(a,b,s,true,(p.angle??0)/11.25),(p.gradientMix??100)/100)
      else{
        z=layers(a*freq,b*freq,s,n,g,l,mode)
        if(p.fold<100)z=mix(layers(a*freq,b*freq,s,n,g,l),z,p.fold/100)
      }
      if(type==='fold'||type==='chain'||type==='uplift'||type==='rift'){
        const axis=u-.5+.13*sin(v*5+.68)+.046*sin(v*12+s)
        const f=exp(-axis*axis*26*(100/(p.spread??100))**2)
        z=.09+.26*layers(a,b,s+3,4)+z*(type==='fold'?.42:.97*f*(p.belt??100)/100)
        if(type==='rift')z-=(p.depth??.58)*exp(-axis*axis*360*(100/(p.riftWidth??100))**2)
        if(type==='uplift')z+=(p.lift??.14)*exp(-axis*axis*26*(100/(p.liftWidth??100))**2)
      }
      if(island){
        const r=hypot((u-.5)*1.81,(v-.5)*1.92)
        if(type!=='land')z+=.32-(p.falloff??.8)*r**(p.shape??1.65)
        if(type==='bay')z-=(p.depth??.32)*exp(-((v-.52)**2)*70*(100/(p.bayWidth??100))**2)*clamp(u*3-1)
      }
    }
    h[i]=z
  }
  if(step===2)for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
    const i=y*W+x,j=x+2<W?i+2:i,b=y+2<H?2*W:0
    h[i+1]=(h[i]+h[j])*.5
    h[i+W]=(h[i]+h[i+b])*.5
    h[i+W+1]=(h[i]+h[j]+h[i+b]+h[j+b])*.25
  }
  return h
 }
 const neighbors=[-1,1,-W,W,-W-1,-W+1,W-1,W+1]
 function thermal(h,n=14,tolerance=.009){
  for(let k=0;k<n;k++){
    const delta=new Float32Array(area)
    for(let i=W+1;i<area-W-1;i++){
      if(i%W===0||i%W===W-1)continue
      for(const j of [1,W]){
        const diff=h[i]-h[i+j],move=.21*Math.sign(diff)*max(0,abs(diff)-tolerance)
        delta[i]-=move;delta[i+j]+=move
      }
    }
    for(let i=0;i<area;i++)h[i]+=delta[i]
  }
 }
 // Priority flood also supplies a strictly ordered downhill parent on flats.
 function drain(h,fill=true,orthogonal=false){
  const steps=orthogonal?neighbors.slice(0,4):neighbors
  const order=[],seen=new Uint8Array(area),heap=[],next=new Int32Array(area).fill(-1)
  function push(i){
    if(seen[i])return
    seen[i]=1
    let k=heap.length
    while(k&&h[heap[(k-1)>>1]]>h[i]){heap[k]=heap[(k-1)>>1];k=(k-1)>>1}
    heap[k]=i
  }
  for(let x=0;x<W;x++){push(x);push(area-W+x)}
  for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}
  while(heap.length){
    const i=heap[0],last=heap.pop()
    if(heap.length){
      let k=0
      while(2*k+1<heap.length){
        let j=k*2+1
        if(j+1<heap.length&&h[heap[j+1]]<h[heap[j]])j++
        if(h[heap[j]]>=h[last])break
        heap[k]=heap[j];k=j
      }
      heap[k]=last
    }
    order.push(i)
    const x=i%W
    for(const d of steps){
      const j=i+d
      if(j<0||j>=area||seen[j]||abs(j%W-x)>1)continue
      if(fill&&h[j]<=h[i]){h[j]=h[i]+.000001;next[j]=i}
      push(j)
    }
  }
  if(!fill)order.sort((a,b)=>h[a]-h[b])
  const acc=new Float32Array(area).fill(1),outlet=new Int32Array(area)
  for(let k=0;k<order.length;k++){
    const i=order[k],x=i%W
    let slope=0
    if(x&&x<W-1&&i>=W&&i<area-W)for(let a=0;a<steps.length;a++){
      const j=i+neighbors[a],g=(h[i]-h[j])*(a<4?1:.7071)
      if(g>slope){slope=g;next[i]=j}
    }
    outlet[i]=next[i]<0?i:outlet[next[i]]
  }
  for(let k=order.length-1;k>=0;k--){
    const i=order[k];if(next[i]>=0)acc[next[i]]+=acc[i]
  }
  return {acc,outlet,next,order}
 }
 // Traverse the drainage tree from the headwaters downstream. Multiple
 // tributaries tied for the highest rank raise the order exactly once.
 function streamRanks({order,acc,next},threshold){
   const ranks=new Uint8Array(next.length),tie=new Uint8Array(next.length)
   for(let k=order.length-1;k>=0;k--){
     const i=order[k],j=next[i]
     if(acc[i]<threshold)continue
     ranks[i]=ranks[i]?ranks[i]+tie[i]:1
     if(j<0)continue
     if(ranks[i]>ranks[j]){ranks[j]=ranks[i];tie[j]=0}
     else if(ranks[i]===ranks[j])tie[j]=1
   }
   return ranks
 }
 function carve(h,cycles,cut,preview){
  // Estimate the response during a drag with a single drainage pass.
  for(let n=0;n<(preview?min(cycles,1):cycles);n++){
    const {acc,next}=drain(h)
    const change=h.map((z,i)=>next[i]<0?0:min(.024,cut*sqrt(acc[i])*(z-h[next[i]]))*(preview?sqrt(cycles):1))
    for(let i=0;i<area;i++)h[i]-=change[i]
    thermal(h,2)
  }
 }
 function drops(h,s,particles,rate){
  const rnd=random(s)
  for(let k=0;k<particles;k++){
    let i=1+floor(rnd()*(W-2))+W*(1+floor(rnd()*(H-2))),load=0
    for(let t=0;t<45;t++){
      if(i<W||i>=area-W||i%W===0||i%W===W-1)break
      let j=i
      for(const d of neighbors)if(h[i+d]<h[j])j=i+d
      if(j===i){h[i]+=load;break}
      const pickup=((h[i]-h[j])*.86-load)*rate
      load+=pickup;h[i]-=pickup;i=j
    }
  }
 }
 // Cache a small set of immutable base fields. Display-only edits can reuse heights.
 const terrainCache=new Map()
 function reuseTerrain(key,fn){
  if(!terrainCache.has(key)){
    if(terrainCache.size>=8)terrainCache.delete(terrainCache.keys().next().value)
    terrainCache.set(key,fn())
  }
  return terrainCache.get(key)
 }
 // Skew into a triangular lattice. Only the enclosing triangle contributes.
 function simplex2(x,y,s,angle){
   const f=(Math.sqrt(3)-1)/2,g=(3-Math.sqrt(3))/6
   const skew=(x+y)*f,i=floor(x+skew),j=floor(y+skew)
   const dx=x-i+(i+j)*g,dy=y-j+(i+j)*g
   function corner(a,b){
     const u=dx-a+(a+b)*g,v=dy-b+(a+b)*g,weight=.5-u*u-v*v
     if(weight<=0)return 0
     const vec=slopes[(floor(hash(i+a,j+b,s)*32)+angle)&31]
     return weight**4*(u*vec[0]+v*vec[1])
   }
   return .5+44*(corner(0,0)+(dx>dy?corner(1,0):corner(0,1))+corner(1,1))
 }
 function diamondSquare(seed,passes,roughness){
   // The odd grid size preserves corner samples between successive refinements.
   const size=2**passes,stride=size+1,grid=new Float32Array(stride*stride)
   const rng=random(seed)
   for(const i of [0,size,size*stride,size*stride+size])grid[i]=.16+.68*rng()
   let amp=.46
   for(let step=size;step>=2;step/=2){
     const half=step/2,d=half*stride
     for(let y=half;y<size;y+=step)for(let x=half;x<size;x+=step){
       const i=x+y*stride
       grid[i]=(grid[i-d-half]+grid[i-d+half]+grid[i+d-half]+grid[i+d+half])/4+amp*(rng()-.5)
     }
     for(let y=0;y<=size;y+=half)for(let x=(y+half)%step;x<=size;x+=step){
       const i=x+y*stride
       let sum=0,count=0
       if(x>0){sum+=grid[i-half];count++}
       if(x<size){sum+=grid[i+half];count++}
       if(y>0){sum+=grid[i-d];count++}
       if(y<size){sum+=grid[i+d];count++}
       grid[i]=sum/count+amp*(rng()-.5)
     }
     amp*=roughness
   }
   const field=new Float32Array(area)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const u=x*size/(W-1),v=y*size/(H-1),a=min(size-1,floor(u)),b=min(size-1,floor(v))
     const i=b*stride+a
     field[y*W+x]=mix(mix(grid[i],grid[i+1],u-a),mix(grid[i+stride],grid[i+stride+1],u-a),v-b)
   }
   return field
 }
 // Match values and first derivatives by wrapping the lattice indices at
 // every octave. Roll the tile by half a width so the seam is in the middle.
 function wrappedHeight(u,v,s,periods,amount){
   let value=0,weight=0
   for(let k=0,amp=1;k<5;k++,amp*=.52,periods*=2){
     const x=u*periods+.42,y=v*4*2**k+1.123,i=floor(x),j=floor(y),seed=s+31*k
     function edge(col,row){
       return col<periods?hash(col,row,seed):mix(hash(col,row,seed),hash(col-periods,row,seed),amount)
     }
     const a=smooth(x-i),b=smooth(y-j)
     const h0=mix(edge(i,j),edge(i+1,j),a),h1=mix(edge(i,j+1),edge(i+1,j+1),a)
     value+=amp*mix(h0,h1,b)
     weight+=amp
   }
   return value/weight
 }
 // Local filters read a frozen field. The window stops at the actual map edge.
 function neighborhood(h,kind,p={}){
   const out=new Float32Array(area)
   const r=p.radius??({localRange:5,tpi:6}[kind]??2)
   if(kind==='tpi'||kind==='localMean'){
     // A summed-area table makes both the small and wide square windows cheap.
     const pitch=W+1,sum=new Float64Array(pitch*(H+1))
     for(let y=0;y<H;y++){
       let row=0
       for(let x=0;x<W;x++){
         row+=h[x+y*W]
         sum[x+1+(y+1)*pitch]=row+sum[x+1+y*pitch]
       }
     }
     for(let i=0;i<area;i++){
       const x=i%W,y=floor(i/W)
       const a=max(0,x-r),b=min(W,x+r+1),c=max(0,y-r),d=min(H,y+r+1)
       const total=sum[b+d*pitch]-sum[a+d*pitch]-sum[b+c*pitch]+sum[a+c*pitch]
       const n=(b-a)*(d-c)
       out[i]=kind==='tpi'?h[i]-(total-h[i])/(n-1):total/n
     }
   }else if(kind==='tri'){
     const d=p.stride??1
     for(let i=0;i<area;i++){
       const x=i%W,y=floor(i/W)
       let sq=0
       for(let v=-d;v<=d;v+=d)for(let u=-d;u<=d;u+=d){
         if(x+u>=0&&x+u<W&&y+v>=0&&y+v<H)sq+=(h[i+u+W*v]-h[i])**2
       }
       out[i]=sqrt(sq)
     }
   }else{
     const sorted=kind==='localMedian'?new Float32Array((2*r+1)**2):null
     for(let i=0;i<area;i++){
       const x=i%W,y=floor(i/W),x0=max(0,x-r),x1=min(W-1,x+r),y1=min(H-1,y+r)
       let lo=Infinity,hi=-Infinity,n=0
       for(let v=max(0,y-r);v<=y1;v++)for(let u=x0;u<=x1;u++){
         const val=h[v*W+u]
         if(sorted)sorted[n++]=val
         else {lo=min(lo,val);hi=max(hi,val)}
       }
       if(sorted){
         const segment=n===sorted.length?sorted:sorted.subarray(0,n)
         segment.sort()
         out[i]=.5*(segment[floor(n/2)]+segment[floor((n-1)/2)])
       }else out[i]=kind==='localMin'?lo:hi-lo
     }
   }
   return out
 }
 function tower(p){
   return [Math.round((W-1)*(p.eyeX??50)/100),Math.round((H-1)*(p.eyeY??48)/100)]
 }
 function sight(h,kind,p={}){
   // One cell is a unit square. Both tests use a 70:1 height multiplier.
   const scale=70,out=new Float32Array(area),skip=p.preview?2:1
   const [ox,oy]=tower(p),eye=h[oy*W+ox]+(p.eyeHeight??15)/scale
   const mask=kind==='viewpoint',sky=kind==='skyOpenness',n=sky?(p.rays??12):1
   const rays=[],limit=p.lookRange??36,sun=Math.tan((p.altitude??30)*PI/180)
   if(!mask)for(let j=0;j<n;j++){
     const a=sky?2*PI*j/n:(p.azimuth??45)*PI/180
     const path=[]
     for(let t=1;t<=limit;t++){
       const dx=Math.round(sin(a)*t),dy=-Math.round(cos(a)*t)
       if(path.length&&path.at(-1)[0]===dx&&path.at(-1)[1]===dy)continue
       path.push([dx,dy,dx+dy*W,scale/hypot(dx,dy)])
     }
     rays.push(path)
   }
   for(let y=0;y<H;y+=skip)for(let x=0;x<W;x+=skip){
     const i=y*W+x,z=h[i]
     if(mask){
       const dx=x-ox,dy=y-oy,steps=max(abs(dx),abs(dy))
       let visible=1
       for(let t=1;t<steps;t++){
         const f=t/steps,j=Math.round(ox+dx*f)+Math.round(oy+dy*f)*W
         if(h[j]>eye+(z-eye)*f+1e-7){visible=0;break}
       }
       out[i]=visible
     }else{
       let total=0
       for(const ray of rays){
         let slope=0
         for(let j=0;j<ray.length;j++){
           const step=ray[j],u=x+step[0],v=y+step[1]
           if(u<0||u>=W||v<0||v>=H)break
           slope=max(slope,(h[i+step[2]]-z)*step[3])
           if(!sky&&slope>sun)break
         }
         total+=sky?1-slope/sqrt(1+slope*slope):+(slope<=sun)
       }
       out[i]=total/n
     }
     if(skip===2)out[i+1]=out[i+W]=out[i+W+1]=out[i]
   }
   return out
 }
 function prepare(name,s,p={}){
   if(['simplex','diamondBase','diamond','periodic','unwrapped'].includes(name)){
     let h
     if(name==='diamondBase'||name==='diamond'){
       h=diamondSquare(s,name==='diamondBase'?2:p.subdivisions??9,(p.roughness??55)/100)
     }else{
       h=new Float32Array(area)
       const scale=p.simplexScale??1,angle=(p.simplexAngle??0)/11.25
       const amount=name==='unwrapped'?0:(p.wrapAmount??100)/100
       for(let y=0;y<H;y++)for(let x=0;x<W;x++){
         h[y*W+x]=name==='simplex'
           ?simplex2((6*x/W+2.123)*scale,(4*y/H+1.123)*scale,s,angle)
           :wrappedHeight(((x+W/2)%W)/W,y/H,s,p.periods??6,amount)
       }
     }
     return {h,sea:-2,fx:'',type:name}
   }

  let [type,fx='']=name.split('.')
  if(type==='alt'){s+=p.seedOffset??7;type='chain'}
  const parameters=['cuts','decay','rounds','ridgeHeight','direction','spacing','frequency','warp','warpRate','planetScale','profile','valleyWidth','border','edgeNoise','octaves','gain','ratio','interp','gradientMix','angle','fold','spread','belt','depth','riftWidth','lift','liftWidth','falloff','shape','bayWidth']
  const dynamic=parameters.some(k=>k in p)
  const partial=dynamic&&!!p.preview
  const key=JSON.stringify([type,s,partial,...parameters.map(k=>p[k])])
  let h=reuseTerrain(key,()=>base(type,s,{...p,preview:partial})).slice(),sea=-2,water
  if(['isle','land','edge','bay','shelf','shore','sea'].includes(type))sea=type==='sea'?.43:.29
  if(['flatworld','sphere'].includes(type))sea=.46
  if(p.level!=null)sea=p.level
  if(fx==='beach'){
    const brush=p.brush??10
    const shore=[],r=random(s+3)
    for(let i=W*64;i<area-W;i++)if(h[i]>=sea&&neighbors.some(d=>h[i+d]<sea))shore.push(i)
    const original=h.slice()
    for(let k=0;k<(p.walkers??12)&&shore.length;k++){
      let i=shore[floor(r()*shore.length)],prev=-1
      for(let t=0;t<42;t++){
        for(let y=-brush;y<=brush;y++)for(let x=-brush;x<=brush;x++){
          const j=i+y*W+x
          if(j>64*W&&j<area&&h[j]>=sea&&abs(j%W-i%W)<=brush)h[j]=mix(h[j],sea+.009,clamp((brush-hypot(x,y))/(brush*.4)))
        }
        const options=neighbors.map(d=>i+d).filter(j=>j!==prev&&j>=64*W&&original[j]>=sea&&neighbors.some(n=>original[j+n]<sea))
        if(!options.length)break
        prev=i;i=options[floor(r()*options.length)]
      }
    }
  }
  if(type==='shelf')h=h.map(z=>z<sea?sea-(sea-z)*(p.shelfDepth??27)/100:z)
  if(fx==='steps'){
    const count=p.intervals??9,fraction=(p.softness??0)/100
    for(let i=0;i<area;i++){
      const v=h[i]*count,f=floor(v)
      h[i]=(f+(fraction?smooth(clamp((v-f-1+fraction)/fraction)):0))/count
    }
  }
  if(fx==='exponent')h=h.map(z=>z**(p.exponent??2))
  if(fx==='smooth')thermal(h,p.loops??30,p.tolerance??.009)
  if(fx==='drops')drops(h,s,p.particles??38000,p.pickup??.33)
  if(fx==='erode')carve(h,p.cycles??6,p.cut??.55,p.preview)
  if(fx==='coarse'||fx==='lod'||fx==='seam'||fx==='blur'||p.shift||p.sampleStep>1){
   const copy=h.slice()
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W
    if(fx==='seam'||p.shift){if(x>239)h[i]=copy[i-(p.shift??220)];continue}
    if(fx==='blur'){if(x&&x<W-1&&y&&y<H-1)h[i]=neighbors.reduce((v,j)=>v+copy[i+j],copy[i])/9;continue}
    const d=fx==='lod'?(y<(p.boundary??110)?(p.far??8):y<220?Math.round((p.far??8)/2):1):(p.sampleStep??10)
    h[i]=copy[floor(x/d)*d+floor(y/d)*d*W]
   }
  }
  if(fx==='plain'||fx==='pad'){
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=x+y*W,r=hypot((x-235)/87,(y-184)/64)
      const edge=(p.blendRadius??50)/100
      h[i]=mix(h[i],p.padHeight??.44,fx==='plain'||!edge?+(r<1):smooth(clamp((1+.6*edge-r)/edge)))
    }
  }
  if(fx==='spline')for(let x=0;x<W;x++)for(let y=0;y<H;y++){
    const d=abs(y-162-62*sin(x/81)),i=x+y*W
    const radius=p.halfWidth??7,verge=p.verge??12
    h[i]=mix(h[i],.35+.00042*x,verge?smooth(clamp((radius+verge-d)/verge)):+(d<=radius))
  }
  if(['raw','orders','channels','watersheds','thin','rare','wet'].includes(fx)){
    const fill=fx==='raw'?0:(p.fill??100)
    const filled=reuseTerrain('filled'+key,()=>{const copy=h.slice();return {water:drain(copy),heights:copy}})
    if(fill===100){h=filled.heights.slice();water=filled.water}
    else{
      for(let i=0;i<area;i++)h[i]=mix(h[i],filled.heights[i],fill/100)
      water=drain(h,false)
    }
  }
  if(['spikes','localMean','localMedian'].includes(fx))for(let i=0;i<area;i++){
    const u=hash(i,337,s)
    if(u<.017)h[i]=u<.0085?.02:1.04
  }
  if(['localMean','localMedian','localMin'].includes(fx)){
    const filtered=reuseTerrain('filter'+key+fx+(p.radius??2),()=>neighborhood(h,fx,p))
    for(let i=0;i<area;i++)h[i]=mix(h[i],filtered[i],(p.filtered??100)/100)
  }
  return {h,sea,water,fx,type}
 }
 const rocks=[[0,102,128,92],[.19,146,164,101],[.35,96,134,85],[.48,57,104,75],[.56,119,132,91],[.67,151,134,107],[.8,170,164,152],[.89,234,232,218],[1.3,253,254,248]]
 const ocean=[[-1.3,13,51,75],[-.35,21,80,103],[-.13,30,118,136],[-.038,74,164,166],[0,157,205,186]]
 function palette(ramp,t){
  let k=1
  while(k<ramp.length-1&&t>ramp[k][0])k++
  const a=ramp[k-1],b=ramp[k],r=clamp((t-a[0])/(b[0]-a[0]))
  return [mix(a[1],b[1],r),mix(a[2],b[2],r),mix(a[3],b[3],r)]
 }
 function paint(ctx,name,s,p={}){
  const {h,sea,water,fx,type}=prepare(name,s,p)
  const metric=['tpi','tri','localRange'].includes(fx)?neighborhood(h,fx,p):null
  const visibility=['viewpoint','skyOpenness','horizonAngle'].includes(fx)?sight(h,fx,p):null
  const [ox,oy]=tower(p)
  const threshold=p.threshold??(fx==='rare'?1850:205)
  const ranks=fx==='orders'?streamRanks(water,threshold):null
  const angle=(p.direction??0)*PI/180,ax=sin(angle),ay=cos(angle)
  const lightAngle=(p.lighting??0)*PI/180
  const lx=cos(lightAngle)-sin(lightAngle),ly=cos(lightAngle)+sin(lightAngle)
  const strength=(p.relief??100)/100
  const humidityField=fx==='moist'||fx==='hard'?reuseTerrain('humidity'+s,()=>{
    const field=new Float32Array(area)
    for(let i=0;i<area;i++)field[i]=layers((i%W)/133,floor(i/W)/133,s+8,4)
    return field
  }):null
  const img=ctx.createImageData(W*2,H*2),data=img.data
  const oblique=fx==='view'||fx==='view2'
  const moisture=new Float32Array(area)
  if(fx==='rain')for(let y=0;y<H;y++){
    let vapor=1
    for(let x=0;x<W;x++){
      const i=y*W+(p.reverse?W-1-x:x)
      const rise=x?max(0,h[i]-h[i+(p.reverse?1:-1)]):0
      moisture[i]=vapor;vapor=max(.08,vapor-(p.loss??.68)*rise*vapor+.00036)
    }
  }
  const shade=new Float32Array(area)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x
    shade[i]=x&&y?max(h[i],shade[i-W-1]-.016):h[i]
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W,z=h[i],salt=hash(x,y,s),m=sea>0?z-sea:z
    const dx=h[i+(x<W-1?1:0)]-h[i-(x?1:0)],dy=h[i+(y<H-1?W:0)]-h[i-(y?W:0)]
    const rough=hypot(dx,dy),up=(1+28*strength*(dx*lx+dy*ly))/sqrt(1+1900*strength*strength*rough*rough)
    let light=clamp(.65+.45*up,.47,1.42)*mix(1,.7,p.lighting?0:clamp((shade[i]-z)*17*strength))
    let color=palette(rocks,sea>0?m*1.72+.1:z)
    if(m<0&&sea>0){color=palette(ocean,m);light=1}
    else if(sea>0&&m<.022)color=[232,208,156]
    if(fx==='height'){color=[255*z,255*z,255*z];light=1}
    if(fx==='gray'||fx==='hill'){color=[179,172,147];if(fx==='gray')light=1}
    if(p.tint!=null)color=color.map(v=>mix(z*255,v,p.tint/100))
    if(fx==='slope')color=rough>(p.cutoff??.046)?[184,173,153]:[107,143,81]
    if(fx==='aspect')color=dy*ay+dx*ax>0?[161,173,102]:[58,113,89]
    if(fx==='snow'&&z>(p.snowline??.61)+.055*(salt-.5)+min(.13,rough*(p.shedding??1.6)))color=[243,244,241]
    if(fx==='rain'||fx==='moist'||fx==='temp'||fx==='hard'){
      let humidity=fx==='rain'?moisture[i]:fx==='temp'?.52:humidityField[i]+(p.humidity??0)
      let t=fx==='hard'?+(humidity>.5):clamp((p.blendRate??3)*(humidity-(p.midpoint??.5))+.5)
      color=[mix(211,37,t),mix(164,104,t),mix(96,72,t)]
      const cold=clamp((z+.55*abs(y/H-.5)-(p.ceiling??.75))*5)
      color=color.map(v=>mix(v,226,cold))
    }
    if(metric||visibility){
      const base=[227,221,191],cool=[32,83,115],gold=[240,137,49]
      const signed=fx==='tpi'
      if(metric){
        const scale=(signed?8:fx==='tri'?5:2.5)*(p.contrastScale??100)/100
        const low=signed?base:cool,high=metric[i]<0?cool:gold
        color=low.map((v,j)=>mix(v,high[j],clamp(abs(metric[i])*scale)))
      }else{
        const high=fx==='skyOpenness'?base:[250,203,111]
        color=cool.map((v,j)=>mix(v,high[j],visibility[i]))
      }
      light=.67+.32*light
      if(fx==='viewpoint'){
        const r=hypot(x-ox,y-oy)
        if(r<3||abs(r-7)<2.5){color=abs(r-7)<1.25?[255,255,255]:[35,21,24];light=1}
      }
    }
    if(fx==='contour'&&floor(z*(p.intervals??12))!==floor((h[i-1]||z)*(p.intervals??12)))light*=1-(p.ink??45)/100
    if(fx==='bands')color=palette(rocks,floor(z*(p.intervals??8))/(p.intervals??8))
    if(fx==='watersheds'){
      const k=water.outlet[i]
      color=[80+140*hash(k,2,s),93+108*hash(k,1,s),90+99*hash(k,3,s)].map((v,j)=>mix(color[j],v,(p.watershedTint??100)/100))
    }
    if(water){
      const a=water.acc[i]
      if(fx==='wet')color=color.map((v,j)=>mix(v,[32,84,55][j],clamp(Math.log(a)*(p.saturation??100)/500)))
      else if(!ranks&&a>threshold){color=[67,183,213];light=1.1}
    }
    let y0=y*2,y1=y0+2
    if(oblique){
      y0=floor(y*2.18+141-144*z)
      y1=max(y0+2,floor((y+1)*2.18+141-144*(h[i+W]??z))+2)
      color=color.map((v,j)=>mix(v,[189,210,210][j],.38*(1-y/H)**3))
    }
    for(let yy=max(0,y0);yy<min(2*H,y1);yy++)for(let xx=0;xx<2;xx++){
      const idx=(yy*2*W+2*x+xx)*4
      const brightness=light*(.978+.044*salt)
      for(let c=0;c<3;c++)data[idx+c]=color[c]*brightness
      data[idx+3]=255
    }
  }
  if(oblique)for(let i=0;i<data.length;i+=4)if(!data[i+3])data.set([194,216,218,255],i)
  ctx.putImageData(img,0,0)
  if(water&&fx!=='thin'&&fx!=='wet'){
    ctx.strokeStyle='#7ed6eb';ctx.lineCap='round'
    for(let i=0;i<area;i++){
      const j=water.next[i],a=water.acc[i]
      if(j<0||a<threshold)continue
      if(ranks){
        if(ranks[i]<(p.minOrder??1))continue
        ctx.strokeStyle=['','#9ce9e8','#5acddd','#299dda','#1a6ac0','#183e97'][min(ranks[i],5)]
        ctx.lineWidth=1.6*ranks[i]
      }else ctx.lineWidth=min(24,.057*sqrt(a)*(p.lineScale??100)/100)
      ctx.beginPath();ctx.moveTo(i%W*2+1,floor(i/W)*2+1);ctx.lineTo(j%W*2+1,floor(j/W)*2+1);ctx.stroke()
    }
  }
  return h
 }
 return {W,H,area,clamp,mix,smooth,min,max,abs,sqrt,floor,sin,cos,exp,PI,hypot,hash,random,noise,layers,neighbors,paint,prepare,drain,streamRanks,base,neighborhood,sight}
}
