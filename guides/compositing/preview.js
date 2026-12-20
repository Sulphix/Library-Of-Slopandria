// Share the inspection position between both halves of a comparison.
(() => {
  'use strict';
  const g=window.guide,{w,h,n,clip,sources,encode}=window.comp;
  const x0=19,y0=75;
  let mode=0,inspect=false,px=226,py=137;
  function texture(a){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    ctx.putImageData(new ImageData(encode(a),w,h),0,0);
    return c;
  }
  let checks;
  function card(k,t,x,y,width,height,zoom=false){
    const {box,c}=k;
    c.save();
    box(x,y,width,height,'#2d4047',8);
    c.clip();
    if(zoom){
      c.imageSmoothingEnabled=false;
      // Preserve the center crosshair even when part of the crop is out of frame.
      const zh=6,draw=f=>c.drawImage(f,x+width/2-(px+.5)*zh,y+height/2-(py+.5)*zh,w*zh,h*zh);
      draw(checks);draw(t);
    }else{
      c.imageSmoothingEnabled=true;
      c.drawImage(checks,x,y,width,height);
      c.drawImage(t,x,y,width,height);
    }
    c.restore();
  }
  function loupe(k,x,y,r){
    const {line,oval}=k,pts=[[x-r-5,y],[x-r,y],[x+r,y],[x+r+5,y],[x,y-r-5],[x,y-r],[x,y+r],[x,y+r+5]];
    for(const [color,width] of [['#192f3b',3],['#fffbd9',1.25]]){
      oval(x,y,r,r,null,color,width);
      for(let j=0;j<4;j++)line(pts.slice(2*j,2*j+2),color,width);
    }
  }
  function read(v){
    const i=px+py*w;
    if(v.length===n)return 'Value '+v[i].toFixed(3);
    const a=clip(v[i*4+3]);
    const channel=j=>a>1e-5?(v[i*4+j]/a).toFixed(2):'—';
    return 'Linear RGB  '+[0,1,2].map(channel).join('  ')+'  ·  Alpha '+a.toFixed(2);
  }
  function setText(el,text){if(el.textContent!==text)el.textContent=text}
  g.paintComp=(k,s,v,time,state)=>{
    const frame=s.moving?Math.floor(time*24+.0001)%96:0;
    const signature=s.id+' '+v.join(' ')+' '+frame;
    checks??=texture(sources().checker);
    if(state.signature!==signature){
      const f=s.model(sources(),v,frame);
      const data=[f.image,f.matte,f.input];
      state.bundle={f,data,textures:data.map(texture)};
      state.signature=signature;
    }
    const {data,textures,f}=state.bundle,{word,box,ink,c}=k;
    const names=['Result',f.maskLabel,f.inputLabel];
    const main=inspect?mode:0,top=inspect?(mode===1?0:1):2,bottom=inspect?mode:1;
    box(0,0,720,460,'#eceee4');
    word(s.title,19,32,20,ink,740,'left',452);
    word(s.moving?'Frame '+String(frame).padStart(2,'0')+'   /   24 fps':'456 × 304 px',701,32,16,'#226158',630,'right',203);
    const label=(index,x,y)=>word(names[index],x,y,15,'#395e59',680,'left',204);
    label(main,19,65);
    label(top,497,65);
    if(inspect)word('Pixel detail  ·  6×',497,235,15,'#395e59',680);
    else label(bottom,497,235);
    card(k,textures[main],x0,y0,w,h);
    card(k,textures[top],497,y0,204,136);
    card(k,textures[bottom],497,245,204,136,inspect);
    if(!inspect&&f.guides){
      c.save();c.translate(x0,y0);c.beginPath();c.rect(0,0,w,h);c.clip();f.guides(k);c.restore();
    }
    if(inspect){
      loupe(k,x0+px+.5,y0+py+.5,6);
      loupe(k,599,313,5);
    }
    box(0,399,720,61,ink);
    word(f.note,20,436,17,'#fffff8',630,'left',405);
    word(f.stat,700,436,17,'#b4e6d3',600,'right',250);
    if(state.before)return;
    const ui=state.inspectUI;
    setText(ui.summary,f.note+' · '+f.stat);
    if(inspect){
      names.forEach((name,i)=>setText(ui.menu.options[i],name));
      setText(ui.sample,'('+px+', '+py+')  ·  '+read(data[mode]));
    }
  };
  g.inspectComp=state=>{
    if(state.before)return {};
    const root=state.tools;
    const toggle=document.createElement('button'),menu=document.createElement('select');
    const summary=document.createElement('div'),sample=document.createElement('output'),how=document.createElement('span');
    toggle.type='button';toggle.textContent='Inspect pixels';
    menu.setAttribute('aria-label','Layer to inspect');
    for(const label of ['Result','Matte','Source'])menu.add(new Option(label));
    how.textContent='Pick a pixel in the large image. Use the arrow keys to move one pixel or hold Shift to move ten.';
    how.id='inspect-help';
    sample.setAttribute('aria-live','polite');
    sample.id='inspect-data';
    summary.className='comp-summary';
    root.append(summary,toggle,menu,sample,how);
    state.inspectUI={menu,sample,summary};
    function sync(){
      toggle.setAttribute('aria-pressed',String(inspect));
      menu.hidden=sample.hidden=how.hidden=!inspect;
      menu.selectedIndex=mode;
      const canvas=state.canvas;
      if(inspect){
        canvas.tabIndex=0;
        canvas.setAttribute('aria-describedby',how.id+' '+sample.id);
      }else{
        canvas.removeAttribute('tabindex');
        canvas.removeAttribute('aria-describedby');
      }
      state.redraw();
    }
    function key(e){
      if(!inspect)return;
      const d=e.shiftKey?10:1;
      const delta={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowDown:[0,d],ArrowUp:[0,-d]}[e.key];
      if(!delta)return;
      e.stopPropagation();e.preventDefault();
      px=clip(px+delta[0],0,w-1);py=clip(py+delta[1],0,h-1);state.redraw();
    }
    function pick(e){
      if(!inspect)return;
      const b=state.canvas.getBoundingClientRect();
      const x=Math.floor((e.clientX-b.left)*720/b.width-x0),y=Math.floor((e.clientY-b.top)*460/b.height-y0);
      if(x<0||y<0||x>=w||y>=h)return;
      px=x;py=y;state.redraw();
    }
    toggle.onclick=()=>{inspect=!inspect;sync();if(inspect)state.canvas.focus({preventScroll:true})};
    state.canvas.addEventListener('keydown',key);
    state.canvas.addEventListener('click',pick);
    menu.onchange=()=>{mode=menu.selectedIndex;state.redraw()};
    sync();
    return {
      saveView(){return {inspect,mode,px,py}},
      restoreView(v){
        if(!v)return;
        inspect=v.inspect===true;
        if(Number.isInteger(v.mode))mode=clip(v.mode,0,2);
        if(Number.isInteger(v.px))px=clip(v.px,0,w-1);
        if(Number.isInteger(v.py))py=clip(v.py,0,h-1);
        sync();
      },
      dispose(){
        state.canvas.removeEventListener('keydown',key);state.canvas.removeEventListener('click',pick);
      }
    };
  };
})();
