// Enlarged optical targets use the same camera settings as the workshop.
// The workshop sampling itself is too coarse to show a few micrometres.
(() => {
 'use strict';
 const {PI,max,min,abs,sqrt,sin,cos,hypot,floor,ceil,acos,round}=Math;
 const {clamp,tinyCache}=window.workshop;
 const {num}=window.guide.photo;
 // Airy intensity, relative to the peak. Expand 2 J1(x) / x near the origin
 // and use its first three asymptotic terms outside the central pattern.
 function airy(x){
   if(x>18){
     const u=x-.75*PI;
     const j=sqrt(2/(PI*x))*((1+15/(128*x*x))*cos(u)-3/(8*x)*sin(u));
     return (2*j/x)**2;
   }
   let term=1,sum=1;
   for(let i=1;i<58&&abs(term)>1e-14;i++){
     term*=-x*x/(4*i*(i+1));sum+=term;
   }
   return sum*sum;
 }
 function spot(r,n,wavelength){return airy(PI*r/(n*wavelength))}
 const spots=tinyCache(3);
 function pattern(n,pitch,mode){
   return spots([n,pitch,mode].join(),()=>{
     const size=230,c=document.createElement('canvas');
     c.width=c.height=size;const ctx=c.getContext('2d'),image=ctx.createImageData(size,size);
     for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
       const u=(x+.5-size/2)*pitch/16,v=(y+.5-size/2)*pitch/16,r=hypot(u,v);
       if(mode===2){
         for(let q=0;q<3;q++)image.data[i+q]=255*spot(r,n,[.65,.55,.45][q])**.34;
       }else{
         const level=mode===0?spot(r,n,.55):.5*(spot(hypot(u-pitch,v),n,.55)+spot(hypot(u+pitch,v),n,.55));
         const b=255*level**.34;
         image.data[i]=b*.83;image.data[i+1]=b;image.data[i+2]=b*.9;
       }
       image.data[i+3]=255;
     }
     ctx.putImageData(image,0,0);return c;
   });
 }
 function showSpot(k,s){
   const {box,word,line,c}=k;
   const n=s.n,p=s.pixel,m=s.instrument;
   box(14,68,263,320,'#102632',10);
   word(['Point · 550 nm','Pair · 550 nm','650 / 550 / 450 nm'][m],146,96,17,'#f8f2d4',620,'center');
   c.drawImage(pattern(n,p,m),31,109,230,230);
   for(let i=-7;i<=7;i++){
     const x=146+16*i,y=224+16*i;
     line([[x,109],[x,339]],'#a4c4ca47',.8);line([[31,y],[261,y]],'#a4c4ca47',.8);
   }
   word('Grid  '+p+' µm   ·   Rings boosted',146,368,15,'#c7e9df',550,'center');
 }
 const sinc=x=>x===0?1:sin(PI*x)/(PI*x);
 function mtf(freq,n,p){
   const x=min(1,freq*.00055*n),lens=2/PI*(acos(x)-x*sqrt(1-x*x));
   const detector=sinc(freq*p*.001);
   const sampling=1000/p;
   return {lens,detector,system:lens*detector,nyquist:sampling/2,alias:abs(freq-round(freq/sampling)*sampling)};
 }
 function showGrating(k,s){
   const {box,word,line,c}=k;
   const {pixel:p,freq,transfer}=s;
   const count=21,dx=252/count;
   box(12,65,278,324,'#102632',10);
   word('Sine target',26,95,16,'#f8f2d4',620);
   word(freq+' lp/mm',273,95,15,'#c7e9df',570,'right');
   const wave=x=>sin(2*PI*x*freq*p/1000+.4);
   const color=t=>'rgb('+Array(3).fill(round(255*clamp(.5+.5*t))).join(',')+')';
   for(let x=0;x<504;x++)box(25+x*.5,109,.56,54,color(wave((x+.5)/(2*dx))));
   word('Recorded samples',26,193,16,'#f8f2d4',620);
   for(let x=0;x<count;x++)box(25+x*dx,206,dx+.1,54,color(wave(x+.5)*transfer));
   line([[25,320],[277,320]],'#42616d',1);
   c.save();c.beginPath();c.rect(25,268,252,95);c.clip();
   line(Array.from({length:505},(_,x)=>[25+x*.5,320-37*wave(x/(2*dx))]),'#597b83',1.8);
   const measured=Array.from({length:count},(_,x)=>[25+(x+.5)*dx,320-37*transfer*wave(x+.5)]);
   line(measured,'#ffca73',1.8);
   measured.forEach(([x,y])=>k.oval(x,y,2.7,2.7,'#ffca73'));
   c.restore();
   word('Sampling pitch  '+p+' µm',26,379,15,'#c7e9df',540);
 }
 Object.assign(window.cameraLab,{airy,spot,mtf,showSpot,showGrating});
})();
