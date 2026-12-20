(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,crab,wrap,mix}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,sky}=pal;
  const {round,floor,max,min,abs,cos,PI}=Math;
  const animation=['Aseprite · Animating sprites','https://aseprite.org/docs/animation/'];
  const timing=['Godot · SpriteFrames playback and timing','https://docs.godotengine.org/en/stable/classes/class_spriteframes.html'];
  const tags=['Aseprite · Direction of an animation tag','https://aseprite.org/docs/tags/'];
  const onion=['Aseprite · Onion skinning','https://aseprite.org/docs/onion-skinning/'];
  const links=['Aseprite · Linked cels','https://www.aseprite.org/docs/linked-cels/'];
  const continuous=['Aseprite · Continuous layers','https://www.aseprite.org/docs/continuous-layers'];
  const small=['Pedro Medeiros · Less than one pixel of movement','https://www.patreon.com/saint11/posts/1-pixel-movement-7652033?l=en-GB'];
  const pose=['Pedro Medeiros · Planning frame positions and holds','https://saint11.art/pixel_art_articles/article3/'];
  const height='Lift height/5 11/ px';
  function wave(index,height){
    const j=wrap(index,8),n=4-abs(4-j);
    return crab({phase:j,lift:round(n*height/4),reach:round(-3+4*n/4),blink:j===2,bob:j===2||j===6?-1:0});
  }
  function schedule(mode,factor){
    return Array.from({length:8},(_,i)=>(mode===0?3:i===(mode===1?4:0)?10:2)*factor);
  }
  function tag(mode){
    return mode===0?[0,1,2,3,4]:mode===1?[4,3,2,1,0]:[0,1,2,3,4,3,2,1];
  }
  function timingPanel(order,weights,tick,height){
    const total=weights.reduce((a,b)=>a+b,0);
    tick=wrap(tick,total);
    const at=i=>weights.slice(0,i).reduce((a,b)=>a+b,0);
    const slot=order.findIndex((f,i)=>tick<at(i+1));
    const active=order[slot];
    return {image:wave(active,height),back:'#f9e1b5',measure:'Drawing '+(active+1)+' · held '+weights[slot]+' ticks',readout:total+' ticks per loop',
      side({word,box,ink,teal,rust}){
        word('Playback order',481,96,18,ink,650);
        const dx=188/order.length;
        order.forEach((v,i)=>{
          const y=216-v*20;
          box(483+i*dx,y,dx-3,26,i===slot?rust:teal,3);
          word(v+1,483+(i+.5)*dx-1,y+18,15,'#fff',700,'center');
        });
        word('Time per drawing',481,284,16,ink,650);
        order.forEach((j,i)=>box(483+at(i)*188/total,301,weights[i]*188/total-1,27,i===slot?rust:teal,1));
        box(483+tick*188/total,296,2,37,ink);
        word('24 ticks per second',481,363,15,teal,550);
      }};
  }
  study({
    group:'Frame holds',question:'How can I give one sprite drawing more weight without drawing extra frames?',start:'peak-hold',
    controls:[height,'Time multiplier/1 3/×/One loop takes this many seconds.'],defaults:[10,2],
    heading:'Spend the same playback time on different poses',links:[timing,animation,pose],
    evidence:'Each displayed pose is a cel in this single-layer exercise. Its exposure is the number of ticks for which that drawing stays visible. Eight drawings share a 24-tick budget per second of duration. An equal split gives three ticks each. A long hold assigns ten to one pose and two to every other pose before multiplying by the chosen duration.',
    experiment:'Set the multiplier to one. Step through the raised-claw pose and count the ticks until its neighbor appears. Compare the long hold at the top and the long hold before the motion starts.',
    rows:[
      ['equal-exposure','Equal exposure','Giving each drawing equal time makes the spacing between successive poses the main cue to speed.','An important pose can pass too quickly to recognize even when the average rate looks smooth.','Compare the equal widths in the lower strip.','Assign equal dwell time to the existing cels. Preserve the loop duration. Verify each drawing lasts the same number of playback ticks.'],
      ['peak-hold','Peak hold','Spending extra ticks on the raised claw gives the gesture time to register without adding another image.','At a fixed duration this removes time from the approach and return. They can look rushed.','Watch drawing five, then compare the narrower blocks beside it.','Lengthen the most legible peak pose. Preserve the drawing count and loop duration. Check both the peak dwell and the accelerated return.'],
      ['ready-hold','Ready hold','Holding the starting pose gives the eye a quiet beat before the motion. The gesture then arrives in a short burst.','A visible pause on the first frame can feel like input lag if the action should start immediately.','Compare the long first block with the shorter lift.','Lengthen the resting cel before a decorative gesture. Preserve the overall cycle. Verify that responsive actions remain free to interrupt the hold.']
    ],
    clock:v=>v[2]*24,
    build(m,h,f,t){return timingPanel([0,1,2,3,4,5,6,7],schedule(m,f),t,h)}
  });
  study({
    group:'Animation direction',question:'Why does my short sprite loop jump when it restarts?',start:'ping-pong',
    controls:[height,'Hold/2 9/ ticks'],defaults:[10,4],
    heading:'Read an ordered range in either direction',links:[tags,timing],
    evidence:'A tag identifies a frame range. Aseprite documents forward, reverse and ping-pong directions. This model follows Godot’s endpoint convention for ping-pong. A turnaround plays each end drawing once. Five source drawings then occupy eight time slots rather than five.',
    experiment:'Scrub to the final tick, then press Step. Compare the jump from the final drawing to the first in each mode. Watch the top row to see which drawings repeat.',
    rows:[
      ['forward-tag','Forward tag','Reading the cels in increasing order plays the original lift. Restarting jumps directly from the high pose back to rest.','A linear range does not include the return motion unless the artist drew it.','Look at the claw as drawing five wraps to drawing one.','Play the chosen range in source order. Keep the same per-frame timing. Step across the wrap and check whether the end intentionally cuts to the start.'],
      ['reverse-tag','Reverse tag','Reading the cels backward turns the same sequence of shapes into a lowering gesture.','Impacts, blinks and directional effects can look wrong in reverse. Review them separately.','Check which pose is visible at tick zero.','Reverse the playback order without mirroring the pixels. Preserve each drawing and its dwell. Check the first and last cels and any directional effects.'],
      ['ping-pong','Ping-pong loop','Playing the interior frames backward after the peak supplies a return path without another set of drawings.','A return with identical spacing feels symmetrical. Falling and lifting often need different timing.','Read the numbers on either side of the peak and verify each endpoint appears once.','Ping-pong the frame range without doubling either endpoint. Preserve the cel artwork. Verify that five source drawings occupy eight playback slots.']
    ],
    clock:v=>tag(v[0]).length*v[2],
    build(m,h,f,t){const order=tag(m);return timingPanel(order,order.map(()=>f),t,h)}
  });
  study({
    group:'Onion skins',question:'How can I check the spacing of a sprite pose against its neighbors?',
    controls:['Current drawing/1 8','Distance/1 3/ frames','Ghost opacity/15 75 5/%'],defaults:[3,2,45],
    heading:'Compare the moving edge with the planted body',links:[onion,pose],
    evidence:'An onion skin places other drawings behind the active drawing. Aseprite allows a separate tint for each direction. Here coral marks the earlier pose and blue marks the later one. The cycle wraps at its ends. The source raster includes the colored teaching ghosts. Remove them when shipping an animation.',
    experiment:'Use a distance of one and change Current drawing from one to eight. Check the claw tips against both neighbors. Then increase Distance to see the larger movement path.',
    rows:[
      ['previous-skin','Previous onion skin','A tinted earlier pose reveals what the active drawing has moved away from.','A fully covered ghost disappears even if the hidden interior changed. Inspect the cels separately when needed.','Find the coral marks that extend beyond the current pose.','Overlay a tinted earlier drawing behind the active cel. Preserve the active pixels. Check planted feet and spacing, then hide the guide for export.'],
      ['next-skin','Next onion skin','Showing a later pose makes it easier to place a shape on the way to its next position.','The future drawing may belong to another loop or tag. Check the selected range first.','Find the blue area ahead of the raised claw.','Overlay the next cel with a distinct tint. Keep the current drawing unchanged. Check the approach to the next position and disable guides before exporting.'],
      ['two-skins','Two-sided onion skin','Different colors separate incoming and outgoing spacing around one drawing.','At reversals both neighbors can occupy almost the same area. Reduce opacity or inspect one side at a time.','Check the gap between coral and blue along the right edge.','Show the preceding and following poses with separate tints. Preserve the active drawing. Check for sudden jumps in spacing and exclude guides from the final animation.']
    ],
    build(mode,d,step,alpha){
      const image=new Raster(42,32,cream);
      const ghost=(n,col)=>wave(n,11).each((x,y,c)=>{if(c)image.put(x,y,mix(image.get(x,y),col,alpha/100))});
      if(mode!==1)ghost(d-1-step,rust);
      if(mode!==0)ghost(d-1+step,'#286da5');
      image.paste(wave(d-1,11));
      return {image,back:cream,measure:'Drawing '+d+' of 8',readout:['Previous','Next','Previous + next'][mode],detail:'Ghosts in source PNG'};
    }
  });
  study({
    group:'Tiny motion',question:'How can I suggest a movement smaller than one pixel?',start:'subpixel-art',
    controls:['Pulse length/16 64 4/ ticks','Bright width/2 7/ px'],defaults:[36,4],links:[small,pose],
    heading:'Give the eye an intermediate position',
    evidence:'Pedro Medeiros describes the illusion of subpixel movement on a grid. The lantern here never moves a cell to fractional coordinates. Compare one hard jump with a stagger across rows and a five-level color transfer. The latter uses hand-limited colors on the two outside columns. The rest of the beam does not move.',
    experiment:'Select a long pulse and advance one tick at a time. Inspect the first and last bright columns. Compare shape changes with color changes. Decide which treatment keeps the small lamp credible.',
    rows:[
      ['whole-step','Whole-pixel jump','Moving every row at once produces a perfectly sharp jump of exactly one cell.','A single cell can be a large fraction of a small feature, so a subtle glint may appear to blink.','Follow the two vertical sides of the gold light.','Translate the highlight one whole pixel on the source grid. Preserve width, palette and anchor. Check whether the jump is too large at the intended scale.'],
      ['row-shift','Staggered rows','Moving one row at a time spreads the same one-pixel change over several ticks without adding new colors.','Partially shifted rows bend the outline. That can look like deformation on a rigid object.','Look for the short stair-step inside the lamp.','Move the feature by one cell in staggered row groups. Preserve its pixel count. Check that the intermediate outline still suits the material.'],
      ['subpixel-art','Subpixel color shift','Darkening the trailing column while brightening the leading one suggests a gradual shift without adding a smaller pixel grid.','The transition needs enough intermediate colors. Too few can make the edge blink.','Compare the two edge columns in Inspect pixels.','Transfer a highlight across one pixel using intermediate edge colors. Preserve its core and the grid. Check for brightness jumps and count the extra shades.','sub-pixel animation']
    ],
    clock:v=>v[1],
    build(mode,n,w,t){
      const value=(1+Math.sin(2*PI*t/n))/2,x=floor((27-w)/2),image=new Raster(28,27);
      image.box(12,1,4,5,ink).box(10,2,8,2,ink).box(11,3,6,3,sand);
      image.box(5,6,18,17,ink).box(6,7,16,15,plum).box(7,8,14,13,rust);
      image.box(4,5,20,3,ink).box(4,4,20,2,water).box(5,4,11,1,surf);
      image.box(3,22,22,3,ink).box(4,22,20,1,water).box(6,25,3,1,ink).box(19,25,3,1,ink);
      image.box(8,9,12,10,deep).box(8,19,12,1,coral);
      for(let j=0;j<8;j++){
        const f=mode===0?round(value):mode===1?+(j<round(8*value)):round(4*value)/4;
        image.box(x+1,10+j,w-1,1,sun).put(x,10+j,mix(deep,sun,1-f)).put(x+w,10+j,mix(deep,sun,f));
      }
      return {image,measure:'Requested shift · '+value.toFixed(2)+' px',readout:w+' px beam',back:cream,detail:'One pixel of travel'};
    }
  });
  function celGrid(m,slot,color){
    const image=new Raster(88,68),mask=[];
    const stamp=[gold,coral,surf][color];
    for(let i=0;i<4;i++){
      const changed=m===2||i===slot||m===1&&i%2===slot%2;
      if(changed)mask.push(i);
      const x=(i%2)*44,y=floor(i/2)*34;
      image.paste(wave(i,10),x+1,y+1);
      const c=changed?stamp:slate;
      image.box(x+34,y+4,3,7,c).box(x+32,y+6,7,3,c).put(x+35,y+7,cream);
    }
    return {image,mask};
  }
  study({
    group:'Cel links',question:'Why did drawing on one frame change the others too?',
    controls:['Edited drawing/1 4','Star color/Yellow,Red,Teal'],defaults:[2,0],
    heading:'Share a drawing while its neighbors animate',links:[links,continuous,animation],
    evidence:'A cel occupies one frame on a layer. Linked cels in Aseprite share both image data and the drawing position. The star on its own layer can be independent, linked in alternating pairs, or linked throughout the loop. The courier uses a separate layer and keeps a different pose in each frame.',
    experiment:'The outlined panel is the edited frame. Color the star in drawing two and then in three. Compare which other stars change while the claws keep their own poses.',
    rows:[
      ['unlinked-cels','Independent cels','Separate copies let one frame change without altering the others, even if they started with identical art.','A repeated background correction has to be made in every independent copy.','Check the three dim stars outside the edited panel.','Unlink the target cel before editing its pixels. Preserve the neighboring drawings. Verify that only the chosen frame changes.'],
      ['linked-pair','Alternating cel links','Reusing two star drawings across alternating frames lets one edit update a repeating two-phase pattern.','Updating just one occurrence requires unlinking it first. Editing a shared source affects the whole link group.','Find the other star that lights up in the same column.','Link every other occurrence of the detail in a separate layer. Preserve the individual action cels. Verify one change propagates only to its alternating group.'],
      ['continuous-layer','Continuous layer links','Linking the star throughout the loop turns a repeated correction into one edit while other layers remain animated.','Do not link a feature that needs separate positions or pixels on each frame.','Check the same star in all four drawings while the courier changes.','Use linked cels for the stationary layer throughout the loop. Preserve each moving sprite pose. Verify a single edit updates every intended occurrence.']
    ],
    build(m,i,c){
      const {image,mask}=celGrid(m,i-1,c);
      const x=(i-1)%2*44,y=floor((i-1)/2)*34;
      return {image,wide:true,back:'#e8e4d6',measure:'Edited drawing · '+i,readout:mask.length+' of 4 stars changed',
        overlay({box},a,b,s){box(a+x*s,b+y*s,44*s,34*s,null,0,deep,2)}};
    }
  });
  Object.assign(p,{schedule,tag,wave,celGrid});
})();
