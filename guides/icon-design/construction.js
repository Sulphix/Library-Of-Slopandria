// Grid, optical balance and the distinction between an outline and its raster.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,red,mint,blue,glow,art,rect,circle,raster,icon,card,guides,pane,bracket,mark,zoom,lineUp,rnd,center}=window.iconForms;
  const primer=['GitHub Primer · Optical volume and corners','https://primer.style/octicons/design-guidelines/'];
  const grid=['GitLab Pajamas · Icon grids and optical balance','https://design.gitlab.com/product-foundations/iconography/'];
  const ibm=['IBM · Aligning icons by visual weight','https://www.ibm.com/design/language/iconography/ui-icons/usage/'];
  const symbols=['Google Fonts · Symbol weight, grade and optical size','https://developers.google.com/fonts/docs/material_symbols'];
  const canvas=['MDN · Canvas lines and the pixel grid','https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Applying_styles_and_colors'];
  const axis=(k,x,y,h)=>k.line([[x,y],[x,y+h]],red,1.3);
  const proof=(k,img,x,y,z)=>{k.box(x,y,z,z,'#fff',8);img.draw(k.c,x,y,z)};
  g.board({
    group:'Balancing a family',question:'Why does my round icon look small beside a square of the same height?',start:'keyline',
    selector:'Sizing rule',controls:['Square side/12 18/ units','Long shape ratio/1.2 1.7 0.1/×'],defaults:[16,1.5],
    links:[grid,primer,['OpenStax · Areas of plane shapes','https://openstax.org/books/contemporary-mathematics/pages/10-6-area']],
    heading:'Fit the shape to the family',
    evidence:'The artboard is the entire export. A live area is the part normally reserved for drawing. A keyline is a guide for fitting a particular shape. GitLab allows round or long forms into the surrounding margin. Our three rules use the same 24-unit artboard. Equal area is a geometric control. The keyline option applies a smaller, illustrative overshoot. Judge the result at delivery size.',
    experiment:'Set the side to 16. Pin equal bounds and switch to keylines. Then try equal area. Decide which row seems most even before reading the numbers.',
    rows:[
      ['equal-bounds','Equal bounding boxes','Hold the longest edge fixed. A circle leaves the four corners empty, so it covers less of the tile than a square.','A common outside dimension alone can make one member of a set feel much lighter.','Compare the height of the square and circle, then inspect their corners.','Fit each symbol within the same maximum span. Keep the export box fixed. Check the visible margin on each side.','Measure the longest edge of each mark and compare the set at its smallest display size.'],
      ['equal-area','Equal filled area','The circle and rectangle grow until all three solids cover the same amount of paper.','Equal area cannot predict the effect of internal detail, contrast or perceived weight.','Check the area figures under all three shapes.','Match the silhouettes by filled area. Preserve aspect ratio. Compare actual coverage and review the result by eye.','Check each solid area independently and flag any shape that no longer fits the export frame.'],
      ['keyline','Shape keylines','Separate size guides let round and narrow icons extend past the square. This small overshoot compensates for empty corners.','An oversized guide can consume the padding needed by a dot or a later status badge.','Use the dashed square to see how far the disc and bar extend.','Build square, round and elongated keylines on one icon grid. Preserve the export size. Check neighboring glyphs at actual size.','Overlay all three keylines. Inspect spacing and apparent weight with the guides hidden.','live area optical volume grid overshoot artboard']
    ],
    model(m,a,r){
      const diam=[a,2*a/Math.sqrt(Math.PI),a*1.08][m];
      const width=[a,a*Math.sqrt(r),a*(1+.33*(r-1))][m];
      const samples=[art().fill(rect(12-a/2,12-a/2,a,a)),art().fill(circle(12,12,diam/2)),
        art().fill(rect(12-width/2,12-width/(2*r),width,width/r))];
      return {sample:samples[1],samples,name:'Disc keyline',label:'24 × 24 grid',note:'Disc diameter '+rnd(diam)+' units',
        value:'Margin '+rnd(12-diam/2)+' units',areas:[a*a,Math.PI*diam*diam/4,width*width/r]};
    },
    draw(k,m,mode,a){
      m.samples.forEach((s,i)=>{
        const x=24+i*228;
        card(k,x,67,216,268);
        guides(k,x+12,82,192);s.draw(k.c,x+12,82,192);
        k.c.save();k.c.setLineDash([6,3]);
        k.box(x+108-a*4,178-a*4,a*8,a*8,null,0,'#e88652',1.8);
        k.c.restore();
        center(k,['Square','Circle','Rectangle'][i],x+108,297);
        center(k,rnd(m.areas[i],1)+' units²',x+108,320,180,16,sea);
      });
      lineUp(k,m.samples,247,349,226,39);
    }
  });

  g.board({
    group:'Optical centering',question:'Why does a play arrow feel off-center inside a button?',start:'optical-center',
    selector:'Alignment',controls:['Triangle width/9 17/ units','Tip height/8 16/ units','Construction/Hidden,Shown'],defaults:[15,12,1],
    links:[ibm,['Wolfram MathWorld · Triangle centroid','https://mathworld.wolfram.com/TriangleCentroid.html']],
    heading:'A box center and an ink center can disagree',
    evidence:'IBM suggests considering where the visible weight falls. For a solid triangle of uniform density the centroid is the average of its three vertices. The box center misses the extra material near the base. The third option moves 60% of the way toward balancing the ink. That value is an example adjustment, and the placement that looks best can differ.',
    experiment:'Keep the triangle width at 15. Switch among all three alignments. Hide Construction before deciding which version feels centered. Move the tip upward and repeat.',
    rows:[
      ['box-center','Bounds centering','Equal side margins put the triangle’s bounding box in the middle of the square.','The wide base can still pull the shape toward one side.','Read the empty space on the left and right before looking at the gold center dot.','Center the glyph by its outer bounds. Preserve the triangle’s shape and button size. Verify equal margins.','Check the horizontal and vertical extremes against the button center and compare with adjacent controls.'],
      ['centroid','Area centroid','Placing the center of mass on the crosshair shifts this solid arrow toward its narrow point.','A calculated centroid can push the tip too close to the rim. Negative space and surrounding marks also matter.','Watch the gold dot meet the red crosshair.','Center the filled triangle by its centroid. Keep the same vertices relative to each other. Check the tightest rim clearance.','Average the three vertex positions and verify the result lands on the intended center.'],
      ['optical-center','Optical centering','A small shift toward the point offsets the broad base. The correction here stops between the two calculated centers.','The best offset depends on the outline, container and neighboring controls. A different symbol needs its own review.','Hide Construction. Compare the arrow between the other transport buttons.','Adjust the play glyph by eye between its bounds center and ink center. Keep the hit box fixed. Inspect it in context.','Compare the unadjusted and adjusted marks in the same control row at actual size. Check that the input target has not moved.']
    ],
    model(m,w,y){
      const amount=[0,1,.6][m],dx=amount*w/6,dy=amount*(12-y)/3;
      const x=12-w/2+dx;
      const sample=art().fill('M'+x+' '+(4+dy)+'v16L'+(x+w)+' '+(y+dy)+'Z');
      return {sample,name:'Play symbol',label:'Gold dot · centroid',note:'Move right '+rnd(dx)+' units',value:'Move down '+rnd(dy),
        x,y:4+dy,cx:12+dx-w/6,cy:12+dy+(y-12)/3};
    },
    draw(k,m,mode,w,y,construction){
      card(k);k.oval(187,223,144,144,'#ecf2ee');
      m.sample.draw(k.c,43,79,288);
      if(construction){
        k.box(43+m.x*12,79+m.y*12,w*12,192,null,0,blue,1.6);
        k.oval(43+m.cx*12,79+m.cy*12,6,6,glow,ink,1.5);
        mark(k,187,223,12,red);
        bracket(k,43,43+m.x*12,350,'');
        bracket(k,43+(m.x+w)*12,331,350,'');
      }
      card(k,366,60,330,326);
      center(k,'In the player',531,112,278,21);
      const skip=art().fill('M6 5L17 12L6 19ZM18 5H20V19H18Z');
      [art().add(skip,24,0,-24,24),m.sample,skip].forEach((a,i)=>{
        k.box(396+i*96,171,78,78,'#e2efe9',16);
        a.draw(k.c,409+i*96,184,52);
      });
      k.line([[407,297],[656,297]],mint,6);
      k.line([[407,297],[503,297]],sea,6);
      k.oval(503,297,9,9,sea);
      center(k,'Fixed button centers',531,345,284,17,sea);
    }
  });

  g.board({
    group:'Corner geometry',question:'Why do nested rounded corners pinch in my folder icon?',
    selector:'Inner shape',controls:['Outer radius/3 10/ units','Inset/1 4 0.5/ units'],defaults:[8,3],
    links:[primer,grid,['W3C · Concentric border curves','https://www.w3.org/TR/css-backgrounds-3/#corner-shaping']],
    heading:'Offset the circle as well as the edge',
    evidence:'A rounded corner can be built from a quarter circle. Keeping its center fixed while moving the boundary inward reduces its radius by the inset, down to zero. CSS uses this relation for circular inner border corners. The silhouettes here apply it to a square icon with a transparent cutout.',
    experiment:'Pin equal radii. Switch to concentric corners and raise the inset. At a radius smaller than the inset the inner arc becomes a square turn.',
    rows:[
      ['same-radius','Repeated corner radius','Keeping both radii equal shifts the inner arc’s center away from the outer one. A thicker diagonal patch appears.','An identical radius token on nested shapes can disrupt an otherwise even border.','Follow the diagonal between the two center dots.','Repeat the same radius on both shapes. Keep the same inset. Compare the diagonal corner weight to the straight side.','Check both measured radii and compare the border on the side and at 45 degrees.'],
      ['square-cutout','Square counter','A square opening inside a round outer boundary creates a deliberate sharp accent.','At a large radius and small inset the opening can pierce the outside edge.','Look at the four corners of the transparent opening.','Cut a square counter inside a rounded icon. Preserve the outside dimensions. Check that each corner stays inside.','Trace the entire counter at the largest radius. Close any accidental breaks in the outline.'],
      ['concentric','Concentric corner radii','Reducing the inner radius by the inset keeps both centers together and the circular border even.','When the inset exceeds the outer radius the inner corner cannot keep curving around the same point.','The center dots coincide until the inner radius reaches zero.','Derive the inside radius from the outside radius minus the inset. Preserve the straight edge weight. Inspect each turn.','Compare the centers of inner and outer arcs wherever both radii are positive.']
    ],
    model(m,r,d){
      const inside=[Math.min(r,10-d),0,Math.max(0,r-d)][m];
      const sample=art().fill(rect(2,2,20,20,r)+rect(2+d,2+d,20-2*d,20-2*d,inside),ink,{rule:'evenodd'});
      return {sample,inside,name:'Rounded frame',label:'Inner and outer arcs',note:'Outer radius '+r,value:'Inner radius '+inside};
    },
    draw(k,m,mode,r,d){
      card(k);m.sample.draw(k.c,43,79,288);
      card(k,366,60,330,326);
      k.c.save();k.c.clip();
      m.sample.draw(k.c,330,24,600);
      const a=380+25*r,b=380+25*(d+m.inside),v=74+25*r,u=74+25*(d+m.inside);
      k.line([[a,74],[a,v],[380,v]],red,1.7);
      k.line([[b,74+25*d],[b,u],[380+25*d,u]],glow,1.7);
      k.oval(b,u,7,7,glow);k.oval(a,v,4,4,red);k.c.restore();
      center(k,'Whole frame',187,368);
    }
  });

  g.board({
    group:'Pixel alignment',question:'Why is a one-pixel icon blurry on an integer coordinate?',start:'edge-snap',
    selector:'Placement',controls:['Stroke width/1 3 0.5/ px','Raster size/12 32/ px','Direction/Vertical,Horizontal'],defaults:[1,16,0],
    links:[canvas,primer,grid],
    heading:'Check the edges of a stroke',
    evidence:'MDN explains how a centered stroke straddles both sides of its path. A one-pixel vertical stroke on a whole-number coordinate overlaps two pixel columns. GitHub Primer recommends aligning outside edges where possible. The enlargement here reads an actual canvas at the selected resolution and uses nearest-neighbor magnification. Browser rasterizers and display densities vary.',
    experiment:'Use a 1 px stroke at 16 px and compare center snap with edge snap. Then try 2 px. Notice when the two treatments become identical.',
    rows:[
      ['center-snap','Centerline snapping','An integer path position puts the edges of an even-width stroke on pixel boundaries.','With odd whole widths, each edge falls between boundaries and the browser shares coverage.','Inspect the narrow gray columns on either side of the ink.','Snap the centerline to whole pixels for even-width stems. Preserve the stroke width and inspect a 1× raster.','Compare coverage at even and odd widths at both target densities.'],
      ['fractional-placement','Fractional placement','A quarter-pixel shift changes coverage along both edges without changing the requested width.','A crisp design can soften after translation, scaling or fractional layout in the host app.','Locate the less opaque edge of each stem.','Retain the fractional offset while testing the glyph. Preserve stem widths. Inspect output at native scale and compare a snapped version.','Measure actual device-pixel positions after transforms. Compare both edges in a native screenshot.'],
      ['edge-snap','Outer-edge snapping','Placing the first edge on a pixel boundary offsets the path by half its width. Whole widths then have two aligned edges.','With a fractional width, the opposite edge can still be soft. Curves need different judgment.','Look for a clean edge along the start of each bar.','Place each straight outer edge on a device-pixel boundary. Keep the icon box fixed. Check even and odd stroke widths.','Capture the final glyph at the exact output density and inspect edge coverage with nearest-neighbor zoom.','pixel perfect crisp icon half pixel']
    ],
    model(m,w,n,rot){
      const base=Math.round(n*.3),x=[base,base+.25,Math.round(base-w/2)+w/2][m];
      const y=Math.round(n*.17);
      const shape=art(n).line('M'+x+' '+y+'V'+(n-y)+'M'+(n-x)+' '+y+'V'+(n-y),w,ink,{cap:'butt'});
      const sample=art(n).add(shape,0,0,n,n,90*rot);
      const bitmap=raster(sample,n),data=bitmap.getContext('2d').getImageData(0,0,n,n).data;
      const coverage=Array.from({length:n},(_,i)=>data[4*(rot?i*n+Math.floor(n/2):Math.floor(n/2)*n+i)+3]/255);
      return {sample,bitmap,name:'Pause bars',label:'Sampled at '+n+' × '+n+' px',note:'Path center '+x+' px',value:'First edge '+(x-w/2)+' px',coverage};
    },
    draw(k,m,mode,w,n,rot){
      card(k);zoom(k,m.bitmap,43,79,288);
      card(k,366,60,330,326);
      center(k,rot?'Coverage by row':'Coverage by column',531,105,282,19);
      const gap=272/n;
      for(let j=0;j<n;j++){
        const d=m.coverage[j],height=d*148;
        k.box(395+j*gap,136,gap-2,148,'#e5ede9');
        if(d>0)k.box(395+j*gap,284-height,gap-2,height,d>=.999?sea:red);
      }
      k.line([[392,286],[670,286]],ink,1);
      k.box(404,319,17,17,sea,2);k.word('Solid',430,333,17);
      k.box(535,319,17,17,red,2);k.word('Partial',561,333,17);
    }
  });

  g.board({
    group:'Optical sizes',question:'How can I keep lighthouse windows open in a tiny icon?',start:'small-master',
    selector:'Size strategy',controls:['Delivery size/12 40/ px','Base stroke/1 2.5 0.25/ units'],defaults:[16,1.5],
    links:[symbols,primer,grid],
    heading:'Scale the drawing or change it',
    evidence:'Google’s optical-size axis adjusts symbol thickness as size changes. Primer shows a different strategy with a shared stroke width across two icon sizes. Here proportional scaling, a 1.5 px floor and a separate small drawing use the same box. The floor and detail breakpoints are illustrative.',
    experiment:'Set the size to 16 and compare the three methods. At 32 the small master uses the larger drawing again. Check the real-size row before judging the enlarged crop.',
    rows:[
      ['proportional-icon','Proportional icon scaling','A single vector drawing preserves the proportions of the roof, beams and windows at every size.','Fine strokes can fall below one raster pixel and lose contrast at small sizes.','Watch the slivers between the beam strokes.','Scale one vector master proportionally. Preserve all stroke ratios. Check the smallest raster beside the reference master.','Measure the stroke as a fraction of the icon width at two display sizes. Inspect any lost details.'],
      ['stroke-floor','Minimum stroke weight','A floor keeps the narrowest lines from shrinking further once they reach the chosen pixel width.','Fat strokes can close gaps even as their edges get clearer.','At 16 px, inspect the gaps around the lantern before and after the floor.','Apply a minimum rendered stem thickness. Preserve the viewBox. Check that no counters close.','Test the smallest and largest size. Verify where the floor begins and inspect neighboring gaps.'],
      ['small-master','Small-size master','Removing the side beams and simplifying the lantern at small sizes gives the main outline room.','A redraw can lose a defining feature. Keep the same roof profile and test the symbol without a caption.','Shrink below 24 px, then below 18. Count the details that remain.','Draw a dedicated small icon. Preserve the silhouette. Enlarge fragile gaps and drop secondary details only where necessary.','Compare the two size-specific assets at the exact breakpoint. Verify consistent recognition and no clipped edges.','optical size redraw responsive simplified icon']
    ],
    model(m,size,w){
      const width=m===0?w:m===1?Math.max(w,36/size):Math.max(w,29/size);
      const detail=m===2?(size<18?0:size<24?1:2):2;
      const sample=icon('light',{width,detail});
      return {sample,detail,name:'Lighthouse master',label:'Optical sizing',note:'Rendered stroke '+rnd(width*size/24)+' px',value:size+' × '+size+' px'};
    },
    draw(k,m,mode,size){
      card(k);zoom(k,raster(m.sample,size),43,79,288);
      card(k,366,60,330,326);
      center(k,'Vector master',531,106,267,19);
      m.sample.draw(k.c,430,121,202);
      center(k,['Outline only','Tower stripe','Stripe and beams'][m.detail],531,356,270,17,sea);
    }
  });
})();
