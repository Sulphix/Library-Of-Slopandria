(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {detail,outline}=B;
  const edgeNames=['Entire','Serrate','Dentate','Crenate','Sinuate','Double serrate','Spiny'];
  const margins=B.chapter({
    group:'Leaf margins',selector:'Edge',choices:edgeNames,
    question:'How do I tell saw teeth, little scallops and prickly leaf margins apart?',start:'serrate',
    controls:['Vein pairs/5 18//For toothed examples this also sets the repeat count.','Tooth depth/4 22/ units','Blade width/108 212 4/ units'],defaults:[11,13,160],
    heading:'Follow a single edge past several protrusions',
    sources:'texas margin shapeAtlas tamu',
    evidence:'Serrate teeth point toward the leaf tip. Dentate teeth face away from the central rib. Crenate refers to rounded teeth, and sinuate describes deeper waves along the edge. For a common design control we tie the number of repeats to the side vein count here. Real leaf veins need not follow this rule.',
    experiment:'Pin Serrate and switch to Dentate. Compare the direction of a single tooth in the lens, then choose Double serrate and look for the second scale of teeth.',
    render(k,s,[edge,pitch,depth,width]){
      const opts={edge,pitch,depth,h:260,w:width*.5,pairs:pitch};
      detail(k,s,opts,outline(opts,1,.54),3.12,
        ['Continuous edge','Points toward the tip','Points away from midrib','Rounded teeth','Sweeping waves','Two tooth scales','Sharp projecting points'][edge],
        'Leaf margin',edgeNames[edge]+' margin',pitch+' vein pairs');
    },
    rows:[
      ['entire-edge','Entire margin','An uninterrupted edge keeps a blade legible at small scale. The surface can still show strong veins.','Entire describes the absence of teeth or lobes. It says little about curl or surface texture.','Trace the continuous outer line in the lens.','Keep the same blade dimensions and veins. Draw a smooth unbroken margin and check that no tooth breaks the silhouette.'],
      ['serrate','Serrate margin','Short saw teeth lean toward the tip, giving the perimeter a direction.','Large uniform teeth can make the edge look like a literal saw. Vary their size after the broad shape reads.','Compare each long rising edge with its short return.','Cut forward-leaning teeth along the margin. Keep the central rib fixed and verify that the tips lean toward the apex.'],
      ['dentate','Dentate margin','Tooth tips project outward from the blade. The repeated peaks give the side a direct, angular rhythm.','Along a curved edge the outward direction changes. A single fixed angle may mislead.','Inspect the nearly symmetric teeth at the widest point.','Add outward-facing teeth to the blade. Keep the width and spacing. Check the central teeth against the local edge direction.'],
      ['crenate','Crenate margin','Small rounded scallops soften the edge while keeping regular indentations between them.','Coarse waves that move the entire side can read as a sinuate margin.','Look for rounded humps meeting in narrow valleys.','Build small scallops on a broad blade. Preserve the midrib. Verify rounded peaks and distinct shallow notches.'],
      ['sinuate','Sinuate margin','A few broad waves carry the outline in and out over longer distances than fine teeth.','Deep narrow cuts can separate the side into distinct lobes.','Follow one smooth wave through several veins.','Shape broad undulations along a leaf. Preserve its length. Check for smooth valleys without repeated sharp teeth.'],
      ['double-serrate','Doubly serrate margin','A smaller series of teeth runs along larger saw teeth, giving the margin a second level of detail.','At a distance the secondary peaks may form a distracting flicker.','Find the smaller points on one long tooth in the lens.','Add secondary teeth along each primary tooth. Retain the main outline. Check both scales close up and simplify distant versions.'],
      ['spiny-margin','Spiny margin','Isolated narrow points break the silhouette with sharp projections and a visible gap between them.','At low resolution the points may disappear long before the rest of the blade.','Follow the smooth run between two projections.','Place separated spines along an otherwise quiet margin. Keep blade size fixed. Check that the gaps remain visible in silhouette.']
    ]
  });
  const inactive=g.inactive;
  g.inactive=(s,v)=>s.group===margins[0].group&&v[0]===0?{2:'An entire edge has no teeth.'}:inactive(s,v);
  const corners=['Acute','Acuminate','Obtuse','Rounded','Truncate','Emarginate','Mucronate'];
  B.chapter({
    group:'Leaf tips',selector:'Apex',choices:corners,
    question:'How can two pointed leaves have such different tips?',start:'acuminate-tip',
    controls:['Blade width/132 190 2/ units','Vein pairs/4 13','Study view/Color,Ink'],defaults:[154,8,0],
    heading:'Change the last third of a blade',
    sources:'blades shapeAtlas',
    evidence:'The apex is the far end of the blade. Acute and obtuse describe the angle where the sides meet. Acuminate describes a gradual narrowing into a long point. A small abrupt projection on a fuller end is a mucro. These drawings hold the basal region constant to isolate the tip.',
    experiment:'Choose Ink, pin Acute and switch to Acuminate. Compare how far the narrowing extends toward the middle. Now choose Mucronate and locate the short projection.',
    render(k,s,[tip,width,pairs,style]){
      detail(k,s,{tip,h:258,w:width/2,pairs},[0,tip===5?-231:-247],1.79,
        ['Sharp corner','Prolonged point','Wide corner','Round arc','Flat end','Notched end','Abrupt point'][tip],
        'Apex study',corners[tip]+' tip',width+' units wide',style*2);
    },
    rows:[
      ['acute-tip','Acute leaf tip','Two edges converge in a sharp point with an included angle under ninety degrees.','A silhouette alone cannot show whether a tip folds away from the viewer.','Follow the straight sides meeting at the upper corner.','Give the blade an acute tip. Preserve the lower profile. Check the flat tip angle and eliminate a sharp pasted-on spike.'],
      ['acuminate-tip','Acuminate leaf tip','Long inward curves draw out the last part of the blade into a slender point.','A short spike on a blunt end has a different construction.','Trace how the sides narrow well below the tip.','Draw out a long taper from both sides of the blade. Keep the lower two-thirds. Verify that narrowing is continuous into the point.'],
      ['obtuse-tip','Obtuse leaf tip','Two edges meet in a point wider than a right angle. The end looks blunt while retaining a corner.','Smoothing the final corner too far turns the junction into a rounded cap.','Find the shallow point at the central rib.','Give the apex an obtuse angle. Preserve overall width. Confirm that a wide distinct corner remains at full resolution.'],
      ['rounded-tip','Rounded leaf tip','The two sides flow into one continuous cap, softening the silhouette at the far end.','A low-polygon curve can introduce corners that resemble a blunt angular tip.','Follow the arc through the center without finding a point.','Round the apex into a continuous arc. Preserve blade width. Check for flat spots or a corner at the center.'],
      ['truncate-tip','Truncate leaf tip','A short straight edge across the end makes the blade look squared off.','A flat silhouette can also suggest damage. Repetition across intact leaves helps establish the design.','Locate both upper corners in the magnification.','End the leaf with a short flat edge across the rib. Keep the base fixed. Verify the two corners in silhouette.'],
      ['emarginate-tip','Emarginate leaf tip','A notch cuts into the apex and leaves two shoulders extending beyond the central rib.','An extremely shallow notch can vanish with texture filtering.','Look for the inset above the end of the rib.','Cut a clear notch at the apex. Preserve both shoulders. Check that the notch remains visible at intended scale.'],
      ['mucronate-tip','Mucronate leaf tip','A short abrupt point interrupts a fuller rounded end. Its sudden change of width distinguishes it from a long taper.','An oversized projection can look like a separate attached thorn.','Locate the shoulder on each side of the small point.','Add a small sharp mucro at the end of the midrib. Keep the round shoulders. Check that the projection starts abruptly.']
    ]
  });
  const bases=['Cuneate','Cordate','Sagittate','Hastate','Truncate','Oblique'];
  B.chapter({
    group:'Leaf bases',selector:'Base',choices:bases,
    question:'How can I give the stalk end of a leaf a heart or arrow shape?',start:'cordate-base',
    controls:['Blade width/136 196 2/ units','Vein pairs/4 12','Study view/Color,Ink'],defaults:[174,7,0],
    heading:'Follow the blade down to its stalk',
    sources:'blades shapeAtlas tamu vt',
    evidence:'For a heart shape look for rounded lobes around the petiole, the stalk of a leaf. Arrow-shaped leaves have pointed lobes extending toward the base. Spear-shaped leaves can have a similar tip but their basal lobes flare sideways. The outline at the stalk is independent of the form at the tip.',
    experiment:'Keep the width constant. Pin the arrow shape and change to the spear shape. Check which points reach farther down and which reach farther sideways.',
    render(k,s,[base,width,pairs,style]){
      detail(k,s,{base,h:222,w:width/2,pairs},[0,0],.99,
        ['Wedge at the stalk','Rounded lower lobes','Downward lobes','Outward lobes','Squared lower edge','Unequal sides'][base],
        'Basal outline',bases[base]+' base',width+' units at midpoint',style*2);
    },
    rows:[
      ['cuneate-base','Cuneate base','Two narrowing sides form a wedge where the blade meets the stalk.','A very long taper into the stalk can obscure where the blade starts.','Inspect the straight lower edges on either side.','Narrow the base into a wedge. Preserve leaf length and stalk position. Check that each side converges to the same point.'],
      ['cordate-base','Cordate base','Rounded lobes extend below the stalk junction to form a heart-shaped indentation.','Pointed downward lobes change the silhouette toward an arrowhead.','Find the stalk in the recess between the round lobes.','Build a heart-shaped base around the existing stalk. Retain the tip. Verify two rounded lobes and a central recess.'],
      ['sagittate-base','Sagittate base','Two pointed lobes reach back along the stalk, giving the whole leaf the outline of an arrowhead.','If the points spread too far sideways the base reads as a spear shape.','Locate where both points end relative to the stalk.','Give the leaf two backward-pointing lobes. Preserve the stalk. Check that the lobe tips lie below the attachment.'],
      ['hastate-base','Hastate base','Pointed lobes flare sideways like the barbs of a spear and widen the lower silhouette.','From the side these lobes can overlap in projection.','Compare their side reach to the midpoint width.','Flare the basal lobes outward. Keep the upper blade fixed. Verify that the lobes project laterally beyond both sides.'],
      ['truncate-base','Truncate base','A broad lower edge meets the stalk almost at right angles, creating a flat stop in the outline.','A cropped leaf photograph can give a false impression of a square base.','Follow the short level baseline through the attachment.','Make the lower blade end in a straight cross-edge at the stalk. Preserve upper curvature. Check the complete blade in plan view.'],
      ['oblique-base','Oblique base','Unequal sides make one half of the blade extend farther down the stalk than the other.','Tilting the entire leaf only rotates the asymmetry you already have.','Compare the outline heights at equal distances from the stalk.','Offset one side of the leaf base. Preserve the tip and stalk axis. Check for asymmetry in a face-on view.']
    ]
  });
})();
