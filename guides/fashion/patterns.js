// Flat patterns and silhouettes. Only the marked geometry is calculated.
// A shaded illustration suggests the fall of the fabric, without simulating it.
(() => {
  'use strict';
  const {tools,series,models}=window.guide.atelier;
  const {PI,sin,cos,sqrt,hypot}=Math;
  const rotate=['Seamwork · Moving darts around the bust point','https://www.seamwork.com/sewing-tutorials/how-to-rotate-darts'];
  const spread=['Seamwork · Opening a cut to add fullness','https://www.seamwork.com/sewing-tutorials/how-to-slash-and-spread-a-pattern'];
  const card=['Oklahoma State Extension · Pleat samples (PDF)','https://4h.okstate.edu/projects/design-and-construction/site-files/files/curriculum-and-patterns/2023-sample-technique-cards-a.pdf#page=30'];
  const alter=['NMSU · Pattern alteration','https://pubs.nmsu.edu/_c/C228/index.html'];
  const standards=['NMSU · Clothing construction standards','https://pubs.nmsu.edu/_c/C214/index.html'];
  models.skirt=(index,waist,length)=>{
    const angle=(index+1)*PI/2,radius=waist/angle,outer=radius+length;
    return {angle,radius,outer,hem:angle*outer,area:angle*(outer**2-radius**2)/2};
  };
  series({
    group:'Circular skirts',question:'How much does the hem grow if I keep the same waist?',start:'full-circle',
    selector:'Flat pattern',controls:['Finished waist/60 110/ cm/Includes any intended ease.','Skirt length/30 82/ cm'],defaults:[76,56],
    links:[['Sewspiratrice · Drafting different fractions of a circle','https://sewspiratrice.com/how-to-draft-any-circle-skirt-sewing-pattern/'],
      ['Seamwork · Circle skirt with a fitted waistband','https://www.seamwork.com/sewing-tutorials/block-paper-scissors-37']],
    heading:'Fit the same waist into a longer arc',
    evidence:'The waist follows the inner arc of a ring. Divide its length by the angle in radians to find the inner radius. Add the skirt length for the outer radius. The hem therefore equals the waist plus angle times length. Diagrams fit the available space individually. The calculations omit seam and hem allowances, grain stretch and layout waste.',
    experiment:'Set the length to 50 cm. Move up one quarter of a circle and check that the hem gains about 78.5 cm. The waist stays fixed.',
    check:'Verify the finished waist and hem on the stitch lines. Check panel joins, grain and hem leveling separately in the chosen material.',
    rows:[
      ['quarter-circle','Quarter-circle skirt','A 90° sector gives the waist a broad radius. The hem gains relatively little cloth for each unit of length.','A small hem sweep can restrict stride or fit tightly over the hips. Check both measurements.','Find the two radial edges at right angles.','Cut a quarter-circle skirt with a quiet flare. Preserve waist and length. Check hip clearance and the narrowest walking pose.'],
      ['half-circle','Half-circle skirt','A semicircle gives the hem about three extra units of cloth per unit of length. It forms a wider bell with a smooth waist.','Splitting the semicircle across panels changes which areas hang on the bias.','Follow the straight diameter interrupted by the waist opening.','Draft a half-circle skirt with a smooth waistband. Hold waist and length fixed. Check the inner semicircle and the resulting hem.'],
      ['three-quarter-circle','Three-quarter circle','A 270° sector puts more sweep below a fitted waist while leaving out one quadrant of a full ring.','The missing quadrant does not automatically translate into a quarter less fabric on the roll. Radius and layout also change.','Look at the missing corner and read the hem length.','Shape a three-quarter-circle skirt. Preserve the waist and center line. Verify the 270° total across all panels and check the lower folds.'],
      ['full-circle','Full-circle skirt','A complete ring makes the largest hem in this comparison. Each added centimeter of length adds about 6.28 cm around the hem.','The hem crosses many grain directions. Bias sections may drop farther after hanging.','Check the small circular opening against the wide sweep below.','Give the performance skirt a full circular sweep. Preserve the fitted waistband and skirt length. Check the opening, panel joins and level hem after hanging.']
    ],
    render(k,s,[mode,waist,length]){
      const {head,foot,c,ink,rust,paper,teal,line,word,box,path,gradient}=k;
      const {cap,panel,textile,clip}=tools(k);
      const {angle,radius,outer,hem}=models.skirt(mode,waist,length);
      head(s.title,'Calculated arcs · sketched drape');
      panel(18,60,328,333);panel(360,60,342,333,'#e1ece6');
      cap('Stitch lines',182,87);cap('Same fitted waist',531,87);
      const r=124*radius/outer,R=124;
      const a=PI/2-angle/2,b=a+angle/2;
      const x=182,y=218-(mode===0?54:mode===1?52:0);
      c.save();c.translate(x,y);
      const arc=(r,from,to,col,w)=>{
        c.beginPath();c.arc(0,0,r,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke();
      };
      c.beginPath();c.arc(0,0,R,a,a+angle);c.arc(0,0,r,a+angle,a,true);c.closePath();
      c.fillStyle=textile(-124,248);c.fill();c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();
      arc(R,a,a+angle,ink,3);arc(r,a,a+angle,'#e07c42',4);
      line([[0,0],[r*cos(b),r*sin(b)]],rust,1.8);
      c.setLineDash([5,4]);line([[r*cos(b),r*sin(b)],[R*cos(b),R*sin(b)]],paper,2);c.restore();
      cap('Waist radius  '+radius.toFixed(1)+' cm',182,374,300,rust);
      const h=85+length*1.72,w=waist*.49,f=w+10+angle*.185*length;
      const y0=106,end=y0+h;
      const skirt=`M${531-w} ${y0} H${531+w} Q${531+(w+f)*.38} ${y0+h*.31} ${531+f} ${end} Q531 ${end+21} ${531-f} ${end} Q${531-(w+f)*.38} ${y0+h*.31} ${531-w} ${y0} Z`;
      path(skirt,textile(531-f,2*f),ink,1.6);
      clip(skirt,()=>{
        const n=mode*2+3;
        for(let i=1;i<n;i++){
          const u=i/n*2-1,p=531+u*f,q=531+u*w*.8,d=1+3.9*mode;
          path(`M${q} ${y0+10} Q${q} ${y0+h*.38} ${p-d} ${end+15} l${2*d} 0 Z`,gradient(p-d,end,p+d,end,'#112e3f99','#e6fff34d'));
        }
      });
      box(531-w-2,y0-2,2*w+4,15,teal,3,ink,1.6);
      cap('Hem  '+hem.toFixed(1)+' cm',531,374,300,teal);
      foot((mode+1)*90+'° of a ring','Hem gain  '+(hem-waist).toFixed(1)+' cm');
    }
  });

  // Clockwise slices of one half front. Moving from one edge to another rotates
  // rigid paper about a fixed apex. The individual gaps share an angular budget.
  const block=[[0,278],[0,70],[14,64],[29,51],[38,27],[82,41],[126,55],[114,91],[113,119],[130,135],[154,138],[148,174],[131,278],[77,278]];
  const center=[77,151];
  models.transfer=(mode,angle,setback)=>{
    const which=[[11],[5],[3],[5,11]][mode];
    const part=angle*PI/180/which.length;
    const turn=(p,t)=>[center[0]+(p[0]-center[0])*cos(t)-(p[1]-center[1])*sin(t),center[1]+(p[0]-center[0])*sin(t)+(p[1]-center[1])*cos(t)];
    let t=0;
    const sheet=[],rays=[];
    block.forEach((p,i)=>{
      const start=turn(p,t);sheet.push(start);
      if(!which.includes(i))return;
      t+=part;
      const end=turn(p,t);
      sheet.push(center,end);
      const length=hypot(p[0]-center[0],p[1]-center[1]);
      const tip=center.map((a,j)=>a+(p[j]-a)*setback/length);
      rays.push({start,end,target:p,tip,length,width:hypot(start[0]-end[0],start[1]-end[1])});
    });
    return {sheet,rays,part};
  };
  series({
    group:'Moving a dart',question:'How can I shift a shaping seam off the side of a top?',selector:'Dart entry',
    controls:['Total angle/4 22/°/Total wedge angle before shortening the sewn tips.','Tip setback/10 36/ px/Distance the stitching stops short of the pivot in this sketch.'],defaults:[15,20],
    links:[rotate,['CBSE · Fashion Studies, Class XII, dart manipulation (PDF)','https://cbseacademic.nic.in/web_material/doc/fashion_studies/3_xii_text_book.pdf#page=116'],standards],
    heading:'Move angular intake around the same point',
    evidence:'The red point is the shaping apex. Opening a wedge at another edge while closing the original dart preserves the wedge angle. The distance between dart legs can change because the new edge sits at a different radius. The paper sketch uses straight segments. On the bodice, the gold line stops short of the pivot. A cutter still has to true the edges and test the fit.',
    experiment:'Set the total to 16°. Compare the side and shoulder mouths, then split the angle. Move only the setback and see which drawing changes.',
    check:'Verify that the original wedge closes and the replacement wedges sum to the same angle. Check both seams, sewn dart tips and the three-dimensional fit on a sample.',
    rows:[
      ['side-dart','Side bust dart','A short dart from the side aims toward the fullest area. This leaves an uninterrupted strip from the neck to the waist.','Ending at the fullest point can make a conspicuous peak. A drawn line alone cannot predict that finish.','Trace the line from each side edge to the gap before the red point.','Shift the shaping to a side dart. Preserve the total wedge angle and center front. Verify the shortened tip and continuous front panel.'],
      ['shoulder-dart','Shoulder dart','Moving the opening upward turns the same shaping into a strong vertical line from the shoulder.','The wedge can consume a large portion of a narrow shoulder. Reconcile the stitched shoulder with the back.','Compare the open wedge at the top with the short side opening.','Rotate the original intake to the shoulder. Retain the apex and fitted waist. Check both shoulder joins after closing the dart.'],
      ['neck-dart','Neckline dart','A wedge starting at the neck directs attention inward and leaves the side seam free of the dart.','The altered edge can change the fit of an existing collar or facing. Recheck that edge when sewn.','Find the two short gold lines radiating from the neck.','Move the shaping to paired neckline darts. Keep the front length. Check the neck curve and facing against the sewn edge.'],
      ['split-dart','Split dart intake','Two smaller darts share one angle, spreading shaping across two edges. Each mouth depends on its distance from the apex.','Two wedges with equal mouth widths can remove unequal angles. Check the pivot geometry before dividing.','Compare the two openings on the left with their two seam paths on the right.','Divide the original dart equally by angle between shoulder and side. Preserve the apex and overall shaping. Check that the two openings recombine to the original angle.']
    ],
    render(k,s,[mode,angle,setback]){
      const {c,head,foot,line,path,paper,gold,ink,rust}=k;
      const {at,each,poly,pivot,stitch,titles,textile,panel,cap}=tools(k);
      const {sheet,rays,part}=models.transfer(mode,angle,setback);
      head(s.title,'Apex and stitched dart ends');
      titles('Paper wedges','Sewn front sketch');
      panel(25,94,320,294);
      at(115,86,()=>{
        poly(sheet,'#fdfaf0',ink,2);
        for(const r of rays){
          poly([r.start,center,r.end],'#e8b698',rust,1.5);
          stitch([r.start,r.end],ink,1.6);
        }
        pivot(...center);
      },.86);
      at(527,75,()=>each(()=>{
        poly(block,textile(0,152),ink,1.8);
        line([[0,70],[0,278]],'#598b83',2);
        for(const r of rays){
          line([r.target,r.tip],ink,4);line([r.target,r.tip],gold,2.4);
          stitch([r.tip,center],paper,1.5,2);
        }
        pivot(...center,4);
      }),.98);
      cap('Mouth  '+rays.map(r=>r.width.toFixed(1)).join(' + ')+' px',182,378,300,rust);
      cap('Tip stops  '+setback+' px short',527,378,300);
      foot('Angle at each opening  '+Number((part*180/PI).toFixed(1))+'°','Total  '+angle+'°');
    }
  });

  // In a zero-thickness plan, each double return adds 4d. When the bottom
  // opens, convert a fraction of that reserve to projected width.
  models.pleat=(mode,count,depth,released,t)=>{
    const top=395/count,reserve=4*top*depth/100;
    const pitch=top+reserve*released*t/100;
    const d=(reserve-(pitch-top))/4;
    const h=mode===2?sqrt((top+reserve)**2-pitch**2)/2:14;
    const edge=.24*pitch;
    const section=[
      [[0,0],[edge+d,0],[edge,h/2],[edge,h],[pitch-edge,h],[pitch-edge,h/2],[pitch-edge-d,0],[pitch,0]],
      [[0,h],[pitch/2,h],[pitch/2-d,h/2],[pitch/2-d,0],[pitch/2+d,0],[pitch/2+d,h/2],[pitch/2,h],[pitch,h]],
      [[0,0],[pitch/2,h],[pitch,0]]
    ][mode];
    return {pitch,section,d,needed:count*(top+reserve),h};
  };
  series({
    group:'Fold arrangements',question:'Which skirt folds meet in the middle and which spread apart?',selector:'Fold',
    controls:['Pleat count/4 9','Return depth/8 24/%/Fraction of the projected repeat used by each hidden return.','Hem opening/0 60 2/%/Amount of reserved length allowed to spread toward the hem.'],defaults:[6,19,32],
    links:[card,standards],heading:'Read the folds from above',
    evidence:'Two pleats can turn away from the center to form a box or toward each other to form an inverted box. The accordion version alternates peaks and valleys. Compare the same nominal cloth length in each. Four returns of depth d add 4d to one box repeat. The zigzag uses that length for its two sloping sides. Thickness and pressing are omitted. Layers are separated for visibility.',
    experiment:'Match count and return depth. Switch from a box to an inverted box and follow the gold edge. Open the hem and compare its width with the unchanged top.',
    check:'Trace the fabric path above and below the release. Preserve the intended top width, include hidden cloth in the total and inspect both sides during movement.',
    rows:[
      ['box-pleat','Box pleats','Two outward-facing creases create a broad flat face bordered by two shadow lines.','A shallow return can open sooner than intended. Folded cloth can also make a bulky waistband.','Find the broad gold face on the near side of the plan.','Give the skirt evenly spaced box pleats. Preserve the top width. Check that the outer creases on each raised face turn away from each other.'],
      ['inverted-box','Inverted box pleats','Two pressed edges meet over a hidden panel. When they pull apart, the insert becomes visible.','Without enough reserve, the opening exposes the underneath panel even in a resting pose.','Follow the center line down to where the dark inset opens.','Place inverted box pleats in the same panel. Keep the hidden allowance. Confirm the edges meet at the waist and part during a step.'],
      ['accordion-pleat','Accordion pleats','An alternating zigzag makes many continuous ridges. Opening those angles releases width without a single central overlap.','Real ridges can soften with handling and washing. The diagram assumes clean creases.','Compare the height of the zigzag with the dark and light strips below.','Use narrow alternating accordion folds. Preserve the original cloth length. Check that each peak has a valley on either side as the hem opens.']
    ],
    render(k,s,[mode,count,depth,release]){
      const {head,foot,box,line,gold,ink,paper,gradient}=k;
      const {panel,cap,at}=tools(k);
      const top=models.pleat(mode,count,depth,release,0),bottom=models.pleat(mode,count,depth,release,1);
      const p=top.pitch,q=bottom.pitch;
      head(s.title,'Plan above · front below');
      panel(27,58,666,117,ink);
      cap('Top',81,124,80,paper);
      cap('Front ↓',628,125,94,paper);
      for(let j=0;j<count;j++){
        at(360+(j-count/2)*p,117-top.h/2,()=>{
          line(top.section,'#68b9ac',3.5);
          top.section.forEach(([x,y],i)=>{
            if(y===top.h&&i>0&&top.section[i-1][1]===y)line([top.section[i-1],[x,y]],gold,4);
            else if(mode===2&&y===top.h)line([[x-1,y],[x+1,y]],gold,6);
          });
        });
        const x=360+(j-count/2)*p,X=360+(j-count/2)*q;
        const face=(a,b,A,B,colors)=>{
          line([[x+a,190],[x+b,190],[X+B,366],[X+A,366],[x+a,190]],'#183640',.8,
            gradient(x+a,190,x+b+1,190,...colors));
        };
        const shadows=['#164254','#285e6b','#123644'],shine=['#4ba396','#308876','#1e6a66'];
        if(mode===0){
          face(0,p,0,q,shadows);face(p*.24,p*.76,q*.24,q*.76,shine);
          for(const d of [.24,.76])line([[x+d*p,190],[X+d*q,366]],'#84c6b0',1.8);
        }else if(mode===1){
          face(0,p,0,q,shadows);
          const d=(q-p)/2;
          face(0,p/2,0,q/2-d,shine);face(p/2,p,q/2+d,q,[...shine].reverse());
          for(const side of [-1,1])line([[x+p/2,190],[X+q/2+d*side,366]],'#84c6b0',1.4);
        }else{
          face(0,p/2,0,q/2,['#184853','#53ac97']);face(p/2,p,q/2,q,['#458c7e','#0f3342']);
          line([[x+p/2,190],[X+q/2,366]],'#96cebb',1.6);
        }
      }
      box(160,183,400,17,'#206864',2,ink,1.3);
      cap('Projected hem  '+Math.round(q*count)+' px',360,391,520);
      foot('Flat length  '+top.needed.toFixed(1)+' px','Waist edge  395 px');
    }
  });

  // One fixed arm inside several alternative outlines. The width curve is
  // illustrated in elevation and then fitted over the same base jacket.
  models.sleeve=(mode,t,fullness,width)=>{
    const base=width*(1-.28*t);
    const bell=fullness*Math.max(0,2*t-1)**1.35;
    return [
      base+fullness*.85*Math.sin(PI*t)**.7,
      base+fullness*Math.max(0,1-t/.64)**.85,
      base+fullness*t**1.25*(t<.84?1:Math.max(0,(1-t)/.16)**.6),
      base+bell,
      base+fullness*.73*Math.abs(Math.sin(3*PI*t))**.65
    ][mode];
  };
  series({
    group:'Sleeve volume',question:'What is the sleeve that balloons just above a narrow wrist?',start:'bishop-sleeve',
    selector:'Silhouette',controls:['Extra volume/10 38/ px','Upper arm half width/18 33/ px','Arm length/158 196/ px'],
    defaults:[28,24,186],
    links:[['Museum at FIT · Statement Sleeves','https://www.fitnyc.edu/museum/exhibitions/statement-sleeves/index.php'],
      ['FIT · Gigot sleeves and their historical revivals','https://fashionhistory.fitnyc.edu/gigot-sleeve/'],
      ['Mount Mary · Sleeve vocabulary (PDF)','https://my.mtmary.edu/ICS/icsfs/mm/25-26_fashion_bulletin_-_handbook.pdf?target=2a8c4634-2107-4c48-81b0-9651d3561bfc#page=35'],
      spread,['Seamwork · Bell sleeve pattern','https://www.seamwork.com/sewing-tutorials/pattern-hackers-14']],
    heading:'Where is the extra cloth held?',
    evidence:'Flutter and bell sleeves release fullness into an open edge. A cuff can collect similar fullness, making a bulge above the wrist. The Museum at FIT documents how designers reinterpret familiar shapes. The curves here isolate volume placement on a fixed arm. The gold bands indicate a constraint at an edge or around the arm. These outlines are design studies, not sleeve patterns.',
    experiment:'Compare bishop and bell with matching controls. Inspect the fabric at the wrist. Then keep the extra volume but move it to the upper arm with the gigot study.',
    check:'Compare the shoulder, elbow and wrist against the same arm in relaxed and raised poses. Check where each band holds the cloth and where open edges fall freely.',
    rows:[
      ['puff-sleeve','Puff sleeve','A short gathered sleeve builds volume over the upper arm. Holding the lower edge close makes the fabric balloon above it.','A puff without enough height or support may flatten against the arm.','Find the short band above the elbow and the full contour just above it.','Draw short puff sleeves gathered into upper-arm bands. Keep the shoulder width. Check the distinct round silhouette and visible forearm.'],
      ['gigot','Leg-of-mutton sleeve','The gigot sleeve carries most of its volume at the shoulder and narrows down the forearm. The contrast makes the shoulder read wider.','Different periods used different supports. A large unsupported cap may collapse instead of standing out.','Compare the high, broad cap to the slim wrist.','Give the coat a prominent gigot sleeve with a fitted lower arm. Preserve the wrist and arm length. Compare the shoulder span with the original.'],
      ['bishop-sleeve','Bishop sleeve','A long sleeve widens down the arm and gathers back into a wrist cuff. That sudden reduction makes the sleeve blouse outward.','A wide uncuffed opening loses the contained shape. A long blouse can obscure the hand.','Follow the outside contour into the wrist band.','Add full bishop sleeves with small gathers at the wrist. Keep the cuff and sleeve length fixed. Check that the volume falls toward the wrist.'],
      ['bell-sleeve','Bell sleeve','The sleeve opens below the elbow and stays wide through the free edge. A large opening can frame the hand.','A broad hem can snag or cover a prop during a gesture.','Find the wide open line at the end of the sleeve.','Flare the sleeve below the elbow without a constricting cuff. Keep the upper sleeve fitted. Check the opening in profile and with the hand raised.'],
      ['marie-sleeve','Marie sleeve','Separate bands interrupt the full sleeve and produce a sequence of rounded puffs down the arm.','Band spacing changes as the elbow bends. A rigid stack of equal spheres can look detached.','Count the separate bulges between the gold bands.','Divide a continuous full sleeve into puffs using narrow bands. Preserve the underlying arm. Check that the cloth gathers into each band.']
    ],
    render(k,s,[mode,fullness,width,length]){
      const {head,foot,line,path,box,oval,ink,gold,paper}=k;
      const {cap,panel,stitch,at,each,textile,poly}=tools(k);
      const h=mode===0?length*.48:length,w=t=>models.sleeve(mode,t,fullness,width);
      head(s.title,'Same arm · different release');
      panel(22,61,287,323);panel(322,61,376,323,'#e1ece6');
      const sleeve=(arm=false)=>{
        const positions=Array.from({length:61},(_,i)=>i/60);
        const outer=positions.map(t=>[w(t),h*t]),inside=positions.map(t=>[-w(t),h*t]).reverse();
        const rise=mode===1?52:32;
        const crown=Array.from({length:31},(_,i)=>[-w(0)*cos(PI*i/30),-rise*sin(PI*i/30)]);
        if(arm){
          line([[0,0],[0,length-7]],'#d59b71',width*1.25);oval(0,length+3,width*.44,18,'#d59b71');
        }
        poly([...outer,...inside,...crown],textile(-width-fullness,2*(width+fullness)),ink,1.6);
        if(!arm)stitch([[0,0],[0,h]],'#9cdccf',1.6);
        for(const n of [-.64,-.33,.33,.64]){
          const pts=positions.map(t=>[w(t)*n,h*t]);
          line(pts,'#102e3959',2.4);line(pts.map(([x,y])=>[x+2,y]),'#abdfc930',1.7);
        }
        for(const t of mode===4?[1/3,2/3,1]:mode===3||mode===1?[]:[1]){
          box(-w(t)-1,h*t-5,w(t)*2+2,11,gold,2,ink);
        }
        if(mode===3)line([[-w(1),h],[w(1),h]],paper,2.4);
      };
      at(165,141,()=>sleeve());
      cap(['Short and gathered','Full at shoulder','Gathered at wrist','Open at wrist','Repeated bands'][mode],165,367,264);
      at(510,0,()=>{
        box(-13,99,26,47,'#d39b75',4);oval(0,98,22,29,'#d39b75');
        path('M-65 144 L-18 126 Q0 151 18 126 L65 144 L48 240 L74 361 H-74 L-48 240Z',textile(-74,148,2),ink,2);
        box(-51,238,102,12,'#273d53',1,ink);
        each(()=>at(73,154,()=>{k.c.rotate(-.16);sleeve(true)}));
      });
      foot('Length of arm  '+length+' px','Extra volume  '+fullness+' px');
    }
  });

  // Each rectangle keeps its original width and length. Adjacent pieces rotate
  // around one corner, unless the model calls for a parallel spread.
  models.spread=(mode,n,gap)=>{
    const pieces=[],length=180,width=168/n;
    const turn=mode===2?0:2*Math.asin(gap/(2*length));
    let x=0,y=0;
    for(let i=0;i<n;i++){
      const angle=turn*((n-1)/2-i),a=cos(angle),b=sin(angle);
      const next=[x+a*width,y+b*width];
      const piecesAt=[[x,y],next,[next[0]-length*b,next[1]+length*a],[x-length*b,y+length*a]];
      pieces.push(piecesAt);
      x=next[0]+(mode===2&&i<n-1?gap:0);y=next[1];
    }
    const cut=pieces.map(p=>p.map(([X,Y])=>[X-x/2,mode===1?length-Y:Y]));
    const more=gap*(n-1);
    return {cut,top:168+(mode===0?0:more),hem:168+(mode===1?0:more)};
  };
  series({
    group:'Slash and spread',question:'How do I add fullness at just one end of a skirt panel?',selector:'Open the paper at',
    controls:['Paper strips/2 6','Gap per cut/4 26/ px/Distance between adjacent cut ends.'],defaults:[4,20],
    links:[spread,alter,['Seamwork · Controlling gathers','https://www.seamwork.com/sewing-tutorials/gathering']],
    heading:'One paper panel, three ways to add area',
    evidence:'Opening cuts in a pattern makes room for extra fabric. A hinge preserves one end. Parallel gaps add the same amount at both ends. The readouts sum the pieces and straight gaps before smoothing the curves. The drawing on the right gathers any new upper width back into the original band. The placement of individual folds is illustrative.',
    experiment:'Try four strips with a 20 px gap. Count three gaps. Check that the opened edge grows from 168 to 228 px. Then compare a fixed upper edge with a gathered one.',
    check:'Walk both altered edges and verify the intended extra width at each one. Check the revised grain, smooth the outline and reconcile adjoining pieces.',
    rows:[
      ['hem-spread','Hem spread','Keeping the top corners connected opens wedges at the bottom. This adds sweep while preserving the original upper edge.','The lower edge becomes curved. Connecting only the outer corners can cut off the intended length.','Find the red hinges at the top and the widening paper gaps below.','Spread the skirt pattern from the hem to pivots at the waist. Preserve waist length. Check the added sweep and smooth the hem.'],
      ['waist-spread','Waist spread','Opening from the top adds cloth that can gather into the waistband. The connected lower edge keeps its original length.','Extra waist fullness can gather into a bulky ridge. The unchanged hem still limits stride.','Follow the amber wedges to the hem hinges.','Add fullness above the hip by spreading the upper edge only. Keep the hem measurement fixed. Verify where the added cloth gathers into the band.'],
      ['parallel-spread','Parallel spread','Sliding whole strips apart adds equal lengths at both edges. The wider rectangle can gather at the waist while retaining a generous hem.','Parallel pieces add volume along the whole length. They cannot isolate fullness to one end.','See how every amber strip is rectangular. Compare both measurements.','Insert equal parallel gaps through the whole panel. Preserve panel length and grain. Check the added width at both edges before gathering the top.']
    ],
    render(k,s,[mode,n,gap]){
      const {head,foot,path,line,box,ink,paper,gradient,teal}=k;
      const {titles,poly,pivot,at,textile,cap,panel}=tools(k);
      const {cut,top,hem}=models.spread(mode,n,gap);
      head(s.title,'Amber marks the added area');titles('Paper pieces','Sketch after joining');
      panel(18,96,329,292);panel(367,96,331,292,'#e1ece6');
      at(182,129,()=>{
        cut.forEach((p,i)=>{
          if(i)poly([cut[i-1][1],p[0],p[3],cut[i-1][2]],'#f6ba62','#946844',1.3);
          poly(p,'#fffae9');
        });
        if(mode!==2)for(const p of cut.slice(1))pivot(...p[mode===1?3:0],3.7);
      });
      const hemW=hem*.46;
      at(532,132,()=>{
        const d=`M-77 0 H77 L${hemW} 174 Q0 199 ${-hemW} 174Z`;
        path(d,textile(-hemW,hemW*2),ink,2);
        for(let i=1;i<n;i++){
          const j=i/n*2-1;
          const x=j*77,X=j*hemW,W=gap*.52;
          if(top>168){
            for(const sign of [-1,0,1]){
              const dx=sign*W*.55;
              path(`M${x+dx} 2 q-1 35 ${dx} ${60+sign*12} L${x+dx+W*.21} 0 Z`,'#102e39ad');
            }
          }
          if(hem>168){
            path(`M${x} 12 Q${x} 80 ${X-W*.68} 177 l${W} 0 Z`,gradient(X-W,177,X+W,177,'#0e3341c7','#cdebd96e'));
          }
        }
        box(-79,-6,158,14,teal,2,ink);
      });
      cap(n-1+' gaps × '+gap+' px',182,365);cap(top===168?'Unchanged band':'Top gathered to 168 px',532,365);
      foot('Paper upper edge  '+top+' px','Paper hem  '+hem+' px');
    }
  });

  // One tapered panel demonstrates the direction of the adjustment. Net
  // changes refer to this one paper piece, before adding any seam allowances.
  series({
    group:'Pattern alterations',question:'Where can I adjust the length without changing the hem width?',selector:'Edit',
    controls:['Amount/12 50 2/ px/Net amount removed from or added to this one panel.','Level/30 70 2/%/Location of the horizontal guideline.'],defaults:[32,48],
    links:[alter,['Sewing.org · Reading pattern markings (PDF)','https://www.sewing.org/files/guidelines/3_110_pattern_markings_part1.pdf#page=1']],
    heading:'Adjust the interior and keep the endpoints',
    evidence:'NMSU distinguishes folding out excess, slashing and spreading or overlapping, and redrawing outer edges. The same tapered paper panel shows three interior operations here. Solid lines show the revised piece. Dots show the original. The indicated grain stays parallel. Confirm the change with adjoining pieces before cutting fabric.',
    experiment:'Set the change to 24 px and move the horizontal guide. Compare the upper edge, hem and length of the revised pattern. Watch which edges move together.',
    check:'Measure the specified net adjustment on the paper. Keep grain direction, walk adjoining seams and check matching notches before cutting.',
    rows:[
      ['lengthen-panel','Lengthen at a guide','Spreading the two halves across an interior line extends the body of the piece while retaining the two end widths.','The side edges need smoothing. Adding all the length at one level can misplace a knee or pocket.','Compare the amber insert with the earlier dotted hem.','Add length at the marked adjustment line. Keep the two end widths. Check the grain alignment and add the same change to the matching panel.'],
      ['shorten-panel','Shorten with a tuck','Bringing two horizontal marks together removes their separation from the pattern. The original upper and lower widths survive.','The fold depth is half the net reduction when the paper doubles back. Confusing the two doubles the change.','Look at the dashed guides before the fold and the new hem above the old one.','Shorten the panel by folding out the specified amount between marks. Retain the original hem width. Check net length and realign the sides.'],
      ['widen-panel','Widen along the grain','A gap along the grain increases width at both ends while leaving the panel length unchanged.','This adds width throughout. It cannot solve a localized fit issue by itself.','Follow the two vertical grain marks and compare the width across the amber guide.','Divide the panel along the grain and widen the piece evenly. Keep its length. Measure the new width at the marked level and check both adjoining edges.']
    ],
    render(k,s,[mode,amount,level]){
      const {head,foot,ink,rust,teal,line,box}=k;
      const {panel,titles,at,poly,stitch,cap,measure}=tools(k);
      const L=196,change=[amount,-amount,0][mode],add=mode===2?amount:0;
      const y=level*L/100,edge=t=>66+43*t/L,base=[[-66,0],[66,0],[109,L],[-109,L]];
      const shift=mode===1?amount/2:0,a=y-shift,b=y+shift;
      head(s.title,'One pattern piece');titles('Cut or fold marks','New outline');
      panel(22,92,320,300);panel(378,92,320,300);
      for(const right of [false,true])at(right?536:182,112,()=>{
        if(!right){
          poly(base,'#fffcf1');
          if(mode===1)poly([[-edge(a),a],[edge(a),a],[edge(b),b],[-edge(b),b]],'#f3c383',rust);
          if(mode===2)line([[0,0],[0,L]],teal,3);
          stitch([[-edge(a),a],[edge(a),a]],rust,2);
          if(mode===1)stitch([[-edge(b),b],[edge(b),b]],rust,2);
        }else{
          if(mode===2){
            poly([[-66-add/2,0],[66+add/2,0],[109+add/2,L],[-109-add/2,L]],'#fffaf0');
            box(-add/2,0,add,L,'#f5ba66',0,rust);
            line([[-edge(y)-add/2,y],[edge(y)+add/2,y]],rust,2.1);
          }else{
            poly([[-66,0],[66,0],[edge(a),a],[edge(b),b+change],[109,L+change],[-109,L+change],[-edge(b),b+change],[-edge(a),a]],'#fffcf1');
            if(mode===0)box(-edge(a),a,edge(a)*2,amount,'#f6c580',0,rust);
            else line([[-edge(b),a],[edge(b),a]],rust,3);
          }
          stitch([...base,base[0]],'#5d736a',1.8);
        }
        for(const x of [-43,43]){
          const end=L+(right?change:0)-14;
          line([[x,16],[x,end]],teal,1.8);line([[x-5,end-8],[x,end],[x+5,end-8]],teal,1.8);
        }
        cap(!right?'196 px long':mode===2?'Width at line  '+(2*edge(y)+add).toFixed(1)+' px':L+change+' px long',0,266,280);
      });
      foot('Guide at  '+level+'%',['Add '+amount+' px','Fold depth  '+amount/2+' px','Add '+amount+' px'][mode]);
    }
  });
})();
