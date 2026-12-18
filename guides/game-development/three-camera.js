// The harbor is rendered to linear color and depth textures. Focus, lens
// defects and color transforms operate on the newly rendered view.
;(()=>{
 const {PI,sin,cos,abs,max,min}=Math
 const fract=x=>x-Math.floor(x)
 const rnd=i=>fract(sin(i*47.16+1)*46271.23)
 const indices=n=>Array.from({length:n+1},(_,i)=>i)
 const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
 function pass(T,fragmentShader,uniforms){
   const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}))
   quad.frustumCulled=false
   const cam=new T.Camera()
   return {draw(renderer){renderer.setRenderTarget(null);renderer.render(quad,cam)},dispose(){quad.material.dispose();quad.geometry.dispose()}}
 }
 register3D(10,indices(27),({T,scene,camera,renderer,position:id,spec})=>{
   const high=renderer.extensions.has('EXT_color_buffer_float')
   const rt=new T.WebGLRenderTarget(800,540,{type:high?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(800,540)})
   rt.texture.generateMipmaps=true
   const box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16),sphere=new T.SphereGeometry(1,24,16)
   const mats=new Map()
   function mat(col,lum=0){
     const key=col+'-'+lum
     if(!mats.has(key))mats.set(key,lum?new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(lum)}):new T.MeshStandardMaterial({color:col,roughness:.5}))
     return mats.get(key)
   }
   function part(root,geo,x,y,z,w,h,d,m){
     const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);root.add(o);return o
   }
   function cube(root,x,y,z,w,h,d,col,lum){return part(root,box,x,y,z,w,h,d,mat(col,lum))}
   const ink=0x203046,brass=0xc38743,mahogany=0x803022
   scene.background=new T.Color(0x697eb3)
   const light=new T.DirectionalLight(0xffbb84,3.8)
   light.position.set(-5,5,-4)
   scene.add(light,new T.HemisphereLight(0xffd7de,0x6280bc,1.35))
   const sun={value:new T.Vector3()}
   // A direction-based sky and a rippled specular reflection on the water.
   const skyCode=`
   uniform vec3 sun;
   vec3 sky(vec3 d){
     float f=clamp(d.y*2.35,0.,1.);
     vec3 col=mix(vec3(1.6,.47,.13),vec3(.39,.125,.23),smoothstep(.0,.47,f));
     col=mix(col,vec3(.027,.071,.18),smoothstep(.26,1.,f));
     float k=distance(d,sun);
     return col+vec3(1.,.52,.23)*(.68*exp(-k*9.)+5.*(1.-smoothstep(.052,.055,k)));
   }`
   function field(geo,body){
     const m=new T.ShaderMaterial({uniforms:{sun},side:T.DoubleSide,
       vertexShader:'varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
       fragmentShader:'varying vec3 world;'+skyCode+'void main(){vec3 d=normalize(world-cameraPosition);'+body+'}'})
     const o=new T.Mesh(geo,m);scene.add(o);return o
   }
   field(new T.SphereGeometry(130,24,16),'gl_FragColor=vec4(sky(d),1.);')
   const water=field(new T.PlaneGeometry(190,190),`
     vec2 p=world.xz;
     float s=sin(21.*p.y+sin(p.x*3.))+sin(38.*p.y+sin(p.x*5.+p.y))+sin(p.y*8.+p.x*2.);
     vec3 r=reflect(d,normalize(vec3(.045*sin(19.*p.y+p.x),1.,.027*s)));
     vec3 tint=sky(r)*vec3(.34,.52,.78);
     gl_FragColor=vec4(mix(vec3(.012,.065,.13),tint,.09+.67*pow(1.-abs(d.y),4.)),1.);
   `)
   water.rotation.x=-PI/2
   // Batch the skyline and hundreds of small individual light sources.
   const blocks=[],windows=[]
   for(let i=0;i<42;i++){
     const x=(i-20)*1.48,h=2+rnd(i)*4.8,z=-22-rnd(i+5)*5,w=1.2+.65*rnd(i+12)
     blocks.push([x,h/2,z,w,h,2,new T.Color().setHSL(.605+rnd(i)*.07,.3,.11+rnd(i+17)*.09)])
     blocks.push([x,h+.07,z,w+.14,.14,2.1,new T.Color(ink)])
     if(i%4===0)blocks.push([x,h+.7,z,.055,1.4,.055,new T.Color(ink)])
     for(let j=0;j<3;j++)for(let y=.45;y<h-.24;y+=.56){
       if(rnd(i*80+j*17+y)>.55)windows.push([x+(j-1)*w*.28,y,z+1.01,.16,.23,.05,new T.Color(j%2?0xffd898:0xff994f).multiplyScalar(2.4)])
     }
     windows.push([x,1.1,-19,.14,.15,.14,new T.Color(i%3?0xffad48:0x5beaff).multiplyScalar(6)])
   }
   function batch(data,m){
     const mesh=new T.InstancedMesh(box,m,data.length)
     data.forEach(([x,y,z,w,h,d,color],i)=>{
       mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,color)
     });scene.add(mesh)
   }
   batch(blocks,mat(0xffffff));batch(windows,mat(0xffffff,1))
   cube(scene,0,.32,-20,68,.65,2.1,ink)
   for(let i=0;i<22;i++){
     const x=(i-11)*.75
     cube(scene,x,.29,-2.98,.058,.85,.058,ink)
     cube(scene,x,.26,-2.05,.735,.17,1.45,i%2?0x70412d:0x865337)
   }
   cube(scene,0,.73,-2.98,17,.084,.085,ink)
   cube(scene,0,.78,-2.98,17,.022,.09,brass)
   function lantern(x,z,s){
     const node=new T.Group();scene.add(node);node.scale.setScalar(s);node.position.set(x,0,z)
     part(node,cylinder,0,.94,0,.06,1.72,.06,mat(ink))
     for(const [y,r,h] of [[.45,.14,.8],[.86,.11,.08],[1.68,.125,.08],[1.76,.26,.07],[2.35,.32,.045]])
       part(node,cylinder,0,y,0,r,h,r,mat(y===1.68?brass:ink))
     part(node,new T.CylinderGeometry(.26,.207,.54,6),0,2.055,0,1,1,1,mat(0xffb454,3.3))
     for(let i=0;i<6;i++){
       const a=PI*i/3
       const bar=cube(node,.238*sin(a),2.055,.238*cos(a),.033,.59,.033,ink)
       bar.rotation.order='YXZ';bar.rotation.y=a;bar.rotation.x=.1
     }
     part(node,new T.ConeGeometry(.37,.21,6),0,2.475,0,1,1,1,mat(ink))
     part(node,sphere,0,2.62,0,.045,.055,.045,mat(brass))
   }
   lantern(-1.04,-3,1)
   const bulb=new T.PointLight(0xff9a42,3.4,4);bulb.position.set(-.86,1.92,-2.64);scene.add(bulb)
   const boat=new T.Group();scene.add(boat)
   part(boat,new T.CylinderGeometry(1.22,.84,.42,12),0,.19,0,1.18,1,.41,mat(mahogany))
   cube(boat,0,.408,0,2.46,.06,.64,0xecb974)
   part(boat,cylinder,0,1.81,0,.032,2.86,.032,mat(ink))
   part(boat,sphere,0,3.25,0,.039,.039,.039,mat(0xff7b33,4))
   function sail(width,h,col){
     const g=new T.BufferGeometry(),pts=[],ind=[]
     for(let i=0;i<=18;i++){
       const a=i/18,x=width*a+Math.sign(width)*.053,z=.26*sin(a*PI)
       pts.push(x,.56,z,x,.56+(h-.56)*(1-a),z)
       if(i){const j=i*2;ind.push(j-2,j-1,j,j,j-1,j+1)}
     }
     g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ind);g.computeVertexNormals()
     const m=mat(col);m.side=T.DoubleSide
     boat.add(new T.Mesh(g,m))
   }
   sail(-1.22,3.07,0xffe6b2);sail(1.01,2.65,0xe24b2c)
   const u={image:{value:rt.texture},depth:{value:rt.depthTexture},mode:{value:id},amount:{value:0},gain:{value:1},focus:{value:3},fstop:{value:2.4},blades:{value:6},glare:{value:new T.Vector2()},time:{value:0},direction:{value:0}}
   const post=pass(T,`
     varying vec2 v;
     uniform sampler2D image,depth;
     uniform int mode;
     uniform float amount,gain,focus,fstop,blades,time,direction;
     uniform vec2 glare;
     const vec2 px=vec2(1./800.,1./540.);
     vec3 tap(vec2 p){return texture2D(image,p).rgb;}
     float zAt(vec2 p){float d=texture2D(depth,p).x;return 12.5/(250.-249.95*d);}
     float rand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
     float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
     void main(){
       vec2 p=v,a=(v-.5)*2.;
       float r=dot(a,a)*.5;
       if(mode==21)p=.5+.5*a*(1.+amount*r)/(1.+max(0.,amount));
       vec3 col=tap(p);
       float z=zAt(p);
       if(mode==0||mode==14||mode==15||mode==23||mode==24){
         float radius=clamp(abs(1./z-1./focus)*156./fstop,0.,21.);
         if(radius>.42){
           vec3 acc=col;float w=1.;
           float angle=0.;
           for(int i=1;i<=38;i++){
             angle+=2.399963;
             float b=3.141593/blades;
             float scale=mode==15?cos(b)/cos(mod(angle,2.*b)-b):1.;
             vec2 q=p+px*vec2(cos(angle),sin(angle))*radius*scale*sqrt(float(i)/38.);
             vec3 c=textureLod(image,q,max(.0,log2(radius*.235))).rgb;
             float weight=(.6+min(2.,luma(c)))*smoothstep(z*.76,z*.97,zAt(q));
             if(z<focus)weight=max(.6,weight);
             acc+=c*weight;w+=weight;
           }
           col=acc/w;
         }
       }
       if(mode==11||mode==13){
         vec3 glow=vec3(0.);
         for(int i=0;i<32;i++){
           float s=float(i)/32.;
           vec2 d=mode==13?vec2(s-.5,0.)*470.:vec2(cos(s*76.),sin(s*76.))*s*58.;
           glow+=max(vec3(0.),textureLod(image,v+px*d*amount,mode==13?1.45:3.).rgb-.62)*(1.-s*.5);
         }
         col+=glow*amount*.105*(mode==13?vec3(.36,.86,1.8):vec3(1.));
       }
       if(mode==12){
         for(int i=1;i<7;i++){
           vec2 diff=(p-.5+float(i)*.26*(glare-.5))*vec2(1.48,1.);
           col+=amount*(1.-smoothstep(.83,1.,length(diff)/(.02+.018*float(i))))*(i==2||i==4?vec3(.08,.31,.23):vec3(.29,.084,.06));
         }
       }
       if(mode==16||mode==17){
         float w=0.;vec3 acc=vec3(0.);
         for(int i=0;i<16;i++){
           vec2 q=p+vec2(float(i)/15.*direction,0.);
           float d=zAt(q);
           float weight=(mode==16||z>7.5&&z<10.5||d>7.5&&d<10.5)?1.:0.;
           if(z<6.&&mode==17)weight=0.;
           acc+=tap(q)*weight;w+=weight;
         }
         if(w>0.)col=mix(col,acc/w,mode==16?1.:min(1.,w*.09));
       }
       if(mode==18){
         vec2 shift=a*px*amount*r*14.;
         col.r=tap(v+shift).r;col.b=tap(v-shift).b;
       }
       if(mode==19)col*=1.-amount*smoothstep(.03,1.,r);
       if(mode==20)col+=amount*.23*(rand(floor(gl_FragCoord.xy)+floor(time*18.))-.5);
       if(mode==22){
         vec2 h=vec2(px.x*1.6,0.),k=vec2(0.,px.y*1.6);
         col+=amount*1.65*(4.*col-tap(p+h)-tap(p-h)-tap(p+k)-tap(p-k));
       }
       if(mode==27)col*=vec3(1.+amount,1.,1.-amount);
       col=max(col*gain,vec3(0.));
       if(mode==10)col*=1.+amount*(1.55-2.*smoothstep(.03,.85,luma(col)));
       vec3 mapped=col/(.74+col);
       if(mode==1||mode==2||mode==4||mode==9)mapped=mix(min(col,vec3(1.)),mapped,amount);
       if(mode==3)mapped=mix(min(col,vec3(1.)),(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),amount);
       if(mode==5)mapped=mix(min(col,vec3(1.)),smoothstep(vec3(-6.),vec3(3.2),log2(col+.005)),amount);
       if(mode==6)mapped=mix(vec3(luma(mapped)),mapped,1.8*amount);
       if(mode==7)mapped+=amount*vec3(1.,0.,-1.)*mapped*(mapped-.5)*.81;
       gl_FragColor=vec4(max(mapped,vec3(0.)),1.);
       #include <colorspace_fragment>
     }`,u)
   const cues={
     0:'Rack focus from the lamp at 3 m to the sail at 9 m and the far shore around 21 m. Blur uses the rendered depth of each pixel.',
     7:'Blend a split-tone grade into the image. An analytic channel curve illustrates the look of a color lookup table.',
     10:'Low-luminance pixels get a larger exposure lift. Compare the railing and the sky.',
     14:'Watch the lamp and sail trade sharpness. Sampling the depth buffer approximates lens blur and can soften silhouettes.',
     15:'Look at bright window lights. The aperture shape controls the blur kernel of this depth-based approximation.',
     16:'The camera pans across the harbor. Screen-space samples follow the horizontal camera motion.',
     17:'Only samples at the depth of the moving boat receive a velocity blur. The railing and skyline stay sharp.',
     23:'Change shutter time, sensitivity and aperture while the scene stays fixed. Aperture also changes the depth blur.'
   }
   const projected=new T.Vector3()
   return {distance:5,cue:(cues[id]||spec.cue)+(high?'':' This device uses a limited-range color buffer.'),
    update(p,t){
      const phase=t*PI/2
      camera.position.set(0,1.86,0);camera.lookAt(0,1.71,-9)
      camera.fov=p.lens?2*Math.atan((p.sensor||36)*.675/(p.lens*2))*180/PI:45
      camera.updateProjectionMatrix()
      let gain=2**(p.ev||0)
      let amount=(p.strength||0)/100
      if(id===8)gain*=2**((t<3?2:-2)*Math.exp(-(t%3)/p.adapt))
      if(id===9)gain*=2**(12-p.ev100)
      if(id===23)gain*=p.iso/200*p.shutter/8*(2.4/p.f)**2
      if(id===21)amount=p.bend*.01
      if(id===27)amount=(p.temp-5600)/6300
      if(id===16)camera.rotateY(sin(phase)*p.sweep/650)
      if(id===26){
        const a=t*2*PI*p.hz
        camera.rotateY(p.shake*(sin(a)+.32*sin(a*2.25))/655)
        camera.rotateX(p.shake*cos(a*1.5)/655)
      }
      boat.position.set(id===17?.6+p.travel*.014*sin(phase):1.66,0,-9)
      boat.rotation.y=-.17
      sun.value.set(((p.center??76)-50)*.012,.292,-1).normalize()
      u.gain.value=gain;u.amount.value=amount;u.time.value=t
      u.blades.value=p.blades||6;u.fstop.value=p.f||2.4;u.focus.value=p.focus||3
      u.direction.value=cos(phase)*amount*(p.sweep||p.travel||0)/2400
    },
    render(){
      projected.copy(sun.value).multiplyScalar(100).add(camera.position).project(camera)
      u.glare.value.set(projected.x*.5+.5,projected.y*.5+.5)
      renderer.setRenderTarget(rt);renderer.render(scene,camera);post.draw(renderer)
    },dispose(){post.dispose();rt.dispose()}
   }
 })

 // A rotating propeller rendered at controlled internal resolutions.
 // Temporal comparisons regenerate the previous pose, including when scrubbed.
 register3D(11,indices(13),({T,scene,camera,renderer,position:id,spec})=>{
   scene.background=new T.Color(0x102731)
   camera.position.set(1.3,1.3,8.2);camera.lookAt(0,0,0)
   const light=new T.DirectionalLight(0xffefd7,4.2)
   light.position.set(-4,6,5)
   scene.add(light,new T.HemisphereLight(0xcfe8ff,0xa59486,1.7))
   const root=new T.Group();scene.add(root)
   const gold=new T.MeshStandardMaterial({color:0xf9a339,metalness:.31,roughness:.36})
   const dark=new T.MeshStandardMaterial({color:0x264459,metalness:.51,roughness:.55})
   const pale=new T.MeshStandardMaterial({color:0xfff1cc})
   const ring=new T.Mesh(new T.TorusGeometry(2.62,.12,12,80),dark);ring.position.z=-.42;scene.add(ring)
   const hub=new T.Mesh(new T.SphereGeometry(.48,24,16),dark);root.add(hub)
   const nut=new T.Mesh(new T.CylinderGeometry(.21,.21,.24,6),gold);nut.rotation.x=PI/2;nut.position.z=.42;root.add(nut)
   const shape=new T.Shape();shape.moveTo(.28,-.11);shape.lineTo(2.25,-.2);shape.quadraticCurveTo(2.59,.48,1.92,.61);shape.lineTo(.2,.14);shape.closePath()
   const blade=new T.ExtrudeGeometry(shape,{depth:.07,bevelThickness:.03,bevelSize:.02,bevelSegments:2})
   for(let i=0;i<4;i++){
     const mount=new T.Group();root.add(mount);mount.rotation.z=i*PI/2;mount.rotateX(.39)
     mount.add(new T.Mesh(blade,gold))
     for(let j=0;j<2;j++){
       const stripe=new T.Mesh(new T.BoxGeometry(j?.038:.088,.75,.154),j?dark:pale)
       stripe.position.set(1.88+j*.14,.19,.04);mount.add(stripe)
     }
   }
   const opts={magFilter:T.NearestFilter,minFilter:T.NearestFilter}
   const rt=new T.WebGLRenderTarget(1,1,opts),prev=rt.clone()
   let w=160,h=108,angle,offset,sub
   const u={a:{value:rt.texture},b:{value:prev.texture},size:{value:new T.Vector2()},multi:{value:new T.Vector2()},samples:{value:1},mode:{value:id},amount:{value:0}}
   const composite=pass(T,`
     varying vec2 v;
     uniform sampler2D a,b;
     uniform vec2 size,multi;
     uniform int mode,samples;
     uniform float amount;
     void main(){
       vec2 p=(floor(v*size)+.5)/size;
       vec3 col=texture2D(a,p).rgb;
       if(mode==0||mode==6){
         col=vec3(0.);
         for(int i=0;i<12;i++){
           if(i>=samples)break;
           vec2 cell=vec2(mod(float(i),multi.x),floor(float(i)/multi.x));
           col+=texture2D(a,p+((cell+.5)/multi-.5)/size).rgb;
         }
         col/=float(samples);
       }else if(mode==1||mode==9){
         col=mix(col,texture2D(b,p).rgb,mode==1?amount:.5);
       }else if(mode>=2&&mode<=5){
         vec2 edge=(fract(v*size)-.5)/size;
         vec3 hi=(texture2D(b,p+edge).rgb+texture2D(a,p+2.*edge).rgb)*.5;
         col=mix(col,hi,amount);
       }else if(mode==7||mode==8){
         vec2 x=vec2(1./size.x,0.),y=vec2(0.,1./size.y);
         vec3 l=texture2D(a,p-x).rgb,r=texture2D(a,p+x).rgb,d=texture2D(a,p-y).rgb,f=texture2D(a,p+y).rgb;
         vec3 avg=mode==7?.25*(l+r+d+f):.5*(length(l-r)>length(d-f)?(d+f):(l+r));
         if(max(length(l-r),length(d-f))>.04)col=mix(col,avg,amount*.72);
       }
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`,u)
   const cues={
     0:'Watch the blade edges. Subpixel color samples are averaged within each output cell.',
     1:'Blend a rendered previous pose into this one. More history leaves visible trails without reprojection.',
     6:'This coverage study averages a supersampled image. Hardware MSAA can reuse shading between covered samples.',
     9:'Rotation compensates for the previous frame’s motion. At full correction the two poses align.',
     11:'Each orange arrow connects an earlier blade-tip position to its current projection in the camera.'
   }
   function tip(i,a){
     const x=a+i*PI/2
     const v=new T.Vector3(2.24*cos(x),2.24*sin(x),.12).project(camera)
     return [(1+v.x)*400,(1-v.y)*270]
   }
   return {distance:8.4,cue:cues[id]||spec.cue,
     update(p,t){
       w=id===12?max(36,Math.round(p.width*(1-.01*p.dip*sin(t*PI/4)**2))):p.width
       h=Math.round(w*.675)
       const rate=(1+(p.steps||0))*8
       angle=.36+PI*.5*(id===13?Math.floor(t*rate)/rate:t)
       offset=id===9?.22*(1-p.strength/100):id===1?.06:.005
       root.rotation.z=angle
       const n=p.samples||1
       sub=Math.ceil(Math.sqrt(n))
       const rows=Math.ceil(n/sub)
       rt.setSize(w*sub,h*rows);u.size.value.set(w,h);u.multi.value.set(sub,rows)
       u.samples.value=n;u.amount.value=(p.strength||0)/100
     },
     render(p,t){
       if(id>=1&&id<=5||id===9){
         prev.setSize(w,h)
         root.rotation.z=angle-offset
         if(id!==9)camera.setViewOffset(w,h,.45,-.35,w,h)
         renderer.setRenderTarget(prev);renderer.render(scene,camera)
         camera.clearViewOffset();root.rotation.z=angle
       }
       if(id===10)camera.setViewOffset(w,h,(rnd(Math.floor(t*24))-.5)*u.amount.value,(rnd(22+Math.floor(t*24))-.5)*u.amount.value,w,h)
       renderer.setRenderTarget(rt);renderer.render(scene,camera)
       if(id===10)camera.clearViewOffset()
       composite.draw(renderer)
     },
     overlay(c,p){
       if(id===11)for(let i=0;i<4;i++){
         const [x,y]=tip(i,angle),[a,b]=tip(i,angle-p.length*.01)
         c.strokeStyle='#ff6535';c.lineWidth=5;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
         c.save();c.translate(x,y);c.rotate(Math.atan2(y-b,x-a));c.fillStyle='#ff6535';c.beginPath();c.moveTo(6,0);c.lineTo(-12,-10);c.lineTo(-12,10);c.fill();c.restore()
       }
       c.fillStyle='#fff4c9';c.font='600 21px Segoe UI, sans-serif';c.fillText(w+' × '+h+' grid',22,37)
     },
     dispose(){rt.dispose();prev.dispose();composite.dispose()}
   }
 })
})()
