// North Quay is a fictional ferry service. All data are calculated locally.
// The chart, the text alternative and the optional table use one model per view.
(() => {
  'use strict';
  function setup(state) {
    const make = (tag, text, cls) => {
      const e=document.createElement(tag);
      if(text!=null)e.textContent=text;
      if(cls)e.className=cls;
      return e;
    };
    const details=make('details',null,'chart-data');
    const toggle=make('summary','Inspect data');
    const viewport=make('div',null,'chart-scroll');
    viewport.tabIndex=0;
    viewport.setAttribute('role','region');
    viewport.setAttribute('aria-label','Data for this chart');
    const caption=make('p',null,'chart-reading');
    details.append(toggle,viewport);
    if(!state.before)state.tools.append(caption,details);
    function fill(){
      const f=state.data;
      if(!f||state.before||!details.open)return;
      const table=make('table'),head=make('thead'),body=make('tbody');
      const tr=make('tr');
      for(const field of f.cols) {
        const cell=make('th',field);cell.scope='col';tr.append(cell);
      }
      head.append(tr);
      for(const data of f.rows){
        const row=make('tr');
        for(const [i,t] of data.entries()){
          const cell=make(i?'td':'th',typeof t==='number'?fmt(t,4):t);
          if(!i)cell.scope='row';
          row.append(cell);
        }
        body.append(row);
      }
      table.append(make('caption',f.units+' · synthetic data'),head,body);
      viewport.replaceChildren(table);
    }
    details.ontoggle=fill;
    // Direct manipulation and the keyboard both update the existing range input.
    // Saved settings, pinned comparisons and exported skills stay in sync.
    const c=state.canvas;
    const input=()=>document.getElementById('slider'+state.item.study.probe?.field);
    const set=n=>{
      const field=input();
      if(!field||field.disabled)return;
      const previous=field.value;
      field.value=n;
      if(field.value!==previous)field.dispatchEvent(new Event('input',{bubbles:true}));
    };
    function point(e){
      if(state.before||!state.item.study.probe)return;
      const box=c.getBoundingClientRect();
      const p=state.item.study.probe;
      const u=(e.clientX-box.left)*720/box.width;
      const y=(e.clientY-box.top)*460/box.height;
      if(e.type==='pointerdown'){
        if(e.button!==0||y<p.top||y>p.bottom||u<p.left-10||u>p.right+10)return;
        c.setPointerCapture(e.pointerId);
        c.focus({preventScroll:true});
      }else if(!c.hasPointerCapture(e.pointerId))return;
      set(Math.round(scale(p.left,p.right,p.min,p.max)(u)));
    }
    if(!state.before){
      c.addEventListener('pointerdown',point);
      c.addEventListener('pointermove',point);
      c.onkeydown=e=>{
        if(!state.item.study.probe)return;
        const field=input(),v=+field.value;
        const next={ArrowDown:v-1,ArrowLeft:v-1,ArrowRight:v+1,ArrowUp:v+1,Home:+field.min,End:+field.max}[e.key];
        if(next!=null){e.preventDefault();set(next)}
      };
    }
    return {
      update(changed){
        const s=g.preview(state.item,state.values);
        const f=state.data=s.study.compute(state.values);
        if(changed)viewport.scrollTop=0;
        const statement=f.description||f.take+'. '+f.reading+'.';
        const text=f.units+'. '+statement;
        const probe=s.study.probe;
        c.setAttribute('aria-label',s.title+'. Synthetic data. '+text+' '+s.watch+(probe?' Use arrow keys on the chart to change '+s.fields[probe.field][0]+'.':''));
        if(!state.before&&probe){
          c.tabIndex=0;
          c.classList.add('chart-cursor');
        }else{
          c.removeAttribute('tabindex');
          c.classList.remove('chart-cursor');
        }
        if(!state.before){
          caption.textContent=statement;
          toggle.textContent='Inspect data · '+f.rows.length+' '+(f.rows.length===1?'row':'rows');
          fill();
        }
      }
    };
  }
  function paint(k,s,v,t,state){
    const f=state.data;
    const pen=Object.assign({},k,tools(k));
    k.head(s.title,f.units,'#f9f8f2');
    k.line([[22,54],[698,54]],'#c5d5d0',1.25);
    s.study.draw(pen,f,v);
    k.foot(f.take,f.reading);
  }
  window.atlas({
    title:'Data visualization',
    description:'Explore a fictional ferry service. Change the chart without changing the numbers, then move one input and check the new result under Inspect data.',
    scope:'All routes, readings and passenger counts are synthetic. Each chapter uses a fresh experiment. A demonstration illustrates a design choice. Check the effect with the intended audience. Numeric summaries can be rounded. Hover-free controls work with a keyboard.',
    chapters:[],paint,setup
  });
  const g=window.guide;
  const sum=a=>a.reduce((s,n)=>s+n,0);
  const mean=a=>sum(a)/a.length;
  const sd=a=>{const m=mean(a);return Math.sqrt(sum(a.map(x=>(x-m)**2))/(a.length-1))};
  const order=a=>a.slice().sort((x,y)=>x-y);
  function quantile(a,p){
    const b=order(a),i=(b.length-1)*p,u=Math.floor(i);
    return b[u]+(b[Math.ceil(i)]-b[u])*(i-u);
  }
  const median=a=>quantile(a,.5);
  const seq=(n,fn=i=>i)=>Array.from({length:n},(_,i)=>fn(i));
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const fmt=(n,d=1)=>Number(n.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
  const signed=(n,d=1)=>(n>0?'+':'')+fmt(n,d);
  const pct=(n,d=1)=>fmt(100*n,d)+'%';
  const scale=(a,b,x,y)=>v=>a===b?(x+y)/2:x+(v-a)*(y-x)/(b-a);
  const nice=(hi,step=5)=>Math.ceil(hi/step)*step||step;
  const range=(lo,hi,n)=>seq(n+1,i=>lo+(hi-lo)*i/n);
  const ticks=(hi,n=4)=>range(0,hi,n);
  const ports=['Bay','Cove','Dune','Jetty','Reef','Sound','Pier','Cape'];
  const colors=['#10746f','#d27147','#5262a0','#d3a135','#537887','#91627b','#7bb59c','#8a582d'];
  const grid='#dce3db',dark='#203e4a',dim='#435c64',mint='#d2e8de',warm='#f6dacc',blue=colors[2];
  function random(seed=1234){
    let x=seed>>>0;
    return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  }
  const normal=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  const sample=(n,seed=77)=>{const r=random(seed);return seq(n,()=>normal(r))};
  // Space adjacent labels without changing the plotted coordinates.
  function separate(values,min,max,gap=20){
    const ids=seq(values.length).sort((a,b)=>values[a]-values[b]);
    const g=Math.min(gap,(max-min)/Math.max(ids.length-1,1));
    const a=values.slice();
    let y=min;
    for(const i of ids){a[i]=Math.max(a[i],y);y=a[i]+g}
    y=max;
    for(const i of ids.reverse()){a[i]=Math.min(a[i],y);y=a[i]-g}
    return a;
  }
  function study({rows,compute,draw,probe,...spec}){
    const items=g.series({...spec,rows:rows.map(([id,label,why,limit,cue,prompt])=>[id,label,why,limit,cue,prompt])});
    for(const [i,item] of items.entries()){
      item.verify=rows[i][6];
      item.study={compute,draw,probe};
    }
  }
  function tools(k){
    const {c,box,line,oval,word,ink,teal}=k;
    const text=(s,x,y,align='left',size=16,col=ink,w=550,max=640)=>word(String(s),x,y,size,col,w,align,max);
    const label=(s,x,y,align='left',max=640)=>text(s,x,y,align,15,dim,550,max);
    const dot=(x,y,r=5,color=teal,stroke='white',w=1.5)=>oval(x,y,r,r,color,stroke,w);
    const dash=(points,color=dim,width=1.5,d=[5,5])=>{c.save();c.setLineDash(d);line(points,color,width);c.restore()};
    function bars(x0,x1,y,h,col){
      if(x0!==x1)box(Math.min(x0,x1),y-h/2,Math.abs(x1-x0),h,col);
    }
    function slice(x,y,r0,r1,start,end,col,border='#f9f8f2',gap=2){
      if(start===end)return;
      c.beginPath();c.arc(x,y,r1,start,end);
      if(r0)c.arc(x,y,r0,end,start,true);
      else c.lineTo(x,y);
      c.closePath();c.fillStyle=col;c.fill();
      if(gap){c.strokeStyle=border;c.lineWidth=gap;c.stroke()}
    }
    function axes({left=72,right=672,top=86,bottom=354,xt=[],yt=[],xf=x=>fmt(x),yf=x=>fmt(x),xlim=[xt[0],xt.at(-1)],ylim=[yt[0],yt.at(-1)],vertical=false,horizontal=true}){
      const X=scale(...xlim,left,right),Y=scale(...ylim,bottom,top);
      for(const n of yt){
        const y=Y(n);
        if(horizontal)line([[left,y],[right,y]],n===0?'#73918e':grid,n===0?1.6:1);
        label(yf(n),left-10,y+5,'right',left-13);
      }
      for(const n of xt){
        const x=X(n);
        if(vertical)line([[x,top],[x,bottom]],grid);
        line([[x,bottom],[x,bottom+4]],dim);
        label(xf(n),x,bottom+23,'center',Math.min(90,(right-left)/Math.max(1,xt.length-1)+4));
      }
      return {X,Y,left,right,top,bottom};
    }
    function key(labels,x=40,y=81,step=125,palette=colors){
      labels.forEach((s,i)=>{box(x+i*step,y-12,13,13,palette[i],2);text(s,x+i*step+20,y,'left',15,ink,600,step-24)});
    }
    function clip(x,y,w,h,fn){
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore();
    }
    const heat=t=>'hsl(173 44% '+(94-70*clamp(t,0,1))+'%)';
    const heatText=t=>t>.59?'white':dark;
    return {text,label,dot,dash,bars,slice,axes,key,clip,heat,heatText};
  }
  g.chart={study,sum,mean,sd,order,quantile,median,seq,clamp,fmt,signed,pct,scale,nice,range,ticks,ports,colors,grid,dark,dim,mint,warm,blue,random,normal,sample,separate};
})();
