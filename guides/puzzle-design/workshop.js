// The last lantern. A -> B means learning A can contribute to B.
// A discovery persists. Finishing the beacon ends the sequence immediately.
(() => {
  'use strict';
  const q=window.quay,{name,range,act,count,sum}=q;
  const {accent,mint,mist,chalk,night,apricot}=q.palette;
  const names=['Plan','Lens','Wick','Oil','Gear','Glass','Beacon'];
  const ids=range(7),list=bits=>ids.filter(i=>bits&(1<<i));
  const tag=bits=>list(bits).map(name).join(' · ')||'none';
  const bitset=s=>[...s].reduce((mask,ch)=>mask|1<<(ch.charCodeAt(0)-65),0);
  const links=spec=>spec.split(' ').map(str=>{
    const incoming=bitset(str.replace(/[^A-Z]/g,''));
    return {incoming,need:str.includes(':')?+str.split(':')[1]:list(incoming).length};
  });
  const fixtures={
    layout:['- A B C D E F','- - - - - - ABCDEF','- A A A A A BCDEF','- A B - D E CF','- A A BC D D EF'],
    joins:['- - - A B C DEF','- - - A B C DEF:2','- - - A B C DEF:1'],
    boot:['D A - B C E DF','CD:1 A - B C E DF','D A - B C E DF:1','- A - B C E DF'],
    trace:['- A A BC D D EF'],
    trim:['- A A ABC BD CD ADEF','- A A BC D D EF']
  };
  const radial=ids.slice(0,6).map(i=>[227+138*Math.cos(i*Math.PI/3),215+107*Math.sin(i*Math.PI/3)]);
  const points={
    chain:[[74,113],[220,113],[379,113],[379,220],[220,220],[74,220],[74,321]],
    fan:[[65,214],[219,93],[219,154],[219,215],[219,276],[219,337],[382,215]],
    open:[...radial,[227,215]],
    diamond:[[53,217],[136,148],[136,286],[218,217],[302,148],[302,286],[389,217]],
    round:[[114,193],[63,106],[109,310],[208,109],[217,310],[326,310],[373,201]],
    twin:[[57,141],[149,141],[240,141],[57,282],[149,282],[240,282],[367,213]],
    triple:[[88,106],[88,218],[88,325],[229,106],[229,218],[229,325],[376,218]]
  };
  const layouts={layout:['chain','open','fan','twin','diamond'],joins:['triple'],boot:['round'],trace:['diamond'],trim:['diamond']};
  const known=(state,i)=>!!(state&(1<<i));
  const valid=(rules,state)=>known(state,6)?[]:ids.filter(i=>!known(state,i)&&list(rules[i].incoming&state).length>=rules[i].need);
  // A set of discoveries may have many orders. Memoize by set, but sum
  // paths rather than distinct visited nodes when counting finish sequences.
  const analyze=q.memo((spec,start)=>{
    const rules=links(spec),seen=new Map();
    function visit(state){
      if(seen.has(state))return seen.get(state);
      const next=valid(rules,state);
      const children=next.map(i=>visit(state|(1<<i))).filter(d=>d.ways);
      const done=known(state,6);
      const result={
        ways:done?1:sum(children.map(c=>c.ways)),
        mandatory:done?state:children.length?children.reduce((mask,c)=>mask&c.mandatory,127):0,
        least:done?0:children.length?1+Math.min(...children.map(c=>c.least)):Infinity
      };
      seen.set(state,result);
      return result;
    }
    const root=visit(start);
    return {...root,states:seen.size};
  },500);
  function closure(rules,from,invert=false){
    let result=0;
    for(let i=0;i<7;i++)for(const target of ids){
      if(!(rules[target].incoming&(result|1<<from))&&invert)continue;
      if(invert)result|=1<<target;
      else if(target===from||known(result,target))result|=rules[target].incoming;
    }
    return result;
  }
  q.dependency={fixtures,bitset,links,valid,analyze,closure};
  q.models.workshop=(study,[m,k,pick],log)=>{
    const spec=fixtures[study][m]||fixtures[study][0],rules=links(spec);
    const layout=layouts[study][m]||layouts[study][0];
    const start=(1<<k)-1;
    let state=start;
    const played=q.repeat(log,i=>{
      if(!valid(rules,state).includes(i))return false;
      state|=1<<i;return true;
    });
    const next=valid(rules,state),info=analyze(spec,state),goal=known(state,6);
    const focus=rules[pick];
    const available=list(focus.incoming&state).length,need=focus.need;
    const ready=next.includes(pick);
    const rows=['Needs '+need+' of   '+tag(focus.incoming),name(pick)+' · '+(known(state,pick)?'known':ready?'ready':available+' found')];
    let highlights=focus.incoming;
    if(study==='trace'){
      highlights=[focus.incoming,closure(rules,pick),closure(rules,pick,true)][m];
      rows[0]=['Immediate needs','All earlier clues','Downstream clues'][m];
      rows[1]=tag(highlights);
    }
    const cycles=ids.filter(i=>known(closure(rules,i),i));
    const compulsory=info.mandatory&~state&63;
    const bottom=study==='boot'?'Loop · '+(cycles.map(name).join('–')||'none'):
      study==='trim'?sum(rules.map(r=>list(r.incoming).length))+' dependency arrows':
      study==='joins'?'Still essential · '+tag(compulsory):'Ready · '+tag(next.reduce((v,i)=>v|1<<i,0));
    const plain=rules.map(({incoming,need},i)=>name(i)+' '+names[i]+(incoming?' needs '+need+' of '+tag(incoming):' is a starting clue')).join('. ');
    const total=count(info.ways,'finish order');
    const foot=goal?'Beacon lit':!info.ways?'Beacon cannot be lit':next.length===1?'Only '+name(next[0])+' can be learned now':count(next.length,'choice')+' now';
    const trial=log.slice(0,played).map(name).join(' → ');
    const target=next.find(i=>analyze(spec,state|1<<i).least===info.least-1);
    const hint=goal?'Try a different starting clue. Compare the shortest order with the full set of possible orders.':
      !info.ways?'Finish the independent clues C, E and F. A, B and D still depend on each other. Supply A at the start to break the impasse.':
      'For one shortest finish, learn '+name(target)+' ('+names[target]+') now. It leaves '+(info.least-1)+' more '+(info.least===2?'step.':'steps.');
    return {study,m,layout,rules,station:'Lantern repair · finish G',state,start,goal,next,info,highlights,pick,rows,bottom,
      foot,total,played,trial,hint,
      buttons:ids.map(i=>act(i,name(i)+' '+names[i],next.includes(i))),
      status:goal?'Beacon lit. Undo to try another order.':'Learn an available clue to light G. '+(next.length?'Ready now '+next.map(name).join(', ')+'.':'No available clues.'),
      read:plain+'. Known '+tag(state)+'. '+(start?'Supplied at the start '+tag(start)+'.':''),
      debug:rows.join('. ')+'. '+bottom+'. '+count(info.states,'reachable set')+'. '+total+'.'};
  };
  // Curve shortcuts away from ordinary links. Never rely on color alone for
  // edge direction or completion state.
  function arrow(k,a,b,color,bend=0,width=2){
    const {c}=k,[x,y]=a,[X,Y]=b;
    const h=Math.atan2(Y-y,X-x);
    const cx=(x+X)/2-Math.sin(h)*bend,cy=(y+Y)/2+Math.cos(h)*bend;
    const t=Math.atan2(Y-cy,X-cx),ex=X-26*Math.cos(t),ey=Y-26*Math.sin(t);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    c.save();c.translate(ex,ey);c.rotate(t);
    k.line([[-8,-5],[0,0],[-8,5],[0,0]],color,2);
    c.restore();
  }
  q.paint.workshop=(k,r,inspect)=>{
    const {word,oval,box,teal,ink,rust}=k,xy=points[r.layout];
    word('• ready      ✓ known      G goal',36,79,15,mist);
    for(const [to,rule] of r.rules.entries()){
      for(const from of list(rule.incoming)){
        const relevant=inspect&&(r.study==='trace'&&r.m===2?from===r.pick||known(r.highlights,from):
          r.pick===to||r.study==='trace'&&r.m===1&&known(r.highlights,to));
        let bend=0;
        if(r.study==='trim'&&r.m===0){
          bend=({AD:45,BE:-57,CF:57,AG:-211,DG:46})[name(from)+name(to)]||0;
        }
        arrow(k,xy[from],xy[to],relevant?accent:known(r.state,from)?mint:'#87a8b1',bend,relevant?3:2);
      }
    }
    for(const i of ids){
      const [x,y]=xy[i],done=known(r.state,i),ready=r.next.includes(i),focus=i===r.pick;
      if(inspect&&(known(r.highlights,i)||focus))oval(x,y,26,26,null,focus?accent:mist,2);
      oval(x,y,21,21,done?mint:ready?accent:'#2b4d59',chalk,1.3);
      word(name(i),x,y+6,18,done||ready?night:chalk,700,'center');
      if(done||ready){
        oval(x+15,y-16,9,9,night,done?mint:accent,1.5);
        word(done?'✓':'•',x+15,y-11,13,done?mint:accent,700,'center');
      }
    }
    word(r.bottom,34,373,15,mist,600,'left',390);
    word(name(r.pick)+'   '+names[r.pick],467,88,19,teal,650);
    word(r.rows[0],467,118,16,ink,600,'left',219);
    word(r.rows[1],467,144,16,ink,600,'left',219);
    const last=r.rules[6];
    box(466,169,221,69,'#e4f0e9',7);
    word('G needs '+last.need+' of',478,195,16,teal,650);
    word(tag(last.incoming),478,220,17,ink,700,'left',191);
    if(inspect){
      word('Completion orders',468,267,15,teal,600);
      word(r.info.ways,468,309,36,r.info.ways?ink:rust,700);
      word(count(r.info.states,'reachable set'),468,339,15,ink);
      word(r.info.ways?'Shortest · '+count(r.info.least,'step'):'No finish available',468,365,15,ink);
    }else{
      word('Follow the arrows.',468,284,17,ink);
      word('Gold nodes are ready.',468,312,17,ink);
      word('Learn G to finish.',468,346,17,ink);
    }
  };
})();
