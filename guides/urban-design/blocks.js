// Dimetric drawing of a 100 × 64 m development site. These blocks are simple
// prisms. A multi-storey tower can sit on top of a podium without double-counting
// their overlapping footprints.
(() => {
  'use strict';
  const town=window.guide.city,{n,dec}=town;
  const plot=6400;
  const mass=(x,y,w,h,levels,extra={})=>({x,y,w,h,levels,bottom:0,...extra});
  function count(parts){
    const floor=parts.reduce((sum,b)=>sum+b.w*b.h*b.levels,0);
    const foot=parts.reduce((sum,b)=>sum+(b.bottom?0:b.w*b.h),0);
    return {area:floor,foot,far:floor/plot,coverage:foot*100/plot};
  }
  function block(type,t,floors){
    const b=(x,y,w,h)=>mass(x,y,w,h,floors);
    if(type<2){
      const parts=[b(5,5,90,t),b(5,5+t,t,54-2*t),b(95-t,5+t,t,54-2*t)];
      if(!type)parts.push(b(5,59-t,90,t));
      else parts.push(b(5,59-t,21,t),b(74,59-t,21,t));
      return parts;
    }
    if(type===2)return [b(5,6,90,t),b(5,58-t,90,t)];
    return n(6,i=>b(7+i%3*32,7+Math.floor(i/3)*31,t+4,t));
  }
  function equalFloor(type,far){
    const f=far*plot;
    if(type===0){
      const h=f/188;
      return [mass(3,32-h/2,94,h,2)];
    }
    if(type===1){
      const h=f/672;
      return [mass(8,7,84,h,4),mass(8,57-h,84,h,4)];
    }
    if(type===2){
      const s=Math.sqrt(f/8);
      return [mass(50-s/2,32-s/2,s,s,8)];
    }
    const a=92,b=f*.4/a,w=a/2,h=b/2;
    return [mass(4,32-b/2,a,b,1),mass(50-w/2,32-h/2,w,h,6,{bottom:1,kind:2})];
  }
  function houses(type,houses,width){
    const half=houses/2,step=100/houses,w=width;
    switch(type){
      case 0:return n(houses,i=>mass(step*(i+.5)-w/2,36,w,16,2));
      case 1:return n(half,i=>mass(2*step*(i+.5)-w,36,2*w,16,2,{doors:2}));
      case 2:return [mass((100-w*houses)/2,36,w*houses,16,2,{doors:houses})];
      case 3:return n(half,i=>mass(2*step*(i+.5)-w,36,2*w,16,2,{split:true}));
      default:return n(houses,i=>mass((i%half+.5)*step*2-w/2,i<half?6:42,w,16,2,{backDoor:i>=half}));
    }
  }
  function facade(type,setback,gap){
    const extra=[0,5,12,4,0];
    return n(5,i=>{
      const dy=type===1?i%2*8:type===2?extra[i]:type===3?(i===2?17:0):0;
      return mass(i*20+gap/2,64-setback-23-dy,20-gap,23,3,{kind:i%2});
    });
  }
  const uses=['Shops','Homes','Work'];
  function mixUse(mode,floors,hour){
    const plan=n(6,i=>n(floors,z=>mode===0?Math.floor(i/2):mode===1?i%3:Math.floor(3*z/floors)));
    const use=(block,z)=>plan[block][z];
    const occupied=u=>u===0?hour>=9&&hour<21:u===1?hour<9||hour>=18:hour>=8&&hour<18;
    const active=plan.filter(p=>occupied(p[0])).length;
    return {plan,use,occupied,active};
  }
  function townView(d,floorHeight=3.1){
    const {box,poly,line,ink,road,grass,walk,white,pine,tree,leaf,shadow,cream,slate}=d;
    const P=(x,y,z=0)=>[249+x*3.91-y*2.56,170+x*.98+y*1.52-z*4.25];
    const plate=(x,y,w,h,z,f,s=f,stroke=1)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)],f,s,stroke);
    const loop=(x,y,w,h,f)=>plate(x,y,w,h,0,f);
    function scene(){
      box(14,52,692,342,'#ebe1c9');
      loop(-35,-35,170,134,'#dcd6c1');
      loop(-18,-18,136,100,road);loop(-6,-6,112,76,walk);
      for(let x=-12;x<112;x+=7)for(const y of [-12,76])line([P(x,y),P(x+3,y)],cream,1.3);
      for(let y=-6;y<70;y+=7)for(const x of [-12,112])line([P(x,y),P(x,y+3)],cream,1.3);
      loop(0,0,100,64,grass);
      for(const x of [3,89])for(const y of [-16,71])for(let i=0;i<5;i++)loop(x+1.55*i,y,.8,9,cream);
      for(const x of [1,97])for(let i=0;i<5;i++)line([P(x+i*.65,65),P(x+i*.65,68)],'#c0b9a2',1);
      // The muted off-site pieces frame the streets without hiding the site.
      for(let i=0;i<7;i++){
        loop(i*16-4,-35,12,14,'#b8b4a1');
        loop(i*16-8,86,13,16,'#b8b4a1');
      }
    }
    function plant(x,y,size=1){
      const [a,b]=P(x,y);
      d.oval(a+4,b+1,8*size,4*size,shadow);
      line([[a,b],[a,b-12*size]],d.dim,2.4*size);
      d.oval(a,b-14*size,7*size,9*size,pine);
      d.oval(a-1*size,b-16*size,6*size,8*size,tree);
      d.dot(a-2*size,b-19*size,4.5*size,leaf);
    }
    const skins=[
      ['#f3c894','#c77c59','#98513c'],
      ['#f8e6bc','#d5aa80','#af7c5e'],
      ['#cee1d6','#609897','#397376'],
      ['#e7e2d4','#a6998b','#86796e']
    ];
    function building(b){
      const {x,y,w,h,levels,bottom=0,kind=0,doors=1,split=false,use=null}=b;
      for(const side of [1,0]){
        const face=(u,z)=>side?P(x+w,y+u,z):P(x+u,y+h,z);
        const length=side?h:w,windows=Math.max(1,Math.floor(length/4.2));
        for(let l=0;l<levels;l++){
          const Z=(bottom+l)*floorHeight,top=Z+floorHeight;
          const style=use?use(l):{skin:kind,active:false};
          const skin=skins[style.skin],surface=skin[side+1];
          poly([face(0,Z),face(length,Z),face(length,top),face(0,top)],surface,'#664d44',.58);
          const light=style.active?'#ffeb89':side?'#254752':'#345968';
          for(let j=0;j<windows;j++){
            const start=(j+.21)*length/windows,end=(j+.77)*length/windows;
            const lo=Z+floorHeight*.27,hi=Z+floorHeight*.77;
            poly([face(start,lo),face(end,lo),face(end,hi),face(start,hi)],light,light,.4);
            line([face(start,lo),face(end,lo)],skin[0],.85);
          }
          if(!side&&l===0&&!bottom&&!b.backDoor)for(let i=0;i<doors;i++){
            const center=(i+.5)*length/doors,a=center-1,b=center+1;
            poly([face(a,0),face(b,0),face(b,2.4),face(a,2.4)],ink,cream,1);
          }
          if(split&&l===0)line([face(0,top),face(length,top)],cream,2.5);
        }
        if(!side&&doors>1)for(let j=1;j<doors;j++)
          line([face(length*j/doors,bottom*floorHeight),face(length*j/doors,(bottom+levels)*floorHeight)],cream,1.7);
      }
      const top=floorHeight*(levels+bottom),skin=skins[use?use(levels-1).skin:kind];
      plate(x,y,w,h,top,skin[0],'#70493b',1.25);
      plate(x+.75,y+.75,w-1.5,h-1.5,top,skin[0],white,.82);
      if(w>12&&h>8&&doors===1)plate(x+2,y+2,Math.min(w-4,5),2,top,skin[1],'#785044',.65);
      for(let j=1;j<doors;j++)line([P(x+j*w/doors,y,top),P(x+j*w/doors,y+h,top)],skin[1],1.6);
    }
    function masses(list,showPaths=false){
      for(const b of list){
        if(b.bottom)continue;
        loop(b.x+1.5,b.y+1.3,b.w,b.h,shadow);
        if(showPaths)for(let i=0;i<(b.doors||1);i++){
          const mid=b.x+(i+.5)*b.w/(b.doors||1);
          const a=b.y+b.h;
          if(b.backDoor)loop(mid-1,36,2,b.y-36,walk);
          else loop(mid-1,a,2,Math.max(0,(a<30?28:64)-a),walk);
        }
      }
      for(const b of list)building(b);
    }
    function close(){
      for(let x=6;x<100;x+=12)plant(x,67,.85);
      for(let y=4;y<62;y+=12)plant(102,y,.78);
    }
    scene();return {P,loop,plate,masses,plant,close};
  }
  function massing(d,[mode,thick,floors]){
    const s=townView(d),parts=block(mode,thick,floors),{coverage,far}=count(parts);
    for(let i=0;i<6;i++)s.plant(28+i*8,32);
    if(mode===1)s.loop(43,36,14,28,d.walk);
    s.masses(parts);s.close();d.badge(96,83,floors+' floors');
    return ['Site coverage   '+dec(coverage)+'%','Floor area ratio   '+dec(far,2)];
  }
  function envelope(d,[mode,f,dm]){
    const s=townView(d,dm),parts=equalFloor(mode,f);
    s.masses(parts);s.close();
    const {coverage,area}=count(parts),levels=Math.max(...parts.map(p=>p.bottom+p.levels));
    d.badge(108,83,dec(levels*dm)+' m tall');
    return ['Floor area   '+Math.round(area).toLocaleString('en-US')+' m²','Site coverage   '+dec(coverage)+'%'];
  }
  function homes(d,[mode,qty,w]){
    const s=townView(d),parts=houses(mode,qty,w);
    if(mode===4){s.loop(2,28,91,8,d.walk);s.loop(2,34,2,30,d.walk)}
    else for(let i=1;i<parts.length;i++){
      const gap=(parts[i-1].x+parts[i-1].w+parts[i].x)/2;
      s.loop(gap,0,.4,64,d.pine);
    }
    s.masses(parts,true);s.close();
    d.badge(110,83,parts.length+' '+(parts.length===1?'building':'buildings'));
    return [qty+' homes   ·   '+count(parts).area+' m² built','Site   0.64 ha'];
  }
  function placement(d,[mode,setback,gap]){
    const s=townView(d),parts=facade(mode,setback,gap);
    s.masses(parts,true);
    d.dash([s.P(0,64-setback),s.P(100,64-setback)],d.slate,2,[7,4]);
    s.close();const face=parts.reduce((sum,b)=>sum+(Math.abs(b.y+b.h-(64-setback))<1e-5?b.w:0),0);
    d.badge(117,83,'Guide line in ink');
    return [face+' m on line   ·   100 m street edge','Setback line   '+setback+' m'];
  }
  function program(d,[mode,floors,hour]){
    const s=townView(d),m=mixUse(mode,floors,hour);
    const parts=n(6,i=>mass(5+(i%3)*32,4+Math.floor(i/3)*31,26,22,floors,{
      use:l=>({skin:m.use(i,l),active:m.occupied(m.use(i,l))})
    }));
    s.loop(0,28,100,5,d.walk);s.masses(parts);s.close();
    for(let i=0;i<3;i++)d.badge(89+i*107,83,uses[i],['#984939','#876343','#346969'][i],d.white,94);
    d.badge(625,83,'Lit = in use',d.ink);
    return ['At '+String(hour).padStart(2,'0')+':00   ·   Assumed use',m.active+' of 6 active ground floors'];
  }
  town.form={count,mass,block,equalFloor,houses,facade,mixUse,townView};
  town.formView={massing,envelope,homes,placement,program};
})();
