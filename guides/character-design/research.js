(()=>{
 const g=window.guide;
 const proko='https://www.proko.com/course-lesson/',anim='https://www.animationmentor.com/blog/',disney='https://www.disneyanimation.com/process/';
 Object.assign(g.sources,{
  proportions:['Proko · Idealized figure proportions',proko+'human-proportions-idealistic-figures/'],
  landmarks:['Proko · Landmarks of the human body',proko+'landmarks-of-the-human-body/'],
  exaggeration:['Animation Mentor · Exaggeration',anim+'exaggeration-the-12-basic-principles-of-animation/'],
  mannequin:['Proko · Mannequin construction',proko+'mannequinization-structure-of-the-human-body'],
  bean:['Proko · Simplifying torso motion',proko+'how-to-simplify-the-motion-of-the-torso-the-bean'],
  structure:['Proko · Building the two torso blocks',proko+'how-to-draw-structure-in-the-body-robo-bean/'],
  head:['Proko · Head construction and viewing angle',proko+'how-to-draw-the-head-from-any-angle/'],
  rig:['Three.js · Scene graph and local space','https://threejs.org/manual/pages/scenegraph.html'],
  fk:['Animation Mentor · Prop interaction and IK/FK',anim+'tutorial-animating-character-prop-interaction/'],
  upper:['OpenStax · Bones of the upper limb','https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb'],
  joints:['OpenStax · Joints and skeletal movement','https://openstax.org/books/biology/pages/38-3-joints-and-skeletal-movement'],
  hand:['Proko · Hand bone construction',proko+'how-to-draw-hand-bones-anatomy-for-artists/'],
  lower:['OpenStax · Bones of the lower limb','https://openstax.org/books/anatomy-and-physiology/pages/8-4-bones-of-the-lower-limb'],
  look:['Disney Animation · Look development',disney+'look-development/'],
  effects:['Disney Animation · Cloth and hair simulation','https://disneyanimation.com/process/technical-animation/'],
  valve:['Mitchell, Francke & Eng · Illustrative rendering (PDF, pp. 1–2)','https://cdn.steamstatic.com/apps/valve/2007/NPAR07_IllustrativeRenderingInTeamFortress2.pdf'],
  pose:['Animation Mentor · Building character poses',anim+'tutorial-building-appealing-character-poses-for-animation/'],
  gesture:['Proko · Principles of gesture',proko+'what-you-need-to-know-about-gesture'],
  skull:['OpenStax · Bones of the skull','https://openstax.org/books/anatomy-and-physiology/pages/7-2-the-skull'],
  nose:['Proko · Structure of the nose',proko+'how-to-draw-a-nose-anatomy-and-structure/'],
  ear:['Proko · Structure of the ear',proko+'how-to-draw-ears-anatomy-and-structure/'],
  eye:['Proko · Structure of the eye',proko+'how-to-draw-eyes-anatomy-and-structure'],
  organic:['Animation Mentor · Coordinating facial features',anim+'tutorial-organic-facial-animation/'],
  acting:['Animation Mentor · Expressive facial posing',anim+'how-to-get-great-expressions-and-animate-faces/'],
  lips:['Proko · Structure of the lips',proko+'how-to-draw-lips-anatomy-and-structure/'],
  visual:['Disney Animation · Visual development',disney+'visual-development/']
 });
 g.scope='Use the sources for anatomy, drawing methods and production examples. The adult courier, garment cuts, percentages and role interpretations are original illustrations. A drawing canon is a design convention. Real individuals vary. The rig simplifies joints and cannot predict physical balance, garment fit or identity.';
 g.studies=[
 ['proportions long-form compact','What counts as one head?','proportions landmarks','Figure drawing systems use a repeated head length to compare landmarks. A canon chooses a reference figure for a particular look. Here a uniform head scale also changes overall height, and Full body automatically reframes the figure.','Remove headwear and use Front. Pin Head scale at 100%, then increase it to 125%. Compare the torso against the new head length. Its model length stayed fixed even if it occupies fewer pixels.'],
 ['taper pelvis rib-cage construction','Separate the torso masses','structure mannequin bean','The rib cage and pelvis can be blocked as two solids, each with a front and sides. In this model the belt follows the pelvis, while the coat, neck and sleeves turn with the upper block.','Select Construction under Inspection and change Chest turn from 0° to 35°. Locate the moving shoulder pivots and compare them with the stationary hip pivots. Return to Color and follow the zipper.'],
 ['neck face-planes jaw','Which landmark is moving?','head skull','Artists often simplify a skull into a rounded cranial mass and a jaw block. The mandible forms the lower jaw. A garment can cover its lower contour without changing its shape.','Choose Portrait and Front. Vary Chin length, then restore it and vary Neck length. The first changes the lower face relative to the mouth. The second moves the whole head relative to the collar.'],
 ['arm-chain elbow','Trace the transform chain','upper joints rig fk','A human upper arm has one major long bone, the humerus. The forearm contains the radius and ulna. This rig reduces the forearm to one moving link. Forward kinematics passes each upstream rotation down the chain.','In Profile, set Elbow flexion to 90° and Elbow asymmetry to zero. Extend the upper arm. Both the elbow and cuff move. Now extend the forearm. The elbow stays put.'],
 ['palm grip','How many bends does the glove need?','hand upper fk','The four fingers each have three phalanges. The thumb has two and a different orientation. Finger curl bends the four long fingers together. Thumb sweep poses the thumb separately.','Choose Hand. Increase Finger curl from 0° to 65°. Rotate to the palm side and inspect the opening. A fitted handle would need contact checks and a separate thumb adjustment.'],
 ['knee flexion','Solve from the planted foot','lower joints fk','In inverse kinematics the target can be fixed while joint angles adapt. This rig computes hip height from the longer horizontal reach, then solves a triangle for each knee. Thigh share divides the same total length between two links.','With Hip shift at 0% and Stance width at 100%, raise Knee bend from 0° to 40°. In Profile, watch the knee move forward as the belt drops. The ankle centers stay put.'],
 ['feet weight','Floor contact and apparent weight','lower pose','The heel and forefoot extend on opposite sides of the ankle. A solid boot hides the individual bones of the foot. A planted sole gives a contact cue while the torso and hip positions suggest how the body is loaded.','Set a wide stance and vary Hip shift from side to side. Inspect both boots in Profile. The buckle can shift while neither foot lifts. The model calculates no pressure distribution.'],
 ['silhouette negative-space','Can a contour carry the design?','valve pose exaggeration','Valve’s rendering paper describes identifying classes from outlines and reducing interior detail. A useful production test is to remove shading altogether and ask which actions and accessories remain visible.','Enable Ink. Close Arm spread to 4° and bring Stance width down to 60%. Open each independently. Check the first angle at which you can distinguish both gloves, then rotate the camera.'],
 ['gesture twist asymmetry','What direction does the pose suggest?','gesture pose bean','A gesture sketch compresses movement into a few directional lines. Different orientations of the head, torso and pelvis can carry those directions through a solid character.','Set Chest turn to 30° and Head turn to −30°. Remove nod and tilt. Inspect the direction of the nose with the shoulders still angled. Add a raised arm and reassess the action.'],
 ['profile ears','Recover depth by rotating','nose ear skull','A frontal drawing hides the distance between nose tip and ear. The outer ear has a raised rim and inner folds. The visible nose combines bone, cartilage and soft tissue. The model abstracts these into a bridge, tip, wings and a few ear volumes.','Set Head turn to 0° and choose Profile. Change Nose projection, then switch to Front and change Nose breadth. Compare which adjustment alters the profile more.'],
 ['eyes gaze','A glance without a head turn','eye organic','Eyelids wrap around an eye and limit the visible iris. Here the eye is a convex graphic patch. Gaze shifts its iris and Eye opening changes the patch height. These controls can suggest attention without calculating fixation.','With the head facing front, set Gaze direction to 80%. Reduce Eye opening and inspect the visible whites. Restore the opening and turn the head in the opposite direction.'],
 ['brows mouth suspicion delight','Read an expression in layers','organic acting lips','Animators often check a facial pose as a coordinated set of features. Actions around the brows and lids change how the mouth is interpreted. This rig allows deliberate mismatches so you can test which cues matter.','Pin a welcoming expression. Flatten the mouth, then raise one brow. Compare the readings before changing gaze. Ask a second viewer what action they infer without showing the preset name.'],
 ['hair hat scarf','Primary volume and secondary movement','look effects','Look development establishes a surface treatment for cloth and hair. Technical animation can add secondary motion. This character uses solid clumps and a fixed scarf curve so the volume can be inspected without motion.','Choose Full body and Ink. Turn from Front to Profile with a long scarf tail. Rotate back and remove the tail. A motion brief would also specify wind direction, lag and collisions.'],
 ['layers courier porter','Can you account for the load?','visual fk look','A prop needs a point of attachment as well as a readable shape. The pack follows the upper body, the case follows the belt, and the hands move independently. Those parent choices determine what stays together during a turn.','Set Pack depth above 100% and choose Letter case. Turn the chest. Watch the harness rotate relative to the case, then check whether the rear volume remains clear of the arms.'],
 ['values accent','Test brightness before color','valve visual','A palette can separate shapes by hue or by relative brightness. Gray values converts each material to a neutral value before the scene lighting is applied. Ink removes both light and color differences.','Compare Pine & amber with Cream & spruce in Gray values. Watch the boundary between the jacket and trousers. Now choose Ink to find which shapes depended on material contrast.'],
 ['ranger guard','Use roles as design hypotheses','visual valve','Costume shapes can connect a character to an intended task. A brim, a flask and a shoulder shell are storytelling choices in this study. Each audience may read them differently.','Use the ranger and guard comparison, then enable Ink. If the roles blur together, restore color and swap only the headwear. Decide which single change carries the stronger cue.']
 ];
})();

