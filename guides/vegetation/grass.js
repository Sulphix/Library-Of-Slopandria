// Cutaway studies of shoot clusters and grass collars.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {arc,blade,within,stage,rand,grass,pi,rad,step}=B;
  Object.assign(B.refs,{
    grassParts:['University of Georgia · Identifying different parts of grass','https://turf.caes.uga.edu/turfgrass-species/identifying-different-parts-of-grass.html'],
    grassSpread:['Oregon State · Bunch and sod-forming grasses','https://forages.oregonstate.edu/regrowth/how-does-grass-grow/grass-types/bunch-and-sod-forming-grasses'],
    grassShoot:['Oregon State · Grass structures','https://forages.oregonstate.edu/regrowth/how-does-grass-grow/grass-structures']
  });
  function shoots(mode,shootCount,spacing){
    const y=[268,256,309][mode];
    const dx=mode?Math.min(362/(shootCount-1),spacing):spacing*.2;
    return Array.from({length:shootCount},(_,i)=>({x:221+(i-(shootCount-1)/2)*dx,y,
      a:mode?0:(i/(shootCount-1)-.5)*.98}));
  }
  function tuft(k,X,Y,amount,h,w,lean,seed,showSeeds=false){
    const random=rand(seed);
    for(let i=0;i<amount;i++){
      const a=lean+(random()-.5)*1.44,x=X+(random()-.5)*w*1.6;
      const path=arc([x,Y],a,h*(.45+.53*random()),a*.41);
      blade(k,path,w*(.5+.55*random()),grass,Math.floor(random()*2),random()>.5?4:3);
      if(showSeeds&&i%5===0){
        const [u,v]=path.at(-1);
        B.lance(k,u,v,a*1.54,h*.17,w*1.13,B.warm,4,true);
      }
    }
  }
  B.chapter({
    group:'Grass habit',selector:'Growth',choices:['Bunch','Stolon','Rhizome'],
    question:'What makes one grass read as an isolated tuft and another spread like a lawn?',
    controls:['Shoots/3 8','Spacing/18 50 2/ units/Compressed to one fifth in the bunch study.','Blade reach/89 179 5/ units'],
    defaults:[6,46,154],sources:'grassSpread grassShoot grassParts',
    heading:'Place the connector relative to the ground',
    evidence:'Oregon State distinguishes tightly clustered shoots, called tillers, from those joined by surface stolons or underground rhizomes. Roots and new shoots can arise at nodes on runners. This transparent soil section isolates the connecting stems in gold. Spacing and root placement are drawing cues. Some grasses combine habits.',
    experiment:'Pin Stolon and switch to Rhizome. Hold shoot count, spacing and reach steady and check which part of the connector is visible from above. Then compress the shoots into a bunch.',
    render(k,s,[mode,count,gap,h]){
      const group=shoots(mode,count,gap),rng=rand(432);
      const points=group.map(({x,y})=>[x,y]);
      const link=mode?points:[[221,268],...points];
      stage(k,s,'Soil cutaway',()=>{
        B.frame(k,18,53,419,336,()=>{
          k.box(18,264,415,120,k.gradient(0,250,0,391,'#866247','#584337','#433638'),9);
          for(let i=0;i<144;i++)k.oval(20+rng()*408,266+rng()*119,rng()*3+1,.8+rng(),'#f6d69d42');
          for(const [j,{x,y,a}] of group.entries()){
            for(let i=0;i<7;i++){
              const root=arc([x,y],(rng()-.5)*.73,44+rng()*67,(rng()-.5)*.49);
              const pts=root.map(([u,v])=>[u,2*y-v]);
              k.line(pts,'#e1bc83',1.31);
            }
            if(mode===2)k.line([[x,y],[x+(j%2?7:-7),y-23],[x,260]],'#edc66d',6);
            tuft(k,x,264,11,h,5.1,a,255+j*652);
          }
          if(mode)k.line(link,'#e1aa41',7);
          else k.oval(221,268,(count-1)*gap*.1+9,8,'#d29230');
          for(const point of points)B.notch(k,...point,4.4);
        });
        B.lens(k,'Connector profile',()=>{
          k.box(-113,0,226,137,'#6a493c');
          k.line([[-110,0],[110,0]],'#faf4cf',1.6);
          const contour=points.map(([x,y])=>[(x-221)*.56,(y-264)*.83]);
          if(mode)k.line(contour,'#f1ba55',5);
          for(let i=0;i<contour.length;i++){
            const [x,y]=contour[i];
            k.line([[x,y],[x,0],[x+37*group[i].a,-42-(i%3)*7]],'#acc969',3.3);
            k.line([[x,y],[x-8,43],[x-4,63]],'#e4b575',1.8);
            B.notch(k,x,y,4.7);
          }
        },['Tight basal shoots','Runner at the surface','Stem below the surface'][mode]);
      },'Gold marks stem connections',count+' shoots');
    },
    rows:[
      ['bunch-grass','Bunchgrass','New shoots collect close to the same base. Outward-curving leaves fan away from a small footprint and leave gaps between neighboring tufts.','Several neighboring bunches can conceal the gaps. A continuous green silhouette alone does not establish how the grass spreads.','Find the narrow cluster of gold dots at the base.','Model each grass clump around a tight crown with fanning blades. Preserve the blade count. Verify that the footprint is narrower than its canopy and that open ground separates neighboring tufts.','tussock clumping grass grassland tuft'],
      ['grass-stolon','Stolon','A runner stretches along the ground and sprouts new shoots at its nodes. These low links explain a spreading mat above the soil.','A visible creeping leaf stem is not enough. Show nodes with roots and new shoots, and avoid raising the runner like a vine.','Follow the gold bar along the upper edge of the soil.','Link grass shoots by a surface stolon with rooted nodes. Keep the shoot positions and blade heights. Verify that the connector remains visible in a shallow side view.','creeping surface runner stoloniferous grass'],
      ['grass-rhizome','Rhizome','A horizontal underground stem links shoots that look separate above ground. In a cutaway, branches rising from that stem explain the spacing.','A rhizome is a stem with nodes. Drawing it as a loose bundle of thin, tapering roots hides how new shoots connect.','Compare the buried gold line with the fine roots hanging beneath.','Connect the same shoots with a buried segmented stem and short rising branches. Preserve the surface composition. Check that the runner disappears in the normal view and can be traced in a cutaway.','rhizomatous underground grass runner']
    ]
  });
  function collar(k,mode,w,t,length,divisions){
    const edge='#284f33',fold='#68954a',shine='#c7d777';
    k.box(-w*.54,-170,w*1.08,339,k.gradient(-w,0,w,0,'#386840','#bacc77','#58884a','#234b34'),w*.23);
    k.line([[-w*.38,-169],[-w*.38,133]],'#e1e9af',1.2);
    const q=step([0,2],t,length),p1=step([0,2],t*.69,length*.47);
    const c=k.c;
    c.beginPath();c.moveTo(-w*.86,17);c.quadraticCurveTo(p1[0]-w*1.6,p1[1],...q);
    c.quadraticCurveTo(p1[0]+w*.91,p1[1]+w*.45,w*.72,12);
    c.closePath();c.fillStyle=k.gradient(-w,0,q[0],q[1],fold,shine,'#599347');c.fill();c.strokeStyle=edge;c.lineWidth=1;c.stroke();
    for(let i=0;i<divisions;i++){
      const x=w*(1.4*i/(divisions-1)-.74);
      B.curve(k,[x,11],[p1[0]+x-w*.25,p1[1]],q,i===0?1.6:1,i%2?'#497748':'#edf4b49e');
    }
    const bark=k.gradient(-w,0,w,0,'#215b41','#8eb754','#669c4a','#376745');
    k.path('M '+(-w)+' 156 L '+(-w*.98)+' 10 Q 0 -12 '+w+' 5 L '+(w*.82)+' 156 Z',bark,edge,1);
    B.curve(k,[w*.11,1],[w*.67,86],[w*.32,155],2,'#326537');
    B.curve(k,[-w*.56,10],[-w*.67,88],[-w*.49,155],1.6,'#a8c976');
    if(mode===0){
      k.path('M '+(-w*.67)+' 5 Q '+(-w*.49)+' '+(-w*2.35)+' '+(w*.69)+' '+(-w*1.35)+' L '+(w*.74)+' 4 Z','#feeda6e3','#ad8e46',1.4);
    }else if(mode===1){
      for(let i=0;i<2*divisions;i++){
        const x=1.5*w*(i/(2*divisions-1)-.5);
        B.curve(k,[x,3],[x*.86,-w*.81],[x*1.49,-w*(1.2+.22*Math.sin(16*i))],2.2,'#f5da88');
      }
    }else{
      for(const sign of [-1,1]){
        B.curve(k,[sign*.9*w,10],[sign*1.33*w,-w*.91],[sign*.13*w,-w*.71],w*.27,'#edc75d');
        k.oval(sign*.13*w,-w*.71,3.8,3.8,'#fff2a1');
      }
    }
    B.curve(k,[-w,10],[0,-4],[w,5],w*.27,'#b1ce7b');
  }
  B.chapter({
    group:'Grass collars',selector:'Detail',choices:['Membrane','Hair fringe','Auricles'],
    question:'Which tiny feature belongs where a grass blade peels away from the stem?',
    controls:['Sheath radius/12 28/ units','Opening/30 76 2/°','Vein lines/4 12'],defaults:[22,58,9],sources:'grassParts grassShoot',
    heading:'Inspect the junction from the blade side',
    evidence:'The lower leaf forms a sheath around the stem. The blade extends from it. GeorgiaTurf distinguishes the outer collar, an inner ligule that may be membranous or hairy, and lateral auricles. Gold isolates one feature at a time in this opened junction. Vein count and fringe density are illustration controls. A real blade can show several features together.',
    experiment:'Keep the opening and sheath radius fixed. Switch between a hair fringe and auricles. Verify that a continuous fan of fine lines is replaced with two structures starting on opposite sides.',
    render(k,s,[mode,w,open,veins]){
      const draw=(len)=>collar(k,mode,w,open*rad,len,veins);
      stage(k,s,'Opened leaf junction',()=>{
        within(k,165,235,-.069,()=>draw(193),.92);
        B.leader(k,[166,217],455,206);
        B.lens(k,'Inside of the collar',()=>within(k,-9,21,0,()=>draw(193),2.52),
          ['Thin film','Fringe of hairs','Two lateral ears'][mode]);
      },'Gold isolates one detail','Lower wrap • upper blade');
    },
    rows:[
      ['membranous-ligule','Membranous ligule','A small thin flap on the inner side of a grass leaf catches light against the stem. Its upper edge forms a connected silhouette.','The pale outer collar is a different landmark. From the back the flap may be hidden completely.','Trace the continuous gold edge against the stem.','Open the blade away from the sheath and add a single thin inner ligule. Preserve the stem diameter. Confirm in close-up that the film has one connected rim.'],
      ['hairy-ligule','Fringe of hairs','Many tiny strands rise together where blade and sheath meet. A broken bright edge replaces a solid membrane.','At game distance individual hairs can flicker. Merge their value into the silhouette when the tuft occupies only a few pixels.','Follow the tips of the gold fringe across the junction.','Draw the ligule as a short continuous row of fine hairs. Preserve the collar shape. Check that individual tips break the close-up silhouette but read as one soft band in the distance.','ciliate ligule grass hair'],
      ['grass-auricles','Auricles','A small ear grows from either side of the blade base. In a clasping form the pair curls around the stem.','These side appendages and an inner ligule may coexist. A pair of ears alone cannot identify a species.','Follow each gold curve back to a side of the collar.','Add two narrow clasping auricles to the sides of the grass collar. Keep the sheath and blade curvature. Verify the ears wrap toward the stem from opposite sides and do not form one central sheet.']
    ]
  });
  Object.assign(B,{tuft,grassShoots:shoots});
})();
