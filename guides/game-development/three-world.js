// Alpine diorama. Positions are in scene units. Pixel-labelled controls
// retain the same nominal 800 x 540 framing as the companion illustrations.
;(()=>{
 const {sin,cos,PI,pow,exp,max,min,abs,sqrt,floor,hypot}=Math,tau=2*PI
 const clamp=x=>max(0,min(1,x)),rand=i=>{const x=sin(345.61*i+8.123)*19235.132;return x-floor(x)}
 const range=n=>Array.from({length:n},(_,i)=>i)
 function alpine(section,{T,scene,camera,renderer,position:id,spec}){
   const atm=section===7,water=section===8,leaf=section===9,world=section===16
   const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x)
   const unit=new T.Object3D(),updates=[],before=[],cleanup=[]
   const add=o=>{scene.add(o);return o}
   const group=()=>add(new T.Group())
   const color=(x,y,k)=>C(x).lerp(C(y),k)
   const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.89,...options})
   const draw=(geometry,material,x=0,y=0,z=0,parent=scene)=>{
     const m=new T.Mesh(geometry,material);parent.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
   }
   const instances=(geom,material,count)=>{
     const m=add(new T.InstancedMesh(geom,material,count));m.frustumCulled=false
     m.castShadow=m.receiveShadow=true;return m
   }
   function place(m,i,x,y,z,w,h=w,d=w,yaw=0,roll=0,col){
     unit.position.set(x,y,z);unit.rotation.set(0,yaw,roll);unit.scale.set(w,h,d);unit.updateMatrix()
     m.setMatrixAt(i,unit.matrix)
     if(col)m.setColorAt(i,col)
   }
   function commit(m,count){m.count=count;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
   // One packed mesh per reusable prop. Transform normals separately for
   // non-uniformly scaled components and preserve the original flat faces.
   function sculpt(build){
     const positions=[],normals=[],colors=[]
     function part(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
       g.scale(w,h,d);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
       const a=g.attributes.position,b=g.attributes.normal
       const rgb=C(c)
       for(let i=0;i<(g.index?.count||a.count);i++){
         const k=g.index?g.index.getX(i):i
         positions.push(a.getX(k),a.getY(k),a.getZ(k));normals.push(b.getX(k),b.getY(k),b.getZ(k))
         colors.push(rgb.r,rgb.g,rgb.b)
       }
       g.dispose()
     }
     const box=(...a)=>part(new T.BoxGeometry(),...a)
     const ball=(...a)=>part(new T.DodecahedronGeometry(1),...a)
     const stem=(...a)=>part(new T.CylinderGeometry(.76,1,1,7),...a)
     const cone=(...a)=>part(new T.ConeGeometry(1,1,8),...a)
     build({box,ball,stem,cone})
     const g=new T.BufferGeometry()
     for(const [key,data] of Object.entries({position:positions,normal:normals,color:colors}))g.setAttribute(key,new T.Float32BufferAttribute(data,3))
     return g
   }
   const painted=(opts={})=>mat(0xffffff,{vertexColors:true,...opts})
   function pineGeo(){
     return sculpt(({cone,stem})=>{
       stem(0x744838,0,.4,0,.041,.8,.041)
       for(let j=0;j<4;j++){
         let r=.247-.044*j
         cone([0x15413c,0x1b5848,0x277055,0x45875b][j],.012*sin(j*4),.364+.16*j,0,r,.439-j*.032,r,0,j*.57)
       }
     })
   }
   const hemi=add(new T.HemisphereLight(0xfff6de,0x92adb0,1.52))
   const sun=add(new T.DirectionalLight(0xffedd5,2.38))
   sun.position.set(-7,12,6);sun.castShadow=true
   sun.shadow.mapSize.set(1024,1024)
   Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-11,top:11,near:.2,far:36})
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
   const fog=scene.fog=new T.FogExp2(0xf6e8d2,.022)
   const skyU={top:{value:C(0x428cc6)},low:{value:C(0xffedd2)},disc:{value:V(.24,.254,-1).normalize()},halo:{value:.16},disk:{value:1},night:{value:0}}
   const sky=draw(new T.SphereGeometry(160,40,20),new T.ShaderMaterial({
     uniforms:skyU,side:T.BackSide,depthWrite:false,
     vertexShader:`varying vec3 dir;
       void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform vec3 top,low,disc;uniform float halo,disk,night;varying vec3 dir;
       void main(){
         vec3 d=normalize(dir);float l=distance(d,disc);
         vec3 base=mix(low,top,smoothstep(-.06,.53,d.y));
         vec3 light=mix(vec3(1.,.79,.45),vec3(.69,.86,1.),night);
         gl_FragColor=vec4(base+light*disk*((1.-smoothstep(.029,.032,l))+halo*exp(-l*8.)),1.);
         #include <colorspace_fragment>
       }`
   }))
   sky.castShadow=sky.receiveShadow=false;sky.renderOrder=-5
   function hills(){
     // Triangular alpine ridges carry a fixed snow line. Their spacing is
     // deliberately wide so depth haze has visibly different path lengths.
     const pts=[],colors=[]
     function tri(a,b,c,shade){
       for(const v of [a,b,c]){pts.push(...v);colors.push(shade.r,shade.g,shade.b)}
     }
     for(let j=0;j<3;j++){
       const z=-15-j*14,step=.85+j*.48
       let prior
       for(let i=-48;i<=48;i++){
         const x=i*step
         const noise=sin(.44*i+j*7.62)*.72+.35*cos(i*1.63+j*3)+.29*rand(i+j*167)
         const top=2.3+j*3.94+noise*(1.46+j*.94)+abs(sin(i*.23))*.93
         const row=range(8).map(k=>{
           const f=k/7,v=i*123+k*5+j*571
           return [x+.32*sin(k+i*.6),-1.6+(top+1.6)*f+rand(v)*.46,z-5*f+2.6*sin(i*.36)+rand(v+3)]
         })
         if(prior)for(let k=1;k<8;k++){
           const tint=(a,b,c)=>{
             const h=(a[1]+b[1]+c[1])/3
             const snow=j>0&&h>j*3.94+2.07+.37*sin(x*3)
             const base=C(snow?0xf9fbfc:[0x537765,0x59748b,0x75849d][j])
             tri(a,b,c,base.multiplyScalar(.84+.19*rand(i*28+k)))
           }
           tint(prior[k-1],row[k-1],row[k]);tint(row[k],prior[k],prior[k-1])
         }
         prior=row
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
     const m=draw(g,painted({side:T.DoubleSide}));m.castShadow=m.receiveShadow=false
   }
   hills()
   const pine=pineGeo(),pineMat=painted()
   const ground=(tint=0x9ca85a,h=0)=>{
     const g=new T.PlaneGeometry(72,52).rotateX(-PI/2)
     return draw(g,mat(tint),0,h,-8)
   }
   let distance=12,cue
   function look(x,y,z,tx,ty,tz){
     camera.position.set(x,y,z);camera.lookAt(tx,ty,tz)
     distance=hypot(tx-x,ty-y,tz-z)
   }
   look(0,2.7,10,0,1.94,-2)
   function cabin(){
     const g=sculpt(({box,stem})=>{
       box(0x694736,0,1.17,0,4.4,2.4,3.54)
       for(let j=0;j<17;j++){
         const w=j<10?4.5:4.5-(j-9)*.58
         box(j%2?0xa9562f:0xb9683f,0,.11+j*.239,1.785,w,.225,.083)
       }
       for(const side of [-1,1]){
         box(0x714037,2.13*side,1.25,1.84,.18,2.56,.16)
         for(let j=0;j<3;j++)box(0x59483b,side*(j===0?.66:1.55),1.25,1.91,.083,j===0?2.45:.95,.12)
         box(0x264757,side*1.39,3.236,0,3.43,.2,4.49,0,0,-side*.61)
         box(0xf1cfa0,side*1.396,3.22,2.255,3.46,.136,.14,0,0,-side*.61)
         box(0xffc763,side*1.47,1.38,1.84,.81,.81,.12)
         for(let k=0;k<3;k++){
           box(0x67453c,side*1.47,1+k*.39,1.94,.96,.066,.08)
           box(0x67453c,side*1.47+k*.4-.4,1.39,1.94,.066,.85,.08)
         }
       }
       box(0x9b5438,1.48,3.52,-.65,.45,1.83,.5)
       box(0x41464a,1.48,4.44,-.65,.59,.19,.64)
       box(0xf1cfa0,0,2.22,1.96,1.48,.15,.13)
       box(0x845d43,0,.075,2.12,1.58,.15,.63)
       box(0x673f34,.41,1.08,1.998,.08,.08,.12)
     })
     const door=mat(0xfbbb53,{emissive:0xff9b22})
     const doorGeo=new T.BoxGeometry(1.14,2,.08)
     const copies=world&&id===5?5:1
     const rows=range(copies).map(i=>{
       const house=group(),s=i?.75:1
       house.position.set(i?(i%2?-1:1)*(i<3?4.52:8.04):0,i?.4*(i<=2?1:2):0,i?(i<3?-5:-8):-3.6)
       house.scale.setScalar(s)
       draw(g,wood,0,0,0,house)
       if(i)draw(new T.BoxGeometry(4.5,.82,3.8),mat(0x65564a),0,-.37,0,house)
       draw(doorGeo,door,0,1.1,1.9,house)
       return house
     })
     updates.push(p=>{
       rows.forEach((m,i)=>m.visible=i<(p.copies??1))
       const b=(p.door??65)/100
       door.emissiveIntensity=b*b*1.8;door.color.copy(color(0x542a22,0xffdb79,b))
     })
   }
   const wood=painted()
   function forest(n=72){
     const trees=instances(pine,pineMat,n)
     const update=(p,t)=>{
       let count=0
       const seed=p.seed||17
       for(let i=0;i<(p.trees??n);i++){
         const k=i*7+seed*71,x=(rand(k)-.5)*29,z=-12+rand(k+1)*16
         if(abs(x)<3.8&&z>-6||abs(x)<1.9||id===5&&world&&z<-3)continue
         if(atm&&z>0&&x>0&&x<4.96)continue
         let size=1.6+rand(k+2)*3
         place(trees,count++,x,-.06,z,size,size,size,rand(k+3)*5,(p.wind??p.sway??0)*.0015*sin(t*tau/(spec.duration||1)+2*x),C(0xffffff).multiplyScalar(.69+rand(k+4)*.69))
       }
       commit(trees,count)
     }
     updates.push(update)
   }
   function meadow(){
     const g=new T.PlaneGeometry(38,25,90,66).rotateX(-PI/2),pos=g.attributes.position
     const grass=mat(0xffffff,{vertexColors:true,flatShading:true})
     const a=new T.BufferAttribute(new Float32Array(pos.count*3),3)
     g.setAttribute('color',a)
     for(let i=0;i<pos.count;i++){
       let x=pos.getX(i),z=pos.getZ(i)-4
       const h=world&&id===5 ? .115*max(0,abs(x)-2) : clamp((abs(x)-3.65)/5)*(.55+.35*sin(x*.93+z*.32))
       pos.setY(i,h)
       const col=color(0x697f42,0xc0c365,.6+.22*sin(x+z*2)+.18*rand(i))
       a.setXYZ(i,col.r,col.g,col.b)
     }
     draw(g,grass,0,0,-4)
     if(world&&id===6)updates.push(p=>{
       for(let i=0;i<pos.count;i++){
         let x=pos.getX(i),z=pos.getZ(i)-4,r=hypot(x+.9,z-2)/(p.brush*.019)
         pos.setY(i,p.raise*.021*max(0,1-r*r)**2)
       }
       pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
     })
   }
   function road(){
     const g=new T.PlaneGeometry(1,1,1,48),pos=g.attributes.position
     const w=draw(g,mat(0xe0bc7f,{side:T.DoubleSide}));w.castShadow=false;w.frustumCulled=false
     const center=(p,r)=>((p.end??0)*(1-r)**2+(p.bend??20)*r*(1-r)*2)/51
     updates.push(p=>{
       for(let i=0;i<=48;i++){
         const r=i/48,x=center(p,r),d=(p.width??58)/67
         for(let j=0;j<2;j++)pos.setXYZ(i*2+j,x+(j?1:-1)*d,.018,-1.62+13*r)
       }
       pos.needsUpdate=true;g.computeVertexNormals()
     })
     if(world&&id===10){
       const steps=instances(new T.CylinderGeometry(.06,.07,.02,8),mat(0x674225),19)
       updates.push(p=>{
         for(let i=0;i<19;i++){const r=.65-i*.034;place(steps,i,center(p,r)+(i%2?.14:-.14),.036,-1.6+13*r,1,1,2.24,.15*sin(i))}
         commit(steps,p.tracks)
       })
     }
   }
   function weather(){
     const night=atm&&(id===14||id===15)
     if(atm&&id!==20)look(0,2.38,10,0,2.96,-2)
     const sky=skyU
     if(night){
       sky.night.value=1;sky.top.value.set(0x051026);sky.low.value.set(0x49578e)
       fog.color.set(0x374464)
       const g=new T.BufferGeometry(),pts=[]
       for(let i=0;i<800;i++)pts.push((rand(i)-.5)*155,5+rand(i+991)*49,-92-rand(i+501)*13)
       g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
       add(new T.Points(g,new T.PointsMaterial({color:0xffeac3,size:2.4,fog:false,sizeAttenuation:false})))
       updates.push(p=>g.setDrawRange(0,p.stars??245))
     }
     if(id===5||id===6)cue='Look at the valley floor and the snow line. The renderer integrates a height-dependent fog density along each ray to the visible surface.'
     if(id===13)cue='The sky is a sphere around the valley. Compare the horizon with the top of the dome as the gradient changes.'
     if(id===0||id===4)cue='Compare the snowy peaks with the cabin roof. A distance fog attenuates the more distant surfaces first.'
     updates.push((p,t)=>{
       let elevation=(p.sun??53)/100,storm=(p.storm??0)/100,moon=(p.moon??65)/100,dusk=(p.dusk??0)/100
       if(!night){
         const blue=(p.blue??100)/100
         const light=color(0xff9a5a,0xfff9df,elevation)
         sun.color.copy(light);sun.intensity=(1-storm*.93)*(1-dusk*.96)*(1.43+elevation*1.53)
         hemi.intensity=1.38*(1-.57*storm-.49*dusk)
         hemi.color.copy(color(0xffebdc,0xc0adff,dusk))
         const low=color(0xff995d,0xfdf5da,min(1,elevation*1.45)).lerp(C(0x627c86),storm).lerp(C(0xf19b82),dusk)
         sky.low.value.copy(low)
         sky.top.value.copy(color(0xffddd2,0x337bbe,blue)).lerp(C(0x243945),storm).lerp(C(0x372b70),dusk).lerp(low,1-(p.sky??100)/100)
         fog.color.copy(low)
         sky.halo.value=(p.halo??17)*.011;sky.disk.value=1-storm
         if(id===1)sun.position.set(6,1+elevation*13,-11)
       }else{
         sun.color.set(0xbed9ff);sun.intensity=moon*2.7
         hemi.color.set(0x8798d8);hemi.intensity=.14+moon*.6
         sky.disk.value=.36+moon*.64
       }
       sky.disc.value.set(.283,.122+.22*elevation,-1).normalize()
       if(p.haze!=null)fog.density=.0008+p.haze*.00049
       if(p.dust!=null){fog.density=.007+p.dust*.00034;fog.color.set(0xffcf9e)}
     })
     if(id>=5&&id<=10||id===12){
       // The surface gives a per-pixel ray endpoint. Integrate in world
       // space up to that visible surface, avoiding shafts over foreground geometry.
       const uniforms={fogPower:{value:0},falloff:{value:0},phase:{value:0},stridePx:{value:1},slits:{value:4},spread:{value:.42}}
       const expr=id===12?`
         float cloudMask=smoothstep(.22,.74,.5+.28*sin(.55*vPos.x+.33*vPos.z+phase)+.23*cos(.85*vPos.z-phase+.72*vPos.x));
         gl_FragColor.rgb*=1.-fogPower*.8*cloudMask;
       `:id===5||id===6?`
         float density=0.;
         vec3 segment=vPos-cameraPosition;
         for(int i=0;i<10;i++){
           float y=cameraPosition.y+segment.y*(float(i)+.5)*.1;
           density+=exp(-max(0.,y)*falloff);
         }
         float trans=exp(-length(segment)*density*fogPower*.044);
         gl_FragColor.rgb=mix(vec3(.89,.88,.84),gl_FragColor.rgb,trans);
       `:`
         vec3 segment=vPos-cameraPosition;
         float pathLength=length(segment),sum=0.;
         float n=min(28.,pathLength)/16.;
         for(int i=0;i<16;i++){
           vec3 at=cameraPosition+normalize(segment)*((float(i)+.5)*n);
           #ifdef GRIDFOG
             float cell=stridePx*.018;
             at=floor(at/cell)*cell;
           #endif
           float proj=(at.x+at.y*.58)/(1.0+max(0.,8.-at.y)*spread*.08);
           float aperture=sin(proj*slits*.58+.71*sin(phase)+sin(at.z*.29+phase)*.36);
           float beam=smoothstep(.98-spread*.95,1.,aperture);
           sum+=beam*exp(-.04*at.z*at.z)*smoothstep(0.,1.4,at.y+.6)*n;
         }
         gl_FragColor.rgb+=vec3(1.,.84,.49)*fogPower*sum*.14;
       `
       const apply=material=>{
         material.onBeforeCompile=shader=>{
           Object.assign(shader.uniforms,uniforms)
           shader.vertexShader='varying vec3 vPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
             vec4 local=vec4(transformed,1.);
             #ifdef USE_INSTANCING
               local=instanceMatrix*local;
             #endif
             vPos=(modelMatrix*local).xyz;
             #include <project_vertex>
           `)
           shader.fragmentShader='varying vec3 vPos; uniform float fogPower,falloff,phase,stridePx,slits,spread;\n'+(id===8?'#define GRIDFOG\n':'')+shader.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n'+expr)
         }
         material.customProgramCacheKey=()=> 'alpine'+id
       }
       scene.traverse(m=>{if(m.material?.isMeshStandardMaterial)apply(m.material)})
       updates.push((p,t)=>{
         uniforms.phase.value=t*tau/(spec.duration||1)
         uniforms.fogPower.value=(p.fog??p.volume??p.shade??80)*.01
         uniforms.falloff.value=.08+(p.fall??50)*.016
         uniforms.stridePx.value=p.grid??10
         uniforms.slits.value=p.slots??5;uniforms.spread.value=(p.breaks??47)/130
       })
       if(id===7||id===8)cue=id===7?'Sixteen samples along each viewing ray accumulate shafts of light in the valley. Watch the region between the pines.':'Light samples snap to a coarse 3D grid in this froxel study. Increase the cell width to reveal steps in the shafts.'
       if(id===12)cue='A moving cloud mask in world space darkens trees and ground together. Follow the shadow past the doorway.'
       if(id===9||id===10)cue='Shafts accumulate along the line of sight to each surface. A moving aperture models gaps in the cloud cover.'
     }
     if(id===11||id===10){
       const g=new T.IcosahedronGeometry(1,1)
       const cloud=instances(g,mat(0xffffff,{transparent:true,opacity:.85,flatShading:true}),100)
       cloud.castShadow=false
       updates.push((p,t)=>{
         const phase=t*tau/spec.duration
         cloud.material.opacity=(p.clouds??94)*.01
         for(let i=0;i<100;i++){
           const r=rand(i+33),x=(i%5-2)*6+rand(i+826)*6+1.9*sin(phase),z=-16+6*rand(i+87),h=7.6+rand(i)*2
           place(cloud,i,x,h,z,2+r*2,.4+r*1.2,1.3,rand(i)*2,.1*sin(phase+i),color(0xffffff,0x667488,clamp((9.6-h)*.005*(p.depth??75))))
         }
         commit(cloud,100)
       })
       cue='A moving bank of faceted cloud volumes shades the sky. Inspect the darker cores under each bright crown. This is a mesh study of cloud form.'
     }
     if([16,17,19].includes(id)){
       const dust=id===19
       const particles=instances(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:dust?0xffe6a4:0xf5fbff}),800)
       particles.castShadow=particles.receiveShadow=false
       updates.push((p,t)=>{
         const k=t/spec.duration,n=p.count??floor((p.storm??p.dust)*7.5)
         for(let i=0;i<n;i++){
           const seed=i*97,x=rand(seed)*18-9,z=rand(seed+1)*17-8
           const snow=rand(seed+2)<p.snow*.01
           const f=snow?1:dust?0:4
           const a=k*tau+seed,r=dust?.00028*p.dust:snow?.029:.011
           const y=8*((rand(seed+3)+4-k*f)%1)
           place(particles,i,x+sin(a)*(dust?.9:snow?.44:.09),y+(dust?.3*cos(a):0),z,r,dust||snow?r:.16,r,0,-.13)
         }
         commit(particles,n)
       })
     }
     if(id===18){
       draw(new T.CylinderGeometry(.036,.054,3.8,9),mat(0x4c3a2b),-2.85,1.9,1.32)
       const g=new T.PlaneGeometry(1.54,.8,20,7)
       draw(g,mat(0xf36235,{side:T.DoubleSide}),-2.85,3.4,1.32)
       const pos=g.attributes.position
       updates.push((p,t)=>{
         const gust=t*tau/5,w=p.wind*.01
         for(let i=0;i<pos.count;i++){
           const u=i%21/20,v=1-floor(i/21)/7
           pos.setXYZ(i,u*1.5*(.25+.75*w),(v-.5)*.8-u*(1-w)*1.12+.1*sin(u*6-3*gust)*u*w,.29*w*u*sin(u*9-4*gust))
         }
         pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
       })
     }
   }
   function stream(){
     look(0,12,12,0,0,0)
     scene.fog.density=.014;ground(0x344c50,-.32)
     const cells=instances(new T.BoxGeometry(.98,.32,.98),mat(0xffffff),560)
     const grove=instances(pine,pineMat,560)
     const ring=draw(new T.RingGeometry(.985,1,80).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffed82,side:T.DoubleSide}))
     const token=draw(new T.SphereGeometry(.24,16,12),mat(0xff673a,{emissive:0xd43f13}))
     let loaded=0,waiting=0
     updates.push((p,t)=>{
       loaded=waiting=0
       const spacing=(p.cell??60)*.022,r=p.radius*.022,k=t*tau/10,x=5.8*sin(k),z=2.3*cos(k)
       token.position.set(x,.39,z);ring.position.set(x,.23,z);ring.scale.setScalar(r)
       let n=0
       const nx=floor(8/spacing),nz=floor(6/spacing)
       for(let i=-nx;i<=nx;i++)for(let j=-nz;j<=nz;j++){
         const a=i*spacing,b=j*spacing
         const requested=hypot(a-x,b-z)<r
         const ready=requested&&range(13).every(j=>hypot(a-5.8*sin(k-(p.latency||0)*j*tau/120000),b-2.3*cos(k-(p.latency||0)*j*tau/120000))<r)
         if(ready){place(grove,loaded++,a,.14,b,.63+rand(n)*.91)}
         else if(requested)waiting++
         place(cells,n++,a,0,b,spacing,1,spacing,0,0,C(ready?0x669952:requested?0xe7873d:0x57777a))
       }
       commit(cells,n);commit(grove,loaded)
     })
     overlay=ctx=>{
       ctx.fillStyle='#132e32e0';ctx.fillRect(18,18,350,48);ctx.fillStyle='#ffedbf';ctx.font='600 22px Segoe UI, sans-serif'
       ctx.fillText(loaded+' ready   ·   '+waiting+' loading',38,49)
     }
   }
   function yard(){
     if(id===5)look(0,4.35,12.7,0,2,-3)
     if(id===4){
       const g=new T.ConeGeometry(.19,.42,4),m=instances(g,mat(0xffffff),16)
       updates.push(p=>{
         for(let i=0;i<2*p.flags;i++){
           const j=floor(i/2),x=(i%2?1:-1)*(.35+j*.59)
           place(m,i,x,2.52+.049*x*x,-1,1,1,.19,0,0,C([0x12837e,0xffb335,0xd54732][j%3]))
         }
         commit(m,2*p.flags)
       })
     }
     if(id===9||id===17){
       const g=sculpt(({box})=>{
         box(0xc18049,0,0,0,.8,.8,.8)
         for(const s of [-1,1]){
           box(0x915027,.35*s,0,0,.09,.86,.86);box(0x94542e,0,.35*s,.43,.84,.09,.05)
           box(0xe4ac61,0,0,.45,.91,.08,.063,0,0,s*.7854)
         }
       })
       const m=instances(g,painted(),10)
       updates.push(p=>{
         for(let i=0;i<(p.props??10);i++){
           const size=.6+.48*rand(i)
           place(m,i,(i%2?-1:1)*(1.47+.4*rand(i)-(p.intrude??0)*.013),size*.42,-.57+floor(i/2)*1.14,size,size,size,rand(i)*.83)
         }
         commit(m,p.props??10)
       })
     }
     if(id===15||id===11){
       const tree=instances(pine,pineMat,2)
       updates.push(p=>{
         if(id===15)place(tree,0,3.5-p.block*.041,0,2,5.5)
         else for(let j=0;j<2;j++)place(tree,j,(j?1:-1)*(6.6-p.frame*.033),0,3,6.6)
         commit(tree,id===15?1:2)
       })
     }
     if(id===16){
       const figure=draw(sculpt(({ball,stem})=>{
         ball(0xd69163,0,1.51,0,.144,.186,.155)
         stem(0xb53824,0,1,0,.197,.62,.155)
         for(const s of [-1,1]){
           stem(0x284654,s*.109,.36,0,.084,.74,.095)
           stem(0xb53824,s*.216,1,0,.063,.52,.085,0,0,s*.18)
         }
       }),painted(),1.1,0,-1.06)
       updates.push(p=>{figure.visible=p.marker>0;figure.scale.setScalar(p.marker/76)})
     }
   }
   function offscreen(){
     const rt=new T.WebGLRenderTarget(800,540,{depthBuffer:true})
     cleanup.push(()=>rt.dispose())
     return rt
   }
   function capture(rt,cam,hide){
     const old=renderer.getRenderTarget()
     hide.visible=false
     try{renderer.setRenderTarget(rt);renderer.render(scene,cam)}
     finally{renderer.setRenderTarget(old);hide.visible=true}
   }
   function heat(){
     const rt=offscreen(),u={image:{value:rt.texture},phase:{value:0},heat:{value:0}}
     const quad=draw(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
       uniforms:u,depthTest:false,depthWrite:false,
       vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
       fragmentShader:`varying vec2 coord;uniform sampler2D image;uniform float heat, phase;
       void main(){
         float warm=(1.-smoothstep(.15,.79,coord.y));
         vec2 uv=coord+vec2(.016*sin(98.*coord.y+4.*phase+3.*sin(coord.x*25.+phase))+.003*sin(305.*coord.y+7.*phase),.003*cos(33.*coord.x-phase))*warm*heat;
         gl_FragColor=texture2D(image,uv);
         #include <colorspace_fragment>
       }`
     }))
     quad.castShadow=quad.receiveShadow=false;quad.frustumCulled=false;quad.renderOrder=99
     before.push((p,t)=>{u.phase.value=t*tau/4;u.heat.value=p.heat*.01;capture(rt,camera,quad)})
     cue='Heat distortion samples the rendered cabin through a moving field of offsets. Compare the lower door frame with the roofline.'
   }
   function lake(){
     const detailed=[1,2,6,7,12].includes(id),bank=id===11
     look(.4,detailed?2.36:4.7,7,.1,detailed?.09:-1.01,0)
     if(id===10)look(0,2.4,8,0,.98,-1.7)
     if(id===5)look(0,2.7,6,0,-.2,0)
     if(id===8||id===12||id===3)look(.1,6.6,6,0,0,0)
     const far=draw(new T.BoxGeometry(72,3.8,11),mat(0x7d9958),0,-1.63,-13.7)
     const grove=instances(pine,pineMat,45)
     for(let i=0;i<45;i++){const h=2+rand(i)*5;place(grove,i,rand(i+602)*25-12,.16,-8.8-rand(i+232)*3,h,h,h,i)}
     commit(grove,45)
     const bottom=draw(new T.PlaneGeometry(58,38,64,54).rotateX(-PI/2),mat(0xe4c181,{vertexColors:true,flatShading:true,side:T.DoubleSide}))
     const attr=bottom.geometry.attributes.position
     const tint=new T.BufferAttribute(new Float32Array(attr.count*3),3)
     bottom.geometry.setAttribute('color',tint)
     for(let i=0;i<attr.count;i++){
       let s=.69+.3*rand(i)
       tint.setXYZ(i,s,s,.94*s)
     }
     function bed(x,z,p){
       if(bank)return -.17-.143*x
       if(id===7)return -.83+z*.213+.06*sin(x*2)
       if(id===4)return -4.4
       if(id===0||id===9)return -.09-clamp((4-z)/12)*p.depth*.047
       return id===5?-2.4:-1.25
     }
     function floorShape(p){
       for(let i=0;i<attr.count;i++)attr.setY(i,bed(attr.getX(i),attr.getZ(i),p)+rand(i)*.068)
       attr.needsUpdate=true;bottom.geometry.computeVertexNormals();bottom.geometry.computeBoundingSphere()
     }
     floorShape({depth:70})
     if(id===0||id===9)updates.push(floorShape)
     if(bank||id===3||id===0||id===9||id===7||id===4){
       const stones=instances(new T.DodecahedronGeometry(1),mat(0xffffff,{flatShading:true}),350)
       // Per-instance wetness supplies both a darker base and a smoother lobe.
       const shine=new T.InstancedBufferAttribute(new Float32Array(350),1)
       stones.geometry.setAttribute('shine',shine)
       if(bank){
         stones.material.onBeforeCompile=shader=>{
           shader.vertexShader='attribute float shine; varying float wet;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wet=shine;')
           shader.fragmentShader='varying float wet;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.96,.15,wet); diffuseColor.rgb*=1.-wet*.61;')
         }
         cue='Dark wet stones have a smoother specular lobe. Expand the wet band along the left bank and inspect the highlights.'
         sun.position.set(-4,7,-10)
       }
       updates.push(p=>{
         for(let i=0;i<350;i++){
           const x=rand(i)*14-7,z=rand(i+420)*13-8,r=(bank?.12:.04)+(bank?.66:.22)*rand(i+750)**3
           place(stones,i,x,bed(x,z,p)+.04,z,r,r*(.5+rand(i+145)*.36),r*.76,i,.4*rand(i),color(0x746056,0xffefca,rand(i+1009)))
           shine.setX(i,clamp((x+1.54+(p.wet??0)*.062)*3))
         }
         shine.needsUpdate=true;commit(stones,350)
       })
     }
     if(id===4||id===5){
       const posts=instances(sculpt(({stem})=>{
         for(let i=-9;i<6;i++)stem(i%2?0xd83220:0xffe6bd,0,.5*i,0,.19,.503,.19)
       }),painted(),6)
       for(let i=0;i<6;i++){
         if(id===4)place(posts,i,-2.36+i*.72,0,2-i*2.7,1)
         else place(posts,i,(i-2.5)*1.13,0,1.08-abs(i-2.5),1,.71,1,0,(i-2)*.07)
       }
       commit(posts,6)
     }
     if(id===4){
       look(1,-2.5,6,-.33,-2.22,-2.4)
       hemi.color.set(0x77d6e0);sun.color.set(0x8cdfeb)
       fog.color.set(0x137789)
       draw(new T.PlaneGeometry(120,120).rotateX(PI/2),mat(0x94daca),0,0,0)
       updates.push((p,t)=>{
         fog.density=.007+p.murk*.00192
         sun.position.x=-6+3*sin(t*tau/12)
       })
       cue='This camera is underwater. The same red and cream stripes lose contrast over a longer path through the water.'
       return
     }
     if(id===3){
       bottom.material.onBeforeCompile=shader=>{
         shader.uniforms.phase=phase;shader.uniforms.beam=beam
         shader.vertexShader='varying vec2 bedXY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bedXY=position.xz;')
         shader.fragmentShader='varying vec2 bedXY;uniform float phase,beam;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
           #include <color_fragment>
           vec2 b=bedXY*4.2;
           float light=sin(b.x+sin(b.y+phase)+.8*sin(1.7*b.x+phase))+cos(b.y+.56*sin(1.9*b.x+phase)+phase);
           diffuseColor.rgb+=beam*vec3(1.,.98,.61)*pow(max(0.,1.-abs(light)),4.)*2.;
         `)
       }
     }
     if(id===8){
       draw(new T.DodecahedronGeometry(1.02),mat(0x817264,{flatShading:true}),0,-.15,0).scale.set(1,1.23,.9)
       const streak=instances(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xb8faf2}),650)
       streak.castShadow=false
       updates.push((p,t)=>{
         for(let i=0;i<650;i++){
           const x=rand(i)*15-7.5,z=((rand(i+954)+t*p.speed/8)%1)*15-7.5
           const shift=Math.sign(x)*p.curl*.014*exp(-z*z*.62)*exp(-x*x*.6)
           place(streak,i,x+shift,.104,z,.012,.014,.025+rand(i+854)*.14,Math.atan(-1.24*z*shift))
         }
         commit(streak,650)
       })
       cue='Streaks follow a programmable flow field around the boulder. Increase deflection to separate the two streams.'
     }
     // Vertex displacement on a regular 3D grid. Spectral mode sums
     // periodic components directly. The choppy mode also moves points
     // horizontally along the propagation direction.
     const g=new T.PlaneGeometry(36,30,detailed?175:82,detailed?148:74).rotateX(-PI/2)
     const verts=g.attributes.position,rest=verts.array.slice()
     const phase={value:0},beam={value:1}
     const transmit=offscreen(),mirror=id===10?offscreen():null
     const u={
       refracted:{value:transmit.texture},reflected:{value:mirror?.texture||transmit.texture},
       clock:phase,ratio:{value:.16},gloss:{value:0},bend:{value:0},crest:{value:10},chop:{value:1},depth:{value:0},
       colorMode:{value:id},rough:{value:1}
     }
     const surface=draw(g,new T.ShaderMaterial({
       uniforms:u,side:T.DoubleSide,
       vertexShader:`varying vec3 vWorld,vNormal; varying vec4 projected;
       void main(){
         vNormal=normal;
         vWorld=position;
         projected=projectionMatrix*modelViewMatrix*vec4(position,1.);
         gl_Position=projected;
       }`,
       fragmentShader:`
       uniform sampler2D refracted,reflected;
       uniform float clock,ratio,gloss,bend,crest,chop,depth,rough,colorMode;
       varying vec3 vWorld,vNormal;
       varying vec4 projected;
       void main(){
         vec3 V=normalize(cameraPosition-vWorld);
         vec2 uv=projected.xy/projected.w*.5+.5;
         float s=sin(9.*vWorld.z+3.*clock+sin(7.*vWorld.x+clock));
         float j=sin(12.*vWorld.x-2.*clock+sin(3.*vWorld.z+clock));
         vec3 N=normalize(vNormal+vec3(j,0.,s)*.047*rough);
         vec2 dist=(N.xz*.08+vec2(.006,.088))*bend;
         vec3 below=texture2D(refracted,clamp(uv+dist,vec2(.001),vec2(.999))).rgb;
         float path=.09+depth*clamp((4.-vWorld.z)/12.,0.,1.);
         float incidence=max(.1,dot(N,V));
         float opacity=1.-exp(-ratio*path/incidence);
         vec3 shaded=mix(below,vec3(.008,.165,.213),opacity);
         float fresnel=.022+.978*pow(1.-clamp(incidence,0.,1.),5.);
         vec2 coord=vec2(uv.x,1.-uv.y)+N.xz*.12;
         vec3 sky=vec3(.48,.72,.82);
         if(gloss>0.)sky=mix(shaded,texture2D(reflected,clamp(coord,.001,.999)).rgb,gloss);
         vec3 water=mix(shaded,sky,gloss>0.?.87:fresnel);
         vec3 R=reflect(-V,N);
         water+=vec3(.13,.25,.25)*max(0.,R.y)+vec3(1.,.93,.67)*pow(max(0.,dot(R,normalize(vec3(-.2,.37,-1.)))),75.);
         float foam=smoothstep(crest-.024,crest+.028,vWorld.y+.018*s);
         water=mix(water,vec3(.92,.97,.94),foam*(.8+.2*j));
         gl_FragColor=vec4(water,1.);
         #include <colorspace_fragment>
       }`
     }))
     surface.castShadow=surface.receiveShadow=false
     updates.push((p,t)=>{
       const a=t*tau/(spec.duration||1)
       phase.value=a;beam.value=(p.light??0)*.01
       u.bend.value=id===5?p.bend*.01:.055
       u.ratio.value=(id===0||id===9)?p.absorb*.015:[1,2,6,7,10,12].includes(id)?1.21:.45
       u.depth.value=(p.depth??38)*.047
       u.gloss.value=(p.reflect??0)*.01
       u.rough.value=(p.rough??100)*.01
       u.crest.value=id===6?p.crest*.016:id===7?.155:9
       const high=(p.height??4)*.014
       for(let i=0;i<verts.count;i++){
         const x=rest[i*3],z=rest[i*3+2]
         let X=x,Z=z,y=0
         if(id===12){
           const r=hypot(x,z),reach=p.reach*.018
           const theta=10*r-4*a
           y=.155*p.rings*.01*cos(theta)*min(1,r*2)*max(0,1-r/reach)**1.4
         }else if(id===1){
           for(let k=1;k<=p.bands;k++){
             const angle=k*2.4,w=(1+.74*k)
             y+=high*sin(w*(x*sin(angle)+z*cos(angle))+a*(1+floor(sqrt(k))))/k**1.25
           }
         }else if([2,6,7].includes(id)){
           const theta=2.21*z-3*a+.42*sin(x*1.72+a)
           y=high*(sin(theta)+.25*sin(2.74*x+z*2-4*a))
           if(id===2)Z+=.37*p.chop*.01*high*2.5*cos(theta)
           if(id===7)y*=exp(-.099*(z-3+p.shore*.064*sin(a))**2)
         }else if(spec.duration)y=(.038*sin(z*4+2*a)+.019*sin(2*x+z*3+a))*u.rough.value
         verts.setXYZ(i,X,y,Z)
       }
       verts.needsUpdate=true;g.computeVertexNormals()
     })
     const virtual=camera.clone()
     before.push(()=>{
       capture(transmit,camera,surface)
       if(mirror){
         virtual.copy(camera)
         virtual.position.y*=-1
         const dir=camera.getWorldDirection(V());dir.y*=-1
         virtual.lookAt(virtual.position.clone().add(dir));virtual.updateMatrixWorld()
         far.visible=true;bottom.visible=false
         try{capture(mirror,virtual,surface)}finally{bottom.visible=true}
       }
     })
     if(id===5)cue='The water surface samples the rendered scene at displaced screen coordinates. Watch the submerged stripes respond to each wave. This approximates refraction.'
     if(id===10)cue='A second camera mirrors the pine grove across the water. Increase distortion to break up its reflected silhouette.'
     if(id===12)cue='Circular waves displace the mesh. Inspect the paired highlights on either side of each crest.'
     if(id===2)cue='The Gerstner component pulls mesh vertices toward each crest. Increase horizontal motion and inspect how the wave peaks sharpen.'
   }
   function branch(){
     look(0,2.1,5,0,2.15,0)
     forest(34);ground()
     sun.position.set(1,6,-5)
     const tree=group()
     const bark=mat(0x613720)
     draw(new T.CylinderGeometry(.062,.13,4.7,9),bark,0,1.42,0,tree)
     const twig=new T.CylinderGeometry(.023,.055,1,7)
     const gold=mat(0xffbc41,{emissive:0xa85214})
     const green=mat(0xffffff,{vertexColors:true,side:T.DoubleSide})
     // Folded, tapered blades with darker vascular tissue. The facing
     // term passes backlight through the thin tissue on the shaded side.
     const blade=new T.PlaneGeometry(1,1,10,24),pos=blade.attributes.position
     const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
     blade.setAttribute('color',colors)
     for(let i=0;i<pos.count;i++){
       const v=1-(floor(i/11)/24),x=(i%11-5)/5
       const taper=sin(PI*v)**.78
       const vein=x===0||abs(v*7-abs(x)*.64-Math.round(v*7-abs(x)*.64))<.075
       const rgb=vein?C(0x2d4415):color(0x43791a,0xacc649,v*.8+rand(i)*.2)
       pos.setXYZ(i,taper*x*.284,v,.081*cos(v*3)-.119*abs(x)*taper)
       colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
     }
     pos.needsUpdate=true;blade.computeVertexNormals()
     const trans={value:0}
     green.onBeforeCompile=shader=>{
       shader.uniforms.transmissionGain=trans
       shader.fragmentShader='uniform float transmissionGain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight+=diffuseColor.rgb*vec3(2.9,1.44,.38)*transmissionGain*max(.12,dot(normal,normalize(vec3(-.25,-.36,1.))));
         #include <opaque_fragment>`)
     }
     const pinGeo=new T.SphereGeometry(.089,12,8)
     const branches=range(5).map(i=>{
       const s=i%2?1:-1
       const pivot=new T.Group();tree.add(pivot)
       pivot.position.set(0,.82+i*.549,0)
       const length=i===4?.72:1.13
       draw(twig,bark,0,length*.5,0,pivot).scale.y=length
       if(id===3)draw(pinGeo,gold,0,0,.083,pivot)
       const blades=range(4).map(j=>{
         const m=draw(blade,green,0,(j+1)*length/4,0,pivot)
         m.scale.setScalar(j===3?.79:.69)
         if(id===3)draw(pinGeo,gold,0,(j+1)*length/4,.053,pivot).scale.setScalar(.42)
         return m
       })
       return {s,pivot,blades}
     })
     updates.push((p,t)=>{
       const a=t*tau/5
       branches.forEach(({s,pivot,blades},i)=>{
         pivot.rotation.z=-s*(1.12-.07*i+(p.swing||0)*.0053*sin(2*a+.52*i))
         pivot.rotation.y=sin(i*4)*.36
         blades.forEach((m,j)=>{
           m.rotation.z=(j===3?0:(j%2?1:-1)*.86)+.003*(p.flap??0)*sin(5*a+i+j)
           m.rotation.y=.35*sin(i+j)+.013*(p.flap??0)*cos(5*a+j)
         })
       })
       trans.value=(p.pass??22)*(p.back??66)*.0001
       sun.intensity=1+(p.back??85)*.028
     })
     if(id===3)cue='Each gold pivot is a local joint. Turning a branch moves every attached leaf. Leaf flutter then rotates the individual blades around their own stems.'
     else cue='Light passes through the thin areas of this folded leaf mesh. The vein colors absorb more of the backlight. This is a local transmission model.'
   }
   function impostor(){
     ground()
     look(0,2.3,6,0,1.9,0)
     const g=pineGeo(),material=painted()
     // Bake the same mesh into a camera-facing texture in memory.
     const stage=new T.Scene(),captureCamera=new T.OrthographicCamera(-.53,.53,1.06,0,.01,8)
     stage.add(new T.HemisphereLight(0xfff6de,0x92adb0,1.52))
     const key=new T.DirectionalLight(0xffedd5,2.38)
     key.position.set(-7,12,6);stage.add(key)
     const model=draw(g,material,0,0,0,stage)
     captureCamera.position.set(0,0,3)
     const atlas=new T.WebGLRenderTarget(256,256)
     let baked=false
     before.push(()=>{
       if(baked)return
       const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),col=renderer.getClearColor(C(0))
       try{
         renderer.setRenderTarget(atlas);renderer.setClearColor(0,0)
         renderer.render(stage,captureCamera);baked=true
       }finally{renderer.setRenderTarget(old);renderer.setClearColor(col,alpha)}
     })
     cleanup.push(()=>{atlas.dispose();model.geometry.dispose();model.material.dispose()})
     const quad=new T.SpriteMaterial({map:atlas.texture,transparent:false,alphaTest:.5})
     const sprite=add(new T.Sprite(quad));sprite.scale.setScalar(4.24)
     const actual=draw(pine,pineMat,0,0,0);actual.scale.setScalar(4)
     if(id===6){
       sprite.position.set(1.42,2.12,0);actual.position.x=-1.42
       updates.push((p,t)=>{
         actual.rotation.y=p.orbit*PI/180*sin(t*tau/6)
         actual.rotation.x=p.orbit*.0022*cos(t*tau/6)
       })
       cue='The tree mesh on the left rotates in depth. The right-hand tree is a camera-facing image baked once from the same model. Watch the difference in the branch shading.'
     }else{
       sprite.position.set(0,2.12,0)
       const fade={value:0}
       function stipple(m,mask){
         m.onBeforeCompile=shader=>{
           shader.uniforms.fade=fade
           shader.fragmentShader='uniform float fade;\n'+shader.fragmentShader.replace('void main() {',`void main() {
             vec2 cell=floor(gl_FragCoord.xy/3.);
             float h=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.54);
             if(h ${mask} fade) discard;`)
         }
         m.customProgramCacheKey=()=> 'alpha'+mask
       }
       stipple(pineMat,'<');stipple(quad,'>=')
       updates.push(p=>{fade.value=p.dither*.01;actual.rotation.y=.45})
       cue='A stable screen-space threshold switches each patch from live mesh to baked sprite. Check the speckles along the outside edge.'
     }
   }
   function grasses(){
     look(0,2.05,5,0,.58,.2)
     if(id===1)look(0,1.72,6,0,1.58,-.2)
     if(id===9)look(0,.78,1.67,0,.81,.1)
     const land=ground(0x8c8549)
     if(id!==9)forest(48)
     const n=1500
     const g=new T.PlaneGeometry(1,1,1,6),pos=g.attributes.position
     const a=new T.BufferAttribute(new Float32Array(pos.count*3),3)
     g.setAttribute('color',a)
     for(let i=0;i<pos.count;i++){
       const f=1-floor(i/2)/6,k=color(0x1d461a,0xe8ed6d,f**.8)
       pos.setXYZ(i,(i%2-.5)*.11*(1-f**3),f,.21*f*f)
       a.setXYZ(i,k.r,k.g,k.b)
     }
     g.computeVertexNormals()
     const wind={value:0},phase={value:0},clock={value:0},steps={value:4},opacity={value:1}
     const plant=painted({side:T.DoubleSide,transparent:id===9,alphaToCoverage:id===9})
     plant.onBeforeCompile=shader=>{
       Object.assign(shader.uniforms,{wind,phase,clock,steps,coverage:opacity})
       shader.vertexShader='uniform float wind,phase,clock;\n'+shader.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         vec2 root=instanceMatrix[3].xz;
         float displacement=sin(clock+phase*root.x+root.y*1.3)+.36*cos(3.*clock+3.*root.x);
         vec4 bent=instanceMatrix*vec4(transformed,1.);
         bent.x+=wind*position.y*position.y*displacement;
         bent.y-=.20*wind*position.y*abs(displacement);
         mvPosition=modelViewMatrix*bent;
         gl_Position=projectionMatrix*mvPosition;`)
       if(id===9)shader.fragmentShader='uniform float steps,coverage;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float alpha=coverage*(.45+.55*vColor.g);
         diffuseColor.a=floor(alpha*steps+.5)/steps;
         #include <opaque_fragment>`)
     }
     const blades=instances(g,plant,n)
     blades.castShadow=false
     const walker=id===5?draw(sculpt(({box,ball})=>{
       box(0xe2742e,0,.48,0,.31,.52,.36);ball(0x5d3925,.09,.19,0,.37,.22,.223)
       box(0x39291b,.09,.091,0,.65,.085,.38)
     }),painted()):null
     if(id===9)cue='This study quantizes blade opacity to the chosen number of coverage levels. The hardware sample count stays fixed. Compare the overlapping tips during the pan.'
     if(id===4)cue='The blades all use one shared mesh and an instanced draw. Increase the count and check how much of the soil remains visible.'
     if(id===2)cue='The vertex shader offsets each tip using its height and the blade’s position. The root stays anchored even when the phase changes.'
     if(id===1){
       const left=draw(pine,pineMat,-1.7,0,-1),right=draw(pine,pineMat,1.5,0,-2.5)
       left.scale.setScalar(3.55);right.scale.setScalar(3.13)
       updates.push((p,t)=>{left.rotation.z=p.sway*.00185*sin(t*tau/6);right.rotation.z=p.sway*.00154*sin(t*tau/6+.9)})
     }
     function seed(p,t){
       const nBlades=p.blades??(id===9?68:n),travel=t/6*12-6,phase=t*tau/6
       if(walker)walker.position.set(travel,.26*abs(sin(phase*6)),0)
       for(let i=0;i<nBlades;i++){
         const x=(rand(i)-.5)*(id===9?2.36:11),z=id===9?rand(i+1881)*.33-.13:rand(i+1881)*8-5.3
         let w=id===9?.82:.48+rand(i+394)*.66,h=(id===9?1.12:.45)*(rand(i+701)*.6+.6),rotation=0
         if(walker){
           const depth=travel-x
           const crush=clamp(1-hypot(depth<0?depth:depth*120/(120+p.trail*1.16),z)*95/p.radius)
           h*=1-crush*.95;rotation=-1.25*crush
         }
         place(blades,i,x,0,z,w,h,w,id===9?.42*rand(i):tau*rand(i+912),rotation)
       }
       commit(blades,nBlades)
     }
     if(id===4||id===5)updates.push(seed)
     else seed({},0)
     updates.push((p,t)=>{
       wind.value=(p.bend??p.sway??0)*.003
       phase.value=(p.phase??77)*.043;clock.value=t*tau/6
       if(id===9){
         steps.value=p.samples;opacity.value=p.opacity*.01
         camera.position.x=.43*sin(t*tau/5)
         camera.lookAt(0,.83,0)
       }
     })
   }
   function scatter(){
     const coast=id===12||id>=14
     look(.4,4.2,6,0,0,-.8)
     const field=ground(coast?0xd4ad76:0x93964b)
     const sandEdge={value:0}
     if(id===16){
       field.material.onBeforeCompile=shader=>{
         shader.uniforms.sandEdge=sandEdge
         shader.vertexShader='varying vec2 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=position.xz;')
         shader.fragmentShader='uniform float sandEdge; varying vec2 site;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float soil=site.x+.1*sin(6.*site.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.29,.047),smoothstep(sandEdge-.25,sandEdge+.25,soil));')
       }
       cue='Track the sand boundary away from the water. Moving the material transition also changes where the grass can grow.'
     }
     forest(43)
     if(coast){
       draw(new T.BoxGeometry(28,.18,60),mat(0x338e9e,{roughness:.2}),-15.15,0,0)
       draw(new T.BoxGeometry(.24,.18,60),mat(0x8ddac7),-1.22,.004,0)
     }else road()
     const foliage=sculpt(({stem,ball})=>{
       if(id===11){
         stem(0x49842d,0,.2,0,.019,.4,.019);ball(0xffdf74,0,.44,0,.099,.085,.099)
       }
       for(let i=-1;i<=1;i++)stem(i===0?0x618e38:0xaac24a,.052*i,.13,0,.029,.31,.029,0,0,-i*.48)
     })
     const plants=instances(foliage,painted(),1500)
     const stones=instances(new T.DodecahedronGeometry(1),mat(0xffffff,{flatShading:true}),300)
     const blend={value:0}
     if(id===15){
       stones.material.onBeforeCompile=shader=>{
         shader.uniforms.blend=blend
         shader.vertexShader='varying float rockHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rockHeight=(instanceMatrix*vec4(position,1.)).y;')
         shader.fragmentShader='uniform float blend; varying float rockHeight;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.417,.18),blend*(1.-smoothstep(.0,.48,rockHeight)));')
       }
     }
     const moss=draw(new T.BoxGeometry(30,.04,45),mat(0x779443),20,0,-3)
     updates.push(p=>{
       let n=0,r=0
       blend.value=(p.blend??0)*.01
       const edge=-1.1+((p.edge??490)-390)*.036
       moss.position.x=15+edge;moss.visible=id!==16;sandEdge.value=edge
       for(let i=0;i<(p.cover??1300);i++){
         const k=(p.seed??13)*887+i*4
         const x=(rand(k)-.5)*16,z=rand(k+1)*13-8,size=.42+.85*rand(k+2)
         if(coast){
           if(id===12?(x<-.99||x>-.99+p.reeds*.029):x<edge)continue
         }else if(abs(x-.17)<.89+.017*(p.margin??0))continue
         place(plants,n++,x,0,z,size,(id===12?2:1)*size,size,rand(k+3)*5)
       }
       for(let i=0;i<(p.rocks??(id===15?63:0));i++){
         const x=-1.67+rand(i+881)*4.7,z=rand(i+634)*11-7.5
         if(x>-.98+(p.band??115)*.026)continue
         const size=(id===15?.73:.45)*(.23+rand(i)*.88)
         place(stones,r++,x,.044,z,size,size*.89,size,rand(i)*4,.19,C(0x5c676a).multiplyScalar(.64+.92*rand(i+674)))
       }
       commit(plants,n);commit(stones,r)
     })
   }
   let overlay
   if(world&&(id===1||id===2))stream()
   else if(atm||world){
     meadow();cabin();forest(world&&id===3?124:72)
     if(!world||id!==6)road()
     if(atm||world&&id===14)weather()
     if(atm&&id===20)heat()
     if(world)yard()
   }else if(water)lake()
   else if(leaf){
     if([0,3,7,8].includes(id))branch()
     else if(id===6||id===10)impostor()
     else if(id>=11)scatter()
     else grasses()
   }
   return {distance,cue:cue||spec.cue,overlay,
     update(p,t){for(const f of updates)f(p,t)},
     prepare(p,t){for(const f of before)f(p,t)},
     dispose(){for(const f of cleanup)f()}
   }
 }
 for(const [section,count] of [[7,21],[8,13],[9,17],[16,18]])register3D(section,range(count),context=>alpine(section,context))
})()
