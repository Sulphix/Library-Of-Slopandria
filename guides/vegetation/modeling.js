// Reusable plant-graphics models. The drawings use a flat growing plane so
// the decisions at every fork and the ordering of turtle commands are visible.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {step,rand,measure,timber,makeNode,colonize,within,lance,stage,rad}=B;
  const rules=['F → F[−F]F[+F]F','F → F[+F][−F]','X → F[−X]F[+X]X','X → choose left or right'];
  function grammar(m,rounds,angle,ratio,seed=143){
    let program=m<2?'F':'X';
    const rng=rand(seed);
    for(let i=0;i<rounds;i++){
      let next='';
      for(const token of program){
        if(token==='F')next+=['F[-F]F[+F]F','F[+F][-F]','FF','FF'][m];
        else if(token==='X')next+=m===2?'F[-X]F[+X]X':rng()<.5?'F[-X]FX':'F[+X]FX';
        else next+=token;
      }
      program=next;
    }
    const nodes=[makeNode([0,0])],stack=[];
    let i=0,a=0,len=1,buds=0;
    for(const token of program){
      if(token==='F'){
        nodes.push(makeNode(step(nodes[i].p,a,len),i,stack.length));
        i=nodes.length-1;
      }else if(token==='['){
        stack.push([i,a,len]);len*=ratio;
      }else if(token===']')[i,a,len]=stack.pop();
      else if(token==='X')buds++;
      else a+=(token==='+'?1:-1)*angle*rad;
    }
    return {nodes:measure(nodes),program,buds};
  }
  function fit(nodes,x,y,w,h){
    const xs=nodes.map(n=>n.p[0]),ys=nodes.map(n=>n.p[1]);
    const l=Math.min(...xs),t=Math.min(...ys),r=Math.max(...xs),b=Math.max(...ys);
    const scale=Math.min(w/(r-l||1),h/(b-t||1));
    for(const n of nodes)n.p=[x+w*.5+(n.p[0]-(r+l)*.5)*scale,y+h*.5+(n.p[1]-(t+b)*.5)*scale];
    return scale;
  }
  function drawRewrite(k,s,[mode,rounds,angle,percent]){
    const {nodes,program,buds}=grammar(mode,rounds,angle,percent*.01);
    const mag=fit(nodes,35,78,358,298),rng=rand(16);
    const leaves=nodes.filter(n=>!n.children);
    const count=nodes.length-1;
    const {gradient,box,word,line,ink,teal}=k;
    stage(k,s,'Turtle drawing',()=>{
      timber(k,nodes,{radius:Math.min(1.62,Math.max(.26,mag*.13)),color:'#315848'});
      for(const n of leaves){
        const p=nodes[n.parent].p;
        const a=Math.atan2(n.p[0]-p[0],p[1]-n.p[1]);
        const l=Math.max(2,Math.min(17,mag*1.35));
        lance(k,...n.p,a,l,l*.31,B.colors,1+Math.floor(rng()*3));
        if(mode>=2)k.oval(...n.p,2,2,k.rust);
      }
      box(418,75,277,304,gradient(418,75,695,375,'#234649','#152e36'),13);
      word('Each pass',439,109,16,'#a4dcca',650);
      word(rules[mode],439,145,22,'#f8cb78',700,'left',236);
      if(mode>=2)word('F → FF',439,172,17,'#f8cb78');
      word('F     Draw one segment',439,207,16,'white');
      word('[ ]    Save and return',439,233,16,'white');
      word('− +   Turn left or right',439,259,16,'white');
      line([[439,279],[673,279]],'#5a807f',1);
      const fragment=program.slice(0,20).replaceAll('-','−')+(program.length>20?'…':'');
      word('After '+rounds+' passes',439,311,16,'#a4dcca',650);
      word(fragment,439,346,19,'#fff6db',600,'left',229);
    },count+' drawn segments',buds?buds+' X symbols':leaves.length+' tips');
  }
  B.chapter({
    group:'Branching grammars',selector:'Rewrite rule',
    question:'Can I grow a convincing plant from a few drawing commands?',
    controls:['Passes/2 4//Every pass rewrites the previous string in parallel.','Turn angle/14 53/°','Side length/48 100 2/%/Multiplies the step length whenever a branch opens.'],defaults:[3,32,84],
    heading:'A short rule can generate a large branching figure',
    sources:'turtle rules parametric',
    evidence:'In a Lindenmayer system, or L-system, a rewrite pass works on all symbols from the preceding pass. A drawing turtle then interprets the result. Our brackets save position, heading and step length. X is an expansion site with no drawn length. In the seeded version X becomes F[−X]FX or F[+X]FX with equal probability. Each drawing is fitted to the page.',
    experiment:'Pin two passes and advance to three. Compare the segment counts before changing the angle. At equal turn angles, follow a return to the last fork. Check the same seed after a reset.',
    rows:[
      ['parallel-rewrite','L-system rewriting','Replacing every F with the same five-step motif repeats a side shoot at smaller and smaller scales.','The drawing cost grows quickly. Five segments per F already gives 625 after four passes.','Read the count below the drawing as you add a pass.','Generate a twig by rewriting all drawing commands in parallel. Preserve the angle and confirm five times as many segments after each pass.'],
      ['turtle-stack','Bracketed turtle branches','The turtle remembers where a branch began. Returning there after each side shoot makes two children share a junction.','Equal angles and lengths produce exact symmetry and repeated overlaps in this two-dimensional view.','Start at the lower fork and trace the two arms back to one point.','Draw paired shoots with a stack that restores heading, position and length. Keep fork angles fixed. Verify that both arms start at the same node.'],
      ['bud-grammar','Bud and stem rules','X creates future shoots while F doubles its drawn length. Separating the instructions gives older stems more steps.','The X symbols here have no duration or physical size. This is a geometric construction.','Compare the X count with the separate line count.','Use separate bud and stem symbols. Preserve branch angles. Verify that each old stem doubles and each bud leaves three new bud symbols per pass.'],
      ['seeded-grammar','Stochastic L-system','A seeded choice of left or right breaks up mirror symmetry while retaining the same branching vocabulary.','A small tree can still be biased to one side by chance. The example fixes the seed so a comparison repeats.','Follow the alternating and repeated side choices in the outer shoots.','Choose left or right side growth with a seeded random rule. Preserve the length and angle controls. Verify reproducibility and inspect the range of shapes across seeds.']
    ],render:drawRewrite
  });
  const scaler=['Radius sum','Area sum','Cube sum'];
  function radii(exponent,r,share){
    return [share,1-share].map(f=>r*f**(1/exponent));
  }
  function drawJunction(k,s,[m,r,share,angle]){
    const [a,b]=radii(m+1,r,share*.01);
    const ratio=(a*a+b*b)/(r*r);
    const center=[215,258],root=[215,381];
    const {word,line,oval}=k;
    stage(k,s,'Thickness at a fork',()=>{
      const limb=(from,to,size,color)=>{
        B.taper(k,from,to,size,size,color);
        const mid=B.blend(from,to,.5),a=Math.atan2(to[0]-from[0],from[1]-to[1]);
        within(k,...mid,a,()=>{
          line([[-size*.5,47],[-size*.5,-42]],'#ffcf9747',size*.18);
          line([[-size,0],[size,0]],'#ffe59d',2.8);
        });
      };
      limb(root,center,r,'#563d33');
      oval(...center,r,r,'#563d33');
      for(const i of [-1,1]){
        const v=step(center,i*angle*rad,172),q=i<0?a:b;
        limb(center,v,q,i<0?'#75503a':'#5f5541');
        oval(...v,q,q*.55,'#dfa46f','#754432',1.8,i*angle*rad);
        word('r '+q.toFixed(1),v[0],v[1]-29,17,k.ink,650,'center',84);
      }
      B.lens(k,'Circular sections',()=>{
        for(const [x,y,size] of [[-42,-34,a],[42,-34,b],[0,42,r]]){
          const q=size*1.54;
          oval(x,y,q,q,'#e5af78','#fff3b7',1.5);
          line([[x,y],[x+q,y]],'#763724',2.5);
        }
      },'Combined area  '+Math.round(ratio*100)+'%');
    },'Parent radius  '+r+' units',scaler[m]+' · power '+(m+1));
  }
  Object.assign(B.refs,{
    radius:['PLOS ONE · Tree branching and Leonardo’s rule','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0093535'],
    exponent:['Gao and colleagues · Branch thickness in art and nature','https://academic.oup.com/pnasnexus/article/4/2/pgaf003/7996468']
  });
  B.chapter({
    group:'Branch thickness',selector:'Conserved quantity',choices:scaler,
    question:'Why do my tree forks look too thin or too heavy?',start:'area-fork',
    controls:['Parent radius/9 24/ units','Left share/20 80 5/%/Portion of the selected quantity assigned to the left child.','Branch angle/20 54/°/From the vertical on each side.'],defaults:[20,50,37],
    heading:'Two half-width branches carry half the parent area',
    sources:'radius exponent',
    evidence:'These design rules divide a chosen power of radius between the two limbs. For circular sections, preserving the square preserves area. At an even split each radius is then about 71 percent of the parent. Research compares area preservation with alternative scaling patterns in real trees. No single rule guarantees realistic junctions.',
    experiment:'Set Parent radius to 20 and Left share to 50%. Pin Radius sum, then choose Area sum. Check the orange circles. Vary Left share and identify which rule keeps combined area at 100%.',
    render:drawJunction,
    rows:[
      ['radius-fork','Linear radius split','Dividing width directly makes fine branches quickly. Two half-radius children occupy only half the parent area together.','A few repeated forks can make twigs disappear before they reach the silhouette.','Read the combined percentage at an equal split.','Divide the parent radius between two children. Preserve their angles. Confirm that an even split halves the combined cross-sectional area.'],
      ['area-fork','Area-preserving fork','Leonardo’s branching rule keeps the sum of child cross sections equal to the parent. A balanced fork stays visibly sturdy.','This is a drawing rule under circular sections. Real wood varies along the branch and through the joint.','Change Left share and watch the combined area.','Size each limb by the square root of its area share. Preserve the skeleton. Verify that squared child radii sum to the squared parent radius.'],
      ['cube-fork','Cubic radius split','Dividing cubed radius retains more thickness in both children. The same skeleton reads heavier after several forks.','The combined circular area now exceeds the parent area. Crowded forks can bulge.','Compare each radius with the area-preserving version.','Apply a cubic radius rule to the same fork. Preserve centerlines. Verify the cube sum and inspect any intersection at the fork.']
    ]
  });
  function growers(mode,rounds,reach,clear,seed){
    const dual=mode===2;
    const origins=dual?[[124,304],[302,304]]:[[212,304]];
    const {list}=B.canopyPoints(1,1.29,seed,130);
    const points=list.map(([x,y])=>[x-11,y+4]).filter(([x,y])=>mode!==1||Math.hypot(x-185,y-193)>64);
    const result=colonize(points,origins,{rounds,reach,clear,stride:9,bias:mode===3?.67:0});
    return {...result,origins};
  }
  function drawGrowth(k,s,[mode,rounds,reach,clear,seed]){
    const {nodes,sites,origins,elapsed}=growers(mode,rounds,reach,clear,seed);
    const live=sites.filter(s=>!s.retired);
    const active=live.filter(s=>s.d<=reach*reach);
    const {ink,teal,rust,line,box,oval,word}=k;
    stage(k,s,'Space colonization',()=>{
      B.ground(k,365,364,214);
      if(mode===1){
        oval(185,193,64,64,'#ac5b3810');
        k.c.save();k.c.setLineDash([5,6]);oval(185,193,64,64,null,'#a45636',1.5);k.c.restore();
      }
      for(const s of active)line([s.p,nodes[s.nearest].p],'#ae5a344d',.87);
      for(const s of sites){
        const col=s.retired?'#72857166':s.d<=reach*reach?'#b24c22':'#969b8b';
        oval(...s.p,s.retired?1.8:3.4,s.retired?1.8:3.4,col);
      }
      for(let i=0;i<origins.length;i++)B.trunk(k,origins[i],Math.max(3,nodes[i].r*1.43),i?teal:ink);
      for(const n of nodes){
        if(n.parent>=0)line([nodes[n.parent].p,n.p],n.side?teal:ink,1+n.r*2.35);
        if(n.children!==1)B.ring(k,...n.p,2.4,n.side?teal:ink,'#ffecb6');
      }
      const focus=active.length?nodes[active[0].nearest].p:nodes[nodes.length-1].p;
      oval(...focus,clear,clear,'#477b5c29','#56835b',1.6);
      B.ring(k,...focus,3.8,ink,k.gold);
      box(425,71,268,306,'#183c3e',14);
      word('Attraction sites',445,106,18,'#fff6d8',700);
      const legend=[['Pulling now',active.length,'#fba66a'],['Beyond reach',live.length-active.length,'#aab5a5'],['Retired',sites.length-live.length,'#6da887']];
      legend.forEach(([text,count,color],i)=>{
        const y=147+i*35;oval(450,y-6,5.5,5.5,color);word(text,466,y,17,'white');word(count+'',667,y,18,'white',650,'right');
      });
      line([[447,241],[671,241]],'#56706e',1);
      const labels=['Nearest node wins','Empty target region','Two roots compete','Upward bias'];
      word(labels[mode],445,273,18,'#f7cd7a',650);
      word('Green ring',445,312,15,'#96c9b3');
      word('Retire within '+clear+' units',445,339,17,'#fff8df');
    },nodes.length-origins.length+' new segments',elapsed+' completed passes');
  }
  B.chapter({
    group:'Space colonization',selector:'Growth condition',
    question:'How do I make branches fill a shape without tracing them by hand?',
    controls:['Passes/4 44','Attraction reach/29 192/ units','Retirement radius/9 24/ units','Seed/1 99'],defaults:[18,122,16,15],
    heading:'Many points pull on a growing skeleton',
    sources:'colonize sites',
    evidence:'Runions and colleagues use sites to direct growth through space. In this flat adaptation each active point chooses its nearest node. The node combines the unit directions and extends by nine drawing units. Nearby points retire. We skip exact duplicate tips. A seed fixes the sites. The green circle illustrates one retirement radius, and thin lines show the next attraction links.',
    experiment:'Reduce Passes to four. Increase one step at a time and watch the orange sites turn pale. Match the seed and compare two roots with one. Increase the retirement radius and compare the final twig count.',
    render:drawGrowth,
    rows:[
      ['attractor-growth','Space colonization','Attraction sites pull branches into unoccupied space. Retiring nearby sites prevents already filled regions from attracting more growth.','A small reach can strand sites. A very large retirement radius can leave the crown thin.','Increase Passes and watch the count of pulling sites drop.','Build a seeded attraction field. Grow toward the closest active sites and retire covered ones. Keep the outline fixed and compare counts at each step.'],
      ['attractor-void','Hollow attraction field','Removing sites from one region leaves less incentive for small twigs to fill it. This can open a window in a crown.','A branch can still pass through the empty circle to reach sites beyond it. Use collision constraints for a hard obstacle.','Trace limbs that cross the dashed opening.','Remove attraction sites around an opening. Preserve every site outside it. Check the resulting gap and flag branches entering a protected volume.'],
      ['attractor-rivals','Competing tree skeletons','Two root systems share the same target field. A site can pull on only one node at a time, so neighboring trees divide the space.','The rule allocates points by distance. It cannot guarantee that branches avoid one another or simulate sunlight.','Find the boundary between the teal and dark trees.','Grow two trees from one seeded target field. Preserve the target distribution. Verify exclusive nearest-node assignments and inspect crossovers.'],
      ['attractor-tropism','Directional growth bias','Adding an upward vector before each step turns spreading shoots toward the sky, including those drawn toward side targets.','An excessive bias can prevent the tips reaching targets beneath them. The vector is an artistic control.','Compare the end of each low branch with the unbiased example.','Bias growth upward after gathering attraction directions. Preserve segment length and site positions. Compare low branches and count unreached sites.']
    ]
  });
  Object.assign(B,{grammar,radii,growers,fit});
})();
