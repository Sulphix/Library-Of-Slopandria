(() => {
  'use strict';
  const M=window.guide.maps;
  const {clamp,lerp,seq,closed,sum,inside,dist,mid,length,segDist,polygon,bounds,pointAt,ports,random,subdivide,
    hot,dark,blue,muted,cream,coast,sea,land,gold,shoal,dash,clip,dot,name,basemap}=M;
  const {abs,sqrt,hypot,min,max,round,sin,cos,atan2,PI}=Math;
  const textWidth=(k,text,size,weight=650)=>{
    k.c.font=weight+' '+size+'px "Segoe UI",sans-serif';
    return k.c.measureText(text).width;
  };
  const collision=([a,b,c,d],[x,y,u,v])=>a<u&&x<c&&b<v&&y<d;
  function placeLabels(rows,mode,size,gap,measure){
    const labels=[],boxes=rows.map(([x,y])=>[x-5,y-5,x+5,y+5]),rejected=[];
    const sorted=rows.slice().sort((a,b)=>b[3]-a[3]);
    const choices=[[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1],[1,0],[-1,0]];
    const qualifies=box=>box[0]>=0&&box[2]<=680&&box[1]>=0&&box[3]<=330&&!boxes.some(b=>collision(box,b));
    for(const [x,y,text,rank] of sorted){
      const label=rank>=5?text+' Harbor':text+' Point';
      const alternatives=mode===2?[label,text+' '+(rank>=5?'Hbr':'Pt')]:[label];
      let best;
      for(const value of alternatives){
        const w=measure(value)+2*gap,h=size+2*gap;
        for(const [i,[dx,dy]] of choices.entries()){
          const u=x+dx*(6+w/2),v=y+dy*(6+h/2),box=[u-w/2,v-h/2,u+w/2,v+h/2];
          if(qualifies(box)){best={u,v,value,box,abbreviated:value!==label,first:i===0};break}
          if(mode===0)break;
        }
        if(best)break;
      }
      if(best){boxes.push(best.box);labels.push(best)}
      else rejected.push([x,y]);
    }
    return {labels,rejected};
  }
  function placement(k,[m,size,gap,debug]){
    basemap(k);
    const {labels,rejected}=placeLabels(ports,m,size,gap,s=>textWidth(k,s,size));
    for(const [x,y,,rank] of ports)dot(k,[x,y],rank>=5?5:3.6,dark);
    if(debug){
      for(const {box:[x,y,u,v],first} of labels)k.box(x,y,u-x,v-y,first?'#ebfeffd5':'#fce5bcb0',2,first?coast:'#b37325',1.1);
      for(const p of rejected)dot(k,p,6.6,null,hot,2);
    }
    for(const {value,u,v} of labels)name(k,value,[u,v+size*.34],size);
    const n=labels.length,alt=labels.filter(l=>!l.first).length;
    return [n+' names placed  ·  '+rejected.length+' hidden',m===2?labels.filter(l=>l.abbreviated).length+' shortened':alt+' moved from NE'];
  }
  function islandShape(depth,arm){
    return [[51,30],[189,16],[291,34],[410,25],[434,68],[409,arm],
      [255,arm+8],[235,arm-9],[405-depth,arm+8],[396-depth,184],[423-depth,243],
      [254,240],[307,215],[415,221],[445,270],[390,305],[230,297],[140,315],[31,267],[17,202]];
  }
  function clearance(point,shape){
    let d=Infinity;
    for(let i=0;i<shape.length;i++)d=min(d,segDist(point,shape[i],shape[(i+1)%shape.length]));
    return (inside(point,shape)?1:-1)*d;
  }
  function scanline(shape){
    const [,lo,,hi]=bounds(shape),y=(lo+hi)/2,xs=[];
    for(let i=0;i<shape.length;i++){
      const [x,a]=shape[i],[u,b]=shape[(i+1)%shape.length];
      if((a<=y&&b>y)||(b<=y&&a>y))xs.push(x+(u-x)*(y-a)/(b-a));
    }
    xs.sort((a,b)=>a-b);
    let at=0;
    for(let i=2;i<xs.length;i+=2)if(xs[i+1]-xs[i]>xs[at+1]-xs[at])at=i;
    return [(xs[at]+xs[at+1])/2,y];
  }
  // The maximum possible additional distance inside a cell is its half diagonal.
  // Search only cells that can beat the current best by more than precision.
  function pole(shape,precision=.5){
    const [x,y,u,v]=bounds(shape);
    let best=scanline(shape),d=clearance(best,shape);
    const stack=[[(x+u)/2,(y+v)/2,(u-x)/2,(v-y)/2]];
    while(stack.length){
      const [a,b,w,h]=stack.pop();
      const test=clearance([a,b],shape);
      if(test>d){d=test;best=[a,b]}
      if(test+hypot(w,h)<=d+precision)continue;
      for(const dx of [-w/2,w/2])for(const dy of [-h/2,h/2])stack.push([a+dx,b+dy,w/2,h/2]);
    }
    return best;
  }
  function areaName(k,[m,depth,arm,size]){
    const shape=islandShape(depth,arm),[x,y,u,v]=bounds(shape);
    const p=[[(x+u)/2,(y+v)/2],polygon(shape).center,scanline(shape),pole(shape)][m];
    const d=clearance(p,shape);
    k.box(0,0,466,330,sea);
    k.line(closed(shape),shoal,7);
    k.line(closed(shape),coast,2,land);
    if(m===0)dash(k,[5,3],()=>k.box(x,y,u-x,v-y,null,0,muted,1.3));
    if(m===2)dash(k,[4,3],()=>k.line([[x,p[1]],[u,p[1]]],blue,1.5));
    const r=abs(d);
    k.oval(...p,r,r,d>0?'#99c3a366':'#ec987080',d>0?coast:hot,1.6);
    // The label box is centered on the measured anchor. A disk containing all
    // corners is a conservative fit test. A long word may fit in a narrow inlet.
    const msg='Cape',w=textWidth(k,msg,size)/2+1,h=size/2+1;
    k.box(p[0]-w,p[1]-h,2*w,2*h,'#fffdf1cf',0,dark,1);
    name(k,msg,[p[0],p[1]+size*.34],size,dark,'center',null);
    dot(k,p,2.8,hot,cream,1);
    k.word('Anchor',492,66,21,dark,700);
    k.word(d>0?'Inside':'Outside',492,99,20,d>0?coast:hot,700);
    k.word('Edge distance',492,152,15,muted);
    k.word(r.toFixed(1)+' units',492,181,20,dark,700);
    k.word('Box half-diagonal',492,231,15,muted);
    k.word(hypot(w,h).toFixed(1)+' units',492,260,20,dark,700);
    return ['Anchor  '+round(p[0])+', '+round(p[1]),d<0?'Label center in water':d>=hypot(w,h)?'Fits inside disk':'Inspect label corners'];
  }
  function riverLabel(k,[m,bend,size,offset]){
    const river=seq(351,i=>{
      const x=-10+i*2;
      return [x,163+bend*(.8*sin(x/67)+.17*sin(x/24))];
    });
    k.box(0,0,680,330,land);
    const total=length(river);
    const get=t=>pointAt(river,t*total);
    const tangent=t=>{
      const a=get(t-.002),b=get(t+.002);return atan2(b[1]-a[1],b[0]-a[0]);
    };
    for(let i=1;i<=5;i++){
      const p=get(i*.16);
      k.line(subdivide([p,[p[0]-32,p[1]+(i%2?-58:67)],[p[0]+22,i%2?-50:350]],4,.15,i),sea,7);
      k.line(subdivide([p,[p[0]-32,p[1]+(i%2?-58:67)],[p[0]+22,i%2?-50:350]],4,.15,i),coast,1.3);
    }
    k.line(river,coast,17);k.line(river,sea,14);
    const letters='Wren River',w=textWidth(k,letters,size);
    const offsetCurve=river.map(([x,y],i)=>{
      const prev=river[Math.max(0,i-1)],next=river[Math.min(river.length-1,i+1)];
      const a=atan2(next[1]-prev[1],next[0]-prev[0]);
      return [x+17*sin(a),y-17*cos(a)];
    });
    const l=length(offsetCurve);
    const letter=(text,t,angle)=>{
      const [x,y]=m<2?get(t):pointAt(offsetCurve,t*l);
      k.c.save();k.c.translate(x,y);k.c.rotate(angle);
      name(k,text,[0,m<2?-17:0],size,blue,'center',land,4);
      k.c.restore();
    };
    const centers=m===3?[.19+offset/200,.5+offset/200,.81+offset/200]:[.5+offset/100];
    let span=0;
    for(const j of centers){
      if(m===0)letter(letters,j,0);
      else if(m===1)letter(letters,j,tangent(j));
      else{
        const widths=Array.from(letters,glyph=>textWidth(k,glyph,size)),full=sum(widths);
        let nearest=0,best=Infinity;
        const mark=get(j);
        for(let i=0;i<river.length;i++){
          const d=dist(mark,river[i]);
          if(d<best){best=d;nearest=i}
        }
        const start=length(offsetCurve.slice(0,nearest+1));
        let x=-full/2,last;
        for(const [i,glyph] of Array.from(letters).entries()){
          const d=start+x+widths[i]/2,t=d/l;
          const p=pointAt(offsetCurve,d-1),q=pointAt(offsetCurve,d+1);
          const a=atan2(q[1]-p[1],q[0]-p[0]);
          if(last!==undefined)span=max(span,abs(a-last)/M.rad);
          letter(glyph,t,a);
          last=a;x+=widths[i];
        }
      }
      dot(k,get(j),4.5,hot);
    }
    return [centers.length+' label'+(centers.length>1?'s':'')+'  ·  '+round(w)+' units wide',m<2?'River at '+round(tangent(centers[0])/M.rad)+'°':'Largest letter turn  '+round(span)+'°'];
  }
  function backgrounds(k,[m,size,pad,context]){
    k.box(0,0,680,330,'#dfe8cf');
    const text='North Pier',w=textWidth(k,text,size,700),h=size*.78,a=(680-w)/2,b=(330-h)/2;
    for(let i=-1;i<13;i++)for(let j=0;j<7;j++){
      const x=58*i+8,y=51*j+5;
      if((i+j)%3!==0)k.box(x,y,45,38,(i+j)%2?'#b8b7a3':'#d4c095',3,'#93998e',1);
    }
    const route=[[0,207],[135,148],[461,165],[680,97]];
    const lines=()=>{
      for(let j=0;j<context;j++){
        const x=70+(j+.5)*540/context;
        k.line([[x-115,-7],[x+99,355]],'#566167',7);
        k.line([[x-115,-7],[x+99,355]],cream,4.1);
      }
    };
    k.line(route,dark,22);k.line(route,'#e19752',17);
    if(m===2){
      k.c.save();k.c.beginPath();k.c.rect(0,0,680,330);k.c.rect(a-pad,b-pad,w+2*pad,h+2*pad);k.c.clip('evenodd');
      lines();k.c.restore();
      dash(k,[4,3],()=>k.box(a-pad,b-pad,w+2*pad,h+2*pad,null,2,hot,1.3));
    }else lines();
    if(m===1)k.box(a-pad,b-pad,w+2*pad,h+2*pad,cream,6,dark,1.4);
    name(k,text,[340,165+size*.35],size,dark,'center',m===0?cream:null,pad*2,700);
    k.box(16,269,341,43,cream,6);k.line([[32,290],[70,290]],'#e19752',8);
    k.word('Route',81,296,16,dark,650);
    k.line([[182,290],[220,290]],'#566167',6);k.line([[182,290],[220,290]],cream,3.8);
    k.word('Local street',231,296,16,dark,650);
    return [['Glyph outline','Opaque shield','Street mask only'][m],'Margin  '+pad+' units'];
  }
  function markGroups(points,radius){
    const groups=[];
    for(const point of points.slice().sort((a,b)=>b[3]-a[3])){
      let nearest,d=radius;
      for(const group of groups){
        const s=dist(point,group[0]);if(s<=d){d=s;nearest=group}
      }
      if(nearest)nearest.push(point);
      else groups.push([point]);
    }
    return groups;
  }
  function markers(k,[m,radius,zoom,ghost]){
    const z=zoom/100,project=([x,y,n,p])=>[340+(x-340)*z,165+(y-165)*z,n,p];
    k.c.save();k.c.translate(340,165);k.c.scale(z,z);k.c.translate(-340,-165);basemap(k);k.c.restore();
    const points=ports.map(project).filter(([x,y])=>x>20&&x<660&&y>20&&y<310);
    const groups=markGroups(points,radius);
    if(ghost)for(const p of points)dot(k,p,5,hot);
    const spokes=[],marks=[];
    for(const group of groups){
      const [x,y]=group[0];
      if(m===0||group.length===1)marks.push([x,y,group[0][3],1]);
      else if(m===1){
        const p=[0,1].map(j=>sum(group.map(q=>q[j]))/group.length);
        marks.push([...p,null,group.length]);
      }else{
        const r=max(17,group.length*2.9);
        const a=clamp(x,r+12,668-r),b=clamp(y,r+12,318-r);
        for(const [j,q] of group.entries()){
          const theta=j*PI*2/group.length-PI/2,u=a+r*cos(theta),v=b+r*sin(theta);
          spokes.push([q,[u,v]]);
          marks.push([u,v,q[3],1]);
        }
      }
    }
    for(const path of spokes){k.line(path,cream,4);k.line(path,hot,1.7)}
    for(const [x,y,rank,n] of marks){
      if(n>1){
        dot(k,[x,y],12+sqrt(n),blue,cream,2);
        k.word(String(n),x,y+5,16,'white',700,'center');
      }else dot(k,[x,y],4+rank*.45,dark,cream,1.6);
    }
    return [points.length+' eligible  ·  '+marks.length+' marks',groups.length+' groups'];
  }
  Object.assign(M,{collision,placeLabels,placement,islandShape,clearance,scanline,pole,areaName,riverLabel,backgrounds,markGroups,markers});
})();
