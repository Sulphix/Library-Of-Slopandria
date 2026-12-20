(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study}=town;
  const green='#1f8064';
  function stopLength(bus,zone){
    return {spare:Math.max(0,zone-bus),short:Math.max(0,bus-zone),served:Math.min(bus,zone)};
  }
  function stopView(d,[mode,bus,zone,num]){
    const {spare,short}=stopLength(bus,zone);
    const q=11,l=360-zone*q/2,r=720-l,b=mode===1?238:180;
    const curb=b+23;
    d.box(16,54,688,338,d.road);
    d.dash([[16,140],[704,140]]);
    d.arrow([614,114],[665,114],d.cream);
    if(mode===0)d.paving(16,203,688,189);
    if(mode===1||mode===2){
      d.paving(16,261,688,131);
      d.box(16,203,688,58,d.slate);
      const left=l-(mode===1?82:0),right=r+(mode===1?82:0);
      if(mode===1)d.box(left,203,right-left,58,d.road);
      if(mode===2)d.box(l,203,zone*q,65,d.walk,6);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const x=side<0?left-47-i*72:right+47+i*72;
        if(x>36&&x<684)d.car(x,232,54,24,i%2?d.cream:d.roof);
      }
    }
    if(mode>=3){
      d.paving(16,203,688,189);
      if(mode===3){
        d.box(16,203,688,58,d.slate);
        d.box(l,203,zone*q,58,d.walk,12);
        for(const x of [70,142,578,650])d.car(x,232,52,22,d.roof);
      }
      const y=mode===3?261:203;
      d.box(16,y,688,38,green);
      for(const x of [84,140,549,605])d.arrow([x,y+19],[x+37,y+19],d.cream,2);
      if(mode===3){
        for(let i=0;i<4;i++)d.box(r-32,y+2+i*9,28,5,d.white);
        d.arrow([r-18,328],[r-18,249],d.route,3);
      }else{
        d.box(l,y,zone*q,38,'#b3cfa9');
        for(let x=l;x<r-9;x+=14)d.box(x,y+5,7,28,d.white);
        d.badge(112,275,'Bikes wait here',d.slate);
        d.arrow([l-11,y+15],[l-11,y+33],d.sun,3);
      }
    }
    d.box(l,curb-3,zone*q,8,d.sun);
    d.measure(l,343,r,343,zone+' m stop',103);
    if(mode===1){
      d.dash([[25,180],[l-82,180],[l+5,b],[r-5,b],[r+82,180],[696,180]],d.cream,4,[9,8]);
    }else{
      d.dash([[25,b],[695,b]],d.cream,4,[9,8]);
    }
    const waitingY=curb+(mode===4?55:22);
    const cols=Math.ceil(num/2);
    for(let i=0;i<num;i++){
      const x=l+13+((i%cols)+.5)*(zone*q-50)/cols,y=waitingY+Math.floor(i/cols)*16;
      d.dot(x,y,5.4,i%3?d.slate:d.house,d.ink,1.3);
    }
    d.car(360,b,bus*q,39,d.cool,0,true);
    for(const side of [-1,1]){
      const x=360+side*bus*q*.34;
      d.box(x-6,b+14,12,5,d.sun);
      if(mode===4)d.arrow([x,curb+44],[x,curb+6],d.route,3);
    }
    if(short){
      for(const x of [360-bus*q/2,r])d.box(x,b-20,short*q/2,40,'#b8372388',2,d.route,2);
    }
    d.badge(137,82,bus+' m bus   ·   '+num+' waiting');
    d.badge(553,82,['Straight path','Two lateral shifts','Curb reaches bus','Bikes behind stop','Bikes cross stop'][mode]);
    return [mode===1?'Bus leaves through lane':'Bus stays in through lane',short?short+' m beyond stop':spare+' m spare along bus'];
  }
  study({
    name:'Transit stops',q:'Why does one bus stop in the travel lane while another pulls aside?',selector:'Boarding edge',
    fields:[['Bus length/9 18/ m',13],['Stop length/12 25/ m/Usable parallel edge. No additional taper or clearance allowance.',19],['People waiting/2 10',7]],
    links:[["NACTO · In-lane sidewalk stop","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-configurations/in-lane-sidewalk-stop/"],
    ["NACTO · Pull-out stop","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-configurations/curbside-pull-out-stop/"],
    ["NACTO · Boarding bulb","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-configurations/boarding-bulb-stop/"],
    ["NACTO · Boarding islands","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/transit-stops/boarding-islands/"],
    ["NACTO · Shared boarding areas","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/transit-stops/shared-boarding-areas/"],
    ["NACTO · In-lane platform length","https://nacto.org/publication/transit-street-design-guide/stations-stops/stop-design-factors/platform-length-in-lane-stops/"]],
    note:'Compare the path of a bus with the path to its doors',
    detail:'NACTO describes pull-outs, in-lane stops and two ways to carry a cycle route through a stop. The gold segment measures only the available straight edge against one centered vehicle. Red ends show any overhang. The drawing omits actual ramps, waiting footprints, approach tapers and access dimensions. Dots denote riders, not a capacity standard.',
    tryIt:'Try an 18 m bus with a 12 m stop. Find the overhang. Increase the edge until the bus fits, then compare the paths of people walking and cycling at the last two stops.',
    verify:'Check the full vehicle against the usable straight edge, trace a continuous path to each door and identify every change of lane or crossing required.',
    rows:[
      ['inline-bus-stop','In-lane stop','With the curb already beside the travel lane, a bus can board there and continue straight.','Passengers share the sidewalk with through walkers. Other vehicles may queue behind the stopped bus.','Follow the dashed line beside the sidewalk. The bus stays on it.','Place a straight in-lane stop against the sidewalk. Preserve the travel lane. Verify edge length and mark any queue or walking obstruction.'],
      ['pull-out-stop','Bus pull-out','A recess gives a stopped bus a place outside the through lane. The dashed path bends in and back out.','A driver may have to wait for a gap to return. A full vehicle length alone leaves no space for the two shifts.','The middle of the dashed route sits between parked cars.','Recess the stop beside the parking row. Preserve through traffic. Check both tapers and the route back into traffic.','layby bus bay'],
      ['boarding-bulb','Boarding bulb','Filling part of a parking row with sidewalk brings the waiting area up to a bus in the through lane.','It takes curb space away from loading or parking. Vehicles can still wait behind the bus.','Find the pale projection between parked cars. The bus path is straight.','Extend the sidewalk through the parking row to create a bus bulb. Keep the route straight. Count displaced curb space and verify both doors can reach the platform.'],
      ['boarding-island','Boarding island','A separate platform lets a cycle lane pass behind waiting passengers. Riders cross the cycle lane to reach it.','The crossing must be easy to detect and usable by people with different access needs. A thin island can fail when crowds grow.','The dark dots wait between the green lane and bus. Follow the red arrow onto the island.','Put a boarding island between bus and cycle routes. Preserve both alignments. Mark the walking crossing and inspect space at each door.','floating bus stop bike bypass'],
      ['shared-boarding','Shared boarding area','A sidewalk-level cycle route crosses the boarding area itself. Riders wait on the sidewalk until the bus arrives.','This depends on riders yielding to people boarding or leaving the bus. Frequent buses or crowded stops can occupy the route for long periods.','Two red boarding arrows cross the striped cycle route. Compare with the separate island.','Mark the shared boarding surface and bicycle waiting point. Keep the sidewalk route intact. Verify where entering and exiting passengers cross.','bus stop boarder']
    ],draw:stopView
  });
  town.stopLength=stopLength;
})();
