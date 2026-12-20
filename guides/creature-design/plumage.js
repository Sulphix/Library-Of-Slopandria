(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint,vane}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  N.labs.bill=(d,s,[m,length,gap],t)=>{
    const {ink,dark,teal,sea,gold,ember,cream,brick,light,patch,body,stroke,line,trace,poly,limb,tag}=d;
    const base=[358,226],len=length*[.64,.77,1.22,1.18,1.16][m],width=[57,43,9,29,25][m],q=gap*rad*(.65+.35*sin(tau*t));
    const end=add(base,len,-3);
    const lower=move(base,len*(m===1?.79:.97),q);
    body([233,295],127,79,teal);
    body([227,209],146,119,dark);
    patch([258,245],98,74,cream,.07);
    patch([163,173],58,34,teal,-.35);
    for(let i=0;i<5;i++){
      const p=[173+i*14,266+i*7];
      patch(p,4,11,d.gold,-.8);
    }
    poly([[293,195],[360,208],[358,243],[291,235]],dark,dark,1);
    d.eye([284,180],23);
    d.stroke([[245,150],[295,142],[325,153]],gold,4);
    const b0=add(base,-11,width*.73);
    const tip=m===1?add(end,0,34):end;
    const curve=m===1?arc(add(base,-8,-width),tip,add(end,9,-width-26)):arc(add(base,-8,-width),tip,along(base,end,.54,m===4?-23:-width*.7));
    const inner=m===1?arc(tip,base,add(end,-22,-19)):arc(tip,base,along(base,end,.5,m===4?8:0));
    const jaw=arc(b0,lower,along(base,lower,.6,width*.55));
    poly([base,...jaw,lower],ember);
    if(m===4){
      for(let i=0;i<13;i++){
        const p=blend(base,lower,.23+.051*i);
        d.stroke([p,move(p,8,-1.7)],brick,2);
      }
    }
    poly([...curve,...inner],gold);
    if(m===1)poly([curve[16],tip,inner[6],curve[16]],ink);
    patch(add(base,len*.14,-width*.43),min(8,len*.08),min(4,width*.15),ink);
    trace([lower,base,end]);
    const tipWidth=[21,16,5,12,31][m];
    // Top outline translates profile length to a second, smaller projection.
    if(!d.black){
      const o=[443,95],w=tipWidth*.7;
      const shape=[o,...arc(add(o,0,-w),add(o,len*.73,0),add(o,len*.68,m===4?-w*1.35:-w*.68)),
        ...arc(add(o,len*.73,0),add(o,0,w),add(o,len*.68,m===4?w*1.35:w*.68))];
      poly(shape,gold);d.word('Above',430,100,15,ink,610,'right');
    }
    return [['Deep seed cone','Upper hook','Slender probe','Straight pointed bill','Broad strainer'][m],'Opening  '+round(q/rad)+'°'];
  };
  // Angles relative to the front of a right foot. Indices always refer to
  // digits I, II, III and IV, even when two compare views share a silhouette.
  function toes(m,length,spread,web=false,t=0){
    const origin=[360,234],w=spread*rad*(.94+.06*cos(t*tau));
    const offsets=web&&m===2?[-1.88*w,-.64*w,.18*w,1.15*w]:
      [[PI+.64*w,-w,0,w],[PI+.77*w,-.59*w,.59*w,PI-.77*w],
       [PI+.77*w,PI-.77*w,-.59*w,.59*w],[-1.32*w,-.48*w,.35*w,1.29*w]][web?0:m];
    return offsets.map((a,i)=>{
      const start=move(origin,10,a-PI/2);
      const l=length*[.67,.88,1,.85][i];
      const tip=move(start,l,a-PI/2);
      return {a:a-PI/2,start,tip,pad:blend(start,tip,.78),mid:blend(start,tip,.45)};
    });
  }
  N.toes=toes;
  function showFeet(d,s,[m,length,spread],t){
    const web=s.kind==='webbing',set=toes(m,length,spread,web,t);
    const {ink,dark,teal,light,gold,brick,cream,patch,body,limb,line,trace,stroke,poly,tag}=d;
    const center=[360,234];
    if(web&&m!==3){
      const depth=m===0?.34:.9;
      for(let i=m===2?0:1;i<3;i++){
        const a=blend(set[i].start,set[i].tip,depth),b=blend(set[i+1].start,set[i+1].tip,depth);
        poly([center,...arc(a,b,blend(blend(a,b,.5),center,.36))],d.sea);
      }
    }
    for(let i=0;i<4;i++){
      const {tip,mid,start,a,pad}=set[i];
      if(web&&m===3&&i!==0){
        for(const z of [.35,.58,.82]){
          const p=blend(start,tip,z);
          body(p,length*.138,17,d.sea,ink,1.3,a);
        }
      }
      limb(start,mid,10,8,gold);
      limb(mid,tip,8,6,d.ember);
      patch(mid,7.5,7.5,gold);
      const nail=move(tip,13,a+.19);
      poly([move(tip,5,a-PI/2),nail,move(tip,5,a+PI/2)],ink);
      d.trace([start,mid,tip]);
      if(!d.black){
        const p=move(tip,29,a);
        tag(p,['I','II','III','IV'][i],i===0?brick:ink,14);
      }
    }
    body(center,19,21,gold);
    d.arrow([82,145],[82,90],dark,3);
    d.word('Front',82,174,16,dark,650,'center');
    return [web?['Partial web','Three toes joined','All four joined','Separate side lobes'][m]:
      ['I behind','I and IV behind','I and II behind','All four forward'][m],
      'Right foot  ·  from above'];
  }
  N.labs.webbing=N.labs.digits=showFeet;
  function fluff(d,a,b,n,width,t,start=0,end=1){
    const {teal,sea,dark,light}=d;
    for(let j=0;j<n;j++){
      const q=mix(start,end,j/n),p=blend(a,b,q);
      for(const side of [-1,1]){
        const spread=width*(.63+.29*sin(j*3.47)+.14*sin(j*8.01+t*tau));
        const e=add(p,45+36*(1-q),spread*side);
        const strand=arc(p,e,add(p,12,side*(spread+22*sin(j*2.7+t*tau))));
        d.stroke(strand,j%2?teal:dark,2);
        if(!d.black)for(let k=4;k<=19;k+=3){
          const p=strand[k];
          d.line([p,add(p,7,side*10)],sea,1.4);
          d.line([p,add(p,6,-side*8)],j%2?teal:dark,1);
        }
      }
    }
  }
  N.labs.feather=(d,s,[m,len,w],t)=>{
    const {ink,teal,sea,dark,gold,cream,light,stroke,line,trace,patch,tube}=d;
    const fraction=[1,.91,.7,.18,.83,.88][m];
    const origin=[360-(fraction*len+(m>1?68:0))*.5,222],shaft=add(origin,len,0);
    const tip=blend(origin,shaft,fraction);
    if(m===0||m===1){
      const root=blend(origin,shaft,m===1?.38:.14);
      const a=arc(root,tip,along(root,tip,.58,-w*(m===0?.51:1)));
      const b=arc(root,tip,along(root,tip,.58,w));
      d.poly([...a,...b.slice().reverse()],teal);
      if(!d.black)for(let i=1;i<22;i++){
        const p=blend(root,tip,max(0,i/22-.11));
        line([a[i],p,b[i]],i%4?sea:light,2);
      }
      if(m===1)fluff(d,origin,shaft,15,w*.57,t,.06,.36);
    }else if(m<4){
      fluff(d,origin,tip,m===2?25:22,w*.84,t,.04,.96);
    }else if(m===4)fluff(d,origin,tip,6,w*.34,t,.91,.99);
    else fluff(d,origin,tip,5,w*.23,t,.06,.16);
    tube([origin,tip],u=>(m===5?4:6)*(1-u)+.8,gold);
    trace([origin,tip]);
    return [['Offset shaft','Fluffy base under closed vane','Long shaft and loose barbs','Short shaft and loose barbs','Tuft at the end','Nearly bare shaft'][m],
      'Shaft  '+round(tip[0]-origin[0])+' px'];
  };
})();
