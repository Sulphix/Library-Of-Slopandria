// Drawing tools for the atelier. Geometric controls use drawing units unless
// explicitly labelled. Each lesson can export a project check without the sample.
(() => {
  'use strict';
  const g=window.guide;
  function series({check,...study}){
    const items=g.series(study);
    for(const item of items)item.verify=check;
    return items;
  }
  // Draw on a local coordinate system and always restore clips/dashes afterwards.
  function tools(k){
    const {c,line,oval,box,path,gradient,word,teal,ink,rust,paper}=k;
    const at=(x,y,draw,scale=1,sy=scale)=>{
      c.save();c.translate(x,y);c.scale(scale,sy);draw();c.restore();
    };
    const each=draw=>{for(const sign of [-1,1])at(0,0,()=>draw(sign),sign,1)};
    const stitch=(pts,col=paper,w=1.6,pitch=4)=>{
      c.save();c.setLineDash([pitch,pitch*.68]);line(pts,col,w);c.restore();
    };
    const clip=(d,draw)=>{c.save();c.clip(new Path2D(d));draw();c.restore()};
    const poly=(pts,f,s=ink,w=1.7)=>line([...pts,pts[0]],s,w,f);
    const seam=(pts,col=paper,w=2.2)=>{line(pts,ink,w+1.6);line(pts,col,w)};
    const textile=(x,width,mode=0)=>gradient(x,0,x+width,0,...[
      ['#124558','#27746e','#479d8a','#327d76','#194857'],
      ['#853a30','#cc6644','#eea05f','#c56844','#7e352c'],
      ['#254059','#345779','#517493','#3a6585','#1e3949'],
      ['#b68857','#e5bd78','#f7dda4','#e4ba76','#b78544'],
      ['#513857','#86475b','#ae6071','#904963','#4c4054']
    ][mode]);
    const metal=(x,w)=>gradient(x,0,x+w,0,'#2b424e','#a2b9bc','#d5d9ce','#f7f0cc','#a7b9b8','#526b78','#243b4d');
    const panel=(x,y,w,h,fill='#eee6d4')=>{box(x,y,w,h,fill,10)};
    const cap=(label,x,y,width=280,col=ink,size=16)=>word(label,x,y,size,col,650,'center',width);
    const measure=(x,l,r,y,label,col=rust)=>{
      at(x,y,()=>{
        line([[l,-5],[l,5],[l,0],[r,0],[r,-5],[r,5]],col,1.6);
        if(label)cap(label,(l+r)/2,21,220,col);
      });
    };
    const pivot=(x,y,r=5)=>{oval(x,y,r+3,r+3,paper);oval(x,y,r,r,rust,ink,1)};
    const rivet=(x,y,r=3.5)=>{oval(x,y,r,r,'#df9f46',ink,1);oval(x-r*.28,y-r*.27,r*.33,r*.33,'#fff2bf')};
    const titles=(a,b)=>{cap(a,182,79,302);cap(b,538,79,302)};
    const square=(x,y,b,d=2)=>{for(let i=0;i<d;i++)line([[x+i*b,y],[x+(i+1)*b,y],[x+(i+1)*b,y+b]],teal,1.3)};
    return {at,each,stitch,clip,poly,seam,textile,metal,panel,cap,measure,pivot,rivet,titles,square};
  }
  g.atelier={tools,series,models:{}};
})();
