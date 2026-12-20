// The SVG export and the canvas consume the same path descriptions.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,red,mint,blue,glow,art,rect,circle,raster,icon,seal,card,guides,pane,bracket,mark,zoom,lineUp,rnd,center}=window.iconForms;
  const painting=['W3C · SVG fills and strokes','https://www.w3.org/TR/SVG2/painting.html'];
  const coords=['W3C · SVG coordinates and sizing','https://www.w3.org/TR/SVG2/coords.html'];
  const stroke=['MDN · Canvas line styles','https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Applying_styles_and_colors'];
  function point(k,x,y){k.oval(x,y,4.1,4.1,glow,red,1.8)}
  function pair(k,m){
    card(k);m.sample.draw(k.c,43,79,288);
    card(k,366,60,330,326);
    center(k,'Raster at 20 px',531,101,297,19);
    zoom(k,raster(m.sample,20),416,123,230);
  }
  g.board({
    group:'Stroke endings',question:'Why do two separated lines touch after I round their ends?',
    selector:'Line cap',controls:['Stroke width/1 4 0.25/ units','Gap between paths/1 8 0.5/ units'],defaults:[3,3.5],
    links:[painting,stroke],
    heading:'The painted edge can extend beyond the endpoint',
    evidence:'SVG defines a butt cap at the endpoint. Square and round caps extend half the stroke width along the path. Two facing caps therefore consume one full stroke width together. The reported gap is measured along their common axis. Rounded ends leave more space above and below that axis.',
    experiment:'Set the gap to 3 and the stroke to 3. Pin butt caps and switch to round. The two round centers meet. Lower the width by half a unit to reopen the slit.',
    rows:[
      ['butt-cap','Butt cap','A flat, flush end stops at the last path coordinate. The requested gap stays open.','A tiny slit can still fade from view after downsampling.','The gold endpoints sit on the two facing edges.','Use butt caps on the broken rule. Preserve the stroke width and coordinates. Verify the painted gap equals the path gap.','Measure the edge-to-edge opening on the line axis and inspect the smallest raster.'],
      ['square-cap','Square cap','Extending each flat end by half the stroke width makes a longer bar from the same path.','The added rectangles can bridge a gap or extend past the live area.','Look at the rectangles extending beyond the endpoint dots.','Use square caps on the same stems. Compensate for their reach if required. Verify the outer bounds and middle gap.','Add the two cap extensions and compare this total with the lost clearance.'],
      ['round-cap','Round cap','The semicircle at each endpoint softens the transition and reduces the open distance between facing tips.','A round gap can look open above and below even after the centers touch.','Follow the red reference line through the tips.','Round the line endings. Preserve visible length by shortening paths if needed. Verify the smallest opening after rasterization.','Test below, at and above a path gap equal to the stroke width. Inspect center contact and the corners separately.']
    ],
    model(m,w,gap){
      const a=12-gap/2,b=12+gap/2,free=gap-(m?w:0);
      const sample=art().line('M3 6H21M3 12H'+a+'M'+b+' 12H21M3 18H21',w,ink,{cap:['butt','square','round'][m]});
      return {sample,name:'Gapped menu',a,b,label:'Gold dots · endpoints',note:(free<0?'Overlap ':'Open distance ')+rnd(Math.abs(free))+' units',value:'Path gap '+gap};
    },
    draw(k,m){
      card(k,24,64,672,193);
      k.c.save();k.c.beginPath();k.c.rect(24,64,672,193);k.c.clip();
      m.sample.draw(k.c,0,-200,720);k.c.restore();
      k.line([[42,160],[678,160]],red,1.3);
      point(k,m.a*30,160);point(k,m.b*30,160);
      bracket(k,m.a*30,m.b*30,85,'Path gap');
      card(k,24,269,672,114);
      m.sample.draw(k.c,105,279,94);
      k.word('Three bars on one grid',245,317,20,ink,650);
      k.word('Only the middle path is split.',245,346,17,sea);
    }
  });

  g.board({
    group:'Stroke corners',question:'What causes the spike on the tip of a chevron?',start:'miter-join',
    selector:'Line join',controls:['Apex angle/28 110 2/°','Stroke width/1 3.5 0.25/ units','Miter limit/1 6 0.25/×'],defaults:[40,3,4],
    disabled:mode=>mode?{3:'Only a miter join checks the limit.'}:{},
    links:[painting,stroke],
    heading:'Compare the miter ratio with the limit',
    evidence:'The miter ratio for two straight segments is one divided by the sine of half their interior angle. In SVG a miter switches to a bevel when this ratio exceeds the miter limit. Doubling the width doubles the length of the spike without changing that ratio. The dashed lines show the underlying segments.',
    experiment:'Set 40° and a limit of 3. Reduce the limit to 2.75 without touching the angle. Watch the upper tip flatten as the threshold is crossed.',
    rows:[
      ['miter-join','Miter join and limit','A miter continues the outer edges to their intersection. The smaller the angle, the farther that point reaches.','An acute point can clip against the artboard. Below the required limit this join becomes a bevel.','Use the ratio below the chevron to predict when the point disappears.','Use a miter join on the chevron. Preserve its path. Compare the miter ratio with the limit and check for clipping.','Test angles on each side of the miter threshold. Inspect the rasterized extreme tip.'],
      ['bevel-join','Bevel join','Joining the two outside corners with a straight segment cuts off the spike.','The flat end can change a directional arrow into a blunt bar at small sizes.','Zoom in on the straight edge across the tip.','Bevel the sharp corner. Preserve the apex coordinate and stem widths. Verify the new outside edge fits the box.','Compare extreme angles with a mitered copy. Check that the cut remains flat when the angle changes.'],
      ['round-join','Round join','An arc centered on the path vertex connects the outside edges. Its radius follows the stroke thickness.','Thick joins can soften the point that distinguishes an arrow from an arch.','Compare the curve over the gold marker with the hard bevel.','Use a round join at the vertex. Keep the end caps unchanged. Check the tip radius against half the stroke width.','Inspect a magnified corner and the icon at its minimum display size. Verify caps and joins independently.']
    ],
    model(m,degrees,width,limit){
      const half=degrees*Math.PI/360;
      const ratio=1/Math.sin(half),length=Math.min(11/Math.cos(half),9/Math.sin(half));
      const x=length*Math.sin(half),y=9+length*Math.cos(half);
      const path='M'+(12-x)+' '+y+'L12 9L'+(12+x)+' '+y;
      const sample=art().line(path,width,ink,{join:['miter','bevel','round'][m],cap:'butt',limit});
      return {sample,name:'Chevron',label:'Source path in gold',note:['Miter '+(ratio>limit?'falls back to bevel':'retained'),'Beveled edge','Rounded arc'][m],
        value:'Miter ratio '+rnd(ratio,3)+'×',x,y};
    },
    draw(k,m){
      pair(k,m);k.c.save();k.c.setLineDash([6,3]);
      k.line([[187-12*m.x,79+m.y*12],[187,187],[187+12*m.x,79+m.y*12]],glow,1.65);k.c.restore();
      point(k,187,187);
    }
  });

  g.board({
    group:'Path closure',question:'Why does one corner of my outlined diamond have a notch?',
    selector:'Path ending',controls:['Band width/1 4 0.25/ units','Side reach/5 10 0.5/ units'],defaults:[3,8],
    links:[['W3C · SVG paths and the closepath command','https://www.w3.org/TR/SVG2/paths.html'],painting],
    heading:'Returning to the first point and closing a path',
    evidence:'The SVG closepath command connects the final and initial segments using the line join. A final line to the first point still leaves an open subpath with two caps. Here both use the same coordinates. A butt-cap seam exposes the missing wedge, while round caps disguise the seam without creating a miter.',
    experiment:'Inspect the top vertex. Compare a final line with a closed path at a band width of 4. Reduce Side reach and check whether the point stays inside the box.',
    rows:[
      ['return-line','Coincident endpoints','The last segment returns to the start, but the two exposed ends still receive individual caps.','A seam can remain visible where the other corners have continuous joins.','Look for a V cut out of the top point.','Return to the first point with a final line segment. Preserve the coordinates. Compare its two butt caps with a true closed path.','Inspect the final SVG command and compare the first vertex to the opposite one.'],
      ['cap-seam','Rounded endpoint seam','Two rounded ends overlap at the start point and visually cover the notch.','A round seam can still differ from the other three sharp corners.','Compare the tip radius above and below the same shape.','Use rounded termini on an open diamond. Keep the rest mitered. Verify the intended softness occurs only at the seam.','Confirm that the path is open and both cap centers occupy one point.'],
      ['close-path','Closed SVG path','Closing the path with Z makes its first corner use the same join as the rest.','A closed contour still needs a suitable miter limit and enough room for the tip.','All four corners now come to a point.','Close the outline with a path command. Keep the corner positions. Compare all four joins and inspect the exported SVG.','Confirm the path ends in Z and verify there are no doubled edges or endpoint gaps.']
    ],
    model(m,w,x){
      const path='M12 5L'+(12+x)+' 12L12 19L'+(12-x)+' 12'+(m===2?'Z':'L12 5');
      const sample=art().line(path,w,ink,{join:'miter',cap:m===1?'round':'butt'});
      return {sample,name:'Diamond outline',label:'First vertex at the top',note:m===2?'Closed contour':'Open contour',value:m===2?'Ends in Z':'Ends in L12 5'};
    },
    draw(k,m){
      card(k);m.sample.draw(k.c,43,79,288);
      card(k,366,60,330,326);k.c.save();k.c.clip();
      m.sample.draw(k.c,51,13,960);k.c.restore();
      point(k,531,213);center(k,'First point',531,108);
    }
  });

  g.board({
    group:'Compound fills',question:'Why did the holes disappear when I merged SVG paths?',start:'even-odd',
    selector:'Interior test',controls:['Disc radius/4.5 6.5 0.25/ units','Base half-span/2 5 0.25/ units'],defaults:[5.5,4],
    links:[painting,['MDN · SVG fill rule examples','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/fill-rule']],
    heading:'Count crossings or sum directions',
    evidence:'All three circles sit inside one compound path. The nonzero rule counts crossings with a sign, while even-odd tests the parity of the crossings. Reversing the top disc cancels its double overlaps under nonzero. Its two same-direction neighbors still fill their shared area. The triple overlap remains filled in all three examples.',
    experiment:'Pin the reversed top disc and switch to even-odd. Look below the central island where only the two lower circles cross. Enlarge the radius to grow the overlap.',
    rows:[
      ['nonzero','Nonzero winding','Three paths travel in the same direction. Contributions in an overlap add, keeping that region filled.','An inner contour with matching direction cannot punch a hole under this rule.','All overlapping regions remain dark.','Use nonzero fill on the combined silhouette. Keep all outlines in the same direction. Verify that overlaps stay solid.','Inspect the compound path in a viewer that honors winding. Test the double and triple intersections.'],
      ['reverse-winding','Reversed subpath','Running one disc in the opposite direction cancels the winding where it overlaps exactly one neighbor.','It has no effect on a separate path painted afterward. All contours must participate in one fill.','Only the top pair of lenses opens up.','Reverse the intended counter inside a compound path. Keep the nonzero rule. Verify that only the intended regions open.','Trace the orientations of each subpath and inspect the interior against both light and dark surfaces.'],
      ['even-odd','Even-odd fill','Each crossing toggles the fill. Two layers open a hole and a third restores the island regardless of path direction.','The wrong rule can punch holes in parts intended to merge. Verify it survives export.','Look for three open lenses surrounding the central island.','Apply even-odd to one compound path. Preserve the contours. Check that double overlaps clear and triple overlaps fill.','Compare the export against a patterned backing so a white patch cannot pass as a transparent hole.']
    ],
    model(m,r,x){
      const discs=[[12,8],[12-x,15],[12+x,15]];
      const sample=art().fill(discs.map(([cx,cy],i)=>circle(cx,cy,r,i===0&&m===1)).join(''),ink,{rule:m===2?'evenodd':'nonzero'});
      return {sample,discs,name:'Three-disc mark',label:'One compound path',note:m===1?'Upper contour reversed':'Same direction',
        value:m===2?'Even-odd':'Nonzero'};
    },
    draw(k,m,mode,r){
      card(k);guides(k,43,79,288);m.sample.draw(k.c,43,79,288);
      card(k,366,60,330,326);
      center(k,'Winding directions',531,101,297,19);
      m.discs.forEach(([x,y],i)=>{
        const rev=i===0&&mode===1,color=rev?red:sea;
        x=411+x*10;y=118+y*10;
        k.oval(x,y,r*10,r*10,null,color,2);
        const at=i===0?y-r*10:y+r*10,dir=(rev?-1:1)*(i===0?1:-1);
        k.line([[x-7*dir,at-6],[x+2*dir,at],[x-7*dir,at+6]],color,2.5);
        center(k,rev?'−1':'+1',x,i?y+21:y-12,54,18,color);
      });
      center(k,'Signs show path direction',531,364,270,16);
    }
  });

  g.board({
    group:'Repeating strokes',question:'Why is the last gap in a dashed status ring too short?',
    selector:'Ring construction',controls:['Nominal repeat/3 11 0.25/ units','Paint per repeat/20 80 5/%','Radius/6 10 0.5/ units'],defaults:[6,55,9],
    links:[painting,['MDN · Dash lengths','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dasharray'],
        ['MDN · Dash offset','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset']],
    heading:'The circumference must contain a whole number of repeats',
    evidence:'A dash array alternates ink and space along the centerline. A dash offset shifts the pattern without changing its period. In the fitted version the repeat length equals circumference divided by the nearest positive whole count. Tiny differences at closure can remain because curves are approximated when rendered.',
    experiment:'Set the radius to 9 and the repeat to 6. Compare the left seam with and without a phase shift. Fit the repeat and check spacing all the way around.',
    rows:[
      ['dash-array','Dash array','Repeating a dash and a gap follows the path even as it curves. A leftover fraction can disturb the seam.','Equal units along the path can look uneven on very tight bends.','Check the leftmost dash where the ring begins.','Set an explicit dash and gap on the status ring. Preserve the radius. Check the closing seam.','Add one dash length to one gap and compare the circumference with a whole number of periods.'],
      ['dash-offset','Dash phase','An offset changes which part of the pattern lands on the start of the path.','Moving the seam cannot remove a mismatch between period and circumference.','The broken interval moves relative to the gold index.','Shift the ring’s dash phase. Keep the dash length and gap fixed. Inspect where the seam falls relative to the adjacent symbol.','Verify the pattern period is unchanged at a second radius and compare the new seam.'],
      ['fit-repeat','Fitted repeat','A whole number of cycles closes the loop with one consistent gap length.','Changing radius can change the chosen segment count in a sudden step.','Count the complete dashes. Compare the left gap with its neighbors.','Fit an integer number of cycles around the ring. Preserve the painted fraction. Verify a continuous cadence at the seam.','Divide the centerline circumference by the actual repeat. Check it is integral and inspect the closure at native size.']
    ],
    model(m,step,p,r){
      const length=2*Math.PI*r,period=m===2?length/Math.round(length/step):step;
      const sample=art().line(circle(12,12,r),2.3,ink,{cap:'butt',dash:[period*p/100,period*(1-p/100)],phase:m===1?step*.5:0});
      return {sample,name:'Segmented ring',label:'Gold index · start',note:'Period '+rnd(period)+' units',value:rnd(length/period)+' repeats'};
    },
    draw(k,m,mode,step,p,r){
      pair(k,m);
      k.line([[39,223],[187-r*12-18,223]],glow,3);
      point(k,187-r*12,223);
    }
  });

  g.board({
    group:'SVG viewport',question:'Why does my square emblem get stretched in a wide slot?',start:'viewbox-meet',
    selector:'Viewport fit',controls:['Slot width/28 54/ units','Slot height/15 27/ units','Anchor/Left,Center,Right'],defaults:[40,22,1],
    disabled:mode=>mode===2?{3:'Independent scaling removes spare horizontal space.'}:mode===1?{3:'All cropping is vertical in this wide slot.'}:{},
    links:[coords,['MDN · SVG preserveAspectRatio','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/preserveAspectRatio']],
    heading:'Choose the part that may change',
    evidence:'For a square viewBox, meet takes the smaller scale, slice takes the larger, and none scales axes independently. The simulation assumes a clipped viewport. The SVG sample bakes this mapping into its geometry at the selected slot dimensions. A reusable responsive source should keep the square viewBox and set preserveAspectRatio on the destination.',
    experiment:'Set the slot to 48 by 18. Pin meet, compare slice, then none. Inspect the top of the sun and the arc of its sides.',
    rows:[
      ['viewbox-meet','Fit inside with meet','Uniform scaling keeps the full square visible. A wide destination leaves spare room at the sides.','Visible margins inside the source and viewport can add up to a tiny mark.','Change Anchor and check which side gets the empty space.','Fit the square source with xMidYMid meet. Preserve the mark’s aspect ratio. Check the side margins in the widest slot.','Test both wide and tall destinations. Confirm the whole viewBox fits without unequal scaling.'],
      ['viewbox-slice','Cover with slice','Uniform scaling fills the viewport. In this wide slot, excess artwork is cropped from the top and bottom.','Clipping can remove the feature that identifies the logo.','Watch the upper sun and lower wave disappear.','Use xMidYMid slice with an explicit clip. Preserve the original ratio. Check whether the defining contour survives.','Test the narrowest and widest slot. Verify that all required artwork stays inside the clipping boundary.'],
      ['viewbox-none','Independent axis scaling','Fitting both axes separately consumes the full slot. Circles become ovals as the destination changes shape.','Useful for a stretchable divider, this distorts a logo or pictogram.','Compare the stretched bird with the original square mark below it.','Use preserveAspectRatio none on a stretchable motif. Keep the slot size fixed. Check that no symbol requiring a fixed ratio is stretched.','Compare the output’s horizontal and vertical scale factors and review each required shape.']
    ],
    model(m,w,h,anchor){
      const d=m===0?h:w,width=d,height=m===2?h:d;
      const sample=art(w,h).add(seal(),(w-width)*(m===0?anchor/2:.5),(h-height)/2,width,height);
      return {sample,name:'Viewport study',label:w+' × '+h+' slot',note:'Horizontal scale '+rnd(width/24)+'×',value:'Vertical '+rnd(height/24)+'×'};
    },
    draw(k,m,mode,w,h){
      const x=360-w*5.7,y=217-h*5.7;
      card(k,20,57,680,320,'#e1ebe7');k.box(x,y,w*11.4,h*11.4,'#fff');
      m.sample.draw(k.c,x,y,w*11.4,h*11.4);
      k.box(x,y,w*11.4,h*11.4,null,0,ink,1.5);
      center(k,'Source',69,395,76,15);seal().draw(k.c,109,376,27);
    }
  });
})();
