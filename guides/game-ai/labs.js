// Shared drawing tools and deterministic replay for the additional studies.
// Each renderer receives an immutable plan for one map, seed and control set.
// A pinned comparison uses its own plan with the same playback clock.
(() => {
  'use strict';
  const g=window.guide;
  const {V,W,H,ink,green,cyan,purple,amber,red,paint,clamp,status,index,cells}=g.yard;
  const chalk='#fffcf1',sea='#b9e8d1',sun='#ffe3a7',slate='#47636b',pale='#e6ece4';
  const duration=8;
  const records={};
  g.timeline=item=>{
    if(!item.lab)return null;
    // Let keyboard stepping reach every simulation, including a 500-trial replay.
    const rate=['rollouts','trainingGrid'].includes(item.lab)?100:30;
    return {length:duration,step:1/rate,label:i=>(i/rate).toFixed(2)+' s'};
  };
  g.openPausedAt=item=>item.lab?5.4:0;
  g.playLab=(o,item)=>{
    const lab=records[item.lab];
    const goal=item.mode==='yard-lab'?index(o.target):-1;
    const key=[item.id,...o.k,goal].join('/');
    if(o.s.key!==key){
      o.s.record=lab.solve(item.id,o.k,goal);
      o.s.key=key;
    }
    const u=clamp(o.t/(duration-1.6));
    lab.show(o,o.s.record,u);
  };
  function register(name,solve,show){
    if(records[name])throw Error('Two studies use '+name);
    records[name]={solve,show};
  }
  function board(c){
    const brush=paint(c);
    const {box,line,dot}=brush;
    function text(str,x,y,size=19,color=ink,align='left',weight=600,width=W-12){
      c.font=weight+' '+size+'px system-ui,sans-serif';
      c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;
      c.fillText(str,x,y,width);
    }
    const center=(str,x,y,size,color,weight,width)=>text(str,x,y,size,color,'center',weight,width);
    const right=(str,x,y,size,color,weight,width)=>text(str,x,y,size,color,'right',weight,width);
    function plate(x,y,w,h,fill=chalk){box(x,y+3,w,h,14,'#183b3923');box(x,y,w,h,14,fill)}
    function gauge(x,y,w,value,tint=green,height=12){
      box(x,y-height/2,w,height,height/2,'#90a69a40');
      const n=w*clamp(value);
      if(n>0)box(x,y-height/2,n,height,Math.min(n,height)/2,tint);
    }
    function strip(label,value){
      box(14,H-63,W-28,49,12,ink);
      text(label,32,H-39,19,chalk,'left',600,433);
      right(value,W-32,H-39,19,sea,700,252);
    }
    // A circular pawn with a directional arrow for compact replay boards.
    function pawn(p,color,r=16,name=''){
      dot(V(p.x,p.y+3),r+1,'#153f4736');
      dot(p,r,color,ink,2);
      dot(p,r-2,null,chalk,2);
      if(name)center(name,p.x,p.y,r*1.14,chalk,750);
      else dot(p,r*.4,chalk);
    }
    return {...brush,text,center,right,plate,gauge,strip,pawn};
  }
  function panel(o,draw){
    o.board=(c,debug)=>{
      c.fillStyle='#d9e3d6';c.fillRect(0,0,W,H);
      draw(board(c),debug,c);
    };
  }
  function polyline(brush,points,color,w=3,dash=[]){
    for(let i=1;i<points.length;i++)brush.line(points[i-1],points[i],color,w,dash);
  }
  function arrows(brush,points,color,width=2,size=6){
    for(let i=1;i<points.length;i++)brush.arrow(points[i-1],points[i],color,width,size);
  }
  function pointOn(points,at){
    const stop=clamp(at,0,points.length-1),lo=Math.floor(stop);
    const a=points[lo],b=points[Math.min(lo+1,points.length-1)];
    return V(a.x+(b.x-a.x)*(stop-lo),a.y+(b.y-a.y)*(stop-lo));
  }
  Object.assign(g.yard,{chalk,sea,sun,slate,pale,records,register,board,panel,polyline,arrows,pointOn});
})();
