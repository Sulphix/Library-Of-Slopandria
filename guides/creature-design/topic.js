// Natural history studies. All characters, rigs, colors and timings are original.
// Artwork and search metadata share the same fields. No DOM needed to index.
(() => {
  'use strict';
  function setup(state){
    if(state.before)return;
    const label=document.createElement('span');
    label.className='creature-readout';
    state.tools.append(label);
    state.describe=text=>{if(label.textContent!==text)label.textContent=text};
  }
  window.atlas({
    title:'Creature design & locomotion',animated:true,chapters:[],setup,
    description:'Build imaginary animals from real movement and anatomy. Switch from color to landmarks or silhouette and step through a movement.',
    scope:'All creatures are original illustrations. The sources explain real anatomy and behavior. The positions, timing, colors and proportions are teaching choices. The rigs show geometry and contact, without predicting speed, force or fitness.',
    paint(kit,item,v,time,state){
      const mode=v.at(-1),d=painter(kit,mode),frame=Math.floor(time*24+.0001)%96;
      const lab=g.nature.labs[item.kind];
      kit.head(item.title,item.viewLabel);
      d.backdrop(item.place);
      const note=lab(d,item,v,frame/96);
      kit.foot(...note);
      state.describe?.(note.join('   ·   '));
    }
  });
  const g=window.guide;
  g.timeline=()=>({length:4,step:1/24,label:n=>'Frame '+n+' · '+(n/24).toFixed(2)+' s'});
  g.openPausedAt=item=>(item.startFrame??11)/24;
  const {PI,abs,sqrt,sin,cos,atan2,hypot,min,max,floor,round}=Math;
  const tau=PI*2,rad=PI/180,unit=x=>x-floor(x),clamp=(x,a=0,b=1)=>max(a,min(x,b));
  const mix=(a,b,u)=>a+(b-a)*u;
  const add=([x,y],a,b)=>[x+a,y+b];
  const move=([x,y],len,ang)=>[x+len*cos(ang),y+len*sin(ang)];
  const blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  const along=(a,b,u,offset=0)=>{
    const p=blend(a,b,u);
    return move(p,offset,atan2(b[1]-a[1],b[0]-a[0])+PI/2);
  };
  const arc=(a,b,apex,n=22)=>{
    const pts=[];
    for(let i=0;i<=n;i++){const u=i/n;pts.push(blend(blend(a,apex,u),blend(apex,b,u),u))}
    return pts;
  };
  const ramp=(num,f)=>Array.from({length:num+1},(_,i)=>f(i/num,i));
  // Offset a centerline in its local normal direction to produce skin or fur.
  function edges(path,radius){
    const l=[],r=[],n=path.length-1;
    for(let i=0;i<=n;i++){
      const a=path[max(0,i-1)],b=path[min(n,i+1)],p=path[i];
      const angle=atan2(b[1]-a[1],b[0]-a[0])+PI/2;
      const w=typeof radius==='number'?radius:radius(i/n,i);
      l.push(move(p,w,angle));r.push(move(p,-w,angle));
    }
    return [l,r];
  }
  // Two-link inverse kinematics. Branch chooses knee or elbow bend.
  function joint(a,b,l,r,branch){
    const D=hypot(a[0]-b[0],a[1]-b[1]);
    const d=clamp(D,abs(l-r)+.0001,l+r-.0001),x=(l*l+d*d-r*r)/(2*d);
    const y=sqrt(max(0,l*l-x*x))*branch;
    return along(a,b,x/(D||1),y);
  }
  const C={ink:'#162f38',dark:'#164951',teal:'#127674',sea:'#63b2a1',
    light:'#bcdfbe',cream:'#fff0c8',gold:'#f5b750',ember:'#ca542d',brick:'#913729',plum:'#623957'};
  function painter(kit,view){
    const {c,box,oval,line,word,gradient}=kit;
    const black=view===2,bones=view===1,color=fill=>black?C.ink:fill;
    const body=(p,a,b,f,s=C.ink,w=1.5,ang=0)=>oval(p[0],p[1],a,b,color(f),black?C.ink:s,w,ang);
    const patch=(p,a,b,f,ang=0)=>{if(!black)oval(p[0],p[1],a,b,f,null,0,ang)};
    const stroke=(pts,s=C.ink,w=2)=>line(pts,color(s),w);
    const poly=(pts,f,s=C.ink,w=1.6)=>line([...pts,pts[0]],black?C.ink:s,w,color(f));
    function tube(pts,r,f,s=C.ink,w=1.5){
      const [l,h]=edges(pts,r);poly(l.concat([...h].reverse()),f,s,w);return [l,h];
    }
    function limb(a,b,r,s,f){
      const p=atan2(b[1]-a[1],b[0]-a[0]);
      const points=ramp(9,t=>move(a,r,p+PI*(.5+t))).concat(ramp(9,t=>move(b,s,p+PI*(t-.5))));
      poly(points,f);
    }
    function trace(pts,joints=true){
      if(!bones)return;
      line(pts,C.ink,6);line(pts,'#ffec92',3);
      if(joints)for(const p of pts){oval(...p,5,5,'#ffec92',C.ink,1.8);oval(...p,1.7,1.7,C.ink)}
    }
    function axis(a,b,col='#52645b',width=1.5){
      c.save();c.setLineDash([6,5]);line([a,b],col,width);c.restore();
    }
    function eye(p,r=8,left=false){
      if(black)return;
      oval(...p,r*1.35,r*1.26,C.gold,C.ink,1.6);
      oval(p[0]+r*.25*(left?-1:1),p[1],r*.84,r,C.ink);
      oval(p[0]-r*.1,p[1]-r*.4,r*.28,r*.28,'white');
    }
    function arrow(a,b,col=C.ember,w=2){
      line([a,b],col,w);
      const dir=atan2(a[1]-b[1],a[0]-b[0]);
      line([move(b,8,dir-.6),b,move(b,8,dir+.6)],col,w);
    }
    function tag(p,str,col=C.ink,sz=15){
      const x=p[0],y=p[1],w=str.length*sz*.55+24;
      box(x-w/2,y-14,w,26,col,13);
      word(str,x,y+5,sz,'#fff9e2',640,'center',w-10);
    }
    function backdrop(place){
      const sea=place==='water',sky=place==='sky',land=place==='land',ground=place==='grove';
      const palette=black?['#faf6e9','#efe7ce']:sea?['#daeee4','#75b5b8']:sky?['#c5e1e2','#f8dfaf']:ground?['#ebeacb','#accab6']:['#f5e6bf','#e3d8b8'];
      c.save();box(16,54,688,338,gradient(0,51,0,390,...palette),15);c.clip();
      if(!black){
        if(sea){
          for(let i=0;i<5;i++)line([[60+i*124,45],[117+i*124,45],[i*124-60,398],[i*124-170,398]],null,1,'#ffffff25');
          for(let i=0;i<28;i++)oval(32+(i*29)%664,88+(i*77)%290,1+i%3,1+i%3,null,'#ffffff7d',1.2);
        }else if(sky||land||ground){
          oval(114,125,49,49,'#fff4cf');
          for(let i=0;i<3;i++){
            const hill=ramp(75,u=>[16+690*u,(land?246:320)+i*27-19*sin(tau*(1.3*u+i*.5))-15*cos(tau*(u*2.7+i*.75))]);
            line([[7,405],...hill,[720,405]],null,0,['#d2d3ab','#b6c59c','#8dab93'][i]);
          }
        }else{
          for(let i=41;i<704;i+=32)for(let y=70;y<390;y+=32)oval(i,y,1,1,'#816c4436');
        }
      }
      c.restore();
    }
    function floorAt(y,x=360,w=220,drift=0){
      box(16,y,688,19,black?'#ddd7be':'#778e72');
      line([[16,y],[704,y]],C.dark,1.8);
      for(let i=0;i<18;i++)line([[24+i*36+unit(drift/36)*36,y+10],[36+i*36+unit(drift/36)*36,y+10]],'#fcf1d8',2);
      oval(x,y+3,w,6,'#153e3445');
    }
    return {...kit,...C,body,patch,stroke,poly,tube,limb,trace,axis,eye,arrow,tag,backdrop,floorAt,bones,black};
  }
  function study(kind,group,question,selector,fields,refs,heading,evidence,experiment,rows,options={}){
    const controls=fields.map(([name,range,value,unit='',hint=''])=>[name,range,unit,hint].join('/'));
    const defaults=fields.map(f=>f[2]);
    controls.push(options.highlight?'View/Color,Landmarks//Show attachment points over the colored study.':'View/Color,Landmarks,Silhouette//Inspect construction in gold or read the outside edge.');
    defaults.push(options.view??0);
    const links=refs.split(' ').map(key=>{
      const source=g.nature.sources[key];
      if(!source)throw Error('Unknown reference '+key);
      return source;
    });
    const lessons=g.series({group,question,selector,controls,defaults,links,heading,evidence,experiment,
      rows:rows.map(([id,name,why,limit,watch,apply,verify,tags])=>[id,name,why,limit,watch,apply,tags]),
      choices:options.choices,start:options.start});
    lessons.forEach((item,i)=>Object.assign(item,{kind,viewLabel:options.label||group,place:options.place||'paper',
      verify:rows[i][6],startFrame:options.frame??11}));
    return lessons;
  }
  g.nature={C,study,labs:{},sources:{},tau,rad,unit,clamp,mix,add,move,blend,along,arc,ramp,edges,joint,painter};
})();
