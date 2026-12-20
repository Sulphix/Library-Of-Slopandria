// Search variants on the same courtyard. Each log records expansions rather
// than timings. A reset or change of destination creates a fresh trace.
(() => {
  'use strict';
  const yard=window.guide.yard;
  const {V,W,H,clamp,toward,dir,dist,valid,hit,paint,register,polyline,board,status,
    green,cyan,red,ink,purple,amber,chalk,sea,lemon,walls,tile,nx,ny,N,index,cells,gold}=yard;
  const {abs,min,max,floor,hypot}=Math;
  const gap=(i,j)=>[abs(i%nx-j%nx),abs(floor(i/nx)-floor(j/nx))];
  const manhattan=(i,j)=>{const [x,y]=gap(i,j);return x+y};
  const all=cells.map((p,i)=>i).filter(i=>valid(cells[i]));
  const validIds=new Set(all);
  const closest=(p,list=all)=>list.reduce((best,i)=>dist(cells[i],p)<dist(cells[best],p)?i:best);
  const steps=[[1,0],[0,-1],[0,1],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1]];
  const neighbors=cells.map((p,i)=>steps.flatMap(([dx,dy],heading)=>{
    const x=i%nx+dx,y=floor(i/nx)+dy,n=y*nx+x;
    return x>=0&&x<nx&&y>=0&&y<ny&&validIds.has(n)?[{n,heading}]:[];
  }));
  function adjacent(i,visit){
    for(const {n,heading} of neighbors[i])if(heading<4)visit(n,heading);
  }
  function unwind(prev,at){
    const chain=[];
    while(at>=0){chain.push(at);at=prev[at]}
    return chain.reverse();
  }
  // Weighted maps charge for entry. Searching backwards across a reversed
  // edge must therefore charge for the cell we leave, even on a square grid.
  function wave(start,count=N){
    const dist=Array(count).fill(Infinity),prev=Array(count).fill(-1),open=new Set([start]);
    dist[start]=0;
    function relax(i,j,w){
      if(dist[i]+w>=dist[j]-1e-8)return false;
      dist[j]=dist[i]+w;prev[j]=i;open.add(j);
      return true;
    }
    function peek(){
      let best=-1;
      for(const i of open)if(best<0||dist[i]<dist[best])best=i;
      return best;
    }
    return {start,dist,prev,open,peek,relax};
  }
  function distances(start,fees,reverse){
    const w=wave(start);
    while(w.open.size){
      const i=w.peek();
      w.open.delete(i);
      adjacent(i,j=>w.relax(i,j,fees[reverse?i:j]));
    }
    return w.dist;
  }
  function bidirectional(start,end,fees){
    const a=wave(start),b=wave(end),order=[];
    let meet=start===end?start:-1,cost=start===end?0:Infinity;
    while(a.open.size&&b.open.size){
      const ia=a.peek(),ib=b.peek();
      if(a.dist[ia]+b.dist[ib]>=cost)break;
      const back=b.dist[ib]<a.dist[ia],w=back?b:a,i=back?ib:ia;
      w.open.delete(i);
      order.push([i,back?purple:green]);
      adjacent(i,j=>{
        if(w.relax(i,j,fees[back?i:j])&&a.dist[j]+b.dist[j]<cost){
          meet=j;cost=a.dist[j]+b.dist[j];
        }
      });
    }
    const ids=meet<0?[]:[...unwind(a.prev,meet),...unwind(b.prev,meet).reverse().slice(1)];
    return {ids,cost,order,meet};
  }
  function binary(start,end,fees){
    const w=wave(start),queue=[start],seen=new Set(),order=[];
    while(queue.length){
      const i=queue.pop();
      if(seen.has(i))continue;
      seen.add(i);order.push([i,fees[i]?amber:green]);
      if(i===end)break;
      adjacent(i,j=>{
        if(w.relax(i,j,fees[j])){
          if(fees[j])queue.unshift(j);
          else queue.push(j);
        }
      });
    }
    return {ids:unwind(w.prev,end),cost:w.dist[end],order};
  }
  function astar(start,end,fees,h,tie=0,turn=0,link=null){
    // Identical positions reached with different headings can carry different
    // future bills. A fifth heading denotes the first, uncharged departure.
    const count=turn?5:1,cell=s=>floor(s/count),first=count*start+count-1;
    const w=wave(first,N*count),order=[];
    while(w.open.size){
      let best=-1,f=Infinity,secondary=Infinity;
      for(const s of w.open){
        const d=h[cell(s)],value=w.dist[s]+d;
        const second=tie===1?d:tie===2?-d:0;
        if(value<f-1e-9||abs(value-f)<1e-9&&second<secondary){
          best=s;f=value;secondary=second;
        }
      }
      w.open.delete(best);
      const i=cell(best),came=best%count;
      order.push([i,green]);
      if(i===end)return {ids:unwind(w.prev,best).map(cell),cost:w.dist[best],order};
      adjacent(i,(j,heading)=>{
        const extra=turn&&came!==4&&came!==heading?turn:0;
        w.relax(best,count*j+(turn?heading:0),fees[j]+extra);
      });
      if(link){
        if(i===link.a&&link.dir!==1)w.relax(best,link.b,link.price);
        if(i===link.b&&link.dir!==0)w.relax(best,link.a,link.price);
      }
    }
    return {ids:[],cost:Infinity,order};
  }
  function search(id,k,end){
    const [option,sand,y]=k;
    const danger=['exposure','zero-one'].includes(id),portal=id==='off-mesh',bi=id==='bidirectional';
    const start=closest(V(bi||id==='reverse-heuristic'?option:156,id==='zero-one'?option:danger||portal?252:y));
    const risk=V(528,y);
    const exposed=cells.map(p=>danger&&dist(risk,p)<=sand&&hit(risk,p).t>=1);
    const fees=cells.map((p,i)=>danger?(id==='zero-one'?+exposed[i]:1+option*exposed[i]):
      gold(p)?portal?y:sand:1);
    let result,legend='',readout='',link,marks=[],hint=manhattan,extra=0,tie=0,turn=0;
    if(danger){
      legend=id==='zero-one'?'Each red tile costs 1':'Red tile costs '+(1+option);
      readout='Sight '+sand+' u';
    }
    if(id==='grid-metric'){
      hint=(i,j)=>option===0?max(...gap(i,j)):option===1?hypot(...gap(i,j)):manhattan(i,j);
      legend=['Largest gap','Straight line','Count both gaps'][option];
    }
    if(id==='tie-break'){
      tie=option;legend=['Oldest first','Nearest first','Farthest first'][option];
    }
    if(id==='landmarks'){
      marks=[0,nx-1,N-nx,N-1].slice(0,option);
      const tables=marks.map(i=>[distances(i,fees,false),distances(i,fees,true)]);
      extra=2*marks.length;
      hint=(i,j)=>max(manhattan(i,j),...tables.map(([from,to])=>max(from[j]-from[i],to[i]-to[j])));
      legend=marks.length+' landmarks';readout=extra+' field builds';
    }
    if(id==='reverse-heuristic'){
      const perfect=distances(end,fees,true);
      hint=i=>perfect[i];extra=1;legend='Exact cost to goal';readout='1 field build';
    }
    if(id==='turn-cost'){
      turn=option;legend='Direction change +'+turn;
    }
    if(portal){
      link={a:index(V(252,252)),b:index(V(540,252)),price:sand,dir:option};
      hint=()=>0;
      legend=['East only','West only','Either way'][option]+' · cost '+sand;
    }
    const h=cells.map((p,i)=>hint(i,end));
    if(bi){
      result=bidirectional(start,end,fees);
      legend='From both ends';
    }else if(id==='zero-one'){
      result=binary(start,end,fees);
    }else result=astar(start,end,fees,h,tie,turn,link);
    const {ids}=result;
    if(id==='turn-cost'){
      const turns=ids.filter((j,i)=>i>1&&j-ids[i-1]!==ids[i-1]-ids[i-2]).length;
      readout=turns+' turns';
    }
    if(id==='exposure')readout=ids.slice(1).filter(i=>exposed[i]).length+' exposed';
    if(id==='zero-one')readout=(ids.length-1)+' steps';
    if(link)readout=ids.some((j,i)=>i&&abs(j-ids[i-1])===abs(link.a-link.b))?'Link used':'Walk only';
    if(!readout)readout='sand ×'+sand;
    return {...result,start,end,fees,extra,h,points:ids.map(i=>cells[i]),legend,readout,
      link,marks,exposed:danger?exposed:null,risk,radius:sand};
  }
  // In the free-angle studies a straight segment can touch an expanded
  // planter's boundary but cannot enter its interior. Endpoint margins are
  // shared between the grid, smoothed route and corner graph.
  function clear(a,b,padding){
    for(const [x,y,u,v] of walls){
      let lo=0,hi=1;
      for(const [p,d,l,r] of [[a.x,b.x-a.x,x-padding,u+padding],[a.y,b.y-a.y,y-padding,v+padding]]){
        if(abs(d)<1e-9){if(p<=l||p>=r)hi=-1;continue}
        const t=(l-p)/d,s=(r-p)/d;
        lo=max(lo,min(t,s));hi=min(hi,max(t,s));
      }
      if(lo+1e-9<hi)return false;
    }
    return true;
  }
  const routeLength=points=>points.reduce((d,p,i)=>i?d+dist(p,points[i-1]):d,0);
  function straight(id,k,goal){
    const [padding,x,y]=k;
    const inside=p=>valid(p,padding)&&p.x>=padding&&p.x<=W-padding&&p.y>=padding&&p.y<=H-padding;
    const open=all.filter(i=>inside(cells[i])),start=closest(V(x,y),open),end=closest(cells[goal],open);
    const from=cells[start],to=cells[end],verts=[from,to],corners=[],links=[],order=[];
    let checks=0,points,original;
    function visible(a,b){checks++;return clear(a,b,padding)}
    if(id==='visibility-graph'){
      for(const [x,y,u,v] of walls)for(const a of [x-padding,u+padding])for(const b of [y-padding,v+padding]){
        const p=V(a,b);
        if(inside(p))corners.push(p);
      }
      verts.push(...corners);
      const adj=verts.map(()=>[]);
      for(let i=0;i<verts.length;i++)for(let j=0;j<i;j++){
        if(!visible(verts[i],verts[j]))continue;
        adj[i].push(j);adj[j].push(i);
        links.push([verts[i],verts[j]]);
      }
      const w=wave(0,verts.length);
      while(w.open.size){
        const i=w.peek();
        order.push([verts[i],purple]);w.open.delete(i);
        if(i===1)break;
        for(const j of adj[i])w.relax(i,j,dist(verts[i],verts[j]));
      }
      points=unwind(w.prev,1).map(i=>verts[i]);
    }else{
      const w=wave(start),closed=new Set();
      const estimate=cells.map(p=>dist(p,to));
      while(w.open.size){
        let best=Infinity,i=-1;
        for(const j of w.open)if(w.dist[j]+estimate[j]<best){best=w.dist[j]+estimate[j];i=j}
        w.open.delete(i);closed.add(i);order.push([i,green]);
        if(i===end)break;
        for(const {n:j} of neighbors[i]){
          if(closed.has(j)||!inside(cells[j])||!visible(cells[i],cells[j]))continue;
          const prev=w.prev[i];
          const from=id==='theta-star'&&prev!==-1&&visible(cells[prev],cells[j])?prev:i;
          w.relax(from,j,dist(cells[from],cells[j]));
        }
      }
      points=unwind(w.prev,end).map(i=>cells[i]);
      if(id==='string-pulling'){
        original=points;
        points=[from];
        for(let i=0;i<original.length-1;){
          let j=original.length-1;
          while(j>i+1&&!visible(original[i],original[j]))j--;
          points.push(original[j]);i=j;
        }
      }
    }
    const length=routeLength(points);
    return {points,original,order,links,corners,start,end,padding,length,checks,
      legend:checks+' segment tests',readout:(points.length-1)+' legs'};
  }
  function show(o,d,u){
    const {points,order}=d;
    const phase=clamp(u/.45),m=clamp((u-.45)/.55);
    const n=Math.ceil(order.length*phase);
    o.target=cells[d.end];o.vel=V(0,0);o.agentScale=.82;
    o.a.p=points[0];
    const total=routeLength(points);
    let remaining=total*m;
    for(let i=1;i<points.length;i++){
      const len=dist(points[i-1],points[i]);
      o.a.angle=dir(points[i-1],points[i]);
      o.a.p=toward(points[i-1],points[i],clamp(remaining/(len||1)));
      if(remaining<=len)break;
      remaining-=len;
    }
    o.underlay=(c,debug)=>{
      const b=board(c);
      if(debug){
        if(d.padding)for(const [x,y,a,z] of walls)b.box(x-d.padding,y-d.padding,a-x+2*d.padding,z-y+2*d.padding,0,'#8e653924','#94543785',1.8);
        for(let i=0;i<n;i++){
          const [id,tint]=order[i];
          if(typeof id==='number'){
            const q=cells[id];
            b.box(q.x-10.5,q.y-10.5,21,21,3,tint+(i<n-8?'64':'b6'));
          }else b.dot(id,10,tint+'7f');
        }
        if(d.links)for(const [a,z] of d.links)b.line(a,z,purple+'69',1.4);
        if(d.corners)for(const p of d.corners)b.dot(p,4,purple,chalk,1.5);
        for(const id of d.marks||[])b.dot(cells[id],8,purple,chalk,2);
        if(d.meet>=0)b.dot(cells[d.meet],13,null,purple,4);
        if(d.original)polyline(b,d.original,purple,3,[4,5]);
        if(d.link){
          const {a,dir,b:end}=d.link;
          const p=cells[a],q=cells[end];
          b.line(p,q,purple,5,[10,6]);
          if(dir!==1)b.arrow(toward(p,q,.6),toward(p,q,.72),purple,4,14);
          if(dir!==0)b.arrow(toward(p,q,.4),toward(p,q,.28),purple,4,14);
          b.dot(p,14,purple,chalk,3);b.dot(q,14,purple,chalk,3);
        }
      }
      if(d.exposed){
        if(debug)for(const i of all)if(d.exposed[i]){
          const p=cells[i];
          b.box(p.x-10.5,p.y-10.5,21,21,3,red+'8e');
        }
        b.dot(d.risk,14,red,ink,2);b.dot(d.risk,6,chalk);
        if(debug)b.dot(d.risk,d.radius,null,red,2,[8,6]);
      }
      if(phase===1){
        polyline(b,points,ink,6);polyline(b,points,'#baffd5',2.4);
        if(d.length&&debug)for(const p of points)b.dot(p,4,ink);
        if(o.id==='turn-cost'&&debug)for(let i=2;i<d.ids.length;i++){
          if(d.ids[i]-d.ids[i-1]!==d.ids[i-1]-d.ids[i-2])b.dot(points[i-1],7,amber,chalk,2);
        }
      }
      b.dot(points[0],6,ink,chalk,2);
      if(debug){
        // Keep the visit legend clear of the goal, the launch and the scout.
        const options=[[12,57],[W-227,57],[12,H-101],[W-227,H-101],[12,11],[W-227,11],[12,H-53],[W-227,H-53]];
        const [x,y]=options.find(([x,y])=>[o.target,o.a.p,points[0],...points].every(p=>
          p.x<x-26||p.x>x+241||p.y<y-25||p.y>y+67))||
          options.find(([x,y])=>[o.target,o.a.p,points[0]].every(p=>
            p.x<x-26||p.x>x+241||p.y<y-25||p.y>y+67))||options[0];
        b.box(x,y,215,42,10,ink+'ec');b.center(d.legend,x+107,y+21,18,chalk,650,198);
      }
    };
    const number=d.length!=null?Math.round(d.length)+' u':'cost '+d.cost;
    status(o,phase<1?'Searching':m<1?'Following':'Arrived',
      n+' visits · '+number+' · '+d.readout,phase);
  }
  register('route',search,show);
  register('angle',straight,show);
  yard.routes={distances,bidirectional,binary,astar,clear,routeLength,neighbors,all,unwind,adjacent};
})();
