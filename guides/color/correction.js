(() => {
  'use strict';
  const {image,sources}=window.spectrum;
  Object.assign(sources,{
    exposure:['Blender · Exposure and the display transform','https://docs.blender.org/manual/en/4.5/render/color_management.html'],
    desaturate:['GIMP · Five desaturation methods','https://docs.gimp.org/3.2/en/gimp-filter-desaturate.html'],
    precision:['GIMP · Encoding and precision','https://docs.gimp.org/3.0/en/gimp-image-encoding.html'],
    secondary:['Adobe · Secondary corrections and key preview','https://helpx.adobe.com/premiere/desktop/correct-color/adjust-and-grade-color/correct-color-using-hsl-secondary-controls.html']
  });
  const ev='Input exposure/-2 2 0.25/ stops/Multiply the light represented by the displayed pixels before the test.';
  const amount='Amount/0 100 1/%/Mix between the input and the treatment.';
  const gamma='Midtone control/50 180 5/%/At 100 the exponent is one. Larger values lift midtones.';
  // Lead with meters that help the reader diagnose later grading mistakes.
  image('scope','Reading the scopes','Is my picture too bright or just very colorful?','Meter',
    [ev,'Color strength/0 200 5/%/Multiply the distance to luma after exposure.'],[0,100],
    'scopes video luminance',
    'Read the image along different axes',
    'The histogram counts pixels. The two waveform views preserve horizontal position. The vectorscope places neutral colors near the center. All sample the final eight-bit image. The luma weights come from BT.709 and are applied here to sRGB codes for a teaching preview. Trace opacity and histogram heights are compressed to reveal sparse samples. The percentage counts pixels with any channel outside the display range before clipping.',
    'Pin the histogram. Change only Meter. Raise exposure one stop and compare the kettle highlight across all four displays. Then set Color strength to zero and inspect the chroma point.',
    'Test a gray ramp and solid red, green and blue patches. Confirm that the meter is reading the intended signal, with the correct channel order, range and transform.',
    [
      ['luma-histogram','Luma histogram','A peak means many pixels share a tone. The left collects dark values and the right collects bright ones, so a pile at an edge can warn of clipping.','A peak may be a large painted wall. The graph discards the locations that would tell you what made it.','Move the exposure. Watch where the wall’s broad peak ends up.','Measure the luma distribution of the displayed output. Keep the crop. Check whether edge peaks are lost detail or intentional flat colors.'],
      ['luma-waveform','Luma waveform','Each column of the image becomes one vertical trace. Bright pixels rise and dark ones sink, so a bright patch can be traced back to its horizontal location.','Top and bottom of the picture share the same column. A waveform alone cannot tell which object caused an excursion.','Find the high trace above the kettle reflection and the white cup on the right.','Add a luma waveform preserving horizontal position. Compare the same shot before and after the grade. Verify the bright patch still contains variation.'],
      ['rgb-parade','RGB parade','Laying red, green and blue waveforms side by side reveals clipping that affects a single channel before the other two.','A blue vase should have a strong blue signal. Matching all three plots can remove intentional color.','Find the right-hand blue vase in each of the three narrow traces.','Inspect a matched RGB parade. Preserve deliberate color casts. Check a known neutral patch and each channel’s clipping separately.'],
      ['vectorscope','Vectorscope','Hue changes move points around the center. Larger color differences move them outward. A gray picture collapses into a tiny central cluster.','Different brightnesses can share the same chroma. This simplified Cb–Cr plane has no broadcast target boxes.','Pull Color strength toward zero and watch the spokes contract around the center.','Show the two color-difference channels as a scatter plot. Keep the display transform fixed. Verify that a neutral ramp stays at the center.']
    ],{probe:3});
  image('signal','Output encoding','Why is the exported image darker than my preview?','Encode',
    [ev],[0],'srgb spaces exposure',
    'What does the receiving display expect?',
    'An sRGB display expects a nonlinear code. The scene begins as a rendered image with a view transform already applied. We decode that image, scale the resulting light and compare four ways of writing the next sRGB image. The graph maps an input channel horizontally to its output vertically. Gray codes near black distinguish a power curve from the piecewise sRGB formula.',
    'Keep exposure at zero. Probe the wall, then the handle. Compare encoding once, skipping the encode, and encoding twice. The pale diagonal marks unchanged values.',
    'Use a known neutral ramp. A round trip through the correct inverse and forward functions should return the same eight-bit codes. Inspect dark values as well as middle gray.',
    [
      ['srgb-output','Single sRGB encode','Decoding before the operation and encoding once on output returns the intended light to an sRGB viewer.','A color-managed target may already perform this step. Adding a second conversion can wash out the image.','At zero exposure, compare input and output codes at each probe.','Give one part of the pipeline ownership of sRGB output. Preserve the working colors and verify neutral values round-trip exactly.'],
      ['missing-encode','Missing output encoding','Writing linear light directly into a texture that will be read as sRGB darkens the middle tones a second time on display.','Data textures such as masks may need linear numbers. Decide what the reader will do before applying a correction.','Compare the wall with the brightest reflection. The middle values drop most visibly.','Reproduce the dark export with a missing transfer step. Keep source pixels fixed. Correct the handoff and compare a gray ramp.'],
      ['double-encode','Double sRGB encoding','Passing already encoded numbers through the output curve again pushes many dark values upward and weakens contrast.','Reducing exposure to compensate may leave a distorted curve. Check who encoded the texture or framebuffer.','Probe the black handle and inspect the steep rise in the lower left of the graph.','Locate the duplicate sRGB conversion. Keep the intended view transform. Remove one encode and verify shadow values against a reference swatch.'],
      ['power-22','Gamma 2.2 approximation','A pure power of 1 divided by 2.2 resembles the sRGB output curve over much of its range.','The sRGB toe uses a linear segment. The approximation can be conspicuous in dark shades even if the midtones agree.','Set Probe to Handle. Compare the codes with Single sRGB encode.','Compare a 2.2 power approximation with exact sRGB. Preserve linear inputs. Quantify dark-ramp differences before accepting the approximation.']
    ],{probe:2});
  image('exposure','Brightness controls','Which brightness control keeps the blacks in place?','Operation',
    ['Adjustment/-2 2 0.25//One unit doubles linear light in the first method. The other methods use their own scales.'],[.75],
    'exposure levels clf',
    'Four ways to brighten a shot',
    'A stop multiplies light by two. Here brightness acts on decoded display light because the original scene range is already gone. Compare that with multiplying stored codes by the same factor, adding 0.12 per slider unit, or raising codes to a power of two to the negative adjustment. The last three are comparison formulas, not matched photographic stops.',
    'Pin the handle at zero. Increase the adjustment by one. Inspect the black end of the curve and the percentage of pixels pushed past the available range.',
    'Plot black, middle gray and white before and after the operation. For exposure, verify a one-stop increase doubles unclipped linear values. Report any channel loss.',
    [
      ['light-gain','Linear exposure adjustment','A gain on light scales relative intensities together until a channel reaches the output ceiling.','A displayed image has already lost any highlight range clipped in the original render. Darkening cannot reconstruct it.','Compare white porcelain with the dark handle and read the out-of-range fraction.','Apply the requested stop change in linear light. Preserve channel ratios up to clipping and verify the highlight headroom.'],
      ['code-gain','Encoded channel gain','Multiplying stored codes brightens the image while keeping zero fixed. It often reaches the ceiling faster than the same factor on light.','Doubling an sRGB code is a much larger light change than one photographic stop at many signal levels.','At +1, find where the graph first hits its top edge.','Apply an encoded gain as a comparison. Hold exposure fixed. Check when the brightest channel first clips and measure the light change.'],
      ['code-lift','Additive brightness','Adding the same amount to every code lifts black along with the rest of the picture, making deep shadows appear veiled.','The operation can flatten the ends of the range. It also shifts a true black reference.','Look at the lower-left point on the curve as the handle turns gray.','Use a deliberate offset for raised blacks. Preserve the framing and inspect both shadow and highlight clipping.'],
      ['midpoint-power','Midtone power curve','A positive power keeps zero and one fixed but redistributes intermediate tones. A power below one brightens them.','Moving the middle too far compresses neighboring tones and can bring out banding.','Compare the ends of the orange curve with its bowed center.','Set a midtone power while leaving black and white anchored. Verify the change on a neutral ramp and inspect shadow noise.']
    ],{probe:2});
  image('levels','Input and output levels','Why did moving the black point make the shadows disappear?','Endpoint',
    ['Range removed/0 45 1/%/Move one endpoint inward by this share of the code range.',gamma],[16,100],
    'levels curve',
    'Stretching an input versus restricting an output',
    'An input adjustment chooses which codes map to black and white, then expands the remaining interval. An output adjustment puts a floor or ceiling on the result. The preview applies the same mapping independently to all three channels. At strong settings that can also change the colors.',
    'Leave Midtone control at 100. Compare Input black with Output black. Find the horizontal segment where several inputs collapse to one output. Repeat at the bright end.',
    'Pass a stepped gray strip and a saturated strip through the effect. Check the first and last distinct steps. Report which values clip and which only move inward.',
    [
      ['input-black','Input black point','Choosing a higher input black maps each code below the threshold to zero and stretches the remaining codes.','Dark texture can merge into one black patch. The loss is irreversible in a flattened export.','Look for a flat bottom segment at the left of the graph.','Set an input black threshold. Keep the white point fixed. Verify which shadow steps survive before baking the image.'],
      ['input-white','Input white point','Lowering the input white point sends bright values to full white sooner. The rest of the range expands.','Shiny surfaces can lose the gradation that makes them look curved.','Follow the upper horizontal segment and the white spot on the kettle.','Remap the input white threshold. Preserve black. Check that the porcelain and kettle reflections remain distinguishable.'],
      ['output-black','Output black floor','A raised output floor turns the darkest available value into a chosen gray while preserving the ordering before quantization.','The image loses contrast. Similar dark values can still merge after rounding.','Probe Handle and watch the curve start above zero.','Raise the output floor without discarding input steps first. Keep peak white. Verify how much contrast survives at the target bit depth.'],
      ['output-white','Output white ceiling','A lower output ceiling compresses the whole interval so that even the brightest code stays below full white.','This reserves output space at the cost of peak brightness. It cannot restore a highlight already clipped at input.','Look for the top-right endpoint below the reference diagonal.','Limit the output white level while preserving black. Check that the highlight gradient is compressed instead of flattened.']
    ],{probe:2});
  image('tonal','Contrast and roll-off','Can I add contrast without losing the detail on the cup?','Shape',
    [amount,'Pivot/20 80 1/%/The anchor for contrast or the start of the shoulder. The toe uses the mirrored point.'],[78,50],
    'curve primary',
    'How fast do neighboring tones separate?',
    'Where the plotted curve gets steeper, small input differences become larger output differences. A horizontal segment merges values. The demo uses a pivoted line, a continuous two-part power curve and two mirrored exponential bends. Each formula is an illustrative curve chosen to isolate one effect.',
    'Compare the slanted line and the S at the same pivot. Then lower the pivot of the shoulder and probe the porcelain. Watch the curve bend before the brightest code.',
    'Measure the endpoints and several neighboring steps on each side of the pivot. Verify that the transfer remains monotone and preserves the intended detail.',
    [
      ['pivot-contrast','Pivoted contrast','Increasing slope about an anchor separates nearby tones on either side while leaving the pivot unchanged.','A straight line can extend beyond the display range. Both ends can clip.','Move the pivot and find where the orange line crosses the diagonal.','Increase contrast about an explicit pivot. Keep the anchor fixed and verify how many pixels would clip before export.'],
      ['s-curve','S-curve contrast','A steeper middle and gentler ends make midtones stand apart while keeping black and white anchored.','Tightly compressed ends can still hide texture. An independent curve per channel can shift hue.','Compare the dark handle and the orange skin at a strong setting.','Build a monotone S-curve. Preserve the black and white endpoints. Compare midtone detail and any hue drift.'],
      ['toe-rolloff','Soft shadow toe','A gradual bend at the dark end lifts the deepest tones and compresses differences there. The brighter portion stays on the diagonal.','Too much lift removes a convincing black reference. A smooth curve cannot create missing detail.','At a 50% pivot, inspect the left half and then the untouched bright half.','Round the shadow toe while keeping the upper range stable. Check black level and how many low steps remain distinct.'],
      ['shoulder-rolloff','Highlight shoulder','A gentler slope near the bright end packs intense highlights into a smaller range while keeping their order.','An early shoulder can make a shiny highlight feel dull even if the detail survives.','Lower the pivot and watch the bend start earlier on the right.','Start a soft shoulder above the chosen threshold. Preserve lower tones. Verify that adjacent highlights stay ordered on export.']
    ],{probe:5});
  image('cdl','Color decision lists','Which portable color control shifts the whole channel?','CDL operation',
    ['Change/-75 75 5/%/Slope and power start at one. Offset changes by half the normalized amount.','Channel/Red,Green,Blue,All RGB'],[35,0],
    'clf clfg',
    'The order is slope, offset, power',
    'The forward ASC CDL transform in the Academy’s Common LUT Format multiplies a channel, adds an offset, clamps the intermediate result and raises it to a power. It then applies saturation. These examples hold saturation at one and change one operation. Use the same input encoding at both ends of a handoff.',
    'Leave the channel on Red. Compare the dark end of the red trace after adding offset and multiplying slope. Select All RGB and repeat on the whole image.',
    'Render reference patches through the same encoding and CDL style at each end. Compare per-channel numbers at black, gray, white and a saturated color.',
    [
      ['cdl-slope','CDL slope','A slope scales one channel around black. Brighter parts of that channel move farther in code values.','A large slope can clip a single channel and leave a color cast in bright material.','Compare red on the left of the parade with the two untouched channels.','Adjust the channel slope of the CDL. Keep offset and power neutral. Verify black stays fixed and watch for channel clipping.'],
      ['cdl-offset','CDL offset','A positive offset adds a constant to the selected channel, including its black floor.','The shift can tint neutral shadows and clip the top even at modest settings.','Switch to the handle and compare the minimum code in the altered channel.','Add a CDL offset on the requested channel. Preserve the other controls. Verify the new black floor and white clipping.'],
      ['cdl-power','CDL power','The exponent reshapes intermediate channel values. A power above one darkens fractions between zero and one.','An application’s gamma slider may use the reciprocal convention. Check the formula before transferring numbers.','Compare a positive change here with the direction of Midtone control in Levels.','Set the CDL power explicitly. Preserve slope and offset. Confirm midtone direction and compare the two endpoints.']
    ],{probe:2});
})();

