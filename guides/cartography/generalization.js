(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,simplifyMap,smoothMap,edges,smallIslands}=M;
  const os=['Ordnance Survey · Generalisation','https://docs.os.uk/more-than-maps/geographic-data-visualisation/guide-to-cartography/generalisation'];
  const post=(name,fn)=>['PostGIS · '+name,'https://postgis.net/docs/ST_'+fn+'.html'];
  const rdp=post('Distance simplification','Simplify'),vw=post('Area simplification','SimplifyVW');
  const grass=['GRASS · Vector generalization and smoothing','https://grass.osgeo.org/grass-stable/manuals/v.generalize.html'];
  const overlay='Source trace/Hide,Show//Check where the result leaves the original red line.';
  const zoom='Map zoom/100 320 10/%/Hold the survey fixed and change its drawing size.';
  chapter({
    group:'Thinning a coastline',question:'How much shoreline detail can I remove before the bays disappear?',
    selector:'Simplification',
    controls:['Screen threshold/1 30/ units/Squared for triangle area. One unit is 20 m at 100% zoom.',zoom,overlay],
    defaults:[12,120,1],render:simplifyMap,links:[rdp,vw,grass,['Mapshaper · Simplification tips','https://github.com/mbloch/mapshaper/wiki/Simplification-Tips']],
    reading:{'radial-simplification':[['Simplify.js · Radial distance pass','https://github.com/mourner/simplify-js/blob/master/simplify.js']]},
    heading:'A tolerance needs a unit',
    evidence:'The blue line is the displayed coast. Dots are the retained vertices. The same threshold t sets a maximum point-to-segment deviation, a minimum triangle area of t² or a minimum gap in a forward scan. These are different tests. Largest vertex miss is the greatest distance from a source vertex to its nearest output segment in drawing units over the entire coast.',
    experiment:'Set the threshold to 12 and map zoom to 100%. Compare how the narrow inlets survive at each setting. Then zoom in. More of the original detail can meet a fixed screen threshold.',
    checks:'At each display scale record vertex count and sampled deviation from the source. Inspect narrow inlets, required endpoints, self-intersections and every shared edge.',
    rows:[
      ['douglas-peucker','Douglas–Peucker simplification','Connect the endpoints, keep the farthest bend if it exceeds the allowed distance and repeat on both sides. Long quiet stretches lose many points.',
       'A distance bound on the line alone does not protect a narrow channel or keep neighboring polygons aligned.',
       'Raise the threshold and compare it with the largest vertex miss.',
       'Thin the displayed shoreline with Douglas–Peucker in projected units. Preserve junctions and source geometry. Check maximum vertex deviation at each zoom.','Ramer Douglas Peucker RDP line simplification'],
      ['visvalingam','Visvalingam–Whyatt simplification','Three neighboring vertices enclose a triangle. Repeatedly removing the smallest below a cutoff and updating its neighbors sheds minor bends.',
       'The control becomes an area cutoff here. A skinny triangle can vanish even if its tip is far from the final line.',
       'Find a long narrow bend that survives distance filtering but disappears under the triangle test.',
       'Simplify the coast by effective triangle area. Preserve both endpoints. Report squared units and compare the largest displacement with the visual scale.','VW effective area triangle algorithm'],
      ['radial-simplification','Radial distance filter','A forward pass accepts a point once it is far enough from the last retained point. This cheaply skips dense stretches of samples.',
       'The result depends on traversal order. A turn inside the radius may disappear and the final endpoint can be closer than the spacing rule.',
       'Compare how densely vertices collect along the straight stretches.',
       'Apply a radial distance pass to projected linework. Keep both endpoints. Reverse the input, repeat the pass and inspect corners that change.']
    ]
  });
  chapter({
    group:'Smoothing a survey',question:'Can I round a jagged line without moving its known points?',
    selector:'Curve',controls:['Survey tolerance/4 26/ units/Reduce detail before fitting the curve.',zoom,overlay],
    defaults:[13,140,1],render:smoothMap,
    links:[grass,post('Chaikin smoothing','ChaikinSmoothing'),['D3 · Basis and Catmull–Rom curves','https://d3js.org/d3-shape/curve']],
    heading:'Passing through a point differs from following it',
    evidence:'A fixed Douglas–Peucker pass prepares a coarse survey before smoothing. Dots mark its vertices even when the red line is hidden. Chaikin cuts corners twice. The sliding mean replaces each interior point once. The cubic curves use ten samples per span and repeat end controls where needed. Length is the full sampled line in the fictional grid, including segments outside the crop.',
    experiment:'Use a coarse survey and show the red line. Find a sharp point near the central bay. Which curves pass through the dot? Compare the measured shoreline length before trusting a smoother shape.',
    checks:'Mark required points on the input. Verify the fitted path against those points, compare sampled length and inspect adjacent segments for overshoot and crossings.',
    rows:[
      ['chaikin','Chaikin corner cutting','Replacing a corner with two points on its neighboring segments rounds a bend. Repeating the cut adds more, shorter sides.',
       'The line retreats from each corner. Repeated cuts can erase an important headland or shrink an enclosed area.',
       'Zoom in on a sharp dot and watch the curve cut across its tip.',
       'Round the coarse display coast with two Chaikin passes. Fix the endpoints and compare displacement at marked tips and narrow channels.'],
      ['moving-average-line','Sliding mean smoothing','Averaging each vertex with its two neighbors dampens short back-and-forth motion while retaining one output point per input point.',
       'Uneven point spacing makes the same three-point window cover very different ground distances.',
       'Find a sharp bend where the average pulls the corner toward the opposite shore.',
       'Smooth display coordinates with a three-point moving average computed from an unchanged source copy. Keep endpoints and verify the resulting length.'],
      ['catmull-rom','Catmull–Rom interpolation','A cubic span uses neighboring points to set the tangent at each survey vertex. The curve still goes through every dot.',
       'Uniform spacing in the curve parameter can create loops or overshoot where adjacent segments have very different lengths.',
       'Increase survey tolerance. Look for an arc that extends beyond the source bends.',
       'Interpolate the surveyed points with a Catmull–Rom curve. Preserve each control position. Check for loops between short and long segments and compare a centripetal fit if necessary.','uniform cardinal spline'],
      ['basis-spline','Cubic basis spline','Overlapping weighted groups of four controls form a smooth trace. Moving a control affects only a nearby group of spans.',
       'Most interior dots guide the curve from a distance. A marker tied to the raw survey may appear to float off the line.',
       'Compare dots along straight stretches with the ones near corners.',
       'Fit a cubic B-spline to the display path. Keep source points unchanged and clamp endpoints. Check the largest offset where markers attach.','B spline smoothing']
    ]
  });
  chapter({
    group:'Matching polygon edges',legend:'Pier Quarter  ·  20 m per unit',
    question:'Why do cracks open between districts after I simplify them?',selector:'Boundary processing',
    controls:['Tolerance/3 40/ units/One drawing unit represents 20 m.',overlay],
    defaults:[19,1],render:edges,
    links:[post('Coverage simplification','CoverageSimplify'),rdp,['Mapshaper · Shared boundaries','https://github.com/mbloch/mapshaper/wiki/Simplification-Tips']],
    heading:'Two polygons need one border',
    evidence:'The source districts meet on one surveyed line. The independent pass simplifies the north side with the displayed tolerance and the south side with 38% of it. The shared pass reuses a single simplified line. The example integrates gaps and overlaps between the two profiles. PostGIS provides coverage-aware simplification for general polygons with a different removal rule.',
    experiment:'Show the source trace. Raise tolerance and read orange gaps and purple overlaps separately. Switch to a shared border and verify both measures go to zero even where the edge still moves.',
    checks:'Verify every pair of neighboring rings references the same border in opposite order. Compare gap and overlap area separately and test the validity of the full polygon coverage.',
    rows:[
      ['independent-borders','Independent border simplification','When neighboring districts come from separate detail levels, each can keep a different set of bends. White cracks or double fills expose the disagreement.',
       'A valid outline for each district gives no guarantee that the two fit together. A heavier stroke can conceal an error.',
       'Find orange gaps and blue-purple overlaps. Compare their areas below the map.',
       'Reproduce seams between independently simplified district layers. Keep the original boundaries intact. Quantify gaps and overlaps before changing the pipeline.'],
      ['shared-arc','Shared boundary simplification','Simplifying a border once and reusing it for both sides gives the neighboring districts exactly the same bends.',
       'Both districts can still be displaced from the survey. A real network also needs protected junctions and a check for crossings.',
       'Raise tolerance and compare both zero-area readings with the moving edge.',
       'Build shared arcs for neighboring polygons. Simplify each common edge once, reuse it with reversed winding as needed and verify coverage without gaps or overlaps.','topology coverage shared edges cracks slivers']
    ]
  });
  chapter({
    group:'Small islands',question:'How do I keep tiny landmarks legible when zooming out?',
    selector:'Small-area rule',controls:['Threshold radius/4 36/ units/Use the area of this circle as a cutoff.','Map zoom/74 138 2/%',overlay],
    defaults:[16,100,1],render:smallIslands,
    links:[os,['Esri · Automation of Map Generalization, page 9','https://content.esri.com/support/whitepapers/ao_/mapgen.pdf#page=9'],
      ['ArcGIS Pro · Retaining collapsed points','https://pro.arcgis.com/en/pro-app/latest/tool-reference/cartography/simplify-building.htm']],
    heading:'Decide what the player must still know',
    evidence:'The threshold circle supplies a minimum drawn area. Each island is tested separately after zooming, including those outside the crop. A small polygon can disappear, grow about its centroid or become a point. All three are display decisions. The original island remains in the data.',
    experiment:'At 100% zoom, set threshold radius to 16. Look at the islets south of the large island. Hide the red survey and decide whether you can still infer presence, footprint and open channels.',
    checks:'At every zoom, compare the rendered inventory with the source IDs and inspect required landmarks. Confirm that display geometry cannot change collision, measurement or travel data.',
    rows:[
      ['area-elimination','Area elimination','Removing polygons below a drawn area threshold leaves more space for the features that can still be read.',
       'An islet may be small enough to disappear while remaining crucial to the route or story. Give required objects an explicit exception.',
       'Toggle the red trace to reveal the missing islets.',
       'Hide nonessential tiny polygons only at small map scales. Preserve the authoritative layer and required landmarks. Compare the hidden feature list at each zoom.'],
      ['area-exaggeration','Cartographic exaggeration','Growing undersized islands around their centers until each reaches a minimum area can preserve a recognizable outline.',
       'Enlarged land can close a visible channel or overlap another island. Its footprint is no longer measurable.',
       'Look for blue-green outlines that extend beyond the red survey.',
       'Enlarge tiny map landmarks in the display layer only. Keep the centers fixed. Check that useful water gaps and object separation survive.'],
      ['polygon-collapse','Polygon-to-point collapse','Replacing a tiny outline with a single marker preserves the existence and approximate position of an island.',
       'The mark no longer describes the shore. In concave areas a centroid can even fall outside the feature.',
       'Find the blue dots and compare them with the remaining land outlines.',
       'Collapse small polygons to a distinct point symbol below the chosen scale. Keep their IDs and check marker placement against the original footprint.']
    ]
  });
})();
