// Drawing is browser-only. The sample functions in each chapter also run
// independently of this page, both in the notebook and in the master skill.
(() => {
  'use strict';
  const p=window.patternLab;
  const {clamp,fract,mix}=p.helpers;
  const width=720,height=360,top=45,unit=height/2;
  const screen=(x,y)=>[width/2+unit*x,top+unit*(1-y)];
  const signed=v=>Math.min(1,Math.max(-1,v));
  const palettes={
    tidal:['#082d40','#174d63','#2e9196','#83d1bf','#fff0b4','#ff9f56','#cc4a30'],
    kiln:['#221933','#573258','#a24957','#ed8546','#ffc462','#ffedb9','#fff9ec'],
    etch:['#152b36','#18394a','#305960','#559b88','#b1d49a','#efddad','#fff6da'],
    opal:['#131229','#302854','#514491','#6983e6','#54d5de','#c7ffee','#faffed'],
    indigo:['#141735','#1a2850','#2d5295','#477ba4','#8cb7c0','#d3e2dd','#ffedc9'],
    malachite:['#092335','#133e42','#216a5b','#66b686','#e0d276','#eeb051','#ffead4']
  };
  const decode=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const ramp=(colors,v)=>{
    const u=clamp(v)*(colors.length-1),i=Math.min(Math.floor(u),colors.length-2);
    return colors[i].map((c,k)=>Math.round(mix(c,colors[i+1][k],u-i)));
  };
  const tables=new Map();
  function palette(art,mode){
    const isSigned=art.kind==='signed';
    const key=[art.palette,isSigned,mode].join();
    if(tables.has(key))return tables.get(key);
    const colors=palettes[art.palette].map(decode);
    const table=new Uint8ClampedArray(4096*3);
    const hot=['#b24133','#e97145','#f4ac59','#ffdc99'].map(decode);
    const cool=['#269b9b','#216482','#123652','#10243a'].map(decode);
    for(let i=0;i<4096;i++){
      const v=i/4095,z=(.5-v)*2;
      let rgb;
      if(mode===1)rgb=[v*255,v*255,v*255];
      else if(mode===2){
        const contour=1-Math.min(1,Math.abs(20*v-Math.round(20*v))*7.5);
        rgb=ramp(colors,.08+.79*Math.floor(v*10)/10).map(k=>mix(k,250,contour*.65));
      }else if(isSigned){
        const band=Math.abs(z);
        const line=1-Math.min(1,Math.abs(band*10-Math.round(band*10))*8);
        const zero=1-clamp((band-.003)*165);
        rgb=ramp(z<0?hot:cool,band).map(k=>mix(k+line*35,255,zero));
      }else rgb=ramp(colors,v);
      table.set(rgb,i*3);
    }
    tables.set(key,table);
    return table;
  }

  // Only the GPU-specific families use this small WebGL pipeline. The same
  // grayscale shader appears in the notebook. The host supplies the palette.
  let context;
  const passes=new Map();
  function runShader(item,values,size){
    if(!item.art.glsl)return;
    if(context===undefined)context=document.createElement('canvas').getContext('webgl2',{alpha:false,antialias:false});
    const gl=context;
    if(!gl||gl.isContextLost())return;
    if(gl.canvas.width!==size){
      gl.canvas.width=size;gl.canvas.height=size/2;gl.viewport(0,0,size,size/2);
    }
    if(!passes.has(item.id)){
      const program=gl.createProgram();
      const attach=(type,source)=>{
        const sh=gl.createShader(type);
        gl.shaderSource(sh,source);gl.compileShader(sh);
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
        gl.attachShader(program,sh);gl.deleteShader(sh);
      };
      attach(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.); }');
      attach(gl.FRAGMENT_SHADER,p.shaderCode(item));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      passes.set(item.id,{program,res:gl.getUniformLocation(program,'resolution'),params:gl.getUniformLocation(program,'controls')});
    }
    const {program,res,params}=passes.get(item.id);
    gl.useProgram(program);
    const [a,b=0,c=0,d=0]=values.slice(1,-1);
    gl.uniform2f(res,size,size/2);gl.uniform4f(params,a,b,c,d);
    gl.disable(gl.DITHER);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const data=new Uint8Array(size*size*2);
    gl.readPixels(0,0,size,size/2,gl.RGBA,gl.UNSIGNED_BYTE,data);
    return data;
  }
  p.runShader=runShader;

  function raster(item,values,sample){
    const art=item.art,w=art.resolution,h=w/2,k=2/h;
    const gpu=runShader(item,values,w);
    const surface=document.createElement('canvas');
    surface.width=w;surface.height=h;
    const c=surface.getContext('2d',{alpha:false}),img=c.createImageData(w,h);
    const data=img.data,colors=palette(art,values.at(-1)),isSigned=art.kind==='signed';
    let index=0,lo=Infinity,hi=-Infinity;
    for(let j=0;j<h;j++){
      const y=1-k*(j+.5);
      let offset=(h-1-j)*w*4;
      for(let i=0;i<w;i++){
        const raw=gpu?gpu[offset]/255:sample(k*(i+.5)-2,y);
        if(raw<lo)lo=raw;
        if(raw>hi)hi=raw;
        const t=Math.round(4095*clamp(isSigned?.5-.5*raw:raw))*3;
        data[index]=colors[t];data[index+1]=colors[t+1];data[index+2]=colors[t+2];data[index+3]=255;
        index+=4;offset+=4;
      }
    }
    c.putImageData(img,0,0);
    return {surface,sample,lo,hi,gpu:!!gpu};
  }

  function drawing(kit,item,values,trace){
    const {box,oval,line,c}=kit;
    const mode=values.at(-1),colors=palettes[item.art.palette];
    const n=typeof item.art.steps==='function'?item.art.steps(...values.slice(1,-1)):item.art.steps;
    const count=Math.max(2,Math.round(n));
    const points=Array.from({length:count+1},(_,i)=>screen(...trace(i/count)));
    box(0,top,width,height,mode===1?'#fff5dc':colors[0]);
    const ink=mode===1?'#132745':colors[4];
    if(mode===0){
      c.save();c.globalAlpha=.22;line(points,colors[2],6.6);c.restore();
      const block=Math.max(1,Math.ceil(count/140)),tones=colors.slice(1).map(decode);
      for(let i=0;i<count;i+=block){
        const weight=.52-.42*Math.cos(2*Math.PI*i/count);
        line(points.slice(i,i+block+1),'rgb('+ramp(tones,weight).join(',')+')',1.8);
      }
    }else if(mode===2){
      line(points,colors[2],1.2);
      const step=Math.ceil(count/180);
      for(let i=0;i<count;i+=step)oval(...points[i],1.7,1.7,colors[5]);
    }else line(points,ink,mode===1?1.8:1.55);
    if(mode===3){
      for(let i=0;i<=12;i++){
        const [x,y]=screen(...trace(i/12));
        oval(x,y,4.4,4.4,colors[6],colors[0],1.6);
      }
    }
    return count;
  }

  function profile(kit,sample,tool,distance){
    const {line,box,word,ink}=kit,y=tool.point?.y??.12;
    const pos=screen(0,y)[1];
    line([[0,pos],[width,pos]],ink,2.4);
    kit.c.setLineDash([6,7]);line([[0,pos],[width,pos]],'#fffcd7',1.2);kit.c.setLineDash([]);
    box(0,405,720,55,ink);
    line([[0,432],[720,432]],'#587073',1);
    const samples=[];
    for(let i=0;i<=720;i++){
      const n=sample(i/180-2,y);
      samples.push([i,451-38*clamp(distance?.5-.5*n:n)]);
    }
    line(samples,'#fbd476',1.5);
    word('y '+y.toFixed(2),8,417,11,'#ebf3ee');
  }
  function probeMark(kit,x,y){
    const {oval,line}=kit;
    const [u,v]=screen(x,y);
    for(const [color,r] of [['#092334',4],['#fff5ca',1.65]]){
      oval(u,v,8,8,null,color,r);
      line([[u-13,v],[u-3,v]],color,r);line([[u+3,v],[u+13,v]],color,r);
      line([[u,v-13],[u,v-3]],color,r);line([[u,v+3],[u,v+13]],color,r);
    }
  }

  function symmetry(kit,type,v){
    const {c,oval,line,word}=kit;
    const unit=v[1]/100*180,cx=360,cy=225,mint='#a8f2d9',gold='#ffd07e';
    const point=(x,y)=>[cx+x*unit,cy-y*unit];
    const segment=(a,b,color=mint,dashes=[])=>{
      c.save();c.setLineDash(dashes);
      line([a,b],'#10263d',3.4);line([a,b],color,1.7);c.restore();
    };
    const axis=(angle,x=0,y=0,glide=false)=>{
      const [u,w]=point(x,y),dx=540*Math.cos(angle),dy=540*Math.sin(angle);
      segment([u-dx,w+dy],[u+dx,w-dy],glide?gold:mint,glide?[9,5]:[4,4]);
    };
    const pin=(n,x=0,y=0)=>{
      const [a,b]=point(x,y);oval(a,b,11,11,'#102936',gold,1.6);word(''+n,a,b+4,12,gold,750,'center');
    };
    const spoke=(count,start=0)=>{for(let i=0;i<count;i++)axis(Math.PI*(i/count+start))};
    const arrow=(dx,dy)=>{
      const a=point(-dx/2,-dy/2),b=point(dx/2,dy/2);
      segment(a,b,gold);oval(...a,4,4,gold);
      const n=Math.hypot(dx,dy),x=dx/n,y=-dy/n;
      for(const s of [-1,1])segment(b,[b[0]-x*10+s*y*5,b[1]-y*10-s*x*5],gold);
    };
    const half=Math.PI/2;
    switch(type){
      case 'ring':pin(v[1]);return 'Turns about the center';
      case 'dihedral':spoke(v[1]);pin(v[1]);return 'Mirror axes and turn order';
      case 'shift':arrow(1,0);return 'One horizontal repeat';
      case 'half':pin(2);pin(2,.5);pin(2,-.5);return 'Half-turn centers';
      case 'vertical':axis(half);axis(half,.5);axis(half,-.5);return 'Vertical mirrors';
      case 'horizontal':axis(0);return 'Horizontal mirror';
      case 'glide':axis(0,0,0,true);arrow(.5,0);return 'Glide axis and half-step';
      case 'step':axis(half);axis(0,0,0,true);pin(2,.25);pin(2,-.25);return 'Mirror, glide and half-turns';
      case 'cross':axis(half);axis(0);pin(2);return 'Two mirrors and a half-turn';
      case 'centered':axis(0);arrow(.5,.39);return 'Mirror and centered shift';
      case 'centered-cross':axis(0);axis(half);pin(2);pin(2,.25,.195);pin(2,-.25,-.195);return 'Half-turns on and off mirrors';
      case 'side':axis(0);axis(half,0,0,true);pin(2,0,.195);return 'Mirror, vertical glide and half-turn';
      case 'glides':axis(0,0,0,true);axis(half,0,0,true);pin(2,.25,.195);return 'Glide axes and a half-turn';
      case 'square':pin(4);pin(4,.5,.5);pin(4,-.5,-.5);return 'Quarter-turn centers';
      case 'square-mirrors':spoke(4);pin(4);return 'Mirrors crossing a fourfold hub';
      case 'offset-mirrors':
        for(const x of [-.5,.5]){axis(half/2,x);axis(-half/2,x)}
        pin(4);return 'Mirrors between fourfold hubs';
      case 'free':case 'fixed':case 'triangle':
        if(type!=='triangle')spoke(3,type==='free'?0:.5);
        pin(3);pin(3,0,1/Math.sqrt(3));pin(3,0,-1/Math.sqrt(3));
        return type==='free'?'Two hubs away from mirrors':type==='fixed'?'Hubs on mirror axes':'Threefold centers';
      case 'six':case 'twelve':
        if(type==='twelve')spoke(6);
        pin(6);pin(3,0,1/Math.sqrt(3));pin(2,.5);return 'Six, three and twofold centers';
    }
  }

  function render(kit,item,v,time,state){
    const {head,foot,c}=kit;
    const art=item.art,tool=state.inspector||{},path=art.kind==='path';
    const key=item.id+' '+v.join();
    if(state.field?.key!==key){
      const sample=art.make(...v.slice(1,-1));
      state.field={key,...(path?{sample}:raster(item,v,sample))};
    }
    const {surface,sample,lo,hi,gpu}=state.field;
    const mode=v.at(-1),point=tool.point;
    c.save();c.translate(0,-7);
    head(item.title,path?'Parametric path':gpu?'WebGL 2 · '+art.resolution+' wide':art.glsl?'JavaScript reference':art.kind==='signed'?'Signed field':'Procedural field');c.restore();
    c.save();c.beginPath();c.rect(0,top,width,height);c.clip();
    let count;
    if(path)count=drawing(kit,item,v,sample);
    else c.drawImage(surface,0,top,width,height);
    const overlay=mode===4&&art.overlay?symmetry(kit,art.overlay,v):null;
    if(point){
      const q=path?sample(point.t):sample(point.x,point.y);
      if(path)probeMark(kit,...q);else probeMark(kit,point.x,point.y);
      tool.show?.(path?'x '+q[0].toFixed(3)+' · y '+q[1].toFixed(3):'Value '+q.toFixed(4));
    }
    c.restore();
    if(!path&&mode===3)profile(kit,sample,tool,art.kind==='signed');
    else{
      const label=overlay||(mode===1&&!path?(art.kind==='signed'?'White inside · gray at zero':'Black 0 · white 1'):mode===2&&!path?'Contours at 0.05 gray steps':
        art.caption||(path?'Trace the path from t = 0 to 1':art.kind==='signed'?'Warm inside · white at zero':'One value per point'));
      foot(label,path?count.toLocaleString('en-US')+' segments':'Range  '+lo.toFixed(2)+' to '+hi.toFixed(2));
    }
  }
  p.paint=render;

  function setup(state){
    if(state.before)return;
    const {tools,redraw,canvas}=state;
    const create=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el};
    const probe=create('button','Probe'),play=create('button','Play phase'),note=create('button','See code');
    const strip=create('div'),reading=create('output'),readout=create('span');
    const inspector=state.inspector={point:null,show:text=>{if(reading.value!==text)reading.value=text}};
    const notebook=document.getElementById('notebook'),code=document.getElementById('snippet');
    const gl=document.getElementById('fragment'),gpu=document.getElementById('gpu-code');
    strip.className='probe-row';strip.id='sample-settings';strip.hidden=true;
    probe.setAttribute('aria-controls',strip.id);probe.setAttribute('aria-expanded','false');
    reading.setAttribute('aria-label','Reference sample');
    const control=(name,lo,hi,value)=>{
      const label=create('label',name),input=create('input');
      input.type='range';input.min=lo;input.max=hi;input.step=.01;input.value=value;
      input.oninput=updatePoint;label.append(input);strip.append(label);
      return input;
    };
    const x=control('X',-2,2,.37),y=control('Y',-1,1,.1),t=control('t',0,1,.37);
    strip.append(readout,reading);
    tools.append(probe,play,note,strip);
    const selected=()=>window.guide.preview(state.item,state.values);
    function updatePoint(){
      const path=selected().art.kind==='path';
      x.parentNode.hidden=y.parentNode.hidden=path;t.parentNode.hidden=!path;
      readout.textContent=path?'t '+Number(t.value).toFixed(2):'x '+Number(x.value).toFixed(2)+' · y '+Number(y.value).toFixed(2);
      inspector.point=strip.hidden?null:{x:+x.value,y:+y.value,t:+t.value};
      redraw();
    }
    function open(value){
      strip.hidden=!value;
      probe.setAttribute('aria-expanded',String(value));
      probe.textContent=value?'Close probe':'Probe';
      updatePoint();
    }
    probe.onclick=()=>open(strip.hidden);
    canvas.addEventListener('click',event=>{
      const b=canvas.getBoundingClientRect(),nx=width*(event.clientX-b.left)/b.width,ny=460*(event.clientY-b.top)/b.height-top;
      if(nx<0||nx>width||ny<0||ny>height)return;
      if(selected().art.kind==='path'){
        const trace=state.field?.sample;
        if(!trace)return;
        let best=Infinity,at=0;
        for(let i=0;i<=100;i++){
          const [a,b]=screen(...trace(i/100)),distance=Math.hypot(a-nx,b-ny-top);
          if(distance<best){best=distance;at=i/100}
        }
        t.value=at;
      }else{x.value=(nx-width/2)/unit;y.value=1-ny/unit}
      open(true);
    });
    let loop=0,advancing=false;
    const stop=()=>{
      if(loop)clearInterval(loop);
      loop=0;play.textContent='Play phase';play.setAttribute('aria-pressed','false');
    };
    play.onclick=()=>{
      if(loop){stop();return}
      const item=selected(),input=document.getElementById('slider'+item.art.phase);
      if(!input||!item.art.phase)return;
      play.setAttribute('aria-pressed','true');play.textContent='Pause phase';
      loop=setInterval(()=>{
        if(document.hidden||item!==selected()){stop();return}
        input.value=(+input.value+5)%360;
        advancing=true;input.dispatchEvent(new Event('input',{bubbles:true}));advancing=false;
      },96);
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    function notebookUpdate(){
      const item=selected();
      code.textContent=p.sampleCode(item,state.values);
      gpu.hidden=!item.art.glsl;
      gl.textContent=p.shaderCode(item,state.values);
    }
    note.onclick=()=>{
      stop();notebook.open=true;notebookUpdate();
      notebook.querySelector('summary').focus();
      notebook.scrollIntoView({block:'start'});
    };
    notebook.addEventListener('toggle',()=>{if(notebook.open)notebookUpdate()});
    document.getElementById('back-to-art').onclick=()=>{
      note.focus();document.getElementById('frame').scrollIntoView({block:'center'});
    };
    return {
      update(changed){
        if(!advancing)stop();
        play.hidden=!selected().art.phase;
        if(changed)open(false);else updatePoint();
        if(notebook.open)notebookUpdate();
      },
      reset:stop,
      saveView:()=>({probe:inspector.point}),
      restoreView(v,here){
        const q=v?.probe;
        if(!here||!q||![q.x,q.y,q.t].every(Number.isFinite))return;
        x.value=q.x;y.value=q.y;t.value=q.t;open(true);
      },
      deactivate:stop,dispose:stop
    };
  }
  p.setup=setup;
})();
