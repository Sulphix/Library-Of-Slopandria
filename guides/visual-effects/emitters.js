// Emission, initialization and coordinate frames. Every sample can be
// reconstructed from its event number. Lengths are measured in stage pixels.
(() => {
  'use strict';
  const fx=window.guide.fx,{rand,fract,clamp,mix,ease,tau,amber,mint,aqua,rose,ivory,purple}=fx;
  const {min,max,sin,cos,PI,floor,ceil,acos,abs,round,exp,atan2,hypot,sqrt}=Math;
  const m=fx.models,draw=fx.scenes;
  m.births=(mode,budget)=>{
    const events=[];
    for(let i=0;i<budget*2;i++){
      const n=floor(i/budget),f=(i%budget+.5)/budget;
      const at=[f,acos(1-2*f)/PI,(floor(4*f)+.5)/4,sqrt(f)][mode];
      events.push(3*(at+n));
    }
    return events;
  };
  m.shuttle=t=>360-256*cos(t*PI/3);
  draw.emission=(k,[mode,budget,life,lift],t)=>{
    const e=m.births(mode,budget);
    const x=m.shuttle(t),y=300;
    k.dash([[80,y],[640,y]]);
    k.arrow(x,y+47,-36*cos(PI/2+t*PI/3),0,mint,2);
    if(k.guides)for(const b of e.slice(0,budget)){
      const bx=m.shuttle(b);
      k.line([[bx,316],[bx,325]],'#b2ebce9a',1.8);
    }
    let live=0;
    for(const [i,b] of e.entries()){
      const a=t-b;if(a<0||a>=life)continue;
      const u=a/life,r=rand(i,4),p=m.shuttle(b)+(rand(i,9)-.5)*7*u;
      const h=lift*(.67+.33*r),v=y-15-a*h;
      k.spark(p,v,2.7+1.6*rand(i,3),i%4?amber:rose,1-u*u,0,-6);
      if(i%11===1)k.star(p,v,10,ivory,1-u);
      live++;
    }
    k.gem(x,y,15,mint,.14*sin(t*PI/3));
    k.tagged('Birth positions · first pass',360,371);
    return [live+' live  ·  '+budget+' births per crossing',round(abs(256*PI/3*sin(t*PI/3)))+' px/s source',e];
  };

  m.startup=([mode,rate,life,lead],t)=>{
    const start=[0,-lead,lead][mode],events=[];
    for(let i=ceil(start*rate);i<6*rate;i++){
      const b=i/rate;events.push({b,i,a:t-b,u:(t-b)/life});
    }
    return events;
  };
  draw.startup=(k,v,t)=>{
    const [mode,rate,life,lead]=v,e=m.startup(v,t);
    k.platform();k.gem(360,316,13,mint);
    let live=0;
    for(const {a,u,i,b} of e){
      if(u<0||u>=1)continue;
      const x=360+sin(7*u+i*.62)*(9+51*u)+28*u;
      const y=315-a*(58+25*rand(i,5));
      k.spark(x,y,2.6+1.3*rand(i,2),b<0?rose:mint,1-u**4,0,-6);
      live++;
    }
    k.tagged(['Fresh start','Older sparks in coral','Waiting before launch'][mode],360,85);
    const phases=[0,-lead,lead];
    return [live+' live  ·  '+round(rate*life)+' at steady flow','First tick  '+phases[mode]+' s',e.map(ev=>ev.b)];
  };
  // Uniform by angle on a rim. Uniform by area between two radii.
  m.disk=(i,inner,outer)=>{
    const a=rand(i,3)*tau,r=sqrt(mix(inner*inner,outer*outer,rand(i,7)));
    return [r*cos(a),r*sin(a)];
  };
  m.origin=(mode,i)=>{
    const [x,y]=m.disk(i,mode===4?86:0,113);
    const p=tau*rand(i,4);
    if(!mode)return [0,0];
    if(mode===1)return [226*(rand(i,6)-.5),0];
    if(mode===2)return [113*cos(p),113*sin(p)];
    return [x,y];
  };
  draw.origins=(k,[mode,count,lift],t)=>{
    const x=360,y=229;
    if(mode===0)k.circle(x,y,9);
    if(mode===1)k.dash([[247,y],[473,y]]);
    if(mode>=2)k.circle(x,y,113);
    if(mode===4)k.circle(x,y,86);
    for(let i=0;i<count;i++){
      const u=fract(t/1.76+rand(i,5)),[ox,oy]=m.origin(mode,i);
      const a=x+ox,b=y+oy;
      if(k.guides&&i%2===0)k.oval(a,b,1.9,1.9,'#94d7df77');
      const vx=(rand(i,1)-.5)*64;
      k.spark(a+u*vx,b-lift*u,2+1.8*rand(i,7),i%3?amber:ivory,1-u**3,3*u*vx/30,-5);
    }
    k.tagged('Birth sample',143,256,'#b3f0ef');
    k.dash([[196,250],[mode===0?350:250,228]]);
    return [count+' particles  ·  '+lift+' px rise',['Single point','Straight segment','Outer edge','Even area density','Hollow middle'][mode]];
  };

  // Orthographic turntable. The same rotation applies to points and guides.
  const turn=(p,yaw,pitch)=>{
    const [x,y,z]=p,a=x*cos(yaw)+z*sin(yaw),b=-x*sin(yaw)+z*cos(yaw);
    return [a,y*cos(pitch)-b*sin(pitch),y*sin(pitch)+b*cos(pitch)];
  };
  m.volume=(mode,i,R)=>{
    const a=rand(i,20)*tau,u=2*rand(i,21)-1,r=mode===0?R:mode===1?R*Math.cbrt(rand(i,22)):R*sqrt(rand(i,22));
    if(mode===3)return [u*R,(rand(i,23)*2-1)*R,(rand(i,24)*2-1)*R];
    if(mode===2)return [r*cos(a),R*u,r*sin(a)];
    const h=sqrt(max(0,1-u*u))*r;
    return [h*cos(a),r*u,h*sin(a)];
  };
  draw.volumes=(k,[mode,n,pitch,slice],t)=>{
    const yaw=.32+t*tau/6,R=mode===3?83:104,polar=pitch*PI/180;
    const project=p=>turn(p,yaw,polar);
    let shown=0;const points=[];
    for(let i=0;i<n;i++){
      const v=m.volume(mode,i,R);
      if(abs(v[2])>R*slice/100)continue;
      points.push(project(v));shown++;
    }
    const edge=(a,b)=>{const [x,y]=project(a),[X,Y]=project(b);k.dash([[360+x,219+y],[360+X,219+Y]],'#b2d8e38c')};
    if(k.guides){
      if(mode===3){
        for(let i=0;i<8;i++){
          const a=[1,2,4].map(q=>(q&i?1:-1)*R);
          for(let j=0;j<3;j++)if(a[j]<0){const b=[...a];b[j]=R;edge(a,b)}
        }
      }else{
        const circle=(r,y)=>k.dash(Array.from({length:49},(_,i)=>{
          const a=tau*i/48,[x,v]=project([r*cos(a),y,r*sin(a)]);
          return [360+x,219+v];
        }));
        if(mode===2){
          for(const y of [-R,R])circle(R,y);
          for(const x of [-R,R])edge([x,-R,0],[x,R,0]);
        }else{k.circle(360,219,R,'#b2d8e38c');circle(R,0)}
      }
      k.tagged('Object depth  ±'+slice+'%',360,382);
    }
    for(const [x,y,z] of points.sort((a,b)=>a[2]-b[2])){
      const h=clamp(.5+z/(R*2.7));
      k.spark(360+x,219+y,1.3+h*2.2,z>0?amber:aqua,.3+.7*h);
    }
    return [shown+' of '+n+' visible  ·  orthographic','Near gold  /  far blue'];
  };
  // Four triangular panels on an asymmetric kite. Repeated indices shared by
  // adjacent faces are intentionally stored only once in the vertex array.
  const faces=[[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
  m.kite=bend=>[[360,84],[533,220],[360,346],[187,220],[360+bend,186]];
  m.area=([a,b,c])=>abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
  m.surface=(mode,i,vertices)=>{
    const tris=faces.map(f=>f.map(n=>vertices[n]));
    if(mode===0)return vertices[floor(rand(i,3)*vertices.length)];
    const weights=tris.map(f=>mode===2?m.area(f):1);
    let target=rand(i,2)*weights.reduce((a,b)=>a+b,0),face=0;
    while(face<weights.length-1&&target>weights[face])target-=weights[face++];
    const [a,b,c]=tris[face],f=sqrt(rand(i,5)),g=rand(i,6);
    return a.map((n,j)=>mix(n,mix(b[j],c[j],g),f));
  };
  draw.surface=(k,[mode,n,bend],t)=>{
    const v=m.kite(bend);
    for(const [i,face] of faces.entries()){
      const p=face.map(j=>v[j]);
      k.line([...p,p[0]],'#a6e2df8c',1.2,['#31758499','#12395395','#24556ab2','#143851a5'][i]);
    }
    for(const p of v)k.gem(...p,5.5,mint);
    for(let i=0;i<n;i++){
      const [x,y]=m.surface(mode,i,v),u=fract(.67*t+rand(i,9));
      k.spark(x+15*(rand(i,13)-.5)*u,y-22*u,1.8+1.3*rand(i,4),amber,1-u**3);
    }
    const fraction=m.area(faces[0].map(i=>v[i]))/(346-84)/173;
    k.tagged('Panel 1',561,134);
    k.dash([[526,131],[(v[4][0]+533+360)/3,164]]);
    return ['Panel 1  ·  '+round(100*fraction)+'% of area',['Vertices only','25% face probability',round(100*fraction)+'% face probability'][mode]];
  };

  m.angle=(mode,i,n)=>tau*[rand(i,2),(i+.5)/n,(i+rand(i,2))/n,fract(.38196601125*i)][mode];
  draw.sampling=(k,[mode,n,width],t)=>{
    const x=360,y=222,r=width*.5,count=min(n,1+floor(n*fract(t/3)*1.3));
    k.circle(x,y,r,'#82cbd18a');
    for(let i=0;i<n;i++){
      const a=m.angle(mode,i,n)-PI/2;
      if(k.guides&&mode===2){
        const b=tau*i/n-PI/2;
        k.dash([[x+r*.62*cos(b),y+r*.62*sin(b)],[x+1.1*r*cos(b),y+1.1*r*sin(b)]],'#b1d5db60');
      }
      const dx=cos(a),dy=sin(a);
      if(i>=count){
        if(k.guides)k.oval(x+dx*r,y+dy*r,2,2,'#b4e9e9a1');
        continue;
      }
      const h=1+.09*sin(t*tau-i*.7);
      k.line([[x+.35*r*dx,y+.35*r*dy],[x+h*r*dx,y+h*r*dy]],'#75dcdc65',2.2);
      k.spark(x+h*r*dx,y+h*r*dy,3.8,i===count-1?rose:mint,1,dx*r*.27,dy*r*.27);
    }
    k.gem(x,y,15,amber);
    return [count+' of '+n+' directions filled',['Independent draws','Even angle steps','One draw per sector','137.5° per step'][mode]];
  };
  m.direction=(mode,a,i,x,y,target)=>{
    if(mode===0)return -PI/2;
    if(mode===1)return atan2(sin(a)/63,cos(a)/145);
    if(mode===2)return atan2(y-238,x-360);
    if(mode===3)return atan2(target[1]-y,target[0]-x);
    return rand(i,26)*tau;
  };
  draw.direction=(k,[mode,n,distance],t)=>{
    const goal=[518,89],x0=360,y0=238;
    if(k.guides)k.oval(x0,y0,145,63,null,'#8de6da8a',1.5);
    if(mode===3)k.gem(...goal,11,rose);
    for(let i=0;i<n;i++){
      const a=tau*i/n,x=x0+145*cos(a),y=y0+63*sin(a),u=fract(t*.65+rand(i,3));
      const b=m.direction(mode,a,i,x,y,goal),dx=cos(b),dy=sin(b);
      if(k.guides&&i%4===0)k.arrow(x,y,dx*27,dy*27,'#83ecdb88');
      k.spark(x+distance*u*dx,y+distance*u*dy,3.4,amber,1-u**3,dx*11,dy*11);
    }
    return ['Ellipse  ·  '+n+' launch points',distance+' px travel'];
  };

  m.ranges=(mode,i,cycle)=>{
    const a=rand(i,21),b=rand(i,23),c=rand(cycle,12);
    return [[a,b],[a,a],[a,1-a],[c,b]][mode];
  };
  draw.coupling=(k,[mode,n,speed],t)=>{
    k.platform(360,344);k.gem(360,323,11);
    const i0=floor(t*n/2);
    for(let i=i0-n+1;i<=i0;i++){
      const u=(t*n/2-i)/n;
      const [a,b]=m.ranges(mode,i,floor(i*4/n));
      const dy=-speed*(.32+.68*a),dx=(rand(i,6)-.5)*226;
      k.spark(360+dx*u,315+dy*u,1.75+5*b,a>.54?amber:mint,1-u**4);
    }
    if(k.guides){
      k.box(504,115,176,160,'#09162bc0',10);
      k.dash([[523,145],[523,251],[665,251]]);
      for(let i=i0-n+1;i<=i0;i++){
        const [a,b]=m.ranges(mode,i,floor(i*4/n));
        k.oval(526+131*a,247-96*b,2.1,2.1,a>.54?amber:mint);
      }
      k.word('Size ↑',520,139,14,ivory);k.word('Speed →',592,268,14,ivory);
    }
    return [n+' floating lights  ·  fast in gold',['Independent attributes','Shared random draw','Inverted draw','Speed per batch'][mode]];
  };
})();
