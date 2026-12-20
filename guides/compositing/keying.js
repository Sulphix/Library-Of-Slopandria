// The generated foreground gives us a clean reference alpha for checking a key.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,n,rgba,clip,enc,mix,smooth,noise,field,move,alpha,luminance,over,solid,scale,blend,circle,rank,box}=window.comp;
  const {abs,sqrt,max,min,exp}=Math;
  const pair=['Smith & Blinn · Blue Screen Matting (PDF)','https://graphics.stanford.edu/courses/cs148-10-summer/docs/1996--smith_blinn--blue_screen_matting.pdf#page=3'];
  const smith=['Microsoft Research · Blue screen matting','https://www.microsoft.com/en-us/research/publication/blue-screen-matting-2/'];
  const key=['Adobe · Garbage mattes and hold-out mattes','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/keying/keying.html'];
  const effects=['Adobe · Difference Matte and spill suppression','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/work-with-keying-effects/keying-effects.html'];
  const clipKey=['Blender · Keying controls and core mattes','https://docs.blender.org/manual/en/5.4/compositing/types/keying/keying.html'];
  const distance=['Blender · RGB and chroma distance','https://docs.blender.org/manual/en/4.4/compositing/types/keying/distance_key.html'];
  const channel=['Blender · Channel Key','https://docs.blender.org/manual/en/5.0/compositing/types/keying/channel_key.html'];
  const luma=['Blender · Luminance Key','https://docs.blender.org/manual/en/latest/compositing/types/keying/luminance_key.html'];
  const spill=['Blender · Color Spill','https://docs.blender.org/manual/en/4.4/compositing/types/keying/color_spill.html'];
  const obs=['OBS · Chroma key controls','https://obsproject.com/kb/chroma-key-filter'];
  const pct=(a,b)=>{
    let total=0;
    for(let i=0;i<n;i++)total+=abs(a[i]-b[i]);
    return 'Mean error '+(total/n*100).toFixed(2)+' pp';
  };
  function chroma(r,g,b){
    const R=enc(r),G=enc(g),B=enc(b);
    const y=.2126*R+.7152*G+.0722*B;
    return [(B-y)/1.8556,(R-y)/1.5748];
  }
  let fixture;
  function screens({ship,matte}){
    if(fixture)return fixture;
    const green=solid(.018,.445,.065);
    const dark=solid(.01,.032,.069);
    const keyColor=[green[0],green[1],green[2]],ck=chroma(...keyColor);
    const edge=rank(matte,4,false);
    const border=field((x,y,i)=>clip((matte[i]-edge[i])*1.15));
    const noisy=green.slice(),environment=ship.slice();
    for(let j=0;j<n;j++){
      const i=4*j,x=j%w,y=Math.floor(j/w);
      // A gradient, a dim crease and a soft reflection of the screen.
      const bend=exp(-((x-77)**2)/1140);
      const f=1.19-.5*y/304-.31*bend+.1*Math.sin(x/35)+.013*(noise(x,y)-.5);
      noisy[i]*=f;noisy[i+1]*=f;noisy[i+2]*=f;
      const echo=(.13+border[j]*.64)*matte[j];
      environment[i+1]=mix(ship[i+1],matte[j],echo);
      environment[i+2]+=.022*echo;
    }
    const input=over(ship,noisy),spillInput=over(environment,noisy);
    const rgb=field((x,y,j)=>{
      const i=j*4;
      return sqrt((input[i]-keyColor[0])**2+(input[i+1]-keyColor[1])**2+(input[i+2]-keyColor[2])**2);
    });
    const cbcr=field((x,y,j)=>{
      const i=j*4,[u,v]=chroma(input[i],input[i+1],input[i+2]);
      return sqrt((u-ck[0])**2+(v-ck[1])**2);
    });
    const excess=field((x,y,j)=>{
      const i=j*4;
      return .41-(input[i+1]-max(input[i],input[i+2]));
    });
    // The test rig is deliberately outside the useful screen area.
    const rig=input.slice();
    for(let y=0;y<304;y++)for(let x=0;x<65;x++){
      const i=4*(y*w+x);
      if((x>=24&&x<34&&y>95)||(x>8&&x<51&&y>85&&y<=104)||(x<61&&y>=77&&y<=83)){
        rig[i]=.012;rig[i+1]=.014;rig[i+2]=.027;
      }
    }
    fixture={green,dark,input,spillInput,rgb,cbcr,excess,rig,border};
    return fixture;
  }
  function applyKey(input,matte,sky){return over(scale(input,matte),sky)}
  function deltaKey(src,plate,tolerance,soft){
    return field((x,y,k)=>{
      const i=k*4;
      const d=max(abs(src[i]-plate[i]),abs(src[i+1]-plate[i+1]),abs(src[i+2]-plate[i+2]));
      return smooth(tolerance,tolerance+soft,d);
    });
  }
  g.study({
    group:'Extracting a screen',question:'How can I cut out a green screen when its color changes in the shadows?',
    selector:'Key signal',controls:['Tolerance/1 38 1/%/Increase the rejected interval.','Soft transition/1 30 1/%/Spread partial coverage over a wider interval.'],
    defaults:[13,11],links:[distance,channel,obs],
    heading:'A screen key turns color distance into opacity',
    evidence:'The same source has a dim crease on the left and a genuine green badge. RGB uses ordinary distance in linear RGB. Chroma uses two color differences from weighted sRGB brightness, scaled as in Cb and Cr. Green excess compares green with the stronger of red and blue. The scores use different scales. Tune each separately. Mean error averages absolute alpha error over the whole picture in percentage points (pp).',
    experiment:'Pin the RGB key. Switch to chroma and examine both the crease and the circular badge. Lower tolerance to restore detail and see where screen noise returns.',
    rows:[
      ['rgb-distance','RGB distance key','Color close to the picked green drops out. A larger tolerance also removes less exact matches.',
       'Shading changes RGB distance. Rejecting a dim fold can also punch through the subject.',
       'Look for a vertical streak left of the ribbon. Increase tolerance until it vanishes.',
       'Build a soft RGB distance key from the sampled screen color. Preserve real foreground detail and provide an alpha view.',
       'Check a bright screen sample, a shaded sample and a subject patch near the key color. Recheck the composite over two backdrops.'],
      ['chroma-distance','Chroma difference key','Comparing color differences while dropping the brightness coordinate reduces sensitivity to some lighting changes.',
       'Very dark screen pixels lose chroma. A foreground detail with similar chroma can disappear with the background.',
       'Compare the left crease with the green badge. One clean patch does not guarantee a clean key.',
       'Compare a two-channel chroma key against an RGB key. Keep the same screen sample and tune each threshold to protect real subject colors.',
       'Inspect shadows, highlights and subject edges separately. Document the channel transform and tolerance used.','green screen chroma key YCbCr'],
      ['green-dominance','Green dominance key','A large surplus of green over both other channels marks the backing. Neutral highlights usually have little surplus.',
       'Green objects also pass this test. Dim parts of a green screen may have too little surplus to reject.',
       'Raise the tolerance gradually. Watch the badge, the lower corners and the thin warm veil.',
       'Derive a key from green minus the stronger of red and blue. Keep neutral highlights and soft edges in the subject.',
       'Measure the channel difference in the screen and on the subject. Check dark screen corners and genuine green details.','channel key color difference green excess']
    ],
    model(p,[m,t,s]){
      const {input,rgb,cbcr,excess}=screens(p),source=[rgb,cbcr,excess][m];
      const a=source.map(v=>smooth(t/100,(t+s)/100,v));
      return result(applyKey(input,a,p.sky),input,a,['RGB distance','Cb and Cr distance','Green excess'][m],pct(a,p.matte),'Pulled alpha','Green screen');
    }
  });
  g.study({
    group:'Using brightness',question:'How do I keep only the highlights or the shadows of an image?',
    selector:'Keep',controls:['Brightness center/8 90 2/%','Transition width/2 50 2/%'],defaults:[30,16],
    links:[luma,['W3C · Relative luminance','https://www.w3.org/TR/WCAG22/#dfn-relative-luminance']],
    heading:'Check the signal before choosing a cutoff',
    evidence:'A luminance key derives a mask from brightness. The demo uses relative luminance from linear sRGB and shows the selected portion of the picture against indigo. A narrow transition looks crisper but can reveal steps or noise. A band has two transitions, one above and one below the selected center.',
    experiment:'Pin the highlights and switch to shadows. Invert the mask mentally at the lighthouse windows. Try a midpoint between the red and cream stripes.',
    rows:[
      ['light-key','Highlight key','A threshold keeps the brightest parts. A soft ramp makes a gentler transition between selected and rejected pixels.',
       'Bright sky, paint and reflections can have similar brightness. A luminance key alone cannot tell them apart.',
       'Check whether the lighthouse wall, cream stripe and sun all survive.',
       'Extract bright detail with a luminance threshold and soft ramp. Preserve the original pixels under the mask.',
       'Inspect a grayscale ramp and the brightest unrelated object. Look for clipping or noisy edge breakup.','luma key daylight'],
      ['dark-key','Shadow key','Reversing the ramp keeps dark details. This can isolate a silhouette, lettering or a shadow.',
       'Dark painted areas can enter the mask along with actual shadows. A mask based on brightness has no depth information.',
       'Trace the retained rigging against the sky and the dark ridge in the lower left.',
       'Invert a luminance ramp to isolate low values while keeping the plate unchanged outside the operation.',
       'Check deep shadow detail and dark foreground paint separately. Confirm bright areas are rejected.'],
      ['mid-key','Midtone band','Selecting a range around a center protects both the darkest and the brightest features.',
       'A single range can select unrelated objects across the frame. Combine it with a region mask if location matters.',
       'Slide the center to move the selected band from dark water to pale cloth.',
       'Build a bounded luminance selection with soft transitions on both sides. Preserve both exposure extremes.',
       'Test a full brightness ramp. Confirm the center responds most strongly and both tails fade.']
    ],
    model(p,[m,y,f]){
      const {dark}=screens(p),l=luminance(p.scene);
      const a=l.map(v=>{
        const d=v-y/100;
        const t=smooth(-f/200,f/200,d);
        return m===0?t:m===1?1-t:1-smooth(.03,.03+f/100,abs(d));
      });
      return result(applyKey(p.scene,a,dark),p.scene,a,['Above the center','Below the center','Near the center'][m],
        'Center '+y+'%','Luminance selection','Full plate');
    }
  });
  g.study({
    group:'Clean plates',question:'Can I separate a moving object if there was no green screen?',
    selector:'Measure',controls:['Plate offset/0 12/ px','Tolerance/0 30 1/%'],defaults:[3,7],
    links:[effects,key],heading:'Choose a reference frame with nobody in it',
    evidence:'A clean plate shows the same background without the subject. The demo compares the shot and the plate at matching coordinates. A shift creates false outlines on static features. The three estimators compare peak RGB mismatch, absolute luminance mismatch or differences after a small box blur. The upper inset shows the offset reference. Reducing the error display means matching the known synthetic matte more closely on average.',
    experiment:'Start at zero offset. Pin it, introduce a four-pixel error and inspect the tower roof. Try prefiltering and check the thin lines under the balloon.',
    rows:[
      ['difference-matte','Difference matte','Pixels that differ from an empty background are likely to belong to the added subject. Matching channels disappear together.',
       'Camera movement, lighting changes and similar-colored foreground pixels all confuse the comparison.',
       'The tower and cloud edges should disappear from the lower mask when the plates align.',
       'Generate a difference matte using an aligned clean plate and a soft threshold across RGB. Preserve the original shot for the final composite.',
       'Test two empty frames first. Inspect static landmarks for false edges, then check the silhouette and low-contrast detail.','remove background clean plate subtraction'],
      ['luminance-difference','Luminance difference matte','Comparing only brightness ignores some color changes that do not alter luminance.',
       'Objects with different colors but nearly identical brightness can vanish inside the silhouette.',
       'Find the gaps where a panel is as bright as the mountain behind it.',
       'Compare background and shot luminance at the same coordinates. Preserve full color for the foreground and make the threshold adjustable.',
       'Test equal-luminance patches with different hues. Flag holes before accepting the mask.'],
      ['filtered-difference','Prefiltered difference matte','Averaging both inputs first reduces sensitivity to small noise and tiny shifts. The softened comparison drives only the mask.',
       'Blurring also weakens fine edges, and large misalignment still creates double outlines.',
       'Watch the false tower outlines weaken and the fine rigging lose strength.',
       'Apply the same light blur to the clean and occupied comparison plates. Use the resulting matte on the untouched shot.',
       'Compare edge noise and fine subject detail against the unfiltered difference under the same offset.']
    ],
    model(p,[m,x,t]){
      const ref=move(p.sky,x),b=t/100;
      for(let y=0;y<304;y++)for(let j=0;j<x;j++){
        const i=(y*w+j)*4;
        for(let l=0;l<4;l++)ref[i+l]=p.sky[(y*w)*4+l];
      }
      let a;
      if(m===1){
        const src=luminance(p.scene),bg=luminance(ref);
        a=src.map((v,i)=>smooth(b,b+.1,abs(v-bg[i])));
      }else a=m===0?deltaKey(p.scene,ref,b,.1):deltaKey(box(p.scene,3),box(ref,3),b,.1);
      return result(applyKey(p.scene,a,screens(p).dark),ref,a,[ 'Largest RGB change','Brightness change','Smoothed RGB change'][m],
        pct(a,p.matte),'Difference mask','Empty reference');
    }
  });
  g.study({
    group:'Protecting a key',question:'How do I remove studio equipment and keep a green badge in the same shot?',
    selector:'Mask operation',controls:['Correction reach/6 58 2/ px','Screen tolerance/4 36 2/%'],defaults:[32,20],
    links:[key,clipKey],heading:'Keep and remove are opposite instructions',
    evidence:'The screen test sees color. It cannot know a dark support is unwanted or the green badge is intentional. A garbage matte forces a region out. A core or hold-out matte forces a region in. Here a support lives on the far left, the badge is on the canopy, and the same reach control grows both repair regions when combined.',
    experiment:'Set reach to 32. Switch between the two single repairs and their combination. Reduce reach until one repair fails. Increase it again until a ribbon is clipped.',
    rows:[
      ['garbage-matte','Garbage matte','Discarding a known unwanted region removes the stand without changing the color key elsewhere.',
       'A tight crop cuts into any useful detail crossing its boundary. Animate the matte if the camera or subject moves.',
       'Inspect the dark stand and horizontal crossbar on the left. Watch the ribbon near the same edge.',
       'Place a garbage matte around the unwanted rig. Preserve the primary key and give moving foreground detail room.',
       'Check the first, last and widest poses for cropped edges. Verify the rig is gone on a contrasting plate.','remove boom mic masking garbage'],
      ['core-matte','Core matte','Restoring an opaque interior patch fills holes in the keyed subject without widening the outer edge.',
       'A core that extends into a transparent region invents coverage. Restoring solid color cannot recreate a translucent surface.',
       'Watch the green compass badge refill while the support remains at the left.',
       'Protect a known opaque interior with a core matte. Keep the fine outer matte unchanged.',
       'View the mask and final composite. Check that the hole closes with no visible seam or newly opaque edge.','hold-out holdback matte green clothing'],
      ['layered-key','Key with local overrides','A remove region and a keep region resolve two opposing errors independently. Color separation still handles the remaining area.',
       'Overlapping repairs need an explicit priority. A poor outside edge remains a keying problem.',
       'At moderate reach the stand leaves, the badge stays and the left end of the veil remains visible.',
       'Build separate remove and protect masks around the key. Preserve the initial key elsewhere and document which mask wins inside overlaps.',
       'Toggle each override independently. Check the surviving fine detail and the edges of both repair regions.']
    ],
    model(p,[m,r,t]){
      const {rig,excess}=screens(p),patch=circle(251,100,r,4);
      const a=field((x,y,j)=>{
        const i=j*4;
        const score=x<65?.41-rig[i+1]+max(rig[i],rig[i+2]):excess[j];
        const k=smooth(t/100,t/100+.08,score),base=m===0?k:max(k,patch[j]);
        return m===1?base:base*smooth(30+r-2,30+r+2,x);
      });
      return result(applyKey(rig,a,p.sky),rig,a,['Discard the rig','Protect the badge','Protect, then discard'][m],
        pct(a,p.matte),'After overrides','Screen with stand');
    }
  });
  g.study({
    group:'Removing green fringes',question:'Why do green edges remain after the alpha looks right?',
    selector:'Suppression',controls:['Strength/0 100 5/%','Contamination/10 100 5/%'],defaults:[85,80],
    links:[spill,effects,smith],heading:'Spill changes color even on an opaque subject',
    evidence:'A key adjusts coverage. Despill adjusts the light contaminating the surviving color. The demo holds the true synthetic alpha fixed, then adds a green cast. It limits excess green against either the stronger neighbor or the average of red and blue. The edge-only treatment uses a narrow inside band to protect the painted badge. The lower field shows where green was removed.',
    experiment:'Pin a full-strength global correction and inspect the badge. Switch to the edge band, then compare the remaining green on the inside of the canopy.',
    rows:[
      ['max-despill','Green limit by maximum','Limiting green to the stronger of red and blue removes a channel surplus while sparing many warm colors.',
       'A genuine green object has the same surplus. Treating the whole image can turn it gray.',
       'Check the green halo on the outside and the compass on the inside.',
       'Cap excess green against the stronger of red and blue with an adjustable strength. Keep the matte and edge coverage intact.',
       'Inspect a neutral edge, a warm fold and a real green detail. Verify alpha is unchanged.'],
      ['average-despill','Green limit by average','Averaging red and blue sets a lower ceiling when they differ. More green can be removed from a warm highlight.',
       'The lower ceiling can make yellows orange or create a magenta fringe.',
       'Compare the yellow band and cream cloth with the maximum limiter at identical strength.',
       'Test a red-blue average as the spill limit. Preserve opacity and keep an adjustable mix with the original colors.',
       'Compare a yellow sample and a neutral sample with the maximum limiter. Check for overcorrection in warm areas.'],
      ['edge-despill','Edge-restricted despill','An inner boundary band limits the correction to the outline. Genuine green details further inside remain intact.',
       'Broad reflected green reaches beyond a narrow boundary. A wider band can include real foreground colors.',
       'Watch the badge stay green while the perimeter changes. Check whether interior spill remains.',
       'Drive despill with an inner edge mask. Keep subject alpha and intended interior colors unchanged.',
       'Compare the corrected outline and a protected interior swatch. Check both bright and shadowed edges against the replacement background.','green outline spill suppression']
    ],
    model(p,[m,s,t]){
      const {border,spillInput}=screens(p),input=blend(p.ship,scale(spillInput,p.matte),t/100),output=input.slice();
      const a=field((x,y,j)=>{
        const i=j*4,lim=m===1?(input[i]+input[i+2])/2:max(input[i],input[i+2]);
        const d=max(0,input[i+1]-lim)*s/100*(m===2?border[j]:1);
        output[i+1]-=d;return d;
      });
      return result(over(output,p.sky),over(input,p.sky),a,['Limit to the higher channel','Limit to the mean','Correct the inner edge'][m],
        'Strength '+s+'%','Green removed','With spill');
    }
  });
  function dual(F,a,b,jitter,level){
    const image=rgba(),second=rgba(),m=field((x,y,k)=>{
      const i=k*4,A=F[i+3];
      let f=0,h=0;
      for(let c=0;c<3;c++){
        const N=(noise(x,y,15+c)-.5)*jitter,T=(noise(x,y,42+c)-.5)*jitter;
        image[i+c]=clip(F[i+c]+(1-A)*a[c]+N);
        second[i+c]=clip(F[i+c]+(1-A)*b[c]+T);
        f+=(image[i+c]-second[i+c])*(a[c]-b[c]);
        h+=(a[c]-b[c])**2;
      }
      image[i+3]=second[i+3]=1;
      return level===0?clip(1-(image[i+1]-max(image[i],image[i+2]))/(a[1]-a[0])):clip(1-f/h);
    });
    const out=rgba();
    for(let k=0;k<n;k++){
      const i=4*k;
      out[i+3]=m[k];
      for(let c=0;c<3;c++)out[i+c]=clip(image[i+c]-a[c]*(1-m[k]),0,m[k]);
    }
    return {image,second,m,out};
  }
  g.dual=dual;
  g.study({
    group:'Two backing colors',question:'Can two background colors recover a partly transparent subject without guessing its color?',
    selector:'Capture',controls:['Subject coverage/20 100 5/%','Sensor variation/0 10 1/%/Add independent noise to the two recordings.'],
    defaults:[80,1],links:[smith,pair],
    heading:'Subtract two matched exposures to cancel the foreground',
    evidence:'Smith and Blinn show why a single backing leaves unknowns. With the same foreground and two known backgrounds, subtracting the composites cancels the foreground. This implementation projects the linear RGB difference onto the known backing difference to estimate transmission. One minus transmission gives alpha. Mean error compares this estimate to the true matte. The exercise varies noise, with no change of lighting or pose.',
    experiment:'Reduce Sensor variation to zero. Inspect the green badge under both methods. Then add noise and measure how far the two-backing estimate strays from the known matte.',
    rows:[
      ['single-backing','Single-backing assumption','One known backing leaves both the foreground paint and its coverage unknown. An assumption about green can supply an estimate.',
       'Foreground green breaks that assumption. Inverting the remaining signal can distort both the recovered color and its alpha.',
       'The genuine green badge becomes a hole even with sensor variation at zero.',
       'Estimate transparency from a known green background using a documented dominance assumption. Preserve the raw input and report ambiguous pixels.',
       'Check an opaque green patch and a neutral translucent patch against a known matte. Report the bias separately.'],
      ['triangulation-matting','Triangulation matting','Two different known backgrounds give a second observation of the same subject. Their difference reveals how much background is transmitted.',
       'The subject must match across captures and stay lit the same way. Similar backing colors and noise make the estimate unstable.',
       'Compare the restored badge and nearly opaque cloth. At zero noise the error should be essentially zero.',
       'Recover foreground and alpha from registered captures on two known backgrounds. Keep illumination and pose fixed and guard against near-identical backings.',
       'Recompose onto both original backgrounds and measure residuals. Test a new backdrop, a noisy capture and a mismatched pose.','two screens recover transparency blue green screens']
    ],
    model(p,[m,o,j]){
      const f=scale(p.ship,o/100);
      const {image,second,m:a,out}=dual(f,[.015,.82,.015],[.015,.015,.82],j/100,m);
      return result(over(out,p.sky),m?second:image,a,m?'Matched green and blue plates':'One green plate',pct(a,alpha(f)),
        'Estimated alpha',m?'Second backing':'Single backing');
    }
  });
})();
