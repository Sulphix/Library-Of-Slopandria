// Draw directly into the shared comparison canvases. No external textures,
// recordings, media files or network requests are needed.
(() => {
 'use strict';
 const g=window.guide;
 let stage;
 const {min,max,cos,sin,PI,tan,hypot,round}=Math;
 const colors=['#b46337','#176b68','#a13529'];
 const pad=x=>String(x).padStart(3,'0');
 // A perspective-projected paper model keeps the lesson usable without WebGL.
 function paper(kit,s,cam,w,h){
   const {box,oval,line,c,word,gradient}=kit;
   const unit=a=>a.map(x=>x/hypot(...a)),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
   const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X];
   const forward=unit(cam.target.map((x,i)=>x-cam.eye[i]));
   const right=unit(cross(forward,[0,1,0])),up=cross(right,forward);
   const project=(x,y,z)=>{
     const v=[x,y,z].map((n,i)=>n-cam.eye[i]),depth=dot(v,forward);
     const k=h/(2*tan(cam.fov*PI/360)*max(.04,depth));
     return [k*dot(v,right),-k*dot(v,up),k,depth];
   };
   c.save();c.translate(w*(.5+cam.x),h*(.5+cam.y));c.rotate(cam.roll);
   box(-2*w,-2*h,4*w,4*h,gradient(0,-h,0,h,'#84bcce','#ffdbad','#277078'));
   const quad=(x,y,z,a,b,d,fill)=>{
     const pts=[[x,y,z],[x+a,y,z],[x+a,y+b,z+d],[x,y+b,z+d]].map(([X,Y,Z])=>project(X,Y,Z));
     if(pts.every(p=>p[3]>.02))line([...pts,pts[0]],fill,1,fill);
   };
   for(let j=0;j<20;j++){
     quad(-12+1.3*j,-.5,-11,1.26,1.9+1.1*cos(j*2.7),0,j%2?'#cf916a':'#d87654');
     quad(-6+.6*j,0,-3,.58,0,6,j%2?'#c48762':'#dfaa76');
   }
   const boat=s.motion.boatX??6.7-1.08*s.motion.t;
   quad(boat-1.7,-.78,-8.6,3.4,.48,0,'#b84934');
   quad(boat-1.34,-.39,-8.6,2.68,.46,0,'#ffefd2');
   quad(boat-1.42,.06,-8.6,2.84,.08,0,'#246574');
   quad(boat-.66,.14,-8.6,.38,.68,0,'#172b32');
   for(let j=-3;j<=3;j++)quad(boat+j*.32-.11,-.26,-8.59,.22,.21,0,'#203847');
   for(const i of [-1,1])quad(i*3.65,0,-1.62,.084,3.2,0,'#1e404e');
   const [cx,cy,r,d]=project(3.64,2.59,-1.62);
   if(d>0){
     oval(cx,cy,.48*r,.48*r,'#fff0cc','#22384b',r*.04);
     line([[cx-.27*r,cy],[cx,cy],[cx+.06*r,cy-.34*r]],'#22384b',r*.036);
     const a=(s.motion.clockTime??s.motion.t)*PI/30+1.4;
     line([[cx,cy],[cx+.38*r*sin(a),cy-.38*r*cos(a)]],'#e45134',r*.023);
   }
   if(s.ring){
     const [a,b,k,z]=project(-2.62,1.35,-1.92);
     if(z>0){
       line([[a,b],[a,b+1.35*k]],'#315563',.08*k);
       oval(a,b,.426*k,.426*k,null,'#b84934',.2*k);
       for(const dx of [-1,1])for(const dy of [-1,1])
         oval(a+dx*.301*k,b+dy*.301*k,.1*k,.1*k,'#ffefd2');
     }
   }
   const origin=i=>s.motion.offsets?.[i]||[0,0];
   const depth=i=>project((i?1.12:-1.12)+origin(i)[0],1,origin(i)[1])[3];
   const actors=[0,1].filter(i=>cam.hide!==i).sort((a,b)=>depth(b)-depth(a));
   const desk=()=>{
     quad(-.94,0,.26,1.88,1,0,'#23716f');quad(-.98,.93,.35,1.96,.07,0,'#f1cc86');
   };
   if(!s.motion.offsets)desk();
   for(const i of actors){
     const [dx,dz]=origin(i),x=(i?1.12:-1.12)+dx,dir=i?-1:1;
     const [a,b,k,z]=project(x,1.66,dz);
     if(z<.1)continue;
     if(s.motion.offsets&&i===0)desk();
     const tone=i?'#9c5d42':'#fcc391',coat=i?'#0c706f':'#e59b19',hat=i?'#143747':'#b84024';
     const toward=Math.sign(right[0])*dir;
     const [tx,ty]=project(x,1,dz);
     line([[tx-.08*k,ty],[...project(x-.12,0,dz).slice(0,2)]],'#203d49',.16*k);
     line([[tx+.08*k,ty],[...project(x+.12,0,dz).slice(0,2)]],'#203d49',.16*k);
     line([[a,b+.33*k],[tx,ty+.1*k]],coat,.47*k);
     const [hx,hy,hz]=s.motion.hands[i],hand=project(hx+dx,hy,hz+dz);
     line([[a,b+.39*k],[hand[0],hand[1]]],coat,.16*k);
     oval(hand[0],hand[1],.078*k,.078*k,tone);
     if(s.motion.noScarf!==i){
       const trim=i?'#114450':'#d75427';
       line([[a-.13*k,b+.27*k],[a+.13*k,b+.27*k]],trim,.1*k);
       line([[a+.09*k,b+.27*k],[a+.14*k,b+.53*k]],trim,.086*k);
     }
     oval(a,b,k*.235,k*.26,tone);oval(a,b-.185*k,k*.269,k*.151,hat);
     box(a-.265*k,b-.179*k,k*.53,k*.08,hat);
     oval(a+toward*.1*k,b+(.08*s.motion.nod[i]-.02)*k,.031*k,.034*k,'#232634');
     line([[a+toward*.05*k,b+.11*k],[a+toward*.12*k,b+.105*k]],'#7f3b2b',.011*k);
   }
   const [x,y,k,z]=project(s.motion.x,1.13,s.stereo?.536:.34);
   if(z>.01&&!s.motion.offsets){
     box(x-k*.225,y-k*.14,.45*k,.28*k,'#dd502d');
     if(!s.motion.turn)box(x-k*.033,y-k*.147,.066*k,.294*k,'#ffd165');
   }
   for(const [x,y,z,w,h] of s.posts||[]){
     quad(x-w/2,y-h/2,z,w,h,0,'#244651');
     quad(x-.36*w,y-h/2,z,.72*w,h,0,'#396272');
   }
   c.restore();word('Illustrated view',12,h-11,13,'#fff',700);
 }
 function picture(kit,s,cam,w,h){
   if(stage===undefined)stage=g.createFilmStage();
   if(stage&&!stage.lost())kit.c.drawImage(stage.render(s,cam),0,0,w,h);
   else paper(kit,s,cam,w,h);
 }
 function frame(kit,s,w,h){
   const {c,box,line,oval,word}=kit;
   c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
   // A composite uses independent perspective cameras. Crop each view to its
   // own viewport before adding labels or a mask, including in software mode.
   if(s.compose){
     const draw=(plan,x=0,y=0,width=w,height=h)=>{
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,width,height);c.clip();
       picture(kit,{...plan,ratio:width/height},plan.shot,width,height);
       c.restore();
     };
     s.compose(kit,s,w,h,draw);
   }else picture(kit,s,s.shot,w,h);
   if(s.second&&!s.compose){
     c.save();
     if(s.transition==='black'){
       if(s.blend>.5)picture(kit,s,s.second,w,h);
       c.globalAlpha=1-Math.abs(2*s.blend-1);box(0,0,w,h,'#000');
     }else{
       if(s.transition==='wipe'){c.beginPath();c.rect(0,0,w*s.blend,h);c.clip()}
       else c.globalAlpha=s.blend;
       picture(kit,s,s.second,w,h);
     }
     c.restore();
   }
   if(s.guides){
     for(const f of [1/3,2/3])for(const color of ['#142c3c77','#ffffffbc']){
       const d=color[1]==='1'?2.4:1;
       line([[0,h*f],[w,h*f]],color,d);line([[w*f,0],[w*f,h]],color,d);
     }
     const x=w*(.5+s.shot.x),y=h*(.5+s.shot.y);
     for(const [color,d] of [['#123036',4],['#ffde73',2]]){
       line([[x-8,y],[x+8,y]],color,d);line([[x,y-8],[x,y+8]],color,d);
     }
   }
   if(s.axis){
     const cx=82,cy=h-60;
     box(11,h-113,142,107,'#102632e6',9);
     c.setLineDash([5,4]);line([[14,cy],[149,cy]],'#fcf5e1a6',1.3);c.setLineDash([]);
     for(const side of [-1,1])oval(cx+side*15,cy,6,6,side<0?'#ffc547':'#6dcbd0');
     const [x,,z]=s.shot.eye,[X,,Z]=s.shot.target,scale=10.4;
     const v=[cx+scale*x,cy+scale*z],b=[cx+scale*X,cy+scale*Z];
     line([v,b],'#9fe9c0',2);oval(...v,5,5,'#89efa5');
     word('AXIS',19,cy-7,10,'#fff',650);
   }
   if(s.gaze){
     const onLook=s.f<s.band[0].end;
     const x=w*(onLook?.4:.5),y=h*(onLook?.535:.5);
     oval(x,y,13,13,null,'#fff',2);
     if(onLook){
       line([[x+14,y+8],[x+.22*w,y+.23*h]],'#fff',2);
       oval(x+.22*w,y+.23*h,4,4,'#ffe491');
     }
   }
   if(s.trace){
     box(11,h-37,173,27,'#102632e8',5);
     word(s.trace,22,h-18,14,'#fff7e2',650,'left',150);
   }
   s.overlay?.(kit,s,w,h);
   c.restore();
 }
 function strip(kit,s){
   const {box,word,line,oval}=kit,dual=!!s.upper.length;
   const start=dual?94:20,width=700-start,span=max(s.n,s.upper.at(-1)?.end||0),at=n=>start+width*n/span;
   const y=dual?358:375,h=dual?17:20;
   function track(clips,row,label){
     if(label)word(label,16,row+13,13,'#c7e1d8',620);
     box(start,row,width,h,'#37505b',3);
     for(const clip of clips){
       const x=at(clip.start),w=at(clip.end)-x;
       box(x,row,w-1,h,colors[clip.tone],2);
       word(clip.name+(s.labels?' · '+clip.source:''),x+w/2,row+13,12,'white',700,'center',w-5);
     }
     if(!clips.length)for(let n=0;n<s.n;n+=6){
       const pos=at(n);line([[pos,row+2],[pos,row+(n%24?6:11)]],'#b4d6d4',1);
     }
   }
   if(dual)track(s.upper,y,s.rows?.[0]||(s.audio>=0?'Picture':'Original'));
   const row=dual?y+21:y;track(s.band,row,dual?(s.rows?.[1]||(s.audio>=0?'Sound':'Edited')):'');
   if(s.span){
     const x=at(s.span[0]),w=at(s.span[1])-x;
     box(x,row-3,w,h+6,'#ffd99147',3,'#ffcb71',2);
     if(!s.band.length)word(s.rangeName||'Effect',x+.5*w,row+14,12,'white',700,'center',w-5);
   }
   const x=at(s.f);
   line([[x,y-4],[x,row+h+3]],'#90f7ba',2.4);oval(x,y-3,3,3,'#90f7ba');
 }
 g.paintFilm=(kit,item,v,t,state,paused)=>{
   const {c,box,word}=kit;
   const s=g.film.plan(item,v,t),dual=s.upper.length;
   box(0,0,720,460,'#112733');
   word(item.title,20,30,19,'#fff7e2',690,'left',470);
   word('24 FPS   /   '+pad(s.f)+' F',699,29,15,'#a6d7ce',650,'right');
   const h=min(dual?302:313,720/s.ratio),w=h*s.ratio;
   c.save();c.translate((720-w)/2,44);frame(kit,s,w,h);c.restore();
   strip(kit,s);
   box(0,406,720,54,'#f8f2e4');
   word(s.detail,20,439,17,'#193843',680,'left',405);
   word(s.band.length||s.span?'At '+(s.f/24).toFixed(2)+' s':'Vertical view   '+s.shot.fov.toFixed(1)+'°',700,439,16,'#176761',640,'right',245);
   state.describe?.(s);
   state.chime?.(s.cueTone??s.audio,paused);
 };
 g.filmTools=state=>{
   if(state.before)return {};
   const detail=document.createElement('span');
   detail.className='film-readback';
   detail.id='film-readback';
   state.tools.append(detail);
   state.canvas.setAttribute('aria-describedby',detail.id);
   const marks=document.createElement('div');
   marks.className='film-targets';
   marks.setAttribute('role','group');
   marks.setAttribute('aria-label','Pause at a frame');
   state.tools.append(marks);
   marks.onclick=e=>{
     const target=e.target.closest('button');
     if(!target)return;
     const cursor=document.getElementById('scrub');
     cursor.value=target.dataset.frame;
     cursor.dispatchEvent(new Event('input',{bubbles:true}));
   };
   state.describe=s=>{
     // Mirror small canvas labels in selectable type without a live region
     // announcing every playback frame to assistive technology.
     let text=s.detail;
     if(s.readback)text=s.readback;
     else if(s.audio>=0)text=s.shot.label+' on screen · '+(s.audio?'Teo’s high chime':'Mira’s low chime');
     else if(s.trace)text=s.trace+' · '+text;
     else if(s.band.length&&!s.transition)text=s.shot.label+' · '+text;
     else if(!s.span)text+=' · '+s.shot.fov.toFixed(1)+'° vertical view';
     if(detail.textContent!==text)detail.textContent=text;
   };
   function showMarks(){
     const s=g.film.plan(state.item,state.values,0);
     const points=g.film.jumps(s);
     marks.hidden=!points.length;
     detail.classList.toggle('film-readback-static',!points.length);
     marks.replaceChildren();
     for(const [name,n] of points){
       const target=document.createElement('button');
       target.type='button';
       target.dataset.frame=n;
       target.textContent=name+' · '+n;
       target.title='Pause at frame '+n;
       target.setAttribute('aria-label',name+' · pause at frame '+n);
       marks.append(target);
     }
   }
   let context,button,voice,gain,enabled=false,lastCue=-1;
   const silence=()=>{
     if(!gain)return;
     gain.gain.cancelScheduledValues(context.currentTime);
     gain.gain.setTargetAtTime(0,context.currentTime,.009);
   };
   const updateLabel=()=>{
     button.setAttribute('aria-pressed',String(enabled));
     button.textContent=enabled?'Mute chimes':'Enable chimes';
   };
   function stop(){enabled=false;lastCue=-1;silence();if(button)updateLabel()}
   state.chime=(n,paused)=>{
     if(!enabled)return;
     if(n<0||document.hidden){silence();lastCue=-1;return}
     if(lastCue===n&&paused)return;
     if(lastCue!==n){
       lastCue=n;voice.frequency.setTargetAtTime(n===0?294:587,context.currentTime,.008);
     }
     const now=context.currentTime;
     // A short gain envelope decays automatically if painting stops or focus changes.
     gain.gain.cancelScheduledValues(now);
     gain.gain.setTargetAtTime(.052,now,.014);
     gain.gain.setTargetAtTime(0,now+(paused?.26:.095),.037);
   };
   const update=()=>{
     showMarks();
     const sound=['straight-cut','speech-boundary','caption-gap'].includes(state.item.filmGroup);
     if(sound&&!button){
       button=document.createElement('button');button.type='button';state.tools.append(button);updateLabel();
       button.onclick=async()=>{
         if(enabled){stop();return}
         try{
           if(!context){
             context=new AudioContext();voice=context.createOscillator();gain=context.createGain();
             gain.gain.value=0;voice.type='sine';voice.connect(gain);gain.connect(context.destination);voice.start();
           }
           await context.resume();enabled=true;lastCue=-1;updateLabel();state.redraw();
         }catch{button.textContent='Audio unavailable';button.disabled=true}
       };
     }
     if(button){button.hidden=!sound;if(!sound)stop()}
   };
   return {update,deactivate:stop,dispose(){stop();voice?.stop();context?.close();delete state.chime;delete state.describe}};
 };
})();
