(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,pi,rad,step,lance,colors}=B;
  const veins=['Pinnate','Palmate','Parallel','Dichotomous'];
  B.chapter({
    group:'Leaf venation',selector:'Veins',choices:veins,
    question:'Which lines inside a leaf make the biggest difference to the drawing?',start:'palmate-veins',
    controls:['Vein weight/60 160 5/%','Blade width/160 238 2/ units','Tint/Green,Ink'],defaults:[115,200,0],
    heading:'The first vein split establishes the pattern',
    sources:'texas tamu blades',
    evidence:'The midrib, major veins and smaller veins form a hierarchy. A palmate pattern radiates from one place near the stalk. A pinnate one branches along the rib. The plate puts these and two other patterns inside a shared outline to isolate the lines. It omits the finest loops and does not model flow.',
    experiment:'Pin Pinnate, switch to Palmate and locate the first split. Choose Ink. Follow a continuous line in Parallel and count successive forks in Dichotomous.',
    render(k,s,[vein,weight,width,tint]){
      const opts={vein,w:width/2,h:260,pairs:vein===1?3:6,strength:weight*.01};
      const targets=[[0,-113],[0,-30],[12,-112],[0,-58]];
      B.detail(k,s,opts,targets[vein],2.08,['One main rib','Rays near the base','Little crossing','Successive forks'][vein],
        'Primary veins',veins[vein]+' venation',weight+'% line weight',tint*2);
    },
    rows:[
      ['pinnate-veins','Pinnate veins','A central rib sends side veins out at intervals. One strong line unifies the blade.','An uninterrupted midrib inside one blade does not make the leaf compound.','Inspect where the first side veins start along the spine.','Base the vein texture on one continuous midrib. Preserve the edge and check that thinner side veins branch from several heights.'],
      ['palmate-veins','Palmate veins','Several major veins fan outward from one basal point. This gives a broad blade a radial framework.','Adding radiating lines alone does not divide the blade into separate leaflets.','Trace several veins back to the same attachment.','Draw major veins radiating from a common point at the stalk. Preserve the outer profile. Verify the shared origin in a flat view.'],
      ['parallel-veins','Parallel veins','Long veins run side by side for much of the length. Their alignment gives a blade a directional grain.','On a wide curved outline the outer rows bow and spread. Actual leaves may have cross connections.','Follow the pale lines through the wide middle.','Run long parallel veins along the blade. Keep width fixed. Check that the veins approach one another toward both ends without crossing.'],
      ['forked-veins','Dichotomous veins','Each major division splits one vein into two. Repetition fills the blade with a branching fan as in ginkgo.','The drawing clips the idealized forks to a common template. A real fan may have unequal branches.','Follow one lower split and see how both arms split again.','Build repeated two-way vein forks. Preserve blade outline. Check that each new split branches from a previous segment.']
    ]
  });
  const compoundNames=['Odd pinnate','Even pinnate','Bipinnate','Palmate','Trifoliate'];
  function divided(m,n,w,opening){
    const stalks=[],blades=[];
    function blade(point,a,l,width){
      const base=step(point,a,Math.min(11,l*.14));
      stalks.push([point,base]);
      blades.push({base,a,l,width,tip:step(base,a,l)});
    }
    const root=[0,0];
    if(m<3){
      const top=[0,-164],base=[0,-53];stalks.push([root,top]);
      for(let j=0;j<n;j++){
        const point=B.blend(base,top,j/(n-1));
        for(const d of [-1,1]){
          const a=d*(opening-11*j/n)*rad;
          if(m===2){
            const sub=step(point,a,95);stalks.push([point,sub]);
            for(let u=0;u<5;u++){
              const q=B.blend(point,sub,.18+u*.205);
              for(const side of [-1,1])blade(q,a+side*.94,29-2*u,w*.29);
            }
          }else blade(point,a,92-3*j,w);
        }
      }
      if(m===0)blade(top,0,85,w);
    }else{
      const top=[0,-99];stalks.push([root,top]);
      const nr=m===4?3:2*n+1;
      for(let i=0;i<nr;i++){
        const f=2*i/(nr-1)-1;
        blade(top,f*opening*rad,155-26*Math.abs(f),w*(m===4?1.57:1.04));
      }
    }
    return {stalks,blades};
  }
  function drawDivision(k,s,[m,n,w,angle]){
    const {stalks,blades}=divided(m,n,w,angle);
    const {line,oval}=k;
    function draw(map){
      for(const [a,b] of stalks)line([a,b],map?'#fce5b5':'#64723c',B.distance(a,b)>45?4:2);
      for(const [i,leaf] of blades.entries()){
        if(map)line([leaf.base,leaf.tip],'#91cfa6',2);
        else lance(k,...leaf.base,leaf.a,leaf.l,leaf.width,colors,i%3+1,true);
      }
      if(map){
        for(const leaf of blades)oval(...leaf.base,2.8,2.8,'#ffb749');
        B.ring(k,0,0,6,'#ffb749','#ff9953');
      }
    }
    stage(k,s,'Compound leaf',()=>{
      within(k,212,350,0,()=>draw(false));
      line([[119,363],[306,342]],'#765137',8);
      B.ring(k,217,344,6,'#973f24','#e99c4e');
      B.lens(k,'Leaflet bases',()=>within(k,0,72,0,()=>draw(true),.56),'Gold dots mark each join');
    },blades.length+' separate leaflets','One leaf at the twig');
  }
  B.chapter({
    group:'Compound leaves',selector:'Division',choices:compoundNames,
    question:'Is this a twig with many leaves or a single divided leaf?',start:'bipinnate',
    controls:['Side pairs/2 5','Leaflet breadth/10 23/ units','Opening/46 84 2/°'],defaults:[3,17,68],
    heading:'Find the bud at the base of the whole leaf',
    sources:'texas leaflet davis',
    evidence:'A compound leaf has separate leaflets. Trace it back to the single bud at the twig. The gold dots in the inset map individual leaflets, and the large circle marks the bud. A supporting central axis is called a rachis. In the twice-divided model each side axis carries five pairs of tiny leaflets.',
    experiment:'Compare Odd pinnate and Even pinnate with three pairs. Count the leaflet bases. Switch to Bipinnate and follow the extra axes before looking at the individual blades.',
    render:drawDivision,
    rows:[
      ['odd-pinnate','Odd-pinnate leaf','Paired leaflets grow along one central axis with another leaflet at the tip. It gives the leaf a pointed finish.','A missing terminal leaflet can make a damaged leaf look even-pinnate.','Count the gold dots and find the one at the end.','Add paired leaflets and one terminal leaflet. Keep the stalk fixed. Verify that the total is twice the pair count plus one.'],
      ['even-pinnate','Even-pinnate leaf','The axis ends with a pair of leaflets. Without a solitary terminal blade the end opens into a V.','A count alone can mislead if the leaf has missing pieces. Check the axis tip.','Inspect where the final pair meets.','End the compound leaf with a pair. Keep the leaflet size fixed. Check for an even count and a visible fork at the tip.'],
      ['bipinnate','Bipinnate leaf','A central axis carries secondary axes, each with its own leaflets. The extra division makes a feathery silhouette.','At a distance the many tiny blades can merge into noise. Preserve the two main scales first.','Count the side axes before counting their gold dots.','Divide the leaf twice. Keep one basal bud and a clear main axis. Verify that leaflets attach to the secondary axes.'],
      ['palmate-leaf','Palmately compound leaf','All the leaflets meet near the end of one stalk and spread like fingers from a hand.','A palmate vein pattern inside one blade has no open gaps reaching the attachment.','Trace every leaflet back to the same small region.','Spread separate leaflets from one point at the stalk tip. Preserve the overall span. Check for open gaps reaching each leaflet base.'],
      ['trifoliate','Trifoliate leaf','Three distinct leaflets make a compact, easily counted group. Here they radiate from a shared junction.','Three lobes on a continuous blade are different. Three leaflets can also follow a short axis.','Count three separate tips with three separate bases.','Draw a single stalk supporting three separate leaflets. Keep the central blade longest. Verify three bases and only one bud at the twig.']
    ]
  });
  const inactive=g.inactive;
  g.inactive=(s,v)=>s.group==='Compound leaves'&&v[0]===4?{1:'A trifoliate leaf always has three leaflets.'}:inactive(s,v);
  // A continuous margin passes through every lobe, even at maximum depth.
  function lobes(m,n,depth,width){
    const points=[],ribs=[],origin=[0,0];
    if(!m){
      for(let i=0;i<=480;i++){
        const a=pi*(i/240-1)*.52,j=i/480*2*n,peak=(.5+.5*Math.cos(tau*j))**.45;
        const radius=(230-102*Math.abs(a)*.58)*(1-depth*(1-peak));
        const p=step(origin,a,radius);
        points.push([p[0]*width,p[1]]);
      }
      for(let i=0;i<=2*n;i++)ribs.push([origin,points[Math.round(i*240/n)]]);
    }else{
      for(const d of [1,-1]){
        for(let i=0;i<=240;i++){
          const t=d>0?i/240:1-i/240,w=115*width*Math.sin(pi*t)**.52;
          const amount=(.5-.5*Math.cos(t*n*tau))**.42;
          points.push([w*(1-depth*(1-amount))*d,-255*t]);
        }
        for(let i=0;i<n;i++){
          const f=(i+.5)/n;
          ribs.push([[0,-255*f+19],[115*width*Math.sin(pi*f)**.52*d,-255*f]]);
        }
      }
      ribs.push([origin,[0,-255]]);
    }
    points.push(origin,points[0]);return {points,ribs};
  }
  B.chapter({
    group:'Leaf lobes',selector:'Arrangement',choices:['Palmate','Pinnate'],
    question:'How do I keep a deeply cut leaf looking like one piece?',
    controls:['Lobe pairs/2 5','Cut depth/16 82 2/%','Width scale/72 107 5/%'],defaults:[3,54,97],
    heading:'Check the bridges of tissue between lobes',
    sources:'tamu texas blades',
    evidence:'A lobe is part of a continuous blade. The valleys between lobes are sinuses. In the radial example a central lobe joins paired side lobes. In the feather-like example each pair sits on a different part of a long rib. The illustrated cut depth controls a geometric indentation.',
    experiment:'Set Cut depth near the high end. Follow the remaining band between lobes. Compare the radial layout with the feather layout and locate the shared tissue.',
    render(k,s,[m,n,depth,width]){
      const {points,ribs}=lobes(m,n,depth*.01,width*.01);
      function draw(map){
        k.line([[0,37],[0,0]],map?'#fcda95':'#68733d',5);
        k.line(points,map?'#d2d793':'#225042',1.8,map?'#37675d':k.gradient(0,0,-12,-255,'#225844','#579952','#a3b54a'));
        for(const [a,b] of ribs)k.line([a,b],map?'#ffe099':'#e5e7aa',2.4);
      }
      stage(k,s,'Continuous blade',()=>{
        within(k,212,346,0,()=>draw(false));
        B.lens(k,'Main veins',()=>within(k,0,64,0,()=>draw(true),.61),m?'Branches along a rib':'Branches at one point');
      },m?'Pinnately lobed':'Palmately lobed',depth+'% cut depth');
    },
    rows:[
      ['palmate-lobes','Palmate lobes','The main veins and lobes fan from one point. Even deep cuts leave the blade joined around the base.','Cuts that reach the stalk and separate every blade can suggest a compound leaf.','Trace the continuous green area between the major rays.','Fan lobes around one basal junction. Keep a single blade. Confirm that every valley stops before separating the leaf into leaflets.'],
      ['pinnate-lobes','Pinnate lobes','Pairs of lobes follow the length of one strong midrib. Their sinuses point toward the centerline.','If the central band disappears at the intended scale the leaf can look like separate leaflets.','Follow the green band along both sides of the rib.','Add lobes along a single central rib. Preserve a connected blade and check the remaining joins at small scale.']
    ]
  });
  const needleNames=['Flat singles','Peg-mounted','Bundles','Spur clusters','Scales','Awls'];
  function drawNeedles(k,s,[m,count,size,angle]){
    function shoot(local){
      const n=local?3:count,spacing=local?53:251/(n-1);
      const len=[45,47,83,39,26,34][m]*size*.01;
      const pitch=angle*rad;
      const dark=local?'#e1ac6b':'#785941',pale=local?'#ffe3af':'#a38254';
      k.line([[0,21],[0,-(n-1)*spacing-16]],dark,8);
      k.line([[-2,16],[-2,-(n-1)*spacing-11]],pale,1);
      for(let j=0;j<n;j++){
        const y=-j*spacing;
        for(const sign of [-1,1]){
          const a=pitch*sign,mid=1+(j+(sign>0?0:1))%3;
          const b=[sign*3,y-sign*3];
          const place=(start,angle,length,w,v=mid)=>lance(k,...start,angle,length,w,colors,v);
          if(m===0){
            place(b,a,len,6.3);
          }else if(m===1){
            const origin=step(b,a,8);
            k.line([b,origin],pale,4);place(origin,a,len,2.7);
          }else if(m===2){
            const origin=step(b,a,10);
            k.line([b,origin],pale,5.6);
            for(let i=-1;i<=1;i++)place(origin,a+i*.157,len*(1-.09*Math.abs(i)),1.9);
          }else if(m===3){
            const origin=step(b,a,8);
            k.line([b,origin],dark,5.2);
            for(let i=-5;i<=5;i++)place(origin,a+i*.18,len*(.85+.11*Math.cos(i*2)),1.6,1+Math.abs(i)%4);
          }else if(m===4){
            const number=Math.ceil(spacing/(len*.56));
            for(let u=0;u<number;u++)place([b[0],b[1]-u*spacing/number],a*.25,len,6.35,1+(u+j)%3);
          }else place(b,a,len,5.3);
        }
        if(m===1||m===5)placeFront();
        function placeFront(){lance(k,0,y,Math.sin(j*4)*pitch*.46,len*.6,m===1?2.45:5,colors,3)}
      }
    }
    stage(k,s,'Conifer foliage',()=>{
      within(k,130,332,.66,()=>shoot(false),.94);
      B.lens(k,'Twig detail',()=>within(k,-6,57,0,()=>shoot(true),1.26),
        ['Flat individual blades','Short woody pegs','One shared sheath','A short side spur','Overlapping scales','Free pointed ends'][m]);
    },needleNames[m],count+' modeled sites');
  }
  B.chapter({
    group:'Conifer foliage',selector:'Leaf form',choices:needleNames,
    question:'Why do conifer twigs look different even when their colors match?',start:'needle-bundle',
    controls:['Attachment sites/7 19','Length scale/68 120 2/%','Opening/34 86 2/°/Varies needle spread, with a smaller turn for attached scales.'],defaults:[12,98,62],
    heading:'Inspect the base of a needle before the tip',
    sources:'oregon needles conifers',
    evidence:'Conifers can carry individual needles, small bundles, dense groups on short shoots or closely fitting scales. Some have projecting awl-like leaves. These simplified twigs place a few repeated sites in view and enlarge the attachment. Three needles per bundle and eleven per spur are choices for these illustrations.',
    experiment:'Keep Opening fixed. Compare a peg, a bundle and a spur in the lens. Count which needles share one attachment. Then compare how far the ends of scales and awls stand away from the stem.',
    render:drawNeedles,
    rows:[
      ['flat-needle','Flat single needles','Broad flat needles attached singly can spread into a comb-like silhouette on either side of the twig.','The two rows are a stylized view. Flat needles can twist and point in several directions.','Follow one blade from end to base.','Set flat needles individually in lateral sprays. Preserve twig length and check the face-on width and spacing.'],
      ['needle-peg','Needles on pegs','Small woody projections space the individual needles away from a spruce-like twig and leave a rough attachment line.','The pegs disappear at a distance. Spend the geometry budget on them only when the twig is visible.','Find the tan segment below each needle.','Mount individual needles on short woody pegs. Retain the same twig. Check the joint at close range and simplify distant levels.'],
      ['needle-bundle','Needle fascicles','Several slender needles emerge from one short basal sheath. Groups leave gaps between their shared origins.','Bundle count and sheath persistence vary. Three per fascicle is only the example here.','Trace the three points back to one tan sleeve.','Build needle bundles with a short shared sheath. Preserve twig geometry. Count the selected number of needles per bundle in close-up.'],
      ['needle-spur','Needle clusters on spurs','A dense spray radiates from a short side shoot. The twig alternates between bare intervals and small starbursts.','A cluster of many equal needles can read as a solid brush. Vary length and orientation.','Find the dark spur below each crowded group.','Group many needles around short shoots. Preserve gaps along the twig. Inspect the radial spread and count visible bases.'],
      ['scale-leaves','Scale-like leaves','Short overlapping blades lie close to the twig, producing a continuous braided surface.','If the tips point too far out the twig loses its compact outline.','Look at how each scale covers the next base.','Wrap the shoot in overlapping leaf scales. Keep the branch path. Verify that each scale hugs the axis and overlaps its neighbor.'],
      ['awl-leaves','Awl-shaped leaves','The leaf starts broad and extends to a sharp free point. Repetition creates a bristly outer edge.','Some species change leaf form with age. Use a reference for the shoot being drawn.','Inspect the gap between each tip and the stem.','Draw tapered projecting leaves around the twig. Keep the branch path. Check for broad starts and sharp free tips from more than one view.']
    ]
  });
  Object.assign(B,{divided,lobes});
})();
