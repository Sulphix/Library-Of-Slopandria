(() => {
  'use strict';
  const M=window.guide.maps;
  const {rad,clamp,mix,dist,seq,closed,pointAt,blue,hot,dark,muted,cream,coast,gold,dash,clip,
    dot,name,ports,basemap,view,position,info}=M;
  const {PI,abs,min,max,round,floor,ceil,log10,cos}=Math;
  const comma=n=>round(n).toLocaleString('en-US');
  const units=d=>d>=1000?Number((d/1000).toFixed(3))+' km':comma(d)+' m';
  function nice(value){
    const base=10**floor(log10(value)),steps=value/base;
    return base*(steps>=5?5:steps>=2?2:1);
  }
  function division(k,x,y,w,caption){
    k.box(x,y,w,8,cream,0,dark,1.4);
    for(let i=0;i<4;i+=2)k.box(x+w*i/4,y,w/4,8,dark);
    name(k,caption,[x+w/2,y-14],14,dark);
  }
  function scaleData(groundKm,widthCm,percent){
    const ground=groundKm*1000,ratio=100*ground/widthCm,copy=ratio*100/percent;
    return {ground,ratio,copy,cm:widthCm*percent/100,bar:nice(ground*.48)};
  }
  function paper(k,[m,km,width,percent]){
    const {ground,ratio,copy,cm,bar}=scaleData(km,width,percent);
    const w=cm*16,h=w*.59,x=238-w/2,y=160-h/2;
    const V=view([330,151],[238,160],w*20/ground);
    k.box(0,0,476,330,'#d7e3de');
    k.box(x-3,y-3,w+6,h+6,cream,2,'#9baba6');
    clip(k,x,y,w,h,()=>{
      V.draw(k,()=>basemap(k,{weight:clamp(ground/(w*20),.25,2)}));
      for(const port of ports.slice(0,9))dot(k,V.P(port),clamp(w/90,2,4));
      const text=m?'1 cm = '+units(ratio/100):'1 ∶ '+comma(ratio);
      if(m===2)division(k,x+.5*w*(1-bar/ground),y+h-17,w*bar/ground,units(bar));
      else{
        const size=clamp(w*.053,13,19);
        k.box(238-size*4,y+h-36,size*8,30,cream,5);
        k.word(text,238,y+h-21,size,dark,740,'center',size*7.7);
      }
    });
    k.line([[x,y+h+7],[x+w,y+h+7]],dark,1);
    for(let a=x;a<x+w+.01;a+=16)k.line([[a,y+h+7],[a,y+h+12]],dark,1);
    k.word('Copy width  '+Number(cm.toFixed(2))+' cm',238,y+h+25,14,dark,650,'center');
    k.word('Simulated print',493,29,17,dark,730);
    info(k,'Original scale','1 ∶ '+comma(ratio),70);
    info(k,'Actual copy scale','1 ∶ '+comma(copy),139,percent===100?dark:hot);
    const label=m===2?'Bar on the copy':'1 cm on the copy';
    const result=m===2?units(bar):units(copy/100);
    info(k,label,result,208,coast);
    k.word(percent===100||m===2?'Key still valid':'Replace printed key',493,295,15,percent===100||m===2?coast:hot,670);
    return [km+' km span  ·  copy '+percent+'%','1 cm on copy ≈ '+units(copy/100)];
  }
  function diameter(m,z,d){
    if(m===0)return d;
    if(m===1)return z*d;
    const stops=[[.6,.7],[1.2,1.15],[2,1.5],[3,1.9]];
    for(let i=1;i<stops.length;i++){
      const [[a,u],[b,v]]=stops.slice(i-1,i+1);
      if(z<b-1e-8)return d*(m===2?u:mix(u,v,(z-a)/(b-a)));
    }
    return d*stops.at(-1)[1];
  }
  function zoomSymbols(k,[m,z,d,center]){
    const focus=ports[[2,3,5,7][center]],V=view(focus,[235,165],z),r=diameter(m,z,d)/2;
    clip(k,0,0,470,330,()=>{
      V.draw(k,()=>basemap(k,{weight:1/z}));
      ports.forEach(p=>dot(k,V.P(p),r,p===focus?hot:blue,cream,1.5));
      name(k,focus[2],[235,165-r-15],16);
      const n=nice(170*20/z);
      division(k,17,306,n*z/20,units(n));
    });
    const X=v=>495+(v-.6)/2.4*162,Y=value=>159-value/(3.2*d)*122;
    k.word('Marker diameter',492,24,16,dark,700);
    k.line([[495,40],[495,159],[657,159]],muted,1);
    if(m===2){
      const path=[[495,Y(diameter(m,.6,d))]];
      for(const a of [1.2,2,3])path.push([X(a),path.at(-1)[1]],[X(a),Y(diameter(m,a,d))]);
      k.line(path,blue,2.7);
    }else k.line(seq(97,i=>[X(.6+i/40),Y(diameter(m,.6+i/40,d))]),blue,2.7);
    k.line([[X(z),159],[X(z),Y(2*r)]],hot,1.5);dot(k,[X(z),Y(2*r)],5,hot);
    k.word('0.6×',495,178,13,muted);k.word('Zoom',575,178,13,muted,550,'center');k.word('3×',657,178,13,muted,550,'right');
    info(k,'Across the drawing',(2*r).toFixed(1)+' units',215);
    info(k,'Across the ground',units(r*40/z),272);
    return [focus[2]+'  ·  '+z+'× zoom',(2*r).toFixed(1)+' units cover '+units(r*40/z)];
  }
  function insets(k,[m,progress,gain,south]){
    const [u,v]=position(progress).p,p=[u,v+south/20],width=5.1;
    const root=[0,0,470,330],insert=[482,67,186,181];
    const main=m===0?root:insert,overview=m===0?insert:root;
    // Both frames face north. Width in ground units is explicit so their
    // transform relationship is independent of aspect ratio.
    const C=box=>[box[0]+box[2]/2,box[1]+box[3]/2];
    const Z=20*main[2]/(width*1000),S=min(overview[2]/735,overview[3]/382);
    const A=view([340,165],C(overview),S),B=view(p,C(main),Z*gain);
    const px=main[2]*S/(Z*gain),py=main[3]*S/(Z*gain),[x,y]=A.P(p);
    for(const [V,box,z] of [[A,overview,S],[B,main,Z*gain]]){
      clip(k,...box,()=>{
        V.draw(k,()=>basemap(k,{weight:1/(V===A?z*2:z)}));
        for(const port of ports.slice(0,9)){
          const [u,v]=V.P(port);
          dot(k,[u,v],V===A?2.7:4);
          if(box===root&&u>33&&u<436&&v>28&&v<310&&dist([u,v],V.P(p))>37)
            name(k,port[2],[u,v-14],13);
        }
        dot(k,V.P(p),5,hot);
      },6);
      k.box(...box,null,6,V===B?hot:coast,V===B?2:1);
    }
    k.box(x-px/2,y-py/2,px,py,'#f28a351f',0,hot,2);
    k.word(m?'Closer view':'Locator',575,31,17,dark,700,'center');
    k.word(m?'Orange frame':'Outline shows',575,276,14,muted,550,'center');
    k.word(m?'marks the detail':'the main view',575,296,14,muted,550,'center');
    return ['Detail spans '+(width/gain).toFixed(2)+' km','Detail scale ÷ overview  '+(Z*gain/S).toFixed(1)+'×'];
  }
  Object.assign(M,{nice,division,scaleData,paper,diameter,zoomSymbols,insets});
})();
