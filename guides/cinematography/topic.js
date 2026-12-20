// The last parcel. Every study shares the same staging and 24 fps clock.
(() => {
  'use strict';
  window.atlas({
    title:'Cinematography & editing',animated:true,chapters:[],
    description:'At the last ferry, Mira slides a parcel to Teo. Change the camera or the edit and replay the same handoff at 24 frames per second.',
    scope:'An original animated harbor set. Shot sizes, composition and continuity are conventions. Treat them as starting points and check your intended effect with viewers. The WebGL camera uses perspective projection. A simplified illustrated view takes over without WebGL. Sound cues are synthesized locally and start only on request.',
    paint:(...args)=>window.guide.paintFilm(...args),
    setup:state=>window.guide.filmTools(state)
  });
  const g=window.guide;
  const picture=['Yale · Cinematography, scale, framing and movement','https://filmanalysis.yale.edu/cinematography/'];
  const editing=['Yale · Transitions, matches and duration','https://filmanalysis.yale.edu/editing/'];
  const learn='https://learnaboutfilm.com/film-language/';
  const sizes=['Learn About Film · Shot sizes',learn+'picture/shotsize/'];
  const compose=['Learn About Film · Framing people',learn+'picture/frame-it-right/'];
  const move=['Learn About Film · Camera and subject movement',learn+'picture/movement/'];
  const axis=['Learn About Film · The line and eyeline matches',learn+'sequence/180-degree-rule/'];
  const joins=['Learn About Film · Editing for continuity',learn+'sequence/'];
  const coverage=['StudioBinder · Shot sizes, framing and angles','https://www.studiobinder.com/blog/ultimate-guide-to-camera-shots/'];
  const app='https://helpx.adobe.com/premiere/desktop/';
  const trim=kind=>['Adobe · '+kind+' edits',app+'edit-projects/trim-clips/perform-'+kind+'-edits.html'];
  const guide='Composition guides/Off,On//Show thirds and center without changing the lens.';
  const size='Subject scale/75 130 5/%/Increase image size from the same camera station.';
  const shift='Horizontal offset/-20 20 2/%/Slide the frame relative to the subject.';
  const cut='Picture cut/42 102 2/ frames/Frame 72 is three seconds into the scene.';
  const style='Ease/Linear,Gentle,Slow start//Redistribute camera travel within the same move.';
  const travel='Travel/30 140 5/%/Change how far the camera moves.';
  const seconds='Move duration/2 6 0.25/ s/Reach the last position sooner or later.';
  const scale='Framing scale/80 125 5/%/Enlarge the framing while preserving the motion.';
  // Verification travels with a saved skill. Keep the harbor-specific cues
  // separate so the same brief works on another subject at a different rate.
  const tests={
    'extreme-wide':'Compare the first and last frames at delivery size. Check which features of the subject are legible and whether the action stays in frame.',
    'eye-level':'Compare the horizon and visible top surfaces at both heights. Keep the subject’s movement readable throughout.',
    'academy-frame':'Check both edges at the target aspect ratio. Confirm the export preserves geometry without stretching or clipping important action.',
    'center-framing':'Turn off guides. Verify the eye line, top margin and space in the direction of the look as the subject moves.',
    'camera-pan':'Compare start, midpoint and finish. The camera position must stay fixed. Verify the chosen axis turns and other axes stay still.',
    'truck':'Track a near feature against a distant one during the move. Check the path, final framing and any foreground obstruction.',
    'zoom-in':'Compare subject height, background scale and foreground overlap at the start and end. Confirm whether lens angle, camera distance or both changed.',
    'two-shot':'Identify the viewpoint and speaker without captions. Inspect foreground obstructions and look direction across a reverse angle.',
    'insert-shot':'Check both cuts with sound off. Verify the added shot supplies the intended information and the return lands at the correct time.',
    'shot-reverse':'Track the subjects’ screen positions and gaze through the change. Confirm the intended orientation is clear without a diagram.',
    'eyeline-match':'Play the look and the target back to back. Compare gaze direction and target height, then identify whose view the second shot implies.',
    'small-angle':'Inspect the last outgoing and first incoming frames. Isolate the change in angle from any jump in source time.',
    'match-action':'Step across the join. Compare the source time, movement direction and position of the moving detail with the intended overlap or omission.',
    'dissolve':'Inspect the start, midpoint and finish. Check the transition duration and verify that neither shot freezes at a clip boundary.',
    'straight-cut':'Check the picture and sound boundaries separately. Count the offset, verify which source is audible between them and listen for clicks at each join.',
    'slow-motion':'Compare source and output timestamps inside the marked region. Step across both boundaries and check the resumed playback speed.',
    'ripple-edit':'Record both timeline cut points, the middle clip’s source range and total running time before and after the edit. Check which changed.'
  };
  const group=(name,question,selector,controls,defaults,links,heading,evidence,experiment,rows,options={})=>{
    const topics=g.series({group:name,question,selector,controls,defaults,links,heading,evidence,experiment,
      rows:rows.map(([id,title,why,limit,watch,request,aliases])=>[id,title,why,limit,watch,request+' Keep the same subjects, setting and underlying performance.',aliases]),...options});
    for(const t of topics){
      t.filmGroup=topics[0].id;
      t.verify=tests[t.filmGroup];
    }
  };
  group('Shot size','How much of the place or person should I show?','Shot size',
    [size,shift,guide],[100,0,0],[picture,sizes,['Rooney & Bálint · Framing and how viewers interpret a face','https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2017.02349/full']],
    'How much of the frame does a body occupy?',
    'Shot names describe how much the frame contains. The borders between sizes vary. This series changes the view and aim from a fixed camera station, so you can study scale independently of viewpoint. In a 136-person experiment, Rooney and Bálint found that viewers attributed mental states more readily in a close-up of a sad face. The same effect did not appear with a neutral face. Framing alone cannot supply an emotion.',
    'Pin the wide shot. Move closer in the size menu until you can read the eyes, then check whether the other person and the parcel are still visible.',[
    ['extreme-wide','Extreme wide shot','The landscape dominates. A small figure establishes the size of the pier and how far the harbor extends beyond it.',
     'A glance or small hand movement can disappear. Establishing a location is a purpose that other shot sizes can serve too.',
     'Find both people before looking for the parcel.','Open on a broad view that locates the people within their surroundings.','extreme long shot establishing geography EWS ELS'],
    ['full-shot','Full shot','Keeping the whole body visible makes posture and foot placement readable alongside the action.',
     'A crowded background can swallow a silhouette. Check the gaps around both heads and feet.',
     'Trace Mira from hat to shoes.','Frame the whole subject with a narrow margin above and below.','long shot wide shot full body WS LS'],
    ['medium-shot','Medium shot','A waist-up view gives the face and the reaching arm enough room to share the frame.',
     'A gesture below the counter can fall outside the shot. Use a wider view if the handoff matters more than the expression.',
     'Follow Mira’s sleeve down to the moving hand.','Hold a waist-up view through the gesture.','MS waist up mid shot'],
    ['close-up','Close-up','The face fills much of the picture. A small change of gaze now competes with fewer objects.',
     'Cropping out the parcel can make the reason for the reaction ambiguous.',
     'Compare the space occupied by the eyes with the room left for the counter.','Isolate a facial expression in close-up while preserving the direction of the gaze.','CU reaction face framing'],
    ['extreme-close-up','Extreme close-up','A small feature such as the eyes occupies most of the picture. The viewer can inspect tiny shifts.',
     'At this scale slight framing errors can lose the feature entirely. Establish whose detail it is before cutting in.',
     'Locate the eye line and check how much of the face is cropped.','Show the eyes in an extreme close-up without losing the point of attention.','ECU detail eye big closeup']
  ]);
  group('Camera height','How can the same pair look taller or easier to survey?','Viewpoint',
    ['Orbit angle/-26 26 2/°/Move around the pair while keeping their midpoint in view.',size,guide],[10,100,0],
    [picture,['Learn About Film · Camera position and angle',learn+'picture/camera-position/']],
    'Which surfaces are revealed?',
    'This rig moves on a vertical arc about the counter and points back at it. Changing height changes the visible tops and undersides. Cultural associations with power or vulnerability depend on performance, lighting and context.',
    'Keep image scale fixed. Compare the amount of table surface, sky and floor in each view.',[
    ['eye-level','Eye-level angle','A camera around the couriers’ eye height shares their horizontal view of the pier.',
     'People of different heights cannot all share one exact eye level. A level view can also hide the parcel behind the counter.',
     'Watch where the horizon crosses each person.','Start near the participants’ shared eye height and check the background horizon.'],
    ['low-angle','Low angle','Looking up reveals undersides and places the figures against the sky. A person can occupy more of the skyline.',
     'A nearby counter can obscure the action. A low angle alone does not determine who has authority.',
     'Compare visible floor with sky under the same framing scale.','Lower the camera into an upward view while retaining recognizable silhouettes.','worm eye view'],
    ['high-angle','High angle','Looking down exposes the top of the parcel and the space between the two couriers.',
     'The brows or hats can hide a facial expression. The angle alone does not imply vulnerability.',
     'Check the separation between the two hands and the box.','Raise the viewpoint until the path of the moving object is clear.'],
    ['overhead','Overhead shot','Looking almost straight down turns the counter and people into a plan of the action. Distances across the floor become easier to compare.',
     'Faces are hard to read and left versus right can become unclear if the camera also rotates.',
     'Trace the route of the parcel relative to the plank seams.','Show the action from directly above with a stable orientation.','top down birds eye view']
  ]);
  group('Frame shape','Why did the other person disappear in a narrower crop?','Aspect ratio',
    [size,shift,guide],[100,0,1],[picture,['American Society of Cinematographers · Aspect ratios','https://theasc.com/article/aspect-ratios-for-home-exhibition/'],['Adobe · Frame aspect ratios',app+'edit-projects/intro-to-editing/aspect-ratios.html']],
    'Same height, different side boundaries',
    'Aspect ratio is frame width divided by frame height. These versions preserve vertical field of view and adjust the side boundaries. A distribution crop and a newly composed shot can produce different results.',
    'Keep the inner grid visible and compare the distance from each shoulder to its nearest side.',[
    ['academy-frame','Academy ratio · 1.37','At the same image height a narrower frame leaves less room for lateral action. Placing figures in depth can help.',
     'The example approximates the frame shape. It does not recreate a historical camera or projection aperture.',
     'Check both outer elbows at the edges of the frame.','Recompose for a 1.37 to 1 frame and inspect action near the sides.'],
    ['hd-frame','Widescreen · 16∶9','A moderate wide frame can hold the pair and some directional space while leaving the hands large enough to track.',
     'A display ratio says nothing about the lens or the pixel count. Captions and platform controls may still cover action.',
     'Watch the shoulder margins when changing scale.','Stage a two-person exchange in a 16 by 9 frame with room around both figures.'],
    ['scope-frame','Scope ratio · 2.39','The wide boundary exposes lateral relationships and more of the harbor at a given subject height.',
     'A wide crop cannot produce anamorphic optical effects by itself. Unused edges can also distract.',
     'Notice what enters at the sides without changing the character height.','Compose for a 2.39 to 1 frame and give the extra space a visible purpose.','cinemascope panoramic letterbox']
  ]);
  group('Composing a person','Why does a face look trapped against an edge?','Framing',
    ['Side adjustment/-24 24 2/%/Nudge the face left or right by a fraction of the frame.','Vertical adjustment/-22 22 2/%/Move the subject up or down in the picture.',guide],[0,0,1],[compose,picture],
    'Guides point to relationships',
    'The grid divides the picture into thirds. The small cross marks the aim point. Looking room depends on gaze direction, while headroom is a vertical space. All can be adjusted independently of the face size.',
    'Put Mira on a vertical third. Turn off the guides to see if the empty area still helps explain her glance.',[
    ['center-framing','Centered framing','A face on the central axis is easy to find and can make a direct graphic statement.',
     'The space behind a profile can feel wasted when the main action is ahead of it. Centering alone does not make the entire scene symmetric.',
     'Compare the space on either side of the cap.','Center the subject deliberately, then check whether the background supports the center.','centred composition'],
    ['rule-of-thirds','Rule of thirds','Placing the eyes near the upper-left intersection makes room to the right for the implied subject of the look.',
     'An intersection is a starting point. Forcing a face onto it can separate related subjects or leave too much empty space.',
     'Follow the cross near the upper-left grid intersection.','Use a thirds grid to stage the look, then hide the grid and verify the direction is still clear.'],
    ['looking-room','Looking room','Open space ahead of a profile lets a glance point somewhere inside the picture. The reverse arrangement can make that glance feel blocked.',
     'Deliberately short looking room can create tension. A moving or turning subject may need reframing.',
     'Move the face toward the edge it looks at. Check what happens to the space in front of the nose.','Give the subject room in the direction of the look.','nose room lead room gaze negative space'],
    ['headroom','Headroom','A small gap above a head separates its outline from the upper boundary. Moving the frame upward increases the amount of background above it.',
     'A very tight close-up can crop the top of a head deliberately. Protect the eyes before forcing in the entire hat.',
     'Adjust the vertical framing and watch the gap above the cap.','Choose the top margin for a medium portrait while preserving eye visibility.']
  ]);
  group('Camera rotation','How can the view change without moving the tripod?','Rotation',
    ['Sweep/6 30 1/°/Total angular change over the shot.',seconds,style],[19,4,1],[picture,move],
    'The camera center stays put',
    'A pan rotates around a vertical axis, a tilt around a horizontal axis and a roll around the viewing direction. Here all three are performed from the same camera station. A static tilted horizon is often called a Dutch or canted angle.',
    'Use a slow sweep. Compare the direction the pier lamps travel and whether the horizon stays level.',[
    ['camera-pan','Pan','Panning turns the view sideways from one participant toward the other. The near and far objects keep their underlying spatial relationship.',
     'Panning cannot see around the edge of a post from a new position. A fast sweep can hide the intended subject.',
     'Watch the couriers move across the frame while the horizon remains level.','Pan between two subjects from a fixed tripod.'],
    ['camera-tilt','Tilt','Tilting turns the camera up or down. It can reveal a face above a package without lifting the camera.',
     'A tilt changes which directions are visible. It cannot reveal the top of a surface that is above the camera.',
     'Follow the frame from the countertop toward the hats.','Tilt upward to reveal the subject while keeping the camera position fixed.'],
    ['camera-roll','Roll and Dutch angle','Rolling rotates the horizon around the center of the image. Holding a rolled position gives a canted composition.',
     'Changing roll throughout a shot can cause discomfort. A short static cant may communicate enough.',
     'Pause near the end. Compare the slope of the counter with the frame edge.','Use a controlled camera roll to end on a canted frame and preserve the subject.','dutch tilt bank horizon']
  ]);
  group('Camera travel','Why do nearby objects slide past the background?','Move',
    [travel,seconds,style],[85,4,1],[picture,move,coverage,['American Society of Cinematographers · Camera movement','https://theasc.com/article/shot-craft-camera-movement/']],
    'Translation creates parallax',
    'Travel changes where the rays originate. A near post can shift farther across the picture than the distant harbor. The examples distinguish straight tracks, an arc around the action and a compound rise and retreat.',
    'Follow a near post against the far buildings. Replay at quarter speed and compare which sides of the counter come into view.',[
    ['truck','Truck sideways','Moving the whole camera sideways reveals different overlaps. The closer the foreground object, the more it shifts against distant landmarks.',
     'A sideways track can let nearby objects block an important gesture. A stationary pan would not change the viewing position.',
     'Track the near pier posts against a distant roof.','Truck sideways on a straight path with a fixed viewing direction.','lateral tracking track left right trucking parallax'],
    ['pedestal','Pedestal move','Raising the camera while keeping the view direction fixed reveals more of the counter surface and changes the horizon’s relationship to the people.',
     'A large lift can push faces out of frame. A tilt would leave the camera height unchanged.',
     'Watch the tabletop open up from below as the camera rises.','Raise the camera on a vertical track without tilting it.','boom up vertical camera'],
    ['arc-shot','Arc shot','Circling a subject changes which side is visible while keeping the target centered and its distance almost constant.',
     'A broad arc can cross the conversation axis. Let viewers see the movement if they need to understand the new direction.',
     'Watch the gap between the figures as the camera travels around their midpoint.','Orbit the midpoint of the action while maintaining a constant radius.','orbit camera'],
    ['crane-shot','Crane reveal','A rising retreat trades a close view of the gesture for the larger layout of the pier.',
     'A moving reveal needs a reason to redirect attention. Too much distance can bury the action.',
     'Compare the area visible behind the pair at the beginning and the end.','Crane up and away from the subjects to reveal their location.','jib movement boom reveal']
  ]);
  group('Changing distance','Why does the background stretch while the subject stays the same size?','Approach',
    [travel,seconds,style],[80,4,1],[picture,['Adobe · Dolly zoom','https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/dolly-zoom-shot.html']],
    'Moving closer and zooming in have different effects',
    'Dolly and zoom are matched for subject growth here. The dolly zoom combines a forward move with a widening field of view. Its framing calculation keeps the target plane at a constant projected height while other depths change.',
    'Pin the zoom. Make the same approach with a dolly, then select dolly zoom and watch the size of the harbor relative to Mira.',[
    ['zoom-in','Zoom in','Narrowing the field of view enlarges the middle of the picture. From a fixed camera station, near and far objects keep the same relative perspective.',
     'A zoom cannot look behind an obstruction. This ideal lens omits distortion and changes in focus.',
     'Check the relative size of a distant roof and Mira’s head.','Zoom in from a fixed position and verify that the overlaps stay consistent.','optical zoom'],
    ['dolly-in','Dolly in','Moving toward the subject changes perspective. Nearby faces grow faster than distant scenery as the distance closes.',
     'A moving camera needs room and can run into scenery. A lens change alone cannot create the same parallax.',
     'Compare the background visible beside Mira’s shoulders at the end.','Push toward the subject without changing the lens angle.','push in physical approach'],
    ['dolly-zoom','Dolly zoom','The background appears to stretch away while the actor stays nearly the same size. Moving the camera closer changes perspective. Zooming out at the same time cancels the growth of the subject in frame.',
     'Only the chosen plane keeps its exact scale. Facial depth, blocking and lens limits can make the subject drift.',
     'Check the hat against the frame, then look behind it at the changing harbor.','Keep the target plane fixed in size by widening the lens through a forward move.','vertigo effect contra zoom']
  ]);
  group('Conversation coverage','Should I see the person who is listening?','Coverage',
    ['Featured person/Mira,Teo//Reverse the camera and subject roles.',scale,guide],[0,100,0],[picture,coverage,axis],
    'Who shares the frame?',
    'Coverage gives the editor alternatives for a single scene. A two-shot keeps both participants visible. A clean single excludes the near shoulder. An over-the-shoulder view keeps that foreground cue. A subjective view moves to the observer’s eye station.',
    'Reverse the featured person. Compare the area occupied by the listener in the foreground and how much distance the shot suggests.',[
    ['two-shot','Two-shot','Seeing both people at once lets a viewer compare their positions and reactions without waiting for a cut.',
     'At a small screen size a subtle expression can be lost. Two people in frame do not have to carry equal visual weight.',
     'Check that both heads remain readable as the featured person changes.','Hold a two-shot through the action with both participants visible.','dialogue pair master coverage'],
    ['clean-single','Clean single','A single subject without the other shoulder in view makes the expression the main source of information.',
     'Matching two isolated faces requires consistent gaze and screen direction or the shared space can disappear.',
     'Look at the frame edge nearest the listener.','Isolate the featured face in a clean single and keep the offscreen eyeline clear.'],
    ['over-shoulder','Over-the-shoulder shot','The back of the listener’s head or shoulder supplies a close depth cue. It connects a featured face to someone just in front of the camera.',
     'A large shoulder can hide the action. If it covers the eyes, shift the camera sideways or use a clean single.',
     'Follow the near outline toward the featured eyes.','Include the listener’s near shoulder and keep the featured face clear.','OTS dirty single'],
    ['subjective-pov','Point-of-view shot','The camera sits at the observer’s eye position. Their partner looks nearly into the lens, giving the view a specific owner.',
     'A subjective view is easy to mistake for direct address unless the preceding shot establishes the observer.',
     'Switch the featured person and check whose eyes occupy the camera position.','Show the featured person from the viewpoint of their partner.','subjective camera POV']
  ]);
  group('Cutting away','What should I show between two wide views?','Middle shot',
    ['Start frame/30 82 2/ frames/Frame 72 is the middle of the parcel slide.','Stay for/12 54 2/ frames/How long the middle shot replaces the master.',scale],[54,36,100],
    [editing,['StudioBinder · Reactions and coverage','https://www.studiobinder.com/blog/shot-reverse-shot-cutaways-coverage/'],['StudioBinder · Insert shots','https://www.studiobinder.com/camera-shots/framing/insert-shot/']],
    'A master shot holds the whole exchange',
    'The wide master runs underneath. An insert isolates something within that action, a cutaway can leave it for a related detail and a reaction shows a response. These roles can overlap. Here the clock sits outside the master frame.',
    'Use the same in and out frames for each middle shot. Check which detail you learn and which part of the transfer goes unseen.',[
    ['insert-shot','Insert shot','A closer look at the parcel shows the point of contact without requiring the audience to search the wide image.',
     'If the hands or parcel change position between angles, the tighter view can make the discontinuity more obvious.',
     'Step through the cut and check the parcel’s travel direction.','Insert a detail of the key object as it moves, then return to the master shot.','cut in cut-in object detail'],
    ['cutaway','Cutaway','A glance at the station clock brings time pressure into the scene and gives the editor a place to bridge two views.',
     'An unrelated detail can make the viewer expect a connection that never arrives.',
     'Watch how far the parcel moves while the clock fills the screen.','Cut away to a relevant environmental detail, then return to the action at the correct moment.'],
    ['reaction-shot','Reaction shot','Watching Teo turns attention from the object to its effect on the receiver. The timing determines whether the look seems anticipatory or responsive.',
     'A reaction that begins too soon can reveal the outcome. A very late cut can miss the change of expression.',
     'Slide the middle shot across the moment Teo looks down.','Cut from the shared action to the receiver’s response and back.']
  ]);
  group('The action axis','Why do the speakers suddenly seem to face the same way?','Continuity',
    [cut,'Viewing angle/22 62 2/°/Offset each single from a front view of the pair.','Axis map/Off,On//Show the camera and both couriers from above.'],[72,44,1],
    [axis,editing,['Kachkovski et al. · Crossing the line and viewer preference','https://journals.sagepub.com/doi/10.1177/0093650219838959'],['Cornell · How viewers judge actors’ positions','https://ecommons.cornell.edu/entities/publication/7dd0b8a5-46fa-4219-a78e-e02eee532b2a'],['Filmmakers Academy · Shot and reverse shot','https://www.filmmakersacademy.com/glossary/shot-reverse-shot/']],
    'The line runs through both couriers',
    'Staying on one side of the line helps viewers track who is where. The inset shows the camera position and viewing direction. Kachkovski and colleagues found that crossing the line could confuse viewers. In their preference test, viewers were just as willing to choose the version with a crossing. Spatial clarity and liking are separate questions.',
    'Follow the green camera in the plan. Step across frame 72 and compare the direction of the two faces.',[
    ['shot-reverse','Shot and reverse shot','Alternating between matched singles on one side of the axis keeps each face looking toward the other side of the frame.',
     'Matching directions alone cannot fix eyes aimed too high or an inconsistent distance between people.',
     'Check whether Mira looks right and Teo looks left after the cut.','Cover both sides of the conversation while keeping both cameras on one side of the axis.','180 degree rule reverse angle dialogue coverage screen direction'],
    ['cross-line','Crossing the line','Moving the second camera to the opposite side of the action axis reverses the second person’s apparent direction. The two faces can appear to look the same way.',
     'That disorientation may be intended. If geography must stay clear, show how the viewpoint changes or re-establish the space.',
     'Compare the side of the line occupied by each camera.','Show an intentional axis jump and flag the resulting change in screen direction.','breaking the 180 degree rule axis violation'],
    ['reorient','Reorienting across the axis','A visible camera move carries the audience past the line while both couriers remain in the scene. The reversal has a visible cause.',
     'At the crossing, one figure can briefly hide the other. Avoid placing the only essential gesture in that interval.',
     'Track the near face across the far one as the camera crosses the line.','Bridge the change of side with a continuous arc and check when the people overlap.','moving across line continuous bridge axis reset']
  ]);
  group('Matching a look','How do I show what someone is looking at?','Next image',
    [cut,scale,'Gaze trace/Off,On//Mark the gaze destination in the first shot and the new point of interest in the second.'],[64,100,1],
    [editing,['Columbia · Eye-line match','https://filmglossary.ccnmtl.columbia.edu/term/eye-line-match/']],
    'The viewer connects a look with the next image',
    'In these paired studies Mira looks down toward the parcel. The next shot either follows that look from near her eye position, comes from the opposite direction or reveals an unrelated object above eye level. The indicated target is a staging guide.',
    'Pause on the last frame of the look. Predict the height and direction of the object before advancing one frame.',[
    ['eyeline-match','Eyeline match','A look down followed by a view down toward the parcel invites us to connect the two shots.',
     'The connection can be misleading if the object is actually somewhere else. Preserve the angle and scene geography when clarity matters.',
     'Compare the downward glance with the second camera’s view of the box.','Cut from the person’s gaze to its target from a compatible height and direction.','eye line match look object'],
    ['opposed-view','Reverse view of the target','Approaching the same object from the other participant’s side changes its apparent motion and which hand is nearest.',
     'Seeing the correct object alone does not establish whose view it is. This cut can accidentally transfer ownership of the look.',
     'Check which sleeve is closest to the camera in the detail shot.','Use the opposite point of view for the second image and test who appears to own the look.','subjective reverse angle'],
    ['eyeline-mismatch','Eyeline mismatch','An upward view of the clock after a downward glance deliberately breaks the expected geometry. It can read as a separate thought or a cutaway.',
     'If a literal point of view is intended, the wrong height can make the set seem inconsistent.',
     'Compare the implied height of the look with the clock above the pier.','Contrast a downward look with a high cutaway. Check that the mismatch is intentional.','wrong look direction']
  ]);
  group('Changing angles','Why does this cut feel like a small camera bump?','Second setup',
    [cut,'First bearing/-20 20 2/°/Set the first camera’s starting angle.',scale],[64,0,100],
    [joins,['Sanz-Aznar et al. · Shot scale and camera angle changes','https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2023.1173704/full'],['Columbia · Jump cut','https://filmglossary.ccnmtl.columbia.edu/term/jump-cut/'],editing],
    'Separate changes in viewpoint from changes in time',
    'The 30-degree guideline recommends a noticeable change of viewpoint. In a study of 20 viewers, Sanz-Aznar and colleagues measured different electrical responses to changes in shot size. They found no comparable effect for angle changes. Treat 30 degrees as a convention. Here only the jump cut skips time, using 18 extra frames of animation at the end.',
    'Pause one frame before the cut and step. Look first at the background, then at the parcel.',[
    ['small-angle','Small angle change','Moving the camera five degrees changes edges just enough that a cut can resemble a jolt. The action itself continues.',
     'A nearly identical angle may work if another large change in scale, attention or movement motivates the cut.',
     'Watch the vertical harbor posts shift slightly across the cut.','Cut between two almost identical framings without skipping any of the action.'],
    ['thirty-degree','Thirty-degree guideline','A larger shift makes the second view look deliberately different. The new view can supply spatial information.',
     'A large turn may cross the action axis or hide the gesture. Thirty degrees is a rule of thumb.',
     'Compare the 38-degree change here with the five-degree cut.','Cover the same beat from a clearly distinct second angle on the same side of the line.','30 degree rule angle change'],
    ['jump-cut','Jump cut','Removing time within the same camera setup makes an object or person appear to jump ahead while the background stays put.',
     'The jump can signal compression or unease. It can also look like missing footage if nothing motivates it.',
     'Verify that the background stays fixed while the parcel skips forward by 18 frames.','Create an intentional same-view jump cut and preserve the stationary set.','discontinuity jump forward']
  ]);
  group('Time at the cut','Did the hand repeat or skip part of the action?','Treatment',
    [cut,'Handoff length/24 84 2/ frames/Stretch the physical movement around frame 72.','Timing trace/Off,On//Show the original action clock and the edit point.'],[72,52,1],
    [editing,joins,['Smith & Henderson · When viewers miss an edit','https://www.mdpi.com/1995-8692/2/2/11'],['Magliano & Zacks · Continuity and event boundaries','https://pmc.ncbi.nlm.nih.gov/articles/PMC3208769/']],
    'Match the movement or reshape the time',
    'Smith and Henderson found that viewers missed more cuts between views of the same scene when sudden motion coincided with the cut. In a separate study, Magliano and Zacks found that a break in the action mattered more for identifying event boundaries than a shift in space or time. Our six-second comparison continues the action, skips 16 frames or repeats them. Each camera has extra footage beyond the cut.',
    'Advance through the join frame by frame and compare where the parcel is relative to the center of the counter.',[
    ['match-action','Match on action','Continuing a gesture across a cut gives the eye a moving object to follow while the camera angle changes.',
     'Matching the timestamp is insufficient when the new angle makes movement reverse or the hand changes pose.',
     'Watch the striped parcel before and after the cut.','Change angle during the gesture and keep the movement continuous.','cutting on action movement match'],
    ['ellipsis','Elliptical editing','Omitting part of the motion advances the event. The viewer can infer the missing step from the two positions.',
     'Cutting away the decisive contact can make the result look unexplained. A large omission may need a clearer time cue.',
     'Step across the join and find the skipped distance.','Shorten the action by omitting a short interval at the cut.','time skip narrative compression'],
    ['overlap-time','Overlapping action','Replaying a moment from a new angle stretches an event and gives the audience another look at it.',
     'Without a clear emphasis cue a repeated movement can look like a continuity error or a second transfer.',
     'Look for the parcel moving back across a mark it already passed.','Repeat a brief interval of the action from the second angle and verify the overlap.','overlapping editing repeat time']
  ]);
  group('Visible transitions','Should the next image blend in or replace this one?','Transition',
    [cut,'Transition length/6 54 2/ frames/Center the transition on the chosen picture cut.',scale],[72,28,100],
    [editing,['Adobe · Dissolve transitions',app+'add-video-effects/effects-and-transitions-library/list-of-video-dissolve-transitions.html'],['Adobe · Wipes and other transitions',app+'add-video-effects/effects-and-transitions-library/list-of-video-transitions.html']],
    'Which picture contributes at the midpoint?',
    'A dissolve mixes full images, a dip passes through a solid color and a wipe replaces one region at a time. Both virtual cameras keep running throughout. This preview blends display colors and uses a linear timing curve.',
    'Stop on frame 72. Compare whether both faces, a black image or a sharp moving border occupies the midpoint.',[
    ['dissolve','Cross dissolve','Fading the old image down while the new image rises lets both views coexist briefly. Shared shapes can guide the eye.',
     'Two bright faces can form an unreadable double image. A hard cut may serve a precise action better.',
     'Check the overlap halfway through the blend.','Cross dissolve between the matching singles and inspect the midpoint for distracting overlaps.','crossfade'],
    ['dip-black','Dip to black','Both shots briefly yield to black. The gap can make the end of one beat and the start of another more apparent.',
     'A long dip during a continuous action can imply a larger lapse of time than intended.',
     'Find the frame where neither image is visible.','Place a dip to black between the two singles with equal outgoing and incoming ramps.','fade out fade in'],
    ['wipe','Directional wipe','A moving boundary replaces one shot with another. Each side remains sharp until the boundary passes it.',
     'A strong direction can pull attention away from the action or suggest that two unrelated spaces touch.',
     'Follow the vertical boundary as it crosses the faces.','Use a left-to-right wipe with a steady reveal speed.','linear wipe']
  ]);
  group('Picture and sound','Can I hear the next shot before I see it?','Sound join',
    [cut,'Sound offset/4 30 2/ frames/How far the sound boundary leads or trails the picture cut.',scale],[72,18,100],
    [['Adobe · Create J and L cuts',app+'edit-projects/trim-clips/perform-j-cuts-and-l-cuts.html'],['Adobe · J cuts and L cuts','https://www.adobe.com/uk/creativecloud/video/discover/j-cut-and-l-cut.html']],
    'The picture and audio have independent edit points',
    'The upper strip shows picture and the lower strip sound. Mira is paired with a low synthetic chime and Teo with a higher one. Their boundary can lead, match or follow the picture. Enable sound to hear the current version. The pinned version stays silent.',
    'Place the picture cut on frame 72. Scrub or play between the two boundaries. Identify whose face you see and whose chime you hear.',[
    ['straight-cut','Straight picture and sound cut','Replacing picture and sound together draws a clear boundary between sources.',
     'A sudden change in background sound can reveal a cut you wanted to hide. This example uses a brief gain ramp to avoid clicks.',
     'Check that both strip boundaries coincide.','Cut both picture and sound on the same frame and verify alignment.','straight cut hard cut simultaneous edit'],
    ['j-cut','J-cut','You hear the next scene before the picture changes. The incoming sound can prepare you for the new place while you watch the last reaction in the current shot.',
     'A long lead can misattribute the new sound to the visible person. Keep a distinct cue for its source.',
     'Find the interval with Mira on screen and Teo’s high chime on the sound strip.','Bring the next sound in before changing the picture. Preserve the picture cut.','sound bridge prelap split edit audio leads'],
    ['l-cut','L-cut','Keeping the old sound over a new image lets the viewer watch a listener while the previous source continues.',
     'A long tail can hide the next source or weaken a pause. Check where the listener needs space to respond.',
     'Find Teo on screen while the low chime from Mira continues.','Carry the outgoing sound across the picture cut and preserve the incoming reaction.','sound bridge postlap split edit audio lags']
  ]);
  group('Playback and time','How do I stretch a moment without changing the animation?','Time mapping',
    ['Center frame/48 96 2/ frames/Align the altered section with the gesture.','Window/12 60 2/ frames/Change how much screen time receives the effect.',scale],[72,40,100],
    [['Adobe · Speed and duration',app+'edit-projects/change-clip-speed/change-clip-speed-using-the-speedduration-option.html'],['Adobe · Hold a frame',app+'organize-media/file-organization/freeze-a-frame-for-a-portion-of-a-clip-using-time-remapping.html']],
    'Output frames select moments in the source',
    'Inside the marked window the source clock moves at half speed, double speed, zero or in reverse. It resumes forward playback from the new source moment. The demo samples a continuous animation and holds the last available pose when footage runs out.',
    'Compare the output playhead with the source frame readout. Step through the start and end of the marked window.',[
    ['slow-motion','Slow motion','Playing half a second of action over a full second makes a fast transfer easier to inspect.',
     'Stretching recorded footage may reveal repeated frames or interpolation errors. The procedural scene can evaluate fractional frames directly.',
     'Check that two output frames advance the source by one.','Play the marked action at half speed without moving the camera.','slowmo retime'],
    ['fast-motion','Fast motion','Advancing two source frames per displayed frame shortens the action and makes the crossing more abrupt.',
     'Short gestures can be skipped entirely. The viewer may need a pause before or after a fast section.',
     'Check how early the parcel reaches the receiver.','Double playback speed during the marked passage. Preserve the exact entry frame.','speed up undercrank'],
    ['freeze-frame','Freeze frame','Holding one source instant lets the viewer inspect a hand position while screen time continues.',
     'A frozen pose stops every visible movement including secondary motion. That can suggest a playback fault without context.',
     'Check that the source counter stops while the playhead continues.','Hold a single source frame through the selected interval, then resume motion from it.','frame hold'],
    ['reverse-motion','Reverse motion','Reading the source in decreasing order reverses the direction of the visible action.',
     'The approach to the reverse section controls what can be replayed. A long reversal can reach the start of the source.',
     'Watch the source counter decrease and the parcel retreat.','Reverse the selected action from its entry pose and return to forward playback at its new position.','reverse playback']
  ]);
  group('Timeline trims','Which edit moves other shots and which keeps the sequence length?','Trim',
    ['Adjustment/-18 18 2/ frames/Positive values extend A, advance the contents of B or move B later.','Middle clip length/36 60 2/ frames/The unedited parcel detail sits between two singles.','Source labels/Off,On//Show the source frame at the start of each clip.'],[12,48,1],
    [trim('ripple'),trim('rolling'),trim('slip'),trim('slide')],
    'Three shots, one editable sequence',
    'A and C are portraits. B follows the parcel. Each virtual camera has spare source footage on each side so trims can reveal different moments. The top strip is the original sequence. The lower strip is the edit. The green playhead follows the edited duration.',
    'Add 12 frames. Compare both cut points, the duration and B’s first source frame. Watch which change reaches C.',[
    ['ripple-edit','Ripple edit','Extending A pushes every later clip down the timeline. B and C keep their own contents, so the sequence becomes longer.',
     'A ripple can disturb cues on other tracks unless those tracks move with the cut. This example uses one linked picture track.',
     'Check the new running time and the shift of both cut points.','Ripple the outgoing edge of A. Keep B and C intact and verify the total duration change.','ripple trim'],
    ['rolling-edit','Rolling edit','Moving the A–B join lengthens one shot and shortens the next by the same amount. The second boundary and total running time stay put.',
     'The new boundary needs usable source material on both sides. A roll can cut away an important gesture.',
     'Check that the start of C remains fixed as the A–B join moves.','Roll the A–B cut while preserving the end of B and the sequence duration.','roll trim'],
    ['slip-edit','Slip edit','Sliding the source window inside B changes which part of the transfer is visible without moving either cut.',
     'A slip can break action continuity even when the sequence duration and every edit point are identical.',
     'Turn on source labels. Compare the first source frame of B with its unchanged position.','Slip the contents of B while locking both boundaries and both neighboring shots.','slip trim in out points'],
    ['slide-edit','Slide edit','Moving the entire middle clip keeps its source frames and duration. A and C absorb the change at their neighboring ends.',
     'The neighboring shots need handles. Sliding too far may remove the opening look or the end of a reaction.',
     'Check that B moves with its length and first source frame intact.','Slide B as a unit, trim its neighbors and keep the total length fixed.','slide trim']
  ]);
})();
