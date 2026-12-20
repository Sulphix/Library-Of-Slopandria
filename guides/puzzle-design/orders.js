// A ticket's index is a slot and its value is the crate in that slot.
// Feasibility always compares against complete, distinct permutations.
(() => {
  'use strict';
  const q=window.quay,{name,range,act,count}=q;
  const {accent,mint,mist,chalk,night,apricot}=q.palette;
  q.permutations=q.memo(n=>{
    const orders=[];
    function extend(prefix){
      if(prefix.length===n)orders.push(prefix);
      else for(let i=0;i<n;i++)if(!prefix.includes(i))extend([...prefix,i]);
    }
    extend([]);return orders;
  });
  const manifests=[[2,4,0,1,3,5],[1,3,4,2,0,5],[3,0,1,5,2,4],[4,2,5,3,1,0]];
  q.manifest=(n,seed)=>manifests[seed].filter(i=>i<n);
  const rule=(title,body,ok)=>({title,body,ok});
  const fix=(a,x)=>rule('Place',name(a)+' in '+(x+1),p=>p[x]===a);
  const left=(a,b)=>rule('Order',name(a)+' before '+name(b),p=>p.indexOf(a)<p.indexOf(b));
  const near=(a,b)=>rule('Next to',name(a)+' touches '+name(b),p=>Math.abs(p.indexOf(a)-p.indexOf(b))===1);
  function ticket(study,m,[a,b,c,d,e]){
    const [A,B,C,D,E]=[a,b,c,d,e].map(name);
    if(study==='place')return [
      fix(a,0),
      rule('Exclude',A+' outside slot 4',p=>p[3]!==a),
      rule('Either',A+' in 1 or 3',p=>p[0]===a||p[2]===a),
      rule('Boundary',A+' at either end',p=>p[0]===a||p.at(-1)===a)
    ][m];
    if(study==='order')return [
      left(a,b),near(a,b),
      rule('Gap','One slot between '+A+' and '+C,p=>Math.abs(p.indexOf(a)-p.indexOf(c))===2),
      rule('Inside',B+' between '+A+' and '+D,p=>(p.indexOf(a)-p.indexOf(b))*(p.indexOf(d)-p.indexOf(b))<0),
      rule('Successor',B+' just after '+A,p=>p.indexOf(b)===p.indexOf(a)+1)
    ][m];
    if(study==='logic')return [
      rule('Both',A+' first AND '+B+' second',p=>p[0]===a&&p[1]===b),
      rule('Inclusive',A+' first OR '+B+' last',p=>p[0]===a||p.at(-1)===b),
      rule('Exclusive',A+' first XOR '+B+' last',p=>(p[0]===a)!==(p.at(-1)===b)),
      rule('One way','If '+A+' first then '+B+' second',p=>p[0]!==a||p[1]===b),
      rule('Both ways',A+' first iff '+B+' second',p=>(p[0]===a)===(p[1]===b))
    ][m];
    if(study==='quota'){
      const howMany=p=>p.slice(0,3).filter(i=>[a,b,d].includes(i)).length;
      return rule('In first 3',[A,B,D].join('')+' in 1–3   '+['≥ 2','≤ 2','= 2'][m],p=>{
        const z=howMany(p);
        return [z>=2,z<=2,z===2][m];
      });
    }
    if(study==='math'){
      const text=[A+' + '+C+' = 4',D+' − '+B+' = 2',C+' × '+D+' = 12',D+' = 2 × '+B][m];
      return rule('Slot math',text,p=>{
        const x=i=>p.indexOf(i)+1;
        return [x(a)+x(c)===4,x(d)-x(b)===2,x(c)*x(d)===12,x(d)===2*x(b)][m];
      });
    }
    throw Error('Order book '+study);
  }

  // Every subset of this small deck is cheap enough to verify exactly.
  function minimize(deck,all,method){
    const first=range(deck.length);
    const valid=indices=>all.filter(p=>indices.every(i=>deck[i].ok(p))).length===1;
    let tested=0;
    if(method==='greedy'){
      let keep=first;
      for(const skip of [...first].reverse()){
        const next=keep.filter(i=>i!==skip);
        tested++;
        if(valid(next))keep=next;
      }
      return {keep,tested};
    }
    const candidates=range(2**deck.length).map(b=>first.filter(i=>b&(1<<i))).sort((a,b)=>a.length-b.length);
    for(const keep of candidates){
      tested++;
      if(valid(keep))return {keep,tested};
    }
    throw Error('No unique clue set');
  }
  q.minimize=minimize;
  q.orderDeck=q.memo((study,m,pattern,amount)=>{
    const special=['proof','strip','feedback'].includes(study);
    const n=special?amount:5,d=q.manifest(n,pattern),[a,b,c,j,e]=d;
    const all=q.permutations(n);
    const full=range(n-1).map(i=>left(d[i],d[i+1]));
    let clues,section='Rules in play',lines,read='',tested=0;
    if(study==='proof'){
      const fixed=range(n-2).map(i=>fix(d[i],i));
      clues=m===0?[...fixed,fix(d[n-1],0)]:m===1?fixed:[...fixed,fix(d[n-2],n-2)];
      section=['Clash on slot 1','Two versions fit','One version fits'][m];
    }else if(study==='strip'){
      const block=(from,length)=>rule('Run',d.slice(from,from+length).map(name).join('')+' at '+(from+1)+(length>1?'–'+(from+length):''),
        p=>p.slice(from,from+length).every((x,i)=>x===d[from+i]));
      const deck=[...full,block(0,2),block(3,n-3)];
      const result=m===0?{keep:range(deck.length),tested:0}:minimize(deck,all,m===1?'greedy':'minimum');
      clues=result.keep.map(i=>deck[i]);tested=result.tested;
      section=['Keep all tickets','Drop from last','Try shortest first'][m];
      lines=deck.map((r,i)=>[r.body,result.keep.includes(i)]);
      read='The original ticket list is '+deck.map(r=>r.body).join(', ')+'. '+tested+' candidate subsets tested.';
    }else if(study==='feedback'){
      // An immediate-successor chain that can fail before either endpoint is placed.
      clues=range(n-1).map(i=>rule('Neighbor',name(d[i+1])+' just after '+name(d[i]),p=>p.indexOf(d[i+1])===p.indexOf(d[i])+1));
      section=['Finish to check','Check placed pairs','Check all futures'][m];
    }else{
      const primary=ticket(study,m,d);
      clues=[primary,...[near(j,e),left(c,j),left(b,e),fix(c,2)].slice(0,amount)];
      section=primary.title+' ticket';
      if(study==='quota')read='Count how many of the three named crates are in the first three slots. ';
      if(study==='math')read='Use the one-based slot numbers of the named crates. ';
      if(study==='logic')read='OR includes both. XOR admits exactly one. The abbreviation iff means if and only if. ';
    }
    const answers=all.filter(p=>clues.every(rule=>rule.ok(p)));
    return {n,d,all,clues,answers,section,lines,read,tested};
  });

  q.models.orders=(study,v,log)=>{
    const [m,pattern,amount]=v;
    const {n,d,clues,answers,section,lines,read,tested}=q.orderDeck(study,m,pattern,amount);
    const ids=range(n),prefix=[];
    const played=q.repeat(log,i=>{
      if(!ids.includes(i)||prefix.includes(i))return false;
      prefix.push(i);return true;
    });
    const remain=answers.filter(row=>prefix.every((id,i)=>id===row[i]));
    const cells=ids.map(i=>ids.map(j=>remain.filter(row=>row[j]===i).length));
    const k=prefix.length;
    const acceptable=ids.filter(i=>cells[i][k]>0);
    const trial=k?prefix.map(name).join(' · '):'';
    const local=study==='feedback'&&clues.some((r,i)=>{
      return prefix.includes(d[i])&&prefix.includes(d[i+1])&&!r.ok(prefix);
    });
    const complete=k===n,correct=complete&&remain.length>0;
    const gate=study==='feedback'&&!complete&&m<2;
    const showError=!gate?!remain.length:m===1&&local;
    const total=gate?(m?local?'Broken pair':'No broken pair':'Verdict held'):count(remain.length,'order')+' left';
    const hint=!answers.length?'The ticket list itself conflicts. Check the first and last rules before trying placements.':
      !remain.length?'This prefix cannot finish. Undo until a prefix has support.':
      correct?'All rules pass. Try removing a clue and test whether the same arrangement is still forced.':
      'Slot '+(k+1)+' can take '+acceptable.map(name).join(' or ')+'. '+(acceptable.length===1?'Every valid completion agrees.':'Each option has at least one complete witness.');
    const foot=!answers.length?'Contradictory clues':correct?'All crates placed':showError?'No finish · undo a move':k===n?'Check your order':'Choose the crate for slot '+(k+1);
    const status=(showError?'No finish. Undo a move. ':correct?'Solved. ':k===n?'Check this lineup. ':'Choose a crate for slot '+(k+1)+'. ')+
      (answers.length?total+'.':'The tickets conflict before play starts. Change the rule.');
    return {study,m,n,played,gate,prefix,remain,cells,station:'Pier · '+['Dawn','Noon','Dusk','Night'][pattern],section,clues,lines,tested,trial,foot,total,hint,status,showError,
      buttons:ids.map(i=>act(i,name(i),!prefix.includes(i))),
      read:read+'Place each crate once, from left to right. Tickets read '+clues.map(r=>r.body).join(', ')+'. '+(trial?'Placed '+trial+'.':'All slots empty.'),
      debug:gate?'This check waits for more moves.':k===n?'The final arrangement is '+(correct?'valid.':'invalid.'):
        'Complete witnesses for the next slot '+ids.map(i=>name(i)+' '+cells[i][k]).join(', ')+'.'};
  };

  q.paint.orders=(k,r,inspect)=>{
    const {box,word,line,teal,ink,rust}=k;
    const n=r.n,w=382/n;
    word('Slot order',36,87,18,mint,650);
    word(r.prefix.length+' of '+n+' placed',417,87,15,mist,500,'right');
    for(let i=0;i<n;i++){
      const x=36+i*w,chosen=r.prefix[i];
      if(chosen==null){
        const next=i===r.prefix.length;
        box(x,104,w-6,64,next?'#384f4f':'#244854',7,next?accent:'#56737d',next?2:1);
        word(next?'?':'·',x+w/2-3,135,22,next?accent:mist,600,'center');
        word(i+1,x+w/2-3,157,14,mist,550,'center');
      }else q.card(k,x,104,w-6,64,name(chosen),i+1,true);
    }
    const allowed=inspect&&!r.gate;
    if(allowed){
      word('Full orders per placement',36,201,15,mint,600);
      const h=156/n;
      for(let i=0;i<n;i++){
        const y=212+i*h;
        for(let j=0;j<n;j++){
          const a=r.cells[i][j],forced=a>0&&a===r.remain.length;
          box(36+j*w,y,w-6,h-4,a?forced?accent:'#276462':'#244854',4);
          word(name(i)+' '+(a||'·'),33+(j+.5)*w,y+h*.63,Math.min(15,h*.58),a?forced?night:chalk:'#91aeaf',a?650:500,'center');
        }
      }
    }else{
      const title=r.gate?r.section:'Read the tickets';
      word(title,36,216,20,r.showError?apricot:mint,700);
      word(r.gate&&r.m===0?'Submit by filling the final slot.':r.gate?'Only check pairs already placed.':'Use each crate exactly once.',36,252,16,chalk);
      for(let i=0;i<n;i++){
        const x=36+i*w,off=r.prefix.includes(i);
        box(x,279,w-6,57,off?'#224751':chalk,6);
        word(name(i),x+w/2-3,317,23,off?'#87a2a3':night,650,'center');
      }
    }
    word(r.section,468,88,18,teal,650,'left',222);
    const lines=r.lines||r.clues.map(c=>[c.body,true]);
    for(const [i,[msg,on]] of lines.entries()){
      const y=105+i*34;
      box(465,y,224,29,on?i===0?'#f9e5bf':'#e6efeb':'#f0efea',5);
      word(on?'✓':'×',479,y+21,15,on?teal:rust,700);
      word(msg,500,y+21,16,on?ink:'#727b7a',on?640:500,'left',182);
      if(!on)line([[500,y+15],[677,y+15]],'#938679',1.3);
    }
    if(r.study==='strip'){
      word(r.clues.length+' kept · '+r.tested+' trials',466,373,15,teal,650);
    }else{
      const y=122+lines.length*34;
      const caption=r.study==='quota'?['Count named crates','in the first three slots.']:
        r.study==='logic'?['XOR means exactly one.','iff means both ways.']:
        r.study==='math'?['Letters stand for','their slot numbers.']:
        ['Crates go left to right.','Use each letter once.'];
      word('How to read',468,y,15,teal,650);
      caption.forEach((s,i)=>word(s,468,y+25+i*21,15,ink,500,'left',224));
    }
  };
})();
