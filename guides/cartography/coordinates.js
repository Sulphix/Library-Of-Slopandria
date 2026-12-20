// Distances on the teaching globe use a sphere of radius 6,371 km.
// The slippy tile example separately follows the Web Mercator 6,378,137 m radius.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,mix,lerp,seq,world,merc,wrap,globe,hot,dark,blue,muted,cream,coast,sea,land,
    dash,clip,dot,name,arrow}=M;
  const {PI,sin,cos,tan,asin,acos,atan,atan2,abs,sqrt,hypot,log2,min,max,round,floor}=Math;
  const R=6371;
  const unit=([a,b])=>[cos(b)*cos(a),cos(b)*sin(a),sin(b)];
  const angular=([x,y],[a,b])=>2*asin(min(1,sqrt(sin((y-b)/2)**2+cos(y)*cos(b)*sin((x-a)/2)**2)));
  function routeArc(mode,start,end,steps=96){
    const lon=wrap(end[0]-start[0]),lat=end[1]-start[1],delta=merc(end[1])-merc(start[1]);
    const d=angular(start,end),U=unit(start),V=unit(end);
    return seq(steps+1,i=>{
      const t=i/steps;
      if(mode===0&&d>1e-10){
        const [a,b,c]=U.map((v,j)=>sin(d*(1-t))*v+sin(d*t)*V[j]);
        const x=atan2(b,a);
        // Keep a continuous longitude through the map seam.
        return [start[0]+wrap(x-start[0]),atan2(c,hypot(a,b))];
      }
      if(mode===1)return [start[0]+t*lon,atan(Math.sinh(merc(start[1])+delta*t))];
      return [start[0]+t*lon,start[1]+lat*t];
    });
  }
  function bearing([x,y],[a,b]){
    return (atan2(sin(a-x)*cos(b),cos(y)*sin(b)-sin(y)*cos(b)*cos(a-x))/rad+360)%360;
  }
  const km=pts=>pts.slice(1).reduce((n,p,i)=>n+angular(pts[i],p)*R,0);
  const degrees=p=>p.map(x=>x/rad);
  function tracks(k,[m,span,lat,projection]){
    const a=[-span/2*rad,lat*rad],b=[span/2*rad,(lat-37)*rad];
    const route=routeArc(m,a,b,240);
    const {P}=globe(k,world[projection],[12,9,443,312],0,-10,83,-82,82,20);
    const path=route.map(p=>P(degrees(p)));
    const from=path[0],to=path.at(-1);
    dash(k,[4,3],()=>k.line([from,to],dark,1.7));
    k.line(path,cream,6);k.line(path,hot,3.8);
    for(const j of [40,80,120,160,200])dot(k,path[j],3);
    dot(k,from,6);dot(k,to,6);
    name(k,'A',[from[0]+4,from[1]-10],16);name(k,'B',[to[0]-1,to[1]+24],16);
    k.word('Course from north',466,65,17,dark,700);
    const fixed=atan2(b[0]-a[0],merc(b[1])-merc(a[1]))/rad;
    const first=m===1?fixed:bearing(route[0],route[1]);
    const last=m===1?fixed:(bearing(route.at(-1),route.at(-2))+180)%360;
    for(const [i,t] of [first,last].entries()){
      const x=509+99*i;
      k.oval(x,137,37,37,'#e7ebdf',muted,1);
      k.line([[x,103],[x,171]],muted,1);
      k.word('N',x,95,13,blue,700,'center');
      arrow(k,[x,137],(t-90)*rad,hot,19);
      k.word((i?'End ':'Start ')+round(t)+'°',x,199,15,dark,600,'center');
    }
    k.line([[468,249],[510,249]],hot,3.4);k.word('Route',522,254,15);
    dash(k,[4,3],()=>k.line([[468,281],[510,281]],dark,1.7));k.word('Map chord',522,286,15);
    return ['Trace  ≈ '+round(km(route)).toLocaleString('en-US')+' km','Over shortest  '+round(km(route)-R*angular(a,b))+' km'];
  }
  function splitArc(points){
    const result=[];
    let part=[];
    for(const [x,y] of points){
      const u=wrap(x),prev=part.at(-1);
      if(prev&&abs(u-prev[0])>PI){
        const edge=prev[0]>0?PI:-PI;
        const t=(edge-prev[0])/(u+2*edge-prev[0]),v=mix(prev[1],y,t);
        part.push([edge,v]);result.push(part);
        part=[[-edge,v]];
      }
      part.push([u,y]);
    }
    if(part.length)result.push(part);
    return result;
  }
  function seam(k,[m,lon,lat]){
    const a=[lon*rad,lat*rad],b=[-121*rad,(lat-25)*rad];
    const pts=routeArc(0,a,b),pieces=splitArc(pts);
    const mapped=pts=>pts.map(degrees);
    function draw(P,list){
      for(const path of list){
        const points=mapped(path).map(P);
        k.line(points,cream,6);k.line(points,hot,3.5);
      }
    }
    function ends(A,B){
      dot(k,A,6);dot(k,B,6);
      name(k,'A',[A[0],A[1]-12]);name(k,'B',[B[0],B[1]+23]);
    }
    const label='180°';
    if(m===0){
      const {P}=globe(k,world[0],[6,14,668,300]);
      draw(P,pieces);ends(P(degrees(a)),P(degrees(b)));
      for(const j of [-180,180]){
        k.line([P([j,-90]),P([j,90])],blue,1.7);
        name(k,label,P([j,-57]),14);
      }
    }else if(m===1){
      const {P}=globe(k,world[0],[6,14,668,300],180);
      draw(P,[pts.map(([x,y])=>[x-PI,y])]);
      ends(P([lon-180,lat]),P([59,lat-25]));
      k.line([P([0,-90]),P([0,90])],blue,1.7);name(k,label,P([0,-57]),14);
    }else{
      // Two complete copies touch at their shared antimeridian.
      for(let j=0;j<2;j++){
        const {P}=globe(k,world[0],[8+332*j,82,332,166]);
        draw(P,[pieces[j]]);
        name(k,'Copy '+(j+1),[174+j*332,275],16,dark);
      }
      const P=([x,y])=>[340+(x-180)*332/360,165-y*332/360];
      k.line([[340,72],[340,251]],blue,1.9);name(k,label,[340,58],15);
      ends(P([lon,lat]),P([239,lat-25]));
    }
    return ['Travel east  '+(239-lon)+'° of longitude','Crossing at '+(pieces[0].at(-1)[1]/rad).toFixed(1)+'° N'];
  }
  // Continuous tile coordinates, then integer addressing. The three systems
  // below name the very same extent. Pixel offsets use a 256-pixel tile.
  function tile(lon,lat,z){
    const n=2**z,u=(lon/360+.5)*n,v=(.5-merc(lat*rad)/(2*PI))*n;
    const x=floor(u),y=floor(v);
    const digits=seq(z,j=>{
      const s=2**(z-1-j);
      return floor(x/s)%2+2*(floor(y/s)%2);
    });
    return {u,v,x,y,n,tms:n-1-y,key:digits.join(''),px:floor((u-x)*256),py:floor((v-y)*256),
      metres:2*PI*6378137*cos(lat*rad)/(256*n)};
  }
  const address=(m,t,z)=>[z+' / '+t.x+' / '+t.y,z+' / '+t.x+' / '+t.tms,t.key][m];
  function tileMap(k,[m,z,lon,lat]){
    const t=tile(lon,lat,z),n=t.n,a=302/n;
    const left=10,top=14;
    const {P}=globe(k,world[1],[left,top,302,302],0,-85.0511287798066,85.0511287798066,-180,180,60);
    const px=left+t.x*a,py=top+t.y*a;
    if(z<6){
      for(let j=1;j<n;j++){
        const u=j*a;
        k.line([[left+u,top],[left+u,top+302]],'#39575e99',.8);
        k.line([[left,top+u],[left+302,top+u]],'#39575e99',.8);
      }
    }
    if(m===2){
      for(let level=1;level<z;level++){
        const step=2**level,r=302/step;
        k.box(left+floor(t.u/n*step)*r,top+floor(t.v/n*step)*r,r,r,null,0,blue,1.75);
      }
    }else{
      const y=m===0?top+5:top+297;
      arrow(k,[left+12,y+(m?-16:16)],m?-PI/2:PI/2,blue,12);
      name(k,m?'row 0 ↑':'row 0 ↓',[left+30,y+(m?-11:20)],14,blue,'left');
    }
    k.box(px,py,a,a,'#e2643a60',0,hot,2.4);
    dot(k,P([lon,lat]),3.4,hot);
    const u=439,v=88,w=160;
    k.word(m===2?'Quadrant path':'Zoom / column / row',519,28,15,muted,600,'center');
    k.word(address(m,t,z),519,59,23,dark,750,'center');
    dash(k,[4,4],()=>{
      k.line([[px+a,py],[u,v]],'#b2674f',1.2);
      k.line([[px+a,py+a],[u,v+w]],'#b2674f',1.2);
    });
    k.box(u,v,w,w,'#fff8df',0,dark,2);
    clip(k,u,v,w,w,()=>{
      const viewport=302*w/a;
      globe(k,world[1],[u-t.x*w,v-t.y*w,viewport,viewport],0,-85.0511287798066,85.0511287798066,-180,180,60);
    });
    const X=u+w*(t.u-t.x),Y=v+w*(t.v-t.y);
    k.line([[X,v],[X,v+w]],hot,1.2);
    k.line([[u,Y],[u+w,Y]],hot,1.2);dot(k,[X,Y],5,hot);
    k.word('Pixel  '+t.px+', '+t.py,519,281,18,dark,700,'center');
    k.word('256 × 256   ·   top-left origin',519,306,15,muted,600,'center');
    return [n+' × '+n+' tiles at zoom '+z,'≈ '+t.metres.toFixed(1)+' m per pixel'];
  }
  Object.assign(M,{angular,routeArc,bearing,km,tracks,splitArc,seam,tile,tileMap});
})();
