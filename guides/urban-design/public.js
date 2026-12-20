(() => {
  'use strict';
  const town=window.guide.city,{n,dec,dist,mix,clamp,study}=town;

  function square(mode,area){
    const ratio=[1,.6,6,3][mode];
    const h=Math.sqrt(area/ratio);
    return {w:ratio*h,h,edge:2*h*(1+ratio)};
  }
  function spaceDraw(d,[mode,area,t]){
    const {w,h,edge}=square(mode,area),l=360-w*3,top=223-h*3,W=w*6,H=h*6;
    d.lotGrid(16,54,688,338,44);
    d.box(16,top+H+9,688,28,d.road);
    d.dash([[16,top+H+23],[704,top+H+23]],d.cream);
    if(mode===0){
      d.box(l-42,54,28,338,d.road);d.box(l+W+14,54,28,338,d.road);
      d.box(16,top-38,688,26,d.road);
    }
    if(mode===1){
      d.block(l-58,top-24,48,H+28);
      d.block(l+W+10,top-24,48,H+28);
    }
    if(mode===2){
      d.box(l-42,54,28,338,d.road);d.box(l+W+14,54,28,338,d.road);
    }
    if(mode===3)d.ripples(16,54,688,top-54);
    d.box(l-6,top-6,W+12,H+14,d.walk,4);
    if(mode===0||mode===3)d.paving(l,top,W,H,16);
    else d.box(l,top,W,H,d.grass);
    d.box(l,top,W,H,null,1,d.teal,1.8);
    if(mode===1){
      d.line([[360,top+H],[360,top+H*.22]],d.walk,16);
      for(let i=0;i<t;i++)for(const side of [-1,1])d.canopy(360+side*W*.32,top+H*(i+.5)/t,10);
      d.box(344,top+H*.2,32,8,d.wall,1);
    }else{
      d.line([[l+4,223],[l+W-4,223]],d.walk,14);
      for(let i=0;i<t;i++)for(const side of [-1,1])d.canopy(l+W*(i+.5)/t,223+side*H*.33,10);
    }
    if(mode===0){
      d.dot(360,223,21,d.lot,d.ink);d.dot(360,223,16,d.water);d.dot(360,223,4,d.white);
      for(let i=0;i<5;i++)d.dot(310+18*i,257+(i%2)*6,4,d.route,d.cream,1);
    }
    if(mode===3){
      d.line([[l,top],[l+W,top]],d.edge,4);
      for(let i=0;i<5;i++)d.box(l+W*(i+.5)/5-11,top+6,22,6,d.wall,1);
    }
    d.badge(112,84,area+' m²',d.ink);
    d.scale(78,364,60,10);
    return [dec(w)+' m × '+dec(h)+' m   ·   Equal area','Boundary   '+dec(edge)+' m'];
  }
  town.square=square;
  study({
    name:'Public space forms',q:'How should the same patch of public land change between a square and a waterfront?',selector:'Space',
    fields:[['Public area/500 1000 50/ m²',850],['Trees per row/2 6',5]],
    links:[["Victoria · Street spaces and plazas","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/public-spaces/street-spaces-and-plazas"],
    ["Victoria · Local parks","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/public-spaces/local-parks"],
    ["Tower Hamlets · Bromley-by-Bow public spaces (PDF)","https://www.towerhamlets.gov.uk/Documents/Planning-and-building-control/LLDC/Bromley-By-Bow-SPD/Bromley-by-Bow-South-Public-Realm-Design-Manual.pdf#page=13"],
    ["Spelthorne · Pocket parks, squares and linear greens (PDF)","https://democracy.spelthorne.gov.uk/documents/s72964/Appendix%201%20-%20Spelthorne%20Design%20Code%20-%20Final%20Draft%20May%202025%20-%20compressed.pdf#page=67"]],
    note:'Hold land area still and reshape its edge',
    detail:'A park can be a destination, a link or both. The Bromley-by-Bow plan pairs a small station pocket park with an extended linear park. These fictional layouts hold area and tree count constant. Boundary length counts all four edges, even those beside buildings or water.',
    tryIt:'Set 850 m². Switch between the compact square and long green. Compare how far the ends reach, the shortest dimension and the length of edge to maintain.',
    verify:'Trace the exact area and each accessible edge. Check the narrowest dimension against the intended activities and identify entrances to adjacent streets.',
    rows:[
      ['civic-square','Civic square','A compact paved space brings several approaches together and leaves room around a shared focus.','Surrounding traffic can isolate a square. A large area of paving can be uncomfortable in hot weather.','Find the fountain and the four public edges.','Frame a compact civic square with streets and facing entrances. Preserve public area. Trace arrivals from every side and a route around the center.'],
      ['pocket-park','Pocket park','A gap between buildings can hold a short retreat with an entrance directly off the street.','With one entry, the back can become hard to see or reach. A sitting space need not work as a through route.','Follow the pale path from the street toward the deep bench.','Turn one gap into a public pocket park. Keep adjacent frontages. Verify the entrance and the line of sight toward the rear seat.'],
      ['linear-park','Linear park','Stretching a green space can connect streets while using the same amount of land.','Extra length reduces width. A ball court or gathering may no longer fit.','Inspect the narrow path strip between the two tree rows.','Connect two streets with a linear park. Preserve green-space area. Check path continuity, tree spacing and the remaining room for activities.','greenway'],
      ['promenade','Waterfront promenade','A public walking edge along the water combines a continuous journey with places to stop and look out.','Water can block approach from one side. The route still needs inland links and a site-specific edge treatment.','Trace the seats between the inland street and the water.','Turn the long public space into a waterside promenade. Keep a continuous walk and check how people reach it from the inland street.']
    ],draw:spaceDraw
  });

  function seating(d,[mode,count,depth]){
    const top=89+depth,slot=586/count;
    d.paving(16,54,688,338);
    d.box(16,54,688,56,d.grass);
    for(let i=0;i<12;i++)d.canopy(41+i*57,82,16);
    const reach=[35,76,45,69][mode];
    for(let i=0;i<count;i++){
      const left=67+slot*i,mid=left+slot/2;
      if(mode===0){
        d.box(mid-47,top,94,34,d.dim,4);
        for(let l=0;l<3;l++)d.box(mid-44,top+4+l*9,88,7,d.roof,1);
        d.box(mid-48,top-1,96,7,d.wall,2);
      }else if(mode===1){
        d.dot(mid,top+28,21,d.white,d.dim,2);
        for(let a=0;a<3;a++)d.around(mid,top+28,120*a+i*26,()=>{
          d.box(-9,26,18,18,d.roof,4,d.wall,1.6);d.box(-10,43,20,5,d.wall,1);
        });
      }else if(mode===2){
        d.box(left+5,top-21,slot-10,66,d.wall,8);
        d.box(left+6,top-20,slot-12,65,d.lot,7);
        d.box(left+12,top-17,slot-24,45,d.grass,5);
        d.canopy(mid,top,19);
      }else{
        for(let j=0;j<3;j++)d.box(left+1,top+23*j,slot-2,23,d.lot,0,d.dim,1);
      }
    }
    d.line([[81,326],[639,326]],'#b9d5c9',42);
    d.trace([[81,326],[639,326]],d.teal,4,91,64);
    d.badge(187,360,'Through path');
    const y=top+reach;
    d.dash([[56,y],[662,y]],d.rust);
    d.measure(640,y,640,305,305-y+' px',65);
    d.badge(154,79,'Planting strip');
    return [count+' seating groups','Path gap   '+(305-y)+' px'];
  }
  study({
    name:'Places to sit',q:'Can I place seating close to activity without blocking a through walk?',selector:'Seat style',
    fields:[['Seating groups/2 5',4],['Forward shift/36 125/ px',72]],
    links:[["New York City · Plaza seating, section 37-741","https://zr.planning.nyc.gov/node/18225"],
    ["Victoria · Street spaces and plazas","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/public-spaces/street-spaces-and-plazas"]],
    note:'Give people room to stay and room to pass',
    detail:'New York’s plaza guidance distinguishes benches, movable seats, seating walls, planter ledges and steps. The dashed line marks the front of a schematic furniture zone. The gap ends at the green walking strip. Include room to use the furniture and pass it. The drawing omits legs, bags and local clearance rules.',
    tryIt:'Place four benches. Replace them with sets of chairs and compare the dashed boundary. Slide both toward the path and watch the space left between them.',
    verify:'Measure from the occupied furniture envelope to the walking zone. Check companion spaces, backs and shade, and consider daily rearrangement.',
    rows:[
      ['bench','Fixed bench','A single long seat gives several people a shared outlook and a predictable position relative to the path.','It cannot turn to face a friend or move into shade when the sun changes.','The dark back stays toward the planting.','Place fixed benches beside the path. Keep a clear travel band. Verify their orientation and the occupied depth.'],
      ['movable-seats','Movable chairs','A cluster of individual seats can face a table, the walk or one another.','A pulled-out seat can extend beyond its original zone, especially near a busy path.','Compare the chairs turned around each white table.','Group movable chairs around tables. Preserve the through route and test the gap with a chair pulled out.'],
      ['planter-ledge','Seating ledge','A broad edge around a planter can provide informal seating without separate benches.','A narrow, wet or rough edge may discourage sitting. Planting needs its own depth.','Inspect the clear tan strip along the front of each planter.','Use a planter ledge as a seat. Keep the planting volume. Check the free sitting edge and circulation in front.'],
      ['seating-steps','Seating steps','Several broad tiers let a group face the same activity at different heights.','A stepped edge takes depth and needs an alternative level route and seating choices.','Count three parallel bands in each group.','Build broad seating tiers facing the plaza. Keep level access to the activity and check the front tier against the walk.']
    ],draw:seating,move:true
  });

  function stalls(mode,qty,exit){
    const a=[75,252],b=[645,exit],v=[570,exit-252],r=24,strip=15;
    const parasols=n(qty,i=>{
      const x=117+(i+.5)*(486/qty);
      const y=mode===0?230:mode===1?116:mode===2?(i%2?334:116):mix(a,b,(x-a[0])/570)[1]+(i%2?68:-68);
      const t=clamp(((x-a[0])*v[0]+(y-a[1])*v[1])/(v[0]*v[0]+v[1]*v[1]));
      return {x,y,hit:dist([x,y],mix(a,b,t))<r+strip};
    });
    return {a,b,r,strip,parasols};
  }
  function stallDraw(d,[mode,qty,exit]){
    const {a,b,r,strip,parasols}=stalls(mode,qty,exit);
    d.lotGrid(16,54,688,338,42);
    d.paving(74,76,572,298,23);
    d.line([a,b],'#9dd2c0',2*strip);
    d.dash([a,b],d.teal,3.8,[7,6]);
    for(const {x,y,hit} of parasols){
      d.dot(x+4,y+6,r,d.shadow);
      const tone=hit?d.route:d.pine;
      d.dot(x,y,r,d.white,tone,3);
      for(let i=0;i<8;i+=2){
        const point=j=>[x+Math.cos(j*Math.PI/4)*r,y+Math.sin(j*Math.PI/4)*r];
        d.poly([[x,y],point(i),point(i+1)],tone);
      }
      d.dot(x,y,5,d.sun,d.ink);
      if(hit)d.badge(x,y,'!',d.route);
    }
    d.badge(...a,'In');d.badge(...b,'Out');
    const k=parasols.filter(p=>p.hit).length;
    return ['Planned through route   ·   '+qty+' stalls',k+' intersecting the path'];
  }
  town.stalls=stalls;
  study({
    name:'Market circulation',q:'Where can market stalls fit when people cut diagonally across the square?',selector:'Stall layout',
    fields:[['Market stalls/3 8',6],['Exit position/170 290 5/ px/Move the east gate down the drawing.',205]],
    links:[["Victoria · Street spaces and plazas","https://www.planning.vic.gov.au/guides-and-resources/guides/urban-design-guidelines-for-victoria/public-spaces/street-spaces-and-plazas"],
    ["GDCI · A pedestrian plaza example","https://globaldesigningcities.org/publication/global-street-design-guide/streets/pedestrian-priority-spaces/pedestrian-plazas/example/"],
    ["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"]],
    note:'Separate the through route from the area for staying',
    detail:'Victoria’s guidance distinguishes pedestrian through-paths from activity space. Here each stall has a circular footprint. An exclamation mark appears when its center is less than the stall radius plus half the path width from the route. The test checks physical overlap only. Shoppers may need more room.',
    tryIt:'Change the exit position with the central row in place. Compare a market along the edges and a pair of rows that follow the path. Look for red exclamation marks.',
    verify:'Check each stall footprint against the full path width at both gate positions. Add space for customers and equipment before assessing circulation.',
    rows:[
      ['central-market','Central market row','A visible central row gathers stalls together but the most direct walk may cut through it.','Being visible from either entrance cannot guarantee a clear path between them.','Count red stalls where the green path runs through the row.','Align stalls through the square center. Keep the direct arrival path visible and flag any overlapping stall footprints.'],
      ['edge-market','Edge-loaded market','Placing stalls along one edge clears the middle for a diagonal walk or a second activity.','A long row may obscure shop entrances along that edge.','Trace the full unbroken route across the lower part of the plaza.','Place stalls against one edge. Preserve the central walk. Check the route and every adjacent entrance.'],
      ['split-market','Two-sided event layout','Dividing stalls between opposite edges leaves a large shared middle.','Customers may repeatedly cross the through path between the two rows.','Look at the separation between upper and lower stalls.','Distribute stalls between facing edges. Keep the central path. Identify where a customer walking between stalls will cross it.'],
      ['market-aisle','Path-aligned market aisle','Alternating stalls at a fixed offset lets the market follow a changing desire line.','Crowds beside the stalls can narrow the aisle even with clear footprints.','Move the exit and watch each stall keep its side of the path.','Offset two staggered stall lines from the entrance-to-exit axis. Preserve route width. Test a new gate position and inspect the nearest clearances.']
    ],draw:stallDraw
  });

  function reclaim(d,[mode,length,qty]){
    const left=360-length/2,right=left+length;
    d.lotGrid(16,54,688,338,45);
    d.box(16,118,688,211,d.road);d.paving(16,87,688,47);d.paving(16,313,688,53);
    d.dash([[16,224],[704,224]],d.white,2,[12,12]);
    for(let i=0;i<8;i++){
      const x=58+i*86;
      if(x<left-32||x>right+32)d.car(x,158,47,24,i%2?d.cream:d.sun);
    }
    const h=[48,179,73,73][mode];
    if(mode===3)d.paving(left,134,length,h);
    else d.box(left,134,length,h,[d.lot,'#edd5a1','#96c7b9'][mode],4,d.cream,2);
    if(mode===0)for(let x=left+4;x<right;x+=12)d.line([[x,134],[x,182]],'#a7855f',1);
    if(mode===1){
      for(const x of [left+5,right-5])for(let i=0;i<6;i++)d.box(x-4,141+28*i,8,19,d.rust,2,d.white,1);
      for(let i=0;i<9;i++)d.person(left+19+(length-40)*i/8,245+i%3*17,1.1,i%2?d.pine:d.ink);
    }
    if(mode===2)for(let x=left+7;x<right;x+=21)d.dot(x,198,5,d.rust,d.white);
    if(mode===3)d.line([[left,134],[left,207],[right,207],[right,134]],d.white,5);
    for(let i=0;i<qty;i++){
      const x=left+length*(i+.5)/qty;
      d.dot(x,156,11,d.white,d.dim,1.5);
      d.box(x-21,151,8,10,d.wall,2);d.box(x+13,151,8,10,d.wall,2);
    }
    if(mode!==1)d.car(630,263,58,27,d.rust);
    if(mode>=2)for(const x of [left+14,right-14])d.canopy(x,184,10);
    d.trace([[33,110],[685,110]],d.teal,4,0);
    d.badge(360,344,['Deck in parking lane','Event across street','Paint and posts','Rebuilt curb'][mode]);
    return [qty+' tables   ·   '+length+' px frontage','Street depth used   '+h+' px'];
  }
  study({
    name:'Reclaiming the street',q:'Can I test a public space before committing to a rebuilt street?',selector:'Intervention',
    fields:[['Length along street/290 530 20/ px',410],['Table groups/2 6',4]],
    links:[["GDCI · Parklets","https://globaldesigningcities.org/publication/global-street-design-guide/streets/pedestrian-priority-spaces/parklets/"],
    ["GDCI · Temporary street closures","https://globaldesigningcities.org/publication/global-street-design-guide/streets/special-conditions/temporary-street-closures/types-of-temporary-closures/"],
    ["GDCI · Milan’s interim plazas","https://globaldesigningcities.org/update/interim-plazas-in-the-land-of-piazzas/"],
    ["GDCI · From pop-up to permanent","https://globaldesigningcities.org/update/from-pop-up-to-permanent-five-lessons-in-tactical-urbanism/"]],
    note:'Test the footprint separately from the permanence of its edges',
    detail:'A parklet can replace curb parking. A timed closure can free the whole carriageway. Milan’s interim plazas illustrate how paint and portable furniture can test larger changes. Here the last two layouts use the same footprint and different edge treatments. Local approval, maintenance and drainage are separate tasks.',
    tryIt:'Switch from a parklet to an event. Then compare a painted trial and a rebuilt curb with matching frontage. Which tradeoffs can be tested before construction?',
    verify:'Map the retained public walk and vehicle access. Compare trial observations with the intended final footprint and document what requires a separate design review.',
    rows:[
      ['parklet','Parklet','Converting curbside spaces extends the public edge without occupying the full street.','A small deck still needs a usable connection to the sidewalk, protection, drainage and maintenance.','Follow the existing teal walking line past the deck.','Convert curb parking to a public deck. Preserve the through walk and verify how the deck connects to it.','street seats curbside seating'],
      ['open-street','Timed street closure','Closing a street segment for an event temporarily joins its two sidewalks.','A closure has to account for deliveries, bypass routes and the return to ordinary operations.','Look for the two barrier lines and activity between the sidewalks.','Stage an event across the street. Keep access for visitors on foot. Show how the closure starts and ends, including the regular street state.','open streets play street'],
      ['interim-plaza','Interim plaza','Surface markings, posts and movable furniture let a team test where the new public edge belongs.','Temporary treatments can drift or wear. Observed use depends on season and programming.','Find the line of removable posts beyond the chairs.','Mock up a public plaza with temporary markings and furnishings. Preserve the through route. Check paths, use over time and displacement before rebuilding.','tactical urbanism pilot quick build'],
      ['permanent-plaza','Permanent curb extension','A rebuilt curb gives the tested public space a continuous paved boundary.','A permanent edge is harder to change when servicing, access or drainage problems emerge.','Compare the continuous pale edge with the trial posts.','Convert the tested plaza footprint into a continuous paved edge. Preserve its usable width. Verify the final curb against the trial outline and check drainage.']
    ],draw:reclaim
  });
})();
