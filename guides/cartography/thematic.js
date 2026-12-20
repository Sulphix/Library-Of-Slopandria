(() => {
  'use strict';
  const M=window.guide.maps;
  const {chapter,normalizeMap,classification,symbols,schemes,bivariate}=M;
  const arc=(label,page)=>['Esri · '+label,'https://pro.arcgis.com/en/pro-app/latest/help/mapping/layer-properties/'+page+'.htm'];
  const colors=arc('Graduated colors and normalization','graduated-colors');
  const classes=arc('Data classification methods','data-classification-methods');
  const axis=['Axis Maps · Choropleths','https://www.axismaps.com/guide/choropleth'];
  const proportional=arc('Proportional symbols','proportional-symbology');
  const brewer=['ColorBrewer · Scheme types','https://colorbrewer2.org/learnmore/schemes_full.html'];
  const legend='Pier Quarter  ·  24 districts';
  const boost='More bike homes in K/0 1200 25//Add households with bikes to K. Other districts stay fixed.';
  const selected='Probe district/'+M.grid.map(p=>p.id).join(',');
  const text='Labels/District IDs,Values';
  chapter({
    group:'Normalizing the map',legend,selector:'Quantity',
    question:'Does the darkest district have more cyclists or just more households?',start:'local-share',
    controls:[boost,selected,text],defaults:[0,10,1],render:normalizeMap,
    links:[axis,colors,['Geospatial Analysis · Densities and transformations','https://www.spatialanalysisonline.com/HTML/classification_and_clustering.htm']],
    heading:'The denominator defines the claim',
    evidence:'Each simulated household either has at least one bike or has none. A bike home counts once. Counting these homes, dividing by projected land area and dividing by households answer different questions. A fourth view divides by the total bike homes across all 24 districts. Each color ramp runs from zero to the current maximum. Scaling every count by the same denominator cancels out visually on that ramp.',
    experiment:'At zero additions compare F, K and P. Which leads each measure? Increase K by 500, preserving the other districts. Check how a number and its shade can change independently.',
    checks:'Recompute a large and a small district from source totals. Verify numerator, denominator, area units and handling of zero denominators. Compare shaded values with legend labels.',
    rows:[
      ['raw-count-map','Raw counts in areas','A total identifies where the most bike-owning households live. Comparing the painted districts with their numbers exposes a common mapping pitfall.',
       'Big or populous districts can dominate the fill. For counts alone, proportional symbols can avoid implying a local rate.',
       'Find the largest count, then inspect the two numbers for the highlighted district.',
       'Build a raw-count diagnostic alongside a normalized map. Keep counts and boundaries fixed. Check whether the ranking changes after accounting for district size.','absolute totals choropleth'],
      ['areal-density','Areal density','Dividing a count by district area estimates how many bike homes occupy a typical square kilometer. Compact districts can rise in rank.',
       'An average over an entire district hides concentrations and empty space within it. Measurement also depends on the area definition.',
       'Compare F with a much larger polygon. Check the area line on the right.',
       'Shade bike-owning households per square kilometer of land. Preserve the totals. Confirm projected areas and independently recompute the displayed density after rounding.'],
      ['local-share','Local percentage','Dividing bike homes by all homes in the same district shows how common bike ownership is among its households.',
       'A large percentage can represent very few homes. Keep the denominator available when the population is small.',
       'At zero additions find P. Compare its share with its raw count.',
       'Map the share of local households with bikes. Keep district boundaries and both counts available. Check percentages against source counts and distinguish missing from zero.','normalized rate share percent per capita denominator'],
      ['share-of-total','Share of the total','Dividing each district by the same citywide total shows its contribution to the whole. The unrounded shares add to 100%.',
       'Every district shares one denominator, so its rank still follows the count. Here its shade does too because the ramp rescales.',
       'Compare with raw counts. The numbers and legend change while the fill stays alike.',
       'Calculate each district’s contribution to the city total. Preserve raw counts. Verify the shares sum to 100% before rounding and distinguish them from local rates.']
    ]
  });
  chapter({
    group:'Classifying districts',legend,selector:'Class boundaries',
    question:'Why do all the neighborhoods look alike after I add one outlier?',start:'equal-interval',
    controls:['Number of classes/3 7',boost,text],defaults:[5,0,1],render:classification,
    links:[classes,['Geospatial Analysis · Classification','https://www.spatialanalysisonline.com/HTML/classification_and_clustering.htm']],
    reading:{'fisher-jenks':[['PySAL · Fisher–Jenks','https://pysal.org/mapclassify/generated/mapclassify.FisherJenks.html']],
      'largest-gaps':[['PySAL · Maximum breaks','https://pysal.org/mapclassify/generated/mapclassify.MaximumBreaks.html']]},
    heading:'A different break can redraw a neighborhood',
    evidence:'Each bike-home density is rounded to a whole unit before classification. The key lists inclusive upper limits and the number of districts in each class. Equal-interval and log boundaries round down to the last eligible integer. Quantiles use ceiling ranks. The largest-gaps version cuts at the lower end of each gap. This lab recomputes breaks whenever an observation changes.',
    experiment:'Start with five classes and no new homes. Add 1,200 to district K. Compare the number of empty classes and where ordinary values land. For a time series, repeat with fixed breaks before claiming a real change.',
    checks:'Sort the original values and inspect both sides of each break. Keep ties together. Reconcile all class frequencies, test an extreme value and use shared breaks across maps intended for direct comparison.',
    rows:[
      ['equal-interval','Equal intervals','Dividing the full value range into equal numerical widths gives comparable steps. A single extreme value lengthens every interval.',
       'Many districts can pile into one color while several classes stand empty. Their data still differ.',
       'Raise the additions to K. Compare the first two frequency bars.',
       'Build equal-width density classes across the observed range. Preserve the minimum and maximum. Show every class, including empty ones, and inspect a high outlier.'],
      ['quantile-map','Quantile classes','Splitting sorted districts at regular rank intervals spreads the observations across the palette.',
       'A small change can move two near-equal districts into different classes. The numerical size of a class varies and ties can upset the balance.',
       'Use four classes. Compare the similar frequencies with the unequal value gaps.',
       'Classify districts by sorted rank and retain ties. Keep the source values visible. Compare numerical spread and counts for every class.','quantile choropleth quartile equal frequency'],
      ['fisher-jenks','Fisher–Jenks natural breaks','A dynamic program groups adjacent sorted values to minimize total squared differences from their class means. A lone extreme value can earn its own class.',
       'New data can move every break. Matching colors across separately fitted years can hide a real change or suggest a false one.',
       'Follow the last occupied interval as K becomes an outlier.',
       'Compute exact Fisher–Jenks breaks over sorted densities. Keep the class count fixed. Check within-class error against alternative splits and reuse the scale for direct comparisons.','Jenks optimization k means natural breaks'],
      ['log-interval','Logarithmic intervals','Equal steps after taking logarithms correspond to equal ratios. This spreads small positive values while compressing large ones.',
       'Zero and negative values need an explicit policy. A color step represents multiplication, so a reader can misread it as a fixed increase.',
       'Look for small differences between the first upper bounds and large gaps at the top.',
       'Use equal intervals in log space for strictly positive values. Keep labels in original units and handle zeros separately. Check ratios between adjacent boundaries before rounding.'],
      ['largest-gaps','Largest-gap breaks','Cutting at the widest gaps between consecutive observations separates values where there is the most empty number space.',
       'A dense cluster can remain one very large class. Tied gaps need an explicit rule, and small changes can move a boundary.',
       'Compare with Fisher–Jenks at five classes. Check whether the middle groups split at the same values.',
       'Split the sorted list at the largest adjacent gaps, preferring earlier ties. Preserve original values. Check the selected gaps and class counts against an independently sorted list.','maximum breaks']
    ]
  });
  chapter({
    group:'Symbols for totals',legend,selector:'Size encoding',question:'Should a marker for four times the count be four times wider?',
    controls:['Largest symbol/15 37/ units/Circle radius or same-area square equivalent.',boost,'Fill opacity/30 100 5/%'],
    defaults:[31,250,80],render:symbols,
    links:[proportional,arc('Graduated symbols','graduated-symbols'),['Axis Maps · Proportional symbols','https://www.axismaps.com/guide/proportional-symbols']],
    heading:'A radius changes two dimensions at once',
    evidence:'Both continuous views set filled area proportional to bike homes. Radius and side scale with the square root of the count. The classed view uses five fixed count intervals and five evenly spaced radii. Large marks draw first. The overlap count tests the filled shapes, excluding edge strokes. Outlines and perception can still alter apparent size.',
    experiment:'Set the largest radius to 37. Compare the overlaps between circles and squares. Reduce opacity to reveal covered marks. Add bike homes to K and check whether other symbols rescale.',
    checks:'Use a known pair of counts in a four-to-one ratio. Verify area or the selected class encoding, inspect overlap and confirm that legend samples share the map’s size function.',
    rows:[
      ['proportional-circles','Proportional circles','Multiplying a count by four doubles its circle radius. The filled area then grows by exactly four.',
       'Readers can underestimate differences between large circles. Occlusion and the chosen size range also affect judgment.',
       'Compare sample areas and the smallest marks around the largest circles.',
       'Scale circle area to absolute counts using a square-root radius. Keep centers and totals fixed. Validate a known ratio and count occluded neighbors.'],
      ['proportional-squares','Proportional squares','A square can encode the same area as a circle with a shorter overall width. Parallel edges make the side lengths easy to compare.',
       'Corners can collide diagonally even where circles leave a gap. Equal area does not guarantee equal apparent size across shapes.',
       'Switch from circles without moving the largest-symbol slider. Compare the collision count.',
       'Use axis-aligned squares with the same filled area per unit as the existing circles. Preserve locations. Check both area ratios and corner overlap.'],
      ['graduated-symbols','Graduated symbol classes','A short ladder of fixed sizes lets the reader identify a range with a matching legend example.',
       'All values inside one class look identical. Large jumps at a boundary can exaggerate small numerical changes.',
       'Find points sharing the same size and compare the five legend intervals.',
       'Assign fixed marker sizes to explicit count intervals. Keep the original value inspectable. Check both sides of every boundary and label the open upper class.']
    ]
  });
  chapter({
    group:'Quantitative map color',legend,selector:'Color rule',
    question:'How do I make a target stand out without hiding the range?',
    controls:['Scenario progress/0 100 5/%/Interpolate fictional rates between two surveys.',
      'Target share/20 60/%',text],defaults:[100,40,1],render:schemes,
    links:[brewer,colors],
    heading:'Decide what the midpoint means',
    evidence:'These are original ramps illustrating ColorBrewer’s distinction between ordered and diverging schemes. Scenario progress linearly interpolates two sets of local ownership rates and rounds to whole percentages. The sequential ramp spans zero to 80%. The diverging ramp reaches full strength 45 percentage points from the target on either side. The two-bin map compares each rounded value directly with the target.',
    experiment:'Move the target without changing the scenario. Which fills stay fixed? Count the districts at or above the target. Then compare a small and a large shortfall.',
    checks:'Confirm the legend on either side of the reference value and exactly at it. Verify the numerical scale stays consistent across panels and inspect lightness in grayscale.',
    rows:[
      ['sequential-ramp','Sequential choropleth','An ordered change from light to dark lets the eye scan for lower and higher values along one continuous scale.',
       'The reference is only a mark on the legend. The fill alone will not flag an exact pass or fail.',
       'Move the target. The key marker and count change while district colors hold steady.',
       'Use a fixed sequential ramp for local percentages. Preserve the common range and source values. Check that increasing values move consistently through the legend.'],
      ['diverging-map','Diverging target map','A pale middle marks the reference value. Warmer and cooler sides encode the direction of the difference while strength shows its size.',
       'An arbitrary midpoint implies a meaningful norm. Values beyond the ramp ends share the final color.',
       'Change the target. Look for districts passing through the pale center.',
       'Center a diverging map on the stated target. Preserve the same span in both directions. Check equal positive and negative departures and disclose clipping.'],
      ['threshold-map','Threshold map','Two fills split districts by a clear decision rule. A viewer can count all places meeting the target without estimating shades.',
       'A tiny change at the cutoff flips the whole district. Values far from the target become indistinguishable from close ones on the same side.',
       'Raise the target one point at a time and watch the count step down.',
       'Color districts by whether the rounded rate meets or exceeds the target. Preserve the rate labels. Check values one step below, exactly on and one step above the threshold.']
    ]
  });
  chapter({
    group:'Two measures on one map',legend,selector:'Joint encoding',
    question:'Which places have both dense housing and high bike ownership?',
    controls:['Share midpoint/18 58/%/Middle class extends 12 percentage points each way.',
      'Density midpoint/130 500 10//Middle class runs from 70% to just under 130% of this many homes per km².',
      'Class labels/Hide,Show//Read the column first, then the row, starting at bottom left.'],
    defaults:[32,300,1],render:bivariate,
    links:[arc('Bivariate colors','bivariate-colors'),classes,proportional],
    heading:'Read the key across and then up',
    evidence:'The x dimension is the fraction of homes with a bike. The y dimension is all homes per square kilometer. Each has three classes, making nine combinations. The key shows the middle class bounds. A value exactly on a boundary belongs to the higher class. The symbols in the two overlays encode classes, so their areas do not represent exact numerical ratios.',
    experiment:'Find class 3·3 in all three views. Move the density boundary and keep share fixed. Verify that only the second class number changes. Then hide the numbers and try again.',
    checks:'Recompute both class IDs and compare their order with the legend. Confirm all nine combinations have a readable key, and provide separate maps or values if the pair is ambiguous.',
    rows:[
      ['bivariate-choropleth','Bivariate choropleth','A two-dimensional color key lets one district show a combination of two values. The upper right represents high values of both.',
       'Nine shades are harder to separate than a short single ramp. Middle combinations may look alike on small screens.',
       'Read the class pairs from bottom left. Match the top-right color with the darkest mixed districts.',
       'Create a three-by-three bivariate key. Preserve both source values. Label each axis and check all high-high districts against the records.'],
      ['symbol-over-fill','Symbols over a fill','A warm area fill represents bike share. A separate circle class represents housing density. The two visual channels can be read independently.',
       'Large symbols may hide the background value, especially inside small polygons. Overlap can obscure the class.',
       'Track a row of the legend. The circle holds its size while the fill changes.',
       'Encode one measure in three fill levels and the other with three marker sizes. Keep class breaks fixed. Check whether every background remains visible beneath its symbol.'],
      ['counted-glyphs','Counted glyph overlay','One to three small strokes show the bike-share class over a density fill. The count adds a cue when two hues are hard to tell apart.',
       'Counting narrow strokes becomes difficult at small sizes. Readers may mistake ordinal levels for exact totals.',
       'Move across the bottom row of the legend and count the orange strokes.',
       'Add a countable class glyph over the area fill. Keep the two scales separate. Check all three stroke counts at target size and explain the ordinal key.']
    ]
  });
})();
