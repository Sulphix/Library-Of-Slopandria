(() => {
  'use strict';
  const {lesson,blender}=window.meshLab;
  const skin=blender('Armatures and weights','modifiers/deform/armature','5.1');
  const bend='Bend angle/18 96 3/°/Set the greatest rotation in the four-second pose test.';
  const joint=['Khronos · Skinning with joint matrices','https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_020_Skins.html'];
  lesson({
    model:'hinge',group:'Weights at a hinge',question:'How can I stop a sleeve folding at a single edge?',selector:'Bend influence',motion:true,
    choices:['Rigid assignment','Linear ramp','Smooth ramp'],defaults:[66,34],
    controls:[bend,'Sleeve radius/18 46 2/ hundredths/Show how the same weighting behaves at different thicknesses.'],
    sources:[skin,['Jacobson et al. · Local deformation weights','https://igl.ethz.ch/projects/bbw/']],
    heading:'A weight field determines which part follows the turn',
    evidence:'Each ring rotates by a fraction of the same joint angle. In this example the fraction changes as a step, a linear ramp or a cubic smoothstep through a 1.7-unit interval. The study isolates weight placement using an angle-based rotation. It does not solve automatic skin weights or muscle motion.',
    experiment:'Choose Front. Drag Scrub to the start for maximum bend. Use Step to advance a frame at a time. Compare the inner elbow and outer edge under the three assignments. Use X-ray for the joint guides.',
    rows:[
      ['rigid-assignment','Rigid vertex assignment','Each point follows one side of the joint completely. The whole change in direction falls between two neighboring rows.',
        'This can suit a hinged hard part. A continuous sleeve can fold through itself because the influence changes abruptly.',
        'Watch where the amber strip breaks direction during the turn.',
        'Bind the rigid segments to their respective bones with no intermediate influence. Preserve the pivot and part lengths.',
        'Pose the joint through its full range. Confirm the segments stay rigid and inspect the clearance at their boundary.'],
      ['linear-weight-ramp','Linear influence ramp','A constant change in influence across the transition shares the rotation among several rows.',
        'The rate changes abruptly at the ends of the ramp. A straight section can develop a visible kink where weighting begins.',
        'Compare how far the transition spreads along the sleeve.',
        'Blend joint influence with a linear ramp across the bend zone. Keep the end rings fully attached to their own segments.',
        'Sample weights across the zone, check the endpoints and inspect both sides at maximum bend.'],
      ['smooth-weight-ramp','Smooth influence ramp','A gentle start and finish reduce sudden changes of influence where the rotating section meets the rigid ends.',
        'The middle has to absorb more of the change. A short zone or thick sleeve can still pinch.',
        'Follow the first few moving rings and compare their transition into the fixed side.',
        'Ease the bend weights smoothly into each rigid end. Keep the same transition width and endpoint rotations.',
        'Check the slope of the weight field at both ends and inspect the inside fold throughout the pose test.']
    ]
  });
  lesson({
    model:'density',group:'Topology for bending',question:'Where should the extra rows go on an elbow?',selector:'Ring spacing',motion:true,
    choices:['Even','Joint focused','End focused'],defaults:[72,10],
    controls:[bend,'Lengthwise spans/4 24 2//Distribute this many intervals over the same straight sleeve.'],
    sources:['structure',skin],heading:'Spend the same face budget in different places',
    evidence:'The sleeve bends through a fixed smooth angular ramp. Its rows begin evenly spaced, clustered near the middle, or clustered at the ends. All three are resampled from the same straight rest shape. The count inside the active interval indicates how many rows sample the bend. An effective production layout also depends on the skin weights and required poses.',
    experiment:'Set Lengthwise spans to eight. Compare the number of rings in the bend zone, then inspect the outer arc and the inside fold as the joint opens.',
    pair:['even-rings','joint-rings','Even vs joint-focused rows','Compare the curve at the bent elbow while the total face count stays fixed.'],
    rows:[
      ['even-rings','Uniform ring spacing','Evenly spaced sections distribute mesh detail at a constant rate along the straight sleeve.',
        'A short bending region may get few rows while a long rigid portion receives many.',
        'Watch how the initially even spaces expand and compress near the joint.',
        'Lay out evenly spaced rings over the entire sleeve as a baseline. Preserve its rest dimensions.',
        'Measure rest spacing, count rings inside the active zone and compare the bent silhouette.'],
      ['joint-rings','Joint-focused topology','Placing more rows near the changing rotation gives the mesh more samples to follow a curved pose.',
        'More rows cannot correct a poor deformation rule. Too much clustering leaves long faces elsewhere.',
        'Count the closely spaced rows at the elbow and the longer spans toward both cuffs.',
        'Redistribute the existing rings toward the bending region. Keep the face budget and rigid endpoints fixed.',
        'Compare the outer contour and inside fold throughout the pose cycle. Confirm the face count has not changed.'],
      ['end-rings','Anchor-focused topology','Crowding rings near the ends preserves sampling around rigid attachments at the expense of the free middle.',
        'The bend can become angular even when the mesh looks dense near the cuffs.',
        'Compare the dense ends with the number of rings crossing the joint.',
        'Reserve more rings for attachment details at either end while preserving the original span and budget.',
        'Verify the attachment dimensions and check whether the reduced bend-zone sampling is still adequate.']
    ]
  });
  lesson({
    model:'twistSkin',group:'Skinning a twist',question:'Why does my forearm shrink like a twisted wrapper?',selector:'Blend rule',motion:true,
    choices:['Linear blend','Dual quaternion','Distributed twist'],defaults:[150,100],
    controls:['Twist angle/30 174 3/°/Set the maximum rotation of the right-hand anchor.','Blend half-width/40 160 5/ hundredths/Spread the same turn over a shorter or longer interval.'],
    sources:[joint,['Kavan et al. · Skinning with dual quaternions','https://users.cs.utah.edu/~ladislav/kavan07skinning/kavan07skinning.html'],skin],
    heading:'Averaging positions can pull a ring toward the axis',
    evidence:'Two rotations about one axis share a pivot here. At equal weights, linear position blending shrinks the radius by the cosine of half the twist angle. The dual-quaternion case reduces to a normalized quaternion sum because translation is zero. Distributed twist instead rotates each ring by a linearly interpolated angle. These last two methods can preserve section radius while distributing twist differently.',
    experiment:'Set Twist angle to 120 degrees and inspect the maximum pose. The middle ring starts at 0.530 units. Linear blending should take it to 0.265. Compare the two rotation-based methods and follow the amber stripe on either side.',
    pair:['linear-skin','dual-quaternion-skin','Linear vs dual quaternion','Compare the middle ring at maximum twist and read the measured radius.'],
    rows:[
      ['linear-skin','Linear blend skinning','Averaging two transformed positions moves a point along a chord. During a large twist the chord passes close to the axis.',
        'At a half-turn, equal and opposing contributions can collapse a whole circular section to the axis.',
        'Follow the center ring as the tube twists. Check its reported radius.',
        'Evaluate the sleeve with linear blend skinning as a baseline. Preserve both joint rotations and the weight ramp.',
        'At the equal-weight ring, compare radius with the rest radius times cosine of half the joint angle. Check full-weight endpoints.','candy wrapper twist collapse'],
      ['dual-quaternion-skin','Dual-quaternion skinning','Blending rigid transforms and normalizing the result keeps a rotated section circular in this shared-pivot twist.',
        'Bending can still produce bulges. Scale, translation and rotation signs need care in a full implementation.',
        'Compare the stable gold radius with Linear blend and trace the turn of the amber band.',
        'Evaluate a dual-quaternion alternative using the same rigid joints and normalized weights. Preserve the rest pose.',
        'Compare the center radius and the end orientations through the twist. Inspect bends separately for bulging.'],
      ['twist-chain','Distributed twist','Assigning each section a fraction of the joint angle spreads rotation uniformly across the blend interval.',
        'This one-axis construction assumes a known twist axis. A changing bend axis needs additional rig logic.',
        'Compare the rate of turn of the amber strip with the dual-quaternion result.',
        'Distribute the axial rotation across intermediate twist controls. Preserve the endpoint orientations and section radii.',
        'Sample rotation at equal intervals and check for even angular increments, stable radius and no end drift.']
    ]
  });
  lesson({
    model:'morph',group:'Blending shape targets',question:'Why do two shape keys together distort my model too much?',selector:'Combination',motion:true,
    defaults:[62,71],controls:['Squeeze/5 83 3/%/Move the original middle vertices inward.','Lean/5 98 3/%/Offset the top to one side with a quadratic ramp.'],
    sources:[['Khronos · Morph target deltas','https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_018_MorphTargets.html'],
      ['Blender · Shape key workflow','https://docs.blender.org/manual/en/5.3/animation/shape_keys/workflow.html']],
    heading:'The vertex correspondence stays fixed',
    evidence:'All targets describe changes to the same 208 vertices. The first study adds two weighted offsets to the rest mesh. The second scales the combined offset by normalized rest height. In the third study the base and two target shapes share a normalized weight budget with raw weights 1, squeeze and lean. These are three explicit mixing policies.',
    experiment:'Hold Lean fixed and increase Squeeze. Check the maximum displacement of the top center. Only the normalized mix lets the unrelated squeeze weight reduce the top shift.',
    rows:[
      ['additive-morph','Additive shape targets','Adding separately weighted changes allows the two effects to combine at full strength on the same points.',
        'Large overlapping movements can overdrive a region or cause folds. Changing vertex order breaks correspondence.',
        'At maximum pose, compare the top shift before and after increasing Squeeze.',
        'Combine the two targets as weighted offsets from the same rest mesh. Preserve vertex order and the full independent controls.',
        'Verify each target alone and compare the combined displacement with the sum of its components.'],
      ['masked-morph','Masked shape targets','Multiplying the change by a per-point mask protects the lower section while allowing the top to move fully.',
        'A mask can also mute a target that should remain strong at the base.',
        'Compare the amount of squeeze above and below the middle.',
        'Apply a height-based mask to the shape offsets. Preserve the stationary base row and full top motion.',
        'Inspect displacement at the base, center and top. Check that the original topology is unchanged.'],
      ['normalized-morph','Normalized target weights','Sharing one total weight between rest and target shapes keeps the result inside their weighted range.',
        'Increasing one target can suppress another. This coupling can feel wrong for controls expected to act independently.',
        'Raise Squeeze and watch the maximum top shift decrease at the same Lean.',
        'Normalize the base and target weights together before mixing matched points. Keep the input shapes intact.',
        'Verify the final weights sum to one. Test whether a change to one weight affects another region as intended.']
    ]
  });
})();
