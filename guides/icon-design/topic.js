(() => {
  'use strict';
  const F=window.iconForms;
  window.atlas({
    title:'Icons & visual identity',chapters:[],
    description:'Design a family of wayfinding symbols and a ferry line’s identity. Read the enlarged construction, then check the actual small samples below it.',
    scope:'All marks, mockups and test conditions are original illustrations for Tidelark, a fictional ferry service. One unit is one step on the drawing grid. Sizes, weights and pass criteria are adjustable study choices unless a platform is identified. Pixel samples come from this browser. Check the exported SVG in its real destination.',
    setup(state){
      const samples=[];
      let link;
      if(!state.before){
        const row=document.createElement('span');
        row.className='icon-strip';
        for(const target of [16,24,40]){
          const slot=document.createElement('span'),canvas=document.createElement('canvas'),size=document.createElement('span');
          canvas.setAttribute('aria-hidden','true');
          slot.append(canvas,size);row.append(slot);
          samples.push({target,canvas,size});
        }
        link=document.createElement('button');
        link.type='button';link.textContent='Download SVG';
        link.title='Save the current sample without the construction guides or mockup';
        link.onclick=()=>{
          const {sample,name}=state.design;
          const file=new Blob([sample.svg(name)],{type:'image/svg+xml;charset=utf-8'});
          const address=URL.createObjectURL(file),a=document.createElement('a');
          a.href=address;a.download='tidelark-'+window.guide.preview(state.item,state.values).id+'.svg';a.click();
          setTimeout(()=>URL.revokeObjectURL(address),3000);
        };
        const legend=document.createElement('div');
        legend.className='icon-proof';legend.append(row,link);
        const info=document.createElement('div');
        info.className='icon-copy';
        state.practice=document.createElement('div');
        state.practice.className='icon-practice';
        state.tools.append(legend,info,state.practice);
        state.proof=info;
      }
      return {
        update(){
          const item=window.guide.preview(state.item,state.values);
          const m=state.design=item.design(...state.values);
          state.canvas.setAttribute('aria-label',state.canvas.getAttribute('aria-label')+' '+m.name+'. '+m.note+'. '+m.value+'.');
          if(state.before)return;
          const wide=m.sample.w>m.sample.h*2;
          for(const {target,canvas,size} of samples){
            const width=wide?target*2:target,height=Math.max(1,Math.round(width*m.sample.h/m.sample.w));
            const density=window.devicePixelRatio||1;
            canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
            canvas.style.width=width+'px';canvas.style.height=height+'px';
            canvas.style.background=m.back||'#fff';
            const c=canvas.getContext('2d');
            c.scale(canvas.width/width,canvas.height/height);
            m.sample.draw(c,0,0,width,height);
            size.textContent=width+'px';
          }
          link.setAttribute('aria-label','Download SVG of '+m.name);
          state.proof.textContent=m.name+' · '+m.note+' · '+m.value;
          const panel=state.practice;
          if(m.practice){
            panel.hidden=false;
            if(panel.dataset.group!==item.group){
              panel.replaceChildren();
              panel.dataset.group=item.group;
            }
            m.practice(panel,(index,value)=>{
              const field=document.getElementById('slider'+index);
              if(!field||field.disabled)return;
              field.value=value;
              field.dispatchEvent(new Event('input',{bubbles:true}));
            });
          }else if(!panel.hidden){
            panel.hidden=true;
            panel.replaceChildren();
            delete panel.dataset.group;
          }
        }
      };
    },
    paint(k,item,v,t,state){
      const m=state.design;
      k.head(item.title,m.label);
      item.draw(k,m,...v);
      k.foot(m.note,m.value);
    }
  });
  const g=window.guide;
  g.inactive=(s,v)=>s.disabled?.(...v);
  g.board=({rows,model,draw,disabled,...spec})=>{
    const topics=g.series({...spec,rows:rows.map(([id,title,why,limit,watch,request,check,aliases])=>[id,title,why,limit,watch,request,aliases])});
    topics.forEach((s,i)=>Object.assign(s,{design:model,draw,disabled,verify:rows[i][6]}));
    return topics;
  };
  const rnd=(n,p=2)=>Number(n.toFixed(p));
  const pct=n=>rnd(n*100,1)+'%';
  function dots(k,x,y,w,h=w,step=12,color='#cfdbd6'){
    const {box}=k;
    for(let i=0;i<w;i+=step)
      for(let j=0;j<h;j+=step)
        box(x+i,y+j,1.3,1.3,color);
  }
  function guides(k,x,y,size,steps=24,color='#dbe6e3'){
    for(let n=0;n<=steps;n++){
      const d=n/steps*size;
      k.line([[x,y+d],[x+size,y+d]],color,n%4===0?1.15:.57);
      k.line([[x+d,y],[x+d,y+size]],color,n%4===0?1.15:.57);
    }
  }
  const center=(k,value,x,y,width=215,sz=17,col=F.ink)=>k.word(value,x,y,sz,col,650,'center',width);
  function card(k,x=24,y=60,w=326,h=326,fill='#fff'){
    k.box(x,y,w,h,fill,10,'#c7d7d1',1.2);
  }
  function pane(k,asset,x,y,w,h=w){
    const scale=Math.min(w/asset.w,h/asset.h),aw=asset.w*scale,ah=asset.h*scale;
    asset.draw(k.c,x+(w-aw)/2,y+(h-ah)/2,aw,ah);
  }
  function mark(k,x,y,w=6,color=F.red){
    k.line([[x-w,y],[x+w,y]],color,2);
    k.line([[x,y-w],[x,y+w]],color,2);
  }
  function bracket(k,x1,x2,y,text,col=F.red){
    k.line([[x1,y-5],[x1,y+5]],col,1.8);
    k.line([[x2,y-5],[x2,y+5]],col,1.8);
    k.line([[x1,y],[x2,y]],col,1.4);
    if(text)center(k,text,(x1+x2)/2,y+22,220,15,col);
  }
  function zoom(k,pixels,x,y,size,lines=true){
    const c=k.c;
    c.save();c.imageSmoothingEnabled=false;
    k.box(x,y,size,size,'#fff');
    c.drawImage(pixels,x,y,size,size);
    if(lines)guides(k,x,y,size,pixels.width,'rgba(61,111,113,.22)');
    c.restore();
  }
  function lineUp(k,items,x,y,w,d,labels=[]){
    const gap=w/items.length;
    items.forEach((a,i)=>{
      const mx=x+gap*(i+.5);
      pane(k,a,mx-d/2,y,d,d);
      if(labels[i])center(k,labels[i],mx,y+d+24,gap-6,15);
    });
  }
  const field=(k,x,y,w,h,col=F.sea)=>{
    k.box(x,y,w,h,col,12);
    k.c.save();k.c.clip();
    for(let i=0;i<5;i++){
      const yy=y+h*.6+i*h*.11;
      k.c.beginPath();k.c.moveTo(x,yy);
      k.c.bezierCurveTo(x+w*.33,yy+h*.21,x+w*.67,yy-h*.21,x+w,yy);
      k.c.strokeStyle='rgba(255,255,255,.25)';k.c.lineWidth=h*.034;k.c.stroke();
    }
    k.c.restore();
  };
  Object.assign(F,{rnd,pct,dots,guides,center,card,pane,mark,bracket,zoom,lineUp,field});
})();
