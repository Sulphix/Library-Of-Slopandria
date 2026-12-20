// Floating-point linear-light RGBA in interleaved, associated form. A field
// is a single channel. Explicitly marked demonstrations break the convention.
(() => {
  'use strict';
  const w=456,h=304,n=w*h;
  const {min,max,abs,round,floor,ceil,sin,cos,sqrt,exp,PI}=Math;
  const rgba=()=>new Float32Array(4*n),plane=()=>new Float32Array(n);
  const clip=(v,l=0,r=1)=>max(l,min(r,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,v){
    if(a===b)return +(v>=a);
    const x=clip((v-a)/(b-a));
    return x*x*(3-2*x);
  }
  function noise(x,y,seed=1){
    let h=Math.imul(x,91648253)^Math.imul(y,3476873)^Math.imul(seed,69069);
    h=Math.imul(h^h>>>15,0x27d4eb2d);
    return ((h^h>>>13)>>>0)/4294967296;
  }
  const dec=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
  const enc=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
  function decode(bytes){
    const p=rgba(),lut=Array.from({length:256},(_,i)=>dec(i/255));
    for(let i=0;i<bytes.length;i+=4){
      const a=p[i+3]=bytes[i+3]/255;
      p[i]=lut[bytes[i]]*a;p[i+1]=lut[bytes[i+1]]*a;p[i+2]=lut[bytes[i+2]]*a;
    }
    return p;
  }
  function field(fn){
    const out=plane();
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++)out[k]=fn(x,y,k);
    return out;
  }
  function alpha(p){
    const out=plane();
    for(let k=0;k<n;k++)out[k]=p[k*4+3];
    return out;
  }
  function luminance(p){
    const out=plane();
    for(let i=0;i<p.length;i+=4)out[i>>2]=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];
    return out;
  }
  function solid(r,g,b,a=1){
    const out=rgba();
    for(let i=0;i<out.length;i+=4){
      out[i]=r*a;out[i+1]=g*a;out[i+2]=b*a;out[i+3]=a;
    }
    return out;
  }
  function colorize(m,r=1,g=1,b=1){
    const out=rgba();
    for(let i=0;i<out.length;i+=4){
      const a=m[i>>2];
      out[i]=r*a;out[i+1]=g*a;out[i+2]=b*a;out[i+3]=a;
    }
    return out;
  }
  function scale(src,m){
    const out=rgba();
    for(let i=0;i<out.length;i+=4){
      const f=typeof m==='number'?m:m[i>>2];
      out[i]=src[i]*f;out[i+1]=src[i+1]*f;out[i+2]=src[i+2]*f;out[i+3]=src[i+3]*f;
    }
    return out;
  }
  function blend(a,b,t){
    const out=new Float32Array(a.length);
    if(typeof t==='number'){
      for(let i=0;i<out.length;i++)out[i]=mix(a[i],b[i],t);
    }else{
      const channels=a.length===n?1:4;
      for(let i=0;i<out.length;i++)out[i]=mix(a[i],b[i],t[floor(i/channels)]);
    }
    return out;
  }
  // Factors from W3C Compositing and Blending Level 1, section 9. Values
  // above one from plus are clamped for this bounded display exercise.
  const factors={
    over:(a,b)=>[1,1-a],under:(a,b)=>[1-b,1],
    in:(a,b)=>[b,0],out:(a,b)=>[1-b,0],mask:(a,b)=>[0,a],stencil:(a,b)=>[0,1-a],
    atop:(a,b)=>[b,1-a],behind:(a,b)=>[1-b,a],xor:(a,b)=>[1-b,1-a],plus:()=>[1,1]
  };
  function compose(source,dest,op='over'){
    const out=rgba(),fn=factors[op];
    for(let i=0;i<out.length;i+=4){
      const [sa,da]=fn(source[i+3],dest[i+3]);
      for(let j=i;j<i+4;j++)out[j]=min(1,sa*source[j]+da*dest[j]);
    }
    return out;
  }
  function over(src,dst){
    const out=rgba();
    for(let i=0;i<out.length;i+=4){
      const b=1-src[i+3];
      out[i]=src[i]+dst[i]*b;out[i+1]=src[i+1]+dst[i+1]*b;
      out[i+2]=src[i+2]+dst[i+2]*b;out[i+3]=src[i+3]+dst[i+3]*b;
    }
    return out;
  }
  function move(src,dx,dy=0){
    dx=round(dx);dy=round(dy);
    const out=new Float32Array(src.length),ch=src.length/n;
    const x0=max(0,-dx),x1=min(w,w-dx);
    if(x1<=x0)return out;
    for(let y=max(0,-dy);y<min(h,h-dy);y++){
      out.set(src.subarray((y*w+x0)*ch,(y*w+x1)*ch),((y+dy)*w+x0+dx)*ch);
    }
    return out;
  }
  // A repeated-edge separable box takes a constant number of operations per
  // pixel. Unlike a Gaussian, it assigns every sample in the window equal weight.
  function box(src,r,vertical=true){
    if(!r)return src;
    const ch=src.length/n,t=new Float32Array(src.length),d=2*r+1;
    const walk=(a,b,jump,lines,cols,stride)=>{
      for(let l=0;l<lines;l++)for(let c=0;c<ch;c++){
        const start=l*stride+c;
        let v=a[start]*(r+1);
        for(let i=1;i<=r;i++)v+=a[start+i*jump];
        for(let x=0;x<cols;x++){
          b[start+x*jump]=v/d;
          v+=a[start+min(cols-1,x+r+1)*jump]-a[start+max(0,x-r)*jump];
        }
      }
    };
    walk(src,t,ch,h,w,w*ch);
    if(!vertical)return t;
    const out=new Float32Array(src.length);
    walk(t,out,w*ch,w,h,ch);
    return out;
  }
  function convolve(src,kernel,vertical=true){
    const ch=src.length/n,r=(kernel.length-1)/2;
    const pass=(a,jump,lines,cols,stride)=>{
      const b=new Float32Array(a.length);
      for(let l=0;l<lines;l++)for(let c=0;c<ch;c++){
        const start=l*stride+c;
        for(let x=0;x<cols;x++){
          let v=0;
          for(let j=-r;j<=r;j++)v+=a[start+clip(x+j,0,cols-1)*jump]*kernel[j+r];
          b[start+x*jump]=v;
        }
      }
      return b;
    };
    const t=pass(src,ch,h,w,w*ch);
    return vertical?pass(t,w*ch,w,h,ch):t;
  }
  function gaussian(src,r){
    if(!r)return src;
    const weights=Array.from({length:2*r+1},(_,i)=>exp(-2*((i-r)/r)**2));
    const total=weights.reduce((a,b)=>a+b);
    return convolve(src,weights.map(v=>v/total));
  }
  function rank(m,r,high){
    const pass=(a,jump,lines,cols,stride)=>{
      const b=plane();
      for(let l=0;l<lines;l++){
        const start=l*stride;
        for(let x=0;x<cols;x++){
          let v=a[start+x*jump];
          for(let j=max(0,x-r);j<=min(cols-1,x+r);j++){
            const t=a[start+j*jump];
            if(high?t>v:t<v)v=t;
          }
          b[start+x*jump]=v;
        }
      }
      return b;
    };
    return pass(pass(m,1,h,w,w),w,w,h,1);
  }
  function median(m,r){
    // True 2D median from square windows. The scenes use small radii.
    const out=plane(),d=2*r+1,k=d*d,vals=new Float32Array(k);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let i=0,lo=1,hi=0;
      for(let j=-r;j<=r;j++){
        const row=clip(y+j,0,h-1)*w;
        for(let l=-r;l<=r;l++){
          const v=m[row+clip(x+l,0,w-1)];
          vals[i++]=v;lo=min(lo,v);hi=max(hi,v);
        }
      }
      out[y*w+x]=lo===hi?lo:vals.sort()[k>>1];
    }
    return out;
  }
  // The reader specifies a destination pixel. A warp finds its source center.
  function bilinear(src,x,y,out,i){
    if(x<0||x>w-1||y<0||y>h-1)return;
    const X=floor(x),Y=floor(y),j=(X+w*Y)*4,k=j+(X<w-1?4:0),d=Y<h-1?4*w:0;
    for(let l=0;l<4;l++){
      out[i+l]=mix(mix(src[j+l],src[k+l],x-X),mix(src[j+d+l],src[k+d+l],x-X),y-Y);
    }
  }
  function warp(src,map,nearest=false){
    const out=rgba(),point=[0,0];
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      map(x,y,point);
      const u=point[0],v=point[1];
      if(nearest){
        const X=round(u),Y=round(v);
        if(X<0||Y<0||X>=w||Y>=h)continue;
        const j=4*(X+Y*w);
        for(let c=0;c<4;c++)out[i+c]=src[j+c];
      }else bilinear(src,u,v,out,i);
    }
    return out;
  }
  function transform(src,offsetX=0,offsetY=0,degrees=0,zoom=1,ax=226,ay=137){
    const a=degrees*PI/180,c=cos(a)/zoom,s=sin(a)/zoom;
    return warp(src,(x,y,p)=>{
      const dx=x-ax-offsetX,dy=y-ay-offsetY;
      p[0]=ax+c*dx+s*dy;p[1]=ay+c*dy-s*dx;
    });
  }
  // A clipped pixel is an explicit choice in this sRGB exercise.
  let table;
  function encode(frame){
    table??=Uint8ClampedArray.from({length:65536},(_,i)=>255*enc(i/65535));
    const out=new Uint8ClampedArray(n*4);
    if(frame.length===n){
      // Data masks are shown as direct channel values. Mid-gray is 0.5.
      for(let i=0;i<out.length;i+=4){
        out[i]=out[i+1]=out[i+2]=255*frame[i>>2];out[i+3]=255;
      }
    }else for(let i=0;i<out.length;i+=4){
      const a=clip(frame[i+3]),j=a>0?65535/a:0;
      out[i]=table[round(clip(frame[i]*j,0,65535))];
      out[i+1]=table[round(clip(frame[i+1]*j,0,65535))];
      out[i+2]=table[round(clip(frame[i+2]*j,0,65535))];out[i+3]=255*a;
    }
    return out;
  }
  const circle=(cx,cy,r,f=1)=>field((x,y)=>smooth(r+f/2,r-f/2,sqrt((x-cx)**2+(y-cy)**2)));
  let plates;
  function sources(){
    if(!plates){
      const a=window.compositeArt,sky=decode(a.paint(a.fjord)),ship=decode(a.paint(a.balloon)),sign=decode(a.paint(a.rescueSign));
      const matte=alpha(ship);
      const checker=(()=>{const t=rgba();for(let i=0;i<n;i++){
        const v=((floor(i%w/14)+floor(i/w/14))%2)?.28:.5;
        t[4*i]=v*.87;t[4*i+1]=v*.96;t[4*i+2]=v;t[4*i+3]=1;
      }return t})();
      const scene=over(ship,sky),soft=gaussian(ship,7);
      plates={sky,ship,matte,sign,checker,scene,soft};
    }
    return plates;
  }
  window.comp={w,h,n,rgba,plane,clip,mix,smooth,noise,dec,enc,decode,encode,field,alpha,luminance,solid,colorize,scale,blend,
    factors,compose,over,move,box,convolve,gaussian,rank,median,bilinear,warp,transform,circle,sources};
})();
