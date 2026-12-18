// A procedural studio. All dimensions in the scene are illustrative.
;(()=>{
 const {PI,abs,sqrt,sin,cos,min,max,pow,floor,exp,round}=Math
 const clamp=x=>max(0,min(1,x))
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 const mix=(a,b,t)=>a+(b-a)*t
 const TAU=2*PI
 const knob=(key,label,min,max,value,hint,unit='%',step=1)=>[key,label,min,max,step,value,unit,hint]
 const amount=(key,label,value,hint)=>knob(key,label,0,100,value,hint)
 const count=(key,label,max,value,hint)=>knob(key,label,1,max,value,hint,'')
 const strength=amount('indirect','Indirect light',70,'Brighten surfaces facing away from the key light.')
 const bounces=knob('depth','Bounce limit',0,6,3,'Add successively weaker passes of fill light.','')
 const bleed=amount('bleed','Wall tint',80,'Watch the shadowed marble pick up warm terracotta light.')
 const samples=count('samples','Samples per pixel',64,4,'More samples reduce fluctuations in the estimate.')
 const filter=amount('filter','Filter strength',55,'Increasing this suppresses grain but can erase fine detail.')
 const radius=amount('size','Source size',55,'Larger sources soften the edge of the cast shadow.')
 const sun=knob('sun','Sun elevation',12,85,42,'Lower the sun to lengthen the shadows.','°')
 const sky=amount('sky','Sky brightness',55,'Lift the cool light in the shaded areas.')
 const sweep=knob('angle','Light direction',-80,80,-38,'Move the key light from left to right.','°')
 const occlusion=amount('occlusion','Occlusion strength',78,'Darken the floor near the base of each object.')
 const reach=amount('reach','Search radius',40,'Include more distant blockers in the estimate.')
 const rough=amount('rough','Roughness',23,'Broaden reflected shapes and reduce their contrast.')
 const feedback=amount('history','History weight',64,'Longer memory steadies noise but lags behind a moving light.')
 const aperture=amount('angleWidth','Beam width',48,'Spread the pool farther across the floor.')
 const spotPower=amount('power','Light output',63,'Increase the direct illumination while keeping the sky fixed.')
 const resolution=knob('cell','Cell width',1,32,12,'Larger cells use the same value over a wider area.',' px')
 const probes=count('rows','Sample columns',18,6,'Place more samples between the two walls.')
 const fade=amount('cache','Stored lighting',75,'Increase the contribution of the precomputed light field.')
 const bounce='The warm wall supplies indirect light. Watch the shaded sides of both objects. The studio approximates each bounce with a weaker fill term.'
 function scene(section,positions,id,fields,cue,duration){
   lab(section,positions,{fields,cue,rayScene:true,...(duration?{duration}:{}),draw(ctx,p,t,orbit){studio(ctx,id,p,duration?t/duration:0,orbit)}})
 }
 function light(a,...rest){scene(1,a,...rest)}
 light([0,1,13],'bounce',[bounces,strength,bleed],bounce)
 light([2],'live',[strength,bleed],'Track the moving highlight and its warm spill across the shaded side. A moving fill models the changing bounce.',6)
 light([3],'baked',[fade,sweep],'Turn the key light. The baked pool on the back wall stays in place, which makes the mismatch easy to spot.')
 light([4],'map',[resolution,fade],'Look at the patch of baked light on the wall. Larger texels turn its smooth gradient into steps.')
 const probeCue='Dots show sample sites over the back wall. Follow the moving pool of light as it crosses the grid. This slice interpolates four nearby samples.'
 light([5],'probes',[probes,strength],probeCue,7)
 light([6],'volume',[probes,count('levels','Vertical layers',12,4,'Refine the vertical spacing independently.'),strength],probeCue,7)
 light([7],'ddgi',[probes,feedback],'Dots represent probes in one slice. Watch warm indirect light lag behind the moving blue light as history increases.',7)
 light([8],'cache',[feedback,resolution],'The blue lamp leads the cached warm estimate across the wall. History controls the delay in this illustrative model.',7)
 light([9],'surfel',[probes,amount('spread','Sample footprint',42,'Blend light over a wider patch around each dot.')],'Dots stand in for surface samples. Increase the footprint to close gaps in the reconstructed wall light.')
 light([10],'voxel',[resolution,amount('spread','Cone width',35,'Average over a broader neighborhood.')],'Look at the coarse cells in the glow on the wall. This slice approximates how a wider cone loses detail.')
 light([11],'ssgi',[strength,amount('coverage','Visible source',68,'Hide part of the warm source from screen-space sampling.')],'The source of the warm bounce slips out of view. The camera coverage here is a moving mask.',6)
 light([12],'hybrid',[strength,amount('fallback','Fallback strength',75,'Restore missing indirect light with a second estimate.')],'Follow the warm bounce as screen coverage changes. The fallback fills gaps left by the simulated screen trace.',6)
 light([14],'bleed',[bleed,strength],bounce)
 light([15],'sky',[sky,sun],'Raise the sky brightness and compare the shadow with the sunlit floor.')
 light([16],'skyblock',[sky,amount('block','Roof coverage',60,'Extend an overhead blocker from the right.')],'A roof limits the blue sky contribution on the right. The direct light remains fixed.')
 light([17],'bent',[knob('tilt','Opening direction',-80,80,40,'Shift the favored sky direction across the sphere.','°'),sky],'Watch the blue fill move around the sphere. The control supplies a bent direction directly.')
 light([18],'sh',[knob('bands','Maximum degree',0,2,2,'Zero gives a constant term. Add directional and quadratic terms.',''),sweep],'Compare the broad bands on the globe. This uses the first three zonal basis functions about one axis.')
 light([19,20],'ibl',[sweep,amount('range','Window intensity',68,'Raise the bright portion of the environment.'),rough],'Turn a synthetic studio environment around the glossy globe. Look for its bright window in the reflection.')
 light([21],'physical',[sun,sky],'Move the sun toward the horizon. A warm tint approximates the longer path through air.')
 light([22],'sun',[sun,sweep],'Compare the two shadow directions. They remain parallel as the distant source moves.')
 light([23],'spot',[aperture,amount('edge','Edge softness',35,'Widen the transition from dark to light.'),spotPower],'Widen a spotlight until it fills the room like an unmasked point source. Follow the edge of the light pool.')
 light([24],'ltc',[amount('width','Panel width',47,'Stretch the reflection of the rectangular emitter.'),rough],'Watch the rectangular highlight spread on the globe. This analytic panel preview illustrates the target of an LTC approximation.')
 light([25],'ies',[aperture,count('lobes','Light lobes',8,3,'Split the beam into more bright directions.')],'A synthetic angular profile gives the fixture its scalloped pool. Real IES curves come from measurements.')
 light([26],'gobo',[count('slats','Window slats',12,5,'Fit more stripes into the same opening.'),knob('twist','Pattern rotation',-80,80,24,'Rotate the projected bars on the floor.','°')],'Watch the projected pattern flow from the wall onto the floor.')
 light([27],'emission',[spotPower,strength],'The glowing panel is visible on the wall. Increase indirect light to spread its color into the room.')
 light([28,29],'lamp',[spotPower,knob('offset','Pool offset',-2,2,0,'Slide the pool away from its apparent source.',' m',.1)],'Watch the lit patch below the wall lamp. Misalign the pool to see when the source stops explaining the light.')
 const rim=amount('rim','Rim intensity',68,'Separate the far edge of the globe from the wall.')
 light([30],'three',[spotPower,sky,rim],'The key shapes the globe, the sky fills the shadows and the third light outlines its far edge.')
 light([31],'rim',[rim,sweep],'Trace the narrow band of light around the silhouette as the light rotates.')
 light([32],'card',[strength,knob('tilt','Card angle',-80,80,62,'Rotate a broad, neutral fill around the globe.','°')],'Look for detail returning to the shaded side. The card is represented by a soft directional fill.')
 light([33],'portal',[samples,amount('guide','Portal targeting',65,'Concentrate samples near the opening to reduce noise.')],'Inspect the dark wall. The grain models wasted samples in a room lit through a small opening.')
 light([36],'many',[samples,count('lights','Available lights',32,12,'More sources compete for the same sample budget.')],'Compare the colored pools with the grain in their overlap. A noise model represents a limited sample budget.')
 light([37],'reuse',[samples,feedback],'Watch the moving light. History reduces the simulated sampling noise but can leave a trailing pool. This illustrates sample reuse.',5)
 light([38],'sparse',[samples,filter],'Distinguish the moving colored pools from the simulated noise. Filtering steadies the result at the cost of sharp features.',5)
 light([39],'leak',[amount('seal','Wall coverage',55,'Seal the thin partition to remove stray illumination.'),spotPower],'Look at the bright seam along the base of the back wall. Incomplete coverage lets light through in this model.')
 light([40],'lux',[knob('candela','Intensity',10,500,140,'Increase luminous intensity toward the target.',' cd',10),knob('distance','Distance',1,8,2,'Double the distance to quarter normal illuminance.',' m',.1)],'Read the lux value for a facing patch under a point source. The studio uses this result as its key intensity.')
 light([41],'kelvin',[knob('kelvin','Color temperature',2000,11000,4200,'Move from candle warmth toward a cool blue sky.',' K',100),spotPower],'Keep the output fixed and compare the neutral ceramic. This uses an approximate warm-to-cool white point.')
 light([42],'day',[knob('noon','Peak elevation',20,85,66,'Change the shortest shadow of the day.','°'),sky],'Watch the shadows move from dawn to dusk and the cool sky take over at night. This is a stylized day cycle.',12)

 function shadow(a,...rest){scene(2,a,...rest)}
 shadow([0,6],'soft',[radius,sun],'Follow the cast shadow away from each contact point. The analytic penumbra grows with distance from the blocker.')
 shadow([1],'mapShadow',[resolution,sweep],'Zoom in on the steps along the shadow. Quantized floor samples stand in for the light’s depth texels.')
 const split=amount('split','Cascade boundary',47,'Move the switch from fine to coarse sampling across the floor.')
 const blend=amount('blend','Overlap',22,'Fade gradually between near and far resolutions.')
 shadow([2,3],'cascade',[split,resolution,blend],'Follow the shadow through the depth split. Look for an abrupt change in edge detail when overlap is low.')
 shadow([4],'virtual',[amount('budget','Fine pages',55,'Allocate fine tiles over a larger part of the floor.'),resolution],'The faint grid shows virtual pages. Coarser samples stand in for pages outside the fine region.')
 shadow([5],'pcf',[amount('kernel','Filter radius',26,'Soften the edge uniformly along the shadow.'),resolution],'A fixed footprint averages visibility at nearby floor positions. Compare the shadow softness near and far from contact.')
 shadow([7],'contact',[occlusion,reach],'A short-range shadow restores the dark contact patch in the intentionally incomplete main shadow.')
 shadow([8],'screen',[amount('coverage','Visible depth',75,'Extend the available depth buffer toward the right.')],'The simulated screen boundary sweeps over the caster. Watch the shadow disappear when the depth data runs out.',6)
 shadow([9],'sdf',[radius,amount('error','Field dilation',12,'Inflate the implicit blockers to exaggerate field error.')],'The shadow uses a ray’s closest distance to each sphere. Dilating the blockers can close narrow gaps.')
 shadow([10],'capsule',[amount('height','Capsule length',42,'Stretch the round proxy into a longer blocker.'),radius],'A vertical capsule proxy extends the shadow behind the sphere. Compare its footprint with the round object.')
 shadow([11],'rt',[samples,radius],'Look at the noisy penumbra. More visibility tests average out the variation along its edge.')
 shadow([12],'cloud',[amount('cover','Cloud cover',44,'Increase the fraction of light blocked by clouds.'),count('banks','Cloud banks',6,2,'Break up the moving patches of shadow.')],'Follow the broad soft shadows moving independently of the two objects.',10)
 shadow([13],'bias',[amount('bias','Depth offset',34,'Push the shadow away from the contact point.'),sun],'Look for a detached shadow at high offsets and simulated self-shadow stripes at very low offsets.')
 const ao='Inspect the floor under the spheres. The studio approximates visibility with a distance falloff.'
 shadow([14],'ao',[occlusion,reach],ao)
 shadow([15],'ssao',[occlusion,reach,samples],ao+' Grain represents sparse depth sampling.')
 shadow([16,17,23],'horizon',[occlusion,reach,count('slices','Horizon directions',12,4,'Sample more directions around the object.')],'Look at the lobes in the contact shading. This polar model illustrates the effect of sampling fewer horizon directions.')
 shadow([18],'rtao',[reach,samples],'Rays leave each floor point in a hemisphere. Each nearby sphere hit blocks a sample of sky light. Increase the radius to include more distant blockers.')
 shadow([19],'dfao',[reach,amount('error','Field dilation',20,'Grow the region treated as solid.')],ao+' Field dilation exaggerates errors in the blocker shape.')
 shadow([20],'bakedAO',[occlusion,knob('offset','Object shift',-1,1,-.4,'Move the large globe away from the baked contact.',' m',.05)],'Slide the globe. The stored occlusion remains below its old position.')
 shadow([21],'specAO',[occlusion,rough],'Look for the reflected window near the lower rim of the globe. Occlusion suppresses reflections where the floor blocks the surroundings.')
 shadow([22],'micro',[occlusion,count('grooves','Grooves',36,18,'Pack more small ridges across each tile.')],'Inspect the dark grooves on the lit floor. A fine occlusion mask attenuates only the direct light.')
 function mirror(a,...rest){scene(3,a,...rest)}
 const visibility=amount('coverage','Screen coverage',55,'Keep a larger part of the reflected object inside the simulated view.')
 const reflectionPower=amount('mirror','Reflectivity',80,'Raise the reflected image above the stone finish.')
 const fallback=amount('fallback','Fallback strength',74,'Replace misses with the complete reflected scene.')
 mirror([0,8],'hybridR',[visibility,fallback],'A moving screen boundary clips the floor reflection. Restore the missing parts with a second mirrored view.',6)
 mirror([1],'ssr',[visibility,reflectionPower],'Watch the floor reflection disappear as the simulated screen bounds move past the globe.',6)
 mirror([2],'hiz',[visibility,knob('cell','Coarse step',1,32,12,'Increase the step to expose missed edge hits.',' px')],'Coarse steps can miss thin hits without refinement. Blocky edges illustrate the risk in this simplified visibility test.',6)
 mirror([3],'probeR',[amount('mix','Second probe',35,'Fade from the warm room into a cooler capture.'),rough],'Look at the two colored windows reflected by the globe. Blend their contributions as if crossing a probe boundary.')
 mirror([4],'capture',[amount('cache','Stored capture',68,'Hold the old reflection as the light moves.')],'Watch for a fixed highlight that stays behind the moving one. A stale capture ignores changes in the room.',7)
 mirror([5],'box',[amount('correction','Parallax correction',65,'Anchor the reflected light to the virtual wall.'),rough],'As the ball moves, compare a fixed environment with a position-dependent window direction. The correction assumes a flat wall.',7)
 mirror([6],'plane',[reflectionPower,rough],'Follow the large globe across its mirror image. A virtual camera below the floor samples both objects.',7)
 mirror([7],'traceR',[reflectionPower,rough],'Follow the reflection of the globe in the polished floor. The reflected rays intersect the two spheres directly.',7)
 mirror([9],'stochastic',[rough,samples],'Look for grain along reflected silhouettes. Fewer samples leave a noisier estimate of the rough footprint.')
 mirror([10],'gloss',[rough,reflectionPower],'Follow the boundary of the floor reflection and the window reflected in the globe. Both soften as roughness increases.')
 mirror([11],'fresnel',[knob('ior','Refractive index',1,2.6,1.5,'Raise normal-incidence reflectance.','',.05),rough],'Compare the bright rim with the darker center. Schlick’s approximation increases reflection toward grazing angles.')
 mirror([12],'specular',[rough,sweep],'Rotate the source around the globe. The highlight follows the reflected viewing direction.')
 mirror([13],'specAA',[amount('filter','Normal filtering',37,'Broaden unresolved highlights and damp the flicker.'),count('grooves','Fine ridges',90,65,'Increase the frequency of the surface relief.')],'Follow the glints as the source moves across fine ridges. Filtering reduces the variation of the normals.',6)
 function ray(a,...rest){scene(4,a,...rest)}
 ray([5],'rayGI',[samples,bounces,strength],bounce+' Noise illustrates a limited ray budget.')
 ray([6],'traceR',[reflectionPower,rough],'Rays reflected from the floor test both spheres, even when their silhouettes overlap.',7)
 ray([7],'rt',[radius,samples],'Each shadow sample tests a different light direction. Watch the grain fade at partially covered edges.')
 ray([8],'glass',[knob('ior','Refractive index',1,2.4,1.55,'Bend the background rays more strongly.','',.05),amount('absorption','Absorption',44,'Tint the longer paths most strongly.')],'Trace the displaced wall joints through the sphere. The model bends rays at entry and exit, ignoring internal reflections.')
 ray([9],'caustic',[amount('focus','Concentration',65,'Concentrate the transmitted light into a narrower patch.'),sun],'Watch the bright arc in the shadow move with the sun. A prescribed focus approximates the caustic.')
 ray([10],'path',[samples,bounces],bounce+' The simulated sampling error falls as you raise the sample count.')
 ray([0,11],'denoise',[samples,filter],'Look at the wall seams. Smoothing removes synthetic sampling noise but can blur fine geometry.')
 ray([12,13],'temporal',[samples,feedback,filter],'A moving light exposes the cost of long history. This illustrative denoiser trades synthetic grain for delayed lighting.',5)
 ray([14],'importance',[samples,amount('guide','Bright-path targeting',68,'Concentrate the simulated budget on high-energy paths.')],'Watch the bright regions. The noise model illustrates variance reduction with better sample targeting.')
 ray([15],'blue',[samples,amount('blue','Low-frequency rejection',89,'Reduce large clumps of sampling error.')],'Compare the spaces between grain clusters. Neighbor differencing shifts noise to finer scales as a blue-noise approximation.')
 
 // Rays originate at (0, 3, 6), with the camera tilted toward the floor.
 const W=400,H=270,N=W*H
 let sheet,ctx2,img
 const raw=new Float32Array(3*N),noise=new Float32Array(N)
 for(let i=0,k=11235;i<N;i++){k=Math.imul(k,1664525)+1013904223|0;noise[i]=k/2147483648}
 const albedo=new Uint8ClampedArray(2600)
 for(let i=0;i<2600;i++)albedo[i]=255*pow(i/(i+148),.625)
 function sphere(x,y,z,dx,dy,dz,r){
   const b=x*dx+y*dy+z*dz,d=b*b-x*x-y*y-z*z+r*r
   return d>0&&b<0?-b-sqrt(d):100
 }
 function studio(ctx,id,p,u,orbit){
   if(!img){
     sheet=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,H):typeof document!=='undefined'?document.createElement('canvas'):null
     if(sheet){sheet.width=W;sheet.height=H;ctx2=sheet.getContext('2d')}
     img=(ctx2||ctx).createImageData(sheet?W:800,sheet?H:540)
   }
   const phase=u*TAU+(id==='day'?PI:id==='box'||id==='capture'?1:0),wave=sin(phase),clock=cos(phase),history=(p.history||0)/100
   const x0=-.63+(id==='bakedAO'?p.offset:['box','plane','traceR'].includes(id)?.65*wave:0)
   const warm=id==='kelvin'?(6500-p.kelvin)/5600:0
   const day=id==='day',solar=day||id==='physical'
   const sunAngle=day?max(.01,p.noon*max(0,-clock)):p.sun??48
   const el=sunAngle*PI/180,az=(day?-wave*85:id==='specAA'?30*wave:id==='capture'||id==='live'?60*wave:id==='caustic'?-104:p.angle??-51)*PI/180
   const Lx=sin(az)*cos(el),Ly=sin(el),Lz=cos(az)*cos(el)
   const intensity=((p.power??65)/65)*(day?smooth(-clock*5):id==='lux'?p.candela/(p.distance*p.distance*40):1)
   const sky=(p.sky??(id==='rim'?9:24))/100*(day?.09+.91*smooth(.6-clock):1)
   const temp=solar?exp(-sunAngle/21):warm
   const gloss=(p.rough??31)/100,indirect=(p.indirect??45)/100*(1-pow(.48,p.depth??2))
   const ao=(p.occlusion??(id==='rtao'?98:48))/100,reach=(p.reach??35)/100
   const sampling=p.samples||1,roughShadow=id==='rt',beam=id==='spot'||id==='ies'
   const grid=['probes','ddgi','volume','surfel'].includes(id)
   const cache=['cache','map','baked','voxel'].includes(id)
   const gain=(p.bleed??42)/100
   const tint=id==='ssgi'||id==='hybrid'?mix((p.fallback||0)/100,1,smooth((p.coverage??50)*.01+wave*.47-.18)):id==='live'?.55+.45*wave:1
   const glossy=['ssr','hybridR','hiz','traceR','plane','stochastic','gloss'].includes(id)
   const chrome=['probeR','capture','box','fresnel','specAO','ibl','ltc','gloss','specAA','specular'].includes(id)
   const glass=id==='glass'||id==='caustic',eta=p.ior??1.43
   const temporal=['cache','ddgi','temporal','reuse'].includes(id)
   const trail=sin(phase-history*1.6)
   // Cosine-weighted hemisphere, rotated per floor point.
   const directions=[]
   if(id==='rtao')for(let q=0;q<sampling;q++){
     const v=(q+.5)/sampling,phi=2.399963*q
     directions.push([sqrt(v)*cos(phi),sqrt(1-v),sqrt(v)*sin(phi)])
   }
   const qx=8/(p.rows??5),qy=4/(p.levels??4),cell=(p.cell??10)/45
   const spot=(x,y)=>exp(-((x-2.6*(id==='surfel'?0:temporal?trail:wave))**2+(y-1.6)**2)*.7)
   function shade(x,z,rise,lx,lz){
     let dist=10,pen=1
     for(let k=0;k<2;k++){
       const r=k?.56:1.13,dx=x-(k?1.32:x0),dz=z-(k?.78:0)
       // Choose the closest height on the vertical capsule segment.
       const h=k||id!=='capsule'?r:max(r,min(r+p.height*.015,-Ly*(dx*lx+dz*lz)/(lx*lx+lz*lz)))
       const t=max(0,h*Ly-dx*lx-dz*lz)
       const d=sqrt(max(0,dx*dx+dz*dz+h*h-t*t))-r-(id==='sdf'?p.error*.002:0)+rise
       if(d<dist){
         dist=d
         pen=id==='pcf'?.012+p.kernel*.005:id==='rt'?.004:id==='soft'||id==='sdf'||id==='capsule'?.01+t*p.size*.0028:id==='mapShadow'||id==='cascade'||id==='virtual'?.007:.02+t*.036
       }
     }
     return smooth(.5+dist/(2*pen))
   }
   const flatNoisy=['denoise','rayGI','portal','importance','path','temporal','blue','sparse','reuse','many'].includes(id)
   const amplitude=(id==='many'?.6+p.lights*.07:1.45)/sqrt(sampling)*(1-(p.guide??0)*.009)*(1-history*.8)
   const tilt=(p.tilt||0)*PI/180,twist=(p.twist||0)*PI/180
   const range=id==='importance'||id==='portal'?1.5:1
   const ratio=id==='ibl'?p.range/28:1
   const angle=(id==='box'?-wave*p.correction*.003:id==='probeR'?-.44:sin(az)*.7)
   const spotAt=id==='lamp'||id==='emission'
   const scroll=(p.coverage??50)*.012+wave*.37-.24
   // Orbit the lens about (0,1,0) and rotate its orthonormal ray basis.
   const yaw=(orbit?.yaw||0)*PI/180,pitch=Math.atan2(2,6)+(orbit?.pitch||0)*PI/180
   const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch)
   const cx=sqrt(40)*sa*cb,cy=1+sqrt(40)*sb,cz=sqrt(40)*ca*cb
   for(let j=0,i=0;j<H;j++)for(let a=0;a<W;a++,i++){
     const sx=(a-199.5)/340,sy=(134.5-j)/340,inv=1/sqrt(1+sx*sx+sy*sy)
     const dx=(sx*ca-sa*(cb+sb*sy))*inv,dy=(cb*sy-sb)*inv,dz=(-sx*sa-ca*(cb+sb*sy))*inv
     const A=sphere(cx-x0,cy-1.13,cz,dx,dy,dz,1.13),B=sphere(cx-1.32,cy-.56,cz-.78,dx,dy,dz,.56)
     const t=min(A,B,dz<0?(-3-cz)/dz:100,dy<0?-cy/dy:100)
     const x=cx+t*dx,y=cy+t*dy,z=cz+t*dz
     const ball=t===A||t===B,small=t===B,floorHit=!ball&&y<.001,wall=!ball&&!floorHit
     let nx=0,ny=+floorHit,nz=+wall
     let red=.62,green=.52,blue=.38,illum=0,ambient=sky,bounce=indirect,extra=0,halo=0,lum=0
     const n=noise[i]
     if(ball){
       const r=small?.56:1.13
       nx=(x-(small?1.32:x0))/r;ny=(y-r)/r;nz=(z-(small?.78:0))/r
       if(small){red=.82;green=.235;blue=.06}
       else{red=.43;green=.67;blue=.66}
       if(id==='specAA'){
         nx+=.35*sin(y*p.grooves*TAU)*(1-p.filter*.01)
         const il=1/sqrt(nx*nx+ny*ny+nz*nz)
         nx*=il;ny*=il;nz*=il
       }
       ambient*=.13+.87*clamp(.56+.72*ny)
       bounce*=.095+.85*clamp(.42+.6*nx-.43*ny)
       if(id==='bent')ambient=sky*(.08+max(0,ny*cos(tilt)+nx*sin(tilt)))
       if(id==='card')bounce=indirect*clamp(nx*sin(tilt)+nz*cos(tilt))
       if(id==='sh'){
         const k=nx*sin(az)+nz*cos(az)
         ambient=max(0,.35+(p.bands>.5?.34*k:0)+(p.bands>1.5?.22*(3*k*k-1):0))
       }
       illum=max(0,nx*Lx+ny*Ly+nz*Lz)
       const v=clamp(-(dx*nx+dy*ny+dz*nz))
       const rx=dx+2*nx*v,ry=dy+2*ny*v,rz=dz+2*nz*v
       const facing=max(0,rx*Lx+ry*Ly+rz*Lz)
       const lobesize=id==='specAA'?.0018+p.filter*.0005:.003+.25*gloss*gloss
       lum=pow(facing,1/lobesize)*.18/(.03+lobesize)*intensity
       if(p.rim)lum+=max(0,nx*-sin(az)+ny*.46)*pow(1-v,1.4)*p.rim*.12
       if(chrome&&!small){
         const width=id==='ltc'?.015+p.width*.005:.225,blur=.016+.3*gloss
         const panel=(px,py)=>smooth(.5+(width-abs(rx-px))/blur)*smooth(.5+(.33-abs(ry-py))/blur)*smooth(rz*4)
         const win=panel(angle,id==='specAO'?-.61:.28)
         const alt=id==='capture'?panel(.05,.28):panel(.48,.28)
         const ref=id==='fresnel'?((eta-1)/(eta+1))**2:.32
         const fres=ref+(1-ref)*(1-v)**5
         const oc=id==='specAO'?1-ao*smooth(-ry*3):1
         const reflect=(1-gloss*.65)*fres*oc
         const shift=id==='probeR'?p.mix*.01:id==='capture'?p.cache*.01:0
         lum*=.26
         lum+=reflect*(.1+.36*smooth(ry*4)+.04*n+3*ratio*(1-shift)*win)
         halo+=reflect*3*shift*alt
         red*=.33;green*=.38;blue*=.48
         if(id==='fresnel'){lum+=reflect*1.6;red*=.15;green*=.15;blue*=.15}
         if(id==='probeR'){extra+=win*(1-shift)*2}
       }
       if(glass&&!small){
         // Follow a refracted ray through both interfaces of the unit normal sphere.
         const k=v/eta-sqrt(1-(1-v*v)/(eta*eta))
         const ix=dx/eta+nx*k,iy=dy/eta+ny*k,iz=dz/eta+nz*k
         const length=-2*(ix*nx+iy*ny+iz*nz)
         const ex=nx+ix*length,ey=ny+iy*length,ez=nz+iz*length
         const h=v-eta*length*.5
         const tx=eta*ix+h*ex,ty=eta*iy+h*ey,tz=eta*iz+h*ez
         const ox=x+1.13*ix*length,oy=y+1.13*iy*length,oz=z+1.13*iz*length
         const hit=min(ty<-.01?-oy/ty:40,tz<-.01?(-3-oz)/tz:40)
         const xx=ox+tx*hit,yy=oy+ty*hit
         const even=(floor(xx*1.5)+floor((yy<.01?oz+tz*hit:yy)*1.5))&1
         illum=0;ambient=(even?.32:.93)*(.8+.2*ty);bounce=.03
         red=.79*exp(-length*(p.absorption??22)*.012);green=.8;blue=.67
         lum+=(1-v)**4*.9
       }
     }else if(floorHit){
       const ax=(x+5)*1.5,az=(z+3)*1.5
       const seams=smooth(min(abs(ax-round(ax)),abs(az-round(az)))*24)
       const tile=glass?((floor(ax)+floor(az))&1)?.4:1:(.71+.29*seams)*(.95+.04*sin(floor(ax)*5+floor(az)*11))
       red=.57*tile;green=.47*tile;blue=.34*tile
       const near=sqrt((x-(id==='bakedAO'?-.63:x0))**2+z*z)
       const far=sqrt((x-1.32)**2+(z-.78)**2)
       const d=min(near,far*1.55)
       const r=.13+reach*.86+(id==='dfao'?p.error*.006:0)
       let occ=exp(-d*d/(r*r*1.95))
       if(id==='horizon')occ*=.76+.24*cos(p.slices*Math.atan2(x-x0,z))
       if(id==='ssao')occ=clamp(occ*(1+n/sqrt(sampling)))
       if(id==='rtao'){
         const range=.12+reach*2.7
         occ=0
         if(near<1.13+range||far<.56+range){
           const ca=cos(n*PI),sa=sin(n*PI)
           for(let q=0;q<sampling;q++){
             const v=directions[q],xx=v[0]*ca+v[2]*sa,zz=v[2]*ca-v[0]*sa
             if(sphere(x-x0,-1.13,z,xx,v[1],zz,1.13)<range||
                sphere(x-1.32,-.56,z-.78,xx,v[1],zz,.56)<range)occ++
           }
           occ/=sampling
         }
       }
       ambient*=(1-ao*occ)*(.31+.69*smooth(z+3));bounce*=.16*(1-occ)
       let vis
       if(roughShadow){
         vis=0
         for(let l=0;l<sampling;l++){
           const phi=l*2.4+n*PI,sz=sqrt((l+.5)/sampling)*p.size*.0026
           const lx=Lx+cos(phi)*sz,lz=Lz+sin(phi)*sz
           const norm=1/sqrt(lx*lx+Ly*Ly+lz*lz)
           vis+=+(sphere(x-x0,-1.13,z,lx*norm,Ly*norm,lz*norm,1.13)>50&&sphere(x-1.32,-.56,z-.78,lx*norm,Ly*norm,lz*norm,.56)>50)
         }
         vis/=sampling
       }else{
         const snap=spacing=>shade(round(x/spacing)*spacing,round(z/spacing)*spacing,0,Lx,Lz)
         if(id==='pcf'){
           const step=cell*.46,h=p.kernel*.00235
           vis=0
           for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
             const qx=round((x+a*h)/step)*step,qz=round((z+b*h)/step)*step
             if(sphere(qx-x0,-1.13,qz,Lx,Ly,Lz,1.13)>50&&
               sphere(qx-1.32,-.56,qz-.78,Lx,Ly,Lz,.56)>50)vis++
           }
           vis/=25
         }else if(id==='mapShadow')vis=snap(cell*.46)
         else if(id==='virtual'||id==='cascade'){
           const blend=id==='cascade'?smooth(.5+((j-130)/128-p.split/100)/(.005+p.blend*.006)): +(abs(floor(x*2))+abs(floor(z*2))<=p.budget*.047)
           vis=mix(snap(cell*.54),snap(.019),blend)
           if(id==='virtual'&&min(x*2-floor(x*2),z*2-floor(z*2))<.045)red*=.53
         }else vis=shade(x,z,(p.bias??0)*.006,Lx,Lz)
         if(id==='bias'&&p.bias<14)vis*=1-(1-p.bias/14)*.76*max(0,sin(x*48+z*84))
         if(id==='screen')vis=mix(1,vis,smooth((scroll-a/W)*7))
         if(id==='contact')vis=mix(.72*(1-ao*occ),vis,smooth(d-1))
       }
       illum=Ly*vis
       if(id==='micro')illum*=1-ao*max(0,sin(x*p.grooves*5+z*14))
       if(id==='caustic'){
         const xx=x-x0+Lx/Ly*1.24,zz=z+Lz/Ly*1.24
         const rr=sqrt(xx*xx+zz*zz*.5)
         extra=exp(-((rr-.28)**2)*(12+p.focus*2.6))*(1.9+p.focus*.058)
       }
       if(glossy){
         const jitter=id==='stochastic'?n*gloss*.43/sqrt(sampling):0
         const fx=dx+jitter,fy=-dy+jitter,fz=dz,scale=1/sqrt(fx*fx+fy*fy+fz*fz)
         const coverage=['ssr','hybridR','hiz'].includes(id)?mix((p.fallback||0)/100,1,smooth((scroll-a/W)*12)):1
         const str=(p.mirror??76)/100*coverage
         let hit=0,orange=0,shadeR=0,shineR=0
         for(let k=0;k<2;k++){
           const r=k?.56:1.13,xx=(id==='hiz'?round(x/cell)*cell:x)-(k?1.32:x0),zz=z-(k?.78:0)
           const proj=max(0,scale*(fy*r-fx*xx-fz*zz))
           const dist=sqrt(max(0,xx*xx+r*r+zz*zz-proj*proj))
           const weight=smooth(.5+(r-dist)/(.022+gloss*(.3+.64*proj)))
           if(weight>0){
             const depth=proj-sqrt(max(0,r*r-dist*dist))
             const nx=(xx+depth*scale*fx)/r,ny=(-r+depth*scale*fy)/r,nz=(zz+depth*scale*fz)/r
             const diffuse=max(0,nx*Lx+ny*Ly+nz*Lz)
             const f=clamp(-scale*(fx*nx+fy*ny+fz*nz))
             const spec=clamp((fx*Lx+fy*Ly+fz*Lz)*scale+2*f*diffuse)
             shadeR=mix(shadeR,sky*(.22+.78*clamp(.65+.7*ny))+.1+diffuse*1.3,weight)
             shineR=mix(shineR,pow(spec,1/(.02+gloss*.35))*(1-gloss),weight)
             hit=max(hit,weight)
             if(k)orange=weight
           }
         }
         const f=hit*str
         red=mix(red,.44+.56*orange,f);green=mix(green,.64-.38*orange,f);blue=mix(blue,.58-.50*orange,f)
         ambient=mix(ambient,shadeR*.75,f);illum*=1-f;lum+=shineR*f
       }
     }else{
       const ax=(x+5)*1.5,ay=y*1.5
       const joint=smooth(min(abs(ax-round(ax)),abs(ay-round(ay)))*19)
       const wallTint=glass?((floor(x*1.5)+floor(ay))&1)?.42:1:(.75+.25*joint)*(.97+.03*sin(floor(ax)*5+floor(ay)*11))
       red=.49*wallTint;green=.19*wallTint;blue=.085*wallTint
       illum=max(0,Lz)*(.47+.53*smooth(y*.7))
       ambient*=.45+.28*smooth(y*2)
       bounce*=.34
       if(grid){
         const tx=x/qx,ty=y/qy,xx=floor(tx)*qx,yy=floor(ty)*qy
         const ax=tx-floor(tx),ay=ty-floor(ty)
         extra=mix(mix(spot(xx,yy),spot(xx+qx,yy),ax),mix(spot(xx,yy+qy),spot(xx+qx,yy+qy),ax),ay)*1.5*(p.indirect??70)/70
         const d=(min(ax,1-ax)*qx)**2+(min(ay,1-ay)*qy)**2
         if(id==='surfel')extra*=exp(-d/(.01+p.spread*.003))
         if(d<.0035)lum+=4
       }else if(cache){
         const s=id==='baked'?.01:cell,xx=round(x/s)*s,yy=round(y/s)*s
         extra=id==='voxel'?exp(-((xx-1.5)**2+(yy-1.5)**2)/(.1+p.spread*.026)):spot(xx,yy)*(p.cache??77)/60
       }
       if(id==='leak')extra=exp(-16*y*y)*intensity*(1-p.seal*.01)*3
       if(spotAt&&abs(x+2.35)<.37&&abs(y-2.1)<.53){lum+=intensity*1.42;extra+=intensity*4}
     }
     if(id==='sh'&&ball)illum*=.15
     if(id==='skyblock')ambient*=1-.91*smooth((x-3+p.block*.06)*2)
     if(id==='cloud')illum*=1-smooth(.5+.39*sin(x*p.banks+z-phase)+.18*cos(z*4+phase)+.12*sin(2*x+phase*2)+(p.cover-50)*.011)
     if(id==='gobo')illum*=.08+.92*smooth(.5+3*sin(((x-y*Lx/Ly)*cos(twist)+(z-y*Lz/Ly)*sin(twist))*p.slats))
     if(beam){
       const dx=x-.45,dy=z+.5
       const range=p.angleWidth*.049+.18+(id==='ies'?.58*cos(p.lobes*Math.atan2(dx,dy)):0)
       illum*=.04+1.8*smooth(.5+(range-sqrt(dx*dx+dy*dy))/(.08+(p.edge??12)*.017))
     }
     if(spotAt){
       illum*=.2
       extra+=intensity*exp(-((x+2.35-(p.offset||0))**2+(y-1.75)**2+(z+3)**2)*.28)*indirect*3.2
     }
     if(id==='live'||grid){
       if(ball)extra+=indirect*spot(x,y)*.45*clamp(.48+.62*nx-.36*ny)
     }
     if(temporal||id==='live'){
       illum*=.38
       halo+=.94*exp(-((x-2.6*wave)**2+(y-1.68)**2)*.8)
       if(id==='reuse'||id==='temporal')extra+=history*exp(-((x-2.6*trail)**2+(y-1.68)**2)*.8)
     }
     if(id==='many'||id==='sparse'||id==='reuse'){
       const f=(p.lights??10)*.22
       halo+=.4*smooth(sin(f*x+phase)+.28*cos(z+y));extra+=.35*smooth(cos(x*2.5-y+phase))
     }
     let grain=n
     if(id==='blue')grain-=p.blue*.0025*(noise[i-1]+noise[i+1]+noise[i+W]+noise[i-W]||0)
     const vignette=1-.6*(sx*sx+sy*sy)
     const g=255*vignette*(flatNoisy?max(.008,1+grain*amplitude*range):1+.026*n)
     const direct=intensity*illum*1.35
     const tinted=gain*tint
     raw[i*3]=g*(red*(direct*(1+.37*temp)+ambient*.64+bounce*(.36+tinted))+lum+extra+.14*halo)
     raw[i*3+1]=g*(green*(direct*(1-.28*temp)+ambient*.92+bounce*(.37-.16*tinted))+lum+.46*extra+.55*halo)
     raw[i*3+2]=g*(blue*(direct*(.94-.64*temp)+ambient*1.25+bounce*(.36-.29*tinted))+lum+.12*extra+halo)
   }

   const data=img.data, denoise=flatNoisy?(p.filter??0)*.01:0
   for(let i=0;i<N;i++){
     const offset=sheet?i*4:(floor(i/W)*1600+(i%W)*2)*4
     for(let k=0;k<3;k++){
       const m=i*3+k
       let value=raw[m]
       if(denoise&&i>=W*2&&i<N-W*2&&i%W>1&&i%W<W-2){
         let sum=0
         for(let j=-2;j<=2;j++){
           const idx=m+j*W*3
           sum+=raw[idx-6]+raw[idx-3]+raw[idx]+raw[idx+3]+raw[idx+6]
         }
         value=mix(value,sum*.04,denoise)
       }
       data[offset+k]=albedo[min(2599,max(0,value|0))]
     }
     data[offset+3]=255
     if(!sheet)for(const d of [4,3200,3204])for(let k=0;k<4;k++)data[offset+d+k]=data[offset+k]
   }
   if(sheet){ctx2.putImageData(img,0,0);ctx.drawImage(sheet,0,0,800,540)}
   else ctx.putImageData(img,0,0)
   if(id==='lux')label(ctx,(p.candela/(p.distance*p.distance)).toFixed(1)+' lux   ·   facing patch')
 }
 const ink='#10292c',cream='#fff0cd',gold='#fab654',mint='#84d9ba',coral='#f68a5c'
 function label(ctx,msg){
   ctx.fillStyle=ink
   ctx.fillRect(22,20,756,51)
   ctx.fillStyle=cream
   ctx.font='600 23px Segoe UI, sans-serif'
   ctx.fillText(msg,42,54)
 }
 function disc(ctx,x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
 }
 function line(ctx,x,y,a,b,color,width=2){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
 }
 function border(ctx,x,y,w,h,color,width=2){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.strokeRect(x,y,w,h)
 }
 function stage(ctx){
   ctx.fillStyle='#15373b';ctx.fillRect(0,0,800,540)
   for(let i=0;i<=800;i+=25)line(ctx,i,0,i,540,'#25454a',1)
   for(let j=0;j<=540;j+=25)line(ctx,0,j,800,j,'#25454a',1)
 }
 // Tiled and clustered light assignment. Candidate lists test tile extents exactly.
 for(const clustered of [true,false]){
   lab(1,[clustered?34:35],{
     fields:[count('columns','Tile columns',16,8,'Smaller tiles usually reject more distant sources.'),
       knob('radius','Light radius',16,165,79,'Extend each projected light volume.',' px'),
       ...(clustered?[count('slices','Depth slices',8,3,'Reject lights whose depth range misses this slice.')]:[])],
     cue:'Follow the selected tile in cream. Orange lights overlap its bounds. '+(clustered?'The tile also tests a depth interval around the target.':'The list includes every overlapping depth.')+' The counts are for this synthetic scene.',
     duration:10,
     draw(ctx,p,t){
       stage(ctx)
       const x=395+sin(t*TAU/10)*248,y=283+sin(t*TAU/5)*141
       const step=800/p.columns,tx=floor(x/step)*step,ty=floor(y/step)*step
       const layers=p.slices||1,z=floor(.55*layers)/layers
       let count=0
       ctx.fillStyle='#fff0cd24';ctx.fillRect(tx,ty,step,step)
       for(let i=0;i<35;i++){
         const a=26+((i*149+25)%745),b=92+((i*73+17)%418),d=(.13+i*.37)%1
         const dd=max(0,z-d,d-z-1/layers)*500
         const hit=max(0,tx-a,a-tx-step)**2+max(0,ty-b,b-ty-step)**2+dd*dd<=p.radius**2
         if(hit)count++
         const c=hit?gold:mint
         disc(ctx,a,b,p.radius,c+'0d')
         ctx.beginPath();ctx.arc(a,b,p.radius,0,TAU);ctx.strokeStyle=c+(hit?'90':'25');ctx.lineWidth=1.5;ctx.stroke()
         disc(ctx,a,b,hit?7:4,c)
       }
       for(let i=0;i<800;i+=step){line(ctx,i,0,i,540,'#80c5b790');line(ctx,0,i,800,i,'#80c5b790')}
       border(ctx,tx,ty,step,step,cream,4);disc(ctx,x,y,8,cream)
       label(ctx,count+' of 35 lights in the list   ·   '+layers+(layers>1?' depth slices':' depth slice'))
     }
   })
 }
 for(const pos of [1,2,3,4]){
   const rayAngle=knob('tilt','Ray angle',-26,26,4,'Aim the ray through the nested bounds.','°')
   const fields=pos===2?[rayAngle,knob('limit','Maximum distance',80,800,580,'Stop the query before a distant blocker.',' px')]:
     pos===4?[rayAngle,knob('offset','Instance offset',-90,95,20,'Move the middle instance with its local bounds.',' px')]:
     [rayAngle,count('levels','Bounds levels',3,2,'Use smaller nested boxes to reject more primitives.')]
   lab(4,[pos],{fields,
     cue:[
       'Watch the ray traverse bounding boxes before testing shapes. The counts illustrate geometric tests and do not measure GPU time.',
       'Shorten the yellow query ray. Its first hit becomes a miss when the endpoint stops before the surface.',
       'A missed box skips its contents. Look for changes in the number of circle tests as the moving ray crosses a gap.',
       'Each large box contains a copy of the same local hierarchy. Move one instance and follow its bounds. Circles stand in for mesh primitives.'
     ][pos-1],duration:8,
     draw(ctx,p,t){
       stage(ctx)
       const ox=36,oy=295+sin(t*TAU/8)*133
       const dx=cos(p.tilt*PI/180),dy=sin(p.tilt*PI/180)
       const length=p.limit??755
       let nearest=length,tests=0,boxTests=0
       function testBounds(x,y,w,h,eligible,color){
         const lo=(x-ox)/dx,hi=(x+w-ox)/dx
         const a=oy+lo*dy,b=oy+min(length,hi)*dy
         const pass=eligible&&lo<=length&&max(a,b)>=y&&min(a,b)<=y+h
         if(eligible)boxTests++
         border(ctx,x,y,w,h,pass?color:'#47656a',pass?3:2)
         return pass
       }
       for(let i=0;i<3;i++){
         const x=157+210*i,y=[102,175+(p.offset??0),112][i]
         const pass=testBounds(x,y,182,242,true,cream)
         for(let j=0;j<2;j++){
           const top=y+11+j*118
           const active=(p.levels??2)>=2?testBounds(x+10,top,162,100,pass,mint):pass
           for(let k=0;k<3;k++){
             const cx=x+38+k*53,cy=top+[32,70,42][k],r=[21,16,19][k]
             const hit=p.levels===3?testBounds(cx-r,cy-r,r*2,r*2,active,coral):active
             if(hit)tests++
             const proj=hit?sphere(ox-cx,oy-cy,0,dx,dy,0,r):100
             // The studio's miss sentinel is 100, less than any valid test distance here.
             const valid=proj!==100&&proj<=length
             if(valid)nearest=min(nearest,proj)
             disc(ctx,cx,cy,r,valid?coral:hit?mint:'#396265')
             disc(ctx,cx-5,cy-5,5,'#ffffff60')
           }
         }
       }
       line(ctx,ox,oy,ox+length*dx,oy+length*dy,'#fff0cd55',2)
       line(ctx,ox,oy,ox+nearest*dx,oy+nearest*dy,gold,4)
       disc(ctx,ox,oy,9,cream)
       disc(ctx,ox+nearest*dx,oy+nearest*dy,7,gold)
       label(ctx,(nearest<length?'Hit':'Miss')+'   ·   '+boxTests+' box tests   ·   '+tests+' of 18 circle tests')
     }
   })
 }
})()
