// The Ember Runner. The camera follows the trunk. Solid contact bars show
// stance. During it the foot and ground marks have the same horizontal speed.
(() => {
  'use strict';
  const N=window.guide.nature,{tau,unit,clamp,mix,add,move,blend,along,arc,ramp,joint,study}=N;
  const {sin,cos,min,max,round,PI,hypot}=Math;
  const table={
    // onset order in the array is left hind, right hind, left fore, right fore
    'lateral-walk':[[0,.5,.25,.75],.68],
    'diagonal-walk':[[0,.5,.75,.25],.68],
    'trot':[[0,.5,.5,0],.39],
    'pace':[[0,.5,0,.5],.39],
    'singlefoot':[[0,.5,.25,.75],.34],
    'canter':[[0,.22,.22,.46],.36],
    'transverse-gallop':[[0,.16,.43,.59],.22],
    'rotary-gallop':[[0,.16,.59,.43],.22],
    'bound':[[0,0,.5,.5],.29],
    'half-bound':[[0,0,.45,.57],.29],
    'pronk':[[0,0,0,0],.31]
  };
  function runner(id,phase,stride,lift,contact){
    const [starts,d0]=table[id],d=d0*contact/100;
    const offsets=starts.map(s=>unit(phase-s));
    // Flight height interpolates to zero at either end of the gap between contacts.
    const entered=min(...offsets)-d,remaining=1-max(...offsets);
    const air=entered<=0?0:sin(PI*entered/(entered+remaining))**2;
    const level=181-2*cos(tau*2*phase)-(id==='pronk'?25:11)*air;
    const legs=offsets.map((p,i)=>{
      const fore=i>1,near=i%2===0;
      const base=[(fore?420:256)+(near?5:-5),level+(fore?-3:3)];
      const swing=max(0,(p-d)/(1-d)),retract=sin(PI*swing)**2;
      const reach=stride*(d/2-p+swing*swing*(3-2*swing));
      const toe=[base[0]+(fore?14:11)+reach,287-lift*retract-air*9];
      const ankle=add(toe,fore?-7:-19,(fore?-23:-30)-retract*4);
      const hinge=joint(base,ankle,fore?55:57,fore?53:56,fore?1:-1);
      return {base,hinge,ankle,toe,fore,near,ground:p<d};
    });
    return {starts,d,legs,level,air,phase};
  }
  N.gait={table,runner};
  function predatorHead(d,x,y,scale=1){
    const {c,body,patch,stroke,poly,eye,brick,ink,ember,gold,cream}=d;
    c.save();c.translate(x,y);c.scale(scale,scale);
    poly([[-17,-9],[-27,-48],[-4,-33],[6,-13]],brick);
    body([1,-3],36,31,ember);
    poly([[-7,6],[24,-10],[50,3],[46,18],[31,24],[3,23]],cream);
    patch([6,-4],27,19,ember);
    patch([16,18],14,8,cream);
    poly([[-19,-18],[-13,-49],[5,-33],[4,-23]],ember,ink,2);
    poly([[-14,-24],[-11,-42],[0,-30]],brick,brick,1);
    stroke([[30,14],[45,13]],ink,1.8);
    body([48,5],7,5,ink);
    eye([16,-7],6.8);
    stroke([[5,-16],[18,-18]],gold,4);
    patch([3,5],6,3,gold,-.3);patch([-4,10],4,2,gold,-.2);
    c.restore();
  }
  N.head=predatorHead;
  function paintLeg(d,L){
    const {ink,dark,teal,light,cream,gold,ember,brick,limb,body,patch,stroke,line}=d;
    const {base:a,hinge:b,ankle:h,toe:p,ground,fore,near}=L;
    const fur=near?ember:'#793c32';
    limb(a,b,fore?20:27,12,fur);
    limb(b,h,12,7,near?'#b95131':'#6a3831');
    limb(h,p,7,6,near?dark:ink);
    patch(b,11.3,11.3,fur);
    body(add(p,5,1),13,6,near?cream:'#b6b090',ink,1.6);
    if(ground)line([[p[0]-11,296],[p[0]+21,296]],near?'#ffd367':light,4);
    if(!d.black)stroke([add(p,11,3),add(p,12,6)],ink,1);
  }
  function tail(d,root,t){
    const {stroke,tube,cream,brick,ember,ink}=d;
    const curve=ramp(30,u=>add(root,-179*u,37*sin(PI*u-.3)+u*(17*cos(tau*t-5*u)-12)));
    tube(curve,u=>7+13*sin(PI*u),ember);
    tube(curve.slice(19),u=>6.5+11.7*(1-u),brick,ink,1.5);
    tube(curve.slice(24),u=>6+7*(1-u),cream,ink,1.5);
    stroke(curve.slice(2,17).map(p=>add(p,5,-4)),'#ef8c45',4);
    return curve;
  }
  function trunk(d,rear,front,depth=1){
    const {c,gradient,body,patch,poly,stroke,brick,ember,gold,cream,ink,tube}=d;
    const top=arc(add(rear,-21,-31),add(front,25,-40),along(rear,front,.55,-58));
    const lower=arc(add(front,31,30),add(rear,-21,23),along(rear,front,.6,40*depth));
    const fill=gradient(rear[0],rear[1]-45,front[0],front[1]+35,'#eb9144','#c75132','#9a3828');
    body(rear,45,43*depth,ember);body(front,42,49*depth,ember);
    poly([...top,...lower],fill);
    patch(front,37,44,ember);patch(rear,40,40,ember);
    const neck=add(front,71,-42);
    tube(arc(front,neck,add(front,44,-34)),u=>36-16*u,ember);
    patch(front,33,38,ember);
    tube(arc(add(front,-4,30),add(neck,-1,18),add(front,59,25)),u=>9-6*u,cream,cream,.5);
    for(let i=0;i<5;i++){
      const p=along(rear,front,.12+i*.16,-31);
      poly([p,add(p,15,-3),add(p,22,21+6*(i%2))],brick,brick,1);
      patch(add(p,9,36),5,4,gold,-.2);patch(add(p,16,44),3,3,cream);
    }
    predatorHead(d,...neck);
    return neck;
  }
  N.labs.gait=(d,item,[m,stride,lift,contact],t)=>{
    const phase=unit(2*t),state=runner(item.id,phase,stride,lift,contact);
    const {legs,starts,level}=state,grounded=legs.filter(l=>l.ground).length;
    const {box,word,ink,teal,dark,cream,light,gold,rust,line,trace,tag}=d;
    d.floorAt(294,342,153,-unit(t*2*stride/36)*36);
    const rear=[256,level+3],front=[420,level-3];
    const spine=tail(d,rear,phase);
    for(const i of [1,3])paintLeg(d,legs[i]);
    const neck=trunk(d,rear,front);
    for(const i of [0,2])paintLeg(d,legs[i]);
    trace(spine,false);trace([rear,front,neck]);
    for(const leg of legs)if(leg.near)trace([leg.base,leg.hinge,leg.ankle,leg.toe]);
    box(16,310,688,82,ink,0);
    for(let i=0;i<4;i++){
      const y=317+i*17,col=legs[i].near?gold:light;
      word(['Left hind','Right hind','Left fore','Right fore'][i],37,y+12,14,col,620);
      box(133,y,537,13,'#345052',3);
      for(const s of [starts[i]-1,starts[i]]){
        const lo=max(0,s),hi=min(1,s+state.d);
        if(hi>lo)box(133+537*lo,y,537*(hi-lo),13,col,2);
      }
    }
    const x=133+537*phase;line([[x,313],[x,387]],'#fff9ed',2.4);
    tag([598,95],grounded?(grounded+' on ground'):'In flight',grounded?dark:rust);
    return ['Bars show ground contact','Stance  '+round(state.d*100)+'% of stride'];
  };
  N.labs.foot=(d,item,[m,length,reach],t)=>{
    const {ink,teal,cream,light,gold,brick,ember,box,body,trace,patch,tag,limb,poly,stroke,line}=d;
    const floor=364,angle=[.06,.83,1.19][m];
    // Centerline of the final phalanx ends at the toe. In the hoof a sloping
    // series of phalanges keeps the joint above the hoof wall.
    const toe=[481,floor-11],jointTip=add(toe,-51,m===2?-34:-3);
    const ankle=move(jointTip,length,PI+angle),knee=add(ankle,reach,-74+4*sin(tau*t));
    const root=add(knee,-91,-28);
    d.floorAt(floor,397,147);
    limb(root,knee,30,23,ember);
    limb(knee,ankle,22,13,brick);
    limb(ankle,jointTip,14,12,teal);
    if(m===0){
      body([ankle[0]+10,floor-18],26,17,ink);
      box(ankle[0]-8,floor-18,435-ankle[0],18,ink,8);
    }
    limb(jointTip,toe,12,10,m===2?brick:ink);
    if(m===2){
      poly([[440,337],[471,327],[503,362],[448,362]],ink);
      stroke([[453,339],[462,354]],cream,4);
    }else{
      body(add(toe,-8,0),24,10,ink);
      for(let i=0;i<3;i++)d.patch(add(toe,3-i*8,-3),3.7,5,light,-.5);
    }
    trace([root,knee,ankle,jointTip,toe]);
    const x=m===0?ankle[0]-9:m===1?423:448;
    line([[x,floor+3],[500,floor+3]],gold,5);
    if(!d.black){
      const label=(p,str,x,y)=>{
        d.axis(p,[x+(x<371?55:-65),y]);tag([x,y],str);
      };
      label(ankle,'Ankle',157,clamp(ankle[1]-14,155,307));
      label(knee,'Knee',593,126);
      label(jointTip,'Toe base',588,238);
    }
    return [['Heel to toes','Digits bear weight','Hoof bears weight'][m],'Gold line   ·   support region'];
  };
})();
