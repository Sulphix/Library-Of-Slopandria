// Plots use signal data or explicit equations supplied by a lesson.
// The two narrow tracks always show actual sample peaks with a shared scale.
(() => {
  'use strict';
  const g=window.guide;
  const {calculate,dec,clamp,fs}=g.signal;
  const theme={teal:'#006e64',rust:'#ae3e24',gold:'#996111',grey:'#6d7980',blue:'#355d95',ink:'#142e38'};
  const color=value=>theme[value]||value;
  const axisValue=n=>dec(n,Number.isInteger(n)?0:Math.abs(n*10-Math.round(n*10))<1e-6?1:2);
  const tick=t=>Array.isArray(t)?t:[t,axisValue(t)];
  const grid='#dce4df';
  function graph(k,p,cursor){
    const {c,word,line,box,ink}=k;
    const [left,right]=p.xlim,[low,high]=p.ylim;
    const x=t=>68+(p.log?Math.log(Math.max(left,t)/left)/Math.log(right/left):(t-left)/(right-left))*601;
    const y=v=>265-(v-low)/(high-low)*166;
    box(68,99,601,166,'#fffefa',0);
    for(const t of p.xTicks){
      const [v,s]=tick(t);
      line([[x(v),99],[x(v),265]],grid,1);
      word(s,x(v),286,14,ink,550,'center',87);
    }
    for(const t of p.yTicks){
      const [v,s]=tick(t);
      line([[68,y(v)],[669,y(v)]],v===0?'#99aea5':grid,1);
      word(s,59,y(v)+5,14,ink,550,'right',50);
    }
    c.save();c.beginPath();c.rect(68,97,601,170);c.clip();
    for(const mark of p.guides||[]){
      const xx=x(mark);
      c.setLineDash([4,5]);line([[xx,99],[xx,265]],'#8c9c97',1.8);
    }
    p.lines.forEach(s=>{
      c.setLineDash(s.dash?[6,5]:[]);
      let fresh=true;
      c.beginPath();c.strokeStyle=color(s.color);c.lineWidth=s.dash?2:2.5;
      for(const [t,v] of s.points){
        if(!Number.isFinite(v)){fresh=true;continue}
        if(fresh)c.moveTo(x(t),y(v));else c.lineTo(x(t),y(v));
        fresh=false;
      }
      c.stroke();
      if(s.dots){
        for(const [t,v] of s.points)k.oval(x(t),y(v),3.7,3.7,color(s.color));
      }
    });
    c.setLineDash([]);
    if(p.time&&cursor!=null)line([[x(cursor),99],[x(cursor),265]],ink,1.7);
    c.restore();
    const available=447/Math.max(1,p.lines.length);
    p.lines.forEach((s,i)=>{
      const x0=694-available*(p.lines.length-i);
      c.setLineDash(s.dash?[4,3]:[]);
      line([[x0,73],[x0+18,73]],color(s.color),2.6);
      c.setLineDash([]);
      word(s.label,x0+24,78,15,color(s.color),650,'left',available-29);
    });
  }
  function bars(k,p){
    const {word,line,box,ink}=k;
    const map=d=>170+394*clamp((d-p.lo)/(p.hi-p.lo));
    const step=164/p.items.length;
    p.items.forEach(([label,n,hue,unit='dBFS'],i)=>{
      const y=95+step*(.5+i);
      word(label,26,y+5,16,ink,600,'left',138);
      box(170,y-8,394,16,'#e1e9e3',3);
      if(n>p.lo)box(170,y-8,map(n)-170,16,color(hue||'teal'),3);
      word((n<-140?'−∞':dec(n))+' '+unit,694,y+5,16,color(hue||'teal'),650,'right',121);
    });
    const zero=p.lo<0&&p.hi>0;
    for(const n of [p.lo,p.lo+(p.hi-p.lo)/2,p.hi]){
      if(!zero||Math.abs(map(n)-map(0))>34)word(axisValue(n),map(n),282,14,ink,550,'center');
    }
    if(zero){
      line([[map(0),92],[map(0),262]],ink,1.3);
      word('0',map(0),282,14,ink,650,'center');
    }
  }
  function summarize(frame){
    const frames=[frame.source,frame.result];
    const peak=Math.max(1e-8,frame.a.peak,frame.b.peak);
    const columns=440;
    frame.strips=frames.map(([l,r])=>{
      const strip=[];
      for(let j=0;j<columns;j++){
        let largest=0;
        const end=Math.floor((j+1)*l.length/columns);
        for(let i=Math.floor(j*l.length/columns);i<end;++i)
          largest=Math.max(largest,Math.abs(l[i]),Math.abs(r[i]));
        strip.push(largest/peak);
      }
      return strip;
    });
  }
  function strips(k,frame,cursor){
    const {c,word,box,line,ink}=k;
    if(!frame.strips)summarize(frame);
    box(18,300,684,92,'#e9eee8',9);
    frame.strips.forEach((strip,j)=>{
      const y=324+j*43,hue=j?theme.teal:theme.grey;
      word(j?'Result':'Source',31,y+5,15,ink,650,'left',74);
      line([[108,y],[551,y]],'#aabdb6',1);
      c.fillStyle=hue;
      for(let i=0;i<strip.length;i++){
        const a=strip[i]*18;
        if(a>.02)c.fillRect(109+i,y-a,1,2*a);
      }
      word(fs(j?frame.b.peak:frame.a.peak),688,y+5,15,ink,600,'right',119);
    });
    if(cursor!=null){
      const x=109+440*cursor/frame.seconds;
      line([[x,304],[x,388]],theme.rust,2);
    }
  }
  g.drawMix=(k,item,values,t,state)=>{
    const data=calculate(item,values),p=data.plot;
    const cursor=g.audioCursor?.(state)??null;
    k.head(item.title,data.label,'#f9f7ee');
    k.box(16,54,688,242,'#ffffff',10,'#dbe2d9',1);
    k.word(p.title,30,78,16,k.ink,700,'left',p.lines?205:641);
    if(p.kind==='bars')bars(k,p);
    else if(p.draw)p.draw(k,cursor,data);
    else graph(k,p,cursor);
    strips(k,data,cursor);
    k.foot(...data.readout);
  };
})();
