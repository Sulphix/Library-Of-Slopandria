(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study}=town;
  // Horizontal visibility of a 12 m facade. A ray intersects the test gate
  // at observer + (target - observer) * gateDistance / targetDistance.
  function vista(mode,observer,gateWidth){
    const target=64,z=28,center=mode===2?6:0,opening=mode===1?gateWidth*.5:gateWidth;
    const min=center-opening/2,max=center+opening/2;
    const at=x=>observer+(x-observer)*z/target;
    const left=Math.max(-6,observer+(min-observer)*target/z);
    const right=Math.min(6,observer+(max-observer)*target/z);
    return {min,max,z,at,share:Math.max(right-left,0)/12,axis:min<at(0)&&at(0)<max};
  }
  function draw(d,[mode,observer,w]){
    const {min,max,z,at,share,axis}=vista(mode,observer,w);
    const {line,box,poly,cream,white,dot,walk,ground,teal,ink,lot,wall,roof,house,road}=d;
    const sx=x=>127+5*x,sy=t=>351-t*4;
    d.lotGrid(16,54,220,338,38);
    box(sx(-10),62,100,330,walk);
    box(sx(-9),sy(64),90,300,road);
    box(sx(-6),sy(64)-29,60,29,d.wall,1,ink,1);
    d.block(17,sy(z)-38,sx(min)-17,38);d.block(sx(max),sy(z)-38,236-sx(max),38);
    // The test is the thin line at the street-facing edge of each screen.
    line([[16,sy(z)],[sx(min),sy(z)]],ink,4);
    line([[sx(max),sy(z)],[236,sy(z)]],ink,4);
    const eye=[sx(observer),sy(0)];
    for(const x of [-6,0,6]){
      const hit=[sx(at(x)),sy(z)],end=[sx(x),sy(64)];
      const pass=min<at(x)&&at(x)<max;
      line([eye,pass?end:hit],pass?d.sun:cream,x===0?2.8:1.55);
      if(!pass)dot(...hit,4,d.route,d.white);
    }
    dot(...eye,8,d.sun,ink,2);
    d.badge(127,374,'Observer');
    // Match the exact horizontal projection in the eye-level drawing.
    d.c.save();d.c.beginPath();d.c.rect(236,54,468,338);d.c.clip();
    box(236,54,468,338,d.gradient(0,54,0,265,'#8dc4ce','#f7f1cf'));
    const pr=(x,t)=>470+300*(x-observer)/t,Y=(h,t)=>238-300*(h-1.6)/t;
    box(236,238,468,154,walk);
    poly([[pr(-9,64),Y(0,64)],[pr(9,64),Y(0,64)],[pr(9,3),Y(0,3)],[pr(-9,3),Y(0,3)]],road);
    for(const x of [-8,8])line([[pr(x,64),Y(0,64)],[pr(x,3),Y(0,3)]],white,2);
    for(let i=0;i<18;i++){
      const y=188+(i*17%34),x=236+i*27;
      box(x,y,27,249-y,i%2?'#b7ac98':'#d6c6a9');
    }
    const a=pr(-6,64),b=pr(6,64),middle=pr(0,64),base=Y(0,64),height=Y(17,64);
    box(a,height,b-a,base-height,wall,0,ink,.9);
    poly([[a-2,height],[middle,Y(21,64)],[b+2,height]],ink);
    box(middle-6,base-23,12,23,ink,5);
    dot(middle,height+19,10,cream,ink);
    line([[middle-5,height+19],[middle,height+19],[middle,height+12]],ink,1.8);
    for(const x of [a+7,b-13])box(x,base-39,6,26,lot);
    const span=pr(max,z)-pr(min,z);
    for(const side of [-1,1]){
      const corner=pr(side<0?min:max,z),y=Y(19,z),bottom=Y(0,z);
      box(side<0?corner-600:corner,y,600,bottom-y,side<0?house:'#d4986a');
      box(side<0?corner-600:corner,y+4,600,4,lot);
      for(let j=0;j<12;j++)for(let row=0;row<4;row++){
        const x=corner+side*(20+j*38);
        box(x-9,y+19+row*43,18,29,ink,1,cream,2);
      }
      box(corner-3,y,6,bottom-y,cream);
      for(let j=0;j<3;j++){
        const x=corner+side*(18+j*60);
        line([[x,bottom],[x+side*115,392]],'#ddcdae',1.8);
      }
    }
    if(mode===1){
      box(pr(min,z),Y(16,z),span,22,house);
      box(pr(min,z),Y(16,z)+18,span,5,wall);
    }
    d.badge(466,365,'View toward clock',ink);
    d.c.restore();
    line([[236,54],[236,392]],white,3);
    return ['Visible facade width   '+dec(share*100)+'%',axis?'Middle ray clear':'Middle ray blocked'];
  }
  town.vista=vista;
  study({
    name:'Views and legibility',q:'Why does a landmark vanish when I move to the other sidewalk?',title:'Plan and view',selector:'Street view',
    fields:[['Observer offset/-7 7/ m/Negative moves to the left side of the street.',0],['Base opening/6 16/ m',10]],
    links:[["Swindon · Views and recognizable routes (PDF)","https://www.swindon.gov.uk/download/downloads/id/5123/swindon_residential_design_guide_-_part_1.pdf#page=23"],
    ["Urban Design Compendium · Vistas and landmarks (PDF)","https://www.ipswich.gov.uk/sites/ipswich/files/m-files/ncd37_-_urban_design_compendium_1_-_urban_design_principles.pdf#page=62"],
    ["Library of Congress · L’Enfant’s Washington plan","https://blogs.loc.gov/loc/2025/08/lenfants-d-c-blueprint-still-shapes-modern-washington/"]],
    note:'Test a view from more than one place',
    detail:'A landmark can help visitors connect a route to a destination. The plan samples three sight lines toward a 12 m clock facade, 64 m away. A screen at 28 m clips its horizontal projection. The percentage measures the width seen through that one opening. It excludes other occluders, height and recognizability.',
    tryIt:'Pin the centered view. Reduce the opening and move to either side. Look for an outer ray that hits the wall while the middle ray remains clear.',
    verify:'Ray-test the landmark center and edges from the approach and both sidewalk positions. Check the actual eye-level framing separately from the top-down plan.',
    rows:[
      ['terminated-vista','Terminated vista','A building placed at the end of a route gives the eye a destination and marks where the street stops.','A visible landmark can sit behind a barrier. A view says little about access.','Match the three rays in plan to the clock facade in the view.','End the street on a recognizable clock tower. Keep the route alignment. Check its visibility at the center and from both edges.'],
      ['framed-view','Framed view','A narrower gateway selects a smaller part of the distant scene and places a near edge around it.','The same frame can crop the intended landmark from oblique viewpoints.','The gateway halves the base opening. Move sideways until the clock leaves the frame.','Frame a distant landmark through a gateway. Keep the landmark fixed. Verify the framing from both moving and stationary views.'],
      ['offset-view','Offset reveal','A break between buildings that sits off the street axis makes the landmark appear from a narrower set of positions.','If the opening misses the main walking path, the landmark may never work as a cue.','Shift the observer right until rays reach the clock through the offset slot.','Move the street opening sideways to stage a reveal. Preserve the target location. Check where the landmark first appears along a cross-street walk.','deflected view glimpse']
    ],draw
  });
})();
