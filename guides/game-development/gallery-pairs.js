{
 function hall(chapter,pos,a,b,left,right,cue){
   compare(chapter,[pos],['hall-'+a,'hall-'+b],[left,right],cue)
 }
 hall(1,17,'vertical','bent','Straight up','Toward open space','The floor receives blue fill from the left and orange from the right. Sampling toward the average open direction lets the colors separate near the spheres.')
 hall(2,9,'lit','shadow','No shadows','Distance field shadows','Check the soft tip of the large sphere’s shadow. The renderer steps toward the light using the distance to the nearest sphere and estimates soft edges from near misses.')
 hall(2,19,'shadow','occluded','Sun shadows only','Distance field AO added','Inspect the narrow gaps under and between the spheres. The renderer samples distances along each surface normal to estimate how much ambient light reaches it.')
 hall(2,20,'stale','baked','Old floor texture','Rebaked AO','Look in front of the orange sphere. A dark patch remains where the sphere used to sit until the floor’s occlusion texture is rebuilt.')
 hall(2,22,'grooves','micro','Normal variation','Cavity shading','Inspect the fine bands around the orange sphere. The renderer reduces direct light inside the grooves using their depth and the light angle. The silhouette stays round.')
 hall(3,3,'blank','probe','Constant reflection','Local probe','The tiles now reflect a six-sided capture of this room. Look closely at the arches. A single capture point gives imperfect alignment across a large floor.')
 hall(3,4,'old','box','Stale capture','Updated capture','The round lamp moved to the center of the wall. Refreshing the stored view moves its reflection out of the blue panel.')
 hall(3,5,'probe','box','Direction only','Room box fitted','Trace the vertical lights down to the floor. Both renders use the same cubemap. Intersecting each reflection ray with the room box makes the stripes meet the wall.')
 hall(3,13,'sparkle','smooth','Narrow highlights','Filtered highlights','Enlarge the glint on the big teal sphere. Variation in nearby normals widens the highlight and lowers its peak. A moving view would reveal whether flicker improves.')
 hall(4,15,'white','blue','White noise','Blue noise','Inspect the floor in each full view. The second sample pattern suppresses broad clumps of noise. Each sample covers a three-pixel square here to make the pattern visible.')
 hall(17,7,'occluded','rate','Full shading','Coarser sides','Check the small blue sphere on the right. This software demonstration shares a lighting result across exaggerated 8 × 8 blocks at the sides while the center keeps full shading. It measures no GPU speedup.')
}
