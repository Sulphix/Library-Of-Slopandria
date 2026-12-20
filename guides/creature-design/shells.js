// Copper beetle and relatives. Coordinates are from above. The legs have a
// projected swing path, with contact marked independently from body markings.
(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  const sides=[-1,1];
  function shell(d,x,y,w,h,tone=d.teal,count=5){
    const {ink,cream,gold,light,patch,body,stroke,line,trace}=d;
    body([x,y],w,h,tone);
    for(let i=1;i<=count;i++){
      const u=i/(count+1)*2-1;
      const p=[x+w*u,y],dy=h*sqrt(1-u*u)*.94;
      stroke(arc(add(p,0,-dy),add(p,0,dy),add(p,w*.17,0),12),ink,1.6);
      if(i<count)for(const sg of sides)patch(add(p,w*.15,sg*dy*.54),4,3.8,gold);
    }
    patch([x-w*.4,y-h*.66],w*.25,4,'#ffffff50',-.27);
  }
  function feelers(d,x,y,len,t,count=1){
    for(let i=0;i<count;i++)for(const side of sides){
      const a=[x,y+side*13],b=add(a,len*(1-.28*i),side*len*(.46+i*.29+.10*cos(t*tau+.4*side)));
      const path=arc(a,b,add(a,len*.32,side*len*(.54+i*.12)));
      d.stroke(path,d.dark,3);
      d.body(b,4,4,d.gold);
    }
  }
  function beetle(d,x,y,breadth){
    const {ink,dark,teal,light,gold,body,patch,trace}=d;
    shell(d,x-112,y,89,breadth*1.14);
    for(let i=0;i<3;i++){
      const q=[x-36+36*i,y];
      body(q,29,breadth*(1.07-i*.06),i===2?d.ember:d.brick);
      patch(add(q,0,-breadth*.68),8,4,'#f1a74e');
    }
    body([x+90,y],35,breadth*.73,dark);
    for(const side of sides)d.eye([x+103,y+side*breadth*.43],7);
  }
  N.labs.arthropod=(d,s,[m,breadth,reach],t)=>{
    const y=219,n=[3,4,5][m],x=380;
    const points=[];
    for(const side of sides)for(let i=0;i<n;i++){
      const a=1-i/(n-1)*2;
      const root=[x+42*a,y+side*breadth*.71],p=add(root,a*48,side*22);
      const q=add(p,a*54,side*(reach-42));
      const b=add(q,24*sin(t*tau*2+side*2+i*PI)+a*8,side*14);
      if(m===2&&i===0){
        d.limb(root,p,9,12,d.brick);d.limb(p,q,10,9,d.ember);
        d.body(q,31,16,d.ember);
        for(let j of sides)d.poly([add(q,8,2*j),add(q,58,j*(7+4*sin(t*tau))),add(q,17,15*j)],d.ember);
      }else{
        d.limb(root,p,9,6,d.dark);d.limb(p,q,5,4,d.teal);
        d.limb(q,b,4,2,d.dark);d.body(b,4,4,d.gold);
      }
      points.push([root,p,q,...(m===2&&i===0?[]:[b])]);
    }
    if(m===0){
      feelers(d,x+104,y,106,t);beetle(d,x,y,breadth);
    }else if(m===1){
      d.body([245,y],87,breadth*1.46,d.dark);
      for(let i=0;i<4;i++){
        const a=[193+i*29,y];
        d.stroke([add(a,12,-breadth*.78),a,add(a,12,breadth*.78)],d.ember,10);
      }
      d.body([x,y],74,breadth*1.23,d.teal);
      for(const j of sides){
        d.eye([x+48,y+11*j],9);
        d.eye([x+38,y+24*j],5);
        d.body([x+16,y+22*j],4,4,d.ink);
        d.body([x+29,y+31*j],4,4,d.ink);
      }
    }else{
      feelers(d,x+63,y,163,t,2);
      for(const side of [-1,0,1])d.limb([181,y],[119,y+side*43],17,10,d.brick);
      shell(d,239,y,88,breadth,d.ember,6);
      d.body([x,y],92,breadth*1.28,d.brick);
      for(const side of sides)d.eye([x+76,y+side*breadth*.49],8);
      d.stroke([[x-36,y-breadth*.82],[x,y],[x-36,y+breadth*.82]],d.gold,6);
    }
    for(const path of points)d.trace(path);
    return [[3,4,5][m]+' leg pairs'+(m===2?' including claws':''),['One antennal pair','No antennae','Two antennal pairs'][m]];
  };
  N.labs.rings=(d,s,[m,n,recept],t)=>{
    const pitch=570/n;
    const centers=ramp(n,u=>[630-u*570,220+19*sin((u*1.16-2*t)*tau)]);
    // Sample a run of ordinary trunk rings away from head and tail.
    for(let i=0;i<n;i++){
      const root=blend(centers[i],centers[i+1],.5);
      const a=centers[i],b=centers[i+1];
      for(const side of sides)for(const delta of m?[-.21,.21]:[0]){
        const phase=2*t-i*.144-delta*.07;
        const p=along(a,b,.5+delta,side*22),elbow=add(p,-8,-side*recept*.62);
        const point=add(p,-21+8*sin(tau*phase+side*1.56),-side*recept);
        d.limb(p,elbow,4,3,d.brick);
        d.limb(elbow,point,3,1.6,d.dark);
        d.trace([p,elbow,point]);
      }
    }
    d.tube(centers,24,d.ink);
    for(let i=0;i<n;i++){
      const p=blend(centers[i],centers[i+1],.5);
      const direction=atan2(centers[i][1]-centers[i+1][1],pitch);
      d.body(p,pitch*.57,m?32:29,m?d.teal:d.brick,d.ink,1.4,direction);
      d.patch(p,pitch*.28,23,m?d.sea:d.ember,direction);
      d.patch(p,5,5,d.gold);
    }
    d.trace(centers);
    return [n+' trunk units  ·  enlarged section',n*(m+1)+' leg pairs shown'];
  };
  const phases=[[0,.5,0,.5,0,.5],[2/3,1/3,0,1/3,0,2/3],[2/6,1/6,0,5/6,4/6,3/6]];
  // Lift order is indexed L front, L middle, L hind, R front, R middle, R hind.
  function six(m,stride,spread,cycle){
    const swing=[.5,1/3,1/6][m];
    return phases[m].map((start,i)=>{
      const sign=i<3?-1:1,station=1-i%3;
      const p=unit(cycle-start+1e-10);
      const u=min(p/swing,1),height=u===1?0:sin(PI*u)**2;
      const grounded=p>=swing;
      const x=stride*(-(1-swing)*.5-p+u*u*(3-2*u));
      const origin=[385+station*37,223+sign*25];
      const end=[385+station*110+x,223+sign*(spread-height*15)];
      const knee=add(origin,station*59+8*cos(p*tau),sign*43);
      return {origin,knee,end,grounded};
    });
  }
  N.six=six;
  function hull(points){
    const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const side=ps=>{
      const list=[];
      for(const q of ps){
        while(list.length>1){
          const p=list.at(-2),b=list.at(-1);
          if((b[0]-p[0])*(q[1]-p[1])>(b[1]-p[1])*(q[0]-p[0]))break;
          list.pop();
        }
        list.push(q);
      }
      return list.slice(0,-1);
    };
    return side(sorted).concat(side(sorted.reverse()));
  }
  N.hull=hull;
  N.labs.six=(d,s,[m,stride,spread],t)=>{
    const legs=six(m,stride,spread,2*t),p=legs.filter(a=>a.grounded).map(l=>l.end);
    const y=223,x=385;
    const support=hull(p);
    if(!d.black)d.line([...support,support[0]],d.teal,2,'#36998242');
    for(const {origin,knee,end,grounded} of legs){
      d.limb(origin,knee,8,6,d.teal);
      d.limb(knee,end,6,3,d.dark);
      if(grounded)d.body(end,10,10,d.gold);
      else d.oval(...end,8,8,null,d.ink,2.4);
    }
    feelers(d,x+112,y,120,t);beetle(d,x,y,43);
    for(const leg of legs)d.trace([leg.origin,leg.knee,leg.end]);
    return [p.length+' contacts  ·  filled circles',(6-p.length)+' in swing'];
  };
  N.labs.insectLeg=(d,s,[m,len,angle],t)=>{
    const coxa=[87,260],base=[168,216],thickness=[13,37,29,18,18][m];
    const knee=move(base,len*(m===1?1.13:1),-.48),q=angle+4*cos(t*tau);
    const theta=rad*(m===2?139-q*.88:q);
    const end=move(knee,len*.82,theta),foot=move(end,54,m===2?2.16:.45);
    const {body,limb,ink,cream,teal,brick,light,gold,sea,poly,stroke,patch,trace}=d;
    limb(coxa,base,25,11,teal);
    limb(base,knee,thickness,thickness*.57,d.ember);
    limb(knee,end,m===3?33:m===4?21:10,m===3?35:m===4?18:6,teal);
    if(m===2){
      for(let i=1;i<=6;i++){
        const top=along(base,knee,.15+i*.104,16);
        poly([add(top,-6,0),add(top,3,24),add(top,8,-4)],gold);
        const p=blend(knee,end,i/7);
        poly([p,move(p,24,theta+PI/2),move(p,10,theta)],light);
      }
    }
    if(m===3){
      for(let i=1;i<=4;i++){
        const q=along(knee,end,i/5,-28);
        poly([q,move(q,28,theta-PI/2),move(q,18,theta)],brick);
      }
      poly([along(knee,end,1,-29),move(end,39,theta-.34),end],brick);
    }
    limb(end,foot,8,4,ink);
    if(m===4){
      for(let i=0;i<17;i++){
        const p=blend(knee,end,i/16);
        for(const z of [-1,1])stroke([p,move(p,29+13*sin(PI*i/16),theta-z*1.16)],d.dark,2.2);
      }
      for(let i=0;i<9;i++){
        const p=blend(end,foot,i/8);
        stroke([p,add(p,14,24)],d.dark,2);
      }
    }
    for(let i=1;i<4;i++){const p=blend(end,foot,i*.21);body(p,5,5,brick)}
    body(coxa,35,48,d.dark);body(base,12,12,gold);body(knee,12,12,gold);
    trace([coxa,base,knee,end,foot]);
    if(!d.black){
      const a=blend(base,knee,.5);
      d.tag(add(a,-20,-73),'Femur');d.axis(add(a,-7,-54),a);
      const b=blend(knee,end,.5);
      d.tag(add(b,92,-20),'Tibia');d.axis(add(b,55,-14),b);
    }
    return [['Running leg','Thickened femur','Opposed spines','Digging blade','Swimming fringe'][m],'Proximal end at left'];
  };
})();