// Further readings tied to the interactive studies below.
(() => {
  const g=window.guide;
  Object.assign(g.sources,{
    "contra":["The Met · Weight shift in a standing figure","https://www.metmuseum.org/art/collection/search/200558"],
    "anglePose":["Animation Mentor · Appealing poses","https://www.animationmentor.com/blog/tutorial-building-appealing-character-poses-for-animation/"],
    "foreshorten":["Proko · Drawing volume and overlap","https://www.proko.com/course-lesson/5-tricks-to-make-your-drawings-look-3d"],
    "hands":["Proko · Expressive hands","https://www.proko.com/course-lesson/how-to-draw-expressive-hands"],
    "movement":["OpenStax · Types of body movement","https://openstax.org/books/anatomy-and-physiology/pages/9-5-types-of-body-movements"],
    "acting":["Animation Mentor · Designing facial expressions","https://www.animationmentor.com/blog/how-to-get-great-expressions-and-animate-faces/"]
  });
  g.studies.push(
    ["contrapposto stride","What do the shoulders and boots reveal?","anglePose contra movement","Contrapposto is a response of the whole pose to a supporting leg. The pelvis tilt and counterlean are independent here. Separating the boots in depth is another way to break symmetry without changing the horizontal base.","Hold step depth at zero while you tilt the pelvis. Compare the belt and shoulders in Front, then add a step and inspect the stance in Profile."],
    ["foreshortening","An arm can look shorter without shrinking","foreshorten anglePose","An arm extending toward the observer overlaps its own joints. The orthographic camera keeps scale constant with depth, isolating that overlap from size changes under perspective.","Raise Forward reach with the elbow nearly straight. Orbit to the side and verify the actual arm length."],
    ["wrist-bend finger-fan thumb-sweep","Break a hand pose into separate decisions","hands movement hand","The wrist redirects the palm, spreading the fingers changes the gaps, and thumb opposition carries the thumb toward the finger pads. The glove uses simplified hinge rotations and a stylized thumb arc.","Use Hand and Ink. Hold the wrist steady, separate the fingers, then sweep the thumb. Inspect a second angle for intersections."],
    ["lid-offset crooked-smile iris-read","Which small feature carries the expression?","acting eye lips","Facial acting involves the relationship between parts of the face. The model isolates asymmetric changes to one eyelid or the mouth line, plus a separate graphic change to iris scale. A particular expression is an interpretation to test with viewers.","Set head tilt to zero. Pin the neutral version and change one control. Compare Portrait and full-body views before assigning an emotion."]
  );
})();

