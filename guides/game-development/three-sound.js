// The audio engine and this scene share the same source and head angles.
;(()=>{
 register3D(15,[1,2,6],({T,scene,camera,position})=>{
   const tau=2*Math.PI
   scene.background=new T.Color(0x102934)
   const light=new T.DirectionalLight(0xffefd7,3)
   light.position.set(-5,9,3);light.castShadow=true
   scene.add(new T.HemisphereLight(0xfffded,0x597c9f,1.9),light)
   function part(root,geo,color,x,y,z){
     const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
     m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);root.add(m);return m
   }
   const head=new T.Group(),source=new T.Group()
   const stage=new T.Group();scene.add(head,source,stage)
   const navy=0x143746,mint=0x75eee1,orange=0xff9445
   part(stage,new T.CylinderGeometry(4.3,4.4,.15,96),0x255266,0,-.12,0)
   for(let i=1;i<=5;i++){
     const band=part(stage,new T.TorusGeometry(.8*i,.009,5,96),0x869ba1,0,0,0)
     band.rotation.x=Math.PI/2
   }
   for(let i=0;i<36;i++){
     const a=tau*i/36
     const tick=part(stage,new T.BoxGeometry(.035,.015,i%3?.1:.22),i%9?0xa9d0d5:orange,4.1*Math.sin(a),.02,4.1*Math.cos(a));tick.rotation.y=a
   }
   part(head,new T.SphereGeometry(.48,32,20),0xe2dfd1,0,1.16,0).scale.y=1.18
   part(head,new T.CylinderGeometry(.41,.84,.83,32),navy,0,.42,0).scale.z=.7
   part(head,new T.SphereGeometry(.11),0xe1baa0,0,1.15,-.46)
   for(const s of [-1,1]){
     part(head,new T.CylinderGeometry(.25,.25,.19,32),navy,s*.47,1.16,0).rotation.z=Math.PI/2
     part(head,new T.CylinderGeometry(.15,.15,.035,32),mint,s*.58,1.16,0).rotation.z=Math.PI/2
   }
   part(head,new T.TorusGeometry(.53,.06,8,36,Math.PI),navy,0,1.16,0)
   part(head,new T.ConeGeometry(.15,.41,12),mint,0,.07,-1).rotation.x=-Math.PI/2
   part(source,new T.BoxGeometry(.66,.88,.42),orange,0,0,0)
   for(const [y,r] of [[-.12,.235],[.23,.094]]){
     part(source,new T.CylinderGeometry(r,r,.06,32),navy,0,y,.23).rotation.x=Math.PI/2
     part(source,new T.SphereGeometry(r*.39),0x5d8293,0,y,.25)
   }
   const stick=part(scene,new T.CylinderGeometry(.022,.022,1,8),orange,0,0,0)
   const front=new T.Vector3(0,1.1,0)
   camera.position.set(1,7.5,10);camera.lookAt(front)
   return {distance:12,cue:'The mint pointer marks the listener’s forward direction. The orange speaker faces the listener. Rotate the view without changing what the listener hears.'+(position===2?' Use headphones to hear the elevation cue.':''),
     update(p){
       const a=p.angle*Math.PI/180,b=(p.height||0)*Math.PI/180
       const r=p.distance ? 1.25+p.distance*.13 : 3.15
       head.rotation.y=-(p.turn||0)*Math.PI/180
       source.position.set(r*Math.sin(a)*Math.cos(b),1.1+r*Math.sin(b),-r*Math.cos(a)*Math.cos(b))
       source.lookAt(front)
       stick.position.copy(source.position).lerp(front,.5)
       stick.scale.y=r;stick.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),source.position.clone().sub(front).normalize())
       stage.visible=b>=0
     }}
 })
})()
