(() => {
const title="Vehicle design",description="Explore body shapes, steering and power, then compare bicycles, trains, boats and aircraft wings.";
window.atlas({title,description,scope:'Original design sketches and simplified mechanisms. Dimensions are illustrative. Aerodynamic coefficients are inputs, independent of the sketch. These studies cannot validate a vehicle design.',animated:true,chapters:[
['Body language',['Wheelbase/320 450 5/ px','Cabin offset/-55 55 1/ px','Roof rise/40 110/ px','Beltline rake/0 36/ px'],
[['Car Design News · Automotive design glossary','https://www.cardesignnews.com/designers/a-is-fora-comprehensive-glossary-of-automotive-design-terms/506932'],['Car Design News · Proportions','https://www.cardesignnews.com/cars/car-design-essentials-part-1-bones/482965']],
'Read the empty spaces','Wheelbase is axle spacing. The overhangs extend beyond those axles. Designers call the glazed upper volume the greenhouse and its lower boundary the beltline. Here the body length stays fixed.','Hold the roof still and push the wheels toward the ends. Then move just the cabin.',[
['stance','Wheelbase and stance',[440,0,66,8],'Wheels near the ends shorten the visible overhangs and make the body look planted.','Visual stance alone cannot establish handling or interior room.','Check both bumper gaps.','Increase the wheelbase without changing body length or tire diameter. Mark both axle centers and compare how much body extends beyond each axle.'],
['greenhouse','Cab-forward greenhouse',[370,-48,98,4],'Moving the glass toward the nose shortens the apparent hood and enlarges the cabin impression.','A forward windshield can conflict with the front wheel housing in a real package.','Compare the windshield foot with the front axle.','Move the glazed cabin forward on the same chassis. Hold axle locations and roof height fixed. Check how the hood and rear deck lengths change in side view.'],
['beltline','Rising beltline',[405,45,59,32],'A rising lower window edge narrows the rear glass and gives a wedge-shaped profile.','An aggressive taper can leave little glass for rear visibility.','Inspect the rear corner of the window.','Raise the beltline toward the rear. Preserve wheelbase and roof height. Compare the usable height of the rear side glass against the original.']]],
['Suspension',['Layout/Strut,Double wishbone,Solid axle','Left bump/0 60/ px','Right bump/0 60/ px','Cycle/1 5/ s'],
[['Car and Driver · Five common suspensions','https://www.caranddriver.com/news/a15340751/explained-the-five-most-common-automotive-suspensions/']],
'Follow the wheel carriers','Front-view linkage sketches show which parts connect to the body. Travel is prescribed. Pivot distances, wheel tilt and springs are schematic. No forces are solved.','Pause near maximum left travel with the right bump at zero. Trace the mechanical connection.',[
['strut','MacPherson strut',[0,49,5,3],'A telescoping structural strut guides the top of the upright while a lower arm locates its base.','The upper mount requires vertical space. A simplified strut line omits steering geometry.','Watch the diagonal shorten above the moving hub.','Animate the wheel carrier, lower arm and sliding strut. Hold the upper mount fixed. Check how the strut length changes over one bump cycle.'],
['wishbone','Double wishbone',[1,55,14,4],'Upper and lower control arms guide each wheel independently. Their geometry can change camber through travel.','Two visible arms alone do not specify a camber curve.','Identify the upper and lower inner pivots.','Show upper and lower control arms guiding one front wheel. Keep the opposite input flat. Follow both outer joints from full extension to compression.'],
['solid-axle','Solid axle',[2,58,0,3],'A beam ties the wheel carriers together. Unequal wheel heights tilt the entire axle.','The schematic omits locating links and body roll. Independent wheel camber would contradict a rigid beam.','Follow the shared tilt of both tires.','Connect the wheel carriers with a single axle beam. Keep the chassis fixed and apply a bump on one side. Show how the beam angle links the two ends.']]],
['Aerodynamics',['Speed/10 150 5/ km per hour','Drag coefficient/0.18 0.8 0.01','Frontal area/1 4 0.1/ m²'],
[['NASA Glenn · Drag equation','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/'],['NASA Glenn · Drag coefficient','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-coefficient/']],
'Compare like reference areas','Using air density 1.225 kg/m³, drag equals half the density times speed squared times Cd times frontal area. Drag power multiplies by speed again. The moving marks show incoming air speed only.','Double speed at fixed area and coefficient. Check for four times the force and eight times the power.',[
['drag','Drag force',[60,.34,2.2],'Air resistance grows with the square of relative speed for constant density, area and coefficient.','Ground speed only matches air speed in still air. The drawing does not compute flow.','Watch the force bar as speed rises.','Calculate steady aerodynamic drag in still air, keeping density, coefficient and frontal area fixed. Double the speed and verify four times the force.'],
['cda','Drag area · CdA',[90,.26,3.3],'Multiplying frontal area by drag coefficient gives a fairer comparison of total drag at the same speed.','Coefficients based on different reference areas cannot be compared directly.','Match the product with two different slider settings.','Compare a large streamlined body with a smaller bluff body at the same air speed and density. Report CdA for each and test a pair with equal products.'],
['power','Power against drag',[120,.34,2.2],'At constant Cd, doubling speed quadruples resistance and doubles the distance covered per second.','This omits hills, acceleration and drivetrain losses.','Compare kilowatts with the force readout.','Show the power needed to overcome drag at two steady speeds in still air. Keep CdA and density fixed. Verify that doubling the speed multiplies this power by eight.']]],
['Drivetrain',['Front share/0 100 5/%','Input torque/50 400 10/ N·m','Reduction/1 6 0.5/×'],
[['How a Car Works · Transmission','https://www.howacarworks.com/basics/how-the-transmission-works'],['How a Car Works · Four-wheel drive','https://www.howacarworks.com/advanced-driving/using-four-wheel-drive']],
'Trace torque after reduction','The example multiplies input torque by an ideal ratio and divides it between axles. It assumes equal wheel speeds, no losses and no tire slip. Real differential behavior depends on the system.','Keep the ratio fixed. Confirm the two axles sum to the same output for each split.',[
['fwd','Front-wheel drive',[100,160,3],'Routing all output to the front axle lets the front wheels both steer and drive.','A torque split alone cannot predict grip or steering feel.','Locate the unpowered rear axle.','Trace the driven path from a front power unit to the front axle. Preserve the wheel layout. Confirm that neither rear wheel receives drive torque.'],
['rwd','Rear-wheel drive',[0,200,3],'A front power unit can send torque down a shaft to the rear differential.','Rear drive need not use a front engine. Keep packaging separate from driven wheels.','Follow the long center path.','Route output from the front unit through a shaft to the rear differential. Hold total wheel torque fixed. Verify that the front axle is undriven.'],
['awd','All-wheel torque split',[40,240,3],'Sharing output lets both axles contribute. Here the rear receives the remainder of the chosen front fraction.','A fixed allocation cannot model a controller responding to slip.','Sweep front share through half.','Compare balanced and rear-biased drive at the same total output torque. Label both axle outputs and verify that they add up to the input after gearing.']]]],
paint(k,s,[a,b,d,e],t){
 const {c,box,oval,line,path,gradient,head,foot,word,ink,teal,rust,paper,gold}=k;
 head(s.title,['Side elevation · nose left','Front view · linkage study','Still air · illustrative input','Top view · front at left'][s.chapter],'#e9efee');
 if(s.chapter===0){
 const x=208+b,y=219-d;
 oval(360,332,305,15,'#142d3920');
 path(`M47 296L58 250Q78 226 ${x} 213 Q${x+62} ${y} ${x+117} ${y} L${x+192} ${y} Q${x+230} ${y} ${x+312} ${211-e} L655 ${222-e} Q684 241 670 300L616 314H105Z`,gradient(0,y,0,315,'#b44b25','#ffb46e','#d96934','#7e2a19'),ink,2);
 path(`M${x+15} 213Q${x+73} ${y+8} ${x+116} ${y+8} H${x+188}Q${x+224} ${y+8} ${x+289} ${206-e}Z`,gradient(x,y,x+205,210,'#23414e','#78a4ad','#112938'),ink,3);
 line([[x+150,y+8],[x+158,210-e/2]],ink,11);
 line([[75,249],[644,229-e]],'#ffe0b6',3);box(60,251,48,9,'#fff5ce',5);box(624,231-e,44,12,'#952d20',5);
 for(const X of [360-a/2,360+a/2]){
 oval(X,289,58,58,ink);oval(X,289,40,40,'#b4c6cc');oval(X,289,32,32,ink);
 for(let i=0;i<8;i++){const m=i*Math.PI/4;line([[X,289],[X+Math.cos(m)*34,289+Math.sin(m)*34]],'#dbe7e9',7)}
 oval(X,289,9,9,ink);line([[X,354],[X,384]],teal,2)}
 line([[360-a/2,373],[360+a/2,373]],teal,2);foot('Axle spacing  '+a+' px','Roof rise  '+d+' px');
 }else if(s.chapter===1){
 const l=278-b*(1-Math.cos(t*6.283/e))/2,r=278-d*(1-Math.cos(t*6.283/e))/2;
 box(213,105,294,135,'#96b2b4',12,ink,4);
 if(a===2)line([[120,l],[600,r]],teal,20);
 for(const side of [-1,1]){
 const X=360+240*side,Y=side<0?l:r,p=360+134*side;
 line([[X-65,Y+66],[X+65,Y+66]],ink,3);
 c.save();c.translate(X,Y);c.rotate(a===2?Math.atan2(r-l,480):0);box(-29,-64,58,128,ink,12);box(-14,-49,28,98,'#73868d',9);c.restore();
 if(a!==2){line([[p,239],[X,Y+27],[X,Y-29]],teal,9);if(a===1)line([[p,169],[X,Y-29]],teal,9)}
 const P=a===1?X-side*55:X;
 if(a===1)line([[P,Y],[X,Y+27]],teal,7);
 line([[p,105],[P,Y]],rust,9);
 for(let n=1;n<9;n++){let f=n/10;line([[p+(P-p)*f-11,105+(Y-105)*f+3],[p+(P-p)*f+11,105+(Y-105)*f-3]],gold,5)}
 for(const [x,y] of [[p,105],[X,Y],[p,239]])oval(x,y,8,8,paper,ink,3);
 }foot('Left travel  '+Math.round(278-l)+' px','Right  '+Math.round(278-r)+' px');
 }else if(s.chapter===2){
 const v=a/3.6,F=.6125*v*v*b*d;
 for(let j=0;j<4;j++)for(let n=0;n<11;n++)box((n*76+t*v*4+j*32)%780-60,81+j*18,35,3,'#628b99');
 for(const [i,name,value,max,u] of [[0,'Force',F,3500,' N'],[1,'Power',F*v/1000,145,' kW']]){
 let y=192+i*100;word(name,40,y);word(value.toFixed(2)+u,670,y,22,ink,700,'right');box(40,y+16,630,24,'#c7d7d9',5);box(40,y+16,630*value/max,i?rust:teal,4)}
 foot('CdA  '+(b*d).toFixed(3)+' m²',v.toFixed(1)+' m/s');
 }else{
 box(70,98,580,245,'#d4e0df',72,ink,2);
 box(218,161,96,118,'#809ba4',12);word('Motor',266,226,18,paper,700,'center');
 for(const [x,v] of [[158,a],[562,100-a]]){
 for(const y of [86,300])box(x-50,y,100,54,ink,11);
 const color=v?teal:'#9cacae',w=5+v*.12;
 line([[x,116],[x,324]],color,w);line([[x,220],[x===158?218:314,220]],color,w);
 oval(x,220,16,16,gold,ink,3);word(+(b*d*v/100).toFixed(3)+' N·m',x,386,19,ink,700,'center');
 if(v)for(const m of [-1,1])oval(x,220+m*(t*80%95),6,6,paper);
 }foot('Ideal output  '+b*d+' N·m',a+'% front · '+(100-a)+'% rear');
 }
}});
})();
