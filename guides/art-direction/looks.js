// Original visual studies. Each recipe isolates selected traits of a wider practice.
(()=>{
const refs={
  "norm": [
    "Three.js · Shading models",
    "https://threejs.org/manual/pages/materials.html"
  ],
  "flat": [
    "Blender · Flat shading",
    "https://docs.blender.org/manual/en/3.0/scene_layout/object/editing/shading.html"
  ],
  "voxel": [
    "Mega Voxels · Volumetric pixels",
    "https://www.megavoxels.com/learn/what-are-voxels/"
  ],
  "tilt": [
    "Adobe · Tilt shift",
    "https://www.adobe.com/creativecloud/photography/technique/tilt-shift.html"
  ],
  "dither": [
    "Lospec · Pixel art and dithering",
    "https://lospec.com/pixel-art-tutorials/dithering"
  ],
  "palette": [
    "RGBDS · Four-tone palettes",
    "https://rgbds.gbdev.io/assets/files/rgbgfx.1-8b3e60b5163425c7df2daa4930ccc9ad.pdf#page=7"
  ],
  "crt": [
    "Libretro · CRT shaders",
    "https://docs.libretro.com/shader/crt/"
  ],
  "psx": [
    "Godot community · Vertex snap",
    "https://godotengine.org/asset-library/asset/5493"
  ],
  "cga": [
    "INSET manual · CGA palettes",
    "https://www.sfwriter.com/inset%20%28wordstar%207%29.pdf#page=31"
  ],
  "ascii": [
    "Paul Bourke · Character density",
    "https://www.paulbourke.net/dataformats/asciiart/"
  ],
  "infra": [
    "NASA · False colour",
    "https://science.nasa.gov/earth/earth-observatory/how-to-interpret-a-false-color-satellite-image/"
  ],
  "noir": [
    "BFI · Film noir",
    "https://www.bfi.org.uk/features/genres-where-draw-line"
  ],
  "rgb": [
    "Adobe · Duotone",
    "https://helpx.adobe.com/photoshop/desktop/quick-actions/add-duotone-effect-to-images.html"
  ],
  "technicolor": [
    "Eastman Museum · Two-colour process",
    "https://www.eastman.org/technicolor/technology/two-color-process"
  ],
  "harmony": [
    "Adobe · Colour harmony",
    "https://www.adobe.com/uk/creativecloud/design/discover/color-wheel.html"
  ],
  "film": [
    "Adobe · Natural light",
    "https://blog.adobe.com/en/publish/2021/08/09/how-to-use-natural-light-to-enhance-your-photography"
  ],
  "photo": [
    "Adobe · Sepia",
    "https://www.adobe.com/creativecloud/photography/discover/sepia-photography.html"
  ],
  "bleach": [
    "American Cinematographer · Bleach bypass",
    "https://theasc.com/post/the-film-book/visit-with-darius-khondji-sources-exposure/"
  ],
  "glow": [
    "Godot · Glow",
    "https://docs.godotengine.org/en/3.0/tutorials/3d/environment_and_post_processing.html"
  ],
  "fog": [
    "Blender · Mist",
    "https://docs.blender.org/manual/en/3.2/render/cycles/world_settings.html"
  ],
  "high": [
    "Adobe · High and low key",
    "https://www.adobe.com/creativecloud/video/discover/low-key-vs-high-key-lighting.html"
  ],
  "mono": [
    "Adobe · Monochrome channel mixing",
    "https://helpx.adobe.com/photoshop/desktop/adjust-color/selective-color-adjustments/create-monochrome-and-tinted-images-with-channel-mixer.html"
  ],
  "air": [
    "National Gallery of Art · Aerial perspective",
    "https://www.nga.gov/sites/default/files/migrate_images/content/dam/ngaweb/education/learning-resources/teaching-packets/pdfs/european-renaissance-art-tp2.pdf#page=50"
  ],
  "bloom": [
    "Unity · Lens effects",
    "https://docs.unity3d.com/ru/current/Manual/BestPracticeMakingBelievableVisuals8.html"
  ],
  "cross": [
    "Adobe · Tone and colour",
    "https://helpx.adobe.com/my_ms/camera-raw/desktop/using/make-color-tonal-adjustments-camera.html"
  ]
};
addGLSL('studio',`
vec3 sat(vec3 c,float a){return mix(vec3(lum(c)),c,a);}
vec3 levels(vec3 c,float n){return floor(c*n+.5)/n;}
vec3 tone(vec3 c,float n){return c+(floor(lum(c)*n+.5)/n-lum(c));}
vec3 wheel(float h){return .5+.5*cos(6.283185*(h+vec3(0.,-.33333,.33333)));}
vec3 dye(vec3 hue,float l){return mix(hue*min(1.,l*1.72),vec3(1),smoothstep(.48,1.,l));}
float redpart(vec3 c){return c.r-max(c.b,c.g);}
vec2 grid(vec2 uv,float s){return (floor(uv*res/s)+.5)*px*s;}
float pat(vec2 p,float s){
 vec2 a=mod(floor(p*res/s),2.),b=mod(floor(p*res/(s*2.)),2.);
 return (4.*(2.*mod(a.x+a.y,2.)+a.y)+2.*mod(b.x+b.y,2.)+b.y-7.5)/16.;
}
vec3 four(float l,vec3 a,vec3 b,vec3 c,vec3 d){return l<.25?a:(l<.5?b:(l<.75?c:d));}
`);
// Each control is a name, starting percentage and a cue.
function group(name,rows){
 for(const row of rows)row[7]=row[7].split('|').map(f=>{let [label,n,hint]=f.split('/');return [label,+n,hint]});
 addStyles(name,refs,rows);
}
group("Shape & surface",[
['cel','Cel shading','norm','Broad bands of light and shadow make the tower’s shape easy to read. A dark outline separates it from a sky of similar brightness.','Follow the bands around the tower and the thin line against the sky.','Too few bands can flatten the curved tower. Watch for bands that jump as the light moves. This preview groups brightness after lighting, so a change in surface colour can also create a false shadow edge.','Group the light into a few crisp bands and ink the silhouettes in deep navy. Keep the red stripe clean enough to read from a distance.','Light bands/32/More steps soften the jumps|Ink width/36/Trace thicker boundaries|Colour punch/65/Intensify the local colours',
'vec3 base=sat(tone(c,2.+floor(k.x*10.)),.55+1.24*k.z);return mix(base,vec3(.042,.095,.154),edge(uv,.22+2.55*k.y)*.86);'],
['original','Natural daylight','norm','A diffuse sky fills the shadows while a directional light picks out surfaces facing the sun. Start here to judge the model itself.','Rotate the light and compare the lit wall to the cliff under the trees.','This small faceted model keeps the same geometry even when you increase contrast.','Keep the coastal colours, a clear warm key light and soft sky fill. Retain detail on both sides of the tower.','Brightness/50/Lighten the whole frame|Contrast/50/Separate light and shadow|Colour/50/Increase saturation',
'return (sat(c,k.z*2.)-.5)*(.5+k.y)+k.x;'],
['flat','Flat colour','norm','Removing the light response lets adjacent colour shapes carry the scene. The object colours stay steady as the sun moves.','Check the cottage wall and the planes of the cliff.','A tiny fence can disappear into a patch of similar colour. The sky retains its own gradient.','Use unlit local colours with clear boundaries. Keep the roof distinct from the walls when the sun moves.','Saturation/64/Boost the base colours|Value steps/56/Break up smooth gradients|Dividing line/12/Separate adjacent shapes',
'return sat(levels(c,3.+floor(k.y*23.)),k.x*2.)*(1.-edge(uv,1.)*k.z);','unlit'],
['low-poly','Faceted low poly','flat norm','Each triangle gets one surface normal, so slopes catch light as distinct planes. The light direction matters more than a drawn contour.','Turn the sun across the rocks and roof. Watch the triangular patches.','Flat shading reveals the existing triangles. It does not reduce their count.','Shade each plane flat. Make the cliff facets visible and keep the skyline clean without black outlines.','Plane contrast/70/Separate neighbouring values|Shadow blue/46/Cool the darker planes|Vibrance/69/Push apart local colours',
'return (sat(c,.45+k.z*1.44)-.5)*(.58+k.x)+.5+vec3(-.14,.02,.29)*k.y*(1.-lum(c));','facets'],
['voxel','Voxel sculpture','voxel','A fixed 3D grid turns surfaces into stacks of cubes. You can orbit and see the sides of each block.','Look at the stepped roofline against the sky as you rotate.','This samples the island surface only. The sea, birds and boat keep their original motion and fine railings may merge.','Build the island from a consistent world-space cube grid. Keep the red band continuous and check that the steps hold when orbiting.','Cube size/25/Eleven world-space grid sizes|Colour steps/42/Reduce colour banding|Seams/28/Emphasise the block edges',
'return levels(c,3.+floor(20.*k.y))*(1.-edge(uv,1.)*.91*k.z);','voxel'],
['clay','Clay maquette','norm','A single matte material removes the distraction of local colours. Cast shadows describe how parts fit together.','Look beneath the eaves and along the raised lantern railing.','Colour-coded landmarks lose their meaning. Check the original before judging navigation.','Use one warm matte clay material. Read the house by its planes and contact shadows alone.','Terracotta/44/Warm the model|Relief/58/Deepen small edges|Soft light/40/Lift the shade',
'return mix(c,c*vec3(1.13,.62,.44),k.x)+.25*k.z*(1.-c)-edge(uv,1.)*.38*k.y;','clay'],
['plastic','Glossy toy','norm glow','Smooth glossy surfaces concentrate highlights into bright glints. Saturated colour helps the set feel moulded.','Orbit until a glint travels over the sea or roof.','Large flat faces only flash at certain angles. A polished toy would also have bevelled edges.','Use glossy coloured plastic with small moving highlights. Keep the silhouettes and avoid washing out the stripes.','Candy colour/75/Increase saturation|Glow/46/Spread bright patches|Black point/46/Deepen dark plastic',
'return sat(c,.6+1.25*k.x)+max(soft(uv,3.)-.6,0.)*k.y-.2*k.z*(1.-c);','plastic'],
['gold','Gilded model','norm','A shared metallic material and a narrow amber palette make the model read as a single cast object.','Check the roof highlight and the warm shadow side of the tower.','The simple light rig has no environment reflection map. Hue alone cannot recreate real gold.','Treat the model as a gilded casting. Preserve amber shadows and small pale highlights on raised edges.','Copper tint/41/Shift yellow to red|Polish/62/Increase contrast|Edge glint/26/Pick out raised edges',
'return (c*mix(vec3(1.2,1.22,.92),vec3(1.34,.66,.54),k.x)-.4)*(.7+k.y)+.4+edge(uv,1.)*k.z*.46;','gold'],
['normals','Normal colours','norm','Surface directions relative to the camera become red, green and blue values. A turn in space becomes a change in hue.','Orbit and watch fixed faces change colour as they turn relative to you.','This is a graphic use of normal data. The colours no longer tell you where the sun is.','Use a camera-space normal palette with iridescent planes. Keep the roof easy to identify through a quarter turn.','Colour intensity/68/Push the directional hues|Channel shift/22/Swap the axis colours|Contours/30/Define silhouettes',
'return sat(mix(c,c.gbr,k.y),2.*k.x)*(1.-edge(uv,1.1)*k.z);','normal'],
['miniature','Tilt-shift miniature','tilt','A narrow strip of sharp detail suggests the shallow focus of a close-up. The whole coast starts to read like a small tabletop set.','Move the sharp strip from the boat up to the lantern.','This screen-space strip can blur the top of an object that stands inside the focus zone.','Create a miniature look with one sharp band through the front door and soft foreground and distance. Keep the door readable.','Focus height/44/Slide the sharp strip up|Band width/30/Keep more in focus|Lens softness/82/Blur the outer strips',
'return sat(soft(uv,smoothstep(.02+.26*k.y,.28+.26*k.y,abs(uv.y-k.x))*k.z*6.),1.24);']
]);
group('Retro graphics',[
['pixel-art','Pixel art','dither','Large, square samples trade small details for distinct clusters. Fewer colours make neighbouring pixels read together.','Check whether the lantern is still readable when the fence disappears.','Hand-placed pixel art gives an artist control over each cluster. This sampled image can shimmer in motion.','Use bold pixel clusters and a restricted palette. Keep a clean stepped roof and make the lantern legible at native size.','Pixel size/35/Increase the size of each square|Palette range/31/Allow more shades per channel|Cluster softness/48/Average fine detail before sampling',
'float s=2.+floor(16.*k.x);vec3 p=soft(grid(uv,s),k.z*log2(s));return levels(sat(p,1.3),2.+floor(13.*k.y));'],
['one-bit','One-bit silhouette','dither','Each cell is either dark or light. Moving the cut point changes which shapes merge into a single mass.','Watch the trees join the cliff as you darken the frame.','Only two values survive. Interior details can vanish even if the silhouette is clear.','Use one dark ink and one light ground. Keep a strip of light between the tree line and tower.','Cell size/22/Widen the square steps|Dark coverage/53/Turn more cells to ink|Edge ink/32/Recover small outlines',
'float s=1.+floor(10.*k.x);vec2 p=grid(uv,s);float l=lum(soft(p,.5*log2(s)))-k.z*edge(p,s*.55)*.32;return mix(vec3(.05,.074,.12),vec3(.99,.96,.8),step(.08+.84*k.y,l));'],
['ordered','Ordered dither','dither','A repeating threshold grid places dark and light pixels in a regular pattern. At a distance they suggest intermediate values.','Inspect the repeating texture in the sky and on the rocks.','At high strength the pattern competes with the fence and moving waves.','Build gradients from ordered dots. Leave the hard edges of the roof intact and check the pattern at full size.','Dot size/27/Scale the repeating tile|Dither/75/Increase the pattern contrast|Shade count/14/Introduce intermediate tones',
'float s=1.+floor(6.*k.x);vec2 p=grid(uv,s);return levels(soft(p,.75*log2(s))+pat(p,s)*k.y*.85,1.+floor(7.*k.z));'],
['handheld','Four-tone handheld','palette dither','Four distinct brightness levels suggest a simple handheld display. A green tint unifies the bright and dark cells.','Watch the roof and the sea trade shades as the threshold changes.','The green palette is a choice. Hardware screens and their lighting varied.','Reduce the scene to four olive values. Keep a pale background and test the dark roof against it.','Cell size/37/Lower the virtual resolution|Midtone lift/47/Move the tone boundaries|Screen tint/85/Shift grey toward olive',
'float s=2.+floor(11.*k.x);vec2 p=grid(uv,s);float l=lum(soft(p,.71*log2(s)))+k.y*.54-.27+.16*pat(p,s);vec3 g=four(l,vec3(.044,.17,.12),vec3(.22,.37,.22),vec3(.56,.68,.26),vec3(.82,.9,.51));return sat(g,k.z*1.25);'],
['cga','CGA four-colour','cga','A cyan, magenta, white and black palette makes warm and cool regions stand out even at low resolution.','Compare the pink stripe with the cyan water and black pines.','The colour choices reference one historical palette. The sampling grid is adjustable for this display.','Use a black, cyan, magenta and white palette. Keep the red landmarks magenta and separate the trees from the water.','Pixel pitch/25/Enlarge the cells|Ink threshold/53/Extend the darkest areas|Pattern/43/Alternate the two bright hues',
'float s=1.+floor(12.*k.x);vec2 p=grid(uv,s);vec3 a=soft(p,.7*log2(s));float q=pat(p,s)*k.z;float l=lum(a)+q*.63;return l<.14+.43*k.y?vec3(.048):l>.83?vec3(1.):a.r+q>a.g?vec3(1.,.26,.91):vec3(.26,1.,1.);'],
['psx','Early 3D · PS1 era','psx dither','Vertices snap to a coarse screen grid. As you orbit, the corners jump before the rest of the surface catches up.','Orbit slowly and follow the fence posts and the tips of the sails.','The fixed vertex grid is a stylistic approximation. This scene does not emulate a console texture pipeline.','Snap projected vertices to a low-resolution grid. Retain the silhouette, restrict colour depth and check the jitter during a slow turn.','Display pixel/24/Coarsen the final image|Colour precision/27/Raise the channel precision|Dither/68/Break up the colour bands',
'float s=1.+floor(7.*k.x);vec2 p=grid(uv,s);float n=4.+floor(k.y*27.);return levels(src(p)+pat(p,s)*k.z*1.5/n,n);','snap'],
['crt','CRT television','crt','Dark scanlines and a repeating colour mask recall a phosphor display. Screen curvature bends straight lines near the corners.','Look at the cloud edges and the vertical tower near the frame edge as you orbit.','Resizing a fine mask can introduce new patterns. Inspect the exported frame at its native resolution.','Give the coastal scene curved glass, a faint RGB mask and visible scanlines. Keep the tower legible through the lines.','Scanlines/64/Darken alternate rows|Mask/43/Separate the phosphor colours|Curvature/53/Bow the image edges',
'vec2 d=uv-.5;vec2 p=uv+d*dot(d,d)*.38*k.z;vec3 m=step(vec3(.66),fract((floor(uv.x*res.x)+vec3(0,1,2))/3.));return (soft(p,1.15)*1.12+.13*soft(p,3.))*(1.-k.x*.52*pow(sin(uv.y*res.y*.86),2.))*(1.-k.y*.46*(1.-m))*step(max(abs(p.x-.5),abs(p.y-.5)),.5);'],
['terminal','Text-mode shading','ascii','A sparse glyph leaves most of its cell dark. Denser marks gradually replace it as the image brightens.','Find the dots in the shadows and the bright cross shapes on the clouds.','This tiny procedural character set cannot reproduce small lettering on a building.','Build a glowing text-mode landscape from a fixed grid of marks. Maintain the outline of the tower at a distance.','Type size/25/Make the glyphs larger|Density/53/Fill more of each cell|Amber/25/Move green toward amber',
'vec2 sz=vec2(5.,8.)*(1.+k.x*2.6);vec2 p=uv*res/sz;float l=lum(soft((floor(p)+.5)*sz*px,2.4))+k.y*.74-.37;vec2 f=abs(fract(p)-.5);float bar=min(f.x,f.y);float a=l<.2?0.:l<.39?step(length(f),.12):l<.55?step(f.y,.09):l<.73?step(bar,.11):l<.88?step(min(bar,abs(f.x-f.y)),.09):1.;return vec3(.018,.04,.034)+mix(vec3(.25,1.,.63),vec3(1.,.63,.18),k.z)*a*step(max(f.x,f.y),.426);'],
['vector','Vector monitor','crt glow','Only bright strokes remain on a dark field. A wider, dimmer version of the contour suggests a luminous trace.','Check the glowing line around the sails and along the lantern rail.','Extracted edges can break up where values match. Original vector artwork uses deliberate paths.','Trace silhouettes in glowing lines on near-black. Keep the boat rigging thinner than its hull.','Beam width/23/Thicken the bright core|Afterglow/54/Spread a soft halo|Phosphor/27/Shift green toward violet',
'float e=edge(uv,.32+k.x*1.7);float g=abs(lum(c)-lum(soft(uv,3.6)));return vec3(.012,.025,.055)+mix(vec3(.12,1.,.55),vec3(.84,.34,1.),k.z)*(e+g*k.y*3.);'],
['tape','Analogue video','bloom crt','Soft colour, horizontal row displacement and offset channels suggest an unstable video signal.','Check the red stripe for colour leaking beyond its edge.','This is a fixed damage pattern. Real tracking errors can change between frames.','Give the image a soft analogue video texture. Add slight row offsets and keep the colours bleeding mainly at high-contrast edges.','Tracking/42/Shift groups of rows|Colour bleed/62/Offset the red and blue channels|Signal noise/38/Add granular interference',
'vec2 p=uv+vec2((hash(vec2(floor(uv.y*res.y*.28),3.))-.5)*k.x*.021,0);vec2 d=vec2(k.y*.013,0);return vec3(soft(p+d,2.).r,soft(p,1.3).g,soft(p-d,2.).b)+(hash(floor(uv*res))-.5)*k.z*.44;']
]);
group('Colour direction',[
['single-hue','Monochromatic colour','harmony','One hue in many values makes the light pattern carry the scene. The palette stays related even as the brightness changes.','Compare the tonal separation of roof and sky after their original hues vanish.','Matching values can collapse once you remove hue contrast.','Keep the scene within a single hue family. Retain the pale tower as a value landmark when viewed in grey.','Hue/55/Move around the colour wheel|Purity/78/Remove neutral grey|Contrast/58/Separate light and dark',
'float l=(lum(c)-.5)*(.6+k.z)+.5;return mix(vec3(l),dye(wheel(k.x*.97),l),k.y);'],
['analogous','Analogous colour','harmony','Nearby hues share a common cast. Assigning them by warmth keeps some object identity while the whole scene feels related.','Watch the tree line shift away from the sky as the hue arc widens.','A palette that is too narrow may hide the roof among the trees.','Limit the palette to a short arc of nearby hues. Keep the strongest colour on the roof and retain clear light and dark shapes.','Centre hue/48/Rotate the full palette|Arc width/57/Separate neighbouring hues|Tint/75/Increase the common cast',
'float h=k.x*.97+(c.b-c.r)*.35*k.y;return mix(c,dye(wheel(h),lum(c)),k.z);'],
['complement','Complementary pair','harmony','Opposite hues create a warm and cool division. A small contrasting area becomes a strong focal point.','Compare the red roof area with the much larger field of cool water.','Equal areas of intense colour can compete for attention.','Give the water a dominant cool hue and reserve its opposite for the roof and stripe. Keep the walls close to neutral.','Accent hue/6/Rotate the pair|Balance/52/Spread the accent into neutrals|Purity/86/Strengthen both colours',
'float a=smoothstep(-.07,.2,redpart(c)+k.y*.52-.26);return mix(c,dye(mix(wheel(k.x*.97+.5),wheel(k.x*.97),a),lum(c)),k.z);'],
['triad','Triadic palette','harmony','Three hues spaced evenly around the colour wheel separate the land, buildings and sea into families.','Check which surfaces take the third hue as you raise the green bias.','A triad can feel noisy when all three colours are equally strong.','Assign three evenly spaced hues to the dominant red, green and blue regions. Keep light walls neutral enough to read as walls.','Hue rotation/4/Rotate all three hues|Green bias/47/Give foliage a larger share|Palette weight/79/Increase the three-way split',
'vec3 v=c+vec3(0.,(k.y-.5)*.49,0.);float h=v.r>max(v.g,v.b)?0.:v.g>v.b?.333:.667;return mix(c,dye(wheel(k.x*.97+h),lum(c)),k.z);'],
['accent','Selective colour','mono harmony','Desaturating all but one colour makes that accent stand apart even when it occupies a small area.','Start with the roof. Widen the selection until the cliffs also regain colour.','A hue selection can include unrelated objects with similar paint.','Leave the roof and stripe saturated against a nearly grey landscape. Keep the sky and trees quiet.','Selection width/46/Let in weaker reds|Backdrop colour/8/Restore colour elsewhere|Accent punch/66/Boost selected regions',
'return sat(c,mix(k.y,.55+1.5*k.z,smoothstep(.35-.68*k.x,.55-.67*k.x,redpart(c))));'],
['teal-orange','Teal and orange','cross harmony','Cool shadows and warmer highlights separate light from shade. The split follows brightness across different objects.','Check the cool side and warm top edge of the same pale wall.','A heavy split can tint white clouds and overpower the original materials.','Bias shadows toward teal and sunlight toward amber. Preserve a nearly white peak on the lighthouse.','Teal shade/76/Deepen cool shadows|Amber light/72/Warm the highlights|Crossover/58/Move the split into lighter areas',
'float l=lum(c),t=smoothstep(k.z*.6,k.z*.6+.34,l);return sat(c,.83)+mix(vec3(-.29,.135,.17)*k.x,vec3(.29,.094,-.22)*k.y,t)*(1.-smoothstep(.82,1.,l));'],
['candy','Pastel palette','cross harmony','Raising dark values while softening saturation leaves room for light, chalky colours. This describes the palette independently of the drawing medium.','Look at the pines as the darkest green turns mint.','When the blacks lift too far the foreground loses depth.','Use mint, blush and powder blue with a high minimum brightness. Preserve a visible gap between sky and tower.','White mix/63/Tint colours toward white|Colour strength/53/Keep more local colour|Rose cast/44/Warm the light tones',
'return mix(sat(c,.25+1.1*k.y),vec3(1.,.98-.19*k.z,.97-.075*k.z),.14+.62*k.x);'],
['infrared','False-colour foliage','infra','Changing the colour assigned to vegetation makes foliage stand apart from the buildings. Infrared composites can display bright plants in red.','Follow the pines and grass. Check where the red mask spills onto other surfaces.','This estimates vegetation from visible green. It has no infrared measurements.','Suggest an infrared landscape with crimson foliage and dark cyan water. Preserve natural brightness differences in the tree canopy.','Green sensitivity/49/Expand the leaf mask|Leaf brightness/76/Light up selected plants|Water depth/67/Darken cool regions',
'float f=smoothstep(.09-.22*k.x,.19-.22*k.x,c.g-max(c.r,c.b));return mix(c.gbr*vec3(.73,.88,1.)*(1.-k.z*.78*max(c.b-c.r,0.)),vec3(1.,.14,.36)*(.5*lum(c)+k.y),f);'],
['depth','Depth palette','fog rgb','A gradient assigned by distance separates layers even when two surfaces share the same paint. Orbiting changes which objects fall in each band.','Follow the colour transition from the nearest rocks to the far headlands.','A depth map removes most material and lighting cues. It can flatten objects at similar distances.','Colour the foreground in warm terracotta and the distance in slate blue. Retain hints of the original light to describe form.','Near plane/35/Move the warm zone back|Range/38/Spread colours through depth|Light detail/47/Bring back surface shading',
'float z=clamp((depthAt(uv)-5.-k.x*12.)/(6.+35.*k.y),0.,1.);return mix(mix(vec3(.69,.17,.07),vec3(1.,.83,.56),smoothstep(0.,.56,z)),vec3(.11,.29,.43),smoothstep(.48,1.,z))+(lum(c)-.5)*k.z;'],
['neon','Neon night','glow harmony','A dark foundation makes saturated edges look luminous. Lower-frequency light around a line suggests spill beyond it.','Trace the hot roof edge against the night sky.','This creates a glow in the image. Nearby surfaces receive no new light.','Use a navy night base with sparse cyan and pink luminous outlines. Keep the dark space between signs clear.','Line colour/50/Rotate the luminous pair|Line width/31/Expand the bright core|Spill/60/Spread light over neighbours',
'vec3 ink=wheel(.97*k.x+.42*smoothstep(-.1,.15,redpart(c)));return vec3(.034,.012,.12)+c*.15+ink*(edge(uv,.32+1.85*k.y)+abs(lum(c)-lum(soft(uv,4.)))*k.z*3.);']
]);
group('Light & film',[
['golden-hour','Golden hour','film glow','Warm highlights against cooler shade suggest low afternoon light. Bright surfaces spread a little colour into their surroundings.','Look at the sunlit edges of the tower and the colour of the shadow beneath the roof.','This grade does not lower the sun. The length of cast shadows stays the same.','Warm the lit surfaces to honey gold. Keep the shadowed windows cool and retain the cloud edges.','Sun warmth/78/Push sunlight toward amber|Shadow chill/46/Cool the unlit faces|Light spill/47/Spread bright highlights',
'float l=lum(c);return c+vec3(.29,.035,-.34)*k.x*l+vec3(-.14,-.04,.24)*(1.-l)*k.y+k.z*max(soft(uv,4.)-.58,0.)*.63;'],
['blue-hour','Blue hour','film','Cool ambient tones suggest twilight. Warm accents stand out as the surrounding daylight fades.','Look at the lantern panes and the red band against the blue sky.','Warm surfaces are selected by colour. They can look lit even when they emit no light.','Give the whole coast a twilight blue cast with a small warm glow at the lantern. Keep detail in the rocks.','Nightfall/56/Lower ambient brightness|Sky blue/73/Cool the daylight|Warm accents/74/Restore warm highlights',
'float a=smoothstep(.04,.39,c.r-c.b);return mix(sat(c,.65)*mix(vec3(1.),vec3(.36,.6,1.35),k.y)*(1.-k.x*.76),c*vec3(1.38,1.1,.64),a*k.z);'],
['mist','Aerial perspective','air fog','Distance lowers contrast as a pale atmospheric colour replaces dark and light details. Overlapping ridges separate into layers.','Compare the dark foreground pines with the far ridge behind them.','A single depth curve cannot form local pockets of mist between trees.','Fade the far ridges into blue haze while leaving the foreground crisp. Keep the boat clearly closer than the horizon.','Mist onset/42/Push clear air farther out|Density/63/Hide distant detail|Fog warmth/24/Move from blue to sand',
'float z=max(0.,min(depthAt(uv),65.)-4.-k.x*19.);return mix(c,mix(vec3(.64,.82,.95),vec3(1.,.82,.64),k.z),1.-exp(-z*(.008+k.y*.105)));'],
['high-key','High key','high','Bright midtones and open shadows concentrate values at the bright end of the range. A few dark marks give the eye scale.','Check the brightness of the cliff under the grass against the white clouds.','An aggressive lift can erase small differences in white surfaces.','Use airy high-key values with pale shadows. Keep the black window frames as measured accents.','Fill/58/Open the shadows|Whites/47/Brighten the upper range|Soft colour/58/Quiet saturation',
'return sat(mix(c,vec3(1.),(.14+.55*k.x)*(1.-lum(c)*.56))+k.y*.22*lum(c),1.-.86*k.z);'],
['low-key','Low key','high','A mainly dark frame leaves a few bright planes to carry the composition. Local highlights become important landmarks.','Watch how much of the tower stays lit as you close down the background.','Darkening an existing image can bury the shadow texture that careful lighting would preserve.','Keep most of the coast in deep shade. Let the pale tower catch a narrow patch of light and retain its shape.','Shadow depth/72/Compress the lower values|Light pool/45/Widen the bright region|Highlight lift/74/Recover the brightest surfaces',
'float a=1.-smoothstep(.08+.27*k.y,.42+.48*k.y,length(uv-vec2(.4,.59)));return c*pow(max(lum(c),.01),.7+2.3*k.x)*(.22+a*(.76+k.z));'],
['noir','Film noir','noir mono','A black-and-white image with strong shadow masses and isolated whites borrows the graphic lighting of noir.','Keep the railing separate from the lantern as the blacks deepen.','Lighting alone cannot convey the story and psychology of a film genre.','Use stark monochrome, dense shadows and a pool of light around the tower. Preserve readable highlights on the rails.','Black density/60/Strengthen shadow shapes|Red filter/57/Lighten warm objects|Vignette/64/Darken the corners',
'float l=mix(dot(c,vec3(.14,.46,.4)),dot(c,vec3(.67,.28,.05)),k.y);return vec3((l-.5)*(.95+1.65*k.x)+.43-k.z*dot(uv-.5,uv-.5)*1.46);'],
['sepia','Sepia photograph','photo bloom','A warm brown monochrome unifies the print. Lifting its darkest marks suggests a faded surface.','Compare the cloud whites and the darker brown railings.','The tint suggests a photographic process. It cannot date an image or establish its chemistry.','Use sepia tones with warm paper whites and faint grain. Preserve the lantern silhouette without deep black.','Brown tint/75/Increase warm toning|Fade/29/Lift dark values|Grain/28/Increase fine texture',
'float l=lum(c);return mix(vec3(l),mix(vec3(.16,.07,.015),vec3(1.1,.98,.78),l),k.x)+.39*k.y*(1.-l)+(hash(floor(uv*res))-.5)*k.z*.3;'],
['two-colour','Two-colour cinema','technicolor','The early two-colour Technicolor process recorded red and green information separately. Restricting the palette here turns blues toward cyan.','Compare the blue sky and the greens in the foliage. Watch the red stripe survive.','The channel mix is illustrative. It does not reconstruct historical filters, dyes or film stock.','Use a two-colour cinema palette of vermilion and blue-green. Preserve readable highlights and avoid pure blue in the sky.','Red record/51/Raise the warm component|Green record/44/Strengthen the cool record|Alignment/9/Slide the two records apart',
'float a=src(uv+vec2(k.z*.016,0)).r*(.58+.9*k.x);float b=c.g*(.62+.85*k.y);return vec3(a,b*.92+.08*a,b*.85+.09*a);'],
['bleach','Bleach bypass','bleach cross','High contrast paired with muted colour recalls a silver-rich film finish. Sharp whites and heavy shadows make surfaces look harsher.','Watch the green tree line lose colour as the white tower grows more pronounced.','This digital approximation can clip detail in the clouds. Physical film treatments vary by process.','Use a gritty bleach-bypass grade. Reduce saturation and deepen blacks without losing all the detail beneath the eaves.','Silver look/76/Drain colour|Hard contrast/61/Separate blacks and whites|Texture/39/Add fine grain',
'return (sat(c,1.-k.x)-.5)*(1.+k.y)+.48+(hash(floor(uv*res))-.5)*k.z*.24;'],
['dream','Soft-focus glow','glow bloom','Bright detail spreads across edges while some sharp structure remains underneath. A soft veil makes the image feel luminous.','Check the glow around the sails against the darker water.','Too much diffusion can turn small highlights into a broad featureless patch.','Add a soft halo around pale sails and bright clouds. Keep the main roofline sharp through the haze.','Diffusion/56/Spread the bright areas|Glow/69/Increase light leakage|Veil/32/Soften fine detail',
'vec3 b=soft(uv,1.4+4.4*k.x);return mix(c,b,k.z*.84)+k.y*max(b-.39,0.)*.77;']
]);
})();
