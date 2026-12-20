// Educational capture pipeline. Project the bench in 3D, approximate defocus
// with a linear-light image pyramid and render the workshop bulbs individually.
// The readout is the thin-lens result. The preview softening is illustrative.
(() => {
 'use strict';
 const {width:W,height:H,tinyCache,clamp,lights}=window.workshop;
 const {abs,sin,cos,sqrt,hypot,min,max,PI,tan,atan2,round,floor,ceil,log2,pow}=Math;
 const K=W*H,L=4*K,tau=PI*2;
 const cachePlanes=tinyCache(2),cacheBlur=tinyCache(2);
 const gamma=new Uint8ClampedArray(32768),samples=new Float32Array(65536);
 // Same pseudorandom deviates at every adjustment for stable comparisons.
 let seed=79;
 const prng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296};
 for(let i=0;i<gamma.length;i++){
   const x=i/(gamma.length-1);
   gamma[i]=255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
 }
 for(let i=0;i<samples.length;i++)samples[i]=sqrt(-2*Math.log(prng()))*cos(tau*prng());
 const encode=x=>gamma[clamp(round(x*32767),0,32767)];
 // Exact paraxial cone diameter on the sensor, in mm, for a thin lens.
 function blur(f,n,d,z){return f*f*abs(z-d)/(n*z*(d-f))}
 function limits(f,n,d,c){
   const H=f*f/(n*c),D=H-(d-f);
   return {near:d*H/(H+d-f),far:D>1e-8?d*H/D:Infinity,hyperfocal:H+f};
 }
 function pyramid(pixels){
   const levels=[{pixels,w:W,h:H}];
   for(let i=0;i<6;i++){
     const {pixels:p,w,h}=levels[i],n=ceil(w/2),m=ceil(h/2),a=new Float32Array(n*m*4);
     const row=new Float32Array(h*n*4);
     for(let y=0,dst=0;y<h;y++)for(let x=0;x<n;x++,dst+=4){
       const B=(y*w+2*x)*4,A=B-(x?4:0),C=B+(2*x+1<w?4:0),D=B+(2*x+2<w?8:C-B);
       for(let ch=0;ch<4;ch++)row[dst+ch]=(p[A+ch]+3*(p[B+ch]+p[C+ch])+p[D+ch])*.125;
     }
     for(let y=0,dst=0;y<m;y++){
       const B=2*y*n*4,A=B-(y?n*4:0),C=B+(2*y+1<h?n*4:0),D=B+(2*y+2<h?n*8:C-B);
       for(let k=0;k<n*4;k++)a[dst++]=(row[A+k]+3*(row[B+k]+row[C+k])+row[D+k])*.125;
     }
     levels.push({pixels:a,w:n,h:m});
   }
   return levels;
 }
 function lookup(l,x,y,d,p,amount){
   const {pixels:a,w,h}=l;
   const X=clamp(x*w/W-.5,0,w-1.00001),Y=clamp(y*h/H-.5,0,h-1.00001);
   const i=floor(X),j=floor(Y),u=X-i,v=Y-j;
   const A=(i+j*w)*4,B=A+w*4;
   const w0=(1-u)*(1-v)*amount,w1=u*(1-v)*amount,w2=(1-u)*v*amount,w3=u*v*amount;
   for(let ch=0;ch<4;ch++)d[p+ch]+=a[A+ch]*w0+a[A+4+ch]*w1+a[B+ch]*w2+a[B+4+ch]*w3;
 }
 function soften(s,levels,buf){
   const {z,shipOnly}=buf,d=new Float32Array(L),sharp=levels[0].pixels;
   const lensScale=s.f*s.f*W/(s.sensor*s.n*(s.focus-s.f));
   const focus=s.stack||[s.focus],shipDistance=buf.P.point([0,154,1100])[2];
   const floorBlur=s.softFilter||0;
   // For several focus brackets choose the narrowest cone at each sample.
   for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){
     const Z=z[p]===1e6?shipDistance:z[p];
     const j=p*4;
     let c=s.dof===false?0:abs(1-s.focus/Z)*lensScale;
     if(s.stack)for(const d of focus)c=min(c,blur(s.f,s.n,d,Z)*W/s.sensor);
     if(s.focusSlope)c=blur(s.f,s.n,s.focus+s.focusSlope*(x/W-.5),Z)*W/s.sensor;
     if(s.curve)c=blur(s.f,s.n,s.focus+s.curve*((x/W-.5)**2+((y-H/2)/W)**2)*4,Z)*W/s.sensor;
     const r=max(c,floorBlur)*.44;
     if(r<=.32){
       d[j]=sharp[j];d[j+1]=sharp[j+1];d[j+2]=sharp[j+2];d[j+3]=sharp[j+3];
     }else{
       // Interpolate neighbouring scales to avoid seams as focus moves.
       const l=clamp(log2(1+r),0,5.999),a=floor(l),v=l-a;
       lookup(levels[a],x+.5,y+.5,d,j,1-v);lookup(levels[a+1],x+.5,y+.5,d,j,v);
     }
   }
   return d;
 }
 function bulbs(s,pixels,back){
   for(const [X,Y,Z,power,color] of lights){
     const [x,y,z]=back.P.point([X,Y,Z]);if(z<=0)continue;
     const focus=s.focus+(s.focusSlope||0)*(x/W-.5)+(s.curve||0)*((x/W-.5)**2+((y-H/2)/W)**2)*4,focal=s.stack||[focus];
     const c=s.dof===false?0:min(...focal.map(d=>blur(s.f,s.n,d,z)))*W/s.sensor;
     const r=1.6+c/2,sz=r*1.35;
     if(x < -sz||x>W+sz||y< -sz||y>H+sz)continue;
     const energy=power*11*s.bulbs/(r*r+9),blades=s.blades||0;
     const cat=(s.eye||0)*min(.9,abs(x/W-.5)*1.6);
     const [cr,cg,cb]=color.slice(1).match(/../g).map(a=>(parseInt(a,16)/255)**2.2);
     for(let row=max(0,floor(y-sz));row<=min(H-1,ceil(y+sz));row++){
       for(let col=max(0,floor(x-sz));col<=min(W-1,ceil(x+sz));col++){
         const idx=row*W+col;
         if(back.z[idx]<z-1)continue;
         const xx=(col+.5-x)/(r*(s.squeeze||1)),yy=(row+.5-y)/r;
         const dist=sqrt(xx*xx+yy*yy);
         let radius=1;
         if(blades){
           const a=atan2(yy,xx)+(s.rotation||0),q=PI/blades;
           radius=cos(q)/cos(a-round(a/(q*2))*q*2);
         }
         const cutoff=cat?max(dist/radius,hypot(xx+cat*Math.sign(x-W/2),yy)):dist/radius;
         const alpha=clamp((1-cutoff)*r+.5);
         const edge=s.rings?1+s.rings*(clamp((dist-.77)*6)-.31):1;
         const halo=clamp(1.35-dist)**2*.041;
         const level=energy*(alpha*edge+halo)*s.wall;
         const j=idx*4;
         pixels[j]+=cr*level;pixels[j+1]+=cg*level;pixels[j+2]+=cb*level;
       }
     }
   }
 }
 function layers(s){
   const {back,ship,base,subject,key}=window.workshop.draw(s);
   const fkey=key+'|'+[s.n,s.focus,s.stack,s.focusSlope,s.curve,s.softFilter,s.dof,s.bulbs,s.blades,s.eye,s.squeeze,s.rings,s.rotation].join();
   return cacheBlur(fkey,()=>{
     const [a,b]=cachePlanes(key,()=>[pyramid(base),pyramid(subject)]);
     const background=soften(s,a,back),rocket=soften(s,b,ship);
     if(s.bulbs>0)bulbs(s,background,back);return {background,rocket,back,ship,key:fkey};
   });
 }
 function merge(background,rocket){
   const image=new Float32Array(L);
   for(let i=0;i<L;i+=4){
     const k=1-rocket[i+3];
     image[i]=rocket[i]+background[i]*k;
     image[i+1]=rocket[i+1]+background[i+1]*k;
     image[i+2]=rocket[i+2]+background[i+2]*k;
     image[i+3]=1;
   }
   return image;
 }
 // Meter the synthetic scene in linear RGB. A spot sees the small pale patch
 // below the porthole. The percentile meter treats bright bulbs as highlights.
 function meter(image,mode,target){
   let sum=0,w=0;
   const dist=[];
   for(let y=2;y<H;y+=4)for(let x=2;x<W;x+=4){
     const j=4*(y*W+x);
     const Y=.2126*image[j]+.7152*image[j+1]+.0722*image[j+2];
     const r2=((x/W-.5)**2+((y-.61*H)/W)**2);
     const weight=mode===0?1:mode===1?(r2<.022?9:1):mode===2?Number(r2<.0005):1;
     sum+=Y*weight;w+=weight;
     if(mode===3)dist.push(Y);
   }
   const level=mode===3?dist.sort((a,b)=>a-b)[floor(dist.length*.99)]:sum/w;
   return (mode===3?.92:target)/max(.0001,level);
 }
 // Radius on a sensor normalized by focal length for each radial projection.
 function radialProjection(m,a){
   return m===0?tan(a):m===1?a:m===2?2*sin(a/2):2*tan(a/2);
 }
 function inverseProjection(m,r){
   return m===0?Math.atan(r):m===1?r:m===2?2*Math.asin(min(1,r/2)):2*Math.atan(r/2);
 }
 function warp(image,s){
   const out=new Float32Array(L);
   for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j+=4){
     const u=(x+.5-W/2)/(W/2),v=(y+.5-H/2)/(W/2),r2=u*u+v*v;
     let radial=1+(s.k1||0)*r2+(s.k2||0)*r2*r2;
     if(s.map!==undefined){
       const r=sqrt(r2),theta=inverseProjection(s.map,r*s.rho);
       radial=tan(theta)*2*s.f/s.sensor/r;
     }
     const brightness=1-(s.vignette||0)*min(1,r2*.85);
     for(let ch=0;ch<3;ch++){
       const scale=(radial+(s.fringe||0)*r2*(1-ch))*(s.margin||1);
       const sx=clamp((u*scale+1)*W/2-.5,0,W-1.0001),sy=clamp(v*scale*W/2+H/2-.5,0,H-1.0001);
       const i=floor(sx),k=floor(sy),fx=sx-i,fy=sy-k,A=(k*W+i)*4+ch,B=A+W*4;
       out[j+ch]=brightness*((1-fy)*(image[A]*(1-fx)+image[A+4]*fx)+fy*(image[B]*(1-fx)+image[B+4]*fx));
     }
     out[j+3]=1;
   }
   return out;
 }
 // Three ideal, registered, linear 8-bit captures. Select the longest
 // unsaturated exposure per channel before applying the same display rolloff.
 function bracket(value,stops,mode){
   const f=2**stops;
   const q=a=>round(clamp(a)*255)/255;
   const lo=q(value/f),mid=q(value),hi=q(value*f);
   if(mode===0)return lo;
   if(mode===1)return mid;
   if(mode===2)return hi;
   if(mode===6)return (lo+mid+hi)/3;
   const estimate=mode===3?mid:hi<1?hi/f:mid<1?mid:lo*f;
   return estimate/(.47+estimate);
 }
 // Integrate a piecewise-constant radiance profile along each row. Sampling
 // its antiderivative at any two subpixel positions yields an exact box sum.
 function sweep(image,span,slope,flash,weight,extend){
   const half=abs(span)/2;
   if(half<.001&&!slope)return image;
   const dest=new Float32Array(L),sum=new Float64Array((W+1)*4);
   const p=(u,c,row)=>{
     const x=clamp(u,0,W),i=floor(x);
     return sum[i*4+c]+(extend?u-i:x-i)*image[row+min(i,W-1)*4+c];
   };
   const value=(x,c,row)=>{
     const a=clamp(x,0,W-1.00001),u=floor(a),j=row+u*4+c;
     return image[j]+(image[j+4]-image[j])*(a-u);
   };
   for(let y=0;y<H;y++){
     const row=y*W*4,dx=((y+.5)/H-.5)*slope;
     for(let i=0;i<W*4;i++)sum[i+4]=sum[i]+image[row+i];
     for(let x=0,j=row;x<W;x++,j+=4){
       const u=x-dx;
       for(let c=0;c<4;c++){
         const ambient=half<.25?value(u,c,row):(p(u+.5+half,c,row)-p(u+.5-half,c,row))/(2*half);
         let pulse=0;
         if(weight){
           const n=flash==='multi'?4:1;
           for(let q=0;q<n;q++){
             const phase=n>1?q/(n-1)-.5:flash==='rear'?.5:-.5;
             pulse+=value(u-phase*span,c,row)/n;
           }
         }
         dest[j+c]=ambient*(1-weight)+pulse*weight;
       }
     }
   }
   return dest;
 }
 function rowLight(s,y){
   if(!s.frequency)return 1;
   const a=PI*s.frequency*s.time;
   const phase=2*PI*s.frequency*((s.scan||0)*y/H+s.time/2)+.55;
   return 1+.8*sin(phase)*sin(a)/a;
 }
 function sensor(image,s,moving=false){
   const out=new Uint8ClampedArray(L),h=new Uint32Array(128),r=new Uint32Array(128),g=new Uint32Array(128),b=new Uint32Array(128);
   const e=s.exposure,gain=s.gain||1,cap=s.capacity||1e3;
   const read=s.read||0,shot=s.shot||0,average=s.average||1,invSqrt=1/sqrt(average);
   const bits=s.bits?2**s.bits-1:0;
   const pattern=s.pattern||0,dark=s.dark||0;
   let clipped=0,under=0;
   const balance=s.balance||[1,1,1];
   for(let row=0,j=0;row<H;row++){
     const grad=(s.grad?2**(-s.grad*clamp((.69-row/H)*2.1)):1)*rowLight(s,row);
     for(let col=0;col<W;col++,j+=4){
       if(!image[j+3])continue;
       for(let c=0;c<3;c++){
         const i=j+c;
         let signal=image[i]*grad*e;
         if(moving)signal/=image[j+3];
         if(shot||read||dark||pattern){
           const intensity=cap*signal;
           const err=sqrt(max(0,intensity*shot+dark)+read*read);
           const random=samples[(i*717+row*11)&65535];
           const column=samples[(col*59+c*271)&65535];
           signal=(intensity+err*random*invSqrt+pattern*column)/cap;
         }
         if(s.fullWell)signal=min(signal,s.fullWell);
         signal*=gain*balance[c];
         if(bits)signal=round(clamp(signal)*bits)/bits;
         if(s.push)signal*=s.push;
         if(s.bracket)signal=bracket(signal,s.bracket,s.frame===5?floor(3*col/W):s.frame);
         out[i]=encode(signal);
       }
       out[j+3]=moving?255*image[j+3]:255;
       const Y=round(.2126*out[j]+.7152*out[j+1]+.0722*out[j+2]);
       h[Y>>1]++;r[out[j]>>1]++;g[out[j+1]>>1]++;b[out[j+2]>>1]++;
       const high=max(out[j],out[j+1],out[j+2]);
       if(high===255)clipped++;
       if(Y<=4)under++;
       if(s.zebra&&high>=s.threshold&&((row+col)%14)<7){
         out[j]=255;out[j+1]=210;out[j+2]=36;
       }
       if(s.patches&&(high>=s.threshold||Y<=255-s.threshold)){
         const h=high>=s.threshold;
         out[j]=h?255:37;out[j+1]=h?53:165;out[j+2]=h?84:251;
       }
     }
   }
   return {out,h,r,g,b,clipped:100*clipped/K,under:100*under/K};
 }
 // Deliberately coarse photosites make sampling choices visible at guide scale.
 // The returned image repeats each sample for display without interpolation.
 function sampleImage(pixels,w,h,pitch,mode){
   const out=new Float32Array(w*h*4),cols=ceil(w/pitch),rows=ceil(h/pitch);
   const p=(x,y)=>(min(h-1,y*pitch+floor(pitch/2))*w+min(w-1,x*pitch+floor(pitch/2)))*4;
   const channel=(x,y)=>(x&1)+(y&1);
   const value=[0,0,0];
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
     const a=x*pitch,b=y*pitch,X=min(w,a+pitch),Y=min(h,b+pitch);
     value.fill(0);
     if(mode==='bin'){
       for(let j=b;j<Y;j++)for(let i=a;i<X;i++){
         const id=(w*j+i)*4;
         for(let c=0;c<3;c++)value[c]+=pixels[id+c];
       }
       for(let c=0;c<3;c++)value[c]/=(X-a)*(Y-b);
     }else if(mode==='sample'){
       for(let c=0;c<3;c++)value[c]=pixels[p(x,y)+c];
     }else if(mode==='mosaic'){
       const c=channel(x,y);value[c]=pixels[p(x,y)+c];
     }else if(mode==='tile'){
       const x0=min(cols-2,x&~1),y0=min(rows-2,y&~1);
       const n=[0,0,0];
       for(let j=y0;j<y0+2;j++)for(let i=x0;i<x0+2;i++){
         const c=channel(i,j);value[c]+=pixels[p(i,j)+c];n[c]++;
       }
       for(let c=0;c<3;c++)value[c]/=n[c];
     }else{
       // Bilinear reconstruction of an RGGB tile, mirroring at the boundary.
       const r=(x,y,c)=>pixels[p(x<0?1:x>=cols?cols-2:x,y<0?1:y>=rows?rows-2:y)+c];
       for(let c=0;c<3;c++){
         if(c===channel(x,y))value[c]=r(x,y,c);
         else if(c===1)value[c]=(r(x-1,y,c)+r(x+1,y,c)+r(x,y-1,c)+r(x,y+1,c))*.25;
         else if(channel(x,y)===1)value[c]=channel(x-1,y)===c?(r(x-1,y,c)+r(x+1,y,c))*.5:(r(x,y-1,c)+r(x,y+1,c))*.5;
         else value[c]=(r(x-1,y-1,c)+r(x+1,y-1,c)+r(x-1,y+1,c)+r(x+1,y+1,c))*.25;
       }
     }
     for(let j=b;j<Y;j++)for(let i=a;i<X;i++){
       const id=(w*j+i)*4;
       out[id]=value[0];out[id+1]=value[1];out[id+2]=value[2];out[id+3]=1;
     }
   }
   return out;
 }
 function canvas(out){
   const c=document.createElement('canvas');c.width=W;c.height=H;
   c.getContext('2d').putImageData(new ImageData(out,W,H),0,0);
   return c;
 }
 const cachedFrame=tinyCache(3);
 function capture(s){
   const {background,rocket,back,ship,key}=layers(s);
   const fields=[s.k1,s.k2,s.margin,s.vignette,s.fringe,s.map,s.rho,s.grad,s.balance,s.exposure,s.gain,s.capacity,s.dark,s.pattern,s.read,s.shot,s.average,s.bits,s.fullWell,s.push,s.meter,s.targetGray,s.threshold,s.zebra,s.patches,s.motion,s.bracket,s.frame,s.speed,s.time,s.shake,s.pan,s.skew,s.flash,s.fraction,s.frequency,s.scan,s.sampleMode,s.pitch];
   const frameKey=key+'|'+JSON.stringify(fields);
   return cachedFrame(frameKey,()=>{
     let image=s.motion?background:merge(background,rocket),subject;
     if(s.motion){
       const {track,back,slant}=window.guide.photo.motion(s);
       image=sweep(background,back,0,'',0,true);
       subject=sweep(rocket,track,slant,s.flash,s.fraction||0,false);
     }
     if(s.meter!==undefined){
       const gain=meter(image,s.meter,s.targetGray||.18);
       s={...s,gain};
     }
     if(s.fringe||s.k1||s.k2||s.vignette||s.map!==undefined)image=warp(image,s);
     if(s.sampleMode)image=sampleImage(image,W,H,s.pitch,s.sampleMode);
     const img=sensor(image,s);
     const fg=s.motion?canvas(sensor(subject,s,true).out):null;
     return {stage:canvas(img.out),subject:fg,stats:img,gain:s.gain||1,cam:back.P};
   });
 }
 window.cameraLab={sampleImage,radialProjection,inverseProjection,blur,limits,bracket,rowLight,sweep,pyramid,soften,merge,meter,sensor,capture,warp,encode};
})();
