(() => {
  'use strict';
  const {family}=window.spectrum;
  const position='Sample position/3 97 1/%/Choose a point along the blend.';
  const hue='Hue/0 350 5/°/Sweep around the circle.';
  family('ramp','Mixing two colors','Why is the middle of my gradient so dark?','Mix in',
    ['Color pair/Black to white,Blue to yellow,Red to teal,Plum to orange,Pine to sky',position],[0,50],
    'interpolation oklab luminance',
    'Half the number or half the light?',
    'A gradient draws a path in a coordinate system. The first ramp averages encoded channel values. The second undoes the sRGB encoding before averaging. Lab and Oklab instead use lightness and two opponent axes. The graph measures relative luminance Y after clipping for display. Equal steps on the ruler can produce uneven steps in light.',
    'Start halfway from black to white. Compare #808080 in encoded sRGB with #BCBCBC in linear light. Then choose Blue to yellow and watch the middle of the strip.',
    'Sample both ends and the midpoint. For black and white at 50%, expect 128 in rounded eight-bit sRGB versus 188 for a linear-light mix. Check a saturated pair for clipping.',
    [
      ['srgb-mix','Encoded sRGB mixing','Averaging the stored numbers puts the midpoint at half code value. Our displays turn that into about one fifth of white’s light.','Bright colors can mix to an unexpectedly dark band. Check whether the project needs the light itself to add evenly.','Read the middle swatch, then find its dot on the luminance trace.','Interpolate encoded sRGB channels. Keep both endpoints and positions fixed. Compare the midpoint with the linear-light version.'],
      ['linear-mix','Linear-light mixing','Averaging decoded light makes the midpoint of a black-to-white blend emit half as much light as white on an ideal sRGB display.','Equal increments of light can look uneven. A palette intended to look evenly spaced may benefit from a perceptual space.','Look at the straight luminance trace. Half light is near code 188.','Decode sRGB before mixing and encode once at output. Keep the two colors and blend factor. Verify the midpoint on a neutral ramp.'],
      ['lab-mix','CIELAB interpolation','The blend moves in equal steps of L*, a* and b*. This gives lightness a separate coordinate from the two color axes.','The path can bend in perceived hue or leave the output gamut. Saturated blue is a useful stress test.','Choose Blue to yellow and compare the quarter points with Oklab.','Interpolate in D50 Lab with white-point adaptation. Preserve endpoints. Check the neutral midpoint and flag clipped colors.'],
      ['oklab-mix','Oklab interpolation','Equal steps in Oklab aim for more even perceived changes in lightness and color. The blend can look smoother between unlike hues.','Opposing colors may still meet near gray. Specify a hue path if keeping a vivid middle matters.','Compare the colored midpoint and the luminance curve. Switch from Blue to yellow to Red to teal.','Build an Oklab gradient. Preserve the two sRGB endpoints and stop positions. Review its middle for grayness or clipping.']
    ],{choices:['sRGB codes','Linear light','Lab','Oklab'],pair:['srgb-mix','linear-mix','Half code or half light?','Compare the middle sample and luminance trace.']});
  family('arc','Hue paths','Why did my pink to orange transition go through green?','Hue path',
    ['First hue/5 355 5/°/Set the hue at the start of the strip.','Last hue/0 350 5/°/Change the destination while keeping the route policy.',position],[320,45,50],
    'hue oklab',
    'The seam is a choice',
    'A hue is an angle. Interpolating from 320° to 45° can mean adding 85° through red or subtracting 275° through the rest of the circle. CSS defines short, long, increasing and decreasing routes. This wheel uses OKLCH at fixed target lightness and chroma with chroma reduction where needed for sRGB.',
    'Set the first hue to 320° and the last to 45°. Compare both short and long. Move the destination past 140° and check which policies change direction.',
    'Check the start and end hues. Track signed rotation through the 0° seam and repeat with endpoints on either side of a half turn.',
    [
      ['hue-short','Shorter hue arc','Taking the smaller turn keeps adjacent colors close even when the path crosses zero.','Passing the half-turn boundary can flip the chosen route abruptly during animation.','Look for the short dark arc between the letters.','Choose the shorter hue route between these stops. Keep lightness and chroma steady. Check for flips when a stop animates.'],
      ['hue-increasing','Increasing hue','Forcing the angle upward keeps the turn direction consistent as a moving endpoint passes a half turn.','A tiny backward change may require almost a full trip around the wheel.','Move the last hue just below the first. The route becomes long.','Animate the hue in the increasing direction. Preserve the endpoints. Verify the angle wraps through zero in the intended order.'],
      ['hue-decreasing','Decreasing hue','Decreasing angles travel in the opposite direction around the same wheel. The bands appear in a different order.','Two close endpoints can produce a large excursion and an unwanted accent.','Check the negative turn count and which side of blue the marker crosses.','Use decreasing hue interpolation. Keep the same duration, endpoints and target chroma. Verify the sequence at three interior stops.'],
      ['hue-long','Longer hue arc','A long arc deliberately visits more of the hue wheel. It can turn two nearby hues into a full multicolor sweep.','Extra hues may imply categories or intensity changes that the data never contained.','Set both hues equal. Compare the full loop with the short route.','Take the longer OKLCH hue arc. Preserve the endpoint colors. Check every intervening hue against the intended palette.']
    ]);
  family('alpha','Transparent gradients','Why does my fading edge pick up an unwanted color?','Color weights',
    ['Color pair/Blue to yellow,Red to teal,Plum to orange,Pine to sky','End opacity/0 100 1/%/The first color is fully opaque.',position],[0,8,55],
    'interpolation spaces',
    'Which color contributes to the fade?',
    'A straight ramp blends color independently of opacity. Premultiplication first multiplies each color by its alpha. After interpolation the result is divided by the mixed alpha when that value is positive. The checker and two swatches composite the resulting color in encoded sRGB so that only the ramp method changes.',
    'Move End opacity to zero. A fully transparent yellow can tint the straight ramp, yet contributes no color to the weighted ramp. Raise opacity to compare encoded and linear weighting.',
    'Inspect a transparent colored endpoint over black and white. Test an entirely transparent second color and then two opaque colors. Keep compositing space fixed.',
    [
      ['straight-fade','Straight alpha interpolation','Treating color and opacity separately allows an almost invisible endpoint to steer the color of the visible middle.','This can put a fringe on a transparent gradient. The stored color of a transparent pixel can be arbitrary.','Lower End opacity to zero and inspect the color swatch before blending.','Create a straight-alpha reference ramp. Preserve endpoint RGB values even at zero opacity. Check the visible fringe against a weighted version.'],
      ['premultiplied-fade','Premultiplied sRGB fade','Weighting encoded colors by opacity keeps a hidden endpoint from staining the visible part of a fade.','Encoded-channel weights still give a different light level from blending in linear light.','At zero end opacity, the left color should persist as it fades.','Use premultiplied sRGB interpolation for this fade. Preserve opacity and stops. Verify a fully transparent endpoint adds no tint.'],
      ['linear-alpha','Premultiplied linear fade','Applying opacity to decoded color weights light contributions before they are combined. This protects transparent edges and changes the middle brightness.','At zero end opacity the two weighted methods can look identical. Compare with partial opacity to isolate the color-space effect.','Set End opacity to 50% and compare the sample on black with the sRGB fade.','Decode, premultiply, interpolate, divide safely and encode. Preserve opacity. Check both low-alpha pixels and a pair of opaque colors.']
    ]);
  family('pick','Reading a color picker','Why does 50 percent brightness give a different color in each picker?','Coordinates',
    [hue,'Horizontal/0 100 1/%/Move the ring along the horizontal dimension.','Vertical/0 100 1/%/Move the ring up the second dimension.'],[215,35,55],
    'spaces hsv hwb oklab',
    'Four ways to describe a slice',
    'HSL lightness averages the largest and smallest channel. HSV value takes the largest channel. HWB adds white and black to a pure hue. OKLCH uses a perceptual lightness axis with chroma here ranging from 0 to 0.35. Hue angles in these models need not describe the same color. Any out-of-gamut sample is clipped for display.',
    'Set both coordinates to 50%. Swap the model and inspect the measured light. Try 100% vertically and look at which top edges become a single color.',
    'Match the displayed sample to the intended coordinate system. Check the neutral edge, a saturated interior color and any clipped channels.',
    [
      ['hsl-slice','HSL lightness','Fully saturated HSL colors hit their pure hue at 50% lightness. Raising lightness farther mixes in white.','Two hues at equal HSL lightness can differ greatly in visible brightness and contrast.','At the middle right, change only hue from yellow to blue and watch Y.','Use HSL for hue-relative tints and shades. Keep saturation constant and measure the actual contrast of the selected hues.'],
      ['hsv-slice','HSV value','Value fixes the strongest channel. Horizontal movement adds color while keeping that maximum unchanged.','A vivid yellow and a blue can both have full value while contributing very different amounts of light.','At the top, move horizontally from white to a fully saturated color.','Set the target using HSV value. Preserve that maximum channel as saturation changes. Verify both visible lightness and the RGB maximum.'],
      ['hwb-slice','HWB tint and shade','Whiteness raises the lowest channel and blackness lowers the highest. When their sum reaches 100%, no pure hue is left.','Past the diagonal, the browser normalizes both weights to gray. The hue knob can then appear to do nothing.','Move toward the lower left for color. Move across the diagonal for gray.','Mix the hue with explicit HWB white and black amounts. Keep the hue. Verify the normalization boundary and avoid accidental grays.'],
      ['oklch-slice','OKLCH chroma','Moving right increases chroma at a chosen perceptual lightness. The radius means the same coordinate distance even as hue changes.','The available radius varies with hue and lightness. A large value can request a color the output cannot show.','Find the clipped area at the right and return to the first in-range swatch.','Choose an OKLCH hue and lightness. Adjust chroma without moving either. Verify the output is inside the delivery gamut.']
    ],{choices:['HSL','HSV','HWB','OKLCH']});
  family('gamut','Out-of-gamut color','Why does this vivid color change hue on export?','Mapping',
    [hue,'Lightness/15 90 1/%/Set target OKLCH lightness.','Chroma × 100/1 45 1//A value of 30 asks for C = 0.30.'],[25,78,38],
    'gamut spaces oklab',
    'Choose what to give up',
    'The solid slice contains the colors available to sRGB at this hue. The ring marks the requested color. The dot shows output lightness and chroma. A hue shift can put the actual color on another slice. The two projection methods here use a simple boundary search, without the perceptual tolerance of the CSS mapping algorithm.',
    'Pin the clipped version. Switch to constant lightness and inspect the hue error. Then use the middle anchor and compare the change in lightness.',
    'Verify that in-range colors are unchanged. For out-of-range samples compare the output lightness, chroma and circular hue difference at several hues.',
    [
      ['channel-clip','Channel clipping','Replacing negative channels with zero and high ones with one gives an immediate displayable result.','Several distinct colors can collapse to one. The channel ratios also change, which can move the hue.','Check how far the orange point moves and read the hue shift below.','Make a channel-clipped reference for the target gamut. Preserve in-range colors. Check where saturated details collapse or change hue.'],
      ['chroma-reduction','Constant-lightness gamut mapping','Reducing chroma until the first usable color preserves the target OKLCH hue and lightness.','Near white or black the available chroma can be tiny. An important accent may disappear.','The target ring and output dot stay at the same height.','Compress chroma along a fixed OKLCH hue and lightness. Preserve colors that already fit. Check saturated highlights and shadows.'],
      ['neutral-projection','Mid-gray gamut projection','Projecting toward a neutral at L 0.5 changes lightness as it gives up color. This can retain more chroma near bright or dark extremes.','The change can disturb an intended lightness order or text contrast.','Look for a diagonal shift in the dot and compare its chroma with the constant-lightness case.','Map oversaturated colors toward neutral Oklab lightness 0.5. Keep hue fixed. Compare chroma retention and lightness ordering.']
    ]);
  family('difference','Measuring a change','Are the same color edits equally noticeable everywhere?','Measure',
    [hue,'Lightness change/-14 14 1/ points/Offset the second OKLCH lightness.','Hue change/-80 80 1/°/Rotate the second hue.'],[105,5,28],
    'lab oklab spaces',
    'A distance needs units',
    'Each column repeats the edit at another starting hue. The first column is the pair above. Both swatches reduce chroma when needed to fit sRGB. Bars are normalized to the largest distance in this row. Compare patterns within a metric. A number in one space has no automatic threshold in another.',
    'Set the lightness change to zero. Try a small hue change and switch metrics. Look for large differences between bars even though every column requested the same edit.',
    'Confirm that identical inputs yield zero and swapping inputs preserves distance. Record the metric, white point and any gamut mapping. Inspect the displayed result in context.',
    [
      ['rgb-distance','RGB code distance','Measuring the straight path through three encoded channels gives a quick check on numerical change.','Code distance weights the three channels equally even though vision does not. A large code change may be subtle.','Read the first pair and compare the bar lengths at other starting hues.','Measure Euclidean distance in eight-bit-scaled sRGB codes before rounding. Keep sample positions fixed and compare with a perceptual measure.'],
      ['delta-e-76','ΔE76','The straight-line distance between two CIELAB colors counts differences in lightness and both opponent axes.','CIELAB is only approximately uniform. Some hues give misleading differences, especially at high chroma.','Find a pair that swaps its relative ranking compared with RGB distance.','Calculate ΔE76 in D50 Lab from the same two samples. Preserve the reference white. Review high-chroma pairs visually.'],
      ['delta-ok','Oklab color distance','Taking distance in Oklab compares colors on the axes used to construct the requested edits. Unclipped columns can therefore give very similar lengths.','Gamut fitting changes the samples. A distance alone cannot predict whether a viewer can read a symbol.','Look for similar bar heights and find a hue where gamut fitting shortens the edit.','Measure Euclidean distance in Oklab at the original scale. Keep both samples inside the output gamut and inspect the pair at its final size.']
    ]);
  family('context','Lightness in context','How can the same gray look like two different colors?','Display',
    ['Background span/10 96 2/ points/Move the flanking grays apart.','Target gray/20 80 1/%/Adjust both targets together in sRGB.','Separation/0 80 2/ px/Open the gap or shrink the connecting bridge.'],[72,50,62],
    'lightness surround',
    'Hold the target fixed',
    'The two targets are filled with the same RGB code. Brightness judgments can depend on the surrounds, edges and how surfaces appear to connect. Adelson discusses continuous and broken rings as a way to study grouping. The size of an effect can vary with display, viewing conditions and observer.',
    'Read the two gray values. Open and close the gap without changing either value. For the disks, watch what happens when the targets are connected by a wide bridge.',
    'Sample both gray interiors away from antialiased edges. Verify equal codes with different surrounds and compare again on a common neutral field.',
    [
      ['simultaneous-contrast','Simultaneous contrast','A gray disk can look lighter on a dark field and darker on a light field. Comparing against the surround changes the judgment.','The effect varies. Eyedroppers only report the code and cannot tell how the patch will look to a reader.','At maximum separation compare the disks, then reduce Separation to connect them.','Put identical gray targets on different surrounds. Keep their codes fixed. Compare isolated and connected views.'],
      ['constant-bar','Uniform gray on a gradient','The strip holds one gray while the background steadily changes. The ends can seem different even without a step in the target.','A distracting edge or low-quality display can obscure the effect. Compare the pixel values before correcting a false gradient.','Set Separation to zero. Inspect the two ends of the long horizontal strip.','Lay a uniform bar over a gradient. Preserve its gray value. Sample both ends before applying any compensating color shift.'],
      ['koffka-ring','Koffka ring','Joining two arcs encourages a single surface interpretation. Breaking that connection can make the surrounding fields matter more.','The strength depends on how the edges and gap group the halves. A gap does not force everyone to see a change.','Compare the two arcs at zero separation and then at the largest gap.','Use the same gray on both halves of a Koffka ring. Preserve the background split. Check how a central gap changes perceived continuity.']
    ]);
})();
