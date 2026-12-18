// A CPU material sphere, tiled surface and small geometry studies.
;(()=>{
 const {sin,cos,sqrt,pow,PI,min,max,floor,abs,exp}=Math
 const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u
 const rnd=i=>{const x=sin(i*71.37+3.1)*3317.09;return x-floor(x)}
 function grad(c,a,b,y=540){
   let g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function poly(c,points,color){c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill()}
 function ellipse(c,x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=color;c.fill()}
 function badge(c,text){c.font='600 21px Segoe UI, sans-serif';rect(c,20,20,c.measureText(text).width+32,44,'#12272de6');c.fillStyle='#ffedcd';c.fillText(text,36,49)}
 const pct=(k,l,v,h)=>[k,l,0,100,1,v,'%',h]
 const angle=['angle','Key light',-75,75,1,-38,'°','Move the light across the surface to inspect the highlight.']
 const rough=['rough','Roughness',.06,1,.01,.28,'','Higher values spread reflections over a broader area.']
 const metal=pct('metal','Metallic',75,'Tint the reflection with the base color and reduce diffuse light.')
 const pattern=['freq','Pattern scale',2,32,1,10,'','Increase the number of repeated details.']
 const color=['hue','Base hue',0,360,1,185,'°','Rotate the pigment hue while keeping the studio lights fixed.']
 const strength=(name,v=68,help='Raise the influence of this layer on the surface.')=>pct('power',name,v,help)
 let buffer
 function sphere(c,p,id){
   // Evaluate a GGX-style direct specular lobe with Schlick Fresnel, two
   // studio lights and an approximate sky/ground environment.
   rect(c,0,0,800,540,grad(c,'#152932','#758c8a'))
   for(let i=40;i>0;i--)ellipse(c,410,460,100+4*i,15+i,'rgba(9,19,21,.034)')
   ellipse(c,400,456,210,47,'#172a30');rect(c,190,420,420,36,grad(c,'#66868a','#213a42'))
   ellipse(c,400,420,210,47,'#8ba09c')
   for(let i=28;i>0;i--)ellipse(c,410,426,35+i*4,i,'rgba(7,15,20,.08)')
   const n=360
   buffer??=document.createElement('canvas');buffer.width=buffer.height=n
   const ctx=buffer.getContext('2d'),img=ctx.createImageData(n,n),d=img.data
   const a=p.angle*PI/180,lx=.84*sin(a),ly=.54,lz=.84*cos(a),hz=sqrt(2+2*lz)
   const f=p.freq||10,u=(p.power??0)/100,metal=(p.metal??8)/100
   const pigment=[0,1,2].map(j=>.045+.45*(.5+.5*cos((p.hue??188)*PI/180-j*2*PI/3))**2)
   const granite=(x,y,z)=>.5+.26*sin(f*x*2+sin(y*f)*2)*sin(f*y*1.7+z)+.17*sin(f*3*y+f*x+sin(z*15))+.07*sin(62*x-39*y)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     let x=(i-179.5)/160,y=(179.5-j)/160,r=x*x+y*y
     if(r>1.25)continue
     const edge=sqrt(max(0,1-r)),g=granite(x,y,edge)
     if(id===9||id===11)r/=pow(1+u*(g-.5)*(id===9?.24:.07),2)
     if(r>=1)continue
     const z=sqrt(1-r),q=sin(f*x)*cos(f*y)*.5+.5
     let m=metal,cr=pigment[0],cg=pigment[1],cb=pigment[2],rough=p.rough??.32,nx=x,ny=y,nz=z
     if([4,5,7,9,11,12,28,44].includes(id)){
       const freq=id===5?f*6:f
       const detail=sin(freq*x)*cos(freq*y)
       let layer=id===12?mix(detail,abs(x)*sin(f*z)*cos(f*y)+abs(y)*sin(f*x)*cos(f*z)+z*detail,u):detail
       if([4,5,9,11].includes(id)){
         nx+=u*.34*cos(freq*x)*cos(freq*y);ny-=u*.34*sin(freq*x)*sin(freq*y)
         if(id===5){nx+=.16*sin(x*9);ny+=.15*cos(y*10)}
       }else{
         const k=id===44?.45+.55*sin(x*f+u*g*8):id===12?.8+.45*layer:.9+u*layer*.8
         cr*=k;cg*=k;cb*=k
         if(id===7)cr=cg=cb=clamp(.5+.5*layer*u)
       }
     }
     if(id===6)rough=.14+.85*u*g
     if(id>=13&&id<=16||id>=37&&id<=43){
       let mask=u
       if(id===13)mask=u*g
       if(id===15)mask=clamp((1+x)*u)
       if(id===16)mask=clamp((u-g)*14+.5)
       if(id===37||id===40)mask=clamp((u-z+.23*(g-.5))*9)
       if(id===38)mask=clamp((u-g)*6)*(.35+.65*q)
       if(id===39)mask=clamp((u-.46-.35*y+.38*(g-.5))*5)
       if(id===41)mask=clamp((u-g)*14)
       if(id===42)mask=clamp((u-.83+.62*y+.3*(g-.5))*16)
       if(id===43)mask=clamp((u-g+.29*y-.15)*9)
       let b=id===42?[.86,.94,1]:id===43?[.11,.25,.034]:id===39?[.065,.024,.01]:id===41?[.02,.16,.18]:id===40?[.98,.98,.98]:[.86,.28,.065]
       cr=mix(cr,b[0],mask);cg=mix(cg,b[1],mask);cb=mix(cb,b[2],mask)
       rough=mix(rough,id===41?.08:.84,mask)
       if(id===40)cr=cg=cb=.02+mask
     }
     const inv=1/sqrt(nx*nx+ny*ny+nz*nz)
     nx*=inv;ny*=inv;nz*=inv
     const nl=max(0,nx*lx+ny*ly+nz*lz),nh=clamp((nx*lx+ny*ly+nz*(lz+1))/hz)
     const alpha=rough*rough,k=(rough+1)**2/8
     let denom=1+nh*nh*(alpha*alpha-1)
     if(id===18)denom+=u*5*(ny*hz-ly)**2
     const lobe=alpha*alpha/(PI*denom*denom)*nl/(4*(nl*(1-k)+k)*(nz*(1-k)+k))
     const rim=pow(1-nz,3),reflection=2*nz*ny
     const box=exp(-pow((reflection-.37)/(.13+rough*.36),2))*clamp((-nx+.28)*3)
     const env=.11+.23*ny+.27*max(0,reflection)+box*.72
     const s=(j*n+i)*4
     for(let ch=0;ch<3;ch++){
       let base=ch===0?cr:ch===1?cg:cb
       let spec=mix(.04,base,m)
       let light=nl*.94+.12+.13*ny
       if(id===21||id===22)light+=u*exp(-abs(nx*lx+ny*ly+nz*lz)*(id===21?3:6))*(ch===0?1:.27)
       if(id===23||id===24)light+=u*(.2+1.4*max(0,-nx*lx-ny*ly-nz*lz))*(id===24?1+.24*cos(x*40+y*14):1)
       let rgb=base*light*(1-m)+(lobe*2.7+max(0,env))*mix(spec,1,rim)
       if(id===17)rgb+=u*(.17*pow(nh,50)+1.8*pow(nh,520)+.18*box)
       if(id===19)rgb+=u*rim*(ch===0?1.2:.43)
       if(id===20)rgb+=.45*(.5+.5*cos((1+nz)*u*24+ch*2))*(.4+rim+box)
       if(id===25)rgb=mix(rgb,.09+.48*clamp(.5+sin(7*x*z+2*y)*3)*(.7+.3*ch)+rim,u*(1-rim))
       if(id===26)rgb*=1+u*rough*.85
       d[s+ch]=255*pow(1-exp(-max(0,rgb)*1.6),.46)
     }
     d[s+3]=255
   }
   ctx.putImageData(img,0,0);c.drawImage(buffer,160,-8,480,480)
 }
 const surface=[
 [rough,metal,'Change roughness and watch the size of the softbox highlight on the sphere.'],
 [metal,rough,'Compare the deep diffuse color with the tinted reflection of a metallic surface.'],
 [metal,rough,'Keep the light fixed and vary the reflection color and spread.'],
 [color,rough,'Change the pigment. The white studio light still makes a white highlight.'],
 [strength('Normal strength'),pattern,'Surface normals move the highlight while the outline stays circular.'],
 [strength('Fine relief'),pattern,'Inspect the fine glints over the broad base pattern.'],
 [strength('Rough patches'),pattern,'Look for crisp highlights breaking up over rough patches.'],
 [strength('Height contrast'),pattern,'A grayscale texture encodes high and low points. The mesh remains round.'],
 null,
 [strength('Displacement'),pattern,'Look along the outside edge. This radial displacement study changes the silhouette.'],
 null,
 [strength('Micro relief'),['freq','Detail frequency',12,72,1,38,'','Increase the density of tiny bumps.'],'Look at the fine irregularities along the rim.'],
 [strength('Axis blending'),pattern,'Blend three planar projections with weights from the surface normal. Inspect the edges.'],
 [strength('Top layer'),pattern,'Raise the ochre layer over the glazed base and watch the reflection break up.'],
 [strength('Blend weight'),rough,'Mix the base and top material uniformly, including their different roughness values.'],
 [strength('Paint weight'),rough,'A left-to-right gradient stands in for interpolated vertex paint.'],
 [strength('Fill level'),pattern,'Raise the second material through the height pattern. Watch it fill low spots first.'],
 [strength('Coat amount'),rough,'A sharp second reflection sits on a broader base highlight.'],
 [strength('Anisotropy'),rough,'The highlight stretches in one direction where the surface has a preferred grain.'],
 [strength('Sheen'),rough,'Watch the warm grazing light around the rim, a simplified fabric response.'],
 [strength('Film thickness'),rough,'This interference color model shifts bands with film thickness and view angle.'],
 [strength('Scatter strength'),color,'A warm band wraps into the shadow near the light boundary. This approximates scattering.'],
 [strength('Screen bleed'),color,'Watch the warm transition around the shadow boundary. This illustrates the target look in screen space.'],
 [strength('Translucency'),color,'The shadow side picks up light from behind the sample.'],
 [strength('Backlighting'),color,'A striped thin layer illustrates the veins that interrupt transmitted light.'],
 [strength('Transmission'),rough,'A striped environment becomes visible through the surface in this refraction study.'],
 [strength('Energy return'),rough,'A simplified compensation factor restores light to rough highlights.'],
 [rough,metal,'Watch how the central GGX highlight broadens and its peak falls.'],
 [strength('Detail contrast'),pattern,'Increase fine color variation without changing the silhouette.']
 ]
 for(const [i,name] of ['Edge wear','Weathering','Dirt coverage','Rim mask','Wet coverage','Snow level','Moss growth','Vein distortion'].entries()){
   surface[37+i]=[strength(name,50),pattern,[
   'The rim loses its finish first. The viewing angle approximates edge exposure here.',
   'Patchy ochre wear spreads as exposure increases.',
   'Deposits favor the lower half of this procedural dirt mask.',
   'White marks the selected rim. This view-dependent proxy illustrates the mask without baking curvature.',
   'Smooth wet patches catch brighter reflections than the surrounding dry glaze.',
   'The snow mask favors upward-facing areas. Raise the level to reach steeper slopes.',
   'Green patches start on upward surfaces and spread through the noise pattern.',
   'A noise field bends the veins of this procedural stone.'][i]]
 }
 surface.forEach((v,id)=>{if(v)lab(5,[id],{fields:[v[0],v[1],angle],cue:v[2],draw:(c,p)=>sphere(c,p,id)})})

 // Tile seams, individual patches and a recessed stone relief.
 const tiles=['tiles','Tiles across',2,14,1,6,'','Increase the number of repeated modules.']
 const tileNames=['Atlas gutter','Trim height','Seam contrast','Stamp variation','Patch jitter','Paint opacity','Projection reach','Wrap amount']
 tileNames.forEach((name,j)=>{
   const id=29+j
   lab(5,[id],{fields:[strength(name,45),id>=34?['size','Decal radius',40,195,5,120,'px','Scale the mark around the center of the wall.']:tiles],
    cue:[
      'Padding separates neighboring regions in a texture atlas. Extra padding costs image area.',
      'One long decorated strip repeats around the wall. Change its height without resizing the stone.',
      'Fade the seams to check how easily you can spot the underlying grid.',
      'Offset and rotate repeated marks independently to disguise repetition.',
      'Vary each patch location to break the aligned pattern. This is a simple jitter study.',
      'Fade the paint over the existing wall. The stone joints stay in place.',
      'Move the projection boundary across the emblem. Only the covered part receives paint.',
      'The emblem bends at the corner as the surface turns away. The split shows a fitted decal.'
    ][j],
    draw(c,p){
     const n=p.tiles||5,w=800/n,b=p.power/100
     rect(c,0,0,800,540,'#192e33')
     for(let j=0;j<540/w+1;j++)for(let i=-1;i<=n;i++){
       const k=i+j*31,r=rnd(k),x=(i+(id>=34?(j%2)*.5:0))*w,y=j*w
       const pad=id===29?1+b*w*.15:id===31?0:1.75
       rect(c,x+pad,y+pad,w-pad*2,w-pad*2,id===29?['#c1744c','#577e78','#cfac79','#754433'][floor(4*r)]:id===31?'#9c7355':'hsl('+(23+9*r)+' 29% '+(36+13*r)+'%)')
       rect(c,x+pad,y+pad,w-pad*2,3,'#ffe5af50')
       if(id===31){rect(c,x,y,w,b*10,'#2a2520');rect(c,x,y,b*10,w,'#2a2520')}
       c.save();c.translate(x+w/2,y+w/2)
       if(id===32||id===33){c.translate(w*b*(r-.5)*.8,w*b*(rnd(k+16)-.5)*.8);if(id===32)c.rotate(b*r*6)}
       for(let s=0;s<40;s++){
         const a=rnd(s+2),d=rnd(56+s)
         ellipse(c,(a-.5)*w*.67,(d-.5)*w*.69,w*rnd(2*s+4)*.042,1+w*d*.009,'#321b1539')
       }
       poly(c,[[-.21*w,.1*w],[.04*w,-.24*w],[.22*w,-.08*w],[.18*w,.21*w],[-.18*w,.18*w]],'#fbe5b828')
       c.restore()
     }
     if(id===30){
       const h=26+b*190
       rect(c,0,270-h/2,800,h,'#233c42');for(let i=0;i<800;i+=w)poly(c,[[i,270],[i+w/2,270-h*.42],[i+w,270],[i+w/2,270+h*.42]],'#d79a52')
     }
     if(id>=34){
       const d=p.size
       if(id===36)rect(c,400,0,400,540,'rgba(8,21,29,'+b*.7+')')
       for(let side of [-1,1]){
         c.save();c.translate(400,270);c.scale(side===1&&id===36?1-.8*b:1,1)
         c.beginPath();c.rect(side<0?-250:0,-250,250,500);c.clip()
         if(id===35){c.beginPath();c.rect(-d,-d,d*b*2,2*d);c.clip()}
         c.globalAlpha=id===34?b:.85
         c.strokeStyle='#ffefb6';c.lineWidth=d*.09;c.beginPath();c.arc(0,0,d*.9,0,7);c.stroke()
         poly(c,[[0,-.7*d],[.55*d,.45*d],[0,.14*d],[-.55*d,.45*d]],'#ffefb6')
         c.restore()
       }
     }
    }})
 })
 lab(5,[8],{duration:5,fields:[strength('Depth',72,'Increase the height difference between the front and back layers.'),tiles],cue:'Watch the seams occlude the recessed floor as the eye moves. This layered parallax study approximates a height-field trace.',draw(c,p,t){
   const w=800/p.tiles,dx=sin(t*PI*.4)*p.power*.42
   rect(c,0,0,800,540,'#152c32')
   for(let z=0;z<=12;z++)for(let i=-2;i<=p.tiles+1;i++)for(let j=-1;j<540/w+1;j++){
     const x=i*w+dx*z/12,y=j*w
     rect(c,x,y,.79*w,.79*w,z===12?'#c79360':'#724736')
     if(z===12){rect(c,x,y,w*.79,4,'#ffdea4');ellipse(c,x+w*.4,y+w*.39,w*.24,w*.24,'#ae7754')}
   }
 }})
 // Faceted surface of revolution and a bevel cross section.
 const segments=['n','Segments',3,72,1,14,'','Add more faces around the profile.']
 const edges=pct('edges','Wire opacity',40,'Reveal the individual mesh faces.')
 for(const id of [1,3,12,16,510]){
   const lod=id===1||id===3
   lab(id===510?5:6,[id===510?10:id],{
     fields:lod?[['distance','Camera distance',2,20,1,6,'m','Coarser segments are selected as the object shrinks.'],segments]:[segments,edges],
     cue:lod?'Watch the silhouette simplify with distance. This is a screen-size study using discrete detail levels.':'Compare the curved outline with the wire edges. More segments approximate the same smooth shape.',
     draw(c,p){
       rect(c,0,0,800,540,grad(c,'#172a37','#829897'))
       const n=lod?max(3,Math.round(p.n*3/p.distance)):p.n
       const scale=lod?min(1.05,4/p.distance):1
       c.translate(400,275);c.scale(scale,scale)
       ellipse(c,12,194,163,34,'#1c3038')
       const point=(j,k)=>{const a=2*PI*k/n+.23,y=j/16,w=60+93*sin(PI*y)**2+15*cos(y*4*PI);return [w*cos(a),380*y-190+w*.15*sin(a)]}
       for(const front of [-1,1])for(let i=0;i<n;i++){
         let a=2*PI*(i+.5)/n+.23
         if(sin(a)*front<0)continue
         for(let j=0;j<16;j++){
           const pts=[point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i)]
           poly(c,pts,'hsl(173 39% '+(38+22*sin(a-.9)+11*sin(j*.44))+'%)')
           c.strokeStyle='rgba(10,32,41,'+(p.edges??22)/100+')';c.stroke()
         }
       }
       c.setTransform(1,0,0,1,0,0);badge(c,n*32+' side triangles')
     }})
 }
 for(const id of [0,13,14,15]){
   const smooth=id>=14
   lab(6,[id],{fields:[['radius','Bevel width',0,80,1,22,'px','Replace a sharp edge with a round transition.'],smooth?strength(id===14?'Face weighting':'Normal smoothing'):angle],
     cue:smooth?'The highlight changes across the same rounded profile. Shading weights illustrate how normals can alter the perceived edge.':'Watch the highlight on the upper edge widen. The curved profile exposes more directions to the key light.',
     draw(c,p){
       rect(c,0,0,800,540,grad(c,'#1d3340','#8caca3'));ellipse(c,418,438,300,49,'#12283288')
       c.translate(400,274);c.transform(1,-.12,.15,1,0,0)
       const r=p.radius
       c.beginPath();c.roundRect(-232,-156,464,312,r);c.clip()
       const a=(p.angle??-34)*PI/180
       for(let y=-156;y<156;y++){
         const d=min(155-y,y+156)
         const v=d<r?Math.sign(y)*Math.acos(1-(r-d)/r):0
         let l=cos(v-a)
         if(smooth)l=mix(l,id===14?.68:cos(y/180+.3),p.power/100)
         rect(c,-232,y,464,1,'hsl(24 52% '+(26+35*l+26*pow(max(l,0),24))+'%)')
       }
       for(let x=0;x<r;x++){
         rect(c,-232+x,-156,1,312,'rgba(255,244,198,'+(.61*(1-x/r))+')')
         rect(c,231-x,-156,1,312,'rgba(26,13,8,'+(.7*(1-x/r))+')')
       }
     }})
 }
 const town={
   2:'Proxy distance',4:'Cluster size',5:'Visibility limit',6:'Instance count',7:'Instance count',8:'Cluster size',9:'Sprite distance',10:'View count',11:'Facing angle',17:'Kit pieces',18:'Module count',19:'View width',20:'Wall height',21:'Depth tile size',22:'Draw distance',23:'Resident rows'
 }
 for(const [key,name] of Object.entries(town)){
   const id=+key
   const info={
     2:'Distant rows collapse into a single silhouette per block.',4:'Gold outlines show groups submitted together. Fewer groups can include extra buildings.',5:'Adjust the depth cutoff to see which instances survive a visibility pass.',6:'Change the instance count argument to a simulated indirect draw.',7:'One building design repeats with different positions, colors and scales.',8:'Adjust the size of the groups used to organize repeated buildings.',9:'Distant buildings switch to a flat two-color silhouette.',10:'A limited set of baked directions makes the selected view jump. This is a horizontal slice through the views.',11:'Turn the billboard edge-on, then face it toward the viewer.',17:'New towers reuse the same roofs, windows and wall sections.',18:'Repeat one unit to build a longer street.',19:'The pale area marks the camera bounds. Dim buildings lie outside it.',20:'A wall hides more roofs as it grows. The counter tracks fully obscured buildings.',21:'Columns represent coarse depth tiles. A wide tile can span gaps and prevent rejection.',22:'Distant rows disappear first as the draw distance drops.',23:'Each additional row represents another region held in memory.'
   }
   const count=[6,7,17,18].includes(id),group=[4,8].includes(id),small=group||id===10||id===21
   const f=['n',name,1,count?70:small?10:100,1,count?40:small?4:65,count||small?'':'%','Move from the smallest setting to the largest and compare the skyline.']
   lab(6,[id],{fields:[f,id===10?['shift','View angle',-180,180,1,59,'°','Turn between the available directions. More views reduce the jumps.']:['shift','View position',-100,100,1,0,'px','Pan across the same set of assets.']],cue:info[id]+' This illustrates the decision without measuring GPU cost.',draw(c,p){
     rect(c,0,0,800,540,grad(c,'#84bcc3','#fce0a6'));ellipse(c,566,104,57,57,'#ffedb9')
     for(let i=0;i<4;i++)poly(c,[[0,230+i*56],[160,120+i*60],[330,240+i*42],[665,130+i*48],[800,240+i*34],[800,540],[0,540]],['#85a1a0','#628782','#476e6a','#305254'][i])
     let drawn=0
     const barrier=id===20||id===21,top=id===20?540-4*p.n:283
     for(let j=0;j<7;j++)for(let i=0;i<10;i++){
       const k=j*10+i,d=7-j,x=40+80*i+(id===10?0:p.shift)*(j+1)/7+((j%2)*24-12),y=220+j*45
       let w=49+j*3,h=45+65*rnd(k),dir=1
       if(count&&k>=p.n||[5,22,23].includes(id)&&d>Math.ceil(7*p.n/100))continue
       if(id===10){
         const view=2*PI*Math.round(p.shift*p.n/360)/p.n
         dir=cos(view);w*=.7+.3*abs(dir)
       }
       if(id===11)w*=.03+.97*abs(cos(p.n*PI/200))
       const tile=id===21?p.n*10:1
       if(barrier&&floor((x-w/2)/tile)*tile>=175&&Math.ceil((x+w/2)/tile)*tile<=585&&y-h>=top)continue
       const proxy=(id===2||id===9)&&d>7*p.n/100
       if(proxy&&id===2){if(i%2)continue;w=145}
       drawn++
       rect(c,x-w/2,y-h,w,h,proxy?'#477070':k%3?'#e1b076':'#f8d6a1')
       if(!proxy){const side=w*(.28+(id===10?.35*(1-abs(dir)):0));rect(c,x+(dir<0?-w*.5:w*.5-side),y-h,side,h,'#905949')}
       poly(c,[[x-w*.6,y-h],[x+dir*w*.06,y-h-23],[x+w*.6,y-h]],proxy?'#39575b':'#9f4b39')
       if(!proxy)for(let r=0;r<h-20;r+=24)rect(c,x-w*.24,y-h+10+r,min(10,w*.3),14,'#234451')
       if(group&&(i%p.n===0)){c.strokeStyle='#ffdf89';c.lineWidth=2;c.strokeRect(x-38,y-128,min(p.n,10-i)*80,131)}
     }
     if(id===19){rect(c,0,0,400-4*p.n,540,'#0e242bb0');rect(c,400+4*p.n,0,400-4*p.n,540,'#0e242bb0')}
     if(barrier){
       rect(c,175,top,410,540-top,'#18414a')
       if(id===21)for(let x=0;x<800;x+=10*p.n)rect(c,x,top,2,540-top,'#ffc45080')
     }
     badge(c,group?7*Math.ceil(10/p.n)+' groups':drawn+' submitted shapes')
   }})
 }
 for(const id of [24,25,26,27]){
   lab(6,[id],{fields:[['level',id===26?'Mip level':'Detail level',0,5,1,2,'','Each step changes the sample spacing by a factor of two.'],['span','Resident area',1,8,1,4,'tiles','Change how much of the surface carries the selected detail.']],cue:'Compare the checker detail in the central region with the coarse surrounding tiles. This shows texture residency and resolution in a simplified patch.',draw(c,p){
     rect(c,0,0,800,540,'#192e36')
     for(let y=0;y<6;y++)for(let x=0;x<8;x++){
       const inView=abs(x-3.5)<p.span/2+.1&&abs(y-2.5)<p.span/2+.1
       const n=inView?2**(id===26?5-p.level:p.level):1
       for(let j=0;j<n;j++)for(let i=0;i<n;i++)rect(c,100*x+100*i/n,90*y+90*j/n,100/n+.5,90/n+.5,(i+j+x+y)%2?'#307977':'#e9c891')
       if(id===24||id===25){c.strokeStyle=inView?'white':'#132d38';c.strokeRect(x*100,y*90,100,90)}
     }
     if(id===25)for(let i=0;i<45;i++)ellipse(c,400+150*sin(i/9),i*13,36,13,'#ad543b')
   }})
 }
})()
