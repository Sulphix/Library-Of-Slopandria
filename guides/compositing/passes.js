// Synthetic render buffers. Every path uses the same underlying cutout.
// Component buffers contain associated radiance. Coverage travels separately.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,n,rgba,clip,mix,smooth,alpha,field,plane,over,colorize,scale,blend,luminance,box,transform}=window.comp;
  const {PI,abs,max,sin,cos,sqrt,exp,round}=Math;
  const passes=['Blender · Cycles light and data passes','https://docs.blender.org/manual/en/latest/render/layers/passes.html'];
  const crypto=['Psyop · Cryptomatte specification and sample images','https://github.com/Psyop/Cryptomatte'];
  const cryptonode=['Blender · Cryptomatte selections','https://docs.blender.org/manual/en/4.3/compositing/types/mask/cryptomatte.html'];
  const z=['Blender · Comparing Z buffers','https://docs.blender.org/manual/en/4.2/compositing/types/color/mix/z_combine.html'];
  const deep=['OpenEXR · Interpreting deep pixels','https://openexr.com/en/latest/InterpretingDeepPixels.html'];
  const slices=['OpenEXR · Theory of deep samples','https://openexr.com/en/latest/TheoryDeepPixels.html'];
  const focus=['Blender · Defocus with image or depth inputs','https://docs.blender.org/manual/en/latest/compositing/types/filter/blur/defocus.html'];

  // An authored proxy for the fabric surface, lit from one side. The
  // illustration already includes painted folds, so the resulting lighting is
  // pedagogical. Separating a photograph into these terms is underdetermined.
  function contributions(ship,degrees){
    const direct=rgba(),bounce=rgba(),glossy=rgba(),emit=rgba();
    const cx=sin(degrees*PI/180),cz=cos(degrees*PI/180);
    const key=[1,.94,.71],sky=[.35,.67,1],spec=[1,.87,.61],flame=[2.6,.6,.05];
    for(let i=0;i<n;i++){
      const j=4*i,a=ship[j+3];
      if(!a)continue;
      const x=i%w,y=i/w|0;
      const nx=(x-226)/109,ny=(y-119)/104,nz=sqrt(max(0,1-nx*nx-ny*ny));
      const d=max(0,(nx*cx+nz*cz)*.85-ny*.46);
      const b=clip(.31+.14*ny-.14*nx*cx,.08,.56);
      const gl=exp(-(((x-226-54*cx)/21)**2+((y-77)/37)**2));
      const fire=exp(-(((x-226)/11)**2+((y-246)/14)**2));
      for(let c=0;c<3;c++){
        direct[j+c]=ship[j+c]*d*key[c];
        bounce[j+c]=ship[j+c]*b*sky[c];
        glossy[j+c]=gl*a*spec[c]*.43;
        emit[j+c]=fire*a*flame[c];
      }
    }
    return [direct,bounce,glossy,emit];
  }
  function combine(parts,coverage,weights){
    const out=rgba();
    for(let i=0;i<n;i++){
      const j=4*i;
      for(let c=j;c<j+3;c++)for(let k=0;k<parts.length;k++)out[c]+=parts[k][c]*weights[k];
      out[j+3]=coverage[i];
    }
    return out;
  }
  function showPass(src,f=1){
    const v=src.slice();
    for(let j=0;j<v.length;j+=4){
      v[j]*=f;v[j+1]*=f;v[j+2]*=f;v[j+3]=1;
    }
    return v;
  }
  g.contributions=contributions;g.combineContributions=combine;
  g.study({
    group:'Rebuilding a beauty pass',question:'Can I dim the highlight without making the whole balloon darker?',
    selector:'Contribution',controls:['Pass gain/0 300 10/%','Light direction/-70 70 5/°'],defaults:[230,-35],
    links:[passes],heading:'Add contributions in scene light and carry coverage once',
    evidence:'A beauty pass is the finished render. Here four example light contributions add to the balloon before it goes over the fjord. The direct and bounced terms already include painted fabric color. The glossy term already includes its tint. Blender can also supply separate color and lighting buffers that need multiplication first. The model uses an approximate curved surface and an authored burner glow. It does not reconstruct lighting from a photograph.',
    experiment:'Set gain to 100% and compare all entries. Then dim one pass to 0%. Inspect the same pixel in the result and in the contribution on black.',
    choices:['Direct diffuse','Indirect diffuse','Glossy','Emission','Key light group'],
    rows:[
      ['diffuse-direct-pass','Direct diffuse pass','Only the fabric lit directly by the key light changes brightness. The color of the cloth still modulates that light.',
       'Changing this pass alone leaves the highlight and bounced light where they were. A truly moved lamp can affect all three.',
       'Follow the broad warm patch across the red and cream panels as the light direction changes.',
       'Rebuild the direct diffuse term using the renderer’s documented color convention. Adjust only its linear gain. Preserve indirect light, reflections, emission and alpha.',
       'Reproduce the untouched beauty at unit gain and compare a lit patch with a patch facing away from the key.','direct lighting AOV arbitrary output variable diffuse color albedo'],
      ['indirect-diffuse-pass','Indirect diffuse pass','Bounced light gives the shaded cloth a cool lift. Raising that term reveals dark shapes without turning up the concentrated reflection.',
       'A single indirect pass may combine light arriving from many surfaces. Its gain cannot move one reflection or isolate one neighboring wall.',
       'Set the key far to one side. Inspect the blue fill on the opposite side and beneath the belt.',
       'Expose the indirect diffuse contribution independently and match its intensity to nearby surfaces. Preserve the direct light and original coverage.',
       'Check a shadow-facing point, a bright rim and a transparent edge. At unit gain compare the sum against the reference render.','bounce light GI render pass global illumination'],
      ['glossy-pass','Glossy reflection pass','A reflection can brighten without bleaching all the fabric. A separate glossy contribution keeps the small bright shape available for adjustment.',
       'Multiplying a highlight changes energy without changing its size or direction. Roughness changes normally require a new render.',
       'Inspect the oval just above the gold belt. Watch how the rest of the cloth stays colored as the highlight grows brighter.',
       'Adjust the selected glossy contribution before display conversion. Preserve diffuse color, highlight shape and coverage. Respect whether the pass already contains its tint.',
       'Compare the highlight center and an unreflective edge at unit and reduced gain. Check that the plate remains unchanged.','specular reflection AOV highlights too hot'],
      ['emission-pass','Emission pass','The luminous burner has its own additive term. Lowering its gain separates light seen directly from light reflected by the basket.',
       'A visible emission buffer usually excludes light that has already bounced onto another object. Brightening it alone leaves that object untouched.',
       'Look in the gap above the basket. Use Inspect pixels there to read values beyond the display range.',
       'Expose the directly visible emitter in a separate linear pass. Preserve bounced light and alpha. Keep glow and clipping downstream.',
       'Turn emission off and inspect the background and nearby surfaces. At unit gain recover the original beauty before glare.','emissive surface self illumination'],
      ['light-group','Light group','A lamp can affect both the broad shading and a small reflection. Adjusting its whole contribution changes both together.',
       'A group can change recorded energy. It cannot turn a cheek shadow into a backlight or reveal illumination that was never sampled.',
       'Vary gain and follow the bright oval and the broad key together. The cool fill and burner stay separate.',
       'Collect all contributions of the named key into one light group and balance it against the remaining groups. Preserve independent emitters and coverage.',
       'Disable the group and check that its diffuse and glossy response disappear together. Sum all groups at unity and compare with the original render.','light select relighting key and fill pass isolation']
    ],
    model(p,[m,gain,degrees]){
      const parts=contributions(p.ship,degrees),selection=parts.map((_,j)=>+(m===4?j===0||j===2:m===j));
      const ship=combine(parts,p.matte,selection.map(t=>t?gain/100:1));
      const pass=showPass(combine(parts,p.matte,selection));
      return result(over(ship,p.sky),pass,luminance(pass),['Direct diffuse','Bounced diffuse','Glossy light','Direct emission','Key group'][m],
        gain+'% gain','Linear luminance','Pass on black');
    }
  });

  // Dedicated coverage for an authored material region. The material uses the
  // same path as the gold sash in layers.js, excluding the compass badge.
  let sash;
  function beltMask(p){
    if(!sash){
      const a=window.compositeArt.paint(({c,path,oval})=>{
        c.translate(226,24);
        path('M-122 71 Q0 125 123 71 L121 94 Q0 149 -125 94Z','#fff');
        c.globalCompositeOperation='destination-out';
        oval(25,76,26,26,'#fff');
      });
      sash=field((x,y,i)=>a[i*4+3]/255*p.matte[i]);
    }
    return sash;
  }
  function tint(src,m){
    const out=src.slice();
    for(let i=0;i<n;i++){
      const j=4*i,r=src[j],g=src[j+1],b=src[j+2];
      out[j]=mix(r,b*.52,m[i]);out[j+1]=mix(g,r*.74,m[i]);out[j+2]=mix(b,g*.62+.39*r,m[i]);
    }
    return out;
  }
  g.study({
    group:'Selecting rendered objects',question:'How do I recolor one object through motion blur and see-through edges?',
    selector:'Selection',controls:['Blur radius/1 30 1/ px','Recolor/10 100 5/%'],defaults:[16,90],
    links:[passes,crypto,cryptonode],heading:'Keep an identity and its fractional coverage together',
    evidence:'A synthetic horizontal exposure mixes the balloon with the fjord. A winner-only label keeps the balloon above half coverage. The fractional examples integrate a known balloon or sash mask over that same exposure, illustrating the coverage used by Cryptomatte. No encoded ID file is needed here. A mask weights an adjustment on the combined picture. It cannot by itself separate the colors that contributed to a pixel.',
    experiment:'Compare the trailing edge at maximum blur. Inspect the same partially covered pixel after changing the combined image and after changing only the foreground contribution.',
    choices:['Single ID','Object coverage','Material coverage','Isolated layer'],
    rows:[
      ['object-index','Single object index','An object label can separate shapes that share a color. Storing only one winning label makes the selection switch abruptly at a mixed pixel.',
       'Blur, soft focus and transparency put several objects in one pixel. A single label loses the proportions.',
       'Look for a hard line inside a soft silhouette. The trailing sash and ropes can fall below the winning threshold.',
       'Read the object index as identity data. Isolate the intended object without relying on its visible color and preserve unrelated objects.',
       'Test opaque interiors, a shared boundary and a motion-blurred edge. Request fractional coverage if the selector cuts through the blur.','ID matte object ID render index pass'],
      ['object-coverage','Fractional object matte','A pixel can belong partly to the balloon and partly to the scene. Retaining how much each object contributes gives the selection a smooth edge.',
       'Grading the finished pixel still affects some sky color. Identity and coverage alone cannot recover the foreground RGB.',
       'Inspect a gray part of the mask. Compare the foreground ropes with the winner-only selection.',
       'Extract the named object matte from coverage-aware render data such as Cryptomatte. Preserve subpixel coverage, motion blur and the source ID channels.',
       'Compare the mask across a solid patch, a moving edge and a transparent patch. Check the composite for unwanted grading on the background.','Cryptomatte object picker subpixel IDs'],
      ['material-coverage','Material matte','A material can identify only the gold sash even when the balloon is a single object. Its selection follows the same blurred boundary as the material.',
       'An identical material reused elsewhere can select more surfaces than intended. Narrow the selection with object identity when necessary.',
       'Watch the band across the balloon. The compass remains protected in the unblurred source mask.',
       'Isolate the named surface material using its render matte. Restrict it to the intended asset and preserve the neighboring trim and badge.',
       'Inspect blurred seams and a second asset with the same material. Check that unrelated highlights retain their original color.','Cryptomatte material ID asset mask'],
      ['isolated-layer-grade','Isolated foreground adjustment','Adjusting the actual foreground contribution before it mixes with the sky preserves the background color even at a partially covered pixel.',
       'This operation needs a separate layer or the underlying render contributions. A selection from a flattened image supplies less information.',
       'Compare the soft edge of the red envelope against object coverage. The sky at that edge now supplies exactly its original contribution.',
       'Apply the change to the isolated foreground before combining it with the original background. Preserve associated coverage and the same blur footprint.',
       'Test several background colors and compare a mixed pixel against corrected foreground plus the original uncovered background term.','separate RGBA element contamination color bleed']
    ],
    model(p,[m,r,t]){
      const ship=box(p.ship,r,false),input=over(ship,p.sky),a=alpha(ship);
      const mask=m===0?a.map(v=>+(v>.5)):m===2?box(beltMask(p),r,false):a;
      const out=m===3?over(tint(ship,plane().fill(t/100)),p.sky):tint(input,mask.map(v=>v*t/100));
      return result(out,input,mask,['Winner above half','Object coverage','Sash coverage','Foreground first'][m],
        'Smear ±'+r+' px','Selection','Combined input');
    }
  });
  // Three authored depth samples along each ray. A semitransparent bank
  // passes in front of one side of the balloon. The fjord is always last.
  function bankMask(s){
    return field((x,y)=>{
      const center=127+.11*(x-210)+13*sin(x/71)+7*cos(x/31);
      const reach=43+6*sin(x/14)+10*sin(x/23);
      const streak=12*sin(.007*x+.09*y)+5*cos(.07*x-.16*y)+3*sin(.11*x+.39*y);
      return s*smooth(reach+18,reach-24,abs(y-center)+streak)*(.79+.16*sin(.081*y+.054*x));
    });
  }
  function sortSamples(ship,mid,sky,near,style){
    const fogOver=over(mid,sky),top=over(ship,fogOver);
    const behind=style===1?fogOver:over(mid,over(ship,sky));
    const visible=plane();
    for(let i=0;i<n;i++){
      const j=4*i;
      if(style===0||near[i]||mid[j+3]===0){
        visible[i]=ship[j+3];continue;
      }
      visible[i]=style===1?0:ship[j+3]*(1-mid[j+3]);
      for(let c=j;c<j+4;c++)top[c]=behind[c];
    }
    return [top,fogOver,visible];
  }
  g.sortSamples=sortSamples;
  g.study({
    group:'Inserting between surfaces',question:'Why does a translucent cloud cut an opaque hole in a distant object?',
    selector:'Depth strategy',controls:['Balloon depth/25 75 5/%','Cloud strength/20 100 5/%'],defaults:[55,85],
    links:[deep,z],heading:'Do the depth comparison before flattening the layers',
    evidence:'The fjord is farthest away. A thin cloud crosses at a distance that increases from left to right. The balloon occupies one adjustable depth and shrinks as it recedes. A flattened cloud and fjord make an opaque pixel even when the cloud alone is almost invisible. Keeping the samples separate allows an insertion between the cloud and the fjord. This is a point-sample example. It does not read a deep image file.',
    experiment:'Set cloud strength to 30% and move the balloon through the cloud. Inspect the mask. Only the sorted result keeps the contribution visible through the nearer cloud while respecting depth.',
    choices:['Fixed order','Single Z','Deep samples'],
    rows:[
      ['flat-stack','Fixed layer order','Putting the balloon in front of the whole plate keeps one continuous silhouette. This works while the balloon stays in front of everything on that plate.',
       'One global order cannot put the same object both behind and in front of a slanted cloud bank.',
       'Push the balloon farther away. Its scale changes but the cloud never crosses its face.',
       'Use an explicit foreground-over-background stack when the depth order is fixed. Preserve soft alpha and the original plate.',
       'Inspect the full camera move for any crossing surface. Split the foreground holdout from the plate wherever order reverses.','layer stack occlusion depth order'],
      ['single-z-combine','Single-depth comparison','A depth comparison can switch which surface wins at each pixel. This handles an opaque crossing even when a fixed layer order fails.',
       'Here the nearest cloud depth belongs to an already opaque plate. A single Z value cannot recover what lies behind its transparent first surface. The hard cutoff is intentional.',
       'At low cloud strength find the missing patch of balloon on the left. The faintest wisp can take the entire pixel.',
       'Compare the two depth buffers in a common camera space before combining their associated colors. Preserve valid transparency and identify pixels with more than one visible surface.',
       'Check a simple opaque crossing and a translucent crossing separately. Inspect depth units and the empty-pixel convention before accepting the result.','Z combine depth buffer nearest surface holdout'],
      ['deep-point-samples','Sorted deep samples','Keeping several surface colors, depths and opacities at one pixel lets a new object slide between them. The nearer cloud now removes only the light it covers.',
       'This demonstration assumes separate surfaces of zero thickness. Fog occupying a depth interval also needs its volume split at the insertion depth.',
       'Watch the gold belt through the nearer wisps. It remains opaque on the right, where the balloon leads the cloud.',
       'Retain the individual deep point samples until the inserted layer is in depth order. Composite associated samples front to back and flatten once.',
       'Compare a pixel with the insert ahead of all samples, between two samples and behind the opaque surface. Confirm expected residual visibility.','deep compositing OpenEXR multiple depths flatten deep image']
    ],
    model(p,[m,d,t]){
      const ship=transform(p.ship,0,0,0,1.04-(d-25)*.005);
      const mid=colorize(bankMask(t/100),.8,.91,1);
      const ahead=field(x=>+(d/100<.5+(x-226)/300));
      const [out,base,v]=sortSamples(ship,mid,p.sky,ahead,m);
      return result(out,base,v,['Always in front','Choose nearest flat layer','Sort separate samples'][m],
        'Depth '+d+'%','Balloon visibility','Cloud over fjord');
    }
  });

  // For a homogeneous sample the fraction of light that survives multiplies.
  function sliceOpacity(a,t){
    if(t<=0||a===0)return 0;
    if(t>=1||a===1)return a;
    return -Math.expm1(t*Math.log1p(-a));
  }
  g.sliceOpacity=sliceOpacity;
  g.study({
    group:'Inside a volume',question:'How much haze belongs in front of an object halfway through the fog?',
    selector:'Volume split',controls:['Distance into fog/5 95 5/%','Total opacity/10 95 5/%'],defaults:[50,85],
    links:[slices,deep],heading:'Splitting a volume has to preserve total transmission',
    evidence:'A layer with opacity 0.75 transmits 0.25 of the light. Two identical half-depth slabs must each transmit 0.5 to leave the same light after both. Cutting opacity in half instead gives each slab 0.375 opacity and lets too much light through. The corrected example uses one minus the remaining transmission raised to the fraction of the path. Density varies across rays but stays uniform along each one.',
    experiment:'Select a dense fog and use the exact middle depth. Watch the uncovered fjord while changing the split point. Its appearance should be invariant when the two slabs rejoin.',
    rows:[
      ['linear-opacity-split','Linear opacity split','Apportioning opacity by the distance in front of the balloon is an intuitive estimate. In very thin fog the omitted interaction between the two pieces is small.',
       'The two partial opacities overlap when recombined. Simply dividing opacity by length makes an unsplit view change even where there is no balloon.',
       'Move the balloon from halfway through dense fog toward the front. The distant shoreline incorrectly changes contrast.',
       'Prototype the haze split with linearly scaled opacity only as a thin-volume approximation. Preserve the unsplit pass as a reference and measure the recombination error.',
       'Remove the insert and compare the two recombined pieces with the original volume at several split depths. Switch to transmission for significant drift.','deep volume opacity approximation'],
      ['volume-transmission','Transmission-preserving split','Raising transparency to a fractional distance gives matching foreground and background pieces. Light surviving both pieces is unchanged outside the insert.',
       'This assumes a uniform volume along the ray with a constant color. A boundary between smoke and clear air needs its own samples.',
       'Read the front opacity in the mask. Drag the depth and compare the stationary shoreline with the changing balloon.',
       'Split the homogeneous volume sample at the inserted surface using multiplicative transmittance. Scale the associated color consistently with each new opacity and preserve the original layer outside the insert.',
       'Rejoin the pieces with the insert disabled and compare with the original RGBA. Include empty, almost opaque and endpoint cases.','deep volume compositing OpenEXR Beer attenuation transmittance split depth']
    ],
    model(p,[m,d,t]){
      const total=field((x,y)=>t/100*(.48+.52*smooth(0,249,y+17*sin(x/37))));
      const fraction=d/100,cut=m===0?(a,f)=>a*f:sliceOpacity;
      const front=total.map(a=>cut(a,fraction)),back=total.map(a=>cut(a,1-fraction));
      const render=a=>colorize(a,.76,.9,.95);
      const img=over(render(front),over(p.ship,over(render(back),p.sky)));
      let drift=0;
      for(let i=0;i<n;i++)drift=max(drift,abs(front[i]+(1-front[i])*back[i]-total[i]));
      return result(img,over(render(total),p.sky),front,m?'Transmission split':'Opacity split',
        'Max drift '+(drift*100).toFixed(2)+' pp','Front fog opacity','Original fog');
    }
  });

  // Two independent focus planes. A post mask can select a blur radius
  // but cannot reveal what's hidden by the silhouette on the flat image.
  const blur=(src,r)=>r?box(box(src,r),max(1,round(.7*r))):src;
  g.study({
    group:'Depth of field in post',question:'Why does the background blur pull a red halo off a sharp foreground?',
    selector:'Blur workflow',controls:['Near blur/0 13 1/ px','Far blur/0 28 1/ px'],defaults:[2,18],
    links:[focus,passes],heading:'Focus masks choose a radius but they do not supply hidden color',
    evidence:'The scene has two planes with assigned radii. Two box passes provide a cheap spread in this exercise. Blurring the flattened image draws foreground color into the far layer. A normalized mask can exclude covered samples, with an explicit unfiltered fallback where no neighbors remain. The last approach keeps the complete original fjord behind the foreground. These are focus approximations, independent of physical aperture size.',
    experiment:'Keep the near blur at zero and push the far blur high. Compare the color immediately outside the red edge. Then reverse the two settings and check whether the sharp background can appear through the spreading foreground.',
    choices:['Flat depth mask','Masked background','Separate layers'],
    rows:[
      ['defocus-flat','Flat depth-mask blur','A depth mask switches between a sharp region and a blurred copy. The method is easy to control on broad surfaces with no strong crossings.',
       'Both copies contain both layers. The far blur samples bright foreground color, and the original silhouette can clip the near blur.',
       'Inspect the halo just outside the red panel. The sharp edge of the mask cannot stop color already inside the kernel.',
       'Prototype two-plane defocus with a documented depth mask and keep the original unblurred image for comparison. Mark strong occlusion boundaries for separate handling.',
       'Test both focus directions with a high-contrast cutout and compare just inside and outside the silhouette.','Z defocus depth of field post processing foreground bleeding'],
      ['normalized-background-blur','Coverage-normalized blur','Dividing a masked color average by the surviving mask weight stops fully covered foreground samples from darkening or tinting the background blur.',
       'Partially mixed input pixels still contain foreground. Deep inside the cutout there may be no valid color at all. The demo falls back to the original pixel there.',
       'Look just beyond the bright cream rim. Then blur the foreground and compare the basket against the separate-layer version.',
       'Compute the far blur from weighted background samples and divide by the filtered background weight. Keep the same kernel for both and define a fallback for absent support.',
       'Check a flat-color background for darkening and visualize the weight sum. Compare holes and partially covered edges with an isolated far render.','normalized convolution masked blur sample weight'],
      ['defocus-isolated','Layered defocus','Blurring the original background separately leaves valid color behind the silhouette. Filtering the associated foreground and its alpha together lets its edge spread over that background.',
       'Two planes cannot describe continuous focus changes inside the balloon or optical effects such as lens-dependent bokeh.',
       'Reverse the two radii. The softened foreground ropes reveal a sharp fjord without a second sharp outline.',
       'Keep complete near and far layers, blur them at their own focus radii and filter associated color with coverage before restoring the original depth order.',
       'Rack focus across the join and inspect the near edge for color leakage, hard cutouts and uncovered holes. At zero radius recover the original plate.','separate foreground background depth of field rack focus blur']
    ],
    model(p,[m,near,far]){
      let ship=blur(p.ship,near),back=blur(p.sky,far),out;
      const a=alpha(ship);
      if(m===2)out=over(ship,back);
      else{
        const flat=blur(p.scene,near);
        if(m===0)back=blur(p.scene,far);
        else{
          back=blur(scale(p.scene,p.matte.map(v=>1-v)),far);
          for(let j=0;j<back.length;j+=4){
            const available=back[j+3];
            for(let c=j;c<j+3;c++)back[c]=available>.0001?back[c]/available:p.scene[c];
            back[j+3]=1;
          }
        }
        out=blend(back,flat,p.matte);
      }
      return result(out,back,m===2?a:p.matte,['Flat input','Renormalized support','Isolated planes'][m],
        'Near '+near+' · Far '+far+' px','Near weight','Far treatment');
    }
  });
})();
