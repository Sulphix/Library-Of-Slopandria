// Equal head counts do not guarantee equal room around the furniture.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,ring,ruler,metres}=g.room;
Object.assign(g.sources,{
  diningGuide:['IKEA · Planning dining space','https://www.ikea.com/au/en/rooms/dining/how-to/how-to-prolong-the-life-of-your-dining-furniture-pub183a33f0/'],
  dinnerSeat:['Greater London Authority · Furniture schedule and passing zones (PDF)','https://www.london.gov.uk/sites/default/files/interim_london_housing_design_guide.pdf#page=94'],
  tableLeaves:['IKEA · Types of extending tables','https://www.ikea.com/in/en/cat/extendable-tables-21829/'],
  gateLeg:['The Met · Gate-leg drop-leaf table','https://www.metmuseum.org/art/collection/search/3913'],
  foldingTable:['IKEA · A contemporary gateleg table','https://www.ikea.com/us/en/p/norden-gateleg-table-white-10423886/'],
  peninsulaSeats:['NKBA · Counter height and knee depth (PDF)','https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf#page=11'],
  pedestal:['Knoll · Saarinen and the pedestal collection','https://www.knoll.com/knollnewsdetail/arch-digest-features-saarinen-pedestal-collection-october']
});
const teal=0x187577,rust=0xb53f22,inch=.0254;
function chair(r,x,z,a,color){
 const c=Math.cos(a),s=Math.sin(a);
 function put(u,y,v,w,h,d,m,col){
   r.box(col,x+u*c+v*s,y,z-u*s+v*c,w,h,d,m,a);
 }
 for(const i of [-1,1])for(const j of [-1,1])put(i*.18,.22,j*.18,.047,.44,.047,r.grain,r.wood);
 put(0,.462,0,.465,.064,.465,r.fabric,color);
 for(const i of [-1,1])put(i*.19,.68,-.197,.042,.49,.044,r.grain,r.wood);
 put(0,.81,-.2,.475,.19,.04,r.grain,r.wood);
 r.ao(x,.018,z,.73,.68,a);
}
function places(o){
 const round=o.mode===2,ends=o.mode===1,all=(o.pairs+2)*2;
 const list=[],w=o.topSize,d=round?w:.9,delta=.25+o.pull;
 const add=(side,front,a,bench=false)=>{
    const x=side-delta*Math.sin(a),z=o.move+front-delta*Math.cos(a);
    list.push({x,z,a,bench,plateX:side+.19*Math.sin(a),plateZ:o.move+front+.19*Math.cos(a)});
 };
 if(round)for(let i=0;i<all;i++){
    const a=2*Math.PI*i/all;
    add(-w/2*Math.sin(a),-d/2*Math.cos(a),a);
 }else{
    const n=all/2-(ends?1:0);
    for(const s of [-1,1]){
      for(let j=0;j<n;j++)
        add(w*((j+.5)/n-.5),s*d/2,s===1?Math.PI:0,s<0&&o.mode===3);
      if(ends)add(s*w/2,0,-s*Math.PI/2);
    }
 }
 const rear=Math.min(...list.map(p=>p.z-(p.bench?.235:.238*(Math.abs(Math.cos(p.a))+Math.abs(Math.sin(p.a))))));
 let closest=Infinity;
 for(let i=0;i<all;i++)for(let j=i+1;j<all;j++)closest=Math.min(closest,Math.hypot(list[i].x-list[j].x,list[i].z-list[j].z));
 return {list,w,d,rear,closest};
}
models.places=places;
series({
 group:'Dining layouts',selector:'Place settings',question:'Where will the chairs go when everyone sits down?',
 refs:'diningGuide dinnerSeat pedestal',
 note:'Place settings reserve table edge. Pulling out a chair also needs floor behind it. Planning guidance illustrates both with furniture layouts. Here each loose chair occupies an approximate 0.476 m square in plan. The closest seat-center spacing and the gap to the back wall include rotation, with a continuous bench treated as marked sitting places. Neither number measures circulation around the entire group.',
 test:'In Plan try six settings on a 1.80 m top. Move two chairs to the ends. Now pull all seats out by 0.30 m and compare the back-wall strip for the row and circular versions. The round option uses the same span as its diameter, so areas differ.',
 controls:{
  topSize:control('Table span',1.2,2.4,1.8,.1),
  pairs:choice('Diners','Four|Six|Eight',1),
  pull:control('Pull away from edge',0,.55,.15),
  move:control('Group toward front',-.7,.7,.1)
 },more:'d w wood palette paint floor fill light',defaults:{wood:0,paint:0,palette:6,art:3,scale:.64,green:1,d:4.8},
 rows:[
  ['long-side-dining','Long-side seating','Opposite rows',
   'Splitting diners across two long edges keeps the table ends open. Shortening the top compresses the space between neighbors.',
   'Look down from Plan and compare chair widths with the distance between their centers.',
   'The plates can fit while the shoulders or pulled-out chairs still compete for room.',
   'Seat an equal number on both long sides of the existing table. Leave the ends clear and mark the chair footprints.',
   'Compare each long edge divided by its place count with chair width. Check pulled-out positions and passage behind the chairs.'],
  ['end-seating','End chairs','Four sides',
   'Moving two diners to the short ends gives the others more space along each long edge and extends the seating footprint sideways.',
   'Watch the two end chairs and the corner place settings at the same head count.',
   'An end seat can conflict with table legs and with the knees of its neighbors.',
   'Keep the same dining top and total places. Move two chairs to the ends and redistribute the rest evenly.',
   'Check all four corner settings, both end approaches and knee space under the table.'],
  ['radial-dining','Radial dining','Circular',
   'Equal angular steps point each chair toward the center. A pedestal leaves more of the perimeter free of table legs.',
   'Use Plan and follow the ring of seats. Compare its depth with the two rows.',
   'Equal distance to the center does not give equal distance to every diner. A wide circle can crowd a shallow room.',
   'Distribute the same number of diners around a circular table with a central pedestal. Preserve the maximum span.',
   'Check angular spacing, nearest-neighbor distance and the free band outside the pulled-out chairs.'],
  ['dining-bench','Shared dining bench','Bench and row',
   'A continuous seat replaces several separate backs and legs along one edge. The positions can move along the same surface.',
   'Notice which diners would have to move for the middle person to leave.',
   'A shared bench cannot slide back independently for each diner. The drawing marks places without simulating entry.',
   'Replace one row with a shared bench, preserving table dimensions and the number of place settings.',
   'Check the clear end of the bench and trace an entry and exit for a diner in the middle.']
 ],pair:[[0,1,'Where do the last two sit?','Compare the occupied width beyond each end.'],[0,2,'A ring or two rows?','Check the back-wall strip.'],[0,3,'Individual seats or one bench?','Trace the exit from the middle place.']],
 draw(r,o){
   const {box,cyl,wood,grain,A,B,C,D,white,metal,shine}=r;
   const m=places(o),z=o.move;
   if(o.mode===2){
     cyl(wood,0,.741,z,m.w/2,.067,grain);
     cyl(r.ink,0,.037,z,m.w*.215,.073,shine);
     r.put(r.pot,shine,r.ink,0,.38,z,.126,.66,.126,.0,Math.PI);
   }else{
     box(wood,0,.74,z,m.w,.067,m.d,grain);
     for(const i of [-1,1])for(const j of [-1,1])box(wood,i*(m.w/2-.117),.363,z+j*.349,.069,.715,.069,grain);
   }
   for(const p of m.list){
     if(!p.bench)chair(r,p.x,p.z,p.a,B);
     cyl(D,p.plateX,.781,p.plateZ,.139,.018);
     cyl(white,p.plateX,.794,p.plateZ,.111,.012,shine);
     const x=p.plateX+.194*Math.sin(p.a),u=p.plateZ+.194*Math.cos(p.a);
     cyl(C,x,.835,u,.037,.119);
   }
   if(o.mode===3){
     const u=m.list.find(p=>p.bench).z;
     box(A,0,.454,u,m.w,.084,.47,r.fabric);
     for(const s of [-1,1])box(wood,s*(m.w/2-.12),.218,u,.065,.431,.41,grain);
   }
   const gap=m.rear+r.Z;
   ruler(r,m.w/2+.24,-r.Z,m.w/2+.24,m.rear,.077,gap<0?rust:teal);
   return {text:'Closest seats '+metres(m.closest)+' center to center · rear strip '+metres(gap),detail:[.18,.92,1.86,0,.55,z]};
 }
});
function leaves(o){
 const sign=o.step===0?0:1,edge=o.fixed/2,span=o.fixed+o.leaf*sign;
 const center=o.mode===1?0:sign*o.leaf/2;
 return {edge,span,center};
}
models.leaves=leaves;
series({
 group:'Extendable tables',selector:'Mechanism',question:'How does an extra place change the footprint?',
 refs:'gateLeg foldingTable tableLeaves',
 note:'Gate-leg tables use a swinging support below a hinged leaf. Other designs separate the main halves for an insert, or draw an extension out from under an end. The middle stage isolates a construction detail. These are schematic states, not assembly instructions. A raised leaf awaits its support, while a separated top awaits its insert.',
 test:'Use Plan. At a 1.20 m fixed span and 0.50 m leaf, compare stowed and complete. All three examples span 1.70 m when extended. Check whether each end shifts by 0.25 m or just one moves by 0.50 m.',
 controls:{
  step:choice('Position','Stowed|Intermediate|Extended',2),
  fixed:control('Fixed span',.8,1.75,1.2),
  leaf:control('Additional length',.25,.65,.5),
  depthTop:control('Table depth',.75,1.05,.85)
 },more:'wood palette paint floor fill light',defaults:{palette:2,art:1,wood:0,green:1},
 rows:[
  ['gateleg-table','Gateleg table','Hinged leaf',
   'A side leaf hangs down when idle. A leg frame swings under it, turning vertical storage into an extension on one end.',
   'Use Detail. Compare the gate position in Intermediate and Extended, then lower the leaf.',
   'The gate occupies knee space under the new surface. The illustrated support does not calculate stability.',
   'Fold the end leaf beside a fixed core. Raise it and swing the support into place. Preserve depth and the opposite edge.',
   'Check that the lowered leaf clears the floor and that the extended support reaches beneath the outer span.'],
  ['center-leaf','Center extension leaf','Center insert',
   'Two halves slide apart by equal distances to receive an extra panel. The middle stays under the same point in the room.',
   'In Plan watch both ends move relative to the stationary floor outline.',
   'A removable panel needs storage and alignment. The example omits locks and moving hardware.',
   'Split the tabletop at its center for an insert. Preserve the original center and match the grain direction across the joints.',
   'Measure each end displacement and the opening between the halves. Verify a flush top once the insert is in place.'],
  ['draw-leaf','Draw-leaf extension','Sliding end',
   'A stored panel comes out from beneath the main top and rises to meet the end. The opposite edge stays in place.',
   'In Intermediate look at the two surface levels. In Extended find the seam at the old end.',
   'Thickness and rail details affect the lift needed. The schematic does not design the lifting linkage.',
   'Store the extension beneath the top. Pull it out at one end and raise it to match the surface while keeping the main panel fixed.',
   'Check stowed overlap, the open seam and the fully extended surface height at both ends.']
 ],pair:[[0,2,'Hanging or under the top?','Switch Position to Stowed and inspect the leaf.'],[1,2,'Does the table stay centered?','Compare the shifted ends against the old footprint.']],
 draw(r,o){
  const m=leaves(o),z=o.depthTop/2,edge=m.edge,a=o.step>0?o.leaf/2:0;
  const {box,wood,grain,A,C,metal,shine}=r;
  g.room.outline(r,0,0,o.fixed,o.depthTop);
  for(const s of [-1,1]){
    const x=s*(edge-.073+(o.mode===1?a:0));
    for(const t of [-1,1])box(wood,x,.355,t*(z-.062),.072,.708,.07,grain);
    box(wood,x,.632,0,.072,.126,o.depthTop-.072,grain);
  }
  if(o.mode===1){
    for(const s of [-1,1]){
      box(wood,s*(edge/2+a),.733,0,edge-.005,.063,o.depthTop,grain);
      box(metal,0,.66,s*z*.41,o.fixed*.82,.04,.05,shine);
    }
    if(o.step===2)box(A,0,.733,0,o.leaf-.005,.063,o.depthTop,grain);
  }else{
    box(wood,0,.733,0,o.fixed,.063,o.depthTop,grain);
    if(o.mode===0){
      const theta=o.step===0?-Math.PI/2:0;
      r.put(r.cube,grain,A,edge+.014+o.leaf/2*Math.cos(theta),.733+o.leaf/2*Math.sin(theta),0,o.leaf,.061,o.depthTop,0,0,theta);
      const start=edge-.035,reach=.82*o.leaf,end=o.step===2?start+reach:start,far=o.step===2?0:reach;
      const offset=-z+.10;
      box(wood,end,.365,offset+far,.061,.676,.061,grain);
      for(const y of [.137,.666])r.bar(wood,start,y,offset,end,y,offset+far,.048,grain,r.cube);
    }else{
      const center=edge+(o.step===0?-.5:.5)*o.leaf;
      box(A,center,o.step===2?.733:.648,0,o.leaf-.01,.06,o.depthTop-.022,grain);
      for(const s of [-1,1])box(metal,edge+o.leaf*(o.step===0?-.5:.022),.597,s*z*.56,o.leaf*1.52,.04,.046,shine);
    }
  }
  return {text:'Outer span '+metres(m.span)+' · center shifts '+metres(m.center),detail:[.46,.44,2.81,.18,.61,0]};
 }
});
series({
 group:'Counter seating',selector:'Surface',question:'What happens under a table when it becomes a bar?',
 refs:'peninsulaSeats diningGuide',
 note:'NKBA illustrates knee depth and frontage separately for 30, 36 and 42 inch surfaces. Here the control varies the actual worktop projection independently of the height. The stool rises with the surface by a chosen amount. Reference heights are comparison points. Neither the stool nor the projection specifies a universal fit.',
 test:'Keep projection and seat drop fixed. Compare the table with the raised bar in Elevation. The distance from seat to underside stays constant. Now increase the top thickness and see which clearance shrinks.',
 controls:{
  overhang:control('Top projection',.15,.55,.35),
  seatGap:control('Top to seat',.19,.39,.29,.01),
  thickness:control('Top thickness',.03,.12,.06,.01),
  pull:control('Stool from edge',-.1,.5,.18,.02)
 },more:'wood palette paint floor light fill',defaults:{palette:1,wood:0},
 rows:[
   ['table-return','Table-height return','30 in table',
    'Lowering the dining section gives the seated side its own level. The change in height creates a visible transition at the working edge.',
    'Use Detail and compare the wood top with the work counter behind it.',
    'A lower section can interrupt a continuous work surface. Projection alone cannot determine who can approach it.',
    'Add a lower eating section along the existing counter. Preserve the cabinet height and show the underside and seat relationship.',
    'Measure knee depth from edge to support and the free height above the selected seat. Inspect the join between levels.'],
   ['counter-overhang','Counter overhang','36 in counter',
    'A projecting top keeps one continuous level while recessing the front below it. The projection creates space for knees.',
    'Move the stools toward the edge and compare their position with the cabinet face.',
    'A deeper overhang can require extra structure, which may take back part of the free space.',
    'Extend one level surface past the cabinet face. Preserve the working side and show a recessed seating zone.',
    'Check the projection and underside from the side. Include actual brackets and aprons in a final fit test.'],
   ['raised-bar','Raised bar ledge','42 in bar',
    'A raised ledge creates a second surface above the working counter. Taller seats follow the ledge while the lower work zone remains visible from behind.',
    'Change Top to seat and watch the free height above each stool.',
    'A raised surface can hide seated views or exclude users. These illustrative seats omit individual support and access needs.',
    'Place a higher ledge in front of the worktop. Preserve the existing work surface and match the seat height to the intended user.',
    'Test the view across the ledge and measure both foot support and the gap above the actual seat.']
 ],pair:[[0,1,'Lower return or level top?','Inspect the step where the counter meets the seating surface.'],[1,2,'What rises with the bar?','Compare seat, footrest and ledge height.']],
 draw(r,o){
   const {box,wood,grain,B,C,D,metal,shine,cyl}=r;
   const level=(30+o.mode*6)*inch,seat=level-o.seatGap,p=o.overhang,f=36*inch;
   box(B,0,(f-.065)/2,-.37,2.3,f-.065,.73);
   box(D,0,f-.0325,-.37,2.34,.065,.74);
   if(o.mode===2)box(B,0,(f+level-o.thickness)/2,-.044,2.25,level-o.thickness-f,.088);
   box(wood,0,level-o.thickness/2,p/2,2.34,o.thickness,p,grain);
   for(const x of [-.75,0,.75]){
     const z=p+o.pull;
     cyl(metal,x,.026,z,.17,.052,shine);
     cyl(metal,x,seat/2,z,.028,seat,shine);
     cyl(C,x,seat-.04,z,.2,.08,r.fabric);
     if(seat>.50)r.bar(metal,x-.15,seat-.39,z,x+.15,seat-.39,z,.02,shine);
   }
   ruler(r,1.25,0,1.25,p,.45);
   return {text:'Underside above seat '+metres(o.seatGap-o.thickness)+' · depth '+metres(p),
    detail:[1.07,.27,2.36,0,.54,0]};
 }
});
})();
