// Original body buck. Section curves are swept along the car length and shaded in 3D.
(() => {
  const g=window.guide;
  // Still design studies are driven directly by the controls. Comparisons with
  // a moving study keep their playback tools, even if the After view is static.
  g.motion=s=>!['Body language','Front-end identity','Body sections in 3D'].includes(s.group);
  function turntable(state){
    if(state.before)return {update(){state.modelKey=null}};
    const cv=state.canvas,events=new AbortController(),signal=events.signal;
    let drag;
    cv.classList.add('turntable');
    cv.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag={angle:state.values[0],x:e.clientX};
      cv.setPointerCapture(e.pointerId);
    },{signal});
    cv.addEventListener('pointermove',e=>{
      if(!drag||!cv.hasPointerCapture(e.pointerId))return;
      const a=drag.angle+(e.clientX-drag.x)*220/cv.clientWidth;
      const angle=Math.max(0,Math.min(180,5*Math.round(a/5)));
      if(state.values[0]===angle)return;
      const control=document.getElementById('slider0');
      control.value=angle;
      control.dispatchEvent(new Event('input',{bubbles:true}));
    },{signal});
    cv.addEventListener('lostpointercapture',()=>drag=null,{signal});
    return {
      update(){state.modelKey=null},
      dispose(){events.abort();cv.classList.remove('turntable')}
    };
  }
  g.add({
    group:'Body sections in 3D',
    controls:['View angle/0 180 5/°/0° faces the front, 90° shows the side and 180° looks from the rear.',
      'Glass inset/0 36/ cm/Roof edge inset per side relative to the window base.',
      'Shoulder rounding/1 20/ cm','Roof height/135 175/ cm','Body finish/Clay,Copper,Midnight'],
    links:[['Car Design News · Automotive design glossary','https://www.cardesignnews.com/designers/a-is-fora-comprehensive-glossary-of-automotive-design-terms/506932'],
      ['Car Design News · Sculpting body surfaces','https://www.cardesignnews.com/designers/derek-jenkins-on-the-art-of-automotive-surfacingnbsp/2707455']],
    heading:'A section tells a different story from a profile',
    evidence:'The same original 3D study is viewed through an orthographic camera. Glass inset changes the inward slope above the beltline. Shoulder rounding changes the turn from upper surface to door side. The body is a stylized surface study, with fixed chassis and no interior package, crash structure or flow solver.',
    experiment:'Set the view to the rear and change only glass inset. Then rotate toward a three-quarter view and compare the width of the shoulder highlight under the fixed light.',
    rows:[
      ['tumblehome','Tumblehome',[145,27,9,147,1],
        'Inward-sloping side glass narrows the roof relative to the beltline. The shoulders become more visible in an end view.',
        'A strong taper can compete with headroom. The surface model does not certify passenger space.',
        'Rotate from side to rear and compare how much roof width is lost at each edge.',
        'Design a compact vehicle with inward glass slope. Keep track width and wheelbase constant. Check shoulder exposure from the rear.','tumblehome greenhouse inward glass side window cabin 3D'],
      ['shoulder','Shoulder and highlight',[60,16,3,147,1],
        'A tight turn in the surface creates a narrow light transition. A broader radius spreads that transition over more of the door.',
        'A painted stripe cannot reproduce a moving highlight. A dark finish may hide subtle curvature in flat lighting.',
        'Move the angle through a three-quarter view, then soften the shoulder and compare again.',
        'Make the shoulder readable through curvature. Preserve the beltline height and verify the highlight at two camera angles.','automotive surface character crease highlight 3D'],
      ['roofline','Roofline and glass volume',[100,12,15,168,0],
        'Raising the roof above a fixed beltline adds visible glass area and changes the balance between cabin and body.',
        'An exterior volume says little about seating clearance without floor, seat and trim geometry.',
        'Compare side and front views while holding the lower body fixed.',
        'Raise the roof without scaling the wheels or doors. Check the glass-to-body ratio from side and front.','3D silhouette MPV proportion roof cabin']
    ],
    tools:turntable,
    render(k,s,[angle,inset,round,roof,paint],_,state){
      const key=[angle,inset,round,roof,paint].join(',');
      if(state.modelKey===key)return;
      state.modelKey=key;
      const engine=renderer();
      k.head(s.title,engine?(engine.software?'CPU · ':'')+'Drag to rotate · '+angle+'°':'Cross section','#e6eeed');
      if(engine){
        const T=window.THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-3.02,3.02,1.48,-1.48,.01,50);
        camera.position.set(-7*Math.cos(angle*Math.PI/180),2.72,7*Math.sin(angle*Math.PI/180));
        camera.lookAt(0,.77,0);
        const shell=new T.MeshPhongMaterial({color:[0xbfb099,0xc35627,0x184758][paint],specular:paint?0x907b66:0x373432,shininess:paint?45:12,side:T.DoubleSide});
        const dark=new T.MeshPhongMaterial({color:0x132029,side:T.DoubleSide});
        const tire=new T.MeshPhongMaterial({color:0x151b20,specular:0x111111});
        const rim=new T.MeshPhongMaterial({color:0xaab8bc,shininess:65});
        const glass=new T.MeshPhongMaterial({color:0x203949,specular:0xb4e3ed,shininess:18,side:T.DoubleSide});
        const lamp=new T.MeshBasicMaterial({color:0xfff0cc}),tail=new T.MeshBasicMaterial({color:0xb32720});
        function model(geometry,material,x=0,y=0,z=0){
          const m=new T.Mesh(geometry,material);
          scene.add(m);m.position.set(x,y,z);return m;
        }
        function block(w,h,d,x,y,z,mat){
          return model(new T.BoxGeometry(w,h,d),mat,x,y,z);
        }
        function tube(r,d,x,y,z,mat){
          const m=model(new T.CylinderGeometry(r,r,d,48),mat,x,y,z);m.rotation.x=Math.PI/2;
        }
        // Neighboring sections share vertices within each strip. Materials split at the seals.
        function strip(segments,across,point,mat){
          const verts=[],indices=[];
          for(let i=0;i<=segments;i++){
            for(let j=0;j<=across;j++){
              verts.push(...point(i/segments,j/across));
              if(i<segments&&j<across){
                const m=i*(across+1)+j;
                indices.push(m,m+1,m+across+1,m+1,m+across+2,m+across+1);
              }
            }
          }
          const geom=new T.BufferGeometry();
          geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setIndex(indices);geom.computeVertexNormals();
          model(geom,mat);
        }
        const span=x=>.967-.128*(Math.abs(x)/2.27)**6+.035*Math.exp(-((Math.abs(x)-1.4)**2)/.14);
        const deck=x=>1.055+.045*x-.076*(Math.abs(x)/2.27)**5;
        const radius=round/100;
        const low=x=>{
          const dx=Math.abs(Math.abs(x)-1.4);
          return dx<.453?.416+Math.sqrt(.453**2-dx**2):.234;
        };
        strip(40,18,(u,v)=>{
          const x=-2.27+4.54*u,z=(2*v-1)*(span(x)-radius);
          return [x,deck(x)+.032*Math.sin(Math.PI*v),z];
        },shell);
        for(const side of [-1,1]){
          strip(128,12,(u,v)=>{
            const x=-2.27+4.54*u,t=v*Math.PI/2;
            const r=Math.min(radius,deck(x)-low(x)-.02);
            return [x,deck(x)-r*(1-Math.cos(t)),side*(span(x)-radius*(1-Math.sin(t)))];
          },shell);
          strip(180,12,(u,v)=>{
            const x=-2.27+4.54*u,base=low(x),h=Math.max(deck(x)-radius,base+.02);
            return [x,h+(base-h)*v,side*(span(x)-.07*v**2+.016*Math.sin(v*Math.PI))];
          },shell);
          block(2.1,.082,.08,0,.248,side*.903,dark);
          for(const pos of [-1.4,1.4]){
            tube(.448,.3,pos,.417,side*.75,dark);
            tube(.411,.23,pos,.417,side*.866,tire);
            tube(.292,.022,pos,.417,side*.986,rim);
            tube(.258,.023,pos,.417,side*1.001,dark);
            tube(.066,.03,pos,.417,side*1.032,rim);
            for(let j=0;j<10;j++){
              const a=j*Math.PI*.2;
              block(.026,.22,.025,pos+.157*Math.sin(a),.417+.157*Math.cos(a),side*1.018,rim).rotation.z=-a;
            }
          }
          block(.2,.026,.027,.29,deck(.29)-Math.max(.115,radius+.036),side*.967,rim);
        }
        for(const end of [-1,1]){
          const x=end*2.27;
          const high=deck(x);
          // Match the crowned hood and the rolled shoulders all the way around
          // the end panel, including the limits of the rounding control.
          strip(18,3,(u,v)=>[x,high+.032*Math.sin(Math.PI*u)-v*(.25+.032*Math.sin(Math.PI*u)),(2*u-1)*(span(x)-radius)],shell);
          for(const side of [-1,1])strip(12,3,(u,v)=>{
            const t=u*Math.PI/2,y=high-radius*(1-Math.cos(t));
            return [x,y*(1-v)+v*(high-.25),side*(span(x)-radius*(1-Math.sin(t)))];
          },shell);
          block(.14,high-.47,2*span(x)-.084,x-end*.067,(high+.01)/2,0,shell);
          block(.16,.155,1.57,x-end*.055,.31,0,dark);
          block(.036,.16,1.59,x+end*.015,high-.195,0,dark);
          for(const z of [-.54,.54])block(.044,.067,.44,x+end*.039,high-.195,z,end<0?lamp:tail);
        }
        // Glass, pillars and roof are independent surfaces rather than a texture.
        const top=roof/100,baseWidth=.787,upper=baseWidth-inset/100;
        const p=(u,v)=>{
          const x=-1.24+2.86*u+v*(.86-1.42*u);
          return [x,(deck(x)+.012)*(1-v)+v*(top-.04),baseWidth-v*inset/100-.022*Math.cos(2*Math.PI*u)];
        };
        for(const sign of [-1,1]){
          strip(28,5,(u,v)=>{const [x,y,z]=p(u,v);return [x,y,z*sign]},glass);
          for(const mid of [.019,.52,.954]){
            const w=mid>.9?.046:.019;
            strip(3,5,(u,v)=>{const [x,y,z]=p(mid+(u*2-1)*w,v);return [x,y,(z+.009)*sign]},mid===.52?dark:shell);
          }
          strip(10,12,(v,j)=>{
            const [x,y,z]=p(sign===1?1:0,v);
            return [x+.05*sign*Math.sin(Math.PI*j),y,z*(2*j-1)];
          },glass);
        }
        strip(28,12,(u,v)=>{const [x,y,z]=p(u,1);return [x+.05*(u*2-1)*Math.sin(Math.PI*v),y+.035*Math.sin(Math.PI*v),z*(2*v-1)]},shell);
        block(1.48,.048,2*upper-.036,.34,top-.041,0,shell);
        scene.add(new T.HemisphereLight(0xfffcf8,0x485764,1.2));
        for(const [x,y,z,n] of [[-2,5,4,1.45],[3,2,-3,1.35],[-2,1,-1,.38]]){
          const l=new T.DirectionalLight(0xffffff,n);l.position.set(x,y,z);scene.add(l);
        }
        // A contact shadow keeps the axles readable on the neutral stage.
        const shadow=k.c.createRadialGradient(360,315,12,360,315,280);
        shadow.addColorStop(0,'#1d334d65');shadow.addColorStop(1,'#1d334d00');
        k.oval(360,317,275,44,shadow);
        engine.render(scene,camera);
        k.c.drawImage(engine.domElement,0,49,720,353);
        for(const m of scene.children)if(m.isMesh)m.geometry.dispose();
        for(const mat of [shell,dark,tire,rim,glass,lamp,tail])mat.dispose();
      }else{
        // A labelled section still explains the proportions if WebGL is unavailable.
        const w=137-inset*1.6,h=roof*1.72;
        k.box(190,201,340,143,['#bfb099','#c35627','#184758'][paint],round*2);
        k.path(`M223 201 L${360-w} ${356-h} H${360+w} L497 201Z`,'#264452');
        k.word('Section only · 3D unavailable',360,382,17,k.ink,600,'center');
      }
      k.foot('Roof  '+roof+' cm · inset  '+inset+' cm','Shoulder  '+round+' cm');
    }
  });
  let engine;
  function renderer(){
    if(engine!==undefined)return engine;
    try{
      const T=window.THREE;
      engine=new T.WebGLRenderer({alpha:true,antialias:true});
      engine.setSize(1240,608,false);
      engine.outputColorSpace=T.SRGBColorSpace;
    }catch{engine=window.THREE?software(window.THREE):null}
    return engine;
  }
  // A small depth buffer keeps the same mesh and camera usable when WebGL is
  // disabled. Only this study's orthographic projection and opaque meshes are needed.
  function software(T){
    const W=1100,H=540;
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const context=canvas.getContext('2d'),image=context.createImageData(W,H);
    const depth=new Float32Array(W*H),pixels=image.data;
    const pt=new T.Vector3(),n=new T.Vector3(),rgb=new T.Color();
    const vp=new T.Matrix4(),matrix=new T.Matrix4(),normal=new T.Matrix3();
    function triangle(v,a,b,c){
      const x=v[a],y=v[a+1],x1=v[b]-x,y1=v[b+1]-y,x2=v[c]-x,y2=v[c+1]-y;
      const area=x1*y2-y1*x2;
      if(Math.abs(area)<1e-6)return;
      const minX=Math.max(0,Math.ceil(Math.min(x,v[b],v[c]))),maxX=Math.min(W-1,Math.floor(Math.max(x,v[b],v[c])));
      const minY=Math.max(0,Math.ceil(Math.min(y,v[b+1],v[c+1]))),maxY=Math.min(H-1,Math.floor(Math.max(y,v[b+1],v[c+1])));
      for(let j=minY;j<=maxY;j++)for(let i=minX;i<=maxX;i++){
        const s=((i-x)*y2-(j-y)*x2)/area,t=((j-y)*x1-(i-x)*y1)/area,r=1-s-t;
        if(s<-.00001||t<-.00001||r<-.00001)continue;
        const z=r*v[a+2]+s*v[b+2]+t*v[c+2],idx=j*W+i;
        if(z>=depth[idx])continue;
        depth[idx]=z;
        for(let l=0;l<3;l++)pixels[4*idx+l]=255*(r*v[a+3+l]+s*v[b+3+l]+t*v[c+3+l]);
        pixels[4*idx+3]=255;
      }
    }
    function render(scene,camera){
      scene.updateMatrixWorld();camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      depth.fill(Infinity);pixels.fill(0);
      const view=camera.getWorldDirection(new T.Vector3()).negate();
      const lights=scene.children.filter(m=>m.isDirectionalLight).map(l=>{
        const dir=l.position.clone().normalize();
        return {dir,half:dir.clone().add(view).normalize(),strength:l.intensity};
      });
      for(const m of scene.children){
        if(!m.isMesh)continue;
        const geom=m.geometry,mat=m.material,p=geom.attributes.position,ns=geom.attributes.normal;
        const v=new Float32Array(p.count*6);
        matrix.multiplyMatrices(vp,m.matrixWorld);normal.getNormalMatrix(m.matrixWorld);
        for(let i=0;i<p.count;i++){
          pt.fromBufferAttribute(p,i).applyMatrix4(matrix);
          const j=i*6;
          v[j]=(1+pt.x)*W/2-.5;v[j+1]=(1-pt.y)*H/2-.5;v[j+2]=pt.z;
          rgb.copy(mat.color);
          if(!mat.isMeshBasicMaterial){
            n.fromBufferAttribute(ns,i).applyNormalMatrix(normal);
            if(mat.side===T.DoubleSide&&n.dot(view)<0)n.negate();
            let shade=.27+.16*n.y,spec=0;
            for(const light of lights){
              shade+=.5*light.strength*Math.max(0,n.dot(light.dir));
              spec+=.6*light.strength*Math.max(0,n.dot(light.half))**mat.shininess;
            }
            rgb.multiplyScalar(shade);
            rgb.r+=spec*mat.specular.r;rgb.g+=spec*mat.specular.g;rgb.b+=spec*mat.specular.b;
          }
          rgb.convertLinearToSRGB();
          v[j+3]=rgb.r;v[j+4]=rgb.g;v[j+5]=rgb.b;
        }
        const idx=geom.index.array;
        for(let j=0;j<idx.length;j+=3)triangle(v,6*idx[j],6*idx[j+1],6*idx[j+2]);
      }
      context.putImageData(image,0,0);
    }
    return {domElement:canvas,render,software:true};
  }
  g.focusPairs([['tumblehome','roofline',[1],'Change only the glass inset','Study the width of the roof at the same camera angle and roof height.']]);
  g.keywords([
    ["stance greenhouse beltline","automotive design language car body styling proportions silhouette transport"],
    ["strut wishbone solid-axle","suspension layouts wheel geometry linkage types"],
    ["fwd rwd awd","drivetrain configurations car powertrain torque split layout"],
    ["drag cda power","aerodynamics wind resistance vehicle pressure frontal area air drag"],
    ["tumblehome shoulder roofline","automotive design language 3d exterior car surfacing"]
  ],{
    'stance':'automotive design language',
    'strut':'suspension layouts',
    'drag':'aerodynamics',
    'fwd':'drivetrain configurations'
  });
  g.questions([
    ["stance","Why do two cars of the same length look so different?"],
    ["solid-axle","What connects the wheels when one hits a bump?"],
    ["power","Why does going faster need so much more power?"],
    ["awd","How much torque reaches each axle?"],
    ["lamp-graphic","How do I make the car recognizable at night?"],
    ["underdamped","Why does the car keep bouncing after a bump?"],
    ["aero-balance","Which end gains more load at speed?"],
    ["differential","Why do the outside wheels turn faster in a corner?"],
    ["gear-reduction","What do I gain by trading speed for torque?"],
    ["regeneration","Where does energy go when an electric car slows down?"],
    ["tumblehome","Why does the roof look so narrow from behind?"]
  ]);
})();
