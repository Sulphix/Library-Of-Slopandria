// Cabinet runs carry the work centers, their measurements and the drawing.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,ring,ruler,metres}=g.room;
const planning='https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf#page=';
Object.assign(g.sources,{
 kitchenLayouts:['IKEA · Comparing five kitchen layouts','https://www.ikea.com/us/en/rooms/kitchen/how-to/kitchen-layout-ideas-for-the-best-workflow-pubaa839870/'],
 galley:['IKEA · Parallel kitchen examples','https://www.ikea.com/gb/en/rooms/kitchen/parallel-kitchens-pubda80b1d0/'],
 triangle:['NKBA · The three work centers (PDF)',planning+'4'],
 counters:['NKBA · Sink landing areas (PDF)',planning+'13'],
 preparation:['NKBA · Continuous preparation space (PDF)',planning+'14'],
 kitchenAisle:['NKBA · Work aisle measurement (PDF)',planning+'6'],
 openingConflict:['NKBA · Door and appliance interference (PDF)',planning+'3'],
 cornerDrawer:['Blum · Full-extension corner drawer','https://www.blum.com/sg/en/products/cabinet-applications/space-corner/overview/'],
 cornerCarousel:['IKEA · Rotating corner shelves','https://www.ikea.com/us/en/p/utrusta-wall-corner-cabinet-carousel-80265647/']
});
const teal=0x187577,rust=0xb53f22,half=Math.PI/2;
function basis(x,z,a){
 const c=Math.cos(a),s=Math.sin(a);
 return (u,v)=>[x+u*c+v*s,z-u*s+v*c];
}
// The center of a cabinet run is x,z. Its front projects 0.32 m toward a.
function cabinets(r,x,z,a,w,face=r.B){
 const xy=basis(x,z,a);
 const local=(color,dx,y,dz,width,h,depth,surface)=>{
   const [px,pz]=xy(dx,dz);r.box(color,px,y,pz,width,h,depth,surface,a);
 };
 local(r.wood,0,.066,0,w-.068,.13,.5,r.grain);
 local(r.wood,0,.496,-.018,w,.75,.585,r.grain);
 local(r.D,0,.88,0,w,.065,.64);
 const n=Math.max(1,Math.round(w/.55));
 for(let k=0;k<n;k++){
   const shift=w*((k+.5)/n-.5);
   local(face,shift,.49,.282,w/n-.01,.707,.041);
   local(r.metal,shift,.77,.31,Math.min(w/n*.54,.19),.022,.026,r.shine);
 }
}
function refrigerator(r,x,z,a){
 const xy=basis(x,z,a);
 const block=(color,dx,y,dz,w,h,d)=>{const [u,v]=xy(dx,dz);r.box(color,u,y,v,w,h,d,r.shine,a)};
 block(0x758384,0,.984,-.026,.755,1.93,.587);
 block(0xc9d2cd,0,1.256,.295,.748,1.38,.05);
 block(0xb9c2bd,0,.288,.295,.748,.526,.05);
 block(r.ink,.285,1.128,.33,.029,.55,.033);
 block(r.ink,0,.48,.33,.53,.024,.033);
}
function sink(r,x,z,width=.695){
 const {box,bar,shine,metal}=r;
 box(0xb6cfcc,x,.92,z,width,.018,.446,shine);
 box(0x455b61,x,.931,z,width-.065,.01,.382,shine);
 box(0x729e9f,x,.938,z,width-.134,.002,.33,shine);
 r.cyl(0x26373a,x,.94,z+.064,.035,.01,shine);
 bar(metal,x,.915,z-.25,x,1.18,z-.25,.017,shine);
 bar(metal,x,1.18,z-.25,x,1.18,z-.078,.017,shine);
 bar(metal,x,1.18,z-.078,x,1.112,z-.078,.017,shine);
}
function hob(r,x,z,a){
 const xy=basis(x,z,a);
 r.box(r.ink,x,.93,z,.66,.036,.52,r.shine,a);
 for(const side of [-1,1])for(const end of [-1,1]){
  const [u,v]=xy(side*.165,end*.124);
  r.cyl(0xd0c8b1,u,.952,v,.105,.01,r.shine);
  r.cyl(0x42413f,u,.958,v,.083,.01,r.shine);
 }
}
function plan(o){
 const mode=o.mode,w=o.run,edge=w/2,back=-o.d/2+.46,len=o.aisle+.64;
 const leftEnd=mode===3;
 const units=[],cold=leftEnd?[-edge+.32,back+.32+len-.38,half]:[-edge+.38,back,0];
 const wet=[-edge+1.23+(w-2.49)*o.sinkAt/100,back,0];
 let hot=[edge-.46,back,0];
 units.push([leftEnd?0:.38,back,0,leftEnd?w:w-.76]);
 if(mode===2||mode===3||mode===5){
    units.push([edge-.32,back+.32+len/2,-half,len]);
    hot=[edge-.32,back+.32+len*.55,-half];
 }
 if(leftEnd)units.push([-edge+.32,back+.32+(len-.76)/2,half,len-.76]);
 if(mode===1||mode===4||mode===5){
   const front=back+.64+o.aisle;
   const width=mode===1?w:mode===4?w*.54:w*.72-.64;
   const x=mode===5?edge-.64-width/2:0;
   units.push([x,front,Math.PI,width]);
   hot=[mode===1?w*.16:x,front,Math.PI];
 }
 const marks=[cold,wet,hot].map(([x,z,a])=>basis(x,z,a)(0,.32));
 const distance=marks.reduce((sum,[x,z],i)=>{
    const [u,v]=marks[(i+1)%3];return sum+Math.hypot(x-u,z-v);
 },0);
 return {units,cold,wet,hot,marks,distance};
}
models.kitchen=plan;
series({
 group:'Kitchen layouts',selector:'Arrangement',question:'Where will I walk between cold storage, sink and cooking?',
 refs:'kitchenLayouts galley triangle',
 note:'NKBA describes three work centers and measures the links between their front centers. The teal lines join those positions directly. The sum is a comparison for one arrangement. It ignores obstacles, door swings and separate work zones. A single-wall kitchen has a flat triangle, so moving a sink between its endpoints leaves the closed sum unchanged even as individual trips change.',
 test:'In Plan start with one wall. Slide the sink while keeping it between fridge and hob. Watch the two shorter legs trade length. Repeat with the cooktop opposite and try to minimize the closed route. Look for an obstructed segment before interpreting the number.',
 controls:{
  run:control('Back run width',3.2,5.4,4.2,.1),
  sinkAt:control('Sink along run',0,100,45,5,'%','The range excludes the end appliances and corners.'),
  aisle:control('Front aisle or return',.85,1.8,1.3,.05,' m','Clear aisle between facing counters. The L return extends a further counter depth.'),
  markers:choice('Work-center lines','Hide|Show',1)
 },inactive:o=>({aisle:o.mode===0?'A straight run has no return or opposite counter.':''}),
 more:'palette wood paint floor pitch d h sun light fill',defaults:{palette:1,wood:0,paint:0,floor:2,pitch:.4,d:4.6},
 rows:[
  ['one-wall','Single-wall kitchen','One wall',
   'Keeping every station against one wall leaves the rest of the floor open. The middle station divides one long trip into two shorter ones.',
   'In Plan slide the sink and follow the center marker between the two ends.',
   'A short closed route can conceal repeated travel between distant endpoints. This drawing leaves the other side open.',
   'Put cold storage, sink and cooking on one wall. Preserve the room and compare each trip with the full return route.',
   'Measure center fronts. With the sink between the endpoints, the closed sum should equal twice the end-to-end span.'],
  ['galley','Parallel galley','Parallel galley',
   'Facing counters place a work center across the aisle. Walking along a wall gives way to crossing and turning.',
   'In Plan widen the aisle and follow the two diagonal links to the cooktop.',
   'The work aisle can double as a through route. Open appliances and another person can change how it works.',
   'Place the cooking run opposite the sink and cold storage. Keep the existing back run and mark each center front.',
   'Compare the two crossings and the aisle with doors open. Check the effect of traffic through the ends.'],
  ['l-kitchen','L-shaped kitchen','L return',
   'Turning the counter at a corner puts the cooking station beside the main run and opens the opposite side.',
   'Look at the depth of the corner and the open end to the left.',
   'Inside corners can make storage hard to reach. The straight links omit actual turning space.',
   'Return one end of the kitchen at a right angle. Keep the sink position and put cooking along the new leg.',
   'Verify the front points on both axes. Inspect the inside corner and the uninterrupted open side.'],
  ['u-kitchen','U-shaped kitchen','U returns',
   'Two returns enclose a working bay. The cold and hot stations face each other across that bay.',
   'Follow the fridge to the left return. Compare the long cross-room link with both shorter trips.',
   'A wide U can make crossing the bay slow. A narrow one can put opposing doors in conflict.',
   'Arrange work centers on three connected sides. Maintain the back run width and leave the entry side open.',
   'Inspect the crossing length, opposing fronts and access into both corners with equipment in use.'],
  ['island-kitchen','Kitchen island','Freestanding island',
   'A detached counter creates a second working face and leaves a passage around each end.',
   'Inspect both ends of the shorter freestanding run in Plan.',
   'A detached surface uses floor around its full perimeter. The work-center measure omits approach space and services.',
   'Put a cooking island across from the main run. Maintain the shell and show the free route around each end.',
   'Check all four sides with adjacent doors open, then trace each work-center trip and through route separately.'],
  ['peninsula','Kitchen peninsula','Peninsula',
   'Joining one end of a projecting counter to the side return funnels approach around its free end.',
   'Compare the right end of the peninsula with the island at the same aisle setting.',
   'The attachment can create a dead end for other users. A similar triangle length does not guarantee similar circulation.',
   'Attach one end of the projecting counter to the return. Preserve the aisle width and compare the two approaches.',
   'Verify physical contact at the return, then trace an uninterrupted route around the remaining free end.']
 ],
 pair:[[0,1,'One line or facing counters?','Look at which trips cross the aisle.'],[2,3,'One return or two?','Compare the inside corners and the new refrigerator position.'],[4,5,'Is the counter attached?','Check where a person can enter the working bay.']],
 draw(r,o){
  const m=plan(o);
  for(const a of m.units)cabinets(r,...a);
  refrigerator(r,...m.cold);sink(r,m.wet[0],m.wet[1]);hob(r,...m.hot);
  if(o.markers){
    for(let i=0;i<3;i++){
      const [x,z]=m.marks[i],[u,v]=m.marks[(i+1)%3];
      r.bar(teal,x,1.04,z,u,1.04,v,.018,r.bright);
      r.cyl([0x324d6d,0x24adad,0xcb5530][i],x,1.047,z,.067,.041,r.bright);
    }
  }
  return {text:'Straight links, closed sum '+metres(m.distance),detail:[.18,1.25,1.55,0,.84,-.51]};
 }
});
function landing(o){
 const w=o.lengthTop,left=-w/2,right=w/2;
 const machine=o.machine,basin=o.basin;
 const available=w-basin-machine;
 const center=left+basin/2+.3+(available-.6)*o.sinkAt/100;
 const a=center-basin/2,b=center+basin/2;
 const gadget=o.mode===0?right-machine:o.mode===1?b+.08:(right+b-machine)/2;
 return {center,a,b,gadget,west:a-left,east:gadget-b,tail:right-gadget-machine};
}
models.landing=landing;
series({
 group:'Counter working space',selector:'Appliance placement',question:'Why does a long countertop have no useful prep space?',
 refs:'counters preparation',
 note:'NKBA distinguishes a landing area immediately beside the sink and a continuous work surface. A countertop appliance divides a run even when the sum of open lengths stays the same. Teal marks the two lengths adjoining this sink. The remaining strip beyond the appliance is separate. This comparison treats every fixture as using the full depth.',
 test:'Use Plan. With the same top, sink and appliance, compare the far end and beside-sink positions. Slide the sink until the two adjacent strips are similar. Does that also maximize the longest single prep run?',
 controls:{
   lengthTop:control('Counter length',2.4,4.6,3.2,.1),
   sinkAt:control('Sink position',0,100,35,5,'%'),
   basin:control('Sink width',.5,.9,.7),
   machine:control('Appliance width',.25,.65,.45)
 },more:'wood palette paint fill light',defaults:{palette:6,paint:0},
 rows:[
  ['prep-run','Continuous prep run','At far end',
    'Keeping an appliance at the end leaves an uninterrupted strip from the sink to the appliance. A wide task can use that whole length.',
    'Compare the lengths of the two teal brackets flanking the basin.',
    'The model measures width only. Depth, height changes and equipment use can make a strip less useful.',
    'Consolidate the open worktop by placing small equipment at the far end. Preserve the sink and total top length.',
    'Measure the longest continuous span before and after the move. Check it against the surface the task actually needs.'],
  ['landing-strip','Sink landing area','Beside sink',
    'An appliance beside the basin consumes the first stretch of surface where a wet item might be set down.',
    'Find the short bracket at the right side of the sink and the larger strip beyond the appliance.',
    'Empty counter elsewhere does not restore an immediately adjacent landing. This diagram does not specify appliance siting.',
    'Measure directly adjacent landing space on each side of the sink. Preserve the total top and show where fixtures interrupt it.',
    'Test the contact edges of the adjacent strips. Exclude every span that requires reaching over equipment.'],
  ['interrupted-worktop','Interrupted worktop','Midway',
    'Putting a bulky object in the middle splits one long area into two shorter ones. Their sum overstates the width available to a single task.',
    'Look beyond the countertop appliance for the part excluded from the right-hand bracket.',
    'A separated strip can still support a different task. Its value depends on the sequence of work.',
    'Split the working surface with a fixed-width appliance, preserving the total unoccupied length. Mark every contiguous interval.',
    'Check that free lengths still add up while the longest usable interval changes. Test one large object and two small ones.']
 ],pair:[[0,1,'Working strip or distant surface?','Check the two bracket ends nearest the sink.'],[0,2,'One long run or two short runs?','Compare the right-hand bracket and the remaining gap beyond the appliance.']],
 draw(r,o){
  const m=landing(o),x=m.gadget+o.machine/2;
  cabinets(r,0,0,0,o.lengthTop);
  sink(r,m.center,0,o.basin);
  r.put(r.round,r.shine,r.ink,x,1.109,0,o.machine,.39,.45);
  r.box(r.metal,x,1.24,.232,o.machine*.84,.055,.04,r.shine);
  r.box(r.A,x,1.064,.227,o.machine*.72,.19,.037);
  ruler(r,-o.lengthTop/2,-.18,m.a,-.18,.98);ruler(r,m.b,-.18,m.gadget,-.18,.98);
  return {text:'Beside sink '+metres(m.west)+' left · '+metres(m.east)+' right · beyond '+metres(Math.max(0,m.tail)),
    detail:[.15,.88,1.95,0,.85,0]};
 }
});
function operating(o){
 const a=o.open*Math.PI/200;
 const reach=o.leaf*(o.mode===2?o.open/100:Math.sin(a));
 return {a,reach,free:o.gapAisle-reach-o.pull};
}
models.operating=operating;
series({
 group:'An aisle in use',selector:'Moving part',question:'Can two people open equipment across an aisle at the same time?',
 refs:'openingConflict kitchenAisle',
 note:'NKBA distinguishes the working aisle measured between fronts from interference when equipment opens. The orange and teal tips here mark opposing projections in plan. Their difference in depth is a quick screen for a possible conflict. It ignores handles, panel thickness, vertical separation and the person using the equipment.',
 test:'In Plan set the aisle to 1.10 m, the moving length to 0.65 m and the opposite pull to 0.45 m. Open fully. At zero remaining span, compare a horizontal flap, a vertical leaf and a sliding basket from the side.',
 controls:{
  open:control('Opening travel',0,100,75,5,'%'),
  gapAisle:control('Closed-front aisle',.65,1.8,1.2),
  pull:control('Opposing pull-out',0,.65,.45),
  leaf:control('Moving length',.45,.75,.65)
 },more:'wood palette floor paint fill light',defaults:{palette:6,paint:0},
 rows:[
  ['drop-down-door','Drop-down appliance door','Drop-down door',
    'A bottom hinge turns a vertical front into a low shelf across the aisle. Most of the horizontal projection develops before the flap is fully open.',
    'Use Detail to find the horizontal hinge, then open the door halfway and inspect the tip from Plan.',
    'A high drawer can pass over a low flap even when their plan outlines overlap. A person still needs a place to stand.',
    'Show the full swing of a bottom-hinged appliance across a working aisle. Preserve the opposite case and drawer position.',
    'At 45° compare horizontal projection with roughly 71% of panel length. Check heights as well as plan overlap.'],
  ['appliance-swing','Side-hinged appliance','Side hinge',
    'A side hinge carries the free edge sideways as well as toward the opposite counter. The narrowest point moves as the door opens.',
    'Watch where the orange corner moves relative to the opposite drawer.',
    'The depth reading is conservative when the far edges are offset horizontally. It cannot confirm contact.',
    'Swing an appliance door from a side pivot, keeping the closed fronts fixed. Mark the leading corner through the movement.',
    'Check the relative lateral locations and heights of the projected edges throughout the swing.'],
  ['opposing-pullouts','Opposing pull-outs','Straight pull',
    'A tray slides into the aisle in proportion to travel. The opposite tray subtracts from the same free width.',
    'Open both drawers until the ticked line changes from teal to red.',
    'The depth conflict only concerns this pair of aligned cases. Traffic and operating space still need separate checks.',
    'Extend opposing pull-outs into the same aisle. Preserve the closed-front distance. Show signed separation at each travel.',
    'Subtract both extensions from the original distance. Test positive clearance, contact and overlap.']
 ],pair:[[0,1,'Same projection, different volume','Use Detail to compare the heights and the lateral sweep.'],[0,2,'Swing or straight travel?','At half travel compare the remaining depth.']],
 draw(r,o){
  const {box,put,cube,ink,wood,grain,metal,shine,A,B,C,D}=r,a=operating(o);
  const x=-o.leaf/2,z=-o.gapAisle/2,u=-z,w=o.leaf,y=.11+w/2;
  for(const s of [-1,1])cabinets(r,s*1.03,z-.32,0,1.24);
  box(ink,0,.465,z-.31,.82,.83,.62);box(D,0,.88,z-.32,.82,.065,.64);
  box(0x687977,0,.48,z+.01,.78,.74,.02,shine);
  if(!o.mode){
    put(cube,shine,A,0,.11+w/2*Math.cos(a.a),z+a.reach/2,.77,w,.046,0,a.a);
    r.bar(rust,-.38,.11+w*Math.cos(a.a),z+a.reach,.38,.11+w*Math.cos(a.a),z+a.reach,.02,r.bright);
  }else if(o.mode===1){
    const dx=Math.cos(a.a)*w;
    box(A,x+dx/2,.47,z+a.reach/2,w,.75,.044,shine,-a.a);
    r.bar(rust,x+dx,.145,z+a.reach,x+dx,.795,z+a.reach,.02,r.bright);
    ring(r,x,z,w,w,.044,rust,0,half);
  }else{
    box(wood,0,.353,z+a.reach-w/2,.735,.048,w,grain);
    for(const s of [-1,1])box(wood,s*.357,.43,z+a.reach-w/2,.018,.16,w,grain);
    box(A,0,.47,z+a.reach,.77,.31,.05);
    box(rust,0,.625,z+a.reach,.77,.026,.037,r.bright);
  }
  cabinets(r,0,u+.32,Math.PI,3.3);
  box(wood,0,.38,u-o.pull+.32,1.03,.22,.64,grain);
  box(C,0,.42,u-o.pull+.018,1.08,.32,.036);
  box(teal,0,.58,u-o.pull,1.08,.028,.034,r.bright);
  ruler(r,.83,z+a.reach,.83,u-o.pull,.084,a.free<-.00001?rust:teal);
  return {text:'Depth between projections '+metres(Math.abs(a.free)<.00001?0:a.free)+(a.free<-.00001?' · overlap in plan':''),
    detail:[1.12,.54,2.1,0,.56,0]};
 }
});
function shelf(o){
 const d=o.caseSize,angle=o.mode===1?Math.PI*o.pull/100:0,shift=o.mode===2?d*.91*o.pull/100:0;
 const radius=d*.304;
 return {angle,shift,radius,recess:d/2-shift+radius*Math.cos(angle)};
}
models.shelf=shelf;
series({
 group:'Deep storage',selector:'Shelf motion',question:'Can the item at the back come to me?',
 refs:'cornerCarousel cornerDrawer closetPlanning',
 note:'Rotating shelves bring stored objects around a pivot. A pull-out brings a group forward on runners. This open-top case isolates those two movements from the geometry of a specific corner cabinet. Recess is the signed depth of the tall amber jar center from the cabinet face. A negative reading means that center has moved beyond the front.',
 test:'In Plan take the amber jar from the rear to the front. Rotate the shelf halfway, then compare with a straight tray at half travel. Check what happens to the nearest jar in each version.',
 controls:{
   pull:control('Shelf travel',0,100,80,5,'%','Full travel means a half turn or a pull of 91% of case depth.'),
   caseSize:control('Square case side',.7,1.4,1),
   shelfHeight:control('Shelf level',.16,.63,.36,.01),
   jars:control('Stored jars',3,8,6,1,'')
 },inactive:o=>({pull:o.mode===0?'The fixed shelf stays in place.':''}),
 more:'wood palette paint floor fill light',defaults:{wood:0,paint:3,palette:0},
 rows:[
  ['fixed-shelf','Fixed deep shelf','Fixed square',
    'A fixed shelf uses the corners of a box. Items in the front row can hide the ones behind.',
    'Look at the tall amber jar in Elevation, then find it in Plan.',
    'Extra shelf depth can mean a longer reach. Low front objects may make a fixed shelf adequate.',
    'Model a fixed deep shelf at the chosen height and place a target item at the back. Preserve the case size.',
    'Measure the item center from the front edge and compare its visibility from head-on and above.'],
  ['lazy-susan','Rotating shelf','Carousel',
    'Rotation brings a rear object to the front while keeping every jar inside the circular sweep.',
    'Watch the amber jar orbit the central post. Check the unused square corners.',
    'A circular shelf gives up corner area. A tall object still needs to clear any shelf above.',
    'Replace the fixed shelf with a rotating tray inside the same case. Keep the item spacing on a constant radius.',
    'After half a turn verify that the furthest item is nearest. Check each rim against the housing along the full motion.'],
  ['pull-out-shelf','Pull-out shelf','Sliding tray',
    'A sliding shelf brings a whole group forward without changing the order of the items.',
    'Compare the amber jar with the teal line across the cabinet opening.',
    'The open tray needs free space in front. Support and tipping loads are outside this model.',
    'Translate a storage tray toward the user. Preserve the case and item order and indicate the free area ahead.',
    'Compare displacement of the front and back rows. Confirm the full tray can pass nearby obstructions.']
 ],pair:[[0,1,'Fixed shelf or carousel?','Compare the amber jar with the fixed cabinet front.'],[1,2,'Rotate or pull?','Check which jar is nearest the user after full travel.']],
 draw(r,o){
  const {box,cyl,wood,grain,metal,shine,A,B,C,D}=r,d=o.caseSize,h=o.shelfHeight,a=shelf(o);
  box(wood,0,.064,0,d,.12,d,grain);
  for(const s of [-1,1])box(wood,s*(d/2-.022),.55,0,.044,1.08,d,grain);
  box(wood,0,.55,-d/2,d,1.08,.043,grain);
  if(o.mode===1){
    cyl(D,0,h,0,d*.428,.044);
    cyl(metal,0,.583,0,.02,1.03,shine);
  }else box(D,0,h,a.shift,d-.105,.044,d-.065);
  for(let i=0;i<o.jars;i++){
    const t=2*Math.PI*i/o.jars+a.angle,x=a.radius*Math.sin(t),z=a.shift-a.radius*Math.cos(t);
    const height=i?.2:.31;
    cyl(i?[B,D,A][i%3]:0xf4a824,x,h+.022+height/2,z,d*.093,height,shine);
    cyl(i?wood:0x9d4619,x,h+.038+height,z,d*.097,.036,grain);
  }
  ruler(r,-d/2,d/2,d/2,d/2,.133);
  return {text:'Amber jar '+metres(Math.abs(a.recess))+(a.recess<0?' beyond front':' behind front'),
   detail:[.35,.67,3.45,0,.45,.28]};
 }
});
})();
