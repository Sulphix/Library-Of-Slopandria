art(1, `sun Direct sunlight > bounce Reflected light reaches ceiling
lamp Moving torch > bounce Bounce updates during play
bounce Calculate bounce in advance > cache Store for later frames
wall Unwrap each surface > map Store lighting in texture
probe Measure nearby light > ball Shade moving object
volume Fill room with samples > probe Blend nearby illumination
rays Trace from probes > probe Refresh bounced light
rays Estimate incoming light > cache Reuse nearby estimates
mesh Sample visible surfaces > dots Exchange light between samples
grid Divide space into voxels > beam Trace cones through cells
screen Visible color and depth > bounce Estimate bounce from pixels
screen Trace visible pixels > volume Check scene for misses
bounce First bounce lights wall > corner Later bounces reach recess
wall Red wall reflects sunlight > colors White surface picks up red
sky Light from many directions > shade Outdoor shadows stay readable
sky Open sky above yard | shade Porch roof blocks sky
corner Recess blocks most directions > normal Favor the opening
sky Light from all directions > chart Compress broad lighting shapes
map Panorama of surroundings > ball Light from image directions
sun Preserve bright sky details > glow Concentrate bright reflections
sun Lower sun angle > sky Longer path through air
sun Distant light source > rays Parallel light rays
spot Spot confines a beam | window Rect spreads light across area
window Polygonal emitter > ball Estimate shaped highlight
lamp Measured fixture output > beam Distinctive beam spread
mask Pattern over light > wall Project stripes on wall
glow Glowing neon surface > bounce Nearby wall receives light
lamp Visible lamp > spot Matching pool of light
window Implied window source > shade Shadows match window direction
bulbs Key and fill > glow Backlight separates silhouette
lamp Light behind subject > glow Bright edge against darkness
bounce Reflect existing light | lamp Add separate fill
window Window admits skylight > rays Aim samples through opening
volume Group by screen and depth > bulbs Check nearby lights
grid Divide screen into tiles > bulbs List lights per tile
bulbs Many possible contributors > dots Sample a weighted subset
frames Candidates across frames > cache Reuse weighted light samples
bulbs Many shadowed lamps > clean Filter sparse lighting samples
leak Thin wall leaks light > wall Fix missing wall coverage
lamp Lumens describe total output > target Lux measures received light
colors Lower kelvin looks warmer | sky Higher kelvin looks cooler
time Advance the day > sun Update sunlight and sky`)

art(2, `lamp Look from the light > depth Store nearest surface depth
camera Split camera depth > map Allocate separate shadow maps
split Abrupt shadow resolution change > soft Blend across overlap
grid Divide map into pages > cache Reuse unchanged pages
dots Compare neighboring depths > soft Average lit samples
depth Measure blocker separation > soft Widen distant shadow edges
shade Main shadow misses soles > corner Add narrow contact shade
screen Use visible depth > rays Check toward light
volume Store distance to surfaces > rays Trace toward light
mesh Character bones > soft Rounded proxies cast shadows
rays Test paths to light > shade Blocked paths darken surfaces
cloud Clouds block sunlight > shade Broad moving landscape shadows
depth Constant depth offset | normal Offset increases on slopes
corner Less open space > ao Darker joints
screen Nearby camera depth > ao Estimate ambient blockage
depth Sample depth around objects > ao Reveal small contact gaps
split Measure horizons in slices > ao Weight by surface direction
rays Trace short visibility rays > ao Include offscreen blockers
volume Store nearby surface distances > ao Estimate broad ambient shade
ao Calculate cavity shading > map Store fixed occlusion
mirror Environment reflection > corner Suppress blocked reflections
map Fine material grooves > shade Estimate tiny direct shadows
eye Look along surface > wall Higher obstacles hide sky`)

art(3, `screen Current camera image > mirror Reflect visible pixels
depth Coarse and fine depth > rays Skip empty space
probe Record local surroundings > mirror Reuse stored environment
camera Capture surrounding room > cache Save view for reflections
cube Approximate room boundaries > mirror Correct sliding reflections
camera Mirror camera across plane > mirror Render an extra view
rays Trace beyond camera view > mirror Reflect hidden objects
screen Try visible data first > rays Trace missing reflections
noise Vary reflection directions > blur Combine rough reflections
rough Rough surface scatters light > blur Reflected shapes soften
eye View straight down | mirror More reflection at low angles
lamp Bright light source > ball Highlight follows viewing angle
noise Tiny highlights flicker > soft Widen unresolved highlights`)

art(4, `chip Specialized GPU hardware > rays Speed up ray hit tests
chip Ask inside shader > target Find a blocking surface
cube Nested bounding boxes > mesh Skip enclosed geometry
mesh BLAS groups mesh geometry > city TLAS places mesh instances
rays Trace indirect paths > bounce Recover offscreen bounce
mirror Find reflected surface > glow Evaluate lighting at hit
rays Sample lamp visibility > shade Estimate partial shade
glass Light bends through glass > grid Background pattern shifts
glass Curved glass bends rays > focus Concentrated light on table
bounce Sample successive bounces > clean Accumulate lighting reference
noise Sparse noisy samples > clean Recover clean edges
frames Combine matching frames > blur Filter uncertain regions
depth Depth and motion inputs > clean Denoise traced lighting
window Favor bright light paths > chart Weight by sampling probability
noise Random clusters | dots Distribute error more evenly`)
