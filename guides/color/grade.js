// The swatches and meters read the same quantized pixels that reach the canvas.
// A source, not a network request. This also works when opened directly on disk.
(() => {
  'use strict';
  const s=window.spectrum;
  const {min,max,abs,hypot,floor,round,sqrt}=Math;
  const {clip,clamp,hex,mix,gray,lerp,decode,encode,linear,display,luma}=s;
  const W=432,H=324,cache=new Map(),wake=new Set(),ops=s.ops={};
  const points=[
    ['Kettle',338,427],['Wall',141,216],['Handle',284,154],['Highlight',300,362],
    ['Tangerine',122,512],['Porcelain',581,551],['Vase',647,387],['Leaves',595,143],['Table',369,571]
  ];
  let source,failed=false;
  s.load=redraw=>{if(!source)wake.add(redraw)};
  s.unsubscribe=redraw=>wake.delete(redraw);
  const surface=()=>{
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    return canvas;
  };
  if(typeof Image!=='undefined'){
    const original=new Image();
    original.onload=()=>{
      const ctx=surface().getContext('2d',{willReadFrequently:true});
      ctx.drawImage(original,0,0,W,H);
      const data=ctx.getImageData(0,0,W,H).data;
      source=Array.from({length:W*H},(_,i)=>[data[i*4]/255,data[i*4+1]/255,data[i*4+2]/255]);
      for(const draw of wake)draw();
      wake.clear();
    };
    original.onerror=()=>{failed=true;for(const draw of wake)draw()};
    original.src=window.breakfastPNG;
  }
  function transform(op){
    const canvas=surface(),ctx=canvas.getContext('2d'),out=ctx.createImageData(W,H);
    const hist=new Uint32Array(128),wave=new Uint16Array(144*96),parade=new Uint16Array(144*96),vector=new Uint16Array(144*96);
    let sum=0,clipped=0,peak=0,nearBlack=0,nearWhite=0;
    for(let i=0,x=0,y=0;i<source.length;i++){
      const rgb=op.pixel(source[i],x,y,i,source);
      if(rgb[0]<-1e-6||rgb[0]>1.000001||rgb[1]<-1e-6||rgb[1]>1.000001||rgb[2]<-1e-6||rgb[2]>1.000001)clipped++;
      const p=i*4;
      out.data[p]=rgb[0]*255;out.data[p+1]=rgb[1]*255;out.data[p+2]=rgb[2]*255;
      out.data[p+3]=255;
      const r=out.data[p]/255,g=out.data[p+1]/255,b=out.data[p+2]/255;
      const l=.2126*r+.7152*g+.0722*b;
      sum+=l;
      if(l<=.01)nearBlack++;
      if(l>=.99)nearWhite++;
      peak=max(peak,++hist[round(127*l)]);
      wave[floor(x/3)+144*round((1-l)*95)]++;
      const pos=floor(x/9);
      parade[pos+144*round((1-r)*95)]++;
      parade[48+pos+144*round((1-g)*95)]++;
      parade[96+pos+144*round((1-b)*95)]++;
      const cb=(b-l)/1.8556,cr=(r-l)/1.5748;
      vector[round(71+cb*94)+round(47-cr*94)*144]++;
      if(++x===W){x=0;y++}
    }
    ctx.putImageData(out,0,0);
    const pct=n=>(100*n/source.length).toFixed(1)+'%';
    return {canvas,hist,wave,parade,vector,peak,mean:(sum/source.length).toFixed(3),
      white:pct(nearWhite),black:pct(nearBlack),clipped:pct(clipped),bytes:out.data};
  }
  function drawMeter(k,type,data,op) {
    const x=468,y=99,w=230,h=141;
    const names={wave:'Luma waveform',hist:'Luma histogram',parade:'RGB parade',vector:'Chroma · Cb and Cr',curve:'Input → output',key:'Selection weight'};
    k.word(names[type],x,80,17,k.ink,700);
    k.box(x,y,w,h,'#112936',6);
    for(let i=1;i<4;i++){
      k.line([[x,y+i*h/4],[x+w,y+i*h/4]],'#415966',1);
      k.line([[x+i*w/4,y],[x+i*w/4,y+h]],'#374e59',1);
    }
    if(type==='hist'){
      for(const [i,n] of data.hist.entries()){
        const bar=sqrt(n/data.peak)*(h-6);
        k.box(x+2+(w-4)*i/128,y+h-bar-2,1.9,bar,'#a8e8d4');
      }
    }else if(type==='curve'||type==='key'){
      if(type==='curve')k.line([[x,y+h],[x+w,y]],'#9aaeb4',1.3);
      k.line(Array.from({length:201},(_,i)=>[x+i*w/200,y+(1-clamp(op.line(i/200)))*h]),'#ffcd78',3);
    }else{
      const values=data[type];
      if(type==='vector'){
        k.oval(x+w/2,y+h/2,h*.45,h*.45,null,'#5e8491');
        k.word('Cr',x+w/2+5,y+18,13,'#c7e4f2');
        k.word('Cb',x+w-30,y+h/2-5,13,'#c7e4f2');
      }
      const c=k.c;
      for(let j=0;j<96;j++)for(let i=0;i<144;i++){
        const count=values[i+j*144];
        if(count===0)continue;
        c.fillStyle=type==='parade'?['#ff876f','#96f08c','#78baff'][floor(i/48)]:type==='vector'?'#ffcd70':'#90eada';
        c.globalAlpha=min(1,.17+sqrt(count)*.1);
        c.fillRect(x+2+(w-4)*i/144,y+2+(h-4)*j/96,1.9,1.86);
      }
      c.globalAlpha=1;
    }
  }
  const renderer=(k,item,v,state)=>{
    if(!source){
      if(failed)throw Error('The local breakfast render could not be decoded.');
      k.head('Opening the color study','Local image');
      return ['Loading breakfast','sRGB'];
    }
    const key=item.view+':'+v.slice(0,-1).join(',');
    let frame=cache.get(key);
    if(!frame){
      const op=ops[item.view](...v.slice(0,-1));
      frame={op,data:transform(op)};
      cache.set(key,frame);
      if(cache.size>7)cache.delete(cache.keys().next().value);
    }
    const {op,data}=frame;
    const [label,px,py]=points[v.at(-1)],x=floor(px/2),y=floor(py/2),i=y*W+x;
    const before=source[i],after=[0,1,2].map(j=>data.bytes[i*4+j]/255);
    k.head(item.title,op.label||'Breakfast · sRGB');
    k.c.save();
    k.c.beginPath();k.c.roundRect(18,60,W,H,7);k.c.clip();
    k.c.drawImage(data.canvas,18,60);
    k.c.restore();
    k.oval(18+x,60+y,8,8,null,'#142933',5);
    k.oval(18+x,60+y,8,8,null,'#fff',2);
    drawMeter(k,op.chart||'wave',data,op);
    k.word('Probe · '+label,468,272,16,k.teal,650);
    for(const [idx,v] of [before,after].entries()){
      const x=468+idx*121;
      k.box(x,285,109,48,hex(v),5,'#162b3230');
      k.word(idx?'Output':'Input',x,355,14,k.teal,600);
      k.word(hex(v),x,380,19,k.ink,700);
    }
    return [label+' · '+hex(before)+' → '+hex(after),op.note?.(data)??('Mean luma '+data.mean)];
  };
  s.image=(view,group,question,selector,controls,defaults,refs,heading,evidence,experiment,check,rows,opts={})=>{
    if(!ops[view])throw Error('Missing model '+view);
    s.views[view]=renderer;
    const {probe=0,...extra}=opts;
    return s.family(view,group,question,selector,[...controls,'Probe/'+points.map(p=>p[0]).join(',')+'//Read the same pixel in the input and result.'],[...defaults,probe],refs,heading,evidence,experiment,check,rows,extra);
  };
  const curve=(fn,label,chart='curve')=>{
    const f=Array.from({length:256},(_,i)=>fn(i/255));
    return {chart,line:fn,label,pixel:([r,g,b])=>[f[round(r*255)],f[round(g*255)],f[round(b*255)]]};
  };
  const luminance=([r,g,b])=>.2126*decode(r)+.7152*decode(g)+.0722*decode(b);
  const angle=(a,b)=>abs(s.arc(a,b,'short'));
  const feather=t=>{const x=clamp(t);return x*x*(3-2*x)};
  const band=(d,width,soft)=>1-feather((d-width)/soft);
  const stop=(c,ev)=>encode(decode(c)*2**ev);
  const excess=d=>d.clipped+' outside range';
  ops.signal=(m,ev)=>{
    const fn=[encode,x=>x,x=>encode(encode(x)),x=>x**(1/2.2)][m];
    return curve(x=>fn(decode(x)*2**ev),'Interpreted as sRGB');
  };
  ops.exposure=(m,ev)=>{
    const a=2**ev;
    const f=[x=>stop(x,ev),x=>x*a,x=>x+.12*ev,x=>x**(1/a)][m];
    return {...curve(f,'Breakfast · brighter or darker'),note:excess};
  };
  ops.levels=(m,amt,mid)=>{
    const a=amt/100,g=100/mid;
    const f=x=>clamp([(x-a)/(1-a),x/(1-a),x,x][m])**g;
    return curve([f,f,x=>lerp(a,1,f(x)),x=>lerp(0,1-a,f(x))][m],'Curves · same edit on RGB');
  };
  ops.tonal=(m,strength,pivot)=>{
    const p=pivot/100,d=strength/100;
    const roll=x=>x<=p?x:p+(1-p)*(1-Math.exp(-(x-p)/(1-p)));
    const soft=x=>x<p ? p*((x/p)**1.68) : 1-(1-p)*(((1-x)/(1-p))**1.68);
    const fn=[x=>p+(x-p)*1.6,soft,x=>1-roll(1-x),roll][m];
    return {...curve(x=>lerp(x,fn(x),d),'Diagonal shows unchanged codes'),note:excess};
  };
  ops.cdl=(m,move,channel)=>{
    const a=move/100;
    const f=[x=>x*(1+a),x=>x+a/2,x=>clamp(x)**(1+a)][m];
    const fn=(x,i)=>channel===3||channel===i?clamp(f(x)):x;
    return {pixel:c=>c.map(fn),chart:'parade',label:'CDL · one operation at a time'};
  };
  ops.gray=(m,strength,gamma)=>{
    const f=[c=>luma(c),c=>encode(luminance(c)),c=>(max(...c)+min(...c))/2,c=>(c[0]+c[1]+c[2])/3,c=>max(...c)][m];
    return {pixel:c=>mix(c,gray(f(c)**(100/gamma)),strength/100),chart:'wave',label:'Gray conversion'};
  };
  ops.scope=(m,exposure,sat)=>{
    const factor=sat/100;
    const lut=Array.from({length:256},(_,i)=>stop(i/255,exposure));
    return {chart:['hist','wave','parade','vector'][m],pixel:c=>{
      const v=c.map(x=>lut[round(x*255)]),y=luma(v);
      return v.map(t=>y+(t-y)*factor);
    },note:excess};
  };
  ops.balance=(m,axis,weight)=>{
    const f=[x=>(1-x)**2,x=>4*x*(1-x),x=>x*x,x=>1][m];
    const color=[[1,-.28,-1],[-1,.28,1],[.55,-1,.55],[-.55,1,-.55]][axis];
    return {chart:'key',line:f,label:'Darks → lights',pixel:c=>{
      const a=weight/300*f(luma(c));return c.map((u,i)=>u+color[i]*a);
    }};
  };
  ops.hue=(m,center,width,amount,matte)=>{
    const f=h=>band(angle(h,center),width,15);
    const a=amount/100;
    return {chart:'key',line:x=>f(x*360),label:'Mask · 0° to 360°',pixel:c=>{
      const [h,sat,v]=s.toHsv(c),influence=f(h)*feather(sat*12);
      if(matte)return gray(influence);
      const w=a*influence;
      if(m===0)return s.hsv(h+120*w,sat,v);
      if(m===1)return s.hsv(h,clamp(sat*(1+w)),v);
      return c.map(x=>stop(x,w));
    }};
  };
  ops.profile=(m,target,strength)=>{
    const destination=[s.p3,s.rec][target];
    const out=s.product(s.inverse(destination),s.srgb),back=s.product(s.toRGB,destination);
    const transform=[back,out][m];
    return {chart:'parade',label:'Linear RGB primary conversion',note:excess,pixel:c=>{
      const y=luma(c),v=linear(c.map(x=>y+(x-y)*strength/100));
      if(m===2){
        const encoded=display(s.mul(out,v)).map(x=>round(255*clamp(x))/255);
        return display(s.mul(back,linear(encoded)));
      }
      return display(s.mul(transform,v));
    }};
  };
  ops.viewer=(m,blend,boost)=>{
    // Endpoint matrices from Machado, Oliveira & Fernandes 2009, severity 1.
    const matrix=[
      [[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
      [[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],
      [[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.303900]]
    ][m];
    return {chart:'vector',label:'Illustrative vision model',pixel:c=>{
      const y=luma(c),v=linear(c.map(x=>clamp(y+(x-y)*boost/100)));
      return display(mix(v,s.mul(matrix,v),blend/100));
    }};
  };
  Object.assign(s,{band,feather,curve,angle,stop,excess,W,H});
})();
