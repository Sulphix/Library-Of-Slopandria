(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,wrap,clamp,mix,pine,cove,crab,beacon,sail}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {sin,cos,PI,abs,floor,round,min}=Math;
  const iso=['Pixel Parmesan · Isometric pixel art','https://pixelparmesan.com/blog/fundamentals-of-isometric-pixel-art/'];
  const slope=['Screaming Brain Studios · Isometric grids','https://screamingbrainstudios.com/isometric-grids/'];
  const sort=['Godot · CanvasItem Y sorting','https://docs.godotengine.org/en/stable/classes/class_canvasitem.html#class-canvasitem-property-y-sort-enabled'];
  const layers=['Tiled · Working with layers','https://doc.mapeditor.org/en/stable/manual/layers/'];
  const scroll=['Godot · 2D parallax and repeat size','https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html'];
  const snap=['Godot · Pixel snapping settings','https://docs.godotengine.org/en/4.6/classes/class_projectsettings.html#class-projectsettings-property-rendering-2d-snap-snap-2d-transforms-to-pixel'];
  const experience=['Slow Rush · Testing pixel-perfect rendering','https://www.slowrush.dev/news/pixel-perfect-rendering/'];
  function block(image,x,y,n,h,edge,fill){
    // Use complementary half-open intervals so adjacent flat tops tessellate.
    for(let i=-2*n;i<2*n;i++){
      const a=i<0?-1-i:i,dist=floor(a/2),top=y-n+dist,bottom=y+n-1-dist;
      image.box(x+i,top,1,bottom-top+1,fill);
      image.box(x+i,bottom+1,1,h,i<0?water:deep);
      if(edge){
        if(i<0)image.put(x+i,top,ink);else image.put(x+i,bottom,ink);
        if(h)image.put(x+i,bottom+h,ink);
      }
    }
  }
  study({
    group:'Diamond tiles',question:'How do I build raised pixel tiles without gaps along the diagonals?',
    controls:['Half height/4 8/ px/Two horizontal cells for each row.','Level height/2 7/ px/Distance between one floor and the next.'],defaults:[6,5],
    heading:'Fit the tile footprint before raising any walls',links:[iso,slope,layers],
    evidence:'The common two-across and one-down stair gives a 2:1 diamond around 26.565 degrees, a dimetric approximation. A grid step moves half a tile width and half a tile height. Here each column paints a whole number of cells. Raised blocks move only vertically and the nearer rows draw last.',
    experiment:'Measure the first top with Pixel grid. Each edge repeats two columns per row. Compare a lone block with the joined patch, then change the height of the raised course. Inspect the joins at the front.',
    rows:[
      ['two-one-stairs','Two-to-one diamond','Pairs of pixels on each row describe a regular straight slope at low resolution. Matching slopes close into a diamond footprint.','This convention approximates an isometric view. Mixing true 30-degree slopes into the same tile grid can break alignment.','Count the two-pixel runs along the upper edge.','Build a pixel diamond with two columns per row step. Preserve the 2:1 footprint. Verify that opposite edges use compatible runs.','2:1 pixel iso dimetric tile'],
      ['diamond-step','Diamond grid offsets','A neighboring tile moves by half the width and half the height, letting equal diamond faces meet along a full edge.','Adding the full width for every neighbor leaves gaps. A different corner convention may require an offset correction.','Trace the seams around the center diamond and look for background holes.','Place diamond neighbors by half-width and half-height steps. Preserve their dimensions. Check each contact pixel for gaps or double-thick seams.'],
      ['raised-tiles','Raised tile stacks','Lifting the top face and extending the visible walls gives height while the ground-level anchor remains fixed.','Tall blocks can hide a neighbor. A simple back-to-front order is insufficient for intersecting overhangs.','Find the high center block and follow its side down to the lower course.','Raise selected diamond tops in whole pixel steps and extend the side faces. Preserve ground anchors. Check that the front row correctly covers the base.']
    ],
    build(m,n,h){
      const shape=m===0?1:3;
      const image=new Raster(4*n*shape+6,2*n*shape+h*3+5);
      const ox=2*n*shape+3,oy=n+2*h+2;
      for(let d=0;d<shape*2-1;d++)for(let i=0;i<shape;i++){
        const j=d-i;if(j<0||j>=shape)continue;
        const height=m===2?(d===2&&i===1?3:d===1?2:1)*h:h;
        block(image,ox+2*n*(i-j),oy+n*d-height+h,n,height,true,(i+j)%2?surf:foam);
      }
      return {image,wide:true,back:'#e2d5b6',measure:'One top · '+4*n+' × '+2*n+' px',readout:'Grid step · '+2*n+' by '+n};
    }
  });
  const bases='Guide marks/Hide,Show//Dots indicate sorting points. The overlay stays out of Source PNG.';
  function depth(mode,bottom,treeY){
    const player=mode===1?bottom-15:bottom,tree=mode===1?treeY-23:treeY;
    return {player,tree,front:mode===0||player>=tree};
  }
  study({
    group:'Sprite depth',question:'Why does the character pop in front of a tree too early?',start:'foot-sort',
    controls:['Tree base Y/38 50/ px','Path X/32 60/ px',bases],defaults:[45,46,1],links:[sort,layers],
    heading:'Ask which part of each sprite touches the ground',
    evidence:'Godot can draw higher Y positions in front of lower ones when Y sorting is enabled at the same Z index. This model uses a downward screen axis. A tall tree has a much higher center than its root. Sorting at the ground contacts makes the crossing depend on foot position instead of artwork height. Ties favor the courier.',
    experiment:'Pause and scrub through a crossing. With center sorting, record when the courier first covers the trunk. Then compare foot sorting. Gold marks the courier, pale blue the tree.',
    rows:[
      ['layer-order','Fixed layer order','A fixed order keeps the courier in front everywhere. This is predictable when the foreground never needs to pass behind a prop.','An actor walking north through the tree still appears on top of it.','Scrub the full path and watch who owns the overlap.','Place the sprite in a fixed foreground layer while preserving its path. Verify that it stays above the prop at both ends of the crossing.'],
      ['center-sort','Center-based sorting','Comparing approximate visual centers changes depth as the two centers cross. Tall art puts its center farther from the floor.','The courier can cover a trunk before its feet reach the tree base.','Compare the height of the two guide dots with the actual ground line.','Compare the draw order from the center positions of two differently sized sprites. Keep both paths. Record where center order first disagrees with ground contact.'],
      ['foot-sort','Footpoint sorting','Ordering sprites by the vertical coordinate of their ground anchors keeps a taller canopy from changing the crossing point.','A bridge or overhanging canopy may require separate pieces at different depths. Equal positions still need a tie rule.','Step until the gold foot marker reaches the blue tree base.','Sort sprites by a shared ground-contact anchor. Preserve sprite heights and positions. Verify the order either side of the trunk and define the result at equal Y.','y sort pivot anchor feet depth']
    ],
    clock:()=>96,
    build(mode,treeY,x,marks,tick){
      const y=round(43-11*cos(tick*PI/48));
      const image=new Raster(92,59,'#81b29a');
      for(let j=0;j<59;j++){
        const left=23+round(4*sin(j*.1));
        image.box(left,j,48,1,'#cfa876').box(left+2,j,44,1,'#e9c794');
        if(j%7===1)image.box(left+9+(j*13%24),j,4,1,sand);
      }
      image.paste(pine(24),5,7).paste(pine(29),76,20);
      image.oval(46,treeY,14,2,'#907357').oval(x,y,14,1,'#907357');
      const {player,tree,front}=depth(mode,y,treeY);
      const hero=()=>image.paste(crab({phase:floor(tick/3),lift:3}),x-21,y-29);
      const trunk=()=>image.paste(pine(45),34,treeY-44);
      if(front){trunk();hero()}else{hero();trunk()}
      return {image,wide:true,back:'#e2d5b6',measure:'Courier base '+y+' · tree base '+treeY,readout:(front?'Courier':'Tree')+' in front',
        overlay({oval,line},l,t,s){
          if(!marks)return;
          for(const [a,b,c,dir] of [[x,player,gold,-1],[46,tree,'#b3eeff',1]]){
            line([[l+s*(a+.5),t+s*(b+.5)],[l+s*(a+.5+dir*16),t+s*(b+.5)]],ink,3);
            line([[l+s*(a+.5),t+s*(b+.5)],[l+s*(a+.5+dir*16),t+s*(b+.5)]],c,1.5);
            oval(l+s*(a+.5+dir*16),t+s*(b+.5),5,5,c,ink,1.5);
          }
        }};
    }
  });
  const harbor=cove(72,48,{island:false,waves:false});
  const mid=new Raster(72,48).paste(beacon(),11,6).paste(pine(19),2,18).paste(pine(14),28,22).paste(sail(),47,23);
  mid.oval(17,36,16,2,deep);
  const dock=new Raster(72,48).box(0,44,72,4,rust).box(0,44,72,1,sand);
  for(let i=0;i<72;i+=24)dock.box(i,37,5,11,slate).box(i,37,2,10,deep).box(i,36,5,2,sun).box(i,40,5,1,sand);
  const shifted=(im,n)=>im.map((x,y)=>im.get(wrap(x+n,im.w),y));
  const rates=[[1,1,1],[0,.5,1],[.5,1,2]];
  study({
    group:'Pixel parallax',question:'How do I move the pier faster than the horizon without breaking the loop?',start:'parallax-layers',
    controls:['Ticks per pixel/1 4//The camera advances on whole source pixels.','Starting offset/0 60 3/ px'],defaults:[2,15],
    heading:'Test repeat periods as well as relative speed',links:[scroll,layers],
    evidence:'Tiled describes a parallax factor as a scale on the distance from an origin. Godot repeats a region at a chosen spacing. Here the sky, boat layer and pier each occupy 72 pixels. Whole-pixel steps at half, single or double rate all return to their starting offset after 144 camera pixels. The scene uses wrapping, so hold duration changes speed without changing the map.',
    experiment:'Pause and step twice at one tick per pixel. Compare the horizon, boat and posts. In the slow layer a one-pixel step takes two ticks. Scrub across the loop boundary and look for a skipped stretch.',
    rows:[
      ['flat-scroll','Unified scrolling','Moving all layers by the same pixel count keeps their relative positions constant like a single drawing.','A distant skyline that moves as fast as a nearby pier can make the space look flat.','Track a post relative to the lighthouse.','Move every scrolling layer by the same whole-pixel offset. Keep the viewport unchanged. Verify that the distance between two landmarks stays constant.'],
      ['parallax-layers','Stepped parallax','A fixed sky and a slower middle layer separate foreground motion from distant scenery using discrete shifts.','The half-speed layer has longer holds. At slow rates the steps can look uneven.','Watch one boat shift for every two pier movements.','Scroll the middle layer at half the foreground distance and fix the sky. Preserve the repeat width. Check that both offsets return to their origin together.'],
      ['foreground-scroll','Fast foreground','Doubling the near layer’s offset lets posts sweep past while the horizon advances more slowly.','A foreground that moves too quickly can hide play information or strobe past fine features.','Compare post crossings with the near-static sky.','Use a faster foreground scroll for the nearest objects. Preserve the tracked layer and its period. Verify that foreground occlusion and loop spacing stay acceptable.']
    ],
    clock:v=>144*v[1],
    build(mode,hold,offset,tick){
      const pos=offset+floor(tick/hold),speed=rates[mode];
      const image=shifted(harbor,floor(speed[0]*pos)).paste(shifted(mid,floor(speed[1]*pos))).paste(shifted(dock,floor(speed[2]*pos)));
      return {image,wide:true,measure:'Far · middle · near',readout:speed.join('×   ·   ')+'×'};
    }
  });
  // The actor and camera move at the same rate. Only their phase differs.
  function screenX(m,world,delta){
    return m===0?round(world+delta)-round(world):m===1?round(delta):delta;
  }
  study({
    group:'Pixel camera jitter',question:'Why does my sprite wobble one pixel while the camera follows at exactly the same speed?',start:'relative-snap',
    controls:['Offset/10 90 5/%/Fraction of one source pixel between actor and camera.','Ticks per pixel/3 8//Slower motion makes individual violations easier to count.'],defaults:[40,5],
    links:[experience,snap],heading:'Choose the point where coordinates become whole pixels',
    evidence:'Slow Rush documents what changed when camera and world positions were snapped independently. This smaller exercise compares two points that move together. Rounding them separately and then subtracting can alternate between zero and one. Rounding their difference gives a constant offset. The blended option draws that constant fraction across neighboring cells using simple RGB mixing.',
    experiment:'Set Offset to 40%. Step through one world pixel. Compare the alignment against the center marker and inspect the vertical edge of the mast in each version. The guide bars below the ship show two pixels of scrolling ground.',
    rows:[
      ['independent-snap','Independent rounding','Rounding the world point and camera before subtraction lets them cross different half-pixel thresholds on different ticks.','Two objects moving at exactly equal speeds can still wobble relative to each other.','Step repeatedly and compare the mast to the fixed center mark.','Trace source and camera coordinates before and after rounding. Keep their speeds equal. Record the first tick producing an unintended one-pixel jump.'],
      ['relative-snap','Relative pixel snap','Subtracting first removes the common motion. Rounding once gives a stable, sharp sprite in this tracking example.','Offsets smaller than half a pixel can disappear. Smooth independent motion still needs a presentation policy.','Check that the mast stays on the same column at every tick.','Compute the camera-relative position first and round once at presentation. Preserve continuous simulation values. Verify that tracking an equal-speed actor leaves its screen coordinate stable.'],
      ['fractional-sprite','Fractional sprite blend','Spreading the sprite between two neighboring columns represents a fractional shift using intermediate colors.','The blended fringe softens sharp edges and introduces colors outside the sprite palette.','Inspect the narrow mixed colors beside the dark mast.','Compare a fractional sprite shift with whole-pixel snapping while keeping the same motion. Inspect the new edge colors and decide whether the softness is acceptable.']
    ],
    clock:v=>v[2]*12,
    build(m,d,hold,tick){
      const w=tick/hold+.25,a=screenX(m,w,d/100),boat=sail();
      const image=new Raster(36,24,sky).box(0,17,36,7,water);
      for(let x=0;x<36;x++)if(wrap(x+round(w),12)<6)image.box(x,21,1,2,surf);
      image.box(17,0,1,2,ink).box(17,18,1,2,ink);
      for(let y=0;y<boat.h;y++)for(let x=0;x<=boat.w;x++){
        const b=image.get(14+x,3+y);
        image.put(14+x,3+y,mix(boat.get(x,y)||b,boat.get(x-1,y)||b,a));
      }
      return {image,back:sky,measure:'Draw offset · '+(+a.toFixed(2))+' px',readout:'Requested · '+d+'%',
        side({box,word,ink,teal}){
          word('Drawn offset',484,96,17,ink,650);
          for(const n of [0,1]){
            box(489,257-n*107,182,1,'#879f99');
            word(n+' px',490,248-n*107,15,teal,600);
          }
          const span=2*hold,dx=180/span;
          for(let i=0;i<span;i++){
            const offset=screenX(m,i/hold+.25,d/100);
            box(490+dx*i,253-offset*107,dx-1,8,tick%span===i?rust:teal,2);
          }
          word('Ticks · '+(tick%span)+' of '+span,486,308,16,ink,650);
          word('Two world pixels',486,337,15,teal,550);
        }};
    }
  });
  Object.assign(p,{block,depth,screenX,shifted});
})();
