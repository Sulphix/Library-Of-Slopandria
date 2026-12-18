// Both takes share one GPU context. Copy each finished frame to the existing
// comparison canvas immediately so split view, HUDs and scrubbing stay aligned.
const models3D=new Map()
function register3D(section,positions,build){
 for(const pos of positions){
   const key=section+'-'+pos
   if(models3D.has(key))throw Error('Duplicate 3D study '+key)
   models3D.set(key,build)
 }
}
function has3D(page){
 return !!labFor(page)?.rayScene||models3D.has(page.section+'-'+page.position)
}
function createViewport(invalidate){
 let renderer,environment,model,entry,scene,camera,fail,stored,shaderError
 const T=typeof THREE!=='undefined'?THREE:null
 function init(){
   if(renderer)return !renderer.getContext().isContextLost()
   if(!T||fail)return false
   const canvas=document.createElement('canvas')
   const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
   if(!gl){fail=true;return false}
   renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
   renderer.setSize(800,540,false)
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=T.PCFSoftShadowMap
   renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
     shaderError=new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join(' '))
   }
   canvas.addEventListener('webglcontextrestored',()=>{
     release();environment?.dispose();environment=null
     invalidate()
   })
   canvas.addEventListener('webglcontextlost',invalidate)
   return true
 }
 function env(){
   if(environment)return environment.texture
   const room=new T.Scene()
   room.background=new T.Color(0x394756)
   function box(x,y,z,w,h,d,r,g,b){
     const surface=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(r,g,b)}))
     surface.position.set(x,y,z);room.add(surface)
   }
   box(-6,3,2,.1,6,4,5,4.7,4.3)
   box(6,1,-1,.1,5,1.3,1.7,2.1,3)
   box(2,5,-4,4,1,.1,5,4.4,3.8)
   box(0,7,0,8,.1,5,1.6,1.8,2)
   box(0,-4,0,18,.1,18,.14,.12,.1)
   const pmrem=new T.PMREMGenerator(renderer)
   environment=pmrem.fromScene(room,.03)
   pmrem.dispose()
   for(const o of room.children){o.geometry.dispose();o.material.dispose()}
   return environment.texture
 }
 function release(){
   if(!scene)return
   const items=new Set()
   const texture=t=>{if(t?.isTexture&&t!==environment?.texture)items.add(t)}
   model?.dispose?.()
   scene.traverse(o=>{
     if(o.geometry)items.add(o.geometry)
     if(o.shadow)items.add(o.shadow)
     if(o.isInstancedMesh)items.add(o)
     if(o.skeleton)items.add(o.skeleton)
     if(o.material)for(const m of [].concat(o.material)){
       items.add(m)
       Object.values(m).forEach(texture)
       if(m.uniforms)Object.values(m.uniforms).forEach(u=>texture(u.value))
     }
   })
   texture(scene.environment);texture(scene.background)
   for(const item of items)item.dispose?.()
   scene=model=camera=stored=null
   if(renderer){
     renderer.setRenderTarget(null);renderer.renderLists.dispose()
     renderer.setScissorTest(false)
     renderer.setViewport(0,0,800,540)
     renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1
     renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
     renderer.autoClear=true;renderer.setClearColor(0,1)
   }
 }
 function select(page,spec){
   release()
   entry={page,spec,build:models3D.get(page.section+'-'+page.position)}
   shaderError=null
 }
 function draw(ctx,p,t,orbit){
   if(entry.build&&!entry.failed){
     try{
       if(init()){
         if(!model){
           scene=new T.Scene()
           camera=new T.PerspectiveCamera(40,800/540,.05,250)
           const {position,section}=entry.page
           model=entry.build({scene,camera,renderer,T,position,section,spec:entry.spec,env})
           stored=new T.PerspectiveCamera()
         }
         model.update(p,t)
         stored.copy(camera,false)
         const dist=model.distance??camera.position.length()
         if(orbit.yaw||orbit.pitch){
           // Rotate the rig around a point on the original camera's optical axis.
           const target=new T.Vector3(0,0,-dist).applyQuaternion(camera.quaternion).add(camera.position)
           // World-up yaw keeps the horizon level on downward-looking cameras.
           camera.rotateOnWorldAxis(camera.up,orbit.yaw*Math.PI/180)
           camera.rotateX(-orbit.pitch*Math.PI/180)
           camera.position.set(0,0,dist).applyQuaternion(camera.quaternion).add(target)
         }
         camera.updateMatrixWorld()
         model.prepare?.(p,t)
         if(model.render)model.render(p,t)
         else renderer.render(scene,camera)
         if(shaderError)throw shaderError
         ctx.drawImage(renderer.domElement,0,0,800,540)
         model.overlay?.(ctx,p,t)
         camera.copy(stored,false)
         return {kind:'WebGL 3D',cue:model.cue||entry.spec.cue}
       }
     }catch(e){
       console.error('3D study '+entry.page.id,e)
       entry.failed=true
       release()
     }
   }
   entry.spec.draw(ctx,p,t,orbit)
   return {kind:entry.spec.rayScene?'Ray-cast 3D':entry.build?'2D fallback':'',cue:entry.spec.cue}
 }
 return {select,draw,release}
}
