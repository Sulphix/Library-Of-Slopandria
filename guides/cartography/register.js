(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,dist,seq,sum,closed,blue,hot,dark,muted,cream,coast,gold,dash,clip,
    dot,name,ports,basemap,view,position,info,shore,islands,roads}=M;
  const {PI,abs,min,max,round,floor,ceil,cos,sin,sqrt}=Math;
  const origin=[340,165],normalize=([x,y])=>[(x-origin[0])/280,(y-origin[1])/280];
  const denormalize=([u,v])=>[280*u+origin[0],280*v+origin[1]];
  // Tiny overdetermined systems in normalized coordinates. Use pivoting and
  // reject rank deficiency. This is a fixed teaching fixture, not a GIS solver.
  function solve(rows){
    const n=rows[0].length-1;
    const A=seq(n,i=>seq(n+1,j=>sum(rows.map(r=>r[i]*r[j]))));
    for(let i=0;i<n;i++){
      let p=i;
      for(let j=i+1;j<n;j++)if(abs(A[j][i])>abs(A[p][i]))p=j;
      if(abs(A[p][i])<1e-10)throw Error('Control points do not constrain this transform');
      [A[i],A[p]]=[A[p],A[i]];
      const d=A[i][i];
      for(let j=i;j<=n;j++)A[i][j]/=d;
      for(let j=0;j<n;j++)if(j!==i){
        const s=A[j][i];
        for(let l=i;l<=n;l++)A[j][l]-=s*A[i][l];
      }
    }
    return A.map(row=>row[n]);
  }
  function transform(m,pairs){
    const equations=pairs.flatMap(([p,q])=>{
      const [x,y]=normalize(p),[u,v]=normalize(q);
      if(!m)return [[1,0,u-x],[0,1,v-y]];
      if(m===1)return [[x,-y,1,0,u],[y,x,0,1,v]];
      if(m===2)return [[x,y,1,0,0,0,u],[0,0,0,x,y,1,v]];
      return [[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]];
    });
    const [a,b,c,d,e,f,g=0,h=0]=solve(equations);
    return p=>{
      const [x,y]=normalize(p);
      if(!m)return denormalize([x+a,y+b]);
      if(m===1)return denormalize([a*x-b*y+c,b*x+a*y+d]);
      const w=g*x+h*y+1;
      return denormalize([(a*x+b*y+c)/w,(d*x+e*y+f)/w]);
    };
  }
  const anchors=[9,10,12,6,8,7].map(i=>ports[i]);
  const check=[0,2,3,5,21,22,23].map(i=>ports[i]);
  function rectification(m,spin,shear,perspective,slip){
    const s=sin(spin*rad),c=cos(spin*rad);
    function scan(p){
      const [x,y]=normalize(p),u=1.07*x+shear*.01*y,v=1.07*y,w=1+perspective*.01*x;
      return denormalize([.11+(u*c-v*s)/w,.07+(u*s+v*c)/w]);
    }
    const pairs=anchors.map((p,i)=>{
      const [x,y]=scan(p);
      return [[x+(i===2?slip:0),y],p];
    });
    const correct=transform(m,pairs),warp=p=>correct(scan(p));
    const rms=errors=>sqrt(sum(errors.map(e=>e*e))/errors.length);
    return {scan,pairs,correct,warp,fit:rms(pairs.map(([p,q])=>dist(correct(p),q))),
      test:rms(check.map(q=>dist(warp(q),q)))};
  }
  function register(k,[m,...settings]){
    const {scan,pairs,correct,warp,fit,test}=rectification(m,...settings);
    const V=view(origin,[235,160],.645);
    clip(k,0,0,470,330,()=>{
      V.draw(k,()=>basemap(k,{forest:false,rivers:false,weight:1.55}));
      for(const path of [shore,closed(islands[0]),closed(islands[1]),...roads.slice(0,7)]){
        dash(k,[4,5],()=>k.line(path.map(q=>V.P(scan(q))),muted,.95));
        k.line(path.map(q=>V.P(warp(q))),blue,1.8);
      }
      for(const [p,q] of pairs){
        const a=V.P(correct(p)),b=V.P(q);
        k.line([a,b],hot,2);dot(k,a,4,cream,blue,1.5);
        k.box(b[0]-3.2,b[1]-3.2,6.4,6.4,hot,0,cream,1);
      }
      for(const q of check){
        const a=V.P(warp(q)),b=V.P(q);
        k.line([a,b],hot,2);
        dot(k,a,4,cream,blue,1.5);dot(k,b,4,dark,cream,1.5);
      }
    });
    k.word('Scan alignment',491,28,17,dark,700);
    dash(k,[3,3],()=>k.line([[492,62],[518,62]],muted,1.5));
    k.word('Original',530,62,14,dark);
    k.line([[492,86],[518,86]],blue,2.4);k.word('Adjusted',530,86,14,dark);
    k.box(501,112,8,8,hot);k.word('6 fit controls',530,116,14,dark);
    dot(k,[505,141],4,dark);k.word('7 check points',530,141,14,dark);
    info(k,'Fit RMS',fit.toFixed(2)+' units',188);
    info(k,'Check RMS',test.toFixed(2)+' units',255,hot);
    return ['Fit RMS  '+fit.toFixed(2)+' units','Check RMS  '+test.toFixed(2)+' units'];
  }
  Object.assign(M,{solve,transform,rectification,register});
})();

