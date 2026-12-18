// Bounds in world space and candidate lights in screen-space tiles.
;(()=>{
 const {sin,cos,PI,max,min,floor}=Math
 const ink=0x112637
 function label(c,text){
   c.fillStyle='#0a1f2eef';c.fillRect(15,14,770,48)
   c.fillStyle='#fff0c8';c.font='600 22px Segoe UI, sans-serif';c.fillText(text,31,46)
 }
 function studio(T,scene,camera){
   scene.background=new T.Color(ink)
   const light=new T.DirectionalLight(0xffdfaa,2.1)
   light.position.set(-4,7,2)
   scene.add(light,new T.HemisphereLight(0xe9fdff,0x4c6b8c,1.42))
   camera.position.set(0,1.12,10.2);camera.lookAt(0,0,0)
   const grid=new T.GridHelper(25,40,0x315361,0x203e4a)
   grid.position.y=-3.1;scene.add(grid)
 }
 register3D(4,[1,2,3,4],({T,scene,camera,position})=>{
   studio(T,scene,camera)
   const V=(x,y,z)=>new T.Vector3(x,y,z),ray=new T.Ray(),hit=V(),nodes=[]
   const geo=new T.SphereGeometry(1,24,16)
   function ball(x,y,z,r,color,lit=true){
     const m=lit?new T.MeshStandardMaterial({color,roughness:.48}):new T.MeshBasicMaterial({color})
     const b=new T.Mesh(geo,m);b.scale.setScalar(r);b.position.set(x,y,z);scene.add(b)
     return b
   }
   function box(){
     const bounds=new T.Box3()
     const helper=new T.Box3Helper(bounds,0xffebb5)
     helper.material.transparent=true;scene.add(helper)
     return {bounds,helper}
   }
   for(let i=0;i<3;i++){
     const parent={...box(),rows:[]};nodes.push(parent)
     for(let j=0;j<2;j++){
       const row={...box(),objects:[]};parent.rows.push(row)
       for(let k=0;k<3;k++){
         const r=[.32,.25,.29][k],mesh=ball((i-1)*3.05+(k-1)*.84,0,[.25,-.2,.09][k],r,0x68dccc)
         row.objects.push({...box(),mesh,sphere:new T.Sphere(mesh.position,r)})
       }
     }
   }
   const start=ball(0,0,0,.108,0xfff0cc,false),end=ball(0,0,0,.084,0xff702e,false)
   const path=new T.Mesh(new T.CylinderGeometry(.032,.032,1,8),new T.MeshBasicMaterial({color:0xffbd36}))
   scene.add(path)
   let text
   return {distance:10.26,cue:[
     'The ray tests boxes and spheres in 3D. The counts show geometric work. Hardware traversal speed depends on the device.',
     'The yellow query stops at the closest hit or the distance limit. The slider uses the original diagram scale.',
     'A missed box skips its contents. Increase the nesting depth and compare box tests with sphere tests.',
     'Each outer box holds a translated copy of the same local arrangement. Moving the middle instance updates its bounds.'
   ][position-1],
   update(p,t){
     ray.origin.set(-5.12,-.1-sin(t*PI/4)*1.76,0)
     ray.direction.set(cos(p.tilt*PI/180),-sin(p.tilt*PI/180),0)
     const length=(p.limit??755)*.01355
     let nearest=length,boxTests=0,tests=0,first
     function eligible(node,active,show){
       node.helper.visible=show
       if(!show)return active
       if(active)boxTests++
       const ok=!!(active&&ray.intersectBox(node.bounds,hit)&&hit.distanceTo(ray.origin)<=length)
       node.helper.material.color.setHex(ok?0xffe6a8:0x538da2)
       node.helper.material.opacity=ok?.98:.31
       return ok
     }
     for(const [i,group] of nodes.entries()){
       group.bounds.makeEmpty()
       for(const [j,row] of group.rows.entries()){
         row.bounds.makeEmpty()
         for(const [k,obj] of row.objects.entries()){
           obj.mesh.position.y=(j?-.89:.89)+[.36,-.23,.14][k]+(i===1?-.61-(p.offset||0)/72:.29)
           obj.sphere.getBoundingBox(obj.bounds);row.bounds.union(obj.bounds)
         }
         row.bounds.expandByScalar(.082);group.bounds.union(row.bounds)
       }
       group.bounds.expandByScalar(.14)
       const pass=eligible(group,true,true)
       for(const row of group.rows){
         const next=eligible(row,pass,(p.levels??2)>=2)
         for(const obj of row.objects){
           const test=eligible(obj,next,p.levels===3)
           obj.mesh.material.color.setHex(test?0x55e6c6:0x407185)
           if(!test)continue
           tests++
           if(ray.intersectSphere(obj.sphere,hit)&&hit.distanceTo(ray.origin)<nearest){
             nearest=hit.distanceTo(ray.origin);first=obj
           }
         }
       }
     }
     first?.mesh.material.color.setHex(0xf76630)
     start.position.copy(ray.origin);ray.at(nearest,end.position)
     ray.at(nearest/2,path.position);path.scale.y=nearest
     path.quaternion.setFromUnitVectors(V(0,1,0),ray.direction)
     text=(first?'Hit':'Miss')+'   ·   '+boxTests+' box tests   ·   '+tests+' of 18 sphere tests'
   },overlay(c){label(c,text)}}
 })
 register3D(1,[34,35],({T,scene,camera,position})=>{
   scene.background=new T.Color(0x102734)
   camera.position.set(0,1.3,11);camera.lookAt(0,0,0)
   scene.add(new T.HemisphereLight(0xc8e5ee,0x455572,.58))
   const mat=new T.MeshStandardMaterial({color:0x79949b,roughness:.54})
   const blocks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,81)
   for(let i=0;i<81;i++){
     const h=1+1.3*cos(i*17)+.76
     blocks.setMatrixAt(i,new T.Matrix4().makeScale(1.11,h,1.14).setPosition((i%9-4)*1.28,-2.83+h/2,-6+floor(i/9)*1.35))
   }
   scene.add(blocks)
   const lights=[],sphere=new T.SphereGeometry(.062,10,8)
   for(let i=0;i<35;i++){
     const col=[0xff7832,0x6ab8ff,0x4ef2ae][i%3]
     const o=new T.PointLight(col,6,2)
     o.position.set(sin(i*2.39)*4.54,.12+sin(i*21.84)*2.1,-3+7*((i*.37)%1))
     const lamp=new T.Mesh(sphere,new T.MeshBasicMaterial({color:col}));o.add(lamp)
     scene.add(o);lights.push({o,point:new T.Vector3(),valid:false})
   }
   let x,y
   return {distance:11,cue:'Orange rings mark light volumes in the selected tile’s candidate list. '+(position===34?'Depth slices can reject more lights. ':'Tiling considers all depths. ')+'The scene renders all 35 lights. The overlay tests projected bounds at the camera’s focus scale.',
     update(p,t){x=395+sin(t*PI/5)*248;y=283+sin(t*PI/2.5)*141;for(const {o} of lights)o.distance=p.radius/60},
     overlay(c,p){
       const w=800/p.columns,tx=floor(x/w)*w,ty=floor(y/w)*w,layers=p.slices||1,near=5+floor(.55*layers)*13/layers
       c.lineWidth=1;c.strokeStyle='#89b4ba91';c.beginPath()
       for(let i=0;i<800;i+=w){c.moveTo(i,0);c.lineTo(i,540);c.moveTo(0,i);c.lineTo(800,i)}
       c.stroke()
       let count=0
       for(const {o,point} of lights){
         const z=-point.copy(o.position).applyMatrix4(camera.matrixWorldInverse).z
         if(z<=0)continue
         point.copy(o.position).project(camera)
         const a=(point.x+1)*400,b=(1-point.y)*270,r=o.distance*camera.projectionMatrix.elements[5]*270/z
         const dz=position===35?0:max(0,near-z,z-near-13/layers)
         const hit=(max(0,tx-a,a-tx-w)**2+max(0,ty-b,b-ty-w)**2)/(r*r)+(dz/o.distance)**2<=1
         count+=+hit
         c.strokeStyle=hit?'#ffb160':'#a0f1dd42';c.lineWidth=hit?2:1;c.beginPath();c.arc(a,b,r,0,7);c.stroke()
       }
       c.lineWidth=3;c.strokeStyle='#ffffd2';c.strokeRect(tx,ty,w,w)
       c.fillStyle='#fffee4';c.beginPath();c.arc(x,y,6,0,7);c.fill()
       label(c,count+' of 35 lights   ·   '+layers+' depth '+(layers>1?'slices':'slice'))
     }}
 })
})()
