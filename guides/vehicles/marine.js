// Ideal hulls and dimensions for illustration. All plan views and line
// drawings below sample the same analytic surface, including the cut views.
(() => {
  'use strict';
  const g=window.guide,M=g.models;
  const {round,turn,deg,dashed,arrow,dimension,pin,plate,study}=g.vehicle;
  const lines=['US Naval Academy · Reading a ship’s lines plan','https://www.usna.edu/NAOE/_files/documents/Courses/EN400/02.02_Ch_2_AY23.pdf#page=12'];
  const hydro=['MIT · Hydrostatics and floating bodies','https://www.ocw.mit.edu/courses/2-019-design-of-ocean-systems-spring-2011/f0cc4e483a7d4b78760f9b0908f51c44_MIT2_019S11_HydStr1.pdf#page=11'];
  const forces=['US Naval Academy · Buoyancy and static stability','https://www.usna.edu/NAOE/_files/documents/Courses/EN486/02_-_Buoyancy_and_Static_Stability.pdf#page=2'];
  const forms=['ITTC · Dictionary of ship hydrodynamics','https://cdn.navalapp.com/uploads/2020/09/Dictionary_of_Ship_Hydrodynamics_ITTC.pdf#page=48'];
  const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const closed=(k,pts,ink,fill,w=2)=>k.line([...pts,pts[0]],ink,w,fill);
  M.hullSection=(mode,beam,draft,freeboard)=>{
    const sections=[];
    function add(x,b,d,v){
      // Station coordinates in metres, relative to still water.
      const half=b/2,profile=[[x-half,freeboard],[x-.88*half,0]];
      if(v===0)profile.push([x-.76*half,-d],[x+.76*half,-d]);
      if(v===1)profile.push([x-.78*half,-.26*d],[x,-d],[x+.78*half,-.26*d]);
      if(v===2)for(let i=1;i<40;i++){
        const angle=Math.PI*i/40;
        profile.push([x-.88*half*Math.cos(angle),-d*Math.sin(angle)]);
      }
      profile.push([x+.88*half,0],[x+half,freeboard]);
      sections.push(profile);
    }
    if(mode<3)add(0,beam,draft,mode);
    if(mode===3)for(const d of [-1,1])add(d*.36*beam,.28*beam,draft,2);
    if(mode===4){
      add(0,.39*beam,draft,1);
      for(const d of [-1,1])add(d*.42*beam,.16*beam,draft*.58,2);
    }
    return {sections};
  };
  study({
    group:'Boat hulls',selector:'End section',model:M.hullSection,
    question:'What makes a boat look flat, rounded or split in two from the front?',
    controls:['Overall beam/3 7 0.1/ m','Draft/0.4 1.6 0.1/ m','Freeboard/0.5 1.4 0.1/ m'],
    defaults:[5,1.1,.9],
    links:[['Motorboat Operator Training Course · Hull types','https://bml.ucdavis.edu/sites/g/files/dgvnsk9221/files/inline-files/MOTC_MOCC_Student_Manual_v10.30.2017.pdf#page=10'],['University of Hawaiʻi · Transportation and ship design','https://manoa.hawaii.edu/exploringourfluidearth/physical/navigation-and-transportation/transportation-and-ship-design'],lines],
    heading:'Follow the skin below the water',
    evidence:'Beam is width, draft is the vertical distance from the waterline to the bottom here, and freeboard runs up to the deck edge. The end sections use the same outer envelope. Changing the bottom or splitting the hull changes immersed area. The examples deliberately leave mass and hull length unspecified.',
    experiment:'Set the section with a flat floor as Before. Change only the cross section, compare the bottom corners, then count the separate patches at the waterline. Reduce draft to see what the outline still tells you.',
    rows:[
      ['flat-hull','Flat bottom','A level bottom carries width across much of the immersed section. The sharp meeting of side and bottom is a hard chine.','A single section cannot tell you the shape of the bow or the running trim at speed.','Find the long dark floor between the two amber corners.','Show a flat-bottom hull in end view. Hold beam and draft. Mark the hard chines and check the bottom stays level between them.','flatboat skiff jon boat hard chine'],
      ['v-hull','V bottom','Two bottom panels rise from a central keel to the chines. This rise sets the deadrise angle at this station.','Deadrise can change from bow to stern. A narrow bow view cannot describe the entire hull.','Compare the height of the amber chines with the center of the keel.','Give the boat a symmetric V section. Keep the waterline, beam and draft. Verify that both bottom panels rise equally to the chines.','vee deadrise keeled planing'],
      ['round-hull','Round bilge','A continuous curve carries the side into the bottom. The turn of the bilge replaces a sharp corner.','A smoothly curved section alone cannot predict roll response or resistance.','Look below the waterline for the uninterrupted change of slope.','Round the immersed section into an elliptical bilge. Preserve beam and draft. Inspect both transitions for a hard corner.','round bottom soft bilge displacement hull'],
      ['catamaran','Catamaran','Two separated main hulls carry a bridge deck. Water lies between the hulls as well as outside them.','The distance under the bridge matters in waves. The calm section shows no impact or structural loads.','Trace two independent submerged contours and the air gap below the deck.','Split a monohull into two matching hulls under a shared deck. Hold overall width. Confirm separate underwater outlines and an open tunnel.','twin hull multihull bridge deck'],
      ['trimaran','Trimaran','Two outriggers flank a larger center hull. Their depth and spacing can differ from the main body.','The shorter immersed depth shown here is a design choice. Outriggers may emerge as the boat moves.','Find the deeper centerline and the two shallow outboard sections.','Build a trimaran section with a deep central hull and smaller mirrored floats. Preserve the outside beam and confirm three distinct waterline patches.','multihull ama outrigger float']
    ],
    render(k,s,[mode,B,T,F]){
      const {head,foot,word,ink,teal,rust,line,box,gradient}=k;
      const {sections}=M.hullSection(mode,B,T,F);
      head(s.title,'End section · still water');
      const scale=76,X=x=>360+scale*x,Y=y=>245-scale*y;
      const deck=Y(F);
      plate(k,21,65,677,330,'#e1ecea');
      box(21,245,677,150,gradient(0,245,0,395,'#b7deda','#86bdbb'),7);
      const cabinW=B*scale*.43;
      box(360-cabinW/2,deck-36,cabinW,36,'#fffae8',7,ink,2);
      for(const side of [-1,1])box(360+side*cabinW*.23-cabinW*.19,deck-30,cabinW*.38,19,ink,4);
      for(const profile of sections){
        const pts=profile.map(([x,z])=>[X(x),Y(z)]);
        closed(k,pts,ink,gradient(0,deck,0,Y(-T),'#f7be76','#cc723c','#8d4932'),2.8);
        const immersed=pts.slice(1,-1);
        closed(k,immersed,ink,gradient(0,245,0,Y(-T),'#3c8287','#144357'));
        line([pts[1],pts.at(-2)],'#ffead1',3);
        if(mode<2)for(const p of [pts[2],pts.at(-3)])pin(k,...p,5);
      }
      box(X(-B/2),deck-3,B*scale,9,ink,2);
      dimension(k,X(-B/2),X(B/2),94,round(B,2)+' m beam',teal);
      dashed(k,[[30,245],[690,245]],teal,1.6,7);
      line([[52,245],[52,Y(-T)],[X(0),Y(-T)]],ink,1.5);
      line([[667,245],[667,deck],[X(B/2),deck]],ink,1.5);
      word('T',42,250+T*scale/2,18,ink,680,'right');
      word('F',677,250-F*scale/2,18,rust,680);
      foot('Draft T   '+round(T,2)+' m   ·   Freeboard F   '+round(F,2)+' m',sections.length+' immersed '+(mode<3?'body':'bodies'));
    }
  });

  // u is signed length from amidships in half-lengths, z the rise from
  // keel in drafts, r signed transverse distance in half-beams.
  M.hull=(a,b,B=4)=>{
    const L=14,T=1.6;
    const half=(u,z)=>(1-Math.abs(u)**a)*z**b;
    const cm=1/(b+1),cw=a/(a+1),cp=cw,cb=cm*cp;
    const box=L*B*T,water=L*B*cw,section=B*T*cm;
    return {half,L,B,T,cm,cw,cp,cb,box,water,section,volume:box*cb};
  };
  M.hullCut=(mode,cut,a,b)=>{
    const q=cut/100,points=[];
    const half=(u,z)=>(1-Math.abs(u)**a)*z**b;
    // The part of a vertical buttock plane inside the waterline extends
    // to |u| = (1 - q)^(1/a). Invert the same breadth law for its height.
    const edge=(1-q)**(1/a);
    for(let i=0;i<=80;i++){
      const t=i/80;
      if(mode===0)points.push([q,half(q,t),t]);
      if(mode===1)points.push([2*t-1,half(2*t-1,q),q]);
      if(mode===2){
        const x=(2*t-1)*edge;
        points.push([x,q,Math.min(1,(q/(1-Math.abs(x)**a))**(1/b))]);
      }
    }
    if(mode<2)points.push(...points.slice().reverse().map(([x,y,z])=>[x,-y,z]));
    return points;
  };
  function mesh(k,h,show,project){
    for(let i=0;i<=12;i++){
      const z=1-i/12,pts=samples(64,t=>project(t*2-1,h.half(t*2-1,z),z));
      const other=samples(64,t=>project(1-t*2,-h.half(1-t*2,z),z));
      closed(k,pts.concat(other),show===1?'#427b7f':'#6a9698',i===0?'#99c9bf70':null,show===1?1.6:1);
    }
    for(let i=-9;i<=9;i++){
      const x=i/10;
      const pts=samples(35,z=>project(x,h.half(x,z),z));
      const other=samples(35,t=>project(x,-h.half(x,1-t),1-t));
      closed(k,pts.concat(other),show===0?'#21535f':'#396b74',null,show===0?1.8:1);
    }
  }
  const ends='Fullness toward ends/1 6 0.25//Larger keeps more of the middle width into the ends.';
  const floor='Bottom curvature/0.2 2 0.1//Larger leaves less width near the keel.';
  study({
    group:'Ship lines',selector:'Cutting plane',model:M.hullCut,
    question:'How do the top, side and end drawings describe the very same ship?',
    controls:['Slice position/10 90 5/%/Distance from amidships, keel or centerline in the selected direction.',ends,floor],
    defaults:[55,2,.6],
    links:[lines,['US Naval Academy · Reference planes and ship geometry','https://usna.edu/NAOE/_files/documents/Courses/EN400/02.02%20Chapter%202.pdf#page=9']],
    heading:'Slice one surface three ways',
    evidence:'A lines plan represents a curved shell through intersections with parallel planes. This synthetic 14 m × 4 m hull has 1.6 m of draft. Its half-breadth is 2 m times (1 − |u|ᵃ) times zᵇ. Here u runs from −1 to 1 along the hull, and z runs from the keel at 0 to the waterline at 1. The drawings show both halves with vertical exaggeration.',
    experiment:'Drag the slice through the same mesh. At a fixed station, compare full width at the waterline with the top view. Switch to a buttock plane and check how its endpoints move inward as it moves sideways.',
    rows:[
      ['hull-station','Station section','A transverse slice gives an end view at one point along the boat. A set of these sections makes the body plan.','A body plan often superimposes forward and aft half-sections. This drawing shows one whole, symmetric slice.','Slide toward the pointed end and look for the section narrowing at the same draft.','Generate station sections from one shared hull surface. Keep the keel and waterline fixed. Check that the middle section is widest and end sections narrow.','body plan frames transverse ship boat section'],
      ['waterline-plan','Waterline plan','A horizontal cut reveals the width at every position along the hull. A stack of waterlines shows where it fills out.','This is a full top view. Traditional half-breadth plans can omit the mirrored side. The selected cut need not be the floating waterline.','Raise the slice from keel toward the surface and watch both edges spread.','Cut a horizontal waterline through the same ship surface. Preserve station locations. Check that its width matches the two intersections on each station.','half breadth lines plan top waterplane contour'],
      ['buttock-line','Buttock line','A vertical cut running along the hull reveals how the bottom rises toward the ends at a chosen distance from the center.','The outer silhouette alone hides interior longitudinal cuts. A buttock line belongs to one fixed transverse offset.','Move outward and compare where the rust curve meets the top edge at each end.','Plot a longitudinal buttock line at a fixed offset. Keep the hull mesh. Verify both waterline crossings against the corresponding offset in plan.','sheer profile side longitudinal hull sections']
    ],
    render(k,s,[m,q,a,b]){
      const {head,foot,word,ink,teal,rust}=k,h=M.hull(a,b),pts=M.hullCut(m,q,a,b);
      const project=(u,r,z)=>[360+242*u-66*r,214+24*u+52*r-84*z];
      head(s.title,'Shared mesh · submerged body');
      plate(k,22,59,676,229);
      mesh(k,h,m,project);
      closed(k,pts.map(p=>project(...p)),rust,'#ec8a4c80',3.3);
      const views=[(u,r,z)=>[493+89*r,380-66*z],(u,r,z)=>[493+169*u,345+37*r],(u,r,z)=>[493+169*u,380-66*z]];
      const full=views[m];
      plate(k,302,296,393,100,'#eae6d9');
      closed(k,pts.map(p=>full(...p)),rust,'#efba78',2.4);
      word(['End view','Top view','Side view'][m],40,333,22,ink,700);
      word(['Station','Rise','Offset'][m]+'   '+round([7,1.6,2][m]*q/100,2)+' m',40,363,18,teal,650);
      const widths=pts.map(p=>p[m===0?1:0]);
      foot(['From amidships','Above keel','From centerline'][m]+'   '+q+'%',(m===0?'Width':'Length')+'   '+round((Math.max(...widths)-Math.min(...widths))*(m===0?2:7),2)+' m');
    }
  });

  study({
    group:'Hull fullness',selector:'Reference shape',model:M.hull,
    question:'Which part of a ship is actually full when the beam stays the same?',
    controls:[ends,floor,'Beam/2.5 6 0.25/ m'],defaults:[2,.6,4],
    links:[forms,hydro,['Navalapp · Hull form coefficients','https://navalapp.com/calculations/hull-parameters-check-calculation/']],
    heading:'Choose the denominator before comparing ships',
    evidence:'For the same analytic hull as Ship lines, integration gives a waterplane fraction a/(a + 1) and a midship section fraction 1/(b + 1). The block fraction is their product. Every station is a scaled copy in width in this example. Its prismatic and waterplane fractions therefore coincide. Real ships generally break this equality.',
    experiment:'Set a hull as Before. Change only the bottom curvature. Find the two equal ratios that stay fixed. Then change only the end fullness and see which cross section keeps its shape.',
    rows:[
      ['block-coefficient','Block coefficient','Cᵦ measures the submerged volume as a fraction of a rectangular box with the same length, beam and draft. A narrower floor or finer ends leave more of that box empty.','Comparisons require compatible definitions of length, breadth and draft. A low value alone cannot rank resistance.','Compare the wire hull with all eight corners of the reference box.','Compare hulls inside identical length, beam and draft boxes. Integrate their submerged sections and verify block coefficient as volume divided by box volume.','CB naval architecture displacement fullness'],
      ['midship-coefficient','Midship coefficient','Cₘ compares one central immersed section with its beam-by-draft rectangle. A curved or V bottom leaves corners empty.','An asymmetric hull may carry its largest section elsewhere. The center is the widest station in this model.','Raise bottom curvature. Compare the shrinking teal area with the rust rectangle.','Measure the central underwater section of one hull. Preserve the waterline and beam. Check its area against the enclosing section rectangle.','CM midship section coefficient'],
      ['waterplane-coefficient','Waterplane coefficient','Cw counts the area inside the floating waterline against a length-by-beam rectangle. Fine ends remove area even at unchanged maximum width.','This is a horizontal area ratio. Different bottoms can share the same waterline.','Watch the upper outline while changing the bottom curvature. Its area stays fixed.','Draw the still-water footprint inside its length-by-beam rectangle. Preserve submerged depth. Verify that narrowing the ends lowers the waterplane fraction.','CWP waterline area coefficient'],
      ['prismatic-coefficient','Prismatic coefficient','Cₚ compares immersed volume with a solid made by sliding the largest section along the entire length. Fuller ends bring it closer to one.','The largest section need not be amidships in a different hull. Equal prismatic coefficients can conceal different sectional shapes.','Follow the rust end sections of the prism and compare them with the tapered hull.','Extrude the maximum section through the full hull length as a transparent prism. Keep the beam and length. Check volume divided by prism volume and compare it with block coefficient.','CP longitudinal prismatic coefficient']
    ],
    render(k,s,[m,a,b,B]){
      const {head,foot,word,ink,teal,rust,line}=k,h=M.hull(a,b,B);
      const ratio=[h.cb,h.cm,h.cw,h.cp][m],amount=[h.volume,h.section,h.water,h.volume][m],base=amount/ratio;
      head(s.title,'14 m × '+B+' m × 1.6 m');
      plate(k,21,59,678,239);
      const project=(u,r,z)=>[360+216*u-16*B*r,222+18*u+8.8*B*r-90*z];
      if(m===0||m===3){
        mesh(k,h,-1,project);
        for(const x of [-1,1]){
          const rim=m===0?[[1,0],[1,1],[-1,1],[-1,0]]:
            samples(42,z=>[h.half(0,z),z]).concat(samples(42,z=>[-h.half(0,1-z),1-z]));
          closed(k,rim.map(([r,z])=>project(x,r,z)),rust,'#df8a4826',2.2);
        }
        for(const [r,z] of [[1,1],[-1,1],...m===0?[[1,0],[-1,0]]:[[0,0]]])line([project(1,r,z),project(-1,r,z)],rust,1.9);
      }else{
        const W=m===1?B*42:272,H=m===1?90:B*15;
        const project2=(u,v)=>[360+u*W,177-v*H];
        closed(k,[[-1,-1],[1,-1],[1,1],[-1,1]].map(p=>project2(...p)),rust,'#fae3c9');
        const edge=m===1?z=>project2(h.half(0,z),z*2-1):z=>project2(z*2-1,h.half(z*2-1,1));
        const shape=samples(75,edge);
        closed(k,shape.concat(shape.map(([x,y])=>m===1?[720-x,y]:[x,354-y]).reverse()),teal,'#8dc6c0',3);
        if(m===1){
          // End curvature is visible in plan, independent of the middle cut.
          plate(k,31,309,155,82);
          const inset=samples(65,t=>[43+130*t,360-4*B*h.half(2*t-1,1)]);
          closed(k,inset.concat(inset.map(([x,y])=>[x,720-y]).reverse()),ink,'#91c3c0',1.8);
          word('Top view',108,329,15,teal,650,'center');
        }
        if(m===2){
          // The separate end section keeps the independent bottom control visible.
          plate(k,31,309,155,82);
          const inset=samples(45,z=>[108+B*11*h.half(0,z),381-z*46]);
          closed(k,inset.concat(inset.map(([x,y])=>[216-x,y]).reverse()),ink,'#91c3c0',1.8);
          word('Midship cut',108,329,15,teal,650,'center');
        }
      }
      const left=m===2||m===1?208:43,w=676-left;
      word('Fraction filled',left,338,19,ink,650);
      word(round(100*ratio,1)+'%',676,338,25,teal,700,'right');
      k.box(left,353,w,20,'#e8cba8',5);
      k.box(left,353,w*ratio,20,teal,5);
      foot(round(amount,2)+'  ÷  '+round(base,2)+(m===1||m===2?' m²':' m³'),['Block','Midship','Waterplane','Prismatic'][m]+'   '+round(ratio,3));
    }
  });

  M.barge=(load,B,rho)=>{
    const area=10*B,volume=(32+load)*1000/rho;
    const draft=volume/area,sinkage=load*1000/(rho*area);
    return {area,volume,draft,sinkage,freeboard:2.5-draft,kgPerCm:rho*area/100};
  };
  study({
    group:'Floating cargo',selector:'Reading',model:M.barge,
    question:'Why does a loaded boat sit lower and why does the water matter?',
    controls:['Extra load/0 28/ t','Barge beam/3.2 5 0.1/ m','Water density/995 1045 5/ kg per m³'],
    defaults:[16,4,1025],
    links:[hydro,forces,['US Naval Academy · Draft and displacement equations','https://www.usna.edu/NAOE/_files/documents/Courses/EN400/EN400_Equations_and_Conversions_AY25.pdf#page=1']],
    heading:'A box barge with a fixed deck height',
    evidence:'The level box is 10 m long, 2.5 m deep and 32 tonnes empty. A floating mass displaces its own mass of water. Divide total mass in kg by the chosen density to get volume, then divide by the rectangular waterplane area to get draft. Vertical sides keep area constant. The dashed line marks the empty waterline on the hull.',
    experiment:'Compare an empty box and an extra 16 tonnes. Reduce density from 1,025 to 1,000 kg per cubic meter. Observe the small draft change, then widen the barge and compare sinkage per tonne.',
    rows:[
      ['displacement-volume','Displacement volume','The submerged box pushes aside enough water to balance its weight. In denser water the same mass needs less underwater volume.','Mass displacement uses tonnes and volume displacement uses cubic meters. The model omits trim, waves and hull curvature.','Compare the amount below the waterline with the combined cargo and barge mass.','Show the same loaded box floating at two water densities. Preserve its dimensions and mass. Verify density times submerged volume in kilograms.','Archimedes principle flotation buoyancy mass'],
      ['parallel-sinkage','Parallel sinkage','A centered load adds an immersed layer. A larger waterplane spreads the required volume over more area, so the deck moves down less.','Curved sides change waterplane area with draft. Loading away from the center can also pitch or roll the vessel.','The amber band lies between the empty and loaded waterlines. Watch it thin as beam increases.','Measure a level box barge before and after a centered load. Preserve the water density. Check added mass against waterplane area times sinkage times density.','tonnes per centimetre immersion TPC waterplane area'],
      ['freeboard','Freeboard','The waterline climbs the side as more cargo rides aboard. Every centimeter gained in draft costs the same amount of exposed side here.','This geometric distance is specific to the illustrated deck edge. It cannot determine loading limits or seaworthiness.','Compare the exposed side marked in rust with the draft below it.','Mark the same deck edge and keel across two loads. Keep hull depth and water density. Check that freeboard plus draft stays equal to depth.','deck height draught barge cargo load line']
    ],
    render(k,s,[m,load,B,rho]){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      const h=M.barge(load,B,rho),w=B*75,x=249-w/2,deck=244-h.freeboard*75,bottom=deck+187.5;
      head(s.title,'Box barge · end view');
      plate(k,21,59,452,337);
      box(21,244,452,151,'#b4d7d4',5);
      box(x,deck,w,187.5,'#f8e9ce',4,ink,2.6);
      box(x+1.6,244,w-3.2,bottom-245.5,m===0?'#26797d':'#80acae');
      if(m===1)box(x+1.6,244,w-3.2,h.sinkage*75,'#efb767');
      dashed(k,[[x-9,244+h.sinkage*75],[x+w+9,244+h.sinkage*75]],ink,2,6);
      box(x-3,deck-3,w+6,7,ink,2);
      if(load>0){
        box(249-w*.32,deck-3-load*1.6,w*.64,load*1.6,'#ce763f',1,ink,1.6);
        for(let i=1;i<5;i++)line([[249-w*.32+i*w*.128,deck-3-load*1.6],[249-w*.32+i*w*.128,deck-3]],ink,1);
      }
      line([[21,244],[473,244]],teal,2.6);
      const seg=m===0?[244,bottom]:m===1?[244,244+h.sinkage*75]:[deck,244];
      line([[x,seg[0]],[x-14,seg[0]],[x-14,seg[1]],[x,seg[1]]],rust,3);
      word(round(h.volume,2)+' m³',249,bottom-12,20,m===0?'#fff':ink,700,'center');
      const readings=[['Draft',round(h.draft,3)+' m'],['Added depth',round(h.sinkage*100,1)+' cm'],['Freeboard',round(h.freeboard,3)+' m']];
      readings.forEach(([label,value],j)=>{
        const y=70+j*109;
        if(j===m)plate(k,489,y,207,95,'#f2dfc5');
        word(label,505,y+34,18,ink,620);
        word(value,505,y+69,24,j===m?rust:teal,700);
      });
      foot(32+load+' t total   ·   '+round(h.area)+' m² waterplane',round(h.kgPerCm,1)+' kg per cm');
    }
  });

  M.heel=(m,B,kg,heel)=>{
    const T=1.3,L=10,tankWidth=.8*B;
    const compartments=m===3?3:m===2?1:0;
    const tankI=compartments?6*tankWidth**3/(12*compartments**2):0;
    const kb=T/2,bm=B*B/(12*T),km=kb+bm;
    const correction=tankI/(L*B*T);
    const gm=km-kg-correction;
    const angle=Math.PI*heel/180;
    return {T,tankWidth,compartments,kb,bm,km,correction,gm,angle,gz:gm*Math.sin(angle)};
  };
  study({
    group:'Small angles of heel',selector:'Stability study',model:M.heel,
    question:'Why does liquid moving inside a boat change its tendency to roll back?',
    controls:['Box beam/3.2 5.2 0.1/ m','Center of gravity/1 2.2 0.05/ m/Height of the combined mass above the keel when upright.','Imposed heel/-7 7/°'],
    defaults:[4.4,1.55,6],
    links:[['US Naval Academy · Free surface correction','https://usna.edu/NAOE/_files/documents/Courses/EN455/EN455_Chapter2.pdf#page=9'],['US Naval Academy · Metacentric height and righting arm','https://www.usna.edu/NAOE/_files/documents/Courses/EN400/EN400_Equations_and_Conversions_AY25.pdf#page=1'],hydro],
    heading:'One initial slope, with a liquid correction',
    evidence:'The rectangular box is 10 m long at 1.3 m draft. Its upright metacenter height above keel is T/2 + B²/(12T). Subtract KG to get GM. A half-full tank of length 6 m, width 0.8B and matching fluid density subtracts its free-surface second moment divided by displaced volume. The small-angle righting arm is approximately corrected GM times sine of heel. Angles are imposed, even for unstable equilibria.',
    experiment:'At a small positive heel, compare fixed mass, one slack tank and three independent tanks. Set the height of G near the height of M to see how the initial tendency can change sign. Reset heel to zero to check the lever.',
    rows:[
      ['metacenter','Metacentric height','As the box leans, its center of buoyancy moves toward the deeper side. The new upward force line meets the centerline near M. Height of M above gravity center G sets the initial restoring tendency.','GM describes the slope near upright. Large angles, flooding and dynamic effects require different checks.','Compare the height of M with G. Widen the box at fixed draft and watch the separation change.','Draw the initial metacenter of a floating rectangular box. Maintain draft. Alter beam and check that the metacentric radius scales with beam squared.','GM KM KB BM initial stability metacentre ship'],
      ['righting-arm','Righting arm','Gravity pulls down through G and buoyancy acts upward. The horizontal separation creates a moment. Near upright this arm scales with GM and the sine of heel.','The signed arm is a length. To obtain a moment, multiply by displacement weight. The linearized model cannot give a complete stability curve.','Set heel to zero, then cross to the other side. Compare the signed arm with unchanged GM.','Mark the vertical gravity and buoyancy lines for a small heel. Keep beam and loading fixed. Verify zero lever at upright and opposite signs across upright.','GZ righting moment ship roll lever'],
      ['free-surface','Free surface effect','Liquid in a partly filled tank shifts toward the lower side while its surface stays level. This subtracts from the initial restoring slope like a virtual rise in G.','The virtual point is a calculation device. Sloshing, viscosity and impact are outside this static sketch.','Compare the level teal surface with the tilted shell. Look for the deduction from GM.','Replace the fixed mass with one half-full rectangular tank of equal mass. Keep upright KG. Draw a level liquid surface and verify the calculated reduction in effective GM.','slack tank FSC liquid cargo stability'],
      ['tank-subdivision','Tank subdivision','Longitudinal partitions break a broad moving surface into narrow ones. Three equal isolated surfaces give one ninth of the single-tank correction because each width enters cubed.','Communicating openings let liquid transfer between compartments. The reduction assumes independent free surfaces with no exchange.','Count three separate level surfaces at different heights. Compare the correction with one wide tank.','Partition a slack tank into three isolated equal widths. Preserve total liquid mass, footprint and heel. Check a ninefold reduction in the static free-surface correction.','longitudinal bulkheads free surface moment liquid partition']
    ],
    render(k,s,[m,B,kg,heel]){
      const {head,foot,word,ink,teal,rust,line,box}=k;
      const h=M.heel(m,B,kg,heel),co=Math.cos(h.angle),si=Math.sin(h.angle);
      const project=(x,z)=>[223+66*(x*co-(h.T-z)*si),233+66*(x*si+(h.T-z)*co)];
      const block=(x1,x2,z1,z2)=>[[x1,z1],[x1,z2],[x2,z2],[x2,z1]].map(p=>project(...p));
      const [mx,my]=project(0,h.km),[gx,gy]=project(0,kg),[vx,vy]=project(0,kg+h.correction);
      head(s.title,'End view · near upright');
      plate(k,21,59,408,334);
      box(21,233,408,160,'#acd5d2',6);
      closed(k,block(-B/2,B/2,0,2.8),ink,'#f8eaca',3);
      closed(k,block(-h.tankWidth/2,h.tankWidth/2,.6,1.8),ink,'#fff7e5');
      const n=h.compartments||1;
      for(let j=0;j<n;j++){
        const x1=h.tankWidth*(j/n-.5),x2=x1+h.tankWidth/n,delta=h.compartments?(x2-x1)*Math.tan(h.angle)/2:0;
        const pts=[[x1,.6],[x1,1.2-delta],[x2,1.2+delta],[x2,.6]].map(p=>project(...p));
        closed(k,pts,ink,h.compartments?'#5cadaa':'#c6b28d');
        if(j>0)line([project(x1,.6),project(x1,1.8)],ink,3.8);
      }
      dashed(k,[[24,233],[427,233]],teal,1.6);
      dashed(k,[project(0,-.35),project(0,3.2)],ink,1.8);
      arrow(k,mx,328,mx,88,teal,3);
      arrow(k,vx,vy,vx,367,rust,3);
      if(m===0)line([[mx,my],[mx-56,my],[gx-56,gy],[gx,gy]],teal,2.7);
      if(m===1)line([[mx,88],[mx,76],[vx,76],[vx,88]],rust,3);
      pin(k,mx,my,6,teal);pin(k,gx,gy,5,rust);
      if(h.correction)pin(k,vx,vy,4);
      word('M',mx-17,my-6,19,teal,750,'right');
      word('G',gx+16,gy+4,19,rust,750);
      word(!h.compartments?'Fixed mass':n===1?'One slack tank':'Three isolated tanks',225,384,17,ink,670,'center');
      const data=[['Height of M',round(h.km,3)+' m'],['Liquid deduction',round(h.correction*1000,1)+' mm'],['Effective GM',round(h.gm,3)+' m'],['Signed arm GZ ≈',round(h.gz*1000,1)+' mm']];
      data.forEach(([label,v],j)=>{
        const y=65+j*81;
        const focus=j===[0,3,1,1][m];
        if(focus)plate(k,450,y,244,77,'#f2dfc5');
        word(label,465,y+27,17,ink,620);word(v,465,y+56,23,focus?rust:teal,700);
      });
      foot('Initial slope   '+(Math.abs(h.gm)<1e-8?'zero':h.gm>0?'restoring':'overturning'),'Imposed heel   '+heel+'°');
    }
  });

  M.tow=(m,L,v,scale)=>{
    const ship=(length,speed)=>{
      const fn=speed/Math.sqrt(9.81*length),wave=2*Math.PI*speed*speed/9.81;
      return {length,speed,fn,wave};
    };
    return [ship(L,v),ship(L/scale,m===2?v/Math.sqrt(scale):v)];
  };
  study({
    group:'Ships and waves',selector:'Model comparison',model:M.tow,motion:true,
    question:'Why does a scale model look wrong when towed at the full ship speed?',
    controls:['Ship length/10 32/ m','Ship speed/3 10 0.25/ m per s','Scale denominator/2 16//The smaller hull has length divided by this number.'],
    defaults:[24,5,4],
    links:[['US Naval Academy · Ship resistance and powering','https://usna.edu/NAOE/_files/documents/Courses/EN400/0207_Chapter_7_Jun20.pdf#page=20'],['MIT · Ship resistance model testing','https://ocw.mit.edu/courses/2-700-principles-of-naval-architecture-fall-2014/a8bcfa91c9090387da163625d5143c72_MIT2_700F14_project_6.pdf#page=1'],['University of Texas · Gravity waves in deep water','https://farside.ph.utexas.edu/teaching/336L/Fluid/node148.html']],
    heading:'Two hulls framed at equal screen length',
    evidence:'The length Froude number is speed divided by √(gL). For the illustrative deep-water transverse wave, phase speed equals ship speed, giving wavelength 2πV²/g and wavelength divided by hull length 2πFn². Dots mark a moving distance reference in the ship frame. Heights, spacing from the bow and colors are graphic choices.',
    experiment:'At one-quarter scale, compare equal speed with matched Froude number. Verify that matching halves the speed and quarters the wavelength. Watch the dots cover the shorter model faster in real time.',
    rows:[
      ['froude-number','Froude number','The same speed counts as faster for a shorter hull when measured against the gravity scale √(gL). Its dimensionless Froude number increases.','Fn alone cannot predict drag. The comparison omits viscosity, hull form and shallow water.','Both boats have equal speed here. Compare their Fn readings and the wave spacing in hull lengths.','Draw two geometrically similar ships at one physical speed. Label their lengths and calculate Fn. Confirm a quarter-length model has twice the Froude number.','ship speed length ratio gravity wake'],
      ['transverse-wave','Transverse wavelength','A deep-water wave keeping pace with the ship gets four times as long when speed doubles. A shorter boat at the same speed sees the same physical wavelength.','This is a single ideal wave component. It omits directional wakes, depth effects and interference between sources.','Compare the equal meter readings against different relative crest spacing. Move speed through a twofold change.','Render a transverse deep-water wave in the hull frame. Keep lengths fixed. Double speed and verify fourfold physical wavelength without inferring a top speed.','deep water gravity wave phase speed bow wake'],
      ['tow-tank','Froude scaling','Matching wave spacing in hull lengths requires the smaller model to move more slowly. Divide ship speed by the square root of the length ratio.','Matching Froude number in one fluid generally leaves Reynolds number unmatched. Measured forces need separate interpretation.','Compare both crests in their individual frames. The speeds differ while the relative spacing agrees.','Tow a scale model at equal Froude number. Hold gravity and body proportions fixed. Verify the ratio of wavelength to waterline length on both hulls.','model testing dynamic similarity towing tank ship resistance']
    ],
    render(k,s,[m,L,v,scale],t){
      const {head,foot,word,ink,teal,rust,line,box}=k,ships=M.tow(m,L,v,scale);
      head(s.title,m===2?'Matched Fn':'Identical speed');
      ships.forEach((h,j)=>{
        const y=61+j*169,sea=y+94,lambda=245*h.wave/h.length;
        plate(k,21,y,679,156);
        box(21,sea,441,62,'#c7e4dc',6);
        word((j?'Model  1∶'+scale:'Ship')+'   ·   '+round(h.length,2)+' m',37,y+28,17,ink,650);
        const wave=x=>sea-12*Math.cos((x-360)*turn/lambda);
        line(samples(250,u=>[24+436*u,wave(24+436*u)]),m===1?rust:teal,m===1?3.5:2.5);
        box(154,sea-37,86,26,'#fdf6e3',3,ink,1.8);
        for(let i=0;i<5;i++)box(164+i*14,sea-31,10,8,ink,1.5);
        closed(k,[[108,sea-16],[364,sea-21],[350,sea+11],[130,sea+12]],ink,j===1?'#e39352':'#11646b',2);
        line([[127,sea+2],[356,sea+1]],'#e4eee9',2);
        if(m===1){
          const dx=Math.min(326,lambda);
          dimension(k,360-dx,360,sea+35,lambda<=326?'1 wave':'Partial wave',rust,-6);
        }
        const u=(t*h.speed/h.length*245)%52;
        for(let i=0;i<9;i++){
          const x=42+i*52-u;if(x>=35&&x<450)k.oval(x,sea+49,3.8,2.4,teal);
        }
        word(round(h.speed,2)+' m/s',487,y+38,21,ink,650);
        word('Fn   '+round(h.fn,3),487,y+79,23,m===0?rust:teal,710);
        word('Wave   '+round(h.wave,2)+' m',487,y+120,18,m===1?rust:ink,650,'left',195);
      });
      foot('Wavelength in hull lengths',round(ships[0].wave/L,3)+'   vs   '+round(ships[1].wave/ships[1].length,3));
    }
  });

  M.screw=(pitch,rpm,ratio,slip)=>{
    const shaft=rpm/ratio,advance=pitch*(1-slip/100);
    return {shaft,advance,ideal:pitch*shaft/60000,speed:advance*shaft/60000};
  };
  study({
    group:'Marine propellers',selector:'Propeller study',model:M.screw,motion:true,
    question:'Why is a propeller turn a poor direct measure of boat travel?',
    controls:['Nominal pitch/220 620 10/ mm per turn','Input speed/900 4800 100/ rpm','Reduction/1 3 0.1/∶1','Apparent slip/0 40/%/Chosen difference between nominal and observed advance.'],
    defaults:[440,2400,2,15],
    links:[['Mercury Marine · Propeller diameter and pitch','https://www.mercurymarine.com/an/en/lifestyle/dockline/prop-bites-prop-diameter-and-pitch'],['Mercury Marine · Understanding slip','https://www.mercurymarine.com/ca/en/lifestyle/dockline/understanding-propeller-slip']],
    heading:'Separate geometry, rotation and observed advance',
    evidence:'Pitch is a geometric travel per revolution. The helix marks a nominal pitch over one turn. In this example shaft rpm equals input rpm divided by the ratio. An assigned apparent slip reduces boat travel to pitch times (1 − slip). The propeller animation runs at 1/50 speed. Blade shape is illustrative.',
    experiment:'Freeze input rpm and reduction. Change pitch and compare the dashed nominal advance with the observed marker. At a fixed pitch and slip, double the reduction and verify half as many shaft turns per minute.',
    rows:[
      ['propeller-pitch','Propeller pitch','A blade following an ideal screw thread would advance one pitch per turn. Larger pitch stretches the helix without enlarging its diameter.','Real blades can have varying pitch. Pitch alone cannot tell you operating rpm or thrust.','Measure the axial gap between corresponding points one revolution apart.','Draw a one-turn pitch helix beside a rotating propeller. Preserve diameter and rpm. Verify the helix endpoint moves axially by exactly one stated pitch.','marine screw propeller diameter blade advance'],
      ['propeller-slip','Apparent propeller slip','Observed distance per turn can fall short of nominal pitch. The gap divided by pitch is apparent slip.','Apparent slip is a speed comparison. It is not a direct measurement of lost energy or hydrodynamic efficiency.','Change slip while holding pitch. The amber end retreats while the geometric helix stays put.','Overlay nominal pitch and observed travel per revolution at fixed shaft speed. Label apparent slip. Verify both endpoints coincide at zero slip.','actual advance boat propulsion prop slip'],
      ['propeller-reduction','Propeller reduction','A reduction gear gives the propeller fewer turns than the input shaft. At fixed pitch and slip each turn still covers the same distance.','The model prescribes rpm and slip independently. It cannot solve engine loading, torque demand or achievable speed.','Compare the two moving dot angles and their rpm readings. Then vary only the reduction.','Animate the input and propeller shafts at a known ratio. Keep pitch and slip fixed. Count complete revolutions and check travel per second against measured shaft rpm.','gearbox outboard shaft speed reducer']
    ],
    render(k,s,[m,p,rpm,ratio,slip],t){
      const {head,foot,word,ink,rust,teal,line,oval}=k,h=M.screw(p,rpm,ratio,slip);
      const a=turn*h.shaft*t/(60*50),x=164,y=226;
      head(s.title,'Rotation at 1∶50 speed');
      plate(k,21,60,292,333);
      oval(x,y,108,108,'#cde3dc',teal,1.4);
      for(let j=0;j<3;j++){
        const c=k.c;
        c.save();c.translate(x,y);c.rotate(a+j*turn/3);
        k.path('M-6 7 C-44 -52 -27 -95 13 -100 Q55 -92 24 -48 Q9 -18 13 3Z',k.gradient(-22,-45,29,-45,'#81623e','#ffda86','#d1974d','#83533a'),ink,2.1);
        k.path('M2 0 Q-13 -50 12 -92',null,'#fbe1a6',2);
        c.restore();
      }
      pin(k,x,y,22);pin(k,x,y,8,ink);
      const d=(b,r)=>[x+r*Math.cos(b),y+r*Math.sin(b)];
      pin(k,...d(a,109),7,rust);
      if(m===2){oval(x,y,121,121,null,ink,1.4);pin(k,...d(a*ratio,121),6,teal)}
      word('Input   '+rpm+' rpm',x,92,18,m===2?teal:ink,660,'center');
      word('Shaft   '+round(h.shaft)+' rpm',x,376,18,rust,680,'center');
      const dx=p*.5,travel=h.advance*.5,start=357;
      word('One turn',start,95,21,ink,700);
      word('Pitch   '+p+' mm',start,140,18,m===0?rust:ink,650);
      dimension(k,start,start+dx,159,null,teal);
      dashed(k,[[start,218],[start+dx,218]],ink);
      const point=u=>[start+u*dx,218-34*Math.cos(u*turn)];
      line(samples(90,point),teal,m===0?4:2.7);
      pin(k,...point((a/turn)%1),6);
      dashed(k,[[start+dx,159],[start+dx,323]],teal,1.5);
      arrow(k,start,290,start+travel,290,rust,4);
      if(m===1)line([[start+travel,278],[start+travel,306],[start+dx,306],[start+dx,278]],rust,3);
      word('Actual   '+round(h.advance)+' mm',start,342,19,rust,660);
      word('Slip   '+slip+'%',start,376,18,ink,620);
      foot('Ideal advance   '+round(h.ideal,2)+' m/s','Assigned travel   '+round(h.speed,2)+' m/s');
    }
  });
})();
