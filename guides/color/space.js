// All triples exposed to the sampler are normalized sRGB codes, unless marked
// as linear light, XYZ, Lab or OKLab. Preserve excursions until display.
(() => {
  'use strict';
  const {min,max,abs,round,sign,cbrt,sin,cos,hypot,atan2,PI}=Math;
  const clamp=x=>max(0,min(1,x)), wrap=h=>((h%360)+360)%360, rad=PI/180;
  const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
  const dist=(a,b)=>hypot(...a.map((x,i)=>x-b[i]));
  const decode=x=>abs(x)<=.04045 ? x/12.92 : sign(x)*((abs(x)+.055)/1.055)**2.4;
  const encode=x=>abs(x)<=.0031308 ? x*12.92 : sign(x)*(1.055*abs(x)**(1/2.4)-.055);
  const clip=rgb=>rgb.map(clamp), linear=rgb=>rgb.map(decode), display=v=>v.map(encode);
  const inside=v=>v.every(x=>x>=-1e-7&&x<=1.0000001);
  const luma=([r,g,b])=>.2126*r+.7152*g+.0722*b;
  const gray=y=>[y,y,y], lum=c=>luma(linear(c));
  const hex=v=>'#'+v.map(x=>round(255*clamp(x)).toString(16).padStart(2,'0')).join('').toUpperCase();
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const mul=(m,v)=>[dot(m[0],v),dot(m[1],v),dot(m[2],v)];
  const transpose=m=>m[0].map((_,i)=>m.map(row=>row[i]));
  const product=(a,b)=>transpose(transpose(b).map(column=>mul(a,column)));
  function inverse([a,b,c]){
    const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
    const reciprocal=1/dot(a,cross(b,c));
    return transpose([cross(b,c),cross(c,a),cross(a,b)]).map(row=>row.map(x=>x*reciprocal));
  }
  // Recover XYZ columns from xy chromaticities by solving for the given white.
  const xyz=([x,y])=>[x/y,1,(1-x-y)/y];
  const d65=xyz([.3127,.329]),d50=xyz([.3457,.3585]);
  function primaries(p,white=d65) {
    const m=transpose(p.map(xyz)), scale=mul(inverse(m),white);
    return m.map(row=>row.map((x,i)=>x*scale[i]));
  }
  const srgb=primaries([[.64,.33],[.30,.60],[.15,.06]]);
  const p3=primaries([[.68,.32],[.265,.69],[.15,.06]]);
  const rec=primaries([[.708,.292],[.17,.797],[.131,.046]]);
  const toRGB=inverse(srgb);
  const bradford=[[.8951,.2664,-.1614],[-.7502,1.7135,.0367],[.0389,-.0685,1.0296]];
  function adapt(from,to) {
    const a=mul(bradford,from),b=mul(bradford,to);
    return product(inverse(bradford),bradford.map((row,i)=>row.map(c=>c*b[i]/a[i])));
  }
  const rgbD50=product(adapt(d65,d50),srgb),fromD50=inverse(rgbD50);
  function lab(rgb) {
    const [x,y,z]=mul(rgbD50,linear(rgb)).map((v,i)=>{
      const t=v/d50[i];
      return t>(6/29)**3?cbrt(t):t*841/108+4/29;
    });
    return [116*y-16,500*(x-y),200*(y-z)];
  }
  function unlab([l,a,b]) {
    const y=(l+16)/116;
    return display(mul(fromD50,[y+a/500,y,y-b/200].map((v,i)=>d50[i]*(v>6/29?v**3:(v-4/29)*108/841))));
  }
  // Björn Ottosson's 2021 updated forward transform, with its numeric inverse.
  const lms=[[.4122214708,.5363325363,.0514459929],
             [.2119034982,.6806995451,.1073969566],
             [.0883024619,.2817188376,.6299787005]];
  const opponent=[[.2104542553,.793617785,-.0040720468],
                  [1.9779984951,-2.428592205,.4505937099],
                  [.0259040371,.7827717662,-.808675766]];
  const ilms=inverse(lms), iop=inverse(opponent);
  const ok=rgb=>mul(opponent,mul(lms,linear(rgb)).map(cbrt));
  const unok=v=>display(mul(ilms,mul(iop,v).map(x=>x*x*x)));
  const polar=([l,a,b])=>[l,hypot(a,b),wrap(atan2(b,a)/rad)];
  const cart=([l,c,h])=>[l,c*cos(h*rad),c*sin(h*rad)];
  const lch=rgb=>polar(ok(rgb)),unlch=v=>unok(cart(v));
  // Three illustrative projection paths. The endpoint must be inside sRGB.
  function fit(v,anchor=v[0]) {
    const target=unlch(v);
    // Use strict bounds in the search to avoid a hue shift from clipping the last step.
    const fits=rgb=>rgb.every(x=>x>=0&&x<=1);
    if(fits(target))return target;
    let a=0,b=1;
    for(let i=0;i<17;i++){
      const t=(a+b)/2;
      if(fits(unlch([lerp(anchor,v[0],t),t*v[1],v[2]])))a=t;
      else b=t;
    }
    return clip(unlch([lerp(anchor,v[0],a),a*v[1],v[2]]));
  }
  function arc(a,b,direction) {
    const delta=wrap(b-a);
    if(direction==='up')return delta;
    if(direction==='down')return delta===0?0:delta-360;
    if(delta===180)return b-a;
    if(direction==='long')return delta===0?360:delta>180?delta:delta-360;
    return delta>180?delta-360:delta;
  }
  // Hexagonal hue coordinates share the same six corners.
  const wheel=h=>[0,4,2].map(n=>clamp(abs((wrap(h)/60+n)%6-3)-1));
  const hsl=(h,s,l)=>wheel(h).map(x=>l+(2*x-1)*s*min(l,1-l));
  const hsv=(h,s,v)=>wheel(h).map(x=>v*(1-s+s*x));
  const hwb=(h,w,b)=>w+b>=1?gray(w/(w+b)):wheel(h).map(x=>w+(1-w-b)*x);
  function toHsv([r,g,b]){
    const v=max(r,g,b),c=v-min(r,g,b);
    const sector=c===0?0:v===r?(g-b)/c:v===g?(b-r)/c+2:(r-g)/c+4;
    return [wrap(60*sector),v?c/v:0,v];
  }
  const coordinates=[
    [c=>c,c=>c],[linear,display],[lab,unlab],[ok,unok]
  ];
  function interpolate(a,b,mode) {
    const [forward,back]=coordinates[mode],lo=forward(a),hi=forward(b);
    return t=>back(mix(lo,hi,t));
  }
  const toYcc=rgb=>{
    const y=luma(rgb);
    return [y,(rgb[2]-y)/1.8556,(rgb[0]-y)/1.5748];
  };
  const fromYcc=([y,u,v])=>{
    const r=y+v*1.5748,b=y+u*1.8556;
    return [r,(y-.2126*r-.0722*b)/.7152,b];
  };
  window.spectrum={clamp,round,wrap,rad,lerp,mix,dist,decode,encode,clip,linear,display,inside,luma,gray,lum,hex,
    dot,mul,product,inverse,xyz,d65,d50,srgb,p3,rec,toRGB,adapt,lab,unlab,ok,unok,polar,cart,lch,unlch,fit,arc,
    wheel,hsl,hsv,hwb,toHsv,interpolate,toYcc,fromYcc};
})();
