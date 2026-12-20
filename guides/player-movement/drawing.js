// An original signal desk and a courier on a hillside test track.
// Warm lines show a reference or input. Mint lines show the measured result.
(() => {
  'use strict';
  const g=window.guide;
  const {course,at,dt,round,clamp,pct,pad}=g.movement;
  const tau=Math.PI*2;
  const dark='#102533',surface='#19394c',light='#e8f4ec',green='#74eac1',gold='#ffd77b',
    faint='#486576',alert='#f88e78',blue='#82cee1',dim='#adc9d0';
  const clock=(run,i)=>Math.min(run.ticks,i)*dt;
  const textNum=v=>String(round(v));
  function dashes(k,xy,ink,width=1.5,dash=[5,5]){
    k.c.save();k.c.setLineDash(dash);k.line(xy,ink,width);k.c.restore();
  }
  function arrow(k,x,y,X,Y,color,w=3,ends=8){
    const len=Math.hypot(X-x,Y-y),u=(X-x)/(len||1),v=(Y-y)/(len||1);
    if(len<5){k.oval(X,Y,3,3,color);return}
    const size=Math.min(ends,len*.5);
    k.line([[x,y],[X-u*size*.6,Y-v*size*.6]],color,w);
    const a=X-u*size,b=Y-v*size;
    k.line([[X,Y],[a-v*size*.56,b+u*size*.56],[a+v*size*.56,b-u*size*.56],[X,Y]],color,1,color);
  }
  function gridText(k,item,run,p,i){
    k.box(0,0,720,460,dark);
    k.word(item.title,21,30,20,light,740,'left',410);
    const label=run.kind==='signal'?'INPUT':run.kind==='stick'?'GATE':run.kind==='plan'?'PLAN':run.kind==='space'?'FIELD':'SIDE';
    k.word(label+'    /    '+clock(run,i).toFixed(2)+' s',700,29,16,dim,680,'right',245);
    k.word(p.state,21,441,18,light,670,'left',328);
    k.word(run.summary,700,441,16,green,670,'right',348);
  }
  // Stroke each series directly. The waveform spans the complete replay, so the
  // same relationship is visible when motion is reduced or playback is paused.
  function curve(k,points,getX,getY,color,width=2.5,dashed=false,steps=false,limit=points.length-1){
    const c=k.c;
    c.save();c.beginPath();
    if(dashed)c.setLineDash([6,5]);
    let prev=null;
    for(let i=0;i<=limit;i++){
      const p=points[i],x=getX(p,i),y=getY(p,i);
      if(!Number.isFinite(y)){prev=null;continue}
      if(prev==null)c.moveTo(x,y);
      else {
        if(steps)c.lineTo(x,prev);
        c.lineTo(x,y);
      }
      prev=y;
    }
    c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore();
  }
  function cursor(k,x,y,h){
    k.line([[x,y],[x,y+h]],light,1.3);
    k.line([[x-5,y],[x+5,y],[x,y+7],[x-5,y]],light,1,light);
  }
  function graph(k,r,p,i){
    // Keep headings close to the chosen center through the ±180° seam.
    const wrap=v=>r.heading+((v-r.heading+540)%360-180);
    const [low,high]=r.angle?[r.heading-145,r.heading+145]:r.range;
    const X=(q,j)=>151+j/r.ticks*543,Y=y=>391-clamp((y-low)/(high-low||1))*62;
    const angle=(x,y)=>Math.atan2(y,x)*360/tau;
    const value=q=>r.angle?(q.out?wrap(angle(q.ox,q.oy)):r.heading):q.out;
    const target=q=>r.angle?(q.raw?wrap(angle(q.x,q.y)):r.heading):q.raw;
    const name=r.angle?'Heading':r.label||'Strength';
    k.box(12,313,696,95,'#122c3d',9);
    k.word(name,26,348,15,dim,620,'left',118);
    const reading=r.angle?(p.out?textNum(angle(p.ox,p.oy))+'°':'Idle'):textNum(value(p))+(r.unit==='%'?'%':' '+r.unit);
    k.word(reading,26,377,19,green,700,'left',116);
    for(let y of [329,391,Y(0)])k.line([[151,y],[694,y]],y===Y(0)?faint:'#26485c',1);
    for(let tick=0;tick<=r.ticks;tick+=60){
      const x=X(null,tick);
      k.line([[x,329],[x,391]],'#2a4b60',1);
    }
    curve(k,r.points,X,q=>target(q)==null?NaN:Y(target(q)),gold,2,true);
    curve(k,r.points,X,q=>Y(value(q)),green,2.4);
    for(const [,j] of r.marks)k.oval(X(null,j),399,2.4,2.4,dim);
    const x=X(p,i);
    cursor(k,x,320,78);k.oval(x,Y(value(p)),4.5,4.5,dark,green,2);
  }

  function gates(k,r,p,i){
    const Y=pad.y,R=pad.radius;
    k.box(12,46,696,259,surface,9);
    for(const side of [0,1]){
      const x=side?720-pad.x:pad.x,X=x;
      const val=side?p.out:p.raw;
      k.word((side?'Movement':'Raw input')+'   '+round(val,1)+'%',x,77,18,side?green:gold,680,'center');
      if(r.square)k.box(x-R,Y-R,2*R,2*R,'#1c4051',5,faint);
      k.oval(x,Y,R,R,dark,faint,1.5);
      if(!side&&(r.zone||r.outer)){
        const d=r.zone*R;
        if(r.gate==='cross'){
          k.c.save();k.c.beginPath();k.c.arc(x,Y,R,0,tau);k.c.clip();
          k.box(x-R,Y-d,2*R,2*d,'#77443c99');
          k.box(x-d,Y-R,2*d,2*R,'#77443c99');k.c.restore();
        }else if(d)k.oval(x,Y,d,d,'#643c3a',alert,1.25);
        if(r.outer){k.c.save();k.c.setLineDash([4,4]);k.oval(x,Y,R*r.outer,R*r.outer,null,gold,1.5);k.c.restore()}
      }
      if(r.sectors){
        const step=tau/r.sectors;
        for(let j=0;j<r.sectors;j++){
          const a=step*(j+.5);
          dashes(k,[[x,Y],[x+R*Math.cos(a),Y-R*Math.sin(a)]],faint,1.1,[3,4]);
          k.oval(x+R*Math.cos(step*j),Y-R*Math.sin(step*j),3.3,3.3,side?green:gold);
        }
      }
      k.line([[x-R,Y],[x+R,Y]],faint);k.line([[x,Y-R],[x,Y+R]],faint);
      k.oval(x,Y,4,4,dim);
      const px=z=>X+R*(side?z.ox:z.x),py=z=>Y-R*(side?z.oy:z.y);
      if(r.angle){
        for(let j=0;j<r.points.length;j+=5){
          const q=r.points[j];k.oval(px(q),py(q),1.6,1.6,side?'#308871':'#8c815a');
        }
      }
      arrow(k,x,Y,px(p),py(p),side?green:gold,4,10);
      k.oval(px(p),py(p),5,5,light,side?green:gold,2);
      k.word('X '+textNum(side?p.ox:p.x)+'    Y '+textNum(side?p.oy:p.y),x,294,15,light,600,'center');
    }
    arrow(k,332,Y,388,Y,dim,3,10);
    graph(k,r,p,i);
  }

  function gatesOverTime(k,r,p,i){
    const x0=155,x1=687,X=(q,j)=>x0+(x1-x0)*j/r.ticks;
    k.box(12,46,696,362,surface,9);
    for(const [j,key] of ['a','b','c'].entries()){
      const color=[gold,blue,green][j],top=77+j*103,h=75;
      const signed=r.signed?.includes(j),max=r.maxima?.[j]||1;
      const Y=v=>top+h-5-(h-10)*clamp(signed?.5+.5*v:v/max);
      k.box(x0,top,x1-x0,h,dark,5);
      k.word(r.names[j],26,top+29,16,light,680,'left',118);
      const value=r.maxima&&j===2?textNum(p[key]):r.events&&j===2?p[key]?'Fire':'–':pct(p[key]);
      k.word(value,26,top+56,18,color,700,'left',115);
      if(r.band&&j===0)k.box(X(null,r.band[0]),top,X(null,r.band[1])-X(null,r.band[0]),h,'#70e1d433');
      if(signed)k.line([[x0,Y(0)],[x1,Y(0)]],faint,1.2);
      if(r.thresholds&&j===(r.thresholdLane??0))for(const level of r.thresholds){
        dashes(k,[[x0,Y(level)],[x1,Y(level)]],alert,1.5);
      }
      if(r.guides)for(let n=r.guides[0];n<=r.ticks;n+=r.guides[1]){
        k.line([[X(null,n),top],[X(null,n),top+h]],faint,1.2);
      }
      if(r.events&&j===2||r.guides&&j===1){
        for(const [tick,q] of r.points.entries())if(q[key]){
          const x=X(q,tick);
          k.box(x-2,Y(q[key]),4,Y(0)-Y(q[key]),color,1);
          k.oval(x,Y(q[key]),5,5,color);
          if(q.extra)k.oval(x,Y(.5),5,5,gold);
        }
      }else{
        const start=r.points.findIndex(q=>q[key]);
        let bin=true;
        for(const q of r.points)if(q[key]!==1&&q[key]!==0){bin=false;break}
        if(bin&&start>=0){
          let on;
          for(let n=0;n<=r.points.length;n++){
            if(r.points[n]?.[key]&&on===undefined)on=n;
            if(!r.points[n]?.[key]&&on!==undefined){
              k.box(X(null,on),Y(1),Math.max(1,X(null,Math.min(n,r.ticks))-X(null,on)),Y(0)-Y(1),color+'2e',2);on=undefined;
            }
          }
        }
        curve(k,r.points,X,q=>Y(q[key]),color,2.6,false,bin||!!r.guides||!!r.maxima);
      }
      k.oval(X(null,i),Y(p[key]),4,4,color,dark,1.5);
    }
    for(let n=0;n<=r.ticks;n+=60){
      const x=X(null,n);
      k.word((n*dt).toFixed(1),x,388,14,dim,600,'center');
    }
    k.word('Time (s)',26,388,14,dim,650);
    cursor(k,X(null,i),58,306);
  }
  // Compute one window for every alternative in a study. A wider arc must read
  // as a wider arc when selected, even when the bounds depend on the input.
  const scales=new WeakMap();
  function extent(item,values,r){
    if(scales.has(r))return scales.get(r);
    const bounds=r.bounds?.slice()||[0,0,0,0];
    const include=(x,y)=>{
      bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.max(bounds[1],x);
      bounds[2]=Math.min(bounds[2],y);bounds[3]=Math.max(bounds[3],y);
    };
    if(!r.bounds){
      if(r.disk){include(-r.disk,-r.disk);include(r.disk,r.disk)}
      if(r.planet){include(-r.planet,-r.planet);include(r.planet,r.planet)}
    }
    for(const [i,id] of item.variants.entries()){
      const other=g.items.find(s=>s.id===id);
      const variant=course(other,[i,...values.slice(1)]);
      for(const q of variant.points){
        include(q.x,q.y);
        if(r.kind==='side'&&!r.pixel)include(q.x,q.y+(q.body??1.25));
      }
    }
    const pad=r.bounds?0:.45;
    const out=[bounds[0]-pad,bounds[1]+pad,bounds[2]-pad,bounds[3]+pad];
    scales.set(r,out);return out;
  }

  // Local illustration. The pose follows the velocity and the lower endpoint
  // of the hull. Feet remain registered to that point through a posture change.
  function courier(k,x,y,height,p,t){
    const {c,box,oval,line}=k;
    const w=height/50,side=p.face||((p.vx??0)<0?-1:1);
    c.save();c.translate(x,y);c.scale(w*side,w);c.lineJoin='round';
    const ink='#10212a',orange='#f49543',sand='#fff2ca';
    const run=Math.abs(p.vx||0)>.04,air=Math.abs(p.vy||0)>.05;
    const phase=t*(8+Math.min(11,Math.abs(p.vx||0)*2));
    const dx=p.swim?4:air?4:run?8*Math.sin(phase):0;
    for(const leg of [-1,1]){
      const x1=leg*(6+dx),h=p.swim?7+Math.sin(phase)*4:air?(leg===1?2:6):run?Math.max(0,leg*6*Math.cos(phase)):0;
      line([[leg*5,-17],[leg*3+dx*.5+3,-8-h*.4],[x1,-3-h]],ink,6);
      box(x1-4,-6-h,11,6,leg===1?sand:'#aac7b7',2,ink,1.4);
    }
    const lift=run&&!air?Math.abs(Math.cos(phase))*1.6:0;c.translate(0,-lift);
    box(-16,-28,10,14,'#438984',3,ink,1.8);
    box(-11,-31,22,18,orange,5,ink,2.1);
    box(-5,-28,13,9,sand,2);
    box(-3,-25,6,2.3,'#e47833',1);
    line([[-9,-26],[-11-dx,-18],[p.grip?12:-6-dx,-15]],ink,5);
    oval(-7-dx,-15,3.6,3.6,sand,ink,1.4);
    box(-15,-47,30,21,orange,7,ink,2);
    box(-10,-43,26,13,'#172a38',5,ink,1.3);
    if(Math.sin(t*5)<.975){box(2,-40,3,7,green,1.4);box(10,-40,3,7,green,1.4)}
    else line([[1,-36],[12,-36]],green,2);
    box(-11,-49,14,3,sand,1.4);oval(-13,-36,3.4,3.4,sand,ink,1.2);
    c.restore();
  }
  function sky(k,space){
    k.box(12,46,696,259,k.gradient(0,46,0,305,...(space?['#102234','#184455']:['#20455c','#477b82','#ffca83'])));
    for(let i=0;i<42;i++){
      const x=20+(i*137)%676,y=50+Math.floor((.5+.5*Math.sin(i*i*23.9+i*.65))*(space?239:98));
      k.oval(x,y,1+(i%13===0)*.7,1+(i%13===0)*.7,'#fff2d584');
    }
    if(space)return;
    k.oval(596,130,39,39,'#ffd2899a');
    k.oval(596,130,27,27,'#ffe9b6');
    k.line([[0,230],[110,156],[168,192],[228,150],[319,215],[405,166],[470,189],[544,138],[720,211],[720,315],[0,315]],null,1,'#396071');
    for(let n=0;n<28;n++){
      const x=n*27,h=188+14*Math.sin(n*.7)+13*Math.cos(n*2);
      k.box(x,h,28,320-h,'#294c61');
      k.box(x+3,h+8,7,4,'#ebc68577');
      if(n%7===1){
        k.line([[x+14,h],[x+14,h-39]],'#294c61',3);
        k.oval(x+14,h-40,2.5,2.5,gold);
      }
    }
    k.box(12,220,696,90,'#1b384f');
    for(let i=0;i<17;i++)k.box(18+(i*131)%659,225+(i*17)%65,7+(i%5)*6,2,'#528892');
  }
  function padDrawing(k,r,p,i,item,v){
    let [l,h,a,b]=extent(item,v,r).slice();
    const base=g.baseline?.();
    if(base?.item.group===item.group){
      const live=g.items.find(o=>o.id===location.hash.slice(1));
      const peer=live&&live.group===item.group&&r===course(base.item,base.values)?{item:live,values:live.values}:base;
      if(peer?.values){
        const q=extent(peer.item,peer.values,course(peer.item,peer.values));
        l=Math.min(l,q[0]);h=Math.max(h,q[1]);a=Math.min(a,q[2]);b=Math.max(b,q[3]);
      }
    }
    const s=Math.min(620/Math.max(.5,h-l),218/Math.max(.5,b-a)),t=clock(r,i);
    const X=x=>360+(x-(h+l)/2)*s,Y=y=>181-(y-(b+a)/2)*s;
    const screen=([x,y])=>[X(x),Y(y)];
    const {c,line,oval,box,word}=k;
    c.save();c.beginPath();c.roundRect(12,46,696,259,9);c.clip();
    if(r.kind==='plan'){
      box(12,46,696,259,'#164752');
      const pitch=Math.max(16,s);
      for(let x=X(0)%pitch;x<720;x+=pitch)line([[x,46],[x,306]],'#285966');
      for(let y=Y(0)%pitch;y<306;y+=pitch)line([[12,y],[708,y]],'#285966');
    }else sky(k,r.kind==='space');
    if(r.zone){
      const [x0,x1,fade]=r.zone;
      box(X(x0),44,s*(x1-x0),270,fade?k.gradient(X(x0),0,X(x1),0,'#2ba6cc00','#4fc6dae6','#4fc6dae6','#4fc6dae6','#2ba6cc00'):'#37b6cb88');
      for(const q of [x0,x1])dashes(k,[[X(q),48],[X(q),302]],blue,1.5);
      for(let j=0;j<5;j++)arrow(k,X((x0+x1)/2),96+44*j,X((x0+x1)/2),78+44*j,blue,2.4,6);
    }
    if(r.kind==='side'&&r.floor!==false){
      const surface=r.terrain||[[-100,0],[100,0]];
      const pts=surface.map(screen);
      if(pts[0][0]>12)pts.unshift([12,pts[0][1]]);
      if(pts.at(-1)[0]<708)pts.push([708,pts.at(-1)[1]]);
      line([...pts,[pts.at(-1)[0],1000],[pts[0][0],1000]],null,0,'#112735');
      line(pts,'#1b4352',11);line(pts,'#90d4bd',3);
      if(!r.terrain){
        const pitch=r.pixel?Math.max(4,s):s;
        for(let x=X(0)%pitch;x<720;x+=pitch)line([[x,Y(0)+7],[x,Y(0)+15]],'#588395',1.2);
      }
    }
    const plank=(x0,y,x1,H,style)=>{
      const x=X(x0),tail=X(x1),top=Y(y),height=Math.max(3,H*s);
      box(x,top,tail-x,height,style==='one'?'#417b89cc':'#172d3a',2);
      if(style==='one')dashes(k,[[x,top],[tail,top]],gold,3,[10,6]);
      else{
        line([[x,top],[tail,top]],green,3);
        line([[x,top],[x,top+height],[tail,top+height]],'#527c82',1.5);
        for(let x0=x+7;x0<tail-6&&x0<710;x0+=19)line([[x0,top+2],[x0-4,top+Math.min(height,9)]],'#558d8a',3);
      }
    };
    for(const args of r.platforms||[])plank(...args);
    if(r.proxy)dashes(k,r.proxy.map(screen),gold,9,[5,6]);
    if(r.treadTest){
      const [x,y,width,minimum]=r.treadTest;
      const col=width+1e-8>=minimum?green:alert;
      const h=Y(y)-18;
      line([[X(x),h+4],[X(x),h],[X(x+minimum),h],[X(x+minimum),h+4]],col,2.2);
      dashes(k,[[X(x+width),h-5],[X(x+width),Y(y)]],gold,1.8);
      word('0.55 m',X(x+minimum/2),h-8,14,light,650,'center');
    }
    if(p.deck){
      const [x,y,width]=p.deck;
      plank(x-width/2,y,x+width/2,.27);
      const center=X(x);box(center-6,Y(y)-2,12,10,gold,1);
    }
    if(r.water){
      const top=Y(r.water),u=r.flow||0;
      box(12,top,696,360-top,'#0e698ddd');
      line([[12,top],[708,top]],blue,3);
      for(let j=0;j<44;j++){
        const x=12+(j*59+u*t*s)%696,y=top+8+(j*41)%Math.max(5,294-top);
        line([[x,y],[x+9+j%15,y]],'#81d7e3ab',2);
      }
    }
    if(r.disk){
      oval(X(0),Y(0),s*r.disk,s*r.disk,'#193946','#72bfb8',2);
      for(let j=0;j<8;j++){
        const u=p.spin+j*tau/8;
        line([[X(0),Y(0)],[X(r.disk*Math.cos(u)),Y(r.disk*Math.sin(u))]],j===0?gold:'#2b646d',1.8);
      }
      const dx=X(p.radius*Math.cos(p.spin)),dy=Y(p.radius*Math.sin(p.spin));
      oval(dx,dy,7,7,null,gold,2);line([[dx-10,dy],[dx+10,dy]],gold,1.5);
    }
    if(r.planet){
      for(const R of [3,6]){c.save();c.setLineDash([4,5]);oval(X(0),Y(0),R*s,R*s,null,'#4e7a88',1);c.restore()}
      oval(X(0),Y(0),r.planet*s,r.planet*s,k.gradient(0,Y(r.planet),0,Y(-r.planet),'#ffb16e','#ce6850'),'#ffcf99',1.6);
      oval(X(0),Y(0),3,3,light);
    }
    if(r.wall){
      const x=X(r.wall);
      box(x,46,720-x,265,'#102937');line([[x,46],[x,305]],gold,4);
      for(let y=45;y<307;y+=20)line([[x+4,y],[x+13,y+8]],'#cc9560',4);
    }
    if(r.pad){
      const [x,y,angle]=r.pad;
      box(X(x)-19,Y(y),38,8,gold,3);
      arrow(k,X(x),Y(y),X(x)+36*Math.cos(angle),Y(y)-36*Math.sin(angle),gold,2);
    }
    for(const [x,name] of r.poles||[]){
      const z=X(x),y=Y(0);
      dashes(k,[[z,92],[z,y]],gold,1.6);
      box(z-42,73,84,21,dark,5);word(name,z,89,13,gold,670,'center');
    }
    if(r.destination){
      const [x,y]=screen(r.destination);
      line([[x-9,y],[x+9,y]],gold,4);
      dashes(k,[[x,y],[x,y-50]],gold);
    }
    if(r.angleGauge){
      const [grade,max,slide]=r.angleGauge;
      box(17,247,233,49,dark,5);
      word('Slope '+grade+'°  ·  Limit '+max+'°',29,265,14,light,650);
      line([[29,282],[231,282]],faint,5);
      line([[29,282],[29+max*3,282]],green,5);
      if(slide)line([[29+max*3,282],[29+slide*3,282]],gold,5);
      oval(29+grade*3,282,5,5,'#fff3cf');
    }
    const px=X(p.x),py=Y(p.y),PX=q=>X(q.x),PY=q=>Y(q.y);
    // Fine timing dots mark equal intervals, and the next part of the track
    // stays visible for reduced-motion users.
    curve(k,r.points,PX,PY,'#d7f0ddcc',2.2,true);
    curve(k,r.points,PX,PY,'#122736',5,false,false,i);
    curve(k,r.points,PX,PY,green,2.7,false,false,i);
    for(let j=0;j<r.points.length;j+=12){
      const q=r.points[j];oval(PX(q),PY(q),2.6,2.6,j<=i?green:light,dark,1);
    }
    if(r.kind==='side'){
      const H=p.body?p.body*s:clamp(1.13*s,24,61);
      if(p.foot){
        const span=p.foot*s;
        line([[px-span/2,py],[px+span/2,py]],p.held?green:alert,4.5);
        for(const a of [-.5,0,.5])oval(px+a*span,py,4,4,dark,p.held?green:alert,2);
        dashes(k,[[px,py-76],[px,py+27]],light);
      }
      if(p.probe){
        const [x,y,d]=p.probe;
        arrow(k,X(x),Y(y),X(x),Y(y-d),blue,3);
      }
      courier(k,px,py,H,p,t);
      if(p.body){
        const W=s*(p.width||.65);
        box(px-W/2,py-H,W,H,p.bad?'#fa6d5544':null,1,p.bad?alert:'#ffe1a3',p.bad?2.8:1.6);
        if(r.water)dashes(k,[[px-W/2,py-H/2],[px+W/2,py-H/2]],gold);
      }
      if(p.grip)line([[px,py-H*.52],screen(p.grip)],gold,4);
      oval(px,py,3.6,3.6,light,dark,1.4);
    }else{
      if(r.anchor){
        const x=X(0),y=Y(0);
        if(!r.tether)line([[x,y],[px,py]],gold,3);
        else if(r.tether===1){
          const slack=Math.max(0,r.rest-p.out);
          c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+px)*.5,(y+py)*.5+slack*s,px,py);
          c.strokeStyle=gold;c.lineWidth=2.4;c.stroke();
        }else {
          const points=[[x,y]],u=(py-y)/(p.out*s||1),v=-(px-x)/(p.out*s||1);
          for(let n=1;n<22;n++){
            const offset=n%2?3:-3;points.push([x+(px-x)*n/22+u*offset,y+(py-y)*n/22+v*offset]);
          }
          points.push([px,py]);line(points,gold,2);
        }
        oval(x,y,5,5,gold,dark,1.5);
      }
      if(p.wish!=null)dashes(k,[[px,py],[px+47*Math.cos(p.wish),py-47*Math.sin(p.wish)]],gold,2.5);
      if(p.ax!=null)arrow(k,px,py,px+clamp(p.ax*5,-55,55),py-clamp(p.ay*5,-55,55),gold,2.5);
      if(p.vx||p.vy)arrow(k,px,py,px+p.vx*5,py-p.vy*5,green,2.8);
      oval(px,py,9,9,'#ff9947',dark,2.5);
      oval(px-2,py-3,3.6,3.6,'#ffe0ad');
    }
    const unit=r.pixel?'px':'m',gap=[.5,1,2,5,10,20,50,100].find(n=>n*s>=30)||100;
    const loc=r.angleGauge||r.poles?.length?683-gap*s:31;
    box(loc-8,54,Math.max(55,gap*s+16),34,'#0b2637d9',5);
    word(gap+' '+unit,loc,72,13,light,650);
    line([[loc,77],[loc,81],[loc+gap*s,81],[loc+gap*s,77]],light,1.4);
    c.restore();
    graph(k,r,p,i);
  }

  function readback(r,p){
    if(r.kind==='stick')return 'Raw '+pct(p.raw/100)+' · Mapped '+pct(p.out/100)+' · '+p.state;
    if(r.kind==='signal')return p.state+' · '+r.names[2]+' '+(r.events||r.maxima?textNum(p.c):pct(p.c));
    const pos=r.pixel?'X '+textNum(p.x)+' px':'X '+textNum(p.x)+' m · Y '+textNum(p.y)+' m';
    return pos+' · '+r.label+' '+textNum(p.out)+' '+r.unit;
  }
  g.paintMovement=(k,item,v,t,state)=>{
    const run=course(item,v),i=clamp(at(t),0,run.ticks),p=run.points[i];
    gridText(k,item,run,p,i);
    if(run.kind==='signal')gatesOverTime(k,run,p,i);
    else if(run.kind==='stick')gates(k,run,p,i);
    else padDrawing(k,run,p,i,item,v);
    state.updateMeter?.(readback(run,p),i,run.kind==='stick'||run.kind==='signal'?run.summary:p.state+' · '+run.summary);
  };
})();
