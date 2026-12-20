(() => {
 'use strict';
 const {lab,num,dist,fstop}=window.guide.photo;
 const macro=['Cambridge in Colour · Magnification, extension and effective aperture','https://www.cambridgeincolour.com/tutorials/macro-lenses.htm'];
 const distance=['Nikon · Working distance and minimum focusing distance','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/easy-macro-photography-with-the-af-s-dx-micro-nikkor-40mm-f-2-8g-lens'];
 const extension=['Cambridge in Colour · Extension tubes and supplementary lenses','https://www.cambridgeincolour.com/tutorials/macro-extension-tubes-closeup.htm'];
 const n=['Edmund Optics · Working f-number','https://www.edmundoptics.com/knowledge-center/glossary/working-f-number/'];
 const f='Primary focal length/45 135 5/ mm/Ideal thin lens with unit pupil magnification.';
 const scale='Image ratio/0.2 1.4 0.1/×/Image size on the sensor divided by the size of the real object.';
 const open='Marked aperture/2 16//F-number at infinity for the primary lens.';
 function close(s,f,m,N,attachment){
   // The centre of the right-hand brass rivet is 53 mm in front of the axle.
   const lens=attachment?f/(1+m):f,subject=lens*(1+1/m),image=lens*(1+m);
   s.f=lens;s.n=N*lens/f;s.focus=subject;s.imageDistance=image;
   s.distance=subject+53;s.height=s.target=158;s.side=24;s.yaw=s.tilt=0;
   s.bulbs=0;s.macro={lens,subject,image,m,effective:s.n*(1+m)};
 }
 function ruler(k,s){
   const ratio=s.macro.m,px=ratio*720/36;
   const length=ratio>.7?10:ratio>.36?20:50,w=length*px;
   k.box(17,330,w+39,61,'#132934ed',7);
   k.word(length+' mm on the subject',33,354,15,'#fff0cc',640,'left',w+10);
   k.line([[34,373],[34+w,373]],'#e4b46c',2);
   for(let i=0;i<=length;i++)k.line([[34+i*px,373],[34+i*px,373+(i%5?5:12)]],'#e4b46c',1.8);
 }
 function distances(k,s){
   const {box,word,line}=k;
   const {subject:u,image:v}=s.macro;
   const start=50,dx=615/(u+v),lens=start+v*dx,rim=lens+32*dx;
   box(17,287,686,102,'#132934f5',7);
   word('Sensor',33,314,15,'#f1e4ce',600);
   word('Lens',lens,314,15,'#f1e4ce',600,'center');
   word('Bolt',666,314,15,'#f1e4ce',600,'center');
   line([[start,341],[665,341]],'#a6b4c3',2);
   line([[start,326],[start,355]],'#fbc879',4);
   box(lens-1,326,rim-lens+2,29,'#315565',3);
   k.oval(lens,341,5,20,'#88ccc8');
   line([[665,326],[665,355]],'#fbc879',4);
   line([[rim,341],[665,341]],'#8be2bd',4);
   word(num(v)+' mm',start+(lens-start)*.5,375,15,'#c2d2de',600,'center');
   word(num(u-32)+' mm clear',rim+(665-rim)*.5,375,15,'#8be2bd',600,'center');
 }
 lab({
   group:'Macro scale',selector:'Inspect',question:'How much of a tiny object fits in a life-size photograph?',
   controls:[scale,f,open],defaults:[.7,85,5],
   links:[macro,distance,n],heading:'Measure the image on the sensor before enlarging the picture',
   evidence:'For magnification m, a symmetric thin lens has object distance f × (1 + 1/m), image distance f × (1 + m) and working f-number N × (1 + m). The view centres on the bolt at the right of the porthole. The first two studies match output brightness. The third leaves the extension loss visible. Real lenses can change focal length, pupil ratio and barrel length as they focus.',
   experiment:'Choose 1× and a 36 mm active width. The view spans 36 mm at the bolt. Compare the lens clearance at 50 and 100 mm. Check the two-stop loss in the ideal extension example.',
   rows:[
     ['reproduction-ratio','Reproduction ratio','At 1×, a 1 mm detail makes a 1 mm image on the sensor. Screen zoom and print size are later choices.','A small sensor can fill the frame with a tiny object at a lower magnification. Filling the frame alone does not establish a life-size capture.','Watch the scale marks over the bolt on the right side of the porthole.','Match the required sensor-plane magnification. Preserve true object dimensions and report the active width at the focus plane.','Use a measured mark in the focus plane. Verify its sensor width and the field width at half-life and life size.','macro 1:1 life size'],
     ['macro-clearance','Macro working distance','At a fixed image ratio, a longer thin lens can leave more room between the front of the lens and the subject.','Working distance starts at the front of the lens. Camera focusing distances usually start at the sensor. The diagram assumes a 32 mm front projection beyond the lens plane.','Look at the green gap between the barrel and the bolt as you change focal length.','Choose a macro lens position that leaves room for lighting without changing the target reproduction ratio. Include barrel length.','Check front-to-object clearance separately from sensor-to-object distance. Verify the same width on the subject after changing lens.'],
     ['working-aperture','Effective aperture at close focus','Extending a simple lens spreads its light over a larger image. At life size the effective f-number doubles and the ideal exposure loss is two stops.','Some cameras already show the effective aperture. Adding compensation twice can overexpose the result.','Compare the marked and working apertures. The darker preview isolates extension loss at each ratio.','Account for extension in close-up exposure using the actual pupil magnification when known. Preserve framing and incident light.','Check the one-to-one case for a symmetric lens. Verify a fourfold exposure-time correction before checking camera-specific metering.','bellows factor light loss']
   ],
   run(s,mode,m,f,N){
     close(s,f,m,N,false);const a=s.macro;
     s.label=f+' mm   ·   '+num(m,2)+'×   ·   '+fstop(N);
     if(mode===0){
       s.paint=ruler;s.left='Subject width  '+num(36/m,2)+' mm';s.right='Sensor  36 mm';
     }else if(mode===1){
       s.paint=distances;s.left='Sensor to bolt  '+num(a.image+a.subject)+' mm';s.right='Clear  '+num(a.subject-32)+' mm';
     }else{
       s.exposure=1/(1+m)**2;
       s.left='Effective  '+fstop(a.effective);s.right='Loss  '+num(-Math.log2(s.exposure),2)+' stops';
     }
   }
 });
 lab({
   group:'Close-up accessories',selector:'Accessory',question:'Should I add an extension tube or a close-up lens?',
   controls:['Required image ratio/0.1 0.9 0.05/×/Match the image size at the porthole bolt.',f,open],defaults:[.45,75,5],
   links:[extension,macro,n],heading:'Match the image ratio with the primary lens set to infinity',
   evidence:'For an ideal thin lens at infinity, an extension of m × f yields magnification m. An added positive lens in contact with the primary instead needs 1000 × m ÷ f diopters for f in mm. Its combined focal length is f ÷ (1 + m). Both examples use the same entrance pupil diameter and leave illumination changes visible. The model omits glass losses, spacing and accessory aberrations.',
   experiment:'Set the ratio to 0.5× and the lens to 50 mm. Compare 25 mm of extension with a +10 diopter close-up lens. Change only the primary to 100 mm and see which accessory grows stronger.',
   rows:[
     ['extension-tube','Extension tube','An empty spacer moves the lens away from the sensor. The extra image distance lets a nearer object fill the frame.','Focusing far away becomes impossible with enough extension. The effective aperture and exposure change too.','Follow the required extension and the distance from the lens plane to the bolt.','Calculate the extension required for the chosen magnification with the lens initially at infinity. Keep the primary focal length fixed.','Verify the extension-to-focal-length ratio, new subject distance and effective aperture.'],
     ['close-up-lens','Close-up lens','A positive accessory lets the primary lens focus on a nearer subject without moving the sensor back. Longer primary lenses need fewer diopters for the same image ratio.','The final result depends on accessory spacing and aberrations. High powers may soften edges or add color fringing.','Check the required optical power and the change in lens-to-object distance compared with an extension tube.','Choose a supplementary lens to reach a requested reproduction ratio. Preserve the primary lens setting and sensor position relative to it.','Verify the predicted object distance from the diopter value. Check magnification with a ruler and inspect edges for aberrations.','diopter close up filter']
   ],
   run(s,mode,m,f,N){
     close(s,f,m,N,mode===1);
     s.exposure=mode?1:1/(1+m)**2;
     s.label=num(m,2)+'×    ·    '+f+' mm   ·   '+fstop(N);
     s.left=mode?'+'+num(1000*m/f,2)+' diopters':'Extension  '+num(m*f,2)+' mm';
     s.right='Object  '+num(s.macro.subject)+' mm';
     s.paint=ruler;
   }
 });
 window.guide.photo.macro=close;
})();
