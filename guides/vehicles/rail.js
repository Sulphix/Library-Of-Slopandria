// Railway drawings use analytic geometry. Track and train values are
// independent illustration inputs and are not operating specifications.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {round,turn,deg,dashed,arrow,dimension,pin,plate,study}=g.vehicle;
  const bogies=['The Railway Technical Website · Bogie anatomy and movement','https://www.railway-technical.com/trains/rolling-stock-index-l/bogies.html'];
  M.bogies=(mode,cars,mass)=>{
    const supports=mode===2?cars+1:2*cars,axles=supports*(mode===1?3:2);
    return {supports,axles,mean:cars*mass/axles};
  };
  study({
    group:'Train underframes',selector:'Support layout',model:M.bogies,start:'jacobs-bogie',
    question:'Why do some rail cars share wheels under the joint?',
    controls:['Car bodies/2 6','Mass per body/24 60 2/ t','Highlight axles/Off,On'],defaults:[4,40,1],
    links:[bogies,['Siemens Mobility · Shared and independent bogies on Mireo trains','https://press.siemens.com/global/en/pressrelease/siemens-mobility-delivers-first-70-mireo-regional-and-long-distance-trains-obb']],
    heading:'Count vehicles, supports and axles separately',
    evidence:'A bogie, or truck, is a frame that carries wheelsets under a rail vehicle. The first two sketches use two bogies per body. The articulated sketch uses one shared support at each junction and one at each far end. The mean mass per axle is a count-based illustration only. In particular, shared supports need not carry equal loads.',
    experiment:'Count the gold markers for four bodies in all three arrangements. Increase the consist by one body. Compare the number of new axles with the change in mean mass per axle.',
    rows:[
      ['two-axle-bogie','Two-axle bogies','Two short pivoting frames support a long body. Each four-axle car can stand on its own two bogies.','The plan does not model couplers, wheels steering within bogies or suspension load sharing.','Find two separate frames near the neighboring ends of two cars.','Place two two-axle bogies beneath each car. Preserve car length. Count four axles per car and inspect both sides of each connection.','rail truck coach rolling stock suspension'],
      ['three-axle-bogie','Three-axle bogies','An extra wheelset per bogie distributes the same total mass across more axles.','The average omits unequal spring reactions and forces in curves.','Count three markers per support and compare the reported average.','Give each rail vehicle a pair of three-axle bogies. Preserve total mass. Check the axle count and separate average from individual loading.'],
      ['jacobs-bogie','Jacobs bogie','One support beneath a joint carries the adjacent ends of two bodies. Adding a middle body adds just one bogie here.','Separating articulated bodies may require temporary supports. The two end bogies still exist.','Compare the amber joint markers with the two independent frames at the same link.','Build an articulated train with shared bogies at every junction. Preserve the number of car bodies. Verify one more support than bodies and inspect both ends.','articulated train joint shared axle truck']
    ],
    render(k,s,[mode,n,mass,show]){
      const {head,foot,word,ink,teal,rust,line,box,oval}=k;
      const {supports,axles,mean}=M.bogies(mode,n,mass);
      head(s.title,'Elevations · common total mass');
      plate(k,21,65,677,320);
      const span=638/n,base=256;
      for(let i=0;i<n;i++){
        const x=41+i*span;
        box(x+3,130,span-6,97,teal,9,ink,1.3);
        box(x+3,185,span-6,26,'#dbe7db',1);
        for(let j=0;j<4;j++)box(x+12+j*(span-22)/4,148,(span-22)/4-4,27,ink,4);
        word(mass+' t',x+span/2,205,15,ink,680,'center');
        if(i)line([[x-3,141],[x+3,141]],ink,8);
      }
      line([[34,base],[687,base]],ink,3);
      for(let i=0;i<supports;i++){
        const x=mode===2?41+span*i+(i===0?22:i===n?-22:0):41+span*(Math.floor(i/2)+(i%2?.74:.26));
        const active=mode===2&&i>0&&i<n;
        box(x-20,228,40,17,active?rust:ink,4);
        if(active)pin(k,x,225,5);
        for(const z of mode===1?[-14,0,14]:[-11,11]){
          oval(x+z,248,6.6,6.6,show?'#edb75c':'#65828c',ink,2);
          if(show)line([[x+z,261],[x+z,273]],rust,2);
        }
      }
      word(n+' car bodies',55,107,18,ink,700);
      word(n*mass+' t total',666,107,18,ink,700,'right');
      word(supports+' bogies   ×   '+(mode===1?3:2)+' axles   =   '+axles,360,324,20,teal,720,'center');
      word('One wheel shown per axle',360,359,16,ink,600,'center');
      foot('Mean  '+round(mean,2)+' t per axle',mode===2?(n-1)+' shared':'Independent supports');
    }
  });
  M.throwRail=(wheelbase,overhang,R)=>{
    const h=wheelbase/2,d=Math.sqrt(R*R-h*h);
    return {d,center:R-d,end:Math.hypot(d,h+overhang)-R,yaw:Math.asin(h/R)};
  };
  study({
    group:'Rail vehicles on curves',selector:'Projection',model:M.throwRail,start:'center-throw',
    question:'Why does a long train cut inside a bend and swing out at the ends?',
    controls:['Bogie spacing/10 18 0.5/ m','End overhang/1 4 0.25/ m','Track radius/32 130 2/ m'],defaults:[16,3,44],
    links:[['UK Health and Safety Executive · Center and end throw, figure 22 (PDF)','https://www.hse.gov.uk/pubns/mines06.pdf#page=31'],
      ['Transport for London · Detailed throw geometry (PDF)','https://foi.tfl.gov.uk/FOI-0539-2425/S1156_Redacted.pdf#page=53'],bogies],
    heading:'The body cuts a chord across the curved track',
    evidence:'Two pivots lie on a circle. Their joining chord passes inside the track arc at its midpoint. Beyond each pivot the body centerline extends outside the circle. This rig measures exact radial offsets for points on that centerline. Vehicle width, suspension play and transitions into the curve would all change the clearance envelope.',
    experiment:'Pin the long overhang. Shorten it with bogie spacing and radius fixed. Check that the midpoint does not move. Then increase bogie spacing and compare the body chord with both tangent directions.',
    rows:[
      ['center-throw','Rail center throw','As pivot spacing grows, the middle of a rigid car cuts farther inside the curved route.','The centerline gap excludes the width of the body and anything that projects from it.','Trace the vertical marker at the midpoint between the bogies.','Constrain two bogie pivots to the track circle. Preserve the body chord. Check the center’s inward displacement against the circular sagitta.','centre throw coach overhang curve inward'],
      ['end-throw','Rail end throw','The body continues straight beyond the last pivot while the track bends away, so the end swings outside the curve.','A projecting load or corner can reach beyond the centerline endpoint shown here.','Look at the highlighted radial gap at the right end.','Extend the car past the two pivots. Preserve the curve and pivot spacing. Check the radial gap at both ends and confirm it tends to zero with overhang.'],
      ['bogie-yaw','Bogie yaw','Each support follows its local tangent. The two frames rotate in opposite directions relative to a straight car body.','A real two-axle bogie spans a finite length. Both wheelsets cannot be tangent to a circle and remain exactly parallel.','Compare the rust tangent lines with the straight body axis.','Orient each truck along the rail tangent at its pivot. Preserve bogie spacing. Verify equal and opposite angles on a uniform circular curve.']
    ],
    render(k,s,[m,B,O,R]){
      const {head,foot,word,ink,teal,rust,line,box,c}=k;
      const z=M.throwRail(B,O,R),d=z.d,h=B/2,e=h+O;
      const f=21,X=x=>360+f*x,Y=y=>203+f*(y-d);
      head(s.title,'Plan · curve center above');
      plate(k,22,67,676,312);
      for(const r of [R-.75,R,R+.75]){
        const curve=Array.from({length:121},(_,i)=>{
          const x=(i-60)*.25;
          return [X(x),Y(Math.sqrt(r*r-x*x))];
        });
        if(r===R)dashed(k,curve,teal);
        else line(curve,'#83a0a0',2.4);
      }
      box(X(-e),173,2*e*f,60,'#cca27452',8,ink,2);
      line([[X(-e),203],[X(e),203]],ink,2);
      for(const dir of [-1,1]){
        const x=X(dir*h);
        c.save();c.translate(x,203);c.rotate(-dir*z.yaw);
        box(-30,-20,60,40,'#8dc1b5',6,ink,2);
        for(const p of [-19,19])line([[p,-19],[p,19]],ink,4);
        if(m===2)line([[-65,0],[65,0]],rust,3);
        pin(k,0,0,6);c.restore();
      }
      if(!m){
        line([[360,203],[360,Y(R)]],rust,5);
        pin(k,360,203,5);pin(k,360,Y(R),5);
      }
      if(m===1)for(const dir of [-1,1]){
        const a=R/(R+z.end);
        line([[X(dir*e),203],[X(dir*e*a),Y(d*a)]],rust,5);
        pin(k,X(dir*e),203,5);
      }
      dimension(k,X(-h),X(h),112,B+' m',teal);
      word(['Inward  '+round(z.center*1000,0)+' mm','Outward  '+round(z.end*1000,0)+' mm','Bogie rotation  ±'+round(z.yaw/deg,2)+'°'][m],360,334,20,ink,700,'center');
      foot('Center  '+round(z.center*1000,0)+' mm','End  '+round(z.end*1000,0)+' mm');
    }
  });
  M.cone=(slope,shift,R)=>{
    const r=460,t=1500;
    const left=r-slope*shift,right=r+slope*shift;
    const offered=(right-left)*2*Math.PI;
    const required=2*Math.PI*r*t/(1000*R);
    return {left,right,offered,required,error:required-offered};
  };
  study({
    group:'Rail wheelsets',selector:'Measure',model:M.cone,start:'wheel-conicity',
    question:'How do two wheels fixed to one axle cover different distances in a turn?',
    controls:['Tread slope/0 0.25 0.01','Side shift/-8 8 0.5/ mm/Positive is toward the outside of the bend.','Curve radius/150 1200 50/ m'],defaults:[.1,5,700],
    links:[['The Railway Technical Website · Wheel profile on a curve','https://www.railway-technical.com/trains/'],
      ['RailTEC · Wheel and rail contact activities (PDF)','https://railtec.illinois.edu/wp/wp-content/uploads/NURail-Guidebook-Rail-K-12-STEM-Outreach-3-Wheel-Rail-2020-12-23.pdf#page=3'],
      ['UNLV · Managing the rail interface (PDF)','https://www.unlv.edu/sites/default/files/media/document/2024-10/RailTeam-FinalReport-ManagingVehicle-RailInterface.pdf#page=49']],
    heading:'Equal angular speed, different rolling radii',
    evidence:'The two simplified cones have 460 mm nominal radius and contact centers 1,500 mm apart. A sideways shift adds slope times displacement to one radius and subtracts it from the other. We compare the resulting travel difference per revolution with that required on the two paths. The diagram magnifies the tread slope and shift. It omits flange contact, real tread profiles and creepage.',
    experiment:'Set slope to zero. A shifted cylindrical wheelset still has equal rolling radii. Restore taper and shift toward the outer rail until available travel difference approaches the target. Tighten the curve.',
    rows:[
      ['wheel-conicity','Wheel tread conicity','A tapered tread puts a different effective radius on each rail when the fixed axle moves sideways.','The linear cone is a local illustration. Real wheel and rail profiles change effective conicity with displacement.','Compare the amber contact marks as you move the axle across the rails.','Draw mirrored tapered treads on one rigid axle. Preserve rail spacing. Verify equal radii when centered and opposite changes under lateral shift.'],
      ['rolling-difference','Rolling-radius difference','One larger rolling radius advances farther than the smaller one during their shared revolution.','The circumference difference is ideal rolling travel. Contact slip can change actual advance.','Follow the offered distance bar and reverse the shift.','Compute travel on both rails from the same axle angle. Preserve nominal radius. Verify that one full turn gives a difference of 2π times the radius difference.'],
      ['rail-creep-demand','Curve travel mismatch','A tighter bend increases the path difference demanded of the two wheels. A given pair of radii may no longer cover both distances by pure rolling.','The residual signals a geometric mismatch. It does not compute creep force, wear or derailment risk.','Compare the requested and offered differences, including their signs.','Compare differential wheel travel with the two rail arc lengths. Keep wheelset geometry fixed. Report the residual under a radius change without treating it as a force.']
    ],
    render(k,s,[m,A,D,R]){
      const {head,foot,word,ink,rust,teal,line,box}=k;
      head(s.title,'Outer rail at right · enlarged');
      const {left,right,offered,required,error}=M.cone(A,D,R);
      const dx=D*3.5;
      line([[147+dx,116],[573+dx,116]],ink,14);
      for(const [j,x] of [147,573].entries()){
        const sign=j?1:-1,y=202;
        const base=x+dx;
        const point=z=>[base+sign*z,y-(z+dx*sign)*A*1.7];
        line([[base-74,82],[base+74,82],point(sign*74),point(-sign*74),[base-74,82]],ink,2.4,'#87b1af');
        box(x-15,y,30,39,ink,5);
        box(x-26,y+34,52,6,teal,2);
        pin(k,x,y,m===0?8:5);
        word((j?'Outer  ':'Inner  ')+round(j?right:left,2)+' mm',x,73,16,ink,660,'center');
      }
      word('Common axle',360,97,15,teal,650,'center');
      for(const [i,n] of [offered,required].entries()){
        const y=293+50*i;
        word(i?'Needed':'Offered',41,y,17,ink,680);
        line([[136,y-6],[553,y-6]],'#d2ded9',7);
        line([[333,y-19],[333,y+8]],ink,2);
        arrow(k,333,y-6,333+n*7,y-6,i?rust:teal,i===m-1?6:3);
        word(round(n,2)+' mm',667,y,16,ink,690,'right');
      }
      foot('Mismatch  '+round(error,2)+' mm per rev','Curve  '+R+' m');
    }
  });

  M.cant=(speed,radius,raise,tilt)=>{
    const ratio=(speed/3.6)**2/(9.81*radius);
    const equilibrium=1500*ratio;
    const target=Math.atan(ratio),track=Math.atan(raise/1500);
    return {target,track,equilibrium,difference:equilibrium-raise,lean:target-track-tilt*Math.PI/180};
  };
  study({
    group:'Rail cant and tilt',selector:'Reference',model:M.cant,start:'cant-deficiency',
    question:'Why do trains tilt even when the rails already slope into a bend?',
    controls:['Speed/30 150 5/ km per hour','Curve radius/450 2100 50/ m','Outer rail rise/0 160 5/ mm','Cabin tilt/0 8 0.5/°'],
    defaults:[110,800,80,3],
    links:[['RAIB · Cant and cant deficiency, appendix G (PDF)','https://assets.publishing.service.gov.uk/media/547c9037ed915d4c0d000199/R202008_081023_Grayrigg_v5.pdf#page=222'],
      ['University of Illinois · Mixed traffic and superelevation (PDF)','https://railtec.illinois.edu/wp/wp-content/uploads/2019/01/Dick-et-al-2016-AREMA.pdf#page=2'],
      ['Alstom · How a tilting train changes the cabin angle','https://www.alstom.com/press-releases-news/2002/10/PENDOLINO-Tilting-for-speed-20021013']],
    heading:'One track, several balance speeds',
    evidence:'The ideal load direction leans into the curve by the arctangent of speed squared divided by gravity and radius. This drawing uses a 1.5 m horizontal distance between support points. Deficiency is the equilibrium rise less the actual rise. A negative result indicates excess cant. Extra cabin tilt changes the passenger reference while leaving the rails fixed. This is a geometry model with no operating limits.',
    experiment:'Hold radius and rail rise fixed. Lower speed until the signed difference changes sign. Next adjust only cabin tilt. Check that the calculated cant difference stays fixed while the cabin-relative angle changes.',
    rows:[
      ['rail-cant','Equilibrium cant','Raising the outer rail tilts the track inward. A particular rise aligns its normal with the ideal supporting force at one speed.','Mixed traffic encounters a range of speeds on the same rails. The geometric balance point alone cannot set track limits.','Look at the dashed ideal line relative to the rail support line.','Display the equilibrium rise for a train following a fixed circle. Preserve the reference rail spacing. Verify the quadratic speed dependence.','superelevation track bank'],
      ['cant-deficiency','Cant deficiency and excess','If the installed rise falls below the ideal one, the difference is positive. Slower traffic can reverse the sign.','An unbalanced geometric component does not directly give ride comfort. Suspension, transitions and duration matter.','Compare the amber target and the green installed value as speed changes.','Show signed cant shortfall on the same curve. Keep installed rise fixed. Check balance, deficiency and excess by varying the animation speed.'],
      ['train-tilt','Body tilt','The passenger body can rotate farther into the bend than its wheel frame, altering the angle occupants perceive.','Tilting the cabin leaves the wheelset on the same track. It cannot change the path radius or equilibrium cant.','Watch the window line rotate independently of the axle.','Animate a tilting car body relative to the rolling chassis. Preserve wheel contact and track geometry. Verify that only the cabin-relative angle responds to body tilt.','pendolino tilting train']
    ],
    render(k,s,[mode,v,R,C,T]){
      const {head,foot,word,ink,teal,rust,line,box,c,oval}=k;
      const z=M.cant(v,R,C,T),x=216,y=317;
      head(s.title,'Front view · inside at right');
      const tilt=(a,length)=>[x+Math.sin(a)*length,y-Math.cos(a)*length];
      c.save();c.translate(x,y);c.rotate(z.track);
      line([[-169,0],[169,0]],ink,4);
      for(const q of [-70,70]){
        box(q-11,0,22,17,teal,3);
        box(q-15,-30,30,30,ink,4);
      }
      line([[-80,-14],[80,-14]],ink,8);
      c.translate(0,-29);c.rotate(T*deg);
      box(-95,-162,190,156,'#97c2bd',25,ink,3);
      box(-84,-140,168,62,ink,13);
      box(-71,-128,61,38,'#bcd5d4',6);box(10,-128,61,38,'#bcd5d4',6);
      box(-92,-60,184,19,teal,1);
      for(const q of [-65,65])oval(q,-35,7,7,'#ffdea4');
      c.restore();
      dashed(k,[[x,y],tilt(z.target,248)],rust,mode===0?4:2);
      line([[x,y],tilt(z.track,248)],teal,mode===1?4:1.6);
      word('Outside',51,373,16,ink,650);word('Inside',364,373,16,ink,650,'right');
      plate(k,431,68,263,316);
      for(const [j,[name,v]] of [['Balance rise',round(z.equilibrium)+' mm'],['Installed rise',C+' mm'],['Difference',round(z.difference)+' mm'],['Cabin residual',round(z.lean/deg,2)+'°']].entries()){
        const y=105+j*73;
        word(name,449,y,17,ink,630);
        word(v,449,y+29,20,j===0?rust:teal,720);
        if(j===[0,2,3][mode])pin(k,665,y+6,7);
      }
      foot(z.difference<0?'Excess  '+round(-z.difference)+' mm':'Deficiency  '+round(z.difference)+' mm','Tilt relative to track  '+T+'°');
    }
  });
})();
