(() => {
 'use strict';
 const {lab,num,dist,fstop,viewAngle}=window.guide.photo;
 const {radialProjection,inverseProjection}=window.cameraLab;
 const {rad,width:W,height:H}=window.workshop;
 const lens=['Edmund Optics · From focal length to angular field of view','https://www.edmundoptics.com/knowledge-center/application-notes/imaging/understanding-focal-length-and-field-of-view/'];
 const perspective=['Cambridge in Colour · Viewpoint and focal length','https://www.cambridgeincolour.com/tutorials/camera-lenses.htm'];
 const format=['Cambridge in Colour · Sensor size, field and depth','https://www.cambridgeincolour.com/tutorials/digital-camera-sensor-size.htm'];
 const ca=['Nikon · Distortion, field curvature and chromatic aberration','https://imaging.nikon.com/sport-optics/guide/binoculars/technologies/technologies_08/'];
 const distor=['Edmund Optics · Distortion across the field','https://www.edmundoptics.com/knowledge-center/application-notes/imaging/distortion'];
 const vignette=['Edmund Optics · Relative illumination and vignetting','https://www.edmundoptics.com/knowledge-center/application-notes/imaging/sensor-relative-illumination-roll-off-and-vignetting/'];
 const angle=n=>num(n,1)+'°';
 const size='Sensor width/18 36 2/ mm/Active width after cropping to the same wide aspect ratio.';
 const fnum='Aperture/1.5 8 0.5//Use the f-number for the reference shot.';
 function report(s){
   s.label=num(s.f,1)+' mm   ·   '+fstop(s.n);
   s.left='Horizontal view  '+angle(viewAngle(s.f,s.sensor));
   s.right='Pupil  '+num(s.f/s.n,1)+' mm';
 }
 lab({
   group:'Framing a subject',selector:'Enlarge by',question:'Should I walk closer, use a longer lens or crop the picture?',
   controls:['Subject scale/110 180 5/%/Approximate image height relative to the 34 mm reference.',fnum],defaults:[150,3],
   links:[lens,perspective,format],heading:'Fix the target size, then compare the depth relationships',
   evidence:'For a level rectilinear camera, projected height is proportional to focal length divided by distance and active sensor width. We enlarge the central subject three ways from 34 mm at 1.1 m. Only moving the camera changes how large the near and far layers appear relative to the subject. The displayed crop is re-rendered at full resolution, so it illustrates framing and defocus without simulating lost pixel count.',
   experiment:'Pin the longer lens. Compare a step forward and a central crop at the same requested scale. Watch where the right edge of the planet falls relative to the rocket. Then raise the aperture number.',
   rows:[
     ['optical-enlargement','Longer lens at a fixed position','A longer focal length narrows the recorded angle. Details grow together because the camera sees the same arrangement of rays.','At a fixed f-number the entrance pupil also grows. This can change blur even when two framings look alike.','Compare the planet’s diameter with the height of the rocket.','Increase focal length from the same camera station. Keep the centre subject framed and preserve the spatial relationship of the background.','Compare two landmarks after resizing the original crop to the same scale. Confirm matching perspective and check the new defocus.','optical zoom perspective'],
     ['working-distance','Moving closer','The cup becomes a larger fraction of the view when you approach the rocket. The more distant planet grows less.','Moving closer can cause the foreground to hide the subject. A real lens may also hit its minimum focus distance.','Watch how much of the pencil cup remains at the edge as you move in.','Move the camera toward the subject at fixed focal length. Match the requested image height while preserving real scene dimensions.','Measure the near-to-subject and far-to-subject size ratios. Check clipping and visibility at the new viewpoint.','wide angle perspective exaggeration'],
     ['central-crop','Central sensor crop','Keeping only the centre narrows the field without changing lens position. Enlarging that crop also enlarges every blur spot.','A crop from an existing capture sacrifices usable samples. This ideal picture shows only the change in framing.','Compare the same framing with the longer lens, especially the size of the light discs.','Crop the image centrally to reach the target framing. Preserve perspective and report the fraction of the original area retained.','Check that ratios between near and far objects stay constant. Confirm retained area is the square of the retained width fraction.','digital zoom image crop']
   ],
   run(s,m,p,n){
     const x=p/100;s.height=s.target;s.f=m===0?34*x:34;s.n=n;
     if(m===1){s.distance=1100/x;s.focus=s.distance-40}
     if(m===2)s.sensor/=x;
     report(s);s.label=num(s.f)+' mm   ·   '+dist(s.distance);
     s.right=m===2?'Area kept  '+num(100/x**2)+'%':'Format width  36 mm';
   }
 });
 lab({
   group:'Matching camera formats',selector:'Keep constant',question:'How do I match a shot on a camera with a smaller sensor?',
   controls:[size,'Reference focal length/28 58 2/ mm/Use a 36 mm wide sensor as the starting point.',fnum],defaults:[24,48,2.5],
   links:[format,lens],heading:'Separate matching the field from matching the blur',
   evidence:'At a fixed station, multiply the reference focal length by the ratio of sensor widths for the same horizontal view. Multiplying the f-number by the same ratio also preserves the entrance pupil diameter. This approximately matches defocus at equal output size. The study holds displayed brightness fixed. Transmission, noise, pixel count and the physical availability of a wider lens opening are separate questions.',
   experiment:'Use 24 mm of sensor width with a 48 mm reference lens at f/3. Compare 48 mm, 32 mm at f/3 and 32 mm at f/2. Then return to a 36 mm sensor, where all three should agree.',
   rows:[
     ['crop-factor','Crop factor','A smaller recording area captures less of the lens projection. The focal length engraved on the lens stays the same.','A quoted crop factor needs a reference format and matching aspect ratio. A diagonal comparison alone can hide a different horizontal field.','Watch the rocket grow as sensor width falls. Read the changing horizontal angle.','Scale active sensor dimensions at fixed aspect ratio. Preserve the lens and camera position. Report the field relative to the reference format.','Compare the recorded angle with twice the arctangent of sensor width divided by twice focal length.'],
     ['equivalent-focal','Equivalent focal length','A shorter lens can restore the original angle on a narrower sensor. Keeping the same f-number then uses a smaller physical opening.','Matching the field alone does not guarantee matching depth of field, noise or resolution.','Keep the planet in the same position while changing sensor width. Watch the bulb discs.','Choose the focal length that matches the original field on the new format. Preserve the camera position and aperture number.','Verify the same subject size and field boundaries. Compare the entrance pupil diameters separately.','35 mm equivalent lens angle of view'],
     ['equivalent-aperture','Equivalent aperture','Keeping field of view and entrance pupil diameter similar gives a closer match to defocus in the final picture.','It can require an unavailable lens. Matching output brightness may need separate shutter or gain adjustments.','Compare the pupil diameter and focus falloff with Equivalent focal length.','Match the angular field and pupil diameter on a second format. Keep the viewpoint and output dimensions fixed.','Check framing and blur diameters relative to frame width. Re-evaluate the required exposure before accepting the match.','sensor size crop equivalent depth of field']
   ],
   run(s,m,w,f,n){
     const ratio=w/36;s.sensor=w;s.f=m?f*ratio:f;s.n=m===2?n*ratio:n;
     report(s);s.label=num(s.f,2)+' mm   ·   '+fstop(s.n)+'   ·   '+num(1/ratio,2)+'× crop';
   }
 });
 lab({
   group:'Parallax and panorama capture',selector:'Move',question:'Why do nearby edges jump across a panorama seam?',
   controls:['Angle/-16 16/°/A matching angle defines the three camera moves.','Focal length/24 44 2/ mm'],defaults:[11,32],
   links:[['Cambridge in Colour · Rotating around the entrance pupil','https://www.cambridgeincolour.com/tutorials/digital-panoramas.htm'],['Stanford · Cylindrical panorama projection','https://graphics.stanford.edu/courses/cs178/applets/projection.html'],perspective],
   heading:'Watch a near landmark against the background',
   evidence:'Rotation about the projection centre changes which rays are recorded without moving the viewpoint. A lateral slide changes the rays themselves, so a nearby object shifts relative to a distant one. We compare a yaw, a lateral shift of distance times tangent of the angle and a circular move centred on the rocket. Real panorama heads require calibration of the no-parallax point.',
   experiment:'Pin the rotation. Switch to a slide at the same angle and line up the rocket with the split. Compare the chart behind it and the pencils. Set angle to zero to make the positions coincide.',
   rows:[
     ['pupil-rotation','No-parallax rotation','Rotating around one projection centre preserves the alignment of near and far landmarks along shared viewing rays.','Moving objects, focus changes or rotating around the mounting screw instead can spoil a panorama.','Follow the chart centre behind the rocket and compare it with a sideways slide.','Capture overlapping views around a calibrated entrance pupil. Keep lens and exposure settings fixed.','Align a near detail with a far one. Rotate through the planned overlap and check their relative position at the seam.','panoramic tripod nodal point'],
     ['lateral-parallax','Lateral parallax','A sideways step shifts nearby objects farther across the frame than distant objects. This reveals surfaces that a simple rotation cannot.','A single alignment of two photographs cannot remove different shifts at every depth.','Compare the sideways travel of the cup and the orbital chart.','Translate the camera laterally with no yaw. Keep the focal length fixed and retain the correct relative depths.','Measure the image displacement at two depths. Confirm the nearer object moves more in a parallel camera pair.'],
     ['orbital-parallax','Subject-centred orbit','The camera changes position while continuing to aim at the rocket. Near and far landmarks now move around a steady centre.','An object leaves the centre if the pivot or aim point is misplaced. The orbit cannot produce a seamless single-view panorama.','Check the porthole position, then compare the background chart and the cup.','Move the camera around a fixed subject on a circular path. Keep the aiming point and camera radius fixed.','Verify constant camera-to-pivot distance and stable target position. Confirm that depth layers move relative to one another.']
   ],
   run(s,m,a,f){
     s.height=s.target;s.f=f;s.dof=false;
     s.yaw=m===0?a:m===1?0:-a;
     s.side=m===0?0:1100*(m===1?Math.tan(a*rad):Math.sin(a*rad));
     if(m===2)s.distance=1100*Math.cos(a*rad);
     s.label=f+' mm   ·   Yaw '+angle(s.yaw);
     s.left='Sideways  '+num(s.side,0)+' mm';
     s.right='Forward  '+num(1100-s.distance,0)+' mm';
   }
 });
 function grid(k,s){
   if(!s.grid)return;
   for(let x=72;x<720;x+=72)k.line([[x,52],[x,402]],'rgba(185,245,219,.52)',1.3);
   for(let y=87;y<402;y+=70)k.line([[0,y],[720,y]],'rgba(185,245,219,.52)',1.3);
 }
 const guides='Registration grid/Hide,Show//Straight lines are drawn on the viewing screen.';
 lab({
   group:'Perspective control',selector:'Framing method',question:'How do I see the top of an object without making vertical lines converge?',
   controls:['Camera height/150 460 10/ mm','Camera offset/-320 320 20/ mm',guides],defaults:[380,240,1],
   links:[['Nikon · Perspective control lenses','https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/the-pc-lens-advantage-what-you-see-is-what-youll-get'],['Cambridge in Colour · Lens shift and perspective','https://www.cambridgeincolour.com/tutorials/tilt-shift-lenses1.htm'],distor],
   heading:'Move the framing window while keeping the sensor upright',
   evidence:'Pitching the camera makes verticals converge. Shifting the lens lets the camera record an off-centre part of the projected image with the sensor still upright. A second horizontal shift can also keep the sensor parallel to the back wall. The example uses an unlimited image circle and exaggerated offsets. Most real lenses permit much less shift.',
   experiment:'Set the camera high and to one side. Compare the wall seams with the registration grid. Correct pitch first, then yaw. Notice that the top surfaces remain visible because the viewpoint has not moved.',
   rows:[
     ['keystone','Keystone convergence','A tilted sensor sees one end of a vertical structure farther away than the other. The farther end occupies less width.','The effect can communicate height or depth deliberately. Correcting every vertical may undermine that impression.','Compare the outer wall seams with the vertical grid. Change camera height.','Aim a displaced camera at the target without correcting perspective. Preserve the physical geometry and horizon reference.','Check that parallel verticals converge in the expected direction and that a level capture removes the effect.'],
     ['vertical-shift','Vertical lens shift','Recording a higher or lower part of the image circle moves the framing while keeping the camera level. Vertical edges stay parallel.','Horizontal edges can still converge if the camera turns sideways. Large shifts can also expose weak image-circle edges.','The panel seams stay vertical. Compare the horizontal edge of the back wall.','Use vertical shift instead of camera pitch to reframe a high or low subject. Keep the viewpoint fixed.','Compare wall seams with a vertical reference and check top and bottom coverage for vignetting.','rise fall architectural correction'],
     ['compound-shift','Two-axis shift','A vertical and a horizontal shift can re-centre the subject with the sensor parallel to the wall. Both wall axes then remain parallel.','Compound offsets consume the image circle quickly. The camera still sees the subject from its original side.','Check both wall seams and tabletop edge against the grid.','Reframe on two axes with the sensor parallel to a flat subject. Preserve the real camera position.','Confirm that both pairs of opposite edges remain parallel. Check the image-circle allowance at the farthest corner.']
   ],
   run(s,m,h,x,show){
     s.f=39;s.dof=false;s.height=h;s.side=x;s.grid=show;s.paint=grid;
     const length=m===2?1100:Math.hypot(x,1100);
     if(m){
       s.tilt=0;s.shiftY=-(h-s.target)*s.f/length*W/H/s.sensor;
       if(m===2){s.yaw=0;s.shiftX=x*s.f/s.distance/s.sensor}
     }else s.tilt=Math.atan2(s.target-h,length)/rad;
     s.label=h+' mm high   ·   '+x+' mm aside';
     s.left='Pitch  '+angle(s.tilt);
     s.right='Vertical shift  '+num(Math.abs((s.shiftY||0)*s.sensor*H/W))+' mm';
   }
 });
 lab({
   group:'Lens distortion',selector:'Radial mapping',question:'Why do straight lines bend at the edges of a photo?',
   controls:['Warp strength/2 16/ %','Focal length/28 50 2/ mm',guides],defaults:[13,36,1],
   links:[distor,ca],heading:'Look for a curve rather than convergence',
   evidence:'Radial distortion bends a line that misses the optical centre. This demonstration maps a displayed radius r to a source radius r × (1 + k₁r² + k₂r⁴). Radius 1 is half the frame width. Because this is a reverse lookup, the coefficient direction differs from a forward distortion table. A larger rendered field supplies the margins. The strength is an illustrative coefficient, not a measured distortion percentage.',
   experiment:'Follow a wall seam near an outer grid line. Switch between outward bow, inward bow and a wave. Compare the seam with a straight but converging line in Keystone convergence.',
   rows:[
     ['barrel-distortion','Barrel distortion','Magnification falls toward the edges. Lines away from the centre bow outward near their middles.','The amount depends on position and lens design. Correcting it can require cropping and interpolation.','Inspect a vertical panel near the left or right edge against the grid.','Reduce radial magnification toward the frame edge while holding the optical centre fixed. Preserve central detail.','Check a straight off-axis line for outward bow. Confirm a line passing through the optical centre stays straight.'],
     ['pincushion-distortion','Pincushion distortion','Magnification rises toward the corners. The middle of an off-centre line appears pulled toward the frame centre.','Perspective convergence can be present at the same time and needs a different correction.','Compare the outer wall seams with the barrel version.','Apply an inward-bowing radial distortion at fixed viewpoint. Keep the image centre and overall composition stable.','Compare the midpoint and endpoints of a straight test edge. Check for the opposite curvature from a barrel profile.'],
     ['moustache-distortion','Wave distortion','Higher-order radial terms can reverse the bend as you move outward. A single uniform correction leaves a wavy edge.','The exact profile varies across zoom and focus. This model illustrates one reversal.','Trace an outer vertical seam from the top to the bottom. Look for a change in bow.','Use a higher-order radial map with a controlled reversal. Preserve straight lines through the image centre.','Sample displacement in several radial bands and compare the residual after a one-coefficient correction.','moustache mustache uneven lens profile']
   ],
   run(s,m,a,f,show){
     s.n=8;s.dof=false;s.margin=.8;s.f=f*s.margin;s.grid=show;s.paint=grid;
     s.k1=[a,-a,a*1.1][m]/100;s.k2=m===2?-a*1.35/100:0;
     s.label=f+' mm   ·   '+a+'% coefficient';
     s.left='k₁  '+num(s.k1,3);s.right='k₂  '+num(s.k2,3);
   }
 });
 lab({
   group:'Peripheral image quality',selector:'Edge defect',question:'Why do the corners look worse than the sharp centre?',
   controls:['Strength/10 100 5/%/Relative amount in this illustration.','Focal length/36 64 2/ mm'],defaults:[85,54],
   links:[vignette,ca],heading:'Separate a loss of light, a color displacement and a focus change',
   evidence:'Compare each defect on the same set. A radial multiplier reduces illumination. Displacing red and blue in opposite directions changes their magnification relative to green. A curved-focus illustration moves the optimal distance toward the camera at greater image radius. The signs and strengths vary across real lens designs.',
   experiment:'Inspect the cup, the frame corners and the rocket at 85% strength. Change only the selected defect. Look for which change would respond to a brightness correction and which would need spatial alignment or refocusing.',
   rows:[
     ['optical-falloff','Peripheral illumination falloff','Corners can receive less light than the centre. The darkening follows field position even on an evenly lit surface.','Correcting a dark corner can expose extra noise there. Real lens shading also depends on aperture and sensor angle.','Watch the upper corners and compare the centre of the rocket.','Apply a measured relative illumination profile over the field. Leave centre exposure and geometry unchanged.','Compare a flat reference at the centre, sides and corners. Check that edges remain registered.','vignette lens shading'],
     ['lateral-ca','Lateral chromatic aberration','Different color channels can have slightly different image scales. Contrasting edges separate into colored outlines away from the centre.','A radial channel correction will not fix colored blur caused by different focus distances.','Inspect the cream cup stripe and the planet’s edge. Compare both sides of the frame.','Offset color channels according to image radius. Keep the central point registered and preserve the luminance detail.','Measure channel alignment at the centre and opposite edges. The lateral error should reverse direction across the centre.','color fringe purple edge transverse chromatic aberration'],
     ['field-curvature','Field curvature','A lens can form a curved surface of best focus. When the sensor stays flat, the best subject distance changes across the picture.','Changing focus can bring one region back and lose another. A soft corner can also result from unrelated aberrations.','Watch one side of the pencil cup sharpen while the opposite edge of the set softens.','Vary best-focus distance smoothly with image radius. Hold centre focus and illumination fixed.','Compare centre and edge focus sweeps. Verify that refocusing helps the edge at a different setting from the centre.']
   ],
   run(s,m,a,f){
     s.f=f;s.n=3.5;
     if(m===0)s.vignette=a*.0095;
     if(m===1){s.fringe=a*.00022;s.margin=.967;s.f*=s.margin}
     if(m===2)s.curve=-a*5.7;
     s.label='Centre  '+f+' mm';s.left=['Corner intensity','Channel spread','Edge focus'][m];
     s.right=[num(100*(1-s.vignette))+'%',num(2*a*.022,2)+'% of half-width',dist(s.focus+s.curve)][m];
   }
 });
 lab({
   group:'Wide-angle projections',selector:'Projection',question:'Why do two lenses with the same wide field stretch the edges differently?',
   controls:['Horizontal view/72 112 4/°','Yaw/-16 16 2/°/Rotate around the same camera centre.',guides],defaults:[104,8,1],
   links:[['Paul Bourke · Fisheye mapping functions','https://www.paulbourke.net/dome/fisheyetypes/'],['PanoTools · Radial projection equations','https://wiki.panotools.org/Fisheye_Projection'],['Cambridge in Colour · Comparing panoramic projections','https://www.cambridgeincolour.com/tutorials/image-projections.htm']],
   heading:'Map ray angle to image radius',
   evidence:'For angle θ from the optical axis, divide radius by focal length. The four results are tan θ, θ, 2 sin(θ/2) and 2 tan(θ/2). Each version is normalized to the same horizontal field. The camera first renders a wider rectilinear image, then samples the required rays. This effect is deliberate geometry, distinct from unintended lens distortion.',
   experiment:'Keep the horizontal view at 104°. Compare the size of the central rocket and the curvature of the wall seams. Turn the camera to send the same straight edge through the middle and then toward the side.',
   rows:[
     ['rectilinear','Rectilinear projection','Straight lines in the scene remain straight in the image. Fitting wide rays onto a flat surface stretches forms near the edges.','The mapping grows without bound as a ray approaches 90° from the optical axis.','Compare the straight wall seams with the width of the rocket.','Render a rectilinear wide view at the requested field. Preserve camera position and straight projected lines.','Check parallel edges for straightness and compare the shape of an object near the centre and near the edge.'],
     ['equidistant-fisheye','Equidistant fisheye','Equal steps in angle produce equal radial steps in the image. More scale is available near the middle than in a wide rectilinear view.','Most straight lines bend unless they pass through the centre. Angular spacing is radial.','Trace the seams and compare the size of the rocket with Rectilinear projection.','Map incident angle linearly to radius. Preserve the optical axis and target angular field.','Compare rays at equal angular intervals along one radial direction. Check equal spacing on the image.'],
     ['equisolid-fisheye','Equisolid-angle fisheye','Equal solid angles occupy equal areas on the image. The outer rays compress differently from an equidistant mapping.','Equal area does not preserve the shape of a small patch near the frame edge.','At the same field of view, compare centre magnification with the equidistant version.','Use an equisolid projection for a wide scene. Keep the horizontal field and viewpoint fixed.','Project equal solid-angle patches at different directions and compare their image areas.'],
     ['stereographic-fisheye','Stereographic projection','The mapping preserves local angles. Small shapes keep their local proportions more faithfully as their scale changes across the view.','Global lengths, areas and long straight lines can all change.','Follow the wall grid near the edge. Compare the rocket’s height with the other mappings.','Use a stereographic projection at a fixed viewpoint. Keep the same angular coverage and optical axis.','Inspect local right angles and compare scale at different radii. Confirm that location-dependent magnification is expected.']
   ],
   run(s,m,a,y,show){
     const r=Math.hypot(1,H/W);
     s.map=m;s.dof=false;s.yaw=y;s.grid=show;s.paint=grid;
     s.rho=radialProjection(m,a*rad/2);
     s.f=18*r/Math.tan(inverseProjection(m,s.rho*r));
     s.label=a+'° horizontal';
     s.left='At 30°  '+num(100*radialProjection(m,30*rad)/s.rho)+'% of half-width';
     s.right='Centre scale  '+num(18/s.rho,2)+' mm';
   }
 });
})();
