(() => {
  'use strict';
  const {lesson}=window.meshLab;
  const interference=['Autodesk Inventor · Component interference','https://help.autodesk.com/cloudhelp/2023/ENU/Inventor-Help/files/GUID-33B4E343-12DF-48F0-8E00-A72DDFDBA778.htm'];
  lesson({
    model:'fit',group:'Fitting parts',question:'Why does a round pin clip through a hole that is supposed to be bigger?',selector:'Pin and socket',
    choices:['Radius at corners','Radius at flats','Keyed pair','Half-step rotation'],defaults:[6,6],
    controls:['Bore sides/4 16//Change the polygon that defines the inner wall.','Radial allowance/1 22/ hundredths/Add to the nominal pin radius of 0.91.'],
    sources:[['OpenSCAD community manual · Undersized circular openings','https://en.wikibooks.org/wiki/OpenSCAD_User_Manual/undersized_circular_objects'],interference],
    heading:'The flat between two corners can intrude into the opening',
    evidence:'Gold outlines the bore. For every inner wall the study subtracts the pin’s farthest extent in that direction from the center-to-flat distance. The smallest margin is negative if the two parts intersect. The small brackets are red for overlap and cyan for clearance. In the first two methods the round pin has eight times as many sides as the socket. These arbitrary units illustrate polygon geometry without manufacturing tolerances.',
    experiment:'Choose Top with six bore sides. Switch from radius at corners to radius at flats. Then compare the keyed pair with half-step rotation. Both polygonal parts have unchanged dimensions in this second comparison.',
    pair:['inscribed-bore','compensated-bore','Corner radius vs flat radius','Keep the same pin. Compare the minimum margin at the golden flats.'],
    rows:[
      ['inscribed-bore','Inscribed polygon bore','Putting every corner on the nominal circle keeps the cut inside it. Each straight flat lies closer to the axis than its endpoints.',
        'A pin can hit the flats even when the displayed corner diameter is larger. Increasing the side count reduces that error.',
        'Raise Bore sides until the margin changes sign. Watch the brackets at each flat.',
        'Model the bore with corners on the nominal radius. Keep the pin and bore coaxial and preserve the outer housing.',
        'Measure the center-to-flat distance and the closest pin margin on the exported polygons. Report any overlap.','undersized hole polygon faceting'],
      ['compensated-bore','Circumscribed polygon bore','Dividing the intended radius by the cosine of half a polygon step moves the flats out to the nominal circle.',
        'The corners now extend beyond the target circle. A thin housing may lose too much material there.',
        'With allowance fixed, change the number of sides. Check that the flat margin stays fixed.',
        'Size the polygonal cutout by its inradius. Keep the target clearance at the flats and the original pin radius.',
        'Check the fit at each flat and the minimum remaining wall near the enlarged corners.'],
      ['keyed-fit','Aligned polygon fit','Matching side counts and aligning the corners lets the pin’s flats sit parallel to the socket’s flats. Both polygons lose radius in the same directions.',
        'The clearance across the flats is smaller than the radial allowance at the corners. The pin may fit in only a narrow range of orientations.',
        'Choose Top and compare the parallel edges on either side of each bracket.',
        'Match indexed corner directions on both keyed profiles. Preserve their nominal radial allowance.',
        'Measure flat separation, check all corners and test a small rotation away from the alignment mark.'],
      ['phase-interference','Rotational interference','Turning the inner polygon by half a step aims its corners at the narrowest parts of the opening. The same pin now reaches farther toward each flat.',
        'A fit in one pose cannot establish room to rotate. This centered, regular pair gives a simple worst orientation.',
        'Toggle between the keyed pair and half-step rotation. Compare the margin at the same side count.',
        'Test the pin at its limiting rotation while keeping radii, alignment of the axes and side counts fixed.',
        'Sweep the allowed rotations and record the smallest signed clearance. Highlight the first contacting edges.']
    ]
  });
  lesson({
    model:'draft',group:'Clearance in motion',question:'Why is a part stuck when it fits perfectly in its starting position?',selector:'Wall shape',motion:true,
    choices:['Opening taper','Reverse taper','Local undercut'],defaults:[12,178],
    controls:['Reference angle/4 16/°/Set the width change from the vertical rise. The lip uses part of that change.','Body height/124 214 6/ hundredths/Keep the top half-width fixed at 0.92.'],
    sources:[['Autodesk Fusion · Draft planes and pull direction','https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/GUID-83C650C2-E602-4BBC-AC9A-AB9A96F07B72.htm'],
      ['Autodesk Fusion · Draft analysis','https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/GUID-2CECE70A-7FD8-42CF-91C9-9A53B087BF96.htm'],interference],
    heading:'Check the entire travel against the shape of the opening',
    evidence:'The center piece attempts a straight upward pull between matching rigid jaws. Gold traces the original side profile. Red shows an impossible pose with overlap. The signed side margin compares the half-widths of the key and cavity at all height breaks on either part within the shared range. Linear sides make those the possible extrema. This geometric thought experiment ignores friction and deflection. The motion continues through collisions so they remain visible.',
    experiment:'Choose Front. Scrub to 2 s for the seated pose, then toward 0 s for a partial pull. Check whether a shoulder crosses the gold boundary and compare the sign of the side margin.',
    rows:[
      ['positive-draft','Positive draft','A section moving upward enters a wider opening. The original snug fit gains side clearance as soon as the part rises.',
        'Positive draft on one side says nothing about hidden features or other pull directions. This model checks two symmetric jaws.',
        'Follow the growing dark gaps between the orange key and its original profile.',
        'Taper the sliding profile toward the bottom for an upward pull. Hold the top width and pull axis fixed.',
        'Check cross sections throughout the stroke. Confirm positive side clearance after initial contact and inspect the narrow end.'],
      ['negative-draft','Negative draft','An upward motion brings a wider section against narrower walls. The fit at rest becomes an overlap.',
        'Reversing the pull can change the sign. A different opening or a split enclosure may be needed if both ends must stay wide.',
        'Start at 2 s and step away from rest. Watch the margin turn negative.',
        'Visualize the reverse taper against an upward extraction path. Preserve the original cavity and key dimensions.',
        'Find the first penetrating pose. Test the opposite direction separately before proposing a geometry change.'],
      ['local-undercut','Local undercut','A projecting lip below the opening creates a local obstruction even when the bottom is narrower than the top.',
        'Checking only the two end widths misses the undercut. This straight pull does not test angled removal or a moving side piece.',
        'Pause near the start of the pull. Follow the wide shoulder toward the short sloped section above it.',
        'Identify the trapped shoulder on the original upward stroke. Preserve the functional lip and test a separate release direction.',
        'Measure the minimum signed gap over the complete stroke and compare it with a check using only the two end widths.']
    ]
  });
})();
