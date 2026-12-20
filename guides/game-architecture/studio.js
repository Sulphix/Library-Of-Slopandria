// Every example is also a self-contained JavaScript function. The trace shown
// in the browser, the optional skill snippet and the master lookup share it.
(() => {
  'use strict';
  window.atlas({
    title:'Game programming patterns',
    description:'Follow a parcel through a small game called Dockside. Step through its code and see which order, value or identity changes.',
    scope:'All runs use original, deterministic fixtures. A step is one recorded observation. Work counts and toy memory diagrams explain the models and do not predict frame time. Run the same tests on your own engine and hardware.',
    animated:true,chapters:[],paint:(...args)=>window.guide.drawDepot(...args),
    setup:state=>window.guide.traceTools(state)
  });
  const g=window.guide;
  const seconds=.8;
  const cache=new WeakMap();
  g.trace=(item,v)=>{
    const key=v.join('|');
    const old=cache.get(item.model);
    if(old?.key===key)return old.rows;
    const rows=item.model(...v);
    cache.set(item.model,{key,rows});
    return rows;
  };
  g.source=(item,v)=>[
    '// '+item.title,
    '// Each row holds the event, '+item.axes.join(', ')+'.',
    item.model.toString().split('\n').map(line=>line.replace(/^  /,'')).join('\n'),
    'console.table('+item.model.name+'('+v.join(', ')+'));'
  ].join('\n');
  g.excerpt=(item,v)=>'\x60\x60\x60js\n'+g.source(item,v)+'\n\x60\x60\x60';
  g.timeline=(item,v)=>{
    const size=g.trace(item,v).length;
    return {step:seconds,length:seconds*size,label:n=>'Step '+(n+1)+' of '+size};
  };
  g.focusTime=g.openPausedAt=(item,v)=>(g.trace(item,v).length-1)*seconds;
  g.stepNumber=(rows,t)=>Math.min(rows.length-1,Math.floor(t/seconds+1e-7));
  g.lab=({model,axes,art='packets',refs,rows,choices,...study})=>{
    const topics=g.series({...study,choices,links:refs.split(' ').map(key=>{
      const link=g.bibliography[key];
      if(!link)throw Error('Unknown source '+key+' in '+study.group);
      return link;
    }),rows:rows.map(([id,title,why,limit,watch,prompt,verify,aliases])=>[
      id,title,why,limit,watch,prompt,aliases
    ])});
    topics.forEach((item,i)=>{
      item.verify=rows[i][6];
      item.axes=axes;item.art=art;item.model=model;
      item.code=g.excerpt(item,item.fields.map(f=>f[3]));
    });
  };
})();
