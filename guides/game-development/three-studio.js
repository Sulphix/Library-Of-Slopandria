// Mesh-based material and geometry studies. All inputs are local to the
// lesson. Texture generators are deterministic so a pinned view is stable.
;(()=>{
 const {PI,sin,cos,min,max,sqrt,abs,floor,round}=Math
 const clamp=x=>min(1,max(0,x))
 const hash=i=>{const s=sin(188.83*i+1.6)*5236.03;return s-floor(s)}
 const range=(start,end)=>Array.from({length:end-start+1},(_,i)=>start+i)
 function badge(ctx,str){
   ctx.font='600 21px Segoe UI, sans-serif'
   ctx.fillStyle='#0b252ede'
   ctx.fillRect(20,20,ctx.measureText(str).width+34,45)
   ctx.fillStyle='#fff0c8'
   ctx.fillText(str,37,49)
 }
 function stage({T,scene,camera,env},city=false){
   scene.background=new T.Color(city?0xb7dbe0:0x263e49)
   scene.fog=new T.Fog(city?0xc1dbd9:0x223946,city?16:6,city?40:19)
   const light=new T.DirectionalLight(0xfff1dc,city?2.45:2.1)
   light.position.set(-4,6,4)
   light.castShadow=true
   const size=city?13:4
   Object.assign(light.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:48})
   light.shadow.mapSize.set(1024,1024)
   light.shadow.normalBias=city?.036:.008;light.shadow.bias=-.00015
   light.shadow.camera.updateProjectionMatrix()
   scene.add(light,new T.HemisphereLight(0xe4f6ff,0xd1936b,city?1.35:.52))
   if(!city){
     scene.environment=env()
     const rim=new T.DirectionalLight(0x9eeaff,2.4)
     rim.position.set(1,2,-4);scene.add(rim)
   }
   function place(geo,mat,x=0,y=0,z=0){
     const ob=new T.Mesh(geo,mat)
     ob.position.set(x,y,z);ob.castShadow=ob.receiveShadow=true;scene.add(ob);return ob
   }
   function coat(color,roughness=.58,metalness=.1){
     return new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.35})
   }
   function block(x,y,z,w,h,d,m){
     return place(new T.BoxGeometry(w,h,d),m,x,y,z)
   }
   function cameraAt(x,y,z,a=0,b=0,d=0){
     camera.position.set(x,y,z);camera.lookAt(a,b,d)
     return Math.hypot(x-a,y-b,z-d)
   }
   if(!city){
     const ground=place(new T.PlaneGeometry(90,90),coat(0x314955,.78),0,-1.34)
     ground.rotation.x=-PI/2;ground.castShadow=false
     block(0,5,-4,45,17,.15,coat(0x2a4552,.86)).castShadow=false
   }
   function base(radius=1.27){
     const rings=[[1,.29,-1.18,0x405969,.26,.38],[1.002,.027,-1.21,0xc79552,.27,.68],[.98,.036,-1.021,0x71858c,.28,.45]]
     for(const [scale,h,y,c,r,m] of rings)place(new T.CylinderGeometry(radius*scale,radius*scale,h,100),coat(c,r,m),0,y)
     // Tight contact shadow complements the finite-resolution shadow map.
     const dim=new T.ShaderMaterial({transparent:true,depthWrite:false,
       vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
       fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.02,.045,.06,.65*exp(-dot(v-.5,v-.5)*18.));}'})
     const shadow=place(new T.PlaneGeometry(radius*1.6,radius*1.6),dim,0,-1.001)
     shadow.rotation.x=-PI/2;shadow.castShadow=false
   }
   function key(angle){
     const a=angle*PI/180
     light.position.set(5*sin(a),3.4,5*cos(a))
   }
   return {light,place,coat,block,cameraAt,base,key}
 }
 // Preserve the topology while the radius changes. Each side is sampled
 // densely across the corner transition and coarsely on the flat panels.
 function bevel(T,width,height,depth){
   const half=[width/2,height/2,depth/2],g=new T.BoxGeometry(width,height,depth,17,17,17)
   const {position,normal}=g.attributes,pos=position.array,n=normal.array
   const original=pos.slice(),faces=n.slice(),turn=new Float32Array(position.count)
   g.setAttribute('edgeWeight',new T.BufferAttribute(turn,1))
   function update(radius,sharp=0,weight=1){
     const r=min(...half,radius)
     for(let k=0;k<pos.length;k+=3){
       let len=0
       for(let j=0;j<3;j++){
         const a=abs(original[k+j]/half[j]),s=Math.sign(original[k+j])
         const u=max(0,(round(17*a)-1)/16)
         n[k+j]=s*u
         len+=u*u
       }
       len=sqrt(len)||1
       let strength=0
       for(let j=0;j<3;j++){
         const i=k+j,v=n[i]/len
         pos[i]=Math.sign(original[i])*(half[j]-r)+r*v
         n[i]=r===0?faces[i]:faces[i]*sharp+(1-sharp)*Math.sign(v)*abs(v)**weight
         strength+=abs(v)
       }
       turn[k/3]=clamp((strength-1)*2.5)
     }
     position.needsUpdate=normal.needsUpdate=g.attributes.edgeWeight.needsUpdate=true
     g.computeBoundingSphere()
   }
   return {g,update}
 }
 function varied(T,m,code,uniforms={},extra='',after=''){
   m.customProgramCacheKey=()=>code+extra+after
   m.onBeforeCompile=s=>{
     Object.assign(s.uniforms,uniforms)
     s.vertexShader='varying vec3 studP,studN;varying vec2 studUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n studP=position;studN=normal;studUV=uv;')
     s.fragmentShader='varying vec3 studP,studN;varying vec2 studUV;\n'+extra+'\n'+s.fragmentShader
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+code+'\n')
       .replace('#include <opaque_fragment>',after+'\n#include <opaque_fragment>')
   }
 }
 const texFns=`
 uniform float amount,grain;
 float vein(vec2 q){
   return .5+.5*cos(q.x+2.2*sin(q.y*.5)+.6*sin(q.y*3.1+q.x*.9));
 }
 float surfaceField(vec3 q){
   return .50+.22*sin(q.x+sin(2.2*q.y))*cos(q.y+1.7*q.z)
     +.125*cos(2.7*q.y+sin(q.z)*2.)+.07*sin(5.2*q.x+4.3*q.z)
     +.044*cos(13.3*q.y-10.4*q.z)+.018*sin(dot(q,vec3(19.2,21.3,25.4)));
 }`
 const layerShader={
   6:'roughnessFactor=mix(.1,.98,clamp(amount*2.*(g-.24),0.,1.));',
   7:'diffuseColor.rgb=vec3(clamp(.44+amount*(g-.5)*2.2,0.,1.));',
   12:`vec3 w=pow(abs(normalize(studN)),vec3(3.));
     w/=max(.001,w.x+w.y+w.z);
     float triplanar=dot(w,vec3(vein(q.yz),vein(q.xz),vein(q.xy)));
     diffuseColor.rgb*=.16+1.5*mix(vein(q.xy),triplanar,amount);`,
   13:'maskLayer=amount*clamp(2.5*g-.42,0.,1.);',
   16:'maskLayer=smoothstep(g-.065,g+.065,amount);',
   28:'diffuseColor.rgb*=1.+amount*sin(4.*q.x)*cos(4.*q.y)*.87;',
   37:'maskLayer=smoothstep(.72,.93,amount*1.42+edgeValue*.78-g*.68);',
   38:'maskLayer=smoothstep(g-.19,g+.19,amount);',
   39:'maskLayer=smoothstep(.45,.7,amount-.5*studP.y+.7*(g-.5)); pigment=vec3(.043,.023,.012);',
   40:'maskLayer=smoothstep(.66,.79,edgeValue+amount-.35-g*.46);pigment=vec3(.95);diffuseColor.rgb=vec3(.008);',
   41:'maskLayer=smoothstep(g-.035,g+.035,amount);pigment=vec3(.014,.096,.112);topRough=.065;',
   42:'maskLayer=smoothstep(.78,.89,amount+.7*studN.y+.43*(g-.5));pigment=vec3(.86,.95,1.);',
   43:'maskLayer=smoothstep(g-.04,g+.04,amount+.23*studN.y-.07);pigment=vec3(.12,.23,.023);',
   44:'diffuseColor.rgb=mix(vec3(.026,.11,.13),vec3(.95,.83,.62),pow(.5+.5*sin(q.x+amount*g*15.),3.));'
 }
 function material(args){
   const {T,scene,camera,position:id}=args
   const {key,base,light,place,coat,block,cameraAt}=stage(args)
   base()
   const distance=cameraAt(0,.82,3.98,0,-.125)
   const edged=[37,40].includes(id)
   const box=edged?bevel(T,1.69,1.98,1.53):null
   if(edged)box.update(.17)
   const displaced=id===9||id===11
   // The lead roughness lesson uses a hollow glazed vase. The other
   // material swatches share a sphere so their silhouettes stay comparable.
   function vase(){
     const profile=[[0,-.999],[.4,-.999],[.47,-.98],[.48,-.935],[.46,-.91],
       [.58,-.8],[.72,-.56],[.78,-.31],[.75,-.08],[.64,.13],[.45,.31],
       [.35,.49],[.355,.72],[.41,.84],[.45,.865],[.45,.91],[.41,.935],
       [.36,.92],[.33,.84],[.292,.71],[.29,.49],[.39,.27],[.58,.08],
       [.685,-.1],[.71,-.31],[.64,-.56],[.44,-.8],[0,-.86]]
     const path=new T.CatmullRomCurve3(profile.map(([r,y])=>new T.Vector3(r,y,0)))
     return new T.LatheGeometry(path.getPoints(165).map(v=>new T.Vector2(v.x,v.y)),120)
   }
   const geo=id===0?vase():box?.g||new T.SphereGeometry(1,displaced?240:104,displaced?154:72)
   const m=new T.MeshPhysicalMaterial({color:0x218089,metalness:.1,roughness:.36,envMapIntensity:.85})
   const ob=place(geo,m)
   if(edged)ob.rotation.y=-.43
   const U={amount:{value:0},grain:{value:10},keyDir:{value:new T.Vector3()}}
   let cue,last=''
   if(id===0){
     const handle=new T.CatmullRomCurve3([[.32,.56],[.67,.65],[.92,.49],[.97,.23],[.81,-.04],[.7,-.14]].map(([x,y])=>new T.Vector3(x,y,0)))
     place(new T.TubeGeometry(handle,48,.072,16,false),m)
     cue='Look at the patch of light on the vase’s shoulder and the small glint on its handle. Increase roughness until both highlights spread out.'
   }
   if(layerShader[id]){
     varied(T,m,`vec3 q=studP*grain;float g=surfaceField(q);
       float maskLayer=0.;vec3 pigment=vec3(.77,.26,.047);float topRough=.8;
       ${layerShader[id]}
       diffuseColor.rgb=mix(diffuseColor.rgb,pigment,maskLayer);
       roughnessFactor=mix(roughnessFactor,topRough,maskLayer);`,U,texFns+(edged?'varying float edgeValue;':''))
     if(edged){
       const setup=m.onBeforeCompile
       m.onBeforeCompile=s=>{
         setup(s)
         s.vertexShader='attribute float edgeWeight;varying float edgeValue;'+s.vertexShader.replace('studP=position;', 'studP=position;edgeValue=edgeWeight;')
       }
       cue=id===37?'Surface wear begins along the curved bevels. Raise coverage to expose the substrate farther across the faces.':'White highlights the selected convex edges. The mask uses the known bend of this rounded box and a procedural breakup pattern.'
     }
   }
   if(id===15){
     geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3))
     m.vertexColors=true;m.color.set(0xffffff)
     cue='The mesh stores a gradient in its vertex colors. Raise paint weight and watch the interpolated color spread from right to left.'
   }
   if(id===4||id===5){
     const n=128,bytes=new Uint8Array(4*n*n)
     const map=new T.DataTexture(bytes,n,n,T.RGBAFormat)
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
     m.normalMap=map;m.roughness=.3
   }
   const ref=displaced?geo.attributes.position.array.slice():null
   function deform(u,f){
     const a=geo.attributes.position
     for(let i=0;i<ref.length;i+=3){
       const x=ref[i],y=ref[i+1],z=ref[i+2]
       const k=1+u*(id===9?.115:.016)*(.54*cos(x*f+y*3)*cos(z*f)+.46*sin(y*f+3*sin(f*.7*x)))
       a.array[i]=k*x;a.array[i+1]=k*y;a.array[i+2]=k*z
     }
     a.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
   }
   if(id===19){m.sheenColor.set(0xff7c4c);m.sheenRoughness=.58;m.color.set(0x183f47)}
   if(id===18){m.metalness=.87;m.color.set(0xbc7e46);m.anisotropyRotation=PI*.18}
   if(id===20){m.iridescence=1;m.iridescenceIOR=1.45;m.metalness=.82;m.color.set(0x696970)}
   if(id===21||id===23||id===24){
     if(id===24){
       const a=geo.attributes.position
       for(let i=0;i<a.count;i++){
         const x=a.getX(i),y=a.getY(i)
         a.setXYZ(i,x*.7,y,a.getZ(i)*.07+.28*abs(x)+sin(6*y)*.045)
       }
       a.needsUpdate=true;geo.computeVertexNormals()
       ob.rotation.z=-.42
       cue='This curved leaf has a thin translucent blade and darker veins. Move the backlight and compare the illumination through the tissue.'
     }
     const extra=id===21?'vec3(1.,.165,.064)*exp(-abs(dot(normalize(studN),keyDir))*4.)*amount*.83;':
       'diffuseColor.rgb*amount*max(dot(-normalize(studN),keyDir),0.)*2.7;'
     varied(T,m,id===24?'diffuseColor.rgb*=.47+.53*smoothstep(.04,.2,abs(sin(29.*studP.y-16.*abs(studP.x))))*smoothstep(.006,.024,abs(studP.x));':'',U,
       'uniform vec3 keyDir;uniform float amount;', 'outgoingLight+='+extra)
   }
   if(id===25){
     m.thickness=1.34;m.ior=1.44;m.metalness=0;m.color.set(0xa6eae9)
     for(let i=-5;i<=5;i++)block(i*.69,.35,-2.61,.3,4,.08,coat(i%2?0xe1ac5c:0xeddec3))
     cue='Look through the sphere at the ribbed background. Transmission uses the scene behind the glass and a thickness estimate for refraction.'
   }
   if(id===26){
     m.metalness=1;m.color.set(0xb05928);m.envMapIntensity=1.5
     m.onBeforeCompile=s=>{
       s.uniforms.amount=U.amount
       const chunk=T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 totalScattering =','multiScattering *= amount;\nvec3 totalScattering =')
       s.fragmentShader='uniform float amount;\n'+s.fragmentShader.replace('#include <lights_physical_pars_fragment>',chunk)
     }
     cue='Set roughness near one. Energy return scales the multiple-scattering term contributed by the studio environment.'
   }
   const api={distance,update(p){
     const u=p.power/100,f=p.freq
     key(p.angle)
     if(id===23||id===24)light.position.z*=-1
     U.amount.value=u||0;U.grain.value=f||10
     U.keyDir.value.copy(light.position).normalize()
     if(id===24)U.keyDir.value.applyQuaternion(ob.quaternion.clone().invert())
     if(p.hue!=null)m.color.setHSL(p.hue/360,.67,.26)
     if(p.rough!=null)m.roughness=p.rough
     if(p.metal!=null)m.metalness=p.metal/100
     if(id===14){m.color.set(0x17878f).lerp(new T.Color(0xe3964c),u);m.roughness=p.rough*(1-u*.77)+u*.59}
     if(id===17){m.clearcoat=u;m.clearcoatRoughness=.065}
     if(id===18)m.anisotropy=u
     if(id===19)m.sheen=u
     if(id===20)m.iridescenceThicknessRange=[100,90+690*u]
     if(id===25)m.transmission=u
     if(last===u+'-'+f)return
     last=u+'-'+f
     if(displaced)deform(u,f)
     if(id===15){
       const {color,position}=geo.attributes,paint=new T.Color(),gold=new T.Color(0xe4954a)
       for(let i=0;i<color.count;i++){
         paint.set(0x218089).lerp(gold,clamp((1+position.getX(i))*u))
         color.setXYZ(i,paint.r,paint.g,paint.b)
       }
       color.needsUpdate=true
     }
     if(id===4||id===5){
       const map=m.normalMap,d=map.image.data
       for(let y=0;y<128;y++)for(let x=0;x<128;x++){
         const a=x*PI/64,b=y*PI/64,i=(x+128*y)*4
         let nx=.8*cos(a)*sin(b),ny=.8*sin(a)*cos(b)
         if(id===5){
           nx+=u*cos(a*7+b*2)*sin(7*b)
           ny+=u*sin(a*7+b*2)*cos(7*b)
         }
         const v=126/Math.hypot(nx,ny,1)
         d[i]=128+v*nx;d[i+1]=128+v*ny;d[i+2]=128+v;d[i+3]=255
       }
       map.repeat.set(f,round(f/2));map.needsUpdate=true
       m.normalScale.setScalar(id===4?u*1.4:.77)
     }
   }}
   if(cue)api.cue=cue
   if(id===22)screenScatter(args,ob,api)
   return api
 }

 // A second pass isolates the scattering material. Neighbouring screen
 // samples bleed in proportion to channel radius while respecting its mask.
 function screenScatter({T,scene,camera,renderer},ob,api){
   const target=new T.WebGLRenderTarget(800,540)
   const quadScene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,10)
   eye.position.z=1
   const fx=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
     uniforms:{waxBuffer:{value:target.texture},mixWeight:{value:0}},
     vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:`
       uniform sampler2D waxBuffer;
       uniform float mixWeight;
       varying vec2 coord;
       void main(){
         vec4 center=texture2D(waxBuffer,coord);
         if(center.a<.5)discard;
         vec3 sum=center.rgb;float w=1.;
         for(int i=1;i<=21;i++){
           float k=float(i);
           vec2 offset=vec2(cos(2.4*k),sin(2.4*k))*sqrt(k)*8.*mixWeight;
           vec4 tap=texture2D(waxBuffer,coord+offset/vec2(800.,540.));
           sum+=tap.rgb*tap.a;w+=tap.a;
         }
         gl_FragColor=vec4(mix(center.rgb,sum/w,vec3(1.,.51,.19)*mixWeight),1.);
         #include <colorspace_fragment>
       }`})
   const geometry=new T.PlaneGeometry(2,2)
   quadScene.add(new T.Mesh(geometry,fx))
   ob.layers.enable(2);scene.traverse(o=>{if(o.isLight)o.layers.enable(2)})
   api.render=p=>{
     const bg=scene.background
     renderer.render(scene,camera)
     if(!p.power)return
     try{
       camera.layers.set(2);scene.background=null;renderer.setClearColor(0,0)
       renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
       fx.uniforms.mixWeight.value=p.power/100
       renderer.autoClear=false;renderer.render(quadScene,eye)
     }finally{
       renderer.setRenderTarget(null);renderer.setClearColor(0,1);renderer.autoClear=true
       camera.layers.set(0);scene.background=bg
     }
   }
   api.dispose=()=>{target.dispose();geometry.dispose();fx.dispose()}
   api.cue='A second pass filters the rendered sphere in screen space. Red spreads farther than green or blue. Watch the highlight and the light boundary.'
 }
 function relief(args){
   const {T,position:id}=args
   const {cameraAt,place,coat,block}=stage(args)
   const distance=cameraAt(1.38,.66,4.12)
   block(0,0,-.18,3.98,2.52,.35,coat(0x935636))
   const mat=coat(0xcc9b65,.69)
   const params={amount:{value:0},grain:{value:0}}
   // Ray march in local planar coordinates. Each step asks whether the
   // descending view ray has passed below this point in the height field.
   varied(T,mat,`
     vec3 tangentEye=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
     vec2 offset=tangentEye.xy/max(.14,tangentEye.z)*.30*amount;
     vec2 q0=studUV*vec2(grain,.625*grain);
     vec2 ray=q0;
     float d=0.;
     for(int i=0;i<32;i++){
       if(d>=1.-studHeight(ray))break;
       d+=.03125;
       ray-=offset*.03125;
     }
     float z=1.-d;
     diffuseColor.rgb*=.072+.96*z*(.96+.04*sin(ray.y*165.));
     diffuseColor.rgb*=vec3(1.,.74+.26*z,.59+.41*z);
     roughnessFactor=.88-.47*z;`,params,`
     uniform float amount,grain;
     float studHeight(vec2 p){
       vec2 tile=fract(p)-.5;
       float w=max(abs(tile.x),abs(tile.y));
       float h=1.-smoothstep(.365,.455,w);
       return h*(.76+.24*(1.-smoothstep(.22,.255,length(tile))));
     }`)
   place(new T.PlaneGeometry(3.96,2.49),mat,0,0,.001)
   return {distance,cue:'The view ray marches through a tiled height field on one flat face. Watch the recessed joints disappear behind the raised edges as the camera moves.',
     update(p,t){
       params.amount.value=p.power/100;params.grain.value=p.tiles
       const a=.72*sin(t*PI*.4)
       cameraAt(4.35*sin(a),.78,4.35*cos(a))
     }}
 }
 function wall(args){
   const {T,position:id}=args
   const {place,cameraAt,coat,block}=stage(args)
   const distance=cameraAt(id===36?0:1.04,.47,4.02)
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512
   const g=canvas.getContext('2d')
   const texture=new T.CanvasTexture(canvas)
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
   const stone=coat(0xffffff,.71)
   stone.map=texture;stone.bumpMap=texture;stone.bumpScale=.009
   const a=block(-1.85,0,-.102,.1,2.61,.14,coat(0xc69e5b,.31,.65))
   const b=block(1.85,0,-.102,.1,2.61,.14,a.material)
   const left=place(new T.BoxGeometry(1.92,2.56,.14),coat(0x9e6645),0,0,0)
   const right=place(left.geometry,left.material)
   const face=new T.PlaneGeometry(3.84,2.56,2,1)
   const panel=place(face,stone)
   panel.castShadow=false
   const decal=id>=34
   let stamp
   const clipWeight={value:0}
   if(decal){
     const paint=document.createElement('canvas');paint.width=paint.height=256
     const d=paint.getContext('2d')
     d.strokeStyle=d.fillStyle='#ffedb1';d.lineWidth=12;d.beginPath();d.arc(128,128,112,0,PI*2);d.stroke()
     d.beginPath();d.moveTo(128,44);d.lineTo(193,186);d.lineTo(128,150);d.lineTo(63,186);d.fill()
     const m=coat(0xffffff,.46);m.map=new T.CanvasTexture(paint);m.map.colorSpace=T.SRGBColorSpace
     m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
     stamp=place(new T.PlaneGeometry(2,2,2,1),m)
     stamp.castShadow=false
     if(id===35){
       varied(T,m,'if(studUV.x>amount)discard;',{amount:clipWeight},'uniform float amount;')

     }
   }
   function fold(mesh,w,h,t,z){
     const g=mesh.geometry,p=g.attributes.position
     for(let k=0;k<p.count;k++){
       const x=k%3-1
       p.setXYZ(k,x*w*cos(t),k<3?h:-h,z-abs(x)*w*sin(t))
     }
     p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
   }
   function paint(n,u){
     const w=768/n
     g.fillStyle='#332624';g.fillRect(0,0,768,512)
     for(let y=0;y<512/w;y++)for(let x=0;x<n;x++){
       const k=x+37*y,r=hash(k)
       const gutter=id===29?1+u*w*.16:id===31?u*w*.045:1.6
       g.save()
       g.translate((x+.5)*w,(y+.5)*w)
       const q=w/2-gutter
       g.beginPath();g.rect(-q,-q,2*q,2*q);g.clip()
       g.fillStyle=id===29?['#c1744c','#577e78','#cfac79','#754433'][floor(4*r)]:'hsl('+(23+7*r)+' 38% '+(id===31?50:43+11*r)+'%)'
       g.fillRect(-q,-q,2*q,2*q)
       if(id!==31){g.fillStyle='#ffe2a96f';g.fillRect(-q,-q,q*2,3)}
       if(id===32||id===33){
         g.translate(w*u*(r-.5)*.8,w*u*(hash(k+71)-.5)*.8)
         if(id===32)g.rotate(u*r*6)
       }
       for(let s=0;s<120;s++){
         const a=(hash(s+7)-.5)*w*.8,b=(hash(s*21)-.5)*w*.8
         g.fillStyle=s%2?'#3a25192e':'#fdf1c524'
         g.fillRect(a,b,1+hash(s)*w*.047,1+hash(s)*w*.014)
       }
       g.fillStyle='#ecba8355';g.beginPath();g.moveTo(-q*.53,q*.32);g.lineTo(.1*q,-q*.56);g.lineTo(.48*q,-q*.11);g.lineTo(.2*q,q*.48);g.fill()
       g.restore()
     }
     if(id===30){
       const h=12+94*u
       g.fillStyle='#23494f';g.fillRect(0,256-h,768,h*2)
       g.fillStyle='#e2b070'
       for(let i=0;i<n;i++){g.beginPath();g.moveTo(i*w,256);g.lineTo((i+.5)*w,256-h*.8);g.lineTo((i+1)*w,256);g.lineTo((i+.5)*w,256+h*.8);g.fill()}
     }
     texture.needsUpdate=true
   }
   let painted=''
   const api={distance,update(p){
     const u=p.power/100,n=p.tiles||5,t=id===36?u*1.1:0
     const key=decal?'fixed':u+' '+n
     if(key!==painted){paint(n,u);painted=key}
     for(const [side,slab,trim] of [[-1,left,a],[1,right,b]]){
       slab.rotation.y=side*t
       slab.position.set(side*(.96*cos(t)-.071*sin(t)),0,-.96*sin(t)-.071*cos(t))
       trim.position.set(side*(1.93*cos(t)-.07*sin(t)),0,-1.93*sin(t)-.072*cos(t))
       trim.rotation.y=slab.rotation.y
     }
     fold(panel,1.92,1.28,t,.002)
     if(stamp){
       fold(stamp,p.size*.005,p.size*.005,t,.008)
       stamp.material.opacity=id===34?u:.88
       clipWeight.value=u
     }
   }}
   if(id===35)api.cue='Move the coverage boundary across the mark. A clipped overlay illustrates projected coverage here without a deferred G-buffer.'
   if(id===29)api.cue='This panel displays a texture atlas directly on the mesh. Widen the gaps between regions and watch how much image area is lost.'
   return api
 }

 function profile(args){
   const {T,camera,position:id,section}=args
   const {place,base,cameraAt,coat}=stage(args)
   base()
   // Cache only segment counts that have actually been requested.
   const curves=new Map(),lathe=[]
   const virtual=section===6&&id===3
   const distance=cameraAt(0,.84,4.35)
   for(let j=0;j<=16;j++){
     const y=j/16
     lathe.push(new T.Vector2(.45+.40*sin(PI*y)**2+.068*cos(4*PI*y),1.98*y-1))
   }
   lathe.push(new T.Vector2(.522,1.02),new T.Vector2(.513,1.05),new T.Vector2(.455,1.05),new T.Vector2(.41,.89),new T.Vector2(0,.7))
   const fill=coat(0x398d8a,.27,.39)
   fill.side=T.DoubleSide;fill.flatShading=true;fill.envMapIntensity=.8
   const wire=new T.MeshBasicMaterial({color:0xffe6a3,transparent:true,wireframe:true,depthWrite:false})
   fill.polygonOffset=true;fill.polygonOffsetUnits=1;fill.polygonOffsetFactor=1
   const shape=place(new T.BufferGeometry(),fill)
   const lines=place(shape.geometry,wire)
   lines.castShadow=lines.receiveShadow=false
   let count,label
   const api={distance,update(p){
     const n=p.distance?max(3,round(p.n*(virtual?5:3)/p.distance)):p.n
     if(p.distance){
       // Change the true distance. A wider lens keeps the nearest shape inside the frame.
       camera.fov=p.distance<4.2?2*Math.atan(1.47/p.distance)*180/PI:40
       camera.updateProjectionMatrix()
       api.distance=cameraAt(0,p.distance*.18,p.distance*sqrt(1-.18**2))
     }
     if(!curves.has(n))curves.set(n,new T.LatheGeometry(lathe,n))
     shape.geometry=lines.geometry=curves.get(n)
     wire.opacity=(p.edges??(virtual?48:18))/100
     lines.visible=wire.opacity>0
     count=shape.geometry.index.count/3
     label=n+' segments   ·   '+count.toLocaleString('en-US')+' triangles'
   },overlay(ctx){badge(ctx,label)},dispose(){curves.forEach(g=>g.dispose())}}
   if(virtual)api.cue='A camera-distance rule changes the number of triangles on this vase. It illustrates the detail target without streaming mesh clusters.'
   else if(section===6&&id===1)api.cue='As the camera pulls back, coarser lathed meshes replace the original. Watch the triangle count and the outline at the neck.'
   else if(section===5)api.cue='Each added segment tessellates the profile with more triangles. The wire overlay shows the generated mesh.'
   return api
 }
 function rounded(args){
   const {T,position:id}=args
   const {place,base,cameraAt,coat,key}=stage(args)
   const distance=cameraAt(2.22,1.34,4.07,0,-.17)
   base(1.55)
   const box=bevel(T,2.38,1.71,1.58)
   const glaze=coat(0xd0794b,.23,.5)
   glaze.envMapIntensity=.83
   place(box.g,glaze,0,-.14)
   return {distance,update(p){
     const u=p.power/100
     key(p.angle??-29)
     box.update(.0065*p.radius,id===15?1-u:0,id===14?1+9*u:1)
   },cue:id===14?'The mesh stays fixed. Increasing the weight pulls normals toward the dominant face and narrows the reflection on each bevel.':
     id===15?'Hard shading splits the normal at each patch boundary. Blend toward a rounded normal and look for the seams disappearing.':
     'Watch a narrow strip of light form along the new curved faces. Move the key light to see the highlight travel around the corners.'}
 }

 // Bake the small house kit into a single vertex-colored instancing source.
 function house(T,variation=0){
   const pos=[],ns=[],colors=[]
   const color=new T.Color(),v=new T.Vector3(),n=new T.Vector3()
   function part(g,x,y,z,c,rotation=0){
     color.set(c);g.rotateY(rotation);g.translate(x,y,z)
     const a=g.attributes
     for(let i=0;i<(g.index?.count??a.position.count);i++){
       const j=g.index?g.index.getX(i):i
       v.fromBufferAttribute(a.position,j);n.fromBufferAttribute(a.normal,j)
       pos.push(v.x,v.y,v.z);ns.push(n.x,n.y,n.z);colors.push(color.r,color.g,color.b)
     }
     g.dispose()
   }
   function block(x,y,z,w,h,d,c){part(new T.BoxGeometry(w,h,d),x,y,z,c)}
   block(0,.68,0,1.12,1.36,.96,0xffcf90)
   block(0,.09,0,1.15,.18,.99,0x765d52)
   const red=variation===1?0x2d6872:0xb75038
   if(variation===2){
     block(0,1.39,0,1.18,.13,1.03,red)
     block(-.19,1.61,0,.62,.4,.7,0xf4d098)
   }else{
     part(new T.ConeGeometry(.91,.64,4,1,false),0,1.685,0,red,PI/4)
     block(.36,1.68,-.16,.19,.54,.19,0xe89c67)
   }
   block(0,.41,.49,.30,.82,.055,0x284552)
   for(const side of [-1,1]){
     block(side*.34,.99,.49,.21,.33,.045,0x1e4153)
     block(side*.34,.82,.505,.28,.05,.083,0xfdf4c8)
     block(side*.56,.86,0,.057,.48,.28,0x284552)
   }
   const geo=new T.BufferGeometry()
   for(const [key,data] of [['position',pos],['normal',ns],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
   geo.computeBoundingBox();geo.computeBoundingSphere()
   return geo
 }
 function city(args){
   const {T,scene,camera,renderer,position:id}=args
   const {cameraAt,place,coat,block,light}=stage(args,true)
   light.position.set(-7,13,9)
   const ground=place(new T.PlaneGeometry(90,90),coat(0x86a183,.92,0))
   ground.rotation.x=-PI/2;ground.castShadow=false
   const sand=coat(0xb9ac88,.88,0)
   for(let j=0;j<7;j++)block(0,.018,5.25-j*1.65,24,.024,.52,sand).castShadow=false
   for(let i=0;i<2;i++)block(-3.2+i*6.4,.02,-.6,.41,.03,15,sand).castShadow=false
   const kit=id===17,count=[6,7,17,18].includes(id),group=id===4||id===8,occ=id===20||id===21
   const cards=[9,10,11].includes(id)
   const geometry=house(T),material=coat(0xffffff,.69,0);material.vertexColors=true
   const unit=new T.Object3D(),color=new T.Color()
   const batches=[]
   function instances(g,m){
     const ob=new T.InstancedMesh(g,m,70)
     ob.castShadow=ob.receiveShadow=true;ob.frustumCulled=false
     scene.add(ob);batches.push(ob);return ob
   }
   const main=instances(geometry,material)
   const variants=kit?[main,instances(house(T,1),material),instances(house(T,2),material)]:[main]
   const proxy=id===2?instances(new T.BoxGeometry(2.86,1.6,1).translate(0,.8,0),coat(0xcb996a)):null
   let sprite,atlas,baker,viewEye,bakedAngle
   if(cards){
     // Render a real view of the same mesh into the impostor texture.
     atlas=new T.WebGLRenderTarget(256,256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
     sprite=instances(new T.PlaneGeometry(2.4,2.4).translate(0,1,0),new T.MeshBasicMaterial({map:atlas.texture,side:T.DoubleSide,alphaTest:.32}))
     sprite.castShadow=false
     baker=new T.Scene()
     baker.add(new T.Mesh(geometry,material),new T.HemisphereLight(0xfff8de,0xcda872,1.65))
     const sun=new T.DirectionalLight(0xffecd4,2.2);sun.position.set(-4,7,4);baker.add(sun)
     viewEye=new T.OrthographicCamera(-1.2,1.2,1.2,-1.2,.1,15)
   }
   function bake(angle){
     if(angle===bakedAngle)return
     viewEye.position.set(6*sin(angle),1.35,6*cos(angle));viewEye.lookAt(0,1,0)
     try{
       renderer.setRenderTarget(atlas);renderer.setClearColor(0,0);renderer.render(baker,viewEye)
     }finally{renderer.setRenderTarget(null);renderer.setClearColor(0,1)}
     bakedAngle=angle
   }
   const wall=occ?block(0,2,5.76,7,4,.34,coat(0x234857)):null
   const boxes=[]
   if(group){
     const edges=new T.EdgesGeometry(new T.BoxGeometry(1,1,1))
     const line=new T.LineBasicMaterial({color:0xfff2ab,depthTest:false,transparent:true,opacity:.76})
     for(let i=0;i<70;i++){
       const l=new T.LineSegments(edges,line)
       l.renderOrder=10;boxes.push(l);scene.add(l)
     }
   }
   const data=[]
   for(let j=0;j<7;j++)for(let i=0;i<10;i++){
     const k=i+j*10
     data.push({x:(i-4.5)*1.6,z:4.38-1.65*j,h:id===18?.96:.71+.54*hash(k),i,j,k})
   }
   // Populate the center of the street first so the first few instances
   // are in frame and a count of one remains useful.
   if(count)data.sort((a,b)=>a.j-b.j||abs(a.x)-abs(b.x))
   function add(batch,x,z,h,b,t,scale=1){
     unit.position.set(x,.04,z)
     unit.scale.set(scale,h,scale);unit.rotation.y=t;unit.updateMatrix()
     batch.setMatrixAt(batch.count,unit.matrix)
     batch.setColorAt(batch.count++,color.setRGB(1,b,b*.95))
   }
   const v=new T.Vector3()
   // Project bounds into the wall plane. Reject only when the entire bound
   // sits inside it. Tile rounding models more conservative depth coverage.
   function hidden(o,p){
     const step=id===21?.094*p.n:.001
     for(const side of [-1,1])for(const end of [-1,1]){
       v.set(o.x+side*.68,.04+o.h*2.03,o.z+end*.68)
       const u=(camera.position.z-wall.position.z)/(camera.position.z-v.z)
       v.lerpVectors(camera.position,v,u)
       if(Math.ceil(abs(v.x)/step)*step>3.5||Math.ceil(v.y/step)*step>wall.scale.y*4)return false
     }
     return true
   }
   const viewAngle=new T.Vector3()
   let label='',nGroups=0
   function groupBoxes(p){
     nGroups=0
     for(let row=0;row<7;row++)for(let i=0;i<10;i+=p.n){
       const w=min(p.n,10-i)
       const box=boxes[nGroups++]
       box.scale.set(1.6*w-.08,2.63,1.42)
       box.position.set((i+.5*w-5)*1.6,1.34,4.38-row*1.65)
     }
     boxes.forEach((v,i)=>{v.visible=i<nGroups})
   }
   const api={
     update(p){
       const x=id===10?0:p.shift*.038
       api.distance=cameraAt(x,occ?4.8:6.42,14,x,.82,.63)
       if(wall){
         wall.scale.y=id===20?.016*p.n:.99
         wall.position.y=2*wall.scale.y
       }
       if(group)groupBoxes(p)
     },
     prepare(p){
       const angle=2*PI*round(p.shift*p.n/360)/p.n
       if(cards)bake(id===10?angle:0)
       for(const batch of batches)batch.count=0
       for(const [index,o] of data.entries()){
         const {x,z,h,i,j,k}=o
         if(count&&index>=p.n)break
         if([5,22,23].includes(id)&&j>=Math.ceil(7*p.n/100))continue
         if(id===19&&abs(viewAngle.set(x,1,z).project(camera).x)>p.n/100)continue
         if(occ&&hidden(o,p))continue
         const b=id===18?1:.67+.33*hash(k+137)
         if(proxy&&j>=7*p.n/100){
           if(i%2===0)add(proxy,x+.8,z,h,b,0)
         }else if(cards&&(id!==9||j>=7*p.n/100)){
           const a=Math.atan2(camera.position.x-x,camera.position.z-z)
           add(sprite,x,z,h,b,a+(id===11?p.n*PI/200:0))
         }else add(variants[k%variants.length],x,z,h,b,id===18?0:.18*(hash(k)-.5))
       }
       for(const batch of batches){
         batch.visible=batch.count>0;batch.instanceMatrix.needsUpdate=true
         if(batch.instanceColor)batch.instanceColor.needsUpdate=true
       }
       const total=batches.reduce((a,b)=>a+b.count,0)
       const submitted=batches.filter(v=>v.visible).length
       label=group?nGroups+' groups':occ?(70-total)+' hidden   ·   '+total+' submitted':
         proxy?main.count+' houses   ·   '+proxy.count+' proxies':
         id===10?'Selected view   '+round(angle*180/PI)+'°':cards?sprite.count+' cards   ·   '+main.count+' meshes':
         total+(total===1?' instance':' instances')+'   ·   '+submitted+(submitted===1?' house batch':' house batches')
     },
     overlay(ctx,p){
       if(id===19){
         const w=400-4*p.n
         ctx.fillStyle='#13242c82';ctx.fillRect(0,0,w,540);ctx.fillRect(800-w,0,w,540)
       }
       badge(ctx,label)
     },
     dispose(){atlas?.dispose()}
   }
   if(id===20||id===21)api.cue='The wall hides some complete buildings. The CPU projects their bounds onto the wall and rejects fully covered houses. '+(id===21?'Larger depth tiles make this test more conservative.':'Compare the count as the wall rises.')
   if(id===19)api.cue='The clear zone is a horizontal view window. Only buildings whose centers project inside the window are submitted.'
   if(id===4||id===8)api.cue='The gold bounds group repeated meshes. Larger groups mean fewer bounds to test, but also more geometry per accepted group. This view displays all groups.'
   if(id===5||id===6)api.cue='The counter shows the number of instances passed to a real instanced draw. This example prepares the list on the CPU to illustrate the GPU submission decision.'
   if(id===23)api.cue='Add instanced rows to the active scene one by one. This shows which buildings are present without simulating disk latency.'
   return api
 }

 // View a tiled texture at an oblique angle. Lower mip images are generated
 // from the same material by box filtering, so the pattern stays registered.
 function residency(args){
   const {T,position:id}=args
   const {place,cameraAt,coat,block}=stage(args)
   const distance=cameraAt(1.23,3.54,4.2,0,-.7,.1)
   const m=coat(0xffffff,.8,0)
   const table=place(new T.PlaneGeometry(5.28,3.96,80,60),m,0,-.67)
   table.rotation.x=-PI/2
   block(0,-1.03,0,5.32,.56,4.01,coat(0x714832))
   const a=table.geometry.attributes.position
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i)
     a.setZ(i,.14*sin(2*x+y)*cos(3*y)+.045*sin(5*x+y*5))
   }
   a.needsUpdate=true;table.geometry.computeVertexNormals()
   function ctx(w,h){
     const c=document.createElement('canvas');c.width=w;c.height=h
     return c.getContext('2d')
   }
   const src=ctx(128,128)
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
     const x=8*i,y=8*j
     src.fillStyle=(j+i)%2?'#276b77':'#f6d69d';src.fillRect(x,y,8,8)
     src.fillStyle='#874436';src.fillRect(x,y,2,2)
   }
   src.strokeStyle='#ffe0b0';src.lineWidth=5;src.beginPath();src.arc(64,64,47,0,2*PI);src.stroke()
   src.lineWidth=4;src.strokeRect(0,0,128,128)
   const levels=[src.canvas]
   for(let i=1;i<=5;i++){
     const n=128>>i,g=ctx(n,n);g.drawImage(levels.at(-1),0,0,n,n);levels.push(g.canvas)
   }
   const page=ctx(1024,768)
   m.map=new T.CanvasTexture(page.canvas);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4
   let label
   return {distance,update(p){
     const mip=id===26?p.level:5-p.level
     const span=p.span,left=floor((8-span)/2),bottom=floor((6-span)/2)
     page.imageSmoothingEnabled=false
     for(let j=0;j<6;j++)for(let i=0;i<8;i++){
       const active=i>=left&&i<left+span&&j>=bottom&&j<bottom+span
       const x=128*i,y=128*j
       page.drawImage(levels[active?mip:5],x,y,128,128)
     }
     if(id===25){
       page.save();page.beginPath();page.rect(left*128,bottom*128,span*128,span*128);page.clip()
       page.fillStyle='#b4613d'
       for(let y=0;y<768;y++)page.fillRect(480+167*sin(y*.011),y,59,1)
       page.restore()
     }
     page.strokeStyle='#ffe494';page.lineWidth=5;page.strokeRect(left*128,bottom*128,span*128,span*128)
     m.map.needsUpdate=true
     label=(128>>mip)+' × '+(128>>mip)+' texels per tile'
   },overlay(ctx){badge(ctx,label)},cue:'Inspect the gold region on the relief. Its tiles use a selected resolution of the same texture. '+(id===25?'A painted path is composited into the active pages.':'The outside uses the coarsest mip. All pages are generated locally.')}
 }
 register3D(5,[...range(0,7),9,...range(11,28),...range(37,44)],material)
 register3D(5,[8],relief)
 register3D(5,[10],profile)
 register3D(5,range(29,36),wall)
 register3D(6,[0,13,14,15],rounded)
 register3D(6,[1,3,12,16],profile)
 register3D(6,[2,...range(4,11),...range(17,23)],city)
 register3D(6,range(24,27),residency)
})()
