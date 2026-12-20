(() => {
  'use strict';
  const town=window.guide.city,{n,dec,study,form}=town;
  function growth(mode,amount,flip){
    const old=new Set(),fresh=[];
    const key=(x,y)=>x+20*y;
    const gaps=[[5,3],[8,4],[6,5],[4,6],[8,7],[6,7],[9,5],[5,4]];
    for(let i=3;i<=10;i++)for(let j=2;j<=8;j++)if(!gaps.some(([x,y])=>x===i&&y===j))old.add(key(i,j));
    for(let i=0;i<amount;i++){
      const y=flip?6-i%3:2+i%3;
      const p=[gaps[flip?7-i:i],[11+Math.floor(i/3),y],[15+Math.floor(i/3),y],[11+i,flip?7:3]][mode];
      fresh.push(p);
    }
    const border=fresh.reduce((sum,[x,y])=>{
      const k=key(x,y);
      return sum+[-1,1,-20,20].filter(delta=>old.has(k+delta)).length;
    },0);
    return {old,fresh,border};
  }
  function growthDraw(d,[type,num,flip]){
    const {old,fresh,border}=growth(type,num,flip);
    d.box(16,54,688,338,d.grass);
    const cell=30,l=60,t=66;
    for(let i=0;i<20;i++)for(let j=0;j<11;j++){
      const x=l+i*cell,y=t+j*cell;
      const active=fresh.some(([a,b])=>i===a&&j===b);
      if(active||old.has(i+20*j)){
        d.box(x-1,y-1,32,32,active?'#eea958':'#aeaaa0',0,d.walk,1);
        d.block(x+5,y+5,20,19,active?d.roof:d.glass,active?d.wall:d.edge);
      }else if((i*3+j*5)%9===0)d.canopy(x+14,y+12,9);
    }
    for(const j of [3,7]){
      const y=t+j*cell+cell;
      d.line([[16,y],[704,y]],d.road,5);d.dash([[16,y],[704,y]],d.white,1.1);
    }
    for(const [x,y] of fresh){
      const a=l+x*cell,b=t+y*cell,k=x+y*20;
      for(const [off,p,q] of [[-1,[a,b],[a,b+30]],[1,[a+30,b],[a+30,b+30]],
        [-20,[a,b],[a+30,b]],[20,[a,b+30],[a+30,b+30]]])if(old.has(k+off))d.line([p,q],d.pine,3.8);
    }
    d.badge(118,84,'Original',d.edge);
    d.badge(568,84,'New plots',d.wall);
    return [num+' plots added   ·   Same starting town',border+' shared old edges'];
  }
  town.growth=growth;
  study({
    name:'Town growth',q:'How can the same number of new buildings make the town spread so differently?',selector:'Growth pattern',
    fields:[['Plots added/2 6',5],['Growth direction/Northern first,Southern first',0]],
    links:[["Remote Sensing · Urban growth patterns in Urumqi","https://www.mdpi.com/2072-4292/14/20/5255"],
    ["University of Connecticut · Mapping forms of growth (PDF)","https://media.clear.uconn.edu/publications/research/tech_papers/Wilson_et_al_ASPRS2002.pdf#page=2"],
    ["Wakefield · Recognizing the urban grain","https://districtdesigncode.wakefield.gov.uk/part-b-codes-and-guidance/b1-strengthening-local-character-and-context/b13-development-patterns/b131-sensitively-integrating-with-the-urban-grain/"]],
    note:'Compare change against the old edge',
    detail:'Land-change studies use infill, outward expansion and separate patches to distinguish urban growth. These synthetic grid cells illustrate the idea. Dark green lines count shared cell edges between old and new plots. That simple count is a teaching measure, distinct from the area-based landscape expansion index.',
    tryIt:'Pick six plots. Compare the old land touched by a new fringe, a ribbon and a separate group. Two layouts can add the same area with very different edges.',
    verify:'Overlay the new footprint on the original boundary at the same scale. Check how many parcels fill gaps, touch the edge or remain detached.',
    rows:[
      ['infill','Urban infill','Filling empty plots inside an existing district can add buildings without pushing the town edge outward.','An unbuilt plot may be a valued garden or open space. The example assumes it is available.','The ochre additions sit among the older pale roofs.','Fill vacant parcels inside the current boundary. Retain protected open space and compare the old and new outer limits.'],
      ['edge-expansion','Edge expansion','A compact addition against an existing boundary extends the town in a continuous patch.','Physical contact alone cannot guarantee that new streets connect or services have spare capacity.','Follow the green seam between the old and new plots.','Add a contiguous patch along the town edge. Preserve plot count. Check where streets actually cross the seam.'],
      ['leapfrog','Leapfrog development','A detached patch puts new buildings beyond an undeveloped gap, creating a second built edge.','A location along an existing service corridor may function differently from an isolated site.','Inspect the gap between the old town and the new patch.','Add a separate satellite cluster beyond the town. Keep the plot total. Measure the intervening gap and show its connections.','outlying expansion'],
      ['ribbon','Ribbon development','A single row follows a route farther outward than a compact cluster with the same number of plots.','A long addressable edge can leave a shallow district with few cross streets.','Look at the row following one of the two gray roads.','Extend small plots along the existing road. Preserve the land budget. Compare the length of the new frontage with a compact edge extension.','linear strip growth']
    ],draw:growthDraw
  });

  function extension(d,[mode,qty,floors]){
    const s=form.townView(d),old=form.mass(12,21,62,34,floors,{kind:3});
    const add=mode===0?form.mass(74,21,qty/30,30,1,{kind:2}):
      mode===1?form.mass(22,21-qty/40,40,qty/40,1,{kind:2}):
        form.mass(22,28,40,qty/40,1,{kind:2,bottom:floors});
    s.masses(mode===1?[add,old]:[old,add]);s.close();
    d.badge(119,85,'Original',d.dim);
    d.badge(600,85,'Addition',d.teal);
    // Keep an overhead plan of both footprints visible when the old elevation
    // screens the extension from the street.
    d.box(533,104,134,87,d.white,6,d.dim,1);
    d.box(540+old.x*1.2,109+old.y*1.2,old.w*1.2,old.h*1.2,'#aa9d92');
    d.box(540+add.x*1.2,109+add.y*1.2,add.w*1.2,add.h*1.2,d.teal);
    return ['Additional floor area   '+qty+' m²','New footprint   '+(mode===2?0:qty)+' m²'];
  }
  study({
    name:'Extending buildings',q:'Where can I add usable space without losing the outline of an old building?',selector:'Addition',title:'Massing',
    fields:[['Additional space/240 600 30/ m²',480],['Original floors/2 5',3]],
    links:[["NPS · Designing additions to historic buildings","https://www.nps.gov/subjects/taxincentives/additions.htm"],
    ["NPS · A rooftop addition in context","https://www.nps.gov/articles/000/its-additions-rooftop-mid-size-building.htm"]],
    note:'Compare a larger footprint with a changed roofline',
    detail:'The US National Park Service discusses how additions affect the visibility and character of an older building. First consider using existing space. If more is needed, test the placement and scale from relevant public views. This fictional warehouse compares the same single floor of new space in three positions.',
    tryIt:'Pin the side wing. Place the new floor behind the warehouse. Which edge is now concealed? Move the same area onto the roof and check the footprint.',
    verify:'Compare the original and extended silhouettes from each public approach. Check the footprint, added area and important views. Flag structural and heritage questions for review.',
    rows:[
      ['side-wing','Side addition','Extending one end widens the silhouette and preserves the main roof profile.','A short wing can still cover an important side elevation or block a view down a lane.','Find the teal roof to the right of the original gray mass.','Place the new floor area beside the warehouse. Keep the main roof intact. Check views along the side street and through the setback.'],
      ['rear-wing','Rear addition','Behind the existing street wall, an addition can be partly hidden from the front approach.','A public path behind the building may place the entire addition in view.','Compare the partly hidden wing with the small overhead plan.','Move the same extension to the rear. Preserve the front elevation. Inspect both the main street and the back lane.'],
      ['roof-addition','Rooftop addition','Using the roof adds space without covering more land. Recessing the edge preserves a visible strip of the old roof.','Extra height changes the skyline and raises structural questions this massing test cannot resolve.','Watch the roofline rise while the reported new ground footprint stays at zero.','Test a recessed rooftop extension. Keep the old footprint. Verify its visibility at street level and from a distant viewpoint.']
    ],draw:extension
  });

  function groundFloor(d,[mode,count,levels]){
    const {ink,cream,white,glass,wall,teal,lot,roof,box,line,slate}=d;
    const width=630/count,y=215;
    d.box(16,54,688,338,'#bad7d7');d.box(16,311,688,90,d.walk);
    d.box(16,362,688,42,d.road);
    d.box(42,211-levels*47,636,5+levels*47,lot);
    d.box(39,207-levels*47,642,6,wall);
    const tone=[d.house,'#cb9567','#d7ad82'];
    for(let i=0;i<count;i++){
      const x=45+i*width;
      box(x,y-levels*47,width,96+levels*47,tone[i%3],0,'#a56447',1);
      const n=Math.max(2,Math.floor(width/36));
      for(let j=0;j<n;j++)for(let l=0;l<levels;l++){
        const wx=x+(j+.5)*width/n;
        box(wx-9,y-38-47*l,18,26,slate,0,cream,2);
        box(wx-11,y-13-47*l,22,3,cream);
        line([[wx,y-38-47*l],[wx,y-13-47*l]],cream,1);
      }
      if(mode===0){
        box(x+1,y,width-2,96,wall);
        for(let l=0;l<6;l++)line([[x+2,y+9+l*14],[x+width-2,y+9+l*14]],'#bb7057',1);
        if(!i)box(x+14,y+52,28,44,ink,1);
      }else if(mode===1){
        const door=x+width*.24;
        box(door-12,250,24,45,teal,0,cream,2);
        box(door+20,248,width*.4,33,slate,0,cream,3);
        for(let j=0;j<5;j++)box(door-16-j*2,295+j*4,32+j*4,4,lot,0,d.dim,.6);
      }else{
        box(x+3,y,width-6,96,mode===3?ink:teal);
        box(x+9,252,width-18,50,mode===3?d.cool:glass,1,slate,1.2);
        for(let j=0;j<4;j++)line([[x+9+j*(width-18)/4,253],[x+9+j*(width-18)/4,304]],slate,2);
        box(x+width-26,253,17,58,ink,0,cream,1.4);
        for(let j=0;j<3;j++)box(x+13+j*10,290-j%2*4,8,11+j%2*4,d.stripe,2);
        box(x+13,229,width-26,5,cream,2);
        box(x+7,240,width-14,10,i%2?d.route:d.sun);
        if(mode===3){
          box(x-5,y+20,width+5,9,lot);box(x-5,y+24,10,89,cream,1,wall);
          box(x-8,304,16,10,lot);
        }
      }
    }
    box(37,y-3,646,6,d.dim);
    for(let j=0;j<7;j++)d.person(85+j*86,327+j%3*5,1.2,[d.rust,d.ink,d.pine][j%3]);
    d.line([[16,352],[704,352]],d.dim,2);
    d.treeSide(32,343,94);d.treeSide(679,341,106);
    const doors=mode===0?1:count;
    return ['Street face   '+count+' bays   ·   '+doors+' '+(doors===1?'entry':'entries'),['Service wall','Raised thresholds','Street shops','Covered walk'][mode]];
  }
  study({
    name:'Frontage at eye level',q:'How can I give a long facade life at walking speed?',selector:'Ground floor',title:'Elevation',
    fields:[['Building bays/3 8',5],['Floors above/1 3',2]],
    links:[["England · National Model Design Code, part 2","https://www.gov.uk/government/publications/national-model-design-code/national-model-design-code-part-2-guidance-notes-html-accessible-version"],
    ["North Lincolnshire Council · Shop front design","https://www.northlincs.gov.uk/site/documents/planning-and-environment/shop-front-design-guide/"],
    ["Cheshire West and Chester · Mixed-use buildings","https://www.cheshirewestandchester.gov.uk/design-code/5-built-form/5-2-mixed-use-and-non-residential-building"]],
    note:'A window and an entrance do different jobs',
    detail:'An active frontage can offer a view into an occupied room, an entrance or both. The English model code discusses active uses beyond retail. Here the upper patterns stay constant across four ground-floor treatments. Repeated doors, glazing and shelter are design cues. They cannot establish actual business activity.',
    tryIt:'Choose eight bays. Switch from a service wall to stoops and shops. Count usable entrances. Then add the covered walk and check what the columns obscure.',
    verify:'Walk the street at eye level. Count distinct usable entrances, identify transparent stretches and inspect obstructions and accessible alternatives.',
    rows:[
      ['blank-frontage','Blank frontage','A continuous service wall lets interior storage occupy the street edge with very few public openings.','A long blank face removes opportunities to enter or see activity. Upper windows do little to break it up at eye level.','Find the single door at the left of the wall.','Use a largely blank service frontage. Keep upper windows. Check the uninterrupted length of wall and visibility of the one entry.'],
      ['stoops','Residential stoops','Small raised entrances repeat a transition between pavement and home.','Steps alone exclude some users. A complete design needs a step-free approach.','Count the pale stair runs below the teal doors.','Break a housing frontage into individual stoops. Preserve the upper floors. Show a continuous usable walk and an equivalent step-free entry.'],
      ['shopfront','Transparent shopfronts','Repeated doors and clear display panes connect activity inside the building to the pavement.','Opaque signs or empty units can undo the effect even with generous glass.','Look for displays behind the glazing and a separate door in every bay.','Replace the service wall with glazed street shops. Retain the upper bays. Verify each entrance and the view into occupied space.','active frontage storefront'],
      ['colonnade','Covered colonnade','A row of columns carries a continuous edge over the path in front of recessed shops.','Columns can conceal doors or pinch the through route. An elevation cannot establish usable depth.','Follow the cream supports in front of the darker glazing.','Recess the shop line behind a covered colonnade. Preserve every entry. Verify the walking width in plan and the door sight lines in elevation.','arcade portico covered walkway']
    ],draw:groundFloor
  });
})();
