// The same asymmetrical, hand-coded harbor sign is used throughout. The CPU
// path samples a frontal or foreshortened board if the browser lacks WebGL.
const textureBench=(()=>{
 const {field:f,dial,chapter,hud,rad,clamp}=engineLab
 const {floor,round,min,max,cos,sin,abs,PI,log2,pow,hypot}=Math
 const add=chapter(19,'texel','Textures, UVs & sampling',fallback)
 const ms='https://learn.microsoft.com/en-us/windows/'
 const uv=['Godot · Two UV channels, scaling and offsets','https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html#uv1-and-uv2']
 const transform=['Three.js · Texture transforms','https://threejs.org/docs/pages/Texture.html']
 const density=['Blender · Measure and set texel density','https://docs.blender.org/manual/en/4.1/addons/uv/magic_uv.html']
 const addressing=['Microsoft · Wrap, mirror, clamp and border addresses',ms+'win32/direct3d9/d3dtextureaddress']
 const filtering=['Microsoft · Point and bilinear sampling',ms+'uwp/graphics-concepts/texture-filtering']
 const sampler=['MDN · WebGL sampler controls','https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texParameter']
 const levels=['Microsoft · Filtering between mip levels',ms+'uwp/graphics-concepts/texture-filtering-with-mipmaps']
 const atlas=['NVIDIA · Texture atlas borders and array layers','https://developer.nvidia.com/docs/drive/drive-os/6.0.9/public/drive-os-linux-sdk/common/topics/graphics_content/Textures124.html']
 const yaw=f('yaw','Board angle',-35,40,5,10,'°','Turn the sign around its vertical axis.')
 const tilt=f('yaw','Board angle',15,78,1,65,'°','Look across the sign at a steeper angle.')
 const size=f('n','Texels per side',8,128,8,32,'','The source image is square. Its pixels are called texels.')
 const repeats=f('scale','Repeats',1,6,.25,2,'×','Number of times the source spans the panel in each direction.')
 const x=f('offset','U offset',-.65,.65,.05,.15,'','One unit is one full source width. Positive moves the sampling point right.')
 const y=f('offsetV','V offset',-.6,.6,.05,0,'','Move along the vertical axis of the source image.')
 const span=f('span','Sign width',2,5,.25,4,'m','Keep a square panel. The camera stays in place.')
 const zoom=f('zoom','Magnification',1,2.5,.1,1.3,'×','Magnify the center without changing the source.')
 const angle=f('rot','Rotation',-75,80,5,30,'°','Turn the sampling grid about the chosen pivot.')
 const details=f('scale','Repeats',1,8,.25,3,'×','Repeat the same sign as fine tiles.')
 const slant=f('light','Light angle',-100,100,5,60,'°','Move the highlight across the sample in the sign’s local frame.')
 const border=f('scale','UV span',1.25,4,.25,2.25,'×','Values above one extend the lookup beyond the original image bounds.')
 const wrap=dial('enabled','Address rule',1,'0 repeats the source. 1 uses the rule shown in this lesson.')
 const densityLevel=f('level','Mip level',0,4,.05,2.4,'','A value of one halves both dimensions. Fractions sit between levels.')
 const point=dial('point','Point sampling',1,'0 blends four neighbors. 1 copies the nearest texel.')
 add('','Texel density',density,{
   question:'Why does the same badge turn blocky on a larger sign?',vague:'Make this texture crisp.',
   why:'A texel is one sample in a texture. Spreading the same number of texels over a wider surface gives each metre less detail. Large, square steps appear along the orange disc.',
   limit:'A denser source costs memory. Once many texels land inside one screen pixel, filtering and viewing angle can matter more than source resolution.',
   prompt:'Match texels per metre on two differently sized props. Preserve the artwork and viewing distance. Inspect diagonals and compare their memory costs.',
   note:'Blender’s UV tools measure density from UV and mesh areas. This demonstration maps a complete square image to a square sign, so a one-dimensional division suffices. With 32 texels over four metres the sign has eight texels per metre on both axes.',
   experiment:'Pin the 32-texel sign at four metres. Halve the width, then try 16 texels over the smaller sign. Compare the size of one orange step.',
   verify:'Double the width and source resolution together. At equal distance and a face-on angle, one texel should cover the same world width on both props.',
   fields:[size,span,yaw],pair:[16,112,'16 texels across','112 texels across'],
   cue:'Compare the circular edge of the sun with the straight outer rim. The rim is geometry. The sun lives in the texture.'
 })
 add('scale','UV scale and offset',uv,{
   why:'U and V locate a point across and up the source. Multiplying both coordinates fits more copies on the sign. Adding an offset moves the design without moving the sign itself.',
   limit:'Extra copies rely on a wrapping sampler. Adjacent images in a packed atlas need their own bounds or an offset may leak the wrong picture.',
   prompt:'Match the motif scale across two panels. Preserve geometry and image resolution. Align the seam by adjusting UV phase and test it from several angles.',
   note:'Godot exposes UV scale and offset independently. Here the shader maps the center first and applies an offset measured in source widths and heights. A larger multiplier makes each copy smaller.',
   experiment:'Use a scale of two. Change U by 0.5. The sun should move a quarter of the panel width while the bolts stay fixed.',
   verify:'Move the offset by one full repeating tile. Verify that every original sample returns and the mesh transform stays unchanged.',
   fields:[repeats,x,y],pair:[1,3,'One tile','Three tiles per axis'],
   cue:'Follow a single orange sun past a fixed brass corner bolt. Positive U samples farther right, so the picture moves left.'
 })
 add('pivot','UV rotation pivot',transform,{
   why:'Turning texture coordinates about a selected point keeps that source location fixed. A corner pivot lets the design travel across the panel as it turns.',
   limit:'A rectangular texture can distort during rotation unless you account for its aspect ratio. This test uses square coordinates.',
   prompt:'Rotate the texture around an explicit pivot without rotating the prop. Preserve repeat scale. Check the center and a corner against fixed marks.',
   note:'Three.js defines the rotation center in UV coordinates. The bench subtracts the pivot, rotates the remaining vector, then adds the pivot back. The small cross identifies the invariant location.',
   experiment:'Set both pivot controls to 50%. Pin an upright sign and rotate it. Then move the pivot to the lower left and repeat.',
   verify:'Sample the pivot before and after the UV change and confirm the same coordinate survives. Check that the mesh outline has not moved.',
   fields:[angle,f('cx','Pivot U',0,100,5,50,'%','0 anchors the left edge.'),f('cy','Pivot V',0,100,5,50,'%','0 anchors the bottom edge.')],
   pair:[0,40,'Upright','Rotated 40°'],cue:'The little cross stays on the same part of the picture as you turn it. Move the pivot and compare the path of the sun.'
 })
 add('stretch','UV stretch',density,{
   why:'Unequal texture density along two axes stretches circles into ellipses. A flat square panel can show this distortion before perspective adds its own foreshortening.',
   limit:'A matched overall texel count per square metre can hide directional stretch. Curved meshes usually need several test patches and a mix of seam placement and distortion control.',
   prompt:'Correct directional UV stretch on this surface. Keep panel dimensions and material fixed. Verify that circular markings stay circular in an orthogonal local view.',
   note:'Uniform area density alone cannot preserve shape. This example varies the number of source widths and heights independently. It uses a square sign so equal scales restore the artwork’s proportions.',
   experiment:'At zero board angle compare U of 0.5 with U of 1, keeping V at 1. Then turn the board to see what the camera adds.',
   verify:'Check horizontal and vertical world distances between matching UV samples. Recheck the same patch with the camera square to its local plane.',
   fields:[f('u','U scale',.5,2,.05,1.5,'×','Increase U to squeeze the artwork sideways.'),f('v','V scale',.5,2,.05,1,'×','Increase V to squeeze the artwork vertically.'),[...yaw.slice(0,5),0,...yaw.slice(6)]],
   pair:[.6,1,'Unequal density','Even density'],cue:'Look at the orange sun. Separate a misshapen circle in the material from a circle seen at an angle.'
 })
 add('second','Secondary UV channel',uv,{
   why:'The repeated color pattern and a unique baked shadow can use different coordinates on the same mesh. A second UV set lets the shadow cross tile boundaries once.',
   limit:'A second set costs vertex data and still needs suitable packing and margins. This panel has one island and a synthetic shadow.',
   prompt:'Give the baked lighting its own non-overlapping UV set. Preserve the tiled base material. Verify that changing the tile count leaves shadow locations fixed.',
   note:'Godot describes a second UV set for occlusion or emission. The diagonal dark band is a test mask sampled in either the transformed tile coordinates or the separate full-panel coordinates.',
   experiment:'Toggle the second set at a scale of three. Increase the color repeat count. Watch whether more bands appear along with the suns.',
   verify:'Freeze the lighting texture, alter the base UV scale and confirm the baked shading at fixed surface points is unchanged.',
   fields:[dial('second','Separate mask UVs',1,'0 shares the repeated base UV. 1 uses the whole panel for the mask.'),repeats,x],
   pair:[0,1,'Mask repeats with color','One anchored mask'],cue:'Count the diagonal shadow bands, then count the orange suns. Only the color should repeat when the second set is in use.'
 })
 add('repeat','Repeat addressing',addressing,{
   why:'An address wraps back to zero after each whole texture width. The repeat rule keeps every copy facing the same way, even on the negative side of the origin.',
   limit:'Wrapping cannot repair an unmatched source edge. A fence post or a bright spot repeated at exact intervals also gives away the tile.',
   prompt:'Repeat the material past both UV boundaries. Keep every motif upright. Check negative coordinates and inspect the color transition at the join.',
   note:'Microsoft describes wrap addressing as a full repeat at integer junctions. The fractional part of −0.2 is 0.8. The lookup wraps on each axis before reading the texel.',
   experiment:'Compare the clamped panel to repeat. Move U across zero and follow the boat back in through the opposite side.',
   verify:'Compare surface samples at U, U + 1 and U − 1. They should agree away from precision limits.',
   fields:[dial('enabled','Repeat both axes',1,'0 extends the outermost texels. 1 repeats the sign.'),[...border.slice(0,5),3,...border.slice(6)],[...x.slice(0,5),-.25,...x.slice(6)]],
   pair:[0,1,'Clamped edges','Repeated artwork'],cue:'Trace the bow through successive copies. All the boats point the same way.'
 })
 add('mirror','Mirrored repeat',addressing,{
   why:'Reflecting every other copy makes neighboring tiles meet at the same edge. An asymmetric shape reverses direction at every other tile.',
   limit:'The first derivative can still jump at a join. Mirrored lettering reads backward, and a repeated reflection can form conspicuous paired shapes.',
   prompt:'Mirror the repeating ornamental strip to join its edges. Keep text on a separate layer. Check both the first junction and the second.',
   note:'The mirror rule in Microsoft’s reference alternates direction over successive integer intervals. Two tiles bring a sample back to its original orientation.',
   experiment:'Change the UV span to three. Toggle mirror and compare the side of the mast where the sun appears. Try a negative offset.',
   verify:'Test one address just inside and one just outside the seam. Then sample two tiles apart and check the original direction returns.',
   fields:[wrap,border,x],pair:[0,1,'Plain repeat','Mirrored repeat'],
   cue:'Compare suns on adjacent boats. Reflection changes which side they occupy and also flips every other row vertically.'
 })
 add('clamp','Clamp to edge',addressing,{
   why:'Out-of-range coordinates keep sampling the nearest legal edge. The final row or column expands to fill the extra space.',
   limit:'An edge containing several colors becomes a set of long streaks. Clamping a complete atlas still allows bleeding between its internal images.',
   prompt:'Keep a single sign from wrapping beyond its frame. Preserve its center and inspect all four edges for streaks or repeated neighbors.',
   note:'The clamp rule restricts each coordinate separately. A value beyond the top and right becomes the same upper-right corner for every farther sample.',
   experiment:'Use a span of two. Toggle the rule and vary the horizontal offset. Which rows appear to extend into the margin?',
   verify:'Use a bright corner test texel. Inspect several coordinates outside both axes and confirm that all return that corner.',
   fields:[wrap,border,x],pair:[0,1,'Repeated artwork','Edge held'],
   cue:'Look for rails extending out of the picture and for broad blocks at the four corners.'
 })
 add('border','Border color addressing',addressing,{
   why:'A border rule returns a chosen color when sampling outside the picture. The same image can occupy part of a sign without extending its edges.',
   limit:'WebGL does not expose this Direct3D sampler option. This shader implements a hard coordinate test, so the boundary lacks the partial coverage a filtered border could have.',
   prompt:'Give off-image samples a consistent border color. Preserve the interior UVs. Test corners and filtered edges on the target graphics API.',
   note:'Microsoft distinguishes a border value from a clamp to the final texel. In this point-sampled example the shader selects the dark border outside the unit square.',
   experiment:'Increase span past two. Compare the constant dark border with clamp while dragging the artwork into a corner.',
   verify:'Test one point just inside, one exactly on the chosen boundary and one just beyond. Document edge inclusion and the sampler’s filtering policy.',
   fields:[dial('enabled','Use border',1,'0 extends the edge. 1 uses the dark enamel color outside.'),border,x],
   pair:[0,1,'Edge held','Uniform border'],cue:'Compare the top and bottom margins. A border can keep a constant paint color even where the artwork touches its own edge.'
 })
 add('point','Nearest-neighbor filtering',filtering,{
   why:'Point sampling picks one texel. Its color stays intact over a patch of the enlarged sign, then jumps abruptly to the next color.',
   limit:'The same sharp transitions can shimmer when the image shrinks or moves by a fraction of a pixel. A stable pixel-art camera may need deliberate alignment as well.',
   prompt:'Show the original texels at close range. Preserve the palette. Compare an integer enlargement with a slow pan and an oblique view.',
   note:'Microsoft describes copying the closest texel. The live shader directly fetches the texel containing each sample. A hard change at an exact tie depends on how the coordinate is rounded.',
   experiment:'Pin the blended version at 16 texels across. Enable point sampling and compare the sun’s rim and the boat’s diagonal edge.',
   verify:'Magnify a two-color test card. An interior point sample should contain one original color. Test movement separately for jitter.',
   fields:[point,size,zoom],pair:[0,1,'Blended neighbors','Single texel'],
   cue:'The sun should form sharp steps with no blended fringe. Compare the little cream sail with the teal sky.'
 })
 add('bilinear','Bilinear filtering',filtering,{
   why:'Four neighboring texels contribute according to horizontal and vertical distance. Sliding between their centers produces a smooth color change instead of a hard jump.',
   limit:'Bilinear filtering softens a low-resolution image. It cannot invent missing detail, and four texels alone cannot summarize a large footprint far from the camera.',
   prompt:'Smooth the magnified artwork by filtering inside a single mip level. Keep source resolution fixed. Inspect transitions around a high-contrast feature.',
   note:'The bilinear weights are the products of the two one-dimensional weights. At the center of four samples each contributes one quarter. This demonstration interpolates the stored RGB codes for direct comparison.',
   experiment:'Use 24 texels per side. Tilt the sign until the stair steps are obvious, then turn on bilinear filtering. Inspect both sides of the dark mast.',
   verify:'Sample a four-color cell in its center. In the chosen interpolation space the result should equal the mean of the four values.',
   fields:[dial('linear','Blend neighbors',1,'0 chooses one texel. 1 blends the four nearest texels.'),size,yaw],
   pair:[0,1,'Point sample','Bilinear sample'],cue:'Compare the wide transition around the orange disc with the thin white stripes below the boat.'
 })
 add('trilinear','Trilinear filtering',levels,{
   why:'Bilinear filtering smooths each level of a texture pyramid. Trilinear filtering blends the neighboring levels too, so detail changes gradually as the preferred level moves.',
   limit:'This demonstration forces a fractional level for inspection. Real sampling normally estimates it from screen-space changes in texture coordinates. Trilinear filtering can still soften a receding road.',
   prompt:'Blend between adjacent mip levels while retaining within-level filtering. Preserve resolution. Compare slow camera travel across a level boundary.',
   note:'Microsoft explains how the sampler can examine both mip images around a target resolution. Level 2.4 uses 60% of level 2 and 40% of level 3 in this test.',
   experiment:'Move the Mip level slider from 2.4 through 2.6. Compare the sudden change with blending off against the continuous transition with blending on.',
   verify:'On two solid diagnostic mip colors, test levels 2, 2.5 and 3. Expect the two source colors and a halfway blend in the sampling space.',
   fields:[dial('tri','Blend mip levels',1,'0 rounds to one level. 1 interpolates between the two.'),densityLevel,details],
   pair:[0,1,'Nearest mip level','Fractional blend'],cue:'Look at the high-frequency stripes and the thin cream outline. Move past the halfway point between two mip levels.'
 })
 add('anisotropic','Anisotropic filtering',['Microsoft · Anisotropic texture footprints',ms+'uwp/graphics-concepts/anisotropic-texture-filtering'],{
   why:'At a steep angle a screen pixel covers a long, narrow strip of texture. Several small samples along that strip can keep detail across its short axis while smoothing along its length.',
   limit:'The shader splits the longer of two screen derivatives into equal taps. This approximates a rotated footprint and does not predict the exact hardware filter or cost.',
   prompt:'Preserve fine markings on receding surfaces with anisotropic sampling. Hold source maps and camera path fixed. Compare oblique and face-on views and measure the GPU cost.',
   note:'Microsoft describes anisotropy as the ratio of footprint length to width. Here the longer derivative sets the sampling line. More taps allow each sample to use a finer mip until the shorter derivative sets the limit.',
   experiment:'Raise the board angle to 75°. Pin one sample, then allow eight. Follow the horizontal water stripes. Return to a shallow angle and compare.',
   verify:'Check whether narrow stripes crossing the short footprint direction stay legible in an oblique view. Test a face-on view for needless softening.',
   fields:[f('taps','Maximum taps',1,12,1,6,'','Cap the number of smaller samples along the longer screen derivative.'),tilt,details],
   pair:[1,8,'Isotropic footprint','Up to eight taps'],cue:'Zoom the view with Enlarge. Compare the water stripes in the far column with those in the near column.'
 })
 add('bias','Mip LOD bias',['Unity · Texture mipmap bias','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Texture-mipMapBias.html'],{
   why:'A level-of-detail bias shifts the automatically chosen level of the texture pyramid. A positive offset favors smaller, blurrier images. A negative one brings back finer lines.',
   limit:'A sharp still can hide unstable detail. Large negative offsets may alias as the camera moves, and an unavailable source level cannot be recovered by bias.',
   prompt:'Tune texture LOD bias at fixed output resolution. Keep the mip chain. Compare still detail and flicker in a slow movement test before choosing a bias.',
   note:'The shader estimates level from the larger texture-coordinate derivative, adds the bias and clamps the result. A shift of one level changes the nominal source dimensions by a factor of two.',
   experiment:'Compare +1.5 with −1.5 at the same angle. Drag the camera very slowly. Check where stripes change direction or appear to dance.',
   verify:'Force a known slope and compare adjacent diagnostic mip colors before and after a one-level shift. Check the clamp at the finest level.',
   fields:[f('bias','Level bias',-2,3,.25,.5,'','Zero leaves the computed level alone.'),tilt,details],
   pair:[2,-1,'Bias +2','Bias −1'],cue:'Watch the distant water lines. A crisp still can become less stable as the camera travels.'
 })
 add('gutter','Atlas gutters',atlas,{
   why:'A filter can reach beyond one image into the next tile. Copying edge colors into a margin gives the filter safe texels to read.',
   limit:'A fixed gutter eventually becomes too small for coarser mip levels. At very small scales a separate array layer or a different layout may work better.',
   prompt:'Extrude each atlas edge into a gutter. Preserve the visible content rectangle. Verify the smallest mip and the widest filter used in the scene.',
   note:'NVIDIA warns that even generation of smaller mipmaps can mix neighboring tiles. The sign occupies the central 64 by 64 samples of a 128 by 128 texture. The adjacent image is solid magenta to make any leak obvious.',
   experiment:'Pin zero padding at level three. Increase the border to eight source texels, then raise the mip level again. Watch where magenta returns.',
   verify:'Place strongly contrasting images adjacent in the atlas. Check every shipping mip and the four corners for cross-tile color.',
   fields:[f('gutter','Edge copies',0,16,1,8,'texels','Duplicate the outermost source row or column on each side.'),f('level','Mip level',0,5,.25,3,'','Each higher level halves both dimensions.'),yaw],
   pair:[0,8,'No gutter','Eight source texels'],cue:'Inspect the magenta fringe inside the brass frame. The orange and teal artwork itself contains no magenta.'
 })
 add('normal-y','Normal map green channel',['Unity · Flipping the normal map Y component','https://docs.unity3d.com/ScriptReference/TextureImporterSettings-flipGreenChannel.html'],{
   why:'A normal map encodes the direction a tiny patch appears to face. Inverting the green channel changes the sign of its local vertical component. A raised edge can appear lit from below.',
   limit:'Inverting Y only addresses a sign convention. A different tangent basis, mirrored UVs or misread color space can cause other lighting faults.',
   prompt:'Align the tangent-space Y convention between the baker and engine. Keep geometry, light and base color fixed. Check raised details under a moving light.',
   note:'Unity exposes a green-channel inversion for mismatched normal-map conventions. This shader computes the local slope of a raised medallion and reverses just its vertical contribution. The horizontal component and mesh outline remain unchanged.',
   experiment:'Set the light angle to 90° and flip green. Then set the angle to zero. A light traveling along local X should be insensitive to the Y sign.',
   verify:'Compare top-lit and side-lit reference bumps. Reversing tangent Y should exchange the vertical response while preserving the horizontal response.',
   fields:[dial('flip','Invert green',0,'0 keeps the generated Y component. 1 negates it.'),slant,f('height','Relief strength',.2,2,.1,1,'×','Increase the slope before normalizing the shading direction.')],
   pair:[1,0,'Vertical sign inverted','Original convention'],cue:'Find the copper medallion. The upper and lower highlights trade places as the sign changes. The silhouette stays flat.'
 })
 const colors=['Three.js · Color and data textures','https://threejs.org/manual/pages/color-management.html']
 add('mask','Linear data textures',colors,{
   why:'A mask value controls a quantity such as paint coverage. Decoding it as an sRGB color changes the number before the shader uses it. Mid-strength paint becomes much weaker.',
   limit:'Color images really can require sRGB decoding. The correct choice depends on what the channel represents and how it was authored.',
   prompt:'Load numeric masks without a color transfer function. Preserve the color image import settings. Inspect known mid-gray mask samples before applying shading.',
   note:'Three.js distinguishes nonlinear display colors from linear working values. This test passes a mask through the sRGB decoding curve once or leaves the raw value alone. A stored 0.5 becomes about 0.214 when decoded.',
   experiment:'Set paint to 50%. Pin raw data and enable decoding. Read the resulting weight below the sign. Try 100% as a control.',
   verify:'Sample mask values 0, 0.5 and 1 at the shader input. Confirm that intermediate data remain numeric and the output display transform is applied just once.',
   fields:[dial('decode','Apply sRGB decode',0,'0 uses raw data. 1 treats the mask as a stored display color.'),f('coverage','Paint weight',0,100,5,50,'%','Coverage stored in the test mask.'),yaw],
   pair:[1,0,'Decoded mask','Raw numeric mask'],cue:'Compare the strength of the entire painted motif against the unpainted sign. The number below is the shader’s mask weight.'
 })
 add('orm','Packed ORM channels',['Godot · Occlusion, roughness and metallic packing','https://docs.godotengine.org/en/stable/tutorials/3d/using_decals.html'],{
   why:'Three independent grayscale maps fit into the red, green and blue components of one texture. Reading the wrong component can put grooves where highlights belong.',
   limit:'Channel order differs between pipelines. Packing also ties the maps to one resolution and sampling rule. The diagnostic previews isolate values before lighting.',
   prompt:'Map the packed material channels to their intended shader inputs. Preserve channel values as numeric data. Preview each input alone before checking the lit surface.',
   note:'Godot’s ORM layout assigns red to occlusion, green to roughness and blue to metallic. The synthetic channels here mark seams, painted stripes and circular metal fasteners. The selected component appears in grayscale.',
   experiment:'Switch from red to green to blue. Pin the green stripes and compare the blue fasteners. Change the repeat count and check that all channels share the same scale.',
   verify:'Inspect one known crevice, one paint stripe and one exposed metal patch in each channel. Compare decoded values against their source maps.',
   fields:[f('channel','Channel',0,2,1,1,'','0 is red occlusion, 1 green roughness, 2 blue metallic.'),f('contrast','Map contrast',25,100,5,90,'%','Separate the light and dark values in each grayscale preview.'),repeats],
   pair:[0,2,'Red · occlusion','Blue · metallic'],cue:'Inspect the dark perimeter in red, diagonal bands in green and fastener discs in blue. The grayscale view isolates one component.'
 })
 // A single tile source for the live WebGL texture and the 2D reference.
 const name=['density','scale','pivot','stretch','second','repeat','mirror','clamp','border','point','bilinear','trilinear','anisotropic','bias','gutter','normal-y','mask','orm']
 function layout(key,p){
   const code=name.indexOf(key||'density'),n=p.n||(code===11?64:128),w=p.span||4.65
   const scale=(p.scale||1)/(p.zoom||1)*(code===14?.5:1)
   const theta=(p.rot||0)*rad,x=(p.cx??50)/100,y=(p.cy??50)/100
   const ax=(p.u||scale)*cos(theta),bx=-scale*sin(theta),ay=scale*sin(theta),by=(p.v||scale)*cos(theta)
   const tx=x-ax*x-bx*y+(p.offset||0),ty=y-ay*x-by*y+(p.offsetV||0)
   const wrap=code===5?(p.enabled?0:2):code===6?(p.enabled?1:0):code===7?(p.enabled?2:0):
     code===8?(p.enabled?3:2):code===0||code===14?2:0
   const point=code===9?p.point:code===10?1-p.linear:([0,5,6,7,8].includes(code)?1:0)
   const weight=p.coverage==null?1:p.coverage/100
   return {code,n,w,ax,bx,ay,by,tx,ty,wrap,point,x,y,angle:(p.yaw||0)*rad,
     light:(p.light||0)*rad,sign:p.flip?-1:1,mask:p.decode?linear(weight):weight,
     level:code===11&&!p.tri?round(p.level):p.level||0,gutter:p.gutter||0,
     contrast:(p.contrast||100)/100,channel:p.channel||0,second:p.second||0,
     height:p.height||1,bias:p.bias||0,taps:p.taps||1}
 }
 const linear=v=>v<.04045?v/12.92:pow((v+.055)/1.055,2.4)
 function tile(u,v){
   // A screen-printed harbor pennant. V increases upward.
   const rim=min(u,v,1-u,1-v),sun=(u-.275)**2+(v-.69)**2<.181**2
   if(rim<.018)return v<.4?0x124155:0x13848c
   if(rim<.032)return 0xffe6ac
   if(u>.508&&u<.531&&v>.334&&v<.867)return 0x182e3d
   if(u>.53&&u<.711-abs(v-.824)*3.1)return 0xfb5527
   if(v>.412&&v<.805&&u<.499&&u>.488-(.812-v)*.834)return 0xfff0ce
   if(v>.412&&v<.707&&u>.545&&u<.553+(.714-v)*.9)return 0xffcc79
   if(v>.249&&v<.36&&u>.207+(.36-v)*.68&&u<.871-(.36-v)*1.61)return v>.327?0xf56b30:0x163446
   if(v<.247+.018*sin(u*PI*6)){
     const line=v-.012*sin(u*PI*6)
     if(abs(line-.2)<.011||abs(line-.117)<.013||abs(line-.055)<.009)return 0x87ddd3
     return 0x05707c
   }
   if(sun)return 0xff682b
   if(abs(v-.325-.025*sin(u*15))<.007&&u<.179)return 0xe9cf8e
   return 0x68c8bf
 }
 function texture(s){
   const {n,code,gutter}=s,bytes=new Uint8Array(n*n*4)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     let u=(i+.5)/n,v=(j+.5)/n,at=4*(j*n+i),rgb
     if(code===14){
       const left=32-gutter,right=95+gutter
       if(i<left||i>right||j<left||j>right)rgb=0xff00c8
       u=clamp(i-32,0,63)/64+.5/64;v=clamp(j-32,0,63)/64+.5/64
     }
     if(code===17){
       const x=abs(u-.5),y=abs(v-.5)
       bytes[at]=round(255*clamp(min(.5-x,.5-y)*10))
       bytes[at+1]=(floor((v+u)*6)%2)?212:41
       bytes[at+2]=hypot(x-.28,y-.28)<.135?255:0
     }else{
       rgb=rgb??tile(u,v)
       bytes[at]=rgb>>16;bytes[at+1]=(rgb>>8)&255;bytes[at+2]=rgb&255
     }
     bytes[at+3]=255
   }
   return bytes
 }
 function info(s){
   const {code,n,w,ax,by,tx,ty}=s,fix=x=>+x.toFixed(2)
   if(!code)return [n+' × '+n+' texels',fix(n/w)+' texels per metre']
   if(code===1)return ['UV scale    '+ax+'×','Offset    '+fix(tx-.5+.5*ax)+'  /  '+fix(ty-.5+.5*by)]
   if(code===2)return ['Sampling grid    '+round(Math.atan2(s.ay,ax)/rad)+'°','Pivot    '+s.x+'  /  '+s.y]
   if(code===3)return ['U    '+ax+'×','V    '+by+'×']
   if(code===4)return [s.second?'Separate UV sets':'Shared UVs',ax+' repeats per side']
   if(code<9)return [['Repeat','Mirror','Clamp','Border'][s.wrap],fix(tx)+' ≤ U ≤ '+fix(tx+ax)]
   if(code<11)return [s.point?'One texel':'Four neighbors',n+' × '+n+' source']
   if(code===11)return ['Level    '+s.level,Number.isInteger(s.level)?'One level':'Two levels blended']
   if(code===12)return ['Up to '+s.taps+(s.taps===1?' tap':' taps'),'Board tilt    '+round(s.angle/rad)+'°']
   if(code===13)return ['Mip bias    '+(s.bias>0?'+':'')+s.bias,'Board tilt    '+round(s.angle/rad)+'°']
   if(code===14)return ['Gutter    '+s.gutter+' texels','Level    '+s.level]
   if(code===15)return [s.sign<0?'Inverted Y':'Original Y','Light    '+round(s.light/rad)+'°']
   if(code===16)return ['Paint weight',s.mask.toFixed(3)]
   return ['ORM preview',['R    Occlusion','G    Roughness','B    Metallic'][s.channel]]
 }
 const wrapIndex=(i,n,mode)=>{
   if(mode>=2)return clamp(i,0,n-1)
   if(mode===0)return i-floor(i/n)*n
   i-=floor(i/(n*2))*n*2
   return i<n?i:2*n-1-i
 }
 // The 2D view uses a fixed orthographic projection and evaluates the same
 // addressing, level blending and derivative approximation on the CPU.
 function fallback(c,key,p){
   const s=layout(key,p),{code,n,w,ax,bx,ay,by,tx,ty}=s
   const W=round(w*91*cos(s.angle)),H=round(w*91),left=round(400-W/2),top=round(242-H/2)
   c.fillStyle='#254b58';c.fillRect(0,0,800,540)
   c.fillStyle='#e2ac60';c.fillRect(left-10,top-10,W+20,H+20)
   const bytes=texture(s),chain=[bytes]
   if(code>=11&&code<=14)for(let k=n;k>1;k/=2){
     const layer=new Uint8Array(k*k),prev=chain[chain.length-1]
     for(let j=0;j<k/2;j++)for(let i=0;i<k/2;i++)for(let ch=0;ch<3;ch++){
       const off=4*(2*j*k+2*i)+ch
       layer[(j*k/2+i)*4+ch]=round((prev[off]+prev[off+4]+prev[off+4*k]+prev[off+4*k+4])*.25)
     }
     chain.push(layer)
   }
   const image=c.createImageData(W,H),pix=image.data
   const dx=ax*n/W,dy=by*n/H,taps=min(s.taps,max(1,Math.ceil(dx/max(1,dy))))
   const level=code===12||code===13?clamp(log2(max(dx/taps,dy))+s.bias,0,log2(n)):s.level
   const lo=floor(level),mix=level-lo
   function fetch(u,v,l,ch){
     const k=n/(1<<l),a=chain[l],i=u*k-.5,j=v*k-.5,ix=floor(i),iy=floor(j)
     const x=wrapIndex(ix,k,s.wrap),y=wrapIndex(iy,k,s.wrap)*k
     const x1=wrapIndex(ix+1,k,s.wrap),y1=wrapIndex(iy+1,k,s.wrap)*k,fx=i-ix,fy=j-iy
     return ((1-fx)*a[4*(y+x)+ch]+fx*a[4*(y+x1)+ch])*(1-fy)+((1-fx)*a[4*(y1+x)+ch]+fx*a[4*(y1+x1)+ch])*fy
   }
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     const x=(i+.5)/W,y=1-(j+.5)/H,u=ax*x+bx*y+tx,v=ay*x+by*y+ty,start=4*(j*W+i)
     pix[start+3]=255
     const off=4*(wrapIndex(floor(v*n),n,s.wrap)*n+wrapIndex(floor(u*n),n,s.wrap))
     const mu=s.second?x:u-floor(u),mv=s.second?y:v-floor(v)
     let glint=0
     if(code===15){
       const h=hypot(x-.5,y-.5),slope=Math.exp(-((h-.324)**2)/.0007)*s.height
       glint=max(0,(slope*((x-.5)*cos(s.light)+(y-.5)*sin(s.light)*s.sign)/max(.001,h)+.45)/hypot(1,slope))
     }
     for(let ch=0;ch<3;ch++){
       let value=0
       if(s.wrap===3&&(u<0||v<0||u>1||v>1))value=[21,52,68][ch]
       else if(s.point)value=bytes[off+ch]
       else if(code===15)value=[209,110,55][ch]*(.36+.84*glint)+(hypot(x-.5,y-.5)<.33?25:0)
       else if(code===17)value=(bytes[off+s.channel]-128)*s.contrast+128
       else for(let j=0;j<taps;j++){
         const a=u+((j+.5)/taps-.5)*ax/W
         value+=((1-mix)*fetch(a,v,lo,ch)+(mix?mix*fetch(a,v,lo+1,ch):0))/taps
       }
       if(code===4&&abs(mv-.47*mu-.25)<.094)value*=.43
       if(code===16)value=value*s.mask+[22,46,58][ch]*(1-s.mask)
       if(code===2&&((abs(x-s.x)<.004&&abs(y-s.y)<.047)||(abs(y-s.y)<.004&&abs(x-s.x)<.047)))value=22
       pix[start+ch]=value
     }
   }
   c.putImageData(image,left,top);hud(c,...info(s))
 }
 return {layout,texture,info,wrapIndex,linear}
})()
