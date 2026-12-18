// Synthetic traces. All timings and counts below are inputs or consequences
// of simple teaching models. No device performance counters are read.
;(()=>{
 const {floor,ceil,max,min,abs,sin,cos,hypot,PI}=Math
 const ink='#0f292e',grid='#294850',cream='#f8eed8',faint='#b6cecc'
 const teal='#73d8bd',amber='#ffca76',rust='#ff8961',blue='#89bcf1'
 function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(c,text,x,y,size=23,color=cream,align='left'){
  c.textAlign=align;c.font='600 '+size+'px "Segoe UI", Arial, sans-serif';c.fillStyle=color;c.fillText(text,x,y)
 }
 function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()}
 function header(c,title,metric,detail){
  box(c,0,0,800,540,ink)
  label(c,title,36,55,26)
  label(c,metric,764,57,31,teal,'right')
  label(c,detail,36,96,21,faint)
  box(c,36,119,728,2,grid)
 }
 function footer(c,left,right){
  box(c,36,461,728,2,grid)
  label(c,left,36,509,22,cream)
  label(c,right,764,509,22,amber,'right')
 }
 function bar(c,x,y,w,col,text){
  box(c,x,y,w,42,col)
  if(text&&w>=53)label(c,text,x+w/2,y+28,20,ink,'center')
 }
 function scale(c,x,y,w,h,top,interval){
  for(let m=0;m<=top;m+=interval){
   const u=x+w*m/top
   box(c,u,y,1,h,grid);label(c,m+'',u,y+h+27,18,faint,'center')
  }
 }
 function field(key,title,lo,hi,step,value,unit,hint){return [key,title,lo,hi,step,value,unit,hint]}
 function perf(ids,fields,cue,draw,duration){
  const example={fields,cue:'Illustrative model. '+cue,draw}
  if(duration)example.duration=duration
  lab(17,ids,example)
 }
 function trace(c,values,threshold,top){
  const scale=245/top,bottom=423
  for(let i=0;i<=4;i++){
   const y=bottom-i*245/4;box(c,85,y,672,1,grid);label(c,top*i/4,66,y+6,19,faint,'right')
  }
  label(c,'ms',34,150,18,faint)
  values.forEach((v,i)=>{
   const w=672/values.length
   box(c,85+i*w,bottom-v*scale,w-3,v*scale,v>threshold?rust:teal)
  })
  const y=bottom-threshold*scale
  box(c,85,y,672,2,amber);box(c,632,y-17,125,34,amber)
  label(c,threshold.toFixed(2)+' ms',694,y+7,20,ink,'center')
 }
 const spike=field('peak','Slow frame',12,40,1,32,' ms','Increase the time spent processing one frame.')
 const target=field('fps','Target rate',30,120,5,60,' fps','A faster target gives each frame less time.')
 perf([0,1],[target,spike],'Each bar is one frame. Orange bars miss the target. During a costly frame the dot waits for the next update. Playback is slowed down.',(c,p,t)=>{
  const frames=Array.from({length:42},(_,i)=>i===21?p.peak:11+sin(i*4)+.75*sin(i*1.1))
  const total=frames.reduce((a,b)=>a+b),budget=1000/p.fps,miss=frames.filter(v=>v>budget).length
  header(c,'Frame budget',budget.toFixed(2)+' ms','Target '+p.fps+' fps     /     Average '+(total/frames.length).toFixed(2)+' ms per frame')
  trace(c,frames,budget,40)
  let time=t/6*total,i=0
  while(i<frames.length-1&&time>=frames[i]){time-=frames[i];i++}
  box(c,86,149,669,2,grid);dot(c,92+i*16,150,8,cream)
  footer(c,'42 frames',miss+' over budget')
 },6)
 perf([2],[field('turn','Camera turn',0,90,1,47,'°','Turn from a shadowed alley toward the particle fountain.'),field('particles','Particle load',0,200,5,100,'%','Add transparent work near the fountain.')],'Compare the length of the longest GPU pass with total time. The camera turn changes the visibility of the simulated effects.',(c,p)=>{
  const k=p.turn/90
  const passes=[['Shadows',6-4*k],['Lighting',2+k*2.7],['Transparency',.7+6*k*p.particles/100],['Post effects',1.7]]
  const total=passes.reduce((sum,row)=>sum+row[1],0),worst=passes.reduce((a,b)=>a[1]>b[1]?a:b)
  header(c,'GPU pass times',total.toFixed(2)+' ms','Four sequential passes during a turn from the alley to the fountain')
  for(let i=0;i<4;i++){
   const [name,cost]=passes[i],y=157+i*72
   label(c,name,36,y+28,22)
   box(c,228,y,422,39,grid);box(c,228,y,cost*33,39,name===worst[0]?amber:teal)
   label(c,cost.toFixed(2),763,y+28,22,cream,'right')
  }
  footer(c,'Longest pass',worst[0])
 })
 perf([3],[field('batch','Parts per draw',1,12,1,4,'','Group adjacent fence pieces with the same material.'),field('run','Material run',1,24,1,12,' parts','Keep the same material for more consecutive parts.')],'Each bracket groups compatible fence parts into one draw. A material change starts a new draw even when the previous group has space.',(c,p)=>{
  const groups=[]
  for(let i=0;i<48;i++){
   const mat=floor(i/p.run)%2,prev=groups[groups.length-1]
   if(!prev||prev.mat!==mat||prev.length>=p.batch)groups.push({mat,length:1,start:i})
   else prev.length++
  }
  header(c,'48 fence parts',groups.length+' draws','Two materials    /    Groups can continue across rows')
  for(let i=0;i<48;i++){
   const x=42+i%24*30,y=161+floor(i/24)*139
   box(c,x-2,y+22,30,12,grid);box(c,x-2,y+58,30,12,grid)
   box(c,x,y,23,83,floor(i/p.run)%2?blue:teal)
   dot(c,x+11,y+26,2,ink);dot(c,x+11,y+61,2,ink)
  }
  for(const g of groups){
   let i=g.start
   while(i<g.start+g.length){
    const x=42+i%24*30,y=256+floor(i/24)*139
    const n=min(24-i%24,g.start+g.length-i)
    box(c,x,y,n*30-7,3,amber)
    if(i===g.start)box(c,x,y-9,3,9,amber)
    if(i+n===g.start+g.length)box(c,x+n*30-10,y-9,3,9,amber)
    i+=n
   }
  }
  footer(c,'Setup at 20 µs per draw',(groups.length*.02).toFixed(2)+' ms CPU')
 })
 perf([4],[field('overlap','Early start',0,8,1,5,' ms','Start independent compute before the shadow pass ends.'),field('penalty','Contention',0,100,5,15,'%','Extend each overlapping pass by a fraction of shared time.')],'The final pass waits for both tasks. Compare its finish time with serial execution. The white cursor moves through the simulated frame.',(c,p,t)=>{
  const cost=min(p.overlap,6)*p.penalty*.01,graphics=8+cost,start=8-p.overlap,compute=6+cost
  const join=max(graphics,start+compute)
  const X=v=>179+v*28
  header(c,'Parallel queues',(join+4).toFixed(1)+' ms','A shadow pass and particle compute must finish before compositing.')
  scale(c,179,156,560,244,20,4)
  label(c,'Graphics',36,205);bar(c,X(0),176,graphics*28,blue,'Shadows')
  label(c,'Compute',36,287);bar(c,X(start),258,compute*28,teal,'Particles')
  label(c,'Finish',36,369);bar(c,X(join),340,112,amber,'Composite')
  box(c,X(join),174,2,208,amber);box(c,X(20*t/5),151,2,251,cream)
  footer(c,'Serial time 18 ms','Time saved '+(14-join).toFixed(1)+' ms')
 },5)
 const cost=field('cost','Creation cost',1,24,1,12,' ms','Increase the one-time setup cost per missing entry.')
 function compilation(pipeline){
  return (c,p)=>{
   const n=pipeline?p.ready:p.hits
   const values=Array.from({length:42},(_,i)=>10+(i%5===3&&floor(i/5)>=n?p.cost:0))
   header(c,pipeline?'Pipeline warm-up':'Shader cache',n+' / 8 ready',pipeline?'Eight effects use distinct pipelines for the first time.':'Second visit to eight effects after a cold first visit.')
   trace(c,values,1000/60,40)
   footer(c,(8-n)+' runtime stalls',pipeline?'Preload time '+p.cost*n+' ms':'Compile time '+p.cost*(8-n)+' ms')
  }
 }
 perf([5],[field('hits','Reusable shaders',0,8,1,4,'','Restore more compiled shaders before the second visit.'),cost],'Each uncached shader adds a stall the first time its effect returns. The gold line is a 60 fps budget.',compilation(false))
 perf([6],[field('ready','Prepared pipelines',0,8,1,5,'','Move pipeline creation to the loading phase.'),cost],'Watch first-use spikes disappear as startup time rises. The model assumes serial pipeline creation.',compilation(true))
 perf([7],[field('rate','Shading block side',1,6,1,3,' px','Reuse one shade over a square of neighboring background pixels.')],'Inspect the thin moving stripes outside the center. The center stays at one shade per pixel. The count excludes geometry costs.',(c,p,t)=>{
  const count=72*48+2*ceil(54/p.rate)*ceil(72/p.rate)
  header(c,'Shading rate',count.toLocaleString('en-US')+' shades','Magnified background    /    Full rate in the central band')
  const band=(start,n,rate)=>{
   for(let x=start;x<start+n;x+=rate)for(let y=0;y<72;y+=rate){
    const f=sin(.91*x-.69*y-2*PI*t/4)+cos(.23*x+.08*y)
    box(c,88+x*4,144+y*4,4*min(rate,start+n-x),4*min(rate,72-y),f>.65?teal:f>0?blue:f>-.65?'#4c7695':grid)
   }
  }
  band(0,54,p.rate);band(54,48,1);band(102,54,p.rate)
  for(const x of [304,496]){box(c,x,143,2,288,cream);box(c,x-6,139,14,6,cream)}
  footer(c,'11,232 pixels',p.rate+' × '+p.rate+' background blocks')
 },4)
 perf([8],[field('sheets','Sprite count',1,18,1,10,'','Layer more smoke sprites in the plume.'),field('trim','Margin trim',0,100,5,65,'%','Cut transparent borders while retaining the visible circles.')],'The left panel shows the smoke. The right counts overlapping sprite rectangles before any transparent-pixel rejection. Trim borders and compare the totals.',(c,p,t)=>{
  const bins=new Uint8Array(80*72)
  let fragments=0
  box(c,0,0,800,540,ink)
  box(c,47,146,320,288,grid);box(c,433,146,320,288,grid)
  for(let i=0;i<p.sheets;i++){
   const a=2*PI*t/6,h=(i*.618+t/6)%1,x=40+11*sin(a+i*.76),y=58-h*42,r=7+6*h
   c.beginPath();c.rect(47,146,320,288);c.save();c.clip()
   const g=c.createRadialGradient(47+4*x,146+y*4,0,47+4*x,146+y*4,4*r)
   g.addColorStop(0,'#e1efd5ad');g.addColorStop(1,'#e1efd500')
   dot(c,47+4*x,146+4*y,4*r,g);c.restore()
   const b=r+10-p.trim/10
   for(let u=max(0,floor(x-b));u<min(80,x+b);u++)for(let v=max(0,floor(y-b));v<min(72,y+b);v++){
    bins[u+v*80]++;fragments++
   }
  }
  let peak=0
  bins.forEach((n,i)=>{
   peak=max(n,peak)
   if(n)box(c,433+i%80*4,146+4*floor(i/80),4,4,n===1?teal:n<4?blue:n<7?amber:rust)
  })
  box(c,0,0,800,120,ink);label(c,'Overdraw',36,55,26);label(c,fragments.toLocaleString('en-US')+' fragments',764,57,31,teal,'right')
  label(c,'Visible plume',47,100,21,faint);label(c,'Overlapping rectangles',433,100,21,faint)
  footer(c,'Green 1   /   Blue 2–3   /   Gold 4–6','Coral 7+     Peak '+peak)
 },6)
 perf([9],[field('capacity','Texture pool',2,9,1,4,' slots','Keep more recently used textures resident.'),field('latency','Transfer time',100,1200,50,550,' ms','Delay each missing texture before it becomes sharp.')],'The route requests a texture every 0.6 seconds. A full pool evicts the least recently used texture. Timings assume transfers can overlap.',(c,p,t)=>{
  const route='ABCDEFCBAHGFDABC',i=min(route.length-1,floor(t/.6)),pool=[]
  let loads=0
  for(let j=0;j<=i;j++){
   const id=route[j],hit=pool.findIndex(v=>v.id===id)
   if(hit<0){pool.unshift({id,ready:j*.6+p.latency/1000});loads++}
   else pool.unshift(pool.splice(hit,1)[0])
   pool.length=min(pool.length,p.capacity)
  }
  header(c,'Streaming pool',loads+' transfers','Requests in travel order    /    '+p.latency+' ms to load a texture')
  for(let j=0;j<route.length;j++){
   const x=36+46*j
   box(c,x,152,38,53,j===i?amber:grid);label(c,route[j],x+19,187,24,j===i?ink:faint,'center')
  }
  label(c,'Most recent first',36,263,21,faint)
  for(let j=0;j<p.capacity;j++){
   const obj=pool[j],x=36+81*j
   box(c,x,285,70,114,!obj?grid:obj.ready>t?rust:teal)
   if(obj)label(c,obj.id,x+35,353,32,ink,'center')
  }
  footer(c,'Coral means loading',pool[0].ready>t?'Low detail':'Full detail')
 },9.6)
 perf([10],[field('textures','Texture table',1,8,1,6,' entries','Vary the number of textures used by the same 32 props.'),field('group','Adjacent repeats',1,8,1,3,'','Share an index across consecutive objects.')],'Each prop stores a texture index. Compare the number of texture switches in draw order with one shared descriptor table. This counts bindings only.',(c,p)=>{
  const colors=[teal,blue,rust,amber,'#c7a6dd','#df9bb1','#cece75','#78b2b7']
  const changes=p.textures===1?1:ceil(32/p.group)
  header(c,'Indexed textures',changes+' direct binds','Texture table above    /    Indices on props below')
  for(let i=0;i<p.textures;i++){
   const x=38+91*i;box(c,x,152,73,55,colors[i]);label(c,i,x+36,188,23,ink,'center')
  }
  for(let i=0;i<32;i++){
   const id=floor(i/p.group)%p.textures,x=39+i%16*45,y=258+floor(i/16)*86
   box(c,x,y,36,63,colors[id]);label(c,id,x+18,y+40,21,ink,'center')
  }
  footer(c,'32 props in fixed order','1 shared table')
 })
 perf([11],[field('late','Keep bright pass alive',0,1,1,0,'','Set to 1 if the final composite also reads the first texture.'),field('size','Texture size',4,64,4,16,' MB','Give all temporary textures the same allocation size.')],'Each bar runs from the first write through the final read. If A dies before C starts, their storage can be reused. Colors identify allocation slots.',(c,p)=>{
  header(c,'Texture lifetimes',p.size*(2+p.late)+' MB peak','Four ordered bloom passes    /    Equal-sized temporary textures')
  const names=['Extract','Blur X','Blur Y','Composite']
  for(let i=0;i<4;i++){
   const x=188+142*i;box(c,x,146,1,276,grid);label(c,names[i],x+71,176,20,faint,'center')
  }
  for(let i=0;i<3;i++){
   const y=216+i*73
   label(c,'Texture '+['A','B','C'][i],36,y+29)
   bar(c,191+142*i,y,i===0&&p.late?560:276,i===1?blue:i===2&&p.late?amber:teal,'Slot '+(i===2&&!p.late?1:i+1))
  }
  footer(c,'3 logical textures',p.late?'A and C overlap':'A and C share slot 1')
 })
})()
