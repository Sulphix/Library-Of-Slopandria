// Tiny portraits, surface studies and the paths behind their contour pixels.
(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,clamp,noise,crab,pearl,pal,mix,channels,four,eight,points}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {round,floor,max,min,abs,cos,sin,PI}=Math;
  const yu=['Derek Yu · Pixel art basics','https://www.derekyu.com/makegames/pixelart.html'];
  const silhouette=['FrostDrive · Silhouettes, doubles and curves','https://tips.clip-studio.com/en-us/articles/5360'];
  const clusters=['Pedro Medeiros · Sketching in clusters','https://saint11.art/pixel_art_articles/article2/'];
  const lights=['Pedro Medeiros · Basic shading','https://saint11.art/pixel_art_articles/article4/'];
  const aa=['Pedro Medeiros · Anti-aliasing and banding','https://saint11.art/pixel_art_articles/article5/'];
  const smooth=['Pixel Parmesan · Anti-aliasing fundamentals','https://pixelparmesan.com/blog/anti-aliasing-fundamentals-for-pixel-artists'];
  const background='Background/Dawn,Deep sea,Fog//The same backing is used at both viewing sizes.';
  const backs=[cream,deep,'#abc3c4'];
  const lift='Claw lift/0 11/ px/Watch the space between the claw and the cabin.';
  // This is a deliberately coarse artistic grouping by source indices.
  function group(c){
    return !c?null:[ink,plum,slate,rust,deep].includes(c)?ink:[gold,cream,sun].includes(c)?cream:water;
  }
  study({
    group:'Reading a small sprite',question:'Can I still recognize the character when all the detail disappears?',
    pair:['silhouette','focal-detail','Silhouette vs full details','Find the gaps beside the cabin and the tiny marks around the eyes.'],
    selector:'Readability test',controls:[lift,'Reach/-6 1/ px/Slide the raised claw relative to the cabin.',background],defaults:[8,-1,0],
    links:[silhouette,yu,clusters],heading:'Take details away in stages',
    evidence:'FrostDrive recommends separating important shapes in silhouette. Derek Yu checks whether large light and dark shapes survive the details. Here the harbor courier carries a bell-shaped cabin. The three-value test assigns each source color to a hand-picked group. It is an editing exercise, not a luminance measurement.',
    experiment:'Raise the right claw. In silhouette, slide it toward the roof until the gap closes. Switch to three values and then to the full details. Which cues identify the face at small size?',
    rows:[
      ['focal-detail','Focal details','A few high-contrast eye and window pixels turn a simple silhouette into a specific character.','Giving every edge equal contrast makes the windows compete with the expression.','Find the eye glints, then compare their size with the door.','Add the smallest contrasting details around the focal feature. Preserve broad light and dark groups and verify the feature still reads at play size.'],
      ['value-groups','Three-value grouping','Combining nearby swatches into broad dark, middle and light shapes reveals what attracts attention.','The grouping can hide useful differences between hues, especially in the middle range.','Compare the face with the bright roof and door. Which area wins at small size?','Group the sprite into three values without moving its outline. Check that the face stays distinct from the costume at play size.'],
      ['silhouette','Silhouette test','One flat shape exposes the gaps that separate a claw, a leg or a prop from the body.','An internal feature such as an eye vanishes. Check a value study before discarding it.','Trace the notch between the raised claw and the roof.','Test the sprite as a solid silhouette. Preserve its footprint and anchor. Adjust the reach until the action reads on both light and dark backings.','negative space pose overlap']
    ],
    build(mode,h,reach,b){
      const shape=crab({lift:h,reach}),image=mode===0?shape:shape.map((x,y,c)=>mode===1?group(c):c&&ink);
      return {image,back:backs[b],tip:'Palette in this view',measure:'Courier · 42 × 32 pixels',readout:image.colors().length+' visible '+(mode===2?'color':'colors'),
        detail:'Claw raised '+h+' px'};
    }
  });
  function components(image,color,adj=four){
    const seen=new Set(),out=[];
    image.each((x,y,c)=>{
      const key=x+y*image.w;
      if(c!==color||seen.has(key))return;
      const stack=[[x,y]];seen.add(key);
      for(const [a,b] of stack)for(const [i,j] of adj){
        const id=(a+i)+(b+j)*image.w;
        if(!seen.has(id)&&image.get(a+i,b+j)===color){seen.add(id);stack.push([a+i,b+j])}
      }
      out.push(stack);
    });
    return out;
  }
  p.components=components;
  study({
    group:'Surface clusters',question:'Why does the texture look like salt and pepper?',start:'clusters',
    selector:'Mark placement',controls:['Light pixels/6 36 3/ px/All three methods spend this same budget.','Texture seed/1 12//Choose a repeatable pattern.'],defaults:[21,3],
    links:[clusters,yu],heading:'Move the same pixels into fewer shapes',
    evidence:'A cluster is a connected shape in one color. Medeiros starts with big masses, then places smaller shapes and intentional single pixels. The count here treats only side contacts as connections. Two diagonal neighbors count separately, even if they look joined to you.',
    experiment:'At 21 light pixels, compare scattered marks, grouped marks and one glint. Check the change in isolated pixels. Then try the same placement rules with a different seed.',
    rows:[
      ['stray-pixels','Stray pixels','Scattered bright cells break up the surface. The same mark can read as a grain or as a stray dot.','Some materials need specks. Removing them all can make rough stone look polished.','Count the separate pale points on the stone.','Audit isolated highlights with four-neighbor connectivity. Keep the outline and light-pixel budget fixed. Check which dots still describe the surface.','orphan pixel noise'],
      ['clusters','Pixel clusters','Several neighboring cells share a color and read as one mark. Large marks survive reduction better than scattered specks.','Joining every accent can erase fine pitting or texture.','Look at the patch edges in the small preview.','Consolidate stray light pixels into connected clusters. Preserve the light-pixel count and outer shape. Verify that fewer highlights stand alone.'],
      ['single-pixel','One-pixel accent','Concentrating the remaining light into one patch gives a lone glint room to stand out.','A spark can disappear against another highlight or after resampling.','Find the separate pinprick beside the large highlight.','Reserve one isolated glint and group the remaining highlights. Keep their combined area fixed. Count isolated pixels at native size.']
    ],
    build(m,count,seed){
      const image=pearl(14,[ink,deep,water,surf,lime]).map((x,y,c)=>c===lime?surf:c);
      const candidates=[];
      image.each((x,y,c)=>{if(c&&c!==ink)candidates.push([x,y])});
      const centers=Array.from({length:6},(_,i)=>[7+noise(i,5,seed)*15,7+noise(i,7,seed)*15]);
      const dist=(x,y,[a,b])=>(x-a)**2+(y-b)**2;
      const score=([x,y])=>m===0?noise(x,y,seed):m===1?min(...centers.map(pt=>dist(x,y,pt))):dist(x,y,[10+seed%4,9+seed%3]);
      const scores=candidates.map(pt=>[score(pt),pt]).sort((a,b)=>a[0]-b[0]);
      for(let i=0;i<count-(m===2?1:0);i++)image.put(...scores[i][1],cream);
      if(m===2)image.put(18+seed%3,14,cream);
      const groups=components(image,cream),solo=groups.filter(r=>r.length===1).length;
      return {image,ramp:[ink,deep,water,surf,cream],measure:count+' light pixels · '+groups.length+' groups',
        readout:solo+' isolated',detail:'Largest group · '+max(...groups.map(r=>r.length))+' px'};
    }
  });
  study({
    group:'Outlines',question:'Can a sprite keep its edge without a heavy dark border?',start:'selective-outline',
    selector:'Outer edge',controls:[lift,background,'Thickness/1 3/ px'],defaults:[6,0,1],
    links:[yu,lights],heading:'Try the contour on a different background',
    evidence:'In Derek Yu’s selective outlining technique, the lit edge can borrow a lighter color while the shadow edge remains dark. The three versions here extend the occupied silhouette by the same number of cells. Local color follows a nearby fill. The selective version checks which edges face the upper left.',
    experiment:'At one pixel, hold the pose and backing fixed. Compare the claw’s upper edge with its underside. Try Deep sea to find the point at which the dark contour begins to disappear.',
    rows:[
      ['solid-outline','Solid outline','A single dark rim separates adjacent shapes and keeps a strong boundary against a light scene.','Dark ground can swallow the outside edge. Each extra ring also makes the sprite larger.','Follow the contour under the feet.','Add a dark outer keyline to the sprite. Keep all interior colors. Check the expanded bounds and contrast against each background.'],
      ['colored-outline','Local-color outline','A darker version of the nearby material carries its hue out to the boundary.','A nearby dark seam can supply the wrong edge color. Check corners individually.','Compare the crab’s red boundary with the blue-green shell.','Replace the outside keyline with darker local material colors. Keep the outline coverage identical. Verify color changes at material seams.'],
      ['selective-outline','Selective outlining','Lighter lines on the lit side soften the contour. Darker lower edges still define the shadow side.','A bright edge may vanish in front of pale scenery. Check the sprite in motion over varied ground.','Compare the upper left edge with the lower right.','Lighten the contour on light-facing edges while retaining the dark shadow edge. Preserve the silhouette and verify it on contrasting backgrounds.','selout light source']
    ],
    build(mode,height,b,depth){
      let image=new Raster(50,40).paste(crab({lift:height,outline:false}),4,4);
      const base=image.data.filter(Boolean).length;
      for(let n=0;n<depth;n++){
        const prev=image;
        image=prev.map((x,y,c)=>{
          if(c)return c;
          const neighbors=four.map(([i,j])=>prev.get(x+i,y+j));
          const nearby=neighbors.find(col=>col&&col!==ink)||neighbors.find(Boolean);
          if(!nearby)return null;
          if(mode===0)return ink;
          if(mode===1)return mix(nearby,ink,.45);
          return neighbors[1]||neighbors[2]?mix(nearby,sun,.55):ink;
        });
      }
      return {image,back:backs[b],measure:'New edge area · '+(image.data.filter(Boolean).length-base)+' px',readout:'Rings · '+depth};
    }
  });
  function runs(points){
    const sizes=[];
    for(const [i,[,y]] of points.entries())if(i===0||points[i-1][1]!==y)sizes.push(1);else sizes[sizes.length-1]++;
    return sizes;
  }
  function chart(values){
    return ({box,word,ink,teal,rust})=>{
      const d=min(26,186/values.length),r=max(...values);
      word('Run lengths',485,96,19,ink,650);
      word('Top to bottom',485,122,16,teal);
      values.forEach((v,i)=>{
        const x=492+i*d;
        box(x-d*.34,299-126*v/r,d*.68,126*v/r,i%2?rust:teal,2);
        word(v,x,321,15,ink,650,'center',d-1);
      });
      word('Pixels in each row',485,362,16,ink,600);
    };
  }
  p.runs=runs;
  study({
    group:'Line cleanup',question:'Why does my one-pixel diagonal look thicker at every corner?',start:'double-pixels',
    selector:'Stroke',controls:['Drop/4 11/ px/Vertical distance between endpoints.','Run/21 35/ px/Horizontal distance between endpoints.'],defaults:[8,27],
    links:[silhouette,yu,clusters],heading:'Trace a taut line between two pins',
    evidence:'FrostDrive calls the extra cells that thicken turns doubles. Derek Yu uses jaggy for a break in the expected rhythm. The demo builds an evenly sampled centerline, then either adds a corner cell at every step or displaces a short part of the middle. Bars count painted cells in each row, excluding the pins.',
    experiment:'Start with a run of 27 and a drop of 8. Count the extra cells in the thickened line. Then change Drop without moving the left pin and watch the row counts.',
    rows:[
      ['double-pixels','Doubled corners','Adding a corner cell at each diagonal join turns a diagonal contact into a right angle. The bends look heavier.','Those extra cells can be intentional when the path must stay connected by its sides.','Turn on Pixel grid and find a three-cell elbow.','Remove excess elbow pixels from diagonal strokes. Preserve endpoints. Confirm one line cell per occupied column unless a side-connected path is required.','doubles corner pixel perfect'],
      ['line-jaggies','Line jaggies','An off-rhythm step makes a taut line look dented even when its endpoints agree.','Unequal steps can be necessary. A slope rarely divides evenly into whole pixels.','Find the sudden kink around the middle pin-to-pin distance.','Locate the break in the staircase rhythm. Keep both anchors and the intended slope. Compare middle run lengths against their neighbors.'],
      ['thin-line','One-pixel line','A single sampled height per column spreads the steps over the run without adding corner weight.','On a steep line it is safer to exchange rows and columns. A thin diagonal can also leak under eight-way flood fill.','Read the steps from left to right with the grid on.','Trace a thin diagonal along the dominant axis. Preserve both endpoints. Check each sample and remove accidental doubled bends.','pixel perfect pencil staircase']
    ],
    build(m,h,w){
      let line=points(3,3,3+w,3+h);
      if(m===0)line=line.flatMap((pt,i)=>i&&line[i-1][1]!==pt[1]?[[pt[0],pt[1]-1],pt]:[pt]);
      if(m===1){
        const start=floor(w/2);
        for(let i=start;i<=start+1;i++)line[i][1]--;
      }
      const image=new Raster(43,18);
      for(const [x,y] of line)image.put(x,y,ink);
      image.box(1,2,2,3,coral).box(4+w,2+h,2,3,coral);
      const counts=Array.from({length:h+1},(_,i)=>line.filter(pt=>pt[1]===i+3).length);
      return {image,back:cream,side:chart(counts),measure:line.length+' line pixels',readout:'Run '+w+' · drop '+h};
    }
  });
  study({
    group:'Curved edges',question:'How do I smooth a pixel curve without softening its edges?',start:'curve-rhythm',
    selector:'Step pattern',controls:['First step/5 10/ px','Rows/5 9//The chart starts at the top.'],defaults:[8,7],
    links:[yu,clusters],heading:'Shape a sail by changing the lengths of its steps',
    evidence:'A regular slope and a curve need different rhythms. Medeiros demonstrates how a change in direction can be suggested by growing or shrinking the steps. This sail uses a hand-shaped sequence of horizontal runs. The kinked version swaps two runs while keeping the same total width. The straight version redistributes that width.',
    experiment:'Toggle between the kink and the smooth curve. The two endpoints stay fixed. Read the chart and identify where the taper reverses.',
    rows:[
      ['straight-runs','Even step rhythm','Similar-length runs distribute a straight slant evenly across a pixel grid.','Equal runs cannot show a gradual change of direction.','Compare the largest bar with the smallest one.','Distribute straight-edge steps evenly while preserving both endpoints. Verify that interior runs differ by at most one pixel.'],
      ['curve-kink','Curve kink','A short step followed by a much longer one reverses the trend and introduces a visible bump.','A corner may be intentional. Check whether the edge is meant to bend smoothly there.','Find the upward jump in the middle bars.','Identify the out-of-order steps in the curved edge. Preserve its bounding box. Compare the kink against a progressively tapering version.'],
      ['curve-rhythm','Progressive curve','Decreasing the width of each successive row turns a shallow slope into a steeper one.','A strict decrease is impossible when there are more rows than available widths. Some repeats are useful.','Follow the sail from the broad top step to the narrow bottom step.','Taper the run lengths through the arc without introducing a sharp change of direction. Preserve its endpoints. Check the sequence row by row.']
    ],
    build(m,start,n){
      const rows=Array.from({length:n},(_,i)=>round(1+(start-1)*(1-i/(n-1))));
      const length=rows.reduce((a,b)=>a+b,0);
      if(m===0)for(let i=0;i<n;i++)rows[i]=round((i+1)*length/n)-round(i*length/n);
      if(m===1){const i=floor(n/2);[rows[i-1],rows[i+1]]=[rows[i+1],rows[i-1]]}
      const image=new Raster(length+5,n+6);
      let x=2;
      for(const [i,w] of rows.entries()){
        image.box(1,i+2,x-1,1,sun).box(x,i+2,w,1,rust);
        x+=w;
      }
      image.box(1,1,1,n+3,ink).box(0,n+3,length+3,1,deep).box(2,n+4,length-1,1,ink);
      return {image,back:sky,side:chart(rows),measure:'Sail width · '+length+' px',readout:n+' steps'};
    }
  });
})();
