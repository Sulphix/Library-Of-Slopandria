// Map geometry operators. All open-line filters preserve the endpoints.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {mix,lerp,seq,closed,sum,inside,dist,mid,length,segDist,polygon,shore,islands,mainland,ports,
    hot,dark,blue,muted,cream,coast,sea,land,gold,shoal,dash,clip,dot,name}=M;
  const {abs,sqrt,hypot,min,max,round}=Math;
  function douglas(points,tol){
    const keep=new Set([0,points.length-1]);
    const pending=[[0,points.length-1]];
    while(pending.length){
      const [a,b]=pending.pop();
      let d=tol,best=-1;
      for(let j=a+1;j<b;j++){
        const s=segDist(points[j],points[a],points[b]);
        if(s>d){d=s;best=j}
      }
      if(best>0){keep.add(best);pending.push([a,best],[best,b])}
    }
    return points.filter((p,i)=>keep.has(i));
  }
  function visvalingam(points,area){
    const result=points.slice();
    while(result.length>2){
      let minArea=area,remove=-1;
      for(let i=1;i<result.length-1;i++){
        const [[x,y],[u,v],[p,q]]=[result[i-1],result[i],result[i+1]];
        const size=.5*abs((u-x)*(q-y)-(v-y)*(p-x));
        if(size<minArea){minArea=size;remove=i}
      }
      if(remove<0)break;
      result.splice(remove,1);
    }
    return result;
  }
  function radial(points,tol){
    const out=[points[0]];
    for(const point of points.slice(1,-1))if(dist(point,out.at(-1))>=tol)out.push(point);
    return out.concat([points.at(-1)]);
  }
  function chaikin(points){
    const out=[points[0]];
    for(let i=1;i<points.length-1;i++)out.push(lerp(points[i-1],points[i],.75),lerp(points[i],points[i+1],.25));
    return out.concat([points.at(-1)]);
  }
  function average(points){
    return points.map((p,i)=>i===0||i===points.length-1?p:lerp(p,mid(points[i-1],points[i+1]),2/3));
  }
  function spline(points,basis=false){
    const pts=basis?[points[0],...points,points.at(-1)]:points;
    const out=[];
    for(let i=0;i<pts.length-1;i++){
      const p=[pts[max(i-1,0)],pts[i],pts[i+1],pts[min(pts.length-1,i+2)]];
      for(let j=0;j<10;j++){
        const t=j/10,u=t*t,v=u*t;
        const w=basis?[(1-t)**3,4-6*u+3*v,1+3*t+3*u-3*v,v]:
          [-t+2*u-v,2-5*u+3*v,t+4*u-3*v,v-u];
        out.push([0,1].map(k=>sum(w.map((x,h)=>x*p[h][k]))/(basis?6:2)));
      }
    }
    out.push(pts.at(-1));
    return out;
  }
  function maxMiss(samples,line){
    let result=0;
    for(const p of samples){
      let best=Infinity;
      for(let j=1;j<line.length;j++)best=min(best,segDist(p,line[j-1],line[j]));
      result=max(result,best);
    }
    return result;
  }
  function coastLines(k,source,result,corners,zoom,overlay){
    const P=([x,y])=>[340+(x-340)*zoom,165+(y-165)*zoom];
    k.box(0,0,680,330,sea);
    const path=result.map(P);
    const base=source.map(P);
    k.line([...path,[path.at(-1)[0],-400],[path[0][0],-400]],null,0,land);
    k.line(path,shoal,12);
    if(overlay)k.line(base,hot,1.8);
    k.line(path,blue,2.7);
    for(const p of corners)dot(k,P(p),3.2,dark,cream,1);
    k.box(20,17,overlay?204:125,34,cream,7);
    k.line([[33,34],[54,34]],blue,3);k.word('Result',63,39,14,dark,650);
    if(overlay){
      k.line([[122,34],[141,34]],hot,2);k.word('Source',150,39,14,dark,650);
    }
    k.box(16,278,199,36,cream,7);
    k.word('Largest vertex miss',29,301,13,muted,600);
    k.word((maxMiss(source,result)*zoom).toFixed(1),203,301,15,blue,700,'right',50);
  }
  function simplifyMap(k,[m,t,zoom,overlay]){
    const z=zoom/100,threshold=t/z;
    const result=[douglas,visvalingam,radial][m](shore,m===1?threshold**2:threshold);
    coastLines(k,shore,result,result,z,overlay);
    return [shore.length+' vertices → '+result.length,'Limit  '+(m===1?t*t+' units²':t+' units')];
  }
  function smoothMap(k,[m,t,zoom,overlay]){
    const src=douglas(shore,t);
    const result=[p=>chaikin(chaikin(p)),average,p=>spline(p),p=>spline(p,true)][m](src);
    coastLines(k,src,result,src,zoom/100,overlay);
    return [src.length+' control points  ·  '+result.length+' samples','Length  '+(length(result)*.02).toFixed(2)+' km'];
  }
  // Both shores meet on the same row at each edge. Every chain is monotone
  // in x, so differences can be integrated exactly between all breakpoints.
  const boundary=seq(69,j=>[10*j,167+34*Math.sin(j/6)+17*Math.cos(j/2.5)+8*Math.sin(j*2.7)]);
  function height(line,x){
    let i=1;
    while(i<line.length-1&&x>line[i][0])i++;
    const a=line[i-1],b=line[i];
    return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]));
  }
  function mismatch(a,b){
    const xs=Array.from(new Set(a.concat(b).map(p=>p[0]))).sort((x,y)=>x-y);
    const parts=[];
    for(let i=1;i<xs.length;i++){
      const p=xs[i-1],q=xs[i];
      const u=height(a,p),v=height(a,q),y=height(b,p),z=height(b,q);
      const left=y-u,right=z-v;
      const add=points=>{
        const area=polygon(points).area;
        if(area>1e-7)parts.push({points,area,gap:sum(points.slice(0,2).map(([x])=>height(b,x)-height(a,x)))>0});
      };
      if(left*right<0){
        const cross=lerp([p,u],[q,v],left/(left-right));
        add([[p,u],cross,[p,y]]);
        add([cross,[q,v],[q,z]]);
      }else add([[p,u],[q,v],[q,z],[p,y]]);
    }
    return {parts,gap:sum(parts.filter(a=>a.gap).map(p=>p.area)),overlap:sum(parts.filter(a=>!a.gap).map(p=>p.area))};
  }
  function edges(k,[m,t,guide]){
    const a=douglas(boundary,t);
    const b=m===0?douglas(boundary,t*.38):a;
    const {parts,gap,overlap}=mismatch(a,b);
    k.line([...a,[680,0],[0,0]],null,0,'#d7e5bf');
    k.line([...b,[680,330],[0,330]],null,0,sea);
    for(const p of parts)k.line(closed(p.points),p.gap?hot:blue,.75,p.gap?'#ea8160':'#4c579d');
    if(guide)dash(k,[5,3],()=>k.line(boundary,'#6b736b',1.4));
    k.line(a,dark,1.8);k.line(b,dark,1.8);
    for(const p of m===0?b:a)dot(k,p,2.7);
    k.word('North district',31,42,18,dark,700);
    k.word('South district',649,305,18,dark,700,'right');
    k.box(20,268,220,43,cream,7);
    k.box(35,282,14,14,'#ea8160',2);k.word('Gap',56,295,15);
    k.box(111,282,14,14,'#4c579d',2);k.word('Overlap',132,295,15);
    return ['Gap  '+(gap*.04).toFixed(1)+' ha','Overlap  '+(overlap*.04).toFixed(1)+' ha'];
  }
  function smallIslands(k,[m,r,zoom,overlay]){
    const z=zoom/100,minimum=Math.PI*r*r;
    const P=([x,y])=>[340+(x-340)*z,245+(y-251)*z];
    k.box(0,0,680,330,sea);
    k.line(closed(mainland.map(P)),coast,1.3,land);
    const items=islands.map(poly=>poly.map(P));
    let count=0;
    for(const points of items){
      const {area,center}=polygon(points);
      if(area>=minimum)k.line(closed(points),coast,1.4,land);
      else{
        count++;
        if(m===1)k.line(closed(points.map(p=>lerp(center,p,sqrt(minimum/area)))),coast,1.6,land);
        if(m===2)dot(k,center,5,blue);
      }
    }
    if(overlay)for(const p of items)dash(k,[3,3],()=>k.line(closed(p),hot,1.35));
    k.box(18,18,212,87,cream,8);
    k.oval(63,61,r,r,land,coast,1.4);
    k.word('Area threshold',109,54,14,dark);
    k.word(round(minimum)+' units²',109,78,16,blue,700);
    return [count+' of '+items.length+' below threshold',['Omitted','Enlarged','Point symbol'][m]];
  }
  Object.assign(M,{douglas,visvalingam,radial,chaikin,average,spline,maxMiss,simplifyMap,smoothMap,
    boundary,mismatch,edges,smallIslands});
})();
