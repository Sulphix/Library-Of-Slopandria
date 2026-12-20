// The same small street graph drives routing, reachable junctions and centrality.
// Nodes use metres. Each edge represents a traversable street segment.
(() => {
  'use strict';
  const town=window.guide.city,{n,dist,dec,mix,span}=town;
  function network(cols,rows,dx,dy,allow=()=>true){
    const points=n(cols*rows,i=>[(i%cols)*dx,Math.floor(i/cols)*dy]);
    const links=[],edges=n(points.length,()=>[]),id=(x,y)=>x+y*cols;
    function connect(u,v){
      const d=dist(points[u],points[v]);
      links.push([u,v]);edges[u].push([v,d]);edges[v].push([u,d]);
    }
    for(let i=0;i<points.length;i++){
      const x=i%cols,y=Math.floor(i/cols);
      if(x<cols-1&&allow(x,y,x+1,y))connect(i,i+1);
      if(y<rows-1&&allow(x,y,x,y+1))connect(i,i+cols);
    }
    return {points,links,edges,id,connect};
  }
  // Weighted Dijkstra with path counts for tied routes. Positive link lengths
  // guarantee predecessors are settled before their successors.
  function solve(graph,a,cost=(i,j,d)=>d){
    const {edges}=graph,N=edges.length,parents=n(N,()=>[]),order=[];
    const d=Array(N).fill(Infinity),ways=Array(N).fill(0),settled=new Set();
    d[a]=0;ways[a]=1;
    while(true){
      let u=-1,best=Infinity;
      for(let i=0;i<N;i++)if(!settled.has(i)&&d[i]<best){u=i;best=d[i]}
      if(u<0)break;
      order.push(u);settled.add(u);
      for(const [v,len] of edges[u]){
        const b=d[u]+cost(u,v,len);
        if(b<d[v]-1e-8){d[v]=b;parents[v]=[];ways[v]=0}
        if(Math.abs(b-d[v])<1e-8){parents[v].push(u);ways[v]+=ways[u]}
      }
    }
    function routeTo(b){
      if(!isFinite(d[b]))return [];
      const path=[b];
      while(b!==a){b=parents[b][0];path.push(b)}
      return path.reverse();
    }
    return {d,ways,parents,order,routeTo};
  }
  function centrality(graph){
    const N=graph.points.length;
    const degrees=graph.edges.map(e=>e.length/(N-1)),close=[],between=Array(N).fill(0);
    for(let i=0;i<N;i++){
      const {d,ways,parents,order}=solve(graph,i),flow=Array(N).fill(0);
      close.push((N-1)/d.reduce((a,b)=>a+b,0));
      for(const j of order.reverse()){
        for(const p of parents[j])flow[p]+=(1+flow[j])*ways[p]/ways[j];
        if(j!==i)between[j]+=flow[j]/((N-1)*(N-2));
      }
    }
    return [degrees,close,between];
  }
  function pattern(type,sides,arrival){
    const mid=sides/2,r=(x,y)=>Math.max(Math.abs(x-mid),Math.abs(y-mid));
    const graph=network(sides+1,sides+1,600/sides,300/sides,(x,y,a,b)=>{
      if(type===1)return x===a||y===mid;
      if(type===2)return r(x,y)===r(a,b)||x===a&&x===mid||y===b&&y===mid;
      return true;
    });
    if(type===2||type===3)for(let i=0;i<sides;i++){
      graph.connect(graph.id(i,i),graph.id(i+1,i+1));
      graph.connect(graph.id(i,sides-i),graph.id(i+1,sides-i-1));
    }
    const a=graph.id(0,0),b=graph.id(sides,arrival===1?mid:arrival*sides/2);
    const {d,routeTo,ways}=solve(graph,a);
    const total=graph.links.reduce((sum,[u,v])=>sum+dist(graph.points[u],graph.points[v]),0);
    return {graph,a,b,path:routeTo(b),length:d[b],count:ways[b],total};
  }
  function base(d,graph,river=false){
    d.lotGrid(16,54,688,338,34);
    const loc=([x,y])=>[60+x,73+y],p=graph.points.map(loc);
    if(river){
      d.ripples(382,54,55,338);
      for(const x of [380,439])for(let i=0;i<8;i++)d.canopy(x,92+i*40,6);
    }
    for(const [u,v] of graph.links)d.line([p[u],p[v]],d.walk,17);
    for(const [u,v] of graph.links)d.line([p[u],p[v]],d.road,10);
    for(const [u,v] of graph.links)d.dash([p[u],p[v]],'#f7e6bdab',1.2,[4,6]);
    return p;
  }
  function patternDraw(d,[type,sides,arrival]){
    const {graph,a,b,path,length,count,total}=pattern(type,sides,arrival);
    const p=base(d,graph);
    for(const [i,pt] of p.entries())if(graph.edges[i].length>2)d.dot(...pt,4,d.white);
    d.trace(path.map(i=>p[i]),d.route,6,71,35);
    d.badge(...p[a],'A');d.badge(...p[b],'B',d.route);
    d.scale(81,352,100,100);
    return ['A → B    '+Math.round(length)+' m   ·   '+count+' shortest '+(count===1?'route':'routes'),'All streets   '+dec(total/1000,2)+' km'];
  }
  const crossings=(bridge)=>network(7,5,100,75,(x,y,a)=>!(x===3&&a===4)||y===bridge);
  function access(mode,budget,row){
    const graph=crossings(1),a=graph.id(2,row);
    const d=mode===0?graph.points.map(pt=>dist(pt,graph.points[a])):
      solve(graph,a,(i,j,len)=>len+(mode===2&&(i%7===3&&j%7===4||i%7===4&&j%7===3)?60:0)).d;
    return {graph,a,d,visit:d.map(x=>x<=budget)};
  }
  function accessDraw(d,[mode,minutes,row]){
    const budget=minutes*60,result=access(mode,budget,row);
    const {graph,a,visit}=result,p=base(d,graph,true);
    d.c.save();
    d.c.setLineDash([6,5]);
    d.dot(...p[a],budget,'#c7eacf45',d.pine,2);
    d.c.restore();
    for(const [u,v] of graph.links)if(visit[u]&&visit[v])d.line([p[u],p[v]],d.teal,5);
    for(let i=0;i<p.length;i++){
      d.dot(...p[i],10,d.white,d.edge,1.3);
      if(visit[i])d.dot(...p[i],7,d.teal);
    }
    if(mode===2)d.badge(410,192,'+60 s',d.route);
    d.badge(...p[a],'Start',d.route);
    d.scale(81,343,100,100);
    const extra=visit.filter((b,i)=>!b&&dist(p[i],p[a])<=budget).length;
    return [visit.filter(Boolean).length+' of '+p.length+' nodes inside   ·   '+minutes+' min',extra+' in radius but missed'];
  }
  function importance(d,[mode,bridge,cut]){
    const graph=network(7,5,100,75,(x,y,a,b)=>{
      if(x===3&&a===4)return y===bridge;
      if(x===1&&a===2)return y===1||y===3;
      return y===b||x!==5||y!==cut;
    });
    const p=base(d,graph,true),scores=centrality(graph)[mode],max=Math.max(...scores);
    const winners=scores.flatMap((s,i)=>s>max-1e-10?[i]:[]);
    for(const [i,pt] of p.entries()){
      const win=winners.includes(i);
      d.dot(...pt,4+12*Math.sqrt(scores[i]/max),win?d.route:d.teal,d.white,2);
      if(win)d.dot(...pt,4,d.sun);
    }
    d.badge(410,73+bridge*75+30,'Bridge',d.ink);
    d.scale(81,343,100,100);
    const i=winners[0];
    const label=[graph.edges[i].length+' connecting streets',Math.round(1/max)+' m mean distance',dec(100*max)+'% of shortest trips'][mode];
    return ['Peak in red   ·   '+label,winners.length+' top '+(winners.length>1?'junctions':'junction')];
  }
  function passage(mode,length,offset){
    const x0=length*.18,x1=length*offset/100,a=[x0,0],b=[x1,60];
    const via=mode===0?(x0+x1<=length?0:length):length/2;
    const pts=mode===2?[a,b]:[a,[via,0],[via,60],b];
    return {pts,x0,x1,walk:span(pts),direct:dist(a,b)};
  }
  function passageDraw(d,[mode,length,offset]){
    const {pts,x0,x1,walk,direct}=passage(mode,length,offset);
    const ratio=Math.min(560/length,212/60),w=ratio*length,h=60*ratio;
    const l=360-w/2,t=223-h/2,screen=([x,y])=>[l+x*ratio,t+y*ratio];
    d.lotGrid(16,54,688,338,38);
    d.box(l-31,t-36,w+62,h+72,d.road,19);
    d.box(l-11,t-12,w+22,h+24,d.walk,6);
    d.box(l+9,t+9,w-18,h-18,d.grass,3);
    const plan=pts.map(screen);
    for(const y of [t+11,t+h-44]){
      const target=mode===1?360:mode===2?l+ratio*(x0+(x1-x0)*(y+16-t)/h):0;
      for(let x=l+13;x<l+w-36;x+=25){
        if(!mode||Math.abs(x+11-target)>(mode===2?23+17*Math.abs(x0-x1)/60:19))d.block(x,y,21,32);
      }
    }
    for(let x=l+34;x<l+w-25;x+=36)d.canopy(x,220,12);
    if(mode===1)d.line([plan[1],plan[2]],d.walk,20);
    if(mode===2)d.line(plan,d.walk,19);
    d.dash([plan[0],plan.at(-1)],d.ink,2.4);
    d.trace(plan,d.route,5,76,15);
    d.badge(...plan[0],'A');d.badge(...plan.at(-1),'B');
    d.measure(l,t-25,l+w,t-25,length+' m');
    return ['Walk   '+dec(walk)+' m   ·   Direct   '+dec(direct)+' m','Detour   '+dec(walk/direct,2)+'×'];
  }
  function permissions(d,[m,reach,row]){
    const gap=reach*2.7,x=360-gap/2,X=360+gap/2,y=223+(row-1)*24;
    d.lotGrid(16,54,688,338,39);d.ripples(332,54,56,338);
    const direct=[[65,y],[655,y]],outer=[[65,y],[x,y],[x,93],[X,93],[X,y],[655,y]];
    for(const w of [27,18]){
      const col=w===27?d.walk:d.road;
      d.line(outer,col,w);d.line(direct,col,w);
    }
    // This small graph has only two alternatives. Every open link has equal
    // cost per metre. Animated markers share a schematic speed.
    const allowed=[[1,1,1],[1,1,0],[1,0,0],[0,0,0]][m],tags=['Walk','Bus','Car'];
    const names=['Open link','Bus gate','Walk link','Closed link'];
    const col=[d.teal,d.route,d.slate];
    for(let i=0;i<3;i++){
      const off=(i-1)*10;
      const path=allowed[i]?direct:outer;
      const points=path.map(([a,b])=>[a===x?x+off:a===X?X-off:a,b+off]);
      d.trace(points,col[i],4,70,25+61*i);
    }
    d.badge(360,y+40,names[m],d.ink);
    for(let i=0;i<3;i++){
      d.box(56+205*i,328,190,43,d.white,9);
      d.dot(75+i*205,349,7,col[i]);
      const len=(allowed[i]?span(direct):span(outer))/2.7;
      d.word(tags[i]+'  '+Math.round(len)+' m',92+205*i,355,17,col[i],700);
    }
    d.badge(65,y,'A');d.badge(655,y,'B');
    return [allowed.reduce((a,b)=>a+b)+' of 3 modes use the direct link','Detour  +'+dec(2*(y-93)/2.7)+' m'];
  }
  function detour(mode,side,row){
    // Isolate redundancy in one small, fictional network. A signed bypass
    // returns to the same crossing. A real second crossing reaches both banks.
    const networkMap=network(7,5,100,75,(x,y,a,b)=>{
      if(x===3&&a===4)return y===2||mode===2&&y===side;
      if(x===2&&a===3&&y!==2)return mode>0&&y===side;
      if(x===4&&a===5&&y!==2)return mode===2&&y===side;
      return true;
    });
    const s=networkMap.id(0,row),t=networkMap.id(6,row);
    const closed=networkMap.id(3,2);
    const norm=solve(networkMap,s),alt=solve(networkMap,s,(i,j,len)=>
      Math.min(i,j)===closed&&Math.max(i,j)===closed+1?Infinity:len);
    return {graph:networkMap,normal:norm.d[t],after:alt.d[t],path:alt.routeTo(t),s,t};
  }
  function detourDraw(d,[mode,side,row]){
    const {graph,normal,after,path,s,t}=detour(mode,side*4,row),p=base(d,graph,true);
    d.line([[403,215],[417,231]],d.route,6);d.line([[403,231],[417,215]],d.route,6);
    // Mark the candidate street on the west bank even where no connection exists.
    const y=73+side*300;
    if(!mode)d.dash([[260,y],[360,y]],d.rust,3);
    if(isFinite(after))d.trace(path.map(i=>p[i]),d.teal,5,72,44);
    d.badge(...p[s],'A');d.badge(...p[t],'B');
    d.badge(410,252,'Closed',d.route);
    d.scale(81,343,100,100);
    return ['Normal trip   '+normal+' m',isFinite(after)?'Closure   '+after+' m':'Closure   disconnected'];
  }
  town.net={network,solve,centrality,pattern,access,passage,detour};
  town.routeView={patternDraw,accessDraw,importance,passageDraw,permissions,detourDraw};
})();
