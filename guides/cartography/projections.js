(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,worldMap,polar,coneMap,tracks,seam,tileMap}=M;
  const proj=(label,path)=>['PROJ · '+label,'https://proj.org/en/stable/operations/projections/'+path+'.html'];
  const arc=(label,path)=>['Esri · '+label,'https://pro.arcgis.com/en/pro-app/latest/help/mapping/properties/'+path+'.htm'];
  const tissot=['Wisconsin State Cartographer · Tissot’s indicatrix','https://www.sco.wisc.edu/2024/02/16/measuring-and-visualizing-areal-distortion-using-tissots-indicatrix/'];
  const manual=['USGS · Snyder’s guide to map projections','https://pubs.usgs.gov/publication/pp1395'];
  const list=['PROJ · Projection reference','https://proj.org/en/stable/operations/projections/index.html'];
  const legend='Aster  ·  fictional globe';
  chapter({
    group:'World projections',legend,selector:'Projection',start:'mercator',
    question:'Why do northern islands look enormous on my world map?',
    controls:['Probe latitude/0 70 5/° N/Measure at 90° east of the map center.',
      'Central meridian/-165 165 15/°/Positive values move the center east.',
      'Indicatrix size/2 7/°/Magnify the local distortion markers without changing their ratios.'],
    defaults:[60,0,5],render:worldMap,
    links:[tissot,manual,list],
    reading:{
      'plate-carree':[proj('Plate Carrée','eqc')],mercator:[proj('Mercator','merc')],
      'lambert-cylindrical':[proj('Cylindrical equal-area','cea')],
      sinusoidal:[arc('Sinusoidal','sinusoidal')],mollweide:[arc('Mollweide','mollweide')],
      'equal-earth':[['Šavrič, Patterson & Jenny · Equal Earth','https://equal-earth.com/equal-earth-projection.html']],
      'winkel-tripel':[arc('Winkel Tripel','winkel-tripel')],hammer:[proj('Hammer','hammer')]
    },
    heading:'A circle can keep its shape and still grow',
    evidence:'Each mark is a Tissot indicatrix. It magnifies how a tiny circle on the globe would stretch at that point. The red one is measured from two perpendicular ground steps. Area ×1 means local area is preserved. An axis ratio of 1 means a circle stays round. Each world fits the canvas separately, so compare ratios. Mercator stops at 80° here. The other views extend to the poles.',
    experiment:'Set the probe to 60° N. Compare Mercator with Lambert cylindrical equal-area. Read the red ellipse and both ratios, then repeat at the equator. Rotate the world and watch which measurements stay fixed.',
    checks:'Sample local east and north displacements at the equator and high latitudes. Verify the projection’s claimed area or angle behavior, inspect the seam and document the latitude limits.',
    rows:[
      ['plate-carree','Plate Carrée','Drawing longitude and latitude as equal steps makes an easy rectangular grid. Near the poles a degree of longitude covers less ground, so the land stretches sideways.',
       'Equal angular steps make a poor ruler for comparing east–west distances at different latitudes.',
       'At 60° N, look for a mark twice as wide as it is high.',
       'Use Plate Carrée for the world coordinate preview. Preserve the central meridian, space equal angular steps evenly and check the east–west stretch at 60° against the equator.','equirectangular latitude longitude grid'],
      ['mercator','Mercator','Enlarging both directions equally near the poles keeps local angles intact. A constant compass course becomes a straight line.',
       'At 60° on this sphere the map doubles both lengths, quadrupling area. The poles lie infinitely far away on the map.',
       'Move the red circle north. Compare its size with its axis ratio.',
       'Project the spherical route map with Mercator. Preserve bearings and waypoint order. Check that constant-course paths are straight and show where latitude is clipped.','conformal compass course polar enlargement'],
      ['lambert-cylindrical','Lambert cylindrical equal-area','Compressing rows toward the poles offsets the east–west stretch. Equal ground areas keep the same map area on a rectangular sheet.',
       'Small northern islands can look extremely flat. Local angles suffer even though the area reading stays near one.',
       'Follow the narrowing gaps between horizontal lines as the red mark flattens.',
       'Use Lambert cylindrical equal-area with the equator at true scale. Keep area totals and central meridian fixed. Verify polar compression with equal-area test patches.'],
      ['sinusoidal','Sinusoidal projection','Narrowing each row by the cosine of latitude preserves both area and distance along that row. The central meridian stays straight.',
       'Far from the central meridian, small shapes can lean strongly even at a familiar latitude.',
       'Compare blue marks near the middle with those near the bent sides.',
       'Draw a sinusoidal world projection. Preserve ground area and the chosen central meridian. Compare row widths at 0° and 60° and inspect shear at the edges.'],
      ['mollweide','Mollweide projection','An elliptical frame makes room for polar areas by redistributing the spacing of parallels. The resulting world preserves area.',
       'The high-latitude ends of the ellipse squeeze long features. A straight edge on this map rarely gives a true bearing.',
       'Trace the curved border to the single point at each pole.',
       'Put the global extent in a Mollweide ellipse. Preserve area proportions, orient the center through the focus region and compare small test patches near the border.'],
      ['equal-earth','Equal Earth','Curved meridians, straight parallels and short pole lines give an equal-area world a rounded outline. Locations at one latitude still line up horizontally.',
       'The outline can look familiar while local shapes remain distorted. Compare the red ellipse before judging angles.',
       'Compare the pole lines with the pointed poles of Mollweide.',
       'Use Equal Earth for a worldwide thematic map. Preserve area ratios and class breaks. Inspect silhouettes and equal-ground-area regions at different latitudes.'],
      ['winkel-tripel','Winkel Tripel','Averaging a cylindrical view and Aitoff’s curved view spreads several kinds of distortion across a reduced-width world map.',
       'A compromise view guarantees neither accurate local angles nor equal areas. A familiar outline is weak evidence for measurement.',
       'Find the bowed parallels on either side of the central meridian.',
       'Use Winkel Tripel for a general reference world. Preserve location and extent. Check the peripheral graticule and compare area distortion against an equal-area alternative.'],
      ['hammer','Hammer projection','The Hammer projection bends both parallels and meridians into an equal-area ellipse. Features at the edge turn toward the poles.',
       'The curved parallels make horizontal comparison of distant latitudes difficult.',
       'Compare the red latitude arc with the straight row in Mollweide.',
       'Project the same world into a Hammer ellipse. Keep area ratios and central longitude. Verify the graticule curves away from the equator and that high-latitude areas survive.']
    ]
  });
  chapter({
    group:'A map around one point',legend:'Aster  ·  polar cap',selector:'Projection',
    question:'How do I keep distances from one base accurate in every direction?',start:'azimuthal-equidistant',
    controls:['Probe from pole/10 42 2/°/A red ring on the sphere and on the map.',
      'Cap radius/46 80 2/°/Choose how far from the pole the sheet extends.',
      'Rotation/-120 120 10/°/Turn the globe under the same projection.'],
    defaults:[36,70,0],render:polar,
    links:[['D3 · Azimuthal projections','https://d3js.org/d3-geo/azimuthal'],manual],
    reading:{
      orthographic:[arc('Orthographic','orthographic')],
      'azimuthal-equidistant':[arc('Azimuthal equidistant','azimuthal-equidistant')],
      'lambert-azimuthal':[arc('Lambert azimuthal equal-area','lambert-azimuthal-equal-area')],
      gnomonic:[arc('Gnomonic','gnomonic')],stereographic:[arc('Stereographic','stereographic')]
    },
    heading:'Follow a ring outward from a single origin',
    evidence:'A polar azimuthal map places the pole at the center. A point’s direction around the center fixes its spoke. Its distance along that spoke depends on the projection. The blue bar is a fraction of the spherical arc to the edge. The red bar is the same ring’s fraction of the drawn radius. The two local scales in the footer measure tiny steps along and across a spoke, before fitting the view.',
    experiment:'Keep the ring at 36° and the edge at 70°. Compare the two bars in each view, then increase cap radius. Compare local scales along and across the red ring.',
    checks:'Place equal-distance test points along different bearings from the origin. Check the radial law, distortion around a ring and behavior at the chosen limit of the view.',
    rows:[
      ['orthographic','Orthographic globe','Parallel sight lines onto a flat sheet foreshorten distant rings. The rim looks like the edge of a globe seen from far away.',
       'Near the horizon large ground distances collapse into narrow bands. The hidden hemisphere cannot appear in this view.',
       'Look for shrinking gaps between rings near the edge.',
       'Use an orthographic globe view. Keep the chosen pole and meridians. Check that the far side is hidden and the outer rings contract.'],
      ['azimuthal-equidistant','Azimuthal equidistant','Placing points in proportion to arc length from the center makes one unit along any spoke represent the same ground distance.',
       'The distance guarantee applies to trips from the center. A route between two outer places can still measure incorrectly.',
       'Watch the ends of the two comparison bars stay aligned.',
       'Center an azimuthal equidistant map on the base. Keep all destinations. Verify radial distances against spherical arcs, then check an off-center pair separately.'],
      ['lambert-azimuthal','Lambert azimuthal equal-area','As a ring spreads sideways the next band narrows. These opposite scale changes preserve area around the center.',
       'Circular patches near the edge flatten along their spokes. Angles and distances generally change.',
       'Look for a radial factor below one and a cross-ring factor above one.',
       'Reproject the polar habitat map into Lambert azimuthal equal-area. Preserve the center. Check patch areas and the changing width of outer bands.'],
      ['gnomonic','Gnomonic projection','Projecting outward from the sphere’s center turns great-circle routes into straight lines. Distances stretch rapidly away from the center.',
       'A hemisphere would need an infinitely wide sheet. Keep the view well inside the horizon.',
       'Expand the cap. See how the red ring retreats toward the center of the fitted map.',
       'Use a bounded gnomonic chart for great-circle planning. Preserve route endpoints. Test collinearity of intermediate points and flag routes leaving the usable cap.'],
      ['stereographic','Stereographic projection','The view from the opposite pole expands each small patch equally in every direction, keeping local angles intact.',
       'An outer circle can remain round while covering a much larger patch of paper than an equal area near the center.',
       'Compare the two local scale readings while moving the red ring.',
       'Use a polar stereographic view with true scale at the pole. Preserve local angles. Check the two scale factors and surface the increase in map area away from the center.']
    ]
  });
  chapter({
    group:'Regional cones',legend:'Aster  ·  western shelf',selector:'Projection',
    question:'Where should a regional map have true scale?',
    controls:['Lower parallel/8 32/° N','Upper parallel/40 68/° N','Probe latitude/5 70/° N'],
    defaults:[20,55,40],render:coneMap,
    links:[['D3 · Conic projections','https://d3js.org/d3-geo/conic'],manual],
    reading:{
      albers:[arc('Albers','albers')],
      'lambert-conic':[arc('Lambert conformal conic','lambert-conformal-conic')],
      'equidistant-conic':[arc('Equidistant conic','equidistant-conic')]
    },
    heading:'Separate true scale from true area',
    evidence:'The two blue parallels are the latitudes where the map scale matches the globe along the parallel. These are secant cones on a sphere. The red probe measures the east–west and north–south scales at one latitude. Albers keeps their product at one. Lambert makes them equal. Equidistant conic holds the north–south factor at one.',
    experiment:'Set both blue parallels first. Move the red probe onto each in turn, then between and beyond them. Keep the same standard parallels as you switch projections.',
    checks:'Check two standard parallels and a latitude between them. Measure scale along and across a meridian and verify the invariant that motivated the selected conic projection.',
    rows:[
      ['albers','Albers equal-area conic','Curved rows widen or narrow as their vertical gaps compensate. Regional area ratios survive the change to a flat sheet.',
       'The area can be correct even when a small circular district looks oval. The chosen parallels affect where that happens.',
       'Look for equal area while the two red lengths diverge.',
       'Choose Albers for regional area comparisons. Keep boundaries and totals intact. Check areas at the margins and validate both standard parallels.'],
      ['lambert-conic','Lambert conformal conic','Matching the two local scale factors keeps angles intact across a region. Two standard parallels distribute the scale error.',
       'A shape can stay locally correct while its area changes. The scale may drift quickly beyond the chosen band.',
       'Slide the probe beyond both blue lines and compare the two red lengths.',
       'Use Lambert conformal conic for a midlatitude region. Keep the focus longitude fixed. Show the standard parallels and verify local angle preservation between and beyond them.'],
      ['equidistant-conic','Equidistant conic','Equal steps along every meridian give predictable north–south distances. The parallels curve around a shared apex.',
       'The word equidistant does not make diagonal trips or every east–west route measurable with the same ruler.',
       'Move the probe. The north–south reading stays at ×1.',
       'Project the reference grid with equidistant conic. Keep the same region and two true-scale parallels. Check equal spacing along meridians and report cross-track distortion.']
    ]
  });
  const spherical=['Chris Veness · Great circles, bearings and rhumb lines','https://www.movable-type.co.uk/scripts/latlong.html'];
  const rfc=['IETF · GeoJSON geometry and antimeridian cutting','https://www.rfc-editor.org/rfc/rfc7946#section-3.1.9'];
  chapter({
    group:'Routes across a sphere',legend,selector:'Route',
    question:'Why does the shortest trip on a flat map look curved?',
    controls:['Longitude span/40 146 2/°','Departure latitude/37 62/° N/Arrival stays 37° farther south.',
      'Display/Plate Carrée,Mercator//Change the map without changing the route.'],
    defaults:[128,57,1],render:tracks,
    links:[spherical,proj('Mercator and constant bearings','merc'),['IETF · GeoJSON line segments','https://www.rfc-editor.org/rfc/rfc7946#section-3.1.1']],
    heading:'The map line and the route are two choices',
    evidence:'The red path samples a selected rule. The dashed chord simply connects screen endpoints and can hide behind the red path. Distances sum 240 short spherical arcs on a 6,371 km sphere. The dots mark equal steps of the path parameter. Only the great circle spaces those dots by ground distance here. Start and end courses describe tangents, approximated by short segments where needed.',
    experiment:'Set the span to 128°. Compare all three routes on Mercator, switch to Plate Carrée and repeat. Check which path becomes a straight line and which distance stays shortest.',
    checks:'Use widely separated points with different latitudes, then a short trip. Verify endpoint order, distance and initial versus final course independently of the selected display projection.',
    rows:[
      ['great-circle','Great-circle route','A plane through the center of the sphere cuts out a great circle. Its shorter arc links the endpoints with minimum surface distance.',
       'The course can change all along the route. Real Earth is not a sphere, and this calculation ignores obstacles.',
       'Switch the display while keeping the route fixed. Watch the two course arrows.',
       'Draw the shortest arc on the spherical travel map. Keep both endpoints. Compare total length against an independently computed central angle and check changing headings.','geodesic shortest flight arc'],
      ['rhumb-line','Rhumb line','A route crossing each meridian at the same angle has a constant course. It plots as a straight line on Mercator.',
       'Keeping the same bearing usually costs extra distance. A long east–west trip can show a large difference.',
       'Compare the two course arrows, then read the distance over the shortest route.',
       'Show a constant-bearing alternative on the same globe. Preserve the waypoints and report the added distance. Confirm the Mercator trace is straight.','loxodrome compass route'],
      ['coordinate-line','Longitude–latitude interpolation','Adding equal steps to both coordinates draws a straight line on Plate Carrée. This is a useful diagnostic for paths stored as two geographic positions.',
       'A degree of longitude changes length with latitude. Geographic interpolation usually gives neither constant course nor minimum distance.',
       'Find the display where the red path sits directly over the dashed chord.',
       'Show the raw linear interpolation of geographic coordinate pairs. Keep the two vertices fixed, inspect intermediate positions and compare with geodesic distance before choosing a travel model.']
    ]
  });
  chapter({
    group:'Longitude seams',legend,selector:'Seam treatment',
    question:'How do I stop a short route across the date line drawing through the entire map?',
    controls:['Departure longitude/110 168 2/° E','Departure latitude/26 60 2/° N/Arrival stays 25° farther south at 121° W.'],
    defaults:[136,46],render:seam,
    links:[rfc,['Mapbox · Rendering world copies','https://docs.mapbox.com/mapbox-gl-js/example/render-world-copies/'],spherical],
    heading:'The cut belongs to the drawing',
    evidence:'Aster uses the same longitude convention as Earth. This route crosses 180° eastward. GeoJSON recommends splitting features at the antimeridian. The crossing latitude here is interpolated between short samples of the arc. Centering and repetition instead change the display. They can still use a split interchange geometry.',
    experiment:'At 136° E, follow the path to 121° W. Compare where the blue seam falls. Move the departure and verify the latitude where the path enters each copy.',
    checks:'Send a line east and west across the longitude cut. Confirm both pieces meet at the same latitude, no long chord appears and repeated copies retain one feature identity.',
    rows:[
      ['antimeridian','Antimeridian cutting','A jump from +180° to −180° represents the same place. Ending one line and starting another there keeps the path near the map edges.',
       'Splitting changes the number of pieces. Keep a shared identity if selection, labels or route distance belong to the whole feature.',
       'Find where the red line leaves the right edge and reappears on the left.',
       'Split crossing routes at the antimeridian. Preserve route identity and order. Verify both cut ends have matching latitude and no stray chord spans the map.','dateline 180 GeoJSON multi line'],
      ['central-meridian','Recentering the meridian','Putting the crossing at the center moves the map cut out of the journey. The route stays in one visible piece.',
       'A different part of the world now sits at the cut. Unrelated features may need splitting there.',
       'Read the crossing latitude and find the blue line in the middle.',
       'Center the regional view on 180° longitude. Preserve the source coordinates. Confirm the route stays continuous and inspect the new cut on the far side.'],
      ['world-copies','Wrapped world copies','Repeating the map horizontally joins the eastern edge of one copy to the western edge of its neighbor. A camera can pan smoothly across.',
       'A marker or popup may appear twice when both copies are visible. Picking and counts must refer back to one source feature.',
       'Trace the route between two copies of the world. The blue edges touch.',
       'Render adjacent world copies while panning. Keep one logical feature per route. Check that the seam joins visually and selection does not duplicate records.']
    ]
  });
  chapter({
    group:'Map tile addresses',legend:'Aster  ·  Web Mercator',selector:'Address',
    question:'Why do the right map tiles appear in the wrong rows?',
    controls:['Zoom/2 7','Longitude/-170 170 1/°','Latitude/-79 79 1/°/Positive is north.'],
    defaults:[3,-65,38],render:tileMap,
    links:[['Microsoft · Tile coordinates, resolution and quadkeys','https://learn.microsoft.com/en-us/bingmaps/articles/bing-maps-tile-system'],
      ['Google · Map, pixel and tile coordinates','https://developers.google.com/maps/documentation/javascript/coordinates'],
      ['OSGeo · Tile Map Service specification','https://wiki.osgeo.org/wiki/Tile_Map_Service_Specification'],
      ['OpenStreetMap · Web tile formulas','https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames']],
    heading:'Name one square three ways',
    evidence:'At zoom z this Web Mercator square has 2 to the power z tiles along an edge. XYZ starts its rows in the north. The TMS example assumes the same extent and matrix size with the row counted from the south. Confirm those assumptions for a real service. A quadkey records successive quadrants from the top left. The meter reading uses a 6,378,137 m sphere, the probe latitude and a 256-pixel tile.',
    experiment:'Set zoom to 3, then compare addresses. XYZ and TMS row numbers should sum to seven. Increase zoom once and check how the quadkey changes. The enlarged tile keeps its own top-left pixel origin.',
    checks:'At each zoom, test a known point north and south of the equator. Compare tile bounds and local pixel offsets after address conversion. Verify the origin and resolution metadata for both sources.',
    rows:[
      ['xyz-tile','XYZ tile addressing','Column grows east and row grows south from the northwest corner. Zoom identifies which grid size the numbers belong to.',
       'Projected pixels cover less ground near the poles. A single world-wide meters-per-pixel value can misstate scale.',
       'Move the probe north and watch the row number decrease.',
       'Request XYZ map tiles from a top-left origin. Preserve source projection and zoom. Check row direction and the local pixel of a known landmark.','slippy z x y web mercator tile'],
      ['tms-row','TMS row reversal','With the same tile matrix, counting from the bottom reverses the row. Subtract the top-down row from the last row index.',
       'Some tile sets differ in zoom numbering or extent as well. A row flip alone cannot reconcile different matrices.',
       'Move north and check that the row grows while the local pixel still counts from the top.',
       'Convert the tile row to a bottom-left scheme after matching matrix dimensions. Keep column and bounds. Check both edge rows for an off-by-one error.'],
      ['quadkey','Quadkey addressing','Each digit selects one of four child squares. The parent address is the same string with its last digit removed.',
       'Leading zeros are meaningful. Treating the key as an integer can lose both position and zoom information.',
       'Raise zoom by one step. The new digit records the child in the previous blue square.',
       'Encode the existing XYZ tile address as a quadkey. Preserve leading zeros. Decode a test key and check that removing its final digit returns the containing parent tile.','Bing quadtree string']
    ]
  });
})();
