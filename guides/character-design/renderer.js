// All panels share the live 3D model and camera orbit. A sheet changes
// only its named axis (view, pose, scale or viewing size). The annotation
// texture is composited into WebGL so it also appears in the PNG export.
(()=>{
'use strict';
const T=THREE;
const rad=Math.PI/180;
function makeViews(shot,options,design,makeModel){
 const o=options;
 const triple=fn=>[-1,0,1].map((k,i)=>({design,angle:0,scale:1,zoom:1,...fn(k,i)}));
 if(shot==='turnaround')return triple((k,i)=>({angle:i*o.sheetAngle}));
 if(shot==='face-turns'||shot==='hand-turns')return triple(k=>({angle:k*o.sheetAngle}));
 if(shot==='lineup')return triple(k=>{
   const n=100+k*o.lineGap;
   return {scale:n/100,label:n+'%'};
 });
 if(shot==='thumbnails')return triple((k,i)=>{
   const n=[100,Math.round((o.smallest+100)/2),o.smallest][i];
   return {zoom:n/100,label:n+'%'};
 });
 if(shot==='expressions'||shot==='actions'){
   const neutral=shot==='expressions'?{
     smile:0,lip:0,drop:0,high:0,brow:0,quirk:0,cheekRaise:0,lid:94,gaze:0
   }:{splay:9,flex:9,offset:0,raise:0,bend:3,lean:0,shift:0,tilt:0,twist:0};
   return triple((k,i)=>{
     const n=[0,o.poseMix,100][i],copy={...o};
     for(const [key,base] of Object.entries(neutral))copy[key]=base+(o[key]-base)*n/100;
     return {label:n+'%',design:i===2?design:makeModel(copy)};
   });
 }
 return [];
}
function create(renderer,scene,camera,plinth,standRim,marks){
 const {width:w,height:h}=renderer.domElement;
 const scratch=document.createElement('canvas');
 scratch.width=w;scratch.height=h;
 const ctx=scratch.getContext('2d'),texture=new T.CanvasTexture(scratch);
 texture.colorSpace=T.SRGBColorSpace;
 texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 const ink=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,10);
 lens.position.z=2;
 const stamp=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
   map:texture,transparent:true,opacity:1,depthTest:false,depthWrite:false,toneMapped:false
 }));
 ink.add(stamp);
 let o,mode,tiles=[],left,width;
 const scale=w/1395;
 const contextual=(n,min,max)=>Math.max(min,Math.min(max,n));
 function prepare(options,shot,design,makeModel){
   release();
   o=options;mode=shot;
   tiles=makeViews(shot,o,design,makeModel);
 }
 function release(){
   // The reference design (the final tile) is owned by the main renderer.
   for(const tile of tiles)if(tile.design!==tiles.at(-1).design)tile.design.mesh.dispose();
   tiles=[];
 }
 const project=(point,size=1)=>{
   const p=point.clone().multiplyScalar(size).project(camera);
   return [left+(p.x+1)*width/2,(1-p.y)*h/2];
 };
 function path(list,color,weight=4,dash=false){
   ctx.strokeStyle=color;ctx.lineWidth=weight*scale;
   ctx.setLineDash(dash?[10*scale,8*scale]:[]);
   ctx.beginPath();
   list.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.stroke();
 }
 function dot([x,y],stroke,r=8){
   ctx.fillStyle=stroke;ctx.beginPath();
   ctx.arc(x,y,r*scale,0,2*Math.PI);ctx.fill();
 }
 function label(x,y,text,bg='#15323d',centered=true){
   const size=35*scale,pad=size*.43;
   ctx.font='600 '+size+'px "Segoe UI",sans-serif';
   const length=ctx.measureText(text).width+2*pad;
   const start=contextual(centered?x-length/2:x,6*scale,w-length-6*scale);
   ctx.fillStyle=bg;ctx.fillRect(start,y-size*.77,length,size*1.54);
   ctx.fillStyle='#fff9e9';ctx.textBaseline='middle';ctx.textAlign='left';
   ctx.fillText(text,start+pad,y);
 }
 function levels(design,size,kind){
   const {landmarks:L,arms}=design;
   const shoulder=arms[0].shoulder.clone().lerp(arms[1].shoulder,.5);
   const levels=[L.face,shoulder,L.pelvis];
   for(let i=0;i<levels.length;i++){
     if(kind!==4&&kind!==i+1)continue;
     const [x,y]=project(levels[i],size);
     if(y<h*.06||y>h*.87)continue;
     path([[left,y],[left+width,y]],'#9a391e',3,true);
     dot([x,y],'#973f29',6);
   }
 }
 function anatomy(design){
   const L=design.landmarks,arms=design.arms,feet=design.feet;
   const projectPoint=p=>project(p);
   const show=(points,color)=>{
     const pixels=points.map(projectPoint);
     path(pixels,'#1b2b35',12);path(pixels,color,6);
     for(const p of pixels){dot(p,'#192a35',12);dot(p,color,7)}
   };
   const cyan='#78f1de',orange='#ffd26d';
   if(o.trace===1||o.trace===4){
     show([L.pelvis,L.neck,L.skull],cyan);
     show(arms.map(a=>a.shoulder),cyan);show(feet.map(f=>f.hip),cyan);
   }
   if(o.trace===2||o.trace===4)for(const a of arms)show([a.shoulder,a.elbow,a.wrist,a.palm],orange);
   if(o.trace===3||o.trace===4)for(const f of feet)show([f.hip,f.knee,f.ankle,f.contact],orange);
   if(o.ruler===4)levels(design,1,4);
   if(o.ruler===3){
     const marks=[[L.face,'Head','#9c361b',.09],[L.belt,'Belt','#075858',.83]];
     for(const [p,text,c,at] of marks){
       const [x,y]=project(p);
       const end=[x,h*.95];
       path([[x,y],end],'#fffaea',10);path([[x,y],end],c,5,true);
       dot([x,y],c,10);path([[x,y],[w*at,y]],c,3);
       label(w*at,y,text,c);
     }
   }
   if(o.ruler===1||o.ruler===2){
     const unit=design.unit,height=L.skull.y,count=height/unit;
     const [x,top]=project(L.skull),[,bottom]=project(L.skull.clone().setY(0));
     const axis=.19*w;
     path([[axis,top],[axis,bottom]],'#163c42',4);
     for(let i=0;i<count*2;i+=(o.ruler===1?2:1)){
       const y=top+(bottom-top)*i/(count*2);
       if(y<18*scale||y>h-15*scale)continue;
       if(i%2===0){
         path([[axis-9*scale,y],[x+w*.15,y]],'#9c421c',3,true);
         label(axis-48*scale,y,String(i/2));
       }else path([[axis-19*scale,y],[axis+28*scale,y]],'#163c42',3);
     }
     path([[axis-17*scale,bottom],[w*.73,bottom]],'#163c42',3);
     label(w*.827,h*.105,count.toFixed(2)+' heads');
   }
 }
 function present(){
   texture.needsUpdate=true;
   renderer.autoClear=false;
   renderer.render(ink,lens);
   renderer.autoClear=true;
 }
 function draw(object,design,view,modeNow,applyCamera){
   const sheet=!!tiles.length&&modeNow===mode;
   plinth.visible=standRim.visible=!sheet;
   for(const m of marks)m.visible=!sheet;
   const single=!sheet&&(o.ruler||o.trace)&&modeNow===mode;
   if(!sheet&&!single)return false;
   ctx.clearRect(0,0,w,h);ctx.lineJoin='round';ctx.lineCap='round';
   if(single){
     left=0;width=w;
     renderer.render(scene,camera);
     anatomy(design);present();return true;
   }
   renderer.setScissorTest(true);
   const face=mode==='expressions'||mode==='face-turns',hand=mode==='hand-turns';
   const height=Math.max(...tiles.map(t=>t.design.height*t.scale));
   const baseAngle=view.yaw;
   width=w/3;
   for(const [i,tile] of tiles.entries()){
     const d=tile.design;
     left=i*width;
     object.geometry=d.mesh;object.scale.setScalar(tile.scale);
     const target=face?d.headAt:hand?d.wristAt:new T.Vector3(0,height*.455,0);
     const v=(face?1.38:hand?.798:height*.64)/view.zoom/tile.zoom;
     applyCamera(target,v,baseAngle+tile.angle,width/h);
     renderer.setScissor(left,0,width,h);
     renderer.setViewport(left,0,width,h);
     renderer.render(scene,camera);
     if(i)path([[left,0],[left,h]],'#b9bcae',2);
     if(o.levels)levels(d,tile.scale,o.levels);
     const a=((Math.round(baseAngle+tile.angle)%360)+360)%360;
     label(left+width/2,h*.934,tile.label??(a+'°'));
   }
   renderer.setScissorTest(false);
   renderer.setViewport(0,0,w,h);
   object.geometry=design.mesh;object.scale.setScalar(1);
   present();return true;
 }
 function describe(design){
   if(o.ruler===1||o.ruler===2)return (design.landmarks.skull.y/design.unit).toFixed(2)+' head lengths from skull crown to floor.';
   if(!tiles.length)return '';
   if(mode==='expressions'||mode==='actions')return 'Left to right, rest, '+o.poseMix+' percent and the full pose.';
   if(mode==='lineup'||mode==='thumbnails')return 'Left to right, '+tiles.map(t=>t.label).join(', ')+'.';
   return 'Three views of the same model, '+o.sheetAngle+' degrees apart.';
 }
 function dispose(){release();texture.dispose();stamp.material.dispose();stamp.geometry.dispose()}
 return {prepare,draw,describe,dispose,hasSheet:()=>!!tiles.length};
}
window.characterPlates={makeViews,create};
})();
