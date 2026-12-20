(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study,clamp}=town;
  const green='#197d64';
  // This plan deliberately exaggerates width relative to length so that the
  // separator, traffic and driveway openings remain legible on a phone.
  function protection(mode,count,opening){
    const gap=(66-count*opening)/(count+1);
    const intervals=n(count+1,i=>[i*(gap+opening),gap]);
    return {intervals,crossed:count*opening,kerb:gap*(count+1),bays:mode===3?(count+1)*Math.floor(gap/6):0};
  }
  function bikeEdge(d,[mode,width,count,opening]){
    const {intervals,crossed,bays}=protection(mode,count,opening);
    const bottom=290,top=bottom-17*width,side=[0,17,17,55][mode],edge=top-side;
    d.box(16,54,688,338,d.road);
    d.box(16,54,688,36,d.ground);
    d.paving(16,bottom,688,102);
    for(let i=0;i<5;i++){
      const x=58+i*144;
      d.arrow([x,113],[x+42,113],d.cream,3,11);
      if(i%2)d.car(x+17,145,54,24,d.roof);
    }
    const routeY=(top+bottom)/2;
    d.box(16,top,688,bottom-top,green);
    d.line([[16,top],[704,top]],d.white,2);
    for(let i=0;i<intervals.length;i++){
      const [begin,len]=intervals[i];
      const x=30+begin*10,w=len*10;
      d.canopy(x+w*.5,337,Math.min(w*.22,22));
      if(mode){
        d.line([[x,edge],[x+w,edge]],d.white,2);
        for(let l=x+3;l<x+w-12;l+=13)d.line([[l,top-3],[l+10,top-14]],d.white,1.8);
        if(mode===2){
          d.box(x+3,edge+3,w-6,11,d.edge,3);
          for(let l=x+11;l<x+w-5;l+=26)d.dot(l,edge+9,4,d.white,d.sun,2);
        }
        if(mode===3){
          const spots=Math.floor(len/6);
          n(spots,j=>d.car(x+(j+.5)*w/spots,edge+19,50,24,[d.cream,d.roof,d.cool][(i+j)%3]));
        }
      }
      if(i<count){
        const l=x+w,o=opening*10,m=l+o/2;
        d.box(l,edge,o,392-edge,d.road);
        d.box(l,bottom,o,36,'#ceb99e');
        d.box(l,top,o,bottom-top,'#397e71');
        for(const y of [top+2,bottom-2])d.dash([[l,y],[l+o,y]],d.white,2.4,[4,5]);
        d.arrow([m,357],[m,edge-12],d.sun,3,10);
        d.dot(m,routeY,11,d.sun);
      }
    }
    d.trace([[28,routeY],[692,routeY]],d.route,4,91);
    d.badge(159,77,'66 m of cycle route');
    d.badge(560,77,['Paint line','Striped buffer','Posts + low curb','Parking + buffer'][mode]);
    d.badge(140,368,'Bike strip   '+dec(width)+' m',d.ink);
    return [dec(crossed)+' m through driveways',mode===3?bays+' car bays in strips':dec(66-crossed)+' m between openings'];
  }
  study({
    name:'Bikeway edges',q:'What sits between a rider and moving traffic?',selector:'Separation',title:'Street detail',
    fields:[['Bicycle strip/1.6 3.2 0.2/ m/Nominal painted width. Gutters and clearances are omitted.',2.2],
      ['Driveways/1 5',3],['Opening width/3 6 0.5/ m',4]],
    links:[["NACTO · Constrained bike lanes","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/bikeways-on-low-speed-low-volume-streets/constrained-bike-lanes/"],
    ["NACTO · Types of separation","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/protected-bike-lanes/separating-protected-bike-lanes/"],
    ["NACTO · Protected lanes and directions","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/protected-bike-lanes/designing-protected-bike-lanes/"]],
    note:'Check the interruptions along the route',
    detail:'NACTO distinguishes a painted buffer from a physical separator. A parking row adds door and visibility constraints. Here each driveway cuts the strips at right angles. Widths are exaggerated relative to the 66 m frontage. Car bays are full 6 m segments counted separately in each uninterrupted piece. Actual access and clearance rules can remove more spaces.',
    tryIt:'Start with three 4 m entrances. Switch from paint to a parking row, then increase the number of openings. Look for fragments too short to fit a car.',
    verify:'Trace the cycle route in both directions of view. Identify every crossing and separately count continuous separator lengths and any full parking spaces.',
    rows:[
      ['painted-bike-lane','Painted bike lane','A stripe assigns part of the street to cycling while leaving the surface continuous.','A driver can still stop across it. A stripe offers little protection where traffic is fast or heavy.','Look at the single white line on the traffic side of the rider.','Show the cycle strip with paint. Preserve the sidewalk and driveways. Mark each location where a vehicle crosses the strip.','conventional bike lane bicycle lane'],
      ['buffered-bike-lane','Buffered bike lane','A hatched band spends extra width on distance from the moving lane.','The stripes remain traversable. Loading or turning movements can still erase the gap.','Find the diagonal hatch between white lines. Compare it with the single stripe.','Reserve a painted buffer by taking space from the traffic side. Preserve the bicycle strip. Check that the buffer stops at each access.'],
      ['protected-bike-lane','Protected bike lane','A low curb and upright markers make a physical edge between vehicles and riders.','Openings interrupt that edge. Hardware can also narrow usable width and complicate cleaning.','Follow the row of dots and count the gaps with yellow arrows.','Model a low separator with visible posts. Keep the cycling alignment and driveway access. Inspect each gap and the maintenance path.','cycle track bollards separated bikeway'],
      ['parking-protected','Parking protection','Moving parked cars to the traffic side places a row of vehicles between riders and moving cars.','Opening doors and sight obstructions at driveways introduce new conflicts. Protection also changes with occupancy.','The hatched strip stays next to the rider. Cars fit only within the unbroken rows.','Place parking outside the bike lane. Preserve the buffer and sidewalk. Count full bays and flag door zones and hidden approaches.']
    ],draw:bikeEdge,move:true
  });

  function direction(mode,run,depth){
    const west=mode===0?run+2*depth:run;
    return {west,detour:west-run,ratio:west/run};
  }
  function way(d,[mode,run,depth]){
    const {west,detour}=direction(mode,run,depth);
    const q=2.2,L=360-run*q/2,R=720-L,T=224-depth*q/2,B=448-T;
    const rect=[[L,B],[R,B],[R,T],[L,T],[L,B]];
    d.lotGrid(16,54,688,338,62);
    d.line(rect,d.walk,83);
    d.line(rect,d.road,63);
    for(const [a,b] of [
      [[306,B-8],[410,B-8]],[[410,T],[306,T]],[[L,T+28],[L,B-28]],[[R,B-28],[R,T+28]]
    ])d.arrow(a,b,d.white,3,10);
    for(const x of [L+.23*(R-L),L+.73*(R-L)])d.car(x,B-6,42,18,d.roof);
    if(mode){
      const curb=mode===1?B-23:B+11;
      d.line([[L,curb],[R,curb]],green,16);
      d.line([[L,curb+9],[R,curb+9]],d.white,1.8);
    }
    d.line([[L,B+27],[R,B+27]],green,14);
    for(const x of [L+.24*(R-L),L+.52*(R-L),L+.8*(R-L)])d.arrow([x-17,B+27],[x+17,B+27],d.white,2,7);
    const y=mode===1?B-23:B+11;
    const path=mode?[[R,y],[L,y]]:[[R,B],[R,T],[L,T],[L,B]];
    d.trace(path,d.route,4,92);
    d.dot(...path[0],6,d.sun,d.ink,1.5);
    d.arrow([L+(mode?19:0),path.at(-1)[1]-(mode?0:19)],path.at(-1),d.route,3,10);
    d.badge(360,223,run+' × '+depth+' m block');
    d.badge(360,76,'Westbound bicycle trip',d.ink);
    return [west+' m to return west',detour?'Extra distance   '+detour+' m':'Both directions on lower street'];
  }
  study({
    name:'One-way streets',q:'Why does the return ride circle an entire block?',selector:'Bicycle access',
    fields:[['Street length/100 245 5/ m',180],['Block depth/55 105 5/ m',80]],
    links:[["NACTO · Bikeway operations","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/design-controls-for-bicycle-facilities/bikeway-operations/"],
    ["NACTO · Protected lanes and directions","https://nacto.org/publication/urban-bikeway-design-guide/designing-bikeways-for-all-ages-and-abilities/protected-bike-lanes/designing-protected-bike-lanes/"]],
    note:'Read permissions by mode and by direction',
    detail:'NACTO describes contraflow and two-way protected facilities on one-way streets. In the example, motor traffic follows the white road arrows. The red line shows a westbound return between the same two junctions. Distances follow centerlines, ignoring lateral shifts. Both end connections would require design.',
    tryIt:'Increase block depth in the one-way example. Compare that penalty with two options that allow the reverse trip on the same street.',
    verify:'Route the round trip from both ends. Preserve one-way motor flow and explicitly mark every transition into and out of a cycle facility.',
    rows:[
      ['one-way-pair','One-way pair','Two parallel streets carry opposite flows. Riders following the same rule as cars must use the other street for the trip back.','Long cross streets turn a short return into a large detour. The loop assumes every connection is usable.','Start at the gold point on the lower right. The red route takes three sides.','Make reciprocal one-way streets around one block. Keep endpoints fixed. Measure outward and return lengths separately.','couplet one way detour'],
      ['contraflow-bike-lane','Contraflow bike lane','Giving reverse bicycle traffic its own side of a one-way street removes the return detour.','People turning or crossing may only look in the usual traffic direction. The ends need explicit connections.','Westbound red and eastbound white bike arrows now run along opposite curbs.','Keep cars one way and provide a contraflow cycling link. Preserve the outbound path. Check for unexpected movements at both junctions.','contra flow cycling exceptions'],
      ['bidirectional-cycle-track','Two-way cycle track','Placing both riding directions together uses a single street edge for the entire return journey.','On the opposite side, destinations can require an extra crossing. Each driveway along the track meets riders from both directions.','Compare where the two green strips meet the lower curb. The return length matches contraflow.','Combine both bicycle directions on the lower curb. Preserve motor direction. Trace each end connection and identify any added crossings.','bidirectional bikeway']
    ],draw:way,move:true
  });
  Object.assign(town,{protection,direction});
})();
