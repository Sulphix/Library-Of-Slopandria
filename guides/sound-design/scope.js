// Analyze the exact mono clip that is heard or downloaded, with no microphone.
// One full-view spectrogram is cached per currently retained clip. The movable
// inspection window uses a longer transform to resolve neighboring harmonics.
(() => {
  'use strict';
  const s=window.synth;
  const {sr,seconds,ceiling,analyzer,limit,mix}=s;
  const {round,max,min,log1p,log10,expm1}=Math;
  const columns=240,rows=288,frequencyScale=log1p((sr/2)/125);
  const position=f=>log1p(f/125)/frequencyScale;
  const freq=x=>125*expm1(frequencyScale*x);
  const overview=analyzer(1024),detail=analyzer(2048);
  const heat=[
    [10,27,42],[17,45,68],[19,85,101],[19,141,137],[106,195,158],
    [239,213,118],[255,157,92],[255,242,193]
  ];
  const palette=Array.from({length:256},(_,i)=>{
    const x=i*(heat.length-1)/255,j=min(heat.length-2,Math.floor(x));
    return heat[j].map((v,k)=>round(mix(v,heat[j+1][k],x-j)));
  });
  const energy=x=>limit(1+20*log10(max(x,1e-10)/ceiling)/68);
  function raster(pcm){
    const sheet=document.createElement('canvas');
    sheet.width=columns;sheet.height=rows;
    const c=sheet.getContext('2d'),pixels=c.createImageData(columns,rows);
    const bins=Array.from({length:rows+1},(_,i)=>min(511,round(freq(i/rows)*1024/sr)));
    for(let i=0;i<columns;i++){
      const values=overview(pcm,(i+.5)*seconds/columns);
      for(let j=0;j<rows;j++){
        let v=0;
        for(let k=bins[j];k<=bins[j+1];k++)v=max(v,values[k]);
        const color=palette[round(255*energy(v))],at=((rows-1-j)*columns+i)*4;
        pixels.data[at]=color[0];pixels.data[at+1]=color[1];
        pixels.data[at+2]=color[2];pixels.data[at+3]=255;
      }
    }
    c.putImageData(pixels,0,0);
    return sheet;
  }
  function slice(clip,at){
    if(clip.slice?.at===at)return clip.slice;
    const values=detail(clip.pcm,at);
    let largest=1;
    for(let i=2;i<values.length;i++)if(values[i]>values[largest])largest=i;
    const peak=values[largest]/ceiling<.001?null:round(largest*sr/2048);
    return clip.slice={at,values,peak};
  }
  const dark='#102938',muted='#a3ccc9',green='#88edba',salmon='#ffb26a',pale='#fff5d5';
  const xStart=68,width=624,xFor=sec=>xStart+width*sec/seconds;
  function paint(k,item,v,_t,state){
    const {c,box,line,word,oval}=k,clip=s.render(item,v);
    const cut=s.inspection??clip.probe??.23,screen=slice(clip,cut);
    const active=s.player?.elapsed(state.before);
    box(0,0,720,460,dark);
    word(item.title,26,34,21,'#fff6df',660,'left',375);
    word(clip.summary,694,34,16,green,600,'right',280);
    // Exact min/max range per horizontal pixel keeps brief transients visible.
    c.fillStyle='#417178';c.fillRect(xStart,93,width,1);
    c.fillStyle=green;
    const y=clip.pcm;
    for(let i=0;i<width;i++){
      let lo=1,hi=-1;
      const end=Math.floor((i+1)*y.length/width);
      for(let j=Math.floor(i*y.length/width);j<end;j++){lo=min(lo,y[j]);hi=max(hi,y[j])}
      c.fillRect(xStart+i,93-36*hi/ceiling,1.08,max(.8,36*(hi-lo)/ceiling));
    }
    word('Amp',18,99,15,muted,620);
    const top=142,h=134;
    clip.image??=raster(y);
    c.drawImage(clip.image,xStart,top,width,h);
    for(const f of [100,500,2000,8000]){
      const y=top+h*(1-position(f));
      line([[xStart,y],[xStart+width,y]],'#d6e4da30',.8);
      word(f>=1000?f/1000+'k':String(f),55,y+5,14,muted,550,'right');
    }
    word('Hz',17,top+3,13,muted,700);
    for(let i=0;i<=4;i++){
      const x=xFor(i*.5);
      line([[x,54],[x,277]],'#c6e7dc3b',1);
      word((i*.5).toFixed(1)+' s',x,297,14,muted,500,'center');
    }
    for(const sec of clip.marks||[]){
      if(sec>=0&&sec<seconds){
        const x=xFor(sec);
        box(x-.8,52,1.6,6,salmon);
      }
    }
    const selected=xFor(cut);
    box(selected-.6,59,1.2,217,pale);oval(selected,55,4,4,pale);
    if(active!=null){
      const x=xFor(active);
      box(x-1.6,48,3.2,228,salmon);
    }
    box(0,310,720,150,'#f5f1e6');
    word('Wave · 24 ms',25,336,16,dark,690);
    word(cut.toFixed(3)+' s',337,336,15,'#17665f',640,'right');
    word('Spectrum',378,336,16,dark,690);
    word(screen.peak?'Peak near '+screen.peak+' Hz':'Quiet slice',694,336,15,'#9b341c',640,'right',180);
    const left=25,bottom=423,span=311;
    box(left,350,span,73,'#e5e9dd',5);
    line([[left,386],[left+span,386]],'#bbccc4');
    line([[left+span/2,350],[left+span/2,bottom]],'#a4b8af',.8);
    const n=round(.024*sr),head=round(cut*sr)-n/2;
    c.beginPath();
    for(let i=0;i<=n;i++){
      const x=left+span*i/n,z=386-34*(y[head+i]||0)/ceiling;
      if(i===0)c.moveTo(x,z);else c.lineTo(x,z);
    }
    c.strokeStyle='#00655c';c.lineWidth=1.5;c.stroke();
    word('−12',left,444,13,'#465f60');word('0',left+span/2,444,13,'#465f60',550,'center');
    word('+12 ms',left+span,444,13,'#465f60',550,'right');
    const start=378,sw=315;
    box(start,350,sw,73,'#eee4d8',5);
    for(const f of [100,500,2000,8000]){
      const x=start+position(f)*sw;
      line([[x,350],[x,bottom]],'#d2c2b9');
      word(f>=1000?(f/1000)+'k':String(f),x,444,13,'#675650',550,'center');
    }
    word('Hz',378,444,13,'#675650');
    c.beginPath();c.moveTo(start,bottom);
    for(let i=0;i<screen.values.length;i++){
      c.lineTo(start+position(i*sr/2048)*sw,bottom-72*energy(screen.values[i]));
    }
    c.lineTo(start+sw,bottom);c.closePath();
    c.fillStyle='#dc723f';c.fill();c.strokeStyle='#973413';c.lineWidth=1;c.stroke();
  }
  Object.assign(s,{paint,slice});
})();
