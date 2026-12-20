// Mark studies use a repeatable field of paper grain. These are digital
// illustrations of visible differences, not pigment or conservation models.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange,source}=g.illustrator;
  const met=(label,id)=>['The Met · '+label,'https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-'+id];
  const chalk=met('Chalk and heightening','chalk'),charcoal=met('Charcoal and stumping','charcoal');
  // Draw through the same eye, feather and contour paths with different tips.
  // Leave grain tied to the sheet instead of regenerating dots each frame.
  function owl(mode,count,tooth){
    const sheet=['#f1e5ce','#eee2cc','#ddcfb3','#e5d3b3','#857e77','#bba58c'][mode];
    const dark=['#36383e','#131f26','#79624a','#803820','#182e3d','#382f2a'][mode];
    const mid=['#666056','#383432','#9b7860','#b54f2e','#b25b37','#9a442c'][mode];
    const light=mode===4?'#ffe9b7':mode===5?'#fff5dc':sheet;

    const jitter=random(197),dust=random(628);
    return source(368,322,c=>{
      c.fillStyle=sheet;c.fillRect(0,0,368,322);
      c.save();c.translate(184,152);
      c.lineCap=c.lineJoin='round';
      function mark(points,color,w,opacity=1){
        c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
        c.strokeStyle=color;c.lineWidth=w;c.globalAlpha=opacity;c.stroke();c.globalAlpha=1;
      }
      function circle(x,y,rx,ry,fill,edge,w=1){
        c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
        if(fill){c.fillStyle=fill;c.fill()}
        if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
      }
      const size=[1.05,3.8,.78,2.1,5.9,2.8][mode];
      const alpha=[.64,.72,.56,.58,.85,.67][mode];
      const face=new Path2D('M0 -63 C-35 -115 -116 -111 -120 -42 C-132 33 -34 93 0 124 C36 92 137 18 120 -49 C109 -112 33 -111 0 -63Z');
      // Outside ruff, then heart-shaped face, radial feathers and eyes.
      for(let j=0;j<count*4;j++){
        const a=tau*j/(count*4),u=Math.cos(a),v=Math.sin(a);
        const r=105+jitter()*29+Math.max(0,-v)*5;
        const x=u*(r+19),y=v*r;
        const tone=(mode===4&&j%6===1)?'#d8a35a':j%4?mid:dark;
        mark([[x*.69,y*.75],[x*.87+4*v,y*.96],[x,y]],tone,size*(.4+jitter()),alpha);
      }
      c.fillStyle=sheet;c.fill(face);
      c.lineWidth=size;c.strokeStyle=dark;c.stroke(face);
      c.save();c.clip(face);
      for(const side of [-1,1]){
        for(let i=0;i<count*2;i++){
          const a=tau*jitter(),u=Math.cos(a),v=Math.sin(a);
          const r=30+47*jitter(),l=7+jitter()*31;
          const point=m=>[side*(52+u*m),-20+v*m*1.35];
          const shade=(u+v*.45)*side;
          const tone=shade<-.3&&mode>=4?light:i%5===1?mid:dark;
          mark([point(r),point(r+l)],tone,size*(.14+jitter()*.57),alpha*(.22+.6*jitter()));
        }
      }
      c.restore();
      for(const side of [-1,1]){
        const x=53*side,y=-18;
        circle(x,y,33,33,sheet,mid,size*.8);
        for(let i=0;i<count;i++){
          const a=tau*i/count,r0=20+jitter()*4,r1=31+4*jitter(),u=Math.cos(a),v=Math.sin(a);
          const color=mode===4?i%4?'#e7b048':'#603726':i%3?mid:dark;
          mark([[x+u*r0,y+v*r0],[x+u*r1,y+v*r1]],color,size*.8,alpha);
        }
        // Fine tools build the pupil from close lines. The wider tools lay a mass.
        if(mode===0||mode===2){
          for(let j=-22;j<=22;j+=1.55){
            const l=Math.sqrt(22*22-j*j);
            mark([[x+j,y-l],[x+j,y+l]],dark,size*.82,.91);
          }
        }else circle(x,y,22,22,dark);
        circle(x-8,y-9,6.6,6.6,light);
        circle(x+9,y+10,2.3,2.3,light);
        for(let j=0;j<20;j++){
          const r=jitter()*9;
          mark([[10*side,-39+r],[53*side,-62+r],[96*side,-53+r]],j%3?mid:dark,size*.46,alpha*.67);
        }
        for(let j=0;j<count/3;j++){
          const a=jitter()*44;
          mark([[side*(15+a),42],[side*(a*.72+6),62+jitter()*26]],mid,.7*size,alpha*.42);
        }
      }
      const bill=new Path2D('M-14 3 Q0 -10 14 3L0 56Z');
      c.fillStyle=mode===4?'#e2a958':mid;c.fill(bill);
      c.strokeStyle=dark;c.lineWidth=size*.7;c.stroke(bill);
      mark([[-3,8],[-1,34]],light,size*.8);
      c.restore();
      // Scattered deposits increase with softer tips, then exposed tooth breaks the line.
      for(let i=0;i<2000*size;i++){
        const a=dust()*tau,r=86+63*dust();
        c.fillStyle=dark;c.globalAlpha=.06+dust()*.17;
        c.fillRect(184+1.12*r*Math.cos(a),152+r*Math.sin(a),.2+size*.22,.25+size*.15);
      }
      const grain=random(962);
      for(let i=0;i<tooth*430;i++){
        const q=grain();
        c.fillStyle=q>.91?dark:sheet;c.globalAlpha=.14+grain()*.44;
        c.fillRect(grain()*368,grain()*322,.6+grain()*.82,.35+grain()*.88);
      }
      c.globalAlpha=1;
    });
  }
  g.illustrator.owl=owl;
  series({
    group:'Dry drawing media',selector:'Medium',question:'How do I make plumage look drawn in powder instead of outlined in ink?',
    controls:['Mark count/40 176 8','Paper tooth/0 100 5/%','Detail window/Eye,Ruff,Beak'],defaults:[104,55,0],
    links:[met('Graphite','graphite'),charcoal,met('Metalpoint','metalpoint'),chalk,met('Pastel','pastel'),
      ['The Met · Peter Lely and the three chalks','https://www.metmuseum.org/art/collection/search/355537']],
    heading:'The same owl through six different drawing tools',
    evidence:'The Met distinguishes a fine stylus on prepared ground, graphite lines, loose charcoal particles, mineral chalks and sticks of powdered pastel. Actual marks overlap across these media. The model varies line width, light accents, scatter and exposed paper. Count controls one ring of marks around each eye as well as density in the feathers. The right view samples the very same drawing.',
    experiment:'Pin graphite. Compare charcoal at the same mark count, then inspect metalpoint. Switch the detail window to Ruff. Increase tooth and compare which strokes break into visible dots. Test a white accent against the tinted three-chalk paper.',
    rows:[
      ['graphite-point','Graphite point','Fine separate pencil lines can build a dark pupil while retaining delicate radiating strokes around it.',
       'At small sizes the narrow gaps can vanish and the point work may merge into a flat fill.',
       'Look for the thin parallel lines crossing the pupil in the enlargement.',
       'Build the darks from sharpened graphite marks. Preserve the subject’s silhouette and leave the light paper exposed.',
       'Check a magnified dark passage for separate strokes, then verify the same form reads at delivery size.'],
      ['charcoal-stick','Charcoal stick','A soft stick can deposit a deep mass with loose fragments at its edge. A few broad passes establish shadow quickly.',
       'Dense dark passages can swallow delicate separations between adjacent feathers.',
       'Compare the block of tone in the eye and the scattered dust around the ruff.',
       'Use broad charcoal masses with a few crumbling edges. Keep the existing expression and reserve the brightest details.',
       'Compare a dense dark area and a thin transition. Verify that only the chosen soft passages break into loose particles.'],
      ['metalpoint','Metalpoint','A narrow metal stylus leaves fine traces on an abrasive prepared ground. Repeated lines can describe small variations in tone.',
       'A brown line does not identify a particular metal. Different metalpoints can age to similar colors.',
       'Compare the quiet fine ruff with the much heavier charcoal version.',
       'Describe the same subject with fine metalpoint traces on a prepared surface. Preserve the outline and favor repeated lines over broad fills.',
       'Check that close inspection reveals narrow marks and that the darkest mass remains built from linework.'],
      ['red-chalk','Red chalk','Warm red chalk can combine a narrow contour with a softer, powdery band. One material can carry both structure and tone.',
       'An even red tint across crisp black lines misses the change in mark quality.',
       'Compare the cheek strokes with the edge of the beak.',
       'Build a single red-chalk study with a range of edge widths. Preserve the pose and exposed paper.',
       'Inspect the contour and interior tone at the same scale. Confirm a change of pressure and texture in addition to hue.'],
      ['soft-pastel','Soft pastel','Broad pigment strokes can place a bright highlight over a toned surface. Broken layers let neighboring colors sit side by side.',
       'Too many broad marks obscure the initial stroke direction and narrow light accents.',
       'Look at the gold and dark marks around the eye on gray ground.',
       'Place broad pastel strokes on a toned sheet. Keep the forms fixed and separate the local light and shadow colors.',
       'Verify that neighboring marks remain distinct in selected accents and that the surface still shows through softer passages.'],
      ['trois-crayons','Trois crayons','Red, black and white chalks separate warm turning planes, dark structure and light accents. The sheet supplies another middle value.',
       'Covering the whole sheet in white removes the useful middle tone.',
       'Find the white highlights, warm rings and nearly black pupil separately.',
       'Use red, black and white chalk on a middle-value paper. Retain the same proportions and reserve white for the key accents.',
       'Inspect the role of each chalk independently, then check that the paper remains visible between the lights and darks.']
    ],
    render(k,s,[mode,count,tooth,area]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const cv=owl(mode,count,tooth);
      head(s.title,'Synthetic dry marks');
      const [x,y]=[[131,134],[270,61],[184,184]][area],d=76;
      c.drawImage(cv,20,62,368,322);
      box(20+x-d/2,62+y-d/2,d,d,null,0,ivory,3);
      box(20+x-d/2,62+y-d/2,d,d,null,0,'#a94326',1.8);
      c.drawImage(cv,(x-d*.5)*2,(y-d*.5)*2,d*2,d*2,400,70,304,304);
      foot(count+' marks around each eye',['Eye','Ruff','Beak'][area]+'   ·   4× detail');
    }
  });
})();


