art(5, `sun Light reaches material > ball Surface scatters light
metal Metal or paint | rough Sharp or spread reflection
paint Unlit color > lamp Lighting adds shading
normal Tilt shading directions > wall Grooves on flat panel
normal Large leather folds > texture Fine grain layered on
map Roughness by location > mirror Polished contact patches
map Heights in a texture > stone Raised stones and gaps
eye View direction > depth Find first visible height
map Elevation values > mesh Move mesh points
mesh Large triangles > grid Smaller surface patches
grid Tiny surface patches > stone Fine real relief
cube Three projection axes > mountain Texture follows cliff
stack Paint over primer > mask Reveal exposed steel
mask Weight at each point > patch Sand fades into mud
dots Painted mesh corners > grass Moss coverage between corners
stone High and low areas > patch Gaps fill first
paint Base paint > glass Glossy top layer
metal Brush direction > glow Stretched highlight
texture Fine fabric fibers > glow Bright fold edges
glass Thin film > colors Color shifts with angle
rays Light enters skin > soft Nearby glow
pixels Neighboring skin pixels > blur Spread lighting locally
lamp Bulb behind paper > soft Diffuse light passes through
sun Backlight > leaves Light through thin leaves
glass Transparent wall > eye Scene visible through glass
rough Light bounces between facets > bounce Recover reflected energy
normal Distribution of tiny slopes > ball Shape of highlight
wall Broad plaster patches > texture Fine repeated grain
tiles Separate images > map Shared texture
stack Reusable decorative strips > frame Strips fitted to rails
tiles Matching opposite edges > grid Continuous tiled floor
leaves Small image stamps > patch Randomized ground cover
texture Repeated gravel > noise Blend offset samples
paint Local painted marking > wall Number on garage door
mask Change stored surface data > lamp Lighting reveals tire mark
mesh Thin fitted geometry > paint Stripe follows curved hull
wear Repeated handling > bevel Exposed corners chip
rain Rain runs downward > wear Rust streaks below metal
mask Select protected recesses > patch Grease gathers near hinges
bevel Measure surface bends > mask Separate ridges from seams
rain Damp stone > mirror Water pools in hollows
mountain Exposed upward faces > snow Snow collects on top
stone Damp shaded patches > grass Moss covers older stone
noise Rules and coordinates > wood Generated grain`)

art(6, `mesh Dense near model > cube Simpler distant shape
city Many distant buildings > cube One simplified group
mesh Hierarchy of clusters > zoom Stream visible detail
mesh Small triangle groups > eye Reject invisible groups
chip GPU selects visible objects > frame Generate draw commands
cache Stored drawing parameters > chip GPU reads instance count
tree One shared model > grid Repeated placements
tree Orchard grouped by area > eye Skip entire hidden groups
tree Original model > frame Picture at a distance
camera Capture many directions > grid Pack views into square
frame Flat card > camera Turn toward camera
mesh Dense geometry > mountain Preserve ridge with less
corner Sharp corner > bevel Edge catches light
wall Emphasize broad faces > normal Flatter panel shading
mesh Shared shading group > ball Smooth curved sides
city Distinct roof shapes > shade Readable outline
stack Existing parts > cube New assembly
tiles Matching connections > city Multiple building layouts
camera Camera view volume > eye Skip objects outside
wall Solid foreground wall > city Skip hidden buildings
depth Scene depth > stack Coarser depth summaries
camera Distance from viewer > dots Hide distant clutter
path Player travels > cache Load nearby areas
tiles Texture divided into tiles > zoom Request visible regions
chip GPU generates terrain data > cache Cache surface tiles
texture Full resolution image > stack Smaller filtered levels
zoom Camera approaches sign > cache Load sharper levels`)

art(7, `sun Sun angle > sky Sky and haze change
rays Air scatters blue light > sky Blue daytime sky
dots Suspended droplets > glow Halo near sun
mountain More air along view > fog Distant contrast fades
fog Mist in valleys | mountain Clear high peaks
chart Steeper density falloff > fog Mist hugs ground
lamp Light enters mist > beam Beam visible in air
grid Camera space cells > fog Fog lighting per cell
window Gaps between slats > beam Shafts in dust
cloud Breaks in clouds > rays Sunbeams appear to fan
volume Density through cloud > cloud Shaded interior
cloud Cloud blocks sunlight > shade Moving ground shadow
camera Camera inside dome > sky Distant backdrop
dots Distant stars > moon Moon affects visibility
sun Light hits moon > moon Reflected sunlight
cloud Storm gathers > rain Rain wets surfaces
rain Fast streaks | snow Drifting flakes
wind Shared gust > grass Plants respond at intervals
dots Nearby motes | fog Distant haze
wind Rising hot air > waves Wavering background`)

art(8, `chart Spectrum of wave sizes > waves Moving ocean heights
arrow Sideways and upward motion > waves Sharper crests
water Ripples bend sunlight > rays Focused patches on floor
depth Longer underwater path > fog Lower contrast
rays Light bends at waterline > eye Submerged part appears shifted
waves Breaking crest > foam Bright scattered bubbles
depth Water becomes shallower > waves Waves change shape
map Current direction map > water Surface follows river bend
depth Longer path through water > colors Bottom color fades
eye Shallow viewing angle > mirror Stronger reflection
rain Water film on stone > glow Sharper highlights
rain Drop hits water > ripple Expanding fading rings`)
