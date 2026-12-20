// The same road, clearances and direction conventions drive all route examples.
// Angles inside the drawing use clockwise radians from east. Bearings displayed
// to the reader use clockwise degrees from north.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,mix,lerp,mid,dist,seq,sum,closed,pointAt,length,random,sea,shoal,land,coast,
    pine,blue,hot,dark,muted,cream,gold,dash,clip,clipShape,dot,name,arrow,ports,roads,basemap}=M;
  const {PI,sin,cos,hypot,abs,min,max,round,atan2}=Math;
  const journey=roads[0].slice(1,-1),km=length(journey)*.02;
  const offset=([x,y],a,d)=>[x+d*cos(a),y+d*sin(a)];
  const angle=([x,y],[u,v])=>atan2(v-y,u-x);
  const bearing=a=>round(a/rad+450)%360+'°';
  function view(focus,center,zoom,spin=0){
    const c=zoom*cos(spin),s=zoom*sin(spin);
    return {
      draw(k,fn){
        k.c.save();k.c.translate(...center);k.c.rotate(spin);k.c.scale(zoom,zoom);
        k.c.translate(-focus[0],-focus[1]);fn();k.c.restore();
      },
      P([x,y]){
        const dx=x-focus[0],dy=y-focus[1];
        return [center[0]+c*dx-s*dy,center[1]+s*dx+c*dy];
      }
    };
  }
  function position(progress){
    const d=progress*km*.5;
    let remaining=d;
    for(let i=1;i<journey.length;i++){
      const n=dist(journey[i-1],journey[i]);
      if(remaining<=n||i===journey.length-1){
        const p=lerp(journey[i-1],journey[i],clamp(remaining/n));
        const trail=[...journey.slice(0,i),p],ahead=[p,...journey.slice(i)];
        return {p,d,trail,ahead,course:angle(journey[i-1],journey[i])};
      }
      remaining-=n;
    }
  }
  function compass(k,p,a){
    dot(k,p,25,cream,coast,1.3);
    arrow(k,offset(p,a,-5),a,dark,11,null);
    k.word('N',...offset(p,a,14),13,hot,750,'center');
  }
  function player(k,p,a){
    dot(k,p,15,cream,dark,2);
    arrow(k,offset(p,a,3),a,hot,19,cream);
  }
  function roadLabels(k,V,w=470,avoid=[]){
    for(const port of ports.slice(0,9)){
      const [x,y]=V.P(port);
      if(x<34||x>w-34||y<30||y>314||dist([x,y],[36,36])<64||avoid.some(([u,v])=>abs(u-x)<58&&abs(v-y+15)<31))continue;
      dot(k,[x,y]);
      name(k,port[2],[x,y-15],14);
    }
  }
  function info(k,title,value,y,color=dark,x=492){
    k.word(title,x,y,14,muted,550,'left',175);
    k.word(value,x,y+23,20,color,680,'left',175);
  }
  function indicator(k,x,y,angle,color){
    arrow(k,[x,y],angle,color,13);
    k.word(bearing(angle),x+27,y,19,color,700,'left',120);
  }
  function orientation(k,[m,progress,relative,zoom]){
    const {p,trail,ahead,course}=position(progress),heading=course+relative*rad;
    const spin=m===0?0:-PI/2-(m===1?course:heading);
    const center=[235,165],V=view(p,center,zoom,spin);
    clip(k,0,0,470,330,()=>{
      V.draw(k,()=>basemap(k,{weight:1/zoom}));
      k.line(ahead.map(V.P),cream,9);
      k.line(ahead.map(V.P),blue,6);
      dash(k,[4,6],()=>k.line(trail.map(V.P),muted,3));
      roadLabels(k,V,470,[center,offset(center,course+spin,51)]);
      compass(k,[36,36],spin-PI/2);
      const q=offset(center,course+spin,51);
      k.line([center,q],cream,7);k.line([center,q],blue,4);arrow(k,q,course+spin,blue,12);
      player(k,center,heading+spin);
    });
    k.word('World bearings',492,34,17,dark,700);
    k.word('Facing',492,78,14,muted);
    indicator(k,506,105,heading,hot);
    k.word('Travel direction',492,150,14,muted);
    indicator(k,506,177,course,blue);
    info(k,'Up on the map',bearing(-PI/2-spin),237);
    k.word('0° is north',492,304,14,muted);
    return ['Facing '+bearing(heading)+'  ·  moving '+bearing(course),'Up is '+bearing(-PI/2-spin)+'  ·  '+progress+'% along'];
  }
  // An edge ray preserves direction. Clamping x and y independently would
  // point at a corner for many different bearings.
  function edge(center,a,padding){
    const [x,y]=center;
    return offset(center,a,min((x-padding)/abs(cos(a)),(y-padding)/abs(sin(a))));
  }
  function offscreen(k,[m,degrees,range,inset]){
    const center=[235,165],a=degrees*rad-PI/2,focus=[308,142],V=view(focus,center,2);
    const target=offset(focus,a,range*50),[x,y]=V.P(target);
    const nearest=hypot(max(0,-x,x-470),max(0,-y,y-330));
    clip(k,0,0,470,330,()=>{
      V.draw(k,()=>basemap(k,{weight:.5}));
      roadLabels(k,V,470,[center]);dot(k,center,9,dark,cream,3);dot(k,center,3,cream,null);
      if(m===0){
        const p=edge(center,a,inset);
        dot(k,p,17,cream,hot,2);
        arrow(k,offset(p,a,2),a,hot,14);
      }else if(m===1){
        dot(k,[x,y],nearest+inset,'rgba(197,74,45,0.12)',cream,7);
        dot(k,[x,y],nearest+inset,null,hot,4);
      }else{
        const p=edge(center,a,inset+24);
        const tri=closed([[x,y],offset(p,a+PI/2,31),offset(p,a-PI/2,31)]);
        k.line(tri,cream,7);k.line(tri,hot,4,'rgba(197,74,45,0.14)');
      }
    });
    k.word('Reveal target',492,26,17,dark,700);
    const W=view(focus,[575,131],.136);
    clip(k,488,44,174,174,()=>{
      W.draw(k,()=>basemap(k,{forest:false,weight:2.3}));
      k.box(575-235*.068,131-165*.068,470*.068,330*.068,cream,0,dark,1.5);
      dash(k,[3,3],()=>k.line([W.P(focus),W.P(target)],hot,1.7));
      dot(k,W.P(focus),3,dark);
      dot(k,W.P(target),6,hot);
    },8);
    k.word('Orange dot is the goal',492,243,14,muted,560,'left',175);
    k.word('Box is the main view',492,265,14,muted,560,'left',175);
    k.word(round(nearest)+' units past edge',492,304,15,dark,680,'left',175);
    return [range.toFixed(1)+' km away  ·  '+degrees+'°','Closest edge gap  '+round(nearest)+' units'];
  }
  Object.assign(M,{journey,journeyKm:km,offset,angle,compassBearing:bearing,view,position,compass,player,roadLabels,info,orientation,edge,offscreen});
})();

