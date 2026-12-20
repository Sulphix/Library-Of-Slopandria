(() => {
  const format=v=>typeof v==='boolean'?(v?'Yes':'No'):String(v);
  const describe=r=>[r.summary,r.metric,...(r.panel?[r.panel.caption]:[]),...r.rows.map(([label,expect,actual,ok])=>
    label+' · '+(ok===null?expect+' '+format(actual):'expected '+format(expect)+', got '+format(actual)))].join('. ');
  window.testingTools=state=>{
    if(state.before)return;
    const run=document.createElement('div'),live=document.createElement('output');
    run.className='row';
    function button(label,value){
      const b=document.createElement('button');
      b.textContent=label;
      b.onclick=()=>{
        const slider=document.getElementById('slider2');
        slider.value=value();
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      };
      run.append(b);
      return b;
    }
    button('Restart run',()=>0);
    const advance=button('Advance',()=>state.values[2]+1);
    const listen=document.createElement('button');
    let audio=null,playing=null;
    listen.textContent='Listen · 1 second';
    const stop=()=>{playing?.stop();playing=null};
    listen.onclick=async()=>{
      const values=state.values.slice();
      const {samples,hz}=window.qaModels.signal(...values).panel;
      try{
        audio??=new AudioContext();
        await audio.resume();
        if(state.item.lab!=='signal'||values.some((v,i)=>v!==state.values[i]))return;
        stop();
        const buffer=audio.createBuffer(1,samples.length,hz);
        buffer.getChannelData(0).set(samples);
        const gain=audio.createGain(),now=audio.currentTime;
        gain.gain.setValueAtTime(0,now);
        gain.gain.linearRampToValueAtTime(.075,now+.01);
        gain.gain.setValueAtTime(.075,now+.99);
        gain.gain.linearRampToValueAtTime(0,now+1);
        gain.connect(audio.destination);
        playing=audio.createBufferSource();
        playing.buffer=buffer;playing.loop=true;playing.connect(gain);
        playing.start();playing.stop(now+1);
      }catch{listen.textContent='Audio preview unavailable';listen.disabled=true}
    };
    state.tools.append(run,listen,live);
    return {promptSettings(){
      const sample=window.qaModels[state.item.lab](...state.values);
      return 'Synthetic example only. Verify against the actual game. '+describe(sample);
    },deactivate:stop,dispose(){stop();audio?.close()},update(){
      const lab=state.item.lab;
      stop();
      listen.hidden=lab!=='signal';
      const r=window.qaModels[lab](...state.values);
      run.hidden=!r.game;
      run.style.display=r.game?'flex':'none';
      if(r.game){
        const {actions,end}=r.game;
        advance.disabled=end>=(state.values[0]===0?1:6);
        advance.textContent=advance.disabled?'Run complete':'Next · '+actions[end+1];
      }
      live.textContent=describe(r);
    }};
  };

  function lantern(k,game){
    const {box,oval,line,word,ink,teal,gold,paper,gradient}=k;
    box(20,101,680,148,gradient(0,101,0,249,'#163643','#408578'),10);
    oval(627,142,24,24,'#f8e5b3');
    for(let i=0;i<18;i++){
      const x=38+37*i,top=119+((i*37)%57);
      line([[x-18,203],[x,top],[x+22,203]],'#234b4d',1,'#234b4d');
    }
    for(let i=0;i<7;i++){
      const x=77+94*i;
      box(x-44,191,88,23,'#112834',4);
      box(x-44,191,88,7,i<=game.pos?'#abd599':'#699487',3);
      if(i===2&&game.end<2){
        oval(x-6,165,8,8,null,gold,5);line([[x+2,165],[x+20,165],[x+20,173]],gold,5);
      }
      if(i===3){line([[x-23,190],[x-23,127]],paper,3);box(x-22,127,29,18,gold)}
      if(i===5){
        box(x-32,132,64,59,'#90a49c',5);
        box(x-22,143,44,48,ink,4);
        if(game.pos<5)for(let j=-1;j<2;j++)box(x+j*14-3,143,6,48,'#bbcbc0');
      }
      word(game.actions[i],x,236,16,i===game.attempted?'#ffde90':paper,650,'center',88);
    }
    const p=77+94*game.pos;
    box(p-14,161,28,29,'#dd623a',3,ink,2);
    box(p-18,138,36,32,'#f39c4d',8,ink,2);
    box(p-10,148,25,14,ink,4);
    for(const x of [p-3,p+7])box(x,151,4,7,paper);
    if(game.keys)oval(p+21,177,7,10,'#ffe17b',ink,2);
  }

  window.testingPaint=(k,item,v,t,state)=>{
    const {box,word,line,oval,head,foot,ink,teal,rust,gold,paper}=k;
    const r=window.qaModels[item.lab](...v);
    const muted='#526569';
    const blocked=window.guide.inactive(item,v);
    const settings=item.fields.map((f,i)=>blocked[i]?null:f[0]+'  '+window.guide.format(f,v[i])).filter(Boolean).join('     /     ');
    head('LANTERN RUN    •    TEST LAB','Synthetic example');
    box(20,53,680,39,'#dbe9df',6);
    word(settings,35,79,17,teal,700,'left',650);
    let start=108;
    if(r.panel){window.qaSuite.paint(k,r.panel);start=258}
    if(r.game){lantern(k,r.game);start=259}
    if(r.plot){
      const {plot,limit,bad,ticks}=r;
      const max=Math.max((limit||0)*1.12,...plot,1);
      const y=n=>247-119*n/max;
      const w=636/plot.length;
      word(r.caption,30,118,16,ink,600);
      plot.forEach((n,i)=>{
        const danger=bad?bad[i]:n>limit;
        box(30+i*w,y(n),w*.87,Math.max(3,247-y(n)),danger?rust:teal,1);
        if(ticks?.includes(i))oval(30+(i+.5)*w,y(n),5,5,gold,ink,2);
      });
      if(!ticks&&limit!=null){
        line([[30,y(limit)],[666,y(limit)]],ink,1.5);
        word(+limit.toFixed(2),698,y(limit)+6,15,ink,700,'right',31);
      }
      start=258;
    }
    if(r.map){
      const {cells,seen,width}=r.map;
      cells.forEach((s,i)=>{
        const x=35+(i%width)*34,y=101+Math.floor(i/width)*26;
        box(x,y,32,24,s==='#'?ink:seen.has(i)?teal:'#d1dad5',2);
        if(i===0||i===71)word(i?'E':'S',x+16,y+18,16,seen.has(i)?paper:ink,700,'center');
      });
      ['S   Start','E   Exit','Wall','Visited','Unseen'].forEach((s,i)=>{
        box(478,112+29*i,19,19,[teal,gold,ink,teal,'#d1dad5'][i],3);
        word(s,510,128+29*i,17,ink,650);
      });
      start=265;
    }
    if(r.shots){
      r.shots.forEach((img,j)=>{
        const x=45+j*221;
        word(['Approved','Candidate','Difference'][j],x,121,17,ink,700);
        img.forEach((n,i)=>box(x+i%18*10,131+Math.floor(i/18)*10,10,10,
          j===2?(n<0?gold:n?rust:'#d3e2da'):'rgb('+n+','+n+','+n+')'));
      });
      start=260;
    }
    if(r.preview){
      const {text,grey,wrap}=r.preview;
      box(36,111,650,135,'white',5);
      const c=k.c;
      c.save();c.font='25px monospace';c.fillStyle='rgb('+grey+','+grey+','+grey+')';
      c.beginPath();c.rect(51,134,c.measureText('M').width*20,wrap?72:36);c.clip();
      c.fillText(text,51,160);
      if(wrap)c.fillText(text.slice(20),51,195);
      c.restore();
      box(46,132,c.measureText('M').width*20+10,wrap?76:40,null,3,muted,1);
      word('20-character box',667,181,17,ink,650,'right',200);
      start=256;
    }
    if(r.timeline){
      r.timeline.forEach(([label,at,length],i)=>{
        const y=117+i*45;
        word(label,35,y+19,17,ink,650);
        if(length)box(177+at*.47,y,length*.47,25,[teal,ink,rust][i],4);
        else word('Dropped',189,y+19,17,rust,700);
      });
      if(r.marker!==false)line([[294.5,102],[294.5,241]],gold,3);
      start=252;
    }
    if(r.matrix){
      const {suite,defect}=r.matrix;
      for(let j=0;j<8;j++){
        const x=33+j*82;
        box(x,104,75,116,suite.includes(j)?teal:'#dee5df',5,j===defect?rust:null,4);
        [j,j&4?'Linux':'Win',j&2?'Pad':'Keys',j&1?'High':'Low'].forEach((s,i)=>word(s,x+37,128+26*i,16,suite.includes(j)?paper:ink,650,'center'));
      }
      word('Filled tiles run in this suite. The outline marks the faulty setup.',35,244,16);
      start=257;
    }
    const h=(398-start)/r.rows.length;
    r.rows.forEach(([label,want,got,ok],i)=>{
      const y=start+i*h, tone=ok===null?ink:ok?teal:rust;
      box(20,y,680,h-5,ok===null?'#e7e9e3':ok?'#dcebe1':'#f6dfd3',5);
      const base=y+h/2+4;
      word(label,36,base,18,ink,650,'left',205);
      word((ok===null?'':'Want ')+format(want),252,base,16,muted,550,'left',178);
      word((ok===null?'':ok?'Pass · ':'Fail · ')+format(got),681,base,18,tone,700,'right',235);
    });
    foot(r.summary,r.metric);
    state.canvas.setAttribute('aria-label',item.title+'. '+settings+'. '+describe(r));
  };
})();
