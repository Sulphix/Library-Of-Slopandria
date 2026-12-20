// Interior thresholds, room dividers, built-in display and the patterns of shade.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,ring,ruler,metres,css}=g.room;
const j='https://www.aisf.or.jp/~jaanus/deta/';
Object.assign(g.sources,{
 chigai:['JAANUS · Chigaidana and their supports',j+'c/chigaidana.htm'],
 mangetsu:['JAANUS · Full moon shelf',j+'m/mangetsudana.htm'],
 shoinCabinet:['JAANUS · Low cabinet under a display',j+'j/jibukuro.htm'],
 fusuma:['JAANUS · Fusuma partitions',j+'f/fusuma.htm'],
 shoji:['JAANUS · Shōji and the light-transmitting screen',j+'s/shouji.htm'],
 byobu:['JAANUS · Folding screens',j+'b/byoubu.htm'],
 screenFormat:['The Met · Painting formats in East Asian art','https://www.metmuseum.org/essays/painting-formats-in-east-asian-art'],
 jali:['The Met · Pierced sandstone window screen','https://www.metmuseum.org/art/collection/search/453343'],
 jaliForm:['The Met · Structure of a jali','https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-three/featured-works-of-art/image-15'],
 mashrabiyya:['The Met · A turned-wood mashrabiyya from Egypt','https://www.metmuseum.org/art/collection/search/456288']
});
series({
 group:'Display in a shōin',selector:'Display bay',question:'How much empty space belongs around the object?',
 refs:'shoin chigai mangetsu shoinCabinet',
 note:'The Met’s shōin contains a display alcove called a tokonoma. JAANUS describes staggered shelves called chigaidana, commonly beside an alcove. A mangetsudana puts ornamental shelves in front of a circular opening. These studies isolate individual features in the same bay. Complete rooms can have several at once. The mat texture is schematic.',
 test:'In Elevation align the display edges with the post. Compare the long vertical interval around the scroll with the two shelf levels. Move to Detail to inspect which flat surfaces project from the back wall.',
 controls:{
  bay:control('Clear bay width',1.45,3,2.1),
  shelf:control('Recess depth',.4,.85,.55),
  step:control('Raised base',.08,.32,.16,.02),
  wood:g.roomFields.wood
 },more:'w h palette paint floor pitch window grid sun light fill',
 defaults:{palette:5,wood:3,paint:0,floor:4,pitch:.48,grid:3},
 rows:[
  ['tokonoma','Tokonoma display alcove','Display alcove',
    'A raised base and two uprights set apart a recess for selected objects. The visible wall around a scroll gives it a clear outline.',
    'Compare the space above the vessel with the blank field beside the scroll.',
    'The arrangement reduces a formal reception setting to its spatial frame. It cannot determine appropriate ceremonial placement.',
    'Give the display a raised alcove, one hanging work and a separate vessel. Keep adjacent wall panels and preserve the empty field.',
    'Check the view from the room and from one side. Verify the base projects and the two objects remain legible separately.'],
  ['chigaidana','Chigaidana staggered shelves','Staggered shelves',
    'Two offset shelf boards make spaces of different heights. A short connecting post emphasizes the overlap between them.',
    'Follow the upper shelf toward the central post, then pick up the lower surface behind it.',
    'One staggered composition cannot stand for every historical shelf arrangement. The widths are model choices.',
    'Set two overlapping shelves at different heights beside a lower cupboard. Retain the bay width and show their short vertical support.',
    'In elevation check the overlap and both clear openings. Inspect the front edges in an oblique view.'],
  ['mangetsudana','Mangetsudana moon shelf','Moon shelf',
    'A circle behind two horizontal boards forms a second frame. The shelves hide parts of its curve while leaving the whole shape easy to infer.',
    'Find the near and far layers where the upper board crosses the circle.',
    'The disk is a lit stand-in for a circular window. It does not open a second source of daylight in this room.',
    'Frame a circular opening behind two ornamental shelf boards. Preserve the outside bay and keep the circle visible above and below.',
    'Check the circle in elevation and the depth ordering in a side view. Confirm neither shelf hides the entire arc.']
 ],pair:[[0,1,'One open bay or offset shelves?','Compare the largest unbroken rectangle.'],[1,2,'What frames the shelves?','Find the shape behind the open spans.']],
 draw(r,o){
  const {box,bar,wood,grain,white,ink,metal,shine,A,B,C,D,W,H,Z}=r;
  const w=o.bay,d=o.shelf,z=-Z,h=o.step;
  box(wood,0,h/2,z+d/2,w+.21,h,d,grain);
  box(wood,0,H-.22,z+d-.045,o.w,.16,.103,grain);
  for(const s of [-1,1]){
    const wid=W-w/2;
    box(D,s*(W-wid/2),H/2,z+d-.146,wid,H,.045);
    for(let i=0;i<3;i++)box(wood,s*(w/2+i*wid/2),H/2,z+d-.054,.079,H,.104,grain);
    box(wood,s*w/2,H/2,z+d/2,.078,H,d,grain);
    box(wood,s*(W-wid/2),.097,z+d-.084,wid,.189,.044,grain);
  }
  if(!o.mode){
    const sw=w*.295,sh=Math.min(H-.96,1.63);
    box(B,-w*.082,h+.315+sh/2,z+.076,sw,sh,.021,r.fabric);
    r.put(r.plane,r.art,white,-w*.082,h+.315+sh/2,z+.089,sw*.82,sh*.8,1);
    bar(wood,-w*.082-sw*.56,h+.315,z+.089,-w*.082+sw*.56,h+.315,z+.089,.022);
    r.vase(w*.286,h,z+d*.52,A);
  }else{
    box(wood,0,h+.197,z+d/2,w-.08,.394,d-.076,grain);
    for(const s of [-1,1]){
      box(D,s*w*.232,h+.199,z+d-.023,w*.455,.321,.034);
      box(ink,s*(w*.44-.021),h+.199,z+d,.04,.052,.018);
    }
    const y=h+.978;
    if(o.mode===2){
      const radius=Math.min(.666,w*.31);
      r.put(r.rod,r.bright,0xfff1cb,0,y+.153,z+.043,radius,.022,radius,0,Math.PI/2);
      for(let i=0;i<40;i++){
        const point=k=>[radius*Math.sin(k*Math.PI/20),y+.153+radius*Math.cos(k*Math.PI/20),z+.066];
        bar(wood,...point(i),...point(i+1),.027,grain);
      }
    }
    for(const s of [-1,1]){
      box(wood,s*w*.19,y-s*.245,z+d*.596,w*.592,.054,d*.702,grain);
      r.vase(s*w*.295,y-s*.245+.027,z+d*.615,s>0?B:A);
    }
    box(wood,0,y,z+d*.864,.049,.488,.049,grain);
    box(wood,w*.106,y+.284,z+d*.602,.026,.067,d*.711);
  }
  box(wood,0,.26,.162,1.37,.071,.73,grain);
  for(const s of [-1,1])for(const u of [-1,1])box(wood,s*.597,.116,.16+u*.285,.061,.235,.061,grain);
  for(const s of [-1,1])r.put(r.round,r.fabric,B,s*.37,.075,.94,.653,.139,.63);
  return {text:'Display base '+metres(w)+' wide × '+metres(d)+' deep',
    detail:[.263,.187,1.96,0,1.328,z+.48]};
 }
});

