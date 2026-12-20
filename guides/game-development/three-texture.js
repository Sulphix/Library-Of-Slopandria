// Sample a real texture on one rotating panel. Explicit UV math makes filter
// changes independent of the driver's automatic choice of anisotropy.
;(()=>{
 const vertexShader=`
 varying vec2 uv0;
 void main(){
   uv0=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
 const fragmentShader=`
 varying vec2 uv0;
 uniform sampler2D decal;
 uniform vec3 mapU,mapV;
 uniform vec2 pivot;
 uniform float mip,bias,heightScale,flipY,lightAngle,amount,contrast;
 uniform int mode,steps,wrapMode,channel;
 uniform bool pointSample,separateMask;
 void main(){
   vec2 st=vec2(dot(mapU,vec3(uv0,1.)),dot(mapV,vec3(uv0,1.)));
   vec3 rgb;
   if(mode==15){
     vec2 e=uv0-.5;
     float radius=length(e),diff=radius-.324;
     float slope=exp(-diff*diff/.0007)*heightScale;
     vec3 normal=normalize(vec3(e*vec2(1.,flipY)*slope/max(radius,.001),1.));
     vec3 incoming=vec3(cos(lightAngle),sin(lightAngle),.45);
     float intensity=max(0.,dot(normal,incoming));
     rgb=vec3(209.,110.,55.)/255.*(.36+.84*intensity)+vec3(radius<.33?25./255.:0.);
   }else if(pointSample){
     vec2 a=fract(st);
     if(wrapMode==1)a=1.-abs(mod(st,2.)-1.);
     if(wrapMode>=2)a=clamp(st,0.,1.);
     ivec2 n=textureSize(decal,0);
     rgb=texelFetch(decal,min(ivec2(a*vec2(n)),n-1),0).rgb;
     if(wrapMode==3&&any(notEqual(a,st)))rgb=vec3(21.,52.,68.)/255.;
   }else if(mode==12||mode==13){
     vec2 n=vec2(textureSize(decal,0));
     vec2 ax=dFdx(st),ay=dFdy(st);
     float lx=length(n*ax),ly=length(n*ay);
     vec2 major=lx>=ly?ax:ay;
     float longer=max(lx,ly),shorter=min(lx,ly);
     float count=clamp(ceil(longer/max(shorter,1.)),1.,float(steps));
     float level=max(0.,log2(max(longer/count,shorter))+bias);
     rgb=vec3(0.);
     for(int i=0;i<12;i++){
       if(float(i)>=count)break;
       rgb+=textureLod(decal,st+major*((float(i)+.5)/count-.5),level).rgb/count;
     }
   }else rgb=textureLod(decal,st,mip).rgb;
   if(mode==2){
     vec2 d=abs(uv0-pivot);
     if((d.x<.004&&d.y<.047)||(d.y<.004&&d.x<.047))rgb=vec3(.08);
   }
   if(mode==4){
     vec2 q=separateMask?uv0:fract(st);
     if(abs(q.y-.47*q.x-.25)<.094)rgb*=.43;
   }
   if(mode==16)rgb=mix(vec3(22.,46.,58.)/255.,rgb,amount);
   if(mode==17)rgb=vec3((rgb[channel]-.5)*contrast+.5);
   gl_FragColor=vec4(clamp(rgb,0.,1.),1.);
 }`
 const rows=engineLab.sectionData.find(s=>s.section===19).rows
 register3D(19,rows.map(r=>r.position),ctx=>{
   const {T,scene,spec}=ctx
   const {box,disc,drum,group,distance,ink,steel,cream,gold,sea}=engineStage(ctx,{eye:[0,2.77,9.25],target:[0,2.52,0]})
   const stand=group(0,2.8,0)
   drum(ink,0,.085,0,1.4,.15);drum(gold,0,.175,0,1.25,.04)
   drum(steel,0,-1.57,-.39,.17,2.24,stand)
   box(steel,0,-.55,-.25,.78,.42,.3,stand)
   for(const x of [-4.3,4.3]){
     box(ink,x,.3,-1.7,.3,.6,1.65)
     box(gold,x,.63,-1.7,.32,.08,1.68)
     box(sea,x,1.92,-1.7,.2,2.58,.22)
     box(cream,x,3.2,-1.7,.23,.14,.245)
     for(let i=0;i<9;i++)box(cream,x,1+i*.24,-1.57,.14,.022,.03)
   }
   const frame=group(0,0,0,stand)
   box(ink,0,0,-.14,1.10,1.10,.18,frame)
   box(gold,0,0,-.04,1.061,1.061,.065,frame)
   box(steel,0,0,-.014,1.02,1.02,.024,frame)
   for(const x of [-.516,.516])for(const y of [-.516,.516]){
     disc(ink,x,y,0,.0105,.015,frame)
     box(cream,x,y,.008,.014,.002,.003,frame).rotation.z=.62
   }
   let state,cached,cacheId
   const uniforms={}
   for(const name of ['decal','mapU','mapV','pivot','mip','bias','heightScale','flipY','lightAngle',
     'amount','contrast','mode','steps','wrapMode','channel','pointSample','separateMask'])uniforms[name]={value:null}
   const shader=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
   const face=new T.Mesh(new T.PlaneGeometry(1,1),shader)
   frame.add(face)
   return {
     distance,
     update(p){
       const s=state=textureBench.layout(spec.key,p)
       const key=s.n+'-'+s.gutter
       if(cacheId!==key){
         cached?.dispose()
         cached=new T.DataTexture(textureBench.texture(s),s.n,s.n,T.RGBAFormat)
         cached.wrapS=cached.wrapT=T.RepeatWrapping
         cached.minFilter=T.LinearMipmapLinearFilter;cached.magFilter=T.LinearFilter
         cached.generateMipmaps=true;cached.needsUpdate=true
         cacheId=key
       }
       stand.rotation.y=s.angle;frame.scale.set(s.w,s.w,1)
       const u={decal:cached,mapU:[s.ax,s.bx,s.tx],mapV:[s.ay,s.by,s.ty],pivot:[s.x,s.y],
         mip:s.level,bias:s.bias,heightScale:s.height,flipY:s.sign,lightAngle:s.light,amount:s.mask,
         contrast:s.contrast,mode:s.code,steps:s.taps,wrapMode:s.wrap,channel:s.channel,
         pointSample:!!s.point,separateMask:!!s.second}
       for(const key in u)uniforms[key].value=u[key]
     },
     overlay(c){engineLab.hud(c,...textureBench.info(state))}
   }
 })
})()
