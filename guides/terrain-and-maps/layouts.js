function mapEngine(terrain,dungeon){
 const {paint,hash,layers,mix,W,H,area,neighbors,random,min,max,abs,sin,cos,PI,floor,hypot,sqrt,clamp}=terrain
 // Map outputs and explicitly staged design studies. Coordinates are in 960 × 648 pixels.
 // The terrain is fixed as the map layers change. Keep one backdrop per map type.
 const mapBackdrops=new Map()
 function backdrop(ctx,type,seed){
  if(!ctx.canvas)return paint(ctx,type,seed)
  const cached=mapBackdrops.get(type)
  if(cached?.seed===seed){
    ctx.putImageData(cached.image,0,0)
    return cached.heights
  }
  const heights=paint(ctx,type,seed)
  mapBackdrops.set(type,{seed,heights,image:ctx.getImageData(0,0,960,648)})
  return heights
 }

 // One frontier supports both a point-to-point route and multi-source ownership.
 // Indexed binary heap avoids allocating an object for every improved path.
 function terrainSearch(h,starts,goal,grade,high,guidance){
  const distance=new Float64Array(area).fill(Infinity),rank=new Float64Array(area)
  const heap=new Int32Array(area+1),at=new Int32Array(area)
  const owner=new Int32Array(area),prev=new Int32Array(area).fill(-1)
  let length=0
  function add(i,g){
    distance[i]=g
    const x=abs(i%W-goal%W),y=abs(floor(i/W)-floor(goal/W))
    // Octile distance is a lower bound with nonnegative terrain penalties.
    rank[i]=g+guidance*(max(x,y)+.414*min(x,y))
    let k=at[i]||++length
    while(k>1&&rank[heap[k>>1]]>rank[i]){
      heap[k]=heap[k>>1];at[heap[k]]=k;k>>=1
    }
    heap[k]=i;at[i]=k
  }
  starts.forEach((i,j)=>{add(i,0);owner[i]=j})
  while(length){
    const i=heap[1],last=heap[length--]
    at[i]=-1
    if(i===goal)break
    if(length){
      let k=1
      while(2*k<=length){
        let j=2*k
        if(j<length&&rank[heap[j+1]]<rank[heap[j]])j++
        if(rank[heap[j]]>=rank[last])break
        heap[k]=heap[j];at[heap[k]]=k;k=j
      }
      heap[k]=last;at[last]=k
    }
    for(let a=0;a<8;a++){
      const j=i+neighbors[a]
      if(j<0||j>=area||at[j]<0||abs(j%W-i%W)>1)continue
      const c=distance[i]+(a<4?1:1.414)+grade*(h[i]-h[j])**2+high*max(0,h[j]-.48)**2
      if(c<distance[j]){prev[j]=i;owner[j]=owner[i];add(j,c)}
    }
  }
  return {owner,prev,at}
 }

 // On each scanline, all squared-distance curves share the same x² term.
 // Their lower envelope is a sequence of runs ordered by site x. Crossing
 // points delimit those runs, so extra Lloyd passes stay interactive.
 function partitionRegions(sites,passes,fraction,axis2){
  const owner=new Int32Array(area)
  const order=sites.map((_,i)=>i),cost=new Float64Array(sites.length)
  const run=new Int32Array(sites.length),begin=new Float64Array(sites.length)
  for(let pass=0;pass<=passes;pass++){
    order.sort((i,j)=>sites[i][0]-sites[j][0])
    const totals=sites.map(()=>[0,0,0])
    for(let y=0;y<H;y++){
      let length=0
      for(const i of order){
        const [x0,y0]=sites[i]
        cost[i]=axis2*x0*x0+(2*y-y0)**2
        let start=0
        while(length){
          const prev=run[length-1],dx=x0-sites[prev][0]
          // Convert the crossing to a grid coordinate. One sample is two pixels.
          start=dx===0?(cost[i]<cost[prev]?-1:W):(cost[i]-cost[prev])/(4*axis2*dx)
          if(start>begin[length-1])break
          length--
        }
        if(!length)start=0
        if(start<W){run[length]=i;begin[length++]=start}
      }
      for(let k=0;k<length;k++){
        const i=run[k],lo=Math.ceil(begin[k]),hi=k+1<length?Math.ceil(begin[k+1]):W
        if(pass===passes)owner.fill(i,y*W+lo,y*W+hi)
        else{
          const n=hi-lo,t=totals[i]
          t[0]+=n*(lo+hi-1);t[1]+=n*2*y;t[2]+=n
        }
      }
    }
    if(pass<passes)totals.forEach(([x,y,n],i)=>{
      if(n)sites[i]=[mix(sites[i][0],x/n,fraction),mix(sites[i][1],y/n,fraction)]
    })
  }
  return owner
 }

 // Changing the chamber or waterline reuses the same rock section.
 let rockSlice
 function cutawayNoise(seed,step){
  if(rockSlice?.seed===seed&&rockSlice.step===step)return rockSlice
  const columns=Math.ceil(960/step)
  const roof=new Float64Array(columns),noise=new Float64Array(columns*Math.ceil(648/step))
  for(let x=0;x<960;x+=step)roof[x/step]=166+146*(layers(x/204,0,seed,5)-.5)+55*cos(x/107)
  let i=0
  for(let y=0;y<648;y+=step)for(let x=0;x<960;x+=step)noise[i++]=layers(x/190,y/190,seed,5)
  return rockSlice={seed,step,roof,noise}
 }

 function layout(ctx,kind,s,options={}){
  const r=random(s),ink='#19383c',cream='#fff0c8',blue='#71cddb',orange='#d4582b'
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function dot(x,y,d,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,d,0,2*PI);ctx.fill()}
  function stroke(points,c,w,close=false){
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
    if(close)ctx.closePath()
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()
  }
  function text(x,y,t,col=cream,size=23){
    ctx.font='bold '+size+'px Segoe UI, sans-serif';ctx.textAlign='center'
    ctx.fillStyle=col;ctx.fillText(t,x,y)
  }
  function badge(x,y,t,c=orange){
    dot(x,y,24,ink);dot(x,y,20,c);text(x,y+7,t,'#fff',21)
  }
  if(kind==='unitFaces'||kind==='greedyFaces'){
    // Merge coplanar faces on one exposed side of the cave slice.
    const step=16,cols=60,rows=41,slice=cutawayNoise(s,step)
    const faces=new Uint8Array(cols*rows)
    const colors=['','#87ac6a','#bd8556','#98664b','#764838']
    const maxW=kind==='unitFaces'?1:options.runWidth??16
    const maxH=kind==='unitFaces'?1:options.runHeight??6
    let count=0
    for(let i=0;i<faces.length;i++){
      const x=i%cols*step,y=floor(i/cols)*step,n=slice.noise[i],roof=slice.roof[i%cols]
      const cave=hypot((x-476)/240,(y-377)/108)<.8+.46*n||abs(y-404-75*sin(x/130))<24+n*37
      if(y<roof||cave){
        rect(x,y,step,step,y<roof?'#bad9da':y>484?'#35788a':'#122e36')
      }else{
        const band=sin(y*.036+1.6*sin(x/113)+n*2)
        faces[i]=y<roof+18?1:band>.5?2:band<-.55?4:3
      }
    }
    for(let i=0;i<faces.length;i++){
      const material=faces[i]
      if(!material)continue
      const u=i%cols,v=floor(i/cols)
      let a=1,b=1
      while(a<maxW&&u+a<cols&&faces[i+a]===material)a++
      extend:while(b<maxH&&v+b<rows){
        for(let k=0;k<a;k++)if(faces[i+cols*b+k]!==material)break extend
        b++
      }
      for(let j=0;j<b;j++)faces.fill(0,i+j*cols,i+j*cols+a)
      rect(u*step,v*step,a*step,b*step,'#452e25')
      rect(u*step+1,v*step+1,a*step-2,b*step-2,colors[material])
      count++
    }
    const x=kind==='unitFaces'||options.reference?20:701
    rect(x,16,239,54,ink)
    text(x+120,52,count+' faces',cream,30)
    return
  }
  if(kind==='marchSquares'){
    // Positive field values are rock. At the zero contour, interpolate edge
    // crossings, then choose connectivity from the center in saddle cells.
    const size=options.sample??24,iso=options.threshold??0
    const nx=Math.ceil(960/size)+1,ny=Math.ceil(648/size)+1
    const samples=[],segments=[]
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=i*size,y=j*size,n=layers(x/190,y/190,s,5)
      const roof=166+146*(layers(x/204,0,s,5)-.5)+55*cos(x/107)
      const vault=108*(hypot((x-476)/240,(y-377)/108)-.8-.46*n)
      const tube=abs(y-404-75*sin(x/130))-24-n*37
      samples.push([x,y,min(y-roof,vault,tube)-iso])
    }
    rect(0,0,960,648,'#122e36')
    // Keep sky behind the surface even on seeds with very low hills.
    for(let i=0;i<nx-1;i++){
      const x=i*size,roof=166+146*(layers(x/204,0,s,5)-.5)+55*cos(x/107)
      rect(x,0,size,roof+iso+size,'#bad9da')
    }
    rect(0,484,960,164,'#35788a')
    function polygon(points,c){
      ctx.beginPath()
      for(const [x,y] of points)ctx.lineTo(x,y)
      ctx.closePath();ctx.fillStyle=c;ctx.fill()
    }
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const start=j*nx+i,x=i*size,y=j*size
      const corners=[samples[start],samples[start+1],samples[start+nx+1],samples[start+nx]]
      const band=sin(y*.074+2*sin(x/93)+layers(x/190,y/190,s,5)*3)
      const rock=band>.6?'#9e714e':band<-.6?'#674837':'#815b40'
      const mask=corners.reduce((m,p,k)=>m|((p[2]>=0)<<k),0)
      if(mask===0)continue
      if(mask===15){rect(x,y,size,size,rock);continue}
      const points=[],edges=[]
      for(let k=0;k<4;k++){
        const a=corners[k],b=corners[(k+1)%4]
        if(a[2]>=0)points.push(a)
        if((a[2]>=0)===(b[2]>=0))continue
        const t=a[2]/(a[2]-b[2])
        edges[k]=[mix(a[0],b[0],t),mix(a[1],b[1],t)]
        points.push(edges[k])
      }
      if(mask===5||mask===10){
        const center=corners.reduce((v,p)=>v+p[2],0)>=0
        if(center)polygon(points,rock)
        for(let k=0;k<4;k++)if((corners[k][2]>=0)!==center){
          const a=edges[(k+3)%4],b=edges[k]
          if(!center)polygon([a,corners[k],b],rock)
          segments.push([a,b])
        }
      }else{
        polygon(points,rock)
        segments.push(edges.filter(Boolean))
      }
    }
    for(const segment of segments)stroke(segment,cream,3)
    return
  }
  if(kind.startsWith('section')){
    // An authored vertical slice of a scalar field. This is a cutaway, not a meshing benchmark.
    const step=kind==='sectionBlocks'?24:options.cell??3
    const width=240*(options.cavity??100)/100,clearance=(options.clearance??100)/100
    const waterLine=648-(options.water??164)
    const slice=cutawayNoise(s,step)
    let index=0
    for(let y=0;y<648;y+=step)for(let x=0;x<960;x+=step){
      const n=slice.noise[index++],roof=slice.roof[x/step]
      let cave=hypot((x-476)/width,(y-377)/108)<.8+.46*n||abs(y-404-75*sin(x/130))<(24+n*37)*clearance
      if(kind==='sectionSolid')cave=false
      if(kind==='sectionTube')cave=abs(y-399-(options.swing??95)*sin(x/125))<(options.bore??45)
      if(kind==='sectionNoise')cave=n>.54&&y>roof+43
      const band=sin(y*.074+2*sin(x/93)+n*3)
      const c=y<roof?'#bad9da':cave?y>waterLine?'#35788a':'#122e36':y<roof+18?'#749151':band>.6?'#9e714e':band<-.6?'#674837':'#815b40'
      rect(x,y,step,step,c)
    }
    return
  }
  if(kind.startsWith('town')){
    backdrop(ctx,'chain',s)
    rect(0,0,960,648,'#ede2c66b')
    const river=y=>390+60*sin(y/103+s*.23)+y*.22
    const riverpath=Array.from({length:165},(_,i)=>[river(i*4),i*4])
    stroke(riverpath,cream,47);stroke(riverpath,'#41899d',39)
    const paths=[]
    if(kind==='townGrid'||kind==='townLots'||kind==='townHouse'){
      for(let x=62;x<960;x+=106)paths.push([[x,0],[x,648]])
      for(let y=57;y<648;y+=90)paths.push([[0,y],[960,y]])
      for(let x=62;x<910;x+=106)for(let y=57;y<610;y+=90){
        if(abs(river(y)-x-52)<90)continue
        if(kind==='townGrid')continue
        const cols=options.columns??3,rows=options.rows??2,dx=87/cols,dy=72/rows
        for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
          rect(x+10+dx*i,y+9+j*dy,dx-2,dy-2,'#e1cc9a')
          if(kind==='townHouse'){
            const h=(14+r()*13)*(options.depth??100)/100,margin=options.setback??3
            rect(x+10+margin+29*i,y+15+j*36,27-2*margin,h,'#643e2a')
            rect(x+10+margin+29*i,y+11+j*36,27-2*margin,h,r()<.5?'#b7583c':'#d18b53')
          }
        }
      }
    }else if(kind==='townRadial'){
      const spokes=options.spokes??12
      for(let i=0;i<spokes;i++){
        let a=i*2*PI/spokes
        paths.push([[300,305],[300+700*cos(a),305+700*sin(a)]])
      }
      for(let d=80;d<700;d+=options.ringStep??88)paths.push(Array.from({length:81},(_,i)=>[300+d*cos(i*PI/40),305+d*sin(i*PI/40)]))
    }else{
      const bend=(options.bend??100)/100
      for(let d=-350;d<=350;d+=85)if(abs(d)>40)paths.push(riverpath.map(([x,y])=>[480+(x-480)*bend+d,y]))
      const focus=options.crossRow??4
      const crossings=[1,2,3,4,5,6,7].sort((a,b)=>abs(a-focus)-abs(b-focus)).slice(0,options.crossings??1)
      for(let y=60;y<648;y+=options.crossStep??90){
        if(kind==='townBridge'&&!crossings.includes(1+(y-60)/90))paths.push([[0,y],[river(y)-40,y]],[[river(y)+40,y],[960,y]])
        else paths.push([[0,y],[960,y]])
      }
    }
    for(let k=0;k<2;k++)for(const p of paths)stroke(p,k?cream:ink,k?7:11)
    return
  }
  if(['direct','route','scatter','space','cluster','mask','sites','label','collide'].includes(kind)){
    const h=backdrop(ctx,'chain',s)
    if(kind==='direct'||kind==='route'){
      const start=41+W*166,goal=436+W*151,route=[goal]
      if(kind==='route'){
        const showSearch=options.topic==='a-and-dijkstra'
        const {prev,at}=terrainSearch(h,[start],goal,options.grade??4800,options.high??32,(options.estimate??0)/100)
        if(showSearch){
          // Merge adjacent explored pixels into runs, keeping redraws inexpensive.
          for(let y=0;y<H;y++){
            let begin=-1
            for(let x=0;x<=W;x++){
              if(x<W&&at[y*W+x]===-1){if(begin===-1)begin=x}
              else if(begin!==-1){rect(begin*2,y*2,2*(x-begin),2,'#ee6d27a3');begin=-1}
            }
          }
        }
        while(route.at(-1)!==start)route.push(prev[route.at(-1)])
      }else route.push(start)
      const pts=route.map(i=>[i%W*2,floor(i/W)*2])
      stroke(pts,ink,13);stroke(pts,cream,7)
      badge(82,332,'A');badge(872,302,'B')
      return
    }
    if(['label','collide'].includes(kind)){
      const names=['Beacon','Hollow','Moss','Forge','Dale','Pine','Vale','Falls','Pass','Ash','North','Oak']
      const size=options.size??23,scale=size/23
      for(let i=0;i<names.length;i++){
        const x=117+i%4*206+(i%2?-54:44),y=106+floor(i/4)*205+25*r()
        dot(x,y,9,orange);dot(x,y,5,cream)
        const cy=kind==='label'&&i%2?y+(options.offset??42):y-35
        rect(x-66*scale,cy-20*scale,132*scale,40*scale,ink);text(x,cy+8*scale,names[i],cream,size)
      }
      return
    }
    const pts=[],centers=Array.from({length:options.groves??22},()=>[r()*960,r()*648])
    const sites=kind==='sites',spread=(options.spread??100)/100
    const gap=options.spacing??(sites?120:28)
    // Convert the original squared thresholds to their rounded display values.
    const gap2=sites?13800*(gap/120)**2:790*(gap/28)**2
    for(let k=0;k<15000&&pts.length<(sites?12:options.trees??390);k++){
      let x=r()*960,y=r()*648
      if(kind==='cluster'){
        const c=centers[floor(r()*centers.length)];x=c[0]+(r()+r()-1)*102*spread;y=c[1]+(r()+r()-1)*105*spread
      }
      const i=floor(y/2)*W+floor(x/2)
      if((kind==='mask'||sites)&&(h[i]>(options.ceiling??.47)||abs(h[i+1]-h[i-1])>(options.slope??.024)))continue
      if(['space','mask','sites'].includes(kind)&&pts.some(([a,b])=>(x-a)**2+(y-b)**2<gap2))continue
      pts.push([x,y])
    }
    for(const [x,y] of pts.sort((a,b)=>a[1]-b[1])){
      if(sites){badge(x,y,'⌂');continue}
      dot(x+3,y+3,10,'#203d3566');dot(x,y,10,'#183b31');dot(x-2,y-2,7,'#428051');dot(x-4,y-4,4,'#86ac65')
    }
    return
  }
  if(['vor','lloyd','hex','square','jitter','points','tri'].includes(kind)){
    const h=backdrop(ctx,'isle',s)
    const jx=(options.jitterX??62)/100,jy=(options.jitterY??68)/100
    const sites=Array.from({length:options.count??55},(_,i)=>kind==='jitter'?[(i%11+.5+jx*(r()-.5))*960/11,(floor(i/11)+.5+jy*(r()-.5))*648/5]:[960*r(),648*r()])
    if(kind==='hex'||kind==='square'){
      const hex=kind==='hex',n=hex?6:4,side=hex?options.radius??43:53
      const angle=(options.rotation??0)*PI/180,dx=hex?sqrt(3)*side:75,dy=hex?1.5*side:75
      const ox=dx*Math.round(480/dx),oy=2*dy*Math.round(324/(2*dy))
      const corners=Array.from({length:n},(_,k)=>[side*cos((2*k+1)*PI/n+angle),side*sin((2*k+1)*PI/n+angle)])
      for(let j=-Math.ceil(820/dy);j<=820/dy;j++)for(let i=-Math.ceil(820/dx);i<=820/dx;i++){
        const u=(hex?i+(j%2)*.5:i)*dx,v=j*dy
        const x=ox+u*cos(angle)-v*sin(angle),y=oy+u*sin(angle)+v*cos(angle)
        if(x<-side||y<-side||x>960+side||y>648+side)continue
        stroke(corners.map(([a,b])=>[x+a,y+b]),'#fff2c9ad',2,true)
      }
      return
    }
    if(!['points','jitter'].includes(kind)){
      const passes=kind==='lloyd'?options.passes??4:0
      const fraction=(options.fraction??100)/100,axis2=(options.axisCost??1)**2
      let owner
      if(options.topic==='weighted-region-growth'){
        const starts=sites.map(([x,y])=>floor(y/2)*W+floor(x/2))
        owner=terrainSearch(h,starts,-1,options.grade??4800,0,0).owner
      }else owner=partitionRegions(sites,passes,fraction,axis2)
      const links=new Set()
      for(let i=W;i<area;i++)if(i%W)for(let d of [1,W])if(owner[i]!==owner[i-d]){
        if(kind!=='tri')rect(i%W*2,floor(i/W)*2,2.4,2.4,cream)
        else links.add(min(owner[i],owner[i-d])*sites.length+max(owner[i],owner[i-d]))
      }
      for(const key of links){
        const a=sites[floor(key/sites.length)],b=sites[key%sites.length]
        if(hypot(a[0]-b[0],a[1]-b[1])<=(options.span??400))stroke([a,b],cream,2.6)
      }
    }
    for(const [x,y] of sites){dot(x,y,7,ink);dot(x,y,4,'#ffc075')}
    return
  }
  dungeon(ctx,kind,s,{rect,dot,badge,stroke,text,ink,cream,blue,orange},options)
 }
 return layout
}
