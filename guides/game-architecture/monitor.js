// The playhead selects an observed state. The chart always shows the whole
// execution so an anomaly stays discoverable even on a paused or tiny view.
(() => {
  'use strict';
  const g=window.guide;
  const cargo=['#bc582e','#17675f','#375b86','#885680','#885319','#38545d'];
  function tint(token){
    const text=String(token);
    let code=0;
    for(const letter of text)code=(code*29+letter.codePointAt(0))%cargo.length;
    return cargo[code];
  }
  function robot(k,x,y,step){
    const {c,box,oval,line,ink}=k;
    c.save();c.translate(x,y);
    line([[0,-22],[0,-35]],ink,3);
    oval(0,-35,5,5,step%2?'#eea34a':'#d55231');
    for(const side of [-1,1]){
      box(side*40-6,-10,12,22,ink,4);
      box(side*19-7,17,14,9,'#49647a',3);
    }
    box(-39,-26,78,47,'#dca748',13,ink,2.4);
    box(-30,-18,60,28,ink,9);
    for(const side of [-1,1])oval(side*14+step%3-1,-5,4,6,'#a8f4d5');
    line([[-9,15],[9,15]],ink,2);
    c.restore();
  }
  function lane(k,kind,x,y,label,tokens,previous,idx){
    const {c,box,word,line,oval,teal,ink}=k;
    const w=484,bg=idx?'#e1ece7':'#f1e8d9';
    box(x,y,w,91,bg,9);
    word(label,x+14,y+24,16,ink,680,'left',390);
    word(tokens.length===1?'1 entry':tokens.length+' entries',x+w-15,y+24,13,'#455b5d',600,'right',78);
    if(!tokens.length){
      line([[x+14,y+62],[x+w-14,y+62]],'#bac8bd',2);
      box(x+183,y+43,118,36,bg);
      word('empty',x+242,y+67,17,'#536664',550,'center');
      return;
    }
    const step=Math.min((w-26)/tokens.length,111);
    const start=x+13,cell=Math.min(100,step-4);
    const cy=y+55;
    if(kind==='lamps')line([[start+cell*.5,cy],[start+cell*.5+step*(tokens.length-1),cy]],'#6c867d',3);
    if(kind==='fork'){
      box(start-2,cy+18,w-22,9,'#68837d',4);
      for(let j=start+5;j<x+w-9;j+=15)oval(j,cy+22,3,3,'#d7e3dd');
    }
    tokens.forEach((value,i)=>{
      const xx=start+i*step,cx=xx+cell/2;
      const changed=previous&&previous[i]!==value;
      const vacant=value===null||value==='–';
      const text=vacant?'–':String(value);
      const color=vacant?'#ccd6cd':tint(value);
      const edge=changed?'#b24825':null;
      const fg=vacant?'#384f51':'#fffdf9';
      if(kind==='lamps'){
        const r=Math.min(cell*.43,18);
        oval(cx,cy,r,r,value?'#feb743':'#506067',edge||ink,changed?4:1.75);
        word(String(i+1),cx,cy+6,16,value?ink:'#fffdf9',700,'center',Math.max(9,r*1.6));
      }else if(kind==='bars'){
        const height=Math.max(2,34*Number(value)/Math.max(1,...tokens));
        box(xx,cy-15,cell,36,'#fffefa',4);
        box(xx,cy+21-height,cell,height,idx?'#92c4b8':'#eec18f',3,edge,2);
        word(text,cx,cy+8,17,ink,700,'center',cell-1);
      }else if(kind==='memory'){
        box(xx,cy-20,cell,34,color,4);
        word(text,cx,cy+3,17,fg,675,'center',cell-3);
        word(''+i,cx,cy+29,12,ink,600,'center',cell-2);
      }else{
        const r=kind==='fork'?4:12;
        box(xx,cy-18,cell,35,color,r);
        word(text,cx,cy+6,17,fg,670,'center',cell-6);
        if(kind==='fork')box(xx+cell*.35,cy-18,cell*.3,4,'#ecc078',1);
      }
      if(changed){
        // A corner mark identifies the changed cells even without color.
        const m=kind==='memory'?cy-22:cy-20;
        line([[xx-1,m+8],[xx-1,m-1],[xx+Math.min(11,cell*.41),m-1]],'#9c351e',3);
      }
    });
    if(tokens.length*step<w-92&&kind!=='lamps'){
      const end=x+w-18;
      line([[end-34,cy],[end,cy],[end-10,cy-8]],'#81998c',2);
      line([[end,cy],[end-10,cy+8]],'#81998c',2);
    }
  }
  function chart(k,rows,n,label){
    const {box,ink,line,word,teal}=k;
    box(20,265,680,127,'#fffcf6',8,'#d2dcd3');
    const data=rows.map(row=>row[3]);
    const maximum=Math.max(1,...data);
    const stride=648/data.length;
    word(label+' by step',35,290,17,ink,650,'left',365);
    word('Peak '+Math.max(...data)+'   ·   End '+data.at(-1),685,290,16,teal,650,'right',257);
    line([[36,361],[684,361]],'#b2c7bf');
    data.forEach((v,i)=>{
      const left=36+i*stride,bar=Math.min(71,stride*.78),x=left+stride/2;
      const h=Math.max(2,50*v/maximum);
      if(i===n)box(x-bar/2-3,301,bar+6,64,'#f8e2c3',4);
      box(x-bar/2,361-h,bar,h,i===n?'#b64227':i<n?teal:'#99b9af',Math.min(4,h/2));
      if(i===n||i===0||i===rows.length-1||rows.length<=15)word(''+(i+1),x,383,14,i===n?'#8f3317':ink,i===n?750:500,'center',stride-1);
    });
  }
  g.drawDepot=(k,item,v,t,state)=>{
    const rows=g.trace(item,v),n=g.stepNumber(rows,t),row=rows[n];
    const {head,box,word,foot,ink,teal}=k;
    head(item.title,'Dockside    /    '+(n+1)+' of '+rows.length,'#f8f6ee');
    for(let i=0;i<2;i++)lane(k,item.art,20,61+98*i,item.axes[i],row[1+i],rows[n-1]?.[1+i],i);
    box(514,61,186,189,'#dbebe6',9);
    robot(k,607,108,n);
    word(String(row[3]),607,194,53,ink,675,'center',157);
    word(item.axes[2],607,224,17,teal,700,'center',163);
    chart(k,rows,n,item.axes[2]);
    foot(row[0]);
    if(!state.before)state.describe?.(item,rows,n);
  };

  function element(tag,text=''){
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  }
  function jump(index){
    const scrub=document.getElementById('scrub');
    scrub.value=index;scrub.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const exact=values=>values.length?values.map(v=>v??'–').join(' · '):'empty';
  g.traceTools=state=>{
    if(state.before)return;
    const inspect=document.getElementById('trace-inspector');
    const log=document.getElementById('trace-list');
    const code=document.getElementById('trace-code');
    const extra=document.getElementById('with-code');
    const include=document.getElementById('include');
    const syncAttachment=()=>{extra.disabled=!include.checked};
    include.addEventListener('change',syncAttachment);
    syncAttachment();
    const previous=element('button','Back one step');
    const finish=element('button','Last step');
    const toggle=element('button','Trace & code');
    const summary=element('span');
    summary.className='current-trace';
    const cells=element('span');
    cells.className='trace-cells';
    state.tools.append(previous,finish,toggle,summary,cells);
    let last=-1,step=0,rows=[],item;
    previous.onclick=()=>jump(Math.max(0,step-1));
    finish.onclick=()=>jump(rows.length-1);
    toggle.onclick=()=>{
      jump(step);
      inspect.open=true;inspect.querySelector('summary').focus();
      inspect.scrollIntoView({block:'start'});
      const selected=log.children[step];
      if(selected)log.scrollTop=selected.getBoundingClientRect().top-log.getBoundingClientRect().top+log.scrollTop-10;
    };
    document.getElementById('return-trace').onclick=()=>{
      const scrub=document.getElementById('scrub');
      scrub.focus({preventScroll:true});
      state.canvas.scrollIntoView({block:'center'});
    };
    state.describe=(shown,records,i)=>{
      if(i===last)return;
      if(last>=0)log.children[last]?.querySelector('button').removeAttribute('aria-current');
      last=step=i;
      const [msg,a,b,value]=records[i];
      log.children[i]?.querySelector('button').setAttribute('aria-current','step');
      summary.textContent='Step '+(i+1)+' · '+msg+' · '+shown.axes[2]+' '+value;
      cells.replaceChildren(...[a,b].map((values,index)=>{
        const line=element('span');
        line.append(element('b',shown.axes[index]+' '),exact(values));
        return line;
      }));
      state.canvas.setAttribute('aria-label',[shown.title,summary.textContent,shown.axes[0]+' '+exact(a),shown.axes[1]+' '+exact(b)].join('. '));
    };
    return {
      update(){
        const v=state.values;
        item=g.preview(state.item,v);
        rows=g.trace(item,v);
        last=-1;step=Math.min(step,rows.length-1);
        log.replaceChildren();
        const fragment=document.createDocumentFragment();
        for(const [j,row] of rows.entries()){
          const li=element('li'),b=element('button');
          b.append(element('strong',(j+1)+' · '+row[0]));
          for(let index=0;index<2;index++){
            const term=element('span');
            term.append(element('b',item.axes[index]+' '),exact(row[index+1]));
            b.append(term);
          }
          b.append(element('span',item.axes[2]+' '+row[3]));
          b.onclick=()=>jump(j);
          li.append(b);fragment.append(li);
        }
        log.append(fragment);
        code.textContent=g.source(item,v);
      },
      promptSettings(){
        return !extra.disabled&&extra.checked?'### Runnable JavaScript example\n\n'+g.excerpt(item,state.values):'';
      },
      saveView(){return {attach:extra.checked}},
      restoreView(view){extra.checked=view?.attach===true;syncAttachment()}
    };
  };
})();
