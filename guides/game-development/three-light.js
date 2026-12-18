// A compact diffuse path tracer. Primary, secondary and shadow rays hit
// the same analytic scene. Fixed per-pixel streams keep comparisons repeatable.
;(()=>{
 function room({T,camera,renderer,section,position:id}){
   camera.position.set(0,2.52,6.35);camera.lookAt(0,1.05,0)
   camera.fov=43;camera.updateProjectionMatrix()
   const quick=section===1
   const denoise=section===4&&(id===0||id===11)
   const frame=new T.WebGLRenderTarget(480,324)
   const u={
     eye:{value:new T.Vector3()},basis:{value:new T.Matrix3()},samples:{value:8},bounces:{value:3},
     spill:{value:1},tint:{value:.75},lamp:{value:new T.Vector3()},guide:{value:1}
   }
   const quad=new T.PlaneGeometry(2,2)
   function material(fragment,uniforms){
     return new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fragment,depthTest:false,depthWrite:false})
   }
   const tracer=material(`
     varying vec2 v;
     uniform vec3 eye,lamp;
     uniform mat3 basis;
     uniform int samples,bounces;
     uniform float tint,spill,guide;
     uint seed;
     float randomFloat(){
       seed=seed*1664525u+1013904223u;
       uint q=((seed>>((seed>>28u)+4u))^seed)*277803737u;
       return float((q>>22u)^q)*(1./4294967296.);
     }
     const vec3 big=vec3(-.69,1.12,-.22),small=vec3(1.13,.64,.69);
     float ball(vec3 o,vec3 d,vec3 c,float r){
       vec3 v=o-c;
       float b=dot(v,d),k=b*b-dot(v,v)+r*r;
       if(k<=0.)return 1e4;
       float t=-b-sqrt(k);
       return t>.0006?t:1e4;
     }
     float hit(vec3 o,vec3 d,out vec3 n,out vec3 albedo){
       vec3 den=mix(vec3(-1.),vec3(1.),step(0.,d))*max(abs(d),vec3(.00001));
       vec3 t=(mix(vec3(-4.3,0.,-3.1),vec3(4.3,5.6,100.),step(0.,d))-o)/den;
       float a=ball(o,d,big,1.12),b=ball(o,d,small,.64);
       float dist=min(min(a,b),min(min(t.x,t.y),t.z));
       vec3 x=o+d*dist;
       if(dist==a){n=(x-big)/1.12;albedo=vec3(.42,.71,.67);}
       else if(dist==b){n=(x-small)/.64;albedo=vec3(.86,.235,.047);}
       else {
         vec2 uv;
         if(dist==t.y){n=vec3(0.,-sign(d.y),0.);albedo=vec3(.68,.62,.49);uv=x.xz;}
         else if(dist==t.x){n=vec3(-sign(d.x),0.,0.);albedo=d.x>0.?mix(vec3(.69),vec3(.96,.24,.055),tint):vec3(.54,.65,.76);uv=x.zy;}
         else{n=vec3(0.,0.,1.);albedo=mix(vec3(.63),vec3(.89,.29,.12),tint);uv=x.xy;}
         vec2 edge=abs(fract(uv*1.35+.5)-.5);
         albedo*=.74+.26*smoothstep(.002,.021,min(edge.x,edge.y));
       }
       return dist;
     }
     vec3 bounce(vec3 n,out float weight){
       float phi=6.2831853*randomFloat(),u=randomFloat();
       float z=randomFloat()<=guide?sqrt(u):u;
       vec3 b=normalize(cross(n,abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.)));
       weight=2.*z/max(.0001,mix(1.,2.*z,guide));
       return n*z+sqrt(1.-z*z)*(b*cos(phi)+cross(n,b)*sin(phi));
     }
     void main(){
       seed=uint(gl_FragCoord.x)+480u*uint(gl_FragCoord.y)+9u;
       vec3 view=normalize(basis*vec3((v-.5)*vec2(1.167,.788),-1.));
       vec3 N,C;
       float first=hit(eye,view,N,C);
       vec3 start=eye+first*view;
       vec3 sum=vec3(0.);
       for(int s=0;s<64;s++){
         if(s>=samples)break;
         vec3 x=start,n=N,m=C,throughput=vec3(1.);
         for(int j=0;j<=6;j++){
           vec3 ro=x+n*.001;
           vec3 toLight=lamp+vec3((randomFloat()-.5)*1.48,0.,(randomFloat()-.5)*1.15)-ro;
           float r=length(toLight);
           vec3 l=toLight/r;
           if(dot(n,l)>0.&&ball(ro,l,big,1.12)>r&&ball(ro,l,small,.64)>r){
             float spec=j==0?pow(max(0.,dot(reflect(view,n),l)),90.)*.9:0.;
             sum+=throughput*(m*dot(n,l)+vec3(spec))*vec3(18.,16.8,15.2)/max(r*r,1.);
           }
           if(j>=bounces)break;
           float weight;
           vec3 ray=bounce(n,weight);
           throughput*=weight*m*(j==0?spill:1.);
           float h=hit(ro,ray,n,m);
           if(h>30.)break;
           x=ro+ray*h;
         }
       }
       vec3 radiance=sum/float(samples);
       gl_FragColor=vec4(radiance/(radiance+.88),clamp(first*.076,0.,1.));
     }`,u)
   const filter={value:1}
   const denoiser=material(`
     varying vec2 v;
     uniform sampler2D frame;
     uniform float strength;
     void main(){
       vec4 src=texture2D(frame,v);
       vec3 col=src.rgb;
       if(strength>0.){
         float total=1.;
         for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
           vec4 c=texture2D(frame,v+vec2(float(i)/480.,float(j)/324.));
           float w=exp(-abs(c.a-src.a)*125.-float(i*i+j*j)*.16);
           col+=w*c.rgb;total+=w;
         }
         col=mix(src.rgb,col/total,strength);
       }
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`,{frame:{value:frame.texture},strength:filter})
   const screen=new T.Mesh(quad,tracer),cam=new T.Camera()
   screen.frustumCulled=false
   const cue=quick?(id===14?'Slide between neutral and terracotta walls. The shift in color on the shaded sphere comes from paths that hit those walls.':id===2?'The area light travels across the room. Follow its indirect light around the shaded sides.':'Follow the warm light from the walls into the shaded part of the large sphere. Set the bounce limit to zero to isolate direct light.'):
     denoise?'Each sample traces a light path. The depth-aware filter smooths the estimate while preserving silhouettes. Watch the tile joints for lost detail.':
     id===14?'Compare uniform and cosine-weighted hemisphere sampling. Favoring directions near the normal reduces the weight of grazing rays.':
     'Each path tests visibility to an area light, then follows diffuse bounces around the room. More samples reduce noise and cost more time.'
   return {distance:6.5,cue,
     update(p,t){
       u.lamp.value.set(quick&&id===2?2.36*Math.sin(t*Math.PI/3):-1.73,4.87,1.73)
       u.samples.value=p.samples??(id===2?5:12)
       u.bounces.value=p.depth??3;u.spill.value=(p.indirect??100)/100
       u.tint.value=(p.bleed??80)/100;u.guide.value=(p.guide??100)/100
       filter.value=denoise?p.filter/100:quick?.94:.08
     },
     render(){
       u.eye.value.copy(camera.position);u.basis.value.setFromMatrix4(camera.matrixWorld)
       screen.material=tracer;renderer.setRenderTarget(frame);renderer.render(screen,cam)
       screen.material=denoiser;renderer.setRenderTarget(null);renderer.render(screen,cam)
     },
     dispose(){frame.dispose();tracer.dispose();denoiser.dispose();quad.dispose()}
   }
 }
 register3D(1,[0,1,2,13,14],room)
 register3D(4,[0,5,10,11,14],room)
})()
