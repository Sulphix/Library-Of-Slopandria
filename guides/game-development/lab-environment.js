// Real-time alpine studies. All random samples are keyed so a slider changes
// one property without respawning the plants, clouds or waves around it.
;(()=>{
 const {sin,cos,PI,exp,sqrt,pow,round,floor,max,min,abs,hypot}=Math,T=2*PI
 const clamp=x=>max(0,min(1,x)), mod=(x,n)=>x-n*floor(x/n)
 const R=i=>mod(sin(i*12.9898+7.13)*43758.545,1)
 function mix(a,b,x){x=clamp(x);return '#'+[1,3,5].map(i=>round(parseInt(a.slice(i,i+2),16)*(1-x)+parseInt(b.slice(i,i+2),16)*x).toString(16).padStart(2,'0')).join('')}
 const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const oval=(c,col,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,T);c.fillStyle=col;c.fill()}
 function path(c,a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])}
 function poly(c,col,...a){path(c,a);c.closePath();c.fillStyle=col;c.fill()}
 function line(c,col,w,...a){path(c,a);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function grad(c,y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
 }
 function glow(c,x,y,r,color,amount=1){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color+'00')
  c.save();c.globalAlpha*=clamp(amount);rect(c,g,x-r,y-r,r*2,r*2);c.restore()
 }
 function field(k,name,v,hint,unit='%',lo=0,hi=100,step=1){return [k,name,lo,hi,step,v,unit,hint]}
 function demo(section,positions,fields,cue,draw,duration){
  const config={fields,cue,draw:(c,p,t)=>draw(c,p,duration?t*T/duration:0)}
  if(duration)config.duration=duration
  lab(section,positions,config)
 }
 function pine(c,x,y,h,lean=0,shade='#174a43',simple=false){
  c.save();c.translate(x,y);c.scale(h,h)
  c.transform(1,0,-lean,1,0,0)
  rect(c,'#472f2d',-.019,-.76,.038,.76)
  for(let i=0;i<(simple?3:6);i++){
   const j=simple?i*2:i,w=.092+.027*j,z=-.73+.119*j
   poly(c,shade,-w,z,0,z-.27,w,z,.035,z-.024,0,z+.022)
   if(!simple){
    poly(c,'#ffe79d2f',w,z,0,z-.27,.043,z-.025)
    poly(c,'#031d3150',-w,z,0,z-.27,-.052,z-.045)
    for(let d=-1;d<=1;d+=2)poly(c,shade,w*d*.53,z-.14,w*d*1.12,z+.03,w*d*.55,z-.033)
   }
  }
  c.restore()
 }
 function cabin(c,x,y,s,door=.62,lamps=0){
  c.save();c.translate(x,y);c.scale(s,s)
  oval(c,'#09282662',-15,0,146,12)
  rect(c,'#653e30',-115,-76,67,76)
  for(let i=1;i<8;i++)rect(c,'#342b2666',-115,-i*9,67,2)
  poly(c,'#bd7147',-50,0,-50,-76,0,-132,50,-76,50,0)
  for(let i=-5;i<5;i++)rect(c,'#74433174',i*9,-78,2,78)
  rect(c,'#703e38',-78,-126,14,42);rect(c,'#432f2d',-81,-131,20,6)
  poly(c,'#934132',-132,-73,-79,-135,0,-135,-48,-73)
  for(let i=0;i<8;i++)line(c,'#632d304f',2,-78+i*10,-133,-128+i*10,-75)
  line(c,'#422a2a',10,-132,-73,-54,-73,0,-134,57,-72)
  line(c,'#ffdea8',4,-58,-75,0,-138,58,-75)
  rect(c,'#452a29',-18,-57,36,57);rect(c,mix('#282333','#ffe7a7',door),-14,-53,28,53)
  oval(c,'#f1ae59',8,-24,2,2)
  for(const u of [-100,-73,25]){
   rect(c,'#4e302a',u,-52,19,23);rect(c,mix('#92c7bb','#ffcb63',lamps),u+2,-50,15,19)
   rect(c,'#754035',u+8,-50,2,19);rect(c,'#754035',u,-41,18,2)
   if(lamps)glow(c,u+9,-40,35,'#ffc549',.53*lamps)
  }
  oval(c,'#60372e',0,-93,9,9);oval(c,'#f9d091',0,-93,6,6)
  c.restore()
 }
 function clouds(c,phase,coverage,depth){
  for(let k=0;k<8;k++){
   const x=mod(233*k+140*sin(phase)+240,1280)-240,y=51+R(k+2)*105
   c.save();c.globalAlpha=coverage*.84
   for(let j=0;j<13;j++){
    const i=23*k+j,r=17+R(i)*39
    oval(c,grad(c,y-r,r*1.6,'#fff8dd',mix('#f7ecd9','#526778',depth)),x+R(i+3)*192-96,y-r*.27,r*1.35,r*.61)
   }
   c.restore()
  }
 }
 // Separate depth planes keep distant color loss independent of near detail.
 function vista(c,p={},a=0){
  const day=(p.sun??68)/100,night=p.moon!==undefined||p.stars!==undefined,moon=(p.moon??55)/100
  const blue=(p.blue??74)/100,smog=(p.halo??6)/100,storm=(p.storm??0)/100
  const top=night?'#101937':mix(mix('#b6d6d2','#166791',blue), '#584463',1-day)
  const base=night?'#6c86a5':mix('#ff9551','#f5eacd',day)
  const horizon=mix(top,base,(p.sky??100)/100)
  rect(c,grad(c,0,295,top,horizon),0,0,800,540)
  if(night)for(let i=0;i<(p.stars??116);i++)oval(c,'#fffbd9',800*R(2*i),279*R(2*i+1),.6+R(3*i),.6+R(3*i))
  const sy=night?83:228-183*day
  glow(c,585,sy,night?100:75+330*smog,night?'#bce3ff':'#fff7cb',night?moon:.5+smog*.5)
  oval(c,night?'#e7ecdc':'#fffde5',585,sy,21,21)
  if(storm||p.clouds||p.shade||p.breaks)clouds(c,a,max(storm,(p.clouds??36)/100),(p.depth??61)/100)
  if(storm)rect(c,'#334459'+Math.round(storm*165).toString(16).padStart(2,'0'),0,0,800,330)
  const haze=(p.haze??48)/100,air=mix(horizon,'#efc483',(p.dust??0)/100)
  for(let k=0;k<4;k++){
   const mist=1-exp(-(haze+(p.dust??0)/58)*[2.6,1.3,.55,.13][k])
   const rock=mix(night?'#1e2d49':['#385170','#355362','#234c52','#1a483d'][k],air,mist)
   const sunlit=mix(night?mix('#344767','#d2e7fb',moon):mix('#eca16f','#fffde3',day),air,mist)
   let points=[-10,352]
   for(let x=-10;x<=810;x+=5){
    const y=177+k*45-(1-k*.19)*(47*sin(x*.016+k*3)+17*sin(x*.046+3*k)+10*R(x+k)+29*cos(x*.011+k))
    points.push(x,y)
   }
   poly(c,rock,...points,810,352)
   if(k<2)for(let j=2;j<points.length-2;j+=2){
    const x=points[j],y=points[j+1],z=points[j+3]
    if(y<150+18*k)poly(c,sunlit,x,y,x+5,z,x-8,y+8+R(x)*18)
    else if(z>y)poly(c,'#ffda8b22',x,y,x+5,z,x-31,y+38)
   }
   if(k>=2)for(let j=2;j<points.length;j+=4)pine(c,points[j],points[j+1]+4,12+R(j)*23,0,rock,true)
   if(p.fog!==undefined){
    const density=p.fog/100,fall=p.fall??42,g=c.createLinearGradient(0,346,0,71)
    for(let j=0;j<=12;j++)g.addColorStop(j/12,'rgba(226,236,230,'+(density*exp(-j/12*fall/11)*.85)+')')
    rect(c,g,0,60,800,296)
   }
  }
 }
 function lawn(c){
  rect(c,grad(c,342,198,'#93a25d','#7b8e4a','#385835'),0,342,800,200)
  for(let i=0;i<260;i++)oval(c,i%2?'#383b2327':'#f8da8135',R(i)*800,342+R(i+7)*200,R(i+2)*22,.5+R(i+13)*2)
 }
 function beams(c,p,a){
  const light=(p.volume??70)/100
  glow(c,585,119,380,'#fff8bd',light)
  const w=p.grid??0
  if(w){
   for(let x=0;x<800;x+=w)for(let y=0;y<540;y+=w){
    const f=clamp(1-abs(sin(x*.02+y*.017+a*.5))*2)
    if(f>0)rect(c,'rgba(255,235,174,'+f*light*.49+')',x,y,w,w)
   }
  }else if(p.slots||p.breaks){
   const n=p.slots??6,b=p.breaks??0
   for(let i=0;i<n;i++){
    const x=520-i*114+55*sin(a),width=b?b*(.5+R(i)):49
    poly(c,grad(c,70,423,'#fff8bb09','#fff7ad57','#fffab900'),585+(x-585)*.16,70,585+(x-585+width)*.16,70,x+width,493,x,493)
   }
  }else for(let i=0;i<10;i++)glow(c,505+R(i)*128-90*i,200+32*i,142,'#fff3c1',light*(.28+.07*cos(a+i)))
 }
 function weather(c,p,a){
  const snow=(p.snow??0)/100,n=p.count??round((p.storm??0)*5)
  for(let i=0;i<n;i++){
   const flake=R(i)<snow,d=R(i+12),x=mod(R(i*2)*800-a*800/T*(flake?0:1)+24*sin(a+i),800)
   const y=mod(R(i*2+1)*580+580*a/T*(flake?1:6+round(4*d)),580)-20
   if(flake)oval(c,'#fffff2da',x,y,1+3*d,1+3*d)
   else line(c,'#d7f0ff9a',.6+d,x,y,x-3,y+10+15*d)
  }
 }
 function valley(c,p,a){
  vista(c,p,a);lawn(c)
  const wind=(p.wind??0)/100
  if(p.heat){
   c.save()
   // Offset narrow strips of the building through rising hot air.
   for(let y=201;y<371;y+=3){
    c.save();c.beginPath();c.rect(170,y,370,3);c.clip()
    c.translate((sin(y*.19+a*3)+.45*sin(y*.41+a*5))*p.heat/13*clamp((y-201)/114),0)
    cabin(c,418,369,1.19);c.restore()
   }
   c.restore()
  }else cabin(c,418,369,1.19,.67,p.moon!==undefined||p.stars!==undefined?1:0)
  if(p.volume!==undefined||p.grid||p.slots||p.breaks)beams(c,p,a)
  for(let i=0;i<10;i++)pine(c,(i<5?28:562)+43*(i%5),355+R(i)*100,122+R(i+3)*175,wind*.23*(.6+sin(a*2+i*.38)),i%2?'#193e37':'#245046')
  if(p.wind!==undefined){
   rect(c,'#71472d',469,269,7,172)
   const dx=wind*(.76+.18*sin(2*a)),lift=wind*66
   poly(c,'#d64930',476,270,484+128*dx,350-lift+wind*13*sin(6*a),476,312)
  }
  if(p.shade||p.storm||p.stars!==undefined||p.moon!==undefined){
   const shadow=p.shade/100
   if(p.shade){
    const x=395+398*sin(a),g=c.createLinearGradient(x-220,0,x+220,0)
    g.addColorStop(0,'#1b243d00');g.addColorStop(.5,'#1b243d');g.addColorStop(1,'#1b243d00')
   c.save();c.globalAlpha=.72*shadow;rect(c,g,0,222,800,318);c.restore()
   }else{
    c.save();c.globalAlpha=p.storm?p.storm/170:.76-(p.moon??55)/430
    rect(c,grad(c,210,120,'#14234100','#0a1735'),0,210,800,336);c.restore()
    if(!p.storm)glow(c,366,321,80,'#fca33d',.54)
   }
  }
  if(p.dust)for(let j=0;j<170;j++)oval(c,'#fff1c481',mod(R(j)*800+a*800/T,800),R(j+8)*540+8*cos(a+j),p.dust/55,p.dust/55)
  weather(c,p,a)
 }
 const sky=(positions,f,cue,seconds)=>demo(7,positions,f,cue,valley,seconds)
 const density=field('fog','Lake-level fog',77,'Higher density hides the base of each ridge.')
 sky([0,4],[field('haze','Distance haze',56,'Soften the far peaks before the nearby treetops.')],'Compare the last snow line with the cabin roof. Four depth layers approximate the longer paths through air.')
 sky([1],[field('sun','Sun elevation',56,'Raise the sun and cool the horizon tint.')],'Track the disk and the snow tint. This color study links elevation to a day palette.')
 sky([2],[field('blue','Molecular scatter',78,'Increase the blue component at the zenith.')],'Watch the sky well above the peaks. The gradient illustrates Rayleigh color without spectral integration.')
 sky([3],[field('halo','Aerosol halo',80,'Spread pale light around the sun.')],'Compare the glow near the disk with the upper left corner. A radial halo approximates forward scattering.')
 sky([5,6],[density,field('fall','Height falloff',53,'Confine mist to lower elevations.')],'Look at the valley floor and the snow line. Density decays exponentially with height in each layer.')
 sky([7],[field('volume','Scattered light',78,'Brighten the illuminated air behind the trees.')],'Watch light accumulate along the valley. Layered pools of light stand in for volume scattering.',6)
 sky([8],[field('grid','Cell width',24,'Increase the cell size to expose stair steps.',' px',4,64,2)],'Inspect the diagonal bands. This slice samples the light field once per square to show how coarse froxels lose detail.',6)
 sky([9],[field('slots','Openings',5,'Add slits across the light source.','',1,9)],'Watch the gaps between bright bands. Projected strips illustrate sunlight through moving openings.',7)
 sky([10],[field('breaks','Cloud gap width',75,'Widen the fans of light beneath the clouds.',' px',5,130)],'Follow the projected daylight through gaps in the cloud layer. The rays spread as they approach the ground.',8)
 sky([11],[field('clouds','Coverage opacity',86,'Increase the amount of sky blocked by clouds.'),field('depth','Core shading',76,'Darken the cloud centers.')],'Look for bright tops and shaded cores. Overlapping shaded puffs approximate cloud depth.',12)
 sky([12],[field('shade','Shadow strength',86,'Reduce direct light under the moving cloud.')],'Track the cool band across the meadow and tree trunks as the cloud passes.',8)
 sky([13],[field('sky','Horizon gradient',96,'Separate the horizon color from the zenith.')],'Compare the top edge with the low sky. A fixed sky backdrop stands in for a dome.')
 sky([14],[field('stars','Stars',315,'Add seeded points behind the mountain silhouettes.','',0,800,5)],'Check the dark sky. The mountain ridges hide stars as they overlap.')
 sky([15],[field('moon','Moon intensity',80,'Brighten the snow and the cool ambient light.')],'Compare the snowy peaks with the warm windows. The projected night palette approximates moonlight.')
 sky([16],[field('storm','Storm intensity',75,'Darken the sky and increase rain together.')],'Watch sky, ground lighting and precipitation move together under one weather control.',5)
 sky([17],[field('snow','Snow fraction',66,'Replace fast streaks with slower flakes.'),field('count','Particles',330,'Add more nearby and distant particles.','',10,800,10)],'Compare the speed and shapes of falling particles in the same scene.',5)
 sky([18],[field('wind','Gust strength',75,'Bend trunks and lift the flag in the same wind.')],'Watch the flag and the pines respond with different amplitudes to the shared gust.',5)
 sky([19],[field('dust','Dust density',65,'Warm the distant haze and enlarge nearby motes.')],'Look past the drifting particles. The far ridges lose contrast first.',12)
 sky([20],[field('heat','Heat distortion',60,'Increase the horizontal offsets near the ground.')],'Watch the door frame bend in rising hot air. Narrow bands approximate a refractive shimmer.',4)
 
 // Water studies. The harmonic sampler evaluates a small wave spectrum
 // directly so the drawing stays deterministic when the user scrubs.
 function stone(c,x,y,r,sand=0,wet=0){
  c.save();c.translate(x,y);c.scale(r,r)
  oval(c,'#08293559',-.22,-.03,1.3,.24)
  const l=mix('#928778','#485957',wet),g=grad(c,-.8,.8,l,mix(mix('#5f524a','#182b31',wet),'#dec590',sand))
  poly(c,g,-1,0,-.87,-.48,-.46,-.78,.53,-.82,.86,-.52,1,0,.26,.09)
  poly(c,'#05233049',-1,0,-.87,-.48,-.46,-.78,-.2,-.44,-.38,.05)
  poly(c,'#fff6bd5f',-.82,-.49,-.46,-.78,.53,-.82,.86,-.52,.19,-.66,-.16,-.52)
  line(c,'#fffed3ab',.065*wet+.003,.86,-.5,.94,-.2)
  c.restore()
 }
 function hills(c){
  c.save();c.translate(0,-95);vista(c);c.restore()
  for(let i=0;i<42;i++)pine(c,R(i)*800,246-R(i+4)*14,22+47*R(i+3),0,'#1d4b44',true)
  rect(c,'#b3a174',0,244,800,9)
 }
 function waves(c,p,a){
  hills(c)
  const n=p.bands??2,amp=p.height??24,shore=p.shore!==undefined
  const waves=Array.from({length:n},(_,i)=>[T/(p.length??203)*(1+i*.62),1+round(R(i)*3),.011+.03*R(i+3),i*2.7])
  function sample(x,y){
   const u=(y-245)/295
   let dx=0,dy=0
   if(shore){
    const l=170+p.shore*sin(x*.01+a),phase=(y+.1*x)*.075-a*5+sin(x*.012)
    dy=amp*exp(-abs(y-300-l)/58)*sin(phase)
   }else for(let j=0;j<waves.length;j++){
    const [k,s,f,q]=waves[j],angle=x*k-a*s+f*(y-245)*4+q
    const weight=amp*(.3+.64*u)/(1+j*1.72)
    dy+=weight*sin(angle)
    dx-=(p.chop??0)/100*weight*cos(angle)
   }
   return [x+dx,y+dy,dy]
  }
  rect(c,'#4e9aa1',0,246,800,300)
  for(let row=0;row<58;row++){
   const y=246+row*3.1+row*row*.055,coords=[],crest=[]
   let prev
   for(let x=-44;x<=850;x+=7){
    const [xx,yy,d]=sample(x,y)
    coords.push(xx,yy)
    if(prev&&(d<-(p.crest??99)||R(row+x)*45+abs(x-580)*.035<6))crest.push([prev[0],prev[1],xx,yy])
    prev=[xx,yy]
   }
   const teal=mix('#438999','#075264',row/46)
   poly(c,grad(c,y-amp*.7,amp+12,'#bce3d3',teal,'#06374c'),...coords,860,630,-60,630)
   line(c,'#bfe4d053',1.2,...coords)
   for(const seg of crest){
    line(c,'#fffae7ca',p.crest!==undefined?2.8:1.6,...seg)
    if(p.crest!==undefined)oval(c,'#e1f3dbb3',seg[0]+3,seg[1]+4,2.4,1.4)
   }
  }
  if(shore){
   const bank=[]
   for(let x=0;x<=800;x+=4)bank.push(x,495+12*cos(x*.011)+8*sin(x*.03))
   poly(c,grad(c,473,67,'#b09a6d','#f2d89e'),...bank,800,540,0,540)
   line(c,'#fff2ca9c',5,...bank)
   for(let i=0;i<50;i++)stone(c,R(i)*800,519+R(i+24)*25,R(i+12)*12)
  }
  stone(c,46,523,86);stone(c,126,536,57)
 }
 function post(c,x,y,h){
  c.save();c.translate(x,y);c.scale(h/100,h/100)
  rect(c,'#fce5b5',-11,-100,22,100)
  for(let j=0;j<4;j++)rect(c,'#be452f',-11,-100+25*j,22,11)
  rect(c,'#371c3360',-11,-100,9,100);oval(c,'#ffeece',0,-100,11,3);c.restore()
 }
 function lake(c,p,a){
  hills(c)
  rect(c,grad(c,244,300,'#bba46d','#e9d59c'),0,245,800,300)
  for(let j=0;j<120;j++){
   const z=R(j+100)
   stone(c,R(j)*800,251+z*304,3+R(j+5)*17)
  }
  const depth=(p.depth??68)/100,absorb=(p.absorb??80)/100
  for(let i=0;i<150;i++){
   const d=(1-i/150)*depth
   const h=1-exp(-d*absorb*6)
   rect(c,'rgba(9,110,116,'+h+')',0,245+2*i,800,2)
  }
  // Trunks are reflected beneath their bases. Each row samples the
  // inverted silhouette at a different lateral ripple displacement.
  for(let i=0;i<4;i++){
   const x=[105,235,625,676][i],h=[135,89,116,170][i]
   pine(c,x,245,h)
   c.save();c.globalAlpha=(p.reflect??19)/100
   for(let j=0;j<h;j+=3){
    const u=j/h,w=(.22-.149*u)*h*clamp((1-u)*7)*(.86+.14*cos(u*34))
    const offset=(p.rough??11)/100*(20*sin(.34*j+a*3)+23*sin(.16*j-a*2))
    rect(c,'#143c3c',x+offset-w,246+j,w*2,3)
   }
   c.restore()
  }
  for(let i=0;i<178;i++){
   const y=247+R(i*2+9)*280
   rect(c,'#c6f4eb55',mod(800*R(i+1)+7*sin(a+i),800),y,6+R(i)*31,1+R(i+2))
  }
  for(const [x,h,y] of [[304,107,333],[422,149,393],[510,184,464]]){
   const top=y-77
   post(c,x,top,h*.64)
   const d=(p.bend??9)/100
   for(let j=0;j<77;j+=3){
    const q=d*(17*sin(a*2+j*.21)+19*cos(a*3+j*.09)+14)
    rect(c,j%27<12?'#865346':'#c6d9a6',x-.07*h+q,top+j,h*.14,3)
    rect(c,'#056b75aa',x-.07*h+q,top+j,h*.14,3)
   }
   oval(c,'#a8e7dce0',x,top,29,1.6)
  }
  if(p.rings!==undefined){
   for(let j=0;j<5;j++){
    const f=mod(j/5+a/T,1),r=4+f*p.reach
    c.save();c.globalAlpha=(1-f)*p.rings/100
    c.strokeStyle='#00485b';c.lineWidth=5*(1-f)+1;c.beginPath();c.ellipse(345,422,r,.34*r,0,0,T);c.stroke()
    c.strokeStyle='#e3ffec';c.lineWidth=3;c.beginPath();c.ellipse(345,419,r,.34*r,0,0,T);c.stroke();c.restore()
   }
  }
  if(p.wet!==undefined)for(let k=0;k<8;k++){
   const u=k/7
   stone(c,28+u*740,472+u*82,53+R(k)*45,0,clamp((p.wet/100-u)*5))
  }
 }
 function dive(c,p,a){
  rect(c,grad(c,0,397,'#70c3c9','#087582','#044354'),0,0,800,540)
  for(let i=0;i<42;i++)oval(c,'#dbfff35b',800*R(i)+7*cos(i+a),mod(R(i+7)*540-540*a/T,540),R(i+5)*3+1,R(i+5)*3+1)
  rect(c,grad(c,239,301,'#176c71','#d1c088'),0,239,800,301)
  if(p.light!==undefined){
   // A moving warped lattice imitates focused light on a sandy bed.
   c.save();c.globalAlpha=p.light/100
   for(let j=0;j<96;j++){
    const knots=[]
    for(let i=0;i<7;i++){
     const x=75*(j%12)+41*cos(i*T/6),y=254+39*floor(j/12)+22*sin(T*i/6)
     knots.push(x+12*sin(y*.039+a*2)+11*cos(x*.046-a),y+9*cos(x*.04+a)+3*sin(y*.03-a*2))
    }
    line(c,'#ffffbd4a',8,...knots);line(c,'#ffffd4bd',2,...knots)
   }
   c.restore()
  }
  for(let i=0;i<5;i++){
   const s=(i+1)/5,x=632-506*s,y=246+259*s*s
   stone(c,x+111*s,y,62*s)
   post(c,x,y,53+250*s)
   if(p.murk!==undefined){
    c.save();c.globalAlpha=clamp(p.murk/100*(1-s)*.82)
    rect(c,'#14778a',0,0,800,540);c.restore()
   }
  }
  for(let i=0;i<12;i++){
   const x=702+R(i)*91,y=465+R(i+4)*93
   poly(c,'#155453',x,y,x+14,y,x+20+11*cos(a+i),y-90-106*R(i+3))
  }
 }
 function current(c,p,a){
  rect(c,grad(c,0,540,'#155765','#257e7d','#126068'),0,0,800,540)
  for(let i=0;i<220;i++)oval(c,'#123c4d48',R(i)*800,R(i+7)*540,5+R(i+12)*15,2+R(i+4)*9)
  function streamline(x,u){
   const deflection=exp(-(((x-410)/172)**2))*p.curl/100
   return 270+u+Math.sign(u)*deflection*126*(1-abs(u)/275)+8*sin(.008*x+u*.026)
  }
  for(let i=0;i<200;i++){
   const u=(R(i)-.5)*550,x=mod(910*R(i+200)+a*910/T*p.speed,910)-60
   const points=[]
   for(let j=0;j<6;j++){
    const sx=x+(4+2*p.speed)*j
    points.push(sx,streamline(sx,u))
   }
   line(c,i%3?'#d8fbec99':'#a2d4b84b',1+2*R(i+2),...points)
  }
  oval(c,'#e6f4cf77',410,270,131,109);stone(c,407,353,115);stone(c,449,298,78);stone(c,351,306,65)
 }
 const water=(ps,fields,cue,draw=lake,d=0)=>demo(8,ps,fields,cue,draw,d)
 const amplitude=field('height','Wave amplitude',21,'Lift and lower the surface.', ' px',0,34)
 water([0,9],[field('depth','Far depth',73,'Lengthen the path to the lake bed.'),field('absorb','Absorption',62,'Lose bottom contrast faster with depth.')],'Watch the pebbles from shore to deep water. Exponential attenuation uses a depth ramp and a fixed water tint.')
 water([1],[field('bands','Wave components',9,'Layer more frequencies and directions.','',1,14),amplitude],'Follow the breakup of long swells into small waves. This small spectrum is summed directly to illustrate what a larger ocean FFT reconstructs.',waves,6)
 water([2],[field('chop','Horizontal motion',79,'Pull samples toward the crests.'),amplitude],'Follow one swell across the shoreline. The Gerstner displacement shifts surface points sideways and upward.',waves,6)
 water([3],[field('light','Caustic intensity',86,'Increase the light concentrated along the pattern.')],'Watch the moving network on the sand. A warped pattern approximates the bright lines cast by focusing waves.',dive,7)
 water([4],[field('murk','Underwater haze',79,'Increase scattering between the striped posts.')],'The farther posts lie behind more water layers. Compare the red stripes with the nearest post.',dive,12)
 water([5],[field('bend','Refraction strength',52,'Offset only the submerged bands.')],'Compare the red stripes above and below the waterline. Wave offsets approximate the bent view.',lake,5)
 water([6],[field('crest','Crest threshold',12,'Raise the required wave height to restrict foam.',' px',0,32),amplitude],'Look for bright bubbles on the highest parts of moving swells. Foam is selected by height here.',waves,6)
 water([7],[field('shore','Surge distance',28,'Move the strongest waves toward and away from shore.',' px',0,62),amplitude],'The wave envelope grows near the beach and tapers farther out. Watch crests approach the sand.',waves,6)
 water([8],[field('curl','Flow deflection',94,'Split the flow around the boulder.'),field('speed','Crossings per loop',1,'Carry the streaks downstream faster.','',1,4)],'Trace the streaks near the boulder. Local streamline directions model what a flow texture stores.',current,8)
 water([10],[field('reflect','Reflection strength',77,'Bring out the upside-down pine shapes.'),field('rough','Ripple distortion',42,'Break the reflected silhouettes into moving bands.')],'Watch the reflected trees beneath the far bank. Each water row offsets the inverted silhouette.',lake,5)
 water([11],[field('wet','Wet band',58,'Extend the dark, glossy band farther up the bank.')],'Compare the rocks from left to right. The wetness mask darkens nearby stone and strengthens its edge glint.')
 water([12],[field('rings','Ripple contrast',87,'Strengthen the paired light and dark edges.'),field('reach','Travel distance',217,'Increase how far rings travel before fading.',' px',60,330)],'Follow a ring outward. Bright and dark edges approximate the slopes on either side of a circular wave.',lake,6)

 function branch(c,p,a){
  rect(c,grad(c,0,540,'#173f43','#68855b','#25443a'),0,0,800,540)
  for(let i=0;i<42;i++)oval(c,'#eeef9350',800*R(i),540*R(i+4),6+R(i+8)*47,6+R(i+8)*47)
  glow(c,570,86,320,'#fffbbc',p.back/100)
  line(c,'#3b2b28',23,20,562,188,364,300,306,471,213,655,98)
  line(c,'#825438',5,19,547,186,356,297,298,467,206,652,92)
  function leaf(x,y,theta,s,d){
   const b=p.pass*p.back*.0001*d
   c.save();c.translate(x,y);c.rotate(theta);c.scale(s,s)
   line(c,'#423425',9,0,0,57,0);line(c,'#92642e',2,0,-3,58,-3)
   c.translate(46,0)
   const g=grad(c,-63,126,mix('#204630','#b3cc4b',b),mix('#284d37','#f5e558',b),mix('#0c332d','#7ea334',b))
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(47,-98,158,-50,252,0)
   c.bezierCurveTo(124,33,81,114,0,0);c.fillStyle=g;c.fill()
   c.save();c.clip()
   poly(c,'#13483435',0,0,260,0,260,66,0,66)
   for(let j=0;j<20;j++){
    const u=j*12
    for(const dir of [-1,1])line(c,'#30482766',2,u,0,u+55,dir*55)
   }
   line(c,'#354321a0',5,0,0,251,0);line(c,'#fced852f',1.6,0,-3,225,-3)
   c.restore();c.restore()
  }
  leaf(467,215,-1.89,.77,.74);leaf(300,306,-2.16,1.04,.98)
  leaf(192,364,.35,1.1,.55);leaf(481,207,.31,.99,.87)
  leaf(369,266,.94,1.09,1);leaf(576,148,-.48,.78,.85)
 }
 function grass(c,p,a){
  vista(c);lawn(c)
  for(let i=0;i<14;i++){
   const lean=(p.sway??0)*.003*(.55+sin(2*a-i*.38))
   pine(c,i*67,358+19*R(i),110+R(3*i)*125,lean,i%2?'#255048':'#1b433a')
  }
  line(c,'#a97448',10,0,354,800,339)
  for(let x=28;x<800;x+=109){
   rect(c,'#6a4230',x,306,17,95);rect(c,'#e1a961',x,306,5,95)
  }
  const n=p.blades??704,walker=-430+mod(a/T+.5,1)*1500
  for(let i=0;i<n;i++){
   const k=i/(n||1),x=R(i)*835-18,y=389+k*199
   const speed=p.phase??47,wind=(p.bend??p.sway??0)*.01*(.68+.72*sin(2*a-x*speed*.00023)+.19*cos(a*6+x*.04))
   const h=(33+R(i+7)*111)*(.47+k*.77)
   const influence=p.radius?clamp(1-abs(x-walker)/(x<walker?p.radius+p.trail:p.radius))*clamp(1-abs(y-485)/102):0
   const e=R(i+11)-.5
   const off=h*(e*.53+.74*wind+Math.sign(x-walker)*influence*.84)
   const rise=h*max(.16,1-.75*influence-.18*abs(wind))
   const w=2+5*k
   const tint=i%3?'#547436':'#8c9f49'
   poly(c,grad(c,y-rise,rise,i%2?'#e1d664':tint,tint,'#183b31'),x-w,y,x-w+off*.18,y-.52*rise,x+off,y-rise,x+w+off*.28,y-.48*rise,x+w,y)
   if(p.radius&&i===round(.52*n)){
    c.save();c.translate(walker,430+5*sin(10*a))
    oval(c,'#2e302a78',0,54,50,12)
    rect(c,'#3b4e56',-28,-74,49,111)
    poly(c,'#8a412a',-32,-17,24,-17,24,16,62,29,64,46,-32,46)
    line(c,'#332823',11,-32,47,63,47);line(c,'#f8cb7c',6,-31,-12,24,-12);c.restore()
   }
  }
 }
 function hinged(c,p,a){
  vista(c);lawn(c)
  poly(c,'#4e3428',344,490,368,70,382,61,407,490)
  poly(c,'#d09654',368,71,382,61,396,473,380,478)
  for(let i=0;i<6;i++){
   const y=137+54*i,dir=i%2?-1:1
   const angle=(p.swing/100)*(.59*sin(a*2-.5*i)+.1*cos(4*a-i))
   c.save();c.translate(376,y);c.rotate(angle);c.scale(dir,1)
   line(c,'#6a432c',12,0,0,124,-27,207,-72)
   for(let j=0;j<7;j++){
    c.save();c.translate(64+j*21,-12-j*7)
    c.rotate(-.8+j*.14+p.flap*.003*sin(5*a+j))
    poly(c,'#205345',0,10,10,-55,31,-87,29,-45,15,-18)
    poly(c,'#54854e',3,5,31,-87,13,-16)
    c.restore()
   }
   oval(c,'#173c3d',0,0,14,14);oval(c,'#f7cd68',0,0,9,9)
   c.restore()
  }
 }
 function samples(c,p,a){
  rect(c,grad(c,0,540,'#5b929b','#f4e3ba'),0,0,800,540)
  // Estimate alpha at a magnified blade boundary, quantize to M of N
  // covered samples, then resolve against the sky using M/N.
  const grid=8,n=p.samples
  for(let i=0;i<12;i++){
   const x0=48+i*67+11*sin(a),h=250+221*R(i),lean=sin(i*3)*58
   for(let y=536;y>=540-h-8;y-=grid){
    const u=(540-y)/h,x=x0+lean*u*u,w=(1-u)*24
    for(let j=floor((x-w)/grid)-1;j<=floor((x+w)/grid)+1;j++){
     const alpha=clamp(.5+(w-abs(x-(j+.5)*grid))/grid)*p.opacity/100
     const f=round(n*alpha)/n
     if(f>0)rect(c,'rgba(27,76,45,'+f+')',grid*j,y,grid,grid)
    }
   }
  }
 }
 function standin(c,p,a){
  vista(c);lawn(c)
  const angle=p.orbit!==undefined?sin(a+.48)*p.orbit*PI/180:a
  function crown(x,detailed){
   oval(c,'#10231f66',x-24,489,135,18)
   if(!detailed){pine(c,x,491,410,0,'#1b483f',true);return}
   rect(c,'#492d28',x-11,120,23,370)
   for(let i=0;i<12;i++){
    const y=169+i*23
    const limbs=Array.from({length:8},(_,j)=>j*T/8+i*.65+angle).sort((a,b)=>sin(a)-sin(b))
    for(const phi of limbs){
     const u=x+cos(phi)*(43+i*7),v=y+23+sin(phi)*24
     poly(c,sin(phi)>.4?'#317055':sin(phi)>-.3?'#225947':'#163c36',x,y-83,u,v,x,y)
     poly(c,'#9cc06944',x,y-68,u,v,x+6,y-17)
    }
   }
  }
  if(p.dither!==undefined){
   crown(400,true)
   c.save();c.beginPath()
   for(let y=64;y<504;y+=6)for(let x=220;x<583;x+=6)if(R(x+y*800)<p.dither/100)c.rect(x,y,6,6)
   c.clip();vista(c);lawn(c);crown(400,false);c.restore()
  }else{
   crown(237,true);crown(565,false)
  }
 }
 function garden(c,p){
  vista(c);lawn(c)
  pine(c,82,381,215);pine(c,162,352,142);pine(c,702,379,189)
  const trail=p.seed!==undefined||p.cover!==undefined
  if(trail)poly(c,'#b4966a',365,342,424,342,534,540,236,540)
  else{
   const edge=p.edge??399
   rect(c,grad(c,342,76,'#057784','#6db6af'),0,342,800,41)
   rect(c,grad(c,382,(edge-381)+40,'#e9d8a4','#d8be86','#869154'),0,382,800,160)
   for(let i=0;i<130;i++)rect(c,'#e9f4d45d',800*R(i),344+R(i+9)*35,24*R(i+21),1.2)
  }
  if(p.blend!==undefined){
   for(let i=0;i<6;i++)stone(c,53+i*138,445+R(i)*75,58+R(i+11)*64,p.blend/100)
   return
  }
  const n=p.count??p.cover??p.rocks??402
  const spots=[]
  for(let j=0;j<n;j++){
   const i=j+(p.seed??0)*837,x=800*R(i),u=R(i+713),v=trail?342+u*198:383+u*162
   if(trail&&abs(x-(395-10*u))<29+u*121+(p.margin??0))continue
   if(!trail&&p.reeds!==undefined&&v>383+p.reeds)continue
   if(p.rocks!==undefined&&v>388+p.band)continue
   spots.push([x,v,j])
  }
  spots.sort((a,b)=>a[1]-b[1])
  for(const [x,y,j] of spots){
   const h=(.45+R(j+6))*(y-290)*.09
   if(p.rocks!==undefined){stone(c,x,y,h*1.52);continue}
   if(p.reeds!==undefined){
    line(c,'#4c6b37',2,x,y,x+h*.5,y-h*4)
    line(c,'#a96836',3,x+h*.5,y-h*4,x+h*.6,y-h*5);continue
   }
   if(!trail&&y<p.edge+R(j)*15)continue
   poly(c,'#375d3e',x-h*.63,y-h*.51,x,y,x+h*.41,y-h*.8,x,y+h*.32)
   if(p.seed!==undefined){
    line(c,'#234533',1.8,x,y,x-h*.2,y-h*1.5)
    oval(c,j%3?'#f4b745':'#fff3c8',x-h*.2,y-h*1.5,h*.25,h*.22)
   }else if(j%4===0)oval(c,'#b1b852',x,y,h*.34,h*.24)
  }
 }
 const nature=(ps,f,cue,draw,d)=>demo(9,ps,f,cue,draw,d)
 const phase=field('phase','Phase offset',46,'Spread gust timing from left to right.')
 nature([1],[field('sway','Wind strength',55,'Increase slower tree sway and faster grass flutter.')],'Compare the treetops and the blade tips while checking that roots stay fixed.',grass,6)
 nature([2],[field('bend','Tip bend',70,'Offset tips more than the middle of each blade.'),phase],'Look along the row of blades. A curved outline made from displaced points illustrates vertex wind.',grass,6)
 nature([3],[field('swing','Branch rotation',56,'Increase the angle around each gold pin.'),field('flap','Leaf flutter',71,'Rotate child leaves in the moving branch frame.')],'Watch the gold pivots stay fixed as the smaller leaves inherit each branch rotation. This shows the motion carried by pivot data.',hinged,5)
 nature([4],[field('blades','Blade count',573,'Repeat the same blade design across more positions.','',0,1500)],'Watch gaps close as the blade count rises. Repeated shapes illustrate instance placement. Draw calls require profiling.',grass)
 nature([5],[field('radius','Contact radius',92,'Spread blade contact around the boot.',' px',20,158),field('trail','Recovery distance',164,'Keep grass down farther behind the boot.',' px',0,360)],'Watch the blades rise behind the moving boot. A distance envelope simulates recovery at a fixed walking speed.',grass,6)
 nature([6],[field('orbit','Orbit angle',94,'Swing farther around the trees.','°',0,180)],'The layered branches on the left show changing depth as the view rotates. A camera-facing cutout on the right keeps a fixed outline.',standin,6)
 const pass=field('pass','Leaf transmission',92,'Pass more light through the thin tissue.'),back=field('back','Backlight',87,'Increase light from behind the branch.')
 nature([0,7],[pass,back],'Watch the shaded faces glow while the veins and stems stay darker. The solid leaves continue to hide the background.',branch)
 nature([8],[back,pass],'Follow the light behind the leaves. Thick veins block more of the warm glow than the thin tissue around them.',branch)
 nature([9],[field('samples','Coverage samples',4,'Allow more fractional coverage levels.','',1,16),field('opacity','Blade opacity',90,'Change the alpha before converting it to sample coverage.')],'Study the magnified tips during a slow pan. Each square resolves the covered sample fraction against the sky.',samples,5)
 nature([10],[field('dither','Simple tree share',43,'Switch more fixed screen cells to the simpler outline.')],'Look at the speckled edge. A threshold pattern replaces the detailed crown with a cutout one patch at a time.',standin)
 nature([11],[field('seed','Scatter seed',17,'Rearrange flowers while keeping the route fixed.','',1,100),field('margin','Path margin',14,'Widen the exclusion strip beside the track.',' px',0,96)],'The planting rule rejects flowers on the path. Change the seed and compare its edges.',garden)
 nature([12],[field('reeds','Damp ground width',51,'Let the reeds grow farther from the waterline.',' px',0,150)],'Follow the shoreline. A moisture band accepts reeds and excludes drier ground.',garden)
 nature([13],[field('cover','Plant candidates',850,'Cover more ground while keeping the path free.','',0,1500,10)],'Look at the bare soil between the low plants. The trail remains readable at high density.',garden)
 nature([14],[field('rocks','Stone candidates',144,'Try more locations before applying the band.','',0,300),field('band','Scatter width',88,'Allow stones farther up the bank.',' px',10,151)],'Watch the distribution of pebble sizes along the shore. Wider bands accept more of the same candidate points.',garden)
 nature([15],[field('blend','Sand influence',75,'Mix the sand color into the lower faces.')],'Look at the stone bases. A height mask blends the color without changing the rock silhouettes.',garden)
 nature([16],[field('edge','Sand boundary',441,'Expand the sandy material and move back the grass.',' px',390,535)],'Track the pale strip uphill. The same boundary controls the material gradient and the region where plants grow.',garden)

 // Readiness is evaluated analytically from the first time a circular
 // streaming source enters range of each cell center. No timers or I/O.
 function stream(c,p,a){
  rect(c,'#183b40',0,0,800,540)
  const step=p.cell??67,r=p.radius,latency=p.latency??0
  const x=-64+928*mod(.5+a/T,1),y=264
  let pending=0,loaded=0
  for(let i=0;i<800;i+=step)for(let j=0;j<540;j+=step){
   const u=i+step/2,v=j+step/2,d=hypot(u-x,v-y)
   const dt=(x-u+sqrt(max(0,r*r-(v-y)**2)))*10/928
   const active=d<r
   const ready=active&&dt*1000>=latency
   if(ready)loaded++
   else if(active)pending++
   const key=i+1001*j
   rect(c,ready?(R(key)>.5?'#84a66b':'#9db372'):active?'#ba673b':'#295155',i+1,j+1,step-2,step-2)
   if(ready)for(let k=0;k<8;k++){
    const sx=i+step*(.12+R(key+k)*.76),sy=j+step*(.12+R(key+k+9)*.76)
    if(abs(sy-y)>17){
     oval(c,'#566942',sx-3,sy+3,step*.09,step*.09)
     oval(c,k%2?'#224738':'#306353',sx,sy,step*.09,step*.09)
     oval(c,'#8da451',sx+1,sy-1,step*.035,step*.035)
    }
   }
  }
  line(c,'#182431',34,0,y,800,y);line(c,'#b4a57e',26,0,y,800,y)
  c.save();c.setLineDash([12,11]);line(c,'#fff0cc',3,0,y,800,y);c.restore()
  c.strokeStyle='#fff9ce';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,T);c.stroke()
  oval(c,'#183b40',x,y,22,22)
  poly(c,'#f8cb59',x-11,y-13,x+16,y,x-11,y+13,x-6,y)
  rect(c,'#0c2531ed',16,16,317,49);c.font='bold 21px Arial';c.fillStyle='#ceeac3'
  c.fillText(loaded+' ready',32,48);c.fillStyle='#ffae73';c.fillText(pending+' loading',160,48)
 }
 function crate(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  oval(c,'#37392772',-8,0,35,6);rect(c,'#815033',-25,-43,49,43)
  rect(c,'#b27b42',-15,-43,38,43)
  for(let j=0;j<4;j++)rect(c,'#6e472b',-16+10*j,-42,2,43)
  line(c,'#d7a563',5,-14,-4,20,-38);line(c,'#d7a563',4,-15,-40,21,-40,21,-2,-15,-2,-15,-40)
  c.restore()
 }
 function hiker(c,x,y,h){
  c.save();c.translate(x,y);c.scale(h/83,h/83)
  oval(c,'#3b3a3366',-9,0,27,6)
  line(c,'#2d3343',9,-10,0,-6,-32,7,-32,10,0)
  line(c,'#232b2e',6,-10,0,-17,0);line(c,'#232b2e',6,10,0,15,0)
  rect(c,'#d14327',-12,-62,24,33)
  line(c,'#8c2924',7,-12,-56,-16,-31);line(c,'#8c2924',7,12,-56,16,-31)
  oval(c,'#e1a677',0,-70,10,12);oval(c,'#49362d',0,-77,11,7);c.restore()
 }
 function village(c,p){
  const dusk=(p.dusk??0)/100
  vista(c,{sun:76-dusk*72})
  lawn(c)
  const seed=p.seed??17
  for(let i=0;i<(p.trees??28);i++){
   const x=R(i+seed)*840-10
   if(abs(x-380)<146)continue
   pine(c,x,345+R(i+9)*19,47+88*R(i+72),0,i%3?'#285549':'#21493d')
  }
  if(p.copies)for(let i=1;i<p.copies;i++){
   const x=[0,591,204,689,126][i]
   cabin(c,x,345,.45+i*.036,p.door/100)
  }
  const end=398+(p.end??0),bend=p.bend??35,w=p.width??87
  const road=u=>[end*(1-u)+325*u+4*u*(1-u)*bend,379-9*u+177*u*u]
  const bank=(u,side)=>{const [x,y]=road(u);return [x+side*w*(.18+u*.88),y]}
  if(w>0){
   const path=[]
   for(let j=0;j<=60;j++)path.push(...bank(j/60,-1))
   for(let j=60;j>=0;j--)path.push(...bank(j/60,1))
   poly(c,grad(c,377,163,'#af844e','#d7ad71','#bf895c'),...path)
   for(let i=0;i<140;i++){
    const u=R(i),[x,y]=road(u)
    oval(c,i%2?'#77523852':'#fff0aa60',x+2*(R(i+9)-.5)*w*(.18+u*.85),y,1+3*u,.6+1.4*u)
   }
  }
  cabin(c,398,379,1.58,(p.door??73)/100,dusk)
  if(p.flags){
   for(const base of [199,519]){
    rect(c,'#63442e',base,239,7,167)
    const sag=x=>241+38*sin(PI*x)
    const path=[]
    for(let i=0;i<=30;i++)path.push(base+3+156*i/30,sag(i/30))
    line(c,'#5d4031',2,...path)
    for(let i=0;i<p.flags;i++){
     const x=base+7+i*19,y=sag((i+.5)/8)
     poly(c,['#e2a62d','#e65732','#fff1c9'][i%3],x,y,x+16,y,x+6,y+24)
    }
   }
  }
  if(p.props!==undefined||p.intrude!==undefined){
   const n=p.props??8
   for(let i=0;i<n;i++){
    const u=.29+floor(i/2)*.154,[x,y]=road(u)
    const side=i%2?-1:1,dist=(.19+.88*u)*w+29+R(i)*39
    crate(c,x+side*dist*(1-(p.intrude??0)/100),y+9,.69+.42*u)
   }
  }
  if(p.tracks){
   for(let j=0;j<p.tracks;j++){
    const u=.96-j/19,[x,y]=road(u)
    const angle=Math.atan2(354*u-9,325-end+4*(1-2*u)*bend)
    const sign=j%2?1:-1
    oval(c,'#5b402cc7',x+sign*(3+u*7),y,2.2+u*5,1.6+u*2,angle)
   }
  }
  if(p.marker)hiker(c,475,419,p.marker)
  if(p.raise){
   const ridge=[]
   for(let x=0;x<=800;x+=4)ridge.push(x,532-p.raise*exp(-(((x-410)/(p.brush??170))**2)))
   poly(c,grad(c,532-p.raise,p.raise,'#a4a94f','#3f6736'),...ridge,800,540,0,540)
   line(c,'#d3c870',3,...ridge)
  }
  const frame=(p.frame??55)/100
  for(const d of [-1,1]){
   const x=400+d*(455-159*frame)
   pine(c,x,472,345,.03*-d,'#143c38')
   pine(c,x+73*d,533,471,.055*-d,'#122f31')
  }
  if(p.block!==undefined)pine(c,141+2.55*p.block,468,381,0,'#1d4136')
  if(dusk){
   c.save();c.globalAlpha=.52*dusk;rect(c,grad(c,0,540,'#463964','#602e47','#18193d'),0,0,800,540);c.restore()
   for(const x of [255,299,452])glow(c,x,315,38,'#ffb741',.8*dusk)
  }
 }
 const world=(ps,f,cue)=>demo(16,ps,f,cue,village)
 const radius=field('radius','Request radius',186,'Start loading cells farther ahead of the traveler.',' px',60,300,3)
 demo(16,[1],[radius,field('cell','Cell width',60,'Group more scenery into each square.',' px',30,120,5)],'The moving ring requests a tile when it crosses its center. The count models resident cells with immediate loading.',stream,10)
 demo(16,[2],[radius,field('latency','Load time',910,'Delay readiness after each cell is requested.',' ms',0,2500,10)],'Orange cells are still loading. Increase the delay until the traveler outruns the ready zone. This timing model uses no disk reads.',stream,10)
 const door=field('door','Door brightness',77,'Brighten the entrance against the wood.')
 const route=field('end','Path endpoint',-46,'Align the distant end with the door at zero.',' px',-180,180)
 const bend=field('bend','Curve offset',74,'Move the middle of the quadratic path sideways.',' px',-178,178)
 world([0,12],[route,bend],'Trace the road edges toward the entrance. Set the endpoint to zero and vary the bend to compare the sightline.')
 world([3],[field('seed','Tree seed',17,'Rearrange trees while preserving the building site.','',1,100),field('trees','Planting attempts',48,'Add more trees outside the reserved plot.','',0,124)],'Look behind the roof. A seeded generator distributes pines but excludes the central building plot.')
 world([4],[field('flags','Flags per group',8,'Set to zero to hide the festival layer.','',0,8)],'Turn the festival decoration group off and on. The underlying cabin and terrain stay fixed.')
 world([5],[field('copies','Buildings',4,'Repeat the same cabin design in the background.','',1,5),door],'Compare the roofs uphill. Changing the shared door brightness updates every building instance.')
 world([6],[field('raise','Sculpt height',151,'Lift the field and obscure more of the entrance.',' px',0,252),field('brush','Brush radius',163,'Broaden the raised patch.',' px',60,350)],'Watch the terrain silhouette rise in front of the cabin. A smooth brush profile illustrates the changing sightline.')
 world([7],[bend,route],'Follow the curved center of the path. The endpoint stays fixed while the middle of the quadratic curve shifts.')
 world([8],[field('width','Road half-width',88,'Expand both road edges around the same curve.',' px',0,145),bend],'Track both edges of the generated strip. Its width narrows with distance in this projected view.')
 world([9],[field('props','Yard crates',6,'Add boxes at reserved spots beside the road.','',0,10)],'Compare the space outside the door with the open track as crates fill the yard.')
 world([10],[field('tracks','Footprints',16,'Extend the trail farther along the path.','',0,19)],'Follow the uneven marks toward the door. How far along the trail does the evidence of a recent visitor extend?')
 world([11],[field('frame','Tree framing',77,'Move foreground trunks inward from both sides.')],'Check the space around the roofline as nearby trees fill the edges of the image.')
 world([13],[door],'Compare the doorway with the value of the surrounding wall. The strongest local contrast attracts attention.')
 world([14],[field('dusk','Dusk palette',80,'Shift from green daylight to purple shade and amber windows.')],'Keep the layout fixed and compare the warm windows against the cool shadows of the evening color study.')
 world([15],[field('block','Foreground overlap',78,'Slide one near pine across the cabin.')],'Move the foreground tree off the entrance. Watch how much of the roof needs to clear before you recognize the shape.')
 world([16],[field('marker','Figure height',76,'Resize the person beside the door. Zero hides the figure.',' px',0,147)],'Use the figure to estimate door height. The cabin stays the same size as your reference changes.')
 world([17],[field('intrude','Path intrusion',46,'Move crates from their reserved spots onto the path.')],'Trace the remaining walkable space as props move inward. This is a visual clearance study.')
})()
