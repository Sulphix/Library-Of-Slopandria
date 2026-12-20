
// Independent 3D studies use only the controls that affect their own mesh.
// The earlier garden studies retain their existing fields and saved values.
(() => {
  'use strict';
  const g=window.guide;
  const control=(key,label,min,max,d,step,hint,unit='')=>[key,[label,min,max,d,step,unit,hint]];
  const choice=(key,label,options,d,hint)=>[key,[label,0,options.length-1,d,1,'',hint,options]];
  const sun=control('sun','Sun angle',-78,78,-44,2,'Compare shadows without moving the camera.','°');
  const units=(key,label,min,max,d,step,hint)=>control(key,label,min,max,d,step,hint,' units');
  function add(group,controls,refs,title,note,experiment,rows,comparisons=[]){
    const specs=[...controls,sun];
    const ids=rows.map(r=>r[0]);
    g.studies.push([ids.join(' '),title,refs,note,experiment]);
    for(const [id,title,why,watch,limit,prompt,verify,aliases] of rows){
      const fields=specs.map(([,f])=>f.slice()),keys=specs.map(([k])=>k);
      g.items.push({id,title,group,keys,fields,refs,study:true,why,watch,limit,prompt,verify,aliases});
    }
    for(const [a,b,label,cue] of comparisons)g.pairs.push([ids[a],ids[b],label,cue]);
  }

  Object.assign(g.sources,{
    orders:['The Met · Architecture in ancient Greece','https://www.metmuseum.org/essays/architecture-in-ancient-greece'],
    tuscanOrder:['Buffalo Architecture and History · Tuscan order','https://www.buffaloah.com/a/DCTNRY/t/tuscan.html'],
    compositeOrder:['Institute of Classical Architecture & Art · The Composite order','https://www.classicist.org/articles/classical-comments-the-composite-order-an-overview/'],
    templePlans:['Vitruvius · On architecture, Book III, chapter 2','https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Vitruvius/3%2A.html'],
    olympia:['Tufts Perseus · Temple of Zeus at Olympia','https://static.perseus.tufts.edu/Olympics/site_5.html']
  });
  add('Classical orders',[
    units('radius','Shaft radius',.26,.46,.38,.02,'Thicken the shaft and its capital at the same spacing.'),
    units('height','Column height',3.6,5.8,4.6,.2,'Stretch the shaft below the horizontal bands.'),
    control('count','Columns',3,6,4,1,'Keep the outer columns in place and subdivide the gap.')
  ],'orders greek2 tuscanOrder compositeOrder','Where does an order show itself?',
  'An order coordinates the shaft, its top or capital and the horizontal entablature above. The Greek examples follow the distinctions in the Met drawings. Tuscan and Composite entered the later five-order scheme. The same span and simplified ornament here isolate the cues. The dimensions are adjustable illustrations.',
  'Choose Front and Closer. Compare the base, the grooves in the shaft, then the capital. Move the sun before deciding which details are modeled in relief.',[
    ['doric','Greek Doric order','A fluted shaft meets the platform directly. The plain spreading cap and repeated three-bar blocks above it set up a strong beat.',
     'Find a dark triglyph over a column and another over the gap.','Some Roman Doric versions have bases. A bare shaft alone cannot identify the order.',
     'Build a Greek Doric colonnade. Keep the span, cut vertical flutes, omit separate bases and align the triglyph rhythm with the posts.',
     'Check the base contacts, the transitions from round to square and the spacing of the frieze above the gaps.','temple columns without bases metopes triglyphs'],
    ['ionic','Ionic order','Two curled ends widen the capital above a shaft on a molded base. Thin horizontal steps echo the fine grooves below.',
     'Look for paired spiral volutes just under the beam.','A frontal Ionic capital changes in side view. Corner capitals can turn the scrolls to address two faces.',
     'Give the colonnade Ionic bases and paired scroll capitals. Keep the column centers fixed and show the beam in three shallow bands.',
     'Inspect one capital head-on and from the corner. Confirm the scrolls read clearly and the shafts retain their bases.','curled scroll volutes classical pillar'],
    ['corinthian','Corinthian order','Rows of projecting leaves widen a narrow shaft into a tall capital. Their overlapping edges break the shadow into small facets.',
     'Watch the two staggered leaf rows under each top slab.','The leaves here are folded planes. A close historical view needs the particular carving and smaller scrolls of its reference.',
     'Shape a Corinthian capital with two tiers of overlapping acanthus leaves. Preserve the supported height and the spacing below.',
     'Turn the light. Check the leaf projections in profile and the repeated tiers in front view.','acanthus leafy capital'],
    ['tuscan','Tuscan order','The smooth shaft, simple base and unbroken upper bands leave most of the contrast at the ends of the column.',
     'Compare the shaft highlight to the ridged highlight on Doric.','Plain construction also occurs outside classical orders. Check the base, cap and beam together.',
     'Use smooth Tuscan columns with bases and restrained caps. Preserve the support spacing and leave the frieze plain.',
     'Check that the shaft stays smooth under grazing light and that the base remains distinct from the step.','unfluted plain classical column'],
    ['composite','Composite order','Large Ionic-like scrolls sit above Corinthian-like foliage. The two motifs occupy different heights on the same capital.',
     'Zoom in on the spirals above the upper row of leaves.','Later writers distinguished Composite as a separate order. Applying the label to earlier examples needs care.',
     'Combine prominent corner scrolls with a lower bank of carved leaves on one capital. Keep the support grid and overall height.',
     'Compare the upper corners and lower leaf tiers separately in front and oblique views.','Roman combined scroll leaf capital']
  ],[[0,1,'Doric or Ionic?','Start at the step and follow each shaft to the beam.'],[2,4,'Leaf or leaf and scroll?','Inspect the corners of the capital above the leaves.']]);
  add('Temple plans',[
    choice('reveal','Roof',['In place','Lift off'],1,'Lift off the roof to inspect the space around the enclosed room.'),
    units('aisle','Porch depth',1,1.8,1.4,.1,'Move the chamber wall inward. Where the porch wraps, all sides change.'),
    control('count','Front supports',4,6,4,2,'Count the end walls as supports when they flank the porch.'),
    units('height','Support height',2.4,4.8,3.8,.2,'Raise the wall and column tops together.')
  ],'templePlans olympia','Can you walk all the way around behind the columns?',
  'Vitruvius distinguishes temple types by how columns relate to the inner room, or cella. In the temple at Olympia the columned walk continues around the cella. These studies abbreviate the spacing, count and proportions to isolate the plan. The four-support front makes the in-antis example easiest to read.',
  'Choose Plan. Trace the space between the column row and the chamber. Track the flanks, then the rear. Replace the roof to see why the front alone is ambiguous.',[
    ['in-antis','Temple in antis','The chamber walls extend past the doorway to define a porch. Columns stand between the two projecting wall ends, the antae.',
     'Check the two square-ended walls flanking the front row.','A flat applied pilaster gives a similar frontal mark. The plan must show the continuous wall.',
     'Extend both cella walls into a porch and set two columns between their ends. Preserve the doorway and front line.',
     'In plan, follow each outer support back into a wall. Check that the middle pair stays freestanding.','distyle temple antae porch walls'],
    ['prostyle','Prostyle temple','The column row stands in front of the chamber. Open sides distinguish this projecting porch from one between extended walls.',
     'Look along the side of the front corner post.','The same front can conceal different rear arrangements. Check the rear before naming the whole plan.',
     'Give the chamber a freestanding colonnade only at the entrance. Keep the rear wall flush and the doorway on axis.',
     'Orbit to both sides. Check that the corners open beside the front row and no second porch appears behind.','columns front only'],
    ['amphiprostyle','Amphiprostyle temple','Repeating the front row behind the room gives both short ends a porch. The long sides remain solid.',
     'Use Plan and count the gap at each end.','Two end porches do not make a covered path around the flanks.',
     'Repeat the front column row at the rear of the same chamber. Match the porch depths and leave the long sides free of columns.',
     'Compare front and back outlines, then verify the long walls still meet the roof edge.','columns both ends temple'],
    ['peripteral','Peripteral temple','A full ring of columns leaves a continuous walk outside the inner room. The side view reveals the extra depth.',
     'In Plan, trace the pale strip around the warm central floor.','Actual spacing varies by building. This model isolates the single surrounding row.',
     'Wrap one freestanding column row around all four sides of the chamber. Keep the entry aligned and provide a continuous perimeter walk.',
     'Trace all four turns of the walk in plan and orbit to confirm the supports stand clear of the wall.','surrounding colonnade peristyle Greek temple']
  ],[[0,1,'Porch walls or open corners?','Use Plan to inspect the side edges of the front porch.'],[2,3,'Two end porches or a full circuit?','Find the covered route along the long sides.']]);

  Object.assign(g.sources,{
    pittsburgh:['University of Pittsburgh · Medieval architecture glossary','https://sites.pitt.edu/~medart/menuglossary/GLOSSARYLIST.HTM'],
    keystone:['Arizona State University · Wedges and keystones','https://askabiologist.asu.edu/what-keystone'],
    maya:['Reed College · Masonry cores and facing stones at Uxmal','https://www.reed.edu/uxmal/galleries/Mid/Other/Arches/Other-Arches-4.htm'],
    toledo:['Smarthistory · Bāb al-Mardūm in Toledo','https://smarthistory.org/mosque-bab-al-mardum-toledo/'],
    cordoba:['Smarthistory · Great Mosque of Córdoba','https://smarthistory.org/the-great-mosque-of-cordoba'],
    vaults:['Rossi et al. · Masonry pavilion vaults on spreading supports','https://www.sciencedirect.com/science/article/abs/pii/S2352012417300279'],
    hagia:['Smarthistory · Pendentives at Hagia Sophia','https://smarthistory.org/hagia-sophia-istanbul/'],
    domeTerms:['CUNY City Tech · Domes in section (PDF)','https://openlab.citytech.cuny.edu/?get_group_doc=21168%2F1512488046-Lecture7EarlyChristian.pdf#page=27'],
    bukhara:['Smarthistory · Corner squinches at the Samanid Mausoleum','https://smarthistory.org/samanid-mausoleum-bukhara-uzbekistan/'],
    pantheon:['Smarthistory · The Pantheon, Rome','https://smarthistory.org/the-pantheon'],
    amiens:['Smarthistory · The three levels at Amiens','https://smarthistory.org/amiens/'],
    churchPlan:['Smarthistory · Medieval churches, sources and forms','https://smarthistory.org/medieval-churches-sources-and-forms'],
    flying:['Smarthistory · Flying buttresses at Notre-Dame','https://smarthistory.org/notre-dame-fire/']
  });
  const spring=units('spring','Spring height',2.2,3.8,2.8,.2,'Slide the base of the curve up or down.'),
    section=choice('cut','Section',['Whole','Front half removed'],0,'Remove the front half to see the underside.'),
    cutOpen=choice('cut','Section',['Whole','Front half removed'],1,'Close the section to inspect the silhouette.'),
    lift=choice('reveal','Roof',['In place','Lift off'],0,'Remove the roof without changing the supports.');
  add('Spanning an opening',[
    units('radius','Curve radius',1.6,2.6,2.2,.1,'Set the reference half-span. The horseshoe turns back inward.'),
    control('count','Stone divisions',9,21,15,6,'Divide the arch into wedges or the two sides into stepped courses.'),
    units('depth','Opening depth',.6,3,1.8,.2,'Stretch the assembly through the wall.'),spring
  ],'keystone maya cordoba toledo','Which way do the joints run?',
  'An arch can use wedge-shaped stones called voussoirs. A corbelled span instead advances one horizontal course at a time. Facing blocks alone can mislead. Reed College documents how a core carries the facing stones at some Puuc arches. Toledo provides examples of horseshoe and three-lobed profiles. The color changes here mark separate pieces.',
  'Start at Front. Trace joints toward their centers. Change Stone divisions and keep the opening depth. Rotate to see how far the shape continues.',[
    ['voussoirs','Voussoirs and keystone','Wedge-shaped units turn toward a common center. One unit closes the ring at the crown, where the model marks it in teal.',
     'Follow the taper from the outer to the inner edge of one stone.','A projecting decorative key above an opening can hide a lintel. Its appearance cannot establish the load path.',
     'Divide the curved head into radial wedges and place one keystone at the crown. Keep the span and pier tops fixed.',
     'Trace three joints toward the same center, then check that the crown closes with a single unit.','stone wedge radial arch masonry'],
    ['corbel-arch','Corbelled opening','Each level projects past the level below, narrowing the opening until a short slab reaches across the gap.',
     'Follow a horizontal joint to the step just above it.','A shaped facing can conceal a different core. The diagram does not calculate the counterweight or a stable projection.',
     'Span the opening with stepped horizontal courses and a short capstone. Preserve the width at the base.',
     'Inspect a section. Each course should project toward the center and the cap should bridge the remaining gap.','corbel arch stepped stone opening'],
    ['horseshoe','Horseshoe arch','The curve continues below its widest point. Both sides turn inward before they reach the supports.',
     'Compare the width at the pier tops with the gap slightly higher.','This outline occurs in different traditions. The curve alone cannot place a building in time or identify its use.',
     'Continue the arch below its widest line to form a horseshoe. Keep the middle of the opening fixed.',
     'Measure the gap at the spring and at the widest point. The spring gap should be smaller.','Moorish returning arch Andalusia'],
    ['trilobe','Trilobed opening','Three smaller arcs meet at two inward points. The changing centers give the opening a scalloped edge.',
     'Count the lobes along the inside edge and find the two cusps.','The joint faces here overlap at the cusps. A stonecutting pattern needs a resolved junction at each meeting.',
     'Divide a curved opening into three lobes with two clearly visible cusps. Keep the surrounding piers in place.',
     'Trace three independent centers. Check the two pointed joins in silhouette from both sides.','trefoil three lobes scalloped window']
  ],[[0,1,'Wedges or stepped courses?','Check the direction of each joint at the sides.'],[0,2,'Round or returning curve?','Find the widest gap relative to the pier tops.']]);
  add('Passage fronts',[
    control('count','Bays',2,5,4,1,'Add a bay without moving its neighbors closer.'),
    units('spacing','Bay pitch',1.7,2.4,2.2,.1,'Move successive supports farther apart.'),
    units('height','Pier height',2,3.4,2.8,.2,'Move the entire upper band.'),
    units('depth','Pier depth',.4,1.6,.8,.2,'Deepen the opening perpendicular to the row.')
  ],'pittsburgh toledo cordoba','Does the row lead anywhere?',
  'In the Pittsburgh glossary an arcade repeats arches on columns or piers. A colonnade can carry a straight beam. A blind arcade ends against a wall. Córdoba’s prayer hall has superimposed arches. The model uses simple piers and round heads to isolate the number of tiers and the openings.',
  'Stand at Front. Follow one support up to its neighbor. Orbit toward Side until you can see which openings pass all the way through.',[
    ['post-lintel','Post and lintel','Straight members bridge adjacent supports. The top of the usable gap stays level across the bay.',
     'Follow the underside of the timber across the full opening.','A continuous band can hide joints or a structural frame. Its material and capacity need separate evidence.',
     'Give the passage straight lintels on spaced uprights. Keep the number of bays and the pier centers fixed.',
     'Check head clearance at each end and center of a bay. Verify the beam meets both supports.','trabeated straight beam supports'],
    ['arcade','Open arcade','A run of arches frames successive views. Adjacent spans share the pier between them.',
     'Count the openings, then count their shared supports.','A single decorative arch gives no evidence that a continuous passage exists behind it.',
     'Turn the straight opening into an arcade with shared piers. Keep the support grid and an open path through each bay.',
     'Count one more support than openings in a straight run. Check daylight through every bay.','row of arches porch colonnade'],
    ['blind-arcade','Blind arcade','Shallow arches stand proud of a solid wall. The shadow repeats the rhythm of a passage even though the back is closed.',
     'Look at the wall instead of sky between the piers.','The recess adds rhythm but cannot provide access, sight lines or ventilation.',
     'Place a shallow blind arcade against the solid elevation. Keep the wall continuous and match the original bay spacing.',
     'Inspect a grazing view for visible relief and check that no bay cuts through the wall.','false arched recess closed opening'],
    ['double-arcade','Double-tier arcade','An upper arch rises from extended supports above the lower arch. The same horizontal rhythm reaches farther upward.',
     'Trace the two curves above one clear span.','Two arch levels need not imply two occupied floors. Here the gap between tiers remains open.',
     'Stack a second arcade over the same pier centers. Keep one open hall below and expose the intervening uprights.',
     'Verify two arch crowns per bay, a continuous line of supports and no unintended middle floor.','two tier superimposed arches']
  ],[[1,2,'Opening or recess?','Look behind the piers.'],[1,3,'How many tiers?','Trace the same pier from its base through the first row.']]);
  add('Vault geometry',[
    units('radius','Half span',2,3.6,3,.2,'Resize the square bay while keeping the rise independent.'),
    units('rise','Crown rise',1.2,3.6,3,.2,'Change the rise above the spring. Equal rise and half span give a semicircular profile.'),
    section,spring
  ],'pittsburgh vaults amiens','Which part of two crossing tunnels survives?',
  'Rossi and colleagues compare the surfaces of cross and pavilion vaults. This model crosses two equal curved ceilings. Keeping the higher surface at each point opens arches on four sides. Keeping the lower gives a pavilion, also called a cloister vault. A visible rib is an extra built member along a line of intersection.',
  'Choose Roof, then Front. Lift the crown at a fixed span. Remove the front half to inspect where the surfaces meet. Watch the top edges of all four walls.',[
    ['barrel-vault','Barrel vault','One arch profile continues along a straight axis. The result is a continuous tunnel with two open ends.',
     'Follow the crest from the front to the back.','An uninterrupted tunnel limits side openings. Crossing passages need their own junction geometry.',
     'Extend one arch profile along the passage. Hold the spring line level and preserve the clear width.',
     'Compare cross-sections at both ends and the middle. They should share a profile and crest height.','tunnel vault semicylindrical ceiling'],
    ['groin-vault','Groin vault','Two crossing tunnels meet along diagonal edges called groins. Four open arches meet at the corners of the square bay.',
     'Turn the model to see the matching side opening.','A diagonal crease alone is not a projecting rib. The model idealizes equal spans and profiles.',
     'Cross equal barrel vaults at right angles and retain the four open faces. Keep the square plan fixed.',
     'Inspect four corner supports and two diagonal creases. Confirm that no projecting rib was added.','cross vault intersecting tunnels'],
    ['rib-vault','Quadripartite rib vault','Projecting ribs trace the edges of four ceiling panels. They make the diagonal paths readable even in flat light.',
     'Find the dark central boss where the four colored branches meet.','Real rib profiles and construction sequences vary. These projecting bands do not predict how loads divide.',
     'Give one square bay projecting diagonal ribs, four webs and a central boss. Preserve the corner supports.',
     'Orbit underneath the join from a low angle. Check that the diagonal members project beyond the infill.','Gothic ribbed vault diagonal boss'],
    ['cloister-vault','Cloister vault','Four curved surfaces rise from four level wall edges toward one central point. There are no arched side openings at the base of this roof.',
     'Use Roof view to trace a seam from each corner to the high center.','A cloister is also a courtyard walk. The name of this vault describes its geometry, independent of building use.',
     'Close the square chamber with a pavilion vault rising from all four walls. Preserve the wall height and central crown.',
     'Check four continuous spring lines and four seams converging at the center.','pavilion vault dome square ceiling']
  ],[[0,1,'Single or crossing tunnel?','Turn to Side and check the new opening.'],[1,2,'Groin or rib?','Look for a member projecting beyond the ceiling.'],[1,3,'Which surfaces remain?','Compare the height at the middle of each side.']]);

  const domeSize=units('radius','Dome radius',1.4,2.4,2,.1,'Widen the dome, its seat and the supporting bay together.'),
    plinth=units('spring','Lower wall height',1.2,2.6,1.8,.2,'Raise the transition without changing the dome radius.');
  add('Square to circle',[cutOpen,domeSize,plinth],'hagia bukhara domeTerms','How does the circle meet a square?',
  'At Hagia Sophia a spherical triangle called a pendentive fills each gap between the arches and the circular seat. At the Samanid Mausoleum in Bukhara, arches step across corners. One arch per corner here simplifies its more elaborate squinches. The upper shell is identical in the two studies.',
  'Use Front with the front half removed. Look above the two back corners. Close the section, then choose Plan and compare the square footprint with the round seat.',[
    ['pendentive','Pendentive','A curved triangle broadens upward from each pier. The four patches meet a circular ring under the dome.',
     'Follow the green surface up from the rear pier to the white ring.','A convex corner patch can imitate the outline. Check that the inside surface curves continuously toward the dome.',
     'Place a round dome over a square bay using four spherical pendentives. Preserve the corner piers and the height of the dome seat.',
     'Cut through the center. Check a continuous circular seat and a curved triangle between each pair of arches.','dome four arches spherical triangular transition Byzantine'],
    ['squinch','Squinch','A short arch bridges each inside corner. Cutting off four corners changes a square into an eight-sided support zone.',
     'Look diagonally across the back corners for the short red arches.','Squinches can use stepped masonry or more complex vaulted cells. One corner arch shows just one solution.',
     'Bridge the corners with squinch arches below a round dome. Keep the lower chamber square and the seat centered.',
     'Inspect a section and identify four diagonal faces alternating with four straight ones below the circular ring.','octagonal transition corner arch dome']
  ],[[0,1,'Curved triangle or corner bridge?','Use the open section and compare the back corners.']]);
  add('Dome openings',[
    units('drum','Window band height',.35,1.55,.95,.1,'Raise the shell above an open ring of uprights.'),cutOpen,domeSize,plinth
  ],'domeTerms hagia','What lifts the dome clear of its support?',
  'A drum is the wall that supports and lifts a dome. It can be solid or pierced. This study opens the bays between short supports to show the band clearly. A window band at the foot of a dome can introduce light without an opening at its crown.',
  'Close the section, then increase Window band height. Compare the silhouette of the shell with the height of the whole assembly.',[
    ['dome-drum','Windowed dome drum','An upright band lifts the curved shell clear of the chamber below. Gaps around its perimeter bring the sky close to the rim.',
     'Find the open band below the green shell.','The model omits window glass and does not predict interior daylight or glare.',
     'Raise the dome on a pierced circular drum. Keep its radius constant and distribute openings around the base.',
     'Check the base of the shell in two elevations. The openings should follow the ring around the back.','dome ring of windows raised circular drum']
  ]);
  add('Dome openings',[
    control('eye','Opening radius',8,54,24,2,'Radius of the opening as a share of the dome radius.','%'),section,domeSize,plinth
  ],'pantheon domeTerms','How much of the crown is missing?',
  'The Pantheon in Rome admits light through a circular opening at the top of its dome. Here the opening clips the spherical surface itself. Doubling the opening radius makes four times as much area in horizontal projection. It does not imply four times the room illuminance.',
  'Choose Plan. Compare opening radii of 20 and 40 percent at the same dome size. Remove the front half and locate the rim in section.',[
    ['oculus','Dome oculus','An opening at the crown exposes a disk of sky. Widening it also lowers the remaining rim on a hemispherical shell.',
     'Compare the gold rim in Plan and Front with the section open.','A real open oculus can admit rain. Sun angle here changes shadows without calculating weather or illuminance.',
     'Cut a circular oculus through the dome crown. Keep the shell radius and axis fixed and model the rim thickness.',
     'Check the opening from above and through a section. Verify that the shell stops at the rim and the hole is clear.','Pantheon circular skylight opening']
  ]);
  add('Section through a hall',[
    units('radius','Nave half width',1.2,2.4,1.8,.2,'Move both inner arcades while retaining the side aisle widths.'),
    units('aisle','Aisle width',1.4,2.6,2,.2,'Move the lower roofs and side walls outward.'),
    control('count','Nave bays',3,6,4,1,'Subdivide the length of the hall.'),lift
  ],'churchPlan amiens flying','Read the height of the nave in layers',
  'A basilican hall has a high central nave beside lower aisles. At Amiens the nave arcade, narrow triforium and upper clerestory are distinct levels. An exterior flying buttress reaches over the aisle. These four cutaway studies isolate the elements with plain roof planes. They simplify the actual vaults and piers.',
  'Start with Front. Trace upward from an aisle to the high nave roof. Turn to Side to find the windows. Lift the roofs and use Plan to count the bays.',[
    ['basilica','Basilican section','Two rows of supports divide a tall middle hall from lower side passages. The cross-section tells you where the main route runs.',
     'Follow the warm floor between the two inner arcades.','This is a plan and section type. It does not identify a building’s religious status or exact use.',
     'Organize the hall into a high central nave and two lower aisles. Keep the entry axis and repeat the same bays down its length.',
     'Check that the central route stays open in plan and the low roofs meet the sides of the taller hall.','central nave aisle basilica plan section'],
    ['clerestory','Clerestory','Raising a central wall above the side roofs leaves space for high windows. They reach above obstructions at the lower level.',
     'Locate the blue strip above the aisle roofs in Side view.','High glass admits light from particular directions. Its presence does not guarantee even illumination at floor level.',
     'Place a clerestory above the lower roofs. Keep the main roof and support spacing fixed.',
     'Check the window sills against the aisle roof in section. Confirm that the upper windows remain exposed.','high windows roof daylight nave'],
    ['triforium','Triforium','A narrow intermediate arcade adds a smaller rhythm between the tall ground arches and the high windows.',
     'Orbit to look down the hall at the small red openings below the blue windows.','The recessed band here has no usable passage behind it. Historical triforia can include a passage.',
     'Articulate the middle wall with a triforium. Preserve the lower arcade and high window axes while fitting smaller repeated arches between them.',
     'Count the large bays, then the smaller arches within each. Verify that the intermediate row stays below the clerestory.','intermediate gallery small arches nave'],
    ['flying-buttress','Flying buttress','An arched support reaches from the upper wall over the low roof to an outlying pier. The gap below the arch stays open.',
     'Use Front to follow the red curved member across the aisle.','The diagram shows the connection only. Stability, thrust and pier size require engineering analysis.',
     'Carry the upper wall outward to a line of freestanding buttress piers with arches above the aisle. Preserve the low roof profile.',
     'Check the gap over the aisle and alignment between the inner bays, upper contact points and outer piers.','Gothic exterior arch support cathedral']
  ],[[0,1,'Solid wall or high windows?','Look just above the lower roof.'],[1,2,'One opening scale or two?','Look for the inset row below the windows.'],[1,3,'How far does the support reach?','Trace the connection from the upper wall to the outlying pier.']]);

  Object.assign(g.sources,{
    roofRecord:['Historic England · Roof frame glossary (PDF)','https://historicengland.org.uk/content/docs/research/historic-england-archaeological-recording-manual-2018/#page=80'],
    hall:['UK Parliament · The hammerbeam roof of Westminster Hall','https://www.parliament.uk/about/living-heritage/building/palace/westminsterhall/architecture/the-hammer-beam-roof-/'],
    blades:['Historic England · Cruck blades, collar and ridge (PDF)','https://historicengland.org.uk/images-books/publications/timber-conservation/timber-marketing-spreads/#page=6'],
    trusses:['SteelConstruction.info · Roof truss configurations','https://steelconstruction.info/topics/design/trusses/'],
    webTypes:['Purdue University · Truss configurations (PDF)','https://www.purdue.edu/freeform/statics/wp-content/uploads/sites/13/2018/10/LectureNotes_Period_21-min.pdf#page=5'],
    vierendeel:['SteelConstruction.info · Parallel chord trusses and Vierendeel girders','https://steelconstruction.info/sectors/bridges/design-of-steel-footbridges/'],
    braced:['American Institute of Steel Construction · Lateral systems','https://www.aisc.org/architecture-center/resources/engineering-basics/lateral-systems/'],
    zigzag:['AISC · Chevron and two-storey X arrangements (PDF)','https://www.aisc.org/media/nabi1ypi/facts-for-steel-buildings-3-earthquakes-and-seismic-design.pdf#page=47'],
    slab:['Texas A&M · Floor sections, plates and panels (PDF)','https://faculty.arch.tamu.edu/anichols/courses/applied-architectural-structures/lectures-631/Files/topic8_2.pdf#page=2'],
    ribbed:['Concrete Centre · Ribbed and waffle slabs (PDF)','https://concretecentre.com/getmedia/c61da071-1a43-4107-b8a3-5c2849b59588/CQ268_ReturnOfRib.aspx#page=1']
  });
  const span=units('width','Support span',6.5,11,9,.5,'Move the center lines of the outer supports apart.'),
    joist=units('joist','Member thickness',.12,.32,.2,.02,'Thicken the members without moving their center lines.');
  add('Timber roof frames',[
    units('rise','Ridge rise',1.8,3.8,3,.2,'Raise the ridge above fixed eaves.'),span,
    control('count','Cross frames',2,5,3,1,'Add intermediate frames along the hall.'),joist
  ],'roofRecord hall blades','Where does the timber cross the hall?',
  'Historic England distinguishes ties near the rafter feet from collars higher on the slope, and one central post from paired posts. Westminster Hall shows the larger assembly around hammerbeams. Cruck blades bend up from low supports. These skeletal studies omit roofing and joinery. The color marks pieces to trace.',
  'Use Front and count members crossing the central gap. Choose Corner and follow those same timbers through successive frames. Changing the span illustrates proportions only.',[
    ['tie-beam','Tie beam','The lowest horizontal member joins the two rafter feet. It closes the broad base of a triangular frame.',
     'Trace the pale beam at the level where the roof starts rising.','A visible ceiling beam may serve a different role. Connections at both ends matter.',
     'Show a full-width tie at the rafter feet. Preserve the roof pitch and eaves line.',
     'Trace the member across the full width and verify both ends meet the rafter feet.','full span timber tie roof truss'],
    ['collar-beam','Collar beam','A shorter crosspiece connects opposing rafters above their feet. Lifting the crosspiece leaves a taller open zone through the middle.',
     'Compare the space under the raised collar with the tie beam example.','A high collar and a low tie have different positions and can serve different roles. Do not assume one replaces the other structurally.',
     'Add a raised collar between opposing rafters without changing the ridge. Show the open space below it in section.',
     'Verify both ends land on the sloping members and check the height relative to the eaves.','raised timber collar roof'],
    ['king-post','King-post truss','One upright joins the middle of the tie to the apex. Two short diagonal struts branch from the central zone.',
     'Locate the one red vertical directly under the ridge.','A post can hang a tie or support another timber. Its orientation alone does not determine the forces.',
     'Build a timber roof study with one central king post and paired struts. Keep the span, pitch and tie height.',
     'Check the vertical center line through the ridge and tie midpoint. Compare the left and right strut contacts.','single center roof post'],
    ['queen-post','Queen-post truss','Two vertical members rise from the tie toward the rafters. They leave a clear rectangular interval under the upper horizontal member.',
     'Find a pair of red posts on either side of the axis.','Other truss layouts also use two posts. Trace the tie and upper connection before labeling a photograph.',
     'Use paired queen posts with a horizontal member between their heads. Keep the outer roof triangle unchanged.',
     'Verify two post feet on the tie, symmetric upper contacts and an unobstructed center.','double upright timber truss'],
    ['hammerbeam','Hammerbeam roof','Short beams project inward from the walls. Curved braces and vertical hammer posts create an open middle where a low tie would cross.',
     'Start at each wall and find the short horizontal stub.','Large historical hammerbeam roofs contain additional hidden and crossing members. This cutaway only identifies the main shapes.',
     'Show paired hammerbeams, upright posts and curving braces below a high collar. Keep the center of the hall clear at eaves height.',
     'Trace each projecting stub to its wall and post. Check the center opening in a transverse section.','Westminster Hall medieval open roof'],
    ['cruck','Full cruck frame','A pair of bent timbers rises from near the ground toward the ridge. Their curve continues through the usual boundary between wall and roof.',
     'Follow a single dark blade all the way up from its foot.','Some cruck variants start higher or end below the ridge. These continuous curves show one family member.',
     'Shape full-height paired cruck blades from low feet to the ridge and link them with a collar. Keep the roof axis and bay rhythm.',
     'Follow both curves without a break at eaves height and verify that the collar meets each blade.','bent timber A frame blades barn']
  ],[[0,1,'Low tie or high collar?','Find where the horizontal timber meets the slope.'],[2,3,'One post or a pair?','Inspect the space under the ridge.'],[4,5,'Bracket or continuous blade?','Trace the frame from the ground to the ridge.']]);
  add('Long spans',[
    control('count','Web panels',4,10,6,2,'Subdivide each girder across a fixed span.'),
    units('rise','Girder depth',1,3,2,.2,'Move the upper chord away from the lower chord.'),span,joist
  ],'trusses webTypes vierendeel','Which way do the diagonals run?',
  'The chords are the long top and bottom members. The connecting web can use triangles, successive sloping diagonals between verticals or rigid rectangular openings. The Steel Construction Institute explains why a Vierendeel girder depends on bending and joint stiffness. These two parallel girders expose the geometry only.',
  'Choose Front and look from either support toward the middle. Count the uprights, then trace one diagonal from its outer end to its inner end. Rotate to see how the two girders align.',[
    ['pratt','Pratt truss','The main diagonals slope down toward midspan between verticals. The change of direction marks the center of the bay.',
     'Start at the upper left and follow the first red bar toward the right.','Some forms add counters or split panels. Member directions here cannot predict forces under arbitrary loads.',
     'Use a parallel-chord Pratt truss over the hall. Preserve the depth and panel grid. Pitch the primary diagonals down toward midspan.',
     'Trace toward the center from both ends. Check that the diagonal ends at a lower joint on each side.','N truss inward diagonal'],
    ['howe','Howe truss','The main diagonals slope up toward midspan. Reversing them changes the rhythm while the posts stay on the same grid.',
     'From the left foot of the girder, trace the first red diagonal upward.','A reversed photograph is easy to misread. Establish the top chord and both end supports before comparing.',
     'Reverse the web to a Howe arrangement. Hold the supports, chord elevations and vertical grid fixed.',
     'Trace each outermost diagonal inward. Verify that it rises and that the pattern mirrors at the center.','opposite Pratt diagonal truss'],
    ['warren','Warren truss','A chain of triangles alternates up and down along the span. The basic form offsets the top joints from the bottom ones.',
     'Follow the zigzag without jumping to a vertical.','Modified Warren trusses can include additional uprights. A zigzag alone cannot specify a complete connection detail.',
     'Run a basic Warren web between parallel chords. Keep the span fixed and stagger the upper nodes halfway between lower ones.',
     'Trace a continuous run of triangles and verify the end connections at both supports.','zigzag triangular lattice girder'],
    ['vierendeel','Vierendeel girder','Rectangular openings leave a clear zone between verticals. The rigid corners become crucial when the diagonals disappear.',
     'Look at the dark blocks at the four corners of a panel.','A rectangle drawn with pin joints is a different mechanism. The displayed blocks do not establish stiffness.',
     'Organize the span as a Vierendeel girder with rigid-looking rectangular panels. Preserve girder depth and the opening grid.',
     'Check every opening for a clear rectangle and review how the intended rigid connections are represented.','rectangular girder no diagonals rigid joints']
  ],[[0,1,'Pratt or Howe?','Follow the red members inward from both ends.'],[2,3,'Triangles or rectangles?','Look between the chords.']]);
  add('Frame bracing',[
    units('width','Bay width',2.4,4,3.4,.2,'Stretch the bays without moving their levels.'),
    units('height','Storey height',2.2,3.6,3,.2,'Move the two floors together.'),
    control('bays','Bays',1,3,2,1,'Repeat the same brace layout across the elevation.'),joist
  ],'braced zigzag','Where does the diagonal meet the floor?',
  'AISC describes several ways of organizing braced frames. An X can fit one storey or extend through two. In a V or inverted V the two diagonals meet along a beam. This diagram marks those meeting points in gold. It shows where a door or window would conflict with steel, without checking seismic or wind resistance.',
  'In Front view trace the diagonal endpoints on the middle floor. Reduce Bays to one. Compare the central gap near floor level with the gap just below the next beam.',[
    ['single-brace','Single diagonal brace','One bar divides the rectangular bay into two triangles. Repeating the slope gives the elevation a consistent lean.',
     'Follow the red bar from the lower corner to the opposite upper corner.','A real lateral system must be checked in both directions. The graphic pattern does not establish that behavior.',
     'Place one corner-to-corner brace in each bay. Keep the storey lines and bay width fixed.',
     'Trace each bar to two opposite corners and check any conflicts with openings.','one diagonal steel bay'],
    ['cross-brace','X bracing','Two opposite diagonals cross inside each storey. The center of every bay becomes visually occupied.',
     'Count two complete X shapes stacked in a single bay.','Crossing in projection does not prove a joint. The two bars here pass on different planes.',
     'Cross the two diagonals within each storey. Keep the primary posts and beams fixed and indicate the crossing in depth.',
     'Check whether the center has a connection or a clearance. Verify all four endpoints in elevation.','cross braced frame steel X'],
    ['inverted-v','Inverted V bracing','Two lower corners connect to one point on the beam above. This leaves an open triangular area at the foot of the bay.',
     'Look for the gold point above the central gap.','The opening narrows toward its top. A clear floor gap may still conflict with headroom.',
     'Meet paired braces above the middle of each bay. Keep the center clear at floor level and preserve the structural grid.',
     'Check clearance at more than one height and confirm that the upper meeting point lies on the beam.','chevron apex top brace'],
    ['v-brace','V bracing','Two upper corners converge at the middle of the floor below. This divides the lower edge and opens a wider gap near the top.',
     'Find the gold contact at the bottom of each V.','A glazed area can look open above the braces while a central door conflicts with them.',
     'Use a V descending from the high corners to the lower beam center. Maintain the same bay extents.',
     'Identify both top contacts and one centered lower contact. Check the approach to each door.','chevron apex bottom brace'],
    ['two-story-x','Two-storey X bracing','An inverted V below and a V above share one midpoint. The X extends across two floors instead of restarting in each storey.',
     'Follow one line through the gold point on the middle beam.','A midpoint on a floor line and a crossing between floors have different connection conditions.',
     'Extend one X across two storeys with a common midpoint on the intermediate beam. Keep the outer columns fixed.',
     'Trace both diagonals across two floors. Check that they share precisely one meeting point in each bay.','two story paired chevron brace']
  ],[[2,3,'Where is the clear gap?','Compare the openings at the base of each bay.'],[1,4,'One X or two?','Count how many floor lines one X crosses.']]);
  add('Exposed floor sections',[
    choice('reveal','Top plate',['Whole','Front half removed'],1,'Cut only the topping to reveal the members underneath.'),
    control('count','Bays',2,4,3,1,'Change the number of column lines across a fixed width.'),
    units('length','Floor width',6,11,9,.5,'Stretch each bay and its supports.'),
    units('height','Floor level',2.6,5.6,4,.2,'Raise the slab, its underside and the supporting columns.')
  ],'slab ribbed','Where is the underside deeper?',
  'A flat plate meets columns directly. A drop thickens a local area around a column, while a beam runs between columns. The Concrete Centre distinguishes ribs in one direction from a two-way waffle. The blue patches and colored ribs show shapes normally cast together. The cut removes only the front half of the thin top plate.',
  'Remove the front half, select Roof and trace the pattern underneath. Replace the plate, switch to Front and compare how much space projects below the underside.',[
    ['flat-plate','Flat plate','A slab of uniform depth rests directly on the columns. The ceiling stays level between supports.',
     'Restore the whole plate and look for the unbroken underside.','A clean soffit does not indicate the reinforcement or capacity near columns. This is a geometry study.',
     'Show a uniform flat plate over the column grid. Keep the upper floor level fixed and leave the underside free of beams.',
     'Compare the underside at a column and the middle of a bay. They should be level.','flat ceiling direct slab columns'],
    ['drop-panel','Drop panel','A thicker patch surrounds each column head. Only the neighborhood of that support projects below the main slab.',
     'Locate the blue rectangular patches at the column tops.','A flared column capital widens the support itself. Here the wider part belongs to the slab.',
     'Thicken the floor locally over each column. Keep the midspan soffit and the column width fixed.',
     'Show each patch centered over its column. Check the return to the thinner floor between supports.','local thickening slab column head'],
    ['beam-slab','Beam and slab','Deeper strips connect adjacent columns under a thinner slab. The beam lines trace the main grid through the ceiling.',
     'Follow a teal beam from the front row to the rear row.','The drawing omits reinforcement and service openings. Visible depth alone gives no capacity.',
     'Connect the columns with deeper beams below a continuous slab. Preserve the top surface elevation.',
     'Verify that each beam line meets its intended columns and check the underside in profile.','downstand beams slab floor'],
    ['one-way-ribs','One-way ribbed slab','Closely spaced parallel ribs run between deeper beams. Their repeated direction gives the ceiling a strong linear grain.',
     'Trace an ochre rib across the darker perpendicular beams.','A decorative slat ceiling can give a similar pattern without forming the floor above.',
     'Run closely spaced parallel ribs beneath the slab between the main beams. Keep the column grid fixed.',
     'Trace several ribs to their support lines and verify that they repeat in one direction.','joist slab parallel ribs'],
    ['waffle-slab','Waffle slab','Crossing ribs leave a grid of recessed pockets. Solid zones around the columns interrupt the pattern.',
     'Use Roof with the top plate cut and count directions of the ribs.','An applied coffer grid can look similar. The recesses alone do not prove a two-way floor system.',
     'Form a two-way waffle slab with crossing ribs and solid column zones. Preserve the floor level and support layout.',
     'Compare perpendicular sections. Trace both rib directions into the support zones and check the pocket spacing.','concrete two way coffer grid']
  ],[[0,1,'Level or locally thickened?','Check the slab above the front columns.'],[3,4,'Parallel or crossed ribs?','Use Roof with the front half of the plate removed.']]);

  Object.assign(g.sources,{
    roofLight:['University of Washington · Toplighting sections (PDF)','https://courses.washington.edu/arch3431/lectures/L20_1.pdf#page=6'],
    daylight:['Hawaii State Energy Office · Patterned toplighting (PDF)','https://energy.hawaii.gov/wp-content/uploads/2011/10/Energy-Efficiency-Building-Guidlines-part-1.pdf#page=104'],
    ruled:['Smithsonian · A ruled hyperbolic paraboloid','https://americanhistory.si.edu/collections/object/nmah_693898'],
    shellForms:['The Constructor · Folded plates and curved shells','https://theconstructor.org/concrete/concrete-thin-shell-structure-types-forms/6003/'],
    spatial:['Milwaukee School of Engineering · Double-layer grids and curved grids (PDF)','https://faculty-web.msoe.edu/raebel/Rotational%20Stiffness%20of%20Single-Bolt%20Sleeve%20Connections%20-%20v%201.0.pdf#page=12'],
    geodesic:['Berkeley Math Circle · Geodesic domes (PDF)','https://mathcircle.berkeley.edu/sites/default/files/BMC6/ps0405/geodesic.pdf#page=1']
  });
  const hallWidth=units('width','Hall width',7,11,9,.5,'Move the side supports outward.'),
    hallDepth=units('depth','Hall depth',4,8,6,.5,'Stretch the roof toward the back.');
  add('Light through the roof',[
    control('count','Light strips',2,5,3,1,'Repeat the openings across a fixed width.'),
    units('height','Upstand height',.35,1.95,1.15,.1,'Lift the highest edge above the main roof.'),hallWidth,hallDepth
  ],'roofLight daylight','Which face holds the glass?',
  'Toplighting puts openings overhead. The roof can turn a glazed face upright, expose it on both sides or leave it horizontal. Some guides call sawtooth roofs a type of monitor. Here monitor means a raised two-sided strip. Blue surfaces show the location of glazing. They are opaque diagram pieces, so their shadows cannot measure daylight.',
  'Choose Front and trace the section. Now choose Plan to see which openings face upward. Keep the same number of strips while changing the upstand height.',[
    ['sawtooth','Sawtooth roof','Each bay rises along a long opaque slope and drops down a steep glazed face. The repeated glass faces all look in the same direction.',
     'Look along the ridges from Front, then orbit toward the blue faces.','Which direction favors diffuse light depends on location, season and sky. This model has no map orientation.',
     'Repeat a sawtooth section across the workshop, with upright glazing on the same side of each tooth. Preserve the hall width.',
     'Check the ridge direction in plan and the glass orientation in section. Confirm that every tooth faces the intended sky.','industrial north light factory roof teeth'],
    ['roof-monitor','Raised roof monitor','A narrow strip rises above the surrounding roof. Its two glazed side walls expose the room to opposing directions.',
     'Trace both blue sides under one small dark cap.','The cap can shade one or both openings. Glazing alone does not establish an air outlet.',
     'Run capped roof monitors along the hall with glazed sides facing opposite directions. Preserve the main deck elevation.',
     'Check a transverse section for two exposed vertical openings per monitor and an opaque cap.','industrial clerestory raised glazed roof'],
    ['strip-skylight','Strip skylight','A long glazed strip faces the sky from the top of a raised curb. Its outline remains visible from directly above.',
     'Use Plan and count the blue strips rather than their mullions.','Glare, insulation and drainage depend on the complete assembly. The study only locates the apertures.',
     'Set continuous horizontal rooflights above opaque curbs. Keep the hall width and opening spacing fixed.',
     'Check that the glazing faces upward, lines up in plan and stays distinct from the opaque roof.','horizontal rooflight skylight bands']
  ],[[0,1,'One glazed side or two?','Read the upright faces from the end of the hall.'],[1,2,'Glass on top or on the sides?','Look straight down in Plan.']]);
  add('Roof surfaces',[
    units('rise','Rise or twist',.6,2.4,1.6,.2,'For the saddle, raise one pair of corners and lower the other pair.'),
    control('grid','Subdivisions',2,8,4,1,'Change the roof folds or the visible construction grid.'),hallWidth,hallDepth
  ],'ruled shellForms','Can straight lines make a curved surface?',
  'The Smithsonian string model demonstrates how straight lines sweep a hyperbolic paraboloid. This roof uses a product of the two plan coordinates for height, so every grid line is straight. A cylindrical shell bends one way. Folded plates change direction abruptly along straight seams. The support sketches are illustrative.',
  'Compare the two end views and a diagonal orbit. Increase Subdivisions. On a saddle the lines multiply without changing the underlying surface. On a folded plate the roof shape changes.',[
    ['folded-plate','Folded plate roof','Alternating flat faces meet at sharp peaks and valleys. Each continuous fold reads as a long straight edge.',
     'Use Front and count the repeated points.','A corrugated finish and a folded structural plate can have a similar silhouette at different scales.',
     'Make a roof from repeating flat plates meeting along parallel creases. Keep the footprint fixed and show every fold in section.',
     'Check for flat faces between changes of slope and trace each ridge from one end to the other.','concertina zigzag folded slab'],
    ['barrel-shell','Cylindrical shell roof','One curved profile runs along a straight axis. The transverse ribs share a curve and the side edges stay level.',
     'Look from Front for one arc, then Side for the level edge.','The thin canopy and an interior barrel vault can share a profile. Their thickness, supports and construction can differ.',
     'Span the hall with one thin cylindrical shell. Preserve the footprint and keep the longitudinal edges straight.',
     'Inspect sections along and across the axis. The rise should vary across the width only.','arched shell hangar roof'],
    ['hypar','Hyperbolic paraboloid','Opposite corners rise together while the other pair drops. The crossing straight lines trace a saddle that bends in opposite directions.',
     'Follow a pale line across the green roof, then inspect the diagonal profile.','Straight lines describe the geometry. They do not specify a supporting structure or a drainage detail.',
     'Give a square canopy a ruled saddle surface with alternating high and low corners. Preserve its plan outline.',
     'Check that both grid families are straight and that one diagonal section crests where the other dips.','hypar saddle roof ruled surface Candela']
  ],[[0,1,'Fold or smooth curve?','Find the abrupt changes of slope in Front view.'],[1,2,'Cylinder or saddle?','Compare the height of opposite corners.']]);
  add('Spatial grids',[
    control('count','Grid divisions',3,8,5,1,'Subdivide the front span and the depth together.'),
    units('rise','Grid depth or rise',.6,2.4,1.6,.2,'Separate the two planes or raise the crest of the curved grid.'),hallWidth,hallDepth
  ],'spatial','How does the frame gain depth?',
  'A plane space frame can use two offset grids connected by the sloping edges of pyramids. A lattice vault curves the grid through space. Here the orange bars connect the layers in one study and triangulate a single bent grid in the other. The joints show the meeting positions only.',
  'Use Front and look for the lower grid. Choose Plan to check the offset between its nodes and the ones above. Change the depth while keeping the plan dimensions fixed.',[
    ['space-frame','Double-layer space frame','Each node of the lower grid connects to four corners above it. Repeating those small pyramids builds depth in two directions.',
     'Pick a gold lower joint. Count the four sloping bars running up from it.','This schematic omits connections, panel loads and edge detailing. Triangular patterns alone cannot demonstrate stability.',
     'Give the roof two offset grids linked by square pyramids. Keep the plan and the corner supports fixed.',
     'Check the stagger in plan and verify four diagonal connections from an interior lower node.','space truss double layer pyramid grid'],
    ['lattice-vault','Lattice vault','The joints of a triangulated grid follow an arched profile. Open cells reveal the curved outline without a continuous skin.',
     'Compare the arch across the front with a straight row running backward.','Large members can obscure the curvature. Joint count and fabrication affect any physical version.',
     'Bend one triangulated lattice into a cylindrical vault. Keep its long edges level and its panels open.',
     'Inspect the ends and the long sides. Verify a curved cross-section, straight longitudinal rows and no second grid.','grid shell barrel lattice roof']
  ],[[0,1,'Depth from two layers or one curve?','Use Front to count the joint levels at midspan.']]);
  add('Spatial grids',[
    control('count','Face frequency',2,7,4,1,'Divide each edge of the original octahedron into equal intervals before projection.'),
    units('radius','Sphere radius',2.4,5,4,.2,'Resize the hemisphere and base.'),
    choice('skin','Panels',['Open','Clad'],0,'Fill the facets to see where the curved outline becomes angular.'),
    units('joist','Strut width',.04,.18,.08,.02,'Thicken each edge at the same vertex positions.')
  ],'geodesic','How close is a triangular dome to a sphere?',
  'Start with the four upper triangular faces of an octahedron. Divide each face into smaller triangles, project the nodes outward to one radius, then connect neighboring nodes with straight bars. This is one geodesic construction. Increasing frequency reduces the size of the facets and increases the edge count.',
  'Set Face frequency to two. Close the panels and inspect the profile. Increase frequency to six without changing radius. Compare the corners and the number of short bars.',[
    ['geodesic-dome','Geodesic dome','Straight struts connect points on a sphere. Small triangles approximate a smooth curve without bending individual bars.',
     'Inspect the outline against the sky, first open and then clad.','Evenly subdividing a flat face before projection produces several strut lengths. Equal-looking bars need not be interchangeable.',
     'Build a hemispherical lattice by subdividing an octahedron and projecting each node to a common radius. Keep the base circle fixed.',
     'Measure node radii from the sphere center, confirm shared edges and compare the profile at two frequencies.','triangular dome Fuller lattice']
  ]);

  Object.assign(g.sources,{
    glazingEdge:['Glass Magazine · Between the slabs or outside?','https://www.glassmagazine.com/article/window-walls-provide-alternative-curtain-walls'],
    glazingSections:['Construction Canada · Comparing tall-building glass claddings','https://www.constructioncanada.net/glass-claddings-tall-buildings/'],
    opaqueGlass:['National Glass Association · Spandrel glass (PDF)','https://www.glass.org/sites/default/files/2020-09/sunguard_-_build_with_light.pdf#page=8'],
    glassSkin:['De Anza College · Double-skin façade example (PDF)','https://www.deanza.edu/es/emt/documents/facilites_net_building_envelope_performance_final.pdf#page=9'],
    rain:['Building Science Corporation · Rain control in buildings','https://www.buildingscience.com/documents/digests/bsd-013-rain-control-in-buildings?searchterm=BSD+013'],
    wallSections:['Building Science Corporation · Understanding walls (PDF)','https://buildingscience.com/sites/default/files/document/bsi-120_understanding_walls_0.pdf#page=15'],
    bridge:['Building Science Corporation · A bridge too far','https://buildingscience.com/documents/insights/bsi-005-a-bridge-too-far'],
    cladding:['US National Park Service · Wall cladding at Isle Royale (PDF)','https://home.nps.gov/isro/learn/management/upload/ISRO_Web_Accessible_Maintenance_Guide_Historic_Structures.pdf#page=10'],
    timberFaces:['City of Columbus · Historic siding types (PDF)','https://www.columbus.gov/files/sharedassets/city/v/1/building-and-zoning/bzs-boards-and-commissions/planning-document-library/hrc-2010.pdf#page=29'],
    projections:['Historic England · Types of projecting window (PDF)','https://historicengland.org.uk/images-books/publications/glass-glazing-conservation/glass-marketing-spreads/#page=11'],
    bayGlossary:['New York City Landmarks · Glossary','https://www.nyc.gov/site/lpc/about/glossary.page'],
    bayPlans:['Royal Greenwich · Bay and bow plans (PDF)','https://www.royalgreenwich.gov.uk/media/3363/download?inline=1#page=65']
  });
  add('Glass at the slab edge',[
    choice('peel','View',['Full inner row','Last bay removed'],1,'Cut back the last bay of the wall to expose the red floor edge.'),
    control('floors','Storeys',1,3,2,1,'Stack another floor along the same glass line.'),
    control('count','Glazing bays',4,9,6,1,'Divide the same frontage into narrower panels.'),
    units('height','Floor pitch',2.2,2.8,2.6,.1,'Lift floors and stretch the framed glass.')
  ],'glazingEdge glazingSections opaqueGlass glassSkin','Where does the outer face meet the slab?',
  'Curtain walls commonly pass outside the floor edges. Window walls can sit between slabs and use covers to hide those edges. Spandrel glazing masks opaque zones. A double skin adds a separate outer layer. The blue diagram panels mark glazing and the red strips mark the floor edges. Anchors, seals and fire separation are omitted.',
  'Choose Side and check the end of the horizontal slab. Then choose Corner and restore the last bay. Can you still find the floor edge? In the double skin one outer bay always stays open to expose the blinds.',[
    ['curtain-wall','Curtain wall','A separate glazed enclosure runs past the outer edges of successive floors. Its vertical framing can continue visually across each slab line.',
     'Locate the distance between the blue plane and the red floor edge in Side.','A continuous-looking glass surface can hide several installation systems. Check a junction detail before identifying the assembly.',
     'Set a curtain wall outside the slab edges. Retain the floor levels and align the vertical mullions from storey to storey.',
     'Use a cutaway to confirm that the enclosure passes beyond the floor edge without intersecting it.','glass facade suspended exterior mullions'],
    ['window-wall','Window wall','The glazing sits between adjacent slabs. In this exposed-edge version each floor interrupts the frame vertically.',
     'Look for the red horizontal lines crossing the front.','A slab-edge cover can make this system resemble a curtain wall from the street.',
     'Fit a separate framed window wall between each pair of slabs. Keep the outside edges exposed and the vertical grid aligned.',
     'Check the start and end of each frame in section. Identify a discontinuity at each floor.','floor to ceiling glass between slabs'],
    ['spandrel-glass','Spandrel glazing','An opaque band hides the edge of a floor or other solid elements behind the glass. Clear vision zones can stay above the band.',
     'Trace one dark teal strip past the visible end of a slab.','Matching a spandrel to transparent glass from one angle does not ensure a match under other lighting.',
     'Give the glazing a distinct opaque spandrel aligned to each floor. Preserve the vision glass above and the vertical divisions.',
     'Compare the height of the hidden zone with the band. Check the boundary under a second lighting angle.','opaque glazing band conceals floors'],
    ['double-skin','Double-skin façade','Two separate enclosures leave a cavity between them. The cut edge reveals a third layer of shading in that gap.',
     'Look for the brown blades between the pale outer layer and the blue inner one.','The cavity and blinds do not establish energy performance. Venting, moisture and maintenance access depend on the full design.',
     'Separate the outer glazing from the inner wall and put horizontal shades in the gap. Preserve the floor positions.',
     'Use an open corner and a side section to identify two planes and ensure the blinds fit fully between them.','second glass skin cavity blind']
  ],[[0,1,'Past the floor or between floors?','Watch the red strip across the front.'],[0,3,'Single or double skin?','Count separate glazed rows beyond the floor edge.']]);
  const studs=control('count','Frame bays',3,8,5,1,'Repeat the studs and supports across the sample.'),
    spread=units('spread','Exploded spacing',0,1.4,.8,.2,'Slide layers apart for inspection. Set zero for the assembled position.'),
    panelH=units('height','Panel height',3.4,6.6,5.6,.2,'Stretch the wall sample vertically.');
  add('Inside the envelope',[
    spread,units('gap','Insulation thickness',.3,.9,.6,.1,'Thicken the gold layer. For the stud cavity the framing depth follows it.'),studs,panelH
  ],'bridge wallSections','Can you trace a path through the insulation?',
  'Wood or steel framing can interrupt insulation between studs. A separate exterior layer can continue across those framing lines. In the model the gold material marks insulation, teal marks the outer control layer and the last edge is left exposed. This isolates position. Fasteners and other bridges are omitted.',
  'Choose Plan, open the spacing and follow one stud from the inside to the outside. Close the spacing and identify what lies directly over its outer edge.',[
    ['stud-insulation','Cavity insulation','Insulation fills the spaces between uprights. The framing repeatedly interrupts that layer across the wall.',
     'Locate the narrow dark interruptions in the gold row.','The clear area between studs overstates the continuity of the entire wall. This model omits corners and openings.',
     'Show the insulation as individual infill pieces between studs. Keep the panel width and show an exposed top edge.',
     'Trace the breaks at each stud and confirm that the pieces fit within the framing depth.','insulation between framing studs thermal bridge'],
    ['continuous-insulation','Continuous exterior insulation','A second plane passes across the faces of the studs. The repeating interruption moves behind the insulating layer.',
     'Use Plan and find the uninterrupted gold strip in front of the framing.','A layer shown as continuous across the studs can still be interrupted at attachments, balconies or reveals.',
     'Run a separate insulation layer past the stud faces. Preserve the frame spacing and expose its position at a cut edge.',
     'Compare the section at a stud and at mid-bay. Verify coverage and identify penetrations needing separate detail.','exterior rigid layer thermal bridge']
  ],[[0,1,'Between studs or over them?','Use Plan to trace the gold layer across one stud.']]);
  add('Inside the envelope',[
    spread,units('gap','Cavity width',.24,1.14,.54,.1,'Separate the facing from the insulation without changing the insulation itself.'),studs,panelH
  ],'rain wallSections','Is the outer face the only line of defense?',
  'A drained enclosure anticipates some water getting past the outside surface. A cavity and a second line of protection let it drain toward an exit. The illustration separates the facing, cavity, gold insulation, teal control layer and framing. It omits sealants, opening details, exact attachment design and water simulation.',
  'Use Corner, then Plan. Set Exploded spacing to zero and vary Cavity width. Follow the remaining gap down to the teal base strip.',[
    ['rainscreen','Panel rainscreen','A separate outer screen intercepts rain. The gap behind the panels leaves another path down the wall.',
     'Look behind the green panels for vertical rails and a continuous space.','Open joints alone do not ensure drainage or pressure equalization. Those properties depend on the whole assembly.',
     'Separate an outer panel screen from the backing. Preserve the frame and make the cavity and base exit visible in section.',
     'Follow a continuous route behind the panel to the base. Distinguish the support rail from the drainage gap.','cladding drained ventilated cavity rain screen'],
    ['brick-veneer','Brick veneer cavity','The brick face stands apart from the backing. Small ties cross the air space rather than turning the whole depth into solid masonry.',
     'Use Plan to find the thin connectors crossing the gap behind the red outer layer.','The sketch does not specify the masonry support, flashing, ties or weep layout for an actual building.',
     'Show a separate masonry veneer with a cavity and visible connections to the backing. Keep the interior framing in place.',
     'Inspect a cut edge for two separate layers, discrete ties and a remaining gap down to the base.','brick facing cavity masonry ties']
  ],[[0,1,'Panels or masonry facing?','Look behind the outer layer for continuous rails or discrete ties.']]);
  add('Siding joints',[
    units('spread','Pull away',0,1.8,.8,.2,'Move the entire facing away from the support wall.'),
    control('count','Pattern count',5,13,8,1,'Change the number of boards or courses across the sample.'),
    control('lap','Overlap share',.12,.42,.24,.03,'Change the overlap as a share of the repeat. On vertical siding this widens the strips.'),
    units('t','Board thickness',.1,.42,.26,.04,'Exaggerate the edge profile for inspection.')
  ],'cladding timberFaces','Where does one board meet the next?',
  'The Isle Royale guide describes projecting battens, overlapping siding and rebated shiplap. These enlarged samples expose the edge profile. The overlaps and thicknesses are diagram choices. The viewing height stays fixed so the exposed ends can project past the backing.',
  'Start with Side, then use Plan. Increase Board thickness. Follow one joint around the edge to distinguish a raised cover from a recessed overlap.',[
    ['board-batten','Board and batten','Narrow raised strips cover vertical joints between broad boards. The changing depth creates a repeated shadow.',
     'Look down in Plan for a narrow strip centered over each seam.','Grooves cut into a flat face can mimic the front view without the raised strip.',
     'Apply vertical boards with a narrower raised batten over each joint. Preserve the panel extent.',
     'Check batten centers against the seams in plan and verify the profile casts a shadow.','raised strip siding board and batten'],
    ['shiplap','Shiplap joint','Opposing steps along the board edges overlap while the exposed faces sit close to one plane.',
     'Choose Side and follow the offset seam from the outer to the inner face.','A painted horizontal line can imitate the front view. Only the section reveals the rebate.',
     'Model horizontal shiplap with overlapping rebated edges. Keep the broad faces flush and the course spacing uniform.',
     'Inspect a joint in section for an offset along the thickness, then check the front for a level surface.','rabbet recessed plank seam'],
    ['bevel-joint','Bevel siding section','The thick bottom of each course projects over a thinner edge below. The profile repeats a small sloping wedge.',
     'Look for the thin upper edge and projecting lower lip in Side view.','The exaggerated lip aids inspection. Real profiles vary with the board and installation.',
     'Build the actual overlapping wedge profile of bevel siding. Preserve the horizontal rhythm and indicate the thick edge below.',
     'Inspect a side section at two course heights. Confirm the same overlap and the direction of each slope.','clapboard lap siding cross section bevel'],
    ['shake','Individual wood shingles','Short pieces share the sloping course profile but stagger their vertical joints so the breaks shift between rows.',
     'Trace one vertical seam and notice where it stops at the next course.','The limited sample omits starter courses, end details and variations in thickness.',
     'Break the facing into short tapered wood shingles. Stagger end joints while keeping the course height and wall outline.',
     'Inspect three rows. Check staggered vertical breaks and overlapping lower lips from the side.','shingle shakes staggered siding']
  ],[[1,2,'Rebate or sloping lap?','Compare the cut ends in Side view.'],[2,3,'One board or many pieces?','Check the vertical seams between courses.']]);
  add('Projecting windows',[
    units('project','Projection',.8,2.4,1.6,.2,'Move the outer edge away from the main wall.'),
    units('width','Bay width',3.2,5.2,4.4,.2,'Change the width where the bay meets the wall.'),
    units('gap','Glazing height',1.2,2.6,2,.2,'Stretch glass within the projected bay.'),
    control('panes','Lights per face',1,3,2,1,'Subdivide each outer face without changing the bay outline.')
  ],'projections bayGlossary bayPlans','Does the projection reach the ground?',
  'Bay is a broad term for a projecting window. A canted bay has angled returns. A bow follows a curve. An oriel projects above the ground. These are different questions about plan shape and support, so an upper oriel can itself have a canted outline. The bow here approximates a curve with eight facets.',
  'Use Plan to compare the returns at the wall. Then use Side and trace the front edge down. Changing Lights per face should leave the plan outline intact.',[
    ['box-bay','Box bay window','Two straight returns meet the projecting front at right angles. The footprint reads as a rectangle.',
     'Use Plan and look for the square corners where the projection meets the wall.','A square outline says little about the wall below. This example continues to the base.',
     'Extend a rectangular window bay with perpendicular glazed returns. Preserve the main wall and align both floors.',
     'Check right angles in plan and verify that the projecting base reaches the lower floor.','square projecting bay'],
    ['canted-bay','Canted bay window','Two angled side faces link the wall to a narrower front pane. The sides break the transition into distinct planes.',
     'Look for three principal faces and a change of direction at each corner.','A shallow projection can hide the angles head-on. A plan view distinguishes it from a flat tripartite window.',
     'Give the two-storey bay angled returns with a broad flat center. Keep the base and upper windows aligned.',
     'Compare both returns in plan and count the three main faces before counting individual panes.','angled bay window returns'],
    ['bow-window','Bow window','A series of narrow facets approximates a continuous curve. The viewing direction changes gradually around the projection.',
     'Compare the rounded outline in Plan with the three faces of a canted bay.','The model uses flat facets. A true curved sash or curved glazing requires a different construction.',
     'Build a bow window around a smooth bowed outline. Keep the opening width fixed and distribute narrow facets around the curve.',
     'Check the radius or chosen profile in plan and inspect the changing angle of the glazing from the side.','rounded projecting bay glass'],
    ['oriel','Oriel window','The upper window projects while the lower wall stays back. Visible brackets draw attention to the gap beneath.',
     'Use Side to find the open space below the projecting bay.','The brackets shown here are visual cues. An oriel can have a concealed support system.',
     'Project the upper bay over the lower wall and show the underside and brackets. Keep the ground line unchanged.',
     'Check that the lower wall stays flush and the bay stops above it. Inspect the bracket contacts from below.','upper floor projecting supported window']
  ],[[0,1,'Square or angled returns?','Use Plan and compare the side faces.'],[1,2,'Canted or curved?','Count changes of direction across the outer edge.'],[1,3,'Does the bay meet the ground?','Inspect the underside in Side view.']]);

  Object.assign(g.sources,{
    fujian:['Fujian provincial government · Earthen dwellings','https://wb.fujian.gov.cn/English/momentsinfujian/201707/t20170714_751328.htm'],
    tulouTypes:['Buildings · Rammed-earth dwelling types in Fujian','https://www.mdpi.com/2075-5309/14/11/3652'],
    siheyuan:['Academy of Contemporary China and World Studies · Si He Yuan','https://english.scio.gov.cn/featured/chinakeywords/2024-08/30/content_117397256.htm'],
    cityCourts:['Beijing · Housing with eastern charm (PDF)','https://english.beijing.gov.cn/specials/beijingmagazine/list/202405/P020240528601298485240.pdf#page=23'],
    machiya:['Kyoto Center for Community Collaboration · Kyō-machiya (Japanese)','https://www.kyoto-machisen.jp/machiya/'],
    tsubo:['Kyoto City · Tsuboniwa gardens','https://kyoto.travel/en/travel-inspiration/kyoto-garden-guide/'],
    gassho:['UNESCO · Shirakawa-go and Gokayama','https://whc.unesco.org/en/list/734/'],
    lofts:['Japan National Tourism Organization · Multilevel farmhouses','https://www.japan.travel/en/world-heritage/the-historic-villages-of-shirakawa-go-and-gokayama/'],
    dougong:['University of Hawai‘i Press · The geometry of dougong','https://uhpress.hawaii.edu/title/dougong-the-cultural-geometry-of-the-chinese-bracket-set/'],
    gettyBrackets:['Getty Conservation Institute · Brackets and purlins (PDF)','https://getty.edu/conservation/publications_resources/pdf_publications/pdf/shuxiang_vol2_2.pdf#page=26'],
    toraja:['ICOMOS · Tana Toraja evaluation (PDF)','https://whc.unesco.org/document/1118#page=92'],
    tongkonan:['Indonesia tourism · Tongkonan traditional house','https://www.indonesia.travel/de/en/travel-ideas/heritage/tongkonan-traditional-house']
  });
  const slice=choice('cut','Front part',['Keep','Remove'],0,'Cut away the near part to reveal the court.'),
    sliceOpen=choice('cut','Front part',['Keep','Remove'],1,'Close the section to see the exterior again.');
  add('Homes around a court',[
    sliceOpen,control('floors','Storeys',2,5,3,1,'Repeat the interior floors beneath the roof.'),
    units('depth','Room depth',1.25,2.25,1.75,.25,'Move the inner gallery toward the center.'),
    control('count','Bays per quarter',5,9,7,2,'Change the subdivision while keeping one centered gate.')
  ],'yard fujian tulouTypes','When is the entire perimeter a home?',
  'Fujian tulou include both circular and square earthen dwellings around shared courts. UNESCO notes a single entrance and exterior windows above the first level. This diagram uses a gallery arrangement. Other tulou have self-contained vertical units. The section cuts through a whole number of bays and omits inner buildings.',
  'Restore the front. Find the gate and compare the low outer wall with the upper openings. Remove the front again to see how the units address the court. Try both shapes at the same room depth.',[
    ['round-tulou','Circular Fujian tulou','Stacked rooms face an open central court. A continuous curved outer wall limits entry, while galleries connect repeated inward-facing bays.',
     'Follow a gallery around the curve and compare it with the few outer openings.','The single gate and enclosed court say more than a round silhouette. Real examples vary in internal divisions and shared spaces.',
     'Use a circular Fujian tulou precedent for an earthen dwelling study. Preserve the shared open center, a single low entrance and inward-facing units.',
     'Inspect the outer wall and a cut section. Trace the gate to the court and check the upper gallery circuit.','Hakka round earth building communal courtyard'],
    ['square-tulou','Square Fujian tulou','Four ranges meet at corners to enclose one court. The rooms and galleries turn the corners within the same high perimeter.',
     'Use Plan and trace the inside edge through four right angles.','A square courtyard alone cannot establish that a building is a tulou. Check the region, section, construction and household arrangement.',
     'Study a square Fujian tulou with a continuous earthen perimeter, inward galleries and one main gate. Keep the central court open.',
     'Compare the gate level with the upper openings and check how the gallery connects across corners.','rectangular Chinese rammed earth courtyard']
  ],[[0,1,'Curved or four-sided enclosure?','Keep the bay count and look down in Plan. Trace one quarter at a time.']]);
  add('Homes around a court',[
    units('gap','Side range offset',3.3,4.7,4.3,.2,'Move both wings away from the courtyard center.'),
    units('rise','Main hall height',2.2,3.8,2.8,.2,'Raise only the range opposite the entrance side.'),
    control('count','Main hall bays',3,7,5,2,'Subdivide the principal frontage.'),lift
  ],'siheyuan cityCourts','How can four buildings frame a single outside room?',
  'A Beijing siheyuan brings distinct ranges around a courtyard. In a common arrangement the principal house on the north faces south and side houses flank the court. Here the rear of the diagram represents north. The off-axis entrance and centered hall show two different kinds of alignment.',
  'Use Plan. Follow the axis of the paired trees toward the rear hall and locate the entrance gate. Move the side ranges while keeping the hall and the site walls fixed.',[
    ['siheyuan','Beijing siheyuan','Separate roofed ranges face a shared yard. The higher rear hall and paired side buildings give the open center a clear axis.',
     'Count the four main roofs and look for the lower gate at the right front.','A complete compound can include screen walls, successive courts and service rooms. This study shows one simplified enclosure.',
     'Organize a Beijing courtyard house study around four inward-facing ranges. Preserve a clear center and distinguish the principal hall from the gate.',
     'Show north on the plan. Check the principal orientation, side ranges and path from the offset entry.','Chinese four sided courtyard house Beijing']
  ]);
  add('Homes around a court',[
    units('width','Street width',3.2,6,4,.2,'Stretch the narrow frontage without changing the lot depth.'),
    units('depth','Garden depth',1.4,3.4,2.6,.2,'Separate the front and rear volumes to expose more sky.'),
    control('count','Front lattice bars',12,32,22,2,'Change the spacing of the street screen.'),lift
  ],'machiya tsubo','Where does a deep, narrow house meet the sky?',
  'Kyoto’s machiya include long narrow townhouses. A small tsuboniwa garden can bring a patch of open sky deep into the lot. This roof study isolates two blocks, a side link and a courtyard. The street lattice has a separate role from the open garden.',
  'Choose Plan to find the small tree between roof ridges. Increase Garden depth at the same frontage. Use Front and notice how little the street view reveals.',[
    ['machiya','Kyoto machiya and tsuboniwa','A small internal garden interrupts a very deep footprint. From the narrow street front the gap can be almost invisible.',
     'Look past the lattice into the opening between the two low roof ranges.','The model omits the detailed shop and domestic rooms. A decorative tree alone cannot describe this spatial sequence.',
     'Lay out a Kyoto machiya study on a deep narrow site. Preserve the street frontage, use a timber lattice and leave a small internal garden open to the sky.',
     'Compare the street elevation with the roof plan. Verify that the garden interrupts the roof and the side link preserves a route past it.','Japanese townhouse urban pocket garden court']
  ]);
  add('Timber building traditions',[
    units('rise','Thatch rise',3.2,5.8,4.8,.2,'Raise the ridge and redistribute the attic levels.'),
    units('width','Gable width',3.6,6,4.8,.2,'Spread the feet of the roof.'),
    units('depth','House length',5,8,7,.25,'Lengthen the ridge and side walls.'),
    choice('cut','Attic end',['Keep','Remove'],0,'Open just the triangular gable to see the lofts.')
  ],'gassho lofts','What fits inside the steep thatch?',
  'In the villages of Shirakawa-go and Gokayama the steep gassho roof encloses stacked work spaces associated with silkworm raising. A tapering section gives each higher platform less width. Here the attic levels divide the height into thirds for comparison.',
  'Remove the attic end. Use Front to compare the widths of the two lofts. Increase Thatch rise while holding Gable width fixed and check which dimensions change.',[
    ['gassho','Gassho-zukuri farmhouse','Two steep thatched slopes enclose several working levels above a low base. The exposed triangular end gives the lofts openings to the outside.',
     'Count the timber platforms after opening the attic end.','Thatch texture and roof angle do not predict snow performance. The lofts here omit the real truss joints and equipment.',
     'Study a gassho-zukuri farmhouse with a steep thatched roof and tapering attic work levels. Keep the base low and the gable openings aligned with the lofts.',
     'Compare an end elevation and an opened gable. Check that the platforms fit inside the slope and get narrower toward the ridge.','Shirakawa Japan thatched triangular silk attic']
  ]);
  add('Timber building traditions',[
    control('tiers','Bracket tiers',1,3,3,1,'Add a stepped support layer above each column.'),
    units('depth','Step projection',.18,.54,.36,.06,'Move each tier farther outward.'),
    control('count','Posts per side',2,4,3,1,'Keep the endpoints fixed and repeat the bracket sets.'),
    choice('reveal','Roof',['In place','Lift off'],1,'Expose the offset supports and outer beam.')
  ],'beam dougong gettyBrackets','How does the eave travel past the column?',
  'Dougong are interlocking timber bracket sets in Chinese architecture. Blocks and projecting arms transfer the supporting line outward. Here each simplified tier repeats one offset so the cumulative movement is easy to see. Individual historical assemblies use specific member proportions and joints.',
  'Use Side and count the tiers above one post. Double Step projection without moving the posts. Restore the roof and inspect where the outer beam lands.',[
    ['dougong','Dougong bracket sets','Stacked blocks and crossing arms step the support outward. The outer roof line can extend well beyond the column row.',
     'Trace a red column into the teal arms and then to the beam beyond it.','The sketch separates pieces by color and omits mortises and tenons. A row of decorative corbels does not specify a bracket system.',
     'Show a documented Chinese timber bracket arrangement above a fixed post grid. Separate the arms and blocks visually and keep the eave line legible.',
     'Trace one stack in side section from the post to the outer support. Compare the number of tiers and projections against the chosen reference.','Chinese block bracket projecting temple roof']
  ]);
  add('Timber building traditions',[
    units('rise','End lift',1.2,3.4,2.6,.2,'Raise the outer ends relative to the center of the ridge.'),
    units('wing','End projection',.8,1.8,1.4,.2,'Pull the curved ends beyond the enclosed house.'),
    units('stilts','Platform height',1,2.2,1.6,.2,'Lift the enclosure and its roof on posts.'),
    units('depth','Enclosure length',4.4,7.2,5.6,.4,'Stretch the body between the roof ends.')
  ],'toraja tongkonan','How does the ridge change along its length?',
  'A Toraja tongkonan in Sulawesi is an ancestral house with social and familial significance. Its raised body and extended, sweeping roof work together. The ICOMOS account discusses both the building and settlement. Here the curve is a parabola chosen for a silhouette study. The colored panels stand in for detailed carving.',
  'Choose Side. Compare End lift with Platform height. The first changes the curve while the second translates the body and roof together.',[
    ['tongkonan','Toraja tongkonan','Both ends of the long ridge sweep upward beyond the enclosed rooms. The open lower level reads separately from the roof and the carved wall band.',
     'Follow the ridge in Side view, then orbit to see the end posts.','The silhouette cannot convey ancestry, status or the meanings of carvings. Use a documented house and context for cultural details.',
     'Study the lifted timber body and projecting saddle roof of a Toraja tongkonan. Preserve the documented orientation and leave symbolic details out until sourced.',
     'Check the ridge profile along its length, the projection beyond the walls and the open space below the raised platform.','Sulawesi Indonesia ancestral saddle roof house']
  ]);

  Object.assign(g.sources,{
    mosques:['Smarthistory · Mosque plans and prayer halls','https://smarthistory.org/common-types-of-mosque-architecture/'],
    isfahan:['Smarthistory · The four iwans at Isfahan','https://smarthistory.org/the-great-mosque-or-masjid-e-jameh-of-isfahan/'],
    sanchi:['Smarthistory · Stupa and circumambulation at Sanchi','https://smarthistory.org/the-stupa-sanchi'],
    nagara:['Indira Gandhi National Centre for the Arts · Temples of North India (PDF)','https://ignca.gov.in/Asi_data/47990.pdf#page=15'],
    tamil:['Smarthistory · Rajarajesvara at Tanjavur','https://smarthistory.org/temple-tanjavur/'],
    pallava:['Smarthistory · Shore Temple at Mamallapuram','https://smarthistory.org/shore-temple-mamallapuram/'],
    templeGate:['Smarthistory · Meenakshi Temple at Madurai','https://smarthistory.org/meenakshi-madurai/'],
    vav:['UNESCO · Rani-ki-Vav at Patan','https://whc.unesco.org/en/list/922/']
  });
  add('Halls and courts',[
    control('count','Columns across',3,8,6,1,'Add more supports across the front.'),
    control('rows','Rows deep',3,7,5,1,'Divide the length of the room into smaller bays.'),
    units('height','Column height',2.4,5.8,4,.2,'Stretch the shafts without changing the support grid.'),lift
  ],'mosques cordoba','How do repeated supports shape views through a hall?',
  'A hypostyle hall has a roof carried on rows of columns. It is a spatial type found in several traditions. Córdoba’s prayer hall combines rows of supports with tiers of arches. Here a plain beam grid isolates the repeated views without copying that building.',
  'Look straight down a row in Front view. Orbit slightly until one support hides part of the next. Increase Rows deep without changing the room outline.',[
    ['hypostyle','Hypostyle hall','A repeated grid of columns supports one broad roof. Long views open between aligned rows and close as you move off axis.',
     'Line up two columns and then rotate slightly.','A forest of columns can conceal orientation. This study leaves out any privileged aisle, liturgical focus or full floor plan.',
     'Subdivide a broad roofed hall with a regular grid of columns. Keep the room footprint fixed and leave views along both axes.',
     'Compare the head-on and diagonal views at a walking height. Verify the grid in plan with the roof removed.','forest of columns prayer hall']
  ]);
  add('Halls and courts',[
    units('width','Vault span',3,6,4,.25,'Widen the mouth and adjust the vault rise together.'),
    units('depth','Recess depth',2,7,5,.25,'Move the back wall away from the open face.'),
    units('height','Spring height',2.2,4,3,.2,'Raise the point where the curved ceiling begins.')
  ],'mosques isfahan','Is the arch a doorway or a room?',
  'An iwan is a vaulted space open on one side. It can face a court and give an elevation a deep point of focus. A tall framing rectangle around an arch can resemble an iwan in elevation. It takes a plan or oblique view to establish the depth of the space.',
  'Use Front and change only Recess depth. Now choose Corner to find the side walls and the closed rear face.',[
    ['iwan','Iwan','One side of a vaulted room opens fully toward an exterior space. The deep shaded recess gives a courtyard a strong focal opening.',
     'Look beyond the turquoise border to the closed wall at the back.','An arch leading straight through a wall is a different spatial condition. The example uses a simplified round profile.',
     'Form a deep vaulted iwan facing the court. Keep the outer façade plane, leave the front open and contain the other three sides.',
     'Inspect the section and plan. Verify one open face, a roofed volume and a visible back wall.','Persian vaulted recess courtyard hall']
  ]);
  add('Halls and courts',[
    units('width','Court width',5.2,7.2,6,.2,'Move the four openings away from the center.'),
    units('depth','Recess depth',1.2,2,1.8,.2,'Stretch the four vaulted spaces behind the court walls.'),
    units('height','Spring height',1.4,2.4,2,.2,'Raise all four openings while leaving the far one taller.'),sliceOpen
  ],'isfahan mosques','How do four openings set the axes of a court?',
  'The Friday Mosque of Isfahan developed a courtyard with an iwan centered on each side. The four need not be the same size. This stripped-down study raises the far one to show hierarchy. The front range lifts off so the viewer can see across the court.',
  'Close the front, then use Plan. Connect the opposite portals through the pool. Reopen the front and inspect the height of the far portal.',[
    ['four-iwan','Four-iwan courtyard','Four deep recesses face each other across an open court. Opposite pairs set two crossing axes, with one taller opening giving a direction.',
     'Follow a line from one turquoise arch to the arch opposite it.','This massing diagram omits surrounding rooms, historical phases and ritual orientation. It does not reconstruct the Isfahan mosque.',
     'Set four inward-facing iwans on the midpoints of a courtyard. Keep the central void clear and give one bay greater height.',
     'Inspect opposite pairs in plan and the height difference in elevation. Confirm that each opening has real depth.','Isfahan four vaulted bays court mosque plan']
  ]);
  add('South Asian forms',[
    units('radius','Mound radius',1.6,3.2,2.8,.2,'Resize the solid central form.'),
    units('walk','Path width',.8,1.8,1.4,.2,'Move the enclosure away from the mound.'),
    control('finial','Canopy disks',1,3,3,1,'Isolate the canopy stack on the axial pole.'),
    choice('gates','Gate study',['Rail only','Four gateways'],1,'Add the four gateway frames to the breaks in the enclosure.')
  ],'sanchi','Where does the visitor move?',
  'The Great Stupa at Sanchi offers a precedent for ritual movement around a mound. A railing surrounds the path, gateways mark directions and a square enclosure, or harmika, surrounds the pole above. The model omits reliefs, the upper path and symbolic detail. Its controls isolate forms for study.',
  'Use Plan and trace a full circuit just inside the outer rail. Widen the path and check which parts move outward. Return to Corner and follow the vertical axis through the disks.',[
    ['stupa','Stupa and circumambulatory path','The solid mound draws movement around its outside. Gates and an encircling path make that route visible before the visitor reaches it.',
     'Trace the ring around the central mound, then locate the four framed gaps.','Stupa forms and practices vary. This study isolates the spatial idea at Sanchi and is not a prescription for a sacred site.',
     'Show the relationship between a stupa, an encircling path and the entrance gateways using a documented reference. Preserve the central mass and the open route around it.',
     'Check the full circuit in plan, the openings in the rail and the alignment of the upper enclosure and pole.','Sanchi Buddhist mound torana circumambulation']
  ]);
  add('South Asian forms',[
    control('levels','Tower divisions',5,13,9,1,'Repeat the courses or tiers up the tower.'),
    units('width','Base width',3.6,6,4.8,.2,'Resize the lower mass while preserving the upper taper.'),
    units('rise','Tower rise',2.4,5.4,4.2,.2,'Raise the summit above the lower chamber.'),
    units('band','Band projection',.06,.24,.14,.02,'Deepen the projecting ledges to catch the light.')
  ],'nagara tamil pallava templeGate','What lies immediately below the tower?',
  'A curving northern shikhara and the stacked pyramidal profile of the Tanjavur vimana are two shrine examples. A gopura marks an entrance through the enclosure. Usage of the terms varies by source, language and period. The diagrams isolate section and silhouette, leaving out iconography, adjoining halls and exact historical proportions.',
  'Read the outside profile from Front. Check whether a continuous curve or repeated ledges dominate. Then inspect the ground level for an open passage or a closed chamber.',[
    ['shikhara','Curving Nagara shikhara','Repeated projecting bands draw the eye toward a summit that turns inward more quickly near the top. A ribbed crown marks the point above the shrine.',
     'Trace the outer edge from the square base up to the circular cap.','This is one northern tower profile. Other shikhara forms have clusters of subsidiary spires or different outlines.',
     'Use a documented curving Nagara shrine tower as the reference. Keep the square lower chamber and tighten the upper outline toward the cap.',
     'Compare the rate of taper near the base and top. Verify the central axis runs through the chamber and crown.','northern Indian Hindu temple tower amalaka'],
    ['vimana','Tiered Dravida vimana','Each horizontal stage steps inward over the shrine. The projecting ledges make the taper readable as a stack of levels.',
     'Read the projecting horizontal tiers under the rounded cap.','Vimana can name the shrine as well as the tower in different descriptions. Specify which part is being studied.',
     'Study a stepped pyramidal vimana above a square shrine using a southern Indian precedent. Preserve the chamber and the sequence of decreasing tiers.',
     'Inspect the side silhouette for progressively smaller stages. Verify the summit stays above the chamber.','Tamil shrine stepped temple pyramid Tanjavur'],
    ['gopura','Gopura gateway tower','The tower spans a passage through a perimeter wall. The opening at the base makes the tall mass an arrival point.',
     'Look for daylight through the central gap and the lower walls extending out to both sides.','A prominent tower can be a gateway or cover a shrine. Height alone cannot distinguish the two.',
     'Place a gopura at an entrance to the enclosure. Keep a through-route below its tiers and preserve the adjoining wall line.',
     'Trace the route through both faces and verify the tower stands over that passage. Check decorative details against a dated reference.','gopuram gateway tower entrance south India']
  ],[[0,1,'Curved outline or receding levels?','Trace the profile above the chamber.'],[1,2,'Shrine or gateway?','Look at the ground path and plan depth.']]);
  add('South Asian forms',[
    control('levels','Descents',3,6,4,1,'Add another flight within the same overall run.'),
    units('width','Passage width',2,4,3,.2,'Move the retaining walls apart.'),
    control('steps','Treads per flight',3,7,5,1,'Subdivide each descent between landings.'),
    choice('reveal','Long section',['Both walls','Near wall removed'],1,'Look in from Side after removing the near wall.')
  ],'vav','How can the main building be below ground?',
  'UNESCO describes Rani-ki-Vav in Patan as a water structure organized in seven levels. Its stairs and pillared pavilions give the descent an architectural sequence. This shortened section compresses the run and uses a small blue basin to mark the destination. It leaves out the shaft, sculpture and hydraulic details.',
  'Choose Side and trace the stairs from the high lip to the water. Restore the wall, then use Plan to locate the landings. Increase Descents at a fixed overall run.',[
    ['stepwell','Stepped descent to water','Flights and landings lead deeper below a level rim. The rows of columns rise above the path as the walker descends.',
     'Follow the blue basin from above, then remove the near wall to see how far below the rim it sits.','Stepwells can have very different plans. The diagram borrows one linear organization and makes no claim about safe dimensions.',
     'Show a linear stepwell study in section. Preserve the ground datum, use successive landings and place a visible water destination at the bottom.',
     'Trace a continuous descending path, check each landing level and show the below-ground depth in profile.','vav baoli India descending stairs water architecture']
  ]);

  Object.assign(g.sources,{
    djenne:['Smarthistory · The Great Mosque of Djenné','https://smarthistory.org/great-mosque-of-djenne/'],
    toron:['UNESCO · Djenné conservation plan, toron (French PDF)','https://whc.unesco.org/document/102566#page=48'],
    shibam:['UNESCO · Old Walled City of Shibam','https://whc.unesco.org/en/list/192/'],
    badgir:['Encyclopaedia Iranica · Wind towers','https://www.iranicaonline.org/articles/badgir-traditional-structure-for-passive-air-conditioning/'],
    taos:['National Park Service · Taos Pueblo','https://www.nps.gov/articles/000/taos-pueblo-world-heritage-site.htm'],
    inka:['Smarthistory · Inka architecture','https://smarthistory.org/inka-intro2/'],
    talud:['Yale eHRAF · Central Mexico Classic','https://ehrafarchaeology.yale.edu/traditions/nu92/summary'],
    tablero:['Smarthistory · Teotihuacan','https://smarthistory.org/teotihuacan-2'],
    palenque:['Smarthistory · Palenque','https://smarthistory.org/palenque/'],
    yaxchilan:['Smarthistory · Yaxchilán structures 33 and 40','https://smarthistory.org/yaxchilan-lintels/']
  });
  const townGap=units('gap','Lane width',.4,1.8,1,.2,'Move the two ranges apart within the same site.');
  add('Earthen settlements',[
    sliceOpen,units('height','Tower height',2.4,5.6,4,.2,'Raise only the corner towers.'),
    control('count','Houses per range',3,6,4,1,'Subdivide each row within the wall.'),townGap
  ],'courtyard','What is the wall enclosing?',
  'At Aït-Ben-Haddou, Morocco, UNESCO describes a ksar as a grouped settlement of earthen buildings behind walls with towers at the angles. The diagram arranges a few houses on level ground to isolate the collective enclosure. The real settlement rises up a slope and includes other building types.',
  'Close the front wall and find the gateway. Choose Plan to follow the perimeter. Reopen the front to compare the roof levels inside.',[
    ['ksar','Ksar enclosure','A continuous wall surrounds several houses. Towers mark the turns, so the outside can read as one mass even though the interior is divided.',
     'Keep the gate side open until you can count the separate roofs on both sides of the lane.','A tower on one private house does not describe a ksar. The site, street network and collective perimeter matter.',
     'Use Aït-Ben-Haddou as a spatial reference for a compact earthen settlement. Keep one shared outer perimeter and distinguish the grouped buildings inside.',
     'Trace the perimeter in plan and the path from the main gate through a lane. Verify that several independent roofs remain visible.','Morocco reinforced village corners earthen walls']
  ]);
  add('Earthen settlements',[
    control('height','Tallest storey count',5,8,7,1,'Raise the stack while keeping the neighboring differences.'),
    control('count','Towers per range',3,5,4,1,'Pack more slender tower houses into the same row.'),
    townGap,units('depth','House depth',2.2,3.4,2.8,.2,'Extend the ranges away from the lane.')
  ],'shibam','How does the whole block rise?',
  'Shibam in Yemen has tightly grouped multi-storey tower houses built of sun-dried brick. UNESCO identifies the layout and skyline together as attributes of the town. The sample uses only two rows and omits the surrounding city wall, valley and irrigation context.',
  'Choose Plan to find the two narrow rows. Hold their footprints and raise Tallest storey count. Then widen the lane and compare how much of a rear wall is visible.',[
    ['shibam','Shibam tower houses','Repeating narrow, tall earthen volumes creates a high skyline across a compact block. Small changes of height preserve individual house outlines.',
     'Look for the thin breaks between neighboring stacks and the pale roof edges.','A single tall brown tower misses the dense urban arrangement. The display is an abstract block study.',
     'Study a cluster of Shibam tower houses. Preserve the tight plots and narrow lanes while varying the height of neighboring earthen stacks.',
     'Compare the plan and skyline. Check that the narrow gaps remain visible and each stack can be read separately.','Yemen mud brick tower city Shibam']
  ]);
  add('Earthen settlements',[
    units('project','Timber projection',.1,1.3,.7,.1,'Slide the ends farther out from the wall.'),
    control('tiers','Timber rows',3,7,5,1,'Repeat the short projections at more levels.'),
    units('height','Wall height',3,5.4,4,.2,'Raise the wall and the attached towers.'),
    control('count','Vertical divisions',7,11,9,2,'Subdivide the front between its three larger masses.')
  ],'djenne toron earth','What are the sticks for?',
  'Djenné’s Great Mosque in Mali has a rhythmic earthen elevation with three minarets. Projecting palm timbers called toron provide footholds for masons during work on earthen surfaces. UNESCO documents their maintenance role. This fragment simplifies the engaged supports and omits the hall behind.',
  'Use Front and then Side. Change Timber projection and compare the shadow lengths. Count the projecting groups separately from the vertical earthwork.',[
    ['toron','Djenné toron','Groups of projecting timbers punctuate a tall earthen face. Their repeated positions relate to access for maintenance and make the depth visible in shadow.',
     'Inspect how several small poles project from each vertical mass.','Toron and exposed roof-beam ends occur in different assemblies. Do not infer the role of a timber solely from its end grain.',
     'Study an earthen façade at Djenné using its documented pattern of projecting toron. Keep the primary profile and distinguish short clusters from larger buttresses.',
     'Compare front and oblique views. Check the relationship of each cluster to the earthen face against the source.','Mali Sahel mud mosque projecting palm wood maintenance']
  ]);
  add('Earthen settlements',[
    choice('cut','Near wall',['Keep','Remove'],1,'Open the lower room and the near side of the tower.'),
    units('height','Tower rise',2.2,5.2,3.8,.2,'Raise the vent band above the roof.'),
    units('width','Shaft width',1.6,3.2,2.4,.2,'Move the shaft walls and the roof opening together.'),
    control('count','Slots per side',2,5,3,1,'Divide each exposed vent face.')
  ],'badgir persia','Where does the tower connect?',
  'Iranica describes bādgīrs as towers that channel air through high vents toward rooms below. Designs vary from one-direction intakes to divided shafts. Yazd’s skyline offers examples. This four-sided diagram shows partitions in teal and leaves the lower end open to one room. It makes no prediction of airflow direction or temperature.',
  'Close the wall and count the vent faces. Remove it again and trace the divided shaft to the lower room. Compare a change in height with a change in vent spacing.',[
    ['badgir','Bādgīr windcatcher','Openings high above the roof connect to vertical channels. The tower becomes an air path to a room below instead of an isolated rooftop ornament.',
     'In Front view follow the teal partition down through the roof line.','A vented silhouette cannot establish cooling. Air movement depends on weather, pressure, openings and the whole building.',
     'Use a documented Yazd windcatcher as a reference. Keep the lower chamber and show the channels from the vent band through a roof opening.',
     'Inspect a cut section for uninterrupted paths between the high vents and lower room. Label airflow assumptions separately.','Persian wind tower air shaft Yazd badgir']
  ]);
  add('Building forms in the Americas',[
    control('levels','Room levels',2,4,3,1,'Stack an additional set-back range.'),
    units('gap','Terrace depth',1,1.8,1.4,.2,'Increase the exposed roof between successive walls.'),
    units('width','Range width',6,10,8,.5,'Stretch the block without changing the ladders.'),
    control('bays','Visible beam ends',6,14,10,2,'Repeat the row of vigas beneath each roof.')
  ],'taos pueblo','How can the lower roof become a route?',
  'The National Park Service describes earlier roof-entry arrangements at Taos Pueblo in New Mexico. Ladders led to roof openings and timber vigas supported earth-covered roofs. The dark squares here mark openings. This massing study focuses on the historical access pattern. Taos Pueblo remains a living community.',
  'Use Side to find the set-back from one level to the next. Choose Plan and trace the ladder landings and dark roof markers. Compare the spatial arrangement with the Pueblo Revival façade study.',[
    ['pueblo-terrace','Terraced room blocks at Taos','Each higher wall steps back, exposing a strip of the roof below. Ladders turn those horizontal surfaces into a sequence of accessible levels.',
     'Trace one ladder to the roof in front of the next wall.','This is a schematic historical arrangement. It does not show present-day access or the use of particular buildings.',
     'Show the historic relationship of stacked adobe rooms, roof terraces and ladder access at Taos. Keep the stepped massing and omit undocumented interiors.',
     'Trace the accessible roof surfaces in section and mark the roof openings in plan. Check the historical period against the source.','Pueblo terraces adobe ladders stacked roof access'],
  ]);
  add('Building forms in the Americas',[
    control('spread','Fractional taper',0,.44,.24,.04,'A value of 0.24 makes the top opening 24 percent narrower than the bottom.'),
    units('width','Threshold width',1.8,4,3,.2,'Move the jamb feet apart.'),
    units('height','Lintel height',3,6,4.6,.2,'Raise the head without changing the width ratio.'),
    control('count','Stone courses',4,10,7,1,'Subdivide the wall without changing the opening outline.')
  ],'inka','Which part of the opening narrows?',
  'Inka doorways, windows and niches can use a vertical trapezoid, with a threshold wider than the head. This example leaves the top horizontal and inclines the jambs. It omits the inward batter of the overall wall and simplifies the distinctive fitted stonework.',
  'Choose Front and set Fractional taper to zero. Set as Before and raise it to 0.24. Check which corners move and whether the lintel stays horizontal.',[
    ['inka-door','Inka trapezoidal opening','Straight sides lean toward each other under a level lintel. The narrower top gives the opening a strong upright outline.',
     'Compare the width at the threshold with the width directly under the lintel.','Similar shapes occur elsewhere. A taper alone cannot identify Inka work or predict structural performance.',
     'Shape a stone doorway with the inward-tapering jambs of a documented Inka example. Keep the threshold width, height and horizontal lintel fixed.',
     'Measure both widths and compare the jamb slopes. Inspect the opening through the wall depth.','Inca trapezoid doorway tapered stone jambs']
  ]);
  add('Building forms in the Americas',[
    control('levels','Platform levels',2,6,4,1,'Stack a new pair of faces above the previous one.'),
    units('step','Step inward',.3,.6,.5,.05,'Reduce each upper tier on all sides.'),
    control('slope','Sloping share',.3,.7,.5,.05,'At 0.5 the sloping and vertical portions occupy equal heights.'),
    units('width','Lowest width',8,10,9,.5,'Widen the entire platform without changing the inward step.')
  ],'talud tablero','Which part of a stepped platform tilts?',
  'At Teotihuacan a talud is an inclined apron and a tablero is the upright panel above it. The two appear on platforms as well as monumental pyramids. Here the repeated units omit stairways and sculptural relief so the wall profile stays visible.',
  'Use Front to read the horizontal bands, then Corner to identify which band slopes. Increase Sloping share at a fixed level count and compare the vertical panel height.',[
    ['talud-tablero','Talud-tablero','Each sloping face meets a framed upright panel above it. Repeating that pair makes a stepped profile with two distinct slopes per level.',
     'Find the red inset panel, then trace the inclined surface immediately below.','A stack of shrinking rectangular terraces alone omits the sloping apron. The display does not reproduce an individual monument.',
     'Use the talud-tablero profile of a documented Teotihuacan platform. Preserve the base footprint and show the incline below each upright panel.',
     'Check a side section at two levels and verify the sequence of slope, panel and setback.','Mesoamerican stepped pyramid platform Teotihuacan']
  ]);
  add('Building forms in the Americas',[
    units('height','Comb height',.8,3,2,.2,'Raise the thin crest without lifting the chamber.'),
    control('count','Comb openings',3,9,5,2,'Change the subdivision of the upper screen.'),
    units('depth','Chamber depth',2.4,5,3.6,.2,'Move the front wall away from the back.')
  ],'palenque yaxchilan','What rises above the enclosed room?',
  'Smarthistory identifies roof combs above Maya buildings at Palenque and Yaxchilán. A comb can carry sculptural work and extend the profile above the roof. The open grid here deliberately omits sculpture and inscriptions to isolate the narrow upper mass.',
  'Compare Front with Side before and after increasing Comb height. Locate the line where the enclosed room ends and the high crest begins.',[
    ['roof-comb','Maya roof comb','A tall narrow crest rises above the chamber roof. It can add considerable height to the front elevation without adding a full upper room.',
     'Use Side to compare the shallow crest with the broad chamber below.','The perforation pattern is illustrative. Actual reliefs and inscriptions need a site-specific source.',
     'Study a Maya roof comb above a low masonry enclosure. Preserve the chamber height and keep the upper crest thin in profile.',
     'Compare the roof and crest heights in both elevations. Verify there is no invented upper room or unsourced inscription.','Maya crest roof screen Palenque']
  ]);

  Object.assign(g.sources,{
    trulli:['UNESCO · The trulli of Alberobello','https://whc.unesco.org/en/list/787/'],
    jetties:['Historic England · Frame glossary (PDF)','https://historicengland.org.uk/content/docs/research/historic-england-archaeological-recording-manual-2018#page=78'],
    jettyCase:['Historic England · Paycocke’s, Coggeshall','https://historicengland.org.uk/listing/the-list/list-entry/1337597'],
    stave:['UNESCO · Urnes Stave Church','https://whc.unesco.org/en/list/58/'],
    staveSection:['Carleton College · Timber construction diagram (PDF)','https://architecturalstudies.bjarman.sites.carleton.edu/wp-content/uploads/2020/09/BAT_Chapter8.pdf#page=6'],
    bryggen:['UNESCO · Bryggen wharf, Bergen','https://whc.unesco.org/en/list/59/'],
    canalTypes:['Grachtenmuseum · Amsterdam canal façades','https://grachten.museum/en/architecture/'],
    canalAtlas:['UNESCO Urban Heritage Atlas · Amsterdam canal ring','https://whc.unesco.org/en/urban-heritage-atlas/amsterdam/'],
    canalArchive:['Amsterdam City Archives · View on the Herengracht','https://www.amsterdam.nl/stadsarchief/view-herengracht']
  });
  add('European roof and timber forms',[
    control('count','Roof cells',1,3,2,1,'Join another rectangular room with its own cone.'),
    units('rise','Cone rise',1.6,3.8,2.8,.2,'Stretch the roof without changing the white wall height.'),
    control('steps','Stone bands',8,20,14,2,'Subdivide each cone into more projecting courses.'),
    units('height','Wall height',2.4,4,3,.2,'Raise the start of each stone roof.')
  ],'trulli','Where does the roof change from square to round?',
  'At Alberobello in Puglia, UNESCO describes whitewashed trulli with corbelled dry-stone roofs, often conical above rectangular rooms. Repeated rings here show the outside profile. The actual transition, internal overlapping stones and weathering layer are more complex.',
  'Choose Plan to compare the floor outline with the circular roof bases. Add a cell at the same roof rise. Check whether the original cone changes size.',[
    ['trullo','Trullo and clustered cones','A conical roof rises above each low masonry cell. A row of rooms can produce a cluster of separate peaks.',
     'Compare the repeated white wall sections with the dark circular courses.','The model does not reconstruct the dry-stone core or its support at the corners. A smooth cone would lose the stepped surface.',
     'Study a cluster of trulli at Alberobello. Keep the low rectangular rooms and give each its own corbelled conical roof profile.',
     'Compare the outlines in plan and elevation. Verify that the stone courses shrink toward individual pinnacles.','Puglia Italian conical dry stone homes trulli']
  ]);
  add('European roof and timber forms',[
    units('project','Jetty depth',.12,.84,.48,.06,'Extend each upper floor beyond the one below.'),
    control('floors','Storeys',2,3,3,1,'Repeat the projection at another floor.'),
    units('width','Frontage',6,9,7.5,.5,'Stretch the timber frame across the street.'),
    control('count','Posts',4,7,5,1,'Subdivide the frontage and its exposed joist ends.')
  ],'jetties jettyCase','How does the upper wall get beyond the lower one?',
  'Historic England defines a jetty as an upper storey projecting on beams or joists beyond the face below. Paycocke’s at Coggeshall provides a documented timber example. Here only the street side projects. The posts and exposed timber ends are simplified.',
  'Stand at Side. Increase Jetty depth and compare the position of each upper wall with the one below. Use Front to see how much of that change a flat view conceals.',[
    ['jetty','Jettied timber storey','Each upper floor carries its front wall farther out than the level below. The wall steps forward together with the floor.',
     'Look below the projecting wall for the joist ends.','A projecting bay window or a canopy can also shade a façade. A jetty carries the upper storey line forward.',
     'Project the upper timber-framed storey over the street. Keep the rear wall and ground frontage fixed and expose the joist ends.',
     'Inspect a side section and measure the offset of every upper wall. Check that the supporting timber extends with it.','medieval overhang upper floor projection']
  ]);
  add('European roof and timber forms',[
    choice('reveal','Outer enclosure',['Keep','Lift off'],1,'Expose the sills and tall interior posts.'),
    control('count','Staves per side',3,7,5,1,'Subdivide the nave length using paired upright posts.'),
    units('width','Outer width',5,9,7,.5,'Widen the nave and the lower side passages.'),
    units('rise','Raised nave',1.2,3,2,.2,'Raise the high roof above the side roofs.')
  ],'stave staveSection','What is a stave in the building?',
  'In the Norwegian stave tradition tall upright timbers rise from a supporting framework. Urnes provides a documented example with surviving interior staves. This open cross-section isolates a raised central roof and lower side ranges. It abbreviates the frame and omits the carved portal and chancel.',
  'Lift off the enclosure, then use Front and Side. Trace one tall post from the low beam to the central roof frame. Restore the enclosure to find which roof it supports.',[
    ['stave','Raised-nave stave frame','Tall wooden posts carry the central frame above lower side roofs. The same uprights read inside as two rows along the nave.',
     'Follow the cylindrical staves up from the rectangular timber grid.','A wooden cladding pattern cannot establish a stave structure. Surviving churches have different plans and additions.',
     'Use a documented Norwegian raised-nave stave frame as a reference. Keep the low sill grid, high central posts and distinct aisle roofs visible in a cutaway.',
     'Compare plan and section. Track the inner supports to the higher roof and separate them from the outer wall posts.','Norway Urnes church timber poles stave construction']
  ]);
  add('European roof and timber forms',[
    control('count','Ranges',3,5,4,1,'Add narrow gabled fronts along the same quay length.'),
    units('gap','Passage width',.12,.6,.36,.06,'Take space from the buildings to widen the gaps.'),
    units('depth','Range depth',4,8,7,.5,'Stretch the blocks inland.'),
    units('rise','Gable rise',.9,2.3,1.5,.2,'Raise only the ridges above the wall heads.')
  ],'bryggen','What runs back from the quay?',
  'Bryggen in Bergen preserves narrow rows of wooden buildings facing the harbor. UNESCO highlights the passages between these rows and the persistence of the plan through rebuilding. This small waterfront diagram shortens the ranges to show the relationship to the quay.',
  'Use Front and note the colored gables. Now choose Plan and follow the gaps inland. Widen Passage width while keeping the quay length fixed.',[
    ['bryggen','Bryggen wharf ranges','Narrow gables line the waterfront while the buildings run deep inland. Small gaps between fronts open into long passages.',
     'Use Plan and trace one gap from the blue quay edge to the back.','Rows of colorful houses occur in many ports. The deep ranges and passages matter as much as the palette.',
     'Study the narrow timber wharf ranges of Bergen’s Bryggen. Keep a fixed waterfront and carry the gaps between gables inland.',
     'Check the number of gabled fronts and confirm the passage direction in plan. Compare with the historic property layout.','Hanseatic warehouses Norway waterfront timber merchant']
  ]);
  add('Amsterdam street fronts',[
    units('width','Plot width',3.2,5.6,4.4,.2,'Stretch the house across the canal frontage.'),
    units('depth','Plot depth',4.5,8,6,.5,'Extend the house behind its decorated gable.'),
    control('bays','Front bays',2,4,3,1,'Space the windows across the same width.'),
    control('floors','Storeys',2,3,3,1,'Add a storey below the top edge.')
  ],'canalTypes canalAtlas canalArchive','When is the gable separate from the roof?',
  'The Amsterdam Canal Museum distinguishes stepped, neck and bell gables from façades finished with a horizontal cornice. UNESCO notes that later changes frequently altered fronts while older structures survived behind them. Here a separate masonry screen expresses the skyline. The cornice example conceals a lower pitch.',
  'Use Front to read the edge, then Side to separate the street-facing screen from the roof. Increase Plot depth while checking the front outline.',[
    ['crow-step','Crow-stepped gable','Horizontal ledges climb toward a narrow top. The stair-like edge replaces a smooth sloping outline at the street.',
     'Count the pale caps rising on either side of the upper window.','A stepped parapet can occur away from a pitched roof. Inspect what lies behind the front before describing the whole roof.',
     'Give a narrow canal house a crow-stepped street gable. Keep the main window grid and the pitched roof behind it.',
     'Verify equal step levels on both sides and inspect the roof against the higher street screen.','Amsterdam Dutch stepped gable trapgevel'],
    ['neck-gable','Neck gable','A narrow upright center rises above two broad shoulders. Small side ornaments soften the change without removing the square turn.',
     'Find the right angles where the upper neck meets the shoulders.','Decorative scrolls can hide the corner. Trace the underlying masonry outline separately.',
     'Use a rectangular neck above both shoulders of the canal façade. Preserve the upper opening and distinguish the scrolls from the masonry.',
     'Trace both vertical neck edges and verify the horizontal shoulders remain readable.','Amsterdam halsgevel Dutch house'],
    ['bell-gable','Bell gable','The side profile flows from a broad base toward a narrow top. Rounded transitions create a bell-like outline around the attic.',
     'Compare the continuous pale side curves with the sharp neck-gable shoulders.','Curved decorative bands can sit on a straight wall. Check the actual outer silhouette.',
     'Form a bell gable with rounded shoulders over the same canal-house frontage. Retain the attic window and narrow top.',
     'Inspect the outline against the sky. Verify the shoulder curves continue into the upper edge on both sides.','Dutch klokgevel curved canal gable'],
    ['cornice-front','Cornice façade','A projecting horizontal cap ends the front at one level. A low roof behind it becomes less prominent from the street.',
     'Use Side to find the shallow pitched roof beyond the horizontal ledge.','A level silhouette does not prove a flat roof. Street height and viewing distance affect how much roof remains visible.',
     'Finish the canal house with a strong straight cornice across the frontage. Keep the lower window grid and set the roof back from the ledge.',
     'Compare the street elevation with the roof view. Verify a continuous horizontal cap and a separate roof behind.','lijstgevel Dutch straight parapet cornice']
  ],[[0,3,'Stepped or horizontal skyline?','Keep the window grid fixed and compare the upper edge.'],[1,2,'Neck or bell?','Look at the upper shoulder corners.']]);

  Object.assign(g.sources,{
    stairTypes:['buildingSMART · Stair flight, winder and landing types','https://standards.buildingsmart.org/IFC/RELEASE/IFC4_2/FINAL/HTML/schema/ifcsharedbldgelements/lexical/ifcstairtypeenum.htm'],
    stairPlans:['Sheffield Hallam University · Illustrated stair types, figure 28 (PDF)','https://teaching.shu.ac.uk/ds/housing/hnc/year_1/course_material/housing_construction_and_property_management/HCPM101_00.pdf#page=63'],
    stairFork:['Ahsanullah University of Science and Technology · Classification of stairs (PDF)','https://www.aust.edu/lab_manuals/CE/CE%20200.pdf#page=71'],
    rampTypes:['buildingSMART · Types of ramp','https://standards.buildingsmart.org/IFC/DEV/IFC4_3/HTML/lexical/IfcRampTypeEnum.html'],
    rampGuggenheim:['Guggenheim Museum · Teaching with the rotunda and ramp (PDF)','https://www.guggenheim.org/wp-content/uploads/2016/10/guggenheim-education-architecture-teacher-resource-final.pdf#page=9']
  });
  const stairRise=units('rise','Level change',3.2,6,4.8,.2,'Lift the finish above the teal start without lengthening the path.'),
    stairWidth=units('width','Flight width',1.2,2.2,1.8,.1,'Widen the treads and associated landings.'),
    straightControls=[
      control('steps','Steps per route',12,22,18,2,'Count from the teal start to either upper exit. More steps divide the same rise.'),
      stairRise,stairWidth,
      choice('rails','Rail line',['Hidden','Shown'],1,'Hide the outer rail to trace the step edges from Plan.')
    ];
  add('Stairs and landings',straightControls,'stairTypes stairPlans','Does the climb pause at the corner?',
  'Each flight is an uninterrupted series of steps. A landing is a level platform between flights. Winders are tapered steps that continue to climb through the turn. The models share an overall rise. Their colored rails are visual guides. Dimensions, landings and clearances are illustrative and cannot establish suitability for construction.',
  'Start at teal in Plan view. Find every gold area and rotate to Side to see its height. Compare the two right-angle stairs with the same step count and the rail hidden.',[
    ['straight-stair','Straight flight','One run links both levels without a turn. Its direction is clear from the bottom, but the entire run needs space along one axis.',
     'Use Front and follow the uninterrupted diagonal from teal to gold.','A stair that looks straight in plan can include a level landing partway up. Check the profile before specifying one flight.',
     'Connect the lower and upper marks with one straight flight. Keep both floor heights and the available run.',
     'Count the risers and check that all treads face the same direction with no intermediate platform.','straight stairs single run steps riser tread'],
    ['quarter-stair','Quarter-turn landing','A flat square redirects the route by a right angle. In this example you can turn before you start climbing again.',
     'Find the gold square between the two runs and check that its corners share one height.','An L-shaped path alone leaves the corner unresolved. Winders can fill exactly the same footprint.',
     'Turn the stair through 90 degrees on a flat intermediate landing. Preserve the entrance, exit and total change in level.',
     'Check the two flight directions from above. Verify the whole landing lies at one elevation.','L shaped staircase flat corner two runs'],
    ['winder-stair','Winder turn','Wedge-shaped treads use the corner to gain height. The inside of each wedge is much shorter than the outside.',
     'Hide the rail and trace the fan of four gold and brown wedges. Orbit to see the rise through the turn.','Moving the walking line nearer the center changes the available tread depth. This exaggerated fan comes to a point for clarity.',
     'Replace the flat quarter landing with a fan of turning steps. Keep the L footprint, total riser count and floor heights.',
     'Check that height increases around the turn and that the outer edge of each wedge is deeper than the inner edge.','kite winder corner fan stairs winders']
  ],[[0,1,'Straight or around a corner?','Trace the first and last flight axes in Plan.'],[1,2,'Level turn or climbing turn?','Compare the height through the gold corner.']]);
  add('Stairs and landings',straightControls,'stairTypes stairPlans','What occupies the space between returning flights?',
  'A dogleg and an open-well stair can both make a half-turn. The second leaves a visible gap between the parallel runs. A third option splits the reversal into two quarter-turns, so another flight takes the place of part of the long landing. All three arrive facing back toward the approach.',
  'Hide the rail, look down and compare the distance between the long flights. Then use Front to distinguish a single level crossing from a short stepped flight across the back.',[
    ['dogleg-stair','Dogleg stair','The climb doubles back directly beside itself. One rear landing connects two adjacent parallel runs.',
     'In Plan, look for a common dividing line between the two flights.','Two opposite directions do not guarantee a compact dogleg. A gap between them creates a well.',
     'Fold the stair back on itself with adjacent parallel flights. Preserve the total rise and a level rear landing.',
     'Confirm the runs share a central boundary in plan and reverse direction exactly once.','dog leg half turn U shaped compact stair'],
    ['well-stair','Open-well stair','Moving the return flight away from the first leaves a vertical opening. The landing must now cross both flights and the gap.',
     'Find the uncovered floor between the two runs and trace the longer gold landing at the back.','An opening offers a possible sightline between levels. Walls, screens and upper floors can still block it.',
     'Separate the returning flights around an open stairwell. Keep their widths, rise and shared half-turn landing.',
     'Inspect the well from above and check the landing spans it at one end only.','open newel stairs central gap U staircase'],
    ['two-quarter-stair','Two quarter-turns','A third flight climbs across the back between two square landings. The stair reverses direction in two separate turns.',
     'Count the straight runs and find the short one between gold corners.','The same U outline can contain a single long landing. Plan and elevation together distinguish the two paths.',
     'Divide the climb into three flights around an open well. Preserve both floor heights and insert a flat square at each right-angle turn.',
     'Trace all three rising runs in sequence. Check that the second landing is higher than the first.','three flights U stair two square landings']
  ],[[0,1,'Do the flights touch?','Inspect the gap between the long edges.'],[1,2,'Cross or climb at the back?','Find the short third flight between the two gold squares.']]);
  add('Stairs and landings',straightControls,'stairTypes stairFork','Which way do the two branches leave the landing?',
  'A single broad approach can separate into two narrower paths. The IFC double-return type sends side flights in opposite directions from the landing. The bifurcated example here instead sends both branches back alongside the central approach. Spell out the outgoing directions because naming conventions vary.',
  'Choose Plan, hide the rail and trace both routes. Then view the stair from the approach and check whether either upper exit comes back toward you.',[
    ['double-return','Double-return stair','One approach splits into left and right climbs. The two upper exits point away from one another.',
     'Trace the T shape from teal to the two upper gold plates.','The term double return is ambiguous across drawings. Check which direction each branch actually climbs.',
     'Show a central stair reaching a shared landing with side flights leaving at right angles. Preserve the central approach and both upper exit heights.',
     'Look straight down and verify the exit axes are parallel to each other, pointing in opposite directions.','T staircase grand hall split left and right flights'],
    ['bifurcated-stair','Bifurcated return stair','A wide landing gathers one central ascent and feeds two flanking runs. Both branches rise back toward the starting side.',
     'In Plan, find the two high exits flanking the low entrance.','A fork in a staircase describes route choice. It does not establish how many independent paths exist through the rest of the building.',
     'Split a ceremonial stair at a broad landing. Preserve the central entrance and return both narrower flights alongside the lower run.',
     'Trace each branch from the same landing. Confirm both finish above and to either side of the start.','imperial grand staircase palace fork two branches']
  ],[[0,1,'Split sideways or return on both sides?','Track the final direction of each branch.']]);
  add('Curved circulation',[
    control('steps','Surface divisions',14,36,22,2,'Subdivide the route into stair treads or contrasting ramp panels.'),
    stairRise,
    control('angle','Total turn',240,540,360,30,'Move the endpoint around the axis. One full turn is 360 degrees.','°'),
    stairWidth
  ],'stairTypes rampTypes rampGuggenheim','Does the route wind around a post or an opening?',
  'A spiral stair can wind around a central post called a newel. Here “helical” describes the shape of the open-center stair. Both stairs have level treads. A ramp changes height continuously, as in the Guggenheim rotunda in New York. Its illustrated path is a geometry comparison only. It does not reproduce the museum slope or predict accessibility.',
  'Set Total turn to 300 degrees. From above compare the two inner edges. Look from the side to find a series of level treads or a continuous incline. Increase the turn while keeping the rise fixed.',[
    ['spiral-stair','Spiral around a newel','The narrow ends of the treads meet a central post. The outer edge travels farther than the inner edge for the same turn.',
     'Locate the round post and the narrow inner points of successive treads.','A small footprint can hide tiny inner steps or overlap between turns. A drawing needs a profile as well as a circle.',
     'Wrap individual wedge treads around one central newel. Preserve the approach direction and total rise.',
     'Look down for contact at the post. Trace level treads and check where the upper route crosses the lower one.','spiral staircase central pole winding steps'],
    ['helical-stair','Open helical stair','Each step wraps around a central void. The inner edge now traces its own visible curve between levels.',
     'Look through the open center, then follow the inner rail up the flight.','“Spiral” and “helical” often overlap in everyday use. Specify the open center and the presence of individual treads.',
     'Arrange wedge treads around an open circular well. Keep the total rise and turn while leaving the center free of a post.',
     'Check the inner and outer rails follow the rise. Inspect the middle from above and verify that each tread stays level.','floating curved staircase open spiral helix'],
    ['rotunda-ramp','Rotunda ramp','The surface climbs continuously as it curves around an opening. Each panel meets the next at the same height along their common edge.',
     'Use Front to follow the smooth diagonal through the colored panels.','The inner route covers less distance for the same rise. A continuous incline alone says little about its usability.',
     'Replace individual steps with a continuous spiral ramp around the same well. Keep both endpoints and the turn angle.',
     'Follow a radius halfway between the rails. Verify a continuous rise without vertical jumps at the panel joints.','circular walkway museum spiral ramp rotunda']
  ],[[0,1,'Post or open center?','Trace the inner tread edge from Plan.'],[1,2,'Steps or a continuous incline?','Ignore the color changes and inspect the profile.']]);

  Object.assign(g.sources,{
    londonForms:['Greater London Authority · Housing types and site arrangements','https://www.london.gov.uk/publications/optimising-site-capacity'],
    southampton:['Southampton City Council · Continuity and enclosure, 3.1.5 (PDF)','https://www.southampton.gov.uk/media/hk2ibngd/03_continuity_and_enclosure_af.pdf#page=6'],
    blockTypes:['UK National Model Design Code · Block types and plot measurements','https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version'],
    portlandCourt:['University of Oregon · Historic courtyard housing in Portland (PDF)','https://pages.uoregon.edu/pkeyes/StreetcarHousing/Courtyard.pdf#page=1'],
    densityNYC:['NYC Department of City Planning · Different forms at the same floor area ratio (PDF)','https://www.nyc.gov/assets/planning/download/pdf/plans-studies/atlantic-avenue-mixed-use/land-use-density-housing-021323.pdf#page=37'],
    buildingLine:['Wakefield Council · Building lines','https://districtdesigncode.wakefield.gov.uk/part-b-codes-and-guidance/b3-welcoming-places/b32-blocks-and-typologies/b324-building-line/'],
    streetWall:['City of Toronto · Mid-rise streetwall and step-backs, 3.2 (PDF)','https://www.toronto.ca/wp-content/uploads/2025/01/8e11-city-planning-mid-rise-building-design-guidelines.pdf#page=62'],
    towerMass:['City of Toronto · Point towers and slab buildings in Bloor-Yorkville (PDF)','https://www.toronto.ca/wp-content/uploads/2017/08/9709-Toronto-Urban-Design-Guidelines-Bloor-Yorkville-North-Midtown.pdf#page=57']
  });
  const rowBays=control('count','Frontage divisions',4,8,6,2,'Divide the same frontage into more, narrower plots or window pairs.');
  add('Homes along a street',[
    rowBays,
    control('height','Floors',1,4,3,1,'Stack more levels on the same frontage.'),
    units('depth','House depth',1.8,4.2,3,.2,'Extend the buildings into the rear gardens.'),
    units('setback','Front setback',.2,1.8,.8,.2,'Move the row away from the street edge.')
  ],'blockTypes southampton londonForms','How many homes share the same side wall?',
  'Detached houses, pairs and terraces organize side gaps differently on the same frontage. A linear block can keep a similarly long street edge while stacking homes vertically. The models use separate doors and chimneys to show plots, then one shared entrance to suggest a common core. Actual layouts and tenure require other evidence.',
  'Look straight down at the gaps, then count entrances from Front. Increase Frontage divisions with the same overall width. Watch what is left for each building after allowing for the side spaces.',[
    ['detached-row','Detached houses','Each home has open space on both sides. Repeating even a narrow separation uses part of the shared street frontage.',
     'Use Plan and trace daylight between every pair of pitched roofs.','A visible gap above a low link can disguise joined garages or extensions. Check the ground plan too.',
     'Lay out detached homes across the same row of plots. Keep front setbacks aligned and show a clear side space between neighbors.',
     'Count buildings and doors in the front view. Verify a continuous open strip between each pair of side walls.','freestanding houses suburban separate buildings side yards'],
    ['semidetached-row','Semi-detached pairs','Two homes share one party wall. A gap after every second entrance gives the row a paired rhythm.',
     'Find two teal doors under each wide roof and the side gap before the next pair.','A symmetrical front can belong to a single house. The shared boundary and independent entrances matter in this example.',
     'Group the same frontage into pairs of homes sharing one side wall. Preserve the plot count and individual street entries.',
     'Check the number of open gaps from above. Confirm there is a separate approach to each of the two doors in a pair.','semi detached twin homes duplex party wall paired houses'],
    ['housing-terrace','Terrace of houses','Homes meet side to side along the street. Repeated doors, chimneys and gardens let you read the narrow plots under a long roof.',
     'Count the front doors, then look for the matching divisions in the back gardens.','A terrace can have varied roofs or a front altered into shops. A level roofline alone cannot tell you the underlying plots.',
     'Build a continuous terrace of attached row houses. Keep the same plot rhythm and give each house a door and rear garden.',
     'Check for individual street access and no side gaps inside the row. Preserve end walls at both outer edges.','terraced houses townhouses rowhouse attached housing'],
    ['linear-block','Linear apartment block','A shared entrance can serve stacked homes across a long building. The horizontal window bands run across the former plot divisions.',
     'Follow the gold entrance canopy up to the shared roof and compare it with a row of individual doors.','Many linear blocks have several cores or individual ground-floor entrances. The sketch cannot establish unit count.',
     'Combine the street frontage into a long apartment block with shared access. Preserve the established street line and horizontal window rhythm.',
     'Inspect the access sequence from sidewalk to core and check the volume reads as one long building from the roof.','linear flats apartment slab mansion block shared lobby']
  ],[[0,1,'Where do the side gaps fall?','Count how many doors sit between gaps.'],[1,2,'Pairs or a whole row?','Inspect roof breaks and rear plots.'],[2,3,'Many doors or shared access?','Find the entrance rhythm from Front.']]);
  add('Homes along a street',[
    rowBays,
    control('height','Main floors',2,5,3,1,'Lift the outer rows beside the main streets.'),
    control('annex','Mews floors',1,3,2,1,'Vary the height of the smaller buildings facing the inner lane.'),
    units('street','Mews width',.6,2,.8,.2,'Open the inner lane at the expense of the gardens.')
  ],'blockTypes londonForms','Why is there a second street behind the houses?',
  'The UK National Model Design Code shows a mews street crossing the interior of a block. Rear buildings historically included stables. Homes and workspaces can now face the lane. The gold strip in this example marks a smaller route, with gardens separating it from the main rows.',
  'From Plan, trace the inner lane from end to end. Choose Side and lower Mews floors to one. Compare the scale of that route with the parallel outside streets.',[
    ['mews-block','Mews street','A secondary lane reaches the rear buildings directly. Their entrances face inward while the main houses address the outer streets.',
     'Look between the inner red roofs for a narrow route crossing the block.','A narrow dead space between back fences lacks the entrances that give a mews its own street life.',
     'Run a mews through the block behind two main rows of houses. Keep the outer fronts and show smaller buildings addressing the inner lane.',
     'Trace both ends of the lane to the surrounding streets. Check that the rear buildings face the lane and gardens remain between rows.','rear street stables service lane mews housing']
  ]);
  add('Blocks and courts',[
    control('floors','Floors',2,7,4,1,'Raise the enclosing walls while keeping the open area fixed.'),
    units('width','Outer width',7.4,10,9.4,.2,'Move the two side wings apart.'),
    units('depth','Wing depth',1.2,2.2,1.8,.2,'Move the inner faces toward the center of the garden.'),
    choice('cut','View inside',['Whole block','Rear half'],0,'Remove the front half to see the back walls. Restore it before counting openings.')
  ],'blockTypes londonForms portlandCourt','Can you see into the garden from the street?',
  'A perimeter block can form a strong public edge around an interior court. Portland courtyard housing demonstrates another arrangement with an open side facing the street. The corner gaps here are a third design experiment. An opening establishes a possible sightline, while actual access depends on gates, levels and boundaries.',
  'Use Whole block and Plan. Find all the gaps between buildings. Switch to Rear half to compare the garden width with the surrounding height, then restore the front.',[
    ['perimeter-block','Perimeter block','Building along all four edges creates an outside street face and an inside garden face. From the street the garden sits behind the ring.',
     'Look down for the enclosed green center, then switch to Front to see what the street shows.','A continuous street wall can still hide gates and passages. This massing model omits internal access.',
     'Wrap the street edges with outward-facing buildings around a shared garden. Preserve the public street line and an open center.',
     'Check for four built sides from above. Compare a street view with a view into the block and identify any passage separately.','enclosed urban block courtyard ring housing perimeter'],
    ['u-court','Open U-shaped court','Removing one side opens a view between the ends of two parallel wings. The garden becomes part of the approach from the street.',
     'Find the low entrance walls with the green court visible between the taller wings.','A three-sided shape can open toward the rear instead. Name which edge should face the street.',
     'Open one court toward the front street. Preserve the two side wings and back building, with a path running into the garden.',
     'Check the U in plan and the view from the center of the street. Verify there is no full-height wing across the entrance.','U shaped courtyard apartments Portland forecourt garden approach'],
    ['open-corner','Perimeter with corner gaps','Shorter end buildings leave narrow openings around the corners of the garden. Four built edges remain legible even with the gaps.',
     'Use Plan to find the narrow breaks beside the front and back wings.','A gap in the massing might frame a view yet remain fenced. An open corner by itself cannot prove a public route.',
     'Retain four sides around the court but separate the end blocks from the side wings. Preserve the garden and outer street alignment.',
     'Count the corner gaps in plan, check views along each side and distinguish an opening from a walkable path.','broken perimeter block porous courtyard corner slots']
  ],[[0,1,'Closed edge or open approach?','Look between the side wings from Front.'],[0,2,'Joined or separated corners?','Follow the outer edges from Plan.']]);
  add('Street height and depth',[
    control('floors','Floors',4,10,8,1,'Stack the same number of levels at different front positions.'),
    units('inset','Top recess',.6,3,2.4,.2,'Set how far the top face lies behind the red street line.'),
    units('depth','Distance to rear',4.4,6.6,6,.2,'Move the back wall while holding the street line fixed.')
  ],'buildingLine streetWall','Does the building pull back at the ground or higher up?',
  'A building line defines how the front meets the street. An upper step-back can preserve the lower street wall while reducing the apparent height close to the curb. Toronto illustrates this in its mid-rise design guidance. Here the rear plane stays fixed and the colored line marks the same front datum. Recessing floors changes their area.',
  'Choose Side and keep Top recess fixed. Compare the strip of land in front with the ledges above. Read the list of floor positions under the model and trace each change in profile.',[
    ['building-setback','Ground-level setback','Every floor starts behind the same line. Space opens between the sidewalk and the entire front wall.',
     'Find the red line and the strip of lawn before the entrance.','A deeper front garden also changes where a door meets the sidewalk. The diagram does not reserve a particular use for that space.',
     'Set the whole front behind the established street line. Preserve the rear wall, floor count and vertical alignment of the new face.',
     'Check that every floor has the same recess. Look for an uncovered strip at ground level.','building line setback front yard recessed building'],
    ['floor-stepback','Upper-floor step-back','The lower front stays against the street while the upper floors recede. The result is a distinct shoulder where the wall moves back.',
     'In Side view, follow the front edge to the single horizontal step halfway up.','A step visible in elevation may disappear from a nearby street view. Observer position and street width matter.',
     'Hold the lower street wall in place and recess the upper floors together. Preserve the roof height and the rear plane.',
     'Inspect a section for one change in the front plane. Check that the ground edge remains at the street line.','upper floor setback streetwall shoulder ledge'],
    ['terraced-front','Terraced upper floors','Each successive floor starts slightly farther back. The same total recess is distributed over a series of smaller ledges.',
     'Use Side to count the changes in the stepped profile.','A thin ledge does not automatically make a usable terrace. This diagram omits circulation, edge details and landscaping.',
     'Distribute the upper recess evenly across the floor stack. Preserve the base line, top recess, floor count and rear wall.',
     'Compare the first and last floor fronts and verify each intermediate step uses the same horizontal change.','wedding cake stepped massing rooftop terraces']
  ],[[0,1,'Space at the sidewalk or above?','Inspect the red line and first ledge.'],[1,2,'One shoulder or many ledges?','Compare the paths between identical ground and roof edges.']]);
  add('Tower and base',[
    control('floors','Floors above base',5,12,9,1,'Add equal floor plates above the podium.'),
    control('base','Base floors',1,4,3,1,'Raise the broad podium beneath the upper volume.'),
    control('area','Area per upper floor',8,24,18,2,'Resize the upper floor while preserving its shape.',' squares'),
    units('setback','Tower recess',.4,2.4,1.4,.2,'Push the upper volume back from the front of the podium.')
  ],'towerMass londonForms','Can equally large floors make very different skylines?',
  'Toronto’s Bloor-Yorkville guidance distinguishes compact point towers and longer slabs above a street-scale podium. For a controlled comparison, these two models use the same upper floor area and count. The slab redistributes that area along the street. The shadow is one directional light on a small plot, without nearby buildings or seasonal sun analysis.',
  'Keep Area per upper floor fixed. Use Plan and compare the width and depth above the common base. Then inspect Front and Side while varying Sun angle. Look for the orientation that hides the difference.',[
    ['point-tower','Point tower on a podium','The upper floors gather into a compact plan over a wider base. More of the podium remains visible to either side from the street.',
     'Compare the square upper roof with the much larger rectangle below.','A compact plan does not guarantee a slender silhouette. The ratio between overall height and apparent width still matters.',
     'Raise a compact point tower above a street-scale podium. Keep the floor area per level, floor count and setback at the chosen values.',
     'Compare upper width and depth from Plan. Check the base projects beyond the tower and read back the area above it.','point block high rise podium tower compact floor plate'],
    ['slab-tower','Slab tower on a podium','Stretching the same upper floor area parallel to the street creates a broad face and a narrow end. The silhouette changes sharply around the corner.',
     'Compare Front with Side before changing the floor area.','A broad front in one view can hide a shallow depth. A single elevation cannot establish the total floor area or shadow duration.',
     'Stretch the tower plate parallel to the main street. Keep the same per-floor area, number of floors and podium as the point-tower comparison.',
     'Multiply the plan dimensions within rounding tolerance and compare both silhouettes from matching camera positions.','slab high rise long thin tower broad face podium']
  ],[[0,1,'Same floor area, different skyline?','Compare the upper volumes from Front and Side.']]);
  const countFloors=control('floors','Floors',3,10,6,1,'Stack more levels on the same 80-square-unit site.'),
    aspect=control('aspect','Width ÷ depth',.9,1.7,1.2,.1,'Stretch the plate sideways while preserving its area.');
  const densityNote='The gridded site contains 80 square units. For this diagram, coverage is ground footprint divided by site area. Floor area ratio (FAR), also called plot ratio, is total floor area divided by site area. Each floor has the same plate and counts in full. Model dimensions and rounded readings illustrate the relationship without applying local planning rules.';
  add('Site coverage and area',[
    countFloors,control('area','Ground footprint',8,48,32,2,'Change ground area and all identical floors above it.',' squares'),aspect
  ],'densityNYC blockTypes','How much space is stacked on the same patch of ground?',densityNote,
  'Set Ground footprint to 20, then move from four to eight floors. Read the coverage and FAR below the camera controls. Change Width ÷ depth without changing either area.',[
    ['floor-area-ratio','Floor area ratio','Stacking extra floors over a fixed footprint increases the total floor area on the site. The area covered on the ground stays the same.',
     'Watch the grid around the building as the floor count rises.','Floor area ratio leaves out how the volume is arranged, how much is usable and how many people occupy it.',
     'Illustrate increasing floor area ratio on one fixed site. Hold the footprint and plan proportions while changing only the number of identical floors.',
     'Divide total floor area by 80. For a 20-square footprint, four floors give FAR 1 and eight give FAR 2, both at 25% coverage.','FAR floor space index density plot ratio stacked floor area']
  ]);
  add('Site coverage and area',[
    countFloors,control('total','All floors together',48,144,96,8,'Redistribute this total equally among the floors.',' squares'),aspect
  ],'densityNYC blockTypes','How much ground is left when total floor area stays fixed?',densityNote,
  'Set All floors together to 96. Compare three, six and eight floors. From Plan, count the newly visible grid cells as the building gets taller. The total and FAR stay fixed.',[
    ['plot-coverage','Plot coverage at fixed area','Dividing the same total among more identical floors makes each floor smaller. Ground previously occupied by the building becomes visible around it.',
     'Watch the percentage under the model change while the total floor area stays fixed.','More uncovered land may mean narrow strips on all sides. Area alone cannot establish the usefulness of the open space.',
     'Compare a low wide volume and a taller narrow one with the same total floor area. Preserve the site dimensions, plan ratio and center.',
     'Use 96 squares on the 80-square site. Three floors cover 40% and six cover 20%. Both should read FAR 1.2.','site lot coverage footprint same density open ground']
  ]);
  g.pairs.push(['floor-area-ratio','plot-coverage','Fixed footprint or fixed total?','Adjust Floors and inspect what changes on the ground.']);
})();
