(() => {
 'use strict';
 const {lab,num,dist,fstop,blur,limits,clamp}=window.guide.photo;
 const stan=['Marc Levoy · Thin-lens depth of field','https://graphics.stanford.edu/courses/cs178/lectures/optics1-08apr14.pdf#page=56'];
 const depth=['Cambridge in Colour · Sharpness, viewing size and blur','https://www.cambridgeincolour.com/tutorials/depth-of-field.htm'];
 const eq=['DOFMaster · Near and far point equations','https://www.dofmaster.com/equations.html'];
 const zeiss=['ZEISS · How the pupil and aberrations affect bokeh','https://www.zeiss.com/photonics-and-optics/us/photography/blog/zeiss-legacy-insights-depth-of-field-and-bokeh-.html'];
 const stack=['Cambridge in Colour · Focus stacking','https://www.cambridgeincolour.com/tutorials/focus-stacking.htm'];
 const hyper=['Cambridge in Colour · Hyperfocal distance','https://www.cambridgeincolour.com/tutorials/hyperfocal-distance.htm'];
 const tilt=['Cambridge in Colour · Tilt and the plane of focus','https://www.cambridgeincolour.com/tutorials/tilt-shift-lenses2.htm'];
 const fnum='Aperture/1.4,2,2.8,4,5.6,8,11,16,22//Choose an f-number. A smaller number opens the pupil.';
 const aperture=[1.4,2,2.8,4,5.6,8,11,16,22];
 const lens='Focal length/30 70 2/ mm/Keep the camera position fixed.';
 const focus='Focus distance/650 3300 10/ mm/Distance along the lens axis from the ideal thin lens.';
 function report(s){
   const b=z=>num(blur(s.f,s.n,s.focus,z)*1000,0);
   s.label=s.f+' mm   ·   '+fstop(s.n)+'   ·   '+dist(s.focus);
   s.left='Cup '+b(770)+'   ·   Ship '+b(1060)+'   ·   Globe '+b(1630)+' µm';
   s.right='Blur on the sensor';
 }
 lab({
   group:'Choosing the focus plane',selector:'Focus strategy',question:'How can I make just one object stand out in a busy photo?',
   controls:[fnum,lens,'Shift focus/-150 150 10/ mm/Offset the focus plane without moving the objects.'],defaults:[1,54,0],
   links:[stan,depth,stack],heading:'Choose the detail the viewer should inspect first',
   evidence:'A thin lens brings one object plane to sharp focus on the sensor. Other distances form progressively larger blur circles. This model fixes the framing as focus changes. It approximates defocus with a soft filter and draws the defocused point lights separately. The numbers use three representative distances through the 3D objects. Brightness stays matched.',
   experiment:'Pin the porthole at f/2. Change only the focus target. Then stop down to f/11 and compare the reported blur diameters with the same lens.',
   rows:[
     ['selective-focus','Selective focus','The rocket stays legible while objects on either side soften. Their edges compete less with the tiny bolts on the window.','Large shapes or bright lights can still pull attention away from the focused subject.','Watch the rim of the porthole against the pencil tips and the planet’s rings.','Focus on the main subject and soften the layers in front and behind it. Preserve its size, light and silhouette.','Compare the smallest detail on the subject and a landmark on either side. Check sharpness at the delivery size.','isolate a subject shallow depth of field blurry background'],
     ['foreground-focus','Foreground focus','A near detail becomes the first clear stop in the picture. The surroundings still describe where it sits.','A tiny sharp patch near the border can look like a missed focus when the main shape stays central.','Inspect the sharpened wood on the pencils and the stripe around the cup.','Move focus to the near object without changing framing. Keep the distant subject recognizable.','Verify the near texture resolves first and the background shape survives the blur.'],
     ['background-focus','Background focus','Moving focus past the nearest shapes lets the eye settle on a smaller, more distant subject.','An opaque foreground shape still blocks the view even when blurred.','Compare the small ring bands with the edge of the blurred rocket.','Keep the near silhouettes but focus behind them. Preserve the position of the far detail.','Check that the intended background mark is legible through the foreground.'],
     ['split-focus','Two-distance focus blend','Two focused exposures can keep widely separated subjects clear with a soft gap between them.','A missed middle distance remains soft. Moving objects or changing magnification can cause seams when frames are blended.','Check the cup and planet together, then look for softness at the porthole.','Combine the sharp regions of two registered exposures. Keep camera position and exposure fixed and leave the middle layer soft.','Inspect both focus targets, the intervening distance and every occluding edge for seams.','two focus planes']
   ],
   run(s,m,a,f,shift){
     s.f=f;s.n=aperture[a];s.focus=[1060,770,1630,770][m]+shift;
     if(m===3)s.stack=[770+shift,1630+shift];
     report(s);
     if(m===3){
       s.label='Two planes   ·   '+fstop(s.n);
       s.left=s.stack.map(dist).join('   +   ');
       s.right='Ideal depth mask';
     }
   }
 });
 lab({
   group:'Acceptable sharpness',selector:'Distance rule',question:'What is the nearest point I can keep sharp all the way to the horizon?',
   controls:[fnum,'Lens/18 48 2/ mm','Allowed blur/10 60 5/ µm/Maximum acceptable circle diameter on the sensor.'],defaults:[6,34,30],
   links:[eq,hyper,depth],heading:'Sharp enough depends on the final viewing conditions',
   evidence:'The circle of confusion is a chosen tolerance for blur on the sensor. Here H = f² ÷ (N × c) + f, with focal length f and tolerance c in the same units. At H, the near limit is H/2 and the far limit reaches infinity in an ideal thin lens. The green segment shows the accepted range on a log distance scale. The table ends well short of infinity. Diffraction and lens imperfections are omitted.',
   experiment:'Choose 34 mm, f/11 and 30 µm. Compare focus on the rocket with hyperfocal focus. Cut the tolerance in half and notice how much farther the lens must focus.',
   rows:[
     ['circle-of-confusion','Circle of confusion','A smaller allowed blur circle narrows the region counted as sharp, even when the recorded photograph never changes.','A fixed tolerance cannot suit every print size, viewing distance or viewer. A larger display often calls for a stricter test.','Reduce Allowed blur. Watch the green range shrink while the workshop stays unchanged.','Define an acceptable blur diameter for the intended display and mark the range around the main focus distance. Keep the camera fixed.','Change only the sharpness tolerance and verify that the acceptance limits move while the image itself stays fixed.'],
     ['hyperfocal','Hyperfocal distance','Focusing at the nearest distance that still accepts infinity extends the sharp zone toward the camera.','The far distance just meets the selected blur limit. A critical distant highlight can still look softer than it would at infinity focus.','The green line reaches infinity. Compare its left edge with the focus mark.','Set the lens to its calculated hyperfocal distance. Preserve sensor size, focal length, aperture and output criterion.','Confirm that the near boundary is half the focus distance and a point at infinity just meets the chosen tolerance.'],
     ['infinity-focus','Infinity focus','Positioning the sensor at the lens’s focal plane resolves parallel incoming rays. Near objects pay the cost.','A near landmark may fall outside the accepted range even when it would have passed at hyperfocal focus.','Compare the first accepted distance with that in Hyperfocal distance. The workshop itself is only a few metres deep.','Set optical focus to infinity and retain the same framing. Keep the aperture fixed for the comparison.','Check a distant landmark at full size and report the nearest acceptable detail.'],
     ['near-boundary','Near-limit placement','When the nearest important object is fixed, you can calculate the farthest focus position that keeps it just acceptable.','This strategy spends the near object’s entire tolerance. Focus error can move it outside the range. If the limit is already beyond the near object at infinity, no farther setting exists.','Keep the left boundary near the cup at 0.77 m. A generous tolerance can let infinity focus satisfy it.','Use the nearest required detail to solve for the farthest usable focus setting. Keep the composition and aperture unchanged.','Confirm that the nearest detail meets the requested circle diameter and the far boundary is as distant as possible.']
   ],
   run(s,m,a,f,c){
     s.f=f;s.n=aperture[a];s.coc=c/1000;
     const h=limits(f,s.n,1060,s.coc).hyperfocal,k=h-f;
     s.focus=[1060,h,1e12,k>770?770*(k-f)/(k-770):1e12][m];
     const r=limits(s.f,s.n,s.focus,s.coc);
     s.label=f+' mm   ·   '+fstop(s.n)+'   ·   '+c+' µm';
     s.left='Accepted  '+dist(r.near)+'  –  '+dist(r.far);
     s.right='H  '+dist(h);
   }
 });
 lab({
   group:'Extending depth',selector:'Focus coverage',question:'How do I keep the near and far details of a tabletop shot readable?',
   controls:[fnum,'Far target/1260 2300 20/ mm','Near target/600 960 20/ mm'],defaults:[2,1640,760],
   links:[stack,tilt,eq],heading:'Choose between a shared compromise and several captures',
   evidence:'A single minimax setting equalizes the near and far blur diameters by focusing at the harmonic mean of their distances. A stack can instead select sharp regions from several exposures. This example uses the renderer’s known depth and evenly spaces five planes in reciprocal distance. The tilted option is a linear focus ramp across the picture, an illustration of the effect rather than an exact tilt-lens solver.',
   experiment:'Compare the two target distances and their midpoint at f/2.8. Change only the strategy and inspect the pencil tips, bolts and globe edge. Try a more distant far target.',
   rows:[
     ['equal-blur','Equal-blur focus','Placing focus halfway between two targets in reciprocal distance makes their blur diameters equal in the thin-lens model.','Both ends may still be too soft. This balances geometric blur without weighting one subject more heavily.','Compare the near and far blur readings while moving one target.','Choose the single focus setting that equalizes blur at two fixed distances. Keep aperture and field of view fixed.','Calculate both endpoint circles. Confirm equal diameters and compare with focusing halfway in ordinary distance.'],
     ['focus-stack','Focus stacking','A sequence of focus planes lets the composite borrow sharp detail from different depths.','Fine overlaps, subject motion and lens breathing can spoil registration. The synthetic depth mask avoids those problems.','Inspect the three objects and compare the fine grid between them.','Combine several aligned exposures focused at successive depths. Preserve the field of view and natural brightness.','Inspect overlaps for halos and holes. Check the first and last required planes and the gaps between captures.','focus bracketing macro all sharp'],
     ['lens-tilt','Tilted focus plane','A tilted lens can send the sharp plane diagonally through a scene so subjects on opposite sides at different depths share focus.','A point at the same depth but off the chosen plane may become soft. This preview uses a ramp in image space.','Follow the diagonal from the pencil cup on the left through the ship to the globe on the right.','Rotate the focus plane to follow an oblique row of objects. Keep the sensor orientation and crop fixed.','Compare the sharpness of the row and a point just off that row. Confirm vertical lines have not been independently shifted.','Scheimpflug swing tilt lens']
   ],
   run(s,m,a,far,near){
     s.n=aperture[a];s.focus=2/(1/near+1/far);
     const b=z=>num(blur(s.f,s.n,s.focus,z)*1000,0)+' µm';
     s.label=fstop(s.n)+'   ·   '+dist(near)+' – '+dist(far);
     s.left='Near '+b(near)+'   ·   Far '+b(far);
     s.right='Focus  '+dist(s.focus);
     if(m===1){
       s.stack=Array.from({length:5},(_,i)=>1/((1-i/4)/near+(i/4)/far));
       s.left='5 exposures · ideal mask';s.right='Middle  '+dist(s.stack[2]);
     }else if(m===2){
       s.focusSlope=(far-near)/.59;s.focus=near+s.focusSlope*.34;
       s.left='Focus rises with distance to the right';s.right='Centre  '+dist(s.focus);
     }
   }
 });
 lab({
   group:'Out-of-focus highlights',selector:'Pupil model',question:'Why do distant lights turn into hexagons or little cat eyes?',
   controls:['Aperture/1 4 0.2//Smaller f-numbers enlarge the blur of these point sources.',focus,'Lamp output/0.4 2.4 0.2/×'],defaults:[1.6,1060,1.2],
   links:[zeiss,['Nikon · Diaphragm shape and highlights','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/bokeh-for-beginners']],
   heading:'Look at the point lights separately from the other objects',
   evidence:'A distant point spreads into a patch shaped by the apparent entrance pupil. Straight blades leave corners. Off-axis obstructions can clip the patch. Aberrations can redistribute brightness from centre to edge. Here the bulbs use a geometric mask plus a finite core. The bench itself uses a soft filter. The pupil comparison isolates shape, with no attempt to predict a specific lens’s light transmission.',
   experiment:'At f/1.6 focus on the rocket. Compare the centres and corners of individual lamps. Then move focus out toward 3 m until the shapes become too small to distinguish.',
   rows:[
     ['round-bokeh','Circular bokeh','An unobstructed round pupil spreads a point of light into a nearly round disc. Its diameter grows as the lamp leaves the focus plane.','The outline tells you little about the texture inside a real disc. Small or dim sources can hide the shape.','Check the amber circles above the pencil cup.','Render out-of-focus point lights with a circular pupil. Keep their positions and the focus target fixed.','Verify that the discs shrink as focus approaches the lights and remain centred on their original positions.'],
     ['polygon-bokeh','Polygonal bokeh','Straight diaphragm edges can leave a polygon in defocused highlights. Six blades make the six-sided patch shown here.','A wide-open lens can hide the blades completely. Rounded blades also diminish this signature.','Zoom into a light and count the six straight sides.','Use a six-sided opening for the defocused points without changing the lens position. Keep the subject sharp.','Count the highlight sides away from the frame edge and verify that a focused point loses the facet pattern.','aperture blades hexagons'],
     ['rim-bokeh','Bright-edged bokeh','A disc with more energy near its perimeter repeats a second contour across busy backgrounds.','Real spherical aberration can give different edges on the near and far sides of focus. This example changes only the bulbs.','Look at the centre of a circle beside its brighter rim.','Redistribute the point spread toward its rim while preserving the disc diameter and scene framing.','Compare an isolated lamp shoulder with its centre and check for doubled edges in a busy region.','spherical aberration bright ring'],
     ['cat-eye','Cat’s-eye bokeh','The barrel can hide part of the pupil when viewed at an angle. A lamp near a frame edge then takes on a clipped oval shape.','The mask depends on angle and the physical lens. A uniform oval applied everywhere misses that variation.','Compare the outline near the rocket with a lamp close to the left edge.','Clip defocused highlight discs progressively with field angle. Preserve round highlights at the optical axis.','Compare the centre and both sides of the frame. Verify increasing clipping with opposite symmetry.','mechanical vignetting cat eye bokeh']
   ],
   run(s,m,n,d,bulbs){
     s.n=n;s.focus=d;s.bulbs=bulbs;
     if(m===1)s.blades=6;if(m===2)s.rings=1.6;if(m===3)s.eye=.96;
     s.label=fstop(n)+'   ·   '+dist(d);
     s.left='Lamp blur  '+num(1000*blur(s.f,n,d,3020),0)+' µm';
     s.right=['Round pupil','Six blades','Bright rim','Off-axis clipping'][m];
   }
 });
})();
