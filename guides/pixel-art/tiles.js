(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,wrap,noise}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {abs,round,floor,min,max}=Math;
  const tiled=['Aseprite · Tiled mode','https://aseprite.org/docs/tiled-mode/'];
  const offsets=['Immersive Media · Offset test for seams','https://impr.hdyar.com/guides/seamlessTexture.html'];
  const tilemap=['Aseprite · Editing a tilemap','https://aseprite.org/docs/tilemap/'];
  const brush=['Tiled · Stamp brush and random mode','https://doc.mapeditor.org/en/latest/manual/editing-tile-layers/'];
  const terrain=['Tiled · Corner, side and mixed terrain sets','https://doc.mapeditor.org/en/stable/manual/terrain/'];
  const blob=['CR31 · The 47-tile blob set','https://www.boristhebrave.com/permanent/24/06/cr31/stagecast/wang/blob.html'];
  const quarter=['Boris the Brave · Quarter-tile autotiling','https://www.boristhebrave.com/2023/05/31/quarter-tile-autotiling/'];
  const wang=['CR31 · Wang tiles','https://www.boristhebrave.com/permanent/24/06/cr31/stagecast/wang/intro.html'];
  const seed='Map seed/1 14//Choose a repeatable arrangement.';
  function repeat(tile,w,h){
    return new Raster(w*tile.w,h*tile.h).map((x,y)=>tile.get(x%tile.w,y%tile.h));
  }
  function markTile(tx,ty,size){
    return ({c},x,y,s)=>{
      c.strokeStyle='#151f34';c.lineWidth=3;c.strokeRect(x+tx*size*s,y+ty*size*s,size*s,size*s);
      c.strokeStyle='#fff5c3';c.lineWidth=1.5;c.strokeRect(x+tx*size*s,y+ty*size*s,size*s,size*s);
    };
  }
  function scaleTile(mode,dx,dy){
    const t=new Raster(16,16,deep);
    function paint(cx,cy){
      for(let y=-4;y<=4;y++)for(let x=-5;x<=5;x++){
        const d=(x/5.5)**2+(y/4.5)**2,c=d>.72?water:y<0?surf:foam;
        if(d>1)continue;
        if(mode===2)t.put(wrap(cx+x,16),wrap(cy+y,16),c);
        else t.put(cx+x,cy+y,c);
      }
    }
    paint(6,7);paint(dx,dy);
    t.put(4,5,cream).put(5,5,cream);
    return mode===1?t.map((x,y)=>t.get((x+8)%16,(y+8)%16)):t;
  }
  study({
    group:'Seamless patterns',question:'How do I find the line where the repeating texture joins?',start:'offset-test',
    controls:['Motif X/11 17/ px','Motif Y/-1 7/ px'],defaults:[14,1],
    heading:'Bring the boundaries into the middle',links:[tiled,offsets],
    evidence:'The outlined square marks one 16-pixel repeat. Tiled mode previews repeated copies. Offsetting the source by half its width and height exposes its old joins for editing. A shift alone cannot repair a seam. The final treatment repaints the crossing mark with wraparound coordinates.',
    experiment:'Set the mark at 14 and 1. Find the clipped corner in the repeat, then switch to Half-tile offset. The missing portion moves into view. Select Wraparound paint and inspect across both edges.',
    rows:[
      ['repeat-preview','Repeat preview','Seeing copies side by side reveals a cut-off mark and repeated lines that are hard to see in isolation.','A small sample can hide a longer diagonal pattern. Check several repeats together.','Look at every copy of the mark in the upper right corner.','Preview the source tile in a repeat grid. Preserve source dimensions. Inspect every horizontal and vertical join for clipped marks.'],
      ['offset-test','Half-tile offset','Wrapping a shift of half a tile moves each original boundary to the middle where both sides can be edited.','The seam still exists until you repair the crossing mark. Recentering can also create a new edge if the brush clips.','Find the clipped arc near the center of the marked repeat.','Offset the tile with wrap by half its dimensions. Fix the old joins while preserving period and colors. Repeat the test in both axes after editing.'],
      ['wrapped-paint','Wraparound paint','A brush cell that passes the edge reappears on the opposite side, completing the mark in the next repeat.','This joins the edges but cannot disguise an obvious motif repeating on a rigid grid.','Trace the rounded shape across the top and right boundaries.','Wrap all brush coordinates across both tile edges. Keep the tile size. Check a crossing mark at the four-way join in a repeat grid.']
    ],
    build(m,x,y){
      return {image:repeat(scaleTile(m,x,y),6,3),wide:true,back:ink,overlay:markTile(2,1,16),measure:'6 × 3 repeats',readout:'One tile · 16 × 16 px'};
    }
  });
  const bases=[['#327361','#4c8b6a',lime],['#776052','#c39965',sun],[slate,deep,surf]];
  function square(id,variant=0){
    const [shade,base,lit]=bases[id],tile=new Raster(12,12,base);
    tile.box(0,0,12,1,shade).box(0,1,1,11,shade).box(2,1,8,1,lit).box(1,2,1,4,lit);
    if(variant===0){
      tile.box(3,3,2,1,shield(id)).put(6,4,lit).box(8,9,3,1,shade).box(9,8,1,1,shade);
    }else if(variant===1){
      tile.box(4,6,6,1,shade).box(5,4,1,5,shade).box(7,5,1,3,shade);
    }else{
      tile.box(7,4,1,4,lit).box(6,5,3,1,lit).put(4,8,lit);
    }
    return tile;
  }
  function shield(id){return bases[id][0]}
  function stamp(im,id){
    const x=6,y=6,c=[cream,gold,coral][id];
    return im.clone().box(x-2,y-1,5,3,c).box(x-1,y-2,3,5,c).put(x,y,rust);
  }
  study({
    group:'Tile references',question:'Why does editing one paving stone change every other copy?',
    controls:['Selected column/1 7//The pale square marks the edited position.','Paint color/White,Gold,Red'],defaults:[3,1],
    heading:'Change the tile, its reference or just one drawing',links:[tilemap,brush],
    evidence:'A tile map stores references to small images in a tileset. Changing a shared source updates all its placements. Making a copy and changing one map cell isolates the edit. The third exercise places a separate detail directly over a tile boundary to show why a second layer can help. The source PNG flattens the example.',
    experiment:'Select a blue square. Inspect the other blue squares after a shared edit. Compare the unique tile, then move the detail to its own layer. Which treatment can cross the edge without altering either base tile?',
    rows:[
      ['shared-tile','Shared tile edit','Every position that references the same tile receives its edited pixels, even across a large map.','A single decorative flower can become an unintended repeated landmark.','Count the other changes made by editing one square.','Update a shared tile image in place. Keep map indices fixed. Verify that only placements referencing that tile change.'],
      ['unique-tile','Unique tile copy','A new tile entry lets one position differ even though it started as another copy of the same image.','Creating a new entry for every decoration increases the tileset and can fragment later edits.','Look for the only edited square with a flower inside it.','Duplicate the source tile, paint the local change and point just the selected position at it. Verify every other reference stays unchanged.'],
      ['detail-layer','Detail layer','A separate layer can carry a mark across the join between two cells without creating new base variants.','An extra layer needs a clear draw order. Some runtimes still require the overlay to be split into tiles.','Find the flower centered on the right edge of the selected square.','Place crossing detail on an independent overlay. Keep base tile indices and colors intact. Toggle the overlay to verify both underlying tiles are unchanged.']
    ],
    build(m,col,hue){
      const image=new Raster(96,48),selected=col-1;
      const at=(x,y)=>(x+(y%3)*2+floor(x/4))%3;
      const id=at(selected,2);
      let changed=0;
      for(let y=0;y<4;y++)for(let x=0;x<8;x++){
        const base=square(at(x,y));
        const active=m===0?at(x,y)===id:m===1&&selected===x&&y===2;
        if(active)changed++;
        image.paste(active?stamp(base,hue):base,12*x,12*y);
      }
      if(m===2)image.paste(stamp(new Raster(12,12),hue),12*selected+6,24);
      return {image,wide:true,overlay:markTile(selected,2,12),measure:'Base placements with edits · '+changed,readout:m===2?'One overlay':'32 cells'};
    }
  });
  study({
    group:'Tile variation',question:'How do I break up a repeated tile without changing the map?',
    controls:['Paving material/Grass,Sandstone,Slate','Pattern seed/1 8//The seed also selects the first tile variant.'],defaults:[0,2],
    heading:'Reuse structure and vary only the detail',links:[brush,tilemap],
    evidence:'Tiled’s Stamp Brush can transform a stamp or draw from weighted random choices. Here the repeated mark is deliberately asymmetrical. The mirrored version flips the whole stamp, including its light edge. The weighted version picks from a common tile and two rarer interior designs using stable coordinates.',
    experiment:'Inspect the light bevel at the left of each stone. Try reflection and check how the light direction changes. In weighted variation, verify that the interior changes but the left bevel stays put.',
    rows:[
      ['stamp-repeat','Repeated tile stamp','One reusable cell creates a regular pattern with a predictable footprint. Distinctive interior marks reveal the repeat.','A strong repeating mark becomes an unintended stripe on large floors.','Follow one repeated mark diagonally across the scene.','Tile a single paving unit over the map with aligned edges. Preserve grid spacing. Check for recognizable repeated landmarks at room scale.'],
      ['stamp-flip','Reflected stamp','Flipping every other tile reuses its drawing while reversing the direction of its marks.','The light and shadow flip too. Directional lighting can reveal a checker pattern.','Inspect the light side of two adjacent stones.','Mirror alternate tiles while preserving cell dimensions. Verify edge continuity and repaint the bevel if illumination flips unintentionally.'],
      ['weighted-tiles','Weighted tile variation','A common tile plus rarer substitute drawings makes the surface less regular while keeping its boundaries consistent.','Independent random choices can still cluster. A small screen need not match the long-run proportions.','Compare the rare cross marks with the aligned light edges.','Choose weighted interior variants with a stable spatial seed. Preserve every boundary pixel. Verify a repeated render matches and inspect clusters over a large map.']
    ],
    build(m,id,seed){
      const image=new Raster(96,48),main=seed%3;
      let alt=0;
      for(let y=0;y<4;y++)for(let x=0;x<8;x++){
        const r=noise(x,y,seed),j=m===2?(main+(r<.6?0:r<.86?1:2))%3:main;
        const isFlip=m===1&&(x+y)%2===1;
        image.paste(square(id,j).flip(isFlip),12*x,12*y);
        if(isFlip||j!==main)alt++;
      }
      return {image,wide:true,measure:alt+' of 32 placements varied',readout:m===2?'Weights 60 · 26 · 14':'12 × 12 px stamp'};
    }
  });
  function edgeSet(seed,density,x,y,side){
    const h=side===0||side===2;
    return +(noise(x+(side===1),y+(side===2),seed*3+(h?1:2))<density/100);
  }
  function cornerSet(seed,density,x,y){return +(noise(x,y,seed*3)<density/100)}
  function wangTile(mode,a,b){
    const image=new Raster(12,12,mode===0?moss:deep);
    if(mode!==0)image.each((x,y)=>{
      const u=x/11,v=y/11;
      const r=(a[0]*(1-u)+a[1]*u)*(1-v)+(a[3]*(1-u)+a[2]*u)*v;
      image.put(x,y,r<.36?deep:r<.47?water:r<.56?foam:r<.69?sand:r<.76?lime:moss);
    });
    if(mode!==1&&b.some(Boolean)){
      image.box(4,4,4,4,plum).box(5,5,2,2,sun);
      if(b[0])image.box(4,0,4,5,plum).box(5,0,2,6,sun);
      if(b[1])image.box(7,4,5,4,plum).box(6,5,6,2,sun);
      if(b[2])image.box(4,7,4,5,plum).box(5,6,2,6,sun);
      if(b[3])image.box(0,4,5,4,plum).box(0,5,6,2,sun);
    }
    return image;
  }
  study({
    group:'Tile boundaries',question:'How many different tile drawings do I need to connect paths and coasts?',
    controls:[seed,'Mark probability/25 75 5/%/Probability for each shared flag.'],defaults:[4,50],
    heading:'Paint with shared labels on the grid',links:[terrain,wang],
    evidence:'Tiled documents edge, corner and mixed terrain sets. Four independent binary labels give 16 combinations. Eight give 256. Here road exits use edge labels. Land and water use corner labels. The demo builds each square from its four shared endpoints and four shared exits, generating example art rather than requiring 256 hand drawings.',
    experiment:'Keep the seed fixed and compare Road exits, Coast corners and Mixed constraints. Trace a path across a boundary. Check that the coast profiles on both sides agree, even where an overlaid road crosses water.',
    rows:[
      ['edge-set','Road exits','Sharing an exit flag across a tile edge lets roads cross that edge without an unintended dead end.','Matching a neighbor locally does not guarantee a connected road network.','Trace the light road through three adjacent tiles.','Label all four road exits independently. Preserve the cell size. Verify facing edges always agree and check reachability as a separate test.','edge matched Wang tiles'],
      ['corner-set','Coast corners','The two shared endpoints determine the land-water transition along an edge. Neighboring tiles then draw the same edge profile.','When opposite corners share a state, the interior connection still requires a design choice.','Trace the boundary between the pale shore and dark water.','Build terrain from four shared corner labels. Keep shared vertices consistent. Compare adjacent edge pixels and inspect diagonal ambiguities.','corner Wang tiles'],
      ['mixed-set','Mixed constraints','A road can cross water when terrain corners and road exits vary independently. The same cell supports both layers of information.','The full set grows quickly. The drawing also needs an explicit rule for whether a crossing is a bridge.','Check one path where it crosses the coast and continues.','Compose tile variants from independent corner and exit labels. Keep terrain and road inputs separate. Check every shared boundary and count the variants used.']
    ],
    build(mode,seed,t){
      const image=new Raster(96,48),used=new Set();
      for(let y=0;y<4;y++)for(let x=0;x<8;x++){
        const a=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>cornerSet(seed,t,x+i,y+j));
        const b=[0,1,2,3].map(d=>edgeSet(seed,t,x,y,d));
        used.add((mode!==0?a.join(''):'')+(mode!==1?b.join(''):''));
        image.paste(wangTile(mode,a,b),x*12,y*12);
      }
      return {image,wide:true,measure:used.size+' variants used here',readout:(mode===2?256:16)+' possible labels'};
    }
  });
  const around=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  function gate(mask){
    let out=mask;
    for(let d=1;d<8;d+=2)if(!(mask&(1<<(d-1)))||!(mask&(1<<((d+1)%8))))out&=~(1<<d);
    return out;
  }
  function blobTile(mode,mask,w){
    const shape=mode===0?0:mode===1?mask&85:gate(mask);
    const image=new Raster(12,12,moss);
    image.each((x,y)=>{
      const side=[y,11-x,11-y,x];
      let d=99;
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        if(!(shape&(1<<(2*i))))d=min(d,side[i]);
        if(mode===2&&(shape&(1<<(2*i)))&&(shape&(1<<(2*j)))&&!(shape&(1<<(2*i+1))))
          d=min(d,max(side[i],side[j]));
      }
      if(d<w)image.put(x,y,d===0?sand:d===1?gold:lime);
    });
    return image;
  }
  study({
    group:'Blob tiles',question:'How do I fill inside corners without drawing all 256 neighborhoods?',start:'blob-mask',
    controls:[seed,'Rim width/2 4/ px'],defaults:[7,3],links:[blob,quarter,terrain],
    heading:'Ignore diagonals that cannot affect a filled corner',
    evidence:'For a filled center, assign bits 1, 2, 4 and so on clockwise from north. A blob tile uses a diagonal bit only if both adjoining side bits are present. Applying that rule to all 256 masks leaves 47 distinct cases. The count excludes a separate empty background. The outline here marks the tile whose mask appears below.',
    experiment:'Find a bend in a land patch. In Side neighbors the rim follows exposed sides. In Gated corners it also patches the inside of a bend. Compare how often a fixed rim cuts the field into separate squares.',
    rows:[
      ['unjoined-cell','Individual tile rim','Drawing the complete border on every occupied cell preserves the grid and makes individual pieces easy to count.','The seams run through the middle of continuous ground.','Trace one border between two grassy squares.','Draw the full rim for every occupied cell. Keep the occupancy map fixed. Verify neighboring cells remain individually outlined.'],
      ['cardinal-mask','Side neighbors','Removing a border wherever two side neighbors touch joins adjacent land cells into a larger patch.','Four flags cannot distinguish a missing diagonal from a solid inside corner.','Look for a corner where the rim ends abruptly.','Select the ground edges using the four side flags. Preserve tile size and filled cells. Check every horizontal and vertical join, then inspect an inside bend.','four neighbor bitmask'],
      ['blob-mask','Gated corners','A missing diagonal opens an inside corner only when the two adjacent side cells are filled. Redundant diagonal flags can be discarded.','The 47 masks describe one binary surface with a filled center. Extra terrain types or independent edges need other rules.','Look for the small sand-colored squares that complete concave turns.','Gate diagonal flags by both adjoining sides before selecting the tile. Preserve occupancy. Enumerate all 256 inputs, verify 47 distinct masks and inspect a concave turn.','47 tile blob eight neighbor bitmask']
    ],
    build(mode,seed,w){
      const image=new Raster(96,48,deep);
      const land=(x,y)=>x>=0&&x<8&&y>=0&&y<4&&((x===3&&y===2)||(x===3&&y===1)||(x===4&&y===2)||((x!==4||y!==1)&&noise(x,y,seed)>.37));
      let anchor;
      for(let y=0;y<4;y++)for(let x=0;x<8;x++)if(land(x,y)){
        const mask=around.reduce((n,[dx,dy],i)=>n+(land(x+dx,y+dy)?1<<i:0),0);
        if(x===3&&y===2)anchor=mode===0?0:mode===1?mask&85:gate(mask);
        image.paste(blobTile(mode,mask,w),x*12,y*12);
      }
      return {image,wide:true,overlay:markTile(3,2,12),measure:'Selected mask · '+anchor,readout:[1,16,47][mode]+' filled cases'};
    }
  });
  Object.assign(p,{gate,blobTile,edgeSet,cornerSet,wangTile,repeat,scaleTile});
})();
