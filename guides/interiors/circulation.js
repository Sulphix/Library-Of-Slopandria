// Footprints, movement envelopes and a shared cutaway at full model scale.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,ring,ruler,outline,metres}=g.room;
Object.assign(g.sources,{
  accessFloor:['US Access Board · Clear floor and turning space','https://www.access-board.gov/ada/guides/chapter-3-clear-floor-or-ground-space-and-turning-space/'],
  standards:['US Department of Justice · 2010 ADA Standards, sections 304–305','https://www.ada.gov/law-and-regs/design-standards/2010-stds/'],
  doorways:['US Access Board · Door geometry and approaches','https://www.access-board.gov/ada/guides/chapter-4-entrances-doors-and-gates/'],
  foldDoor:['Johnson Hardware · Folding door layouts (PDF)','https://www.johnsonhardware.com/content/Images/uploaded/Installation/FD/INFDCLRS.pdf#page=1'],
  slideDoor:['Johnson Hardware · Wall-mounted sliding door','https://www.johnsonhardware.com/2610f-wall-mount-sliding-door-hardware'],
  pocketDoor:['Johnson Hardware · Pocket frame','https://www.johnsonhardware.com/1560-series-pocket-door-frame-kits'],
  deskView:['OSHA · Monitor placement and viewing angle','https://www.osha.gov/etools/computer-workstations/components/monitors/'],
  deskLegs:['OSHA · Desk surfaces and leg space','https://www.osha.gov/etools/computer-workstations/components/desks']
});
const teal=0x136569,rust=0xb53f22,inch=.0254;
function doorMotion(mode,width,fraction){
  const angle=(mode===4?86:90)*Math.PI/180*fraction;
  const half=width/2,panels=[];
  const hinged=(x,w,dir=1,angleFactor=1,z=0)=>{
    const dx=w*Math.cos(angle)*dir,dz=w*Math.sin(angle)*angleFactor;
    panels.push({x:x+dx/2,z:z+dz/2,w,turn:-dir*angleFactor*angle});
    return [x+dx,z+dz];
  };
  if(mode===0)hinged(-half,width);
  if(mode===1){hinged(-half,half);hinged(half,half,-1)}
  if(mode===2||mode===3)panels.push({x:-fraction*width,z:mode===2?-.11:.045,w:width,turn:0});
  if(mode===4){
    const [x,z]=hinged(-half,half);
    hinged(x,half,1,-1,z);
  }
  return {panels,reach:mode===2||mode===3?0:Math.sin(angle)*(mode===0?width:half),slide:mode===2||mode===3?width*fraction:0};
}
models.doorMotion=doorMotion;
series({
 group:'Moving doors',selector:'Door motion',question:'Where does the door go when I open it?',
 refs:'doorways foldDoor pocketDoor slideDoor',
 note:'A hinge sweeps a sector in plan. A pocket frame conceals a sliding panel between wall faces. A surface track parks it over the finished wall. These are schematic panels. The readout measures the leading edge from the hinge line, or travel along the track, omitting thickness and handles. The Access Board measures a clear opening differently, between finished obstructions with the door open.',
 test:'In Plan set the opening to 1 m and travel to 100%. A single leaf reaches 1 m. The two half leaves each reach 0.50 m. Then try the two sliding mechanisms and inspect the wall to the left.',
 controls:{
  travel:control('Door travel',0,100,75,5,'%','Hinges turn up to 90°. The folding example stops at 86° to leave a stack.'),
  bay:control('Opening width',.8,1.6,1,.05),
  position:control('Opening offset',-.65,.65,0,.05),
  panel:control('Panel height',1.8,2.25,2.1,.05)
 },more:'paint wood palette floor w d sun light fill',defaults:{palette:1,wood:1,paint:0},
 rows:[
  ['door-swing','Single door swing','Single hinge',
    'The free edge travels in an arc around a fixed hinge. A wider door needs a deeper clear sector when open.',
    'In Plan watch the corner of the leaf and the teal quarter circle.',
    'The panel can clear an object at the end of the swing and still hit it halfway through.',
    'Draw the full door sweep in plan. Keep the opening fixed and move nearby furniture clear of every intermediate angle.',
    'Test closed, halfway and fully open. Check the handle side as well as the free corner.'],
  ['double-leaf','Double-leaf door','Paired hinges',
    'Splitting a wide opening lets each leaf swing on half the radius. Two shorter arcs share the same threshold.',
    'Find the open wedge between the two inner edges.',
    'Opening just one leaf can leave too little clear width. The two leaves move together here.',
    'Split the opening into equal swinging leaves with hinges on the outer jambs. Keep the total width unchanged.',
    'Compare each swing radius with half the original leaf width, then inspect passage with one leaf shut.'],
  ['pocket-door','Pocket door','Pocket',
    'The moving leaf disappears between wall faces. A reserved cavity beside the opening replaces the swing in front.',
    'Use Plan and find the timber strip inside the wall to the left of the opening.',
    'A pocket needs an uninterrupted cavity. The model omits the track, blocking, handle and service conflicts.',
    'Slide the panel into a wall pocket. Reserve its entire storage length and keep the opening centered.',
    'Inspect a cutaway in closed and open states. Check the pocket against adjacent wall openings.'],
  ['surface-slider','Surface sliding door','Surface track',
    'A sliding leaf can park over a finished wall. The track avoids a floor arc but occupies the wall beside the opening.',
    'Compare the exposed panel and overhead rail with the hidden pocket leaf.',
    'Switches, shelves and trim along the travel path can obstruct the panel.',
    'Use a visible sliding track above the door. Preserve the threshold and keep the adjacent wall clear for the leaf.',
    'At full travel inspect the panel edges and the wall area now hidden behind it.'],
  ['bifold-door','Bifold door','Two folding panels',
    'One panel folds back on its neighbor while the free end follows the rail. The middle hinge projects into the room.',
    'Track the elbow in Plan. The right edge stays on the rail.',
    'The folded stack occupies some opening width. Real hinges, pivots and tracks determine its exact size.',
    'Fold two equal panels toward one jamb. Keep their combined length and constrain the far end to the track.',
    'Step through several positions. Confirm the shared hinge stays joined and the moving end stays on the track.']
 ],
 pair:[[0,1,'One leaf or two?','Compare the radius of each arc at the same opening width.'],[2,3,'Inside or over the wall?','Look along the track from above.'],[0,4,'Swing or fold?','Watch how far the middle hinge projects.']],
 draw(r,o){
   const {box,bar,put,cube,W,wood,grain,metal,shine,white,base,ink,A,B,C,D}=r;
   const x=o.position,z=-.38,w=o.bay,h=o.panel,l=x-w/2,u=x+w/2;
   const a=doorMotion(o.mode,w,o.travel/100);
   for(const [from,to] of [[-W,l],[u,W]]){
     const center=(from+to)/2;
     for(const side of [-.04,-.18])box(B,center,(h+.16)/2,z+side,to-from,h+.16,.04);
     box(wood,center,.07,z-.01,to-from,.14,.035,grain);
     if(o.mode!==2||from===u)box(wood,center,h+.145,z-.1,to-from,.04,.2,grain);
     else for(const side of [-.04,-.18])box(wood,center,h+.145,z+side,to-from,.04,.04,grain);
   }
   for(const side of [l-.033,u+.033])box(wood,side,h/2,z-.012,.066,h,.08,grain);
   box(wood,x,h+.065,z-.09,w+.14,.13,.21,grain);
   box(C,x,.018,z-.07,w,.036,.16,grain);
   if(o.mode===3)bar(ink,l-w,h+.12,z+.052,u,h+.12,z+.052,.024,shine);
   for(const p of a.panels){
     const c=Math.cos(p.turn),s=Math.sin(p.turn);
     const block=(color,off,y,face,width,height,depth,m=grain)=>box(color,x+p.x+c*off+s*face,y,z+p.z-s*off+c*face,width,height,depth,m,p.turn);
     block(wood,0,h/2,0,p.w-.008,h-.044,.038);
     block(C,0,h-.02,0,p.w-.008,.01,.038,base);
     block(A,0,h*.61,.021,p.w-.105,h*.593,.007,base);
     block(A,0,h*.177,.021,p.w-.105,h*.20,.007,base);
     const pos=p.w*.34*(o.mode===1&&p.x>0?-1:1);
     block(metal,pos,.97,.033,.043,.19,.02,shine);
     if(o.mode===3)for(const side of [-1,1])block(ink,p.w*.35*side,h+.049,0,.045,.18,.04,shine);
   }
   if(o.mode===0)ring(r,l,z,w,w,.036,teal,0,Math.PI/2);
   if(o.mode===1||o.mode===4)ring(r,l,z,w/2,w/2,.036,teal,0,Math.PI/2);
   if(o.mode===1)ring(r,u,z,w/2,w/2,.036,teal,Math.PI/2,Math.PI);
   if(o.mode===2||o.mode===3)ruler(r,l,z+.25,l-w,z+.25,.045,teal);
   // A narrow bench behind the divider provides a fixed depth cue.
   box(wood,0,.23,-r.Z+.46,1.6,.38,.54,grain);
   put(r.round,r.fabric,D,0,.475,-r.Z+.46,1.62,.14,.55);
   return {text:o.mode===2||o.mode===3?'Travel to the left '+metres(a.slide)+(l-w<-W-1e-8?' · insufficient wall length':''):'Projection from hinge line '+metres(a.reach),
           detail:[.2,.36,1.75,x,1.08,z]};
 }
});