// Preserve the same charcoal underdrawing across edits. Blur and erase only
// the portions touched by the live, angled tool footprint.
(() => {
  const g=window.guide;
  const {deg,tau,within,random,series,ivory,source}=g.illustrator;
  function ground(){
    return source(328,284,c=>{
      const r=random(864);
      c.fillStyle='#beaa8a';c.fillRect(0,0,328,284);
      for(let j=0;j<8000;j++){
        c.fillStyle=r()<.5?'#5c453519':'#fff0c52a';c.fillRect(r()*328,r()*284,.5+r()*1.7,.9);
      }
    });
  }
  function charcoalBase(paper){
    return source(328,284,c=>{
      const r=random(717);
      c.drawImage(paper,0,0,328,284);
      const outline='M82 88 Q77 51 142 44 Q238 29 244 81 L218 220 Q177 253 106 224Z';
      const stroke=(d,color,w)=>{
        c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(d));
      };
      c.fillStyle='#33271a4d';c.beginPath();c.ellipse(194,225,122,28,.073,0,tau);c.fill();
      const arc='M238 103 C314 64 308 199 224 198';
      stroke(arc,'#352f2d',24);stroke(arc,'#7e7363',16);
      stroke(arc,'#b3a78a',6);
      c.save();c.clip(new Path2D(outline));
      for(let i=0;i<850;i++){
        const x=70+r()*215,h=r()*251,w=.4+r()*3;
        c.globalAlpha=.05+r()*.4*(.15+Math.min(1,Math.abs(x-105)/85));
        stroke('M'+x+' '+h+' l-48 61','#1c191b',w);
      }
      stroke('M196 85 Q194 143 163 257','#362c2c',45);
      c.restore();c.globalAlpha=1;
      stroke(outline,'#362f29c9',2.4);
      c.beginPath();c.ellipse(163,77,80,29,-.035,0,tau);c.fillStyle='#3c342e';c.fill();
      c.strokeStyle='#e2d6ae';c.lineWidth=4;c.stroke();
      c.beginPath();c.ellipse(169,81,62,18,.01,0,tau);c.fillStyle='#241f22';c.fill();
    });
  }
  let sheet,base,fog;
  series({
    group:'Reworking a drawing',question:'How can I pull a highlight out of a dark sketch?',
    controls:['Strength/15 100 5/%','Tool width/8 54 2/ units','Tool angle/-35 35 5/°'],defaults:[85,36,15],
    links:[
      ['The Met · Lifting charcoal and spreading particles','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-charcoal'],
      ['The Met · Stumping and white chalk on toned paper','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-chalk']
    ],
    heading:'Remove material, redistribute it or add a new light',
    evidence:'Charcoal can be lifted from a sheet or spread with a stump. Heightening with white chalk adds a separate light pigment. The same angled tool crosses a band of hatching here. A softening filter stands in for spreading. Lifting restores the toned paper. Neither operation creates a highlight brighter than the sheet.',
    experiment:'Set Strength to 100 and apply each treatment to the side of the cup. Compare the brightest part of the stripe with the blank paper at the top. Turn the tool until it crosses the dark band.',
    rows:[
      ['charcoal-lift','Lifted charcoal','Removing loose dark particles lets the paper show through again. A toned support sets a limit on the recovered brightness.',
       'Stained or strongly bound media may resist lifting. The illustration assumes complete reversibility.',
       'Compare the lifted band with the paper outside the cup.',
       'Recover light by removing charcoal inside a selected edge. Preserve the paper tone and nearby strokes.',
       'Check that the brightest lifted patch matches the exposed support and that marks outside the pass stay intact.'],
      ['stumping','Stumping','Spreading particles across the intervening paper softens visible strokes and can darken adjacent light gaps.',
       'Too much spreading removes the directional marks and can dirty a clean edge.',
       'Inspect where the rubbed stripe crosses the diagonal hatching.',
       'Soften a narrow turning plane with a stump. Preserve the unblended accents and the shape boundary.',
       'Compare the treated and untreated hatch gaps. Check that the selected transition softens without a pale painted stripe.'],
      ['heightening','Chalk heightening','Opaque white on a middle tone can rise above the brightness of the untouched sheet.',
       'An unbroken white stripe may suggest a glossy surface even if the form should appear matte.',
       'Compare the chalk stripe with the paper and the light rim.',
       'Add restrained white-chalk heightening to the lit plane. Maintain the middle tone of the ground.',
       'Verify that the accents exceed the paper brightness only where the light calls for them.']
    ],
    render(k,s,[mode,strength,w,angle]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      sheet??=ground();base??=charcoalBase(sheet);
      if(!fog)fog=source(328,284,ctx=>{
        ctx.filter='blur(12px)';ctx.drawImage(base,0,0,328,284);
      });
      head(s.title,'One pass on toned paper');
      for(const i of [0,1]){
        const x=22+348*i;
        within(c,x,63,()=>{
          c.drawImage(base,0,0,328,284);
          if(!i)return;
          c.save();
          c.translate(138,162);c.rotate(angle*deg);c.beginPath();c.roundRect(-w/2,-51,w,102,w*.43);
          c.clip();c.rotate(-angle*deg);c.translate(-138,-162);
          c.globalAlpha=strength/100;
          if(mode<2)c.drawImage(mode?fog:sheet,0,0,328,284);
          else{c.fillStyle='#fffae5';c.fillRect(0,0,328,284)}
          c.restore();
        });
        word(i?['Lifted','Spread','Added white'][mode]:'Same underdrawing',x+164,377,17,ink,650,'center');
      }
      foot('Toned support','Tool width   '+w);
    }
  });
})();


