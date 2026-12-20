// Synthetic survey and gridded DEM examples. Tile edges do not wrap. A sample
// site always uses the same elevation and independent repeatable read error.
function samplingModel(t){
 const {W,H,N,base,hash,grid,clamp,at,memo,mix,average}=t
 const {floor,round,abs,sqrt,hypot,min,max,log,exp,PI,sin,pow}=Math
 function samplePoints(h,seed,p){
   const sites=[],used=new Set()
   const corners=[0,W-1,N-W,N-1]
   for(let j=0;sites.length<p.count;j++){
     const i=corners[j]??floor(hash(j,4,seed)*N)
     if(used.has(i))continue
     used.add(i)
     const height=h[i]+(hash(i,6,seed)-.5)*(p.error??0)/100
     sites.push({x:i%W,y:floor(i/W),i,height})
   }
   return sites
 }
 // A compact pivoted elimination for the small dense systems in this lesson.
 // A single factorization produces weights for the terrain, or all inverse
 // columns when the user explicitly requests the prediction-variance map.
 function solve(A,columns){
   const n=A.length,m=columns.length
   const rows=A.map((row,i)=>Float64Array.from([...row,...columns.map(col=>col[i])]))
   for(let j=0;j<n;j++){
     let pivot=j
     for(let i=j+1;i<n;i++)if(abs(rows[i][j])>abs(rows[pivot][j]))pivot=i
     if(abs(rows[pivot][j])<1e-14)throw Error('Survey samples do not define a stable fit.')
     ;[rows[j],rows[pivot]]=[rows[pivot],rows[j]]
     const d=rows[j][j]
     for(let k=j;k<n+m;k++)rows[j][k]/=d
     for(let i=0;i<n;i++)if(i!==j){
       const f=rows[i][j]
       for(let k=j;k<n+m;k++)rows[i][k]-=f*rows[j][k]
     }
   }
   return columns.map((_,k)=>Float64Array.from(rows,row=>row[n+k]))
 }
 // Fit with ordinary kriging (constant unknown mean) or a polynomial-augmented
 // radial basis. Thin-plate coordinates use the tile width as the unit length.
 function fit(points,mode,p){
   const n=points.length,thin=mode==='thin',size=n+(thin?3:1)
   const K=(x,y)=>{
     const q=x*x+y*y
     if(thin)return q===0?0:q*log(q/(W*W))/(2*W*W)
     if(mode==='gaussian')return exp(-q/(2*p.range*p.range))
     return exp(-sqrt(q)/p.range)
   }
   function features(x,y,row){
     for(let i=0;i<n;i++)row[i]=K(x-points[i].x,y-points[i].y)
     row[n]=1
     if(thin){row[n+1]=x/W;row[n+2]=y/W}
   }
   const A=Array.from({length:size},()=>new Float64Array(size))
   const b=new Float64Array(size)
   for(let i=0;i<n;i++){
     const {x,y,height}=points[i]
     features(x,y,A[i]);b[i]=height
     A[i][i]+=p.reg/1000
     for(let j=n;j<size;j++)A[j][i]=A[i][j]
   }
   const columns=[b]
   if(mode==='uncertainty')for(let j=0;j<size;j++){
     const col=new Float64Array(size);col[j]=1;columns.push(col)
   }
   const [coeff,...inv]=solve(A,columns),row=new Float64Array(size)
   return (x,y)=>{
     features(x,y,row)
     if(mode==='uncertainty'){
       // sqrt of 1 - kᵀ C_augmented^-1 k for normalized latent variance 1.
       let v=1
       for(let j=0;j<size;j++)for(let i=0;i<size;i++)v-=row[j]*inv[j][i]*row[i]
       return sqrt(max(0,v))
     }
     let value=0
     for(let i=0;i<size;i++)value+=coeff[i]*row[i]
     return value
   }
 }
 function predict(points,mode,p){
   const local=mode==='idw'||mode==='nearest'||mode==='moving'
   const f=local?null:fit(points,mode,p)
   const out=grid()
   for(let i=0;i<N;i++){
     const x=i%W,y=floor(i/W)
     if(f){out[i]=f(x,y);continue}
     let total=0,sum=0,nearest=Infinity,height=0
     for(const pt of points){
       const q=(x-pt.x)**2+(y-pt.y)**2
       if(q<nearest){nearest=q;height=pt.height}
       if(mode==='idw'){
         if(q===0){sum=height;total=1;break}
         const w=p.power===2?1/q:pow(q,-p.power/2)
         sum+=w*pt.height;total+=w
       }
       if(mode==='moving'&&q<=p.range**2){sum+=pt.height;total++}
     }
     out[i]=total?sum/total:height
   }
   return out
 }
 function survey(mode,seed,p){
   const original=base(seed,'chain'),points=samplePoints(original,seed,p)
   const dots=points.map(a=>[a.i,'#fff2cd',5])
   if(mode==='truth')return {h:original,points:dots}
   const a=predict(points,mode==='residual'?'ordinary':mode,p)
   if(mode==='uncertainty')return {h:original,map:a,points:dots,palette:'heat',strength:.13}
   if(mode==='residual')return {h:original,map:a.map((v,i)=>.5+(v-original[i])/p.limit*50),points:dots,palette:'change',strength:.14}
   return {h:a,points:dots}
 }
 function kernel(mode,t){
   const u=abs(t)
   if(mode==='cubic')return u<1?1-2.5*u*u+1.5*u**3:u<2?2-4*u+2.5*u*u-.5*u**3:0
   return u===0?1:u>=3?0:3*sin(PI*u)*sin(PI*u/3)/(PI*u)**2
 }
 // Interpolate at the original pixel centers from a coarser shifted lattice.
 // Clamp the query to the first and last valid sample positions on each axis.
 function samplingWeights(n,p,offset,mode){
   const shift=round((p.pitch-1)*offset/100),last=floor((n-1-shift)/p.pitch)
   return Array.from({length:n},(_,i)=>{
     const f=clamp((i-shift)/p.pitch,0,last),j=floor(f),x=f-j
     const site=k=>shift+p.pitch*clamp(k,0,last)
     if(mode==='spot')return [[site(round(f)),1]]
     if(mode==='bilinear')return [[site(j),1-x],[site(j+1),x]]
     const r=mode==='cubic'?2:3,row=[]
     let sum=0
     for(let k=j-r+1;k<=j+r;k++){
       const w=kernel(mode,f-k)
       row.push([site(k),w]);sum+=w
     }
     for(const entry of row)entry[1]/=sum
     return row
   })
 }
 function resample(a,mode,p){
   const xs=samplingWeights(W,p,p.x,mode),ys=samplingWeights(H,p,p.y,mode)
   const b=grid(),c=grid()
   for(let i=0;i<N;i++){
     let v=0
     for(const [x,w] of xs[i%W])v+=a[i-i%W+x]*w
     b[i]=v
   }
   for(let i=0;i<N;i++){
     let v=0
     for(const [y,w] of ys[floor(i/W)])v+=b[i%W+y*W]*w
     c[i]=v
   }
   return c
 }
 function aggregate(h,mode,p){
   const out=grid(),width=p.pitch,dx=round((width-1)*p.x/100),dy=round((width-1)*p.y/100)
   const labels=['majority','singleLabel'].includes(mode)
   for(let y=-dy;y<H;y+=width)for(let x=-dx;x<W;x+=width){
     const u=max(0,x),v=max(0,y),r=min(x+width,W),b=min(y+width,H)
     const samples=[],counts=new Int32Array(5)
     let sum=0,lo=Infinity,hi=-Infinity
     for(let j=v;j<b;j++)for(let i=u;i<r;i++){
       const z=h[i+j*W]
       samples.push(z);sum+=z;lo=min(lo,z);hi=max(hi,z)
       counts[floor(5*clamp(z,0,.999999))]++
     }
     let result=sum/samples.length
     if(mode==='low')result=lo
     if(mode==='high')result=hi
     if(mode==='quantile'){
       samples.sort((a,b)=>a-b)
       const f=p.quantile/100*(samples.length-1)
       result=mix(samples[floor(f)],samples[Math.ceil(f)],f-floor(f))
     }
     if(mode==='majority')result=(counts.indexOf(max(...counts))+.5)/5
     if(mode==='singleLabel'||mode==='singleSample'){
       const z=h[floor((u+r-1)/2)+floor((v+b-1)/2)*W]
       result=labels?(floor(5*clamp(z,0,.999999))+.5)/5:z
     }
     for(let j=v;j<b;j++)for(let i=u;i<r;i++)out[i+j*W]=result
   }
   return out
 }
 function fillGap(h,mode,p){
   const mask=new Uint8Array(N),out=h.slice(),rim=[]
   for(let i=0;i<N;i++){
     const x=i%W,y=floor(i/W)
     mask[i]=+(hypot(x-W*.53,(y-H*.54)*1.5)<p.size)
   }
   for(let i=W+1;i<N-W-1;i++)if(!mask[i]&&(mask[i-1]||mask[i+1]||mask[i-W]||mask[i+W]))rim.push(i)
   const known=grid(NaN)
   for(let i=0;i<N;i++)if(mask[i]){
     const x=i%W,y=floor(i/W)
     let sum=0,count=0,near=Infinity,z=0
     for(const j of rim){
       const d=(j%W-x)**2+(floor(j/W)-y)**2
       if(d>p.range**2)continue
       if(d<near){near=d;z=h[j]}
       if(mode==='patch'){
         const weight=1/d
         count+=weight;sum+=h[j]*weight
       }
     }
     if(near===Infinity){out[i]=.5;known[i]=0}
     else out[i]=count?sum/count:z
   }
   for(let pass=0;pass<p.passes;pass++){
     const a=out.slice()
     for(let i=0;i<N;i++)if(mask[i]&&Number.isNaN(known[i])){
       let total=0,count=0
       for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
         const id=i+j*W+k
         if(!Number.isFinite(known[id])){total+=a[id];count++}
       }
       out[i]=total/count
     }
   }
   return {h:out,missing:known.map(z=>Number.isFinite(z)?1:0),strength:1,mask}
 }
 // Simple point-cloud fixture. A hit on an artificial canopy may return
 // a second ground echo. Known class tags let the demo isolate what was
 // observed without assuming that every final return reached the ground.
 function cloud(seed,p){
   const h=base(seed,'river')
   const crown=memo('trees:'+seed,()=>{
     const patch=grid()
     for(let j=0;j<390;j++){
       const x=hash(j,1,seed)*W,y=hash(j,2,seed)*H
       const r=2+7*hash(j,3,seed),peak=.08+.21*hash(j,4,seed)
       if(t.noise(x/42,y/42,seed+41)<.33)continue
       for(let v=max(0,floor(y-r));v<=min(H-1,y+r);v++)for(let u=max(0,floor(x-r));u<=min(W-1,x+r);u++){
         const q=((u-x)**2+(v-y)**2)/(r*r)
         if(q<1)patch[u+v*W]=max(patch[u+v*W],peak*sqrt(1-q))
       }
     }
     return patch
   })
   const ground=grid(NaN),top=grid(NaN),height=grid(NaN),coverage=grid(),spread=grid(NaN)
   const size=p.bin
   for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){
     let sum=0,sq=0,all=0,g=0,n=0,first=-Infinity
     const m=min(x+size,W),b=min(y+size,H)
     for(let v=y;v<b;v++)for(let u=x;u<m;u++){
       const i=u+v*W
       if(hash(i,99,seed)*100>=p.shots)continue
       const z=h[i]+crown[i]*(p.trees??100)/100
       first=max(first,z);all++;sum+=z;sq+=z*z
       if(!crown[i]||hash(i,8,seed)*100<(p.pass??35)){
         g+=h[i];n++
         if(crown[i]){all++;sum+=h[i];sq+=h[i]**2}
       }
     }
     for(let v=y;v<b;v++)for(let u=x;u<m;u++){
       const i=u+v*W
       coverage[i]=n/((b-y)*(m-x))
       if(all){top[i]=first;spread[i]=sqrt(max(0,sq/all-(sum/all)**2))}
       if(n){ground[i]=g/n;height[i]=max(0,first-g/n)}
     }
   }
   return {ground,top,height,coverage,spread}
 }
 function scene(mode,seed,p){
   if(['top','ground','height','coverage','spread'].includes(mode)){
     const a=cloud(seed,p)[mode]
     const raw=mode==='top'||mode==='ground',missing=a.map(z=>Number.isFinite(z)?0:1)
     const h=raw?a.map(z=>Number.isFinite(z)?z:.42):base(seed,'river')
     if(raw)return {h,missing,strength:.8}
     return {h,missing,map:a.map(z=>Number.isFinite(z)?(mode==='height'?3.2:mode==='spread'?7:1)*z:0),
       palette:'heat',strength:.16}
   }
   if(['truth','nearest','idw','ordinary','uncertainty','moving','residual','gaussian','thin'].includes(mode))return survey(mode,seed,p)
   const h=base(seed,'chain')
   if(mode==='patch'||mode==='closestGap')return fillGap(h,mode,p)
   if(['spot','bilinear','cubic','lanczos'].includes(mode))return {h:resample(h,mode,p)}
   const a=aggregate(h,mode,p)
   return mode==='majority'||mode==='singleLabel'?{h:a,map:a,palette:'heat',strength:0,texture:0}:{h:a}
 }
 return {scene,solve,samplePoints,fit,predict,resample,aggregate,fillGap,cloud}
}
