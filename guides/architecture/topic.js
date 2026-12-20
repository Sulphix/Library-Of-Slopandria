/* One exterior model, expressed in arbitrary model units. All dimensions below
 * are illustration choices. The sources document the vocabulary and examples. */
(() => {
  'use strict';
  const T=THREE;
  const sources={
    prairie:['PHMC · Prairie School','https://www.phmc.state.pa.us/portal/communities/architecture/styles/prairie-school.html'],
    terms:['PHMC · Illustrated dictionary','https://www.phmc.state.pa.us/portal/communities/architecture/resources/dictionary.html'],
    roof:['D.C. Office of Planning · Historic roof forms (PDF)','https://dcra.dc.gov/sites/default/files/dc/sites/op/publication/attachments/DC%20Roof%20Guidelines.pdf#page=3'],
    butterfly:['Library of Congress · Breuer exhibition house (PDF)','https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny2300/ny2350/data/ny2350data.pdf#page=5'],
    brutal:['Historic England · Brutalist architecture','https://historicengland.org.uk/research/inclusive-heritage/womens-history/glossary/a-z/brutalist-architecture/?showdetails=y'],
    joints:['Historic England · Brick bonds (PDF)','https://historicengland.org.uk/content/docs/education/explorer/teachers-kit-brick-making-pdf/#page=2'],
    stone:['Historic England · Traditional wall materials','https://historicengland.org.uk/advice/your-home/maintain-repair/walls'],
    glass:['National Park Service · Window details','https://www.nps.gov/subjects/taxincentives/windows-replacement-meet-standards.htm'],
    blinds:['Delaware Historical and Cultural Affairs · Shutters','https://history.delaware.gov/2022/11/16/details-in-delaware-shutters/'],
    pueblo:['National Park Service · Pueblo Revival','https://home.nps.gov/subjects/architecture/pueblo.htm'],
    revival:['National Park Service · Colonial Revival','https://www.nps.gov/articles/colonial-revival-architecture.htm']
  };
  const fields={};
  function field(key,label,hint,range,initial) {
    const choices=typeof range==='string'?range.split('|'):null;
    const [min,max,step,unit='']=choices?[0,choices.length-1,1]:range;
    fields[key]=[label,min,max,initial,step,unit,hint,choices||undefined];
  }
  field('stories','Storeys','Count full floors below the roof. Attic windows are separate.',[1,3,1],2);
  field('width','Front width','Stretch the frontage while retaining the number of openings.',[7,11,.25,' units'],9);
  field('depth','Side depth','Move the rear wall back and stretch the roof.',[4,7,.25,' units'],5);
  field('bays','Front bays','Count the doorway as one bay. Odd totals leave a central axis.','Three|Five|Seven',1);
  field('roof','Roof shape','Orbit to see the ridge direction. Flat roofs hide the rise setting.','Hip|Side gable|Front gable|Mansard|Gambrel|Shed|Butterfly|Flat',0);
  field('rise','Roof rise','Lift the highest part of a pitched roof above its edge.',[.6,3.4,.1,' units'],1.7);
  field('eaves','Overhang','Pull the main roof or slab beyond the walls.',[.04,.8,.04,' units'],.28);
  field('top','Roof detail','Dormers fit hip, side gable, gambrel and mansard slopes. Other forms get a cupola instead. Try flat roofs for parapets and crowns.','Plain|Twin stacks|Dormers|Cupola|Parapet|Battlements|Stepped crown',1);
  field('roofTone','Roof finish','Change the main roof and porch cap together.','Slate|Terracotta|Verdigris|Charcoal|Chestnut|Limestone',0);
  field('tower','Corner mass','Grow a separate volume from the right front corner.','None|Conical turret|Square tower|Round bay',0);
  field('wall','Wall color','Set the base hue behind the surface detail.','Ivory|Red brick|Sand|Sage|Ochre|Concrete|Chalk|Cedar|Blue stone',0);
  field('skin','Wall pattern','Read the direction of the joints, then rotate to check the return.','Smooth|Brick|Ashlar|Clapboard|Upright boards|Half-timber|Shingles|Large panels|English bond|Flemish bond|Header bond',0);
  field('trim','Trim color','Pick a light or dark edge around doors, windows and cornices.','Cream|Walnut|Honey|Iron|Chalk|Grey stone|Teal',0);
  field('span','Window width','Set the opening as a share of each bay. Narrow bays limit frame thickness.',[28,94,2,'%'],48);
  field('height','Window height','Change how far each opening climbs above its sill.',[.68,1.66,.02,' units'],1.28);
  field('head','Window head','Change only the outline over the windows. The entrance has its own setting.','Square|Round|Pointed|Segmental|Ogee',0);
  field('panes','Pane pattern','Divide glass with narrow bars. Use the close view for fine divisions.','Single|Pair|Cross|Six lights|Twelve lights|Tripartite',3);
  field('surround','Window trim','Make each frame thin or give the opening a deep shadow line.',[.04,.16,.01,' units'],.08);
  field('extra','Window detail','Balconies appear upstairs. Try narrow windows for shutters.','Plain|Shutters|Lintels|Hoods|Balconies|Keystones|Horizontal blades|Vertical fins|Eggcrate screen',0);
  field('entry','Door head','Change the light or ornament above the door independently.','Transom|Fanlight|Gabled hood|Pointed|Plain',0);
  field('offset','Entry position','Move the door, steps and approach together.','Left of center|Centered|Right of center',1);
  field('porch','Porch','Change the depth and silhouette at the front.','None|Small portico|Temple front|Veranda|Full-height portico|Flat canopy',0);
  field('support','Porch supports','Choose a portico, temple front or veranda first to reveal the uprights.','Round|Square|Tapered piers|Slender posts',0);
  field('detail','Wall relief','Change the parts that project from the wall between openings.','Plain|Quoins|Pilasters|Brackets|Belt courses|Stepped fins|Buttresses|Vigas',0);
  field('sun','Sun angle','Move the light across the façade to reveal shallow trim.',[-78,78,2,'°'],-44);
  const items=[];
  let group='Historic styles';
  const examples={};
  function add(id,title,refs,config,lead,why,watch,limit,request) {
    const first=lead.split(' ');
    const keys=[...new Set([...first,...Object.keys(fields)])];
    const spec=keys.map(k=>{
      const f=fields[k].slice();
      f[3]=+(f[1]+Math.round(((config[k]??f[3])-f[1])/f[4])*f[4]).toFixed(3);
      return f;
    });
    examples[id]=config;
    items.push({id,title,group,keys,fields:spec,refs,why,watch,limit,
      prompt:request+' Keep the site and camera fixed. Check the front and an oblique view side by side.'});
  }
  function style(id,title,config,lead,why,watch,limit,request,source=id) {
    if(!sources[source]) sources[source]=['PHMC · '+title,'https://www.phmc.state.pa.us/portal/communities/architecture/styles/'+source+'.html'];
    add(id,title,source+' terms',config,lead,why,watch,limit,request);
  }
  const brick={wall:1,skin:1,entry:2,detail:1,panes:4};
  style('georgian','Georgian',brick,'bays panes detail entry roof',
    'The front feels orderly because matching openings flank a central door. Brick, small panes and a formal entrance reinforce the symmetry.',
    'Count two windows on either side of the door. Move the entrance one bay to break that balance.',
    'Brick alone says little about period. Check window rhythm first.',
    'Give the house a Georgian front with balanced bays, fine sash grids and a central crowned door.');
  style('federal','Federal',{...brick,entry:1,detail:0,extra:2,surround:.05,roof:1},'entry surround extra roof panes',
    'The door draws attention without a large porch. A delicate fanlight spreads a curved pattern above an otherwise rectangular grid.',
    'Switch from a fanlight to a rectangular transom. Look above the door leaf.',
    'Georgian and Federal fronts overlap. A fanlight is a clue, never a date.',
    'Keep the brick grid restrained and concentrate Federal detailing in fine lintels and a radiating fanlight.');
  style('greek','Greek Revival',{roof:2,rise:1.55,top:0,porch:2,detail:2,wall:6},'porch support rise detail roof',
    'A triangular front above full-height columns gives a modest building the outline of a temple.',
    'Lower the porch to a small portico and watch the top floor reappear.',
    'A gable is the wall end under two slopes. A pediment also has a framed base.',
    'Compose a Greek Revival front with a low pediment across a row of tall pale columns.','early-classical-revival');
  style('gothic-revival','Gothic Revival',{roof:2,rise:3.3,head:2,wall:3,skin:4,entry:3,panes:1,height:1.6,bays:0,span:36},'head rise roof height skin',
    'Repeated peaks lead the eye upward. A steep gable echoes the pointed openings below.',
    'Swap pointed heads for round ones while holding the roof still.',
    'This timber example isolates the silhouette. Stone tracery would add another layer.',
    'Repeat the front gable angle in tall pointed window heads with slim paired lights.');
  style('italianate','Italianate',{wall:4,rise:.9,eaves:.64,top:3,detail:3,head:3,extra:3,span:42,height:1.56,porch:1},'eaves detail top head height',
    'Deep eaves make a strong shadow above tall windows. Repeated brackets make the roof edge feel deliberately supported.',
    'Shorten the overhang and trace the change just above the upper sashes.',
    'A cupola is optional. Brackets and proportions carry more of this example.',
    'Give the villa a shallow hip roof, paired brackets, tall crowned windows and a compact raised lookout.');
  style('romanesque-revival','Romanesque Revival',{wall:1,skin:2,trim:2,head:1,span:60,surround:.15,panes:1,tower:2,top:0,detail:4},'head surround span tower skin',
    'A thick ring around each semicircular head makes the wall look heavy. Large masonry courses reinforce that weight.',
    'Reduce the surround and compare how much wall appears to enclose the glass.',
    'The rings illustrate an outline. No stone load path is calculated.',
    'Build a weighty Romanesque Revival elevation with round arches, broad masonry bands and a projecting tower.');
  style('second-empire','Second Empire',{roof:3,top:2,rise:2.55,skin:2,wall:2,extra:3,head:3,detail:3,porch:1},'roof rise top detail extra',
    'The roof reads like an extra storey. A steep lower slope wraps all four sides and dormers puncture its silhouette.',
    'Compare the roof corners with a gambrel, which leaves two vertical end walls.',
    'Dormers suggest occupied space. This exterior study has no attic plan.',
    'Wrap a steep slate mansard around the upper floor and align small dormers with the bays below.');
  style('high-victorian-gothic','High Victorian Gothic',{wall:1,skin:1,trim:2,head:2,roof:2,rise:3,detail:4,tower:2,entry:3,height:1.58},'trim detail head tower wall',
    'Contrasting masonry stripes cut across pointed windows. The eye alternates between horizontal bands and peaks.',
    'Blend the trim into the wall and see how much the vertical shapes take over.',
    'The contrast here suggests polychrome masonry. Historic patterns can be much finer.',
    'Outline pointed openings in contrasting stone and carry bands of that color around the corners.');
  style('chateauesque','Châteauesque',{roof:0,rise:3.3,top:2,tower:1,skin:2,detail:1,panes:2,wall:2,extra:2},'tower rise top skin detail',
    'A pointed turret breaks the corner and rises above a steep, dormered roof. Pale stone separates the wall from dark slate.',
    'Hide the turret and compare the two ends of the skyline.',
    'A single turret cannot convey the full irregular plan of a château.',
    'Frame a steep slate hip with dormers and one conical turret above pale worked stone.');
  style('stick','Stick style',{roof:2,rise:2.8,wall:3,skin:5,trim:1,porch:3,support:3,top:0,entry:2},'skin trim rise porch support',
    'Applied diagonal and vertical boards divide the wall into visible panels. The gable carries the pattern up to the peak.',
    'Switch to plain boards and look between the windows.',
    'The pattern represents decorative stickwork. Structural timber framing is a separate choice.',
    'Apply dark crossing boards to a painted front, repeating their rhythm in a steep braced gable.');
  style('queen-anne','Queen Anne',{roof:2,rise:2.62,wall:3,tower:1,offset:0,porch:3,support:3,skin:6,roofTone:4,top:1},'tower offset porch skin roof',
    'The eye moves from a spindle porch to a rounded corner tower. Changes of texture and unequal masses create a lively outline.',
    'Center the door, then remove the turret. The two changes balance different parts of the scene.',
    'The main block stays rectangular here. Real examples often have several intersecting roof masses.',
    'Build an asymmetric Queen Anne front with an off-axis door, slender veranda posts and a round tower.');
  style('shingle','Shingle style',{skin:6,wall:7,roofTone:4,roof:4,top:2,tower:3,porch:3,trim:1},'skin wall tower porch roof',
    'Small overlapping courses give the wall a continuous grain. Similar roof and wall colors let an irregular shape read as one mass.',
    'Try chalk trim and compare where the edges start to separate.',
    'Shingle cladding appears on other styles too. Look at the shape and porch together.',
    'Tie a projecting bay and broad porch together with weathered shingle courses and a muted roof.');
  style('tudor-revival','Tudor Revival',{skin:5,wall:0,roofTone:4,roof:2,rise:3.4,trim:1,span:36,panes:4,extra:2},'skin rise trim top span',
    'Dark timber lines stand out against pale infill. Steep slopes and narrow divided windows emphasize the tall front.',
    'Compare the gable braces with the window bars. They repeat a pattern at two scales.',
    'This is decorative revival framing. Medieval construction varies by place and period.',
    'Emphasize contrasting half-timbering, a high front gable, tall chimneys and narrow divided lights.');
  style('colonial-revival','Colonial Revival',{...brick,entry:1,detail:0,roof:4,top:2,porch:1,extra:1,span:40},'roof porch entry extra top',
    'A centered porch and paired shutters bring earlier American details together on a later house form.',
    'Remove the porch to reveal the curved light tucked behind it.',
    'Revival styles borrow freely. A symmetrical plan alone cannot distinguish the original period.',
    'Arrange shutters in matched pairs and frame a fanlit doorway with a compact columned porch.','revival');
  style('italian-renaissance','Italian Renaissance Revival',{wall:2,skin:2,head:1,detail:4,roofTone:1,rise:1.1,top:0,extra:4,panes:1,eaves:.56},'head roofTone detail extra rise',
    'A low tile roof caps a tightly ordered wall. Repeated round openings and dark balconies set a steady pace.',
    'Remove the balconies and follow the uninterrupted horizontal stone bands.',
    'This compact study repeats one window type. Ground and upper levels often differ.',
    'Set round arches over a regular grid of pale stone bays beneath a low red tiled hip.');
  style('spanish-colonial-revival','Spanish Colonial Revival',{wall:6,roofTone:1,rise:1.23,trim:1,top:0,head:1,extra:4,tower:2,offset:0},'roofTone tower head trim wall',
    'Dark recesses stand out on a bright stucco surface. A red tile roof and a taller corner volume distinguish the skyline.',
    'Compare smooth stucco with coursed stone while leaving the color fixed.',
    'These are selected US revival cues. Spanish and Latin American regional traditions are more varied.',
    'Contrast plain white stucco and a low terracotta hip with dark arched reveals and a corner tower.');

  group='Twentieth century';
  style('bungalow','Craftsman bungalow',{stories:1,width:8,roof:2,rise:1.75,skin:3,wall:3,porch:3,support:2,top:0,panes:2,roofTone:4,eaves:.72,detail:3},'stories support porch eaves roof',
    'A sheltered porch takes up much of the front. Solid tapered piers and a low gable make the building feel grounded.',
    'Switch to slender posts and compare how large the same roof looks.',
    'Bungalow describes a building form. Craftsman describes a design vocabulary that can also appear on taller houses.',
    'Stretch a low Craftsman gable over a full porch with tapered square supports and exposed brackets.');
  style('prairie','Prairie School',{width:10.5,wall:4,trim:1,detail:4,span:84,height:.9,top:0,porch:5,eaves:.8,rise:.8,panes:1,roofTone:4},'width eaves rise height span',
    'Long eaves, low openings and dark continuous bands draw the eye across the landscape.',
    'Make the windows taller. Notice how the spaces between adjacent rows contract.',
    'Similar horizontal lines occur on modern flat-roofed buildings. Check for the shallow hip.',
    'Emphasize horizontal Prairie lines with a shallow hip, deep eaves and long groups of low windows.');
  style('pueblo','Pueblo Revival',{roof:7,wall:2,trim:1,top:4,eaves:.04,detail:7,panes:1,span:36,height:.86,offset:0,roofTone:5},'detail top span height wall',
    'Small dark openings and round beam ends punctuate a warm plaster wall. A parapet hides the roof edge.',
    'Remove the vigas and see how the line of round shadows disappears.',
    'This angular block isolates US revival motifs. It omits rounded corners and the living traditions of Pueblo communities.',
    'Study a Pueblo Revival exterior with warm plaster, small recessed-looking windows and exposed round beam ends.');
  style('art-deco','Art Deco',{stories:3,width:8,wall:2,trim:2,roof:7,roofTone:3,top:6,detail:5,porch:5,panes:1,span:44,height:1.62,entry:4,eaves:.08},'top detail stories height trim',
    'Stepped forms gather toward the center. Narrow projecting fins and angular ornament repeat the ascent between floors.',
    'Remove the crown. The fins still draw the eye up but the skyline becomes quiet.',
    'This compresses a vertical composition into three storeys. A tall tower would exaggerate it.',
    'Lead vertical fluting up to a stepped Art Deco crown with small geometric accents.');
  const modern={roof:7,top:0,panes:1,span:94,surround:.04,trim:3,roofTone:3,entry:4,wall:6};
  style('international','International Style',{...modern,offset:0,height:1.08,porch:5,eaves:.12},'span offset porch surround height',
    'The windows almost touch. Thin dark frames turn individual openings into a horizontal ribbon across a pale box.',
    'Narrow the glass and notice when individual wall piers become legible.',
    'These adjacent window modules suggest a ribbon. They do not model an open structural frame.',
    'Show a crisp flat roof, smooth pale walls and a nearly continuous band of narrow-framed windows.');
  style('brutal','Brutalism',{...modern,wall:5,trim:5,skin:7,roofTone:5,detail:6,span:68,height:.94,stories:3,eaves:.56,surround:.16,porch:5},'detail surround skin span stories',
    'Strong shadows between blunt concrete projections make the envelope look thick. Repeating panels expose its geometric order.',
    'Flatten the ribs and compare the weight of the same grey surface.',
    'Brutalism covers a wider concern with exposed materials and use. Grey color alone is insufficient.',
    'Give the façade an exposed concrete rhythm with deep repeated piers and blunt projecting slabs.');
  // Each component is an independently editable starting point. The wording
  // names which other features to hold still when testing a single change.
  function part(id,title,refs,config,lead,why,cue,limit,change) {
    add(id,title,refs,config,lead,why,cue,limit,change+' Preserve the remaining parts of the building.');
  }
  group='Shape and proportion';
  part('bays','Bay rhythm','terms georgian',{bays:2,skin:2,top:0},'bays width span offset height',
    'Closely repeated openings make the front feel longer. A bay counts one vertical position, even where a door replaces a window.',
    'Count seven positions across the top floor, then switch to three.','Window width here tracks bay size, so use the percentage control to compensate.',
    'Re-space the façade into evenly repeated bays and align both floors vertically.');
  part('symmetry','Entrance symmetry','terms georgian',{...brick,offset:0},'offset bays entry width porch',
    'A centered door gives the front an axis. Moving it shifts where the path leads without changing the rectangular mass.',
    'Follow the path upward and compare how much wall sits on each side.','A central door cannot balance a large one-sided tower on its own.',
    'Move the entrance off axis and align its steps and approach with the new door.');
  part('massing','Height versus frontage','terms prairie',{width:7.5,stories:3,top:0,wall:4,rise:.9},'stories width depth bays rise',
    'The same room-sized details feel different on a tall narrow block and a low broad one. Massing describes this arrangement of large volumes.',
    'Compare the door height against the full front after removing a floor.','The model has no internal floor plan. These ratios are visual starting points.',
    'Adjust the main block’s ratio of width to height while retaining a human-scale entrance.');
  part('turret','Corner turret','terms queen-anne',{tower:1,wall:3,skin:3,top:0},'tower roofTone stories width skin',
    'A small round tower turns a sharp corner into a continuous curve. Its conical cap gives one end a higher accent.',
    'Orbit around the right front and compare the square and round alternatives.','This model carries the turret to the ground. Some turrets project only from upper levels.',
    'Add a single round corner turret with a conical cap and narrow curved rows of windows.');
  part('tower','Square tower','terms italianate',{tower:2,wall:2,head:1,top:0},'tower roofTone head stories width',
    'A raised square volume gives the corner an independent roof. Its vertical edges anchor the long lower block.',
    'Compare where the tower corners align with the façade.','A rooftop cupola sits above the roof rather than growing from the site.',
    'Anchor the right corner with a square tower under its own low pyramidal roof.');
  group='Roof silhouettes';
  const roofNames=['Hip roof','Side gable','Front gable','Mansard','Gambrel','Shed roof','Butterfly roof','Flat roof'];
  [
    ['hip','Four sloping faces return around the corners, keeping a continuous low edge.','Trace the diagonal seams from the corners to the ridge.','A gable has upright end walls. A hip slopes down at the ends too.','Slope all four roof faces toward a short level ridge.'],
    ['side-gable','The long slope faces the street because the ridge runs parallel to it.','Turn the building to find the triangle on the short end.','A straight-on view can disguise this as a hip roof.','Run the ridge along the front and leave vertical triangular end walls.'],
    ['front-gable','The triangle faces the entrance because the ridge points away from the street.','Orbit from the peak to the broad side slope.','Rotating the ridge on a wide plan also changes the slope angle at fixed rise.','Turn a triangular gable toward the street and keep its ridge centered.'],
    ['mansard','A nearly upright lower face changes pitch sharply near the top. The break wraps around all four sides.','Turn to the short side and find the same break.','A gambrel carries this two-pitch profile on just two sides.','Give every roof face a steep skirt and shallow upper pitch.'],
    ['gambrel','A kink on either side of the ridge produces a broad five-sided end.','Orbit to a short end and trace both changes in pitch.','The silhouette can suggest more attic room. It says little about usable clearance.','Use a barn-like gambrel with two pitches per slope and upright ends.'],
    ['shed','One plane makes one wall taller than the opposite wall. The missing ridge gives the roof a clear direction.','Compare the height of the left and right roof edges.','The high edge can dominate a narrow building. Try reducing rise.','Replace the central ridge with one plane rising to the right.'],
    ['butterfly','Two high edges fold into a central valley, reversing the familiar gable outline.','Watch the V against the sky as you raise the edges.','This model explores the silhouette only. It omits drainage details.','Invert the gable to create two upturned wings and a central valley.'],
    ['flat','A straight roofline leaves the outline to the wall and its edge trim.','Compare a thin projecting slab with a parapet.','Flat describes the appearance. Real drainage slopes may be hard to see.','Cap the block with a low, level-looking roof edge.']
  ].forEach(([id,why,watch,limit,prompt],roof)=>part(id,roofNames[roof],roof===6?'butterfly roof':'roof terms',
    {roof,top:0,rise:roof===6?1.3:2.2,wall:2,skin:2},roof===7?'roof eaves top roofTone depth':'roof rise eaves roofTone depth',why,watch,limit,prompt));
  group='Skyline details';
  [
    ['eaves','Overhanging eaves','terms roof',{top:0,eaves:.76},'eaves rise roof sun depth',
      'A projecting roof casts a dark line beneath its edge. Deeper eaves make the wall appear more sheltered.','Watch the shadow above the upper windows.','A cornice is the finished crowning trim. Overhang describes distance.','Extend the eaves evenly on all sides.'],
    ['chimney','Paired chimneys','terms georgian',{...brick,roof:1},'top rise width roofTone roof',
      'Twin stacks bracket the roof. Their vertical silhouettes give a long ridge visible endpoints.','Compare the skyline with and without the stacks.','A chimney flue and a decorative finial have different purposes.','Mark the ridge ends with paired masonry chimneys.'],
    ['dormers','Gabled dormers','terms roof',{roof:1,top:2,rise:2.8},'top bays rise roof eaves',
      'Small roofed windows break the main slope into a row of upright faces.','Follow a front window up to the dormer above it.','A skylight follows the slope. A dormer projects above it.','Project upright windows from the roof and cap each with a small gable.'],
    ['cupola','Cupola','terms italianate',{top:3,roofTone:2,rise:1,detail:3},'top roofTone rise detail width',
      'A compact raised pavilion makes the center of the roof easy to find.','Notice the open-looking band below the cap.','A cupola may be decorative. A belfry specifically houses bells.','Center a small glazed cupola over the ridge.'],
    ['parapet','Parapet','terms pueblo',{...modern,top:4,eaves:.04,wall:2},'top eaves roofTone wall depth',
      'A short extension of the outer wall hides the roof surface from the street.','Tilt down from above to find the recessed surface.','A projecting eave remains visible below a parapet if the slab is wide.','Continue the outer wall upward into a low continuous parapet.'],
    ['battlements','Crenellated parapet','terms collegiate-gothic',{roof:7,top:5,head:2,skin:2,wall:5,eaves:.08},'top eaves head skin wall',
      'Evenly spaced gaps turn a solid parapet into a toothed silhouette.','Compare the solid and interrupted edges against the sky.','Revival battlements can be decorative, so avoid assuming a defensive use.','Alternate raised blocks and regular gaps along the parapet.'],
    ['crown','Stepped crown','art-deco terms',{...modern,top:6,trim:2},'top trim wall width stories',
      'Progressively narrower blocks focus attention on the center of the roofline.','Look at the horizontal shelves on each side of the high point.','A decorative crown can suggest setbacks even where the floors below align.','Step the roofline up in three narrowing stages over the center.']
  ].forEach(row=>part(...row));
  sources['collegiate-gothic']=['PHMC · Collegiate Gothic','https://www.phmc.state.pa.us/portal/communities/architecture/styles/collegiate-gothic.html'];

  group='Openings and glass';
  const face={top:0,wall:1,skin:1,surround:.12,span:54,height:1.52,panes:1};
  [
    ['lintel','Flat lintels','terms federal',{extra:2},'extra span surround panes height',
      'A straight cap gives each opening a horizontal stopping point. This visible lintel sits across the head of the window.','Trace the flat pale block above the glass.','A visible cap can be ornamental. A structural lintel may be concealed.','Emphasize level rectangular lintels above the windows.'],
    ['round','Round arch','terms romanesque-revival',{head:1},'head span surround height trim',
      'A semicircle softens the transition from vertical jambs to the top of the opening.','Widen the opening and follow the curve down to its springing points.','Very wide, low openings flatten the curve in this study.','Use semicircular heads with a broad continuous rim.'],
    ['pointed','Pointed arch','terms gothic-revival',{head:2},'head height surround span trim',
      'Two curves meet at a sharp summit, drawing attention upward even when the opening stays the same height.','Toggle between pointed and round heads. Compare only the upper corners.','A pointed arch can occur outside Gothic design. Check surrounding details.','Bring two curved sides to a crisp point over each opening.'],
    ['segmental','Segmental arch','terms revival',{head:3,extra:5},'head extra surround span height',
      'A shallow arc gives the opening a curved cap with little rise. A wedge accent marks the midpoint.','Follow the top edge just below the white wedge.','This is a visual approximation of a shallow circular segment.','Cover wide windows with low segmental arches and emphasize the center wedge.'],
    ['ogee','Ogee arch','terms',{head:4,trim:2},'head trim surround span height',
      'Each side reverses curvature before the two meet at a point. The reversal gives the crown an S-shaped edge.','Trace from a vertical jamb to the narrow tip.','A pointed arch can have a sharp tip without the reverse curves.','Use an ogee profile with a visible inflection on both sides.'],
    ['bars','Divided lights','glass georgian',{panes:4},'panes span height surround trim',
      'Thin bars split a broad reflection into a grid of small panes. The grid gives scale to a large opening.','Compare one uninterrupted pane with twelve lights.','Narrow glazing bars divide panes. Heavier mullions separate larger window units.','Set a fine, regular three-by-four grid inside each window.'],
    ['ribbon','Ribbon glazing','international terms',{...modern,height:1},'span panes surround height bays',
      'As openings nearly meet, the eye connects dark glass into long bands across the pale wall.','Narrow the span until separate vertical wall strips read clearly.','Several adjacent windows approximate a continuous ribbon here.','Line up broad windows with narrow dividing strips across each floor.'],
    ['shutters','Paired shutters','blinds revival',{extra:1,span:40},'extra span wall height trim',
      'Dark panels on both sides widen the apparent window without adding glass.','Compare the width of the full grouping with the reflection inside it.','These panels are decorative. The model omits hinges and swing clearance.','Frame each window with contrasting paired louvered shutters.'],
    ['fanlight','Fanlight and transom','terms federal',{entry:1},'entry trim offset wall porch',
      'A curved fanlight focuses the entry with radiating bars. A rectangular transom keeps the horizontal grid unbroken.','Zoom in and switch the door head while watching the glass above it.','A transom can also refer to the horizontal dividing member itself.','Center a shallow radiating fanlight directly above the door leaf.'],
    ['balcony','Window balconies','terms spanish-colonial-revival',{extra:4,head:1,wall:6,skin:0,trim:1},'extra span head wall stories',
      'A shallow platform and rail give an upper opening a second outline in front of the glass.','Turn to one side to see how far the platforms project.','The railings are visual cues only. Access and structural supports are outside this model.','Fit shallow balconies with dark railings to the upper windows.']
  ].forEach(([id,t,s,c,...rest])=>part(id,t,s,{...face,...c},...rest));
  group='Porches and supports';
  [
    ['portico','Entrance portico','terms revival',{porch:1},'porch support offset trim entry',
      'A compact roof on two uprights creates a second threshold before the door.','Switch to a temple front and compare how much wall the porch commands.','A portico marks an entrance. A veranda can run well beyond it.','Shelter just the doorway with two columns and a triangular cap.'],
    ['veranda','Veranda','queen-anne bungalow',{porch:3,support:3},'support porch width offset trim',
      'A low roof and regular posts create a long sheltered strip in front of the wall.','Rotate until you can see both the posts and the windows behind.','The roof can obscure the doorway in a high camera view.','Carry a shallow veranda across the front with a clear break at the steps.'],
    ['pediment','Pediment','terms early-classical-revival',{porch:4,detail:2},'porch support trim detail stories',
      'A triangular frame over a horizontal beam crowns the central columns, emphasizing the middle bays.','Find the lower horizontal edge that closes the triangle.','A plain gable can lack this framed base.','Frame a low triangular pediment over a full-height central portico.'],
    ['piers','Tapered porch piers','bungalow terms',{porch:3,support:2},'support porch trim wall width',
      'A wide base narrowing toward the roof makes a short support feel substantial.','Change to round columns and compare the amount of daylight between them.','These pier profiles illustrate proportions only.','Use chunky square bases and tapered shafts under the porch.'],
    ['pilaster','Pilasters','terms revival',{detail:2},'detail bays trim wall sun',
      'Flat uprights attached to the wall suggest a row of columns while leaving most of the frontage flush.','Look at the narrow shadow beside each upright.','A freestanding column leaves a gap behind it.','Separate the bays with shallow wall-bound pilasters and simple caps.'],
    ['buttress','Buttresses','terms collegiate-gothic',{detail:6,head:2,skin:2},'detail sun head trim bays',
      'Deep tapering projections give a thin wall the appearance of extra support at intervals.','Rotate to compare the depth at the base with the depth at the top.','The model illustrates placement, without evaluating structural thrust.','Project stepped masonry buttresses between pointed windows.']
  ].forEach(([id,t,s,c,...rest])=>part(id,t,s,{top:0,wall:4,...c},...rest));
  group='Surfaces and trim';
  [
    ['brick','Brick courses','joints georgian',{wall:1,skin:1},'skin wall trim sun span',
      'Small staggered rectangles establish a fine scale. The horizontal joints tie separate window bays together.','Compare the number of courses beside one door with the larger stone blocks.','This running pattern represents one of many possible bonds.','Give the brickwork narrow joints with alternate rows offset.'],
    ['ashlar','Ashlar masonry','stone romanesque-revival',{wall:2,skin:2},'skin wall trim sun width',
      'Regular cut stone faces form long horizontal beds. Fewer, larger units make the same wall look heavier.','Trace a joint from one opening toward the next.','Rectangular units suggest dressed stone. Material cannot be confirmed from joint shape alone.','Use broad, even courses of dressed stone.'],
    ['clapboard','Clapboard siding','terms stick',{wall:3,skin:3},'skin wall trim sun stories',
      'Narrow horizontal laps make long shadows that visually stretch the façade.','Compare horizontal courses with upright boarding.','The lips stand in for overlaps. Individual boards are simplified.','Run narrow overlapping painted boards horizontally across the wall.'],
    ['timber','Half-timber pattern','tudor-revival stick',{skin:5,trim:1,roof:2},'skin trim roof bays wall',
      'Dark upright and diagonal members divide pale infill into panels. Their angle is visible even from a distance.','Look at the diagonals along the edges of the gable and lower wall.','Revival trim can imitate a structural timber frame.','Contrast dark surface timbers and triangular braces against pale infill.'],
    ['quoins','Quoins','terms georgian',{wall:1,detail:1},'detail trim wall sun depth',
      'Alternating long and short corner stones outline the ends of the block. The alternating lengths tie two visible faces together.','Orbit past a corner and follow one course around it.','A plain vertical corner strip lacks the alternating rhythm.','Pick out both corners with alternating light quoin blocks.'],
    ['brackets','Eave brackets','terms italianate',{detail:3,eaves:.64},'detail eaves trim sun bays',
      'Repeated small braces make the transition from wall to projecting roof visible in shadow.','Tilt toward street level to see the braces under the cornice.','A short overhang can leave decorative braces visually dominant.','Repeat paired diagonal brackets immediately below the roof edge.'],
    ['belt','Belt courses','prairie high-victorian-gothic',{detail:4,wall:1,stories:3},'detail stories trim wall sun',
      'A narrow strip continuing across a wall connects separate bays and marks floor divisions.','Follow the line past the corner to the next face.','Strong bands may compete with a deliberately vertical design.','Continue contrasting horizontal bands around each storey.'],
    ['vigas','Vigas','pueblo',{...examples.pueblo,wall:4},'detail wall top eaves sun',
      'Round beam ends project beyond the plaster, creating a regular rhythm of short shadows.','Orbit toward the side to see the cylinders extend out from the wall.','Here only the visible ends are represented. Interior framing is omitted.','Expose a row of round timber ends beneath the roofline.']
  ].forEach(([id,t,s,c,...rest])=>part(id,t,s,{top:0,wall:2,...c},...rest));

  group='Sun screens';
  const screens={...modern,top:0,wall:5,span:74,surround:.08,height:1.42,trim:4,stories:3};
  [
    ['louvers','Horizontal louvers',6,'Repeated projecting blades interrupt the view from above, breaking window reflections into narrow horizontal strips.',
      'Look down from Roof view, then lower the camera until you can see between the blades.',
      'The blades also block part of the view out. Their effectiveness depends on the real sun path.',
      'Project matching horizontal blades across each pane. Check the gaps from street level and from above.'],
    ['fins','Vertical fins',7,'Tall blades conceal glass at an oblique angle while leaving a more open view straight ahead.',
      'Orbit along the street until the fins hide the reflections.',
      'A vertical blade can leave the window exposed to light coming straight at it.',
      'Replace the horizontal screen with vertical fins of equal depth. Verify the change from front and corner views.'],
    ['eggcrate','Eggcrate shading',8,'Combining blades in both directions turns the glass into a grid of deep cells.',
      'Compare the cell walls at the top and the side of each opening.',
      'A dense lattice can darken interiors. The model shows geometry and exterior shadows only.',
      'Build an open grid of projecting sunshades over the same windows. Keep the existing glazing visible behind it.']
  ].forEach(([id,title,extra,...copy])=>part(id,title,'shade brise',{...screens,extra},'extra surround span height sun',...copy));

  group='Brick bonds';
  [
    ['english-bond','English bond',8,'A row of short brick ends alternates with a row of long sides. The change reads as horizontal bands.',
     'Compare the number of short and long faces in two adjacent courses.',
     'The façade only shows exposed faces. It cannot establish how the wall is tied behind them.',
     'Alternate header and stretcher courses with staggered joints. Keep the brick dimensions constant.'],
    ['flemish-bond','Flemish bond',9,'Every row of bricks alternates short ends (headers) with long sides (stretchers). Centering a header above each stretcher makes the pattern repeat diagonally across the wall.',
     'Find a short header above the middle of a long stretcher.',
     'At a distance the alternating faces can disappear into a single texture.',
     'Alternate headers and stretchers on each row. Center headers over the stretchers below and inspect a close view.'],
    ['header-bond','Header bond',10,'Showing short ends throughout produces more vertical joints across the same length of wall.',
     'Count short faces between the nearest two windows and follow the offset into the next row.',
     'A decorative veneer can imitate the same face without the full brick depth.',
     'Show header faces throughout with half-header offsets on neighboring rows. Preserve the course height.']
  ].forEach(([id,title,skin,...copy])=>part(id,title,'bonds joints',{...brick,skin,detail:0,top:0},'skin wall width bays span',...copy));

  group='Buildings across regions';
  part('canadian-hotel','Canadian railway hotel','laurier',{wall:0,skin:2,tower:1,stories:3,roof:0,rise:3.3,top:2,roofTone:2,bays:2,porch:1,head:2},'tower rise roofTone top bays',
    'A steep roof, projecting turret and pale masonry recall the Château-style railway hotel silhouette seen in Ottawa.',
    'Find the pointed corner at street level, then inspect the roof from above.',
    'This small block borrows selected cues from the Château Laurier. It leaves out its scale, plan and additions.',
    'Use a steep roofline, pale limestone courses and a conical corner over regular hotel bays.');
  part('regency','Regency frontage','regencyUK',{wall:6,skin:0,stories:3,roof:7,top:4,bays:0,span:42,panes:3,height:1.56,extra:4,trim:3,porch:1,support:0},'extra panes height wall bays',
    'Tall sash-like openings and dark upper rails stand out against pale rendered walls.',
    'Orbit until the balcony projects beyond the smooth façade.',
    'One detached model cannot show the continuous street rhythm of a terrace. Details varied between houses.',
    'Give the street front a pale stucco finish, tall divided windows and dark balconies.');
  part('square-villa','New Zealand square villa','hamilton',{stories:1,width:7.25,depth:7,bays:0,roof:0,rise:2.31,wall:3,trim:0,skin:3,porch:3,support:3,top:1,panes:2,height:1.56,offset:1},'porch support skin rise bays',
    'A low veranda sits below a hipped roof. A centered door and evenly spaced windows give the front a balanced outline.',
    'Follow the horizontal weatherboards under the separate veranda canopy.',
    'An offset projecting bay belongs to a different villa arrangement. The model omits the interior hall and rear additions.',
    'Sketch a square-fronted timber villa with a separate veranda, slender posts and a centered doorway.');

  // Batch faces into a single static mesh on each edit. Helpers work in the
  // current façade's coordinates, with positive Z pointing away from the wall.
  const shapes=new Map();
  function primitive(key,make) {
    if(!shapes.has(key)) {
      let g=make();
      if(g.index)g=g.toNonIndexed();
      shapes.set(key,g);
    }
    return shapes.get(key);
  }
  const tau=Math.PI*2, V=(x,y,z)=>new T.Vector3(x,y,z);
  const color=(c,s=1)=>new T.Color(c).multiplyScalar(s);
  function model(p) {
    const xyz=[],rgb=[],normals=[];
    let ox=0,oz=0,cs=1,sn=0;
    function frame(x=0,z=0,a=0){ox=x;oz=z;cs=Math.cos(a);sn=Math.sin(a)}
    function write(c,x,y,z,n) {
      xyz.push(ox+x*cs+z*sn,y,oz+z*cs-x*sn);
      normals.push(n.x*cs+n.z*sn,n.y,n.z*cs-n.x*sn);
      rgb.push(c.r,c.g,c.b);
    }
    const tmp=V(),normal=V();
    function stamp(g,col,x,y,z,w,h,d,q) {
      if(!w||!h||!d)return;
      const {position,normal:n}=g.attributes,c=color(col);
      for(let i=0;i<position.count;i++) {
        tmp.fromBufferAttribute(position,i).set(tmp.x*w,tmp.y*h,tmp.z*d);
        normal.fromBufferAttribute(n,i).set(normal.x/w,normal.y/h,normal.z/d).normalize();
        if(q){tmp.applyQuaternion(q);normal.applyQuaternion(q)}
        write(c,tmp.x+x,tmp.y+y,tmp.z+z,normal);
      }
    }
    const cube=primitive('box',()=>new T.BoxGeometry());
    function box(c,x,y,z,w,h,d){stamp(cube,c,x,y,z,w,h,d)}
    function drum(c,x,y,z,r,h,ratio=1,n=12,q) {
      stamp(primitive('d'+n+'-'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,r,h,r,q);
    }
    function beam(c,a,b,width,depth=width) {
      const mid=a.clone().lerp(b,.5),dif=b.clone().sub(a);
      stamp(cube,c,mid.x,mid.y,mid.z,width,dif.length()+.008,depth,
        new T.Quaternion().setFromUnitVectors(V(0,1,0),dif.normalize()));
    }
    function tri(col,a,b,c) {
      normal.subVectors(b,a).cross(tmp.subVectors(c,a));
      if(normal.lengthSq()<1e-14)return;
      normal.normalize();
      const tint=color(col);
      for(const v of [a,b,c])write(tint,v.x,v.y,v.z,normal);
    }
    function quad(col,a,b,c,d){tri(col,a,b,c);tri(col,a,c,d)}
    function panel(c,x,y,z,w,h) {
      quad(c,V(x-w/2,y-h/2,z),V(x+w/2,y-h/2,z),V(x+w/2,y+h/2,z),V(x-w/2,y+h/2,z));
    }
    function finish(){
      const g=new T.BufferGeometry();
      for(const [key,data] of [['position',xyz],['normal',normals],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      return g;
    }
    if(p.study){
      window.guide.drawStudy(p,{frame,V,box,drum,beam,tri,quad,panel,color,stamp,primitive});
      return finish();
    }
    const wall=[0xf1dfbc,0xad4937,0xd4ac77,0x699c8b,0xe29b49,0xa6a6a0,0xfffcf4,0xa16543,0x6a8697][p.wall];
    const trim=[0xfff0cc,0x563325,0xf2b449,0x263344,0xffffff,0x989283,0x1d6266][p.trim];
    const roof=[0x35485d,0xc45430,0x388b84,0x273440,0x6e3c2b,0xc5b69d][p.roofTone];
    const iron=0x203545,wood=0x70422d,door=0x175357,gold=0xf9b143,base=0xa79a87;
    const W=p.width,D=p.depth,N=p.bays*2+3,B=.34,F=2.19,H=B+F*p.stories;
    const X=W/2,Z=D/2,doorX=(p.offset-1)*W/N;
    let seed=5;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Garden. The path follows the selected entrance. Fixed trees give scale.
    const treeGeo=primitive('leaves',()=>new T.IcosahedronGeometry(1,1));
    function leaves(c,x,y,z,w,h,d){stamp(treeGeo,c,x,y,z,w,h,d)}
    box(0xe4ddca,0,-.29,0,180,.2,180);
    box(0xb9a997,0,-.142,0,15,.14,11.8);
    box(0xd0c3ab,0,-.067,0,15.2,.085,12);
    box(0x9cad62,0,-.023,0,14.95,.049,11.78);
    for(let i=0;i<4;i++) {
      const a=i*tau/4,len=i%2?11.8:15;
      frame(Math.sin(a)*(i%2?7.46:5.86),Math.cos(a)*(i%2?7.46:5.86),a);
      box(0xe6d7bd,0,.045,0,len,.118,.128);
      for(let j=0;j<len*2;j++)box(0xbcae9c,j*.5-len/2,.104,0,.01,.004,.127);
    }
    frame();
    const deck=p.porch&&p.porch!==5?1.174:0,run=deck?.281:.488;
    const walk=5.8-Z-deck-3*run;
    for(let j=0;j<6;j++)box(j%2?0xdcc8ab:0xe9d5b9,doorX,.021,5.799-(j+.5)*walk/6,1.67,.048,walk/6-.022);
    for(const s of [-1,1]) {
      const x=s*6.28;
      for(let j=0;j<3;j++) {
        const z=2.42-j*2.35,h=j===0?2.36:j===1?3.02:3.64;
        drum(wood,x,.37*h,z,.112,.74*h,.65);
        leaves(0x397652,x,.68*h,z,.61,.41*h,.65);
        leaves(0x649541,x-.19,.76*h,z+.085,.484,.3*h,.507);
      }
      const end=doorX+s*1.35,start=s*6.83,len=Math.abs(start-end);
      const az=Z+deck+.528;
      box(0x5c8142,(start+end)/2,.172,az,len,.36,.78);
      for(let j=0;j<Math.ceil(len*3.2);j++){
        const xx=start+(end-start)*(j+.5)/Math.ceil(len*3.2);
        leaves(j%2?0x709b49:0x5f9144,xx,.39,az,.319,.182+rnd()*.16,.4);
        for(let i=0;i<3;i++) {
          const tint=[0xec7c38,0xffdb72,0xfff3cf,0xcd5461][Math.floor(rnd()*4)];
          drum(tint,xx+.28*rnd()-.14,.39+rnd()*.21,az+.29+rnd()*.14,.071,.105,.69,6);
        }
      }
      for(let j=0;j<5;j++)leaves(j%2?0x416f42:0x54773d,s*(2+j),.24,-4.58,.72,.498,.484);
      for(let j=0;j<3;j++)leaves(j%2?0x8dae55:0x6c9342,s*(6.36-j*.58),.18,4.68,.431,.287,.355);
    }
    // Continuous plinth, body and cornice.
    box(base,0,B/2,0,W+.23,B,D+.23);
    box(color(base,1.28),0,B-.067,0,W+.34,.135,D+.34);
    box(wall,0,(H+B)/2,0,W,H-B,D);
    box(color(trim,.71),0,H-.104,0,W+.17,.115,D+.17);
    box(trim,0,H-.023,0,W+.257,.104,D+.257);
    function skin(L,bays) {
      const h=H-B,step=L/bays;
      if([1,2,6,7].includes(p.skin)) {
        const [cols,rows,join]=({1:[.45,.173,.013],2:[.87,.338,.023],6:[.304,.193,.018],7:[1.26,1.095,.032]})[p.skin];
        const nx=Math.round(L/cols),ny=Math.round(h/rows),dx=L/nx,dy=h/ny;
        panel(color(wall,p.skin===1?1.55:.64),0,B+h/2,.0027,L,h);
        for(let y=0;y<ny;y++)for(let i=0;i<=nx;i++) {
          const left=(i-(y%2&&p.skin!==7?.5:0))*dx;
          const a=Math.max(0,left),b=Math.min(L,left+dx);
          if(a>=b)continue;
          panel(color(wall,.892+rnd()*.185),(a+b-L)/2,B+dy*(y+.5),.008,b-a-join,dy-join);
        }
      }
      // A unit is the width of one header including the joint. Clip end pieces at the return.
      if(p.skin>=8){
        const unit=.225,ny=Math.round(h/.173),dy=h/ny;
        panel(color(wall,1.56),0,B+h/2,.0027,L,h);
        for(let row=0;row<ny;row++){
          const alternating=p.skin===9;
          let header=p.skin===10||alternating||row%2===1;
          let left=row%2?-(alternating?1.5:.5)*unit:0;
          while(left<L){
            const right=left+(header?unit:2*unit),a=Math.max(0,left),b=Math.min(L,right);
            if(b-a>.014)panel(color(wall,(header?.82:.96)+rnd()*.12),(a+b-L)/2,B+dy*(row+.5),.008,b-a-.013,dy-.013);
            left=right;
            if(alternating)header=!header;
          }
        }
      }
      if(p.skin===3)for(let y=B+.145;y<H;y+=.145) {
        box(color(wall,.8),0,y,.009,L,.021,.036);
      }
      if(p.skin===4)for(let x=-L/2+.134;x<L/2;x+=.243)box(color(wall,.89),x,B+h/2,.015,.057,h,.049);
      if(p.skin===5){
        for(let i=0;i<=bays;i++)box(trim,-L/2+i*step,B+h/2,.039,.096,h,.107);
        for(let j=0;j<p.stories;j++) {
          const y=B+F*j;
          box(trim,0,y+.038,.04,L,.105,.117);
          for(let i=0;i<bays;i++)for(const s of [-1,1]) {
            const x=-L/2+step*(i+.5);
            beam(trim,V(x+s*step*.5,y+.21,.066),V(x+s*step*.228,y+1.93,.066),.1,.063);
          }
        }
      }
      if(p.detail===1)for(let j=0;j<p.stories*7;j++)for(const s of [-1,1]){
        const w=j%2?.31:.49;
        box(trim,s*(L/2-w/2+.052),B+(j+.5)*F/7,.038,w,F/7-.022,.106);
      }
      if(p.detail===2||p.detail===6)for(let j=0;j<=bays;j++) {
        const x=(j/bays-.5)*L;
        const thick=p.detail===6;
        box(trim,x,B+h/2,.093,thick?.298:.175,h,thick?.446:.241);
        for(const y of [B+.131,H-.241])box(trim,x,y,.164,thick?.389:.289,.181,thick?.54:.346);
        if(thick)for(let k=0;k<2;k++) {
          const len=h*(.325+.3*k);
          box(trim,x,B+len/2,.509-k*.137,.317,len,.294);
          box(color(trim,1.11),x,B+len,.51-k*.137,.341,.085,.303);
        }
      }
      if(p.detail===3)for(let j=0;j<bays;j++)for(const s of [-1,1]) {
        const x=(j+.5-bays/2)*step+.16*s;
        box(trim,x,H-.168,.204,.111,.096,.412);
        beam(trim,V(x,H-.444,.04),V(x,H-.157,.393),.092);
      }
      if(p.detail===4)for(let k=1;k<=p.stories;k++){
        box(trim,0,B+k*F-.174,.037,L+.132,.139,.138);
        box(color(trim,.86),0,B+k*F-.304,.043,L+.13,.036,.13);
      }
      if(p.detail===5)for(let i=0;i<=bays;i++) {
        const x=(i/bays-.5)*L;
        for(let k=-1;k<=1;k++) {
          const len=h+(k?.087:.31);
          box(k?trim:iron,x+k*.073,B+len/2,.098,.069,len,k?.162:.22);
        }
        for(let k=1;k<p.stories;k++) {
          const y=B+k*F;
          for(const s of [-1,1])beam(trim,V(x,y-.162,.241),V(x+s*.241,y+.067,.241),.063);
        }
      }
      if(p.detail===7)for(let j=0;j<Math.floor(L/.46);j++) {
        drum(wood,j*.46-L/2+.26,H-.29,.178,.099,.439,1,10,new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2));
      }
    }

    function rail(x,y,z,w,opening=0,c=iron) {
      const n=Math.ceil(w/.134);
      for(let j=0;j<=n;j++){
        const at=w*(j/n-.5);
        if(opening && Math.abs(x+at-doorX)<opening)continue;
        box(c,x+at,y+.211,z,.027,.422,.027);
      }
      if(opening) {
        for(const s of [-1,1]) {
          const a=x+s*w/2,b=doorX+s*opening;
          if((a-b)*s>0)box(c,(a+b)/2,y+.417,z,Math.abs(a-b),.055,.084);
        }
      } else box(c,x,y+.417,z,w,.049,.051);
    }
    function pediment(x,y,z,w,h,d) {
      box(trim,x,y,z-d/2,w,.138,d);
      tri(color(trim,.81),V(x-w/2,y,z),V(x+w/2,y,z),V(x,y+h,z));
      for(const s of [-1,1]){
        beam(roof,V(x+s*w/2,y,z-d/2),V(x,y+h,z-d/2),.098,d+.057);
        beam(trim,V(x+s*w/2,y,z+.04),V(x,y+h,z+.04),.07);
      }
      box(trim,x,y-.066,z,w+.07,.054,.142);
    }
    // A window uses an extruded edge over opaque, two-tone glass. Evaluate
    // the same profile at glazing bars to terminate them on curved heads.
    function windowAt(x,y,w,h,story,head=p.head,tiny=false) {
      const r=w/2;
      const t=tiny?.046:Math.min(p.surround,w*.225);
      const rise=Math.min(h*.569,[0,r,r*.984,r*.35,r*1.12][head]);
      function top(u) {
        u=Math.min(1,Math.abs(u));
        let v=1;
        if(head===1)v=Math.sqrt(1-u*u);
        if(head===2)v=.44*Math.sqrt(1-u*u)+.56*(1-u);
        if(head===3){
          // Radius of a circle from its half chord r and sagitta rise.
          const radius=(r*r+rise*rise)/(2*rise);
          v=(Math.sqrt(radius*radius-(r*u)**2)-radius+rise)/rise;
        }
        if(head===4)v=1-Math.cbrt(u)*.72-u**4*.28;
        return y+h-rise*(1-v);
      }
      const z=.126,depth=t*1.54+.082,bar=tiny?.026:.033;
      const cap=y+h-rise,glass=story%2?0x30516a:0x274159;
      panel(iron,x,y+(cap-y)*.5,z-.017,w+.038,cap-y+.02);
      panel(glass,x,y+(cap-y)*.5,z,w,cap-y);
      panel(story%2?0x648599:0x476780,x,cap-(cap-y)*.29,z+.003,w,.58*(cap-y));
      panel(color(iron,1.08),x-r*.76,y+(cap-y)*.5,z+.004,r*.29,cap-y);
      if(!head)box(trim,x,cap,z,w+t,t,depth);
      else {
        const steps=16;
        for(let i=0;i<steps;i++){
          const a=i/steps*2-1,b=(i+1)/steps*2-1;
          const p1=V(x+r*a,top(a),z),p2=V(x+r*b,top(b),z);
          quad(story%2?0x648599:0x476780,V(p1.x,cap,z),p1,p2,V(p2.x,cap,z));
          beam(trim,p1,p2,t,depth);
          if(i>0)box(trim,p1.x,p1.y,z,t*.89,t*.89,depth*.983);
        }
      }
      for(const s of [-1,1]) box(trim,x+s*r,(y+cap)/2,z,t,cap-y+t,depth);
      box(trim,x,y,z+.016,w+t+.091,t+.026,depth+.07);
      const div=tiny?2:p.panes;
      const cols=[1,2,2,2,3,3][div],rows=[1,1,2,3,4,1][div];
      for(let i=1;i<cols;i++){
        const u=(i/cols-.5)*(div===5?3.54:2),height=top(u)-y;
        box(trim,x+r*u,y+height/2,z+.028,div===5?.06:bar,height,.045);
      }
      for(let i=1;i<rows;i++)box(trim,x,y+(cap-y)*i/rows,z+.031,w,bar,.051);
      if(tiny)return;
      if(p.extra===1)for(const s of [-1,1]){
        const a=x+s*(r+t*.6+w*.167);
        box(door,a,y+h/2,.095,w*.315,h,.099);
        for(let j=1;j<10;j++)box(0x20746b,a,y+h*j/10,.151,w*.267,.022,.035);
      }
      if(p.extra===2)box(trim,x,y+h+.063,.154,w+.274,.13,.245);
      if(p.extra===3) {
        box(trim,x,y+h+.062,.171,w+.226,.101,.287);
        box(color(trim,1.09),x,y+h+.131,.195,w+.309,.052,.341);
      }
      if(p.extra===4 && story>0) {
        box(trim,x,y-.064,.271,w+.295,.102,.592);
        rail(x,y-.009,.545,w+.224);
        for(const s of [-1,1])box(iron,x+s*(w/2+.11),y+.409,.364,.044,.042,.391);
      }
      if(p.extra>=6){
        const projection=.13+t*3.1,mid=.17+projection/2;
        if(p.extra!==7)for(let i=1;i<=5;i++)
          box(trim,x,y+h*i/5,mid,w+.08,.042,projection);
        if(p.extra!==6)for(let i=0;i<4;i++)
          box(trim,x-r+w*i/3,y+h/2,mid,.044,h+.045,projection+.01);
      }
      if(p.extra===5) {
        const a=y+h-.101,b=y+h+.169;
        quad(color(trim,.82),V(x-.06,a,.309),V(x+.06,a,.309),V(x+.137,b,.309),V(x-.137,b,.309));
        box(trim,x,y+h+.045,.245,.144,.21,.122);
      }
    }
    function entrance() {
      const x=doorX,w=Math.min(W/N*.77,1.059),y=B;
      box(iron,x,y+.796,.093,w,1.592,.161);
      box(door,x,y+.773,.191,w-.115,1.526,.089);
      for(const s of [-1,1]) {
        box(trim,x+s*w/2,y+.79,.153,.102,1.58,.22);
        for(let j=0;j<2;j++) {
          const xx=x+s*.197*w,yy=y+.416+j*.69;
          box(0x287067,xx,yy,.245,w*.336,.602,.025);
          box(door,xx,yy,.266,w*.278,.517,.028);
        }
      }
      box(gold,x+w*.296,y+.776,.323,.064,.159,.059);
      if(W/N>1.47)for(const s of [-1,1]){
        const sx=x+s*(w*.5+.188);
        box(iron,sx,y+1.251,.112,.082,.201,.23);
        box(0xffcc66,sx,y+1.316,.223,.118,.185,.109);
        box(iron,sx,y+1.212,.223,.145,.041,.14);
        drum(iron,sx,y+1.469,.223,.137,.127,.081,4);
      }
      box(trim,x,y+1.566,.169,w+.184,.076,.277);
      const bottom=y+1.595;
      if(p.entry===0) {
        box(trim,x,bottom+.136,.132,w+.096,.285,.159);
        box(iron,x,bottom+.135,.225,w-.033,.176,.057);
        for(const s of [-1,1])box(trim,x+s*w*.175,bottom+.135,.271,.036,.185,.054);
      }
      if(p.entry===1||p.entry===3) {
        const n=p.entry===3?2:12;
        const pt=(i)=>V(x+.493*w*Math.cos(Math.PI*i/n),bottom+(n===2?.449:.341)*Math.sin(Math.PI*i/n),.147);
        for(let i=0;i<n;i++) {
          const a=pt(i),b=pt(i+1);
          tri(iron,V(x,bottom,.147),a,b);
          beam(trim,a,b,.088,.202);
          if(i%2===0)beam(trim,V(x,bottom,.199),pt(i).setZ(.199),.03);
        }
      }
      if(p.entry===2)pediment(x,bottom+.053,.379,w+.448,.317,.335);
      for(let j=0;j<3;j++)box(0xc8b69d,x,B*(3-j)/6,deck+(.5+j)*run,1.76-j*.044,B*(3-j)/3,run+.008);
    }
    for(let i=0;i<4;i++) {
      const a=i*tau/4,L=i%2?D:W,bays=i%2?Math.round(D/1.76):N;
      frame(X*Math.sin(a),Z*Math.cos(a),a);
      skin(L,bays);
      for(let j=0;j<p.stories;j++)for(let k=0;k<bays;k++) {
        const x=L*((k+.5)/bays-.5);
        if(i===0&&j===0&&Math.abs(x-doorX)<.01){entrance();continue}
        windowAt(x,B+F*j+(F-p.height)*.474,L/bays*p.span*.01,p.height,j);
      }
    }
    frame(0,Z);
    if(p.porch) {
      const full=p.porch===2||p.porch===4;
      const wide=p.porch===3||p.porch===2;
      const center=wide||full?0:doorX;
      const width=wide?W+.407:p.porch===4?W*.587:p.porch===5?2.91:2.41;
      const h=(full?H:F+B)-.092,d=wide?1.453:1.168;
      if(p.porch===5) {
        box(roof,center,h,d/2,width,.107,d);
        box(trim,center,h-.079,d/2,width-.081,.057,d-.067);
        for(const s of [-1,1])beam(iron,V(center+s*width*.386,h-.01,d*.89),V(center+s*width*.386,h+.396,.01),.027);
      } else {
        const count=wide?N+1:p.porch===4?4:2;
        box(color(base,1.24),center,B/2,.576,width-.035,B,1.196);
        for(let i=0;i<count;i++){
          const x=center+(i/(count-1)-.5)*(width-.514),z=d-.394;
          const radius=[.123,.133,.178,.068][p.support]*(full?1.19:1);
          const height=h-B-.19;
          if(p.support===0)drum(trim,x,B+height/2,z,radius,height,.878,16);
          else if(p.support===2) {
            box(base,x,B+.367,z,.448,.734,.448);
            drum(trim,x,B+.367+height*.5,z,radius*1.392,height-.734,.606,4,
              new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI/4));
          } else box(trim,x,B+height/2,z,radius*2,height,radius*2);
          for(const y of [B+.069,h-.212]) {
            box(trim,x,y,z,radius*2.93,.164,radius*2.93);
            box(color(trim,.855),x,y+.068,z,radius*3.13,.052,radius*3.13);
          }
        }
        box(trim,center,h-.096,d/2,width-.064,.173,d);
        if(p.porch===3) {
          box(roof,center,h+.017,d/2,width+.067,.111,d+.14);
          rail(center,B,d-.394,width-.48,.909,trim);
        } else pediment(center,h+.047,d,width,.163*width,d);
      }
    }
    frame();

    // Slopes share a common edge function, including the break on mansards.
    const RX=X+p.eaves,RZ=Z+p.eaves,R=p.roof===7?0:p.rise;
    const Y=H+.094;
    function slope(a,b,c,d,lines=true) {
      quad(roof,a,b,d,c);
      const n=Math.max(2,Math.round(a.distanceTo(c)*4));
      for(let i=1;i<n&&lines;i++) {
        const f=i/n,u=a.clone().lerp(c,f),v=b.clone().lerp(d,f);
        beam(color(roof,.813),u,v,.023);
      }
      beam(color(roof,1.14),a,c,.068);
      beam(color(roof,1.072),b,d,.068);
      beam(roof,a,b,.101);
      if(c.distanceTo(d)>.001)beam(color(roof,1.147),c,d,.079);
    }
    function hip(x,z,y,rx,rz,tx,tz,h,lines=true) {
      for(const s of [-1,1]) {
        slope(V(x-rx,y,z+s*rz),V(x+rx,y,z+s*rz),
          V(x-tx,y+h,z+s*tz),V(x+tx,y+h,z+s*tz),lines);
        slope(V(x+s*rx,y,z-rz),V(x+s*rx,y,z+rz),
          V(x+s*tx,y+h,z-tz),V(x+s*tx,y+h,z+tz),lines);
      }
    }
    box(roof,0,H+.051,0,RX*2,.115,RZ*2);
    if(p.roof===0)hip(0,0,Y,RX,RZ,RX*.496,0,R);
    else if(p.roof===3) {
      hip(0,0,Y,RX,RZ,RX-.516,RZ-.516,R*.772);
      hip(0,0,Y+R*.772,RX-.516,RZ-.516,RX*.534,0,R*.228);
    } else if(p.roof!==7) {
      const sideways=p.roof===1||p.roof===4;
      frame(0,0,sideways?Math.PI/2:0);
      const w=sideways?RZ:RX,d=sideways?RX:RZ;
      const profile={
        1:[[-1,0],[0,1],[1,0]],2:[[-1,0],[0,1],[1,0]],
        4:[[-1,0],[-.683,.69],[0,1],[.683,.69],[1,0]],
        5:[[-1,0],[1,1]],6:[[-1,1],[0,0],[1,1]]
      }[p.roof];
      for(let j=1;j<profile.length;j++) {
        const [u,a]=profile[j-1],[v,b]=profile[j];
        const A=u*w,B=v*w,ya=Y+a*R,yb=Y+b*R;
        slope(V(A,ya,-d),V(A,ya,d),V(B,yb,-d),V(B,yb,d));
        for(const s of [-1,1]) {
          const z=s*(d-p.eaves);
          quad(wall,V(A,Y,z),V(A,ya,z),V(B,yb,z),V(B,Y,z));
          beam(trim,V(A,ya-.061,s*d),V(B,yb-.061,s*d),.109,.145);
          if(p.skin===5){
            const x1=V(A,ya-.041,z+s*.038),x2=V(B,yb-.041,z+s*.038);
            beam(trim,x1,x2,.135);
            const q=x1.clone().lerp(x2,.5);
            beam(trim,V(a>b?A:B,Y,z+s*.038),q,.097);
            beam(trim,V(q.x,Y,q.z),q,.093);
          }
        }
      }
      for(const s of [-1,1]) {
        const high=R*profile[s<0?0:profile.length-1][1];
        if(high)box(wall,s*(w-p.eaves-.04),Y+high/2,0,.081,high,(d-p.eaves)*2);
        if(p.skin===5&&(p.roof===1||p.roof===2))box(trim,0,Y+R/2,s*(d-p.eaves+.054),.123,R,.108);
        if(p.skin!==5 && [1,2,4].includes(p.roof) && R>1.28 && (s===-1||p.porch!==2)){
          const r=Math.min(R*.167,.439),y=Y+.411*R,z=s*(d-p.eaves+.04);
          const face=new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2);
          drum(trim,0,y,z,r,.128,1,24,face);
          drum(iron,0,y,z+.074*s,r*.767,.056,1,24,face);
          const spokes=p.head===2?8:4;
          for(let j=0;j<spokes;j++){
            const a=tau*j/spokes;
            beam(trim,V(0,y,z+s*.101),V(.806*r*Math.cos(a),y+.806*r*Math.sin(a),z+s*.101),.039);
          }
        }
      }
      frame();
    }
    const ridge=Y+R;
    if(p.top===1)for(const s of [-1,1]) {
      const x=s*X*.712,z=-.349;
      const y=Y+R*([2,5,6].includes(p.roof)?(p.roof===2?.37:p.roof===5?.5+s*.334:.703):.939)+.571;
      box(0x9b5042,x,(H+y)/2,z,.49,y-H,.598);
      box(0xce8460,x,y-.031,z,.591,.156,.698);
      box(iron,x,y+.066,z,.518,.059,.664);
      for(const k of [-1,1])drum(0xa55036,x,y+.173,z+k*.14,.087,.234);
    }
    const fitsDormer=[0,1,3,4].includes(p.roof);
    if(p.top===2&&fitsDormer) {
      const h=Math.min(1.046,R*.714);
      for(let i=1;i<N-1;i++){
        const x=W*((i+.5)/N-.5),w=Math.min(.966,W/N*.736);
        const inset=p.roof===3?.09:p.roof===4?.17:.355;
        frame(x,RZ-inset);
        const len=p.roof===0||p.roof===1?Math.min(RZ*.947,h/R*RZ):.63;
        box(trim,0,Y+h/2,-len/2,w,h,len);
        windowAt(0,Y+h*.14,w*.64,h*.711,1,0,true);
        pediment(0,Y+h,.167,w+.154,h*.31,len+.111);
        frame();
      }
    }
    if(p.top===3||p.top===2&&!fitsDormer) {
      const y=p.roof===5?Y+.5*R:p.roof===6?Y+.214*R:ridge;
      box(trim,0,y+.318,0,1.341,1.098,1.341);
      box(iron,0,y+.479,0,1.349,.522,1.349);
      for(const x of [-.607,0,.607])for(const z of [-.607,0,.607])
        box(trim,x,y+.477,z,.161,.724,.161);
      box(trim,0,y+.818,0,1.531,.141,1.531);
      hip(0,0,y+.9,.827,.827,0,0,.549,false);
      drum(gold,0,y+1.53,0,.061,.302,.13);
    }
    if(p.top===4||p.top===5)for(let i=0;i<4;i++) {
      const a=i*tau/4,len=i%2?D:W;
      frame((X-.088)*Math.sin(a),(Z-.088)*Math.cos(a),a);
      box(wall,0,Y+.198,0,len,.433,.168);
      box(trim,0,Y+.428,0,len+.012,.069,.209);
      if(p.top===5) {
        const n=Math.round(len/.769);
        for(let j=0;j<=n;j++)box(wall,(j/n-.5)*(len-.31),Y+.621,0,.352,.392,.18);
      }
    }
    frame();
    if(p.top===6) {
      for(let i=0;i<3;i++) {
        const w=W*(.698-i*.167),h=(i+1)*.321;
        box(wall,0,Y+h/2,Z-.661+i*.14,w,h,1.517-i*.217);
        box(trim,0,Y+h,Z-.607+i*.14,w+.132,.081,1.534-i*.224);
      }
      for(let j=-2;j<=2;j++) {
        const h=1.27-Math.abs(j)*.093;
        box(j%2?trim:iron,j*.164,Y+h/2-.032,Z+.251,.096,h,.131);
      }
    }
    if(p.tower) {
      const square=p.tower===2,bay=p.tower===3;
      const rad=Math.min(W/N*.752,1.167),x=X-.354,z=Z-.134;
      const y=H+(square?1.292:bay?.038:Math.max(R*.463,.819));
      function ring(c,bottom,height,r) {
        if(square)box(c,x,bottom+height/2,z,r*2,height,r*2);
        else drum(c,x,bottom+height/2,z,r,height,1,24);
      }
      ring(wall,0,y,rad);
      ring(base,0,B,rad+.097);
      for(let j=0;j<p.stories;j++) {
        ring(trim,B+F*j-.037,.112,rad+.061);
        const count=square?4:8;
        for(let i=0;i<count;i++) {
          const a=tau*i/count;
          frame(x+rad*Math.sin(a),z+rad*Math.cos(a),a);
          windowAt(0,B+F*j+.389,rad*(square?.996:.506),1.29,j,p.head,true);
        }
        frame();
      }
      ring(trim,y-.198,.178,rad+.094);
      if(square) {
        ring(iron,H+.275,.59,rad+.009);
        for(const s of [-1,1])for(const t of [-1,1])box(trim,x+(rad-.076)*s,H+.559,z+(rad-.076)*t,.197,.91,.197);
        hip(x,z,y,rad+.153,rad+.153,0,0,.966,false);
      } else {
        const h=bay?.498:1.777;
        drum(roof,x,y+h/2,z,rad+.182,h,.007,24);
        for(let i=0;i<12;i++){
          const a=i*tau/12;
          beam(color(roof,1.274),V(x+Math.sin(a)*(rad+.182),y,z+Math.cos(a)*(rad+.182)),V(x,y+h,z),.024);
        }
        drum(gold,x,y+h+.073,z,.055,.237,.19);
      }
    }
    return finish();
  }

  const pairs=[
    ['louvers','fins','Horizontal or vertical sun screen?','Keep the same glass and orbit to compare which direction hides the view.'],
    ['english-bond','flemish-bond','Alternate rows or alternate faces?','Inspect where the short brick ends fall relative to the long sides.'],
    ['round','pointed','Round or pointed?','Follow just the top edge of each window. Both openings retain the same height and width.'],
    ['gambrel','mansard','Gambrel or mansard?','Orbit to a short end. A mansard wraps its broken slopes around all four sides.'],
    ['side-gable','front-gable','Which way does the ridge run?','Watch the triangular end move from the side to the street.'],
    ['hip','side-gable','Hip or gable?','Look at the short end. Only one version has a sloping roof face there.'],
    ['georgian','symmetry','Centered or offset?','Follow the approach path and door while the upper windows remain fixed.'],
    ['round','ogee','Simple or reverse curves?','Compare the arch tips. The ogee changes curvature partway up each side.'],
    ['veranda','piers','Slender posts or tapered piers?','Look at the amount of daylight visible between the supports under the veranda.'],
    ['georgian','federal','Georgian and Federal','Compare the head of the door and the weight of the trim against the brick.'],
    ['prairie','international','Two ways to emphasize width','Look for the shallow hip and dark bands on one house, then the thin flat edge and ribbon windows on the other.'],
    ['art-deco','brutal','Two kinds of vertical relief','Compare the fine angular crown with the depth of the projecting concrete ribs.']
  ];
  // Hold a single orthographic camera pose for both halves of a comparison.
  const view={};
  function pose(yaw=.435,pitch=.276,zoom=.87,y=3.19) {
    Object.assign(view,{yaw,pitch,zoom,x:0,y});
  }
  pose();
  function mount(root,tools,initialItem,values,redraw) {
    const canvas=document.createElement('canvas');
    const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
    const small=location.search==='?check';
    renderer.setSize(small?465:1395,small?300:900,false);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Building model. Arrow keys orbit, Shift and arrows pan, plus and minus zoom, Home resets.');
    root.append(canvas);
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-8.37,8.37,5.4,-5.4,.15,186);
    scene.background=new T.Color(0xdde8e9);
    scene.fog=new T.Fog(0xdde8e9,40,87);
    const light=new T.DirectionalLight(0xffeed9,2.4);
    light.castShadow=true;
    Object.assign(light.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:.1,far:48});
    light.shadow.mapSize.setScalar(small?512:1536);
    light.shadow.bias=-.00015;
    light.shadow.normalBias=.018;
    scene.add(light,new T.HemisphereLight(0xfaf9ff,0xd7c8b7,1.52));
    const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82});
    material.shadowSide=T.DoubleSide;
    let mesh,key='';
    const report=document.createElement('output');
    report.className='cue';
    report.style.flexBasis='100%';
    report.setAttribute('aria-label','Illustrated measurements for current settings');
    report.hidden=true;
    function set(item,v) {
      const config=Object.fromEntries(item.keys.map((k,i)=>[k,v[i]]));
      if(item.study)config.study=item.id;
      const a=config.sun*Math.PI/180;
      light.position.set(Math.sin(a)*13,15,Math.cos(a)*13);
      canvas.setAttribute('aria-description',item.title+'. '+item.watch);
      delete config.sun;
      const next=JSON.stringify(config);
      if(next!==key) {
        const g=model(config);
        const value=item.study?window.guide.measureStudy(config):'';
        report.hidden=!value;
        report.value=value?'Model · '+value:'';
        if(mesh){mesh.geometry.dispose();mesh.geometry=g}
        else {
          mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;
          scene.add(mesh);
        }
        key=next;
      }
    }
    function draw() {
      const {x,y,yaw,pitch,zoom}=view;
      const target=V(x*Math.cos(yaw),y,-x*Math.sin(yaw));
      camera.position.setFromSpherical(new T.Spherical(32,Math.PI/2-pitch,yaw)).add(target);
      camera.lookAt(target);
      camera.zoom=zoom;
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    }
    const clamp=T.MathUtils.clamp;
    function move(dx,dy,pan) {
      if(pan) {
        view.x=clamp(view.x-dx/view.zoom,-6,6);
        view.y=clamp(view.y+dy/view.zoom,0,9);
      } else {
        view.yaw-=dx*.46;
        view.pitch=clamp(view.pitch+dy*.32,0,Math.PI/2);
      }
      redraw();
    }
    function zoom(factor){view.zoom=clamp(factor*view.zoom,.68,3.8);redraw()}
    let lastX=0,lastY=0,panning=false;
    canvas.onpointerdown=e=>{
      lastX=e.clientX;lastY=e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return;
      move((e.clientX-lastX)*16.74/canvas.clientWidth,(e.clientY-lastY)*10.8/canvas.clientHeight,panning||e.shiftKey);
      lastX=e.clientX;lastY=e.clientY;
    };
    canvas.onkeydown=e=>{
      const arrows={ArrowLeft:[-.29,0],ArrowRight:[.29,0],ArrowUp:[0,.29],ArrowDown:[0,-.29]};
      if(arrows[e.key])move(...arrows[e.key],e.shiftKey||panning);
      else if(e.key==='Home')reset();
      else if(e.key==='+'||e.key==='=')zoom(1.2);
      else if(e.key==='-')zoom(1/1.2);
      else return;
      e.preventDefault();
    };
    function button(text,run) {
      const b=document.createElement('button');b.type='button';b.textContent=text;
      b.onclick=()=>{run();redraw()};
      tools.append(b);return b;
    }
    button('Front',()=>pose(0,0,1.08));
    button('Corner',()=>pose());
    button('Roof',()=>pose(.242,1.159,.844));
    button('Plan',()=>pose(0,Math.PI/2,.84,0));
    button('Side',()=>pose(Math.PI/2,0,1.04));
    button('Closer',()=>zoom(1.25));
    button('Wider',()=>zoom(.8));
    const pan=button('Pan',()=>{panning=!panning;pan.setAttribute('aria-pressed',String(panning))});
    pan.setAttribute('aria-pressed','false');
    if(root.id==='after')tools.append(report);
    function reset() {pose();panning=false;pan.setAttribute('aria-pressed','false');redraw()}
    function dispose(){
      mesh?.geometry.dispose();material.dispose();light.shadow.dispose();renderer.dispose();canvas.remove();report.remove();
    }
    set(initialItem,values);
    return {set,draw,reset,dispose,
      saveView:()=>({...view,panning}),
      restoreView(data){
        if(!data)return;
        const {number}=window.guideState;
        view.yaw=number(data.yaw,-1e8,1e8,view.yaw);
        view.pitch=number(data.pitch,0,Math.PI/2,view.pitch);
        view.zoom=number(data.zoom,.68,3.8,view.zoom);
        view.x=number(data.x,-6,6,view.x);
        view.y=number(data.y,0,9,view.y);
        panning=data.panning===true;
        pan.setAttribute('aria-pressed',String(panning));
      }
    };
  }
  window.guide={
    title:'Architecture & building design',noun:'designs',
    intro:'Drag or use the arrow keys to orbit. Plan looks straight down. Some studies let you remove part of the building to see inside. In the garden studies, open More building controls to mix parts. Dimensions are illustrative.',
    description:'Original 3D building studies. Inspect a garden exterior, an assembly or a cutaway from above, from the side or in orbit.',
    extraFields:'More building controls',sources,items,pairs,mount
  };
})();
