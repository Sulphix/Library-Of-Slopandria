// Common physical set for the engine studies. All geometry belongs to the
// selected lesson, so the existing viewport can release it on a page switch.
function engineStage({T,scene,camera},options={}){
 const ink=0x203947,steel=0x416473,sea=0x088a84,mint=0x8ddbcc,coral=0xe55733,
   gold=0xffb748,cream=0xffebc3,porcelain=0xe8dfce,black=0x101f28
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3()
 const shapes={},paints=new Map()
 function paint(color){
   if(typeof color==='object')return color
   if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.55,metalness:.1}))
   return paints.get(color)
 }
 function add(parent,part,x,y,z){parent.add(part);part.position.set(x,y,z);return part}
 function group(x=0,y=0,z=0,parent=scene){return add(parent,new T.Group(),x,y,z)}
 function mesh(geo,color,x,y,z,w=1,h=1,d=1,parent=scene){
   const m=add(parent,new T.Mesh(geo,paint(color)),x,y,z)
   m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true
   return m
 }
 function box(...args){return mesh(shapes.box??=new T.BoxGeometry(1,1,1),...args)}
 function orb(color,x,y,z,r,parent){return mesh(shapes.sphere??=new T.SphereGeometry(1,32,20),color,x,y,z,r,r,r,parent)}
 function drum(color,x,y,z,r,h,parent){return mesh(shapes.disc??=new T.CylinderGeometry(1,1,1,48),color,x,y,z,r,h,r,parent)}
 function disc(...args){const o=drum(...args);o.rotation.x=Math.PI/2;return o}
 function rod(color,r,parent){return mesh(shapes.rod??=new T.CylinderGeometry(1,1,1,14),color,0,0,0,r,1,r,parent)}
 function connect(o,start,end){
   a.set(...start);b.set(...end)
   o.position.lerpVectors(a,b,.5)
   b.sub(a);o.scale.y=b.length();o.visible=o.scale.y>1e-6
   if(o.visible)o.quaternion.setFromUnitVectors(up,b.normalize())
   return o
 }
 function arrow(color,r=.047,parent){
   const shaft=rod(color,r,parent),head=mesh(shapes.cone??=new T.ConeGeometry(1,1,1,18),color,0,0,0,1,1,1,parent)
   return (start,end)=>{
     connect(shaft,start,end)
     head.visible=shaft.visible
     if(!head.visible)return
     const h=Math.min(.38*shaft.scale.y,r*6),w=Math.min(.54*h,r*2.7)
     head.scale.set(w,h,w);head.quaternion.copy(shaft.quaternion)
     shaft.scale.y-=h
     shaft.position.addScaledVector(b,-h/2)
     head.position.set(...end).addScaledVector(b,-h/2)
   }
 }
 scene.background=new T.Color(options.sky??0xbcdcd7)
 const sun=new T.DirectionalLight(0xffefd8,2.4)
 sun.position.set(-5.3,9,5.2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.1,far:26})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012
 const edge=new T.DirectionalLight(0xafeeff,1.3);edge.position.set(1,4,-3)
 scene.add(new T.HemisphereLight(0xecfcff,0xd5a57a,1.75),sun,edge)
 const target=options.target??[0,2.08,0]
 camera.position.set(...(options.eye??[2.2,4.35,10.6]));camera.lookAt(...target)
 const distance=camera.position.distanceTo(new T.Vector3(...target))
 if(options.floor!==false){
   box(steel,0,-.25,0,12.6,.41,7.75)
   box(options.floor??porcelain,0,-.035,0,12.55,.07,7.7)
   for(let i=-6;i<=6;i++){
     box(i?0x9caea6:coral,i,.004,0,.019,.008,7.6).castShadow=false
   }
   for(let i=-3;i<=3;i++)box(0x9caea6,0,.005,i,12.5,.008,.019).castShadow=false
 }
 if(options.wall!==false){
   box(ink,0,2.94,-4.13,22,10,.2)
   for(let i=-15;i<=15;i++)box(0x2d4d5c,i*.6,2.94,-4,.56,10,.08).castShadow=false
   box(0x77989a,0,.38,-3.93,19,.045,.02)
 }
 return {ink,steel,sea,mint,coral,gold,cream,porcelain,black,paint,group,mesh,box,orb,drum,disc,rod,connect,arrow,sun,distance}
}
