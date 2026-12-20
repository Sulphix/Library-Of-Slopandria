// Textile measurements, swatches and motif placement. No hidden random input.
(() => {
  'use strict';
  const {tools,series,models}=window.guide.atelier;
  const {PI,cos,sin,sqrt,min,round}=Math;
  const swatch=['Brooklyn Tweed · Measuring a swatch','https://brooklyntweed.com/pages/swatching-101'];
  const stretch=['Seamwork · Stretch percentage','https://www.seamwork.com/sewing-tutorials/how-to-determine-stretch-percentage-in-fabric'];
  // Cusick geometry in cm. Mean integrated area is determined by the constant
  // term in radius squared. Changing the harmonic leaves that area unchanged.
  models.drape=(coverage,count,amplitude)=>{
    const ratio=coverage/100,amp=amplitude/100*min(ratio,1-ratio);
    const radius=t=>sqrt(81+144*(ratio+amp*cos(count*t)));
    const lo=radius(PI/count),hi=radius(0);
    return {radius,lo,hi,area:PI*144*ratio,full:PI*144};
  };
  series({
    group:'Reading fabric drape',question:'Can two cloths hang differently even if their shadows cover the same area?',
    selector:'Measure',controls:['Ring coverage/12 88 2/%','Lobes/3 11','Ripple strength/10 96 2/%/Fraction of the available variation in squared radius.'],defaults:[50,6,70],
    links:[['Fashion and Textiles · Multidimensional analysis for fabric drapability','https://link.springer.com/article/10.1186/s40691-023-00352-w'],
      ['NC State · Drape coefficient and fold measurements (PDF)','https://mae.ncsu.edu/wp-content/uploads/sites/17/2016/08/JTIPart12008.pdf#page=4'],
      ['Materials · Simulated drape and physical measurements','https://www.mdpi.com/1996-1944/14/21/6259']],
    heading:'One number can miss the shape of the folds',
    evidence:'The Cusick method compares the projected shadow outside a support with the same area of flat cloth. This model uses a 30 cm sample on an 18 cm support, dimensions found in the cited research. Its simulated squared radius varies as a cosine. Positive and negative deviations cancel in area. Changing the number of folds can therefore leave coverage identical. This is a geometric illustration, not a prediction of a particular fiber.',
    experiment:'Set coverage to 50%. Pin a four-lobed outline. Increase to nine lobes and compare the measurements. Increase ripple strength without touching coverage.',
    check:'Compare equal samples and supports. Record the projected area after subtracting the support, the lobe count and the difference between outermost and innermost radii. Do not infer motion from one still.',
    rows:[
      ['drape-coefficient','Drape coefficient','The fraction of the unsupported ring covered by the shadow measures how far the cloth projects outward. A larger value means more spread.','Equal percentages can hide very different outlines. Support size and measurement conditions must match.','Change lobe count and watch the area fraction stay fixed.','Match the observed fabric shadow on an equal support. Preserve the sample radius. Subtract the support area from both projections and compare the resulting fractions.'],
      ['drape-nodes','Drape node count','Each outward lobe appears as a peak when radius is plotted around the sample. More peaks give a finer rhythm to the folds.','Small irregularities can inflate an automatic count. The synthetic contour here contains no noise.','Count the gold dots, then match them to the high points on the trace.','Adjust the number of major folds while preserving the original projected coverage. Count radial peaks on the same circular support and inspect the contour side by side.'],
      ['drape-depth','Radial fold depth','The difference between the longest and shortest radii describes how far the valleys cut into the contour.','One deep notch can dominate this range. A real sample may also have uneven spacing and asymmetry.','Push ripple strength up and watch the two radius bars separate.','Deepen the contour valleys without adding lobes. Preserve overall coverage. Compare maximum and minimum projected radii under the same test setup.']
    ],
    render(k,s,[mode,coverage,count,amp]){
      const {head,foot,box,oval,line,word,ink,gold,rust,teal,paper,c}=k;
      const {at,panel,cap,poly}=tools(k);
      const {radius,lo,hi,area,full}=models.drape(coverage,count,amp);
      head(s.title,'Synthetic overhead projection');
      panel(21,62,343,333);panel(380,62,316,333,ink);
      at(192,225,()=>{
        const point=t=>[radius(t)*10*cos(t),radius(t)*10*sin(t)];
        oval(0,0,150,150,'#fffdf7','#bc9571',1.8);
        poly(Array.from({length:540},(_,i)=>point(i*PI/270)),teal,ink,1.8);
        oval(0,0,90,90,'#d7e5df',ink,2);
        cap('Support',0,-4,129);cap('18 cm',0,20,129,teal);
        if(mode===1)for(let i=0;i<count;i++)oval(...point(i*2*PI/count),5,5,gold,ink,1.5);
        if(mode===2){
          line([[0,0],point(0)],gold,4);
          line([[0,0],point(PI/count)],rust,4);
        }
      });
      if(!mode){
        cap('Unsupported ring',538,114,264,paper,18);
        cap(coverage+'%',538,194,246,gold,46);
        box(416,223,246,19,'#385867',5);box(416,223,2.46*coverage,19,'#66bfad',5);
        cap(area.toFixed(1)+' cm² projected',538,288,264,paper,18);
        cap(full.toFixed(1)+' cm² flat',538,325,264,'#a5e0d1');
      }else if(mode===1){
        cap('Radius in one turn',538,115,268,paper,18);
        line([[406,153],[406,301],[673,301]],'#6d8d96',2);
        const point=t=>[406+267*t,301-(radius(t*2*PI)-9)*24];
        line(Array.from({length:405},(_,i)=>point(i/404)),'#95d4c7',2.4);
        for(let i=0;i<count;i++)oval(...point(i/count),4,4,gold);
        cap(count+' outward lobes',538,355,264,paper,20);
      }else{
        cap('Distance from center',538,111,276,paper,18);
        for(const [name,y,r,col] of [['Longest',153,hi,gold],['Shortest',234,lo,'#df8a6e']]){
          word(name,405,y,17,paper);word(r.toFixed(2)+' cm',670,y,17,paper,650,'right');
          box(404,y+17,265,14,'#365867',3);box(404,y+17,r/15*265,14,col,3);
        }
        cap('Range  '+(hi-lo).toFixed(2)+' cm',538,343,256,paper,20);
      }
      foot('Flat diameter  30 cm','Coverage  '+coverage+'%');
    }
  });

  models.purl=(mode,x,y)=>[false,y%2===1,x%2===1,(x+y)%2===1][mode];
  const drawLoop=(k,x,y,w,h,purl)=>{
    const {path,c}=k;
    const d=purl?`M${x-.47*w} ${y+h*.16} Q${x} ${y-h*.31} ${x+.47*w} ${y+h*.16}`:
      `M${x-.33*w} ${y-.52*h} Q${x-.32*w} ${y+.19*h} ${x} ${y+.42*h} Q${x+.32*w} ${y+.19*h} ${x+.33*w} ${y-.52*h}`;
    const t=min(w,h);
    path(d,null,'#153541',t*.53);
    path(d,null,purl?'#da9958':'#3e958a',t*.38);
    c.save();c.translate(-.04*w,-.08*h);
    path(d,null,purl?'#f8dca0':'#90d4b8',t*.116);c.restore();
  };
  series({
    group:'Knit and purl texture',question:'Why does a knitted cuff show columns while a scarf has horizontal ridges?',start:'rib-knit',
    selector:'Texture',controls:['Stitch width/14 36/ px','Row height/12 32/ px','Color key/One yarn,Mark bumps'],defaults:[25,21,1],
    links:[['Craft Yarn Council · Stockinette and seed stitch (PDF)','https://www.craftyarncouncil.com/files/CIP/CYC_CIP_Knit_Program.pdf#page=24'],
      ['Craft Yarn Council · Garter, stockinette and ribbing (PDF)','https://www.craftyarncouncil.com/files/CIP/CIPTeachersHandbook.pdf#page=14'],
      ['Craft Yarn Council · One-by-one ribbing (PDF)','https://www.craftyarncouncil.com/files/DiscoverPDFs/014_KRibk1p1.pdf#page=1']],
    heading:'Read what faces you',
    evidence:'A visible knit stitch looks like a V. The purl face shows a bump. The chart maps appearance on one face of the finished fabric. It is not a row-by-row working instruction. For example, knitting every row while turning a flat piece produces the alternating ridges of garter stitch. The symbols simplify yarn paths.',
    experiment:'Pin the ribbed swatch. Switch to seed stitch. Compare the next row up before turning off the color key to read the relief alone.',
    check:'Use the same yarn and scale. Compare knit faces and purl bumps on two adjacent rows, check the repeat along both axes and inspect the reverse.',
    rows:[
      ['stockinette','Stockinette stitch','Columns of interlocking V shapes give stockinette its smooth face. The reverse has rows of purl bumps.','The edges of plain stockinette can curl. A flat crop cannot predict an unsupported edge.','Follow a V-shaped column upward without changing texture.','Use a smooth stockinette face. Preserve the stitch scale. Check repeated V columns and distinguish the purl side on turned edges.'],
      ['garter','Garter stitch','Alternating rows of visible knits and purls form horizontal ridges. A flat piece can produce this by knitting every row and turning.','Working every round in a tube gives a different result because the same side keeps facing you.','Trace a complete row of bumps, then move one row higher.','Give the scarf horizontal garter ridges. Keep yarn weight and width. Verify that rows alternate across the whole piece.'],
      ['rib-knit','One-by-one rib','Alternating columns of knit and purl form lengthwise ridges with room to open sideways. This is a familiar cuff structure.','The mockup separates columns for reading. Actual contraction and recovery depend on yarn and tension.','Follow a highlighted column through the next row.','Build a one-by-one ribbed cuff on the same sleeve. Keep the yarn. Check that the columns align vertically and expand across the wrist.'],
      ['seed-stitch','Seed stitch','Every neighboring stitch changes face in both directions. The little bumps scatter across the surface instead of lining up in columns.','A skipped change can turn an area into ribbing. Textured yarn can hide individual bumps.','Check a two-by-two patch for diagonal pairs of matching symbols.','Use seed stitch on the same panel. Preserve stitch density. Inspect a two-by-two repeat and verify the bumps alternate across and up.']
    ],
    render(k,s,[mode,w,h,key]){
      const {head,foot,c,ink,box,word,teal,paper,line,path}=k;
      const {cap,panel}=tools(k);
      head(s.title,'Enlarged right-side symbols');
      c.save();box(25,65,387,314,ink,10);c.clip();
      const colors=key?null:(d,f,color,t)=>path(d,f,['#da9958','#3e958a'].includes(color)?'#bbaa8c':['#f8dca0','#90d4b8'].includes(color)?'#f5e1bd':color,t);
      for(let y=0;y<314/h+1;y++)for(let x=0;x<387/w+1;x++)
        drawLoop(key?k:{c,path:colors},25+x*w,65+y*h,w,h,models.purl(mode,x,y));
      c.restore();
      panel(427,65,271,314);
      cap('Face map',563,100,232);
      const d=23;
      for(let y=0;y<8;y++)for(let x=0;x<8;x++){
        const X=471+x*d,Y=116+y*d,p=models.purl(mode,x,y);
        box(X,Y,d-1,d-1,p&&key?'#a4532d':teal,2);
        line(p?[[X+5,Y+11],[X+16,Y+11]]:[[X+5,Y+5],[X+11,Y+16],[X+16,Y+5]],paper,2.2);
      }
      cap(key?'V  knit     —  purl':'Relief only',563,346,230,ink);
      foot('One cell  '+w+' × '+h+' px',key?'Bumps highlighted':'Single yarn color');
    }
  });
  models.gauge=(columns,rows,stitches,height)=>({w:10*columns/stitches,h:10*rows/height});
  series({
    group:'Knitted dimensions',question:'Why is a sweater the right width but too short?',start:'row-gauge',
    selector:'Measurement',controls:['Stitches per 10 cm/14 32','Rows per 10 cm/18 40','Pattern repeat/4 12/ stitches/Width of one contrasting motif.'],defaults:[20,28,8],
    links:[swatch,['Brooklyn Tweed · Swatching for repeat patterns','https://brooklyntweed.com/pages/swatches-201']],
    heading:'Width and height need different counts',
    evidence:'The swatch has 36 columns and 42 rows. Divide the number of stitches by stitches per 10 cm, then multiply by ten for width. Use rows for height. Matching one gauge does not guarantee the other. The sample assumes a flat, relaxed rectangle after finishing. Dense cables or blocking can change a real gauge.',
    experiment:'Start at 20 stitches and 28 rows per 10 cm. Increase only the row count per 10 cm. Check that width stays at 18 cm while height falls.',
    check:'Measure a finished swatch away from its edges. Record horizontal and vertical gauge separately and compare a full motif repeat with the planned dimensions.',
    rows:[
      ['stitch-gauge','Stitch gauge','More stitches in a fixed distance make each stitch narrower. The same number of columns then produces less width.','Counting a stretched or unwashed swatch can give a misleading finished size.','Read the horizontal measure. Leave the row gauge alone.','Correct the knitted panel width using horizontal gauge. Preserve the row count. Compare the predicted width with the finished swatch.'],
      ['row-gauge','Row gauge','More rows in ten centimeters make each row shallower. A fixed row count then yields a shorter piece.','Shortening can also move armhole shaping and repeated motifs. Correcting only the hem may leave them misplaced.','Change rows per 10 cm and compare the vertical measure.','Adjust the wearable length using row gauge. Retain the width. Check the positions of shaped rows against the actual measurements.'],
      ['repeat-gauge','Motif gauge','A motif occupies a number of stitches. Its physical width changes with both the repeat count and the stitch gauge.','Cable crossings and lace change local width. Measure the actual pattern instead of assuming plain stockinette gauge.','Find the width of one gold repeat, then check for a partial repeat at the right.','Size the repeat to the desired width. Keep the finished panel width. Test a complete motif after washing and label any remainder at the edge.']
    ],
    render(k,s,[mode,horizontal,vertical,repeat]){
      const {head,foot,box,line,ink,teal,rust,paper,word,c}=k;
      const {cap,panel,measure}=tools(k);
      const {w,h}=models.gauge(36,42,horizontal,vertical);
      const x=207-5.45*w,y=217-5.45*h,X=w*10.9/36,Y=h*10.9/42;
      head(s.title,'Fixed stitch and row counts');
      panel(18,62,381,330);panel(415,62,282,330,'#e1ece6');
      box(x,y,36*X,42*Y,ink);
      for(let i=0;i<36;i++)for(let j=0;j<42;j++){
        box(x+i*X,y+j*Y,X-.55,Y-.45,Math.floor(i/repeat)%2?'#2f8074':'#d99e58',.7);
      }
      if(mode!==1)measure(x,0,mode===2?repeat*X:36*X,y+42*Y+11,null);
      else{
        const a=x-12;line([[a-5,y],[a+5,y],[a,y],[a,y+42*Y],[a-5,y+42*Y],[a+5,y+42*Y]],rust,2);
      }
      const labels=['Width','Height','One repeat'],values=[w,h,10*repeat/horizontal];
      labels.forEach((name,i)=>{
        const Y=118+i*83;
        if(i===mode)box(424,Y-33,264,69,teal,6);
        word(name,443,Y-8,16,i===mode?paper:ink,600);
        word(values[i].toFixed(2)+' cm',444,Y+20,21,i===mode?paper:ink,650);
      });
      cap(36%repeat?36%repeat+' extra stitches':'Complete repeats',555,367,250);
      foot('36 stitches × 42 rows',Math.floor(36/repeat)+' complete repeats');
    }
  });

  models.extension=(base,pulled,returned)=>{
    const longest=base+pulled,rest=longest-returned*pulled/100;
    return {longest,rest,extension:100*pullRatio(longest),growth:100*pullRatio(rest)};
    function pullRatio(length){return (length-base)/base}
  };
  series({
    group:'Stretch and return',question:'Why does a stretchy costume go baggy at the knees?',start:'fabric-growth',
    selector:'Readout',controls:['Initial length/80 160 5/ mm','Added under load/10 80 5/ mm','Share of extension recovered/0 100 5/%/Measured after one chosen rest interval.'],defaults:[100,40,75],
    links:[stretch,['Seamwork · Knit stretch and recovery','https://www.seamwork.com/fabric-guides/guide-to-shopping-knits'],
      ['ASTM · Stretch properties of low-power knits','https://store.astm.org/d2594-20.html']],
    heading:'Use the right denominator for each question',
    evidence:'The sample has a relaxed length, a stretched length and a length after release. Stretch and residual growth use the relaxed length as their denominator. This lesson reports recovery as the fraction of the extra length lost again after release. For example, 100 mm extending to 140 and settling at 110 gives 40% stretch, 10% growth and 75% recovery. These are sample readings, not a standardized test procedure.',
    experiment:'Set the initial length to 100 mm and add 40 mm. Move return from 75% to 100%. The maximum length stays fixed. Which percentage drops to zero?',
    check:'Mark the same section and record the relaxed, extended and rested lengths. Match the pull, orientation and wait before comparing fabrics.',
    rows:[
      ['fabric-stretch','Stretch percentage','The extra length under a chosen pull, divided by the original length, expresses how far a fabric extends.','This says nothing about how hard the fabric was to pull or how much it returns after release.','Compare the original and extended bars, then change only return.','Specify the sample extension as a percentage of the relaxed length. Keep direction and load fixed. Verify the initial and fully stretched marks.'],
      ['fabric-recovery','Stretch recovery','The fraction of extra length that vanishes on release shows how much of that stretch the cloth gives back.','A measurement immediately after release may differ from one taken later. Match the waiting period.','Look at the part of the stretched bar missing after rest.','Compare recovery after the same extension. Keep the rest interval fixed and measure the returned length as a fraction of the extension.'],
      ['fabric-growth','Residual fabric growth','A swatch that stays longer after release has residual growth. Repeated bending can leave visible extra cloth at a joint.','One short stretch cannot predict a day of wear. Delayed recovery can reduce apparent growth.','Read the gap between the first and third bars.','Show how the same knee panel can retain extra length after movement. Preserve the relaxed size. Check the post-rest difference against that size.']
    ],
    render(k,s,[mode,base,pulled,returned]){
      const {head,foot,word,box,line,ink,teal,gold,paper,rust}=k;
      const {cap,panel,measure,stitch}=tools(k);
      const {longest,rest,extension,growth}=models.extension(base,pulled,returned);
      head(s.title,'One swatch · three readings');
      panel(20,66,463,319);
      const px=1.69,x=47;
      for(const [i,n,label] of [[0,base,'Initial'],[1,longest,'Under load'],[2,rest,'After rest']]){
        const y=114+94*i;
        word(label,x,y,17,ink,650);
        word(+n.toFixed(2)+' mm',456,y,17,ink,650,'right');
        box(x,y+11,n*px,24,i===1?'#345979':teal,2);
        for(let j=0;j<=15;j++)line([[x+n*px*j/15,y+12],[x+n*px*j/15,y+34]],'#c5e1d88c',1.8);
      }
      const a=mode===1?rest:base,b=mode===2?rest:longest;
      stitch([[x+a*px,128],[x+a*px,352]],rust,2);
      stitch([[x+b*px,211],[x+b*px,352]],rust,2);
      measure(x,a*px,b*px,354,null);
      panel(496,66,204,319,ink);
      cap(['Extension','Returned','Still longer'][mode],598,144,177,paper,19);
      cap(+[extension,returned,growth][mode].toFixed(1)+'%',598,205,172,gold,37);
      cap('Difference',598,265,172,'#b4d5cc');
      cap(+(b-a).toFixed(2)+' mm',598,298,173,paper,21);
      foot('Divide by  '+(mode===1?pulled:base)+' mm',mode===1?'Added length':'Initial length');
    }
  });

  // One asymmetric motif. Translate and reflect the entire tile, using
  // positive parity so negative grid coordinates follow the same lattice.
  models.tile=(m,i,j,w,h)=>[w*(i+.5+(m===2?Math.abs(j%2)*.5:0)),h*(j+.5+(m===1?Math.abs(i%2)*.5:0)),m===3&&i%2?-1:1,m===3&&j%2?-1:1];
  series({
    group:'Print repeats',question:'How do I stop a fabric print forming obvious straight rows?',start:'half-drop',
    selector:'Arrangement',controls:['Tile width/40 110 2/ px','Tile height/46 120 2/ px','Grid/Hide,Show'],defaults:[76,84,1],
    links:[['Spoonflower · Repeat options','https://support.spoonflower.com/hc/en-us/articles/204444650-Repeat-Options'],
      ['Adobe · Grid and stagger options','https://helpx.adobe.com/in/illustrator/desktop/paint-and-fill/create-and-edit-patterns/set-grid-repeat-options.html']],
    heading:'Move a tile without redrawing the motif',
    evidence:'A basic repeat translates the same tile. Half-drop offsets every other column by half a tile height. Half-brick offsets every other row by half a width. Mirror alternates reflections. A one-sided sprig makes the transformations legible. The garment crops the same repeat, so a symmetrical repeat can still look asymmetric on the body.',
    experiment:'Hold width and height fixed. Compare alternating rows and columns. Hide the guide grid and find the one large orange petal to check which copies are flipped.',
    check:'Test the repeat across a three-by-three tile field and the final pattern piece. Verify phase at boundaries, orientation of directional motifs and print scale.',
    rows:[
      ['straight-repeat','Straight print repeat','Copying a tile by its width and height aligns motifs along both axes. It sets up a clear grid.','Even a small high-contrast element can form a conspicuous stripe across the garment.','Track three orange petals in the same row.','Tile the original motif in a straight repeat. Preserve its orientation. Inspect the joins and any unintended lines across the finished coat.'],
      ['half-drop','Half-drop repeat','Lowering alternate columns by half a tile staggers neighboring motifs and interrupts continuous horizontal bands.','The true repeat spans two columns. Cropping to one can misalign the next panel.','Follow the horizontal guide into the adjacent column and find the next petal.','Use a half-drop repeat on the same fabric. Hold motif scale fixed. Check that the third column returns to the height of the first.'],
      ['half-brick','Half-brick repeat','Moving alternate rows sideways by half a width breaks up continuous columns and creates a brick-like rhythm.','A single center-front seam can interrupt the stagger. Check it on the assembled garment.','Compare the left edges of the second and third rows.','Shift every other row by half a tile width. Preserve vertical spacing. Check the repeat across two rows and the front join.'],
      ['mirror-repeat','Mirror repeat','Reflecting neighboring tiles lets a one-sided motif form paired shapes and alternating axes of symmetry.','Letters and emblems reverse too. Touching edges can create an unintended new motif.','Compare the direction of the large petal across each shared tile edge.','Mirror the asymmetric sprig across both tile edges. Keep the scale fixed. Verify the orientation of all four copies and the shapes formed between them.']
    ],
    render(k,s,[mode,w,h,grid]){
      const {head,foot,line,path,oval,box,c,ink,teal,paper,gold}=k;
      const {at,panel,cap,clip}=tools(k);
      head(s.title,'One sprig on paper and cloth');
      const motif=()=>{
        path('M-6 28Q-13 7 11 -16',null,'#f3d9a1',2.5);
        path('M-6 18Q-28 15 -22 -7Q-8 -7 -6 18Z','#6ebc9f');
        path('M-4 9Q11 -3 25 6Q10 19 -4 9Z','#9ed1aa');
        path('M1 -10Q-6 -26 15 -30Q28 -11 1 -10Z','#ed8847');
        oval(5,-14,4,4,gold);
      };
      const field=(width,height)=>{
        box(0,0,width,height,'#184656');
        for(let j=-1;j<height/h+1;j++)for(let i=-1;i<width/w+1;i++){
          const [x,y,a,b]=models.tile(mode,i,j,w,h);
          at(x,y,()=>{
            if(grid)box(-w/2,-h/2,w,h,null,0,'#e1e9de70',1.1);
            at(0,0,motif,a*min(w,h)/72,b*min(w,h)/72);
          });
        }
      };
      panel(400,60,293,330,'#e8e0cd');
      at(25,60,()=>{box(0,0,360,330,ink,8);c.clip();field(360,330)});
      at(413,87,()=>{
        const d='M96 0Q133 58 170 0L240 34L265 128L213 146L202 108L218 264H48L64 108L53 146L1 128L26 34Z';
        clip(d,()=>field(266,267));path(d,null,ink,2);
        line([[133,29],[133,263]],paper,2.4);
      });
      cap('Cropped front',545,378,250);
      foot('Tile  '+w+' × '+h+' px',['Aligned','Drop  '+h/2+' px','Offset  '+w/2+' px','Alternating reflections'][mode]);
    }
  });
})();
