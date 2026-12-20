// Hardware-inspired limits on original 8-pixel motifs. This model has no emulation timing.
(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,swatches}=p;
  const {ink,surf,foam,water,deep,coral,gold,sun,cream,plum,moss,lime,sky}=pal;
  const doc=(name,slug)=>['Pan Docs · '+name,'https://github.com/gbdev/pandocs/blob/master/src/'+slug+'.md'];
  const tile=doc('Tile data and bit order','Tile_Data'),obj=doc('Objects and drawing priority','OAM');
  const palettes=doc('Monochrome and color palettes','Palettes'),maps=doc('Background map attributes','Tile_Maps');
  const motifs=[
    ['00033000','00321300','03333330','03211130','03211230','03322330','00333300','00033000'],
    ['00000000','00333000','03211300','32112130','31123213','32122230','03333300','00033000'],
    ['00000330','00333213','03213130','33112230','32122300','03233000','03330000','03000000']
  ];
  const motif='Motif/Lantern,Conch,Falling leaf';
  const gray=['#f0f3cb','#99c188','#4f7c64','#243f43'];
  function encodeTile(rows){
    return rows.flatMap(row=>[0,1].map(plane=>[...row].reduce((byte,x)=>(byte<<1)|(x>>plane&1),0)));
  }
  function unpackTile(bytes){
    return Array.from({length:8},(_,y)=>Array.from({length:8},(_,x)=>
      (bytes[2*y]>>(7-x)&1)+2*(bytes[2*y+1]>>(7-x)&1)).join(''));
  }
  function stamp(image,index,map,x,y){
    index.forEach((row,j)=>[...row].forEach((value,i)=>{if(map[value])image.put(x+i,y+j,map[value])}));
    return image;
  }
  Object.assign(p,{motifs,encodeTile,unpackTile});
  study({
    group:'Bitplanes',question:'How can two bytes hold eight pixels in four shades?',start:'packed-tile',
    selector:'Decode',controls:[motif,'Read row/0 7//Rows and columns start at zero.'],defaults:[1,3],
    links:[tile,palettes],heading:'Read a tile from left to right',
    evidence:'The Game Boy stores a tile in sixteen bytes. For each row the first byte supplies the low bit of each color index and the second supplies the high bit. Read both from bit 7 to bit 0. These invented motifs use a green-tinted four-shade palette. Single planes appear in high contrast to expose the stored bits.',
    experiment:'Choose the conch and row 3. Read one column in both byte strips. Add the low bit to twice the high bit and look up that index in the combined tile. Try reading both bytes backwards.',
    rows:[
      ['low-bitplane','Low bitplane','The first byte marks which pixels have odd indices. Its eight switches contribute either zero or one.','This plane alone cannot distinguish the darkest entry from index one.','Find the dark pixels in the first strip. They mark a low bit of one.','Make a diagnostic preview of the low bitplane of each tile. Preserve the index order and verify that exactly indices one and three show up.'],
      ['high-bitplane','High bitplane','The second byte separates indices two and three from zero and one. Each set bit contributes two.','A bright pixel in this preview may have index zero or one. Read its low bit to decide.','Compare the outline with the two-bit result. Some interior shading merges into the outline.','Expose the high bitplane while retaining all tile bytes. Check that the selected row lights only for indices two and three.'],
      ['reversed-bits','Reversed bit order','Reading bit zero first mirrors every row, even when the colors and the tile addresses are correct.','A symmetrical tile can pass this test by accident. Use an uneven motif.','Compare the leaf tip with the leftmost bit of the source row.','Add an asymmetric tile to the importer tests. Preserve both bitplanes and verify that reversing the bit order produces exactly a horizontal mirror.'],
      ['packed-tile','Two-bit tile decoding','Combining corresponding bits gives four possible indices per cell. A separate palette turns those indices into shades.','A correct tile can still look wrong when its palette has a different order.','Match the low and high strips with the eight decoded cells beneath them.','Decode 8 by 8 tiles from consecutive low and high row bytes, most significant bit first. Preserve palette indices and verify a byte-for-byte encode and decode round trip.','game boy 2bpp planar tile format']
    ],
    build(mode,id,row){
      const bytes=encodeTile(motifs[id]),rows=unpackTile(bytes);
      const palette=mode===0?[gray[0],gray[3],gray[0],gray[3]]:mode===1?[gray[0],gray[0],gray[3],gray[3]]:gray;
      const decoded=mode===2?rows.map(r=>[...r].reverse().join('')):rows;
      const image=stamp(new Raster(8,8),decoded,palette,0,0);
      return {image,tag:'8 × 8 tile',measure:'Source row '+row+' · left bit is 7',readout:'16 bytes per tile',
        overlay({c},x,y,s){c.strokeStyle=coral;c.lineWidth=3;c.strokeRect(x-2,y+row*s,s*8+4,s)},
        side(k){
          const {word,ink,teal}=k;
          const cells=(values,y,pal)=>{
            swatches(k,values.map(v=>pal[v]),483,y,192,32);
            values.forEach((v,i)=>word(''+v,495+24*i,y+22,16,pal[v]===gray[3]||pal[v]===gray[2]?cream:ink,700,'center'));
          };
          word('Source row '+row,483,92,18,ink,650);
          for(let i=0;i<2;i++){
            const byte=bytes[row*2+i];
            word((i?'High':'Low')+' · 0x'+byte.toString(16).padStart(2,'0').toUpperCase(),483,125+i*70,16,teal,650);
            cells([...byte.toString(2).padStart(8,'0')],136+i*70,[gray[0],gray[3]]);
          }
          word('Decoded indices',483,267,16,teal,650);
          cells([...rows[row]],279,gray);
          word('low + 2 × high',483,354,18,ink,650);
        }
      };
    }
  });
  const sea=['#e8f1ba','#a1bd79','#568469','#314944'];
  function shoreline(w,h){
    const bg=[];
    for(let y=0;y<h;y++){
      bg[y]=[];
      for(let x=0;x<w;x++){
        const d=y-Math.floor(h*.55);
        bg[y][x]=d<0?0:d>4?2:1;
        if(d>0&&(d+x*2)%11<3)bg[y][x]=d%2?0:3;
        if(d===0&&(x%8===0||x%8===7))bg[y][x]=0;
      }
    }
    return bg;
  }
  const banks=[[null,sea[0],sea[1],sea[3]],[null,sea[1],sea[2],sea[3]]];
  function displayTile(mode,id,dx,y){
    const indices=shoreline(24,16);
    const image=new Raster(24,16).map((x,y)=>sea[indices[y][x]]);
    motifs[id].forEach((r,j)=>[...r].forEach((v,i)=>{
      const x=dx+i,t=y+j;
      if(mode===0)image.put(x,t,sea[v]);
      else if(v!=='0'&&(mode!==3||!indices[t][x]))image.put(x,t,banks[mode===2?1:0][v]);
    }));
    return image;
  }
  p.displayTile=displayTile;
  study({
    group:'Handheld palettes',question:'Why does a tile have a box around it in one layer and holes in another?',start:'object-zero',
    selector:'Display as',controls:[motif,'Horizontal offset/0 16/ px','Top edge/0 8/ px/Move the sprite through the foreground water.'],defaults:[0,8,6],
    links:[tile,palettes,obj,maps],heading:'Follow the index through two different paths',
    evidence:'In the original monochrome Game Boy mode a background tile can show all four indices. A movable object has two possible palette banks and index zero is always transparent. With its priority flag set, the object also loses to nonzero background indices. This cropped teaching scene uses a hand-drawn background and two suggested shade mappings.',
    experiment:'Move the lantern down into the waves. Compare opaque and transparent corners, then put the object behind the water. Check where the zero-index highlights make it visible again.',
    rows:[
      ['bg-zero','Background index zero','The background maps every index to a shade. Even zero can become a visible part of the picture.','Painting zero over the corners will leave a rectangle if the backdrop underneath uses a different shade.','Watch the light square cross the dark sea.','Preview this tile as an opaque background stamp. Keep all four indices and verify its square footprint over a contrasting area.'],
      ['object-zero','Object transparency','On a movable object the zero index lets the scene show through. The remaining three entries describe its visible colors.','A highlight painted with index zero becomes a hole. Reserve a visible index for it.','Watch the waves through the corners of the stamp.','Reserve index zero for transparency on each movable tile. Preserve the silhouette and verify bright details remain opaque over dark waves.','OBJ transparent palette entry'],
      ['object-bank','Object palette bank','A bank change reassigns shades to all visible pixels of one object without changing its tile bytes.','Two object palettes still give each object only three visible index slots. Watch for a shade that matches the scenery.','Compare the dark lantern glass with the first object palette.','Assign a second shade bank to the object while preserving its pixel indices and transparent entry. Verify both renderings against the same shore.'],
      ['background-priority','Behind the background','The priority flag hides object pixels behind nonzero scenery indices. Background entry zero leaves the object visible.','If you reuse index zero for a highlight on a foreground prop, the hidden object can peek through.','Dip the tile below the horizon. Find the gaps through which it remains visible.','Model background priority by using the stored background indices. Keep the palette mapping intact and check both solid waves and zero-index openings.']
    ],
    build(mode,id,x,y){
      const image=displayTile(mode,id,x,y),ramp=mode?banks[mode===2?1:0].slice(1):sea;
      return {image,tip:mode?'Object entries 1–3':'Background entries',ramp,
        measure:'Tile box · x '+x+' · y '+y,readout:mode?'Zero is transparent':'Zero is opaque',
        detail:['4 shades','Bank 0','Bank 1','Behind indices 1–3'][mode],
        overlay({c},ox,oy,s){c.strokeStyle=coral;c.lineWidth=1.5;c.setLineDash([6,5]);c.strokeRect(ox+x*s,oy+y*s,8*s,8*s);c.setLineDash([])}
      };
    }
  });
})();

