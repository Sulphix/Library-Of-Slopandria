// Resolve intersections with circular panes along the viewing ray. This keeps
// layer order under direct control without tying the experiment to the GPU's
// render queue or requiring support for simultaneous blend targets.
;(()=>{
 const vertexShader=`
 varying vec3 worldPos;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   worldPos=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`
 const fragmentShader=`
 varying vec3 worldPos;
 uniform int code,panes,passes;
 uniform float alpha,spacing,spread,angle,shift,weight,radius,ramp,grain,cut;
 uniform bool enabled;
 const vec3 orange=vec3(1.,.27,.11),blue=vec3(.035,.64,.98),amber=vec3(1.,.74,.15);
 const int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
 vec3 displayCode(vec3 x){
   x=clamp(x,0.,1.);
   return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
 }
 float noiseAt(ivec2 cell){
   uint n=uint(cell.x)+uint(cell.y)*15823u;
   n=(n^(n>>16))*0x7feb352du;
   n=(n^(n>>15))*0x846ca68bu;
   return float(n^(n>>16))/4294967296.;
 }
 vec4 maskAt(vec2 xy){
   float d=distance(xy,vec2(shift,0.));
   if(code==11){
     vec3 value=vec3(d<radius?alpha:0.);
     return vec4(enabled?displayCode(value):value,1.);
   }
   float a=ramp>0.?clamp(.5+(radius-d)/ramp,0.,1.):(d<radius?1.:0.);
   if(a<=0.)discard;
   ivec2 cell=ivec2(floor(gl_FragCoord.xy/grain));
   float threshold=cut;
   if(code==7)threshold=noiseAt(cell);
   if(code==8)threshold=(float(bayer[(cell.y%4)*4+cell.x%4])+.5)/16.;
   if(code<9){
     if(a*alpha<threshold)discard;
     return vec4(orange,1.);
   }
   vec3 base=code==10?vec3(.52,.055,.86):vec3(0.);
   return vec4(enabled?amber:mix(base,amber,a),a);
 }
 void main(){
   const vec3 center=vec3(0.,2.85,0.);
   vec3 ray=normalize(worldPos-cameraPosition),origin=cameraPosition-center;
   vec2 xy=origin.xy-ray.xy*origin.z/ray.z;
   if(code>=11&&(abs(xy.x)>4.||abs(xy.y)>2.47))discard;
   if(code>=6&&code<=11){gl_FragColor=maskAt(xy);return;}
   int count=0;
   float t[7];
   vec3 colors[7];
   for(int i=0;i<7;i++){
     if(i>=panes)break;
     float cx=i==0?-spacing*.5:spacing*.5,cy=0.,a=0.,z=.48-float(i)*.96;
     if(code==3){
       cx=panes==1?0.:(float(i)/float(panes-1)-.5)*spread;
       z=.72-float(i)*.24;
     }else if(angle>0.){
       cx=0.;cy=i==2?-.58:0.;a=i==2?0.:i==1?angle:-angle;
       z=i==2?-2.:0.;
     }
     vec3 c=vec3(cx,cy,z),normal=vec3(-sin(a),0.,cos(a));
     float den=dot(ray,normal);
     if(abs(den)<.00001)continue;
     float hit=dot(c-origin,normal)/den;
     vec3 local=origin+ray*hit-c;
     if(hit<0.||length(local)>1.9)continue;
     t[count]=hit;
     colors[count]=code==3||i==2?amber:i==1?blue:orange;
     count++;
   }
   if(count==0){
     if(code==12){gl_FragColor=vec4(0.,0.,0.,1.);return;}
     discard;
   }
   vec3 sum=vec3(0.);
   float transmission=1.;
   if(code==5){
     float weights=0.;
     for(int i=0;i<7;i++){
       if(i>=count)break;
       float w=alpha*exp((length(origin)-t[i])*weight);
       weights+=w;
       sum+=colors[i]*w;
       transmission*=1.-alpha;
     }
     gl_FragColor=vec4(sum/max(weights,1e-8),1.-transmission);
     return;
   }
   // Front-to-back compositing. A reverse visit represents submitting the
   // near surface first with ordinary source-over blending.
   for(int k=0;k<7;k++){
     if(k>=count||(code==4&&k>=passes)||(code==1&&enabled&&k>0))break;
     int pick=k;
     if(code==4||(code==2&&enabled)){
       float closest=1e5;
       for(int i=0;i<7;i++){
         if(i>=count)break;
         if(t[i]<closest){closest=t[i];pick=i;}
       }
       t[pick]=1e6;
     }else if((code==0||code==1)&&!enabled)pick=count-1-k;
     sum+=colors[pick]*alpha*transmission;
     if(code!=12||!enabled)transmission*=1.-alpha;
   }
   if(code==12)gl_FragColor=vec4(displayCode(sum),1.);
   else gl_FragColor=vec4(sum/(1.-transmission),1.-transmission);
 }`
 register3D(21,blendBench.orderNames.map((_,i)=>i),ctx=>{
   const {T,scene,spec}=ctx
   const {distance,ink,steel,cream,porcelain,coral,gold,sea,box,orb,group,mesh}=
     engineStage(ctx,{eye:[0,2.85,9.5],target:[0,2.85,0],wall:false,sky:0xb1d6d3})
   // A miniature harbor provides dark windows and pale landmarks behind the
   // panes. Shadows and perspective still change under camera orbit.
   const wall=new T.MeshBasicMaterial({color:0xb5ddd9})
   box(wall,0,4.35,-4.25,18,10,.1).castShadow=false
   orb(new T.MeshBasicMaterial({color:0xffe6a2}),2.3,4.62,-3.96,1.1)
   for(let i=-6;i<=6;i++){
     const x=i*1.25,z=-3.48+((i+7)%3)*.17,h=1.55+((i+7)*7%11)*.19
     const color=[sea,cream,steel,porcelain][(i+8)%4]
     box(color,x,h/2,z,1.04,h,.65)
     box(ink,x,h+.065,z,1.16,.13,.79)
     for(let j=0;j<2;j++)for(let y=.46;y<h-.24;y+=.62)
       box((i+j)%3===0?gold:ink,x+(j-.5)*.49,y,z+.335,.27,.39,.07).castShadow=false
   }
   for(const x of [-4.25,4.25]){
     box(ink,x,1.53,-.85,.16,3.06,.22)
     box(gold,x,3.14,-.85,.19,.16,.25)
     box(coral,x,2.66,-.85,.17,.22,.23)
   }
   const uniforms={}
   for(const key of ['code','panes','passes','alpha','spacing','spread','angle','shift','weight','radius','ramp','grain','cut','enabled']){
     uniforms[key]={value:0}
   }
   const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthWrite:false})
   // Every pane fits inside the proxy. Its front raster supplies one ray per
   // sample, then only the intersections with the actual filters contribute.
   const volume=new T.Mesh(new T.BoxGeometry(9.4,5.48,4.5),material)
   volume.position.set(0,2.85,0);scene.add(volume)
   return {
     distance,
     update(p){
       const state=blendBench.layout(spec.key,p)
       for(const key of Object.keys(uniforms))uniforms[key].value=state[key]
     },
     overlay(c,p){blendBench.caption(c,spec.key,p)}
   }
 })
})()
