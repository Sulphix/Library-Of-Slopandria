art(9, `wind Gust travels uphill > tree Branches sway in sequence
mesh Move upper vertices > grass Tips bend above roots
map Store branch pivots > tree Rotate around each joint
grass One grass clump > patch Repeat across meadow
foot Boot passes through grass > grass Blades bend then recover
tree Detailed nearby tree | frame Distant image substitute
sun Sunlight hits leaf > leaves Thin tissue transmits light
lamp Light behind branch > leaves Veins stay darker
mask Partly opaque edge > dots Cover some samples
tree Detailed tree > pattern Swap pixels gradually
map Find suitable ground > patch Place fern clusters
water Wet ground favors reeds | mountain Higher ground favors pines
patch Bare soil > leaves Add low detail
mountain Eroding cliff > stone Fragments collect below
stone Boulder meets soil > blend Soften the material seam
brush Paint layer weights > map Mix mud and grass`)

art(10, `sun Bright sunlight | shade Retain shaded detail
chart Wide brightness range > screen Fit display limits
colors Identify source colors > screen Transform for each display
curve Roll off bright values > cloud Keep cloud detail
glow Intense colored light > colors Highlights lose saturation
shade Cool the shadows > lamp Warm doorway stands out
colors Input color > grid Look up output color
window Exit dark room > time Brightness adjusts gradually
camera Raise EV100 one stop > shade Halve linear exposure
window Bright window > shade Lift nearby room shadows
lamp Bright light > glow Soft surrounding halo
sun Strong light enters lens > lens Ghosts cross the frame
lamp Bright headlight > beam Horizontal light streak
focus Sharp nearby key | blur Soft background
bulbs Distant point lights > blur Blurred aperture shapes
camera Pan during exposure > blur Scenery streaks
car Moving car blurs | wall Stationary wall stays sharp
corner Sharp contrast edge > colors Fringes near image corners
frame Darken frame edges > focus Center draws attention
noise Fine random pattern > film Textured film appearance
grid Straight grid > lens Lines bow near edges
blur Soft edges > clean Increase local contrast
lens Wider aperture > camera Lower ISO to compensate
face Subject walks closer > camera Focus tracks the eyes
zoom Longer focal length > frame Narrower view on sensor
impact Heavy landing > waves Brief fading shake
colors Green cast > clean Restore neutral gray`)

art(11, `frames Align earlier images > smooth Stabilize moving edges
pixels Smaller current image > screen Reconstruct larger output
frames Current and prior samples > chip RTX reconstructs detail
frame FSR 1 uses one frame | frames FSR 2 includes history
frames Accumulate image history > chip Model reconstructs detail
dots Test several coverage points > smooth Smooth geometry edges
jagged Detect likely edges > smooth Smooth within one frame
pattern Recognize edge shapes > blend Blend nearby pixels
frame Current surface point > target Locate previous position
dots Shift samples each frame > stack Combine for finer detail
frames Compare two positions > arrow Record screen displacement
time Frame exceeds budget > pixels Render fewer pixels
frames Rendered frames > film Insert intermediate images`)

art(12, `rig Bones rotate > mesh Weighted skin follows
hand Move wrist control > rig Arm bones respond
target Set hand target > pose Calculate joint angles
hand Reach across table > pose Spine and shoulders join
steps Uneven ground > foot Match each sole
path Desired movement > run Select a recorded pose
walk Walking pose > blend Ease into running
chart Speed and direction > blend Mix nearby movement clips
walk Grounded movement > run Switch states on input
rig Root bone travels > path Move character through world
target New vault destination > curve Adjust recorded path
target Speaker changes position > face Turn head toward speaker
walk Walking base > blend Layer breathing on top
impact Character loses balance > rig Jointed body falls
pose Animated target > impact Shoulder yields to contact
rig Collar stays pinned | cloth Hem swings freely
hair Shape the hairstyle > rig Attach groom to head
hair Individual fibers | tiles Textured hair cards
face Recorded expression > rig Drive facial controls
face Neutral expression > blend Mix blink and smile
lamp Moving light > eye Reflection crosses cornea
beam Light enters skin > soft Light exits nearby
run Character stops > waves Pouch keeps swinging
rig Source skeleton > walk Transfer movement across sizes`)

art(13, `foot Footfall spawns dust > particles Particles grow then fade
chip Parallel updates > rain Dense decorative rain
impact One impact event > spark Multiple coordinated emitters
tiles Packed texture frames > film Play the recorded sequence
smoke Smoke meets floor > depth Fade close to surface
water Current meets obstacle > ripple Swirls form downstream
fire Hot fuel burns > smoke Smoke rises and drifts
impact Support fails > break Connected sections collapse
glass Unbroken window > split Define radial shards
impact Off-center push > cube Crate slides and spins
car Wheels hit bump > waves Suspension settles
ball Soft ball lands > mesh Surface compresses
break Brick wall breaks > stone Fragments scatter
metal Sparks from metal | wood Splinters from wood
screen Visible background > waves Distort pixels near exhaust`)
