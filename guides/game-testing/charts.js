// The standard QA report keeps its assertions and screen reader description
// below these illustrations. Coordinates use the workbench's 720 × 460 kit.
(() => {
  const tones={ok:['#126b66','white'],fail:['#b64227','white'],pick:['#192e39','white'],
               warn:['#f5d28a','#192e39'],off:['#dfe5df','#344c55']};
  function plot(k,p){
    const {box,oval,line,word,ink,teal,rust,paper,gold,c}=k;
    word(p.caption,29,116,16,ink,660,'left',662);
    if(p.type==='wave'){
      const {samples}=p;
      box(29,126,662,122,'white',4);
      for(const level of [-1,0,1]){
        const y=187-54*level;
        line([[30,y],[690,y]],level?rust:ink,1.3);
      }
      line(samples.map((v,i)=>[30+660*i/(samples.length-1),187-54*v]),teal,2.4);
    }
    if(p.type==='strips'){
      const h=125/p.tracks.length;
      p.tracks.forEach(([label,series],i)=>{
        const top=128+i*h, mid=top+(h-6)/2, w=522/series.length;
        word(label,30,mid+6,16,ink,650,'left',125);
        series.forEach((value,j)=>{
          const [name,tone='off']=Array.isArray(value)?value:[value];
          const x=166+j*w,[fill,fg]=tones[tone];
          box(x,top,w-3,h-6,fill,Math.min(5,w/6));
          word(name,x+w/2-1,mid+6,17,fg,650,'center',Math.max(3,w-7));
        });
      });
    }
    if(p.type==='paired'){
      const {labels,a,b}=p;
      const lo=Math.min(0,...a,...b),hi=Math.max(1,...a,...b);
      const y=n=>220-(n-lo)*89/(hi-lo);
      const w=502/a.length,d=Math.min(31,w*.34);
      labels.forEach((s,i)=>{
        const top=145+i*43;
        box(30,top,13,22,[teal,rust][i],3);
        word(s,51,top+18,16,ink,650,'left',119);
      });
      line([[185,y(0)],[687,y(0)]],ink,1.3);
      a.forEach((v,i)=>{
        const x=185+w*(i+.5);
        for(const [j,n] of [v,b[i]].entries()){
          box(x+(j?1:-d-1),y(Math.max(n,0)),d,Math.max(2,Math.abs(y(n)-y(0))),[teal,rust][j],2);
        }
        word(i+1,x,243,15,ink,600,'center',w-2);
      });
    }
    if(p.type==='graph'){
      // Routes are directed. Offset each way separately where an edge has a reverse.
      for(const [a,b,tone] of p.edges){
        const [x,y]=p.nodes[a],[u,v]=p.nodes[b],r=Math.hypot(u-x,v-y);
        const dx=(u-x)/r,dy=(v-y)/r;
        const sep=p.edges.some(([i,j])=>i===b&&j===a)?7:0;
        const offset=(l,z)=>[x+dx*l-dy*z,y+dy*l+dx*z];
        const shade=tone==='off'?'#9caaa8':tones[tone][0];
        line([offset(20,sep),offset(r-28,sep)],shade,3);
        line([offset(r-33,sep-4),offset(r-24,sep),offset(r-33,sep+4)],shade,2,shade);
      }
      p.nodes.forEach(([x,y,name,tone='off'])=>{
        const [fill,fg]=tones[tone];
        oval(x,y,22,22,fill,tone==='off'?'#9caaa8':ink,1.5);
        word(name,x,y+6,18,fg,700,'center',36);
      });
    }
    if(p.type==='viewport'){
      const {width,inset,left,right,bad}=p;
      // The thumbnail preserves the actual aspect ratio. The magnified strip
      // at right shows only the horizontal collision test on the HUD row.
      const factor=118/360,sw=width*factor;
      function hud(x,y,s,h){
        c.save();c.beginPath();c.rect(x,y,s*width,h);c.clip();
        box(x,y,s*width,h,'#dbebe4');
        for(const pos of [0,width-inset])box(x+s*pos,y,s*inset,h,'#e6ac50');
        box(x+s*(width/2-90),y+h*.2,180*s,h*.32,ink,3);
        box(x+s*left,y+h*.18,(right-left)*s,h*.36,bad?rust:teal,3);
        word('!',x+s*(left+right)/2,y+h*.36+6,17,paper,750,'center',Math.max(3,(right-left)*s-2));
        c.restore();box(x,y,s*width,h,null,1,ink,1.5);
      }
      hud(174-sw/2,126,factor,118);
      word('HUD row · enlarged',364,151,16,ink,680);
      hud(364,163,318/width,79);
    }
    if(p.type==='tokens'){
      p.lines.forEach(([name,output,active],i)=>{
        const y=128+41*i;
        const [fill,fg]=tones[active];
        box(28,y,137,35,fill,5);
        word(name,96,y+23,16,fg,650,'center',128);
        box(174,y,515,35,'white',5);
        c.save();c.direction='ltr';
        word(output,187,y+24,19,ink,500,'left',488);
        c.restore();
      });
    }
    if(p.type==='boards'){
      const {grids,width,height}=p;
      const scale=Math.min(211/width,98/height);
      grids.forEach(([label,cells],i)=>{
        const cx=130+i*230;
        cells.forEach((val,j)=>{
          const x=cx+scale*(j%width-width/2),y=126+Math.floor(j/width)*scale;
          const colors={'#':ink,'.':'#d6dfd4','!':rust,'+':teal,'*':gold,'o':paper};
          box(x,y,scale-.25,scale-.25,colors[val]||'rgb('+val+','+val+','+val+')');
        });
        word(label,cx,244,16,ink,650,'center',210);
      });
    }
  }
  window.qaSuite.paint=plot;
})();
