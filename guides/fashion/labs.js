// Construction studies. Units marked "px" change the drawing, not a pattern.
(() => {
  const g=window.guide;
  g.fit=(body,garment,activity)=>{
    const delta=garment-body;
    return {delta,extra:delta-activity,extension:100*Math.max(0,-delta)/garment};
  };
  const standards=['NMSU · Clothing construction standards','https://pubs.nmsu.edu/_c/C214/index.html'];
  const cut=['Sewing.org · Cutting and layout','https://www.sewing.org/html/cutting.html'];
  const seam=['Seamwork · Flat-felled seams','https://www.seamwork.com/sewing-tutorials/sewing-flat-felled-seams'];
  const sleeve=['NMSU · Sewing sleeves','https://pubs.nmsu.edu/_c/C211/index.html'];
  const ease=['Seamwork · Wearing, design and negative ease','https://www.seamwork.com/sewing-tutorials/understanding-ease'];
  const museum=[
    ['The Met · Woven tunic from Kharga Oasis','https://www.metmuseum.org/art/collection/search/475116'],
    ['V&A · Kimono','https://www.vam.ac.uk/articles/kimono'],
    ['The Met · Waistcoat, probably British, 1750–70','https://www.metmuseum.org/art/collection/search/157708']
  ];
  g.add({
    group:'Fit and ease',controls:['Body circumference/65 135/ cm','Finished circumference/55 165/ cm','Activity allowance/0 16/ cm/An illustrative target for comparison, not a fitting standard.'],
    links:[ease,standards],heading:'Take both measurements at the same level',
    evidence:'Subtract the body measurement from the relaxed garment measurement to get total ease. Positive ease can include both room for movement and extra volume for style. Negative ease requires suitable stretch and recovery. The rings compare circumferences as circles. They cannot establish fit on a person.',
    experiment:'Set body and garment equal. Raise the movement target, then increase only the garment measurement. Note when the teal ring reaches the dashed line.',
    rows:[
      ['wearing-ease','Wearing ease',[90,96,6],
        'A garment slightly larger than the body leaves space for motion. The dashed ring marks a movement target you can set.',
        'Two garments with the same circumference can pull differently at the shoulder or seat. Test a pose before committing to the shape.',
        'Compare the body ring and the finished edge, then raise one measurement.',
        'Show a fitted woven garment in standing and reaching poses. Keep the same body and locate any seam that pulls.','fit sizing positive ease movement comfort'],
      ['design-ease','Design ease',[90,116,6],
        'Width beyond a chosen movement allowance changes the perceived volume of the silhouette.',
        'Extra width at one level cannot tell you where the fabric folds. Stiff and soft fabrics distribute it differently.',
        'Keep the movement target fixed. Increase the gap beyond the dashed line.',
        'Add silhouette volume above the movement allowance while preserving shoulder fit. Compare the outline from the side.','oversized loose fit silhouette fullness'],
      ['negative-ease','Negative ease',[90,81,6],
        'A smaller relaxed garment has to extend to reach the body measurement. This is common in stretch garments.',
        'Negative ease does not prescribe a safe or comfortable compression level. A material that stretches once may fail to recover.',
        'Read the required extension relative to the resting garment. It differs from the percentage taken off the body.',
        'Compare relaxed and worn dimensions of a stretch costume. Preserve the target outline and check recovery with a material sample.','knit stretch recovery elastane']
    ],
    render(k,s,[body,garment,activity]){
      const {head,foot,word,oval,box,c,ink,rust,teal}=k;
      const {delta,extra,extension}=g.fit(body,garment,activity);
      head(s.title,'Equal-scale circumference sketch');
      const ring=(size,color,width,fill)=>oval(185,221,size*.93,size*.93,fill,color,width);
      ring(body,ink,3,'#e3dace');c.setLineDash([6,6]);ring(body+activity,rust,2);c.setLineDash([]);
      ring(garment,teal,4,'#47a78e24');
      word('Section',185,226,16,ink,650,'center');
      for(const [i,label,n,color] of [[0,'Body',body,ink],[1,'Movement target',body+activity,rust],[2,'Finished garment',garment,teal]]){
        const y=114+82*i;
        word(label,374,y,18,color,650);word(n+' cm',682,y,18,color,700,'right');
        box(374,y+13,308,13,'#e0e1dc',5);box(374,y+13,n*308/165,13,color,5);
      }
      word('Stretch to body  '+extension.toFixed(1)+'%',374,366,17,ink);
      foot('Total ease  '+(delta>0?'+':'')+delta+' cm',extra===0?'At movement target':Math.abs(extra)+' cm '+(extra<0?'below':'above')+' target');
    }
  });

  g.add({
    group:'Seams and edges',variants:true,controls:['Join/Plain,French,Flat-felled','Allowance/9 22/ mm/Initial extra cloth at each cut edge.','Layer thickness/2 8/ px/Exaggerated in section.','Stitch pitch/3 10/ px'],
    links:[standards,['Seamwork · French seams','https://www.seamwork.com/sewing-tutorials/sewing-french-seams'],seam],
    heading:'The seam line and the cut line',
    evidence:'The allowance lies between the seam and the cut edge. It is not extra wearing room. In the sections, teal and coral are different fabric pieces. Gold marks a stitch row. The diagrams separate layers for clarity. Trimming and turn-of-cloth amounts depend on the material.',
    experiment:'Change the join while keeping allowance fixed. Trace both cut ends through the section and count the visible stitch rows.',
    rows:[
      ['plain-seam','Plain seam pressed open',[0,15,4,6],
        'A single joining seam can lie fairly flat when the two allowances are pressed to opposite sides.',
        'The cut edges remain exposed on the inside. Fraying fabric may need a separate finish.',
        'Find the two open ends in section. Increase thickness while keeping the join fixed.',
        'Show the inside of a pressed-open seam, mark the stitch line and propose an edge finish for the chosen cloth.','seam allowance raw edge pressing construction'],
      ['french-seam','French seam',[1,15,4,6],
        'The first row joins the pieces wrong sides together. Trimming, folding and stitching again encloses the raw edges inside a narrow ridge.',
        'A bulky fabric or tight curve can make the second pass hard to turn cleanly. Untrimmed fibers may poke through.',
        'Trace the two nested ends inside the ridge. Compare the number of layers with the plain seam.',
        'Use a French seam on a light panel. Show the trimmed first pass inside the second and check the outside for stray threads.','enclosed sheer seam allowance'],
      ['flat-felled','Flat-felled seam',[2,15,4,6],
        'The longer allowance wraps over a trimmed one. A second stitch row holds the folded stack against the garment.',
        'The crossing of two thick seams can create a high ridge. Two parallel topstitch lines alone do not prove a true fell.',
        'Compare the folded return and two joining rows. Look at the narrow end that gets enclosed.',
        'Draw a true flat-felled join with enclosed edges and visible topstitching. Verify the cross-section before adding denim texture.','denim jeans felled topstitch']
    ],
    render(k,s,[mode,allowance,h,pitch]){
      const {head,foot,word,box,line,ink,teal,rust,gold,c}=k;
      head(s.title,'Inside view and enlarged section');
      const x=314,L=allowance*6,y=293,t=h+4;
      box(61,74,x-61,104,'#b3d4c7',4);box(x,74,345,104,'#ecc0a5',4);
      if(!mode){box(x-L,74,L,104,'#70a699');box(x,74,L,104,'#ce8668')}
      else box(x,74,L*.65,104,mode===1?'#91b7ac':'#69a595');
      const stitches=mode?[x,x+L*.55]:[x];
      for(const p of stitches){
        c.setLineDash([pitch,5]);line([[p,76],[p,177]],ink,2.4);c.setLineDash([]);
      }
      word('Section through the join',60,221,17,ink,650);
      const cloth=(pts,col)=>line(pts,col,h);
      if(mode===0){
        cloth([[62,y],[x-3,y],[x-3,y-t],[x-L,y-t]],teal);
        cloth([[657,y],[x+3,y],[x+3,y-t],[x+L,y-t]],rust);
      }else if(mode===1){
        const R=x+L*.65;
        cloth([[62,y],[x-t,y],[x-t,y-4*t],[R,y-4*t],[R,y-3*t],[x+8,y-3*t]],teal);
        cloth([[657,y],[x+t,y],[x+t,y-t],[R-t,y-t],[R-t,y-2*t],[x+7,y-2*t]],rust);
      }else{
        cloth([[657,y],[x+4,y],[x+4,y-t],[x+L*.46,y-t]],rust);
        cloth([[62,y],[x-4,y],[x-4,y-3*t],[x+L*.68,y-3*t],[x+L*.68,y-t],[x+L*.5,y-t]],teal);
      }
      for(const p of stitches)line([[p,y+7],[p,y-t*(mode?4.6:1.55)]],gold,3);
      word('Panel A',60,353,17,teal);word('Panel B',653,353,17,rust,600,'right');
      word(['Open allowances','Enclosed ridge','Fold secured flat'][mode],352,370,18,ink,600,'center');
      foot('Allowance  '+allowance+' mm',stitches.length+' stitch '+(mode?'rows':'row'));
    }
  });

  g.add({
    group:'Sleeve construction',variants:true,controls:['Sleeve/Set-in,Raglan,Cut-on','Underarm depth/52 117/ px','Sleeve reach/72 188/ px','Cuff width/30 82/ px'],
    links:[sleeve,standards],heading:'Locate the join before naming the cut',
    evidence:'A set-in sleeve joins the curved armhole. A raglan extends up to the neckline. A cut-on sleeve continues from the body piece. Here the outer shape is deliberately shared. A real pattern changes the sleeve cap, grain and underarm shape to allow movement.',
    experiment:'Match reach, cuff and underarm depth. Follow the gold join from the shoulder or neck and see which option removes it.',
    rows:[
      ['set-in','Set-in sleeve',[0,87,135,58],
        'A separate sleeve cap fits into a curved armhole, giving a clear shoulder boundary.',
        'Too much uneased cap length can produce unwanted puckers. A drawn seam alone cannot show whether the cap fits.',
        'Trace the curved seam from shoulder to underarm.',
        'Use a separate set-in sleeve. Preserve shoulder width and check the cap against the measured armhole.','armhole tailored armscye cap'],
      ['raglan','Raglan sleeve',[1,87,135,58],
        'A diagonal seam runs from neck to underarm. Contrasting color across that seam makes the slope instantly visible.',
        'Raglan names the seam path. It does not by itself guarantee freedom to raise an arm.',
        'Find the point where each sleeve touches the neckline.',
        'Extend the sleeve to the neck using a raglan join. Test the same reach pose in both versions.','baseball shirt diagonal shoulder'],
      ['cut-on','Cut-on sleeve',[2,87,135,58],
        'The body and sleeve share a piece, leaving an uninterrupted surface across the shoulder.',
        'The underarm may bind or bunch. Width, slope and a possible gusset matter when the arm lifts.',
        'Compare the uninterrupted shoulder with the set-in option.',
        'Continue the body fabric into the sleeve and check underarm strain with arms lowered and raised.','dolman grown on sleeve gusset']
    ],
    render(k,s,[mode,depth,reach,cuff]){
      const {c,head,foot,word,line,path,gradient,teal,ink,gold}=k;
      head(s.title,'Same outer shape · front flat');
      for(const dir of [-1,1]){
        c.save();c.translate(360,0);c.scale(dir,1);
        const edge=100+reach,base=112+depth;
        const body=`M0 125 Q35 119 35 90 L100 112 L${edge} ${112+reach*.28} v${cuff} L105 ${base} Q89 ${base} 89 ${base+21} L98 349 H0Z`;
        const shape=new Path2D(body);
        path(body,gradient(0,90,100,345,'#3f8683',teal),ink,2);
        c.clip(shape);
        if(mode!==2){
          const join=mode?'M35 90Q60 150 102 '+base:'M97 110Q61 '+(base-4)+' 102 '+base;
          path(join+` L310 315V60H35Z`,'#264555');path(join,null,gold,4);
        }
        line([[edge-9,100],[edge-9,313]],'#f7e1b8',3);
        line([[0,338],[100,338]],'#b4d7c6',2);
        path('M0 132Q40 126 41 90',null,'#f3d9ac',5);c.restore();
      }
      line([[360,126],[360,346]],teal,3);
      word(['Armhole seam','Neck-to-underarm seam','No armhole seam'][mode],360,383,18,ink,650,'center');
      foot('Underarm depth  '+depth+' px','Reach  '+reach+' px');
    }
  });

  g.add({
    group:'Matching cut pieces',controls:['Pattern/Plaid,One-way motif,Pile shading','Repeat/22 62/ px','Right panel shift/0 72/ px','Right panel direction/Same,Reversed'],
    links:[cut,['Sewing.org · Working with plaids','https://www.sewing.org/html/plaids.html'],['Sewing.org · Napped fabrics','https://www.sewing.org/files/guidelines/4_218_working_with_napped_fabrics.pdf']],
    variants:true,heading:'Match the stitching line',
    evidence:'These two panels have already been joined. Change the offset to simulate moving the right pattern piece on the roll. A complete repeat returns a regular pattern to the same phase. Turning one piece around is a separate operation. The pile example includes a faint woven stripe so repeat and direction can be inspected separately.',
    experiment:'Set the shift equal to the repeat. Reverse the right panel. Check which apparent mismatches can be repaired by sliding it up or down.',
    rows:[
      ['plaid','Matching checks',[0,40,17,0],
        'At a center seam, matching the horizontal repeat lets the eye continue across both panels.',
        'Matching cut edges can still misalign the motif after allowances fold away. Curves complicate the match.',
        'Set shift to zero, then to one full repeat. Compare the center join.',
        'Align the check at the stitched center front and keep the repeat size fixed. Check the match above and below the closure.','tartan pattern matching plaid stripe'],
      ['one-way','Directional prints',[1,46,0,1],
        'A directional motif gives the fabric a top and a bottom. Keeping both cuts oriented alike preserves the design.',
        'Turning a piece to save material can invert the motif even when stripe lines still match.',
        'Look at the pointed end of the motif on each panel.',
        'Lay out a one-way print with all uprights aligned. Check the joined garment for inverted shapes.','directional cutting repeat'],
      ['nap','Nap and pile',[2,48,0,1],
        'Pile can reflect light differently along opposite directions, making adjacent pieces seem like different dyes.',
        'The shade change here is exaggerated. Inspect a real swatch under the intended light.',
        'Reverse the pile while watching the broad color rather than the woven line.',
        'Keep the nap consistent across all visible panels. Verify the shade under one fixed light.','velvet pile nap brushed fabric']
    ],
    render(k,s,[mode,r,shift,reverse]){
      const {c,box,line,path,head,foot,word,teal,ink,gold,paper,gradient}=k;
      head(s.title,'Joined panels · center seam');
      for(const half of [0,1]){
        const x=half?360:77,flip=reverse&&half;
        c.save();box(x,90,283,265,mode===2?(flip?'#204f51':'#427d77'):'#236568');c.clip();
        c.translate(x,90+(half?shift:0));
        for(let y=-r*5;y<360;y+=r){
          if(!mode){
            c.save();c.translate(0,y);c.scale(1,flip?-1:1);
            box(0,-4.5,283,9,'#e6c068a6');box(0,8,283,2,paper);box(0,-10,283,3,'#083645');
            c.restore();
          }else if(mode===1){
            for(let u=r/2;u<285;u+=r){
              c.save();c.translate(half?u:283-u,y);c.scale(r/42,flip?-r/42:r/42);
              path('M0 -16L12 6L0 1L-12 6Z',gold);line([[0,0],[0,11]],paper,2);c.restore();
            }
          }else{
            box(0,y,283,r,gradient(0,y,0,y+r,'#f9ffec26','#f9ffec00'));
            for(let u=0;u<282;u+=3)line([[u,y],[u+2,y+(flip?-8:8)]],'#e1f4dd35');
          }
        }
        if(!mode)for(let u=0;u<285;u+=r){
          const p=half?u:283-u;
          box(p-5,-105,10,430,'#162b40a8');box(p-1,-105,2,430,'#ffdea4aa');
        }
        c.restore();
      }
      line([[360,90],[360,355]],ink,3);word('Panel A',77,78);word('Panel B',644,78,17,ink,600,'right');
      word('Seam',360,382,17,ink,650,'center');
      foot('Repeat remainder  '+shift%r+' px',reverse?'Direction reversed':'Same direction');
    }
  });

  g.add({
    group:'Historical construction',variants:true,controls:['Study/Woven tunic,Kimono,Waistcoat','Body length/170 250/ px','Width/134 218/ px','Construction lines/Hide,Show'],
    links:museum,heading:'An object, a place, a construction choice',
    evidence:'The tunic references a linen example made in Kharga Oasis, Byzantine Egypt, dated to the 4th–7th century. The kimono diagram follows the V&A account of straight seams, wrap and sash. The waistcoat takes cues from a probably British formal example of 1750–70. The sketches isolate their construction and are not scaled reconstructions.',
    experiment:'Remove the gold drawing guides. Identify the fold, overlap or fastening from the remaining silhouette, then compare the referenced object.',
    rows:[
      ['woven-tunic','Woven-to-shape tunic',[0,200,163,1],
        'The reference was woven in a cross shape, folded at the shoulders and joined along the sides. The sleeves are continuous with the body.',
        'The layout describes this object. Applying it to every ancient tunic would erase differences in material and assembly.',
        'Compare the extended flat shape with the folded front. Find the shoulder fold.',
        'Use the Kharga Oasis linen tunic as a construction reference. Show the cross-shaped layout and annotate the fold without inventing decoration.','Byzantine Egyptian tunic late antiquity Coptic Roman'],
      ['kimono','Kimono · overlap and obi',[1,236,162,1],
        'Straight seams form the body. The wearer’s left front crosses over the right and a sash called an obi secures the wrap.',
        'Sleeve shapes, textiles and dress conventions vary by time and wearer. A single diagram cannot establish an occasion or status.',
        'Follow the top collar from the wearer’s left, on your right, down across the front.',
        'Draw a front-facing kimono study from a dated source. Preserve the wearer’s left-over-right wrap and distinguish the obi from the panels.','Japanese dress robe kimono sash obi'],
      ['waistcoat','Formal waistcoat · 1750–70',[2,174,148,1],
        'An open coat frames a decorated front panel. The fastenings and long hem make that inner layer visible.',
        'This metallic-thread reference is an elaborate formal garment. It cannot stand in for all eighteenth-century clothing.',
        'Locate the buttons and the opening between the lower fronts.',
        'Layer a decorated waistcoat beneath an open coat. Match the hem and neckline to a dated reference and keep the outer layer quiet.','men tailoring vest embroidery eighteenth century']
    ],
    render(k,s,[style,length,width,guides]){
      const {c,path,box,oval,line,word,head,foot,ink,gold,teal,paper}=k;
      head(s.title,'Interpretive flat · variable proportions');
      const w=width/2,y=100+length;
      const seam=pts=>{if(guides){c.setLineDash([6,5]);line(pts,gold,3);c.setLineDash([])}};
      c.save();c.translate(476,0);
      if(!style){
        const shirt=`M${-w} 100 H-23 Q0 143 23 100 H${w+74} V166 H${w} V${y} H${-w} V166 H${-w-74} V100Z`;
        path(shirt,'#ddc794',ink,2);
        for(const h of [104,159,y-9])line([[-w+2,h],[w-2,h]],'#91794f',1.8);
        for(const m of [-1,1])seam([[m*(w+74),165],[m*w,165],[m*w,y]]);
        c.translate(-326,225);c.scale(.54,.54);
        box(-w,-length,width,2*length,'#ddc794',1,ink,3);box(-w-74,-66,width+148,132,'#ddc794');
        oval(0,0,27,17,paper,ink,2);line([[-w-79,0],[w+79,0]],teal,3);
      }else if(style===1){
        box(-w,99,width,length,'#24445b',2,ink);
        for(const m of [-1,1]){
          const x=m<0?-w-82:w;
          box(x,99,82,length*.62,'#366679',9,ink);
          seam([[m*w,99],[m*w,99+length*.62]]);
          for(let j=0;j<4;j++)oval(x+19+j*14,94+length*.55-j*14,7,5,'#b5d7c8',null,1,-.8);
        }
        path('M-34 96H34L0 145Z',paper);
        line([[-35,100],[33,190]],'#c5dacb',13);
        line([[35,100],[-42,205],[-42,y-6]],'#ecbc83',14);
        box(-w-3,175,width+6,44,'#a94330',3);box(-w-3,195,width+6,5,gold);
        seam([[35,97],[-22,174]]);seam([[-42,221],[-42,y]]);
        word('Wearer’s left',0,77,16,ink,600);line([[42,83],[35,96]],ink,1.5);
        c.translate(-316,0);
        for(let i=0;i<4;i++){box(-85+i*44,113,37,206,'#386577',2);seam([[-67+i*44,125],[-67+i*44,306]])}
      }else{
        path(`M${-w} 116 L-26 93 L0 174 L26 93 L${w} 116 Q${w-46} 164 ${w-10} 202 L${w} ${y-13} L17 ${y} L0 ${y-41} L-17 ${y} L${-w} ${y-13} L${-w+10} 202 Q${46-w} 164 ${-w} 116Z`,'#9b4e37',ink,2);
        line([[-26,93],[0,174],[26,93]],gold,5);
        for(let n=178;n<y-39;n+=16)oval(0,n,4,4,gold);
        for(const m of [-1,1]){
          line([[m*15,176],[m*15,y-33],[m*27,y-6]],'#edae61',3);
          box(m*w*.58-19,y-61,38,10,'#edc589');
          seam([[m*w,116],[m*(w-26),165],[m*(w-10),202]]);
        }
        c.translate(-316,0);box(-43,126,86,179,'#9b4e37',2);
        for(const m of [-1,1])path(`M${m*17} 109 L${m*91} 139 L${m*101} 335 H${m*49} L${m*21} 207Z`,teal);
        for(let n=161;n<287;n+=18)oval(0,n,4,4,gold);
      }
      c.restore();
      word(['Before folding','Straight panels','Under the coat'][style],156,389,17,ink,600,'center');
      foot(['Kharga Oasis · 4th–7th century','Japan · wrap construction','Probably British · 1750–70'][style],guides?'Guides visible':'Clean view');
    }
  });

  g.add({
    group:'Costume storytelling',controls:['Shoulder extension/0 60/ px','Utility pockets/0 4','Hem wear/0 100 5/%','Livery contrast/0 100 5/%','Stage view/Color,Grayscale,Silhouette'],
    links:[['Macalester College · Character and costume design','https://www.macalester.edu/news/2023/04/the-art-of-costume-design/'],standards],
    heading:'Make a role legible in two views',
    evidence:'These are invented uniform variants for a coastal courier. The large study shows construction cues, the small one tests the read at stage distance. A broad shoulder, a tidy insignia and a repaired hem are hypotheses about a story, never evidence of someone’s character.',
    experiment:'Hide the color and ask someone to describe the occupation or task. Record what they notice without offering a character label first.',
    rows:[
      ['uniform','Rank and livery',[50,0,5,95,0],
        'A repeated high-contrast trim links both sides of the jacket. A broadened shoulder changes the silhouette at a distance.',
        'An insignia may disappear before the silhouette does. Its meaning also depends on the story and culture.',
        'Compare the two scales. Switch to silhouette to isolate the shoulder line.',
        'Create an original formal courier uniform with clear rank cues at stage distance. Preserve the same base jacket and verify the silhouette.','costume language shape hierarchy character stage'],
      ['workwear','Function and storage',[10,4,35,45,0],
        'Visible storage changes how the audience imagines the wearer using a garment. Pocket position can suggest repeated tasks.',
        'A pocket blocked by a belt or hidden by the arm may be hard to use. Check reach in the intended pose.',
        'Count the pockets that survive in the small view.',
        'Place accessible pockets on a working courier jacket. Keep the arms free and show how the wearer retrieves a map.','occupation costume utility costume design'],
      ['costume-wear','Wear and continuity',[10,2,85,40,0],
        'Concentrating damage at the hem suggests repeated use and gives a repeatable point of comparison between scenes.',
        'Random distress across every surface can drown out the action that caused it.',
        'Raise hem wear and check that the chest and insignia stay intact.',
        'Track the same jacket across a sequence. Preserve the cut and pocket count, then build damage at consistent contact points.','breakdown weathering costume continuity distress aging']
    ],
    render(k,s,[shoulder,pockets,wear,contrast,view]){
      const {head,foot,word,c,path,box,line,oval,ink}=k;
      head(s.title,'Fictional courier · wardrobe test');
      const body=view===2?ink:view?'#565656':'#215c60',trim=view===2?ink:view?'#efefef':'#ffc665';
      for(const [x,scale] of [[253,1],[564,.32]]){
        c.save();c.translate(x,198);c.scale(scale,scale);
        oval(0,-95,30,39,view===2?ink:view?'#939393':'#bd8969');
        box(-15,-70,30,32,view===2?ink:view?'#939393':'#bd8969');
        const w=76+shoulder;
        path(`M-26 -60 L${-w} -30 L-132 130 L-91 141 L-70 46 L-76 172 H76 L70 46 L91 141 L132 130 L${w} -30 L26 -60 Q0 -20 -26 -60Z`,body,ink,2);
        if(view!==2){
          c.globalAlpha=contrast/100;
          line([[-w+7,-21],[-28,-49],[0,-25],[28,-49],[w-7,-21]],trim,8);
          line([[0,-25],[0,166]],trim,4);c.globalAlpha=1;
          for(let j=0;j<pockets;j++){
            const l=j%2?14:-58,y=j>1?75:8;
            box(l,y,44,47,body,3,ink,2);line([[l,y+11],[l+44,y+11]],ink,2);
            oval(l+22,y+6,3,3,trim);
          }
          for(let j=0;j<wear*.6;j++){
            const l=-68+(j*29)%136;
            line([[l,169],[l+4,169-((j*11)%23)*wear/100]],j%3?ink:trim,2)
          }
        }
        c.restore();
      }
      word('Stage distance',563,292,17,ink,650,'center');
      foot('Pockets  '+pockets+' · wear '+wear+'%',['Color study','Value study','Silhouette test'][view]);
    }
  });
  for (const id of ['dart','panniers','mail']) {
    const group=g.items.find(s=>s.id===id).group;
    const siblings=g.items.filter(s=>s.group===group);
    for(const s of siblings)s.variants=siblings.map(t=>t.id);
  }
  const preview=g.preview;
  g.preview=(s,v=s.values)=>{
    if(s.group==='Cut and grain'&&[0,45,90].includes(v[0]))return g.items.find(x=>x.id===['straight','bias','crossgrain'][v[0]/45]);
    if(s.group==='Fit and ease'){
      const {delta,extra}=g.fit(...v);
      return g.items.find(x=>x.id===(delta<0?'negative-ease':extra>0?'design-ease':'wearing-ease'));
    }
    return preview(s,v);
  };
  g.items.find(s=>s.id==='mail').aliases='chainmail chain mail armour ring armor';
  g.items.find(s=>s.id==='bias').aliases='cut fabric on the diagonal warp weft drape';
  g.focusPairs([
    ["straight","bias",[0],"Straight grain vs bias","Only the yarns turn. Compare the direction of the red check on the same panel."],
    ["uniform","costume-wear",[2],"New vs worn hem","Compare the hem edge while the cut, pockets and insignia stay fixed."]
  ]);
  g.keywords([
    ["panniers","skirt gets wider at hips skirt width side hoops"],
    ["dart knife-pleat gathers","garment construction fabric cuts skirt dress textile fullness waist shaping"],
    ["straight bias crossgrain","fabric cuts cloth pattern cutting grainline warp weft drape"],
    ["panniers","historical clothing costume period dress fashion court hips side hoops"],
    ["mail lamellar plate scale","armor types armour joints medieval protection overlapping plates"],
    ["woven-tunic kimono waistcoat","historical clothing construction period dress"]
  ],{
    'dart':'garment construction',
    'panniers':'historical clothing',
    'mail':'armor types',
    'straight':'fabric cuts'
  });
  g.questions([
    ["dart","How do I take in the waist without narrowing the hem?"],
    ["bias","Why do the checks run diagonally on a flowing skirt?"],
    ["bustle","Should the skirt be widest at the sides or at the back?"],
    ["scale","How can I tell what holds the armor together?"],
    ["wearing-ease","Why is the jacket larger than the person wearing it?"],
    ["french-seam","How do I hide a raw edge inside a seam?"],
    ["raglan","Which sleeve seam runs all the way to the neck?"],
    ["plaid","Why do the stripes jump at the seam?"],
    ["woven-tunic","How can I show how an old garment was made?"],
    ["workwear","How can a costume show what a character does?"]
  ]);
})();
