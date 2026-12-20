(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,pi,rad,step,lance,flower,petal}=B;
  const clusterNames=['Spike','Raceme','Corymb','Umbel','Compound umbel','Panicle','Cyme'];
  function cluster(m,count,span){
    const stems=[],blooms=[];
    const stalk=(a,b,w=2.1)=>stems.push({a,b,w});
    const add=(p,r,rank)=>blooms.push({p,r,rank});
    const top=[0,-239];
    if(m===0||m===1||m===2||m===5){
      stalk([0,0],top,4.4);
      for(let j=0;j<count;j++){
        const f=j/(count-1),dir=j%2?1:-1;
        const r=[17,22,18,0,0,13][m];
        const node=[0,-74-161*f];
        if(m===0)add([dir*9,node[1]],r,f);
        if(m===1){
          const p=[dir*61,-104-161*f];
          stalk(node,p);add(p,r,f);
        }
        if(m===2){
          const p=[dir*(span*(1-f)+11),-255-13*f];
          stalk(node,p);add(p,r,f);
        }
        if(m===5){
          const p=[dir*(30+(span-55)*(1-f)),-139-136*f];
          stalk(node,p,3.2);
          for(let q=1;q<=3;q++){
            const start=B.blend(node,p,q*.23);
            const end=[start[0]+dir*(q%2?21:8),start[1]+(q%2?-6:-23)];
            stalk(start,end,1.8);
            add(end,r,Math.min(.99,f*.8+q*.04));
          }
          add(p,r,Math.min(1,f*.8+.17));
        }
      }
    }else if(m===3||m===4){
      const o=[0,-124];stalk([0,0],o,5);
      for(let j=0;j<count;j++){
        const t=2*j/(count-1)-1;
        const p=[Math.sin(1.09*t)*span,-135-119*Math.cos(1.09*t)];
        stalk(o,p,2.4);
        if(m===3)add(p,20,1-Math.abs(t));
        else{
          for(let i=0;i<5;i++){
            const a=t*.95+(i-2)*.55;
            const q=step(p,a,33);
            stalk(p,q,1.75);add(q,10,Math.min(1,(1-Math.abs(t))*.56+(2-Math.abs(i-2))*.22));
          }
        }
      }
    }else{
      const fork=[0,-126];
      stalk([0,0],fork,4.8);stalk(fork,[0,-265],3.7);
      add([0,-265],25,0);
      for(const d of [-1,1]){
        let from=fork;
        const n=Math.floor((count-1+(d<0?1:0))/2);
        for(let i=0;i<n;i++){
          const t=(i+1)/n;
          const q=[d*span*t,-156-22*t],p=[q[0],-260+t*63];
          stalk(from,q,3.1);stalk(q,p);
          add(p,22-t*4,t);from=q;
        }
      }
    }
    return {stems,blooms};
  }
  function drawClusters(k,s,[mode,count,size,progress]){
    const {stems,blooms}=cluster(mode,count,136);
    const open=blooms.filter(b=>b.rank<=progress*.01).length;
    function draw(map=false){
      const {line,oval}=k,scale=size*.01;
      for(const {a,b,w} of stems)line([a,b],map?'#e7d4a0':'#3e6342',map?2.45:w);
      if(!map)for(const d of [-1,1])lance(k,0,d<0?-14:-45,d*1.07,102,19,B.colors,d<0?2:1,true);
      for(const {p,r,rank} of blooms){
        const unfurled=rank<=progress*.01;
        if(map)oval(...p,6,6,unfurled?'#ffcd63':'#8fc2ac');
        else if(unfurled)flower(k,...p,r*scale,rank<.51?0:1,5,rank*1.7);
        else{
          const x=mode===0?Math.sign(p[0])*5:p[0];
          oval(x,p[1],r*.33*scale,r*.59*scale,'#a8414d','#6b4537',1.2);
          for(const d of [-1,1])lance(k,x,p[1]+r*.57*scale,d*.45,r*.69*scale,r*.21*scale,B.colors,2);
        }
      }
    }
    stage(k,s,'Inflorescence',()=>{
      within(k,215,369,0,()=>draw());
      B.lens(k,'Stalk map',()=>within(k,0,80,0,()=>draw(true),.555),'Gold dots are open flowers');
    },clusterNames[mode],open+' open of '+blooms.length+' blooms');
  }
  B.chapter({
    group:'Flower clusters',selector:'Cluster type',choices:clusterNames,
    question:'Which flowering shoots branch and which carry flowers directly?',start:'compound-umbel',
    controls:['Main repeats/5 12//The number of main flowers or repeated groups.','Flower size/72 122 2/%','Opening stage/0 100 5/%/Illustrative opening sequence, not elapsed time.'],defaults:[7,100,75],
    sources:'clusters blades vt',
    heading:'Follow the stalks, then check the opening order',
    evidence:'An inflorescence is the flower-bearing part of a shoot. A pedicel is one flower’s own stalk. Indeterminate arrangements often open from below or outside. In a cyme, a terminal flower opens first. The simplified ranks here show an example order. They do not predict dates or require all flowers to open in lockstep.',
    experiment:'Pin Raceme and compare Spike. Look for individual stalks. Compare Corymb and Umbel near the top, then trace each stalk back down. Set Opening stage to zero and inspect Cyme.',
    render:drawClusters,
    rows:[
      ['flower-spike','Spike inflorescence','Flowers sit directly along a long axis. Their close attachment produces a narrow vertical band.','A tiny flower stalk can be hard to see from a distance. Verify the junction before simplifying.','Look at the gold dots next to the central axis.','Place flowers directly against the main axis. Preserve flower count. Verify there are no individual stalks between flowers and stem.'],
      ['raceme','Raceme','Individual flower stalks leave different heights of one long axis. The side gaps expose the main line.','Adding secondary flower-bearing axes creates a branching system instead.','Trace each short stalk straight back to the main axis.','Attach a single bloom to each side stalk. Preserve the central axis and count. Verify the lower flowers open first in this scene.'],
      ['corymb','Corymb','Longer lower stalks lift their flowers toward the height of the upper ones, creating a level or gently curved top.','An umbel can have a similar top edge. Inspect the different starting heights.','Compare where the widest and nearest blooms attach.','Lengthen lower stalks to form a shallow crown of flowers. Preserve their staggered origins. Check the near-level tops.'],
      ['umbel','Simple umbel','Many flower stalks spread outward from one point like umbrella ribs. Their ends can trace a dome.','An even dome alone cannot distinguish this arrangement from a corymb.','Find the single hub below all the flowers.','Radiate the flower stalks from one hub. Preserve the flower count. Check that each connects directly to the shared point.'],
      ['compound-umbel','Compound umbel','Each spoke carries a smaller umbel, repeating the same spreading structure at two scales.','If the little groups overlap too much they merge into a single dome.','Count the small five-flower fans before tracing their main spokes.','Repeat a smaller umbel at each major spoke. Preserve overall spread. Verify two levels of hubs at close range.'],
      ['panicle','Panicle','A long central stem carries side axes that bear several flowers of their own. Progressively shorter axes give the example a taper.','Real panicles vary widely in outline. The branching hierarchy matters more than a triangle.','Follow one lower side axis to several individual flowers.','Build a branched flower cluster on an elongated axis. Preserve the main stem. Check that each side axis supports multiple flowers.'],
      ['cyme','Cyme','The main axis ends in a flower that opens before younger shoots continue beside it. This creates a center-first display.','A flat crown without opening order or visible branches can be mistaken for a corymb.','At stage zero find the one open flower at the center.','End the main axis with the first bloom. Keep the overall cluster span. Verify that lateral flowers open afterward.']
    ]
  });
  const golden=pi*(3-Math.sqrt(5));
  function disc(count,radius,angle=golden,power=.5){
    return Array.from({length:count},(_,i)=>{
      const r=radius*((i+.5)/count)**power;
      return {p:step([0,0],i*angle,r),a:i*angle,r};
    });
  }
  function discFlorets(k,spots,r,highlight=0){
    for(const [i,{p,a}] of spots.entries()){
      const color=highlight&&i%highlight===0?'#693029':i%4?'#d8811c':'#f3a629';
      k.oval(...p,r*.92,r,color,'#6e3a23',Math.min(1.5,r*.14),a);
      k.oval(p[0]-r*.24,p[1]-r*.27,r*.31,r*.37,highlight&&i%highlight===0?'#eaf6bb':'#ffe88b');
    }
  }
  function head(k,s,[mode,count,scale]){
    const radius=mode===0?78:mode===1?116:79;
    const points=disc(count,radius);
    const {oval,line}=k;
    stage(k,s,'Composite head',()=>{
      within(k,213,225,0,()=>{
        for(let i=0;i<21;i++)lance(k,0,0,tau*i/21,radius+19,22,B.colors,i%3);
        if(mode===0){
          for(let i=0;i<19;i++)petal(k,...step([0,0],tau*i/19,67),tau*i/19,82*scale*.01,20,3,false,.04);
        }
        if(mode===2){
          for(const {p,a,r} of points.slice().reverse())petal(k,...p,a,(31+r*.45)*scale*.01,9.4,2,false,.035);
        }else{
          oval(0,0,radius,radius,'#934b1e');
          discFlorets(k,points,radius/Math.sqrt(count)*(mode===1?scale*.01:.96));
        }
      });
      B.lens(k,'Individual florets',()=>{
        for(const x of (mode===0?[-36,36]:[0])){
          const tube=mode===1||x>0;
          k.line([[x,64],[x,19]],'#86a35b',5.5);
          if(tube){
            k.box(x-13,-15,26,60,'#d78427',10);
            for(let i=-2;i<=2;i++)petal(k,x,-8,i*.51,30,7.8,2);
          }else{
            petal(k,x,35,0,107,25,mode===2?2:3,false,.06);
            line([[x,20],[x,-12]],'#8f4726',2);
          }
          oval(x,38,7,9,'#a8b964');
        }
      },['Ray and disk','Tubular disk floret','Strap-shaped floret'][mode]);
    },['Radiate','Discoid','Ligulate'][mode]+' head',count+(mode===0?19:0)+' modeled florets');
  }
  B.chapter({
    group:'Composite flowers',selector:'Head type',choices:['Radiate','Discoid','Ligulate'],
    question:'Why does a daisy look like a flower made of smaller flowers?',
    controls:['Central sites/58 262 4','Floret scale/74 108 2/%/Length of straps or size of tubular flowers.'],defaults:[138,100],
    sources:'daisy clusters',
    heading:'A flower head can contain many separate flowers',
    evidence:'The small flowers of a composite head are florets. A radiate head combines outer rays with a center of disk florets. A discoid head contains disk florets, while a ligulate head has strap-shaped florets throughout. The inset separates individual types. Count and size are artistic controls.',
    experiment:'Pin Radiate and switch to Discoid. Now choose Ligulate at the same central count. Compare the structures near the edge and at the center.',
    render:head,
    rows:[
      ['radiate-head','Radiate flower head','Long outer ray florets surround a denser center of disk florets, making two easily distinguished textures.','Treating the center as a smooth painted spot loses its small repeating structure.','Compare the pale rim with the packed orange center.','Place ray florets around a disk of small tubular florets. Keep center size fixed. Verify the contrast between rim and interior.'],
      ['discoid-head','Discoid flower head','Only short disk florets fill the head. Their clustered openings create a button-like surface.','Uniform round dots can look like seeds from close up. Add individual flower depth where visible.','Inspect the tubular flower in the inset.','Build a head composed of tubular disk florets. Keep the plant stem and scale. Confirm no outer ring of long rays remains.'],
      ['ligulate-head','Ligulate flower head','Strap-shaped florets repeat from center to edge, producing a layered tuft like a dandelion.','Cutting all straps to the same visible length can flatten the tuft.','Trace several overlapping straps toward the middle.','Layer strap-like florets across the whole head. Preserve overall size. Check that central and outer flowers share the same structure.']
    ]
  });
  const turns=[tau*2/5,tau*5/13,golden];
  function drawSpiral(k,s,[m,n,delta,trace]){
    const angle=turns[m]+delta*.01*rad,points=disc(n,143,angle);
    const stride=[0,5,8,13,21,34][trace];
    const {oval,line,word}=k;
    stage(k,s,'Phyllotactic packing',()=>{
      within(k,208,225,0,()=>{
        for(let i=0;i<32;i++)lance(k,0,0,tau*i/32,165,23,B.colors,i%3+1);
        oval(0,0,151,151,'#2c4537','#4c6938',3);
        discFlorets(k,points,138/Math.sqrt(n),stride);
        if(stride)line(points.filter((p,i)=>i%stride===0).map(o=>o.p),'#ffecc5',1.7);
      });
      B.lens(k,'First 15 turns',()=>{
        const loc=Array.from({length:16},(_,i)=>step([0,0],angle*i,27+3.9*i));
        line(loc,'#e1e8be80',1.7);
        loc.forEach(([x,y],i)=>oval(x,y,4.1,4.1,i===0?'#ffe9b0':i===15?'#f68d57':'#9ec979'));
      },'Turn  '+(angle/rad).toFixed(3)+'°');
    },n+' sites',stride?'Every '+stride+' indices':'Trace off');
  }
  B.chapter({
    group:'Spiral packing',selector:'Base turn',choices:['Two fifths','Five thirteenths','Golden angle'],
    question:'How do I fill a sunflower disk without obvious radial spokes?',start:'golden-angle',
    controls:['Sites/50 650 10','Turn offset/-100 100/ hundredths of a degree','Trace/Off,Every 5,Every 8,Every 13,Every 21,Every 34'],defaults:[410,0,3],
    sources:'vogel sunflower symmetryLimits',
    heading:'Repeat one turn and change only the radius',
    evidence:'Following Vogel’s construction, the site angle advances by a constant and the radius grows with the square root of the index plus half a step. Each new site then adds equal nominal disk area. A trace connects every chosen index interval to reveal spiral families. Natural heads can be distorted, noncircular or depart from familiar counts.',
    experiment:'At zero offset choose Two fifths and trace every fifth index. Try Five thirteenths with a stride of 13. Pin the result and change to Golden angle. Vary only the offset and watch the outer rim.',
    render:drawSpiral,
    rows:[
      ['rational-turn','Rational divergence','Moving two fifths of a turn returns to the starting direction every fifth point, leaving five pronounced spokes.','Coincident directions leave large gaps when the goal is a tightly packed disk.','Select Every 5 and inspect the line from center to edge.','Arrange sites with a two-fifths turn. Keep the radial spacing law fixed. Verify that the fifth step returns to the same direction.'],
      ['spiral-resonance','Thirteen-spoke resonance','A five-thirteenths turn is close to the golden angle. It still repeats its heading after thirteen additions, especially visible at the rim.','A short sequence may hide the repetition. Increasing the count can reveal an unwanted alignment.','Trace every thirteenth site with zero offset.','Use a five-thirteenths turn for a repeating rosette. Preserve site count and radius. Verify thirteen heading classes at zero offset.'],
      ['golden-angle','Golden-angle phyllotaxis','Turning about 137.508 degrees avoids exact short repeats. Nearby points line up in curving families instead of straight rays.','This is a graphic packing model. Changing the outline or growth rule changes the visible spirals.','At zero offset compare the traces for 13 and 21.','Lay out a disk with the golden angle and square-root radius. Keep its radius and site count fixed. Compare the outer gaps against a nearby repeating turn.']
    ]
  });
  Object.assign(B,{cluster,disc,golden,turns});
})();
