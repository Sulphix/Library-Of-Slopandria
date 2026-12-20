// Shape constraints, attraction sites and explicit rewrite systems. All models
// are seeded and two-dimensional. Every twig belongs to one acyclic parent chain.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {mix,rand,colors,bark,within,lance,stage,rad,pi,tau}=B;
  const forms=['Pyramidal','Round','Vase','Columnar','Spreading','Weeping'];
  const crown=(mode,t,spread=1)=>{
    const u=Math.max(0,Math.min(1,t));
    const radius=[127*(.1+.9*u)*(1-.19*u**8),
      118*Math.sqrt(4*u*(1-u)),154*(1-.79*u)*Math.sqrt(1-(1-u)**10),
      62*(1-(2*u-1)**6)**.32,158*Math.sqrt(4*u*(1-u))**.81,
      138*Math.sqrt(1-(1-u)**3)*(1-u*.15)][mode];
    return spread*radius;
  };
  const makeNode=(p,parent=-1,side=0)=>({p,parent,side,children:0,mass:1,depth:0});
  function measure(nodes,power=2,tip=.77) {
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i];
      n.children=0;n.mass=0;n.depth=n.parent<0?0:nodes[n.parent].depth+1;
    }
    for(let i=nodes.length-1;i>=0;i--){
      const n=nodes[i];
      if(!n.children)n.mass=1;
      n.r=tip*n.mass**(1/power);
      if(n.parent>=0){nodes[n.parent].children++;nodes[n.parent].mass+=n.mass}
    }
    return nodes;
  }
  // One attachment per site, computed against the old nodes. Only the newly
  // appended nodes can improve a site's closest distance on the next step.
  function colonize(targets,origins,{rounds=50,reach=500,clear=13,stride=8,bias=0}={}){
    const nodes=origins.map((p,i)=>makeNode(p,-1,i));
    const sites=targets.map(p=>({p,nearest:-1,d:Infinity,retired:false}));
    function assign(first){
      for(const s of sites)if(!s.retired){
        for(let i=first;i<nodes.length;i++){
          const a=nodes[i].p,dx=a[0]-s.p[0],dy=a[1]-s.p[1];
          const d=dx*dx+dy*dy;
          if(d<s.d){s.d=d;s.nearest=i}
        }
        if(s.d<clear*clear)s.retired=true;
      }
    }
    assign(0);
    let elapsed=0;
    for(let j=0;j<rounds;j++){
      const impulses=new Map();
      for(const s of sites)if(!s.retired&&s.d<=reach*reach){
        const i=s.nearest,p=nodes[i].p,d=Math.sqrt(s.d);
        if(!impulses.has(i))impulses.set(i,[0,0]);
        const v=impulses.get(i);v[0]+=(s.p[0]-p[0])/d;v[1]+=(s.p[1]-p[1])/d;
      }
      const from=nodes.length;
      for(const [i,[dx,dy]] of impulses){
        const n=nodes[i],norm=Math.hypot(dx,dy);
        if(norm<1e-8)continue;
        const x=dx/norm,y=dy/norm-bias,mul=stride/Math.hypot(x,y);
        const point=[n.p[0]+x*mul,n.p[1]+y*mul];
        // Symmetric sites can keep pushing one branch in the same direction.
        // Leave those sites active, but never stack copies of the same twig.
        if(nodes.some(o=>Math.abs(o.p[0]-point[0])<.001&&Math.abs(o.p[1]-point[1])<.001))continue;
        nodes.push(makeNode(point,i,n.side));
      }
      if(nodes.length===from)break;
      assign(from);elapsed++;
    }
    return {nodes:measure(nodes),sites,elapsed};
  }
  function canopyPoints(mode,spread,seed,count=350){
    const rng=rand(seed),list=[],height=[238,233,206,244,154,166][mode];
    for(let n=0;n<count;n++){
      const t=rng(),x=(2*rng()-1)*crown(mode,t,spread);
      list.push([223+x,79+height*t]);
    }
    return {height,list};
  }
  function tree(mode,spread,seed){
    const {height,list}=canopyPoints(mode,spread,seed);
    const results=colonize(list,[[223,79+height]],{clear:12,stride:8.8});
    const nodes=results.nodes;
    if(mode===5){
      const rng=rand(seed+223);
      for(const n of nodes.slice()){
        const [x,y]=n.p;
        if(!n.children&&Math.abs(x-223)>46&&y>=132&&rng()>.13){
          const drop=Math.min(46+rng()*69,343-y);
          let parent=nodes.indexOf(n);
          for(let i=1;i<=5;i++){
            const p=[x+Math.sin(i*.62)*Math.sign(x-223)*9+2*rng(),y+drop*i/5];
            const node=makeNode(p,parent);
            node.hanging=true;
            nodes.push(node);parent=nodes.length-1;
          }
        }
      }
      measure(nodes);
    }
    return {nodes,height};
  }
  function timber(k,nodes,{color=null,radius=1,highlight=false,wire=false}={}){
    for(const n of nodes){
      if(n.parent<0)continue;
      const a=nodes[n.parent],stroke=color||bark[Math.min(4,Math.floor(4.4/(n.r+.5)))];
      if(wire)k.line([a.p,n.p],stroke,wire);
      else{
        const r1=n.r*radius,r0=Math.min(n.r*1.35,a.r)*radius;
        B.taper(k,a.p,n.p,r0,r1,stroke);
        k.oval(...n.p,r1,r1,stroke);
        if(highlight&&r1>1.5){
          k.line([[a.p[0]-r0*.48,a.p[1]],[n.p[0]-r1*.48,n.p[1]]],'#ca936147',r1*.43);
        }
      }
    }
  }
  function trunk(k,[x,y],size,color,shade=false){
    k.path('M'+(x-size*2.35)+' 370 Q'+(x-size*.62)+' 359 '+(x-size)+' '+(y-2)+
      ' L'+(x+size)+' '+(y-2)+' Q'+(x+size*.7)+' 362 '+(x+size*2.1)+' 370Z',color);
    if(shade)k.line([[x-size*1.1,366],[x-size*.53,343],[x-size*.5,y]],'#d6a86a75',size*.46);
  }
  function foliage(k,node,rng,mono=false,palette=colors){
    const [x,y]=node.p;
    const hue=Math.max(0,Math.min(3,Math.floor(3.2-(y-79)/135-(x-190)/180+rng()*.83)));
    if(node.hanging){
      for(let j=0;j<5;j++)lance(k,x,y-j*4,pi+Math.sin(j*5)*.51,15,2.1,palette,hue);
    }else{
      const r=9+11*rng();
      k.oval(x,y,r*.92,r*.76,mono||palette[hue]);
      for(let j=0;j<14;j++){
        const a=tau*(j+.5*rng())/14;
        const [u,v]=B.step(node.p,a,r*.54);
        const col=palette[Math.min(5,hue+Math.floor((rng()+Math.cos(a)*.35)*1.8+.77))]||palette[0];
        k.oval(u,v,r*(.38+.22*rng()),r*(.3+.38*rng()),mono||col,null,1,a);
        if(!mono&&j%2===0)lance(k,u,v,a,7+r*.51,3.8,palette,Math.min(4,hue+1));
      }
    }
  }
  function drawCrown(k,s,[mode,width,seed,view]){
    const spread=width*.01,{nodes,height}=tree(mode,spread,seed),rng=rand(seed+9);
    const tips=nodes.filter(n=>!n.children||n.hanging);
    const solid=view===2?'#203f3c':null,base=nodes[0];
    stage(k,s,'Crown study',()=>{
      B.ground(k);
      if(view!==1){
        const canopy=nodes.filter(n=>!n.children||n.hanging||n.r<1.6&&n.depth>3&&rng()<.5)
          .sort((a,b)=>a.p[1]-b.p[1]);
        for(const n of canopy)foliage(k,n,rng,solid);
      }
      trunk(k,base.p,base.r*1.22,solid||bark[0],!solid);
      timber(k,nodes,{radius:1.14,highlight:!solid,color:solid});
      if(view!==1){
        for(const n of nodes){
          if(n.hanging===undefined&&(n.children?rng()>.14||n.depth<4:rng()<.13))continue;
          foliage(k,n,rng,solid);
        }
      }else for(const n of tips)k.oval(...n.p,1.9,1.9,k.teal);
      B.lens(k,'Branch map',()=>{
        within(k,0,-103,0,()=>{
          k.c.translate(-223,-55);
          for(const d of [-1,1]){
            const outline=Array.from({length:51},(_,i)=>[223+d*crown(mode,i/50,spread),79+height*i/50]);
            B.dash(k,outline,'#f9c562',2.2);
          }
          trunk(k,base.p,base.r,'#fce5b5');
          timber(k,nodes,{color:'#fce5b5',radius:.88});
        },.60);
      },mode===5?'Gold marks the upper crown':'Gold marks the target edge');
    },['Broad base','Broad middle','Broad shoulders','Narrow column','Low wide canopy','Hanging sprays'][mode],
    nodes.filter(n=>!n.children).length+' terminal twigs');
  }
  Object.assign(B,{crown,makeNode,measure,tree,canopyPoints,colonize,timber,trunk,foliage});
  Object.assign(B.refs,{
    shape:['University of Florida · Plant form, texture and mass','https://ask.ifas.ufl.edu/publication/EP433'],
    leader:['University of California · Central leaders and spreading crowns','https://ucanr.edu/blog/garden-notes/article/horticultural-terms-tree-forms'],
    colonize:['Runions, Lane & Prusinkiewicz · Modeling trees with space colonization','https://algorithmicbotany.org/papers/colonization.egwnp2007.html'],
    sites:['Runions · Modeling biological patterns using space colonization','https://algorithmicbotany.org/papers/runionsa.th2008.html'],
    turtle:['Prusinkiewicz · Graphical applications of L-systems','https://algorithmicbotany.org/papers/graphical.gi86.html'],
    rules:['University of Calgary · Reading L-system commands','https://algorithmicbotany.org/papers/WebApps/LSystems/LSys.html'],
    parametric:['Hanan · Parametric and stochastic plant models','https://www.algorithmicbotany.org/papers/hanan.dis1992.html']
  });
  B.chapter({
    group:'Tree silhouettes',selector:'Crown form',choices:forms,
    question:'How do I make trees recognizable even in silhouette?',start:'weeping',
    controls:['Crown spread/65 110/%/Scales the width of the yellow construction outline.','Seed/1 99//Moves the same set of attraction sites inside the shape.','Display/Painted,Branches,Silhouette'],defaults:[94,27,0],
    heading:'A crown envelope guides the branches',
    evidence:'Landscape designers use a tree’s outer form to plan screens, shade and focal points. These illustrations grow a branching graph toward sample points inside the dashed envelope. For the weeping form, extra sprays descend from the outer crown. The profile constrains the design but does not determine the species.',
    experiment:'Set Display to Silhouette. Pin the round tree and choose Vase. Locate each tree’s widest band. Switch to Branches and compare the underlying forks at two seeds.',
    sources:'shape leader colonize',render:drawCrown,
    rows:[
      ['pyramidal','Pyramidal crown','A tapering outline puts the longest limbs low on the trunk and draws the eye up to a narrow tip.','A rigid triangular contour looks cut out. Vary twig lengths while preserving the taper.','Compare the width near the base with the width near the tip.','Give the tree a pyramidal outline. Preserve its base position and surface style. Check that the lower crown reads wider at game scale.'],
      ['round','Rounded crown','Similar horizontal and vertical spans give the foliage a compact mass. The widest part sits near mid-height.','Several equally round crowns at regular intervals can make an unintended row of identical balls.','Trace the sides above and below the middle.','Build a rounded tree with the widest spread near mid-crown. Keep trunk position. Check upper and lower taper from the intended camera.'],
      ['vase','Vase-shaped tree','Rising limbs spread from a narrow base to broad shoulders, leaving an open wedge of sky on either side of the trunk.','The effect disappears if low foliage fills the wedges.','Follow the outer limbs up from the first split.','Open the tree into a vase form. Preserve the trunk base and canopy height. Verify that the crown broadens toward the top with visible air underneath.'],
      ['columnar','Columnar tree','A narrow, nearly parallel outline gives a tall vertical accent even beside a wider tree of equal height.','Too little space between adjacent trees merges the columns into a hedge.','Find the long stretch of near-parallel sides.','Shape a narrow column of foliage with gently rounded ends. Preserve height and inspect the side clearances at thumbnail size.'],
      ['spreading','Spreading crown','Long lateral limbs carry a low, broad canopy. The visible trunk under it gives the form a roof-like profile.','In a dense grove wide crowns overlap and can hide the shape of the individual tree.','Notice how far the canopy reaches beyond its trunk.','Use a wide low canopy with visible lateral branches. Keep the tree rooted at the same spot. Check how much sky remains beneath each edge.'],
      ['weeping','Weeping branches','Outer shoots turn downward and hang below the main crown, breaking the edge into fine curtains.','Increasing the whole crown height cannot reproduce hanging shoots. Leave small gaps between sprays.','Look below the dashed outline on the branch map.','Let outer twigs hang in distinct sprays. Preserve the upper canopy and trunk. Verify the downward turn in a bare-branch view.']
    ]
  });
})();