// Inch dimensions are converted once. The T is a union of two rectangles.
// This geometric overlap test intentionally ignores knee and toe clearances.
function footprint(mode,cx,cz,p){
 const circle=mode===0,w=(mode===2?30:mode===3?48:60)*inch,d=(mode===2?48:mode===3?30:60)*inch;
 const rects=mode===1?[[cx,cz-12*inch,w,36*inch],[cx,cz+18*inch,36*inch,24*inch]]:[[cx,cz,w,d]];
 const overlap=circle?
   Math.hypot(Math.max(0,Math.abs(cx-p.x)-p.w/2),Math.max(0,Math.abs(cz-p.z)-p.d/2))<w/2-1e-8:
   rects.some(([x,z,a,b])=>Math.abs(p.x-x)<(a+p.w)/2-1e-8&&Math.abs(p.z-z)<(b+p.d)/2-1e-8);
 return {cx,cz,w,d,rects,circle,overlap};
}
models.footprint=footprint;
series({
 group:'Movement footprints',selector:'Floor template',question:'Can a person turn here or just approach a surface?',
 refs:'accessFloor standards',
 note:'The US Access Board illustrates distinct spaces for a turn and for an approach. These templates use the inch dimensions in sections 304 and 305 of the US 2010 ADA Standards. The turn uses a 60-inch circle or a T inside a 60-inch square with 36-inch arms and stem. The approach uses a 30 by 48-inch rectangle. The experiment checks a single movable stool. It omits allowed overlaps, approach routes, slopes and other conditions. A real user or mobility aid may need more room.',
 test:'Choose Plan. Place the stool at the lower right corner of the square around the turning circle, then compare the circle and T without moving the stool. Compare the long dimension of the two rectangles at the cabinet.',
 controls:{
   stoolX:control('Stool across',-1.6,1.6,.85,.05,' m','Negative moves the stool left of the room center.'),
   stoolZ:control('Stool from cabinet',.3,2.4,1.35,.05),
   stoolSize:control('Stool width',.3,.85,.55),
   cross:control('Template offset',-1.1,1.1,0,.05)
 },more:'wood palette floor paint w d fill',defaults:{palette:1,wood:0,paint:3,floor:2,pitch:.4},
 rows:[
  ['turning-circle','Circular turning space','Circular turn',
   'A round floor template tests a continuous area around a center. A stool can occupy a square corner outside that circle.',
   'Look down from Plan. Move the stool sideways until its nearest corner enters the circle.',
   'The circle represents one reference envelope. It cannot predict how every mobility aid turns.',
   'Overlay a scaled turning circle beside the cabinet and keep the same reference point as the surrounding fixture plan.',
   'Move an obstruction across the curved boundary. Verify tangency and a small intrusion independently of the bounding square.'],
  ['turning-t','T-shaped turning space','T turn',
   'A crossbar and stem leave two corners open for furniture. This template represents the space for a maneuver with changes in direction.',
   'Compare the stool against the narrow stem, then slide it toward the wider crossbar.',
   'Turning ability varies. A clear stem is only part of the maneuver, and the route into the T also matters.',
   'Compare a scaled T-shaped turning envelope with a circle at the same cabinet. Preserve the orientation of the approach.',
   'Test the two open corners, then the end of the crossbar and the center of the stem. Confirm that only true intersections register.'],
  ['forward-approach','Forward approach space','Forward approach',
   'A person facing the cabinet uses the longer side of the floor template in front of it. Less of the template runs along the wall.',
   'Compare the short edge at the cabinet with the depth extending toward you.',
   'An open floor rectangle alone cannot show whether a user can get close enough or reach a control.',
   'Mark a forward approach at the cabinet front. Preserve the fixture and show how far the template projects into the room.',
   'Inspect the clear area, the route to it and any separate knee or toe requirements with the actual design team.'],
  ['parallel-approach','Parallel approach space','Parallel approach',
   'Rotating the approach rectangle puts its long side along the cabinet. An object beside the cabinet can now obstruct it.',
   'Move the stool closer to the cabinet and compare the two approach orientations.',
   'A parallel approach may be unsuitable for the intended task. The study does not check reach or any particular installation.',
   'Draw the parallel approach beside the same cabinet. Keep the front edge fixed while rotating the reference rectangle.',
   'Check the width along the cabinet and test side obstructions with the same floor area.']
 ],
 pair:[[0,1,'Circle or three-point turn?','Compare the front corners in Plan.'],[2,3,'Approach straight on or sideways?','Look at the same stool beside both rectangles.']],
 draw(r,o){
  const {box,put,round,fabric,ao,wood,grain,metal,shine,white,A,B,C,D,Z}=r;
  const z=-Z+.79,s={x:o.stoolX,z:z+o.stoolZ,w:o.stoolSize,d:o.stoolSize};
  const h=footprint(o.mode,o.cross,0,s).d;
  const m=footprint(o.mode,o.cross,z+h/2,s),color=m.overlap?rust:teal;
  box(wood,0,.46,z-.3,3.8,.92,.6,grain);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.622;
    box(B,x,.47,z-.01,.61,.8,.02);
    box(metal,x,.724,z+.014,.21,.025,.038,shine);
  }
  box(D,0,.964,z-.3,3.85,.075,.6);
  r.vase(-1.35,1.001,z-.33,C);
  if(m.circle)ring(r,m.cx,m.cz,m.w/2,m.d/2,.04,color);
  else if(o.mode===1){
    const x=m.cx,side=m.w/2,leg=18*inch;
    const points=[[-side,0],[side,0],[side,36*inch],[leg,36*inch],[leg,m.d],[-leg,m.d],[-leg,36*inch],[-side,36*inch],[-side,0]];
    for(let i=1;i<points.length;i++){
      const [x1,z1]=points[i-1],[x2,z2]=points[i];
      r.bar(color,x+x1,.038,z+z1,x+x2,.038,z+z2,.015,r.bright);
    }
  }else outline(r,m.cx,m.cz,m.w,m.d,.04,color);
  ao(s.x,.018,s.z,s.w*1.6,s.d*1.6);
  put(round,fabric,A,s.x,.25,s.z,s.w,.46,s.d);
  outline(r,s.x,s.z,s.w,s.d,.49,color);
  return {text:['60 in diameter','60 in overall · 36 in arms','30 × 48 in','48 × 30 in'][o.mode]+
   (m.overlap?' · stool overlaps':' · no stool overlap'),detail:[.04,1.48,2.3,o.cross,.36,z+.86]};
 }
});
})();
