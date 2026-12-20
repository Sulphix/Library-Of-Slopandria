(() => {
 'use strict';
 const g=window.guide;
 const {lab,num,fstop}=g.photo;
 const {showSpot,showGrating,mtf}=window.cameraLab;
 const fwc=['Edmund Optics · Digital camera resolution, quantization and dynamic range','https://www.edmundoptics.com/knowledge-center/application-notes/imaging/camera-resolution-for-improved-imaging-system-performance/'];
 const snr=['Hamamatsu · Calculating signal-to-noise ratio','https://camera.hamamatsu.com/us/en/learn/technical_information/thechnical_guide/calculating_snr.html'];
 const shot=['Hamamatsu · Photon shot noise','https://camera.hamamatsu.com/us/en/learn/technical_information/thechnical_guide/photon_shot_noise.html'];
 const dark=['Hamamatsu · Thermal dark noise','https://camera.hamamatsu.com/us/en/learn/technical_information/thechnical_guide/dark_noise.html'];
 const emva=['EMVA 1288 · Spatial nonuniformity in sensors','https://www.emva.org/wp-content/uploads/EMVA1288Linear_4.0Release.pdf#page=13'];
 const raw=['Cambridge in Colour · RAW capture and development','https://www.cambridgeincolour.com/tutorials/RAW-file-format.htm'];
 const cfa=['Stanford · Linear interpolation on the Bayer grid','https://graphics.stanford.edu/courses/cs178-13/lectures/sensors-25apr13.pdf#page=49'];
 const sampling=['Stanford · Sampling and aliasing','https://graphics.stanford.edu/courses/cs178-10/lectures/sampling-13apr10-150dpi-med.pdf#page=46'];
 const airy=['Edmund Optics · Airy diameter and diffraction cutoff','https://www.edmundoptics.com/knowledge-center/application-notes/imaging/limitations-on-resolution-and-contrast-the-airy-disk/'];
 const pitch='Pixel pitch/2 9 0.5/ µm/Spacing on the sensor in the enlarged diagnostic target.';
 const fnum='Aperture/2 22 1//Lens f-number. Keep the target luminance matched.';
 const points='Site spacing/2 10/ samples/Number of image-buffer samples represented by one synthetic sensor site.';
 const electrons='Gray signal/20 320 10/ e⁻/Mean collected charge on a reference gray patch.';
 const frames='Frame count/1 16/ frames/Independent readouts with matched framing.';
 const detail='Focal length/38 70 2/ mm/Look at how the checker band and tiny porthole bolts intersect the grid.';
 lab({
   group:'Noise sources',selector:'Noise model',question:'Why do the shadows look grainy even after a brightness correction?',
   controls:[electrons,frames],defaults:[60,2],links:[snr,shot,dark,emva],
   heading:'Separate random noise from a repeatable pattern',
   evidence:'The shot variance equals mean collected charge. We approximate random counts with a seeded Gaussian and add independent variances for readout or thermal fluctuations. The model uses 12 e⁻ read noise, 64 e⁻ mean dark charge with its mean removed, or a fixed 5 e⁻ column offset variation. Frame averaging divides random variance by frame count. Values are synthetic. Very low counts would need a discrete model.',
   experiment:'Pin shot noise at 60 e⁻ and compare all four models. Increase frame count from one to sixteen. The random deviation falls by four, while fixed column offsets remain visible.',
   rows:[
     ['photon-shot-noise','Photon shot noise','The number of photoelectrons fluctuates even under steady light. Four times the expected count roughly doubles the signal-to-noise ratio when this source dominates.','At very low counts the distribution becomes asymmetric. Added read noise can dominate the dimmest patches.','Inspect a dark wall panel while changing Gray signal. The displayed mean stays similar.','Model photon counting variance in linear light. Keep the average displayed brightness and the lens fixed when comparing capture levels.','Measure a flat patch before clipping. Check that variance follows the signal and that relative variation falls with increasing count.'],
     ['read-noise','Read noise','Converting charge into a digital value adds uncertainty at every read. A fixed amount of electronic noise matters more when the signal is small.','Increasing illumination can mask a readout problem without fixing it. The model uses one constant read-noise setting.','Compare the dark frame seams with the brighter cream paint.','Add an independent input-referred read error per capture. Preserve the photon count and spatial detail.','At very low signal, check that a nonzero variance remains. Compare several independent readings of the same patch.'],
     ['dark-current-noise','Dark-current noise','Thermal charge accumulates even without light. Subtracting its average leaves the random variation in how many electrons arrived.','Temperature and integration time matter. The example fixes the dark charge per frame and omits hot pixels.','Compare the remaining shadow noise against the photon-only model at a low gray signal.','Include random dark-current fluctuations and remove the measured mean bias. Preserve real scene detail.','Compare a dark frame with the predicted thermal variance. Verify that subtracting the mean does not erase the variation.'],
     ['fixed-pattern','Fixed-pattern variation','A repeatable offset follows the sensor location. Independent frame averaging smooths random grain but leaves stable stripes in place.','This models a column offset only. Real nonuniformity can also vary by pixel or change with light level.','Turn the frame count up and compare vertical bands on the dark wall.','Add a reproducible offset map in sensor coordinates. Keep it independent of the subject and separate from temporal noise.','Average registered captures and check whether the pattern remains tied to sensor columns. Compare with an offset-corrected reference.','column noise banding striping']
   ],
   run(s,m,a,n){
     s.shot=1;s.capacity=a/.18;s.average=n;s.read=m===1?12:0;s.dark=m===2?64:0;s.pattern=m===3?5:0;
     const sigma=Math.sqrt((a+s.read*s.read+s.dark)/n+s.pattern*s.pattern);
     s.label=n+' × '+a+' e⁻ at gray';
     s.left='Gray deviation  '+num(sigma,2)+' e⁻';
     s.right='Signal / deviation  '+num(a/sigma,1);
   }
 });
 lab({
   group:'Combining exposures',selector:'Time budget',question:'When is a stack of short photos cleaner than one long exposure?',
   controls:[electrons,frames,'Read noise/1 20/ e⁻'],defaults:[70,6,9],
   links:[snr,['Cambridge in Colour · Image averaging','https://www.cambridgeincolour.com/tutorials/image-averaging-noise.htm'],fwc],
   heading:'Count both the photons and the number of reads',
   evidence:'Gray signal describes one unit of exposure time. The long exposure and full stack collect n such units. The divided stack shares one unit across n frames. At equal total photons, extra reads add variance, while the long exposure can exceed the illustrative 1800 e⁻ capacity. The model normalizes display brightness and assumes perfect alignment. Clipping is approximated at the mean frame level.',
   experiment:'Compare one long exposure and six full exposures. Increase read noise to reveal the penalty of several reads. Raise Gray signal until the long exposure loses highlight texture. Then reduce the total time by choosing Divided budget.',
   rows:[
     ['long-integration','Single long integration','Collecting all the light before a single read can improve weak signals without repeatedly adding read noise.','Bright areas can saturate the well before the exposure ends. Motion and thermal charge also limit long captures.','Compare the wall texture and the bright lamp cores at high gray signal.','Integrate for the full available time and read the sensor once. Normalize the resulting image for comparison.','Check per-site charge against capacity. Compare shadow noise with a burst using the same total illumination.'],
     ['frame-averaging','Independent frame averaging','Averaging several equally exposed frames reduces independent variations while preserving the original average signal.','Averaging cannot restore information missing from every exposure. Movement can leave ghosts unless the frames are registered.','Inspect the wall and bright paint as you increase frame count. Compare with Single long integration.','Average a registered burst in linear light. Keep per-frame exposure, gain and color balance fixed.','Check that a uniform region keeps its average and its random deviation falls approximately as one over the square root of the frame count.','stacking denoise aligned photos'],
     ['split-budget','Divided capture budget','Splitting a fixed time allowance into many shorter captures divides the photons too. The repeated read errors accumulate even after normalization.','Short captures can still help if a long exposure would smear or saturate. This exercise keeps the scene still.','Compare the signal-to-noise readout as you increase frame count without increasing total light.','Divide a fixed integration period among equal captures. Keep the total photon budget constant and account for each read.','Compare summed signal and variance against one read at the same total exposure. Verify the extra read-noise term.']
   ],
   run(s,m,a,n,r){
     const per=m===0?a*n:m===1?a:a/n,reads=m===0?1:n;
     s.capacity=per/.18;s.average=reads;s.read=r;s.shot=1;s.fullWell=1800/s.capacity;
     s.label=num(per,1)+' e⁻ gray   ·   '+reads+(reads===1?' read':' reads');
     s.left='Collected at gray  '+num(per*reads,0)+' e⁻';
     s.right=per>1800?'Gray saturated':'Gray SNR  '+num(per*Math.sqrt(reads/(per+r*r)),2);
   }
 });
 lab({
   group:'Digital capture precision',selector:'Signal path',question:'Can I brighten a dark image after capture without losing smooth tones?',
   controls:['Converter depth/3 14/ bits/Low values exaggerate quantization.','Light lost/1 6/ stops/Camera gain or later processing restores the intended output.'],defaults:[7,4],
   links:[raw,fwc,['Stanford · ISO gain and conversion order','https://graphics.stanford.edu/courses/cs178-13/lectures/noise-30apr13.pdf#page=26']],
   heading:'Ask which operation comes before the rounding step',
   evidence:'A b-bit converter has 2ᵇ possible codes. In this noiseless example the same dim linear exposure gets its gain before quantization, after it, or in equal parts on each side. The preview is finally encoded for an eight-bit display. Real sensors also add noise and may change conversion gain or clip at different stages.',
   experiment:'At four stops lost and seven bits, compare the graduated red nose and the dark wall. Try all three signal paths. Increase converter precision until their output differences become hard to see.',
   rows:[
     ['analog-gain','Gain before conversion','Amplifying a weak signal before rounding lets it occupy more of the converter’s available codes.','Gain can amplify noise and reduce remaining highlight headroom. It cannot replace missing photons.','Find the smooth shadow transition on the rocket and compare with a later push.','Apply gain before the finite-precision conversion. Hold input exposure and output brightness fixed.','Count occupied codes on a dim linear ramp and check saturation at the top of the range.'],
     ['digital-push','Digital exposure push','A later brightness adjustment stretches the gaps between stored values. It cannot fill in the tones the converter discarded.','High-precision or noise-limited captures can look similar to a higher-gain capture. The exaggerated low-bit example isolates rounding.','Look at the posterized steps along the shaded edge of the red nose.','Lift a low-exposure image after quantization. Preserve the input data and report visible code gaps.','Compare a smooth ramp with a pre-conversion gain version at matched output. Check where banding first becomes visible.','RAW push quantization banding'],
     ['split-gain','Split analog and digital gain','Part of the lift happens before the converter and the rest afterward. The first stage determines how finely the weak signal is recorded.','The split is illustrative. Actual camera controls may combine several stages or switch sensor circuits.','Compare the darkest surviving wall panels between the two extreme gain orders.','Separate pre-conversion and post-conversion gain while keeping total gain fixed. Record precision at the boundary.','Verify the product of both gains and compare the number of available codes before the final lift.']
   ],
   run(s,m,b,l){
     const early=[l,0,l/2][m];s.bits=b;s.exposure=2**-l;s.gain=2**early;s.push=2**(l-early);
     s.label=2**b+' available codes';
     s.left='Before conversion  ×'+num(s.gain,2);
     s.right='After  ×'+num(s.push,2);
     s.paint=k=>{
       const gray=.18*s.exposure,adc=gray*s.gain,max=2**b-1,code=Math.round(adc*max);
       k.box(16,65,257,190,'#102632',9);
       k.word('18% gray signal',32,94,17,'#ffffe8',650);
       for(const [i,[name,v]] of [['From sensor',gray],['At converter',adc],['After rounding + lift',code/max*s.push]].entries()){
         const y=122+i*46;
         k.word(name,32,y,15,'#c7e9df',500);
         k.word(num(v*100,2)+'%',255,y,15,'#ffcb78',650,'right');
         k.box(32,y+9,222,10,'#385864',3);
         if(v>0)k.box(32,y+9,Math.min(222,v*1110),10,'#91d8c6',3);
       }
     };
   }
 });
 lab({
   group:'Color sampling',selector:'Reconstruction',question:'Why does a fine black and white pattern pick up false colors?',
   controls:[points,detail],defaults:[4,60],links:[cfa,['Cambridge in Colour · Digital camera sensors','https://www.cambridgeincolour.com/tutorials/camera-sensors.htm'],raw],
   heading:'A single Bayer photosite measures only one color component',
   evidence:'A repeating RGGB cell measures red, two greens and blue at four distinct positions. Our first view displays only those measurements. The tile version shares one RGB estimate across the four sites. The bilinear version interpolates each missing channel from nearby samples of the same color. These are deliberately coarse spatial grids with ideal filters, a simplified lens and no noise.',
   experiment:'Compare the raw lattice and the reconstructed checker band. Increase site spacing until one dark check falls mostly on one class of photosites. Move the lens slightly and watch for color changes.',
   rows:[
     ['bayer-array','Bayer color filter array','Each site sees one color band. A two-by-two repeat devotes half the samples to green and one quarter each to red and blue.','This view visualizes unmeasured channels as black. A real RAW file stores the scalar measurements and metadata.','Magnify a cream patch and find the repeating red, two green and blue positions.','Sample a linear image through an RGGB color mosaic. Preserve the sampling phase and grid alignment.','Check the site counts on a two-by-two tile. Verify that every site stores only its selected channel.','CFA photosite mosaic'],
     ['bayer-cell','Bayer cell combination','One red, one blue and the average of two green samples form one color for each block of four sites.','This simpler reconstruction loses spatial detail because all four sites share the same estimate.','Compare the block boundaries around the porthole with the bilinear version.','Combine each RGGB tile into one RGB sample in linear light. Keep the grid origin fixed.','Test a uniform patch and a high-contrast edge. Confirm the halved output sampling density along each axis.'],
     ['bilinear-demosaic','Bilinear demosaicing','Keeping the measured component and interpolating only the missing ones gives every site an RGB value.','An edge crossing the mosaic can feed the wrong neighboring colors into the estimate. False color and zipper artifacts can survive.','Check the fine dark checks and the gold bolts for alternating false colors.','Reconstruct each missing Bayer channel from its nearest same-color neighbors. Preserve the original measured values.','Check a uniform color and a diagonal edge. Compare reconstructed detail and artifacts against grouped cells.','demosaic zipper interpolation moire']
   ],
   run(s,m,p,f){
     s.pitch=p;s.sampleMode=['mosaic','tile','bilinear'][m];s.f=f;s.dof=false;
     s.label=f+' mm   ·   RGGB';
     const x=Math.ceil(864/p),y=Math.ceil(420/p);
     s.left=x+' × '+y+' sites';
     s.right=['Measured channels','Shared tile color','Interpolated RGB'][m];
   }
 });
 lab({
   group:'Reducing sample count',selector:'Readout',question:'Why does a lower-resolution preview make a fine grid shimmer?',
   controls:[points,detail],defaults:[6,52],
   links:[['Basler · Decimation','https://docs.baslerweb.com/decimation'],['Basler · Binning','https://docs.baslerweb.com/binning'],sampling],
   heading:'Compare discarding samples with averaging an area',
   evidence:'Decimation retains one RGB sample per block. Binning averages all available samples in that block in linear light. Prefiltering softens the field before taking one sample. These operations are demonstrated on the original 864 × 420 preview with nearest enlargement so the remaining samples stay visible. A sensor may combine charge, analog signals or digital values at different stages.',
   experiment:'Choose a six-sample spacing and move the focal length one step at a time. Compare the fine grid on the mat and the checker band across the three methods.',
   rows:[
     ['pixel-skipping','Pixel skipping','Keeping only one sample from each block reduces output size quickly. A repeating detail can fall between retained positions or masquerade as a coarser one.','An efficient readout can still produce misleading detail when the scene contains frequencies above the new sampling limit.','Follow the painted grid on the bench as you vary the sample spacing.','Downsample by retaining the centre sample from each block. Preserve field of view and identify any false patterns.','Compare the result with an area average at the same output dimensions. Shift the grid and inspect the alias response.','decimation line skipping'],
     ['pixel-binning','Pixel binning','Pooling nearby readings before resizing represents the whole block and smooths fine variations.','Resolution falls with the number of combined sites. A rectangular average only partly attenuates some high frequencies.','Compare the fine mat lines with the skipped version at the same pitch.','Average each block in linear light before writing a smaller grid. Keep brightness and framing fixed.','Check the mean of a flat patch and verify the average of a known mixed block, including incomplete edge blocks.'],
     ['optical-prefilter','Optical low-pass filtering','Spreading fine features before sampling can suppress false edges that would be created by the coarser grid.','Removing too much fine contrast makes genuine texture look soft. The filter here approximates optical spreading.','Compare contrast on the tiny bolts and the false patterns on the mat.','Apply a prefilter scaled to the target sampling pitch before decimation. Preserve large edges and mean brightness.','Test a fine grating at several phases and verify reduced aliasing. Check the contrast of a resolvable edge separately.','OLPF antialias filter']
   ],
   run(s,m,p,f){
     s.f=f;s.dof=false;s.pitch=p;s.sampleMode=m===1?'bin':'sample';s.softFilter=m===2?1.7*p:0;
     s.label=f+' mm   ·   '+p+'× spacing';
     s.left=Math.ceil(864/p)+' × '+Math.ceil(420/p)+' output sites';
     s.right=['One sample','Block mean','Prefiltered'][m];
   }
 });
 lab({
   group:'Diffraction at a point',selector:'Microscope',question:'Why does an extremely small aperture soften fine detail?',
   controls:[fnum,pitch],defaults:[11,4],
   links:[airy,['University of Texas · Circular aperture diffraction','https://farside.ph.utexas.edu/teaching/315/Waveshtml/node98.html'],['New Mexico State University · Diffraction intensity','https://ganymede.nmsu.edu/rwalterb/a535/ay535notes/node18.html']],
   heading:'Compare the central lobe of a point with the pixel pitch',
   evidence:'The inset plots the squared circular-aperture amplitude [2 J₁(u) ÷ u]², where u is π times radius divided by wavelength and f-number. The first dark ring bounds an Airy disc about 2.44 × wavelength × f-number across. The inset boosts faint rings for visibility. The bench itself shows geometric defocus only. Its samples are too coarse for this micrometre-scale diffraction study.',
   experiment:'At f/11 and 550 nm the first dark ring is about 7.4 µm from the centre. Compare that distance with the two-pixel separation in the paired view. Raise the f-number until the peaks merge.',
   rows:[
     ['airy-disc','Airy disc','Even an ideal circular aperture spreads a point into a central patch and rings. Closing the aperture widens that patch.','A visible disc larger than one pixel does not by itself imply an unusable image. Contrast and output size matter.','Look at the central patch in the enlarged inset and count the grid spaces it spans.','Compute the diffraction pattern of an ideal circular pupil at the target wavelength. Keep pixel pitch fixed.','Find the first minimum and compare its diameter with 2.44 times wavelength times f-number. Double the f-number and check scaling.'],
     ['rayleigh-pair','Rayleigh separation','Two equally bright points are at the Rayleigh criterion when the peak of one falls on the first zero of the other.','This is one resolution convention for an ideal incoherent pair. Unequal brightness, sampling and noise change detectability.','Compare the pair spacing of two pixels with the radius reported below the inset.','Render two equal incoherent points at a controlled separation and add their diffraction intensities. Keep wavelength fixed.','Set separation to one Airy radius. Confirm the peak-to-first-zero relationship before comparing smaller and larger separations.'],
     ['wavelength-spread','Wavelength-dependent diffraction','A longer wavelength creates a wider diffraction pattern at the same f-number. The three normalized peaks coincide while their rings separate.','Real broad-band light mixes many wavelengths. The colored rings here use three narrow bands with matched central peaks.','Compare the red and blue edges of the central spot. Increase the aperture number.','Calculate separate point spread functions at red, green and blue wavelengths. Preserve the common optical axis.','Compare their first dark rings and verify that the diameter ratio follows the wavelength ratio.']
   ],
   run(s,m,n,p){
     s.n=n;s.pixel=p;s.instrument=m;s.paint=showSpot;
     const radius=1.22*.55*n;
     s.label=fstop(n)+'   ·   '+p+' µm pitch';
     s.left=m===1?'Radius  '+num(radius,2)+' µm':'Green diameter  '+num(2*radius,2)+' µm';
     s.right=m===1?'Separation  '+num(2*p)+' µm':num(2*radius/p,2)+' pixels across';
   }
 });
 lab({
   group:'Fine pattern response',selector:'Transfer model',question:'How do I separate sensor aliasing from loss of lens contrast?',
   controls:['Pattern frequency/10 220 5/ lp per mm/One line pair is one full cycle at the sensor.',pitch,fnum],defaults:[100,6,8],
   links:[['Nikon MicroscopyU · Modulation transfer function','https://www.microscopyu.com/microscopy-basics/modulation-transfer-function'],['Optics Express · Detector aperture and sampling','https://www.uv.es/imaging3/PDFs/2023_OExp_31_2000.pdf#page=5'],sampling,fwc],
   heading:'Measure contrast before deciding whether the pattern is real',
   evidence:'The inset samples a unit-contrast sinusoid at 21 sites. The fine trace shows the ideal pattern. Dots show sampled values. Nyquist is half the sample rate. For a full-width pixel, the area response is sinc(f × pitch). The lens model uses the ideal circular incoherent transfer function at 550 nm. Their product predicts contrast before sampling. The workshop itself remains the context image.',
   experiment:'At 6 µm pitch, the sampling limit is 83.3 line pairs per mm. Raise frequency through this point. Compare the apparent sampled frequency with the specified target. Then compare the transmitted contrast under all four models.',
   rows:[
     ['sampling-limit','Nyquist sampling limit','A regular grid cannot distinguish all frequencies above half its sampling rate. A fine texture can reappear as a false coarser pattern.','Exactly at the limit the measured contrast depends on sampling phase. Real optical blur reduces contrast before sampling.','Compare the fine input trace with the spacing of the yellow samples as you raise frequency.','Sample a sinusoidal target at the chosen pitch. Keep the original spatial frequency available for comparison.','Sweep across half the sampling rate and confirm the apparent frequency folds back below that boundary.','aliasing Nyquist moiré'],
     ['pixel-aperture','Pixel aperture response','A site integrates light over an area. Bright and dark portions of a fine pattern can cancel inside one pixel before its value is read.','This assumes a uniform square pixel with full fill factor. Microlenses and charge sharing can change the response.','Watch the recorded sample contrast fall near one cycle per pixel.','Average a continuous grating across each pixel aperture before sampling. Preserve the target frequency and pitch.','Verify a near-unity response for broad stripes and a zero when the aperture spans one full cycle.'],
     ['diffraction-mtf','Diffraction-limited lens MTF','The modulation transfer function describes how much sinusoidal contrast survives. An ideal circular lens loses fine contrast faster at larger f-numbers.','The ideal result is an upper reference. Aberrations and defocus can lower real contrast or move the best aperture.','Keep the grating fixed and stop down. Watch the recorded rows fade toward gray.','Compute the incoherent circular-aperture MTF at a specified wavelength and aperture. Keep sensor sampling fixed.','Check unity response at zero frequency and zero at and beyond the optical cutoff. Compare two f-numbers.'],
     ['system-mtf','Combined lens and pixel response','Successive linear blurs multiply their contrast responses. A sharp sensor still records reduced contrast from a soft lens.','This ideal product assumes spatially invariant components. It omits color interpolation, sharpening and nonlinear processing.','Compare the percentage below the inset with the separate lens and pixel responses.','Combine lens and pixel transfer functions before sampling. Keep the source pattern and gain constant.','Multiply the individual response magnitudes and compare with measured output modulation below the sampling limit.']
   ],
   run(s,m,f,p,n){
     s.n=m<2?4:n;s.pixel=p;s.freq=f;s.paint=showGrating;
     const a=mtf(f,s.n,p);s.transfer=[1,a.detector,a.lens,a.system][m];
     s.label='Nyquist  '+num(a.nyquist)+' lp/mm';
     s.left='Transfer  '+num(100*Math.abs(s.transfer),1)+'%';
     s.right='Apparent  '+num(a.alias)+' lp/mm';
   }
 });
 const inactive=g.inactive;
 g.inactive=(s,v)=>s.group==='Fine pattern response'&&v[0]<2?{3:'This sensor-only model omits lens blur.'}:inactive(s,v);
})();
