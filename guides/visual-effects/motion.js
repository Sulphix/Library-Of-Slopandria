// Space and motion in the foundry. At each scrub position, rebuild the
// exact sample from birth or integrate forwards from fixed initial conditions.
(() => {
  'use strict';
  const fx=window.guide.fx,{rand,noise,fract,clamp,mix,ease,tau,amber,mint,aqua,rose,ivory,purple}=fx;
  const {min,max,sin,cos,PI,floor,abs,round,exp,atan2,hypot,sqrt}=Math;
  const m=fx.models,draw=fx.scenes;
  m.ship=(t,r)=>360+r*sin(t*PI/3);
  m.jet=(t,r)=>m.ship(t,r)+72*sin(t*PI);
  m.vjet=(t,r)=>r*PI/3*cos(t*PI/3)+72*PI*cos(t*PI);
  m.space=(mode,t,b,r)=>{
    if(mode===0)return m.jet(b,r);
    if(mode===1)return m.jet(t,r);
    return m.jet(b,r)+m.ship(t,r)-m.ship(b,r);
  };
  m.inherit=(mode,t,b,r,scale)=>{
    if(mode===0)return m.jet(b,r)+scale*m.vjet(b,r)*(t-b);
    if(mode===1)return m.jet(b,r)+scale*(m.jet(t,r)-m.jet(b,r));
    // Integrate an exponentially fading contribution over the particle's age.
    return m.jet(b,r)+scale*m.vjet(b,r)*(1-exp(-2.2*(t-b)))/2.2;
  };
  function carriage(k,[mode,span,life,percent],t,velocity){
    const base=m.ship(t,span),tip=m.jet(t,span),track=325;
    const project=b=>velocity?m.inherit(mode,t,b,span,percent/100):m.space(mode,t,b,span);
    k.box(58,track+26,604,6,'#628392',2);
    k.box(58,track+32,604,9,'#0e2032',3);
    for(const x of [-72,72])k.oval(base+x,track+17,10,10,'#13283d','#5e91aa',3);
    k.box(base-95,track-5,190,20,'#345e76',6,'#7fa2ae',2);
    k.box(base-77,track,154,6,'#18273a',2);
    k.box(base-3,track+6,6,8,amber,1);
    k.box(tip-11,track-18,22,22,'#ac6549',3);k.gem(tip,track-23,12,mint);
    const path=[];
    for(let i=0;i<64;i++){
      const u=i/64,b=t-u*life;
      path.push([project(b),288-u*189]);
    }
    k.dash(path,'#c7e9f4b0');
    for(let i=0;i<65;i++){
      const a=fract(t/life+rand(i,18)),b=t-a*life,x=project(b)+(rand(i,1)-.5)*(9+21*a);
      const y=288-a*189;
      k.spark(x,y,1.8+2.6*rand(i,5),a>.6?amber:mint,1-a**3,0,-6);
    }
    k.tagged('Carriage',base,384,amber);
    k.arrow(tip,288,m.vjet(t,span)*.12,0,mint,2);
    const d=project(t-life*.5)-tip;
    return ['Half-life offset  '+round(d)+' px from nozzle',round(m.vjet(t,span))+' px/s nozzle'];
  }
  draw.space=(k,v,t)=>carriage(k,v,t,false);
  draw.inheritance=(k,v,t)=>carriage(k,v,t,true);

  m.jetPath=(mode,a,v,angle,k)=>{
    const x=v*cos(angle),y=v*sin(angle);
    // Initial speed and heading refer to release. Limit gives an immediate
    // ideal clamp. The other models apply a position offset over elapsed time.
    const dist=mode===0?a:mode===1?(1-exp(-k*a))/k:mode===2?min(1,80*k/v)*a:a;
    const gravity=mode===1?124*(a-dist)/k:62*a*a;
    return [x*dist+(mode===3?60*k*a*a:0),y*dist+gravity];
  };
  draw.resistance=(k,[mode,speed,k0],t)=>{
    const power=k0/100,tracks=9,ox=190,oy=317;
    k.platform(ox,oy+12,.72);
    for(let j=0;j<tracks;j++){
      const angle=-1.24+j*.075;
      const pos=a=>{
        const [x,y]=m.jetPath(mode,a,speed,angle,power);
        return [ox+x,oy+y];
      };
      if(k.guides&&j%4===0)k.dash(Array.from({length:44},(_,i)=>pos(i*.05)));
      for(let i=0;i<14;i++){
        const a=fract(t/2.1+rand(j*14+i,2))*2.1,[x,y]=pos(a),[x0,y0]=pos(a-.049);
        k.spark(x,y,1.8+rand(j*14+i,3)*2.1,j%2?rose:amber,1-ease(1.38,2.1,a),x-x0,y-y0);
      }
    }
    k.gem(ox,oy,12,mint);
    const peak=m.jetPath(mode,1,speed,-.94,power);
    k.tagged('At 1 s',ox+peak[0],oy+peak[1]-28);
    k.circle(ox+peak[0],oy+peak[1],10);
    return ['Middle ray  ·  '+round(peak[0])+' px across in 1 s',['Free arc','Exponential drag','Launch cap '+round(80*power)+' px/s','Wind '+round(120*power)+' px/s²'][mode]];
  };

  m.flow=(mode,x,y,s)=>{
    const dx=x-360,dy=y-218,r=max(6,hypot(dx,dy));
    if(mode===0)return [-s*dx/r,-s*dy/r];
    if(mode===1)return [s*dx/r,s*dy/r];
    if(mode===2)return [-s*dy/r,s*dx/r];
    return [s*(-dy-.53*dx)/r,s*(dx-.53*dy)/r];
  };
  function advect(pos,f,start,duration,dt){
    let [x,y]=pos,t=0;
    while(t<duration-1e-8){
      const h=min(dt,duration-t);
      const [u,v]=f(x,y,start+t);
      const [a,b]=f(x+.5*h*u,y+.5*h*v,start+t+h*.5);
      x+=h*a;y+=h*b;t+=h;
    }
    return [x,y];
  }
  m.advect=advect;
  draw.fields=(k,[mode,speed,count],t)=>{
    const f=(x,y)=>m.flow(mode,x,y,speed);
    if(k.guides)for(let y=91;y<=350;y+=42)for(let x=112;x<=620;x+=42){
      const [u,v]=f(x,y);
      k.arrow(x-u*.09,y-v*.09,u*.18,v*.18,'#8ee1e6a8');
    }
    k.glow(360,218,101,mode===1?amber:aqua,.38);
    for(let i=0;i<count;i++){
      const u=fract(t/2.2+rand(i,5)),angle=rand(i,10)*tau;
      const r=mode===1?6+rand(i,1)*18:77+rand(i,1)*64;
      const [x,y]=advect([360+r*cos(angle),218+r*sin(angle)],f,t-u*2.2,u*2.2,1/45);
      const [vx,vy]=f(x,y),col=cos(angle)>.2?amber:mint;
      k.spark(x,y,2.6,col,(1-u**4)*ease(0,.1,u),vx*.103,vy*.103);
    }
    k.gem(360,218,13,ivory,t*.8);
    return [count+' tracers  ·  midpoint integration',['Inward flow','Outward flow','Tangential flow','Inward spiral'][mode]];
  };

  // f = perpendicular gradient of a smooth scalar potential is divergence
  // free before discretization. Use an analytic periodic potential so that
  // tests can distinguish this property from merely adding random motion.
  m.eddy=(mode,x,y,t,w,s)=>{
    const a=x*tau/w+t*.65,b=y*tau/w-t*.38;
    if(mode===0)return [s*(2*rand(floor(x/w),floor(y/w))-1),s*(2*rand(floor(x/w)+123,floor(y/w))-1)];
    if(mode===1)return [s*(2*noise(x/w+t*.27,y/w)-1),s*(2*noise(17+x/w,y/w-t*.25)-1)];
    const curl=(a,b)=>[sin(a)*cos(b),-cos(a)*sin(b)];
    const [dx,dy]=curl(a,b);
    if(mode===2)return [s*dx,s*dy];
    const [u,v]=curl(2*a+.41,2*b+1.23),[q,z]=curl(4*a+1.12,4*b+.83);
    return [s*(dx+.5*u+.25*q),s*(dy+.5*v+.25*z)];
  };
  draw.turbulence=(k,[mode,w,speed],t)=>{
    const flow=(x,y,t)=>m.eddy(mode,x,y,t,w,speed);
    if(k.guides)for(let y=85;y<374;y+=31)for(let x=71;x<660;x+=31){
      const [dx,dy]=flow(x,y,t);k.arrow(x,y,dx*.14,dy*.14,'#98ebeb9b',1.45);
    }
    for(let i=0;i<218;i++){
      const a=fract(t/1.94+rand(i,11))*1.94;
      const p=[137+443*rand(i,22),120+185*rand(i,8)];
      const [x,y]=advect(p,flow,t-a,a,1/40),[u,v]=flow(x,y,t);
      k.spark(x,y,2+1.1*rand(i,9),i%4?mint:amber,(1-ease(1.4,1.94,a))*ease(0,.25,a),u*.111,v*.111);
    }
    k.tagged('Field scale  '+w+' px',360,375);
    return [['Random cells','Continuous noise','Single curl field','Three curl scales'][mode],'218 tracers'];
  };

  const grav=320;
  m.hit=vy=>(-vy+sqrt(vy*vy+2*grav*147))/grav;
  m.contact=(mode,t,vx,vy,restitution)=>{
    const hit=m.hit(vy),elapsed=max(0,t-hit),x=129+vx*min(t,hit),fall=vy+grav*hit;
    if(t<hit)return [x,180+vy*t+grav*t*t/2,'air'];
    if(mode===3)return [x,327,'dead'];
    if(mode===2)return [x,327,'stuck'];
    if(mode===1)return [x+vx*(1-exp(-2*elapsed))/2,327,'slide'];
    const h=max(0,fall*restitution*elapsed-.5*grav*elapsed*elapsed);
    return [x+vx*min(elapsed,2*fall*restitution/grav),327-h,h?'bounce':'landed'];
  };
  m.bolts=(n,speed)=>Array.from({length:n},(_,i)=>[speed*(.64+.39*rand(i,3)),-19-94*rand(i,5)]);
  draw.collision=(k,[mode,speed,n],t)=>{
    k.box(46,331,628,13,'#152432',3,'#789eb0',1.5);
    k.line([[46,330],[674,330]],'#f7dba4',2);
    k.gem(129,180,13,mint);
    const b=m.bolts(n,speed),first=m.hit(b[0][1]),at=fract(t/3)*3;
    let count=0,hits=0;
    k.tagged('First sample at '+first.toFixed(2)+' s',129,122);
    const curve=[];
    for(let i=0;i<46;i++){
      const [x,y,state]=m.contact(mode,i/20,...b[0],.57);
      if(state!=='dead')curve.push([x,y]);
    }
    k.dash(curve);
    for(let i=0;i<n;i++){
      const a=at-i*.62/n;if(a<0)continue;
      const [x,y,state]=m.contact(mode,a,...b[i],.57);
      const dt=a-m.hit(b[i][1]);
      if(dt>=0)hits++;
      if(dt>0&&dt<.2)k.glow(129+b[i][0]*m.hit(b[i][1]),326,22,rose,.6);
      if(state==='dead')continue;
      count++;
      k.spark(x,y,3,state==='air'?ivory:amber,1-ease(2.4,3,at));
    }
    return [hits+' contacts  ·  '+count+' retained',['Bounce once','Slide to rest','Fix on contact','Remove on contact'][mode],[first,first+3]];
  };

  m.gate=(mode,x,lo,hi,r)=>{
    const inside=x>=lo&&x<=hi;
    if(mode===0)return inside;
    if(mode===1)return !inside;
    if(mode===2)return x>=lo&&x<lo+r;
    return x>=hi&&x<hi+r;
  };
  draw.trigger=(k,[mode,w,speed],t)=>{
    const low=360-w/2,high=360+w/2;
    k.box(low,95,w,253,'#67cfad1f',16,'#7dddd5',2);
    k.tagged('Enter',low,80);k.tagged('Exit',high,80);
    k.arrow(78,352,560,0);
    let count=0;
    for(let i=0;i<83;i++){
      const x=59+fract(t*speed/602+rand(i,15))*602,y=123+rand(i,8)*189;
      const on=m.gate(mode,x,low,high,.16*speed);
      if(on)count++;
      k.spark(x,y,on?4.1:2.4,on?amber:aqua,on?1:.48,11,0);
    }
    return [count+' gold  ·  '+(83-count)+' blue',mode<2?'Continuous test':'Reaction lasts 0.16 s'];
  };

  m.children=(mode,i,launch,vx,vy)=>{
    const hit=m.hit(vy),a=mode===0?0:mode===1?hit:1.75;
    const [x,y]=m.contact(0,a,vx,vy,.57);
    return {i,x,y,b:launch+a};
  };
  draw.events=(k,[mode,n,spread],t)=>{
    const parents=m.bolts(5,219),at=t%3,events=[];
    k.line([[50,330],[670,330]],'#778c9c',2);
    k.gem(129,180,14,amber);
    let children=0;
    for(const [i,[vx,vy]] of parents.entries()){
      const launch=i*.15,a=at-launch;
      const ev=m.children(mode,i,launch,vx,vy);
      events.push(ev.b,3+ev.b);
      if(a>=0&&a<1.75){
        const [x,y]=m.contact(0,a,vx,vy,.57);
        k.spark(x,y,5,amber);k.star(x,y,12,ivory,1,t*3);
      }
      const dt=at-ev.b;
      if(dt<0||dt>=.58)continue;
      k.circle(ev.x,ev.y,12,'#b4d7de86');
      for(let j=0;j<n;j++){
        const a=-PI*rand(i*n+j,25),r=dt*spread*(.43+.75*rand(i*n+j,7));
        const x=ev.x+r*cos(a),y=ev.y+r*sin(a)+dt*dt*122;
        k.spark(x,y,2.9,mint,1-(dt/.58)**2,6*cos(a),6*sin(a));children++;
      }
    }
    k.tagged('Gold parent · teal children',360,90);
    return [children+' children alive',['Birth event','First collision','End of life'][mode],events];
  };
})();
