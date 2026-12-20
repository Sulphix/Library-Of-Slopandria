// Decorative treatments are real styles on the existing local artwork.
// The CSS, background status and numerical readouts stay available without an image.
(() => {
  const {study,css,mdn,spec,art,px,thumb}=window.guide.shop;
  const backgrounds=spec('Backgrounds and borders','css-backgrounds-3/');
  const radius=(m,r)=>[r+'px',r+'%',r*2+'px / '+r+'px',r+'px 0'][m];
  study({
    group:'Corner geometry',question:'Why does a rounded button turn into an oval when I stretch it?',start:'percent-corners',
    controls:['Box width/160 400 10/ px','Box height/78 166 4/ px','Radius value/8 50 2//Pixels or percentages as shown in the applied rule.'],defaults:[300,110,40],
    links:[css('Corner radii','border-radius'),backgrounds],
    heading:'One number can describe two different radii',
    evidence:'Percentage radii use box width for the horizontal radius and height for the vertical one. An absolute length normally gives the same distance on both axes. Values separated by a slash set the two axes independently. When adjacent corners would overlap, the browser reduces the radii proportionally. The dashed frame is the original border box.',
    experiment:'At width 300 and height 110, choose a value of 50. Compare a 50 px corner with 50% and with a 100 by 50 px ellipse. Then widen the box without changing its height.',
    rows:[
      ['pixel-corners','Circular corners','A length gives the corner the same horizontal and vertical radius until the available space limits it.','Small boxes can force the browser to reduce large requested radii.','Change only the width. The corner arc normally keeps its shape.','Set a length-based corner radius. Preserve the button height and content inset. Verify small and wide versions, including overlapping requested corners.'],
      ['percent-corners','Percentage corners','A percentage uses the corresponding dimension on each axis. A wide rectangle therefore acquires elliptical corners.','Half the width and half the height give a full ellipse, which can pinch text near the sides.','Keep the value at 50 and widen the box. Follow the top and side curves.','Use percentage radii when the silhouette should scale with the box. Keep the text centered and compare a square and a wide label at both ends of the size range.'],
      ['elliptical-corners','Independent radii','Separate horizontal and vertical lengths create an elongated arc without relying on the box’s aspect ratio.','Large values can be scaled down when the corners run into each other.','The horizontal reach is twice the vertical reach before clamping.','Specify independent horizontal and vertical corner radii. Preserve the box dimensions and check the curve at the narrowest supported size.'],
      ['alternating-corners','Opposite corners','A two-value shorthand can round one diagonal pair and leave the other two corners square.','An asymmetric shape can imply a direction that conflicts with the surrounding flow.','Find the two corners that stay on the dashed rectangle.','Round the intended opposite corners while keeping the other pair square. Preserve the component footprint. Verify the silhouette and direction in a mirrored layout.']
    ],
    recipe:([m,w,h,r])=>`.label { width: ${w}px; height: ${h}px; border-radius: ${radius(m,r)}; }`,
    page([m,w,h,r]){
      return {w:454,
        html:'<div class="desk"><div class="frame"><div class="label">Studio · 04</div></div></div>',
        css:`& .frame{width:${w}px;outline:1px dashed #7b6546;margin:auto}
          & .label{display:grid;place-items:center;height:${h}px;border-radius:${radius(m,r)};background:#14574c;color:white;font:650 18px/1.3 Georgia,serif}`,
        mount:({find,report})=>()=>{const el=find('.label');report('Label '+px(el.offsetWidth)+' × '+px(el.offsetHeight),'Requested '+radius(m,r))}
      };
    }
  });
  const boxes=['border-box','padding-box','content-box'];
  const layerCss=`& .face{margin:auto;min-height:194px;border-style:dashed;border-color:#26423677;background-position:top left;background-repeat:no-repeat;border-radius:6px;position:relative}
    & .space{min-height:106px;outline:2px dotted #60351d;display:flex;align-items:end;justify-content:end}
    & .space span{padding:5px 9px;background:#fffaf0;color:#3f352a;font-size:13px;font-weight:650}`;
  const layerHtml='<div class="desk"><div class="stripe"><div class="face"><div class="space"><span>Content edge</span></div></div></div></div>';
  const decoration=(m,p,b)=>{
    const origin=m>=3?boxes[m-3]:'border-box',clip=m>=3?'border-box':boxes[m];
    return `padding: ${p}px;
  border-width: ${b}px;
  background-origin: ${origin};
  background-clip: ${clip};`
  };
  study({
    group:'Background boundaries',question:'Why can I see the background through a translucent border?',start:'clip-padding',
    choices:['Paint under border','Paint to padding','Paint content only','Origin at border','Origin at padding','Origin at content'],
    controls:['Padding/10 48 2/ px','Border width/6 26 2/ px'],defaults:[24,16],
    links:[backgrounds,css('Background painting area','background-clip'),css('Background positioning area','background-origin')],
    heading:'Where an image begins and how much can be painted',
    evidence:'The first three studies keep the image origin fixed and move only the painting boundary. The last three keep painting under the dashed border and change the reference box for the image. An amber base color behind the local illustration makes a shifted image easy to distinguish from the green hatch where painting is excluded.',
    experiment:'Compare the first three techniques and follow the same picture detail at the upper left. Now compare the last three. The image moves with its origin, while the amber background still shows through the border.',
    rows:[
      ['clip-border','Paint under the border','The background can continue beneath a translucent or dashed border. Gaps reveal the picture or base color.','A pale border can look muddy when dark image details show through it.','Inspect the space between the dashes at the upper left.','Paint the background through the border box. Preserve border style and image origin. Verify the result over translucent and solid edges.'],
      ['clip-padding','Stop at the padding edge','Clipping to the padding box keeps the background inside the border. The striped surface shows through its gaps.','The picture can be cut off because clipping does not move its positioning origin.','Watch the upper left picture edge remain in place as the border grows.','Clip the background to the padding box. Keep the border and origin fixed. Inspect all four edges and adjust image position separately if needed.'],
      ['clip-content','Paint the content only','The painting boundary moves inside both the border and padding. The surrounding surface appears around the content.','A large inset can hide much of the image even when it still has the same size.','Compare the green hatch with the dotted content boundary.','Restrict background paint to the content box. Preserve the image dimensions. Test multiple padding values for accidental cropping.'],
      ['origin-border','Origin at the border','The image’s positioning area starts at the outer edge, so a top-left image can sit below the border.','Changing border thickness can obscure different parts of the picture.','Increase the border and follow the upper left corner of the artwork.','Anchor the decorative image at the border box. Preserve the background clip. Check whether a thicker edge covers essential details.'],
      ['origin-padding','Origin at the padding edge','The border is excluded from the positioning area. The illustration begins just inside it.','The base color can still paint under the border when the clip includes it.','Look at the amber behind the dashes and the image just inside them.','Position the background relative to the padding box. Keep the painting boundary unchanged. Test a wider border and compare the inset.'],
      ['origin-content','Origin at the content edge','Padding joins the border in setting the image’s starting point. The picture follows the dotted content edge.','Moving the origin alone does not confine the image to the content box.','Increase padding and follow the illustration’s upper left corner.','Start the decoration at the content edge. Preserve padding and background color. Verify alignment after changing the component spacing scale.']
    ],
    recipe:v=>`.face {
  background: #eab171 url("collection.svg") left top / 190px auto no-repeat;
  border-style: dashed;
  ${decoration(...v)}
}`,
    page(v){
      return {w:420,html:layerHtml,css:layerCss+`& .face{background-image:url("collection.svg");background-color:#eab171;background-size:190px auto;${decoration(...v)}}`,
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.face'));report('Origin '+cs.backgroundOrigin,'Clip '+cs.backgroundClip)}
      };
    }
  });
  const repeat=['repeat','space','round','no-repeat'];
  study({
    group:'Tiling patterns',question:'How can I stop a repeated background cutting off half a motif?',
    controls:['Strip width/240 540 10/ px','Motif width/52 116 4/ px'],defaults:[420,92],
    links:[css('Pattern repetition','background-repeat'),css('Background dimensions','background-size'),backgrounds],
    heading:'Keep the size, keep whole repeats, or adjust the tile',
    evidence:'These strips have one row of images. Repeat keeps the requested tile width and can clip the end. Space spreads whole images apart. Round adjusts the width to fit a whole number. No-repeat uses one image. The height is deliberately fixed to isolate horizontal changes. The counts in the readout are predictions from the requested sizes.',
    experiment:'Use a 420 px strip and 92 px tile. Compare the cut edge, the exposed strips between images and the changed image width. Increase the strip width a few pixels at a time.',
    rows:[
      ['tile-repeat','Continuous repeat','Repeated motifs continue until they cover the strip. A partial motif is painted at the edge when the widths do not divide evenly.','A clipped symbol can look like missing content.','Inspect the last vessel on the right.','Repeat a decorative motif without gaps. Keep its size and left anchor. Test an exact multiple and a strip a few pixels wider.'],
      ['tile-space','Space whole tiles','The browser places whole images at the ends and divides the spare room into gaps.','The spacing can jump when another tile fits. A single tile cannot fill both edges.','Find the amber gaps while the motifs preserve their width.','Use space repetition on a decorative strip. Preserve the requested motif dimensions. Verify the first and last image with several widths.'],
      ['tile-round','Resize repeats','Rounding changes the tile size to fit a whole count without a partial repeat.','A fixed height can distort the tile when its width is adjusted.','Compare the apparent vessel widths with Continuous repeat.','Round the horizontal repeat count. Preserve the strip height where appropriate. Check motif distortion and count changes near a threshold.'],
      ['single-motif','Single motif','A single decorative background stays at the chosen position without filling the unused space.','The image cannot cover the full strip when its requested width is smaller.','Widen the strip and watch the plain remainder grow.','Render one background motif without repetition. Keep its anchor. Check how the surrounding color fills wider and narrower variants.']
    ],
    recipe:([m,w,t])=>`.strip {
  width: ${w}px;
  background-image: url("motif.svg");
  background-size: ${t}px 60px;
  background-repeat: ${repeat[m]} no-repeat;
}`,
    page([m,w,t]){
      const predicted=[Math.ceil(w/t),Math.floor(w/t),Math.round(w/t),1][m];
      return {w:w+36,html:'<div class="desk"><div class="sample-title">GLAZE BORDER</div><div class="print"></div></div>',
        css:`& .print{width:${w}px;height:60px;background-color:#dc944d;background-image:url("motif.svg");background-position:0 0;background-size:${t}px 60px;background-repeat:${repeat[m]} no-repeat;outline:1px solid #8e633b}`,
        mount:({report})=>()=>report('Expected motifs '+predicted+(m===0&&w%t?' including a partial tile':''),m===2?'Estimated tile '+px(w/predicted):'Tile '+px(t))
      };
    }
  });

  const gradient=name=>mdn('The '+name+' function','CSS/Reference/Values/gradient/'+name);
  const pattern=(m,p,c)=>{
    const a=tones[c],b='#f6d79d';
    return [
      `linear-gradient(90deg, ${a}, ${b} ${p}%)`,
      `linear-gradient(90deg, ${a} ${p}%, ${b} ${p}%)`,
      `radial-gradient(circle at 30% 50%, ${a}, ${b} ${p}%)`,
      `conic-gradient(from 0deg, ${a} ${p}%, ${b} ${p}%)`,
      `repeating-linear-gradient(90deg, ${a} 0, ${b} ${p}%)`
    ][m]
  };
  const tones=['#14574c','#a03d20','#464082'];
  study({
    group:'Gradient stops',question:'How can I get a crisp color split instead of a soft gradient?',start:'hard-stop',
    controls:['Stop/8 92 2/%','Pigment/Pine,Rust,Indigo'],defaults:[38,0],
    links:['linear-gradient','radial-gradient','conic-gradient','repeating-linear-gradient'].map(gradient),
    heading:'A stop belongs to a line, a radius or a turn',
    evidence:'Two different colors at the same stop create an abrupt change. A radial ramp follows distance from its center. In a conic gradient the percentage is a fraction of a turn. In the repeated strip the first and last stops set the period. The image is decorative. Important information would also need a text equivalent.',
    experiment:'Set the stop to 50%. Compare the point where a smooth ramp ends with a hard split at the same position. In the angular example it spans half a turn. In the repeating strip halve the value to double the repetition rate.',
    rows:[
      ['linear-ramp','Linear ramp','Moving the final light stop changes the distance available for the color transition. The final color continues beyond it.','A small stop value can make the ramp appear almost solid.','Follow the edge where the color first becomes uniformly sand.','Set a linear transition along the intended axis. Preserve both endpoint colors. Check start and finish at two container widths.'],
      ['hard-stop','Hard color stop','Giving two colors the same position leaves no distance for a blend between them.','A crisp split can cross text or land between device pixels at a particular scale.','Find the single vertical boundary and move it without changing either color.','Use coincident stops for a crisp division. Preserve the palette. Verify the boundary at multiple zoom levels and check any text placed above it.'],
      ['radial-ramp','Radial ramp','Color spreads from a point along increasing radii. Moving the end stop changes how far the glow reaches.','An off-center ramp can reach different box edges at different times.','The dark source stays left of center while the transition expands.','Place a radial highlight behind the focal detail. Keep the underlying image. Test where the falloff meets each edge in a wide and a tall panel.'],
      ['conic-sweep','Conic sweep','Color positions run around the center. A stop at one quarter of a turn makes a quadrant.','A color wedge alone cannot communicate a value to everyone. Use text for meaningful data.','At 50%, follow the split from twelve o’clock to six.','Use a conic background for a decorative sweep. Preserve the starting angle. Verify quarter and half turns and provide a text value for meaningful progress.'],
      ['repeated-ramp','Repeating ramp','After reaching the final stop, the gradient begins the pattern again. A shorter interval fits more repeats.','Mismatched first and last colors create a visible seam at every restart.','Lower the stop and count the dark restarts.','Use a repeating gradient for regular bands. Keep the two endpoint colors. Check repeat spacing and whether each seam should remain visible.']
    ],
    recipe:v=>`.panel { background-image: ${pattern(...v)}; }`,
    page(v){
      const texture=pattern(...v),supported=CSS.supports('background-image',texture);
      return {
        html:'<div class="desk"><div class="sample-title">GLAZE SWATCH</div><div class="tint" role="img" aria-label="Decorative glaze gradient"></div></div>',
        css:`& .tint{height:184px;border-radius:8px;background:#d7e3d8;background-image:${texture}}`,
        unsupported:supported?'':'This gradient syntax is unavailable. The swatch uses its plain fallback.',
        mount:({find,report})=>()=>report(getComputedStyle(find('.tint')).backgroundImage.split('(')[0],v[0]===3?'Sweep '+(v[1]*3.6).toFixed(1)+'°':'Stop '+v[1]+'%')
      };
    }
  });
  const mix=mdn('Mixing two colors','CSS/Reference/Values/color_value/color-mix');
  const spaces=['srgb','srgb-linear','oklab','oklch shorter hue','oklch longer hue'];
  const pigments=[['#232324','#fefef9'],['#165342','#e19347'],['#285fc6','#de4354']];
  const blend=(m,p,c)=>`color-mix(in ${spaces[m]}, ${pigments[c][0]}, ${pigments[c][1]} ${p}%)`;
  study({
    group:'CSS color interpolation',question:'Why does the same pair of colors make a different midpoint in CSS?',start:'mix-oklab',
    controls:['Second color/5 95 5/%','Endpoints/Blue and red,Pine and gold,Ink and paper'],defaults:[50,0],
    links:[mix,mdn('Interpolation spaces','CSS/Reference/Values/color-interpolation-method'),mdn('Hue paths','CSS/Reference/Values/hue-interpolation-method')],
    heading:'Keep the endpoints fixed and change the route',
    evidence:'A color mix interpolates coordinates in the selected space. Encoded sRGB values and linear-light values have different midpoint brightness. OKLab aims for more even perceived differences. The polar OKLCH representation allows a choice of hue path. The computed CSS value can differ from what a display can reproduce. Compare the swatches on the same screen.',
    experiment:'Use Ink and paper to compare encoded and linear-light interpolation at 50%. Switch to Blue and red for the two hue paths. Leave endpoints fixed when changing the color space.',
    rows:[
      ['mix-srgb','Encoded sRGB mix','The browser interpolates the encoded red, green and blue components. This gives a familiar arithmetic midpoint in those coordinates.','Encoded values are nonlinear with respect to emitted light. A midpoint can look darker than expected.','Compare the 50% ink and paper mixture with Linear light.','Mix the tokens in sRGB when matching an existing encoded ramp. Keep the endpoint values. Verify the midpoint and contrast of any text placed over it.'],
      ['mix-linear','Linear light','Removing the transfer curve before interpolation gives a different energy relationship between the endpoints.','Equal steps in linear light do not necessarily look equally spaced.','Inspect the brighter midpoint of the dark and light pair.','Use linear-light sRGB for the intended blend. Preserve the same color weights. Compare neutral and saturated pairs and inspect the rendered midpoint.'],
      ['mix-oklab','OKLab mix','Mixing in OKLab follows a straight line in a space designed for perceptual comparisons.','The result can still lose chroma and may require mapping to the display gamut.','Compare the blue and red middle swatch against both sRGB versions.','Generate intermediate interface colors in OKLab. Preserve endpoint tokens. Check perceived spacing and actual text contrast at every step.'],
      ['mix-short-hue','Shorter hue path','A polar hue interpolation can take the shorter arc around the color wheel. The chosen arc controls which intermediate hues appear.','Hue is poorly defined near neutral colors. Start with two visibly colored endpoints.','Use blue and red. Move from 25 to 75 percent and note the intermediate hue.','Interpolate two saturated accents along the shorter OKLCH hue path. Preserve the chosen proportions and check intermediate swatches on the target display.'],
      ['mix-long-hue','Longer hue path','Choosing the longer arc can make the middle pass through a very different hue while the endpoints stay fixed.','Unexpected greens or yellows can change the meaning of status colors.','Compare both hue paths at 50% with the saturated pair.','Use a longer hue path only when the intermediate colors are intentional. Keep the endpoints. Inspect the complete sequence for unintended semantic colors.']
    ],
    recipe:([m,p,c])=>`.mix { background: ${blend(m,p,[2,1,0][c])}; }`,
    page([m,p,c]){
      const index=[2,1,0][c],colors=pigments[index],mix=blend(m,p,index),ok=CSS.supports('background-color',mix);
      return {
        html:`<div class="desk"><div class="sample-title">${spaces[m].toUpperCase()} · ${100-p}% + ${p}%</div><div class="ramp"><div></div><div class="mix"></div><div></div></div><p class="shop-tip">${colors[0]} · mixture · ${colors[1]}</p></div>`,
        css:`& .ramp{display:grid;grid-template-columns:1fr 2fr 1fr;height:164px;border-radius:8px;overflow:hidden;border:1px solid #816c5233}
          & .ramp>div:first-child{background:${colors[0]}}
          & .mix{background-color:${mix}}
          & .ramp>div:last-child{background:${colors[1]}}`,
        unsupported:ok?'':'This color mix is unavailable. The middle of the sample stays transparent.',
        mount:({find,report})=>()=>report('Browser result '+getComputedStyle(find('.mix')).backgroundColor)
      };
    }
  });
  const shadow=(m,y,d)=>[
    `box-shadow: 0 ${y}px ${d}px #24171375`,
    `filter: drop-shadow(0 ${y}px ${d}px #24171399)`,
    `box-shadow: inset 0 ${y}px ${d}px #24171375`,
    `box-shadow: 0 2px 3px #24171345, 0 ${y}px ${d}px #24171360`
  ][m];
  study({
    group:'Shadows around artwork',question:'Why is the shadow a rectangle around a transparent icon?',start:'alpha-shadow',
    controls:['Vertical offset/2 24 2/ px','Softness/0 24 2/ px'],defaults:[14,8],
    links:[css('Box shadow','box-shadow'),mdn('Alpha-shaped drop shadows','CSS/Reference/Values/filter-function/drop-shadow')],
    heading:'Compare the element’s frame with its painted pixels',
    evidence:'The sample is an SVG vase inside a transparent rectangular wrapper. Box-shadow follows the wrapper’s border shape. The drop-shadow filter uses the alpha of the rendered input. An inset shadow appears inside the box. Multiple box shadows stack with the first listed on top. The two blur parameters do not describe exactly the same blur kernel.',
    experiment:'Reduce softness to zero and inspect the bottom silhouette. Then increase offset and compare the sharp near shadow in the layered example with the softer distant one.',
    rows:[
      ['frame-shadow','Frame shadow','A box shadow follows the border box, including its rounded corners, without inspecting transparent picture pixels.','A silhouette on a transparent surface can appear to sit on an unexpected invisible rectangle.','Follow the shadow along the full lower edge of the frame.','Use a box shadow for the entire card. Keep the element bounds and radius. Verify the bottom and corner shadows over light and dark surfaces.'],
      ['alpha-shadow','Silhouette shadow','A drop-shadow filter derives the shadow shape from the alpha of the input. The open space around the vase stays clear.','An opaque wrapper changes the alpha shape back into a rectangle. Filter effects can also create a stacking context.','Set softness to zero and compare the foot of the vase with the frame.','Apply drop-shadow to the transparent artwork. Keep the wrapper clear and preserve its dimensions. Inspect the silhouette against a contrasting background.'],
      ['inset-shadow','Inset shadow','An inset shadow places darkness inside the edge. That can suggest a recessed slot around an object.','Heavy inner shading can muddy details close to the border.','Look at the upper edge when the shadow is offset downward.','Create a recessed frame with an inset shadow. Preserve the content. Verify that controls and text near the edge remain clear at small sizes.'],
      ['layered-shadow','Layered shadows','A tight shadow near the box can coexist with a broad, offset shadow. The two parts can be adjusted independently.','Multiple dark layers accumulate opacity and can make neighboring objects visually merge.','Increase the offset. A thin near shadow stays in place.','Compose a short contact shadow and a softer second shadow. Preserve the card shape. Test adjacent cards and compare each layer in isolation.']
    ],
    recipe:v=>`.frame { ${shadow(...v)}; }`,
    page(v){
      return {
        html:`<div class="desk"><div class="board"><div class="paper">${art()}</div></div></div>`,
        css:`& .board{display:grid;place-items:center;background:#f1d9b2;border-radius:8px;padding:24px 12px 52px}
          & .paper{width:168px;background:transparent;border-radius:8px;${shadow(...v)}}`,
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.paper'));report(cs.filter==='none'?'Box shape':'Alpha shape','Offset '+px(v[1]),'Softness '+px(v[2]))}
      };
    }
  });

  const reveal=(m,amount,x)=>[
    `clip-path: circle(${amount}% at ${x}% 50%)`,
    `clip-path: ellipse(${amount}% ${Math.round(amount*1.6)}% at ${x}% 50%)`,
    `mask-image: radial-gradient(circle closest-side at ${x}% 50%, #000 ${amount}%, transparent 100%)`,
    `mask-image: linear-gradient(90deg, transparent ${x-amount}%, #000 ${x}%, transparent ${x+amount}%)`
  ][m];
  study({
    group:'Masks and clipping',question:'How do I fade a photograph into the page instead of cutting it out?',start:'alpha-mask',
    controls:['Extent/12 48 2/%','Center/20 80 2/%'],defaults:[32,48],
    links:[css('Clipping paths','clip-path'),css('Mask images','mask-image')],
    heading:'A geometric boundary or a range of transparency',
    evidence:'Clip-path defines a region to retain, while a gradient mask can make part of the picture translucent. An ordinary CSS gradient mask uses alpha here. The green hatch behind the illustration reveals what shows through. Each function has its own percentage reference. Compare the edge treatment rather than interpreting the same number as an identical radius.',
    experiment:'Move the center to the right. Compare the crisp paths with the two smooth masks. Increase Extent in Radial mask and inspect how much of the center remains fully opaque.',
    rows:[
      ['clip-circle','Circular clip','A circular clipping region cuts a crisp opening through the rectangular image while the original layout box keeps its size.','A small or off-center circle can remove the subject entirely.','Slide the center across the shelf. The hatch appears right at the circular edge.','Crop the image with a circular clip. Keep the underlying image proportions and box size. Test focal points near both edges at multiple aspect ratios.'],
      ['clip-ellipse','Elliptical clip','Independent horizontal and vertical radii let an oval adapt to the image dimensions.','A change of container ratio can also change the apparent shape of a percentage-based ellipse.','Follow the top and side edges as the two radii grow.','Apply an elliptical clip with deliberate horizontal and vertical radii. Keep the full image source. Check whether the opening still contains the focal point when resized.'],
      ['alpha-mask','Radial mask','The center stays opaque and then the image gradually gives way to the surface underneath. Alpha controls how much survives.','A smooth fade can wash out details or reveal a distracting pattern underneath.','Look at where the hatch begins to show through the vessels.','Use a radial alpha mask to soften the image boundary. Preserve the subject’s fully opaque area. Test over a plain and a patterned surface.'],
      ['linear-mask','Linear mask','A linear mask can reveal a central region and fade both sides into the surrounding background.','Fades near important details can lower local contrast before the image fully disappears.','The fade follows parallel vertical lines. Move the center and inspect both sides.','Fade the photograph at its sides with a linear alpha mask. Preserve critical details and all text outside the masked layer. Check both edges at different widths.']
    ],
    recipe:v=>`.image { ${reveal(...v)}; }`,
    page(v){
      const rule=reveal(...v);
      return {w:456,html:`<div class="desk"><div class="stripe">${thumb}</div></div>`,
        css:`& .stripe img{width:100%;${rule}}`,
        unsupported:CSS.supports(rule)?'':'This browser cannot apply the selected clipping or masking rule. The complete illustration is visible.',
        mount:({find,report})=>()=>{const el=find('img');report('Layout '+px(el.offsetWidth)+' × '+px(el.offsetHeight),'Center '+v[2]+'%')}
      };
    }
  });
  const blur=(m,b)=>[
    `.card { filter: blur(${b}px); }`,
    `.card { backdrop-filter: blur(${b}px); }`,
    `.photo { filter: blur(${b}px); }`
  ][m];
  study({
    group:'Blur placement',question:'How do I blur the picture behind a card without blurring the words?',start:'backdrop-blur',
    controls:['Blur/0 12/ px','Panel alpha/20 94 2/%'],defaults:[5,64],
    links:[css('Filtering an element','filter'),css('Filtering what is behind it','backdrop-filter')],
    heading:'Choose the pixels that enter the filter',
    evidence:'A filter on a component processes the component and its descendants. Backdrop-filter processes the backdrop seen through that component. A sufficiently transparent panel lets the result show through. Blurring the image itself softens the whole image independently of the card. The demonstration uses a local illustration with a separate heading layer.',
    experiment:'Compare the lettering, the vessels directly behind it and the image outside the card. With backdrop blur selected, raise panel alpha and see why a nearly opaque surface can hide the effect.',
    rows:[
      ['foreground-blur','Component blur','Filtering the whole card softens both its painted background and the words inside.','Even a small blur can harm text legibility. The photograph behind the card stays sharp here.','Look at the letter edges and the card perimeter.','Apply a foreground filter only to intentionally blurred material. Keep readable labels outside the filtered subtree. Verify the final text at normal size.'],
      ['backdrop-blur','Backdrop blur','A backdrop filter softens what is visible through a translucent panel. The panel’s own text can remain sharp.','An opaque fill hides the effect. Low opacity can make foreground contrast depend on the picture.','Look at the vessel edge through the panel and compare it with the outer image.','Blur the backdrop of the translucent label. Preserve sharp text and include a readable fallback fill. Check busy images and browser support.'],
      ['image-layer-blur','Separate image blur','Filtering only the image leaves the overlaid card untouched while softening the entire photograph.','A blur can bleed near image edges. A clipped wrapper may be needed.','The vessels outside the panel soften as much as the ones underneath.','Blur a separate background image layer. Keep content outside it. Verify the outer image edges, text sharpness and crop at two sizes.']
    ],
    recipe:([m,b,a])=>`.card { background: rgb(255 250 235 / ${a}%); }\n${blur(m,b)}`,
    page([m,b,a]){
      return {w:510,html:`<div class="desk"><div class="scene"><div class="photo">${thumb}</div><div class="card"><h3>Quiet forms</h3><span>Collection 04</span></div></div></div>`,
        css:`& .scene{display:grid;place-items:center;overflow:hidden;border-radius:8px;background:#d9c6a9}
          & .scene>*{grid-area:1/1}
          & .photo{width:100%}
          & .card{position:relative;padding:16px 27px;background:rgb(255 250 235 / ${a}%);border:1px solid #fff9;border-radius:8px;text-align:center;color:#142e27;min-width:55%}
          & ${blur(m,b)}`,
        unsupported:m===1&&!CSS.supports('backdrop-filter','blur(1px)')?'Backdrop blur is unavailable. The card still has its fill.':'',
        mount:({report})=>()=>report('Blur '+px(b),'Panel opacity '+a+'%')
      };
    }
  });
  const alphaStyle=(m,p)=>[
    `background: #fffaf0; opacity: ${p/100};`,
    `background: rgb(255 250 240 / ${p}%);`,
    `background: #fffaf0; color: rgb(15 49 39 / ${p}%);`
  ][m];
  study({
    group:'Transparent surfaces',question:'Why does making the background transparent also fade my text?',
    controls:['Alpha/12 100 2/%','Backdrop/Pine,Clay,Indigo'],defaults:[54,0],
    links:[css('Element opacity','opacity'),mdn('Colors with alpha','CSS/Reference/Values/color_value')],
    heading:'Transparency can apply at different stages',
    evidence:'Group opacity affects the painted element as a whole, including descendants. A background color with alpha changes only that paint. A text color with alpha affects the letters on a solid fill. The example uses a visible pattern so you can distinguish a translucent surface from faded ink.',
    experiment:'At 54% compare the heading and patterned region. Raise alpha to 100%, where all three should converge. Then use a dark backdrop at low alpha and check readability.',
    rows:[
      ['group-opacity','Group opacity','Compositing the complete card at reduced opacity fades the surface and its text together.','A translucent group creates a stacking context and can make active text appear disabled.','Look for the stripe passing through the letters as well as the paper.','Apply group opacity only when the entire component should fade. Preserve layout. Compare title, background and interaction state at both opacity extremes.'],
      ['fill-alpha','Background alpha','An alpha channel on the background color lets the backdrop through without directly fading the text.','A fully opaque label can still be hard to read over a changing background.','The title stays dark as the paper becomes transparent.','Use an alpha background instead of fading the whole card. Preserve the ink color. Verify contrast over the lightest and darkest possible backdrops.'],
      ['ink-alpha','Text alpha','Transparency on text blends the letters with their surface while the card remains opaque.','Small or light text can quickly lose readability as its alpha falls.','The patterned backdrop remains hidden behind the paper while the title fades.','Change only the text’s alpha when intentional. Preserve the background and check the final rendered contrast of small and large labels.']
    ],
    recipe:([m,p])=>`.card { ${alphaStyle(m,p)} }`,
    page([m,p,c]){
      return {
        html:'<div class="desk"><div class="wall"><div class="card"><h3>Form &amp; finish</h3><span>New work from the studio</span></div></div></div>',
        css:`& .wall{padding:34px 20px;background-color:${tones[c]};background-image:repeating-linear-gradient(45deg,transparent 0 32px,#e6b987 32px 64px);border-radius:8px}
          & .card{max-width:330px;margin:auto;padding:21px;color:#0f3127;border-radius:8px;${alphaStyle(m,p)}}`,
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.card'));report('Opacity '+cs.opacity,'Fill '+cs.backgroundColor,'Ink '+cs.color)}
      };
    }
  });
})();
