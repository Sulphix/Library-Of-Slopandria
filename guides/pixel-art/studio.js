// Each lesson produces a real, small raster. The teaching frame, grid,
// magnifier and readouts are separate from the cells in a source PNG.
(() => {
  'use strict';
  window.atlas({
    title:'Pixel art & sprites',animated:true,chapters:[],
    description:'Build a seaside world one pixel at a time. Inspect the cells, compare them at a small size or save the source pixels as a PNG.',
    scope:'All sprites and maps here are original. Pixel counts refer to the unscaled artwork. Browser zoom and screen density affect its displayed size. Palette, timer and hardware examples isolate individual rules and are not emulators. Numerical settings are starting points for these scenes.',
    paint:render,setup
  });
  const g=window.guide;
  const {min,max,round,floor,abs,ceil}=Math;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  const wrap=(x,n)=>(x%n+n)%n;
  const channels=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
  const hex=(r,g,b)=>'#'+[r,g,b].map(n=>clamp(round(n),0,255).toString(16).padStart(2,'0')).join('');
  const mix=(a,b,t)=>{const q=channels(b);return hex(...channels(a).map((v,i)=>v+(q[i]-v)*t))};
  // Salt keeps deterministic texture coordinates stable when a control changes.
  function noise(x,y,salt=0){
    let n=Math.imul(x,73751)^Math.imul(y,88747)^Math.imul(salt,103001);
    n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const four=[[0,-1],[1,0],[0,1],[-1,0]],eight=four.concat([[1,-1],[1,1],[-1,1],[-1,-1]]);
  function points(ax,ay,bx,by){
    if(![ax,ay,bx,by].every(Number.isFinite))throw Error('Pixel coordinates must be finite.');
    let x=round(ax),y=round(ay);
    const X=round(bx),Y=round(by),dx=abs(X-x),sx=x<X?1:-1,dy=-abs(Y-y),sy=y<Y?1:-1,out=[];
    let err=dx+dy;
    for(;;){
      out.push([x,y]);if(x===X&&y===Y)return out;
      const twice=2*err;
      if(twice>=dy){err+=dy;x+=sx}
      if(twice<=dx){err+=dx;y+=sy}
    }
  }
  class Raster{
    constructor(w,h,c=null){
      this.w=w;this.h=h;this.data=Array(w*h).fill(c);
    }
    get(x,y){return x>=0&&x<this.w&&y>=0&&y<this.h?this.data[x+this.w*y]:null}
    put(x,y,c){
      x=round(x);y=round(y);
      if(x>=0&&y>=0&&x<this.w&&y<this.h)this.data[x+this.w*y]=c;
      return this;
    }
    box(x,y,w,h,c){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.put(x+i,y+j,c);
      return this;
    }
    oval(x,y,rx,ry,c){
      for(let j=ceil(y-ry);j<=y+ry;j++)for(let i=ceil(x-rx);i<=x+rx;i++)
        if(((i-x)/rx)**2+((j-y)/ry)**2<=1)this.put(i,j,c);
      return this;
    }
    line(x,y,X,Y,c){for(const [i,j] of points(x,y,X,Y))this.put(i,j,c);return this}
    each(fn){
      for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)fn(x,y,this.get(x,y));
      return this;
    }
    map(fn){const out=new Raster(this.w,this.h);this.each((x,y,c)=>out.put(x,y,fn(x,y,c)));return out}
    clone(){const p=new Raster(this.w,this.h);p.data=this.data.slice();return p}
    crop(x,y,w,h){return new Raster(w,h).map((i,j)=>this.get(x+i,y+j))}
    flip(horizontal=true,vertical=false){return this.map((x,y)=>this.get(horizontal?this.w-x-1:x,vertical?this.h-y-1:y))}
    paste(p,x=0,y=0){p.each((i,j,c)=>{if(c)this.put(x+i,y+j,c)});return this}
    colors(){return [...new Set(this.data.filter(Boolean))]}
    border(color,neighbors=four){
      return this.map((x,y,c)=>c||(neighbors.some(([i,j])=>this.get(x+i,y+j))?color:null));
    }
    bounds(){
      let x=this.w,y=this.h,r=-1,b=-1;
      this.each((i,j,c)=>{if(c){x=min(x,i);y=min(y,j);r=max(r,i);b=max(b,j)}});
      return r<0?null:{x,y,w:r-x+1,h:b-y+1};
    }
    // Merge runs so even dense landscape studies can be scrubbed on modest hardware.
    draw(ctx,x,y,s=1){
      for(let j=0;j<this.h;j++){
        for(let i=0;i<this.w;){
          const c=this.get(i,j);let end=i+1;
          while(end<this.w&&this.get(end,j)===c)end++;
          if(c){ctx.fillStyle=c;ctx.fillRect(x+s*i,y+s*j,s*(end-i),s)}
          i=end;
        }
      }
    }
  }
  const pal={
    ink:'#20263e',slate:'#434565',surf:'#6fc5b2',foam:'#c7f1cf',water:'#378e99',deep:'#295671',
    rust:'#ac3d47',coral:'#eb6745',gold:'#ffb345',sun:'#ffda7c',cream:'#fff2cc',sand:'#e6ab74',
    night:'#383956',blue:'#4677a4',cloud:'#ffe9ca',lilac:'#b7abdb',pink:'#ec9490',sky:'#87d7cc',
    moss:'#39776b',lime:'#a2cc78',plum:'#7f3b54'
  };
  const sets=new WeakMap();
  function study({build,clock,...spec}){
    const lessons=g.series(spec);
    for(const lesson of lessons){
      lesson.build=build;
      lesson.clock=clock;
    }
    return lessons;
  }
  g.motion=item=>!!item.clock;
  g.timeline=(item,v)=>{
    if(!item.clock)return;
    const ticks=item.clock(v);
    return {length:ticks/24,step:1/24,label:n=>'Tick '+n+' · '+(n/24).toFixed(2)+' s'};
  };
  function checker(k,x,y,w,h,back){
    if(back){k.box(x,y,w,h,back);return}
    k.box(x,y,w,h,'#d7e3dd');
    for(let j=0;j<h;j+=12)for(let i=(j/12%2)*12;i<w;i+=24)k.box(x+i,y+j,min(12,w-i),min(12,h-j),'#eef3e9');
  }
  function swatches(k,arr,x,y,w,h){
    const {box}=k,dx=floor(w/arr.length);
    arr.forEach((c,i)=>box(x+i*dx,y,dx,h,c));
  }
  function render(k,item,v,time,state){
    const {c,word,head,foot,box,ink,teal}=k;
    const tick=item.clock?floor(time*24+.00001)%item.clock(v):0;
    const view=sets.get(state);
    const key=[item.id,tick,...v].join(':');
    if(view.key!==key){
      view.scene=item.build(...v,tick);view.key=key;
      view.selection=[state.item.id,...v].join(':');
    }
    const scene=view.scene,im=scene.image;
    const {side,back,wide=false,detail,measure,tip}=scene;
    head(item.title,scene.tag||'Source pixels');
    const w=wide?672:418,h=328;
    const s=floor(min((w-6)/im.w,(h-6)/im.h));
    const x=round(24+(w-im.w*s)/2),y=round(60+(h-im.h*s)/2);
    box(22,58,w+4,h+4,'#acc4b8',8);
    c.save();box(24,60,w,h,'#e1e9e1',6);c.clip();checker(k,24,60,w,h,back);
    im.draw(c,x,y,s);
    if(view.grid){
      const step=s>=4?1:4;
      c.beginPath();
      for(let i=0;i<=im.w;i+=step){c.moveTo(x+s*i,y);c.lineTo(x+s*i,y+s*im.h)}
      for(let j=0;j<=im.h;j+=step){c.moveTo(x,y+s*j);c.lineTo(x+s*im.w,y+s*j)}
      c.strokeStyle='rgba(28,38,61,.38)';c.lineWidth=.65;c.stroke();
    }
    if(scene.overlay)scene.overlay(k,x,y,s);
    c.restore();
    if(!wide){
      box(465,61,228,324,'#e1ece4',9);
      if(side){
        side(k,im);
      }else{
        word('Small preview',483,93,18,ink,650);
        box(483,106,192,132,back||'#fdf6e3',6);
        const zoom=min(4,floor(min(178/im.w,118/im.h)));
        if(zoom)im.draw(c,round(579-im.w*zoom/2),round(172-im.h*zoom/2),zoom);
        word(tip||'Visible colors',483,270,16,teal,650,'left',192);
        const colors=scene.ramp||im.colors().slice(0,14);
        swatches(k,colors,483,283,192,27);
        word(im.w+' × '+im.h+' pixels',483,342,17,ink,650);
        word(detail||im.colors().length+' colors',483,367,16,teal,600,'left',192);
      }
    }
    foot(measure||im.w+' × '+im.h+' source pixels',scene.readout||(wide?im.colors().length+' colors':'Pixel grid ×'+s));
    if(view.inspect){
      const {u,v}=view;
      const a=clamp(u,0,im.w-1),b=clamp(v,0,im.h-1);
      const left=x+a*s,top=y+b*s;
      c.strokeStyle='#152336';c.lineWidth=3;c.strokeRect(left-1,top-1,s+2,s+2);
      c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(left-1,top-1,s+2,s+2);
      view.inspect(a,b,im);
    }
    view.rect={x,y,s};
  }
  function setup(state){
    const {canvas,tools,redraw}=state;
    const view={grid:false,inspect:null};
    sets.set(state,view);
    if(state.before)return;
    const button=(name,action)=>{
      const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=action;tools.append(b);return b;
    };
    const grid=button('Pixel grid',()=>{
      view.grid=!view.grid;grid.setAttribute('aria-pressed',String(view.grid));redraw();
    });
    grid.setAttribute('aria-pressed','false');
    grid.title='Trace source cells on After. At very small scales the lines mark groups of four pixels.';
    const inspect=button('Inspect pixels',()=>{
      view.inspect=view.inspect?null:sample;
      inspector.hidden=!view.inspect;
      inspect.setAttribute('aria-expanded',String(!!view.inspect));
      canvas.classList.toggle('sampling',!!view.inspect);
      if(view.inspect){
        recenter();canvas.tabIndex=0;
        canvas.setAttribute('aria-describedby',hint.id);
        canvas.focus({preventScroll:true});
      }else{
        canvas.removeAttribute('tabindex');
        canvas.removeAttribute('aria-describedby');
      }
      redraw();
    });
    inspect.setAttribute('aria-controls','pixel-inspector');
    inspect.setAttribute('aria-expanded','false');
    function currentScene(){
      const {item,values}=state;
      return view.scene&&view.selection===[item.id,...values].join(':')?view.scene:item.build(...values,0);
    }
    const save=button('↓ Source PNG',()=>{
      const im=currentScene().image;
      const out=document.createElement('canvas'),link=document.createElement('a');
      out.width=im.w;out.height=im.h;im.draw(out.getContext('2d'),0,0);
      link.href=out.toDataURL();link.download='pixel-art-'+g.preview(state.item,state.values).id+'.png';link.click();
    });
    save.title='Save only the current After raster, without interface, guides or grid';
    const frames=button('↓ Frames JSON',()=>{
      const {image,frames}=currentScene();
      if(!frames)return;
      const data={width:image.w,height:image.h,origin:'top-left',frames};
      const a=document.createElement('a');
      a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data,null,2)+'\n');
      a.download='pixel-art-'+g.preview(state.item,state.values).id+'.json';
      a.click();
    });
    frames.title='Save the current source rectangles alongside the source sheet';
    const inspector=document.createElement('div'),lens=document.createElement('canvas'),hint=document.createElement('span'),read=document.createElement('output');
    inspector.id='pixel-inspector';inspector.hidden=true;
    hint.textContent='Tap the large artwork or focus it and use the arrow keys to inspect After. Coordinates start at the top left.';
    hint.id='pixel-hint';lens.width=lens.height=126;lens.setAttribute('aria-hidden','true');
    read.setAttribute('aria-live','off');inspector.append(lens,read,hint);tools.append(inspector);
    function recenter(){const im=currentScene().image;view.u=floor(im.w/2);view.v=floor(im.h/2)}
    function sample(a,b,im){
      view.u=a;view.v=b;
      const ctx=lens.getContext('2d');
      for(let j=0;j<7;j++)for(let i=0;i<7;i++){
        ctx.fillStyle=im.get(a+i-3,b+j-3)||((i+j)%2?'#e1eae4':'#c3d6d3');
        ctx.fillRect(i*18,j*18,18,18);
      }
      ctx.strokeStyle='#182534';ctx.lineWidth=4;ctx.strokeRect(54,54,18,18);
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(54,54,18,18);
      const text='x '+a+' · y '+b+' · '+(im.get(a,b)?.toUpperCase()||'transparent');
      if(read.value!==text)read.value=text;
    }
    function locate(e){
      if(!view.inspect||!view.rect)return;
      const r=canvas.getBoundingClientRect(),{x,y,s}=view.rect;
      const i=floor(((e.clientX-r.left)*720/r.width-x)/s),j=floor(((e.clientY-r.top)*460/r.height-y)/s);
      if(i<0||i>=view.scene.image.w||j<0||j>=view.scene.image.h)return;
      view.u=i;view.v=j;redraw();
    }
    canvas.onpointermove=e=>{if(e.pointerType==='mouse')locate(e)};
    canvas.onpointerdown=locate;
    canvas.onkeydown=e=>{
      if(!view.inspect)return;
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(d){
        e.stopPropagation();e.preventDefault();
        view.u+=d[0];view.v+=d[1];redraw();
      }else if(e.key==='Escape'){inspect.click();inspect.focus()}
    };
    return {
      update(changed){
        frames.hidden=state.item.group!=='Sprite sheets';
        if(changed){view.key=null;view.u=view.v=0;if(view.inspect)recenter()}
      },
      saveView(){return {grid:view.grid}},
      restoreView(data){if(!!data?.grid!==view.grid)grid.click()}
    };
  }
  g.pixel={Raster,clamp,wrap,channels,hex,mix,noise,four,eight,points,pal,study,swatches};
})();
