// The same pier as seen by the director and script supervisor. Positions are
// in metres. Only the blocking rehearsal moves the couriers off their marks.
(() => {
  'use strict';
  const g=window.guide;
  const {action,addReel,set:{camera,master,single,insert,clips,rad}}=g.film;
  const {cos,sin,round,hypot}=Math;
  const yale='https://filmanalysis.yale.edu/';
  const frame=['Yale · Camera movement and offscreen space',yale+'cinematography/'];
  const editing=['Yale · Editing and continuity',yale+'editing/'];
  const track=['StudioBinder · What the tracking shot follows','https://www.studiobinder.com/camera-shots/camera-movements/tracking-shot/'];
  const support=['American Society of Cinematographers · Camera supports','https://theasc.com/article/shot-craft-camera-movement/'];
  const notes=['ScreenSkills · The script supervisor’s checks','https://www.screenskills.com/skills-checklists/scripted-film-and-tv/script-supervisor-department/script-supervisor-skills/'];
  const tempo='Handoff length/28 84 2/ frames/Stretch the gesture on either side of frame 72.';
  const scale='Framing scale/80 125 5/%/Enlarge the framing without moving the camera.';
  const axis='Axis map/Off,On//Show both people and the current camera from above.';
  const zero='Center mark/Off,On//Compare the position of the moving subject with the center of the image.';
  const center=({line},s,w,h)=>{
    for(const [color,d] of [['#172b39',4],['#ffe399',2]]){
      line([[w*.5,h*.45],[w*.5,h*.55]],color,d);
      line([[w*.5-.05*h,h*.5],[w*.5+.05*h,h*.5]],color,d);
    }
  };
  const pass=(l,m,r)=>[['Start',l],['Middle',m],['End',r]];
  const observe=label=>({box,word},s,w,h)=>{
    box(10,h-38,w-20,28,'#112733ec',5);
    word(label,21,h-18,15,'#fff5d5',620,'left',w-42);
  };
  const rehearsalPositions=m=>m.offsets.map(([x,z],i)=>[x+(i?1.12:-1.12),z]);
  const topView=({box,word,oval,line},s,w,h)=>{
    const x=89,y=h-68;
    box(10,y-63,158,121,'#112733ed',8);
    box(x-28,y-7,56,17,'#dd9b53',2);
    for(const [i,[u,v]] of rehearsalPositions(s.motion).entries()){
      oval(x+u*26,y+v*22,7,7,i?'#6dcbd0':'#ffc547');
    }
    const cx=x+s.shot.eye[0]*22;
    line([[cx-8,y+50],[cx,y+40],[cx+8,y+50]],'#9febc0',2);
    word('Marks',x-70,y-45,13,'#fff',640);
  };
  addReel({
    group:'Blocking in depth',selector:'Staging',question:'How can I make one actor stand out without cutting closer?',
    controls:['Spacing/64 160 4/%/Separate the two floor marks while preserving the camera.',
      'Camera offset/-1.2 1.2 0.1/ m/Move the tripod and its aim sideways together.',
      'Floor plan/Off,On//The two dots show where each courier stands relative to the desk.'],
    defaults:[100,0,1],
    links:[['Yale · Deep space, shallow space and staging',yale+'mise-en-scene/'],
      ['David Bordwell · Staging and the camera’s field of view','https://www.davidbordwell.net/blog/2023/03/03/manual-labors/'],
      ['StudioBinder · Blocking and staging','https://www.studiobinder.com/blog/blocking-and-staging-scenes/']],
    heading:'Who stands where before the camera rolls?',
    evidence:'Blocking sets the performers’ marks and paths. Staging includes the camera and the surrounding set. This rehearsal removes the parcel and rests both arms so the performers can stand away from the desk. Depth comes from the separation of planes. Deep focus concerns how sharply the different planes are reproduced.',
    experiment:'Pin the row. Compare a diagonal and an overlap at the same camera setting. Slide the camera until both faces separate and check the floor plan.',
    verify:'Check the intended subject’s size and the separation between silhouettes from the actual camera. Verify that everyone can reach the next mark.',
    rows:[
      ['flat-staging','Shallow staging','Standing on the same line across the frame keeps the two people at a similar image scale. The gap between their outlines carries the relationship.',
       'Equal camera distance cannot guarantee equal emphasis. A bright costume or a strong gesture can still dominate.',
       'Compare the two hat sizes and the line between their floor marks.','Block the pair on a common plane parallel to the image. Keep the camera and costumes fixed. Check that the gap reads at delivery size.','flat staging frieze side by side line of actors'],
      ['depth-staging','Deep staging','Placing one courier nearer the camera makes that figure larger. A diagonal arrangement leaves a corridor to the distant face.',
       'The larger figure can overwhelm a small reaction in the back. A real lens may also blur the more distant face.',
       'Compare both heads with their sizes in the row.','Stagger the actors in depth without changing the lens. Preserve a clear line of sight to the more distant reaction.','foreground background diagonal staging deep space'],
      ['blocking-mask','Masking by an actor','A near body can conceal a second person even when they stand well apart on the floor. A small sideways move can uncover the hidden face.',
       'A reveal that happens too late can lose the other actor’s only meaningful gesture.',
       'Move the tripod left and right. Compare the overlap on screen with the gap in the plan.','Use one actor to obscure the next on a fixed set. Check the mark at which the hidden face becomes readable.','blocking occlusion cover reveal silhouette overlap']
    ],
    draw([mode,a,b,c],f,n,motion){
      const x=[1.06,.83,.09][mode]*a/100;
      motion.hands=action(0).hands;
      motion.offsets=[[1.12-x,1.31],[x-1.12,mode?-1.26:1.31]];
      const shot=camera([b,1.32,6.6],[b,1.1,0],3.02,'Rehearsal');
      const detail='Marks   '+(x*2).toFixed(2)+' m apart sideways   /   '+(mode?'2.57':'0')+' m in depth';
      return {shot,detail,overlay:c?topView:null,readback:'Blocking rehearsal · '+detail};
    }
  });
  addReel({
    group:'Foreground framing',selector:'Near layer',question:'How can an object in front of the actors guide the eye?',
    controls:['Opening width/1.26 3.06 0.06/ m/Move the inner edge of the post or window.',
      'Distance in front/0.8 2.8 0.1/ m/Move the foreground structure toward the lens.',
      'Side shift/-0.6 0.6 0.1/ m/Slide the frame relative to the exchange.'],
    defaults:[2.28,1.8,0],
    links:[['StudioBinder · Foreground framing','https://www.studiobinder.com/camera-shots/composition/foreground-in-film/'],
      ['StudioBinder · Frames within the frame','https://www.studiobinder.com/blog/what-is-a-frame-within-a-frame-definition/'],frame],
    heading:'A second boundary inside the image',
    evidence:'The dark blue ticket booth is part of the 3D set. Moving a post closer to the camera increases its apparent width. A frame within the frame surrounds the action, while an edge element can suggest a foreground plane with only one side visible.',
    experiment:'Keep the opening width fixed. Move the booth toward the camera. Identify the first face or hand that falls behind a post.',
    verify:'Follow both subjects across the shot and check what the foreground hides. Compare the same camera with the near object removed.',
    rows:[
      ['foreground-edge','Foreground edge','A nearby post at one side gives the eye a near plane to compare with the distant harbor. The other side stays open.',
       'A post that barely touches a face can look like an accidental extension of the head.',
       'Watch the space between the left post and Mira’s hat.','Place one near edge in the composition without changing the action. Leave the opposite side open and inspect the nearest silhouette.','repoussoir depth foreground element'],
      ['foreground-pair','Paired framing elements','Two posts narrow the visible opening from both sides. The space between them can isolate the handoff from the rest of the pier.',
       'The gap can become so narrow that both actors are lost. Check the action at the edges as well as the center.',
       'Slide the booth sideways until only one courier remains clear.','Bracket the main action between two set elements. Keep the lens fixed and check both outer edges throughout the gesture.','foreground brackets flanking pillars framing people'],
      ['frame-within-frame','Frame within a frame','The lintel and sill turn the posts into a smaller picture boundary. It can suggest a view through a window and concentrate attention inside it.',
       'A heavy border may distract from the exchange. A low top edge can crowd both hats.',
       'Compare the opening with the outer film frame.','Use a real opening on the set to frame the pair. Preserve the camera position and check the head and hand clearance inside the opening.','internal framing window doorway subframe aperture']
    ],
    draw([mode,a,b,c]){
      const posts=[[c-a/2-.23,1.37,b,.46,2.74,.17]];
      if(mode)posts.push([c+a/2+.23,1.37,b,.46,2.74,.17]);
      if(mode===2)posts.push([c,2.05,b,a,.31,.17],[c,.32,b,a,.64,.17]);
      const shot=camera([0,1.18,5.75],[0,1.18,.1],2.42,'Window');
      return {shot,posts,detail:'Clear gap at the post   '+a.toFixed(2)+' m'};
    }
  });
  addReel({
    group:'At the frame edge',selector:'Edge event',question:'How do I make a moving object arrive from offscreen?',
    controls:[tempo,'Visible width/0.58 0.78 0.02/ m/Adjust the frame width at the center of the parcel.',
      'Path diagram/Off,On//The gold dot marks the box center on the entire desk.'],
    defaults:[52,.74,1],
    links:[frame,['StudioBinder · Locked-off framing','https://www.studiobinder.com/blog/what-is-a-static-shot-definition/']],
    heading:'The action continues outside the picture',
    evidence:'These close views use the same path and fixed camera height. Only the part of the counter within the frame changes. A held frame can create a pause before an arrival or after a departure. The scale below marks the parcel center, so the leading edge is visible before the dot crosses into the window.',
    experiment:'Pin the entrance. Try the exit and then the crossing. Step toward the center mark and check when the first sliver of red appears.',
    verify:'Check the empty portion of the shot, the first or last partly visible frame and the direction of travel. Confirm the subject moves continuously outside the crop.',
    rows:[
      ['frame-entry','Offscreen entrance','Holding on the destination lets the parcel enter an already established space. Its first visible edge identifies the direction of travel.',
       'Holding an empty area too long can suggest the wrong destination. The source of the action remains outside this view.',
       'Watch the left edge before the parcel reaches Teo.','Lock the view on the landing point. Keep the speed and path intact. Hold briefly before the moving subject enters.','frame in enters empty frame'],
      ['frame-exit','Frame exit','Holding the starting position lets the parcel leave the picture. The empty surface shows that it has gone.',
       'Losing the destination can hide whether anyone actually receives the parcel.',
       'Let the right edge clear completely and notice what remains.','Keep the starting camera fixed as the subject exits. Preserve its direction and show enough empty space to register the departure.','frame out leaves exits frame'],
      ['frame-crossing','Through the frame','A stationary view of the middle of the route gives the moving object an entrance and an exit within one shot.',
       'A short crossing can make a small label unreadable. Slowing the action changes its apparent urgency.',
       'Follow the parcel center across the inset window.','Show the middle section of the route without panning. Keep the endpoints outside the frame and check that the full object appears in between.','pass through center fixed frame']
    ],
    focus:([mode,a])=>72+[1,-1,0][mode]*a*.16,
    draw([mode,a,b,c],f){
      const x=[.53,-.53,0][mode],motion=action(f,a);
      const shot=camera([x,1.13,3.8],[x,1.13,.34],b/2.2,'Counter');
      const inside=Math.abs(motion.x-x)<=b/2;
      const overlay=({box,oval,line},s,w,h)=>{
        const y=h-28,k=120;
        box(w/2-137,y-14,274,31,'#112733e6',5);
        box(w/2+k*(x-b/2),y-9,k*b,20,'#327773',2,'#a2ecd4',1);
        line([[w/2-k,y],[w/2+k,y]],'#d5e0dc',2);
        oval(w/2+k*motion.x,y,6,6,'#ffd164','#233e45',1.5);
      };
      return {shot,motion,detail:'Parcel center   '+(inside?'inside frame':'outside frame'),overlay:c?overlay:null,
        marks:pass(72-a/2,72,72+a/2)};
    }
  });
  addReel({
    group:'Following the action',selector:'Camera response',question:'Should I turn the camera to follow the object or travel beside it?',
    controls:[tempo,scale,zero],defaults:[52,100,1],links:[frame,track,support],
    heading:'A moving target can stay in the same part of the frame',
    evidence:'Yale distinguishes following a subject from the equipment or movement used to do it. Here a pan changes viewing direction from one point. Tracking changes camera position, so it can also change the overlap of objects. The cross shows screen center.',
    experiment:'Set the camera to the locked shot. Pin it, then follow by panning and by tracking. Compare the desk marks and the outer faces of the parcel.',
    verify:'Check the subject’s screen position at both ends and midway. Compare foreground and background motion to confirm whether the camera translated.',
    rows:[
      ['locked-shot','Locked-off shot','With position and orientation fixed, the movement of the parcel reads against a stable desk. The viewer can see its full displacement.',
       'The subject can leave a tight frame. A wider view can make the hand contact too small to read.',
       'Check that the counter marks stay still as the parcel passes the cross.','Fix the camera position, aim and lens through the action. Preserve the subject’s path and verify that static landmarks stay put.','lockoff static tripod stationary shot'],
      ['follow-pan','Following pan','Pivoting toward the moving box keeps it centered. The camera sees different sides of it as it moves past the tripod.',
       'The subject changes distance from a fixed pivot. Its size may vary even though the lens stays fixed.',
       'Watch the ends of the box become visible as the view turns.','Pan about a fixed tripod to keep the traveling object centered. Keep focal length constant and check its size near both ends.','pivot tracking panning with object'],
      ['parallel-track','Parallel tracking shot','Traveling at the same speed beside the box holds the box steady. The background moves past it and its visible side stays the same.',
       'The path must be clear along its full length. A small speed error can let the subject drift across the frame.',
       'Watch the counter marks slide past a stationary-looking parcel.','Translate parallel to the object at matched speed. Keep the lens, distance and orientation fixed and verify stable screen size.','side tracking lateral follow dolly moving camera']
    ],
    focus:([,a])=>72+a*.31,
    draw([mode,a,b,c],f){
      const motion=action(f,a),x=motion.x;
      const shot=camera([mode===2?x:0,1.34,2.38],[mode?x:0,1.13,.34],.93*100/b,'Parcel');
      if(mode===1)shot.fov=2*Math.atan(.465*100/b/hypot(2.04,.21))/rad;
      const detail=mode===1?'Pan   '+(Math.atan(x/2.04)/rad).toFixed(1)+'°':'Camera position   '+shot.eye[0].toFixed(2)+' m';
      return {motion,shot,detail,marks:pass(72-a/2,72,72+a/2),overlay:c?center:null};
    }
  });
  const shifted=([mode])=>[-1,0,1][mode];
  addReel({
    group:'Timing a camera move',selector:'Camera cue',question:'How can the camera anticipate an action or seem surprised by it?',
    controls:['Time difference/4 22 2/ frames/Move the start and end of the camera path by this amount.',tempo,zero],defaults:[14,52,1],
    inactive:v=>shifted(v)?{}:{1:'A matched follow uses the actual subject clock.'},
    links:[frame,track,['StudioBinder · Motivated camera movement','https://www.studiobinder.com/blog/different-types-of-camera-movements-in-film/']],
    heading:'Use the gesture as a timing reference',
    evidence:'This is a blocking exercise. The parcel’s path and the camera’s path have the same shape. Offsetting their starts exposes space ahead of the action or asks the camera to catch up. The amber interval marks the camera move. Interpreting a lead as anticipation is a reading to test with viewers.',
    experiment:'Watch the cross at the middle of the slide. Set the difference to four frames, then to 22. Check which object reaches the center of the desk first.',
    verify:'Compare the start, halfway point and end of the camera motion against the subject’s movement. Check that the intended gesture remains visible.',
    rows:[
      ['anticipatory-move','Anticipatory camera move','The camera travels before the parcel. The new space on its right can suggest where the box will go.',
       'A large lead can disclose the destination too soon or lose the subject entirely.',
       'Notice the empty space ahead of the box before it reaches the center.','Lead the action with the camera. Preserve the original move distance and final framing. Check that the new area appears before the subject enters it.','predictive camera movement leading reframe'],
      ['matched-follow','Synchronized follow','Matching both movement clocks keeps the parcel on the center mark while the background slides behind it.',
       'A perfect lock may feel mechanical. It also removes the cue of motion across the frame.',
       'Keep your gaze on the cross as the box slides.','Start and stop the parallel camera move with the subject. Preserve the move length and check how far the subject drifts from its mark.','match timing camera move speed follow'],
      ['reactive-reframe','Reactive reframing','The object moves first. The camera then catches up, making the change of framing read as a response.',
       'If the lag is too long the destination can remain hidden through the decisive moment.',
       'Watch the box move ahead of the cross and the camera settle after the box stops.','Delay the camera response to the gesture without shifting the gesture itself. Preserve the final frame and check that the camera settles in time.','lagging camera delayed pan camera catchup']
    ],
    focus:()=>72,
    draw(v,f){
      const [,a,b,c]=v,offset=a*shifted(v),x=action(f-offset,b).x,motion=action(f,b);
      const shot=camera([x,1.34,2.38],[x,1.13,.34],.91,'Parcel');
      return {motion,shot,detail:'Camera timing   '+(offset?Math.abs(offset)+' f '+(offset>0?'late':'early'):'matched'),
        span:[72+offset-b/2,72+offset+b/2],rangeName:'Camera',overlay:c?center:null,
        marks:pass(72+offset-b/2,72+offset,72+offset+b/2)};
    }
  });
  const shake=(t,a)=>{
    const x=a*.001*(3*sin(6*t)+1.4*cos(15*t)+.56*sin(29*t));
    const y=a*.001*(1.9*sin(8*t)+1.32*cos(23*t)+.42*cos(37*t));
    const angle=a*rad*.14*(sin(4*t)+.6*cos(14*t));
    return {x,y,angle};
  };
  // The target plane is z = 0. Inverting its measured translation and roll
  // removes that plane's apparent shake. Points at other depths keep parallax.
  function stabilize({c,box},s,w,h,draw){
    const {x,y,angle,mode,crop}=s.correction;
    box(0,0,w,h,'#030709');
    c.save();c.translate(w/2,h/2);c.scale(crop,crop);
    if(mode===2)c.rotate(-angle);
    if(mode)c.translate((x*cos(angle)+y*sin(angle))*h/2.54,(x*sin(angle)-y*cos(angle))*h/2.54);
    draw(s,-w/2,-h/2);
    c.restore();
  }
  addReel({
    group:'Stabilizing a shot',selector:'Correction',question:'Why does stabilizing footage leave black edges or a moving background?',
    controls:['Operator motion/4 24 1//Change the size of the simulated lateral steps and roll.',
      'Crop/100 128 1/%/Enlarge the corrected image to hide gaps around its edges.'],defaults:[16,103],
    links:[support,['MathWorks · Registering motion against a background plane','https://www.mathworks.com/help/vision/ug/video-stabilization-using-point-feature-matching.html'],['Stanford · Stabilization from measured rotation','https://graphics.stanford.edu/papers/stabilization/'],['Adobe · Warp Stabilizer methods and borders','https://helpx.adobe.com/premiere/desktop/add-video-effects/commonly-used-effects/warp-stabilizer-settings.html']],
    heading:'Correct one plane, then inspect the edges',
    evidence:'The raw camera moves by a repeatable pattern of small translations and roll. The two corrections invert known image motion at the plane through the actors. No tracking algorithm is estimating the motion here. The exposed black border shows where the source frame ends. A single flat correction cannot undo parallax at every distance.',
    experiment:'Set Crop to 100%. Pause on an exposed corner. Raise Crop until it disappears and check the new framing. Compare a distant roof with the people.',
    verify:'Track a near landmark, a distant landmark and all four edges. Verify which motion remains after the correction and how much framing the crop removes.',
    rows:[
      ['handheld-shot','Handheld camera motion','Small shifts of the camera and horizon make the viewpoint mobile even while the operator holds on one scene.',
       'Excessive movement can distract or cause discomfort. A handheld operator can also hold the camera very still.',
       'Play slowly and compare the edge of the tabletop with a distant roof.','Introduce low-amplitude camera sway in position and roll. Preserve the action and compare with a stationary take for readability.','operator sway handheld footage shake'],
      ['stabilize-position','Position stabilization','Moving the image back against measured sideways and vertical drift steadies the center. The horizon can still rotate.',
       'Translation alone cannot cancel roll. Gaps at the borders may need a small crop.',
       'Compare the steadier center with the rotating plank edges.','Correct translation around one chosen plane without rotating the image. Keep the original duration and check for visible borders.','two dimensional video stabilization translation deshake'],
      ['stabilize-roll','Position and roll stabilization','Adding the opposite rotation levels the picture while keeping the main plane steady. Nearby and distant objects still shift relative to that plane.',
       'A larger crop can remove useful space around the actors. Correcting one depth cannot keep all layers still.',
       'Watch the roofline behind the actors, then zoom out to inspect the corners.','Level the horizon and stabilize translation on the subject plane. Preserve timing, inspect other depths and use the smallest crop that covers the frame.','stabilizer rotation black corners crop jitter removal']
    ],
    focus:()=>51,
    draw([mode,a,b],f){
      const {x,y,angle}=shake(f/24,a);
      const shot=camera([x,1.19+y,5.75],[x,1.19+y,0],2.54,'Pier');
      shot.roll=angle;
      return {shot,compose:stabilize,correction:{x,y,angle,mode,crop:b/100},
        detail:'Raw roll   '+(angle/rad).toFixed(1)+'°   /   Crop   '+b+'%',marks:[['Check edges',51],['Later',104]]};
    }
  });
  addReel({
    group:'Matching separate takes',selector:'Take B',question:'How do I spot a costume or prop jump between takes?',
    controls:['Join/10 36 2/ frames/Move to the second take before the parcel slides.',scale,
      'Continuity log/Off,On//Show the recorded state of the two items in the active take.'],
    defaults:[24,100,1],links:[notes,['ScreenSkills · Preparing a continuity breakdown','https://www.screenskills.com/job-profiles/browse/film-and-tv-drama/technical/script-supervisor-film-and-tv-drama/'],
      editing],heading:'Reset the set and the costume for the same story moment',
    evidence:'The script supervisor records actions, wardrobe and props across separate takes. In this rehearsal the first and second setups cover the same event at the same time. The second may differ by one costume piece or the orientation of a prop. The log describes the visible take and does not automatically compare the images.',
    experiment:'Hide the log and step across the join. Check Mira’s collar and the front of the box. Re-enable the log to check your observation.',
    verify:'Compare the final outgoing frame, first incoming frame and continuity record. Separate intended changes of angle from unintended changes to the set or costume.',
    rows:[
      ['matching-takes','Matching takes','Recording and restoring the state of the set lets a change in camera angle read as one continuous moment.',
       'A matching prop list does not guarantee matching action, pose or light.',
       'Compare the location of Mira’s scarf and the gold stripe before and after the cut.','Match costume and prop states between takes. Keep both camera setups and verify the details on adjacent frames.','script supervisor continuity log script notes'],
      ['wardrobe-continuity','Wardrobe continuity','A garment change can suggest that time passed between two otherwise continuous shots. The missing scarf changes the outline beneath Mira’s chin.',
       'A change may be intentional on another story day. Check the script before correcting it.',
       'Look just below the chin and ignore the change in camera angle.','Audit wardrobe details between the two matching actions. Preserve the angle change and restore any missing piece that belongs to the same moment.','costume mismatch clothing jump continuity error'],
      ['prop-continuity','Prop continuity','A quarter turn changes which side of a parcel faces the camera. The front stripe jumps even though the box stays in place.',
       'Moving the camera also changes which faces of a prop are visible. Check its orientation against a fixed point on the set.',
       'Track where the ribbon crosses the front edge of the lid.','Match the prop’s position and orientation against fixed set marks. Keep the shot timings and confirm the same face is presented across the edit.','prop reset continuity error orientation jump']
    ],
    focus:([,a])=>a,draw([mode,a,b,c],f,n,motion){
      const after=f>=a;
      const shot=camera([after?-.11:-.71,1.58,after?2.45:3.37],[-.814,1.446,.149],(after?1.37:1.75)*100/b,'Mira');
      if(after&&mode===1)motion.noScarf=0;
      if(after&&mode===2)motion.turn=Math.PI/2;
      const log='Scarf '+(motion.noScarf===0?'off':'on')+'   /   Stripe '+(motion.turn?'at side':'in front');
      const detail='Take '+(after?'B':'A')+'   /   Story frame '+f;
      return {shot,detail,band:[clips(0,a,0,'A',0),clips(a,n,a,'B',1)],overlay:c?observe(log):null,
        readback:c?detail+' · '+log:detail};
    }
  });
  const direction=sign=>camera([sign*.20,1.51,sign*2.39+.34],[0,1.13,.34],.98,'Slide');
  addReel({
    group:'Travel across a cut',selector:'Screen direction',question:'Why does a moving parcel seem to reverse when I cut to the other side?',
    controls:['Change frame/66 78 2/ frames/Center the camera change on the moving box.',tempo,axis],
    defaults:[72,52,1],
    links:[['Videomaker · Screen direction and neutral shots','https://www.videomaker.com/article/12986-screen-direction/'],frame,editing],
    heading:'A moving subject defines its own axis',
    evidence:'The box always slides toward Teo, along the horizontal line through the two positions. A camera on the far side reads this path in the opposite direction. A brief view along the path makes lateral movement nearly neutral, giving the edit a chance to change sides. It does not guarantee that the new direction will be clear.',
    experiment:'Watch motion just before and after the cut. Insert the neutral view and compare the direction on exit. Use the small plan to identify the camera side.',
    verify:'Track a single moving feature across the join with the map hidden. Check the perceived route against the actual path and state whether any reversal is deliberate.',
    rows:[
      ['direction-match','Matching travel direction','Two views on the same side of the path keep the box traveling toward the same screen edge, even when the second camera is higher.',
       'Direction alone cannot hide a gap in movement or a large jump in the object’s screen position.',
       'Compare which edge the stripe approaches on each side of the cut.','Place both views on the same side of the moving subject’s path. Keep the travel speed and verify consistent lateral motion.','match direction left right axis of motion'],
      ['reverse-direction','Apparent reversal','Cutting directly to the opposite side reverses the on-screen movement of the parcel while the real route continues unchanged.',
       'This can suggest that the parcel was sent back. The reversal needs a reason if the direction matters.',
       'Check that the map’s camera point changes sides as the box appears to turn around.','Show the same forward movement from the opposite side at the cut. Preserve source time and check whether it looks like a return journey.','screen direction reversal flip axis'],
      ['neutral-shot','Direction-neutral shot','A brief view straight along the path replaces sideways travel with a change in scale. This can bridge two opposing directions.',
       'The oncoming box gives little geographic information. A view of the entire route may still be necessary.',
       'Step into the center clip. Watch the front of the box grow before the far camera takes over.','Insert a head-on view between two opposing travel directions. Keep the action moving and inspect both joins.','neutral angle head on crossing axis bridge']
    ],
    focus:([mode,a])=>mode===2?a:a+2,draw([mode,a,b,c],f,n){
      const motion=action(f,b);
      const left=direction(1),right=mode?direction(-1):camera([.56,2.1,2.23],[0,1.08,.34],1.29,'Slide');
      const head=camera([1.54,1.23,.34],[0,1.13,.34],1.04,'Oncoming');
      head.hide=1;
      const bridge=mode===2,lo=a-(bridge?8:0),hi=a+(bridge?8:0);
      const shot=f<lo?left:f<hi?head:right;
      const band=[clips(0,lo,0,'Near',0),...(bridge?[clips(lo,hi,lo,'Head on',2)]:[]),clips(hi,n,hi,mode?'Far':'High',1)];
      const detail=shot===head?'Along the path':shot===right&&mode?'Travel reads right to left':'Travel reads left to right';
      return {shot,motion,band,axis:c,detail,readback:detail+' · Source frame '+f};
    }
  });
  const traceOverlay=({line,oval},s,w,h)=>{
    const [x,y]=s.anchor;
    for(const [color,d] of [['#123036',4],['#fff1c0',2]]){
      const target=[x*w,y*h],r=h*.059;
      oval(...target,r,r,null,color,d);
      line([[target[0]-r-8,target[1]],[target[0]-r+4,target[1]]],color,d);
    }
  };
  addReel({
    group:'Attention at the join',selector:'Next landmark',question:'How can I stop viewers having to search the screen after every cut?',
    controls:['Change frame/54 90 2/ frames/Start the parcel detail at this moment.',
      'Side offset/10 30 2/%/Place the outgoing face this far left of center.',
      'Landmark/Off,On//Mark the intended feature. This does not measure a person’s gaze.'],
    defaults:[72,20,1],
    links:[['Frame.io · Derek Lieu’s eye-trace check','https://blog.frame.io/2022/10/03/7-simple-video-editing-tricks/'],
      ['Swenberg and Eriksson · Eye movements around altered edits','https://journals.sagepub.com/doi/10.1177/0276237417744590'],['Cognitive Research · Viewing tasks and gaze control in film','https://link.springer.com/article/10.1186/s41235-017-0080-5'],editing],
    heading:'Where must the eye go after the cut?',
    evidence:'Eye trace compares the picture positions of successive points of interest. An eyeline match links a character’s look to its target. In a documentary study of 33 viewers, changing frames near edits affected eye movement frequency and relative pupil size, with no significant difference in hits on the editor’s chosen areas. The circles here mark intended landmarks only.',
    experiment:'Stop a frame before the cut and place a fingertip on the circle. Step forward. Repeat without guides and ask which detail you notice first.',
    verify:'Compare the screen coordinates of the intended outgoing and incoming features. Then watch with guides hidden and test which feature viewers actually find.',
    rows:[
      ['eye-trace','Eye-trace match','Putting the next detail under the outgoing point of interest reduces the distance the viewer may need to search.',
       'The actual viewer may have been looking at a different detail. Aligned positions cannot guarantee attention.',
       'Check whether the circle stays on the same patch of screen as the image changes.','Place the incoming detail at the previous focal position. Preserve both shot sizes and compare with the marker hidden.','eyetrace match center of interest cut'],
      ['center-reset','Return to center','Returning the next point of interest to the middle gives a consistent reference across a busy sequence of shots.',
       'If the previous point was at an edge, returning to center still costs a visible shift.',
       'Watch the gap between the outgoing mark and screen center.','Move the incoming feature to screen center. Keep the outgoing composition and inspect how far the eye must travel.','center framing attention reset editing'],
      ['eye-trace-shift','Eye-trace shift','Placing the next detail on the opposite side creates a deliberate visual jump. It can mark a change in what matters.',
       'A brief incoming shot may finish before a viewer identifies the new detail. Give a deliberate shift enough time.',
       'Compare the two circles against the frame edges as you step across the edit.','Move the new focal detail across the frame on the cut. Preserve the action and check that viewers have time to find it.','visual jump opposite corner redirected gaze']
    ],
    focus:([,a])=>a,draw([mode,a,b,c],f,n,motion){
      const x=(f<a?-1:[-1,0,1][mode])*b/100;
      const shot=f<a?single(0,40,1,112):insert(motion,110);
      if(f>=a)shot.target[1]=1.13;
      shot.x=x;shot.y=-.065;
      const anchor=[.5+x,.5+shot.y],detail='Landmark   '+round(anchor[0]*100)+'% across';
      return {shot,detail,anchor,band:[clips(0,a,0,'Face',0),clips(a,n,a,'Parcel',1)],overlay:c?traceOverlay:null};
    }
  });
})();
