// Two resting seals. Only the reports below can be observed. The teaching
// solver does not consult the true pair when ranking the next question.
(() => {
  'use strict';
  const q=window.quay,{range,name,act,count,sum}=q;
  const {accent,mint,mist,chalk,night,apricot}=q.palette;
  const coves=range(6);
  const pairs=coves.flatMap(i=>coves.slice(i+1).map(j=>[i,j]));
  const zones=['AD','ABC','CF','ABDE','AEF','BCEF','BDF','ADF'];
  const files=['AD','AE','AC','BD','EF','DE','BF'];
  const fees=[[1,1,1,1,1,1,1,1],[1,1,4,2,2,3,4,2],[1,4,2,1,4,2,1,4]];
  const label=pair=>pair.map(name).join('');
  const report=(i,zone,mode)=>{
    const tally=pairs[i].filter(j=>zones[zone].includes(name(j))).length;
    return mode===0?Number(tally>0):mode===1?Number(tally===2):tally;
  };
  const divide=(candidates,zone,mode)=>{
    const bins=mode===2?[[],[],[]]:[[],[]];
    for(const i of candidates)bins[report(i,zone,mode)].push(i);
    const sizes=bins.map(b=>b.length),n=candidates.length;
    return {bins,sizes,largest:Math.max(...sizes),
      expected:sum(sizes.map(x=>n?x*x/n:0)),
      gain:sum(sizes.map(x=>x?-x/n*Math.log2(x/n):0))};
  };
  // Recursive minimization over the remaining informative tests. Any
  // previously used test is constant on a truthful branch and drops out.
  const plan=q.memo((ids,tariff,criterion)=>{
    if(ids.length<=1)return {at:-1,cost:0};
    let cost=Infinity,at=-1;
    for(const i of range(zones.length)){
      const split=divide(ids,i,2);
      if(split.largest===ids.length)continue;
      const tails=split.bins.map(b=>plan(b,tariff,criterion).cost);
      const total=fees[tariff][i]+(criterion==='worst'?Math.max(...tails):
        sum(tails.map((v,j)=>v*split.sizes[j]/ids.length)));
      if(total<cost-1e-10){cost=total;at=i}
    }
    return {cost,at};
  },3000);
  q.survey={zones,pairs,files,report,divide,plan,fees};
  q.models.survey=(study,[m,file,focus],log)=>{
    const test=study==='reading'?m:2;
    const fault=study==='fault',cost=study==='cost',tariff=cost?focus:0;
    const start=fault?focus:1;
    const answer=pairs.findIndex(duo=>label(duo)===files[file-1]);
    const used=new Set(range(start));
    const played=q.repeat(log,i=>{
      if(!zones[i]||used.has(i))return false;
      used.add(i);return true;
    });
    const clues=[...used].map(i=>{
      const truth=report(answer,i,test);
      return {i,value:fault&&i===0?(truth+1)%3:truth};
    });
    const discrepancies=range(pairs.length).map(i=>clues.filter(c=>c.value!==report(i,c.i,test)).map(c=>c.i));
    const ids=range(pairs.length).filter(i=>(!fault||m===0)?!discrepancies[i].length:m===1?
      discrepancies[i].every(v=>v===0):discrepancies[i].length<=1);
    const dots=coves.map(i=>ids.filter(j=>pairs[j].includes(i)).length);
    const names=test===2?['0','1','2']:['No','Yes'];
    const title=fault?['Accept every report','Discard AD','One report may err'][m]:cost?['Bits per minute','Mean time to finish','Worst time to finish'][m]:
      study==='split'?['Largest branch','Expected pairs left','Information gain'][m]:['Any seals present?','Are both present?','Number present'][m];
    const splits=zones.map((_,i)=>divide(ids,i,test));
    const scores=splits.map(({gain,largest,expected},i)=>cost?gain/fees[tariff][i]:study==='split'?[-largest,-expected,gain][m]:gain);
    const options=range(zones.length).filter(i=>!used.has(i)&&splits[i].largest<ids.length);
    let next=options.sort((a,b)=>scores[b]-scores[a]||a-b)[0]??-1;
    let value=null;
    if(cost&&m){
      const optimum=plan(ids,tariff,m===1?'average':'worst');
      next=optimum.at;value=optimum.cost;
    }
    const selected=fault?0:cost?Math.max(0,next):focus-1;
    const split=splits[selected];
    const bars=fault?[0,1,2].map(n=>discrepancies.filter(d=>Math.min(d.length,2)===n).length):split.sizes;
    const labels=fault?['None','1','2+']:names;
    const price=fees[tariff],paid=sum(log.slice(0,played).map(i=>price[i]));
    const total=count(ids.length,'pair')+' left';
    const trial=clues.map(c=>zones[c.i]+' '+names[c.value]).join(' · ');
    const official=files[file-1];
    const resolved=ids.length===1;
    const claimed=resolved?label(pairs[ids[0]]):'';
    const verdict=fault&&clues.length===zones.length?'True pair '+official:
      resolved?'One candidate · '+claimed:!ids.length?'Conflicting reports':fault?'Compare the reports':'Locate two seals in separate coves';
    const focusText=fault?'Disagreements':cost?(next<0?'All facts settled':zones[next]+' · '+price[next]+' min'):zones[selected]+' forecast';
    const metric=fault?'AD has a faulty report':cost?(next<0?'No trip needed':m===0?scores[next].toFixed(2)+' bits per minute':value.toFixed(2)+' min left'):
      study==='split'?[split.largest+' in largest group',split.expected.toFixed(2)+' left on average',split.gain.toFixed(2)+' bits'][m]:
      split.gain.toFixed(2)+' bits here';
    const hint=fault?'The first AD count is one above the truth, wrapping from 2 to 0. Check the same case after discarding AD.':
      resolved?'The only matching pair is '+claimed+'. Verify every report against it.':
      next<0?'No remaining survey separates these possibilities.':'Try '+zones[next]+'. Under this rule its possible report sizes are '+splits[next].sizes.join(', ')+'.';
    const status=(fault?'One report is suspect. ':test===2?'Each report counts seals in the named coves. ':test===1?'Yes means both seals are inside. ':'Yes means at least one seal is inside. ')+
      'Choose coves to survey. '+total+'. '+(resolved?verdict+'. ':'')+(cost?paid+' min spent.':'');
    const station='Seal watch · case '+file;
    return {study,m,station,played,trial,foot:verdict,total,hint,status,dots,ids,pairs,clues,labels,bars,title,focusText,metric,names,selected,next,paid,cost,fault,price,
      buttons:zones.map((s,i)=>act(i,s+(cost?' · '+price[i]+'m':''),!used.has(i))),
      read:'Two seals occupy different coves A to F. '+title+'. Reports '+trial+'. '+(fault&&clues.length===8?'True pair '+official+'.':''),
      debug:focusText+'. '+labels.map((l,i)=>l+' gives '+bars[i]).join(', ')+'. '+metric+'. Possible pairs '+ids.map(i=>label(pairs[i])).join(', ')+'.'};
  };

  function seal(k,x,y,body){
    const {oval,line}=k;
    oval(x,y+4,20,11,body);oval(x+11,y-6,10,9,body);
    oval(x+14,y-7,1.8,1.8,night);oval(x+20,y-3,2.4,1.8,night);
    line([[x-12,y+4],[x-24,y-5],[x-25,y+7]],body,4,body);
    line([[x-12,y+6],[x-25,y+12],[x-25,y+5]],body,4,body);
  }
  q.paint.survey=(k,r,inspect)=>{
    const {box,oval,line,word,teal,ink,rust}=k;
    word('Find two seals',36,86,19,mint,650);
    word(r.cost?r.paid+' min used':'Reports below',417,86,15,mist,550,'right');
    for(let i=0;i<6;i++){
      const x=34+i%3*130,y=101+Math.floor(i/3)*86;
      const selected=zones[r.selected].includes(name(i))&&(!r.cost||inspect&&r.next>=0);
      box(x,y,123,78,selected?'#2f6d73':'#224b5b',9,selected?accent:'#36616c',selected?2:1);
      const rock=inspect&&r.dots[i]?'#e1c385':'#96aaa4';
      oval(x+60,y+47,35,13,rock);
      oval(x+65,y+42,20,10,rock);
      line([[x+15,y+59],[x+36,y+54],[x+62,y+60],[x+90,y+55],[x+110,y+58]],'#8fcfc7',2);
      word(name(i),x+10,y+23,17,chalk,750);
      if(inspect){
        if(r.ids.length&&r.dots[i]===r.ids.length)seal(k,x+59,y+34,chalk);
        else word(r.dots[i],x+61,y+50,16,night,700,'center');
      }
    }
    word('Survey book',36,292,15,mint,650);
    for(let i=0;i<8;i++){
      const x=34+i%4*97,y=301+Math.floor(i/4)*34;
      const c=r.clues.find(z=>z.i===i);
      box(x,y,91,29,c?chalk:'#244854',5);
      word(zones[i],x+7,y+20,14,c?night:mist,600,'left',44);
      word(c?r.names[c.value]:'—',x+84,y+20,14,c?teal:mist,750,'right');
    }
    word(r.title,467,86,18,teal,700,'left',220);
    if(inspect){
      word(r.focusText,467,122,16,ink,600);
      const top=Math.max(1,...r.bars);
      for(const [i,n] of r.bars.entries()){
        const y=147+39*i;
        word(r.labels[i],467,y+15,14,ink);
        box(513,y,140,19,'#ebefe7',3);
        if(n)box(513,y,140*n/top,19,r.study==='split'&&r.m===0&&n===top?'#cf702a':'#2d7a70',3);
        if(n&&r.study==='split'&&r.m>0){
          const p=n/r.ids.length,measure=r.m===1?p:-p*Math.log2(p);
          box(513,y+21,140*measure,5,'#c5662e',2);
        }
        word(n,686,y+16,16,ink,650,'right');
      }
      word(r.metric,467,282,17,r.fault?rust:teal,700,'left',220);
      word(r.fault?'All 15 candidate pairs':r.cost?'Suggested next trip':
        r.study==='split'?['Orange · worst case','Orange · answer chance','Orange · share in bits'][r.m]:'Pairs per answer',467,311,15,ink);
      word('Island numbers count',467,348,15,ink,500);
      word('pairs using that cove.',467,368,15,ink,500);
    }else{
      ['Each island can hold','one seal at most.','Pick a survey to fill','the log below.','Try to isolate one pair.'].forEach((s,i)=>word(s,468,133+i*31,17,ink));
    }
  };
})();
