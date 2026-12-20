// The same cubic lobes are used for individual flowers, clusters and ray florets.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,pi,rad,step,lance,colors}=B;
  Object.assign(B.refs,{
    gentian:['Rutgers · Illustrated corolla and plant morphology','https://gentian.rutgers.edu/morph.htm'],
    symmetry:['Judd and colleagues · Floral symmetry (PDF)','https://sytsma.botany.wisc.edu/fieldbotany/pdf/JuddChpt4.pdf#page=11'],
    clusters:['NC State · Inflorescence terms with diagrams','https://herbarium.ncsu.edu/EG/image_sort/infl_terms.html'],
    tepals:['UC Davis · Petal-like parts in two whorls','https://psfaculty.plantsciences.ucdavis.edu/courses/plb102/lab7.html'],
    daisy:['University of Nebraska · Floret types and heads','https://passel2.unl.edu/view/lesson/518875935c4c/1'],
    vogel:['Vogel · A better way to construct the sunflower head','https://cir.nii.ac.jp/crid/1360292619323969152'],
    sunflower:['Plants & Python · Drawing a sunflower','https://plantsandpython.github.io/PlantsAndPython/E_3_LOOPS_AND_THE_GOLDEN_ANGLE/2_Modeling_Sunflowers.html'],
    symmetryLimits:['Journal of Experimental Botany · Departures from circular symmetry','https://academic.oup.com/jxb/article/73/11/3319/6547243']
  });
  const petalColors=[
    ['#882940','#df483c','#ff9f70','#ffd2a3'],
    ['#744351','#b24973','#f2859d','#ffdccc'],
    ['#8d4827','#e37824','#ffbd32','#ffeb87'],
    ['#747458','#d8bc86','#fff2c9','#fffdf1'],
    ['#482a51','#674895','#b493dc','#f9dff9'],
    ['#284936','#447940','#9eb346','#dddc69']
  ];
  function petal(k,x,y,angle,length,breadth,color=0,flat=false,lobing=0){
    const pal=petalColors[color];
    const c=k.c;
    within(k,x,y,angle,()=>{
      const u=breadth,v=length;
      const grad=flat?'#c3dca8':k.gradient(0,0,-u*.35,-v,...pal);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-u*.47,-v*.14,-u*1.35,-v*.65,-u*.76,-v*.892);
      c.quadraticCurveTo(-u*.5,-v*1.064,0,-v+lobing*v);
      c.quadraticCurveTo(u*.5,-v*1.064,u*.76,-v*.892);
      c.bezierCurveTo(u*1.35,-v*.65,u*.47,-v*.14,0,0);
      c.fillStyle=grad;c.fill();c.strokeStyle=flat?'#1a4a40':pal[0]+'85';c.lineWidth=flat?1.4:Math.max(.5,v*.01);c.stroke();
      if(!flat&&v>19){
        for(let i=-2;i<=2;i++){
          const a=i/2;
          B.curve(k,[0,-v*.071],[u*a*.37,-v*.56],[u*a*.671,-v*(.85-.12*Math.abs(a))],Math.max(.48,v*.011),'#fff4c66b');
        }
        k.oval(0,-v*.28,u*.135,v*.138,pal[0]+'82');
      }
    });
  }
  function flower(k,x,y,r,color=0,count=5,rotation=0){
    for(let i=0;i<count;i++)petal(k,x,y,rotation+tau*i/count,r,r*.44,color);
    k.oval(x,y,r*.265,r*.265,'#fed771','#96582d',Math.max(.4,r*.05));
    if(r>10)for(let i=0;i<5;i++)k.oval(...step([x,y],tau*i/5,r*.13),r*.04,r*.04,'#814a2b');
  }
  function symmetry(m,turn){
    const factors=[[1,1,1,1,1],[.63,.88,1.08,1.08,.88],[.67,1.03,1.09,.87,.53]][m];
    const axes=m===0?5:m===1?1:0;
    return {factors,axes,angles:factors.map((f,i)=>i*tau/5+turn*rad)};
  }
  B.chapter({
    group:'Flower symmetry',selector:'Symmetry',choices:['Radial','Bilateral','Asymmetric'],
    question:'Why do some flower faces have a clear top and bottom?',start:'bilateral-flower',
    controls:['Petal breadth/36 66 2/ units','Turn flower/0 89/°','Axis guides/Hidden,Shown'],defaults:[56,0,1],
    heading:'Fold the flower across a possible mirror line',
    sources:'symmetry vt gentian',
    evidence:'A radially symmetric flower has multiple mirror planes. A bilateral flower has one. An asymmetric flower has none. Our drawings simplify a single whorl of five petals. The count refers to the ideal petal geometry in the inset. Shading, overlapping edges and small inner details can break exact image symmetry.',
    experiment:'Compare the five lobe lengths in the inset. Turn the flower by 30°. Check which dashed lines still split the outline into matching halves. For the asymmetric example the dashed line is a failed test.',
    render(k,s,[m,width,turn,guides]){
      const {factors,axes,angles}=symmetry(m,turn),{line,oval}=k;
      function draw(map=false){
        for(let i=0;i<5;i++){
          const a=angles[i],r=137*factors[i];
          petal(k,0,0,a,r,width*factors[i]**.66,1,map,.028);
        }
        if(!map)for(let i=0;i<20;i++){
          const a=i*tau/20+turn*rad,r=28+(i%2)*12;
          const p=step([0,0],a,r);
          line([[0,0],p],'#f4af45',2);
          oval(...p,3.8,5.3,'#fadb5e','#8a4929',.8,a);
        }
        oval(0,0,15,15,'#744032','#ffcd70',2.2);
        if(guides){
          for(let i=0;i<Math.max(1,axes);i++){
            const a=turn*rad+i*pi/5;
            B.dash(k,[step([0,0],a,156),step([0,0],a+pi,156)],map?'#ffcd68':'#3e2d38',1.8);
          }
          if(!axes)for(let i=0;i<5;i++)B.ring(k,...step([0,0],angles[i],137*factors[i]),4);
        }
      }
      stage(k,s,'Corolla symmetry',()=>{
        within(k,217,226,0,()=>draw());
        B.lens(k,'Petal outlines',()=>within(k,0,0,0,()=>draw(true),.61),['Five axes','One axis','No mirror axis'][m]);
      },['Radial repetition','One matching pair of sides','Unequal opposite sides'][m],guides?(axes?'Mirror guides':'Test line'):'Guides hidden');
    },
    rows:[
      ['radial-flower','Radial symmetry','Five equal petals repeat around the center. Several mirror lines divide the ideal shape into matching halves.','A tilted camera compresses the far side. Check symmetry head on.','Trace two different mirror lines through the same flower.','Repeat evenly sized petals around the center. Preserve the flower’s outer span. Verify several mirror planes in the front view.','actinomorphic regular flower'],
      ['bilateral-flower','Bilateral flower','A small upper petal and matched pairs of different sizes give the bloom one mirror line and a clear orientation.','A single sideways offset can break the only matching pair. Check the actual petal silhouette.','Compare the left and right petals at each height.','Make the flower bilaterally symmetric. Preserve paired lengths across the main axis. Verify that only one mirror line remains.','zygomorphic irregular flower'],
      ['asymmetric-flower','Floral asymmetry','Unequal counterparts remove the final mirror line. The imbalance remains even after rotating the flower.','A missing or damaged petal can create a similar silhouette. Repeat the pattern on intact blooms if it is deliberate.','Compare the marked tips across the test line.','Give the flower an asymmetric set of petal lengths. Keep the petal count. Confirm no mirror line matches all tip positions.']
    ]
  });
  B.chapter({
    group:'Showy flower parts',selector:'Outer structures',choices:['Sepals and petals','Tepals','Colored bracts'],
    question:'Are the bright shapes around these flowers really petals?',start:'colored-bracts',
    controls:['Outer length/91 145 2/ units','Inner spread/56 100 2/%','Layer display/Combined,Separated'],defaults:[131,84,0],
    heading:'Inspect what sits inside the showy outline',
    sources:'blades tepals vt',
    evidence:'Petals and sepals are the inner and outer floral coverings. When the two sets look alike they are often called tepals. Bracts are modified leaves associated with a flower or cluster. The drawings separate the layers to reveal their positions. Color alone never determines the name.',
    experiment:'Choose Separated and inspect both layers. Switch from Tepals to Colored bracts, then count the small complete flowers at the center when the layers recombine.',
    render(k,s,[m,len,spread,split]){
      const n=m===1?3:5;
      function ring(outer){
        for(let i=0;i<n;i++){
          const a=tau*(i+(outer?.5:0))/n;
          if(!outer&&m===2)flower(k,...step([0,0],a,spread*.41),spread*.23,3);
          else petal(k,0,0,a,len*(outer?1:spread*.01),outer&&m===0?29:len*(outer?.37:.32),
            outer?[5,4,0][m]:[2,4,3][m]);
        }
        if(!outer)flower(k,0,0,m===2?spread*.2:21,2,7);
      }
      stage(k,s,'Outer and inner layers',()=>{
        if(split){
          within(k,125,225,0,()=>ring(true),.74);
          within(k,336,225,0,()=>ring(false),.7);
          k.word('Outer',124,361,16,k.teal,650,'center');k.word('Inner',335,361,16,k.teal,650,'center');
        }else within(k,216,225,0,()=>{ring(true);ring(false)});
        B.lens(k,'Center detail',()=>within(k,0,0,0,()=>ring(false),1.31),
          ['Petals inside sepals','Two similar whorls','Multiple small flowers'][m]);
      },['Petals and sepals','Similar petal-like parts','Leaf-like bracts'][m],n+' outer parts');
    },
    rows:[
      ['petals-sepals','Petals and sepals','Distinct green outer parts sit behind the inner petals. Their alternating positions make the two whorls easy to follow.','Sepals are not always green. Shape and attachment can matter more than pigment.','Separate the layers to inspect the outer points.','Place narrow outer sepals behind a distinct petal ring. Keep the flower center fixed. Check both layers from front and back.'],
      ['tepals','Tepals','When the two floral coverings look much alike, repeated petal-like parts create a layered star.','Two layers of three are a common lily-like arrangement, not a count required by the term.','Match the color and shape of both whorls.','Render two alternating rings of similar tepals. Preserve the shared center. Confirm three parts in each ring in the separated view.'],
      ['colored-bracts','Colored bracts','Large colored leaves frame a cluster of small flowers. At a distance the whole group can read as one bloom.','Simply enlarging each petal loses the small flowers nested within the display.','Look at the many cream centers gathered above the red bracts.','Frame a tight cluster of complete flowers with broad colored bracts. Keep the cluster compact. Verify individual blooms at close range.']
    ]
  });
  function section(mode,t){
    switch(mode){
      case 0:return .283+.053*t;
      case 1:return .259+.73*t;
      case 2:return .27+.74*Math.max(0,(t-.73)/.27)**.53;
      case 3:return .21+.7*Math.sin(t*pi*.605)**.59;
      case 4:return .16+.84*Math.max(0,(t-.1)/.9)**.86;
    }
  }
  const profiles=['Tube','Funnel','Salver','Bell','Wheel'];
  B.chapter({
    group:'Fused petals',selector:'Side profile',choices:profiles,
    question:'How do I distinguish a bell flower from a funnel or a trumpet?',start:'salver-corolla',
    controls:['Profile depth/118 218 5/ units','Spread scale/73 119 2/ units','Lobes/3 8'],defaults:[178,101,5],
    heading:'Follow a single petal from the base to the mouth',
    sources:'gentian vt',
    evidence:'A corolla is the petal whorl. A joined corolla can form a narrow tube, widen steadily like a funnel, open abruptly after a narrow throat, round out like a bell or spread almost flat. Our illustrative cross-sections use different width curves and shorten the wheel-shaped version to keep its shallow base.',
    experiment:'Pin Funnel and switch to Salver at the same depth and spread. Measure how long the two sides stay close. Compare the narrow mouth of Tube with the rounded belly of Bell.',
    render(k,s,[m,depth,w,parts]){
      const {line,oval,gradient}=k,h=m===4?depth*.22:depth,baseY=m===4?234:311;
      const path=(t,side)=>[side*w*section(m,t),-h*t];
      const points=Array.from({length:61},(_,i)=>path(i/60,-1)).concat(Array.from({length:61},(_,i)=>path(1-i/60,1)));
      const r=w*section(m,1);
      stage(k,s,'Corolla profile',()=>{
        within(k,215,baseY,0,()=>{
          line([[0,70+(311-baseY)],[0,-4]],'#4d7340',7);
          for(let i=-1;i<=1;i++)lance(k,0,22,.58*i,61,9,colors,1);
          line([...points,points[0]],'#9c453d',1.75,gradient(-w,0,w,-h*.23,'#8e3340','#d5534c','#fead78','#e88055','#a13f43'));
          for(let i=1;i<parts;i++){
            const f=Math.cos(pi*i/parts);
            line(Array.from({length:61},(_,j)=>path(j/60,f)),'#ffdea890',1.59);
          }
          oval(0,-h,r,r*.193,'#793242','#ffbb77',2);
          for(let i=0;i<parts;i++){
            const a=(i+.5)*pi/parts;
            petal(k,r*Math.cos(a),-h+Math.sin(a)*r*.177,pi*.42*Math.cos(a),r*.27+8,
              Math.max(4,Math.sin(a)*r*pi*.68/parts),0);
          }
        });
        B.lens(k,'Center section',()=>{
          const d=.66;
          within(k,0,h*d*.5,0,()=>{
            for(const sign of [-1,1])line(Array.from({length:61},(_,i)=>path(i/60,sign)),'#ffbc74',4.7);
            B.dash(k,[[0,0],[0,-h]],'#b7d5b9',1.6);
            line([path(0,-1),path(0,1)],'#e4b582',2);
          },d);
        },['Narrow and parallel','Steady opening','Late flare','Rounded expansion','Shallow spreading base'][m]);
      },profiles[m]+' profile',parts+' modeled lobes');
    },rows:[
      ['tubular-corolla','Tubular corolla','Fused petals maintain nearly the same narrow width along their length. The throat dominates the silhouette.','A straight-on view can hide the depth of a long tube. Check the side profile.','Compare the yellow lines from the base to the opening.','Keep the fused petals narrow along their length. Preserve lobe count. Verify nearly parallel sides in section.'],
      ['funnel-corolla','Funnel-shaped corolla','The sides spread gradually from a narrow base to a broad mouth, making a continuous flare.','An abrupt bend at the rim suggests a different flower shape.','Trace the widening gap between the lines.','Build a funnel-shaped bloom with steady widening. Preserve depth and mouth size. Check that the flare starts near the base.'],
      ['salver-corolla','Salver-shaped corolla','A long narrow tube ends in a sudden spread of lobes, like a small platform on a stem.','The front view can resemble a flat wheel. A side view reveals the long tube beneath.','Find the bend where the sides turn out.','Keep a narrow tube below a broad spreading rim. Preserve the radial pattern. Verify the abrupt change near the opening in profile.'],
      ['bell-corolla','Bell-shaped corolla','A rounded widening near the base creates a full belly before the mouth. The curved sides read as a bell.','Straight sides remove the rounded volume and give a funnel-like outline.','Compare the curve near the base with the funnel.','Give joined petals a rounded bell profile. Keep the lobe count. Check that the lower section bulges outward before the rim.','campanulate'],
      ['wheel-corolla','Wheel-shaped corolla','A very short fused base allows the petals to spread almost flat, keeping the center and rim close in depth.','A long tube hidden behind a similar rim belongs to the salver-shaped construction.','Compare the small base-to-rim distance with the mouth width.','Make a rotate corolla with a short center and spreading lobes. Retain the same mouth scale. Check the shallow side view.','rotate corolla']
    ]
  });
  Object.assign(B,{flower,petal,petalColors,symmetry,section});
})();
