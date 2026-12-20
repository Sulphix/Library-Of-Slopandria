(() => {
  'use strict';
  const town=window.guide.city,{study,n,dec}=town;
  function parcels(d,[mode,qty,depth]){
    const {box,block,canopy,line,road,grass,walk,white,pine,cream,ink}=d;
    const through=mode===2,width=600/(mode===1?qty/2:qty),middle=mode===3?22:0;
    const h=(depth*5-middle)/2,left=60,top=223-depth*2.5;
    d.lotGrid(16,54,688,338,38);
    box(16,top-34,688,depth*5+68,road);
    for(const y of [top-18,446-top+18])d.dash([[16,y],[704,y]]);
    box(left-11,top-8,622,depth*5+16,walk,5);
    box(left,top,600,depth*5,grass,2);
    for(let i=0;i<600/width;i++){
      const l=left+i*width,x=l+width/2;
      if(i)line([[l,top],[l,446-top]],pine,1.8);
      for(const row of [0,1]){
        const end=row?446-top:top;
        if(!through||!row){
          const h2=through?depth*5*.66:h*.48;
          const y=row?end-10-h2:end+10;
          box(x-4,row?y+h2:end,8,10,cream);
          block(l+7,y,width-14,h2);
          box(x-7,row?y+h2-3:y-3,14,6,ink,1);
          if(mode===3)box(x-5,row?234:201,10,11,walk);
        }
        if(!through||row)canopy(x-width*.22,223+(row?1:-1)*(middle/2+h*.21),10);
      }
    }
    if(!through)line([[left,223],[660,223]],pine,1.7);
    if(mode===3){
      box(left-11,212,622,22,d.edge);
      d.car(454,223,27,14,d.white);
      d.badge(150,223,'Rear lane');
    }
    d.measure(60,top-24,60+width,top-24,dec(width/5)+' m',Math.min(74,width));
    d.badge(570,446-top+20,'Block depth  '+depth+' m');
    const plots=600/width*(through?1:2);
    return [plots+' plots   ·   '+dec(width/5)+' m wide','Each   '+dec((through?depth:h/5)*width/5)+' m²'];
  }
  study({
    name:'Plots and lanes',q:'Why do streets of equal length have such different rhythms?',selector:'Subdivision',
    fields:[['Base plots per side/4 10 2',8],['Block depth/30 48 2/ m',40]],
    links:[["Wakefield · Recognizing the urban grain","https://districtdesigncode.wakefield.gov.uk/part-b-codes-and-guidance/b1-strengthening-local-character-and-context/b13-development-patterns/b131-sensitively-integrating-with-the-urban-grain/"],
    ["New York City · Floor area ratio","https://zr.planning.nyc.gov/article-i/chapter-2"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"]],
    note:'Street blocks contain smaller pieces of land',
    detail:'Grain describes the size and pattern of blocks and plots. The plan divides a 120 m edge into equal widths. Dark ticks are front doors. Paired plots merge in one version. A through lot reaches both streets. A rear lane takes land from the two rows of lots to create a shared service route.',
    tryIt:'Hold the depth at 40 m. Start with eight base plots per side, merge them and count the doors. Restore the original widths, add the lane and compare lot areas.',
    verify:'Sum all plot areas plus shared land. Verify that each lot has access, record the length of its frontage and distinguish a property line from a public route.',
    rows:[
      ['fine-grain','Fine-grained plots','Many narrow parcels put changes of ownership or building at short intervals. Here each gets a door.','A small lot can be inaccessible or vacant. Plot width alone cannot guarantee an active edge.','Count entries along the top row.','Divide the block into narrow street-facing plots. Hold block depth fixed and verify every frontage width and entrance.'],
      ['plot-merger','Plot consolidation','Merging adjacent parcels doubles their width and removes the boundary between them.','A wide building can retain several smaller tenants. One door per merged plot is an assumption here.','Compare where a dividing hedge and a doorway disappear.','Merge neighboring lots in pairs. Preserve street positions and compare entry spacing with the original rhythm.','coarse grain lot assembly amalgamation'],
      ['through-lot','Through lots','Removing the back boundary creates deep lots touching two opposite streets.','A second street edge can become a blank back if only one side has doors. A through lot need not allow public passage.','Find the rear gardens facing the lower street with no dark entry ticks.','Draw through lots from one street to the other. Preserve parcel width. Check which side each entrance addresses.','double frontage'],
      ['service-lane','Rear service lane','A narrow shared lane connects the backs of both rows without moving the front doors.','The lane consumes land and needs its own connections, servicing space and management.','Locate the small pale service paths on both sides of the dark central strip.','Reserve a service lane along the rear boundaries. Retain the front doors and measure the plot area given up.','back alley mews']
    ],draw:parcels
  });

  function parking(d,[m,count,occupied]){
    const {road,walk,grass,ink,cream,white,cool,roof,wall,teal,box,canopy,line}=d;
    d.lotGrid(16,54,688,338,27);
    box(16,323,688,69,road);d.dash([[16,358],[704,358]],cream,2.4,[11,11]);
    box(67,66,586,256,grass,6);
    box(16,304,688,22,walk);
    const w=30*count+12,x=m===1?616-w:360-w/2,y=m===0?186:86;
    const entry=x+w-5;
    box(entry-17,y+44,34,241-y+46+38,road);
    // Each bay is painted once, with a single common aisle between the two rows.
    box(x,y,w,106,road,4);
    for(let i=0;i<=count;i++)for(const r of [0,1]){
      const z=x+6+30*i;
      line([[z,y+4+r*67],[z,y+35+r*67]],white,1.2);
    }
    for(let i=0;i<Math.round(2*count*occupied/100);i++){
      const j=(i*(2*count-1)+Math.floor(.79*count))%(2*count);
      d.car(x+21+j%count*30,y+20+Math.floor(j/count)*67,28,16,[d.sun,d.cool,d.rust,d.cream][j%4],90);
    }
    const bx=m===1?90:163,bw=m===1?210:m===0?391:Math.min(368,entry-193),by=m===0?78:207;
    d.block(bx,by,bw,76,roof);
    if(m===3){
      d.block(x-58,86,48,121,roof);
      d.block(x-10,74,w+41,9,roof);
    }
    const door=bx+bw*.24;
    box(door-9,by+72,18,8,ink);
    const way=m===0?[[door,by+78],[x-33,by+78],[x-33,315],[door,315]]:[[door,by+78],[door,315]];
    d.trace(way,teal,4,0);
    for(let i=0;i<12;i++){
      const xx=87+i*48;
      if(Math.abs(entry-xx)>29&&Math.abs(door-xx)>18)canopy(xx,316,10);
    }
    d.badge(358,358,'Street');
    d.badge(x+w/2,y+53,2*count+' spaces',ink);
    return ['Walk from building to street   '+Math.round(town.span(way))+' px',Math.round(2*count*occupied/100)+' cars parked'];
  }
  study({
    name:'Parking position',q:'Where do the cars go if I want a walkable shopfront?',selector:'Parking arrangement',
    fields:[['Spaces per row/5 10',7],['Occupied bays/0 100 5/%',65]],
    links:[["England · Parking, what works where","https://www.gov.uk/government/publications/parking-what-works-where/parking-what-works-where-second-edition-html"],
    ["Victoria · Parking lots","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/movement-network/car-parking-lots"],
    ["Victoria · Parking structures","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/buildings/car-parking-structures"]],
    note:'Trace both the entry to the building and the driveway',
    detail:'The Victorian design guidelines consider how car parks meet streets, including buildings that screen parking. The dark slab in each diagram has two rows of the same capacity. Teal shows a sample trip to the pavement. Length is in drawing pixels. The layouts do not test turning paths or accessible bay sizes.',
    tryIt:'Set seven spaces per row. Compare a front lot with a rear one. Empty the spaces to separate the amount of asphalt from the number of cars.',
    verify:'Preserve total bay count. Check street-facing frontage, uninterrupted pedestrian access and driveway crossings. Validate real maneuvering needs separately.',
    rows:[
      ['front-lot','Front parking lot','A parking field between the building and street moves the entrance away from passing walkers.','The route drawn around the lot can be shortened by a protected crossing. That would need its own width.','Follow the teal dogleg alongside the spaces.','Place parking between shop and street. Preserve bay count. Show the public route from sidewalk to door and identify vehicle crossings.'],
      ['side-lot','Side parking lot','Moving parking beside the building lets its main entry sit near the street.','Some of the frontage still opens directly onto parked cars. Narrow sites limit this option.','Compare the distance to the entrance with the length of exposed parking.','Place parking beside the shop. Retain the front door near the street and check how much of the frontage becomes parking.'],
      ['rear-lot','Rear parking court','Putting cars behind the building keeps a longer built frontage along the street.','The rear spaces still need a clear driveway and a walk to an entrance.','Find the driveway beside the long building.','Move the same capacity into a rear court. Preserve the active street face. Check that the driveway and a separate pedestrian route can fit.'],
      ['parking-liner','Parking liner buildings','A strip of usable space wraps exposed sides of the parking area, replacing views of bays with building fronts.','Screening takes depth. A very thin strip may be unusable and fail to support active uses.','Identify the added wings around the rear court.','Line exposed parking edges with occupiable buildings. Retain access and bay count. Check the depth of every liner.','wrapped garage sleeved parking']
    ],draw:parking
  });
  function section(mode,width,h){
    const walls=[h,mode===1?h*.5:h],half=width/2;
    const top=walls.map(H=>mode===2?
      [[half,H*.55],[half+6,H]].sort(([x,y],[a,b])=>b/a-y/x)[0]:[half,H]);
    const sky=180-top.reduce((sum,[x,y])=>sum+Math.atan2(y,x)*180/Math.PI,0);
    return {walls,sky,top};
  }
  function enclosure(d,[mode,width,height]){
    const {walls,sky,top}=section(mode,width,height),q=8.5,base=314;
    d.box(16,54,688,338,d.gradient(0,54,0,290,'#9ccdd3','#fcf1d8'));
    d.box(16,base,688,79,d.ground);
    d.box(360-width*q/2,base-3,width*q,11,d.road);
    for(const [i,h] of walls.entries()){
      const sign=i?1:-1,x=360+sign*width*q/2,offset=mode===2?6:0;
      const front=mode===2?h*.55:h;
      function face(end,Z,wall,skin){
        const left=sign===1?end:end-260;
        d.box(left,base-Z*q,260,Z*q,wall,0,d.dim,1);
        d.box(left-3,base-Z*q-3,266,5,skin);
        const floors=Math.max(1,Math.round(Z/3.2));
        for(let l=0;l<floors;l++)for(let j=0;j<10;j++){
          const wx=end+sign*(13+j*26),wy=base-(l+.76)*Z*q/floors;
          d.box(wx-7,wy,14,Z*q/floors*.5,d.slate,1,skin,1);
          d.line([[wx,wy],[wx,wy+Z*q/floors*.5]],skin,.8);
        }
      }
      face(x+sign*offset*q,h,d.house,d.lot);
      if(mode===2)face(x,front,d.wall,d.roof);
      d.box(i?x-36:x,base-5,36,13,d.walk);
      d.person(x-sign*13,base-5,.72,i?d.route:d.pine);
      const [rx,ry]=top[i];
      d.line([[360,base],[360+sign*rx*q,base-ry*q]],d.teal,2.4);
      d.dot(360+sign*rx*q,base-ry*q,4,d.teal,d.white,1);
      const lx=i?636:84;
      d.badge(lx,base-28,h+' m');
    }
    d.dot(360,base,5,d.teal,d.white);
    d.measure(360-width*q/2,355,360+width*q/2,355,width+' m');
    d.badge(360,91,dec(sky)+'° opening',d.ink);
    return ['Roof height ÷ width   '+dec(height/width,2),'Section angle   '+dec(sky)+'°'];
  }
  town.form.section=section;
  study({
    name:'Street enclosure',q:'Why does the same road feel more like a canyon under taller buildings?',selector:'Street profile',title:'Cross section',
    fields:[['Facade spacing/14 44 2/ m',22],['Higher roof/8 28 2/ m',18]],
    links:[["Hinckley and Bosworth · Enclosure ratios (PDF)","https://www.hinckley-bosworth.gov.uk/download/downloads/id/6933/the_good_design_guide_spd_2020_part_1.pdf#page=30"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["Victoria · Buildings in activity centres","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/buildings/buildings-in-activity-centres"]],
    note:'Measure the view up from the middle of the street',
    detail:'Height divided by spacing is one proportion used to discuss enclosure. The lines here meet the highest apparent obstruction on each side as seen from ground level at the center. The angle between them describes one cross section. It cannot measure annual sun exposure or the entire sky dome.',
    tryIt:'Pin equal walls. Recess the upper floors without lowering their roofs. The height ratio stays fixed while the visible angle changes.',
    verify:'Compare sections from the same observation point. Measure roof height, facade spacing and the rays to the controlling edges. Inspect the result at eye level too.',
    rows:[
      ['street-canyon','Height-to-width ratio','Taller opposing walls reduce the opening above a street of fixed width. Wider spacing opens it again.','A tree canopy, gaps in the wall and the length of the street can change enclosure even at the same ratio.','Follow the two teal rays as the walls rise.','Set a consistent wall height on each side. Preserve facade spacing and compare the opening angle at two different heights.','street canyon enclosure ratio'],
      ['asymmetric-street','Asymmetric street section','Lowering one wall exposes more sky on that side. The taller roof remains in place.','One number based on the taller building misses this difference. Sunlight also depends on orientation.','Find the shallow ray on the right.','Lower one side of the street while keeping the other fixed. Check the changed skyline from the center and both pavements.'],
      ['stepback','Upper-storey stepback','Recessing upper floors moves the high obstruction away while a lower wall still defines the street.','A large step can leave the lower roof controlling the view. Deeper recesses then make little difference from that point.','Compare the teal ray with the edge of the lower wall.','Step the upper floors back six illustrative metres. Preserve the roof height and street edge. Check which roof limits the view.','set back upper levels podium street wall']
    ],draw:enclosure
  });
})();
