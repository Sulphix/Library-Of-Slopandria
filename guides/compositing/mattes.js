// Combining masks, changing outlines and separating defects by connectivity.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,h,n,clip,field,scale,alpha,over,solid,smooth,noise,circle,rank,box,gaussian,median,blend}=window.comp;
  const {round,max,min,abs,sqrt}=Math;
  const key=['Blender · Clip black and clip white','https://docs.blender.org/manual/en/5.4/compositing/types/keying/keying.html'];
  const effects=['Adobe · Matte effects','https://helpx.adobe.com/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/matte-effects.html'];
  const masks=['Adobe · Mask interaction and feathering','https://helpx.adobe.com/after-effects/desktop/work-with-transparency-and-compositing/work-with-alpha-channels-and-masks/alpha-channels-masks-mattes.html'];
  const mask=['W3C · Combining masks','https://www.w3.org/TR/css-masking-1/#the-mask-composite'];
  const dilate=['Blender · Dilate and erode','https://docs.blender.org/manual/en/latest/compositing/types/filter/dilate_erode.html'];
  const morphology=['OpenCV · Morphological operations','https://docs.opencv.org/4.x/d9/d61/tutorial_py_morphological_ops.html'];
  const double=['Blender · Double Edge Mask','https://docs.blender.org/manual/en/latest/compositing/types/mask/double_edge_mask.html'];
  const smoothFilters=['OpenCV · Smoothing images','https://docs.opencv.org/4.x/d4/d13/tutorial_py_filtering.html'];
  const components=['OpenCV · Connected components and area','https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html'];
  const fill=['SciPy · Fill holes from the outer boundary','https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.binary_fill_holes.html'];
  const stats=a=>{
    let total=0;
    for(const v of a)total+=v;
    return 'Mean mask '+(100*total/n).toFixed(1)+'%';
  };
  function proof(p,start,a,description){
    return result(a,start,over(scale(p.scene,a),solid(.008,.015,.025)),description,stats(a),'Applied to picture','Input mask');
  }
  g.study({
    group:'Matte endpoints',question:'How can I clear gray haze outside a cutout or make its center fully opaque?',
    selector:'Remap',controls:['Clip amount/0 36 2/%','Edge softness/1 14 1/ px'],defaults:[16,5],
    links:[key,effects],
    heading:'Make a clean outside and a solid inside separately',
    evidence:'The input has a deliberately raised floor and lowered ceiling. Black clipping maps everything below a lower bound to zero. White clipping saturates everything above an upper bound. Between the active bounds this example stretches the remaining values linearly. Blue-black in the proof is a test background.',
    experiment:'Set the clip to 16%. Sample the background and a central stripe, then examine the veil. Increase the clip and check what disappears first.',
    rows:[
      ['clip-black','Clip black','Setting a floor turns faint residual coverage into transparent background. That clears haze around an otherwise good key.',
       'Fine hair, fabric and motion trails can be the same gray as the haze. A high cutoff erases them too.',
       'Look for solid black outside the balloon. Watch the ribbon and flags as you raise the floor.',
       'Set the lowest black cutoff that clears background leakage. Preserve the upper alpha endpoint and fine detail.',
       'Sample a known empty region and a thin foreground feature. Confirm that the former reaches zero before the latter disappears.'],
      ['clip-white','Clip white','Lowering the white point turns nearly solid parts fully opaque. It stops the replacement background from showing through a dense surface.',
       'A veil should transmit light. Pulling it up to white makes it look pasted on.',
       'The envelope becomes white in the large mask. Notice that the gray exterior remains.',
       'Lower the matte white point only enough to restore the known opaque core. Preserve the black endpoint and translucent regions.',
       'Test opaque, sheer and empty samples. Verify full core coverage without building a solid border around fine detail.'],
      ['matte-levels','Matte levels','Using both endpoints stretches the remaining gray range. This fixes a weak interior and a hazy exterior together.',
       'Compressing the range too far turns a soft key into a hard silhouette. A local repair is better for isolated holes.',
       'Compare the black outside, white center and delicate gray rope edges.',
       'Set independent black and white points on the alpha channel. Keep RGB untouched and preserve a smooth transition at the boundary.',
       'Inspect the alpha histogram or probes at both extremes. Check edge pixels on light and dark backgrounds after the adjustment.']
    ],
    model(p,[m,t,r]){
      const raw=box(p.matte,r).map(v=>.14+.72*v),lo=m===1?0:t/100,hi=m===0?1:1-t/100;
      return proof(p,raw,raw.map(v=>clip((v-lo)/(hi-lo))),'Range '+lo.toFixed(2)+' to '+hi.toFixed(2));
    }
  });
  function defects(p,r){
    const mask=p.matte.slice();
    for(let i=0;i<118;i++){
      const radius=round(r*(.18+.82*noise(i,4)));
      const u=round(11+noise(i,31)*(w-22)),v=round(11+noise(i,6)*(h-22));
      const t=+(mask[u+v*w]<.5);
      for(let y=v-radius;y<=v+radius;y++)for(let x=u-radius;x<=u+radius;x++){
        if((x-u)**2+(y-v)**2<=radius**2)mask[x+y*w]=t;
      }
    }
    return mask;
  }
  g.study({
    group:'Growing and shrinking a mask',question:'How do I remove white flecks without making every edge thinner?',
    selector:'Operation',controls:['Radius/1 9 1/ px','Defect size/1 10 1/ px'],defaults:[3,4],
    links:[morphology,dilate,effects],
    heading:'Order matters when cleaning a silhouette',
    evidence:'The demo uses a square window on grayscale values. Erosion takes its minimum and dilation its maximum. An opening erodes then dilates. A closing reverses that order. The second pass restores surviving broad regions but cannot always reconstruct fine geometry. Mean mask is the average weight across all 138,624 pixels.',
    experiment:'Match the radius to a white speck. Compare erosion with opening, then dilation with closing at a dark pinhole. Check the fate of the narrow cords in all four.',
    rows:[
      ['matte-erosion','Matte erosion','Taking the lowest local value shrinks bright shapes and widens dark gaps. A small inward move can hide a contaminated border.',
       'Support wires and thin details can vanish before the broad outline looks any different.',
       'Watch the shadow-colored gap above the basket widen and the cords recede.',
       'Erode the foreground matte by a small neighborhood. Preserve interior color and provide a comparison at the working resolution.',
       'At an opaque edge, verify that the mask never grows. Check narrow lines and holes separately.','choke shrink mask'],
      ['matte-dilation','Matte dilation','Taking the highest local value expands the bright region. Small holes narrow as neighboring coverage spreads into them.',
       'Dilation invents coverage outside the previous edge. It cannot supply correct foreground paint there.',
       'Look at the support lines growing thicker and the dark dots inside the canopy closing up.',
       'Dilate the matte by a measured radius. Preserve the original mask separately and inspect what colors become visible under new coverage.',
       'Check that no coverage value decreases. Inspect both newly joined shapes and the outer rim against two backgrounds.','grow expand mask'],
      ['matte-opening','Morphological opening','Shrinking first clears small isolated bright specks. Growing back restores the broad surviving white shapes.',
       'Small or thin real features can be lost permanently. The window shape also changes corners.',
       'Find the floating white specks. Compare the width of the body with a plain erosion.',
       'Apply erosion followed by dilation with the same window to remove bright specks. Preserve the original matte for small-detail recovery.',
       'Check isolated specks, large contours and fine strands independently. Test one radius smaller.'],
      ['matte-closing','Morphological closing','Growing first bridges narrow dark cracks. Shrinking back brings much of the outside contour toward its earlier position.',
       'Two nearby parts can fuse. A deliberate hole smaller than the window can fill as well.',
       'Compare the black pinholes with the opening between a flag and the basket.',
       'Close small gaps by dilating then eroding the matte with the same neighborhood. Keep larger openings intact.',
       'Inspect intended gaps and unwanted pinholes. Compare the exterior width before and after the operation.']
    ],
    model(p,[m,r,d]){
      const start=defects(p,d),a=rank(start,r,m%2===1),out=m<2?a:rank(a,r,m===2);
      return proof(p,start,out,['Minimum','Maximum','Minimum then maximum','Maximum then minimum'][m]+'  ·  '+(2*r+1)+' × '+(2*r+1));
    }
  });
  g.study({
    group:'Narrow edge selections',question:'How do I tint only the inside rim of a shape?',
    selector:'Band',controls:['Band radius/1 16/ px','Tint amount/5 100 5/%'],defaults:[5,85],
    links:[morphology,dilate],
    heading:'Subtract two versions of the same coverage',
    evidence:'An inside band is the matte minus its erosion. An outside band is its dilation minus the matte. Adding them gives the full morphological gradient. These are square-neighborhood distances. The colored proof shows the selected region over the original picture.',
    experiment:'Switch between the three bands at five pixels. Reduce tint to 20% and check whether the landscape or the balloon receives the color.',
    rows:[
      ['inner-edge','Inside edge mask','Subtracting a contracted copy selects only the coverage close to an inner boundary. The surrounding background stays clear.',
       'A fine feature thinner than the contraction can become entirely selected.',
       'Watch where the cyan falls relative to the red outermost panel.',
       'Create an inner-edge selection from the original mask minus a contracted copy. Protect the surrounding plate.',
       'Check the selection on an opaque body and a hairline. Confirm every originally empty pixel remains clear.'],
      ['outer-edge','Outside edge mask','Subtracting the original from an expanded copy selects nearby background. It makes room for a rim beyond the subject.',
       'The outer band can invade gaps or nearby objects. Use an occlusion mask when depth matters.',
       'The blue rim now falls on water and sky, mostly outside the canopy.',
       'Create an outer rim using the expanded silhouette minus the original. Preserve fully covered foreground pixels.',
       'Inspect solid centers for leakage and compare the rim in narrow and wide gaps.'],
      ['matte-gradient','Morphological gradient','The difference between expanded and contracted coverage straddles both sides of the boundary. Uniform regions cancel.',
       'This detects contrast in the matte, including holes and noise. It does not distinguish an important contour from a defect.',
       'Compare the band on both sides of the envelope and inside the rigging.',
       'Use dilation minus erosion to isolate a two-sided boundary. Preserve broad uniform regions and expose the edge mask.',
       'Verify zero response on a constant mask. Check both inside and outside contributions along a known step.']
    ],
    model(p,[m,r,t]){
      const lo=m===1?p.matte:rank(p.matte,r,false),hi=m===0?p.matte:rank(p.matte,r,true);
      const a=hi.map((v,i)=>v-lo[i]);
      return result(blend(p.scene,solid(.05,.96,.93),a.map(v=>v*t/100)),p.matte,a,
        ['Inside only','Outside only','Both sides'][m],'Band radius '+r+' px','Tint selection','Original matte');
    }
  });
  // Label one polarity at a time. Never fill the exterior through the image edge.
  function byArea(src,white,size){
    const a=src.slice(),seen=new Uint8Array(n),queue=new Int32Array(n);
    let count=0;
    for(let seed=0;seed<n;seed++){
      if(seen[seed]||!!src[seed]!==white)continue;
      queue[0]=seed;seen[seed]=1;
      let border=false,len=1;
      const add=j=>{if(!seen[j]&&!!src[j]===white){queue[len++]=j;seen[j]=1}};
      for(let z=0;z<len;z++){
        const j=queue[z],x=j%w;
        if(!x||x===w-1||j<w||j>=n-w)border=true;
        if(x>0)add(j-1);if(x<w-1)add(j+1);
        if(j>=w)add(j-w);if(j<n-w)add(j+w);
      }
      if(len<=size&&(white||!border)){
        for(let z=0;z<len;z++)a[queue[z]]=white?0:1;
        count++;
      }
    }
    return {a,count};
  }
  g.byArea=byArea;
  g.study({
    group:'Connected defects',question:'Can I remove dust without eroding long thin lines?',
    selector:'Defect type',controls:['Maximum area/1 201 4/ px²','Defect size/1 10/ px'],defaults:[49,6],
    links:[components,fill,['Scikit-image · Small objects and holes','https://scikit-image.org/docs/stable/api/skimage.morphology.html']],
    heading:'Use the area of a connected patch instead of a brush width',
    evidence:'The exercise first thresholds at 0.5. It visits horizontal and vertical neighbors and counts each connected component. A hole must be enclosed, so black regions touching the frame edge are protected. Changing to eight neighbors can change which diagonal marks count as connected.',
    experiment:'Increase Maximum area until the isolated dots vanish. Check whether a connected cord survives at the same width. Switch to holes and inspect dark spots in the body.',
    rows:[
      ['remove-islands','Remove small islands','Counting the pixels in each connected white patch lets a long strand survive even if it is narrower than a speck.',
       'A small detached detail may be intentional. One stray bridge to the main body also protects an unwanted speck.',
       'Look at the white dots away from the balloon and the small separated flags.',
       'Remove small foreground components by area. Preserve long connected detail and document the threshold and neighborhood.',
       'Test a long thin line, a small dot and two diagonal touches. Check the count of removed regions.'],
      ['fill-holes','Fill enclosed holes','An enclosed patch of black can be filled independently of the exterior. An area limit protects large intentional openings.',
       'Binarizing a soft key loses gray coverage. Tiny real holes may also qualify as defects.',
       'Watch the small black spots disappear while the exterior and broad spaces remain clear.',
       'Fill only enclosed background components under an area limit. Keep the outside connected to the image boundary clear.',
       'Test a sealed pinhole and an equally sized notch open to the outside. Only the former should close.']
    ],
    model(p,[m,r,d]){
      const start=defects(p,d).map(v=>+(v>=.5)),{a,count}=byArea(start,!m,r);
      return proof(p,start,a,count+(m?' holes filled':' islands removed'));
    }
  });
  g.study({
    group:'Mask feathering',question:'Can I soften a window without showing anything beyond its edge?',
    selector:'Transition',controls:['Feather width/2 90 2/ px','Window radius/55 135 2/ px'],defaults:[60,113],
    links:[masks,double],heading:'Choose which side of a boundary can change',
    evidence:'Feathering fades coverage over a distance. The gold guide marks the original radius. This exercise uses a cubic smoothstep across a radial interval. The last version uses a fixed inner circle and an offset outer circle. Each ray from the center finds the outer intersection separately, making the transition wider on the right.',
    experiment:'Set a wide feather. Check the right side at the guide. Compare half strength, zero strength and full strength there. Inspect pixels to hide the gold line.',
    rows:[
      ['centered-feather','Centered feather','A symmetric fade straddles the original contour, with half coverage at the guide.',
       'Some content outside the guide becomes visible. A hard exclusion zone calls for an inward transition.',
       'The picture fades on both sides of the thin gold ring.',
       'Soften the mask around its original contour with equal inner and outer distances. Keep the image position fixed.',
       'Sample the original edge for roughly half coverage. Check the start and end of the fade.'],
      ['inward-feather','Inward feather','Moving the whole fade inside the boundary keeps everything beyond it hidden.',
       'A wide inside ramp can consume the useful center of a small shape.',
       'The image reaches black at the gold ring. Look at how much fully visible area remains.',
       'Confine the entire mask transition to the allowed interior. Preserve a completely clear exterior.',
       'Sample just outside the original contour for zero weight. Check that the critical subject still has a fully visible center.'],
      ['outward-feather','Outward feather','Beginning the fade at the guide leaves the entire original interior solid and spreads coverage beyond it.',
       'The wider footprint can expose unwanted neighbors or get clipped by the frame.',
       'The gold ring passes over a fully visible image. Notice where the feather hits the frame edge.',
       'Protect the mask interior and feather only outward. Keep the original inner boundary opaque.',
       'Confirm full weight at the original contour and check the expanded mask for clipping or unintended content.'],
      ['double-edge-mask','Double-edge mask','Separate inner and outer contours let the soft region vary around a shape. Moving only the outer contour changes the local width.',
       'Crossed boundaries can reverse or pinch a transition. Keep the inner shape inside the outer one.',
       'Compare how far the fade reaches left and right of the gold ring.',
       'Build a variable-width feather between two nested contours. Preserve a solid inner shape and keep the outer contour outside it.',
       'Inspect the narrowest and widest sections and check for abrupt or reversed transitions where contours approach.']
    ],
    model(p,[m,f,r]){
      const a=field((x,y)=>{
        const dx=x-228,dy=y-152,d=sqrt(dx*dx+dy*dy);
        const lo=m===0?r-f/2:m===1?r-f:r;
        let hi=lo+f;
        if(m===3){
          const c=d?dx/d:0,offset=.69*f;
          hi=offset*c+sqrt((r+f)**2-offset*offset*(1-c*c));
        }
        return smooth(hi,lo,d);
      });
      const guides=({oval})=>oval(228,152,r,r,null,'#ffb64f',1.35);
      return result(over(scale(p.scene,a),solid(0,0,0)),p.scene,a,'Gold · original boundary','Feather '+f+' px','Feathered alpha','Source',guides);
    }
  });
  g.study({
    group:'Combining soft selections',question:'Why does the overlap of two gray masks get lighter or darker?',
    selector:'Combine',controls:['Circle spacing/0 188 2/ px','Peak coverage/20 95 5/%'],defaults:[90,65],
    links:[mask,masks,['W3C · Porter–Duff compositing','https://www.w3.org/TR/compositing-1/']],
    heading:'Gray masks require a rule for partial coverage',
    evidence:'The two circles have identical peak weight. Maximum and minimum select existing values. A source-over union adds both shares and subtracts their product. A product intersection keeps a proportion of a proportion. The first pair illustrate lightening or darkening by channel comparison. The second pair follow compositing factors. The center readout is measured from the combined mask.',
    experiment:'Set spacing to zero and coverage to 50%. Check the center for 50%, 50%, 75% and 25%. Separate the circles to compare their outer contours.',
    rows:[
      ['maximum-mask','Maximum of masks','Keeping the stronger value includes both shapes without adding the overlap twice.',
       'The larger value wins abruptly where two ramps cross. This can leave a crease in a smooth blend.',
       'The overlap is no brighter than either circle at its center.',
       'Combine coverage with a per-pixel maximum. Preserve both regions without increasing already covered areas.',
       'Combine a mask with itself and confirm that all samples are unchanged.'],
      ['minimum-mask','Minimum of masks','The weaker input limits every pixel. Only the shared area can remain, and equal values keep their original strength.',
       'Weak pixels dominate the intersection. This differs from multiplying continuous transparencies.',
       'Only the central lens remains. Check the weight where both circles are equally gray.',
       'Use the smaller weight at each pixel to intersect two selection masks. Keep equal soft values unchanged.',
       'Test two equal half-strength inputs and two disjoint areas. Expect half coverage and zero respectively.'],
      ['over-union','Source-over mask union','The second selection can fill only the remaining transparency. Two half-strength masks together cover three quarters.',
       'Repeatedly adding the same selection builds opacity. Use maximum if an extra copy should make no difference.',
       'Look for a brighter central lens in the lower mask.',
       'Combine partial coverage using alpha over. Keep the incoming and existing masks independently editable.',
       'Check two 50% inputs for 75% combined coverage and confirm an opaque area cannot become more opaque.'],
      ['multiply-mask','Mask multiplication','Applying one mask to the output of the other scales coverage twice. Two 50% gates leave 25%.',
       'Repeated soft masking can unintentionally darken the seam. Use minimum when both masks express the same limit.',
       'Compare the center percentage to either input at the same setting.',
       'Apply the second mask as a multiplier on the first. Keep both inputs and preserve the original RGB beneath the mask.',
       'Check that white is neutral, black clears and two half-strength weights produce one quarter.']
    ],
    model(p,[m,d,t]){
      const a=circle(228-d/2,152,119,55),b=circle(228+d/2,152,119,55);
      const out=a.map((v,i)=>{
        const x=v*t/100,y=b[i]*t/100;
        return [max(x,y),min(x,y),x+y-x*y,x*y][m];
      });
      return result(over(scale(p.scene,out),solid(.006,.015,.025)),a.map(v=>v*t/100),out,
        ['Keep the stronger','Keep the weaker','Add uncovered share','Multiply both shares'][m],
        'At center '+(100*out[152*w+228]).toFixed(1)+'%','Combined mask','Left mask');
    }
  });
  g.study({
    group:'Smoothing a noisy mask',question:'Which filter removes salt-and-pepper noise while keeping a sharp silhouette?',
    selector:'Filter',controls:['Filter radius/1 4/ px','Impulse noise/0 28 2/%'],defaults:[2,12],
    links:[smoothFilters,morphology],
    heading:'A typical value can be more useful than an average',
    evidence:'The input gets a repeatable pattern of black and white impulses. The box and Gaussian filters average a square neighborhood. Gaussian weights decrease with distance, with sigma equal to half the radius here. The median picks the middle sample in sorted order. The same radius sets the support for every filter.',
    experiment:'Start with zero noise to check what each filter does to useful lines. Raise noise to 12%, compare clean areas and inspect the basket separately.',
    rows:[
      ['box-matte','Box filter','A uniform average spreads an isolated defect over the whole window. The peak drops but its influence reaches neighboring pixels.',
       'A bright speck becomes a faint square. Sharp outlines also broaden.',
       'Look for soft square patches and gray edges in the large mask.',
       'Smooth the test mask with a normalized box filter. Keep the original matte for comparison and document the pixel radius.',
       'Check a constant field for unchanged coverage and a single impulse for equal weights across the window.'],
      ['gaussian-matte','Gaussian filter','Closer samples contribute more. A distant pixel changes the center less than one immediately beside it.',
       'A high central weight can preserve a bright speck. Increasing the radius also softens useful edges.',
       'Compare the remaining peaks with a uniform average of the same size.',
       'Use a normalized Gaussian blur on the matte. Preserve the unfiltered RGB and record both sigma and support.',
       'Check a single impulse for a central peak and symmetric falloff. Compare the width of a representative edge.'],
      ['median-matte','Median filter','Picking the middle local value rejects isolated extremes when most neighbors agree. A broad edge can remain crisp.',
       'Narrow legitimate features also look like outliers. Large windows can eliminate a cord entirely.',
       'Watch the flat foreground and empty background clear. Check which lines disappear with the noise.',
       'Apply a small median filter to the noisy matte while preserving the original color. Use the smallest sufficient window.',
       'Compare impulse count and thin-feature survival with an unfiltered matte. Check the mask before and after at native scale.']
    ],
    model(p,[m,r,t]){
      const start=p.matte.map((v,i)=>{
        const q=noise(i%w,Math.floor(i/w));
        return q<t/200?0:q<t/100?1:v;
      });
      return proof(p,start,[box,gaussian,median][m](start,r),['Equal weights','Center weighted','Middle sample'][m]+'  ·  '+(2*r+1)+' × '+(2*r+1));
    }
  });
})();