// Route previews and map memory reuse exactly the same journey.
(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,dist,seq,sum,closed,pointAt,length,segDist,blue,hot,dark,muted,cream,gold,dash,clip,
    dot,name,arrow,ports,basemap,journey,journeyKm:km,offset,angle,compassBearing:bearing,view,position,compass,player,roadLabels,info}=M;
  const {PI,abs,min,max,round}=Math;
  function routeMark(k,[m,progress,zoom,width]){
    const {p,trail,ahead,course}=position(progress);
    const center=[152,162],V=view(p,center,zoom);
    const here=ahead.map(V.P),next=angle(here[1],here[2]),bend=next-course;
    const turn=round(bend/rad),gap=dist(p,ahead[1]);
    clip(k,0,0,470,330,()=>{
      V.draw(k,()=>basemap(k,{weight:1/zoom}));
      if(m===0){
        k.line(trail.map(V.P),cream,width+4);k.line(trail.map(V.P),muted,width);
        dash(k,[2,6],()=>k.line(trail.map(V.P),cream,1.8));
      }
      k.line(here,cream,width+4);k.line(here,blue,width);
      if(m===1){
        // Repeated symbols follow distance along the entire polyline.
        for(let d=35;d<length(here);d+=47){
          const q=pointAt(here,d);
          arrow(k,q,angle(pointAt(here,d-2),pointAt(here,d+2)),cream,width*.72+4,blue);
        }
      }else if(m===2){
        const q=offset(here[1],next,min(36,dist(here[1],here[2])*.72));
        const start=offset(here[1],course,-min(36,dist(here[0],here[1])));
        k.line([start,here[1],q],cream,width+3);
        k.line([start,here[1],q],hot,width);
        arrow(k,q,next,hot,width*.72+8);
      }
      for(const port of ports.slice(0,7)){
        const [x,y]=V.P(port);
        if(x>39&&x<430&&y>43&&y<314&&dist([x,y],center)>36)
          name(k,port[2],[x,y-24],14);
      }
      player(k,center,course);
    });
    k.word('Next junction',492,34,17,dark,700);
    info(k,'Along the road',round(gap*20)+' m',73);
    const q=[566,177];
    const end=offset(q,bend-PI/2,36);
    k.line([[q[0],219],q,end],m===2?hot:blue,7);
    arrow(k,end,bend-PI/2,m===2?hot:blue,14);
    info(k,'Turn from travel',abs(turn)+'° '+(turn>0?'right':turn<0?'left':'straight'),257);
    return [progress+'% along  ·  '+(km*(1-progress/100)).toFixed(2)+' km left','Next junction  '+round(gap*20)+' m'];
  }
  function status(q,now,radius){
    if(dist(q,now.p)<=radius)return 2;
    return now.trail.slice(1).some((b,i)=>segDist(q,now.trail[i],b)<=radius)?1:0;
  }
  function exploration(k,[m,progress,metres,step]){
    const now=position(progress),radius=metres/20;
    basemap(k);
    ports.forEach(p=>dot(k,p,3.8));
    let live=0,memory=0,unknown=0;
    for(let x=0;x<680;x+=step)for(let y=0;y<330;y+=step){
      const w=min(680-x,step),h=min(330-y,step);
      const visible=status([x+w*.5,y+h*.5],now,radius);
      const layer=visible===1?[0,2,1][m]:visible;
      if(layer<2)k.box(x,y,w,h,layer?'rgba(26,53,70,.49)':dark);
      if(layer===2)live+=w*h;else if(layer===1)memory+=w*h;else unknown+=w*h;
    }
    const percent=x=>(x/(680*330)*100).toFixed(1)+'%';
    dot(k,now.p,radius,null,cream,1.8);
    player(k,now.p,now.course);
    k.box(14,279,652,38,cream,7);
    for(const [x,color,label] of [[34,dark,'Hidden  '+percent(unknown)],[245,'#728c92','Dim  '+percent(memory)],[443,'#f5e1a3','Clear  '+percent(live)]]){
      k.box(x,291,15,15,color,3,'#52716e',.9);
      k.word(label,x+24,298,15,dark,650);
    }
    return [percent(live)+' clear  ·  '+percent(memory)+' dim',percent(unknown)+' hidden'];
  }
  Object.assign(M,{routeMark,status,exploration});
})();
