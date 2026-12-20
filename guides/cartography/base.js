// Kestrel Sound is fictional. Local work uses east-right, south-down coordinates
// on a 680 × 330 drawing with 20 metres per drawing unit before zoom.
(() => {
  'use strict';
  function tools(state){
    if (state.before) return;
    const out=document.createElement('output');
    out.className='map-reading';
    out.setAttribute('aria-label','Map reading');
    out.setAttribute('aria-live','polite');
    state.tools.append(out);
    state.announce=lines=>{
      const text=lines.filter(Boolean).join(' · ');
      if(out.textContent!==text)out.textContent=text;
    };
  }
  window.atlas({
    title:'Cartography & map design',
    description:'Follow a chart through projection, styling and navigation. The islands, counts and journeys are invented. The map calculations use the settings shown.',
    scope:'Kestrel Sound is an original teaching map. The world studies use a sphere, the port uses a flat local grid and the district studies use synthetic household data. Each comparison isolates one choice about representation. Use these fictional illustrations for design experiments only.',
    chapters:[], setup:tools
  });
  const g=window.guide;
  const {PI,sin,cos,hypot,abs,min,max,round}=Math;
  const rad=PI/180,clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const lerp=([x,y],[X,Y],t)=>[mix(x,X,t),mix(y,Y,t)];
  const dist=([x,y],[X,Y])=>hypot(x-X,y-Y);
  const mid=(p,q)=>lerp(p,q,.5);
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const closed=points=>[...points,points[0]];
  const length=pts=>sum(pts.slice(1).map((b,i)=>dist(pts[i],b)));
  function pointAt(pts,d){
    for(let i=1;i<pts.length;i++){
      const n=dist(pts[i-1],pts[i]);
      if(d<=n&&n>0)return lerp(pts[i-1],pts[i],max(0,d)/n);
      d-=n;
    }
    return pts.at(-1);
  }
  function random(seed){
    let state=seed>>>0;
    return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  }
  function polygon(poly){
    let cross=0,cx=0,cy=0;
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],w=x*v-u*y;
      cross+=w;cx+=w*(x+u);cy+=w*(y+v);
    }
    return {area:abs(cross)*.5,center:[cx/(3*cross),cy/(3*cross)]};
  }
  function inside([x,y],points){
    let yes=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j];
      if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))yes=!yes;
    }
    return yes;
  }
  function segDist(p,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],square=dx*dx+dy*dy;
    const t=square?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/square):0;
    return dist(p,lerp(a,b,t));
  }
  function bounds(points){
    const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
    return [min(...x),min(...y),max(...x),max(...y)];
  }
  function fit(points,x,y,w,h){
    const [a,b,c,d]=bounds(points),scale=min(w/(c-a),h/(d-b));
    return ([u,v])=>[x+w/2+scale*(u-(a+c)/2),y+h/2+scale*(v-(b+d)/2)];
  }
  function rgb(a,b,v){
    const component=(s,i)=>parseInt(s.substr(1+2*i,2),16);
    return '#'+seq(3,i=>round(mix(component(a,i),component(b,i),clamp(v))).toString(16).padStart(2,'0')).join('');
  }
  const sea='#b9dade',shoal='#e0efde',land='#f7edcb',coast='#37777c',pine='#a9c6a2',
    blue='#285379',hot='#bd482e',dark='#203e48',muted='#547272',cream='#fffdf1',gold='#ecb34b';
  function dash(k,pattern,fn){
    k.c.save();k.c.setLineDash(pattern);fn();k.c.restore();
  }
  function clip(k,x,y,w,h,fn,r=0){
    k.c.save();k.c.beginPath();k.c.roundRect(x,y,w,h,r);k.c.clip();fn();k.c.restore();
  }
  function clipShape(k,points,fn){
    k.c.save();k.line(points,null);k.c.closePath();k.c.clip();fn();k.c.restore();
  }
  function dot(k,p,r=4,fill=dark,stroke=cream,width=1.5){
    k.oval(p[0],p[1],r,r,fill,stroke,width);
  }
  function name(k,text,p,size=14,color=dark,align='center',halo=cream,width=3,weight=650){
    const c=k.c;
    c.font=weight+' '+size+'px "Segoe UI",sans-serif';
    c.textAlign=align;
    if(halo&&width){c.strokeStyle=halo;c.lineWidth=width;c.strokeText(text,p[0],p[1])}
    c.fillStyle=color;c.fillText(text,p[0],p[1]);
  }
  function arrow(k,p,angle,fill=hot,size=9,edge=cream){
    const c=k.c;
    c.save();c.translate(...p);c.rotate(angle);
    const pts=[[size,0],[-.72*size,.68*size],[-.35*size,0],[-.72*size,-.68*size]];
    k.line(closed(pts),edge,1.5,fill);
    c.restore();
  }
  // All maps have a large canvas view and a plain-text copy of their measurements.
  function chapter({render,rows,checks,reading={},...spec}){
    const topics=g.series({...spec,rows:rows.map(r=>r.slice(0,7)),render(k,item,values,t,state){
      const label=spec.legend||'Kestrel Sound';
      k.head(item.title,label);
      k.box(20,58,680,330,cream,10,'#c5d0c4');
      const c=k.c;
      c.save();c.translate(20,58);
      c.beginPath();c.roundRect(0,0,680,330,10);c.clip();
      const lines=render(k,values,item);
      c.restore();
      k.foot(...lines);
      state.announce?.(lines);
    }});
    for(const [i,t] of topics.entries()){
      // The verification instruction travels with a skill, separate from the
      // exercise that refers to the port, the synthetic globe or its districts.
      t.verify=rows[i][7]||checks||spec.experiment;
      for(const [j,ref] of (reading[t.id]||[]).entries()){
        const key=t.id+'-extra-'+j;
        g.sources[key]=ref;t.refs+=' '+key;
      }
    }
    return topics;
  }
  // Hand-drawn coastline with a reproducible series of short survey vertices.
  // Detail lives in the source line so changes in shape come from the operation.
  function subdivide(path,depth,rough=0.15,seed=8){
    const rnd=random(seed);
    for(let pass=0;pass<depth;pass++){
      const out=[path[0]];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],a=rough*(rnd()*2-1);
        out.push([(x+u)/2-a*(v-y),(y+v)/2+a*(u-x)],path[i]);
      }
      path=out;
    }
    return path;
  }
  const line=[[0,223],[33,237],[74,217],[97,228],[120,192],[162,193],[181,229],[213,239],[230,185],
    [258,200],[274,167],[319,139],[338,149],[330,168],[361,173],[382,153],[392,118],[422,124],
    [435,110],[417,90],[442,77],[472,84],[491,137],[510,138],[517,169],[539,154],[558,198],
    [575,173],[592,220],[633,177],[652,198],[665,189],[680,200]];
  const shore=subdivide(line,3,.2,21);
  const mainland=[[-500,-500],[-500,223],...shore,[1180,200],[1180,-500]];
  const island=(x,y,w,h,n,seed)=>{
    const rnd=random(seed);
    return seq(n,i=>{
      const a=i*2*PI/n,r=1+.14*sin(3*a)+.24*(rnd()-.5);
      return [x+r*w*cos(a),y+r*h*sin(a)];
    });
  };
  const islands=[island(336,251,81,39,42,2),island(493,259,42,36,32,12),
    island(432,216,12,8,17,133),island(392,300,17,8,16,3),island(353,309,9,6,12,46),
    island(623,272,18,23,20,43),island(232,297,28,12,22,44),island(81,277,19,10,19,0),
    island(124,317,12,6,14,9),island(41,265,14,5,14,32)];
  const ports=[
    [64,154,'Juniper',5],[162,102,'Upper Mill',4],[239,154,'Saltend',9],
    [327,113,'West Quay',6],[400,66,'Larch',3],[549,90,'Gull Bay',7],
    [626,160,'East Gate',4],[334,255,'Bell Isle',6],[495,261,'Drift',4],
    [78,54,'Cairn',3],[213,37,'Moor',2],[307,53,'Vale',2],
    [520,37,'Moss',1],[612,68,'Rock',2],[130,150,'Kite',2],[198,181,'Dune',3],
    [286,123,'Keel',1],[366,86,'Jetty',2],[115,68,'Loft',1],[585,127,'Pin',2],
    [339,46,'Wren',1],[488,52,'Dusk',3],[294,249,'Oak',2],[376,248,'Seal',1],
  ];
  const route=ids=>ids.map(i=>ports[i].slice(0,2));
  const roads=[[[-90,155],...route([0,14,15,2,16,3,17,4,21,5,19,6]),[770,144]],
    [[60,-130],...route([9,18,1,14])],route([0,9]),route([1,15]),route([1,10,11,20,4]),
    route([11,16]),route([21,12,5,13,6]),route([22,7,23]),[[226,-75],...route([10,1])]];
  const ferry=[route([2,22,7,8,5]),route([3,7])];
  const river=subdivide([[278,-40],[254,35],[280,55],[260,96],[275,109],[253,135],[246,176],[237,197]],3,.13);
  function basemap(k,{net=true,water=sea,fill=land,outline=coast,forest=true,rivers=true,weight=1}={}){
    k.box(-550,-550,1900,1500,water);
    const landforms=[mainland,...islands];
    for(const ring of landforms)k.line(closed(ring),shoal,8*weight);
    for(const ring of landforms)k.line(closed(ring),outline,1.4*weight,fill);
    if(forest){
      for(const [i,p] of [[0,[22,62,75,47]],[1,[181,31,45,33]],[2,[350,12,85,58]],[3,[643,28,87,68]],[4,[348,257,43,20]]]){
        const bounds=i===4?islands[0]:mainland;
        clipShape(k,bounds,()=>k.line(island(...p,28,i+14),null,0,pine));
      }
    }
    if(rivers){
      k.line(river,water,4*weight);
      k.line(river,'#509fb1',1.2*weight);
    }
    if(net){
      for(const [i,pts] of roads.entries())k.line(pts,i?'#bcaa87':'#975c3d',(i?3.5:6.5)*weight);
      for(const [i,pts] of roads.entries())k.line(pts,i?cream:'#ffd589',(i?2.3:4.5)*weight);
      dash(k,[5*weight,5*weight],()=>ferry.forEach(pts=>k.line(pts,coast,1.8*weight)));
    }
  }
  function labels(k,n=9){
    for(const [x,y,text] of ports.slice(0,n)){
      dot(k,[x,y]);
      name(k,text,[x,y-9]);
    }
  }
  const atlas={chapter,rad,clamp,mix,lerp,mid,dist,seq,sum,closed,pointAt,length,random,polygon,inside,segDist,
    bounds,fit,rgb,sea,shoal,land,coast,pine,blue,hot,dark,muted,cream,gold,dash,clip,clipShape,dot,name,arrow,
    subdivide,line,shore,mainland,islands,ports,route,roads,ferry,river,island,basemap,labels};
  g.maps=atlas;
})();
