(() => {
  'use strict';
  const town=window.guide.city,{n,study}=town;
  const green='#1f8064';
  function waits(mode,lanes,num){
    const y=227-39*(lanes-1),top=y-20;
    const queue=n(num,i=>mode===0?[278-i*23,y]:mode===1?[280-(i%3)*21,229-13*Math.floor(i/3)]:[519-(i%3)*21,294+21*Math.floor(i/3)]);
    const arrival=mode===0?[[29,264],[78,264],[171,y],[278,y]]:mode===1?[[29,264],[214,264],[241,229],[280,229]]:
      [[29,264],[440,264],[471,294],[519,294]];
    const depart=mode===0?[[278,y],[458,y],[491,y-12],[519,y-52],[519,63]]:mode===1?[[280,229],[317,264],[690,264]]:
      [[519,294],[519,63]];
    return {y,top,queue,arrival,depart};
  }
  function queueView(d,[mode,lanes,num]){
    const {y,top,queue,arrival,depart}=waits(mode,lanes,num);
    d.paving(16,54,688,338);
    d.box(358,54,188,338,d.road);
    d.box(16,top,688,248-top,d.road);
    d.dash([[438,54],[438,top]]);
    d.dash([[438,286],[438,392]]);
    for(let i=0;i<lanes;i++){
      const row=227-39*i;
      if(i){
        d.dash([[16,row+19],[335,row+19]]);
        d.dash([[564,row+19],[704,row+19]]);
      }
      if(mode!==0||row!==y)d.car(mode===1?181:257,row,49,22,d.roof);
      d.arrow([590,row],[643,row],d.white,3);
    }
    d.box(16,248,688,32,green);
    for(const x of [307,547])for(let i=top;i<280;i+=14)d.box(x,i,29,8,d.cream);
    d.line([[mode===1?211:296,top],[mode===1?211:296,245]],d.white,4);
    if(mode===1)d.box(214,top,80,248-top,green,1,d.white,2);
    if(mode===2)d.box(461,282,76,45,green,3,d.white,2);
    d.line(arrival,d.cream,8);
    d.line(arrival,d.route,4);
    d.dash(depart,d.cream,7,[9,8]);
    d.dash(depart,d.route,4,[9,8]);
    d.arrow(depart.at(-2),depart.at(-1),d.route,3);
    for(const [x,y] of queue)d.dot(x,y,6,d.sun,d.ink,1.8);
    d.badge(157,84,['Merge before turning','Wait ahead of cars','Turn in two stages'][mode]);
    d.badge(190,350,'Queue   '+num+' riders');
    d.badge(595,352,'Then '+(mode===1?'east':'north'),d.slate);
    return [mode===2?'Wait beyond first crossing':'Wait before first crossing',lanes+' eastbound '+(lanes===1?'lane':'lanes')];
  }
  study({
    name:'Bicycle queues',q:'Which green box is for a second turn and which puts riders ahead of cars?',selector:'Queue',
    fields:[['Through lanes/1 3',2],['Waiting riders/1 6',5]],
    links:[["City of Orlando · Bike boxes and two-stage turns","https://www.orlando.gov/Our-Government/Departments-Offices/Transportation/Quick-Build-Project-Guide/What-is-a-Quick-Build-Project/Project-Types/Multimodal/Two-Stage-Left-Turn-Box-and-Bike-Box"],
    ["NACTO · Queuing and turn conflicts","https://nacto.org/publication/urban-bikeway-design-guide/designing-safe-intersections/improve-visibility-at-turn-conflicts/"],
    ["Oregon DOT · Bicycle turn diagrams","https://www.oregon.gov/odot/dmv/pages/online_bicycle_manual/section_5.aspx"]],
    note:'Look for the crossing relative to the waiting space',
    detail:'Orlando and NACTO distinguish an advance queue at a red signal from a two-stage turn queue beyond the first crossing. Oregon illustrates direct and two-stage left turns. The right-hand traffic sketch shows two different destinations. Solid paths lead to a wait and dashed paths suggest onward movement. Dots show queue positions only. Local controls determine whether any maneuver is available.',
    tryIt:'Set three through lanes. Compare two paths to the north, then switch to an advance box for an eastbound trip. Note on which side of the first crossing riders wait.',
    verify:'Check the intended destination, mark the waiting side of the crosswalk and show when the rider changes direction. Review overlap with through traffic and people walking.',
    rows:[
      ['direct-left','Direct bicycle left','A rider moves across to a turning position before reaching the intersection. One turn can then lead north.','Reaching that position may mean crossing several busy lanes. Availability depends on traffic rules and local geometry.','The solid red line crosses motor lanes before the yellow queue.','Sketch a direct left as a baseline for comparison. Keep the corner fixed. Count lanes crossed on approach and show the northbound exit.'],
      ['bike-box','Advance bike box','An advance stop line reserves a waiting area in front of vehicles stopped at red. This example continues straight.','Riders arriving on green cannot count on using the space. The box itself grants no protected turn.','The green square sits on the approach side of the white stripes. Cars wait farther back.','Provide an advance bike box for an eastbound red-light queue. Preserve the crossing. Check stop-line order and the direction on exit.','advanced stop line ASL'],
      ['two-stage-turn','Two-stage turn box','A rider crosses straight first, then waits in a separate space facing the next leg. This avoids merging across the approach to turn left.','The second leg may require another signal wait. A badly placed queue can block another movement.','Look below the far end of the eastbound bike lane. The dashed path turns north from the second queue.','Provide a two-stage left-turn queue after the first crossing. Preserve through cycling and the northbound destination. Trace both legs and mark the second wait.','hook turn bicycle left']
    ],draw:queueView
  });
  town.waits=waits;
})();
