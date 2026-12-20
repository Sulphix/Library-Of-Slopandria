// Window hardware shares the opening and shadow-casting light in topic.js.
(()=>{
'use strict';
const g=window.guide,{control,choice,models,series,metres}=g.room,rad=Math.PI/180;
Object.assign(g.sources,{
  shades:['Hunter Douglas · construction of roller, Roman and cellular shades','https://www.hunterdouglas.com/stories/buyers-guides/window-shades'],
  romanShade:['Hunter Douglas · horizontal folds on a Roman shade','https://www.hunterdouglas.com/stories/buyers-guides/roman-shade-styles-defined'],
  upperShade:['Hunter Douglas · top-down and bottom-up operation','https://www.hunterdouglas.com/enhancements/top-down-and-bottom-up'],
  blindSlats:['Hunter Douglas · controlling light with tilting slats','https://www.hunterdouglas.com/stories/buyers-guides/blinds-vs-shades'],
  blindVanes:['Blinds.com · vertical blind stack placement','https://www.blinds.com/buying-guides/vertical-blinds-buying-guide'],
  shutterForms:['Shutterly Fabulous · café, full-height and split panels (PDF)','https://www.shutterlyfabulous.com/wp-content/uploads/2021/01/SF_Brochure_JAN-2021-V8-DIGITAL.pdf#page=5'],
  shutterPanels:['Shutterly Fabulous · operating tiers independently','https://www.shutterlyfabulous.com/shutters/tier-on-tier-shutters/']
});
const day={grid:0,drape:0,light:125,sun:22,fill:70,art:1,storage:1,paint:0,wood:1,palette:1};
const windowControls={window:g.roomFields.window,sun:g.roomFields.sun};
const detail=r=>[1.13,.185,2.4,-r.W+.3,(r.sill+r.lintel)/2,0];
series({
 group:'Fabric shades',selector:'Shade type',
 question:'How do I uncover part of a window and keep the rest screened?',
 refs:'shades romanShade upperShade day',
 note:'Manufacturer examples distinguish fabric wound on a tube, fabric gathered in folds and fabric forming air cells. Top-down describes which edge moves. Several constructions can use it. These opaque cutaways simplify folds and headrails to show the mechanism. They do not predict heat transfer, privacy at night or fabric transmission.',
 test:'Use Detail to compare the lower edges. Select the cellular shade, set coverage to half and switch to the top opening without changing coverage. Use Corner and raise the sun to see where the direct patch lands.',
 defaults:day,autoDetail:true,
 controls:{
   cover:control('Opening covered',25,100,65,5,'%'),
   ...windowControls,
   cloth:choice('Fabric color','Linen|Sage|Rust|Ink',1)
 },more:'grid light fill wood',
 rows:[
   ['roller-shade','Roller shade','Roller',
    'A continuous sheet winds onto a tube at the head. Lifting the lower rail gives a straight edge above a clear view out.',
    'Reduce coverage and compare the bundle at the top with the Roman folds.',
    'A flat panel can still leave side gaps. Actual visibility through a screen depends on its weave and the light on both sides.',
    'Show a roller shade above the existing opening with a continuous panel and a weighted lower rail. Preserve the sill height.',
    'Check the exposed lower view and the space the roll occupies under the lintel.','roller blind roll up window treatment'],
   ['roman-shade','Roman shade','Roman',
    'The lifted fabric gathers into horizontal folds. A visible stack stays in the opening, adding depth even where the sheet appears flat.',
    'Lift the shade. Look for the compressed folds just above the lower rail.',
    'Stack depth depends on lining and fold construction. A bulky bundle can obscure the upper window when raised.',
    'Model a Roman shade with broad folds and a compressed lower stack. Leave the surrounding frame and other lighting fixed.',
    'Compare the side profile at two heights and confirm the folds gather at the lifting edge.','fabric Roman blind folds fabric stack'],
   ['cellular-shade','Cellular shade','Honeycomb',
    'Paired pleats form hollow cells. Raising the rail compresses the cells, so many small ridges fit into a shallow height.',
    'Orbit toward the side. Trace the hollow diamonds at the end of the shade while changing coverage.',
    'A corrugated front alone cannot show whether a pocket of air exists. Performance depends on the fabric, gaps and mounting.',
    'Use a cellular shade with paired faces and visible pockets at the edge. Keep its visible coverage equal to the roller example.',
    'Compare two opening heights and confirm both faces compress together.','honeycomb window blind insulating pleat'],
   ['top-down','Top-down shade','Top opening',
    'Lowering the upper edge admits light above eye level while the sill stays covered. The same area exposed at the bottom gives a different sightline.',
    'Hold coverage constant and switch from Honeycomb to Top opening. Compare the bright strip and the floor patch.',
    'An observer above the room may still see in through the upper opening. Check the actual viewing angles.',
    'Use independent shade rails to preserve the covered lower view and admit light at the top. Keep the same fabric and uncovered area.',
    'Compare the upper and lower gaps and inspect the sightline from the street side at the intended eye height.','bottom up top down privacy shade upper rail']
 ],
 pair:[[0,1,'Roll or fold','Compare the amount of projecting fabric immediately over the clear part of the window.'],[1,2,'Broad folds or cells','Look at the side profile above the rail.'],[2,3,'Expose the top or bottom','The uncovered area stays constant. Watch the shadow move across the floor.']],
 draw(r,o){
   const {box,put,cube,fabric,bar,wood,sill,gh,lintel,W,L}=r;
   const fabricColor=[0xead8b9,0x829783,0xa84a2a,0x314358][o.cloth];
   const u=o.cover/100,h=gh*u,w=o.window+.025,x=-W+.208,top=o.mode===3?sill+h:lintel,low=top-h;
   box(wood,x,lintel+.045,0,.115,.09,w+.082,r.grain);
   box(wood,x,low+.014,0,.084,.031,w+.038,r.grain);
   box(wood,x,top-.011,0,.084,.025,w+.035,r.grain);
   function fold(y1,x1,y2,x2){
     const a=Math.atan2(y2-y1,x2-x1);
     put(cube,fabric,fabricColor,(x1+x2)/2,(y1+y2)/2,0,Math.hypot(y2-y1,x2-x1)+.002,.005,w,0,0,a)
   }
   if(!o.mode){
     const roll=Math.sqrt(.026**2+(gh-h)*.003/Math.PI);
     bar(fabricColor,x-roll,top-.016,-L-.012,x-roll,top-.016,L+.012,roll,fabric);
     box(fabricColor,x,(low+top)/2,0,.008,h,w,fabric)
   }else if(o.mode===1){
     const n=7,stack=Math.round(n*(1-u)),short=.042,tall=(h-stack*short)/(n-stack);
     let y=low;
     for(let i=0;i<n;i++){
       const step=i<stack?short:tall,bulge=i<stack?.12:.066;
       fold(y,x,y+.17*step,x+bulge);fold(y+.17*step,x+bulge,y+step,x);
       y+=step
     }
   }else{
     const n=22,step=h/n,depth=Math.sqrt(.07**2-(step*.5)**2);
     for(let i=0;i<n;i++)for(const s of [-1,1]){
       const y=low+i*step;
       fold(y,x,y+step/2,x+s*depth);fold(y+step/2,x+s*depth,y+step,x)
     }
   }
   return {text:'Clear above '+metres(lintel-top)+' · below '+metres(low-sill),detail:detail(r)}
 }
});

// The directional light points along (1, -tan(elevation), -1/4) in room
// coordinates. Project the blade section along that line onto the window.
function slats(mode,span,blade,pitchPercent,angle,sun){
  const n=Math.max(2,Math.round(span/(blade*pitchPercent/100))),pitch=span/n;
  const a=angle*rad,slope=mode?.25:Math.tan(sun*rad),s=(mode?-1:1)*Math.sin(a),c=Math.cos(a);
  const projected=blade*Math.abs(s+slope*c)+.007*Math.abs(c-slope*s);
  return {n,pitch,projected,open:Math.max(0,1-projected/pitch)}
}
models.slats=slats;
series({
 group:'Adjustable blinds',selector:'Blade direction',
 question:'Why do horizontal slats lose the sun at a different angle from vertical ones?',
 refs:'blindSlats blindVanes day',
 note:'A slat blind can remain fully extended while its blades turn. The readout projects one opaque blade, including its thickness, along this model’s sunlight onto the opening. It estimates the fraction of a repeating gap that passes a direct ray. It ignores frame edges, reflections and diffuse light. Slat dimensions are enlarged for inspection.',
 test:'Set the blade to −22° and the sun to 22°. The horizontal blades approach alignment with the rays. Change sun elevation alone. Now select vertical blades. The sun travels with fixed compass direction here, so their projected gap stays constant even as the patch moves.',
 defaults:day,
 controls:{
   angle:control('Blade tilt',-75,75,-15,1,'°','Zero points straight into the room. Positive tilt raises the inner edge of horizontal blades.'),
   chord:control('Blade depth',6,18,12,1,' cm'),
   pitchPct:control('Target pitch',70,130,95,5,'%','Spacing as a share of blade depth, adjusted to fit a whole number.'),
   sun:g.roomFields.sun
 },
 more:'window light fill wood',
 rows:[
   ['venetian-blind','Venetian blind','Horizontal',
     'The bright stripes narrow as the blade faces turn across the incoming sunlight. When the broad faces align with the rays, only thin edges block the path.',
     'Compare the stripe widths on the floor with the gaps visible from your current viewing angle.',
     'A clear view through the slats does not guarantee direct sun. The view and the light can approach the opening from different angles.',
     'Use horizontal tilting slats to control the midday patch of direct light. Preserve the opening, blade spacing and sun direction.',
     'Check the ray gap at two tilts, then inspect the view at seated height.','venetian louver horizontal blind sun screening'],
   ['vertical-blind','Vertical blind','Vertical',
     'Each hanging vane rotates around an upright axis. Sideways direction now matters most for screening the beam.',
     'Watch the gaps between vertical shadows as the blades twist. Compare with changing only the sun height.',
     'An open vertical blind still needs space for a stack at one or both sides. This study keeps the vanes spread across the opening.',
     'Set vertical vanes across the same opening, turning each around its hanging axis. Keep the full-width deployment for comparison.',
     'Inspect how much direct light gets through at two blade angles. Reserve room for the eventual stack at the selected side.','vertical vanes sliding glass door blinds']
 ],
 pair:[[0,1,'Rotate the blade axis','Keep the light and blade size fixed. Compare each set of stripes, especially by the wall.']],
 draw(r,o){
   const blade=o.chord/100,{n,pitch,open}=slats(o.mode,o.mode?o.window:r.gh,blade,o.pitchPct,o.angle,o.sun);
   const x=-r.W+.2,t=o.angle*rad;
   for(let i=0;i<n;i++){
     if(o.mode)r.put(r.cube,r.grain,r.wood,x,r.sill+r.gh/2,-r.L+(i+.5)*pitch,blade,r.gh,.007,t);
     else r.put(r.cube,r.grain,r.wood,x,r.sill+(i+.5)*pitch,0,blade,.007,o.window,0,0,t)
   }
   r.box(r.wood,x,r.lintel+.026,0,.11,.07,o.window+.075,r.grain);
   if(!o.mode)for(const s of [-1,1])r.box(r.wood,x,r.sill+r.gh/2,s*r.L*.78,.023,r.gh,.013);
   return {text:n+' blades · pitch '+metres(pitch)+' · ideal direct gap '+Math.round(open*100)+'%',detail:detail(r)}
 }
});
series({
 group:'Interior shutters',selector:'Shutter layout',
 question:'How can the bottom of a window stay private while the top opens?',
 refs:'shutterForms shutterPanels',
 note:'Café panels stop partway up the opening. Full-height panels swing as one. A tier-on-tier installation gives the upper and lower leaves independent hinges. This model also separates rotation of each panel from tilt of the slats within it. Real hinges, handles and folded stacks need additional space.',
 test:'Use Plan with the two-tier arrangement. Close the lower leaves and swing the top open. Return to Detail and tilt both sets of slats. Inspect the part of the window still screened from a straight view.',
 defaults:day,autoDetail:true,
 controls:{
   swing:control('Main leaf opening',0,90,10,5,'°','The lower pair moves independently in the two-tier version.'),
   angle:control('Louver tilt',-75,75,45,5,'°'),
   window:g.roomFields.window,
   wood:g.roomFields.wood,
   split:control('Lower panel height',35,75,55,5,'%'),
   upper:control('Upper leaf opening',0,90,70,5,'°')
 },
 more:'sun light fill',
 inactive:o=>({
   split:o.mode===1?'The full-height leaf has no division.':'',
   upper:o.mode!==2?'Select two tiers to move the upper pair separately.':''
 }),
 rows:[
   ['cafe-shutter','Café shutter','Café',
    'Lower panels interrupt views across the sill while the glass above stays clear. The top rail sets the height of that boundary.',
    'Change the lower panel height and watch the uncovered strip above the shutters.',
    'A fixed upper opening has no second layer for evening screening or high sun.',
    'Cover the lower part of the window with café shutters. Preserve the upper view and place the rail relative to the existing sightline.',
    'Check the rail height in Detail, then inspect the path of the panels in Plan.','cafe shutter half height window privacy'],
   ['full-height-shutter','Full-height shutter','Full height',
    'One frame carries the slats from bottom to top. A single swing clears the whole height while the louvers can still turn inside it.',
    'Separate two actions. Tilt the louvers with the leaf closed, then swing the leaf into the room.',
    'A deep sill display, sofa or lamp can occupy the same space as the moving leaf.',
    'Fit full-height hinged shutters with adjustable louvers. Keep the existing opening and clear the whole panel swing.',
    'Check both open and closed positions in Plan and trace the free edge past the nearest obstruction.','interior louvered panels full height shutters'],
   ['tiered-shutters','Tier-on-tier shutters','Two tiers',
    'Independent frames let the upper leaves fold inward while the lower leaves stay shut. The division adds another horizontal rail across the view.',
    'Compare the tips of the upper and lower leaves at different openings.',
    'A rail near eye height can interrupt the view. Upper leaves can collide with objects that clear the lower ones.',
    'Split the shutter vertically into independently hinged upper and lower pairs. Keep the lower screen closed while opening the upper pair.',
    'Check swing space at both elevations and align the meeting rails with an intentional horizontal line.','split window shutters tier on tier cafe shutters']
 ],
 pair:[[0,1,'Cover half or all','Compare the strip of uninterrupted sky above the same closed lower panel.'],[1,2,'One swing or two','Rotate the upper leaves separately while the lower screen stays in place.']],
 draw(r,o){
   const {box,put,cube,wood,grain,L,W,gh,sill}=r;
   const lower=o.mode===1?gh:gh*o.split/100,w=L-.014,x=-W+.175;
   function panel(s,y0,h,angle){
     const a=angle*rad,yaw=-s*a,b=h-.15,n=Math.max(2,Math.round(b/.116)),span=b/n;
     const at=u=>[x+u*Math.sin(a),s*(L-u*Math.cos(a))];
     for(const u of [.035,w-.035]){
       const [p,q]=at(u);
       box(wood,p,y0+h/2,q,.065,h-.015,.07,grain,yaw)
     }
     const [p,q]=at(w/2);
     for(const yy of [.043,h-.043])box(wood,p,y0+yy,q,.06,.073,w-.136,grain,yaw);
     for(let i=0;i<n;i++)put(cube,grain,wood,p,y0+.075+(i+.5)*span,q,1.08*span,.014,w-.14,yaw,0,o.angle*rad)
   }
   for(const s of [-1,1]){
     box(wood,x,sill+(o.mode?gh:lower)/2,s*(L+.031),.09,o.mode?gh:lower,.06,grain);
     panel(s,sill,lower,o.swing);
     if(o.mode===2)panel(s,sill+lower,gh-lower,o.upper)
   }
   const reach=w*Math.sin(rad*Math.max(o.swing,o.mode===2?o.upper:0));
   return {text:'Main rail '+metres(sill+lower)+' above floor · reach from hinge '+metres(reach),detail:detail(r)}
 }
});
})();
