// The same measured test rig for each law of motion.
;(()=>{
 register3D(18,physicsPairs.map((_,i)=>i),({T,scene,camera,position})=>{
   const vector=(...v)=>new T.Vector3(...v)
   const steel=0x284456,brass=0xffc46a,red=0xe95821,teal=0x16877d
   const up=vector(0,1,0),aim=vector(0,1.96,0)
   const boxShape=new T.BoxGeometry(1,1,1),sphereShape=new T.SphereGeometry(1,28,18),cylShape=new T.CylinderGeometry(1,1,1,48)
   function part(geometry,color,x,y,z,w,h,d,parent=scene){
     const surface=new T.MeshStandardMaterial({color,roughness:.48,metalness:.1})
     const mesh=new T.Mesh(geometry,surface)
     mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
     mesh.castShadow=mesh.receiveShadow=true
     parent.add(mesh)
     return mesh
   }
   function box(...args){return part(boxShape,...args)}
   function ball(x,y,z,r,color){return part(sphereShape,color,x,y,z,r,r,r)}
   function disk(x,y,z,r,h,color){
     const m=part(cylShape,color,x,y,z,r,h,r)
     m.rotation.x=Math.PI/2;return m
   }
   const a=vector(),b=vector()
   function rod(mesh,x0,y0,z0,x1,y1,z1){
     a.set(x0,y0,z0);b.set(x1,y1,z1)
     mesh.position.lerpVectors(a,b,.5)
     b.sub(a);mesh.scale.y=b.length();mesh.visible=mesh.scale.y>1e-5
     if(mesh.visible)mesh.quaternion.setFromUnitVectors(up,b.normalize())
   }
   scene.background=new T.Color(0xc9dedb)
   const sun=new T.DirectionalLight(0xffefd7,2.55)
   sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
   Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-6,top:7,near:.1,far:26})
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012
   const rim=new T.DirectionalLight(0x9fe5ff,1.15);rim.position.set(1,3,-4)
   scene.add(new T.HemisphereLight(0xe4f6ff,0xd4a17b,1.6),sun,rim)
   camera.position.set(.9,4.6,10.05);camera.lookAt(aim)
   const distance=camera.position.distanceTo(aim)
   box(steel,0,-.24,0,10.9,.45,3.8)
   box(0xe3dbc1,0,-.035,0,10.85,.07,3.74)
   box(0x638384,0,.001,0,10.6,.01,1.12)
   // A matte screen behind the stage and a graduated rail on the front.
   box(0x325768,0,2.7,-2.16,12,6.4,.15)
   for(let j=0;j<=5;j++)box(0x466878,0,j,-2.075,12,.019,.012).castShadow=false
   for(let i=-5;i<=5;i++)box(0x466878,i,2.7,-2.075,.019,6,.012).castShadow=false
   for(let i=-10;i<=10;i++){
     const tint=i===0?red:i%2?0x627775:steel
     box(tint,i*.5,.007,1.36,i===0?.08:.036,.012,i%2?.15:.34).castShadow=false
   }
   for(const x of [-5,5]){
     box(steel,x,.16,0,.22,.32,1.6)
     box(brass,x,.34,0,.22,.06,1.6)
   }
   const ballMotion=[1,3,9].includes(position),diskMotion=position===8
   const body=diskMotion?ball(0,0,.22,.18,red):ballMotion?ball(0,0,0,.32,red):box(red,0,0,0,.64,.64,.64)
   if(!ballMotion&&!diskMotion){
     box(0xf88942,0,.49,0,.99,.03,.99,body)
     for(const x of [-.32,.32])box(0xffdc83,x,0,.51,.095,.85,.025,body)
     box(0x75382b,0,0,.51,.24,.14,.025,body)
   }
   const markers=Array.from({length:position===2?216:position===1?43:position===0?45:2},()=>ball(0,0,0,.046,brass))
   for(const mark of markers){mark.castShadow=false;mark.material.emissive.set(0x6b410c)}
   const hasWall=[0,2,10,11].includes(position)
   let gate,borders
   if(hasWall){
     gate=box(teal,0,1.19,0,1,2.38,1.6)
     gate.material.transparent=true;gate.material.depthWrite=false;gate.castShadow=false
     borders=[-1,1].map(()=>box(teal,0,1.2,-.81,.06,2.42,.09))
     box(steel,0,.008,0,.045,.016,2)
   }
   let arm,spring
   if(position===7){
     spring=Array.from({length:64},()=>part(cylShape,brass,0,0,0,.026,1,.026))
     box(steel,-4.75,.39,0,.15,.78,1.25)
     box(0xe6a43b,0,.018,0,.085,.028,2.1)
   }
   if(diskMotion||position===9){
     const y=diskMotion?2.15:3.12
     arm=part(cylShape,brass,0,0,0,.075,1,.075)
     box(steel,0,y/2,-.52,.23,y,.23)
     if(diskMotion){
       disk(0,y,-.13,1.84,.22,0x184653)
       for(let j=0;j<24;j++){
         const a=j*Math.PI/12
         box(j%6?teal:brass,1.75*Math.cos(a),y+1.75*Math.sin(a),.002,.11,.034,.022).rotation.z=a
       }
     }
     disk(0,y,.04,.14,.52,teal)
   }
   let state
   return {
     distance,
     update(p,t){
       const s=state=physicsLab.read(position,p,t)
       body.position.set(s.x,s.y,diskMotion?.26:0)
       if(arm)rod(arm,0,s.origin,.14,s.x,s.y,.14)
       if(gate){
         const sensor=position===10&&p.sensor,pass=position===11&&(!p.acceptCrate||!p.acceptGate)
         gate.scale.x=s.wall
         gate.material.opacity=sensor||pass?.24:.74
         gate.material.color.setHex(s.active?0x9bd942:pass?0x6683a7:teal)
         borders.forEach((b,j)=>b.position.x=(j-.5)*s.wall)
       }
       if(spring){
         const length=s.x-.32+4.68
         for(let j=0;j<64;j++){
           const a=j*Math.PI/4,b=a+Math.PI/4
           rod(spring[j],-4.68+length*j/64,.32+.2*Math.cos(a),.2*Math.sin(a),-4.68+length*(j+1)/64,.32+.2*Math.cos(b),.2*Math.sin(b))
         }
       }
       markers.forEach((m,j)=>{
         const at=s.markers[j];m.visible=!!at
         if(at)m.position.set(at[0],at[1],position===0||position===2||position===12?.75:-.04)
       })
     },
     overlay(c,p,t){physicsLab.hud(c,state,t)}
   }
 })
})()
