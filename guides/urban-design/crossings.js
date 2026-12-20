(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study,clamp,mix,span}=town;
  function crossBudget(mode,width,edge){
    const waiting=mode===1?2*edge:mode===2?edge:0;
    const steps=mode===2?2:1;
    return {waiting,stages:steps,exposed:width-waiting,longest:(width-waiting)/steps};
  }
  function stripes(d,x,y,w,h,step=12){
    const count=Math.floor(h/step);
    for(let i=0;i<count;i++)d.box(x,y+(i+.17)*h/count,w,h/count*.57,d.white);
  }
  function cross(d,[mode,width,edge]){
    const {box,walk,road,grass,cream,white,slate}=d,q=12,h=width*q,top=223-h/2,bot=223+h/2;
    const l=edge*q;
    const {exposed,stages,longest}=crossBudget(mode,width,edge);
    d.paving(16,54,688,338);
    box(16,top,688,h,road);
    for(const y of [top+l/2,bot-l/2]){
      box(16,y-l/2,688,l,slate);
      for(const x of [65,148,231,492,575,658])d.car(x,y,54,19,x%2?d.cream:d.cool,y<223?180:0);
    }
    const raised=mode===3;
    if(raised){
      box(295,top,130,h,d.house);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const x=360+side*66,y=top+(i+.5)*h/5;
        d.poly([[x,y-8],[x,y+8],[x+side*21,y]],white);
      }
    }
    d.dash([[16,223],[285,223]],d.cream);d.dash([[435,223],[704,223]],d.cream);
    if(mode===1)for(const y of [top,bot])d.box(281,y===top?top-9:bot-l,158,l+9,walk,10);
    if(mode===2){
      d.box(234,223-l/2,252,l,walk,14);
      for(const x of [241,404])d.box(x,223-l/2+3,75,l-6,grass,12);
      for(const x of [276,444])d.canopy(x,223,10);
      stripes(d,326,top,68,(h-l)/2);
      stripes(d,326,223+l/2,68,(h-l)/2);
    }else{
      const push=mode===1?l:0;
      stripes(d,326,top+push,68,h-2*push);
    }
    const start=top+(mode===1?l:0);
    d.measure(410,start,410,start+longest*q,dec(longest,2)+' m',80,d.ink);
    d.trace([[360,top-19],[360,bot+19]],d.route,4,50,33);
    d.badge(145,78,'Curb to curb  '+width+' m');
    return [dec(exposed,2)+' m across road   ·   '+stages+' '+(stages===1?'stage':'stages'),'Longest leg   '+dec(longest,2)+' m'];
  }
  study({
    name:'Pedestrian crossings',q:'How can I break one long street crossing into shorter parts?',selector:'Treatment',
    fields:[['Road width/16 21/ m',18],['Edge band/2 3 0.25/ m/Depth of each parking strip. Also sets refuge depth where used.',2.5]],
    links:[["NACTO · Crosswalks","https://nacto.org/publication/urban-street-design-guide/intersection-design-elements/crosswalks-and-crossings/conventional-crosswalks/"],
    ["NACTO · Curb extensions","https://nacto.org/publication/urban-street-design-guide/street-design-elements/curb-extensions/"],
    ["NACTO · Pedestrian safety islands","https://nacto.org/publication/urban-street-design-guide/intersection-design-elements/crosswalks-and-crossings/pedestrian-safety-islands/"],
    ["FHWA · Vertical traffic calming","https://highways.dot.gov/safety/speed-management/traffic-calming-eprimer/module-3-part-2"]],
    note:'Measure the longest continuous crossing as well as total distance',
    detail:'Curb extensions move the waiting points forward. A refuge adds an intermediate waiting point. Raising a crossing changes the level. This plan counts the length over roadway, including unextended parking bands, and excludes any refuge. The dot shows direction only. No timing, yielding or clearance check is implied.',
    tryIt:'Set the road to 18 m and its parking bands to 2.5 m. Compare 18 m in one stage, 13 m with two extensions and two legs of 7.75 m with a refuge.',
    verify:'Measure from waiting point to waiting point. Identify each exposed leg separately. Inspect sight lines, access and the actual signal stages.',
    rows:[
      ['marked-crossing','Marked crosswalk','A marked path identifies where the walking route crosses the street without moving either curb.','Paint alone leaves the full road width to cross and says little about vehicle behavior.','Follow the stripes all the way from curb to curb.','Mark the direct pedestrian line across the street. Preserve both curbs. Measure the continuous crossing and flag obstructions.'],
      ['curb-extension','Curb extensions','Extending both sidewalks into the parking bands shortens the road portion of the trip.','A bulb that reaches a moving lane can obstruct turning vehicles or cyclists.','The pale sidewalk reaches the same line as the parked vehicles.','Extend both curbs into the parking zones. Preserve through lanes and verify the resulting crossing length and turning envelopes.','kerb extensions bulb outs'],
      ['refuge-island','Pedestrian refuge island','A protected waiting place in the middle divides a long crossing into two shorter legs.','A narrow island can leave people or cycles in the road. Signals may require a different crossing sequence.','Find the pause point between the two patches of green.','Place a refuge between opposing flows. Keep the outside curbs. Measure both crossing legs and indicate the usable waiting area.','median refuge two stage crossing'],
      ['raised-crosswalk','Raised crosswalk','A marked crossing on a flat-topped rise can continue the walking level across the carriageway.','It still spans the street. Drainage, accessibility, transit and detectable edges need separate work.','The brown platform and white ramps span the original road width.','Carry the crossing over a raised table. Retain the alignment. Check its profile, markings and the full horizontal crossing distance.']
    ],draw:cross,move:true
  });

  // One line against the footprint of one parked vehicle in a plan view.
  function sight(mode,distance,gap){
    const eye=[586-distance*10,232],wait=[586,mode===2?286:334];
    const end=544-gap*10-(mode===1?86:0);
    const obstacle=[end-56,290,end,314];
    const at=y=>eye[0]+(wait[0]-eye[0])*(y-eye[1])/(wait[1]-eye[1]);
    const entry=Math.max(at(obstacle[1]),obstacle[0]);
    const exit=Math.min(at(obstacle[3]),obstacle[2]);
    return {eye,wait,obstacle,blocked:wait[1]>=obstacle[1]&&entry<=exit,entry};
  }
  function sightDraw(d,[mode,distance,gap]){
    const {eye,wait,obstacle,blocked}=sight(mode,distance,gap),[xmin,y,xmax]=obstacle;
    d.paving(16,54,688,338);
    d.box(16,108,688,210,d.road);
    d.dash([[16,195],[704,195]],d.white);
    d.box(16,280,688,38,d.slate);
    stripes(d,550,108,72,mode===2?172:210);
    if(mode===2)d.box(544,279,115,48,d.walk,7);
    if(mode===1){
      d.box(xmax+8,282,78,33,d.teal);
      for(let i=0;i<5;i++)d.line([[xmax+11+i*13,313],[xmax+29+i*13,284]],d.white,1.8);
    }
    d.car(...eye,53,24,d.sun);
    d.car(xmin+28,302,56,24,d.cream);
    d.box(xmin,y,56,24,null,1,d.ink,1.5);
    d.line([eye,wait],d.white,5);
    d.dash([eye,wait],blocked?d.route:d.pine,3,[10,5]);
    d.dot(...eye,5,d.ink,d.white);
    d.dot(...wait,8,d.teal,d.white,2);
    d.measure(eye[0],152,586,152,distance+' m',68,d.white);
    d.badge(152,81,'One sight line');
    d.badge(362,361,blocked?'Ray meets parked car':'Ray misses parked car',blocked?d.route:d.teal);
    return ['Marked parking gap   '+dec(gap+(mode===1?8.6:0))+' m',blocked?'Blocked in plan':'Clear in plan'];
  }
  study({
    name:'Visibility near crossings',q:'Can a parked van hide the person waiting to cross?',selector:'Street edge',
    fields:[['Approach distance/12 48 2/ m',24],['Base parking gap/0 8/ m/Move the near end of the white car away from the stop edge.',1]],
    links:[["NACTO · Visibility and sight lines","https://nacto.org/publication/urban-street-design-guide/intersection-design-elements/visibility-sight-distance/"],
    ["NACTO · Curb extensions","https://nacto.org/publication/urban-street-design-guide/street-design-elements/curb-extensions/"],
    ["NACTO · Unsignalized intersections","https://nacto.org/publication/urban-bikeway-design-guide/designing-safe-intersections/unsignalized-intersections/design-tools/"]],
    note:'Follow one line before drawing a whole sight triangle',
    detail:'Daylighting clears parking near an intersection. This schematic checks a straight ray from a single point on the moving vehicle to one waiting point against a rectangular parked car. The trial removes an illustrative 8.6 m of parking. No heights, stopping distances or human vision are modeled.',
    tryIt:'Use a 24 m approach and 1 m gap. Compare the three edge arrangements. Then test the same curb layout from a different distance.',
    verify:'Inspect several approach positions, including a low eye point. Test parked vehicles, planting and signs separately. A clear sample does not certify visibility.',
    rows:[
      ['parking-obstruction','Parking obstruction','The parking band lies between the approaching vehicle and the waiting area. The white vehicle can interrupt that line.','The box treats every point inside as opaque. Roof height, eye height and windows would change a three-dimensional test.','Follow the dashed line from the black point to the teal dot.','Place one parked vehicle near a crossing. Preserve both curbs. Draw the waiting point and find which approach positions lose sight of it.'],
      ['daylighting','Intersection daylighting','Removing the nearest parking space moves one obstruction back from the crossing.','A longer gap can still be obstructed from some positions. Planters, signs or stopped deliveries may reintroduce a blind spot.','The striped patch marks space removed from parking.','Clear the corner parking bay. Keep the walking line. Compare visibility from several approach positions and identify any remaining blind spots.','daylight a corner intersection sight distance'],
      ['waiting-position','Forward waiting point','Moving the waiting position toward the travel lane changes the ray itself, even with the same parked vehicle.','The new waiting area needs physical protection and enough clear space outside active travel paths.','Watch the teal dot move onto the short extension.','Move the waiting point forward on a protected extension. Keep the parked vehicle in place. Compare sight lines and the actual edge of the moving lane.']
    ],draw:sightDraw
  });

  function junction(d,[mode,sideWidth,shift]){
    const center=360+shift;
    d.lotGrid(16,54,688,338,48);
    const north=center-(mode===1?75:0),south=center+(mode===1?75:0);
    let path=[[center,54],[center,392]];
    if(mode===1)path=[[north,54],[north,223],[south,223],[south,392]];
    if(mode===2)path=[[center-95,54],[center+95,392]];
    const gap=mode===3?74:0;
    for(const padding of [22,0]){
      const col=padding?d.walk:d.road;
      d.line([[16,223],[704,223]],col,116+padding);
      d.line(path,col,sideWidth+padding);
      if(gap)d.dot(center,223,gap+padding/2,col);
    }
    d.dash([[16,223],[north-77,223]]);d.dash([[south+77,223],[704,223]]);
    if(mode===3){
      d.dot(center,223,37,d.grass,d.cream,4);
      d.canopy(center,223,18);
      path=[[center-14,54],[center-14,140],...n(33,i=>[center-54*Math.sin(i*Math.PI/32),223-54*Math.cos(i*Math.PI/32)]),[center+14,306],[center+14,392]];
      for(let i=0;i<4;i++)d.around(center,223,90*i,()=>d.arrow([-58,-13],[-58,12],d.cream,2.2,7));
    }
    d.trace(path,d.route,4.5,62,43);
    const heading=['Aligned axes','Two T-junctions','Oblique approach','Central island'][mode];
    d.badge(122,83,heading);
    return ['Side street   '+sideWidth+' px','Drawn path   '+Math.round(span(path))+' px'];
  }
  study({
    name:'Street junctions',q:'What changes when the street across a junction stops lining up?',selector:'Connection',
    fields:[['Side street width/44 84 4/ px',64],['Junction offset/-90 90 5/ px',0]],
    links:[["NACTO · Intersection principles","https://nacto.org/publication/urban-street-design-guide/intersections/intersection-design-principles/"],
    ["NACTO · Complex intersections","https://nacto.org/publication/urban-street-design-guide/intersections/complex-intersections/"],
    ["NACTO · Major and minor streets","https://nacto.org/publication/urban-street-design-guide/intersections/intersections-of-major-and-minor-streets/"],
    ["FHWA · Horizontal shifts and intersections","https://highways.dot.gov/safety/speed-management/traffic-calming-eprimer/module-3-part-1"],
    ["FHWA · Roundabouts (PDF)","https://highways.dot.gov/sites/fhwa.dot.gov/files/FHWA-RD-00-067.pdf#page=169"]],
    note:'Trace the complete movement through the meeting of streets',
    detail:'A junction can combine approaches or separate them. The diagrams trace just one movement from top to bottom. The roundabout version sketches counterclockwise circulation for right-hand traffic. The other red paths mark centerlines. Their pixel lengths compare drawn routes only. They are not swept paths.',
    tryIt:'Use a matching position and side width. Switch from four arms to a stagger. Which parts of the trip now overlap the main street?',
    verify:'Trace both directions plus walking and cycling paths. Count separate turns and inspect sight lines. Confirm the layout works for the project’s actual traffic convention.',
    rows:[
      ['four-arm','Four-arm intersection','Opposite side streets share an axis, so the top-to-bottom movement can continue straight.','Other turns and crossings may compete for the same central space.','The red line crosses the gray band in a single movement.','Align four street arms around one crossing. Preserve the main street. Trace each approach and check where turns cross.','four way junction crossroads'],
      ['staggered-t','Staggered T-junctions','Separating opposing side streets creates two meetings with the main street and a short shared segment.','Queues and turning paths can overlap if the two T-junctions are close.','Count the two right-angle changes on the red route.','Offset the two side streets into a pair of T-junctions. Preserve their widths and verify the shared travel segment between turns.'],
      ['skew-junction','Skewed intersection','An oblique approach lengthens the path across the main street and creates acute corners.','An acute corner may reduce visibility or leave little space for people waiting.','Compare where each end of the diagonal reaches the main road.','Show the existing skewed approach. Keep the main street fixed. Compare its crossing length with a perpendicular alignment.'],
      ['roundabout','Roundabout circulation','A central island redirects a through route around a circulating lane.','An island alone is insufficient. Real roundabouts need entry deflection, yielding, crossings and checked vehicle paths.','Trace the red path past the left side of the island in this right-hand layout.','Replace the central crossing with a circulating route. Preserve the street arms. Verify approach direction, yielding points and separate pedestrian crossings.']
    ],draw:junction,move:true
  });

  function bend(mode,amount,run){
    const y=x=>mode===0?0:mode===1?amount*(clamp((x-360+run/2)/run)-.5):
      amount*.5*Math.sin(2*Math.PI*clamp((x-360+run)/run/2));
    return n(161,i=>{
      const x=16+i*4.3;
      return [x,223+y(x)];
    });
  }
  function narrow(d,[mode,depth,length]){
    const path=bend(mode,depth,length);
    d.paving(16,54,688,338);
    if(mode===0){
      const shape=n(161,i=>{
        const x=16+i*4.3;
        return [x,75-depth*.5*clamp((length*.5+28-Math.abs(x-360))/28)];
      });
      d.poly([...shape.map(([x,h])=>[x,223-h]),...shape.reverse().map(([x,h])=>[x,223+h])],d.road);
      for(const y of [155,291])for(const x of [360-length*.32,360+length*.32])d.canopy(x,y,11);
    }else{
      d.line(path,d.road,95);
      for(let i=0;i<5;i++){
        const [x,y]=path[12+i*34];
        d.canopy(x,y-75,14);d.canopy(x,y+75,14);
      }
    }
    d.dash([[16,223],[704,223]],d.cream,2);
    d.trace(path,d.route,5,85,40);
    if(mode===0)d.measure(360,148+depth/2,360,298-depth/2,150-depth+' px',62,d.ink);
    d.badge(176,82,['Narrower in place','Axis shifts once','Alternating shift'][mode]);
    return ['Design length   '+length+' px','Path   '+dec(span(path))+' px'];
  }
  study({
    name:'Horizontal traffic calming',q:'How does a chicane differ from a simple narrowing?',selector:'Street shape',
    fields:[['Total displacement/36 78 2/ px',62],['Feature length/110 270 10/ px/For a chicane this is the length of one change of direction.',180]],
    links:[["NACTO · Pinchpoint","https://nacto.org/publication/urban-street-design-guide/street-design-elements/curb-extensions/pinchpoint/"],
    ["NACTO · Chicane","https://nacto.org/publication/urban-street-design-guide/street-design-elements/curb-extensions/chicane/"],
    ["FHWA · Horizontal shifts and intersections","https://highways.dot.gov/safety/speed-management/traffic-calming-eprimer/module-3-part-1"]],
    note:'Trace the centerline as well as the curb',
    detail:'A pinchpoint reduces width. A lateral shift moves the path to one side. A chicane alternates offsets. The diagram subtracts displacement from the pinch width or uses it as the full excursion of a shifting path. The marker has the same drawing speed in all three views. Actual driver speed is not predicted.',
    tryIt:'Pin the single shift and change to a chicane. Extend the feature length with the displacement fixed. Trace how sharply the path bends.',
    verify:'Measure clearance and the actual vehicle envelope through the full bend. Check cycling space, large vehicles and sight lines separately.',
    rows:[
      ['pinchpoint','Pinchpoint','Two opposing curb projections narrow the roadway while leaving its centerline straight.','A symmetrical constriction can squeeze cyclists or create ambiguous priority.','Compare the gray width at the center with the width at the ends.','Narrow the road between two opposing projections. Preserve its axis. Measure the opening and check every allowed mode.','choker neckdown'],
      ['lateral-shift','Lateral shift','Moving both edges in the same direction changes alignment while retaining a through path.','An abrupt shift may be hard to read and may need a separator or more approach length.','Notice that the centerline ends at a different height on the right.','Shift the through lane laterally. Keep the adjoining walking route. Check the transition length and end position.'],
      ['chicane','Chicane','Alternating shifts make a traveler change direction more than once before returning to the original axis.','A wide open center can let vehicles cut straight across. The drawn centerline alone cannot enforce the path.','Follow the red line as it crosses back over the dashed axis.','Alternate the street edges to create a chicane. Preserve the exit alignment. Check the intended sweep and any straight shortcuts.']
    ],draw:narrow,move:true
  });

  function rise(mode,len,ht,x){
    const u=clamp((x-360)/len+.5);
    return ht*(mode===0||mode===1?4*u*(1-u):Math.min(1,u*4,(1-u)*4));
  }
  function humps(d,[mode,len,h]){
    d.paving(16,54,688,338);
    d.box(16,78,688,144,d.road);
    d.dash([[16,150],[704,150]],d.cream);
    const marks=mode===1?[[82,34],[135,34],[186,32]]:mode===3?[[78,70,-75],[152,70,75]]:[[78,144]];
    for(const [y,height,dx=0] of marks){
      d.c.save();d.c.translate(dx,0);
      d.box(360-len/2,y,len,height,d.gradient(360-len/2,y,360+len/2,y,d.slate,d.cool,d.slate));
      for(const x of [360-len*.38,360+len*.38])d.poly([[x,y+height*.27],[x,y+height*.73],[x+(x<360?-1:1)*12,y+height*.5]],d.cream);
      d.c.restore();
    }
    d.badge(100,111,'Plan');
    d.box(16,254,688,138,d.lot);
    const offset=mode===3?-75:0;
    const path=n(173,i=>[16+i*4,356-rise(mode,len,h,16+i*4-offset)]);
    d.poly([...path,[704,392],[16,392]],d.road);
    d.trace(path,d.route,3.8,84,170);
    d.badge(105,288,mode===3?'Upper strip':'Side profile');
    d.measure(360+offset-len/2,260,360+offset+len/2,260,len+' px',72);
    return ['Profile through a raised strip','Illustrated rise   '+h+' px'];
  }
  town.rise=rise;
  study({
    name:'Raised street profiles',q:'What shape should I draw for a speed hump versus a raised table?',selector:'Profile',
    fields:[['Length along travel/122 270 4/ px',190],['Exaggerated rise/20 68 2/ px',44]],
    links:[["FHWA · Vertical traffic calming","https://highways.dot.gov/safety/speed-management/traffic-calming-eprimer/module-3-part-2"],
    ["NACTO · Speed table","https://nacto.org/publication/urban-street-design-guide/street-design-elements/vertical-speed-control-elements/speed-table/"],
    ["NACTO · Raised intersections","https://nacto.org/publication/urban-street-design-guide/intersections/raised-intersections/"]],
    note:'Read the plan and the side view together',
    detail:'The FHWA distinguishes a continuous hump, a cushion with gaps and a raised table with a flat top. Here a parabola and a trapezoid illustrate the profiles. The vertical scale is exaggerated. The red dot samples the surface itself. No wheelbase, suspension or vehicle response is simulated.',
    tryIt:'Switch from a hump to cushions. The raised strip keeps its side profile while the plan changes. Switch to a table and count how long the surface stays level.',
    verify:'Compare sections along different wheel tracks. Identify gaps and crossings on the plan. Preserve the reference street level at both ends.',
    rows:[
      ['speed-hump','Speed hump','A continuous rounded profile lifts and lowers the path without a long level top.','An exaggerated drawing cannot tell you what speed or ride quality to expect.','Follow the red curve below the full-width strip.','Draw a continuous rounded hump. Keep the approach levels. Verify the crest and the transitions at both ends.'],
      ['speed-cushion','Speed cushions','Gaps across the street let some wheel tracks pass beside raised sections.','The effect depends on wheel spacing and alignment. The example section passes through a raised strip.','Find the dark gaps in the overhead plan.','Split the hump into separate cushions. Preserve the rounded section. Check both a raised track and a track through a gap.'],
      ['speed-table','Speed table','Two ramps lift the road to a level middle section before returning to the original surface.','The ramps can still affect transit and long vehicles. A raised table need not be a crossing.','Find the level stretch in the lower profile.','Create a flat-topped table with matching approach ramps. Keep the baseline. Verify the length of the level crest.'],
      ['offset-table','Offset speed tables','Staggering two half-width tables places the rises at different points along the street.','Drivers could change lanes to miss a ramp. Actual operation and vehicle tracking need review.','The lower drawing follows the upper strip. The second strip starts farther right.','Stagger raised tables across two lanes. Keep the same ramp shape. Confirm that the two crest positions are separated.']
    ],draw:humps,move:true
  });
})();
