(() => {
const title="2D illustration techniques",description="Sketch with different brushes, shape vector curves and compare paint, ink and print techniques. Explore depth, technical drawings and comics.";
const inkRef=['The Met · Ink','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-ink'];
const getty=['Getty · Hatched! Creating Form with Line','https://www.getty.edu/art/exhibitions/hatched/index.html'];
window.atlas({title,description,scope:'Adjust an original drawing or try a technique on the drawing pad. The pear is lit from the upper left. Simulated marks isolate visible effects. The pen, specimen and comic panels are invented examples.',chapters:[
['Line weight',['Contour/1 12/ px','Shadow emphasis/0 100 1/%','Detail width/0.5 4 0.5/ px','Lost edge/0 90 5/%'],
[inkRef,['National Gallery of Art · Drawing basics','https://www.nga.gov/educational-resources/explore-basics-drawing']],
'Separate outline and interior','Line hierarchy can describe depth using width, contrast or omission. The outer contour and the interior veins have independent weights here. The light edge fades first.','Match all widths, then thin only the interior. Zoom out and check whether the leaf still reads.',[
['contour','Uniform contour',[4,0,2,0],'A consistent boundary gives the silhouette a graphic, cut-out quality.','A heavy edge everywhere can flatten lit and shaded planes.','Follow the outline around the whole pear.','Trace the silhouette with a steady stroke and lighter internal marks. Keep the subject and lighting fixed. Check that the outline stays continuous at the final size.'],
['line-weight','Weighted outline',[3,88,1,0],'A thicker shadow edge anchors the fruit while fine veins stay subordinate.','If interior details become as heavy as the silhouette the eye can lose the outer shape.','Compare the lower right edge with the upper left.','Thicken only the shadow-side contour. Preserve the interior marks and light direction. Check at thumbnail size that the outline still suggests volume.'],
['lost-edge','Lost and found edges',[3,60,1,85],'A fading light edge lets the paper stand in for the brightest part of the form.','Erasing too much leaves an ambiguous silhouette.','Trace the pale shoulder into the dark base.','Fade the lit contour into the paper and recover the line on the shadow side. Keep the shape fixed. Verify that the viewer can still follow the missing edge.']]],
['Hatching',['Angle/0 175 5/°','Spacing/3 20/ px','Cross layer/0 100 5/%','Bend/0 72 3/ px'],
[getty,inkRef],'Darken with marks','Parallel strokes build tone through their spacing. A second family intersects the first on the darker side. Curving the strokes suggests a changing surface direction.','Keep spacing constant while adding a second direction. Then remove that layer and bend the first.',[
['hatching','Parallel hatching',[35,9,0,0],'The paper between strokes mixes visually with the ink at a distance. Smaller gaps darken the tone.','Fine uniform lines can shimmer or disappear when reduced.','Inspect the light gaps near the center.','Shade the form with one family of slanted lines. Keep their angle and width fixed. Reduce spacing in the shadow and check that the light area stays open.'],
['cross-hatching','Cross-hatching',[35,8,90,0],'A second direction increases coverage where the two sets overlap.','Equally strong layers everywhere can read as a woven screen.','Check the crossing marks near the right edge.','Add a second family of strokes only where the form turns into shadow. Preserve the first pass. Check that the intersection darkens the shadow without filling the highlight.'],
['contour-hatching','Contour hatching',[5,11,30,69],'Bending the stroke across the fruit suggests roundness even when line weight stays constant.','A bend that contradicts the form can describe a dent.','Compare each bowed line with the base curve.','Curve the repeated strokes around the pear. Keep the light direction and silhouette fixed. Verify that the strokes describe the bulge and leave the highlight open.']]],
['Stippling',['Dot budget/500 10000 250','Radius/0.4 3 0.2/ px','Shadow bias/0 100 5/%','Clustering/0 100 5/%'],
[['Art in Context · Stippling','https://artincontext.org/stippling-art/'],inkRef],
'Separate density and size','The same seeded candidate points are used each time. The budget counts candidates before clipping and rejection. Bias removes more points on the lit side. Clustering attracts marks toward local centers.','Match two midtones using many small dots versus fewer broad ones. Compare grain at actual size.',[
['stipple','Fine stipple',[9000,.8,85,0],'Small dots accumulate into tone while leaving a granular surface.','Too few marks can leave the gradient hard to read.','Inspect the transition across the middle.','Build tone with dots of one size. Increase density toward the unlit edge. Check the transition at normal display size for bands or unwanted clumps.'],
['dot-size','Dot size and value',[2500,2,75,0],'A larger radius covers more area per mark. Doubling radius quadruples isolated dot area.','Overlaps reduce that gain and close the paper gaps.','Hold budget fixed and change the radius.','Increase dot diameter while retaining the same placements. Compare the result at final display size and check where individual marks begin to join.'],
['clusters','Clustered grain',[7500,1.2,70,65],'Local groups produce a broken, textured tone even with a similar point budget.','Strong clustering can turn into an obvious repeat pattern.','Compare the empty spaces between clusters.','Cluster ink marks in the shadow while preserving a quiet highlight. Hold the mark count and size fixed. Compare the texture against an even distribution.']]],
['Brush and wash',['Bristle gaps/0 95 5/%','Ink strength/10 90 1/%','Passes/1 6','Edge spread/0 20/ px'],
[['The Met · Watercolor techniques','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-watercolor'],inkRef],
'Look at the edge of a stroke','Dry marks leave strips of paper exposed. Diluted passes build darker overlaps. Soft edges here use displaced translucent strokes to approximate spreading. Real drying depends on paper, water and pigment.','Set one pass and inspect the paper gaps. Add passes without changing strength, then soften the boundary.',[
['dry-brush','Dry brush',[70,75,2,1],'Separated bristle marks give the stroke a rough drag across the paper.','Repeated passes fill negative space and can erase the dry texture.','Look for white channels through the stroke.','Break a broad dry stroke into tracks of uneven width. Preserve its direction and outline. Check that slivers of paper remain visible between bristles.'],
['ink-wash','Ink wash',[5,28,3,11],'Translucent ink leaves the paper visible and darkens where separate passes overlap.','A wash can flatten the volume if every pass covers the same area.','Follow the overlapping shadows toward the base.','Build shadow with transparent ink layers. Keep light direction fixed. Compare one pass with several and check that untouched paper still carries the brightest highlight.'],
['wet-edge','Soft wet edge',[0,40,4,20],'A wider transition suggests pigment feathering into damp paper.','Uniform softness can remove the small sharp accents that define a form.','Compare the soft mass with the sharp stem.','Soften the wash boundary and keep a few sharp final accents. Preserve the subject and light direction. Compare the edge transition with the crisp details at normal size.']]],
['Printmaking',['Cut spacing/4 22/ px','Carved width/1 9/ px','Second plate offset/-18 18/ px','Color strength/0 100 5/%'],
[['The Met · Woodcut','https://www.metmuseum.org/perspectives/materials-and-techniques-printmaking-woodcut'],['V&A · What is print?','https://www.vam.ac.uk/articles/what-is-print'],['V&A · Japanese woodblock prints','https://www.vam.ac.uk/articles/japanese-woodblock-prints-ukiyo-e']],
'Think in separate impressions','Relief cuts remove printing area. Here pale cuts expose the colored impression below, or the bare paper if color is off. Moving the color layer sideways demonstrates registration error. Cut widths taper and can overlap. The leaf is a constant reference accent outside the blocks.','Turn color off and compare the carved area. Restore the second ink and misalign it by a few pixels.',[
['woodcut','Relief woodcut',[13,5,0,0],'Raised areas carry ink while carved channels leave light marks. Dark masses can hold the silhouette together.','Wide cuts can sever a narrow feature.','Follow the light channels through the solid mass.','Design bold relief shapes with tapered cuts for the highlights. Preserve the silhouette. Check the reversed proof for clear light channels between the printed areas.'],
['two-color','Two-color block print',[10,6,0,90],'A flat second impression supplies color through gaps in the key block.','Dense key ink can hide the second impression.','Find the color exposed in the cuts.','Separate a warm color block from a dark key block. Keep their scale aligned. Proof each impression alone and together to check which plate carries the contour.'],
['registration','Print registration',[11,4,10,95],'An offset between impressions creates a colored fringe on one side and paper gaps on the other.','Excessive displacement makes contours appear doubled.','Move the color across zero and compare both edges.','Shift only the color block. Keep the key contour and registration marks fixed. Compare the exposed strip along each edge against an aligned proof.']]]],
paint(k,s,[a,b,d,e]){
 const {c,box,oval,line,word,path,gradient,head,foot,ink,paper}=k;
 let seed=139;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 head(s.title,'Still life  /  Pear 01','#f6eedb');
 for(let i=0;i<3200;i++)box(rand()*720,50+rand()*352,rand()*2+.2,.8,'#92663721');
 const body='M344 108 C276 97 291 174 243 220 C174 288 228 390 330 373 C439 406 517 299 442 218 C396 167 417 100 344 108 Z';
 const mask=new Path2D(body);
 for(let i=0;i<29;i++){let x=rand()*50,y=347+rand()*37;line([[261+x,y],[482+rand()*99,y+rand()*3]],'#523c2a42',rand()*2)}
 if(s.chapter===4){c.save();c.translate(d,0);c.globalAlpha=e/100;path(body,'#cd6332');c.restore()}
 else path(body,'#fcf6e8');
 c.save();c.clip(mask);
 if(!s.chapter){
   for(let i=0;i<14;i++){let x=404+rand()*40,y=226+rand()*84;line([[x,y],[x-8,y+13]],ink,d)}
 }else if(s.chapter===1){
   for(let j=0;j<2;j++){
    c.save();const f=gradient(245,155,437,321,'#1d303700',j?'#1d303730':'#1d3037ab',ink);
    c.globalAlpha=j?d/100:1;
    const strokes=new Path2D(),placed=new Path2D();
    for(let i=-300;i<240;i+=b){
      strokes.moveTo(-225,i);strokes.quadraticCurveTo(0,i+e*2,225,i);
    }
    // Rotate the geometry while keeping the lighting gradient in page space.
    placed.addPath(strokes,new DOMMatrix().translate(345,251).rotate(a+j*77));
    c.strokeStyle=f;c.lineWidth=1.8;c.stroke(placed);
    c.restore()
   }
 }else if(s.chapter===2){
   c.fillStyle=ink;c.beginPath();
   for(let i=0;i<a;i++){
    let x=210+rand()*271,y=102+rand()*291;
    x+=Math.sin(x*.163)*e*.058;y+=Math.sin(y*.19)*e*.045;
    const value=Math.min(1,Math.hypot(x-289,y-191)/202);
    if(rand()>1-d/100*(1-value*value))continue;
    c.moveTo(x+b,y);c.arc(x,y,b,0,Math.PI*2);
   }c.fill();
 }else if(s.chapter===3){
   for(let j=0;j<d;j++){
    c.save();c.globalAlpha=b/100;
    // Broad transparent washes with a softened boundary. Preserve dry
    // channels when the user reduces the number of loaded bristles.
    const coverage=(1-a/100)**3;
    if(coverage>.001){
      for(let n=0;n<12;n++){
        c.globalAlpha=coverage*b/100/10;
        const x=228+j*30+(rand()-.5)*e*3;
        const y=114+j*16+(rand()-.5)*e*3;
        path(`M${x} 405 Q${x+72} 343 ${x+54} ${y+99} Q${x+34} ${y+19} 486 ${y} L490 404Z`,j%2?'#203c55':'#26535a');
      }
    }
    c.globalAlpha=b/100*(1-coverage);
    c.beginPath();
    for(let i=0;i<156;i++){
      if(rand()*100<a)continue;
      let x=237+24*j+i*1.35+(rand()-.5)*e*2,y=153-i*.36+17*j+rand()*e*2;
      c.moveTo(x,y);c.bezierCurveTo(x-88,y+210,x+58,370,x+139,393);c.lineTo(x+142,393);c.bezierCurveTo(x+60,370,x-86,y+210,x+2,y)
    }c.fillStyle=j%2?'#203c55':'#26535a';c.fill();c.restore();
   }
 }else{
   const block=document.createElement('canvas');
   block.width=1440;block.height=920;
   const pc=block.getContext('2d',window.guide.contextOptions);pc.scale(2,2);
   pc.fillStyle=ink;pc.fill(mask);pc.globalCompositeOperation='destination-out';
   const plate=new Path2D();
   for(let i=-25;i<265;i+=a){
    const x=230+i,w=b*(1.2-i*.002);
    plate.moveTo(x,110);plate.bezierCurveTo(x-97,262,x-83,338,x+18,395);plate.bezierCurveTo(x-83+w*2,338,x-97+w,262,x,110)
   }
   pc.fill(plate);c.drawImage(block,0,0,720,460);
 }
 c.restore();
 const weight=s.chapter===0?a:2.3,detail=s.chapter===0?d:1.6;
 if(!s.chapter){
   c.save();c.globalAlpha=1-e/100;path(body,null,ink,a);c.restore();
   path('M344 108 C417 100 396 167 442 218 C517 299 439 406 330 373',null,ink,a+b*.085);
 }else path(body,null,ink,weight);
 path('M340 116 Q342 74 371 60 L383 64 Q353 88 349 119Z',ink);
 path('M356 86 Q429 10 504 86 Q410 127 356 86Z','#8a9b70',ink,weight*.8);
 path('M360 86 Q409 65 500 85',null,ink,detail);
 for(let i=0;i<6;i++)line([[381+15*i,78],[394+15*i,91+Math.sin(i)*4]],ink,detail);
 foot(['Contour '+a+' px','Spacing '+b+' px',a+' candidate points',d+' brush passes','Cut setting '+b+' px'][s.chapter],
 ['Detail '+d+' px','Cross layer '+d+'%','Radius '+b+' px','Ink '+b+'%',e?'Offset '+d+' px':'Key ink only'][s.chapter]);
}});
})();
