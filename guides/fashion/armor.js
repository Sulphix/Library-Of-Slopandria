// Costume plates and joint diagrams. Read shape and placement, not protection.
// Proportions, lacing and ranges of motion are illustrative.
(() => {
  'use strict';
  const {tools,series,models}=window.guide.atelier;
  const {cos,sin,PI}=Math,rad=PI/180;
  const met=(label,id)=>['The Met · '+label,'https://www.metmuseum.org/art/collection/search/'+id];
  const tower=(label,id)=>['Royal Armouries · '+label,'https://royalarmouries.org/collection/object/object-'+id];
  const vocabulary=['Royal Armouries · Armor names (PDF)','https://royalarmouries.org/sites/default/files/2023-08/FoCoG-Tudor-Home-Learning-Pack.pdf#page=4'];
  const field=tower('German field armor',17333),anime=tower('Armor with an articulated cuirass',3310);
  const primer=['The Met · Armor in medieval and Renaissance Europe','https://www.metmuseum.org/essays/the-function-of-armor-in-medieval-and-renaissance-europe'];
  const decoration=['The Met · Techniques of decoration on arms and armor','https://www.metmuseum.org/essays/techniques-of-decoration-on-arms-and-armor'];
  series({
    group:'European helmet profiles',question:'Which helmet has a slit down the face and which has an extended tail?',selector:'Headpiece',
    controls:['Crown rise/66 101/ px','Shell breadth/90 114 2/%','Surface/Polished,Silhouette'],defaults:[82,100,0],
    links:[['Royal Armouries · Bascinet and sallet','https://royalarmouries.org/objects-and-stories/stories/the-hundred-years-war-1337-1453'],
      met('Visored bascinet',21986),met('Barbute',27960),met('Sallet',21984),met('Armet and its hinged cheekpieces',24810),met('Lobster-tail burgonet',26526)],
    heading:'Identify the opening, chin and rear edge',
    evidence:'The barbute study has a T-shaped opening. The sallet extends backward. The armet closes around the chin with separate cheekpieces. The later lobster-tail burgonet has an overlapping neck guard and a nasal bar. These are selected structures from different dates and places. Even museum terms can overlap. Use the record for a particular object to check the details.',
    experiment:'Compare the profiles in silhouette first. Restore the polished view to look for visor pivots, seams under the chin and bands at the back.',
    check:'Compare front and profile at the intended viewing size. Distinguish the fixed opening from moving pieces and verify the construction against the specified object.',
    rows:[
      ['bascinet','Visored bascinet','The pointed visor stands out from the rounded head. Small fittings along the lower rim can mark where a mail curtain once hung.','Visor shapes and mountings vary. A sharp snout alone cannot identify a date or origin.','Look at the projecting visor in profile and the lower row of studs.','Give the figure a visored bascinet based on the linked object. Keep head scale. Check the visor projection, pivots and lower fittings in both views.'],
      ['barbute','Barbute','A narrow opening continues down between the cheeks. It is cut into the shell, so the profile needs no separate hinged visor.','Face openings can be T-shaped or Y-shaped. A separate moving mask changes this construction.','Trace the continuous dark T from the eyes toward the chin.','Use a tall visorless barbute with a T opening. Preserve the head proportions. Check that the fixed sides frame the face and no separate visor appears.'],
      ['sallet','Tailed sallet','An extended rear edge carries the silhouette past the nape. In this example the shorter front leaves the chin clear.','Other sallets cover more of the face or pair with a separate lower defense. Do not infer the full arrangement from the tail alone.','Look behind the neck and compare the much shorter front.','Use a tailed sallet with the indicated eye slit. Keep the brow height. Check the rear extension and exposed lower face in profile.'],
      ['armet','Armet','Hinged cheekpieces meet below the visor. That construction creates a compact outline that follows the chin.','A continuous jaw shell can look similar when closed. The separate cheek hinges are the important distinction.','Find the closing seam below the visor and the small side hinge.','Draw an armet with cheekpieces closing at the chin. Hold head scale fixed. Check separate hinges and a short visor above the join.'],
      ['lobster-tail','Lobster-tail burgonet','An extended series of overlapping plates covers the rear neck. A visor-like brim, nasal bar and cheekpieces frame the face.','This later form is distinct from a sallet with one swept metal tail. The model omits the original surface pattern.','Count the separate rear bands. Find the narrow nose bar at the front.','Show the selected lobster-tail burgonet with laminated rear plates. Preserve the head pose. Check the separate brim, nasal bar and cheekpieces.']
    ],
    render(k,s,[mode,rise,scale,dark]){
      const {head,foot,ink,gold,line,box,path,oval,paper}=k;
      const {panel,at,cap,each,metal,rivet}=tools(k);
      head(s.title,'Front and profile');
      panel(20,65,329,318,'#e1ece6');panel(370,65,330,318,'#e1ece6');
      const plate=(d,x=-95,w=190)=>path(d,dark?ink:metal(x,w),ink,2.1);
      const pin=(x,y,r=4)=>{if(!dark)rivet(x,y,r)};
      const base=()=>{
        box(-35,60,70,78,'#c7af93',10);
        oval(0,20,61,92,'#c7af93','#9f856e',1.5);
      };
      at(184,198,()=>{
        base();
        if(mode===1){
          plate(`M-71 92L-76 6Q-75 ${-rise} 0 ${-rise-9}Q75 ${-rise} 76 6L71 92H15L9 16H57V-4H-57V16H-9L-15 92Z`);
          path('M-54 -3H54V13H8L10 87H-10L-8 13H-54Z','#243844');
        }else{
          plate(`M-78 24 Q-78 ${-rise-6} 0 ${-rise-9}Q78 ${-rise-6} 78 24Z`);
          if(mode===4){
            each(()=>plate('M56 19L78 11L87 85L56 98L49 52Z',50,42));
            plate('M-93 9Q0 -8 93 9L86 24H-86Z');
            plate('M-7 -7L0 -16L7 -7V86H-7Z',-9,18);
            pin(0,11);
          }else if(mode===2){
            plate('M-79 -4Q0 3 79 -4L74 43Q0 58 -74 43Z');
            path('M-61 8Q0 16 61 8V18Q0 26 -61 18Z',ink);
          }else{
            if(mode===3)each(()=>plate('M0 104Q41 110 64 72L75 1L0 21Z',-23,109));
            plate(mode===0?'M-75 1Q0 -18 75 1L52 76L0 92L-52 76Z':'M-75 1Q0 -17 75 1L55 52L0 65L-55 52Z');
            each(()=>{
              line([[8,8],[58,6]],ink,7);
              if(!dark)for(let y=29;y<=52;y+=11)for(let x=14;x<43;x+=12)oval(x,y,2,2,ink);
              pin(65,13);
              if(mode===0)for(let i=0;i<5;i++)pin(5+i*11,85-i*3.4,2.6);
              if(mode===3)pin(63,55);
            });
          }
        }
        if(!dark)path(`M0 ${-rise-8}V-10`,null,'#f9f3d9',2);
      },scale/100,1);
      at(520,198,()=>{
        base();
        if(mode===2){
          plate(`M-83 43 Q-96 ${-rise} -1 ${-rise-9} C94 ${-rise-2} 57 25 139 71 Q30 59 -83 43Z`,-94,231);
          line([[-84,8],[-29,11]],ink,7);pin(21,8);
        }else{
          if(mode===4)for(let i=4;i>=0;i--){
            const x=42+i*7,y=20+i*19;
            plate(`M${x} ${y}h45l15 28h-53Z`,x,66);pin(x+31,y+16);
          }
          plate(`M-79 7Q-78 ${-rise-1} 0 ${-rise-9}Q83 ${-rise} 79 56L64 ${mode===0?93:64}L23 66L-7 11Z`);
          if(mode===0||mode===3){
            if(mode===3){
              plate('M46 7L42 61Q25 123 -62 93L-65 57L1 5Z');
              line([[12,15],[19,51]],ink,4);pin(16,31,5);
            }else{
              plate('M12 5H74L63 94H-42L-52 46Z');
              for(let i=0;i<7;i++)pin(-33+i*14,85,2.8);
            }
            const tip=mode===0?-136:-95;
            plate(`M-78 4L8 -2L-2 41L-47 75L${tip} 58Z`,tip,143);
            line([[-81,11],[-45,12]],ink,6);pin(1,9,6);
            if(!dark)for(let i=0;i<4;i++)oval(-38-i*9,45,2,3,ink);
          }else if(mode===1){
            plate('M-73 21L-20 8H65L64 88H-67Z');
            line([[-75,10],[-24,9]],ink,10);
          }else{
            plate('M-121 13Q-68 -12 23 5L20 16Z',-125,160);
            plate('M-94 1H-83L-90 79H-102Z',-105,28);
            plate('M-3 13L50 21L37 91L-18 83Z',-24,87);pin(19,25);
          }
        }
      },scale/100,1);
      cap('Front',184,363);cap('Profile · facing left',534,363);
      foot(['Visor and lower fittings','Fixed opening','Swept tail','Hinged cheeks','Neck bands and nasal bar'][mode],dark?'Silhouette':'Illustrative steel');
    }
  });

  // Hierarchical transforms. A rotating hand, elbow or foot inherits every
  // upstream transform. Local coordinates remain stable as the pose changes.
  models.link=(xy,length,degrees)=>[xy[0]+length*cos(degrees*rad),xy[1]+length*sin(degrees*rad)];
  function body(k,selected){
    const {line,ink,oval,path,c,gradient,gold}=k;
    const {at,rivet}=tools(k);
    function rotate(x,y,a,fn){at(x,y,()=>{c.rotate(a*rad);fn()})}
    function shell(id,d,x,y,u,v){
      const palette=id===selected?['#a8582d','#ffe4a3','#e6a349','#79411d']:['#536878','#d0d6ca','#8eaaa9','#394e61'];
      path(d,gradient(x,y,u,v,...palette),ink,1.9);
    }
    const band=(id,x,y,w,h)=>{
      shell(id,`M${x} ${y}q${w/2} 7 ${w} 0v${h}q${-w/2} 8 ${-w} 0Z`,x,y,x+w,y);
      for(const a of [x+6,x+w-6])rivet(a,y+h*.54,2.2);
    };
    return {rotate,shell,band};
  }
  series({
    group:'European armor above the waist',question:'Which plates should move when an armored character bends an elbow?',start:'couter',
    selector:'Highlight',controls:['Arm slope/20 55/°/Below the horizontal.','Elbow bend/25 82/°'],defaults:[36,63],
    links:[vocabulary,field,anime,primer,met('Missaglia workshop, mitten gauntlet',23263)],heading:'Assign every plate to the right moving part',
    evidence:'The Royal Armouries records shoulder guards, upper and lower arm defenses and an elbow piece with a fan-like plate. This costume rig uses separated rigid segments to show which part moves with which joint. Gold identifies the selected piece. It simplifies underlying straps, overlap and fit. The illustrated pose range is a drawing choice.',
    experiment:'Freeze the arm slope and increase the elbow bend. Compare the upper and lower arm plates. Then move the whole arm and see what stays with the torso.',
    check:'Compare neutral and bent poses. Track the selected plate in relation to its neighboring landmarks. Check for floating attachments and impossible intersections from a second view.',
    rows:[
      ['gorget','Gorget','A separate collar at the base of the neck bridges the space above the breastplate. Its rim gives the head a clear boundary.','A high collar can crowd the chin in a downward look. Its historical construction varied.','Watch the gold neck plates stay near the torso as the arm rises.','Give the harness a distinct gorget. Preserve head size. Verify its position above the breastplate and check clearance in a head turn.'],
      ['cuirass','Cuirass','Front and back body plates form the rigid torso assembly. Their large surface gives the arm joints a stable reference.','The front plate alone does not describe the back fastenings. This view isolates the front.','Find the large stationary chest piece below the neck.','Build a separate breastplate and backplate around the same torso. Keep the arm joints independent. Check the body shell during an arm raise.'],
      ['pauldron','Pauldron','A shoulder defense overlaps the upper arm from above. Its curved cap changes the shoulder silhouette as the arm moves.','A single fixed plate can hit the collar or lift away from the arm. Actual lames move relative to one another.','Follow the gold cap at the root of the arm.','Add an overlapping pauldron above the existing upper arm. Preserve reach. Check the collar gap and the overlapping edge in two poses.'],
      ['rerebrace','Rerebrace','The upper arm plate lies between shoulder and elbow. Anchoring it above the bend lets the forearm move separately.','Extending one rigid tube through the elbow makes bending implausible.','Bend the elbow alone. The highlighted upper section holds its angle.','Fit the upper arm with a distinct rerebrace. Keep the shoulder pivot. Check that forearm rotation leaves the upper shell in place.'],
      ['couter','Couter','The elbow piece sits between the upper and lower arm defenses. A flared wing helps the joint remain distinct in profile.','A cup that simply stretches like rubber loses the overlapping mechanical structure.','The highlighted cup follows the intersection of the two arm axes.','Center a couter on the moving elbow. Keep both arm lengths fixed. Check the wing and adjacent plate ends throughout the bend.'],
      ['vambrace','Forearm defense','A lower cannon tapers toward the wrist. Its axis changes with the forearm, independent of the upper arm.','Vambrace can also refer to the whole arm defense in some catalogs. Specify the lower section explicitly.','Track the gold taper from elbow toward the glove.','Use a tapered lower vambrace on the forearm. Keep the upper arm rigid. Verify the wrist end follows every elbow pose.','lower cannon forearm vambrace'],
      ['gauntlet','Gauntlet','An armored glove adds a distinct cuff and hand shell beyond the forearm defense. The knuckle line gives the hand direction.','The grouped fingers here cannot describe a gripping pose. Check the chosen glove type separately.','Find the cuff where the narrower forearm ends.','Place a separate gauntlet beyond the wrist. Retain the hand proportions. Verify cuff overlap and the hand silhouette in a relaxed and gripping pose.']
    ],
    render(k,s,[m,slope,bend]){
      const {head,foot,box,oval,line,ink,paper}=k;
      const {at,rivet,panel,cap}=tools(k),{rotate,shell,band}=body(k,m);
      head(s.title,'Joint diagram · selected piece in gold');
      panel(22,59,676,335,'#e1ece6');
      at(205,199,()=>{
        box(-104,-80,53,70,'#876551',10);oval(-77,-86,33,40,'#ccb096',ink,1.5);
        shell(1,'M-142 -5Q-94 -21 -78 -21L-23 -7L-5 102L-20 159H-144L-154 72Z',-154,0,-12,0);
        line([[-79,9],[-78,149]],'#294d57',2);
        for(let i=0;i<3;i++)band(0,-113-i*7,-44+i*15,71+i*14,17);
        rotate(0,0,slope,()=>{
          line([[0,0],[119,0]],ink,43);
          shell(3,'M10 -33L107 -27L107 27L10 33Z',0,-32,0,33);
          for(const x of [44,89])line([[x,-26],[x,26]],ink,1.7);
          shell(2,'M-31 15C-48 -32 -11 -62 50 -42L59 34L-6 39Z',0,-45,0,40);
          for(let x=26;x<=42;x+=8)pathArc(x);
          function pathArc(x){k.path(`M${x} -43Q${x+16} -8 ${x+7} 34`,null,ink,1.8);rivet(x+5,-30,2)}
          rotate(119,0,-bend,()=>{
            line([[0,0],[121,0]],ink,37);
            shell(5,'M12 -29L105 -18L106 18L12 29Z',0,-29,0,29);
            line([[87,-19],[87,19]],ink,2);
            shell(6,'M99 -23L125 -17L154 -18Q175 -15 171 8L128 15L99 23Z',0,-24,0,23);
            for(const x of [121,135,150,159])line([[x,-14],[x+2,12]],ink,1.8);
            rivet(113,-10,2.5);
          });
          rotate(119,0,-bend*.5,()=>{
            shell(4,'M-27 -17L0 -43L33 -24L24 25Q0 44 -26 26Z',-22,-18,23,29);
            rivet(0,0,6);line([[-12,-17],[0,-30],[12,-17]],ink,1.5);
          });
        });
      });
      cap(['Neck','Torso','Shoulder','Upper arm','Elbow','Forearm','Hand'][m],590,110,160,ink,20);
      foot('Arm slope  '+slope+'°','Elbow bend  '+bend+'°');
    }
  });

  series({
    group:'European hip and leg armor',question:'Which hanging plates move out of the way when an armored character takes a step?',start:'tasset',
    selector:'Highlight',controls:['Thigh lift/10 45/°','Knee bend/12 78/°'],defaults:[37,63],
    links:[vocabulary,field,anime,tower('Field and tilt armor',36658),met('Torso and hip defense',24660)],
    heading:'Follow the plates above and below a bend',
    evidence:'The fauld descends from the lower torso. Tassets hang below it at the upper leg. A cuisse follows the thigh, a poleyn the knee and a greave the lower leg. Surviving combinations vary. This schematic rig uses a simplified swing at the hip and knee with a level foot. It shows component ownership, not a walk cycle or a fitted harness.',
    experiment:'Increase knee bend alone. Compare the angle of the thigh with that of the shin. Increase thigh lift and check which bands stay with the torso.',
    check:'Compare neutral and stepping poses at the same scale. Identify each segment and its attachment. Verify that rigid plates keep their length and adjacent sections have room to overlap.',
    rows:[
      ['fauld','Fauld','Bands descending from the waist extend the torso defense past its narrowest point. They sit above the hanging thigh plates.','Real bands can move against each other. The rigid stack here isolates the boundary between torso and leg.','Look at the horizontal bands just above the thigh.','Add a banded fauld beneath the torso shell. Keep hip location fixed. Check that the lower edge remains distinct from the separate tasset.'],
      ['tasset','Tasset','A hanging plate or stack of plates can swing away from the torso as the thigh lifts. It overlaps the upper leg from above.','The range of hanging systems is broad. The sketch uses a single illustrative swing and omits the suspension straps.','Watch the upper flap swing over the next plate during the step.','Suspend a tasset from the existing lower torso. Preserve leg length. Check the overlap with the cuisse in neutral and lifted poses.'],
      ['cuisse','Cuisse','The cuisse follows the long axis of the thigh. It stays above the knee while the lower leg can fold back.','Length and overlap vary. A continuous rigid tube from hip to shin removes the knee break.','Bend the knee without changing the thigh angle.','Fit a separate cuisse to the same thigh. Retain the joint centers. Confirm the knee can bend without stretching the thigh shell.'],
      ['poleyn','Poleyn','A shaped knee piece bridges the two long leg defenses. A side wing makes the bend visible in profile.','A circular patch pasted onto a straight leg loses the meeting of overlapping edges in a deep bend.','Watch the gold plate at the bend between long plates.','Center the poleyn over the existing knee. Compare neutral and raised-leg poses. Check both edges remain close to the adjoining shells.'],
      ['greave','Greave','The lower-leg shell follows the shin from below the knee toward the ankle. Its taper distinguishes the calf from the narrow ankle.','A continuous boot shape can hide the separation between shin and foot protection.','Compare the taper above the foot in the two poses.','Fit a separate greave to the existing lower leg. Keep calf width. Verify the shin follows the bent knee independently of the foot shell.'],
      ['sabaton','Sabaton','Overlapping bands follow the top of the foot. They provide a smaller rhythm of joins below the long shin shell.','This drawing holds the foot level. Toe movement and ankle clearance need additional poses.','Count the short bands leading toward the toe.','Place an articulated sabaton over the shoe. Preserve foot length. Check the separate short bands above the toe and the ankle gap in a step.']
    ],
    render(k,s,[m,lift,bend]){
      const {head,foot,ink,line,oval,path}=k;
      const {at,rivet,panel,cap}=tools(k),{rotate,shell,band}=body(k,m);
      head(s.title,'Single leg in profile');
      for(const [x,a,b,label] of [[164,0,0,'Neutral'],[508,lift,bend,'Moving limb']]){
        panel(x-141,57,330,334,'#e1ece6');cap(label,x+103,82,137);
        at(x,127,()=>{
          shell(-1,'M-45 -65H29L30 -24H-42Z',-45,0,30,0);
          rotate(0,0,-a,()=>{
            line([[0,0],[0,113]],ink,46);
            shell(2,'M-36 17H35L26 98L-27 101Z',-36,0,34,0);
            line([[-30,84],[27,85]],ink,1.8);
            rotate(0,113,b,()=>{
              line([[0,0],[0,104]],ink,28);
              shell(4,'M-24 13H24Q22 64 16 101H-15C-12 68 -34 55 -24 13Z',-26,0,24,0);
              path('M7 16Q13 75 4 100',null,ink,1.6);
              rotate(0,104,a-b,()=>{
                shell(5,'M-19 -5H15L50 10Q75 11 76 25H-19Z',0,-7,0,25);
                for(const j of [9,20,31,42,53,64])line([[j,Math.min(12,-5+(j-9)*.39)],[j+7,24]],ink,1.6);
              });
            });
            rotate(0,113,b*.46,()=>{
              shell(3,'M-30 -15L6 -28Q42 -20 36 7L8 27L-30 17L-40 1Z',-33,-10,28,15);
              rivet(-15,-1,4.5);
              line([[-6,-15],[19,0],[-4,15]],ink,1.7);
            });
          });
          rotate(21,-1,-a*.95,()=>{
            for(let i=0;i<4;i++)band(1,-28+i*2,i*11,59-3*i,14);
          });
          for(let i=0;i<3;i++)band(0,-46-i*2,-41+i*12,85+5*i,16);
        });
      }
      foot('Thigh lift  '+lift+'°','Knee bend  '+bend+'°');
    }
  });

  series({
    group:'Japanese armor components',question:'Which pieces make up the skirt and rectangular shoulders of a Japanese armor display?',start:'sode',
    selector:'Component',controls:['Separate layers/0 24/ px/A small exploded view, not a change to the fit.','Lace spacing/5 11/ px','Detail scale/250 420 10/%'],defaults:[6,8,340],
    links:[met('Yoroi and its components',35911),met('Torso defense in the nishiki zutsumi nimaidō style',26573),met('Shoulder guards',22472),
      met('Menpō half mask',24168),['The Met · Art of the Samurai, armor terms (PDF)','https://resources.metmuseum.org/resources/metpublications/pdf/Art_of_the_Samurai_Japanese_Arms_and_Armor_1156_1868.pdf#page=53'],
      ['The Met · Describing a gusoku (PDF)','https://resources.metmuseum.org/resources/metpublications/pdf/Arms_and_Armor_Notable_Acquisitions_1991_2002.pdf#page=59']],
    heading:'Identify a layer before changing its shape',
    evidence:'The Met identifies a helmet, torso, hanging skirt sections and shoulder defenses in its description of yoroi. Its later armor catalogue also describes sleeves, thigh and shin elements. This composite study labels pieces from multiple records. The shapes, lacing and visible panel count are simplified. They do not reconstruct an individual historical suit.',
    experiment:'Set separation to zero and trace the sleeve behind the shoulder guard. Increase separation, then switch between the hanging skirt and the thigh guards. Follow each piece to its own upper edge.',
    check:'Choose one dated reference before combining components. Check the layer order, hanging points and bilateral placement, then verify the moving silhouette in a separate pose.',
    rows:[
      ['kabuto','Kabuto','The helmet bowl establishes the upper silhouette. A projecting brow and layered neck guard create separate edges below it.','Helmet form and ornament vary. A crest alone cannot identify the type, family or date.','Compare the rounded bowl to the bands below the brow.','Build a kabuto from a dated reference. Keep the existing head proportions. Verify the bowl, brow and separate neck guard in front and profile.'],
      ['menpo','Menpō half mask','A lower-face mask outlines the nose, cheeks and chin while leaving the eye area separate below the helmet.','Face defenses vary in coverage. A full face mask is a different construction from this half-mask example.','Find the eye gap between the gold mask and the brim.','Fit a separate menpō over the lower face. Preserve the helmet. Check the eye opening and the independent mask silhouette as the head turns.'],
      ['do-cuirass','Dō torso defense','A rigid trunk section organizes the layered guards around it. The linked example uses broad plates beneath its covering.','Rows of visible cords do not establish how the shell beneath was built. Different dō use different structures.','Track the broad chest area between shoulders and waist.','Set the torso width from the selected dō reference. Maintain the arm openings. Check the upper guard overlap and lower suspension line.'],
      ['sode','Sode shoulder guards','Separate hanging panels project beyond the upper arms. Their layered construction creates broad rectangular shoulders.','Actual size, outline and mounting depend on the ensemble. The panel should not look fused to the sleeve.','Compare the shoulder panel to the narrow sleeve underneath.','Add separate sode to the referenced armor. Keep the upper arm width fixed. Inspect their upper attachment and the overlap above each sleeve.'],
      ['kote','Kote armored sleeves','Arm defenses mounted on cloth make a continuous sleeve with local hard sections. The fabric links the pieces through the bend.','A rigid tube erases that textile foundation. Chain and plate layouts differ between surviving sleeves.','Find the dark backing between the highlighted forearm strips.','Place narrow arm elements on an underlying kote sleeve. Retain the elbow pivot. Verify the visible backing and wrist transition.'],
      ['kusazuri','Kusazuri skirt sections','Separate pendant panels along the lower edge of the torso create a segmented skirt. The gaps leave each section visually independent.','The panel count here is schematic. The thigh guards under the skirt are separate pieces.','Compare the highlighted panels hanging from the belt with the layer behind.','Hang separate kusazuri from the lower dō using the reference panel count. Preserve thigh positions. Check the gaps when the legs separate.'],
      ['haidate','Haidate thigh guards','Paired defenses over the thighs sit beneath the hanging panels. Smaller elements repeat across a textile support.','Treating these guards as a second row of skirt plates loses their relation to each thigh.','Separate the layers to reveal a pair below the segmented skirt.','Place paired haidate over the thighs under the skirt. Retain the leg stance. Check their individual boundaries and the underlying cloth.'],
      ['suneate','Suneate shin guards','Vertical defenses run down the lower legs. Their long rhythm contrasts with the shorter horizontal rows above.','A set of identical strips is only one possible arrangement. Check the chosen shin and knee construction.','Trace one highlighted line from below the knee to the ankle.','Add suneate on the lower legs using a dated reference. Keep the ankle position. Check the vertical elements and the gap above the footwear.']
    ],
    render(k,s,[mode,gap,pitch,percent]){
      const {head,foot,ink,gold,paper,line,path,oval,box,c,gradient}=k;
      const {at,each,cap,panel,textile,rivet}=tools(k);
      const active=i=>i===mode?'#ffcd72':'#273b48';
      const edges=i=>i===mode?'#f7d8a2':'#486678';
      const lace=i=>i===mode?'#914c21':'#d18b53';
      function slats(id,x,y,w,n,step,taper){
        for(let i=0;i<n;i++){
          const W=w+taper*i,Y=y+step*i;
          box(x-W/2,Y,W,step+1,i%2?edges(id):active(id),1,ink,.9);
          for(let t=x-W*.5+3;t<x+W*.5-1;t+=pitch)
            line([[t,Y+1],[t+1,Y+step*.67]],lace(id),1.5);
        }
      }
      const show=()=>{
        // A neutral display stand remains visible when the components separate.
        box(-9,33,18,123,'#91775e',3);box(-43,60,86,9,'#91775e',2);
        each(()=>{
          line([[20,146],[31,267]],'#454353',23);
          box(16,261,40,15,ink,6);
          at(31+gap*.36,212,()=>{
            box(-18,1,36,49,'#433743',3,ink);
            for(let x=-13;x<=13;x+=6.5)box(x-2,2,4,43,active(7),1,ink,.6);
            for(let y=8;y<45;y+=25)box(-17,y,34,3,lace(7));
          });
          at(26+gap*.65,150+gap*.13,()=>{
            box(-19,-8,39,62,'#58404e',2,ink);
            for(let y=8;y<49;y+=9)for(let x=-15;x<16;x+=8)
              box(x,y,7,8,active(6),1,ink,.6);
          });
          at(44+gap*.76,66,()=>{
            c.rotate(-.25);
            box(-12,0,29,100,'#804442',6,ink);
            slats(4,2,12,24,4,6,0);
            for(const x of [-7,1,9])box(x-3,41,6,40,active(4),2,ink,.8);
            box(-9,85,21,15,active(4),3,ink);
          });
        });
        const chest='M-34 60L-16 51Q0 68 16 51L34 60L42 90L34 123H-34L-42 90Z';
        path(chest,mode===2?textile(-42,84,3):textile(-42,84,2),ink,1.3);
        path('M-34 65Q0 83 34 65',null,lace(2),3.3);
        for(let y=83;y<116;y+=9)line([[-35,y],[35,y]],edges(2),2);
        box(-39,115,78,10,'#954b35',2,ink);
        for(let j=-2;j<=2;j++)at(j*(17+gap*.34),127-gap*.6,()=>{
          c.rotate(-j*.14);slats(5,0,0,15,5,7,1.1);
        });
        each(()=>at(52+gap*1.6,58,()=>{
          c.rotate(-.24);
          slats(3,0,0,33,6,7,1);
          box(-19,-5,38,7,active(3),2,ink,.9);
          rivet(0,-2,2);
        }));
        oval(0,37,18,23,'#a68663',ink);
        each(()=>oval(7,33,4,1.7,ink));
        at(0,gap*.38,()=>{
          path('M-17 36L-6 39L0 33L6 39L17 36L13 49Q0 59 -13 49Z',active(1),ink);
          line([[-9,45],[8,45]],ink,1.3);
          path('M-3 40L0 37L3 40',null,lace(1),1.5);
        });
        at(0,-gap*.55,()=>{
          each(()=>at(24,22,()=>{c.rotate(-.2);slats(0,0,0,8,4,6,2.4)}));
          path('M-26 24Q-24 -14 0 -12Q24 -14 26 24Z',active(0),ink,1.6);
          each(()=>{
            for(let j=1;j<=3;j++)path(`M0 -12Q${j*7} -1 ${j*7} 23`,null,lace(0),1.2);
          });
          box(-28,21,56,6,edges(0),1,ink);
        });
      };
      const [x,y]=[[0,14-gap*.55],[0,41+gap*.38],[0,88],[58+gap*1.6,76],[58+gap*.76,127],
        [0,145-gap*.6],[26+gap*.65,183],[31+gap*.36,237]][mode];
      head(s.title,'Composite study · selected area in gold');
      panel(24,62,325,332,'#d7e4dc');panel(365,62,330,332,'#eae2d4');
      at(188,100,show);
      c.save();box(379,77,302,255,'#cec6b6',6);c.clip();const q=percent/100;at(530-x*q,205-y*q,show,q);c.restore();
      cap(['Bowl and neck guard','Lower face','Chest','Suspended panel','Arm','Hanging skirt','Thigh','Shin'][mode],530,369,285);
      foot(gap?'Illustrative separation  '+gap+' px':'Assembled view','Detail  '+q.toFixed(1)+'×');
    }
  });

  series({
    group:'Armor below a textile face',question:'Does a studded coat have metal underneath?',selector:'Construction',
    controls:['Panel size/36 66 2/ px','Opening/8 90 2/%/Amount of outer fabric cut away in the drawing.'],defaults:[48,42],
    links:[met('Italian brigandine',23080),['Royal Armouries · Jacket with sewn plates','https://royalarmouries.org/objects-and-stories/up-close-online-exhibition/jack-of-plate'],
      met('Korean fabric armor',24009),['The Met · European armor decoration','https://www.metmuseum.org/essays/the-decoration-of-european-armor']],
    heading:'A surface clue needs a section',
    evidence:'The Met identifies metal plates secured with rivets in a brigandine. Royal Armouries describes small plates sewn between cloth in a jack of plate. The Korean textile example uses many stacked fabric layers held with stitching. The cutaways exaggerate edge spacing and reduce the number of layers. These are costume references only.',
    experiment:'Reduce the opening to inspect the outside, then reveal a larger patch. Compare rivet heads, sewing thread and stacked cloth. Which finishes could be confused at a distance?',
    check:'Compare exterior, interior and section against the specific collection record. Verify visible fasteners correspond to the intended hidden layer. Keep this a visual costume study.',
    rows:[
      ['brigandine','Brigandine','Small plates attached beneath a textile can leave bright rivet groups on an otherwise continuous surface.','Studs can also be decorative. A row of dots is insufficient evidence of the construction underneath.','Open the cutaway and follow a pair of rivets to the plate below.','Illustrate a brigandine with a textile exterior. Preserve panel dimensions. Match the rivet groups to the underlying plate layout in a costume cutaway.'],
      ['jack-of-plate','Jack of plate','Thread holds small plates between fabric layers. That makes a stitched exterior distinct from an exposed grid of metal scales.','The historic example has undergone conservation. Use the collection description to separate original construction from later support.','Follow one crossing thread into the cutaway.','Draw a jack of plate as a costume study. Keep the outer cloth visible. Show the sewn plate layer in section and verify the exterior carries thread marks.'],
      ['layered-armor','Layered fabric armor','Stacked cloth layers create depth without rows of metal plates. The edge shows the stack most clearly.','One historic example cannot identify the makeup of any padded-looking costume. The layer count here is deliberately reduced.','Read the parallel edges in section and the repeated stitching above.','Reference the linked Korean fabric armor for a layered cloth illustration. Preserve the silhouette. Inspect a turned edge for several distinct fabric layers.']
    ],
    render(k,s,[m,n,pct]){
      const {head,foot,ink,box,line,path,c,paper,gold,teal}=k;
      const {panel,at,rivet,cap,stitch,textile,metal}=tools(k);
      head(s.title,'Illustrative cutaway');
      panel(445,63,255,325,ink);
      c.save();box(20,63,407,325,'#735541',8);c.clip();
      const cut=427-407*pct/100;
      if(m===2)for(let i=6;i>=0;i--)box(22+i*5,65+i*5,364,270,i%2?'#c3a86f':'#e7d4a9',3,ink);
      const grid=fn=>{
        for(let j=0;j<364/n;j++)for(let i=0;i<450/n;i++)at(20+i*n,63+j*n,fn);
      };
      if(m!==2)grid(()=>box(2,1,n-3,n-3,metal(0,n),4,ink,1.4));
      box(20,63,cut-20,325,textile(20,407,4));
      line([[cut,63],[cut,389]],paper,3);
      grid(()=>{
        if(!m)for(const x of [.28,.72])rivet(n*x,n*.25,3.8);
        else if(m===1){
          line([[2,2],[n-2,n-2]],gold,2.4);line([[2,n-2],[n-2,2]],gold,2.4);
          box(n*.5-2,n*.5-2,4,4,ink);
        }else stitch([[0,0],[n,n],[0,n],[n,0]],'#694034',1.8);
      });
      c.restore();
      cap('Section',574,120,190,paper,19);
      at(480,207,()=>{
        box(-5,-28,194,14,'#ac657a',1);
        if(m===2)for(let i=0;i<6;i++)box(-5,-14+11*i,194,9,i%2?'#c3a86f':'#e7d4a9',1);
        else for(let j=0;j<3;j++)box(j*63,-7,61,24,metal(j*63,62),2);
        box(-5,54,194,13,'#986746');
        if(!m)for(let i=0;i<3;i++){box(28+i*63,-26,5,52,gold);rivet(30+i*63,-29,6)}
        else for(let i=0;i<3;i++)path(`M${i*63} -33h56v104h-56Z`,null,gold,2.5);
      });
      cap(['Rivet heads','Stitched cover','Several cloth layers'][m],574,343,236,paper,17);
      foot('Outer face on the left',pct+'% uncovered');
    }
  });

  // Orthographic line study. Sample each surface, then shade from its slope.
  // Section profiles are exaggerated so that a coating and an insert read apart.
  models.relief=(mode,u)=>{
    if(Math.abs(u)>1)return {top:0,join:0};
    const round=(1+Math.cos(u*PI))/2;
    if(mode===0)return {top:round,join:0};
    if(mode===1)return {top:Math.abs(u)-1,join:0};
    return mode===2?{top:0,join:-.8}:{top:.09,join:0};
  };
  series({
    group:'Decorated metal surfaces',question:'How can I tell if a gold line sits on top of a plate or fills a groove?',start:'armor-inlay',
    selector:'Surface',controls:['Band width/12 34/ px','Light direction/-65 65 5/°/From the left through overhead to the right.'],defaults:[24,-35],
    links:[decoration,['The Met · The decoration of European armor','https://www.metmuseum.org/essays/the-decoration-of-european-armor'],
      ['The Met · Fashion in European armor','https://www.metmuseum.org/essays/fashion-in-european-armor']],
    heading:'A similar mark can have opposite depth',
    evidence:'The Met distinguishes relief raised from a sheet, lines cut into the surface, inserted materials and applied gold. This swatch models the section and a single moving light. Changing light should swap the bright side on a raised or incised ridge. The insert and coating differ mainly in section. Depth is exaggerated for reading and does not specify manufacture.',
    experiment:'Match band width. Move the light across an embossed ridge and an engraved groove. Compare the direction of their bright edges. Then inspect both gold sections.',
    check:'Use the same motif and viewing angle. Compare light from both sides, then inspect an edge or section to distinguish geometry from surface color.',
    rows:[
      ['armor-embossing','Embossed relief','A raised form catches the light on the side facing it. The sheet can carry both the relief and a corresponding hollow behind.','A bright stripe painted on the metal will not change sides as the light moves.','Look at the crest above the section and the dip on the underside.','Make the armor motif stand proud in embossed relief. Keep the pattern and base color. Verify that the bright edge changes sides as the light crosses.'],
      ['armor-engraving','Engraved line','An incised line dips below the surface. Its two sides face opposite directions to those of a raised ridge.','Thin cuts can disappear when the object shrinks on screen. Check the target scale.','Follow the V in the enlarged section and compare the bright side to a raised band.','Give the plate a recessed engraving. Retain the motif and steel color. Verify that the section dips inward and the lit side reverses with light direction.'],
      ['armor-inlay','Metal inlay','A contrasting material occupies a recess. The surface can remain nearly flush while the design stays distinct by color.','A front view alone may resemble gilding. The recess is easier to distinguish at a worn edge or in section.','Find the depth of the gold insert below the plate surface.','Use a flush contrasting inlay on the same armor pattern. Preserve the surrounding plate. Check the section for an inserted band below the surface.'],
      ['armor-gilding','Gilded band','A thin surface layer changes the reflected color while following the plate beneath. It needs no deep insert.','The drawing exaggerates layer thickness. Gold color alone cannot establish that an object is gilded.','Compare the thin line over the section with the deeper inlay.','Apply a gilded surface band to the original plate. Preserve the underlying shape. Confirm no channel is visible beneath the surface in section.']
    ],
    render(k,s,[mode,width,light]){
      const {head,foot,ink,gold,line,box,c,path,oval,paper}=k;
      const {panel,cap,at,rivet}=tools(k);
      const angle=light*rad;
      head(s.title,'Synthetic highlights and section');
      const surface=(x)=>models.relief(mode,(((x+30)%60)-30)/(width*.5)).top*10;
      panel(23,61,379,328,ink);
      c.save();
      const p=new Path2D('M46 96L142 77Q214 156 284 77L379 96L367 289L215 371L58 289Z');
      c.clip(p);
      for(let x=0;x<410;x++){
        const slope=surface(x+.5)-surface(x-.5)+(x-210)/560;
        const u=Math.atan(slope);
        const luminance=.32+.42*Math.max(0,cos(angle+u))+.25*Math.max(0,cos(angle/2+u))**22;
        const isGold=mode>1&&Math.abs(((x+30)%60)-30)<=width*.5;
        const rgb=(isGold?[255,185,75]:[218,237,240]).map(i=>Math.round(i*luminance));
        box(x,62,1.15,320,'rgb('+rgb.join(',')+')');
      }
      c.restore();c.lineWidth=2;c.strokeStyle=ink;c.stroke(p);
      for(const x of [65,358])for(const y of [114,157,200,243,278])rivet(x,y,4);
      panel(416,61,280,328);cap('Enlarged section',556,101);
      at(556,217,()=>{
        const top=[],underside=[],insert=[],scale=2.5;
        for(let x=-113;x<=113;x++){
          const {top:t,join:j}=models.relief(mode,x/(width*scale));
          top.push([x,-t*45]);underside.unshift([x,68-(mode===0?t:0)*45]);
          if(mode>1&&Math.abs(x)<=width*scale)insert.push([x,-j*45]);
        }
        line([...top,...underside,top[0]],ink,1.6,'#a6babb');
        if(insert.length){
          const a=insert[0][0],b=insert.at(-1)[0],y=mode===2?0:-4;
          line([[a,y],...insert,[b,y],[a,y]],'#9a6527',1.8,gold);
        }
        const x=sin(angle)*93,y=-72-cos(angle)*33;
        oval(x,y,11,11,gold,'#a9662a');line([[x*.8,y+12],[0,-55]],'#a9662a',2);
        cap(['Raised','Recessed','Flush insert','Thin coating'][mode],0,129,244);
      });
      foot('Light  '+light+'°','Band width  '+width+' px');
    }
  });
})();
