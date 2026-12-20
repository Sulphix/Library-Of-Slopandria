// A bed, its moving parts and the space an overnight guest actually needs.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,ruler,metres}=g.room;
Object.assign(g.sources,{
 bedRoom:['Greater London Authority · Living and sleeping furniture (PDF)','https://www.london.gov.uk/sites/default/files/interim_london_housing_design_guide.pdf#page=95'],
 nightstand:['IKEA · Bedside tables and placement','https://www.ikea.com/gb/en/rooms/bedroom/how-to/how-to-choose-a-bedside-table-pubda6a1080/'],
 storageBed:['IKEA · Comparing drawer and lift-up beds (PDF)','https://www.ikea.com/us/en/files/pdf/f1/c6/f1c6386a/beds_buying_guide_jan_2024_8pgs.pdf#page=5'],
 liftBed:['IKEA · A lift-up bed in use','https://www.ikea.com/us/en/p/malm-storage-bed-white-10404816/'],
 sideBox:['IKEA · Underbed storage box','https://www.ikea.com/us/en/p/malm-underbed-storage-box-for-high-bed-dark-brown-veneer-70599439/'],
 daybed:['IKEA · Daybed with paired mattresses','https://www.ikea.com/us/en/p/hemnes-daybed-with-3-drawers-2-mattresses-gray-agotnes-firm-s29428172/'],
 daybedGuide:['IKEA · Paired mattress positions (PDF)','https://www.ikea.com/gb/en/files/pdf/ce/09/ce09991f/hemnes_bedroom_buying_guide_oct25.pdf#page=3'],
 pullBed:['IKEA · Pull-out lower bed','https://www.ikea.com/us/en/p/slaekt-pull-out-bed-with-storage-white-s09239455/'],
 wareBed:['V&A · The Great Bed of Ware','https://www.vam.ac.uk/articles/great-bed-of-ware'],
 suspended:['The Met · Georges Jacob, tester bed','https://www.metmuseum.org/art/collection/search/231893'],
 curtainsBed:['The Met · British bed curtains and matching textiles','https://www.metmuseum.org/art/collection/search/746489']
});
const teal=0x187577,rust=0xb53f22;
function mattress(r,x,z,w,d,y=.37,a=0,color=r.B,pillows=true,thick=.185){
 // Rotate every part about the hinge at the head of the bed.
 const c=Math.cos(a),s=Math.sin(a);
 function pad(col,X,up,along,width,height,depth,tilt=0,m=r.fabric){
   r.put(r.round,m,col,x+X,y+c*up+s*along,z-s*up+c*along,width,height,depth,0,tilt-a);
 }
 pad(r.white,0,thick/2,d/2,w,thick,d);
 pad(color,0,thick+.029,d*.633,w+.014,.068,d*.742);
 pad(r.C,0,thick+.074,d*.816,w+.025,.045,d*.142);
 if(pillows){
   const n=w>1.1?2:1;
   for(let i=0;i<n;i++)pad(r.D,(i-(n-1)/2)*w/n,thick+.097,d*.136,.84*w/n,.162,d*.226,.18);
 }
}
function bedBase(r,x,z,w,d){
 r.ao(x,.024,z+d/2,w*1.35,d*1.34);
 for(const side of [-1,1])for(const end of [.09,d-.09])
   r.box(r.wood,x+side*(w/2-.078),.121,z+end,.087,.234,.089,r.grain);
 r.box(r.wood,x,.282,z+d/2,w,.175,d,r.grain);
 r.put(r.round,r.fabric,r.A,x,.625,z-.054,w,1.023,.116);
}
function night(r,x,z,w){
 r.box(r.wood,x,.255,z,w,.496,.404,r.grain);
 r.box(r.A,x,.31,z+.211,w-.047,.293,.03);
 r.box(r.metal,x,.315,z+.23,.11,.022,.03,r.shine);
 r.box(r.D,x,.516,z,w+.02,.05,.426);
 r.cyl(r.metal,x,.656,z,.019,.24,r.shine);
 r.cyl(r.white,x,.83,z,Math.min(w*.38,.166),.211,r.fabric);
}
function beds(o){
 const w=o.bedSize,d=o.bedLength,z=-o.d/2+.38,b=o.standSize,span=w+(o.mode===2?b+.18:0);
 const x=o.mode===1?o.w/2-.12-w/2:0;
 const centers=o.mode===2?[-(w/4+b/2+.09),w/4+b/2+.09]:[x];
 const tables=o.mode===2?[0]:[-1,1].filter(s=>o.mode===0||s===-1).map(s=>x+s*(w/2+b/2+.09));
 return {centers,tables,width:w/centers.length,z,d,span,left:x-span/2+o.w/2,right:o.w/2-x-span/2,foot:o.d-.38-d};
}
models.beds=beds;
series({
 group:'Sleeping layouts',selector:'Arrangement',question:'Can both sleepers get out without crossing the other side?',
 refs:'london bedRoom nightstand',
 note:'London housing guidance uses furniture in plan to show what a room can accommodate. These layouts keep the sum of bed widths fixed. Each margin measures the bed frame along its long side below the bedside tables. Windows, loose furniture and turning paths can still interrupt the route. The split arrangement adds a gap with a shared table at the head.',
 test:'In Plan set the total bed width to 1.80 m. The twin option allocates 0.90 m to each frame. Increase bedside width and compare the side margins, then switch to a centered bed. Measure at the tables separately.',
 controls:{
  bedSize:control('Combined bed width',1.4,2.2,1.8),
  bedLength:control('Frame length',1.8,2.3,2.05),
  standSize:control('Bedside width',.3,.8,.5)
 },more:'w d wood palette paint art scale drop drape light fill',defaults:{w:5,d:4.2,paint:0,palette:1,wood:0,art:2,scale:.64,hang:1.9,drape:20},
 rows:[
  ['central-bed','Two-sided bed access','Centered double',
   'Centering the frame gives both long sides equal space before other furniture is added. Bedside tables narrow the route near the head.',
   'In Plan compare the two teal spans with the gaps beside the lamps.',
   'Equal distances to the walls say little about the path from the door or how a drawer opens.',
   'Center the bed on the back wall. Preserve frame length and draw the clear areas along both sides and at the foot.',
   'Subtract the frame width from room width and halve it. Verify the table and access zones separately.'],
  ['wall-bed-layout','Bed along one side','Against right wall',
   'Moving the bed to one edge combines most of the unused width into a single larger strip on the other side.',
   'Compare the right-hand gap with the area available to the left.',
   'The person on the wall side loses a direct side exit. Bed making and access to outlets can also become harder.',
   'Push the frame toward the right wall with a small buffer. Retain the mattress size and show the remaining exit choices.',
   'Trace an independent route from each sleeping position. Confirm the open side gains the width lost at the far side.'],
  ['twin-bed-aisle','Twin beds with a shared aisle','Separated twins',
   'Splitting the sleeping surface adds an aisle between the beds. One bedside table serves both heads while the outside margins shrink.',
   'Watch the center gap widen with Bedside width and compare the outer clearances.',
   'A table at the head occupies part of the central gap. The open strip does not run its full length.',
   'Use two equal frames and a shared bedside table. Keep the sum of both frame widths and show where the middle aisle ends.',
   'Check each frame width, the clearance below the shared stand and both outer approaches.']
 ],pair:[[0,1,'Equal access or one wider strip?','Compare the two long sides.'],[0,2,'One frame or two?','Follow how the center gap changes the outer margins.']],
 draw(r,o){
   const m=beds(o);
   m.centers.forEach((x,i)=>{
     bedBase(r,x,m.z,m.width,m.d);
     mattress(r,x,m.z+.025,m.width-.055,m.d-.05,.37,0,i?r.A:r.B);
   });
   for(const x of m.tables)night(r,x,m.z+.221,o.standSize);
   ruler(r,-r.W,m.z+1.36,-r.W+m.left,m.z+1.36);
   ruler(r,r.W-m.right,m.z+1.36,r.W,m.z+1.36);
   return {text:'Frame gaps · left '+metres(m.left)+' · right '+metres(m.right)+' · foot '+metres(m.foot),
    detail:[.37,.96,1.57,0,.61,-.59]};
 }
});
series({
 group:'Under-bed storage',selector:'Access',question:'Do I need empty floor beside the bed to open the storage?',
 refs:'storageBed liftBed sideBox',
 note:'A storage box rolls onto the floor beside a bed. A lift-up frame exposes a deeper compartment by tilting the sleeping surface. This model rotates a rigid deck through a chosen 34° about a simple head-end hinge. It illustrates the volume swept by each mechanism. It does not specify lifting force, hardware or a safe load.',
 test:'In Plan pull the box all the way out and compare the gap to the bench. Switch to the raised lid, then inspect the vertical space at the foot in Detail. Keep the same mattress footprint.',
 controls:{
  open:control('Travel',0,100,80,5,'%'),
  beside:control('Bench from frame',.35,1.1,.65),
  bedSize:control('Frame width',1.3,2,1.6),
  bedLength:control('Frame length',1.85,2.3,2.05)
 },more:'wood palette paint floor d art scale drape light fill',defaults:{paint:6,palette:0,art:2,scale:.6,hang:1.94,drape:25},
 rows:[
  ['underbed-drawer','Under-bed drawer','Side drawer',
    'The box uses space below the mattress when closed and a strip of floor beside it when open.',
    'Compare the drawer front with the bench at full travel in Plan.',
    'A box can fit under a bed but stop halfway out against a nightstand or bench.',
    'Move the side box out from beneath the same bed. Preserve the neighboring bench and mark its closest clearance.',
    'Compare the full extension with the actual side gap, including the front edge of the box and any handle.'],
  ['lift-up-bed','Lift-up storage bed','Lift-up lid',
    'Rotating the deck toward the head exposes storage from above while keeping the side strip free of drawers.',
    'In Detail watch both the lid and the mattress rise at the foot.',
    'The simplified hinge cannot predict operating effort, headboard clearance or real lift behavior.',
    'Lift the mattress platform around the head end. Preserve the base footprint and draw the exposed storage and overhead sweep.',
    'At full travel compare the end rise with deck length times the sine of the tilt angle. Inspect the top of the bedding separately.']
 ],pair:[[0,1,'Side space or overhead space?','Compare the moving edges against the same bench.']],
 draw(r,o){
  const w=o.bedSize,d=o.bedLength,z=-r.Z+.52,f=o.open/100;
  const {box,wood,grain,put,round,fabric,A,B,C,D}=r;
  box(wood,0,.07,z+d/2,w,.112,d,grain);
  box(wood,0,.62,z-.36,w,1.22,.13,grain);
  const a=o.mode?f*34*Math.PI/180:0;
  let text;
  if(o.mode){
    for(const s of [-1,1]){
      box(wood,s*(w/2-.023),.26,z+d/2,.046,.33,d,grain);
      box(wood,0,.26,z+d/2+s*(d/2-.026),w,.33,.049,grain);
      put(round,fabric,s>0?C:B,s*w*.207,.237,z+d*.52,w*.36,.19,d*.75);
      r.bar(r.ink,s*(w/2-.076),.16,z+.865,s*(w/2-.076),.43+.64*Math.sin(a),z+.64*Math.cos(a),.018,r.shine);
    }
    text='Rise at foot of deck '+metres(d*Math.sin(a));
  }else{
    box(wood,-.04,.265,z+d/2,w-.081,.33,d,grain);
    const m=w*.44;
    for(let i=0;i<2;i++){
      const far=w/2+f*m*i,p=z+d*(.25+.5*i);
      box(wood,far-m/2,.147,p,m,.054,d*.48,grain);
      for(const s of [-1,1])box(wood,far-m/2,.256,p+s*d*.228,m,.229,.036,grain);
      put(round,fabric,C,far-m/2,.268,p,m*.8,.18,d*.39);
      box(A,far-.018,.261,p,.036,.298,d*.49);
    }
    const gap=o.beside-m*f;
    ruler(r,w/2+m*f,z+d+.05,w/2+o.beside,z+d+.05,.07,gap<0?rust:teal);
    text='Drawer to bench '+metres(Math.abs(gap)<1e-8?0:gap)+(gap<-.00001?' · overlap':'');
  }
  put(r.cube,grain,wood,0,.456+d/2*Math.sin(a),z+d/2*Math.cos(a),w,.059,d,0,-a);
  mattress(r,0,z,w-.027,d,.481,a);
  put(round,fabric,B,w/2+o.beside+.205,.242,z+d*.682,.41,.474,d*.696);
  return {text,detail:[.69,.55,2.12,0,.75,z+d/2]};
 }
});
series({
 group:'An overnight guest',selector:'Second place',question:'Where does the extra mattress go during the day?',
 refs:'daybedGuide daybed pullBed',
 note:'The HEMNES example stacks two mattresses by day and places them beside one another when open. A trundle instead stores a lower sleeping place under the first frame. The studied products differ in dimensions. These invented versions share one width to expose how each mechanism changes height and floor use.',
 test:'In Detail compare the stowed profiles. Change Position to Base out. The trundle brings the mattress with it, while the extending daybed requires moving the top mattress. In Plan check the fully occupied width against the nearby table.',
 controls:{
  stage:choice('Position','Stowed|Base out|Ready for guests',2),
  single:control('Each bed width',.75,1.05,.9),
  thickness:control('Each mattress',.09,.16,.12,.01),
  slot:control('Gap to table',.65,1.45,1.05)
 },more:'wood palette floor paint art scale light fill',defaults:{palette:6,wood:0,art:2,scale:.64,paint:0,green:1},
 rows:[
  ['pullout-daybed','Extending daybed','Stacked mattresses',
    'The extra mattress starts on top of the first one. Extending the base and spreading the pair turns that height into a wider bed.',
    'Use the three positions. Look at the empty slats before the top mattress moves.',
    'A wide enough floor still needs room to handle the mattress. The model omits bedding storage and interlocking slats.',
    'Stage a daybed with a sliding base and two equal mattresses. Keep the back fixed and show how the spare moves from the stack.',
    'Check the number of mattresses in every state, the final surface heights and the deployed footprint.'],
  ['trundle-bed','Trundle bed','Lower mattress',
    'A lower mattress slides out with its own support. The upper bed keeps the same height while the guest surface stays closer to the floor.',
    'Watch the lower mattress emerge in Base out. Compare the two finished levels.',
    'The lower parcel must fit under the upper frame. The drawing omits caster and rail tolerances.',
    'Store a lower pull-out bed beneath a fixed one. Preserve the upper mattress level and show both sleeping positions.',
    'Check stowed assembly height, lower pull-out travel and access beside the two occupied sleeping places.']
 ],pair:[[0,1,'Stacked or stowed below?','Compare the height of the second sleeping place before and after deployment.']],
 draw(r,o){
   const {box,wood,grain,B,C,D}=r,w=o.single,x=-w*.5,d=2.04,z=-1.24;
   const shift=o.stage?w:0,h=o.thickness;
   box(wood,-w-.041,.566,z+d/2,.081,1.08,d+.08,grain);
   for(const s of [-1,1])box(wood,x,.472,z+d/2+s*(d/2+.033),w+.08,.901,.066,grain);
   box(wood,x,.36,z+d/2,w,.086,d,grain);
   const second=x+shift;
   if(o.mode){
     box(wood,second,.053,z+d/2,w-.01,.072,d-.05,grain);
     mattress(r,second,z+.051,w-.07,d-.092,.089,0,C,o.stage===2,h);
   }else if(o.stage){
     for(let i=0;i<16;i++)box(wood,second,.373,z+(i+.5)*d/16,w,.055,.091,grain);
     for(const side of [-1,1])box(wood,second+w/2-.063,.205,z+d/2+side*(d/2-.094),.08,.41,.072,grain);
   }
   if(!o.mode&&o.stage!==2){
     r.put(r.round,r.fabric,D,x,.402+h/2,z+d/2,w-.06,h,d-.08);
     mattress(r,x,z+.04,w-.06,d-.08,.402+h,0,B,true,h);
   }else{
     mattress(r,x,z+.04,w-.06,d-.08,.402,0,B,true,h);
     if(!o.mode)mattress(r,second,z+.04,w-.06,d-.08,.402,0,C,true,h);
   }
   night(r,o.slot+.22,z+.51,.44);
   ruler(r,shift,z+d+.13,o.slot,z+d+.13,.04,o.slot<shift?rust:teal);
   return {text:'Occupied span '+metres(w+shift)+' · edge to table '+metres(o.slot-shift),
     detail:[.65,.43,2.52,0,.62,-.13]};
 }
});
series({
 group:'Beds and textiles',selector:'Overhead structure',question:'How do a four-poster, a suspended canopy and hangings change the room?',
 refs:'wareBed suspended curtainsBed',
 note:'The V&A identifies a painted wooden tester above the Great Bed of Ware. Georges Jacob’s bed at The Met has a full suspended canopy. The museum’s separate curtains belonged to a broader scheme that could include a valance, head cloth, bed cover and other coordinated textiles. These cutaways isolate the support and hanging strategies with original simplified shapes.',
 test:'Use Elevation with the same canopy height. Set side coverage to zero and count posts, then follow the suspension lines on the second version. Draw the side panels inward and compare the width of the visible opening. Inspect the textile border at the foot.',
 controls:{
   cover:control('Side coverage',0,100,35,5,'%'),
   level:control('Canopy underside',1.8,2.6,2.15),
   bedSize:control('Bed width',1.3,2,1.7)
 },more:'h palette wood paint floor grid drape fill light',defaults:{paint:0,wood:1,palette:2,grid:2,drape:15},
 rows:[
  ['four-poster','Four-poster bed','Posts and tester',
   'Tall corner posts frame the sleeper and carry a visible overhead plane. The upper structure gives a second ceiling height inside the room.',
   'Look from the foot toward the headboard and follow each post to the timber tester above.',
   'Many beds with corner posts omit a full canopy. The furniture model does not reconstruct the carving of the historical example.',
   'Frame the bed with four posts and a timber tester. Preserve the mattress footprint and show the open distance above the canopy.',
   'In elevation check that all four posts meet the top frame. Compare canopy level and room height.'],
  ['suspended-canopy','Suspended tester','Suspended canopy',
   'Suspending the canopy clears the foot corners. The fabric still defines the bed volume, but the floor-to-ceiling posts disappear.',
   'Follow the fine lines up to the open ceiling plane. Compare the two front corners with the post bed.',
   'Suspension hardware and ceiling loads are outside the study. The silhouette is an interpretation of a museum object.',
   'Suspend a canopy over the same rectangular bed and remove the floor posts. Keep the side opening and canopy height.',
   'Inspect the side view and the room-height plane. Verify the top structure remains visually aligned with the bed.'],
  ['bed-hangings','Coordinated bed hangings','Coordinated textiles',
   'Repeating cloth at the canopy edge, sides and bedspread ties several separate surfaces into a smaller enclosure.',
   'Follow the contrasting bands along the valance, down the panels and across the bedding.',
   'Fully drawn textiles can bury the furniture silhouette. The folds are separate opaque panels without a cloth simulation.',
   'Tie the valance, side curtains and coverlet together with a shared textile palette. Preserve the bed dimensions.',
   'Compare drawn and open views. Verify that the repeated border remains recognizable while the accessible opening changes.']
 ],pair:[[0,1,'What supports the canopy?','Inspect the foot corners and the ceiling plane.'],[0,2,'Furniture or textile enclosure?','Compare where the repeated contrasting bands stop.']],
 draw(r,o){
   const {box,bar,put,cyl,white,wood,metal,grain,shine,fabric,round,A,B,C,D,H}=r;
   const w=o.bedSize,d=2.1,h=o.level,z=-1.59,high=h-.17;
   bedBase(r,0,z,w,d);mattress(r,0,z+.04,w-.055,d-.07,.37,0,o.mode===2?A:B);
   for(const s of [-1,1]){
     for(const t of [z,z+d]){
       if(o.mode===1){
         if(H>h+.12)bar(metal,s*w/2,h+.11,t,s*w/2,H,t,.008,shine);
       }else{
         cyl(wood,s*w/2,h/2,t,.046,h,grain);
         for(const level of [.19,.61,h-.2,h-.045])cyl(metal,s*w/2,level,t,.066,.055,shine);
       }
     }
     if(o.cover)for(const end of [-1,1])for(let i=0;i<9;i++){
       const len=d*o.cover/200,step=len/9;
       const t=z+d/2+end*(d/2-step*(i+.5)),x=s*(w/2+.056+.025*(i%2));
       put(round,fabric,o.mode===2?A:B,x,.11+high/2,t,.059,high,step+.009);
       if(o.mode===2)box(C,x+s*.033,.275,t,.011,.078,step+.008);
     }
   }
   box(o.mode===0?wood:A,0,h+.053,z+d/2,w+.23,.108,d+.12,o.mode===0?grain:fabric);
   if(o.mode===1)put(r.ball,fabric,A,0,h+.101,z+d/2,w*.56,.18,d*.526);
   if(o.mode===2){
    for(const s of [-1,1]){
      box(A,s*(w/2+.106),h-.125,z+d/2,.051,.269,d+.12,fabric);
      box(C,s*(w/2+.134),h-.198,z+d/2,.012,.046,d+.12);
    }
    for(const y of [h-.12,.196]){
      box(A,0,y,z+d+.065,w+.26,.27,.059,fabric);
      box(C,0,y-.078,z+d+.099,w+.26,.043,.018);
    }
    box(A,0,h/2,z-.131,w+.12,h,.04,fabric);
   }
   const headroom=H-h-(o.mode===1?.281:.107);
   return {text:'Side opening '+metres(d*(1-o.cover/100))+' · above canopy '+metres(headroom)+(headroom<0?' · above wall':''),
     detail:[.55,.29,1.98,0,1.1,z+d/2]};
 }
});
})();