(() => {
  'use strict';
  const {image}=window.spectrum;
  const amount='Amount/0 100 1/%/Mix between the input and the treatment.';
  const sat='Input color/20 160 5/%/Scale distance from luma in encoded RGB before the test.';
  image('gray','Black and white','Why does my red object vanish when I remove the color?','Gray from',
    [amount,'Gray midpoint/50 180 5/%/At 100 there is no extra shift in the gray values.'],[100,100],
    'desaturate luminance video',
    'Different questions produce different grays',
    'What matters here is which parts of the scene stay separate. This comparison uses BT.709 coefficients for luma on the displayed codes and for relative luminance on decoded channels. The latter is encoded again for display. Other methods combine the codes without those weights. All five return equal red, green and blue at full amount.',
    'Leave the midpoint at 100. Compare the kettle and blue vase across the five formulas. Then set the amount to 50% to see what survives in a partial mix.',
    'Compare neutral patches and pure red, green and blue. With the extra midpoint control neutral, all methods should leave gray alone. Check that the intended subject separates from the background.',
    [
      ['gray-luma','Luma grayscale','Weighting encoded red, green and blue toward green gives a familiar grayscale with relatively dark saturated blues.','Code weighting does not preserve the emitted light of the original. Vivid edges can change brightness.','Compare the dark blue vase against the gray result from linear luminance.','Build a luma-based grayscale from the named RGB encoding. Keep framing unchanged. Check pure colors and detail in the blue object.'],
      ['gray-luminance','Luminance grayscale','Adding weighted linear-light channels and encoding the resulting gray preserves relative luminance up to rounding.','Two objects with different hues but equal luminance can merge. Some details may need an intentional tonal adjustment.','Look at the blue vase and compare its output sample with Luma grayscale.','Decode sRGB and convert to gray from relative luminance. Preserve the luminance of each sample and verify the re-encoded output.'],
      ['gray-lightness','HSL lightness grayscale','Averaging the brightest and darkest channels ignores the one in between. Pure primary and secondary colors converge on the same gray.','Red and yellow may be hard to distinguish even when the original brightness difference looked large.','Compare the unweighted result on the kettle and tangerines.','Make a grayscale from HSL lightness. Keep the tonal curve neutral and verify which saturated hues collapse together.'],
      ['gray-mean','Mean channel gray','Giving all three channels an equal vote makes the output easy to predict from the stored numbers.','Equal weights overrepresent blue relative to the contribution it makes to luminance.','Compare the cobalt glaze with the brighter green leaves.','Average encoded RGB channels for a diagnostic grayscale. Keep the source profile fixed. Compare the three pure primaries with a luminance conversion.'],
      ['gray-value','HSV value grayscale','Keeping the largest channel makes a vivid color as bright in code values as its strongest component.','Many saturated details can turn nearly white. A pure blue and white can become indistinguishable.','Watch the bright orange skins and the vase relative to the cup.','Use maximum-channel gray to inspect the strongest component. Keep levels fixed. Check where saturated details merge with highlights.']
    ],{probe:6});
  image('balance','Balancing tonal ranges','How can I cool the shadows without turning the cup blue?','Affect',
    ['Color direction/Warm,Cool,Magenta,Green','Intensity/0 100 1/%/Change how strongly the color is added.'],[1,51],
    'primary balance',
    'Which pixels receive the correction?',
    'Color wheels can target overlapping brightness ranges. This teaching version weights each pixel by a smooth curve of its original luma. The horizontal axis runs from dark to bright. Height gives the weight. A fixed RGB bias can also change brightness. Exact channel mappings and range controls vary across grading tools.',
    'Choose Cool. Pin the shadows version. Compare Midtones and Highlights at the same intensity. Probe the handle, wall and cup and find the area that changed least.',
    'Measure the effect on dark, medium and light neutrals with the same adjustment. Check both the cast and the unintended change in brightness. Watch for hard seams.',
    [
      ['shadow-balance','Shadow color balance','Weighting a cool or warm bias toward low luma changes the handle and deep shade while leaving bright surfaces relatively clean.','Pure black has almost no room for a negative channel shift. Strong tints can crush detail there.','Read the dark end of the weight graph, then inspect the handle.','Tint the darker range with a smooth falloff. Preserve the bright porcelain. Compare near-black samples for lost channel detail.'],
      ['midtone-balance','Midtone color balance','A bell-shaped weight changes middle values most and tapers at both ends. This lets a colored wall shift while extreme tones stay stable.','A bright object can contain midtone shading. One range cannot isolate a particular object.','Check how much of the wall and shaded side of the kettle move together.','Adjust the midtone cast using overlapping weights. Preserve true black and white. Verify the effect on middle grays and shaded objects.'],
      ['highlight-balance','Highlight color balance','A rising weight gives high-luma pixels the strongest tint. The lamp reflection can take on a color without making every shadow match it.','A bright channel already near its limit may clip. The result can lose texture.','Watch the white reflection above the darkest part of the kettle and sample the cup.','Bias bright tones toward the intended light color. Preserve shadow neutrality. Verify the highlights still show channel separation.'],
      ['global-balance','Global color offset','Adding the same color vector throughout the frame is useful for showing a cast shared by the whole image.','An additive correction can tint black. A real illuminant correction may require a chromatic adaptation transform.','Notice that the weight stays high from dark to light. Probe the handle and highlight.','Apply a global RGB offset. Keep the relative positions of unclipped channel values. Inspect both ends of a neutral ramp.']
    ],{probe:5});
  image('hue','Selective color','How do I recolor the kettle without touching the rest of the scene?','Adjustment',
    ['Target hue/0 355 5/°/Start at orange or move around the hue circle.','Half width/2 65 1/°/Full strength inside the band with a 15 degree fade.','Correction/-100 100 5/%/At full strength rotate 120 degrees, double saturation or add one stop.','Preview/Result,Selection'],[35,11,65,0],
    'curves secondary',
    'A key made of color',
    'Hue curves connect a range of input colors to a correction. This version measures circular distance from a hue in HSV and softens the mask near gray, where hue is unstable. The plot is the hue weight before that gray protection. Preview the actual selection to see where the operation lands. The exposure variant scales decoded display light.',
    'Choose Selection and narrow the band until the tangerines separate from the kettle. Switch back to Result and compare rotation, saturation and brightness with the same key.',
    'Review a grayscale mask over the whole scene. Verify the target changes smoothly across the hue seam and neutral details stay stable. Check other objects sharing the selected color.',
    [
      ['hue-vs-hue','Hue versus hue','A range of input hues rotates toward a new color. The unchanged surroundings make the shift easy to see.','Other objects with the same hue will move too. Uneven selection across reflections can leave a colored rim.','Inspect the kettle, tangerines and the bright reflection as you narrow the band.','Rotate hues inside a feathered band. Preserve neutral reflections and unrelated colors. Verify the mask on every object with a similar hue.'],
      ['hue-vs-sat','Hue versus saturation','Scaling saturation for only a selected hue can subdue a distracting prop while keeping the rest of the palette vivid.','At maximum saturation the control can stop having a visible effect. Judge the final output under the intended display transform.','Set Correction below zero. Keep the wall saturated while the kettle loses color.','Scale HSV saturation over the requested hue interval. Keep the value channel fixed. Verify that adjacent hues transition smoothly.'],
      ['hue-vs-light','Hue-selected exposure','The same color selection can steer a light gain. A single color family becomes brighter or darker before the rest of the picture changes.','Brightening a strong color can clip its dominant channel and shift its hue.','Set Correction to a negative value. Check the kettle silhouette against the wall.','Use a hue mask to change light gain on the target. Preserve unrelated regions. Check the mask and bright channel values separately.']
    ]);
  image('profile','Profiles and primaries','Why do colors shift when I tag the same file differently?','Handoff',
    ['Target primaries/Display P3,BT.2020',sat],[0,100],
    'profiles srgb p3 spaces',
    'A label or a transformation?',
    'The same channel triplet describes different colors under different primaries. Assigning a profile changes its interpretation. Conversion changes the numbers to preserve appearance. To isolate the primaries, this study keeps D65 and the sRGB transfer curve for both choices, including the BT.2020 primary set. It previews on sRGB and omits ICC rendering intents.',
    'Compare the vase after assigning new primaries and after converting correctly. Then strip the interpretation from the converted numbers. Try the wider primary set.',
    'Keep the original file. Compare the displayed result in a managed viewer and inspect actual channel values separately. Verify a neutral patch and one saturated in-gamut patch.',
    [
      ['assign-primaries','Assigning a color profile','Keeping the same numbers but reading them with wider primaries can give the same object a stronger color.','Assignment only repairs a file if its old interpretation was wrong. A correct profile can be damaged by an unnecessary change.','Look for channels driven past the sRGB range in the assigned preview.','Simulate a different profile assignment on a copy. Preserve the RGB numbers. Verify appearance changes against the known source profile.'],
      ['discard-primaries','Missing destination profile','Converted channel values may look dull if a reader treats the wide-gamut numbers as ordinary sRGB.','The result depends on the viewer’s fallback profile. Here the untagged result is explicitly interpreted as sRGB.','Look at the loss of color in the table and blue vase.','Show the converted pixels once with their intended primaries and once with the fallback. Preserve the pixel data. Verify the tag accompanies delivery.'],
      ['convert-primaries','Managed primary conversion','Transforming the numbers into the target basis and back for display can preserve the original color.','Rounding or gamut boundaries can still introduce small errors. This preview rounds the intermediate codes to eight bits.','Set Input color to 100. Compare the input and output codes across several probes.','Convert between primary sets with an explicit transfer function and white point. Compare managed output to the source and quantify round-trip error.']
    ],{probe:6});
  image('viewer','Checking color cues','Will the important objects still separate if some colors converge?','Simulation',
    ['Preview mix/0 100 1/%/Crossfade the original and the model in linear light.',sat],[100,100],
    'cvd tables contrast',
    'Stress-test a distinction',
    'The previews use the endpoint matrices of Machado, Oliveira and Fernandes on linear sRGB. The mix knob blends two pictures and has no clinical meaning. These models cannot represent every observer. Use them to find fragile distinctions, then test the task with players and provide a second cue such as shape, position, pattern or text.',
    'Keep the preview at full strength. Compare the tangerines against the table and the leaves against the wall. Identify which objects you could still recognize from contour alone.',
    'Identify the information carried only by color. Inspect each preview, add an independent cue and test whether players can still complete the intended task. Record any remaining ambiguity.',
    [
      ['protan-check','Protan preview','The modeled long-wavelength change can darken some reds and reduce their separation from the surround.','A matrix cannot tell whether an individual will recognize an object. Test the actual task and label important cues.','Inspect the red surface below the tangerines and the orange shadows.','Review important red features in a protan preview. Preserve the original artwork. Add a non-color cue where differences collapse and test recognition.'],
      ['deutan-check','Deutan preview','The modeled medium-wavelength change can bring colors on opposite sides of a red–green distinction closer together.','Increasing saturation alone may leave the distinction weak. Shape and labeling can carry the same information.','Compare the small green leaves with the tangerines they sit on.','Review green and red indicators in a deutan preview. Keep the semantic palette. Verify every state remains identifiable by a second cue.'],
      ['tritan-check','Tritan preview','The short-wavelength model remaps blue and yellow distinctions. Blue and teal surfaces can become difficult to separate.','A single preview misses individual variation and different display conditions. Confirm the result with users.','Inspect the vase against the teal tiles and wall.','Preview blue and yellow cues under the tritan model. Keep required states intact. Check a redundant cue at the actual viewing size.']
    ],{probe:4});
})();
