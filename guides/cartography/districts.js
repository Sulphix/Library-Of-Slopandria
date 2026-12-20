// Pier Quarter's four-by-six survey. Every map uses the same shared corners,
// source IDs and counts. All lengths are measured in the flat local grid.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {seq,sum,random,closed,polygon,clamp,mix,rgb,land,sea,coast,blue,hot,dark,muted,cream,gold,dot,name}=M;
  const {abs,sqrt,round,hypot,min,max,floor,ceil}=Math;
  const by=(a,b)=>a-b,mean=xs=>sum(xs)/xs.length;
  const homes=[432,517,335,526,311,830,584,241,741,313,1265,445,278,553,769,502,444,810,290,324,391,653,407,219];
  const pct=[17,31,16,12,39,47,19,21,34,32,28,40,52,30,44,68,33,23,61,57,51,48,30,35];
  const change=[12,-1,8,2,12,15,8,6,-13,-5,2,-14,9,7,12,3,14,9,-7,11,5,11,13,-2];
  const rng=random(537);
  const corners=seq(5,j=>seq(7,i=>[
    26+[7,66,169,221,312,376,419][i]+(rng()-.5)*25,
    28+[2,58,139,220,271][j]+(rng()-.5)*21
  ]));
  const grid=seq(24,id=>{
    const i=id%6,j=floor(id/6);
    const poly=[corners[j][i],corners[j][i+1],corners[j+1][i+1],corners[j+1][i]];
    const {area,center}=polygon(poly);
    return {id:String.fromCharCode(65+id),i,j,index:id,poly,p:center,area:area*.0004};
  });
  const units=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
  function survey(boost=0){
    const sample=grid.map((cell,i)=>{
      const extra=i===10?boost:0,total=homes[i]+extra,own=round(homes[i]*pct[i]/100)+extra;
      const prev=round(homes[i]*(pct[i]-change[i])/100);
      return {...cell,total,own,prev,density:round(own/cell.area),prior:prev/homes[i]*100,
        share:own/total*100,delta:own/total*100-prev/homes[i]*100};
    });
    const city=sum(sample.map(d=>d.own));
    for(const d of sample)d.frac=d.own*100/city;
    return sample;
  }
  const sequential=t=>t<=.5?rgb('#f6edce','#67b8a9',t*2):rgb('#67b8a9','#163f56',2*t-1);
  const diverge=t=>rgb('#fff6de',t<0?'#ab4228':'#1b676d',abs(t));
  function ink(color){
    const [r,g,b]=seq(3,i=>parseInt(color.slice(1+i*2,3+i*2),16)/255);
    return .25*r+.65*g+.1*b>.54?dark:cream;
  }
  const district=(k,d,f,stroke=cream,width=1.5)=>k.line(closed(d.poly),stroke,width,f);
  const value=(k,d,text,color=dark,size=14)=>{
    k.word(String(text),d.p[0],d.p[1]+size*.34,size,color,700,'center',min(57,.9*(d.poly[1][0]-d.poly[0][0])));
  };
  function mesh(k,rows){
    k.box(0,0,466,330,'#dfece7');
    for(const row of rows)district(k,row,'#f6ead1','#b8bdab',1.1);
  }
  function ramp(k,palette,x,y,w,h){
    const n=96;
    for(let i=0;i<n;i++)k.box(x+w*i/n,y,w/n+.3,h,palette(i/(n-1)));
  }
  function indicator(k,a,x,y,label){
    k.word(label,x,y,14,muted,600,'left',178);
    k.word(a,x,y+26,19,dark,700,'left',177);
  }
  function normalizeMap(k,[m,boost,index,show]){
    const rows=survey(boost),key=['own','density','share','frac'][m],d=rows[index];
    const top=max(...rows.map(p=>p[key]));
    mesh(k,rows);
    for(const p of rows){
      const f=sequential(p[key]/top);
      district(k,p,f);value(k,p,show?units(p[key]):p.id,ink(f));
    }
    district(k,d,null,hot,3.8);
    k.word(['Bike homes','Per km²','% of local homes','% of city bike homes'][m],482,34,17,dark,700,'left',182);
    ramp(k,sequential,482,51,174,17);
    k.word('0',482,89,14,muted);k.word(units(top),657,89,14,muted,600,'right');
    indicator(k,units(d.own)+' of '+units(d.total),482,132,'District '+d.id+' · bike homes');
    indicator(k,d.area.toFixed(2)+' km²',482,192,'District area');
    indicator(k,units(d[key])+(m>1?'%':''),482,252,'Mapped value');
    const leader=rows.find(p=>p[key]===top);
    return ['Largest value  ·  district '+leader.id,units(sum(rows.map(p=>p.own)))+' bike homes'];
  }
  // Exact one-dimensional k-means on sorted, rounded density values. Prefix
  // sums give the within-class squared error for each proposed contiguous bin.
  function fisher(values,n){
    const a=values.slice().sort(by),count=a.length;
    const s=[0],s2=[0];
    for(const v of a){s.push(s.at(-1)+v);s2.push(s2.at(-1)+v*v)}
    const best=seq(n+1,()=>seq(count+1,()=>Infinity)),prev=seq(n+1,()=>[]);
    best[0][0]=0;
    for(let bins=1;bins<=n;bins++){
      for(let j=bins;j<=count;j++)for(let i=bins-1;i<j;i++){
        if(i>0&&a[i-1]===a[i])continue;
        const score=best[bins-1][i]+s2[j]-s2[i]-(s[j]-s[i])**2/(j-i);
        if(score<best[bins][j]){best[bins][j]=score;prev[bins][j]=i}
      }
    }
    const ends=[];
    for(let b=n,j=count;b>0;b--){ends.unshift(a[j-1]);j=prev[b][j]}
    return ends;
  }
  function cuts(mode,values,n){
    const a=values.slice().sort(by),low=a[0],high=a.at(-1);
    if(mode===0)return seq(n,j=>floor(mix(low,high,(j+1)/n)+1e-10));
    if(mode===1)return seq(n,j=>a[ceil(a.length*(j+1)/n)-1]);
    if(mode===2)return fisher(a,n);
    if(mode===3)return seq(n,j=>floor(low*(high/low)**((j+1)/n)+1e-10));
    const gaps=a.slice(1).map((x,i)=>[x-a[i],a[i]]);
    return gaps.sort((a,b)=>b[0]-a[0]).slice(0,n-1).map(r=>r[1]).concat(high).sort(by);
  }
  const bin=(x,edges)=>edges.findIndex(v=>x<=v);
  function classification(k,[m,n,boost,show]){
    const rows=survey(boost),values=rows.map(d=>d.density),edges=cuts(m,values,n);
    const count=edges.map(()=>0);
    mesh(k,rows);
    for(const d of rows){
      const i=bin(d.density,edges),f=sequential(i/(n-1));
      count[i]++;
      district(k,d,f);value(k,d,show?d.density:d.id,ink(f));
    }
    k.word('Bike homes per km²',480,32,17,dark,700);
    k.word('Up to',515,65,13,muted);k.word('Districts',660,65,13,muted,600,'right');
    for(const [i,t] of edges.entries()){
      const y=87+i*32;
      k.box(482,y-13,24,21,sequential(i/(n-1)),2,'#9fafa1',.5);
      k.word(units(t),515,y+3,15,dark,650,'left',50);
      k.box(568,y-10,63*count[i]/max(...count),14,coast,2);
      k.word(String(count[i]),656,y+3,15,dark,650,'right');
    }
    const empty=count.filter(x=>!x).length;
    return [empty+' empty '+(empty===1?'class':'classes'),'Busiest class  ·  '+max(...count)+' of 24'];
  }
  function symbols(k,[m,r,boost,ghost]){
    const rows=survey(boost).sort((a,b)=>b.own-a.own);
    const top=rows[0].own;
    mesh(k,rows);
    const cut=[50,150,300,550,Infinity];
    const radius=n=>m===2?r*(bin(n,cut)+1)/5:r*sqrt(n/top);
    const mark=(p,n,alpha)=>{
      const s=radius(n);
      const x=p[0],y=p[1],size=s*sqrt(Math.PI);
      k.c.save();k.c.globalAlpha=alpha/100;
      if(m===1)k.box(x-size/2,y-size/2,size,size,blue,0,dark,1.3);
      else dot(k,p,s,blue,dark,1.4);
      k.c.restore();
    };
    for(const d of rows)mark(d.p,d.own,ghost);
    k.word('Bike homes',480,29,18,dark,700);
    const dots=m===2?[50,150,300,550,551]:[round(top/8),round(top/2),top];
    const y=m===2?[58,95,141,199,271]:[72,157,265];
    for(const [i,n] of dots.entries()){
      mark([519,y[i]],n,ghost);
      k.word(m===2?['≤ 50','51–150','151–300','301–550','551+'][i]:units(n),573,y[i]+6,16,dark,650);
    }
    let collisions=0;
    for(const [i,p] of rows.entries())for(const q of rows.slice(i+1)){
      const d=m===1?max(abs(p.p[0]-q.p[0]),abs(p.p[1]-q.p[1])):hypot(p.p[0]-q.p[0],p.p[1]-q.p[1]);
      if(d<(radius(p.own)+radius(q.own))*(m===1?sqrt(Math.PI)/2:1))collisions++;
    }
    return [m===2?'5 size classes':'Shape area ∝ bike homes',collisions+(collisions===1?' overlapping pair':' overlapping pairs')];
  }
  function schemes(k,[m,year,pivot,show]){
    const data=survey(),rows=data.map(d=>({...d,rate:round(mix(d.prior,d.share,year/100))}));
    const f=t=>m===0?sequential(t/80):m===1?diverge((t-pivot)/45):t<pivot?'#d8e3d8':'#19576a';
    mesh(k,rows);
    for(const row of rows){
      const color=f(row.rate);
      district(k,row,color);value(k,row,show?round(row.rate)+'%':row.id,ink(color));
    }
    // A reference value is drawn for reading even on the single-hue scale.
    k.word('Bike ownership',482,43,17,dark,700);
    k.word('Share of homes',482,66,15,muted);
    ramp(k,t=>f(80*t),482,104,174,20);
    const x=482+174*pivot/80;
    k.line([[x,94],[x,131]],hot,2.4);
    k.word(pivot+'%',x,151,15,hot,700,'center');
    k.word('0',482,147,13,muted);k.word('80%',658,147,13,muted,600,'right');
    const n=rows.filter(d=>d.rate>=pivot).length;
    indicator(k,n+' of 24',482,212,'At or above target');
    k.box(482,268,174,12,'#e1e6d9',2);
    k.box(482,268,174*n/24,12,hot,2);
    return [year+'% of the way through the scenario','Target  '+pivot+'%'];
  }
  function bivariate(k,[m,pivot,threshold,show]){
    const rows=survey();
    const pairs=['#ece4d5','#dfbf87','#c77637','#a1d1c5','#a29785','#924c45','#438b99','#555879','#45223e'];
    const nX=t=>t<pivot-12?0:t<pivot+12?1:2;
    const nY=t=>t<threshold*.7?0:t<threshold*1.3?1:2;
    const colors=(i,j)=>m===0?pairs[j*3+i]:m===1?rgb('#fff1cd','#ad5636',i/2):rgb('#deefe2','#24677f',j/2);
    mesh(k,rows);
    let both=0;
    for(const d of rows){
      const i=nX(d.share),j=nY(d.total/d.area),color=colors(i,j);
      district(k,d,color);
      if(i===2&&j===2)both++;
      if(m===1)dot(k,d.p,5+j*7,'#1c5a77dd',cream,1.4);
      if(m===2){
        const x=d.p[0]-12,y=d.p[1]-8;
        k.box(x,y,24,16,cream,2);
        for(let l=0;l<=i;l++)k.box(x+3+7*l,y+3,4,10,hot);
      }
      if(show&&m===0)value(k,d,(i+1)+'·'+(j+1),ink(color));
      if(show&&m>0)name(k,(i+1)+'·'+(j+1),[d.p[0],d.p[1]-12],12,dark);
    }
    k.word('Density ↑',481,31,16,dark,700);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=489+52*i,y=139-48*j;
      k.box(x,y,49,45,colors(i,j));
      if(m===1)dot(k,[x+24,y+22],5+j*7,'#1c5a77dd',cream,1.4);
      if(m===2){
        k.box(x+12,y+15,24,16,cream,2);
        for(let l=0;l<=i;l++)k.box(x+15+7*l,y+18,4,10,hot);
      }
    }
    k.word('Bike share →',489,205,16,dark,700);
    k.word('Middle bins',481,241,14,muted);
    k.word((pivot-12)+' to <'+(pivot+12)+'% bikes',481,267,14,dark,600,'left',180);
    k.word(round(threshold*.7)+' to <'+round(threshold*1.3)+' homes/km²',481,293,14,dark,600,'left',180);
    return ['Top right  ·  '+both+(both===1?' district':' districts'),'Columns × rows  ·  3 × 3'];
  }
  Object.assign(M,{grid,survey,sequential,diverge,ink,district,value,mesh,ramp,indicator,normalizeMap,mean,
    fisher,cuts,bin,classification,symbols,schemes,bivariate});
})();
