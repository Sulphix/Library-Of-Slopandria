// Sprite assets, edge samples and low-resolution interface patches.
(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,crab,wrap,mix,clamp,sail,pearl}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {round,floor,max,min,abs,cos,PI}=Math;
  const sheets=['Aseprite · Sprite sheets','https://aseprite.org/docs/sprite-sheet/'];
  const cli=['Aseprite · Sheet layout and padding','https://aseprite.org/docs/cli/'];
  const sprite=['Godot · Sprite regions, offsets and frames','https://docs.godotengine.org/en/stable/classes/class_sprite2d.html'];
  const settings=['TexturePacker · Trim, padding and extrude','https://www.codeandweb.com/texturepacker/documentation/commandline/parameters'];
  const format=['TexturePacker · Rectangles, offsets and pivots','https://www.codeandweb.com/texturepacker/documentation/custom-exporter'];
  const bleed=['TexturePacker · Why edge pixels are duplicated','https://www.codeandweb.com/texturepacker/knowledgebase/sprite-extrude'];
  const filter=['Godot · AtlasTexture filter clipping','https://docs.godotengine.org/en/stable/classes/class_atlastexture.html'];
  const patches=['Godot · NinePatchRect and axis stretch modes','https://docs.godotengine.org/en/stable/classes/class_ninepatchrect.html'];
  function sheet(cols,padding,border,lift){
    const w=42,h=32,rows=4/cols;
    const image=new Raster(cols*w+(cols-1)*padding+2*border,rows*h+(rows-1)*padding+2*border);
    const frames=Array.from({length:4},(_,i)=>{
      const x=border+(i%cols)*(w+padding),y=border+floor(i/cols)*(h+padding);
      image.paste(crab({phase:i,lift:round(i*lift/3),blink:i===2}),x,y);
      return {x,y,w,h};
    });
    return {image,frames};
  }
  study({
    group:'Sprite sheets',question:'How should I arrange four poses in one image so my game can find them?',
    controls:['Claw lift/4 11/ px','Gap/0 4/ px/Extra pixels between source rectangles.'],defaults:[10,1],links:[sheets,cli,sprite],
    heading:'Separate the drawing size from the sheet dimensions',
    evidence:'A sheet contains several frames of a sprite. In this fixed-size layout every drawing occupies 42 × 32 pixels. The distance between frame origins also includes any gap. Source PNG exports the unscaled sheet. The companion Frames JSON lists the four source rectangles in playback order, using zero-based coordinates and a top-left origin.',
    experiment:'Set Gap to zero. Compare a strip, a column and the two-row sheet. Increase the gap, then save the source sheet and its frame data. Check that the last rectangle ends exactly at the lower right.',
    rows:[
      ['horizontal-strip','Horizontal strip','Each pose starts a fixed number of columns after the previous one. Every frame shares the same vertical origin.','Long strips can exceed texture width limits. Empty gutters change the horizontal stride.','Read the four poses from left to right.','Place equal-size frames in one row. Preserve all transparent margins. Verify each origin advances by the frame width plus the gap and that the last frame fits.'],
      ['vertical-strip','Vertical strip','Putting one pose under the next makes the vertical stride the only changing source coordinate.','An importer configured for a horizontal strip will take the wrong rectangles.','Trace the raising claw down the column.','Arrange the same cels in one column. Preserve the frame dimensions. Verify every Y offset and the final sheet height.'],
      ['grid-sheet','Row-major sheet','Using rows and columns shortens the longest dimension. The next frame after the last column starts at the left of the following row.','The row count alone cannot describe arbitrary packed sprites. Include explicit rectangles when dimensions vary.','Follow the blink from the first row to the second row.','Pack equal-sized cels row by row. Keep the original drawing order. Verify the wrap from the last column to the next row and compare the extracted frames pixel for pixel.']
    ],
    build(m,lift,gap){
      const cols=[4,1,2][m],{image,frames}=sheet(cols,gap,0,lift);
      return {image,frames,tag:cols+' × '+4/cols+' frames',measure:image.w+' × '+image.h+' sheet',readout:'Frame · 42 × 32 px',
        side(k){
          const {word,ink,teal}=k;
          word('Frame origins',485,101,17,ink,650);
          frames.forEach(({x,y},i)=>{
            word(i+1,485,149+i*35,16,teal,650);
            word('x '+x+'    y '+y,522,149+i*35,16,ink,600);
          });
          word('Stride X · '+(42+gap),485,320,16,ink,650);
          word('Stride Y · '+(32+gap),485,346,16,ink,650);
        }};
    }
  });
  study({
    group:'Reading a sheet',question:'Why does the first frame look fine but each later frame drift farther off?',
    controls:['Outer border/1 6/ px','Gap/1 6/ px'],defaults:[3,4],links:[cli,sprite,settings],
    heading:'Distinguish a fixed offset from an accumulating error',
    evidence:'An outer border shifts the start of the first frame. A gap changes the distance between successive origins. The left panel shows four extracted frames from a horizontal strip packed with both. Each input frame has exactly the same size, even if part of the border is sampled by mistake.',
    experiment:'Set both inputs to three. Compare the fourth frame with the first. Change just Gap. A constant border mistake affects every pose equally while an incorrect stride accumulates across the row.',
    rows:[
      ['border-error','Missing border offset','Skipping a sheet’s outer margin in the source coordinates shifts every sample by the same amount.','Changing frame width to fix the first pose introduces an additional error later in the row.','Compare the top and left edges of the four sampled poses.','Calculate the first source origin from the outer border. Keep cell dimensions and stride fixed. Verify that every sample moves by the same correction.'],
      ['stride-error','Missing gutter in stride','Using the drawing width as the stride ignores each intervening gap. The source rectangle drifts by another gap for every frame.','A small gap can go unnoticed until later frames include pixels from the previous drawing.','Compare the first and fourth poses for cropping or neighbor pixels.','Advance the sample origin by width plus gutter. Preserve the first origin. Verify the error at zero-based frame i was i times the missing gap.'],
      ['sheet-stride','Explicit frame stride','Adding the border once and the gap once per step recovers each original frame exactly.','This calculation assumes a regular strip. A tightly packed atlas needs per-frame coordinates.','Watch the source diagram on the right as you change the border and gap.','Extract equal cells with an explicit border and pitch. Preserve transparent space. Verify that changing the outer margin or gutter leaves the decoded animation unchanged.']
    ],
    build(m,b,gap){
      const {image:source,frames}=sheet(4,gap,b,10);
      const image=new Raster(84,64),origins=[];
      let errors=0;
      for(const [i,actual] of frames.entries()){
        const x=m===0?actual.x-b:m===1?actual.x-gap*i:actual.x,y=m===0?0:b;
        const frame=source.crop(x,y,42,32);origins.push(x);
        const truth=source.crop(actual.x,actual.y,42,32);
        errors+=frame.data.filter((c,k)=>c!==truth.data[k]).length;
        image.paste(frame,(i%2)*42,floor(i/2)*32);
      }
      return {image,measure:errors+' incorrect cells',readout:'Source width · '+source.w+' px',
        side({word,box,ink,teal}){
          word('Source strip',483,98,17,ink,650);
          const z=186/source.w;
          box(483,120,186,44,'#bccfc9');
          for(const [i,f] of frames.entries()){
            box(483+f.x*z,120+b,42*z,44-2*b,teal);
            box(483+origins[i]*z,173,2,12,rust);
          }
          word('Sample origins',483,222,16,ink,650);
          origins.forEach((v,i)=>word('Frame '+(i+1)+'    x '+v,483,252+i*29,16,teal,600));
        }};
    }
  });
  function trimOrigin(mode,source,b){
    if(mode===0)return [0,0];
    if(mode===1)return [round((source.w-b.w)/2),round((source.h-b.h)/2)];
    return [b.x,b.y];
  }
  study({
    group:'Trim and register',question:'Why does a neatly packed animation lose its bounce or slide around?',
    controls:['Bounce height/4 14/ px','Drift/0 9/ px'],defaults:[11,5],links:[format,settings],
    heading:'Restore the empty space logically',
    evidence:'Trimming removes transparent borders from stored frames. TexturePacker records the untrimmed size and the offset of the trimmed rectangle. Here the ball’s path is encoded in its placement within a larger cell. Anchoring every crop at the same corner or center throws that motion away. The dots show the original center and the drawn center.',
    experiment:'Scrub to tick 24. Compare the stored top-left offset with the draw origin. Increase Bounce height. Only the restored version follows the intended path from the original cells.',
    rows:[
      ['trim-origin','Crop origin error','If every crop starts at zero, removing empty pixels also removes any motion expressed by those margins.','Top-left placement is fine when that corner really is the intended anchor. It loses motion that lived in the offsets.','Watch the target dot move away from the top-left ball.','Inspect the packed crop against the original canvas. Preserve its dimensions. Measure how much movement is lost when the crop is drawn at the origin.'],
      ['trim-centered','Centered crop error','Centering every cropped image can stabilize its bounding box while erasing the artist’s motion inside the original frame.','A changing crop size can also shift the apparent pivot by half a cell. Rounding hides only part of the problem.','Compare the stationary center to the moving target.','Test centering each trimmed drawing on a common origin. Preserve source offsets for comparison. Check whether a planted or moving landmark follows its intended path.'],
      ['trim-offset','Restore trim offsets','Adding each crop’s original offset restores the drawing to the same location it occupied before packing.','A rotated atlas rectangle also needs its orientation restored. This example only removes transparent margins.','Check that the two center markers coincide throughout the bounce.','Store untrimmed size and trim offset with every frame. Reconstruct the original placement before applying the pivot. Verify every restored frame matches the untrimmed source.']
    ],
    clock:()=>48,
    build(m,h,drift,tick){
      const u=(1-cos(tick*PI/24))/2;
      const source=new Raster(43,36).paste(pearl(7),6+round(u*drift),18-round(h*u));
      const b=source.bounds(),[dx,dy]=trimOrigin(m,source,b);
      const image=new Raster(source.w,source.h).paste(source.crop(b.x,b.y,b.w,b.h),dx,dy);
      return {image,measure:'Stored offset · '+b.x+', '+b.y,readout:'Drawn · '+dx+', '+dy,
        overlay({oval},x,y,s){
          oval(x+s*(b.x+b.w/2),y+s*(b.y+b.h/2),7,7,null,rust,2);
          oval(x+s*(dx+b.w/2),y+s*(dy+b.h/2),3.5,3.5,cream,ink,1.5);
        },
        side({word,box,ink,teal,c}){
          word('Original cell',484,96,18,ink,650);
          box(484,110,172,144,cream);source.draw(c,484,110,4);
          word('Ring · target',484,294,16,teal,650);
          word('Dot · drawn center',484,323,16,ink,650);
          word('Crop · '+b.w+' × '+b.h+' px',484,358,15,teal,600);
        }};
    }
  });
  study({
    group:'Atlas edges',question:'Why does another sprite’s color show up as a hairline at the edge?',
    controls:['Neighbor color/Orange,Gold,Pink','Outside sample/10 80 5/%/Weight of the adjacent texel in the edge sample.'],defaults:[0,40],
    heading:'Examine one sample that crosses a texture boundary',links:[bleed,filter,settings],
    evidence:'A linear texture filter can include a neighboring texel. TexturePacker can copy edge pixels into a guard ring called extrusion. Here one horizontal sample combines the final sea texel with the next slot. A transparent slot shows the paper backing. The arithmetic uses display RGB for illustration and excludes mip levels.',
    experiment:'Inspect the center of the large sample on the right. First change the neighbor color, then increase its weight. Compare a tight atlas with transparent padding and edge extrusion. Only extrusion should keep the sampled sea color unchanged.',
    rows:[
      ['atlas-bleed','Atlas bleed','With no gap, a filtered edge sample can borrow color from the next image in a shared texture.','Nearest sampling can hide the problem at one scale. Recheck with the production filter and camera motion.','Watch the broad sample change when the neighboring block changes color.','Test adjacent high-contrast sprites under the intended texture filter. Keep their source rectangles fixed. Check the first and last sample at fractional offsets.'],
      ['atlas-padding','Transparent gutter','Spacing sprites apart prevents the immediate neighbor from being another opaque image. A sample can still include the transparent area.','A transparent gutter can reduce visible coverage along an edge. Wider filters may span the whole gap.','Inspect the checker column between the two areas.','Add transparent gutters without changing each sprite’s content rectangle. Verify that filtered edges do not borrow neighbor color, then check alpha loss.'],
      ['edge-extrusion','Edge extrusion','Repeating the outer texel into a one-pixel guard keeps a nearby linear sample the same color.','One guard pixel may be insufficient with mipmaps or wider sampling kernels. Keep the guard outside the sprite rectangle.','Compare the sampled patch with the original sea swatch as the weight changes.','Extrude boundary texels into a guard around every packed sprite. Preserve logical rectangles. Test a half-texel shift and inspect reduced texture levels.']
    ],
    build(m,b,w){
      const neighbor=[coral,gold,pal.pink][b],image=new Raster(22,17);
      image.box(0,0,10,17,water).box(m===0?10:12,0,m===0?12:10,17,neighbor);
      if(m===2)image.box(10,0,1,17,water).box(11,0,1,17,neighbor);
      image.paste(sail().crop(0,0,8,15),1,0).paste(pearl(3),m===0?11:12,4);
      const sampled=mix(water,image.get(10,8)||cream,w/100);
      return {image,measure:'Sample · '+sampled.toUpperCase(),readout:'Outside weight · '+w+'%',
        overlay({box,oval},x,y,s){
          box(x+s*9,y+s*8,2*s,s,null,0,ink,2);
          oval(x+s*(9.5+w/100),y+s*8.5,3,3,cream,ink,1.5);
        },
        side({box,word,ink,teal}){
          word('Sea',484,94,17,ink,650);box(484,105,187,78,water,4);
          word('Filtered edge',484,223,17,ink,650);box(484,235,187,78,sampled,4);
          box(484,322,187,8,ink,2);box(484,322,187*w/100,8,gold,2);
          word('Backing · pale sand',484,357,15,teal,600);
        }};
    }
  });
  function plate(){
    const base=new Raster(20,20,deep);
    base.box(0,0,20,1,ink).box(0,19,20,1,ink).box(0,0,1,20,ink).box(19,0,1,20,ink);
    base.box(1,1,18,2,surf).box(1,17,18,2,slate).box(1,2,2,16,water).box(17,2,2,16,water);
    base.box(4,4,12,12,ink);
    for(let i=0;i<4;i++){
      const x=i%2?14:1,y=i>1?14:1;
      base.box(x,y,5,5,plum).box(x+1,y+1,3,3,gold).put(x+1,y+1,cream);
    }
    for(let i=7;i<=11;i+=4){
      base.box(i,1,2,1,cream).box(i,17,2,1,surf).box(1,i,1,2,surf).box(17,i,1,2,surf);
      for(let j=7;j<=11;j+=4)base.put(i,j,'#2d3752');
    }
    return base;
  }
  function patchCoordinate(mode,i,n){
    const margin=6,center=8,span=n-margin*2;
    if(mode===0)return floor((i+.5)*20/n);
    if(i<margin)return i;
    if(i>=n-margin)return i+20-n;
    const q=i-margin;
    if(mode===1)return margin+floor((q+.5)*center/span);
    if(mode===2)return margin+q%center;
    return margin+floor((q+.5)*max(1,round(span/center))*center/span)%center;
  }
  study({
    group:'Pixel interface panels',question:'How do I widen an ornate pixel dialogue box without stretching its corners?',start:'nine-slice',
    controls:['Panel width/30 82/ px','Panel height/24 50/ px'],defaults:[64,35],
    links:[patches,format],heading:'Choose which runs of pixels may stretch',
    evidence:'A nine-patch panel leaves four corners intact and changes how the remaining strips fill the interior. This source is 20 pixels square with six-pixel margins. Tile fit chooses a whole number of repeats near the requested length, then fits that count with nearest samples. The exact rounding rule here is illustrative.',
    experiment:'Increase width while keeping height fixed. Inspect the size of the gold rivets. Compare how stretching, repeating and fitting affect the spacing near the last rivet.',
    rows:[
      ['panel-scale','Whole panel scale','Scaling one image stretches the corners, center and borders together. Every feature inherits the new proportions.','A round rivet becomes a wide rectangle on a long dialogue panel.','Follow the size of the four gold corner marks.','Scale the whole panel as a baseline while preserving its source art. Compare border thickness and corner proportions across two aspect ratios.'],
      ['nine-slice','Nine-slice stretch','Fixed corners protect the rivets. The straight parts of the border and the center absorb the size change.','A decorative pattern in the stretchable region grows with the box. Set the slices outside important details.','Compare the unchanged rivets with the elongated upper dashes.','Protect the four corner patches. Stretch the intervening edges and center. Verify the corner pixels stay identical and text fits inside the content margins.','9 slice nine patch'],
      ['nine-tile','Nine-slice repeat','Repeating the middle strips keeps small border details at their original pixel size.','An incomplete final repeat can cut a motif next to the last corner.','Count the complete dashes across the top while changing the width.','Repeat the central strips at their native scale. Preserve corners. Check a size that leaves a partial tile and inspect both end seams.'],
      ['tile-fit','Whole-repeat fit','Fitting a whole number of repetitions avoids cutting a motif at the edge. Slight size adjustments are distributed through the repeat.','Snapping the fitted samples to a coarse grid can make adjacent runs uneven.','Inspect the final dash and compare its width with the first.','Fit complete border repeats into the available span while preserving corners. Compare the shortest and longest repeated marks at several widths.']
    ],
    build(m,w,h){
      const source=plate(),image=new Raster(w,h).map((x,y)=>source.get(patchCoordinate(m,x,w),patchCoordinate(m,y,h)));
      return {image,back:'#e8daba',measure:w+' × '+h+' output pixels',readout:'Source · 20 × 20',
        side({word,ink,c,teal,box}){
          word('Original patches',483,98,18,ink,650);
          source.draw(c,488,128,9);
          for(const i of [6,14]){
            box(488+9*i-1,123,2,190,cream);box(483,128+9*i-1,190,2,cream);
          }
          word('6 px corner margin',483,353,16,teal,600);
        }};
    }
  });
  Object.assign(p,{sheet,trimOrigin,plate,patchCoordinate});
})();
