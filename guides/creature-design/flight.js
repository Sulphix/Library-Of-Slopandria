// The Copper Kite is a fictional bird. Wing motion is a timed construction
// study with a tracked camera. The projected angles do not solve lift or drag.
(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  const saffron='#f7b755',burnt='#bf482b';
  function vane(d,a,b,w,f,offset=0,spine=true){
    const l=arc(a,b,along(a,b,.72,w),8),r=arc(a,b,along(a,b,.72,-w*(1+offset)),8);
    d.poly([...l,...r.reverse()],f,d.ink,1);
    if(!d.black&&spine){
      d.line([a,blend(a,b,.87)],'#172f3869',1.4);
      d.line([blend(a,b,.75),blend(a,b,.84)],d.cream,max(1,w*.29));
    }
  }
  N.vane=vane;
  function bird(d,p,scale=1){
    const {c,teal,sea,gold,dark,ink,light,cream}=d;
    c.save();c.translate(...p);c.scale(scale,scale);
    d.body([0,5],33,71,teal);
    d.patch([0,15],24,55,dark);
    for(let i=0;i<5;i++){
      const y=-15+14*i;
      d.stroke([[-11,y],[0,y+7],[11,y]],sea,3);
    }
    d.poly([[-10,-63],[0,-89],[10,-63]],gold);
    d.body([0,-51],25,25,burnt);
    d.patch([0,-49],21,8,gold);
    for(const sign of [-1,1])d.eye([sign*17,-49],4.7);
    c.restore();
  }
  function tailFan(d,m,p,length,width){
    const tips=[];
    for(let i=0;i<12;i++){
      const f=2*i/11-1,v=abs(f);
      const step=[.97-.31*v*v,.94,1.12-.63*v,.67+.53*v**2,.66+.54*(v<.13?1:0)][m];
      tips.push(add(p,f*width,step*length));
    }
    for(const i of [0,11,1,10,2,9,3,8,4,7,5,6]){
      const root=add(p,(i-5.5)*2,0),tip=tips[i];
      vane(d,root,tip,width*.25+8,i%2?d.teal:d.dark,.1);
    }
    if(d.bones){
      d.trace(tips);
      for(const i of [0,5,11])d.line([p,tips[i]],d.gold,1.9);
    }
    return tips;
  }
  N.labs.tailBird=(d,s,[m,len,spread],t)=>{
    const anchor=[360,190];
    const tips=tailFan(d,m,anchor,len,spread*(.91+.09*sin(t*tau)));
    for(const sign of [-1,1]){
      const p=add(anchor,sign*34,-35);
      d.body(p,22,54,d.dark,d.ink,2,-sign*.12);
      for(let i=0;i<5;i++)vane(d,add(p,sign*4*i,-8),add(p,sign*(11+i*3),50+i*3),12,i%2?d.ember:d.brick);
    }
    bird(d,[360,135],.82);
    const difference=round(tips[0][1]-tips[5][1]);
    return ['Twelve steering feathers',difference===0?'Even tips':(difference>0?'Outer':'Center')+' longer by '+abs(difference)+' px'];
  };
  function planform(m,span,width,u){
    const x=(span/2-20)*u;
    const edge=[.86*sqrt(max(0,1-u*u))+.04,.93-.69*u**4,.88-.86*u**1.49,.95-.32*u][m];
    const lead=[-.34*cos(u*1.1),-.23-.12*sin(u*PI),-.3+.28*u*u,-.32-.07*sin(u*PI)][m];
    const y=188+width*lead;
    return {x,y,depth:width*edge};
  }
  N.planform=planform;
  N.labs.wingPlan=(d,s,[m,span,chord],t)=>{
    const width=chord*[1,.6,.85,1][m];
    const {ink,dark,teal,light,brick,cream}=d;
    const half=span/2-20;
    tailFan(d,0,[360,240],83,49);
    for(const side of [-1,1]){
      const pos=(u,h=0)=>{
        const {x,y,depth}=planform(m,span,width,u);
        return [360+side*(20+x),y+h*depth];
      };
      // The slotted outer fan has a solid inner hand and five separate tips.
      const end=m===3?.7:1;
      const back=ramp(40,u=>pos(u*end,1));
      d.poly(ramp(40,u=>pos(u*end)).concat([...back].reverse()),dark);
      if(m===3){
        for(let i=0;i<5;i++){
          const q=i/4,r=pos(.59,.16+q*.5),tip=add(pos(1,q),-side*half*.16*q*q,(-.17+.59*q)*width);
          vane(d,r,tip,width*.267, i%2?burnt:brick);
        }
      }
      for(let i=13;i>=1;i--){
        const q=i/13*end;
        vane(d,pos(q*.85,.31),pos(q),half*.13,d.teal);
        vane(d,pos(q*.86,.28),pos(q,1),half*.16,i%2?teal:dark,.05);
      }
      const top=ramp(25,u=>pos(u*end,.02));
      d.poly([...top,...ramp(25,u=>pos((1-u)*end,.38))],burnt);
      d.stroke(ramp(25,u=>pos(u*end,.3)),d.gold,4);
      if(d.bones){
        d.trace(ramp(5,u=>pos(u*end,.45)));
        d.trace([pos(.46,0),pos(.46,1)]);
      }
    }
    bird(d,[360,200],1.13);
    d.axis([360-span/2,351],[360+span/2,351]);
    for(const a of [-1,1])d.line([[360+a*span/2,343],[360+a*span/2,359]],ink,2);
    return [['Rounded and broad','Long narrow strip','Pointed outer hand','Separate outer tips'][m],'Span  '+span+' px'];
  };
  // Forelimb construction. Elbow position solves the same two fixed upper
  // segment lengths for each of the three surfaces, stopping before lockout.
  function wingBones(reach,scale,t){
    const a=[102,191],w=[102+reach,125+7*cos(t*tau)],e=joint(a,w,132,142,1);
    const h=add(w,scale*.43,16);
    return {a,e,w,h};
  }
  N.wingBones=wingBones;
  function birdArm(d,arm,scale,focus=-1){
    const {a,e,w,h}=arm;
    const tone=(id,c)=>focus===-1?c:id===focus?d.gold:'#437773';
    for(let i=0;i<11;i++){
      const u=i/10,p=blend(e,w,u),tip=add(p,scale*(.1+.2*u),92+45*u);
      vane(d,p,tip,43,tone(1,i%2?d.teal:d.dark));
    }
    for(let i=0;i<10;i++){
      const u=i/9,p=blend(w,h,u),tip=add(w,scale*(.28+.72*sin(u*1.51)),148-123*u**1.58);
      vane(d,p,tip,48,tone(0,i%2?d.ember:d.brick));
    }
    d.poly([a,add(e,8,31),add(w,5,45),add(h,2,12),h,w],tone(2,d.cream));
    for(let i=0;i<13;i++){
      const p=i<=7?blend(e,w,i/7):blend(w,h,(i-7)/5);
      vane(d,p,add(p,34,72-max(0,i-8)*9),35,tone(2,i%2?d.sea:d.teal));
    }
    d.limb(a,e,11,9,d.dark);d.limb(e,w,10,8,d.dark);d.limb(w,h,8,4,d.dark);
    for(let i=0;i<3;i++)vane(d,w,add(w,63-i*8,-37+i*7),14,tone(3,d.ember));
  }
  function wing(d,m,reach,scale,t,focus=-1){
    const {ink,dark,teal,light,sea,cream,gold,ember}=d;
    const arm=wingBones(reach,scale,t),{a,e,w,h}=arm;
    const side=add(a,7,117);
    const ends=[];
    if(m===0)birdArm(d,arm,scale,focus);
    if(m===1){
      for(const [u,v] of [[.98,25],[1,62],[.74,143],[.33,196]])ends.push(add(w,u*scale,v));
      const edge=[];
      for(let i=0;i<4;i++){
        const nxt=ends[i+1]||side;
        edge.push(...arc(ends[i],nxt,add(blend(ends[i],nxt,.5),-9,-34)));
      }
      d.poly([a,w,...edge],sea);
      for(const [i,p] of ends.entries()){
        const center=along(w,p,.61,i>1?-8:1);
        d.stroke([w,center,p],teal,8);
        d.trace([w,center,p]);
      }
    }
    if(m===2){
      const p=add(w,scale,29);ends.push(p);
      const base=add(w,scale*.24,-4),mid=add(w,scale*.65,5);
      d.poly([a,w,base,mid,p,...arc(p,side,add(blend(p,side,.5),-57,26))],ember);
      for(let i=0;i<15;i++){
        const q=i/15;
        d.stroke([blend(w,p,q),along(side,p,q,-12)],d.brick,1);
      }
      d.stroke([w,base,mid,p],ink,7);
      d.trace([w,base,mid,p]);
    }
    if(m!==0){
      d.limb(a,e,13,9,dark);d.limb(e,w,10,7,dark);
      for(let i=0;i<(m===1?1:3);i++){
        const base=add(w,m===1?0:scale*.24-7,-3);
        d.stroke(arc(base,add(base,21-i*14,-36),add(base,27-i*23,-21)),ink,4);
      }
    }
    d.body([87,232],31,101,d.teal);
    d.trace([a,e,w,...(m===0?[h]:[])]);
    if(!d.black&&focus===-1){
      d.axis(w,add(w,-70,-22));d.tag(add(w,-103,-22),'Wrist');
      d.axis(e,[177,342]);d.tag([130,343],'Elbow');
    }
    return arm;
  }
  N.labs.wingFrame=(d,s,[m,reach,scale],t)=>{
    wing(d,m,reach,scale,t);
    return [['Overlapping flight feathers','Membrane on several fingers','One elongated fourth finger'][m],'Shoulder to left'];
  };
  N.labs.tract=(d,s,[m,reach,scale],t)=>{
    wing(d,0,reach,scale,t,m);
    return ['Highlighted  ·  '+['primaries','secondaries','coverts','alula'][m],'Shoulder to left'];
  };
  // A camera slightly above the flying bird reveals both reach and folding.
  function flight(m,span,stroke,t){
    const phase=unit(t*2+.72),active=m===0?1:.6;
    const k=phase<active?phase/active:1;
    const beat=sin(tau*2*k),angle=stroke*rad*beat;
    const fold=m===2?clampFold(phase):0;
    const y=212-5*beat;
    const joints=[];
    for(const sign of [-1,1]){
      const len=(span/2-23);
      const shoulder=[360+sign*21,y];
      const elbow=add(shoulder,sign*len*.33*cos(angle)*(1-.68*fold),len*.33*sin(angle)+19+fold*50);
      const wrist=add(elbow,sign*len*.26*cos(angle)*(1-.6*fold),len*.26*sin(angle)-30-fold*52);
      const tip=add(wrist,sign*len*.41*cos(angle)*(1-.98*fold),len*.41*sin(angle)+12+fold*101);
      joints.push({shoulder,elbow,wrist,tip});
    }
    return {phase,fold,beat,y,joints,rest:phase>=active};
  }
  function clampFold(p){
    if(p<.6)return 0;
    const k=min(1,(p-.6)/.1,(1-p)/.1);
    return k*k*(3-2*k);
  }
  N.flight=flight;
  N.labs.flight=(d,s,[m,span,stroke],t)=>{
    const {phase,fold,y,joints,rest}=flight(m,span,stroke,t);
    tailFan(d,0,[360,y+20],69,42);
    for(const {shoulder:a,elbow:e,wrist:w,tip:z} of joints){
      const root=add(a,0,44),f=1-fold;
      d.poly([a,e,w,z,add(blend(w,z,.2),0,59*f),add(e,0,39*f),root],d.teal);
      for(let i=0;i<12;i++){
        const u=i/11,l=blend(a,w,u),p=add(blend(root,z,u),0,(36*f+27*fold)*sin(PI*u));
        vane(d,l,p,39-16*fold,i%2?d.dark:d.teal);
      }
      d.limb(e,w,11,8,burnt);
      d.limb(a,e,15,12,d.teal);
      d.trace([a,e,w,z]);
    }
    bird(d,[360,y],.89);
    d.box(46,367,628,13,d.dark,6);
    if(m)d.box(46+628*.6,367,628*.4,13,'#c0643f',6);
    d.line([[46+628*phase,361],[46+628*phase,387]],d.ink,3);
    return [rest?(m===1?'Glide  ·  extended':fold>.92?'Bound  ·  tucked':'Folding or opening'):'Flapping  ·  active stroke',
      'Projected span  '+round(joints[1].tip[0]-joints[0].tip[0])+' px'];
  };
})();
