// An illustrated field notebook. Dimensions are drawing units unless indicated.
// The plant studies have no runtime dependencies beyond the shared offline atlas.
(() => {
  'use strict';
  window.atlas({
    title:'Plant & foliage design', animated:true, chapters:[],
    description:'Build an original plant from its outline, tiny details and branching rules, then inspect it at a distance or in moving air.',
    scope:'Original illustrations and procedural studies. Forms are idealized so you can isolate a trait. A shape is a drawing cue and rarely enough to identify a plant. Measurements are illustrative and the branching and motion models are for graphics.',
  });
  const g=window.guide;
  g.motion=item=>!!item.moves;
  const B=g.botany={};
  B.pi=Math.PI;B.tau=Math.PI*2;B.rad=Math.PI/180;
  B.mix=(a,b,t)=>a+(b-a)*t;
  B.blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  B.rand=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  B.step=([x,y],a,d)=>[x+Math.sin(a)*d,y-Math.cos(a)*d];
  B.distance=([x,y],[u,v])=>Math.hypot(u-x,v-y);
  B.rot=([x,y],a)=>[Math.cos(a)*x-Math.sin(a)*y,Math.cos(a)*y+Math.sin(a)*x];
  B.colors=['#193f3f','#1e6453','#3d8062','#659a61','#a4bc63','#ddcc64'];
  B.warm=['#743839','#a33f31','#ce583e','#e78643','#edb856','#f1dc84'];
  B.bark=['#473734','#604034','#79503a','#8e5e3d','#ab8060'];
  B.within=(k,x,y,a,fn,sx=1,sy=sx)=>{
    const c=k.c;
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);
    try {fn()}finally {c.restore()}
  };
  B.tint=(k,opacity,fn)=>{
    k.c.save();k.c.globalAlpha*=opacity;
    try{fn()}finally{k.c.restore()}
  };
  B.dash=(k,pts,stroke='#ad5835',width=1.6)=>{
    k.c.save();k.c.setLineDash([6,5]);k.line(pts,stroke,width);k.c.restore()
  };
  B.ring=(k,x,y,r,stroke='#b74b25',fill='#fff5cd')=>k.oval(x,y,r,r,fill,stroke,1.8);
  B.arrow=(k,x,y,u,v,col='#b64b2a')=>{
    k.line([[x,y],[u,v]],col,1.8);
    const a=Math.atan2(u-x,y-v);
    k.line([B.step([u,v],a-2.7,8),[u,v],B.step([u,v],a+2.7,8)],col,1.8);
  };
  B.curve=(k,a,m,b,width,col)=>{
    const c=k.c;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...m,...b);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  B.taper=(k,a,b,w,h,col)=>{
    const d=B.distance(a,b)||1,nx=(b[1]-a[1])/d,ny=(a[0]-b[0])/d;
    k.line([[a[0]+nx*w,a[1]+ny*w],[b[0]+nx*h,b[1]+ny*h],[b[0]-nx*h,b[1]-ny*h],
            [a[0]-nx*w,a[1]-ny*w],[a[0]+nx*w,a[1]+ny*w]],col,.65,col);
  };
  B.plate=(k,s,sub)=>{
    k.head(s.title,sub,k.gradient(0,0,410,460,'#fffaed','#f6f1de','#e9e9d5'));
    k.line([[24,52],[696,52]],'#cbd0ba',1);
  };
  B.frame=(k,x,y,w,h,fn)=>{
    const c=k.c;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    try {fn()}finally{c.restore()}
  };
  B.lens=(k,label,fn,detail='',r=107,x=564,y=214)=>{
    const c=k.c;
    k.oval(x,y+5,r+4,r+4,'#40553c26');
    k.oval(x,y,r+4,r+4,'#fffdf2','#9fa78d',1.2);
    k.oval(x,y,r,r,k.gradient(x-r,y-r,x+r,y+r,'#285859','#123037'));
    c.save();c.clip();c.translate(x,y);
    try{fn(r)}finally{c.restore()}
    k.word(label,x,85,16,k.teal,700,'center',244);
    if(detail)k.word(detail,x,363,17,k.ink,650,'center',257);
  };
  B.leader=(k,a,x=456,y=205)=>{
    B.dash(k,[a,[Math.max(a[0]+27,x-40),a[1]],[x,y]]);
    B.ring(k,...a,5);
  };
  B.ground=(k,y=367,w=416,x=233)=>{
    k.oval(x,y+4,w*.49,9,'#27484a15');
    k.line([[x-w/2,y],[x+w/2,y]],'#9fa98e',1.2);
  };
  B.notch=(k,x,y,r=5,col='#e9bb57')=>k.oval(x,y,r,r,col,'#512f26',1);
  B.scatter=(k,x,y,rx,ry,n,seed=5,colors=B.colors)=>{
    const rand=B.rand(seed);
    for(let i=0;i<n;i++){
      const a=rand()*B.tau,t=Math.sqrt(rand()),u=x+rx*t*Math.cos(a),v=y+ry*t*Math.sin(a);
      const ix=Math.max(0,Math.min(colors.length-1,Math.floor((.43+.4*rand()-.31*(v-y)/ry-.12*(u-x)/rx)*(colors.length-1))));
      k.oval(u,v,rx*(.15+.1*rand()),ry*(.1+.2*rand()),colors[ix],null,1,rand()*3);
    }
  };
  // A small leaf seen at branch scale. Angles start pointing up.
  B.lance=(k,x,y,a,length,width,palette=B.colors,mid=2,vein=false)=>{
    if(length<.1)return;
    const c=k.c,ca=Math.cos(a),sa=Math.sin(a);
    const tx=x+sa*length,ty=y-ca*length;
    for(const sign of [-1,1]){
      const d=sign*width*1.23;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+.18*length*sa+ca*d,y-.18*length*ca+sa*d,
        x+.6*length*sa+ca*d,y-.6*length*ca+sa*d,tx,ty);
      c.lineTo(x,y);c.fillStyle=palette[Math.min(palette.length-1,Math.max(0,mid+(sign<0?1:0)))];c.fill();
    }
    if(vein)k.line([[x,y],[tx,ty]],'#dae39b',.85);
  };
  B.stage=(k,s,sub,render,caption,details)=>{
    B.plate(k,s,sub);
    B.frame(k,0,53,720,352,render);
    k.foot(caption,details);
  };
  B.refs={};
  B.chapter=({sources,moves=false,...data})=>{
    const links=sources.trim().split(/\s+/).map(key=>{
      if(!B.refs[key])throw Error('Missing reading '+key);
      return B.refs[key];
    });
    const lessons=g.series({...data,links});
    for(const item of lessons)item.moves=moves;
    return lessons;
  };
})();
