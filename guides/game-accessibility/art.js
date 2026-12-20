// Original harbor illustrations. All controls are available as real DOM
// buttons below the canvas, including for actions depicted in the drawings.
(() => {
  'use strict';
  const h=window.guide.harbor;
  const navy='#102e3d',white='#fffcf2',fog='#c5e0dc',sea='#185769',shallow='#247388',
    mint='#8fe2c9',gold='#ffd77c',red='#f68258',clay='#ad462d',rope='#ae835c';
  const colors=h.colors={navy,white,fog,sea,shallow,mint,gold,red,clay,rope};
  h.reset=(k,title,label)=>{
    k.head(title,label,'#f8f2e7');
    k.box(0,55,720,350,'#f8f2e7');
  };
  h.middle=(k,t,x,y,w=640,size=18,color=navy,bold=620)=>k.word(t,x,y,size,color,bold,'center',w);
  h.badge=(k,t,x,y,w,active,fill=gold)=>{
    k.box(x,y,w,39,active?fill:navy,9,active?navy:fog,1.8);
    h.middle(k,t,x+w/2,y+26,w-16,17,active?navy:white,690);
  };
  h.complete=(k,text,ok=true)=>{
    k.box(179,156,362,97,navy,15,white,3);
    h.middle(k,ok?'RESCUE LOG':'CHECK ROUTE',360,190,312,15,ok?mint:gold,820);
    h.middle(k,text,360,227,320,24,white,720);
  };
  h.meter=(k,x,y,w,a,b,mark=0,color=mint)=>{
    const value=h.clamp(a/b,0,1);
    k.box(x,y,w,14,'#335462',7);
    if(value>0)k.box(x,y,w*value,14,color,7);
    if(mark>0)k.line([[x+w*mark/b,y-5],[x+w*mark/b,y+19]],gold,3);
  };
  h.waves=(k,x=18,y=58,w=684,b=330)=>{
    k.c.save();
    k.box(x,y,w,b,k.gradient(0,y,0,y+b,shallow,sea,'#123b4e'),15);
    k.c.clip();
    for(let i=0;i<42;i++){
      const u=x+((i*53+7)%(w-14)),v=y+(i*91+16)%(b-12);
      k.line([[u,v],[u+9+(i*11)%24,v]],i%4?'#b3e8e126':'#dff2d742',2.2);
    }
    k.c.restore();
  };
  function local(k,x,y,scale,angle,fn){
    k.c.save();k.c.translate(x,y);k.c.scale(scale,scale);k.c.rotate(angle);fn();k.c.restore();
  }
  h.lighthouse=(k,x,y,scale=1,beam=false)=>local(k,x,y,scale,0,()=>{
    const {box,oval,line,path,gradient}=k;
    oval(0,6,40,9,'#354644');
    path('M-42 6L-27-6L-10-9L14-8L28-5L42 6L22 7L4 2L-18 7Z','#474c4a');
    path('M-35-1L-16-9L20-10L29-3L13-5L-9-3Z',rope);
    path('M-20 1L-11-89H11L20 1Z',white,navy,1.5);
    path('M0-89H11L20 1L2 1Z','#d4c7b3');
    path('M-14-67H14L16-44H-16Z',clay);
    box(-6,-18,12,19,navy,3);box(-3,-74,6,9,navy,1.5);
    box(-17,-92,34,6,navy,2);
    box(-11,-111,22,18,gold,1,navy,3);
    path('M-15-111L0-123L15-111Z',red,navy,2);
    line([[0,-111],[0,-92]],navy,2);
    if(beam)path('M7-103L235-164L225-82Z',gradient(0,0,235,0,'#fff6b8b0','#fff6b800'));
  });
  h.dinghy=(k,x,y,scale=1,angle=0,color=red)=>local(k,x,y,scale,angle,()=>{
    const {oval,path,line,box}=k;
    oval(0,12,52,10,'#09283670');
    path('M-32-6L-26-26H13L25-7Z',white,navy,2);
    box(-21,-22,13,11,navy,2);
    path('M-3-22H9L16-11H-3Z',navy);
    line([[-10,-27],[-10,-38]],navy,3);
    line([[-16,-30],[-4,-30]],navy,2);
    oval(-10,-39,3,3,gold,navy,1);
    path('M-46-9L10-6L49-15L32 10L18 16L-33 14Z',color,navy,2.4);
    path('M-39 6L33 5L26 12L16 16L-33 14Z',navy);
    line([[-42,-6],[8,-3],[44,-11]],white,3);
    for(const u of [-21,15])oval(u,1,7,7,navy,white,2.4);
    line([[-68,13],[-41,13],[-29,17]],'#a1e5d7',2);
  });
  h.boat=(k,x,y,angle=0,scale=1)=>local(k,x,y,scale,angle,()=>{
    const {oval,path,box,line}=k;
    path('M-34-4L-55-12L-48-4L-67 0L-49 4L-56 12L-34 4Z','#b5dfd888');
    path('M-29-15H6Q21-14 40 0Q21 14 6 15H-29Q-35 0-29-15Z',red,navy,3);
    path('M-24-11H5Q19-10 33 0Q19 10 5 11H-24Z',white);
    box(-24,-8,15,16,navy,3);box(-4,-9,16,18,'#d7c7ad',4,navy,1.5);
    line([[9,-8],[9,8]],sea,4);
    oval(-2,0,3.8,3.8,gold,navy,1);
  });
  h.buoy=(k,x,y,scale=1,id='',color=gold)=>local(k,x,y,scale,0,()=>{
    const {oval,path,box}=k;
    oval(0,10,24,7,'#0e304d63','#7bc8d7',1.8);
    path('M-13 9L-8-13H8L13 9Z',color,navy,2);
    box(-17,5,34,7,navy,3);
    box(-10,-5,20,5,white);
    if(id!==''){
      oval(0,-15,14,14,navy,white,1.5);
      h.middle(k,id,0,-9,24,16,white,780);
    }else oval(0,-15,5,5,color,navy,2);
  });
  h.pier=(k,x,y,scale=1,angle=0)=>local(k,x,y,scale,angle,()=>{
    for(let i=0;i<8;i++){
      k.box(-31+8*i,-25,7,50,i%2?rope:'#c49c71',.8);
    }
    for(const u of [-25,25])for(const v of [-20,20])k.oval(u,v,4.7,4.7,'#563d32',gold,.8);
  });
  h.island=(k,x,y,r,lamp=false)=>local(k,x,y,r/55,0,()=>{
    k.oval(0,8,66,34,'#4e8d8e');
    k.oval(0,3,58,31,'#dfba80');
    k.path('M-52 2L-32-17L-8-21L13-32L30-22L49-12L50 9L23 22L5 13L-31 16Z','#57866b');
    for(const [u,v] of [[-32,-3],[-22,8],[30,3]]){
      k.box(u-1,v-10,3,13,navy);
      k.path('M'+(u-10)+' '+(v-7)+'l10-25l10 25Z','#214c43');
    }
    if(lamp)h.lighthouse(k,2,4,.65);
  });
  h.icon=(k,i,x,y,r,fill=gold,stroke=navy,pattern=false)=>{
    const {oval,box,path,c,line}=k;
    local(k,x,y,r/20,0,()=>{
      switch(i%6){
        case 0: oval(0,0,20,20,fill,stroke,2.2);break;
        case 1: path('M0-22L22 17H-22Z',fill,stroke,2.2);break;
        case 2: box(-18,-18,36,36,fill,4,stroke,2.2);break;
        case 3: path('M-21 0L0-21L21 0L0 21Z',fill,stroke,2.2);break;
        case 4: path('M-21-6H-6V-21H6V-6H21V6H6V21H-6V6H-21Z',fill,stroke,2.2);break;
        case 5: path('M-21 0L-10-18H10L21 0L10 18H-10Z',fill,stroke,2.2);break;
      }
      if(pattern){
        for(let j=0;j<=i;j++)line([[-6,7-4*j],[6,7-4*j]],navy,2);
      }
    });
  };
  h.harbor=(k,{ship=254,buildings=true,bird=true,offset=0,horizon=0,anchor=0}={})=>{
    const {box,c,line,oval,gradient,path}=k;
    box(18,55,684,337,'#202e32',15);c.save();c.clip();
    c.translate(offset,0);c.rotate(horizon);
    box(-220,-95,1220,680,gradient(0,46,0,266,'#f8ad74','#ffe6ab'));
    oval(515,150,50,50,'#fff4bf');
    if(bird)for(let i=0;i<4;i++){
      const x=347+i*27,y=97+i%3*12;
      path('M'+x+' '+y+'q7 -2 9 4q6 -6 15 -2',null,'#425653',2);
    }
    path('M-220 255V170L80 150L150 185L278 144L370 202L522 171L612 157L820 209L960 166V260Z','#87a499');
    path('M-220 255V210L140 201L268 184L363 228L544 218L638 183L813 212L960 182V253Z','#567f75');
    box(-220,232,1220,385,gradient(0,233,0,389,'#4a9999',sea,navy));
    for(let i=0;i<48;i++){
      const x=(i*369)%1090-180,y=235+(i*37)%201;
      line([[x,y],[x+(i*31)%82+13,y]],Math.abs(x-491)<78?'#ffe098a1':'#a2d4cd55',2.3);
    }
    if(buildings){
      for(const [x,b,color] of [[56,47,'#ffe9bd'],[108,64,'#bd5a39'],[552,57,'#fff2c4'],[624,66,'#da8852'],[759,46,'#fff5cd']]){
        box(x,232-b,b*.85,b,color);
        path('M'+(x-5)+' '+(232-b)+'l'+(5+b*.425)+' -18l'+(5+b*.425)+' 18Z',navy);
        box(x+b*.27,232-b+10,12,14,navy,1);
      }
      h.lighthouse(k,207,236,1.16,true);
    }
    h.dinghy(k,ship,315+anchor,1.23);
    h.buoy(k,650,337,1.05);h.buoy(k,107,286,.77);
    c.restore();
  };
  h.panel=(k,x=439,y=66,w=257,b=311)=>k.box(x,y,w,b,navy,13,'#c7e4dc',1.4);
  h.key=(k,label,x,y,size=52,active=false)=>{
    k.box(x,y+5,size,size,active?'#885229':'#0a1f2c',11);
    k.box(x,y,size,size,active?gold:'#f7f1df',10,navy,2);
    h.middle(k,label,x+size/2,y+size*.66,size-9,size*.46,navy,820);
  };
})();
