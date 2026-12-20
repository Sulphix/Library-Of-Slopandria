// One synthetic camera back. Inspect samples from the displayed photograph,
// or step the exposure along a repeated quarter-second pass of the rocket.
(() => {
 'use strict';
 const g=window.guide,{num,dist,blur,clamp,motion}=g.photo;
 const {width:W,height:H}=window.workshop;
 const {abs,ceil,max,min,floor,round,log}=Math;
 const photoY=52,photoH=350;
 function action(k,s,frame,t){
   const {rate}=motion(s);
   k.c.drawImage(frame.stage,0,photoY,720,photoH);
   // The camera is re-centred between captures to isolate tracking during
   // exposure. Sample the centre of a 250 ms path at one sixteenth speed.
   const dx=(t-2)*rate/16*720/W;
   const [x,y]=frame.cam.point([0,2,1100]);
   k.oval(x*720/W+dx,photoY+y*photoH/H,117*frame.cam.k/s.distance*720/W,9,'rgba(8,19,23,.39)');
   k.c.drawImage(frame.subject,dx,photoY,720,photoH);
 }
 function chart(k,s,frame){
   const {box,word,line,ink}=k;
   const channels=s.rgb?['r','g','b']:['h'],xs=27,ys=369;
   box(17,255,236,132,'rgba(9,24,34,.91)',9);
   word(s.rgb?'RGB channels':'Luma',xs,280,16,'#fcf9e9',650);
   word('0  →  255',239,280,15,'#bacfd4',550,'right');
   const top=max(...channels.map(q=>max(...frame.stats[q])));
   for(const i of [0,.5,1])line([[xs+i*212,290],[xs+i*212,ys]],'#3a565e',1);
   for(const channel of channels){
     const c={h:'#e3edd2',r:'#ff846d',g:'#93dda1',b:'#7fc3ff'}[channel];
     const p=Array.from(frame.stats[channel],(x,i)=>[xs+i*212/127,ys-76*(x/top)**.5]);
     line(p,c,1.9);
   }
   line([[xs,ys],[xs+212,ys]],'#b2c7cc',1);
 }
 function drawMeter(k,s,frame){
   const {box,line,word,c}=k;
   const x=360,y=photoY+.61*photoH,r=[0,720*Math.sqrt(.022),720*Math.sqrt(.0005),0][s.meter];
   c.save();c.lineWidth=1.5;c.strokeStyle='#ffeca7';
   c.shadowColor='#152733';c.shadowBlur=5;
   if(r){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
   }else if(s.meter===0)c.strokeRect(12,photoY+12,696,photoH-24);
   c.restore();
   box(20,69,158,35,'rgba(9,24,34,.89)',5);
   word('Meter  ×'+num(frame.gain,2),33,92,17,'#fff2bf',600);
 }
 function focusBar(k,s){
   const {line,word,box}=k,near=.42,far=8;
   const lx=d=>d===Infinity?645:clamp(76+555*log(d/1000/near)/log(far/near),76,631);
   const {near:a,far:b}=g.photo.limits(s.f,s.n,s.focus,s.coc);
   box(25,319,670,73,'rgba(9,24,34,.91)',7);
   line([[76,352],[645,352]],'#6c7d82',3);line([[lx(a),352],[lx(b),352]],'#8ce1ca',7);
   for(const [z,name] of [[770,'Cup'],[1060,'Ship'],[1630,'Globe'],[3020,'Bulbs']]){
     const x=lx(z);line([[x,347],[x,360]],'#f7eacd',2);word(name,x,378,15,'#f3e5cf',530,'center');
   }
   const x=lx(s.focus);line([[x,342],[x,362]],'#fcc65f',4);
   word('Focus '+dist(s.focus),x,338,15,'#ffe0a6',620,'center');
   word('∞',665,357,21,'#cbd7dc',550,'center');
 }
 const cameraTools=(state)=>{
   if(state.before)return;
   const button=document.createElement('button'),notes=document.createElement('div'),detail=document.createElement('div');
   button.type='button';button.textContent='Inspect pixels';
   button.setAttribute('aria-pressed','false');button.setAttribute('aria-controls','photo-probe');
   notes.className='photo-detail';detail.id='photo-probe';detail.hidden=true;
   const labels=[];
   const probe={x:50,y:42,on:false,button,notes,detail};
   function makeSlider(name,label){
     const input=document.createElement('input'),l=document.createElement('label');
     input.type='range';input.min=0;input.max=100;input.value=probe[name];
     input.addEventListener('input',()=>{probe[name]=+input.value;state.redraw()});
     l.textContent=label;l.append(input);labels.push(input);detail.append(l);
   }
   makeSlider('x','Across');makeSlider('y','Down');
   const result=document.createElement('output');detail.append(result);probe.result=result;
   state.probe=probe;
   const set=on=>{
     probe.on=on;button.setAttribute('aria-pressed',String(on));detail.hidden=!on;
     state.canvas.style.cursor=on?'crosshair':'';
     state.redraw();
   };
   button.onclick=()=>set(!probe.on);
   const pick=e=>{
     if(!probe.on)return;
     const b=state.canvas.getBoundingClientRect();
     const y=(e.clientY-b.top)*460/b.height;
     if(y<photoY||y>photoY+photoH)return;
     probe.x=clamp(round((e.clientX-b.left)*100/b.width),0,100);
     probe.y=clamp(round((y-photoY)*100/photoH),0,100);
     labels[0].value=probe.x;labels[1].value=probe.y;state.redraw();
   };
   state.canvas.addEventListener('click',pick);
   state.tools.replaceChildren(button,notes,detail);
   return {
     saveView:()=>({x:probe.x,y:probe.y,on:probe.on}),
     restoreView:view=>{
       if(!view||!Number.isFinite(view.x)||!Number.isFinite(view.y))return;
       labels[0].value=probe.x=clamp(view.x,0,100);
       labels[1].value=probe.y=clamp(view.y,0,100);set(view.on===true);
     },
     dispose:()=>state.canvas.removeEventListener('click',pick)
   };
 };
 function inspect(k,probe){
   const {c,box,line,word}=k;
   const x=clamp(round(1440*probe.x/100),0,1439),y=2*photoY+clamp(round(2*photoH*probe.y/100),0,2*photoH-1);
   // Copy the actual frame before placing the inspection graphics over it.
   const data=c.getImageData(x,y,1,1).data;
   const hex='#'+[...data.slice(0,3)].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
   const a=x<720?524:18,b=71;
   box(a-3,b-3,184,199,'#142933',7,'#fff0cf',2);
   c.save();c.imageSmoothingEnabled=false;
   c.drawImage(c.canvas,clamp(x-32,0,1440-64),clamp(y-28,2*photoY,2*(photoY+photoH)-56),64,56,a,b,178,156);c.restore();
   const X=x/2,Y=y/2;
   for(const [color,w] of [['#071522',4],['#fff9c9',2]]){
     for(const i of [-1,1]){
       line([[X+4*i,Y],[X+15*i,Y]],color,w);line([[X,Y+4*i],[X,Y+15*i]],color,w);
     }
   }
   box(a+13,b+165,21,21,hex,3,'#ecf5f2',1);
   word(hex,a+47,b+182,18,'#fff4d8',650);
   const text=hex+' · RGB '+[...data.slice(0,3)].join(', ');
   if(probe.result.value!==text)probe.result.value=text;
 }
 g.photoTools=cameraTools;
 g.paintPhoto=(k,item,v,t,state)=>{
   const s=g.photo.scene(item,v),frame=window.cameraLab.capture(s);
   k.head(item.title,s.label||'Simulated capture');
   k.c.save();k.c.beginPath();k.c.rect(0,photoY,720,photoH);k.c.clip();
   if(s.motion)action(k,s,frame,t);
   else k.c.drawImage(frame.stage,0,photoY,720,photoH);
   if(s.meter!==undefined)drawMeter(k,s,frame);
   if(s.hist)chart(k,s,frame);
   if(s.coc)focusBar(k,s);
   if(s.paint)s.paint(k,s,frame);
   if(state.probe?.on)inspect(k,state.probe);
   k.c.restore();
   if(s.readout)s.readout(s,frame);
   k.foot(s.left,s.right);
   const text=[s.left,s.right].filter(Boolean).join(' · ');
   if(state.probe&&state.probe.notes.textContent!==text)state.probe.notes.textContent=text;
 };
})();
