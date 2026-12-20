(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,paper,zoomSymbols,insets,frameGrid,register}=M;
  chapter({
    group:'Reading map scale',legend:'Kestrel Sound  ·  print study',selector:'Scale key',
    question:'Why do distances on my map become wrong when I print a smaller copy?',start:'scale-bar',
    controls:['Map span/4 16 0.5/ km/Width on the ground.','Original width/15 24/ cm','Copy size/60 120 5/%'],
    defaults:[10,20,75],render:paper,
    links:[['USGS · Map scales','https://pubs.usgs.gov/fs/0038-00/report.pdf'],
      ['USGS · Cartographic information','https://pubs.usgs.gov/of/1998/of98-805/lessons/chpt1/act3-hnd.htm'],
      ['Esri · Scale bars and map frames','https://pro.arcgis.com/en/pro-app/latest/help/layouts/scale-bars.htm']],
    heading:'A copied ruler shrinks with the picture',
    evidence:'The pale sheet is a simulated print. The screen does not reproduce physical centimetres. The copy keeps the original distance key and shrinks or enlarges both dimensions uniformly. The ratio divides the ground span by the physical print width in the same units. The bar picks a round length at or below 48% of the span and travels with the map. All measurements here use a flat local grid and rounded readouts.',
    experiment:'Set the span to 10 km and the original width to 20 cm. At full size 1 cm covers 500 m. At 75% the same centimetre covers about 667 m. Compare that change with the label on a copied bar.',
    checks:'Export at two physical sizes. Measure the same known distance on both copies and compare it with the key. Test that the key stays attached to its own map frame.',
    rows:[
      ['representative-fraction','Representative fraction','The ratio compares like units. A scale of 1 in 50,000 means one centimetre on the page spans 50,000 centimetres on the ground.',
       'Copying to a new physical size changes the ratio. Small-scale maps show more territory at a given page width even though their denominators are larger.',
       'Keep ground span fixed. A wider sheet brings down the denominator. The old key on a reduced copy reports the wrong ratio.',
       'State the representative fraction at the intended print width. Preserve geographic bounds. Verify the ratio in common units and recompute it if the print size changes.','RF map denominator large scale small scale'],
      ['verbal-scale','Verbal scale','A stated distance translates a familiar ruler length into a ground distance. It saves the reader from dividing a large ratio.',
       'The unit conversion and intended print size are built into the words. A resized page can still look authoritative after the conversion goes stale.',
       'Compare the printed 1 cm statement with the measured copy result at the right.',
       'Express map scale as a readable ground distance per centimetre. Preserve the source extent and print size. Verify unit conversion against one known span and update the phrase after resizing.'],
      ['scale-bar','Graphic scale bar','A labeled length remains proportional when the complete map and ruler resize together. A reader can lift that length directly from the view.',
       'A single bar cannot describe every point on a strongly distorted world projection. Nonuniform resizing and a separately scaled overlay also invalidate it.',
       'Change copy size and compare the bar with the full map width. Both lengths change and the indicated ground distance stays fixed.',
       'Bind a graphic scale bar to the local map frame. Keep map and key in the same resize transform. Verify its ground length against a known segment before and after a uniform resize.','dynamic map ruler distance legend']
    ]
  });
  chapter({
    group:'Zoom and symbol size',legend:'Kestrel Sound  ·  ports',selector:'Marker rule',
    question:'Why do pins swallow whole streets at one zoom and vanish at another?',start:'interpolated-zoom',
    controls:['Zoom/0.6 3 0.05/×','Base diameter/8 24/ units','Focus/Saltend,West Quay,Gull Bay,Bell Isle'],
    defaults:[1.65,14,1],render:zoomSymbols,
    links:[['Esri · Reference scale','https://pro.arcgis.com/en/pro-app/latest/help/mapping/properties/map-reference-scales.htm'],
      ['Mapbox · Step and interpolation expressions','https://docs.mapbox.com/style-spec/reference/expressions/']],
    heading:'Choose whether a symbol represents a place or a footprint',
    evidence:'All disks mark the same fictional ports. The graph plots diameter in drawing units against this local zoom multiplier. One drawing unit spans 20 m at 1×. The stepped and interpolated examples use the same style stops at 0.6×, 1.2×, 2× and 3× with diameter factors 0.7, 1.15, 1.5 and 1.9. These are sample style choices. The readout measures the colored disk before the thin outline.',
    experiment:'Go from 1.95× to 2× in all four views. Compare the jump at the stop with the smooth ramp. Check the highlighted disk against the scale bar and inspect nearby overlaps.',
    checks:'Measure disk diameters in screen and map units at both zoom limits and around each stop. Check that symbols continue to convey the intended meaning and that nearby targets remain distinguishable.',
    rows:[
      ['screen-symbol','Fixed screen symbol','A constant display diameter keeps a point of interest visible across zoom levels. The map slides and grows underneath the same marker.',
       'The mark covers more real ground when zoomed out. Treating its apparent footprint as a real area would be misleading.',
       'Watch the horizontal graph and the decreasing ground span as you zoom in.',
       'Keep point-of-interest markers at a fixed display diameter. Preserve their geographic anchors and hit regions. Compare the first and last zoom and flag collisions at overview scale.'],
      ['ground-symbol','Ground-sized symbol','Scaling a disk with the map preserves its diameter in ground units. This is useful for showing a measured footprint or service radius.',
       'A small footprint may disappear in overview. A large one can fill the screen at close range. It needs a separate cue if the center must stay selectable.',
       'Compare the disk to the scale bar. The ground diameter remains constant while the drawing diameter grows.',
       'Size measured coverage areas in map units. Preserve true radii across zoom and keep center selection accessible. Verify diameters against the scale bar at both limits.','map reference scale map units radius'],
      ['stepped-zoom','Zoom steps','A size stays stable inside a zoom band and changes at a chosen threshold. That switch can coincide with a more detailed layer appearing.',
       'A hard switch can make features appear to jump. Repeatedly hovering near the threshold can distract the reader.',
       'Move just below and above 1.2×. The mark jumps even though the road barely moves.',
       'Define explicit zoom stops for marker size. Hold anchors and data values fixed. Check just below, exactly on and just above every stop for distracting jumps or overlaps.'],
      ['interpolated-zoom','Interpolated zoom stops','Blending diameters between specified zoom levels makes symbol size change gradually. It allows a legible minimum and a limited maximum.',
       'An intermediate size can collide with labels even when both endpoint views are clear. A smooth ramp does not guarantee a true map footprint.',
       'Compare the ramp with the stepped view between 1.2× and 2×. Both reach the same diameter at 2×.',
       'Interpolate display sizes between the map’s style stops. Keep existing stop values and geographic anchors. Inspect intermediate zooms for label collisions and verify exact endpoint sizes.']
    ]
  });
  chapter({
    group:'Two map extents',legend:'Kestrel Sound  ·  linked views',selector:'Main frame',
    question:'How can I zoom in and still show where this place sits on the whole island map?',
    controls:['Along the road/12 86/%','Detail zoom/2 6 0.2/×/Relative to a 5.1 km span.','Offset south/-400 1600 100/ m'],
    defaults:[31,2.4,400],render:insets,
    links:[['Esri · Extent indicators and inset maps','https://pro.arcgis.com/en/pro-app/latest/help/layouts/extent-indicators.htm']],
    heading:'The orange outline is the exact ground extent of the closer view',
    evidence:'A locator puts context beside the larger detail panel. A detail inset reverses the space allocation. Here both maps face north. The rectangle comes from the detail width and the actual aspect ratio of its frame, converted into overview coordinates. Changing the panel arrangement changes the vertical span. The footer compares ground-to-drawing scale factors.',
    experiment:'Change the along-road position. The orange dot should be the same place in both frames. Increase detail zoom and watch the matching footprint shrink. Then compare how much space each arrangement gives to the overview.',
    checks:'Compare all four mapped corners with the extent indicator. Test edge locations and resize the frame. Verify facing direction and identify which scale belongs to which panel.',
    rows:[
      ['locator-map','Locator map','A small overview locates the detailed main map inside a wider region. A linked rectangle answers where the reader is and how far the current view reaches.',
       'If the region is huge, the rectangle can shrink to a speck. A point or an intermediate overview may become clearer.',
       'Keep the right-hand locator in view as you trace the large map along the coastal road.',
       'Add a small locator beside the primary detailed map. Keep both linked to the same center of interest and display the true visible extent. Pan and resize to verify the outline follows all four corners.','overview inset minimap viewport'],
      ['detail-inset','Detail inset','A focused panel gives one crowded section additional room while the large map preserves the regional pattern.',
       'Readers can assume a shared scale across panels. Repeated features can also be counted twice if the inset is not visibly tied to its source area.',
       'Find the orange box on the wide map and compare its road shapes with the closer panel.',
       'Add a linked detail inset for the crowded part of the map. Preserve the main geographic overview. Mark the inset footprint and verify a known distance independently inside each frame.','map callout zoom box']
    ]
  });
  chapter({
    group:'Finding one place',legend:'Kestrel Sound  ·  local grid',selector:'Reference',
    question:'Which numbers should I give another player so they can find this marker?',start:'reference-grid',
    controls:['East of left edge/200 13400 100/ m','North of bottom/200 6400 100/ m','Grid spacing/Fine,Medium,Coarse'],
    defaults:[4700,3600,1],render:frameGrid,
    links:[['Esri · Grids and graticules','https://pro.arcgis.com/en/pro-app/3.5/help/layouts/grids-and-graticules.htm'],
      ['NOAA · Decimal and sexagesimal coordinate formats','https://ngs.noaa.gov/web_services/data-explorer.shtml'],
      ['Esri · Reference grids','https://pro.arcgis.com/en/pro-app/latest/help/layouts/reference-grids.htm']],
    heading:'The same marker can have an angular address, a metric pair or a square name',
    evidence:'The example assigns Kestrel Sound a fictional longitude of 6° W and latitude of 48° N at its center on a 6,371 km sphere. A local equirectangular map uses 48° as the standard parallel. Grid coordinates start at the southwest corner. The sheet index starts at the northwest corner. Some intermediate angle labels are skipped for space. The displayed decimal places show formatting precision only.',
    experiment:'Set easting to 6,800 m and northing to 3,300 m. Confirm that decimal and degrees-minutes-seconds readouts agree at the center. Move north, then change grid spacing. Which address depends on the printed sheet?',
    checks:'Round-trip a test point through both coordinate formats, including a negative longitude and seconds near 60. Confirm axis order, units, origin and the rule for points directly on a grid boundary.',
    rows:[
      ['decimal-graticule','Decimal-degree graticule','Meridians and parallels make an angular address visible. A negative longitude marks the western side of the zero meridian in this convention.',
       'One degree of longitude covers less ground at higher latitudes. Extra decimals cannot make the source measurement more accurate.',
       'Compare the width and height of a grid cell. Matching angular steps can have different ground lengths.',
       'Show a signed decimal-degree graticule. Preserve the source datum and label longitude and latitude explicitly. Verify a known western point and check tick spacing after reprojection.','latitude longitude DD degrees order'],
      ['dms-graticule','Degrees minutes seconds','Dividing a degree into 60 minutes and each minute into 60 seconds lets a reader match an angular position to a chart using the same notation.',
       'Minutes and seconds are base 60. Reading 30 minutes as 0.30 degrees shifts the position. Rounded seconds may also carry into the next minute.',
       'Move the pin through the center. Check the W hemisphere letter against the negative decimal longitude.',
       'Format chart coordinates in degrees, minutes and seconds with hemisphere letters. Preserve full internal precision. Test negative longitudes and seconds rounding into the next minute.','DMS angular labels'],
      ['measured-grid','Measured map grid','Projected easting and northing give distances from stated grid origins. A square kilometre grid supports local offsets without converting angular units.',
       'Grid distance can differ from ground distance away from a projection’s low-distortion region. Coordinates are ambiguous without units and a coordinate system.',
       'Move the pin 1,000 m east. It travels exactly one square on the fine grid. Northing stays fixed.',
       'Draw projected metric grid lines with explicit origins and axis units. Preserve the coordinate system. Check a 1 km eastward offset and distinguish projected distance from geodesic distance.','easting northing grid lines'],
      ['reference-grid','Alphanumeric reference grid','Letters across and numbers down give a short square name players can call out. The highlighted cell also communicates the size of the search area.',
       'A square gives no exact position inside it. Changing sheet bounds, cell width or origin can give the same marker a different address.',
       'Switch between fine and coarse grids. The marker stays in place and the named search area changes.',
       'Overlay a shared letter-number index on the game map. Preserve fixed sheet bounds, cell size and northwest origin for every player. Test the final partial row and define which cell owns an edge point.','battleship map coordinate square grid callout']
    ]
  });
  chapter({
    group:'Aligning a scanned map',legend:'Kestrel Sound  ·  registration',selector:'Correction',
    question:'Why does my scanned map line up at one landmark but drift across town?',start:'affine-map',
    controls:['Scan rotation/-20 20/°','Horizontal shear/-25 25/%','Perspective/0 20/%/Strength of the simulated perspective denominator.','One misplaced pick/0 25/ units/Shift the northeastern scan control to the right.'],
    defaults:[9,17,13,6],render:register,
    links:[['Esri · Georeferencing transforms and residuals','https://pro.arcgis.com/en/pro-app/latest/help/data/imagery/overview-of-georeferencing.htm'],
      ['QGIS · Georeferencer transformations','https://docs.qgis.org/testing/en/docs/user_manual/working_with_raster/georeferencer.html']],
    heading:'Use landmarks outside the fit to test whether a correction transfers',
    evidence:'The dashed scan includes a translation, a 7% enlargement and the selected distortions. Six orange controls fit the blue correction. Seven dark check points never enter the fit. Readouts show root mean square point error in original map units. The first three fits use ordinary least squares. The projective fit minimizes linearized equation residuals and reports geometric errors afterward. The demonstration transforms line coordinates and omits image resampling and terrain relief.',
    experiment:'Remove perspective and pick error. The affine fit should now match the reference. Remove shear and the similarity fit catches up. Restore perspective and then move one control. Compare fit error with independent check error.',
    checks:'Reserve independent landmarks, distribute control points across the sheet and compare residuals in map units. Check for local distortions beyond controls and choose the simplest adequate model.',
    rows:[
      ['shift-map','Translation only','Moving the whole sheet by one average offset corrects a constant shift. All angles, separations and original shapes stay intact.',
       'A shift has no way to fix rotation, scale or skew. Wider landmark spacing makes a small rotation easier to see.',
       'Set rotation, shear and perspective to zero. Even then the fixed enlargement leaves errors toward the edges.',
       'Fit a translation to matched landmarks before trying flexible corrections. Preserve all source distances. Compare residual directions at opposite edges to detect rotation or scale drift.','zero order map georeference offset'],
      ['similarity-map','Similarity transform','A shared rotation, uniform scale and translation can align an enlarged, tilted scan while preserving angles and the proportions of shapes.',
       'A sheared map or a photograph taken obliquely needs more freedom. A good match near the middle can hide drift elsewhere.',
       'Set shear, perspective and misplaced pick to zero. Turn the scan and watch the corrected line remain aligned.',
       'Fit a two-dimensional similarity transform to the scan. Preserve angles and uniform scale. Check withheld landmarks near every edge and look for directional stretch.','Helmert map transform rotation scale'],
      ['affine-map','Affine georeferencing','Independent linear changes in both axes can undo a skew and unequal stretch. Parallel lines remain parallel after the correction.',
       'An oblique image may have lines converging toward a vanishing point. An affine transform cannot undo that perspective.',
       'Remove perspective and the bad pick. Try a large shear. Then restore perspective and watch the independent check error.',
       'Register the skewed map with a six-parameter affine fit. Preserve straight lines and parallelism. Compare independent check error with a similarity fit and examine the corners.','first-order raster transformation'],
      ['projective-map','Projective rectification','A varying denominator changes scale across the sheet. A projective transform can undo perspective when a flat map was photographed from an angle.',
       'The extra degrees of freedom can amplify a bad landmark pick. A single flat transformation cannot remove parallax from raised terrain.',
       'Zero the pick error and raise perspective. Then shift one control and inspect the near and far check points separately.',
       'Rectify a photographed planar map with a projective transform. Keep the original scan and control correspondences. Test withheld landmarks, straight edges and sensitivity to a single misplaced control.','homography perspective scan correction']
    ]
  });
})();
