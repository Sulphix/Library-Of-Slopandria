// A single side-view construction carries frame dimensions through to the
// front axle. All dimensions below are geometric illustration inputs.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {round,turn,deg,dashed,arrow,dimension,pin,plate,study}=g.vehicle;
  const fittings=['Bike Insights · Bicycle geometry definitions','https://bikeinsights.com/cyclopedia'];
  function wheel(k,x,y,r,a=0){
    const {ink,line,oval}=k;
    oval(x,y,r,r,null,ink,8);
    oval(x,y,r-7,r-7,null,'#628989',3);
    for(let i=0;i<20;i++){
      const b=turn*i/20+a;
      line([[x,y],[x+(r-7)*Math.cos(b),y+(r-7)*Math.sin(b)]],i?'#65888799':k.rust,i?1.1:2.4);
    }
    pin(k,x,y,6);
  }
  M.frame=(stack,reach,drop)=>{
    const alpha=70*Math.PI/180;
    const axle=reach+(stack-drop)/Math.tan(alpha)+45/Math.sin(alpha);
    return {axle,base:420+axle,bb:335-drop,topTube:reach+stack/Math.tan(73*Math.PI/180)};
  };
  study({
    group:'Bicycle frame dimensions',selector:'Dimension',start:'bike-reach',model:M.frame,
    question:'Can two bikes have the same top tube but put the bars in different places?',
    controls:['Stack/500 650 5/ mm','Reach/350 490 5/ mm','Crank center drop/35 85 5/ mm'],
    defaults:[570,405,65],
    links:[fittings,['Canyon · The difference between frame and hand position','https://www.canyon.com/en-pl/blog-content/road-cycling-news/road-bike-geometry-explained/b19102022.html']],
    heading:'Fix a reference point before comparing frames',
    evidence:'Stack and reach use the bottom bracket center and the center of the upper end of the head tube. Effective top tube length extends horizontally to the seat tube axis. This synthetic frame fixes the seat angle at 73°, head angle at 70°, fork offset at 45 mm and wheel radius at 335 mm. Fit also depends on contact points beyond the frame.',
    experiment:'Pin the frame and increase stack while holding reach fixed. Then compare effective top tube length. Raise the bottom bracket by decreasing drop and observe its height above the ground.',
    rows:[
      ['bike-stack','Frame stack','A greater vertical separation raises the top of the steering tube relative to the crank center.','Spacers, stem and handlebar shape can change hand height independently.','Read the upright marker from the crank line to the head tube top.','Adjust frame stack while preserving horizontal reach. Measure the vertical difference between bottom bracket and head tube top. Verify the handlebar location separately.'],
      ['bike-reach','Frame reach','Horizontal separation puts the steering tube farther ahead of the crank center even when height stays fixed.','Frame reach stops at the steering tube. It does not include stem or grip length.','Follow the horizontal segment from the vertical crank reference to the steering tube.','Set frame reach relative to the bottom bracket. Preserve stack. Check the horizontal distance to the head tube before adding the stem.'],
      ['effective-top-tube','Effective top tube','A horizontal line to the inclined seat axis gives a stable reference when the physical top tube slopes.','Changing seat angle or stack changes the intersection even at the same reach.','Compare the amber reference with the physical sloping tube below.','Measure effective top tube length horizontally between steering and seat axes. Keep the actual tube sloped. Check both lengths independently.','horizontal top tube ETT'],
      ['bracket-drop','Bottom bracket drop','Lowering the crank center relative to the axles increases drop and reduces ground clearance at the same wheel radius.','Pedal clearance also depends on crank length, pedal shape and lean.','The two wheel centers define the dashed horizontal line.','Lower the bottom bracket on the same wheel size. Preserve the axle height. Verify that drop plus bottom bracket height equals wheel radius.','bottom bracket height BB drop crank pedals']
    ],
    render(k,s,[mode,S,A,D]){
      const {head,foot,line,path,ink,word,teal,rust}=k;
      const {axle,base,bb,topTube}=M.frame(S,A,D);
      head(s.title,'Geometric side view');
      const f=.31,X=x=>293+f*x,Y=y=>273-f*y;
      const q=73*deg,seat=h=>X(-h/Math.tan(q));
      const rear=[X(-420),Y(D)],front=[X(axle),Y(D)];
      const crank=[X(0),Y(0)],upper=[X(A),Y(S)],lower=[X(A+144*Math.cos(70*deg)),Y(S-144*Math.sin(70*deg))];
      const joint=[seat(468),Y(468)],top=[seat(620),Y(620)];
      line([[34,Y(-bb)],[687,Y(-bb)]],ink,2);
      for(const p of [rear,front])wheel(k,...p,335*f-4);
      line([joint,top],ink,6);
      line([joint,rear,crank,joint,[upper[0]+1,upper[1]+11]],teal,7.8);
      line([crank,lower,upper],teal,11);
      line([lower,front],rust,7);pin(k,...front);
      line([[upper[0]-3,upper[1]-7],[upper[0]+28,upper[1]-7],[upper[0]+32,upper[1]+2]],ink,6);
      path('M'+(top[0]-23)+' '+(top[1]-8)+' h56 l-19 6 h-30Z',ink,ink,2);
      k.oval(...crank,18,18,'#cad9d2',ink,3);
      line([[crank[0]-31,crank[1]-24],[crank[0]+31,crank[1]+24]],ink,5);
      const H=mode===2?seat(S):crank[0];
      if(mode<3){
        if(!mode){
          dashed(k,[[upper[0],Y(S)],[X(0),Y(S)]],ink);
          line([[X(0),Y(0)],[X(0),Y(S)]],rust,3);
          pin(k,X(0),Y(S));
        }else{
          dashed(k,[[H,Y(S)],[H,Y(0)]],ink);
          dimension(k,H,upper[0],Y(S),'',rust);
          pin(k,H,Y(S));
        }
      }else{
        dashed(k,[rear,front],rust,2);
        line([[X(0),Y(D)],crank],rust,4);pin(k,X(0),Y(D));
      }
      pin(k,...upper);pin(k,...crank);
      word([S+' mm up',A+' mm forward',round(topTube)+' mm level',D+' mm below axles'][mode],668,95,16,rust,690,'right');
      foot('Wheelbase  '+round(base)+' mm','Crank center  '+round(bb)+' mm high');
    }
  });
  M.fork=(angle,offset,radius)=>{
    const a=angle*Math.PI/180;
    const normal=radius*Math.cos(a)-offset;
    return {normal,ground:normal/Math.sin(a),horizontalOffset:offset/Math.sin(a)};
  };
  study({
    group:'Fork geometry',selector:'Measure',model:M.fork,start:'bike-trail',
    question:'How do fork offset and the steering angle move a bicycle’s contact point?',
    controls:['Head angle/60 80/°/From the ground.','Fork offset/20 75/ mm/Perpendicular to the head tube axis.','Wheel radius/260 375 5/ mm'],defaults:[70,45,345],
    links:[['Bike Insights · Ground trail and normal trail','https://bikeinsights.com/cyclopedia/trail'],
      ['BikeCAD · Measuring fork rake','https://www.bikecad.ca/measuring_fork_rake'],fittings],
    heading:'Two trail dimensions on the same drawing',
    evidence:'In this bicycle convention the head angle is measured from the horizontal. Fork offset is perpendicular to the steering axis. Normal trail equals wheel radius times the cosine of head angle minus fork offset. Divide by the sine of head angle for distance along the ground. The static diagram does not predict self-stability.',
    experiment:'Pin the front wheel. Increase fork offset at fixed head angle and radius. Read both distances. The perpendicular distance should be shorter in magnitude than its horizontal counterpart away from zero.',
    rows:[
      ['fork-rake','Fork offset','Placing the axle forward of the steering axis reduces the distance by which the contact patch trails the ground intercept.','The perpendicular offset differs from a horizontal measurement except at a vertical steering axis.','Follow the short red segment between the hub and the sloped axis.','Define fork offset normal to the steering line. Preserve head angle and wheel radius. Check the projected axle point and its right angle.','fork rake dropout'],
      ['bike-trail','Bicycle ground trail','A slacker head angle pushes the steering-axis intercept farther ahead of the contact point when wheel size and fork offset stay fixed.','This is a horizontal distance. A force lever measured perpendicular to the axis has a different length.','Follow the highlighted section of road from contact to intercept.','Mark the front tire contact and projected head axis. Preserve wheel size and fork offset. Measure the signed distance along the ground for two head angles.'],
      ['normal-trail','Normal trail','The shortest distance from the patch to the steering axis is the normal or mechanical trail.','Bicycle geometry tables may list ground trail instead. The units alone do not distinguish them.','Compare the right-angle projection from the lowest point on the tire with the ground segment.','Construct a perpendicular from the contact center to the steering axis. Keep the measured ground trail and verify the sine relation.']
    ],
    render(k,s,[m,A,O,R]){
      const {head,foot,line,word,ink,teal,rust}=k;
      const a=A*deg,{normal,ground,horizontalOffset}=M.fork(A,O,R);
      head(s.title,'Front wheel · travel right');
      const f=.39,x=258,y=360,X=x+ground*f,axleY=y-R*f;
      const onAxis=Y=>[X-(y-Y)/Math.tan(a),Y];
      const contact=[x,y],hub=[x,axleY];
      wheel(k,...hub,R*f-4);
      line([[44,y],[446,y]],ink,2.4);
      dashed(k,[onAxis(61),[X,y]],teal,2.6);
      line([onAxis(83),onAxis(axleY-57),hub],ink,8);
      for(const [i,[p,h]] of [[hub,-O], [contact,0],[contact,normal]].entries()){
        const P=i===1?[X,y]:[p[0]+h*f*Math.sin(a),p[1]-h*f*Math.cos(a)];
        line([p,P],m===i?rust:'#95b8ad',i===m?4.8:1.6);
        if(m===i){pin(k,...p,5);pin(k,...P,5)}
      }
      plate(k,463,91,224,274);
      for(const [i,[name,v]] of [['Fork offset',O],['Ground trail',ground],['Normal trail',normal]].entries()){
        word(name,481,127+i*84,16,ink,620);
        word(round(v)+' mm',481,158+i*84,20,i===m?rust:teal,710);
      }
      foot('Head angle  '+A+'°','Horizontal offset  '+round(horizontalOffset)+' mm');
    }
  });

  M.pedals=(front,rear,R,crank,rpm)=>{
    const ratio=front/rear,development=2*Math.PI*R*ratio/1000;
    return {ratio,development,kmh:development*rpm*.06,gain:R*ratio/crank,inches:2*R*ratio/25.4};
  };
  study({
    group:'Pedal transmission',selector:'Readout',model:M.pedals,motion:true,start:'development',
    question:'Which gear moves a bicycle farther per turn of the pedals?',
    controls:['Chainring teeth/28 54 2','Rear sprocket teeth/11 42','Wheel radius/250 370 5/ mm','Crank length/145 190 5/ mm','Cadence/40 110 5/ rpm'],
    defaults:[44,22,340,170,75],
    links:[['Sheldon Brown · Gain ratios, gear inches and development','https://www.sheldonbrown.com/gain.html'],
      ['BikeGremlin · Gear ratio and speed','https://bike.bikegremlin.com/104/bicycle-gear-ratios-speeds-gear-inches/']],
    heading:'One revolution, three ways to compare gears',
    evidence:'The wheel turns once per chainring tooth count divided by rear tooth count for each pedal revolution in this direct chain model. Development is ground travel per crank revolution. Gear inches express an equivalent direct-drive wheel diameter. Gain compares travel with distance swept by a pedal. Cadence changes speed without changing any of those three measures.',
    experiment:'Set front teeth to twice the rear teeth. Count two rear turns for one crank turn. Compare two crank lengths with all other controls fixed. Only the gain and pedal path should change.',
    rows:[
      ['development','Bicycle development','A bigger chainring advances more chain per pedal turn. A smaller rear sprocket turns the wheel farther for that same chain length.','A hub gearbox, freewheeling or slipping tire changes the relation.','Compare the amber pedal with the marked rear-wheel spoke and read meters per turn.','Map pedal rotation to the rear wheel using both tooth counts. Preserve rolling radius. Verify development from one complete pedal turn.','rollout cycling transmission metres of development'],
      ['gear-inches','Gear inches','This rating converts a geared bicycle to the diameter of an equivalent direct-driven wheel. It lets bikes with different wheel sizes share one scale.','It is a diameter in inches. Actual ground distance per turn is larger by a factor of π in the same units.','Compare the numeric diameter with the meters-per-turn result.','Calculate gear inches from overall wheel diameter and tooth ratio. Preserve the final drive. Verify that multiplying by π reproduces development after unit conversion.'],
      ['gain-ratio','Gain ratio','Including crank length compares bicycle travel with the length of the pedal’s circular path. Longer cranks reduce gain at fixed gearing.','The ratio is kinematic. It cannot predict rider comfort or drivetrain losses.','Lengthen the amber crank. Compare gain while speed stays unchanged.','Express bicycle gearing as distance traveled per distance moved by a pedal. Keep sprockets fixed. Verify the inverse relation to crank length.'],
      ['cadence','Pedal cadence','Cadence counts pedal turns per minute. At fixed development, doubling cadence doubles speed.','This example prescribes cadence. It omits the power needed to sustain it.','Watch the wheel and crank accelerate together while the gear ratio stays fixed.','Drive the pedal animation from cadence and rollout. Keep gear ratio fixed. Check that speed scales linearly with rpm.']
    ],
    render(k,s,[mode,A,B,R,L,cad],t){
      const {head,foot,word,ink,teal,rust,line,oval}=k;
      const {ratio,development,kmh,gain,inches}=M.pedals(A,B,R,L,cad);
      const a=turn*t*cad/240;
      head(s.title,'Chain drive · 1/4 speed');
      const x=157,y=218,X=395;
      wheel(k,x,y,R*.315,ratio*a);
      for(const [z,r,b] of [[x,B,ratio*a],[X,A,a]]){
        oval(z,y,r,r,'#7faaa6',ink,2.4);
        for(let i=0;i<r;i++){
          const q=b+i*turn/r;
          line([[z+(r-4)*Math.cos(q),y+(r-4)*Math.sin(q)],[z+r*Math.cos(q),y+r*Math.sin(q)]],ink,1.3);
        }
        pin(k,z,y,6);
      }
      const D=(A-B)/(X-x),C=Math.sqrt(1-D*D);
      for(const d of [-1,1])line([[x-D*B,y+d*B*C],[X-D*A,y+d*A*C]],ink,2.7);
      const dx=L*.495*Math.cos(a),dy=L*.495*Math.sin(a);
      line([[X-dx,y-dy],[X+dx,y+dy]],teal,9);
      for(const d of [-1,1])line([[X+d*dx-12,y+d*dy],[X+d*dx+12,y+d*dy]],d===1?'#cc7824':ink,7);
      if(mode===2)oval(X,y,L*.495,L*.495,null,rust,2);
      pin(k,X,y);
      const labels=['m / turn','gear inches','gain ratio','km/h'];
      const measures=[development,inches,gain,kmh];
      for(let i=0;i<4;i++){
        const Y=106+65*i;
        if(i===mode)plate(k,514,Y-27,174,51,'#f3d9b8');
        word(round(measures[i],2)+'',524,Y+6,18,ink,690);
        word(labels[i],675,Y+6,16,teal,610,'right');
      }
      word(B+' teeth',x,372,17,ink,650,'center');word(A+' teeth',X,372,17,ink,650,'center');
      foot('Wheel turns  '+round(ratio,2)+' per crank turn',cad+' rpm · '+round(kmh,1)+' km/h');
    }
  });
  M.lean=(v,r,b,h)=>{
    const ay=v*v/r,theta=Math.atan2(ay,9.81);
    return {ay,theta,local:theta-b*Math.PI/180,shift:h*Math.sin(theta)};
  };
  study({
    group:'Two-wheel cornering',selector:'Reference',model:M.lean,start:'lean-angle',
    question:'Why does a turning motorcycle lean inward, and how should a banked road change the pose?',
    controls:['Speed/2 15 0.5/ m per s','Path radius/18 85/ m','Inward bank/0 20/°','Mass center distance/0.55 1.15 0.05/ m/From the contact point along the tilted reference.'],
    defaults:[10,24,8,.95],
    links:[['University of Illinois · Why cyclists lean','https://van.physics.illinois.edu/ask/listing/14948'],
      ['OpenStax · Centripetal force and banked curves','https://pressbooks-dev.oer.hawaii.edu/collegephysics/chapter/6-3-centripetal-force/']],
    heading:'Choose the vertical for your animation',
    evidence:'In an ideal balanced turn, the ground reaction passes through the combined center of mass. Its inward component supplies speed squared over turn radius per unit mass. The tangent of the lean from world vertical equals that acceleration divided by gravity. For the illustrated rigid rider, lean relative to the pavement normal subtracts the bank angle. This is a pose study with no grip, tire width or steering dynamics.',
    experiment:'Hold speed and turn radius fixed. Change the bank angle alone and watch the world tilt stay fixed. Move the gold mass marker up the same tilted line and compare the lateral displacement.',
    rows:[
      ['lean-angle','Balanced lean angle','The inward ground reaction and upward support combine along a tilted line. A faster turn on the same circle needs a larger world-space lean.','A moving rider can change the combined mass center without matching the body of the bike exactly.','The highlighted angle starts at the dashed world vertical.','Pose the bike and rider as one balanced body during a circular animation. Preserve the chosen speed and radius. Verify the lean against world vertical.'],
      ['bank-relative','Bank-relative lean','An inward road bank already tilts its normal. The remaining pose offset is the difference between required lean and road tilt.','A road tilt greater than the ideal angle reverses the relative offset. Keep the signs visible.','Compare the short arc between the road normal and bike axis.','Express the bike pose in road-local coordinates. Keep world lean fixed. Add bank and verify zero local lean when road normal and body axis match.'],
      ['lean-offset','Mass center offset','A taller combined mass center sweeps farther inward at the same lean angle. The ideal angle itself does not depend on height.','The gold point represents a combined mass center. Helmet displacement is a separate animation measurement.','Watch the horizontal shift between the dashed vertical and gold marker.','Use one combined mass-center guide to pose a two-wheel turn. Preserve lean. Verify that doubling marker distance doubles inward shift.']
    ],
    render(k,s,[m,v,r,b,h]){
      const {head,foot,word,box,ink,teal,rust,line,oval,c}=k;
      const {ay,theta,local,shift}=M.lean(v,r,b,h);
      const x=189,y=322,point=(a,r)=>[x+r*Math.sin(a),y-r*Math.cos(a)];
      head(s.title,'Front view · inside at right');
      const edge=228;
      line([[x-edge*.66,y-edge*.66*Math.tan(b*deg)],[x+edge,y+edge*Math.tan(b*deg)]],ink,3);
      dashed(k,[[x,y],point(0,245)],'#66807f',2);
      line([[x,y],point(b*deg,229)],'#8badaa',3);
      c.save();c.translate(x,y);c.rotate(theta);
      box(-12,-79,24,79,ink,11);
      box(-27,-127,54,76,teal,17);
      box(-22,-171,44,55,'#cb6d3d',15);
      line([[-37,-124],[0,-151],[37,-124]],ink,8);
      oval(0,-183,22,22,ink);box(-16,-195,32,12,'#9cc8c2',5);
      c.restore();
      const P=point(theta,h*165);
      line([[x,y],point(theta,226)],rust,3);
      if(m===2)dimension(k,x,P[0],P[1],'',rust);
      else{
        const start=m?b*deg:0;
        const arc=Array.from({length:31},(_,i)=>point(start+(theta-start)*i/30,219));
        line(arc,rust,3.8);
      }
      pin(k,...P,8);
      plate(k,449,82,245,268);
      for(const [i,[name,value]] of [['World lean',round(theta/deg)+'°'],['Road-relative',round(local/deg)+'°'],['Inward shift',round(100*shift)+' cm']].entries()){
        word(name,471,125+81*i,16,ink,630);
        word(value,471,156+81*i,20,i===m?rust:teal,710);
      }
      foot('Inward acceleration  '+round(ay,2)+' m/s²','Road bank  '+b+'°');
    }
  });
})();
