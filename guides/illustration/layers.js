// The layer studies use separate source canvases so transparency is preserved
// independently of the checkerboard and of the guide's page background.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange,fish}=g.illustrator;
  function checker(k,x,y,w,h){
    const c=k.c;
    pane(k,x,y,w,h,'#eee9dd',()=>{
      for(let j=0;j<h/16;j++)for(let i=j%2;i<w/16;i+=2){
        c.fillStyle='#ded9cc';c.fillRect(x+16*i,y+16*j,16,16);
      }
    });
  }
  g.illustrator.checker=checker;
  function source(w,h,draw){
    const layer=document.createElement('canvas');layer.width=w*2;layer.height=h*2;
    const c=layer.getContext('2d');c.scale(2,2);
    draw(c);return layer;
  }
  g.illustrator.source=source;
  series({
    group:'Paint and masks',question:'How do I recolor part of my drawing and still move the paint separately?',start:'clipped-paint',
    controls:['Brush center/-55 55 5/ units','Brush width/32 98 2/ units','Move base afterward/-32 32 2/ units'],defaults:[-15,68,24],
    links:[
      ['Krita · Alpha lock and inheritance','https://docs.krita.org/en/reference_manual/dockers/layers.html'],
      ['Krita · Transparency masks','https://docs.krita.org/en/reference_manual/layers_and_masks/transparency_masks.html'],
      ['Adobe · Clipping layers over a base','https://helpx.adobe.com/photoshop/desktop/create-masks/layer-masks/create-and-manage-clipping-masks.html']
    ],
    heading:'A similar composite can hide a different edit history',
    evidence:'The left panel shows the editable layer or mask. The right shows it in context. Alpha lock preserves coverage while modifying base pixels. Clipped paint lives on another layer. A transparency mask controls the base’s visibility, while erasing changes the base itself. The base moves after the edit. The clipping layer stays stationary, while the mask is linked to its base. This example uses a single opaque base with antialiased edges.',
    experiment:'Set Move base afterward to zero. Compare Alpha lock and Clipped paint. The results match, but the left panels differ. Shift the base. Repeat with a transparency mask and an eraser. Which option would let you restore what was hidden?',
    rows:[
      ['alpha-lock','Alpha lock','Painting on the locked layer changes color within its existing coverage. The mark moves with the base because both are now on one layer.',
       'Locking alpha does not preserve the old colors. A later recolor can overwrite earlier details.',
       'Shift the base. The orange stripe stays attached to the fish in both panels.',
       'Recolor the existing opaque parts with alpha locked. Retain a backup and preserve the original coverage.',
       'Compare alpha channels before and after the edit, then translate the painted layer. The new color should move with it.'],
      ['clipped-paint','Clipped paint layer','A separate stripe uses the base as a visibility boundary. Moving the base reveals a different part of the uncut stripe.',
       'A shifted base may expose marks you thought were safely hidden beyond its old edge.',
       'The whole stripe remains on the left. Slide the fish underneath it on the right.',
       'Put the accent paint on a separate clipped layer above the silhouette. Leave the base pixels intact.',
       'Move the base independently and verify the newly exposed area. Hide the paint layer to recover the original.'],
      ['transparency-mask','Transparency mask','Darkening the mask hides pixels while leaving the source colors intact. Painting the mask white can reveal them again.',
       'An unlinked mask can drift away from the shape when only one layer moves.',
       'The black stripe on the white mask becomes a transparent notch in the fish.',
       'Hide the selected area with a linked transparency mask. Preserve the underlying pixels and document the link.',
       'Disable the mask to recover the source, then translate the linked pair and verify that the hidden area moves with it.'],
      ['destructive-erase','Pixel erasure','An eraser removes coverage directly from the active paint layer. The transparent opening is now part of that layer.',
       'After history is gone, changing a mask cannot recover the erased pixels.',
       'The gap is present on the edited left layer as well as in the result.',
       'Demonstrate pixel erasure on a disposable duplicate only. Preserve the original and the surrounding unedited marks.',
       'Inspect the duplicate alone. Verify that the removed region has zero coverage and that the source layer is unchanged.']
    ],
    render(k,s,[mode,offset,w,dx]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      head(s.title,'Edit and composite');
      const base=source(320,270,ctx=>{
        ctx.translate(160+dx,135);ctx.scale(1.13,1.13);
        for(const [i,d] of fish.entries()){
          const p=new Path2D(d);
          if(i<3||i===4){ctx.fillStyle=i===4?'#efc263':teal;ctx.fill(p)}
          if(i===5){ctx.fillStyle=ivory;ctx.fill(p)}
          if(i>2){
            ctx.lineWidth=i<10?2.8:1.9;ctx.strokeStyle=i>9?'#b4d7b8':ink;ctx.stroke(p);
          }
        }
      });
      const paint=source(320,270,ctx=>{
        ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=mode===2?'#000000':orange;
        ctx.beginPath();const x=160+offset+(mode===1?0:dx);
        ctx.moveTo(x-25,59);ctx.lineTo(x+25,211);ctx.stroke();
      });
      const result=source(320,270,ctx=>{
        ctx.drawImage(base,0,0,320,270);
        ctx.globalCompositeOperation=mode<2?'source-atop':'destination-out';
        ctx.drawImage(paint,0,0,320,270);
      });
      for(const i of [0,1]){
        const x=24+i*352;
        if(!i&&mode===2)box(x,62,320,270,'white',5);else checker(k,x,62,320,270);
        c.drawImage(i||mode===0||mode===3?result:paint,x,62,320,270);
        word(i?'Visible result':['Recolored base','Paint layer alone','Mask alone','Erased base'][mode],x+160,366,17,ink,670,'center');
      }
      foot(mode<2?'Orange adds color':'Checkerboard shows transparency','Base shift   '+dx);
    }
  });

  // Exact connectivity over a reproducible mask. Membership compares the value
  // with the initial sample, rather than a neighboring pixel along the route.
  const W=315,H=218;
  function select(mode,target,tolerance,gap){
    const values=new Uint8Array(W*H),selected=new Uint8Array(W*H);
    const centers=[55,157,259],shades=[213,232,193];
    values.fill(63);
    for(let i=0;i<3;i++){
      const cx=centers[i];
      for(let y=14;y<202;y++)for(let x=cx-43;x<=cx+43;x++){
        if(y<57&&(x-cx)**2+(y-57)**2>43**2)continue;
        if(Math.abs(x-cx)<3||Math.abs(y-89)<4)continue;
        values[y*W+x]=shades[i];
      }
    }
    if(gap){
      for(const x of centers)for(let y=144-gap;y<144+gap;y++)values.fill(shades[centers.indexOf(x)],y*W+x-5,y*W+x+6);
      for(const i of [0,1])for(let y=149-gap;y<149+gap;y++)values.fill(213,y*W+centers[i]+43,y*W+centers[i+1]-42);
    }
    const start=146*W+centers[target]-20;
    const value=values[start];
    let count=0;
    if(mode===1){
      for(let i=0;i<values.length;i++)if(Math.abs(values[i]-value)<=tolerance){
        selected[i]=1;count++;
      }
    }else{
      const queue=new Int32Array(W*H);
      const add=i=>{
        if(selected[i]||Math.abs(values[i]-value)>tolerance)return;
        selected[i]=1;queue[count++]=i;
      };
      add(start);
      for(let p=0;p<count;p++){
        const i=queue[p],x=i%W;
        if(x>0)add(i-1);if(x<W-1)add(i+1);
        if(i>=W)add(i-W);if(i+W<values.length)add(i+W);
      }
    }
    return {selected,values,count,centers,shades,value};
  }
  g.illustrator.select=select;
  series({
    group:'Selecting by color',selector:'Scope',question:'Why does the bucket cross a thin break in my ink outline?',
    controls:['Sample window/Left,Middle,Right','Value tolerance/0 60','Gap half-height/0 13/ px'],defaults:[0,24,7],
    links:[
      ['Krita · Contiguous selection','https://docs.krita.org/en/reference_manual/tools/contiguous_select.html'],
      ['Krita · Similar color selection','https://docs.krita.org/en/reference_manual/tools/similar_select.html'],
      ['Krita · Fill regions and thresholds','https://docs.krita.org/en/reference_manual/tools/fill.html']
    ],
    heading:'A matching color may be disconnected',
    evidence:'This 315 × 218 grid compares a single grayscale channel with the original sample. Tolerance includes both endpoints. A contiguous fill visits cells through their four side neighbors. Similar color tests the whole grid. A bright bridge can connect the lower panes while the horizontal bars keep upper panes separate. Editors can use different color distances and connectivity.',
    experiment:'Sample the left window. Set tolerance to 20 and change gap from zero to one. The matching passage connects every lower pane. Keep those values and try Similar color to reach the upper panes as well.',
    rows:[
      ['contiguous-fill','Contiguous fill','A flood fill follows a connected path through accepted values. A narrow opening can connect large regions even when their outer boundaries look closed.',
       'Thresholds cannot stop a leak when the gap has the same value as the intended fill.',
       'Close the gap and watch the selection shrink to the marked pane.',
       'Flood-fill only the connected region around the seed. Keep the ink contours intact and document the neighbor rule.',
       'Test a sealed outline, a one-cell passage and a diagonal contact. Verify that only intended paths carry the fill.'],
      ['similar-color','Similar color selection','Matching the seed across the whole image includes separate islands. Each accepted shade can be recolored in one edit.',
       'A distant reflection or highlight may fall inside the same tolerance.',
       'The upper panes remain selectable even behind an unbroken crossbar.',
       'Select all islands within a stated tolerance of the reference shade. Preserve the outline and protect unrelated matches.',
       'Inspect a selection mask over all disconnected regions. Test values just inside and outside the threshold.']
    ],
    render(k,s,[mode,target,tolerance,gap]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      head(s.title,'A flood-fill model');
      const {selected,values,count,centers,shades,value}=select(mode,target,tolerance,gap);
      const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
      const ctx=sheet.getContext('2d'),img=ctx.createImageData(W,H);
      for(const j of [0,1]){
        const x=28+349*j;
        for(let i=0;i<selected.length;i++){
          const v=values[i],a=4*i;
          if(j&&selected[i]){
            img.data[a]=209;img.data[a+1]=81;img.data[a+2]=36;
          }else img.data[a]=img.data[a+1]=img.data[a+2]=v;
          img.data[a+3]=255;
        }
        ctx.putImageData(img,0,0);c.drawImage(sheet,x,105);
        word(j?'Orange is selected':'Gray values',x+157,87,16,ink,650,'center');
        centers.forEach((v,i)=>word(''+shades[i],x+v,354,16,i===target?teal:muted,660,'center'));
        oval(x+centers[target]-20,251,8,8,ink,ivory,2);
      }
      foot('Accept   '+(value-tolerance)+' to '+(value+tolerance),count+' selected pixels');
    }
  });
})();