function screens(mode,span,tr){
 const width=span/4,theta=(8+69*tr)*Math.PI/180;
 const points=Array.from({length:4},(_,i)=>{
    if(mode===2)return {x:(i-1.5)*width*Math.cos(theta),z:0,turn:(i%2?1:-1)*theta};
    return {x:(i-1.5)*width+(i===1?-1:i===2?1:0)*width*tr,z:i===0||i===3?0:.066,turn:0};
 });
 return {width,points,span:mode===2?span*Math.cos(theta):span,depth:mode===2?width*Math.sin(theta):.066};
}
models.screens=screens;
series({
 group:'Sliding and folding screens',selector:'Partition',question:'How does a room change when the wall can move?',
 refs:'fusuma shoji byobu shoin screenFormat',
 note:'JAANUS uses fusuma for an opaque sliding screen and distinguishes the translucent light screen, akari-shōji. Shōji has also had broader historical meanings. A byōbu joins folding panels. Four equal leaves make the geometric comparison easier here. The paper in the shōji is partially transparent to show the distinction. It does not simulate optical diffusion.',
 test:'Set the same overall width and height in all three views. Move the partitions to 100%. In Plan compare how much wall span remains occupied. Watch the painted branches and the visibility of objects behind the frame.',
 controls:{
  motion:control('Slide or fold',0,100,35,5,'%','The folding leaves turn from an 8° to a 77° angle in plan.'),
  total:control('Flat width',2,4.4,3.2,.1),
  panel:control('Panel height',1.2,2.25,1.9),
  near:control('Toward front',-.2,1.2,.35)
 },more:'palette wood floor pitch grid light sun fill',defaults:{palette:6,floor:4,pitch:.48,wood:1,art:2,grid:3,storage:2,green:1},
 rows:[
  ['fusuma','Fusuma sliding partition','Fusuma',
    'Opaque panels replace a fixed wall with moving surfaces. A painted scene can span them while closed and fragment as the center panels slide.',
    'Follow the branch across each vertical joint. Then move the two middle leaves outward.',
    'Each sliding leaf needs space on a parallel track. A single opening does not clear the whole partition.',
    'Divide the room with four opaque sliding leaves. Paint a motif across the closed partition. Keep both outer leaves fixed.',
    'Check the image alignment when closed, the stacking order in plan and the opening at full travel.'],
  ['akari-shoji','Light-transmitting shōji','Light screen',
    'Paper and a fine wood grid separate the room while admitting diffuse light. The frame stays readable against the light material.',
    'Compare the obscured shelf behind the grid with the open center.',
    'A transparent render can suggest transmission but cannot show actual paper diffusion or privacy.',
    'Use a translucent paper screen on a fine timber grid. Preserve the opening and panel travel. Separate direct sight from diffuse light.',
    'Inspect a closed panel and an open gap against the same object. Test the final privacy effect with physical materials or a calibrated model.'],
  ['byobu','Byōbu folding screen','Folding screen',
    'Angled hinges let a connected picture turn corners. Folding shrinks the projected span and increases the depth it occupies.',
    'Use Plan and follow the zigzag, then inspect the painted surface from the front.',
    'The model joins zero-thickness centerlines. It does not calculate hinge interference or whether the screen stands securely.',
    'Connect four equal panels as a freestanding folded screen. Preserve their widths and continue one painted composition across the hinges.',
    'For a common angle verify projected span equals flat span times cosine. Inspect adjoining panel edges in plan.']
 ],pair:[[0,1,'Opaque or light-transmitting?','Compare what remains visible on the far side.'],[0,2,'Sliding leaves or folding leaves?','Compare the projected depth of the moving wall.']],
 draw(r,o){
   const {box,wood,grain,ink,metal,white,A,B,C,D}=r,m=screens(o.mode,o.total,o.motion/100),w=m.width,h=o.panel;
   for(const [i,p] of m.points.entries()){
     const c=Math.cos(p.turn),s=Math.sin(p.turn);
     const block=(col,dx,y,dz,span,height,depth,M)=>box(col,p.x+dx*c+dz*s,y,o.near+p.z-dx*s+dz*c,span,height,depth,M,p.turn);
     const name='partition'+i;
     if(o.mode===1){
       const paper=r.mat.lightPaper||r.surface('lightPaper',32,ctx=>{ctx.fillStyle='#fffbec';ctx.fillRect(0,0,512,512)},{transparent:true,opacity:.78,depthWrite:false,side:r.T.DoubleSide});
       r.put(r.plane,paper,white,p.x,h/2,o.near+p.z,w-.026,h-.049,1,p.turn);
       for(let j=1;j<5;j++)block(wood,w*(j/5-.5),h/2,.008,.013,h,.018,grain);
       for(let j=1;j<9;j++)block(wood,0,h*j/9,.008,w,.014,.017,grain);
     }else{
       const painted=r.mat[name]||r.surface(name,256);
       painted.paint(ctx=>{
         ctx.translate(-i*512,0);
         ctx.fillStyle=o.mode===2?'#e4bb6f':'#e9ddc9';ctx.fillRect(0,0,2048,512);
         ctx.fillStyle='#ba4b27';ctx.beginPath();ctx.ellipse(1580,137,156,156*w/h,0,0,Math.PI*2);ctx.fill();
         for(let j=0;j<3;j++){
           ctx.fillStyle=[css(C),css(B),css(A)][j];ctx.beginPath();ctx.moveTo(0,158+j*86);
           for(let k=0;k<=24;k++)ctx.lineTo(k*86,218+j*94+Math.sin(k*.48+j)*69);
           ctx.lineTo(2048,512);ctx.lineTo(0,512);ctx.fill();
         }
         ctx.strokeStyle=css(ink);ctx.lineCap='round';
         for(let j=0;j<10;j++){
           ctx.lineWidth=j?5:21;ctx.beginPath();ctx.moveTo(j?320+j*96:0,j?302-j*19:472);
           ctx.quadraticCurveTo(j?324+j*97:536,j?152-j*6:257,j?205+j*108:1306,j?47+j*6:103);ctx.stroke();
         }
       });
       block(white,0,h/2,0,w-.017,h-.046,.023,painted);
       if(o.mode===0)block(ink,(i<2?.36:-.36)*w,h*.5,.027,.049,.083,.01);
     }
     for(const side of [-1,1]){
       block(wood,side*(w/2-.018),h/2,0,.032,h,.056,grain);
       block(wood,0,h/2+side*(h/2-.032),0,w,.064,.053,grain);
     }
   }
   if(o.mode!==2)for(const y of [.026,h+.028])
     box(wood,0,y,o.near+.034,o.total+.056,.053,.157,grain);
   return {text:o.mode===2?'Folded span '+metres(m.span)+' · zigzag depth '+metres(m.depth):'Center opening '+metres(o.total*o.motion/200),
     detail:[.31,.28,1.819,0,h/2,o.near]};
 }
});
series({
 group:'Pierced light screens',selector:'Screen study',question:'What casts the pattern of light on the floor?',
 refs:'jali jaliForm mashrabiyya',
 note:'The Met describes the geometric jali as pierced stone and records examples of turned-wood mashrabiyyas from Egypt. A carved opening and an assembly of short turned members can both filter light. This scene builds original patterns out of opaque parts that cast real shadows. The sandstone outline is a visual approximation of carved material. Airflow and privacy require separate tests.',
 test:'Choose Plan and lower sun elevation until the light patch reaches the middle of the room. Keep the same opening, reduce the member thickness and inspect how the cast pattern changes. Raise the sun without changing the screen.',
 controls:{
  count:control('Motifs across',3,8,5,1,''),
  barWidth:control('Member width',.015,.065,.035,.005),
  sun:g.roomFields.sun,
  light:g.roomFields.light
 },more:'window h floor pitch paint wood fill',defaults:{light:150,sun:22,fill:35,wood:1,floor:2,pitch:.6,grid:0,window:2.6},
 rows:[
  ['jali','Pierced jali screen','Stone star pattern',
   'The solid web and the open shapes create two related drawings. Direct light carries the openings onto a second surface.',
   'In Detail trace an eight-pointed star, then find its stretched shadow on the floor.',
   'The bars approximate a carved stone panel. The model omits material thickness at joints and any structural check.',
   'Cut a repeated star-based opening pattern into one screen. Keep the window dimensions and sun angle fixed.',
   'Compare the solid web with the voids. Verify that changing the sun moves the shadow while the screen stays fixed.'],
  ['mashrabiya','Turned-wood mashrabiya','Turned lattice',
   'Short wooden sections meet at repeated nodes. Changes in their local thickness turn a regular lattice into beads of light and shade.',
   'Inspect the thickened nodes where the diagonals meet. Compare the shadow with a thin member width.',
   'A regular lattice alone cannot represent the regional forms, social uses or ventilation of a projecting mashrabiya.',
   'Assemble a timber light screen of short sections meeting at turned nodes. Preserve the opening and compare the resulting shadows.',
   'Inspect one joint up close. Check repetition at the border and the patch of light at two sun elevations.']
 ],pair:[[0,1,'Pierced pattern or assembled lattice?','Look at the nodes and compare the cast pattern in Plan.']],
 draw(r,o){
  const {bar,put,ball,base,wood,grain,L,W,gh,sill}=r;
  const x=-W+.092,dx=o.window/o.count,ny=Math.round(gh/dx),dy=gh/ny,w=o.barWidth;
  for(let i=0;i<o.count;i++)for(let j=0;j<ny;j++){
    const z=-L+(i+.5)*dx,y=sill+(j+.5)*dy;
    if(o.mode===0){
      const pts=Array.from({length:16},(_,k)=>{
       const a=k*Math.PI/8,t=k%2?.274:.5;
       return [x,y+t*dy*Math.sin(a),z+t*dx*Math.cos(a)];
      });
      for(let k=0;k<16;k++)bar(0xb5633a,...pts[k],...pts[(k+1)%16],w,base,r.cube);
    }else{
      for(const s of [-1,1])for(const t of [-1,1]){
       bar(wood,x,y,z,x,y+s*dy/2,z+t*dx/2,w*.5,grain);
       put(ball,grain,wood,x,y+s*dy*.225,z+t*dx*.225,w*.848,w*.848,w*.848);
      }
      put(ball,grain,wood,x,y,z,w*1.35,w*1.35,w*1.35);
      put(ball,grain,wood,x,y-dy*.5,z-dx*.5,w*1.1,w*1.1,w*1.1);
    }
  }
  return {text:o.count+' across × '+ny+' high · cell width '+metres(dx),
    detail:[1.41,.138,1.887,-W+.14,sill+gh/2,0]};
 }
});
})();
