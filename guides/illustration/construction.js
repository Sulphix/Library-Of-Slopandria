// Observational drawing uses deliberately imperfect copies of an original teapot.
(() => {
  const g=window.guide;
  const {deg,tau,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  const observation=['Palomar College · Observation and proportion','https://pressbooks.palomar.edu/art102/chapter/observation/'];
  const elements=['Palomar College · Positive and negative spaces','https://pressbooks.palomar.edu/art102/chapter/elements-of-art-principles-of-design/'];
  const model=[156,72];
  // The colored copy is shaded. The contour drawing has the identical landmarks.
  function pot(k,r,h,study,guides,sketch){
    const {c,ink,line,oval,box,path,gradient,rust,teal}=k;
    const shell=sketch?'#f9f4e7':gradient(-r,-50,r,40,'#8fc5ba','#418e88','#216565');
    const firing=sketch?muted:'#1b484e', weight=sketch?1.8:2.5;
    const hole=sketch?ivory:'#f3dfb9',tip=[r+53,-h],heel=[r*.8,6];
    const handle=-(r+14);
    oval(handle,-8,40,47,shell,firing,weight);
    oval(handle,-8,26,32,guides&&study===3?'#ffc769':hole,firing,weight);
    // Upper and lower edges of the upturned spout.
    path('M'+r*.46+' -7 Q'+(r+20)+' 1 '+(r+39)+' '+(-h-5)+' l28 10 Q'+(r+28)+' '+(34-h*.18)+' '+r*.69+' 37Z',shell,firing,weight);
    oval(...tip,15,4,sketch?hole:ink,firing,weight,.34);
    oval(0,0,r,64,shell,firing,weight);
    // Lid and foot leave the side extrema of the body visible.
    box(-r*.53,55,1.06*r,13,shell,3,firing,weight);
    oval(0,-57,r*.59,11,shell,firing,weight);
    oval(0,-72,10,9,sketch?hole:orange,firing,weight);
    const band=sketch?muted:ivory;
    for(const dir of [-1,1])path('M'+(-r*.95)+' '+(dir*18)+' Q0 '+(dir*18+13)+' '+r*.95+' '+(dir*18),null,band,2);
    for(let i=-3;i<=3;i++)oval(r*i*.24,4-4*(i/3)**2,5,8,sketch?null:ivory,band,1.5,.4*i);
    if(!sketch)path('M'+(-r*.65)+' -33 Q'+(-r*.42)+' -51 -8 -47',null,'#ffffff8e',6);
    if(!guides)return;
    const dot=p=>oval(...p,4.7,4.7,rust,ivory,1.2);
    const dashes=(points,color=rust)=>{
      c.setLineDash([6,4]);line(points,color,1.9);c.setLineDash([]);
    };
    if(study===0){
      dashes([[-r,-64],[r,-64],[r,64],[-r,64],[-r,-64]]);
      line([[-r,92],[r,92]],rust,2);
      line([[-r,86],[-r,98]],rust,2);line([[r,86],[r,98]],rust,2);
      line([[-r+128,85],[-r+128,98]],teal,3);
      line([[-r-8,-64],[-r-8,64]],teal,2.4);
      for(const q of [-1,1])line([[-r-12,64*q],[-r-4,64*q]],teal,2.4);
    }else if(study===1){
      dashes([[0,-108],[0,105]],teal);
      dashes([[tip[0],-108],[tip[0],105]]);
      line([[0,94],[tip[0],94]],teal,2);
      dot(tip);dot([tip[0],94]);dot([0,94]);
    }else if(study===2){
      dashes([heel,[r+68,6]],teal);
      c.beginPath();c.arc(...heel,33,Math.atan2(tip[1]-6,tip[0]-heel[0]),0);
      c.lineWidth=3;c.strokeStyle='#ffcb74';c.stroke();
      line([heel,tip],rust,3);dot(heel);dot(tip);
    }else{
      // The unpainted wedge is limited by an imaginary line to the opening.
      c.save();c.globalAlpha=.88;
      path('M'+r*.55+' -54 Q'+r*.91+' -34 '+r*.973+' -15 Q'+(r+22)+' -20 '+(r+39)+' '+(-h-5)+'Z','#ffc769',rust,1.6);
      c.restore();
    }
  }
  series({
    group:'Observational checks',question:'Why does my copied teapot look wrong when the outlines seem close?',
    controls:['Sketch body width/116 180 4/ px','Sketch spout rise/32 96 4/ px','Construction guides/Off,On'],
    defaults:[136,40,1],
    links:[observation,elements,['Hope College · Measuring apparent angles','https://sites.google.com/hope.edu/basicdrawing-art114/demoslectures/sighting']],
    heading:'Judge one relationship at a time',
    evidence:'Sighting compares positions on the image plane from a fixed viewpoint. Palomar’s drawing exercises use one observed dimension as a unit and a vertical reference to locate other points. Here the rounded body supplies a height of 128 drawing units. The lid and foot are excluded. Both views use the same scale. The gold wedges are estimates that help you look at the empty shapes.',
    experiment:'Hide the guides first. Match the body and spout by eye. Reveal the guides and check the gap at the handle, the offset of the tip and its incline. The reference uses a width of 156 and a rise of 72.',
    rows:[
      ['comparative-measure','Comparative measurement','One known height becomes a ruler. Counting it across the body shows a width error even when the copy is a different size.',
       'Including the lid in only one measurement changes the unit and invalidates the comparison.',
       'The green tick on the lower ruler marks one body height. Match the leftover width.',
       'Use the subject’s body height as one unit. Preserve the viewpoint and fit the width to the observed ratio.',
       'Check that two clearly marked landmarks keep the same separation in body heights before and after scaling.'],
      ['plumb-line','Plumb line','Dropping a vertical through the spout locates its tip relative to the center of the lid. This isolates a sideways placement error.',
       'Equal horizontal offsets cannot tell you whether the spout is too high.',
       'Adjust spout rise alone. The dotted vertical through the opening stays put.',
       'Drop a vertical through the most distant tip. Keep the center axis fixed and correct the horizontal offset.',
       'Compare horizontal distances from the fixed axis, then independently check the endpoint heights.'],
      ['angle-sighting','Angle sighting','A sighting stick compares the inclination between two points with a level line. The spout can have the right length and the wrong tilt.',
       'Changing both endpoints can preserve the angle while moving the whole feature.',
       'Follow the red diagonal from its body mark to the center of the spout opening.',
       'Measure the projected slope between two visible anchors and adjust the feature while preserving its root.',
       'Overlay the observed line on the corrected drawing. Verify its slope and the positions of both endpoints.'],
      ['negative-space','Negative space drawing','The holes and gaps around a familiar object become unfamiliar shapes. Comparing them can expose a handle or spout drawn from memory.',
       'A gap can match even when both bordering forms are misplaced. Check the outside silhouette as well.',
       'Compare the gold wedge above the spout with the opening inside the handle.',
       'Use the empty shapes between parts as drawing guides. Preserve the overall silhouette and correct the interior openings.',
       'Fill the openings temporarily with a contrasting tone. Check their contours against the reference, then remove the fill.']
    ],
    render(k,s,[mode,w,h,guides]){
      const {word,ink,box,head,foot,teal}=k;
      head(s.title,'Reference and adjustable sketch');
      for(const [i,[width,rise]] of [model,[w,h]].entries()){
        const x=184+352*i;
        box(x-162,57,324,335,i?ivory:'#f3dfb9',8);
        word(i?'Your sketch':'Study object',x,85,17,ink,660,'center');
        within(k.c,x,224,()=>pot(k,width/2,rise,mode,guides,i));
        const angle=Math.atan2(rise+6,53+.1*width)/deg;
        const caption=[(width/128).toFixed(2)+' heights across',width/2+53+' units from center',angle.toFixed(1)+'° above level',i?'Check the two gaps':'Handle and spout'][mode];
        word(guides?caption:'Guides hidden',x,371,17,teal,650,'center');
      }
      foot('Compare a single body and spout',guides?'Guides visible':'Try it by eye');
    }
  });
})();


// A small fish cartoon can be transferred at full scale, or squared up for enlargement.
(() => {
  const g=window.guide;
  const {deg,tau,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  const fish=[
    'M-99 -46 Q-70 -36 -48 -13 C-15 -54 60 -55 105 0 C59 55 -14 54 -48 13 Q-70 36 -99 46 Q-82 0 -99 -46Z',
    'M-26 -30 Q-21 -69 12 -70 L34 -41','M-16 33 Q3 67 25 61 L38 39',
    'M63 -30 Q29 0 63 30','M10 -4 Q8 21 -24 22 Q-17 1 10 -4Z',
    'M77 -8 A6 6 0 1 0 65 -8 A6 6 0 1 0 77 -8','M104 0 Q92 1 87 7',
    'M-95 -34 L-55 -6','M-90 0 L-53 0','M-95 34 L-55 6'
  ];
  for(const x of [23,36])for(let y=-26;y<30;y+=14)fish.push('M'+x+' '+y+' q-16 7 0 14');
  let dots;
  function perforations(){
    if(dots)return dots;
    dots=[];
    const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
    for(const d of fish){
      curve.setAttribute('d',d);
      const n=curve.getTotalLength(),count=Math.ceil(n/6);
      for(let i=0;i<count;i++){
        const {x,y}=curve.getPointAtLength(n*i/count);
        dots.push([x,y]);
      }
    }
    return dots;
  }
  g.illustrator.fish=fish;
  series({
    group:'Transferring a design',question:'How do I move a detailed drawing to a fresh surface?',
    controls:['Design rotation/-45 45 5/°','Transfer progress/20 100 5/%','Design scale/70 105 5/%'],defaults:[-15,85,100],
    links:[
      ['National Gallery · Full-size cartoons','https://www.nationalgallery.org.uk/paintings/glossary/cartoons'],
      ['National Gallery · Evidence in Raphael’s paintings','https://www.nationalgallery.org.uk/research/publications/studying-raphael/studying-raphael-drawings-and-cartoons'],
      ['The Met · Anselmi’s pricked cartoon','https://www.metmuseum.org/art/collection/search/420449'],
      ['University of Delaware · Pouncing and squaring','https://sites.udel.edu/artcons/kress/historical-materials-techniques/entry/7153/']
    ],
    heading:'Identify the marks left on the receiving sheet',
    evidence:'In this context a cartoon is a full-size preparatory drawing. The National Gallery reports dots beneath parts of a Raphael painting and notes that he changed the design as he painted. A stylus can leave a groove or transfer a coating. Squaring instead maps one cell at a time between grids of matching proportion. The two sheets are separated here for inspection. Progress reveals a left-to-right strip.',
    experiment:'Set progress to 100 and keep the angle fixed. Look at the eye and fin. Which transfer leaves dots, an uninterrupted dark contour or a pale ridge? Compare both grids to check the enlargement.',
    rows:[
      ['pouncing','Pounced transfer','Tiny holes along the outline admit charcoal dust. The receiving sheet gets a chain of points to join.',
       'Sparse holes can miss a tight bend or confuse two nearby contours.',
       'Compare the holes on the left with the separate dark dots on the right.',
       'Transfer the design with evenly distributed pounce marks. Preserve the scale and protect tight turns.',
       'Check that points follow both edges of each thin feature before connecting them. Inspect the smallest enclosed area.'],
      ['chalk-transfer','Chalk-backed tracing','Pressure along the line delivers material from a coated back to the sheet beneath. The copy can have a continuous colored contour.',
       'Pressure elsewhere can transfer unwanted smudges. This study assumes a clean backing.',
       'Trace the continuous red line around the lower fin.',
       'Show a red chalk transfer of the outline on a fresh support. Preserve orientation and size.',
       'Overlay the source and verify alignment at the eye and tail. Look for uninterrupted lines and unwanted deposits.'],
      ['incised-transfer','Indented tracing','An uncoated stylus can press a groove into a soft ground. Grazing light makes the indentation readable as a light and dark edge.',
       'With flat lighting or a hard support a shallow groove can disappear.',
       'Enlarge the right sheet and look for the pale lip beside the darker groove.',
       'Render a shallow traced impression without colored outlines. Keep the drawing geometry and one consistent light direction.',
       'Compare under raking and diffuse light. Verify that only the relief supplies contrast at the groove.'],
      ['squaring-up','Grid enlargement','Corresponding squares preserve the position of each feature while the cell size changes. Here the destination is twice the linear size.',
       'Using different horizontal and vertical scale factors stretches every contour.',
       'Find the eye on each grid. Count columns from the left and rows from the top.',
       'Enlarge the design using corresponding square cells. Preserve aspect ratio and cell count.',
       'Check the same normalized positions inside at least three cells. Verify that both axes grew by the same factor.']
    ],
    render(k,s,[mode,angle,progress,scale]){
      const {head,foot,c,box,word,ink,oval,line,path,teal}=k;
      head(s.title,'Original fish design');
      for(const i of [0,1]){
        const x=184+352*i, factor=mode===3&&!i?.5:1,d=131*factor;
        box(x-162,57,324,335,i?'#ead9b9':ivory,8);
        word(i?'New support':mode===3?'Small drawing':'Cartoon',x,85,17,ink,660,'center');
        if(mode===3){
          for(let j=0;j<=8;j++){
            const t=d*(j/4-1);
            line([[x+t,236-d],[x+t,236+d]],'#948268',.9);
            line([[x-d,236+t],[x+d,236+t]],'#948268',.9);
          }
        }
        const sweep=x+2.6*(progress-50);
        c.save();
        if(i){c.beginPath();c.rect(x-140,94,140+sweep-x,284);c.clip()}
        within(c,x,236,()=>{
          if(!i||mode===3)for(const d of fish)path(d,null,ink,2.4);
          if(mode===0){
            for(const p of perforations())oval(...p,i?1.65:1.55,i?1.65:1.55,i?ink:ivory,i?'#41362755':ink,.9);
          }else if(i&&mode===1){
            for(const d of fish)path(d,null,'#a6482e',2.1);
          }else if(i&&mode===2){
            for(const d of fish)path(d,null,'#907357',2.5);
            c.translate(.25,1.8);
            for(const d of fish)path(d,null,'#fff6df',1.8);
          }
        },angle*deg,scale*factor/100);
        c.restore();
        if(i&&progress<100)line([[sweep,106],[sweep,368]],teal,1.4);
      }
      foot(['Powder through holes','Red chalk on the reverse','Light across a groove','Matching 8 × 8 grids'][mode],
        mode===3?'2× enlargement':'Same size');
    }
  });
})();


// In a level pinhole view, project (R cos a, y, D - R sin a) onto the page.
// Completing the square gives an ellipse whose center lies below the projected
// center of the original circle. The side silhouette touches the extrema in x.
(() => {
  const g=window.guide;
  const {tau,mix,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  function circularSection(r,h){
    const d=640,f=d,den=d*d-r*r;
    const rx=f*r/Math.sqrt(den),ry=f*h*r/den,cy=76+f*h*d/den;
    const project=a=>[224+f*r*Math.cos(a)/(d-r*Math.sin(a)),76+f*h/(d-r*Math.sin(a))];
    return {rx,ry,cy,project};
  }
  g.illustrator.circularSection=circularSection;
  series({
    group:'Round objects',question:'Why does the rim of my drawn cup look pinched?',
    controls:['Rim below eye level/30 100 5/ units','Canister length/105 155 5/ units','Radius/55 110 5/ units'],
    defaults:[75,145,85],
    links:[
      ['BYU–Idaho · Draw cylinders and compare ellipse openings','https://courses.byui.edu/art110_new/art110/week01/cylinder.html'],
      ['City Tech · Cross contours in still life','https://openlab.citytech.cuny.edu/woolley-comd1103sp17/files/2017/04/Foundations-DRAWING-SP17-WEEK-11-assignments.pdf#page=1'],
      ['Columbia GSAPP · Projection geometry','https://smorgasbord.cdp.arch.columbia.edu/modules/13-arch-drawing/13-2_projection/']
    ],
    heading:'Draw the whole circle before hiding a section',
    evidence:'Each horizontal section of the canister projects as an ellipse. Here a level view keeps the sides parallel. The bottom sits farther below the horizon, so its opening is taller. The right comparison moves both projected ellipses onto one center without changing their size. The percentages compare ellipse height to width.',
    experiment:'Set the top near eye level. Pin the image and lower the object. Compare the openings on the right, then switch to wrapped bands and follow the curvature down the same canister.',
    rows:[
      ['ellipse-opening','Ellipse opening','The closer a horizontal rim is to eye level, the flatter its image. The sides meet the ellipse at a tangent, avoiding sharp corners.',
       'A tilted rim or a pitched camera changes the apparent axes. This construction assumes a level view.',
       'Compare the green rim with the wider opening in orange at the base.',
       'Construct the rims of a cylindrical prop from one level viewpoint. Keep its radius constant and relate each opening to the horizon.',
       'Check that rim width is consistent, the lower ellipse opens farther below eye level and the sides meet both without corners.'],
      ['draw-through','Draw-through construction','Finishing the hidden back half of a circular base helps place both contact points before any lines are erased.',
       'Leaving rear guides at final ink weight makes an opaque object look transparent.',
       'Follow the dashed half of the base between the two side walls.',
       'Construct the complete hidden contours of the base on a separate guide layer. Preserve the visible side contacts.',
       'Toggle the guides. The visible front half must stay continuous and the hidden rear arc must disappear from the final ink.'],
      ['cross-contour','Cross contours','Repeating a section along the object describes the turning surface. A straight horizontal mark across the front would flatten it.',
       'Too many bands can read as surface decoration rather than form.',
       'Trace the pale bands below the green rim. Their centers hang lower than their ends.',
       'Wrap contour bands around the same curved package. Preserve the outer profile and eye level.',
       'Verify that each band follows its local section, steepens toward the lower edge and ends at the silhouette.']
    ],
    render(k,s,[mode,h,len,r]){
      const {head,foot,c,box,word,line,oval,gradient,ink,rust,teal}=k;
      const x=224,X=542,Y=215;
      const a=circularSection(r,h),b=circularSection(r,h+len);
      head(s.title,'Level perspective');
      box(22,56,674,338,ivory,7);
      c.setLineDash([6,5]);line([[42,76],[405,76]],muted,1.3);c.setLineDash([]);
      word('Eye level',414,82,15,muted,600);
      const shell=gradient(x-r,0,x+r,0,'#427e7d','#90beb0','#246160','#224950');
      function arc({rx,ry,cy},rear,fill,edge,width=2){
        c.beginPath();c.ellipse(x,cy,rx,ry,0,rear?Math.PI:0,rear?tau:Math.PI);
        if(fill){c.fillStyle=fill;c.fill()}
        if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
      }
      const coating=mode===1?'#e1e9de':shell;
      box(x-a.rx,a.cy,2*a.rx,b.cy-a.cy,coating);
      arc(b,false,coating,rust,3);
      if(mode===1){
        c.setLineDash([6,5]);arc(b,true,null,rust);line([[x,a.cy],[x,b.cy]],ink,1.2);c.setLineDash([]);
        for(const e of [a,b])line([[x-e.rx,e.cy],[x+e.rx,e.cy]],ink,1.1);
      }
      if(mode===2){
        for(let i=1;i<6;i++)arc(circularSection(r,h+i*len/6),false,null,i===3?'#ffc66d':ivory,i===3?8:3);
      }
      for(const q of [-1,1])line([[x+q*a.rx,a.cy],[x+q*b.rx,b.cy]],ink,2.4);
      oval(x,a.cy,a.rx,a.ry,'#ecdbaf',teal,3.8);
      oval(x,a.cy,a.rx*.91,a.ry*.75,'#214f52');
      if(!mode){
        for(const e of [a,b]){
          for(const q of [-1,1])oval(x+q*e.rx,e.cy,4,4,ivory,ink,1.8);
        }
      }
      word('Aligned openings',X,133,18,ink,650,'center');
      line([[X-125,Y],[X+125,Y]],muted,1);
      for(const [i,e] of [a,b].entries()){
        oval(X,Y,e.rx,e.ry,null,i?rust:teal,2.6);
        word((i?'Base   ':'Rim   ')+(e.ry/e.rx*100).toFixed(1)+'%',X,303+i*31,18,i?rust:teal,670,'center');
      }
      foot('Opening = height ÷ width','Center at a shared distance');
    }
  });
})();


// Unit vectors for three orthogonal projections and two front-preserving obliques.
// Distances here are lengths in an illustrative drawing, independent of any camera specs.
(() => {
  const g=window.guide;
  const {deg,tau,mix,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  function basis(mode){
    const yaw=deg*(mode===2?27:45);
    const el=[Math.asin(1/Math.sqrt(3)),19*deg,31*deg][mode];
    const u=Math.SQRT1_2*(mode===4?.5:1);
    return mode>=3?[[1,0],[0,-1],[u,-u]]:
      [[Math.cos(yaw),Math.sin(yaw)*Math.sin(el)],[0,-Math.cos(el)],[Math.sin(yaw),-Math.cos(yaw)*Math.sin(el)]];
  }
  g.illustrator.basis=basis;
  series({
    group:'Parallel projection',question:'How do I draw a diagonal view that stays measurable from front to back?',
    selector:'Projection',
    controls:['Body depth/60 130 5/ units','Body width/165 225 5/ units','Body height/100 150 5/ units'],defaults:[115,210,135],
    links:[
      ['De Anza College · Pictorial projections (PDF)','https://www.deanza.edu/dmt/documents/books/egd_lamit/EGD_Chapter_13.pdf#page=5'],
      ['Sacramento State · Axonometric drawings','https://athena.ecs.csus.edu/~ysuh/EGTextbook/Ch5-Axonometric-Projection.html'],
      ['University of Asia Pacific · Oblique drawing (PDF)','https://www.uap-bd.edu/ce/Handouts/Shaika/Doc/6.%20Oblique%20Drawing.pdf#page=1']
    ],
    heading:'Separate the object dimensions from the projected axis scales',
    evidence:'In these parallel projections a receding set of edges never converges. The first three views cast the camera body perpendicularly onto a picture plane. The axis scales on the right are the lengths of projected unit vectors. This is a true isometric projection with a factor near 0.816. An isometric drawing is also often constructed at full scale. The two oblique views preserve the front face and project depth at 45 degrees.',
    experiment:'Match the body dimensions across the five views. Compare the three unit lengths, then the lens shape. Pin Cavalier and switch to Cabinet. The front circle stays round while the depth on the page halves.',
    rows:[
      ['isometric-projection','Isometric projection','Equal shortening along all three principal axes lets you carry one projected unit around the object. A round lens appears elliptical.',
       'Equal axis scales say little about distances in other directions. A diagonal may project at a different scale.',
       'Check that the three lengths printed beside the equal-unit guide agree.',
       'Construct an isometric projection of the prop. Preserve the modeled edge lengths and avoid convergence.',
       'Project a unit vector on each principal axis. All three image lengths must match. Verify that opposite edges stay parallel.'],
      ['dimetric-projection','Dimetric projection','Two axes share a scale. This shallower view keeps the width and depth equally shortened while showing more of the front.',
       'Reusing the horizontal factor for vertical measurements changes the object’s proportions.',
       'Compare the width and depth units against the longer height unit.',
       'Choose a dimetric projection with equal shortening for width and depth. Preserve the object proportions in space.',
       'Measure a projected unit on each axis. Confirm exactly two equal lengths and no convergence.'],
      ['trimetric-projection','Trimetric projection','Turning and tilting unequally can give each principal axis a different amount of shortening. That makes one face easier to inspect.',
       'A single ruler no longer works across axes. Ratios must follow the actual projected directions.',
       'Compare the width of the striped side panel with the area left for the lens.',
       'Use a trimetric view to favor the front while keeping the side readable. Preserve the physical dimensions.',
       'Measure all three projected unit lengths. Check that they differ and that each edge follows its own scale.'],
      ['cavalier-projection','Cavalier projection','The front stays square to the page. A full-size diagonal carries depth, so the lens remains a circle.',
       'Full-length receding edges can make a deep casing look stretched.',
       'Increase depth and trace the long diagonal beside the striped panel.',
       'Use a cavalier drawing with a full-scale front and full-scale diagonal depth. Keep the original dimensions.',
       'Compare one unit drawn vertically, horizontally and along the receding direction. Confirm the face circle stays circular.'],
      ['cabinet-projection','Cabinet projection','Using half the depth on the page keeps the face undistorted while shortening the side panel.',
       'Reading that side directly with the front scale underestimates physical depth by half.',
       'Compare the side panel with Cavalier at the same body depth.',
       'Use a cabinet drawing of the same object. Preserve the front dimensions and halve the drawn depth.',
       'Overlay the two front faces after aligning their origins. Check the receding axis is half as long at the same angle.']
    ],
    render(k,s,[mode,d,w,h]){
      const {head,foot,c,box,word,line,oval,gradient,ink,teal,rust}=k;
      const E=basis(mode),[X,Y,Z]=E;
      const p=(a,b,z)=>[0,1].map(i=>[234,229][i]+(a-w/2)*X[i]+(b-h/2)*Y[i]+(z-d/2)*Z[i]);
      const poly=(ps,fill)=>line([...ps,ps[0]].map(t=>p(...t)),ink,2.4,fill);
      const plane=(o,x,y,draw)=>{
        c.save();c.transform(...x,...y,...o);draw();c.restore();
      };
      head(s.title,'One camera body');
      box(20,55,680,338,ivory,7);
      // The visible side and top are painted before the lens barrel.
      poly([[0,h,0],[w,h,0],[w,h,d],[0,h,d]],'#e4b571');
      poly([[w,0,0],[w,h,0],[w,h,d],[w,0,d]],'#42817e');
      plane(p(w,h,0),Z,[0,-Y[1]],()=>{
        for(let i=1;i<8;i++)box(d*i/8-2,14,4,h-28,'#255855',2);
        box(d/2-12,32,24,17,ink,4);box(d/2-8,37,16,6,'#fae2b2',2);
      });
      plane(p(0,h,0),X,Z,()=>{
        box(11,d*.5-10,46,22,'#895238',5,ink,1.8);
        oval(w-23,d*.5,12,12,orange,ink,2.1);
        line([[79,d-12],[w-35,d-12]],ink,2);
      });
      plane(p(0,h,0),X,[0,-Y[1]],()=>{
        box(0,0,w,h,'#376d6e',0,ink,2.5);
        box(0,0,w,29,'#ffd7a0',0,ink,2);
        box(10,6,40,17,ink,3);box(14,9,23,10,'#769492',1);
        box(w-43,10,31,9,rust,2);
        for(let x=10;x<w-7;x+=7)line([[x,h-12],[x,h-5]],'#b2d8be',2);
        oval(w-24,48,7,7,orange,ink,2);
      });
      const R=(h-24)*.46;
      // Successive parallel faces approximate a short cylindrical barrel.
      for(let z=0;z>=-24;z-=2)plane(p(w*.5,h*.43,z),X,[0,-Y[1]],()=>{
        oval(0,0,R,R,z%6?'#182c35':'#435556',ink,2);
        if(z===-24){
          oval(0,0,R*.87,R*.87,'#d7c6a5');
          oval(0,0,R*.77,R*.77,ink);
          oval(0,0,R*.59,R*.59,gradient(-8,-20,1,25,'#58a69c','#1b3646'));
          oval(0,0,R*.33,R*.33,'#0c252c');
          oval(-R*.26,-R*.33,R*.14,R*.14,ivory);
        }
      });
      word('Projected units',562,99,19,ink,690,'center');
      const colors=[rust,teal,'#5356a1'];
      const ctr=[521,208];
      E.forEach(([u,v],i)=>{
        const x=ctr[0]+u*93,y=ctr[1]+v*93;
        line([ctr,[x,y]],colors[i],4);
        oval(x,y,4.7,4.7,colors[i]);
        word(['Width','Height','Depth'][i],477,299+29*i,17,colors[i],620);
        word(Math.hypot(u,v).toFixed(3),649,299+29*i,17,colors[i],650,'right');
      });
      oval(...ctr,4.4,4.4,ink);
      foot(['Three equal scales','Two equal scales','Three different scales','Full diagonal','Half diagonal'][mode],
        'Body   '+w+' × '+h+' × '+d);
    }
  });
})();


// Technical drawings keep the assembly fixed while varying what hides a part.
(() => {
  const g=window.guide;
  const {tau,mix,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  series({
    group:'Revealing hidden parts',question:'How do I show a spring inside an opaque pen?',
    controls:['Barrel length/300 420 10/ units','Coil turns/4 12','Reveal/25 100 5/%'],
    defaults:[360,7,75],
    links:[
      ['Stanford · Agrawala on illustrating complex objects','https://hci.stanford.edu/seminar/abstracts/06-07/070309-agrawala.html'],
      ['Li et al. · Exploded view diagrams (PDF)','https://www.cs.princeton.edu/courses/archive/spr11/cos598A/pdfs/Li08b.pdf#page=1']
    ],
    heading:'Keep a part in place or move it for inspection',
    evidence:'Agrawala distinguishes cutting away an occluder, varying its transparency, restyling a hidden object and moving parts apart. Li and colleagues discuss separating components along consistent axes. Here a schematic pen has an upper sleeve, a refill, a spring and a lower cradle. The example explains visibility. It does not specify a buildable mechanism or assembly procedure.',
    experiment:'Count the same spring turns in all four drawings. Increase Reveal. Watch the window grow, the cover fade, the hidden lines darken or the components separate.',
    rows:[
      ['cutaway','Local cutaway','Removing a patch of housing exposes an interior part without moving it. The uncut ends show where the patch belongs.',
       'An unmarked opening can look like a real hole in the design.',
       'Watch the orange window edges move apart around the spring.',
       'Open a local cutaway centered on the important internal part. Keep the casing ends and part coordinates unchanged.',
       'Compare the silhouette with the intact object. Mark the cut boundary and verify that the hidden part stays in place.'],
      ['ghosted-housing','Ghosted housing','A translucent outer layer lets the viewer follow a part through its casing while keeping the surrounding silhouette.',
       'Many transparent layers can make it hard to tell which part is closest.',
       'The barrel stripes fade over the fixed wire and refill.',
       'Ghost the shell over the internal parts. Keep the outer boundaries and original arrangement.',
       'Toggle shell opacity. Confirm the inner geometry stays aligned and the casing outline remains legible.'],
      ['hidden-detail','Hidden detail overlay','A broken line restores a hidden feature on top of the opaque surface. A separate stroke treatment tells it apart from visible edges.',
       'An overly strong overlay can look like decoration printed on the casing. Add a key when the convention is unfamiliar.',
       'Follow the broken pale path of the spring through the solid green panel.',
       'Distinguish hidden mechanics with a dashed overlay. Keep visible edges continuous and preserve the assembly.',
       'Check that removing the overlay restores the intact view and that the hidden path is distinguishable at delivery size.'],
      ['exploded-view','Exploded view','Separating parts along a clear direction gives them room while guide lines preserve their assembly positions.',
       'Moving components without a shared reference can imply the wrong order or attachment.',
       'Trace the two dashed guides between the cap, refill, spring and cradle.',
       'Draw an exploded assembly. Move overlapping parts along consistent axes and retain registration guides.',
       'Return parts along those guides. Check mating features against the assembled drawing and verify no component changed scale.']
    ],
    render(k,s,[mode,len,turns,reveal]){
      const {head,foot,c,box,word,line,oval,gradient,ink,teal,rust}=k;
      const t=reveal/100, d=mode===3?55+64*t:0, half=len*.5;
      const coil=Array.from({length:turns*18+1},(_,i)=>[half-113+94*i/(turns*18),17*Math.sin(tau*i/18)]);
      head(s.title,'Schematic pen');
      pane(k,20,58,680,334,'#eee8d7',()=>{
        within(c,360,225,()=>{
          if(d){
            c.setLineDash([6,5]);
            for(const x of [-half+16,half-16])line([[x,-d-12],[x,d+26]],muted,1.7);
            c.setLineDash([]);
          }
          // The lower cradle stays under the refill in the assembled side view.
          box(-half,d+11,len,21,'#386a6c',6,ink,2.4);
          box(-half+16,d+17,len-32,5,'#193d45',3);
          // The straight part of the nib is visible beyond the sleeve.
          box(-half-34,-13,36,26,'#d99d57',5,ink,2);
          box(-half+2,-9,len-115,18,orange,3,ink,2);
          box(half-114,-6,121,12,'#fcdb8d',3,ink,1.6);
          line([[half+2,-9],[half+65,0],[half+2,9],[half+2,-9]],ink,2,'#acb8ae');
          oval(half+66,0,3,3,ink);
          const coilShift=d*.48;
          const wire=coil.map(([x,y])=>[x,y+coilShift]);
          line(wire,ink,4.6);line(wire,'#efaa42',2);
          function shell(){
            box(-half,-34-d,len,63,gradient(0,-d-37,0,27-d,'#719c90','#3f8378','#16585a'),7,ink,2.4);
            for(let i=0;i<6;i++)line([[-half+18+i*9,-24-d],[-half+18+i*9,19-d]],'#143d42',3);
            box(-half+11,-46-d,120,14,'#daa957',5,ink,1.8);
            line([[-half+17,-40-d],[-half+98,-40-d]],'#ffda89',2.4);
            for(let x=half-120;x<half-6;x+=12)line([[x,-22-d],[x+5,18-d]],'#1b4446',2.4);
          }
          if(mode===0){
            const x=half-64,b=9+50*t;
            c.save();c.beginPath();c.rect(-310,-160,620,320);c.rect(x-b,-23,2*b,46);c.clip('evenodd');
            shell();c.restore();
            box(x-b,-23,2*b,46,null,0,orange,3);
          }else if(mode===1){
            c.save();c.globalAlpha=1-.86*t;shell();c.restore();
            box(-half,-34,len,63,null,7,ink,2);
          }else{
            shell();
            if(mode===2){
              c.save();c.setLineDash([6,6]);c.globalAlpha=.35+.65*t;
              for(const y of [-9,9])line([[-half,y],[half-112,y]],ivory,2);
              line(wire,'#ffec9c',2.4);c.restore();
            }
          }
        });
      });
      if(!d){
        const x=360+half-63;
        line([[x,193],[x,143],[x-24,119]],rust,1.7);oval(x,193,4,4,rust);
        word(mode===2?'Dashes = hidden wire':'Spring',x-31,123,17,ink,650,'right');
      }
      foot(['Cut boundary in orange','Look through the shell','Hidden wire in dashes','Parts move vertically'][mode],turns+' turns');
    }
  });
})();

// The two scales of an invented field plate are generated from the same
// petal dimensions. Every figure carries its own bar in specimen units.
(() => {
  const g=window.guide;
  const {deg,tau,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  series({
    group:'Botanical plates',question:'How do I enlarge a flower detail without losing the scale of the whole plant?',
    controls:['Petals/4 9','Petal length/10 16/ mm','Detail scale/2 4 0.25/×'],defaults:[6,14,3],
    links:[
      ['Smithsonian · The purpose of botanical illustration','https://serc.si.edu/sites/default/files/website-gen/marsh_plant_botanical_illustration.pdf#page=1'],
      ['University of Arizona · Florilegium standards (PDF)','https://arboretum.arizona.edu/sites/default/files/Joseph%20Wood%20Krutch%20Garden%20Florilegium%20Standards%20and%20Specifications%208_7_2015_0.pdf#page=2'],
      ['Harvard Papers in Botany · Plate with separate scale bars (PDF)','https://www.huh.harvard.edu/sites/g/files/omnuum6796/files/herbaria/files/19_2_193_pupulin_bogarin.pdf#page=6']
    ],
    heading:'A second drawing can answer a smaller question',
    evidence:'Botanical plates can pair a view of overall growth with a detail at a different magnification. This invented flower illustrates the convention. The left view uses two drawing units per model millimeter. Every right-hand drawing scales both the form and its printed reference bar. The labels describe the fictional model, regardless of screen size.',
    experiment:'Set the petal length to 10 mm. Use the right-hand 10 mm bar to compare its base-to-tip length. Increase detail scale. The displayed length grows, but the ratio to the bar stays fixed.',
    rows:[
      ['habit-plate','Plant habit and detail','A small whole-plant drawing establishes the growth form. A leader connects the enlarged feature to its exact position.',
       'An isolated feature without a location cue can leave the viewer guessing where it belongs.',
       'Follow the fine connector from the small flower to its enlarged view.',
       'Pair a full plant illustration with a magnified view linked to the source feature. Keep the observed form and part count.',
       'Trace the enlarged feature back to the same location and check its proportions and orientation against the whole view.'],
      ['isolated-detail','Isolated anatomical detail','Separating one overlapping petal exposes its whole margin and base. A colored marker locates it in the source.',
       'An isolated piece loses its original orientation unless the drawing records it.',
       'Find the dark petal in the overview and follow the central vein on the detached copy.',
       'Isolate the marked overlapping part and draw its full silhouette separately. Preserve its measured dimensions and orientation.',
       'Locate the part on the whole specimen and compare its length to the correct scale bar. Mark uncertainty if any edge was inferred.'],
      ['scale-bar','Independent scale bars','Each bar scales with its drawing. Measuring a feature against the neighboring bar gives the same size even after the whole image is resized.',
       'A single bar cannot describe two differently enlarged views. Nonuniform resizing distorts measurements perpendicular to the bar.',
       'Compare the two 10 mm bars and the bracket alongside one petal on the right.',
       'Add a calibrated bar to each image in a multi-scale plate. Resize each bar with its own view and preserve aspect ratio.',
       'Measure a known feature against the local bar before and after proportional resizing. It should report the same physical size.']
    ],
    render(k,s,[mode,n,length,z]){
      const {head,foot,c,box,word,line,oval,gradient,path,ink,teal,rust}=k;
      head(s.title,'Invented specimen');
      box(22,56,676,338,ivory,7);
      const petal=(color,detail)=>{
        const w=Math.min(length*.24,20/n);
        path('M0 0 C'+(-1.6*w)+' -3 '+(-w)+' '+(-length)+' 0 '+(-length)+' C'+w+' '+(-length)+' '+1.6*w+' -3 0 0Z',color,ink,.31);
        line([[0,-.8],[0,-length*.83]],'#8f4e3f',.22);
        if(detail)for(const d of [-1,1])for(let i=1;i<=5;i++){
          const y=-length*(.12+i*.1);
          line([[0,y+.34],[d*w*.59,y-length*.14]],'#ab6948',.13);
        }
      };
      const blossom=(x,y,j,small)=>within(c,x,y,()=>{
        for(let i=n-1;i>=0;i--)within(c,0,0,()=>{
          c.translate(0,-1);
          petal(!i&&mode===1?'#bd6043':'#f0b37f',!small);
        },tau*i/n);
        oval(0,0,2.35,2.35,'#c49335',ink,.25);
        for(let i=0;i<9;i++)oval(1.6*Math.cos(tau*i/9),1.6*Math.sin(tau*i/9),.24,.24,ink);
      },0,2*j);
      const bx=163,by=120;
      path('M163 119 Q184 211 148 322',null,'#416957',4.5);
      for(const [x,y,a,m] of [[169,197,-.72,.87],[160,262,-2.62,1],[153,298,-.38,.75]]){
        within(c,x,y,()=>{
          path('M0 0 C34 -25 65 -34 112 0 C60 18 43 23 0 0Z','#99b688','#31564d',1.8);
          line([[0,0],[109,0]],'#31564d',1.6);
          for(let i=0;i<6;i++)for(const d of [-1,1])line([[13+i*12,0],[26+i*12,(9+4*Math.sin(i/5*Math.PI))*d]],'#31564d',1.05);
        },a,m);
      }
      blossom(bx,by,1,true);
      if(!mode){
        c.setLineDash([4,3]);oval(bx,by,41,41,null,muted,1.2);
        const r=(length+1)*2*z+8;
        line([[204,120],[288,120],[496-r,197]],muted,1.5);
        oval(496,197,r,r,null,muted,1.2);c.setLineDash([]);
      }
      if(mode===1){
        within(c,496,270,()=>petal('#e69361',true),0,2*z);
      }else blossom(496,197,z,false);
      if(mode===2){
        const x=470-2*(length+1)*z,y=197-2*z,y2=y-2*z*length;
        line([[x+7,y2],[x,y2],[x,y],[x+7,y]],rust,2);
        word(length+' mm',x-11,(y+y2)/2+4,15,rust,630,'right');
      }
      for(const [x,q] of [[bx,1],[496,z]]){
        line([[x-10*q,344],[x+10*q,344]],ink,3);
        for(const d of [-1,1])line([[x+d*10*q,339],[x+d*10*q,349]],ink,2);
        word('10 mm',x,371,16,ink,640,'center');
      }
      foot('A   Whole plant','B   '+(mode===1?'Petal':'Flower')+'   ·   '+z+'× view A');
    }
  });
})();
