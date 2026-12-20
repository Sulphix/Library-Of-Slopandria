// Original cutaway studies. Dimensions are illustrative model metres.
(()=>{
'use strict';
const T=THREE;
const items=[],sources={},fields={};
function field(k,title,range,d,help=''){
 const choices=typeof range==='string'?range.split('|'):null;
 const [min,max,step,unit='']=choices?[0,choices.length-1,1]:range;
 fields[k]=[title,min,max,d,step,unit,help,choices||undefined];
}
const m=' m';
field('w','Room width',[4.8,7.2,.2,m],5.8,'The walls move. Seat sizes stay fixed.');
field('d','Room depth',[3.6,6,.2,m],4.4,'The seating group follows the rear wall.');
field('h','Wall height',[2.4,3.8,.1,m],3,'The open top lets you see the plan.');
field('width','Sofa width',[1.6,3.4,.1,m],2.4);
field('depth','Sofa depth',[.7,1.3,.05,m],.9);
field('back','Back above seat',[.26,.74,.02,m],.42);
field('feet','Leg length',[.02,.34,.02,m],.18,'The seat and arms rise with the base.');
field('leg','Seat supports','Tapered|Square|Recessed base|Steel runners',0);
field('pads','Cushions per row',[1,4,1],3);
field('tuft','Back treatment','Plain|Buttoned|Channels',0);
field('pillows','Throw pillows',[0,4,1],2);
field('chair','Extra seats','None|Right chair|Pair',1);
field('turn','Chair rotation',[0,160,5,'°'],120,'Zero faces the front edge. Each chair turns inward.');
field('spread','Chair offset',[1.2,2.4,.1,m],1.7,'Distance from the sofa centerline to each side chair center.');
field('front','Chair row',[1.4,3.4,.1,m],2.3,'Measured from the back wall.');
field('float','Behind sofa',[.1,1.5,.1,m],.2,'Gap between the wall and the back of the sofa.');
field('shift','Group shift',[-.7,.7,.1,m],-.2,'Move the sofa, rug, table and chairs as one group.');
field('gap','Table gap',[.1,1,.05,m],.45,'From sofa front to table edge. Check reach in Plan.');
field('table','Coffee table','Rectangle|Ellipse|Round|Twin discs',1);
field('span','Table width',[.6,1.8,.1,m],1.3,'Round tables change depth as well.');
field('rise','Table height',[.22,.68,.02,m],.38);
field('rug','Rug width',[1,4.6,.2,m],3.4);
field('length','Rug depth',[.8,3.4,.2,m],2.2);
field('weave','Rug motif','Solid|Bands|Medallion|Offset blocks|Diamond grid',3);
field('floor','Floor module','Long boards|Cross boards|Square tile|Checkerboard|Bound mats|Herringbone|Chevron|Basket parquet',0);
field('pitch','Floor spacing',[.12,.6,.04,m],.2,'Changes the short side of each module.');
field('wood','Wood tone','Oak|Walnut|Ebony|Cherry|Ash',1);
field('finish','Furniture surface','Satin wood|Lacquer|Marbled stone|Color blocks',0);
field('paint','Back wall','Chalk|Clay|Bottle green|Dusty blue|Ochre|Charcoal|Oat|Blush',6);
field('lining','Wall treatment','Plain|Wainscot|Full panels|Slats|Botanical paper|Steps|Whiplash paper|Gilded panels',0);
field('repeat','Wall divisions',[3,10,1],5,'Choose a wall treatment to expose its repeat.');
field('palette','Textile palette','Amber & teal|Linen & sage|Wine & gold|Ink & white|Primary brights|Earth tones|Blue greens|Stone shades',0);
field('reverse','Seat colors','Main sofa|Swap upholstery',0);
field('storage','Storage','None|Low sideboard|Open bookcase|Tall cabinet',1);
field('objects','Shelf contents',[0,5,1],3,'Books and vessels need a storage unit.');
field('art','Framed prints',[0,5,1],2);
field('scale','Print width',[.36,1.28,.04,m],.8,'A wide grouping can extend beyond the wall.');
field('hang','Print center',[1.2,2.6,.05,m],1.7);
field('green','Foliage','None|One pot|Two pots',1);
field('window','Window width',[1.2,3.2,.2,m],2.6);
field('grid','Window pattern','Picture|Six panes|Small lights|Lattice',1);
field('drape','Curtain coverage',[0,100,5,'%'],15,'The two panels move in from opposite sides.');
field('drop','Curtain length','To sill|To floor',1);
field('light','Sun strength',[0,160,5,'%'],90);
field('sun','Sun elevation',[12,66,2,'°'],28);
field('fill','Ambient level',[10,140,5,'%'],85);
field('lamp','Reading light',[0,160,5,'%'],25);
field('accent','Picture light',[0,150,5,'%'],0);
field('temp','Lamp color','Amber|Warm white|Cool white',1);
field('shade','Reading fixture','Linen drum|Globe|Cone',0);
field('beam','Beam spread',[16,118,2,'°'],62,'Full angle of the picture light. Raise Picture light to see its effect.');
field('setback','Light to wall',[.2,2.4,.1,m],1.4,'Horizontal offset from the rear wall. The aim point stays at Print center.');
field('feather','Beam softness',[0,100,5,'%'],70,'Smooth the edge inside the cone of the picture light.');
let group;
function add(id,title,refs,config,order,why,watch,limit,prompt){
 const keys=[...new Set([...order.split(' '),...Object.keys(fields)])];
 const spec=keys.map(k=>{const f=fields[k].slice();f[3]=config[k]??f[3];return f});
 items.push({id,title,group,keys,fields:spec,refs,why,watch,limit,prompt:prompt+' Keep the other room settings fixed. Compare the same camera view and check the plan.'});
}
group='Design traditions';
add('mid-century','Mid-century modern','dcw miller',{shade:1},'palette wood feet table art',
'Visible legs lift the seat mass away from the floor. Warm timber and strong color blocks make separate pieces easy to read.',
'Look through the gap beneath the sofa, then compare the curved tabletop to the straight sideboard.',
'Mid-century designers also used plastics, metals and molded shells. A tapered leg alone cannot date a chair.',
'Give the lounge an airy mid-century reading with splayed supports, a walnut oval table and one contrasting chair.');
add('danish','Danish modern','danish danish2',{palette:1,wood:0,lining:3,art:1,scale:.92,feet:.24,pads:2,shade:0,weave:0},'wood leg feet palette lining',
'Pale wood repeated at the wall and seat base ties the furniture to the shell. The plain rug leaves room for grain and joinery.',
'Change ash to walnut, keeping the soft seat colors.',
'The chair archive includes many materials and approaches. This is a timber-focused interpretation.',
'Make pale timber frames and a restrained woven palette the focus of a Danish modern seating group.');
add('bauhaus','Tubular modernism','breuer tube',{palette:3,wood:2,leg:3,finish:1,floor:2,pitch:.48,grid:0,paint:0,pillows:0,weave:1,art:1,shade:1,table:0,tuft:0},'leg feet palette grid table',
'A bent-looking outline separates the frame from the upholstered mass. Open runners let the floor read through the chair.',
'Look near the ground in the Seat view. Swap runners for a plinth.',
'The runners are visual studies, without a cantilever load model.',
'Expose a continuous tubular seat frame and simplify the cushions into planar volumes.');
add('art-deco','Art Deco','deco deco2',{paint:2,lining:5,reverse:1,wood:2,finish:2,palette:2,leg:2,tuft:2,art:1,scale:.96,shade:1,table:2,weave:2,grid:0,accent:40},'lining tuft palette table finish',
'Vertical upholstery channels echo the stepped feature wall. A polished table gives a second, smaller focal point.',
'Find the repeated setbacks framing the single print.',
'Art Deco includes many regional variants. Geometric detailing is one strand.',
'Use stepped wall trim, channeled upholstery and a pale stone table for a geometric Deco interior.');
add('crafts','Arts and Crafts','crafts morris',{lining:4,paint:6,palette:5,wood:3,leg:1,table:0,grid:2,storage:2,weave:1,art:1,pads:2},'lining repeat wood grid leg',
'Leaf motifs carry a natural theme into the room while square chair supports echo the window divisions.',
'Change the wallpaper spacing, then reduce the number of window divisions.',
'Visible craftsmanship goes beyond a decorative motif. This study cannot show labor or manufacturing conditions.',
'Carry a branching leaf repeat across the plaster wall and emphasize the exposed timber seat frames.');
add('shaker','Shaker-inspired restraint','shaker',{paint:0,palette:5,wood:0,leg:1,grid:1,lining:0,pillows:0,art:0,table:0,storage:3,objects:0,weave:0,green:0,pads:1},'storage leg pillows palette wood',
'Fewer decorative objects place the focus on plain working surfaces, cupboard doors and repeated proportions.',
'Compare the storage outline with and without objects on display.',
'This contemporary sofa room does not reproduce a Shaker communal dwelling or its religious context.',
'Emphasize practical timber storage and simple square supports. Remove decorative clutter.');
add('classical','Neoclassical paneling','cabris lauzun',{paint:0,lining:2,repeat:5,art:1,scale:.84,shift:0,wood:3,tuft:1,chair:2,palette:2,table:1,weave:2,storage:0},'repeat lining tuft chair paint',
'Repeated frames divide the wall into bays. A central print makes their axis easier to see.',
'Use Elevation. Switch between an odd and even number of wall divisions.',
'Raised frames suggest a panel rhythm. Historical rooms also use relief carving, doors and pilasters.',
'Center the main artwork within a formal bay system and flank the table with matching chairs.');
add('memphis','Memphis-inspired geometry','memphis group',{paint:7,wood:2,palette:4,leg:2,finish:3,table:3,shade:2,grid:0,weave:3,art:3,scale:.6,floor:3,pitch:.44,pillows:3},'finish palette floor table shade',
'Color separates the table discs and breaks storage into distinct pieces. Mixed scales pull attention between surfaces.',
'Switch the coffee table from two discs to one rectangle.',
'A colorful room alone does not establish a connection to the historical Milan collective.',
'Combine bright, mismatched geometric volumes with a graphic tiled floor and an offset pair of tables.');
add('modular','Mat and lattice rhythm','shoin',{paint:6,wood:1,palette:1,leg:2,feet:.04,back:.28,grid:3,table:0,art:1,scale:.56,storage:0,green:1,floor:4,pitch:.48,weave:0,rug:1.6,length:1,lining:3,repeat:3,drop:0,drape:0,rise:.24},'floor grid back rise feet',
'A low furnishing line leaves the window grid and the seams of bound mats visible as separate scales.',
'Switch to Plan and compare the room grid with the table outline.',
'The sofa and printed wall belong to this hybrid study. The floor does not reconstruct a traditional tatami layout.',
'Use regular bound floor modules, low seating and a fine window lattice. Show where the grid stops at each wall.');
group='Space planning';
add('conversation','Conversation group','layout sofa',{chair:2,turn:115,spread:1.6,front:2.2,shift:0,storage:0},'turn spread front chair gap',
'Turning seats inward creates overlapping fields of view. Seating distance changes independently of orientation.',
'Choose Plan. Project a line out from the front edge of each seat.',
'Facing one another does not guarantee comfort. Table edges can still crowd knees.',
'Angle two chairs toward the sofa and keep a clear approach to each seat.');
add('aisle','Circulation strip','london layout',{w:6.4,shift:-.5,spread:1.5,storage:0},'w shift spread turn front',
'Moving the whole group left opens a strip along the right edge. Chair rotation changes how far its footprint extends into that strip.',
'Use Plan and compare the right margin with the chair turned to 45° and 90°.',
'The readout measures the seating envelope. It omits other objects and does not check accessible routes.',
'Reserve a continuous right-side passage beside the seating group. Inspect the narrowest spot after turning the chair.');
add('floating','Floating furniture','layout london',{d:5.6,float:1.1,front:3.2},'float d front depth gap',
'Pulling the sofa forward creates space behind its back and makes the sofa itself mark a boundary.',
'In Plan, increase Behind sofa and watch the route shrink in front of the table.',
'A gap behind the sofa needs useful access at its ends.',
'Use the sofa back to define a second zone and preserve a route behind it.');
add('reach','Table reach','layout table',{gap:.3,span:1.5,table:0},'gap span depth rise width',
'Moving the table closer shortens the reach from the seat while reducing open knee space.',
'Use the Seat and Plan views. Compare the nearest edge with the reach from an end cushion.',
'The model has no individual arm lengths or seated posture.',
'Move the table to within easy reach of the main seats while leaving room to stand.');
add('zone','Rug as boundary','rug rug2',{rug:4.2,length:2.6,chair:2,shift:0},'rug length spread front width',
'A continuous textile visually groups seats that share its edge. An undersized rug can isolate just the table.',
'Count how many seat fronts touch the rug in Plan.',
'Bigger rugs may crowd adjacent zones. Check the floor margin too.',
'Extend the rug beneath the front supports of each chair to mark the conversation zone.');
add('compact','Compact footprint','sofa layout',{w:4.8,d:3.6,width:1.8,span:.9,gap:.3,spread:1.4,rug:2.4,length:1.6,storage:0,pads:2,front:2},'width w d span chair',
'Reducing the largest piece can preserve open floor even when the shell shrinks.',
'Compare the loveseat and three-seat widths against the end walls.',
'Room fit says little about delivery through stairs and doorways.',
'Fit a compact loveseat and short table while keeping a route along the open edge.');
add('volume','Proportions in section','principles london',{h:3.6,w:5.2,back:.58,hang:2},'h w back hang d',
'Wall height changes the space above a fixed silhouette. Tall furniture occupies more of the same elevation.',
'Use Elevation and compare blank wall above the print with wall below it.',
'This cutaway omits the ceiling, so the enclosure is easier to read in elevation.',
'Make the room feel tall by increasing wall height against a fixed seat and artwork scale.');
add('book','Reading corner','lighting storage',{storage:2,objects:5,chair:1,turn:80,front:2.2,lamp:130,light:35},'storage objects turn lamp front',
'The tall storage unit, seat and local light form distinct activity cues inside a larger room.',
'Trace the route between the shelves and the chair, then look for the brightest seat.',
'The lamp sits beside the sofa. Lighting another chair may require a separate fixture.',
'Group books near the side seat and place a dedicated light beside the sofa reading spot.');
group='Furniture details';
add('profile','Sofa silhouette','danish dcw',{back:.62,pads:2},'back width depth pads feet','The back changes the horizon behind seated figures. A wide, low piece emphasizes horizontal lines.','Compare Elevation and Seat.','Seat height and posture also affect comfort.','Give the sofa a longer, lower silhouette while retaining its seat depth.');
add('base','Exposed frame or plinth','breuer shaker',{leg:2,feet:.24},'leg feet width wood palette','A recessed block fills the shadow beneath the seat. Thin supports reveal the floor beyond.','Watch the band under the cushions.','Support capacity is outside the model.','Ground the sofa on a recessed base and compare its apparent weight with a tapered frame.');
add('buttons','Button tufting','tuft',{tuft:1,back:.56,pads:2,pillows:1},'tuft pads back palette pillows','A grid of small buttons breaks the broad surface into intervals. Channels produce continuous ribs instead.','Use Seat. Compare the highlights across each back.','The model suggests indentations with buttons alone.','Replace the unbroken back cushions with a two-row button rhythm.');
add('channel','Channel upholstery','deco tuft',{tuft:2,pads:1,pillows:0},'pads tuft back width palette','Parallel rounded panels create smaller repeated highlights than broad cushions.','Increase cushion count while watching rib width.','Visible ribs do not specify seam construction.','Use vertical padded channels across the sofa back and keep the seat smooth.');
add('oval','Table perimeter','table layout',{table:1,span:1.6},'table span gap rise spread','An oval removes the corners of a rectangle within the same bounding box.','Compare the paths past the table corners in Plan.','Round and twin tops use different depths.','Round off the table ends to free the diagonal approach.');
add('nested','Overlapping tops','table principles',{table:3,finish:3},'table rise span gap finish','Overlapping discs separate two heights within one footprint.','Inspect the overlap from Plan and Seat.','These fixed discs do not slide.','Make two offset coffee surfaces with one lower companion.');
add('display','Open display','storage',{storage:2,objects:5,art:1},'storage objects wood finish art','An open shelf exposes many small edges. A cupboard hides them behind a simpler front.','Count visible book spines after switching storage.','Capacity is not measured.','Replace open shelves with closed doors while preserving the timber tone.');
add('still-life','Object grouping','principles storage',{storage:1,objects:5,green:2,pillows:3},'objects storage green art pillows','Items grouped by height make several small silhouettes read as a single cluster.','Compare a bare top to five levels of contents.','The slider represents density rather than item count.','Cluster books and a vessel on the sideboard and leave breathing room around them.');
group='Surface and color';
add('boards','Board direction','elements tiles',{pitch:.28},'floor pitch wood rug length','Parallel floor seams lead the eye along a room axis.','Switch long to cross boards in Plan.','The seam pattern says nothing about structural joists.','Run the long boards toward the rear wall and compare the width impression.');
add('tile','Tile scale','tiles',{floor:3,pitch:.4,rug:2.2},'pitch floor wood rug length','Smaller modules add repeated edges per unit area.','Count squares along the front.','The pattern ignores grout dimensions.','Increase the checker module until each tile reads clearly from the doorway.');
add('stone','Polished surfaces','shader',{finish:2,table:0,span:1.6},'finish table span rise light','A pale veined top stands out against upholstery and catches a local highlight.','Use Seat to compare lacquer and stone.','This switch changes pattern and color as well as roughness.','Add pale marbled stone to the tabletop and storage cap.');
add('dado','Lower wall paneling','cabris',{lining:1,paint:3},'lining paint repeat wood h','A horizontal cap splits the back wall into a protected-looking base and a taller upper field.','Find the cap behind the sofa.','This model illustrates a visual division only.','Add a timber paneled dado below the painted wall.');
add('slats','Vertical battens','principles',{lining:3,repeat:7},'repeat lining wood paint sun','Thin repeated strips produce a rhythm of highlights and shadows.','Increase the divisions while watching the outer bays.','Fine slats can shimmer from far away.','Repeat vertical timber strips across the wall with narrow consistent gaps.');
add('paper','Botanical repeat','morris',{lining:4,repeat:6,art:1,paint:6},'repeat lining paint art scale','Repeated stems and leaves form a larger field when individual motifs become small.','Find one stem and follow its next repetition.','The motif is original and excludes historical production steps.','Use an evenly spaced branching repeat behind one print.');
add('medallion','Rug medallion','carpet',{weave:2,table:0,span:.8},'weave rug length palette gap','A centered motif creates an axis that can compete with the table.','Use Plan to see which pattern survives under the table.','Resizing this sample stretches the motif.','Frame a central rug motif with a border that stays visible around the table.');
add('contrast','Color contrast','elements harmony',{palette:0,paint:3},'palette reverse paint wood pillows','Warm and cool textile blocks separate adjacent seats. Swapping the larger block changes the dominant hue.','Reverse the seat colors with paint fixed.','Hue and lightness both change in these swatches.','Put a warm dominant seat against a cooler supporting color.');
add('tonal','Tonal layering','elements harmony',{palette:7,paint:0,wood:4,weave:1},'palette reverse paint wood weave','Related low-chroma surfaces rely on lightness changes and texture to separate forms.','Look at the boundary between the pale seat and rug.','Similar tones can merge under dim light.','Use stone shades with a clear dark-to-light sequence.');
group='Wall composition';
add('axis','Bilateral balance','principles',{chair:2,shift:0,storage:0,art:1,green:0},'shift chair art spread turn','Matching chairs distribute similar masses across an axis.','Use Elevation. Find the asymmetry that the lamp introduces.','Equal objects can have unequal visual weight in perspective.','Balance the seating around one centered print.');
add('counterweight','Asymmetric balance','principles',{chair:1,storage:2,green:2,shift:-.5},'shift storage green art palette','A tall cabinet on one side can counter a cluster of smaller forms on the other.','Squint and compare dark areas at each end.','Balance depends on the viewpoint.','Balance the bookcase with plants and a shifted seating group.');
add('gallery','Gallery rhythm','principles elements',{art:4,scale:.6},'art scale hang paint lining','A sequence of equal frames creates repeated intervals.','Compare an even and odd count above the sofa.','A large print group can exceed the available wall.','Use four equally spaced prints with one shared center height.');
add('focal','Focal artwork','principles',{art:1,scale:1.2,paint:5,accent:85},'scale hang accent paint art','Large scale and contrast make a print stand apart from the wall.','Compare a single large print with several small ones.','A bright window can still dominate.','Emphasize one large print on a dark wall with a local light.');
group='Light and windows';
add('daylight','Window daylight','day',{sun:22,light:125},'sun light window grid drape','An opening clips direct light into a moving patch. Higher rays reach the floor sooner.','Follow the window-bar shadows across the rug.','This directional source has no geographic or seasonal calibration.','Let low daylight enter from the left and trace the mullions across the floor.');
add('curtains','Curtain coverage','curtain day',{drape:50},'drape drop window grid light','Pulling the panels together narrows the central opening. Hem height changes how much wall remains visible.','Check both side panels at the sill.','The fabric is modeled as opaque.','Frame a narrow view with floor-length pleated drapes.');
add('lattice','Window divisions','shoin day',{grid:3,light:135},'grid window drape sun light','Small panes repeat the opening at finer scales and divide the sun patch.','Compare a clear opening and a lattice.','Fine shadows soften at the shadow map resolution.','Replace a single large pane with a regular fine lattice.');
const evening={fill:30,light:0,lamp:115,accent:55,temp:0};
add('layers','Layered lighting','lighting',evening,'fill lamp accent temp light','Broad fill exposes the room. A local pool marks the seat while a second light marks the print.','Turn the two local lights down one at a time.','Display values are relative and cannot predict illuminance.','Layer subdued ambient light with a reading pool and focused art light.');
add('task','Task lighting','lighting',{...evening,accent:0},'lamp temp shade fill palette','A lamp next to the sofa brightens one arm more than the other.','Look at the near pillow as you dim the lamp.','Shade choices change silhouette only.','Concentrate a warm reading light beside the left cushion.');
add('accent','Accent lighting','lighting principles',{...evening,art:1,accent:115,lamp:25},'accent temp fill paint scale','A spot near the wall changes the contrast between the print and nearby paint.','Watch the falloff above and beside the frame.','A bright image can lose highlight detail.','Wash the main print with a focused accent above a dimmer room.');
add('temperature','Lamp warmth','cct lighting',{...evening,temp:2},'temp fill lamp accent paint','Changing the color of local sources shifts the apparent color of nearby materials.','Compare amber with cool white on the same chalk wall.','These RGB approximations do not measure color rendering.','Compare warm and cool artificial light on unchanged furniture and paint.');
group='Parquet layouts';
const parquet={floor:5,wood:0,pitch:.16,rug:1.6,length:1.2,chair:0,table:2,span:.8};
[
 ['herringbone','Herringbone parquet',5,'Square-ended boards meet the sides of neighboring boards at right angles. The corners step around each other.',
  'Use Plan and follow a single short end until it hits a long edge.','At a distance the stagger can resemble a continuous chevron.','Lay a herringbone parquet floor with square-ended boards. Check each short edge against the next long edge.'],
 ['chevron','Chevron parquet',6,'Angled ends meet along straight seams, forming uninterrupted V shapes.',
  'Look for continuous seams through the points of the Vs.','A mirrored texture without end joints can look like a printed zigzag.','Build a chevron layout with matching angled cuts meeting along straight seams. Keep the plank width fixed.'],
 ['basket-parquet','Basket parquet',7,'Groups of parallel strips turn a quarter turn in adjacent squares, forming a larger woven pattern.',
  'Find a group of three, then check the next square across.','This block variant omits the small contrasting inserts found in some basket patterns.','Turn three-strip squares in alternating directions. Check both axes of the floor grid.']
].forEach(([id,title,floor,...text])=>add(id,title,'parquet basket',{...parquet,floor},'floor pitch wood rug w',...text));

group='Decorative interiors';
add('aesthetic','Aesthetic Movement','aesthetic',{lining:4,wood:2,paint:6,palette:6,storage:2,objects:5,art:3,weave:4},
 'lining storage objects wood repeat',
 'Dark furniture edges, patterned walls and displayed objects give the eye multiple small groups to explore.',
 'Compare the density around the shelf with the quieter sofa cushions.',
 'This modern arrangement quotes selected British interiors. Pattern alone cannot place an object historically.',
 'Layer a botanical wall, dark frames and grouped ceramics in a contemporary Aesthetic Movement study.');
add('whiplash','Art Nouveau whiplash','nouveau',{lining:6,repeat:5,wood:3,art:1,paint:6,palette:6,table:1,shade:1},
 'lining repeat palette paint table',
 'A stem bends one way and then sweeps back, carrying the eye through a continuous organic curve.',
 'Trace a tall line behind the sofa and compare its turn with the oval table.',
 'The illustration isolates a single motif from a much broader design movement.',
 'Carry a flowing whiplash curve through a botanical repeat. Keep the rest of the wall quiet enough to follow the stems.');
add('boiserie','Gilded boiserie','boiserie',{lining:7,paint:0,palette:2,art:1,wood:1,repeat:4,table:1,chair:2},
 'lining repeat paint art palette',
 'Applied panel borders pick up the light against the pale wall, dividing the room into framed bays.',
 'Compare the nested gold borders with the plain upright panels.',
 'The trim simplifies carved and gilded woodwork. It does not reconstruct the ornamental relief of a period room.',
 'Frame the wall with nested gilded panels and small corner ornaments. Preserve the central print and inspect the highlights.');

group='Light distribution';
const wallLight={...evening,art:1,accent:125,lamp:0,temp:1,paint:6,fill:25};
[
 ['narrow-spot','Narrow beam',26,1.4,35,'A small cone concentrates the patch around one object, keeping the surrounding wall darker.',
 'Widen the beam until it reaches the frame corners.','An overly narrow beam can leave half the artwork dark.','Aim a narrow spot at the central print. Adjust the beam to cover the artwork while limiting spill.'],
 ['wall-wash','Broad wall light',102,1.4,65,'A broad cone spreads a continuous pool over several areas of the wall.',
 'Compare the illuminated width at the same setback.','A single circular beam cannot deliver the uniformity of a purpose-built row of wallwashers.','Broaden the pool across the wall. Keep the lamp position and inspect the falloff at the edges.'],
 ['grazing','Grazing light',54,.3,55,'A light close to a wall meets the surface at a shallow angle, picking out projecting trim.',
 'Move the source away and watch the contrast on the slats.','A perfectly smooth wall has little relief to reveal. This is a spotlight approximation.','Aim a close light down a slatted wall and check the relief against a more distant source.']
].forEach(([id,title,beam,setback,feather,...copy])=>add(id,title,'grazing lighting',
 {...wallLight,beam,setback,feather,...(id==='grazing'?{lining:3,art:0}:{})},'beam setback feather accent lining',...copy));

const pairs=[
 ['herringbone','chevron','Stepped or continuous V?','In Plan, look for a short end against a long edge or two ends meeting in line.'],
 ['narrow-spot','wall-wash','Spot or spread?','Compare the outline around the same print.'],
 ['aesthetic','whiplash','Compare the botanical repeats','Follow a single stem from the sofa to the ceiling.'],
 ['mid-century','danish','Two modern palettes','Look for the repeated wood tones.'],
 ['art-deco','memphis','Geometric traditions','Compare the symmetry and palette of each room.'],
 ['conversation','aisle','Seats or circulation?','Use Plan and check the right edge.'],
 ['buttons','channel','Buttons or channels?','Use Seat to inspect the cushion surface.'],
 ['contrast','tonal','Hue or value?','Check the sofa edge.'],
 ['axis','counterweight','Two kinds of balance','Compare the visual mass on either side.'],
 ['daylight','layers','Day or evening?','Look at the source of the brightest patch.'],
 ['task','accent','Reading or display?','Watch the brightest surface shift.']
];
const palettes=[
 [0xbd592d,0x276965,0xf5c361,0xffefd1],[0xd8ceb8,0x698676,0xb87747,0xf9eed8],
 [0x88364c,0x28505b,0xd4a03e,0xf3dbbe],[0x343b40,0xb9c2c1,0xc64a28,0xfffef2],
 [0x206ead,0xec4545,0xfebe25,0xffdfd7],[0x6a764f,0x9e4735,0xd29b50,0xead6b6],
 [0x497e93,0x29665c,0x80b9ac,0xe7eece],[0xc4b9aa,0x777366,0x544e4c,0xece7de]
];
const woods=[0xc99459,0x864723,0x3c2a2a,0x9f4528,0xdbbc8f];
const colors=[0xf7f4e8,0xc47e5f,0x275647,0x7797a2,0xd8a04f,0x34383b,0xeacdac,0xe9aa9f];
const pi=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),signs=[-1,1];
const view={};
// Both sides of a comparison use the same camera, including the detail target.
function pose(a=.48,b=.48,z=1,x=0,y=1.36,depth=0){Object.assign(view,{a,b,z,x,y,depth})}
pose();
function mount(root,tools,initial,values,redraw){
 const fast=location.search==='?check',canvas=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(fast?465:1395,fast?300:900,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Open-front room. Drag or use arrows to orbit. Press plus and minus to zoom. Home resets the view.');
 root.append(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,65);
 scene.background=new T.Color(0xeae6db);
 const sky=new T.HemisphereLight(0xfffaf0,0xffd9ba,1);
 const sun=new T.DirectionalLight(0xffefcf,1);
 const soft=new T.DirectionalLight(0xe9f3ff,.5);
 soft.position.set(1,4,5);
 sun.castShadow=true;
 const shadow=sun.shadow;
 shadow.mapSize.setScalar(fast?512:1536);shadow.bias=-.0002;shadow.normalBias=.008;
 Object.assign(shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:22});
 const lamp=new T.PointLight(),spot=new T.SpotLight(),secondary=new T.SpotLight();
 scene.add(sky,sun,soft,lamp,spot,spot.target,secondary,secondary.target);
 const cube=new T.BoxGeometry(),round=new T.BoxGeometry(1,1,1,8,8,8);
 const pos=round.attributes.position,normal=round.attributes.normal,v=new T.Vector3(),p=new T.Vector3();
 for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i);p.copy(v).clampScalar(-.37,.37);v.sub(p).normalize();normal.setXYZ(i,v.x,v.y,v.z);
   p.addScaledVector(v,.13);pos.setXYZ(i,p.x,p.y,p.z);
 }
 const rod=new T.CylinderGeometry(1,1,1,20),pot=new T.CylinderGeometry(1,.74,1,24),ball=new T.SphereGeometry(1,20,12),plane=new T.PlaneGeometry();
 const base=new T.MeshStandardMaterial({roughness:.83}),shine=new T.MeshStandardMaterial({roughness:.25,metalness:.22}),bright=new T.MeshBasicMaterial();
 const mat={};
 function surface(name,size,paint,o={}){
   const tile=document.createElement('canvas');tile.width=tile.height=size;
   const c=tile.getContext('2d');
   const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const m=mat[name]=new T.MeshStandardMaterial({map,roughness:.82,...o});
   m.paint=f=>{c.save();c.scale(size/512,size/512);f(c);c.restore();map.needsUpdate=true};
   if(paint)m.paint(paint);return m
 }
 let random=7;function rng(){random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296}
 const grain=surface('wood',256,c=>{
   c.fillStyle='#fff9f3';c.fillRect(0,0,512,512);
   for(let i=0;i<260;i++){const y=rng()*512;c.strokeStyle='rgba(87,41,12,'+rng()*.23+')';c.lineWidth=.5+rng()*3;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(170,y+8*rng(),350,y-rng()*17,512,y);c.stroke()}
 });
 const fabric=surface('weave',256,c=>{
   c.fillStyle='#fff';c.fillRect(0,0,512,512);c.fillStyle='#68422920';
   for(let i=0;i<512;i+=5){c.fillRect(i,0,1.4,512);c.fillRect(0,i,512,1.1)}
 });
 const stone=surface('marble',256,c=>{
   c.fillStyle='#f8f4e9';c.fillRect(0,0,512,512);
   for(let i=0;i<24;i++){let x=rng()*700-210;c.beginPath();c.moveTo(x,0);
     for(let j=0;j<68;j++){x+=rng()*21-7;c.lineTo(x,j*8)}
     c.strokeStyle='#8c77702b';c.lineWidth=rng()*5;c.stroke()}
 },{roughness:.3});
 const floor=surface('floor',fast?256:1024),paper=surface('wall',fast?256:1024),rug=surface('rug',512),art=surface('art',256);
 const shadeMap=surface('contact',64,c=>{
   const g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#2d170698');g.addColorStop(.6,'#27160548');g.addColorStop(1,'#29180600');c.fillStyle=g;c.fillRect(0,0,512,512)
 },{transparent:true,depthWrite:false});
 const batches=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0);
 function put(g,m,col,x,y,z,w,h,d,angle=0,rx=0,rz=0,q=null){
   const key=g.id+'-'+m.id;
   let b=batches.get(key);
   if(!b){b={g,m,n:0,mesh:null};batches.set(key,b)}
   if(!b.mesh||b.n>=b.mesh.instanceMatrix.count){
     const old=b.mesh;if(old){scene.remove(old);old.dispose()}
     const mesh=b.mesh=new T.InstancedMesh(g,m,old?b.n*2:64);
     mesh.frustumCulled=false;mesh.castShadow=m!==bright&&m!==shadeMap;mesh.receiveShadow=m!==bright;
     if(old){mesh.instanceMatrix.array.set(old.instanceMatrix.array);mesh.setColorAt(0,new T.Color());mesh.instanceColor.array.set(old.instanceColor.array)}
     scene.add(mesh)
   }
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
   if(q)tmp.quaternion.copy(q);else tmp.rotation.set(rx,angle,rz,'YXZ');
   tmp.updateMatrix();b.mesh.setMatrixAt(b.n,tmp.matrix);b.mesh.setColorAt(b.n,new T.Color(col));b.n++;
 }
 const box=(col,x,y,z,w,h,d,m=base,a=0)=>put(cube,m,col,x,y,z,w,h,d,a);
 const cyl=(col,x,y,z,r,h,m=base,r2=r)=>put(rod,m,col,x,y,z,r,h,r2);
 function bar(c,x,y,z,u,v,w,r,m=base,g=rod){
   const vec=new T.Vector3(u-x,v-y,w-z),length=vec.length();
   put(g,m,c,(x+u)/2,(y+v)/2,(z+w)/2,r,length,r,0,0,0,new T.Quaternion().setFromUnitVectors(up,vec.normalize()))
 }
 function ao(x,y,z,w,d,a=0){put(plane,shadeMap,0xffffff,x,y,z,w,d,1,a,-pi/2)}
 function canvases(o,A,B,C,D,wood){
   const css=color=>'#'+color.toString(16).padStart(6,'0');
   const [a,b,c,d]=[A,B,C,D].map(css);
   floor.paint(ctx=>{
     if(o.floor>=5){
       // Work in strip widths so the modules stay square when the room stretches.
       const nx=o.w/o.pitch,ny=o.d/o.pitch;
       ctx.translate(256,256);ctx.scale(512/nx,512/ny);
       ctx.fillStyle=css(wood);ctx.fillRect(-nx/2,-ny/2,nx,ny);
       function board(x,y,w,h,skew=0){
         ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+skew);
         ctx.lineTo(x+w,y+h+skew);ctx.lineTo(x,y+h);ctx.closePath();
         ctx.fillStyle=rng()>.45?'#fff3c42d':'#4c240634';ctx.fill();
         ctx.lineWidth=.055;ctx.strokeStyle='#372713af';ctx.stroke();
       }
       if(o.floor===5){
         ctx.rotate(pi/4);
         const ix=Math.ceil(nx/Math.SQRT2/2)+3,iy=Math.ceil(ny/Math.SQRT2/6)+2;
         for(let i=-ix;i<=ix;i++)for(let j=-iy;j<=iy;j++){
           const x=i+3*j,y=3*j-i;
           board(x,y,3,1);board(x+3,y,1,3);
         }
       }else for(let i=-Math.ceil(nx/6)-1;i<=nx/6+1;i++){
         if(o.floor===6){
           for(let j=-Math.ceil(ny/2)-5;j<=ny/2+5;j++)
             board(i*3,j*Math.SQRT2+(i%2?3:0),3,Math.SQRT2,i%2?-3:3);
         }else for(let j=-Math.ceil(ny/6);j<=ny/6;j++)
           for(let a=0;a<3;a++)(i+j)%2?board(i*3+a,j*3,1,3):board(i*3,j*3+a,3,1);
       }
       return;
     }
     if(o.floor===1){ctx.translate(512,0);ctx.rotate(pi/2)}
     let dx=o.pitch*512/(o.floor===1?o.d:o.w),dy=o.pitch*512/(o.floor===1?o.w:o.d)*(o.floor<2?6:o.floor===4?2:1);
     ctx.fillStyle=o.floor===4?'#364933':'#665040';ctx.fillRect(0,0,512,512);
     for(let i=0;i<512/dx;i++)for(let j=-1;j<512/dy;j++){
       const x=i*dx,y=j*dy+(o.floor<2&&i%2?.5*dy:0),seam=o.floor===4?2:.78;
       ctx.fillStyle=o.floor<2?css(wood):o.floor===4?'#d2bd84':o.floor===3&&(i+j)%2?'#62574a':'#d7c6ad';ctx.fillRect(x,y,dx-seam,dy-seam);
       ctx.fillStyle='rgba(255,235,191,'+(.03+rng()*.23)+')';ctx.fillRect(x,y,dx-seam,dy-seam);
       if(o.floor<2||o.floor===4)for(let k=0;k<8;k++){ctx.fillStyle='#49230b1f';ctx.fillRect(x+rng()*dx,y,.7,dy*rng())}
     }
   });
   rug.paint(ctx=>{
     const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
     rect(d,0,0,512,512);
     if(o.weave===1)for(let i=0;i<21;i++)rect(i%2?a:b,0,25*i,512,i%2?13:3);
     if(o.weave===2){
       [b,c,b,d].forEach((col,i)=>rect(col,8+i*12,8+i*12,496-i*24,496-i*24));
       ctx.translate(256,256);ctx.rotate(pi/4);
       [a,c,b,d].forEach((col,i)=>{let r=149-i*32;rect(col,-r,-r,r*2,r*2)});
     }
     if(o.weave===3){
       rect(b,0,0,188,295);rect(c,350,230,200,290);rect(a,60,366,147,170);rect(b,213,322,240,12);
       ctx.beginPath();ctx.arc(338,91,134,0,pi*2);ctx.fillStyle=a;ctx.fill();
       for(let i=0;i<7;i++)rect(d,8+19*i,25,5,157)
     }
     if(o.weave===4){ctx.rotate(pi/4);for(let i=-6;i<10;i++){rect(a,i*82,-700,7,1300);rect(b,-700,i*82,1500,7)}}
     ctx.fillStyle='#44342018';for(let i=-640;i<890;i+=4)ctx.fillRect(-720,i,1600,1.5)
   });
   if(o.lining===6)paper.paint(ctx=>{
     ctx.fillStyle=css(colors[o.paint]);ctx.fillRect(0,0,512,512);
     const w=512/o.repeat;
     for(let i=0;i<o.repeat;i++)for(const dir of [-1,1]){
       ctx.save();ctx.translate(w*(i+.5),0);ctx.scale(dir,1);
       ctx.strokeStyle=b;ctx.lineWidth=2.2;
       ctx.beginPath();ctx.moveTo(0,512);ctx.bezierCurveTo(w*.9,300,-w*.5,205,w*.28,56);
       ctx.bezierCurveTo(w*.44,18,-w*.04,8,0,42);ctx.stroke();
       for(let j=0;j<4;j++){
         ctx.fillStyle=j%2?c:a;ctx.beginPath();
         ctx.ellipse(w*.21,111+j*99,w*.085,25,.48,0,pi*2);ctx.fill();
       }
       ctx.restore();
     }
   });
   if(o.lining===4)paper.paint(ctx=>{
     ctx.fillStyle=css(colors[o.paint]);ctx.fillRect(0,0,512,512);ctx.fillStyle=b;ctx.strokeStyle=b;ctx.lineWidth=2;
     const step=512/o.repeat;
     for(let i=0;i<o.repeat;i++)for(let j=0;j<6;j++){
       let x=(i+.5)*step,y=j*100;ctx.fillRect(x-1,y,2,100);
       for(let k=0;k<4;k++){ctx.beginPath();const s=k%2?1:-1;ctx.ellipse(x+s*step*.16,y+k*25,step*.17,6,s*.6,0,pi*2);ctx.fill()}
       ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,7,0,pi*2);ctx.fill();ctx.fillStyle=b
     }
   });
   art.paint(ctx=>{
     ctx.fillStyle=d;ctx.fillRect(0,0,512,512);
     ctx.fillStyle=c;ctx.beginPath();ctx.arc(185,151,108,0,pi*2);ctx.fill();
     ctx.fillStyle=a;ctx.beginPath();ctx.moveTo(0,207);ctx.quadraticCurveTo(212,372,512,113);ctx.lineTo(512,512);ctx.lineTo(0,512);ctx.fill();
     ctx.fillStyle=b;ctx.beginPath();ctx.arc(155,590,277,0,pi*2);ctx.fill();
     ctx.strokeStyle=d;ctx.lineWidth=7;for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(423,426,35+11*i,0,pi*2);ctx.stroke()}
   })
 }
 let o,study,detail;
 function build(){
   for(const b of batches.values())b.n=0;
   random=23;
   const [A,B,C,D]=palettes[o.palette],wood=woods[o.wood],white=0xfff8ea,metal=0xa77b35,ink=0x342c28;
   canvases(o,A,B,C,D,wood);
   const W=o.w/2,Z=o.d/2,H=o.h,L=o.window/2;
   const topMat=[grain,shine,stone,base][o.finish],topColor=[wood,ink,white,C][o.finish];
   box(wood,0,-.102,0,o.w+.16,.2,o.d+.16,grain);
   put(plane,floor,white,0,0,0,o.w,o.d,1,0,-pi/2);
   const printed=o.lining===4||o.lining===6;
   box(printed?0xffffff:colors[o.paint],0,H/2,-Z-.065,o.w,H,.13,printed?paper:base);
   box(wood,0,.065,-Z+.015,o.w,.13,.04,grain);
   const step=o.w/o.repeat,trim=o.lining===2?white:wood;
   if([1,2].includes(o.lining)){
     const h=o.lining===1?1.06:H-.07;
     if(o.lining===1)box(wood,0,h/2,-Z+.025,o.w,h,.05,grain);
     for(let i=0;i<o.repeat;i++){
       const x=-W+step*(i+.5);
       for(let s of signs){
         box(trim,x+s*(step/2-.07),h/2,-Z+.067,.039,h-.28,.05,grain);
         box(trim,x,h/2+s*(h/2-.14),-Z+.067,step-.1,.04,.05,grain);
       }
     }
     box(trim,0,h,-Z+.045,o.w,.095,.12,grain);
   }
   if(o.lining===7)for(let i=0;i<o.repeat;i++){
     const x=-W+step*(i+.5);
     for(const side of signs)for(const margin of [.048,.105]){
       box(metal,x+side*(step/2-margin),H/2,-Z+.053,.026,H-.34-margin*2,.049,shine);
       box(metal,x,H/2+side*(H/2-.17-margin),-Z+.052,step-2*margin,.026,.051,shine);
     }
     for(const side of signs)for(const end of signs)
       put(ball,shine,metal,x+side*(step/2-.117),H/2+end*(H/2-.3),-Z+.079,.052,.086,.024,0,0,side*end*.5);
   }
   if(o.lining===3)for(let i=0;i<o.repeat*4;i++)box(wood,-W+(i+.5)*step/4,H/2,-Z+.03,.07,H,.07,grain);
   if(o.lining===5)for(let i=0;i<o.repeat;i++){
     let x=W-.1-i*step*.35,y=H-.1-i*.1;
     for(let s of signs)box(metal,s*x,y/2,-Z+.026,.022,y,.04,shine);
     box(metal,0,y,-Z+.026,x*2,.022,.04,shine)
   }
   const sill=.53,lintel=H-.3;
   box(white,-W-.065,sill/2,0,.13,sill,o.d);
   box(white,-W-.065,H-.15,0,.13,.3,o.d);
   for(let s of signs)box(white,-W-.065,H/2,s*(L+Z)/2,.13,H,Z-L);
   const gh=lintel-sill;
   box(0xe5f3f5,-W-.14,sill+gh/2,0,.02,gh,o.window,bright);
   for(let s of signs)box(wood,-W,sill+gh/2,s*L,.16,gh,.07,grain);
   for(let y of [sill,lintel])box(wood,-W+.025,y,0,.22,.07,o.window+.2,grain);
   const nx=[1,3,5,10][o.grid],ny=[1,2,4,7][o.grid];
   for(let i=1;i<nx;i++)box(wood,-W,sill+gh/2,-L+o.window*i/nx,.06,gh,.032);
   for(let i=1;i<ny;i++)box(wood,-W,sill+gh*i/ny,0,.06,.036,o.window);
   if(o.drape>0){
     bar(metal,-W+.13,lintel+.1,-L-.2,-W+.13,lintel+.1,L+.2,.021,shine);
     for(let s of signs)for(let j=0;j<10;j++){
       const w=(.14+L*o.drape/100)/10,h=lintel+(o.drop?.05:-.38);
       put(round,fabric,j%2?white:0xe9decd,-W+.13+.028*(j%2),lintel+.09-h/2,s*(L+.14-w*(j+.5)),.095,h,w*1.12)
     }
   }
   for(let i=0;i<o.art;i++){
     const x=(i-(o.art-1)/2)*(o.scale+.12),w=o.scale,y=o.hang;
     box(wood,x,y,-Z+.115,w,w*1.22,.052,grain);
     box(white,x,y,-Z+.146,w-.045,w*1.22-.045,.014);
     put(plane,art,white,x,y,-Z+.156,w*.84,w*1.04,1,0,0,i%2?pi:0)
   }
   const X=o.shift,S=-Z+o.float+o.depth/2,F=S+o.depth/2;
   const G=F+o.gap,td=o.table===2?o.span:.74,tz=G+td/2;
   const lounge=!study||study.lounge;
   if(lounge){
     box(D,X,.013,F+o.length/2-.22,o.rug,.026,o.length,fabric);
     put(plane,rug,white,X,.027,F+o.length/2-.22,o.rug,o.length,1,0,-pi/2);
   }
   function seat(x,z,a,w,d,color,n){
     const u=Math.cos(a),v=Math.sin(a);
     const pt=(l,b)=>[x+l*u+b*v,z-l*v+b*u];
     function block(g,m,c,l,y,b,width,h,depth,t=0,r=0){
       const [px,pz]=pt(l,b);put(g,m,c,px,y,pz,width,h,depth,a,t,r)
     }
     function leg(l,b,offset,drift){
       const [x0,z0]=pt(l+offset,b+drift),[x1,z1]=pt(l,b);
       bar(wood,x0,.025,z0,x1,o.feet+.045,z1,o.leg?.068:.044,grain,o.leg?cube:pot)
     }
     ao(x,.033,z,w*1.4,d*1.7,a);
     const f=o.feet+.026;
     if(o.leg===2)block(cube,grain,wood,0,f/2,0,w-.17,f,d-.14);
     for(const s of signs){
       if(o.leg===3)block(cube,shine,0xb7bdbe,s*(w/2-.1),.044,0,.048,.045,d-.12);
       for(const t of signs){
         const l=s*(w/2-.1),b=t*(d/2-.08);
         if(o.leg===3)block(cube,shine,0xb7bdbe,l,f/2+.014,b,.048,f,.048);
         else if(o.leg<2)leg(l,b,o.leg?0:s*.068,o.leg?0:t*.045)
       }
     }
     block(round,grain,wood,0,f+.047,0,w,.11,d);
     const h=o.back,level=f+.28;
     block(round,fabric,color,0,level+h/2-.078,-d/2+.088,w,h+.16,.17);
     for(const s of signs)block(round,fabric,color,s*(w/2-.079),f+.29,.035,.16,.41,d-.1);
     const cw=(w-.32)/n;
     for(let i=0;i<n;i++){
       let l=(i-(n-1)/2)*cw;
       block(round,fabric,color,l,f+.19,.093,cw-.008,.185,d-.126);
       const count=o.tuft===2?4:1;
       for(let j=0;j<count;j++)block(round,fabric,color,l+cw*((j+.5)/count-.5),level+h/2-.025,-d/2+.233,cw/count-.006,h+.13,.185,-.15);
       if(o.tuft===1)for(let s of signs)for(let t of signs)block(ball,base,wood,l+s*cw*.24,level+h*(.5+.23*t),-d/2+.335-.035*t,.023,.023,.025)
     }
     if(n===o.pads&&w===o.width)for(let j=0;j<o.pillows;j++){
       const s=j%2?-1:1;
       block(round,fabric,[B,C,D,A][j],s*(w/2-.4-.26*Math.floor(j/2)),level+.205,.04+.115*Math.floor(j/2),.42,.42,.18,-.34,-s*.25)
     }
   }
   if(lounge){
     seat(X,S,0,o.width,o.depth,o.reverse?B:A,o.pads);
     for(let s of signs)if(s>0?o.chair:o.chair===2)seat(X+s*o.spread,-Z+o.front,-s*o.turn*pi/180,.88,.84,o.reverse?A:B,1);
   }
   function table(x,z,w,d,h,rect,c){
     ao(x,.034,z,w*1.28,d*1.42);
     if(rect)box(c,x,h-.035,z,w,.072,d,topMat);else cyl(c,x,h-.035,z,w/2,.072,topMat,d/2);
     if(o.table>=2)cyl(wood,x,h/2,z,w*.175,h-.065,grain,d*.175);
     else for(let i of signs)for(let j of signs)bar(wood,x+i*w*.33,.03,z+j*d*.32,x+i*w*.26,h-.053,z+j*d*.26,.036,grain,pot)
   }
   if(lounge){
   if(o.table===3){
     table(X-o.span*.17,tz-.07,o.span*.66,.6,o.rise,false,topColor);
     table(X+o.span*.25,tz+.11,o.span*.5,.53,o.rise-.09,false,o.finish===3?A:topColor)
   }else table(X,tz,o.span,td,o.rise,o.table===0,topColor);
   const cx=o.table===3?X-o.span*.17:X,cz=o.table===3?tz-.07:tz;
   box(ink,cx,o.rise+.019,cz,.225,.038,.158);
   box(D,cx,o.rise+.054,cz,.208,.032,.17,base,.18);
   }
   function vase(x,y,z,c){
     put(ball,shine,c,x,y+.113,z,.111,.122,.111);cyl(c,x,y+.224,z,.052,.11,shine);
     cyl(ink,x,y+.28,z,.041,.002)
   }
   if(o.storage){
     const x=W-.67,z=-Z+.33,h=o.storage===1?.79:1.97,n=o.storage===1?1:4;
     ao(x,.036,z,1.58,.89);
     box(wood,x,h/2+.04,z-.154,1.13,h-.08,.058,grain);
     for(let s of signs)box(wood,x+s*.54,h/2+.03,z,.06,h-.06,.41,grain);
     for(let j=0;j<=n;j++){
       const y=.12+j*(h-.12)/n;
       box(j===n?topColor:wood,x,y,z,1.18,.065,.445,j===n?topMat:grain);
       if(j<n&&(o.storage!==2||!j)){
         const ht=(h-.12)/n-.08;
         for(let s of signs){
           box(o.finish===3?s===1?A:B:wood,x+s*.259,y+ht/2+.04,z+.215,.509,ht,.044,grain);
           cyl(metal,x+s*.084,y+ht/2+.04,z+.262,.02,.095,shine)
         }
       }else{
         if(j===n&&o.storage!==1)continue;
         for(let k=0;k<o.objects*2;k++){
           const height=.14+rng()*.18;
           box([A,B,D,C,ink][(k+j)%5],x-.43+k*.057,y+.036+height/2,z+.04,.05,height,.18)
         }
         if(o.objects>1)vase(x+.31,y+.036,z+.05,j%2?C:B)
       }
     }
   }
   function plant(x,z,height){
     ao(x,.039,z,.92,.81);
     put(pot,grain,0xc37840,x,.216,z,.232,.395,.232);
     cyl(ink,x,.414,z,.209,.016);
     for(let i=0;i<24;i++){
       const a=i*2.39,y=.56+height*(.35+.65*rng()),r=.15+rng()*.31;
       const u=x+r*Math.sin(a),w=z+r*Math.cos(a);
       bar(0x44583b,x,.4,z,u,y,w,.009);
       put(ball,base,[0x355331,0x538449,0x718742][i%3],u,y,w,.1,.036,.246,a,-.28+rng()*.72,0)
     }
   }
   if(o.green)plant(-W+.52,Z-.73,1.1);
   if(o.green===2)plant(W-.49,Z-.63,.69);
   const lx=X-o.width/2-.34,lz=S-.018;
   const tint=[0xffad59,0xffe6be,0xc9e6ff][o.temp];
   if(lounge&&!study?.hideLamp){
   cyl(metal,lx,.046,lz,.208,.08,shine);cyl(metal,lx,.84,lz,.021,1.63,shine);
   const glow=o.lamp?bright:fabric;
   if(o.shade===1)put(ball,glow,o.lamp?tint:D,lx,1.526,lz,.22,.22,.22);
   else if(o.shade===2)put(pot,glow,o.lamp?tint:D,lx,1.5,lz,.27,.39,.27,0,pi);
   else cyl(o.lamp?tint:D,lx,1.54,lz,.258,.36,glow);
   cyl(metal,lx,1.75,lz,.036,.056,shine);
   }
   const angle=o.sun*pi/180;
   sun.position.set(-8*Math.cos(angle),8*Math.sin(angle),2*Math.cos(angle));sun.intensity=o.light*.022;
   sky.intensity=o.fill*.016;soft.intensity=o.fill*.0095;
   lamp.position.set(lx+.1,1.43,lz+.12);lamp.color.set(tint);lamp.intensity=o.lamp*.016;lamp.distance=2.65;lamp.decay=2;
   secondary.visible=false;
   spot.position.set(0,H-.1,-Z+o.setback);spot.target.position.set(0,o.hang,-Z);spot.color.set(tint);
   spot.castShadow=o.accent>0;spot.angle=o.beam*pi/360;spot.penumbra=o.feather/100;spot.intensity=o.accent*.017;spot.distance=4;spot.decay=1;
   if(study){
     // Extensions share instanced meshes, the existing materials, lighting and shell.
     // Their measurements use the same coordinates as the rendered arrangement.
     const r={T,pi,W,H,Z,L,lintel,sill,gh,X,S,F,G,tz,white,metal,ink,A,B,C,D,wood,topMat,topColor,
       cube,round,rod,pot,ball,plane,base,shine,bright,grain,fabric,stone,art,shadeMap,
       box,bar,put,cyl,ao,vase,plant,seat,table,spot,secondary,lamp,sun,tint,rng,surface,mat};
     const result=study.draw(r,o);
     read.textContent=result.text;
     detail=result.detail;
   }else detail=null;
   for(const {mesh,n} of batches.values()){mesh.count=n;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true}
 }
 const read=document.createElement('span');read.style.fontSize='13px';
 read.setAttribute('role','status');
 // Extend the width measurement to the front of the model in plan view.
 const ruler=new T.Group(),lineInk=new T.MeshBasicMaterial({color:0x295a53});
 const marks=Array.from({length:3},()=>new T.Mesh(cube,lineInk));
 ruler.add(...marks);scene.add(ruler);
 function set(item,v){
   const entering=root.id==='after'&&study!==item.study;
   if(entering&&(view.x||view.depth||view.y!==1.36))pose();
   study=item.study;
   o={...study?.base,...Object.fromEntries(item.keys.map((k,i)=>[k,v[i]]))};
   const a=o.turn*pi/180,edge=Math.max(o.width/2,o.chair?o.spread+.44*Math.abs(Math.cos(a))+.42*Math.abs(Math.sin(a)):0);
   const right=o.w/2,start=o.shift+edge,margin=right-start;
   if(!study)read.textContent='Right margin beside seats '+margin.toFixed(2)+' m';
   lineInk.color.set(margin>=0?0x295a53:0xa43d2a);
   marks[0].position.x=(start+right)/2;
   marks[0].scale.set(Math.max(.02,Math.abs(margin)),.012,.024);
   for(const i of [1,2]){
     marks[i].position.x=i===1?start:right;
     marks[i].scale.set(.028,.012,.14);
   }
   ruler.position.z=o.d/2+.24;
   build();focusButton.hidden=!detail;
   if(entering&&study?.autoDetail&&detail)pose(...detail);
   const live=window.guide.preview?.(item,v)||item;
   canvas.setAttribute('aria-description',live.title+'. '+live.watch+' '+read.textContent);
   redraw()
 }
 function draw(){
   const {a,b,z}=view;
   camera.position.setFromSpherical(new T.Spherical(14,pi/2-b,a));
   ruler.visible=b>1.5&&!study;
   const target=new T.Vector3(view.x,b>1.5?0:view.y,view.depth);
   camera.position.add(target);camera.lookAt(target);
   const h=b>1.5?3.4:3.53;
   camera.top=h;camera.bottom=-h;camera.left=-h*1.55;camera.right=h*1.55;
   camera.zoom=z;camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 function reset(){pose();redraw()}
 function zoom(v){view.z=clamp(view.z*v,.6,7);redraw()}
 function turn(x,y){view.a=clamp(view.a+x,-.09,1.42);view.b=clamp(view.b+y,.025,1.569);redraw()}
 let x,y;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){turn((x-e.clientX)/canvas.clientWidth*3,(e.clientY-y)/canvas.clientHeight*2);x=e.clientX;y=e.clientY}};
 canvas.onkeydown=e=>{
   const args={ArrowRight:[.08,0],ArrowLeft:[-.08,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];
   if(args)turn(...args);
   else if(e.key==='Home')reset();else if(e.key==='+'||e.key==='=')zoom(1.2);else if(e.key==='-')zoom(1/1.2);else return;
   e.preventDefault()
 };
 for(const [name,fn] of [['Corner',reset],['Plan',()=>pose(0,1.569)],['Elevation',()=>pose(0,.026,1.38)],['Seat',()=>pose(.21,.23,1.9)],['Closer',()=>zoom(1.2)],['Wider',()=>zoom(1/1.2)]]){
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>{fn();redraw()};tools.append(b)
 }
 const focusButton=document.createElement('button');
 focusButton.textContent='Detail';
 focusButton.title='Center both views on the selected experiment';
 focusButton.onclick=()=>{if(detail)pose(...detail);redraw()};
 tools.insertBefore(focusButton,tools.querySelector('button:nth-of-type(4)'));
 tools.append(read);
 return {set,draw,reset,saveView:()=>({...view}),restoreView(v){
   if(!v)return;
   pose(clamp(Number(v.a)||0,-.09,1.42),clamp(Number(v.b)||.48,.025,1.569),clamp(Number(v.z)||1,.6,7),
     clamp(Number(v.x)||0,-4,4),clamp(Number(v.y)||1.36,0,4),clamp(Number(v.depth)||0,-4,4));
 },dispose(){
   for(const b of batches.values())b.mesh.dispose();
   for(const x of [cube,round,rod,pot,ball,plane,base,shine,bright,lineInk,...Object.values(mat)]){x.map?.dispose();x.dispose()}
   shadow.dispose();spot.shadow.dispose();secondary.shadow.dispose();renderer.dispose();canvas.remove()
 }}
}
window.guide={title:'Interior design',noun:'rooms',extraFields:'More room controls',items,sources,mount,pairs,roomFields:fields,
 intro:'Original studies in model metres. Drag or use arrows to orbit. Plan shows footprints. Detail centers both views on the experiment when available. Corner resets the camera. The right margin in the lounge measures the sofa and chair envelope only. You can deliberately overlap furniture or push pieces outside the walls. Check your layout in Plan. Lighting is illustrative.',
 description:'A furnished cutaway room with an open front. Orbit to compare arrangements, inspect details or check clearances in plan.'};
})();
