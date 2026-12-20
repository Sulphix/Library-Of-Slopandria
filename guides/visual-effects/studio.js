// Beacon Works. Simulation time is the only changing input to a shot, including
// random samples. A step backwards and a restart therefore show the same frame.
(() => {
  'use strict';
  window.atlas({
    title:'Particle effects & VFX',animated:true,chapters:[],
    description:'Build an effect from its first spark to its last fading trail. Scrub the same six seconds to compare how a change affects motion, shape and timing.',
    scope:'The signal foundry is an original animated illustration. Timings, counts and pixel distances are starting points for these experiments. Some studies project 3D samples. Others use flat sprites and screen coordinates. The measurements describe this simulation. Profile the actual game before budgeting a real effect.',
    paint:(...args)=>window.guide.fx.paint(...args),setup:state=>window.guide.fx.tools(state)
  });
  const g=window.guide,fx=g.fx={};
  const {min,max,sin,cos,PI,floor,abs,round,exp,atan2,hypot,sqrt}=Math;
  const tau=PI*2,clamp=(n,a=0,b=1)=>max(a,min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
  const fract=n=>n-floor(n),smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const ease=(a,b,t)=>smooth((t-a)/(b-a));
  function rand(i,j=0){
    // Index every attribute independently. Removing a particle cannot reseed
    // the survivors. This integer mixer is only for repeatable illustrations.
    let x=(Math.imul(i+1,0x61729)+Math.imul(j+13,0x73c2d))|0;
    x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)/4294967296;
  }
  function noise(x,y){
    const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j);
    return mix(mix(rand(i,j),rand(i+1,j),u),mix(rand(i,j+1),rand(i+1,j+1),u),v);
  }
  const ramp=(a,b,p)=>{
    let n=0;
    for(const i of [1,3,5])n=n*256+round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(p)));
    return '#'+n.toString(16).padStart(6,'0');
  };
  const amber='#ffac4f',pine='#162938',mint='#72ffcd',aqua='#54d8fa',rose='#ff7762',ivory='#fff6d2',purple='#b4a1ff';
  Object.assign(fx,{rand,noise,fract,clamp,mix,ease,smooth,ramp,tau,amber,mint,aqua,rose,ivory,purple,pine});
  fx.models={};
  fx.scenes={};
  fx.view={guides:true,plain:false};
  fx.chapter=({key,focus=1.25,marks,links,rows,verify,selector,...spec})=>{
    if(!fx.scenes[key])throw Error('Missing effect '+key);
    const items=g.series({...spec,selector:selector||'Method',
      links:links.split(' ').map(id=>{
        const src=fx.sources[id];
        if(!src)throw Error('Unlisted source '+id);
        return src;
      }),rows});
    for(const [i,s] of items.entries()){
      s.fxKey=key;s.fxFocus=Array.isArray(focus)?focus[i]:focus;
      s.fxMarks=marks||[['Start',0],['Inspect',s.fxFocus],['Later',min(5.5,s.fxFocus+1.5)]];
      s.verify=verify?.[i]||spec.experiment;
    }
  };
  g.timeline=()=>({step:1/60,length:6,label:n=>(n/60).toFixed(2)+' s · '+n+' f'});
  g.focusTime=g.openPausedAt=(s,v)=>g.preview(s,v).fxFocus;
  g.inactive=(s,v)=>{
    if(s.fxKey==='startup'&&!v[0])return {3:'The cold start has neither simulated history nor a delay.'};
    if(s.fxKey==='depth'&&!v[0])return {1:'A hard depth test has no fade range.'};
    if(s.fxKey==='beam'&&!v[0])return {2:'A straight segment has no curved handles.'};
    if(s.fxKey==='resistance'&&!v[0])return {2:'Free flight uses only gravity.'};
    return {};
  };
  // Guides and isolation change the viewing aid, never the saved effect or
  // its paired baseline. Keep their switches common to both halves.
  fx.tools=state=>{
    if(state.before)return;
    const {tools,redraw}=state;
    const read=document.createElement('span');
    read.className='fx-info';
    const dock=document.createElement('div');
    dock.className='fx-dock';tools.append(read,dock);
    const button=label=>{
      const b=document.createElement('button');b.type='button';b.textContent=label;dock.append(b);return b;
    };
    const switches={guides:button('Guides'),plain:button('Isolate')};
    const sync=()=>Object.entries(switches).forEach(([name,b])=>b.setAttribute('aria-pressed',String(fx.view[name])));
    for(const [name,b] of Object.entries(switches)){
      b.onclick=()=>{fx.view[name]=!fx.view[name];sync();redraw()};
    }
    sync();
    const jump=document.createElement('div');jump.className='fx-dock';tools.append(jump);
    state.describe=value=>{if(read.textContent!==value)read.textContent=value};
    return {
      update(changed){
        if(!changed&&jump.childElementCount)return;
        jump.replaceChildren();
        for(const [name,t] of state.item.fxMarks){
          const b=document.createElement('button');b.type='button';
          b.textContent=name+' · '+t+' s';b.title='Pause at frame '+round(60*t);
          b.onclick=()=>{
            const rail=document.getElementById('scrub');
            rail.value=round(t*60);rail.dispatchEvent(new Event('input',{bubbles:true}));
          };
          jump.append(b);
        }
      },
      saveView:()=>({...fx.view}),
      restoreView(v){if(v){for(const key of Object.keys(switches))if(typeof v[key]==='boolean')fx.view[key]=v[key];sync();redraw()}}
    };
  };

  // Cache an original painted backdrop. Screen details sit several stops
  // below the particles so an emission change is legible even at phone size.
  const plates=new Map();
  function plate(plain){
    if(plates.has(plain))return plates.get(plain);
    const node=document.createElement('canvas');node.width=1440;node.height=720;
    const c=node.getContext('2d');c.scale(2,2);
    const shape=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d))};
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
    const sky=c.createLinearGradient(0,0,0,360);
    sky.addColorStop(0,'#0b1429');sky.addColorStop(.68,'#254863');sky.addColorStop(1,'#563c4f');
    box(0,0,720,360,plain?'#0c1827':sky);
    if(!plain){
      const lunar=c.createRadialGradient(607,75,19,607,75,110);
      lunar.addColorStop(0,'#6fb9d23d');lunar.addColorStop(1,'#6483ae00');
      dot(607,75,110,lunar);dot(607,75,25,'#79a8bd');
      for(let j=0;j<68;j++)dot(rand(j,60)*720,rand(j,61)*208,.3+rand(j,62)*.83,'#a8c9d082');
      shape('M520 82q72-11 110-2l54 5H503ZM542 65q24-9 53-1h-50Z','#274764');
      shape('M0 208l39-77 57 43 33-9 65 35 101-26 46 27 101-32 58 22 60-39 24 6 91-50 61 47V320H0Z','#1c384f');
      shape('M0 219l48-45 19 8 45-19 57 69 44-23 42 17 130-12 91 19 50-37 26 19 56-46 31 16 81-26V288H0Z','#162b43');
      shape('M0 194l55 5 41 22 14-8 39 36-9 21H0ZM565 264l34-42 34-3 28-23 31 9 44-12v88H560Z','#0a1c30');
      shape('M65 204l7-80h18l7 90Z','#122332');
      box(65,118,32,8,'#0c1729');box(71,100,20,18,'#18273b');box(75,104,11,11,'#ebaf68');
      shape('M66 100L81 84l15 16Z','#121c30');box(80,77,2,14,'#121c30');
      box(0,261,720,99,'#173044');
      for(let i=0;i<100;i++)box(rand(i,34)*730-12,262+rand(i,35)*48,rand(i,37)*37,1,'#35607966');
      shape('M0 292h148l46-20h332l46 20h148v68H0Z','#0c1a29');
      shape('M0 302h132l63-22h330l63 22h132v58H0Z','#192937');
      for(let x=-6;x<=6;x++){
        c.beginPath();c.moveTo(360+x*45,281);c.lineTo(360+x*112,360);
        c.strokeStyle='#34404d';c.lineWidth=1;c.stroke();
      }
      for(const y of [291,310,342])box(0,y,720,1,'#364550');
      for(const x of [6,23,671,688])box(x,286,13,3,'#b67e50');
    }
    plates.set(plain,node);return node;
  }
  const sprites=new Map();
  function sprite(color){
    const id=color.toLowerCase();
    if(sprites.has(id))return sprites.get(id);
    const node=document.createElement('canvas');node.width=node.height=128;
    const c=node.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    for(const [p,a] of [[0,'ff'],[.11,'d4'],[.3,'78'],[.54,'31'],[.78,'0b'],[1,'00']])g.addColorStop(p,color+a);
    c.fillStyle=g;c.fillRect(0,0,128,128);
    if(sprites.size>160)sprites.delete(sprites.keys().next().value);
    sprites.set(id,node);return node;
  }
  function decorate(k,t){
    const {c,oval,line,box,path,word}=k;
    const fade=(a,fn)=>{const prev=c.globalAlpha;c.globalAlpha=clamp(prev*a);fn();c.globalAlpha=prev};
    const glow=(x,y,r,col,a=.7,blend='lighter')=>{
      if(r<=0||a<=0)return;
      const prev=c.globalCompositeOperation;c.globalCompositeOperation=blend;
      fade(a,()=>c.drawImage(sprite(col),x-r,y-r,2*r,2*r));
      c.globalCompositeOperation=prev;
    };
    const star=(x,y,r,col,a=1,angle=0)=>{
      if(r<.05||a<=0)return;
      c.save();c.translate(x,y);c.rotate(angle);
      fade(a,()=>line([[0,-r],[.16*r,-.16*r],[.68*r,0],[.16*r,.16*r],[0,r],[-.16*r,.16*r],[-.68*r,0],[-.16*r,-.16*r],[0,-r]],col,.7,col));
      c.restore();
    };
    const spark=(x,y,r,col=amber,a=1,dx=0,dy=0)=>{
      if(r<.04||a<=0)return;
      glow(x,y,r*5,col,.68*a);
      fade(a,()=>{
        if(dx||dy){
          line([[x-dx,y-dy],[x,y]],col,1.35*r);
          line([[x-dx*.65,y-dy*.65],[x,y]],ivory,max(.5,.52*r));
        }else oval(x,y,r,r,col);
        oval(x,y,r*.54,r*.54,'#fffada');
      });
    };
    const gem=(x,y,r=14,col=aqua,angle=0)=>{
      c.save();c.translate(x,y);c.rotate(angle);
      glow(0,0,r*3.1,col,.58);
      line([[0,-1.45*r],[r,0],[0,1.45*r],[-r,0],[0,-1.45*r]],'#172237',2,'#163a53');
      line([[0,-1.37*r],[.95*r,0],[-.95*r,0],[0,-1.37*r]],col,1,col);
      line([[0,-1.36*r],[-.95*r,0],[0,-.18*r],[0,-1.36*r]],ivory,1,ivory);
      line([[0,1.34*r],[.95*r,0],[0,-.18*r],[0,1.34*r]],ramp(col,'#124065',.42),1,ramp(col,'#124065',.42));
      line([[-.95*r,0],[0,-.18*r],[.95*r,0]],'#fff9ed',1.8);
      c.restore();
    };
    const platform=(x=360,y=339,a=1)=>{
      c.save();c.translate(x,y);c.scale(a,a);
      oval(0,13,103,23,'#0a1422');
      box(-87,-1,174,11,'#071624');
      oval(0,9,87,18,'#1b3851','#506e7e',1);
      oval(0,0,87,17,'#203d56','#6092a8',2);
      oval(0,0,67,13,'#0c1d32','#6498a0',1.2);
      oval(0,0,43,9,'#17364c','#64f1df',1.8);
      for(const i of [-2,-1,0,1,2])box(i*27-5,19-abs(i)*2,10,3,i?'#6c9dac':'#ffc769',1);
      glow(0,-3,44,aqua,.7);c.restore();
    };
    const dash=(points,col='#c1e3d097',width=1.35)=>{
      if(!fx.view.guides)return;
      c.save();c.setLineDash([5,6]);line(points,col,width);c.restore();
    };
    const tagged=(label,x,y,col='#f4ecce',align='center',w=194)=>{
      if(!fx.view.guides)return;
      c.save();c.font='600 15px "Segoe UI",sans-serif';
      const len=min(c.measureText(label).width,w)+18;
      const a=clamp(x-(align==='left'?0:align==='right'?len:len/2),8,712-len);
      box(a,y-18,len,26,'#091729dd',5);
      word(label,a+len/2,y,15,col,600,'center',len-16);
      c.restore();
    };
    const arrow=(x,y,dx,dy,col='#8af8dc',width=1.5)=>{
      if(!fx.view.guides||hypot(dx,dy)<1)return;
      const a=atan2(dy,dx),r=clamp(hypot(dx,dy)*.34,3,9);
      line([[x,y],[x+dx,y+dy]],col,width);
      line([[x+dx-r*cos(a-.52),y+dy-r*sin(a-.52)],[x+dx,y+dy],[x+dx-r*cos(a+.52),y+dy-r*sin(a+.52)]],col,width);
    };
    const arc=(x,y,r,start,end,col=ivory,w=2)=>{
      c.beginPath();c.arc(x,y,max(0,r),start,end);c.strokeStyle=col;c.lineWidth=w;c.stroke();
    };
    const circle=(x,y,r,col='#97f4e0',w=1.2)=>{if(fx.view.guides)arc(x,y,r,0,tau,col,w)};
    return Object.assign(k,{t,fade,glow,star,spark,gem,platform,dash,tagged,arrow,arc,circle,guides:fx.view.guides});
  }
  fx.paint=(kit,s,v,t,state)=>{
    const k=decorate(kit,t),{c,box,line,word}=k;
    box(0,0,720,460,'#102233');
    c.save();c.beginPath();c.rect(0,45,720,352);c.clip();
    let summary;
    try{
      c.drawImage(plate(fx.view.plain),0,45,720,360);
      summary=fx.scenes[s.fxKey](k,v,t,s);
    }finally{c.restore()}
    const [main,right='',ticks=[]]=summary;
    // Cue ticks occupy the same absolute six-second ruler in both views.
    const x=t=>20+680*t/6;
    for(let i=0;i<=6;i++)line([[x(i),401],[x(i),408]],'#68889b',1.5);
    for(const n of ticks){
      const [a,b,color]=Array.isArray(n)?n:[n,n+.01,amber];
      if(b<0||a>6)continue;
      box(x(max(0,a)),405,max(2,x(min(6,b))-x(max(0,a))),5,color||amber,1);
    }
    box(20,413,680,2,'#426479');box(20,413,680*t/6,2,mint);
    line([[x(t),399],[x(t),420]],mint,2);k.oval(x(t),415,3.8,3.8,mint);
    word(s.title,20,30,20,'#fff9e7',680,'left',470);
    word('60 FPS   /   '+t.toFixed(2)+' s',700,29,16,'#a5e5db',640,'right',190);
    word(main,20,444,17,'#f3f5eb',600,'left',right?405:673);
    if(right)word(right,700,444,17,'#a5e5db',620,'right',250);
    state.describe?.([main,right].filter(Boolean).join(' · '));
  };
})();
