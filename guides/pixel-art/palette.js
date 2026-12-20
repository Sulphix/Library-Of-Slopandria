(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,crab,pearl,mix,hex,channels,clamp,swatches,wrap,cove,sail}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {floor,round,max,min,abs,ceil}=Math;
  const color=['Pedro Medeiros · Color theory for pixel artists','https://saint11.art/pixel_art_articles/article6/'];
  const indexed=['Aseprite · Indexed color and transparency','https://aseprite.org/docs/color-mode/'];
  const inkMode=['Aseprite · Shading ink','https://aseprite.org/docs/shading/'];
  const bar=['Aseprite · Palette editing','https://aseprite.org/docs/tutorial/color-bar-tutorial/'];
  const png=['W3C · PNG color types and packing','https://www.w3.org/TR/png-3/'];
  const cycle=['Joseph Huckaby · Canvas Cycle','https://experiments.withgoogle.com/canvas-cycle'];
  const indices=['Mighty Professional · Color cycling from scratch','https://mightyprofessionalgaming.com/tutorials/color-cycling-from-scratch'];
  function hsv(h,s,v){
    const l=v*255,r=s*l;
    const c=i=>{const n=wrap(h/60+i,6);return l-r*clamp(min(n,4-n))};
    return hex(c(5),c(3),c(1));
  }
  function ramp(m,h,n){
    return Array.from({length:n},(_,i)=>{
      const t=i/(n-1);
      return hsv(m===1?h-50+80*t:h,m===2?.9-.74*t:.73,.22+.76*t);
    });
  }
  study({
    group:'Color ramps',question:'How can I give the shadows a different hue without adding more shades?',start:'hue-shift',
    controls:['Base hue/0 345 15/°','Ramp length/3 8/ colors'],defaults:[180,6],
    heading:'Change one ramp channel at a time',links:[color,inkMode],
    evidence:'A ramp orders palette colors for successive light levels. The three experiments use identical HSV value steps. The first leaves the hue and saturation fixed. The second changes hue. The third reduces saturation toward the light. HSV value does not guarantee equal perceived brightness for different hues.',
    experiment:'Set three colors and pin the fixed-hue ramp. Switch to hue shifting. Inspect the same pixels on the orb and watch the value bars stay put while their colors change.',
    rows:[
      ['value-ramp','Fixed-hue ramp','Keeping hue and saturation fixed isolates a change in HSV value from dark to light.','Fixed hue can look flat if the lighting calls for differently colored highlights and shadows.','Compare the dark rim with the highlight and trace the ramp.','Build an ordered color ramp with constant hue and saturation. Preserve the number of tonal regions. Verify that only value changes between swatches.'],
      ['hue-shift','Hue shifting','Moving the hue as the shades get lighter gives shadows and highlights different color identities.','The same angular shift can cross an unwanted color when you start from a different hue.','Watch the darkest and lightest swatches as you rotate Base hue.','Vary hue through the ramp while preserving the number of colors and shape boundaries. Check the effect under two base hues and review perceived contrast.'],
      ['desaturated-highlights','Saturation ramp','Reducing saturation toward the light makes bright areas closer to a neutral reflection.','A highly colored light may call for saturated highlights. A pale ramp can lose the material identity.','Compare the top swatch against a white glint.','Reduce saturation near the light end of the ramp. Preserve value steps and geometry. Verify that middle colors still identify the surface.']
    ],
    build(mode,h,n){
      const colors=ramp(mode,h,n);
      return {image:pearl(14,colors),measure:n+' shared HSV value positions',readout:'Hue control · '+h+'°',
        side({box,word,ink,teal}){
          word('Ramp · HSV value',483,95,17,ink,650);
          const height=floor(210/n);
          colors.forEach((c,i)=>{
            const v=round(100*(.22+.76*i/(n-1))),y=316-(i+1)*height;
            box(485,y,v*1.35,height-4,c,3);word(v+'%',670,y+height/2+4,15,teal,600,'right');
          });
          word('Low to high ↑',483,355,16,ink,650);
        }};
    }
  });
  const steps=[ink,plum,rust,coral,gold,sun,cream];
  study({
    group:'Shading ink',question:'Can I paint shadows without introducing colors outside the palette?',
    controls:['Brush center/4 26/ px','Brush radius/3 12/ px'],defaults:[12,7],links:[inkMode,indexed],
    heading:'Move through palette positions with a brush',
    evidence:'Aseprite’s shading ink can move selected colors left or right along a gradient. Here a round stamp moves each affected pixel one place darker or lighter in a seven-entry ramp. A flat stamp paints one constant color for comparison. The first and last entries clamp.',
    experiment:'Place the brush across a shade boundary. Compare a flat color against the two ramp directions. Use Inspect pixels to see whether the boundary inside the brush survives.',
    rows:[
      ['flat-ink','Flat color stamp','A single selected color replaces every opaque pixel under the brush. A new flat shape covers the old lighting.','The stamp can erase tone differences you meant to retain. The demo locks transparent pixels.','Find the circular patch across two different shades.','Paint the chosen flat color inside the mask. Keep transparency fixed. Check that the selected area contains only one palette entry.'],
      ['shade-ink','Shade ink','Each painted pixel moves to its darker neighbor in a ramp. Existing boundaries often remain visible.','At the dark end the first two entries collapse into one, losing local differences.','Look at the boundary as the brush crosses the dark rim.','Apply one darker palette step inside the brush mask. Keep all unpainted indices. Verify clipping at the first palette slot.','darken indexed color'],
      ['tint-ink','Highlight ink','Shifting every touched pixel one slot toward the light keeps the result inside a known set of swatches.','A ramp with a sudden hue jump will pass that jump on to the brush.','Follow the lightest area and notice which colors stop changing.','Apply one lighter step to occupied cells in the masked region. Keep transparency and palette length. Verify the last entry stays fixed.','lighten indexed color']
    ],
    build(m,cx,r){
      const source=pearl(14,steps);
      const image=source.map((x,y,c)=>{
        if(!c||(x-cx)**2+(y-15)**2>r*r)return c;
        return m===0?steps[3]:steps[clamp(steps.indexOf(c)+(m===1?-1:1),0,steps.length-1)];
      });
      const changed=image.data.filter((c,i)=>c!==source.data[i]).length;
      return {image,ramp:steps,measure:'Changed · '+changed+' cells',readout:'Radius · '+r+' px',
        overlay({c},x,y,s){c.beginPath();c.arc(x+(cx+.5)*s,y+15.5*s,(r+.35)*s,0,Math.PI*2);c.strokeStyle='#fff';c.lineWidth=1.5;c.setLineDash([5,4]);c.stroke()}};
    }
  });
  const banks=[
    [rust,coral,gold,sun],[deep,water,surf,foam],[moss,'#6dad64',lime,'#dcf499'],[plum,'#b95485','#ee8cbb','#ffe5de']
  ];
  const change='Alternate colors/Tide pool,Fern,Berry';
  study({
    group:'Indexed sprites',question:'Why does editing one palette color also repaint the roof?',
    controls:[change,'Source slot/Dark red,Orange,Gold,Yellow'],defaults:[0,1],
    heading:'Choose whether a color is shared before replacing it',links:[indexed,bar,indices],
    evidence:'In an indexed drawing each pixel points into a palette. Editing one entry changes every cell that points to it. This simulation separates a lower-body region from the roof to show the alternative of assigning a different index first. The original drawing and rendered colors are stored in memory. The Source PNG saves the visible result as ordinary canvas color data.',
    experiment:'Keep the orange source slot selected. Compare a shared edit and the isolated edit. Inspect a roof cell and a claw cell. Then try the full four-color swap.',
    rows:[
      ['shared-index','Shared color index','Cells in different parts of the drawing can share one palette entry. A single palette edit changes them all.','A costume edit can accidentally recolor an unrelated prop. Check every use of a slot.','Watch the roof and the claws together.','Change one shared palette entry. Keep the index map identical. Inspect every sprite region that references that entry.'],
      ['split-index','Separate palette index','Giving the lower region its own slot allows a local change while the roof retains the original color.','Duplicating slots consumes palette space. A full table may need a different design.','Check that rows above y 16 keep their original colors.','Give the target region its own color index before recoloring. Preserve shared colors elsewhere. Verify upper and lower regions independently.'],
      ['palette-swap','Cyclic palette swap','Replacing a group of slots recolors several light levels together. Changing the starting slot rotates which replacement each one receives.','Rotating a light color into a shadow slot can invert the volume. Keep the ramp order when recoloring a character.','Set Source slot to Dark red for a straight swap, then rotate the mapping.','Swap the four material colors without moving any shape. Preserve light-to-dark order unless deliberately rotating the mapping. Check the sprite in both palettes.']
    ],
    build(m,b,i){
      const source=crab({lift:6}),bank=banks[b+1],result=banks[0].map((c,j)=>m===2?bank[wrap(j-i,4)]:j===i?bank[i]:c);
      const image=source.map((x,y,c)=>{
        const id=banks[0].indexOf(c);
        return id<0||m===1&&y<16?c:result[id];
      });
      return {image,measure:image.data.filter((c,k)=>c!==source.data[k]).length+' recolored cells',readout:'Selected slot · '+i,
        side(k){
          const {word,ink,teal,box}=k;
          word('Source',483,99,17,ink,650);word('Target',598,99,17,ink,650);
          banks[0].forEach((c,j)=>{
            const y=114+j*53;
            word(j,480,y+26,15,teal,600);box(502,y,59,39,c,4);
            word('→',573,y+24,18,ink);box(603,y,59,39,result[j],4);
            if(i===j)box(499,y-3,65,45,null,5,ink,2);
          });
          word(m===1?'Rows 16 and below':'Whole sprite',483,353,16,teal,600);
        }};
    }
  });
  function nearest(c,colors){
    const v=channels(c);let winner=0,best=Infinity;
    colors.forEach((entry,i)=>{
      const d=channels(entry).reduce((sum,n,j)=>sum+(n-v[j])**2,0);
      if(d<best){best=d;winner=i}
    });
    return colors[winner];
  }
  const seaSet=[ink,cream,water,coral,deep,slate,surf,foam,gold,plum,rust,sun,sand,moss,lime,sky];
  const duskSet=[ink,cream,plum,sand,deep,slate,water,foam,rust,coral,gold,sun,'#ec9490',moss,lime,'#4677a4'];
  study({
    group:'Index budgets',question:'How much artwork fits in one bit per pixel?',
    controls:['Crop width/48 87/ px','Time of day/Dawn,Dusk'],defaults:[73,0],
    heading:'Count bits separately from the palette',links:[png,indexed],
    evidence:'A PNG index of b bits can name up to 2 raised to b entries. Each row packs samples into whole bytes. The counter shows only those packed bytes, before scanline filter bytes, palette, container overhead and compression. Color selection here uses the nearest available RGB triplet by squared channel distance. This simple rule does not predict perceived similarity or the size of the exported canvas PNG.',
    experiment:'At one bit, switch from 64 to 65 columns. The final pixel needs another byte per row. Compare when that step occurs at two and four bits. Check the horizon in the small palette.',
    rows:[
      ['one-bit','One-bit indices','One bit chooses between two entries. Eight adjacent choices fit in a byte.','An intermediate shade requires a spatial pattern or another representation. A partial byte still costs a full byte.','Check the sail against the sky, then read the byte count.','Convert the indexed scene to two colors. Preserve its dimensions. Check the silhouette and verify that each packed row uses the ceiling of width divided by eight bytes.','1bpp binary monochrome'],
      ['two-bit','Two-bit indices','Two bits can select four entries. They can separate a midtone and an accent that would otherwise merge.','Choosing the wrong four colors can still flatten the scene. The palette has a separate storage cost.','Find where the hull and sea become distinct.','Remap the scene to at most four swatches while keeping the dimensions. Verify four packed samples per full byte and test the final partial byte.','2bpp four color'],
      ['four-bit','Four-bit indices','Four bits select from sixteen slots. One byte holds two complete choices.','An extra swatch helps only when the mapping assigns some pixels to it. Other scene colors can still merge.','Compare the window colors and the bands in the water.','Fit the unchanged scene inside sixteen slots. Preserve important color differences. Verify two indices per full byte and check odd row widths.','4bpp 16 colors']
    ],
    build(m,w,b){
      const bits=[1,2,4][m],bank=(b?duskSet:seaSet).slice(0,2**bits),row=ceil(bits*w/8);
      const map=new Map(),source=cove(w,48,{evening:!!b}).paste(sail(),w-21,23);
      const image=source.map((x,y,c)=>{
        if(!map.has(c))map.set(c,nearest(c,bank));
        return map.get(c);
      });
      return {image,wide:true,tag:bits+(bits===1?' bit':' bits')+' per pixel · '+bank.length+' slots',measure:row+' bytes per row × 48 rows',readout:row*48+' packed bytes'};
    }
  });
  const sea=[deep,water,'#47a3a7',surf,foam,surf,'#47a3a7',water];
  function waterIndex(x,y,spacing){return wrap(floor((x+3*y+3*Math.sin(y*2))/spacing),8)}
  study({
    group:'Palette animation',question:'How can the water move while the pixel pattern stays still?',start:'palette-cycle',
    controls:['Hold/2 10/ ticks/Each tick lasts one twenty-fourth of a second.','Band width/1 5/ px'],defaults:[5,2],
    heading:'Advance color slots instead of redrawing the water',links:[cycle,indices,indexed],
    evidence:'In Joseph Huckaby’s Canvas Cycle, a repeated change to a table of colors makes scenery appear animated. The index map determines the shape of the motion. This original example gives the water its own slots. The split version assigns a second bank to the near water. The blended version interpolates between entries at each tick.',
    experiment:'Use Step at a long hold. Inspect a water cell through one full loop. Then compare the near and far water under Split cycles. The boat, rocks and skyline never enter the moving palette.',
    rows:[
      ['palette-cycle','Palette cycling','Reassigning the colors of a repeating sequence makes bright crests travel through a fixed field of indices.','A stray use of these slots on a boat or roof would blink in time with the water.','Watch a pale wave travel left through the middle rows.','Cycle a reserved water ramp with a fixed index map. Preserve every non-water slot. Step through the wrap and check for a visible jump.','color cycling water animation'],
      ['split-cycles','Split palette cycles','A second range can move the near crests in the opposite direction while the distant crests continue left.','Separate banks need more slots, and an abrupt change of direction can reveal the seam.','Compare the top and bottom halves of the moving water.','Reserve two disjoint color cycles for the currents. Preserve the scene geometry. Verify opposite motion and inspect the seam between the bands.'],
      ['blend-cycle','Interpolated cycling','Blending adjacent palette entries between shifts gives the crests intermediate colors while leaving every cell at its original position.','The intermediate shades break a strict fixed-color export. A very short hold leaves few intermediate ticks.','Advance one tick at a time and inspect the brightest streak.','Interpolate neighboring palette entries through each hold. Preserve the index map. Verify intermediate colors and the transition from the last slot to the first.','blendshift']
    ],
    pair:['palette-cycle','split-cycles','One current vs two','Watch how each row travels relative to the anchored boat.'],
    clock:v=>v[1]*8,
    build(m,hold,width,tick){
      const image=cove(96,48,{waves:false}),phase=tick/hold;
      for(let y=35;y<48;y++)for(let x=0;x<96;x++){
        if(image.get(x,y)!==water)continue;
        const index=waterIndex(x,y,width),k=m===1&&y>40?wrap(index-1-floor(phase),8):wrap(index+floor(phase),8);
        image.put(x,y,m===2?mix(sea[k],sea[wrap(k+1,8)],phase%1):sea[k]);
      }
      image.paste(sail(),60,23);
      return {image,wide:true,measure:'Index shift · '+floor(phase)+' of 8',readout:'Tick '+tick+' · '+hold+' per slot'};
    }
  });
  Object.assign(p,{hsv,ramp,nearest,waterIndex});
})();
