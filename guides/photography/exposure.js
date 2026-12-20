(() => {
 'use strict';
 const {lab,num,dist,fstop,shutter,offset,shoot,motion,clamp}=window.guide.photo;
 const basics=['Nikon · How shutter, aperture and ISO interact','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/a-basic-look-at-the-basics-of-exposure'];
 const levoy=['Marc Levoy · The signal amplification pipeline','https://graphics.stanford.edu/courses/cs178-13/lectures/noise-30apr13.pdf#page=26'];
 const trade=['Stanford · Trade-offs between camera controls','https://graphics.stanford.edu/courses/cs178/lectures/image-formation-01apr14.pdf#page=63'];
 const modes=['Nikon Z f · Exposure controls and modes','https://onlinemanual.nikonimglib.com/zf/en/exposure_38.html'];
 const sensitivity=['Nikon Z f · Automatic ISO sensitivity control','https://onlinemanual.nikonimglib.com/zf/en/iso_sensitivity_40.html'];
 const meters=['Nikon Z9 · Metering patterns','https://onlinemanual.nikonimglib.com/z9/en/psm_metering_111.html'];
 const gray=['Cambridge in Colour · Reflected light metering','https://www.cambridgeincolour.com/tutorials/camera-metering.htm'];
 const histogram=['Cambridge in Colour · Brightness and color histograms','https://www.cambridgeincolour.com/tutorials/histograms2.htm'];
 const clipping=['Cambridge in Colour · Exposure and clipping','https://www.cambridgeincolour.com/tutorials/digital-exposure-techniques.htm'];
 const zebra=['Sony · Reading zebra patterns','https://www.sony.com/electronics/support/e-mount-body-ilce-7-series/ilce-7m4m/articles/00077788'];
 const hdr=['Debevec and Malik · Recovering high dynamic range radiance maps','https://www.pauldebevec.com/Research/HDR/'];
 const bracket=['Nikon Z f · Auto bracketing','https://onlinemanual.nikonimglib.com/zf/en/psm_auto_bracketing_144.html'];
 const merge=['Adobe · Merging bracketed captures','https://helpx.adobe.com/lightroom-classic/desktop/process-and-develop-photos/hdr-photo-merge.html'];
 const speed='Cart speed/100 600 25/ mm per s/Across the view, perpendicular to the lens axis.';
 const wall='Wall brightness/-2 4 0.5/ stops/Multiply the light on the drafting wall and the lamp power.';
 const light='Studio light/-2 2 0.5/ stops/Each positive stop doubles the light on the set.';
 const adjust='Exposure bias/-2 2 0.5/ stops';
 lab({
   group:'Exposure controls',selector:'Change only',question:'Which camera setting will brighten the picture without smearing the moving subject?',
   controls:['Output change/-2 2 0.5/ stops/Zero is the common starting capture.',light,speed],defaults:[1,-1,425],
   links:[basics,trade,levoy],heading:'Separate photons from the brightness of the preview',
   evidence:'The reference is f/4 at 1/30 s and ISO 400. Physical exposure scales with time divided by the square of the f-number at fixed scene light. This ideal ISO control applies gain after a noisy measurement. The estimate uses the same scene patch before any clipping. The path plays at one sixteenth speed. Motion is approximated with weighted image samples.',
   experiment:'Pin the aperture version at +2 stops, then choose shutter and ISO. Compare the dotted lamps, checker band and dark wall. The two physical changes collect four times the original light. ISO changes the output gain.',
   moving:true,rows:[
     ['aperture-stop','Aperture stops','A wider entrance pupil admits more light at once. One stop opens its diameter by a factor of √2 and doubles its area.','A thinner focus zone can hide important depth. Real lenses also lose light through absorption and reflections.','Check the light discs behind the rocket and the edges of the planet.','Brighten the scene by opening the aperture. Keep time, ISO, viewpoint and lighting fixed.','Confirm that one full stop doubles the modeled exposure. Compare distant detail and motion length at the same moment.','iris f stop f-number entrance pupil'],
     ['shutter-time','Shutter duration','Keeping the shutter open twice as long collects twice the light. The moving subject also crosses twice the distance.','A long interval can smear a moving subject even on a solid tripod.','Pause and inspect the left and right edges of the rocket’s checker band.','Change shutter duration to reach the intended brightness. Preserve aperture, gain, framing and movement.','Measure the moving edge at two exposure times. Confirm that a stationary reference remains sharp.','exposure time speed motion blur'],
     ['iso-gain','ISO gain','Amplifying the sensor reading makes the preview brighter while the lens gathers the same amount of light.','Higher gain can clip bright channels. Real cameras vary their analog and digital processing, so noise depends on the device.','Compare Light collected with Display. Inspect dark patches on the drafting wall.','Use gain to raise output brightness while preserving shutter time and aperture. Keep scene light fixed.','Verify that the collected light, depth cues and motion length stay fixed. Compare shadow texture and lost highlights.']
   ],
   run(s,m,a,l,v){
     s.motion=true;s.speed=v;
     if(m===0)s.n=4/2**(a/2);
     if(m===1)s.time*=2**a;
     if(m===2)s.iso*=2**a;
     shoot(s,l);
   }
 });
 lab({
   group:'Camera automation',selector:'Exposure mode',question:'How can I keep motion sharp when the light keeps changing?',
   controls:['Light lost/0 4 0.5/ stops/Zero is the shared reference.',speed],defaults:[2,475],
   links:[modes,sensitivity,trade],heading:'Decide which control the camera may change',
   evidence:'From f/4, 1/30 s and ISO 400, each automatic mode tries to restore the same brightness. This example caps the aperture at f/1.4 and Auto ISO at 3200. The shutter can reach 1/2 s. We treat the light loss as a perfect meter reading and omit manufacturers’ program curves and rounding.',
   experiment:'Set light loss to two stops. Compare 1/7.5 s, f/2 and ISO 1600 as three responses. Increase loss to four stops and look for the limit in each mode. Displayed shutter fractions are rounded.',
   moving:true,rows:[
     ['aperture-priority','Aperture priority','Holding the lens opening fixes the depth cues. When the light drops the camera can lengthen the exposure instead.','The shutter can become too slow for the subject. A configured minimum speed or Auto ISO can change that behavior.','Watch the trailing contrast on the cart while the lamp circles hold their size.','Lock the aperture and ISO. Let shutter time follow changes in scene light until it reaches the usable limit.','Compare the focus zone and moving edge under two light levels. Confirm the shutter responds in inverse proportion to the light.','Av A mode'],
     ['shutter-priority','Shutter priority','Locking time keeps the motion interval predictable. The camera opens the lens as the set gets darker.','Once the lens is fully open a further drop in light produces an underexposed frame at a fixed ISO.','Watch the f-number and background lamps as the room loses light.','Hold shutter speed and ISO. Let aperture compensate for scene brightness up to a stated maximum opening.','Verify the same travel per exposure in bright and dim light. Check the image after the opening reaches its limit.','Tv S mode'],
     ['auto-iso','Manual exposure with Auto ISO','The shutter and aperture stay fixed. The camera raises gain to keep the picture visible as fewer photons arrive.','A maximum ISO caps that correction. Less captured light can make noise conspicuous in dark surfaces.','At four stops lost, check where the ISO stops and the display drops.','Fix shutter and aperture, allow ISO to follow the meter and specify a ceiling. Preserve the subject’s motion and depth cues.','Check the gain and exposure under an illumination sweep. Verify the behavior at and beyond the ceiling.'],
     ['fixed-exposure','Locked manual exposure','Keeping all three settings fixed preserves differences in the amount of light reaching the scene.','An unplanned light change can push a subject into the shadows or clip the highlights.','Check that every displayed camera setting stays fixed as the bench darkens.','Keep aperture, time and gain fixed across the sequence so physical changes in brightness remain visible.','Change the illumination by one stop. Check that the linear signal follows it until clipping and none of the camera controls compensates.','manual M mode fixed ISO']
   ],
   run(s,m,loss,v){
     s.motion=true;s.speed=v;
     if(m===0)s.time=Math.min(.5,s.time*2**loss);
     if(m===1)s.n=Math.max(1.4,s.n/2**(loss/2));
     if(m===2)s.iso=Math.min(3200,s.iso*2**loss);
     shoot(s,-loss);
   }
 });
 lab({
   group:'Reading the light',selector:'Meter',question:'Why does a bright background make my subject come out too dark?',
   controls:[wall,adjust],defaults:[3,0],
   links:[meters,gray],heading:'The meter has to decide which part of the picture matters',
   evidence:'The study samples linear RGB every four pixels. Average, centre and spot modes aim their weighted brightness at 18% before compensation. The highlighted centre has nine times the weight of the rest. The spot samples the patch below the window. Highlight priority puts the 99th percentile at 92%. These are transparent teaching rules. Camera patterns and targets vary.',
   experiment:'Increase only Wall brightness. Compare what happens to the cream paint in each mode. After choosing a meter, move Exposure bias up one stop to double its target output.',
   rows:[
     ['average-metering','Frame-average metering','Every sampled area contributes equally. A bright wall can drive the average up and make the camera reduce the entire exposure.','A small important subject can disappear in a much brighter field. Modern matrix systems may recognize subjects or scenes.','Look at the outline of the full sampled frame and the gain in the corner.','Compute a frame-average meter reading and apply the requested bias. Keep the subject and framing fixed.','Brighten only the background. Check the average reading and resulting subject level against the original.'],
     ['center-metering','Center-weighted metering','Giving more weight to the middle reduces the influence of bright edges while still allowing them to contribute.','An off-centre subject or a bright central area can still dominate the reading.','The large circle shows the high-weight region. Compare the rocket with the edge lamps.','Bias the exposure calculation toward a central region. Preserve the target brightness and full frame.','Move a bright detail from the edge to the middle. Confirm a stronger response inside the weighted region.'],
     ['spot-metering','Spot metering','A small patch can guide the entire exposure. In this example the wall hardly affects the reading from the light paint.','A reflective or unusually pale patch can mislead a meter that aims for middle gray.','The small circle sits below the porthole. Try positive bias to return the cream paint toward white.','Base exposure on a small named region and compensate for its intended tone. Preserve the rest of the lighting.','Change the background alone and confirm little meter change. Check the target patch against a known reference.'],
     ['highlight-metering','Highlight-weighted metering','Protecting the bright end of the picture can retain texture on a strongly lit surface.','The brightest outliers can still clip, and darker subjects may require fill light.','Inspect the background lamps, then the shadowed side of the rocket.','Set exposure from a robust bright percentile and keep the aperture and focus fixed. Preserve the brightest important texture.','Check retained detail in the bright region and measure shadow visibility. Repeat with a few isolated point lights.','highlights blown white glare']
   ],
   run(s,m,wallEV,bias){
     s.wall=2**wallEV;s.meter=m;s.exposure=2**bias;
     s.label='Exposure bias  '+offset(bias)+' stops';
     s.left=['Whole frame','Centre weighted','Spot on paint','99th percentile'][m];
     s.readout=(s,f)=>s.right='At ceiling  '+num(f.stats.clipped,2)+'%';
   }
 });
 lab({
   group:'Exposure diagnostics',selector:'Readout',question:'How do I tell which parts of my photo are losing texture?',
   controls:['Exposure/-3 3 0.5/ stops','Main light angle/-80 140 5/°/Move the key light around the rocket.'],defaults:[1,-35],
   links:[histogram,clipping,zebra],heading:'Measure the picture, then locate the problem',
   evidence:'These overlays measure the actual 8-bit preview before drawing warnings. Each histogram uses 128 bins with square-root heights to show small populations. Luma uses 0.2126 R′ + 0.7152 G′ + 0.0722 B′. Our zebra tests the highest channel against 245. The warning map uses that same high threshold and flags luma at 10 or below. These illustrative cutoffs are independent of a camera’s RAW data or video IRE settings.',
   experiment:'Turn exposure up until the red paint looks flat. Compare luma and RGB at the right edge, then use the striped overlay to locate the affected surfaces. Reduce exposure until important texture returns.',
   rows:[
     ['luma-histogram','Luma histogram','A distribution compresses the whole photograph into a count of darker and lighter samples. A spike against one side can reveal lost range.','An isolated saturated channel can be hidden in the weighted brightness. This chart cannot locate a problem in the scene.','Watch for a pile-up at the right edge and compare the reported percentage at the ceiling.','Compute a histogram from the final image. Keep the capture fixed and show the dark and bright endpoints.','Check a known ramp and a flat patch. Confirm that the bin counts sum to the sampled image area.'],
     ['rgb-histogram','RGB histograms','Plotting red, green and blue separately makes a single overloaded channel visible even when the image looks well exposed overall.','A graph cannot tell whether the clipped region is a disposable glint or an important surface.','Compare the rightmost red peak with the green and blue traces.','Draw separate channel histograms from the same output pixels. Preserve the viewing transform.','Drive one primary to its maximum and verify that its endpoint fills before the others.'],
     ['zebra-pattern','Zebra warning','Stripes identify bright regions while leaving alternating strips of the original detail visible.','A warning just below the ceiling includes pixels with some headroom. It cannot prove the original sensor clipped.','Look for stripes on the brass ring, the white paint and individual bulbs.','Overlay diagonal warnings on pixels near a chosen output threshold. Keep the actual capture unchanged.','Check one sample just below and one at the boundary. Hide the overlay and confirm the underlying image is identical.'],
     ['clipping-map','Shadow and highlight warnings','Separate colors locate pixels close to the black and white limits. You can see immediately which subject is affected.','Solid warnings cover the texture being judged. Small dark or bright accents may be intentional.','Red marks the high end. Blue marks the low end. Rotate the key and follow both regions.','Add independently labeled high and low exposure warnings to the same image without changing its development.','Compare the warning masks with measured pixel values. Confirm that ordinary midtones receive neither warning.']
   ],
   run(s,m,ev,angle){
     s.exposure=2**ev;s.angle=angle;s.hist=m<2;s.rgb=m===1;s.zebra=m===2;s.patches=m===3;s.threshold=245;
     s.label=offset(ev)+' stops   ·   Key '+angle+'°';
     s.readout=(s,f)=>{
       s.left='Any channel at 255  ·  '+num(f.stats.clipped,2)+'%';
       s.right='Luma ≤ 4   '+num(f.stats.under,2)+'%';
     };
   }
 });
 lab({
   group:'High-contrast capture',selector:'Processing',question:'What do I gain by photographing the same scene at several exposures?',
   controls:['Bracket gap/0.5 4 0.5/ stops/Use the same interval on either side of the reference.','Base exposure/-2 2 0.5/ stops'],defaults:[2,0],
   links:[bracket,hdr,merge],heading:'Separate a capture sequence from the merge',
   evidence:'The three registered captures use a fixed aperture and synthetic linear eight-bit sensor samples. The average combines their clipped values directly. The merge picks the longest unsaturated measurement per channel, divides by its exposure, then maps the recovered value x to x ÷ (0.47 + x) for display. This known-response example omits noise, alignment, motion and camera-response estimation.',
   experiment:'Compare the three strips with the averaged frame and the merge. Increase the gap. A very dark exposure can preserve much brighter detail but loses precision at the low end.',
   rows:[
     ['exposure-bracketing','Exposure bracketing','Several captures at measured intervals give you a darker and a lighter alternative without changing the lens or composition.','If the shortest capture still clips, no exposure in that sequence holds the missing value. Movement can make the captures disagree.','The three vertical strips use the low, reference and high exposures, from left to right.','Bracket a locked view with equally spaced exposure changes. Hold aperture, ISO and focus fixed.','Verify the exposure ratios, alignment and the presence of highlight and shadow detail somewhere in the sequence.'],
     ['exposure-average','Averaging bracketed codes','An equal average blends the different brightnesses. A clipped bright sample still contributes its maximum code to the mix.','A code average fails to account for the longer times that produced the larger signals. It cannot directly measure relative scene radiance.','Look at the cream paint and dark wall as the spacing grows.','Create an equal-weight blend of the aligned exposures as a comparison. Preserve the source frames and fixed crop.','Check one unclipped patch and one clipped patch against an arithmetic mean of their stored values.'],
     ['radiance-merge','Exposure-normalized HDR merge','Dividing a useful measurement by its exposure puts bright and dark captures on a shared scale. The result can carry a wider range into display processing.','A source clipped in all captures has no recoverable detail. Real merges must account for noise, local movement and response curves.','Inspect the transition across the reflective ring and the texture in the dim workshop.','Recover a relative radiance image from aligned captures with known response. Keep it separate from the display rendering.','Check that two valid measurements of the same patch agree after exposure normalization. Test a clipped highlight and flag unrecoverable values.','merge brackets high dynamic range photography']
   ],
   run(s,m,gap,base){
     s.exposure=2**base;s.wall=3.6;s.fill=.09;s.key=1.95;s.bracket=gap;s.frame=[5,6,4][m];
     s.label='Bracket  ±'+gap+' stops';
     s.left=[offset(base-gap),offset(base),offset(base+gap)].join('    /    ')+' stops';
     s.right=['Three exposures','Equal weights','Normalized merge'][m];
     if(!m)s.paint=k=>{
       for(const x of [240,480])k.line([[x,52],[x,402]],'#f7e1b4',2);
       [base-gap,base,base+gap].forEach((ev,i)=>{
         k.box(i*240+12,65,68,31,'#1b2b32',5);
         k.word(offset(ev),i*240+46,87,16,'#ffe0a6',620,'center');
       });
     };
   }
 });
})();
