(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,pi,rad,lance,step,colors}=B;
  Object.assign(B.refs,{
    davis:['UC Davis · Leaves, axes and buds','https://psfaculty.plantsciences.ucdavis.edu/courses/plb102/lab1.html'],
    attachment:['IDtools · Where the leaf joins the stem','https://idtools.org/tools/1055/index.cfm?pageID=3233'],
    leaflet:['University of Florida · Odd and even pinnate leaves (PDF)','https://sfyl.ifas.ufl.edu/media/sfylifasufledu/baker/docs/pdf/horticulture/educator-resources/Tree-ID-Activity-with-Dichotomous-Key_Updated-2017.pdf#page=3'],
    oregon:['Oregon State · Leaf arrangements and conifers','https://landscapeplants.oregonstate.edu/plant-identification-examining-leaves'],
    needles:['USA National Phenology Network · Conifer leaf types (PDF)','https://northinlet.sc.edu/wp-content/uploads/2022/03/USA-NPN_Botany-Primer.pdf#page=40'],
    conifers:['Cornell · Reading conifer twigs','https://smallfarms.cornell.edu/2019/02/arent-they-all-just-pines-how-to-id-conifer-trees/']
  });
  const layouts=['Two ranks','Spiral','Opposite','Decussate','Whorled'];
  function distribution(mode,levels,rotate){
    const leaves=[],turn=[180,137.508,0,90,60][mode],copies=[1,1,2,2,3][mode];
    for(let n=0;n<levels;n++){
      for(let j=0;j<copies;j++){
        const angle=(rotate+n*turn+360*j/copies)*rad;
        leaves.push({n,angle,dx:Math.cos(angle),dz:Math.sin(angle)});
      }
    }
    return {leaves,turn,copies};
  }
  function drawShoot(k,s,[mode,levels,rotate,pitch]){
    const {leaves,turn,copies}=distribution(mode,levels,rotate);
    const {line,oval,word}=k;
    const rise=26,stemLength=rise*(levels-1),base=250+stemLength*.5;
    stage(k,s,'Phyllotaxy',()=>{
      const rows=leaves.slice().sort((a,b)=>a.dz-b.dz);
      function row(l){
        const y=base-l.n*rise;
        const reach=151*(1-.286*l.n/levels);
        const dir=[Math.cos(pitch*rad)*l.dx,-Math.sin(pitch*rad)+Math.sin(.205)*l.dz*Math.cos(pitch*rad)];
        const a=[216,y],b=B.blend(a,[216+dir[0]*reach,y+dir[1]*reach],.205);
        const factor=l.n===levels-1?B.warm:colors;
        line([a,b],l.dz>0?'#68763d':'#315744',3);
        lance(k,...b,Math.atan2(dir[0],-dir[1]),Math.hypot(...dir)*reach*.795,14+Math.abs(l.dx)*5,
          factor,l.dz>0?2:0,true);
      }
      for(const leaf of rows)if(leaf.dz<=0)row(leaf);
      B.taper(k,[216,377],[216,base-stemLength-23],6,2.4,'#615235');
      for(const leaf of rows)if(leaf.dz>0)row(leaf);
      for(let i=0;i<levels;i++)B.ring(k,216,base-rise*i,3.8,'#6a4328',i===levels-1?'#e98e3e':'#f9df92');
      B.lens(k,'Looking down',()=>{
        for(const leaf of leaves){
          const a=leaf.angle+pi*.5,d=88-leaf.n*4.85;
          const top=leaf.n===levels-1;
          const mid=step([0,0],a,d*.24);
          line([[0,0],mid],top?'#f4b24f':'#a2bf96',2);
          lance(k,...mid,a,d*.76,10,top?B.warm:colors,top?3:2,true);
        }
        B.ring(k,0,0,5,'#694631','#ffedb9');
      },'Orange marks the top node');
    },copies+' '+(copies===1?'leaf':'leaves')+' per node',turn.toFixed(mode===1?1:0)+'° turn per level');
  }
  B.chapter({
    group:'Leaves along a stem',selector:'Arrangement',choices:layouts,
    question:'Why do leaves on some stems form two rows and others spiral?',start:'spiral-shoot',
    controls:['Node levels/3 8','Turn plant/0 175 5/°/Rotates both the side and plan views.','Leaf elevation/12 34/°'],defaults:[6,20,23],
    sources:'manual davis oregon texas',
    heading:'Count leaves at a node before looking at the turn',
    evidence:'Phyllotaxy describes placement along a shoot. One leaf per node is alternate, a pair is opposite, and three or more form a whorl. The next node may rotate. This example uses a near-golden 137.5° step for a spiral and 60° for three-leaf whorls. Other turn angles occur. The plan view exaggerates the separation between levels.',
    experiment:'Pin Opposite and switch to Decussate. Rotate the plant and count the directions in plan view. Check how a leaf seen end-on can disappear from the side silhouette.',
    render:drawShoot,
    rows:[
      ['two-ranked','Two-ranked leaves','One leaf emerges at each node, alternating sides. A half turn stacks leaves into two ranks in a single plane.','Turn the plane edge on and both rows overlap. Use the top view to check.','Compare the height of a left leaf with the nearest right leaf.','Place one leaf per node with successive half turns. Preserve vertical spacing. Check for two ranks and staggered heights.','distichous alternate leaves'],
      ['spiral-shoot','Spiral phyllotaxy','One leaf starts at each height. Turning by a little less than half a circle distributes successive leaves around the stem.','The golden angle is one common construction. It cannot describe every alternate shoot.','Count how many headings appear as you add levels.','Build a spiral shoot with one leaf per node and a constant turn. Preserve internode spacing. Inspect the distribution from above.'],
      ['opposite-leaves','Aligned opposite pairs','Two leaves share a node and face away from one another. Aligning the pairs draws two vertical stacks.','A tilted view can make paired leaves look staggered. Check where both stalks meet.','Follow each pair back to a single gold dot.','Place an opposed pair at each node. Keep all pairs in the same plane. Verify matching attachment heights.'],
      ['decussate','Decussate pairs','Each opposite pair turns a quarter circle from the last. Four directions share space around a single stem.','Alternating just one leaf per height changes the pattern completely.','Compare the orange top pair with the green pair beneath it.','Rotate successive opposed leaf pairs by ninety degrees. Preserve pitch. Verify four directions in plan view.'],
      ['whorled','Whorled leaves','Several leaves leave a common level together. Repeating the whorl builds a tiered radial silhouette.','The example uses three leaves per level. Other species use larger groups or less regular spacing.','Count the orange blades around the highest node.','Place three leaves at each shared height. Preserve stem length. Check for three distinct starts at each node and stagger successive whorls.']
    ]
  });
  const attachments=['Petiolate','Sessile','Clasping','Perfoliate','Sheathing'];
  function drawAttachment(k,s,[mode,size,width,aspect]){
    const r=size*.5,start=mode===0?r+57:mode===1?r:0;
    const {line,oval,box,path,gradient}=k;
    function plan(){
      const w=width*.5,end=251,fill=gradient(0,-w,end,w,'#a9b856','#43824e','#195341');
      if(mode===0)line([[0,0],[start,0]],'#566630',8);
      let p='M'+start+' 0 ';
      if(mode===2)p='M'+(-r-4)+' '+(-r*.36)+' ';
      if(mode===3)p='M'+(-r-24)+' 0 ';
      const x=mode<2?start+70:25;
      p+=' C'+x+' '+(-w*1.35)+' 172 '+(-w*1.24)+' '+end+' 0 C173 '+(w*1.2)+' '+x+' '+(w*1.4)+' ';
      if(mode===2){
        p+=(-r-4)+' '+(r*.36)+' Q'+(r*1.67)+' 0 '+(-r-4)+' '+(-r*.36);
      }else p+=(mode===3?-r-24:start)+' 0';
      path(p+'Z',fill,'#30573d',1.8);
      line([[start,0],[end-1,0]],'#d3e2a2',2);
      for(let i=1;i<=5;i++){
        const x=start+(end-start)*i/7;
        for(const d of [-1,1])line([[x-8,0],[x+23,d*w*.64*Math.sin(pi*i/7)]],'#acc884',1.3);
      }
      if(mode===4)oval(0,0,r+7,r+7,'#8cb04f','#294b40',1.7);
      oval(0,0,r,r,'#986239','#503321',1.7);
      oval(0,0,r*.73,r*.73,'#ffd185');
    }
    function side(){
      box(-r,-103,r*2,216,gradient(-r,0,r,0,'#e6ae70','#a06d3a','#75533b'),r*.2);
      if(mode===0)line([[r,0],[start,0]],'#637034',7);
      if(mode===4){
        box(-r-5,-8,size+10,84,gradient(-r,0,r,0,'#93b158','#497a43','#375035'),8);
        B.curve(k,[-r-3,64],[r*.3,40],[r+4,2],2,'#ced97f');
      }
      if(mode===2||mode===3)oval(0,0,r+12,width*.135,'#357149','#30563e',2);
      const x=mode===3?-r-24:start;
      path('M'+x+' 0 Q91 '+(-width*.45)+' 251 -24 Q130 '+(width*.31)+' '+x+' 0Z',
        gradient(0,-width*.4,123,22,'#95b353','#346e48'),'#386043',1.6);
      if(mode===3)box(-r,-55,size,50,gradient(-r,0,r,0,'#e6ae70','#a06d3a','#75533b'));
      line([[x,0],[251,-24]],'#c5d887',1.5);
    }
    const a=aspect===0?plan:side,b=aspect===0?side:plan;
    stage(k,s,aspect===0?'Top view':'Side view',()=>{
      within(k,110,220,0,a,1.08);B.leader(k,[110+start*1.08,220],456,261);
      B.lens(k,aspect===0?'Side detail':'Top detail',()=>within(k,-30,0,0,b,1.21),
        ['A distinct stalk','Blade meets stem','Lobes wrap partway','Base surrounds stem','Sleeve along stem'][mode]);
    },attachments[mode]+' leaf',size+' units across stem');
  }
  B.chapter({
    group:'Leaf attachment',selector:'Junction',choices:attachments,
    question:'Should the leaf have a stalk or wrap around the stem?',start:'clasping-leaf',
    controls:['Stem diameter/20 48 2/ units','Blade width/92 160 2/ units','Main view/Top,Side'],defaults:[34,126,0],
    heading:'Examine the junction from two directions',
    sources:'attachment vt manual davis',
    evidence:'The petiole joins a blade to the stem. A sessile blade lacks that stalk. A clasping base reaches partway around the stem, a perfoliate base encloses it completely, and a sheath runs along the stem. These features can overlap. The drawings isolate a single cue in each view.',
    experiment:'Change Main view to Side. Compare a clasp with a sheath at equal stem diameter. Switch to Top and trace the path around the orange stem on the perfoliate example.',
    render:drawAttachment,
    rows:[
      ['petiolate','Petiolate leaf','A narrow stalk pushes the blade away from the stem. The gap helps separate overlapping leaves.','A projected angle can hide the stalk. Rotate the view before deciding the blade is attached directly.','Look between the orange stem and the broad blade.','Add a narrow petiole before each broad blade. Keep stem diameter fixed. Verify the interval from the side and above.'],
      ['sessile','Sessile leaf','The blade starts at the stem without an intervening stalk, giving the shoot a compact outline.','A very short petiole can disappear at low resolution. Inspect the junction closely.','Follow the central vein to the edge of the stem.','Attach the blade directly at the node. Preserve the blade tip. Verify that no bare petiole separates the blade and stem.'],
      ['clasping-leaf','Clasping leaf','Two basal lobes curl partway around a stem, making the leaf appear to grip its support.','Closing the gap behind the stem changes the attachment to a continuous ring.','Use Top to find the open gap behind the stem.','Wrap the two basal lobes partway around the stem. Maintain its diameter and check that the rear gap stays open.'],
      ['perfoliate','Perfoliate leaf','The blade surrounds the stem completely. In plan view the stem seems to pass through the leaf.','A stalk attached inside a shield-shaped blade is a different junction. Trace the continuing stem.','Check for green tissue all the way around the orange section.','Join the leaf base around the stem. Preserve the stem above and below. Verify a continuous ring in top view.'],
      ['leaf-sheath','Sheathing base','A broad lower section follows the stem like a sleeve before the blade projects outward.','A short collar or ring cannot convey the length of a sheath. Inspect the side view.','Find the slanting seam on the green sleeve.','Extend the leaf base down the stem as a fitted sheath. Keep blade width fixed and verify that the sleeve has visible vertical length.']
    ]
  });
  Object.assign(B,{distribution});
})();
