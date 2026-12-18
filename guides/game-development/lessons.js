const epic = 'https://dev.epicgames.com/documentation/en-us/unreal-engine/'
const blender = 'https://docs.blender.org/manual/en/'
const godot = 'https://docs.godotengine.org/en/'
const lessons = [
{
 id:'bounce', area:'Lighting', term:'Bounce light', question:'Why do the shadows look black?',
 files:['direct','courtyard'], labels:['No diffuse bounce','Four diffuse bounces'],
 cue:'Watch the shadow under the bowl and the grooves on the right. Both pick up warm color while the sun stays fixed.',
 why:'Light hits the orange wall. The wall scatters some of that light onto nearby surfaces, tinting the shade. This color transfer is called color bleeding. Global illumination (GI) accounts for indirect light like this.',
 limit:'Raising exposure brightens the sunlit floor too. For a fixed room, you can often bake the bounce into textures called lightmaps. A moving sun may need a dynamic solution.',
 vague:'Make the room more realistic.',
 prompt:'Bring warm reflected light from the orange wall into the shadows around the bowl. Keep the sunlight and exposure fixed. Check which GI options our engine supports. Show the same camera view with and without the bounce, and report the frame time.',
 source:['Blender · Light paths',blender+'2.90/render/cycles/render_settings/light_paths.html']
},
{
 id:'shadow',area:'Shadows & occlusion',term:'Soft shadows',question:'Why do the shadows look cut out?',
 files:['hard','soft'],labels:['Small light source','Larger light source'],
 cue:'Compare the edge of the bowl’s shadow with the diagonal stripe on the wall. The distant stripe spreads more.',
 why:'A larger apparent light source can peek around an obstacle. Where only some of the source is visible, a partially lit band forms. This is the penumbra. It widens as the shadow travels away from the object.',
 limit:'A uniform blur can erase contact with the floor. Keep the edge tighter at the base. Crisp shadows can be the right choice for bright noon sun.',
 vague:'Soften everything.',
 prompt:'Make the courtyard light feel like hazy sun. Soften cast shadows more as they move away from their objects. Preserve tight contact at the vase base. Compare the floor and wall at the same light direction and exposure.',
 source:['Blender · Light size and angle',blender+'latest/render/lights/light_object.html']
},
{
 id:'reflection',area:'Reflections',term:'Reflection fallback',question:'Why does a reflection vanish when I turn?',
 why:'Screen-space reflections (SSR) look for reflected objects in the current camera image. Once the reflected object leaves the frame, there may be no pixels to sample. A reflection probe stores another view of the surroundings to fill gaps.',
 limit:'A static probe can miss moving objects or show them at the wrong angle. A flat mirror may justify an extra camera view, called a planar reflection.',
 vague:'Add ray tracing.',
 prompt:'Tilt the view down until the bulbs leave the frame. If SSR loses their reflections on the table, blend in a local reflection capture where screen data runs out. Keep the tabletop roughness fixed. Repeat the tilt and check for abrupt transitions.',
 source:['Epic · Reflection methods',epic+'reflections-environment-in-unreal-engine']
},
{
 id:'noise',area:'Ray & path tracing',term:'Denoising',question:'Why does the image look sandy?',
 files:['noise','filtered'],labels:['Two samples per pixel','Same budget, denoised'],
 cue:'Check the wall for grain, then the thin stems for lost detail. Both renders use two samples per pixel.',
 why:'A path tracer estimates light by sampling possible paths. With very few samples, neighboring pixels can get quite different estimates. A denoiser uses patterns in the image and sometimes geometry information to smooth that noise.',
 limit:'Filtering can mistake fine texture for noise. Check motion separately, since a clean still can hide flicker or trails.',
 vague:'Remove the grain.',
 prompt:'Compare denoising on and off at the same low sample count. Inspect the flat wall and thin stems against a higher-sample reference. Flag detail loss and measure the extra render time before choosing a setting.',
 source:['Blender · Sampling and denoising',blender+'5.3/render/cycles/render_settings/sampling.html']
},
{
 id:'roughness',area:'Materials & surfaces',term:'Roughness',question:'Why does the vase look chalky?',
 files:['matte','courtyard'],labels:['Roughness 0.78','Roughness 0.21'],
 cue:'Follow the white highlight on the vase’s left shoulder. The glaze color and light stay the same.',
 why:'Tiny surface facets reflect light in different directions. A rough finish spreads the highlight. A smooth glaze concentrates it into a smaller, brighter patch. Roughness controls that spread in a physically based material.',
 limit:'Metallic describes a different property. Glazed ceramic can be shiny and still be nonmetallic. A roughness map lets worn patches differ from fresh glaze.',
 vague:'Make the vase shiny.',
 prompt:'Give the ceramic vase a smooth glaze by lowering roughness. Keep it nonmetallic and preserve the teal base color. Rotate the light and check that the bright spot moves across the surface. Leave the stone base matte.',
 source:['Epic · Physically based materials',epic+'physically-based-materials-in-unreal-engine']
},
{
 id:'bevel',area:'Geometry & detail',term:'Beveled edges',question:'Why does this block look computer-made?',
 files:['sharp','bevel'],labels:['Sharp corner','Rounded bevel'],
 cue:'Look at the front left corner of the plinth. A thin highlight now traces the top edge.',
 why:'At a perfectly sharp edge, the surface changes direction abruptly. A bevel adds a narrow strip at intermediate angles. Some of those angles catch the light, making the edge easier to read.',
 limit:'A wide bevel can make stone look like a toy. At a distance, extra geometry may cost more than the detail is worth.',
 vague:'Add more polygons.',
 prompt:'Add a small rounded bevel to the visible edges of the stone plinth. Preserve its outer size and flat faces. Compare the highlight up close and at gameplay distance, then use the fewest segments that keep the silhouette smooth.',
 source:['Blender · Bevel modifier',blender+'4.0/modeling/modifiers/generate/bevel.html']
},
{
 id:'haze',area:'Atmosphere & sky',term:'Aerial perspective',question:'Why do the mountains look stacked?',
 why:'Along a longer path through air, more light from the landscape scatters away and more scattered light enters the view. Distant forms often lose contrast and shift toward the haze color.',
 limit:'A flat tint also washes out the foreground. Distance fog can separate ridges while keeping nearby obstacles clear.',
 vague:'Make the landscape epic.',
 prompt:'Separate the ridges with subtle distance fog that approaches the sky color. Keep the trail and nearest trees crisp. Compare both versions from the overlook and verify that the far pass is still recognizable.',
 source:['Godot · Fog and aerial perspective',godot+'stable/tutorials/3d/environment_and_post_processing.html']
},
{
 id:'water',area:'Water',term:'Water absorption',question:'Why does the lake look like blue glass?',
 why:'Light crossing more water loses more energy to absorption and scattering. Different wavelengths can be absorbed at different rates. A longer underwater path can change both the bottom’s color and how clearly you see it.',
 limit:'A depth gradient is a useful approximation. The actual path also depends on viewing angle. Different water types need different colors.',
 vague:'Improve the water shader.',
 prompt:'Keep the shore transparent enough to read the pebbles. Fade the bottom toward deep teal as the underwater view path grows. Leave surface reflections unchanged. Check from above and from the player’s low camera.',
 source:['Epic · Single layer water',epic+'single-layer-water-shading-model-in-unreal-engine']
},
{
 id:'leaves',area:'Foliage & nature',term:'Leaf translucency',question:'Why do backlit leaves look like cardboard?',
 files:['opaque','translucent'],labels:['Opaque leaves','Light transmitted'],
 cue:'Compare the leaf faces against the dark wall. The branches stay dark while thin leaves catch the light behind them.',
 why:'Some light travels through a thin leaf and scatters toward you. Two-sided foliage shading can imitate that glow even when the visible face points away from the light.',
 limit:'Lowering opacity can make the background show through as if the leaf were glass. Reserve stronger transmission for thin tissue and keep stems opaque.',
 vague:'Brighten the tree.',
 prompt:'Use translucent foliage shading on leaves so backlighting reveals a soft green glow. Keep the stems opaque and the leaf silhouettes solid. Show front-lit and backlit views to check that the canopy never looks self-lit.',
 source:['Epic · Two sided foliage',epic+'shading-models-in-unreal-engine']
},
{
 id:'focus',area:'Camera & post-processing',term:'Depth of field',question:'Why does the background compete for attention?',
 files:['deep','shallow'],labels:['Deep focus','Shallow focus'],
 cue:'Look at the peel on the front orange, then at the fruit in the bowl. The camera has not moved.',
 why:'Depth of field is the range of distances that appear sharp. A wider aperture, expressed as a smaller f-number, can narrow that range. The sharp subject then stands out against softer shapes.',
 limit:'This exaggerated example suits an inspection shot. Background blur during play can conceal hazards, targets or important text.',
 vague:'Make this cinematic.',
 prompt:'In the item inspection view, focus on the foreground orange and soften the bowl behind it using shallow depth of field. Keep the framing and exposure fixed. Restore deep focus on return to gameplay and leave the interface sharp.',
 source:['Blender · Camera focus',blender+'5.4/render/cameras.html']
},
{
 id:'edges',area:'Anti-aliasing & upscaling',term:'Edge anti-aliasing',question:'Why do diagonal edges look like stairs?',
 why:'A single sample can only tell whether one point in a pixel falls inside a triangle. Multisample anti-aliasing (MSAA) tests coverage at several points and blends the covered fraction. The original tram comparison uses four points per pixel.',
 limit:'MSAA targets geometry edges. If the sparkle is inside a surface, check texture filtering or shiny highlights first. Test motion as well as stills.',
 vague:'Make the image sharper.',
 prompt:'At native resolution, compare MSAA off and 4× on the diagonal handrail if the renderer supports it. Keep sharpening fixed. Show a still and a slow pan, and report the GPU cost. Check texture shimmer separately.',
 source:['Godot · 3D antialiasing',godot+'latest/tutorials/3d/3d_antialiasing.html']
},
{
 id:'feet',area:'Animation & characters',term:'Foot placement',question:'Why does one boot float on stairs?',
 why:'A walking animation made on flat ground expects both feet at the same height. Inverse kinematics (IK) starts with a target for the foot and works backward to find workable knee and hip angles.',
 limit:'Only lock a foot during its planted phase. If the ground is out of reach, adjust the pelvis or limit the correction to avoid stretching the leg.',
 vague:'Fix the walk cycle.',
 prompt:'During planted frames, place each boot on its own ground hit with foot IK. Blend the correction out as the foot lifts. Preserve stride timing and test a staircase, a slope and a ledge for floating, sliding or knee pops.',
 source:['Epic · Inverse kinematics',epic+'ik-setups?application_version=4.27']
},
{
 id:'smoke',area:'Effects & physics',term:'Soft particles',question:'Why does smoke end in a straight line?',
 why:'A smoke puff is often a flat image facing the camera. Where it cuts into solid geometry, the visible part can end abruptly. Soft particles compare the puff’s depth with the scene and fade it near the intersection.',
 limit:'A long fade makes smoke disappear too early. The technique needs usable scene depth and may miss transparent surfaces.',
 vague:'Make smoke more realistic.',
 prompt:'Fade the dust particles only near intersections with solid ground using scene depth. Preserve the density above the ground. Sweep the camera past the ledge and check for both a hard seam and an empty gap.',
 source:['Unity · Soft particles','https://docs.unity3d.com/2019.3/Documentation/Manual/shader-StandardParticleShaders.html']
},
{
 id:'jump',area:'Game feel',term:'Coyote time',question:'Why did my jump miss the ledge?',
 why:'A strict ground check rejects a jump as soon as the feet leave the platform. Coyote time briefly keeps the jump available after walking off, so a slightly late press can still count.',
 limit:'Jump buffering handles the opposite timing error. It remembers a press just before landing. Start with a short window and tune it to the game’s speed.',
 vague:'Make jumping feel better.',
 prompt:'Allow one jump for 100 ms after walking off a ledge. Consume the grace period on jump and clear it after a normal takeoff. Keep jump height fixed. Test presses 70 ms and 130 ms after leaving, plus a second press in midair. Only the 70 ms jump should succeed.',
 source:['Game Maker’s Toolkit · Jump timing','https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code']
},
{
 id:'sound',area:'Audio',term:'Sound occlusion',question:'Why does music sound clear through a wall?',
 labels:['Direct sound','Muffled sound'],
 cue:'The wall and listener stay put. Shorter bars on the right show quieter high frequencies. Play both examples to hear the difference.',
 why:'A wall can reduce high frequencies more than low ones. A game can approximate that effect with a low-pass filter, which lets low tones through while reducing higher ones when the path is blocked.',
 limit:'Abruptly toggling the filter can click or draw attention to a doorway. Blend it gradually. Reverb describes reflected sound in the space and solves a different problem.',
 vague:'Improve spatial audio.',
 prompt:'Muffle the radio when a wall blocks its path to the listener. Ease the low-pass filter in and out at the doorway. Keep the distance falloff unchanged. Walk through twice to check that the change sounds smooth.',
 source:['Epic · Occlusion filtering',epic+'API/Runtime/Engine/Sound/FSoundAttenuationSettings/OcclusionLowPass-?application_version=5.5']
},
{
 id:'route',area:'World building',term:'Visual wayfinding',question:'Why do players miss the entrance?',
 why:'A path suggests where walking is possible. When its edges converge on the cabin door, the route and the landmark support the same choice. Designers sometimes call those edges leading lines.',
 limit:'Players can look anywhere. A composition that works in a screenshot may fail from another approach. Observe first choices before adding more signs.',
 vague:'Make the level easier.',
 prompt:'Curve the existing path toward the cabin door. Keep the cabin, camera and difficulty unchanged. Test from three approach angles without a waypoint. Record where new players turn first and whether they find the entrance.',
 source:['The Level Design Book · Composition','https://book.leveldesignbook.com/process/blockout/massing/composition']
},
{
 id:'time',area:'Performance',term:'Frame budget',question:'Why does the game hitch near the fountain?',
 labels:['Cost spike','Lower peak'],
 cue:'Each bar represents a frame. The tallest drops from 32 to 16 milliseconds. These are illustrative times.',
 why:'At 60 frames per second, each frame has about 1,000 ÷ 60 = 16.67 milliseconds. A single slow frame can interrupt motion even if most frames are fast. A profiler shows where the time went.',
 limit:'A spike alone cannot tell you whether the CPU, GPU or loading caused it. Reproduce the same route on the target device before cutting detail.',
 vague:'Optimize everything.',
 prompt:'Profile three identical passes by the fountain on the target device at fixed resolution. For a 60 fps target, flag frames over 16.67 ms and identify the biggest cause. Change only that bottleneck. Compare frame-time traces and image quality before and after.',
 source:['Godot · Profiler and frame times',godot+'4.0/tutorials/scripting/debug/debugger_panel.html']
}
]
