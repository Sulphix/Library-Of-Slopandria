// Deliberately separate resistance, electric power routing and energy per
// distance. All load profiles and efficiencies are synthetic teaching inputs.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {round,dashed,arrow,pin,plate,study,rim}=g.vehicle;
  const drive=['MathWorks · Longitudinal vehicle model','https://www.mathworks.com/help/sdl/ref/longitudinalvehicle.html'];
  const losses=['US Department of Energy · Where vehicle energy goes','https://www.energy.gov/cmei/vehicles/articles/fotw-1360-sept-16-2024-typical-ev-87-91-efficient-compared-30-conventional'];
  const electric=['Alternative Fuels Data Center · Electric vehicles','https://afdc.energy.gov/vehicles/electric-basics-ev'];
  M.road=(kmh,mass,grade,rolling,wind,accel)=>{
    const a=Math.atan(grade/100),v=kmh/3.6;
    const loads=[mass*9.81*rolling*Math.cos(a),mass*9.81*Math.sin(a),.5*1.225*.66*(v+wind)*Math.abs(v+wind),mass*accel];
    const total=loads.reduce((a,b)=>a+b,0);
    return {loads,total,kW:total*v/1000,angle:a};
  };
  study({
    group:'Road loads',selector:'Isolate',model:M.road,start:'grade-load',
    question:'Why does the same car need more power to climb, speed up or face the wind?',
    controls:['Speed/20 120 5/ km per hour','Mass/900 2500 50/ kg','Grade/-8 12/ %/Rise per hundred units of horizontal run.','Rolling coefficient/0.004 0.024 0.001','Headwind/-5 20/ m per s','Acceleration/-1 2 0.1/ m per s²'],defaults:[80,1600,4,.012,4,.3],
    links:[drive,['X-Engineer · Rolling resistance','https://x-engineer.org/rolling-resistance/'],['NASA Glenn · Relative wind and drag','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/']],
    heading:'Make a longitudinal force budget',
    evidence:'The sketch sums rolling resistance, gravity along the road, aerodynamic drag and mass times acceleration. Grade is rise over run. We use 9.81 m/s², 1.225 kg/m³ air and 0.66 m² of drag area. Negative sums require a retarding force to meet the requested motion. It shows an instant, with no traction check or drivetrain losses.',
    experiment:'Set acceleration, grade and wind to zero. Double speed and compare the rolling and air terms. Next compare equal uphill and downhill grades at constant speed. Check when wheel power crosses zero.',
    rows:[
      ['rolling-resistance','Rolling resistance','A rolling tire loses energy as it deforms. Here the resisting force follows normal load times a chosen coefficient.','The single coefficient ignores changes with speed, construction and temperature.','Keep the grade steady. Double mass and compare the rolling term with air drag.','Add rolling resistance proportional to normal load. Hold the coefficient constant. Check that changing vehicle mass changes the rolling term while wind drag stays fixed.'],
      ['grade-load','Grade resistance','Climbing requires a component of weight along the slope. On a descent its sign reverses.','A 10% grade means a rise of ten per hundred of run. It is not a ten-degree angle.','Switch the grade from 6 to −6 and watch the highlighted arrow change direction.','Project vehicle weight onto the road tangent. Preserve speed, mass and wind. Verify zero gravity term on level ground and opposite signs at equal up and down grades.','hill climbing incline slope gravitational load'],
      ['relative-wind','Relative wind speed','At the same road speed a headwind raises air-relative speed and drag. Wheel power still uses the speed over the road.','This is a straight longitudinal wind. A crosswind would add lateral forces and yaw effects.','Change only the wind and compare the numbered air row with the total power.','Compute drag using the signed vehicle-to-air velocity. Preserve road speed. Test equal ground speeds in still air and a headwind, then verify wheel power separately.'],
      ['inertia-load','Acceleration demand','Changing speed takes force in addition to the resistance at that instant. Its magnitude scales with mass and acceleration.','A rigid point mass omits the energy needed to spin the wheels and shafts.','Move acceleration through zero. The other three rows should hold still.','Add the force required by a target acceleration. Preserve road loads and mass. Verify the difference between steady and accelerating trials equals mass times acceleration.','longitudinal inertial force road power budget']
    ],
    render(k,s,[mode,v,mass,grade,rr,wind,a]){
      const {head,foot,word,ink,teal,rust,line,c,box,path}=k;
      const {loads,total,kW,angle}=M.road(v,mass,grade,rr,wind,a);
      head(s.title,'Positive adds to demand');
      c.save();c.translate(152,238);c.rotate(-angle);
      line([[-131,27],[124,27]],ink,2.4);
      path('M-108 4 L-95 -23 L-45 -30 L-10 -64 H45 L81 -28 L107 -18 L111 6 Z','#d97642',ink,2);
      path('M-31 -32 L-4 -57 H41 L66 -32 Z','#84b4b1',ink,1.8);
      for(const x of [-65,69])rim(k,x,4,22);
      c.restore();
      word('Road  '+grade+'%',149,104,17,ink,650,'center');
      word('Air speed  '+round(v/3.6+wind)+' m/s',149,327,16,teal,680,'center');
      plate(k,283,67,415,322);
      for(const [i,n] of loads.entries()){
        const y=114+i*69,m=i===mode;
        if(m)box(296,y-32,389,62,'#f4dcbc',7);
        word(['Rolling','Grade','Air','Inertia'][i],309,y,16,ink,700);
        const x=501;
        line([[x,y-19],[x,y+11]],'#93a6a7',2);
        // Compress the large acceleration range while preserving sign.
        arrow(k,x,y-4,x+Math.sign(n)*82*Math.sqrt(Math.abs(n)/5000),y-4,n<0?teal:rust,4);
        word(round(n,0)+' N',674,y,16,n<0?teal:rust,660,'right');
      }
      word('Arrow lengths use a square-root scale',487,377,14,ink,580,'center');
      foot('Net wheel force  '+round(total,0)+' N','Power  '+round(kW,2)+' kW');
    }
  });
  M.route=(v,mass,capacity,aux,stops,regen)=>{
    // One ideal kilometer at the displayed speed. Stops add kinetic costs
    // without replacing cruise distance or adding dwell time.
    const u=v/3.6;
    const drive=(mass*9.81*.012+.5*1.225*.66*u*u)/3.6/.9;
    const comfort=1000*aux/v;
    const kinetic=stops*.5*mass*u*u/3600;
    const start=kinetic/.9,recovered=kinetic*regen/100;
    const total=drive+comfort+start-recovered;
    return {drive,comfort,start,recovered,total,range:capacity*1000/total};
  };
  study({
    group:'Energy per kilometer',selector:'Contribution',model:M.route,start:'auxiliary-load',
    question:'Why can the same battery cover fewer blocks with the cabin heater running?',
    controls:['Cruise speed/20 110 5/ km per hour','Mass/900 2300 50/ kg','Usable energy/25 100 5/ kWh','Accessory load/0 6 0.25/ kW','Extra starts/0 4/ per km','Energy recovery/0 80 5/%'],
    defaults:[50,1600,65,2,2,60],
    locks:v=>v[5]?{}:{6:'Energy can only return during added decelerations.'},
    links:[drive,losses,electric,['US Department of Energy · Cabin heating and range','https://www.energy.gov/articles/winterizing-your-electric-vehicle']],
    heading:'Keep energy, power and distance separate',
    evidence:'This one-kilometer budget assumes level cruise, 0.66 m² drag area, a rolling coefficient of 0.012 and 90% wheel-drive efficiency. Accessories run for the cruise time. Each optional stop adds one acceleration to cruise speed and returns a chosen fraction of kinetic energy. Added time, acceleration distance and power limits are ignored. The result is a sensitivity illustration, not a trip prediction.',
    experiment:'Set starts to zero and accessories to 2 kW. Double speed from 30 to 60 km/h and compare accessory energy per kilometer. Then add two starts and vary recovery without changing cruise loads.',
    rows:[
      ['cruise-energy','Cruise energy intensity','At steady speed, the work per kilometer tracks road force. Faster air movement raises the energy spent on drag.','A single speed misses wind, stops, grades and traffic.','Compare the cruise bar at low and high speed with zero starts.','Compute energy per kilometer from a stated steady road load and drive efficiency. Preserve route length. Verify the drag contribution against the square of speed.'],
      ['auxiliary-load','Time-based accessory load','A constant-power heater runs longer over each kilometer at low speed. Its contribution per kilometer therefore rises as speed falls.','The model treats accessory power as fixed. Real temperature control can cycle.','Keep power fixed and compare the accessory row at 30 and 60 km/h.','Add a time-based electrical load to the vehicle model. Preserve wheel efficiency and distance. Verify that doubling cruise speed halves accessory energy per kilometer.','heater HVAC air conditioning range impact'],
      ['stop-energy','Repeated acceleration losses','Each extra start requires fresh kinetic energy. Regeneration returns only the selected fraction at the next stop.','This counts ideal kinetic events on top of cruise. It omits dwell and the detailed speed trace.','Increase starts and watch both the added and recovered energy bars.','Account for repeated acceleration and braking on a fixed route. Keep cruise load separate. Check the net cost of one additional stop and the effect of zero recovery.'],
      ['usable-range','Usable energy and range','Dividing available energy by energy per kilometer gives a range estimate for the same repeated conditions.','Gross battery capacity can include protected reserves. A range label needs a defined test cycle.','Change only usable kilowatt-hours and compare the range with the unchanged energy bars.','Predict a synthetic route range from usable energy and energy intensity. Preserve driving assumptions. Verify that doubling usable energy doubles the estimate.','electric driving range Wh per km']
    ],
    render(k,s,[mode,...v]){
      const {head,foot,word,ink,teal,rust,box,line}=k;
      const z=M.route(...v);
      head(s.title,'Repeated 1 km budget');
      const peak=Math.max(150,z.drive,z.comfort,z.start);
      for(const [i,val] of [z.drive,z.comfort,z.start,-z.recovered].entries()){
        const y=105+i*55;
        if(mode===i&&mode!==3||mode===2&&i===3)box(25,y-28,670,44,'#f4dcbc',7);
        word(['Cruise','Accessories','Starts','Recovered'][i],43,y,17,ink,670);
        box(178,y-18,333,20,'#dbe6e1',5);
        box(178,y-18,333*Math.abs(val)/peak,20,i===3?teal:rust,5);
        word(round(val,1)+' Wh',670,y,17,ink,670,'right');
      }
      plate(k,26,307,668,79,mode===3?'#f4dcbc':'#e0ebe6');
      word(v[2]+' kWh  ÷  '+round(z.total,1)+' Wh/km',46,354,19,ink,690);
      word(round(z.range,1)+' km',669,354,21,teal,730,'right');
      foot('Net demand  '+round(z.total,1)+' Wh/km','Full bar  '+round(peak,1)+' Wh');
    }
  });

  M.modules=(series,parallel,volts,ampHours)=>{
    const V=volts*series,Q=ampHours*parallel;
    return {V,Q,kWh:V*Q/1000,n:series*parallel};
  };
  study({
    group:'Battery ratings',selector:'Read the pack',model:M.modules,start:'nominal-energy',
    question:'Why do two packs with the same energy have different voltage labels?',
    controls:['Modules in series/2 12','Parallel rows/1 6','Module voltage/24 60 6/ V','Module capacity/20 75 5/ Ah'],defaults:[8,3,48,50],
    links:[['University of Tennessee at Chattanooga · Electric vehicle energy storage','https://www.utc.edu/engineering-and-computer-science/research-and-laboratories/cete/electric-vehicles'],
      ['US Department of Energy · Cells and modules (PDF)','https://www.energy.gov/sites/prod/files/2014/02/f8/final_report_nfpa.pdf#page=37']],
    heading:'A label describes more than one quantity',
    evidence:'Each rectangle is an ideal, identical module. Series count multiplies nominal voltage. Parallel count multiplies ampere-hour capacity. Their product in volts and ampere-hours gives nominal watt-hours. This is a label comparison only. The grid omits actual wiring, current limits, balancing, losses and protective systems.',
    experiment:'Compare eight modules across and three rows with six across and four rows. Each layout uses 24 identical modules. Confirm that voltage and charge capacity change while nominal energy stays equal.',
    rows:[
      ['series-voltage','Series voltage','Modules in series carry the same current and add their nominal voltages. One string retains the charge capacity of a single identical module.','A nominal voltage differs from the terminal voltage during use.','Read across the highlighted row, then change only the number of columns.','Model nominal string voltage using identical virtual modules. Preserve each rating. Verify that doubling series count doubles voltage while ampere-hours remain constant.'],
      ['parallel-charge','Parallel charge capacity','Equal strings in parallel share the terminal voltage while their nominal charge capacities add.','Equal nominal ratings alone do not guarantee equal current in a real system.','Follow the vertical bracket and compare total ampere-hours after adding a row.','Add identical parallel rows to a simulated pack. Preserve series count. Verify unchanged voltage and proportional ampere-hour capacity.'],
      ['nominal-energy','Nominal pack energy','Voltage multiplied by charge capacity gives a nominal energy budget. Rearranging the same identical modules can preserve energy while changing both factors.','The usable energy window is smaller when reserves or system limits apply.','Swap eight by three for six by four and compare all three readings.','Expose nominal voltage, ampere-hours and kilowatt-hours as separate quantities. Preserve module count while rearranging groups. Verify the energy product.','kW kWh battery label energy capacity']
    ],
    render(k,s,[mode,S,P,V,Q]){
      const {head,foot,word,ink,teal,rust,box,line}=k;
      const z=M.modules(S,P,V,Q);
      head(s.title,'Identical modules · ratings only');
      plate(k,21,68,431,312);
      const dx=31,dy=36,left=239-S*dx/2,top=211-P*dy/2;
      for(let j=0;j<P;j++)for(let i=0;i<S;i++){
        const X=left+dx*i,Y=top+dy*j,lit=mode===0?!j:mode===1?!i:true;
        box(X+2,Y+2,dx-4,dy-4,lit?teal:'#9ab9b6',4);
        line([[X+9,Y+dy/2],[X+21,Y+dy/2]],'#e8f4ec',2);
        line([[X+15,Y+dy/2-5],[X+15,Y+dy/2+5]],'#e8f4ec',2);
      }
      if(mode!==1)line([[left,top-5],[left,top-12],[left+dx*S,top-12],[left+dx*S,top-5]],rust,2);
      if(mode!==0)line([[left-3,top],[left-12,top],[left-12,top+P*dy],[left-3,top+P*dy]],rust,2);
      word(S+' in series   ·   '+P+' rows',236,357,18,ink,690,'center');
      for(const [i,[name,num]] of [['Voltage',z.V+' V'],['Charge',z.Q+' Ah'],['Energy',round(z.kWh,3)+' kWh']].entries()){
        const y=114+i*88;
        if(i===mode)box(468,y-27,223,81,'#f4dcbc',7);
        word(name,483,y,16,ink,630);
        word(num,483,y+35,22,teal,710);
      }
      foot(z.n+' modules at '+V+' V and '+Q+' Ah',round(z.kWh,3)+' nominal kWh');
    }
  });
  // Illustrative 20–100% window. Integrate dt=dE/P in midpoint bins.
  M.charge=(kWh,supply,accept,knee,end)=>{
    const curve=s=>s<=knee?accept:accept*(1-.82*(s-knee)/(100-knee));
    const points=[];
    let minutes=0;
    for(let i=0;i<800;i++){
      const s=20+i/10,p=Math.min(supply,curve(s));
      points.push({s,p,minutes});
      if(s<end)minutes+=.06*kWh/Math.min(supply,curve(s+.05));
    }
    const delivered=kWh*(end-20)/100,p=Math.min(supply,curve(end));
    return {points,minutes,delivered,p,average:delivered*60/minutes};
  };
  study({
    group:'Charging curves',selector:'Inspect',model:M.charge,start:'charge-taper',
    question:'Why can the last part of a virtual charging stop take so long?',
    controls:['Usable capacity/30 100 5/ kWh','Station ceiling/40 300 10/ kW','Vehicle ceiling/70 250 10/ kW','Taper begins/50 85 5/%','Target charge/35 100 5/%'],
    defaults:[75,150,180,70,95],
    links:[['US Department of Energy · Charging speed factors (PDF)','https://betterbuildingssolutioncenter.energy.gov/sites/default/files/slides/Selecting%20and%20Connecting%20EV%20Chargers%20-%20Slides.pdf#page=30'],
      ['Electrify America · Factors behind a slower final charge','https://www.electrifyamerica.com/getting-started/']],
    heading:'Time accumulates where power is low',
    evidence:'A fictional battery starts at 20%. Its acceptance is flat to the selected knee, then falls linearly to 18% of peak at full charge. Incoming power is the lower of acceptance and station limit. Time is summed over 0.1 percentage-point steps. Temperature, overhead and losses are absent. Actual vehicles use individual curves.',
    experiment:'Set the target to 80%, note the time and then move to 100%. Compare that added time with a 20-point interval before taper. Look at the spacing of the five-minute ticks. Raise the station ceiling above the vehicle ceiling and check for a plateau.',
    rows:[
      ['charge-cap','Station and vehicle ceilings','The smaller of the two limits sets the initial power. Increasing only the larger ceiling cannot speed up the example.','Shared supply, thermal controls and conversion losses can introduce other limits.','Find the lower of the dashed station and curved vehicle limits.','Cap virtual charging by both station and vehicle. Keep storage capacity fixed. Test a weaker station and a stronger station against the same vehicle limit.'],
      ['charge-taper','Charge taper','The same energy increment takes longer when charge power falls near the end.','The bend and final percentage are illustrative. No single taper curve fits every battery.','Trace the decline in acceptance near the right edge, then compare the time needed above the bend.','Apply a state-dependent taper to the charging model. Preserve station power and the starting charge. Check the duration of equal energy increments before and after the bend.'],
      ['mean-charge-rate','Average charging power','Dividing delivered energy by elapsed time captures slow parts of the session that a peak rating misses.','A simple arithmetic mean over equally spaced charge percentages weights slow segments incorrectly.','Compare the average with the peak as you bring the target toward full.','Report average delivered power as added energy divided by elapsed hours. Keep the same curve. Verify the result against a constant-power session and a tapered one.']
    ],
    render(k,s,[mode,B,S,A,K,E]){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      head(s.title,'Synthetic curve · starts at 20%');
      const {points,minutes,delivered,p,average}=M.charge(B,S,A,K,E);
      const X=s=>61+7.4*(s-20),Y=v=>303-v*.679;
      plate(k,26,63,666,325);
      box(X(20),Y(310),X(E)-X(20),Y(0)-Y(310),'#c4dcd2',0);
      line([[X(20),Y(310)],[X(20),Y(0)],[X(100),Y(0)]],ink,1.8);
      dashed(k,[[X(20),Y(S)],[X(100),Y(S)]],rust,mode===0?3.5:2);
      line([[X(20),Y(A)],[X(K),Y(A)],[X(100),Y(.18*A)]],'#6287a0',mode===1?6:5);
      // Mark equal time steps on the active interval. The gaps narrow as the
      // incoming power falls. Capacity changes their spacing at the same kW.
      let next=5;
      for(const {s,minutes:t} of points){
        if(s>E)break;
        if(t>=next){
          const x=X(s);
          line([[x,Y(0)-15],[x,Y(0)]],teal,2.4);
          next+=5;
        }
      }
      const curve=points.filter((p,i)=>i%5===0).map(({s,p})=>[X(s),Y(p)]);
      line(curve,teal,mode===2?2:3);
      if(mode===2)dashed(k,[[X(20),Y(average)],[X(E),Y(average)]],ink,3);
      dashed(k,[[X(E),Y(p)],[X(E),Y(0)]],ink,1.5);
      pin(k,X(E),Y(p));
      for(const n of [20,40,60,80,100])word(n+'%',X(n),327,15,ink,620,'center');
      word('Station  '+S+' kW',56,365,16,rust,690);word('Vehicle  '+A+' kW',276,365,16,'#3f6985',690);
      word('Mean  '+round(average)+' kW',665,365,16,teal,700,'right');
      word(['Station and acceptance limits','Acceptance falls after '+K+'%','Average across the chosen window'][mode],61,89,16,ink,660);
      word(B+' kWh  ·  ticks every 5 min',654,89,16,teal,680,'right');
      foot('Added  '+round(delivered,2)+' kWh','Time  '+round(minutes)+' min');
    }
  });

  M.energyChain=(mode,wheel,eff,source)=>{
    const drive=eff/100,converter=source/100;
    // Start the accounting at a common powertrain boundary. Do not compare
    // raw fuel and stored electricity as if these were lifecycle efficiencies.
    const stages=[
      [drive],
      [converter,.92,drive],
      [converter,drive],
      [converter,.96]
    ][mode];
    const powers=[wheel];
    for(let i=stages.length-1;i>=0;i--)powers.unshift(powers[0]/stages[i]);
    return {powers,lost:powers[0]-wheel,ratio:wheel/powers[0]};
  };
  study({
    group:'Energy conversion paths',selector:'Active path',model:M.energyChain,start:'series-hybrid',
    question:'Which machines lie between the energy source and the wheels?',
    controls:['Wheel request/10 100 5/ kW','Electric drive efficiency/75 98/ %/Combined motor, inverter and final drive in the electrical path.','Source conversion/25 60/ %/Illustrative engine or fuel-cell efficiency measured at its output.'],defaults:[55,90,40],
    locks:v=>v[0]===0?{3:'Stored battery electricity starts after the source-conversion stage.'}:v[0]===3?{2:'This mechanical path bypasses the electric drive.'}:{},
    links:[['Honda · Motor, generator and direct engine modes','https://global.honda/en/tech/two_motor_hybrid_system_honda_eHEV/'],
      ['Alternative Fuels Data Center · Fuel cell electric powertrain','https://afdc.energy.gov/vehicles/how-do-fuel-cell-electric-cars-work'],electric],
    heading:'Work backward from the wheels',
    evidence:'Each converter needs its output power divided by its efficiency at the input. The modeled generator is 92% efficient and the direct mechanical link 96%. Battery output starts at stored electricity. The engine and fuel-cell cases start at chemical energy. These simplified active paths ignore buffers, transients and upstream fuel production. They do not rank whole vehicles.',
    experiment:'Set the same wheel request in each case. Read the powers from bottom to top and subtract adjacent values. Check that the differences sum to the loss shown. In the generator case, change only motor efficiency.',
    rows:[
      ['battery-drive','Battery electric path','Stored electricity powers the traction motor. The battery terminal power must cover motor and drivetrain losses as well as wheel output.','Power drawn from the pack excludes losses from charging it beforehand.','Start at the battery row and compare the electrical input with the wheel request.','Trace stored electrical power to wheel power. Preserve the requested wheel output. Verify the input at the stated efficiency and label where accounting begins.','BEV inverter traction motor discharge'],
      ['series-hybrid','Series hybrid path','An engine turns a generator while an electric motor turns the wheels. The mechanical output crosses an electrical conversion stage.','A real buffer battery can supply or absorb power, so instantaneous generator output need not equal motor demand.','Look at the generator row between engine shaft and electrical drive.','Model a series hybrid with the engine connected to a generator only. Hold battery exchange at zero. Verify each conversion separately for a fixed wheel request.','range extender hybrid generator'],
      ['fuel-cell-drive','Fuel cell electric path','A fuel cell converts chemical energy to electricity. The traction motor still supplies wheel torque.','The drawing excludes compressor loads and the battery that can handle short power changes.','Compare the rows with series hybrid. There is no engine-driven generator in this path.','Show the fuel cell supplying the traction motor. Keep wheel output fixed. Separate chemical input from electric output and verify the energy balance.','FCEV hydrogen stack motor electric vehicle'],
      ['engine-bypass','Direct engine path in a hybrid','An engaged mechanical link can route engine torque to the wheels without a generator-to-motor conversion.','The ability to couple directly depends on road speed, gearing and controller decisions.','Check which two conversion rows remain after the electrical stages disappear.','Add a mechanically coupled drive state to a hybrid model. Preserve the same output request. Check that the generator loop is inactive and the single mechanical loss is counted once.','bypass clutch direct drive hybrid mode']
    ],
    render(k,s,[mode,wheel,eff,source]){
      const {head,foot,word,ink,teal,rust,box}=k;
      const {powers,lost,ratio}=M.energyChain(mode,wheel,eff,source);
      const labels=[['Battery terminals','Wheels'],['Fuel','Engine shaft','Generator output','Wheels'],['Fuel','Fuel cell output','Wheels'],['Fuel','Engine shaft','Wheels']][mode];
      head(s.title,'Steady power · no buffer exchange');
      plate(k,21,63,677,330);
      for(const [i,p] of powers.entries()){
        const y=115+228*i/(powers.length-1);
        word(labels[i],43,y,17,ink,640);
        box(228,y-23,302,35,'#c7ddd5',6);
        box(228,y-23,302*p/powers[0],35,teal,6);
        word(round(p,2)+' kW',665,y,17,ink,710,'right');
        if(i<powers.length-1){
          arrow(k,245,y+20,245,y+39,rust,2);
          word('Loss  '+round(p-powers[i+1],2)+' kW',272,y+36,15,rust,670);
        }
      }
      foot('Conversion losses  '+round(lost,2)+' kW','Path efficiency  '+round(ratio*100)+'%');
    }
  });
})();