// Separate physical and anatomical references from artistic decisions.
// A link belongs to the family that explains what we borrowed from it.
(()=>{
 const g=window.guide;
 const art='https://www.proko.com/course-lesson/';
 Object.assign(g.sources,{
   anthropometry:['NASA · Human Integration Design Handbook, body dimensions (PDF, p. 58)','https://www.nasa.gov/wp-content/uploads/2023/03/human-integration-design-handbook-revision-1.pdf#page=58'],
   waistMeasure:['CDC · NHANES anthropometry procedures (PDF, §3.4.9)','https://wwwn.cdc.gov/nchs/data/nhanes/public/2013/manuals/2013_Anthropometry.pdf#page=54'],
   forearmArt:['Proko · The taper of the forearm',art+'how-to-draw-forearms-anatomy-for-artists/'],
   calfArt:['Proko · The two sides of the calf',art+'how-to-draw-the-calf-anatomy-for-artists/'],
   legArt:['Proko · The lower leg',art+'how-to-draw-the-lower-leg-anatomy-for-artists'],
   gestureStep:['Proko · Gesture step by step',art+'how-to-draw-gesture-step-by-step'],
   humanMotion:['Douglas College · Types of body movement','https://pressbooks.bccampus.ca/dcbiol11031109/chapter/9-5-types-of-body-movements/'],
   girdleArt:['Proko · The shoulder bones',art+'how-to-draw-the-shoulder-bones'],
   ikPole:['Blender · IK targets and pole direction','https://docs.blender.org/manual/en/dev/animation/constraints/tracking/ik_solver.html'],
   footPivot:['Autodesk · Pivot effectors and a rolling foot','https://help.autodesk.com/cloudhelp/2023/ENU/Maya-CharacterAnimation/files/GUID-61BB0C6A-A758-4B07-BFA8-5566E7F3469C.htm'],
   sculptHand:['Proko · Hand construction for sculptors',art+'the-bones-of-the-hand-for-sculptors'],
   dexterity:['IQWiG · Hand structure and grips','https://www.ncbi.nlm.nih.gov/sites/books/NBK279362/'],
   fingerJoints:['American Society for Surgery of the Hand · Finger joint locations (PDF, p. 3)','https://hande.assh.org/servlet/servlet.FileDownload?file=00P0a00000mNdsMEAS#page=3'],
   handCoord:['Physiological Reviews · Selective control of the fingers','https://journals.physiology.org/doi/10.1152/physrev.00030.2023'],
   thumbStudy:['Clinical Orthopaedics and Related Research · Thumb opposition','https://pmc.ncbi.nlm.nih.gov/articles/PMC4397810/']
 });
 const anatomy='https://elementsofmorphology.nih.gov/anatomy-';
 const paper=pmid=>'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/';
 Object.assign(g.sources,{
   norms:['Weinberg et al. · 3D landmark measurements',paper(26492185)],
   volumes:['Proko · Planes and forms of the head',art+'planes-and-forms-of-the-head/'],
   outerEar:['NIH · Anatomy of the outer ear',anatomy+'ear.shtml'],
   noseTerms:['NIH · Landmarks of the nose',anatomy+'nose.shtml'],
   eyeTerms:['NIH · Eyelid and brow landmarks',anatomy+'periorbital.shtml'],
   gazeStudy:['Todorović · How head angle changes perceived gaze',paper(16904157)],
   scleraStudy:['Kano et al. · Eye contrast and gaze visibility','https://elifesciences.org/articles/74086'],
   pupilStudy:['National Eye Institute · Iris and pupil','https://www.nei.nih.gov/eye-health-information/healthy-vision/nei-for-kids/about-eye'],
   highlight:['LearnOpenGL · Light, viewer and surface reflection','https://learnopengl.com/Lighting/Basic-Lighting'],
   browStudy:['Sadr, Jarudi & Sinha · Eyebrows and recognition',paper(12729380)],
   arkit:['Apple · Face blend shape controls','https://developer.apple.com/documentation/arkit/arfaceanchor/blendshapelocation'],
   oralTerms:['NIH · Anatomy of the lips',anatomy+'oral.shtml'],
   philtrumTerms:['NIH · Anatomy of the philtrum',anatomy+'philtrum.shtml'],
   emotionStudy:['Psychonomic Bulletin & Review · Faces and visual context, meta-analysis',paper(40180758)],
   speech:['Microsoft · Phonemes grouped by visible mouth shape','https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-speech-synthesis-viseme'],
   sounds:['Essentials of Linguistics · Consonant articulation','https://pressbooks.pub/essentialsoflinguistics/chapter/2-7-classifying-consonants/'],
   vowels:['Essentials of Linguistics · Vowel rounding','https://pressbooks.pub/essentialsoflinguistics2cl/chapter/3-5-describing-vowels/']
 });
 const blender='https://docs.blender.org/manual/en/';
 Object.assign(g.sources,{
   hairGroups:['Proko · Drawing groups of hair',art+'how-to-draw-hair/'],
   groomPaper:['Disney Animation · Hierarchical controls for art-directed hair (PDF)','https://media.disneyanimation.com/uploads/production/publication_asset/175/asset/a13-kaur.pdf'],
   hairPipeline:['Disney Animation · From hairstyle design to motion','https://disneyanimation.com/publications/disneys-hair-pipeline-crafting-hair-styles-from-design-to-motion/'],
   profileHair:['Blender · Hair curve profiles',blender+'4.4/modeling/geometry_nodes/hair/write/set_hair_curve_profile.html'],
   clumpHair:['Blender · Clumping groups of curves',blender+'3.6/modeling/geometry_nodes/hair/guides/clump_hair_curves.html'],
   curlHair:['Blender · Curl radius, frequency and phase',blender+'4.3/modeling/geometry_nodes/hair/guides/curl_hair_curves.html'],
   frizzHair:['Blender · Frizz deformation',blender+'4.5/modeling/geometry_nodes/hair/deformation/frizz_hair_curves.html'],
   braidHair:['Blender · Braid guides and frequency',blender+'3.5/modeling/geometry_nodes/hair/braid_hair_curves.html'],
   beardStudy:['Proko · Blocking a beard and moustache in a portrait','https://www.proko.com/lesson/how-to-draw-santa-claus/']
 });
 Object.assign(g.sources,{
   models:['Toon Boom · Finalizing the character sheets','https://helpcentre.toonboom.com/hc/en-ca/articles/57134612631955-Character-Design-03-Finalizing-the-character-sheets'],
   constructionSheet:['Toon Boom · Character model sheets','https://learn.toonboom.com/modules/characterdesign/topic/character-model-sheets'],
   ortho:['Blender · Orthographic and perspective cameras','https://docs.blender.org/manual/en/4.1/render/cameras.html'],
   multiView:['Three.js · Multiple camera views','https://threejs.org/manual/pages/cameras.html'],
   plumb:['Proko · Comparative measurement and plumb lines','https://www.proko.com/course-lesson/measuring-techniques/'],
   relative:['Proko · Measuring accurate proportions','https://www.proko.com/course-lesson/how-to-draw-accurate-proportions'],
   clarity:['Riot Games · Character silhouette and gameplay clarity','https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/'],
   rim:['Valve · Illustrative character shading and rim lighting (PDF, p. 5)','https://cdn.steamstatic.com/apps/valve/2007/NPAR07_IllustrativeRenderingInTeamFortress2.pdf#page=5'],
   symbol:['Apple · Differentiate without color alone','https://developer.apple.com/help/app-store-connect/manage-app-accessibility/differentiate-without-color-alone-evaluation-criteria/'],
   accessible:['Game Accessibility Guidelines · Fixed color and redundant cues','https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/']
 });
 Object.assign(g.sources,{
   materials:['Three.js · Lit and unlit materials','https://threejs.org/manual/pages/materials.html'],
   illuminate:['Disney Animation · Lighting','https://disneyanimation.com/process/lighting/']
 });
 g.studies.push(...g.investigations);
})();
