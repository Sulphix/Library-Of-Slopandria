(() => {
 'use strict';
 const {lab,num,dist,fstop,offset,shutter,motion}=window.guide.photo;
 const {rad}=window.workshop;
 const {cos,sin,tan,atan,log2,sqrt,round,hypot}=Math;
 const angle=['David Hobby · Position and angle','https://strobist.blogspot.com/2007/06/lighting-102-unit-11-position-angle.html'];
 const distance=['David Hobby · Controlling distance and falloff','https://strobist.blogspot.com/2016/07/lighting-102-distance.html'];
 const size=['David Hobby · Apparent light size','https://strobist.blogspot.com/2007/07/lighting-102-unit-21-apparent-light.html'];
 const soft=['Broncolor · Hard and soft light','https://broncolor.swiss/news/hard-soft-and-diffused-light-what-is-the-difference'];
 const shape=['Broncolor · Coverage, edge, shadow and highlight','https://broncolor.swiss/news/famous-five-what-is-coverage-edge-transfer-shadow-definition-shadow-contrast-highlights'];
 const product=['Broncolor · Light shapers in product photography','https://broncolor.swiss/news/how-to-shoot-outstanding-product-photography-with-basic-light-shapers'];
 const bounce=['Nikon · Wall and ceiling bounce','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/the-basics-of-flash-photography'];
 const card=['B&H · Reflectors and negative fill','https://static.bhphotovideo.com/explora/photography/tips-and-solutions/five-budget-friendly-professional-lighting-strategies-for-creators'];
 const flag=['B&H · Scrims and flags','https://www.bhphotovideo.com/explora/photography/tips-and-solutions/using-scrims-and-flags-for-portraits'];
 const restrict=['David Hobby · Restricting light','https://strobist.blogspot.com/2007/11/lighting-102-41-restricting-light.html'];
 const grid=['Profoto · Grids and light spill','https://www.profoto.com/be/en/still-photography/experience/grids/'];
 const nikonGN=['Nikon · Manual output and guide numbers, SB-900','https://www.nikonusa.com/pdf/manuals/Speedlights/SB-900_en.pdf#page=73'];
 const canonGN=['Canon · Calculating aperture for manual flash','https://support.usa.canon.com/kb/s/article/ART117774'];
 const flash=['Cambridge in Colour · Fill and bounce flash','https://cdn.cambridgeincolour.com/tutorials/camera-flash.htm'];
 const exposure=['Cambridge in Colour · Ambient and flash exposure','https://cdn.cambridgeincolour.com/tutorials/camera-flash-2.htm'];
 const pulse=['David Hobby · Flash and continuous light','https://strobist.blogspot.com/2018/03/slc-0l-01-flash-or-continuous-light-is.html'];
 function studio(s){
   s.cast=true;s.height=357;s.target=108;s.f=45;s.n=11;s.focus=1090;
   s.softness=.035;s.rim=0;s.key=1.1;s.fill=.19;s.bulbs=.04;
 }
 function compass(k,s){
   const {box,word,oval,line}=k;
   const a=s.angle*rad,x=86,y=126,dx=40*sin(a),dy=40*cos(a);
   box(x-64,y-59,128,139,'rgba(9,24,34,.86)',8);
   oval(x,y,40,40,'rgba(125,170,167,.15)','#658486',1);
   line([[x+dx,y+dy],[x-8*dx/40,y-8*dy/40]],'#ffdd85',2);
   oval(x,y,7,7,'#ebebd4');oval(x+dx,y+dy,8,8,'#ffb927');
   word('Camera',x,190,16,'#f8f2d8',600,'center');
 }
 const fill='Room fill/0 75 5/%/Illustrative diffuse light in units of the reference source.';
 const elevation='Lamp elevation/9 75 3/°/From the desk up to the distant lamp.';
 lab({
   group:'Light direction',selector:'Key position',question:'How do I use light to describe a shape without moving the camera?',
   controls:['Rotate lamp/-28 28 2/°/Offset from the chosen starting position.',elevation,fill],defaults:[0,30,20],
   links:[angle,shape,product],heading:'Move the light around a fixed camera',
   evidence:'The overhead inset shows the direction of a distant lamp, with the camera at the bottom. The lit sides change with the surface normals. The shadow length is the ground projection of a vertical 289 mm marker at the rocket base. The renderer projects each solid onto the desk. It omits shadows that one prop might cast onto another.',
   experiment:'Pin the frontal view. Try side and back positions at the same elevation, then raise the lamp. Check which change shortened the shadow and which rotated it.',
   rows:[
     ['frontal-key','Frontal key light','A lamp near the camera lights many visible surfaces face on. Most of the cast shadow falls behind the subject.','A central reflection can obscure the porthole. Small changes in surface relief may be hard to see.','Look at the porthole, then find the shadow extending away from the camera.','Place the key near the camera axis to show the front label evenly. Preserve the subject, background and camera position.','Confirm that the cast shadow lies behind the product. Inspect the label for glare and the sides for lost relief.','direct on camera flash flat lighting'],
     ['oblique-key','Three-quarter key','An offset lamp sends more light to one side of the curved body. The gradual change across the front makes its volume easier to read.','A raised detail can cast a distracting shadow across an important mark. A flatter light may suit a document.','Compare the bright shoulder with the dimmer side of the white hull.','Turn the key off axis for a rounded highlight and legible shaded side. Hold distance, lamp output and framing fixed.','Check the brightness gradient across one material and compare the direction of its cast shadow.'],
     ['side-key','Side lighting','Light crossing the scene strikes the side strongly but skims the front. Edges and ridges gain contrast against nearby recesses.','Front-facing marks can become unreadable. A little fill may help if the marks matter as much as the texture.','Find the thin bright edge on the ring and compare it with the face of the fins.','Bring the key around to the side to reveal relief. Preserve the subject pose and the size of the light.','Check that raised edges separate without clipping. Verify that the desk shadow points away from the lamp.','raking light grazing light'],
     ['edge-key','Back and rim light','A source behind the subject catches surfaces that turn away from the camera. A bright rim separates a dark outline from its surroundings.','A flat silhouette has few surfaces to catch the light. A lamp in the frame can cause flare, which this study omits.','Lower room fill and look for the bright outline on the nose and the ringed planet.','Move the lamp behind and to one side of the subject for a narrow bright edge. Keep the camera and backdrop fixed.','Inspect the silhouette against dark and bright areas. Verify that front detail can still be controlled with fill.','kicker contour rim edge separation']
   ],
   run(s,m,a,e,h){
     studio(s);s.angle=[0,-45,-90,-148][m]+a;s.elevation=e;s.fill=h/100;
     s.label='Bearing  '+s.angle+'°    ·    Elevation  '+e+'°';
     s.left='Shadow length  '+num(289/tan(e*rad),0)+' mm';s.right='Room  '+h+'%';s.paint=compass;
   }
 });
 lab({
   group:'Apparent source size',selector:'Light path',question:'Why does a large light sometimes make a sharp shadow?',
   controls:['Source width/12 100 2/ cm/Width of the illuminated area. A bare flash uses a tenth of this width.','Source distance/60 300 10/ cm/Straight line from the effective luminous area to the rocket.',fill],defaults:[64,100,15],
   links:[size,soft,bounce,shape],heading:'Measure the luminous area as the subject sees it',
   evidence:'A flat source aimed at the rocket subtends twice the arctangent of half-width divided by distance. Output is normalized at the rocket. The preview spreads shadow edges with this angular size and broadens the highlights. A single representative blocker height sets the blur. The bounce examples use a lit wall or ceiling patch of the stated width as a virtual source. They omit room color, absorption and additional paths.',
   experiment:'Compare the bare head with a broad panel at the same distance. Double both width and distance. Look for similar edge softness and a change in brightness across depth.',
   rows:[
     ['small-source','Hard light','A small apparent source leaves little space between full illumination and full shadow. The edge looks crisp.','A hard edge can distract from the subject. Brightening the dark side changes contrast while the edge stays narrow.','Inspect the base and fin outlines in the shadow cast toward the right.','Give the lamp a small angular width for a crisp cast shadow. Preserve the center exposure and light direction.','Measure the transition across one projected edge, then compare it with a much wider emitter.','point light hard shadow'],
     ['softbox','Softbox coverage','Filling a broad panel sends rays from many angles. A point close to the shadow edge still sees part of the panel, so the edge becomes gradual.','An underfilled panel can behave like a smaller light. A front diffuser alone cannot guarantee softness.','Compare the blurred shadow and wide reflection on the nose with the bare head.','Light the whole face of a softbox and adjust its distance for a gentle shadow transition. Preserve key direction and center brightness.','Compare shadow width at the same distance from the object. Confirm the transition tightens when the panel recedes.','penumbra diffused soft light'],
     ['ceiling-bounce','Ceiling bounce','Pointing a flash up can turn a broad ceiling patch into an overhead source. Top surfaces brighten while undersides receive less direct light.','A dark, colored or distant ceiling absorbs or tints the light. The required power can exceed the flash limit.','Watch the rocket’s red cap and the underside of the planet as the light moves overhead.','Use a ceiling patch as the effective source. Preserve the framing and compensate power for bounce loss.','Inspect the top and underside separately. Check for color pickup and confirm the flash has enough output.'],
     ['wall-bounce','Wall bounce','A lit side wall returns light from off axis. Moving the bounce patch changes the shadow direction as well as the width of the reflections.','A broad neutral wall is needed for predictable color. Unwanted direct flash can add a second, harder shadow.','Compare the wall patch with the ceiling patch at equal width. Use the inset to trace the sideways shadow.','Bounce the key from a broad neutral side wall. Keep the camera fixed and prevent direct light from reaching the subject.','Check for one dominant direction, a broad reflection and no second hard shadow near the base.']
   ],
   run(s,m,width,d,h){
     studio(s);s.angle=[-58,-58,-20,-101][m];s.elevation=[35,35,73,24][m];
     s.fill=h/100;s.lightDistance=d*10;
     const w=width*(m?.01:.001);
     s.softness=w/(d*.02);
     s.label='Apparent width  '+num(2*atan(s.softness)/rad)+'°';
     s.left='Lit width  '+num(w*100)+' cm';s.right='Distance  '+d+' cm';s.paint=compass;
   }
 });
 lab({
   group:'Light falloff',selector:'Compensate with',question:'Can I make the backdrop go dark without changing its color?',
   controls:['Flash distance/0.8 4 0.1/ m/Distance to the rocket. A second meter sits 1 m farther along the same ray.','Guide number/6 18 1/ m/At ISO 100 and a fixed beam angle.','Reference f-number/4 16//Used for the starting distance.'],defaults:[2.3,12,8],
   links:[distance,nikonGN,canonGN],heading:'Compare absolute exposure with relative falloff',
   evidence:'For a small source, illumination on the same perpendicular patch falls with the square of its distance. At ISO 100 an ideal direct flash calls for an f-number equal to its guide number divided by metres. Here a second virtual meter sits 1 m behind the subject on the flash axis. Its reading excludes angle, material and occlusion. The pale tick marks reference energy. The orange tick moves by equal steps for each doubling. A trace of room light is normalized to the reference f-number. A real bounce or modifier changes the effective guide number. Available flash power and iris travel may limit compensation.',
   experiment:'Compare readings at 1 m and 2 m. Restore the subject with flash output, then try aperture compensation instead. Compare planet brightness and the width of its blurred edges.',
   rows:[
     ['inverse-square','Inverse-square falloff','Doubling the light distance spreads the same output over four times the area. A small subject facing the light receives a quarter as much.','A large panel close to the object or a shaped beam can depart from this simple rule. A moving camera alone does not move the lamp.','Double flash distance. The reference level falls by two stops and the background gap shrinks.','Move an ideal point flash while leaving its energy, beam and camera exposure fixed. Preserve object and camera positions.','Double distance and verify the direct reading on a perpendicular patch falls to one quarter. Compare that change with the more distant meter.'],
     ['distance-compensation','Flash power compensation','Restoring subject brightness with more flash power lets a distant lamp cover different depths more evenly. A close lamp isolates the front.','A lamp may run out of power. The apparent size also changes unless the emitter size is adjusted.','Compare the ringed planet at 1 m and 3 m while the reference holds steady.','Choose flash distance for the desired background falloff. Adjust energy to keep the foreground reading fixed and preserve camera settings.','Double the distance. Check for four times the energy and a smaller stop difference between the two meter planes.'],
     ['guide-number','Guide number aperture','Dividing a direct flash’s guide number by subject distance gives a starting f-number at the rated sensitivity. The aperture also changes depth of field.','A guide number applies to a particular output, sensitivity, coverage and unit system. A diffuser or bounce calls for a new check.','Increase distance and inspect the wider opening, the planet edges and the distant meter.','Calculate the starting iris from a rated direct flash and measured distance. Preserve flash output, zoom coverage and ISO.','Check that distance times the actual f-number reproduces the guide number in matching units. Confirm exposure with a test frame.','GN manual flash distance scale']
   ],
   run(s,m,d,gn,n){
     studio(s);s.angle=-23;s.elevation=21;s.fill=.027;s.bulbs=.024;s.lightDistance=d*1000;
     s.n=m===2?gn/d:n;
     const energy=m===1?(n*d/gn)**2:1,level=energy*(gn/(d*s.n))**2;
     s.key=level;if(m===2){s.fill*=(n/s.n)**2;s.bulbs*=(n/s.n)**2}
     s.label=fstop(s.n)+'   ·   Energy ×'+num(energy,2);
     s.left='At subject  '+offset(log2(level))+' stops';s.right='1 m farther  '+offset(2*log2(d/(d+1)))+' stops';
     s.power=energy;
     s.paint=({word,box,line})=>{
       const y=347;
       box(20,315,226,76,'rgba(9,24,34,.91)',7);
       word('Flash energy   ×'+num(energy,2),33,y-6,16,'#ffecbc',630);
       const x=139+log2(energy)*12;
       line([[39,y+17],[230,y+17]],'#72999f',4);
       line([[139,y+7],[139,y+27]],'#f7eacd',2);
       line([[x,y+8],[x,y+26]],'#f4ad42',6);
     };
   }
 });
 lab({
   group:'Light on the shadow side',selector:'Fill method',question:'How do I keep dark-side detail without changing the shadow edges?',
   controls:['Key source/40 160 5/%/Direct illumination at the center.', 'Open room/15 85 5/%/Diffuse light already reaching the shadow side.','Modifier strength/5 90 5/%/A return fraction for a white card, blocked room fraction for a black card, or relative fill intensity.'],defaults:[115,45,65],
   links:[card,flag,flash,shape],heading:'Separate shadow contrast from shadow softness',
   evidence:'The key shape and direction are fixed. The white card returns a fraction of the key from the right. The black card reduces ambient light. The fill flash adds an independent broad contribution. These are illustrative lighting terms. The readout compares a lit patch receiving key plus fill with a shaded patch receiving only fill. A curved object changes both incidence and reflectance.',
   experiment:'Pin the white card. Flip it to black and watch the shadow-side paint. Reduce the key alone, then compare the behavior of a reflector with powered fill.',
   rows:[
     ['reflector-card','Reflector fill','A white card on the far side sends some of the key back toward the object. Shadows open up without a second powered source.','Its contribution depends on the key, card size, distance and angle. The card can also appear in a shiny surface.','Watch the right edge of the rocket as the return fraction rises. Dim the key and its return falls too.','Place a neutral card opposite the key. Redirect a portion of the key toward the shaded surface and preserve the original cast shadow.','Reduce the key. Verify that the reflected component falls along with it. Check the surface for unwanted card reflections.','bounce board reflected light positive fill'],
     ['negative-fill','Negative fill','A black surface blocks light that the room would have returned. Darker shadows can reveal a curve that was lost in flat light.','A black card cannot remove illumination from a direction it does not cover. A room with little bounce leaves little to subtract.','Increase modifier strength. The lit nose stays bright while the right fin gets darker.','Put a dark card on the shadow side to reduce room bounce. Preserve the existing key direction and softness.','Compare the shaded area with the original. Check that the card stays clear of the main beam and the edge width stays stable.','subtract light black foam core'],
     ['powered-fill','Independent fill flash','An extra flash can brighten a shaded side even when the main source weakens. Its output can be set independently.','A strong fill can erase the intended shape or cast a second shadow. Very bright fill may become the new key.','Hold modifier strength fixed and reduce the key. Compare the remaining fill with the white card.','Add controlled fill near the viewing axis. Keep the main light and its position fixed, and allow independent adjustment of the fill.','Measure the lit and shaded sides separately. Check for a second shadow or highlights that exceed the capture range.','lighting ratio fill flash contrast control']
   ],
   run(s,m,k,r,v){
     studio(s);s.angle=-71;s.elevation=32;s.softness=.12;s.key=k/100;
     s.fill=(m===1?r*(1-v/100):m===2?r+v:r)/100;s.fillColor=[.9,.94,1];
     s.card=m?0:v/100*s.key;
     const f=s.fill+s.card;
     s.label='Key ×'+num(s.key,2)+'    ·    Fill ×'+num(f,2);
     s.left='Ideal lit to shade  '+num((s.key+f)/f,2)+' to 1';
     s.right='Gap  '+num(log2((s.key+f)/f),2)+' stops';
   }
 });
 function shapeBeam(s,diameter,pan,edge,flag){
   const b=(-s.angle+pan)*rad;
   const radius=tan(diameter*rad/2);
   s.beam={x:sin(b),z:cos(b),s:sin(s.elevation*rad),c:cos(s.elevation*rad),radius,fade:edge*radius,flag,edge:.045};
 }
 lab({
   group:'Beam control',selector:'Light shaper',question:'Can I keep a light on the product and off the background?',
   controls:['Beam angle/12 70 2/°/Full horizontal cone at half output.','Aim offset/-15 15/°/Rotate the beam while leaving the stand in place.','Beam transition/10 90 5/%/Transition width relative to the radius on a perpendicular plane.'],defaults:[36,3,45],
   links:[grid,restrict,shape,flag],heading:'Control lit area separately from shadow sharpness',
   evidence:'A conical beam has a half-output diameter of twice the throw times the tangent of half the beam angle. This illustration uses a 1 m throw and a linear fade across the chosen edge. The flag cuts one side of the cone. Feathering rotates the center until the rocket lies near the edge. The lamp, illuminated prop and light path are modeled directly. Actual grid transmission and beam profiles vary.',
   experiment:'Pin the open grid shot. Narrow the beam until it leaves the planet, then add a flag. Compare the cutoff with the shadow of the same fin. Does changing beam width change both?',
   rows:[
     ['grid-spot','Honeycomb grid','A grid limits which directions can leave the light. The subject can stay lit while less spill reaches its surroundings.','A very narrow grid may clip the top or base of a tall object. It also costs output and may change the beam pattern.','Reduce the beam angle. Watch the lit patch on the mat contract and the planet dim.','Restrict the key with a grid. Preserve the lamp’s apparent size and direction and keep the subject inside the useful beam.','Inspect the background and both extremes of the product. Confirm that spill falls without losing required coverage.','narrow beam light spill grid modifier'],
     ['flag-cut','Flag the beam','A black flag intercepts rays on one side of a beam. It can cut a foreground distraction while leaving the opposite side open.','A flag too near the subject can leave an obvious dark line. A broad source softens that boundary.','Follow the straight break on the illuminated mat as you adjust aim. Compare it with the round edge of the grid.','Insert a flag between the lamp and the set to remove light from one selected region. Preserve the exposure of the principal detail.','Trace the flag edge through the scene. Check that it clears the product and the opposite side of the beam is unchanged.','cutter gobo barn door spill control'],
     ['feather-light','Feather a light','Aiming the brightest part of the beam past the subject places it in the falling edge. This lets one side receive less light without moving the stand.','A small aiming change can make the exposure unstable if the beam has an abrupt edge.','Use the wider transition, then rotate the aim. Watch light slide over the nose and the ringed planet.','Aim the center of the beam past the subject. Preserve the stand position, source width and camera exposure.','Check the falloff across the product and backdrop. Move the subject slightly to test tolerance at the beam edge.']
   ],
   run(s,m,d,a,e){
     studio(s);s.angle=-42;s.elevation=31;s.lightDistance=1000;s.fill=.095;s.key=1.36;
     const aim=a+(m===2?d*.42:0);
     shapeBeam(s,d,aim,e/100,m===1?.06:null);
     s.label='Cone  '+d+'°   ·   Offset  '+offset(aim)+'°';
     s.left='At 1 m  '+num(200*tan(d*rad/2))+' cm wide';
     s.right='Edge  '+e+'% of radius';
   }
 });
 lab({
   group:'Flash and room light',selector:'Exposure choice',question:'How can I change the brightness of the room behind a flash-lit subject?',
   controls:['Adjustment/-2 2 0.25/ stops/Positive adds light through the chosen control.','Room level/10 100 5/%/Ambient illumination at the reference settings.','Flash level/15 130 5/%/Pulse energy at the reference settings.'],defaults:[1,25,55],
   links:[flash,exposure,pulse],heading:'Treat the exposure as two contributions',
   evidence:'At the chosen sync-safe durations the entire brief pulse fits inside the exposure. Room contribution scales with shutter time. The pulse follows flash output. Both scale with the inverse square of the f-number. The comparison starts at 1/50 s and f/8, with fixed sensitivity. Pulse duration, subject movement, metering automation and high-speed sync are outside this model.',
   experiment:'Set one extra stop. Compare a longer shutter with more flash power, then try a wider opening. Find the change that brightens the practical lights without changing pulse energy.',
   rows:[
     ['drag-shutter','Drag the shutter','A longer exposure collects more steady room light. A short flash contributes the same energy as long as the whole pulse fits.','Moving subjects can leave a second ambient trail. A shutter faster than normal sync may cut off part of a pulse.','Watch the warm bulbs and the darker side of the rocket as the duration changes.','Lengthen the shutter to include more room light. Keep the flash output, aperture, sensitivity and subject pose fixed.','Compare ambient-only and flash-only exposures. Confirm the ambient signal scales with time while the flash contribution stays steady.','slow sync ambient background balance'],
     ['flash-output','Manual flash output','Increasing pulse energy adds light primarily where the flash reaches. Ambient-only areas keep the same exposure.','Near reflective areas may clip before distant objects are bright enough. Recharge time and available output can limit repeated bursts.','Compare the rocket face with the lights on the wall as you change the pulse.','Adjust manual pulse energy for the main subject. Preserve shutter time, room lights, aperture and sensitivity.','Check that a patch outside flash coverage stays stable. Review bright surfaces on the subject for clipping.'],
     ['flash-aperture','Iris and flash balance','A larger opening admits more of both room light and flash. Their exposure ratio stays fixed while the depth of field changes.','A wider iris reduces the sharp range. A camera in automatic flash mode may compensate with less power.','Check the pulse and ambient readouts together. Compare the bright bulbs and their blur discs.','Change aperture to scale both flash and ambient exposure. Preserve output, shutter duration, focus distance and ISO.','Verify both contributions rise by the same number of stops. Confirm that the subject still fits the usable depth of field.']
   ],
   run(s,m,a,room,flash){
     studio(s);const k=2**a;
     s.n=8/sqrt(m===2?k:1);s.time=(m===0?k:1)/50;
     const ambient=room/100*(m===1?1:k),pulse=flash/100*(m===0?1:k);
     s.angle=-37;s.elevation=26;s.lightDistance=920;s.fill=ambient;s.bulbs=ambient*1.3;s.rim=ambient*.4;s.key=pulse;
     s.label=shutter(s.time)+'   ·   '+fstop(s.n);
     s.left='Room  ×'+num(ambient,2);s.right='Pulse  ×'+num(pulse,2);
   }
 });
})();