// The graticule below belongs to a fictional sphere. The Kestrel grid is a
// local equirectangular construction, with its projected origin at bottom left.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,dist,seq,closed,blue,hot,dark,muted,cream,coast,gold,dash,clip,
    dot,name,ports,basemap,view,position,info}=M;
  const {PI,abs,min,max,round,floor,ceil,cos}=Math;
  const met=6371000*rad,mew=met*cos(48*rad);
  const local=(e,n)=>[-6+(e-6800)/mew,48+(n-3300)/met];
  function dms(value,lat=false,precision=0){
    const t=10**precision,ticks=round(abs(value)*3600*t);
    const d=floor(ticks/(3600*t)),m=floor(ticks/(60*t))%60,s=(ticks%(60*t))/t;
    const sign=lat?(value<0?'S':'N'):(value<0?'W':'E');
    return d+'°'+String(m).padStart(2,'0')+'′'+s.toFixed(precision).padStart(precision?3+precision:2,'0')+'″'+sign;
  }
  function frameGrid(k,[m,east,north,gap]){
    const [lon,lat]=local(east,north);
    const V=view([340,165],[274,164],.6),X=e=>70+e*.03,Y=n=>263-n*.03;
    const p=[X(east),Y(north)],space=[1000,2000,3000][gap];
    const theta=(m===0?[.01,.02,.03][gap]:[30,60,90][gap]/3600);
    const [x0,y0]=local(0,0),[x1,y1]=local(13600,6600);
    const az=m<2?theta*mew:space,bz=m<2?theta*met:space;
    const startX=m<2?(ceil(x0/theta)*theta-x0)*mew:0;
    const startY=m<2?(ceil(y0/theta)*theta-y0)*met:0;
    const cols=floor((13600-startX)/az)+1,rows=floor((6600-startY)/bz)+1;
    const col=floor(east/space),row=floor((6600-north)/space);
    const letter=i=>String.fromCharCode(65+i);
    clip(k,70,65,408,198,()=>V.draw(k,()=>basemap(k,{weight:1.45})));
    k.box(70,65,408,198,null,0,dark,1);
    if(m===3){
      const x=X(col*space),y=Y(6600-row*space);
      k.box(x,y,min(478-x,.03*space),min(263-y,.03*space),'#e165433f',0,hot,2.4);
    }
    let previous=-200;
    for(let i=0;i<cols;i++){
      const e=startX+i*az,x=X(e);
      const xx=m===3?min((x+478)/2,x+az*.015):x;
      const label=m===0?local(e,0)[0].toFixed(2)+'°':m===1?dms(local(e,0)[0]):m===2?e/1000:letter(i);
      k.line([[x,63],[x,263]],'#315962a8',.8);
      if(xx-previous>(m===1?70:m===0?43:16)){
        k.word(String(label),xx,48,13,dark,600,'center');previous=xx;
      }
    }
    let prevY=400;
    for(let i=0;i<rows;i++){
      const n=m===3?6600-i*bz:startY+i*bz,y=Y(n);
      const yy=m===3?min((y+263)/2,y+bz*.015):y;
      const label=m===0?local(0,n)[1].toFixed(2)+'°':m===1?dms(local(0,n)[1],true):m===2?n/1000:i+1;
      k.line([[68,y],[478,y]],'#315962a8',.8);
      if(abs(yy-prevY)>17){
        k.word(String(label),64,yy,12,dark,600,'right',61);prevY=yy;
      }
    }
    if(m!==3)dash(k,[3,3],()=>{k.line([[p[0],64],p,[69,p[1]]],hot,1.9)});
    dot(k,p,6,hot);
    const fmt=(n,lat)=>m===0?n.toFixed(5)+'°':dms(n,lat,1);
    const a=m<2?fmt(lon,false):m===2?east+' m':letter(col);
    const b=m<2?fmt(lat,true):m===2?north+' m':String(row+1);
    k.word(['Decimal degrees','Degrees · min · sec','Local grid','Sheet index'][m],507,54,17,dark,700,'left',160);
    info(k,m<2?'Longitude':m===2?'Easting':'Column',a,104,blue,507);
    info(k,m<2?'Latitude':m===2?'Northing':'Row',b,175,blue,507);
    const step=m===0?theta+'°':m===1?round(theta*3600)+'″':space/1000+' km';
    k.word('Interval  '+step,507,254,15,muted,600);
    k.word(['Signed angles  ·  west is negative','Hemisphere letters  ·  W and N','Labels in km  ·  southwest origin','Columns run east  ·  rows run south'][m],274,302,15,muted,650,'center');
    return [m<2?'Longitude  '+a:m===2?'East  '+a:'Square  '+a+b,m<2?'Latitude  '+b:m===2?'North  '+b:'Grid width  '+step];
  }
  Object.assign(M,{local,dms,frameGrid});
})();
