(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study,clamp}=town;
  const green='#1f8064';
  function angle(mode,radius,setback){
    const R=radius*10,back=setback*10,turn=mode===0?0:mode===1?back*.55:back;
    const rise=33+turn;
    // Distance from the arc center to the horizontal cycle route. At and
    // beyond the quarter turn, the car follows a vertical tangent.
    const u=clamp(1-rise/R);
    const x=406-R+R*Math.sqrt(1-u*u);
    return {R,turn,x,y:161+rise,degrees:Math.acos(u)*180/Math.PI};
  }
  function paths(d,[mode,radius,setback]){
    const {R,turn,x,y,degrees}=angle(mode,radius,setback);
    const car=[[28,161],...n(33,i=>[406-R+R*Math.sin(i*Math.PI/64),161+R*(1-Math.cos(i*Math.PI/64))]),[406,378]];
    const ride=[[30,194],[120,194],[270,y],[688,y]];
    d.paving(16,54,688,338);
    d.box(16,54,688,129,d.road);
    d.box(378,163,108,235,d.road);
    d.dash([[440,188],[440,392]]);
    d.line(car,d.road,43);
    if(mode===0){
      d.line([[32,215+setback*10],[344,215+setback*10]],d.grass,17);
      n(5,i=>d.canopy(50+i*65,215+setback*10,11));
    }else{
      d.box(28,186,235,y-183,d.ground);
      if(mode===2){
        const right=t=>Math.min(354,406-R+Math.sqrt(Math.max(0,(R-24)**2-(161+R-t)**2)));
        d.poly([[218,186],...n(10,i=>{const t=186+(y-200)*i/9;return [right(t),t];}),[273,y-14]],d.white,d.edge,1.3);
        d.poly([[248,192],[right(192)-6,192],[right(201)-6,201],[right(y-19)-6,y-19],[277,y-19]],d.grass);
      }
    }
    d.line(ride,d.white,23);
    d.line(ride,green,19);
    for(const dy of [-10,10])d.dash([[370,y+dy],[487,y+dy]],d.cream,3,[5,6]);
    d.line(car,d.white,7);
    d.line(car,d.slate,4);
    d.car(144,161,53,24,d.roof);
    d.arrow([406,328],[406,362],d.white,3);
    d.trace(ride,d.route,4,85);
    d.dot(x,y,13,d.sun,d.ink,1.5);
    d.line([[x,y],[x+38,y]],d.ink,3);
    d.line([[x,y],[x+38*Math.cos(degrees*Math.PI/180),y+38*Math.sin(degrees*Math.PI/180)]],d.ink,3);
    d.badge(x+71,y+52,Math.round(degrees)+'°',d.ink);
    d.badge(180,85,'Car turns south',d.slate);
    d.badge(566,85,'Bike goes east',d.route);
    d.badge(174,356,'Drawn shift   '+dec(turn/10,2)+' m');
    return [mode===0?'Space stays beyond cycle route':mode===1?'Partial shift into space':'Full shift around corner island',Math.round(degrees)+'° at overlap'];
  }
  study({
    name:'Bicycle crossings',q:'Why bend a bike path away from the straight road before a turn?',selector:'Alignment',
    fields:[['Turn path radius/7 14 0.5/ m/Radius of a vehicle centerline in the drawing.',10],
      ['Available verge/4 9 0.5/ m/Space beyond the original cycle route. The straight option leaves it unused.',6]],
    links:[["NACTO · Signalized intersections","https://nacto.org/publication/urban-bikeway-design-guide/designing-safe-intersections/design-strategies-for-signalized-intersections/"],
    ["NACTO · Protected intersections","https://nacto.org/wp-content/uploads/NACTO_Dont-Give-Up-at-the-Intersection.pdf#page=11"]],
    note:'Locate the crossing, then compare the tangent directions',
    detail:'NACTO describes bikeway setbacks, corner islands and visibility at turns. This example holds one quarter-circle vehicle path fixed and allocates none, 55% or all of a verge to lateral shift. The black rays mark the directions at the overlap of the two centerlines. The example strips out lane envelopes, speeds, yield space and signal control.',
    tryIt:'Set a 10 m radius and 6 m verge. Increase the shift and see where the car finishes turning before it crosses the cycle line. Then change the turn radius.',
    verify:'Overlay both centerlines and mark their tangents. Check whether a larger vehicle would cross the island or the waiting area. Review visibility and signaling separately.',
    rows:[
      ['flush-bikeway','Unshifted bike crossing','A straight cycle line is easy to follow along the main road. A turning car crosses it early in the bend.','A shallow crossing can put a rider alongside a turning vehicle. Crossing angle alone cannot predict a collision.','The green verge stays outside the cycle line. The black rays at the gold crossing make a narrow angle.','Draw the unshifted bicycle movement beside the turning lane. Preserve the turn radius. Mark the crossing point and compare headings.'],
      ['bikeway-setback','Bikeway setback','Shifting the route outward moves the meeting point farther around the vehicle turn. The two paths can meet more squarely.','An abrupt bend can make the ride awkward. Extra width may come out of walking or waiting space.','Follow the red line as it bends toward the sidewalk before the car reaches it.','Bend the track into available space before the side street. Retain the vehicle centerline. Check crossing angle and remaining clear sidewalk.'],
      ['corner-island','Protected corner island','An island fills the space between the bike bend and motor lane. It defines separate approaches to the crossing.','A large turn envelope or short setback can leave too little room for an island. The paths still cross.','Find the pale wedge inside the bend. Compare the crossing with the path that uses less verge.','Draw a corner island inside the bicycle setback. Keep the vehicle turn visible. Check swept space, waiting room and the crossing location.','protected intersection bend out']
    ],draw:paths,move:true
  });
  function windows(mode,greenTime,turnTime){
    const start=mode===0?0:mode===1?Math.floor(greenTime/2):greenTime+3;
    return {start,end:start+turnTime,overlap:Math.max(0,Math.min(turnTime,greenTime-start))};
  }
  function signals(d,[mode,greenTime,turnTime]){
    const {start,end,overlap}=windows(mode,greenTime,turnTime);
    const T=48,x=s=>141+s*11,now=(d.time*3)%T;
    const bikeNow=now<greenTime,carNow=now>=start&&now<end;
    d.box(16,54,688,203,d.white);
    d.box(16,79,688,100,d.road);
    d.box(383,138,105,116,d.road);
    d.box(16,165,688,30,green);
    const turning=[[26,122],[341,122],[372,128],[395,147],[407,171],[407,244]];
    d.line(turning,carNow?d.cream:'#8fa0a0',6);
    d.line([[26,180],[690,180]],bikeNow?d.cream:'#76a392',6);
    d.dot(407,180,13,d.sun,d.ink,1.4);
    d.car(185,122,56,28,d.roof);
    d.arrow([320,180],[366,180],d.ink,3);
    d.badge(552,115,carNow?'Turn allowed':'Turn held',carNow?d.slate:d.dim);
    d.badge(164,224,bikeNow?'Cycle allowed':'Cycle held',bikeNow?green:d.dim);
    d.box(16,254,688,138,d.cream);
    for(let i=0;i<2;i++){
      const y=274+i*42;
      d.word(i===0?'Cycles':'Turns',115,y+18,18,d.ink,680,'right');
      d.box(x(0),y,T*11,24,d.ground,4);
      d.box(i===0?x(0):x(start),y,(i===0?greenTime:turnTime)*11,24,i===0?green:d.slate,4);
    }
    if(overlap){
      d.box(x(start),270,overlap*11,74,'#fec84699',2,d.route,1.7);
      for(let j=2;j<overlap*11-6;j+=9)d.line([[x(start)+j,306],[x(start)+j+5,302]],d.route,2);
    }
    for(let j=0;j<=T;j+=8){
      d.line([[x(j),347],[x(j),353]],d.dim,2);
      d.word(j+'s',x(j),375,15,d.slate,660,'center');
    }
    d.line([[x(now),263],[x(now),348]],d.route,3);
    d.dot(x(now),265,4,d.route);
    return ['Turn window   '+start+'–'+end+' s',overlap+' s of shared permission'];
  }
  study({
    name:'Turn timing',q:'Can the paths still overlap on a plan if they get different green lights?',selector:'Permission',
    fields:[['Cycle green/12 25/ s',20],['Turn window/8 19/ s',15]],
    links:[["NACTO · Phase separation","https://nacto.org/publication/urban-bikeway-design-guide/designing-safe-intersections/signal-phasing-and-timing-strategies/contextual-guidance-for-phase-separation/"],
    ["NACTO · Signalized intersections","https://nacto.org/publication/urban-bikeway-design-guide/designing-safe-intersections/design-strategies-for-signalized-intersections/"]],
    note:'Compare intervals of permission on a shared clock',
    detail:'NACTO distinguishes permissive, partially protected and protected bicycle phasing. This 48 second loop illustrates one pair of movements at three times normal speed. The turn starts together with cycling, halfway through its green or three seconds after it ends. Other phases, clearance rules, detection, yielding and actual traffic are omitted. The timing is illustrative only.',
    tryIt:'Keep the plan fixed and switch timing. Pause the cursor in a gold band. Compare the two signs with a window where the movements take turns.',
    verify:'Show both intervals on one timeline. Compute their intersection and distinguish simultaneous permission from actual vehicle occupancy.',
    rows:[
      ['permissive-turn','Permissive turn','Opening both movements together uses the same part of a cycle for each. The two paths may be used at once.','Turning traffic may have to yield. Permission alone says nothing about whether users see one another.','The two bars start at zero. Gold marks the period of simultaneous permission.','Animate the shared green for a through bicycle and turning car. Keep their crossing point fixed. Report seconds of overlap.'],
      ['partially-protected','Partially protected phase','Holding the turn for the first part of the bicycle interval lets an initial group move without that turning movement.','People arriving later can still meet turning traffic once the hold ends.','The dark bar starts inside the green bar. Compare its gold length with the previous case.','Delay the turning interval during part of the bicycle green. Retain both window lengths. Verify when overlap first begins.','leading bicycle interval head start'],
      ['protected-bike-phase','Protected bicycle phase','Holding a conflicting turn for the full riding interval separates those two permissions in time.','The turn must fit elsewhere in the cycle. Other movements and people already inside the crossing still matter.','There is space between the two bars even though both paths still meet at the yellow dot.','Give the two intersecting movements disjoint intervals. Preserve the plan geometry. Verify zero overlap and show the time reserved between movements.']
    ],draw:signals,move:true
  });
  Object.assign(town,{angle,windows});
})();
