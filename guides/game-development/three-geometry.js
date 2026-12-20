// Static hardware frames the measured rig. Reuse mesh slots across frames
// and alternating Before/After states rather than building new GPU objects.
;(()=>{
 for(const [section,read] of geometryBench.rigs){
   const rows=engineLab.sectionData.find(s=>s.section===section).rows
   register3D(section,rows.map(r=>r.position),ctx=>{
     const {T,scene,spec,camera}=ctx
     const eye=section===22||section===23?[2.27,5.94,8.38]:
       section===24?(['dot','cross'].includes(spec.key)?[1.4,8.35,5.28]:
       ['segment','lerp'].includes(spec.key)?[.8,5,8.49]:[1.26,5.13,6.65]):section===25&&spec.key==='pick'?[-6.92,5.36,8.38]:[2.68,5.25,10.65]
     const {box,group,steel,ink,cream,gold,paint,distance}=
       engineStage(ctx,{eye,target:[0,2.44,0],floor:0x73989b})
     const rack=group(0,2.6,0)
     for(let i=-5;i<=5;i++){
       box(i?steel:gold,i,2.6,-3.87,.022,5.24,.018).castShadow=false
       box(ink,i,.021,3.55,.032,.035,.23).castShadow=false
     }
     for(let j=0;j<=5;j++)box(steel,0,j+.6,-3.87,12,.022,.018).castShadow=false
     for(const x of [-5.62,5.62]){
       box(ink,x,1.04,-3.48,.41,2.08,.5)
       box(gold,x,2.13,-3.48,.41,.13,.5)
       for(let j=0;j<4;j++)box(cream,x,.35+j*.42,-3.22,.19,.08,.019)
     }
     const shapes=new Map(),layers=new Map(),pool=[]
     function getShape(type){
       if(!shapes.has(type))shapes.set(type,type==='box'?new T.BoxGeometry(1,1,1):
         type==='ball'?new T.SphereGeometry(1,28,16):
         type==='cone'?new T.ConeGeometry(1,1,1,24):new T.CylinderGeometry(1,1,1,32))
       return shapes.get(type)
     }
     function surface(c,alpha){
       const id=c+'-'+alpha
       if(!layers.has(id)){
         const m=alpha===1?paint(c):new T.MeshStandardMaterial({color:c,transparent:true,opacity:alpha,depthWrite:false,roughness:.45})
         layers.set(id,m)
       }
       return layers.get(id)
     }
     let state
     return {
       distance,
       update(p,t){
         state=read(spec.key,p,t)
         let i=0
         for(const part of state.parts){
           const {type,color,matrix,alpha}=part
           if(!pool[i]){
             const obj=new T.Mesh(getShape(type),surface(color,alpha))
             obj.matrixAutoUpdate=false;rack.add(obj);pool.push(obj)
           }
           const mesh=pool[i++]
           mesh.visible=true;mesh.geometry=getShape(type);mesh.material=surface(color,alpha)
           mesh.castShadow=mesh.receiveShadow=alpha===1
           mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true
         }
         for(;i<pool.length;i++)pool[i].visible=false
       },
       overlay(c){engineLab.hud(c,...state.info)},
       dispose(){
         // The current meshes go through viewport.release(). Dispose any
         // shapes or transparent materials that have since left the pool.
         const active=new Set(pool.flatMap(o=>[o.geometry,o.material]))
         for(const item of [...shapes.values(),...layers.values()])if(!active.has(item))item.dispose()
       }
     }
   })
 }
})()
