// Additional Lantern Run fixtures. They are pure functions of the visible inputs.
// They run with no browser APIs when the master skill is indexing this guide.
(() => {
  'use strict';
  const g=window.guide;
  const format=g.format;
  g.format=(f,v)=>!f[7]&&Math.abs(v)===1&&/^ (?:ticks|cells|seeds|points|pixels|reads|writes|samples)$/.test(f[5])
    ? v+f[5].slice(0,-1):format(f,v);
  const range=n=>Array.from({length:n},(_,i)=>i);
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const mean=xs=>sum(xs)/xs.length;
  const fmt=(n,d=1)=>Number(n.toFixed(d));
  const pct=(n,d=1)=>fmt(n*100,d)+'%';
  const ratio=(n,total)=>n+' of '+total;
  const note=(name,label,value)=>[name,label,value,null];
  const check=(name,want,got,ok=want===got)=>[name,want,got,ok];
  const report=(summary,metric,rows,extra={})=>({summary,metric,rows,...extra});
  // A run consists of a label and an ordered array of cells. Cells can be
  // ordinary text or [text, tone] pairs. The row text explains the decision
  // so an assistive reader needs neither canvas access nor color perception.
  const strips=(caption,...tracks)=>({panel:{type:'strips',caption,tracks}});
  const paired=(caption,labels,a,b)=>({panel:{type:'paired',caption,labels,a,b}});
  const graph=(caption,nodes,edges)=>({panel:{type:'graph',caption,nodes,edges}});
  const perms=xs=>xs.length?xs.flatMap((x,i)=>perms(xs.filter((_,k)=>k!==i)).map(rest=>[x,...rest])):[[]];
  const subsets=(xs,k)=>k===0?[[]]:xs.flatMap((x,i)=>subsets(xs.slice(i+1),k-1).map(ys=>[x,...ys]));
  const unique=xs=>[...new Set(xs)];
  const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function shuffle(xs,random){
    const deck=xs.slice();
    for(let i=deck.length-1;i>0;i--){
      const k=Math.floor(random()*(i+1));
      [deck[i],deck[k]]=[deck[k],deck[i]];
    }
    return deck;
  }
  function lab({id,group,question,links,heading,evidence,experiment,controls,defaults,starting={},rows,model,...opts}){
    if(id in window.qaModels)throw Error('Duplicate QA lab '+id);
    const topics=g.series({group,question,links,heading,evidence,experiment,controls,defaults,selector:'Test',...opts,
      rows:rows.map(([key,title,why,limit,watch,request,verify,aliases])=>[key,title,why,limit,watch,request,aliases])});
    for(const [i,t] of topics.entries()){
      if(starting[i])starting[i].forEach((value,k)=>t.fields[k+1][3]=value);
      t.lab=id;
      t.verify=rows[i][6];
    }
    window.qaModels[id]=model;
  }
  window.qaSuite={lab,range,sum,mean,fmt,pct,ratio,note,check,report,strips,paired,graph,perms,subsets,unique,rng,shuffle};
})();
