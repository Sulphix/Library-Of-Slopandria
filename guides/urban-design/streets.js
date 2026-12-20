(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study}=town;
  function highStreet(d,[mode,width,walk]){
    const q=8,w=width*q,y=223-w/2,h=w-2*walk*q,a=y+walk*q,b=a+h;
    d.lotGrid(16,54,688,338,50);
    d.paving(16,y,688,w);
    const trees=(Y,size=12)=>n(10,i=>d.canopy(60+68*i,Y,size));
    function lane(mid,width,color,reverse=false,bus=false,x=330){
      d.box(16,mid-width/2,688,width,color);
      d.car(x,mid,bus?77:35,Math.min(width*.7,18),bus?d.sun:reverse?d.cream:d.route,reverse?180:0,bus);
      for(const dx of [108,574])d.arrow([dx+(reverse?24:-24),mid],[dx+(reverse?-24:24),mid],d.white,2,7);
    }
    if(mode===0){
      lane(223-h*.13,h*.26,d.road,true,false,418);
      lane(223+h*.13,h*.26,d.road,false,false,222);
      d.dash([[16,223],[704,223]]);
      for(const dy of [-1,1]){
        const Y=223+dy*h*.38;
        d.box(16,Y-h*.12,688,h*.24,d.edge);
        for(let i=0;i<8;i++)d.car(59+82*i,Y,37,17,[d.cool,d.white,d.sun][i%3],dy<0?180:0);
      }
    }else if(mode===1){
      for(const side of [-1,1]){
        lane(223+side*h*.105,.21*h,d.road,side<0,false,side<0?418:232);
        lane(223+side*h*.41,.18*h,d.edge,side<0,false,side<0?310:472);
        d.box(16,223+side*h*.265-.055*h,688,.11*h,d.grass);
        trees(223+side*h*.265,9);
      }
      d.dash([[16,223],[704,223]]);
    }else if(mode===2){
      lane(223-h*.13,h*.26,'#974d3f',true,true,436);
      lane(223+h*.13,h*.26,'#974d3f',false,true,224);
      d.dash([[16,223],[704,223]]);
      trees(a+h*.1);trees(b-h*.1);
      d.badge(362,223,'Transit only',d.slate);
    }else{
      for(const side of [-1,1])for(let i=0;i<4;i++){
        const x=74+i*156+(side===1?52:0),Y=223+side*h*.29;
        d.box(x-32,Y-12,65,24,d.grass,5);d.canopy(x,Y,14);
      }
      for(let i=0;i<8;i++)d.dot(54+i*80,223+(i%3-1)*11,6,d.rust,d.cream);
      if(mode===3)d.car(446,226,39,19,d.teal);
    }
    for(const mid of [y+walk*q/2,b+walk*q/2]){
      d.dash([[21,mid],[693,mid]],d.teal,2.4);
      for(let i=0;i<8;i++)d.dot(56+i*75+(i%2?34:0),mid,5,d.teal,d.white);
    }
    d.measure(668,y,668,y+w,width+' m',64);
    return ['Edge walks   2 × '+walk+' m',[dec(width-2*walk)+' m road and parking','Local and through routes','Transit and walking','Shared center','Walking street'][mode]];
  }
  study({
    name:'Street types',q:'How should a street change when access to the shops matters more than through traffic?',selector:'Street type',
    fields:[['Street width/26 34/ m',30],['Edge walk per side/2.5 4.5 0.5/ m',3.5]],
    links:[["NACTO · Neighborhood main street","https://nacto.org/publication/urban-street-design-guide/streets/neighborhood-main-street/"],
    ["NACTO · Boulevard","https://nacto.org/publication/urban-street-design-guide/streets/boulevard/"],
    ["NACTO · Shared transit street","https://nacto.org/publication/transit-street-design-guide/transit-streets/one-way-streets/shared-transit-street/"],
    ["GDCI · Shared streets","https://globaldesigningcities.org/publication/global-street-design-guide/streets/shared-streets/"],
    ["GDCI · Pedestrian-only streets","https://globaldesigningcities.org/publication/global-street-design-guide/streets/pedestrian-priority-spaces/pedestrian-only-streets/"]],
    note:'Separate the through route from the local address',
    detail:'A multiway boulevard gives frontages their own access roads. A shared street or pedestrian street changes who occupies the middle. NACTO and the Global Designing Cities Initiative describe several local variants. Here the two teal edge walks stay fixed as the center changes. Vehicle icons and center subdivisions are schematic.',
    tryIt:'Choose 30 m overall and 3.5 m at each edge. Compare how an arriving shopper reaches a door on a main street, a boulevard and a pedestrian street.',
    verify:'Hold the outer street boundaries constant. Trace through travel, frontage access, deliveries and the continuous walking path separately.',
    rows:[
      ['main-street','Main street','A single carriageway gives access to shops while curbside parking occupies the outer bands.','Frequent stops and loading can conflict with a route expected to carry uninterrupted traffic.','Identify the parked rows flanking the two arrows.','Give the commercial street a single through road with curb access. Preserve both sidewalks. Mark loading and crossing points.'],
      ['multiway-boulevard','Multiway boulevard','Parallel local lanes put entrances close to slower access routes. Planted medians separate them from through travel.','The extra roads consume space and create several paths across each junction.','Count the separate road bands and green dividers.','Separate frontage roads from through lanes with planted strips. Preserve the outer boundaries. Trace every movement at one junction.'],
      ['transit-mall','Transit mall','A central transit route retains access for riders while returning much of the street edge to walking.','People still need to cross an operating transit path. A pedestrian-looking surface can hide that movement.','Look at the red path used by the two gold buses.','Restrict the center to transit. Keep generous walks and check the route from each shop to the boarding edge.'],
      ['shared-street','Shared street','A common surface allows several users to occupy the same space. Planting and furniture help define where vehicles pass.','Removing curbs can remove orientation cues. Vehicle speed, volumes and a detectable clear path matter.','Find the single vehicle in the center and the two retained edge paths.','Design a low-traffic shared street. Retain a continuous detectable pedestrian route. Check the vehicle path around every obstruction.','shared surface woonerf'],
      ['car-free-street','Pedestrian-only street','Removing ordinary motor traffic lets walking and gathering occupy the full width between buildings.','Some people and businesses still need deliveries, accessible arrival points and special access arrangements.','Follow the open paved surface from one frontage to the other.','Pedestrianize the shopping street. Keep its width. Test a door-to-door walk, arrival by transit and a separate delivery arrangement.','pedestrianisation car free zone']
    ],draw:highStreet
  });

  function section(mode,width,lane){
    const space=width-[4,3,2,2][mode]*lane;
    const edge=mode===2?0:space/2;
    return {space,edge,center:mode===2?space:mode===1?lane:0,through:mode===0?4:2};
  }
  function roadDiet(d,[mode,width,lane]){
    const {edge,center,through}=section(mode,width,lane),q=15,mid=223;
    const top=mid-q*width/2,low=mid+q*width/2,h=q*lane;
    d.paving(16,54,688,338);
    d.box(16,top,688,q*width,d.road);
    for(const sign of [-1,1]){
      const rev=sign<0;
      const base=mid+sign*center*q/2;
      if(edge>0){
        d.box(16,rev?top:low-edge*q,688,edge*q,mode===3?d.teal:d.lot);
        if(mode===3)for(let i=0;i<8;i++)d.arrow([62+i*79,rev?top+edge*q/2:low-edge*q/2],[62+i*79+sign*22,rev?top+edge*q/2:low-edge*q/2],d.cream,2.5,8);
      }
      for(let l=0;l<through/2;l++){
        const y=base+sign*(l+.5)*h;
        if(l)d.dash([[16,base+sign*h],[704,base+sign*h]]);
        d.car(139+l*147+(rev?282:0),y,54,25,rev?d.cream:d.sun,rev?180:0);
        const x=rev?249:477;
        d.arrow([x,y],[x+40*sign,y],d.white,3,10);
      }
    }
    if(mode===1){
      d.box(16,mid-h/2,688,h,d.slate);
      for(const side of [-1,1]){
        d.line([[16,mid+side*h/2],[704,mid+side*h/2]],d.sun,2);
        d.dash([[16,mid+side*(h/2-5)],[704,mid+side*(h/2-5)]],d.sun,1.3);
        d.line([[360+side*7,mid],[360+side*37,mid]],d.white,3);
        d.arrow([360+side*37,mid],[360+side*37,mid-side*14],d.white,3,7);
      }
    }else if(mode===2){
      d.box(16,mid-center*q/2,688,center*q,d.grass);
      n(11,i=>d.canopy(47+62*i,mid,17));
    }else d.line([[16,mid],[704,mid]],d.sun,2);
    d.measure(660,top,660,low,width+' m',65);
    const label=['Side strips','Wider walks','Planted median','Cycle lanes'][mode];
    d.badge(151,77,label);
    return [through+' through lanes   ·   Each '+lane+' m',mode===2?dec(center,2)+' m median':dec(edge,2)+' m per outer strip'];
  }
  town.roadSection=section;
  study({
    name:'Reallocating street width',q:'What can I fit if I remove two through lanes?',selector:'Allocation',
    fields:[['Paved width/13 16 0.5/ m',14],['Through lane/2.5 3.25 0.25/ m',3]],
    links:[["FHWA · Road diet reference guide","https://highways.dot.gov/safety/other/road-diets/road-diet-informational-guide/executive-summary"],
    ["FHWA · Traffic calming measures","https://highways.dot.gov/safety/speed-management/traffic-calming-eprimer/module-3-part-3"],
    ["NACTO · Lane width","https://nacto.org/publication/urban-street-design-guide/street-design-elements/lane-width/"]],
    note:'Balance the cross section before drawing the details',
    detail:'The FHWA describes a common four-to-three road diet with a two-way center turn lane. Here the turn lane matches a through lane. Other versions allocate spare width to a median or two cycle strips. These are geometric budgets. Shoulders, buffers, traffic demand and local width requirements need separate assessment.',
    tryIt:'Start with 14 m and 3 m lanes. Compare the four-lane layout and the turn-lane conversion. Identify the 1.5 m released for each outer edge beyond its original strip.',
    verify:'Sum all travel lanes, separators and edge strips to the original width. Test turning, loading and crossings separately from the geometry budget.',
    rows:[
      ['four-lanes','Undivided four-lane road','Two lanes in each direction leave only the remaining strip at each outside edge.','A waiting turn can interrupt an inside through lane. The drawing omits turning demand.','Look for the dashed divider within each direction.','Fit four through lanes within the existing width. Keep opposing flows separate on the plan. Verify the leftover width along each edge.'],
      ['road-diet','Four-to-three road diet','Moving waiting left turns into a shared center lane releases the width of one full lane for other uses.','A shared turn lane cannot replace every intersection treatment. Capacity depends on traffic, signals and turning patterns.','Follow the two opposed turn arrows in the center.','Convert four lanes to two through lanes and one shared turn lane. Preserve paved width. Verify the width freed and how turning movements work.','two way left turn lane TWLTL'],
      ['planted-median','Planted median','A central planted band separates directions of travel and can hold landscape or a crossing point.','A continuous median can interrupt access to side streets. Trees may block sight lines.','Compare the green center with the edge widths in the other plans.','Use spare road width for a planted median. Preserve the two through lanes and check where turns and crossings need breaks.'],
      ['cycle-reallocation','Road space for cycling','Dividing released width between both outside edges creates one cycling strip per direction.','A painted strip leaves crossing and overtaking conflicts unresolved. Additional separation needs its own width.','Track how changing lane width affects both green strips.','Turn the outer road space into two directional bicycle lanes. Keep the curb limits. Measure the strips and reserve any required buffers separately.']
    ],draw:roadDiet
  });

  function sidewalk(d,[mode,w,reserve]){
    const q=36,base=82,usable=w-reserve-1.6;
    const blocks=[
      [reserve,usable,1,.6],[reserve*.4,usable+reserve*.6,1,.6],
      [.8,usable,reserve,.8],[.8,usable,.8,reserve]
    ][mode];
    const starts=blocks.map((_,i)=>base+q*blocks.slice(0,i).reduce((a,b)=>a+b,0));
    d.box(16,54,688,338,d.road);
    d.box(16,54,688,28,d.wall);
    for(let i=0;i<6;i++)d.box(55+i*111,56,60,25,d.slate,1,d.roof,2);
    const labels=['Shop edge','Clear walk','Furniture','Curb strip'];
    const tones=[d.lot,'#c4e6d9',d.walk,d.grass];
    for(let i=0;i<4;i++)d.box(16,starts[i],688,blocks[i]*q,tones[i],0,d.cream,1);
    const zone=i=>starts[i]+blocks[i]*q/2;
    if(mode===0)n(5,i=>{
      const x=113+i*94,y=zone(0);
      d.dot(x,y,13,d.white,d.dim,1);d.box(x-22,y-6,7,12,d.wall);d.box(x+15,y-6,7,12,d.wall);
    });
    for(let i=0;i<6;i++){
      const x=84+i*93,y=zone(2);
      if(i%2)d.canopy(x,y,Math.min(24,blocks[2]*q*.47));
      else d.box(x-20,y-8,40,16,d.wall,3);
    }
    if(mode===3)n(5,i=>d.car(70+i*114,zone(3),76,31,d.cream));
    d.trace([[35,zone(1)],[604,zone(1)]],d.teal,6,78,40);
    d.measure(663,starts[1],663,starts[2],dec(blocks[1],2)+' m',72);
    d.badge(364,zone(mode),labels[mode],d.ink);
    d.car(455,base+w*q+27,62,27,d.sun);
    return ['Total cross section   '+w+' m','Clear walk   '+dec(blocks[1],2)+' m'];
  }
  study({
    name:'Sidewalk zones',q:'Why does a wide pavement still leave so little room to walk?',selector:'Give space to',
    fields:[['Total edge width/5.5 7.5 0.5/ m',6.5],['Depth to allocate/1.5 2.5 0.25/ m',2]],
    links:[["NACTO · Sidewalk zones","https://nacto.org/publication/urban-street-design-guide/street-design-elements/sidewalks/sidewalk-zones/"],
    ["GDCI · Sidewalks","https://globaldesigningcities.org/publication/global-street-design-guide/designing-streets-people/designing-for-pedestrians/sidewalks/"],
    ["NACTO · Curb management","https://nacto.org/program/reimagining-city-streets/multimodal-streets/curb-management/"]],
    note:'Separate the usable walking band from the total width',
    detail:'Street guides distinguish the frontage, clear path, furniture strip and curbside buffer. This sketch includes all four in the edge budget. It reserves a combined 1.6 m for two secondary strips and allocates the chosen depth to a selected use. The balance goes to walking. The through priority case keeps 40% of the allocated depth by the building and returns 60% to walking. Icons and dimensions are schematic.',
    tryIt:'Set 6.5 m total and reserve 2 m. Shift from a cafe frontage to through movement. The clear walk gains 1.2 m because 0.8 m remains beside the building.',
    verify:'Measure the narrowest unobstructed walking width with furniture, planting and door movement included. Check the continuous route at both ends.',
    rows:[
      ['frontage-zone','Frontage zone','Space next to doors can accommodate displays or cafe seating without placing them on the walking line.','An occupied chair or door swing can extend past its marked boundary.','Find the tables between the storefronts and the green walk.','Reserve space for cafe use beside the wall. Keep the outer boundary fixed. Check the path with seats pulled away from tables.'],
      ['clear-path','Pedestrian through zone','A continuous clear band lets people pass through without weaving around furniture.','A wide middle section cannot compensate for a pinch at a doorway or pole.','The moving dot follows the retained walk.','Enlarge the pedestrian through zone. Preserve access to doors and a separate furniture band. Check continuous width at every obstruction.','sidewalk clear width pedestrian clear path'],
      ['furniture-zone','Street furniture zone','A strip for trees, lights and benches consolidates obstacles along one edge.','Root growth, people on benches and opening doors can occupy more space than the symbols show.','Locate the trees and seats between the green path and the curb.','Group trees and benches in a furniture strip. Preserve the walk. Check the occupied envelope around every bench and planting pit.'],
      ['buffer-zone','Curbside buffer zone','An extra curbside strip separates the walking path from moving vehicles and can host selected curb uses.','Parking introduces opening doors and can obscure crossings. A buffer with cars is not clear walking space.','Find the row of light cars below the furniture strip.','Add a distinct curbside buffer. Preserve the clear walk and test the adjacent parking, loading and crossing areas separately.']
    ],draw:sidewalk,move:true
  });
})();
