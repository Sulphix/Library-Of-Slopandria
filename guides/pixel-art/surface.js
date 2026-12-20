(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,mix,clamp,swatches}=p;
  const {ink,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {floor,round,max,min,abs,sqrt}=Math;
  const aa=['Pedro Medeiros · Anti-aliasing and banding','https://saint11.art/pixel_art_articles/article5/'];
  const smooth=['Pixel Parmesan · Anti-aliasing fundamentals','https://pixelparmesan.com/blog/anti-aliasing-fundamentals-for-pixel-artists'];
  const fringe=['Adobe · Fringe pixels around a selection','https://helpx.adobe.com/uk/photoshop/desktop/make-selections/refine-modify-selections/fringe-pixels-around-a-selection.html'];
  const shade=['Pedro Medeiros · Basic shading','https://saint11.art/pixel_art_articles/article4/'];
  const yu=['Derek Yu · Pixel art basics','https://www.derekyu.com/makegames/pixelart.html'];
  const material=['Godot · Surface roughness and reflection','https://docs.godotengine.org/en/4.4/tutorials/3d/standard_material_3d.html'];
  study({
    group:'Anti-aliasing',question:'How can I soften a stair-step without blurring the whole sprite?',start:'inner-aa',
    controls:['Edge rise/4 16/ px','Backdrop/Sand,Sea,Dusk//Test the same foreground on different values.'],defaults:[9,2],
    heading:'Separate interior smoothing from a baked edge',links:[aa,smooth,fringe],
    evidence:'Hand anti-aliasing places selected intermediate colors. Here the inner version softens the red stripe inside the sail. Exterior smoothing uses the actual backdrop. The fringe example saves pale edge pixels against sand, then changes the backdrop without repainting them. Adobe describes this color contamination in cutouts. The stepped coverage here is a simplified illustration.',
    experiment:'Set Backdrop to Sand. Compare exterior smoothing and the matte fringe, then change only the backdrop to Dusk. Inspect the cells just above the sail. Check that the inner treatment never touches them.',
    rows:[
      ['hard-edge','Hard pixel edge','Each cell takes one of its neighbors’ two colors. The boundary stays easy to edit and recolor.','Shallow slopes can show a conspicuous staircase at high contrast.','Look at the top steps and the red stripe inside.','Keep the boundary binary and align every edge cell to the source grid. Preserve the slope. Verify no intermediate colors appear.','aliased edge'],
      ['inner-aa','Internal anti-aliasing','Adding midtones at the ends of the stripe steps softens its edge without introducing background color.','This leaves the outer contour hard. Too many midtones make the stripe appear fuzzy.','Inspect the narrow transition at the red stripe.','Use a limited set of intermediate colors at interior step corners. Keep the outside contour untouched. Check the sprite over two backgrounds.'],
      ['outer-aa','External anti-aliasing','Edge colors between the sail and the current backdrop make the outside steps appear less abrupt.','This version assumes a known background. A flattened edge cannot adapt to a later change in scenery.','Find the intermediate cells on the top edge of the sail.','Smooth the exterior on the intended backing while preserving the stripe. If the asset must move, verify the edge over a second backdrop before flattening.'],
      ['matte-fringe','Matte fringe','An edge mixed for a pale background retains pale pixels when moved to a darker one. This produces a visible halo.','A matching backdrop can hide contamination. A pale rim might also be intentional light.','Select Dusk, inspect the pale edge, then switch to Sand.','Remove the old matte color from the boundary while keeping the silhouette. Check compositing over light and dark tiles for surviving halos.','alpha fringe halo']
    ],
    build(mode,rise,b){
      const bg=[sand,water,ink][b],image=new Raster(41,27,bg);
      for(let x=3;x<38;x++){
        const edge=3+rise*(x-3)/34;
        for(let y=2;y<25;y++){
          const d=y-edge;
          const coverage=clamp(round((d+.5)*4)/4);
          let c=d<0?bg:d<3?cream:d<5?coral:cream;
          if(mode===1&&abs(d-3)<.5)c=mix(cream,coral,clamp(round((d-2.5)*4)/4));
          if(mode===1&&abs(d-5)<.5)c=mix(coral,cream,clamp(round((d-4.5)*4)/4));
          if(mode>=2&&coverage>0&&coverage<1)c=mix(mode===2?bg:sand,cream,coverage);
          image.put(x,y,c);
        }
      }
      image.box(1,1,2,25,plum).box(0,25,40,1,rust);
      return {image,back:bg,measure:'Sail · '+rise+' px rise',readout:image.colors().length+' colors',detail:['Binary edge','Midtones inside','Midtones outside','Sand matte'][mode]};
    }
  });
  study({
    group:'Banding',question:'Why does my shading seem to underline every stair-step?',start:'parallel-bands',
    controls:['Step width/2 7/ px','Shade depth/1 4/ px'],defaults:[4,2],
    heading:'Look for corners that turn at the same time',links:[aa,smooth],
    evidence:'Banding in pixel art often refers to nearby rows of colors that follow each other too precisely. It can expose the grid or flatten a form. This exercise aligns the upper and lower boundaries of a shadow, shifts one boundary, then breaks the parallel into shorter patches. The best solution depends on whether the shape is trim, a ridge or a cast shadow.',
    experiment:'Turn the grid on. Look down the column where the dark edge steps. Does the teal boundary also turn there? Increase Step width and compare the same three placements.',
    rows:[
      ['parallel-bands','Parallel banding','A shadow that copies every contour step reinforces the staircase and can resemble a second outline.','A repeating border is useful on manufactured trim. Its regularity may be the intended effect.','Check whether both colors turn in the same column.','Find neighboring color bands with synchronized steps. Preserve the object edge and check whether moving only the shading gives a clearer form.'],
      ['staggered-bands','Staggered shading','Moving the lower step away from the top corner interrupts the long aligned column.','A uniform offset can still create an obvious repeating pattern. Inspect the whole edge.','Count columns between each dark step and its teal counterpart.','Stagger the shade breaks relative to the outside edge. Preserve the outline and verify the corners no longer coincide.'],
      ['broken-bands','Broken shadow clusters','A few irregular patches describe local facets without tracing a second line beside the outline.','Too many little gaps can produce a noisy edge. Check for unintentional single dots.','Find the gaps where the dark teal no longer follows the ink.','Regroup the parallel shadow into local facets. Keep the outer path. Check that the new breaks support a plausible surface at native size.']
    ],
    build(mode,w,d){
      const image=new Raster(40,30,cream);
      for(let x=0;x<40;x++){
        const top=2+floor(x/w),base=1+d+2;
        const low=mode===0?top+1+d:mode===1?base+floor((x+floor(w/2))/w):top+1+((x+2)%(2*w+1)<w+1?d+floor((x%w)/2):0);
        image.box(x,top,1,30-top,surf).box(x,top+1,1,low-top-1,water).put(x,top,ink);
      }
      return {image,ramp:[cream,ink,water,surf],measure:'Outline · '+w+' px per step',readout:'Shade depth · '+d+' px'};
    }
  });
  const ramps=[[ink,deep,water,surf,foam,cream],[ink,plum,rust,coral,gold,sun],[ink,moss,'#569679',lime,'#d7e892',cream]];
  const palette='Palette/Sea glass,Amber,Lichen';
  study({
    group:'Volume in a few colors',question:'Why does my round object look like an inflated cushion?',start:'pillow-shading',
    controls:['Tone steps/2 5//Excludes the outer ink line.',palette],defaults:[4,0],
    heading:'Visualize where light comes from',links:[shade,yu],
    evidence:'Medeiros describes pillow shading as darkening every edge without a directional light. A contrasting method is to group values by the direction each part faces. Here an ideal sphere supplies the directions and an upper-left light defines the ramp. The cut planes of the faceted version snap those directions before shading. All versions share the same outline.',
    experiment:'Pin the pillow version, then switch to directional shading. The outside ink stays in place. Compare where the lightest color sits. Lower Tone steps to two and inspect the dividing shape.',
    rows:[
      ['pillow-shading','Pillow shading','Brightness falls away from the center equally in every direction. Nested outlines make the middle look inflated.','This can work for a glowing button. It rarely agrees with strong light arriving from one side.','Trace the concentric rings from the center to the ink.','Check for concentric tone bands around the silhouette. Keep its outline and palette. Compare against a version lit from one clear direction.'],
      ['directional-shading','Directional clusters','Grouping similarly lit surface directions into one color places an asymmetric light patch on a round object.','A direction alone cannot describe reflected scenery or cast shadows.','Find the brightest part above and left of center.','Build directional light and shadow clusters from a single key. Preserve the silhouette and color count. Check that the brightest patch faces the key.'],
      ['facet-shading','Flat facets','Quantizing surface directions gives neighboring pixels the same light level across visible planes.','Large plateaus suggest a cut surface. They can look too angular for smooth fruit or skin.','Trace the straight stretches in the light and shadow boundary.','Assign a consistent tone to each visible face. Retain the outline and light direction. Check that plane changes align with the color breaks.','flat planes']
    ],
    build(mode,n,r){
      const colors=Array.from({length:n},(_,i)=>ramps[r][1+round(i*4/(n-1))]);
      const image=new Raster(31,31).map((x,y)=>{
        let a=(x-15)/14,b=(y-15)/14;
        const d=a*a+b*b;
        if(d>1)return null;if(d>.86)return ink;
        if(mode===2){a=round(a*2)/2;b=round(b*2)/2}
        const l=mode===0?1-sqrt(d):clamp(.24-.43*a-.52*b+.42*sqrt(max(0,1-a*a-b*b)));
        return colors[min(n-1,floor(n*l))];
      });
      return {image,ramp:[ink,...colors],measure:'One silhouette · '+n+' tone steps',readout:['Centered','Upper-left light','Cut planes'][mode]};
    }
  });
  study({
    group:'Highlight shapes',question:'How can I suggest a shiny surface with a tiny palette?',
    controls:['Light offset/-8 8/ px',palette],defaults:[-4,1],links:[shade,material],
    heading:'Compare the shape and placement of bright marks',
    evidence:'Godot’s material reference connects roughness to blurred versus sharp reflection. These drawings translate that cue into a few clusters. The broad patch, sharp glint and reflected stripe are artistic shorthand. They do not reconstruct an environment or measure physical roughness.',
    experiment:'Leave the base palette alone. Change highlight treatments and compare the boundary between the two brightest tones. Move the light across the object and check which marks follow.',
    rows:[
      ['matte-highlight','Broad diffuse patch','A broad, gently stepped bright area suggests that the surface turns toward a light.','A soft patch alone may read as painted color. Check the rest of the lighting.','Find the two broadest adjoining tones.','Describe a matte form with grouped diffuse tones. Keep its outline. Check that the brightest area is broad without a sharp point.'],
      ['glint','Sharp glint','An abrupt jump to a small bright cluster suggests a concentrated reflection.','A dot unrelated to the light direction can read as a hole, rivet or eye.','Watch the little bright patch move with the lit area.','Place one compact glint on the lit face. Preserve the surrounding shades. Verify it separates from the base color at play size.'],
      ['reflection-strip','Reflection stripe','A bright stripe beside a dark stripe suggests a boundary in the reflected scene.','A perfectly straight stripe can read as a painted band. Bend it with the object.','Trace the bright stripe as it bends toward the center.','Shape a reflected light band beside a contrasting dark band. Preserve the silhouette. Verify the reflection curves with the object.','metal chrome polished']
    ],
    build(mode,offset,r){
      const colors=ramps[r];
      const image=new Raster(31,31).map((x,y)=>{
        const a=x-15,b=y-15,d=a*a+b*b;
        if(d>196)return null;if(d>169)return ink;
        const q=(a-offset)**2+(b+5)**2;
        if(mode===2){
          const u=a-offset+.035*b*b;
          if(u>=0&&u<3)return colors[5];
          if(u>=3&&u<6)return colors[1];
          if(u>-2&&u<0)return colors[4];
        }
        if(mode===1&&q<=4)return colors[5];
        return colors[q<38?4:q<120?3:q<262?2:1];
      });
      return {image,ramp:colors,measure:'Light offset · '+offset+' px',readout:['Broad patch','Small glint','Bent strip'][mode]};
    }
  });
})();
