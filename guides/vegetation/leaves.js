// Every plate draws its margin, centre rib, crop and measurements from one
// normalized outline. Changing a shape also changes the live magnification.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {mix,rand,stage,within,pi,tau}=B;
  Object.assign(B.refs,{
    texas:['University of Texas · Reading leaves','https://biodiversity.utexas.edu/news/features/botany-basics-understanding-leaves'],
    blades:['NC State Extension · Blade, tip, base and margin','https://content.ces.ncsu.edu/extension-gardener-handbook/3-botany'],
    shapeAtlas:['University of Vermont · Leaf profiles and details','https://www.uvm.edu/~jshane/plant-id/id/leaves.html'],
    tamu:['Texas A&M · Leaf, stem and venation comparisons','https://www.bio.tamu.edu/biology-honors-program/undergrad-honors-vegetative-characters/'],
    vt:['Virginia Tech · Plant form and structure','https://www.pubs.ext.vt.edu/ANR/ANR-10/ANR-10.html'],
    margin:['University of South Florida · Historical edge studies','https://etc.usf.edu/clipart/49600/49672/49672_leaf_margins.htm'],
    manual:['Ellis and colleagues · Manual of Leaf Architecture (PDF)','https://personal.ems.psu.edu/~pwilf/Manual_of_Leaf_Architecture_small.pdf#page=21']
  });
  const widths=[66,70,70,39,39,20,61,125,108];
  function bladeWidth(mode,t){
    const lens=Math.max(0,4*t*(1-t));
    switch(mode){
      case 0:return Math.sqrt(lens);
      case 1:return t**.44*(1-t)**.81/.444;
      case 2:return (1-t)**.44*t**.81/.444;
      case 3:return t**.62*(1-t)**1.17/.315;
      case 4:return (1-t)**.62*t**1.17/.315;
      case 5:return Math.min(1,t*11,(1-t)*7);
      case 6:return Math.sqrt(1-(2*t-1)**6);
      case 7:return Math.sqrt(lens);
      case 8:return Math.min((1-t)*1.157,t*6.8);
    }
  }
  function tooth(mode,t,cycles){
    const u=(t*cycles)%1;
    switch(mode){
      case 0:return 0;
      case 1:return Math.min(u/.85,(1-u)/.15);
      case 2:return 1-Math.abs(2*u-1);
      case 3:return Math.sqrt(4*u*(1-u));
      case 4:return .5-.5*Math.cos(t*Math.max(3,Math.floor(cycles/3))*tau);
      case 5:return tooth(1,t,cycles)*.83+tooth(1,t,cycles*3)*.35;
      case 6:return Math.max(0,1-Math.abs(2*u-1)*3.1)*1.64;
    }
  }
  // Coordinates use u = 0 at petiole and 1 at apex. Notches and lobes also
  // modify the longitudinal coordinate to allow the outline to turn back.
  function outline(opts,side,t){
    const {mode=0,w,h,tip,base,edge=0,pitch=11,depth=9}=opts;
    let x=w*bladeWidth(mode,t),y=-h*t;
    if(tip!=null&&t>.65){
      const u=(t-.65)/.35,start=w*bladeWidth(mode,.65);
      const arc=z=>Math.sqrt(Math.max(0,1-z*z));
      if(tip===0)x=start*(1-u);
      if(tip===1)x=start*(1-u)**1.87;
      if(tip===2)x=start*(1-u**2.5);
      if(tip===3)x=start*arc(u);
      if(tip===4)x=start*(1-.28*u*u);
      if(tip===5){
        x=start*arc(u);
        y+=h*.113*Math.max(0,1-x/(.45*start))**1.34;
      }
      if(tip===6)x=start*(u>.851?.061*(1-u)/.149:.061+.939*arc(u/.851));
    }
    if(base!=null&&t<.42){
      const u=t/.42,start=w*bladeWidth(mode,.42);
      if(base===0)x=start*u;
      if(base===1){
        x=start*Math.sqrt(1-(1-u)**3);
        y+=h*.206*Math.sin(pi*u**.49)**2;
      }
      if(base===2||base===3){
        const f=base===2?.815:1.55;
        x=u<.3?start*f*u/.3:start*(1+(f-1)*(1-u)/.7);
        y=u<.3?h*(base===2?.181:.064)*u/.3:mix(h*(base===2?.181:.064),-h*.42,(u-.3)/.7);
      }
      if(base===4)x=start*(1-.23*(1-u)**2);
      if(base===5){
        x=start*(side>0?Math.sqrt(1-(1-u)**3):u**1.06);
        y+=(side>0?.106:-.023)*h*Math.sin(pi*u**.48);
      }
    }
    const amount=depth*tooth(edge,t,pitch)*Math.sin(pi*t)**.54;
    if(edge===1||edge===5)y-=amount*.53;
    return [side*(x+amount),y];
  }
  function profile(opts){
    const n=opts.edge?opts.pitch*42:240;
    const points=[];
    let max={x:0,t:0};
    for(let i=0;i<=n;i++){
      const p=outline(opts,1,i/n);points.push(p);
      if(p[0]>max.x)max={x:p[0],t:i/n};
    }
    for(let i=n;i>=0;i--)points.push(outline(opts,-1,i/n));
    return {points,max};
  }
  function veins(k,{w,h,pairs=7,vein=0,strength=1},ink='#edf2b6',fine='#c8e1928c'){
    const {line}=k;
    if(vein===3){
      // The visual fan uses coordinates at each splitting level.
      // Each parent splits in two. The binary tree diverges at every junction.
      const level=Math.min(5,Math.round(pairs/2)+1);
      const forks=(x,y,n,lo,hi)=>{
        const u=(lo+hi)/2,xNext=u*w*.97,yNext=y-h/(level+1.44);
        line([[x,y],[xNext,yNext]],ink,(n*.37+.7)*strength);
        if(n>0){forks(xNext,yNext,n-1,lo,u);forks(xNext,yNext,n-1,u,hi)}
      };
      forks(0,0,level,-1,1);return;
    }
    if(vein===2){
      for(let i=-pairs;i<=pairs;i++)B.curve(k,[0,0],[w*1.93*i/pairs,-h*.5],[0,-h],i?strength:strength*1.35,ink);
      return;
    }
    for(const side of [-1,1]){
      for(let i=1;i<=pairs;i++){
        const f=i/(pairs+1);
        if(vein===1){
          const a=Math.sin(f*1.61),y=.98-f*.68;
          B.curve(k,[0,0],[side*w*a*.55,-h*(y*.58-.045)],[side*w*a*1.35,-h*y],strength*1.95,ink);
        }else{
          const x=w*side*Math.min(1.13,Math.sqrt(4*f*(1-f))*1.18),y=-h*f*.87;
          B.curve(k,[0,y],[x*.74,y-h*.073],[x,y-h*.198],strength*1.27,ink);
          for(let j=1;j<=6;j++){
            const t=j/7;
            B.curve(k,[x*t,y-h*(.112*t+.043*t*t)],[x*(t+.039),y-h*(.138*t+.062)],[x*(t+.09),y-h*(.13*t+.116)],.7*strength,fine);
          }
        }
      }
    }
    B.taper(k,[0,2],[0,-h],2.08*strength,.42*strength,ink);
  }
  function drawBlade(k,opts,view=0){
    const {w,h}=opts;
    const {points}=opts.geometry||profile(opts),c=k.c;
    const fill=view===1?'#193d38':view===2?'#fdf5db':k.gradient(w,-h,-w,0,'#1b634b','#42814f','#94ad48');
    c.save();
    B.taper(k,[0,35],[0,-2],3.7,2.4,view===1?fill:'#667434');
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();
    c.fillStyle=fill;c.fill();
    c.strokeStyle=view===2?'#304d3f':'#305637';c.lineWidth=1.6;c.stroke();c.clip();
    if(view===0){
      k.box(-2*w,-1.2*h,2*w,h*1.45,k.gradient(-w,0,0,0,'#e2cb6423','#ffeca444'));
      const rng=rand(7);
      for(let i=0;i<185;i++){
        const x=(rng()*2-1)*w,y=-rng()*h;
        k.oval(x,y,rng()*2+1,rng()*2+1,rng()>.5?'#20280a11':'#ecf2901b');
      }
    }
    if(view!==1){
      if(view===2)veins(k,opts,'#244736','#578477');
      else veins(k,opts);
    }
    c.restore();
  }
  const names=['Elliptic','Ovate','Obovate','Lanceolate','Oblanceolate','Linear','Oblong','Orbicular','Deltoid'];
  function drawShape(k,s,[mode,width,pairs,style]){
    const opts={mode,h:253,w:widths[mode]*width*.01,pairs};
    opts.geometry=profile(opts);
    const {x,t}=opts.geometry.max;
    stage(k,s,'Leaf blade',()=>{
      within(k,214,340,0,()=>drawBlade(k,opts,style));
      B.dash(k,[[42,213.5],[392,213.5]],'#745034a6',1.1);
      const y=340-opts.h*t;
      k.line([[214-x,y],[214+x,y]],'#ffcf74',2.4);
      B.ring(k,214-x,y,3.8);B.ring(k,214+x,y,3.8);
      B.lens(k,'Width profile',()=>{
        for(let i=0;i<=23;i++){
          const v=i/23,w=bladeWidth(mode,v)*opts.w*.49;
          k.line([[-w+1,76-152*v],[w+1,76-152*v]],'#afd2a5',3.3);
        }
        k.line([[-76,76-152*t],[76,76-152*t]],'#ffcf74',2);
        B.dash(k,[[-78,0],[78,0]],'#ffefce99',1);
      },'Gold marks the widest span');
    },mode===5?'Nearly parallel sides':'Length ÷ width  '+(opts.h/(2*x)).toFixed(2),mode===5?'Even central band':Math.round(t*100)+'% up the blade');
  }
  const studies=B.chapter({
    group:'Leaf outlines',selector:'Outline',choices:names,
    question:'Which leaf shape has its widest part above the middle?',start:'obovate',
    controls:['Width scale/86 110 2/%','Side vein pairs/3 12','Study view/Color,Silhouette,Ink'],defaults:[100,7,0],
    heading:'The position of the widest band changes the silhouette',
    sources:'texas blades shapeAtlas tamu',
    evidence:'Botanical descriptions compare the sides, proportions and position of greatest width. The gold line comes from the widest sampled row of this drawing, measured from the base. The dotted line marks halfway. For a nearly parallel-sided blade, many positions are similarly wide. Our profiles are drawing templates rather than diagnostic thresholds.',
    experiment:'Pin Ovate, then switch to Obovate with width unchanged. Check which side of the midpoint carries the gold line. Try the same test with the two lance-shaped profiles.',
    render:drawShape,
    rows:[
      ['elliptic','Elliptic leaf','Similar taper toward both ends places the widest part halfway along the blade.','A tilted or curled leaf can hide its true proportions. Compare a flat view first.','Find where the gold span meets the halfway guide.','Use a balanced elliptic blade. Preserve the stalk and length. Confirm that maximum width lies halfway up the flat silhouette.'],
      ['ovate','Ovate leaf','The broad end of the egg shape sits toward the stalk, so the blade narrows gradually toward its tip.','A strong notch at the base suggests a heart shape and changes the reading.','Compare the lower bulge with the long upper taper.','Give the blade an egg outline widest below center. Keep the stalk fixed. Check the maximum span against the halfway line.'],
      ['obovate','Obovate leaf','Moving the broad end away from the stem gives an inverted egg shape with a narrow approach from the stalk.','An enlarged tip alone may look like a local swelling. Carry the taper along both lower edges.','The gold line rises above the dotted halfway line.','Broaden the upper half to make an obovate leaf. Preserve the stalk position and length. Check the width profile from base to tip.'],
      ['lanceolate','Lanceolate leaf','A narrow blade broadens below center then tapers into a long point like a lance.','An even strip with a short point reads as linear foliage.','Trace the slender upper half above the gold span.','Use narrow lance-shaped leaves. Keep the blade length. Verify a broad lower third and gradual taper toward a fine tip.'],
      ['oblanceolate','Oblanceolate leaf','The slender outline widens toward the tip. It keeps a longer, narrower lower half than a broad inverted egg.','Small leaves may lose the subtle shift at a distance.','Compare the gold height with Lanceolate at equal width scale.','Use an inverted lance silhouette. Keep length and thickness cues. Verify that the widest band sits above center.'],
      ['linear-leaf','Linear leaf','Long nearly parallel margins produce a narrow ribbon with little change of width through the middle.','A flat ribbon can look like wire when seen edge on.','Look at the many equal rows in the width profile.','Make long linear blades. Preserve total reach and keep most of the sides parallel. Inspect the width at several heights.'],
      ['oblong','Oblong leaf','Long side runs and softly rounded ends give the leaf a broad strip shape.','A steadily narrowing blade shifts toward an ellipse.','Look for the flat-sided middle of the width profile.','Build an oblong blade with broad parallel sides. Keep the stalk fixed. Verify that two long runs join smoothly rounded ends.'],
      ['orbicular','Orbicular leaf','Similar width and length make a near-circle that reads as a distinct disk even when small.','A tilted disk projects to an ellipse. Judge this shape in its own plane.','Read the length-to-width ratio near one.','Make a nearly circular leaf without moving its attachment. Check the flat length-to-width ratio and the foreshortened view.'],
      ['deltoid','Deltoid leaf','Two long converging sides and a short broad base make a triangular outline.','Very soft corners can obscure the triangular read.','Find the low gold span and trace each straight flank.','Draw a triangular leaf blade. Preserve length and attachment. Check for a broad lower edge and converging upper sides.']
    ]
  });
  for (const item of studies)item.hideVeins=true;
  const inactive=g.inactive;
  g.inactive=(s,v)=>s.hideVeins&&v[3]===1?{2:'Silhouette hides interior veins.'}:inactive?.(s,v)||{};
  const close=(k,s,opts,target,zoom,legend,sub,text,detail,view=0)=>{
    opts.geometry=profile(opts);
    const extent=opts.base!=null?307:339;
    stage(k,s,sub,()=>{
      within(k,211,extent,0,()=>drawBlade(k,opts,view));
      B.leader(k,[211+target[0],extent+target[1]]);
      B.lens(k,'Magnified detail',()=>within(k,-target[0]*zoom,-target[1]*zoom,0,()=>drawBlade(k,opts,view),zoom),legend);
    },text,detail);
  };
  Object.assign(B,{bladeWidth,outline,profile,drawBlade,detail:close});
})();
