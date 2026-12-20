// Mobile platforms use x forward, y left and positive left yaw. Distances
// are ideal rolling distances. No tire force or control-loop model is used.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {turn,deg,round,pin,dashed,arrow,plate,study}=g.vehicle;
  M.differentialDrive=(m,v,w,fraction,t)=>{
    const left=[v*fraction/100,0,-v][m],right=v;
    const rate=(right-left)/w,speed=(right+left)/2;
    const h=rate*t,R=rate?speed/rate:Infinity;
    return {left,right,rate,speed,h,R,x:rate?R*Math.sin(h):speed*t,y:rate?R*(1-Math.cos(h)):0};
  };
  study({
    group:'Differential drive',selector:'Wheel motion',model:M.differentialDrive,motion:true,start:'drive-pivot',
    question:'How do two fixed wheels turn a rover without a steering joint?',
    controls:['Right wheel speed/0.25 1.5 0.05/ m per s','Track width/0.5 1.4 0.05/ m','Left share/10 100 5/%'],
    defaults:[1,.8,45],locks:v=>v[0]?{3:'This mode fixes the left wheel at rest or at the reverse of the right speed.'}:{},
    links:[['WPILib · Differential drive kinematics','https://docs.wpilib.org/en/stable/docs/software/kinematics-and-odometry/differential-drive-kinematics.html'],
      ['Modern Robotics · Wheel constraints','https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-1-wheeled-mobile-robots/']],
    heading:'The mean advances the center and the difference rotates it',
    evidence:'In an ideal two-wheel base, forward speed is the mean of the wheel speeds. Angular speed is right minus left speed divided by track. A single stopped wheel puts the instantaneous rotation center at that wheel. The teal trace follows the midpoint for 1.8 seconds. A tracked or skid-steering vehicle generally also slides sideways.',
    experiment:'Set the left share to 100%. Change track width and check for straight travel. Stop one wheel and compare the center radius with half the track. Then reverse the inner wheel equally.',
    rows:[
      ['differential-drive','Differential drive arc','Driving one wheel faster bends the midpoint path toward the slower side.','Equal wheel speeds give a straight path, where a finite turn radius no longer applies.','Check the two signed wheel speeds. Increase the left share toward 100%.','Animate an ideal two-wheel vehicle by integrating its midpoint and heading. Keep track fixed. Verify zero yaw at equal wheel speed.'],
      ['drive-pivot','One-wheel pivot','Holding one wheel still makes its contact the pivot. The midpoint sweeps a circle of half the track width.','Real ground deformation and side drag can move the pivot away from that contact.','The gold dot remains at the stationary left wheel.','Pin the left drive contact and advance the right wheel. Preserve track width. Verify that the chassis center follows a half-track-radius arc.'],
      ['drive-spin','Counter-rotating drive','Equal opposite wheel speeds cancel forward travel while retaining yaw. The vehicle turns around its midpoint.','An off-center camera or tool still follows an arc during this turn.','Watch the body marker rotate around the stationary center.','Drive the wheels in opposite directions at equal speed. Keep the midpoint fixed. Check yaw against twice one wheel speed divided by track width.','zero turn rover pivot spin in place']
    ],
    render(k,s,[mode,v,w,f],t){
      const {head,foot,word,ink,teal,rust,line,c,box}=k;
      head(s.title,'Plan · 1.8 s of travel');
      plate(k,21,63,408,325);
      const F=64,z=M.differentialDrive(mode,v,w,f,(t*.5+.32)%1.8);
      const position=o=>[144+o.x*F,282-o.y*F];
      const draw=(z,alpha)=>{
        c.save();c.globalAlpha=alpha;c.translate(...position(z));c.rotate(-z.h);
        box(-27,-w*F/2,55,w*F,'#8dc1b5',10,teal,2);
        for(const [j,n] of [z.left,z.right].entries()){
          const y=(j-.5)*w*F;
          box(-24,y-7,48,14,ink,5);
          if(n)arrow(k,0,y,n*15,y,'white',2,5);
          else pin(k,0,y,5);
        }
        arrow(k,0,0,29,0,rust,3);pin(k,0,0,4);c.restore();
      };
      draw(M.differentialDrive(mode,v,w,f,0),.32);
      const pts=Array.from({length:101},(_,i)=>position(M.differentialDrive(mode,v,w,f,1.8*i/100)));
      line(pts,teal,3.8);
      draw(z,1);
      const vals=[round(z.left,2)+' m/s',v+' m/s',round(z.rate,2)+' rad/s',isFinite(z.R)?round(z.R,3)+' m':'Straight'];
      for(const [i,n] of ['Left drive','Right drive','Yaw rate','Center radius'].entries()){
        word(n,460,103+i*76,16,ink,620);word(vals[i],460,134+i*76,20,teal,710);
      }
      foot('Center speed  '+round(z.speed,3)+' m/s','Track  '+round(w,2)+' m');
    }
  });
  M.platform=(mode,x,y,w,span)=>{
    const h=span/2;
    if(mode===1)return [0,2*Math.PI/3,4*Math.PI/3].map((a,i)=>{
      const X=h*Math.cos(a),Y=h*Math.sin(a);
      return {X,Y,a:a+Math.PI/2,speed:-x*Math.sin(a)+y*Math.cos(a)+w*h,label:'Module '+(i+1)};
    });
    return [[h,h],[h,-h],[-h,h],[-h,-h]].map(([X,Y],i)=>{
      const forward=x-w*Y,lateral=y+w*X;
      const sign=[-1,1,1,-1][i],label=['Front left','Front right','Rear left','Rear right'][i];
      return mode===0?{X,Y,a:0,speed:forward+sign*lateral,label,sign}:
        {X,Y,a:Math.atan2(lateral,forward),speed:Math.hypot(forward,lateral),label};
    });
  };
  study({
    group:'Sideways mobile bases',selector:'Drive system',model:M.platform,motion:true,start:'mecanum',
    question:'How does a cart slide sideways with its wheels pointing forward?',
    controls:['Forward speed/-1.2 1.2 0.1/ m per s','Left speed/-1.2 1.2 0.1/ m per s','Yaw rate/-1.5 1.5 0.1/ rad per s','Support span/0.5 1.2 0.05/ m/Square side or three-wheel layout diameter.'],defaults:[.2,.7,.5,.9],
    links:[['Modern Robotics · Roller directions and wheel rates','https://modernrobotics.northwestern.edu/nu-gm-book-resource/13-2-omnidirectional-wheeled-mobile-robots-part-1-of-2/'],
      ['WPILib · Mecanum inverse kinematics','https://docs.wpilib.org/en/latest/docs/software/kinematics-and-odometry/mecanum-drive-kinematics.html'],
      ['WPILib · Steering modules and vectors','https://docs.wpilib.org/en/latest/docs/software/kinematics-and-odometry/swerve-drive-kinematics.html']],
    heading:'Resolve the same body velocity at every wheel',
    evidence:'Forward is up the page. Positive rotation turns left. Each support sees the commanded translation plus the local velocity from yaw. The Mecanum base uses alternating 45° rollers. Three omniwheels take tangential components, while swerve modules orient with the full vectors. Arrows mark active wheel drive. Roller motion is passive. The drawing omits acceleration, wheel limits and steering time.',
    experiment:'Set forward and yaw rates to zero. Command pure lateral travel and compare wheel directions. Then command pure yaw at two spans and check why modules farther from the center need greater speed.',
    rows:[
      ['mecanum','Mecanum wheels','Diagonal rollers let the platform move partly across each wheel. Opposite wheel pairs can cancel forward motion and retain side travel.','Wheel orientation and roller handedness matter. Real roller losses can change travel.','With pure left travel, compare the signs on each diagonal of wheels.','Map body motion to four fixed wheels with alternating 45° rollers. Preserve module positions. Check forward, left and pure yaw commands separately.','omnidirectional robot strafe mecanum'],
      ['omni-base','Three omniwheels','Each motor drives a tangential direction. Free rollers permit motion across that direction, allowing three commands to set planar motion.','The mapping assumes three evenly spaced contacts and ideal free rollers.','Inspect the three tangents. In pure yaw all active speeds match.','Distribute three omniwheels at 120° intervals. Project local velocity onto each tangent. Verify equal signed wheel rates for centered rotation.','kiwi drive holonomic roller robot'],
      ['swerve-base','Swerve modules','Each module rotates to its own velocity direction and rolls at that vector’s magnitude. A fixed wheelbase can translate and rotate at once.','This instantaneous solution ignores steering latency and the option of reversing wheel speed to shorten a steering move.','Set only left travel and watch all four wheels turn sideways. Add rotation to separate their angles.','Compute independent wheel headings and speeds from a common body twist. Preserve the mounting points. Test parallel translation and tangential headings in pure yaw.','steerable all-direction platform robotics']
    ],
    render(k,s,[m,x,y,w,span],t){
      const {head,foot,word,line,box,c,ink,rust,teal}=k;
      const modules=M.platform(m,x,y,w,span);
      head(s.title,'Body frame · front ↑');
      plate(k,20,66,396,321);
      const F=168,X=218,Y=225;
      const pts=modules.map(o=>[X-F*o.Y,Y-F*o.X]);
      const order=m===1?[0,1,2,0]:[0,1,3,2,0];
      line(order.map(i=>pts[i]),teal,4,'#afd4c9');
      arrow(k,X,Y,X-45*y,Y-45*x,rust,4);pin(k,X,Y,5);
      for(const [i,{speed:v,a,sign,label}] of modules.entries()){
        c.save();c.translate(...pts[i]);c.rotate(-a);
        box(-13,-29,26,58,ink,6);
        for(let l=0;l<4;l++){
          const q=-17+l*11+((t*v*70%11+11)%11)-5.5;
          if(m===0)line([[-10,q+sign*5],[10,q-sign*5]],'#a1c8b7',4);
          else box(-10,q-2,20,4,'#a1c8b7',2);
        }
        const l=Math.sign(v)*Math.min(49,12+Math.abs(v)*15);
        arrow(k,0,0,0,-l,'#ffd688',3.3,7);
        c.restore();
        word(label,445,116+i*68,16,ink,620);
        const text=round(v,2)+' m/s'+(m===2?'  ·  '+round(a/deg,0)+'°':'');
        word(text,445,144+i*68,18,v<0?rust:teal,710);
      }
      foot('Forward  '+x+' m/s   ·   Left  '+y+' m/s','Yaw  '+w+' rad/s');
    }
  });

  M.trailer=(mode,L,initial,distance,radius)=>{
    const step=(mode===1?-distance:distance)/120,curvature=mode===2?1/radius:0;
    let a=-initial*Math.PI/180;
    const rate=(s,b)=>Math.sin(s*curvature-b)/L;
    return Array.from({length:121},(_,i)=>{
      const s=i*step,h=curvature*s;
      const x=curvature?Math.sin(h)/curvature:s,y=curvature?(1-Math.cos(h))/curvature:0;
      const state={a,h,x,y,tx:x-L*Math.cos(a),ty:y-L*Math.sin(a)};
      const A=step*rate(s,a),B=step*rate(s+step/2,a+A/2);
      const C=step*rate(s+step/2,a+B/2),D=step*rate(s+step,a+C);
      a+=(A+2*B+2*C+D)/6;
      return state;
    });
  };
  study({
    group:'Articulated trailers',selector:'Hitch path',model:M.trailer,motion:true,start:'trailer-reverse',
    question:'Why does a trailer straighten when pulled but fold when pushed?',
    controls:['Hitch to axle/2.5 5.5 0.25/ m','Initial joint angle/-20 20/°','Hitch travel/2 6 0.25/ m','Curve radius/5 18 0.5/ m'],
    defaults:[3.5,12,5,7],locks:v=>v[0]===2?{}:{4:'Only the turning hitch follows a circle.'},
    links:[['KTH · Tractor and trailer kinematics (PDF)','https://www.kth.se/polopoly_fs/1.602293.1600689194%21/AmroThesis.pdf#page=15'],
      ['FHWA · Low-speed offtracking','https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm']],
    heading:'The hitch guides a passive axle',
    evidence:'The hitch lies on the tow vehicle’s rear axle. The trailer’s angular rate is the signed hitch speed times the sine of the joint angle, divided by hitch-to-axle length. The diagram integrates this constraint along the drawn track. Straight backward travel reverses the correction. Body outlines may overlap because the model has no stops or collision response.',
    experiment:'Compare the two straight runs at a nonzero initial angle, then set the angle to zero. Try the curved path with a short and a long trailer. Trace the rear axle separately from the hitch.',
    rows:[
      ['trailer-alignment','Forward trailer alignment','Pulling the hitch straight ahead turns a passive axle toward alignment. A longer drawbar changes its heading more slowly per meter.','The rig assumes frictionless articulation and no sideways wheel slip.','Watch the angle between body axes shrink during the forward pass.','Constrain one passive trailer axle to a forward-moving hitch. Preserve drawbar length. Check that a small starting angle decays on a straight path.'],
      ['trailer-reverse','Reversing articulation','Reversing the hitch velocity reverses the turning effect. A small misalignment can grow instead of disappearing.','A perfectly aligned system with no disturbances stays aligned. The drawing omits steering corrections.','Compare the amber joint angle at the end of each run with the initial value.','Animate the same trailer model with signed backward travel. Preserve geometry. Test growth from a small offset and no rotation from exact alignment.','jackknife backing up reversing trailer'],
      ['trailer-offtrack','Low-speed offtracking','In a sustained bend the passive axle typically takes a shorter inside path than the hitch. The path depends on hitch-to-axle distance.','A short turn can end before the steady curve develops. High-speed tire dynamics are separate.','Set the starting angle to zero and trace the two paths as the tow vehicle bends left.','Track a trailer axle and the hitch on separate curves. Hold radius and travel fixed. Compare two drawbar lengths and check both trajectories.','off-tracking articulation lorry tractor truck turning']
    ],
    render(k,s,[mode,...v],t){
      const {head,foot,word,ink,teal,rust,line,box,c}=k;
      const list=M.trailer(mode,...v),end=list.at(-1),q=list[Math.floor(120*Math.min(1,((t+.72)%6)/5.5))];
      head(s.title,'Plan · on-axle hinge');
      plate(k,21,63,678,325);
      const X=x=>362+x*24,Y=y=>225-y*24;
      const points=p=>[X(p.x),Y(p.y)],trail=p=>[X(p.tx),Y(p.ty)];
      function rig(p,opacity){
        c.save();c.globalAlpha=opacity;c.translate(...points(p));c.rotate(-p.h);
        box(-8,-21,94,42,teal,8,ink,2);box(43,-17,20,34,'#c7e4dc',4);
        for(const x of [0,64])for(const y of [-23,17])box(x-11,y,22,7,ink,2);
        arrow(k,66,0,81,0,'white',2,5);
        c.restore();
        c.save();c.globalAlpha=opacity;c.translate(...trail(p));c.rotate(-p.a);
        line([[0,0],[24*v[0],0]],ink,5);
        box(-21,-17,24*v[0]-6,34,'#ecad69',5,ink,2);
        for(const y of [-22,15])box(-11,y,22,7,ink,2);
        pin(k,0,0,5,rust);c.restore();
        pin(k,...points(p),5);
      }
      rig(list[0],.22);
      dashed(k,list.map(points),teal,2.5);
      dashed(k,list.map(trail),rust,2.5);
      rig(q,1);
      word('Hitch',48,97,16,teal,700);word('Trailer axle',48,124,16,rust,700);
      word('Final joint  '+round((end.h-end.a)/deg)+'°',662,355,17,ink,680,'right');
      foot('Current joint  '+round((q.h-q.a)/deg)+'°','Drawbar  '+v[0]+' m');
    }
  });

  // Twin projected sides of the same crank axle. Equal crank angles on one
  // side preserve the distance between pins on the two driving wheels.
  M.rods=(R,L,A)=>{
    const x=R*Math.cos(A),y=R*Math.sin(A);
    return {x,y,cross:x-Math.sqrt(L*L-y*y)};
  };
  study({
    group:'Steam locomotive motion',selector:'Highlight',model:M.rods,motion:true,start:'quartering',
    question:'How do I keep a steam locomotive’s rods connected through a full wheel turn?',
    controls:['Crank throw/16 38/ px','Rod length/145 220 5/ px','Wheel period/1 8 0.5/ s'],defaults:[31,180,4],
    links:[['The Railway Technical Website · Crosshead and coupling rod','https://www.railway-technical.com/glossary/steam-glossary.html'],
      ['St Albans Model Engineering Society · Wheel quartering (PDF)','https://stalbansmes.com/wp-content/uploads/2019/01/Another-little-job_-No-4_-Wheel-quartering.pdf#page=1'],
      ['Penn State · Slider-crank geometry (PDF)','https://www.me.psu.edu/sommer/me481/notes_03_01.pdf#page=9']],
    heading:'Two wheel pins, one crank phase per side',
    evidence:'The connecting rod links the sliding crosshead to a crank pin. A separate coupling rod synchronizes the two driving wheels. This ideal two-cylinder engine has a 90° phase difference between sides. Both views use the same facing direction to make timing easy to read. Real valve gear and joint clearances are omitted.',
    experiment:'Pause when one crank is horizontal. Check the crank on the opposite side and follow a complete turn. The coupling rod should stay horizontal here while the longer connecting rod changes its slope.',
    rows:[
      ['locomotive-crosshead','Crosshead and connecting rod','Guides constrain the crosshead to a straight line. The connecting rod changes angle as the wheel pin turns.','The crosshead is distinct from the piston, which moves inside the cylinder.','Watch the sliding block between the rails at the left of each drawing.','Keep the locomotive crosshead on a fixed line while a rigid rod follows the crank. Verify constant rod length and stroke equal to twice crank throw.'],
      ['coupling-rod','Coupled driving wheels','Matching crank throw and phase keep corresponding wheel pins the same distance apart throughout rotation.','Mismatched pin spacing or phase would force a supposedly rigid link to change length.','Follow the colored horizontal bar between matching pins on one side.','Synchronize equal locomotive drivers with a rigid coupling rod. Preserve axle spacing and measure the distance between crank pins over one revolution.'],
      ['quartering','Wheel quartering','Offsetting the two sides by a quarter turn means they do not reach dead center together.','The 90° arrangement describes this two-cylinder rig. More cylinders can use different phasing.','When the upper crank lies flat, find the vertical lower crank.','Offset opposite sides of a two-cylinder locomotive by 90°. Preserve phase between wheels on each side. Check both pairs at every dead center.','steam engine crank pin ninety degree locomotive drivers']
    ],
    render(k,s,[mode,R,L,T],t){
      const {head,foot,word,ink,rust,teal,line,box,oval}=k;
      head(s.title,'Two sides · same direction');
      for(const [i,y] of [144,313].entries()){
        const a=t*turn/T+i*Math.PI/2,z=M.rods(R,L,a);
        plate(k,20,y-74,680,148);
        const mid=423,X=mid+z.cross;
        word(i?'Far':'Near',39,y-40,15,teal,700);
        box(44,y-24,85,48,ink,7);
        line([[48,y],[X,y]],'#60868a',8);
        for(const d of [-13,13])line([[137,y+d],[345,y+d]],ink,3);
        box(X-13,y-10,26,20,mode?teal:rust,4);
        for(const x of [mid,590]){
          oval(x,y,58,58,'#aacbc4',ink,5);
          for(let j=0;j<8;j++){
            const angle=a+j*turn/8;
            line([[x,y],[x+54*Math.cos(angle),y+54*Math.sin(angle)]],teal,4);
          }
          line([[x,y],[x+z.x,y+z.y]],mode===2?rust:ink,9);pin(k,x,y,5);
        }
        line([[mid+z.x,y+z.y],[590+z.x,y+z.y]],mode===1?rust:ink,7);
        line([[X,y],[mid+z.x,y+z.y]],!mode?rust:'#526b77',8);
        for(const x of [mid,590])pin(k,x+z.x,y+z.y,6);
      }
      foot('Crosshead stroke  '+2*R+' px','Opposite side  +90°');
    }
  });
})();