// Compare the stage when a light area first appears. The recipe and outline
// are shared, so the gold paper can distinguish a reserve from opaque white.
(() => {
  const g=window.guide;
  const {mix,random,within,pane,series,ivory}=g.illustrator;
  const water=['The Met · Scraping watercolor and adding gouache','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-watercolor'];
  series({
    group:'Lights in a wash',question:'Should I leave the paper bare or paint light marks over the wash?',
    controls:['Glints/7 41 2','Width/45 130 5/%','Paper warmth/0 100 5/%'],defaults:[29,100,75],
    links:[
      ['V&A · Paper white and bodycolor','https://www.vam.ac.uk/articles/what-is-watercolour'],water,
      ['Winsor & Newton · What masking fluid protects','https://www.winsornewton.com/blogs/how-tos/watercolour-resist-painting-methods'],
      ['Harn Museum of Art · Wax resist','https://harn.ufl.edu/resources/watercolor-resist-painting/']
    ],
    heading:'The first wash can protect a light or cover it',
    evidence:'The left panel shows the untreated support under a clear strip at the top and the first wash below it. A reserve uses unpainted paper. Temporary masking protects small details. Wax stays on the page. Scraping can expose the dry support, while opaque gouache introduces another material. The turquoise mask and ragged scraped edges are explanatory choices.',
    experiment:'Set paper warmth to 100. Compare the glints against the top strip. Check which lights already appear on the left, which are still covered and which exceed the brightness of the final paper.',
    rows:[
      ['paper-reserve','Reserved paper','Painting around each light keeps the original sheet available as the brightest local area. The untouched gaps also carry the paper tint.',
       'Tiny scattered highlights can be difficult to steer around while keeping a wash even.',
       'Compare the warm glints with the untouched strip at the top of each sheet.',
       'Reserve paper for the brightest reflections. Preserve the existing wave rhythm and carry the sheet tint into every unpainted gap.',
       'Compare the reserved areas with the blank margin. They should match before and after the surrounding wash deepens.'],
      ['masking-fluid','Temporary masking fluid','A removable barrier preserves small islands of paper while a broad wash crosses them. Lifting the barrier reveals clean edges.',
       'An identical hard rim around every reflection can make a moving surface look cut out.',
       'The sea-green marks on the left uncover warm paper on the right.',
       'Show a temporary mask protecting the smallest lights through a continuous wash. Preserve the original spacing.',
       'Compare a masked stage with the final reveal. Verify the paper color returns and no mask tint remains in the highlights.'],
      ['wax-resist','Wax resist','Wax repels the water-based wash. A broken crayon mark leaves tiny passages where color can still enter.',
       'The wax remains in place. A later wash may fail to cover the same area again.',
       'Inspect the pale flecks broken by little blue gaps from the first wash onward.',
       'Use broken wax resist for scattered lights. Keep the wash direction and leave irregular pigment gaps within each mark.',
       'Check that the resist appears with the first wash and persists in the same locations through a darker passage.'],
      ['scraped-highlight','Scraped highlight','Removing a little dried surface can create sharp slivers of light across a finished dark passage.',
       'This is a graphic model. Physical scraping can damage the support or leave traces of staining pigment.',
       'The initial sea is uninterrupted. The finished sea has short, uneven cuts.',
       'Suggest scraped reflections after the wash is in place. Preserve the main wave shapes and limit the effect to thin broken marks.',
       'Compare before and after at high magnification. Check that the marks reveal paper-like light with irregular endpoints.'],
      ['gouache-accent','Gouache accent','An opaque stroke adds a new light on top of existing color. It can be brighter and cooler than the paper.',
       'Heavy covering paint can interrupt an otherwise transparent passage.',
       'At high paper warmth, compare the white marks with the warmer margin.',
       'Place small opaque highlights over the finished wash. Preserve the transparent passages and vary the stroke lengths.',
       'Check the underlying wash remains intact on a separate layer and the accents stay localized after reduction.']
    ],
    render(k,s,[mode,count,width,warm]){
      const {head,foot,c,box,word,line,oval,gradient,ink,path}=k;
      head(s.title,'Sea light on tinted paper');
      const paper='rgb(255,'+Math.round(255-warm*.32)+','+Math.round(255-warm*.92)+')';
      for(const i of [0,1]){
        const X=23+i*348;
        pane(k,X,59,326,282,paper,()=>{
          within(c,X,59,()=>{
            box(0,23,326,83,gradient(0,23,0,105,'#86bbb997','#e6a86044'));
            oval(198,62,28,28,paper);
            path('M0 68L54 61 74 87 129 98 180 109 268 78 310 94 339 94V130H0Z','#4673849c');
            box(0,105,326,182,gradient(0,105,0,285,'#579fa5bc','#16445bec'));
            const r=random(71),ink=random(39);
            for(let j=0;j<(i?117:56);j++){
              const x=r()*330-28,y=108+r()*175,w=7+22*r();
              line([[x,y],[x+w,y+1.5],[x+2*w,y]],r()>.5?'#12455b3b':'#fbe6b534',.5+2*r());
            }
            if(mode<=2||i)for(let j=0;j<count;j++){
              const t=rnd(j),x=t[0],y=t[1],half=t[2];
              if(mode===2){
                for(let z=0;z<half*1.6;z++)oval(x+(ink()-.5)*half*2,y+ink()*3.8,1+ink()*2,.45+ink(),'#fff6d8d9');
              }else if(mode===3){
                for(let n=0;n<3;n++)line([[x-half*ink(),y+n],[x+half*ink(),y+n-.5]],paper,ink()+.75);
              }else if(mode===0){
                path('M'+(x-half)+' '+y+' q'+half+' -4 '+(2*half)+' 1 q-'+half+' 5 -'+(2*half)+' -1Z',paper);
              }else line([[x-half,y],[x+half,y+.4]],mode===1?i?paper:'#5ee4c8':'#fffefa',mode===1?4:4.8);
            }
            function rnd(j){
              const v=random(223+j*64119),t=j/(count-1);
              return [198+(v()-.5)*(28+128*t),112+t*155+v()*3,width*(7+v()*12)/100];
            }
            if(i)path('M-3 179L16 186 41 188 38 205 66 215 58 234 109 240 113 257 145 288H-6Z','#163741');
          });
        });
        word(i?'Finished passage':'After the first wash',X+163,375,17,ink,650,'center');
      }
      foot('Paper sample at top',count+' glints');
    }
  });

  series({
    group:'Pigment textures',question:'Why does a wash dry into speckles or cauliflower-shaped edges?',
    controls:['Texture strength/10 100 5/%','Mark scale/55 150 5/%','Pattern seed/1 21'],defaults:[80,100,6],
    links:[
      ['Winsor & Newton · Watercolor granulation','https://www.winsornewton.com/blogs/guides/granulation-techniques-watercolour'],
      ['Worcester Polytechnic Institute · Backruns','https://davis.wpi.edu/~matt/courses/watercolor/properties.html'],
      ['Art Institute of Chicago · Homer’s watercolor spatter','https://archive.artic.edu/homer/resource/588']
    ],
    heading:'Look for a grain, a moving rim or a deposited dot',
    evidence:'Pigment can settle unevenly in paper texture. A backrun forms as wetter liquid moves into an area that is starting to dry, often displacing pigment toward a branching rim. Spatter introduces separate droplets. The model uses uneven patches, displaced contours and independent dots to isolate the clues. It does not simulate capillary flow.',
    experiment:'Compare the three samples at the same seed. Increase scale gradually. Look for an irregular edge around a paler center, then check whether the texture crosses an existing line of color.',
    rows:[
      ['granulation','Granulation','Some pigments settle into the paper texture. A single wash can contain an uneven, fine pattern of dark concentrations.',
       'Large identical speckles can resemble a printed dot screen. Actual effects vary with pigment and paper.',
       'Look for clustered blue deposits inside the soft-edged wash.',
       'Add restrained granulation inside the existing washes. Keep silhouette edges intact and vary the concentration with the paper grain.',
       'Inspect the same region at two scales. Verify clustered differences within the wash without artificial regular spacing.'],
      ['backrun','Backrun or bloom','A wetter patch entering a partly drying wash redistributes color. A branching dark rim can surround a lighter center.',
       'A new bloom in a focal smooth passage can steal attention or flatten the form.',
       'Trace the wandering dark line around the diluted center.',
       'Suggest one or two backruns in a damp passage. Keep the composition and the selected clean edges.',
       'Look for a localized paler interior with a broken darker rim. Compare against the same wash without the bloom.'],
      ['spatter','Spatter','Separate droplets add marks beyond a single brush edge. Varying the droplet sizes can suggest spray against a quieter wash.',
       'Even speckling everywhere can make a surface look dirty instead of directional.',
       'Follow the blue dots as they cross the pale line of the crest.',
       'Spatter a directional band of droplets around the crest. Preserve the main silhouette and keep distant areas quiet.',
       'Inspect the size distribution, direction and isolated marks outside the main stroke. Verify the texture recedes at thumbnail scale.']
    ],
    render(k,s,[mode,strength,scale,seed]){
      const {head,foot,c,box,word,line,oval,gradient,path,ink}=k;
      const r=random(seed*1009),q=scale/100,a=strength/100;
      head(s.title,'Synthetic watercolor texture');
      pane(k,20,57,680,338,'#f5e8ce',()=>{
        box(20,60,680,338,gradient(0,63,0,392,'#c7ddd5','#5693a5','#17485d'));
        const crest='M18 275 Q150 229 277 272 T544 265 Q607 241 707 257';
        path(crest+' V425H18Z','#1946568b');
        path(crest,null,'#cbe8d6a1',13);path(crest,null,'#f3d9ba8a',3);
        if(mode===0){
          for(let j=0;j<1850;j++){
            const x=22+r()*673,y=62+r()*331;
            const size=q*(.6+r()*2.9);
            c.globalAlpha=a*(.07+r()*.24);
            oval(x,y,size*1.4,size,'#073b5a');
            for(let i=0;i<5;i++){
              const u=x+(r()-.5)*8*q,v=y+(r()-.5)*5*q;
              oval(u,v,q*(.35+.7*r()),q*r()+.25,i%4?'#0c4263':'#fcf2d3');
            }
          }
        }else if(mode===1){
          for(const [x,y,size] of [[189,171,50],[331,237,88],[550,237,62]]){
            const rim=[];
            const u=r()*6,v=r()*6;
            for(let i=0;i<=224;i++){
              const a=i/224*Math.PI*2;
              const R=size*q*(1+.11*Math.sin(6*a+u)+.078*Math.sin(14*a)+.048*Math.sin(39*a+v)+r()*.04);
              rim.push([x+R*Math.cos(a),y+R*Math.sin(a)*.78]);
            }
            rim.push(rim[0]);c.globalAlpha=a*.48;
            line(rim,'#195175',4*q,'#d9ece2');
            c.globalAlpha=a*.19;line(rim,'#195175',10*q);
          }
        }else{
          for(let i=0;i<580;i++){
            const x=245+r()*394,y=257-(r()**2)*(.6+Math.sin((x-242)/400*Math.PI))*104;
            const R=q*(.8+5*r()**4);
            c.globalAlpha=a*(.2+.65*r());
            oval(x,y,R*.89,R,'#173952','#1d4b68',.65);
          }
        }
      });
      foot(['Deposits in the grain','A displaced pigment rim','Individual drops'][mode],'Pattern   '+seed);
    }
  });
})();


