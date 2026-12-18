// The equations below are teaching models. No forces are inferred from the styling sketch.
(() => {
  const g=window.guide;
  const body=['Car Design News · Surfacing and visual identity','https://www.cardesignnews.com/designers/derek-jenkins-on-the-art-of-automotive-surfacingnbsp/2707455'];
  const road=['How a Car Works · Suspension','https://www.howacarworks.com/basics/how-car-suspension-works'];
  const drive=['How a Car Works · Transmission layouts','https://www.howacarworks.com/basics/how-the-transmission-works'];
  const steering=['Racecar Engineering · Ackermann steering geometry','https://www.racecar-engineering.com/articles/tech-explained-ackermann-steering-geometry/'];
  const differential=['MIT · How a differential works','https://www.mit.edu/course/2/2.972/OldFiles/www/reports/differential/differential.html'];
  const gears=['UC San Diego · Gear ratios','https://mae3.eng.ucsd.edu/machine-design/gear-ratios'];
  const rad=Math.PI/180;
  const fixed=(n,k=1)=>Number(n.toFixed(k));
  g.add({
    group:'Front-end identity',controls:['Light signature/Twin blades,Pixel row,Continuous bar','Lamp tilt/-24 24/°','Intake width/80 300 2/ px','Corner radius/0 34/ px','Lighting/Day,Night'],
    links:[body,['Hyundai Motor Group · Integrating lighting with surfaces','https://www.hyundaimotorgroup.com/en/story/CONT0000000000003469']],
    heading:'Design the same face twice',variants:true,
    evidence:'A running-light graphic can carry visual identity after the surfaces disappear at night. In these invented front views, the wheel track and windshield stay fixed. The lighting pattern and the apparent opening below it change independently.',
    experiment:'Compare the three signatures in night view at zero tilt. Switch to daylight and adjust only the intake. Which visual cue can you still identify from across the room?',
    rows:[
      ['lamp-graphic','Lamp graphics',[0,12,204,16,0],
        'Two sloping strokes repeat the edge of the hood. Tilting their inner ends changes the directional emphasis of the front.',
        'An expression such as “angry” depends on the viewer. Specify an angle or direction rather than relying on that word alone.',
        'Compare where the inner and outer tips meet the hood line.',
        'Make an original front elevation with paired lamp blades. Preserve the track and cabin. Check the lit silhouette separately.','automotive styling headlights DRL daylight running light face'],
      ['pixel-signature','Repeated light modules',[1,0,254,5,0],
        'Small rectangular light units establish a rhythm. Repeating their squared corners in the intake can make separate parts feel related.',
        'Too many tiny units merge at a distance. This drawing does not simulate optics or road-lighting requirements.',
        'Check the gap between adjacent light modules in both lighting conditions.',
        'Repeat a modular lamp motif across the front without changing the greenhouse. Test its identity in a small night view.','matrix lamp graphic repetition'],
      ['light-bar','Continuous light bar',[2,0,118,32,1],
        'Linking the lamps draws a horizontal line across the full width. It can unify the front even when the lower opening is small.',
        'A generic bar may be difficult to identify without a distinctive end treatment or proportion.',
        'Switch to daylight and compare the width of the intake to the light span.',
        'Bridge the lamps with a continuous light bar and give its ends a distinct shape. Verify the same width in day and night views.','grille front fascia opening width']
    ],
    render(k,s,[mode,angle,opening,round,night]){
      const {head,foot,word,box,oval,line,path,gradient,ink,c}=k;
      head(s.title,'Original front elevation');
      box(0,59,720,346,night?'#111e2a':'#d7e5e6');
      oval(360,359,322,24,'#0e203140');
      for(const x of [103,559])box(x,245,58,118,'#182431',10);
      path('M156 191L206 103Q360 70 514 103L564 191Z',gradient(0,89,0,184,night?'#182631':'#a9ccdb','#233847'),night?ink:'#667677',8);
      path('M76 332L80 221Q82 176 149 172Q360 154 571 172Q638 176 640 221L644 332Q360 375 76 332Z',
        night?'#223343':gradient(0,158,0,345,'#f3c488','#c66235','#853d2c'),ink,3);
      for(const m of [-1,1]){
        c.save();c.translate(360,0);c.scale(m,1);
        line([[82,226],[133,173],[161,171]],night?'#394d59':'#ffd49e',3);
        box(124,198,134,59,'#142234',Math.min(25,round));
        c.translate(185,226);c.rotate(-angle*rad);
        c.shadowBlur=night?22:3;c.shadowColor='#88caff';
        if(mode===1){for(let j=-3;j<=3;j++)box(j*16-6,-6,12,12,'#dcf6ff',2)}
        else{
          line([[-56,0],[43,0],[61,10]],'#dcf6ff',7);
          if(mode===0)line([[-44,14],[24,14]],'#accbe8',4);
        }
        c.restore();
      }
      if(mode===2){
        const x=185-56*Math.cos(angle*rad),y=226+56*Math.sin(angle*rad);
        line([[360-x,y],[360+x,y]],'#d9f6ff',6);
      }
      box(360-opening/2,265,opening,66,ink,round);
      for(let j=0;j<4;j++)box(377-opening/2,278+13*j,opening-34,2,night?'#24394d':'#637281',1);
      word('Front',360,391,16,night?'#d9e5ed':ink,600,'center');
      foot('Opening  '+opening+' px','Lamp tilt  '+angle+'°');
    }
  });

  // Unit step away from equilibrium, released at rest. Includes all three damping regimes.
  function response(t,omega,z){
    const u=t*omega;
    if(z===1)return (1+u)*Math.exp(-u);
    if(z<1){
      const w=Math.sqrt(1-z*z);
      return Math.exp(-z*u)*(Math.cos(w*u)+z/w*Math.sin(w*u));
    }
    const w=Math.sqrt(z*z-1),a=-z+w,b=-z-w;
    return (b*Math.exp(a*u)-a*Math.exp(b*u))/(b-a);
  }
  g.models={
    response,
    aero(speed,cl,front,cd,area){
      const q=.6125*(speed/3.6)**2,force=q*area*cl,F=force*front/100;
      return {F,R:force-F,force,drag:q*area*cd};
    },
    gear(a,b,rpm,torque,eff){
      const ratio=b/a,input=torque*rpm*Math.PI/30000;
      return {ratio,input,rpmOut:rpm/ratio,torqueOut:torque*ratio*eff/100,powerOut:input*eff/100};
    },
    drive(mode,braking,demand,cap,eff){
      const motor=!mode?0:braking?Math.min(demand,cap):mode===1?demand*.4:demand;
      const battery=braking?motor*eff/100:motor*100/eff;
      return {motor,battery,engine:braking?0:demand-motor,brakes:braking?demand-motor:0};
    }
  };
  g.add({
    group:'Spring and damper',controls:['Damping ratio/0 2 0.05//One is critical damping for this one-mass model.','Supported mass/150 650 25/ kg','Spring rate/10 60 2/ kN per m','Initial displacement/10 80 5/ mm'],
    links:[['OpenStax · Damped oscillations','https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations'],road],
    heading:'Separate the spring from the damper',
    evidence:'The spring stores energy and the damper dissipates it. The model solves m x″ + c x′ + k x = 0 after a displacement at zero velocity. Natural frequency is √(k/m) divided by 2π. The damping ratio sets c relative to 2√(km). This single mass has no tire compliance, road contact or unsprung mass.',
    experiment:'Keep mass, rate and starting displacement fixed. Raise the damping ratio from 0.2 to 1, then to 1.8. Watch for crossing the dotted center line and compare the return time.',
    rows:[
      ['underdamped','Underdamped return',[.2,350,28,65],
        'The body passes equilibrium and returns in successively smaller swings as the damper removes energy.',
        'Too little damping leaves persistent motion. At zero damping this idealized oscillator never settles.',
        'Pause at the first trough and compare its depth to the initial displacement.',
        'Tune a spring response with a small visible overshoot. Hold the mass and spring rate constant and measure the first two peaks.','bounce suspension damping shock absorbers rebound'],
      ['critical','Critical damping',[1,350,28,65],
        'For a linear single mass released from rest, critical damping returns toward equilibrium without crossing it at the boundary between the two regimes.',
        'A real suspension includes tires, multiple masses and nonlinear dampers. This value is not a universal tuning target.',
        'Compare the early part of the trace with a higher damping ratio.',
        'Show a controlled, non-oscillating return to a fixed rest height. Plot the displacement and compare against a slower overdamped response.','ride quality spring damping ratio'],
      ['overdamped','Overdamped return',[1.8,350,28,65],
        'Strong damping resists movement in both directions. The body returns without overshoot but approaches the last part slowly.',
        'A model with more resistance can stay away from rest longer. Less bounce need not mean faster recovery.',
        'Compare the remaining error half a second after release.',
        'Compare two non-oscillating suspension presets with the same starting displacement. Measure how long the slow tail persists.','settling time viscous damping']
    ],
    render(k,s,[z,m,rate,x0],t){
      const {c,word,box,line,path,oval,head,foot,ink,gold,rust,teal}=k;
      const w=Math.sqrt(rate*1000/m),time=t%3.6;
      const x=u=>x0*response(u,w,z);
      const y=177-x(time)*.85;
      head(z===0?'Undamped oscillation':s.title,'Displacement from rest');
      box(46,y-33,197,54,ink,11);word(m+' kg',145,y,20,'white',700,'center');
      const coil=[[96,y+21]];
      for(let i=1;i<=12;i++)coil.push([96+(i%2?25:-25),y+21+(301-y)*i/13]);
      coil.push([96,322]);line(coil,teal,5);
      box(183,y+21,10,321-y,'#8e9ba8',3);box(171,272,34,54,rust,5);
      box(47,320,196,19,ink,6);word('Fixed base',145,366,17,ink,600,'center');
      c.setLineDash([6,6]);line([[27,177],[266,177]],'#8e9ba8',2);line([[305,224],[690,224]],ink,1.3);c.setLineDash([]);
      word('mm',305,97,16);word('0',282,228);
      for(let n=0;n<4;n++){
        const X=305+n*106;
        line([[X,110],[X,337]],'#cad2cc',1);word(n+' s',X,363,16,ink,550,'center');
      }
      const point=u=>[305+106*u,224-x(u)*1.3];
      line(Array.from({length:361},(_,i)=>point(i/100)),teal,3);
      oval(...point(time),7,7,rust);
      foot('Natural frequency  '+fixed(w/(2*Math.PI),2)+' Hz',fixed(x(time))+' mm  ·  '+time.toFixed(2)+' s');
    }
  });

  g.add({
    group:'Aerodynamic balance',controls:['Air speed/20 220 5/ km per hour','Downforce coefficient/0 2.5 0.05//Positive here means downward.','Front share/10 90 5/%','Drag coefficient/0.2 1.2 0.01','Reference area/1 3 0.1/ m²'],
    links:[['NASA Glenn · Lift equation','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/lift-equation/'],['Racecar Engineering · Reading an aero map','https://www.racecar-engineering.com/tech-explained/what-is-an-aero-map/'],['NASA Glenn · Drag equation','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/']],
    heading:'Two force directions and one distribution',
    evidence:'With density 1.225 kg/m³, dynamic pressure is ½ρv². Multiply it by reference area and the chosen coefficient for each force. Using a positive downward convention, front share splits vertical load. A single equivalent center moves rearward when front share falls. No coefficient or real aero balance is inferred from this drawing.',
    experiment:'Set front share to half. Verify equal vertical arrows. Increase speed with all coefficients fixed and compare both forces. Then change front share alone.',
    rows:[
      ['downforce','Downforce versus drag',[140,.7,50,.39,2],
        'Aerodynamic force can act down as well as back. At fixed coefficients and reference area, both components grow with the square of air speed.',
        'The coefficients can change together when the shape changes. These separate inputs isolate the arithmetic and cannot predict a wing design.',
        'Compare the downward teal arrows with the rearward red arrow.',
        'Show separate downward and drag force vectors at one air speed. Keep the assumed coefficients visible.','lift wing negative lift front splitter rear wing aerodynamic drag'],
      ['aero-balance','Front and rear aero balance',[140,.7,35,.39,2],
        'Shifting the share of downforce between axles moves the effective load along the wheelbase even when total downforce stays fixed.',
        'The balance can change with ride height, yaw or pitch. The single-force model omits separate pitching moments.',
        'Watch the gold load marker move toward the axle carrying the larger share.',
        'Change front aero balance while preserving total downward force. Check that front and rear loads still sum to the total.','center of pressure centre of pressure aerodynamic balance'],
      ['aero-efficiency','Downforce per unit drag',[140,1.3,50,.56,2],
        'Dividing downforce by drag describes how much downward loading accompanies a unit of resistance at this operating point.',
        'A high ratio can coexist with too little absolute load. This simplified ratio uses one reference area for both coefficients.',
        'Change only drag coefficient, then double the speed. Which change moves the ratio?',
        'Compare two aero packages at one speed. Report both forces alongside the ratio.','lift drag ratio efficiency wing']
    ],
    render(k,s,[speed,cl,front,cd,area],t){
      const {head,foot,word,box,oval,line,path,teal,ink,rust,gold}=k;
      const {force,drag,F,R}=g.models.aero(speed,cl,front,cd,area);
      const peak=Math.max(F,R,drag,1),center=167+376*(1-front/100);
      head(s.title,'Relative arrow scale · nose left');
      for(let j=0;j<10;j++)box((j*78+t*speed)%790-70,224,47,3,'#9aaeb0',1);
      path('M60 279 Q95 249 200 245 L295 188 Q397 176 435 193 L520 240 L640 250 L653 309 H54Z','#879da6',ink,3);
      path('M231 242 L300 198 Q385 187 429 201 L488 242Z',ink);
      for(const x of [167,543]){oval(x,299,49,49,ink);oval(x,299,26,26,'#d7dcde')}
      const horizontal=140*drag/peak;
      line([[360,269],[360+horizontal,269]],rust,5);
      line([[350+horizontal,259],[360+horizontal,269],[350+horizontal,279]],rust,4);
      word('Drag '+Math.round(drag)+' N',335,344,16,rust,700,'center');
      for(const [x,v,which] of [[167,F,'Front'],[543,R,'Rear']]){
        word(which+' '+Math.round(v)+' N',x,92,18,teal,650,'center');
        if(!v)continue;
        const y=114+94*v/peak;
        line([[x,110],[x,y]],teal,6);line([[x-8,y-9],[x,y],[x+8,y-9]],teal,4);
      }
      line([[167,362],[543,362]],ink,2);
      if(force)oval(center,362,8,8,gold,ink,2);
      word(force?front+'% front · '+(100-front)+'% rear':'No vertical load',356,391,16,ink,650,'center');
      foot('Total downforce  '+Math.round(force)+' N','Down / drag  '+fixed(cl/cd,2));
    }
  });

  g.add({
    group:'Turning geometry',controls:['Turn radius/3 12 0.5/ m/From the center of the turn to the rear axle midpoint.','Wheelbase/2 4 0.1/ m','Track/1.2 2 0.1/ m','Path speed/2 20/ km per hour','Steering/Ackermann,Parallel'],
    links:[steering,differential],heading:'Four different paths through one turn',
    evidence:'At low speed with no slip, the front wheel axes intersect the rear axle line at the turn center. For wheelbase L, track W and radius R, the ideal inner angle is atan(L/(R − W/2)) and the outer angle uses R + W/2. The two rear path speeds are proportional to radius. Parallel steering here is a visual comparison against the same target paths.',
    experiment:'Set a tight radius. Compare where both projected front axes hit the rear axle line. Switch to parallel steering, then widen the turn.',
    rows:[
      ['ackermann','Ackermann steering',[4,2.7,1.6,8,0],
        'The inside front wheel follows a tighter path. It turns more sharply so all four wheels can roll around the same point.',
        'This low-speed construction ignores tire slip and compliance. High-speed cornering needs a different model.',
        'Trace the two dashed axes to the gold turn center.',
        'Animate a low-speed turn with distinct inside and outside front-wheel angles. Show the common turn center.','steering inner outer angle tracking front axle'],
      ['parallel-steer','Parallel steering',[4,2.7,1.6,8,1],
        'Giving both front wheels the centerline steering angle is simple to draw. It exposes why the wheels disagree in a tight turn.',
        'The extended axes hit the rear line at different points. The intended path would require slip.',
        'Compare the two red intercepts with the desired gold center.',
        'Compare parallel steering with ideal rolling geometry. Preserve radius and wheelbase and highlight the intercept error.','scrub low speed turn'],
      ['differential','Differential wheel speeds',[6,2.7,1.6,12,0],
        'In the same time the outside rear wheel travels farther. A differential allows the two axle shafts to rotate at different speeds.',
        'Path speeds say nothing by themselves about available traction. This assumes equal tire radii and rolling without slip.',
        'Compare the speed readouts and the moving dots. Increase track without changing radius.',
        'Show rear wheel speeds through one bend at fixed center speed. Verify that their mean equals the rear midpoint speed.','open diff corner turn split rear axle wheel rotation']
    ],
    render(k,s,[R,L,W,speed,parallel],t){
      const {head,foot,c,box,word,oval,line,ink,teal,rust,gold}=k;
      head(s.title,'Top view · left turn');
      const scale=Math.min(275/(R+W/2),230/L),x0=104,y=343;
      const point=(r,u)=>[x0+r*scale*Math.cos(u),y-r*scale*Math.sin(u)];
      line([[29,y],[423,y]],ink,1.5);
      const inner=R-W/2,outer=R+W/2;
      for(const [r,i] of [[inner,0],[outer,1]]){
        const x=x0+r*scale,fy=y-L*scale;
        const angle=Math.atan(L/(parallel?R:r)),hit=x-L*scale/Math.tan(angle);
        const color=i?ink:teal;
        const arc=Math.min(1.32,Math.asin(Math.min(1,243/(outer*scale))));
        line(Array.from({length:41},(_,j)=>point(r,arc*j/40)),i?'#899da3':'#79afa4',2);
        oval(...point(r,(t*speed/(3.6*R))%arc),5,5,color);
        c.setLineDash([6,5]);line([[x,fy],[hit,y]],color,1.7);c.setLineDash([]);
        if(parallel)oval(hit,y,5,5,rust);
        line([[x,fy],[x,y]],'#8199a1',3);
        for(const [cy,rot] of [[fy,-angle],[y,0]]){
          c.save();c.translate(x,cy);c.rotate(rot);box(-7,-17,14,34,color,4);c.restore();
        }
        const ty=i?241:110;
        word(i?'Outside':'Inside',460,ty,18,color,700);
        word(fixed(angle/rad)+'° front',460,ty+36,22,color);
        word(fixed(speed*r/R,2)+' km/h rear',460,ty+68,18,color);
      }
      oval(x0,y,8,8,gold,ink,2);
      word('Turn center',x0,381,16,ink,600,'center');
      foot(parallel?'Separate axis intercepts':'Common axis intercept','Target radius  '+R+' m');
    }
  });

  g.add({
    group:'Gearing and power',controls:['Input teeth/12 48 2','Output teeth/12 48 2','Input speed/300 4800 100/ rpm','Input torque/20 250 10/ N·m','Efficiency/60 100/%'],
    links:[gears,drive],heading:'Follow the tooth count',
    evidence:'For one meshing pair, reduction equals driven teeth divided by driving teeth. Output speed divides by that ratio. Output torque multiplies by the ratio and the assumed efficiency. Power equals torque times angular speed. The direction reverses. The sketch slows both wheels equally and uses simplified tooth profiles.',
    experiment:'Swap the two tooth counts and hold input torque and rpm constant. Check which shaft is faster. At full efficiency the two power readings match.',
    rows:[
      ['gear-reduction','Reduction gearing',[16,40,1200,80,95],
        'A small wheel drives a larger one. The driven shaft turns more slowly and gains torque when the reduction outweighs losses.',
        'Multiplication of torque does not create power. The larger gear needs physical space.',
        'Track the gold marks for one full turn of the small gear.',
        'Visualize one reduction stage. Label tooth counts and preserve input torque and speed while checking power.','transmission ratio torque power gear train'],
      ['gear-loss','Transmission losses',[24,24,1200,80,75],
        'At equal tooth counts both gears have the same speed magnitude. A loss factor reduces delivered torque and power.',
        'One constant efficiency omits speed, temperature and load dependence.',
        'Raise efficiency toward 100%. Observe power and speed separately.',
        'Show a one-to-one gear pair. Account for lost power and verify the shaft speeds match in magnitude.','direct drive reduction efficiency'],
      ['overdrive','Overdrive',[40,16,1200,80,95],
        'A large driving gear spins a smaller driven gear faster. The gain in shaft speed comes at the expense of torque.',
        'This is one gear pair. Road speed also depends on the final drive and rolling radius.',
        'Compare the small gear’s rotation rate and torque with the large gear.',
        'Show an overdrive stage beside the reduction case. Keep input power constant and report speed and torque.','higher gear transmission rpm']
    ],
    render(k,s,[a,b,rpm,torque,eff],t){
      const {head,foot,c,box,oval,word,line,ink,teal,gold,paper}=k;
      const {ratio,input:pi,rpmOut,torqueOut,powerOut}=g.models.gear(a,b,rpm,torque,eff);
      const rot=rpm/60*2*Math.PI*t/100;
      head(s.title,'Motion slowed 100×');
      for(const [n,x,angle,color] of [[a,360-2.55*a,rot+Math.PI/2,teal],[b,360+2.55*b,-rot/ratio-Math.PI/2+Math.PI/b,ink]]){
        const r=n*2.55;
        c.save();c.translate(x,210);c.rotate(angle);
        for(let i=0;i<n;i++){box(-3.7,-r-5,7.4,13,color,1);c.rotate(2*Math.PI/n)}
        oval(0,0,r-4,r-4,color);oval(0,0,r*.68,r*.68,paper);oval(0,0,r*.3,r*.3,color);
        line([[0,0],[0,-r+10]],gold,4);c.restore();
      }
      for(const [x,label,n,v,T] of [[36,'Input',a,rpm,torque],[683,'Output',b,rpmOut,torqueOut]]){
        const align=x===36?'left':'right';
        word(label+' · '+n+' teeth',x,86,17,ink,650,align);
        word(fixed(v)+' rpm',x,356,19,ink,650,align);
        word(fixed(T,2)+' N·m',x,384,17,ink,600,align);
      }
      foot('Ratio  '+fixed(ratio,3)+' : 1',fixed(pi,2)+' → '+fixed(powerOut,2)+' kW');
    }
  });

  g.add({
    group:'Powertrain architecture',variants:true,controls:['Energy path/Combustion,Parallel hybrid,Battery electric','Phase/Drive,Decelerate','Wheel power/10 100 5/ kW/Magnitude at the wheels.','Regenerative limit/0 60 5/ kW/Mechanical braking power that can reach the motor.','Electrical efficiency/65 100 5/%'],
    links:[drive,['U.S. DOE · All-electric vehicle components','https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work.html'],['U.S. DOE · Hybrid components','https://afdc.energy.gov/vehicles/how-do-hybrid-electric-cars-work']],
    heading:'Power source and driven wheels are separate decisions',
    evidence:'In this fictional parallel hybrid both sources can feed a common axle. In drive the motor supplies 40% of wheel demand. In braking the motor can recover up to the selected limit. Conversion losses apply only to the electrical branch. The engine number is mechanical output, not fuel consumption. Battery state, road load and traction limits are omitted.',
    experiment:'Compare the three layouts under braking at equal wheel power. Set the recovery limit below demand. The residual braking load must go elsewhere.',
    rows:[
      ['engine','Combustion path',[0,0,50,30,85],
        'In this conventional layout the engine supplies all the driven axle’s power through a mechanical path.',
        'This example has no traction motor. Its friction-only braking model omits engine braking.',
        'Change phase to check where braking energy goes. The electrical settings only apply when a motor is present.',
        'Sketch a conventional mechanical power path. Keep the driven axle fixed across the engine and electric comparison.','ICE rear engine fuel engine motor drivetrain'],
      ['hybrid','Parallel hybrid',[1,0,50,30,85],
        'An engine and a motor can both contribute mechanical power. Under braking the motor can act as a generator.',
        'The split is a teaching choice. A real hybrid can change operating mode and battery limits over time.',
        'Compare motor and engine contributions, then switch to deceleration.',
        'Show an illustrative parallel hybrid under drive and recovery. Preserve wheel power and label the assumptions.','HEV parallel hybrid electric electric assist'],
      ['regeneration','Electric drive and regeneration',[2,1,50,30,85],
        'When slowing, the motor can transfer part of the mechanical energy back to the battery. Braking beyond its limit goes to friction in this model.',
        'Battery acceptance, temperature and low motor speed can restrict recovery. No system returns all energy over a round trip.',
        'Compare the electrical return with the braking power at the wheels.',
        'Draw both power directions for a battery vehicle. Account separately for stored energy, conversion losses and friction.','EV BEV motor energy recovery regenerative braking battery']
    ],
    render(k,s,[mode,braking,demand,cap,eff],t){
      const {head,foot,box,line,oval,word,ink,teal,rust,paper}=k;
      const {motor,battery,engine,brakes}=g.models.drive(mode,braking,demand,cap,eff);
      const node=(x,y,n,p,color,enabled=true)=>{
        box(x-74,y-34,148,68,enabled?color:'#d2dbd8',10);
        word(n,x,y-6,16,enabled?paper:ink,650,'center');
        word(enabled?fixed(p,2)+' kW':'Absent',x,y+20,17,enabled?paper:ink,600,'center');
      };
      function route(A,B,p,color){
        const [x,y]=braking?B:A,[u,v]=braking?A:B;
        line([A,B],p?color:'#c6d1d1',p?4+p/13:2);
        if(p)for(let i=0;i<5;i++){
          const f=(t*.35+i/5)%1;oval(x+(u-x)*f,y+(v-y)*f,3,3,paper);
        }
      }
      head(s.title,braking?'Deceleration':'Drive');
      route([125,119],[546,205],engine,ink);route([125,286],[337,286],battery,teal);route([337,286],[546,205],motor,teal);
      route([546,330],[546,205],brakes,rust);
      node(125,119,'Engine',engine,ink,mode!==2);
      node(125,286,'Battery',battery,teal,mode!==0);
      node(337,286,'Motor shaft',motor,teal,mode!==0);
      node(546,205,'Wheels',demand,ink);node(546,330,'Friction',brakes,rust);
      word(!mode?'Friction braking only':braking?'Recovery limit  '+cap+' kW':'Recovery available on deceleration',42,363,16,teal);
      foot('Electrical loss  '+fixed(Math.abs(battery-motor),2)+' kW',motor?eff+'% conversion setting':'No electrical flow');
    }
  });
  const preview=g.preview;
  g.preview=(s,v=s.values)=>{
    const byId=id=>g.items.find(r=>r.id===id);
    if(s.group==='Drivetrain')return byId(v[0]===100?'fwd':v[0]===0?'rwd':'awd');
    if(s.group==='Spring and damper')return byId(v[0]<1?'underdamped':v[0]===1?'critical':'overdamped');
    if(s.group==='Gearing and power')return byId(v[1]>v[0]?'gear-reduction':v[1]<v[0]?'overdrive':'gear-loss');
    if(['ackermann','parallel-steer'].includes(s.id))return byId(v[4]?'parallel-steer':'ackermann');
    return preview(s,v);
  };
  g.inactive=(s,[mode,braking,demand,cap])=>{
    if(s.group!=='Powertrain architecture')return {};
    const blocked={};
    if(!mode||!braking)blocked[3]='Select a hybrid or electric vehicle and decelerate to recover energy.';
    if(!mode||braking&&cap===0)blocked[4]='Efficiency applies when current flows through the motor.';
    return blocked;
  };
  for (const id of ['strut']) {
    const group=g.items.find(s=>s.id===id).group;
    const siblings=g.items.filter(s=>s.group===group);
    for(const s of siblings)s.variants=siblings.map(t=>t.id);
  }
  g.items.find(s=>s.id==='fwd').aliases='FWD front engine transverse transaxle front drive';
  g.items.find(s=>s.id==='rwd').aliases='RWD rear drive propshaft longitudinal';
  g.items.find(s=>s.id==='awd').aliases='AWD 4WD driven axles all wheel drive four wheel drive';
  g.focusPairs([
    ["stance","beltline",[3],"Low vs rising beltline","The wheelbase and roof are fixed. Watch the lower corner of the rear glass."],
    ["fwd","awd",[0],"Front drive vs split torque","Compare which axle receives the same total output."],
    ["downforce","aero-balance",[2],"Move the aerodynamic load","The force balance moves. Check whether the total changes."],
    ["ackermann","parallel-steer",[4],"Ackermann vs parallel steering","Use the same turn radius and speed. Compare the axes of the two front wheels."]
  ]);
})();
