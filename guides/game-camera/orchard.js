// Original cut-paper orchard. All layers share a camera origin. The ground,
// courier, quiet band, portal and map are derived from the same world data.
(() => {
  'use strict';
  const C=window.guide.camera;
  const {min,max,sin,cos,abs,PI,floor}=Math;
  const cream='#fff5cf',sun='#ffda65',orange='#d15432',deep='#143844',mint='#84f1ce';
  const noise=i=>{const f=sin(i*69.21)*19649.44;return f-floor(f)};
  function pine(k,x,y,h,c1,c2){
    const {line,box}=k;
    box(x-h*.03,y-h*.28,h*.06,h*.28,c2);
    line([[x,y-h],[x+h*.24,y-h*.2],[x-h*.24,y-h*.2]],null,0,c1);
    line([[x,y-h],[x+h*.24,y-h*.2],[x,y-h*.2]],null,0,c2);
  }
  function house(k,x,y,h,r){
    const {box,line}=k;
    box(x-h*.47,y-h,h*.94,h,'#fae2ad');
    box(x+h*.05,y-h*1.35,h*.12,h*.52,'#ae5139');
    line([[x-h*.65,y-h*.95],[x-h*.31,y-h*1.25],[x+h*.31,y-h*1.25],[x+h*.65,y-h*.95]],null,0,r);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)box(x+(i*.41-.31)*h,y+(-.78+j*.4)*h,h*.21,h*.26,'#846153',1);
  }
  function windmill(k,x,y,h,t){
    const {c,box,line,oval}=k;
    c.save();c.translate(x,y);c.scale(h/90,h/90);
    line([[-24,0],[-13,-67],[13,-67],[24,0]],null,0,'#ffecbf');
    line([[-21,-64],[0,-85],[21,-64]],null,0,'#b74930');
    box(-6,-22,12,22,deep,5);
    c.translate(0,-55);c.rotate(t*.49+.2);
    for(let i=0;i<4;i++){
      line([[0,0],[0,-45]],'#7e4c40',2);
      line([[0,-12],[9,-14],[12,-42],[0,-45]],null,0,'#f9d791');
      c.rotate(PI/2);
    }
    oval(0,0,5,5,'#8b4e34');c.restore();
  }
  function courier(k,x,y,unit,f){
    const {c,line,oval,box}=k;
    const run=f.moving,ang=f.t*13.8*run;
    c.save();c.translate(x,y);c.scale((f.face||1)*unit/32,unit/32);
    if(!f.air)oval(0,1,16,2.7,'#102e4777');
    c.save();c.translate(0,-11);
    for(const s of [-1,1]){
      c.save();c.rotate(f.air?s*.73:s*.49*sin(ang));
      line([[s*3,-1],[s*3,8.5]],deep,5.6);
      box(s*3-3,7,10,4,deep,2);c.restore();
    }
    c.restore();
    c.translate(0,(f.air?0:abs(sin(ang))*1.6)-.7);
    line([[-4,-27],[-14,-25],[-25,-28+2*sin(ang)],[-30,-24],[-17,-19],[-5,-20]],null,0,'#c0442a');
    box(-13,-25,11,15,'#744331',3,deep,1.2);
    box(-13,-23,10,6,'#ffe7a7',1);
    line([[-5,-28],[6,-28],[10,-10],[-10,-10],[-5,-28]],deep,1.5,'#ffb42c');
    line([[-6,-26],[-8,-20],[sin(ang)*5-6,-15]],'#f7ce69',5.7);
    line([[-6,-27],[7,-27]],'#d44327',4.5);
    oval(0,-35,10,9,deep);
    oval(4,-35,7,7,'#ffd9a1');
    oval(7,-35,1.25,1.7,deep);
    oval(-2,-41,10,6,'#e9692e',deep,1);
    box(-12,-42,25,4.6,'#f08432',2,deep,1);
    oval(-3,-48,3.8,3.8,'#ffcd52');
    c.restore();
  }
  function drone(k,x,y,unit,t){
    const {c,line,oval,box}=k;
    c.save();c.translate(x,y);c.scale(unit/32,unit/32);
    line([[-9,-6],[-15,-13],[15,-13],[9,-6]],deep,2);
    oval(0,-14,11+7*abs(sin(t*32)),1.6,'#fcf9cc',deep,1);
    box(-14,-7,28,17,'#1ea492',6,deep,1.7);
    box(-10,-5,20,10,deep,4);
    for(const x of [-4,4])oval(x,0,2,2,mint);
    box(-6,10,12,5,'#ecb760',1,deep,1.2);
    c.restore();
  }
  C.drawSide=(k,f,W,H,idx,debug)=>{
    const {c,box,oval,line,word,gradient}=k;
    const unit=W/(f.split?f.span*.5:f.span),cx=!f.split?f.eye.x:idx?f.b.x:f.p.x;
    const cy=f.eye.y;
    const X=x=>W*.5+(x-cx)*unit,Y=y=>H*.5-(y-cy)*unit;
    c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
    box(0,0,W,H,gradient(0,0,0,H,'#85c4ca','#fae6b9','#dca967'));
    oval(W*.76,H*.235+cy*.83,24,24,'#ffefb9');
    for(let i=-1;i<6;i++){
      const x=i*150+24-cx*1.9,y=30+noise(i)*32;
      for(let j=0;j<4;j++)oval(x+j*12,y,14,4+noise(i+j)*7,'#fffae495');
    }
    // A conspicuous rust-colored summit makes the parallax ratios measurable.
    const far=cx*(f.parallax??.18)*unit,mid=cx*(f.mid??.55)*unit;
    const horizon=H*.49+(cy-1)*unit*.16;
    for(let i=floor((far-230)/143);i<(W+far+180)/143;i++){
      const x=75+i*143-far,y=horizon-32-noise(i*9)*60;
      line([[x-115,horizon+33],[x-24,y+18],[x,y],[x+23,y+14],[x+132,horizon+33],[x+132,H],[x-115,H]],null,0,'#d39061');
      line([[x,y],[x+23,y+14],[x+132,horizon+33],[x+40,horizon+33]],null,0,'#ba7455');
      line([[x-24,y+18],[x,y],[x+23,y+14],[x+10,y+12],[x+4,y+18],[x-8,y+13]],null,0,'#f5e1bd');
    }
    const base=H*.64+(cy-1.6)*unit*.36;
    box(0,base-10,W,H,'#6da5a2');
    for(let i=floor((mid-180)/120);i<(W+mid+160)/120;i++){
      const x=i*120-mid;
      oval(x,base-12,119,24+noise(i*8)*30,'#709681');
      if(i%4===0)windmill(k,x+52,base-9,70,f.t);
      else house(k,x+45,base-5,20+32*noise(i*12+7),i%2?'#a44733':'#894d3d');
      for(let j=0;j<3;j++)pine(k,x+17*j-25,base+5,35+50*noise(13*i+j+2),'#407870','#35645f');
    }
    for(let i=floor((mid-25)/38);i<(W+mid+65)/38;i++){
      const x=i*38-mid;
      oval(x,base+16+noise(i)*8,32,14,'#438076');
      line([[x,base+40],[x+29,base+40]],'#b2cfa977',1.8);
    }
    const platforms=f.platforms||[[-80,80,0]];
    const start=floor(cx-W*.5/unit)-1,end=floor(cx+W*.5/unit)+1;
    for(const [a,b,y] of platforms){
      if(a>end||b<start)continue;
      const left=X(a),right=X(b),w=right-left,z=Y(y);
      c.save();c.beginPath();c.rect(left,-300,w,H+600);c.clip();
      for(let i=max(start,floor(a));i<=min(end,floor(b));i++){
        const x=X(i);
        if(i%8===-3||i%8===4){
          line([[x,z],[x,z-1.8*unit]],'#623a31',.16*unit);
          const leaf=z-1.75*unit;
          for(let j=-1;j<2;j++){
            const l=x+j*.39*unit,h=leaf+(j===0?-.3:.12)*unit;
            oval(l,h,.59*unit,.59*unit,j===1?'#255b51':'#387458');
            for(let n=0;n<3;n++)oval(l+unit*(noise(i*3+j+n*19)-.5)*.8,h+unit*(noise(n+i*17+j)-.5)*.8,.11*unit,.11*unit,'#e8a34c');
          }
        }
        line([[x,z],[x,z-.54*unit]],'#99714b',.11*unit);
        line([[x,z-.4*unit],[x+unit,z-.4*unit]],'#bd955a',.11*unit);
      }
      box(left,z,w,H+200,'#395048');
      box(left,z,w,unit*.33,'#799347');
      box(left,z,w,unit*.12,'#dad484');
      for(let i=start;i<=end;i++){
        const x=X(i),n=noise(i);
        box(x+unit*.07,z+unit*.41,unit*.87,unit*(.36+n*.8),'#5f6547',4);
        for(let j=0;j<3;j++)line([[x+unit*(j*.18+n*.4),z],[x+unit*(j*.21+n*.43),z-unit*(.07+j*.06)]],'#899d51',1);
      }
      c.restore();
    }
    if(f.door!=null){
      const x=X(f.door);
      box(x-8,0,16,Y(0),'#603a2d');
      box(x-18,Y(2.4)-15,36,26,'#ffe7bb',3);
      word('A  B',x,Y(2.4)+3,13,deep,800,'center');
      c.setLineDash([6,5]);line([[x,0],[x,H]],cream,1.5);c.setLineDash([]);
    }
    for(const gate of f.gate||[]){
      const x=X(gate),y=Y(1.05);
      oval(x,y,.37*unit,unit*1.2,'#357e75aa',deep,6);
      oval(x,y,.37*unit,unit*1.2,null,mint,3);
    }
    if(f.end!=null&&X(f.end)<W){
      const x=X(f.end);box(x,0,W-x,H,'#203c46');
      c.save();c.beginPath();c.rect(x,0,W-x,H);c.clip();
      for(let j=-H;j<W;j+=16)line([[x+j,0],[x+j+H,H]],'#41606a',5);
      if(W-x>50)word('VOID',(x+W)/2,H*.49,16,cream,750,'center',W-x-6);
      c.restore();
    }
    if(debug){
      c.save();
      const zone=(a,b,color)=>{
        box(a,0,b-a,H,'#1e69501c');
        c.setLineDash([5,4]);
        for(const x of [a,b])line([[x,0],[x,H]],color,2);
      };
      if(f.bandX)zone(X(cx-f.bandX),X(cx+f.bandX),deep);
      if(f.outerX)zone(X(cx-f.outerX),X(cx+f.outerX),sun);
      if(f.yband){
        const [bottom,top]=f.yband;
        c.setLineDash([6,4]);
        for(const y of [Y(cy-1.6-bottom),Y(cy-1.6+top)])line([[0,y],[W,y]],deep,2);
      }
      if(f.grid){
        const spacing=unit/f.grid;
        for(let x=W*.5-Math.floor(W*.5/spacing)*spacing;x<W;x+=spacing)line([[x,0],[x,H]],'#243a405c',1);
      }
      if(f.padded)for(const x of [f.padded*unit,W-f.padded*unit])line([[x,0],[x,H]],sun,2);
      c.restore();
    }
    courier(k,X(f.p.x),Y(f.p.y),unit,f);
    if(f.b)drone(k,X(f.b.x),Y(f.b.y),unit,f.t);
    if(debug){
      if(f.goal){
        const x=X(f.goal.x),y=Y(f.goal.y);
        line([[X(f.p.x),Y(f.p.y+.8)],[x,y]],'#112b3399',1.75);
        oval(x,y,7,7,null,deep,4.5);oval(x,y,7,7,null,mint,2.1);
      }
      for(const [v,col] of [[f.p,sun],[f.b,mint]])if(v){
        const x=X(v.x),y=Y(v.y);
        if(x<0||x>W||y<0||y>H){
          const a=C.clamp(x,14,W-14),b=C.clamp(y,14,H-14);
          c.save();c.translate(a,b);c.rotate(Math.atan2(y-b,x-a));
          line([[9,0],[-6,-6],[-6,6],[9,0]],deep,2,col);c.restore();
        }else if(!f.split||v===(idx?f.b:f.p)){
          oval(x,y,3.8,3.8,col,deep,1.6);
        }
      }
      for(const y of [12,H-12]){
        const mid=W/2;
        line([[mid-7,y],[mid+7,y]],deep,3.5);
        line([[mid,y-6],[mid,y+6]],deep,3.5);
        line([[mid-7,y],[mid+7,y]],mint,1.6);
        line([[mid,y-6],[mid,y+6]],mint,1.6);
      }
    }
    c.restore();
  };
})();
