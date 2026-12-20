// Position-space edits and repeatable joint poses. The default frame
// is the maximum deformation so the study remains useful while paused.
(() => {
  'use strict';
  const M=window.meshLab;
  const {tau,pi,rad,sin,cos,hypot,sqrt,min,max,abs,list,add,sub,mul,dot,cross,unit,mix,mean,
    dist,turn,spin,tilt,polar,clamp,normal,center,key,walk,mesh,vertex,face,rim,bridge,block,loft,box,
    ring,lathe,grid,append,remap,compact,weld,inspect,other,fan,cornerNormals,triangulate,refine,
    loopRefine,repeat,extrude,shell,study,models}=M;
  const smooth=x=>x*x*(3-2*x);
  function radialPatch(n=22){
    return grid(n,n,(u,v)=>[3.4*u-1.7,0,1.7-3.4*v]);
  }
  function disk(m,size){
    m.guides=list(48,i=>[polar(size,tau*i/48,.013),polar(size,tau*(i+1)/48,.013)]);
  }
  models.falloff=(type,radius,height)=>{
    const m=radialPatch(),r=radius/100,h=height/100;
    const weight=x=>[1-x,smooth(1-x),sqrt(max(0,1-x*x)),sqrt(1-x),1-sqrt(max(0,2*x-x*x))][type];
    m.p=m.p.map(([x,_,z])=>[x,h*weight(min(1,hypot(x,z)/r)),z]);
    disk(m,r);m.pins.add((m.p.length-1)/2);
    return study(m,'Radius '+r.toFixed(2),'At half radius · '+(100*weight(.5)).toFixed(1)+'% lift',2.08,
      {at:[0,.41,0],camera:[23,23]});
  };
  models.brush=(type,radius,power)=>{
    const m=radialPatch(),r=radius/100,s=power/100;
    m.p=m.p.map(([x,_,z])=>[x,.57*cos(1.46*x)*cos(1.46*z),z]);
    const info=inspect(m);
    let active=0;
    m.p=m.p.map((p,i)=>{
      const [x,y,z]=p,w=s*smooth(max(0,1-hypot(x,z)/r));
      if(!w)return p;
      active++;
      const n=unit(mean(info.around[i].map(j=>info.normals[j])));
      if(type===0)return add(p,mul(n,w*.69));
      if(type===1)return mix(p,[x,.14,z],w);
      if(type===2)return add(p,[.74*w,.21*w,0]);
      if(type===3)return [x*(1-.82*w),y,z*(1-.82*w)];
      return [x*(1-.72*w),y-.86*w,z*(1-.72*w)];
    });
    const centerIndex=(m.p.length-1)/2;
    m.pins.add(centerIndex);
    return study(m,'Gold brush center',active+' vertices inside brush',2.23,{camera:[31,27],at:[0,.14,0]});
  };
  models.mask=(type,width,strength)=>{
    const m=radialPatch(20),r=width/100;
    const w=([x,_,z])=>type===0?(x>0?1:0):type===1?(x/3.4+.5):z<0?1:.25;
    m.f.forEach((f,i)=>{if(w(center(m,f))<.5)m.t[i]=2});
    m.p=m.p.map((p,i)=>{
      const [x,_,z]=p;
      return [x,strength/100*smooth(max(0,1-hypot(x,z)/r))*w(p),z];
    });
    disk(m,r);
    return study(m,'Dark side protected','Highest point '+max(...m.p.map(p=>p[1])).toFixed(2),2.02,
      {camera:[31,26],at:[0,.25,0]});
  };
  models.transform=(type,strength,count)=>{
    const rows=list(count+1,i=>block(.58,3*i/count-1.5,.51));
    const m=loft(rows,true,(i,j)=>i===0?1:0);
    const s=strength/100;
    m.p=m.p.map(([x,y,z])=>{
      const u=(y+1.5)/3;
      if(type===0)return turn([x,y,z],s*pi*u);
      if(type===1){
        const r=2/s,a=y/r;
        return [r*(cos(a)-1)+x*cos(a),(r+x)*sin(a),z];
      }
      if(type===2)return [x*(1-.84*s*u),y,z*(1-.84*s*u)];
      if(type===3)return [x+.67*s*y,y,z];
      const width=1-.52*s*(1-(2*u-1)**2);
      return [x*width,y*(1+.25*s),z*width];
    });
    return study(m,'Gold side strip',count+' vertical spans',2.07,{camera:[29,18]});
  };
  models.stack=(type,angle,levels)=>{
    let m=loft([block(.83,-1.26,.68),block(.83,1.26,.68)],true,i=>i===0?1:0);
    const twist=q=>{
      q.p=q.p.map(p=>turn(p,(p[1]+1.26)/2.52*rad*angle));return q;
    };
    const split=q=>repeat(q,levels,x=>refine(x,false));
    m=type===0?split(twist(m)):twist(split(m));
    const middle=m.p.filter(p=>abs(p[1])<.001);
    const radius=max(...middle.map(([x,y,z])=>hypot(x,z)));
    return study(m,'Same face count','Midpoint radius '+radius.toFixed(2),1.85,{camera:[29,16]});
  };
  function basis(t,degree){
    return degree===1?[1-t,t]:degree===2?[(1-t)**2,2*t*(1-t),t*t]:
      [(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3];
  }
  models.lattice=(type,distance,bands)=>{
    const d=distance/100,n=type+1,rows=list(bands+1,i=>ring(.63,2.4*i/bands-1.2,12));
    const m=loft(rows,true,(i,j)=>i===10?1:0);
    // Tensor product with a single upper-right control column displaced
    // equally at the front and back. The two depth basis weights sum to one.
    m.p=m.p.map(([x,y,z])=>{
      const q=basis((x+.86)/1.72,n)[n]*basis((y+1.32)/2.64,n)[n];
      return [x+d*q,y,z];
    });
    m.guides=[];
    const p=(i,j)=>[1.72*i/n-.86+(i===n&&j===n?d:0),2.64*j/n-1.32,.68];
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
      if(i<n)m.guides.push([p(i,j),p(i+1,j)]);
      if(j<n)m.guides.push([p(i,j),p(i,j+1)]);
    }
    return study(m,'Gold front cage','At center · '+(d*(.25**n)).toFixed(3)+' shift',2.04,
      {camera:[-14,13],at:[.42,0,0]});
  };
  models.conform=(type,offset,radius)=>{
    const tiltAngle=12;
    const m=grid(10,8,(u,v)=>[2*u-1,1.56*v-.78,2.25+(2*u-1)*Math.tan(tiltAngle*rad)]);
    const R=radius/100,h=offset/100;
    const source=m.p;
    m.p=source.map(p=>{
      if(type===1)return mul(unit(p),R+h);
      const D=type===0?[0,0,-1]:[sin(tiltAngle*rad),0,-cos(tiltAngle*rad)];
      const b=dot(p,D),delta=b*b-dot(p,p)+R*R;
      if(delta<0)return p;
      return mul(add(p,mul(D,-b-sqrt(delta))),1+h/R);
    });
    const plane=grid(10,8,(u,v)=>[2*u-1,1.56*v-.78,0]);
    const bounds=inspect(plane).boundary;
    m.guides=bounds.map(({a,b})=>[source[a],source[b]]);
    for(const i of [0,10,88,98])m.guides.push([source[i],m.p[i]]);
    // A reference arc shows the target at Y=0.
    for(let j=0;j<40;j++){
      const p=i=>[sin((i-20)*.058)*R,0,cos((i-20)*.058)*R];
      m.guides.push([p(j),p(j+1),[148,218,216]]);
    }
    const hits=m.p.filter((p,i)=>p!==source[i]).length;
    return study(m,'Gold source · cyan arc',hits+' of '+m.p.length+' points projected',1.73,
      {camera:[-49,19],at:[0,0,1.35]});
  };
  models.displace=(type,amplitude,bands)=>{
    const m=lathe(list(bands+1,j=>[.83+.28*cos(tau*j/bands),2.36*j/bands-1.18]),24,false);
    const info=inspect(m);
    m.p=m.p.map((p,i)=>{
      const [x,y,z]=p;
      const s=amplitude/100*(.48+.52*cos(6*Math.atan2(z,x)+3*y));
      const d=type===0?[0,1,0]:type===1?unit([x,0,z]):unit(mean(info.around[i].map(j=>info.normals[j])));
      return add(p,mul(d,s));
    });
    return study(m,'One displacement field',bands+' bands · 24 samples around',1.95,{camera:[32,24]});
  };
  // The sleeve runs horizontally, with two bones sharing the origin.
  const sleeve=(xs,r=.34)=>loft(xs.map(x=>ring(r,x,12).map(p=>spin(p,-pi/2))),true,(i,j)=>i===10||i===11?1:0);
  const xSamples=n=>list(n+1,i=>3.6*i/n-1.8);
  const phase=t=>.5+.5*cos(tau*t/4);
  const band=(x,w)=>clamp((x/w+1)/2,0,1);
  function arm(m,angle,weight){
    m.p=m.p.map(p=>spin(p,angle*weight(p[0])));
    m.guides=[[[-1.8,0,0],[0,0,0]],[[0,0,0],spin([1.8,0,0],angle)]];
    return m;
  }
  models.hinge=(type,angle,radius,t=0)=>{
    const w=.85,a=rad*angle*phase(t);
    const m=sleeve(xSamples(18),radius/100);
    arm(m,a,x=>type===0?Number(x>0):type===1?band(x,w):smooth(band(x,w)));
    return study(m,'Bones in X-ray',Math.round(angle*phase(t))+'° bend',1.93,
      {camera:[19,6],at:[0,.44,0]});
  };
  models.density=(type,angle,count,t=0)=>{
    const a=rad*angle*phase(t);
    const u=xSamples(count);
    const xs=type===0?u:type===1?u.map(x=>x*(.3+.7*abs(x)/1.8)):u.map(x=>1.8*sin(x/1.8*pi/2));
    const m=arm(sleeve(xs,.29),a,x=>smooth(band(x,.83)));
    const near=xs.filter(x=>abs(x)<.83).length;
    return study(m,'Equal face budget',near+' rings inside bend zone',1.93,{camera:[14,8],at:[0,.44,0]});
  };
  models.twistSkin=(type,angle,width,t=0)=>{
    const a=rad*angle*phase(t),w=width/100;
    const m=sleeve(xSamples(18),.53);
    m.p=m.p.map(p=>{
      const weight=band(p[0],w);
      // Common pivot, no translation. Dual-quaternion blending reduces
      // to normalizing the weighted sum of the two rotation quaternions.
      if(type===0)return mix(p,tilt(p,a),weight);
      const theta=type===1?2*Math.atan2(weight*sin(a/2),1-weight+weight*cos(a/2)):a*weight;
      return tilt(p,theta);
    });
    const r=hypot(m.p[108][1],m.p[108][2]);
    rim(m,list(12,j=>108+j));
    return study(m,'Gold middle ring','Middle radius '+r.toFixed(3)+' of 0.530',1.65,{camera:[28,19]});
  };
  models.morph=(type,squeeze,lean,t=0)=>{
    const m=lathe(list(13,i=>[.93+.09*cos(i*pi/6),2.5*i/12-1.25]),16);
    const w=phase(t),a=w*squeeze/100,b=w*lean/100;
    m.p=m.p.map(([x,y,z])=>{
      const u=(y+1.25)/2.5;
      const p=[x,y,z],A=[-x*sin(pi*u),0,-z*sin(pi*u)],B=[1.43*u*u,0,0];
      if(type===0)return add(add(p,mul(A,a)),mul(B,b));
      if(type===1)return add(p,mul(add(mul(A,a),mul(B,b)),u));
      return add(add(p,mul(A,a/(1+a+b))),mul(B,b/(1+a+b)));
    });
    return study(m,'Same 208 points','Pose '+Math.round(w*100)+'% · top shift '+(type===2?1.43*b/(1+a+b):1.43*b).toFixed(2),
      2.01,{camera:[23,18],at:[.26,0,0]});
  };
  M.phase=phase;
})();
