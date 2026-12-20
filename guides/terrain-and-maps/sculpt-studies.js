{
 const nps='https://www.nps.gov/',nsidc='https://nsidc.org/learn/cryosphere-glossary/'
 Object.assign(sources,{
  volcanoForms:['National Park Service · Volcanic landforms',nps+'subjects/geology/volcanic-landforms.htm'],
  volcanicDebris:['National Park Service · Lava and volcanic deposits',nps+'subjects/volcanoes/lava-flows-and-other-volcanic-deposits.htm'],
  shields:['National Park Service · Shield volcanoes',nps+'articles/000/shield-volcanoes.htm'],
  summit:['National Park Service · Volcano anatomy',nps+'subjects/volcanoes/anatomy-of-a-volcano.htm'],
  maars:['National Park Service · Maars and tuff rings',nps+'articles/000/maars-and-tuff-rings.htm'],
  impactShapes:['NASA · Impact craters and their shapes','https://www.nasa.gov/solar-system/asteroid-day-and-impact-craters/'],
  craterExamples:['NASA ARES · Crater comparisons','https://ares.jsc.nasa.gov/engagement/activities/resources/crater-comparisons/instructional-guide.pdf#page=8'],
  overprint:['NASA · Overlapping crater ages','https://science.nasa.gov/photojournal/the-super-position/'],
  windShapes:['National Park Service · Wind-shaped landforms',nps+'articles/aeolian.htm'],
  duneWinds:['National Park Service · Atmospheric controls on dune formation',nps+'articles/linking-dune-formation-with-atmospheric-processes.htm'],
  whiteSands:['National Park Service · Vegetation and dune orientation at White Sands','https://irma.nps.gov/DataStore/FileSource/Get/2260027?filename=CHDN_WHSA_Veg-classification-map_508.pdf#page=20'],
  dunePark:['USGS · Geology of Great Sand Dunes','https://www.usgs.gov/geology-and-ecology-of-national-parks/geology-great-sand-dunes-national-park'],
  iceBowls:['National Park Service · Tarns',nps+'articles/tarns.htm'],
  glacialCuts:['National Park Service · Glacial valleys at Glacier National Park',nps+'glac/learn/nature/geologicformations.htm'],
  glacierForms:['National Park Service · Glacial geology',nps+'glac/learn/nature/glacial-geology.htm'],
  moraineEnds:['National Park Service · Former glacier margins',nps+'features/romo/feat0001/GlcBasics.html'],
  iceSide:['National Park Service · Lateral and medial moraines',nps+'articles/lateralmedialmoraines.htm'],
  tunnelRidge:['NSIDC · Esker',nsidc+'esker'],
  iceMound:['NSIDC · Drumlin',nsidc+'drumlin'],
  kettleLake:['National Park Service · Kettle ponds at Cape Cod',nps+'caco/learn/nature/lakes-and-ponds.htm'],
  karstTerrain:['National Park Service · Dissolving bedrock',nps+'subjects/caves/karst-landscapes.htm'],
  residualHill:['National Park Service · Rock formations and erosion',nps+'subjects/rockformations/about.htm'],
  tableLand:['National Park Service · Plateaus and mesas',nps+'subjects/nnlandmarks/plateaus-and-mesas.htm'],
  fanSediment:['USGS · Alluvial fans','https://pubs.usgs.gov/of/2004/1007/fans.html'],
  bajadas:['National Park Service · Alluvial fans at Paackûvuhuk',nps+'places/paackuvuhuk.htm'],
  fluvial:['National Park Service · River landforms',nps+'subjects/geology/fluvial-landforms.htm'],
  riverBend:['National Park Service · Meandering streams',nps+'articles/meandering-stream.htm'],
  riverBraid:['National Park Service · Braided streams',nps+'articles/braided-stream.htm'],
  strath:['USGS · Stream terraces','https://pubs.usgs.gov/of/2004/1007/terraces.html'],
  islandGaps:['USGS · Barrier islands and tidal inlets','https://www.usgs.gov/educational-resources/fragile-fringe-barrier-islands-part-and-protection-wetlands'],
  shoreDeposits:['National Park Service · Sandy coasts',nps+'articles/sandy-coast-landforms.htm'],
  marineSediment:['National Park Service · Coastal sediment deposition',nps+'teachers/classrooms/sediment-deposition-at-sea.htm']
 })
 const view=['view','Oblique view (%)',0,100,5,85,'Use zero for a map viewed straight down. A higher setting lifts the near face of each ridge in the picture.']
 const plan=[...view];plan[5]=0
 const rise=(v,a=2,b=58)=>['rise','Height added',a,b,1,v,'Set the relief in hundredths of one synthetic height unit. Shading also depends on local slope.']
 const cut=(v,a=3,b=42)=>['cut','Depth removed',a,b,1,v,'Lower the center by this many hundredths of one synthetic height unit.']
 const radius=(v,a=12,b=84)=>['radius','Radius (cells)',a,b,1,v,'Set the underlying footprint in grid cells. Surface irregularity can move its edges.']
 const rough=['rough','Flank irregularity (%)',0,95,5,25,'Vary the radius with the existing ground texture. The center stays put.']
 const mouth=['mouth','Rim radius (%)',10,72,1,29,'Measure the summit opening as a fraction of the full outer radius.']
 const geology='The controls describe a drawn profile in a fictional heightfield. They do not predict eruption behavior.'
 fieldChapter('sculpt','Volcano silhouettes',[
  {
   mode:'shield',term:'Shield volcano profile',links:'shields volcanoForms',
   question:'How do I make a huge volcano that looks low from far away?',
   why:'Fluid lava can spread well beyond a vent before solidifying. Repeated flows build long, gentle flanks with a broad crown.',
   limit:'Relief alone can hide the difference in footprint. Compare the width at the same camera scale and check that the flanks have room to reach the plain.',
   controls:[radius(81,26,110),rise(27),rough,view],reference:'strato',before:{radius:48,rise:47},labels:['Steep cone','Low shield'],
   cue:'Trace the shoulder outward to where it meets the plain. The shield occupies much more of the horizon.',
   note:'The National Park Service contrasts broad shields with composite volcanoes. A smooth radial taper and a shallow summit depression give this map its outline. '+geology,
   experiment:'Pin the broad shield. Narrow its radius while keeping the height fixed. Compare the new gradient against the original outer flank.',
   request:'Build a low shield volcano with long gentle slopes. Preserve the surrounding plain and camera scale. Check the relief against the full footprint from above and from the side.',
   verify:'Plot one diameter. Confirm the outer flank tapers smoothly and the terrain outside the chosen footprint is unchanged.'
  },
  {
   mode:'strato',term:'Stratovolcano profile',links:'volcanoForms volcanicDebris shields',
   question:'How do I give a mountain a steep volcanic summit and a long tapering foot?',
   why:'A composite volcano can pile successive layers of lava and fragmental material around a vent. Concentrating the rise near the center gives it a strong peak over a wider base.',
   limit:'Many eruptions, erosion and partial collapse can reshape the cone. The small radial grooves here suggest worn flanks without routing actual runoff.',
   controls:[rise(54,10,69),radius(68),rough,view],reference:'shield',labels:['Rounded crown','Tapered summit'],
   cue:'Follow one groove down the flank. The steep upper section gives way to a shallower apron near the plain.',
   note:'NPS describes stratovolcanoes as composite volcanic structures. Both examples share a nominal radius and rise so the change of profile is easier to see. '+geology,
   experiment:'Lower Height added and toggle between overhead and oblique views. Check if the steep inner cone still reads clearly.',
   request:'Shape a composite volcano around one vent. Keep the existing plain, add shallow radial grooves and verify that the upper flanks steepen toward the summit.',
   verify:'Compare average slopes on two concentric annuli. The inner annulus should be steeper than the outer one before any playability smoothing.'
  },
  {
   mode:'cinder',term:'Cinder cone rim',links:'volcanoForms volcanicDebris summit',
   question:'How do I keep a small volcanic cone from looking like a pointed hill?',
   why:'Loose volcanic fragments pile around a vent. Sloping the debris away from a raised ring makes a steep outer face and an inward-facing crater wall.',
   limit:'A real vent can be breached on one side. This example keeps the rim closed and fixes the crater floor relative to its crest.',
   controls:[mouth,radius(42),rise(38),rough,view],reference:'strato',labels:['Single summit','Ring of cinders'],
   cue:'Look for two crests along a diameter and a hollow between them. The surrounding plain is the same.',
   note:'NPS describes cinder cones built from fragments around a vent. The straight outer slope and rounded inner wall isolate a common silhouette. '+geology,
   experiment:'Expand the rim radius at fixed footprint and height. Notice how much less room is left for the outer slope.',
   request:'Add a compact cinder cone with a bowl inside a continuous raised rim. Preserve the base footprint. Verify both cross sections through the summit.',
   verify:'A line through the vent should climb to a crest, drop inside the opening and rise again before descending to the plain.'
  },
  {
   mode:'dome',term:'Lava dome',links:'volcanoForms volcanicDebris',
   question:'How do I suggest thick lava piled up near its source?',
   why:'Very viscous lava can accumulate close to the vent. A bulky rounded top with a steep outer edge reads as a short mass of rock rather than a long flow.',
   limit:'A rounded hill alone cannot reveal how it formed. Add the vent or surrounding crater if the volcanic setting matters.',
   controls:[radius(36),rise(39),rough,view],reference:'shield',labels:['Spreading flows','Compact dome'],
   cue:'Watch how quickly the lit shoulder turns into a dark, steep outer wall.',
   note:'The NPS description of viscous lava motivates this shape. A fractional power sharpens the edge of a rounded cap, and surface noise breaks the symmetry. '+geology,
   experiment:'Compare the two profiles at one radius. Then widen the dome until the steep edge becomes the main remaining clue.',
   request:'Build a blunt lava dome around the existing vent. Keep a rounded crown and abrupt outer shoulder. Check that the dome remains distinct from the host crater wall.',
   verify:'Sample the radial profile. Check that the steepest slopes lie near the dome margin and no abrupt step occurs outside the footprint.'
  },
  {
   mode:'maar',term:'Maar crater',links:'maars volcanoForms',
   question:'How do I make a volcanic opening that cuts below the surrounding plain?',
   why:'Explosive contact between magma and shallow water can excavate a broad depression. A low ring around that cut leaves most of the relief below the old surface.',
   limit:'Some maars fill with water and the view then hides much of the excavation. This view keeps the bowl dry. Other processes can leave a similar circle.',
   controls:[cut(24,5,32),radius(48),rise(7,1,22),rough,view],reference:'cinder',before:{mouth:32,rise:30},labels:['Cone above ground','Excavated maar'],
   cue:'Compare the center to the undisturbed plain beyond the rim. It now lies below the old ground.',
   note:'The NPS distinguishes a maar by the crater floor below the pre-eruption surface. A low bell-shaped ring is added around a parabolic cut. '+geology,
   experiment:'Pin a shallow excavation and deepen the cut without changing the ring. Switch to an overhead view to see the full rim.',
   request:'Carve a broad maar into the plain and add a low ejecta rim. Preserve distant elevations. Verify the center sits below the original surface.',
   verify:'Difference the result against the starting DEM. Expect a negative interior, a thin positive annulus and negligible change well outside.'
  },
  {
   mode:'collapse',term:'Caldera collapse',links:'summit volcanoForms',
   question:'How can I give a volcano a broad sunken summit with steep walls?',
   why:'A roof can subside as magma leaves the space beneath it. Lowering a broad summit block keeps the old flanks and leaves an enclosing scarp.',
   limit:'Many calderas have irregular or nested faults, resurgent domes and lakes. One flat block is a simple way to read the subsidence.',
   controls:[['mouth','Collapse radius (%)',12,78,1,46,'Widen the dropped block relative to the radius of the host volcano.'],cut(26),radius(72),rise(46),rough,view],
   before:{mouth:11,cut:4},labels:['Small summit opening','Broad collapsed block'],
   cue:'Trace the wall around the lowered floor and compare the unbroken exterior flank.',
   note:'NPS describes the role of collapse in caldera formation. Here the floor follows a low-frequency ground texture below the rim elevation. '+geology,
   experiment:'Hold the outer radius still while widening the collapsed roof. Check which part of the old cone survives.',
   request:'Lower a large summit block to create a caldera. Keep the existing volcano outside the collapse edge. Verify the floor is enclosed before adding a lake.',
   verify:'Compare pre- and post-collapse profiles beyond the rim. Then use a spill-point test before selecting a water level.'
  }
 ])
 const craterRadius=radius(53,16,69),rim=['rim','Rim height',1,21,1,9,'Raise a narrow ring by this many hundredths of a height unit.']
 const peak=['peak','Central uplift',0,42,1,25,'Add this height in hundredths at the center. Keep the outer rim unchanged.']
 fieldChapter('sculpt','Impact craters',[
  {
   mode:'impact',term:'Simple impact crater',links:'impactShapes craterExamples',
   question:'How do I make an impact read as a bowl with ejected material around it?',
   why:'An impact excavates a cavity and displaces material around it. A rounded depression surrounded by a narrow raised rim makes the cross section legible.',
   limit:'The height stamp replaces detail inside its radius. Impact speed, material strength and gravity determine real dimensions and are absent from this model.',
   controls:[rim,craterRadius,cut(22),['peak','Central uplift',0,35,1,0,'Leave at zero for a simple bowl. Raise it to compare a peak inside the cavity.'],view],
   before:{rim:0},labels:['Bare depression','Raised crater rim'],
   cue:'Look beyond the dark bowl for a bright narrow lip where the ground rises above the surrounding plain.',
   note:'NASA contrasts simple bowl-like impacts with more complex structures. Here a parabolic excavation and a bell-shaped rim are combined before blending back to the original surface.',
   experiment:'Reduce the rim to its minimum and raise it slowly. Watch the near edge in the oblique view and the ring from overhead.',
   request:'Stamp a simple bowl-shaped impact into the existing moon surface. Preserve distant features and a narrow raised rim. Check the profile through its center.',
   verify:'Sample the floor, rim and untouched ground. Confirm the floor lies lowest and the rim rises on both sides of the bowl.'
  },
  {
   mode:'impact',term:'Central peak crater',links:'impactShapes craterExamples',
   question:'Why do some large craters have a mountain in the middle?',
   why:'In a complex impact, rock beneath the cavity can rebound and rise above the floor. A central peak surrounded by lower ground preserves the outer crater as a separate feature.',
   limit:'Complex craters can have terraces or peak rings. The radius at which a central peak develops varies with gravity and target material.',
   controls:[peak,craterRadius,cut(29),rim,view],before:{peak:0},labels:['Unbroken bowl','Central uplift'],
   cue:'Follow a line through the new peak. A lower annulus still separates it from the surrounding rim.',
   note:'NASA attributes central peaks to uplift during crater modification. The synthetic mound here is a smooth radial addition. It does not simulate shock, collapse or melting.',
   experiment:'Pin the empty bowl at zero uplift. Raise the center until it stands out while staying below the rim.',
   request:'Give the existing impact a central peak. Preserve the outer rim, depth away from the peak and distant terrain. Check for a low ring around the uplift.',
   verify:'Compare equal-radius profiles with and without uplift. Confirm the peak changes the central samples and leaves the far rim almost identical.'
  },
  {
   mode:'impact',term:'Crater superposition',links:'overprint impactShapes',
   question:'How do I show which of two overlapping impacts happened later?',
   why:'A later impact can cut through and replace part of an older rim. Reversing the same two operations changes which arc survives at their intersection.',
   limit:'Erosion, lava infill or a glancing overlap can obscure the sequence. Relative order alone gives no absolute age.',
   controls:[['reverse','Stamp small crater first',0,1,1,0,'At one, the large crater replaces the smaller rim. At zero, the small crater crosses the large rim.'],['offset','Center spacing (cells)',14,112,1,52,'Move the smaller crater east while holding the larger one fixed.'],craterRadius,cut(25),rim,['peak','Primary uplift',0,36,1,12,'Add relief only at the center of the large cavity.'],view],
   before:{reverse:1},labels:['Large impact later','Small impact later'],
   cue:'Find the broken rim where the two bowls meet. Switch the order and track which rim is now continuous.',
   note:'NASA uses intersecting rims to infer crater order. These two stamps sample the surface present at their centers and replace the old floor in sequence. Neither stamp conserves mass.',
   experiment:'Switch the order at close spacing. Then separate the centers until the affected footprints no longer touch and try both orders again.',
   request:'Apply intersecting crater stamps in age order, oldest first. Keep centers and radii fixed. Reverse the order in a debug view and compare rim continuity.',
   verify:'With overlap, order must change intersection heights. With ample separation, reversing the operations should yield identical maps.'
  }
 ])
 const direction=['angle','Downwind bearing (°)',0,355,5,90,'Indicate where sand travels. Zero points north and 90 points to the right in plan view.']
 const bow=['bend','Arm sweep (%)',5,180,5,115,'Increase the distance between the arms and the middle in the direction of transport.']
 const wandering=['bend','Crest wandering (%)',0,145,5,70,'Offset successive ridges by a smooth fraction of their spacing.']
 const pitch=['pitch','Crest spacing (cells)',8,62,1,25,'Set the horizontal distance across successive crests before bending them.']
 const crescent=[bow,direction,radius(19,8,33),rise(20,5,35),plan]
 const wind='These are geometric sand surfaces. They hold dune locations constant and omit wind feedback, moving sediment and migration.'
 fieldChapter('sculpt','Reading sand dunes',[
  {
   mode:'barchan',term:'Barchan dunes',links:'windShapes whiteSands',
   question:'How do I make separated crescents of sand point with the wind?',
   why:'An isolated sand body can form a crescent when wind usually transports sand one way. The thinner wings advance farther downwind than the thick middle.',
   limit:'A continuous sand supply can join crescents into ridges. Repeating isolated shapes across an unbroken sheet of sand suggests the wrong setting.',
   controls:crescent,before:{bend:0},labels:['Straight short crests','Downwind horns'],
   cue:'At 90° the right side is downwind. Find the two narrow tips projecting right from each broad central ridge.',
   note:'NPS distinguishes isolated barchans on a limited sand supply from connected ridges. A steeper lee side and downwind curvature create this outline. '+wind,
   experiment:'Pin the straight crests at low Arm sweep. Curl them, then set the bearing to 180° and check where both horns end up.',
   request:'Place scattered barchan dunes on an exposed plain. Preserve the seed and gaps between dunes. Aim their horns downwind and verify the slip faces in profile.',
   verify:'For isolated dunes, project each horn and center onto the transport direction. Each horn should project farther downwind than the center.'
  },
  {
   mode:'parabolic',term:'Parabolic dunes',links:'whiteSands duneWinds windShapes',
   question:'Why do some curved dunes point the opposite way in the same wind?',
   why:'Vegetation can hold the arms in place while exposed sand in the middle moves forward. That leaves arms trailing upwind behind a downwind nose.',
   limit:'The shape suggests a difference in mobility. It cannot tell you the exact plant cover or weather history that held the arms in place.',
   controls:crescent,reference:'barchan',labels:['Barchan horns lead','Parabolic arms trail'],
   cue:'With sand moving to the right, compare the tips against the center of the very same dune.',
   note:'The White Sands vegetation report describes opposite arm directions in partly stabilized parabolic dunes and mobile barchans. Only the sign of the curvature changes here. '+wind,
   experiment:'Compare the two maps at 90°. Rotate the transport direction and check that the nose still leads the arms in the new view.',
   request:'Give the partially stabilized dunes trailing arms and a mobile downwind nose. Preserve the wind bearing and dune centers. Verify them against nearby barchans.',
   verify:'Check the sign of the along-wind arm offset. It should reverse relative to the mobile crescents under the same transport vector.'
  },
  {
   mode:'transverse',term:'Transverse dune ridges',links:'windShapes dunePark',
   question:'How do I make a sea of sand read as long waves across the wind?',
   why:'With ample sand and a strong transport direction, crests can join into ridges across that direction. A gradual approach and short lee slope give each wave a front and back.',
   limit:'The same repeating spacing across an entire desert quickly looks artificial. Add variation at a larger scale and check that ridges still run mostly across transport.',
   controls:[pitch,direction,wandering,rise(19,3,33),plan],before:{pitch:48,bend:0},labels:['Widely spaced ridges','Wandering transverse crests'],
   cue:'At the default bearing the crests run roughly top to bottom. Look for the steep shaded side facing right.',
   note:'NPS associates crescentic and transverse forms with a limited range of wind directions. The crest location in the repeating ramp is an illustrative artistic choice. '+wind,
   experiment:'Pin straight bands, halve their spacing and turn up wandering. Check that the wind still crosses most crests.',
   request:'Generate continuous transverse sand ridges across a prevailing wind. Preserve the ground scale and a steeper lee side. Check spacing and orientation in the overhead map.',
   verify:'On a section along the transport vector, compare the lengths of the rising and falling slopes. The lee side should occupy less distance.'
  },
  {
   mode:'linear',term:'Linear dune ridges',links:'windShapes dunePark',
   question:'How do I make long sand corridors that run along the transport axis?',
   why:'A changing wind regime can build elongated ridges with sand moving along their length. Sampling the landscape across that axis creates long corridors between ridges.',
   limit:'The axis is an input here. Deriving it from wind statistics and sand availability is a separate problem. A ridge alone cannot identify one prevailing wind.',
   controls:[['angle','Long axis (°)',0,175,5,90,'Orient the ridges clockwise from north. An axis repeats after half a turn.'],pitch,wandering,rise(19,3,33),plan],reference:'transverse',
   labels:['Across the bearing','Along the bearing'],
   cue:'Trace a corridor from left to right. At the same bearing the transverse crests used to block that direction.',
   note:'Linear dunes can reflect winds from multiple directions. The model rotates a repeating profile by a quarter turn and gives it two similar flanks. '+wind,
   experiment:'Rotate the long axis to 45° and reduce crest wandering. Compare the direction of the longest uninterrupted valley to the angle control.',
   request:'Orient long linear dunes along a specified transport axis. Preserve average spacing and relief. Compare a top-down travel route along and across the ridges.',
   verify:'With zero wandering, a section along the axis should encounter far fewer crests than a section perpendicular to it.'
  },
  {
   mode:'star',term:'Star dunes',links:'windShapes dunePark',
   question:'How do I suggest a wind regime that changes direction over the year?',
   why:'Sand can build upward around a central high point with several radiating ridges. That shape helps distinguish a complex wind regime from a field of parallel crests.',
   limit:'Arm count cannot be read as a count of wind directions. The model deliberately simplifies asymmetry, merging dunes and secondary slip faces.',
   controls:[['arms','Radiating arms',3,8,1,4,'Add ridges around every center. Their initial bearings differ between dunes.'],['curve','Arm twist',0,125,5,45,'Bend the arm crests progressively with distance from the center.'],radius(24,12,43),rise(31,8,49),plan],
   reference:'barchan',before:{angle:90,bend:110},labels:['One transport direction','Radiating ridges'],
   cue:'Look for branching crests that all climb toward a common peak. Their bearings vary from dune to dune.',
   note:'USGS describes changing avalanche-face orientations on star dunes. Angular ridges taper outward from a central mound here. '+wind,
   experiment:'Try three straight arms and pin the map. Add two arms and twist them while keeping every center fixed.',
   request:'Place star dunes with several winding arms converging on high centers. Preserve the existing dune locations. Check that each readable crest climbs toward its own peak.',
   verify:'Test one isolated mound. Count maxima on a ring near the center and confirm the requested arm count while changing twist.'
  }
 ])
 const iceRadius=radius(48,26,68),iceCut=cut(34,28,47)
 const ridgeWidth=['width','Ridge width (cells)',2,13,1,5,'Set the falloff distance on either side of the ridge crest.']
 const blockCount=['count','Ice blocks',3,90,1,29,'Add depressions in a fixed order so the old sites stay in place.']
 const iceLimit='Real relief depends on the earlier landscape and ice motion. The synthetic section here isolates one visible clue.'
 fieldChapter('sculpt','Glacial valleys and lakes',[
  {
   mode:'cirque',term:'Glacial cirque',links:'glacialCuts glacierForms iceBowls',
   question:'How do I give a glacial valley a scoop-shaped head?',
   why:'Ice can excavate a hollow high in the mountains. A steep back wall, rounded floor and lower opening toward the valley make it read as the head of a glacier.',
   limit:'A circular hole with equally high walls can read as a crater. Keep a lower opening and inspect the transition into the downstream valley.',
   controls:[iceRadius,iceCut,view],before:{cut:7},labels:['Shallow headwater hollow','Overdeepened cirque'],
   cue:'Look into the steep bowl and follow its low side toward the foreground. The lip sits above the bowl floor.',
   note:'NPS identifies cirques as basins excavated by alpine glaciers. The headwall and outlet shape are specified separately in this surface. '+iceLimit,
   experiment:'Narrow the bowl while holding depth steady. Compare headwall steepness and how the outlet meets the trough.',
   request:'Sculpt a cirque at the head of the valley. Keep a steep enclosing headwall and a low downstream lip. Verify the outlet connects to the established valley.',
   verify:'Take sections across and down the valley. Check the floor lies below the lip and that a saddle leads toward the valley mouth.'
  },
  {
   mode:'tarn',term:'Tarn lake',links:'iceBowls glacialCuts',
   question:'How can I put a small mountain lake inside a glacial bowl without flooding the whole valley?',
   why:'The bottom of a cirque can sit below its outlet. Starting at the floor and filling only connected low cells creates a lake bounded by the surrounding rock or debris.',
   limit:'This fill stops at an estimated spill height. It has no rainfall, leakage or sediment budget, so it cannot tell you whether the lake persists.',
   controls:[['level','Fill toward spill (%)',0,100,5,85,'Use the difference between the deepest sample and the escape saddle as the available depth.'],iceRadius,iceCut,view],
   reference:'cirque',labels:['Empty cirque','Water in the bowl'],
   cue:'Check where blue water ends against the lip. Lower parts of the distant valley stay dry.',
   note:'NPS describes tarns occupying glacial cirques, sometimes impounded by moraines. A priority flood finds an escape path here. Its highest original sample sets the upper limit for a connected lake.',
   experiment:'Pin the empty bowl at zero fill. Slowly approach full capacity and watch the shoreline widen toward the spill saddle.',
   request:'Fill only the connected cirque below its outlet to create a tarn. Preserve the valley downstream. Check the shoreline against the first escape saddle.',
   verify:'Confirm all wet cells are reachable from the bowl floor below the water plane and none reach the map boundary. At zero fill the dry terrain must be identical.'
  },
  {
   mode:'hanging',term:'Hanging valley',links:'glacialCuts glacierForms',
   question:'How do I create a plausible ledge for a waterfall where two valleys meet?',
   why:'A larger glacier can deepen its trunk valley more than a smaller tributary deepens its own. The side valley then ends high on the trunk wall.',
   limit:'A drop alone does not supply a waterfall. Route real runoff from the side valley before drawing water and verify there is a path over the lip.',
   controls:[['step','Tributary step',0,48,1,25,'Raise the tributary floor above the trunk in hundredths of one synthetic height unit.'],radius(20,8,39),view],
   before:{step:0},labels:['Similar floor heights','Tributary above trunk'],
   cue:'Follow the valley coming from the right until it reaches the main trough. Look for the sudden change in floor height.',
   note:'Glacier National Park describes tributaries perched over more deeply eroded trunk valleys. Here a shallower channel cuts partway into a pre-existing U-shaped trough. '+iceLimit,
   experiment:'Pin a zero step and raise it slowly. Watch how much of the main wall remains at the confluence.',
   request:'Cut a tributary valley into the right flank of a larger glacial trough. Preserve the trunk floor. Check the elevation drop at the junction and the upstream drainage.',
   verify:'Compare sections near both valley axes. Increasing the step should raise the tributary immediately before the junction while leaving the trunk center unchanged.'
  },
  {
   mode:'kettle',term:'Kettle ponds',links:'kettleLake',
   question:'How do I scatter irregular ponds across a formerly glaciated plain?',
   why:'Buried blocks of stranded ice can leave depressions as they melt. Intersecting those hollows with a water table fills the deepest pockets first.',
   limit:'Each depression gets the same water table in this example. Real lakes can have different groundwater connections, basin shapes and seasonal levels.',
   controls:[['level','Water table',19,41,1,33,'Show a common water level in hundredths of a height unit. Lower hollows fill first.'],blockCount,radius(12,4,24),cut(15,4,28),plan],
   before:{level:13},labels:['Dry ice-block hollows','Ponds at one water table'],
   cue:'Follow the shoreline of two nearby ponds. An intervening low saddle can disappear entirely as the water rises.',
   note:'Cape Cod National Seashore describes ponds left by melting ice blocks and connected to groundwater. Here overlapping bowl stamps create a range of depths before the plane clips the terrain.',
   experiment:'Pin a low water table. Raise it without changing block count. Look for dry pits, isolated ponds and merged pools.',
   request:'Stamp scattered depressions into an outwash plain and fill them against a shared water table. Preserve the locations. Check pond merging as the level rises.',
   verify:'Measure total wet area at increasing water levels with a fixed seed. It must never shrink, although the number of separate ponds can decrease.'
  }
 ])
 fieldChapter('sculpt','Ridges left by ice',[
  {
   mode:'lateral',term:'Lateral moraines',links:'iceSide moraineEnds',
   question:'How can I show where the sides of an old glacier used to run?',
   why:'Rock and sediment carried along glacier edges can remain as ridges after melting. Following each valley margin with a narrow crest preserves the outline of the former ice.',
   limit:'Perfectly symmetric ridges can look engineered. The two sides of a real glacier can receive different debris and survive erosion unevenly.',
   controls:[['radius','Margin offset (cells)',8,39,1,20,'Measure each former margin outward from the winding centerline.'],ridgeWidth,rise(17,2,30),view],
   before:{rise:0},labels:['Bare trough','Ridges along its sides'],
   cue:'Trace the paired crests along the edges of the trough. Their separation follows the former glacier width.',
   note:'NPS distinguishes debris along a glacier edge from a medial ridge at a tributary junction. The two lateral ridges here follow one centerline. '+iceLimit,
   experiment:'Narrow the margin offset and pin the result. Move the ridges apart without flattening the central trough.',
   request:'Add lateral moraines along both former glacier margins. Preserve the valley axis. Inspect cross sections for two narrow crests and a lower central corridor.',
   verify:'Subtract the original trough from the new terrain. Two bands should follow the curved valley with peak offsets close to the requested distance.'
  },
  {
   mode:'terminal',term:'Terminal moraine',links:'moraineEnds glacierForms',
   question:'How do I mark the farthest advance of a valley glacier?',
   why:'Debris left at the outermost former glacier front can form a curved ridge across the valley. Its orientation helps separate a terminal moraine from side ridges.',
   limit:'A similar ridge farther up-valley may mark a pause during retreat. Its position relative to the other deposits matters when interpreting the former ice limit.',
   controls:[['limit','Ice front row',36,145,1,112,'Move the center of the arc down-valley in grid rows from the top.'],ridgeWidth,rise(19,3,38),view],
   before:{rise:0},labels:['Open valley floor','Curved end ridge'],
   cue:'Trace the arc across the valley. Its middle bows toward the foreground while both ends turn up-valley.',
   note:'NPS discusses moraines as records of former ice margins. This ridge is placed at an assumed maximum extent. A real mapped ridge needs corroborating evidence to establish its age.',
   experiment:'Move the ice front down the valley while keeping width and height steady. Compare the ridge orientation with the lateral moraine example.',
   request:'Shape a terminal moraine across the modeled maximum ice front. Preserve the trunk valley outside the arc. Verify the ridge bows down-valley and joins the margins.',
   verify:'Difference the output against the open trough. The added band should peak at the chosen center row and bend upstream on both sides.'
  },
  {
   mode:'esker',term:'Esker ridge',links:'tunnelRidge',
   question:'How can a winding feature look like a stream on the map but stand above the plain?',
   why:'Sediment deposited by meltwater in an ice tunnel can remain after the ice disappears. The old channel fill becomes a narrow winding ridge.',
   limit:'A meandering line by itself looks like a river. Check its cross section and avoid painting a continuous water surface along the crest.',
   controls:[['bend','Path winding (%)',0,165,5,100,'Increase lateral displacement of the former tunnel while holding its width fixed.'],ridgeWidth,rise(19,2,36),view],
   before:{rise:-12},labels:['Incised channel','Raised tunnel sediment'],
   cue:'Follow the same bends in both images. Notice how the light and shadow swap sides when a cut becomes a ridge.',
   note:'NSIDC describes long, winding deposits from channels within or beneath glaciers. Here the same curve is either subtracted from the plain or added as positive relief.',
   experiment:'Set winding near zero to inspect a straight cross section. Then bend the ridge and inspect it from above.',
   request:'Make the old meltwater route a raised esker. Preserve the existing curve and surrounding plain. Check that cross sections rise toward the centerline.',
   verify:'Subtract the undisturbed surface at several bends. The maximum added height should fall on the path rather than beside it.'
  },
  {
   mode:'drumlin',term:'Drumlin field',links:'iceMound',
   question:'How can a whole field of hills suggest the direction that ice once moved?',
   why:'Elongated glacial hills often align with former ice flow. Repeating a common axis across many separate mounds makes the regional pattern visible at a glance.',
   limit:'The streamlined shapes do not uniquely establish their origin or the exact flow direction. This construction gives each mound a deliberately tapered end.',
   controls:[['length','Length to width',1,7,.25,4,'Stretch every mound along the flow axis without changing its minor radius.'],['angle','Alignment (°)',0,355,5,40,'Rotate the long axes clockwise from north. The tapered end points along this direction.'],['count','Mounds',5,88,1,45,'Place more hills using a fixed order and seed.'],radius(6,3,11),rise(14,3,26),plan],
   before:{length:1},labels:['Rounded mounds','Aligned drumlins'],
   cue:'Read the field as a whole. Separate hills point along the same diagonal even where their heights overlap.',
   note:'NSIDC describes drumlins as elongated glacial mounds. Here each is an asymmetric elliptical height function. Alignment and elongation are independent so the effect of each can be isolated.',
   experiment:'Set the length to width ratio to one. Raise it to five and rotate the axis. Notice when a common direction becomes easy to read.',
   request:'Align a field of tapered drumlins with the former ice-flow axis. Preserve mound centers and the existing plain. Verify their major axes across several seeds.',
   verify:'Inspect isolated mounds. Measure the long and short diameters at the footprint and compare their ratio and compass orientation to the controls.'
  }
 ])
 const fanArc=['arc','Fan opening (°)',28,152,2,100,'Measure the full angle of the deposit at the canyon mouth.']
 const fanReach=['radius','Fan reach (cells)',35,135,1,112,'Measure the distance from the canyon mouth to the edge of the deposit.']
 fieldChapter('sculpt','Basins and mountain fronts',[
  {
   mode:'karst',term:'Karst sinkhole field',links:'karstTerrain',
   question:'How do I make a landscape pocked with closed hollows instead of branching streams?',
   why:'Water dissolving soluble rock can enlarge fractures and cavities. Local subsidence or collapse can leave sinkholes, so some surface drainage ends inside a depression.',
   limit:'A pattern of pits alone cannot locate a cave system. This heightfield has no underground passages or roof thickness. Treat the pits as surface features.',
   controls:[['count','Depressions',2,130,1,43,'Place more hollows in the same seeded order. Overlapping cuts accumulate.'],radius(15,4,36),cut(27,4,41),['power','Wall profile',.5,3,.25,1.25,'A lower power broadens the deep floor and steepens the outer edge. A higher one concentrates depth near the center.'],view],
   before:{count:0},labels:['Unbroken plain','Closed sinkholes'],
   cue:'Find pits that have no connecting surface channel. Look where nearby hollows merge into a larger depression.',
   note:'NPS describes sinkholes and underground drainage in karst. The depressions here are seeded radial cuts. Their placement and depth are illustrative and cannot support site assessment.',
   experiment:'Pin a sparse field. Increase the count at constant radius. Check which depressions keep individual rims and which join.',
   request:'Carve a field of closed karst depressions into soluble terrain. Preserve selected outlets for subsurface drainage. Check that the normal river fill pass leaves those depressions intact.',
   verify:'Compare the raw and conditioned heightfields at marked sinks. Their floor elevations should survive, and surface flow should stop or transfer at the selected outlets.'
  },
  {
   mode:'mesa',term:'Mesa and caprock',links:'tableLand residualHill',
   question:'How do I turn a rounded hill into a broad table with a steep rim?',
   why:'A resistant cap can outlast the surrounding weaker rock. Holding the top nearly level while concentrating the drop around its edge makes an isolated mesa stand out.',
   limit:'A sharp heightfield can suggest a steep cliff but cannot represent an overhang. Use separate geometry if players can walk beneath a ledge.',
   controls:[['wall','Wall run (cells)',2,32,1,5,'Spread the main height drop over this horizontal distance. A lower value makes a steeper cliff.'],radius(47,12,66),['rag','Edge variation',0,98,2,56,'Displace the edge with broad ground texture measured in grid cells.'],rise(41),view],
   before:{wall:27,rag:10},labels:['Rounded outer slopes','Steep table edge'],
   cue:'Look for a continuous high platform, an abrupt dark rim and a shorter sloping apron at its foot.',
   note:'NPS identifies broad flat tops and steep sides as clues to a mesa. An irregular footprint, a narrow main drop and a wider low skirt approximate differential erosion on this synthetic plain.',
   experiment:'Set edge variation to zero. Pin a wide wall and shorten its run while keeping the platform radius fixed. Restore the irregular edge.',
   request:'Raise an isolated caprock mesa with a broad walkable top and steep rim. Preserve the surrounding plain. Check slope limits on the top and the planned access route.',
   verify:'Take several radial profiles. Confirm the top remains gently sloped, most relief is near the edge and the foot eases into undisturbed ground.'
  },
  {
   mode:'fan',term:'Alluvial fan',links:'fanSediment bajadas',
   question:'What should happen where a narrow canyon opens onto a broad dry plain?',
   why:'A confined stream can spread and deposit sediment as it leaves the canyon. A gently sloping wedge widens away from a single apex at the mountain front.',
   limit:'A dry fan can contain abandoned and active channels. These shallow grooves suggest distributaries but do not simulate floods, avulsions or deposition through time.',
   controls:[fanArc,fanReach,rise(31,8,42),view],before:{rise:0},labels:['Canyon mouth','Fan of sediment'],
   cue:'Start at the notch in the mountain front and trace the radial grooves as the deposit widens and drops toward the plain.',
   note:'USGS describes fans at mountain fronts. This model tapers a cone sector away from one outlet. Small radial cuts break up the surface without modeling transported sediment volume.',
   experiment:'Pin a narrow deposit. Widen the fan at fixed reach, then lower the relief to test how faint a fan remains visible.',
   request:'Spread an alluvial fan from the canyon mouth across the dry plain. Preserve the mountain front. Verify that the high narrow apex leads outward to a low broad toe.',
   verify:'Compare height differences along rays from the apex. The added deposit should approach zero at the outer edge and outside the opening angle.'
  },
  {
   mode:'apron',term:'Bajada',links:'bajadas fanSediment',
   question:'How do I connect neighboring sediment fans into one sloping mountain apron?',
   why:'Where fans from adjacent drainages overlap, their deposits can form a continuous slope called a bajada. Multiple canyon outlets remain visible above one joined apron.',
   limit:'Here the higher fan surface wins at an overlap. This avoids stacking artificial peaks but cannot reproduce buried layers or the volume of sediment supplied by each drainage.',
   controls:[['gap','Outlet spacing (cells)',17,100,1,55,'Separate the three canyon mouths while preserving the middle one.'],fanArc,fanReach,rise(28,8,42),view],
   before:{gap:85,arc:47},labels:['Separated fans','Joined bajada'],
   cue:'Trace a line sideways across the lower fans. Gaps of undisturbed plain close before the three canyon mouths merge.',
   note:'The NPS description of Paackûvuhuk identifies bajadas where mountain-front fans merge. Each outlet builds a separate sector here and their upper envelope gives one surface.',
   experiment:'Widen the gap until plain shows through. Pin that view and increase only the fan opening to join the deposits again.',
   request:'Merge neighboring alluvial fans into a continuous bajada. Preserve several canyon mouths and the common mountain front. Check for artificial peaks at the joins.',
   verify:'Sample a line across the middle of the apron. It should stay above the original plain where the fans overlap and never exceed the highest contributing fan.'
  }
 ])
 const channel=['channel','Channel half-width',3,17,1,9,'Set the horizontal distance in cells from the river center to the bank transition.']
 const bend=['bend','Bend amplitude (cells)',4,54,1,32,'Move the main meander farther to either side of the valley center.']
 const bank=['width','Deposit width (cells)',2,12,1,5,'Control the distance over which sediment rises around each bank.']
 const riverNote='The channel is a designed curve. Its water surface falls toward the bottom of the map without a fluid or sediment simulation.'
 fieldChapter('sculpt','River channels and floodplains',[
  {
   mode:'bars',term:'Point bars',links:'riverBend fluvial',
   question:'Which side of a river bend should have the low sandy shelf?',
   why:'Deposition typically builds a point bar on the inside of a meander while the outer bank retreats. Alternating the shelf from side to side reinforces the winding channel.',
   limit:'An inside bend does not guarantee a bar at every water level. This model uses the dominant bend direction as a proxy for the depositional side.',
   controls:[rise(14,2,24),bank,bend,channel,plan],before:{rise:0},labels:['Uniform channel','Inside-bend deposits'],
   cue:'Follow one bend and the next. The new raised strips sit toward the valley center at each turn and switch banks.',
   note:'NPS describes deposition on inner bends and erosion along outer banks. The example adds material beside the dominant curve and keeps the opposite bank fixed. '+riverNote,
   experiment:'Pin the clean banks. Raise the bar until its inner edge emerges, then widen it. Compare the next bend downstream.',
   request:'Deposit narrow point bars along the inner banks of the main meanders. Preserve the outside banks and a continuous channel. Verify the bars switch sides through successive bends.',
   verify:'Difference successive cross sections near each bend apex. Added material should face the center of curvature and taper away toward the next inflection.'
  },
  {
   mode:'levee',term:'Natural levees',links:'fluvial',
   question:'How can the riverbank stand a little higher than the plain behind it?',
   why:'Overbank water can drop much of its coarser sediment close to the channel. Repeated deposits build low parallel ridges along the river.',
   limit:'A continuous ridge is an idealization. A real river can breach its natural levees and spread sediment farther over the floodplain.',
   controls:[bank,rise(12,2,27),bend,channel,plan],before:{rise:0},labels:['Flat outer banks','Raised natural levees'],
   cue:'Find the two raised strips immediately beside the blue channel. The ground falls again just beyond each bank.',
   note:'NPS describes sediment accumulating along channels and splays where levees fail. The two ridges here follow the channel edges at a fixed offset. '+riverNote,
   experiment:'Set a thin ridge and pin it. Spread the same peak height over a wider bank, then compare the space left between the levee and the valley wall.',
   request:'Add low natural levees just outside both riverbanks. Preserve the active channel and lower backswamps. Verify the bank crest stands above the neighboring floodplain.',
   verify:'Plot several sections perpendicular to the channel. Check for a crest on either side followed by lower ground before the valley wall.'
  },
  {
   mode:'terrace',term:'River terraces',links:'strath fluvial',
   question:'How do I show the old valley floor above a newly incised river?',
   why:'A river cutting down can leave pieces of an earlier floodplain as benches. A low current floor with higher flats on its sides gives the valley a stepped section.',
   limit:'Matching benches on both sides are a useful illustration. Real terraces may be discontinuous, unpaired or formed during different episodes.',
   controls:[['radius','Inner floor half-width',16,38,1,24,'Measure in cells from the channel center to the foot of the terrace riser.'],rise(17,4,29),bend,channel,view],
   before:{rise:0},labels:['Single floodplain','Higher former bench'],
   cue:'Look beyond both banks for a second break in slope. The raised surface is farther from the river than a levee.',
   note:'USGS describes terrace remnants bordering river valleys. The model lifts the outer ground relative to the inner floor, a geometric equivalent to lowering the center for the purpose of this cross section. '+riverNote,
   experiment:'Widen the inner floor and inspect the two higher benches. Pin a small step and raise it without moving the river.',
   request:'Preserve higher remnants of the former floodplain beside the incised valley. Keep the current channel fixed. Check that the terrace risers sit well outside the immediate banks.',
   verify:'Inspect profiles across several reaches. Distinguish the low channel, current floodplain, terrace riser and higher bench before the broader valley wall.'
  },
  {
   mode:'braid',term:'Braided river channels',links:'riverBraid fluvial',
   question:'How do I make a river split around bars and join again downstream?',
   why:'In a broad mobile bed, sediment bars divide the flow into threads that can merge again. Closely spaced paths that cross repeatedly make these enclosed bars readable.',
   limit:'A bundle of independent parallel lines would miss the reconnections. This model cuts intersecting paths in a fixed bed and leaves the bars between them.',
   controls:[['count','Extra threads',0,9,1,5,'Cut additional paths beside the main channel. Intersections merge at the shared water level.'],['span','Belt half-width',7,51,1,34,'Increase the space for bars by spreading the branches across more cells.'],['channel','Thread half-width',2,9,1,3,'Widen every thread. Neighboring channels can merge as their banks overlap.'],bend,plan],
   before:{count:0},labels:['One river thread','Splits and reconnections'],
   cue:'Follow the blue network down the valley. Find a piece of dry ground surrounded by channels that meet again.',
   note:'NPS describes frequent channel shifts and changing mid-channel bars associated with substantial bed load and erodible banks. The paths in this map are geometric snapshots. '+riverNote,
   experiment:'Pin a single channel. Add five threads, then increase their width until small bars disappear. Track the remaining islands.',
   request:'Build a braided river with repeated splits, mid-channel bars and reconnections. Preserve the valley direction. Verify at least one branch reconnects downstream.',
   verify:'Trace the water mask. Find enclosed dry components between connected upstream and downstream water, and check that widening the threads can submerge those bars.'
  },
  {
   mode:'oxbow',term:'Oxbow lake cutoff',links:'riverBend fluvial',
   question:'How do I leave a curved lake beside a river after it takes a shortcut?',
   why:'After a channel cuts across the narrow neck of a meander, sediment can seal off the old loop. The cut-off reach remains as a curved lake beside the active river.',
   limit:'The shortcut already exists in this comparison. Sediment plugs are drawn directly. A real oxbow may reconnect during floods or gradually fill with sediment.',
   controls:[['gap','Sealed neck (cells)',0,44,1,22,'Suppress the old channel near its contact with the straight shortcut. A wide enough gap isolates the loop.'],radius(42,26,64),['width','Waterway half-width',3,10,1,6,'Set the widths of both the old loop and the shortcut in grid cells.'],plan],
   before:{gap:0},labels:['Connected old loop','Isolated oxbow'],
   cue:'At the left end of the loop, find the two plugs of land between the curved lake and the straight active channel.',
   note:'NPS links oxbow lakes to abandoned meanders. The model joins a curved bed to a straight channel and raises only the old bed near the neck. Both wet areas use one water plane.',
   experiment:'Pin the joined loop. Increase the sealed neck slowly until the lake separates. Widen the channel and check whether it reconnects.',
   request:'Preserve an abandoned meander as an oxbow beside the active shortcut. Keep the outer loop intact. Check surface-water connectivity before and after the neck fills.',
   verify:'At a fixed water level, a flood fill starting in the main channel should reach the unsealed loop and fail to reach the separated lake.'
  }
 ])
 const shoreWidth=['width','Sand ridge width',5,24,1,11,'Set the cross-shore falloff in cells. The exposed part also depends on local water depth.']
 const offshore=['offset','Offshore offset',26,111,1,59,'Place the ridge this many cells east of the nominal shoreline.']
 const islandLength=['length','Barrier half-length',30,109,1,86,'Change how far the ridge extends from the middle of the map toward both ends.']
 const shoreNote='This is an illustrative heightfield at a fixed still-water level. Wave action, storms and tides are outside the model.'
 fieldChapter('sculpt','Coasts and river mouths',[
  {
   mode:'spit',term:'Coastal spit',links:'shoreDeposits marineSediment',
   question:'How do I extend a narrow sandy hook from the coast without making an island?',
   why:'Currents can carry sediment along the shore and deposit it beyond a bend in the coastline. A narrow ridge attached at one end and free at the other reads as a spit.',
   limit:'A hooked end can record several changes in transport direction. Its curvature alone cannot determine a unique wave history.',
   controls:[['length','Spit length (cells)',53,145,1,128,'Extend the ridge down the coast from its fixed northern root.'],['bend','Recurve (cells)',0,43,1,24,'Turn the outer end of the ridge back toward the mainland.'],shoreWidth,plan],
   before:{length:53,bend:0},labels:['Short straight spit','Long recurved tip'],
   cue:'Start on the mainland at the upper left and trace the sand ridge to the free end. Water wraps around its tip.',
   note:'NPS describes the extension of spits from a coast as sediment moves alongshore. The spine and taper are explicit curves, so length and recurvature can be compared independently. '+shoreNote,
   experiment:'Reduce the recurve to zero and extend the spit. Pin it, then turn the end inward and check the water gap behind the tip.',
   request:'Extend a coastal spit from the existing shore with one recurved free end. Preserve the mainland beyond the root. Verify a continuous land path to the root and water around the tip.',
   verify:'Trace one connected ridge from the mainland, then follow the water around the free end. Check that the hook does not accidentally close the lagoon.'
  },
  {
   mode:'tombolo',term:'Tombolo sand bridge',links:'marineSediment shoreDeposits',
   question:'How do I make an offshore island accessible by a narrow natural strip of sand?',
   why:'Sediment accumulating in the gap between the island and mainland can build a connecting bar. Once the crest clears the water level it becomes a continuous land route.',
   limit:'A bar near water level can be intermittent. Test the narrowest crossing and the expected range of water levels before relying on it for a path.',
   controls:[rise(27,1,42),shoreWidth,['bend','Bridge bow (cells)',-30,30,1,18,'Bend the ridge north or south between fixed endpoints.'],plan],
   before:{rise:0},labels:['Offshore island','Connected by sand'],
   cue:'Trace the pale narrow ridge from left to right. At low relief a short submerged gap can keep the island separate.',
   note:'NPS identifies the link between an island and the shore as a tombolo. A curved sand ridge rises between fixed endpoints on a sloping sea floor. '+shoreNote,
   experiment:'Lower the ridge until a water gap opens. Increase its height one step at a time to find the first continuous crossing.',
   request:'Connect the island with a narrow sandy tombolo. Preserve both endpoint landforms. Verify the exposed path is continuous and wide enough at the intended tide.',
   verify:'Flood fill dry land from the mainland before and after adding the bar. Confirm the island joins only when the entire crest clears water.'
  },
  {
   mode:'barrier',term:'Barrier island and lagoon',links:'shoreDeposits islandGaps',
   question:'How can I make a long sheltered stretch of water just inside the coast?',
   why:'A narrow offshore ridge parallel to the shore can separate a lagoon from open water. The shallow strip between island and mainland is the distinguishing feature.',
   limit:'The barrier needs exposed land along its crest. A low or distant sandbar can stay submerged. A still map cannot predict how the barrier migrates.',
   controls:[offshore,islandLength,shoreWidth,plan],before:{offset:6},labels:['Ridge by the shore','Detached barrier and lagoon'],
   cue:'Find the narrow offshore island and the water behind it. Check whether there is still a land connection at either end.',
   note:'USGS describes barrier islands separated from the mainland by lagoons, bays or marshes. Here the ridge is placed on a shelf that gets deeper seaward. '+shoreNote,
   experiment:'Move the ridge out from the mainland. Pin a detached barrier and shorten it to open more space around both ends.',
   request:'Build a long barrier island roughly parallel to the shore. Keep the mainland in place and preserve a lagoon behind the ridge. Verify dry-land separation at normal water level.',
   verify:'Check that the ridge forms a separate dry component and that a shore-normal profile crosses mainland, lagoon, barrier and open water in order.'
  },
  {
   mode:'inlet',term:'Tidal inlet',links:'islandGaps shoreDeposits',
   question:'How do I connect a back-barrier lagoon directly to open water?',
   why:'A gap across the exposed sand ridge allows water to pass between the lagoon and the sea. Moving the opening changes which part of the lagoon has a direct route offshore.',
   limit:'An opening on a map cannot establish tidal discharge or navigable depth. A real inlet may migrate, fill with sand or carry strong currents.',
   controls:[['gap','Opening half-width',1,27,1,8,'Cut down the ridge this many grid cells on either side of the selected inlet row.'],['axis','Opening row',39,123,1,72,'Move the channel along the island while preserving the mainland.'],shoreWidth,offshore,islandLength,plan],
   reference:'barrier',labels:['Continuous barrier','Gap through the barrier'],
   cue:'Look for a blue path passing through the strip of land near its middle. Ignore the longer routes around the ends.',
   note:'USGS describes tidal inlets separating neighboring barrier islands. The cut here lowers the ridge along a short band, exposing the original shelf beneath. '+shoreNote,
   experiment:'Pin a narrow inlet and slide it toward the north. Then widen the cut while keeping the remaining ridge intact.',
   request:'Open a short tidal inlet through the barrier at the selected location. Preserve the adjacent island and mainland. Verify a direct wet route between lagoon and ocean.',
   verify:'Restrict the connectivity test to a short band around the inlet. Water should cross the barrier inside that band only in the open version.'
  },
  {
   mode:'delta',term:'Delta distributaries',links:'marineSediment fluvial',
   question:'How can a river split outward as it builds land into a lake or sea?',
   why:'A river entering standing water can deposit sediment and build a low lobe. Branching paths that carry water away from one trunk across that lobe are distributaries.',
   limit:'Real deltas can have one dominant channel or strongly wave-shaped shores. The symmetric fan here isolates branching and leaves sediment redistribution to a separate model.',
   controls:[['count','Distributary mouths',1,8,1,5,'Spread the outlets outward from one incoming channel. At narrow widths some mouths merge.'],['radius','Lobe reach (cells)',64,170,1,124,'Extend land seaward from the point where flow begins to split.'],['width','Spread at the toe',25,95,1,66,'Measure the half-width of the branching sector in grid cells at full reach.'],plan],
   before:{count:1},labels:['Single outlet','Branches at the mouth'],
   cue:'Follow the river from left to right. The channels split toward the coast and reach the water separately.',
   note:'NPS describes sediment accumulating as a river enters a lake or sea. A tapered deposit is added at the coast here and paths are cut through it. The model does not balance a sediment budget.',
   experiment:'Start with one mouth. Add five and tighten the spread until neighboring channels merge. Widen the lobe to separate them again.',
   request:'Build a low delta with seaward distributaries from one river. Preserve one upstream trunk and the existing coast beyond the lobe. Verify the outlets remain distinct at map resolution.',
   verify:'Count blue channel intervals on sections upstream and just inland of the delta front. Confirm one incoming river and several branches that reach open water.'
  }
 ])
}
