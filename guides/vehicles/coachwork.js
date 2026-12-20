// New studies share a small coordinate kit. The workbench scales a 720 × 460
// design surface to retina pixels and already controls the comparison clock.
(() => {
  'use strict';
  const g=window.guide;
  const deg=Math.PI/180,turn=Math.PI*2;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const round=(n,d=1)=>Number(n.toFixed(d));
  function dashed(k,points,color=k.teal,w=2,step=5){
    k.c.save();k.c.setLineDash([step,step]);k.line(points,color,w);k.c.restore();
  }
  function arrow(k,x,y,X,Y,color=k.rust,w=3,tip=10){
    const l=Math.hypot(X-x,Y-y);
    if(l<1)return;
    const a=Math.atan2(Y-y,X-x),r=Math.min(tip,l*.45);
    k.line([[x,y],[X,Y]],color,w);
    const p=d=>[X-r*Math.cos(a+d),Y-r*Math.sin(a+d)];
    k.line([p(.58),[X,Y],p(-.58)],color,w);
  }
  function dimension(k,x1,x2,y,text,color=k.teal,caption=-9){
    for(const x of [x1,x2])k.line([[x,y-6],[x,y+6]],color,2);
    k.line([[x1,y],[x2,y]],color,2);
    if(text)k.word(text,(x1+x2)/2,y+caption,16,color,660,'center');
  }
  function rim(k,x,y,r,a=0,hub=.66){
    const {c,oval,line,ink,gradient}=k;
    c.save();c.translate(x,y);
    oval(0,0,r,r,gradient(0,-r,0,r,'#344550','#111f28','#243944'),ink,2);
    const R=r*hub;
    oval(0,0,R,R,'#1d3340','#c7d7d4',2.4);
    oval(0,0,R*.8,R*.8,'#63757d');
    for(let i=0;i<5;i++){
      const b=a+i*turn/5;
      for(const d of [-1,1])line([[0,0],[R*.5*Math.cos(b),R*.5*Math.sin(b)],[R*.95*Math.cos(b+d*.17),R*.95*Math.sin(b+d*.17)]],'#e1e9e9',Math.max(1,R*.1));
    }
    oval(0,0,R*.23,R*.23,ink,'#afc5c6',1.8);
    c.restore();
  }
  function pin(k,x,y,r=6,color=k.gold){k.oval(x,y,r,r,color,k.ink,1.8)}
  function plate(k,x,y,w,h,fill='#e4edea',radius=10){k.box(x,y,w,h,fill,radius)}
  // Make both numeric readings available at normal text size on a phone.
  // A static span avoids announcing a different number every animation frame.
  function readout(state){
    if(state.before)return;
    const label=document.createElement('span');
    label.className='vehicle-result';state.tools.append(label);state.reading=label;
    return {dispose(){delete state.reading;state.canvas.removeAttribute('aria-description')}};
  }
  const moving=g.motion,blocked=g.inactive;
  g.motion=s=>s.moveVehicle??(!['Wheel alignment','Load transfer','Terrain clearance'].includes(s.group)&&moving(s));
  g.inactive=(s,v)=>s.vehicleLocks?.(v)||blocked(s,v);
  function study({motion=false,locks,render,checks,model,...entry}){
    const topics=g.series({...entry,tools:readout,render(k,s,v,t,state,paused){
      const foot=k.foot;
      k.foot=(left,right='')=>{
        foot(left,right);
        const text=[left,right].filter(Boolean).join(' · ');
        if(state.reading&&state.reading.textContent!==text)state.reading.textContent=text;
        if(!motion||paused)state.canvas.setAttribute('aria-description',text);
        else if(state.canvas.hasAttribute('aria-description'))state.canvas.removeAttribute('aria-description');
      };
      render(k,s,v,t,state,paused);
    }});
    topics.forEach((s,i)=>{
      s.moveVehicle=motion;
      s.vehicleLocks=locks;
      if(model)s.run=model;
      if(checks)s.verify=checks[i];
    });
    return topics;
  }
  g.vehicle={deg,turn,clamp,mix,round,dashed,arrow,dimension,rim,pin,plate,study};

  const glossary=['Car Design News · Automotive design glossary','https://www.cardesignnews.com/designers/a-is-fora-comprehensive-glossary-of-automotive-design-terms/506932'];
  const bones=['Nick Hull · Proportions and glass in profile','https://www.cardesignnews.com/cars/car-design-essentials-part-1-bones/482965'];
  // An original common lower body. Each study replaces just the upper shell.
  const bodyPaint=(k,base=112)=>k.gradient(0,base,0,313,'#c96130','#e78040','#fcad68','#ad3f22','#df6c35','#843820');
  const glass=(k,tint=1)=>k.gradient(133,114,520,267,'#182f39',tint?'#547780':'#afc5c6','#16303d');
  function underbody(k,upper,r=48,feature=0){
    const {path,oval,line,box,ink}=k;
    oval(351,312,319,11,'#172b3424');
    path('M39 275 L42 243 Q48 225 65 217 '+upper+' Q673 214 675 237 L679 275 Q650 298 585 298 L105 298 Q40 296 39 275Z',bodyPaint(k),ink,2);
    line([[60,236],[124,227],[630,221]],'#ffd598',2.6);
    path('M208 284L487 280L499 275H222Z','#6e2d25');
    if(!feature){
      line([[338,213],[343,283]],'#7d381d',1.7);
      box(301,228,26,4,'#792e18',2);box(435,226,26,4,'#792e18',2);
    }
    path('M49 235L98 230L83 243L44 246Z','#ffedcd',ink,1.5);
    path('M630 223L672 222L675 236L647 236Z','#9a2527',ink,1.5);
    for(const x of [148,551]){
      oval(x,313-r,r+6,r+6,'#251e1c');
      rim(k,x,313-r,r);
    }
    line([[24,314],[693,314]],'#71847f',1.6);
  }
  study({
    group:'Body volumes',selector:'Silhouette',start:'three-box',
    question:'Which outlines make a van, a hatch and a sedan look different?',
    controls:['Roof rise/67 115 2/ px','Tire radius/37 53/ px','Volume guides/Off,On'],defaults:[95,45,1],
    links:[glossary,bones,['Car Design News · How the monobox evolved','https://www.cardesignnews.com/cars/mpv-rip-is-the-monobox-dead/449412']],
    heading:'Count the large shapes in profile',
    evidence:'Vehicle designers count visually separate volumes. A van can merge hood, people and luggage under one contour. A hatch can combine cabin and luggage, while a sedan can step down to a separate deck. These boxes describe a silhouette. Door count and engine location are separate questions.',
    experiment:'Hide the guides and trace the upper edge across each drawing. Turn the guides on. Check the slope breaks as you vary roof rise with the same axles and wheels.',
    rows:[
      ['monobox','One-box body','A windshield that flows toward the nose blends the front and cabin into one large outline.','A visible hood step can restore a distinct front volume even on a tall people carrier.','Follow the line from the front lamp to the roof without counting windows.','Give the van a continuous nose-to-roof sweep. Preserve the running gear and check the simplified silhouette without door seams.','minivan MPV monospace one volume'],
      ['two-box','Two-box body','A visible hood meets a tall passenger volume that continues over the cargo area.','A wagon, an SUV and a hatch can share this outline. Their loading doors can differ.','Look for the step ahead of the glass, then check whether the roof reaches the tail.','Combine the cabin and rear cargo outline on the existing chassis. Keep a distinct hood. Verify that only two volumes read in profile.','estate wagon hatchback SUV two volumes'],
      ['three-box','Three-box body','A short deck behind the rear glass separates the trunk from the taller cabin.','A shallow deck can merge with the rear glass at small viewing sizes.','Find the two steps at the hood and trunk.','Build a sedan with separate hood, cabin and deck shapes. Preserve axle positions. Check both steps in a single-color silhouette.','saloon three volumes trunk boot']
    ],
    render(k,s,[m,rise,tire,guides]){
      const {head,foot,path,ink,line,c,word,teal}=k;
      head(s.title,'Same wheels and nose position');
      const y=212-rise;
      const front=m===0?'L168 '+(y+19)+' Q189 '+y+' 222 '+y:'L198 207 Q273 '+y+' 326 '+y;
      const rear=m===2?'H435 Q475 '+y+' 543 202 L650 205':'H585 Q620 '+y+' 630 '+(y+14)+' L660 206';
      underbody(k,front+' '+rear,tire);
      const left=m===0?102:218,right=m===2?519:638;
      path('M'+left+' 206 Q'+(m===0?172:283)+' '+(y+8)+' '+(m===0?221:326)+' '+(y+8)+' H'+(m===2?435:579)+' Q'+(m===2?471:618)+' '+(y+8)+' '+right+' 198Z',glass(k),ink,2.4);
      line([[334,y+9],[340,204]],ink,11);
      if(m!==2)line([[508,y+9],[518,200]],ink,12);
      const cuts=[[42,678],[42,198,678],[42,198,543,678]][m];
      if(guides)for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],h=m>0&&(i===1||i===3)?198:y-10,color=i%2?k.teal:k.rust;
        c.save();c.setLineDash([7,5]);k.box(a,h,b-a,326-h,null,4,color,2);c.restore();
        word(i+'',.5*(a+b),351,18,color,750,'center');
      }
      word(['One continuous enclosure','Hood   ·   Cabin and cargo','Hood   ·   Cabin   ·   Trunk'][m],360,386,19,teal,700,'center');
      foot(['Single sweep','One step','Two steps'][m],'Axle spacing  403 px');
    }
  });

  study({
    group:'Tail profiles',selector:'Tail',start:'fastback',
    question:'How do I name the slope or step behind the roof?',
    controls:['Roof rise/65 115 5/ px','Start of tail/376 460 4/ px','Contour guide/Off,On'],defaults:[95,420,1],
    links:[['National Wind Tunnel Facility · Interchangeable DrivAer tails','https://www.nwtf.ac.uk/dataset/drivaer-experimental-aerodynamic-dataset/'],
      ['Sheffield Hallam · Vehicle geometries, figure 2.10 (PDF)','https://shura.shu.ac.uk/33761/1/Chode_2024_PhD_AnInvestigationOfAerodynamic.pdf#page=66'],
      ['Stellantis Heritage · Giulietta SZ and its cut-off tail','https://www.media.stellantis.com/em-en/heritage-hub-italy/press/fca-at-the-101st-edition-of-the-legendary-targa-florio']],
    heading:'The roofline and the opening are different choices',
    evidence:'The DrivAer research car has interchangeable fastback, estate and notchback rear bodies. Here four original drawings share a front and an axle line. The final sketch shows an early cutoff inspired by the Giulietta SZ. A glass panel could be fixed or open as part of a hatch on a similar outline. No airflow is calculated.',
    experiment:'Set the tail start to 420. Pin the notchback. Switch to fastback and trace the outer edge from the roof to the lamp. Then try the truncated taper and the taller estate end.',
    rows:[
      ['notchback','Notchback','The rear glass drops to a distinct horizontal trunk lid, creating a corner in the silhouette.','At a shallow glass angle a short deck can be hard to distinguish from a continuous slope.','Watch for a nearly horizontal ledge after the rear window.','Give the same shell a stepped trunk and clearly readable backlight. Preserve the roof apex and wheelbase. Verify the notch in side view.','rear deck saloon step boot lid'],
      ['fastback','Fastback','A long, descending contour links the roof to the tail with little interruption.','This names the profile. It does not specify whether the rear glass lifts with the hatch.','Follow the amber line all the way to the rear lamp.','Continue the roof smoothly toward the tail. Keep the nose and axles. Confirm a continuous downward profile and specify the cargo opening separately.','sloping car roof slanted rear glass'],
      ['squareback','Squareback','Carrying a high roof nearly to the rear preserves a tall outline above the back wheel.','Cargo capacity also depends on the floor, wheel housings and interior panels.','Compare the height just above the rear wheel.','Extend the roof over the cargo bay and end it with an upright back. Keep the same axle positions. Compare the silhouette over the rear tire.','wagon estate upright rear hatch'],
      ['kamm-tail','Kamm tail','A taper begins like a long tail, then stops at a sharply cut rear face.','A chopped appearance alone gives no dependable drag value.','Find the break between the shallow slope and the flat cut.','Shorten a taper with a distinct cut-off face. Preserve the forebody and roof peak. Check the break in both profile and rear view before making any drag claim.','Kammback truncated tail coda tronca']
    ],
    render(k,s,[m,rise,x,show]){
      const {head,foot,path,line,word,ink,teal}=k;
      head(s.title,'Common front · nose left');
      const y=212-rise;
      const rear=[
        ' Q'+(x+51)+' '+y+' 546 202 L650 205',
        ' C'+(x+76)+' '+y+' 586 184 658 212',
        ' H593 Q625 '+y+' 639 '+(y+19)+' L660 206',
        ' C'+(x+58)+' '+y+' 589 '+(y+24)+' 653 '+(y+49)+' L656 209'
      ][m];
      underbody(k,'L194 207 Q265 '+y+' 320 '+y+' H'+x+rear);
      const glassBack=[
        ' Q'+(x+45)+' '+(y+9)+' 521 198',
        ' Q'+(x+41)+' '+(y+7)+' 586 195',
        ' H582 Q612 '+(y+9)+' 629 198',
        ' Q'+(x+51)+' '+(y+8)+' 588 '+(y+53)+' L587 198'
      ][m];
      path('M215 205 Q276 '+(y+9)+' 322 '+(y+9)+' H'+x+glassBack+'Z',glass(k),ink,2.4);
      line([[336,y+9],[340,201]],ink,11);
      if(show){
        path('M'+x+' '+y+rear,null,k.rust,6);
        path('M'+x+' '+y+rear,null,'#ffc554',3);
        pin(k,x,y,6);
        dashed(k,[[x,66],[x,y-8]],teal,1.5);
        dimension(k,x,658,363,'Rear run  '+(658-x)+' px');
      }
      word(['Step to a lid','Continuous taper','High roof to rear','Truncated taper'][m],42,365,19,ink,660);
      foot('Roof rise  '+rise+' px','Profile only');
    }
  });
  study({
    group:'Side glass graphics',selector:'Glass treatment',
    question:'Can I make the roof look detached without moving a single post?',start:'floating-roof',
    controls:['Post width/8 32 2/ px','Roof rise/68 110 2/ px','Glass tone/Dark,Pale'],defaults:[18,92,0],
    links:[glossary,['Ford · Explorer pillar graphic and floating roof (PDF)','https://media.ford.com/content/dam/fordmedia/Europe/en/2024/03/2023_FORD_TheNewAll-ElectricFordExplorer_EU.pdf#page=1']],
    heading:'Separate structural supports from their surface treatment',
    evidence:'Lettering starts at the front. A post after an extra side window can be the D-pillar. Designers can visually join glass across a pillar by using a similar finish. Ford describes a floating roof on the Explorer. Here the colored strip changes with the post treatment, while all four supports remain present.',
    experiment:'Keep the post width and roof height fixed. Compare the painted posts and dark B-pillar. Switch to pale glass to see how much the illusion depends on matching tones.',
    rows:[
      ['pillar-sequence','A to D pillars','Posts divide the side view into openings. The extra pane behind the rear door introduces another boundary.','A sloping post can cross the edge of a door. The letters alone do not locate the door hinges.','Match the four letters to the structural posts from nose to tail.','Draw the side posts and rear quarter window in order. Keep the roof line. Label every support and verify each opening in profile.','A pillar B pillar C pillar D pillar quarter light window'],
      ['blackout-pillar','Blackout B-pillar','A dark center post merges with neighboring dark glass, making two openings read as a band.','A visible seal edge or light glass can reveal the post.','Compare the B-post with C. Switch the glass tone without changing their widths.','Use a dark finish on the center post. Keep its structure and both door gaps. Check that the windows join visually at a distance and remain separate in the construction view.','continuous side daylight opening tinted glass black trim'],
      ['floating-roof','Floating roof','A dark return across the rear post lets the glass band continue beneath the colored roof.','A bright reflection across the trim can reconnect the roof to the body.','Check for a thin strip of dark finish from the rear window up to the tail.','Carry the side glass graphic through the upper rear pillar. Preserve the load-bearing post and roof thickness. Check the floating effect in dark and light reflections.','contrast roof hidden D pillar two tone glass wrap']
    ],
    render(k,s,[m,w,rise,pale]){
      const {head,foot,word,ink,path,box,line}=k;
      head(s.title,'Posts fixed · finish changes');
      const y=212-rise,hue='#1c3440',paint=bodyPaint(k);
      underbody(k,'L178 207 Q244 '+y+' 268 '+y+' H593 Q631 '+y+' 648 200 L655 207');
      path('M196 205 Q257 '+(y+10)+' 273 '+(y+10)+' H587 Q607 '+(y+10)+' 627 198Z',glass(k,!pale),ink,3);
      if(m===2)path('M570 '+(y+9)+' H624 L634 '+(y+33)+' H603 L587 '+(y+19)+' H570Z',hue);
      const posts=[[264,181],[336,340],[482,505],[604,637]];
      for(let i=0;i<4;i++){
        const [a,b]=posts[i],t=y+12,h=202-i*1.6;
        if(i>0&&i<3){
          line([[a,t],[b,h]],ink,w+4);
          line([[a,t],[b,h]],m&&i<=m?hue:paint,w);
        }else{
          path('M'+(a-w*.4)+' '+(t-4)+' L'+(b-w*.4)+' '+h+' h'+w+' L'+(a+w*.4)+' '+(t-4)+'Z',paint);
          if(m===2&&i===3)path('M'+(a-w*.45)+' '+(t-3)+' l7 23 h'+(w+7)+' l-11 -23Z',hue);
        }
        word('ABCD'[i],a,74,18,ink,720,'center');
        dashed(k,[[a,83],[a,y+4]],k.teal,1.7);
      }
      word(['Painted supports','Dark center support','Dark posts and rear return'][m],360,369,21,ink,680,'center');
      foot('Four posts · three openings','Post width  '+w+' px');
    }
  });

  // Masses are reduced to points, measured from the front support.
  g.models.axles=(m,mass,length,offset)=>{
    const x=[-offset,offset,length-offset,length+offset][m];
    const center=(1000*length/2+mass*x)/(1000+mass);
    return {x,center,front:1-center/length,rear:center/length};
  };
  study({
    group:'Engine packaging',model:g.models.axles,selector:'Engine center',start:'rear-mid-engine',
    question:'Does an engine behind the seats always count as rear-engined?',
    controls:['Engine mass/100 340 10/ kg','Wheelbase/240 320 5/ cm','Distance from axle/25 55 5/ cm'],
    defaults:[210,280,45],
    links:[['Car Throttle · Front, middle and rear layouts','https://www.carthrottle.com/news/engineering-explained-why-engine-placement-important'],
      ['Porsche · Moving a 911 RSR engine across an axle','https://newsroom.porsche.com/en/christophorus/porsche-christophorus-motorsport-911-rsr-reversing-arrangement-13435.html'],
      ['Engineering LibreTexts · Static equilibrium and moments','https://eng.libretexts.org/Courses/Northeast_Wisconsin_Technical_College/Statics_%28NWTC%29/03%3A_Static_Equilibrium_of_Rigid_Bodies/3.04%3A_Equilibrium_Analysis_for_a_Rigid_Body']],
    heading:'Two axles, one moving mass',
    evidence:'In this study the engine center defines its position relative to the axles and occupants. A 1,000 kg chassis is centered between two supports. Static rear load share is the combined mass center distance from the front axle divided by wheelbase. The orange block is a location marker. This simple balance ignores real component sizes and other masses.',
    experiment:'Pin the rear-engine layout and move the block ahead of the same axle. Note the change in front share. Mirror the locations around the center and verify that the axle percentages swap.',
    rows:[
      ['front-engine','Engine ahead of front axle','Mass ahead of the front axle adds leverage at the front support and can unload the rear.','Many front engines straddle the axle. The label alone cannot define weight distribution.','Follow the orange mass to the left of the front axle line.','Place the engine center ahead of the front axle. Preserve chassis mass and wheelbase. Compute static support loads and check that they sum to vehicle weight.'],
      ['front-mid-engine','Front mid-engine','Pulling the engine behind the front axle places it between the wheels while retaining a forward power unit.','The cabin, footwells and transmission also need room inside this interval.','Find the block between the front wheel and the seat.','Move the power unit just behind the front axle and ahead of the seat. Preserve its mass. Check the static load shift separately from cabin clearance.'],
      ['rear-mid-engine','Rear mid-engine','The engine sits behind the driver but ahead of the rear axle, placing that mass inside the wheelbase.','A central engine alone cannot guarantee an even axle split.','Look at which side of the right-hand axle contains the block.','Position the engine between the seats and rear axle. Preserve wheelbase. Compare the balance point with the same unit installed behind the axle.','midship rear mid mounted motor'],
      ['rear-engine','Engine behind rear axle','Weight beyond the rear support increases rear reaction by more than the weight of the added component alone.','The actual axle split also depends on the location of passengers, batteries and luggage.','Check whether the front reaction falls below the bare chassis share in kilograms.','Place the engine center aft of the rear axle. Preserve chassis balance. Check front support load against the bare chassis and the rear mid-engine case.']
    ],
    render(k,s,[mode,mass,L,d]){
      const {head,foot,word,box,line,oval,teal,ink,gold,rust,path}=k;
      const {x,center,front,rear}=g.models.axles(mode,mass,L,d);
      const factor=1.3,xf=360-factor*L/2,xr=720-xf,engine=xf+x*factor,cg=xf+center*factor;
      head(s.title,'Front at left · stationary');
      path('M39 229 L50 181 Q76 154 233 149 L303 98 H422 L512 147 L665 164 L685 231Z','#e4edea',ink,2.4);
      path('M314 111 H414 L465 147 H266Z','#9dc6bf',ink,2);
      path('M330 188 L373 188 L391 127 Q404 119 407 134 L389 208 L332 208Z','#708b94',ink,2);
      oval(367,136,15,15,ink);
      line([[366,151],[359,179],[329,179],[298,206]],ink,8);
      for(const X of [xf,xr]){
        rim(k,X,232,35);dashed(k,[[X,88],[X,303]],teal,2);
      }
      const h=27+mass*.105;
      box(engine-28,218-h,56,h,rust,5,ink,2);
      for(const z of [-16,0,16])line([[engine+z,228-h],[engine+z,208]],'#ffd598',3);
      word(mass+' kg',engine,mode===1||mode===2?85:121,16,rust,700,'center');
      dashed(k,[[engine,mode===1||mode===2?94:126],[engine,214-h]],rust,1.5,4);
      line([[39,267],[680,267]],ink,2);
      dashed(k,[[360,224],[360,280]],'#839b9b');
      line([[cg,225],[cg,277]],teal,3);pin(k,cg,225,10,gold);
      dimension(k,xf,cg,292,'',teal);
      word('Balance point  '+round(center)+' cm behind front axle',360,322,17,teal,660,'center');
      const cut=50+620*front;
      box(50,342,620,42,ink,7);box(50,342,620*front,42,teal,7);
      word('Front  '+(front*100).toFixed(1)+'%',.5*(50+cut),369,17,'white',680,'center');
      word('Rear  '+(rear*100).toFixed(1)+'%',.5*(670+cut),369,17,'white',680,'center');
      foot('Front load  '+round((1000+mass)*front)+' kg equivalent','Rear  '+round((1000+mass)*rear)+' kg equivalent');
    }
  });
  g.models.envelope=(m,liters,width,depth)=>{
    const length=[depth,65,43][m];
    return {length,height:1000*liters/width/length};
  };
  study({
    group:'Battery packaging',model:g.models.envelope,selector:'Pack location',start:'floor-pack',
    question:'Why do some electric cars have a thick floor and others a block behind the seats?',
    controls:['Envelope volume/80 300 10/ L','Envelope width/100 145 5/ cm','Floor length/140 215 5/ cm'],
    defaults:[220,130,185],locks:v=>v[0]?{3:'Only the floor layout uses this dimension. The two shorter bays have fixed lengths.'}:{},
    links:[['US Department of Energy · Underfloor pack drawing (PDF)','https://www.energy.gov/sites/default/files/2018/06/f53/elt000_rogers_2018_o.pdf#page=3'],
      ['Toyota · Moving a Prius battery under the seat','https://global.toyota/en/newsroom/toyota/38225618.html'],
      ['Porsche · A battery immediately behind the seats','https://newsroom.porsche.com/en_US/2026/products/porsche-all-electric-718-boxster-development-43808.html']],
    heading:'A volume can be wide and thin or short and tall',
    evidence:'Commercial examples put cells in the floor, under a rear bench or behind the cabin. This drawing uses one rectangular envelope. Its height is the chosen volume divided by the occupied plan area. The shorter footprints are 65 and 43 cm long. The gold dashed limit is an illustrative space budget. Clearance here cannot establish capacity, cooling or structural suitability.',
    experiment:'Keep liters and width fixed and move the pack. Check the displayed height against the local space budget. On the floor version increase its length and watch the required height fall.',
    rows:[
      ['floor-pack','Underfloor battery','A large plan area spreads a fixed package volume into a shallow layer under the cabin.','A low seat, ground clearance and a flat floor can compete for the same vertical space.','Follow the teal slab under both seats and compare it with the dashed budget.','Distribute the same battery envelope across the floor. Keep the vehicle silhouette and required volume. Compare package height with available depth in section.','skateboard electric platform floorpan'],
      ['bench-pack','Under-seat pack','Placing a battery below the rear seat leaves the main cargo bay free in the drawing.','Reducing its footprint may require a higher cushion or a smaller pack.','Check the top face against the dashed line beneath the rear seat.','Move the battery envelope beneath the rear bench while preserving the cargo floor. Verify its volume and check for seat overlap.'],
      ['bulkhead-pack','Behind-seat battery','A tall narrow stack concentrates the package in the bay behind the occupants.','The occupied rear bay can displace luggage or another row of seats.','Compare the height of the vertical stack with the shallow floor version.','Reserve a tall rear bay behind the seats. Preserve battery envelope volume and vehicle length. Compare stack thickness and vertical clearance with the floor layout.','electric sportscar battery tower']
    ],
    render(k,s,[m,V,w,D]){
      const {head,foot,word,ink,teal,rust,box,path,line,oval}=k;
      head(s.title,'Section · ideal solid envelope');
      const {length:L,height:h}=g.models.envelope(m,V,w,D);
      const x=[360-L/2,375,471][m],y=[273,245,251][m],H=[22,29,79][m];
      const color=h<=H?teal:rust;
      path('M103 249L116 188 L215 164 L282 102 Q305 91 378 92 L469 101 L539 166 L609 173 L623 262 L112 277 Z','#e0eae8',ink,2);
      path('M235 163L291 110H461L512 160Z','#96babd',ink,2);
      line([[356,109],[366,163]],ink,8);
      for(const X of [211,563])rim(k,X,250,42);
      for(const X of [274,377]){
        box(X,208,64,10,ink,4);
        line([[X+60,213],[X+73,150]],ink,11);
        oval(X+77,139,8,13,ink);
      }
      box(x,y-h,L,h,color,3,ink,1.8);
      for(let i=1;i<5;i++)line([[x+i*L/5,y-h+1],[x+i*L/5,y-1]],'#9acbc1',1.8);
      dashed(k,[[x-7,y-H],[x+L+7,y-H]],'#bc8527',3.3);
      dimension(k,x,x+L,303,'',color);
      word('Footprint  '+L+' × '+w+' cm',360,341,19,ink,670,'center');
      word('Space budget  '+H+' cm   ·   '+round(Math.abs(H-h))+' cm '+(h>H?'over':'remaining'),360,378,18,color,650,'center');
      foot('Envelope height  '+h.toFixed(1)+' cm',V+' L  ·  illustrative');
    }
  });

  // Orthographic rig. x is rearward, y is outboard and z is up. Rodrigues'
  // formula keeps the panel rigid around its selected hinge, even when oblique.
  const hinge=(p,o,u,a)=>{
    const [x,y,z]=p.map((n,i)=>n-o[i]),[i,j,k]=u,C=Math.cos(a),S=Math.sin(a);
    const D=(x*i+y*j+z*k)*(1-C);
    return [o[0]+x*C+(j*z-k*y)*S+i*D,o[1]+y*C+(k*x-i*z)*S+j*D,o[2]+z*C+(i*y-j*x)*S+k*D];
  };
  function transform(mode,L,H,q){
    if(mode===2)return ([x,y,z])=>[x+L*clamp((q-.15)/.85,0,1),y+15*clamp(q/.15,0,1),z];
    const axes=[[0,0,1],[0,0,-1],null,[1,0,0],[0,-1,0],[0,-.8,.6]];
    const origin=mode===1?[L,0,0]:mode===3?[0,0,H]:mode>=4?[0,0,.4*H]:[0,0,0];
    return p=>hinge(p,origin,axes[mode],q*Math.PI/2);
  }
  g.models.door=transform;
  // Each projected panel is the same polygon, including the tinted window.
  function doorDrawing(k,p,F,L,H){
    const paint=(x,z)=>p(F([x*L,0,z*H]));
    const outline=[[0,0],[1,0],[1,1],[.22,1],[0,.58],[0,0]];
    const window=[[.08,.56],[.26,.94],[.94,.94],[.94,.56],[.08,.56]];
    k.line(outline.map(([x,z])=>paint(x,z)),k.ink,3,'#ec9456');
    k.line(window.map(([x,z])=>paint(x,z)),k.ink,2,'#83b4b1');
    k.line([paint(.72,.45),paint(.9,.45)],k.ink,3);
  }
  study({
    group:'Door mechanisms',model:transform,selector:'Mechanism',motion:true,
    question:'Which car doors swing sideways, rise up or travel along the body?',start:'butterfly-door',
    controls:['Panel length/90 135 5/ cm','Panel height/90 125 5/ cm','Opening stop/35 100 5/%/A full swing is 90° in the rig. The slider follows a track instead.'],
    defaults:[115,105,90],
    links:[['European Aluminium · Car door families, pages 7–8 (PDF)','https://european-aluminium.eu/wp-content/uploads/2022/11/3_aam_hang-on-parts.pdf#page=8'],
      ['Fiat · Side doors on the Ulysse','https://www.media.stellantis.com/uk-en/fiat/press/new-fiat-ulysse'],glossary],
    heading:'Watch a corner in two views at once',
    evidence:'Each drawing moves the same flat panel. A hinge fixes an axis, while the sliding example first clears the body and then moves rearward. The butterfly example uses one inclined axis to combine an outward swing with a rise. Real cars may use compound hinges or links. Dots trace the bottom corner on the opening edge.',
    experiment:'Pause partway through the swing. Compare the side view and plan at the same time. Pair the scissor mechanism with the butterfly and see how much of the movement is outboard.',
    rows:[
      ['front-hinge','Front-hinged door','The front edge stays at the post while the rear edge moves out. A wide door needs a wider sweep.','A small parking gap can block the useful opening before the end of the swing.','In the plan at right, find the arc centered at the front.','Animate the door rotating about its front edge. Preserve panel dimensions. Trace the free corner in top view and check that the front seam stays fixed.'],
      ['coach-door','Rear-hinged door','Moving the pivot to the rear reverses which end clears the opening first.','A rear hinge alone does not remove a center pillar.','Follow the amber marker at the front edge.','Use a rear hinge on the same panel. Preserve the opening angle and body orientation. Check that the front edge travels and the rear seam remains on its axis.','coach doors reverse hinged'],
      ['sliding-door','Sliding door','A short outward step clears the panel before it travels parallel to the side.','The rail needs free length behind the opening. The ideal track here changes direction abruptly.','Compare the amber track with the large arc of the front-hinged door.','Add an initial clearance motion before a rearward slide. Keep panel size fixed. Check that its orientation is constant and the parked panel has room.'],
      ['gull-wing','Gull-wing door','A roof hinge raises the bottom edge through a wide sideways arc.','Headroom and side clearance can both constrain this path. The rig omits an inset roof section.','Look at the bottom edge climbing while the roof seam remains still.','Attach the upper edge to a roof hinge. Keep the longitudinal span. Compare vertical rise and lateral sweep over the whole motion.'],
      ['scissor-door','Scissor door','A transverse pivot near the front turns the panel in side view. The rear edge rises along the body.','This ideal hinge has no initial step to clear seals or fenders.','The panel rotates in profile but remains on the plan-view reference line.','Make the leading hinge lift a rigid door in the plane of the flank. Preserve its dimensions. Verify the free-edge arc and check the body for overlap.'],
      ['butterfly-door','Butterfly door','An inclined pivot turns some of the swing into outward travel while lifting the rear corner.','A single diagonal axis illustrates the effect. Each real linkage has its own clearance envelope.','Check both gold markers. The corner moves up in profile and out in plan.','Give the door an inclined pivot so it lifts and moves outward. Keep the aperture fixed. Check both projections and compare peak lateral sweep with a scissor door.']
    ],
    render(k,s,[mode,L,H,stop],t){
      const {head,foot,word,ink,teal,rust,line}=k;
      head(s.title,'Rigid panel · nose left');
      plate(k,17,60,345,336);plate(k,370,60,333,336);
      const q=stop/100*(.5+.5*Math.sin(turn*t/6)),F=transform(mode,L,H,q);
      const side=([x,y,z])=>[133+x*.81,300-z*.81];
      const plan=([x,y,z])=>[472+x*.81,298-y*.81];
      const p=mode===1?[0,0,0]:[L,0,0],out=F(p);
      for(const [project,name,X] of [[side,'Side · height',189],[plan,'Plan · outward ↑',536]]){
        word(name,X,92,18,ink,670,'center');
        const pose=[[0,0,0],[L,0,0],[L,0,H],[.22*L,0,H],[0,0,.58*H],[0,0,0]];
        dashed(k,pose.map(project),'#729696',2.3);
        const trace=Array.from({length:42},(_,i)=>project(transform(mode,L,H,stop*i/4100)(p)));
        dashed(k,trace,rust,2.4,4);
        doorDrawing(k,project,F,L,H);
        pin(k,...project(out),6.5);
        line([[X-125,325],[X+125,325]],teal,1.4);
        word((project===side?'Rise  '+round(out[2]):'Outboard  '+round(out[1]))+' cm',X,363,18,rust,700,'center');
      }
      foot(mode===2?'Track travel  '+round(100*q)+'%':'Hinge sweep  '+round(90*q)+'°','Gold dot · bottom corner');
    }
  });
  study({
    group:'Cargo openings',selector:'Rear closure',motion:true,
    question:'How much space does a rear hatch need behind a parked vehicle?',start:'split-gate',
    controls:['Opening height/85 130 5/ cm','Opening width/105 160 5/ cm','Rear gap/35 175 5/ cm'],defaults:[115,145,85],
    links:[['European Aluminium · Hatches and rear closures, p. 3 (PDF)','https://european-aluminium.eu/wp-content/uploads/2022/11/3_aam_hang-on-parts.pdf#page=3'],
      ['BMW · Split tailgate on the X5','https://www.press.bmwgroup.com/south-africa/article/detail/T0166506EN/the-new-bmw-x5-now-available-in-south-africa'],['Peugeot · A single hatch or two side hinges','https://www.media.stellantis.com/em-en/peugeot/press/the-peugeot-bipper-tepee-outdoor']],
    heading:'The dimension across the hinge sets the sweep',
    evidence:'A top hinge swings one panel through its height. Side hinges sweep through the panel widths. A horizontal split shortens the upper and lower leaves. This original rig uses vertical, zero-thickness panels and a 90° travel limit. The line behind the vehicle is a hypothetical wall, and the drawing allows overlap to show a conflict.',
    experiment:'Set the rear gap to 85 cm. Compare a top hinge, two equal side leaves and a horizontal split. Check which full arcs cross the wall. Vary width separately from height.',
    rows:[
      ['liftgate','Top-hinged liftgate','The lower edge rises in an arc centered at the roof. Longer hatches can reach farther behind the vehicle.','A real sloped hatch, spoiler and hinge offset change the maximum reach.','Read the side projection at left and watch the dotted arc approach the wall.','Animate a liftgate from the roof edge. Preserve the opening height and width. Check the maximum rearward reach in side view.'],
      ['side-gate','Side-opening tailgate','With one hinge at the outer edge, the gate sweeps across its full width in plan.','The hinge side dictates which side remains open to a person approaching.','In plan, the far corner follows a large single arc.','Use a side hinge on the cargo closure. Preserve the opening. Compare the full sweep in plan with the available parking gap.'],
      ['barn-doors','Twin rear doors','Two equal leaves halve the swing radius of one full-width side gate.','Asymmetric leaves can restore a larger sweep on one side.','Check both arcs in plan against the same wall.','Split the rear opening into two equal side-hinged leaves. Keep the total width. Show each arc and verify half the single-gate radius.'],
      ['split-gate','Horizontal split gate','Separate upper and lower panels pivot from opposite ends. The lower leaf becomes a short shelf.','The lower shelf can increase reach to items stored inside.','Trace the longer upper leaf and the shorter bottom shelf in side view.','Divide the hatch into a top lift and a bottom drop panel. Preserve total height. Check both open reaches and the lower shelf height.']
    ],
    render(k,s,[m,H,W,gap],t){
      const {head,foot,word,ink,rust,teal,line,box}=k;
      const a=Math.PI/4*(1+Math.sin(turn*t/5)),sin=Math.sin(a),cos=Math.cos(a);
      head(s.title,'Rear is right · 90° limit');
      const reach=[H,W,W/2,H*.65][m],allowed=gap>=reach,now=sin*reach;
      const rightColor=allowed?teal:rust;
      for(const [n,name] of [[0,'Side'],[1,'Plan']]){
        const x=157+n*345,y=219,R=n?W:H;
        plate(k,x-134,60,326,336);word(name,x+26,94,18,ink,670,'center');
        box(x-114,y-R/2,114,R,'#92b8b5',4,ink,2);
        for(const z of n?[-1,1]:[1])box(x-90,y+z*R/2-8,51,16,ink,5);
        dashed(k,[[x+gap,114],[x+gap,331]],rightColor,3);
        const folds=(m===0||m===3)!==!!n;
        if(folds){
          const panels=m===3?[[-H/2,H*.65],[H/2,-H*.35]]:m===2?[[-W/2,W/2],[W/2,-W/2]]:[[-R/2,R]];
          for(const [o,L] of panels){
            const curve=Array.from({length:31},(_,i)=>[x+Math.abs(L)*Math.sin(i*Math.PI/60),y+o+L*Math.cos(i*Math.PI/60)]);
            dashed(k,curve,teal);
            line([[x,y+o],[x+Math.abs(L)*sin,y+o+L*cos]],rust,6);
            pin(k,x,y+o,5);
          }
        }else box(x,y-R/2,Math.max(3,now),R,'#ea9d5a99',2,rust,3);
        word((n?'Width  '+W:'Height  '+H)+' cm',x+26,370,17,ink,680,'center');
      }
      foot('Full reach  '+round(reach,2)+' cm  ·  gap  '+gap+' cm',allowed?'Fits this arc':'Arc crosses wall');
    }
  });
})();
