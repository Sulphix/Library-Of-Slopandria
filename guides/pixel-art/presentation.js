(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,crab,wrap,mix,clamp,sail,cove,pearl,beacon}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {round,floor,max,min,abs,cos,sin,PI}=Math;
  const pixel=['MDN · Displaying crisp pixel art','https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look'];
  const smooth=['MDN · Canvas image smoothing','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled'];
  const scale=['Scale2x · Neighbor-based enlargement','https://www.scale2x.it/algorithm'];
  const viewport=['Godot · Integer scaling and aspect policies','https://docs.godotengine.org/en/4.6/tutorials/rendering/multiple_resolutions.html'];
  const aspect=['ScummVM · Aspect ratio correction','https://docs.scummvm.org/en/v2.9.1/advanced_topics/understand_graphics.html'];
  const sprite=['Godot · Sprite2D import and offset','https://docs.godotengine.org/en/stable/classes/class_sprite2d.html'];
  const at=(im,x,y)=>im.get(clamp(x,0,im.w-1),clamp(y,0,im.h-1));
  function linear(im,x,y){
    const l=floor(x),u=floor(y);
    const top=mix(at(im,l,u),at(im,l+1,u),x-l),bottom=mix(at(im,l,u+1),at(im,l+1,u+1),x-l);
    return mix(top,bottom,y-u);
  }
  function resize(im,w,h,soft=false){
    return new Raster(w,h).map((i,j)=>{
      const x=(i+.5)*im.w/w-.5,y=(j+.5)*im.h/h-.5;
      return soft?linear(im,x,y):at(im,round(x),round(y));
    });
  }
  function scale2x(im){
    return new Raster(im.w*2,im.h*2).map((x,y)=>{
      const i=floor(x/2),j=floor(y/2),dx=x%2?1:-1,dy=y%2?1:-1;
      const a=at(im,i+dx,j),b=at(im,i,j+dy);
      return a===b&&a!==at(im,i-dx,j)&&b!==at(im,i,j-dy)?a:im.get(i,j);
    });
  }
  const backdrop='Backdrop/Sky,Ink,Sand';
  study({
    group:'Enlargement filters',question:'Why does my sprite look fuzzy when I make it twice as large?',start:'nearest-upscale',
    controls:['Claw height/1 11/ px',backdrop],defaults:[8,2],links:[pixel,smooth,scale],
    heading:'Inspect the shape of one enlarged corner',
    evidence:'Each method doubles the source width and height. Nearest sampling repeats a cell four times. The linear example interpolates four nearby RGB samples with rounding between passes. Scale2x examines matching neighbors to infer a corner using existing colors. The browser may resample the whole teaching panel at its display size. Inspect pixels or save the source output to check the actual grid.',
    experiment:'Pin nearest sampling and switch to bilinear. Compare the number of colors at the eye glint. Then examine the roof corners under Scale2x. Does the shape still look hand-authored?',
    rows:[
      ['nearest-upscale','Nearest-neighbor doubling','An exact twofold enlargement repeats each cell in a two-by-two block. No intermediate colors enter the image.','At a fractional scale some source cells cover more screen columns than others. Further scaling elsewhere can soften the result.','Trace the square groups in the eye and the roof.','Enlarge the original sprite by two with nearest sampling. Preserve palette and transparency. Check that each input pixel maps to exactly four matching cells.'],
      ['bilinear-upscale','Bilinear enlargement','Mixing nearby color samples produces intermediate edges. This can soften the staircase but also soften crisp highlights.','Tiny features can dissolve, and the original palette no longer bounds the output colors.','Inspect the narrow mixed colors beside the pupils.','Compare bilinear sampling with nearest at the same output dimensions. Preserve source art. Count new edge colors and judge whether one-pixel accents survive.'],
      ['scale2x','Scale2x','A local rule rounds some block corners by borrowing matching neighbor colors. It can reshape a stair without adding new colors.','A mistaken corner inference can change a deliberately square detail or tiny lettering.','Compare the outline around the claws to plain doubling.','Apply Scale2x to the same source. Keep all colors within the input palette. Compare intentional right angles and inspect the nearest-border convention.','EPX edge preserving pixel scale']
    ],
    build(mode,h,b){
      const source=new Raster(42,32,[sky,ink,cream][b]).paste(crab({lift:h}));
      const image=mode===2?scale2x(source):resize(source,84,64,mode===1);
      return {image,wide:true,back:[sky,ink,cream][b],measure:'42 × 32 → 84 × 64',readout:source.colors().length+' → '+image.colors().length+' colors'};
    }
  });
  const scene=cove(64,48).paste(sail(),43,22);
  function fit(m,w,h){
    const q=m===3?max(w/scene.w,h/scene.h):min(w/scene.w,h/scene.h);
    const s=m===0?floor(q):q;
    const W=m===2?w:round(s*scene.w),H=m===2?h:round(s*scene.h);
    const x=floor((w-W)/2),y=floor((h-H)/2);
    return {image:new Raster(w,h,ink).paste(resize(scene,W,H),x,y),W,H,x,y};
  }
  study({
    group:'Viewport fit',question:'Why do pixel widths change when I resize the game window?',start:'integer-fit',
    controls:['Window width/90 186 2/ px','Window height/58 132 2/ px'],defaults:[158,112],
    heading:'Decide which constraint may give way',links:[viewport,pixel,aspect],
    evidence:'Godot distinguishes integer from fractional scale modes and supports different aspect policies. This model fits a fixed 64 × 48 camera image into the chosen output window. All sampling is nearest. Fractional dimensions are rounded to whole destination pixels, so a tiny aspect discrepancy is possible. The dark bars belong to the output.',
    experiment:'Start at 128 by 96, where every policy agrees. Increase width only, then increase height. Check whether each version adds bars, varies pixel widths, stretches the scene or clips a landmark.',
    rows:[
      ['integer-fit','Integer fit','The largest whole multiplier that fits gives every source pixel the same square block. Remaining space becomes bars.','A slightly smaller window can force a whole step down in scale, leaving much more unused space.','Inspect the bars as the output crosses a multiple of 64 × 48.','Use the largest integer scale that fits the viewport. Center the unmodified source. Verify equal-sized blocks and measure the remaining bars.','pixel perfect letterbox'],
      ['fractional-fit','Fractional fit','Uniform fractional scaling fills more of the window while keeping the overall shape close to the source ratio.','Nearest sampling distributes leftover columns unevenly. Thin vertical details can look wider or narrower.','Check the widths of narrow details on the lighthouse.','Fit the full composition into the output with uniform fractional scaling. Preserve all corners. Compare neighboring source-pixel widths under nearest sampling.'],
      ['anisotropic-fit','Independent axis stretch','Allowing width and height to scale independently fills every destination pixel and keeps all scene content.','A circle becomes an oval when source and window ratios differ.','Vary width while watching the sun and tower.','Stretch the image independently on each axis as a diagnostic. Keep the source crop. Compare the aspect of a circular landmark before and after the resize.'],
      ['cover-fit','Fill and crop','Using the larger scale fills the window while retaining the scene’s overall aspect. Content outside the window is cropped.','Essential HUD marks or characters at the edges may be lost. Cropping needs a safe composition.','Check whether the treetop or hull leaves the frame.','Cover the destination without stretching the image. Preserve the chosen center point. Check all essential landmarks at both extreme aspect ratios.']
    ],
    build(m,w,h){
      const {image,W,H}=fit(m,w,h);
      return {image,wide:true,back:'#e8ddbf',tag:'Output · '+w+' × '+h,measure:'Scaled scene · '+W+' × '+H,readout:'Source · 64 × 48'};
    }
  });
  study({
    group:'Pixel aspect',question:'Why do circles in some older low-resolution images look flattened on a modern display?',start:'aspect-restore',
    controls:['Orb radius/7 16/ px','Source shape/Short for tall pixels,Round for square pixels'],defaults:[13,0],
    heading:'Distinguish a source cell from a display pixel',links:[aspect,viewport],
    evidence:'ScummVM gives the example of converting a 320 × 200 image to 320 × 240 when the intended display was 4:3. This miniature uses 80 × 50 for the same ratio. Increasing height by six fifths can recover a deliberately shortened shape. A five-by-six block instead uses five output columns and six rows per source cell, so no source row receives an uneven share.',
    experiment:'Compare the sun under all three presentations. Switch the source shape to Round for square pixels. Check when the same correction introduces distortion. Inspect the row pattern with Source PNG.',
    rows:[
      ['square-cells','Square-pixel preview','One output cell for every source cell preserves the stored raster exactly. A shape drawn for taller cells now looks shorter.','The stored width and height do not tell you what display shape the artist expected.','Compare the sun with the printed source dimensions.','Show the stored raster with square cells as a reference. Preserve every sample. Measure the horizontal and vertical diameter of a known round feature.'],
      ['aspect-restore','Aspect ratio correction','Increasing output height by six fifths compensates for this example’s taller intended display cells.','Uneven row duplication can change thin details. Correcting artwork already drawn for square pixels stretches it.','Check the shape of the sun and the thickness of the water lines.','Restore the known display aspect with a vertical correction. Preserve the source width. Verify a known round object and inspect replicated rows.'],
      ['rectangular-blocks','Rectangular pixel blocks','Giving every source cell a five-by-six output block reproduces the same intended aspect with uniform row weights.','The exact blocks need more screen space. A later resize may undo their regularity.','Inspect the 400 × 300 native output and count columns and rows per original cell.','Present the source with equal rectangular blocks matching the intended pixel aspect. Preserve all edges. Verify every source cell receives the same block dimensions.']
    ],
    build(m,r,shape){
      const base=new Raster(80,50,deep);
      base.oval(40,20,r,r*(shape===0?5/6:1),sun).box(0,37,80,13,water);
      for(let y=38;y<50;y+=3)base.box(0,y,80,1,surf).box(38-y%5*2,y,9+y%7,1,gold);
      base.paste(sail(),10,25);
      const image=m===0?base:m===1?resize(base,80,60):resize(base,400,300);
      return {image,wide:true,back:ink,measure:'Source · 80 × 50',readout:'Output · '+image.w+' × '+image.h};
    }
  });
  study({
    group:'Sprite rotation',question:'Why do fine details crawl when I turn a pixel sprite?',
    controls:['Requested turn/5 130 5/°',backdrop],defaults:[35,0],links:[smooth,pixel,sprite],
    heading:'Compare sampling against a right-angle restriction',
    evidence:'For every output cell this model rotates its center backward into the source. It then samples either the nearest cell or a local RGB blend. A right-angle restriction instead snaps the requested angle before nearest sampling. On this odd-sized square a quarter turn maps cell centers exactly. The demo bakes the backing into the sample to avoid an extra alpha convention.',
    experiment:'At 90 degrees all three treatments should align. Move to 85 and 95 degrees. Inspect the window and the roof for repeated, dropped or blended cells.',
    rows:[
      ['quarter-turn','Quarter-turn snap','A 90-degree rotation around the grid center exchanges rows and columns. Each source cell maps to a unique destination.','Only four orientations are available. An aiming indicator can visibly jump between them.','Compare the requested turn and the actual turn in the frame.','Restrict the sprite to grid-aligned quarter turns. Preserve the center. Check that four successive turns recover the exact source image.'],
      ['nearest-turn','Nearest rotation','A general rotation can reuse the nearest original color at every output cell. The palette stays intact.','Arbitrary angles map some source cells twice and skip others. Fine marks can flicker between neighboring angles.','Inspect the brightest window cell on either side of 90 degrees.','Rotate by inverse mapping and nearest sampling. Keep the pivot and palette fixed. Check small features at adjacent angles for dropouts.'],
      ['filtered-turn','Filtered rotation','Blending nearby colors gives a gradual response as the rotated shape moves across cell boundaries.','A filtered edge may contain many new colors, especially around a tiny high-contrast feature.','Use Inspect pixels around the slanted lamp room.','Compare filtered rotation with nearest around the same pivot. Preserve scale and compare the color count and feature legibility between adjacent angles.']
    ],
    build(m,a,b){
      const angle=m===0?round(a/90)*90:a,bg=[sky,ink,cream][b],source=new Raster(41,41,bg).paste(beacon(),10,5);
      const u=cos(angle*PI/180),v=sin(angle*PI/180);
      const image=source.map((i,j)=>{
        const x=20+(i-20)*u+(j-20)*v,y=20-(i-20)*v+(j-20)*u;
        return m===2?linear(source,x,y):at(source,round(x),round(y));
      });
      return {image,back:bg,measure:'Requested '+a+'° · drawn '+angle+'°',readout:image.colors().length+' colors'};
    }
  });
  Object.assign(p,{resize,scale2x,fit});
})();
