(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,crab,channels,hex,mix,four,eight}=p;
  const {ink,surf,foam,water,deep,coral,gold,sun,cream,plum,moss,lime,sky}=pal;
  const flood=['OpenCV · Fixed and floating flood fill','https://docs.opencv.org/4.x/d7/d1b/group__imgproc__misc.html'];
  const select=['GIMP · Select by color','https://docs.gimp.org/3.0/en/gimp-tool-by-color-select.html'];
  const bucket=['GIMP · Bucket fill','https://docs.gimp.org/3.0/en/gimp-tool-bucket-fill.html'];
  const axes=['Aseprite · Symmetry and axis placement','https://www.aseprite.org/docs/symmetry/'];
  const mirror=['GIMP · Symmetry painting','https://docs.gimp.org/3.0/en/gimp-symmetry-dialog.html'];
  const brushes=['Aseprite · Ink modes','https://www.aseprite.org/docs/ink/'];
  const eyedropper=['Aseprite · Picking colors','https://www.aseprite.org/docs/eyedropper/'];
  const {floor,round,max,abs}=Math;
  function paintMask(src,mode,x,y,t){
    const mask=new Raster(src.w,src.h),start=src.get(x,y);
    function close(a,b){
      if(!a||!b)return false;
      const ref=channels(a);
      return channels(b).every((v,i)=>abs(v-ref[i])<=t);
    }
    if(mode===2)return mask.map((i,j)=>close(start,src.get(i,j))?gold:null);
    const queue=[[x,y]];mask.put(x,y,gold);
    for(const [a,b] of queue)for(const [dx,dy] of mode===1?eight:four){
      const i=a+dx,j=b+dy;
      if(!mask.get(i,j)&&close(mode===3?src.get(a,b):start,src.get(i,j))){
        mask.put(i,j,gold);queue.push([i,j]);
      }
    }
    return mask;
  }
  function glass(){
    const panes=new Raster(32,21);
    function pane(x,y,w,h,reverse=false){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const d=12*floor((reverse?w-i-1:i)/2);
        panes.put(x+i,y+j,hex(49+d,130+d,144+d));
      }
    }
    pane(6,4,12,8);pane(18,12,12,6,true);pane(23,3,7,5);pane(3,14,9,4,true);
    return panes.border(ink);
  }
  function cross({c},x,y,s,i,j){
    c.strokeStyle=ink;c.lineWidth=3.5;c.strokeRect(x+s*i,y+s*j,s,s);
    c.strokeStyle=cream;c.lineWidth=1.5;c.strokeRect(x+s*i,y+s*j,s,s);
  }
  Object.assign(p,{paintMask,glass});
  study({
    group:'Paint bucket',question:'Why does the fill leak through a corner or stop halfway across the shape?',start:'side-fill',
    selector:'Selection rule',controls:['Starting pixel/Left edge,Right edge//The white square marks the sample.','Tolerance/0 36 6//Maximum difference per red, green and blue channel.'],defaults:[1,12],
    links:[flood,select,bucket],heading:'Define a neighbor, then define a match',
    evidence:'Flood fill follows paths of matching pixels. OpenCV documents four or eight neighbors and a choice of seed or neighboring colors as the reference. GIMP distinguishes contiguous and whole-image selections. Our panes change by 12 per RGB channel every two columns. The mask excludes transparent cells. The white square marks the seed and gold shows what gets painted.',
    experiment:'Start at the right edge with tolerance 12. Count the panes reached by each method. Then lower tolerance to 6. Only the matching bands should remain. Raise it again and compare the fixed and moving references.',
    rows:[
      ['side-fill','Four-neighbor fill','A flood that steps across shared sides stops where the panes meet only at a corner. All comparisons use the initial color.','Even a small gap with a matching side path can leak. Large tolerances also eat into shaded edges.','The lower-right pane touches the main pane diagonally. Watch the lower corner.','Fill from a seed through shared sides only. Keep the original shade range. Check that a diagonally touching pane stays untouched.','4 connected paint bucket'],
      ['diagonal-fill','Eight-neighbor fill','Allowing a diagonal step joins matching pixels at a shared corner. That can unite a thin diagonal stroke in one operation.','A one-pixel diagonal outline can leave a route between the inside and outside.','Use the right seed and look for the path to the lower pane.','Allow diagonal steps for a fill. Preserve the tolerance and test that the corner-connected area joins while separated matching areas stay unchanged.','8 connected'],
      ['global-select','Select by color','Comparing every pixel against one sample reaches repeated colors anywhere on the image. No connecting path is needed.','An unrelated prop can use the same shade. Restrict the layer or area first if it should stay put.','Find the isolated matching bands on the opposite panes.','Select every matching pixel in the sprite layer. Preserve the transparency mask and check isolated copies as well as neighboring bands.'],
      ['floating-fill','Floating tolerance','Testing each step against the preceding pixel lets a flood travel through a gradual ramp, even far from its starting shade.','A long gradient can carry the fill into colors you meant to keep. A fixed reference puts a bound on that drift.','At 12 the fill crosses the full large pane. At 6 it stops at the next band.','Follow side contacts with a local RGB difference test. Preserve transparent gaps. Compare a stepped gradient just above and just below the tolerance.']
    ],
    build(mode,seed,t){
      const raw=glass(),i=seed?17:6,j=7,mask=paintMask(raw,mode,i,j,t);
      const n=mask.data.filter(Boolean).length;
      return {image:raw.clone().paste(mask),back:cream,measure:n+' pixels selected',readout:'Sample · '+raw.get(i,j).toUpperCase(),
        overlay:(k,x,y,s)=>cross(k,x,y,s,i,j),
        side({word,c,ink,teal}){
          word('Original panes',483,96,18,ink,650);
          raw.draw(c,499,109,5);
          word('Selection mask',483,249,18,teal,650);
          mask.map((x,y,v)=>v?ink:cream).draw(c,499,260,5);
        }
      };
    }
  });
  function ornament(mode,gap,length,tone){
    const art=new Raster(31,31),a=15,b=mode===1?14.5:15;
    const colors=[[gold,cream,coral],[surf,foam,water],[lime,sun,moss]][tone];
    const arm=new Raster(31,31);
    const x=floor(b)-gap,y=a-1;
    arm.line(x,y,x-5,y-5,colors[0]).line(x-5,y-5,x-6,y-5-length,colors[0]);
    arm.box(x-5,y-6,3,3,colors[2]).put(x-4,y-5,colors[1]).put(x-3,y-5,colors[0]);
    arm.line(x-6,y-5-length,x-3,y-7-length,colors[2]).line(x-3,y-7-length,x-1,y-6-length,colors[0]);
    arm.put(x-1,y-5-length,colors[1]).line(x-3,y-9-length,x-3,y-8-length,colors[1]);
    arm.line(x-5,y-4,x-9,y-4,colors[0]).put(x-10,y-4,colors[1]);
    arm.line(x-8,y-4,x-8,y-2,colors[2]).put(x-7,y-2,colors[0]);
    arm.line(x,y,x,a,colors[0]).put(x,a,colors[1]);
    arm.each((i,j,c)=>{
      if(!c)return;
      art.put(i,j,c);
      if(mode<3){
        art.put(2*b-i,j,c);
        if(mode===2)art.put(i,2*a-j,c).put(2*b-i,2*a-j,c);
      }else art.put(2*a-j,i,c).put(2*a-i,2*a-j,c).put(j,2*a-i,c);
    });
    return {image:art.border(ink),arm,pivot:b};
  }
  p.ornament=ornament;
  study({
    group:'Symmetry brushes',question:'Why is a mirrored ornament one pixel too wide in the middle?',
    selector:'Brush copies',controls:['Inset/0 3/ px/Shift the original arm away from the center.','Spire height/1 4/ px','Enamel/Fire,Sea,Moss'],defaults:[1,3,0],
    links:[axes,mirror],heading:'Locate the center before drawing its partner',
    evidence:'Aseprite permits a mirror axis through a pixel or between two pixels. GIMP also supports multiple mirrors and rotational copies. This original ornament repeats one arm. The two mirrors and the four turns share the middle pixel. Each operation stays on the integer lattice, so no resampling is needed.',
    experiment:'Set Inset to zero and count cells at the join. Move the axis by half a cell and look at the middle again. Then compare a double reflection with quarter turns. Find the bent spire in each copy.',
    rows:[
      ['through-cell','Through-cell mirror','A mirror through a column maps that column onto itself. This allows a single centered jewel and an odd-width ornament.','A shared axis pixel can receive the same brush twice. A translucent tool may need duplicate suppression.','Set the inset to zero. The bright tip meets its twin in one column.','Mirror the flourish around a central column. Keep the original arm intact. Check that the middle cell appears once and both outside extents match.'],
      ['between-cells','Between-cell mirror','A mirror on a cell boundary gives every pixel a separate partner. A center stroke becomes a pair.','An even-width ornament has no single central column. A one-pixel jewel will become a double mark.','The vertical axis now runs between the two mirrored tips.','Mirror across a pixel boundary for an even motif. Preserve the left arm. Verify a two-pixel join at zero inset and equal halves.'],
      ['double-mirror','Two-axis mirror','Applying both horizontal and vertical reflections places matching arms around the center. Neighboring curls face one another.','A repeated directional mark can look pinched where reflections meet.','Follow the short hooked ends across either guide. Which way do they turn?','Reflect the arm over both central axes. Preserve the palette and verify each quadrant against the mirror of its neighbor.'],
      ['quarter-symmetry','Rotational brush','Quarter turns preserve the handedness of a bent arm. The four copies appear to turn in the same direction.','Other angles can send cell centers off the pixel grid. Resampling or hand cleanup may be needed.','Follow each curl around the center and compare it with the double mirror.','Repeat a pixel ornament in four 90-degree turns around one cell. Preserve the hook direction and check that another quarter turn leaves the raster unchanged.']
    ],
    build(mode,gap,length,tone){
      const {image,arm,pivot}=ornament(mode,gap,length,tone),b=image.bounds();
      return {image,back:deep,measure:'Occupied width · '+b.w+' px',readout:mode===1?'Axis x 14.5':'Center x 15',
        overlay({c},x,y,s){
          c.strokeStyle='#ffffff88';c.lineWidth=1;c.setLineDash([6,5]);c.beginPath();
          c.moveTo(x+(pivot+.5)*s,y);c.lineTo(x+(pivot+.5)*s,y+31*s);
          if(mode>1){c.moveTo(x,y+15.5*s);c.lineTo(x+31*s,y+15.5*s)}
          c.stroke();c.setLineDash([]);
        },
        side({c,word,box,ink,teal}){
          word('Original arm',483,94,18,ink,650);
          box(500,106,158,158,deep,4);arm.border(ink).draw(c,502,108,5);
          word(mode===1?'Between cells':'Through cell',483,310,17,teal,650);
          word(mode<2?'2 placements':'4 placements',483,345,17,ink,650);
        }
      };
    }
  });
  const sourceOver=['W3C · Simple alpha compositing','https://www.w3.org/TR/compositing-1/'];
  const paints=[coral,lime,deep];
  function stripe(mode,z,w,color,back){
    const layer=crab(),mask=new Raster(layer.w,layer.h);
    const image=layer.map((i,j,c)=>{
      if(i+floor(j/2)<z||i+floor(j/2)>=z+w){
        if(c)mask.put(i,j,ink);
        return c||back;
      }
      if(mode===2){
        if(c)mask.put(i,j,ink);
        return c?color:back;
      }
      mask.put(i,j,mode===0&&c?ink:water);
      return mix(mode===0&&c?c:back,color,.5);
    });
    return {image,mask};
  }
  p.stripe=stripe;
  study({
    group:'Ink and alpha',question:'How can I recolor a sprite without painting outside it?',start:'alpha-lock',
    selector:'Ink behavior',controls:['Stripe start/10 36/ px','Stripe width/3 15/ px','Brush/Coral,Lime,Blue','Backdrop/Paper,Sea//The PNG saves the flattened result.'],defaults:[21,10,0,1],
    links:[brushes,sourceOver],heading:'Separate a pixel’s color from its coverage',
    evidence:'Aseprite distinguishes compositing, copying color and alpha, and keeping the destination alpha. This stripe starts with a half-opacity brush. The locked variant takes its RGB and retains existing coverage. The side mask describes the sprite layer. The main preview and PNG are flattened onto a solid backdrop using a simple per-channel mix.',
    experiment:'Paint through the cabin roof and into empty space. Watch the coverage mask as you switch inks. Change the backing and find the pixels whose apparent color now depends on it.',
    rows:[
      ['source-over','Overpaint','Half-opacity paint mixes with the layer underneath. It leaves opaque pixels opaque and adds coverage in empty space.','Repeated passes can build a muddy fringe outside a crisp contour.','Compare the dark opaque mask over the roof with the lighter stripe outside it.','Composite a half-opacity stripe over the sprite. Keep its original pixels outside the stroke. Check that the existing opaque interior stays opaque and empty cells gain half coverage.'],
      ['copy-alpha','Replace alpha','Copying both RGB and alpha sets every touched pixel to the brush value. The old surface no longer contributes inside the stripe.','An opaque outline can become translucent. Switching the backdrop reveals the loss of coverage.','Look at the blue mask through both the roof and the surrounding air.','Copy the brush color and half alpha across the stripe. Preserve the untouched layer and confirm that a second pass leaves the same half coverage.'],
      ['alpha-lock','Lock transparency','Keeping the old alpha limits the new RGB to the existing silhouette. Empty cells remain invisible.','A missing pixel stays missing. Unlock transparency when repairing the contour itself.','Follow the stripe above the roof. The mask should still trace the original outline.','Recolor the stripe while preserving the original alpha at every cell. Check the outline against two backgrounds and compare the alpha masks exactly.','protect alpha preserve transparency']
    ],
    build(mode,z,w,t,b){
      const {image,mask}=stripe(mode,z,w,paints[t],b?sky:cream);
      return {image,tag:'Flattened preview',measure:mask.data.filter(Boolean).length+' covered pixels',
        readout:mask.data.filter(c=>c===water).length+' at half opacity',
        side({c,box,word,ink,teal}){
          word('Layer coverage',483,93,18,ink,650);
          box(488,107,180,140,cream,4);mask.draw(c,494,113,4);
          [ink,water,cream].forEach((color,i)=>{
            box(488,265+i*35,24,24,color,4);word(['Opaque','Half opacity','Transparent'][i],522,283+i*35,16,teal,650);
          });
        }
      };
    }
  });
  function sampleSource(mode,x,t,tone){
    const local=crab(),merged=local.map((i,j,c)=>c&&mix(c,tone?coral:deep,t/100)),ref=p.cove(42,32);
    const source=[local,merged,ref][mode],picked=source.get(x,16);
    const image=new Raster(42,38).paste(merged).box(0,33,42,5,ink).box(1,34,40,3,picked);
    return {source,image,picked};
  }
  p.sampleSource=sampleSource;
  study({
    group:'Eyedropper',question:'Why does the color I pick differ from the swatch I painted?',start:'merged-sample',
    selector:'Sample from',controls:['Sample x/8 26/ px/Follow a row at y = 16.','Tint/10 80 10/%','Light/Cool,Warm'],defaults:[14,40,0],
    links:[eyedropper,sourceOver],heading:'Name the image that the picker reads',
    evidence:'Aseprite can pick from the current layer, the combined image or the first reference layer. Our fixture places a tint over an opaque sprite interior. The coast reference is aligned to the same canvas. The bar under the sprite shows the sampled color on its own, without a second tint. The studio inspector always reads the displayed source raster.',
    experiment:'Use x = 14 and raise the tint. Check which source changes the selected swatch. Try x = 8 over the outline and see what occupies the same cell in the reference.',
    rows:[
      ['layer-sample','Current layer','Reading the sprite before lighting recovers its base palette. Reusing the picked value under the same tint keeps shading consistent.','A transparent layer may have no useful sample at the chosen point. The visible color could belong to another layer.','The right preview has no tint. Raise Tint and watch the swatch below the sprite.','Read the current layer before compositing. Preserve lighting and check that changing the tint cannot change the sampled base color.'],
      ['merged-sample','Merged sample','Picking from the composite captures the visible result of the layers together. This helps match a painted edge to its surroundings.','Painting that value back below the lighting layer applies the light again.','The lower swatch follows the tint over the selected cell. Compare it with the current-layer sample.','Sample the composited sprite while leaving its source layers intact. Verify the swatch against the displayed cell and apply it above any tint that was already included.'],
      ['reference-sample','Reference layer','The picker can borrow a color from a separate reference aligned behind the artwork. The working sprite stays visible.','Matching coordinates can land on unrelated features if the reference has a different scale or alignment.','Trace the same marked cell on the sprite and the coastal reference.','Let the picker read a reference without flattening it into the sprite. Preserve the coordinate alignment and verify that the sampled swatch matches the reference cell.']
    ],
    build(mode,i,t,tone){
      const {source,image,picked}=sampleSource(mode,i,t,tone);
      return {image,back:cream,measure:'Sample · '+picked.toUpperCase(),readout:'x '+i+' · y 16',
        overlay:(k,x,y,s)=>cross(k,x,y,s,i,16),
        side(k){
          const {c,box,word,ink,teal}=k;
          word('Sample source',483,93,18,ink,650);
          box(488,107,180,140,cream,4);source.draw(c,494,113,4);
          c.strokeStyle=coral;c.lineWidth=2;c.strokeRect(493+4*i,176,6,6);
          word('Picked color',488,284,17,teal,650);
          box(488,299,180,49,picked,5);
        }
      };
    }
  });
})();
