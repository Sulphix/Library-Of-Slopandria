// A shared drawing kit for the illustration studies. The workbench scales a
// 720 × 460 design to its 1440 × 920 export. Keep the two units separate.
(() => {
  const g=window.guide;
  const deg=Math.PI/180, tau=2*Math.PI;
  const mix=(a,b,t)=>a+(b-a)*t;
  function random(seed=37){
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function within(c,x,y,draw,angle=0,sx=1,sy=sx){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);
    try{draw()}finally{c.restore()}
  }
  function pane(k,x,y,w,h,fill,draw,r=6){
    k.c.save();k.box(x,y,w,h,fill,r);k.c.clip();
    try{draw()}finally{k.c.restore()}
  }
  function series(spec){
    // Keep instructions for the reader separate from verification on another project.
    const rows=spec.rows.map(([id,title,why,limit,watch,prompt,check,aliases])=>
        [id,title,why,limit,watch,prompt,aliases]);
    const items=g.series({...spec,rows});
    items.forEach((s,i)=>s.verify=spec.rows[i][6]);
    return items;
  }
  const muted='#536769', ivory='#fffaf0', blue='#337a86', orange='#dc6b39';
  g.illustrator={deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange};
})();
