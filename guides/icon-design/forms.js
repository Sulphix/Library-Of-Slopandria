// Tidelark is an original fictional ferry service. One set of paths drives the
// drawing board, real-size samples, sampled pixels and standalone SVG exports.
(() => {
  'use strict';
  const ink='#143948', sea='#096764', red='#C24422', glow='#F1AD38',
        light='#F4F1E5', mint='#B7DDCE', navy='#102935', blue='#246692';
  const palette={ink,sea,red,glow,light,mint,navy,blue};
  const move=(x,y)=>[1,0,0,1,x,y];
  const format=x=>String(+x.toFixed(5));
  function concat([a,b,c,d,e,f],[u,v,w,x,y,z]){
    return [a*u+c*v,b*u+d*v,a*w+c*x,b*w+d*x,a*y+c*z+e,b*y+d*z+f];
  }
  function position(x,y,w,h,deg=0){
    const ang=deg*Math.PI/180, c=Math.cos(ang),s=Math.sin(ang);
    return [c*w,s*w,-s*h,c*h,x,y];
  }
  function rect(x,y,w,h,r=0){
    r=Math.max(0,Math.min(w/2,h/2,r));
    if(!r)return 'M'+x+' '+y+'h'+w+'v'+h+'h'+(-w)+'Z';
    const a='a'+r+' '+r+' 0 0 1 ';
    return 'M'+(x+r)+' '+y+'h'+(w-2*r)+a+r+' '+r+'v'+(h-2*r)+a+(-r)+' '+r+
      'h'+(2*r-w)+a+(-r)+' '+(-r)+'v'+(2*r-h)+a+r+' '+(-r)+'Z';
  }
  function circle(x,y,r,reverse=false){
    const a='a'+r+' '+r+' 0 1 '+(reverse?0:1)+' ';
    return 'M'+(x-r)+' '+y+a+(2*r)+' 0'+a+(-2*r)+' 0Z';
  }
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  class Artwork{
    constructor(w=24,h=w){
      this.w=w;this.h=h;this.paths=[];
    }
    fill(d,color=ink,options={}){
      this.paths.push({d,color,t:move(0,0),...options});return this;
    }
    line(d,weight=2,color=ink,options={}){
      return this.fill(d,color,{weight,cap:'round',join:'round',...options});
    }
    add(child,x=0,y=0,w=child.w,h=w*child.h/child.w,rotation=0){
      const center=position(x+w/2,y+h/2,w/child.w,h/child.h,rotation);
      const transform=concat(center,move(-child.w/2,-child.h/2));
      for(const path of child.paths)this.paths.push({...path,t:concat(transform,path.t)});
      return this;
    }
    draw(c,x,y,w,h=w*this.h/this.w,clip=true){
      c.save();
      if(clip){c.beginPath();c.rect(x,y,w,h);c.clip()}
      c.translate(x,y);c.scale(w/this.w,h/this.h);
      for(const p of this.paths){
        c.save();c.transform(...p.t);
        if(p.alpha!=null)c.globalAlpha*=p.alpha;
        const path=new Path2D(p.d);
        if(p.weight){
          c.strokeStyle=p.color;c.lineWidth=p.weight;c.lineCap=p.cap;c.lineJoin=p.join;
          c.miterLimit=p.limit??4;
          if(p.dash)c.setLineDash(p.dash);
          if(p.phase!=null)c.lineDashOffset=p.phase;
          c.stroke(path);
        }else{c.fillStyle=p.color;c.fill(path,p.rule||'nonzero')}
        c.restore();
      }
      c.restore();
    }
    svg(label){
      const elements=this.paths.map(p=>{
        const alpha=p.alpha!=null?' opacity="'+p.alpha+'"':'';
        const extra=alpha+(p.dash?' stroke-dasharray="'+p.dash.join(' ')+'" stroke-dashoffset="'+(p.phase||0)+'"':'');
        const hook=p.dark?' class="adaptive"':'';
        const paint=p.weight?
          'fill="none" stroke="'+p.color+'" stroke-width="'+p.weight+'" stroke-linecap="'+p.cap+'" stroke-linejoin="'+p.join+'" stroke-miterlimit="'+(p.limit??4)+'"':
          'fill="'+p.color+'" fill-rule="'+(p.rule||'nonzero')+'"';
        return '  <path d="'+p.d+'" transform="matrix('+p.t.map(format).join(' ')+')" '+paint+hook+extra+'/>';
      });
      const adaptive=this.paths.find(p=>p.dark);
      const style=adaptive?['  <style>@media (prefers-color-scheme: dark) { .adaptive { fill: '+adaptive.dark+' } }</style>']:[];
      return ['<svg xmlns="http://www.w3.org/2000/svg" width="'+this.w+'" height="'+this.h+'" viewBox="0 0 '+this.w+' '+this.h+'" role="img">',
        '  <title>'+esc(label)+'</title>',...style,...elements,'</svg>',''].join('\n');
    }
  }
  const art=(w,h)=>new Artwork(w,h);
  function raster(asset,size){
    const canvas=document.createElement('canvas');
    canvas.width=size;canvas.height=Math.round(size*asset.h/asset.w);
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    asset.draw(ctx,0,0,canvas.width,canvas.height);return canvas;
  }
  const curve='M3 9Q7 6.8 11 10L12 11L13 10Q17 6.8 21 9Q16 9 12 14Q8 9 3 9Z';
  const gull=(width=14,depth=4,y=9)=>{
    const a=12-width/2,b=12+width/2;
    return 'M'+a+' '+y+'Q'+(a+width*.29)+' '+(y-depth*.56)+' 12 '+(y+depth*.3)+
      'Q'+(b-width*.29)+' '+(y-depth*.56)+' '+b+' '+y+'Q'+(b-width*.3)+' '+(y+depth*.17)+
      ' 12 '+(y+depth)+'Q'+(a+width*.30)+' '+(y+depth*.17)+' '+a+' '+y+'Z';
  };
  // Each subpath is a distinct negative or positive shape. There is no
  // white fill under the wing so the same mark works over transparent art.
  function seal({sun=red,water=sea,bird=true,birdDepth=4.5,birdWidth=14,bands=2,breakSize=1,solid=false}={}){
    const a=art();
    const crown='M2 13A10 10 0 1 1 22 13Q18 11.6 12 13T2 13Z';
    const cut=bird?gull(birdWidth,birdDepth,7.6):'';
    a.fill(crown+cut,sun,{rule:'evenodd'});
    if(bands){
      const t=13+breakSize;
      const bottom=bands===1?'Q12 30 2.45 '+t:'L20.4 '+(t+2.7)+'Q17.1 '+(t+1.6)+' 12 '+(t+2.8)+'T3.6 '+(t+2.7);
      a.fill('M2.45 '+t+'Q6.6 '+(t+1.45)+' 12 '+t+'T21.55 '+t+bottom+'Z',water);
      if(bands===2){
        const y=t+2.7+breakSize;
        a.fill('M4.6 '+y+'Q8 '+(y+1.2)+' 12 '+y+'T19.4 '+y+'Q12 '+(44-y)+' 4.6 '+y+'Z',solid?water:ink);
      }
    }
    return a;
  }
  const paths={
    T:'M0 0H7M3.5 0V10', I:'M1.3 0V10',
    D:'M0 0V10H2.4C8.6 10 8.6 0 2.4 0Z',
    E:'M6 0H0V10H6M0 4.9H5', L:'M0 0V10H5.9',
    A:'M0 10L3.5 0L7 10M1.5 6.8H5.5',
    R:'M0 10V0H3.5C7.2 0 7.2 5.2 3.5 5.2H0M3.2 5.2L7 10',
    K:'M0 0V10M6.5 0L.1 5.7M2.8 3.4L7 10',
    F:'M0 10V0H6M0 4.8H5', Y:'M0 0L3.5 5L7 0M3.5 5V10',
    B:'M0 0H3.6C7.2 0 7.2 4.8 3.6 4.8H0H3.9C8 4.8 8 10 3.9 10H0Z',
    H:'M0 0V10M7 0V10M0 5H7', N:'M0 10V0L7 10V0',
    O:'M3.5 0C8.5 0 8.5 10 3.5 10C-1.5 10 -1.5 0 3.5 0Z',
    S:'M6.2 1Q5.25 -.05 3.4 0C-1.1 .2 -1.1 4.15 3.55 5C8 5.88 8 10 3.5 10Q1.5 10 .25 8.7',
    P:'M0 10V0H3.65C8 0 8 5.75 3.65 5.75H0',
    C:'M6.8 1.15C3.45 -1.65 0 .65 0 5S3.45 11.65 6.8 8.85',
    U:'M0 0V6.4C0 11.2 7 11.2 7 6.4V0',
    W:'M0 0L2.5 10L5 2L7.5 10L10 0'
  };
  function letters(name='TIDELARK',color=ink,tracking=3,weight=2){
    let x=1.5;
    const a=art(1,13);
    for(const ch of name){
      if(ch===' '){x+=5;continue}
      const glyph=art(7,10).line(paths[ch],weight,color,{join:'round',cap:'butt'});
      a.add(glyph,x,1.5,7);
      x+=({I:2.6,L:6,E:6,F:6,W:10}[ch]||7)+tracking;
    }
    a.w=x-tracking+1.5;
    return a;
  }
  function lockup(symbol=seal(),word=letters(),gap=5,type=0,scale=1){
    const h=10*scale,w=word.w*h/word.h;
    if(type===1)return art(w,24+gap+h).add(symbol,(w-24)/2,0,24).add(word,0,24+gap,w);
    if(type===2)return art(w+24+gap,24).add(symbol,w+gap,0,24).add(word,0,(24-h)/2,w);
    return art(w+24+gap,24).add(symbol,0,0,24).add(word,24+gap,(24-h)/2,w);
  }
  function icon(type,{width=1.8,color=ink,round=1.6,cap='round',join='round',detail=2}={}){
    const a=art(),stroke=d=>a.line(d,width,color,{cap,join}),fill=d=>a.fill(d,color);
    if(type==='bag'){
      stroke(rect(4,7,16,14,round)+'M8 7V5Q8 3 10 3H14Q16 3 16 5V7');
      if(detail)stroke('M8 11V17M16 11V17');
    }else if(type==='clock'){
      stroke(circle(12,12,9)+'M12 6V12L16 14');
    }else if(type==='ferry'){
      stroke('M12 18L4 15L2.7 11L12 8L21.3 11L20 15ZM6 10V5H18V10M12 8V17');
      if(detail)stroke('M3 20Q5.25 21.8 7.5 20T12 20T16.5 20T21 20M10 5V3H14V5');
    }else if(type==='pin'){
      stroke('M12 21C9 18 5 14 5 9A7 7 0 0 1 19 9C19 14 15 18 12 21Z');
      if(detail)stroke(circle(12,9,2.4));
    }else if(type==='ticket'){
      stroke('M3 5H21V9A3 3 0 0 0 21 15V19H3V15A3 3 0 0 0 3 9Z');
      if(detail)stroke('M14 5V7M14 11V13M14 17V19');
    }else if(type==='heart'){
      stroke('M12 20L4.1 12C-1 6.5 7 0 12 6.75C17 0 25 6.5 19.9 12Z');
    }else if(type==='bell'){
      stroke('M4 17H20L18 14V10A6 6 0 0 0 6 10V14ZM10 20Q12 22.5 14 20M12 2V4');
    }else if(type==='chart'){
      stroke('M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21');
    }else if(type==='buoy'){
      stroke(circle(12,12,9)+circle(12,12,4));
      for(let i=0;i<4;i++)a.add(art().line('M9.6 3.4L10.8 8.1M14.4 3.4L13.2 8.1',width*.85,color,{cap,join}),0,0,24,24,i*90);
    }else if(type==='box'){
      stroke('M3 7L12 3L21 7V17L12 21L3 17ZM3 7L12 11L21 7M12 11V21');
      if(detail)stroke('M8 5L17 9V12');
    }else if(type==='light'){
      stroke('M5 21H19M7 21L9 11H15L17 21M7 11H17M8 6H16L12 2ZM9 6V11M15 6V11');
      if(detail)stroke('M8.2 15H15.8');
      if(detail>1)stroke('M3 7L5 8M3 10L5 9M21 7L19 8M21 10L19 9');
    }else if(type==='sun'){
      stroke(circle(12,12,4.7));
      for(let i=0;i<8;i++)a.add(art().line('M12 2V4',width,color,{cap,join}),0,0,24,24,i*45);
    }else if(type==='search'){
      stroke(circle(10.3,10.3,6.6)+'M15 15L21 21');
    }else if(type==='wave'){
      stroke('M3 7Q5.25 5 7.5 7T12 7T16.5 7T21 7M3 12Q5.25 10 7.5 12T12 12T16.5 12T21 12M3 17Q5.25 15 7.5 17T12 17T16.5 17T21 17');
    }else if(type==='arrow')stroke('M3 12H21M14 5L21 12L14 19');
    else if(type==='check')stroke('M4 12L10 18L20 6');
    else if(type==='plus')stroke('M4 12H20M12 4V20');
    else if(type==='cross')stroke('M5 5L19 19M19 5L5 19');
    else if(type==='bird')fill(curve);
    else throw new Error('Unknown icon '+type);
    return a;
  }
  window.iconForms={...palette,art,rect,circle,raster,curve,gull,seal,letters,lockup,icon};
})();
