// Original wall and textile studies. Work in physical panel coordinates so
// circles, joints and repeat spacing survive changes of canvas aspect ratio.
(()=>{
'use strict';
const g=window.guide,{control,choice,series,metres,css}=g.room,pi=Math.PI;
Object.assign(g.sources,{
  asir:['UNESCO · Al-Qatt Al-Asiri in the Asir region of Saudi Arabia','https://ich.unesco.org/en/RL/al-qatt-al-asiri-female-traditional-interior-wall-decoration-in-asir-saudi-arabia-01261?RL=01261'],
  farmhouses:['UNESCO · Decorated farmhouses of Hälsingland','https://whc.unesco.org/en/list/1282/'],
  farmStencil:['Swedish nomination dossier · stenciled and freehand work, p. 31 (PDF)','https://whc.unesco.org/uploads/nominations/1282rev.pdf#page=49'],
  ajami:['The Met · materials and room divisions in the Damascus Room','https://www.metmuseum.org/art/collection/search/452102'],
  damascus:['The Met · a reception chamber in Ottoman Damascus','https://www.metmuseum.org/essays/the-damascus-room'],
  bolster:['The Met · Ottoman furnishing fabrics and the yastık','https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-seven/chapter-two/the-islamic-impact-on-venice'],
  azulejo:['The Met · painted scenes on Portuguese azulejo panels','https://www.metmuseum.org/perspectives/penafiels-azulejos-and-cellars'],
  iznik:['The Met · İznik tile panel','https://www.metmuseum.org/art/collection/search/447017'],
  floralWare:['The Met · İznik palettes and floral designs (PDF)','https://resources.metmuseum.org/resources/metpublications/pdf/Islamic_art_in_the_Metropolitan_Museum_the_historical_context.pdf#page=30'],
  zellij:['The Met · geometric design and Moroccan cut tilework (PDF)','https://www.metmuseum.org/learn/educators/curriculum-resources/~/media/files/learn/for%20educators/publications%20for%20educators/islamic%20teacher%20resource/unit3.pdf#page=4']
});
function finish(c,col,line,weight){
  if(col){c.fillStyle=col;c.fill()}
  if(line){c.lineJoin='round';c.lineWidth=weight;c.strokeStyle=line;c.stroke()}
}
function poly(c,v,col,line,w){
  c.beginPath();for(const [x,y] of v)c.lineTo(x,y);c.closePath();finish(c,col,line,w)
}
function oval(c,x,y,rx,ry,col,angle=0,line,w){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*pi);finish(c,col,line,w)
}
function rect(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function rosette(c,x,y,r,p,q,b){
  for(let i=0;i<8;i++){
    const a=pi*i/4;
    oval(c,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,.42*r,.185*r,i%2?p:q,a);
  }
  oval(c,x,y,.25*r,.25*r,b)
}
function panorama(c,x,y,w,h,blue=false){
  c.save();c.translate(x,y);c.scale(w,h);
  const [sky,far,hill,lake,tree,foam]=blue?
   ['#f5f4e8','#bdd4e0','#5b85b4','#a6c6d9','#19477d','#f3f5ea']:
   ['#f1dbb8','#97b1af','#62857b','#89bec4','#314d43','#f2ebd6'];
  rect(c,0,0,1,1,sky);
  for(const [a,b] of [[.12,.28],[.26,.19],[.67,.33],[.77,.23]]){
    oval(c,a,b,.09,.024,far);
    oval(c,a+.04,b-.025,.08,.019,far)
  }
  poly(c,[[0,.44],[.12,.34],[.32,.48],[.54,.33],[.66,.47],[.81,.36],[1,.42],[1,.69],[0,.69]],far);
  poly(c,[[0,.3],[.18,.44],[.29,.43],[.62,.65],[.74,.51],[.87,.58],[1,.38],[1,.69],[0,.69]],hill);
  rect(c,0,.65,1,.35,lake);
  for(let i=0;i<32;i++)rect(c,(i*.26)%1,.66+.31*(i*.61%1),.012+.06*(i*.14%1),.007,i%3?foam:tree);
  for(const [u,v,s] of [[.26,.66,.85],[.38,.67,.67],[.34,.66,1.04],[.72,.66,.51]]){
    rect(c,u-.034*s,v-.13*s,.068*s,.13*s,foam);
    poly(c,[[u-.042*s,v-.13*s],[u,v-.2*s],[u+.042*s,v-.13*s]],tree);
    rect(c,u-.008*s,v-.069*s,.016*s,.069*s,tree)
  }
  poly(c,[[0,.65],[.15,.66],[.24,.7],[.49,.71],[.09,.75],[.32,.89],[.41,.84],[.53,1],[0,1]],tree);
  poly(c,[[1,.64],[.9,.61],[.64,.72],[1,.68],[.82,.85],[.57,1],[1,1]],tree);
  for(const [a,b,s] of [[.22,.71,.37],[.18,.73,.47],[.13,.83,.68],[.85,.65,.31],[.92,.8,.55],[.8,.7,.25]]){
    rect(c,a-.01*s,b-.52*s,.02*s,.52*s,tree);
    oval(c,a,b-.6*s,.067*s,.38*s,tree);
    oval(c,a-.027*s,b-.64*s,.033*s,.22*s,hill);
  }
  c.restore()
}
const backdrop={storage:0,green:0,lining:0,art:0,chair:0,lamp:0,paint:0,palette:7,grid:0,drape:0};
series({
 group:'Painted interiors',selector:'Wall craft',
 question:'How do I describe the handwork on the wall of a reception room?',
 refs:'asir farmhouses farmStencil ajami damascus',
 note:'UNESCO documents women in Asir teaching through shared work on guest rooms, usually over white gypsum. The Hälsingland dossier describes one festive room combining stenciled medallions and a freehand scene. In the Met’s Damascus Room, relief, paint and metal leaf share a wood support. The three experiments borrow a method from each source. Their invented motifs carry no claimed traditional meanings.',
 test:'Select Detail. Change the number of repeats without changing the height. Look for an interruption in the stencil rhythm. With the relief selected, orbit sideways to separate applied ornaments from paint.',
 lounge:true,hideLamp:true,defaults:backdrop,autoDetail:true,
 controls:{
   bays:control('Repeats across',5,17,9,2,''),
   area:control('Decorated height',.75,2.25,1.65),
   motif:control('Motif size',50,100,90,5,'%'),
   margin:control('Plain band above',.05,.6,.35)
 },
 more:'w sun fill palette wood',
 rows:[
  ['al-qatt-al-asiri','Al-Qatt Al-Asiri wall painting','Asir bands',
   'Rows of bright geometric shapes stand out against pale gypsum. Long stripes help the eye follow the decoration across a guest room.',
   'Reduce motif size. Look for uninterrupted light gaps between the colored peaks.',
   'A repeated triangle carries no automatic cultural meaning. This exercise cannot teach the community practice or substitute for an artist’s knowledge of its symbols.',
   'For the guest-room wall, explore a geometric band on white gypsum informed by Al-Qatt Al-Asiri. Preserve the light ground and reserve clear intervals between colored marks.',
   'Check that the bands still run behind the furniture. Identify the specific Asir source and label invented motifs as an interpretation.','Asiri Saudi Arabia guest room painted frieze'],
  ['halsingland-stencil','Hälsingland stenciled wall','Stencil and scene',
   'Repeating a flower with the same stencil establishes a rhythm. One arched landscape interrupts it, making a natural place to look first.',
   'Count complete columns of flowers on both sides of the arch, then change the repeat count.',
   'Some farmhouse rooms used quite different decorations. A landscape squeezed into a narrow gap can lose its separate silhouette.',
   'Give the reception wall a pale repeating floral stencil and reserve an arched field for an original painted scene. Keep the furniture positions.',
   'View the elevation from the doorway. Confirm that complete motifs flank the arch and the scene reads separately.','Halsingland Swedish farmhouse folk painting flower medallions'],
  ['ajami','Damascene ‘ajami relief','Raised ornament',
   'Paint identifies each panel. Raised ornament catches the light on its edges, so a change of viewing angle reveals a second layer of detail.',
   'Orbit toward the side and follow the small highlights around the central flowers.',
   'These rounded ornaments exaggerate relief to keep it visible. Real gesso, metal leaf and translucent glazes respond differently to light.',
   'Study the documented ‘ajami woodwork in the Damascus Room. Give the panel centers shallow raised flowers against painted fields and keep the surround restrained.',
   'Compare straight and oblique views in grazing light. Verify that the relief projects from its support and the painted borders stay flat.','ajami gesso relief gilding Ottoman Syria wood panel']
 ],
 pair:[[0,1,'Band or focal panel','Keep the wall area fixed. Follow the eye across the whole width, then toward a single central image.'],[1,2,'Paint or relief','Orbit past the raised petals and compare them with the flat repeated flowers.']],
 draw(r,o){
   const {box,put,ball,plane,shine,W,H,Z}=r,n=o.bays,w=o.w,h=o.area,y=H-o.margin-h/2,
     pitch=w/n,d=Math.min(pitch,h*.67),k=o.motif/100,z=-Z+.052;
   const coat=r.mat.decor||r.surface('decor',1024,null,{roughness:.7});
   coat.paint(c=>{
     c.scale(512/w,512/h);
     if(!o.mode){
       const dyes=['#af301e','#215476','#2d744a','#d19e21','#33292a'],paper='#fffdf3';
       rect(c,0,0,w,h,paper);
       for(const t of [0,.16,.23,.77,.84,.98])rect(c,0,t*h,w,.02*h,dyes[t<.2?1:t>.8?2:4]);
       for(let i=0;i<n;i++){
         const x=pitch*(i+.5),u=pitch*.49*k,v=h*.45*k;
         poly(c,[[x-u,.73*h],[x,.73*h-v],[x+u,.73*h]],dyes[i%4],dyes[4],.014);
         poly(c,[[x-u*.48,.7*h],[x,.7*h-v*.47],[x+u*.48,.7*h]],paper);
         for(let j=-1;j<=1;j++){
           const a=x+j*pitch/3;
           rect(c,a-.11*pitch*k,.05*h,.22*pitch*k,.085*h,dyes[(j+i+1)%4]);
           poly(c,[[a-.145*pitch*k,.92*h],[a,.865*h],[a+.145*pitch*k,.92*h],[a,.97*h]],dyes[(i+j+3)%4])
         }
       }
     }else if(o.mode===1){
       rect(c,0,0,w,h,'#efd3c6');
       const rows=Math.max(2,Math.round(h/pitch*1.35)),step=h/rows,size=Math.min(pitch,step)*k;
       for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
         const a=(i+.5)*pitch,b=(j+.5)*step;
         if(Math.abs(a-w/2)<pitch*1.25)continue;
         oval(c,a,b,size*.39,size*.46,null,0,'#b5865c',.012);
         rosette(c,a,b,.34*size,'#fdf8e3','#be7868','#738568');
         for(const s of [-1,1])oval(c,a+s*pitch*.36,b+step*.28,.075*size,.19*size,'#839175',-s*.82)
       }
       const a=Math.min(h*.45,pitch*1.37),b=.09*h+a;
       c.beginPath();c.arc(w/2,b,a,pi,2*pi);c.lineTo(w/2+a,h*.94);c.lineTo(w/2-a,h*.94);c.closePath();
       finish(c,null,'#655936',.068);finish(c,null,'#dcac65',.04);
       c.save();c.clip();panorama(c,w/2-a,b-a,2*a,h*.85);c.restore();
       for(const yy of [.01,.98])rect(c,0,yy*h,w,h*.01,'#8e6245')
     }else{
       rect(c,0,0,w,h,'#663227');
       for(let i=0;i<n;i++){
         const a=(i+.5)*pitch;
         for(const [b,col] of [[.035,'#c39652'],[.065,'#183f41'],[.113,'#da9f57'],[.139,'#723833']])
           rect(c,a-pitch*(.5-b),h*b,pitch*(1-2*b),h*(1-2*b),col);
         oval(c,a,h*.5,d*.335,h*.316,'#114245',0,'#cb9645',.022);
         for(const s of [-1,1])rosette(c,a,h*.5+s*h*.245,.095*d*k,'#cc9f62','#d0b990','#ae5644')
       }
     }
   });
   box(o.mode===2?0x58231f:0xf6efda,0,y,z-.025,w,h,.045);
   put(plane,coat,0xffffff,0,y,z,w,h,1);
   if(o.mode===2)for(let i=0;i<n;i++){
     const x=-W+(i+.5)*pitch,q=d*k;
     for(let j=0;j<8;j++){
       const a=j*pi/4;
       put(ball,shine,j%2?0xb87f30:0xdda64b,x+.162*q*Math.cos(a),y+.162*q*Math.sin(a),z,.123*q,.055*q,.036,0,0,a)
     }
     put(ball,shine,0xffcb71,x,y,z,.065*q,.065*q,.048)
   }
   return {text:'Repeat '+metres(pitch)+' · lower edge '+metres(y-h/2),detail:[.13,.13,1.69,0,1.72,-Z+.33]}
 }
});
function tulip(c,x,y,u,mirror){
  c.save();c.translate(x,y);c.scale(mirror*u,u);
  const blue='#163d7b',red='#bc361b',green='#368261';
  c.beginPath();c.moveTo(.44,1);c.quadraticCurveTo(-.29,.49,.07,-.04);finish(c,null,blue,.024);
  c.beginPath();c.moveTo(.21,.82);c.quadraticCurveTo(.47,.68,.49,.4);finish(c,null,green,.031);
  for(const [x,y,a] of [[.72,.63,.67],[.29,.58,-.61],[.82,.31,.58],[.18,.33,-.28]])
    oval(c,x,y,.048,.179,green,a,blue,.018);
  c.beginPath();c.moveTo(.5,.46);c.quadraticCurveTo(.297,.45,.34,.15);
  c.lineTo(.455,.25);c.lineTo(.5,.055);c.lineTo(.55,.245);c.lineTo(.66,.15);
  c.quadraticCurveTo(.68,.418,.5,.46);
  finish(c,red,blue,.02);
  oval(c,.5,.35,.024,.075,'#fbedd5');
  rosette(c,.78,.825,.148,blue,'#309199',red);
  c.restore()
}
function cutStar(c,x,y,u,i,j,seam){
  c.save();c.translate(x+u/2,y+u/2);c.scale(u,u);
  const pts=Array.from({length:16},(_,k)=>{
    const a=pi*k/8,r=k%2?.5/(Math.cos(pi/8)+Math.sin(pi/8)):.5;
    return [r*Math.cos(a),r*Math.sin(a)]
  });
  const border='#c1ab8b';
  poly(c,pts,(i+j)%2?'#164855':'#24377a',border,seam/u);
  pts.push(pts[0]);
  for(let k=0;k<4;k++){
    const a=pi*(k+.5)/2;
    const corner=[.5*Math.sign(Math.cos(a)),.5*Math.sign(Math.sin(a))];
    poly(c,[...pts.slice(4*k,4*k+5),corner],['#db932c','#faf0d6','#348375','#faf0d6'][(i*2+j*2+k)%4],border,seam/u)
  }
  c.restore()
}
series({
 group:'Ceramic wall panels',selector:'Composition',
 question:'Do the joints follow the picture or cut across it?',
 refs:'azulejo iznik floralWare zellij',
 note:'The Met documents narrative azulejo panels in Portugal, repeating Ottoman tiles from İznik and geometric cut tilework in Morocco. Each study follows one documented approach. Other azulejos repeat, and İznik panels can also span tiles. Here one square is a layout unit, which may contain several separate mosaic pieces. All three are original surface maps with drawn joints.',
 test:'Select Detail. Use fewer, larger units. In the landscape the buildings stretch to the new panel shape. The tulips keep their proportions. In the mosaic the joint itself outlines a star.',
 lounge:true,hideLamp:true,defaults:{...backdrop,paint:6,palette:1},autoDetail:true,
 controls:{
   tileSize:control('Module width',12,28,24,1,' cm'),
   cols:control('Columns',8,20,16,1,''),
   rows:control('Rows',4,8,7,1,''),
   joint:control('Joint width',2,14,6,1,' mm','Exaggerate the seam to read the construction.')
 },
 more:'paint palette sun fill',
 rows:[
   ['azulejo','Portuguese azulejo scene','Azulejo',
     'A single painting continues across a grid of ceramic squares. From the doorway the landscape joins up. Up close, the seams reveal how many pieces it takes.',
     'Trace the roofline and the edges of the blue hills across successive tiles.',
     'A missing or rotated tile can interrupt the whole scene. Blue and white is one color scheme among many.',
     'Plan one blue-and-white landscape across the wall tiles. Preserve continuous rooflines and the dimensions of each square.',
     'Zoom in to check registration at every seam and step back to read the complete scene.','Portuguese tile mural narrative ceramic panel'],
   ['iznik','İznik floral repeat','İznik',
     'A tulip and a curling stem fit each square. Mirroring the motif in the next column gives the eye a two-tile beat within a much larger wall.',
     'Follow pairs of red flowers. Change column count while keeping the square size fixed.',
     'If a return cuts through a motif, the last column may leave a distracting fragment. The painted map simplifies the color beneath the clear glaze.',
     'Design a repeating floral tile using an İznik palette. Pair mirrored tulips and cobalt outlines over the same square grid.',
     'Inspect one two-tile repeat and both outer edges. Check for unwanted half flowers and crooked joints.','Iznik Ottoman underglaze painted ceramic tulip'],
   ['zellij','Moroccan zellij mosaic','Zellij',
     'Cut pieces build the pattern. A line around a star changes from a painted boundary to an actual joint between neighboring colors.',
     'Widen the joints. See which edges cut inside a square module.',
     'Very wide seams erase the narrow points. This flat color study omits hand-cut bevels, glaze variation and the backing mortar.',
     'Lay out a zellij study in cut-color pieces around an eight-point star. Keep the existing wall dimensions and show a continuous joint around each piece.',
     'Inspect a star corner closely. The joint should follow the point, and the next module should meet it cleanly.','zellige zelij Moroccan cut tile mosaic eight pointed star']
 ],
 pair:[[0,1,'Picture or repeat','Keep the same grid and compare one continuous view with a self-contained motif.'],[1,2,'Painted edge or joint','Increase joint width. Look for boundaries that thicken inside each unit.']],
 draw(r,o){
   const u=o.tileSize/100,t=o.joint/1000,n=o.cols,m=o.rows,w=n*u,h=m*u,y=1.74,z=-r.Z+.039;
   const panel=r.mat.ceramic||r.surface('ceramic',1024,null,{roughness:.27});
   panel.paint(c=>{
     c.scale(512/w,512/h);
     rect(c,0,0,w,h,'#f9f4e3');
     if(o.mode===0){
       panorama(c,.018,.018,w-.036,h-.036,true);
       for(const gap of [.012,.036]){
         c.strokeStyle='#184375';c.lineWidth=.016;
         c.strokeRect(gap,gap,w-2*gap,h-2*gap)
       }
     }
     if(o.mode===1)for(let i=0;i<n;i++)for(let j=0;j<m;j++)tulip(c,(i+i%2)*u,j*u,u,i%2?-1:1);
     if(o.mode===2)for(let i=0;i<n;i++)for(let j=0;j<m;j++)cutStar(c,i*u,j*u,u,i,j,t);
     if(o.mode!==2){
       for(let i=0;i<=n;i++)rect(c,i*u-t/2,0,t,h,'#a69b83');
       for(let j=0;j<=m;j++)rect(c,0,j*u-t/2,w,t,'#a69b83')
     }
   });
   r.box(0x9b8a68,0,y,z-.02,w+.032,h+.032,.036);
   r.put(r.plane,panel,0xffffff,0,y,z,w,h,1);
   return {text:metres(w)+' × '+metres(h)+' · '+n*m+' layout units',detail:[.12,.08,1.82,0,1.74,-r.Z+.12]}
 }
});
series({
 group:'Reception rooms',selector:'Arrangement',
 question:'How can I mark the transition from arrival to a gathering place while keeping the center open?',
 refs:'ajami damascus bolster',
 note:'The Met’s reconstruction of an Ottoman reception room from Damascus describes a smaller entry and a raised square carpeted zone edged with low seating and cushions. Compare that division with a level-floor adaptation. The painted cushion fronts in the third view borrow a feature of Ottoman upholstery from a separate textile source. Their colors and dimensions are illustrative.',
 test:'Switch to Plan and extend the seating deeper into the room. Keep its width fixed and check the center. Return to Corner to see the floor change. Select the covered cushions, then Detail to inspect their ends.',
 defaults:{d:6,palette:2,paint:6,wood:3},
 controls:{
   w:control('Square seating zone',3.6,5.2,4.4,.1),
   seatD:control('Divan depth',.45,1.05,.75),
   bays:control('Cushions across back',3,8,5,1,''),
   seatH:control('Seat height',.24,.48,.32,.02),
   platform:control('Level change',.05,.35,.2),
   cloth:choice('Cushion center','Medallion|Repeat')
 },
 inactive:o=>({
   platform:o.mode?'Only the raised room has a change of level.':'',
   cloth:o.mode!==2?'Select the yastık to compare two cover layouts.':''
 }),
 more:'palette wood paint light sun',
 rows:[
   ['tazar','Tazar and ‘ataba','Raised room',
     'A change of floor height separates the square seating area, the tazar, from the smaller arrival space, the ‘ataba. A wall would hide the gathering from someone entering.',
     'Look at the front edge of the carpet and compare the raised room with the level adaptation.',
     'A step obstructs a continuous wheeled route. For an accessible adaptation, keep the level continuous and mark the transition through finishes.',
     'Study the Damascus reception room’s separate arrival and gathering areas. Keep the central carpet visible and show a level alternative alongside the raised interpretation.',
     'Check the clear depth at the entry in Plan, then identify the exact change of level in Corner.','Ottoman Syria Damascus qaa qa’a raised platform reception room'],
   ['perimeter-divan','Perimeter divan','Level divan',
     'A low continuous seat follows three edges. Removing freestanding pieces leaves an open central area and turns the seated group inward.',
     'Increase seat depth. Both side runs grow into the same patch of floor.',
     'Built-in seats commit the room to one orientation. A long run can also make it hard for people at opposite ends to talk.',
     'Wrap three sides with a low divan. Keep the entry and center clear on a level floor and maintain cushion spacing around the corners.',
     'Inspect in Plan and measure between the two inside seat edges before placing any loose chairs.','built-in sofa low benches open center seating perimeter'],
   ['yastik','Yastık cushion covers','Yastık',
     'A medallion identifies the center of each cover. Flap-shaped ends, called lappets, mark the boundaries between cushions even when a pattern repeats.',
     'Select Detail. Compare the large central flower with several smaller ones between the two rows of end ornaments.',
     'Tiny details merge at room scale. A normal fabric repeat may leave the end borders in the wrong place if cut without a layout.',
     'Give the built-in divan original Ottoman-inspired yastık covers with distinct end lappets. Preserve cushion widths and fit the center design between the ends.',
     'Compare the layout across the corner. Confirm that each cover has complete end ornaments and a centered field.','yastik Ottoman bolster case medallion lappets']
 ],
 pair:[[1,0,'Material boundary or step','Keep the same seating and rug. Compare the approach from the lower foreground.'],[1,2,'Plain or patterned covers','The cushion dimensions stay fixed. Trace how the ends separate the covers.']],
 draw(r,o){
   const {put,box,round,grain,fabric,wood,A,B,C,Z,pi}=r,back=-Z+.08,side=o.w,d=o.seatD,p=o.mode?.018:o.platform;
   const h=p+o.seatH,end=back+side,middle=back+side/2;
   box(wood,0,p/2,middle,side,p,side,grain);
   box(0xe4caa2,0,p+.009,middle,side-.08,.018,side-.08,fabric);
   box(B,0,p+.021,middle,side-.22,.01,side-.22,fabric);
   box(C,0,p+.029,middle,side-.35,.008,side-.35,fabric);
   box(0xead8b4,0,p+.035,middle,side-.45,.005,side-.45,fabric);
   const m=r.mat.bolster||r.surface('bolster',512);
   if(o.mode===2)m.paint(c=>{
     c.scale(1,2);
     rect(c,0,0,512,256,css(A));
     for(const side of [-1,1]){
       c.save();c.translate(side===1?0:512,0);c.scale(side,1);
       for(let j=0;j<4;j++){
         const y=j*64;
         poly(c,[[0,y+1],[36,y+1],[60,y+32],[36,y+63],[0,y+63]],css(B),'#dfbf7d',5);
         oval(c,26,y+32,9,16,'#f4d396')
       }
       rect(c,70,0,4,256,'#f0d7a8');c.restore()
     }
     if(!o.cloth){
       oval(c,256,128,157,107,css(B),0,'#e1ba76',9);
       rosette(c,256,128,90,'#eed2a0','#fff4d8',css(A))
     }else for(let i=0;i<3;i++)for(let j=0;j<2;j++)
       rosette(c,136+i*120,68+j*120,51,'#eed2a0','#fff4d8',css(B))
   });
   for(const s of [-1,0,1]){
     const len=s?side-d:side,n=s?Math.max(1,Math.round(len/side*o.bays)):o.bays,span=len/n;
     const a=-s*pi/2,x=s*(side-d)/2,z=s?end-len/2:back+d/2;
     box(wood,x,(p+h)/2-.04,z,len,o.seatH-.08,d,grain,a);
     put(round,fabric,A,x,h-.035,z,len,.14,d,a);
     for(let i=0;i<n;i++){
       const along=(i+.5)*span-len/2;
       const u=x+(s?0:along),v=z+(s?s*along:0);
       const depth=-d/2+.11,y=h+.275;
       put(round,fabric,A,u-s*depth,y,v+(s?0:depth),span-.012,.5,.21,a);
       if(o.mode===2)put(r.plane,m,0xffffff,u-s*(depth+.108),y,v+(s?0:depth+.108),span-.065,.44,1,a)
     }
   }
   return {text:'Between seats '+metres(side-2*d)+' · arrival depth '+metres(Z-end),detail:[.14,.2,1.93,0,h+.25,back+d/2]}
 }
});
})();
