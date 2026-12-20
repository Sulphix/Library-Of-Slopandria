// Actual fixed-function depth, stencil, culling and scissor tests. Quantizing
// gl_FragDepth on the precision page makes depth ties easy to reproduce.
;(()=>{
 const rows=engineLab.sectionData.find(s=>s.section===20).rows
 const vertexShader=`
 varying vec2 sampleUV,uvTimesW;
 attribute vec3 bary;
 varying vec3 weights;
 void main(){
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   sampleUV=uv;
   uvTimesW=uv*gl_Position.w;
   weights=bary;
 }`
 const fragmentShader=`
 uniform float codes,cells,stroke;
 uniform bool corrected;
 varying vec2 sampleUV,uvTimesW;
 varying vec3 weights;
 void main(){
   vec3 teal=vec3(.055,.514,.518),cream=vec3(1.,.889,.68);
   vec3 color=teal;
   #ifdef QUANTIZED
     gl_FragDepth=floor(gl_FragCoord.z*codes+.5)/codes;
     color=vec3(.94,.38,.16);
     #ifdef REAR
       color=teal;
     #endif
   #endif
   #ifdef PAINT
     if(fract((sampleUV.x+.3*sampleUV.y)*cells)>.45)discard;
     color=vec3(1.,.768,.259);
   #endif
   #ifdef WINDING
     color=weights.z<-.5?vec3(1.,.69,.2):teal;
   #endif
   #ifdef WIRES
     vec3 dist=weights/max(fwidth(weights),vec3(.000001));
     float edge=min(min(dist.x,dist.y),dist.z);
     color=mix(cream,teal,smoothstep(stroke-.45,stroke+.45,edge));
   #endif
   #ifdef GRID
     vec2 grid=(corrected?sampleUV:uvTimesW*gl_FragCoord.w)*cells;
     vec2 edge=min(fract(grid),1.-fract(grid));
     color=mix(teal,vec3(.11,.27,.325),mod(floor(grid.x)+floor(grid.y),2.));
     color=mix(cream,color,smoothstep(.025,.038,min(edge.x,edge.y)));
   #endif
   gl_FragColor=vec4(color,1.);
 }`
 register3D(20,rows.map(r=>r.position),ctx=>{
   const {T,scene,camera,renderer,spec}=ctx,key=spec.key
   const testClips=key==='near'||key==='far'
   const {box,orb,drum,disc,mesh,group,ink,steel,sea,coral,gold,cream,mint,distance}=
     engineStage(ctx,{eye:[0,2.8,10],target:[0,2.8,0],wall:!testClips})
   const draw={},flat=color=>new T.MeshBasicMaterial({color})
   const signal=()=>{
     const g=group(0,2.8,-.25)
     g.renderOrder=10
     const m=[]
     // Each pass owns its material flags. The wall and gold frame reuse the
     // same paint colors but must never inherit stencil or depth changes.
     const surface=color=>new T.MeshStandardMaterial({color,roughness:.55,metalness:.1})
     for(const [j,[radius,color]] of [[2,coral],[1.68,ink],[1.36,gold],[1.10,coral],[.63,ink],[.27,cream]].entries()){
       const item=disc(surface(color),0,0,.043*j,radius,.045,g)
       item.renderOrder=j;m.push(item)
     }
     for(let i=0;i<16;i++){
       const angle=2*Math.PI*i/16
       const pin=box(surface(cream),Math.cos(angle)*1.83,Math.sin(angle)*1.83,.04,.16,.054,.03,g)
       pin.rotation.z=angle;pin.renderOrder=6;m.push(pin)
     }
     return {g,m}
   }
   function stencilTarget(){
     // Only these two cases allocate stencil storage. The existing page and
     // other lessons need no stencil attachment on their default framebuffer.
     const buffer=new T.WebGLRenderTarget(800,540,{stencilBuffer:true,depthBuffer:true,samples:4})
     buffer.texture.colorSpace=T.SRGBColorSpace
     const full=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
     const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:buffer.texture,depthTest:false}))
     full.add(quad)
     draw.render=()=>{
       renderer.setRenderTarget(buffer)
       try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
       renderer.render(full,eye)
     }
     draw.dispose=()=>{quad.geometry.dispose();quad.material.dispose();buffer.dispose()}
   }
   if(['','write','proxy','hidden'].includes(key)){
     const {m}=signal()
     const shield=box(sea,0,2.78,.86,1,4.35,.17)
     const ends=[-1,1].map(()=>box(gold,0,.07,1.22,.13,.14,.56))
     const reveal=disc(flat(0xffcd52),0,2.8,-.23,1.99,.04)
     reveal.renderOrder=7;reveal.castShadow=false
     reveal.material.depthFunc=T.GreaterDepth;reveal.material.depthWrite=false
     draw.update=p=>{
       shield.position.x=p.x;shield.scale.x=p.w
       shield.material.depthWrite=key!=='write'||!!p.enabled
       shield.material.colorWrite=!p.proxy;shield.castShadow=!p.proxy
       for(const item of m)item.material.depthTest=key!==''||!!p.enabled
       ends.forEach((v,i)=>v.position.x=p.x+(i-.5)*p.w)
       reveal.visible=!!p.hidden
     }
   }else if(testClips){
     const beacons=[coral,gold,mint].map((tint,i)=>{
       const g=group((i-1)*2.7,2.8,0)
       const ball=orb(tint,0,0,0,1,g)
       ball.material.side=T.DoubleSide
       const stand=drum(steel,0,-1.37,0,.115,2.7,g)
       const shoe=drum(ink,0,-2.72,0,.67,.15,g)
       return {g,ball}
     })
     draw.update=p=>{
       camera.near=p.near??.05;camera.far=p.far??250;camera.updateProjectionMatrix()
       beacons.forEach(({g,ball},i)=>{g.position.z=(1-i)*p.step;ball.scale.setScalar(p.size)})
     }
   }else if(key==='section'){
     const shell=orb(sea,0,2.8,0,2),core=orb(gold,0,2.8,0,1)
     shell.material.side=T.DoubleSide
     shell.castShadow=false
     const plane=new T.Plane(new T.Vector3(1,0,0),0)
     shell.material.clippingPlanes=[plane]
     renderer.localClippingEnabled=true
     draw.dispose=()=>{renderer.localClippingEnabled=false}
     draw.update=p=>{
       const a=p.angle*engineLab.rad
       plane.normal.set(Math.cos(a),Math.sin(a),0)
       plane.constant=-p.cut-2.8*plane.normal.y
       core.scale.setScalar(p.core)
     }
   }else if(key==='faces'){
     const g=group(0,2.8,0),r=1.6
     const shell=mesh(new T.CylinderGeometry(r,r,1,64,1,true),sea,0,0,0,1,1,1,g)
     const hoops=[-1,1].map(()=>{
       const ring=mesh(new T.TorusGeometry(r,.052,12,72),gold,0,0,0,1,1,1,g)
       ring.rotation.x=Math.PI/2;return ring
     })
     draw.update=p=>{
       g.rotation.x=p.lean*engineLab.rad
       shell.scale.y=p.length
       shell.material.side=p.both?T.DoubleSide:T.FrontSide
       for(let i=0;i<2;i++)hoops[i].position.y=(i-.5)*p.length
     }
   }else if(key==='stencil'){
     stencilTarget()
     const {m}=signal()
     const aperture=disc(flat(0xffffff),0,2.8,.66,1,.001)
     aperture.renderOrder=2;aperture.castShadow=false
     Object.assign(aperture.material,{colorWrite:false,depthWrite:false,stencilWrite:true,
       stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp})
     for(const part of m)Object.assign(part.material,{stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc})
     const rim=mesh(new T.TorusGeometry(1,.023,12,72),gold,0,2.8,.67)
     rim.renderOrder=3;rim.castShadow=false
     draw.update=p=>{
       for(const part of m)part.material.stencilWrite=!!p.mask
       for(const part of [rim,aperture]){
         part.scale.set(p.radius,p.radius,1);part.position.x=p.offset
       }
     }
   }else if(key==='outline'){
     stencilTarget()
     const {g,m}=signal()
     for(const part of m)Object.assign(part.material,{stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp})
     const big=disc(flat(mint),0,2.8,-.25,2.25,.04)
     big.castShadow=false;big.renderOrder=12
     Object.assign(big.material,{depthTest:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc})
     // Match the group order so the expanded copy follows the stencil writer.
     g.add(big);big.position.set(0,0,0)
     draw.update=p=>{
       g.position.x=p.axis;big.scale.x=big.scale.z=2+p.line
       big.material.stencilWrite=!!p.mask
     }
   }else if(key==='scissor'){
     const {m}=signal()
     for(const part of m){part.layers.set(1);part.castShadow=false}
     const lights=scene.children.filter(o=>o.isLight)
     for(const light of lights)light.layers.enable(1)
     draw.update=()=>{}
     draw.render=p=>{
       const background=scene.background
       camera.layers.set(0);renderer.render(scene,camera)
       renderer.autoClear=false;scene.background=null;camera.layers.set(1)
       renderer.setScissor(p.center-p.crop/2,270-p.height/2,p.crop,p.height);renderer.setScissorTest(true)
       try{renderer.render(scene,camera)}finally{
         renderer.setScissorTest(false);scene.background=background;renderer.autoClear=true;camera.layers.set(0)
       }
     }
   }else{
     const board=group(0,2.8,0)
     const params={codes:{value:0},stroke:{value:0},cells:{value:0},corrected:{value:true}}
     function paint(flags){
       const defines=Object.fromEntries(flags.split(' ').filter(Boolean).map(k=>[k,1]))
       return new T.ShaderMaterial({defines,uniforms:params,vertexShader,fragmentShader})
     }
     const plane=(mat,z=0)=>mesh(new T.PlaneGeometry(7.3,4.48),mat,0,0,z,1,1,1,board)
     const modes={precision:'QUANTIZED',offset:'',perspective:'GRID',barycentric:'WIRES',winding:'WINDING'}
     const front=plane(paint(modes[key]));front.castShadow=false
     const second=key==='precision'?plane(paint('QUANTIZED REAR')):key==='offset'?plane(paint('PAINT')):null
     if(second){second.renderOrder=1;second.castShadow=false}
     if(key==='offset'){
       const mat=second.material
       mat.depthFunc=T.LessDepth;mat.polygonOffsetUnits=-8
     }
     let old
     draw.update=p=>{
       board.rotation.y=p.yaw*engineLab.rad
       params.cells.value=p.tiles||p.stripes||0;params.stroke.value=p.line||0
       params.corrected.value=!!p.correct
       if(key==='precision'){
         params.codes.value=2**p.bits-1
         second.position.z=-p.gap/100
       }
       if(key==='offset')second.material.polygonOffset=!!p.enabled
       if(key==='winding'||key==='barycentric'){
         const label=p.tiles+'-'+p.repair
         if(old===label)return
         const geo=new T.PlaneGeometry(7.3,4.48,p.tiles,p.tiles)
         if(key==='winding'&&!p.repair){
           const v=geo.index.array
           for(let i=3;i<v.length;i+=6)[v[i],v[i+1]]=[v[i+1],v[i]]
         }
         const next=geo.toNonIndexed();geo.dispose()
         const attribute=new Float32Array(next.attributes.position.count*3)
         for(let j=0;j<attribute.length/3;j++){
           attribute[3*j+j%3]=1
           if(key==='winding'&&(j%6>=3))attribute[3*j+2]=-1
         }
         next.setAttribute('bary',new T.BufferAttribute(attribute,3))
         front.geometry.dispose();front.geometry=next;old=label
       }
     }
   }
   return {distance,...draw,overlay(c,p){rasterBench.caption(c,key,p)}}
 })
})()
