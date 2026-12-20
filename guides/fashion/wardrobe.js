// Selected museum examples. Original illustrations isolate cut, fastening
// and layering. The artwork does not reproduce collection images or motifs.
(() => {
  'use strict';
  const {tools,series}=window.guide.atelier;
  const met=(label,id)=>['The Met · '+label,'https://www.metmuseum.org/art/collection/search/'+id];
  const korea=(label,id)=>['National Folk Museum of Korea · '+label,'https://folkency.nfm.go.kr/en/topic/detail/'+id];
  const neutral='#c8ad91',edge='#8f735f';
  function stand(k,back){
    const {at,each}=tools(k),{line,oval,box,path,ink}=k;
    oval(0,287,100,6,'#18384018');
    each(()=>{
      line([[18,117],[25,195],[26,269]],edge,27);
      line([[18,117],[25,195],[26,269]],neutral,24);
      oval(26,276,12,8,neutral,edge,1);
      line([[27,56],[57,113],[77,164]],edge,20);
      line([[27,56],[57,113],[77,164]],neutral,18);
      oval(78,167,8,14,neutral,edge,1,-.28);
    });
    path('M-12 22V42L-36 49L-28 108L-37 149H37L28 108L36 49L12 42V22Z',neutral,edge,1);
    line([[-10,29],[10,29]],edge,1);
    oval(0,12,17,22,neutral,edge,1);
    if(!back)line([[-10,21],[0,26],[10,21]],'#af9174',1);
  }
  function dress(k){
    const brush=tools(k),{at,each,clip,textile,poly,rivet}=brush;
    const {ink,path,line,box,oval,gold,paper,gradient}=k;
    const folds=(L,R,top,end,count,lean=0)=>{
      const W=(R-L)/count;
      for(let j=0;j<count;j++){
        const x=L+(j+.5)*W;
        path(`M${x+lean} ${top} Q${x-W*.31} ${(top+end)*.5} ${x-W*.37} ${end} h${W*.8} Z`,
          gradient(x-W*.38,0,x+W*.43,0,'#0b273d38','#0924325e','#f8f6df1e','#fff4cc2e'));
        path(`M${x+lean} ${top} Q${x-W*.36} ${(top+end)*.5} ${x-W*.4} ${end}`,null,'#fffada49',1);
      }
    };
    const cloth=(d,x,w,m=0,detail)=>{
      path(d,textile(x,w,m));if(detail)clip(d,detail);path(d,null,ink,1.35);
    };
    const belt=(width,y,d=9,m=3)=>box(-width,y,width*2,d,textile(-width,width*2,m),2,ink,1);
    const longSleeves=(mode,W=17,end=151)=>{
      each(()=>cloth(`M27 44L${36+W*.5} 52L${74+W} ${end-5}L${74-W} ${end+6}L${29-W*.35} 80Z`,25,53+W,mode,()=>{
        line([[54,end+2],[102,end-11]],gold,4);
        line([[42,63],[76,end]],'#fffafa41',2);
      }));
    };
    return {...brush,...k,cloth,belt,longSleeves,folds};
  }
  const scope='Illustrated variation';
  function study({name,focus,paint,controls,defaults,back=false,...data}){
    series({...data,controls:[...controls,'Detail scale/160 320 10/%/Zoom into the indicated construction detail.'],defaults:[...defaults,230],
      render(k,s,[mode,width,detail,zoom]){
        const b=dress(k),{head,foot,at,panel,box,cap,c,ink,line,paper,gold,teal}=b;
        const [label,x,y]=focus[mode];
        const render=()=>{
          stand(k,back);paint(b,mode,width,detail);
        };
        head(s.title,name);
        panel(24,60,338,333,'#e1e9e2');panel(377,60,319,333,'#efe5d2');
        c.save();box(26,62,334,329,'#e1e9e2',8);c.clip();at(193,84,render);c.restore();
        const scale=zoom/100,w=289/scale,h=258/scale;
        c.save();c.beginPath();c.rect(25,60,336,332);c.clip();
        c.setLineDash([6,4]);box(193+x-w/2,84+y-h/2,w,h,null,4,'#153643a3',1.25);c.restore();
        c.save();box(392,75,289,258,'#e5d8c0',6);c.clip();
        at(536.5-x*scale,204-y*scale,render,scale);c.restore();
        cap(label,536,369,297,ink,17);
        foot((back?'Back view':'Front view')+' · '+scope,'Detail  '+scale.toFixed(1)+'×');
      }
    });
  }
  // These are alternative documented forms, not a reconstruction of one outfit.
  study({
    name:'Ancient Greek examples',group:'Draped rectangles',selector:'Garment',
    question:'Which ancient Greek garment has the extra fold hanging over the chest?',
    controls:['Cloth spread/38 69/ px','Fold count/5 16'],defaults:[52,10],
    focus:[['Overfold and two pins',0,78],['Fastened upper edge',38,67],['One shoulder pin',0,63],['Diagonal mantle',3,95],['Brooch above cloak',-21,63]],
    links:[['The Met · Ancient Greek dress','https://www.metmuseum.org/essays/ancient-greek-dress'],
      ['The Met · Constructing the chiton, peplos and himation','https://www.metmuseum.org/essays/the-chiton-peplos-and-himation-in-modern-dress'],
      ['FIT · Chlamys','https://fashionhistory.fitnyc.edu/chlamys/'],met('An Archaic bronze pin',249026)],
    heading:'Identify what holds up a rectangle',
    evidence:'The Met distinguishes an upper overfold on a peplos, a tunic joined along the sides and upper edge on a chiton, and a separate mantle called a himation. The exomis and chlamys studies isolate different single-shoulder fastenings. The sketches select one arrangement for each. The colors, fold counts and borders are invented. The wearer’s left appears on your right.',
    experiment:'Match spread and fold count. Compare the peplos with the chiton at the shoulder and waist. Then find which of the two one-shoulder examples is an outer layer.',
    check:'Use a dated reference for the setting. Trace the edges, overfolds and support points before adding folds or color. Verify which layer a fastening actually holds.',
    rows:[
      ['peplos','Peplos','Turning down the upper edge creates a second hanging layer called an overfold. Shoulder fasteners hold the folded rectangle up.','A second band of paint misses the free lower edge of the overfold. Length and belting varied.','Follow the shorter layer to its gold lower border.','Drape a peplos with a visible upper overfold. Keep the standing figure fixed. Check both shoulder pins and the free edge over the longer fall.'],
      ['chiton','Chiton','Joining broad cloth at several points across the top lets the material extend along the upper arm. A belt gathers the longer fall.','The version shown uses multiple attachments. Some chitons fastened at fewer points and had less width.','Count the gold fastening points along each upper arm.','Show a broad chiton joined along the sides and at several points above the arms. Preserve body scale. Check the sleeve-like extensions and gathered waist.'],
      ['exomis','Exomis','A short tunic secured at the wearer’s left shoulder leaves the other shoulder free. The diagonal runs across the torso.','An outer cloak can also have one pin. Look for the tunic wrapping the body and meeting the belt.','Find the single pin on your right, then trace the short hem below the belt.','Give the figure a short belted exomis. Preserve the pose. Verify a fastening on the wearer’s left shoulder and an unobstructed opposite shoulder.'],
      ['himation','Himation','A separate rectangular mantle can cross the chest on a diagonal and hang from one shoulder. The tunic remains visible below.','This is one possible wrap. Draping both shoulders gives the same garment a different outline.','Look at the blue edge crossing the lighter underlayer.','Drape a separate himation diagonally over the existing tunic. Keep the tunic hem. Trace the free edge around the body and over one shoulder.'],
      ['chlamys','Chlamys','A short cloak gathered at one shoulder can leave much of the front visible. A brooch anchors the loose outer cloth.','The side and length varied. Avoid identifying every pinned mantle as a particular role or period.','Locate the brooch on your left and the shorter tunic behind the cloak.','Add a short chlamys above the existing tunic. Keep the stance. Check that the selected shoulder brooch holds the cloak while the underlayer stays visible.']
    ],
    paint(b,m,w,n){
      const {cloth,belt,folds,line,each,rivet,ink,paper,gold,path}=b;
      const end=(m===2||m===4)?185:259;
      const W=m===2?w*.78:w;
      if(m===4)cloth(`M-36 50L0 63L${w+22} 48L${w+46} 191L-68 191Z`,-80,185,4);
      const d=(m===2?'M-33 86L20 42L35 48L39 92':m===1?`M${-w-19} 60L-18 42Q0 68 18 42L${w+19} 60L${w+6} 94L40 86`:'M-33 48L-18 42Q0 63 18 42L33 48L39 88')+
        ` L34 112L${W} ${end}Q0 ${end+11} ${-W} ${end}L-34 112`+(m===1?`L-40 86L${-w-6} 94`:'L-40 87')+'Z';
      cloth(d,-w,w*2,m===0?0:3,()=>{
        folds(-W,W,108,end+8,n);
        folds(-42,42,44,114,n);
        path(`M${-W} ${end-7}Q0 ${end+4} ${W} ${end-7}`,null,m===0?gold:'#a95c3d',3);
      });
      if(m!==0)belt(37,107,7,2);
      if(m===0){
        cloth(`M-32 48L-18 42Q0 63 18 42L32 48L${w*.84} 105Q0 116 ${-w*.84} 105Z`,-w,w*2,0,()=>{
          folds(-39,39,45,113,n);path('M-70 97Q0 117 70 97',null,gold,3.8);
        });
        each(()=>rivet(25,47,4));
      }else if(m===1)each(()=>{
        for(let i=0;i<4;i++)rivet(21+(w-8)*i/3,45+i*5,2.7);
      });
      else if(m===2)rivet(25,47,5);
      else if(m===3){
        cloth(`M17 42L35 46L${w+5} 183Q0 188 ${-w} 144L-49 96Q-8 90 17 42Z`,-w,w*2,2,()=>{
          for(let j=0;j<n;j++)path(`M${18+j} 46Q${-15+j*4} ${90+j*6} -63 ${94+j*6}`,null,'#a8cdce8c',2);
          path('M-59 132Q8 180 77 163',null,gold,4);
        });
      }else{
        cloth(`M-28 45 Q-3 72 35 46L${w+42} 171 Q${w+5} 181 31 155L22 74L-33 54Z`,0,w+44,4,()=>folds(25,w+50,43,186,n,-16));
        rivet(-26,49,6);
      }
    }
  });

  study({
    name:'Mexican textiles',group:'Woven panels in Mexico',selector:'Garment',
    question:'How do two rectangular pieces become a pointed shoulder garment?',start:'quechquemitl',
    controls:['Panel span/64 96/ px','Border depth/4 15/ px'],defaults:[81,9],
    focus:[['Joins and neck opening',0,71],['Point beneath the join',0,111],['Warp ends form fringe',50,179]],
    links:[['Arizona State Museum · Construction of Mexican textiles','https://statemuseum.arizona.edu/online-exhibit/what-would-frida-wear/mexican-textiles'],
      ['University of Oregon · Quechquemitl in the Nahuatl Dictionary','https://nahuatl.wired-humanities.org/content/quechquemitl'],
      ['Museum of International Folk Art · Rebozo from San Pedro Quiatoni','https://collection.internationalfolkart.org/objects/2970/rebozo']],
    heading:'Follow the woven edges before reading the decoration',
    evidence:'Arizona State Museum describes huipiles assembled from one or several widths of fabric. The University of Oregon dictionary records a two-rectangle construction for a quechquemitl. The museum’s Oaxacan rebozo has striped cloth and a knotted warp fringe. These are selected examples from living traditions. Community names, adornment and ways of wearing the garments vary. The stripes here are original.',
    experiment:'Find the neck opening on each piece. Compare a rectangular lower edge to a pointed one. Inspect which garment can be wrapped without a sewn opening.',
    check:'Match the selected community and object record. Verify panel orientation, openings, joins and fringe independently. Keep the original motifs out of the design unless they are specifically supplied.',
    rows:[
      ['huipil','Huipil','Cloth widths joined lengthwise and folded at the shoulder can make a rectangular body with a neck opening and open upper sides for the arms.','The three-panel arrangement shown is one option. Width, length and ornament vary by community.','Find two vertical joins dividing the body into three widths.','Build a rectangular three-panel huipil study with a finished neck and open arm sections. Preserve loom-width proportions. Trace both lengthwise joins.'],
      ['quechquemitl','Quechquemitl','Joining the ends of two rectangles to adjacent long edges can form a shoulder garment with points at front and back.','A triangular outline does not require triangular pattern pieces. Other assembly methods also exist.','Trace the diagonal join down to the front point.','Show a two-rectangle quechquemitl construction. Retain the rectangular panel grain. Verify the neck opening and the front and back points.'],
      ['rebozo','Rebozo','A long woven shawl wraps around the shoulders. Fringed ends can reveal where the warp threads leave the cloth.','This sketch follows one striped example. Rebozos differ in weaving, knotting and drape.','Look for the lines continuing into the loose fringe.','Wrap a striped rebozo over the same base garment. Keep the cloth rectangular. Check that the visible fringe extends the warp at both ends.']
    ],
    paint(b,m,w,d){
      const {cloth,folds,each,box,line,path,ink,paper,gold,stitch}=b;
      cloth('M-35 47Q0 78 35 47L34 120L53 250Q0 258 -53 250L-34 120Z',-53,106,2,()=>folds(-50,50,118,260,11));
      if(!m){
        cloth(`M${-w} 50L-18 43Q0 75 18 43L${w} 50V168H${-w}Z`,-w,2*w,3,()=>each(()=>{
          line([[w*.32,41],[w*.32,168]],ink,1.5);
          stitch([[w*.32+3,42],[w*.32+3,170]],'#a14336');
          box(0,146,w,d,'#9b4143');
          box(0,90,w,d,'#195657');
          for(let i=3;i<w;i+=10)box(i,88,4,d+4,'#fff0c8');
          path('M-21 46Q0 82 21 46',null,'#a14336',4);
        }));
      }else if(m===1){
        const W=w+12;
        cloth(`M-24 42L0 66L24 42L${W} 92L0 163L${-W} 92Z`,-W,2*W,1,()=>{
          each(()=>{
            line([[0,149],[W,78]],'#ffd895',d);
            line([[0,158],[W,87]],'#703d4b',2.4);
            line([[2,65],[68,16]],'#fbe5b9',4);
          });
          line([[-58,36],[40,138]],ink,1.3);
          stitch([[-55,34],[43,136]],paper,1.3);
        });
      }else{
        each(()=>{
          cloth(`M10 44Q${w} 43 ${w} 93L${w-10} 179L${w-53} 175L${w-50} 92L7 65Z`,5,w,4,()=>{
            for(let i=0;i<5;i++){
              const x=w-8*i;
              path(`M10 ${47+i*3}Q${x} 60 ${x-4} 93L${x-15} 185`,null,i%2?paper:'#ed9960',2.4);
            }
            line([[0,158],[w+7,166]],'#f5cd94',d);
          });
          for(let i=0;i<=12;i++){
            const x=w-52+i*3.45;
            line([[x,173+i*.3],[x+(i%2?1:-1)*1.6,183+i*.3],[x-3,198+(i%3)*3]],'#984660',1.6);
          }
        });
      }
    }
  });

  study({
    name:'Hanbok layers',group:'Korean dress layers',selector:'Selected piece',
    question:'Which part of hanbok makes the skirt look so high-waisted?',start:'chima',
    controls:['Cloth width/86 112 2/%','Edge accent/2 7/ px/Contrast trim for reading the boundaries.'],defaults:[100,4],
    focus:[['Neck band and ribbon',0,65],['Pleated skirt under band',0,95],['Vest over sleeves',28,70],['Side gore and long edge',50,179]],
    links:[korea('Hanbok',7251),korea('Chima',7212),korea('Baeja',11977),korea('Durumagi',11928),met('Jeogori',853917)],
    heading:'Separate upper, lower and outer pieces',
    evidence:'The National Folk Museum of Korea describes varied jacket lengths, skirt bands, pleating and additional layers. The first two sketches isolate a short jacket and the pleated skirt beneath it. The next shows one sleeveless vest. The final shows a long outer coat. The pieces illustrate different examples and do not prescribe a single outfit, date or occasion.',
    experiment:'Compare the jacket and skirt views at equal width. Locate the band where the pleats start. Then follow the ends of the sleeves under the vest and the long line of the coat.',
    check:'Use an appropriate Korean object record for the period. Confirm which layer owns the neckline, sleeves and lower edge. Check the overlap and ties from the wearer’s perspective.',
    rows:[
      ['jeogori','Jeogori','A short jacket above a generous skirt leaves the lower garment visually dominant. A contrasting neck edge makes the overlapping front easy to see.','Jeogori lengths and proportions changed over time. A cropped jacket alone cannot date an ensemble.','Find the knot beside the neck band and the short edge across the skirt.','Draw a short jeogori over the existing skirt. Keep the lower hem fixed. Trace the overlapping neckline and tie, then compare the jacket edge to the skirt band.'],
      ['chima','Chima','Pleating widths of fabric into a band concentrates fullness near the top. A high band leaves a long, uninterrupted fall to the floor.','Skirt bands can sit at different levels. The jacket is removed here to reveal the construction.','Follow the lines gathered into the pale upper band.','Show the chima separately before dressing the figure. Preserve the hem span. Check the upper pleats entering the band and the high line underneath the jacket.'],
      ['baeja','Baeja','A sleeveless vest can add a second torso outline while preserving the visible sleeves of the jacket underneath.','Baeja can vary in length and some have short sleeves. A sleeveless outline alone is insufficient identification.','Find the arm opening where the pale sleeve meets the red vest.','Add the selected sleeveless baeja over a jacket. Keep the jacket sleeves. Verify a separate vest edge at the arm and beneath the fastening.'],
      ['durumagi','Durumagi','A long coat encloses the outfit from overlapping chest panels to a low hem. Side gores add width without a vent.','A split at the sides would change this construction. Coat proportions varied by period and use.','Follow the amber side seam down to the uninterrupted hem.','Draw a long durumagi with side gores and overlapping front panels. Preserve the base garments. Check the ties, narrow sleeves and closed side edges.']
    ],
    paint(b,m,w,edge){
      const {cloth,folds,longSleeves,box,each,path,line,ink,paper,gold,oval}=b;
      const W=w*.87;
      if(m!==3){
        cloth(`M-35 88H35Q${W} 155 ${W} 265Q0 282 ${-W} 265Q${-W} 155 -35 88Z`,-W,2*W,4,()=>{
          for(let j=-9;j<=9;j++){
            const t=j/9;
            path(`M${t*34} 88Q${t*W} 160 ${t*W} 280`,null,'#f9d6c95c',2);
            path(`M${t*34+1} 88Q${t*W+3} 160 ${t*W+6} 280`,null,'#422a445e',2.4);
          }
          path(`M${-W} 257Q0 273 ${W} 257`,null,gold,edge);
        });
        box(-37,72,74,19,paper,3,ink);
        if(m===1){
          line([[-35,73],[35,73]],gold,edge);
          return;
        }
      }else{
        each(()=>cloth('M5 110H38Q62 207 36 265H13L5 180Z',4,46,3));
      }
      const top=m===3?2:0,H=m===3?242:100,W2=m===3?w*.64:w*.41;
      longSleeves(top,m===3?14:22,151);
      cloth(`M-31 45L-14 40L0 56L14 40L31 45L40 65L${W2} ${H}Q0 ${H+10} ${-W2} ${H}L-40 65Z`,-W2,W2*2,top);
      if(m===3)each(()=>{
        line([[39,112],[42,H-2]],gold,1.8);
        line([[0,H+1],[W2,H-4]],gold,edge);
      });
      if(m===2){
        cloth(`M-30 46L-20 45L0 65L20 45L30 46Q21 80 38 87L${W2} 123H${-W2}L-38 87Q-21 80 -30 46Z`,-W2,W2*2,1);
        line([[0,65],[0,123]],gold,edge);each(()=>path('M30 46Q21 80 38 87',null,gold,edge));
        for(const y of [81,101])oval(0,y,3,3,gold,ink);
      }else{
        line([[15,40],[-8,67]],'#b4ccc5',edge+2);
        line([[-15,40],[19,72],[19,H]],'#21475b',edge);
        line([[-15,40],[16,70]],paper,edge+1);
        line([[15,40],[0,57]],paper,edge);
        path('M17 69C30 51 39 61 19 70L35 103M16 70L15 111',null,m===3?gold:'#a7353c',5);
      }
    }
  });

  study({
    name:'Selected West African pieces',group:'Wrapping and joining cloth',selector:'Object study',
    question:'What is the difference between wrapped prestige cloth and a wide-sleeved robe?',
    controls:['Spread/72 110 2/ px','Stripe spacing/9 21/ px/Illustrative line spacing, separate from the object dimensions.'],defaults:[94,14],
    focus:[['Surface at the left shoulder',16,79],['Neck embroidery',0,75],['Woven bands and overlap',23,150]],
    links:[met('Ewe artist, man’s kente',320677),met('Agbádá ceremonial robe',650308),met('Akwete weaving cooperative, wrapper',318451),
      ['The Met · The Essential Art of African Textiles','https://www.metmuseum.org/exhibitions/listings/2008/african-textiles/photo-gallery']],
    heading:'A textile and a tailored opening carry cloth differently',
    evidence:'The Met identifies 24 narrow strips in the Ewe cloth studied here. Its agbádá record describes a wide-sleeved Nigerian outer robe with embroidery. Its Ndoki-Igbo wrapper was made by an Akwete women’s weaving cooperative on a vertical loom. These are separate object histories. The diagrams simplify strip counts for visibility and use invented marks without assigning them cultural meanings.',
    experiment:'Follow the top edge of each cloth. Identify a draped edge over a shoulder, a cut neck opening or an overlap around the body. Compare those structures before looking at stripes.',
    check:'Cite the particular collection object, maker attribution and context. Verify how the cloth is supported and distinguish structural joins from surface ornament.',
    rows:[
      ['ewe-kente','Ewe kente cloth','Joining narrow woven strips along their long edges builds a wide field. Draping that field over a shoulder sends the repeated blocks in new directions.','Kente traditions and patterns vary. A printed grid alone misses the strip joins and the particular history of each cloth.','Trace blocks along the diagonal, then follow a join below the fold.','Study the linked Ewe prestige cloth. Show strip joins and the turn over one shoulder with original block shapes. Check the wrap before increasing pattern detail.'],
      ['agbada','Agbádá','A large over-the-head robe spreads across the arms. The neck embroidery makes a dense center within a broad, hanging surface.','The linked garment is one example. Related robes have distinct local names and histories. Do not assign rank from the diagram.','Locate the small opening and the decorated area between the broad sleeves.','Use the documented wide-sleeved agbádá structure over an existing garment. Preserve body size. Check the top opening, draped sides and distinct embroidery layer.'],
      ['akwete-wrapper','Akwete wrapper','A rectangular lower-body wrapper carries bands around the wearer. An overlap can interrupt a band without a cut seam.','Complex woven motifs cannot be inferred from color alone. The shown arrangement is one illustrative wrap.','Find the vertical return over the woven bands.','Reference the Akwete cooperative textile for an original lower wrap. Retain the rectangular cloth. Trace the bands and show the free overlapping edge.']
    ],
    paint(b,m,w,d){
      const {cloth,line,box,path,folds,each,stitch,ink,paper,gold}=b;
      cloth('M-34 46Q0 69 34 46L38 120V236H-38V120Z',-38,76,2);
      if(!m){
        const W=w*.64;
        const blocks=(left,right,top,bottom)=>{
          for(let x=left,i=0;x<right;x+=d,i++){
            for(let y=top,j=0;y<bottom;y+=d*1.7,j++){
              box(x,y,d,d*1.7,['#b45936','#e9b560','#137065','#3a4b64'][(i+j*3)%4]);
              if((i+j)%2===0)for(let k=0;k<4;k++)box(x,y+3+k*d*.24,d,1.2,paper);
            }
            line([[x,top],[x,bottom]],ink,1.4);
          }
        };
        cloth(`M-40 94L30 43L46 58L${W} 258Q0 268 ${-W} 258Z`,-W,2*W,3,()=>blocks(-W,W,39,266));
        cloth(`M-41 88L18 41L38 50L${W} 160Q0 149 -40 122Z`,-W,2*W,3,()=>{
          b.c.save();b.c.rotate(-.43);blocks(-148,72,13,228);b.c.restore();
        });
      }else if(m===1){
        const W=w+24;
        cloth(`M${-W} 52L-18 44Q0 70 18 44L${W} 52L${W-12} 184L${W*.55} 176L${W*.49} 236Q0 243 ${-W*.49} 236L${-W*.55} 176L${12-W} 184Z`,-W,2*W,2,()=>{
          for(let x=-W;x<W;x+=d)line([[x,45],[x,244]],'#99bec5',1.2);
          folds(-W,W,56,260,14);
          for(let i=0;i<5;i++){
            const u=15+i*4;
            path(`M${-u} 46Q-24 ${104+8*i} 14 ${106+i*4}L${u} ${73+i*3}L${u} 46`,null,paper,1.6);
          }
          line([[0,55],[0,90]],ink,5);
          line([[-3,54],[-3,93]],gold,2.4);
        });
      }else{
        const W=w*.62;
        const bands=()=>{
          for(let y=112,i=0;y<270;y+=d,i++){
            box(-80,y,160,d*.54,['#a74133','#f3d9b8','#80465e'][i%3]);
            if(i%3===0)for(let x=-78;x<80;x+=d)box(x,y+2,d*.48,2,gold);
          }
        };
        cloth(`M-33 105H33L${W} 255H${-W}Z`,-W,2*W,4,bands);
        cloth(`M-33 105H23L${W*.47} 251H${-W}Z`,-W,W*1.5,4,()=>b.at(0,3,bands));
        line([[22,105],[W*.47-1,251]],gold,2);
      }
    }
  });

  study({
    name:'18th-century gown studies',group:'Gown backs',selector:'Back construction',back:true,
    question:'Does the long fold on the back of this gown start at the shoulder or the waist?',
    controls:['Skirt spread/65 116/ px','Pleat interval/7 19/ px'],defaults:[96,12],
    focus:[['Released pleats',0,91],['Fitted back panel',0,96],['Drapery gathered up',0,188]],
    links:[met('Robe à la française, back pleats',83094),met('Robe à l’anglaise, fitted back',82288),met('Robe à la polonaise, interior tapes',86883)],
    heading:'Check the back before naming the cut',
    evidence:'In these Metropolitan Museum examples the française releases double box pleats from the upper back. The anglaise shapes the back to the waist. The museum’s polonaise record describes an anglaise-style back and a skirt lifted by internal tapes. The volume under each gown remains constant in this comparison. Rear drapery alone cannot identify a bustle or date a garment.',
    experiment:'Match skirt spread. Compare the point where long folds begin on the first two gowns. Switch to the polonaise and follow the lower edge above the underskirt.',
    check:'Check the back neckline, fitted waist and upper-skirt attachment against a dated object. Inspect the overskirt and support independently.',
    rows:[
      ['francaise','Robe à la française','Long pleats hang from the upper back and pass over the waist. The back can look loose even with a fitted foundation beneath.','Painting pleats only below the waist loses the defining upper-back release in this example.','Follow the two double folds from the neck down across the waist.','Show a robe à la française from behind. Keep skirt support fixed. Verify the double pleats run down from the back neck and hang past the waist.'],
      ['anglaise','Robe à l’anglaise','A closely shaped back exposes the narrow waist above the broader skirt. The excess at the skirt stays visually separate.','An open front and visible petticoat occur on more than one gown type. The rear cut matters.','Locate the point where the narrow back meets the skirt.','Fit the gown back to the waist in the manner of the selected anglaise. Retain skirt spread. Check that long floating back pleats no longer hide the waist.'],
      ['polonaise','Robe à la polonaise','Lifting portions of the overskirt creates rounded swags while revealing the lower layer. The fitted upper back stays visible.','Extra padding at the rear alone misses the lifted hem. Naming conventions for back drapery vary.','Follow the raised outer edge and compare the gold underskirt below it.','Use a fitted back and an overskirt drawn up by interior tapes. Keep the underlying skirt level. Trace the hanging swags to the lift points.']
    ],
    paint(b,m,w,d){
      const {cloth,folds,each,path,line,ink,gold}=b;
      cloth(`M-28 107H28 Q${w} 118 ${w} 266Q0 282 ${-w} 266Q${-w} 118 -28 107Z`,-w,2*w,m===2?3:0,()=>folds(-w,w,108,282,Math.round(2*w/d)));
      if(m===2){
        const a=w*.43;
        cloth(`M-27 106H27Q${w} 114 ${w} 212Q${a} 233 ${a} 164Q0 253 ${-a} 164Q${-a} 232 ${-w} 212Q${-w} 114 -27 106Z`,-w,2*w,0,()=>{
          each(()=>{for(let i=0;i<6;i++)path(`M${a} ${168-i*4}Q${a+8} ${223-i*d*.56} ${w} ${201-i*d*.56}`,null,'#b7d5be86',1.8)});
          for(let i=0;i<5;i++)path(`M${-a} ${165-i}Q0 ${240-i*d*.73} ${a} ${165-i}`,null,'#b7d5be86',2);
        });
      }
      each(()=>{
        cloth('M32 46Q55 48 69 109L39 119L20 69Z',29,41,0);
        line([[39,113],[69,103]],gold,5);
      });
      cloth('M-38 47Q0 54 38 47L26 108L0 119L-26 108Z',-38,76,0);
      if(m===0){
        cloth(`M-23 48H23L${w*.62} 273Q0 283 ${-w*.62} 273Z`,-w*.62,w*1.24,0,()=>{
          each(()=>{
            for(const t of [.45,.82])path(`M${d*t} 48L${w*.56*t} 283`,null,'#184656',4);
            for(const t of [.45,.82])path(`M${d*t+1.6} 48L${w*.56*t+2} 283`,null,'#91cfb4',2.6);
          });
        });
      }else{
        each(()=>path('M32 48Q24 77 13 112',null,'#a7c7af',1.7));
        line([[0,50],[0,117]],ink,1.5);
      }
    }
  });

  study({
    name:'Ottoman dress studies',group:'Robe openings and underlayers',selector:'Layer or cut',
    question:'Which layers show through an Ottoman robe when its long fronts part?',start:'ucetek',
    controls:['Cloth fullness/38 62/ px','Stripe spacing/7 19/ px'],defaults:[48,11],
    focus:[['Shirt and fine sleeve',35,77],['Gathered ankle',31,238],['Open skirt and side slit',40,178],['Short central opening',0,77]],
    links:[met('Gömlek undershirt',85548),met('Üçetek entari and şalvar',86566),met('Three-skirt robe',85541),
      ['The Met · Comparing entari and bindallı','https://www.metmuseum.org/essays/ottoman-wedding-dresses']],
    heading:'A robe can reveal the layers beneath it',
    evidence:'The Met documents Ottoman outfits that combine an undershirt, full trousers and an open robe. The selected three-skirt example has openings from the cuff toward the elbow. The bindallı study follows a different construction with a shorter front opening and a continuous lower skirt. These illustrations compare selected forms. They are not a reconstruction of one surviving ensemble.',
    experiment:'Find the pale shirt beneath the robe. Follow the trousers into the opening and side slits. Then check which lower edges disappear on the bindallı.',
    check:'Use the chosen collection record to establish occasion and date. Check layer order, sleeve openings, slits and which underlayers should be visible at a neutral pose.',
    rows:[
      ['gomlek','Gömlek undershirt','A light inner shirt supplies a separate surface beneath the neck and sleeve openings of an outer robe.','The pale silk example used here is only one construction. Opacity, fabric and whether it was tucked in varied.','Compare the pale shirt cuff to the darker robe opening.','Show the pale layered gömlek before adding the outer robe. Retain the figure scale. Verify which collar and cuff edges remain visible.'],
      ['salvar','Şalvar trousers','Wide legs draw toward the ankles. Their fullness remains visible through the gaps between robe panels.','The ankle finish and volume differ across examples. A single unbroken bell misses the two legs.','Trace each leg to a narrow lower edge.','Build a separate pair of full şalvar under the robe. Retain the feet and stance. Check both billowing legs and their ankle gathers.'],
      ['ucetek','Üçetek entari','The front opening and two high side slits divide this long robe into hanging sections. The trousers can be seen as the sections separate.','Three hanging panels do not mean three stacked skirts. Inspect the routes of the openings.','Follow the center opening down from the belt and find the shorter side gaps.','Make a three-skirt entari over the same shirt and trousers. Preserve the underlying layers. Verify the open front, high side slits and split sleeve ends.'],
      ['bindalli','Bindallı dress','A shorter front opening leaves the lower dress continuous. A wide skirt can still fall from the waist without side slits.','Gold ornament by itself does not identify a silhouette. Check the cut and object context separately.','Find where the front opening stops above the closed skirt.','Compare the selected bindallı silhouette with an open entari. Keep sleeve and waist landmarks aligned. Verify the shorter central opening and uninterrupted lower edge.']
    ],
    paint(b,m,w,d){
      const {cloth,each,folds,longSleeves,box,oval,line,belt,path,gold,paper,ink}=b;
      const A=w+20;
      const stripes=(W,mode=false)=>{
        for(let x=-W;x<W;x+=d)line([[x,36],[x,282]],mode?'#ffdda5a6':'#fff7e45c',mode?1.8:1);
      };
      each(()=>{
        cloth(`M0 111L34 111Q${A+15} 172 ${A-10} 225Q${A-12} 252 36 256L15 256Q0 232 0 174Z`,0,A,2,()=>{
          stripes(A);folds(0,A,120,255,7);box(0,248,77,8,gold);
        });
      });
      longSleeves(3,w*.4,152);
      cloth(`M-39 49Q0 36 39 49L${w} 140H${-w}Z`,-w,w*2,3,()=>{
        stripes(w,true);line([[0,42],[0,78]],ink,1.3);
      });
      if(m===1)belt(43,111,12,1);
      if(m<2)return;
      if(m===2){
        each(()=>{
          cloth(`M22 44L51 54L92 179L68 168L55 103L32 83Z`,22,75,1,()=>{
            stripes(95,true);line([[55,104],[69,168]],gold,3);
          });
          cloth(`M40 107L${A+12} 269L${A-14} 266L51 172Z`,40,A-31,1,()=>stripes(100,true));
          cloth(`M0 90L19 43L41 49L34 113L${A-27} 193L${A-7} 172L${A-22} 273L25 266L0 117Z`,0,A,1,()=>{
            stripes(A,true);line([[0,115],[26,269]],gold,3.8);
          });
        });
        belt(39,107,13,0);
        for(let i=0;i<4;i++)oval(0,91+i*4,2,2,gold,ink);
      }else{
        longSleeves(4,17,139);
        cloth(`M-39 48Q0 65 39 48L33 110L${A+12} 267Q0 280 ${-A-12} 267L-33 110Z`,-A,2*A,4,()=>{
          stripes(A+18);folds(-A,A,116,270,11);
          for(let j=0;j<5;j++)each(()=>{
            const x=17+j*8;
            path(`M${x} 256q-15 -28 0 -43t0 -35`,null,gold,1.8);
            for(let i=0;i<5;i++)oval(x+5*Math.sin(i),187+13*i,2,4,gold);
          });
          line([[0,56],[0,95]],gold,3);
        });
        belt(35,108,10,3);
      }
    }
  });

  study({
    name:'Selected South Asian forms',group:'Wrapped cloth and a tied robe',selector:'Construction',
    question:'How can one cloth make pleats, two loose legs or a crossing shoulder drape?',
    controls:['Lower spread/42 73/ px','Border depth/3 11/ px'],defaults:[58,7],
    focus:[['Front pleats and border',0,119],['Return between the legs',0,183],['Overlapping edge',0,143],['Upper tie and arm gathers',-32,89],['Hanging sash ends',0,153]],
    links:[['Impart Encyclopedia · Nivi drape','https://imp-art.org/articles/nivi-drape/'],
      ['Impart Encyclopedia · Dhoti','https://imp-art.org/articles/dhoti/'],
      ['Impart Encyclopedia · Mundu','https://imp-art.org/articles/mundu/'],
      met('Man’s robe with poppies',448247),met('Sash worn over a jama',448215)],
    heading:'Track one continuous edge, then identify the separate sash',
    evidence:'The first three studies compare selected wrapping methods. The Nivi example leads from waist pleats to a shoulder end. The illustrated dhoti loops a length back through the legs. The mundu study shows a lower wrap. The last two examples come from separate Mughal dress records and show a sewn robe and the sash worn over it. Variations in drape, occasion and region are extensive.',
    experiment:'Follow the border upward from the hem. Decide where the cloth passes behind another fold and where a second piece takes over. Compare the jama before and after the patka.',
    check:'Specify the intended region, period and form. Follow each complete edge through the wrap, identify separate garment layers and check that marks at the ties do not jump across folds.',
    rows:[
      ['nivi','Nivi sari drape','Front pleats direct fabric down from the waist. The free end crosses the torso and falls over the wearer’s left shoulder.','The Nivi is one sari drape. Other arrangements can change the direction of the end panel and the pleats.','Trace the highlighted border to the shoulder on your right.','Show a Nivi drape over the same fitted base. Keep the cloth continuous. Check the waist pleats, crossing end panel and wearer’s left shoulder.'],
      ['dhoti','Looped dhoti','A section passing between the legs and tucked at the back lets unstitched cloth fall in two loose spans.','Some dhoti styles wrap around the waist without the same loop. A stitched trouser seam would change the construction.','Look at the curved paths rising between the legs.','Drape the selected looped dhoti under the existing top. Preserve the stance. Trace the free section between the legs to the back tuck.'],
      ['mundu','Mundu wrap','Wrapping cloth around the lower body leaves an overlapping edge. A border can emphasize that return on the front.','There are many regional and community drapes. This unpleated lower wrap illustrates one arrangement.','Follow the single highlighted vertical edge over the broad uninterrupted cloth.','Use a lower mundu wrap with one border at the overlap. Keep the standing pose. Check the continuous lower edge and direction of the return.'],
      ['jama','Jama robe','A tied upper section and ample round skirt give a robe a distinct waist. Extra sleeve length can gather along the forearm.','The fastening side and neckline vary in surviving examples. Avoid treating this specimen as a universal rule.','Find the upper overlap, side tie and short ridges along the forearm.','Study the linked Mughal jama. Show a tied front, flared skirt and gathered sleeve length. Preserve the stance and verify the ties and continuous lower sweep.'],
      ['patka','Patka sash','A long sash wound around the robe creates a separate band with decorated ends hanging at the front.','A painted waistband loses the overlap, thickness and free ends of the cloth.','Trace the two hanging lengths below the darker waist band.','Add a separate patka over the same jama. Keep the robe opening. Check the layered turns around the waist and two visible front ends.']
    ],
    paint(b,m,w,d){
      const {cloth,folds,each,box,line,path,oval,rivet,gold,ink,paper}=b;
      if(m<3){
        each(()=>cloth('M29 45L47 53L64 95L38 102L20 72Z',22,45,2));
        cloth('M-34 45Q0 75 34 45L36 122H-36Z',-36,72,2);
        if(m===1){
          each(()=>{
            cloth(`M0 109L36 109Q${w+23} 182 ${w-9} 256L18 259Q0 194 0 176Z`,0,w,3,()=>{
              folds(0,w,117,260,5);
              path('M7 120Q15 221 74 223',null,'#934b31',d);
              path('M8 152Q18 242 64 244',null,'#fff2cd8a',3);
            });
          });
          cloth('M-14 112H16Q-2 176 7 211L-9 210Z',-14,30,3);
        }else{
          cloth(`M-34 109H34L${w} 262H${-w}Z`,-w,w*2,m===0?0:3,()=>{
            folds(-w,w,112,265,9);
            box(-w,245,2*w,d,m===0?gold:'#a75a3b');
            if(m===0){
              for(let j=-3;j<=3;j++)line([[j*2,112],[j*7,262]],'#174552',2.4);
            }else{
              line([[8,105],[12,263]],'#a75a3b',d);line([[2,107],[5,263]],paper,1.8);
            }
          });
          if(!m){
            cloth('M-37 113Q-4 93 17 42L45 51Q18 118 -36 137Z',-36,82,0,()=>{
              path('M-37 121Q2 91 23 37',null,gold,d);
              path('M-35 133Q13 112 39 42',null,gold,2.1);
            });
          }
        }
        return;
      }
      each(()=>{
        cloth('M8 128H42L35 269H17Z',10,35,3);
        cloth('M28 44L51 56L84 153L67 160L34 92Z',27,55,3,()=>{
          for(let j=0;j<9;j++)line([[45,116+j*5],[94,105+j*5]],'#b07a4b',2);
        });
      });
      cloth(`M-33 44L0 56L33 44L31 110L${w+16} 222Q0 242 ${-w-16} 222L-31 110Z`,-w,2*w,3,()=>{
        folds(-w-12,w+12,112,239,14);
        line([[16,44],[-28,77],[-30,108]],'#934337',3);
        path(`M${-w-14} 212Q0 235 ${w+14} 212`,null,'#934337',d);
      });
      path('M-30 77q-19 -13 -10 3l10 -3l-9 24',null,'#9b4640',2.5);
      if(m===4){
        for(const [x,y,a] of [[-12,189,-8],[9,168,10]]){
          cloth(`M${x-10} 108H${x+10}L${x+a+11} ${y}H${x+a-10}Z`,x+a-10,22,4,()=>{
            box(x+a-12,y-d-3,26,d,gold);
            for(let i=-1;i<=1;i++)oval(x+a+i*5,y-d-12,2,4,paper);
          });
        }
        b.belt(37,103,21,4);
        line([[-35,110],[36,116]],gold,2.3);
      }
    }
  });
})();
