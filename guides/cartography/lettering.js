(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,placement,areaName,riverLabel,backgrounds,markers}=M;
  const os=['Ordnance Survey · Text on maps','https://docs.os.uk/more-than-maps/geographic-data-visualisation/guide-to-cartography/text-on-maps'];
  const mapbox=['Mapbox · Collision detection and alternative anchors','https://docs.mapbox.com/help/dive-deeper/optimize-map-label-placement/'];
  const arc=(label,page)=>['Esri · '+label,'https://pro.arcgis.com/en/pro-app/latest/help/mapping/'+page+'.htm'];
  chapter({
    group:'Crowded place names',selector:'Fallback',
    question:'Which town names should survive when a map gets crowded?',start:'variable-anchor',
    controls:['Type size/11 25/ units','Clear margin/1 10/ units/Reserve this space on every side of the name.',
      'Collision overlay/Hide,Show//Green is the first position, amber an alternate and red an unplaced town.'],
    defaults:[17,4,1],render:placement,
    links:[mapbox,arc('Alternative text and abbreviation dictionaries','text/abbreviate-and-truncate-labels'),os],
    heading:'A fallback changes who wins the next space',
    evidence:'The same 24 ports use test names extended with Harbor or Point. Each reserves space for its dot. A greedy pass in descending port rank tries northeast first. It accepts a measured text width and a height estimated from the selected type size, with a margin on all four sides. Amber boxes moved. A red ring means the label could not be placed. The number of names can vary with fonts.',
    experiment:'Set the type to 17. Compare one anchor with eight and with shortening. Raise the margin. Check which individual ports stay named, even if the total increases.',
    checks:'Replay a dense viewport at the largest supported text size. Verify that accepted rectangles stay in bounds, required symbols remain visible and hidden names have an alternate way to be read.',
    rows:[
      ['fixed-anchor','Fixed label anchor','A consistent corner makes the link between symbol and name predictable. Testing that rectangle before drawing suppresses collisions.',
       'One blocked corner can hide a name even if there is plenty of room on the other side.',
       'Look for red rings along the north shore with a clear space to their left.',
       'Place names northeast of ranked town markers, rejecting collisions and frame overflows. Preserve all point symbols. Count hidden labels and check the essential ports.'],
      ['variable-anchor','Variable label anchors','Trying other corners and sides before giving up can reveal more town names without reducing the type size.',
       'Taking the first open slot is a local decision. A name can jump sides while panning or block a later one.',
       'Compare amber positions with the original northeast slot and check nearby dots.',
       'Try ordered alternative anchors for town names. Preserve type size, priority and marker clearance. Check visibility and label movement near the edges at multiple zooms.','candidate positions conflict greedy collision label'],
      ['label-abbreviation','Label abbreviation fallback','A shorter approved name needs less horizontal room. The full form gets the first chance in all positions before the short one is tried.',
       'A short form can become ambiguous or unfamiliar. Two different names can collapse to the same code.',
       'Increase the type until Hbr or Pt appears. Read the number of names shortened.',
       'Add reviewed abbreviations only when full labels cannot fit. Keep the full accessible name and stable place ID. Check for duplicate or unclear short forms at the densest scale.']
    ]
  });
  chapter({
    group:'Names inside polygons',question:'Why does an island name land in the water?',selector:'Anchor',
    start:'interior-clearance',controls:['Inlet depth/190 340 5/ units','North arm/84 142 2/ units','Label size/12 40 2/ units'],
    defaults:[295,106,26],render:areaName,
    links:[['PostGIS · Polygon centroid','https://postgis.net/docs/ST_Centroid.html'],
      ['PostGIS · Interior representative point','https://postgis.net/docs/ST_PointOnSurface.html'],
      ['Mapbox · Pole of inaccessibility','https://github.com/mapbox/polylabel']],
    heading:'Center of mass and room for a word answer different questions',
    evidence:'The red point anchors the label. The circle reaches the closest boundary. The scanline example bisects the widest land interval on the middle row. It illustrates one interior-point heuristic. The clearance search bounds the best possible result in each cell by its center distance plus half its diagonal and refines to half a drawing unit. A label box fitting inside an interior disk is sufficient for clearance. A wider box still needs a direct check.',
    experiment:'Deepen the inlet until a central label lies over water. Compare the interior points and enlarge the type. Check how a point can be inside while part of the word extends beyond land.',
    checks:'Test a concave feature, a polygon with holes and a narrow feature. Check both the anchor and the entire text footprint. Use a leader or a reviewed fallback when the box cannot fit.',
    rows:[
      ['extent-center','Bounding-box center','Halfway between the extreme coordinates gives a cheap center for a rectangular map extent.',
       'The rectangle includes the empty inlet. Its midpoint can sit far from the feature itself.',
       'Find the dashed rectangle. The red point stays put as the bay grows.',
       'Place a diagnostic marker at the bounding-box center. Preserve the polygon. Test whether the candidate is inside before using it as a place-name anchor.'],
      ['area-centroid','Polygon centroid','The area-weighted balance point moves toward the broader parts of a district. It is independent of how densely a straight edge was sampled.',
       'The centroid of a concave shape can fall outside it. A correct center of mass can be a poor name anchor.',
       'Change the width of the northern arm and watch the red point shift toward it.',
       'Compute the area centroid of projected polygons. Preserve rings and holes. Check containment, and compare the result against the bounding-box center on concave areas.'],
      ['scanline-point','Scanline interior point','The middle of a continuous land interval on a horizontal slice places the anchor inside this island.',
       'A wide interval left to right can be thin vertically. The chosen row can miss a better pocket nearby.',
       'Compare the horizontal test row with the nearest boundary circle.',
       'Choose the midpoint of the widest interior interval on a trial row. Keep the outline intact. Verify containment and vertical text clearance before accepting the point.','point on surface representative point label'],
      ['interior-clearance','Pole of inaccessibility','Searching for the interior point farthest from the boundary finds the largest available disk, even in a deeply indented shape.',
       'A long name needs a rectangle. The largest disk can favor a round lobe on one side of the island.',
       'Compare the edge distance with the box half-diagonal. Watch the best lobe change as the inlet grows.',
       'Use a maximum-clearance label anchor for concave islands. Preserve source shape and holes. Choose a search tolerance in map units and verify the actual word fits.','polylabel largest inscribed circle best label position']
    ]
  });
  chapter({
    group:'Names along a river',question:'How do I make a river name follow its bends?',selector:'Baseline',
    controls:['Bend amplitude/18 112 2/ units','Type size/13 28/ units','Shift along line/-15 15/%/Move the anchor along cumulative line length.'],
    defaults:[60,21,2],render:riverLabel,
    links:[os,arc('Repeat labels along features','text/repeat-labels-along-and-within-features'),
      ['Mapbox · Line labels, spacing and maximum angle','https://docs.mapbox.com/style-spec/reference/layers/']],
    heading:'Read the curve at the size of the name',
    evidence:'A red dot marks each label anchor. The tangent comes from nearby path samples. Curved lettering advances by measured glyph widths along a parallel baseline and turns each glyph to its local direction. The repeated version places three names by distance. This Latin-letter illustration omits complex script shaping and automatic conflict resolution.',
    experiment:'Set the amplitude to 60 and move the anchor across a bend. Compare the curve with a rigid line. Increase type and inspect letter spacing, then consider whether a gentler part of the river would be better.',
    checks:'Inspect the word at final display size along a straight reach, a sharp bend and near a junction. Verify reading direction, association, glyph spacing and visibility when cropped.',
    rows:[
      ['horizontal-label','Horizontal line label','A horizontal baseline keeps a familiar reading direction and costs little space vertically.',
       'On a steep reach the word can cross the river or seem to describe an area on either bank.',
       'Shift the dot along a steep section and inspect both ends of the word.',
       'Keep short stream names horizontal over gentle reaches. Preserve river geometry and check that each word belongs unambiguously to one line.'],
      ['tangent-label','Tangent-aligned label','Turning the whole word to match one short part of the river gives a directional cue while keeping the glyphs on a straight line.',
       'The ends can drift away from a sharply curving channel because one angle represents the whole word.',
       'Move the mark from a straight section to a crest. Watch the end letters.',
       'Rotate each label as a single unit to match its anchor tangent. Keep it upright and verify both ends remain close to the intended segment.'],
      ['curved-label','Curved river lettering','Advancing letters by distance along a gentle curve links a name to its river through changes of direction.',
       'Strong turns can make neighboring letters overlap or fan apart. Complex scripts require shaping before following the path.',
       'Move the anchor and track the largest angle change between letters.',
       'Follow a river with shaped text on a gentle path. Preserve the name and flow geometry. Reject placements with crowded glyphs or extreme turns and show a readable fallback.'],
      ['repeated-label','Repeated line labels','Spacing a name along a long feature puts a reminder inside more cropped views, especially near branches.',
       'Repeats too close together can resemble separate objects. The shortest visible span and local clutter matter.',
       'Cover the middle third. Check whether each side still identifies the main river.',
       'Repeat a river label by screen distance. Preserve feature identity. Test short viewports, major forks and the minimum gap between repeats.']
    ]
  });
  chapter({
    group:'Type over linework',question:'How can I clear a street name without hiding the route?',selector:'Treatment',
    controls:['Letter size/24 66 2/ units','Clearance/1 18/ units','Local streets/3 19'],
    defaults:[46,6,11],render:backgrounds,
    links:[os,arc('Text symbols','layer-properties/text-symbols'),arc('Layer masking','layer-properties/use-a-masking-layer')],
    heading:'Choose which information can disappear beneath the letters',
    evidence:'The orange route and the thin local streets cross the same name. The halo follows the glyph contours. The shield fills a rounded rectangle. The selective mask clips local street strokes only, leaving the route, blocks and roads outside the rectangle untouched. The red dashed rectangle shows the mask boundary.',
    experiment:'Raise the number of streets. Compare the letter interiors and the visible orange route under each treatment. Increase clearance just enough to separate strokes and count what disappears.',
    checks:'Inspect narrow letter openings, background crossings and protected routes at final size. Confirm legibility in both light and dark contexts and verify that critical underlying geometry remains traceable.',
    rows:[
      ['text-halo','Map text halo','A contrasting outline follows each letter, isolating its strokes while leaving more of the map visible between words.',
       'Thick halos merge into a patch and can erase small symbols near the word.',
       'Look between the letters and inside the open parts of North Pier.',
       'Add a restrained contrasting halo to map labels. Keep typography and positions fixed. Verify stroke separation and visible crossings at the smallest scale.'],
      ['label-shield','Opaque label shield','A filled enclosure gives the entire label a stable background independent of the streets below.',
       'The rectangle also hides the route beneath its empty spaces. It may read as an object rather than an annotation.',
       'Raise clearance. Trace where the orange route appears to stop and resume.',
       'Place the short route name on an opaque shield. Preserve its anchor and letter size. Check background contrast and confirm the route can still be followed past the enclosure.'],
      ['selective-mask','Selective layer mask','Suppressing only the competing street strokes inside the label area keeps the main route visible through the gaps.',
       'A protected line can still clash with the type. Selective masking works only when the high-priority layers remain legible together.',
       'The thin white streets stop at the dashed box. The orange route continues.',
       'Mask the minor street layer beneath the label. Preserve the primary route and all source geometry. Inspect the mask edges and confirm the main path stays continuous.']
    ]
  });
  chapter({
    group:'Crowded point symbols',question:'How do I show several places at almost the same location?',selector:'Overlap rule',
    controls:['Group radius/18 104 2/ units','Map zoom/90 186 2/%','Original dots/Hide,Show//Small red dots mark original positions.'],
    defaults:[64,114,1],render:markers,
    links:[mapbox,arc('Aggregate features into clusters','layer-properties/aggregate-features-into-clusters'),
      ['Esri · Disperse markers','https://pro.arcgis.com/en/pro-app/latest/tool-reference/cartography/disperse-markers.htm']],
    heading:'A missing dot, a count and a displaced mark mean different things',
    evidence:'Only ports inside a 20-unit viewport margin enter this exercise. Ranked ports create groups. Each later port joins the nearest existing seed within the radius, or starts a group. The first treatment retains that seed. Clusters display member count at the mean location. The radial spread uses leaders to link each dot to its source. These are illustrative placement rules, not a reconstruction of a vendor algorithm.',
    experiment:'Raise the radius and compare all three views at the same zoom. Count how many locations are explicit and how many records are represented. Zoom until a cluster splits.',
    checks:'Verify coverage at wide and close scales. Reconcile retained, hidden or grouped IDs with the input set. Confirm that selection recovers the intended source feature and inspect edge clipping.',
    rows:[
      ['priority-thinning','Priority thinning','Showing just the highest-ranked member of a close group keeps important locations visible at a glance.',
       'A viewer can mistake the hidden members for an absence of places. Suppression can systematically favor one kind of landmark.',
       'Look for unaccompanied red source dots near each large mark.',
       'Thin overlapping map markers by explicit importance. Preserve the full feature set and selection path. Check which destinations disappear at each zoom.'],
      ['point-cluster','Count clusters','A single numbered symbol stands for several nearby points. It preserves their count while freeing space.',
       'The cluster center may fall in water. Its number describes the chosen grouping radius and zoom, not a fixed geographical district.',
       'Add the numbered circles and the single dots. Compare with the eligible count.',
       'Cluster nearby markers by display scale. Preserve IDs and count singletons once. Validate totals before and after zooming, including clusters near the frame.'],
      ['radial-displacement','Radial marker displacement','Spreading a group around a ring gives each member a separate target. Leaders identify the true positions.',
       'The new positions are diagrammatic. Crowded groups can produce tangled leaders or new collisions.',
       'Follow the thin red leaders between displaced markers and the original dots.',
       'Expand dense point groups into a ring of selectable symbols. Preserve source coordinates and IDs. Verify leader endpoints, target spacing and viewport margins.','spiderfy spiderfying point displacement']
    ]
  });
})();
