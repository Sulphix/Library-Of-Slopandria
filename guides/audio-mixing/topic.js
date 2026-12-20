// The same deterministic samples feed the graphs, listen buttons and tests.
// No AudioContext or document is needed to read the lessons with the master skill.
(() => {
  'use strict';
  window.atlas({
    title:'Audio mixing & acoustics', chapters:[],
    description:'Follow an original mix of keys, bass, chimes and percussion from individual tracks to the listener.',
    scope:'All signals are original synthetic examples at 48 kHz. Values are starting points for these experiments. Plots measure the floating-point mix before playback trim. Room studies isolate selected sound paths and use 343 metres per second. They cannot predict a particular room, device or listener.',
    paint:(...args)=>window.guide.drawMix(...args),
    setup:state=>window.guide.mountAudio(state)
  });
  const g=window.guide;
  g.intro='Listen to Source and Result at the same point in the loop. Pin a version to hear Before as well. Measurements use the mix before the quiet monitor trim. The samples, rooms and game events are synthetic.';

  function study({name,group,question,selector,choices,controls,links,heading,evidence,experiment,rows,model,code,pair}){
    const items=g.series({
      group,question,selector,choices,controls:controls.map(c=>c[0]),defaults:controls.map(c=>c[1]),
      links:links.split(' ').map(key=>{
        const link=g.bibliography[key];
        if(!link)throw Error('Missing audio source '+key);
        return link;
      }),
      heading,evidence,experiment,pair,rows:rows.map(r=>r.slice(0,6))
    });
    items.forEach((s,i)=>{
      s.mixKind=name;
      s.model=model;
      s.verify=rows[i][6];
      if(!s.verify)throw Error('Missing verification for '+s.id);
      if(code)s.code='Demo excerpt from guides/audio-mixing/ (may use local helpers).\n\n```js\n'+code.toString()+'\n```';
    });
    return items;
  }
  g.study=study;
})();
