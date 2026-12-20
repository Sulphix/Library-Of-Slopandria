// Orthographic sections, single-track paths and suspension rigs.
// Dimensions and inputs define explanatory examples, never road settings.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {deg,turn,round,dashed,arrow,dimension,rim,pin,plate,study}=g.vehicle;
  const numbers=['Tire Rack · How the dimension code works','https://www.tirerack.com/upgrade-garage/how-do-i-calculate-tire-dimensions'];
  M.tireSize=(width,aspect,inches)=>{
    const rim=inches*25.4,wall=width*aspect/100,diameter=rim+2*wall;
    return {wall,rim,diameter,circ:Math.PI*diameter,rev:1e6/(Math.PI*diameter)};
  };
  study({
    group:'Tire dimensions',selector:'Highlight',model:M.tireSize,start:'aspect-ratio',
    question:'Which tire number makes the rubber around the rim look thinner?',
    controls:['Section width/165 295 5/ mm','Aspect ratio/25 80 5/%','Rim diameter/14 22/ in'],defaults:[225,45,17],
    links:[numbers,['Tire Rack · Measured revolutions per mile','https://www.tirerack.com/upgrade-garage/what-is-the-revolutions-per-mile-of-a-tire'],
      ['Tire Rack · Trading sidewall for rim diameter','https://www.tirerack.com/upgrade-garage/what-are-plus-size-wheels-tires-2']],
    heading:'Decode 225/45 R17',
    evidence:'The first number is nominal width in millimeters. The second gives one sidewall height as a percentage of that width. The R identifies radial construction. The final number here is the rim diameter in inches. The drawing uses an ideal unladen circle. Published dimensions and rolling distances can differ.',
    experiment:'With a 225 mm section, change the aspect ratio from 45% to 35%. Compare the two sidewalls. Then increase the rim by one inch and check whether the outside diameter returns to its starting value.',
    rows:[
      ['aspect-ratio','Tire aspect ratio','The same percentage makes a taller sidewall on a wider tire. Both sidewalls contribute to the full outside diameter.','A nominal section code describes an envelope. It cannot give an exact loaded radius.','Follow the short radial marker between the outer rubber and metal rim.','Set tire sidewall height as a percentage of section width. Preserve rim diameter. Double-check that the outside radius changes by a single sidewall difference.','tyre profile height sidewall ratio'],
      ['rim-diameter','Rim and tire diameters','The outside diameter adds two sidewall heights to the rim diameter after converting inches to millimeters.','A larger rim does not ensure a larger tire if the sidewall gets shorter too.','Compare the amber rim diameter with the darker outside circle.','Model rim and sidewall as separate dimensions. Keep tire width fixed. Add one inch to the rim and verify a 25.4 mm diameter change at the same profile.'],
      ['rolling-circumference','Geometric circumference','A larger ideal tire covers more ground in one revolution. Fewer revolutions are then needed over the same distance.','Real tires flex. Use measured roll-out data for real calibration.','Find the entire amber outline and compare the turns per kilometer.','Animate a rolling wheel from distance traveled. Keep the route fixed. Verify one full revolution over π times its ideal diameter before testing measured roll-out.']
    ],
    render(k,s,[mode,w,a,d]){
      const {head,foot,word,ink,rust,teal,gold,oval,line,box}=k;
      const {wall,rim:metal,diameter,circ,rev}=M.tireSize(w,a,d),R=diameter*.151,r=metal*.151;
      head(s.title,'Nominal radial tire');
      plate(k,26,63,323,332);
      rim(k,188,229,R,0,r/R);
      if(!mode){
        line([[188,229-R],[188,229-r]],gold,5);
        for(const y of [229-R,229-r])line([[180,y],[196,y]],'#fff6da',2);
      }else if(mode===1){
        oval(188,229,r,r,null,gold,4);
        line([[188-r,229],[188+r,229]],gold,4);
      }else oval(188,229,R,R,null,gold,4);
      word(w+' / '+a+' R'+d,377,108,31,ink,740);
      for(const [i,[name,v]] of [['Sidewall',wall],['Rim',metal],['Around',circ]].entries()){
        const y=170+i*52;
        if(i===mode)box(370,y-26,305,39,'#f3d9b8',6);
        word(name,385,y,18,ink,600);
        word(round(v)+' mm',662,y,19,i===mode?rust:teal,710,'right');
      }
      word('Section width',529,333,17,teal,650,'center');
      dimension(k,529-w*.43,529+w*.43,355,w+' mm',teal,26);
      foot('Outside diameter  '+round(diameter)+' mm',round(rev)+' ideal rev per km');
    }
  });
  M.wheelEdges=(width,offset)=>({inside:width/2+offset,outside:width/2-offset,center:-offset});
  study({
    group:'Rim placement',selector:'Measure',model:M.wheelEdges,
    question:'Why do deeper wheels stick out when the hub stays in place?',start:'wheel-offset',
    controls:['Overall rim width/160 300 10/ mm/Edge to edge including the lips.','Offset/-55 65 5/ mm'],defaults:[230,30],
    links:[['Tire Rack · Positive and negative offset','https://www.tirerack.com/upgrade-garage/what-is-wheel-offset'],
      ['Tire Rack · Backspacing definition','https://www.tirerack.com/FAQ/']],
    heading:'Choose the measurement origin',
    evidence:'The hub face stays still. Positive offset puts that face outward of the rim center and moves the wheel inward. Backspacing runs from the mounting face to the inner lip. For this symmetric section, backspacing is half the overall width plus offset. Nominal bead-seat width omits the lips.',
    experiment:'Set the offset to zero. Check the two lip distances, then add 30 mm of offset. Compare the direction and amount of the two changes at constant overall width.',
    rows:[
      ['wheel-offset','Wheel offset','The distance between hub face and wheel centerline controls how far the rim sits in or out.','This section shows rim position. Tire bulge and moving suspension also matter.','The dark hub stays fixed. The dashed centerline moves left for positive offset.','Define the offset from rim centerline to mounting face. Preserve the hub. Check a positive, zero and negative value in a transverse section.','ET hub inset deep dish stance'],
      ['backspacing','Wheel backspacing','Greater width can push the inner edge closer to the suspension even at unchanged offset.','Using nominal rim width in place of edge-to-edge width misses the flange.','Follow the highlighted span from hub to inboard lip.','Show the inboard reach of the actual rim. Keep offset fixed. Verify that 20 mm added to overall width moves the inner lip by 10 mm.'],
      ['outer-lip','Outer rim reach','Negative offset moves the whole rim outward. Its outer reach grows as the inner reach shrinks.','A static outer lip position leaves tire and fender motion unanswered.','Watch the right lip as you reduce offset past zero.','Adjust rim reach relative to the fender while preserving width. Check the hub-to-lip distances on both sides and verify their sum.','wheel poke outboard lip fender']
    ],
    render(k,s,[m,W,e]){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      const {inside,outside,center}=M.wheelEdges(W,e);
      head(s.title,'Cutaway · outboard →');
      const f=1.38,x=360+f*center,l=360-inside*f,r=360+outside*f;
      plate(k,22,65,674,333);
      box(50,204,310,47,ink,9);box(344,179,16,96,'#486672',4);
      for(const h of [121,333]){
        const d=h<220?1:-1;
        line([[l,h],[l,h+18*d],[l+20,h+18*d],[l+40,h+30*d],[r-25,h+30*d],[r-15,h+17*d],[r,h+17*d],[r,h]],teal,11);
        line([[367,226],[375,h+52*d],[r-24,h+32*d]],teal,11);
      }
      line([[360,94],[360,364]],ink,2.4);
      dashed(k,[[x,88],[x,360]],rust,2);
      const [a,b]=[[x,360],[l,360],[360,r]][m];
      for(const X of [a,b])line([[X,335],[X,371]],rust,1.8);
      dimension(k,a,b,365,round([e,inside,outside][m])+' mm',rust,25);
      word('Inboard',45,94,17,teal,700);word('Rim center',x,92,16,rust,680,'center');word('Outboard',677,94,17,teal,700,'right');
      word('Hub',73,234,17,'white',660);
      foot('Inboard reach  '+inside+' mm','Outboard  '+outside+' mm');
    }
  });
  const dynamics=['Racecar Engineering · Tire slip and force development','https://www.racecar-engineering.com/tech-explained/tyre-dynamics/'];
  const dynamics2=['MathWorks · Tire slip convention (PDF)','https://www.mathworks.com/help/releases/r2025a/pdf_doc/sdl/sdl_ref.pdf#page=596'];
  M.slipWheel=(mode,speed,radius,slip)=>{
    const ratio=[0,slip/100,-slip/100,-1][mode];
    const tread=speed*(1+ratio);
    return {ratio,tread,rpm:tread*60/(2*Math.PI*radius),patch:speed-tread};
  };
  study({
    group:'Longitudinal slip',selector:'Tire motion',motion:true,model:M.slipWheel,
    question:'Why does a wheel spin faster than the road scrolls?',start:'drive-slip',
    controls:['Road speed/2 16/ m per s','Rolling radius/0.24 0.44 0.01/ m','Slip magnitude/5 95 5/%'],defaults:[7,.32,35],
    locks:v=>v[0]===0||v[0]===3?{3:'Free rolling and full lock have fixed slip values. Choose power or braking to vary slip.'}:{},
    links:[dynamics,dynamics2],heading:'Compare tread speed with travel',
    evidence:'For forward motion this rig defines slip as peripheral speed minus center speed, divided by center speed. Power slip is positive. Lock is −100%. The tire is rigid, so its bottom point moves over the ground at center speed minus peripheral speed. Motion is slowed to one tenth. These states prescribe rotation without modeling tire force.',
    experiment:'At constant road speed and radius compare the marked spoke with the road ticks. Pause and step. See which way the bottom point travels relative to the ground during spin, free roll and lock.',
    rows:[
      ['pure-roll','Pure rolling','The wheel turns just fast enough to cancel its forward motion at the contact point.','A deformable tire can carry forces and experience local slip within its patch.','The spoke turns while the ground-relative speed of the lowest point stays at zero.','Synchronize tire rotation to road travel. Hold rolling radius fixed and check that one revolution covers one circumference.'],
      ['drive-slip','Drive slip','When the driven wheel turns too fast for its travel, the bottom tread sweeps backward relative to the road.','This kinematic speed difference cannot tell you the available thrust.','The contact arrow points left while the vehicle travels right.','Animate positive drive slip at the same forward speed. Verify that peripheral speed exceeds travel and the contact arrow points backward.','wheelspin spinning tire burnout'],
      ['brake-slip','Braking slip','A slowed wheel lets its lowest point slide forward relative to the moving road surface.','The diagram does not calculate braking distance or an optimum slip value.','Watch the road pass the slower tread before the wheel stops completely.','Reduce wheel rotation below the free-roll rate. Maintain translation. Verify the slip sign against a freely rotating wheel and a locked wheel.'],
      ['locked-wheel','Locked wheel','The road still passes under the vehicle when the tire stops turning. Slip reaches −100% under this convention.','This ratio would require dividing by zero at a standstill. The speed control stays above zero.','The amber spoke holds a fixed angle even as the lane marks pass.','Hold a wheel at constant angle during a moving skid. Keep its radius fixed and verify zero rotation with nonzero ground travel.']
    ],
    render(k,s,[m,v,r,p],t){
      const {head,foot,ink,word,teal,rust,box,line,gold}=k;
      const {ratio,rpm,tread,patch}=M.slipWheel(m,v,r,p),R=240*r,a=rpm*turn*t/600;
      head(s.title,'Travel right · 1/10 speed');
      arrow(k,66,81,66+v*15,81,teal,4);
      rim(k,193,300-R,R,a);
      line([[193,300-R],[193+Math.sin(a)*(R-3),300-R-Math.cos(a)*(R-3)]],gold,5);
      box(22,302,676,29,ink,7);
      for(let i=0;i<10;i++)box(84+i*63-(v*24*t%63),313,26,6,'#bed2ca',2);
      const labels=['Travel','Tread speed','Slip ratio'];
      for(let j=0;j<3;j++){
        const y=141+j*56;
        word(labels[j],354,y,17,ink,620);
        word([v+' m/s',round(tread,2)+' m/s',round(ratio*100)+'%'][j],660,y,21,teal,700,'right');
      }
      arrow(k,193,360,193+patch*9,360,rust,4);
      pin(k,193,360,6);
      word('Bottom point relative to ground',357,366,17,ink,650);
      foot('Ground slip  '+round(patch,2)+' m/s',round(rpm)+' wheel rpm');
    }
  });

  M.envelopeForce=(mode,along,side,grip)=>{
    const x=grip,y=mode?grip*.8:grip;
    const a=along/x,b=side/y,u=Math.hypot(a,b),scale=1/Math.max(1,u);
    let Fx=along*scale,Fy=side*scale;
    // The last two policies preserve a chosen component up to its own limit.
    if(mode===2){
      Fx=Math.min(x,along);
      Fy=Math.min(side,y*Math.sqrt(Math.max(0,1-(Fx/x)**2)));
    }
    if(mode===3){
      Fy=Math.min(y,side);
      Fx=Math.min(along,x*Math.sqrt(Math.max(0,1-(Fy/y)**2)));
    }
    return {x,y,Fx,Fy,u};
  };
  study({
    group:'Combined tire forces',selector:'Constraint',model:M.envelopeForce,
    question:'Why do braking and turning compete for the same grip?',start:'force-circle',
    controls:['Braking demand/0 6 0.1/ kN','Turning demand/0 6 0.1/ kN','Longitudinal limit/2 6 0.1/ kN'],defaults:[4.6,3.8,5],
    links:[['University of Texas · Friction circle in a vehicle model (PDF)','https://library.ctr.utexas.edu/digitized/texasarchive/phase2/302-1f-ctr.pdf#page=59'],
      ['UC Davis · Combined tire force ellipse (PDF)','https://ahmct.ucdavis.edu/sites/g/files/dgvnsk8581/files/inline-files/UCD-ARR-16-07-31-01.pdf#page=27']],
    heading:'The limit shape and the allocation rule are separate',
    evidence:'The allowed region has normalized squared components summing to at most one. A circle treats both peak forces equally. In the illustrative ellipse the turning limit is 80% of the braking limit. Scaling both components or preserving one component first are design choices for a game or simulation. No tire is measured here.',
    experiment:'Set braking and turning demands to 4 kN each and the longitudinal limit to 5 kN. The dashed request exceeds the circle. Change only the policy and compare the teal endpoints.',
    rows:[
      ['force-circle','Friction circle','A combined force can exceed a round grip limit even when each individual demand fits. Scaling both components preserves the requested direction.','The equal-axis circle omits tire asymmetry, load sensitivity and transient behavior.','Check whether the dashed request ends beyond the round boundary.','Constrain the combined tire vector to a circle. Preserve the request direction. Test two individually valid commands whose vector length exceeds peak force.','traction circle combined braking cornering tire grip'],
      ['force-ellipse','Friction ellipse','Unequal peak forces stretch the allowed region in one direction. Normalizing each axis before rescaling retains the force direction.','The axis ratio in this picture is an example. Measured combined-slip data can have a different shape.','Compare the height and width of the teal boundary.','Use different longitudinal and lateral force limits. Keep the requested vector fixed. Verify axial peaks and the normalized sum of squares.','combined force saturation traction ellipse'],
      ['brake-priority','Braking priority','Filling the braking request first leaves only the remaining ellipse height for turning.','Large brake demand can leave almost no turn authority. This is a game rule.','The result stays below the requested point until the horizontal limit is reached.','Allocate braking first within the same grip ellipse. Preserve the limiting axes. Test the turning budget with zero and maximum brake demand.'],
      ['turn-priority','Turning priority','Filling the lateral request first leaves the remaining ellipse width for braking.','Preserving the turn can reduce the available speed change. A vehicle controller needs more than this static rule.','Compare the teal endpoint with the braking-first version.','Reserve turning demand first. Preserve the same combined-force limit and verify the resulting brake budget near full lateral demand.']
    ],
    render(k,s,[mode,b,l,f]){
      const {head,foot,word,ink,teal,rust,line,oval}=k;
      const {x,y,Fx,Fy,u}=M.envelopeForce(mode,b,l,f);
      head(s.title,'One tire · demand in kN');
      const X=n=>68+43*n,Y=n=>348-43*n;
      plate(k,24,66,330,327);
      for(let i=0;i<7;i++){
        line([[X(i),Y(0)],[X(i),Y(6)]],'#d2e0dc',1.2);
        line([[X(0),Y(i)],[X(6),Y(i)]],'#d2e0dc',1.2);
      }
      const arc=Array.from({length:61},(_,i)=>[X(x*Math.cos(i*Math.PI/120)),Y(y*Math.sin(i*Math.PI/120))]);
      line([...arc,[X(0),Y(0)],[X(x),Y(0)]],teal,2.4,'#7cbbae55');
      dashed(k,[[X(0),Y(0)],[X(b),Y(l)]],rust,3);
      oval(X(b),Y(l),7,7,null,rust,2);
      arrow(k,X(0),Y(0),X(Fx),Y(Fy),teal,4);
      pin(k,X(Fx),Y(Fy),5);
      word('Turn ↑',36,87,15,ink,650);
      word('Brake →',178,378,16,ink,650,'center');
      word('Request  '+round(100*u)+'% of limit',391,122,20,u>1?rust:teal,710);
      word('Available force',391,179,18,ink,700);
      word('Brake   '+round(Fx,2)+' kN',391,219,18,teal,650);
      word('Turn     '+round(Fy,2)+' kN',391,252,18,teal,650);
      dashed(k,[[392,312],[431,312]],rust,3);word('Requested',446,318,17,rust,630);
      arrow(k,392,351,431,351,teal,3);word('Applied',446,357,17,teal,630);
      foot('Brake  '+round(Fx,2)+' / '+b+' kN','Turn  '+round(Fy,2)+' / '+l+' kN');
    }
  });
  M.pivot=(angle,offset,radius)=>{
    const sweep=radius*Math.tan(angle*Math.PI/180);
    return {sweep,scrub:offset-sweep,trail:sweep-offset};
  };
  study({
    group:'Steering axis and road',selector:'Reference',model:M.pivot,
    question:'How do I locate the steering pivot relative to the tire patch?',start:'scrub-radius',
    controls:['Axis inclination/0 24/°','Axis offset at hub/-20 115 5/ mm/Positive is inboard in front view or rearward in profile.','Tire radius/245 395 5/ mm'],
    defaults:[11,85,320],
    links:[['Auburn University · Steering axis, caster, kingpin and trail (PDF)','https://eng.auburn.edu/~dmbevly/mech4420/RC_and_Steering.pdf#page=23'],
      ['Racecar Engineering · Steering forces','https://www.racecar-engineering.com/tech-explained/tech-explained-steering-forces/']],
    heading:'Drop two references to the road',
    evidence:'The wheel center projects to the center of the ideal patch. Extending a tilted steering axis shifts its road intercept by tire radius times the tangent of the tilt. In front view positive scrub places the patch outboard of the intercept. In side view positive trail places the patch behind the intercept. Pneumatic trail from tire deformation is outside this geometry.',
    experiment:'Start at zero offset and zero angle. Tilt the axis, then increase offset until the ground markers coincide. Compare the transverse sign with the profile view. The two projections normally have separate settings.',
    rows:[
      ['steering-axis','Kingpin inclination','An axis leaning in at the top reaches farther outward at the road. It can leave the tire upright.','A visible tire lean measures camber. It cannot establish the steering pivot line.','Follow the red steering axis from the gold points to the road.','Draw the steering axis tilted inward at the top. Keep the wheel vertical. Verify its ground intercept against the line through both pivot centers.','SAI steering axis inclination KPI'],
      ['scrub-radius','Scrub radius','The sideways gap between the steering-axis intercept and the patch center gives a longitudinal force a lever arm.','The same inclination can produce different scrub if the hub offset changes.','Read the marked ground gap and reverse its sign with the offset control.','Mark the steering-axis intercept and patch center in front elevation. Preserve tire radius and compare positive, zero and negative scrub.'],
      ['mechanical-trail','Mechanical trail','In profile, a patch behind the axis intercept gives a sideways force a steering lever arm.','Mechanical trail is only the geometric part of self-aligning behavior.','Travel is to the right. At the starting offset the trail is negative. Move through zero to put the axis ahead.','In side view, place the contact center behind the steering-axis intercept. Keep the radius. Check how a forward hub offset changes geometric trail.']
    ],
    render(k,s,[m,a,o,R]){
      const {head,foot,word,ink,rust,teal,line,box}=k;
      const {sweep,scrub,trail}=M.pivot(a,o,R);
      head(s.title,m===2?'Side · forward →':'Front · outboard →');
      const f=.356,y=346-R*f,x=266,intercept=x+f*(sweep-o);
      if(m===2)rim(k,x,y,R*f);
      else{
        box(x-56,y-R*f,112,2*R*f,ink,26);
        for(let i=0;i<4;i++)line([[x-36+24*i,365-2*R*f],[x-36+24*i,327]],'#6b7b82',5);
      }
      line([[70,346],[655,346]],ink,2.3);
      dashed(k,[[x,54],[x,348]],'#76c3af',2.4);
      const axis=h=>[x-f*o+h*Math.tan(deg*a),y+h];
      line([axis(72-y),[intercept,346]],rust,4);
      for(const d of [-.6,.53])pin(k,...axis(d*R*f));
      pin(k,x,346,5,'#87d8c6');pin(k,intercept,346,5,rust);
      if(m===0){
        const q=axis(0);
        dashed(k,[q,[q[0],q[1]-117]],'#fde6b7');
        const arc=Array.from({length:31},(_,i)=>[q[0]-91*Math.sin(a*deg*i/30),q[1]-91*Math.cos(a*deg*i/30)]);
        line(arc,k.gold,5);
        dimension(k,x,q[0],y+22,'','#f8c56d');
      }else{
        dimension(k,x,intercept,367,'',teal);
        word(m===1?'Scrub':'Trail',.5*(x+intercept),391,15,teal,690,'center');
      }
      word(m===2?'Profile projection':'Front projection',470,128,18,ink,700);
      word('Axis tilt  '+a+'°',470,179,18,rust,660);
      word('Hub offset  '+o+' mm',470,212,17,ink,600);
      word('At the road',470,266,16,teal,700);
      word((m===2?'Trail  '+round(trail):'Scrub  '+round(scrub))+' mm',470,296,19,teal,720);
      foot('Tilt shifts the intercept  '+round(sweep)+' mm',m===2?'Trail  '+round(trail)+' mm':'Scrub  '+round(scrub)+' mm');
    }
  });

  // Integrate a constant body twist. Distance is longitudinal displacement in
  // the moving body frame, so lateral motion is allowed in a crab maneuver.
  M.steer=(m,angle,L,d)=>{
    const a=angle*Math.PI/180;
    const front=m===1?0:a,rear=[0,-a,-.5*a,.5*a,a][m];
    const rate=(Math.tan(front)-Math.tan(rear))/L;
    const slope=(Math.tan(front)+Math.tan(rear))/2;
    const h=rate*d,C=Math.cos(h),S=Math.sin(h);
    const x=rate?(S+slope*(C-1))/rate:d;
    const y=rate?(1-C+slope*S)/rate:slope*d;
    return {x,y,h,front,rear,rate,slope};
  };
  study({
    group:'Steering both axles',selector:'Steering mode',model:M.steer,motion:true,start:'counter-steer-axles',
    question:'How can the same wheelbase turn tightly or travel diagonally?',
    controls:['Reference angle/6 24/°','Wheelbase/2.2 3.4 0.1/ m','Fore-aft travel/2 4.2 0.2/ m'],defaults:[20,2.8,4],
    links:[['TU Eindhoven · Four-wheel kinematic model (PDF)','https://research.tue.nl/files/361152811/1370421_MPC_for_4WS_Vehicles_in_Bounded_Spaces.pdf#page=18'],
      ['Porsche · Opposite and same-phase rear steering (PDF)','https://download.newsroom.porsche.com/dam/jcr%3Af67ebd45-3aa7-4bf9-9c6a-78d336603b7e/2022%20Porsche%20911%20GT3%20Press%20Kit.pdf#page=4'],
      ['GM · Four-wheel steer and diagonal travel','https://news.gm.com/home.detail.html/Pages/topic/us/en/2024/oct/1023-hummerev.html']],
    heading:'Turning the rear wheels changes both heading and path',
    evidence:'In this low-speed single-track model one wheel represents each axle. Heading change per unit of body-forward travel is the difference of the two steering tangents divided by wheelbase. The opposing and following modes use half as much rear angle. Equal angles give zero heading change. The path repeats every six seconds and assumes no tire slip.',
    experiment:'Pin front-only steering. Compare the dotted starting axis with each final body angle. Replay the same forward travel in crab mode. Check for sideways movement without rotation.',
    rows:[
      ['front-steer','Front steer only','With an unsteered rear axle, the rear contact follows the body direction while the nose turns.','This model merges the two wheels on each axle and cannot show inside versus outside tire angles.','Track the rear dot along the path and compare the two wheel headings.','Animate a low-speed front-steer vehicle. Preserve axle spacing and confirm the rear contact moves along the chassis direction.'],
      ['rear-steer','Rear steer only','Turning the rear wheel the opposite way can turn the nose left while the tail first swings right.','The tail can travel outside the path traced by the front. A center trace alone misses this.','Watch the lower track near the beginning of the maneuver.','Steer only the rear axle. Keep body length and travel. Trace the initial sideways motion of the tail and the heading of the front.','forklift rear steering'],
      ['counter-steer-axles','Opposite-phase steering','Steering the two axles in opposite directions increases their tangent difference, producing more rotation over the same forward travel.','The sketch uses one fixed ratio. Real systems can change the ratio with speed.','Compare the amber heading with front-only steering at the end of the trace.','Add opposite-phase rear steering at a chosen fraction of the front angle. Keep wheelbase and forward displacement. Verify the extra heading change.','counter phase four wheel steering tight corner'],
      ['in-phase-steer','In-phase steering','A smaller rear angle in the same direction reduces rotation while the center moves farther sideways.','The geometric path alone is insufficient to predict stability or transient response.','Both tire headings lean upward, yet the body still rotates.','Turn the rear axle in the same direction at half the front angle. Preserve travel. Check that the body turns less than with front-only steering.'],
      ['crab-steer','Crab steering','Equal steer angles make both contacts travel on parallel diagonals. The body translates without changing heading.','Different axle angles or lateral slip introduce rotation.','Check that the two dotted tracks stay parallel to one another.','Set all wheel headings equal. Preserve chassis orientation and longitudinal travel. Check for zero yaw and lateral displacement equal to travel times the steering tangent.','diagonal driving four wheel crab walk']
    ],
    render(k,s,[m,a,L,D],t){
      const {head,foot,word,ink,teal,rust,line,c,box}=k;
      head(s.title,'Plan · front points right');
      const scale=46;
      plate(k,24,64,495,322);
      for(let i=0;i<10;i++)line([[50+i*scale,73],[50+i*scale,377]],'#d5e0dc',1);
      const screen=({x,y,h},o=0)=>[155+scale*(x+o*Math.cos(h)),295-scale*(y+o*Math.sin(h))];
      const draw=(z,alpha)=>{
        c.save();c.globalAlpha=alpha;c.translate(...screen(z));c.rotate(-z.h);
        const b=scale*L*.5;
        box(-b-13,-15,2*b+26,30,'#aed2c5',12,ink,1.7);
        line([[-b,0],[b,0]],teal,2.2);
        for(const [x,w] of [[-b,z.rear],[b,z.front]]){
          c.save();c.translate(x,0);c.rotate(-w);
          box(-19,-8,38,16,ink,4);
          arrow(k,-13,0,14,0,'white',2,6);c.restore();
        }
        arrow(k,0,0,b-21,0,rust,3);c.restore();
      };
      draw(M.steer(m,a,L,0),.32);
      const p=Array.from({length:61},(_,i)=>M.steer(m,a,L,D*i/60));
      for(const sign of [-1,1])dashed(k,p.map(z=>screen(z,sign*L/2)),sign<0?teal:rust,2.4);
      line(p.map(z=>screen(z)),teal,2);
      const z=M.steer(m,a,L,D*Math.min(1,(t%6+.64)/5.6));
      draw(z,1);
      const final=p.at(-1);
      word('Front wheel',540,113,16,ink,600);
      word(round(z.front/deg)+'°',540,147,23,rust,700);
      word('Rear wheel',540,202,16,ink,600);
      word(round(z.rear/deg)+'°',540,236,23,teal,700);
      word('End heading',540,291,16,ink,600);
      word(round(final.h/deg)+'°',540,325,23,ink,700);
      foot('Heading change  '+round(z.h/deg)+'°','End sideways  '+round(final.y,2)+' m');
    }
  });
  M.steady=(mode,speed,radius,rate)=>{
    const F=700*speed*speed/radius;
    const af=F/(1000*rate*(mode===0?.7:1)),ar=F/(1000*rate*(mode===2?.7:1));
    const base=2.8/radius;
    return {af,ar,base,delta:base+af-ar,force:F};
  };
  study({
    group:'Cornering balance',selector:'Axle response',model:M.steady,
    question:'Why does a car need more steering as it goes faster around the same curve?',start:'understeer',
    controls:['Speed/4 15 0.5/ m per s','Turn radius/45 120 5/ m','Reference stiffness/75 145 5/ kN per rad/Axle cornering stiffness before the selected change.'],defaults:[13,60,90],
    links:[dynamics,['Stanford · Vehicle state estimation, chapter 2 (PDF)','https://ddl.stanford.edu/sites/g/files/sbiybj25996/files/media/file/2004_thesis_ryu_state_and_parameter_estimation_for_vehicle_0.pdf#page=32'],
      ['University of Washington · Understeer and oversteer (PDF)','https://digital.lib.washington.edu/researchworks/bitstream/handle/1773/46843/Lu_washington_0250O_22435.pdf#page=11']],
    heading:'Compare the two slip angles at steady speed',
    evidence:'A slip angle is the difference between where a tire points and where it travels. With centered mass of 1,400 kg, each axle supplies half the lateral force. Divide that force by axle cornering stiffness to estimate slip. The front steering angle is approximately 2.8 m divided by turn radius, plus front slip minus rear slip, in radians. One axle loses 30% stiffness in the unequal cases. This small-angle model excludes saturation.',
    experiment:'Pin equal stiffness and raise speed without changing radius. Compare the angular correction for a softer front or rear axle. Double speed from 6 to 12 m/s. Check which terms quadruple and which stay constant.',
    rows:[
      ['understeer','Steady understeer','More front slip than rear slip requires additional front steering to maintain a chosen curve as speed rises.','The linear example represents a steady turn. It does not simulate full loss of grip.','The front angle bar is longer and the steering marker sits above the geometric reference.','Use a steady circle test with a softer front response. Preserve wheelbase, mass and radius. Verify that required steering grows with speed.','push wide plow front washes out'],
      ['neutral-steer','Neutral steer','When the two slip angles grow equally, their steering corrections cancel even though both axles deform.','Equal angles here rely on centered mass and an ideal linear response.','Raise speed and see both slip bars grow while the required steer stays fixed.','Balance the modeled axle responses for neutral steer. Keep the same radius. Verify that slip can rise while the steering correction stays zero.'],
      ['oversteer','Steady oversteer','Greater rear slip reduces the steering needed for the same steady curve as speed rises.','A visible drift or spin involves motion beyond this linear model.','The rear bar is larger and the required steering sits below the geometric angle.','Reduce rear cornering stiffness relative to the front. Preserve the reference curve. Check that required steer decreases with speed before saturation.','tail steps out rear rotates loose rear']
    ],
    render(k,s,[m,v,R,C]){
      const {head,foot,word,ink,teal,rust,box,line}=k;
      head(s.title,'Small angles · fixed radius');
      const {af,ar,base,delta}=M.steady(m,v,R,C);
      for(const [i,[name,angle,col]] of [['Front slip',af,teal],['Rear slip',ar,rust]].entries()){
        const y=104+i*65;
        word(name,38,y,18,ink,650);box(171,y-19,380,23,'#d8e5e1',6);box(171,y-19,angle/deg*93,23,col,5);
        word(round(angle/deg,2)+'°',668,y,19,col,680,'right');
      }
      plate(k,27,203,666,184);
      const Y=a=>318-a/deg*42;
      word('Change to steering angle',50,236,17,ink,650);
      line([[52,Y(0)],[657,Y(0)]],ink,2);
      word('0°',665,Y(0)+5,15,ink);
      const data=Array.from({length:61},(_,i)=>{
        const d=M.steady(m,15*i/60,R,C);
        return [52+i*10,Y(d.delta-d.base)];
      });
      line(data,teal,3.8);
      pin(k,52+40*v,Y(delta-base),7);
      word('0',51,378,15,ink,600);word('15 m/s',655,378,15,ink,600,'right');
      foot('Required steer  '+round(delta/deg,2)+'°','Geometric  '+round(base/deg,2)+'°');
    }
  });

  M.ride=(ratio,stiffness,mass,travel)=>{
    const springTravel=travel/ratio,kWheel=stiffness/(ratio*ratio);
    return {springTravel,kWheel,force:kWheel*travel,hz:Math.sqrt(kWheel*1000/mass)/(2*Math.PI)};
  };
  study({
    group:'Suspension leverage',selector:'Readout',model:M.ride,motion:true,start:'wheel-rate',
    question:'Why do identical springs feel different when the mounting point moves?',
    controls:['Wheel travel per spring travel/1 2.5 0.1/×','Spring rate/15 75 5/ N per mm','Supported mass/150 500 25/ kg'],defaults:[1.6,45,300],
    links:[['OptimumG · Springs and dampers, part one (PDF)','https://optimumg.com/wp-content/uploads/2020/01/SpringsDampers_Tech_Tip_1.pdf#page=3'],
      ['OptimumG · Measuring suspension motion ratios (PDF)','https://optimumg.com/wp-content/uploads/2021/10/racecar-2020_11.pdf#page=2']],
    heading:'The lever acts twice',
    evidence:'Here motion ratio means wheel travel divided by spring travel. The ideal lever reduces spring displacement and also reduces the force transmitted back to the wheel. The resulting wheel rate is spring rate divided by ratio squared. The ride-frequency estimate assumes one supported mass, no damping and a rigid tire. The 60 mm input and displayed cycle speed are prescribed.',
    experiment:'Set the ratio to one. Double it with the same coil and supported mass. Spring movement should halve, wheel rate should fall to a quarter and the undamped frequency should halve.',
    rows:[
      ['motion-ratio','Suspension motion ratio','Moving the spring toward the lever pivot reduces its stroke for a given vertical wheel movement.','Other sources can use the reciprocal convention. Real linkages can change ratio through travel.','Watch the upper and lower ends of the moving spring and the larger wheel stroke.','Add an adjustable spring pickup to a lever. Hold wheel travel fixed. Report the ratio convention and verify spring travel at ratios of one and two.'],
      ['wheel-rate','Effective wheel rate','The lever changes displacement and force. Doubling wheel travel per spring travel divides vertical stiffness at the wheel by four.','An angled spring or flexible bushing can change the effective rate.','Compare the 60 mm wheel limit with the spring stroke and final load.','Convert spring rate to wheel rate using the squared travel ratio. Preserve the spring itself. Check force at the same wheel displacement for two pickup positions.'],
      ['ride-frequency','Undamped ride frequency','A stiffer effective spring raises the one-mass natural frequency. Increasing supported mass lowers it.','This input repeats at a fixed display speed. The miniature frequency trace shows the ideal natural response separately.','Compare the cycles in the trace over the same two seconds.','Calculate an undamped natural frequency from wheel rate and supported mass. Keep pickup geometry fixed and verify that four times the rate doubles frequency.']
    ],
    render(k,s,[mode,A,K,mass],t){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      const travel=30*(1+Math.sin(turn*t/4));
      const {springTravel,kWheel,force,hz}=M.ride(A,K,mass,travel);
      head(s.title,'Ideal lever · fixed input rate');
      plate(k,21,68,416,325);
      const H=319,L=288,d=travel*1.35,l=Math.sqrt(L*L-d*d),x=63+l/A,y=H-d/A;
      dashed(k,[[55,H],[384,H]],teal,1.8);
      box(36,91,380,28,ink,8);
      word(mass+' kg supported',226,111,15,'white',650,'center');
      line([[63,H],[63+l,H-d]],teal,13);
      const spring=[[x,119],[x,132]];
      for(let j=0;j<13;j++)spring.push([x+(j%2?15:-15),137+(y-155)*j/12]);
      line([...spring,[x,y-12],[x,y]],rust,5);
      box(63+l-19,H-d-63,38,126,ink,9);
      // The wheel force is shown even in the travel view. A stiffer coil
      // changes the reaction at the same displacement, not the prescribed motion.
      arrow(k,63+l-42,H-d,63+l-42,H-d+force*.016,rust,3.8,9);
      word('Wheel reaction  '+round(force)+' N',53,375,16,ink,680);
      pin(k,63,H,10);pin(k,x,y,8);pin(k,63+l,H-d,7);
      if(!mode){
        arrow(k,x-28,H,x-28,y,rust);
        arrow(k,393,H,393,H-d,teal);
      }
      const top=['Spring travel','Vertical wheel force','Ideal natural frequency'][mode];
      word(top,457,108,17,ink,670);
      word([round(springTravel)+' mm',round(force)+' N',round(hz,2)+' Hz'][mode],457,153,23,teal,740);
      const curve=Array.from({length:170},(_,i)=>{
        const u=i/169;
        return [456+225*u,mode===2?259-60*Math.cos(turn*2*hz*u):317-(mode?kWheel/75:1/A)*121*u];
      });
      line([[456,192],[456,317],[682,317]],ink,1.6);
      line(curve,teal,3);
      if(mode!==2)pin(k,...curve[Math.round(169*travel/60)],5);
      word(mode===2?'Two seconds':'Wheel travel  0–60 mm',569,348,16,ink,620,'center');
      foot('Wheel rate  '+round(kWheel,2)+' N/mm','Frequency  '+round(hz,2)+' Hz');
    }
  });
  M.suspensionMode=(m,amount)=>[[1,1,1,1],[1,1,-1,-1],[1,-1,1,-1],[1,-1,-1,1]][m].map(x=>x*amount);
  study({
    group:'Suspension modes',selector:'Wheel pattern',motion:true,model:M.suspensionMode,start:'warp-mode',
    question:'Why does a diagonal bump move a different pair of wheels than a corner?',
    controls:['Peak displacement/15 65 5/ mm','Cycle/1 7 0.5/ s','Travel guides/Off,On'],defaults:[50,4,1],
    links:[['OptimumG · Four suspension coordinates (PDF)','https://optimumg.com/wp-content/uploads/2021/10/racecar-2020_06.pdf#page=1'],
      ['Racecar Engineering · Chassis displacement modes','https://www.racecar-engineering.com/articles/tech-explained-chassis/']],
    heading:'Decompose four wheel displacements',
    evidence:'The chassis frame is the reference. Heave moves all four corners together. Pitch reverses front against rear. Roll reverses left against right. Warp reverses the two diagonals. These are ideal motion patterns, exaggerated vertically. A real road input may combine all four. Diagonal wheel travel need not imply the chassis itself twists.',
    experiment:'Pause after one tick. Read the wheel signs in front-left, front-right, rear-left, rear-right order. Compare pitch with roll. In warp the front and rear axles tilt in opposite directions.',
    rows:[
      ['heave-mode','Heave mode','Equal vertical travel at every wheel changes the body-to-road distance without a left-right or front-rear difference.','Pure heave leaves out pitch from bumps reaching one axle first.','Watch all four markers pass their dotted references together.','Drive all four suspension corners through the same vertical offset. Preserve the reference frame and verify equal magnitudes and signs throughout.','bounce bump suspension'],
      ['pitch-mode','Pitch mode','Opposite travel at the two axles changes the fore-aft attitude relative to the wheel plane.','Actual acceleration and braking can introduce heave as well as pitch.','Both front corners rise while both rear corners fall.','Animate equal and opposite axle inputs. Keep each left-right pair aligned. Check for zero mean displacement and a nonzero front-to-rear difference.','dive squat'],
      ['roll-mode','Roll mode','Moving one side up and the other down creates equal side-to-side differences at the two axles.','The illustrated displacement is prescribed. Body roll under load depends on suspension and mass.','Follow the two wheel markers on the near side together.','Apply opposite left and right suspension travel. Preserve equal front and rear inputs on each side. Verify the sign across both axles.'],
      ['warp-mode','Warp mode','When opposite corners rise together, the front and rear axle lines tilt in opposite directions.','A rigid axle can tilt as a pair, but chassis articulation and independent travel use different mechanisms.','Trace a diagonal. The other diagonal has the opposite sign.','Animate a diagonal articulation test. Keep the chassis fixed. Check that the diagonal wheel pairs move together and mean heave stays at zero.','cross articulation wheel twist off road']
    ],
    render(k,s,[m,A,T,show],t){
      const {head,foot,word,ink,teal,rust,line,oval,box}=k;
      head(s.title,'Body fixed · positive is up');
      const h=A*Math.sin(turn*t/T+.8),delta=M.suspensionMode(m,h);
      const body=[[128,163],[281,113],[399,266],[552,216]];
      const wheels=body.map(([x,y],i)=>[x,y+40-delta[i]*.82]);
      for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]])line([body[a],body[b]],ink,9);
      line([body[0],body[1],body[3],body[2],body[0]],ink,3,'#accac5a0');
      for(const [a,b] of [[0,1],[2,3]])line([wheels[a],wheels[b]],'#6c8792',4);
      for(const i of [1,3,0,2]){
        const [x,y]=wheels[i],r=body[i][1]+40;
        if(show)dashed(k,[[x-63,r],[x+61,r]],'#526b74',2);
        line([body[i],wheels[i]],delta[i]<0?rust:teal,6);
        oval(x,y,34,14,ink,'#405764',3,.37);
        pin(k,x,y,6);
        const dir=i%2?1:-1;
        word(['FL','FR','RL','RR'][i]+' '+round(delta[i],0),x+dir*45,y+4,16,ink,670,dir===1?'left':'right');
      }
      word('Front',44,87,18,teal,670);
      word('Rear',658,376,18,teal,670,'right');
      foot('FL / FR  '+round(delta[0])+' / '+round(delta[1])+' mm','RL / RR  '+round(delta[2])+' / '+round(delta[3])+' mm');
    }
  });
})();
