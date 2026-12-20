// Shared visual vocabulary. Logical canvas size is 720 × 460. Everything
// between y=54 and y=349 belongs to the stage and clips to the window.
(() => {
  'use strict';
  const L=window.guide.port;
  const {mix,length}=L;
  L.drawKit=k=>{
    const {box,oval,line,c,word,gradient,ink,teal,gold,rust}=k;
    const foam='#a2e3d3',fire='#ff9f69',yellow='#ffde77',lagoon='#0e4b54';
    const sea=(light=false)=>{
      box(14,50,696,303,light?gradient(0,40,0,350,'#c7e5df','#87bbc4'):gradient(0,40,0,350,'#104e54','#103446'));
      for(let j=0;j<12;j++)for(let i=0;i<11;i++){
        const x=24+i*68+12*Math.sin(i+j*3)+j%2*21,y=61+j*26+6*Math.cos(i*j+2);
        line([[x,y],[x+10,y],[x+15,y-2],[x+21,y-2]],light?'#e4f2e467':'#75c2be35',1.8);
      }
    };
    const flag=(x,y,color=yellow)=>{
      oval(x,y+3,10,4,'#102b377a');
      line([[x,y],[x,y-28]],ink,5);line([[x,y],[x,y-28]],'#f7f2db',2.4);
      line([[x+2,y-28],[x+21,y-23],[x+2,y-16],[x+2,y-28]],ink,1.3,color);
    };
    const runner=(x,y,angle=0,col=fire,r=9)=>{
      c.save();c.translate(x,y);c.scale(r/9,r/9);
      oval(1,5,11,8,'#0c293a5e');
      c.rotate(angle);
      line([[-9,-5],[-19,-1],[-14,3],[-9,2]],ink,1.5,col);
      oval(0,0,8,11,col,ink,1.5);
      oval(1,0,7,7,'#fff0c1',ink,1.7);
      oval(-1,0,5,6,'#813e22');
      line([[8,-4],[14,0],[8,4]],'#fff9cd',2);
      c.restore();
    };
    const onPath=(points,t,col=fire,r=9)=>{
      const [x,y]=L.at(points,t),[u,v]=L.at(points,Math.min(1,t+.002));
      const [a,b]=t===1?L.at(points,.998):[x,y];
      runner(x,y,Math.atan2(v-b,u-a),col,r);
    };
    const arrow=(p,q,color=ink,n=8,f=.53)=>{
      const theta=Math.atan2(q[1]-p[1],q[0]-p[0]);
      c.save();c.translate(mix(p[0],q[0],f),mix(p[1],q[1],f));c.rotate(theta);
      line([[-n,-n*.72],[0,0],[-n,n*.72]],color,2.7);c.restore();
    };
    const dash=(points,col,w=2,d=6)=>{
      c.save();c.setLineDash([d,d]);line(points,col,w);c.restore();
    };
    const plate=(x,y,w,h,top='#f2d594',side='#af704c')=>{
      box(x,y+7,w,h,'#09243358',4);box(x,y+4,w,h,side,4);
      box(x,y,w,h,top,4);
      line([[x+4,y+1],[x+w-4,y+1]],'#fff8d99a',2);
    };
    const bridge=(points,w=24,col='#f5c27b')=>{
      line(points.map(([x,y])=>[x,y+6]),'#122a3799',w+3);
      line(points.map(([x,y])=>[x,y+3]),'#975836',w+1);
      line(points,col,w);
      c.save();c.lineCap='butt';c.setLineDash([1.5,8]);line(points,'#81533358',w-1);c.restore();
    };
    const badge=(x,y,label,color=ink,fg='white',width=0)=>{
      c.font='650 15px "Segoe UI",sans-serif';
      const w=width||Math.min(234,Math.ceil(c.measureText(label).width+18));
      const a=L.clip(x,w/2+21,699-w/2),b=L.clip(y,69,333);
      box(a-w/2,b-12,w,24,color,5);word(label,a,b+5,15,fg,650,'center',w-9);
    };
    const jewel=(x,y,col=yellow,r=10)=>{
      line([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],ink,2,col);
      line([[x-r*.45,y],[x,y-r*.5],[x+r*.5,y]],'white',1.7);
    };
    const crate=(x,y,w,h)=>{
      box(x,y+5,w,h,'#10253772',3);
      box(x,y+2,w,h,'#744932',3);
      box(x,y,w,h,'#ad6540',3,ink,1.5);
      line([[x+4,y+4],[x+w-4,y+h-4]],'#f4bb7d',3);
      line([[x+w-4,y+4],[x+4,y+h-4]],'#e1915b',3);
      box(x+3,y+3,w-6,h-6,null,2,'#efc084',1.6);
    };
    const tower=(x,y,col=fire,n=1)=>{
      c.save();c.translate(x,y);c.scale(n,n);
      oval(3,2,16,6,'#183b4790');
      line([[-12,0],[-7,-31],[7,-31],[12,0],[-12,0]],ink,2,'#faecc1');
      box(-9,-25,18,8,col);
      box(-11,-43,22,12,yellow,2,ink,2);box(-14,-33,28,5,ink);
      line([[-14,-43],[0,-55],[14,-43],[-14,-43]],ink,2,col);
      box(-3,-8,6,8,ink,2);c.restore();
    };
    const gemBar=(x,y,w,values,marker,col,off='#ffffff34')=>{
      for(let i=0;i<values.length;i++)box(x+i*w/values.length,y,w/values.length+.25,10,values[i]?col:off);
      const n=x+w*L.clip(marker);
      box(n-2,y-3,4,16,'white',2,ink,1);
    };
    // Small side elevation for the collision and jump experiments.
    const skyline=(tide=305)=>{
      box(16,54,688,295,gradient(0,55,0,308,'#8bcfda','#fee3b2'));
      oval(577,110,30,30,'#fff2bb');
      for(let i=0;i<24;i++){
        const x=i*31,y=tide-40-18*Math.cos(2.4*i)-16*Math.sin(i*3);
        box(x,y,33,tide-y+10,'#74a4a1',2);
        line([[x,y],[x+15,y-13],[x+32,y]],'#618e8d',2,'#618e8d');
      }
      tower(86,tide-24,'#c07452',1.18);
      box(13,tide,700,140,'#226a79');
      for(let i=0;i<20;i++)line([[i*39,tide+9+4*Math.cos(i)],[i*39+22,tide+9+4*Math.cos(i)]],'#87c2c3',1.7);
    };
    const pier=(x,y,w,h=245,col='#f1c280')=>{
      box(x,y,w,h,'#775449');
      for(let j=0;j<Math.ceil(w/30);j++)box(x+30*j,y,Math.min(29,w-j*30),h,j%2?'#7b5548':'#8c604b');
      box(x,y+6,w,12,'#b3754d');box(x,y,w,9,col);
      for(let j=8;j<w-2;j+=23)oval(x+j,y+4.5,1.7,1.7,'#735447');
    };
    const person=(x,y,n=1,col=fire)=>{
      c.save();c.translate(x,y);c.scale(n,n);
      line([[-4,-13],[-6,-2],[-2,-2]],ink,4);line([[3,-11],[5,-2],[9,-2]],ink,4);
      box(-7,-24,14,15,col,5,ink,1.4);
      box(-5,-33,13,12,'#fed2a2',5,ink,1.3);
      box(-8,-35,17,7,ink,4);box(2,-30,10,2,ink);oval(5,-26,1,1,ink);
      line([[-4,-21],[-15,-24],[-20,-21]],'#ab472c',3);c.restore();
    };
    return {...k,foam,fire,yellow,lagoon,sea,flag,runner,onPath,arrow,dash,plate,bridge,badge,jewel,crate,tower,gemBar,skyline,pier,person};
  };
})();
