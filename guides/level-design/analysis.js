// Deliberately synthetic play traces. Sampling and observation models are
// deterministic, so changing only the visualization preserves the cohort.
(() => {
  'use strict';
  const L=window.guide.port,{family,sample,round,mix,mainLength,percent,at}=L;
  const measures=['Smith & Whitehead · Comparing level geometry (PDF)','https://www.pcgworkshop.com/archive/smith2010analyzing.pdf#page=3'];
  function traces(n,wrong,hold){
    const paths=[],cells=new Map();
    const cell=([x,y])=>[Math.floor((x-40)/40),Math.floor((y-81)/40)].join('-');
    const locate=(point)=>{
      const key=cell(point);
      if(!cells.has(key))cells.set(key,{xy:key.split('-').map(Number),visitors:new Set(),ticks:0,back:0});
      return cells.get(key);
    };
    for(let i=0;i<n;i++){
      const wander=i<Math.round(n*wrong/100);
      const top=wander||i%3===0;
      const offset=11*Math.sin(i*3.47);
      const y=(top?127:264)+offset,turn=[336+offset*.55,y];
      const route=[[61,200+offset],[165,200+offset],[226,y],turn,
        ...(wander?[[turn[0],205+offset*.3],turn]:[]),[476,y],[548,200-offset],[657,200-offset]];
      const d=mainLength(route);
      const pausePoint=mainLength(route.slice(0,wander?5:4));
      const positions=[];
      // A sample represents a quarter second. Travel covers 16 pixels per sample.
      for(let j=0;j*16<d;j++){
        const p=at(route,(j*16+8)/d);
        positions.push(p);
        if(wander&&Math.floor(pausePoint/16)===j)
          for(let t=0;t<hold*4;t++)positions.push(route[4]);
      }
      let last;
      for(const p of positions){
        const row=locate(p);
        if(row!==last&&row.visitors.has(i))row.back++;
        row.visitors.add(i);row.ticks++;last=row;
      }
      paths.push({wander,route,positions});
    }
    return {paths,cells:[...cells.values()]};
  }
  family({
    group:'Reading playtest traces',selector:'Overlay',
    question:'Does a bright area on my heatmap mean players were lost?',start:'dwell-map',
    controls:['Sample walks/8 56 4/ runs/All routes are synthetic.','Wrong turns/10 90 5/%/Choose the fraction sent into a blind side pier.','Pause on detour/0 6 0.5/ s'],
    defaults:[24,35,3],refs:'traces tests route',
    heading:'One location can be busy for several reasons',
    evidence:'Ramirez and Berland combine spatial traces with other measures of play. Here generated couriers follow two routes. Some visit a blind pier and pause, plus a few pass over the upper path without turning. Each dot is a quarter second. Compare individual tracks, distinct visitors, total dwell time and returns to a previously occupied cell. Ask people what happened before attributing intent.',
    experiment:'Pin unique visitors, then switch to time spent and increase the pause. The upper spur becomes hotter without adding another visitor. The moving dot follows one example detour.',
    rows:[
      ['route-traces','Individual path traces','A track preserves the order of movement. A return along the same branch can reveal a detour that a single colored cell conceals.','Overlapping runs obscure one another. Inspect a small cohort and replay individual paths before generalizing.','Watch the courier briefly double back in the upper lane.','Overlay sampled paths on a common level plan. Preserve timestamps and route order.','Replay individual runs against their source events and check turns, teleports and missing samples.'],
      ['visitor-map','Unique visitor map','Counting each player at most once per cell separates reach from time spent. Lingering does not increase this count.','Two visits by one person look like a single visit. The map alone cannot reveal re-entry.','Compare the hottest common exit with the blind side pier.','Group positions by cell and distinct run. Preserve the same map boundaries and sample window.','Repeat a long stationary interval and a return visit. Confirm the unique count does not grow for the same run.'],
      ['dwell-map','Dwell-time heatmap','Accumulating sampled seconds makes waiting and repeated movement visible. A small number of long stops can dominate the map.','A bright spot might be reading, waiting, confusion or an idle session. Sampling intervals must be comparable.','Increase the detour pause and look at the central dead end.','Accumulate time per cell across the same runs. Preserve elapsed time when sample rates vary.','Compare total mapped seconds to the recording duration and inspect a few long stops directly.'],
      ['return-map','Re-entry map','Counting entries after a player has left a cell highlights revisits. A pause without movement cannot create another entry.','Jitter at a cell edge can imitate repeated visits. Deliberate backtracking also produces a signal.','Compare the turn into the side pier with the pause at its end.','Map re-entry events independently of dwell time. Keep run boundaries and cell size stable.','Test a stationary path, one out-and-back and a noisy edge crossing. Explain how boundary jitter is handled.']
    ],
    build([m,n,wrong,hold]){
      const {paths,cells}=traces(n,wrong,hold);
      for(const row of cells)row.value=[row.visitors.size,row.visitors.size,row.ticks/4,row.back][m];
      const high=Math.max(...cells.map(row=>row.value));
      const lost=paths.filter(p=>p.wander).length;
      const key=n+' synthetic walks · '+lost+' detours';
      const value=m===0?'One replay highlighted':'Peak cell · '+high+['',' visitors',' s',' returns'][m];
      return {context:'Same recorded paths',paths,cells,high,key,value,
        summary:key+'. '+value+'. The highlighted walk takes '+paths[0].positions.length/4+' seconds including any wait.',
        marks:[['Depart',0],['Blind pier',.5],['Exit',1]],focus:.51,
        cue:m===0?'Gold · example run':'Cool to warm · low to high',units:'4 samples per second'};
    },
    draw(k,{paths,cells,high},f,[m]){
      k.sea();
      const p=[61,200],q=[165,200],z=[548,200],b=[657,200];
      for(const way of [[p,q,[226,127],[476,127],z,b],[q,[226,264],[476,264],z],[[336,127],[336,209]]])
        k.bridge(way,42,'#e1c594');
      if(!m){
        for(const row of paths)k.line(row.route,'#184c6088',1.8);
        k.line(paths[0].route,k.rust,4);
        for(const pos of paths[0].positions)k.oval(...pos,2.4,2.4,k.yellow);
      }else{
        const tint=['#305975','#328b91','#75c4a4','#ffcb68','#eb793c','#a62f28'];
        for(const {xy:[i,j],value} of cells){
          const x=40+i*40,y=81+j*40;
          if(value>0){
            const index=Math.round(Math.sqrt(value/high)*5);
            k.box(x,y,39,39,tint[index],4);
            k.word(String(value),x+19.5,y+24,14,[0,1,5].includes(index)?'white':k.ink,680,'center',33);
          }else k.box(x,y,39,39,'#122c453c',4);
        }
      }
      const pts=paths[0].positions,pos=pts[Math.min(pts.length-1,Math.floor(f*pts.length))];
      k.runner(...pos);
      k.badge(136,325,(f*pts.length/4).toFixed(1)+' s of one walk');
    }
  });

  // Least-squares profile through platform centers in plan pixels.
  function fit(points){
    const mean=i=>points.reduce((s,p)=>s+p[i],0)/points.length;
    const x=mean(0),y=mean(1);
    const slope=points.reduce((n,[a,b])=>n+(a-x)*(b-y),0)/(points.reduce((n,[a])=>n+(a-x)**2,0)||1);
    const line=pos=>y+slope*(pos-x);
    const mae=points.reduce((n,[a,b])=>n+Math.abs(line(a)-b),0)/points.length;
    return {line,mae};
  }
  family({
    group:'Measuring a blockout',selector:'Diagnostic',
    question:'Did I make this platform section less forgiving or just less flat?',start:'profile-linearity',
    controls:['Profile variation/0 50 2/ px','Open gaps/0 8/ gaps','Encounter markers/0 7/ units'],
    defaults:[28,4,3],refs:'block sizes tests',links:[measures],
    heading:'Describe the geometry before inferring challenge',
    evidence:'Smith and Whitehead fit a line through platform centers and also propose a separate leniency measure. Here mean absolute height error stays in pixels. An independent, deliberately simple proxy counts open gaps and marked challenges once each. The third overlay counts how often a hazard follows an open gap. These diagnostics do not simulate movement or predict enjoyment.',
    experiment:'Move the height variation to zero. The fit error should vanish, while the two hazard counts stay unchanged. Add gaps and see which landings now combine demands.',
    rows:[
      ['profile-linearity','Level profile linearity','A sloping row of platforms can still be highly linear. A fitted line removes the overall slope and measures the residual changes in height.','A perfectly straight profile can contain difficult gaps. This metric also ignores optional branches.','Read the upright distances between deck centers and the dashed line.','Fit a line through platform centers and report average absolute vertical deviation. Preserve game units and origin.','Verify the metric on a flat route, a constant incline and one displaced platform.'],
      ['leniency-proxy','Hazard count proxy','Counting possible sources of harm gives a quick check on what changed between blockouts without mixing in the overall slope.','Equal totals can hide an unplayable cluster. A gap and an opponent need not have equal impact.','Compare the red gap markers with the numbered challenge locations.','Track hazards by type and label the assumptions in any summary measure. Keep the two layouts on the same scale.','Verify the counts manually and compare runs with equal totals but different orderings.'],
      ['challenge-overlap','Challenge overlap','A hazard immediately after a gap can demand a second response before the player settles. Counting these pairs exposes local combinations.','An overlap on paper can be harmless if movement, immunity or generous landing width protects the player.','The gold rings highlight landings with both demands.','Identify hazards that overlap the player’s recovery after a jump. Keep the individual hazards unchanged.','Check landing, first hazard activation and the earliest available response against actual play traces.']
    ],
    build([m,h,gaps,marks]){
      const pts=[0,-.8,.7,-.2,.95,-.65,.3,-.25,0].map((v,i)=>[63+74*i,243-i*5+v*h]);
      const open=[1,4,7,3,6,0,2,5].slice(0,gaps),items=[3,6,2,7,5,4,1].slice(0,marks);
      const both=items.filter(i=>open.includes(i-1));
      const profile=fit(pts);
      const key=gaps+' gaps and '+marks+' marked challenges';
      const value=['Mean error · '+profile.mae.toFixed(1)+' px',gaps+marks+' combined hazards',both.length+(both.length===1?' paired landing':' paired landings')][m];
      return {context:'Geometry audit',key,value,pts,open,items,both,profile,
        summary:key+'. '+value+'. The cursor scans the drawing. It does not represent a playable jump.',
        cue:'Cursor · plan scan',units:'Nine platforms',
        marks:[['First deck',0],['Middle',.5],['Last deck',1]]};
    },
    draw(k,{pts,open,items,both,profile},f,[m]){
      k.skyline(309);
      for(let i=0;i<8;i++){
        const [x,y]=pts[i],[u,v]=pts[i+1];
        if(!open.includes(i))k.line([[x,y],[u,v]],'#975245',8);
        else if(m===1)k.line([[x+29,286],[x+45,286]],k.rust,5);
      }
      pts.forEach(([x,y],i)=>{
        k.pier(x-25,y,50);
        if(items.includes(i))k.crate(x-11,y-22,22,22);
        if(m===1&&items.includes(i))k.badge(x,y-42,String(items.indexOf(i)+1),k.rust);
        if(m===2&&both.includes(i))k.oval(x,y-9,28,29,null,k.yellow,5);
        if(!m){
          k.line([[x,y],[x,profile.line(x)]],k.rust,3);
          k.oval(x,y,4,4,k.ink);
        }
      });
      if(!m)k.dash([[28,profile.line(28)],[690,profile.line(690)]],k.ink,3);
      const x=63+592*f;
      k.line([[x,94],[x,303]],k.teal,2.5);
      k.badge(x,87,'Deck '+(Math.round(f*8)+1));
    }
  });
  Object.assign(L,{fit,traces});
})();
