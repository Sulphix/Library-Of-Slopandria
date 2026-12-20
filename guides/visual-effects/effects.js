// Beacon burst. The same charge, hit point and random stream are replayed
// on every pass. Only the layer construction or clock selected below changes.
(() => {
  'use strict';
  const fx=window.guide.fx,{rand,noise,fract,clamp,mix,ease,smooth,ramp,tau,amber,mint,aqua,rose,ivory,purple}=fx;
  const {min,max,sin,cos,PI,floor,abs,round,exp,atan2,hypot,sqrt}=Math;
  const m=fx.models,draw=fx.scenes;
  const arc=(n,at)=>Array.from({length:n+1},(_,j)=>at(j/n));
  const location=[360,217],strike=1.1;
  function cloud(k,x,y,r,t,color,opacity){
    if(r<.1||opacity<=0)return;
    const c=k.c;
    c.save();c.translate(x,y);
    const gradient=k.gradient(0,-r,0,r,ramp(color,ivory,.27),color,ramp(color,'#11172d',.5));
    const rim=arc(58,q=>{
      const a=q*tau,b=r*(.87+.11*sin(a*5+t)+.06*cos(a*8-t*2));
      return [b*cos(a),b*sin(a)];
    });
    k.fade(opacity,()=>{
      k.line(rim,null,0,gradient);
      k.line(rim.slice(33,50),ramp(color,ivory,.38),r*.066);
      k.line(rim.slice(6,19),ramp(color,'#121329',.49),r*.06);
    });
    c.restore();
  }
  fx.cloud=cloud;
  function core(k,age,size,energy){
    if(age<0||age>1)return;
    const r=size*(.35+.7*sin(PI*sqrt(age))),alpha=energy*(1-ease(.19,1,age));
    k.glow(0,0,r*1.3,rose,alpha);
    k.glow(0,0,r*.85,amber,.95*alpha);
    k.fade(alpha,()=>{
      for(let j=0;j<16;j++){
        const a=tau*(j+.045)/16,l=r*(j%4===0?1.06:j%2?.33:.64),thickness=r*(j%2?.033:.052);
        const pt=(d,z)=>[d*cos(a)-z*sin(a),d*sin(a)+z*cos(a)];
        k.line([pt(0,0),pt(.22*l,thickness),pt(l,0),pt(.17*l,-thickness),pt(0,0)],null,0,j%2?amber:ivory);
      }
      k.oval(0,0,r*.24,r*.24,'#fffada');
      k.oval(0,0,r*.14,r*.14,'#ffffff');
    });
  }
  function shock(k,age,size,energy,secondary=false){
    if(age<0||age>1)return;
    const u=1-(1-age)**3,r=size*u,alpha=energy*(1-ease(.16,1,age));
    const line=secondary?purple:mint;
    const c=k.c;c.save();c.scale(1.33,.79);c.rotate(-.07);
    k.fade(alpha,()=>{
      k.arc(0,0,r,0,tau,line+'33',16*(1-age)+.6);
      k.arc(0,0,r,0,tau,line,4.5*(1-age)+.8);
      k.arc(0,0,r*.92,0,tau,ivory,1.4);
      for(let j=0;j<11;j++){
        const a=j*tau/11+age*.72,b=a+.07+.27*rand(j,23),radius=(1.03+.19*rand(j,21))*r;
        k.arc(0,0,radius,a,b,line,j%2?1.9:4.7);
      }
    });
    c.restore();
  }
  function chips(k,age,size,energy,count=46){
    if(age<0||age>1)return;
    for(let i=0;i<count;i++){
      const a=tau*(i+rand(i,1))/count,d=size*(.54+.88*rand(i,21));
      const p=1-(1-age)**2,r=d*p;
      const x=1.24*r*cos(a),y=.78*r*sin(a)+size*.56*age*age;
      const fade=energy*(1-ease(.32+rand(i)*.27,1,age));
      const w=size*(.011+.016*rand(i,8))*(1-age*.74);
      const dx=1.24*d*cos(a)*(1-age),dy=.78*d*sin(a)*(1-age)+size*.56*age;
      if(!(i%5))fx.shard(k,x,y,atan2(dy,dx),w*4,w*1.88,i%2?amber:rose,fade);
      else k.spark(x,y,w,i%3?amber:rose,fade,dx*.14,dy*.14);
    }
  }
  function remnant(k,age,size,energy){
    if(age<0||age>1)return;
    for(let i=0;i<14;i++){
      const a=tau*i/14,r=size*(.21+.53*age)*(.65+.38*rand(i,6)),x=r*cos(a)*1.32,y=r*sin(a)*.67-size*.58*age*age;
      const width=size*(.13+.15*rand(i,17)+age*.095);
      const fade=.81*energy*ease(0,.19,age)*(1-ease(.24,1,age));
      cloud(k,x,y,width,age*3+i*8,i%2?'#47657a':'#5f5977',fade);
    }
  }
  const spans=[.42,.51,.73,1];
  m.hitClocks=(mode,elapsed,life)=>{
    const start=mode===0?[0,0,0,0]:[0,.045,.089,.235];
    return spans.map((len,i)=>(elapsed/life-start[i])/(len*(1-start[i])));
  };
  m.layerVisible=(layer,i)=>layer===0||layer===i+1;
  function burst(k,[mode,radius,life,brightness],t,s){
    const stack=s.fxKey==='impact',layer=stack?mode:0,tempo=stack?1:mode;
    const a=t%3-strike,energy=brightness/100;
    const clocks=m.hitClocks(tempo,a,life);
    const [x,y]=location,active=i=>m.layerVisible(layer,i);
    const intervals=[0,3].flatMap(b=>[[b+strike-.85,b+strike,aqua],[b+strike,b+strike+life,amber]]);
    const c=k.c;
    k.platform(360,344);k.dash([[x,94],[x,342]],'#d6eeff60');
    k.circle(x,y,radius*.98,'#a4d5e25c');
    c.save();c.translate(x,y);
    const charge=ease(-.85,0,a);
    k.gem(0,0,16+4*sin(2*t),aqua,.1*sin(t*PI));
    if(a<0){
      k.glow(0,0,radius*(.17+.47*charge),mint,energy*charge*.85);
      for(let i=0;i<23;i++){
        const b=tau*rand(i,12)+a*.75,f=fract(t*1.66+rand(i,6));
        const r=f*radius*.75;
        k.spark(r*cos(b),r*sin(b),2,mint,charge*(1-f),-cos(b)*10,-sin(b)*10);
      }
    }
    if(active(3))remnant(k,clocks[3],radius,energy);
    if(active(1))shock(k,clocks[1],radius,energy);
    if(tempo===2)shock(k,(a/life-.34)/.54,radius*.84,energy*.6,true);
    if(active(2))chips(k,clocks[2],radius,energy);
    if(active(0))core(k,clocks[0],radius,energy);
    c.restore();
    const seen=clocks.filter((u,j)=>active(j)&&u>=0&&u<1).length;
    const echo=tempo===2&&a/life>.34&&a/life<.88;
    k.tagged('Contact',x,71,ivory);
    if(k.guides&&a>=0){
      const labels=['Core','Ring','Chips','Smoke'];
      for(let i=0;i<4;i++){
        const live=clocks[i]>=0&&clocks[i]<1,on=active(i),color=on&&live?ivory:on?'#9eb9cf':'#647488';
        k.box(169+i*98,352,89,29,'#0a1a2bdf',5);
        k.word(labels[i],213+i*98,371,15,color,620,'center');
        if(on&&live)k.box(178+i*98,376,70*(1-clocks[i]),2.8,mint);
      }
    }
    const phase=a<-.85?'Ready':a<0?'Charging':a<life?'After contact':'Settled';
    return [phase+'  ·  '+(a>=0?'+':'')+a.toFixed(2)+' s',(seen+(echo?1:0))+' active hit layers',intervals];
  }
  draw.impact=draw.stagger=burst;

  m.anticipate=(t,length)=>clamp((t%3-1.5+length)/length);
  draw.charge=(k,[mode,duration,R],t)=>{
    const a=t%3-1.5,p=m.anticipate(t,duration),color=a<0?aqua:amber;
    const [x,y]=location;
    k.platform();k.gem(x,y,17+12*p*(1-ease(0,.64,a)),color,t*.52);
    k.circle(x,y,R,'#84bcc18a',1.8);
    if(a<0&&p>0){
      k.glow(x,y,R*.68,mint,p*.65);
      if(mode===0){
        const r=mix(R,26,p**1.55);
        k.arc(x,y,r,0,tau,mint,2+4*p);
        for(let i=0;i<10;i++)k.spark(x+r*cos(tau*i/10+t),y+r*sin(tau*i/10+t),2.6,ivory);
      }
      if(mode===1){
        k.arc(x,y,R*.86,0,tau,'#b3e9ee42',9);
        k.arc(x,y,R*.86,-PI/2,-PI/2+p*tau,mint,9);
        k.star(x+R*.86*sin(p*tau),y-R*.86*cos(p*tau),16,ivory);
      }
      if(mode===2){
        for(let i=0;i<6;i++){
          const start=i*tau/6-PI/2,alpha=clamp(p*6-i);
          k.arc(x,y,R*.89,start,start+tau/6-.09,alpha>=1?mint:'#6697aa80',10);
          if(alpha>0&&alpha<1)k.glow(x+R*.89*cos(start),y+R*.89*sin(start),27,amber,alpha);
        }
      }
      if(mode===3)for(let i=0;i<55;i++){
        const u=fract(t*2+rand(i,7)),a=tau*rand(i,4);
        const r=R*(1-u)*.89;
        k.spark(x+r*cos(a),y+r*sin(a),1.2+3*p,mint,p*(1-u**6),-cos(a)*(8+p*9),-sin(a)*(8+p*9));
      }
    }
    if(a>=0&&a<.86){
      k.c.save();k.c.translate(x,y);
      shock(k,a/.72,R,1);chips(k,a/.86,R,.92,25);core(k,a/.33,R,.83);
      k.c.restore();
    }
    k.tagged(a<0?round(100*p)+'% charged':a<=.86?'Triggered':'Recovery',360,371);
    return [a<0?'Contact in '+(-a).toFixed(2)+' s':'Time since contact  '+a.toFixed(2)+' s',duration.toFixed(2)+' s warning',[[1.5-duration,1.5,mint],[4.5-duration,4.5,mint]]];
  };

  m.contains=(mode,x,y,r)=>{
    if(mode===0)return hypot(x,y)<=r;
    if(mode===1)return hypot(x,y)<=r&&hypot(x,y)>=r*.52;
    if(mode===2)return hypot(x,y)<=r&&abs(atan2(y,x))<=PI/5;
    return x>=0&&x<=r&&abs(y)<=r*.32;
  };
  function footprint(c,mode,r){
    c.beginPath();
    if(mode<2){
      c.arc(0,0,r,0,tau);
      if(mode===1){c.moveTo(.52*r,0);c.arc(0,0,r*.52,0,tau,true)}
    }else if(mode===2){c.moveTo(0,0);c.arc(0,0,r,-PI/5,PI/5);c.closePath()}
    else c.rect(0,-.32*r,r,.64*r);
  }
  draw.area=(k,[mode,x,y,scale],t)=>{
    const r=178,shown=r*scale/100,c=k.c,contact=t%3-1.5;
    const hit=m.contains(mode,x,y,r),seen=m.contains(mode,x,y,shown);
    const col=contact<0?'#ff8b6a':'#ffce65';
    c.save();c.translate(318,220);c.scale(1,.68);
    footprint(c,mode,shown);
    c.fillStyle=col+'38';c.fill('evenodd');c.strokeStyle=col;c.lineWidth=4;c.stroke();
    if(contact<0){
      c.save();c.clip('evenodd');
      const p=1+contact/1.5;
      k.oval(0,0,p*shown,p*shown,col+'38',col+'8c',2);
      c.restore();
    }else if(contact<.64){
      k.fade(1-ease(0,.64,contact),()=>{
        footprint(c,mode,shown);
        c.strokeStyle=ivory;c.lineWidth=9;c.stroke();
      });
    }
    if(k.guides){
      footprint(c,mode,r);c.setLineDash([6,7]);c.strokeStyle=ivory;c.lineWidth=2;c.stroke();c.setLineDash([]);
      k.line([[0,0],[x,y]],'#d4f4f795',1.7);
    }
    k.oval(0,0,7,9,'#292d38',ivory,2);
    k.oval(x,y,15,12,'#293943',mint,2);
    c.restore();
    k.line([[318+x,220+y*.68],[318+x,192+y*.68]],ivory,2.1);
    k.gem(318+x,178+y*.68,12,contact>=0&&hit?rose:mint);
    k.tagged('Dashed boundary  ·  actual zone',360,68);
    k.tagged(seen===hit?'Marker agrees here':'Marker disagrees here',360,375,seen===hit?mint:amber);
    return ['Marked  '+(seen?'inside':'outside')+'  ·  tested  '+(hit?'inside':'outside'),contact<0?'Warning active':hit?'Affected':'Clear',[[0,1.5,rose],[3,4.5,rose]]];
  };
  function mono(color){
    const values=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    const value=round(values[0]*.299+values[1]*.587+values[2]*.114);
    return '#'+value.toString(16).padStart(2,'0').repeat(3);
  }
  draw.priority=(k,[mode,count,R,grey],t)=>{
    const x=360,y=223;
    const col=s=>grey?mono(s):s;
    const bg=col('#193653');
    k.box(48,70,624,295,bg,12);
    const c=k.c;c.save();c.clip();
    for(let i=0;i<count;i++){
      const p=70+580*rand(i,13)+12*sin(t*PI/1.5+i),q=91+252*rand(i,20)+15*sin(t*PI/3+i),r=15+29*rand(i,17);
      const near=hypot(p-x,q-y)<R+r+14;
      if(mode===3&&near)continue;
      const color=col(mode===1?'#8f9196':i%2?'#ef785d':'#4db4cd');
      k.fade(mode===0?.31:.86,()=>{
        k.oval(p,q,r,r,color+'2f',color,2.3);
        k.arc(p,q,r*.74,i+t,i+2+t,color,2);
        k.oval(p,q,3,3,color);
      });
    }
    const color=col(mode===0?'#fff5b0':'#fd7756');
    k.oval(x,y,R,R,color+'35',color,3.8);
    k.arc(x,y,.76*R,t,t+1.6,color,3);
    if(mode===2)for(let i=0;i<4;i++){
      const a=i*PI/2,c=cos(a),s=sin(a);
      const point=(r,w)=>[x+r*c-w*s,y+r*s+w*c];
      k.line([point(R+7,-12),point(R-10,0),point(R+7,12)],ivory,5);
    }
    k.oval(x,y,5,5,color);
    c.restore();
    k.circle(x,y,R+19,'#f8ffed52');
    k.tagged('Priority target',360,94,ivory);
    return [count+' ambient cues requested',grey?'Grayscale preview':'Color preview'];
  };

  // Contact directions are illustrated against the same flat edge. The
  // incidence arrow points toward the surface, and reflection preserves the
  // tangential component while reversing the normal component.
  m.returnAngle=(mode,angle)=>[-PI/2,-PI/2+angle,0,-PI/2-angle][mode];
  draw.rebound=(k,[mode,degrees,spread,reach],t)=>{
    const a=degrees*PI/180,center=m.returnAngle(mode,a),x=360,y=302;
    k.box(92,304,536,26,'#1d384d',4,'#6497ac',1.7);
    k.line([[92,304],[628,304]],ivory,2);
    k.dash([[x,y],[x,y-198]]);
    k.tagged('Normal',x,92);
    const dx=255*sin(a),dy=255*cos(a);
    k.arrow(x-dx,y-dy,dx,dy,aqua,2.5);
    for(let j=0;j<6;j++){
      const u=fract(t/1.2+j/6);
      k.spark(x-dx*(1-u),y-dy*(1-u),2,aqua,.67,dx*.04,dy*.04);
    }
    for(let i=0;i<62;i++){
      const offset=rand(i,23)-.5;
      const direction=min(0,max(-PI,center+(mode===2?-abs(offset):offset)*spread*PI/180));
      const u=fract(t*1.25+rand(i,3)),r=reach*(.54+.46*rand(i,15))*(1-(1-u)**1.8);
      k.spark(x+r*cos(direction),y+r*sin(direction),1.8+1.65*rand(i,13),amber,1-u*u,12*cos(direction),12*sin(direction));
    }
    k.glow(x,y,43,amber,.9);k.star(x,y,19,ivory,.85);
    k.tagged('Incoming motion in blue',360,368);
    return ['Incidence  '+degrees+'° from normal','Axis  '+round((center+PI/2)*180/PI)+'° from normal'];
  };
})();
