// A controlled set of transparent surfaces. Intersections are evaluated per
// sample in the WebGL shader. The CPU reference uses a frontal projection.
const blendBench=(()=>{
 const {field:f,dial,chapter,hud,rad,clamp}=engineLab
 const {floor,round,abs,min,max,sin,cos,hypot}=Math
 const add=chapter(21,'blend','Transparency & compositing',fallback)
 const order=['Godot · Transparency sorting limits','https://docs.godotengine.org/en/stable/tutorials/3d/3d_rendering_limitations.html#transparency-sorting']
 const rules=['Three.js · Transparency and geometry order','https://threejs.org/manual/pages/transparency.html']
 const material=['Three.js · Material properties','https://threejs.org/docs/pages/Material.html']
 const coverage=['Godot · Alpha scissor and alpha hash','https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html#transparency']
 const w3c=['W3C · Simple alpha compositing','https://www.w3.org/TR/compositing-1/#simplealphacompositing']
 const alpha=f('alpha','Opacity',10,95,5,65,'%','Fraction contributed by each layer in the ordinary over operation.')
 const offset=f('offset','Center spacing',.5,3.8,.1,1.8,'m','Horizontal separation of the two circular filter centers.')
 const shift=f('shift','Mask position',-1.6,1.6,.1,-.2,'m','Slide the sample against the fixed background.')
 const angle=f('angle','Crossing angle',10,65,5,35,'°','Rotate each filter this far in opposite directions.')
 const grain=f('grain','Cell size',1,12,1,5,'px','Group adjacent drawing-buffer samples so the pattern becomes easy to inspect.')
 const feather=f('feather','Ramp width',.1,1.8,.1,1.2,'m','Widen the transition from fully covered to fully clear.')
 const two=dial('enabled','Depth write',1,'0 leaves depth unchanged. 1 remembers the first layer’s depth.')
 const post=f('radius','Patch radius',1,2.2,.1,1.6,'m','Set the size of the central circular patch.')
 add('','Transparent draw order',order,{
   question:'Why do overlapping windows change color when I turn?',vague:'Fix the glass.',
   why:'An ordinary translucent layer covers part of the color already drawn. If you draw the near orange pane first and then the distant blue one, the blue pane takes too much of the overlap.',
   limit:'Sorting entire objects works only when one order fits all their overlapping pixels. Intersecting surfaces can need several pieces or an order-independent method.',
   prompt:'Sort isolated transparent panes back to front after opaque geometry. Keep their opacity fixed. Move the camera across the overlap and check which tint dominates.',
   note:'Godot describes sorting by object origin and explains why an origin can misrepresent a whole surface. The bench isolates the order operation on two parallel circular panes. The orange pane is nearer from the starting view.',
   experiment:'Pin the near-first view. Switch to far-first and inspect only the overlap. Increase opacity and see whether the order error becomes more obvious.',
   verify:'Compare each isolated pane, then their overlap. With equal opacity the nearer tint should contribute more to the overlap than the farther tint.',
   fields:[dial('enabled','Draw far first',1,'0 draws orange first. 1 draws blue first.'),alpha,offset],
   pair:[0,1,'Near pane first','Far pane first'],cue:'Trace a path from the blue edge through the overlap to the orange edge. Only the common region changes with order.'
 })
 add('write','Transparent depth writes',material,{
   why:'A translucent surface can block later draws completely if it writes a nearer depth first. Disabling writes lets the rear tint contribute, although the colors can still mix in the wrong order.',
   limit:'Turning writes off does not sort anything. This experiment intentionally keeps the near pane first so that a missing layer and a misordered layer are easy to tell apart.',
   prompt:'Keep transparent layers from hiding later translucent draws. Preserve opaque occlusion. Inspect the depth mask and independently verify the sorting policy.',
   note:'Three.js separates depth writes from depth comparisons. Here the shader reproduces the near-first test on two known depths. With writes enabled the blue pane loses the comparison where the orange pane already drew.',
   experiment:'Set opacity to 40%. Toggle writes while watching the common region. Then try the transparent draw order example to correct the remaining color order.',
   verify:'Compare a color capture and a depth capture around each pass. Check that the selected translucent surface allows the required rear contribution.',
   fields:[two,alpha,offset],pair:[1,0,'Rear layer rejected','Both contributions'],
   cue:'Compare the orange-only patch with the overlap. If they match despite the blue pane, its contribution was rejected.'
 })
 add('intersection','Intersecting transparent surfaces',rules,{
   why:'Two crossing panes exchange which one is nearer along their intersection. One draw order for the entire pair puts the wrong tint in front on one side.',
   limit:'A fixed split works for a known intersection. Moving and deforming geometry may require updated cuts, a per-pixel method or a deliberate approximation.',
   prompt:'Correct transparency on crossing glass panels. Preserve tint and opacity. Check both sides of the intersection while orbiting, including a nearly edge-on view.',
   note:'The Three.js transparency guide demonstrates splitting intersecting geometry. Here two analytical panes share a vertical crossing. The corrected view chooses the front tint per viewing ray, showing the result to aim for with a suitable split.',
   experiment:'Set the angle to 35°. Compare a fixed blue-first order with the per-sample order. Follow the line dividing the two correctly blended halves.',
   verify:'Use two sample locations on opposite sides of the crossing. Verify that they have opposite front layers and that no seam appears at the cut.',
   fields:[dial('enabled','Resolve each side',1,'0 always draws blue first. 1 compares depth per sample.'),alpha,angle],
   pair:[0,1,'Single object order','Depth at each sample'],cue:'Scan the middle of the two filters from left to right. The front color should switch at their common vertical line.'
 })
 add('layers','Accumulated opacity',w3c,{
   why:'Every additional pane transmits only a fraction of what reached it. Two panes at 50% opacity leave 25% of the original background visible.',
   limit:'The product rule assumes the ordinary over operation with independent layers. Additive light, colored transmission and refraction do not follow the same model.',
   prompt:'Choose per-layer opacity for a stack of translucent surfaces. Preserve their spacing. Verify the total background contribution in the fully overlapping region.',
   note:'The W3C source-over equation passes on one minus the source alpha. For N identical panes the background fraction is (1 − alpha) raised to N. The label reports this ideal fraction wherever every pane overlaps.',
   experiment:'Set opacity to 50%. Pin one pane, then count two, three and four. The transmitted share halves with each added layer.',
   verify:'Compare the predicted background fraction with a known color patch at full overlap, then inspect the partially covered edges separately.',
   fields:[f('count','Number of panes',1,7,1,3,'','Stack identical amber filters.'),alpha,f('spread','Spacing across stack',0,2.4,.1,1.1,'m','Spread the outer centers apart without changing per-pane opacity.')],
   pair:[1,5,'One pane','Five panes'],cue:'Watch the distant towers fade through the middle of the stack while the thin outer crescents still transmit light.'
 })
 add('peel','Depth peeling',['Cass Everitt · Interactive order-independent transparency','https://developer.download.nvidia.com/assets/gamedev/docs/order_independent_transparency.pdf'],{
   why:'Find the nearest surviving layer, then search again strictly behind it. Each round peels off another visible depth so the recovered layers can be composed in order.',
   limit:'A small pass budget can miss a background layer. Nearly equal depths need a consistent tolerance. The shader reproduces the selections in one loop over three analytic panes and does not model real pass cost.',
   prompt:'Use depth peeling for intersecting translucent layers when exact ordering matters. Preserve opaque depth. Compare the chosen layer budget with a full sorted reference.',
   note:'Everitt describes extracting distinct surface depths in successive passes. For clarity this model stores three per-ray intersections. A peel takes the nearest remaining depth, removes it and contributes its premultiplied color through the remaining transmission.',
   experiment:'Compare one and two peels. Add the third and locate the region where all three surfaces overlap. No other region should change on the last peel.',
   verify:'Compare the fully peeled result with exact sorted compositing for one, two and three overlapping layers. Check the behavior at equal depths.',
   fields:[f('passes','Peels',1,3,1,2,'','Keep up to this many successive depths per sample.'),alpha,angle],
   pair:[1,3,'First layer only','Three peels'],cue:'Watch the third, yellow pane appear behind the crossing orange and blue surfaces as you increase the peel budget.'
 })
 add('weighted','Weighted blended transparency',['Morgan McGuire · Weighted blended order-independent transparency','https://casual-effects.blogspot.com/2014/03/weighted-blended-order-independent.html'],{
   why:'A weighted color sum and a separate transmission product can combine layers without sorting them. Favoring nearer surfaces makes the approximation look closer to a front-to-back stack.',
   limit:'One weighted average loses exact depth order. A rule tuned for wispy surfaces can leak rear color through nearly opaque panes. It cannot bend the view like refracting glass.',
   prompt:'Evaluate weighted blended transparency against a sorted reference. Keep opacity fixed. Reverse submission order and compare rear-color leakage across several depths.',
   note:'McGuire and Bavoil describe weighted blending with a heuristic tuned for the scene. The model weights each opacity by an exponential of relative depth. The sum is normalized, then scaled by one minus the product of the transmissions.',
   experiment:'Compare zero depth weighting with a stronger preference for near surfaces. Raise opacity and check the crossing against the three-peel view.',
   verify:'Reverse the order of the same fragments. Weighted accumulation should give the same result within numeric tolerance. Separately measure error against exact compositing.',
   fields:[f('weight','Near preference',0,4,.25,1.5,'','Zero gives equal depth weights. Larger values emphasize the front.'),alpha,angle],
   pair:[0,3,'Uniform weights','Favor nearby surfaces'],cue:'Look at the blue and orange crossing. A stronger distance preference brings out the nearer surface without changing the stack’s total transmission.'
 })
 add('cutout','Alpha cutoff',coverage,{
   why:'An alpha test keeps a sample completely or discards it. Moving the threshold changes the silhouette of a soft-edged shape without making the surviving area translucent.',
   limit:'A hard cutoff loses intermediate coverage. Fine details can vanish when distant mip levels average them below the threshold.',
   prompt:'Use a binary alpha cutoff for opaque cutouts. Preserve the source mask. Check thin features close up and across the intended mip range.',
   note:'Godot calls this alpha scissor. The mask in this lesson falls linearly from one to zero across a circular band. The threshold selects the last radius that survives.',
   experiment:'Choose a wide ramp. Move the cutoff from 20% to 80%. Inspect the size of the patch and the unchanged opacity inside it.',
   verify:'Use a mask ramp with known values. Check samples just below, equal to and just above the threshold and confirm the chosen boundary rule.',
   fields:[f('cut','Alpha threshold',5,95,5,55,'%','Keep a sample when its alpha reaches this level.'),feather,shift],
   pair:[20,80,'Low threshold','High threshold'],cue:'Watch the orange circle shrink. The towers are blocked completely anywhere the mask survives.'
 })
 add('hash','Hashed transparency',coverage,{
   why:'A varying threshold turns partial opacity into a mixture of covered and empty samples. Distant or small cells can read as a translucent surface without drawing every layer in sorted order.',
   limit:'Large cells look grainy. This fixed screen-space hash is a teaching model. It can crawl over moving geometry, and sharing the same thresholds across layers creates correlated holes.',
   prompt:'Approximate opacity using hashed coverage. Keep the opaque depth path intact. Check average coverage, close-range noise and stability as the object moves.',
   note:'Godot and Three.js describe binary coverage against varying thresholds. Here a deterministic integer hash gives each screen cell a threshold. A larger uniform opacity admits a larger subset of the same cells.',
   experiment:'Pin 25% opacity, then try 75%. Shrink the cell size to one pixel and move the patch. Compare the texture of the result with ordered dithering.',
   verify:'Count covered samples over a large uniform area. Compare their fraction with the input alpha and check temporal behavior on a slow pan.',
   fields:[alpha,grain,shift],pair:[25,75,'25% coverage target','75% coverage target'],
   cue:'The orange samples stay opaque. Focus on the proportion of gaps and on how the same holes reappear as you lower opacity.'
 })
 add('bayer','Ordered transparency dithering',['Daniel Ilett · Screen-door transparency and Bayer matrices','https://danielilett.com/2020-04-19-tut5-5-urp-dither-transparency/'],{
   why:'An ordered grid gives every cell in a small block a different threshold. Increasing the opacity fills the block in a repeatable pattern rather than scattering new random holes.',
   limit:'A repeating grid can interfere with other patterns. The four-by-four matrix here provides only 17 distinct coverage counts from empty through full.',
   prompt:'Use ordered coverage for a stylized fade. Preserve opaque depth writes. Compare the repeating pattern at native and scaled output sizes.',
   note:'A Bayer threshold orders the samples in a tile. This bench uses the midpoints of 16 equal intervals. At 50% opacity exactly eight of the sixteen cells in a complete tile survive.',
   experiment:'Set opacity to 50% and enlarge the cell size. Count the covered cells in a four-by-four patch. Move the disc and check the screen alignment.',
   verify:'Count the survivors in a complete threshold tile. Confirm that coverage never decreases as alpha rises and that the pattern stays in the intended coordinate space.',
   fields:[alpha,grain,shift],pair:[25,75,'Four cells per tile','Twelve cells per tile'],
   cue:'Inspect the regular diagonals. Compare this grid with the irregular pattern in Hashed transparency at the same cell size.'
 })
 add('premultiplied','Premultiplied alpha',['Eric Haines · Filtering premultiplied texels','https://www.realtimerendering.com/blog/gpus-prefer-premultiplication/'],{
   why:'Multiplying color by coverage before interpolation prevents the hidden color of a transparent texel from bleeding into a visible neighbor. A dark fringe along a bright cutout disappears.',
   limit:'Premultiplied data need a matching blend rule. Multiplying the sampled color by coverage a second time darkens the edge again.',
   prompt:'Filter premultiplied color and alpha together. Preserve opaque colors and silhouette coverage. Verify the edge on both dark and bright backgrounds.',
   note:'Haines traces the interpolation between visible and transparent texels. This test widens one such transition around a disc. At halfway to transparent black, ordinary straight filtering followed by multiplication contributes one quarter of the visible color. Premultiplication first contributes one half.',
   experiment:'Pin the straight version and widen the ramp. Switch to premultiplied filtering. The center and outer boundary should stay fixed while the dark ring recedes.',
   verify:'Test one opaque texel next to transparent black. At a halfway sample, confirm one-half of the source contribution before compositing with the background.',
   fields:[dial('enabled','Premultiply first',1,'0 multiplies after filtering. 1 multiplies each endpoint before the mix.'),feather,shift],
   pair:[0,1,'Straight filtering','Premultiplied filtering'],cue:'Inspect the gold disc against a bright part of the background. The outer ramp should fade without acquiring a dark outline.'
 })
 add('dilation','Transparent RGB dilation',['Unity · Extending visible colors into transparent pixels','https://docs.unity3d.com/ScriptReference/TextureImporterSettings-alphaIsTransparency.html'],{
   why:'An image can store vivid RGB even where alpha is zero. Copying neighboring visible color into that hidden region can keep an unwanted fringe out of a filtered straight-alpha sample.',
   limit:'Dilation is an asset preparation method for appropriate cutouts. It can overwrite meaningful data in transparent texels and cannot settle how multiple visible colors should mix.',
   prompt:'Dilate the cutout’s edge colors into fully clear texels. Preserve the entire alpha channel. Compare mip levels against a contrasting test background.',
   note:'Unity’s importer can extend visible RGB into clear areas. Here the clear endpoint starts purple. Dilation gives it the gold edge color while leaving its coverage at zero. This two-endpoint test isolates the effect before a straight-alpha blend.',
   experiment:'Compare the edge at the widest ramp, then narrow the transition. Verify that only the fringe changes and that the patch silhouette stays in the same place.',
   verify:'Compare alpha channels byte for byte before and after preparation. Inspect the hidden RGB and check that no colored seam returns during minification.',
   fields:[dial('enabled','Dilate edge RGB',1,'0 keeps purple in clear texels. 1 copies the nearest visible gold.'),feather,shift],
   pair:[0,1,'Purple under zero alpha','Gold under zero alpha'],cue:'Look just outside the gold center. A purple halo comes from a color that was fully transparent before filtering.'
 })
 add('linear','Linear-light blending',['GPU Gems 3 · The importance of being linear','https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-24-importance-being-linear'],{
   why:'Display codes are nonlinear. Averaging them directly can make a fade too dark. Mixing linear light first and encoding once gives a brighter middle for the same coverage.',
   limit:'This model uses a white patch over a black backing with standard sRGB transfer. Artistic blends and other output transforms can target different appearances.',
   prompt:'Blend the lit image in linear space and encode once for display. Keep opacity linear. Compare the halfway value of a white-over-black test and check for double encoding.',
   note:'GPU Gems explains why color, unlike alpha, must be converted to a linear representation before light calculations. A 50% linear white over black encodes to roughly 0.735 in sRGB. Mixing the two endpoint codes directly gives 0.5.',
   experiment:'Set opacity to 50%. Pin direct code mixing. Switch to linear light and compare the center gray with the code displayed below.',
   verify:'Read the encoded midpoint and the linear value before display conversion. Confirm that coverage itself never receives the color transfer function.',
   fields:[dial('enabled','Blend linear light',1,'0 mixes display codes. 1 mixes light and then encodes.'),alpha,post],
   pair:[0,1,'Mix codes','Mix light'],cue:'Inspect the central gray over a black backing. The value printed below is the final sRGB code, on a scale from zero to one.'
 })
 add('additive','Additive light accumulation',['MDN · Source and destination blend factors','https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/blendFunc'],{
   why:'An additive pass keeps the existing light and adds each new contribution. Overlapping colored beams get brighter without covering one another.',
   limit:'This display clamps the final values. Bright areas can lose detail. Additive light cannot darken the destination or represent opaque smoke.',
   prompt:'Combine these light effects additively on a linear target. Preserve their shapes and compare both draw orders. Check headroom before the output transform.',
   note:'WebGL’s blend factors can retain both contributions. This bench sums two colored patches over a dark backing in linear RGB, then limits the display range and encodes to sRGB. The comparison uses the ordinary over rule on the same backing.',
   experiment:'Compare ordinary over with additive at high opacity. Inspect the overlap and the isolated patches, then separate the beams.',
   verify:'Swap the two additive draws and compare their sum within numeric tolerance. Check how often the output saturates and where tone mapping occurs.',
   fields:[dial('enabled','Add contributions',1,'0 composites using over. 1 sums light.'),alpha,offset],
   pair:[0,1,'Source over','Additive light'],cue:'The isolated warm and cool patches should stay the same. The overlap gains light when neither patch attenuates the other.'
 })
 const orderNames=['','write','intersection','layers','peel','weighted','cutout','hash','bayer','premultiplied','dilation','linear','additive']
 const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 const encode=x=>x<=.0031308?12.92*x:1.055*Math.pow(clamp(x),1/2.4)-.055
 const through=(a,n)=>Math.pow(1-a,n)
 function layout(key,p){
   const code=orderNames.indexOf(key)
   const panes=code===3?p.count:code===4||code===5?3:code>=6&&code<=11?1:2
   return {code,panes,alpha:(p.alpha??100)/100,enabled:p.enabled||0,spacing:p.offset||0,spread:p.spread||0,angle:(p.angle||0)*rad,
     passes:p.passes||0,shift:p.shift||0,weight:p.weight||0,radius:p.radius||1.7,ramp:p.feather||0,grain:p.grain||1,cut:(p.cut||0)/100}
 }
 function caption(c,key,p){
   const a=p.alpha/100,percent=x=>+(x*100).toFixed(2)+'%'
   const info=[
     [p.enabled?'Blue first':'Orange first','Opacity    '+percent(a)],
     [p.enabled?'Near depth stored':'Depth stays open','Near pane drawn first'],
     [p.enabled?'Order by intersection':'One fixed order','Tilt    ±'+p.angle+'°'],
     [p.count+' amber layers',percent(through(a,p.count))+' background left'],
     ['Nearest surfaces retained',String(p.passes)],
     ['Near preference    '+p.weight,'Unsorted accumulation'],
     ['Keep alpha ≥ '+p.cut+'%','Binary coverage'],
     ['Hashed coverage    '+p.alpha+'%','Cell size    '+p.grain+' px'],
     ['Bayer tile    '+round(a*16)+' / 16','Cell size    '+p.grain+' px'],
     [p.enabled?'Premultiply first':'Filter first','Edge ramp    '+p.feather+' m'],
     [p.enabled?'Extended RGB':'Hidden purple','Alpha unchanged'],
     [p.enabled?'Linear-light mix':'Display-code mix','sRGB    '+(p.enabled?encode(a):a).toFixed(3)],
     [p.enabled?'Add light':'Source over','Weight    '+percent(a)]
   ]
   hud(c,...info[orderNames.indexOf(key)])
 }
 const orange=[1,.27,.11],blue=[.035,.64,.98],amber=[1,.74,.15]
 function hits(s,x,y){
   const panes=[]
   for(let i=0;i<s.panes;i++){
     let cx=i?s.spacing/2:-s.spacing/2,cy=0,tilt=0,z=.48-i*.96
     if(s.code===3){cx=(i/max(s.panes-1,1)-(s.panes===1?0:.5))*s.spread;z=.72-i*.24}
     else if(s.angle){
       cx=0;cy=i===2?-.58:0;tilt=i===2?0:i?s.angle:-s.angle
       z=i===2?-2:x*Math.tan(tilt)
     }
     if(hypot((x-cx)/cos(tilt),y-cy)<1.9)panes.push({z,color:s.code===3||i===2?amber:i?blue:orange})
   }
   return panes
 }
 function composite(s,frags){
   const a=s.alpha,out=[0,0,0]
   if(!frags.length)return [0,0,0,0]
   if(s.code===5){
     let sum=0
     for(const {color,z} of frags){
       const w=a*Math.exp(z*s.weight)
       for(let ch=0;ch<3;ch++)out[ch]+=color[ch]*w
       sum+=w
     }
     return [...out.map(v=>v/sum),1-through(a,frags.length)]
   }
   if(s.code===4||s.code===2&&s.enabled)frags.sort((a,b)=>b.z-a.z)
   else if(!s.code&&!s.enabled)frags.reverse()
   if(s.code===1){if(s.enabled)frags.length=1;else frags.reverse()}
   if(s.code===4)frags.length=min(frags.length,s.passes)
   let trans=1
   for(const {color} of frags){
     for(let ch=0;ch<3;ch++)out[ch]+=color[ch]*a*trans
     if(s.code!==12||!s.enabled)trans*=1-a
   }
   if(s.code===12)return [...out.map(encode),1]
   return [...out.map(v=>v/(1-trans)),1-trans]
 }
 function mask(s,x,y,i,j){
   const d=hypot(x-s.shift,y)
   if(s.code===11)return d<s.radius?[(s.enabled?encode(s.alpha):s.alpha)*255,0,0,1]:[0,0,0,1]
   const a=s.ramp?clamp(.5+(s.radius-d)/s.ramp):+(d<s.radius)
   if(!a)return [0,0,0,0]
   let k=s.cut
   if(s.code===7)k=((Math.imul(i,2251)^Math.imul(j,8761))>>>0)%167/167
   if(s.code===8)k=(bayer[(j%4)*4+i%4]+.5)/16
   if(s.code<9)return [...orange,+(a*s.alpha>=k)]
   const base=s.code===10?[.52,.055,.86]:[0,0,0]
   return [...amber.map((v,ch)=>s.enabled?v:v*a+base[ch]*(1-a)),a]
 }
 function fallback(c,key,p){
   const s=layout(key,p),image=c.createImageData(800,488),data=image.data
   // An upright study with one sample per two-pixel block.
   for(let j=0;j<488;j+=2)for(let i=0;i<800;i+=2){
     const x=(i-400)/79,y=(244-j)/79
     let q=s.code>=6&&s.code<=11?mask(s,x,y,floor(i/s.grain),floor(j/s.grain)):composite(s,hits(s,x,y))
     const inside=Math.abs(x)<4&&Math.abs(y)<2.63
     if(s.code===11)q=[q[0]/255,q[0]/255,q[0]/255,1]
     const bg=j<230?((floor(i/46)%2)?[67,105,117]:[92,140,159]):[223,213,181]
     for(let k=0;k<3;k++){
       const v=s.code>=11&&inside?q[k]*255:s.code>=11?bg[k]:bg[k]*(1-q[3])+255*q[k]*q[3]
       const n=4*(j*800+i)+k
       data[n]=data[n+4]=data[n+3200]=data[n+3204]=v
     }
     const n=4*(j*800+i)+3;data[n]=data[n+4]=data[n+3200]=data[n+3204]=255
   }
   c.putImageData(image,0,0);caption(c,key,p)
 }
 return {orderNames,layout,through,encode,composite,hits,mask,caption,bayer}
})()
