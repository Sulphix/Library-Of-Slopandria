(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study}=town;
  function location(mode,offset,cars){
    const fromEdge=offset+(mode===2?22:0);
    const room=Math.floor(fromEdge/6);
    return {fromEdge,toFront:fromEdge+(mode===0?0:13),excess:mode===0?0:Math.max(0,cars-room)};
  }
  function siting(d,[mode,offset,cars]){
    const {fromEdge,toFront,excess}=location(mode,offset,cars);
    const center=356,near=center-48,far=center+48,q=6,edge=mode===0?near:far;
    const front=mode===0?edge-fromEdge*q:edge+fromEdge*q+78;
    d.paving(16,54,688,338);
    d.box(near,54,far-near,338,d.road);
    d.box(16,126,688,151,d.road);
    d.dash([[16,201],[near,201]]);
    d.dash([[far,201],[704,201]]);
    for(const x of [near,far]){
      for(let j=0;j<10;j++)d.box(x-12,130+j*15,24,8,d.cream);
    }
    for(const x of [140,527])d.arrow([x+72,164],[x,164],d.white);
    d.box(near,202,far-near,75,'#f3c44870',1,d.sun,1.3);
    d.box(front-78,273,78,8,d.sun);
    d.car(front-39,250,78,40,d.cool,0,true);
    d.arrow([front-57,250],[front-21,250],d.white,2,7);
    for(let i=0;i<cars;i++){
      const x=front-78-(i+.5)*36;
      d.car(x,250,30,18,i<cars-excess?d.cream:d.route);
    }
    d.badge(115,79,['Before corner','After corner','Farther along'][mode]);
    d.measure(Math.min(front,edge),313,Math.max(front,edge),313,toFront+' m',64);
    d.badge(556,357,excess?'Queue exceeds room':'Queue outside box',excess?d.route:d.pine);
    d.badge(145,357,'13 m bus   ·   Eastbound',d.slate);
    return [toFront+' m from front to crossing',excess?excess+' car spaces short':'Junction clear in sketch'];
  }
  study({
    name:'Stop placement',q:'Which side of the junction can hold vehicles waiting behind the bus?',selector:'Location',
    fields:[['Stop offset/3 10/ m/Gap from crossing to bus. The mid-block option adds 22 m.',6],['Following cars/1 4',3]],
    links:[["NACTO · Stop placement at junctions","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-design-factors/stop-placement-intersection-configuration/"],
    ["NACTO · Stop principles","https://nacto.org/publication/transit-street-design-guide/stations-stops/station-stop-principles/"],
    ["NACTO · Boarding bulb","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-configurations/boarding-bulb-stop/"]],
    note:'Count how much of a queue fits beyond the corner',
    detail:'NACTO describes the effects of stopping before or after a crossing and of moving mid-block for a destination. Here the bus occupies 13 m and each following car needs a full 6 m including gaps. Red means a whole space does not fit between crossing and bus. It shows a storage shortfall, regardless of where a driver would actually wait. Width is exaggerated.',
    tryIt:'Set three cars and a 6 m gap. Compare the storage shortfall on the far side with how far someone by the front door must walk back to a crossing.',
    verify:'Locate the front door, crossing and back of the vehicle. Check available storage against queue length and trace access for passengers on both sides of the street.',
    rows:[
      ['near-side-stop','Near-side stop','A bus that stops before the intersection leaves the next block open. Following vehicles wait on the approach.','The stop can occupy space needed by turning traffic. A signal can require the bus to stop again.','The bus front lies just before the first crossing and all cars trail to the left.','Place the stop before the intersection. Preserve a clear crossing. Confirm that the queue sits on the approach and show potential turning conflicts.'],
      ['far-side-stop','Far-side stop','A bus can clear the junction before boarding. This can simplify coordinating its approach with a signal.','A short gap behind a stopped bus leaves little room for vehicles that follow it across.','Count the pale cars that fit and the red cars that need space elsewhere.','Move the stop beyond the crossing. Keep the vehicle length and queue demand. Check storage before any part of the junction would be occupied.'],
      ['midblock-stop','Mid-block stop','A stop farther into the block can serve a destination between intersections and give a queue more room.','The nearest marked crossing can become inconvenient. A new crossing may need to be provided.','Compare the distance from the bus front back to the marked crossing.','Place an in-lane stop near the mid-block entrance. Retain the junction. Measure the path to a crossing and show the queue behind the bus.']
    ],draw:siting
  });

  function laneView(d,[mode,vehicles,drives]){
    const curb=mode===0,offset=mode===1,median=mode===2,contra=mode===3;
    const issue=median?'Crossing to center stop':contra?'Reverse running lane':offset?'Cross lane to park':'Curb access crosses lane';
    const busY=[300,259,245,144][mode];
    d.paving(16,54,688,338);
    d.box(16,120,688,204,d.road);
    const busLane=y=>d.box(16,y-22,688,44,'#974d3a');
    if(median){
      busLane(199);busLane(245);
      for(const y of [168,276]){
        d.box(16,y-8,688,16,d.grass);
        d.box(331,y-8,142,16,d.cream);
        d.box(333,y-8,136,4,d.sun);
      }
      d.car(389,199,89,29,d.cream,180,true);
      for(let j=0;j<4;j++)d.box(437,282+10*j,26,6,d.cream);
      d.arrow([450,343],[450,270],d.ink,3);
    }else{
      busLane(busY);
      if(offset){
        d.box(16,281,688,43,d.slate);
        d.box(324,281,146,49,d.walk,9);
        for(const x of [254,527])d.car(x,302,46,19,d.roof);
      }
      d.line([[16,contra?169:222],[704,contra?169:222]],d.sun,2);
    }
    const southY=median?304:curb?250:offset?238-18:277;
    const northY=median?144:contra?204:171;
    for(let i=0;i<vehicles;i++){
      d.car(52+i*586/(vehicles-1),southY,42,19,i%2?d.cream:d.roof);
      d.car(62+i*595/(vehicles-1),northY,44,21,i%2?d.roof:d.cream,contra?0:180);
    }
    for(const x of [78,220,542,623])d.arrow([x+(contra?31:0),busY],[x+(contra?0:31),busY],d.white,3);
    d.car(386,busY,93,30,d.cool,contra?180:0,true);
    if(curb||contra)d.box(321,contra?117:319,151,7,d.sun);
    if(offset)d.box(326,281,141,7,d.sun);
    const side=contra?-1:1;
    for(let i=0;i<drives;i++){
      const x=[158,580,59,665][i];
      const y=contra?120:324;
      d.box(x-15,contra?54:y,30,68,d.road);
      d.arrow([x,y+side*42],[x,y-side*(median?17:offset?111:72)],d.sun,3);
    }
    d.badge(369,81,issue);
    d.badge(354,365,contra?'Bus west   ·   Cars east':'Bus east on lower side',d.slate);
    return [drives+' curb openings at bus side',median?'0 reach transitway':drives+' cross bus traffic'];
  }
  study({
    name:'Transit lanes',q:'Why move a bus lane away from the curb or run it against other traffic?',selector:'Running way',
    fields:[['Cars per row/2 10',5],['Curb openings/1 4',2]],
    links:[["Denver DOTI · Bus priority treatments","https://www.denvergov.org/files/assets/public/v/3/doti/documents/programsservices/micromobility/transit/doti-bus-priority-treatments.pdf#page=6"],
    ["NACTO · Street with offset bus lanes","https://nacto.org/publication/transit-street-design-guide/transit-streets/two-way-streets/offset-bus-lane-street/"],
    ["NACTO · Center transitway","https://nacto.org/publication/transit-street-design-guide/transit-lanes-transitways/transitways/center-transitway/"],
    ["NACTO · Contraflow bus lane","https://nacto.org/publication/transit-street-design-guide/transit-lanes-transitways/transit-lanes/contraflow-transit-lane/"]],
    note:'Follow access paths to the curb',
    detail:'Denver DOTI and NACTO show how transit lanes relate to other street uses. In this sketch the same number of curb accesses lead to the closest general lane. Gold arrows identify possible crossings, regardless of when anyone uses them. Red denotes reserved transit space. Only the center example shows a second bus direction. Lane counts and widths are illustrative.',
    tryIt:'Set four openings. Compare which movements reach the red path, then find how someone would reach a median stop.',
    verify:'Track a bus, a person boarding and a vehicle using every permitted driveway. Mark path crossings and direction changes separately.',
    rows:[
      ['curb-bus-lane','Curbside bus lane','Reserving the outside lane lets a bus approach a sidewalk stop directly.','Driveways and turning movements across the curb lane can interrupt a bus. Loading space has to move or change hours.','Follow the yellow arrows from the lower sidewalk through the red band.','Give the outside lane to buses. Keep driveway positions. Mark every access that crosses the lane and show where loading could go.'],
      ['offset-bus-lane','Offset bus lane','Setting the bus lane one strip in leaves parking or loading along the curb and room for a boarding bulb.','Drivers still need to reach curb activity across the bus lane. Oversized or double-parked vehicles can block it.','The parked cars and boarding extension sit between sidewalk and bus.','Leave an outside strip for loading and a stop bulb. Preserve bus alignment. Trace every movement across the offset lane.','floating bus lane'],
      ['median-transitway','Center transitway','Reserved lanes down the middle remove ordinary curb access from the bus path.','Passengers must reach a center platform. Side-street turns and the extra space required can be difficult.','The gold driveway arrows stop outside the green strips. Find the dark arrow crossing to the platform.','Move both transit directions between separated medians. Keep curb access. Show how riders reach a compatible door side and flag turns across the transitway.','median bus rapid transit central busway'],
      ['contraflow-bus','Contraflow bus lane','One lane lets buses return along a street where ordinary traffic only moves the other way.','People crossing or pulling out may overlook the reverse movement. Junctions need a legible transition.','Read the white arrows on the upper lane against the direction of car headlights.','Reserve a westbound lane on an otherwise eastbound street. Preserve local access. Mark direction, boarding edge and each unexpected crossing.']
    ],draw:laneView
  });
  town.stopLocation=location;
})();
