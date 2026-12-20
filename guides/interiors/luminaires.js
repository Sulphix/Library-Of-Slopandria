// Optical geometry is illustrative. The WebGL point and spot sources carry
// arbitrary strengths. No illuminance, product photometry or glare ratings.
(()=>{
'use strict';
const g=window.guide,{control,choice,models,series,metres}=g.room,pi=Math.PI;
Object.assign(g.sources,{
  shield:['ERCO · shielding angle of a downlight','https://www.erco.com/en/designing-with-light/lighting-knowledge/lighting-technology/shielding-angle-7568/'],
  beamWidth:['ERCO · beam diameter and mounting distance','https://www.erco.com/en/knowledge/glossary/light-beam-diameter/'],
  dinnerLight:['licht.de · lighting the dining table (PDF)','https://www.licht.de/fileadmin/Publications/licht-wissen/0908_lw14_E_Home_Lighting_web.pdf#page=33'],
  globeLamp:['Artemide · glass sphere diffuser on the Castore suspension lamp','https://www.artemide.com/en/subfamily/24759/castore-sospensione'],
  wallBeams:['Artemide · turning the dominant beam up or down','https://www.artemide.com/en/subfamily/749056/molla'],
  indirectWall:['Artemide · direct and indirect emission on Hoy Wall','https://www.artemide.com/en/subfamily/4746483/hoy-wall'],
  diffuseLight:['ERCO · lighting through reflection from a surface','https://www.erco.com/en/knowledge/fundamentals/indirect-lighting/']
});
const dusk={light:0,fill:25,paint:0,temp:1,palette:1,wood:1,grid:0,finish:0};
const power=control('Fixture output',15,165,105,5,'%','Relative render strength. Compare within a fixture type.');
const temp=g.roomFields.temp;
function aperture(distance,radius,recess,eyeDistance,eyeBelow){
  const half=Math.atan2(radius,recess),shield=pi/2-half;
  return {half,shield,reach:distance*radius/recess,visible:Math.atan2(eyeBelow,eyeDistance)>shield}
}
models.aperture=aperture;
// The drum has an open underside and real walls so it can occlude the source.
function drum(r,y,a,h,color){
  const n=40,d=2*pi/n;
  for(let i=0;i<n;i++){
    const t=i*d;
    r.box(color,a*Math.sin(t),y-h/2, a*Math.cos(t),2*a*Math.tan(d/2)+.002,h,.008,r.shine,t)
  }
  r.cyl(color,0,y,0,a+.005,.015,r.shine);
  r.cyl(r.metal,0,y+.021,0,.048,.048,r.shine);
}
series({
 group:'Table pendants',selector:'Fixture study',
 question:'How do I keep light on the table and the bright lamp out of a diner’s eyes?',
 refs:'shield beamWidth dinnerLight globeLamp',
 note:'ERCO distinguishes how wide the light spreads from the angle that hides a source. Here a point inside an open circular drum sets both. The readout follows a ray through the rim to the table plane. Manufacturer beam diameters usually use a measured intensity boundary, which can differ. The globe uses a point to suggest broad emission. Finite light sources, glass diffusion and glare are simplified.',
 test:'Select Sightline and move the source deeper into the shade. Check when the line to the eye meets the side. Switch to Table pool without moving the lamp and see which place settings still receive light. The globe has no opaque rim.',
 defaults:dusk,autoDetail:true,
 controls:{
   height:control('Source above top',.65,1.55,1.05),
   radius:control('Shade radius',.1,.38,.2,.02),
   power,temp,
   recess:control('Source recess',.08,.44,.24,.02,' m','Measure from the open bottom up to the source.'),
   eye:control('Eye above floor',.95,1.35,1.2),
   distance:control('Eye from center',.65,1.85,1.25)
 },
 inactive:o=>({
   recess:o.mode===2?'The globe has no open rim.':'',
   eye:o.mode!==1?'Select Sightline to move the eye.':'',
   distance:o.mode!==1?'Select Sightline to move the eye.':''
 }),
 more:'finish wood paint fill',
 rows:[
   ['pendant-pool','Pendant pool on a tabletop','Table pool',
    'A shade blocks rays beyond its rim. Raising the light sends the same ray farther sideways before it reaches the tabletop, so the pool widens.',
    'Compare the pool with the outer plates. The readout includes rays that would reach an imaginary extension of the table.',
    'A wider pool can spill onto the floor and still look dim at the edges. Real optics may concentrate light well inside the opening.',
    'Place a shielded pendant on the dining axis. Adjust height and rim size to cover the intended place settings while preserving the table and chairs.',
    'Check the far plates, the floor just past the table and the line of sight across the meal.','pendant drop lamp light cone diameter pool of light'],
   ['shielding-angle','Shielding angle','Sightline',
    'Recessing a bright source hides it from shallow viewing angles. A diner farther out may see only the shade, even as a person close to the center sees the source.',
    'The eye is the larger bead on the right. Teal ends at a blocking surface. Orange runs to an exposed point source.',
    'This one ray tests direct visibility of the source center. A larger emitter or a shiny table can still cause glare.',
    'Recess the dining pendant source behind an opaque rim. Preserve the mounting position and draw the sightline to a seated eye.',
    'Check near and far seats. Record the shielding angle and confirm coverage of the tabletop after the adjustment.','lamp bulb glare cutoff baffle line of sight shielding angle'],
   ['opal-globe','Opal globe pendant','Globe',
    'A luminous sphere presents a broad visible surface and sends light in many directions. The table loses its sharp boundary of light and the room edges become brighter.',
    'Compare the rear wall, tabletop edge and the silhouette of the fixture with the open drum.',
    'A glowing sphere can itself become a bright distraction. This model changes the visible diffuser size while keeping the internal light at a point.',
    'Replace the opaque pendant with an opal globe at the same center height. Preserve table positions and compare broad light against the shielded version.',
    'Inspect the visible diameter from both seats and the brightness of the wall behind them.','opal glass spherical diffuser globe pendant']
 ],
 pair:[[0,1,'Beam or sightline','Read the same rim as a limit on light spread and as a screen between an eye and the source.'],[0,2,'Directed or broad light','Compare the wall and floor outside the place settings. Relative strengths are illustrative.']],
 draw(r,o){
   const {box,bar,put,cyl,ball,grain,wood,shine,white,lamp,spot,ink,bright,tint,H}=r;
   const table=.75,y=table+o.height,a=o.radius,top=y+(o.mode===2?a:.115);
   const optic=aperture(o.height,a,o.recess,o.distance,y-o.eye);
   r.table(0,0,2.1,1.08,table,true,r.topColor);
   for(const s of [-1,1]){
     for(const side of [-1,1]){
       cyl(white,side*.67,table+.012,s*.277,.186,.025,shine);
       cyl(0xc3b89e,side*.67,table+.027,s*.277,.136,.01,shine);
       box(r.metal,side*.67+.23,table+.024,s*.277,.024,.021,.235,shine)
     }
     box(wood,s*1.25,.475,0,.42,.065,.51,grain);
     box(wood,s*1.445,.75,0,.048,.57,.5,grain);
     for(const i of [-1,1])for(const j of [-1,1])box(wood,s*1.25+i*.166,.23,j*.202,.04,.46,.04,grain)
   }
   bar(ink,0,top,0,0,H,0,.012);cyl(ink,0,H-.025,0,.112,.05,shine);
   let text;
   if(o.mode===2){
     put(ball,bright,tint,0,y,0,a,a,a);
     lamp.position.set(0,y,0);lamp.intensity=o.power*.027;lamp.distance=6;
     text='Globe diameter '+metres(a*2)+' · lower edge '+metres(o.height-a)+' over top'
   }else{
     drum(r,top,a,o.recess+.115,0x32565a);
     put(ball,bright,tint,0,y,0,.036,.036,.036);
     spot.position.set(0,y,0);spot.target.position.set(0,table,0);
     spot.angle=optic.half;spot.intensity=o.power*.046;spot.castShadow=true;
     spot.penumbra=.135;spot.distance=5;spot.decay=2;
     text='Ideal cone diameter at table '+metres(optic.reach*2);
     if(o.mode===1){
       const color=optic.visible?0xde5829:0x249c95;
       const t=optic.visible?0:a/o.distance;
       put(ball,bright,color,o.distance,o.eye,0,.059,.059,.059);
       bar(color,o.distance,o.eye,0,t*o.distance,y+t*(o.eye-y),0,.012,bright);
       put(ball,bright,color,t*o.distance,y+t*(o.eye-y),0,.024,.024,.024);
       text='Shielding angle '+(optic.shield*180/pi).toFixed(1)+'° · center '+(optic.visible?'visible':'hidden')
     }
   }
   return {text,detail:[.18,.3,2.53,0,1.26,0]}
 }
});
series({
 group:'Wall luminaires',selector:'Emission',
 question:'How do I make the light travel up a wall, down it or both?',
 refs:'wallBeams indirectWall diffuseLight',
 note:'Artemide’s wall products show how two exits can carry different beams. These examples aim WebGL cones along one wall. Each cone is direct light on the receiving surface. The cutaway has no ceiling and computes no secondary bounce, so it cannot show all of the indirect light such a fixture could return to the room.',
 test:'Start with the same mounting height. Compare the upper and lower patches. Select the split light and adjust the upper beam independently. Switch the paint to charcoal to see the effect on the visible wall.',
 defaults:{...dusk,storage:1,green:1,fill:20},autoDetail:true,
 controls:{
   mount:control('Mounting height',.75,2.2,1.55),
   cone:control('Main beam width',24,120,72,2,'°'),
   power,temp,
   upperCone:control('Upper beam in pair',16,120,38,2,'°'),
   offset:control('Distance off wall',.1,.4,.16,.02)
 },
 inactive:o=>({upperCone:o.mode===2?'':'Select both beams to vary the upper one independently.'}),
 more:'paint fill h wood',
 rows:[
   ['wall-downlight','Downward wall sconce','Down',
     'A downward opening places the brightest patch below the fixture. The cone can continue across the junction between wall and floor.',
     'Lower the mounting point. See the pool on the floor move closer to the body.',
     'Low placement can send light across a glossy floor or leave a picture above the housing dark.',
     'Aim a wall sconce downward so its cone meets the wall base. Preserve the mounting axis, nearby objects and wall finish.',
     'Check where the light crosses the skirting and whether it competes with the next focal point.','wall downlight sconce pool floor wall lamp'],
   ['wall-uplight','Wall uplight','Up',
     'Turning the exit upward moves the brightest surface above the fixture. A light upper wall can become part of the room’s indirect lighting.',
     'Compare the top edge of the wall and the floor with the same beam turned downward.',
     'A dark ceiling absorbs much of the incident light. The missing ceiling here also leaves the top of the beam unfinished.',
     'Direct the fixture up the wall and preserve the lower wall’s quiet tone. Keep the beam width and wall finish fixed for the first comparison.',
     'Check whether the upper patch reaches the intended detail. Test the ceiling return separately in a closed room.','uplighting wall lamp bounce indirect lighting'],
   ['up-down-sconce','Up-and-down wall light','Both',
     'Two exits can put a broad pool below and a narrow accent above. Each patch has a different reach even though both belong to one fixture.',
     'Keep the main beam wide. Narrow the upper cone and watch its first contact with the wall move away from the fixture.',
     'The bright shape can pull attention from nearby art. The split in this study is a design choice, and real products have their own distributions.',
     'Give a single wall light separate upper and lower beams. Preserve the mounting height and make one direction visually dominant.',
     'Compare the two patch widths and their first contact with the wall. Inspect nearby artwork for spill.','bidirectional up down lights wall sconce direct indirect']
 ],
 pair:[[0,1,'Aim down or up','The fixture stays in place. Compare which wall edge receives light.'],[0,2,'One exit or two','Look for the narrower patch above the same fixture body.']],
 draw(r,o){
   const {box,cyl,bright,ink,shine,Z,metal,tint,secondary,spot}=r;
   const y=o.mount,z=-Z+o.offset;
   box(ink,0,y,-Z+.018,.2,.24,.036,shine);
   box(metal,0,y,-Z+o.offset/2,.055,.06,o.offset,shine);
   cyl(0x224148,0,y,z,.097,.285,shine);
   function aim(source,direction,angle,share){
     const u=y+direction*.145;
     cyl(metal,0,u,z,.098,.02,shine);
     cyl(tint,0,u+direction*.011,z,.084,.004,bright);
     source.visible=true;
     source.position.set(0,u+direction*.016,z);
     source.target.position.set(0,u+direction,z);
     source.angle=angle*pi/360;
     source.color.set(tint);source.intensity=o.power*.015*share;
     source.castShadow=false;source.penumbra=.35;source.distance=4;source.decay=1
   }
   aim(spot,o.mode===1?1:-1,o.cone,o.mode===2?.65:1);
   if(o.mode===2)aim(secondary,1,o.upperCone,.35);
   const gap=deg=>metres(o.offset/Math.tan(deg*pi/360));
   const text='First contact from source '+(o.mode===1?'↑ ':'↓ ')+gap(o.cone)+(o.mode===2?' · ↑ '+gap(o.upperCone):'');
   return {text,detail:[.18,.15,1.8,0,1.44,-Z+.27]}
 }
});
})();
