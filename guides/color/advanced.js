(() => {
  'use strict';
  const {image,family}=window.spectrum;
  image('strength','Saturation by range','How do I make the quieter colors stronger without clipping the vivid ones?','Affect',
    ['Change/-100 150 5/%/Multiply color distance in the selected range.','Base saturation/25 150 5/%/Set the overall amount first.'],[65,100],
    'curves primary clf',
    'Saturation controls can target different pixels',
    'The global formula moves each channel along a line away from weighted luma. Selective versions use a weight based on input HSV saturation or luma. These curves approximate the intent of grading tools. The height of the line shows the selection before the change. Inspect out-of-range pixels as well as color intensity.',
    'Leave Base saturation at 100. Pin the global boost. Compare a boost concentrated in quiet colors, then one concentrated in the most vivid areas.',
    'On the same frame test a neutral patch, a pale surface and an already saturated accent. Check luma before clipping and report how many channels exceed range.',
    [
      ['cdl-saturation','CDL saturation','Scaling each channel’s distance from weighted luma strengthens or weakens color while holding that weighted sum fixed until clipping.','Clipping a single channel breaks the luma guarantee. Vivid accents can lose internal shading.','Keep the base at 100. Set Change to −100 to leave only luma.','Adjust CDL saturation after the primary corrections. Preserve weighted luma before clamping. Inspect strong colors for channel loss.'],
      ['vibrance','Low-saturation boost','Fading the correction out as saturation rises gives quiet colors more of the boost. A neutral has no color direction to amplify.','Products use different vibrance rules. This demo has no skin-tone detection and may amplify unwanted casts.','Compare the pale cup with the nearly saturated orange peel.','Boost less saturated pixels using a smooth falloff. Preserve vivid areas and true neutrals. Check shadows for unwanted casts.'],
      ['luma-vs-sat','Luma versus saturation','A band of middle brightness gets most of the change, leaving shadows and bright reflections relatively stable.','Luma follows code weights. A deep blue can fall outside the selected band even when it looks vivid.','Follow the weight along the graph from dark to bright. Compare the shaded and lit sides of the kettle.','Weight saturation by input luma. Preserve deep shadows and strong highlights. Verify the transition across the midtones.'],
      ['sat-vs-sat','Saturation versus saturation','Targeting pixels that are already colorful lets you restrain loud accents while leaving the near-neutral parts alone.','A highly saturated object can still contain pale highlights that fall outside the key.','Try a strong negative change. Compare orange peel with the highlights on the cup.','Reduce the strongest saturation values. Leave muted tones intact. Check the edges of highlights for uneven color.']
    ],{probe:5});
  image('mixers','Mixing channels','Why did my neutral gray turn pink after mixing channels?','Row operation',
    ['Contribution/0 100 5/%/The next channel supplies the contribution. The cycle is red, green, blue, red.','Output channel/Red,Green,Blue'],[55,0],
    'mixer clf',
    'One row of a color matrix',
    'The demo changes a single output. Red borrows green, green borrows blue, and blue borrows red. A row summing to one preserves equal channels on a neutral input. Addition raises that sum and subtraction lowers it. The parade makes it easier to see which channel clips.',
    'Use a red output and probe the porcelain. Compare replacing 55% of red with green to adding that much green. Switch to subtraction to inspect the darkest region.',
    'Probe neutral steps and individual primary colors. Confirm the output row matches its coefficients, check the unchanged channels and inspect values beyond the valid range.',
    [
      ['channel-replace','Normalized channel mix','Replacing some of a channel with the same share of a second channel keeps a neutral patch neutral. The two weights still sum to one.','Preserving gray does not preserve hue. Mixed colors with unequal inputs can move a long way.','Compare the small change in the cup to the much stronger change in the wall.','Use a row-normalized channel mix. Keep the two unselected outputs unchanged. Verify equal channel values remain equal.'],
      ['channel-add','Additive channel mix','A positive cross-channel term without compensation raises the selected output even in neutral regions.','Bright neutrals can clip first. A global tint may be undesirable if only colored objects should move.','Choose Red and inspect the color gained by the bright cup.','Add the requested input contribution to one channel. Retain the original term. Verify the new row sum and check brightest patches.'],
      ['channel-subtract','Negative channel coefficient','Subtracting one channel from another makes their differences stand out. Similar values can nearly cancel.','An unsigned output cannot show negative values. Several distinct colors may collapse to zero.','Check the lower edge of the selected parade trace as contribution increases.','Use a negative cross-channel contribution. Keep working values signed until output. Inspect where clipping hides distinct values.']
    ],{probe:5});
  image('whites','Adapting a reference white','Why do two white balance methods agree on paper and disagree on paint?','Scale in',
    ['White shift/0 100 5/%/Move the reference in XYZ from daylight D65 to D50.'],[100],
    'adapt calibration spaces',
    'Matching the white does not determine the whole transform',
    'Each operation maps the D65 reference toward D50 in a different coordinate system. The first uses channel gains in linear sRGB. Bradford uses a cone-response basis and the third scales XYZ components independently. The study deliberately shows the changed white on the original sRGB display. This is a transform comparison and omits the return adaptation that a managed viewer may use.',
    'Probe a near-neutral highlight and then the saturated vase. Keep the same white shift and compare how much each method moves the blue.',
    'Transform the source white and verify its XYZ coordinates against the destination. Then compare a saturated patch and reverse the matrix before clamping to test the round trip.',
    [
      ['rgb-white-gains','White balance by channel gains','Independent gains can send a neutral to the chosen reference white with very little computation.','Those gains depend on the input primaries. Reusing the same numbers in another RGB space changes the result.','Try a half-strength shift, then compare the cobalt glaze with Bradford.','Apply white-balance gains in the named linear RGB basis. Preserve the source data. Verify the target neutral and inspect saturated surfaces.'],
      ['bradford','Bradford chromatic adaptation','Bradford moves XYZ into a response space, scales the three coordinates using the two whites and returns to XYZ. Colored samples follow that same mapping.','A single assumed white cannot correct multiple illuminants in different parts of the scene. The result also depends on the chosen adaptation model.','Compare the cup and blue vase at the D50 end of the slider.','Compute a Bradford matrix from the two white points. Apply it in XYZ. Verify the white match and the inverse transformation on unclipped samples.'],
      ['xyz-white-scale','XYZ white scaling','Scaling each tristimulus value by the destination-to-source white ratio offers a simple reference adaptation.','Independent X, Y and Z scaling can move saturated colors differently from a cone-response model.','Watch the blue channel and the out-of-range fraction. Compare the same neutral with RGB gains.','Build an XYZ-scaling reference between the two whites. Preserve the input profile. Compare neutral and saturated samples with Bradford.']
    ],{probe:6});
  const preview='Preview/Result,Selection';
  image('window','Spatial color windows','Can I desaturate a region without keying by color?','Window',
    ['Center X/5 95 1/%/Move the mask across the image.','Center Y/5 95 1/%/Move it down.','Radius/5 45 1/%/Distance from center as a share of image width.','Feather/1 25 1/%/Width of the falloff beyond the full-strength region.',preview],[39,59,15,7,0],
    'primary resolve',
    'A window selects by position',
    'Each window mixes toward grayscale with a smooth boundary. The curve shows one row through its center. The image is static. A window on a moving shot also needs tracking or animated control points. A geometric window can include unrelated objects at the same position.',
    'Preview the selection and adjust its radius. Move the center from the kettle to the fruit, then lower the feather to see the edge. Invert and compare.',
    'Check the matte at full size, especially along its transition. Compare the subject and the adjacent background. For moving shots verify several frames before and after the edit.',
    [
      ['round-window','Circular color window','Using radius to weight the correction wraps a round region with a consistent soft edge.','A circle rarely follows an entire silhouette. Watch for an unintended halo on the background.','Switch to Selection. Find the flat center and curved falloff on the graph.','Place a feathered circular correction window on the subject. Preserve the surroundings. Inspect the falloff wherever the object meets its background.'],
      ['box-window','Rectangular color window','A box measures how far a point reaches along the more distant axis. The result fits straight-edged regions better than a circle.','This version has square corners. Strong falloff can reveal those corners on organic subjects.','Compare the lower corners around the kettle against the circular version.','Apply a box-shaped color window. Keep its center and width consistent with the circular comparison. Verify the corners and outer mask limit.'],
      ['outside-window','Outside correction','Inverting the mask makes the surroundings take the change while the protected center retains its color.','Off-center subjects can spill through the boundary. Extended objects may need more than one shape.','Move the protected area and inspect where the fruit regains its original color.','Invert a feathered window to grade the surroundings. Preserve the subject. Check that the two opposite weights sum to one at the boundary.']
    ]);
  image('combine','Combining keys','What if two objects have the same orange color?','Combine',
    ['Key hue/0 355 5/°/Select a band around this hue.','Window radius/5 50 1/%/Vary the fixed circle centered on the kettle.',preview],[30,23,0],
    'primary secondary',
    'A color qualification and a location test',
    'A hue key can select both the oranges and the kettle. A window can include everything around the kettle. Here the intersection multiplies their weights, the union keeps the stronger one, and subtraction multiplies the hue key by the inverse of the window. Soft masks can use different combining formulas in different tools.',
    'Compare the three selections first. Open the window until it reaches the tangerines. Then show the results to see where color disappears.',
    'Test pixels inside the hue range only, inside the shape only, in both and in neither. Inspect the soft overlap and ensure all weights stay between zero and one.',
    [
      ['key-intersection','Intersecting a key and window','Requiring both the right color and the right location helps isolate an object from a similarly colored neighbor.','Two soft masks multiplied together produce a weaker edge. A thin rim can escape the adjustment.','Look at the fruit below the kettle as you reduce the circle.','Multiply the hue key by the location mask. Keep similar colors outside the window untouched. Inspect soft edges and reflections.'],
      ['key-union','Joining two selections','Taking the higher of two mask values includes regions reached by either selection without double-strength overlap.','A key that leaks into an unwanted color will still leak after the union.','In Selection, find the circular region plus similarly colored pixels outside it.','Use the maximum of the two matte weights. Preserve overlap strength. Verify both isolated sets and the shared region.'],
      ['key-subtract','Subtracting a holdout','A protected shape removes part of a color selection. This can leave the fruit selected while the kettle keeps its color.','A holdout that is too broad can protect nearby pixels you meant to change.','Look for a dark circular cutout inside an otherwise bright selection.','Multiply the color selection by an inverted holdout. Preserve the protected subject and check where the holdout reaches adjacent objects.']
    ],{probe:4});
  image('order','Correction order','Why did my second correction miss the object I just recolored?','Processing order',
    ['Hue turn/10 205 5/°/Rotate the selected orange pixels.','Light adjustment/-2 2 0.25/ stops/Scale the light through the orange selection.'],[115,-1.25],
    'primary curves secondary',
    'Which image supplies the key?',
    'A serial correction can sample the output of the previous operation. A saved mask can instead refer to the unaltered image. This model combines a rotation and a light gain. It illustrates the dependency explicitly. Some applications calculate multiple curves together from the same input.',
    'Pin the first order. Rotate orange into green. Watch which pixels respond to Light adjustment. Then use the original key on the recolored picture.',
    'Record the image from which each matte is derived. Apply the same two operations in both orders. Verify the target after a large hue rotation and compare soft boundary pixels.',
    [
      ['serial-rekey','Keying after a hue change','Recomputing an orange key after shifting orange away means many former targets no longer receive the next correction.','A different object may enter the range and inherit an adjustment intended for the first one.','Change Light adjustment and see how little the rotated kettle responds.','Rotate the selected color, then sample a new key from the result. Keep the hue range fixed. Verify which objects enter or leave it.'],
      ['grade-before-rotate','Adjusting light before hue','Applying light gain first lets the original color qualify. The rotation then samples the resulting colors.','Strong exposure changes can alter the hue or saturation used for the next key. The order can affect edges.','Compare the darkest colored edge of the kettle after changing the gain.','Grade the source color before the hue rotation. Keep the two adjustments fixed and compare which edge pixels qualify for the second operation.'],
      ['saved-key','Reusing a source matte','Taking the selection from the original and carrying it forward keeps the correction attached to the original target through a color change.','A matte saved in image coordinates becomes misaligned after a crop, warp or change of viewpoint.','Watch the rotated kettle darken as the light slider drops.','Save the original hue mask and apply it after the color change. Preserve registration. Verify the intended pixels are still selected even at a large turn.']
    ]);
})();

