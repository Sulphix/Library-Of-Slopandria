// Original textile diagrams. All distances are illustrative, not cutting patterns.
(() => {
  const g=window.guide;
  g.warpAbove=(mode,x,y)=>mode===0?(x+y)%2===0:mode===1?(x-y+40)%4<2:(x-2*y+80)%5!==0;
  g.series({
    group:'Woven structures',question:'What makes denim form diagonal ridges?',start:'twill',
    controls:['Thread pitch/12 34/ px','Yarn width/48 100 2/%'],defaults:[22,88],
    links:[['GW Museum · Textile structure','https://museum.gwu.edu/structure'],
      ['National Park Service · Weaving patterns','https://www.nps.gov/articles/000/weaving-patterns.htm']],
    heading:'Follow a single yarn across the cloth',
    evidence:'The vertical warp and horizontal weft cross at every grid point. A float is the length a yarn travels over its neighbors before dipping under. These diagrams use a one-over-one plain weave, a balanced two-over-two twill and a five-end warp satin with a step of two. Real sheen depends on fiber and finish too.',
    experiment:'Set the same thread pitch in each swatch. Follow one teal column, count its uninterrupted crossings and compare where the next column binds.',
    rows:[
      ['plain-weave','Plain weave','Each yarn takes turns going over and under. Adjacent rows reverse the order to make a checkerboard.','Equal thread sizes are a choice here. Uneven yarns can turn that check into a rib.','Follow one teal thread and count the amber interruptions.','Use a one-over-one weave for the cloth close-up. Keep thread colors and scale fixed. Verify that every neighboring crossing reverses.'],
      ['twill','Twill weave','Shifting the same over-under pattern by one yarn on each row creates a diagonal rib.','Rotating a printed stripe cannot reproduce the actual crossings. Different twill ratios change the face.','Follow the stair-step edge between teal and amber pairs.','Render a two-over-two twill. Preserve thread spacing and shift each row by one. Check that the diagonal comes from the interlacing.','denim diagonal weave'],
      ['satin','Satin weave','Long surface floats and scattered binding points expose more of one yarn system.','The swatch models thread order. It cannot predict shine or how easily the floats snag.','Find the isolated amber crossings among the long teal floats.','Create a five-end warp satin on the same panel. Preserve yarn diameter and check four exposed crossings between bindings.']
    ],
    render(k,s,[m,p,fill]){
      const {head,foot,box,line,c,word,ink,teal,rust,gradient}=k;
      head(s.title,'Enlarged weave');
      box(31,65,400,310,ink,9);c.save();c.clip();
      const w=p*fill/100;
      for(let y=0;y<310/p;y++)for(let x=0;x<400/p;x++){
        const X=31+(x+.5)*p,Y=65+(y+.5)*p;
        const warp=()=>box(X-w/2,Y-p/2,w,p+.3,gradient(X-w/2,Y,X+w/2,Y,'#16424b','#64bfac','#2d897c','#173945'));
        const weft=()=>box(X-p/2,Y-w/2,p+.3,w,gradient(X,Y-w/2,X,Y+w/2,'#633f2b','#ffdd93','#d89654','#684327'));
        if(g.warpAbove(m,x,y)){weft();warp()}else{warp();weft()}
      }
      c.restore();
      const n=[2,4,5][m],d=156/n;
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)box(496+x*d,104+y*d,d-2,d-2,g.warpAbove(m,x,y)?teal:'#d7964a',2);
      word('One repeat',492,89,18,ink,650);
      line([[502,281],[502,306]],teal,6);word('Warp above',527,299,17,teal);
      line([[490,330],[514,330]],'#d7964a',6);word('Weft above',527,336,17,rust);
      foot('Repeat  '+n+' × '+n+' threads','Warp float  '+[1,2,4][m]+' crossings');
    }
  });
  const standards=['NMSU · Construction standards','https://pubs.nmsu.edu/_c/C214/index.html'];
  g.series({
    group:'Collar shapes',question:'Why does one collar frame the face while another lies on the shoulders?',
    controls:['Collar depth/26 74/ px','Neck width/84 140/ px','Opening/2 50/ px'],defaults:[54,108,20],
    links:[['NMSU · Collar construction','https://pubs.nmsu.edu/_c/C223/index.html'],standards],
    heading:'Read the collar from the neckline out',
    evidence:'A stand rises from the neckline. The fall is the part that folds over. A flat collar follows the garment near the shoulder. The drawings exaggerate these paths in profile. Interfacing, shaping and the turn of the cloth change a sewn result.',
    experiment:'Match depth, opening and neck width. Switch profiles and trace the gold line from the seam outward. Check which edge rises above the neckline.',
    rows:[
      ['flat-collar','Flat collar','A collar that lies against the shoulder widens the outline around the neck.','A small change to the neckline pattern or fabric stiffness can make the edge lift.','Follow the lower curve toward the shoulder.','Add a flat rounded collar to the coat. Keep neck width and coat silhouette. Check that the outer edge lies over the shoulders.'],
      ['roll-collar','Roll collar','A raised section turns back on itself, leaving a fold and a visible fall.','A painted stripe misses the depth and underside of the fold in profile.','Locate the turn at the top of the gold line.','Shape a turned collar with a visible roll and two front points. Preserve the opening. Check the folded section from the side.'],
      ['stand-collar','Stand collar','A band rising beside the neck adds height without extending over the shoulders.','A tall stand can hide the jaw or intersect it when the head turns.','Compare the top edge with the neckline seam.','Give the jacket a standing band with a small front gap. Preserve shoulder width. Check jaw clearance in front and profile poses.']
    ],
    render(k,s,[m,d,width,gap]){
      const {c,head,foot,word,line,box,path,ink,teal,gold}=k,n=width/2;
      head(s.title,'Front and edge profile');
      c.save();c.translate(226,220);
      box(-n,-135,width,173,'#d7ad8b',10,ink,2);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        path(`M0 56 Q${n} 42 ${n} 0 L167 38 L190 155 H0Z`,teal,ink,2);
        const a=gap/2;
        const shape=[
          `M${n} 0 Q${n} 42 ${a} 54 Q${a} ${60+d*1.35} ${n+d} ${d*.38}Z`,
          `M${n} -36 L${a} 16 L${a+41} ${32+d} L${n+d*.74} 16Z`,
          `M${n} 0 Q${n} 37 ${a} 48 v-${d} Q${n} ${37-d} ${n} -${d}Z`
        ];
        path(shape[m],'#ecbe74',ink,2);
        if(m===1)line([[n,-36],[a,16],[a+14,42]],'#9a5930',4);
        c.restore();
      }
      c.restore();
      box(475,82,210,293,ink,10);
      word('Neckline section',580,116,17,'white',600,'center');
      line([[523,140],[523,251],[652,307]],'#94d4c8',8);
      const points=[[[525,243],[525+d*1.45,243+d*.6]],[[528,245],[528,216],[536,207],[548,212],[546+d,229+d*.4]],[[530,245],[530,245-d]]];
      line(points[m],gold,7);word('Collar edge',580,348,17,gold,600,'center');
      foot('Neck width  '+width+' px',['Flat spread','Stand and fall','Upright band'][m]);
    }
  });
  g.series({
    group:'Pocket construction',question:'How do I hide a pocket without losing the opening?',start:'seam-pocket',
    controls:['Mouth width/74 150/ px','Bag depth/74 160/ px','Cutaway/Outside,Reveal bag'],defaults:[128,129,1],
    links:[['Lone Star College · Sewing pockets','https://libguides.lonestar.edu/ol/pockets/sew'],
      ['Seamwork · Single welt pocket','https://www.seamwork.com/sewing-tutorials/how-to-sew-a-single-welt-pocket'],standards],
    heading:'Locate the mouth and the storage space',
    evidence:'An applied patch is visible on the outside. A seam opening leads to an internal bag. A welt finishes an opening cut through a panel. Amber marks the entry. The cutaway makes the bag location visible, even where an opaque outer layer would hide it.',
    experiment:'Match the dimensions. Compare the openings from outside, then reveal the bag and follow the route from the mouth into the pocket.',
    rows:[
      ['patch-pocket','Patch pocket','Attaching an extra piece around three edges creates storage and a visible outline.','A contrasting patch can pull attention from a more important detail.','Look at the stitching on the two sides and bottom.','Place an applied patch pocket on the same panel. Keep its top open and verify the three attached edges.'],
      ['seam-pocket','In-seam pocket','Leaving a gap along a joining seam hides the entry between two garment panels.','The bag still takes up space and can pull the seam open.','Trace the vertical amber gap into the hidden bag.','Move the pocket mouth into a side seam. Keep bag depth. Verify that the entry follows the join and the bag stays inside.'],
      ['welt-pocket','Single welt pocket','A narrow folded band finishes a slit while keeping the bag behind the outer panel.','A thin line alone can look like trim if there is no opening above it.','Compare the horizontal band with the deeper internal shape.','Replace the patch with a single welt. Keep the same usable opening. Show the folded band outside and bag in a cutaway.']
    ],
    render(k,s,[m,w,d,cut]){
      const {c,box,word,line,path,head,foot,ink,gold,teal,paper}=k;
      head(s.title,'Jacket panel');
      box(44,68,395,313,teal,8);line([[160,68],[160,381]],ink,3);
      c.save();c.translate(m===1?160:196,121);
      const shape=m===1?`M0 0 Q${d} 0 ${d} ${w*.65} T0 ${w+57}Z`:`M0 0 H${w} V${d-14} l-14 14 h-${w-28} l-14 -14Z`;
      if(m===0||cut){
        path(shape,cut?'#edd39a':'#2f8177',ink,2);
        c.setLineDash([6,5]);c.translate(5,5);c.scale(1-10/(m===1?d:w),1-10/(m===1?w+57:d));
        path(shape,null,cut?teal:paper,1.8);
      }
      c.restore();
      if(m===2)box(196,123,w,18,'#8dc6ac',1,ink,2);
      line(m===1?[[160,121],[160,121+w]]:[[196,121],[196+w,121]],gold,6);
      word('Entry',482,147,19,ink,650);word(w+' px',482,181,26,teal,700);
      word('Depth',482,245,19,ink,650);word(d+' px',482,279,26,teal,700);
      foot(['Applied to surface','Gap in seam','Bound opening'][m],cut?'Bag revealed':'From outside');
    }
  });
})();
