'use strict';
// Surface sampling keeps the voxel grid anchored in world space while the camera moves.
function voxelize(T,objects,size) {
  const cells=new Map(), p=new T.Vector3(), a=new T.Vector3(),b=a.clone(),c=a.clone(), tint=new T.Color();
  for(const obj of objects){
    const g=obj.geometry,pos=g.getAttribute('position'),colors=g.getAttribute('color'),ix=g.index;
    const point=(v,i)=>v.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(obj.matrixWorld);
    for(let i=0;i<(ix||pos).count;i+=3){
      point(a,i);point(b,i+1);point(c,i+2);
      tint.copy(obj.material.color);
      if(colors)tint.multiply(new T.Color().fromBufferAttribute(colors,ix?ix.getX(i):i));
      const n=Math.min(250,Math.ceil(1.7*Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))/size)||1);
      b.sub(a);c.sub(a);
      for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
        p.copy(a).addScaledVector(b,u/n).addScaledVector(c,v/n).divideScalar(size).round();
        const key=p.x+p.y*1000+p.z*1000000;
        if(!cells.has(key))cells.set(key,[p.clone().multiplyScalar(size),tint.clone()]);
      }
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(size,size,size),new T.MeshStandardMaterial(),cells.size);
  let i=0;
  for(const [center,color] of cells.values()){
    mesh.setMatrixAt(i,new T.Matrix4().setPosition(center));
    mesh.setColorAt(i++,color);
  }
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
function makeStudio(canvas,small=false){
  const T=THREE;
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)throw Error('WebGL 2 is unavailable. Enable graphics acceleration or try another browser.');
  const r=new T.WebGLRenderer({canvas,context:gl,alpha:false});
  const w=canvas.width,h=canvas.height;
  r.setSize(w,h,false);
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),world=buildCoast(T,scene),cam=new T.PerspectiveCamera(world.fov,w/h,.1,220);
  const sun=new T.DirectionalLight(0xffefd9,2.4),fill=new T.HemisphereLight(0xfff6ee,0x8296ac,1.65);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(small?512:1536);
  Object.assign(sun.shadow.camera,{left:-world.span,right:world.span,top:world.span,bottom:-world.span,near:.1,far:90});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.018;
  scene.add(sun,fill);scene.updateMatrixWorld(true);
  const target=new T.Vector3(...world.target);
  const offset=new T.Spherical().setFromVector3(new T.Vector3(...world.eye).sub(target));
  const objects=[],blocks=[],cache=new Map();
  scene.traverse(o=>{
    if(o.isMesh&&o.userData.voxel)blocks.push(o);
    if(o.isMesh&&o.material.isMeshStandardMaterial)objects.push([o,o.material,{}]);
  });
  const targets=[],programs=new Map();
  function buffer(i){
    if(!targets[i]){
      const rt=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),minFilter:T.LinearMipMapLinearFilter,generateMipmaps:true});
      rt.texture.generateMipmaps=true;
      targets[i]={rt};
    }
    return targets[i];
  }
  function override(m,mode){
    let config={side:m.side,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,fog:m.fog};
    if(mode==='normal')return new T.MeshNormalMaterial({...config,flatShading:true});
    if(mode==='clay')return new T.MeshStandardMaterial({...config,color:0xe9ddd0,roughness:.89});
    if(mode==='gold')return new T.MeshStandardMaterial({...config,color:0xd9a45b,roughness:.24,metalness:.56});
    if(mode==='unlit')return new T.MeshBasicMaterial({...config,color:m.color,vertexColors:m.vertexColors});
    const copy=m.clone();
    if(mode==='facets')copy.flatShading=true;
    if(mode==='plastic'){copy.roughness=.16;copy.metalness=.05;copy.flatShading=false}
    if(mode==='snap'){
      copy.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec2 g=vec2(160.,103.);gl_Position.xy=floor(gl_Position.xy/gl_Position.w*g+.5)/g*gl_Position.w;');
      };
    }
    return copy;
  }
  const quad=new T.Mesh(new T.PlaneGeometry(2,2)),screen=new T.Camera();quad.frustumCulled=false;
  r.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(vs)||gl.getProgramInfoLog(p))};
  function program(style){
    if(programs.has(style.id))return programs.get(style.id);
    const mat=new T.ShaderMaterial({
      depthTest:false,depthWrite:false,
      uniforms:{frame:{value:null},zmap:{value:null},res:{value:new T.Vector2(w,h)},px:{value:new T.Vector2(1/w,1/h)},tuning:{value:new T.Vector3()},amount:{value:1}},
      vertexShader:'varying vec2 coord;void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`
      uniform sampler2D frame,zmap;
      uniform vec2 res,px;
      uniform vec3 tuning;
      uniform float amount;
      varying vec2 coord;
      vec3 soft(vec2 p,float lod){vec3 a=textureLod(frame,p,max(lod,0.)).rgb;return mix(12.92*a,1.055*pow(max(a,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),a));}
      vec3 src(vec2 p){return soft(p,0.);}
      float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      float depthAt(vec2 p){return 22./(220.-texture2D(zmap,p).r*219.9);}
      float edge(vec2 p,float width){
        vec2 x=vec2(px.x*width,0),y=vec2(0,px.y*width);
        float a=abs(lum(src(p+x))-lum(src(p-x)))+abs(lum(src(p+y))-lum(src(p-y)));
        float b=abs(depthAt(p+x)-depthAt(p-x))+abs(depthAt(p+y)-depthAt(p-y));
        return smoothstep(.055,.48,a+b*.26);
      }
      ${style.prelude}
      vec3 style(vec2 uv,vec3 c,vec3 k){${style.body}}
      void main(){vec3 c=src(coord);vec3 col=style(coord,c,tuning);gl_FragColor=vec4(mix(c,clamp(col,0.,1.),amount),1.);}
      `
    });
    programs.set(style.id,mat);return mat;
  }
  let modeNow='',lastTick=-1;
  function geometry(take,time,view,index){
    const {mode,values}=take;
    const sizeIndex=mode==='voxel'?Math.round(values[0]*.1):0;
    const key=[mode,sizeIndex,time,...view].join('/');
    const known=targets.find(s=>s.key===key);
    if(known)return known.rt;
    const slot=buffer(index);
    const [yaw,pitch,zoom,light]=view;
    cam.position.setFromSpherical(new T.Spherical(offset.radius/zoom,offset.phi-pitch,offset.theta+yaw)).add(target);
    cam.lookAt(target);
    sun.position.fromArray(world.sun).applyAxisAngle(new T.Vector3(0,1,0),light*Math.PI/180);
    if(time!==lastTick){world.update(time);lastTick=time}
    if(modeNow!==mode+sizeIndex){
      for(const [mesh,m,mats] of objects)mesh.material=mode==='base'||mode==='voxel'?m:(mats[mode]??=override(m,mode));
      for(const mesh of blocks)mesh.visible=mode!=='voxel';
      for(const mesh of cache.values())mesh.visible=false;
      if(mode==='voxel'){
        if(!cache.has(sizeIndex)){
          const proxy=voxelize(T,blocks,.095+.026*sizeIndex);
          scene.add(proxy);cache.set(sizeIndex,proxy);
        }
        cache.get(sizeIndex).visible=true;
      }
      modeNow=mode+sizeIndex;
    }
    r.setRenderTarget(slot.rt);r.render(scene,cam);r.setRenderTarget(null);
    slot.key=key;
    return slot.rt;
  }
  function draw(take,time,view,i,x,width){
    if(width<=0)return;
    const rt=geometry(take,time,view,i);
    const mat=program(take),u=mat.uniforms;
    u.frame.value=rt.texture;u.zmap.value=rt.depthTexture;u.tuning.value.fromArray(take.values).multiplyScalar(.01);
    u.amount.value=take.strength/100;
    quad.material=mat;
    r.setScissor(x,0,width,h);r.setScissorTest(true);
    try{r.render(quad,screen)}finally{r.setScissorTest(false)}
  }
  return function render(current,time,view,before=null,split=.5){
    const cut=before?Math.round(split*w):0;
    draw(current,time,view,0,cut,w-cut);
    if(before)draw(before,time,view,1,0,cut);
  };
}
