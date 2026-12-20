// Close views of the original fen grazer. Paired sockets stay fixed during
// each headgear change. These adaptations are options, not taxonomic claims.
(() => {
  const N=window.guide.nature,{unit,tau,rad,mix,add,move,blend,arc,along,edges,ramp,joint,clamp}=N;
  const {sin,cos,hypot,sqrt,tan,atan2,PI,min,max,round,abs}=Math;
  const sides=[-1,1];
  function tuft(d,a,b,w,f,lining){
    const pts=arc(a,b,along(a,b,.42,10));
    d.tube(pts,u=>w*(.18+.82*sin(PI*u)**.74),f);
    if(!d.black)d.tube(pts.slice(3,19),u=>w*(.12+.46*sin(PI*u)**.75),lining,lining,.5);
  }
  function face(d,t){
    const {ink,dark,teal,sea,light,gold,cream,brick,poly,body,patch,stroke,eye}=d;
    for(const z of sides){
      const p=[360+53*z,260],q=[360+z*168,213+13*cos(tau*t+z*.44)];
      tuft(d,p,q,26,dark,gold);
    }
    const center=[360,282],chin=[360,367];
    const outline=[[356,216],[398,219],[436,237],[443,273],[434,301],[446,319],[422,313],[424,327],[407,322],[383,363],[363,373]];
    poly([...outline,...outline.slice().reverse().map(([x,y])=>[720-x,y])],teal);
    patch(center,41,58,sea);
    for(const z of sides){
      const e=[360+z*47,270];
      patch(e,26,21,dark,-z*.32);
      patch(add(e,-z*2,-4),20,11,cream,-z*.32);
      eye(e,11);
      for(let j=0;j<3;j++)patch([360+z*(39+j*11),296-j*3],3,4,gold,-z*.2);
      stroke([[360+z*14,301],[360+z*24,277],[360+z*18,252]],dark,3);
    }
    for(let i=0;i<3;i++)patch([360,242+i*20],6-i,6-i,gold,0);
    body([360,344],34,29,light);
    body([360,336],25,13,ink);
    for(const z of sides){
      patch([360+z*12,331],7,4,dark,-z*.13);
      stroke(arc([360,353],[360+z*16,354],[360+z*6,362]),ink,2);
    }
    stroke([[360,343],[360,353]],ink,2);
  }
  N.labs.headgear=(d,s,[m,height,sweep],t)=>{
    const {body,stroke,patch,poly,teal,sea,ink,light,cream,dark,gold,ember,tube,trace}=d;
    const marks=[];
    for(const z of sides){
      const base=[360+z*40,235];
      const p=(u,v)=>add(base,z*sweep*u,-v*height);
      if(m===0){
        const horn=arc(base,p(1.73,.95),p(1.17,.2));
        const [l,h]=tube(horn,u=>1+22*(1-u)**.9,dark);
        for(let i=1;i<=16;i+=2)stroke([l[i],h[i]],sea,2.4);
        marks.push(horn.slice(0,16));
      }else if(m===1){
        const beam=arc(base,p(1.01,.92),p(1.81,.59));
        tube(beam,u=>1+14*(1-u),cream);
        marks.push(beam);
        for(const [index,u,v] of [[5,.26,.61],[10,1.82,.74],[15,.7,.98]]){
          const branch=arc(beam[index],p(u,v),p(u*.9+.11,v-.07));
          tube(branch,q=>1+7.5*(1-q),cream);
          marks.push(branch);
        }
        body(p(.22,.08),19,7,gold,ink,1.4,z*.18);
      }else if(m===2){
        const shaft=arc(base,p(.68,.62),p(.49,.39));
        tube(shaft,u=>18-u*5,teal);
        marks.push(shaft);
        body(shaft.at(-1),18,17,dark);
        for(let i=-2;i<=2;i++){
          const a=add(shaft.at(-1),i*5,-8);
          stroke([a,add(a,3*i+3*z,-14+abs(i)*3)],dark,4);
        }
        for(let i=5;i<=14;i+=3)patch(shaft[i],4,4,sea);
      }else{
        const stalk=arc(base,p(.53,.87),p(.56,.51));
        const bend=arc(stalk.at(-1),p(.03,.81),p(.55,1.14));
        tube([...stalk,...bend.slice(1)],u=>1+18*(1-u**1.25),dark);
        const spur=arc(stalk[11],p(1.18,.61),p(.98,.48));
        tube(spur,u=>1+12*(1-u),dark);
        marks.push(stalk.slice(0,18));
      }
    }
    face(d,t);
    for(const pts of marks)d.trace(pts,false);
    return [['Horn  ·  keratin over bone','Antler  ·  branching bone','Ossicone  ·  skin over bone','Pronghorn  ·  fork in the sheath'][m],d.bones?'Gold shows bone':'Front study'];
  };
  N.labs.pupils=(d,s,[m,opening,pitch],t)=>{
    const {c,ink,teal,sea,dark,gold,cream,light,brick,poly,body,patch,stroke,oval,line,axis,trace,tag}=d;
    const pivot=[354,225],a=pitch*rad;
    c.save();c.translate(...pivot);c.rotate(a);
    const earAngle=-2.56+.06*cos(t*tau);
    tuft(d,[-77,-32],move([-77,-32],109,earAngle),28,dark,gold);
    const skull=arc([-131,-4],[86,-35],[-58,-175]);
    poly([...skull,[129,-5],[181,16],[189,43],[172,68],[80,69],[44,88],[-41,92],[-85,81],[-124,58]],teal);
    patch([22,43],61,35,sea,.13);
    body([161,36],39,33,light);
    body([182,23],24,13,ink,ink,1.3,.22);
    patch([180,19],9,4,dark,.24);
    stroke(arc([109,48],[169,52],[137,62]),dark,2.5);
    for(let i=0;i<4;i++)patch([68+12*i,12+9*(i%2)],4,4,gold);
    body([0,0],62,62,dark);
    body([0,0],53,53,gold,ink,1.7);
    const irisAngle=m===1?-a:0;
    for(let i=0;i<43;i++){
      const q=tau*i/43+irisAngle;
      stroke([move([0,0],33+6*cos(i*4),q),move([0,0],50,q)],i%3?d.ember:d.cream,1.3);
    }
    const small=42*opening/100,big=m===2?small:42;
    const rx=m===0?small:big,ry=m===0?big:small;
    body([0,0],rx,ry,ink,ink,1.4,irisAngle);
    patch([-17,-23],9,9,'#fffadaec');
    patch([-6,-13],3.7,3.7,cream);
    if(d.bones){
      axis([-63,0],[201,0],cream);
      const axisAngle=m===0?PI/2:irisAngle;
      trace([move([0,0],-58,axisAngle),move([0,0],58,axisAngle)],false);
    }
    c.restore();
    if(d.bones){
      axis([52,pivot[1]],[231,pivot[1]],dark);
      axis([525,pivot[1]],[650,pivot[1]],dark);
    }
    return [['Vertical slit','Level slit','Round aperture'][m],m===1?'Eye compensates by −'+pitch+'°':'Head pitch  '+pitch+'°'];
  };
  const radial=(point,r,angle)=>move(point,r,rad*(angle-90));
  function fields(m,angle,probe,t){
    const axes=m===0?[-22,22]:m===1?[-77,77]:m===2?[-68+54*sin(t*tau),68+64*cos(t*tau*2)]:[-7,7].map(a=>a+42*sin(2*tau*t));
    const visible=(dir,p)=>abs(unit((dir-p+180)/360)*360-180)<=angle/2;
    const calls=p=>axes.map(x=>+visible(x,p));
    const count=p=>calls(p).reduce((a,b)=>a+b);
    const sectors=Array.from({length:360},(_,i)=>count(i+.5));
    const shared=sectors.filter(x=>x===2).length,blind=sectors.filter(x=>x===0).length;
    return {axes,calls,sectors,shared,blind,detected:calls(probe)};
  }
  N.fields=fields;
  N.labs.visualField=(d,s,[m,angle,probe],t)=>{
    const {c,ink,gold,cream,teal,dark,sea,poly,body,patch,stroke,line,trace,tag,word}=d;
    const origin=[232,223],r=144,at=(a,h=r)=>radial(origin,h,a);
    const {axes,calls,sectors,shared,blind,detected}=fields(m,angle,probe,t);
    // Consolidate adjacent one-degree cells. The outer ring shows how many
    // eyes include the bearing. Left and right have separate fine inner bands.
    for(let i=0;i<=1;i++){
      const points=ramp(84,u=>at(axes[i]+angle*(u-.5),r-11*i));
      stroke(points,i?d.brick:teal,7);
    }
    for(let i=0;i<360;){
      const n=sectors[i],start=i;
      while(i<360&&sectors[i]===n)i++;
      const fill=['#cec19f','#9ccab0','#24787b'][n];
      line([origin,...ramp(i-start,u=>at(mix(start,i,u),r-19)),origin],fill,1,fill);
    }
    const sockets=sides.map(z=>at(z*(m===0?25:m===1?77:62),44));
    for(let i=0;i<2;i++){
      if(d.bones)for(const edge of [-.5,.5])d.axis(origin,at(axes[i]+edge*angle,r),dark);
      line([origin,at(axes[i],r-6)],i?d.brick:dark,2.8);
    }
    poly([at(-14,61),at(-72,48),at(-149,49),at(149,49),at(72,48),at(14,61)],teal);
    body(at(0,59),13,7,dark);
    for(let i=0;i<2;i++){
      const p=sockets[i];
      body(p,15,15,gold);
      body(radial(p,7,axes[i]),7,7,ink);
      d.trace([p,radial(p,17,axes[i])],false);
    }
    const q=at(probe,155);
    body(q,8,8,cream,ink,2);
    patch(q,4,4,d.ember);
    d.arrow(at(probe,146),at(probe,108),d.ember,3);
    word('Marker at '+probe+'°',429,123,18,dark,620);
    const target=['Neither eye','Left eye','Right eye','Both eyes'][detected[0]+2*detected[1]];
    word(target,429,163,31,ink,720,'left',244);
    for(let i=0;i<3;i++){
      const n=[shared,360-shared-blind,blind][i],y=214+i*42;
      d.box(429,y-15,17,17,['#24787b','#9ccab0','#cec19f'][i],4);
      word(['Both eyes','One eye','Gap'][i],459,y,18,dark,640);
      word(n+'°',656,y,19,ink,680,'right');
    }
    return ['Overhead  ·  front points up','Eye axes  '+axes.map(x=>round(x)+'°').join('   ')];
  };
})();