(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,swatches,motifs}=p;
  const {ink,surf,foam,water,deep,coral,gold,sun,cream,plum,moss,lime,sky}=pal;
  const obj=['Pan Docs · Selection and drawing priority','https://github.com/gbdev/pandocs/blob/master/src/OAM.md'];
  const maps=['Pan Docs · Background priority','https://github.com/gbdev/pandocs/blob/master/src/Tile_Maps.md'];
  const palettes=['Pan Docs · Object palettes','https://github.com/gbdev/pandocs/blob/master/src/Palettes.md'];
  const tints=[[null,sun,coral,plum],[null,foam,surf,deep],[null,cream,gold,ink]];
  const touching=(sprite,y)=>y>=sprite.y&&y<sprite.y+8;
  function objectPixel(sprite,x,y){
    const row=motifs[sprite.id][y-sprite.y];
    return tints[sprite.id][row?.[x-sprite.x]];
  }
  function selected(objects,y,cap=10){
    return objects.filter(s=>touching(s,y)).slice(0,cap);
  }
  function clash(objects,byX,behind){
    const image=new Raster(20,14),sorted=objects.slice();
    if(byX)sorted.sort((a,b)=>a.x-b.x);
    const bg=(x,y)=>(x===9||x===10)&&y>2||y===9&&x>4&&x<15;
    return image.map((x,y)=>{
      const front=sorted.find(s=>objectPixel(s,x,y));
      const scene=bg(x,y)?moss:sky;
      if(!front||front===behind&&bg(x,y))return scene;
      return objectPixel(front,x,y);
    });
  }
  Object.assign(p,{selected,objectPixel,clash});
  study({
    group:'Object priority',question:'Which sprite pixel wins when two objects overlap?',start:'oam-priority',
    selector:'Priority rule',controls:['First in the list/Lantern,Conch','Conch x/2 10/ px/Move through the lantern at x = 6.','Conch y/0 6/ px'],defaults:[0,3,2],
    links:[obj,maps],heading:'Resolve the front object before checking the scenery',
    evidence:'In monochrome mode a smaller X wins. Ties use the earlier object in object attribute memory (OAM). For color-mode list priority, earlier entries win even if farther right. The first opaque object pixel is chosen before checking its background priority. Tints here label the objects. The green bollard is a nonzero background shape.',
    experiment:'Move the conch from left to right across the lantern. Compare the two rules, then switch the list order. With the priority flag set, check whether a rear object can fill the gap at the bollard.',
    rows:[
      ['leftmost-priority','Leftmost object first','A smaller horizontal coordinate puts the whole object first in the monochrome priority test. List order matters at a tie.','Two objects crossing in X may swap in an instant. Giving one a fixed earlier list position only resolves ties.','Pass x = 6 and watch which outline crosses the other. The small row below the list holds both at x = 6.','Reproduce monochrome drawing priority on two overlapping sprites. Keep transparent pixels open and verify a tie at the same X with both list orders.'],
      ['oam-priority','Object list order','In list-priority mode, the first opaque object pixel wins. Transparent holes still reveal later entries.','Changing drawing priority cannot retrieve an object already rejected during scanline selection.','Keep the positions still and put the conch at the top of the list.','Render overlapping tiles in object list order. Preserve the source pixels. Swap list entries and verify that only areas of opaque overlap change.'],
      ['object-mask','Priority masking','If the chosen front object is behind the background, the background can cover both objects at that cell.','Drawing the rear object again through the hidden front one gives a different result. The test only applies at opaque object pixels.','The first list entry goes behind the green bollard. Look where the second object also touches it.','Resolve the first opaque object before applying its background flag. Keep the rear tile fixed and verify that the scenery can mask both at the same cell.']
    ],
    build(mode,order,x,y){
      const lantern={id:0,x:6,y:3},conch={id:1,x,y},objects=order?[conch,lantern]:[lantern,conch];
      function view(objs){return clash(objs,mode===0,mode===2?objs[0]:null)}
      const image=view(objects),tied=view(objects.map(s=>({...s,x:6})));
      return {image,tag:'Object priority',measure:'Lantern x 6 · Conch x '+x,readout:mode?'List priority':'X then list',
        side(k){
          const {word,ink,teal,box}=k;
          word('Object list',483,92,18,ink,650);
          objects.forEach(({id},i)=>{
            box(483,106+i*38,26,26,tints[id][2],4);
            word((i+1)+' · '+(id?'Conch':'Lantern'),520,126+i*38,17,ink,650);
          });
          word('Both at x = 6',483,213,16,teal,650);
          tied.draw(k.c,490,228,9);
        }
      };
    }
  });
  const first=(mode,n,spread,off)=>{
    const onscreen=Array.from({length:n},(_,i)=>({id:i===n-1?2:i%2,x:3+i*8,y:5+spread*(i%2)}));
    const hidden=Array.from({length:off},()=>({id:0,x:-8,y:mode===2?-8:5}));
    return mode===3?[onscreen.at(-1),...hidden,...onscreen.slice(0,-1)]:[...hidden,...onscreen];
  };
  function flotilla(mode,n,spread,off){
    const sprites=first(mode,n,spread,off);
    const widths=Array(24).fill(0),rejected=Array(24).fill(0);
    const image=new Raster(128,24).map((x,y)=>y>20?water:y===20?foam:(y===2&&x%23===2)?cream:sky);
    let loss=0;
    for(let y=0;y<24;y++){
      const candidates=selected(sprites,y,Infinity),chosen=selected(sprites,y,mode?10:Infinity);
      widths[y]=candidates.length;
      rejected[y]=candidates.length-chosen.length;
      for(const s of candidates)for(let x=s.x;x<s.x+8;x++){
        if(x<0)continue;
        const c=objectPixel(s,x,y);
        if(c&&chosen.includes(s))image.put(x,y,c);
        else if(c)loss++;
      }
    }
    return {image,widths,rejected,loss};
  }
  p.flotilla=flotilla;
  study({
    group:'Scanline limits',question:'Why does half a sprite disappear in a crowded row?',start:'scanline-cap',
    selector:'List strategy',controls:['On-screen objects/8 15//The falling leaf starts last in the list.','Vertical stagger/0 8/ px/Separate the two rows of objects.','Off-left entries/0 4//Set early objects outside the visible width.'],defaults:[12,3,2],
    links:[obj,palettes],heading:'A frame can fit while a single row overflows',
    evidence:'The Game Boy selects at most ten objects for each horizontal scanline. It takes the first ten entries whose height reaches that row, including transparent parts of their rectangles and objects beyond the left or right edge. This 128-pixel crop models 8 by 8 objects only. Tints identify the original motifs. The uncapped view is a hypothetical reference.',
    experiment:'Compare the complete row with the ten-object limit. Increase the vertical stagger until the rows separate. Now return to a small stagger and rescue the falling leaf by moving its entry earlier. Which objects lose pixels instead?',
    pair:['uncapped-list','scanline-cap','Full object list vs ten per row','Watch the upper and lower portions of the last few tiles. The graph counts candidates on each row.'],
    rows:[
      ['uncapped-list','Object coverage','The uncapped picture shows every intended pixel. Each intersecting rectangle spends a slot even if that line through the motif is empty.','This is a planning view. A complete image here says nothing about whether an actual row fits.','Use the graph below the art. Every bar describes one horizontal row, including off-left objects.','Add an uncapped planning preview alongside the hardware-constrained one. Preserve all object positions. Verify the peak row count includes transparent and horizontally hidden entries.'],
      ['scanline-cap','Ten objects per line','Each row takes its first ten matching list entries. Objects reaching crowded rows can lose a strip while the rest stays visible.','Dropping ten-plus objects once per frame predicts the wrong missing pixels when their heights differ.','Look at the right edge where two partial rows overlap. Vary their separation.','Apply a per-line ten-object limit in list order. Keep the artwork and positions fixed. Verify that only over-budget rows lose the later entries.','sprite dropout missing scanlines Game Boy'],
      ['offscreen-y','Offscreen Y parking','Moving unused objects completely outside visible rows frees their slots. Moving them sideways leaves the Y test unchanged.','Parking only unused entries still leaves any overload among visible objects.','Set four off-left entries. Compare their effect here with the ordinary ten-entry cap.','Move disabled entries vertically out of all visible scanlines. Keep active art in place and verify that disabling another entry cannot hide a visible sprite.'],
      ['reserve-object','Reserve an early slot','Putting an important object first keeps it in the chosen set even in the busiest row.','Reordering shifts the loss to later entries. It does not create extra capacity.','Watch the yellow leaf return and identify the new gap to its left.','Place the critical object early in the scanline list. Preserve the ten-entry budget. Verify the leaf is intact and report which decorative pixels disappear instead.']
    ],
    build(mode,n,spread,off){
      const {image,widths,rejected,loss}=flotilla(mode,n,spread,off);
      return {image,wide:true,tag:'8 × 8 objects',measure:'Peak row · '+Math.max(...widths)+' objects',readout:loss+' missing pixels',
        overlay({word,box,ink,teal},x,y,s){
          word(off+' off left · '+(mode===2?'parked above':'within rows')+'     '+n+' across the screen',42,105,19,ink,650);
          for(let i=0;i<off;i++)box(548+31*i,mode===2?72:102,22,22,mode===2?teal:plum,3);
          box(543,97,128,2,ink);
          word('Candidates on each row',42,309,17,teal,650);
          word('Red exceeds 10',42,341,16,ink,600);
          widths.forEach((v,i)=>{
            box(292+i*16,350-v*4,13,v*4,teal);
            if(v>10)box(292+i*16,350-v*4,13,(v-10)*4,coral);
          });
          box(292,310,381,1,ink);box(292,350,381,1,ink);
          word('0',292,373,14,ink,600);word('23',672,373,14,ink,600,'right');
        }
      };
    }
  });
})();
