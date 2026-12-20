// Powertrain close-ups. The pitch circles, linkage lengths and reaction
// limits come from the numeric models shared with the vehicle checks.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {deg,turn,mix,clamp,round,dashed,arrow,dimension,rim,pin,plate,study}=g.vehicle;
  const boreStroke=['NASA Glenn · Bore and stroke','https://www.grc.nasa.gov/www/K-12/airplane/stroke.html'];
  const engine=['How a Car Works · Cylinder arrangements','https://www.howacarworks.com/basics/the-engine'];
  study({
    group:'Cylinder packaging',selector:'Bank layout',start:'boxer-engine',
    question:'Why do engines with the same number of cylinders fit different shapes?',
    controls:['Cylinder count/4 12 2','Bore/65 105 5/ mm','Stroke/60 110 5/ mm'],defaults:[6,90,80],
    links:[engine,boreStroke,['Porsche · Opposed pistons in a flat engine','https://newsroom.porsche.com/en_US/technology/porsche-flat-engine-sports-car-tradition-design-principle-internal-combustion-engine-lightweight-power-dynamic-15767.html']],
    heading:'Pack the same cylinders into one or two banks',
    evidence:'An inline engine keeps one row along the crank. A V uses two angled banks, while the illustrated boxer has opposing banks. A boxer also has a specific piston phasing that a top view alone cannot establish. These packing studies use a 90° V, a fixed illustrative wall allowance and equal bore spacing. They omit the heads, exhaust and ancillaries.',
    experiment:'Start with six cylinders. Change the arrangement alone and compare the end and plan views. Confirm that swept volume stays unchanged. Then change only the bore.',
    rows:[
      ['inline-engine','Inline engine','One row of cylinders makes a narrow block that grows longer with each cylinder.','The installed height also depends on tilt, intake, sump and cylinder head.','Count the gold bore centers in plan and the single bank at the end.','Arrange the cylinders in one bank along a common shaft. Preserve individual bore and stroke. Verify the number of longitudinal positions.','straight six inline four engine layout'],
      ['v-engine','V engine','Two banks share a crankshaft. Pairing cylinders can shorten the block at the cost of width.','Real bank angle and stagger depend on packaging and crank design.','Compare the 90° pair on the left with the two rows in plan.','Divide the original cylinder count across two angled banks. Preserve swept volume. Show end and plan views and check bank clearance.','V6 V8 V12 block vee layout'],
      ['boxer-engine','Boxer engine layout','Horizontally opposed banks spread across the vehicle and keep the block low above the crank.','A flat silhouette alone cannot distinguish a boxer from a 180° V. The crank pins differ.','Look at the low horizontal footprint in the end view.','Lay opposing banks horizontally. Keep the same bores and strokes. Check the increased width and specify mirrored piston movement for the boxer arrangement.','flat four horizontally opposed engine']
    ],
    render(k,s,[m,n,bore,stroke]){
      const {head,foot,word,ink,box,oval,line,c,teal}=k;
      head(s.title,'End and plan · separate scales');
      const banks=m?2:1,per=n/banks;
      const angles=[[0],[-45,45],[-90,90]][m];
      plate(k,21,64,318,322);plate(k,351,64,348,322);
      word('End view',179,96,17,ink,700,'center');word('Plan view',526,96,17,ink,700,'center');
      const width=bore*.61,h=54+stroke*.69;
      const y=[290,273,232][m];
      for(const a of angles){
        c.save();c.translate(179,y);c.rotate(a*deg);
        box(-width/2,-h,width,h-24,'#95c9c0',4,ink,2);
        box(-width/2+7,-h+13,width-14,h-48,'#d7e8e0',3);
        box(-width/2+7,-h+22,width-14,21,'#d58551',4,ink,2);
        line([[0,-h+34],[0,0]],ink,8);
        c.restore();
      }
      oval(179,y,29,29,teal,ink,2);pin(k,179,y,11);
      const slot=(bore+12)*.212,span=slot*per;
      line([[526-span/2-15,225],[526+span/2+15,225]],ink,5);
      for(const a of angles){
        const cY=225+Math.sin(a*deg)*h*.45;
        box(526-span/2-5,cY-slot/2-4,span+10,slot+8,'#94beb6',6,ink,2);
        for(let i=0;i<per;i++){
          const x=526+slot*(i-(per-1)/2);
          oval(x,cY,bore*.106,bore*.106,'#33615e',ink,1.3);
          pin(k,x,cY,3);
        }
      }
      word(['One upright bank','90° example','Opposed banks'][m],179,365,16,teal,700,'center');
      word(per+' positions per bank',526,365,16,teal,700,'center');
      foot(n+' cylinders  ·  '+round(n*Math.PI*bore*bore*stroke/4e6,2)+' L swept',banks===1?'One row':'Two rows');
    }
  });
  M.piston=(bore,stroke,rod,angle)=>{
    const r=stroke/2,a=angle*Math.PI/180;
    const dx=r*Math.sin(a),dy=-r*Math.cos(a);
    const travel=r+rod+dy-Math.sqrt(rod*rod-dx*dx);
    return {dx,dy,travel,swept:Math.PI*bore*bore*stroke/4000,area:Math.PI*bore*bore/4};
  };
  study({
    group:'Piston motion',selector:'Inspection',motion:true,model:M.piston,start:'slider-crank',
    question:'How do I turn a spinning crank into a believable piston stroke?',
    controls:['Bore/60 110 5/ mm','Stroke/60 110 5/ mm','Connecting rod/125 180 5/ mm','Compression ratio/6 14 0.5/ to 1'],defaults:[85,90,145,9],
    links:[boreStroke,['Penn State · Slider-crank geometry (PDF)','https://www.me.psu.edu/sommer/me481/notes_03_01.pdf#page=9'],
      ['NASA Glenn · Four-stroke cycle','https://www.grc.nasa.gov/www/K-12/BGP/ottoa.html'],
      ['X-Engineer · Cylinder volumes and compression ratio','https://x-engineer.org/engine-piston-cylinder-parameters/']],
    heading:'Travel, swept volume and trapped volume',
    evidence:'The crank radius is half the stroke. Projecting a rigid connecting rod onto the cylinder axis gives piston position. Swept volume is bore area times travel between dead centers. Compression ratio compares the largest and smallest total volumes, which both include clearance. Two crank turns complete an ideal four-stroke cycle here. Valve timing is schematic, with no overlap, pressure or combustion simulation.',
    experiment:'Step through a reversal. Compare the piston with the dotted harmonic reference at a quarter turn. Lengthen the rod and compare the gap. Then keep stroke fixed and change compression ratio. Only the space above top dead center should change.',
    rows:[
      ['slider-crank','Slider-crank linkage','The crank pin moves on a circle. A fixed-length connecting rod constrains the piston pin to one axis. A finite rod shifts the piston away from a simple sine wave.','A single crank angle cannot tell the two engine revolutions apart.','Compare the moving pin with the dotted harmonic reference at mid-stroke.','Drive a piston from a rotating crank and rigid rod. Keep the bore axis fixed. Verify the rod length at every angle and the two dead centers one stroke apart.','crankshaft conrod slider piston rod length'],
      ['swept-volume','Bore and swept volume','A wider bore increases the piston face area with the square of diameter. A longer stroke increases swept volume linearly.','The swept figure excludes the clearance space above a piston at its highest point.','Look between the amber top and bottom positions. Change bore and watch the volume.','Compute swept volume per cylinder from bore and stroke. Preserve rod length. Verify that doubling bore quadruples swept volume and doubling stroke doubles it.','engine displacement cubic centimeters'],
      ['compression-ratio','Geometric compression ratio','Keeping stroke and bore fixed while reducing the volume left at the top raises the compression ratio.','This geometric ratio alone cannot predict cylinder pressure or efficiency.','Watch the thin space above the top reversal and the minimum volume readout.','Change geometric compression by moving the chamber roof. Preserve bore and stroke. Verify the maximum to minimum volume ratio over a full revolution.'],
      ['four-stroke','Four-stroke cycle','Intake and expansion both move the piston down. Compression and exhaust move it up. Valve state distinguishes similar positions in the two revolutions.','The demonstration opens valves exactly at stroke boundaries. Real valve timing can overlap.','Follow the highlighted phase across all four intervals before the intake repeats.','Animate intake, compression, expansion and exhaust in order. Preserve the crank linkage. Verify one cycle per 720° and check the valve states at each midpoint.','otto engine gas exchange combustion valves']
    ],
    render(k,s,[m,b,stroke,L,C],t){
      const {head,foot,word,ink,box,oval,teal,rust,line}=k;
      const a=(t*90+55)%720,j=Math.floor(a/180);
      const {dx,dy,travel,swept,area}=M.piston(b,stroke,L,a);
      const gap=stroke/(C-1),volume=swept/(C-1)+area*travel/1000;
      const h=300,r=stroke/2,y0=h-r-L,y=y0+travel,H=y0-11-gap;
      head(s.title,'Single cylinder · two turns');
      const x=170;
      k.c.save();k.c.translate(x,54);k.c.scale(.89,.89);k.c.translate(-x,0);
      const gas=['#86c7c1','#c4a259','#e87736','#93a4ad'];
      box(x-b/2,H,b,y-11-H,gas[j],0);
      line([[x-b/2,y0+stroke+19],[x-b/2,H],[x+b/2,H],[x+b/2,y0+stroke+19]],ink,4);
      for(let i=0;i<2;i++){
        const X=x+(2*i-1)*b*.25,d=j===(i?3:0)?Math.min(5,gap*.7):0;
        line([[X,H-20+d],[X,H+d]],ink,3);
        line([[X-10,H+d],[X+10,H+d]],d?teal:ink,4);
      }
      dashed(k,[[x,y0],[x,360]],'#839e9d',1.5);
      oval(x,h,r,r,'#c7ddd5',ink,2);
      line([[x,h],[x+dx,h+dy]],teal,14);
      line([[x+dx,h+dy],[x,y]],ink,8);
      box(x-b/2+2,y-11,b-4,29,'#cdd9db',3,ink,2);
      for(const yy of [y-6,y-2])line([[x-b/2+4,yy],[x+b/2-4,yy]],teal,1.4);
      pin(k,x,h,9);pin(k,x+dx,h+dy,7);pin(k,x,y,6);
      if(!m){
        dashed(k,[[x-92,y0+r+dy],[x+91,y0+r+dy]],rust,2);
        line([[x+79,y0+r+dy],[x+79,y]],teal,4);
      }else if(m<3){
        const top=m===1?y0-11:H,low=m===1?top+stroke:y0-11;
        for(const y of [top,low])line([[x+b/2+6,y],[x+96,y]],rust,2);
        line([[x+79,top],[x+79,low]],rust,3);
      }
      k.c.restore();
      plate(k,312,71,379,302);
      word(['Piston travel','Swept volume','Clearance volume','Valve state'][m],337,110,18,ink,670);
      word([round(travel,2)+' mm',round(swept)+' cm³',round(swept/(C-1))+' cm³',['Inlet open','Both closed','Both closed','Outlet open'][j]][m],337,146,23,teal,720);
      const names=['Intake','Compress','Expand','Exhaust'];
      for(let i=0;i<4;i++){
        const X=330+86*i;
        box(X,185,83,39,i===j?gas[i]:'#d4e0dd',5);
        word(names[i],X+41,210,14,ink,i===j?710:560,'center',77);
      }
      const Y=value=>253+value*.73;
      const trace=Array.from({length:145},(_,i)=>[330+i*342/144,Y(M.piston(b,stroke,L,i*5).travel)]);
      line(trace,teal,2.4);
      dashed(k,[[330+a*342/720,224],[330+a*342/720,346]],ink,1.2);
      pin(k,330+a*342/720,Y(travel),5);
      word('0°',328,362,14,ink,600);word('720°',672,362,14,ink,600,'right');
      foot(names[j]+'  ·  '+round(a,0)+'° crank','Volume  '+round(volume)+' cm³');
    }
  });

  M.planetary=(m,S,P,input)=>{
    const R=S+2*P;
    const sun=[input,0,0,input,input][m],ring=[0,input,input*(S+R)/R,-input*S/R,input][m];
    const carrier=(sun*S+ring*R)/(S+R),planet=carrier-(sun-carrier)*S/P;
    return {S,R,P,sun,ring,carrier,planet,out:[carrier,carrier,ring,ring,carrier][m]};
  };
  function gear(k,x,y,r,n,a,color,label=false){
    const {line,oval}=k;
    oval(x,y,r,r,color,k.ink,1.8);
    for(let i=0;i<n;i++){
      const b=a+turn*i/n;
      line([[x+(r-4)*Math.cos(b),y+(r-4)*Math.sin(b)],[x+r*Math.cos(b),y+r*Math.sin(b)]],'#e9f1e8',1.7);
    }
    line([[x,y],[x+(r-7)*Math.cos(a),y+(r-7)*Math.sin(a)]],label?'white':k.ink,3.8);
    pin(k,x,y,5);
  }
  study({
    group:'Planetary gears',selector:'Input and hold',motion:true,model:M.planetary,start:'planet-carrier',
    question:'How can one set of gears slow, reverse or speed up a shaft?',
    controls:['Sun teeth/12 36 6','Planet teeth/12 30 3','Input speed/300 1800 100/ rpm'],defaults:[24,18,900],
    links:[['MIT · Epicyclic drive ratios, topic 6 (PDF)','https://pergatory.mit.edu/resources/FUNdaMENTALs%20Book%20pdf/FUNdaMENTALs%20Topic%206.PDF#page=34'],
      ['UC Berkeley · Relative gear velocities (PDF)','https://lwlin.me.berkeley.edu/me102B/Gear2.pdf#page=2'],
      ['MathWorks · Planetary gear constraints','https://www.mathworks.com/help/sdl/ref/planetarygear.html']],
    heading:'Hold a different member',
    evidence:'The ring tooth count equals the sun count plus twice the planet count. The carrier speed is the tooth-weighted mean of sun and ring speeds. The markers follow the pitch circles at 1/100 speed. Small ticks mark spacing, without modeling tooth profiles, friction or backlash.',
    experiment:'Hold the ring, then the sun. For 24 sun teeth and 18 per planet check for 60 ring teeth. Now hold the carrier and trace the reversed ring marker. In direct lock the planets should stop spinning relative to the arm.',
    rows:[
      ['planet-carrier','Ring held · carrier out','A driven sun makes the planets walk around a fixed internal ring. The carrier follows more slowly.','A rotating carrier is also the reference frame for planet spin. A fixed-axis tooth ratio misses this.','The dark ring mark remains stationary as the three pin centers orbit.','Hold the annulus and turn the sun. Preserve tooth counts. Check carrier speed against sun speed times sun teeth divided by the combined sun and ring counts.','epicyclic reduction planetary transmission'],
      ['planet-ring-drive','Sun held · carrier out','A driven outer ring and fixed sun turn the carrier in the same direction. This reduction differs from driving the smaller sun.','Equal input speeds do not imply equal carrier speeds when the input member changes.','Find the fixed central mark and the moving outer mark.','Lock the sun and drive the ring. Preserve gear geometry and compare the carrier reduction with ring-held drive. Verify the weighted mean speed.'],
      ['planet-overdrive','Carrier in · ring out','With the sun fixed, driving the carrier makes the outer ring run faster than the input.','Higher output speed is not extra power. Ideal torque falls for a given input power.','Compare the amber carrier arm speed with the outside marker.','Use the carrier as input and hold the sun. Preserve tooth counts. Verify that ring speed exceeds input by the reciprocal of the ring-input reduction.'],
      ['planet-reverse','Carrier held · reverse','Stationary planet centers turn the system into a fixed-axis gear train. The sun and ring rotate in opposite directions.','The outer mesh is internal. Treating it as a second external pair would flip the direction twice.','Look at the sign of the ring speed while the arms stay still.','Fix the planet centers. Turn the sun and check that ring speed equals negative input times the sun-to-ring tooth ratio.'],
      ['planet-direct','Direct lock','Driving sun and ring together leaves no relative motion among the gear members. The carrier turns at input speed.','This is a kinematic lock condition. The drawing omits the clutch used to select it.','Follow one planet mark relative to its arm.','Drive the sun and ring at the same speed. Preserve the gearset. Verify equal absolute speeds and zero planet spin relative to the carrier.']
    ],
    render(k,s,[m,S,P,n],t){
      const {head,foot,word,oval,line,ink,teal,rust}=k;
      const z=M.planetary(m,S,P,n),q=(t+.25)*turn/6000;
      const x=193,y=227,r=148,p=r*P/z.R,a=r*S/z.R;
      head(s.title,'Pitch circles · 1/100 speed');
      oval(x,y,r+11,r+11,ink);
      oval(x,y,r,r,'#d7e8e4');
      for(let i=0;i<z.R;i++){
        const b=q*z.ring+turn*i/z.R;
        line([[x+r*Math.cos(b),y+r*Math.sin(b)],[x+(r+5)*Math.cos(b),y+(r+5)*Math.sin(b)]],'#93bab5',1.5);
      }
      pin(k,x+(r+5)*Math.cos(q*z.ring),y+(r+5)*Math.sin(q*z.ring),7);
      gear(k,x,y,a,S,q*z.sun,teal,true);
      for(let i=0;i<3;i++){
        const b=q*z.carrier+turn*i/3,X=x+(r-p)*Math.cos(b),Y=y+(r-p)*Math.sin(b);
        gear(k,X,Y,p,P,q*z.planet,'#c4a26c');
        line([[x,y],[X,Y]],'#6d3e2baa',6);pin(k,X,Y);
      }
      pin(k,x,y);
      word('Speed in rpm',399,106,17,ink,700);
      for(const [i,[name,v]] of [['Sun',z.sun],['Ring',z.ring],['Carrier',z.carrier],['Planet spin',z.planet]].entries()){
        word(name,399,157+i*44,18,ink,600);
        word(round(v,1)+'',672,157+i*44,18,v<0?rust:teal,710,'right');
      }
      word('Ring  '+z.R+' teeth',398,350,18,ink,700);
      foot('Output  '+round(z.out,1)+' rpm','Output / input  '+round(z.out/n,3)+'×');
    }
  });
  // Maximum sustainable torque in a straight line. The selected model sets
  // a ceiling and makes no assumption that a controller requests that torque.
  M.diffLimit=(m,L,H,ratio)=>{
    const low=Math.min(L,H),high=Math.max(L,H);
    const allowed=m===0?low:m===1?Math.min(high,low*ratio):high;
    return {a:L<=H?low:allowed,b:L<=H?allowed:low,total:low+allowed};
  };
  study({
    group:'Differential traction',selector:'Axle coupling',model:M.diffLimit,start:'torque-bias',
    question:'Why can one wheel on a slippery patch limit both driven wheels?',
    controls:['Left tire limit/0 700 10/ N·m','Right tire limit/0 700 10/ N·m','Bias limit/1 5 0.25/ to 1'],
    defaults:[140,630,3],locks:v=>v[0]===1?{}:{3:'The bias limit applies to the torque-biasing mechanism only.'},
    links:[['Eaton · Open, locking and limited-slip differentials (PDF)','https://www.eaton.com/content/dam/eaton/products/differentials-traction-control/eaton-ebook-5-things-differentials-epdl200-0617.pdf#page=5'],
      ['Torsen · Interpreting torque bias ratio','https://torsen.com/faqs/what-is-tbr/'],
      ['Eaton · Locked axle behavior','https://automotive.eaton.com/gb/en-gb/products/differentials-traction-control/locking-differentials.html']],
    heading:'Separate an axle ceiling from its actual output',
    evidence:'The tire limits are independent synthetic inputs. An ideal open unit delivers equal left and right torque. The biasing example caps the higher side at a multiple of the lower one, with no preload. The ideal locked example permits independent reactions at a common speed. Bars show straight-line traction ceilings assuming adequate input torque, not a demanded or measured split.',
    experiment:'Leave the right side at 630 N·m. Reduce the left side to zero and compare all three totals. Restore 140 N·m. A three-to-one bias permits 420 N·m on the higher side in this model.',
    rows:[
      ['open-differential','Open differential','Equal output torque lets both wheels turn at different speeds in a bend. On unequal surfaces, the lower torque ceiling limits both sides.','Bearing friction and wheel acceleration complicate the ideal equal-torque result.','Compare the filled bars when their gray limits differ.','Implement an ideal open axle with equal steady output torques. Preserve the two traction limits. Check the maximum sustainable output against twice the limiting side.'],
      ['torque-bias','Torque-biasing differential','The higher-grip side can react more torque, up to a multiple of the lower side.','Multiplying a truly zero reaction still gives zero. This model excludes preload and brake assistance.','Vary the ratio until the higher bar reaches its own cap.','Model a bounded torque bias. Hold both traction limits fixed. Check the ratio at a small nonzero reaction and verify the zero-reaction case.','TBR limited slip helical LSD torque sensing'],
      ['differential-lock','Locked axle','A lock enforces common speed while allowing unequal reactions. The ideal straight-line upper bound can use the sum of both tire limits.','On a bend the required wheel speeds differ. Tire scrub or driveline wind-up lies outside the example.','Check that one bar can remain high when the opposite capacity falls to zero.','Couple the wheel speeds while preserving separate torque ceilings. Verify that the ideal straight-line bound equals their sum. Check a corner separately for speed conflict.','locking differential locker solid coupling']
    ],
    render(k,s,[m,L,H,q]){
      const {head,foot,word,line,ink,teal,box,rust}=k;
      const {a,b,total}=M.diffLimit(m,L,H,q);
      head(s.title,'Ideal steady torque ceiling');
      plate(k,21,65,677,313);
      line([[138,279],[582,279]],ink,11);
      line([[360,279],[360,333]],teal,12);
      for(const [j,T] of [L,H].entries()){
        const x=138+444*j,U=[a,b][j];
        box(x-35,115,70,126,'#b5c8c6',5);
        box(x-35,241-T*.18,70,T*.18,'#8ca8a7',3);
        box(x-35,241-U*.18,70,U*.18,teal,3);
        line([[x-40,241-T*.18],[x+40,241-T*.18]],rust,3);
        box(x-37,257,74,45,ink,9);
        word((j?'Right':'Left')+'  '+T,x,99,16,ink,650,'center');
        word(U+'',x,287,19,'white',710,'center');
      }
      box(301,245,118,69,ink,16);
      word(['Open',q+' to 1','Locked'][m],360,286,18,'white',690,'center');
      word('Tire limit',360,126,17,rust,660,'center');
      word('Available at axle',360,173,17,teal,660,'center');
      word(total+' N·m',360,210,23,ink,740,'center');
      word('Left and right reactions in N·m',360,359,16,ink,600,'center');
      foot('Total limit  '+total+' N·m','Unused capacity  '+(L+H-total));
    }
  });

  M.shift=(mode,initial,final,duration,t)=>{
    const u=Math.max(0,Math.min(1,(t-3)/duration+.5));
    const a=mode===0?Math.max(0,1-3*u):1-u,b=mode===0?Math.max(0,3*u-2):u;
    return {u,a,b,ratio:initial*(1-u)+final*u,weighted:a*initial+b*final};
  };
  study({
    group:'Changing the ratio',selector:'Transmission',model:M.shift,motion:true,start:'dual-clutch',
    question:'Why do some gear changes interrupt the push while others feel continuous?',
    controls:['Starting reduction/2 4 0.1/×','Ending reduction/0.8 1.8 0.1/×','Illustrative shift/0.5 3 0.25/ s'],defaults:[3.2,1.4,2],
    links:[['How a Car Works · Selecting fixed gears','https://www.howacarworks.com/basics/how-the-transmission-works'],
      ['Honda · Odd and even clutch paths','https://global.honda/en/newsroom/news/2009/2090908aeng.html'],['Honda · Variable pulley diameters','https://global.honda/en/tech/CVT/']],
    heading:'Change the torque path or change a pulley radius',
    evidence:'The manual example interrupts the single path. The dual-clutch sketch preselects the second path and blends ideal torque shares. Its two hard gear ratios stay distinct. The CVT uses one path with a continuously variable pulley ratio. All three sketches prescribe the same shift interval. They omit inertia, belt tension, clutch heat, synchronization and controller delay.',
    experiment:'Pause during the shaded interval. On the manual example look for zero transmitted torque. On the dual-clutch example check that the colored shares sum to 100%. On the CVT compare the two effective radii.',
    rows:[
      ['single-clutch','Single-clutch shift','One clutch unloads the current gear before the next ratio takes over. The drawing leaves a visible gap in transmitted torque.','The gap is an illustrative schedule. Actual engagement depends on controls, engine and synchronizers.','Follow the break in the lower trace during the highlighted shift window.','Animate a manual upshift with one interrupted path. Keep both gear ratios. Check that clutch torque falls before the ratio changes and recovers afterward.'],
      ['dual-clutch','Dual-clutch handover','Separate clutches route adjacent gears. One path can be prepared while another carries torque, allowing a controlled overlap.','Blending clutch torques does not lock both fixed ratios to the engine at once. The example omits clutch slip dynamics.','Compare the amber path with the teal path through the shaded interval.','Preselect the next gear on a separate shaft. Keep the two geared ratios fixed. Plot complementary transmitted torque shares without forcing incompatible shaft speeds.','DCT preselection clutch overlap automatic shifts'],
      ['cvt','Continuously variable transmission','Changing two effective pulley radii changes the ratio while the belt remains in the same path.','The diagram shows effective radii only. The belt outline omits tension and exact wrap length.','Watch one radius rise while the other falls. No second gear path appears.','Show one belt coupling continuously varying pulley radii. Preserve initial and final ratios. Verify that driven radius divided by drive radius follows the intended ratio.','CVT variator pulley automatic']
    ],
    render(k,s,[mode,A,B,T],t){
      const {head,foot,word,ink,box,oval,line,teal,rust}=k;
      const time=(t+2.6)%6,z=M.shift(mode,A,B,T,time);
      head(s.title,'Ideal path · 6 s loop');
      const X=x=>59+x*100,Y=y=>365-23*y;
      if(mode===2){
        const r=93/(1+z.ratio),R=93-r,L=290,F=215,G=505,y=153;
        const sin=(R-r)/L,cos=Math.sqrt(1-sin*sin);
        for(const [x,radius] of [[F,r],[G,R]]){
          oval(x,y,radius,radius,'#8dc1b5',ink,3);
          pin(k,x,y,5);
          line([[x,y],[x,y-radius]],teal,3);
        }
        for(const d of [-1,1])line([[F-r*sin,y+r*cos*d],[G-R*sin,y+R*cos*d]],ink,4);
        word('Drive',99,161,17,ink,650);
        word('Driven',663,161,17,ink,650,'right');
        word(round(z.ratio,2)+'×',360,160,20,teal,710,'center');
      }else{
        const data=[[A,z.a,teal],[B,z.b,rust]];
        line([[73,155],[202,155]],ink,8);
        if(!mode){
          box(132,132,11,45,ink,3);
          box(151+27*(1-z.a-z.b),132,11,45,teal,3);
        }
        for(const [i,[ratio,share,col]] of data.entries()){
          const y=105+100*i,lineColor=share>0?col:'#afbfc0';
          line([[202,155],[241,y],[485,y],[527,155]],lineColor,3+6*share);
          if(mode===1){
            box(260,y-18,8,36,ink,3);
            box(273+16*(1-share),y-18,8,36,col,3);
          }
          box(323,y-21,75,42,ink,8);
          word(round(ratio)+'×',360,y+7,18,'white',710,'center');
          word(Math.round(100*share)+'%',463,y-13,17,col,680,'right');
        }
        line([[527,155],[645,155]],ink,8);
        word('Input',71,127,16,ink,600);
        word('Output',644,127,16,ink,600,'right');
      }
      plate(k,37,249,646,144);
      box(X(3-T/2),256,T*100,111,'#f3d9b8');
      const points=Array.from({length:181},(_,i)=>[X(i/30),Y(M.shift(mode,A,B,T,i/30).weighted)]);
      line([[X(0),Y(0)],[X(6),Y(0)]],ink,1.5);
      line(points,teal,3);
      dashed(k,[[X(time),256],[X(time),366]],ink,1.5);
      pin(k,X(time),Y(z.weighted));
      word('Output torque for one unit of input',360,387,15,ink,640,'center');
      foot('Torque multiplier  '+round(z.weighted,2)+'×',time.toFixed(2)+' s');
    }
  });
  const motorPaper=['University of Tennessee · Motor torque and speed regions (PDF)','https://web.eecs.utk.edu/~tolbert/publications/icems_2005.pdf#page=1'];
  M.motor=(rpm,torque,power,ratio)=>{
    const omega=rpm*Math.PI/30;
    const knee=power*1000/torque*30/Math.PI;
    const Nm=Math.min(torque,omega?power*1000/omega:Infinity);
    return {knee,Nm,kW:Nm*omega/1000,speed:.32*omega/ratio,thrust:Nm*ratio/.32};
  };
  study({
    group:'Traction motor curve',selector:'Readout',model:M.motor,start:'power-limit',
    question:'Why does an electric motor pull hard at first and then taper off?',
    controls:['Motor speed/0 12000 100/ rpm','Torque ceiling/160 400 10/ N·m','Power ceiling/50 150 5/ kW','Fixed reduction/4 12 0.5/×'],defaults:[6500,280,100,8],
    links:[motorPaper,['Texas Transportation Institute · Constant-power operating region (PDF)','https://static.tti.tamu.edu/swutc.tamu.edu/publications/technicalreports/466620-1%20Appendix%20A-125%20thru%20A-169.pdf#page=13'],
      ['UC San Diego · Gear ratios','https://mae3.eng.ucsd.edu/machine-design/gear-ratios']],
    heading:'Look for the knee between the two limits',
    evidence:'This ideal motor follows the lower of a torque ceiling and a power ceiling divided by angular speed. The corner occurs where those two bounds meet. A fixed reduction multiplies torque and divides speed at a 0.32 m rolling radius. Ignore losses, thermal limits, traction and maximum voltage beyond the drawn range.',
    experiment:'Hold both ceilings fixed and sweep motor speed from zero through the marked knee. Below it, torque stays flat. Above it, power stays flat. Double the reduction at the same motor speed and compare wheel force and travel speed.',
    rows:[
      ['torque-limit','Constant-torque region','At low speed the torque ceiling limits output. Torque can be substantial at rest even though mechanical power is zero.','Constant torque is an envelope, not a guarantee of available tire force.','Look at the horizontal start of the curve and the moving power figure.','Add a torque-limited region to the motor model. Keep the power cap. Check zero-speed power and verify a linear rise below base speed.'],
      ['power-limit','Constant-power region','Once the motor reaches its power ceiling, increasing angular speed requires torque to fall in inverse proportion.','Actual drives may lose power again at high speed. This example omits that final region.','Follow the bend where the power curve flattens. Compare motor torque at two higher speeds.','Cap mechanical power above base speed. Preserve the low-speed torque. Verify that doubling speed in the capped region halves torque.'],
      ['wheel-thrust','Wheel thrust curve','Reduction multiplies motor torque before tire radius converts it into an ideal contact force. The corresponding road speed falls with greater reduction.','Wheelspin, rolling resistance and drag reduce usable acceleration.','Hold motor rpm and compare wheel force with the road-speed readout as the reduction changes.','Map the motor curve through the final drive and rolling radius. Keep both motor limits. Check force times vehicle speed against shaft power in the lossless case.','tractive effort motor force gearing']
    ],
    render(k,s,[m,n,T,P,G]){
      const {head,foot,word,ink,teal,rust,line}=k;
      const z=M.motor(n,T,P,G),X=x=>62+x/12000*580,limit=[400,150,15000][m];
      const Y=r=>288-175*[r.Nm,r.kW,r.thrust][m]/limit;
      head(s.title,'Lossless motor envelope');
      plate(k,27,64,666,322);
      word(['Torque  N·m','Power  kW','Wheel thrust  N'][m],61,96,17,ink,690);
      word('Base speed  '+round(z.knee,0)+' rpm',653,96,17,rust,680,'right');
      line([[62,109],[62,288],[647,288]],ink,2);
      dashed(k,[[X(z.knee),109],[X(z.knee),288]],rust,2);
      const points=Array.from({length:241},(_,j)=>[X(j*50),Y(M.motor(j*50,T,P,G))]);
      line(points,teal,3.8);
      dashed(k,[[X(n),Y(z)],[X(n),288]],ink);
      pin(k,X(n),Y(z),7);
      word('0',62,309,15,ink);word('12,000 rpm',647,309,15,ink,600,'right');
      word('Road speed  '+round(z.speed*3.6)+' km/h',60,359,17,ink,660);
      word('Thrust  '+round(z.thrust,0)+' N',650,359,17,ink,660,'right');
      foot('Motor  '+round(z.Nm)+' N·m',round(z.kW,2)+' kW');
    }
  });
})();
