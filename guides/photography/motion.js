(() => {
 'use strict';
 const {lab,num,dist,fstop,shutter,offset,shoot,motion,clamp}=window.guide.photo;
 const sync=['Nikon · Front and rear curtain timing','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/flash-points-the-control-of-light'];
 const multi=['Nikon · Repeating flash','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/repeating-flash-lighting-technique'];
 const time=['Nikon · The effect of shutter speed','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/understanding-shutter-speed'];
 const pan=['Cambridge in Colour · Tracking a moving subject','https://www.cambridgeincolour.com/tutorials/camera-shutter-speed.htm'];
 const shake=['Canon · Types of camera shake and stabilization','https://files.canon-europe.com/files/webcontent/rf-lens-world/knowledge/correction/index.html'];
 const steady=['Cambridge in Colour · Controlling camera shake','https://www.cambridgeincolour.com/tutorials/camera-shake.htm'];
 const scan=['Basler · Row exposure timing and shutter types','https://docs.baslerweb.com/electronic-shutter-types'];
 const led=['Sony · Banding and matching the light cycle','https://www.sony.com/electronics/support/camcorders-and-video-cameras-interchangeable-lens-camcorders/ilme-fx30/articles/00122281'];
 const fine=['Nikon · High-frequency flicker reduction','https://onlinemanual.nikonimglib.com/zr/en/09-03-41.html'];
 const speed='Cart speed/120 700 20/ mm per s/Across the view, perpendicular to the lens axis.';
 const ms='Exposure time/5 160 5/ ms/Output brightness stays matched.';
 const px=x=>num(Math.abs(x),1)+' px';
 function report(s){
   const b=motion(s);
   s.label=num(s.time*1000,2)+' ms   ·   '+s.speed+' mm/s';
   s.left='Cart trail  '+px(b.track);
   s.right='Background  '+px(b.back);
 }
 lab({
   group:'Tracking velocity',selector:'Camera motion',question:'How do I keep my moving subject clear and turn the background into streaks?',
   controls:[speed,ms],defaults:[480,80],moving:true,start:'pan-tracking',
   links:[pan,time],heading:'Choose what stays still relative to the sensor',
   evidence:'The cart crosses a plane 1.1 m from the camera. Its projected speed is the real sideways speed times focal length divided by distance and sample pitch. The model integrates foreground and background separately, using a straight horizontal sweep and a tracking fraction. The view resets its centre between captures. Lengths refer to the 864-sample photo buffer, not the physical pixels on your monitor.',
   experiment:'Pin the stationary camera at 80 ms. Switch to matched tracking and compare the porthole with the lamp trails. Halve the exposure and check which trail lengths halve.',
   rows:[
     ['stationary-motion','Subject motion blur','With the camera still, a subject crosses several sensor positions while fixed details stay put.','A tripod removes camera motion but leaves any subject motion during the interval.','Compare the checkerboard edge with the pencil tips.','Integrate a moving subject over the shutter interval in a locked frame. Preserve the static set.','Compare two exposure times at the same speed. Verify that only moving details leave a trail and its length scales with time.'],
     ['partial-tracking','Partial tracking','Following part of the subject’s motion shares the blur between the subject and the surroundings.','Neither layer is completely sharp. The split only works when both remain recognizable.','The cart and the lamps each take half the relative travel.','Track at half the subject’s angular speed for a mixed sense of movement. Keep shutter time and capture position fixed.','Check both layers at the same instant. Verify equal absolute sweep lengths in the simple constant-speed case.'],
     ['pan-tracking','Matched panning','Following the subject at its apparent speed holds it in place during the exposure. The fixed background now slides across the sensor.','Changes in depth, rotation or speed can leave residual movement across a real subject.','Inspect the round porthole against the horizontal lamp streaks.','Match the pan to the subject’s apparent velocity. Preserve shutter time and the fixed background landmarks.','Check sharpness on a chosen feature through the pass, then compare the direction and length of the background streaks.','pan with the subject follow moving object'],
     ['pan-overshoot','Panning overshoot','A faster pan reverses the subject’s drift relative to the camera. A sharp edge starts smearing again after perfect tracking.','A symmetric exposure can hide the sign of the error. The direction is inferred from the velocities here.','Compare the lamp length and the checker band with Partial tracking. The relative cart speeds have opposite signs.','Demonstrate an over-fast pan while preserving the subject speed and shutter time. Report signed drift in addition to blur length.','Step the start and end of the exposure in screen coordinates. Check that subject drift changes sign when the pan outruns it.']
   ],
   run(s,m,v,T){
     s.motion=true;s.speed=v;s.time=T/1000;s.pan=[0,.5,1,1.5][m];report(s);
     s.left='Cart drift  '+offset(motion(s).track)+' px';
   }
 });
 lab({
   group:'Camera stability',selector:'Support',question:'Why does stabilizing the camera fail to freeze someone moving?',
   controls:['Angular drift/1 14 0.5/° per s/Horizontal image drift before correction.',ms,'Focal length/24 66 2/ mm'],defaults:[9,65,56],
   links:[shake,steady,time],heading:'Separate camera rotation from subject motion',
   evidence:'A small horizontal angular change shifts the image by approximately focal length times angle in radians. A constant drift and an illustrative 80% correction make the residual easy to measure. A real stabilization system responds to frequency, axes and travel limits. The cart moves independently at 250 mm/s.',
   experiment:'Pin the uncorrected picture and compare with stabilization. Then choose a stationary support and inspect the cart. Reduce exposure time until its own motion becomes acceptable.',
   rows:[
     ['angular-shake','Angular camera shake','A small rotation moves the whole view during exposure. A longer focal length spreads the same angular error over more of the sensor.','Real hand tremor changes direction. A single uniform sweep can only illustrate one component.','Compare the lamp streaks at the short and long ends of the lens range.','Apply a measured angular disturbance over the exposure interval. Keep the scene motion unchanged.','Check the displacement of two static points at different depths and compare it with the small-angle estimate.'],
     ['shake-compensation','Image stabilization','Correcting the camera’s angular drift shortens the background trail. The cart keeps its independent motion.','The correction fraction here is an illustration. Actual performance depends on lens, body, axis, exposure and handling.','Compare the projected lamp trail with the moving cart trail.','Apply stabilization to the measured camera motion alone. Keep the subject’s animation and exposure interval unchanged.','Compare a fixed edge before and after compensation. Verify that subject motion still produces its own blur.','optical stabilization OIS IBIS'],
     ['tripod-motion','Tripod and subject motion','A steady support can remove the camera contribution while the subject travels during the same shutter interval.','Vibration from a floor, wind or mechanical movement can still reach a real tripod.','Inspect the lamps and the porthole in the same frame. Only the moving detail should streak.','Fix the camera to an ideal support. Preserve the moving subject and shutter timing.','Confirm that static points hold position. Measure the subject’s path during the exposure separately.']
   ],
   run(s,m,omega,T,f){
     s.motion=true;s.speed=250;s.f=f;s.time=T/1000;s.shake=omega*s.time*[1,.2,0][m];report(s);
     s.label=f+' mm   ·   '+T+' ms';
   }
 });
 // Support fully suppresses angular drift in the idealized tripod case.
 const g=window.guide;
 g.inactive=(item,v)=>item.group==='Camera stability'&&v[0]===2?{1:'A stationary support removes angular drift in this model.'}:{};
 lab({
   group:'Exposure across rows',selector:'Readout',question:'Why do moving vertical edges lean even at a short exposure?',
   controls:[speed,'Row exposure/1 40/ ms/Time that each individual row records light.','Readout span/5 120 5/ ms/Interval between the first and last row starts.'],defaults:[560,5,75],moving:true,start:'rolling-shutter',
   links:[scan],heading:'Exposure time and readout time answer different questions',
   evidence:'With a rolling shutter, different rows may start their equal-length exposures at different times. Top-to-bottom displacement equals projected speed times the time difference between the first and last rows. A 75 ms scan here exaggerates the effect. The object is modeled as a front-facing plane moving at constant speed. Reversing the row order flips the lean.',
   experiment:'Keep a short 5 ms exposure. Compare an all-at-once capture with each scanning direction. In the top-down version, lengthen only the readout span and observe how the silhouette changes.',
   rows:[
     ['global-shutter','Global shutter','All rows record the same time interval. A moving wheel can blur, yet its top and bottom have no relative timing offset.','A global exposure still integrates motion over time. Shorter exposure may be needed for crisp edges.','The antenna should align with the cart centre. Increase Row exposure to soften both.','Expose all image rows together. Preserve the subject’s motion, camera position and exposure duration.','Verify simultaneous row timing and no scan-induced skew. Increase duration to check that ordinary motion blur remains.'],
     ['rolling-shutter','Rolling shutter skew','When lower rows are recorded later, a subject moving right reaches farther right in those rows. The image leans.','A real sensor can scan in other directions. Rotating objects can curve as well as lean.','Follow the line from the antenna down to the wheels. Increase Readout span at a fixed Row exposure.','Offset each row’s exposure by its scan position. Keep the exposure duration and subject velocity fixed.','Double the readout interval. Verify twice the top-to-bottom offset without doubling the local blur width.','slanted leaning moving verticals jelly'],
     ['scan-direction','Sensor scan direction','Reading bottom rows first reverses which end of the moving object is recorded later. That flips the lean.','Display orientation and sensor readout direction can differ. This example reverses only the row timing.','The antenna now leads the wheels toward the right. Compare with the top-down scan.','Reverse the row order while holding the same full-frame readout interval and motion.','Check equal absolute skew in both directions and a sign reversal on a constant-speed edge.']
   ],
   run(s,m,v,T,r){
     s.motion=true;s.speed=v;s.time=T/1000;s.skew=[0,1,-1][m]*r/1000;
     report(s);s.label=['Together','Top → bottom','Bottom → top'][m];
     s.left='Full-height offset  '+offset(motion(s).slant)+' px';
     s.right='Local blur  '+px(motion(s).length);
   }
 });
 const motionInactive=g.inactive;
 g.inactive=(item,v)=>item.group==='Exposure across rows'&&v[0]===0?{3:'All rows start together in the global capture.'}:motionInactive(item,v);
 lab({
   group:'Light modulation',selector:'Sampling',question:'Why do I see dark horizontal bands when I photograph LED lights?',
   controls:['Light frequency/50 300 10/ Hz/Actual brightness cycles per second, independent of mains labeling.','Requested interval/1 32/ ms/Whole-cycle mode rounds to the nearest full number of periods.'],defaults:[120,3],
   links:[led,fine,scan],heading:'Integrate the lamp output over each exposure',
   evidence:'The lamp follows one sinusoid with 80% modulation. We integrate it analytically at each row, with a 28 ms scan in the rolling examples. Gain compensates for duration. Brightness can differ across rows unless the exposure spans a whole number of periods. This static capture includes a moving object to show the cost of longer intervals. Real displays can use several frequencies or pulse shapes.',
   experiment:'At 120 Hz compare 3 ms with 8.33 ms from Whole-cycle exposure. Check for row bands and look at the cart edge. Then try 100 Hz without changing the requested interval.',
   rows:[
     ['lamp-phase','Lamp phase error','A short simultaneous exposure can catch the entire scene during an unusually bright or dim part of a lamp’s cycle.','One frame may look normal despite large changes across a sequence. Mixed lighting complicates the comparison.','Change the interval and watch the whole wall brighten or darken together.','Integrate a periodic source during one simultaneous exposure. Preserve mean light level and show the bias from the sampled phase.','Compare the output with the source mean at a fraction of a cycle and at one complete cycle.'],
     ['rolling-bands','Rolling shutter banding','Each row samples a different part of a pulsing light cycle. The brightness differences form horizontal bands.','Horizontal bands have other causes, including sensor noise. Here they follow only the chosen light frequency and scan direction.','Watch the light and dark rows across the entire wall. Change frequency while keeping time fixed.','Model sequential row timing under a modulated light. Preserve average brightness and exposure duration.','Measure the number of cycles crossed during readout. Check that changing the light frequency alters band spacing.'],
     ['cycle-exposure','Whole-cycle exposure','Recording complete light cycles gives each row the same average under one stable periodic lamp, regardless of starting phase.','A longer interval can cost motion detail. A single shutter choice may not suit several unrelated lights.','Watch the bands disappear and read the actual interval selected beside the requested one.','Choose the nearest usable interval spanning whole periods of the measured lamp output. Maintain the intended overall exposure.','Check brightness across all rows and compare motion trails with the shorter interval. Test a second source frequency.','anti flicker shutter matching']
   ],
   run(s,m,f,T){
     s.frequency=f;s.scan=m===0?0:.028;s.skew=s.scan;s.motion=true;s.speed=550;
     s.time=m===2?Math.max(1,Math.round(T*f/1000))/f:T/1000;
     s.label=f+' Hz   ·   '+num(s.time*1e3,3)+' ms';
     s.left='Exposure  '+num(f*s.time,2)+' cycles';
     s.right='Scan  '+num(s.scan*f,2)+' cycles';
   }
 });
 lab({
   group:'Flash timing',selector:'Pulse timing',question:'How do I keep the sharp part of a motion trail on the leading edge?',
   controls:[speed,'Open shutter/60 300 10/ ms','Flash share/30 100 5/%/Fraction of the subject contribution from short pulses.'],defaults:[460,240,70],moving:true,start:'rear-sync',
   links:[sync,multi],heading:'Locate the sharp exposure within the longer one',
   evidence:'Ambient light contributes a continuous sweep while a short burst adds a sharp copy. For a left-to-right pass, a late flash places that copy ahead of the ambient trace. Repeating flash divides the pulse contribution among four instants. This illustration assigns the flash only to the cart and ignores the equipment’s recycling, shutter travel and pulse length.',
   experiment:'Pause where the cart is centred. Set flash share to 70% and switch from early to late sync. Then choose repeating flash and count the sharp portholes. Increasing the duration widens their spacing.',
   rows:[
     ['front-sync','Front-curtain sync','The flash freezes the starting position. As the subject keeps moving, ambient light places a trail ahead of that sharp image.','An apparent trail in front of the subject can suggest movement in the opposite direction.','Find the crisp porthole at the left of the trace.','Place one flash at the start of the fully open shutter interval. Keep ambient level and subject motion fixed.','Check the sharp image against the starting position and confirm the ambient trail extends toward the end.'],
     ['rear-sync','Rear-curtain sync','The flash lands near the end. The ambient trace leads up to the sharp final position and reads as a trailing streak.','If ambient light contributes too little, the trace disappears. Long exposures also make precise timing harder.','Look for a crisp right-hand edge and a faint tail to the left.','Trigger a brief flash at the end of the usable exposure interval. Preserve total light and subject trajectory.','Verify the sharp copy coincides with the end of the motion path. Compare its trail with an early flash.','second curtain dragging shutter'],
     ['repeating-flash','Repeating flash','Several short pulses record discrete positions during one exposure. Equal time spacing reveals how quickly the subject travels.','Slow motion or closely spaced pulses can make the copies overlap. A repeated flash also has a limited power budget.','Count four overlapping portholes. Increase the cart speed to separate them.','Distribute the flash energy over equally timed pulses in one exposure. Keep the background and total flash contribution constant.','Count the resolved positions and verify equal spacing under constant motion. Check that adding pulses does not multiply the energy.','stroboscopic motion multiple flash']
   ],
   run(s,m,v,T,fraction){
     s.motion=true;s.speed=v;s.time=T/1000;s.flash=['front','rear','multi'][m];s.fraction=fraction/100;report(s);
     s.right=m===2?'Pulse gap  '+px(motion(s).length/3):['First position','Last position'][m];
   }
 });
})();
