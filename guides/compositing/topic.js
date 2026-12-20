// A little comp bench. All examples operate on the same original plates.
(() => {
  'use strict';
  window.atlas({
    title:'Image compositing',
    description:'Launch a striped balloon over Anemone Sound. Separate the layers, read the mask and see how a single operation changes the join.',
    scope:'All plates and camera paths are synthetic. Each working plate measures 456 × 304 pixels. The lessons decode sRGB into linear RGB and store color multiplied by alpha unless a study states otherwise. Masks show channel values directly. A checkerboard stands for transparency. These bounded exercises illustrate mechanisms, and model settings are starting points for the examples.',
    animated:true,chapters:[],paint:(...args)=>window.guide.paintComp(...args),setup:state=>window.guide.inspectComp(state)
  });
  const g=window.guide;
  // Each lesson has a short independent verification task. Keep instructions
  // for inspecting the original shot out of the user's project checklist.
  g.study=({model,rows,moving=false,selector='Method',...meta})=>{
    const topics=g.series({...meta,selector,
      rows:rows.map(([id,title,why,limit,watch,apply,check,aliases])=>[id,title,why,limit,watch,apply,aliases])});
    topics.forEach((s,i)=>{
      s.verify=rows[i][6];
      s.moving=moving;
      s.model=model;
      if(!s.verify)throw Error('Missing verification for '+s.id);
    });
  };
  g.motion=s=>s.moving;
  g.timeline=()=>({length:4,step:1/24,label:f=>'Frame '+f+' of 95'});
  g.openPausedAt=g.focusTime=s=>s.moving?32/24:0;
  // A result always carries the actual intermediate field used in the model.
  g.result=(image,input,matte,note,stat,maskLabel='Matte',inputLabel='Source',guides)=>({
    image,input,matte,note,stat,maskLabel,inputLabel,guides
  });
})();
