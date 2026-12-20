(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,navy,red,mint,blue,glow,light,art,rect,circle,raster,icon,seal,gull,
    card,pane,bracket,mark,zoom,lineUp,rnd,center}=window.iconForms;
  const pictograms=['IBM Design Language · Pictogram design','https://www.ibm.com/design/language/iconography/pictograms/design/'];
  const usage=['IBM Design Language · Using pictograms','https://www.ibm.com/design/language/iconography/pictograms/usage/'];
  const ui=['IBM Design Language · UI icons','https://www.ibm.com/design/language/iconography/ui-icons/design/'];
  const size=['IBM Design Language · Icon sizes and strokes','https://www.ibm.com/design/language/iconography/ui-icons/usage/'];
  const contour=['Object recognition experiments · Outline shape','https://pubmed.ncbi.nlm.nih.gov/12184550/'];
  const view=['Object naming experiments · Viewpoint and foreshortening','https://pubmed.ncbi.nlm.nih.gov/9718963/'];
  const distinct=['McDougall and colleagues · Icon complexity and distinctiveness','https://pubmed.ncbi.nlm.nih.gov/11218339/'];
  function scene(m,t){
    if(!m)return icon(t?'light':'ferry',{detail:1,width:1.75});
    const a=art(48),color=m===2;
    const accent=color?sea:ink,highlight=color?red:ink;
    const line=(d,b=ink,w=1.6)=>a.line(d,w,b);
    if(t){
      if(color)a.fill(circle(31,16,10),glow);
      else line(circle(31,16,10));
      const body='M8 36L12 16H20L24 36Z';
      a.fill(body,'#ffffff');
      if(color)a.fill('M10 26H22L23 31H9Z',sea);
      else line('M10 26H22M9 31H23',ink,1.15);
      line(body);line('M16 21V23M6 36H28M10 16H22');
      a.fill('M9 11L16 5L23 11Z',color?red:ink);
      a.fill(rect(12,11,8,5),'#ffffff');
      line('M12 16V11H20V16M16 11V16');
      line('M4 13H7M5 8L8 9M6 18L8 17',highlight,1.25);
      a.fill(gull(10,3.8,29),accent).paths.at(-1).t=[1,0,0,1,24,0];
    }else{
      if(color)a.fill(circle(31,17,11),glow);
      else line(circle(31,17,11));
      const cabin='M10 25V17H14V12H22V17H32L35 25Z';
      a.fill(cabin,'#ffffff');line(cabin);line('M14 17H22M16 21H18M22 21H24M28 21H30');
      const hull='M5 25H43L36 35H10Z';
      a.fill(hull,color?sea:'#ffffff');line(hull,color?sea:ink);
      line('M8 29H37',color?'#ffffff':ink,1.2);
      line('M19 11V7M19 7H23',highlight,2);
      a.fill(gull(11,3.8,6),ink);
    }
    line('M4 39Q9 35.8 14 39T24 39T34 39T44 39M9 43Q14 39.8 19 43T29 43T39 43',accent,1.6);
    return a;
  }
  g.board({
    group:'Pictograms and icons',question:'When should a picture tell a little story and when should it be a simple tool icon?',
    selector:'Role',controls:['Subject/Ferry,Lighthouse','Raster width/12 96 4/ px'],defaults:[0,28],
    links:[ui,pictograms,usage],heading:'Choose the amount of information for the job',
    evidence:'IBM distinguishes compact interface icons from more descriptive pictograms, and separates restrained line drawings from expressive artwork. The three original drawings here show our own interpretations. The right view enlarges the pixels of a real rendered sample, so the proof can be compared at a common displayed width.',
    experiment:'Set the output to 12 pixels. Find the ship and then the sun behind it. Increase the output until the windows and waves separate. Compare the picture appropriate for a button with one appropriate for a poster.',
    rows:[
      ['utility-icon','Utility icon','A compact symbol keeps just the contour and a few features needed to locate a control.','Removing context can create ambiguity. A lighthouse might mean harbor, beacon or attractions.','Compare the isolated symbol and its enlarged pixels.','Draw a compact utility icon for the control. Preserve the subject’s most useful feature. Verify the action with its label at actual size.','Place the icon among real neighbors and collect first guesses. Check the narrowest gap at the smallest supported width.'],
      ['descriptive-pictogram','Descriptive pictogram','Fine lines let a larger image describe a subject in its setting, such as a ship on open water.','Transplanting the drawing into a small toolbar can merge the windows, rigging and waves.','Look at the small spaces above the waterline as you shrink the proof.','Draw a descriptive line pictogram in the same family. Keep the principal silhouette clear. Check fine lines at the intended output size.','Compare the scene with its utility version. Check which secondary details survive the actual delivery format.'],
      ['expressive-pictogram','Expressive pictogram','Flat color regions separate the main object from the distant sun and give a larger communication piece a distinct mood.','An accent can compete with the subject. A light patch may disappear in a monochrome version.','Compare the visual pull of the sun and the subject.','Build an expressive pictogram for the feature panel. Preserve the structural line drawing. Verify the subject remains visible without the accent palette.','Review the image beside the heading and in one ink. Inspect print or display output at the expected viewing size.']
    ],
    model(m,t,w){
      return {sample:scene(m,t),name:t?'Harbor lighthouse':'Ferry crossing',label:'Vector and enlarged raster',note:'Rendered source width',value:w+' px'};
    },
    draw(k,m,mode,t,w){
      card(k);card(k,370,60);
      center(k,'Vector source',187,99);center(k,w+' px proof',533,99);
      m.sample.draw(k.c,59,111,256);
      zoom(k,raster(m.sample,w),405,111,256,w<=24);
    }
  });

  // One handle is drawn inside the case, one changes only its contour and
  // one changes both contour and enclosed negative space.
  function caseStudy(mode,size,radius,silhouette){
    const base=rect(2,8,20,13,radius),a=art();
    const handle=rect(7,8-size,10,size+2,1.65),cut=rect(9,10-size,6,Math.max(0,size-2),.75);
    if(silhouette){
      if(mode)a.fill(handle+(mode===2&&size>2?cut:''),ink,{rule:'evenodd'});
      return a.fill(base,ink);
    }
    if(mode)a.fill(handle+(mode===2&&size>2?cut:''),ink,{rule:'evenodd'});
    a.fill(base,sea);
    if(!mode)a.line('M8 '+(10+size)+'V10H16V'+(10+size),1.6,'#ffffff');
    a.line('M5 10V19M19 10V19',1.2,'#ffffff');
    return a;
  }
  g.board({
    group:'Defining features',question:'Does the picture still look like luggage when its surface details disappear?',start:'handle-counter',
    selector:'Feature location',controls:['Handle height/2 6 0.5/ units','Case radius/0 5 0.5/ units'],defaults:[5,2],
    links:[contour,distinct],heading:'A silhouette is a diagnostic drawing',
    evidence:'Object recognition research finds that outer shape alone can be ambiguous, especially for manufactured objects. This exercise removes surface paint and preserves physical openings. It isolates the information carried by the outline and internal gaps. It does not measure recognition. Ask unfamiliar readers before assigning the mark a public meaning.',
    experiment:'Look only at the solid right panel. Move the handle outside the case and open its middle. Reduce handle height until the opening closes. Compare against a sign for a package.',
    rows:[
      ['internal-cue','Surface detail','A painted handle can suggest luggage while keeping a compact bounding box.','If the identifying mark lives entirely in the paint, the remaining contour can be an ordinary rectangle.','Follow the white shape in the left view. Locate its equivalent in the right view.','Separate painted detail from silhouette. Keep the rectangular footprint. Check whether the object can be named with surface marks hidden.','Compare full art, solid contour and one-color artwork. Identify exactly which feature the contour loses.'],
      ['projecting-feature','Protruding feature','Moving the handle above the case changes the outer boundary, so the handle survives as a visible bump.','A small solid protrusion can look like a battery terminal. The contour may still support several objects.','Compare the top edge of the two cases with the surface-only design.','Give the defining feature a distinct outer contour. Retain the main body. Verify that the new protrusion does not resemble a competing object.','Check against battery, parcel and bag neighbors. Ask viewers what they see before describing the intended use.'],
      ['handle-counter','Open handle','An opening inside a projecting handle gives a clue about how it is held. This cue survives the loss of surface paint.','The hole disappears when the handle is shallow or the raster is too small. Wheel and strap details cannot always make up for it.','Trace the white space inside the handle while reducing its height.','Open the gap beneath the handle. Preserve the outer profile and a usable stroke. Verify the hole survives the smallest export and one-ink rendering.','Inspect the gap at actual size in both polarities. Compare first guesses with a filled handle.','silhouette test icon negative opening luggage bag suitcase'],
    ],
    model(m,h,r){
      return {sample:caseStudy(m,h,r,false),shadow:caseStudy(m,h,r,true),name:'Luggage study',label:'Paint removed at right',
        note:m?'Handle projects':'Handle inside',value:'Opening '+(m===2?h-2:0)+' units'};
    },
    draw(k,m){
      card(k);card(k,370,60);
      center(k,'Surface details',187,106);center(k,'Solid material',533,106);
      m.sample.draw(k.c,57,105,260);m.shadow.draw(k.c,403,105,260);
    }
  });

  // Orthographic box projection. Bow faces positive Z. The elevated oblique
  // proof projects the same hull and deck coordinates as the elevations.
  function vessel(mode,beam,tiers,solid=false){
    const a=art(48),yaw=[0,Math.PI/2,Math.PI*.32][mode],tilt=mode===2?.33:0;
    const dx=Math.cos(yaw),dz=Math.sin(yaw);
    const project=([x,y,z])=>[x*dx-z*dz,(x*dz+z*dx)*Math.sin(tilt)-y*Math.cos(tilt)];
    const faces=[];
    const shape=(pts,color)=>faces.push([pts.map(project),solid?ink:color]);
    function box(x,z,b,h,y,color,factor=1){
      function ring(y,scale){
        return [[x-b*scale,y,z-h*scale],[x-b*scale,y,z+h*scale],[x+b*scale,y,z+h*scale],[x+b*scale,y,z-h*scale]];
      }
      const top=ring(y[1],1),low=ring(y[0],factor);
      if(mode!==0)shape([low[2],low[3],top[3],top[2]],color[0]);
      if(mode!==1)shape([low[1],low[2],top[2],top[1]],color[1]);
      if(mode===2)shape(top,color[2]);
    }
    box(0,0,beam/2,7,[0,2.4],[sea,ink,mint],.78);
    for(let i=0;i<tiers;i++){
      const b=beam*.43-i*.32,h=5.1-i*.7,y=2.4+i*1.7;
      box(0,-.8,b,h,[y,y+1.7],['#acd8cb','#78b8b2','#ebf1df']);
      if(!solid){
        if(mode!==0)for(let j=-2;j<=2;j++){
          const z=-.8+j*h*.34,d=h*.1;
          shape([[b,y+.53,z-d],[b,y+1.22,z-d],[b,y+1.22,z+d],[b,y+.53,z+d]],ink);
        }
        if(mode!==1)for(let j=-1;j<=1;j++){
          const x=j*b*.6,d=b*.16;
          shape([[x-d,y+.53,h-.8],[x-d,y+1.22,h-.8],[x+d,y+1.22,h-.8],[x+d,y+.53,h-.8]],ink);
        }
      }
    }
    const y=2.4+tiers*1.7;
    box(0,-2.5,beam*.14,1,[y,y+1.5],[red,'#8e351e',glow]);
    const pts=faces.flatMap(o=>o[0]);
    const extents=i=>[Math.min(...pts.map(p=>p[i])),Math.max(...pts.map(p=>p[i]))];
    const [x0,x1]=extents(0),[y0,y1]=extents(1);
    const s=42/Math.max(x1-x0,y1-y0);
    for(const [pts,color] of faces){
      const xy=pts.map(([x,y])=>rnd(24+(x-(x0+x1)/2)*s,4)+' '+rnd(24+(y-(y0+y1)/2)*s,4));
      const d='M'+xy.join('L')+'Z';
      a.fill(d,color);
      if(solid)a.line(d,.17,ink);
    }
    return a;
  }
  g.board({
    group:'Object viewpoint',question:'Should the ferry symbol face me or show its long side?',start:'profile-view',
    selector:'Projection',controls:['Hull width/5 11 0.5/ units','Cabin decks/1 3 1'],defaults:[8,2],
    links:[pictograms,view],heading:'Try a different view before adding more detail',
    evidence:'Research on naming familiar objects found that viewpoint can affect recognition. IBM favors straight-on and profile views for its pictograms. This example projects one simplified 3D ferry orthographically, fitting each result into a square. The oblique variant shows depth through visible faces. None use perspective convergence.',
    experiment:'Reduce the hull width while looking along the length of the boat. Switch to the side and see which dimension disappears. Check the silhouette to decide whether the extra faces contribute useful information.',
    rows:[
      ['front-view','Front view','Looking along the ship’s length exposes the beam, stacked decks and compact symmetry.','The hull length vanishes in projection. A bow can resemble a bus without a waterline or other context.','Vary hull width and inspect the front of the cabin.','Try the front elevation in a square icon. Preserve the hull-to-deck proportions. Verify the ship is distinguishable from ground transport.','Compare the silhouette with neighboring transport icons and check whether context changes its interpretation.'],
      ['profile-view','Profile view','A side elevation reveals the long hull and separates the stack from the bow along the horizontal axis.','The beam is hidden, and the long form may look thin in a square. Fine deck strips can merge.','Inspect the visible cabin tiers and the horizontal hull. The small inset shows the hidden width.','Use a side elevation to show the vessel’s length. Preserve the hull and stack silhouette. Verify cabin strips remain distinct at target size.','Inspect the side view next to a frontal option and compare at the same outer bounds. Confirm neither requires unexplained detail.','orthographic silhouette viewpoint ferry side elevation'],
      ['oblique-view','Oblique projection','Showing two sides and part of the top can distinguish a volume from a flat rectangle.','Extra edges occupy the same limited pixels. A raised angle may conflict with a family of flat profile signs.','Compare the newly visible top faces with the solid version.','Construct an oblique symbol from the same object geometry. Keep parallel edges parallel. Check the added faces remain legible and fit the family.','Review the flat silhouette and smallest exported rendering. Remove faces that obscure the outline without adding useful information.']
    ],
    model(m,b,t){
      return {sample:vessel(m,b,t),shadow:vessel(m,b,t,true),name:'Projected ferry',label:'Same hull · 14 units long',note:'Beam '+b+' units',value:t+' cabin '+(t===1?'deck':'decks')};
    },
    draw(k,m,mode,b,t){
      card(k);card(k,370,60);
      center(k,['Front elevation','Side elevation','Oblique view'][mode],187,104);center(k,'Silhouette',533,104);
      m.sample.draw(k.c,65,112,244);m.shadow.draw(k.c,411,112,244);
      k.box(493,355,80,b*2.35,mint,5,sea,1.1);
      k.word('Plan',447,371,14,sea,600);
    }
  });
  window.iconForms.vessel=vessel;

  const family=['clock','bag','box','pin','chart'];
  const grids=[16,20,24,28,32];
  function harmonize(mode,width,size){
    const weights=grids.map(n=>mode?width:width*24/n);
    const drawings=family.map((subject,i)=>icon(subject,{width:weights[i],detail:mode===2&&i===2?0:1,
      cap:mode===2?'round':i%2?'square':'round',join:mode===2?'round':i%2?'miter':'round'}));
    return {drawings,weights:weights.map(w=>w*size/24)};
  }
  g.board({
    group:'Family consistency',question:'Why does a new set of imported icons look uneven at the same display size?',start:'normalized-weight',
    selector:'Import rule',controls:['Target weight/1 2.5 0.25/ on 24','Display width/16 44 2/ px','Inspect/Clock,Bag,Box,Pin,Chart'],defaults:[1.75,28,1],
    links:[size,ui,pictograms],heading:'Review the row as well as each symbol',
    evidence:'IBM documents grid, padding, stroke width and corner rules by icon size. This artificial import models mixed coordinate systems with the same numeric stroke. A source stroke of two on a 16-unit square scales to three at 24 pixels. A normalized family can still need changes to joints, complexity and optical weight.',
    experiment:'Choose a display width of 24. Compare the predicted stroke widths in the lower row. Normalize them, then simplify the box and compare the corner joins on the bag and pin.',
    rows:[
      ['grid-weight','Source grid mismatch','An equal numeric stroke spans a larger fraction of a small source grid. Scaling mixed files to the same width exposes the mismatch.','Source dimensions alone cannot predict perceived darkness. Filled areas, line density and optical adjustments also matter.','Compare the 16-unit clock with the 32-unit chart.','Audit source grids and stroke units before combining icon packs. Preserve silhouettes. Verify predicted and rendered widths at the shared output size.','Calculate output width times source stroke divided by viewBox width for uniformly scaled strokes. Inspect actual rendered edges too.'],
      ['normalized-weight','Normalized weight','Converting each stroke to a common drawing scale keeps the nominal thickness steady across the row.','Even a perfectly matched thickness can make a complex box look denser than an open clock.','Read the calculated output strokes, then judge the areas between them.','Normalize stroke widths in a shared coordinate space. Preserve intended outlines. Verify actual size alongside the existing family.','Measure straight segments at a common scale. Inspect the remaining differences in junction density, terminal shape and corners.','consistent icon family line width imported pack styles'],
      ['family-rules','Shared drawing rules','Common cap and join styles help the icons look related. Removing a redundant box seam also opens the center.','Strict consistency can erase a meaningful distinction. Keep deviations that help a reader tell two symbols apart.','Compare the sharp tip of the pin and the tape across the box before and after.','Define family rules for caps, joins and detail density. Preserve defining features. Check exceptions in a full row and in isolation.','Inspect corners and crossings at target size, then ask users to match the icons to their meanings. Record intentional exceptions.']
    ],
    model(m,w,s,i){
      const {drawings,weights}=harmonize(m,w,s);
      return {sample:drawings[i],drawings,weights,name:'Inspect '+family[i],label:'Widths before antialiasing',note:'Target width '+s+' px',value:'Stroke '+rnd(weights[i])+' px'};
    },
    draw(k,m,mode,w,s,chosen){
      card(k,25,60,670,327);
      center(k,'Original drawing grids',360,100,500,18);
      const step=127;
      m.drawings.forEach((a,i)=>{
        const x=106+step*i;
        if(i===chosen)k.box(x-58,111,116,253,'#eef5f1',9,sea,1.2);
        center(k,grids[i]+' units',x,143,107,16,sea);
        a.draw(k.c,x-48,156,96);
        center(k,rnd(m.weights[i])+' px',x,276,116,16);
        const bitmap=raster(a,s);
        k.c.save();k.c.imageSmoothingEnabled=false;k.c.drawImage(bitmap,x-s*.65,322-s*.65,s*1.3,s*1.3);k.c.restore();
      });
    }
  });
})();
