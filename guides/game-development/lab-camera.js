// A procedural harbor at dusk with independently focused depth planes.
;(()=>{
 const {PI,sin,cos,min,max,exp,abs,floor,round,pow,sqrt}=Math
 const clamp=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t
 const hash=i=>{const f=sin(i*786.4+45)*23178;return f-floor(f)}
 const unit=(k,l,v,h)=>[k,l,0,100,1,v,'%',h]
 const intensity=(name,v=60,h='Increase the contribution of the effect.')=>unit('strength',name,v,h)
 const exposure=['ev','Exposure offset',-3,3,.1,0,'EV','One extra stop doubles the scene light before the display curve.']
 const center=['center','Light position',5,95,1,65,'%','Slide the sun across the skyline.']
 const focus=['focus','Focus distance',1,21,.5,3,'m','Bring the near lamp, the boat or the skyline into focus.']
 const aperture=['f','Aperture',1.4,16,.1,2.4,'f-stop','Lower numbers produce larger blur circles away from the focus plane.']
 const focal=['lens','Focal length',20,90,1,25,'mm','Longer lenses narrow the field of view from the same position.']
 const layers=new Map()
 function surface(w=800,h=540){
   const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})
 }
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function disk(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()}
 function glow(c,x,y,r,a){
   let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,235,161,'+a+')');g.addColorStop(1,'#ff934000');disk(c,x,y,r,g)
 }
 function poly(c,points,col){c.beginPath();for(const v of points)c.lineTo(...v);c.closePath();c.fillStyle=col;c.fill()}
 const navy='#102637',cream='#ffefb2'
 function layer(n){
   if(layers.has(n))return layers.get(n)
   const c=surface(),g=c.createLinearGradient(0,0,0,540)
   if(n===0){
     ;['#243457','#a05d76','#ffac64','#315372','#172d49'].forEach((col,i)=>g.addColorStop([0,.31,.52,.54,1][i],col))
     rect(c,0,0,800,540,g)
     for(let i=0;i<50;i++)rect(c,hash(i)*800,hash(i+8)*160,1+hash(i+5),1.6,'#fffae5aa')
     for(let i=0;i<750;i++)rect(c,hash(i+10)*800,293+hash(i+50)*248,2+hash(i)*48,1+i%3,i%4?'#0c294345':'#ba8d973a')
   }
   if(n===1){
     for(let j=0;j<2;j++)for(let i=0;i<42;i++){
       let x=i*21-5,y=184+hash(i+j*40)*90+j*32,w=21+hash(i+80)*26
       rect(c,x,y,w,316-y,j?'#172d44':'#684862')
       if(i%4===0)rect(c,x+3,y-28,2,28,'#36374c')
       for(let a=x+4;a<x+w-5;a+=8)for(let b=y+7;b<297;b+=10)if(hash(a*25+b)>.5)rect(c,a,b,4,5,hash(b+a)>.6?'#ffc472':'#e1845f')
       if(j){
         const q=x+6;disk(c,q,303,2+i%4,cream)
         for(let m=0;m<17;m++)rect(c,q-4+hash(i+m)*7,321+5*m+hash(i)*6,hash(m)*13+3,1.8,'#ffc07575')
       }
     }
   }
   if(n===2){
     poly(c,[[0,399],[11,414],[116,414],[141,399]],navy)
     poly(c,[[68,390],[68,218],[11,390]],'#ffe0a2')
     poly(c,[[74,390],[74,246],[130,390]],'#ee8955')
     rect(c,69,214,3,187,navy);rect(c,28,394,86,7,'#b34535');disk(c,70,211,4,cream)
   }
   if(n===3){
     rect(c,0,486,800,14,navy);rect(c,0,489,800,2,'#d08153')
     for(let i=0;i<12;i++)rect(c,i*77,495,10,45,navy)
     rect(c,189,265,24,285,navy);rect(c,207,301,4,240,'#966057')
     rect(c,162,291,78,19,navy)
     poly(c,[[154,159],[248,159],[231,278],[171,278]],cream)
     glow(c,201,218,122,.68)
     for(let dir of [-1,1])poly(c,[[201+dir*56,155],[201+dir*44,155],[201+dir*25,280],[201+dir*36,280]],navy)
     rect(c,196,152,8,121,navy);rect(c,160,266,82,27,navy)
     poly(c,[[124,160],[201,103],[278,160]],navy)
     rect(c,128,157,146,7,'#ab6350');disk(c,201,105,11,navy)
   }
   layers.set(n,c.canvas);return c.canvas
 }
 const demos=[
 [focus,aperture,'Focus on the lamp at 3 m, the sail at 9 m or the skyline at 21 m. Depth is grouped into planes.'],
 [intensity('Highlight range',65,'Keep more bright detail in the display roll-off.'),exposure,'Watch the bright sky. An estimated radiance range illustrates highlight recovery.'],
 [intensity('Tone mapping'),exposure,'Compare hard clipping with a compressed highlight roll-off.'],
 [intensity('Curve mix'),exposure,'The fitted ACES-style curve rolls the sunset highlights toward white. This is a compact approximation.'],
 [intensity('Shoulder softness'),exposure,'A gentler shoulder keeps more contrast in the brightest sky.'],
 [intensity('Look mix'),exposure,'Watch saturated light move toward neutral. This is an AgX-inspired look study using a soft curve.'],
 [intensity('Saturation',72,'At zero the image is monochrome.'),exposure,'Compare the orange sky and the blue water as saturation changes.'],
 [intensity('Grade mix'),exposure,'Mix in a warm highlight and cool shadow palette through a sampled channel lookup.'],
 [['adapt','Adaptation time',.1,2,.1,.7,'s','Slow the response to a sudden change in light.'],exposure,'The light changes every three seconds. Compare the immediate flash with the gradual return to middle brightness.',6],
 [['ev100','EV100',8,16,.1,12,'EV','Raise the camera exposure value to darken the same scene.'],intensity('Highlight compression'),'The harbor is calibrated to an illustrative baseline at EV 12.'],
 [intensity('Local correction'),exposure,'Lift shaded regions under the skyline separately from the sunlit sky. The split uses a height mask.'],
 [intensity('Bloom radius'),center,'Look for halos around the tiny lights as well as the sun.'],
 [intensity('Ghost strength'),center,'Move the light and track the colored lens ghosts on the opposite side.'],
 [intensity('Streak length'),center,'An elongated blue streak follows the bright sun.'],
 [focus,aperture,'Only the chosen depth remains sharp. The three depth planes approximate lens focus.'],
 [aperture,['blades','Iris blades',3,10,1,6,'','Change the shape of the bright out-of-focus points.'],'Look at the polygonal lights on the far shore as the iris opens.'],
 [intensity('Shutter time'),['sweep','Pan distance',10,95,1,52,'px','Increase camera movement across the scene.'],'Multiple positions during one exposure smear the whole scene during a pan.',4],
 [intensity('Shutter time'),['travel','Travel distance',50,255,1,206,'px','Increase the distance the boat covers per cycle.'],'Only the moving sailboat leaves an exposure trail. The railing stays sharp.',4],
 [intensity('Channel separation'),exposure,'Look at the red and blue fringes on the lamp and railing near the edges.'],
 [intensity('Corner shading'),exposure,'Watch the corners darken while the center holds its brightness.'],
 [intensity('Grain strength',27),exposure,'Inspect the sky for moving grain. Pause to compare grain strength at one instant.',3],
 [['bend','Radial distortion',-50,50,1,24,'%','Change sign to reverse the bend.'],exposure,'Watch the straight railing curve near the corners.'],
 [intensity('Sharpening'),exposure,'Look for bright and dark halos where the mast meets the sky.'],
 [aperture,['iso','Sensitivity',100,1600,25,200,'ISO','Double sensitivity to add a stop of brightness.'],['shutter','Exposure time',1,40,1,8,'ms','Longer exposures collect more light.'],'Change aperture, sensitivity and shutter duration together. This study holds scene luminance fixed.'],
 [focal,focus,'Keep the sail in focus and change framing without moving the camera.'],
 [focal,['sensor','Sensor width',18,42,1,36,'mm','A wider sensor includes more of the view at the same focal length.'],'Perspective stays fixed. The sensor and focal length determine the crop.'],
 [['shake','Amplitude',0,35,1,14,'px','Increase the camera offset.'],['hz','Frequency',1,17,1,6,'Hz','Increase the rate of vibration.'],'A moving camera changes the entire composition. Follow the lamp against the edge of the frame.',4],
 [['temp','White balance',2500,9500,100,7100,'K','A higher camera setting warms the image.'],exposure,'Watch the neutral lamp and sail. The channel gains approximate camera white balance.']
 ]
 let source
 demos.forEach((v,id)=>{
   const duration=typeof v.at(-1)==='number'?v.pop():0,cue=v.pop()
   lab(10,[id],{fields:v,cue,duration,draw(c,p,t){
     const u=(p.strength??0)/100,sun=(p.center??65)*8,phase=2*PI*t/4
     const g=source??=surface()
     g.clearRect(0,0,800,540);g.save()
     const zoom=p.lens?p.lens/20*42/(p.sensor??42):id===26?1.26:1
     g.translate(400,270)
     if(id===26){const a=t*2*PI*p.hz;g.translate(p.shake*(sin(a)+.4*sin(2.25*a)),p.shake*cos(a*1.5))}
     g.scale(zoom,zoom);g.translate(-400,-270)
     function plane(n,z,x=0){
       let blur=0
       if(p.focus||p.f)blur=min(23,105*abs(1/(p.focus??3)-1/z)/(p.f??2.5))
       if(blur>.2)g.filter='blur('+blur+'px)'
       g.drawImage(layer(n),x,0);g.filter='none'
     }
     plane(0,21)
     if(p.focus||p.f)g.filter='blur('+min(23,105*abs(1/(p.focus??3)-1/21)/(p.f??2.5))+'px)'
     glow(g,sun,150,129,.67);disk(g,sun,150,38,'#fff5c3');g.filter='none'
     plane(1,21)
     if(id===15){
       const r=44/p.f
       for(let i=0;i<19;i++){
         const x=i*45+4,y=290+hash(i)*22
         poly(g,Array.from({length:p.blades},(_,j)=>[x+r*cos(2*PI*j/p.blades),y+r*sin(2*PI*j/p.blades)]),'#ffdf8da3')
       }
     }
     if(id===17){
       for(let i=10;i>=0;i--){g.globalAlpha=i===0?1:.16*u;plane(2,9,400+p.travel*sin(phase-i*u*.036))}g.globalAlpha=1
     }else plane(2,9,430)
     plane(3,3)
     if(id===11&&u){
       for(let i=0;i<42;i++)glow(g,i*21+1,303,42*u,.6)
       glow(g,201,212,180*u,.65);glow(g,sun,150,275*u,.9)
     }
     if(id===12){
       g.globalAlpha=u
       for(let i=1;i<=6;i++)disk(g,400+(400-sun)*i*.25,270+30*i,10+i*8,i%2?'#63eaba55':'#f46b6950')
     }
     if(id===13&&u){
       g.save();g.translate(sun,150);g.scale(u*26,1);glow(g,0,0,21,.92);rect(g,-20,-2,40,4,'#a4ddffcc');g.restore()
     }
     g.restore()
     if(id===16){
       for(let j=0;j<10;j++){c.globalAlpha=1/(j+1);c.drawImage(g.canvas,-100+p.sweep*sin(phase-j*u*.036),-68,1000,676)}
       return
     }
     if(![1,2,3,4,5,6,7,8,9,10,18,19,20,21,22,23,27].includes(id)){
       c.drawImage(g.canvas,0,0);return
     }
     const img=g.getImageData(0,0,800,540),d=img.data
     const copy=[18,21,22].includes(id)?d.slice():null
     let gain=2**(p.ev??0)
     if(id===8)gain*=2**((t<3?2:-2)*exp(-(t%3)/p.adapt))
     if(id===9)gain*=2**(12-p.ev100)
     if(id===23)gain*=p.iso/200*p.shutter/8*(2.4/p.f)**2
     const lut=Array.from({length:3},(_,k)=>Array.from({length:256},(_,i)=>{
       const x=i/255,b=x*x*gain,h=b*2.7
       let q=b
       if(id===1||id===2||id===4||id===9)q=mix(min(1,h),h/(1+h),u)
       if(id===3)q=mix(b,h*(2.51*h+.03)/(h*(2.43*h+.59)+.14),u)
       if(id===5)q=mix(b,.5+.51*Math.tanh(Math.log(max(.001,h))*.85),u)
       if(id===7)q*=1+u*(1-k)*1.5*(x-.5)
       if(id===27)q*=1+(p.temp-5600)/7400*(1-k)
       return 255*sqrt(max(0,q))
     }))
     let seed=floor(t*18)+17
     for(let y=0;y<540;y++)for(let x=0;x<800;x++){
       let i=(y*800+x)*4
       const r=((x-400)**2+(y-270)**2)/232900
       let a=i
       if(id===21){
         const k=(1+p.bend*.01*r)/(1+max(0,p.bend)*.01)
         a=4*(round(270+(y-270)*k)*800+round(400+(x-400)*k))
       }
       const l=d[i]*.21+d[i+1]*.72+d[i+2]*.07
       const noise=id===20?(((seed=Math.imul(seed,1664525)+1013904223|0)>>>24)-128)*.42*u:0
       for(let k=0;k<3;k++){
         let v=lut[k][d[i+k]]
         if(id===6)v=mix(l*sqrt(gain),v,u*1.8)
         if(id===10)v*=1+u*(y/540*1.6-.42)
         if(id===18)v=lut[k][copy[i+k+4*round((k-1)*u*r*min(22,x,799-x))]]
         if(id===19)v*=1-u*clamp(r*1.45)
         if(id===21)v=lut[k][copy[a+k]]
         if(id===22&&x&&y&&x<799&&y<539){
           let j=i+k
           v+=u*2*(4*copy[j]-copy[j+4]-copy[j-4]-copy[j+3200]-copy[j-3200])
         }
         d[i+k]=v+noise
       }
     }
     c.putImageData(img,0,0)
   }})
 })

 // Moving, high-contrast signal sampled on a deliberately magnified grid.
 const res=['width','Internal width',60,360,20,160,'px','Look for fine details disappearing as the grid gets coarser.']
 const coverage=['samples','Samples per pixel',1,12,1,5,'','Combine more subpixel positions at the edges.']
 const aa=[
  [coverage,'Compare the staircase on the diagonal edge as more locations are sampled.'],
  [intensity('History weight',52,'Mix previous samples into the current frame.'),'Past frames can soften the moving edge or leave a trail.'],
  [intensity('History detail'), 'An extra sample from the previous grid fills gaps. This shows the idea of temporal upscaling.'],
  [intensity('Reconstruction mix'),'A shifted second sample illustrates detail recovery. This small study uses no trained model.'],
  [intensity('Edge recovery'),'Compare soft reconstruction with additional edge samples. This is a general upscaling study.'],
  [intensity('History blend'),'Compare a second grid with the current one. This illustrates temporal reconstruction without a neural network.'],
  [coverage,'Subpixel coverage softens the boundary of each moving blade.'],
  [intensity('Edge blend'),'A local contrast test softens the steps of the rotating edges in one frame.'],
  [intensity('Directional blend'),'Follow the thin lines as a directional filter smooths detected edges. This is a simplified edge search.'],
  [intensity('Motion correction'),'Correct the previous sample position. At full correction the trail shrinks to the moving edge.'],
  [intensity('Jitter radius'),'Watch how subpixel offsets change the pattern of steps. Pause and scrub to inspect individual samples.'],
  [unit('length','Vector scale',50,'Exaggerate the screen-space displacement arrows.'),'Arrows connect earlier locations to the moving blade tips.'],
  [unit('dip','Resolution drop',70,'Reduce the sampling grid during the simulated load peak.'),'The internal width falls and recovers over the cycle. Output size stays fixed.'],
  [['steps','Inserted frames',0,4,1,2,'','Insert intermediate motion estimates between the eight original frames per second.'],'Compare the stepped motion. These extra poses use known rotation and do not sample new inputs.']
 ]
 let grid
 aa.forEach(([field,cue],id)=>lab(11,[id],{fields:[field,res],cue,duration:id===0?0:4,draw(c,p,t){
   const u=p.strength/100||0,n=id===12?max(36,round(p.width*(1-.01*p.dip*sin(t*PI/4)**2))):p.width,h=round(n*.675)
   if(!grid||grid.canvas.width!==n)grid=surface(n,h)
   const image=grid.createImageData(n,h),d=image.data
   const rate=(1+(p.steps||0))*8
   const theta=.36+PI*.5*(id===13?floor(t*rate)/rate:t)
   const rotations=[theta,theta-(id===9?.22*(1-u):id===1?.06:.005)].map(a=>[cos(a),sin(a)])
   const hit=(x,y,j=0)=>{
     const [a,b]=rotations[j],dx=x*a+y*b,dy=y*a-x*b
     const m=max(abs(dx),abs(dy)),v=dx*dx+dy*dy
     if(v<.002)return 1
     if(m>.281)return 0
     const z=abs(dx)>abs(dy)?Math.sign(dx)*dy:-Math.sign(dy)*dx
     return z>=-.023&&z<m*.36&&abs(z-.021)>.003?1:0
   }
   for(let y=0;y<h;y++)for(let x=0;x<n;x++){
     const a=(x+.5)/n-.5,b=(y+.5-h/2)/n,i=4*(y*n+x),e=1/n
     let s=hit(a,b)
     if(p.samples){
       s=0
       for(let j=0;j<p.samples;j++)s+=hit(a+e*((j+.5)/p.samples-.5),b+e*((j*.618+.5)%1-.5))/p.samples
     }else if(id===10)s=hit(a+u*e*(hash(floor(t*24))-.5),b+u*e*(hash(200+floor(t*24))-.5))
     else if(id===7||id===8){
       let lr=hit(a-e,b)+hit(a+e,b),tb=hit(a,b-e)+hit(a,b+e)
       if(lr+tb!==4*s)s=mix(s,id===7?(lr+tb+2*s)/6:((lr===1?lr:tb)+s*2)/4,u)
     }else if(id===9||id===1)s=mix(s,hit(a+.25*e,b-.25*e,1),id===9?.54:u)
     else if(id>=2&&id<=5)s=mix(s,(hit(a-.36*e,b-.36*e,1)+hit(a+.36*e,b+.36*e)+hit(a+.36*e,b-.36*e,1)+hit(a-.36*e,b+.36*e))*.25,u)
     const glow=exp(-6*(a*a+b*b))
     d[i]=mix(12+15*glow,255,s);d[i+1]=mix(32+48*glow,191+52*a,s);d[i+2]=mix(46+42*glow,89,s);d[i+3]=255
   }
   grid.putImageData(image,0,0);c.imageSmoothingEnabled=false;c.drawImage(grid.canvas,0,0,800,540)
   if(id===11)for(let k=0;k<4;k++){
     const a=theta+k*PI/2,b=a-.7*p.length/100,x=400+203*cos(a),y=270+203*sin(a)
     c.beginPath();c.moveTo(400+203*cos(b),270+203*sin(b));c.lineTo(x,y);c.strokeStyle='#ff6641';c.lineWidth=5;c.stroke()
     disk(c,x,y,7,'#fff')
   }
   c.fillStyle='#ffedcd';c.font='600 22px Segoe UI, sans-serif';c.fillText(n+' × '+h+' samples',24,42)
 }}))
})()