(() => {
  'use strict';
  const {image,family}=window.spectrum;
  image('quant','Quantization and banding','How can fewer color levels look smoother when I add noise?','Quantization',
    ['Bits per channel/2 7 1/ bits/Three bits allow eight codes in each channel.'],[3],
    'precision dither',
    'Where does a rounding error go?',
    'Every method writes the same number of possible levels. A direct round sends repeated values to one level. A changing threshold distributes some of them to adjacent levels. Both dithered versions share a threshold across R, G and B to keep neutral pixels neutral. They operate on encoded numbers and repeat exactly when replayed.',
    'Use three bits and compare the teal wall. Zoom in to distinguish the fixed tile from irregular grain. Raise the bit depth before judging the whole frame.',
    'Count the output levels on a neutral ramp. Check flat regions for a visible pattern and measure a region’s mean before and after rounding. Inspect at final size.',
    [
      ['channel-quantization','Channel quantization','Rounding each channel to fewer levels makes similar colors land on the same step. A gradual wall becomes bands of flat color.','Images that already contain grain may hide the steps. Raising precision after export cannot recover the lost values.','Inspect the wall and the circular falloff on the kettle.','Reduce the code precision per channel with nearest-level rounding. Keep the display transform fixed. Count distinct output levels and inspect banding.'],
      ['random-threshold','Stochastic rounding','A repeatable random threshold scatters rounding decisions so the average over an area can stay close to its original code.','The remaining grain can draw attention or cost more to compress. A changing seed can create flicker in motion.','Compare the wall’s steps with the fine grain between them.','Distribute quantization error using a seeded threshold. Preserve neutral samples and compare mean codes within a large flat patch.'],
      ['bayer-threshold','Ordered Bayer dither','A small repeating threshold matrix turns a tonal boundary into a pattern of neighboring levels. It gives the same answer at a fixed pixel on every frame.','The tile itself can become visible. Resizing can produce an interference pattern.','Enlarge the wall and look for the repeated four-pixel structure.','Quantize against a four-by-four Bayer threshold. Preserve the target number of levels. Check the tile in motion and after final scaling.']
    ],{probe:1});
  image('storage','Video range handoff','Why do the blacks turn gray after export?','Range handling',
    ['Input exposure/-1 1 0.25/ stops/Scale the light before the range handoff.'],[0],
    'video yuv',
    'What do the end codes mean?',
    'In eight-bit nominal video range, black and peak white are codes 16 and 235 for RGB or luma. Full range uses 0 and 255. Chroma has a different range and is outside this calculation. Here we show just the continuous affine scale on RGB plus the final display rounding. The readout counts luma at or below 1% and at or above 99%.',
    'Probe Handle. Read a limited signal as full and check the new floor. Reverse the error and inspect the extreme bins. Raise exposure to make the clipped highlights obvious.',
    'Send a known grayscale staircase through the complete path. Confirm black and white map to the expected codes. Check for crushed footroom and clipped headroom.',
    [
      ['matched-range','Matched video range','When the sender and reader agree on the endpoints, black and white stay where the display expects them.','A correct range label cannot repair earlier clipping. Actual codecs may also round intermediate codes.','Compare the input and output probe at zero exposure.','Match full or limited range at capture, encode, decode and display. Preserve the source. Verify the endpoints and several intermediate steps.'],
      ['limited-as-full','Limited read as full','A display expecting 0 to 255 leaves a nominal black of 16 above zero and a nominal white of 235 below the ceiling.','Adding contrast by eye can mask the error and break a different playback path. Verify the range metadata first.','Watch the histogram pull in at both ends and the black handle become gray.','Reproduce nominal-range RGB interpreted as full. Preserve the file and correct its interpretation. Verify black returns to the expected floor.'],
      ['full-as-limited','Full read as limited','Stretching a full signal as though only 16 through 235 matter pushes values below black and above white. Those extremes collapse on playback.','Lost detail cannot be recovered if the expanded signal is saved after clipping.','Inspect the two end bins and the near-black and near-white fractions.','Correct an unwanted limited-range expansion. Preserve the original full signal and verify detail near both ends of a test ramp.']
    ],{probe:2});
  image('lattice','Sampling a 3D LUT','Why does my color lookup table create blocks between samples?','Lookup',
    ['Grid side/2 15 1//A side of five stores 125 color samples.','Display/Grade,Error ×24'],[4,0],
    'clf clfg',
    'How do you fill in an RGB cube?',
    'A 3D lookup table stores the result of a transform at a lattice of RGB inputs. The example uses an original nonlinear function where red also depends on blue and green. The error view compares each lookup with the same direct calculation. It amplifies absolute channel errors by 24 and clips for display. Nearest is a diagnostic baseline.',
    'Use four samples per side. Compare smooth areas in the grade, then switch to Error. Increase Grid side and see which colors remain hard to approximate.',
    'Verify every lattice node and the maximum corner against the direct function. Test interior points on both sides of a cell boundary and compare unamplified errors.',
    [
      ['nearest-lut','Nearest table entry','Choosing the closest RGB sample gives each region of the cube one answer. A coarse table makes boundaries visible.','Increasing the grid can become expensive because doubling the side multiplies the number of entries by eight.','Inspect the blocky transition on the kettle and switch to the error view.','Sample a small reference cube by nearest entry. Keep the transform identical. Check the steps at cell boundaries and count memory use.'],
      ['trilinear-lut','Trilinear LUT interpolation','Blending the eight surrounding corners along red, green and blue gives continuous transitions between samples.','Large curvature inside a cell can still produce substantial error. Continuity alone does not ensure accuracy.','Toggle Error and look for a residual band on the teal wall or blue vase.','Interpolate all eight enclosing LUT corners. Preserve each lattice value. Verify exactness on an identity cube and compare curved transforms at interior points.'],
      ['tetrahedral-lut','Tetrahedral LUT interpolation','Sorting the three fractional coordinates picks a tetrahedron inside the cube cell. Only its four vertices contribute to the linear blend.','The relative error depends on the transform and the chosen diagonal. One method does not always win.','Compare the error pattern with the eight-corner blend at the same grid size.','Implement tetrahedral color interpolation using fractional-coordinate ordering. Preserve cube corners and verify continuity where two fractions exchange order.']
    ]);
  family('shaper','Shaping a lookup table','How do I spend more table samples on shadows?','Distribution',
    ['Samples/3 20 1//Keep the count equal when comparing strategies.','Probe × 1000/1 999 1//A value of 50 probes 0.05 in linear light.'],[7,57],
    'shaper clf srgb',
    'Move the sample positions',
    'The target is the sRGB encoding function. Each table uses the same number of nodes. The first is indexed by linear input, the second by its square root, and the third by a normalized log of one plus 63 times the input. Interpolation is linear in that transformed coordinate. The graph places the samples back in the original input space. The reported error is in eight-bit code units before rounding.',
    'Compare the first gap between orange dots. Probe 0.057, then 0.800. Look for an error that moves to a different part of the range when the grid changes.',
    'Check both endpoints and all stored sample positions. Scan the rest of the domain for maximum absolute error, especially near black. Keep table size constant.',
    [
      ['uniform-lut','Uniform linear sampling','Equal intervals of linear light give the same grid spacing across the graph. That can leave too few samples where the function bends sharply.','An efficient table for one curve may perform poorly for another. Inspect error across the entire domain.','Watch the first orange segment cut across the steep dark end.','Sample the output function at uniform linear inputs. Hold the table length fixed. Check the largest deviation from the analytic reference.'],
      ['root-shaper','Square-root shaper','Taking a square root before lookup spreads low light levels across more of the table. The stored positions crowd toward black.','Stretching one end of the range leaves wider gaps at the other end. This example only handles nonnegative input.','Compare the first two intervals and the two nearest white.','Index the table by square-root light. Bake with the inverse mapping. Verify the darkest interval and the bright-end error.'],
      ['log-shaper','Logarithmic shaper','A logarithmic index allocates more positions to small inputs. Adding one inside the log gives zero a finite address.','An aggressive log scale can waste samples on a nearly straight toe and reduce precision in highlights.','Check both ends and move the probe between neighboring stored samples.','Define an invertible log shaper for the target range. Preserve the output function and sample count. Compare dark and bright errors with the uniform table.']
    ]);
})();
