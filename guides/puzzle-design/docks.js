// Matching studies. A row is a crate and each candidate is a dock.
// Use a complete assignment table as an independent support oracle.
(() => {
  'use strict';
  const q=window.quay,{name,range,act,count}=q;
  const {accent,mint,mist,chalk,night,apricot}=q.palette;
  const fixtures={
    filters:['1 12 234 34 345','23 123 34 24 245','123 123 12 24 145','23 12 34 45 45'],
    sets:['2 123 345 1345 1245','12 123 23 34 245','12 12 134 34 245','12 13 23 24 345','13 13 13 245 245'],
    search:['12345 13 13 24 45','12 234 34 23 345','234 13 2345 35 24','123 234 34 45 125']
  };
  const reverse=rows=>range(5).map(x=>range(5).filter(i=>rows[i].includes(x)));
  const show=rows=>rows.map((r,i)=>name(i)+' '+(r.map(j=>j+1).join('')||'none')).join(', ');
  const ids=range(5);
  q.domains=(study,m,a,b)=>{
    const bank=study==='hall'?'sets':study==='search'?'search':'filters';
    const board=fixtures[bank][study==='hall'?m:a];
    const shift=study==='hall'?a:b;
    const rows=board.split(' ').map(row=>Array.from(row,x=>(+x-1+shift)%5).sort((a,b)=>a-b));
    if(study==='hall'&&b)rows.reverse();
    return rows;
  };
  q.support=rows=>{
    const orders=q.permutations(5).filter(p=>p.every((x,i)=>rows[i].includes(x)));
    return {orders,allowed:rows.map((row,i)=>row.filter(x=>orders.some(p=>p[i]===x)))};
  };
  // For a binary "different" edge, a singleton only supports values other than
  // its own. An empty neighbor invalidates the whole domain on that edge.
  q.propagate=(rows,mode)=>{
    if(mode===3)return q.support(rows).allowed;
    let last=rows;
    if(mode)do{
      const next=last.map((row,i)=>row.filter(x=>last.every((r,j)=>i===j||r.some(y=>y!==x))));
      const change=next.some((r,i)=>r.length!==last[i].length);
      last=next;
      if(!change||mode===1)break;
    }while(true);
    return last;
  };
  // Visit compatible assignments only. A call records how many extensions
  // actually had to be tried to find a first witness or prove failure.
  q.search=(rows,policy,open=ids)=>{
    const trace=[];
    let first=null,failures=0;
    function descend(open,used){
      if(!open.length)return true;
      const available=rows.map(row=>row.filter(v=>!used.includes(v)));
      const size=i=>available[i].length;
      const loss=(i,v)=>open.filter(j=>j!==i&&available[j].includes(v)).length;
      const overlap=i=>q.sum(available[i].map(v=>loss(i,v)));
      const rank=i=>[0,size(i),-overlap(i),0][policy];
      const i=open.slice().sort((a,b)=>rank(a)-rank(b)||a-b)[0];
      const values=available[i].slice();
      if(policy===3)values.sort((a,b)=>loss(i,a)-loss(i,b)||a-b);
      if(!first)first={i,values,loss:values.map(v=>loss(i,v)),overlap:overlap(i)};
      for(const v of values){
        const move={i,v,ok:false};
        trace.push(move);
        if(descend(open.filter(j=>j!==i),[...used,v])){move.ok=true;return true}
        failures++;
      }
      return false;
    }
    const ok=descend(open,[]);
    return {ok,first,trace,failures};
  };
  q.hall=rows=>{
    const groups=[];
    for(const mask of range(32).slice(1)){
      const members=ids.filter(i=>mask&(1<<i));
      const docks=[...new Set(members.flatMap(i=>rows[i]))].sort();
      groups.push({members,docks});
    }
    return groups;
  };
  q.models.docks=(study,[m,a,b],log)=>{
    const origin=q.domains(study,m,a,b),choices=new Map(),used=new Set();
    const played=q.repeat(log,key=>{
      const i=Math.floor(key/10),x=key%10;
      if(!origin[i]?.includes(x)||choices.has(i)||used.has(x))return false;
      choices.set(i,x);used.add(x);return true;
    });
    const rows=origin.map((r,i)=>choices.has(i)?[choices.get(i)]:r.filter(x=>!used.has(x)));
    const {orders,allowed}=q.support(rows);
    const policy=study==='search'?m:0;
    const remaining=ids.filter(i=>!choices.has(i));
    const tree=q.search(rows,policy,remaining);
    const active=study==='filter'?q.propagate(rows,m):rows;
    const visible=study==='hall'&&m!==4?allowed:active;
    const removed=q.sum(rows.map(r=>r.length))-q.sum(visible.map(r=>r.length));
    const selected=remaining[0],solved=!remaining.length&&orders.length>0;
    let keyRows=[],keyDocks=[],lines=[],title='',gauge=0,max=0;
    if(study==='hall'){
      const subset=q.hall(rows);
      if(m===1){
        const uniqueDock=reverse(rows).findIndex(els=>els.length===1&&rows[els[0]].length>1);
        if(uniqueDock>=0){keyRows=reverse(rows)[uniqueDock];keyDocks=[uniqueDock]}
      }else{
        const size=[1,0,2,3,3][m];
        const candidate=subset.find(g=>g.members.length===size&&(m===4?g.docks.length<size:
          g.docks.length===size&&g.members.every(i=>rows[i].length<=(m===0?1:3)&&rows[i].length>=(m===0?1:2))));
        if(candidate){keyRows=candidate.members;keyDocks=candidate.docks}
      }
      title=['Single dock','One possible crate','Two reserved docks','Three reserved docks','Too few docks'][m];
      const claim=m===1?'Only one row reaches it':m===4?'More crates than docks':'These rows use the set';
      lines=keyRows.length?['Crates   '+keyRows.map(name).join(' + '),'Docks   '+keyDocks.map(i=>i+1).join(' · '),claim]:
        ['The choices changed','the original pattern.','Undo to inspect it.'];
      gauge=keyDocks.length;max=keyRows.length;
    }else if(study==='filter'){
      title=['Permit list','One pass','Repeat to stability','Whole-board support'][m];
      lines=['Candidates   '+q.sum(rows.map(r=>r.length)),'Removed   '+removed,
        'Still impossible   '+q.sum(active.map((r,i)=>r.length-allowed[i].length))];
      gauge=removed;max=q.sum(rows.map(r=>r.length));
    }else{
      title=['First unfilled row','Fewest choices','Most overlap','Least disruption'][m];
      const {first,trace}=tree;
      lines=['First probe   '+(first?.values.length?name(first.i)+(first.values[0]+1):'None'),
        'Probes   '+trace.length,'Failed probes   '+tree.failures];
      gauge=tree.failures;max=tree.trace.length;
    }
    const trial=[...choices].map(([i,x])=>name(i)+(x+1)).join(' · ');
    const total=count(orders.length,'matching')+' left';
    const foot=!orders.length?'No full match · undo or edit':solved?'All five crates assigned':'Choose a dock for '+name(selected);
    const status=foot+'. '+total+'. A dot marks a dock outside that row’s list.';
    const hint=!orders.length?'No complete assignment fits. '+(choices.size?'Undo the last choice.':'Three crates share only two docks. Change the rule to make a solvable board.'):
      solved?'Each dock is filled once. Undo to see which choices were forced.':
      'For '+name(selected)+', '+(allowed[selected].length===1?'only dock '+(allowed[selected][0]+1)+' belongs to a complete matching.':
        'any of docks '+allowed[selected].map(j=>j+1).join(', ')+' can lead to a finish.');
    return {study,m,station:'Freight · five docks',rows,choices,selected,allowed,visible,tree,keyRows,keyDocks,lines,title,gauge,max,played,trial,foot,total,hint,status,
      buttons:ids.map(x=>act(selected===undefined?x:10*selected+x,'Dock '+(x+1),!!rows[selected]?.includes(x))),
      read:'Each crate needs its own dock. The remaining permits are '+show(rows)+'. '+(trial?'Chosen '+trial+'.':'No assignments yet.'),
      debug:title+'. '+lines.join('. ')+'. The full matching supports '+show(allowed)+'.'};
  };

  q.paint.docks=(k,r,inspect)=>{
    const {box,oval,line,word,teal,ink,rust}=k;
    word('Crate',37,87,16,mint,650);
    for(let i=0;i<5;i++){
      const target=inspect&&r.keyDocks.includes(i),x=138+60*i;
      if(target)box(x-24,65,48,29,accent,5);
      word(i+1,x,86,17,target?night:mist,700,'center');
    }
    for(let i=0;i<5;i++){
      const y=122+i*45,active=r.selected===i;
      if(active)box(29,y-19,396,39,'#295362',7);
      word((active?'› ':'')+name(i),63,y+7,20,inspect&&r.keyRows.includes(i)?accent:chalk,700,'center');
      for(let j=0;j<5;j++){
        const x=138+60*j,granted=r.rows[i].includes(j),removed=inspect&&!r.visible[i].includes(j);
        if(!granted)oval(x,y,2,2,'#75949d');
        else if(r.choices.has(i)){box(x-18,y-15,36,30,accent,5);word('✓',x,y+7,20,night,700,'center')}
        else if(removed){
          line([[x-8,y-8],[x+8,y+8]],apricot,2.4);
          line([[x-8,y+8],[x+8,y-8]],apricot,2.4);
        }else{
          const hot=inspect&&r.keyRows.includes(i)&&r.keyDocks.includes(j);
          oval(x,y,11.5,11.5,hot?accent:mint);
          if(inspect&&r.study==='search'&&r.tree.first?.i===i&&r.tree.first.values[0]===j)
            oval(x,y,16,16,null,accent,2.5);
        }
      }
    }
    word('●  allowed     '+(inspect?'×  ruled out     ':'')+'✓  assigned',36,364,16,mist,600);
    word(r.title,467,86,18,teal,650,'left',219);
    if(!inspect){
      ['Assign each crate','to one unused dock.','Use Hint for the next','safe choice.'].forEach((a,i)=>word(a,468,133+26*i,17,ink));
      return;
    }
    r.lines.forEach((s,i)=>word(s,468,128+29*i,17,ink,600,'left',218));
    if(r.study==='search'){
      word('Solver trial order',468,234,15,teal,650);
      r.tree.trace.slice(0,12).forEach(({i,v,ok},j)=>{
        const x=468+(j%4)*55,y=248+Math.floor(j/4)*34;
        box(x,y,46,29,ok?'#d4eee2':'#fae0d0',5);
        word(name(i)+(v+1),x+23,y+20,15,ok?teal:rust,650,'center');
      });
      word('Orange trials backtrack',469,372,14,rust,550);
    }else{
      word(r.study==='hall'?'Docks against crates':'Removed from permits',468,239,15,teal,650);
      const n=Math.max(1,r.gauge,r.max);
      box(468,256,216,16,'#e1e9e5',5);
      if(r.gauge)box(468,256,216*r.gauge/n,16,r.gauge<r.max&&r.study==='hall'?rust:teal,5);
      word(r.gauge+' of '+r.max,468,300,19,ink,650);
      word('Try a move. Watch which',468,343,15,ink);
      word('docks stay available.',468,366,15,ink);
    }
  };
})();
