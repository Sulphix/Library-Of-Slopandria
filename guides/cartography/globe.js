// Spherical forward projections. Longitudes are relative to the central meridian.
// Inputs in this file are radians unless explicitly presented in degrees.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,mix,lerp,seq,closed,fit,sea,shoal,land,coast,blue,hot,dark,muted,cream,gold,dash,clip,
    dot,name,subdivide,island}=M;
  const {PI,sin,cos,tan,asin,acos,atan,atan2,log,exp,abs,sqrt,hypot,min,max,round}=Math;
  const wrap=x=>x-2*PI*Math.floor((x+PI)/(2*PI));
  const merc=y=>Math.asinh(tan(y));
  const world=[
    (x,y)=>[x,y],
    (x,y)=>[x,merc(y)],
    (x,y)=>[x,sin(y)],
    (x,y)=>[x*cos(y),y],
    (x,y)=>{
      let a=-PI/2,b=PI/2;
      for(let j=0;j<54;j++){
        const t=(a+b)/2;
        if(2*t+sin(2*t)<PI*sin(y))a=t;else b=t;
      }
      const theta=(a+b)/2;
      return [2*sqrt(2)/PI*x*cos(theta),sqrt(2)*sin(theta)];
    },
    (x,y)=>{
      const t=asin(sqrt(3)/2*sin(y)),s=t*t;
      const a=1.340264,b=-.081106,c=.000893,d=.003796;
      return [2*sqrt(3)*x*cos(t)/(3*(a+3*b*s+s**3*(7*c+9*d*s))),t*(a+s*b+s**3*(c+d*s))];
    },
    (x,y)=>{
      const a=acos(clamp(cos(y)*cos(x/2),-1,1)),v=a?a/sin(a):1;
      return [(x*(2/PI)+2*cos(y)*sin(x/2)*v)/2,(y+sin(y)*v)/2];
    },
    (x,y)=>{
      const v=sqrt(2/(1+cos(y)*cos(x/2)));
      return [2*v*cos(y)*sin(x/2),v*sin(y)];
    }
  ];
  // Two perpendicular infinitesimal ground steps. The determinant gives local
  // area enlargement, even when the map axes are no longer perpendicular.
  function metric(fn,x,y){
    const eps=1e-6;
    const dx=fn(x+eps,y).map((u,i)=>(u-fn(x-eps,y)[i])/(2*eps*cos(y)));
    const dy=fn(x,y+eps).map((u,i)=>(u-fn(x,y-eps)[i])/(2*eps));
    const area=abs(dx[0]*dy[1]-dx[1]*dy[0]);
    const q=dx[0]**2+dx[1]**2+dy[0]**2+dy[1]**2;
    const major=sqrt((q+sqrt(max(0,q*q-4*area*area)))/2);
    return {dx,dy,area,major,minor:area/major,east:hypot(...dx),north:hypot(...dy)};
  }
  function indicatrix(k,fn,scale,x,y,r,active=false){
    const {dx,dy}=metric(fn,x,y);
    const [u,v]=fn(x,y);
    const pts=seq(40,j=>{
      const a=2*PI*j/40;
      return scale([u+r*(dx[0]*cos(a)+dy[0]*sin(a)),v+r*(dx[1]*cos(a)+dy[1]*sin(a))]);
    });
    k.line(closed(pts),active?hot:blue,active?2:1.2,active?'#e26f4399':'#e5f7f690');
  }
  // Original continents for a geography-free comparison of projection distortion.
  const continents=[
    [[-164,35],[-156,61],[-139,71],[-118,55],[-100,62],[-83,58],[-96,39],[-71,45],[-77,29],
      [-104,12],[-112,-7],[-93,-18],[-97,-40],[-118,-57],[-125,-31],[-133,-21],[-142,11],[-127,18],[-140,31]],
    [[-62,12],[-56,29],[-49,34],[-53,61],[-28,53],[-10,68],[19,49],[11,28],[41,24],[41,5],
      [25,13],[12,7],[5,-9],[-14,-9],[-25,-28],[-37,-31],[-49,-10],[-35,3],[-44,17]],
    [[34,49],[45,65],[68,58],[71,70],[91,53],[88,28],[122,32],[130,59],[159,53],[161,19],[139,4],
      [125,13],[107,-5],[112,-26],[84,-20],[76,12],[50,-5],[54,25],[69,32],[52,49]],
    [[15,-38],[31,-30],[35,-24],[57,-31],[71,-26],[62,-47],[47,-45],[32,-64],[21,-62]],
    [[128,-37],[143,-21],[152,-25],[173,-20],[168,-48],[147,-58],[123,-55]],
    [[-68,-39],[-50,-45],[-42,-58],[-49,-69],[-77,-55]],
    [[-85,73],[-40,70],[-22,78],[-56,82],[-93,79]],
  ].map((a,i)=>subdivide(closed(a),3,.14,i+7).slice(0,-1));
  for(const [x,y,a,b] of [[-72,17,5,8],[-95,-6,9,4],[33,36,7,9],[119,53,4,11],[-7,-31,5,9],
    [-58,-23,7,6],[-147,-50,13,6],[162,66,8,7],[131,-4,4,5],[19,68,6,4],[92,-52,8,6]]){
    continents.push(island(x,y,a,b,24,abs(x)));
  }
  function cut(poly,axis,at,keepMore){
    const out=[];
    const ok=p=>keepMore?p[axis]>=at:p[axis]<=at;
    for(let i=0;i<poly.length;i++){
      const a=poly[(i+poly.length-1)%poly.length],b=poly[i];
      if(ok(a)!==ok(b))out.push(lerp(a,b,(at-a[axis])/(b[axis]-a[axis])));
      if(ok(b))out.push(b);
    }
    return out;
  }
  function samples(a,b,n=80){return seq(n+1,i=>lerp(a,b,i/n))}
  function globe(k,fn,box,origin=0,lo=-90,hi=90,left=-180,right=180,step=30){
    const border=[[left,lo],[right,lo],[right,hi],[left,hi]];
    const model=p=>fn(p[0]*rad,p[1]*rad);
    const frame=border.flatMap((p,i)=>samples(p,border[(i+1)%4]).map(model));
    const map=fit(frame.map(([a,b])=>[a,-b]),...box);
    const scale=([a,b])=>map([a,-b]),P=p=>scale(model(p));
    const edge=frame.map(scale);
    k.line(closed(edge),coast,1.3,sea);k.c.save();k.c.clip();
    for(const continent of continents)for(const d of [-360,0,360]){
      let part=continent.map(([x,y])=>[x-origin+d,y]);
      for(const rule of [[0,left,true],[0,right,false],[1,lo,true],[1,hi,false]])part=cut(part,...rule);
      if(part.length<3)continue;
      const dense=[];
      for(let i=0;i<part.length;i++){
        const p=part[i],q=part[(i+1)%part.length];
        const count=Math.ceil(max(abs(q[0]-p[0]),abs(q[1]-p[1]))/4);
        for(let j=0;j<count;j++)dense.push(P(lerp(p,q,j/count)));
      }
      if(dense.length>2)k.line(closed(dense),coast,1,land);
    }
    for(let t=Math.ceil(left/step)*step;t<right;t+=step)
      k.line(samples([t,lo],[t,hi]).map(P),'#25666e60',.8);
    for(let t=Math.ceil(lo/step)*step;t<hi;t+=step)
      k.line(samples([left,t],[right,t]).map(P),t===0?'#26627a99':'#25666e60',t===0?1.4:.8);
    k.c.restore();
    return {P,scale,edge};
  }
  function worldMap(k,[m,lat,origin,r]){
    const f=world[m],lim=m===1?80:90;
    const {P,scale,edge}=globe(k,f,[14,10,652,310],origin,-lim,lim);
    k.c.save();k.line(edge,null);k.c.clip();
    for(const phi of [-60,-30,0,30,60])for(let x=-150;x<=150;x+=60){
      if(abs(phi-lat)>12||x!==90)indicatrix(k,f,scale,x*rad,phi*rad,r*rad);
    }
    const bar=samples([-180,lat],[180,lat]).map(P);
    dash(k,[4,3],()=>k.line(bar,hot,1.5));
    const p=P([90,lat]);
    indicatrix(k,f,scale,90*rad,lat*rad,r*rad,true);
    dot(k,p,2.4,hot,cream,1);
    k.c.restore();
    const metricHere=metric(f,PI/2,lat*rad);
    return [lat+'° N  ·  local area ×'+metricHere.area.toFixed(2),'Axis ratio  '+(metricHere.major/metricHere.minor).toFixed(2)+' to 1'];
  }
  const azimuth=[
    d=>sin(d),d=>d,d=>2*sin(d/2),d=>tan(d),d=>2*tan(d/2)
  ];
  function polar(k,[m,angle,extent,rotation]){
    const center=[177,165],radius=151,dist=azimuth[m],s=radius/dist(extent*rad);
    const f=(x,y)=>[dist(PI/2-y)*sin(x),-dist(PI/2-y)*cos(x)];
    const scale=([x,y])=>[center[0]+s*x,center[1]-s*y];
    const P=([x,y])=>scale(f((x-rotation)*rad,y*rad));
    k.oval(...center,radius,radius,sea,coast,1);
    k.c.save();k.c.clip();
    for(const ring of continents){
      const shape=cut(ring,1,90-extent-4,true);
      if(shape.length<3)continue;
      const points=shape.flatMap((a,i)=>{
        const b=shape[(i+1)%shape.length],n=Math.ceil(abs(a[0]-b[0])/3);
        return n>1?samples(a,b,n).slice(0,-1):[a];
      });
      k.line(closed(points.map(P)),coast,1,land);
    }
    for(let i=0;i<360;i+=30)k.line([center,P([i,90-extent])],'#30637375',.8);
    for(let d=15;d<extent;d+=15)k.oval(...center,s*dist(d*rad),s*dist(d*rad),null,'#30637375',1);
    const ring=s*dist(angle*rad);
    k.oval(...center,ring,ring,null,hot,2.5);
    for(let j=0;j<360;j+=60)indicatrix(k,f,scale,(j-rotation)*rad,(90-angle)*rad,4.2*rad,j===0);
    dot(k,center,4);
    k.c.restore();
    k.word('Distance from pole',375,58,20,dark,700);
    k.word('Ring on globe',375,92,16,muted);
    k.word(angle+'°',632,92,19,hot,700,'right');
    const plot=(t,y,color,title)=>{
      k.box(375,y,257,8,'#d7e3de',4);
      k.box(375,y,t*257,8,color,4);dot(k,[375+t*257,y+4],6,color);
      k.word(title,375,y+34,15,dark);k.word(round(t*100)+'%',632,y+34,15,color,700,'right');
    };
    plot(angle/extent,126,blue,'Arc fraction');
    plot(ring/radius,195,hot,'Radius fraction');
    k.word('Map edge at '+extent+'° from pole',375,284,15,muted);
    const h=(dist((angle+.0001)*rad)-dist((angle-.0001)*rad))/(.0002*rad);
    return ['Local radial scale ×'+h.toFixed(2),'Across ring ×'+(dist(angle*rad)/sin(angle*rad)).toFixed(2)];
  }
  // Secant cones with two distinct standard parallels on a unit sphere.
  function conic(m,a,b){
    const s=sin(a),A=cos(a),B=cos(b);
    let n,rho;
    if(m===0){
      n=(s+sin(b))/2;
      rho=y=>sqrt(A*A+2*n*(s-sin(y)))/n;
    }else if(m===1){
      n=log(A/B)/(merc(b)-merc(a));
      rho=y=>(A/n)*exp(n*(merc(a)-merc(y)));
    }else{
      n=(A-B)/(b-a);
      rho=y=>A/n+a-y;
    }
    return (x,y)=>[rho(y)*sin(n*x),-rho(y)*cos(n*x)];
  }
  function coneMap(k,[m,a,b,y]){
    const f=conic(m,a*rad,b*rad);
    const {P,scale}=globe(k,f,[8,14,438,300],-79,0,75,-58,58,15);
    for(const t of [a,b,y]){
      const points=samples([-58,t],[58,t]).map(P);
      if(t===y)dash(k,[5,3],()=>k.line(points,hot,2.2));
      else k.line(points,blue,2.6);
    }
    for(let x=-36;x<=36;x+=18)indicatrix(k,f,scale,x*rad,y*rad,3.8*rad,x===0);
    const point=metric(f,0,y*rad);
    k.word('True scale',461,52,19,blue,700);
    k.word(a+'° N   &   '+b+'° N',461,81,18,dark,600);
    k.word('Probe at '+y+'° N',461,139,19,hot,700);
    for(const [i,[name,v]] of [['E–W',point.east],['N–S',point.north]].entries()){
      const yy=176+i*63;
      k.word(name,461,yy,16,dark);
      k.word('×'+v.toFixed(3),649,yy,16,dark,650,'right');
      k.box(461,yy+12,188,8,'#e5e3d4',2);
      k.box(461,yy+12,min(188,v*88),8,hot,2);
      k.line([[549,yy+6],[549,yy+26]],blue,2);
    }
    k.word('Blue mark  ·  ×1',461,305,15,muted);
    return ['Local area ×'+point.area.toFixed(3),'Axis ratio  '+(point.major/point.minor).toFixed(3)];
  }
  Object.assign(M,{wrap,merc,world,metric,azimuth,conic,worldMap,polar,coneMap,globe,samples,cut});
})();
