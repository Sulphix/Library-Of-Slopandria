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
const pairs=[
 ['compact','long-form','Compact or elongated?','Use Front and compare the height of the waist against the head.'],
 ['construction','proportions','Construction to costume','Keep the view fixed and find the joints under the sleeves.'],
 ['palm','grip','Open hand or grip?','Watch how much space remains inside the fingers.'],
 ['negative-space','silhouette','Are the hands readable?','Compare the gaps between each glove and the torso.'],
 ['face-planes','jaw','Boxy or tapered jaw?','Inspect the jaw angles immediately below the ears.'],
 ['suspicion','delight','Two readings of one face','Compare the brows first, then the corners of the mouth.'],
 ['courier','porter','Travel light or carry a load?','Use Profile to compare the rear mass and its attachment.'],
 ['ranger','guard','Does the role survive in silhouette?','Use Ink to temporarily flatten both designs.']
];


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
function model(o){
 const pos=[],col=[],idx=[],cache=new Map(),tmp=new T.Vector3(),root=new T.Matrix4();
 const simple=o.finish===4;
 const [coat,trouser,scarf,light,leather]=palette[o.palette];
 const hair=0x311f2b,lock=0x543039,sole=0x2a2330,brass=0xe6a348,lining=0x283342;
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
       if(i>0&&i<n-1){
         if(!j)idx.push(base,v,u);
         if(j===rows.length-1)idx.push(base+j*n,u,v);
       }
     }
   }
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
     loft(m,c,[[-r*.32,r,r],[v.length()+r*.32,r,r]],1,8);
   }
 }
 const tw=P('waist')*.47,hp=P('hip')*.55,sb=P('shoulder')*.74,dp=P('chest')*.4;
 const span=P('stance')*.57,drift=span*P('shift'),leg=P('leg')*2.52,upper=leg*P('thigh'),lower=leg-upper;
 const far=Math.abs(span-hp*.56)+Math.abs(drift);
 const drop=sqrt(upper*upper+lower*lower+2*upper*lower*cos(o.bend*rad)-far*far);
 const H=drop+.36,L=P('height')*1.73,N=.38*P('neck'),hs=P('head');
 const pelvis=bone(root,drift,H,0),body=bone(pelvis,0,.2,0,0,o.twist,o.lean),top=bone(body,0,L,0);
 const head=bone(top,0,N+.31*hs,0,o.nod,o.turn,o.tilt).scale(new T.Vector3(hs*P('width'),hs,hs));
 const point=(m,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m);
 const headAt=point(head,0,.21,0);
 let wristAt;
 loft(pelvis,trouser,[[-.27,hp*.74,.28],[-.11,hp,.36],[.18,hp,.36],[.32,tw,.33]],.72);
 loft(body,coat,[[-.12,hp*1.08,.385],[.18,tw,.35],[L*.45,tw*1.08,dp*.92],[L*.76,sb*.89,dp],[L*.94,sb,.88*dp],[L+.08,sb*.74,dp*.73],[L+.16,.23,.22]],.8,20);
 loft(top,skin,[[0,.235*P('neckWidth'),.215],[N+.35,.22*P('neckWidth'),.22]],.9);
 if(!simple){
   loft(pelvis,leather,[[.12,hp*1.07,.396],[.29,hp*1.04,.39]],.59);
   box(pelvis,brass,0,.204,.407,.152,.093,.027);
   box(pelvis,sole,0,.204,.434,.095,.044,.012);
   const seam=[[0,.1,.359],[0,L*.45,dp*.92+.012],[0,L*.76,dp+.011],[0,L*.94,.88*dp+.011]];
   cord(body,lining,seam,.034);
   if(o.trim)cord(body,light,seam.map(([x,y,z])=>[.038,y,z]),.018*P('trim'));
   for(let j=0;j<4;j++)ball(body,brass,-.068,.43+L*j*.135,dp*(.94+j*.022),.025,.025,.02);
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
 for(const s of [-1,1]){
   // Two-link inverse kinematics puts both ankle joints above the same floor.
   const dx=s*(span-hp*.56)-drift,reach=Math.hypot(drop,dx),joint=(upper*upper-lower*lower+reach*reach)/(2*reach);
   const kneeZ=sqrt(Math.max(0,upper*upper-joint*joint));
   const hip=bone(pelvis,hp*.56*s,0,0,0,0,atan2(dx,drop)/rad);
   const thigh=bone(hip,0,0,0,-atan2(kneeZ,joint)/rad);
   const shin=bone(hip,0,-joint,kneeZ,atan2(kneeZ,reach-joint)/rad);
   const boot=bone(root,s*span,.36,0,0,s*o.toe);
   const w=P('calf'),shaft=lower*.51*P('boot'),shoe=P('foot');
   loft(thigh,trouser,[[-upper,.191*w,.21*w],[-upper*.78,.203*w,.22*w],[-.33,.263*w,.31*w],[.06,.244*w,.28*w],[.17,.172*w,.22*w]]);
   loft(shin,trouser,[[-lower,.126*w,.17*w],[-lower*.55,.175*w,.188*w],[-lower*.31,.205*w,.231*w],[-.015,.185*w,.195*w]]);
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
   const arm=bone(top,s*sb,-.121,0,0,0,s*o.splay);
   const bend=clamp(o.flex+(s===1?Math.max(o.offset,0):Math.max(-o.offset,0)),0,148);
   const fore=bone(arm,0,-link,0,-bend);
   ball(arm,simple?scarf:coat,0,0,0,.249*sw,.234*sw,.269*sw);
   loft(arm,coat,[[-link,.154*sw,.178*sw],[-link*.76,.194*sw,.221*sw],[-.21,.252*sw,.25*sw],[0,.239*sw,.268*sw]]);
   if(!simple){
     if(o.trim)loft(arm,light,[[-.458-.09*P('trim'),.246*sw,.264*sw],[-.458,.248*sw,.263*sw]]);
     if(o.pad&&s===1){
       const a=sw*(.22+.112*P('pad'));
       loft(arm,lining,[[-.19,a*1.11,a*1.19],[.04,a,a*1.15],[.19,a*.84,a],[.331,a*.51,a*.55]],.64);
       loft(arm,brass,[[-.208,a*1.14,a*1.2],[-.15,a*1.12,a*1.21]],.64);
     }
   }
   ball(fore,simple?scarf:lining,0,0,0,.177*sw,.179*sw,.185*sw);
   loft(fore,coat,[[-dist,.117,.127],[-dist*.33,.186*sw,.198*sw],[0,.155*sw,.174*sw]]);
   if(!simple){
     loft(fore,leather,[[-dist,.139,.151],[-dist*.67,.173*sw,.183*sw]]);
     loft(fore,brass,[[-dist*.73,.183*sw,.19*sw],[-dist*.67,.182*sw,.195*sw]]);
   }
   const hand=bone(fore,0,-dist,0,0,-s*19).scale(new T.Vector3().setScalar(P('palm')));
   if(s===1)wristAt=point(hand,0,-.245,0);
   const glove=simple?scarf:sole;
   box(hand,glove,0,-.11,0,.087,.16,.133);
   if(!simple){
     box(hand,leather,s*.081,-.125,0,.021,.095,.108);
     ball(hand,brass,s*.101,-.121,0,.014,.032,.032);
     for(let j=0;j<4;j++){
       const d=P('finger')*[.72,.92,1,.95][j];
       const f=bone(hand,0,-.244,(j-1.5)*.064,0,0,-s*o.curl*.8);
       const m=bone(f,0,-.125*d,0,0,0,-s*o.curl);
       const tip=bone(m,0,-.084*d,0,0,0,-s*o.curl*.58);
       for(const [a,v] of [[f,.125],[m,.084],[tip,.064]])ball(a,glove,0,-v*d/2,0,.039,v*d*.56+.016,.031);
     }
     ball(hand,glove,-.055*s,-.145,.132,.065,.109,.063,-s*24);
     ball(hand,glove,-.11*s,-.239,.138,.047,.085,.044,-s*29);
   }
 }

 // Face in head-local space. Eye corners and lips follow the front surface.
 const jaw=P('jaw'),chin=P('chin'),hairScale=P('hair');
 const profile=[[-.174-.158*chin,.137,.16,.149],[-.181,.277*jaw,.308,.067],[-.076,.343*jaw,.368,.042],[.056,.402,.433],[.186,.437,.456],[.33,.429,.449],[.512,.44,.47,-.026],[.72,.397,.434,-.041],[.87,.281,.325,-.053],[.93,.125,.166,-.05]];
 loft(head,skin,profile,.84,40);
 // Project smaller details onto the same superellipse as the cheek.
 function faceDepth(x,y){
   const i=profile.findIndex(row=>row[0]>=y);
   const a=profile[Math.max(0,i-1)],b=profile[Math.max(0,i)];
   const t=i>0?(y-a[0])/(b[0]-a[0]):0;
   const z=([,w,d,offset=0])=>offset+d*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/w,2/.84)),.84/2);
   return z(a)*(1-t)+z(b)*t;
 }
 if(!simple){
   for(const s of [-1,1]){
     const ear=bone(head,s*.414,.13,-.032,0,s*50,s*-12).scale(new T.Vector3().setScalar(P('ear')));
     ball(ear,skin,0,0,0,.098,.161,.064);
     ball(ear,0x964635,0,.016,.045,.059,.093,.027);
     ball(ear,skin,-s*.009,-.005,.059,.041,.067,.018);
     ball(ear,brass,0,-.116,.061,.029,.03,.021);
     // A shallow convex eye patch, with a lid, iris and graphic catchlight.
     const cx=s*.184*P('gap'),cy=.212;
     const eye=bone(root,cx,cy,0,0,0,-s*4);
     // Keep the eye opening, iris, and lashes wrapped around the same facial
     // plane through the full range of eye widths and head turns.
     eye.surface=v=>{v.z=faceDepth(v.x,v.y)+.001+v.z*.58;v.applyMatrix4(head)};
     const w=.127*P('eyes'),h=.076*P('lid');
     const gaze=P('gaze')*w*.4;
     ball(eye,0xfff1d8,0,0,0,w,h,.032,0,20);
     const radius=Math.min(.058,w*.49);
     ball(eye,0x442827,gaze,0,.028,radius,Math.min(radius,h*.86),.015,0,18);
     ball(eye,0x201c24,gaze,0,.042,radius*.61,Math.min(.041,h*.68),.007);
     ball(eye,0xfff8ec,gaze-.014,h*.29,.049,.012,Math.min(h*.26,.012),.006);
     const lid=[],brow=[];
     for(let j=0;j<=8;j++){
       const u=(j-4)*.25;
       lid.push([s*w*u,h*sqrt(1-u*u),.011+.01*(1-Math.abs(u))]);
       const bx=cx+s*.143*u,by=cy+.135+P('high')*.147+(s>0?P('quirk')*.106:0)+.143*sin(o.brow*rad)*u-.022*u*u;
       brow.push([bx,by,faceDepth(bx,by)+.006]);
     }
     const path=lid.map(row=>{const v=new T.Vector3(...row).applyMatrix4(eye);return [v.x,v.y,faceDepth(v.x,v.y)+.009]});
     cord(head,hair,path,.012);
     cord(head,hair,brow,.023);
     for(const [x,y] of [[.035,-.119],[.089,-.096],[.061,-.087],[.115,-.127]])ball(head,0x8e4737,cx+x*s,cy+y,faceDepth(cx+x*s,cy+y),.008,.008,.008);
   }
   const breadth=P('bridge'),tip=.435+.125*P('nose');
   loft(head,skin,[[-.018,.052*breadth,.033,.447],[.026,.092*breadth,(tip-.405)/2,(tip+.405)/2],[.077,.071*breadth,(tip-.418)/2,(tip+.418)/2],[.25,.04*breadth,.049,.431],[.332,.043,.028,.436]],.72,10);
   for(const s of [-1,1]){
     ball(head,skin,.069*breadth*s,.018,tip-.08,.043*breadth,.035,.038);
     ball(head,0x784138,.055*breadth*s,.002,tip-.048,.017,.007,.012);
   }
   const upperLip=[],lowerLip=[];
   for(let j=0;j<=14;j++){
     const u=(j-7)/7,x=.159*P('mouth')*u;
     const y=-.086+.059*P('smile')*u*u;
     const z=faceDepth(x,y)+.006;
     const gap=.069*P('lip')*(1-u*u);
     upperLip.push([x,y+.26*gap,z+.004]);
     lowerLip.push([x,y-.74*gap,faceDepth(x,y-.74*gap)+.009]);
     if(j!==0&&j!==14&&gap>.002)ball(head,0x4c2432,x,y-.22*gap,z,.022,gap*.55,.017);
   }
   cord(head,lip,upperLip,.014);cord(head,0xa84b46,lowerLip,.012);
   // Clumped hair, tapered side locks, a tied crown and three headwear options.
   const hairpiece=bone(head,0,.507,-.075),fh=o.hat<2?hairScale:1;
   ball(hairpiece,hair,0,-.065,-.19,.457,.57,.324,0,22);
   ball(hairpiece,hair,0,.18,0,.461+.055*(fh-1),o.hat>=2?.346:.273+.138*fh,.522,0,24);
   for(const s of [-1,1]){
     ball(hairpiece,hair,s*.368,.011,.078,.099,.251,.254,s*-12);
     ball(hairpiece,lock,s*.405,-.136,.169,.049,.159,.079,s*-7);
   }
   if(o.hat<2){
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
 return {mesh,headAt,wristAt,height,span};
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
 scene.add(new T.HemisphereLight(0xfffaf0,0xffdbcd,1.26));
 function light(x,y,z,c,power){const l=new T.DirectionalLight(c,power);l.position.set(x,y,z);scene.add(l)}
 light(-3,6,5,0xffead3,2.13);light(4,4,-3,0xfff3db,2.64);light(2,1,3,0xdbeeff,.46);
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
 let object,design,shot,flat,key;
 function set(item,values){
   const next=JSON.stringify([item.id,values]);
   if(next===key)return;
   const o=Object.fromEntries(item.keys.map((k,i)=>[k,values[i]]));
   const nextDesign=model(o);
   if(object){scene.remove(object);object.geometry.dispose()}
   design=nextDesign;shot=item.shot;flat=o.finish===1;
   object=new T.Mesh(design.mesh,material);scene.add(object);key=next;
   for(const [i,s] of [0,-1,1].entries())marks[i].position.set(s*design.span,-.001,.13);
   canvas.setAttribute('aria-description',item.title+'. '+item.watch);
 }
 function draw(){
   const mode=view.shot==='auto'?shot:view.shot;
   const target=mode==='head'?design.headAt:mode==='hand'?design.wristAt:new T.Vector3(0,design.height*.49,0);
   const v=(mode==='head'?1.17:mode==='hand'?.68:design.height*.583)/view.zoom;
   camera.top=v;camera.bottom=-v;camera.right=v*1.55;camera.left=-camera.right;
   camera.position.setFromSpherical(new T.Spherical(25,PI/2-view.pitch*rad,view.yaw*rad)).add(target);
   camera.lookAt(target);camera.updateProjectionMatrix();object.material=view.ink||flat?black:material;
   renderer.render(scene,camera);
 }
 function button(name,fn){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{fn();redraw()};tools.append(b);return b}
 const angle=yaw=>{view.yaw=yaw;view.pitch=0};
 button('Front',()=>angle(0));button('Three-quarter',()=>angle(38));button('Profile',()=>angle(90));
 for(const [title,mode] of [['Full body','body'],['Portrait','head'],['Hand','hand']])button(title,()=>{view.shot=mode;view.zoom=1});
 const ink=button('Ink',()=>{view.ink=!view.ink;updateInk()});ink.title='Temporarily show both views as silhouettes';inkButtons.add(ink);updateInk();
 function move(x,y,z=1){view.yaw+=x;view.pitch=clamp(view.pitch+y,-22,42);view.zoom=clamp(view.zoom*z,.65,2.5);redraw()}
 button('−',()=>move(0,0,.85)).setAttribute('aria-label','Zoom out');
 button('+',()=>move(0,0,1/.85)).setAttribute('aria-label','Zoom in');
 let x,y;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){move((x-e.clientX)*240/canvas.clientWidth,(e.clientY-y)*84/canvas.clientHeight);x=e.clientX;y=e.clientY}};
 canvas.onkeydown=e=>{
   const args={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowDown:[0,-4],ArrowUp:[0,4],'+':[0,0,1.1],'=':[0,0,1.1],'-':[0,0,.91]}[e.key];
   if(e.key==='Home')reset();else if(args)move(...args);else return;
   e.preventDefault();
 };
 function reset(){resetCamera();updateInk();redraw()}
 set(initial,initialValues);
 return {set,draw,reset,saveView:()=>({...view}),restoreView(data){
   if(!data)return;
   const {number}=window.guideState;
   view.yaw=number(data.yaw,-1e8,1e8,-15);view.pitch=number(data.pitch,-22,42,4);view.zoom=number(data.zoom,.65,2.5,1);
   if(['auto','body','head','hand'].includes(data.shot))view.shot=data.shot;
   view.ink=data.ink===true;updateInk();
 },dispose(){
   inkButtons.delete(ink);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});map.dispose();black.dispose();material.dispose();renderer.dispose();canvas.remove()
 }};
}
window.guide={title:'Character design & anatomy',noun:'studies',items,pairs,mount,sources,
 description:'An original, fully dressed adult mountain courier on a rotating 3D stand. Adjust proportions, posture, features and clothing.',
 intro:'Drag to orbit or use the arrow keys. Use Portrait or Hand for detail. Reset view restores automatic framing. Ink temporarily flattens both views. The percentages describe this stylized adult model. Extreme combinations can intersect.',
 extraFields:'More character controls'};
})();
