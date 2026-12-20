// Original comparative furniture sketches. Each row repeats one adjustable
// design in front, rotating and side views, using the same real room camera.
(()=>{
'use strict';
const g=window.guide,{series,control,choice,models,metres}=g.room;
const met='https://www.metmuseum.org/art/collection/search/';
const moma='https://www.moma.org/collection/works/';
const cw='https://emuseum.colonialwilliamsburg.org/objects/';
Object.assign(g.sources,{
 yokeBack:['The Met · Late Ming to early Qing yokeback armchair',met+'39493'],
 roundArm:['Philadelphia Museum of Art · Round-back armchair','https://www.philamuseum.org/objects/66500'],
 wingChair:['The Met · American klismos revival',met+'1652'],
 queenChair:['The Met · Queen Anne and Chippendale styles','https://www.metmuseum.org/essays/american-furniture-1730-1790-queen-anne-and-chippendale-styles'],
 frenchSeat:['The Met · French seat furniture in the eighteenth century','https://www.metmuseum.org/essays/french-furniture-in-the-eighteenth-century-seat-furniture'],
 chippendale:['The Met · A side chair after Chippendale',met+'837980'],
 windsorBow:['Colonial Williamsburg · Bow-back Windsor',cw+'47215/side-chair-bowback-windsor'],
 windsorFan:['Colonial Williamsburg · Fan-back Windsor',cw+'33311/side-chair-fanback-windsor-one-of-pair'],
 windsorArm:['Colonial Williamsburg · Windsor armchair construction',cw+'15080/windsor-armchair'],
 bentBeech:['Thonet · Bending solid wood','https://www.thonet.de/en/services/materials/bentwood'],
 bentwoodCafe:['MoMA · Michael Thonet, Chair No. 14',moma+'110615'],
 glasgowChair:['MoMA · Charles Rennie Mackintosh, side chair',moma+'2293'],
 planeChair:['MoMA · Gerrit Rietveld, Red Blue Chair',moma+'4044'],
 steelLoop:['Thonet · Breuer and steel tubing','https://www.thonet.de/en/magazine/history-brand/detail/marcel-breuer-and-thonet'],
 shellChair:['MoMA · Charles and Ray Eames, plywood chair','https://www.moma.org/momaorg/shared/flattened_pages/moma_learning/charles-eames-and-ray-eames-side-chair-model-dcw-1946/'],
 stoolThree:['Artek · Stool 60','https://www.artek.fi/en/products/stool-60'],
 stoolFour:['Artek · Stool E60','https://www.artek.fi/en/products/stool-e60'],
 lLeg:['Artek · The bent L-leg (PDF)','https://www.artek.fi/downloads/Artek_Stool_60_E60.pdf#page=2']
});
const sides=[-1,1];
function chair(r,o,style,x,a){
 const {box,bar,cyl,put,ball,round,cube,wood,grain,metal,shine,ink,A,B,C,D}=r;
 const c=Math.cos(a),s=Math.sin(a),w=o.chairWidth/2,d=o.chairDepth/2;
 const crest={glasgow:1.55,klismos:.92,ply:.98,roundArm:1,straight:1.12}[style]??1;
 const H=y=>y<=.46?y:.46+(y-.46)*crest*o.high/.55;
 const p=(u,y,v)=>[x+w*u*c+d*v*s,H(y),d*v*c-w*u*s];
 const edge=(u,v,radius=.02,color=wood,m=grain,G=r.rod)=>bar(color,...p(...u),...p(...v),radius,m,G);
 function curve(f,n=14,radius=.021,color=wood,m=grain){
  let q=f(0);
  for(let i=1;i<=n;i++){
    const t=f(i/n);
    edge(q,t,radius,color,m);q=t;
  }
 }
 function block(u,y,v,width,h,depth,col=wood,m=grain,shape=cube,rx=0){
  put(shape,m,col,...p(u,y,v),width*w,H(y+h/2)-H(y-h/2),depth*d,a,rx);
 }
 function oval(u,y,v,width,h,depth,col=wood,m=grain){
  put(ball,m,col,...p(u,y,v),width*w,(H(y+h)-H(y-h))/2,depth*d,a);
 }
 function flatSeat(lift=.436){
   block(0,lift-.054,0,2,.084,2);
   block(0,lift+.009,0,1.96,.07,1.97,A,r.fabric,round);
 }
 // Concave crest boards are assembled along an arc. Screen direction remains
 // independent of shape, so the profile can turn while two references stay fixed.
 function rail(y,v,span,wrap,h,col=wood,m=grain){
   for(let j=0;j<20;j++){
     const x0=span*(j*.1-1),x1=span*((j+1)*.1-1),z0=v+wrap*x0*x0,z1=v+wrap*x1*x1;
     const dx=w*(x1-x0),dz=d*(z1-z0);
     box(col,...p((x0+x1)/2,y,(z0+z1)/2),Math.hypot(dx,dz)+.002,H(y+h/2)-H(y-h/2),.033,m,a-Math.atan2(dz,dx));
   }
 }
 function cabriole(t,u,v){
   return [u*(.84-.127*Math.sin(t*2*Math.PI)+.08*t),.022+t*.365,v*(.943-.16*Math.sin(t*2*Math.PI))];
 }
 function legs(kind){
   for(const u of sides)for(const v of sides){
    if(kind==='cabriole'){
     curve(t=>cabriole(t,u,v),17,.024);
     oval(...cabriole(0,u,v),.133,.022,.146);
     oval(...cabriole(.81,u,v),.123,.042,.131);
    }else if(kind==='saber'){
     curve(t=>[u*.85,.016+.411*t,v*(1.55-.76*Math.sin(t*Math.PI*.5))],13,.022);
    }else{
     const splay=kind==='splay'?1.09:.86;
     edge([u*splay,0,v*splay],[u*.79,.42,v*.82],kind==='plain'?.04:.021,wood,grain,kind==='plain'?cube:r.rod);
    }
   }
 }
 r.ao(x,.014,0,w*3.1,d*3.2,a);
 if(style==='roundArm'||style==='yoke'){
    flatSeat();legs('plain');
    const bow=(side,t)=>[side*(1.04*Math.sin(t*Math.PI*.76)),1.007-.29*t*t,-1.035*Math.cos(t*Math.PI*.76)];
    for(const u of sides){
      edge([u*.84,.168,-.84],[u*.84,.168,.84],.025);
      edge([u*.82,.42,-.8],style==='yoke'?[u*.82,.944,-.93]:bow(u,.36),.022);
      edge([u*.9,.45,.69],style==='yoke'?[u*.94,.739,.73]:bow(u,.97),.023);
      if(style==='yoke')curve(t=>[u*(.95-.13*t),.739+.045*t*t,.84-1.77*t],16);
    }
    edge([-.84,.116,.84],[.84,.116,.84],.03);
    block(0,.727,-.954,.48,.565,.163,wood,grain,round,-.073);
    if(style==='yoke'){
     curve(t=>[(t-.5)*2.65,.967+.045*Math.cos(t*4*Math.PI),-.93],24,.03);
    }else{
     for(const side of sides)curve(t=>bow(side,t),24,.026);
    }
 }else if(style==='klismos'){
    flatSeat();legs('saber');
    for(const side of sides)curve(t=>[side*.85,.4+.53*t,-.8-.64*t*t]);
    rail(.925,-1.63,1.13,.26,.164);
 }else if(['queen','pierced','scroll'].includes(style)){
    const gilt=style==='scroll',square=style==='pierced';
    flatSeat();legs(square?'plain':'cabriole');
    for(const side of sides){
      if(!gilt)curve(t=>[side*(square?.884+.155*t**5:.875-.16*Math.sin(t*Math.PI)),.422+.53*t,-.84-.225*t+.09*Math.sin(t*2*Math.PI)]);
      else edge([side*.81,.416,-.822],[side*.79,.58,-.904],.024);
      if(gilt){
        curve(t=>[side*(.932+.147*Math.sin(t*Math.PI)),.664+.062*t,.73-1.62*t],14,.027,metal,shine);
        curve(t=>[side*.931,.463+.212*t,.72-.181*Math.sin(t*2*Math.PI)],14,.024,metal,shine);
      }
    }
    if(gilt){
      oval(0,.732,-.964,.946,.311,.177,A,r.fabric);
      curve(t=>[.93*Math.sin(2*Math.PI*t),.732+.31*Math.cos(2*Math.PI*t),-.906],38,.025,metal,shine);
      for(const s of sides)oval(s*.14,1.048,-.92,.166,.035,.111,metal,shine);
    }else{
      curve(t=>[(t-.5)*(square?2.16:1.706),.954+.03*Math.sin(t*Math.PI*3),-1.064],20,.025);
      if(square){
       for(const side of sides)for(const phase of [0,Math.PI])
         curve(t=>[side*(.32+.17*Math.sin(2*Math.PI*t+phase)),.46+.5*t,-.87-.2*t],19,.017);
       block(0,.7,-.966,.101,.5,.093);
      }else{
       for(let j=0;j<24;j++){
         const t=(j+.5)/24;
         block(0,.46+.488*t,-.857-.197*t,.295+.35*Math.sin(1.33*Math.PI*t+.35)**2,.023,.106);
       }
      }
    }
 }else if(['bow','fan','windsor'].includes(style)){
    block(0,.434,0,2.1,.078,2,wood,grain,round);
    legs('splay');
    for(const side of sides)edge([side*.94,.178,-.975],[side*.94,.178,.975],.018);
    edge([-.94,.18,0],[.94,.18,0],.021);
    if(style==='bow'){
     curve(t=>[-.97*Math.cos(t*Math.PI),.449+.55*Math.sin(t*Math.PI),-.778-.33*Math.sin(t*Math.PI)],28,.026);
     for(let i=-3;i<=3;i++){
       const u=i*.221,v=Math.sqrt(1-(u/.97)**2);
       edge([u,.445,-.82],[u,.449+.55*v,-.778-.33*v],.012);
     }
    }else{
     for(let i=-4;i<=4;i++)edge([i*.18,.449,-.83],[i*(style==='fan'?.275:.208),.974,-1.14],.012);
     rail(.958,-1.16,style==='fan'?1.27:.984,.035,.09);
     if(style==='windsor'){
       for(const s of sides){
         curve(t=>[s*1.014*Math.sin(t*Math.PI*.78),.675,-.99*Math.cos(t*Math.PI*.78)],19,.024);
         edge([s*.853,.458,.64],[s*.855,.676,.58],.026);
       }
     }
    }
 }else if(style==='cafe'){
    for(const u of sides)for(const v of sides)edge([.85*u,.008,.85*v],[.625*u,.426,.625*v],.023);
    block(0,.414,0,1,.071,1,wood,grain,r.rod);
    block(0,.451,0,.852,.011,.852,D,r.fabric,r.rod);
    for(const proj of [1,.658])
     curve(t=>[-.685*proj*Math.cos(t*Math.PI),.418+.563*proj*Math.sin(t*Math.PI),-.673-.445*proj*Math.sin(t*Math.PI)],30,.022);
    curve(t=>[1.04*Math.cos(2*Math.PI*t),.212,1.04*Math.sin(2*Math.PI*t)],28,.017);
 }else if(style==='glasgow'){
    flatSeat();legs('plain');
    for(const s of sides){
      block(s*.856,.675,-.884,.147,.611,.13);
      edge([s*.826,.165,-.852],[s*.826,.165,.852],.025,wood,grain,cube);
    }
    for(let i=-2;i<=2;i++)block(i*.238,.666,-.88,.066,.552,.08);
    oval(0,.977,-.877,1.24,.081,.078);
 }else if(style==='planes'){
    for(const s of sides){
      for(const t of sides)block(.76*s,.299,.66*t,.145,.598,.144,ink);
      block(.76*s,.602,0,.275,.048,2.29,ink);
      block(0,.371,.689*s,2.26,.041,.14,ink);
      for(const u of sides)block(u*1.13,.371,.689*s,.021,.039,.14,C);
    }
    block(0,.439,.018,1.91,.039,2.203,A,r.base,cube,-.166);
    block(0,.715,-1.045,1.49,.674,.132,B,r.base,cube,-.365);
 }else if(style==='cantilever'){
    const steel=0x9ca7a7;
    for(const u of sides){
      const pts=[[u*.876,.022,-.94],[u*.876,.022,.84],[u*.876,.088,.972],[u*.876,.35,.972],[u*.876,.40,.82],[u*.876,.40,-.86],[u*.876,.47,-.96],[u*.876,.936,-1.217]];
      for(let j=1;j<pts.length;j++)edge(pts[j-1],pts[j],.023,steel,shine);
    }
    edge([-.876,.022,-.94],[.876,.022,-.94],.023,steel,shine);
    block(0,.458,0,2,.074,2,wood);
    block(0,.498,0,1.76,.014,1.73,D,r.fabric);
    block(0,.813,-1.138,2,.273,.13);
    block(0,.813,-1.057,1.703,.215,.03,D,r.fabric);
 }else if(style==='ply'){
    legs('splay');
    for(let i=0;i<20;i++){
      const u=(i-9.5)/10;
      block(u,.413+.039*u*u,0,.11,.041,1.97-.28*Math.abs(u)**4,wood);
    }
    for(const s of [-1,1])block(s*.372,.536,-1.009,.122,.412,.153,ink,grain,cube,-.16);
    rail(.813,-1.136,1.08,.246,.38,wood);
 }
}
function gallery(styles,group,question,refs,note,test,rows,pair,defaults={}){
 series({
   group,question,selector:'Chair study',refs,note,test,rows,pair,autoDetail:true,
   controls:{
     chairWidth:control('Seat reference width',.42,.72,.56,.02),
     chairDepth:control('Seat reference depth',.42,.68,.52,.02),
     high:control('Back proportion',.4,.75,.55,.01,' m','A reference rise for comparing the different silhouettes. Each back uses its own profile.'),
     spin:control('Middle chair turn',-110,110,-35,5,'°')
   },more:'wood palette paint floor light sun fill',defaults:{wood:1,palette:2,paint:0,floor:2,pitch:.4,...defaults},
   draw(r,o){
    const type=styles[o.mode];
    for(const [x,a] of [[-1.03,0],[0,o.spin*Math.PI/180],[1.03,-Math.PI/2]])chair(r,o,type,x,a);
    return {text:'Front · adjustable '+o.spin+'° · side profile',detail:[.08,.254,2.93,0,.696,0]};
   }
 });
}
gallery(['roundArm','yoke'],'Chinese armchairs',
 'Does the back rail turn the corner into the armrest?',
 'roundArm yokeBack',
 'The Philadelphia Museum describes a Ming round-back chair with a crest built from several joined pieces. The Met’s late Ming to early Qing yokeback provides a different profile. These original sketches isolate how the rails meet. They omit the fine joinery, specific woods and social context of each object.',
 'Turn the center chair halfway toward the side. Try to follow one uninterrupted line from the left arm to the right. Then locate the upright splat and the endpoints of the upper rail.',
 [
  ['horseshoe-back','Horseshoe-back armchair','Round back',
    'The upper rail sweeps around the sitter and descends into both arms. One large curve joins three sides of the chair.',
    'Look down from Plan, then follow the crest through the turns in Detail.',
    'The smooth silhouette conceals the joins. A continuous-looking rail need not be a single bent piece.',
    'Give the upper rail a horseshoe sweep into the arms. Preserve the squared seat frame and show the rear splat separately.',
    'Check continuity in plan and the downward transition to the arm supports in profile.'],
  ['yokeback','Yokeback armchair','Yoke back',
    'A shaped crest projects beyond two uprights while lower rails form separate arms. The extended tips widen the top silhouette.',
    'Look for daylight between the side rail and the overhanging crest.',
    'Some yokeback chairs have different rail ends or lack arms. This is one comparative example.',
    'Give the chair a shallow yoke crest with projecting ends. Preserve the seat footprint and keep the arms lower.',
    'Compare the endpoints with both rear uprights in elevation and trace the independent arm rails in profile.']
 ],[[0,1,'Does the crest become the arms?','Look at the gap between each arm and the upper rail.']],{wood:3,palette:5});
gallery(['bow','fan','windsor'],'Windsor construction',
 'What closes the top of a spindle back?',
 'windsorBow windsorFan windsorArm',
 'Colonial Williamsburg describes a family of chairs in which legs and back members enter a shaped solid seat. A bent bow wraps over the spindles. A separate crest caps a fan. The armchair variant adds a rail partway up the back. These simplified examples omit joint details and the exact spindle patterns of the collection.',
 'Keep the seat reference fixed. Change the back proportion. Find the ends of the surrounding bow and compare them with the horizontal crest and the arm rail.',
 [
  ['bow-windsor','Bow-back Windsor','Bow back',
   'A bent outer hoop runs from seat to seat. The spindles change length as they meet its arch.',
   'Look at the height of the last spindle relative to the center one.',
   'The outer arch needs material suited to the bend. This illustration does not model bending or wedged joints.',
   'Join slender vertical sticks to a bowed crest that ends in the seat. Preserve visible gaps between spindles.',
   'In elevation verify that outer spindles are shorter and all tops meet the same curved rail.'],
  ['fan-windsor','Fan-back Windsor','Fan back',
   'Spindles spread outward between a narrow seat and a wider top rail. The empty spaces also widen toward the top.',
   'Compare the outermost two spindles with the nearly vertical middle one.',
   'The projecting rail ends can protrude past an adjacent chair even if the seat footprints fit.',
   'Flare a series of back spindles toward a wider crest. Preserve the timber seat and splayed supports.',
   'Check the relative widths at the seat and crest, then inspect the space between neighboring chairs.'],
  ['windsor-armrail','Windsor arm rail','Arm rail',
   'A second curved rail halfway up the spindles adds lateral support and a distinct horizontal band around the seat.',
   'Turn the middle chair and follow the arm rail past the front posts.',
   'The continuous visual band simplifies the joints. It does not show how a particular historical armchair was made.',
   'Add a wrapping arm rail and two supports to the stick chair. Keep the upper crest legible above it.',
   'Check the rail height against the intended table edge and inspect the arm supports from both sides.']
 ],[[0,1,'Bow or fan?','Compare the arch with the flared sticks.'],[1,2,'Back alone or a second rail?','Follow the line at elbow height.']],{wood:1});
gallery(['klismos','queen','pierced','scroll'],'Historic chair profiles',
 'Where do curves begin on the chair?',
 'wingChair queenChair chippendale frenchSeat',
 'The Met identifies an American revival of the Greek klismos by its sweeping rear posts and curved tablet. In Boston a vase-shaped back splat and S-shaped leg characterized one Queen Anne form. Later Chippendale examples often use straighter uprights. French Rococo furniture can carry a curve through the whole silhouette. These examples select visible features across places and periods.',
 'Set the center chair to a side view. Compare the curves below the seat, then turn it forward. Trace the solid or pierced shape between the uprights. Keep the two observations separate.',
 [
  ['klismos','Klismos chair','Klismos',
   'The feet sweep away from the seat while the rear posts curve back toward a broad tablet. The side silhouette stays open between seat and back.',
   'Look at the gap below the tablet and the outward flare of the rear foot.',
   'Greek forms survive in images and later reinterpretations. These curves do not reproduce the dimensions of an ancient chair.',
   'Give the chair swept legs and a curved horizontal back tablet. Keep the seat width fixed and preserve the opening below the tablet.',
   'Inspect the side view for the sweep in the posts. In plan check the concave face toward the sitter.'],
  ['queen-anne','Queen Anne chair','Vase splat',
   'A solid central back panel narrows and widens like a vase. Below the seat, the cabriole leg reverses its curve between knee and foot.',
   'Trace the two bends in the front leg, then find the waist of the splat.',
   'Regional examples use different feet, materials and ornament. A cabriole leg alone cannot identify the style.',
   'Pair a vase-shaped splat with S-curved legs. Keep the back framed by two uprights and the feet visible.',
   'Check for an unbroken central panel in front view and an inflection between the knee and the foot in profile.'],
  ['pierced-splat','Pierced Chippendale splat','Openwork splat',
   'Openings within the central splat turn the wall behind the chair into a second pattern. Straighter posts make the inside curves stand out.',
   'Look between the strips of the back and out toward the flaring corners.',
   'Piercing appears in many traditions. This study isolates an openwork effect from the wider range of Chippendale designs.',
   'Replace the solid splat with pierced openwork between straighter rear posts. Preserve the width of the seat.',
   'Verify that the background is visible through the back at an angle and that the openwork still reads from across the room.'],
  ['rococo-chair','Rococo armchair','Curved frame',
   'Curved arm supports and an outlined cushion carry the eye around the frame. The joins recede into a longer sweep.',
   'Compare the rounded back with the S-shaped supports at the front of the arms.',
   'Gold trim alone does not reproduce the relief carving or scale of French eighteenth-century seat furniture.',
   'Frame the upholstery with a continuous curving outline and sweep the arms down to the seat. Retain the supporting legs.',
   'Follow the silhouette around the back, arms and front legs in both front and three-quarter views.']
 ],[[0,1,'Outward sweep or reversing bend?','Trace the profile of a front leg.'],[1,2,'Solid or pierced splat?','Compare the wall visible through the chair backs.'],[1,3,'Where does the outline turn?','Compare the opening around the back cushion.']]);
gallery(['cafe','glasgow','planes','cantilever','ply'],'Modern chair construction',
 'Which part of the chair carries its visual identity?',
 'bentBeech bentwoodCafe glasgowChair planeChair steelLoop shellChair',
 'Thonet describes bending solid wood. MoMA documents Mackintosh’s high back as part of the space around a tea table and Rietveld’s use of primary colors on separate planes. Steel cantilevers and molded plywood solve the supporting frame differently. Each study borrows a construction idea for an original silhouette. The geometry is visual and omits fasteners and flex.',
 'Switch to Detail. Look at back height with the seat unchanged. Next follow one continuous support from floor to seat. For the last pair, cover the upholstery mentally and count the load paths suggested by the remaining frame.',
 [
  ['bentwood','Bentwood café chair','Bentwood loops',
   'Slim curved members loop over a light seat. The outer arch and smaller inner loop leave much of the wall visible.',
   'Compare the two back curves with the ring beneath the seat.',
   'Curving a model is easier than bending wood. The design omits grain direction, springback and joint stresses.',
   'Build the chair around a ring seat and nested bentwood curves. Keep the uprights slim and maintain clear gaps between loops.',
   'Trace the curves to the seat from an oblique angle. Check that the open areas survive at room scale.'],
  ['glasgow-high-back','Glasgow high-back chair','Tall slatted back',
   'Slender uprights extend well above the sitter. Several tall backs can suggest a small room within a room.',
   'Compare the height of the oval crest with the height of the seat.',
   'High backs can obscure a view or separate people from a wider group. The study leaves out the original crest perforation.',
   'Raise a narrow slatted chair back above seated eye level and cap it with an oval rail. Preserve the seat size.',
   'Compare a group of chairs with low and high backs from across the room. Check which sightlines are interrupted.'],
  ['de-stijl-chair','De Stijl furniture planes','Intersecting planes',
   'Separated seat and back planes cross a frame of projecting rails. Contrasting color makes it easier to follow each component through the composition.',
   'Turn the center chair. Find the ends of the dark cross rails and the gaps around the two planes.',
   'Color alone will not separate coincident surfaces. This interpretation omits historical dimensions and construction details.',
   'Separate seat, back and projecting rails into distinct planes and lines. Use a restrained primary palette and keep visible end grain.',
   'Check the exposed ends and gaps in profile. Recheck the silhouette without the color contrast.'],
  ['steel-cantilever','Tubular cantilever chair','Cantilever',
   'The tube runs along the floor, up at the front and back under the seat. The open rear corner changes the supporting silhouette.',
   'Follow the bright line in the right-hand profile. Look for an absence of rear uprights under the seat.',
   'The bent frame is a visual approximation. It does not model elastic movement or capacity.',
   'Wrap a tubular frame under the seat from the front. Preserve the rear opening between the floor runner and the seat.',
   'Track the tube from floor contact to back support in profile. Verify the rear opening remains unobstructed.'],
  ['molded-plywood','Molded plywood seat','Molded panels',
   'A shallow seat dish and curved back panel each follow a different axis. A visible gap separates their contours.',
   'Inspect the front edge of the seat, then look down from Plan to see the back curve.',
   'The strips approximate continuous surfaces. A real veneer layup limits bending and determines structural behavior.',
   'Shape the seat and back as separate curved plywood surfaces. Retain visible air between them and a distinct underframe.',
   'Check the seat dish head on and the back curvature from above. Verify both panels meet their support points.']
 ],[[0,1,'Two ways to frame a table','Compare the height and openness of the backs.'],[2,4,'Planes or shaped surfaces?','Inspect where the seat changes direction.'],[3,4,'Where are the rear legs?','Compare the floor-to-seat connections.']],{wood:2,palette:4});

function stack(o){
 const legs=o.mode===0?3:4,interval=2*Math.PI/legs,radius=o.diameter/2+.033;
 const turn=o.twist*Math.PI/180,rise=.108;
 // The shaft axis test excludes the curved elbow and the top disc.
 let near=Infinity;
 for(let k=1;k<o.count;k++)if(k*rise<o.heightSeat-.119){
    const t=k*turn,delta=Math.abs(t-interval*Math.round(t/interval));
    near=Math.min(near,radius*2*Math.sin(delta/2));
 }
 return {legs,interval,radius,turn,rise,near};
}
models.stack=stack;
series({
 group:'Stacking stools',selector:'Leg pattern',question:'Why do the stools turn as they stack?',
 refs:'stoolThree stoolFour lLeg',autoDetail:true,
 note:'Artek shows three- and four-leg versions with bent L-shaped members attached below a circular seat. Here each stool is rotated by an equal increment. The model checks the nearest distance between shaft axes on layers whose straight parts overlap vertically. It ignores the elbows, fixings and contact faces. It is an alignment experiment and cannot determine stack stability.',
 test:'In Plan set two stools and zero rotation. Then turn the top one 30°. Try four layers. The four-leg pattern repeats after 90°, so the fourth set of legs lines up with the first. Does their height range still overlap?',
 controls:{
   count:control('Stools',1,6,3,1,''),
   twist:control('Turn per layer',0,60,30,5,'°'),
   diameter:control('Seat diameter',.3,.52,.38,.02),
   heightSeat:control('Single height',.34,.66,.48,.02)
 },inactive:o=>({twist:o.count===1?'Add a second stool before rotating the stack.':''}),
 more:'wood palette paint floor light fill',defaults:{wood:1,palette:0,paint:0},
 rows:[
  ['tripod-stool','Three-leg L-bend stool','Three legs',
   'Three bent members mount below the disc in 120° steps. Rotating the next stool moves its legs into the gaps.',
   'Find the short horizontal leg ends under the seat in Detail and inspect the angular gaps in Plan.',
   'An empty projected gap may still contain the bend or seat of another layer.',
   'Place three bent supports equally around a round stool. Preserve seat diameter and show how each layer turns during stacking.',
   'Verify 120° separation within a layer and inspect the nearest overlapping shafts across all layers.'],
  ['four-leg-stack','Four-leg stacking stool','Four legs',
   'Adding a fourth support reduces the angular repeat to 90°. The first leg positions can recur sooner in a rotated stack.',
   'Try four layers at 30° per layer. Compare the lowest legs with the highest ones from above.',
   'A repeated position in plan only creates a conflict if both shafts also occupy the same vertical range.',
   'Redistribute the supports in quarter turns, preserving the disc and stacking pitch. Inspect alignment through the whole stack.',
   'Check the 90° repeat and compare equal projected positions at two different single-stool heights.']
 ],pair:[[0,1,'Three or four supports?','Compare the number of open wedges below each layer.']],
 draw(r,o){
   const m=stack(o),h=o.heightSeat;
   for(let j=0;j<o.count;j++){
     const y=m.rise*j;
     r.cyl([r.A,r.B,r.C,r.D][j%4],0,y+h-.026,0,o.diameter/2,.052,r.grain);
     for(let i=0;i<m.legs;i++){
       const a=i*m.interval+j*m.turn;
       const p=(u,v)=>[u*Math.cos(a),y+v,-u*Math.sin(a)];
       const segment=(u,v,x,z)=>r.bar(r.wood,...p(u,v),...p(x,z),.045,r.grain,r.cube);
       segment(m.radius,0,m.radius,h-.119);
       for(let k=0;k<8;k++){
          const a0=k*Math.PI/16,a1=(k+1)*Math.PI/16;
          segment(m.radius-.047+.047*Math.cos(a0),h-.119+.047*Math.sin(a0),
            m.radius-.047+.047*Math.cos(a1),h-.119+.047*Math.sin(a1));
       }
       segment(m.radius-.047,h-.072,m.radius-.163,h-.072);
     }
   }
   return {text:m.legs+' legs · '+(360/m.legs)+'° apart · '+(Number.isFinite(m.near)?'nearest shaft axes '+metres(m.near):'no vertical overlap'),
     detail:[.39,.31,4.76,0,(h+m.rise*(o.count-1))/2,0]};
 }
});
})();
