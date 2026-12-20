// Original fixtures shared across the guide. Drawing at sprite resolution
// keeps the editable shapes, diagnostic counts and native exports in sync.
(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,wrap,noise,pal}=p;
  const {ink,slate,surf,foam,water,deep,rust,coral,gold,sun,cream,sand,plum,moss,lime,blue,night,pink,sky}=pal;
  const {round,floor,sin,cos,PI}=Math;
  const boat=['...aa...........','...bbba.........','...b............','...bc...........','...bcc..........','...bccc.........','...bcccd........','...bcccdd.......','...bcccddd......','...bcccdddd.....','...b............','aeeeeeeeeeeeeeea','.ffffffffffffff.','..gggggggggggg..','....bbbbbbbb....'];
  function mask(rows,palette){
    const im=new Raster(Math.max(...rows.map(s=>s.length)),rows.length);
    rows.forEach((s,y)=>[...s].forEach((ch,x)=>im.put(x,y,palette[ch]||null)));
    return im;
  }
  function sail(){return mask(boat,{a:gold,b:ink,c:cream,d:sand,e:coral,f:rust,g:plum})}
  // A shell courier lives in a harbor bell. The shack, face, claws and legs
  // are separate drawings so they can be offset, mirrored and retimed.
  function shell(){
    const a=new Raster(22,18);
    a.box(3,8,16,8,water).box(4,7,9,7,surf).box(3,14,16,2,deep);
    a.box(5,9,4,5,deep).box(6,9,2,4,cream).box(6,9,2,2,sun);
    a.box(11,10,5,5,deep).box(12,9,3,5,gold).box(12,10,3,2,sun).put(14,12,cream);
    a.box(14,2,3,6,rust).box(13,2,5,2,slate).box(15,4,1,3,sand);
    for(let i=0;i<6;i++)a.box(8-i,3+i,5+2*i,1,i<3?gold:coral);
    a.box(8,3,5,1,sun).box(7,4,3,1,sun).box(5,6,3,1,gold).box(2,8,17,1,rust);
    a.line(11,4,14,7,rust).line(13,5,15,7,plum);
    a.box(8,5,3,2,ink).put(9,5,cream);
    a.box(2,14,18,1,gold).box(2,15,18,1,rust).box(3,16,16,1,slate);
    return a.border(ink);
  }
  function crab({phase=0,lift=0,reach=0,gap=3,blink=false,pose=0,face=1,bob=0,wave=0,outline=true}={}){
    const a=new Raster(42,32);
    const y=20+bob,h=20+lift*-1+bob;
    const foot=i=>round(1.3*cos(phase*PI/4+i*PI));
    const swing=i=>round(2*Math.max(0,sin(phase*PI/4+i*PI)));
    for(let i=0;i<4;i++){
      const anchor=12+5*i;
      const x=anchor+[-4,-2,2,4][i]+foot(i),yy=28-swing(i);
      a.line(anchor,y+3,x,yy-1,ink).line(anchor+1,y+3,x+1,yy-1,i%2?plum:rust);
      a.box(x-1,yy-1,3,2,i%2?rust:coral).put(x+1,yy-1,gold);
    }
    a.oval(20,y+1,11,4.6,rust).oval(20,y,11,3.8,coral);
    a.paste(shell(),9,2+bob);
    a.box(15,y,11,1,gold);
    for(const i of [-1,1]){
      const x=22+i*gap,yy=y-2+(i<0?-1:0);
      a.box(x-1,yy,3,5,coral);
      a.box(x-2,yy-2,5,5,ink).box(x-1,yy-3,3,7,ink);
      if(!blink)a.box(x-1,yy-2,3,5,cream).box(x-1,yy-1,4,3,cream).box(x,yy-1,2,3,ink).put(x,yy-1,cream);
      else a.box(x-1,yy,3,1,gold);
    }
    a.box(21,y+2,3,1,ink).put(24,y+1,ink).box(18,y+1,2,1,pink).box(26,y+1,2,1,pink);
    function claw(x0,y0,sign,outer){
      const offset=sign>0?reach:0;
      const x=x0+offset,cy=y0+(outer?wave:0);
      const ox=20+sign*7;
      a.line(ox,y+1,x-sign*2,cy+3,rust).line(ox,y+2,x-sign*2,cy+4,plum);
      const b=new Raster(10,11);
      b.oval(4,6,3.8,3.4,rust).oval(4,5,3.8,3,coral);
      b.box(1,2,3,4,coral).box(2,1,3,2,coral).box(3,1,2,1,sun);
      b.box(6,3,3,4,coral).put(6,3,gold).box(2,4,2,1,gold).put(4,6,cream);
      b.box(5,1,1,4,null);
      a.paste((sign>0?b:b.flip()).border(ink),x-5,cy-5);
    }
    claw(6+(pose===1?4:pose===2?6:0),y+1,-1,false);
    claw((pose===1?33:pose===2?30:35),h,1,true);
    const out=outline?a.border(ink):a;
    return face<0?out.flip():out;
  }
  function pine(height=20,front=true){
    const w=2*floor(height*.28)+1,x=floor(w/2),a=new Raster(w,height);
    a.box(x-1,height-7,3,7,slate).box(x-1,height-6,1,5,sand);
    for(let n=2;n>=0;n--){
      const base=floor(height*(.36+n*.209));
      for(let j=0;j<=height*.33;j++){
        const span=floor((height*.33-j)*(.44+.15*n));
        const l=front?moss:deep,d=front?deep:slate;
        a.box(x-span,base-j,span,1,l).box(x,base-j,span+1,1,d);
        if(span>1)a.box(x-span,base-j,2,1,front?lime:water);
      }
    }
    return a;
  }
  function beacon(){
    const im=new Raster(20,31);
    for(let j=8;j<29;j++){
      const d=3+floor((j-8)/7),c=floor(j/5)%2;
      im.box(9-d,j,d+1,1,c?coral:cream).box(10,j,d,1,c?rust:sand);
    }
    im.box(5,4,9,6,slate).box(6,5,7,4,gold).box(6,5,3,4,sun).box(9,5,1,4,rust);
    im.box(4,9,11,2,ink).box(4,3,11,2,rust).box(6,2,7,1,coral).box(8,1,3,1,gold);
    im.box(8,24,4,5,ink).box(8,15,2,3,deep).box(4,28,12,2,night);
    return im.border(ink);
  }
  function cove(width=96,height=48,{t=0,evening=false,island=true,waves=true}={}){
    const a=new Raster(width,height,evening?pink:sky),line=height-13;
    a.oval(round(width*.71),line-10,9,9,evening?sun:cream);
    for(let i=0;i<6;i++){
      const x=wrap(round(noise(i,1,7)*width)-floor(t/7),width+20)-10,y=4+round(noise(i,1,1)*(line-13));
      const c=evening?sand:'#c8f2d6';
      a.box(x,y,16,2,c).box(x+4,y-2,6,2,c).box(x+9,y-1,4,1,c);
    }
    for(let i=0;i<width;i++){
      const r=round(4+3*sin(.17*i+2)+1.4*cos(.44*i));a.box(i,line-r,1,r,evening?slate:'#64afb1');
    }
    a.box(0,line,width,13,evening?deep:water);
    if(waves){
      for(let j=0;j<13;j++){
        for(let i=0;i<width;i++){
          const u=wrap(i+floor(t*(j+3)/32),width);
          if(noise(u,j,9)<.035)a.box(i,line+j,4,1,evening?blue:surf);
          if(Math.abs(i-width*.71)<12-j*.35&&noise(u,j,5)>.8)a.box(i,line+j,2,1,evening?gold:foam);
        }
      }
    }
    if(island){
      a.oval(17,line,21,5,deep).oval(15,line-2,20,4,moss).box(0,line-5,27,2,lime);
      a.paste(pine(21),-3,line-23).paste(beacon(),8,line-33).paste(pine(14),23,line-16);
    }
    return a;
  }
  function pearl(radius=11,colors=[ink,deep,water,surf,foam,cream],light=-.52){
    const w=2*radius+3,im=new Raster(w,w),r=radius+1;
    const b=colors.length;
    return im.map((x,y)=>{
      const dx=(x-r)/radius,dy=(y-r)/radius,d=dx*dx+dy*dy;
      if(d>1)return null;
      const value=dx*light-dy*.61+Math.sqrt(1-d)*.55;
      if(d>.88)return colors[0];
      if((dx-light*.64)**2+(dy+.44)**2<.036)return colors[b-1];
      if(value<-.2&&d>.63)return colors[Math.min(2,b-1)];
      return colors[p.clamp(floor(1+(value+.4)*(b-2)/1.44),1,b-2)];
    });
  }
  Object.assign(p,{mask,sail,shell,crab,pine,beacon,cove,pearl});
})();
