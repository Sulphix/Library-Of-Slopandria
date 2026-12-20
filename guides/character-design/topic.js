// Original adult expedition courier. Dimensions are internal design choices.
(()=>{
'use strict';
const T=THREE,rad=Math.PI/180,clamp=T.MathUtils.clamp;
const fields={},items=[],sources={};
function field(key,label,low,high,base,unit='%',hint=''){
  const choices=typeof low==='string'?low.split('|'):null;
  fields[key]=choices?[label,0,choices.length-1,high,1,'',base||'',choices]:[label,low,high,base,1,unit,hint];
}
field('head','Head scale',80,134,100,'%','Relative to this design. Include the jaw when comparing head lengths.');
field('height','Torso length',81,116,100);
field('leg','Leg length',80,117,100);
field('shoulder','Shoulder span',75,133,100);
field('hip','Hip breadth',76,132,100);
field('waist','Waist breadth',72,127,100);
field('chest','Chest depth',70,140,100);
field('neck','Neck length',70,165,100);
field('neckWidth','Neck width',74,141,100);
field('arm','Upper arm length',76,125,100);
field('reach','Forearm length',74,124,100);
field('sleeve','Sleeve volume',73,147,100);
field('palm','Hand scale',72,154,100);
field('finger','Finger length',65,138,100);
field('curl','Finger curl',0,78,18,'°');
field('thigh','Thigh share',42,58,50,'%','Redistribute a fixed hip-to-ankle reach.');
field('calf','Trouser volume',73,133,100);
field('foot','Boot length',80,155,100);
field('boot','Boot shaft',60,151,100);
field('toe','Foot turnout',0,50,12,'°');
field('stance','Stance width',58,165,98,'%','Feet stay on the ground. A very wide stance lowers the hip.');
field('shift','Hip shift',-38,38,0,'%','Measured relative to the distance from the center to one boot.');
field('bend','Knee bend',0,45,9,'°','The tighter leg sets the drop. The other knee bends to reach its planted foot.');
field('splay','Arm spread',4,65,13,'°');
field('flex','Elbow flexion',0,126,17,'°');
field('offset','Elbow asymmetry',-60,60,8,'°','Bend one elbow further while keeping the other fixed.');
field('lean','Torso tilt',-17,17,0,'°');
field('twist','Chest turn',-42,42,0,'°');
field('nod','Chin down',-18,24,3,'°');
field('turn','Head turn',-52,52,-9,'°');
field('tilt','Head tilt',-20,20,2,'°');
field('width','Face width',85,119,100);
field('jaw','Jaw width',67,129,100);
field('chin','Chin length',65,140,100);
field('nose','Nose projection',57,154,100);
field('bridge','Nose breadth',70,143,100);
field('ear','Ear size',66,155,100);
field('eyes','Eye width',75,123,100);
field('gap','Eye separation',83,117,100);
field('lid','Eye opening',17,125,94);
field('gaze','Gaze direction',-100,100,0);
field('brow','Brow slope',-23,24,4,'°','Positive angles raise the outer ends.');
field('high','Brow lift',-34,54,0,'%');
field('quirk','Single brow lift',0,80,10,'%');
field('smile','Mouth curvature',-100,100,28,'%');
field('mouth','Mouth width',63,137,100);
field('lip','Lip parting',0,100,4);
field('hair','Hair volume',72,140,100);
field('tie','Hair knot',0,142,88);
field('hat','Headwear','None|Trail goggles|Watch cap|Brimmed hat',1);
field('collar','Scarf volume',57,150,96);
field('tail','Scarf tail',0,145,62);
field('pack','Pack depth',0,149,62,'%','Set to zero to remove the pack and its harness.');
field('gear','Belt cargo','None|Letter case|Field flasks|Utility pouches',1);
field('pad','Shoulder shell',0,140,0,'%','An asymmetric shell on the character’s left.');
field('palette','Color scheme','Pine & amber|Blue & coral|Clay & ice|Cream & spruce|Plum & citron',0);
field('skin','Complexion','Umber|Copper|Ochre|Peach|Rose',1);
field('trim','Jacket piping',0,140,65);
field('finish','Inspection','Color|Silhouette|Gray values|Clay|Construction',0,'Silhouette removes interior cues. Construction replaces clothes with simple volumes.');
field('roll','Pelvis tilt',-12,12,0,'°','The belt follows the pelvis. Torso tilt adds a second angle.');
field('stride','Step depth',-70,70,0,'%','Split the ankles along the front-to-back axis. Both soles stay planted.');
field('raise','Forward reach',-28,86,0,'°','Rotate the upper arm on the character’s left.');
field('wrist','Wrist bend',-42,48,0,'°');
field('fan','Finger spread',0,22,0,'°');
field('opposition','Thumb sweep',0,100,0,'%','A stylized two-segment thumb rotating toward the fingers.');
field('sidelid','Single lid drop',0,80,0,'%');
field('skew','Mouth slant',-100,100,0,'%');
field('iris','Iris diameter',62,124,100,'%');
let group='';
function study(id,title,refs,lead,config,why,watch,limit,prompt,shot='body'){
 const keys=[...new Set([...lead.split(' '),...Object.keys(fields)])];
 const spec=keys.map(k=>{const f=fields[k].slice();f[3]=config[k]??f[3];return f});
 items.push({id,title,refs,group,keys,fields:spec,why,watch,limit,prompt:prompt+' Keep the other design choices fixed. Check the result from the front and at three quarters.',shot});
}
group='Body proportions';
study('proportions','Head-to-body ratio','proportions landmarks','head height leg shoulder hip',{},
'The head acts as a visual ruler. A larger head takes up more of the complete silhouette, so the same limbs can look shorter.','Use Front. Pin the original, change only Head scale and compare the chin with the jacket hem.','Hair and headwear add height. Compare the crown of the skull to the chin rather than measuring the accessories.','Give the adult courier a slightly larger head without shortening either leg. Check head lengths from skull crown to sole.');
study('long-form','Elongated proportions','proportions','leg height head arm reach',{leg:115,height:105,head:84,arm:109,reach:112},
'Shifting more length below the belt raises the apparent waist. A smaller head adds another cue to height.','Compare where the fingertips end on the thigh.','Longer legs alone leave the resting reach unchanged.','Lengthen the legs and reduce the head slightly. Keep hip width fixed and check the resting hands against the thighs.');
study('compact','Compact proportions','exaggeration proportions','height leg head hip shoulder',{leg:85,height:87,head:113,hip:113,shoulder:108},
'Shorter vertical spans bring the landmarks closer together. Width becomes more prominent even before the jacket changes.','Watch the gap between the belt and armpit.','Compressing all axes equally would scale the character without changing its proportions.','Compress the leg and torso spans while retaining the adult face and broad stance. Preserve room for the belt.');
study('taper','Shoulder-to-hip taper','mannequin','shoulder hip waist sleeve chest',{shoulder:126,hip:85,waist:88},
'The jacket’s outer edges connect two widths. Wider shoulders against narrow hips form a descending wedge.','Compare the jacket seam above the belt with the shoulder line.','Bulky sleeves can mimic skeletal width from the front.','Build a strong inverted taper using the shoulder span first. Confirm the shape without the shoulder shell.');
study('pelvis','Pelvis and waist','bean landmarks','hip waist shoulder stance shift',{hip:124,waist:80,shoulder:87,stance:125},
'Pelvis breadth moves the hip sockets and the side seams. The waist changes the pinch above them.','Compare the belt ends with the starting points of the legs.','The padded waistband hides the underlying pelvic landmarks.','Broaden the pelvic block relative to the waist. Check both hip attachments in Construction.');
study('rib-cage','Rib cage depth','bean structure','chest waist shoulder twist pack',{chest:134,twist:30,pack:0},
'Depth describes the distance between front and back. Turning the rib cage separates that dimension from shoulder span.','Switch to Profile and watch the chest project in front of the belt.','The jacket simplifies breathing and soft tissue into a solid mass.','Add front-to-back chest volume without widening the shoulder span. Check the profile against the belt.');
study('neck','Neck and collar','landmarks head','neck neckWidth collar turn nod',{neck:145,neckWidth:85,collar:67,turn:25},
'The neck bridges the rib cage and skull. Raising the jaw above the collar opens a wedge of space behind the chin.','Use Portrait and check the gap under the ear.','A large scarf can cover a short neck entirely.','Lengthen the visible neck and lower the scarf. Preserve the angle of the jaw and inspect under the ear.','head');
group='Articulation & construction';
study('construction','Mannequin construction','mannequin rig','finish shoulder hip twist splay',{finish:4,twist:22,splay:25},
'Simple volumes expose how the rib cage, pelvis and joint centers fit together before costume detail obscures them.','Switch between Construction and Color without moving the camera.','The colored spheres locate pivots. They do not model anatomical joint surfaces.','Block the torso and hips as separate solids. Connect each limb through visible pivots and verify the dressed silhouette matches.');
study('arm-chain','Upper arm and forearm','upper rig','arm reach flex splay offset',{flex:78,offset:28,splay:22},
'The elbow divides the reach into two links. Moving that hinge changes where the hand lands even at a fixed bend.','Use Profile. Change Upper arm length, then Forearm length.','The elbow behaves as a hinge here. Forearm rotation is simplified.','Lower the elbow by extending the upper arm. Keep the forearm length and bend fixed and check the cuff location.');
study('elbow','Elbow flexion','joints upper','flex splay offset arm reach',{flex:110,splay:24,offset:-45},
'Bending the elbow carries the wrist around a pivot. Raising the upper arm carries the elbow and wrist together.','Compare the arc of one cuff with the position of its elbow.','Extreme combinations can intersect the scarf. This rig has no collision solver.','Bend the elbow until the glove reaches chest height without raising the shoulder. Check the glove clears the scarf.');
study('palm','Palm and fingers','hand upper','palm finger curl flex reach',{palm:122,flex:31,splay:20},
'The palm is the larger block under the fingers. Keeping it fixed while changing finger length shifts the tip line without moving the knuckles.','Choose Hand and compare the thumb base with the first knuckles.','A glove conceals fine bone landmarks and fingertip pads.','Enlarge the glove palm slightly, then lengthen the fingers independently. Keep the thumb on the inner edge.','hand');
study('grip','Finger curl','hand joints','curl palm finger flex splay',{curl:67,palm:122,flex:31,splay:20},
'Successive bends turn the fingers back toward the palm. Even a small bend at the first joint moves the tips.','Inspect the gap inside the four fingers in Hand view.','The thumb is posed separately and this simplified curl does not solve a real grip.','Curl the four gloved fingers into a loose grasp with visible knuckle breaks. Leave space for a small handle.','hand');
study('knee','Knee height','lower landmarks','thigh leg bend boot stance',{thigh:45,bend:28},
'The thigh and shin share a fixed reach. Giving the thigh a larger share moves the knee toward the ankle.','Use Construction and compare the knee centers with the tops of the boots.','Flexion moves the knee forward as well as down.','Lower the knee by lengthening the thigh relative to the shin. Keep total leg length and the foot contacts fixed.');
study('flexion','Planted knee bend','lower joints','bend stance shift thigh calf',{bend:41,stance:114},
'Each planted leg forms a triangle. Closing the angle between the two links lowers the hip and brings the knee forward.','Use Profile. Check the soles as the waist drops.','The solver fixes each ankle and approximates the upper limits of the boot. It does not simulate balance.','Bend the knees with both boots planted. Let the hips descend and verify that neither heel floats.');
study('feet','Feet and footwear','lower look','foot toe boot stance calf',{foot:138,toe:36,boot:116},
'The foot projects beyond the ankle. Turning it outward exposes more of that length to a front camera.','Watch the toe caps from Front and then Profile.','The shape includes a thick sole. Shoe size cannot be inferred from the character’s height.','Increase toe projection and turn both boots outward slightly. Preserve the ankle centers and floor contact.');
group='Gesture & silhouette';
study('silhouette','Silhouette test','valve pose','finish splay stance pack tail',{finish:1,splay:23,stance:123,tail:110},
'A solid fill removes interior detail. Recognition must come from the gaps, accessories and outer edges.','Switch to Color, then back to Silhouette. Find the pack and the free hand.','A clear profile can collapse at a different camera angle.','Make the courier recognizable as a flat silhouette. Separate both gloves from the body and keep the scarf tail readable.');
study('negative-space','Negative space','pose exaggeration','splay flex stance offset finish',{splay:5,flex:4,offset:0,finish:1,stance:79},
'The background visible between the limbs is a shape in its own right. Closing it can merge a hand with a belt case.','Open the arm spread until two clear windows appear.','Too much separation can make a resting pose look rigid.','Open a narrow gap between each sleeve and the jacket. Confirm the hands stay distinct at thumbnail scale.');
study('gesture','Line of action','gesture pose','lean shift tilt splay offset',{lean:13,shift:30,tilt:-12,splay:30,offset:50},
'A line of action is the sweep implied by the pose. Offsetting the pelvis and tilting the upper mass changes the path from planted foot to crown.','Trace the outside edge from boot to ear. Reverse the tilt.','A strong curve can leave the apparent weight outside the stance.','Stage a sweeping diagonal from a planted boot through the waist to the head. Preserve a clear support foot.');
study('weight','Weight shift','pose bean','shift stance lean bend tilt',{shift:36,lean:-4,stance:118,tilt:9,bend:3},
'Moving the hips toward one foot makes that side look loaded. The far leg needs more reach and the nearer knee can soften.','Follow the buckle relative to the midpoint between the boots.','This is a graphic weight cue. Equal floor contact does not reveal the forces under the boots.','Slide the belt buckle toward one boot. Offset the shoulders enough to keep the figure visually balanced.');
study('twist','Twist and counterturn','bean structure','twist turn lean flex offset',{twist:36,turn:-36,flex:55,offset:-30},
'A turn of the chest changes the overlap of the two shoulders. A separate head turn can keep attention facing forward.','Compare the buckle, jacket zipper and nose directions.','A frontal view can hide rotation when both sleeves overlap the torso.','Keep the belt facing forward. Rotate the chest and counterturn the head until the nose faces the viewer.');
study('asymmetry','Asymmetric pose','pose gesture','offset flex turn tilt shift',{flex:45,offset:57,turn:25,tilt:12,shift:-20},
'One raised hand and one relaxed hand break the parallel rhythms of the limbs. The head angle can reinforce the difference.','Set Elbow asymmetry to zero and watch both cuffs.','Asymmetry alone cannot specify what the character is doing.','Raise one hand as if about to signal. Relax the other arm and turn the head toward the lifted hand.');

group='Portrait structure';
function portrait(id,title,refs,lead,config,...text){study(id,title,refs,lead,{hat:0,turn:0,nod:0,tilt:0,...config},...text,'head')}
portrait('face-planes','Face planes','head skull','width jaw chin turn nose',{turn:24,jaw:119},
'The cheek and jaw describe separate changes of direction beneath the cranium. Turning the head exposes their side planes.','Watch the far cheek move behind the projecting nose.','The faceted surface is an artistic reduction. A skull alone does not determine facial contours.','Give the face clear cheek planes and a narrower lower jaw. Check the far cheek at three quarters.');
portrait('jaw','Jaw and chin','skull head','jaw chin width nod turn',{jaw:75,chin:127,turn:24},
'The chin closes the lower arc of the face. Lengthening the chin lowers its point while narrowing the jaw moves the corners inward.','Watch the outline below both ears.','A tilted head can make the near jaw corner look wider.','Make a longer tapered chin without moving the eyes or mouth. Check the jaw corners in a level view.');
portrait('profile','Nasal bridge and tip','nose skull','nose bridge turn nod chin',{turn:46,nose:136,bridge:119},
'Bridge breadth controls the frontal plane. Projection controls how far the tip extends from it.','Turn from Front toward Profile to separate the two distances.','The stylized nose has only a few planes and no movable cartilage.','Bring the nose tip forward, retain bridge breadth and check the gap to the upper lip in profile.');
portrait('ears','Ear placement','ear skull','ear turn width nod hair',{turn:45,ear:127},
'An ear sits on the side plane of the head. Its projected width changes as that plane turns toward the camera.','Compare the near ear with the visible strip of cheek.','The outer fold is simplified. Hair can hide the upper edge.','Bring out the near ear and its inner fold without shifting the jaw pivot. Inspect the opposite side too.');
portrait('eyes','Eye spacing','eye head','gap eyes lid gaze width',{gap:112},
'The distance between the eye centers and the width of each opening are separate design decisions. Increasing eye width alone reduces the empty bridge.','Use Front and compare the inner eye corners above the bridge.','The stylized opening is deliberately larger than a realistic eyelid opening.','Widen the space between the eyes without enlarging either opening. Keep both irises centered.');
portrait('gaze','Gaze and head direction','eye organic','gaze turn lid eyes brow',{gaze:78,turn:-24},
'The head sets a broad direction. Shifting the irises within the lids can redirect attention without turning the nose.','Move Gaze direction across zero and compare the strips of white.','This is a graphic eye offset, with no binocular target solver.','Hold the face angled left and direct both eyes right. Check that the pupils stay inside the lids.');
portrait('brows','Brow line','organic acting','brow high quirk lid turn',{brow:20,high:4,quirk:30},
'Tilting the brows changes the angle above both eyes. Lifting a single brow breaks that symmetry.','Compare the inner ends of the brows at a fixed eye opening.','Brow angle has no universal emotional meaning. Check the rest of the pose.','Raise one brow and angle both outer ends upward. Keep the eye openings visible and the head still.');
portrait('mouth','Mouth corners','lips organic','smile mouth lip chin turn',{smile:82,mouth:116,lip:38},
'The corner height changes the arc of the mouth. The distance between the lips changes how much of the dark opening shows.','Change Lip parting without moving the corners.','The lips use graphic strokes. This study cannot demonstrate speech articulation.','Lift the mouth corners gently and leave only a narrow opening. Preserve the width of the smile.');
portrait('suspicion','Questioning expression','organic acting','quirk lid smile tilt gaze',{quirk:70,lid:65,smile:-36,tilt:11,gaze:-69},
'An uneven brow line, narrowed openings and a sideways glance can work together to suggest a question.','Set Gaze direction to center before lowering the raised brow.','A viewer can also read skepticism or concentration. Test the expression in context.','Pose the courier as if checking a doubtful instruction. Use one raised eyebrow and a sidelong glance.');
portrait('delight','Welcoming expression','organic acting','smile lip lid brow high',{smile:93,lip:66,lid:75,brow:-8,high:20,tilt:5},
'Raising the corners while narrowing the eyes changes both halves of the face. The mouth becomes a stronger cue when the opening widens.','Return the mouth to a flat line and judge what the eyes suggest alone.','The cheeks remain rigid in this model. A full smile rig would move them with the lids.','Create a warm greeting with lifted mouth corners, slightly narrowed eyes and relaxed brows.');
group='Costume & read';
study('hair','Hair mass','look head','hair tie turn hat width',{hair:125,tie:123,hat:0,turn:24},
'A single large hair mass extends the skull contour. A separate knot adds a second shape that breaks the symmetry of the crown.','Check the knot against the background from Profile.','These shapes describe clumps. They have no independent strand movement.','Build the hairstyle from a main swept mass and a separate high knot. Check the negative space beside the crown.','head');
study('hat','Headwear','visual look','hat turn tilt ear collar',{hat:3,turn:28},
'A brim projects in front of the forehead. A close-fitting cap changes the crown instead. Both can help identify a role from a distance.','Use Profile to compare the brim with the goggles.','Headwear replaces some hair volumes here to avoid overlapping crowns.','Fit practical headwear above the brows. Keep the ear and facial expression clear at three quarters.','head');
study('scarf','Scarf and trailing shapes','pose look','collar tail twist turn splay',{tail:137,collar:126,twist:25},
'The collar frames the face while the loose end extends the outline past the shoulder. A long taper suggests a direction.','Use Silhouette and look behind the left edge of the jacket.','The tail is a posed curve. It does not react to wind or gravity.','Extend one tapered scarf end into clear background without obscuring the jaw. Keep the other end tucked.');
study('layers','Layered equipment','visual look','pack gear pad twist splay',{pack:135,gear:3,pad:92,twist:32},
'Placing the pack, belt cargo and shell at different heights breaks up a single block of equipment.','Use Profile and locate each item’s point of attachment.','Volumetric fit changes when the arm bends. Test for clipping in extreme poses.','Add one distinct pack and a small cluster of belt tools. Check the straps, shoulder clearance and visible fasteners.');
study('values','Value grouping','valve look','palette finish trim collar sleeve',{finish:2,palette:3},
'Removing hue reveals which shapes are separated by brightness. Similar middle values can combine into one readable mass.','Switch palettes in Gray values. Check where the jacket meets the trousers.','The values are converted before lighting, so highlights and shadows still change the result.','Separate the jacket from the trouser mass in grayscale. Retain the brightest trim around the upper body.');
study('accent','Accent hierarchy','visual valve','palette trim collar skin hat',{palette:1,trim:116,collar:121},
'A repeated accent connects the scarf and trim. Increasing the accent area lets those shapes compete with the face for attention.','Cover the lower body mentally. Compare the scarf with the small piping.','An accent that works on this pale backdrop may disappear in a scene of similar colors.','Give the outfit one strong scarf accent and repeat it sparingly along the jacket. Check readability in gray values.');
group='Role variations';
study('courier','Mountain courier','visual valve','gear pack tail leg flex',{gear:1,pack:79,tail:119,leg:107,flex:46,offset:-26,twist:-13,stance:125},
'A letter case, a compact pack and a trailing scarf repeat a delivery theme. The case is the most specific cue.','Remove the belt cargo and ask what remains distinctive.','A viewer unfamiliar with the envelope mark may infer a traveler instead.','Design an adult mountain courier around a readable letter case. Keep the pack compact and the arms free.');
study('porter','Expedition porter','visual pose','pack shoulder hip stance bend',{pack:149,gear:3,hat:2,stance:145,hip:113,shoulder:117,bend:28,twist:33,palette:2,tail:28,splay:21},
'A large rear volume becomes the defining landmark in profile. A wide base and visible harness help sell the idea of carrying a load.','Use Profile to judge pack depth, then inspect the shoulder straps.','The straps and stance are design cues. No force or weight is calculated.','Design a porter using a tall loaded pack and sturdy harness. Set the feet apart and keep the pack distinct from the head.');
study('ranger','Field ranger','visual exaggeration','hat gear palette stance pack',{hat:3,gear:2,pack:45,palette:3,stance:137,tail:24,turn:-28,twist:16,flex:35,offset:46},
'A projecting brim and paired field flasks give the same base character a different set of tasks.','Compare the hat line and belt outline with the courier.','Gear can imply a job without conveying personality. Test a new gesture too.','Adapt the courier into a field ranger using a sun hat and two accessible flasks. Preserve facial identity.');
study('guard','Pass guard','visual valve','pad shoulder boot palm finish',{pad:135,shoulder:125,boot:136,hat:2,palette:4,gear:3,palm:119,pack:0,splay:21,leg:94,stance:148,tail:18},
'An oversized single shoulder shell breaks the silhouette above the belt. Tall boots and larger gloves carry that visual weight downward.','Switch to Silhouette and compare the two shoulders.','The shell is a graphic marker with no protective performance implied.','Make a pass guard recognizable from one oversized shoulder shell. Keep the opposite arm clear and check the silhouette.');
group='Posing in depth';
study('contrapposto','Contrapposto','contra anglePose','roll lean shift bend stance',{roll:8,lean:-15,shift:34,bend:5,stance:114,gear:0,pack:0},
'A relaxed standing pose often puts more weight on one leg. Tilting the hips and shoulders in opposite directions makes the weight shift visible even when both feet stay on the ground.',
'Compare the slant of the buckle with the shoulder line. Straighten the pelvis to see what changes.',
'This model places the limbs geometrically. It cannot determine the actual load on either foot.',
'Pose the courier resting on one leg. Countertilt the shoulders against the pelvis and keep both feet grounded.');
study('stride','Split stance','anglePose movement','stride stance bend twist raise',{stride:58,stance:78,bend:16,twist:17,raise:-21,flex:31},
'Moving one boot forward and the other back builds a base in depth that can almost disappear in front view.',
'Switch to Profile and compare the gap between the boots. Follow each knee to its ankle.',
'This is a held stance. A walk cycle would also need heel lift, timing and weight transfer.',
'Separate the planted boots in depth. Keep leg lengths fixed. Check both soles in profile and the balance of the silhouette.');
study('foreshortening','Arm foreshortening','foreshorten anglePose','raise splay flex turn twist',{raise:68,splay:12,flex:16,offset:0,curl:52,twist:-6,palm:123},
'A limb aimed at the viewer covers less distance on the page even when its actual length stays fixed.',
'Raise Forward reach and compare the overlap of glove, elbow and shoulder. Check the length in Profile.',
'The orthographic view shows overlap and projected shortening without perspective enlargement.',
'Reach one hand toward the viewer without shortening the bones. Inspect elbow overlap from the front and actual reach from the side.');

group='Hand gestures';
const handPose={splay:28,flex:47,offset:0,twist:18,curl:5,palm:115};
[
 ['wrist-bend','Wrist articulation','wrist flex palm splay curl',{wrist:34},'A break between forearm and palm changes the direction of the whole hand while the fingers keep their pose.','Look at the cuff and glove axis. Toggle the bend through zero.','Rotating the whole forearm gives a different result. Extreme bends can clip the cuff.','Angle the palm relative to the cuff. Keep the elbow and finger curl fixed and check continuity at the wrist.'],
 ['finger-fan','Finger fan','fan curl finger wrist palm',{fan:17},'Spreading the fingers at their bases opens distinct negative spaces between the fingertips.','Use Hand and orbit toward the palm. Compare the spaces near the knuckles and tips.','Spread can become hard to read when the palm is edge-on.','Fan the gloved fingers from the knuckles. Preserve their lengths and inspect each gap in silhouette.'],
 ['thumb-sweep','Thumb opposition','opposition curl fan finger palm',{opposition:83,curl:35,fan:7},'Sweeping the thumb across the palm gives the fingers an opposing surface for a grasp.','Trace the tip toward the finger pads. Compare with finger curl alone.','The rig has no collision detection and does not solve a grip around a real prop.','Pose the thumb opposite the curled fingers. Keep the palm size. Check the remaining gap from two angles.']
].forEach(([id,title,keys,config,...copy])=>study(id,title,'hand movement hands',keys,{...handPose,...config},...copy,'hand'));

group='Facial acting';
portrait('lid-offset','Uneven eyelids','eye acting','sidelid lid quirk gaze tilt',{sidelid:62,quirk:44,gaze:23},
'Lowering one eyelid breaks a mirrored eye shape. The difference remains visible even with matching brows.',
'Zero the brow lift, then change only the single lid.',
'A held pose cannot convey the timing of a wink. Context changes the reading.',
'Offset one lid on the existing expression. Keep gaze fixed and compare both eye openings at portrait distance.');
portrait('crooked-smile','Asymmetric smile','lips acting','skew smile lip mouth tilt',{skew:76,smile:28,lip:12},
'An angled mouth line lifts one corner more than the other. Curvature can stay constant.',
'Compare the two corners to the nose, then change only Mouth slant.',
'This is a graphic cue. It cannot establish a particular emotion without the rest of the performance.',
'Lift just one side of the mouth relative to the other. Preserve gaze and head angle. Compare corner heights.');
portrait('iris-read','Iris and eye white','eye acting','iris gaze eyes lid gap',{iris:78,gaze:47,lid:112},
'Changing the visible area around the iris can make a small glance easier to locate.',
'Hold gaze fixed and compare how much white remains on either side.',
'Too little iris can reduce readability at small sizes. Enlarging it may hide the direction under a narrowed lid.',
'Adjust iris size within the existing eye shape. Keep gaze and head controls unchanged. Check direction at portrait and full-body scale.');
const pairs=[
 ['stride','contrapposto','Stride or countertilt?','Compare the belt angle with the shoulder line.'],
 ['finger-fan','thumb-sweep','Open hand or grasp?','Rotate the hand and inspect opposition and gaps.'],
 ['delight','crooked-smile','One corner or both?','Check the two mouth corners against the face centerline.'],
 ['compact','long-form','Compact or elongated?','Use Front and compare the height of the waist against the head.'],
 ['construction','proportions','Construction to costume','Keep the view fixed and find the joints under the sleeves.'],
 ['palm','grip','Open hand or grip?','Watch how much space remains inside the fingers.'],
 ['negative-space','silhouette','Are the hands readable?','Compare the gaps between each glove and the torso.'],
 ['face-planes','jaw','Boxy or tapered jaw?','Inspect the jaw angles immediately below the ears.'],
 ['suspicion','delight','Two readings of one face','Compare the brows first, then the corners of the mouth.'],
 ['courier','porter','Travel light or carry a load?','Use Profile to compare the rear mass and its attachment.'],
 ['ranger','guard','Does the role survive in silhouette?','Use Ink to temporarily flatten both designs.']
];


// The original studies keep their saved control keys. New studies use a
// smaller panel for the part being examined, with the same base sculpture.
field('abdomen','Belly projection',68,169,100,'%','Depth at the front of the jacket midway between belt and ribs.');
field('seat','Rear hip depth',75,164,100);
field('ribs','Rib breadth',72,127,100);
field('round','Torso section',36,118,80,'%','A low exponent squares the cross section, 100% makes an ellipse.');
field('upperArm','Upper arm fullness',69,138,100);
field('lowerArm','Forearm fullness',70,144,100);
field('thighMass','Thigh fullness',68,140,100);
field('lowerLeg','Calf fullness',70,147,100);
field('bulge','Calf peak height',53,81,69,'%','Measured from ankle toward knee.');
field('hinge','Hip hinge',-12,51,0,'°','Pitch the upper body from the belt.');
field('curve','Upper back bend',-13,32,0,'°','Rotate the upper block above the waist.');
field('jut','Forward head shift',-24,60,0,'%','Horizontal shift as a share of the neck length in torso space.');
field('slope','Shoulder elevation',-80,80,0,'%','Both arm sockets travel with the jacket.');
field('shrug','Single shoulder lift',-65,100,0,'%','Move the character’s left socket relative to the other.');
field('glide','Shoulder glide',-85,95,0,'%','Move both shoulders toward the front or back of the chest.');
field('spin','Upper arm rotation',-68,68,0,'°','Turn the bend plane of the elbow about the upper arm.');
field('rotate','Forearm roll',-85,85,0,'°','Turn the cuff and glove together around the elbow-to-wrist axis.');
field('deviate','Wrist deviation',-29,29,0,'°','Bend the hand toward the thumb or little finger.');
field('travel','Hip travel',-72,72,0,'%','Forward shift of the pelvis relative to the feet.');
field('pole','Knee swivel',-26,55,0,'°','Turn the bend plane about the hip-to-ankle axis.');
field('rock','Boot roll',-19,28,0,'°','On the character’s left, lift the heel for positive values or lift the toe for negative values.');
field('handWidth','Palm breadth',73,141,100);
field('handLength','Palm length',72,138,100);
field('arch','Knuckle arc',0,100,0,'%');
field('baseCurl','Base joint offset',-54,59,0,'°');
field('jointCurl','Middle joint offset',-63,69,0,'°');
field('tipCurl','Fingertip offset',-41,44,0,'°');
field('indexCurl','Index finger offset',-78,78,0,'°');
field('longCurl','Middle finger offset',-78,78,0,'°');
field('ringCurl','Ring finger offset',-78,78,0,'°');
field('smallCurl','Little finger offset',-78,78,0,'°');
field('tipLength','Little finger length',62,137,100);
field('thumbSpan','Thumb opening',-23,42,0,'°');
field('thumbTip','Thumb tip bend',-19,62,0,'°');
field('cheek','Cheek breadth',82,123,100);
field('cheekY','Cheek peak height',-65,65,0,'%','Move the widest cheek row up or down.');
field('chinOut','Chin projection',-76,89,0,'%');
field('earAngle','Ear flare',-29,36,0,'°');
field('earLevel','Ear height',-84,78,0,'%');
field('lobe','Earlobe length',55,165,100);
field('tipPitch','Nose tip lift',-80,80,0,'%');
field('wings','Nostril wing width',68,151,100);
field('noseCurve','Bridge profile',-75,80,0,'%');
field('eyeLevel','Eye line height',-55,55,0,'%');
field('canthus','Eye corner angle',-19,19,-4,'°','Positive raises the outer corners.');
field('eyeFold','Upper lid crease',0,100,0,'%');
field('lowerLid','Lower lid line',0,132,0,'%');
field('vertical','Vertical gaze',-100,100,0,'%');
field('pupil','Pupil diameter',25,87,61,'%','Percentage of the iris diameter.');
field('glint','Catchlight size',0,178,100,'%');
field('eyeWhite','Eye white','Ivory|Oyster|Taupe|Dusk',0);
field('irisTone','Iris color','Chestnut|Gold|Petrol|Hazel|Ice',0);
field('browMass','Brow weight',0,165,100,'%');
field('archBrow','Brow arch',-44,100,0,'%');
field('browGap','Brow separation',-55,62,0,'%');
field('browInside','Inner brow lift',-90,95,0,'%');
field('browOutside','Outer brow lift',-90,95,0,'%');
field('cheekRaise','Cheek lift',0,100,0,'%');
field('cheekPuff','Cheek puff',0,100,0,'%');
field('drop','Jaw opening',0,100,0,'%');
field('jawSlide','Jaw slide',-100,100,0,'%');
field('philtrum','Mouth height',-72,67,0,'%');
field('bow','Cupid’s bow',0,145,35,'%');
field('topLip','Upper lip fullness',43,170,100,'%');
field('bottomLip','Lower lip fullness',45,185,100,'%');
field('lipOut','Lip projection',0,100,0,'%');
field('roundLips','Lip rounding',0,100,0,'%');
field('teeth','Upper tooth reveal',0,100,0,'%','The pale band represents visible upper teeth.');
field('seal','Lip closure',0,100,0,'%','Bring the lips together over the current jaw pose.');
field('tuck','Lower lip tuck',0,100,0,'%','Lift the lower lip toward the upper tooth band.');
field('groom','Hair arrangement','Original|Parted|Loose|Ponytail|Twist|Braid',0);
field('part','Part offset',-82,82,0,'%');
field('fringe','Fringe depth',0,100,44,'%');
field('quiff','Root lift',0,100,40,'%');
field('partGap','Part line width',0,100,46,'%');
field('lockCount','Lock count',7,26,15,'');
field('lockLength','Lock length',57,143,100,'%');
field('lockRadius','Lock thickness',44,149,100,'%');
field('tipScale','Tip thickness',5,119,38,'%','Tip radius relative to the main section.');
field('clump','Gather tips',0,100,0,'%');
field('layering','Length variation',0,100,20,'%');
field('flyaway','Flyaway amount',0,100,0,'%');
field('coil','Curl radius',0,125,0,'%');
field('turns','Curl turns',1,7,3,'');
field('curlStart','Curl start',0,83,4,'%');
field('stagger','Curl phase variation',0,100,43,'%');
field('depthWave','Wave depth',0,100,81,'%');
field('tieHigh','Tie height',0,100,62,'%');
field('tieSide','Tie offset',-100,100,0,'%');
field('stream','Tail sweep',-100,100,0,'%');
field('braidPitch','Weave turns',1,6,3,'');
field('braidWidth','Weave width',53,153,100,'%');
field('hairTone','Hair color','Plum brown|Copper|Wheat|Silver|Ink',0);
field('streak','Lock contrast',0,100,42,'%');
field('beard','Beard length',0,128,0,'%');
field('beardSpan','Jaw coverage',44,120,100,'%');
field('beardTaper','Beard tip width',12,104,51,'%');
field('beardY','Cheek line',0,100,45,'%');
field('moustache','Moustache weight',0,117,0,'%');
field('mustWidth','Moustache reach',58,141,100,'%');
field('mustTurn','Moustache sweep',-81,93,0,'%');
field('sheetAngle','Angle step',21,112,90,'°','The same model turns by this amount between panels.');
field('levels','Alignment guides','Off|Eyes|Shoulders|Hips|All',0);
field('poseMix','Middle pose',0,100,50,'%','A blend of the controls in the first and last poses.');
field('lineGap','Size difference',5,24,16,'%','One uniform scale step either side of the middle design.');
field('smallest','Smallest scale',12,61,24,'%','Relative to the largest view on this sheet.');
field('ruler','Measurement','Off|Whole heads|Half heads|Plumb lines|Landmark levels',0);
field('trace','Joint overlay','Off|Torso|Arms|Legs|All',0);
field('backdrop','Backdrop','Parchment|Pine|Slate|Coral|Sand|Night',0);
field('edgeGlow','Rim light',0,140,0,'%','A view-dependent accent at grazing angles.');
field('edgeFocus','Rim falloff',1,11,4,'','A higher exponent concentrates the light near the contour.');
field('keyAngle','Key direction',-134,134,-31,'°');
field('fillPower','Ambient fill',0,145,100,'%');
field('lighting','Light response','Studio|Unlit',0);
field('emblem','Chest mark','Off|Circle|Chevron|Two bars',0);
field('sizeMark','Mark size',58,146,100,'%');
field('inkMark','Mark color','Ivory|Gold|Red|Ink',0);
// More localized controls.
const investigations=[];
function series({group:section,refs,heading,note,experiment,shot='body',extras='',base={},lessons}){
 const ids=[];
 for(const [id,title,lead,changes,why,watch,limit,prompt,verify,aliases] of lessons){
   const config={...base,...changes};
   const keys=[...new Set([...lead.split(' '),...extras.split(' '),...Object.keys(config),'finish'].filter(Boolean))];
   const spec=keys.map(k=>{
     if(!fields[k])throw Error('Missing character control '+k+' in '+id);
     const f=fields[k].slice();
     if(k==='levels'&&id==='face-turns'){f[2]=1;f[7]=f[7].slice(0,2)}
     f[3]=config[k]??f[3];return f;
   });
   ids.push(id);
   items.push({id,title,refs,group:section,keys,fields:spec,why,watch,limit,prompt,verify,aliases,shot:typeof shot==='function'?shot(id):shot});
 }
 investigations.push([ids.join(' '),heading,refs,note,experiment]);
}
const baseModel=Object.fromEntries(Object.entries(fields).map(([id,f])=>[id,f[3]]));
// Extra studies use the same underlying courier.
// Build shapes from independent measurements, never a body-type label.
const stripped={pack:0,tail:0,gear:0,hat:0,twist:0};
series({
 group:'Torso contours',refs:'anthropometry waistMeasure structure mannequin',
 heading:'What does the side view add?',
 note:'NASA cautions against assigning a single percentile to an entire person. Measurements can vary independently. The CDC manual also distinguishes waist circumference from a front-to-back abdominal dimension, measured there lying down. The dressed model here simply varies contours. Its standing proportions have no clinical meaning.',
 experiment:'Choose Profile and pin the jacket. Change Belly projection, then compare in Front. Restore the original and change Waist breadth instead. Check where the zipper and both side seams move.',
 shot:id=>['rib-width','torso-section'].includes(id)?'torso':'flank',extras:'splay twist shoulder hip waist chest ribs abdomen seat round',
 base:{...stripped,splay:39,raise:39,flex:49,offset:0},
 lessons:[
  ['abdomen-depth','Abdominal depth','abdomen waist chest raise splay',{abdomen:146},
   'A fuller front pushes the zipper forward without moving the jacket sides out. The profile can change even when the belt looks the same from the front.',
   'Look from the side at the stretch of zipper above the buckle. Compare it with the top of the jacket.',
   'The jacket follows a smooth control surface. Cloth folds and the shape beneath it can differ.',
   'Give the clothed torso more depth above the belt. Preserve the belt width and chest size.',
   'Overlay the profiles to locate the forward shift. Check the buckle width again from the front.','stomach projection fuller middle belly shape'],
  ['seat-depth','Rear hip projection','seat hip abdomen waist splay',{seat:148},
   'Adding volume behind the hips changes the back edge of the trousers. The front of the belt and the spacing of the hip joints can stay put.',
   'Use Profile and follow the contour from the back of the belt to the upper leg.',
   'The coat hem overlaps the waistband. A pack or wide sleeve can cover this change.',
   'Extend the back contour at the seat while retaining the leg joints and belt height.',
   'Compare the rear edge in profile. Confirm that the buckle and knee locations still match.','pelvis depth posterior shape seat volume'],
  ['rib-width','Rib cage breadth','ribs shoulder waist chest splay',{ribs:119},
   'The widest part of the rib block can sit inside the shoulder span or nearly fill it. This changes the taper under the arms independently of arm placement.',
   'Choose Front and trace the jacket edge between the armpit and the belt.',
   'A pronounced flare can run into a relaxed sleeve. Check the closed-arm pose too.',
   'Widen the rib block below the shoulder joints. Preserve the socket spacing and waist.',
   'Compare the taper in front view, then lower the arms and inspect both underarms for intersections.','wide torso narrow chest shoulder sockets'],
  ['torso-section','Round and boxy sections','round ribs chest twist splay',{round:46},
   'A rounded cross section turns gradually toward the side. A squarer one holds a broad plane before turning sharply, so the highlight breaks at a different place.',
   'Look across the chest from three quarters. The side plane grows as the section setting falls.',
   'Ink hides those interior changes. The front outline can be almost identical at either setting.',
   'Square the jacket cross section without widening the shoulders. Preserve the front and side dimensions.',
   'Compare the lit plane at three quarters. Verify the outer bounds again in front and profile views.','boxy character shape language rounded torso angular silhouette']
 ]
});
series({
 group:'Limb shape',refs:'forearmArt upper anthropometry landmarks',shot:'torso',
 heading:'Where is the thick part of the arm?',
 note:'Proko describes the forearm as a tapering form with several changing planes. Placing the fullness near the elbow gives a different rhythm from padding the shoulder or widening the cuff. The jacket abstracts those shapes and does not display individual muscles.',
 experiment:'Set Sleeve volume to 100%. Change Upper arm fullness, then Forearm fullness. Check the elbow, cuff and shoulder joint as fixed landmarks. Finally vary Sleeve volume and compare how many forms change together.',
 base:{...stripped,splay:26,flex:47,offset:0,trim:0},
 extras:'arm reach splay flex upperArm lowerArm sleeve',
 lessons:[
  ['upper-arm-fullness','Upper arm fullness','upperArm sleeve arm flex splay',{upperArm:128},
   'A bulge between the shoulder cap and the elbow gives the upper arm its own shape. The elbow can stay relatively narrow.',
   'Compare the outside of the upper sleeve with the round cap above it. Watch the elbow position as you adjust fullness.',
   'This changes a clothed cross section. It cannot show how a particular muscle contracts.',
   'Shape the upper arm beneath the sleeve. Hold shoulder and elbow positions and forearm width constant.',
   'Inspect the outer and inner contours with a straight and a bent elbow. Confirm the cuff stays the same size.','bicep bulk upper sleeve taper'],
  ['forearm-taper','Forearm taper','lowerArm reach flex splay upperArm',{lowerArm:131,flex:78},
   'Extra width just below the elbow narrows toward the same cuff. A strong taper makes the direction of the forearm easy to trace.',
   'Look between the dark elbow seam and the brass cuff ring. Change only the first control.',
   'The leather cuff hides the final taper to the wrist. The model omits the changing tendon contours of a rotating forearm.',
   'Build forearm fullness close to the elbow, tapering to the original wrist. Preserve the upper arm.',
   'Compare cuff widths and elbow-to-wrist reach. Check that the widest section stays near the elbow after posing.','forearm volume tapered arm sleeve']
 ]
});
series({
 group:'Limb shape',refs:'calfArt legArt lower landmarks',shot:'feet',
 heading:'How does a leg taper between its joints?',
 note:'The calf contains overlapping forms. Proko uses a higher outer contour and a lower inner contour to explain their asymmetry. This trouser study reduces those forms to a single adjustable peak. Keeping the ankle and knee fixed separates changes to the flesh or clothing from changes in bone length.',
 experiment:'Lower Boot shaft. Look at the leg from the side and move the calf peak without changing its fullness. Compare it with moving the knee by changing Thigh share.',
 base:{...stripped,stance:125,boot:62,bend:17},extras:'thighMass lowerLeg bulge calf boot thigh leg stance bend',
 lessons:[
  ['thigh-volume','Thigh taper','thighMass calf stance bend thigh',{thighMass:126},
   'The trouser leg can be broad at the top and narrow above the knee. Moving that width higher changes the gap between the legs without moving the feet.',
   'Switch to Front and inspect the triangle of background above the knees.',
   'Full trousers can meet at a narrow stance. A collision-free cloth simulation would need additional constraints.',
   'Give the upper leg more fullness and taper the cloth into the existing knee. Keep the leg lengths and foot positions.',
   'Confirm the knee centers and boots stay fixed in both views. Check the space between the inner seams.','thicker thighs trousers upper leg'],
  ['calf-taper','Calf volume','lowerLeg bulge boot bend calf',{lowerLeg:133},
   'An expanding calf makes the narrowing into the boot more pronounced. The knee and boot can stay the same size.',
   'Trace the contour from below the knee to the top of the boot. Raise Boot shaft until the change is hidden.',
   'A tall rigid boot can hide the entire feature. Extreme fullness may pass through the boot opening.',
   'Shape the lower leg between the fixed knee and boot rim. Keep the thigh unchanged.',
   'Compare the two calf profiles with footwear at the same height. Inspect the rim for clipping.','full calves leg taper muscle'],
  ['calf-apex','Calf peak placement','bulge lowerLeg boot thigh bend',{bulge:77,lowerLeg:121},
   'The widest cross section can sit closer to the knee or closer to the ankle. Moving it up leaves a longer stretch of taper below.',
   'Set Calf fullness above 115% and slide the peak up and down. Follow the point where the outline starts to narrow.',
   'Real inner and outer calf forms peak at different heights. The simplified trouser leg moves them together.',
   'Move the widest part of the calf higher without adding volume at the ankle or shifting the knee.',
   'Compare the peak against the joint landmarks. Verify the widest section retains its breadth.','high calf low calf contour apex']
 ]
});
series({
 group:'Moving the torso',refs:'movement gestureStep bean structure',shot:'side',
 heading:'At which joint does the lean begin?',
 note:'A gesture can start at the foot, the hip, the spine or the neck. The real trunk bends across many joints. This mannequin splits the movement into a rigid pitch above the belt, a second pivot partway up the jacket and a separate head translation relative to the shoulders. The feet still drive the leg solution.',
 experiment:'Use Profile and set Hip travel, Hip hinge, Upper back bend and Forward head shift to zero. Change each one separately. Work from the ground up and find the lowest landmark that moves each time.',
 base:{...stripped,splay:21,offset:0,turn:0,tilt:0,bend:18},
 extras:'travel hinge curve jut bend raise nod stride splay stance',
 lessons:[
  ['hip-hinge','Hip hinge','hinge curve travel jut bend',{hinge:31,travel:-34,nod:-14},
   'Tipping the trunk from the hip area moves the rib cage and head in one broad arc. A backward shift of the belt can keep the upper body closer to the feet.',
   'Follow the zipper in Profile. It stays straight while the whole torso tips.',
   'The pivot sits at the belt of this puppet. The pelvis does not rotate with the trunk and balance is not solved.',
   'Pitch the trunk forward from the hips while keeping its internal curve and the boot contacts fixed.',
   'Compare the chest, shoulder and ear in profile. Check that the zipper rotates as a unit and the soles stay down.','bow bend at waist lean forward hip flexion'],
  ['spinal-curve','Spinal flexion','curve hinge jut travel nod',{curve:25,jut:24,nod:-6},
   'Bending the upper block changes the slope above the waist while leaving the lower jacket upright. The front shortens visually and the back rounds.',
   'Locate the change of direction midway up the zipper. Compare with Hip hinge alone.',
   'One illustrated hinge cannot reproduce the continuous movement of the vertebrae. Heavy equipment may intersect the bent coat.',
   'Round the upper back above a stable waist. Keep the pelvis, boots and lower trunk in place.',
   'Check the start of the bend against the belt. Confirm the collar and arms follow the upper block together.','spine hunched slouch rounded shoulders torso bend'],
  ['head-translation','Head translation','jut curve hinge nod neck',{jut:53,neck:118,nod:0},
   'Sliding the head forward shifts the ear relative to the shoulder. Nodding instead tilts the face around a local pivot.',
   'Compare the direction of the nose with the position of the ear over the shoulder.',
   'The neck here is a tilted connector. A human cervical spine distributes this adjustment across several joints.',
   'Bring the head forward while preserving the original face angle and torso pose.',
   'Compare the ear against the shoulder in profile. Confirm the nose angle and collar position stay fixed.','craning neck poking chin forward shift head'],
  ['pelvis-travel','Pelvis travel','travel bend hinge curve stride',{travel:54,bend:27,hinge:-7},
   'Sliding the hips forward over planted boots changes the angle of the shins. The knees move to satisfy the new reach while the torso can stay upright.',
   'Track the buckle against the ankles. Increase Knee bend and repeat.',
   'This is a position constraint. It does not show how much load a person could support in that pose.',
   'Translate the pelvis forward over planted feet. Keep the chest angle and leg lengths unchanged.',
   'Compare the floor contacts and belt position from the side. Check knee continuity through the adjustment.','weight forward squat knee over toes hips back']
 ]
});
series({
 group:'Shoulder girdle',refs:'girdleArt movement humanMotion',shot:'torso',
 heading:'Did the shoulder move, or just the arm?',
 note:'The shoulder girdle includes the clavicle and scapula. Elevation brings the shoulder up, and protraction carries it forward around the rib cage. This example slides a socket and the nearby upper jacket together. It omits shoulder blade rotation and the changing shape of the upper back.',
 experiment:'Choose Front. Raise both shoulders, add a one-sided lift, then restore both to zero. Choose Profile and move the shoulders forward. Compare the positions of the sleeve caps with the stationary neck.',
 base:{...stripped,flex:33,offset:0,collar:68,trim:75},
 extras:'slope shrug glide raise splay spin neck collar shoulder',
 lessons:[
  ['shoulder-elevation','Shoulder elevation','slope shrug splay neck collar',{slope:63},
   'Raising both arm sockets shortens the visible gap from shoulder to ear. The head can look tucked even when the neck length is unchanged.',
   'Watch the sleeve caps move toward the collar while the head stays level.',
   'A bulky collar can obscure both sockets. Raising an arm also involves rotation that this independent control does not supply.',
   'Lift both shoulders toward the ears. Preserve the neck length, face pose and elbow angles.',
   'Compare both shoulder caps against the collar. Confirm that the ear heights remain unchanged.','shrug high sloping shoulders depression'],
  ['one-sided-shrug','One-sided shrug','shrug slope raise splay glide',{shrug:91,slope:-19},
   'Raising one socket tilts the shoulder line while the center of the chest stays level. The cuff on that side travels with it.',
   'Choose Front and compare the sleeve bands. The jacket closure stays upright.',
   'The change alone does not establish a mood. A head tilt or turn can reinforce or counter the shrug.',
   'Raise just one shoulder. Keep the chest upright and preserve the bend in both elbows.',
   'Check the collar center, belt and opposite socket for movement. Inspect the lifted side from a second angle.','asymmetrical shoulders single shrug'],
  ['scapular-glide','Shoulder protraction and retraction','glide slope raise splay spin',{glide:78,raise:35,flex:48},
   'Sliding the shoulder forward gives a reaching arm extra reach without lengthening either arm segment. Drawing it back opens the front of the chest.',
   'Use Profile. Follow the sleeve cap relative to the neck as Shoulder glide passes through zero.',
   'Here the socket travels along a straight track. The scapula normally moves over a curved rib cage.',
   'Move the shoulder base forward into a reach. Keep the arm lengths and elbow bend fixed.',
   'Check whether the elbow and cuff travel with the socket. Compare the neck position in both poses.','protract shoulder retract shoulder blade reach']
 ]
});
series({
 group:'Arm rotation',refs:'movement humanMotion upper forearmArt',shot:'torso',
 heading:'What carries the hand through space?',
 note:'Rotating the upper arm changes the plane in which the elbow bends. Pronation and supination occur along the forearm, involving the radius and ulna. Wrist deviation tilts the hand sideways. The demo uses separate local axes and shows the cuff following forearm roll. Its angles are artistic controls.',
 experiment:'Use a right-angle elbow. Turn the upper arm, then return it to zero. Roll the forearm and look for the brass badge on the glove. Select Hand and bend the wrist sideways. Find which change moved the entire forearm.',
 base:{...stripped,flex:83,offset:0,splay:24,curl:12,fan:9,palm:129},
 extras:'spin rotate deviate flex splay raise wrist curl palm',
 lessons:[
  ['humeral-rotation','Upper arm rotation','spin flex splay raise rotate',{spin:46},
   'Twisting a bent arm at the shoulder sweeps the cuff around the upper arm. The elbow joint itself can stay in almost the same place.',
   'Compare a bent elbow with a straight one. The wrist traces a much wider path when the elbow is bent.',
   'A straight, nearly round limb can hide the rotation. The torso may block the hand as it swings inward.',
   'Rotate the upper arm around its long axis with the elbow bent. Preserve socket and elbow positions.',
   'Check the position of the wrist from above and in front. Confirm that the elbow bend remains unchanged.','internal external humerus axial rotation elbow plane'],
  ['forearm-roll','Pronation and supination','rotate flex spin wrist palm',{rotate:71},
   'Rolling the forearm turns the palm and its cuff without moving the wrist center along an arc. A change to the upper arm would also relocate the cuff.',
   'Choose Hand. Follow the brass patch on the back of the glove as it rolls around the wrist.',
   'The cuff turns as one rigid ring. The model omits the crossing of the forearm bones.',
   'Turn the palm around the forearm axis. Keep the elbow and wrist centers fixed and let the cuff follow the roll.',
   'Track the glove badge at both extremes. Check that the wrist stays at the same reach.','turn palm up down pronate supinate wrist roll'],
  ['wrist-deviation','Wrist deviation','deviate wrist rotate palm flex',{deviate:21,rotate:44},
   'Moving the hand toward the thumb or little finger tilts it within the palm plane. Bending the palm toward the forearm uses a different axis.',
   'Select Hand and compare Wrist deviation with Wrist bend. Keep the cuff angle unchanged.',
   'Rolling the forearm also turns these local axes. An edge-on palm can make one movement nearly disappear.',
   'Deflect the glove toward its thumb side without rolling the forearm or curling the fingers.',
   'Inspect the cuff seam from the palm side and the edge. Verify that only the hand axis changes.','radial ulnar deviation hand side bend wrist sideways']
 ]
});
series({
 group:'Leg pivots',refs:'ikPole footPivot movement lower',shot:id=>id==='knee-pole'?'knees':'sole',
 heading:'Which point on the sole stays put?',
 note:'Autodesk describes separate pivot points at the heel and toe of a foot rig. In this example the left boot rotates around one end of its bottom ring, moving the ankle target. The two-link solver then locates the knee. A pole control rotates the plane of the bend about the hip-to-ankle line.',
 experiment:'Use Profile and set Boot roll to zero. Try −15° and 20°. Compare the points in contact with the floor. Set Knee bend to 35°, choose Front and adjust Knee swivel to inspect the separate pole control.',
 base:{...stripped,stance:125,stride:25,bend:33,boot:70},
 extras:'pole toe bend stance stride rock travel foot leg thigh',
 lessons:[
  ['knee-pole','Knee pole direction','pole bend stance toe stride',{pole:41},
   'A bent leg can reach the same foot with the knee aimed in different directions. The pole sets that direction while the hip and ankle stay put.',
   'Choose Front. Compare the outward bow at 35° of knee bend with the same swivel at 5°.',
   'At full extension the knee sits on the hip-to-ankle line and swivel can disappear. Wide angles here can produce implausible alignment.',
   'Turn the knee bend plane outward without rotating the boot or moving either end of the leg.',
   'Check the hip and ankle at the starting and ending angles. Confirm that neither segment stretches.','IK knee target pole vector inward knee popping'],
  ['heel-lift','Heel lift and toe pivot','rock foot toe bend stride',{rock:23},
   'When the boot rotates about the front edge, the heel and ankle rise together. The knee adjusts to the new ankle location.',
   'Follow the raised heel down to the toe cap. Reduce Boot roll to zero and watch the contact edge.',
   'The shoe is rigid and pivots at its very front. A flexible sole bends closer to the ball of the foot.',
   'Lift the heel by rotating a rigid boot around its toe contact. Keep the opposite boot planted.',
   'Step through several angles in profile. Verify the toe never slides or penetrates the ground and the ankle stays connected.','tiptoe toe off plantar flexion heel up'],
  ['toe-lift','Toe lift and heel pivot','rock foot toe bend stride',{rock:-16},
   'Keeping the heel on the floor while lifting the toe rotates the ankle around a rear contact. The gap opens under the forefoot.',
   'Watch which edge stays still as Boot roll approaches zero from below.',
   'This is a held heel contact. It leaves out ankle load, stride timing and a yielding shoe.',
   'Raise the toe around a fixed heel contact. Preserve the other leg’s foot target and the length of the boot.',
   'Verify that the heel remains on the same spot. Check the toe clearance from the side.','heel strike toes up dorsiflexion boot pivot']
 ]
});
const digitStudy={...stripped,flex:15,offset:0,splay:40,palm:111,rotate:23,curl:11,wrist:3,fan:10};
series({
 group:'Glove construction',refs:'hand hands sculptHand dexterity',shot:'glove',
 heading:'Where does the palm stop?',
 note:'A drawing shortcut divides the hand into a palm block and a group of fingers. The proportions can vary, and the knuckles need not sit on a ruler-straight line. Here the palm can change length or breadth while the gloved finger segments retain their lengths.',
 experiment:'Pin the glove in a relaxed spread. Increase Palm length, then restore and increase Finger length instead. Compare the position of the knuckle row against the wrist in both versions.',
 base:{...digitStudy,rotate:-50,flex:22,splay:35},extras:'handLength handWidth arch finger tipLength rotate palm fan curl',
 lessons:[
  ['palm-aspect','Palm length and breadth','handLength handWidth finger palm fan',{handLength:125,handWidth:92},
   'Lengthening the palm moves every finger base away from the cuff. Widening it changes the spacing between fingers instead.',
   'Follow the first row of joints behind the fingers. Try a short, wide block and a long, narrow one.',
   'The leather plate hides the palm creases. Very narrow bases can crowd the digits.',
   'Adjust the palm aspect ratio independently of finger lengths. Keep the glove attached to the wrist.',
   'Compare the knuckle row and fingertip offsets. Confirm that finger lengths remain unchanged.','large palms glove shape short fingers hand block'],
  ['knuckle-arc','Knuckle arc','arch handLength fan finger rotate',{arch:89,fan:14},
   'Staggering the finger bases places the middle knuckle farther from the wrist while drawing the little finger side back. This breaks up a rigid row.',
   'Compare where each digit emerges from the palm. Watch the little finger move relative to the middle one.',
   'This is a graphic arrangement of four hinges. The palm block itself does not cup around a held object.',
   'Arrange the knuckles on a shallow arc. Keep the finger lengths and overall palm width.',
   'Check the base row from the back of the hand. Confirm that no finger separates from the glove when it bends.','staggered knuckles curved row metacarpal arch'],
  ['finger-stair','Fingertip rhythm','tipLength arch fan finger rotate',{tipLength:72,arch:40,fan:15},
   'Changing the little finger length changes the slope of the fingertip row without moving its knuckle. A different arc appears if all finger lengths change together.',
   'Trace the fingertip silhouette from middle finger to little finger. Compare with Knuckle arc.',
   'Fingers curled toward the viewer can look short through foreshortening. Check them open before changing their lengths.',
   'Shorten the little finger relative to its neighbors. Preserve the knuckle row and the remaining finger lengths.',
   'Compare the ends of the open fingers at a fixed angle, then curl the hand and check the new overlap.','little finger pinky digit proportions']
 ]
});
series({
 group:'Finger joints',refs:'fingerJoints hand dexterity',shot:'knuckles',
 heading:'Which knuckle starts the bend?',
 note:'The metacarpophalangeal joint, or MCP, sits at the base of a finger. The proximal and distal interphalangeal joints, PIP and DIP, sit between its three segments. The model adds an offset to one hinge on all four fingers. Real digit motions are coupled, and the controls deliberately isolate them.',
 experiment:'Return each offset to zero with Finger curl low. Increase the base, middle and tip offsets one at a time. Count the moving segments and check the result after rotating the glove.',
 base:{...digitStudy,curl:18,fan:14},extras:'baseCurl jointCurl tipCurl curl fan palm wrist rotate',
 lessons:[
  ['mcp-flexion','Base knuckle flexion','baseCurl jointCurl tipCurl curl rotate',{baseCurl:43},
   'A bend at the base knuckle tilts all three finger segments together. The finger can point down while its last two joints stay nearly straight.',
   'Watch the line from each knuckle to its fingertip. Reduce the middle and tip offsets to flatten the hook.',
   'An isolated hinge misses sideways drift and skin movement. The glove limits the visible gap at its base.',
   'Bend the fingers mainly at the MCP joints. Preserve the wrist angle and the downstream joint offsets.',
   'Inspect the finger bases edge-on. Confirm that each full digit follows its first joint.','MCP bend base finger hinge'],
  ['pip-flexion','Middle knuckle flexion','jointCurl baseCurl tipCurl curl fan',{jointCurl:54},
   'Bending the middle joint turns the final two segments into a hook. The first segment continues to project from the palm.',
   'Compare the bend halfway down each finger with the angle where it leaves the palm.',
   'Real middle and distal joints often bend together. A large isolated middle bend can look mechanical.',
   'Form a hook at the PIP joints. Preserve the projection of the first finger segments.',
   'Check that the two outer links rotate together while the segment at the palm stays put.','PIP finger hook middle knuckle'],
  ['dip-flexion','Fingertip flexion','tipCurl jointCurl baseCurl fan rotate',{tipCurl:38},
   'A bend at the final joint changes only the tip. It can soften a straight finger or turn its pad toward a surface.',
   'Zoom in on the nearest fingertip. The creases above the last joint should stay put.',
   'At small scale the change can disappear. Check the hand at the size used in the final shot.',
   'Curl the last finger segments at the DIP joints. Keep the first two segments and wrist fixed.',
   'Check every fingertip from the side. Verify that only the distal link changes direction.','DIP finger last joint bend']
 ]
});
series({
 group:'Digit grouping',refs:'hands handCoord dexterity',shot:'palm',
 heading:'Which fingers carry the gesture?',
 note:'Research on selective finger control describes mechanical and neural coupling among digits. A puppet can exceed these natural combinations. Group the fingers for a readable action, then inspect the pose against a reference hand. An isolated finger shape has no fixed social meaning.',
 experiment:'Choose Ink. Increase Index finger offset until the index merges with the rest of the hand. Open both index and middle fingers, then vary Finger spread. Rotate to find where those two shapes merge again.',
 base:{...digitStudy,curl:60,fan:6,rotate:64,flex:24,splay:37},extras:'indexCurl longCurl ringCurl smallCurl curl fan rotate wrist opposition',
 lessons:[
  ['pointing','Pointing finger','indexCurl curl fan rotate wrist',{indexCurl:-60},
   'A straight index against three curled neighbors creates one long direction in the outline. The gesture can survive even with the glove details hidden.',
   'Use Ink and lower the spread. Check whether the point still separates from the curled fingers.',
   'The pointing direction can disappear when aimed directly toward the viewer. Head and body direction also affect its reading.',
   'Extend the index out of a loose curl. Preserve wrist position and keep the other fingertips grouped.',
   'Inspect the gesture as a silhouette from the intended camera. Check the raised digit against its target.','point hand extended index finger gesture'],
  ['two-fingers','Two-finger fork','longCurl indexCurl fan wrist rotate',{indexCurl:-60,longCurl:-60,fan:21},
   'Extending two fingers creates a fork. The wedge between them can describe the gesture more clearly than the individual finger edges.',
   'Rotate the hand and watch the V-shaped gap. Reduce spread until the fingers overlap.',
   'Its cultural meaning varies with the facing of the palm and the audience. Test the reading in context.',
   'Extend index and middle fingers while leaving the others curled. Keep the palm angle fixed.',
   'Check the gap at the intended screen size and verify that the two raised tips stay distinct.','peace V sign separated two digits'],
  ['finger-cascade','Finger curl cascade','smallCurl ringCurl longCurl indexCurl fan',{curl:26,indexCurl:-21,longCurl:-4,ringCurl:16,smallCurl:39,fan:11},
   'A gradual increase in curl across the hand breaks up a row of parallel fingers. The tips fall at different depths even with equal knuckle spacing.',
   'Look from the side. Increase the curl on the little finger and then match the ring finger to it.',
   'Independent offsets can produce implausibly isolated bends or intersecting fingers. A relaxed pose varies by person and action.',
   'Graduate the curl from the extended index toward the little finger. Preserve palm position and finger lengths.',
   'Inspect from the little finger side and the back. Confirm the fingertips separate without clipping.','relaxed hand progressive finger curl cascade']
 ]
});
series({
 group:'Thumb movement',refs:'thumbStudy dexterity movement hand',shot:'knuckles',
 heading:'How wide is the opening beside the thumb?',
 note:'The thumb has two phalanges and a highly mobile base. Opening the thumb, opposing it toward the fingers and curling its tip contribute differently to a grasp. This rig separates the three decisions and omits the soft contact pads.',
 experiment:'Slide Thumb opening with Thumb sweep at zero. Restore it, then vary Thumb tip bend without moving the base. Finally increase Thumb sweep and orbit around the web between the thumb and index finger.',
 base:{...digitStudy,curl:25,fan:8},extras:'thumbSpan thumbTip opposition indexCurl curl rotate fan handWidth',
 lessons:[
  ['thumb-opening','Thumb opening','thumbSpan opposition thumbTip indexCurl rotate',{thumbSpan:34,opposition:11},
   'Swinging the thumb away from the index opens the space between them. The thumb tip can keep the same bend as the base moves.',
   'Look at the triangular gap beside the palm. Compare the movement of the thumb base and tip.',
   'The real basal joint combines rotations in several planes. The model changes a single opening angle.',
   'Open the thumb away from the hand while retaining the finger pose and thumb tip bend.',
   'Check the web space from two angles. Confirm that the thumb remains attached at the palm.','thumb abduction web space open hand'],
  ['thumb-tip','Thumb tip bend','thumbTip opposition thumbSpan curl indexCurl',{thumbTip:49,opposition:31,thumbSpan:21},
   'Curling the end of the thumb turns its pad inward while the broad base stays in place. This changes the final gap to a finger.',
   'Watch the short outer link. Hold the sweep fixed and compare with opening the whole thumb.',
   'No object contacts constrain the tip. A convincing pinch needs a second view to rule out a gap or overlap.',
   'Turn just the distal thumb pad toward the index. Keep the base orientation and the other joints fixed.',
   'Inspect the gap from two sides. Verify the base and index did not move to fake the change.','thumb interphalangeal flexion tip curl']
 ]
});
pairs.push(
 ['abdomen-depth','seat-depth','Front or rear depth?','Choose Profile. Compare both contours against the same buckle and knees.'],
 ['upper-arm-fullness','forearm-taper','Either side of the elbow','Find the fullest sleeve area relative to the elbow joint.'],
 ['thigh-volume','calf-taper','Where does the leg widen?','Follow the taper toward the knee from each side.'],
 ['hip-hinge','spinal-curve','Where does the bend begin?','Compare the base of the zipper with the collar and shoulders.'],
 ['shoulder-elevation','one-sided-shrug','Both shoulders or just one?','Use Front. Check the shoulder line against the ears.'],
 ['humeral-rotation','forearm-roll','Turn the arm or just the palm?','Check which adjustment displaces the wrist center.'],
 ['toe-lift','heel-lift','Toe or heel contact?','Compare the contact points on the same boot.'],
 ['palm-aspect','knuckle-arc','Move the palm or the hinge row?','Trace the glove plate and compare it with the knuckle row.'],
 ['mcp-flexion','pip-flexion','Base bend or hook?','Find the first moving segment of each finger.'],
 ['pointing','two-fingers','One point or two?','Use Ink to compare the finger group against the background.'],
 ['thumb-opening','thumb-tip','Open the thumb or curl the tip?','Follow the angle at the base as the remaining gap changes.']
);
const neutralHead={hat:0,tie:0,turn:0,nod:0,tilt:0,quirk:0,smile:0,lip:0,collar:67,pack:0,tail:0};
series({
 group:'Portrait landmarks',refs:'norms volumes skull head',
 heading:'Which landmark changes the likeness?',
 note:'The 3D Facial Norms project records positions and distances between landmarks. In a drawing the cheek edge is also a contour that changes with the viewing angle. Compare one dimension at a time. This model borrows the practice of comparing landmarks and uses no population averages as design targets.',
 experiment:'Pin the face at Front. Move the cheek peak up while holding its width fixed. Then compare a wider cheek at the original height. Orbit to three quarters to inspect the two contours.',
 shot:id=>id==='chin-profile'?'profile':id==='malar-height'?'cheek':'face',base:neutralHead,
 extras:'width cheek cheekY jaw chin chinOut eyeLevel turn',
 lessons:[
  ['cheek-breadth','Cheekbone breadth','cheek jaw width cheekY turn',{cheek:114},
   'Widening the cheek region adds width high on the face. The jaw corners can stay narrow while the outer contour becomes more angular.',
   'Compare the widest point beside the eyes with the width below the mouth.',
   'The visible edge combines bone and soft tissue. This model moves one ring of a simplified head.',
   'Widen the cheeks while retaining the jaw corners, eye centers and overall head scale.',
   'Overlay a front view to locate both widest points. Turn the head and check the transition to each temple.','wide cheekbones malar region cheek width'],
  ['malar-height','Cheekbone height','cheekY cheek turn jaw eyeLevel',{cheek:115,cheekY:46},
   'A high cheek peak puts the widest part close to the eye. A lower peak gives the outer face a longer, flatter transition above it.',
   'Follow the bright side plane from below the eye to the jaw. Change the peak height without changing its width.',
   'A soft frontal light can hide the plane break. Check the outline at another angle too.',
   'Raise the widest cheek contour. Preserve its breadth and the existing eye positions.',
   'Compare the peak against the outer eye corner, then inspect the far cheek for a sharp crease.','high cheekbones low cheeks zygomatic'],
  ['chin-profile','Chin projection','chinOut chin jaw nose turn',{chinOut:53},
   'Pushing the chin forward changes the lower profile without lengthening the face. The line from the lip to the chin changes slope.',
   'Use Profile. Compare the tip of the chin with the line of the lower lip.',
   'The lower face here has only a few cross sections. Large offsets can kink the transition into the jaw.',
   'Bring the chin forward with no change to the vertical distance from the mouth. Preserve the nose and brow.',
   'Compare the side contours. Verify chin height and jaw width again in the front view.','recessed chin projecting chin side profile lower face'],
  ['eye-level-placement','Eye line placement','eyeLevel gap eyes brow turn',{eyeLevel:40},
   'Moving both eyes up changes how much face lies above and below them. The brow travels with the eyes while the ear and nose anchors stay fixed.',
   'Compare the openings with the ear tops. Then use Head turn to check the near and far eyes.',
   'Drawing canons use convenient divisions. Individual heads vary, and hairstyle can conceal the top of the skull.',
   'Shift eyes and brows together. Keep the nose base, mouth and ear attachments fixed.',
   'Check spacing and vertical alignment in a level view. Inspect the new brow clearance below the hair.','lower eyes higher eyes feature placement facial proportions']
 ]
});
series({
 group:'Ears and nose',refs:'outerEar ear norms',
 heading:'Why do ears appear different from the front and side?',
 note:'The helix is the outer rim and the lobe hangs below the firmer upper folds. This study separates attachment height, flare and the soft lower shape. The earring marks the lobe so its movement is easy to follow.',
 experiment:'Pin the head. Set Ear flare near its minimum, then increase it without changing Ear size. Compare the overlap at the head edge in Front and Profile. Reset and change only Earlobe length.',
 shot:'cheek',base:{...neutralHead,ear:117},extras:'ear earAngle earLevel lobe turn tilt',
 lessons:[
  ['ear-flare','Ear flare','earAngle ear earLevel turn tilt',{earAngle:29},
   'Rotating an ear away from the head changes how much of its inner fold shows from the front. Scaling the whole ear would also change its height.',
   'Watch the area inside the rim. Return to Front and compare how far each ear extends past the cheek.',
   'The real ear flexes and joins the head along a broad attachment. This rig rotates a compact assembly.',
   'Angle the outer ear farther from the side of the head. Keep its size and attachment height.',
   'Compare visible rim width from the front and side. Ensure the attachment stays inside the head surface.','ear angle protruding ears pinna rotation'],
  ['ear-height','Ear attachment height','earLevel earAngle turn tilt lobe',{earLevel:-48},
   'Sliding the attachment changes the relationship between the ear, eye and jaw. The lobe and rim move as a unit.',
   'Use a level camera and compare the rim with the brow. Tilt the head to see how projection changes that comparison.',
   'A turned or tilted head can make one ear appear higher even when both were modeled at matching heights.',
   'Lower both ear attachments equally. Preserve the ear shape, jaw and eye line.',
   'Check both attachment heights head-on. Orbit to ensure the upper rim clears the side hair.','ear placement align with eyes head tilt'],
  ['earlobe','Earlobe shape','lobe ear earLevel earAngle turn',{lobe:147},
   'Extending only the lower lobe moves the earring farther from the inner fold. The upper rim need not change.',
   'Follow the gold stud and compare the top of the near ear with the side lock.',
   'An earring can alter the outline on its own. The rigid stud here is a visual marker.',
   'Lengthen the ear lobe without enlarging the ear rim. Let the attached stud follow it.',
   'Compare top and bottom landmarks. Check the stud attachment in profile.','ear lobe length earring placement']
 ]
});
series({
 group:'Ears and nose',refs:'noseTerms nose norms',
 heading:'Which part of the nose changes the profile?',
 note:'The bridge, tip and alae, the soft wings beside the nostrils, describe different regions. The model varies their shape separately. Comparing front and side views helps distinguish a wider base from a tip that projects farther toward the viewer.',
 experiment:'Pin a side view and change Bridge profile. Restore it and lift the nose tip. Switch to Front and change only Nostril wing width. Compare the three outlines against the same eyes and mouth.',
 shot:id=>id==='alar-width'?'face':'profile',base:neutralHead,
 extras:'tipPitch noseCurve wings nose bridge turn',
 lessons:[
  ['bridge-contour','Nasal bridge contour','noseCurve nose tipPitch turn bridge',{noseCurve:63},
   'Adding volume midway down the bridge creates a convex break. Taking it away creates a hollow between the root and tip.',
   'Look from the side. Compare the outline halfway between the brow and the nose tip.',
   'The nose uses a small number of planes. Extreme hollows can flatten into the cheek surface.',
   'Adjust the middle of the nasal profile, holding the root and tip in place.',
   'Compare the silhouette in profile. Verify the tip projection and bridge width from two views.','nose bump aquiline concave convex bridge profile'],
  ['nasal-tip','Nose tip angle','tipPitch noseCurve nose wings turn',{tipPitch:57},
   'Raising the end of the nose turns the underside into view. Simply pushing the tip forward changes its reach instead.',
   'Compare the bottom edge of the tip with the wings. Turn the head toward Front to inspect the nostril marks.',
   'The tip moves vertically on this stylized mesh. The internal nasal anatomy and soft cartilage are omitted.',
   'Lift the nose tip while preserving bridge height, base width and forward reach.',
   'Compare the lowest tip landmark with the wings in profile. Check the transition into the bridge from three quarters.','upturned nose tip rotation downturned'],
  ['alar-width','Nostril wing width','wings bridge nose turn tipPitch',{wings:134},
   'Widening the wings at the base spreads the outline beside the nostrils while keeping the upper bridge narrow.',
   'Compare the nostril marks with the inner eye corners. Increase Nose breadth separately and watch the bridge.',
   'A flared shape alone cannot show breathing or movement. The nostril marks here are graphic surface details.',
   'Widen the alar wings at the nose base while retaining the narrow bridge and existing tip.',
   'Compare the width at the root and at both wings. Make sure the nostril marks stay attached when viewed from below.','alar flare nose wing base width nostrils']
 ]
});
series({
 group:'Eye construction',refs:'eyeTerms eye acting',shot:'eyes',base:neutralHead,
 heading:'Where does the eye opening end?',
 note:'The inner and outer corners are the canthi. Their connecting line can slope independently of the fold above the upper lid. The model projects both lines onto the cheek. It clips a circular iris against an elliptical opening as the lids close.',
 experiment:'Hold Head turn at zero. Change Eye corner angle with the iris centered, then lower Eye opening. Watch the upper lid cover the iris. Compare the added crease and lower edge at full-body size.',
 extras:'canthus eyeFold lowerLid lid eyes iris eyeLevel turn',
 lessons:[
  ['canthal-tilt','Canthal tilt','canthus eyes lid eyeFold turn',{canthus:12},
   'Tilting the line between the two corners changes the eye shape relative to the face. The two eyes mirror each other while the head stays level.',
   'Compare the height of each outer corner with its inner corner. Then try the same change with a narrower opening.',
   'The opening turns as a single piece. Real upper and lower lid curves have different shapes and can change independently.',
   'Raise the outer eye corners with the head held level. Preserve the eye centers, width and spacing.',
   'Inspect both slopes at the same camera height. Check the lid edges in three-quarter view.','upturned eyes downward eye corner outer angle'],
  ['lid-crease','Upper eyelid crease','eyeFold lid canthus eyeLevel eyes',{eyeFold:87,lid:82},
   'A second curve above the upper lid separates the fold from the lash line. The iris opening can stay the same size.',
   'Compare the thin line above the dark lid with the lid itself. Reduce the crease and check the same eye opening.',
   'The visible fold varies widely between people and poses. A thick crease can merge with the brow at small scale.',
   'Add a fine upper lid crease following the eye contour. Keep the existing opening and brow position.',
   'Check that the crease sits above the lash line at both eye corners and remains separate at delivery size.','eyelid crease lid fold lash line'],
  ['lower-lid-line','Lower lid emphasis','lowerLid lid eyes canthus eyeFold',{lowerLid:105,lid:85},
   'An outlined lower edge completes a graphic ring around the eye. A lighter edge lets the eye white meet the skin more softly.',
   'Compare the lower border at Portrait and Full body. Watch for the dark line closing up the eye.',
   'A continuous outline can overpower a small opening. Real lower lids also have thickness and changing light.',
   'Emphasize the lower lid while preserving eye shape and iris placement.',
   'Inspect the outer and inner corners. Compare the eye opening at portrait and full-body sizes.','eyeliner lower lash contour graphic eyes']
 ]
});
series({
 group:'Reading a glance',refs:'gazeStudy scleraStudy pupilStudy eye highlight',
 heading:'How much contrast does a glance need?',
 note:'Todorović used synthetic faces to show that head orientation and iris position interact in judgments of gaze. In another experiment, lightening the sclera relative to the iris in chimpanzee images improved gaze discrimination. Those experiments inform the comparison here. They do not predict a threshold for this character.',
 experiment:'Pin a sideways glance. Darken Eye white and compare the direction at portrait and full-body sizes. Restore the light eye white, then turn the head against the glance. Ask another viewer where the character looks.',
 shot:'eyes',base:{...neutralHead,gaze:36,irisTone:3},
 extras:'gaze vertical turn eyeWhite irisTone pupil glint iris lid',
 lessons:[
  ['vertical-gaze','Vertical gaze','vertical gaze lid nod iris',{vertical:71,gaze:0},
   'Moving both irises upward leaves a wider strip of white below. Tilting the whole head would also move the nose, jaw and ears.',
   'Raise the gaze, then narrow the opening. Watch where the upper lid cuts across the iris.',
   'This is a graphic offset within each opening. It has no binocular target or automatic eyelid tracking.',
   'Direct both eyes up toward an offscreen point without moving the head. Preserve the horizontal gaze.',
   'Confirm the irises stop at the lid boundaries. Compare the new eye direction with the unchanged nose angle.','eyes looking up down pupils gaze vertical'],
  ['gaze-contrast','Sclera contrast','eyeWhite irisTone gaze turn lid',{eyeWhite:2,irisTone:0,gaze:79},
   'A light eye white, or sclera, can make the edge of a darker iris easier to locate. Low contrast can lose that cue before the face disappears.',
   'Change Eye white from Ivory to Dusk. Switch to Full body and see whether you can still tell where the courier looks.',
   'The result depends on size, illumination and head turn. The darkest eye white here is a stylization test.',
   'Increase separation between the iris and sclera without moving the eye centers or darkening the whole face.',
   'Compare identical glances in close and distant views. Ask a viewer for the direction without showing them the controls.','dark eyes hard to tell where character looks sclera contrast'],
  ['pupil-size','Pupil and iris','pupil iris irisTone lid gaze',{pupil:79,irisTone:1,gaze:0},
   'The pupil is the opening inside the iris. Enlarging the dark center reduces the visible colored ring while leaving the eye white unchanged.',
   'Compare Pupil diameter with Iris diameter. Look for which adjustment changes the outer edge of the colored ring.',
   'The eye here does not respond to light. A painted pupil size alone cannot identify a person’s emotional state.',
   'Enlarge the pupils within the existing irises. Preserve iris size, lighting and gaze direction.',
   'Check the remaining colored rim. Verify the amount of visible eye white stays constant at a fixed lid opening.','dilated pupils pupil iris ring black center'],
  ['eye-catchlight','Eye catchlight','glint pupil irisTone gaze vertical',{glint:145,irisTone:0,gaze:0},
   'A tiny bright reflection can separate a dark iris from a dark pupil and indicate a glossy surface. The mark becomes a strong accent as it grows.',
   'Reduce Catchlight size to zero. Restore it and inspect the mark from a wider view.',
   'The mark is drawn on the graphic eye and travels with the iris. A physical corneal reflection depends on the light, surface and viewer.',
   'Add a restrained catchlight to both eyes. Keep the iris and pupil positions fixed and respect the scene light.',
   'Inspect both eyes at the final size. Ensure the highlight stays inside the lids and does not erase the pupil.','eye highlight glint glossy eyes specular']
 ]
});
series({
 group:'Brow design',refs:'browStudy eyeTerms arkit acting',shot:'eyes',base:neutralHead,
 heading:'Do the brows change who you recognize?',
 note:'Sadr, Jarudi and Sinha found that removing eyebrows could interfere with face recognition at least as much as removing eyes. The lesson isolates the graphic contribution of brow weight, spacing and curvature. The courier lets you explore the design choice. Replicating the study would require a recognition task with participants.',
 experiment:'Pin a neutral portrait. Set Brow weight to zero, then restore it. Next change only the distance between the brows. Recheck the likeness with the mouth and eyes held still.',
 extras:'browMass archBrow browGap brow high quirk browInside browOutside gaze lid',
 lessons:[
  ['brow-weight','Brow weight','browMass archBrow brow high lid',{browMass:147},
   'A heavier stroke gives the upper eye region a stronger dark shape. Removing it changes the relationships among the eye, forehead and hairline.',
   'Set Brow weight to zero and restore it gradually. Compare the face at Full body size.',
   'A heavy brow can fuse with the eyelid. Recognition also depends on the rest of the face and its familiarity.',
   'Strengthen the eyebrow shape with more visible mass. Keep its height, slope and gaze direction.',
   'Compare the face at the intended viewing distance. Ensure both lids remain distinct.','thick thin eyebrows recognition missing brows'],
  ['brow-arch','Brow arch','archBrow brow browMass high quirk',{archBrow:80},
   'Raising a peak between the inner end and tail changes the curve while both ends stay anchored. Sloping the whole brow moves its ends instead.',
   'Watch the endpoints while adjusting Brow arch. Then change Brow slope and inspect the difference.',
   'The model uses one smooth bend. Individual hair direction and separate inner and outer thickness are simplified.',
   'Shape a clearer brow arch without moving either endpoint. Preserve brow thickness and the upper lid.',
   'Compare endpoint heights before and after. Inspect the peak at three quarters for an abrupt kink.','arched eyebrow shape peak brow curve'],
  ['brow-spacing','Brow spacing','browGap gap browMass high archBrow',{browGap:39},
   'Shifting both brows apart opens space above the bridge. The eyes can keep the same separation underneath.',
   'Compare the gap between the inner brow ends with the gap between the inner eye corners.',
   'With a narrow setting the inner ends may meet. Verify that the result matches the intended shape.',
   'Adjust the gap between the brows independently of the eyes. Retain the brow length and arch.',
   'Check the bridge space at the front. Rotate the portrait to verify that the far brow follows the forehead.','distance between eyebrows glabella'],
  ['inner-brow','Inner brow raise','browInside browOutside high lid brow',{browInside:74,brow:0},
   'Lifting only the inner ends changes the line over the nose. The outer tails can stay still while the middle of the forehead opens up.',
   'Set Outer brow lift to zero. Compare the inner brow movement with raising the whole brow.',
   'Brow movement is one cue among many. A single pose does not establish a feeling.',
   'Lift the inner brow ends while locking the outer ends. Keep the face direction and mouth unchanged.',
   'Confirm the outer corners stay at the same height. Compare the result with a full brow lift.','inner brow raiser animation upward brow center'],
  ['outer-brow','Outer brow raise','browOutside browInside high archBrow lid',{browOutside:74,brow:0},
   'Lifting the outer tails opens the space above the outside of each eye. The inner ends stay close to the nose.',
   'Track the gap between each brow tail and the outer lid. Compare with Inner brow lift.',
   'A high arch may overlap the hair. A different head angle can hide the far tail.',
   'Raise only the outside ends of the brows. Preserve the spacing over the bridge.',
   'Check both tail heights and the unchanged inner ends. Inspect against the hairline from the working camera.','outer brow raiser tail raised eyebrows']
 ]
});
series({
 group:'Mouth construction',refs:'oralTerms philtrumTerms lips norms',shot:id=>id==='lip-projection'?'lipSide':'mouth',base:neutralHead,
 heading:'Which edge of the lips is changing?',
 note:'The Cupid’s bow is the contour of the upper lip border. The meeting line between the lips is a different curve. The philtrum lies between the nose base and upper lip. This study changes the vertical interval without adding sculpted ridges.',
 experiment:'Pin a closed mouth. Raise Cupid’s bow and inspect the upper border. Restore it and increase Lip parting. Compare the central border with the line between the lips.',
 extras:'topLip bottomLip bow lipOut philtrum mouth smile lip turn chin',
 lessons:[
  ['philtrum-spacing','Nose-to-mouth spacing','philtrum chin mouth topLip turn',{philtrum:-45},
   'Moving the mouth down leaves a longer stretch between the nose base and upper lip. The same change reduces the space left above the chin.',
   'Compare the upper lip edge with the lowest point of the nose. Keep Chin length fixed.',
   'A raised tip or fuller upper lip can also change the apparent interval. This control shifts the whole mouth.',
   'Lengthen the visible interval below the nose by lowering the mouth. Keep the nose, chin and lip shapes unchanged.',
   'Compare both vertical gaps in a level view. Check the mouth still follows the curved face in profile.','philtrum length mouth position vertical lip placement'],
  ['cupids-bow','Cupid’s bow','bow topLip mouth lip smile',{bow:124,topLip:112},
   'Two peaks on the upper lip frame a central notch. Deepening this contour changes the border while the opening can remain closed.',
   'Zoom in on the upper lip and follow its top edge. Keep Lip parting at zero.',
   'A narrow mouth or distant camera can merge the peaks. The graphic contour does not model soft tissue deformation.',
   'Shape two restrained peaks on the upper lip. Keep the mouth corners and the line between the lips unchanged.',
   'Check the central notch and both peaks at portrait size. Confirm that the mouth remains closed.','cupid bow lip outline notch upper vermilion'],
  ['lip-balance','Upper and lower lip balance','topLip bottomLip lip bow mouth',{topLip:68,bottomLip:161,lip:12},
   'Thickening the lower ribbon while retaining a narrow upper one moves the visible mass below the opening. The mouth can keep the same width.',
   'Compare the colored bands above and below the dark line. Reverse the fullness settings.',
   'Lip color and lighting can shift apparent fullness. The model varies the graphic contour directly.',
   'Rebalance the upper and lower lip masses. Preserve the mouth opening, corner positions and width.',
   'Compare the meeting line and outer borders separately. Check the lower edge against the chin contour.','fuller lips lip thickness thin upper lip'],
  ['lip-projection','Lip projection','lipOut mouth topLip bottomLip turn',{lipOut:78},
   'Moving the central lip surface forward creates a profile break. Widening the mouth instead moves the corners apart.',
   'Use Profile and compare the center of the lips with the nose and chin tips. Rotate back to Front.',
   'These lips are thin graphic surfaces. Check extreme projection from the side for visible gaps or unusual overlap.',
   'Increase the forward volume of the central lips with fixed mouth width and chin position.',
   'Compare the side contour and front width. Verify that both corners still meet the face.','projecting lips mouth protrusion side lip profile']
 ]
});
series({
 group:'Facial controls',refs:'arkit acting emotionStudy',shot:id=>id==='cheek-puff'?'cheek':'face',base:neutralHead,
 heading:'What does a face control actually move?',
 note:'Apple’s face tracking vocabulary separates cheek lift, cheek puff and jaw motions. The model below uses its own simplified controls. A meta-analysis of 37 articles found that faces and surrounding visual context both affect emotion labels. Describe the movement first, then test its reading in the intended scene.',
 experiment:'Set Mouth curvature to zero. Lift the cheeks, then add a smile. Compare with cheek puff alone. Restore the face before opening the jaw and moving it sideways. Check the eye line as a stationary reference.',
 extras:'cheekRaise cheekPuff drop jawSlide lip smile lid eyes turn',
 lessons:[
  ['cheek-lift','Cheek lift','cheekRaise smile lid eyes turn',{cheekRaise:82,smile:64},
   'Raising the cheek surface also pushes the lower lid area upward in this rig. The eye opening tightens from below while the mouth can stay still.',
   'Follow the freckles, cheek plane and lower edge of the eye together. Compare with reducing Eye opening alone.',
   'This link is a rig choice. The movement may accompany a smile, but it does not prove a specific feeling.',
   'Coordinate cheek lift with the lower eyelids. Keep the mouth corners and gaze fixed while tuning the cheeks.',
   'Track the cheek contour and lower lids. Check the expression in its surrounding pose before labeling it.','smiling eyes raised cheek squint'],
  ['cheek-puff','Cheek puff','cheekPuff cheekRaise smile turn lid',{cheekPuff:94},
   'Expanding both lower cheeks changes the outline beneath the cheekbones. The eyes and brow can keep their original pose.',
   'Look between the corners of the mouth and the ears. Switch to Front and check the width there.',
   'There is no air or pressure simulation. The result is a held shape and both cheeks move together.',
   'Round the cheeks outward below the eye line. Keep the upper face still and the lips together.',
   'Inspect the face from the front and side. Check lip contact and verify that the eyes stay aligned.','puffed cheeks air held breath facial rig'],
  ['jaw-drop','Jaw opening','drop lip teeth chin smile',{drop:73,teeth:27},
   'Lowering the jaw moves the chin as the mouth opens. Parting the lips alone changes the dark gap while the chin stays at its original height.',
   'Track the lowest point of the chin against the collar. Restore Jaw opening and try Lip parting alone.',
   'The chin travels down and slightly back on this puppet. Real jaw motion combines rotation and translation.',
   'Open the jaw while keeping the upper face in place. Let the chin follow and keep the lips attached.',
   'Compare the chin landmark with a lips-only opening. Check the jaw transition in profile and the collar clearance.','mouth open jaw bone drop mandible animation'],
  ['jaw-shift','Lateral jaw shift','jawSlide drop smile lip turn',{jawSlide:57,drop:14},
   'Sliding the lower jaw sideways takes the chin off the nose centerline. The mouth follows part of the movement while the brow stays centered.',
   'Compare the midpoint of the lips with the chin and nose. Change Head turn separately.',
   'The entire jaw is a few displaced rings. Large lateral offsets may create a sharp edge on the far cheek.',
   'Move the lower jaw to one side without turning the head. Preserve the upper face and mouth expression.',
   'Track the nose, mouth and chin in front view. Inspect both transitions into the cheeks.','jaw left right lateral chin asymmetric jaw']
 ]
});
series({
 group:'Speech shapes',refs:'speech sounds vowels arkit lips',shot:'mouth',base:neutralHead,
 heading:'Why can two sounds share one mouth pose?',
 note:'A viseme is a visible speech shape. Microsoft groups English P, B and M together, and F and V together, in its example mapping. Those sounds differ in ways a silent image cannot show. These are isolated target shapes. Language, neighboring sounds and timing all affect a finished performance.',
 experiment:'Compare the closed lips of P with the upper tooth contact of F. Change only Lip closure over a slightly open jaw. Then contrast the rounded and spread vowels. Judge the outline without trying to recover a whole word.',
 extras:'lip drop seal roundLips teeth tuck mouth topLip bottomLip lipOut',
 lessons:[
  ['bilabial','Bilabial closure','seal drop bottomLip mouth topLip',{seal:100,drop:19,lip:29},
   'For P, B or M the lips meet. Closing the lip seam independently lets a slightly lowered jaw retain its silhouette during contact.',
   'Reduce Lip closure gradually. Watch for the first dark gap between the lips while the chin stays down.',
   'A still pose cannot show voicing or nasal airflow. Several speech sounds share this visible closure.',
   'Build a closed-lip target for P, B and M. Keep the jaw pose adjustable beneath the lip seal.',
   'Verify that no gap or tooth strip shows at full closure. Check that relaxing the seal reveals the intended opening.','viseme lips together P B M phoneme lip sync closed mouth'],
  ['labiodental','Lip-to-teeth contact','tuck teeth drop lip bottomLip',{drop:15,lip:39,tuck:94,teeth:100,bottomLip:119},
   'For F or V the lower lip approaches the upper teeth. A thin pale band above a lifted lower lip distinguishes this from a two-lip closure.',
   'Reduce Lower lip tuck while keeping the tooth band exposed. Compare with the fully closed bilabial shape.',
   'The tooth band is a graphic cue. It does not solve a three-dimensional bite or distinguish F from V.',
   'Pose an F or V with the lower lip against the upper teeth. Retain the upper face and a small jaw opening.',
   'Check that the pale upper band meets the lower lip. Confirm the result stays distinguishable from closed lips at delivery size.','labiodental F V viseme bite lower lip speech teeth'],
  ['rounded-vowel','Rounded vowel shape','roundLips lipOut drop mouth lip',{drop:35,lip:56,roundLips:94,lipOut:38,mouth:76},
   'Drawing the corners inward rounds the opening and projects the lips. This gives a visible cue for a rounded vowel such as the vowel in English food.',
   'Move Lip rounding toward zero. Watch the corners and compare the forward projection in Profile.',
   'Vowel articulation also involves the tongue and jaw. The visible lip shape alone cannot identify the sound.',
   'Form a rounded vowel target with a narrow opening and slight projection. Preserve the current jaw drop.',
   'Compare the aperture from the front and the lip projection from the side. Check both corners return smoothly to the face.','O U oo lip rounding pucker funnel viseme'],
  ['spread-vowel','Spread vowel shape','mouth teeth drop lip roundLips',{drop:21,lip:34,teeth:51,mouth:125},
   'An unrounded, wider opening spreads the corners across the face. It contrasts with the narrow rounded target even before the jaw changes.',
   'Compare the width of the mouth with its height. Remove the tooth band and see whether the wide shape still reads.',
   'The vowel in English see can use different amounts of spreading. A grin is a different acting choice.',
   'Design a spread vowel pose for a long E sound. Preserve the neutral corner height and existing eye expression.',
   'Compare it to the rounded vowel from a fixed camera. Check that widening the lips has not turned them into a smile.','E ee unrounded viseme lip sync wide mouth'],
  ['open-vowel','Open vowel shape','drop lip mouth teeth roundLips',{drop:89,lip:69,mouth:91,teeth:17},
   'A large jaw drop and separated lips leave a tall dark opening. This gives the open vowel target a different silhouette from a wide, shallow mouth.',
   'Adjust Jaw opening before Lip parting. Follow the chin and the dark space inside the mouth.',
   'The interior is a simplified band without tongue or teeth geometry. This target represents only a visible cue.',
   'Create an open vowel target with a lowered jaw and relaxed lip corners. Preserve the upper face.',
   'Check vertical mouth clearance, chin travel and corner attachment. Confirm the pose differs visibly from a rounded vowel.','ah A open mouth vowel viseme phoneme']
 ]
});
pairs.push(
 ['cheek-breadth','malar-height','Wider cheek or higher peak?','Track the widest contour against the outer eye corner.'],
 ['ear-flare','ear-height','Ear angle or attachment?','Compare the rim against the brow and side of the head.'],
 ['bridge-contour','nasal-tip','Bridge or nose tip?','Use Profile. Follow the outline from the forehead to the tip.'],
 ['lid-crease','lower-lid-line','Above or below the lid?','Inspect where the extra curve sits relative to the opening.'],
 ['pupil-size','gaze-contrast','Dark center or dark surround?','Find the outer edge of the iris before judging pupil size.'],
 ['inner-brow','outer-brow','Which end of the brow lifts?','Compare both endpoints against a level eye line.'],
 ['cupids-bow','lip-balance','Outline or lip mass?','Compare the central notch with the fullness below it.'],
 ['jaw-drop','jaw-shift','Open or slide the jaw?','Inspect the position of the chin relative to the nose.'],
 ['bilabial','labiodental','Closed lips or teeth contact?','Compare the narrow seam and the upper tooth band.'],
 ['rounded-vowel','spread-vowel','Rounded or spread?','Watch how much horizontal space the opening occupies.']
);
const groomBase={...neutralHead,groom:1,hairTone:1,streak:47};
series({
 group:'Hair flow',refs:'hairGroups groomPaper hairPipeline',shot:id=>id==='fringe-flow'?'hair':'crown',
 heading:'How can a few curves describe a hairstyle?',
 note:'Disney’s hair artists describe hierarchical controls that establish the overall shape before subdividing into smaller groups. Proko similarly advises drawing the larger form beneath the strands. Here a few swept tubes describe the main flow on each side of the crown.',
 experiment:'Change Part offset, then keep the part fixed and increase Root lift. Inspect the part from above by dragging the model. Compare a long fringe with a raised root in Ink.',
 base:groomBase,extras:'part partGap fringe quiff hair hairTone streak turn',
 lessons:[
  ['hair-part','Parting and direction','part fringe quiff partGap hair',{part:64},
   'Shifting the starting line makes one sweep longer and the other shorter. That creates an asymmetric flow across the crown.',
   'Follow both front sections from the part to the temples. Reverse Part offset.',
   'The head uses grouped locks over a base cap. The part is a guide line and does not model individual follicles.',
   'Move the part across the crown. Redirect both sets of locks from it while preserving skull size and the exposed brows.',
   'Inspect both temples from above. Confirm the longer sweep changes sides when the part moves.','hair side part middle part directional flow'],
  ['part-line','Part line width','partGap part quiff hair fringe',{partGap:84},
   'Separating the roots on opposite sides leaves a wider seam on top. The ends can still arrive at the same temples.',
   'Compare the narrow strip between the two root groups with the ends near the ear.',
   'The seam is filled by the base hair mass. A close-up of exposed scalp would need a separate skin treatment.',
   'Widen the visible part between the main locks. Keep the existing part direction and end positions.',
   'Inspect the crown from above. Check that the root separation changes without pulling the side ends apart.','hairline part seam roots separation'],
  ['root-lift','Root lift','quiff part fringe hair partGap',{quiff:91,part:-51},
   'Lifting the first bend of the hair away from the head adds height while the tips remain near the temple. The volume is concentrated close to the roots.',
   'Watch the space above the forehead. Compare with changing Hair volume, which also thickens the cap.',
   'A high arch may reveal gaps between the grouped locks and the underlying cap.',
   'Build lift at the roots while retaining the part and the ends of the side locks.',
   'Compare front and profile silhouettes. Check the lifted roots still meet the crown from above.','quiff root volume raised hair sweep'],
  ['fringe-flow','Swept fringe','fringe part quiff hair turn',{fringe:92,part:-63},
   'Lowering the front lock lets it cross more of the forehead. The main hair mass can stay the same height behind it.',
   'Follow the lower edge above the near eyebrow. Reverse the part and inspect the other brow.',
   'The forehead can disappear under a deep fringe. A larger face turn may also hide a brow behind the side lock.',
   'Sweep the front hair down across the forehead. Preserve the crown and leave the important eye region visible.',
   'Inspect the clearance above each brow from two angles. Check the side lock still meets the main mass.','sideswept bangs side fringe forehead']
 ]
});
const loose={...groomBase,groom:2,lockCount:17};
const looseKeys='lockCount lockLength lockRadius tipScale clump layering flyaway coil turns curlStart stagger depthWave hairTone streak turn';
series({
 group:'Grouped locks',refs:'hairGroups groomPaper profileHair clumpHair',shot:'locks',base:loose,
 heading:'Can you change detail without changing the cut?',
 note:'A curve profile specifies how thickness changes along a lock. A clump guide draws several neighboring locks toward one path. This model varies root count, taper and gathering independently. These are illustrated groups of many hairs. Changing the count does not conserve volume.',
 experiment:'Pin a rear view. Reduce Lock count with thickness fixed and inspect the new gaps. Restore it and increase Gather tips. Compare the number of roots with the number of visible ends.',
 extras:looseKeys,
 lessons:[
  ['hair-clumps','Lock grouping','clump lockCount lockRadius tipScale lockLength',{clump:83,tipScale:53},
   'Drawing adjacent tips toward a shared path makes fewer visible groups at the ends. Their roots remain spread around the head.',
   'Compare the spacing near the crown with the spacing near the shoulders. Look for groups of three converging locks.',
   'Exact convergence can cause intersections. A strand groom often preserves smaller variations within each group.',
   'Gather adjacent hair tips around a smaller set of guide curves. Keep the original root locations.',
   'Count the root and tip groups separately. Check where nearby curves touch or pass through one another.','clump hair guide curves gathered tips'],
  ['lock-density','Lock density','lockCount lockRadius clump lockLength tipScale',{lockCount:23,lockRadius:81},
   'Placing more locks around the same arc closes gaps at the crown. Thickening fewer locks leaves a different rhythm at the ends.',
   'Count the dark gaps between locks, then reduce Lock thickness without changing the count.',
   'The number of visible groups is unrelated to the number of real hairs. This control adds geometry and can increase total mass.',
   'Increase the number of grouped locks while retaining the cut length and head shape.',
   'Compare crown coverage and the gaps at the ends. Verify that the new density reads at the final scale.','groom guide density sparse locks full hair'],
  ['hair-taper','Root-to-tip taper','tipScale lockRadius lockLength lockCount clump',{tipScale:14,lockRadius:129,lockCount:12},
   'Narrowing toward the end changes a blunt shape into a pointed one. The thickness at the root can remain fixed.',
   'Compare the start and end of the same outer lock. Toggle Ink to examine only its silhouette.',
   'Very thin ends can disappear at distance. A real groom also varies the taper between strands.',
   'Taper the hair locks toward their tips. Retain the root thickness, count and guide paths.',
   'Check the base width and tip readability in both portrait and full-body views.','tapered hair thin tips root thickness'],
  ['hair-layers','Layered ends','layering lockLength lockCount tipScale lockRadius',{layering:81,lockLength:117},
   'Shorter neighboring locks reveal sections of longer ones. An uneven lower edge can make layers apparent even when the crown stays smooth.',
   'Watch which tips stop near the ears and which continue toward the shoulders.',
   'The lengths follow a repeatable pattern. It illustrates offset ends without reproducing a particular cutting technique.',
   'Stagger the lock lengths around the same head. Keep the longest guide and root positions fixed.',
   'Check the lower outline from the back and side. Preserve a clear overall shape instead of equally spaced steps.','layered haircut uneven hair length ends']
 ]
});
series({
 group:'Waves and curls',refs:'curlHair frizzHair groomPaper',shot:'locks',
 heading:'Does the lock move sideways or around a guide?',
 note:'Blender’s Curl Hair Curves documentation separates radius, frequency, start and phase. A coil here moves in two perpendicular directions around a downward guide. Reducing the depth component flattens it into a wave. The vertical extent stays fixed, so adding turns can use a longer curve.',
 experiment:'Set Wave depth to zero and inspect from behind. Raise it to 100% and orbit to the side. Count turns at a fixed radius, then change only Curl start. Watch how the pattern compresses into the remaining length.',
 base:{...loose,lockCount:13,lockLength:117,lockRadius:72,coil:67,turns:3},extras:looseKeys,
 lessons:[
  ['curl-radius','Curl radius','coil turns depthWave lockLength lockRadius',{coil:96},
   'A larger radius carries each lock farther from its guide. The number of turns can remain fixed while the outer silhouette widens.',
   'Compare the outer edge with the same number of tighter loops. Orbit behind the head.',
   'Keeping height and turn count fixed changes the actual length along the curve. Curled hair can shorten visibly in other models.',
   'Increase curl radius while preserving the number of turns and overall drop.',
   'Check the lateral envelope and count the loops. Inspect nearby locks for intersections.','wide loose curls radius coil amplitude'],
  ['curl-frequency','Curl frequency','turns coil lockLength curlStart depthWave',{turns:5,coil:52,lockRadius:64},
   'More turns in the same drop place successive loops closer together. This changes their spacing independently of the radius.',
   'Hold a single outer lock in view. Count the turns between the crown and the lowest tip.',
   'Thick locks can merge when the spacing becomes small. Thin the locks or extend their drop to separate the loops.',
   'Increase the number of curls per lock. Preserve the radius and visible length.',
   'Count complete turns on a clear guide. Compare spacing and check the smallest readable scale.','tight curls more loops per length frequency'],
  ['wave-depth','Wave versus coil','depthWave turns coil lockCount stagger',{depthWave:0,turns:2,coil:79},
   'A flat wave bends to each side. Adding depth makes the lock circle its guide, so the curl is visible from additional directions.',
   'Change Wave depth from zero to 100%. Follow one lock while orbiting through a quarter turn.',
   'A coil can project to a simple wave from one angle. The surrounding locks may obscure the distinction.',
   'Turn a planar wave into a three-dimensional coil. Keep the side-to-side amplitude and count.',
   'Compare two perpendicular views of an outer lock. Check the change in depth against the original lateral motion.','wavy hair planar sine helix spiral curl'],
  ['curl-onset','Curl onset','curlStart turns coil lockLength depthWave',{curlStart:47,turns:2},
   'Starting the curl partway down keeps a straighter region at the root. The remaining length carries all the turns.',
   'Look for the first bend. Move the start toward the tip and compare the loop spacing below it.',
   'Pushing the start too close to the end can pack the curls together. This model maintains the selected turn count.',
   'Keep a longer straight section at the roots before the curls begin. Preserve the drop and curl radius.',
   'Check the first curved section on two locks. Verify the ends still have visible space between turns.','straight roots curly ends hair start'],
  ['curl-phase','Curl phase variation','stagger coil turns depthWave lockCount',{stagger:91,turns:2},
   'Offsetting where each lock begins its spiral breaks up synchronized waves. The radius and turn count can stay identical.',
   'Set Curl phase variation to zero. Look for repeated horizontal bands, then introduce the offsets.',
   'Very large offsets can create unwanted crossings. Each angle is deterministic here so the comparison stays repeatable.',
   'Stagger neighboring curl phases while retaining the overall curl size and count.',
   'Compare the alignment of crests across adjacent locks. Confirm the cycle count remains constant.','repeated curls too uniform stagger random starting angles'],
  ['flyaway-hair','Flyaway hairs','flyaway lockCount lockRadius tipScale coil',{flyaway:95,turns:2,coil:24,hairTone:3},
   'Thin secondary curves separate from the main locks toward the ends. They soften the outer edge without requiring another large mass.',
   'Inspect the outline against the background. Reduce Flyaway amount and compare the same tip clusters.',
   'Fine lines can shimmer in motion or vanish at a distance. The offsets here follow fixed waves and have no wind simulation.',
   'Add sparse flyaway curves around the main masses. Preserve the overall silhouette and hairstyle.',
   'Check the edge in close view and at delivery size. Verify that secondary strands do not obscure the face.','frizz stray hairs flyaways texture detail']
 ]
});
const tied={...groomBase,groom:3,hairTone:0,streak:72,braidPitch:2,tipScale:43};
const tiedKeys='groom tieHigh tieSide stream braidPitch lockLength braidWidth tipScale hairTone streak turn';
series({
 group:'Ties and braids',refs:'groomPaper hairPipeline hairGroups',shot:'rear',base:tied,extras:tiedKeys,
 heading:'Where is the hair attached?',
 note:'A guide can locate the root of a group and control its overall sweep. These locks share a colored tie. The tie moves the entire bundle, while a separate curved offset moves the ends more than the roots. All shapes are posed in head space.',
 experiment:'Use Back. Pin the ponytail, move Tie offset toward one side, then restore it. Change Tail sweep in the same direction. Compare the tie locations before inspecting the ends.',
 lessons:[
  ['ponytail-anchor','Ponytail attachment','tieHigh tieSide lockLength stream braidWidth',{tieHigh:81},
   'Moving the tie raises the whole bundle relative to the neck. The ends move even if the free length stays constant.',
   'Watch the orange tie against the ear level. Check the lowest point of the tail against the collar.',
   'The hair is gathered by a simplified root volume. An actual groom would redirect the strands approaching the tie.',
   'Raise the ponytail anchor while keeping its free length and width. Attach it to the same head surface.',
   'Compare the anchor and ends against the ears in profile. Verify the root still meets the hair mass.','high ponytail low pony tail base hair tie'],
  ['tail-sweep','Ponytail sweep','stream tieSide tieHigh lockLength tipScale',{stream:82},
   'A curved sweep moves the ends more than the root. Relocating the tie instead shifts the entire bundle sideways.',
   'Choose Back. Compare the stationary tie with the displaced tip. Reverse the sweep.',
   'A static curve can suggest movement but cannot show lag, collision or changes in velocity.',
   'Sweep the loose tail to one side while fixing the tie. Maintain the character’s head angle.',
   'Check the anchor stays on the same spot. Inspect the curve beside the shoulder for clipping.','windblown hair directional hair silhouette'],
  ['tail-taper','Ponytail taper','tipScale braidWidth lockLength stream tieHigh',{tipScale:18,braidWidth:128,stream:27},
   'Narrowing the entire bundle draws its outer curves together at the tip. This changes the large silhouette even when individual strands disappear.',
   'Use Ink. Compare a broad end with a sharply tapering one while holding the tie still.',
   'A fine point can disappear against a dark background. Check the tail at full-body size.',
   'Taper the tied bundle without shrinking the anchor or reducing the free length.',
   'Inspect the outer edges from behind. Confirm the endpoint remains readable when the figure is small.','pointed ponytail tapered hair bundle']
 ]
});
series({
 group:'Ties and braids',refs:'braidHair groomPaper curlHair',shot:'rear',
 base:{...tied,tipScale:56,hairTone:1,streak:91,stream:25},extras:tiedKeys,
 heading:'What separates a twist from a plait?',
 note:'Blender groups hair around guides and exposes a braid radius and frequency. The twist here uses two paths on opposite sides of a helix. The plait uses three side-to-side paths with a second oscillation in depth to alternate the crossings. This is a geometric illustration with no strand contact solver.',
 experiment:'Keep the same tie, length and sweep. Switch between Twist and Braid. Follow the brighter lock through the crossings from Back, then orbit slightly to see how the depth changes.',
 lessons:[
  ['two-strand-twist','Two-strand twist','groom braidPitch braidWidth stream tipScale',{groom:4},
   'Two sections wind around the same centerline. When one runs down the near side the other passes behind it.',
   'Trace the highlighted section through a full revolution. Compare with Braid in Hair arrangement.',
   'Tightly packed turns can merge. These tubes can touch or overlap rather than deforming under pressure.',
   'Twist two hair groups about the same guide. Keep the tie, drop and tail sweep fixed.',
   'Follow both groups around a full cycle and verify that their positions stay opposite.','rope twist twisted ponytail hair helix'],
  ['three-strand-braid','Three-strand braid','groom braidPitch braidWidth stream tipScale',{groom:5},
   'Three sections take turns crossing the middle. Alternating depth lets the eye follow one section over and then under its neighbors.',
   'Choose Back and follow the brighter section through two crossings. Compare with Twist.',
   'A flat drawing can hide the over-under order. Very small radii or many turns can make the groups merge.',
   'Build a three-section plait. Preserve the attachment and the main sweep, and alternate the crossing order.',
   'Inspect the sequence from behind and at a slight angle. Trace one section across two neighboring crossings.','plait braided hair strands weave'],
  ['braid-spacing','Braid spacing','braidPitch braidWidth lockLength tipScale stream',{groom:5,braidPitch:4,braidWidth:82,lockLength:117},
   'Packing more repetitions into a fixed drop makes each crossing shorter. Increasing the drop spreads them apart again.',
   'Change Weave turns from two to four while holding Lock length. Then extend the bundle.',
   'The control counts cycles along the guide. It does not measure tension or hair length consumed by each crossing.',
   'Adjust the spacing of a plait along the same guide. Preserve the tie location and the width at its base.',
   'Count complete repeats between tie and end. Compare their spacing against the same guide length.','tight braid frequency pitch crossings']
 ]
});
series({
 group:'Facial hair',refs:'beardStudy hairGroups groomPaper',shot:'cheek',
 base:{...neutralHead,beard:62,moustache:73,streak:25,neck:118},
 extras:'beard beardSpan beardTaper beardY moustache mustWidth mustTurn hairTone streak jaw chin turn',
 heading:'Which part of the face does the hair replace?',
 note:'A portrait artist can block the beard and head as one contour before describing individual hairs. These examples add shaped masses over the same jaw. A separate pair of guide curves controls the moustache. Check the jaw without facial hair before changing the underlying face.',
 experiment:'Set Beard length and Moustache weight to zero and pin the head. Restore the beard first, then the moustache. Compare the jaw outline and visible lip at each stage.',
 lessons:[
  ['beard-silhouette','Beard silhouette','beard beardTaper beardSpan chin turn',{beard:96,beardTaper:26},
   'A beard extends the lower contour beyond the chin. A narrow tip can suggest a longer face without moving any jaw landmarks.',
   'Use Ink. Set Beard length to zero, then restore it and compare the chin with the collar.',
   'The collar or chest can intersect a long beard. The model omits soft contact between those surfaces.',
   'Extend facial hair into a tapered silhouette. Preserve the underlying chin, neck and jaw proportions.',
   'Hide the beard to confirm the jaw is unchanged. Check the tip against the collar at two head angles.','beard shape long pointed beard jawline'],
  ['beard-coverage','Cheek line and beard width','beardY beardSpan beardTaper beard turn',{beardY:87,beardSpan:113,beardTaper:78},
   'Raising the side growth joins the lower face to the area beside the ears. Broadening the lower mass changes how much of the jaw remains visible.',
   'Follow the upper cheek edge toward the ear and compare it with the lower beard outline.',
   'A real hairline varies in density and direction. The smooth groups illustrate coverage only.',
   'Adjust the side growth and beard width while retaining the beard length and facial structure.',
   'Check the cheek boundary at three quarters. Verify both side groups meet the lower mass.','beard sideburn cheek shape broad square'],
  ['moustache','Moustache sweep','mustTurn mustWidth moustache smile turn',{beard:0,moustache:105,mustTurn:77,mustWidth:117},
   'Sweeping the tips upward changes the shape beside the mouth without moving its corners. A longer moustache can hide part of the lip contour.',
   'Observe the ends next to the mouth. Restore the sweep to zero and change the smile separately.',
   'Graphical hair can obscure lip poses. Check speech shapes independently when the character speaks.',
   'Turn up the moustache tips while keeping the mouth neutral and the center attached below the nose.',
   'Verify the lip corners do not move. Check the tips against the face from the side.','mustache curled ends handlebar facial hair']
 ]
});
pairs.push(
 ['root-lift','fringe-flow','Lift or lower the front lock?','Compare the height above the crown and the exposed forehead.'],
 ['lock-density','hair-clumps','Many roots or grouped ends?','Compare root spacing with tip convergence.'],
 ['wave-depth','curl-radius','Wave or coil?','Orbit to a second angle and watch the depth of a single lock.'],
 ['ponytail-anchor','tail-sweep','Move the tie or the tail?','Track the root against the ear before inspecting the tip.'],
 ['two-strand-twist','three-strand-braid','Twist or braid?','Follow the brighter lock over two crossings.'],
 ['beard-silhouette','beard-coverage','Length or coverage?','Look at the jaw edge and the beard tip separately.']
);
// The following studies annotate measured points from the same baked mesh.
// Camera guides refer to projections, never to a center of mass.
const measureBase={...stripped,head:100,nod:0,turn:0,tilt:0,bend:3,offset:0};
series({
 group:'Drawing checks',refs:'plumb relative proportions landmarks',shot:'measure',
 base:measureBase,extras:'shift lean roll ruler height leg shoulder hip stance shrug',
 heading:'How can I check a proportion before changing the drawing?',
 note:'A comparative measurement expresses one distance in units of another. A plumb line compares horizontal positions. The ruler divides the posed skull height above the floor by one crown-to-chin length, excluding hair. The dashed plumbs start at the projected face and buckle centers. Neither method calculates balance.',
 experiment:'Press Home on the model. Change Measurement to Half heads and compare the belt with the nearest mark. Switch to Plumb lines, shift the hips, then tilt the torso back. Keep the camera still until you have compared the two lines.',
 lessons:[
  ['head-ruler','Head-length ruler','ruler head chin leg height',{ruler:1},
   'Repeating one head length down the figure lets you check where a landmark falls. Shrinking just the head fits more units into almost the same height.',
   'Read the count beside the crown. With Half heads on, check the belt and knees against the small ticks.',
   'A bent pose shortens the standing height. A raised hairstyle extends above zero. The count describes this pose and establishes no ideal for real people.',
   'Overlay a removable ruler in units from skull crown to chin. Keep the original pose, camera and hair.',
   'Confirm zero starts at the skull under the hair and compare the belt and knee positions before and after the edit.','figure drawing divisions measure heads tall proportions chart'],
  ['plumb-line','Plumb lines','ruler shift lean stance roll',{ruler:3,shift:28,roll:7,lean:-12},
   'Dropping verticals through two landmarks makes a sideways offset visible against the boots. A hip shift moves the belt. Torso tilt moves the face farther than the belt.',
   'Compare the head and belt lines where they pass the ground. Orbit to Profile to inspect a different axis.',
   'A plumb line only records alignment from this camera. Even perfectly stacked landmarks cannot establish how weight is distributed.',
   'Check the buckle and face with two temporary plumb lines. Adjust torso tilt without sliding either boot.',
   'Compare the two projected lines against the inner boot edges in Front. Repeat from Profile before removing the guides.','vertical alignment face over foot sighting gravity line'],
  ['landmark-levels','Landmark levels','ruler bend shrug height leg',{ruler:4,bend:32,shrug:55},
   'Horizontal guides separate the spaces above and below the shoulders and hips. Bending the knees shortens the visible lower span without shortening the legs.',
   'Track the gap between the hip guide and the floor. Then change Torso length and compare the gap between shoulders and hips.',
   'The shoulder guide passes through the midpoint of the two sockets. It hides their individual slopes. Compare with the torso joint overlay for tilt.',
   'Mark the eye line and the shoulder and hip midpoints of the bent pose. Keep their spacing above the hips while lowering the stance.',
   'Check the hips move closer to the floor without compressing the rib cage. Verify both boots stay down.','horizontal comparison line sight size body landmarks']
 ]
});
series({
 group:'Drawing checks',refs:'rig upper lower gesture structure',shot:'measure',
 base:measureBase,extras:'trace twist roll shrug splay bend stance',
 heading:'Which joint actually moved under the clothes?',
 note:'A linked model places the elbow relative to the shoulder and the wrist relative to the elbow. This drawing overlays the actual attachment points on the finished courier. The leg uses a different construction, solving for a knee between a hip and a planted ankle. The lines show connections, including those hidden by clothing.',
 experiment:'Set Joint overlay to All. Change the angle above an elbow, then bend the elbow alone. Compare which dots moved. On a bent leg, change Knee swivel and check that the ankle stays on its target.',
 lessons:[
  ['torso-trace','Shoulder and hip axes','trace roll lean shrug twist',{trace:1,roll:-9,lean:12,shrug:77,twist:17},
   'A slant between the shoulder sockets can come from leaning the whole torso or lifting one shoulder. A second line through the hips reveals what moved together.',
   'Look for the two short crossbars. Set Single shoulder lift to zero, then adjust Torso tilt.',
   'Straight links skip the curves of the spine. A deep turn can foreshorten a crossbar until its angle is hard to read.',
   'Draw the shoulder and hip axes through their pivot centers. Lift one shoulder while keeping the pelvis and opposite shoulder still.',
   'Compare both endpoints and the head center in a front view. Inspect a second angle before hiding the lines.','action skeleton stick figure ribcage alignment cross contour'],
  ['arm-trace','Arm chain overlay','trace raise flex spin splay',{trace:2,raise:55,flex:62,splay:28,spin:14},
   'Rotating the upper arm around its long axis sends a bent forearm along a new path. Tracing the joints separates that change from widening the upper sleeve.',
   'Choose Three-quarter. Watch the elbow and wrist dots while rotating the upper arm. Then change Elbow flexion.',
   'The overlay draws even the far arm through the body. Turn it off to check which joints and negative spaces would really be visible.',
   'Plot the shoulder, elbow, wrist and palm over the reaching pose. Redirect the forearm by rotating the upper arm while preserving the reach lengths.',
   'Check the elbow stays in place during the axial rotation. Inspect the visible sleeve edge with the overlay off.','joint markers reaching elbow tracking forearm diagram'],
  ['leg-trace','Planted leg overlay','trace bend pole travel stance',{trace:3,bend:35,pole:18,travel:29,stance:133},
   'With the hip and ankle fixed, a bent knee can move around the line joining them. The shin and thigh change direction while their lengths stay constant.',
   'Follow one line from the hip to the boot. Turn Knee swivel, then narrow the stance and compare the ankle dots.',
   'A straight leg has almost no swivel arc. The solver preserves lengths but allows unconvincing leg twists and leg intersections.',
   'Overlay both leg chains while redirecting the knees. Hold the boots on the floor and preserve the thigh and shin lengths.',
   'Compare hip and ankle dots before and after the swivel. Orbit to check the legs clear each other.','inverse kinematics planted feet debug skeleton knee pole vector']
 ]
});
pairs.push(
 ['head-ruler','plumb-line','Measure length or alignment?','Compare the repeated vertical unit with the projected face and buckle positions.'],
 ['landmark-levels','torso-trace','Check height or tilt?','Compare the midpoint guide and the line between the two sockets.'],
 ['arm-trace','leg-trace','Free wrist or planted ankle?','Follow the moving endpoint in the arm, then inspect the fixed endpoint on the leg.']
);
series({
 group:'Model sheets',refs:'models constructionSheet ortho multiView',
 shot:id=>id,base:{...measureBase,sheetAngle:90},
 heading:'How can three views stay on model?',
 note:'A turnaround shows the same design from several directions. Toon Boom uses these sheets to communicate volumes and details across a team. These panels render one shared mesh with an orthographic camera, so distance from the lens does not change size. The degree labels refer to the camera around the body. Features on a curved surface still shift or disappear as it turns.',
 experiment:'Press Home on any sheet. Change Angle step, then drag to rotate all views together. At a 90° step on the full figure, inspect the pack at the side and the straps from behind. Choose a close-up and return with Sheet.',
 lessons:[
  ['turnaround','Character turnaround','sheetAngle levels splay pack tail',{levels:4,splay:12,pack:115,tail:89,gear:1,hat:2},
   'Front, profile and back reveal details hidden in any one view. Matching eye, shoulder and hip heights makes it easier to follow a feature around the body.',
   'Follow the pack from a narrow edge in front to its depth in profile and its full width behind. Change the step from 90° to 45°.',
   'A rigid rotation keeps all lengths consistent automatically. A drawn turnaround still needs a check for drifting seams, missing attachments and switched sides.',
   'Produce front, side and rear views at one orthographic scale. Keep the pose and align the eye line, shoulder midpoint and hip midpoint.',
   'Track the strap connections and the side of the scarf in all three views. Confirm the feet share one baseline.','model sheet front side back character reference rotation turntable'],
  ['face-turns','Head turnaround','sheetAngle nose jaw chin ear',{...neutralHead,levels:1,sheetAngle:65,nose:123,chin:114},
   'A face can keep the same construction while a turn changes its visible widths. Projecting features such as the nose become easier to judge near profile.',
   'Compare the two outer nose contours with the straight-on face. Try 45° and 90° without changing the jaw.',
   'The head stays at a fixed expression. Eyebrows, hair and mouth shapes may need their own sheets for acting or deformation.',
   'Show the same head from the front and two matching oblique angles. Keep the eyes level and preserve the skull and jaw dimensions.',
   'Verify the nose projects consistently in both profiles. Check the near and far cheeks change visible width as the head turns.','portrait sheet face reference angles side view head rotation'],
  ['hand-turns','Hand turnaround','sheetAngle fan curl rotate opposition',{...digitStudy,flex:24,fan:14,splay:37,rotate:64,sheetAngle:58,opposition:41},
   'A finger can hide behind a neighbor from one side. Rotating a fixed glove shows whether a missing finger is occluded or the pose actually needs more spread.',
   'Find the thumb in all three panels. Compare the finger gaps as you change Angle step. Keep the curl fixed for the first pass.',
   'This glove has simplified joints and no contact solver. Overlaps in a single view do not tell you whether the fingers intersect in depth.',
   'Create three orthographic views of one held hand pose. Preserve the wrist angle and finger lengths while checking the thumb clearance.',
   'Follow every fingertip across the panels. Orbit past the edge view to separate occlusion from an actual collision.','hand model sheet glove silhouette palm dorsal view finger overlap']
 ]
});
series({
 group:'Model sheets',refs:'models constructionSheet proportions ortho',shot:'lineup',base:measureBase,extras:'height hip foot',
 heading:'Does the character need new proportions or just a different scale?',
 note:'A size lineup compares characters with the same ground and camera. This controlled example repeats the same courier at three uniform scales. The percentages multiply every length, so all three figures keep the same proportions. Each dashed guide refers to its own figure.',
 experiment:'Adjust Size difference and compare the eye levels. Leave the difference fixed, then change Head scale. Compare how much of each figure the face occupies.',
 lessons:[
  ['lineup','Size lineup','lineGap levels head leg shoulder',{lineGap:17,levels:2},
   'On a common ground line the shoulder heights immediately reveal a size difference. Scaling the whole courier leaves its head-to-body ratio unchanged.',
   'Check the soles first. Compare the rising shoulder levels to the matching jacket and boot proportions.',
   'The panels show relative sizes. They give no real-world heights without a calibrated reference, and a lineup of clones cannot test cast recognition.',
   'Place the same character at three uniform scales along one baseline. Preserve the pose, proportions and camera across the lineup.',
   'Check all soles touch the line and compare the head-to-height ratio on the smallest and largest figures.','character scale chart height comparison cast size reference']
 ]
});
series({
 group:'Model sheets',refs:'models acting pose emotionStudy',shot:id=>id,
 heading:'Can I keep identity and costume fixed while changing a pose?',
 note:'Expression and pose sheets show a design acting in several ways. Here the left panel holds a rest pose, the right uses the controls and the middle blends selected control values. The fraction describes an interpolation of settings. It measures neither elapsed time nor emotional intensity.',
 experiment:'Push Middle pose to 0% and 100% to match each endpoint. Set it near the middle and inspect the overlaps. Use Ink on the full-body sheet, then switch it off before checking the face.',
 lessons:[
  ['expressions','Expression sheet','poseMix smile drop cheekRaise brow',{...neutralHead,brow:11,smile:88,drop:46,cheekRaise:63,high:15,poseMix:50,eyes:100,jaw:100,lid:94,gaze:0},
   'Holding the face and camera still makes a lifted cheek easier to distinguish from an opening jaw. A middle pose exposes where the lower lids and mouth start to crowd each other.',
   'Follow the cheek below the same eye in all panels. Change the jaw opening while leaving Mouth curvature fixed.',
   'Blending slider values can produce awkward intermediate expressions. The pose alone cannot tell you what this person feels.',
   'Build an expression sheet from rest through a middle pose to an open smile. Keep skull width, eye spacing, hairstyle and camera fixed.',
   'Match the middle panel to each endpoint in turn. At an intermediate pose inspect the cheeks, lower lids and visible mouth opening.','face acting sheet expression blend character consistency pose reference'],
  ['actions','Action pose sheet','poseMix raise flex splay lean',{...stripped,raise:66,splay:24,lean:11,flex:74,shift:23,tilt:-6,poseMix:44,twist:17,offset:8,bend:17},
   'The raised arm may clear the face in the final pose but merge with the chest in between. Comparing three held poses makes that hidden overlap easier to catch.',
   'Adjust Middle pose and watch the space between the moving glove and torso. Rotate all three figures together.',
   'Three poses do not establish timing or describe a continuous hand path. Check other in-between poses before approving the design for motion.',
   'Show rest, reach and a raised-hand pose on one sheet. Preserve the courier’s proportions, costume and camera while keeping the hand visible.',
   'Inspect the elbow and glove in silhouette at several middle settings. Rotate to check the wrist stays outside the torso.','pose lineup gesture reference pose progression breakdown staging']
 ]
});
pairs.push(
 ['turnaround','lineup','Change angle or scale?','Check whether the shoulder levels stay aligned while the outline changes.'],
 ['face-turns','expressions','Turn the face or move its features?','Track the ears and the corners of the mouth across all three panels.'],
 ['hand-turns','actions','Check finger overlap or arm staging?','Start with the individual glove, then check it against the torso.']
);
series({
 group:'Readability checks',refs:'clarity symbol accessible',shot:id=>id==='thumbnails'?'thumbnails':'torso',base:stripped,
 heading:'Can I tell who it is when color or detail disappears?',
 note:'Riot describes a recognizable silhouette as one cue for identification. Apple and Game Accessibility Guidelines recommend a second cue for information conveyed by color. The scales below are relative image sizes. Check the actual game camera and screen before relying on any mark.',
 experiment:'Pin the character. Try two different chest marks at the same color. Choose Gray values, then check whether the shapes still separate. Test the outline at the smallest scale with Ink.',
 lessons:[
  ['thumbnails','Thumbnail test','smallest tail pad hat splay',{smallest:23,tail:138,pad:107,hat:2,splay:12},
   'Small interior details vanish before a large break in the outline. Three sizes let you check whether the scarf or shoulder still identifies this character.',
   'Look at the smallest figure first. Remove the scarf, then compare the shoulders. Use Ink to hide the interior.',
   'The percentages compare sizes on this sheet. Browser scaling and the actual play camera affect the result.',
   'Keep the pose fixed and test the silhouette at three image sizes. Preserve a clear gap around the scarf.',
   'Check the defining feature survives at gameplay size from both front and side.','character icon recognizability distance thumbnail silhouette'],
  ['team-mark','Shape and color cues','emblem sizeMark inkMark palette twist',{emblem:2,inkMark:1,palette:4,sizeMark:109},
   'A chevron and a disc can distinguish two roles even when their colors look alike. Making the mark larger leaves more room for the gaps between strokes.',
   'Pin the chevron. Change only the shape, then compare the two marks in Gray values.',
   'A front badge disappears from behind. Grayscale cannot predict how every viewer perceives color.',
   'Pair each role color with a distinct chest symbol while preserving the original uniform.',
   'Check the marks at game size without hue. Add a second visible cue for views where the chest is hidden.','faction badge team identifier colorblind accessibility']
 ]
});
series({
 group:'Readability checks',refs:'rim materials illuminate look',base:{...stripped,hat:3,tail:99},
 extras:'lighting backdrop edgeGlow edgeFocus keyAngle fillPower palette trim',
 heading:'Is the color painted on or created by light?',
 note:'A basic unlit material shows the assigned colors without a lighting calculation. The studio view adds lights and an optional warm accent on surfaces viewed edge-on. The accent illustrates a rim lighting principle from Valve with a simplified angle calculation.',
 experiment:'Pin the shaded view, change Light response to Unlit and compare the jacket. Return to Studio. Use the Night backdrop and adjust Rim light, then narrow the highlight with Rim falloff.',
 lessons:[
  ['unlit-color','Unlit color check','lighting palette backdrop trim collar',{lighting:1,palette:2,trim:119},
   'Turning off shading reveals which color boundaries belong to the design itself. A shadow that separated two forms in the studio can disappear.',
   'Compare the scarf and collar edge against the jacket with Studio and Unlit.',
   'Flat color hides surface orientation. Inspect the shaded model again before judging its volume.',
   'Show the same character with and without lighting. Preserve its geometry, camera and assigned colors.',
   'Verify the major color groups stay distinct without highlights. Restore the scene lights and check again.','albedo flat local color lighting check'],
  ['rim-separation','Rim separation','edgeGlow edgeFocus backdrop keyAngle fillPower',{edgeGlow:83,edgeFocus:4,backdrop:5,fillPower:27,pad:112},
   'A bright edge can separate a dark sleeve from a dark background. A steeper falloff concentrates that accent near the contour.',
   'Check the brim and outside of the shoulder. Drop Rim light to zero, then compare two backgrounds.',
   'This accent responds to the viewing angle. It also lights interior edges and can distract from the face.',
   'Add a restrained warm rim to separate the shoulder from the dark scene. Preserve the underlying jacket color.',
   'Orbit the figure and compare the sleeve against light and dark backgrounds. Check that internal edges stay quiet.','grazing angle rim glow edge readability']
 ]
});
pairs.push(
 ['team-mark','thumbnails','Does the mark survive at a distance?','Compare an interior cue with a feature on the contour.'],
 ['unlit-color','rim-separation','Local color or light?','Compare the jacket boundary without shading and with a rim.']
);
// Bake a connected set of local transforms into one indexed, vertex-colored mesh.
const {sin,cos,sqrt,acos,atan2,PI}=Math;
const bone=(p,x,y,z,rx=0,ry=0,rz=0)=>{
 const link=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx*rad,ry*rad,rz*rad,'YXZ')).setPosition(x,y,z).premultiply(p);
 if(p.surface)link.surface=p.surface;
 return link;
};
const palette=[
 [0x16625e,0x203347,0xff9832,0xf6d589,0x854529],
 [0x355d90,0x192644,0xf65332,0xfaeaca,0x733e32],
 [0xa33f28,0x362b3b,0x95dce0,0xffdf8f,0x643726],
 [0xe8c98c,0x194643,0x2d8464,0xffc859,0x7d4630],
 [0x603657,0x222443,0xe6bc37,0xf3eecc,0x733d36]
];
function model(options){
 const o={...baseModel,...options};
 const pos=[],col=[],idx=[],cache=new Map(),tmp=new T.Vector3(),root=new T.Matrix4();
 const simple=o.finish===4;
 const point=(m,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m);
 const [coat,trouser,scarf,light,leather]=palette[o.palette];
 const hair=[0x311f2b,0x652817,0xa55524,0x969185,0x111222][o.hairTone];
 const streak=[0x80544a,0xd3652c,0xf5c762,0xfff6dc,0x475576][o.hairTone];
 const lock=o.groom||o.beard?new T.Color(hair).lerp(new T.Color(streak),o.streak/100).getHex():0x543039;
 const sole=0x2a2330,brass=0xe6a348,lining=0x283342;
 const skin=[0x794133,0xbc6c4a,0xd18c59,0xf2ab7b,0xf2b197][o.skin],lip=0x762d37;
 const tone=c=>{
   if(!cache.has(c)){
     const color=new T.Color(o.finish===3?0xe9c9a7:c);
     if(o.finish===2)color.setScalar(color.r*.2126+color.g*.7152+color.b*.0722);
     cache.set(c,color);
   }
   return cache.get(c);
 };
 const P=k=>o[k]/100;
 function vertex(p,x,y,z,c){
   tmp.set(x,y,z).applyMatrix4(p);
   if(p.surface)p.surface(tmp);
   pos.push(tmp.x,tmp.y,tmp.z);col.push(c.r,c.g,c.b);
 }
 // Ring descriptions run from bottom to top. A signed power controls squareness.
 function loft(p,c,rows,power=1,n=14){
   const base=pos.length/3,shade=tone(c),shape=x=>power===1?x:Math.sign(x)*Math.abs(x)**power;
   for(let j=0;j<rows.length;j++){
     const [y,w,d,z=0,x=0]=rows[j];
     for(let i=0;i<n;i++){
       const a=2*PI*i/n;
       vertex(p,x+w*shape(sin(a)),y,z+d*shape(cos(a)),shade);
       const u=base+j*n+i,v=base+j*n+(i+1)%n;
       if(j)idx.push(u-n,v-n,u,v-n,v,u);
       // A fan anchored at the ring center gives all rim vertices the same
       // number of cap faces. A rim anchor caused a dark seam down the chin.
       const end=base+rows.length*n;
       if(!j)idx.push(end,v,u);
       if(j===rows.length-1)idx.push(end+1,u,v);
     }
   }
   for(const [y,,,z=0,x=0] of [rows[0],rows.at(-1)])vertex(p,x,y,z,shade);
 }
 function ball(p,c,x,y,z,w,h,d,angle=0,n=12){
   const rows=[];
   for(let j=-4;j<=4;j++){
     const a=j*PI/8;
     rows.push([h*sin(a),w*cos(a),d*cos(a)]);
   }
   loft(bone(p,x,y,z,0,0,angle),c,rows,1,n);
 }
 function box(p,c,x,y,z,w,h,d,angle=0){
   loft(bone(p,x,y,z,0,0,angle),c,[[-h,w*.89,d*.9],[-h*.86,w,d],[h*.86,w,d],[h,w*.89,d*.9]],.23,12);
 }
 function cord(p,c,path,r){
   for(let i=1;i<path.length;i++){
     const [x,y,z]=path[i-1],[a,b,d]=path[i],v=new T.Vector3(a-x,b-y,d-z);
     const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())).setPosition(x,y,z).premultiply(p);
     if(p.surface)m.surface=p.surface;
     loft(m,c,[[-r*.32,r,r],[v.length()+r*.32,r,r]],1,8);
   }
 }
 const tw=P('waist')*.47,hp=P('hip')*.55,sb=P('shoulder')*.74,dp=P('chest')*.4;
 const span=P('stance')*.57,drift=span*P('shift'),leg=P('leg')*2.52,upper=leg*P('thigh'),lower=leg-upper;
 // A boot pivots around the foremost or rearmost point of its bottom ring.
 // The ankle target follows that pivot. Solve one common pelvis elevation
 // which fits both reaches, including the lateral shift and belt tilt.
 const roll=o.roll*rad,stride=P('stride'),jointX=hp*.56*cos(roll),jointY=hp*.56*sin(roll);
 const reach2=upper*upper+lower*lower+2*upper*lower*cos(o.bend*rad);
 const shoe=P('foot'),forward=.44*P('travel');
 const feet=[-1,1].map(s=>{
   const angle=s>0?o.rock:0,pivot=(angle>0?.57:-.23)*shoe;
   const soleAt=bone(root,s*span,0,s*stride,0,s*o.toe);
   const boot=angle?bone(bone(soleAt,0,0,pivot,angle),0,.36,-pivot):bone(soleAt,0,.36,0);
   const ankle=point(boot),dx=ankle.x-s*jointX-drift,dz=ankle.z-forward;
   const maxHeight=ankle.y+sqrt(Math.max(0,reach2-dx**2-dz**2))-s*jointY;
   return {s,boot,ankle,dx,dz,maxHeight,contact:point(soleAt,0,0,angle?pivot:.17*shoe)};
 });
 const H=Math.min(...feet.map(f=>f.maxHeight)),L=P('height')*1.73,N=.38*P('neck'),hs=P('head');
 const pelvis=bone(root,drift,H,forward,0,0,o.roll);
 const base=bone(pelvis,0,.2,0,o.hinge,o.twist,o.lean);
 const hinge=L*.45,thorax=bone(base,0,hinge,0,o.curve),top=bone(thorax,0,L-hinge,0);
 const head=bone(top,0,N+.31*hs,N*P('jut'),o.nod,o.turn,o.tilt).scale(new T.Vector3(hs*P('width'),hs,hs));
 const headAt=point(head,0,.21,0),torsoAt=point(thorax,0,L*.18,0);
 const eyesAt=point(head,0,.236,.361),mouthAt=point(head,0,-.077,.397);
 const shoulderY=s=>.22*P('slope')+(s>0?.23*P('shrug'):0);
 const shoulderZ=.24*P('glide');
 const body=base.clone(),undo=base.clone().invert();
 // Warp only the cloth, seams and equipment around the same landmarks.
 // Hands, head and arms keep rigid local transforms on the upper block.
 if(o.slope||o.shrug||o.glide||o.curve||o.abdomen!==100||o.seat!==100||o.ribs!==100){
   body.surface=v=>{
     v.applyMatrix4(undo);
     const blend=clamp((v.y/L-.62)/.30,0,1)*clamp((Math.abs(v.x)/sb-.18)/.77,0,1);
     if(v.z>0)v.z+=.34*(P('abdomen')-1)*Math.max(0,1-Math.abs(v.y/L-.38)/.38)*Math.min(1,v.z/.24);
     else v.z-=.18*(P('seat')-1)*clamp(1-v.y/.5,0,1);
     v.x*=1+(P('ribs')-1)*Math.max(0,1-Math.abs(v.y/L-.73)/.23);
     const bent=v.y>hinge;
     v.y+=shoulderY(Math.sign(v.x))*blend;
     v.z+=shoulderZ*blend;
     if(bent){v.y-=hinge;v.applyMatrix4(thorax)}else v.applyMatrix4(base);
   };
 }
 let wristAt,kneeAt;
 const arms=[];
 const rear=(P('seat')-1)*.18;
 loft(pelvis,trouser,[[-.27,hp*.74,.28+rear*.6,-rear*.6],[-.11,hp,.36+rear,-rear],[.18,hp,.36+rear*.75,-rear*.75],[.32,tw,.33+rear*.45,-rear*.45]],.72);
 loft(body,coat,[[-.12,hp*1.08,.385],[.18,tw,.35],[L*.45,tw*1.08,dp*.92],[L*.76,sb*.89,dp],[L*.94,sb,.88*dp],[L+.08,sb*.74,dp*.73],[L+.16,.23,.22]],P('round'),20);
 loft(top,skin,[[0,.235*P('neckWidth'),.215],[N+.35,.22*P('neckWidth'),.22,N*P('jut')]],.9);
 if(!simple){
   loft(pelvis,leather,[[.12,hp*1.07,.396+rear*.84,-rear*.84],[.29,hp*1.04,.39+rear*.57,-rear*.57]],.59);
   box(pelvis,brass,0,.204,.407,.152,.093,.027);
   box(pelvis,sole,0,.204,.434,.095,.044,.012);
   const seam=[[0,.1,.359],[0,L*.45,dp*.92+.012],[0,L*.76,dp+.011],[0,L*.94,.88*dp+.011]];
   cord(body,lining,seam,.034);
   if(o.trim)cord(body,light,seam.map(([x,y,z])=>[.038,y,z]),.018*P('trim'));
   for(let j=0;j<4;j++)ball(body,brass,-.068,.43+L*j*.135,dp*(.94+j*.022),.025,.025,.02);
   if(o.emblem){
     // A badge sits on the chest and travels with the deformed cloth.
     const stamp=bone(body,sb*.444,L*.739,dp*.964,0,14).scale(new T.Vector3().setScalar(P('sizeMark')));
     const pigment=[0xfff0cc,0xffbb28,0xc8482d,0x213044][o.inkMark];
     box(stamp,lining,0,0,.002,.149,.153,.031);
     if(o.emblem===1)ball(stamp,pigment,0,0,.034,.098,.098,.013,0,24);
     else for(const s of [-1,1]){
       if(o.emblem===2)box(stamp,pigment,s*.055,.006,.034,.087,.031,.013,-s*44);
       else box(stamp,pigment,0,s*.054,.034,.103,.025,.013);
     }
   }
   if(o.pack){
     const depth=.32*P('pack'),z=-dp-depth*.88;
     box(body,leather,0,L*.65,z,.59,L*.515,depth);
     box(body,coat,0,L*.885,z-depth*.55,.6,L*.204,depth*.53);
     box(body,sole,0,L*.53,z-depth*.95,.43,.22,.07);
     for(const side of [-1,1]){
       const x=side*sb*.55;
       cord(body,leather,[[x,L*.8,-dp],[x,L+.11,-.19],[x,L+.11,.12],[x,L*.85,dp*.94],[x*.86,L*.49,dp*.94],[side*tw,.22,.16]],.066);
       box(body,brass,x*.98,L*.79,dp*.97,.082,.056,.075);
       box(body,leather,x*.98,L*.79,dp+.056,.057,.032,.02);
       box(body,brass,side*.28,L*.68,z-depth,.045,.095,.025);
     }
   }
   if(o.gear===1){
     const bag=bone(pelvis,-hp*.74,.025,.36,0,-18,-9);
     box(bag,leather,0,0,0,.25,.19,.09);
     box(bag,light,0,.05,.094,.172,.107,.015);
     cord(bag,leather,[[-.158,.14,.116],[0,.02,.116],[.158,.14,.116]],.012);
     ball(bag,scarf,0,.02,.12,.034,.034,.018);
   }
   for(const s of [-1,1]){
     const pouch=bone(pelvis,hp*.8*s,.04,.32,0,24*s,0);
     if(o.gear===2){
       ball(pouch,coat,0,-.076,0,.15,.23,.135);
       box(pouch,brass,0,.174,0,.065,.055,.06);
       box(pouch,leather,0,-.042,0,.157,.057,.144);
     }else if(o.gear===3){
       box(pouch,leather,0,0,0,.184,.18,.1);box(pouch,sole,0,.052,.09,.19,.088,.035);
       ball(pouch,brass,0,.023,.13,.024,.024,.015);
     }
   }
   const wrap=P('collar');
   loft(top,scarf,[[-.16*wrap,.29,.34,.086],[-.015,.47*wrap,.456,.045],[.125,.48*wrap,.404,.038],[.28*wrap,.359*wrap,.362]],.86,22);
   ball(top,scarf,-.348*wrap,.077,.235,.164,.152,.155);
   if(o.tail){
     const a=P('tail');
     cord(top,scarf,[[-.31,.079,.208],[-.55,.09,-.42]],.08);
     loft(top,scarf,[[-.44*a,.044,.031,-.63,-.52-1.11*a],[-.18*a,.27*a,.047,-.64,-.52-.93*a],[.085,.45*a,.064,-.6,-.52-.68*a],[.158,.39*a,.048,-.57,-.52-.46*a],[.22,.05,.034,-.56,-.52-.37*a]],.65);
   }
 }
 for(const foot of feet){
   const {s,boot,ankle,dx,dz}=foot,dy=H+s*jointY-ankle.y;
   const reach=Math.hypot(dy,dx,dz),joint=(upper*upper-lower*lower+reach*reach)/(2*reach);
   const kneeZ=sqrt(Math.max(0,upper*upper-joint*joint));
   const up=new T.Vector3(-dx,dy,-dz).normalize();
   const side=up.clone().cross(new T.Vector3(0,0,1)).normalize().applyAxisAngle(up,s*o.pole*rad);
   const hip=new T.Matrix4().makeBasis(side,up,side.clone().cross(up)).setPosition(drift+s*jointX,H+s*jointY,forward);
   const thigh=bone(hip,0,0,0,-atan2(kneeZ,joint)/rad);
   const shin=bone(hip,0,-joint,kneeZ,atan2(kneeZ,reach-joint)/rad);
   foot.hip=point(hip);foot.knee=point(shin);foot.solved=point(shin,0,-lower,0);
   if(s>0)kneeAt=foot.knee;
   const w=P('calf'),shaft=lower*.51*P('boot'),twid=w*P('thighMass'),cal=w*P('lowerLeg');
   loft(thigh,trouser,[[-upper,.191*w,.21*w],[-upper*.78,.203*twid,.22*twid],[-.33,.263*twid,.31*twid],[.06,.244*w,.28*w],[.17,.172*w,.22*w]]);
   loft(shin,trouser,[[-lower,.126*w,.17*w],[-lower*.57,.175*cal,.188*cal],[-lower*(1-P('bulge')),.205*cal,.231*cal],[-.015,.185*w,.195*w]]);
   ball(shin,simple?scarf:trouser,0,0,0,.195*w,.204*w,.213*w);
   if(simple)ball(hip,scarf,0,0,0,.25,.25,.25);
   else {
     const f=bone(shin,0,-lower,0);
     loft(f,leather,[[-.18,.18,.196],[.022,.18,.206],[shaft*.52,.219*w,.236*w],[shaft,.215*w,.246*w]]);
     loft(f,sole,[[shaft*.84,.23*w,.254*w],[shaft,.237*w,.268*w]]);
     loft(f,brass,[[shaft*.83,.23*w,.251*w],[shaft*.88,.23*w,.263*w]]);
     box(f,lining,0,.07,.19,.15,.042,.032);
   }
   loft(boot,simple?trouser:leather,[[-.28,.205,.41*shoe,.174*shoe],[-.177,.199,.407*shoe,.166*shoe],[-.124,.195,.376*shoe,.149*shoe],[.034,.177,.206,.026],[.12,.154,.172]],.57);
   loft(boot,sole,[[-.36,.2,.4*shoe,.17*shoe],[-.315,.219,.426*shoe,.17*shoe],[-.258,.215,.425*shoe,.17*shoe]],.54);
   if(!simple)box(boot,lining,0,-.215,.45*shoe,.18,.063,.133*shoe);
   const link=P('arm')*1.056,dist=P('reach')*.891,sw=P('sleeve');
   const socket=bone(top,s*sb,-.121+shoulderY(s),shoulderZ,s===1?-o.raise:0,0,s*o.splay);
   const arm=bone(socket,0,0,0,0,-s*o.spin);
   const bicep=sw*P('upperArm'),forearm=sw*P('lowerArm');
   const bend=clamp(o.flex+(s===1?Math.max(o.offset,0):Math.max(-o.offset,0)),0,148);
   const fore=bone(arm,0,-link,0,-bend);
   ball(arm,simple?scarf:coat,0,0,0,.249*sw,.234*sw,.269*sw);
   loft(arm,coat,[[-link,.154*sw,.178*sw],[-link*.76,.194*bicep,.221*bicep],[-.386*link,.232*bicep,.254*bicep],[-.19,.246*sw,.25*sw],[0,.226*sw,.244*sw]]);
   if(!simple){
     if(o.trim)loft(arm,light,[[-.458-.09*P('trim'),.246*bicep,.264*bicep],[-.458,.248*bicep,.268*bicep]]);
     if(o.pad&&s===1){
       const a=sw*(.22+.112*P('pad'));
       loft(arm,lining,[[-.19,a*1.11,a*1.19],[.04,a,a*1.15],[.19,a*.84,a],[.331,a*.51,a*.55]],.64);
       loft(arm,brass,[[-.208,a*1.14,a*1.2],[-.15,a*1.12,a*1.21]],.64);
     }
   }
   ball(fore,simple?scarf:lining,0,0,0,.177*sw,.179*sw,.185*sw);
   loft(fore,coat,[[-dist,.117,.127],[-dist*.33,.186*forearm,.198*forearm],[0,.155*sw,.174*sw]]);
   const cuff=bone(fore,0,0,0,0,s*o.rotate);
   if(!simple){
     loft(cuff,leather,[[-dist,.139,.151],[-dist*.67,.173*sw,.183*sw]]);
     loft(cuff,brass,[[-dist*.73,.183*sw,.19*sw],[-dist*.67,.182*sw,.195*sw]]);
     if(o.rotate)box(cuff,brass,s*.15,-dist*.826,.018,.023,.047,.034);
   }
   const hand=bone(cuff,0,-dist,0,-o.deviate,-s*19,-s*o.wrist).scale(new T.Vector3().setScalar(P('palm')));
   arms.push({s,shoulder:point(arm),elbow:point(fore),wrist:point(hand),palm:point(hand,0,-.245,0)});
   if(s===1)wristAt=point(hand,0,-.245,0);
   const glove=simple?scarf:sole;
   const length=P('handLength'),breadth=P('handWidth');
   box(hand,glove,0,-.11*length,0,.087,.16*length,.133*breadth);
   if(!simple){
     box(hand,leather,s*.081,-.125*length,0,.021,.095*length,.108*breadth);
     ball(hand,brass,s*.101,-.121*length,0,.014,.032,.032);
     for(let j=0;j<4;j++){
       const d=P('finger')*[.72*P('tipLength'),.92,1,.95][j];
       const curl=clamp(o.curl+[o.smallCurl,o.ringCurl,o.longCurl,o.indexCurl][j],0,85);
       const offset=P('arch')*[.052,.017,-.014,.002][j];
       const f=bone(hand,0,-.244*length+offset,(j-1.5)*.064*breadth,(1.5-j)*o.fan*.67,0,-s*clamp(curl*.8+o.baseCurl,-12,88));
       const m=bone(f,0,-.125*d,0,0,0,-s*clamp(curl+o.jointCurl,0,106));
       const tip=bone(m,0,-.084*d,0,0,0,-s*clamp(curl*.58+o.tipCurl,0,72));
       for(const [a,v] of [[f,.125],[m,.084],[tip,.064]])ball(a,glove,0,-v*d/2,0,.039,v*d*.56+.016,.031);
     }
     const thumb=bone(hand,-s*.05,-.109*length,.132*breadth,o.opposition*.36-o.thumbSpan,s*o.opposition*.46,-s*o.opposition*.14);
     ball(thumb,glove,-.005*s,-.036,0,.065,.109,.063,-s*24);
     const distal=bone(thumb,-.031*s,-.087,.006,0,0,-s*o.thumbTip);
     ball(distal,glove,-.029*s,-.043,0,.047,.085,.044,-s*29);
   }
 }

 // Face in head-local space. Every interior mark samples the same surface.
 // In particular, changing the cheeks or jaw should not detach the mouth.
 const jaw=P('jaw'),chin=P('chin'),hairScale=P('hair');
 const drop=.096*P('drop'),slide=.087*P('jawSlide'),puff=P('cheekPuff'),lift=P('cheekRaise');
 const profile=[
   [-.174-.158*chin-drop,.137,.16,.149+.105*P('chinOut')-.035*P('drop'),slide],
   [-.181-drop*.83,.277*jaw,.308,.067+.063*P('chinOut')-.017*P('drop'),slide*.86],
   [-.076-drop*.42,.343*jaw,.368,.042,slide*.52],
   [.056+.025*lift,.402+.056*puff,.433+.035*puff,0,slide*.1],
   [.186+.118*P('cheekY')+.037*lift,.437*P('cheek')+.024*lift,.456+.022*lift],
   [.33,.429,.449],[.512,.44,.47,-.026],[.72,.397,.434,-.041],
   [.87,.281,.325,-.053],[.93,.125,.166,-.05]
 ];
 loft(head,skin,profile,.84,48);
 function faceDepth(x,y){
   const next=profile.findIndex(row=>row[0]>=y);
   const i=next<0?profile.length-1:next;
   const a=profile[Math.max(0,i-1)],b=profile[i];
   const t=i>0?clamp((y-a[0])/(b[0]-a[0]),0,1):0;
   const z=([,w,d,offset=0,cx=0])=>offset+d*Math.pow(Math.max(0,1-Math.pow(Math.abs(x-cx)/w,2/.84)),.84/2);
   return z(a)*(1-t)+z(b)*t;
 }
 function surface(p,c,n,m,sample){
   const base=pos.length/3,shade=tone(c);
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const [x,y,z]=sample(i/n,j/m);
     vertex(p,x,y,z,shade);
     const k=base+j*(n+1)+i;
     if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
   }
 }
 if(!simple){
   for(const s of [-1,1]){
     const ear=bone(head,s*(.415+.024*(P('cheek')-1)),.13+.117*P('earLevel'),-.032,0,s*(50-o.earAngle),s*-12).scale(new T.Vector3().setScalar(P('ear')));
     ball(ear,skin,0,.026,0,.098,.136,.064);
     ball(ear,0x964635,0,.016,.045,.059,.093,.027);
     ball(ear,skin,-s*.009,-.005,.059,.041,.067,.018);
     ball(ear,skin,0,-.074-.033*P('lobe'),.006,.068,.061*P('lobe'),.054);
     ball(ear,brass,0,-.061-.055*P('lobe'),.061,.029,.03,.021);
     const cx=s*.184*P('gap'),cy=.212+.097*P('eyeLevel')+.015*lift;
     const eye=bone(root,cx,cy,0,0,0,s*o.canthus);
     eye.surface=v=>{v.z=faceDepth(v.x,v.y)+.001+v.z*.58;v.applyMatrix4(head)};
     const w=.127*P('eyes'),h=.076*P('lid')*(s>0?1-P('sidelid'):1)*(1-.32*lift);
     const gx=P('gaze')*w*.4,gy=P('vertical')*h*.55;
     const radius=Math.min(.058*P('iris'),w*.59);
     const sclera=[0xfff1d8,0xc0ad9b,0x876f64,0x513a39][o.eyeWhite];
     const iris=[0x442827,0xb56825,0x1a665f,0x7d6a31,0x8bc4ce][o.irisTone];
     ball(eye,sclera,0,0,0,w,h,.032,0,28);
     // Clip a circular iris to the changing aperture rather than resizing
     // the iris into an oval on every blink. All layers share a curved cap.
     function eyePatch(color,lx,ly,r,offset){
       const low=Math.max(-h,ly-r),high=Math.min(h,ly+r);
       if(high<=low||r<=0)return;
       surface(eye,color,12,24,(u,t)=>{
         const y=low+(high-low)*t;
         const cover=w*sqrt(Math.max(0,1-(y/h)**2));
         const half=sqrt(Math.max(0,r*r-(y-ly)**2));
         const x0=clamp(lx-half,-cover,cover),x1=clamp(lx+half,-cover,cover);
         const x=x0+(x1-x0)*u;
         return [x,y,.032*sqrt(Math.max(0,1-(x/w)**2-(y/h)**2))+offset];
       });
     }
     eyePatch(iris,gx,gy,radius,.003);
     eyePatch(0x201c24,gx,gy,radius*P('pupil'),.006);
     if(o.glint)eyePatch(0xfff8ec,gx-.22*radius,gy+.23*radius,.012*P('glint'),.009);
     const lid=[],brow=[],crease=[],lowerLine=[];
     for(let j=0;j<=12;j++){
       const u=(j-6)/6,aperture=h*sqrt(1-u*u);
       const line=(y,arr)=>{
         const v=new T.Vector3(s*w*u,y,0).applyMatrix4(eye);
         arr.push([v.x,v.y,faceDepth(v.x,v.y)+.009]);
       };
       line(aperture,lid);line(-aperture,lowerLine);
       line(aperture+.021+.016*P('eyeFold'),crease);
       const bx=cx+s*(.143*u+.057*P('browGap'));
       const arch=.061*P('archBrow')*(1-u*u)*(.81+.56*u);
       const by=cy+.135+P('high')*.147+(s>0?P('quirk')*.106:0)+.143*sin(o.brow*rad)*u-.022*u*u
         +arch+.045*(P('browInside')*(1-u)+P('browOutside')*(1+u));
       brow.push([bx,by,faceDepth(bx,by)+.006]);
     }
     cord(head,hair,lid,.012);
     if(o.lowerLid)cord(head,hair,lowerLine,.009*P('lowerLid'));
     if(o.eyeFold)cord(head,lip,crease.slice(1,-1),.008*P('eyeFold'));
     if(o.browMass)cord(head,hair,brow,.023*P('browMass'));
     for(const [x,y] of [[.035,-.119],[.089,-.096],[.061,-.087],[.115,-.127]]){
       const X=s*(.184+x),Y=.212+y+.025*lift;
       ball(head,0x8e4737,X,Y,faceDepth(X,Y),.008,.008,.008);
     }
   }
   const breadth=P('bridge'),tip=.435+.125*P('nose'),tipH=.044*P('tipPitch');
   const middle=.488+.055*(P('nose')-1)+.075*P('noseCurve');
   loft(head,skin,[[-.018+tipH*.66,.052*breadth,.033,.447],[.026+tipH,.092*breadth,(tip-.405)/2,(tip+.405)/2],[.077+tipH,.071*breadth,(tip-.418)/2,(tip+.418)/2],[.167,.052*breadth,(middle-.394)/2,(middle+.394)/2],[.25,.04*breadth,.049,.431],[.332,.043,.028,.436]],.72,14);
   for(const s of [-1,1]){
     const B=breadth*(.71+.29*P('wings'));
     ball(head,skin,.069*B*s,.018,tip-.08,.043*breadth*P('wings'),.035,.038);
     ball(head,0x784138,(.049+.008*P('wings'))*B*s,.002+tipH*.37,tip-.048,.017*P('wings'),.007,.012);
   }
   // Layered curved ribbons form a sealed or open lip seam, the dark inside
   // of the mouth and, optionally, a continuous graphic upper tooth band.
   const rounded=P('roundLips'),seal=P('seal'),tuck=P('tuck');
   const mouthBand=(color,id)=>surface(head,color,44,5,(t,v)=>{
     const u=t*2-1,bulge=1-u*u,taper=Math.max(0,bulge)**.56;
     const x=.159*P('mouth')*(1-.405*rounded)*u+slide*.47;
     const y=-.086+.055*P('philtrum')+.059*P('smile')*u*u+.038*P('skew')*u-drop*.36;
     const gap=(.084*P('lip')+.082*P('drop'))*bulge**(1-.48*rounded)*(1-seal);
     const upper=y+gap*.28,lower=y-gap*(.72-.33*tuck),tooth=upper-(upper-lower)*P('teeth');
     const bow=.018*P('bow')*Math.exp(-((Math.abs(u)-.30)**2)/.021);
     const lipHeight=.024*taper*(1-.43*seal);
     const top=upper+lipHeight*P('topLip')+bow*taper;
     const bottom=lower-lipHeight*P('bottomLip')*1.11;
     const band=[[upper,top],[bottom,lower],[lower,upper],[tooth,upper]][id];
     const Y=band[0]+(band[1]-band[0])*v;
     const bump=.009+(.042*P('lipOut')+.029*rounded)*taper;
     const depth=bump+[.008+.012*sin(PI*v),.008+.014*sin(PI*v)*(1-.63*tuck),0,.005][id];
     // Return the outer lip edge to the cheek surface, including in profile.
     // Keep the inner seam forward of the mouth interior and tooth strip.
     const edge=id===0?1-v**3:id===1?1-(1-v)**3:1;
     return [x,Y,faceDepth(x,Y)-.003+(.003+depth)*edge];
   });
   mouthBand(lip,0);mouthBand(0xa84b46,1);
   if((o.lip||o.drop)&&o.seal<100){
     mouthBand(0x47202a,2);
     if(o.teeth)mouthBand(0xffebcc,3);
   }
   // Clumped hair, tapered side locks, a tied crown and three headwear options.
   const hairpiece=bone(head,0,.507,-.075),fh=o.hat<2?hairScale:1;
   ball(hairpiece,hair,0,-.065,-.19,.457,.57,.324,0,22);
   ball(hairpiece,hair,0,.18,0,.461+.055*(fh-1),o.hat>=2?.346:.273+.138*fh,.522,0,24);
   for(const s of [-1,1]){
     ball(hairpiece,hair,s*.368,.011,.078,.099,.251,.254,s*-12);
     ball(hairpiece,lock,s*.405,-.136,.169,.049,.159,.079,s*-7);
   }
   // A narrow tube follows each guide in head space. Project the last
   // section axis onto the next normal plane to prevent sudden flips in a
   // curl or braid. The illustrated locks are grouped volumes, not fibers.
   function lockTube(color,count,path,radius){
     const n=9,start=pos.length/3,shade=tone(color);
     const pts=Array.from({length:count+1},(_,i)=>new T.Vector3(...path(i/count)));
     let right=new T.Vector3(1,0,0);
     for(let i=0;i<=count;i++){
       const tangent=pts[Math.min(count,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
       right.addScaledVector(tangent,-right.dot(tangent));
       if(right.lengthSq()<1e-8)right.set(0,1,0).cross(tangent);
       right.normalize();
       const up=tangent.clone().cross(right),p=pts[i],r=radius(i/count);
       for(let j=0;j<n;j++){
         const a=2*PI*j/n,b=r*cos(a),c=r*sin(a);
         vertex(head,p.x+right.x*b+up.x*c,p.y+right.y*b+up.y*c,p.z+right.z*b+up.z*c,shade);
         const k=start+i*n+j,nxt=start+i*n+(j+1)%n;
         if(i)idx.push(k-n,nxt-n,k,nxt-n,nxt,k);
         if(j>0&&j<n-1){
           if(!i)idx.push(start,nxt,k);
           if(i===count)idx.push(start+i*n,k,nxt);
         }
       }
     }
   }
   if(o.beard){
     const reach=.234+.532*P('beard'),b=.34*P('beardSpan'),tip=b*P('beardTaper');
     // Keep the soft edge behind the chin, then carry it forward of the scarf.
     const depth=.33+.098*P('beard');
     loft(head,hair,[[-reach,tip*.66,.057,depth],[-reach*.83,Math.max(b*.53,tip),.117,depth-.028],[-.202,b*.95,.17,.252],[-.143,b*.81,.116,.264],[-.098,b*.67,.082,.231]],.76,24);
     for(const side of [-1,1]){
       lockTube(hair,18,t=>{
         const x=side*(.386*(1-t)+.32*b*t);
         const y=.137*P('beardY')*(1-t)-.193*t;
         return [x,y,.115+.177*sin(t*PI*.52)];
       },t=>.032+.079*sin(t*PI));
     }
     for(let i=-3;i<=3;i++){
       const u=i/3;
       lockTube(i%2?hair:lock,20,t=>[
         u*(b*.73*(1-t)+tip*.83*t),-.148-(reach-.104)*t+.027*(u*u)*t,
         .354+(depth-.328)*t+.061*sin(PI*t)-.049*u*u
       ],t=>.004+.054*b/.34*(1-t**2)*Math.min(1,t*8));
     }
   }
   if(o.moustache){
     for(const side of [-1,1])lockTube(hair,22,t=>{
       const x=side*(.009+.205*P('mustWidth')*t),y=-.049-.06*t+.124*P('mustTurn')*t*t;
       return [x,y,Math.max(.32,faceDepth(x,y))+.013+.024*P('moustache')];
     },t=>.002+.041*P('moustache')*(.72+.35*sin(2*PI*t))*(1-t**5));
   }
   if(o.groom&&o.hat<2){
     const part=.31*P('part');
     for(const side of [-1,1]){
       for(let i=0;i<5;i++){
         const k=i/4,start=part+side*(.007+.143*P('partGap'));
         lockTube(i%3===0?lock:hair,24,t=>{
           const x=start+(side*(.441-.044*k)-start)*sin(t*PI*.53);
           const y=.988+(.447+.121*k-.988)*t+(.1+.17*P('quiff'))*sin(PI*t)-.236*P('fringe')*(1-k)*sin(PI*t*.87);
           const z=(.174+.394*sin(PI*t*.95)-.52*k)*sqrt(Math.max(.18,1-.74*(x/.455)**2));
           return [x,y,z];
         },t=>(.082+.017*sin(PI*t))*hairScale*(1-.83*t**5));
       }
     }
     if(o.groom===2){
       const n=o.lockCount;
       for(let j=0;j<n;j++){
         const channel=j/(n-1),theta=1.147+channel*3.989;
         const center=1.147+Math.min(n-1,Math.floor(j/3)*3+1)*3.989/(n-1);
         const length=1.21*P('lockLength')*(1-.245*P('layering')*(1+sin(j*3.5)));
         const path=(t,loose=0)=>{
           const s=clamp((t-.155)/.845,0,1);
           const r=.221+.282*sin(Math.min(1,t/.287)*PI*.5)+.086*sin(PI*s*.78)+.048*s;
           const progress=clamp((s-P('curlStart'))/(1-P('curlStart')),0,1);
           const phase=2*PI*(o.turns*progress+P('stagger')*sin(j*8.94));
           const radius=.094*P('coil')*Math.min(1,progress*7);
           const a=theta+(center-theta)*P('clump')*t**1.36;
           const tangent=radius*sin(phase)+.019*P('flyaway')*sin(80*t+j)*t;
           const radial=r+radius*P('depthWave')*cos(phase)+loose*P('flyaway')*(.08+.048*sin(38*t+j))*t;
           return [sin(a)*radial+cos(a)*tangent,.94-(length+.176)*t,-.067+cos(a)*radial-sin(a)*tangent];
         };
         const width=.087*P('lockRadius');
         lockTube(j%3===1?lock:hair,64,t=>path(t),t=>width*(1+(P('tipScale')-1)*t**1.4)*(1-.32*t**32));
         if(o.flyaway)lockTube(lock,50,t=>path(t,1),t=>.008*P('flyaway')*(1-.78*t));
       }
     }
     if(o.groom>=3){
       const y=.341+.548*P('tieHigh'),x=.258*P('tieSide'),z=-.531+.124*P('tieHigh')**2;
       const length=1.36*P('lockLength'),scale=P('braidWidth');
       ball(head,hair,x*.81,y,z+.04,.184,.174,.198);
       ball(head,scarf,x,y,z-.076,.165,.146,.122);
       const center=t=>[x+.647*P('stream')*t*t,y+.13*sin(PI*t)-length*t,z-.122-.234*(1-Math.exp(-7*t))];
       const segments=o.groom===3?7:o.groom===4?2:3;
       const strandRadius=o.groom===3?.071:.076;
       for(let j=0;j<segments;j++){
         const phase=2*PI*j/segments;
         lockTube(j%2?lock:hair,88,t=>{
           const [cx,cy,cz]=center(t);
           const width=scale*(1+(P('tipScale')-1)*t**1.58);
           const a=phase+2*PI*t*o.braidPitch;
           const dx=o.groom===3?.116*sin(phase+.74*t):o.groom===4?.073*sin(a):.111*sin(a);
           const dz=o.groom===3?.108*cos(phase+.74*t):o.groom===4?.073*cos(a):.077*sin(2*a);
           return [cx+dx*width,cy,cz+dz*width];
         },t=>strandRadius*scale*(1+(P('tipScale')-1)*t**1.58));
       }
       if(o.groom>3){
         const [cx,cy,cz]=center(1);
         ball(head,brass,cx,cy,cz,.21*P('tipScale')*scale,.06,.182*P('tipScale')*scale);
         ball(head,hair,cx,cy-.087,cz,.141*P('tipScale')*scale,.116,.127*P('tipScale')*scale);
       }
     }
   }
   if(o.hat<2&&!o.groom){
     const bangs=bone(hairpiece,0,.166,.019,0,0,7);
     for(let j=0;j<5;j++){
       const x=(j-2)*.154;
       ball(bangs,j%2?hair:lock,x,.047-.48*x*x,.32-x*x,.198*fh,.192*fh,.188,32);
     }
     if(o.tie){
       const knot=bone(hairpiece,.033,.388,-.402);
       ball(knot,scarf,0,.022,0,.149,.112,.12);
       ball(knot,hair,.049,.088,-.109,.222*P('tie'),.239*P('tie'),.257*P('tie'),0,20);
     }
   }
   if(o.hat===1){
     const g=bone(hairpiece,0,.173,0,-9);
     loft(g,leather,[[-.059,.521,.563],[.059,.521,.563]],.95,30);
     cord(g,brass,[[-.097,0,.56],[.097,0,.56]],.038);
     for(const s of [-1,1]){
       const lens=bone(g,.209*s,0,.51,0,19*s);
       ball(lens,brass,0,0,0,.177,.169,.072,0,24);
       ball(lens,lining,0,0,.045,.151,.142,.054,0,24);
       ball(lens,0x297487,0,0,.055,.131,.126,.056,0,24);
       ball(lens,0xa9dfe0,-.033,.052,.098,.055,.017,.016,34);
     }
   }else if(o.hat===2){
     loft(hairpiece,coat,[[-.028,.476,.548],[.16,.518,.568],[.405,.429,.486],[.541,.266,.349,-.08],[.595,.088,.144,-.118]],1,24);
     loft(hairpiece,scarf,[[-.03,.492,.556],[.012,.534,.581],[.128,.534,.599]],1,24);
     box(hairpiece,light,.165,.053,.567,.062,.047,.03);
   }else if(o.hat===3){
     loft(hairpiece,coat,[[0,.54,.597],[.506,.416,.481],[.581,.318,.424]],.89,22);
     loft(hairpiece,leather,[[.036,.55,.609],[.167,.518,.576]],.89,22);
     loft(hairpiece,coat,[[-.047,.778,.824,.089],[.015,.785,.824,.078],[.078,.534,.604]],1,32);
   }
 }else{
   cord(head,scarf,[[-.378,.227,.268],[-.221,.227,.41],[0,.227,.461],[.221,.227,.41],[.378,.227,.268]],.014);
   cord(head,scarf,[[0,-.204,.38],[0,.181,.462],[0,.616,.449],[0,.85,.282]],.014);
 }
 const mesh=new T.BufferGeometry();
 mesh.setIndex(idx);mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 mesh.setAttribute('color',new T.Float32BufferAttribute(col,3));mesh.computeVertexNormals();
 mesh.computeBoundingBox();
 const height=mesh.boundingBox.max.y;
 const skull=point(head,0,.93,-.05),chinPoint=point(head,slide,profile[0][0],profile[0][3]);
 const crown=point(head,0,.93,0),chinLevel=point(head,0,profile[0][0],0);
 const unit=crown.distanceTo(chinLevel);
 const landmarks={skull,chin:chinPoint,belt:point(pelvis,0,.2,.401),neck:point(top),
   pelvis:point(pelvis),face:point(head,0,.212+.097*P('eyeLevel'),.416)};
 return {mesh,headAt,wristAt,height,span,feet,kneeAt,torsoAt,eyesAt,mouthAt,arms,landmarks,unit};
}

const view={};
function resetCamera(){Object.assign(view,{yaw:-15,pitch:4,zoom:1,shot:'auto',ink:false})}
resetCamera();
const inkButtons=new Set();
function updateInk(){for(const b of inkButtons)b.setAttribute('aria-pressed',String(view.ink))}
function mount(root,tools,initial,initialValues,redraw){
 const canvas=document.createElement('canvas'),check=location.search==='?check';
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(check?465:1395,check?300:900,false);
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','An adult mountain courier. Drag or use arrows to turn, plus or minus to zoom. Home resets the view.');
 root.append(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,70);
 scene.background=new T.Color(0xece7da);
 const sky=new T.HemisphereLight(0xfffaf0,0xffdbcd,1.26);scene.add(sky);
 function light(x,y,z,c,power){const l=new T.DirectionalLight(c,power);l.position.set(x,y,z);scene.add(l);return l}
 const keyLight=light(-3,6,5,0xffead3,2.13);
 light(4,4,-3,0xfff3db,2.64);light(2,1,3,0xdbeeff,.46);
 const plinth=new T.Mesh(new T.CylinderGeometry(2.46,2.49,.126,96),new T.MeshStandardMaterial({color:0xc2bca9}));
 plinth.position.y=-.068;scene.add(plinth);
 const rim=new T.Mesh(new T.CylinderGeometry(2.49,2.48,.049,96),new T.MeshBasicMaterial({color:0x9e9078}));
 rim.position.y=-.145;scene.add(rim);
 // Soft contact shadows on the turntable.
 const shade=document.createElement('canvas');shade.width=shade.height=96;
 const ctx=shade.getContext('2d'),wash=ctx.createRadialGradient(48,48,0,48,48,48);
 wash.addColorStop(0,'rgba(39,26,27,.56)');wash.addColorStop(1,'rgba(39,26,27,0)');
 ctx.fillStyle=wash;ctx.fillRect(0,0,96,96);
 const map=new T.CanvasTexture(shade);
 const marks=[0,-1,1].map(s=>{
   const m=new T.Mesh(new T.PlaneGeometry(s?1:4.2,s?1.69:3.18),new T.MeshBasicMaterial({map,transparent:true,opacity:s?.84:.74,depthWrite:false}));
   m.rotation.x=-PI/2;m.position.y=-.001;scene.add(m);return m;
 });
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.015,side:T.DoubleSide});
 const black=new T.MeshBasicMaterial({color:0x18272b,side:T.DoubleSide});
 const neutral=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const glow={value:0},exponent={value:4};
 material.onBeforeCompile=shader=>{
   shader.uniforms.edgeGlow=glow;
   shader.uniforms.edgeFocus=exponent;
   shader.fragmentShader='uniform float edgeGlow, edgeFocus;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float silhouette = 1.0 - clamp(abs(dot(normal,geometryViewDir)),0.0,1.0);
     outgoingLight += vec3(1.0,.75,.41)*edgeGlow*pow(silhouette,edgeFocus);
     #include <opaque_fragment>`);
 };
 const plates=window.characterPlates.create(renderer,scene,camera,plinth,rim,marks);
 let object,design,shot,flat,key,chosen,unlit;
 const frames={body:-15,head:-15,hand:-15,torso:28,flank:70,side:72,feet:42,knees:12,sole:78,palm:-35,glove:14,knuckles:7,face:2,cheek:39,profile:72,hair:24,rear:145,eyes:1,mouth:1,lipSide:73,crown:14,locks:152};
 const sheetShots=['turnaround','lineup','expressions','actions','face-turns','hand-turns','thumbnails'];
 function automaticCamera(){
   const level=sheetShots.includes(shot)||shot==='measure';
   const yaw=shot==='hand-turns'?-35:level?0:frames[shot]??-15;
   Object.assign(view,{yaw,pitch:shot==='crown'?24:level?0:4,zoom:1,shot:'auto'});
 }
 function set(item,values){
   const next=JSON.stringify([item.id,values]);
   if(next===key)return;
   const o={...baseModel,...Object.fromEntries(item.keys.map((k,i)=>[k,values[i]]))};
   const nextDesign=model(o);
   if(object){scene.remove(object);object.geometry.dispose()}
   design=nextDesign;shot=item.shot;flat=o.finish===1;unlit=o.lighting===1;
   plates.prepare(o,shot,design,model);
   sheet.hidden=!plates.hasSheet();
   scene.background.setHex([0xece7da,0x195352,0x243849,0xd75a42,0xdaba88,0x151f26][o.backdrop]);
   glow.value=o.edgeGlow/100;exponent.value=o.edgeFocus;
   sky.intensity=1.26*o.fillPower/100;
   keyLight.position.set(5.83*sin(o.keyAngle*rad),6,5.83*cos(o.keyAngle*rad));
   if(root.id==='after'&&chosen!==item.id){
     // Enter each lesson with its demonstration in view. A reload of the
     // same lesson restores a saved manual camera after initial selection.
     chosen=item.id;
     automaticCamera();
   }
   object=new T.Mesh(design.mesh,material);scene.add(object);key=next;
   for(const [i,foot] of design.feet.entries()){
     const mark=marks[i+1];
     mark.position.set(foot.contact.x,-.001,foot.contact.z);
     mark.rotation.z=foot.s*o.toe*rad;
     mark.scale.y=o.rock&&foot.s>0?.48:1;
   }
   const caption=plates.describe(design);
   canvas.setAttribute('aria-description',item.title+'. '+item.watch+' '+caption);
   if(readout.textContent!==caption)readout.textContent=caption;
   readout.hidden=!caption;
 }
 function applyCamera(target,v,yaw,aspect){
   camera.top=v;camera.bottom=-v;camera.right=v*aspect;camera.left=-camera.right;
   camera.position.setFromSpherical(new T.Spherical(25,PI/2-view.pitch*rad,yaw*rad)).add(target);
   camera.lookAt(target);camera.updateProjectionMatrix();
 }
 function draw(){
   const mode=view.shot==='auto'?shot:view.shot;
   const portrait=['head','face','cheek','profile','hair','rear','crown','locks'].includes(mode);
   const hand=['hand','palm','knuckles','glove'].includes(mode);
   const leg=mode==='feet'||mode==='sole'||mode==='knees';
   const upper=mode==='torso'||mode==='flank';
   const mouth=mode==='mouth'||mode==='lipSide';
   const target=mode==='eyes'?design.eyesAt:mouth?design.mouthAt:portrait?design.headAt:hand?design.wristAt:leg?design.kneeAt.clone().multiplyScalar(.69):upper?design.torsoAt:new T.Vector3(0,design.height*.49,0);
   const v=(mode==='eyes'?.43:mouth?.34:portrait?(mode==='hair'?1.23:mode==='rear'?1.57:mode==='locks'?1.29:mode==='head'?1.17:.96):hand?(mode==='hand'?.68:.54):leg?1.67:upper?1.76:design.height*.583)/view.zoom;
   applyCamera(target,v,view.yaw,1.55);
   object.material=view.ink||flat?black:unlit?neutral:material;
   const active=mode===shot;
   readout.hidden=!active||!readout.textContent;
   if(!plates.draw(object,design,view,mode,applyCamera))renderer.render(scene,camera);
 }
 function button(name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{fn();redraw()};tools.append(b);return b}
 const angle=yaw=>{view.yaw=yaw;view.pitch=0};
 button('Front',()=>angle(0));button('Three-quarter',()=>angle(38));button('Profile',()=>angle(90));button('Back',()=>angle(180));
 for(const [title,mode] of [['Full body','body'],['Portrait','head'],['Torso','torso'],['Hand','hand'],['Legs','feet']])button(title,()=>{view.shot=mode;view.zoom=1});
 const ink=button('Ink',()=>{view.ink=!view.ink;updateInk()});ink.title='Temporarily show both views as silhouettes';inkButtons.add(ink);updateInk();
 function move(x,y,z=1){view.yaw+=x;view.pitch=clamp(view.pitch+y,-22,42);view.zoom=clamp(view.zoom*z,.65,2.5);redraw()}
 button('−',()=>move(0,0,.85)).setAttribute('aria-label','Zoom out');
 button('+',()=>move(0,0,1/.85)).setAttribute('aria-label','Zoom in');
 const sheet=button('Sheet',automaticCamera);
 const readout=document.createElement('span');
 readout.style.cssText='flex-basis:100%;font-size:14px;color:#15544e';
 tools.append(readout);
 let x,y;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){move((x-e.clientX)*240/canvas.clientWidth,(e.clientY-y)*84/canvas.clientHeight);x=e.clientX;y=e.clientY}};
 canvas.onkeydown=e=>{
   const args={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowDown:[0,-4],ArrowUp:[0,4],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,.91]}[e.key];
   if(e.key==='Home')reset();else if(args)move(...args);else return;
   e.preventDefault();
 };
 function reset(){if(root.id==='after'){resetCamera();automaticCamera();updateInk()}redraw()}
 set(initial,initialValues);
 return {set,draw,reset,saveView:()=>({...view}),restoreView(data,same=true){
   if(!data||!same)return;
   const {number}=window.guideState;
   view.yaw=number(data.yaw,-1e8,1e8,-15);view.pitch=number(data.pitch,-22,42,4);view.zoom=number(data.zoom,.65,2.5,1);
   if(['auto','body','head','hand','torso','feet'].includes(data.shot))view.shot=data.shot;
   view.ink=data.ink===true;updateInk();
 },dispose(){
   inkButtons.delete(ink);plates.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});map.dispose();black.dispose();neutral.dispose();material.dispose();renderer.dispose();canvas.remove()
 }};
}
function inactive(item,v){
 const k=item.keys,o=Object.fromEntries(k.map((key,i)=>[key,v[i]])),disabled={};
 function disable(names,reason){for(const key of names.split(' ')){const i=k.indexOf(key);if(i>=0)disabled[i]=reason}}
 if('groom' in o){
   if(!o.groom||o.hat>=2)disable('part fringe quiff partGap streak','Choose a styled arrangement without a hat.');
   if(o.groom!==2||o.hat>=2)disable('lockCount lockRadius clump layering flyaway coil turns curlStart stagger depthWave','Choose Loose hair without a hat to see the locks.');
   else if(!o.coil)disable('turns curlStart stagger depthWave','Increase Curl radius to reveal this change.');
   if(o.groom<2||o.hat>=2)disable('lockLength tipScale','Choose Loose hair or a tied arrangement without a hat.');
   if(o.groom<3||o.hat>=2)disable('tieHigh tieSide stream braidWidth','Choose Ponytail, Twist or Braid without a hat.');
   if(o.groom<4||o.hat>=2)disable('braidPitch','Choose Twist or Braid without a hat.');
 }
 if(o.beard===0)disable('beardSpan beardTaper beardY','Add some beard length first.');
 if(o.moustache===0)disable('mustWidth mustTurn','Add some moustache weight first.');
 if(o.emblem===0)disable('sizeMark inkMark','Choose a chest mark first.');
 if(o.lighting===1||o.finish===1)disable('edgeGlow edgeFocus keyAngle fillPower','Use Studio lighting and a shaded inspection mode.');
 else if(o.edgeGlow===0)disable('edgeFocus','Add a rim light to inspect its falloff.');
 if(o.finish===1)disable('lighting inkMark palette trim','Switch out of Silhouette to reveal interior detail.');
 if(o.seal===100)disable('lip teeth tuck','Reduce Lip closure to see the mouth opening.');
 else if(!o.lip&&!o.drop)disable('teeth tuck','Open the jaw or part the lips to reveal the teeth.');
 if(o.browMass===0)disable('brow high quirk browGap archBrow browInside browOutside','Restore Brow weight to reveal the eyebrow controls.');
 return disabled;
}
window.guide={title:'Character design & anatomy',noun:'studies',items,pairs,mount,sources,model,defaults:baseModel,investigations,inactive,
 description:'Turn a dressed adult courier in 3D. Adjust body shapes, joints, features, expressions and hair. Compare reference sheets and trace the landmarks under the clothes.',
 intro:'Drag or use the arrow keys to orbit. Zoom with + and −. Use Home on the model to restore the lesson view. On a reference sheet, inspect one detail and return with Sheet. Ink flattens both views. Percentages describe this illustration. Extreme poses can intersect.',
 extraFields:'More character controls'};
})();
