// Sight lines, working clearances and cabinetry at occupied scale.
(()=>{
'use strict';
const g=window.guide,{series,control,models,ring,ruler,outline,metres}=g.room;
Object.assign(g.sources,{
 multipleScreens:['Canadian Centre for Occupational Health and Safety · Positioning monitors','https://www.ccohs.ca/oshanswers/ergonomics/office/monitor_positioning.html'],
 closetPlanning:['IKEA · Choosing a wardrobe and door operation','https://www.ikea.com/sg/en/rooms/bedroom/how-to-plan-pax-pub72099180/'],
 closetOptions:['IKEA · Open, sliding and hinged fronts','https://www.ikea.com/nz/en/rooms/bedroom/how-to/step-by-step-to-finding-your-perfect-clothes-storage-system-pubf9da8ed0/'],
 runnerDetails:['Blum · Full and partial extension runners','https://www.blum.com/us/en/products/runnersystems/tandem/programme/']
});
const teal=0x187577,rust=0xb53f22;
function swivel(r,x,z,back=.85){
 const {box,bar,put,cyl,round,ink,B,fabric,shine}=r;
 cyl(ink,x,.216,z,.038,.33,shine);
 for(let i=0;i<5;i++){
   const a=i*2*Math.PI/5,ex=x+.29*Math.sin(a),ez=z+.29*Math.cos(a);
   bar(ink,x,.116,z,ex,.07,ez,.025,shine);cyl(ink,ex,.038,ez,.045,.054);
 }
 put(round,fabric,B,x,.43,z,.52,.11,.5);
 bar(ink,x,.36,z,x,.39,z+.27,.023,shine);
 bar(ink,x,.39,z+.27,x,back-.08,z+.29,.023,shine);
 put(round,fabric,B,x,(back+.53)/2,z+.28,.5,back-.48,.08,0,.14);
 r.ao(x,.018,z,.84,.83);
}
function monitor(r,x,y,z,width,angle,top,accent){
 const {box,cyl,shine,ink,white,bright,D}=r,h=width*9/16;
 const c=Math.cos(angle),s=Math.sin(angle);
 const layer=(paint,dx,dy,dz,w,H,d,m)=>box(paint,x+dx*c+dz*s,y+dy,z-dx*s+dz*c,w,H,d,m,angle);
 cyl(ink,x,top+.011,z-.04,.103,.022,shine,.085);
 cyl(ink,x,(top+y)/2,z-.04,.023,y-top,shine);
 layer(ink,0,0,-.02,width,h,.04,shine);
 layer(0xd9e8e7,0,0,.001,width-.03,h-.03,.004,bright);
 layer(accent,-.32*width,.01,.004,width*.2,h*.67,.004);
 for(let i=0;i<4;i++)layer(0x456372,-.08*width,-.12*h+.09*h*i,.004,width*.18,.011,.004);
 layer(accent,.16*width,.09*h,.004,.23*width,h*.31,.004);
 layer(0x456372,.22*width,-.17*h,.004,.39*width,.015,.006);
}
function keyboard(r,x,y,z){
 r.box(r.ink,x,y+.015,z,.46,.03,.17);
 for(let j=0;j<4;j++)for(let i=0;i<12;i++)
   r.box(r.white,x+(i-5.5)*.035,y+.031,z+(j-1.5)*.034,.028,.008,.024);
 r.put(r.ball,r.base,r.ink,x+.27,y+.023,z,.033,.024,.054);
}
function screenAngles(mode,radius,width){
 const a=Math.atan(width/(2*radius));
 return [[0],[-a,a],[0,2*a],[0,-2*a,2*a]][mode];
}
models.screenAngles=screenAngles;
series({
 group:'Display position',selector:'Display layout',question:'Which screen goes straight ahead?',
 refs:'deskView multipleScreens',
 note:'OSHA describes a monitor center commonly below the horizontal eye line. The Canadian guidance distinguishes frequent use of one screen from equal use of two. This drawing uses a fixed eye point and equal-width panels. Adjacent edges touch in plan because the half-angle at each screen is the arctangent of half its width divided by the horizontal viewing distance. The three-panel layout extends that construction.',
 test:'Use Plan to inspect the two-screen layouts. Keep width fixed and move the screens away. The included angle narrows. In Detail change only the eye height and compare the vertical reading. Choose positions with the actual user, content and eyewear.',
 controls:{
  radius:control('Horizontal distance',.55,1,.75),
  monitor:control('Screen width',.42,.68,.56,.02),
  eyes:control('Eye height',1.05,1.55,1.26,.01),
  display:control('Screen center',.96,1.34,1.07,.01)
 },more:'palette paint wood floor grid sun light fill',defaults:{palette:0,paint:0,wood:0,grid:1,art:2,hang:1.75,green:1},
 rows:[
  ['monitor-height','Monitor sightline','Single screen',
   'The angle to the screen center depends on both height difference and distance. Moving the screen closer steepens a downward sightline.',
   'Follow the line from the orange eye marker to the middle of the screen.',
   'The dot is an illustrative eye position. Text size, posture and eyewear can all change a useful setup.',
   'Show a seated eye point, the horizontal reference and the line to the monitor center. Change the mount height without moving the desk.',
   'Measure the vertical difference and horizontal distance. At equal heights the angle should read zero.'],
  ['equal-displays','Equal-use monitors','Shared pair',
   'Two inward-facing displays divide the viewing direction evenly. The join lies ahead of the eye marker.',
   'In Plan check whether the two horizontal angles are equal.',
   'If one display carries most of the work, placing the join in front can keep the main task off center.',
   'Center the two-display join on the user. Match panel widths and center distances while keeping the desk fixed.',
   'Check equal angular offsets on both sides and inspect the shared inner edge for a gap or overlap.'],
  ['primary-display','Primary and secondary monitors','Main and side',
   'The main display stays directly ahead. The second one pivots around the shared edge and shifts the occasional task to one side.',
   'Find the screen directly above the keyboard centerline.',
   'The secondary screen can reach beyond a shallow desktop. Its visible area depends on head movement.',
   'Center the frequently used display on the keyboard. Angle the reference display toward the same eye point without changing panel size.',
   'In plan verify equal center distances, a centered primary display and an unobstructed input area.'],
  ['monitor-arc','Faceted display arc','Three screens',
   'Three flat screens can share one viewing radius. The two outer panels turn farther inward as the center panel widens.',
   'Check the teal rays in Plan and the outer corners above the desktop.',
   'A constant radius does not ensure the corners fall in a comfortable viewing field or that all stands fit.',
   'Build a three-display arc around a fixed seated viewpoint. Keep the center screen straight and preserve the bezel widths.',
   'Check each shared edge in plan. Compare all three center distances and the outside span at two screen widths.']
 ],pair:[[1,2,'Shared or primary screen?','Compare the keyboard centerline with each bezel.'],[0,3,'How far does a third panel reach?','Find the eye marker and follow the left and right rays.']],
 draw(r,o){
  const {box,put,ball,bar,wood,grain,ink,shine,bright,A,B,C}=r;
  const top=.735,z=.53;
  box(wood,0,top-.026,-.145,2.4,.052,1.05,grain);
  for(const s of [-1,1])box(ink,1.1*s,(top-.052)/2,-.145,.052,top-.052,.94,shine);
  swivel(r,0,z+.04);keyboard(r,0,top,.18);
  const angles=screenAngles(o.mode,o.radius,o.monitor);
  for(const [i,t] of angles.entries()){
    const x=o.radius*Math.sin(t),dz=z-o.radius*Math.cos(t);
    monitor(r,x,o.display,dz,o.monitor,-t,top,[A,B,C][i]);
    bar(teal,0,o.eyes,z,x,o.display,dz,.009,bright);
    put(ball,bright,teal,x,o.display,dz+.01,.018,.018,.018);
  }
  put(ball,bright,0xf4762c,0,o.eyes,z,.045,.045,.045);
  for(let i=0;i<8;i++)bar(0x905324,0,o.eyes,z-o.radius*i/8,0,o.eyes,z-o.radius*(i+.54)/8,.006,bright);
  const pitch=Math.atan2(o.eyes-o.display,o.radius)*180/Math.PI;
  const yaw=Math.max(...angles.map(Math.abs))*180/Math.PI;
  return {text:'Center '+Math.abs(pitch).toFixed(1)+'° '+(pitch>=0?'down':'up')+' · furthest to side '+yaw.toFixed(1)+'°',
    detail:[.62,.39,3.3,0,.95,0]};
 }
});
series({
 group:'Desk storage',selector:'Storage location',question:'Why does a large desk still feel cramped underneath?',
 refs:'deskLegs closetPlanning',
 note:'OSHA identifies center drawers and objects stored beneath desks as possible sources of lost leg space. These sketches compare the largest central rectangular opening under the desk. A center drawer costs vertical space. Pedestals cost width. The aperture ignores the chair, knees, cross rails, cables and individual posture.',
 test:'Compare the center drawer with a single pedestal at the same top height. Lower the surface by 0.10 m. The opening loses 0.10 m of height in each case. Use Plan to compare the chair with the changed centerline.',
 controls:{
  spanDesk:control('Desk span',1.2,2.4,1.65),
  top:control('Surface height',.65,.9,.75),
  deep:control('Worktop depth',.6,1,.8),
  offset:control('Chair offset',-.5,.5,0)
 },more:'palette wood paint fill light',defaults:{paint:6,palette:6,art:1,green:1},
 rows:[
  ['desk-drawer','Center drawer clearance','Center drawer',
   'A drawer above the knees lowers the underside even though the desktop stays at the same height.',
   'Follow the teal outline to the underside of the timber drawer.',
   'A single front measurement cannot catch a rail or tray farther back.',
   'Place a shallow drawer under the existing top. Preserve desk height and outline the unobstructed space beneath.',
   'Measure from floor to drawer base, then compare with the underside of the worktop.'],
  ['single-pedestal','Single-pedestal desk','One pedestal',
   'A bank of drawers beside the user preserves height while shifting the free opening away from the desk center.',
   'Move the chair to line it up with the middle of the free bay.',
   'A screen and keyboard centered on the entire desk can now be off axis.',
   'Move storage to one side of the same top. Align the screen, chair and keyboard with the usable opening.',
   'Compare the center of the unoccupied bay with the center of the top and check where the chair fits.'],
  ['double-pedestal','Double-pedestal desk','Two pedestals',
   'Matching drawer banks restore symmetry while taking space from both sides of the leg opening.',
   'Shorten the top until the opening is narrower than the chair.',
   'A high opening can still be too narrow for a seat or a person to enter.',
   'Frame a centered desk opening with two drawer banks of fixed width. Preserve top depth and show the chair in plan.',
   'Subtract both banks from the span. Check width, approach and seat movement separately.']
 ],pair:[[0,1,'Headroom for knees or width?','Compare the height and width of the teal opening.'],[1,2,'Where is the usable center?','Follow the keyboard as the second pedestal arrives.']],
 draw(r,o){
  const {box,wood,grain,metal,shine,ink,B}=r,w=o.spanDesk,d=o.deep,t=o.top,h=t-.05;
  box(wood,0,t-.025,0,w,.05,d,grain);
  const l=o.mode===2?.41:.07,u=o.mode===0?.07:.41;
  for(const s of [-1,1]){
    const b=s<0?l:u,x=s*(w-b)/2;
    box(wood,x,h/2,0,b,h,d-.06,grain);
    if(b>.1)for(let i=0;i<3;i++){
      const y=.035+(i+.5)*(h-.045)/3;
      box(B,x,y,d/2-.025,b-.02,(h-.045)/3-.012,.028);
      box(metal,x,y+.03,d/2,.12,.02,.025,shine);
    }
  }
  if(!o.mode){
    box(wood,0,h-.065,0,w-.14,.13,d-.04,grain);
    box(B,0,h-.065,d/2-.015,w-.16,.11,.03);
    box(metal,0,h-.065,d/2+.02,.21,.019,.04,shine);
  }
  const span=w-l-u,height=h-(!o.mode?.13:0),x=(l-u)/2,z=d/2+.04;
  for(const s of [-1,1]){
    box(teal,x+s*span/2,height/2,z,.018,height,.018,r.bright);
    box(teal,x,height/2+s*(height-.02)/2,z,span,.018,.018,r.bright);
  }
  swivel(r,o.offset,z+.52);keyboard(r,x,t,d/2-.17);
  monitor(r,x,t+.3,-d/2+.17,.52,0,t,B);
  return {text:'Unoccupied bay '+metres(span)+' wide × '+metres(height)+' high',detail:[.22,.21,2.4,0,.64,.15]};
 }
});
function carcass(r,w,h,d){
 const z=-d/2,th=.05;
 r.box(r.wood,0,h/2,-d+th/2,w,h,th,r.grain);
 for(const side of [-1,1]){
  r.box(r.wood,side*(w-th)/2,h/2,z,th,h,d,r.grain);
  r.box(r.wood,0,h/2+side*(h-th)/2,z,w,th,d,r.grain);
 }
}
function folded(r,x,y,z,w,d,layers){
 for(let i=0;i<layers;i++)
  r.put(r.round,r.fabric,[r.B,r.C,r.A,r.D][i%4],x+.014*(i%2),y+.034+i*.068,z,w,.066,d);
}
function hanging(r,x,y,z,w,drop){
 r.bar(r.metal,x-w/2,y,z,x+w/2,y,z,.017,r.shine);
 const n=Math.max(2,Math.floor(w/.087));
 for(let i=0;i<n;i++){
   const p=x+(i-(n-1)/2)*.085,col=[r.B,r.C,r.D,r.A][i%4];
   r.bar(r.ink,p,y,z,p,y-.095,z,.008);
   for(const s of [-1,1])r.bar(r.wood,p,y-.095,z,p,y-.17,z+s*.195,.015,r.grain);
   r.put(r.round,r.fabric,col,p,y-.15-drop/2,z,.06,drop,.39,.07);
 }
}
series({
 group:'Inside the wardrobe',selector:'Storage system',question:'Should this bay have a rail, a second rail or shelves?',
 refs:'closetPlanning closetOptions',
 note:'The PAX planning guide treats hanging rails, shelves and pull-outs as interchangeable ways to fit a particular collection. The model fixes the outer box and reserves a narrow stack of folded items on the right. One usable hanging run equals the clear width of the left bay. The two shorter tiers double that horizontal run only if the items fit vertically.',
 test:'Use Elevation and reduce the left share of the cabinet. Check how much hanging length is traded for shelf width. Then lower the cabinet height and compare the available drops.',
 controls:{
  cabinet:control('Outer width',1.45,3,2.1),
  tall:control('Outer height',1.65,2.3,2.1),
  share:control('Left bay share',35,70,55,5,'%'),
  levels:control('Right shelf spaces',3,6,5,1,'')
 },more:'wood palette paint floor light fill',defaults:{palette:5,wood:0,green:1},
 rows:[
  ['long-hanging','Long hanging bay','One rail',
   'A single high rail leaves an uninterrupted drop for long garments. The same bay width fixes the horizontal hanging length.',
   'Check the gap below the garment hems and the width of the adjacent folded stack.',
   'More height does little for a collection of short items if floor space below stays unused.',
   'Reserve one uninterrupted full-height hanging run beside adjustable shelves. Keep the cabinet outline fixed.',
   'Compare actual garment length including hanger to the rail-to-base gap, then measure the remaining shelf width.'],
  ['double-hanging','Double hanging','Two rails',
   'Two rails create twice the linear hanging length by dividing one tall space into two short ones.',
   'Count the rails in the left bay and compare the garment heights.',
   'A long coat can overlap the lower rail. Gross rail length cannot predict garment capacity.',
   'Divide a hanging bay vertically into two shorter runs and preserve the adjacent folded storage.',
   'Verify that both rods fit the same clear bay width. Check the upper hems against the lower hardware.'],
  ['shelf-bays','Shelf bays','Folded storage',
   'Shelves turn a long drop into repeated short spaces. Each new shelf takes its own thickness out of the clear opening.',
   'Compare the horizontal divisions on both sides of the timber partition.',
   'Counting bays alone ignores shelf depth, item size and the ability to reach a high stack.',
   'Replace the hanging run with evenly spaced shelves while keeping the outer cabinet and central divider.',
   'Subtract the shelf material from inside height, divide by the number of openings and compare with each actual stack.']
 ],pair:[[0,1,'Long coats or short tops?','Follow both rails and the space just below each hem.'],[1,2,'Hanging or folded?','Keep the cabinet width and inspect the left bay.']],
 draw(r,o){
   const {box,wood,grain}=r,w=o.cabinet,h=o.tall,d=.62,bay=(w-.14)*o.share/100;
   carcass(r,w,h,d);
   const div=-w/2+.07+bay,left=-w/2+.05+bay/2;
   box(wood,div,h/2,-d/2,.04,h-.1,d,grain);
   function shelves(x,width,n){
     const space=(h-.1-(n-1)*.03)/n;
     for(let i=0;i<n;i++){
       const y=.05+i*(space+.03);
       if(i)box(wood,x,y-.015,-d/2,width,.03,d-.04,grain);
       const stacks=Math.max(1,Math.floor(width/.34));
       for(let j=0;j<stacks;j++)folded(r,x+((j+.5)/stacks-.5)*width,y,-.26,Math.min(.33,width/stacks-.06),.4,Math.min(i%3+2,Math.floor(space/.07)));
     }
     return space;
   }
   const side=w-.14-bay;
   shelves(div+.02+side/2,side,o.levels);
   let text;
   if(o.mode===2)text='Left shelf opening '+metres(shelves(left,bay,5))+' high';
   else{
     const n=o.mode+1,part=(h-.1)/n;
     for(let i=0;i<n;i++)hanging(r,left,h-.18-i*part,-.27,bay,part-.36);
     text='Total rail length '+metres(n*bay)+' · each bay '+metres(part)+' high';
   }
   return {text,detail:[.18,.2,2.25,0,h/2,-.18]};
 }
});
series({
 group:'Wardrobe access',selector:'Wardrobe front',question:'How much space does an open wardrobe really need?',
 refs:'closetPlanning closetOptions',
 note:'Hinged doors can uncover all the storage at once. Bypass doors slide past each other and keep part of the wardrobe covered. The open bay removes both restrictions while exposing the contents. Model measurements use panel centerlines and ignore handles, thickness and track tolerances.',
 test:'Open both closed systems fully and compare the view into the left and right bays. In Plan slide the bench toward the wardrobe. Which mechanism can still move? Try extending a drawer behind the visible opening.',
 controls:{
  motion:control('Front travel',0,100,75,5,'%'),
  cabinet:control('Wardrobe width',1.2,2.4,1.8),
  aisle:control('Bench distance',.45,1.5,.9),
  tall:control('Wardrobe height',1.65,2.25,2.1)
 },inactive:o=>({motion:o.mode===2?'Open shelves have no moving front.':''}),
 more:'wood palette paint floor fill light',defaults:{wood:1,palette:1},
 rows:[
  ['wardrobe-hinges','Hinged wardrobe','Hinged pair',
   'At full swing both bays are visible together. The free ends of the doors take space from the aisle in front.',
   'Use Plan and move the bench into the arcs.',
   'A user also needs standing room. This check compares only the projecting leaf with the bench line.',
   'Open two wardrobe doors over the aisle. Preserve the case and mark the maximum projection in front of it.',
   'Compare the projected door tip with the nearest obstruction at half and full travel.'],
  ['bypass-doors','Bypass wardrobe','Sliding pair',
   'Two overlapping tracks let a panel slide in front of its neighbor. The aisle stays free of a swing, but only one bay can open fully.',
   'Follow the left panel across the folded items on the right.',
   'An internal drawer may need its own full width exposed. A sliding pair can block it at the center.',
   'Put two bypass panels on parallel tracks over the existing cabinet. Preserve the aisle and shelf layout.',
   'At full travel check which section is exposed and verify any internal pull-out can pass through that aperture.'],
  ['open-wardrobe','Open wardrobe','Open bays',
   'Removing the door fronts makes both storage types visible at once and leaves the aisle clear for reaching inside.',
   'Look at the shelves and garment colors from across the room.',
   'Open shelving exposes visual clutter and offers less protection from dust.',
   'Remove the fronts from a divided wardrobe. Preserve all shelf locations and the adjacent bench.',
   'Check both bays at once and compare the exposed contents with the room’s visual focus.']
 ],pair:[[0,1,'Swing space or partial access?','Follow the bench line as the doors open.'],[1,2,'What stays hidden?','Count how many shelf bays you can see.']],
 draw(r,o){
  const {box,metal,grain,shine,wood,A,B,D}=r,w=o.cabinet,h=o.tall,tr=o.motion/100;
  carcass(r,w,h,.62);
  box(wood,0,h/2,-.31,.04,h-.1,.61,grain);
  hanging(r,-w/4,h-.2,-.29,w/2-.06,h-.6);
  for(let i=0;i<4;i++){
    const y=.08+i*(h-.15)/4;
    box(wood,w/4,y,-.3,w/2-.064,.032,.55,grain);
    folded(r,w/4,y+.017,-.25,Math.min(.5,w/2-.16),.36,i%2+3);
  }
  for(const s of [-1,1])if(o.mode<2){
    const t=o.mode===0?tr*Math.PI/2:0,turn=s*t;
    const px=s*w/2-s*w/4*Math.cos(turn)+(o.mode===1&&s<0?tr*w/2:0),pz=.03+Math.sin(t)*w/4+(o.mode===1&&s<0?.06:0);
    box(A,px,h/2,pz,w/2-.012,h-.04,.04,r.fabric,turn);
    box(metal,px-s*w*.2*Math.cos(turn)+.038*Math.sin(turn),h*.51,pz+s*w*.2*Math.sin(turn)+.038*Math.cos(turn),.025,.32,.034,shine,turn);
    if(!o.mode)ring(r,s*w/2,.03,w/2,w/2,.05,teal,s<0?0:Math.PI/2,s<0?Math.PI/2:Math.PI);
  }
  for(const s of [-1,1])box(wood,s*w*.42,.195,o.aisle+.22,.06,.37,.38,grain);
  r.put(r.round,r.fabric,B,0,.427,o.aisle+.22,w+.15,.14,.44);
  ruler(r,w/2+.21,0,w/2+.21,o.aisle);
  return {text:o.mode===0?'Bench line minus door reach '+metres(o.aisle-.03-w/2*Math.sin(tr*Math.PI/2)):
    'Exposed width '+metres(o.mode===1?w/2*tr:w),detail:[.45,.49,2.2,0,h/2,.16]};
 }
});
series({
 group:'Drawer travel',selector:'Runner',question:'Why is the back of a deep drawer hard to see?',
 refs:'runnerDetails closetPlanning',
 note:'Blum lists both partial and full extension runners. Here a nominal partial slide travels 70% of drawer depth at maximum. This chosen fraction only illustrates the mechanism. Full extension exposes the whole modeled tray. Longer travel also needs more vacant space in front of the cabinet.',
 test:'In Plan set drawer depth to 0.50 m and pull to 100%. The partial example leaves 0.15 m under the counter. Change only the runner. Compare the newly revealed back row with the free floor ahead.',
 controls:{
   travel:control('Pull',0,100,100,5,'%'),
   drawer:control('Drawer depth',.35,.75,.55),
   spanCase:control('Case width',.8,1.65,1.3),
   approach:control('Space in front',.35,1.35,.95)
 },more:'wood palette floor paint light fill',defaults:{palette:0,paint:0,wood:1},
 rows:[
  ['partial-extension','Partial-extension drawer','Partial extension',
    'The drawer stops before the back edge reaches the cabinet front. The top still covers the rear row.',
    'Use Detail. Compare the color strips in the drawer with those hidden under the top.',
    'A shallow tray may not need full travel. Visibility and reach also depend on its height and contents.',
    'Limit drawer travel to a fraction of its depth, preserving the cabinet size. Show how much of the rear remains hidden.',
    'At full pull subtract travel from drawer depth. Compare that length with the obscured part of the tray.'],
  ['full-extension','Full-extension drawer','Full extension',
    'Bringing the back edge to the front exposes the entire tray from above. The open drawer uses more aisle depth.',
    'Look straight down at the back row and the bench opposite it.',
    'The footprint alone cannot tell whether the hardware supports a load. Use real runner specifications for construction.',
    'Extend the drawer until its back edge clears the surrounding case. Keep internal depth and bench position unchanged.',
    'Check the drawer from above, then compare its furthest front edge with opposite furniture.']
 ],pair:[[0,1,'How much drawer is exposed?','In Plan compare the last visible row and the aisle in front.']],
 draw(r,o){
  const {box,A,B,C,D,wood,grain,metal,shine}=r,w=o.spanCase,d=o.drawer,f=d*o.travel/100*(o.mode?1:.7);
  carcass(r,w,.95,d+.09);
  for(let j=0;j<3;j++){
    const y=.205+.27*j,z=j===2?f:0;
    box(wood,0,y-.095,z-d/2,w-.13,.022,d,grain);
    for(const s of [-1,1])box(wood,s*(w/2-.078),y,z-d/2,.024,.185,d,grain);
    box(wood,0,y,z-d+.014,w-.13,.19,.028,grain);
    box(j===2?A:D,0,y,z+.017,w-.055,.25,.034);
    box(metal,0,y,z+.05,.29,.02,.036,shine);
    if(j===2)for(let k=0;k<6;k++)for(let i=0;i<3;i++)
      box([A,B,C,D,wood,B][k],(i-1)*(w-.2)/3,y,z-.015-(d-.05)*(k+.5)/6,(w-.21)/3-.01,.147,(d-.05)/6-.009);
  }
  box(wood,0,.34,o.approach+.225,w+.41,.68,.45,grain);
  box(B,0,.725,o.approach+.225,w+.45,.09,.45);
  ruler(r,w/2+.34,0,w/2+.34,f);
  return {text:'Covered '+metres(d-f)+' · clear to bench '+metres(o.approach-f-.068),detail:[.31,1.02,3.04,0,.64,.26]};
 }
});
})();
