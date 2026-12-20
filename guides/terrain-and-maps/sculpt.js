// Constructive terrain studies. Geometric profiles isolate clues from physical
// landforms. Parameters are choices for a fictional map, never hazard estimates.
function sculptModel(t){
 const {W,H,N,grid,hash,base,noise,clamp,smooth,mix,memo,azimuth}=t
 const {floor,round,sqrt,hypot,min,max,cos,sin,abs,atan2,exp,PI}=Math
 const fade=(a,b,x)=>smooth(clamp((x-a)/(b-a)))
 const bell=x=>exp(-x*x)
 const disk=(r,s=1)=>max(0,1-r*r)**s
 const {x:cx,y:cy}={x:W*.5,y:H*.5}
 const local=(seed,type='plain')=>base(seed,type)
 function cone(mode,seed,p){
   const irregularity=local(seed,'ridge'),r=local(seed,'plain')
   return grid().map((_,i)=>{
     const x=i%W-cx,y=floor(i/W)-cy
     const z=.31+.135*(r[i]-.5)
     const d=hypot(x,y)/p.radius*(1+p.rough*(r[i]-.5)/100)
     const peak=p.rise/100
     let lift=0
     if(mode==='shield')lift=peak*disk(d,2)*(1-.18*bell(d/.13))
     if(mode==='strato'){
       const angle=atan2(y,x),flute=.048*(cos(22*angle+12*(r[i]-.5))+2*(irregularity[i]-.5))*min(1,d*4)
       lift=peak*max(0,1-d)**1.85*(1+flute)
     }
     if(mode==='cinder'){
       const f=p.mouth/100
       lift=peak*(d>f?max(0,(1-d)/(1-f)):1-.56*(1-d*d/(f*f)))
     }
     if(mode==='dome')lift=peak*disk(d,.58)*(1+.18*(irregularity[i]-.5))
     if(mode==='maar')lift=peak*bell((d-1)/.18)-p.cut/100*disk(d)
     if(mode==='collapse'){
       const f=p.mouth/100
       lift=peak*disk(d,1.3)
       const floor=peak*disk(f,1.3)-p.cut/100
       lift=mix(lift,floor,1-fade(f-.07,f,d))
     }
     return z+lift
   })
 }
 function impacts(seed,p){
   const substrate=base(seed,'plain'),rough=base(seed,'ridge')
   const h=substrate.map(v=>.46+.33*(v-.5))
   function stamp(x,y,r,depth,peak){
     const surface=h[floor(y)*W+floor(x)]
     for(let i=0;i<N;i++){
       const d=hypot((i%W)-x,floor(i/W)-y)/r*(1+.07*(rough[i]-.5))
       if(d>=1.55)continue
       const bowl=depth*max(0,1-d*d)
       const uplift=peak*bell(d/.24),rim=p.rim/100*bell((d-1)/.108)
       // Newer craters replace the previous floor and soften into the ground
       // across the outer ejecta apron. Reversing the order changes overlaps.
       h[i]=mix(surface-bowl+rim+uplift,h[i],fade(1,1.55,d))
     }
   }
   const first=()=>stamp(cx-22,cy,p.radius,p.cut/100,p.peak/100)
   const second=()=>stamp(cx-22+p.offset,cy-7,p.radius*.56,p.cut/160,0)
   if(p.reverse)second()
   first()
   if(!p.reverse&&p.offset!=null)second()
   return h
 }
 function dunes(mode,seed,p){
   const [dx,dy]=azimuth(p.angle??90),surface=local(seed)
   const h=surface.map(v=>.535+.13*(v-.5))
   if(mode==='linear'||mode==='transverse'){
     const side=mode==='linear'
     for(let i=0;i<N;i++){
       const x=i%W-cx,y=floor(i/W)-cy
       const a=x*dx+y*dy,b=x*dy-y*dx
       const v=(side?b:a)/p.pitch+p.bend/100*(noise(x/48,y/48,seed+21)-.5)
       const phase=v-floor(v),crest=side ? .5 : .72
       const ramp=phase<crest?phase/crest:(1-phase)/(1-crest)
       h[i]+=p.rise/100*ramp**1.25
     }
     return h
   }
   // Crescent horns are mirrored when the arms stay anchored upwind.
   for(let j=0;j<12;j++){
     const x0=((j%4)+.4+.22*hash(j,13,seed))*W/4
     const y0=(floor(j/4)+.36+.26*hash(j,11,seed))*H/3
     const size=p.radius*(.75+.4*hash(j,15,seed))
     for(let i=0;i<N;i++){
       const x=(i%W-x0)/size,y=(floor(i/W)-y0)/size
       if(abs(x)>2||abs(y)>2)continue
       let rise
       if(mode==='star'){
         const r=hypot(x,y),a=atan2(y,x)
         const arms=(.5+.5*cos(p.arms*a+r*p.curve/30+j))**3
         rise=clamp(1-r*.68)**1.2*(.55+.45*arms)
       }else{
         const along=x*dx+y*dy,across=x*dy-y*dx
         const bow=(mode==='barchan'?1:-1)*p.bend/100*(across**2-.35)
         if(abs(across)>=1)continue
         const a=(along-bow)/(along<bow ? .52 : .25)
         rise=bell(a)*sqrt(1-across*across)
       }
       h[i]+=p.rise/100*rise
     }
   }
   return h
 }
 function waterSurface(h,wetted,tilt){
   const surface=h.map((z,i)=>max(z,wetted[i]??z))
   const map=wetted.map((z,i)=>z>h[i] ? .28+3*(z-h[i]):NaN)
   return {h:surface,surface,map:map.some(Number.isFinite)?map:null,palette:'water',strength:.88,tilt}
 }
 function ice(mode,seed,p){
   const terrain=local(seed,'plain'),irregular=local(seed,'ridge')
   const valley=grid(),wet=grid(-2)
   for(let i=0;i<N;i++){
     const x=i%W-cx,y=floor(i/W),u=y/H
     const path=10*sin(3*u+seed),side=abs(x-path)
     const z=.235+.16*(1-u)+.12*(terrain[i]-.5)
     const trough=z+.51*fade(16,57,side)+.113*(irregular[i]-.45)*fade(21,62,side)
     if(mode==='cirque'||mode==='tarn'){
       const r=hypot((x-path)/p.radius,(y-63)/(p.radius*1.03))
       const opening=fade(57,107,y)*(1-fade(8,p.radius,side))
       const floorHeight=.66-p.cut/100+.045*(terrain[i]-.5)
       const body=.66+.18*fade(1,0,r)+.26*(irregular[i]-.5)
       const bowl=mix(floorHeight+.092*r*r,body,fade(.61,1.14,r))
       valley[i]=mix(bowl,.52-.19*u,opening)+.10*bell((y-86)/5)*opening
     }else if(mode==='hanging'){
       const channel=abs(y-62-.13*x-6*sin(x/28))
       const floorHeight=z+p.step/100+.08*clamp((x-42)/68)
       const offshoot=mix(floorHeight,trough,fade(p.radius*.42,p.radius,channel))
       valley[i]=min(trough,mix(trough,offshoot,fade(20,40,x)))
     }else if(mode==='lateral'){
       const alignment=abs(side-p.radius)
       valley[i]=trough+p.rise/100*bell(alignment/p.width)*(1+.56*(irregular[i]-.5))
     }else if(mode==='terminal'){
       const arc=y-(p.limit-.010*(x-path)**2)
       valley[i]=trough+p.rise/100*bell(arc/p.width)*fade(44,23,side)*(1+.57*(irregular[i]-.5))
     }else{
       valley[i]=.38+.16*(terrain[i]-.5)
       if(mode==='esker'){
         const d=x-p.bend/100*(31*sin(u*8+seed)+12*cos(u*18)+4*sin(u*46))
         valley[i]+=p.rise/100*bell(d/p.width)*(1+.44*(irregular[i]-.5))
       }
     }
   }
   if(mode==='tarn'){
     // Locate the deepest part of the central bowl. Follow the priority-flood
     // escape route and measure its saddle on the original, unfilled terrain.
     let bottom=63*W+cx
     for(let i=40*W;i<79*W;i++)if(abs(i%W-cx)<p.radius*.51&&valley[i]<valley[bottom])bottom=i
     const {next}=t.drain(valley.slice())
     let saddle=valley[bottom]
     for(let i=bottom;i!==-1;i=next[i])saddle=max(saddle,valley[i])
     const level=mix(valley[bottom],saddle,p.level/100)
     const queue=[bottom],seen=new Uint8Array(N)
     seen[bottom]=1
     for(let n=0;n<queue.length;n++){
       const i=queue[n]
       wet[i]=level
       for(const d of [1,-1,W,-W,W-1,W+1,1-W,-1-W]){
         const j=i+d
         if(seen[j]||j<0||j>=N||abs(i%W-j%W)>1||valley[j]>=level)continue
         queue.push(j);seen[j]=1
       }
     }
   }
   if(mode==='drumlin'||mode==='kettle'){
     const [a,b]=azimuth(p.angle??40)
     for(let j=0;j<p.count;j++){
       const u=W*hash(j,2,seed),v=H*hash(j,9,seed),r=p.radius*(.58+.6*hash(j,11,seed))
       const len=r*(mode==='drumlin'?p.length:1)
       for(let y=max(0,floor(v-len));y<=min(H-1,v+len);y++)for(let x=max(0,floor(u-len));x<=min(W-1,u+len);x++){
         const along=((x-u)*a+(y-v)*b)/len,cross=((x-u)*b-(y-v)*a)/r
         const d=hypot(along,cross),i=x+y*W
         if(d>1)continue
         if(mode==='drumlin')valley[i]+=p.rise/100*disk(d,1.45)*(1-.55*along)
         else valley[i]-=p.cut/100*disk(d,1.45)
       }
     }
     if(mode==='kettle')wet.fill(p.level/100)
   }
   return waterSurface(valley,wet,p.view)
 }
 function deposits(mode,seed,p){
   const f=local(seed),rough=local(seed,'ridge')
   const h=grid(),wet=grid(-2)
   for(let i=0;i<N;i++){
     const x=i%W,y=floor(i/W),u=x/W,v=y/H
     const detail=.105*(f[i]-.5)+.026*(rough[i]-.55)
     const base=.355+.11*(1-v)+detail
     if(mode==='mesa'){
       const r=hypot((x-cx)/1.44,y-cy)+p.rag*(f[i]-.5)
       const top=1-fade(p.radius,p.radius+p.wall,r)
       const apron=1-fade(p.radius,p.radius+2.6*p.wall,r)
       h[i]=base+p.rise/100*(.8*top+.2*apron)
     }
     if(mode==='fan'||mode==='apron'){
       const a=mode==='apron'?3:1
       let ridge=.47+detail*2,deposit=0
       for(let j=0;j<a;j++){
         const x0=cx+(j-(a-1)/2)*(p.gap??0)
         const dx=x-x0,dy=y-36
         ridge=min(ridge,.095+.34*fade(4,22,abs(dx+3*sin(y/12+j))))
         if(dy<0)continue
         const dist=hypot(dx,dy),theta=atan2(dx,dy)
         const span=p.arc*PI/360
         const within=1-fade(.75*span,span,abs(theta))
         const cone=within*max(0,1-dist/p.radius)
         const groove=1-.18*bell(sin(17*theta+.6*noise(dx/22,y/27,seed))*4)
         deposit=max(deposit,cone*p.rise/100*groove)
       }
       h[i]=base+max(deposit,ridge*fade(43,26,y))
     }
     if(mode==='bars'||mode==='levee'||mode==='terrace'||mode==='braid'){
       const curve=sin(v*9+seed),bend=p.bend*curve
       const across=x-cx-bend-4*sin(v*19+seed),dist=abs(across)
       const low=.273+.085*(1-v)
       let banks=.04+.38*fade(40,93,dist)+detail*.54
       if(mode==='terrace')banks+=p.rise/100*fade(p.radius,p.radius+5,dist)
       if(mode==='levee')banks+=p.rise/100*bell((dist-p.channel-3)/p.width)
       if(mode==='bars'&&curve*across<0){
         const bar=abs(curve)**2*bell((dist-.85*p.channel)/(p.width+1))
         banks+=p.rise/100*bar
       }
       let bed=dist
       if(mode==='braid')for(let j=1;j<=p.count;j++){
         const branch=across-p.span*sin(v*10+j*3)*cos(v*5+j*.7)
         bed=min(bed,abs(branch))
       }
       h[i]=low+banks-.16*fade(p.channel+3,p.channel-3,bed)
       wet[i]=low
     }
     if(mode==='oxbow'){
       const dy=y-cy,reach=x-cx+36
       const radius=p.radius
       const old=abs(hypot(reach-radius,dy)-radius)
       const trunk=abs(reach)
       const current=min(trunk,old+max(0,p.gap-reach))
       h[i]=base-.19*fade(p.width+3,p.width-3,current)
       wet[i]=.33
     }
     if(mode==='barrier'||mode==='inlet'||mode==='spit'||mode==='tombolo'||mode==='delta'){
       const coast=66+10*sin(v*7+seed)+8*(f[i]-.5)
       const d=x-coast
       const sea=.39
       const shelf=.35-.16*fade(0,134,d)
       let z=mix(.56,shelf,fade(-25,13,d))+detail
       if(mode==='barrier'||mode==='inlet'){
         const center=70+p.offset+5*sin(v*6+seed)+7*(f[i]-.5)
         const along=(y-cy)/p.length
         const ridge=bell((x-center)/p.width)*(1-fade(.65,1,abs(along)))
         const opening=mode==='inlet'?fade(p.gap,p.gap+6,abs(y-p.axis)):1
         z+=.23*ridge*opening
       }else if(mode==='tombolo'){
         const island=hypot(x-177,y-75)
         z+=.41*disk(island/25)
         const line=abs(y-75-p.bend*sin((x-69)/104*PI))
         const span=fade(57,78,x)*fade(181,158,x)
         z+=p.rise/100*span*bell(line/p.width)
       }else if(mode==='spit'){
         const along=(y-17)/p.length
         const line=58+59*sin(1.38*along)-p.bend*fade(.7,1,along)
         const tail=fade(-.05,.05,along)*fade(1,.93,along)
         z+=.205*tail*bell((x-line)/p.width)
       }else {
         const dx=x-48,dy=y-cy
         const extent=dx/p.radius
         const fan=max(0,1-hypot(dx,dy)/p.radius)
         const span=max(5,p.width*clamp(extent))
         z+=.23*sqrt(fan)*(1-fade(.76,1,abs(dy)/span))
         let channel=Infinity
         for(let j=0;j<p.count;j++){
           const trajectory=p.width*clamp(extent)*(j-(p.count-1)/2)/max(1,p.count-1)*1.5+3*sin(x/15+seed)
           channel=min(channel,abs(dy-trajectory))
         }
         z-=.44*fade(4,1.3,channel)
       }
       h[i]=z;wet[i]=sea
     }
   }
   if(mode==='karst'){
     for(let i=0;i<N;i++)h[i]=.48+.12*(f[i]-.5)
     for(let j=0;j<p.count;j++){
       const x=hash(j,1,seed)*W,y=hash(j,5,seed)*H
       const r=p.radius*(.45+.7*hash(j,11,seed))
       for(let v=max(0,floor(y-r));v<=min(H-1,y+r);v++)for(let u=max(0,floor(x-r));u<=min(W-1,x+r);u++){
         const d=hypot(x-u,y-v)/r
         h[u+v*W]-=max(0,1-d)**p.power*p.cut/100
       }
     }
   }
   return waterSurface(h,wet,p.view)
 }
 function scene(mode,seed,p){
   const tilt=p.view
   if(['shield','strato','cinder','dome','maar','collapse'].includes(mode))return {h:cone(mode,seed,p),tilt}
   if(mode==='impact')return {h:impacts(seed,p),tilt}
   if(['linear','transverse','barchan','parabolic','star'].includes(mode))return {h:dunes(mode,seed,p),tilt}
   if(['cirque','tarn','hanging','lateral','terminal','esker','drumlin','kettle'].includes(mode))return ice(mode,seed,p)
   return deposits(mode,seed,p)
 }
 return {scene,cone,impacts,dunes,ice}
}
