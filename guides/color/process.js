// More detailed studies work on the same display-referred image. All masks,
// keying weights and interpolation errors are computed from the current input.
(() => {
  'use strict';
  const s=window.spectrum;
  const {abs,sqrt,sin,cos,min,max,round,floor,exp,log1p,expm1}=Math;
  const {ops,luma,lerp,mix,gray,mul,product,adapt,linear,display,clip,clamp,srgb,toRGB,
    d65,d50,stop,band,feather,excess,angle,hsv,toHsv,W,H}=s;
  Object.assign(s.sources,{
    dither:['GIMP · Quantization and dither choices','https://docs.gimp.org/3.0/en/gimp-filter-dither.html'],
    mixer:['GIMP · Mixing input channels','https://docs.gimp.org/3.0/en_GB/gimp-filter-channel-mixer.html'],
    adapt:['ICC · Bradford adaptation between D65 and D50','https://www.color.org/chadtag/'],
    calibration:['darktable · White balance and chromatic adaptation','https://docs.darktable.org/usermanual/development/en/module-reference/processing-modules/color-calibration/'],
    shaper:['Academy Color Encoding System · Look transforms and shaper tables','https://docs.acescentral.com/system-components/look-transforms/specification/']
  });
  const rgbSat=(c,f)=>{
    const y=luma(c);
    return c.map(x=>y+(x-y)*f);
  };
  ops.strength=(mode,a,width)=>{
    const amt=a/100,middle=width/100;
    const mask=[x=>1,x=>1-feather((x-.1)/.85),x=>band(x-.5,.10,.39),x=>feather((x-.1)/.85)][mode];
    return {chart:mode===0?'parade':'key',line:mask,label:mode===2?'Darks → lights':mode===0?'CDL saturation':'Neutral → vivid',
      pixel:c=>{
        const signal=mode===2?luma(c):toHsv(c)[1];
        const weight=mode===0?1:mask(signal);
        return rgbSat(c,(1+weight*amt)*middle);
      },note:excess};
  };
  ops.mixers=(mode,influence,output)=>{
    const t=influence/100;
    return {chart:'parade',label:'Change one output channel',pixel:c=>{
      const v=c.slice();
      const neighbor=c[(output+1)%3];
      v[output]=[lerp(c[output],neighbor,t),c[output]+t*neighbor,c[output]-t*neighbor][mode];
      return v;
    },note:excess};
  };
  ops.whites=(m,amount)=>{
    const white=mix(d65,d50,amount/100);
    const rgb=mul(toRGB,white);
    const matrix=product(toRGB,product(adapt(d65,white),srgb));
    const op=[
      c=>c.map((x,i)=>x*rgb[i]),
      c=>mul(matrix,c),
      c=>mul(toRGB,mul(srgb,c).map((x,i)=>x*white[i]/d65[i]))
    ][m];
    return {chart:'parade',label:'D65 → warmer reference white',note:excess,pixel:c=>display(op(linear(c)))};
  };
  ops.window=(m,X,Y,size,soft,matte)=>{
    const radius=size/100,s=max(.00001,soft/100);
    const weight=(x,y)=>{
      const dx=x/W-X/100,dy=y/H-Y/100;
      if(m===0)return band(sqrt(dx*dx+.5625*dy*dy),radius,s);
      if(m===1)return band(max(abs(dx),abs(dy)*.75),radius,s);
      const f=band(sqrt(dx*dx+.5625*dy*dy),radius,s);
      return 1-f;
    };
    return {chart:'key',label:'Mask through center row',line:t=>weight(t*W,Y*H/100),
      pixel:(c,x,y)=>{const a=weight(x,y);return matte?gray(a):mix(c,gray(luma(c)),a)}};
  };
  ops.combine=(m,hue,size,matte)=>{
    const f=h=>band(angle(h,hue),10,16);
    return {chart:'key',line:t=>f(t*360),label:'Hue key · 0° to 360°',pixel:(c,x,y)=>{
      const [h,sat]=toHsv(c);
      const a=f(h)*feather(9*sat);
      const b=band(Math.hypot(x/W-.39,(y/H-.61)*.75),size/100,.025);
      const weight=[a*b,max(a,b),a*(1-b)][m];
      return matte?gray(weight):mix(c,gray(luma(c)),weight);
    }};
  };
  ops.order=(m,rotation,change)=>{
    const shift=c=>{
      const [h,sat,v]=toHsv(c);
      return hsv(h+rotation*band(angle(h,34),13,14)*feather(sat*12),sat,v);
    };
    const f=c=>band(angle(toHsv(c)[0],34),13,14)*feather(toHsv(c)[1]*12);
    const grade=(v,w)=>v.map(x=>stop(x,change*w));
    return {chart:'parade',label:'Orange key · rotation and gain',note:excess,pixel:c=>{
      const moved=shift(c);
      if(m===0)return grade(moved,f(moved));
      if(m===1)return shift(grade(c,f(c)));
      return grade(moved,f(c));
    }};
  };
  ops.quant=(m,bits)=>{
    const levels=2**bits-1;
    const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const noise=i=>{
      let n=Math.imul(i+17,0x21f0aaad);
      n=Math.imul(n^(n>>>16),0x735a2d97);
      return ((n^(n>>>15))>>>0)/4294967296;
    };
    return {chart:'hist',label:(levels+1)+' possible levels per channel',pixel:(c,x,y,i)=>{
      const v=m===0?.5:m===1?noise(i):(bayer[(x%4)+4*(y%4)]+.5)/16;
      return c.map(channel=>floor(channel*levels+v)/levels);
    }};
  };
  ops.storage=(m,exposure)=>{
    const fn=x=>{
      const value=stop(x,exposure);
      if(m===0)return value;
      if(m===1)return (16+219*value)/255;
      return (255*value-16)/219;
    };
    return {...s.curve(fn,'Eight-bit RGB range handoff','hist'),note:d=>'Dark '+d.black+' · bright '+d.white};
  };

  // A synthetic transform with cross-channel dependence. The first mode is a
  // deliberate precision floor. The two real interpolators share lattice nodes.
  function look([r,g,b]){
    return [.8*r+.2*r*g+.16*b*(1-r),sqrt(g)*.88+.12*r*b,.69*b+.22*(1-r)*b+.09*g**3];
  }
  function cube(n,mode,fn=look){
    const steps=n-1,table=[];
    for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){
      table.push(fn([r/steps,g/steps,b/steps]));
    }
    const strides=[1,n,n*n];
    return rgb=>{
      const v=rgb.map(t=>clamp(t)*steps);
      if(mode===0)return table[round(v[0])+n*(round(v[1])+n*round(v[2]))];
      const i=v.map(t=>min(steps-1,floor(t)));
      const base=i[0]+n*(i[1]+n*i[2]);
      const f=v.map((t,j)=>t-i[j]);
      if(mode===1){
        const edge=j=>mix(table[base+j],table[base+j+1],f[0]);
        return mix(mix(edge(0),edge(n),f[1]),mix(edge(n*n),edge(n*n+n),f[1]),f[2]);
      }
      const [a,b,c]=[0,1,2].sort((j,k)=>f[k]-f[j]);
      const u=table[base],p=table[base+strides[a]],q=table[base+strides[a]+strides[b]],r=table[base+1+n+n*n];
      return u.map((x,j)=>x+(p[j]-x)*f[a]+(q[j]-p[j])*f[b]+(r[j]-q[j])*f[c]);
    };
  }
  s.cube=cube;
  s.look=look;
  ops.lattice=(m,grid,show)=>{
    const fn=cube(grid,m);
    return {chart:'parade',label:grid+'³ grid · '+(show?'absolute error ×24':'graded'),pixel:c=>{
      const v=fn(c);
      if(!show)return v;
      const ref=look(c);
      return v.map((x,i)=>abs(x-ref[i])*24);
    }};
  };
  // Compare errors over a continuous signal separately from image data.
  s.shaper=(mode,x)=>[x,sqrt(x),log1p(63*x)/Math.log(64)][mode];
  s.unshape=(mode,y)=>[y,y*y,expm1(y*Math.log(64))/63][mode];
  s.approx=(mode,count,x)=>{
    const t=s.shaper(mode,x)*(count-1),lo=min(count-2,floor(t));
    const value=i=>s.encode(s.unshape(mode,i/(count-1)));
    return lerp(value(lo),value(lo+1),t-lo);
  };
  s.views.shaper=(k,item,[mode,n,p])=>{
    k.head(item.title,n+' samples · linear light in');
    const exact=s.encode,fn=x=>s.approx(mode,n,x);
    const X=x=>28+x*662,Y=y=>340-260*y;
    for(let i=0;i<=4;i++){
      k.line([[28,Y(i/4)],[690,Y(i/4)]],'#bdc9bc');
      k.line([[X(i/4),80],[X(i/4),340]],'#bdc9bc');
    }
    for(const [f,color,w] of [[exact,'#0e756f',4],[fn,'#c15029',2.4]]){
      k.line(Array.from({length:321},(_,i)=>[X(i/320),Y(f(i/320))]),color,w);
    }
    for(let i=0;i<n;i++){
      const x=s.unshape(mode,i/(n-1));
      k.oval(X(x),Y(exact(x)),5,5,k.rust,'white');
    }
    const probe=p/1000;
    k.line([[X(probe),340],[X(probe),77]],k.ink,1.4);
    k.word('●  Sampled',28,380,16,k.rust,660);
    k.word('━  Exact sRGB',156,380,16,k.teal,660);
    k.word('Linear input · '+probe.toFixed(3),691,380,16,k.ink,600,'right');
    return ['Predicted '+fn(probe).toFixed(4)+' · target '+exact(probe).toFixed(4),
      'Code error '+(255*(fn(probe)-exact(probe))).toFixed(2)];
  };
})();
