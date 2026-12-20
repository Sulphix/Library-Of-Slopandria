(() => {
  'use strict';
  const M=window.guide.maps;
  const {mix,lerp,seq,sum,random,closed,clamp,dist,rgb,land,sea,coast,blue,hot,dark,muted,cream,gold,dot,
    name,bounds,inside,polygon,clipShape,dash,mean,grid,survey,sequential,diverge,ink,district,value,mesh,ramp,indicator}=M;
  const {abs,sqrt,round,hypot,min,max,floor,ceil,sin,cos,PI}=Math;
  const stream=x=>140+29*sin(x/62);
  const channel=seq(161,i=>[i*3,stream(i*3)]);
  const landscore=([x,y])=>abs(y-stream(x))<16?0:abs(x-220-96*sin(y/76))<63?1:.13;
  function dotsFor(d,mode,unit,seed){
    const rnd=random(seed+d.index*113);
    const out=[],target=round(d.own/unit),[x,y,u,v]=bounds(d.poly);
    // Uniform proposals in a bounding box with rejection for non-members.
    for(let i=0;i<2000+300*target&&out.length<target;i++){
      const p=[mix(x,u,rnd()),mix(y,v,rnd())];
      if(!inside(p,d.poly))continue;
      if(mode&&rnd()>=(mode===1?Number(landscore(p)>0):landscore(p)))continue;
      out.push(p);
    }
    return out;
  }
  function dotMap(k,[m,unit,size,seed]){
    const rows=survey(),out=rows.flatMap(d=>dotsFor(d,m,unit,seed));
    mesh(k,rows);
    if(m===2){
      const road=seq(111,j=>[220+96*sin(j*3/76),j*3]);
      const strip=[...road.map(([x,y])=>[x-63,y]),...road.reverse().map(([x,y])=>[x+63,y])];
      for(const d of rows)clipShape(k,d.poly,()=>k.line(strip,null,0,'#e6c399'));
    }
    for(const d of rows)clipShape(k,d.poly,()=>{
      const band=[...channel.map(([x,y])=>[x,y-16]),...channel.map(([x,y])=>[x,y+16]).reverse()];
      k.line(band,null,0,'#84bece');
    });
    for(const p of out)dot(k,p,size/2,dark,null,0);
    const wet=out.filter(p=>!landscore(p)).length,total=sum(rows.map(d=>d.own));
    dot(k,[489,41],size/2,dark,null,0);
    k.word('= '+unit+' bike homes',507,46,16,dark,650);
    indicator(k,wet+' dots',482,94,'Centers in channel');
    indicator(k,(out.length*unit).toLocaleString('en-US'),482,155,'Represented count');
    indicator(k,total.toLocaleString('en-US'),482,216,'Recorded total');
    k.box(483,274,16,16,'#84bece');k.word('Water',508,287,14,dark,600);
    if(m===2){k.box(483,299,16,16,'#e6c399');k.word('Favored land',508,312,14,dark,600)}
    return [out.length+' dots  ·  seed '+seed,'Rounding  '+(out.length*unit-total)+' homes'];
  }
  function groups(mode,span,hx){
    const w=mode===0?span:mode===1?2*span:span/2,h=span*span/w;
    const blocks=[];
    for(let j=0;j<16;j+=h)for(let i=0;i<32;i+=w){
      let homes=0,own=0;
      for(let y=j;y<j+h;y++)for(let x=i;x<i+w;x++){
        const n=7+(x*19+y*13)%17;
        const t=.14+.26*(sin(x*.55)*cos(y*.21)*.5+.5)+.57*Math.exp(-((x-hx)**2/5+(y-6)**2/21));
        homes+=n;own+=round(n*t);
      }
      blocks.push({i,j,w,h,homes,own,rate:own/homes});
    }
    return blocks;
  }
  function aggregate(k,[m,spanID,hx,show]){
    const span=[2,4,8][spanID],rows=groups(m,span,hx),rates=rows.map(d=>d.rate);
    const homes=sum(rows.map(d=>d.homes)),own=sum(rows.map(d=>d.own));
    const X=13.5,Y=18,N=32*X,H=16*Y;
    k.c.save();k.c.translate(18,21);
    for(const d of rows){
      const {i,j,w,h}=d;
      k.box(i*X,j*Y,w*X,h*Y,sequential(d.rate/.9));
    }
    if(show){
      for(let i=1;i<32;i++)k.line([[i*X,0],[i*X,H]],'#18394150',.7);
      for(let j=1;j<16;j++)k.line([[0,j*Y],[N,j*Y]],'#18394150',.7);
    }
    for(const d of rows){
      const {i,j,w,h}=d;
      k.box(i*X,j*Y,w*X,h*Y,null,0,cream,1.9);
      if(w>1&&h>1)k.word(round(d.rate*100)+'',X*(i+w/2),Y*(j+h/2)+4,13,ink(sequential(d.rate/.9)),650,'center');
    }
    k.c.restore();
    k.word('Bike homes (%)',480,40,17,dark,700);
    ramp(k,sequential,480,60,172,18);
    k.word('0',480,97,14,muted);k.word('90',652,97,14,muted,600,'right');
    indicator(k,rows[0].w+' × '+rows[0].h+' cells',480,135,'One zone');
    indicator(k,(min(...rates)*100).toFixed(1)+'–'+(max(...rates)*100).toFixed(1)+'%',480,201,'Zone range');
    indicator(k,(100*own/homes).toFixed(1)+'%',480,267,'All homes combined');
    return [rows.length+' zones  ·  '+span**2+' cells each',own+' of '+homes+' homes'];
  }
  const estimate=(x,n)=>{
    const z=1.959963984540054,p=x/n,d=1+z*z/n;
    const c=(p+z*z/(2*n))/d,r=z*sqrt((p*(1-p)+z*z/(4*n))/n)/d;
    return {p,lo:clamp(c-r),hi:clamp(c+r),width:2*r};
  };
  function sample(d,base,seed){
    const n=max(1,round(base*d.total/550)),rng=random(113*d.index+seed*179);
    let count=0;
    for(let i=0;i<n;i++)if(rng()<d.share/100)count++;
    return {n,count,...estimate(count,n)};
  }
  function confidence(k,[m,base,seed,index]){
    const rows=survey(),answers=rows.map(d=>sample(d,base,seed));
    k.box(0,0,466,330,'#e8e9df');
    for(const [i,d] of rows.entries()){
      const {p,lo,hi,width}=answers[i];
      const color=sequential(p),alpha=clamp(1.23-2.7*width,.2,1);
      const bg=m===1?rgb(cream,color,alpha):color;
      district(k,d,bg);
      if(m===0&&width>.25)clipShape(k,d.poly,()=>{
        for(let x=-330;x<456;x+=8)k.line([[x,0],[x+330,330]],ink(color)+'99',1.3);
      });
      if(m===2){
        const x=d.p[0]-16,y=d.p[1];
        k.box(x-2,y-6,36,12,cream,2);
        k.line([[x,y],[x+32,y]],'#b9c9b9',1.4);
        k.line([[x+lo*32,y],[x+hi*32,y]],dark,3.8);dot(k,[x+p*32,y],2.2,hot,cream,1);
      }else{
        const y=d.p[1];
        name(k,round(p*100)+'%',[d.p[0],y+5],13,ink(bg),'center',bg,3);
      }
    }
    const a=answers[index];
    district(k,rows[index],null,hot,3.5);
    k.word('District '+rows[index].id,482,36,20,dark,700);
    indicator(k,a.count+' of '+a.n,482,74,'Sample with bikes');
    indicator(k,(a.lo*100).toFixed(1)+'–'+(a.hi*100).toFixed(1)+'%',482,137,'95% Wilson interval');
    indicator(k,(a.width*100).toFixed(1)+' points',482,201,'Interval width');
    ramp(k,sequential,482,263,170,13);
    k.word('0%',482,297,14,muted);k.word('100%',652,297,14,muted,650,'right');
    const count=answers.filter(a=>a.width>.25).length;
    return [['Hatch above 25 points','Wider interval fades','Bars span lower to upper'][m],count+' over 25 points'];
  }
  // Non-contiguous polygons scale about original centers. Circle and square
  // cartograms relax overlaps using symmetric pairwise pushes. A final scale
  // fits all symbols together, preserving their ratios within the map.
  function cartogram(m,boost,strength){
    const data=survey(boost),maxDensity=max(...data.map(d=>d.own/d.area));
    const nodes=data.map(d=>({
      ...d,x:d.p[0],y:d.p[1],size:strength/100*sqrt(d.own/d.area/maxDensity),
      r:sqrt(d.own)*(m===1?1.86:1.86*sqrt(PI)/2)*strength/100
    }));
    if(m>0){
      const move=(a,b)=>{
        const dx=b.x-a.x,dy=b.y-a.y,minimum=a.r+b.r+1.6;
        if(m===1){
          const n=hypot(dx,dy);
          if(n>=minimum)return;
          const scale=(minimum-n)/n*.5;
          a.x-=scale*dx;a.y-=scale*dy;b.x+=scale*dx;b.y+=scale*dy;
        }else if(max(abs(dx),abs(dy))<minimum){
          const key=abs(dx)>abs(dy)?'x':'y';
          const diff=b[key]-a[key],shift=(minimum-abs(diff))*.5*(diff<0?-1:1);
          a[key]-=shift;b[key]+=shift;
        }
      };
      for(let pass=0;pass<110;pass++){
        for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++)move(nodes[i],nodes[j]);
      }
      const [x,y,u,v]=bounds(nodes.flatMap(a=>[[a.x-a.r,a.y-a.r],[a.x+a.r,a.y+a.r]]));
      const scale=min(1,442/(u-x),310/(v-y));
      const dx=clamp(0,12-x*scale,454-u*scale),dy=clamp(0,10-y*scale,320-v*scale);
      for(const n of nodes){n.x=n.x*scale+dx;n.y=n.y*scale+dy;n.r*=scale}
    }
    return nodes;
  }
  function areaMap(k,[m,boost,strength,ghost]){
    const nodes=cartogram(m,boost,strength);
    k.box(0,0,466,330,'#f1ecda');
    if(ghost)for(const d of nodes)district(k,d,null,'#998962',1);
    const base=nodes.find(d=>d.id==='K');
    for(const d of nodes){
      const {x,y,p,r,size}=d;
      const color=d===base?'#b6452d':(d.i+d.j)%2?blue:coast;
      if(m===0)k.line(closed(d.poly.map(q=>lerp(p,q,size))),cream,1.1,color);
      else if(m===1)dot(k,[x,y],r,color,cream,1);
      else k.box(x-r,y-r,2*r,2*r,color,0,cream,1);
      if(ghost&&dist([x,y],p)>3){
        k.line([[x,y],p],cream,2.5);
        k.line([[x,y],p],hot,1.1);dot(k,p,2,hot,cream,.7);
      }
      const label=m===0?min(13,40*d.size):min(13,1.2*r);
      name(k,d.id,[x,y+label*.34],label,cream,'center',color,1.7);
    }
    k.word('Shape area',482,39,18,dark,700);
    k.word('∝ bike homes',482,65,16,muted);
    indicator(k,base.own+' homes',482,119,'K  ·  orange');
    const shift=nodes.map(d=>dist(d.p,[d.x,d.y]));
    indicator(k,mean(shift).toFixed(1)+' units',482,182,'Mean center move');
    indicator(k,max(...shift).toFixed(1)+' units',482,245,'Largest move');
    return ['Districts sized by ownership count','Area of K ÷ F  '+(base.own/nodes[5].own).toFixed(2)];
  }
  function timeMap(k,[m,t,growth,show]){
    const rows=survey();
    const a=rows.map(d=>round(d.prior)),b=rows.map(d=>round(mix(d.prior,d.share*(1+growth/100),t/100)));
    const full=max(...a,...b);
    const vals=m===2?b.map((v,i)=>v-a[i]):b;
    function pane(x,values,vmax,title,delta){
      const palette=t=>delta?diverge(t*2-1):sequential(t);
      k.word(title,x+156,29,17,dark,700,'center');
      k.c.save();k.c.translate(x,32);k.c.scale(.68,.68);
      for(const [i,d] of rows.entries()){
        const n=values[i],f=palette(delta ? .5+.5*n/vmax : n/vmax);
        district(k,d,f);
        value(k,d,show?(delta&&n>0?'+':'')+n:d.id,ink(f),18);
      }
      k.c.restore();
      ramp(k,palette,x+29,259,250,15);
      k.word(delta?'−'+vmax:'0%',x+29,296,14,muted);
      if(delta)k.word('0',x+154,296,14,muted,600,'center');
      k.word(delta?'+'+vmax+' pp':vmax+'%',x+279,296,14,muted,600,'right');
    }
    pane(12,a,m===0?full:max(...a),'Earlier share',false);
    pane(349,vals,m===2?max(1,...vals.map(abs)):m===0?full:max(...b),m===2?'Change in points':'Later share',m===2);
    const delta=b[10]-a[10];
    return ['K  ·  '+a[10]+'%  →  '+b[10]+'%',(delta>0?'+':'')+delta+' percentage points'];
  }
  Object.assign(M,{stream,landscore,dotsFor,dotMap,groups,aggregate,estimate,sample,confidence,cartogram,areaMap,timeMap});
})();
