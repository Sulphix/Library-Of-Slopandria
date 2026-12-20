(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  const sides=[-1,1];
  function bugFace(d,x,y,w){
    const {dark,teal,light,gold,ink,body,patch}=d;
    body([x,y],w*.81,w,dark);
    for(const side of sides){
      const eye=[x+16,y+side*w*.58];
      body(eye,w*.38,w*.31,d.ember);
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
        const p=add(eye,j*w*.12,(i+(abs(j)%2)*.34)*w*.12);
        patch(p,w*.05,w*.05,d.brick);
      }
      patch(add(eye,-8,-10),5,4,light);
    }
    for(const s of [-1,0,1])body([x+3*s,y+11*s],3.7,3.7,gold,ink,.5);
  }
  function antenna(d,s,[m,len,angle],t){
    const type=s.id,base=[165,243],n=14;
    const wave=angle+4*cos(t*tau);
    const trunk=ramp(n,u=>add(base,len*u,-u*wave-36*sin(u*PI)));
    const {ink,dark,teal,light,cream,gold,ember,brick,poly,body,limb,patch,trace,line}=d;
    bugFace(d,104,235,88);
    body(base,15,16,d.ember);
    limb(add(base,-10,0),trunk[1],9,7,dark);
    for(let i=1;i<=n;i++){
      const u=i/n;
      let w=6;
      if(type==='moniliform')w=11;
      if(type==='setaceous')w=14-13*u;
      if(type==='clavate')w=6+20*u**3;
      if(type==='capitate')w=i>=12?23:6;
      const p=trunk[i],q=trunk[i-1];
      if(type==='aristate'){
        if(i>5)break;
        if(i===5){
          body(p,len*.154,31,ember);
          const shaft=arc(add(p,0,-12),trunk.at(-1),add(p,len*.23,-80));
          d.tube(shaft,x=>3-2.6*x,ink);
          for(let j=3;j<20;j+=2){
            const r=shaft[j];
            d.stroke([r,add(r,-5,10)],teal,1.3);
          }
          continue;
        }
      }
      if(type==='lamellate'&&i>=11){
        const q=trunk[10],j=i-11;
        d.tube(arc(q,add(trunk.at(-1),-33+j*10,-65+j*24),add(q,83,-87+j*34)),u=>5+9*sin(PI*u),j%2?d.ember:d.gold);
        continue;
      }
      if(type==='moniliform')body(blend(q,p,.5),len/n*.51,w,teal,ink,1.4);
      else{
        const r=atan2(p[1]-q[1],p[0]-q[0]);
        const center=blend(p,q,.5);
        body(center,len/n*.62,w,i%2?teal:dark,ink,1.2,r);
      }
      if(type==='serrate')poly([q,p,add(p,6,-34)],d.teal);
      if(type==='pectinate')limb(p,add(p,8,-73+19*cos(2*u*PI)),4,2,d.dark);
      if(type==='plumose'){
        for(let k=0;k<4;k++)for(let side of sides){
          const h=13+64*sin(PI*u);
          const start=blend(q,p,k/4);
          d.stroke(arc(start,add(start,31,h*side),add(start,9,side*h*.84)),k%2?d.dark:teal,1.8);
        }
      }
    }
    trace(trunk.slice(0,type==='aristate'?6:type==='lamellate'?11:15));
    return ['Antenna  ·  one side enlarged',s.title.split(' ')[0]+' profile'];
  }
  N.labs.shaft=N.labs.tip=N.labs.branches=antenna;
  N.labs.bugMouth=(d,s,[m,len,opening],t)=>{
    const {ink,dark,teal,cream,brick,sea,ember,limb,poly,trace,patch,body,gold}=d;
    const a=[235,216],angle=(opening+4*sin(t*tau))*rad;
    bugFace(d,154,223,111);
    if(m===0){
      for(const sign of sides){
        const b=add(a,0,sign*27),tip=move(b,len*.81,angle*sign);
        const outer=arc(b,tip,along(b,tip,.45,98*sign));
        const inner=arc(b,tip,along(b,tip,.47,33*sign));
        d.poly([...outer,...inner.slice().reverse()],ember);
        for(let i=0;i<5;i++){
          const q=inner[7+i*2];
          d.poly([q,add(q,16,-14*sign),inner[9+i*2]],gold);
        }
        trace([b,inner[10],tip]);
      }
    }
    if(m===1){
      // Integrate the heading along a filament. Changing curvature preserves
      // its length and unwinds the tip from a coil to a reaching tube.
      const bend=1+((opening-6)/20)*4.3+.6*cos(t*tau);
      const points=[a];
      for(let i=0;i<62;i++){
        const q=i/61;
        points.push(move(points.at(-1),len/62,-.69+bend*q**2.25));
      }
      d.tube(points,6,teal);
      d.stroke(points,cream,1.7);
      trace(points.filter((_,i)=>i%8===0));
    }
    if(m===2){
      const tip=move(a,len*.69,angle*.45);
      limb(a,tip,17,19,teal);
      for(const sign of sides){
        const p=add(tip,22,sign*(22+opening*.38));
        body(p,len*.17,30,ember);
        for(let j=-3;j<=3;j++){
          const b=add(p,len*j*.04,0);
          d.stroke([add(b,0,-19),add(b,0,19)],brick,2);
        }
      }
      trace([a,tip]);
    }
    if(m===3){
      const end=add(a,len,0);
      const base=add(a,len*.62,0);
      const sheath=arc(a,base,along(a,base,.5,20+155*angle));
      d.tube(sheath,u=>11-4*u,teal);
      d.limb(a,base,8,7,brick);
      d.poly([add(base,-6,-6),end,add(base,-6,6)],d.gold);
      trace([a,base,end]);
    }
    return [['Opposed cutters','Coiled tube','Two grooved pads','Sheath and tip'][m],'Enlarged mouthparts'];
  };
  // Longitudinal section of a single wing. The fixed outline makes the
  // material split, vein layout and covering comparable over the whole length.
  N.labs.insectWing=(d,s,[m,len,width],t)=>{
    const a=[115,222],b=add(a,len,8*sin(tau*t)),all=ramp(50,u=>blend(a,b,u));
    const {ink,dark,teal,sea,light,cream,ember,brick,gold,trace,line,stroke,poly}=d;
    const w=u=>width*sqrt(1-(2*u-1)**2)*(.6+.58*u);
    const [lo,hi]=edges(all,w);
    const surface=(start,end,f)=>{
      const x=lo.slice(start,end+1),y=hi.slice(start,end+1);
      poly([...x,...y.reverse()],f);
    };
    surface(0,50,m===0?brick:m===1?teal:'#90bfb78a');
    if(m===0){
      for(let i=0;i<6;i++)d.patch(add(blend(a,b,.19+.12*i),0,(i%2?.34:-.35)*width),.039*len,.18*width,gold);
      stroke(arc(blend(a,b,.18),blend(a,b,.82),along(a,b,.5,-1.23*width)),ember,7);
    }else{
      for(let j=4;j<49;j+=4){
        const target=j%8?lo[j]:hi[j];
        stroke(arc(a,target,blend(a,blend(a,b,.48),.82)),dark,1.5);
      }
      if(m===2){
        surface(0,32,d.ember);
        d.stroke([a,lo[32],hi[32]],d.brick,3);
      }
      if(m===4){
        for(let i=4;i<49;i+=2){
          const min=hi[i][1],max=lo[i][1];
          for(let y=min+9;y<=max-7;y+=12){
            d.body([hi[i][0],y],len*.023,7,(i+round(y/12))%3?teal:gold,ink,.8,.41);
          }
        }
      }
    }
    trace([a,blend(a,b,.64),b]);d.body(a,16,19,dark);
    return [['Hard forewing','Leathery cover','Hard base  ·  clear tip','Membrane and veins','Overlapping scales'][m],'Wing base at left'];
  };
  N.labs.joinWings=(d,s,[m,len,tilt],t)=>{
    const {dark,teal,light,cream,ink,brick,gold,limb,body,tube,trace,poly,eye}=d;
    const a=[444,256],r=[366,253],phase=sin(t*tau*4);
    const theta=PI+(tilt+phase*6)*rad;
    const front=move(a,len,theta);
    const back=move(r,len*.74,theta+(m===0?-.32:phase*.35-.47));
    d.body([356,268],156,51,teal);
    d.body([451,241],65,57,dark);
    d.body([532,240],46,43,teal);eye([548,224],11);
    for(let j=0;j<4;j++)d.patch([245+j*38,276],8,22,gold,-.3);
    const wing=(root,tip,f,w)=>{
      const line=arc(root,tip,along(root,tip,.5,42));
      tube(line,u=>w*sqrt(1-(2*u-1)**2),f);
      trace([root,tip]);
    };
    if(m!==2)wing(r,back,d.sea,37);
    wing(a,front,'#f5e4adcc',40);
    if(m===2){
      const p=move(r,len*.37,PI+(.08-.55*phase));
      limb(r,p,4,3,dark);
      body(p,13,13,gold);trace([r,p]);
    }
    if(m===0)for(let i=0;i<5;i++){
      const q=blend(r,back,.25+i*.12),v=blend(a,front,.45+i*.08);
      d.stroke(arc(q,v,add(blend(q,v,.5),-11,6)),ink,2.4);
      body(v,4,4,gold);
    }
    return [['Hooked pair','Separate strokes','Rear balancing club'][m],'One side enlarged'];
  };
})();
