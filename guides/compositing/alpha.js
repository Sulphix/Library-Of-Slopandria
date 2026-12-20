// Layer arithmetic, storage conventions and mask interpretation.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {n,rgba,clip,move,alpha,luminance,compose,over,solid,scale,circle,transform}=window.comp;
  const png=['W3C · PNG alpha representation','https://www.w3.org/TR/png-3/#6AlphaRepresentation'];
  const exr=['OpenEXR · Alpha and premultiplication','https://openexr.com/en/latest/TechnicalIntroduction.html'];
  const interpret=['Adobe · Interpret a fringe on imported footage','https://helpx.adobe.com/after-effects/desktop/work-with-footage-items/import-and-interpret-footage-items/importing-interpreting-footage-items.html'];
  const convert=['Blender · Alpha Convert','https://docs.blender.org/manual/en/latest/compositing/types/color/alpha_convert.html'];
  const pd=['W3C · Porter–Duff compositing factors','https://www.w3.org/TR/compositing-1/#porterduffcompositingoperators'];
  const canvas=['MDN · Canvas compositing examples','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation'];
  const isolate=['W3C · Compositing groups and isolation','https://www.w3.org/TR/compositing-1/#groups'];
  const mask=['W3C · Alpha and luminance masks','https://www.w3.org/TR/css-masking-1/#MaskValues'];
  function rgb(frame,straight){
    const c=rgba();
    for(let i=0;i<frame.length;i+=4){
      const a=frame[i+3];
      for(let j=0;j<3;j++)c[i+j]=straight&&a>0?frame[i+j]/a:frame[i+j];
      c[i+3]=1;
    }
    return c;
  }
  g.study({
    group:'Reading transparency',question:'Which part of an image tells the editor where the background should show through?',
    controls:['Balloon size/65 105 5/%','Horizontal offset/-70 70 2/ px'],defaults:[95,-12],selector:'Channel view',
    links:[png,exr,convert],
    heading:'One image can carry two kinds of information',
    evidence:'Alpha records how strongly a layer covers a pixel. Color may be stored independently of it or already weighted by it. PNG stores unassociated color. OpenEXR uses associated color by convention. Here the canopy fades to the right on purpose. The view reconstructs straight color only where alpha is positive. Hidden color at zero cannot be recovered by division.',
    experiment:'Inspect the gold band close to its right edge. Compare the bright straight color, the dimmer associated color and the gray coverage at the same coordinate.',
    rows:[
      ['alpha-channel','Alpha channel','White keeps the foreground, black lets the background through, and gray gives each a share. A single mask can control every color channel.',
       'Alpha records the final weight. It cannot tell you whether the cause was fine detail, glass or a blurred edge.',
       'Follow the fading right side of the canopy. Look for thin gray ropes under it.',
       'Show the foreground alpha as a grayscale plate. Preserve fractional coverage at the outline and inside transparent parts.',
       'Sample a clear pixel, an opaque pixel and a soft boundary. Compare alpha with the weight over a contrasting background.','transparency matte gray edge opacity'],
      ['straight-rgb','Straight RGB','Color stays bright as coverage falls because straight RGB and alpha are stored separately.',
       'At zero alpha the original color may be arbitrary or lost. Dividing by a very small alpha amplifies errors.',
       'The white stripe at the right stays bright although the small matte is nearly dark there.',
       'Inspect unassociated foreground color. Preserve alpha separately and guard the division at zero coverage.',
       'Compare equal paint at different opacities. Reassociate the channels and check the result against the starting composite.','unassociated alpha unpremultiply'],
      ['premultiplied-rgb','Premultiplied RGB','Multiplying color by alpha stores exactly the amount the foreground contributes to a normal over operation. A fading edge dims in the raw color view.',
       'Raw associated color viewed alone can look too dark. Applying alpha a second time makes a real fringe.',
       'Compare the right stripe to the left stripe. The right stripe contributes much less light.',
       'Store the color contribution in premultiplied form once and keep the original alpha. Label the convention in the handoff.',
       'For a linear red value of 0.8 at half coverage, expect 0.4 in the associated red channel. Test a soft edge over light and dark plates.','associated alpha premult']
    ],
    model({ship,sky},[m,size,x]){
      const f=transform(ship,x,0,0,size/100);
      for(let i=0;i<f.length;i+=4){
        const t=clip(1.38-((i/4)%456-x)/265,.07,1);
        for(let j=i;j<i+4;j++)f[j]*=t;
      }
      const a=alpha(f);
      return result(m===0?a:rgb(f,m===1),over(f,sky),m===0?rgb(f,true):a,
        ['White keeps the layer','Color before weighting','Color after weighting'][m],'Linear working RGB',m===0?'Straight color':'Alpha','Composite');
    }
  });
  g.study({
    group:'Fringes at import',question:'Why is there a dark or glowing outline around my transparent image?',
    selector:'Alpha treatment',controls:['Layer opacity/20 95 5/%','Backdrop brightness/0 100 5/%'],defaults:[65,70],
    links:[interpret,convert,pd],heading:'Count the multiplications',
    evidence:'With ordinary source-over, multiply straight color by alpha once. The sample starts from a softly filtered premultiplied layer. The dark fault applies alpha again. The bright fault adds the unweighted color directly, even where alpha is tiny. RGB clips at the display boundary in this exercise.',
    experiment:'Set opacity to 50%. Pin a fault and change only Alpha treatment. Switch between black and white backdrops and inspect the fine cords.',
    rows:[
      ['double-premultiply','Double premultiplication','A renderer treating associated color as straight applies alpha twice. Half-covered paint contributes a quarter of its original light.',
       'An incorrect black matte is only one possible cause. A shadow baked into the source remains after fixing the interpretation.',
       'Watch the dark band across the ropes and cream panels. Change the backdrop to white.',
       'Diagnose the dark fringe by checking for two alpha multiplications. Keep the matte and source contrast unchanged, then remove the extra weighting.',
       'For half opacity, expect half the foreground contribution. Inspect the result over black, gray and white.','black halo dark outlines premultiplied alpha'],
      ['unweighted-color','Straight RGB read as premultiplied','Using full color for a barely covered pixel adds too much light. Even a thin edge can make a bright fringe.',
       'Bright RGB at low alpha can be intentional for glowing elements. Correct only a layer meant to represent ordinary coverage.',
       'Reduce opacity on a dark backdrop. Notice how the unweighted foreground refuses to fade.',
       'Identify straight color passed into a premultiplied merge. Preserve the alpha channel and apply the missing weight once before combining.',
       'Check that ordinary paint fades toward the background at low coverage. Confirm intentional additive lights remain separate.','white halo bright fringe unassociated'],
      ['alpha-interpretation','Matching the alpha convention','Reading a file with the convention used to write it preserves both edge brightness and fractional transparency.',
       'Correct interpretation cannot remove spill or restore colors discarded at export.',
       'Check that the fading balloon becomes less visible without a dark cutout or a glowing fringe.',
       'Match the import setting to the alpha convention of each asset. Preserve soft edge coverage and avoid baking a background into the file.',
       'Composite at half opacity over black and white. Confirm one foreground contribution and one remaining background share at the edge.','alpha association straight premultiplied']
    ],
    model({soft},[m,opacity,b]){
      const f=scale(soft,opacity/100),a=alpha(f),y=b/100;
      const image=over(m===0?scaleColor(f,a):m===1?unweight(f):f,solid(y,y,y));
      return result(image,rgb(f,false),a,['Alpha applied twice','Alpha skipped','Alpha applied once'][m],
        'At center · '+[opacity*opacity/100,100,opacity][m].toFixed(1)+'% color','Coverage','Associated RGB');
    }
  });
  function scaleColor(p,a){
    const out=p.slice();
    for(let i=0;i<p.length;i+=4)for(let j=i;j<i+3;j++)out[j]*=a[i/4];
    return out;
  }
  function unweight(p){
    const out=p.slice();
    for(let i=0;i<p.length;i+=4)if(p[i+3]>1e-6)for(let j=i;j<i+3;j++)out[j]/=p[i+3];
    return out;
  }
  g.study({
    group:'Color at partial coverage',question:'Why does changing a curve on a cutout change the edge even at the same alpha?',
    selector:'Order',controls:['Power exponent/0.4 2.4 0.1','Coverage/15 100 5/%'],defaults:[1.8,55],
    links:[convert,exr],heading:'A power curve treats a dim contribution differently from dim paint',
    evidence:'Squaring color after weighting also squares the alpha factor. Unpremultiplying lets the operation act on the inferred paint first. A simple gain commutes with weighting, but a general curve does not. This demonstration uses a power function on each linear RGB channel and leaves alpha untouched.',
    experiment:'At 50% coverage compare exponent 2 and exponent 1. Check the center of the envelope first, then the soft edges.',
    rows:[
      ['associated-curve','Curve on weighted color','A nonlinear change to weighted RGB alters how the result depends on coverage. A dark power curve makes translucent paint disproportionately dim.',
       'A curve on weighted color can be intentional for light contributions. It is a poor match for correcting surface color independently.',
       'Set the exponent to 2. The flame and white panels appear much dimmer than the input suggests.',
       'Check whether a nonlinear adjustment runs on associated channels. Preserve alpha and expose a comparison against grading the unweighted paint.',
       'Set the exponent to one for a neutral control. Then compare a half-opaque sample at exponent two with its opaque counterpart.'],
      ['unpremult-grade','Unpremultiply before a curve','Dividing by nonzero alpha recovers the paint for the curve. Multiplying back restores the original amount of coverage.',
       'Noise becomes conspicuous near zero alpha. Preserve intentionally additive data on a separate path.',
       'Look for brighter thin details while the matte stays identical. The two orders agree at exponent 1.',
       'Unpremultiply ordinary foreground color before a nonlinear correction and premultiply afterward. Preserve coverage and guard zero alpha.',
       'Run a neutral curve and confirm the starting composite is unchanged. Check a nonlinear curve at two opacities and inspect tiny alpha for noise.']
    ],
    model({soft,sky},[m,gamma,amount]){
      const f=scale(soft,amount/100),out=f.slice();
      for(let i=0;i<f.length;i+=4){
        const a=m?f[i+3]:1;
        if(a>0)for(let j=i;j<i+3;j++)out[j]=a*(f[j]/a)**gamma;
      }
      return result(over(out,sky),over(f,sky),alpha(f),m?'Grade paint, then weight':'Grade the contribution',
        'Power '+gamma.toFixed(1),'Fixed alpha','Before curve');
    }
  });
  const merge=[
    {group:'Layer order',question:'How do I put the balloon in front without extending the round window?',
     ops:['over','under','atop','behind'],
     heading:'Color order and output shape are separate decisions',
     evidence:'The source is the balloon. The destination is a circular piece of the landscape. Over keeps both outer silhouettes. Atop keeps just the coverage of the lower layer. Destination variants reverse the roles. The checkerboard lies outside this two-layer operation.',
     experiment:'At 100% window opacity, slide the balloon across the left rim. Switch ordering and watch which silhouette appears in the lower mask.',
     rows:[
      ['source-over','Source over','The incoming layer covers the destination in proportion to its alpha. Both silhouettes survive in uncovered areas.',
       'This cannot crop a layer to a window or decide which object is nearer in 3D.',
       'The full balloon covers part of the window and extends left of the rim.',
       'Composite the incoming layer over the existing picture. Keep the destination visible wherever the incoming matte is clear.',
       'Check the source alone, the destination alone and their overlap. A fully opaque source pixel should hide the destination.'],
      ['destination-over','Destination over','Placing the existing picture on top lets a new layer fill its transparent gaps.',
       'An opaque base hides the incoming layer everywhere. A missing hole requires a mask first.',
       'The round landscape covers the balloon. Lower window opacity to reveal the hidden part.',
       'Put the incoming layer behind the existing picture. Preserve the base where its alpha is one.',
       'Check that the fill appears only in holes or through partial coverage. Test a base with no holes.'],
      ['source-atop','Source atop','The destination supplies the final silhouette. The incoming layer appears in its overlap without extending the edge.',
       'Lowering destination opacity also fades the incoming picture. Use a separate mask for an independently opaque insert.',
       'Watch the left rim cut the balloon. The resulting matte is a disk.',
       'Clip the incoming picture atop the destination, preserving the destination alpha across the overlap.',
       'Difference the output alpha against the destination alpha at full and partial opacity. Both differences should vanish.'],
      ['destination-atop','Destination atop','The source determines the output silhouette, while the existing picture takes priority inside it.',
       'The destination disappears outside the incoming shape. This loses the surrounding scene if no other layer supplies it.',
       'The landscape appears inside the balloon but the surrounding round window vanishes.',
       'Retain the source silhouette and lay the destination atop it. Preserve uncovered source detail.',
       'Check the output alpha against the incoming alpha. Inspect the priority of the destination in the overlapping area.']
     ]},
    {group:'Cutouts and holes',question:'How can I punch one layer out of another or keep only their shared area?',
     ops:['in','mask','out','stencil','xor'],
     heading:'Choose the surviving color and the region that keeps it',
     evidence:'In multiplies one layer by the other alpha. Out multiplies it by the remaining transparency. Exclusive-or adds the two out terms. These use continuous weights. Two overlapping half-opaque pixels yield alpha 0.5 under exclusive-or, even though fully opaque overlap would disappear.',
     experiment:'Start with an opaque landscape disk. Move the incoming balloon right, then reduce disk opacity to see how soft edges affect each cutout.',
     rows:[
      ['source-in','Source in','The overlap carries the incoming color. Existing coverage turns into a stencil and contributes no paint.',
       'Partially transparent stencils reduce coverage even inside the shape. A hard crop needs a different mask.',
       'Only balloon paint inside the round window remains.',
       'Keep source color inside the destination mask. Preserve the product of both alpha channels.',
       'Inspect both non-overlapping regions for transparency and the overlap for source color only.'],
      ['destination-in','Destination in','The incoming silhouette retains a piece of the existing picture. Its own color vanishes.',
       'A dark source can keep a bright background if its alpha is high. This operation ignores brightness.',
       'The disk is cut to the balloon shape. Find the mountains where a red stripe used to be.',
       'Use incoming alpha to keep the corresponding destination pixels. Preserve the original background color in that shape.',
       'Change the incoming color while retaining alpha. The result should stay fixed.'],
      ['source-out','Source out','The destination removes incoming color wherever it covers the source. Only exposed source pixels remain.',
       'Destination opacity softens the knockout. A translucent mask leaves a ghost of the supposedly removed shape.',
       'Only the portion of the balloon beyond the left rim survives at full opacity.',
       'Remove source pixels under the destination. Preserve all source detail outside that coverage.',
       'Test clear and opaque mask pixels. At 50% destination alpha, only half the original source contribution should remain.'],
      ['destination-out','Destination out','The incoming shape acts as an eraser. A soft stroke cuts a shallow hole in the destination.',
       'Erasing directly can destroy earlier contents. Keep the original layer or retain the erase mask separately.',
       'Look through the balloon-shaped hole in the circular landscape.',
       'Cut the source silhouette out of the destination without painting the source RGB. Keep a reversible copy of the erase mask.',
       'Check that clear incoming pixels leave the base intact, and opaque ones remove every destination channel.'],
      ['exclusive-or','Exclusive-or','Each layer keeps its portion outside the other. The overlap of two opaque shapes becomes a hole.',
       'Fractional coverage leaves light in the overlap. This operation uses continuous weights.',
       'With an opaque disk, the checkerboard appears where the bright canopy and landscape overlapped.',
       'Retain the non-overlapping parts of both layers. Preserve their original colors away from the join.',
       'Check the two disjoint regions, full overlap and a pair of half-alpha samples. Expect final alpha 0.5 in the last case.','porter duff xor']
     ]}
  ];
  for(const {ops,...chapter} of merge)g.study({...chapter,selector:'Operator',links:[pd,canvas],
    controls:['Balloon offset/-96 36 2/ px','Window opacity/25 100 5/%'],defaults:[-60,100],
    model({ship,sky},[m,x,a]){
      const s=move(ship,x),d=scale(sky,scaleMask(circle(262,149,134),a/100)),p=compose(s,d,ops[m]);
      return result(p,over(s,d),alpha(p),'Source · balloon    /    Base · window','Window '+a+'%','Output alpha','Inputs stacked');
    }
  });
  function scaleMask(m,k){
    for(let i=0;i<n;i++)m[i]*=k;
    return m;
  }
  g.study({
    group:'Overlapping layers',question:'Why does a faded group look different from fading every item separately?',
    selector:'Assembly',controls:['Fade level/10 95 5/%','Horizontal separation/0 180 2/ px'],defaults:[55,94],
    links:[isolate,pd],heading:'Check the overlap before you change the opacity',
    evidence:'Group opacity weights the finished stack once. Fading the layers first lets lower layers show through the upper one. With two originally opaque layers at half strength, source-over gives 0.75 combined coverage. The plus example instead sums associated color and alpha and clips each channel to one.',
    experiment:'Set both layers to 50%. Inspect the matte at the center as you change the assembly method. Compare the two upper white stripes for clipping.',
    rows:[
      ['group-opacity','Group opacity','A stack merged at full opacity preserves its internal occlusion. Fading the finished result reveals the background evenly.',
       'The rear object cannot become visible through the front one if they were merged first.',
       'The front balloon keeps a single clear set of stripes. Their overlap stays at the same gray in the matte.',
       'Isolate and composite the layers first, then fade the group as one object. Keep internal ordering fixed.',
       'Compare the alpha of a fully covered overlap with a fully covered single layer after the same fade. They should match.'],
      ['layer-opacity','Per-layer opacity','Fading each layer before merging opens a path for the one behind it. Overlapping regions cover more than either layer alone.',
       'Stacking many translucent layers can become nearly opaque even when each looks faint alone.',
       'Look for a second set of stripes and a lighter gray overlap in the mask.',
       'Apply opacity independently to each layer before merging them in the original order.',
       'With two half-opaque layers over transparency, confirm that the overlap reaches 0.75 alpha while a single layer stays at 0.5.'],
      ['lighter-plus','Additive composite','Adding the two weighted contributions keeps light from both plates. A bright overlap can accumulate faster than either input.',
       'Ordinary opaque objects need occlusion. This bounded example clips bright values, which loses highlight detail.',
       'Increase Fade level. Look for stripes washing out where two bright panels overlap.',
       'Add the two light contributions in linear RGB. Preserve the original source plates and specify a policy for alpha and out-of-range values.',
       'Measure an overlap before and after the output clamp. Keep the intended highlight information in the working file.','porter duff lighter plus add']
    ],
    model({ship,sky},[m,a,d]){
      const s=move(ship,d/2),b=move(ship,-d/2),t=a/100,input=over(s,b);
      const out=m?compose(scale(s,t),scale(b,t),m===1?'over':'plus'):scale(input,t);
      return result(over(out,sky),input,alpha(out),'Opaque overlap after fade',
        'Alpha '+[t,2*t-t*t,Math.min(1,2*t)][m].toFixed(2),'Combined alpha','Full strength');
    }
  });
  g.study({
    group:'Choosing a matte',question:'Why are the dark stripes disappearing when I use this picture as a mask?',
    selector:'Mask from',controls:['Offset/-90 90 2/ px','Mask strength/20 100 5/%'],defaults:[0,85],
    links:[mask,exr],heading:'A mask decides visibility independently of what it reveals',
    evidence:'An alpha mask uses coverage. A luminance mask uses brightness weighted by coverage. This study takes a weighted sum of linear sRGB and then compares it with reading one channel instead. The colored input is a stencil. It never supplies the visible stars or cloth colors.',
    experiment:'Move the stencil to the right and compare the badge hole, the blue shadow and the bright seams. Keep mask strength fixed.',
    rows:[
      ['alpha-mask','Alpha mask','Reading only coverage keeps dark and light paint equally solid. Transparent rigging still fades.',
       'A fully opaque grayscale image has a solid alpha mask even where its RGB is black.',
       'The dark red envelope and the pale cream stripe both reveal the same landscape strength.',
       'Drive the reveal with the stencil alpha, preserving the underlying landscape colors and all fractional coverage.',
       'Change the stencil paint without changing its opacity. The reveal should stay fixed.'],
      ['luminance-mask','Luminance mask','Bright parts expose more of the picture. Dark paint conceals it even when the stencil itself is opaque.',
       'Different transfer functions and channel weights change intermediate grays. Define the working space.',
       'The pale cloth reveals the mountains much more clearly than the dark folds.',
       'Generate a luminance mask from linear sRGB weighted by the original coverage. Preserve color in the layer being revealed.',
       'Check white, black, transparent white and a saturated green against the documented weighting.'],
      ['channel-mask','Single-channel mask','Choosing just one channel isolates color differences that may be weak in the combined brightness signal.',
       'Other objects sharing that channel can leak through. This example reads red and includes alpha weighting.',
       'Compare how little the green badge reveals against how much the red panels reveal.',
       'Use a named color channel as a matte, retaining its alpha weighting. Leave the picture below unchanged.',
       'Compare equal red values with different blue and green channels. Their reveal should be identical.']
    ],
    model({sky,ship},[m,x,a]){
      const source=move(ship,x),matte=m===0?alpha(source):m===1?luminance(source):alpha(source).map((_,i)=>source[i*4]);
      scaleMask(matte,a/100);
      return result(over(scale(sky,matte),solid(.008,.015,.027)),source,matte,['Coverage','Linear brightness','Red contribution'][m],
        'Strength '+a+'%','Reveal mask','Stencil source');
    }
  });
})();
