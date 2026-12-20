// Edge repair, plate integration and optical finishing. These bounded,
// synthetic tests expose intermediate signals at each stage.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,h,n,rgba,clip,field,alpha,over,solid,smooth,luminance,scale,box,gaussian,blend,warp,mix,noise}=window.comp;
  const {floor,round,max,min,abs,sqrt,sin,cos,PI}=Math;
  const alphaDoc=['Blender · Alpha Convert','https://docs.blender.org/manual/en/latest/compositing/types/color/alpha_convert.html'];
  const paint=['Adobe · Clone source and offset','https://helpx.adobe.com/after-effects/desktop/drawing-painting-and-paths/paint-tools-and-paint-strokes/paint-tools-brush-clone-stamp.html'];
  const inpaint=['Blender · Filling masked regions','https://docs.blender.org/manual/en/4.2/compositing/types/filter/inpaint.html'];
  const blur=['OpenCV · Smoothing images','https://docs.opencv.org/4.x/d4/d13/tutorial_py_filtering.html'];
  const sharp=['Scikit-image · Unsharp masking','https://scikit-image.org/docs/stable/auto_examples/filters/plot_unsharp_mask.html'];
  const noiseDoc=['Adobe · Noise and grain matching','https://helpx.adobe.com/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/noise-grain-effects.html'];
  const wrap=['Boris FX · How a light wrap integrates edges','https://borisfx.com/documentation/silhouette-2026.0/Silhouette-2026/Nodes-Light%20Wrap.html'];
  const outline=['Boris FX · Background filtering and the wrap mask','https://borisfx.com/documentation/continuum/bcc-light-wrap-1/'];
  const glow=['Blender · Glare and streaks','https://docs.blender.org/manual/en/5.0/compositing/types/filter/glare.html'];
  const shift=['MDN · Displacement map channel equations','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap'];
  const distort=['Adobe · Distort effects','https://helpx.adobe.com/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/distort-effects.html'];
  const direction=['Blender · Directional blur','https://docs.blender.org/manual/en/3.5/compositing/types/filter/directional_blur.html'];
  // Grow straight color by four-connected rings. This never changes input alpha.
  function extend(src,padding){
    const out=rgba(),seen=new Uint8Array(n),q=new Int32Array(n);
    let at=0,end=0;
    for(let i=0;i<n;i++){
      const a=src[4*i+3];
      out[4*i+3]=1;
      if(a>0){
        for(let l=0;l<3;l++)out[i*4+l]=src[i*4+l]/a;
        q[end++]=i;seen[i]=1;
      }else out[4*i+1]=.9;
    }
    function add(k,j){
      if(seen[j])return;
      seen[j]=1;q[end++]=j;
      for(let l=0;l<3;l++)out[4*j+l]=out[4*k+l];
    }
    for(let r=0;r<padding;r++){
      const stop=end;
      while(at<stop){
        const i=q[at++],x=i%w;
        if(x>0)add(i,i-1);if(x+1<w)add(i,i+1);
        if(i>=w)add(i,i-w);if(i<n-w)add(i,i+w);
      }
    }
    return out;
  }
  g.extendPaint=extend;
  let padded,straight;
  g.study({
    group:'Filtering a cutout',question:'Why does a clean transparent cutout get a colored fringe only when I blur it?',
    selector:'Filtering route',controls:['Kernel radius/1 18/ px','Background level/0 100 5/%'],defaults:[9,10],
    links:[alphaDoc,inpaint,['W3C · Interpolation with alpha','https://www.w3.org/TR/css-color-4/#interpolation-alpha']],
    heading:'A filter can reach paint hidden behind zero alpha',
    evidence:'The hidden color here is bright green by design. One route blurs straight RGB and alpha separately before weighting. Another extends nearby paint twelve pixel steps into transparent areas first. The last filters premultiplied RGB and alpha together. The small raw-color view ignores alpha. The primary view combines the filtered layer with a neutral background in linear light.',
    experiment:'Pin the first route and inspect the lower cords. Switch to padded color. Increase radius beyond twelve and check the outline again, then switch to associated filtering.',
    rows:[
      ['straight-filter-fringe','Hidden-color fringe','Averaging straight RGB can mix hidden paint from a transparent neighbor into a visible boundary. Applying alpha afterward leaves a colored seam.',
       'Changing the final background only hides the defect in favorable cases. The contamination has already happened.',
       'Look for green along the balloon perimeter and the thin cords against a dark background.',
       'Reveal hidden RGB under transparent pixels and compare unassociated filtering with an alpha-aware reference. Keep alpha and kernel size identical.',
       'Test a bright hidden color against both black and white backgrounds. Inspect fractional coverage near thin geometry.'],
      ['edge-padding','Color edge extension','Copying valid colors outward gives a filter plausible paint beyond the silhouette while preserving the original alpha.',
       'A wide filter can reach beyond the padding. Neighboring colors can also collide inside a narrow transparent gap.',
       'The raw view shows a colored band around the shape. Check whether a large kernel reaches the green beyond it.',
       'Extend valid edge paint under transparency before downstream straight-color resampling. Leave alpha unchanged and size the padding for the sampling footprint.',
       'Compare the alpha before and after extension. Inspect color at the widest intended filter and at close opposing edges.','edge bleed padding dilate RGB'],
      ['associated-filter','Alpha-aware filtering','Averaging premultiplied color and alpha with the same weights prevents fully transparent neighbors from contributing hidden paint.',
       'An incorrect source convention or a contaminated color at nonzero coverage can still produce a fringe.',
       'The raw input is dark outside the subject and the filtered outline is free of the hidden green.',
       'Filter associated RGB and alpha together in linear light. Convert to straight output only when required and handle zero alpha explicitly.',
       'Change RGB at zero alpha and repeat the filter. The visible result should stay fixed over black, gray and white.','premultiply before blur']
    ],
    model(p,[m,r,b]){
      const raw=m===0?(straight??=extend(p.ship,0)):m===1?(padded??=extend(p.ship,12)):p.ship;
      const filtered=box(raw,r),mask=box(p.matte,r),bg=b/100;
      const show=raw.slice();
      for(let i=3;i<show.length;i+=4)show[i]=1;
      return result(over(m===2?filtered:scale(filtered,mask),solid(bg,bg,bg)),show,mask,
        ['Straight RGB','Twelve steps of padding','Associated RGBA'][m],'Window '+(2*r+1)+' × '+(2*r+1),'Filtered alpha','Raw color');
    }
  });
  // Missing stripe on a shot. Only the two edges or donor pixels survive.
  function repair(src,m,x,r){
    const image=src.slice(),raw=src.slice(),mask=field(()=>0),left=x-r-1,right=x+r+1;
    let err=0;
    for(let y=0;y<h;y++)for(let u=left+1;u<right;u++){
      const i=(u+y*w)*4,t=(u-left)/(right-left);
      for(let j=0;j<3;j++){
        raw[i+j]=.005;
        const l=src[(left+y*w)*4+j],b=src[(right+y*w)*4+j];
        const v=m===0?src[i+j-4*(2*r+3)]:m===1?(t<.5?l:b):mix(l,b,t);
        err+=abs(v-src[i+j]);image[i+j]=v;
      }
      mask[i>>2]=1;
    }
    return {image,raw,mask,err:err/(h*(2*r+1)*3)};
  }
  g.repair=repair;
  g.study({
    group:'Wire removal',question:'Can I paint out a thin obstruction without repeating a nearby feature?',
    selector:'Fill from',controls:['Wire center/76 390 2/ px','Half width/1 18/ px'],defaults:[252,9],
    links:[paint,inpaint],heading:'Choose the source of the replacement pixels',
    evidence:'A dark synthetic wire hides a vertical strip. The three fills copy an adjacent strip, extend the closest edge, or interpolate between the two edge pixels on each row. These simple directional fills are suited to narrow defects. The original clean image is withheld during repair and used afterward to measure the mean absolute linear RGB error inside the cut.',
    experiment:'Move the wire from plain sky across the badge and then the lighthouse. Increase its width. Check whether the visually strongest seam coincides with the largest mean error.',
    rows:[
      ['clone-patch','Clone patch','An intact neighboring region supplies real texture. Copying a strip can make a small interruption disappear quickly.',
       'Repeated details reveal the patch. A moving source also needs a track and sometimes a different donor frame.',
       'Move the wire over the compass. Watch for a second piece of its outline.',
       'Clone a clean donor region into the masked defect. Keep surrounding pixels untouched and preserve the original source for comparison.',
       'Inspect both patch seams and repeated texture at native scale. For a sequence, check that the patch follows the surface.','clone stamp rig paintout'],
      ['nearest-edge-fill','Nearest-edge fill','Extending each edge into the gap preserves the color and texture running along that side.',
       'The two sides can meet in a conspicuous seam. Colors alone cannot reconstruct a lost shape.',
       'Look at the vertical join in the middle of the repaired strip and the continuity of the gold belt.',
       'Extend nearby edge colors only inside the removal mask. Preserve the unmasked plate and expose a fallback for wide gaps.',
       'Check where opposing fills meet. Compare a narrow gap in flat material with one crossing a strong line.'],
      ['directional-inpaint','Directional inpainting','Interpolating across the gap gives each side a smooth contribution. This repairs a narrow wire over a gentle gradient.',
       'Averaging across an interrupted line smears it. A complex patch can need real plate data or manual reconstruction.',
       'Compare the sky gradient and the hidden compass edges after filling the same width.',
       'Interpolate across the masked stripe perpendicular to the wire. Retain the image outside the mask and preserve useful detail with a separate repair where needed.',
       'Test a known linear gradient for continuity. Inspect the widest gap for smeared corners and missing structure.']
    ],
    model(p,[m,x,r]){
      const {image,raw,mask,err}=repair(p.scene,m,x,r);
      return result(image,raw,mask,'Missing strip · '+(2*r+1)+' px','Mean RGB error '+err.toFixed(3),'Repair region','Obstructed plate');
    }
  });
  g.study({
    group:'Light at the join',question:'How do I make a cutout pick up the light behind it without softening its silhouette?',
    selector:'Wrap',controls:['Inward reach/2 28 2/ px','Strength/10 100 5/%'],defaults:[14,75],
    links:[wrap,outline],heading:'Borrow nearby light only where the images meet',
    evidence:'A blurred coverage mask and the original alpha define a narrow interior influence. The background supplies nearby light. The examples add the color directly, favor bright regions, or blend toward the local background. These are illustrative treatments. None changes the shape of the foreground alpha. The lower view shows the chosen influence.',
    experiment:'Compare the sunward edge of the canopy with the side over the dark ridge. Set strength to 100%, then back off until the rim stops drawing attention.',
    rows:[
      ['additive-wrap','Additive light wrap','Adding some blurred background light inside an edge makes the subject share the local illumination.',
       'Overdoing it produces a cutout with a luminous outline. A dark physical barrier should not leak light.',
       'Check the right side near the sun and the narrow ropes where the band can cover the whole object.',
       'Add restrained local background light within an inner edge mask. Keep the original alpha and protect the central material.',
       'Compare the edge over a bright sky and a dark object. Verify the matte stays identical and inspect highlight clipping.'],
      ['luma-wrap','Brightness-gated wrap','Limiting the wrap to bright background areas keeps dark regions from generating an implausible rim.',
       'A strict brightness gate can switch abruptly as an object crosses the frame. Use a smooth transition and inspect motion.',
       'Compare the dim lower left edge with the edge near the warm sky. Check the influence mask for gaps.',
       'Weight a local light wrap by a soft background luminance gate. Keep the silhouette and low-light edge colors intact.',
       'Inspect both sides of the brightness threshold. Check for sudden changes and compare the matte with the original.'],
      ['color-wrap','Edge color blending','Blending edge paint toward nearby background color reduces local contrast without changing coverage.',
       'Unlike added light, a color blend can darken an edge and obscure fine surface detail.',
       'Check the warm stripe where it meets the blue mountain. Look for loss of contrast on the cords.',
       'Use a narrow inner band to mix foreground color toward the nearby background. Preserve alpha and limit strength at delicate edges.',
       'Inspect edges over both lighter and darker plates. Confirm the center color and all coverage values remain unchanged.']
    ],
    model(p,[m,r,s]){
      const bg=box(p.sky,r),edge=box(p.matte,r),out=p.ship.slice(),bright=luminance(bg);
      const a=field((u,v,k)=>{
        const w=clip((1-edge[k])*1.9)*s/100*p.matte[k]*(m===1?smooth(.09,.5,bright[k]):1),i=4*k;
        for(let j=i;j<i+3;j++){
          out[j]+=w*(m===2?bg[j]-out[j]/max(.000001,p.matte[k]):bg[j]);
        }
        return w;
      });
      return result(over(out,p.sky),p.scene,a,['Add local light','Gate by brightness','Mix toward local color'][m],
        'Reach '+r+' px','Wrap influence','Original join');
    }
  });
  g.study({
    group:'Fine detail and sharpness',question:'How do I match the sharpness of an insert to the surrounding picture?',
    selector:'Detail treatment',controls:['Radius/1 8 1/ px','Amount/10 100 10/%'],defaults:[3,80],
    links:[sharp,blur],heading:'Subtract a soft copy to isolate detail',
    evidence:'Subtracting a Gaussian blur produces a signed residual. Mid-gray in the diagnostic denotes zero change. Unsharp masking adds a multiple of this residual to the original. Softening removes a portion of it, capped at the blurred image in this exercise. None can recover values never captured.',
    experiment:'Compare the lighthouse and the seams of the canopy. Increase radius, then reduce amount. Inspect where sharpness turns into a bright outline.',
    rows:[
      ['high-pass-detail','High-pass detail','Removing a soft base leaves positive and negative changes around texture and boundaries. A gray offset makes both signs visible.',
       'Edges, sensor noise and fine texture are all high-frequency content. This residual cannot tell them apart.',
       'Find the neutral flat sky and paired light and dark lines at the horizon.',
       'Separate a soft base from a signed high-pass residual and provide a centered diagnostic. Keep unclipped values until reconstruction.',
       'Add the full unscaled residual back to the base and verify a near-zero difference from the original in linear light.'],
      ['unsharp-mask','Unsharp masking','Adding local detail back to the original increases edge contrast. It can help a soft insert sit with a sharper plate.',
       'A large radius or amount can cause halos, amplify noise or clip the dark side of an edge.',
       'Look for a pale border against the mountains and a dark line on the other side of a stripe.',
       'Apply a controlled multiple of the signed high-frequency residual to the insert. Preserve flat regions and document the kernel radius.',
       'Compare edge profiles with the target plate. Check bright and dark overshoot and inspect noise at the final size.'],
      ['detail-attenuation','Detail attenuation','Removing part of the high-frequency residual moves the insert toward the local blur. This helps an overly crisp element match softer footage.',
       'Strong smoothing can make a surface look waxy. A depth mismatch needs a separate focus treatment.',
       'Compare the slender cords and small lettering-like shapes on the belt against the soft base.',
       'Attenuate excess fine detail using a mixture with a softened copy. Preserve the broad tonal structure and work at delivery scale.',
       'Check flat areas for color shift and a representative thin line for excessive loss. Compare with the surrounding plate.']
    ],
    model(p,[m,r,t]){
      const base=gaussian(p.scene,r),out=p.scene.slice(),d=field(()=>0);
      for(let i=0;i<n;i++){
        let e=0;
        for(let j=i*4;j<i*4+3;j++){
          const diff=p.scene[j]-base[j];
          out[j]=m===0?.18+diff*t/100:m===1?p.scene[j]+diff*t/100:p.scene[j]-diff*t/100;
          e+=diff;
        }
        d[i]=clip(.5+e*1.5);
      }
      return result(out,p.scene,d,['Detail around gray','Add detail','Reduce detail'][m],
        'Effective '+t+'%','Signed change','Original plate');
    }
  });
  g.study({
    group:'Matching image texture',question:'Why does my synthetic insert look too smooth inside a noisy plate?',
    selector:'Texture',controls:['Grain amount/1 14 1/%','Grain size/1 5 1/ px'],defaults:[7,2],
    links:[noiseDoc,sharp],heading:'Match the texture independently of the shape',
    evidence:'The demonstration adds a known monochrome noise pattern to the background. The original join leaves the foreground perfectly clean. The alternatives add independent monochrome grain to the insert, add independent color grain, or recover the exact background residual from the known clean plate and put it back over the final result. This last route avoids a noise dip across soft coverage. Real plates rarely provide an exact clean copy.',
    experiment:'Increase grain size until individual blocks are clear. Inspect a red stripe, a neutral stripe and the edge. Compare synchronized grain with an independently textured foreground.',
    rows:[
      ['luma-grain','Monochrome grain matching','Adding the same random change to all three channels gives the insert a brightness texture similar to the surrounding image.',
       'Two independently noisy layers can average to a smoother join at fractional coverage. Flat synthetic noise misses real exposure dependencies.',
       'Compare the cream stripe and sky. Reduce grain size and inspect the fine cords.',
       'Estimate grain scale and strength in a flat background patch. Apply matched monochrome grain to the clean insert and preserve existing background texture.',
       'Compare neighboring flat regions for texture size and amplitude. Inspect the boundary for a low-noise seam.'],
      ['color-grain','Independent color grain','Separate fluctuations in the three channels create colored texture. A neutral object is a good test of whether that texture belongs.',
       'A monochrome plate can make even subtle color speckling obvious. Real channels may also be correlated.',
       'Inspect a pale panel for small colored blocks that do not occur in the sky.',
       'Match the noise correlation of the color channels on the foreground. Preserve the existing signal and make channel independence adjustable.',
       'Compare color variation in two neutral patches. Check that the added texture does not introduce a persistent color cast.'],
      ['regrain','Residual regrain','Separating plate texture from clean content and restoring it after the composite applies one coherent pattern across the join.',
       'A residual can contain texture, edges and compression artifacts. Reapplying that signal may imprint the old image on the new subject.',
       'Compare the texture in the canopy and sky. The small gray image shows the original background residual.',
       'Separate a clean working image and a texture residual. Composite on the clean base and reapply only verified residual detail once.',
       'Reconstruct the untouched plate first. Inspect the residual for recognizable objects and compare texture continuity through transparent edges.']
    ],
    model(p,[m,t,r]){
      const background=p.sky.slice(),img=p.scene.slice();
      const d=field((x,y,i)=>{
        const u=floor(x/r),v=floor(y/r),grain=(noise(u,v,4)-.5)*t/50;
        for(let c=0;c<3;c++){
          const j=i*4+c;
          background[j]+=grain;
          const added=m===2?grain:(noise(u,v,m===1?10+c:10)-.5)*t/50;
          img[j]+=mix(grain,added,p.matte[i]);
        }
        return .5+grain*3;
      });
      return result(img,over(p.ship,background),d,['Shared RGB noise','Separate RGB noise','Restore original residual'][m],
        'Grain '+r+' px','Plate grain ×3','Clean insert');
    }
  });
  // A directed average in local source coordinates. Keep alpha associated as
  // color is integrated so trail endpoints still composite over the landscape.
  function pathBlur(src,m,travel,samples){
    const out=rgba();
    for(let j=0;j<samples;j++){
      const t=((j+.5)/samples-.5)*travel;
      const angle=t/150,c=cos(angle),s=sin(angle),z=1+t/152;
      const copy=warp(src,(x,y,p)=>{
        const u=x-226,v=y-137;
        if(m===0){p[0]=x+t;p[1]=y}
        if(m===1){p[0]=226+u*c-v*s;p[1]=137+u*s+v*c}
        if(m===2){p[0]=226+u*z;p[1]=137+v*z}
      });
      for(let i=0;i<out.length;i++)out[i]+=copy[i]/samples;
    }
    return out;
  }
  g.study({
    group:'Directional blur',question:'How can I suggest a fast push-in without blurring the center as much as the edges?',
    selector:'Path',controls:['Travel/4 48 2/ px/Controls travel at the reference radius of about 150 pixels.','Samples/2 14 2'],defaults:[34,8],
    links:[direction,blur],heading:'Match the sample path to the suggested motion',
    evidence:'A spatial blur can average translated, rotated or scaled copies around a center. The sample count controls how finely the path is covered. This exercise averages a single instant of the foreground. It cannot reveal hidden parts or reproduce a changing pose. The background remains sharp.',
    experiment:'Reduce the samples to two and compare the displacement near the center with the displacement at the rim. Increase samples to smooth the separate copies.',
    rows:[
      ['line-blur','Line blur','A constant offset direction gives every point an equal horizontal trail. It suggests sideways travel at a common speed.',
       'Rotation and perspective make different parts move in different directions. A single line kernel misses that variation.',
       'Compare the horizontal spread of the central belt and an outer rope.',
       'Average the moving layer along a line matching its measured travel. Keep the plate and associated alpha intact.',
       'Check that two equally sharp features at different radii receive comparable trail lengths. Inspect the ends for stepping.'],
      ['spin-blur','Spin blur','Averaging rotated copies spreads detail along arcs. Points near the pivot move less than points far away.',
       'A misplaced pivot causes an unwanted drift. Very few samples create multiple distinct copies.',
       'Watch the center of the belt and compare it with the path of the hanging basket.',
       'Center a rotational blur on the intended pivot. Preserve the background and make the angular extent explicit.',
       'Check near-zero motion at the pivot, increasing arc length with radius and clean coverage at the outer edge.'],
      ['zoom-blur','Zoom blur','Averaging scaled copies creates outward streaks. The center stays relatively legible while the edges spread.',
       'A real camera move reveals different depths. Uniform scaling cannot recreate parallax or occlusion changes.',
       'Find where the streaks converge. Compare the badge with the basket.',
       'Create a radial zoom blur from a defined center. Preserve the focal subject and restrict the effect to the intended layer.',
       'Check the convergence point and the ratio of trail lengths at two radii. Inspect the boundary for missing samples.']
    ],
    model(p,[m,d,c]){
      const out=pathBlur(p.ship,m,d,c);
      return result(over(out,p.sky),p.ship,alpha(out),['Equal translation','Arcs about a pivot','Scale about a pivot'][m],c+' samples','Blurred coverage','Still foreground');
    }
  });
  g.study({
    group:'Displacement maps',question:'How do I make a ripple bend the picture instead of painting a wave on it?',
    selector:'Field',controls:['Offset/2 32 2/ px','Wavelength/30 150 5/ px'],defaults:[16,75],links:[shift,distort],
    heading:'Use an image as a map of where to read',
    evidence:'A displacement map supplies a lookup offset for each output position. These controls use sine fields with zero at the neutral value. Red encodes the horizontal offset and green the vertical offset in the small map. A midpoint in the map data means no movement. Brighter parts of the lower view indicate larger offsets. Edges clamp to the original plate.',
    experiment:'Keep Offset fixed. Identify one straight edge at the lighthouse and alternate horizontal and two-axis displacement. Change wavelength to fit more ripples into the same area.',
    rows:[
      ['horizontal-displace','Horizontal displacement','A map can move a lookup left or right by a different amount on each row. Vertical features bend while horizontal lines stay level.',
       'It cannot move a feature up or down. Large displacements can stretch the image boundary.',
       'Follow the side of the tower and check that the waterline stays horizontal.',
       'Use one control channel as a signed horizontal displacement. Keep the vertical coordinate and neutral midpoint unchanged.',
       'Verify a neutral map reproduces the plate. Compare both offset extremes and inspect the border policy.'],
      ['vector-displace','Two-channel displacement','Independent horizontal and vertical signals describe a two-dimensional warp. One direction can vary without changing the other.',
       'A mismatched channel convention can reverse the warp. Strong opposing offsets can fold the apparent surface.',
       'Compare the red and green variations in the control map. Watch the tower and waterline move in different directions.',
       'Use separate signed channels for the source lookup in each axis. Preserve the neutral map and document orientation and pixel units.',
       'Run a red-only and green-only offset check. Inspect straight grid lines for folds and edge smearing.','XY displacement RG map'],
      ['ripple-displace','Radial displacement','A repeating shift along each ray from a center bends the picture into expanding rings. Equal-radius features move together.',
       'This geometric warp does not compute refraction, occlusion or changing illumination.',
       'Look for the rings in the movement inset. Trace the center near the gold belt.',
       'Drive a radial displacement by distance from a defined center. Preserve the central sample and taper the effect before clipping becomes visible.',
       'Check corresponding radii in several directions, the center singularity and the outer boundary.']
    ],
    model(p,[m,t,f]){
      const control=rgba(),offset=field(()=>0);
      const out=warp(p.scene,(x,y,q)=>{
        const k=x+w*y,i=k*4,a=x-226,b=y-137,d=sqrt(a*a+b*b),v=2*PI/f;
        let u=sin(b*v),r=m===0?0:cos(a*v);
        if(m===2){
          const k=sin(d*v)/max(1,d);
          u=k*a;r=k*b;
        }
        control[i]=.5+.5*u;control[i+1]=.5+.5*r;control[i+2]=.04;control[i+3]=1;
        offset[k]=sqrt(u*u+r*r)*t/46;
        q[0]=clip(x+t*u,0,w-1);q[1]=clip(y+t*r,0,h-1);
      });
      return result(out,control,offset,'Red · X    /    Green · Y','Amplitude '+t+' px','Offset length','Lookup field');
    }
  });
  function streak(src,r,dx){
    // Sliding sum along a horizontal or vertical axis. The result is a
    // normalized line average, so a uniform emitter keeps its brightness.
    const out=rgba(),rows=dx?h:w,cols=dx?w:h,jump=dx?4:w*4,stride=dx?w*4:4;
    for(let j=0;j<rows;j++)for(let c=0;c<3;c++){
      const b=j*stride+c;
      let v=src[b]*(r+1);
      for(let i=1;i<=r;i++)v+=src[b+i*jump];
      for(let x=0;x<cols;x++){
        out[b+x*jump]=v/(2*r+1);
        v+=src[b+min(cols-1,x+r+1)*jump]-src[b+max(0,x-r)*jump];
      }
    }
    return out;
  }
  g.study({
    group:'Bright-area effects',question:'How can I make only the hottest highlights glow across a composite?',
    selector:'Spread',controls:['Threshold/35 90 5/%','Radius/6 44 2/ px'],defaults:[70,28],links:[glow,blur],
    heading:'Extract bright values before spreading light',
    evidence:'The demonstration isolates bright pixels with a narrow soft gate on relative luminance. It then spreads the selected RGB with repeated box filters or one-dimensional line averages and adds it to the full composite. This is a stylized approximation on a bounded image. Working with unclipped scene-referred values gives more control over individual light sources.',
    experiment:'Set a high threshold to isolate the sun. Lower it until pale cloth starts contributing. Compare the spread without moving the threshold again.',
    rows:[
      ['soft-glow','Soft highlight glow','Filtering only bright selected pixels spreads a local halo onto darker neighbors without blurring the underlying scene.',
       'A low threshold lifts broad areas and erases contrast. Already clipped highlights cannot be separated by their original energy.',
       'Inspect the outer edge of the sun and the pale stripe. Check what the white threshold mask includes.',
       'Extract highlights in linear light with a soft gate and add a broad filtered copy. Preserve the source plate and shadow contrast.',
       'Compare a bright point and a dark edge. Confirm the unselected base stays sharp and monitor clipping before output.'],
      ['horizontal-streak','Horizontal highlight streak','Spreading bright energy mostly along one axis creates directional lines while retaining vertical detail.',
       'Broad white objects produce long bands too. A line filter cannot simulate the optics of a particular lens.',
       'Look left and right of the sun. Compare the vertical width with the soft glow.',
       'Build a directional streak pass from selected highlights. Keep the base picture sharp and preserve the gate for tuning.',
       'Check a small emitter for the intended orientation and inspect unrelated bright panels for distracting bands.'],
      ['cross-star','Cross-shaped glare','Two crossing directional spreads create rays along two axes. The base image remains in focus underneath.',
       'The simplified cross is fixed in orientation and omits spectral diffraction. Overlapping stars can obscure the subject.',
       'Look for the second pair of rays above and below small bright features.',
       'Combine two perpendicular highlight streaks in a separate glare pass. Keep the source gate and overall contribution controlled.',
       'Test an isolated point and a cluster of bright objects. Check ray directions and the readability of nearby silhouettes.']
    ],
    model(p,[m,t,r]){
      const a=luminance(p.scene).map(v=>smooth(t/100-.07,t/100+.025,v));
      const lit=scale(p.scene,a);
      const spread=m===0?box(box(lit,r),max(1,round(r*.73))):m===1?streak(lit,r*2,1):blend(streak(lit,r*2,1),streak(lit,r*2,0),.5);
      const img=p.scene.slice();
      for(let i=0;i<n;i++){
        for(let j=4*i;j<4*i+3;j++)img[j]+=spread[j]*1.3;
        spread[i*4+3]=1;
      }
      return result(img,spread,a,['Soft spread','Horizontal spread','Crossed spread'][m],'Gate '+t+'%','Highlight mask','Light contribution');
    }
  });
})();
