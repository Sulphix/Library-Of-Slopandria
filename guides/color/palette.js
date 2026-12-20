// Swatches and coordinate diagrams. Clip only when painting the sRGB canvas.
(() => {
  'use strict';
  const s=window.spectrum;
  const {views,clamp,round,rad,decode,encode,hex,lum,linear,display,gray,ok,lab,lch,unlch,arc,
    fit,lerp,mix,inside,dist,hsl,hsv,hwb,interpolate}=s;
  const {PI,abs,cos,sin}=Math;
  const pairs=[[[0,0,0],[1,1,1]],[[.05,.17,.9],[1,.81,.04]],[[.97,.25,.07],[.01,.7,.62]],
    [[.65,.03,.69],[1,.43,.01]],[[.01,.33,.23],[.5,.87,1]]];
  const textColor=v=>lum(v)>.18?'#0c2123':'#fff';
  // A one-dimensional color strip, with a value marker that keeps its position
  // even when different interpolation methods change the visible color.
  function strip(k,x,y,w,h,fn,at,check=false) {
    const {c}=k;
    for(let i=0;i<w;i++){
      const v=fn(i/(w-1));
      if(check){
        for(let j=0;j<h;j+=15){
          c.fillStyle=hex(mix(gray((Math.floor(i/15)+j/15)%2?.73:.97),v,v[3]));
          c.fillRect(x+i,y+j,1,Math.min(15,h-j));
        }
      } else {
        c.fillStyle=hex(v);
        c.fillRect(x+i,y,1,h);
      }
    }
    if(at!==null){
      const X=x+at*(w-1);
      k.line([[X,y-5],[X,y+h+5]],'#102c36',6);
      k.line([[X,y-4],[X,y+h+4]],'#fff',2);
    }
  }
  function swatch(k,c,x,y,w,h,str=hex(c)){
    k.box(x,y,w,h,hex(c),6,'#18332b30');
    k.word(str,x+w/2,y+h/2+6,17,textColor(c),700,'center',w-10);
  }
  function ramp(k,item,[method,p,t]){
    const [a,b]=pairs[p],fn=interpolate(a,b,method);
    const v=fn(t/100),see=s.clip(v);
    k.head(item.title,'sRGB output');
    strip(k,24,76,672,102,fn,t/100);
    swatch(k,a,24,202,162,63);
    swatch(k,see,200,202,320,63);
    swatch(k,b,534,202,162,63);
    k.word('Relative luminance',24,294,16,k.ink,650);
    k.word('50% light',689,349,14,k.teal,600,'right');
    k.line([[24,348],[606,348]],'#a4b9ad',1.4);
    k.line(Array.from({length:195},(_,i)=>[24+i*3,388-80*lum(s.clip(fn(i/194)))]),k.teal,3);
    k.oval(24+582*t/100,388-80*lum(see),6,6,k.rust,'#fff',1.7);
    return [t+'% along the ramp · '+hex(see),'Y '+lum(see).toFixed(3)+(inside(v)?'':' · clipped')];
  }
  views.ramp=ramp;
  views.arc=(k,item,[method,start,end,t])=>{
    k.head(item.title,'OKLCH · L 0.70 · C 0.11');
    const delta=arc(start,end,['short','up','down','long'][method]);
    const fn=h=>fit([.7,.11,h]),pick=r=>fn(start+delta*r);
    const X=195,Y=226,point=(r,a)=>[X+r*cos(a*rad),Y+r*sin(a*rad)];
    for(let i=0;i<360;i+=1)k.line([point(116,i),point(144,i)],hex(fn(i)),4.5);
    const track=Array.from({length:151},(_,i)=>point(94,start+delta*i/150));
    k.line(track,k.ink,4);
    for(const [h,label] of [[start,'A'],[end,'B']]){
      const [x,y]=point(93,h);
      k.oval(x,y,15,15,k.ink);
      k.word(label,x,y+5,16,'white',700,'center');
    }
    const hue=s.wrap(start+delta*t/100),v=fn(hue);
    const [x,y]=point(129,hue);
    k.line([point(28,hue),[x,y]],'#fff',6);
    k.line([point(28,hue),[x,y]],k.ink,3);
    k.oval(x,y,10,10,hex(v),k.ink,3);
    k.oval(X,Y,31,31,hex(v));
    k.word('A · '+start+'°',388,115,18,k.ink,650);
    k.word('B · '+end+'°',694,115,18,k.ink,650,'right');
    strip(k,388,137,306,81,pick,t/100);
    swatch(k,v,388,246,306,64);
    k.word('0° at right · clockwise positive',541,346,15,k.teal,600,'center');
    return [Math.round(hue)+'° at '+t+'% · '+hex(v),(delta>0?'+':'')+delta+'° traveled in total'];
  };
  views.alpha=(k,item,[m,p,opacity,t])=>{
    k.head(item.title,'Transparent color ramp');
    const [a,b]=pairs[p+1];
    const fn=x=>{
      const alpha=lerp(1,opacity/100,x),u=m===0?x:alpha>0?x*opacity/100/alpha:0;
      const rgb=m===2?display(mix(linear(a),linear(b),u)):mix(a,b,u);
      return [...rgb,alpha];
    };
    strip(k,24,76,672,122,fn,t/100,true);
    const sample=fn(t/100),color=sample.slice(0,3);
    swatch(k,color,24,228,208,108);
    k.word('Color before blending',128,366,16,k.ink,600,'center');
    for(let i=0;i<2;i++){
      const bg=gray(i);
      swatch(k,mix(bg,color,sample[3]),254+232*i,228,210,108);
      k.word(i?'On white':'On black',359+232*i,366,16,k.ink,600,'center');
    }
    return ['Ramp color '+hex(color),'Opacity '+(sample[3]*100).toFixed(1)+'%'];
  };
  const names=['HSL','HSV','HWB','OKLCH'];
  function marker(k,x,y){
    k.oval(x,y,9,9,null,'#122c34',6);
    k.oval(x,y,9,9,null,'white',2.5);
  }
  function field(k,fn,mx,my){
    const c=k.c;
    for(let i=0;i<145;i++)for(let j=0;j<110;j++){
      c.fillStyle=hex(fn(i/144,1-j/109));c.fillRect(22+3*i,60+3*j,3,3);
    }
    marker(k,23+432*mx,61+327*(1-my));
  }
  views.pick=(k,item,[m,h,a,b])=>{
    const f=[(s,l)=>hsl(h,s,l),(s,v)=>hsv(h,s,v),(w,b)=>hwb(h,w,b),
      (c,l)=>unlch([l,c*.35,h])][m];
    const raw=f(a/100,b/100),v=s.clip(raw);
    k.head(item.title,names[m]+' · hue '+h+'°');
    field(k,f,a/100,b/100);
    swatch(k,v,482,61,216,135);
    const [x,y]=[['Saturation','Lightness'],['Saturation','Value'],['White','Black'],['Chroma','Lightness']][m];
    k.word('→  '+x+'  '+(m===3?(a*.0035).toFixed(3):a+'%'),482,241,17,k.ink,600);
    k.word('↑  '+y+'  '+b+'%',482,278,17,k.ink,600);
    k.word('Measured light',482,336,16,k.teal,600);
    k.word('Y   '+lum(v).toFixed(3),482,374,27,k.ink,600);
    return [names[m]+' · '+hex(v),!inside(raw)?'Clipped to sRGB':m===2&&a+b>=100?'Normalized to gray':'Y '+lum(v).toFixed(3)];
  };
  views.gamut=(k,item,[m,h,L,C])=>{
    const t=[L/100,C/100,h],raw=unlch(t);
    const map=v=>m===0?s.clip(unlch(v)):fit(v,m===1?v[0]:.5);
    const result=map(t),[l,c,a]=lch(result);
    k.head(item.title,'Lightness ↑   ·   Chroma →');
    field(k,(x,y)=>{
      const v=unlch([y,x*.46,h]);
      return inside(v)?v:mix(s.clip(v),gray(.8),.9);
    },t[1]/.46,t[0]);
    const x=23+432*t[1]/.46,y=61+327*(1-t[0]);
    const X=23+432*c/.46,Y=61+327*(1-l);
    k.line([[x,y],[X,Y]],k.ink,2);
    k.oval(X,Y,7,7,k.rust,'white',2);
    swatch(k,result,480,60,220,110);
    k.word('○   Request',483,212,17,k.ink,700);
    k.word('L '+t[0].toFixed(2)+'    C '+t[1].toFixed(2)+'    '+h+'°',483,242);
    k.word('●   Output',483,293,17,k.rust,700);
    k.word('L '+l.toFixed(2)+'    C '+c.toFixed(2)+'    '+round(a)+'°',483,323);
    k.word('Pale area lies outside sRGB',483,375,15,k.teal,550,'left',218);
    return [inside(raw)?'Fits in sRGB':'Outside sRGB · '+hex(result),'Hue shift '+arc(h,a,'short').toFixed(1)+'°'];
  };
  views.difference=(k,item,[m,h,dl,dh])=>{
    const a=fit([.65,.117,h]),b=fit([.65+dl/100,.117,h+dh]);
    const calc=[c=>c.map(x=>255*x),lab,ok][m];
    const value=dist(calc(a),calc(b)),distance=x=>dist(calc(a),calc(x));
    const format=x=>m===2?x.toFixed(4):x.toFixed(2);
    const pairs=Array.from({length:12},(_,i)=>{
      const t=h+30*i;
      const A=fit([.65,.117,t]),B=fit([.65+dl/100,.117,t+dh]);
      return [A,B,dist(calc(A),calc(B))];
    });
    k.head(item.title,'The same shift at 12 starting hues');
    swatch(k,a,24,68,331,107);
    swatch(k,b,365,68,331,107);
    k.word('Distance   '+format(value),24,215,18,k.ink,700);
    k.word('Taller bar = farther apart here',692,215,16,k.teal,550,'right');
    const max=Math.max(.001,...pairs.map(p=>p[2]));
    for(const [i,[A,B,d]] of pairs.entries()){
      const x=24+i*56;
      k.box(x,329-96*d/max,50,96*d/max,i?'#668985':k.rust,2);
      k.box(x,335,50,26,hex(A));k.box(x,361,50,26,hex(B));
    }
    return ['From '+hex(a)+' to '+hex(b),['RGB codes','ΔE76','ΔE OK'][m]+' · '+format(distance(b))];
  };
  views.context=(k,item,[m,contrast,value,gap])=>{
    k.head(item.title,'The targets use identical pixels');
    const fg=hex(gray(value/100)),dark=hex(gray(.5-contrast/200)),bright=hex(gray(.5+contrast/200));
    for(let i=0;i<2;i++){
      const x=24+i*336,xc=360+(i?1:-1)*gap*.5;
      if(m===1)strip(k,x,68,336,285,t=>gray(.5+((i+t)/2-.5)*contrast/100),null);
      else k.box(x,68,336,285,i?bright:dark);
      k.c.save();
      k.c.beginPath();k.c.rect(x,68,336,285);k.c.clip();
      if(m===0)k.oval(192+336*i,210,66,66,fg);
      if(m===1)k.box(xc-(i?0:250),178,250,64,fg);
      if(m===2)k.oval(360,210,102,102,null,fg,41);
      k.c.restore();
    }
    if(m===2&&gap)k.box(360-gap/2,68,gap,285,k.paper);
    if(m===0&&gap<80)k.box(192,210-(80-gap)/2,336,80-gap,fg);
    k.word('Left  '+fg,192,385,17,k.ink,600,'center');
    k.word('Right  '+fg,528,385,17,k.ink,600,'center');
    return ['Both targets '+fg,'Background span '+contrast+' points'];
  };
})();
