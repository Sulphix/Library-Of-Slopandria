// Saltwater and river studies. The centerline in the swimming trial is
// integrated along fixed-length links so a larger sweep cannot stretch the spine.
(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  const fin='#ef8c45',sun='#ffda7c';
  function fan(d,root,edge,fill=fin,n=10,guide=true){
    const rim=edge.rim;
    d.poly(rim?[...edge,...[...rim].reverse()]:[root,...edge],fill);
    if(!d.black)for(let i=0;i<n;i++){
      const k=round(i/(n-1)*(edge.length-1)),end=edge[k],base=rim?rim[k]:root;
      d.line([blend(base,end,.08),blend(base,end,.94)],d.brick,1.3);
      d.line([blend(base,end,.68),blend(base,end,.84)],sun,1.9);
    }
    if(guide&&d.bones)d.trace(rim?rim.filter((p,i)=>i%9===0):[edge[0],root,edge.at(-1)]);
  }
  // Trailing edges described by a lateral offset from a single peduncle.
  function tail(m,[x,y],size,length,theta=0){
    const rim=[];
    const back=ramp(54,u=>{
      const a=2*u-1,v=abs(a);
      const h=[.47+.6*sqrt(max(0,1-a*a)),1,.78+.22*a*a,.37+.68*v,.25+.77*(1-sqrt(max(0,1-a*a)))][m];
      if(m>=3){
        const f=m===3?.42*v+.63*v*v:1.02*(1-sqrt(max(0,1-a*a)));
        rim.push([x-length*f*cos(theta)-a*size*sin(theta),y-length*f*sin(theta)+a*size*cos(theta)]);
      }
      return [x-length*h*cos(theta)-a*size*sin(theta),y-length*h*sin(theta)+a*size*cos(theta)];
    });
    if(rim.length)back.rim=rim;
    return back;
  }
  // All profiles share the same longitudinal convention. u=0 is the nose.
  const profile=(u,m)=>{
    const tip=Math.sqrt(max(0,1-(2*u-1)**2));
    return (m===3?min(1,tip*2.7)*(1-.66*u**3):tip*(1.15-.53*u))+.12*u**4;
  };
  function flank(d,center,width,m=0,top=false,detail=true){
    const {ink,dark,teal,sea,gold,cream,body,patch,trace,line,tube,gradient,eye}=d;
    const n=center.length-1,point=u=>center[round(n*u)];
    const skin=gradient(...add(point(.3),0,-width),...add(point(.3),0,width),dark,'#1d7980',sea,'#d7e5b5');
    const [upper,lower]=tube(center,u=>width*profile(u,m),skin);
    if(!d.black){
      const middle=ramp(30,u=>blend(point(.1+.81*u),lower[round(n*(.1+.81*u))],top?.08:.36));
      d.stroke(middle,top?dark:'#fff4b8',max(1.7,width*.06));
      for(let i=0;i<8;i++){
        const j=round(n*(.26+i*.073)),start=upper[j],end=lower[j];
        const angle=atan2(end[1]-start[1],end[0]-start[0]);
        const p=blend(start,end,.11),q=blend(start,end,.48);
        d.stroke([p,q],dark,max(2,width*.16));
        patch(blend(start,end,.65),width*.05,width*.09,gold,angle);
        if(top)d.stroke([blend(start,end,.57),blend(start,end,.91)],dark,max(2,width*.16));
      }
      const j=round(n*.1),r=width*profile(.1,m)*.27;
      eye(blend(upper[j],lower[j],top?.16:.34),r);
      if(top)eye(blend(upper[j],lower[j],.84),r);
      if(detail){
        const q=round(n*.218);
        d.stroke(arc(blend(upper[q],lower[q],.11),blend(upper[q],lower[q],.88),add(center[q],-width*.6,2)),ink,2);
        d.stroke([add(point(.018),0,3),add(point(.095),0,6)],ink,1.6);
      }
    }
    if(d.bones)trace(center.filter((p,i)=>i%8===0));
  }
  const shapeRatios=[[.74,.61],[1.13,.32],[.36,1.14],[.27,.26]];
  N.labs.fishShape=(d,s,[m,length,thickness],t)=>{
    const {line,tag,word,ink,teal,light,patch,body,axis,trace,cream,dark}=d;
    const dims=shapeRatios[m].map(q=>thickness*q);
    for(const [top,y] of [143,301].entries()){
      const x=75,l=length,depth=dims[top];
      const center=ramp(64,u=>[x+l*(1-u),y]);
      const root=center.at(-1);
      if(!top)fan(d,root,tail(3,root,32,41,.08*sin(tau*t)));
      else d.limb(root,add(root,-37,-5+5*sin(tau*t)),4,1,d.ember);
      flank(d,center,depth,m,top,top===0);
      if(d.bones)line([[x+.57*l,y-depth],[x+.57*l,y+depth]],d.gold,2);
      word(top?'Above':'Side',43,y+8+depth,16,ink,650);
    }
    const p=[592,216];
    body(p,dims[1],dims[0],d.teal);
    if(!d.black){
      patch(add(p,0,dims[0]*.1),dims[1]*.83,dims[0]*.85,d.sea);
      patch(add(p,0,dims[0]*.29),dims[1]*.65,dims[0]*.61,cream);
      if(d.bones){
        trace([add(p,-dims[1],0),add(p,dims[1],0)]);
        trace([add(p,0,-dims[0]),add(p,0,dims[0])]);
      }
    }
    tag([592,97],'Cross section');
    return ['Front view  ·  height to width',(dims[0]/dims[1]).toFixed(2)+' to 1'];
  };
  N.labs.tailShape=(d,s,[m,span,reach],t)=>{
    const p=[271,224],edge=tail(m,p,span/2,reach,.035*sin(tau*t*2));
    fan(d,p,edge,fin,18);
    flank(d,ramp(64,u=>add(p,(1-u)*379,0)),66);
    if(!d.black){
      d.axis(edge[0],edge.at(-1));
      d.axis(edge[27],p);
      d.tag([531,105],'Tail root',d.dark);
      d.axis([482,111],add(p,16,-14));
    }
    return ['Fin span  '+span+' px','Middle ray  '+round(hypot(edge[27][0]-p[0],edge[27][1]-p[1]))+' px'];
  };
  N.labs.tailAxis=(d,s,[m,height,reach],t)=>{
    const b=[295,218+4*cos(tau*t)],up=add(b,-reach,-height),down=add(b,-reach*.79,height*.72);
    if(m===0){
      fan(d,b,arc(up,down,add(b,-reach*.07,0)),fin,19,false);
      d.tube(arc(add(b,4,0),up,add(b,-reach*.57,-height*.25)),u=>14*(1-u)+.7,d.teal);
    }else if(m===1)fan(d,b,tail(3,b,height,reach),fin,21,false);
    else{
      const path=ramp(36,u=>add(b,-reach*u,0));
      d.tube(path,u=>height*(.13+.5*sin(u*PI))*(1-u*.77),fin);
      if(!d.black)for(let i=0;i<35;i+=2){
        const a=i/36,dist=height*(.13+.5*sin(a*PI))*(1-a*.77);
        for(let side of [-.9,.9])d.line([path[i],add(path[i],-5,dist*side)],d.brick,1.3);
      }
    }
    flank(d,ramp(64,u=>add(b,362*(1-u),0)),59);
    const boneEnd=[add(b,-reach,-height),add(b,-reach*.24,-height*.21),add(b,-reach*.97,0)][m];
    d.trace([add(b,185,0),b,...arc(b,boneEnd,add(b,m===0?-reach*.65:-reach*.15,m===0?-height*.24:0),4).slice(1)]);
    return [['Upper lobe carries the axis','Axis ends near the base','Axis continues centrally'][m],'Side view'];
  };
  N.labs.mouth=(d,s,[m,snout,opening],t)=>{
    const {teal,ink,sea,body,limb,patch,trace,poly,cream,eye,brick,axis,tag,line}=d;
    const root=[400,224],phi=[0,-.8,.8][m],gap=(.85+.15*cos(t*tau*2))*opening*rad/2;
    const upper=move(root,snout,phi-gap),lower=move(root,snout,phi+gap);
    const center=move(root,snout,phi);
    body([243,225],177,126,teal);
    const point=[363,143],chin=[353,308];
    poly(arc(point,upper,add(center,-33,-65)).concat([root,lower],arc(lower,chin,add(center,-38,65))),sea);
    body([337,225],78,98,sea,null,0);
    d.stroke(arc([258,144],[257,306],[189,230]),ink,2.5);
    for(let i=0;i<5;i++)patch([126+i*17,228+29*sin(i)],5,5,d.gold);
    limb(root,lower,14,9,cream);limb(root,upper,12,8,d.gold);
    eye([356,169],19);
    trace([upper,root,lower]);
    if(!d.black){
      d.arrow(move(center,16,phi),move(center,48,phi),d.brick,3);
      for(let i=0;i<3;i++)d.body(add(move(center,59,phi),13*(i-1),8*(i%2)),5,5,d.ember);
    }
    return [['Opening faces forward','Opening points up','Opening points down'][m],'Jaw spread  '+round(2*gap/rad)+'°'];
  };
  // Each swimmer uses the same dimensions. The modes vary in how far
  // bending extends along the body. They are illustrative ends of a continuum.
  function swim(m,phase,bend,waves){
    const start=[0,.29,.55,.72,.92][m],axis=[[615,226]],count=64;
    for(let i=0;i<count;i++){
      const u=(i+.5)/count;
      const envelope=max(0,(u-start)/(1-start));
      let angle=bend*rad*envelope**.74*sin(tau*(phase-waves*u));
      if(m===4)angle=u<start?0:bend*rad*sin(tau*phase);
      axis.push(move(axis.at(-1),7,PI+angle));
    }
    return axis;
  }
  N.swim=swim;
  N.labs.wave=(d,s,[m,bend,cycles],t)=>{
    const phase=t*cycles,axis=swim(m,phase,bend,1.24);
    const root=axis.at(-1);
    const tangent=atan2(root[1]-axis[61][1],root[0]-axis[61][0]);
    if(!d.black)for(const offset of [.17,.34,.51]){
      const old=swim(m,phase-offset,bend,1.24);
      d.line(old,'#20565b50',3);
    }
    for(const sign of [-1,1]){
      const anchor=axis[16],target=add(anchor,-65,sign*62);
      d.poly(arc(anchor,target,add(anchor,-38,sign*61)).concat([axis[23]]),fin);
    }
    d.limb(root,move(root,70,m===4?PI+bend*rad*sin(tau*phase):tangent),10,3,fin);
    flank(d,axis,29,0,true,false);
    return ['Viewed from above  ·  fixed link lengths',cycles+' beats in 4 s'];
  };
  function ribbon(d,x,y,side,cycles,depth,phase){
    // Each ray tilts into and away from the screen. Foreshortening and a small
    // oblique offset make the traveling wave visible without changing ray length.
    const tip=[],root=[];
    for(let i=0;i<=42;i++){
      const u=i/42,a=sin(tau*(phase-cycles*u)),len=depth*(.33+.67*sin(u*PI));
      const p=[x-u*253,y+side*35];
      root.push(p);tip.push(add(p,a*len*.26,side*len*sqrt(1-.8*a*a)+len*a*.22));
    }
    d.poly(root.concat([...tip].reverse()),fin);
    for(let i=0;i<tip.length;i+=2)d.stroke([root[i],tip[i]],i%4?d.brick:d.cream,2);
    if(d.bones)d.trace(tip.filter((a,i)=>i%3===0),false);
  }
  N.labs.ribbon=(d,s,[m,waves,depth],t)=>{
    if(m!==1)ribbon(d,489,220,-1,waves,depth,4*t);
    if(m!==0)ribbon(d,489,220,1,waves,depth,4*t);
    fan(d,[143,220],tail(0,[143,220],36,51));
    d.body([327,220],185,48,d.teal);
    d.body([500,220],104,48,d.sea);
    d.patch([430,220],95,47,d.sea);
    d.stroke(arc([462,186],[460,250],[427,222]),d.dark,3);
    d.stroke([[542,227],[600,226]],d.ink,2.5);
    d.eye([537,203],10);
    for(let i=0;i<16;i++)d.patch([185+16*i,220+4*sin(i)],4.6,4.6,d.gold);
    d.trace([[143,220],[500,220]]);
    return [['Dorsal wave','Anal wave','Two fin waves'][m],waves+' waves along the fin'];
  };
  // A simplified folded surface. q measures chord from leading to trailing edge.
  function rayPoint(f,side,u,q){
    const {span,stroke,m,phase}=f;
    const x=span*side*u;
    const length=mix(220,6,u**1.55);
    const y=197+(q-.5)*length+u*u*36;
    const lag=m===0?1.25:.19;
    const turn=sin(tau*(phase-.5*lag-(q-.5)*lag*min(1,(1-u)*6)-.18*u));
    const z=stroke*turn*u**1.3;
    return [360+x+side*z*.55,y*.78+49-z*(m===0?.1:.64)];
  }
  N.rayPoint=rayPoint;
  N.labs.ray=(d,s,[m,span,stroke],t)=>{
    const f={m,span:span/2,stroke,phase:3*t};
    const tail=arc([360,272],[360+18*sin(t*tau),376],[370,343]);
    d.tube(tail,u=>12*(1-u)+1,d.teal);
    for(const sign of [-1,1]){
      const mesh=ramp(17,u=>ramp(22,q=>rayPoint(f,sign,u,q)));
      for(let i=0;i<17;i++)d.poly(mesh[i].concat([...mesh[i+1]].reverse()),i%2?'#206569':'#215f69',d.dark,.6);
      if(!d.black)for(let i=3;i<15;i+=3)for(let j=2;j<19;j+=4)d.patch(mesh[i][j],3.7,3.2,d.light);
      if(d.bones)for(const idx of [4,13]){
        d.trace(mesh[idx].filter((p,i)=>i%4===0),false);
      }
    }
    d.body([360,196],52,89,d.teal,null,0);
    for(let sign of [-1,1])d.eye([360+sign*31,145],8);
    d.trace([[360,113],[360,272]]);
    if(!d.black){
      const graph=ramp(42,q=>[51+217*q,346-26*stroke/68*sin(tau*(f.phase-q*(m===0?1.25:.19)-.18*.76))]);
      d.axis([51,346],[268,346]);d.line(graph,d.dark,4);
      d.word('Fin height',51,309,14,d.ink,630);
      d.word('Front',51,381,14,d.ink,630);
      d.word('Rear',268,381,14,d.ink,630,'right');
    }
    return [['Many bends along the margin','Wings rise and fall together'][m],'Half span  '+span/2+' px'];
  };
})();