// A single curving brush path over a warm/cool underlayer. The impasto study
// computes a normal from a height field and shades it using a movable light.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,ivory}=g.illustrator;
  const paint=(name,term)=>['National Gallery · '+name,'https://www.nationalgallery.org.uk/paintings/glossary/'+term];
  function surface(mode,diameter,load,angle){
    const W=998,H=515;
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const q=c.getContext('2d'),img=q.createImageData(W,H),pix=img.data;
    const heights=new Float32Array(W*H),r=random(101);
    const t=load/100;
    for(let i=0;i<W;i++){
      const x=i/W,u=(x-.08)/.84;
      const center=H*(.51+.16*Math.sin(x*5.2+.63));
      const b=diameter*(.83+.18*Math.cos(3*x)+.07*Math.sin(13*x));
      const background=121+75*Math.sin(x*8.6);
      for(let j=0;j<H;j++){
        const a=j*W+i,z=(j-center)/b,edge=Math.abs(z);
        const grain=r(),weave=Math.cos(i*.59)*Math.sin(j*.55);
        const bristle=Math.sin(47*z+5*x)+.58*Math.sin(92*z+8*x)+.33*Math.sin(168*z);
        const sweep=u>.01&&u<1?Math.sqrt(Math.min(1,14*u,10*(1-u))):0;
        const distance=sweep*(1+.045*bristle)-edge;
        const warm=Math.cos(j*.021+i*.011)+.22*Math.sin(i*.065);
        const color=[background*.53+39+warm*8,83+warm*24+49*x,114+36*x-27*warm];
        if(distance>0){
          let opacity;
          if(mode===0){
            opacity=t*(.35+.24*distance+.076*bristle)*Math.min(1,distance*6);
          }else if(mode===1){
            // Carry streaks of the darker underpaint into the pale stroke.
            opacity=(.64+.15*bristle+.13*Math.cos(j*.029+i*.018))*t*Math.min(1,distance*4);
            const dragged=.43+.19*Math.cos(z*16);
            color[0]=mix(color[0],110+54*warm,dragged);
            color[2]=mix(color[2],179-37*warm,dragged);
          }else{
            opacity=.92;
            heights[a]=t*(Math.sqrt(distance)*18+bristle*1.14+Math.min(1,6*distance)*4);
          }
          for(let n=0;n<3;n++)color[n]=mix(color[n],[251,223,135][n],Math.max(0,Math.min(1,opacity)));
        }
        const noise=(2+weave)*4+(grain-.5)*16;
        for(let n=0;n<3;n++)pix[a*4+n]=color[n]+noise;
        pix[a*4+3]=255;
      }
    }
    if(mode===2){
      const vx=Math.sin(angle*deg),vy=-Math.cos(angle*deg);
      for(let i=1;i<W-1;i++)for(let j=1;j<H-1;j++){
        const a=j*W+i;
        const dx=(heights[a-1]-heights[a+1])/2,dy=(heights[a-W]-heights[a+W])/2;
        const d=(vx*dx+vy*dy+.65)/Math.sqrt((1+dx*dx+dy*dy)*(1+.65**2));
        const shade=106*(d-.65/Math.sqrt(1+.65**2));
        for(let n=0;n<3;n++)pix[a*4+n]+=shade;
      }
    }
    q.putImageData(img,0,0);
    return {image:c,section:Array.from({length:H},(_,j)=>heights[j*W+Math.floor(W/2)])};
  }
  g.illustrator.surface=surface;
  const items=series({
    group:'Paint body',question:'How do I make a painted stroke look raised when light moves across it?',start:'impasto',
    controls:['Stroke width/45 145 5/ units','Paint load/15 100 5/%','Light direction/-120 120 5/°'],defaults:[115,80,40],
    links:[paint('Scumble','scumble'),paint('Wet in wet','wet-in-wet'),paint('Impasto','impasto')],
    heading:'Separate optical mixing from surface relief',
    evidence:'The National Gallery describes scumbling as a thin lighter layer, wet-in-wet as paint mingling before drying, and impasto as built-up material that catches the light. The first two studies model color only. Impasto adds a height field and computes shading from the slope between neighboring samples. The side profile exaggerates this relief and has no physical scale.',
    experiment:'Match stroke width and load. Inspect the darker paint under the stroke in all three views. In Impasto, compare a light direction of zero degrees with 120 degrees. Follow the highlights across a single groove.',
    rows:[
      ['scumbling','Scumbling','Thin, lighter paint lets the darker underlayer influence the result. A broken stroke can lighten a region without hiding all its variation.',
       'A uniform opaque stripe covers the variation that makes the light veil useful.',
       'Find the color changes crossing the yellow stroke from one edge to the other.',
       'Scumble a thin lighter passage over the darker painting. Preserve the underlying shapes and leave some interleaved gaps.',
       'Compare the underlying value changes inside and outside the pass. Check that the marks lighten without fully concealing them.'],
      ['wet-oil-mixing','Wet paint pickup','A loaded brush traveling through still-wet paint carries some underlying color into the new stroke. Long streaks can connect the two.',
       'Overmixing can flatten color distinctions. These streaks illustrate pickup without simulating actual fluid transport.',
       'Follow the warm and cool streaks that run along the pass.',
       'Suggest wet-in-wet paint pickup within a single stroke. Keep the path and the two surrounding colors recognizable.',
       'Check that streaks follow the brush direction and that some distinct paint survives at each end.'],
      ['impasto','Impasto','Ridges of built-up paint catch light on one side and turn away on the other. The highlights should respond when the light moves.',
       'A baked highlight may appear stuck to the mark when the scene is relit. The model omits cast shadows and specular paint response.',
       'Move the light and compare the bands of shade with the fixed height profile.',
       'Build a ridged height pass that follows the brushwork. Preserve the painted colors and derive the normals from the surface.',
       'Render two lighting directions. Check that the bright side of the ridge changes while its profile and underlying color stay fixed.']
    ],
    render(k,s,[mode,w,load,a]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const {image,section}=surface(mode,w,load,a);
      head(s.title,'One stroke');
      box(20,57,680,338,ivory,7);
      c.drawImage(image,32,89,499,257.5);
      if(mode===2){
        c.setLineDash([5,4]);line([[281,89],[281,346.5]],ivory,1.3);c.setLineDash([]);
        line([[574,89],[574,346.5]],ink,1.2);
        line(section.map((z,i)=>[574+z*3,i*.5+89]),teal,2.1);
        word('Profile',613,373,16,ink,650,'center');
      }else{
        word(mode?'Mixed':'Thin film',612,224,17,ink,660,'center');
        word('Color only',612,251,15,teal,600,'center');
      }
      foot('Load   '+load+'%',mode===2?'Light   '+a+'°':'Fixed light');
    }
  });
  for(const item of items)item.off=v=>v[0]===2?{}:{3:'This color-only example has no relief. Select Impasto to move the light.'};
})();
