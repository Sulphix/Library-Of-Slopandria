(() => {
  'use strict';
  const {lesson,blender}=window.meshLab;
  const shading=['Blender · Flat and smooth shading','https://docs.blender.org/manual/en/latest/scene_layout/object/editing/shading.html'];
  const normals=blender('Editing normals','meshes/editing/mesh/normals');
  const sides='Sides/6 18//Match the silhouette resolution between versions.';
  lesson({
    model:'shading',group:'Weighting normals',question:'Why does a flat lid look dented after smooth shading?',selector:'Shading rule',
    choices:['Flat','Equal weights','By area','By corner angle'],defaults:[8,32],
    controls:[sides,'Bevel inset/12 54 2/ hundredths/Reduce the top radius to change neighboring face areas and angles.'],
    sources:[shading,normals,blender('Weighted normals','modifiers/normals/weighted_normal','5.0')],
    heading:'The visible highlight can change with identical positions',
    evidence:'Each face has a unit direction perpendicular to its plane. The smooth examples combine those directions at each vertex, normalize the result and interpolate it across the displayed triangles. Votes can be equal, proportional to face area, or proportional to the angle inside each face at that corner. This is a local shading model.',
    experiment:'Set Sides to eight. Compare Surface and Faces + edges. Check the outline and counts, then orbit under the same light. Narrow the bevel and inspect the effect of weighting by area.',
    pair:['equal-normals','area-normals','Equal vs area weighting','Compare the apparent flatness of the top and the highlight near the bevel. Geometry is fixed.'],
    rows:[
      ['flat-faces','Flat face shading','Every point on a planar polygon uses the same normal. Lighting changes abruptly where the next polygon faces another direction.',
        'Low-resolution curves show obvious facets. Smoothing may help the lighting, but a jagged silhouette needs geometry.',
        'Look for a nearly uniform value within each broad side panel.',
        'Give each planar polygon its own face normal. Keep positions, polygon indices and material unchanged.',
        'Inspect boundaries under angled lighting and verify constant shading direction across each planar face.'],
      ['equal-normals','Equal-weight normals','Each neighboring face gets one vote. Even a narrow bevel can pull the apparent normal away from a much wider plane.',
        'Uneven tessellation biases the result. Splitting one flat face can give that plane more votes.',
        'Watch the center of the cap and the broad side as you orbit.',
        'Average unit face normals equally across each smooth vertex fan. Preserve positions and intended sharp seams.',
        'Compare a known corner with the normalized sum of its adjacent unit normals. Check the outline is unchanged.'],
      ['area-normals','Face-area weighting','A wide plane contributes more to the corner normal than a small bevel. This can make the broad plane appear flatter.',
        'Large faces can dominate transitions that should appear soft. Inspect the narrow bands too.',
        'Reduce Bevel inset and compare the top against Equal weights.',
        'Weight shared shading normals by incident face area. Preserve the chamfer geometry and outline.',
        'Check the broad face under a moving highlight, then inspect bevel continuity and exported corner normals.'],
      ['corner-normals','Corner-angle weighting','Weighting by the opening angle at each corner reflects how much of the local fan each polygon occupies.',
        'A large corner angle can still belong to a small face. This rule does not prefer the largest polygon by area.',
        'Compare light along the upper rim against the area-weighted cap.',
        'Compute smooth normals using face corner angles as weights. Keep the geometry and hard-edge boundaries.',
        'Split a flat contribution through the same vertex. Verify its two new angles retain the original total contribution.']
    ]
  });
  lesson({
    model:'split',group:'Breaking a highlight',question:'How can the sides stay smooth while the rim looks sharp?',selector:'Sharp edge set',
    choices:['Caps','Circular seams','Longitudinal seams'],defaults:[9,38],
    controls:[sides,'Shoulder width/14 62 2/ hundredths/Set the radial setback between side and lid.'],
    sources:[shading,normals],heading:'An edge can separate two shading neighborhoods',
    evidence:'Marked edges block averaging from one face to the next at their endpoints. A single position can therefore have several corner normals. Switching to Faces + edges reveals the selected boundaries in gold. Nothing here separates the geometric vertices or changes the shape under subdivision.',
    experiment:'Toggle Faces + edges to locate the sharp edges. Compare each preset in Surface. Look for a highlight that remains continuous in one direction but stops in the other.',
    rows:[
      ['cap-normal-split','Split cap normals','Isolating the top and bottom polygons keeps their lighting flat. The sloped shoulders still blend into the barrel.',
        'The shoulder can appear softer than its geometric profile. Hard caps alone do not harden every circular seam.',
        'Look for a sharp change only where a cap meets its neighboring band.',
        'Split the shading normals at both cap boundaries. Keep the barrel and shoulder smoothly connected.',
        'Check the lid stays flat under oblique light and the remaining side bands share normals.'],
      ['band-normal-split','Hard profile breaks','Separating every circumferential seam keeps the different slopes distinct. Each band can still shade smoothly around the barrel.',
        'An overabundance of hard rings can make a rounded bevel resemble stacked parts.',
        'Find the crisp horizontal changes between smooth bands.',
        'Mark circumferential changes in profile as sharp and keep the longitudinal edges smooth. Preserve the mesh connectivity.',
        'Orbit around each band and verify the highlight flows laterally while stopping at the marked rims.'],
      ['rib-normal-split','Longitudinal hard edges','Separating the long ribs creates visible facets around the part while neighboring profile bands can still blend vertically.',
        'Changing where a rib terminates can reconnect corner fans through a cap. Inspect both ends of each marked chain.',
        'Follow a sharp upright ridge across the side. Switch to Faces + edges to see its extent.',
        'Keep the vertical ribs sharp while allowing smooth transitions between profile bands. Preserve vertex positions.',
        'Inspect each upright ridge and the top junctions for unexpected normal sharing.']
    ]
  });
  lesson({
    model:'diagonal',group:'Triangulating bent quads',question:'Why did the surface change after export to triangles?',selector:'Diagonal',
    choices:['First corners','Opposite corners','Shortest','Longest'],defaults:[68,5],
    controls:['Surface warp/15 100/ hundredths/Raise and lower the same grid samples.','Cells per side/3 10//Change the source sampling before splitting the quads.'],
    sources:[blender('Triangulation rules','modifiers/generate/triangulate','5.2'),
      blender('Nonplanar faces and cleanup','meshes/editing/mesh/cleanup')],
    heading:'Four positions need not lie on one plane',
    evidence:'A twisted quad has two possible diagonal splits. Either gives two planar triangles through the same four corners, but the surfaces between them can differ. This example compares two fixed index choices and two rules using the 3D diagonal lengths. Equal lengths use a deterministic index tie-break.',
    experiment:'Keep Cells per side low and raise Surface warp. Compare both fixed diagonals with the wires visible. Switch to Surface to inspect the fold without the overlay.',
    pair:['short-diagonal','long-diagonal','Shortest vs longest','Compare the sum of the gold lengths and the surface between the same corner points.'],
    rows:[
      ['fixed-diagonal','Fixed diagonal','Splitting each quad from corner zero to corner two creates a repeated directional pattern across a consistently ordered grid.',
        'The same index rule can point in another direction if the importer renumbers the corners.',
        'Trace the parallel gold diagonals over the warped patch.',
        'Triangulate the grid with an explicit first-to-third corner split. Preserve source positions and winding.',
        'Verify the resulting triangle indices and check the same diagonal is retained after export.'],
      ['flipped-diagonal','Flipped diagonal','Joining the other two corners reverses the internal fold of each warped quad without moving a point.',
        'Flipping every face can trade one directional artifact for another. Select problem cells individually when appropriate.',
        'Compare the ridge direction with the first fixed split.',
        'Flip the internal diagonals on the affected quad cells. Preserve the outer boundaries and all corner positions.',
        'Check two triangles per cell, consistent orientation and the intended change in the ridge.'],
      ['short-diagonal','Shortest diagonal','Testing both distances per cell chooses the shorter internal edge. Neighboring cells can make different decisions.',
        'Shortest edge length alone cannot guarantee good shading, minimum angle or deformation behavior.',
        'Compare the total gold length with the two fixed patterns.',
        'Choose the shorter 3D diagonal for each convex quad. Preserve positions and document a deterministic tie-break.',
        'Compare both candidate lengths in each cell. Verify the total selected length is no greater than either fixed split.'],
      ['long-diagonal','Longest diagonal','The opposite length rule follows the farther pair of corners. On a saddle it can select a visibly different fold.',
        'Long edges can produce thin triangles. Use this rule only where the intended fold or compatibility requires it.',
        'The long-edge total should meet or exceed both fixed totals.',
        'Reproduce the target tool’s longest-diagonal split while keeping the original mesh points.',
        'Check the larger distance wins in each unequal cell. Inspect for thin triangles and changed highlights.']
    ]
  });
  lesson({
    model:'relax',group:'Relaxing a noisy mesh',question:'How can I smooth a rippled mesh without losing its size?',selector:'Filter',
    choices:['Laplacian','Taubin pair','Pin both rims'],defaults:[1,28],
    controls:['Passes/1 12//The Taubin setting uses one positive and one negative update per pass.','Starting ripple/7 34/%/Vary the starting radius around a one-unit tube.'],
    sources:['topology'],heading:'Watch the shape as well as the noise',
    evidence:'A uniform Laplacian step here moves each point 45% of the way to its neighbors’ mean. The Taubin-style filter follows this with a −47% step using the updated mesh. The third filter fixes both boundary rings. These coefficients illustrate the tradeoff. Real filters may use different weights, constraints or pass bands.',
    experiment:'At one pass, compare the ripple with the mean radius. Increase to eight passes. Compare the height and radius, then inspect the gold fixed rings in the pinned version.',
    pair:['laplace-smooth','taubin-smooth','One step vs compensating pair','Compare the measured mean radius at the same pass count and initial ripple.'],
    rows:[
      ['laplace-smooth','Laplacian smoothing','Moving points toward their neighbors reduces rapid changes in position. On this tube it also pulls the wall inward.',
        'Repeated averaging can shrink the model and round off deliberate features.',
        'Increase Passes and watch both the mean radius and height fall.',
        'Apply uniform Laplacian smoothing to the noisy patch. Preserve connectivity and record the original dimensions.',
        'Measure roughness and dimensional drift after each pass. Stop when either reaches the requested limit.'],
      ['taubin-smooth','Taubin smoothing','A compensating step pushes points away from the updated neighbor average. A tuned pair can soften noise while reducing shrinkage.',
        'This filter does not enforce exact volume. Poor parameters can amplify features or move the borders.',
        'Compare height and mean radius with the ordinary filter after eight passes.',
        'Use paired positive and negative smoothing steps on the same adjacency graph. Keep the point count fixed.',
        'Compare noise and size against a single-step baseline. Check for overshoot and any unintended growth.'],
      ['pin-border','Pinned boundary smoothing','Excluding border points from each update keeps the rim coordinates fixed while the interior relaxes.',
        'The original rim noise stays too. A large mismatch can make a visible transition next to the fixed ring.',
        'Compare the gold rim ripples with the smoother center.',
        'Lock the attachment loops and smooth only the free interior vertices. Preserve all border positions.',
        'Compare every fixed point with its source and inspect the first free row for a discontinuity.']
    ]
  });
  lesson({
    model:'simplify',group:'Removing excess geometry',question:'Which edges can I remove without changing the silhouette?',selector:'Reduction',
    choices:['Planar dissolve','Paired collapses','Reverse split'],defaults:[7,39],
    controls:['Half-grid count/4 12//The source has twice this many cells along each axis.','Ridge height/10 72/ hundredths/Change the source corrugation.'],
    sources:[blender('Decimate methods','modifiers/generate/decimate','5.0'),blender('Cleanup operations','meshes/editing/mesh/cleanup')],
    heading:'Removing rows and moving points lead to different errors',
    evidence:'The fixture is a corrugated sheet made of flat vertical strips. Dissolving redundant cross rows preserves every bend. The collapse study merges selected column pairs at their midpoints. The reverse split keeps every other grid line. These are explicit reduction rules for a known grid, not a general error-minimizing decimator.',
    experiment:'Raise Ridge height. Inspect the outermost points from Top and compare the remaining faces. The reduced count alone cannot tell you whether the outline moved.',
    rows:[
      ['planar-dissolve','Coplanar dissolve','Rows within a flat strip add faces without changing its plane. Removing those rows leaves all corrugation corners in place.',
        'A coplanar edge may carry a material boundary, seam or controller. Check those attributes before removing it.',
        'Rows disappear while every original ridge line remains.',
        'Dissolve redundant coplanar rows in the corrugated sheet. Preserve creases, marked seams and the outer profile.',
        'Overlay the old and new outlines and test surface distance along each flat strip.'],
      ['edge-collapse','Edge collapse','Merging the endpoints of selected edges removes spans. Choosing the midpoint also moves the retained surface.',
        'An unlucky collapse can move a peak, change a boundary or create a thin neighboring face.',
        'Compare the surviving column positions and the amplitude of the ridges.',
        'Reduce the sheet with controlled edge collapses. Protect the required landmarks and record which points move.',
        'Compare the retained silhouette against the allowed error. Check for inverted faces, duplicate edges and isolated vertices.'],
      ['reverse-split','Reverse subdivision pattern','On a known regular grid, retaining alternating rows and columns reconstructs a coarser layout with a quarter as many quads.',
        'This is not an inverse of a smoothing rule. Detail sampled only on the removed rows is lost.',
        'Look for the regular grid and the remaining percentage of faces.',
        'Return the regular grid to every other row and column. Keep the original coarse-grid positions and outer endpoints.',
        'Check for one surviving quad per two-by-two block. Compare any lost peaks with the silhouette tolerance.']
    ]
  });
})();
