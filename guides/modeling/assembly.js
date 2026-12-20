(() => {
  'use strict';
  const {lesson,blender,rhino,refs}=window.meshLab;
  const repair=['CGAL · Polygon mesh repair','https://doc.cgal.org/latest/PMP_Mesh_repair/index.html'];
  const topology=['Open3D · Manifold tests and mesh filters','https://www.open3d.org/docs/0.15.1/tutorial/geometry/mesh.html'];
  Object.assign(refs,{repair,topology});
  lesson({
    model:'repeat',group:'Repeating modules',question:'How can I distribute repeated parts without rotating each one by hand?',selector:'Distribution',
    defaults:[8,84],controls:['Copies/4 12//The module count includes the original.','Module width/48 114 3/%/Scale each rib in its local width direction.'],
    sources:[rhino('Rectangular array','array'),rhino('Polar array','arraypolar'),rhino('Copies on a curve','arraycrv'),rhino('Helix','helix')],
    heading:'The layout rule also sets the direction of each copy',
    evidence:'The same rib is copied along a straight rail, around a circle, up a helix or along an open arc. Its local width stays tangent to the circular plan on all three rotating layouts. The arc includes its two ends. A full ring omits the repeated endpoint. All copies here are independent polygons for inspection.',
    experiment:'Choose Top and set Copies to eight. Compare the direction of successive ribs. Return to the angled view to distinguish a flat ring from a helix. Widen the ribs to expose possible intersections.',
    rows:[
      ['linear-array','Linear array','A repeated translation spaces identical parts along one axis without changing their orientation.',
        'With a fixed span, increasing the count reduces the gaps and can cause overlap.',
        'The two end ribs stay put as more copies appear between them.',
        'Distribute repeated ribs uniformly between fixed endpoints. Keep their local orientation and dimensions.',
        'For n copies, check n minus one equal intervals and inspect the narrowest gap.'],
      ['polar-array','Polar array','Rotating a part through equal steps about a pivot produces a closed ring with matching directions around the center.',
        'Including both zero and a full turn duplicates the first part. Inner corners can still collide.',
        'Choose Top and compare the last-to-first gap with the other gaps.',
        'Repeat the module around a full circle with the local width tangent to the ring. Preserve the pivot and radius.',
        'Verify the angular step is a full turn divided by the copy count and no two instances share a center.'],
      ['helical-array','Helical array','Each copy changes angle and height. Discrete ribs form a spiral stair instead of one flat ring.',
        'Equal vertical steps do not guarantee clearance between parts on adjacent turns.',
        'Orbit sideways to separate the high copies from the low ones.',
        'Distribute separate modules over the specified helix. Preserve each part and align its width with the plan tangent.',
        'Check equal angular and height increments separately. Inspect the clearance where successive turns overlap in plan.'],
      ['curve-array','Array along an open arc','An open path has two different ends. Rotating each copy with the tangent keeps its facing aligned with the arc.',
        'Local gaps on the inner side are narrower than on the outer side. Wider parts can intersect there first.',
        'The first and last ribs mark the endpoints of the arc.',
        'Place modules at equal arc-length intervals along the open circular rail. Keep the end anchors fixed.',
        'Verify both endpoints are occupied and each local width follows its tangent. Check the inside corners.']
    ]
  });
  lesson({
    model:'mirror',group:'A mirrored seam',question:'Why does my symmetric mesh split down the middle?',selector:'Center seam',
    choices:['Gap','Coincident halves','Welded seam'],defaults:[173,65],
    controls:['Half-span/120 205/ hundredths/Set the width of one wing.','Front depth/30 105 5/ hundredths/Make the two halves thicker at the middle.'],
    sources:[blender('Mirror plane and merge distance','modifiers/generate/mirror'),repair],
    heading:'Coincidence and connection are different tests',
    evidence:'The right half begins as a mesh with an open side. Reflecting it reverses handedness, so the copied faces reverse their index order. With the gap closed, both sets of boundary points occupy identical positions. Welding reuses a single set of indices along the seam. A wide merge tolerance on a production asset can collapse unrelated features.',
    experiment:'Compare Coincident halves with Welded seam in Surface. They can look identical. Switch to Check borders and compare the open-edge and vertex counts.',
    pair:['coincident-halves','mirror-weld','Touching vs welded','Look for the gold line on the center plane. Only the welded grip has a shared line of vertices.'],
    rows:[
      ['mirror-gap','Mirror plane gap','An offset between the source boundary and the reflection plane appears on both sides. The opening is twice the original offset.',
        'A deliberate gap may be appropriate for separate parts. Do not merge unrelated moving pieces.',
        'The center gap exposes the background and two gold openings.',
        'Mirror the grip with a deliberate center clearance. Keep the two outlines symmetric and maintain outward winding.',
        'Measure the gap against twice the source offset. Confirm each half keeps its own open boundary.'],
      ['coincident-halves','Coincident mirror halves','Two boundary loops can share positions while retaining separate vertex identities. They appear closed until deformation pulls them apart.',
        'A silhouette check alone misses this seam. A border test must use the mesh indices.',
        'Switch to Check borders and find the highlighted seam despite the lack of a visible gap.',
        'Identify the overlapping border loops after mirroring. Preserve the surface positions and report the duplicate points.',
        'Compare coordinate matches with index matches. Verify that each overlapping edge still has one incident face.'],
      ['mirror-weld','Mirror and weld','Sharing the reflected boundary points joins the two halves. Interior seam edges now belong to two faces.',
        'A weld only connects matching points. Different edge counts or distant endpoints need a separate repair.',
        'The seam loses its border highlight. Inspect the reduced vertex count.',
        'Mirror the finished half and join the matching center vertices. Keep the outside silhouette and unrelated seams.',
        'Check for zero open edges at the center, consistent face orientation and no collapsed nearby detail.']
    ]
  });
  lesson({
    model:'thickness',group:'Adding wall thickness',question:'How do I thicken a shell without changing a mating diameter?',selector:'Wall placement',
    defaults:[26,36],controls:['Radial thickness/5 47/ hundredths/Measure outward horizontally, not perpendicular to the wall.','Flare/0 72 3/ hundredths/Increase the radial difference from base to mouth.'],
    sources:[blender('Solidify offset and thickness','modifiers/generate/solidify','5.0'),rhino('Offset surfaces','offsetsrf')],
    heading:'Choose the reference wall first',
    evidence:'The original taper provides a reference radius at each end. This demonstration makes a second skin by a radial offset, reverses its faces and bridges both rims. On a slope, the normal separation is smaller than the radial thickness. The diameter readout is measured at the mouth.',
    experiment:'Choose Top. Increase Radial thickness and compare both diameters. Inward placement keeps the outside fixed. Outward placement keeps the opening fixed. Centered placement changes both equally.',
    rows:[
      ['wall-inward','Inward shell','Adding material toward the axis keeps the original outside diameter. The opening loses twice the radial thickness.',
        'A narrow opening can close or intersect itself before the required thickness is reached.',
        'Follow the outer rim while changing Radial thickness.',
        'Thicken the shell inward along the radial direction. Preserve its outer envelope and bridge its boundary rims.',
        'Measure the outer diameter and the remaining opening at both ends. Check for inverted inner faces.'],
      ['wall-midplane','Centered shell','Placing half the thickness on each side keeps the reference profile midway between the two skins.',
        'Neither physical surface matches the original profile. Check any interfaces that depend on the exact outside diameter.',
        'Compare the inner and outer diameter changes with the original middle profile.',
        'Add a centered radial wall around the reference surface. Preserve the midpoint radius at each section.',
        'Check that the mean of the two radii equals the reference radius and the difference equals the requested thickness.'],
      ['wall-outward','Outward shell','Adding the second skin away from the axis preserves the bore and increases the outside diameter.',
        'The extra material can interfere with nearby parts. On a taper the radial and normal thicknesses differ.',
        'Raise Radial thickness and watch the inner diameter stay constant.',
        'Grow the wall outward while retaining the original bore. Preserve the cap openings and join both rims.',
        'Measure the inner diameter at both ends. Check the increased exterior width against adjacent components.']
    ]
  });
  lesson({
    model:'boolean',group:'Combining solids',question:'How can the same two blocks make a boss, a hole or a plug?',selector:'Boolean operation',
    defaults:[48,25],controls:['Tool half-width/21 66 3/ hundredths/Change the width of the crossing tool.','Tool offset/-75 75 5/ hundredths/Shift the tool horizontally inside the plate.'],
    sources:[rhino('Union','booleanunion'),rhino('Difference','booleandifference'),rhino('Intersection','booleanintersection')],
    heading:'Keep the cells that satisfy the membership test',
    evidence:'These closed boxes share the same axes. Splitting space at their six sets of opposing planes makes membership constant inside every cell. Each operation keeps a different subset. Shared interior walls are removed and volume sums the occupied cells. General polygon booleans also need to handle arbitrary face intersections and tolerances.',
    experiment:'Compare Union with Difference at the same width and offset. In the latter the background should show through the hole. Intersection isolates the plug. The plug volume plus the cut plate volume should recover the original plate volume of 6.0288 cubic units before rounding.',
    pair:['boolean-union','boolean-cut','Boss vs through-hole','Use the same tool. Check whether the orange faces project from the plate or line an opening.'],
    rows:[
      ['boolean-union','Boolean union','Keeping points inside either block creates one connected form. Shared internal walls disappear.',
        'Touching at just an edge or point can leave an invalid junction even if both input blocks are closed.',
        'Look at the tool protruding on both sides. The contact region has no internal faces.',
        'Unite the overlapping solids, preserving their exposed surfaces and removing interior walls.',
        'Inspect the joined boundary and verify the volume equals both original volumes minus their overlap.'],
      ['boolean-cut','Boolean difference','Keeping the plate outside the tool removes the shared volume. The crossing tool leaves a through-hole.',
        'Swapping the input order cuts a different object. Coplanar or barely touching faces deserve a separate test.',
        'Choose Front and look through the opening. Orbit to see the amber inner walls.',
        'Cut the tool volume from the host plate. Preserve the host outline and give the opening continuous side walls.',
        'Check both exits, the wall winding and the volume removed. Verify that the result has no open border edges.'],
      ['boolean-overlap','Boolean intersection','Retaining only the common volume produces a plug limited by the width of the tool and the depth of the plate.',
        'Disjoint solids leave an empty intersection. A touching surface alone has no thickness.',
        'Compare the depth of the plug with the original plate thickness.',
        'Extract the solid shared by the two inputs. Keep their positions unchanged and discard all material outside the overlap.',
        'Check that all resulting vertices lie in both inputs and compare the volume with the product of the overlap dimensions.']
    ]
  });
  lesson({
    model:'volume',group:'Meshing a volume',question:'Why does a smooth form turn blocky when I remesh it?',selector:'Reconstruction',
    defaults:[12,62],controls:['Cells per axis/6 20 2//Subdivide the same 3.6-unit box.','Center offset/28 90 2/ hundredths/Move the original sphere centers in opposite directions.'],
    sources:[['Open3D · Voxel grids','https://www.open3d.org/docs/release/tutorial/geometry/voxelization.html'],
      ['VTK Book · Contouring and tetrahedral cells','https://book.vtk.org/en/latest/VTKBook/06Chapter6.html'],
      ['Vinicius Santos · Polynomial smooth minimum','https://vgracianos.github.io/blog/smin/']],
    heading:'Sampling resolution and field blending do different jobs',
    evidence:'The first lab keeps every cell whose center lies inside either sphere. The second samples signed distance at grid corners and cuts six tetrahedra per cube at zero. The third uses the same extraction after a polynomial smooth minimum with width 0.76. That changes the underlying field near the join. The values are illustrative model choices.',
    experiment:'Choose Surface. Compare the two triangular extractions at 16 cells per axis. Move the spheres apart until the hard union separates. Check whether the smooth union still has a bridge. Try a coarser grid before deciding the objects really connect.',
    pair:['marching-tetrahedra','smooth-union','Hard vs soft union','Inspect the narrow join between lobes at identical grid resolution.'],
    rows:[
      ['voxel-centers','Voxel occupancy surface','A center test keeps or rejects a whole cube. Exposed cube sides make the sampled boundary easy to see.',
        'Features smaller than a cell can vanish or connect by accident. A center test can miss a thin surface crossing a cell.',
        'Look for square steps along the outside of both lobes.',
        'Build a solid occupancy grid using an explicit center test and emit only faces between occupied and empty cells. Preserve the sampling bounds.',
        'Compare two cell sizes. Check exposed faces and the fate of the narrowest gap.'],
      ['marching-tetrahedra','Marching tetrahedra','Splitting each cell into tetrahedra lets the mesh place vertices where field values cross zero along edges.',
        'The choice of internal diagonals can introduce a directional bias. Small triangles can crowd near grid corners.',
        'Turn on Faces + edges and inspect the triangular bands across the curved shell.',
        'Extract the zero contour from a regular field with a consistent tetrahedral split. Reuse shared edge intersections.',
        'Check that neighboring cells agree along their common faces. Compare surface and triangle count at two resolutions.'],
      ['smooth-union','Smooth implicit union','A smooth minimum rounds the field where the two signed distances are similar. The new zero contour can grow a wider neck.',
        'The resulting field need not be an exact distance function. Blending can join nearby parts that should remain separate.',
        'Choose Surface and compare the valley between the two spheres with the hard union.',
        'Blend the two implicit shapes with a local smooth minimum. Keep the original field away from the transition and preserve the extraction grid.',
        'Measure the neck and distant radii. Check for unintended bridges and repeat at a finer resolution.']
    ]
  });
})();