// For a disk, distance to the original boundary makes edge operations exact.
// The feather in this teaching model is a linear ramp, not an editor blur.
(() => {
  const g=window.guide;
  const {tau,mix,pane,series,muted,ivory,blue,orange,checker,source}=g.illustrator;
  function coverage(mode,d,w){
    if(mode===0)return +(d<=w);
    if(mode===1)return +(d<=-w);
    if(mode===2)return +(Math.abs(d)<=w/2);
    return Math.max(0,Math.min(1,.5-d/w));
  }
  g.illustrator.coverage=coverage;
  series({
    group:'Selection edges',question:'How can I hide the pale fringe around a cutout?',
    controls:['Original radius/65 99/ units','Edge amount/4 38 2/ units','Probe offset/-45 45/ units'],defaults:[87,26,6],
    links:[
      ['Krita · Grow, shrink, border and feather','https://docs.krita.org/en/reference_manual/main_menu/select_menu.html'],
      ['Adobe · Expanding and contracting selections','https://helpx.adobe.com/photoshop/desktop/make-selections/refine-modify-selections/expand-or-contract-selection.html']
    ],
    heading:'What changes across the old edge?',
    evidence:'The dotted circle is the original mask. The chart samples coverage moving out along one radius. Negative distances are inside. Grow and Shrink move an edge. Border leaves a ring of the stated width centered on the edge. Feather uses a linear coverage ramp of that width for clarity. Real editors may center the ring differently or use a blur kernel.',
    experiment:'Set the probe to zero and leave it at the old boundary. Compare the four readouts. Move outward and compare which corrections leave a partial edge and which produce a hard step.',
    rows:[
      ['selection-grow','Grow selection','Expanding a mask lets paint extend under a neighboring outline. The boundary moves outward by a chosen amount.',
       'Growth can join separate islands and fill narrow gaps.',
       'The green silhouette extends beyond the dotted circle.',
       'Grow the selection just far enough for the fill to overlap the outline. Keep the line layer unchanged.',
       'Check that edge gaps disappear and inspect the thinnest negative spaces for accidental bridging.'],
      ['selection-shrink','Shrink selection','Reducing the mask trims a band from the outside. This can exclude a contaminated edge on an extracted object.',
       'A narrow feature can disappear before the rest of the fringe is gone.',
       'Watch the space between the green edge and the dotted original.',
       'Contract the mask enough to remove the contaminated rim while preserving the original pixels.',
       'Inspect the cutout on both dark and light backgrounds. Check fine features and corners against the original.'],
      ['selection-border','Border selection','Keeping only a band along the boundary creates an outline-shaped selection without filling the center.',
       'A wide border can close small openings or overlap itself at tight turns.',
       'The graph rises, remains full for a short interval, then falls.',
       'Create a border selection around the existing shape. Preserve its interior and specify the desired alignment.',
       'Verify the total width at several points and check that the interior and exterior remain unselected.'],
      ['selection-feather','Feathered selection','Passing through partial coverage softens the transition instead of moving a sharp edge.',
       'Feathering a contaminated fringe can leave a wider halo.',
       'Drag the probe across the slope. The percentage changes continuously.',
       'Feather the selection to match the softness of the surrounding edge. Keep the feature’s central coverage and source pixels.',
       'Inspect the mask as grayscale and test both contrasting backgrounds. Verify that only the intended edge has partial coverage.']
    ],
    render(k,s,[mode,r,w,p]){
      const {head,foot,c,box,word,line,oval,teal,ink,rust}=k;
      head(s.title,'Coverage along a radius');
      const x=181,y=221;
      checker(k,22,63,321,320);
      const disk=source(320,320,ctx=>{
        const img=ctx.createImageData(640,640);
        for(let j=0;j<640;j++)for(let i=0;i<640;i++){
          const a=coverage(mode,Math.hypot(i-319.5,j-319.5)/2-r,w);
          const z=4*(j*640+i);
          img.data[z]=18;img.data[z+1]=107;img.data[z+2]=102;img.data[z+3]=255*a;
        }
        ctx.putImageData(img,0,0);
      });
      c.drawImage(disk,x-160,y-160,320,320);
      for(const [color,dash] of [[ivory,5],[ink,0]]){
        c.setLineDash([5,5]);c.lineDashOffset=dash;oval(x,y,r,r,null,color,2);
      }
      c.setLineDash([]);c.lineDashOffset=0;
      line([[x,y],[x+r+45,y]],orange,1.8);
      oval(x+r+p,y,5.5,5.5,rust,ivory,2);
      const xAt=d=>533+2.94*d,yAt=d=>276-130*coverage(mode,d,w);
      word('Coverage',533,104,19,ink,660,'center');
      box(xAt(-45),146,264.6,130,'#e1ddcb');
      line([[xAt(0),126],[xAt(0),301]],muted,1.5);
      line(Array.from({length:901},(_,i)=>[xAt(i/10-45),yAt(i/10-45)]),teal,3.8);
      oval(xAt(p),yAt(p),5.5,5.5,rust,ivory,2);
      word('Inside',xAt(-45),321,16,ink,620);word('Outside',xAt(45),321,16,ink,620,'right');
      word('Old edge',xAt(0),321,15,muted,620,'center');
      foot('Probe offset   '+p,Math.round(coverage(mode,p,w)*100)+'% selected');
    }
  });

  // Two looping strokes intersect at the common center. The sample is read
  // from the actual transparent layer with no background or probe on it.
  function loops(mode,alpha,r,bend){
    const paths=[0,1].map(n=>Array.from({length:127},(_,i)=>{
      const a=i/126*tau;
      return n?[320+182*Math.cos(a),154+bend*.84*Math.sin(a)*Math.cos(a)*2]:
        [320+bend*.88*Math.sin(a)*Math.cos(a)*2,154+104*Math.cos(a)];
    }));
    const dab=(ctx,pts)=>{
      for(const [x,y] of pts){
        ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
      }
    };
    return source(640,308,ctx=>{
      ctx.globalAlpha=alpha/100;
      if(mode===0){
        ctx.fillStyle='#135854';for(const path of paths)dab(ctx,path);
      }else{
        const sets=mode===1?paths:[paths.flat()];
        for(const points of sets){
          const layer=source(640,308,q=>{q.fillStyle='#135854';dab(q,points)});
          ctx.drawImage(layer,0,0,640,308);
        }
      }
    });
  }
  g.illustrator.loops=loops;
  series({
    group:'Opacity and buildup',selector:'Apply alpha',question:'Why does retracing a transparent brush stroke leave dark seams?',
    controls:['Opacity/5 95 5/%','Tip radius/6 31/ units','Loop width/55 131 2/ units'],defaults:[25,19,89],
    links:[
      ['Krita · Flow, buildup and wash','https://docs.krita.org/en/reference_manual/brushes/brush_settings/opacity_and_flow.html'],
      ['W3C · Source over and compositing groups','https://www.w3.org/TR/compositing-1/']
    ],
    heading:'Decide when opacity is applied',
    evidence:'These two figure eights cross at the center. In the first model each circular dab composites separately. In the second, each complete stroke receives opacity once. In the third, both strokes are merged before applying opacity. Stacking n identical source-over layers with alpha a gives coverage 1 − (1 − a)ⁿ over transparency. The percentage is read from the transparent center pixel before drawing the marker.',
    experiment:'Set opacity to 50%. The grouped center reads 50%, while two separate strokes give about 75%. Compare those crossings with points where only one loop retraces itself.',
    rows:[
      ['dab-buildup','Dab buildup','Every stamp adds coverage to previous stamps. Even one uninterrupted stroke can darken where the tips overlap.',
       'Uneven stamp density can create unintended bands even if the pointer pressure is steady.',
       'The center rapidly approaches full coverage while individual tips stay translucent.',
       'Accumulate alpha per brush dab. Preserve the stroke paths and show the effect of overlapping stamps.',
       'Compare one isolated dab with two and several overlaps. Confirm the result approaches full coverage without exceeding it.'],
      ['stroke-opacity','Opacity per stroke','A stroke can be assembled at full opacity on a temporary layer, then composited once. Only a new stroke adds another coat.',
       'Blending onto the canvas after every sample loses this separation.',
       'Trace a single loop, then inspect the darker intersection of the two loops.',
       'Apply transparency once to each completed stroke. Keep the same path and tip size.',
       'Check a retrace without lifting and a second pass after lifting. Only the latter should increase full-tip coverage.'],
      ['group-opacity','Opacity per group','Applying opacity after combining both strokes keeps their intersection at the same coverage as either solid mark.',
       'This removes internal buildup that may have been important to the brushwork.',
       'The center and the outside arcs have the same coverage.',
       'Merge strokes in an isolated group before applying opacity once. Keep the source strokes editable and preserve their positions.',
       'Sample a fully covered intersection and an isolated solid region. Both should have the same final alpha.']
    ],
    render(k,s,[mode,alpha,r,w]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      head(s.title,'Two crossing strokes');
      checker(k,40,70,640,308);
      const layer=loops(mode,alpha,r,w);
      const n=layer.getContext('2d').getImageData(640,308,1,1).data[3];
      c.drawImage(layer,40,70,640,308);
      oval(360,224,6,6,null,ivory,2.4);oval(360,224,8,8,null,ink,1.1);
      foot('Center alpha   '+Math.round(100*n/255)+'%',['Each dab','Each stroke','Both strokes at once'][mode]);
    }
  });
})();
