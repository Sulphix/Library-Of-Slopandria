// Competitive timing studies. No online simulation or actual player telemetry.
(() => {
  'use strict';
  const L=window.guide.port,{family,clip,mix,length,at,mainLength,round,percent,sample,room,hit,blocked,devices}=L;
  function races(m,h,speed,offset){
    const paths=x=>{
      const a=[57,196],b=[659,196],c=[x,196];
      return [
        [a,[148,196-h],[249,196-h],c],
        m<2?[b,[568,196+(m===1?h:-h)],[467,196+(m===1?h:-h)],c]:
          [b,[581,196+h],[481,196+h],[481,196-h],[437,196-h],c]
      ];
    };
    const arrival=x=>paths(x).map((p,i)=>mainLength(p)/(i?speed:90));
    const delta=x=>arrival(x)[1]-arrival(x)[0];
    let x=358+offset;
    if(m===3){
      // For a fixed detour both final segments point toward the center.
      // Moving the goal toward blue monotonically reduces the arrival gap.
      let lo=250,hi=436;
      for(let j=0;j<30;j++){
        const mid=(lo+hi)/2;
        if(delta(mid)>0)lo=mid;else hi=mid;
      }
      x=clip((lo+hi)/2+offset,250,436);
    }
    const route=paths(x),times=arrival(x);
    return {x,route,times,delta:delta(x)};
  }
  family({
    group:'First arrivals',selector:'Arena plan',question:'Both teams spawn equally far away. Why does one always reach the objective first?',start:'asymmetric-approach',
    controls:['Lane depth/32 105/ px','Blue speed/62 150 2/ px per s/Amber always travels at 90 pixels per second.','Goal adjustment/-50 50 2/ px/In the corrected plan this is a trim after matching times.'],
    defaults:[44,110,0],refs:'balance pvp circulation',
    heading:'Compare time to the same objective',
    evidence:'These synthetic team routes test one component of balance. Each starting point follows a fixed centerline at constant speed. Reflection and half-turn preserve distance. The asymmetric blue lane includes a dogleg. The corrected layout searches for an equal-time goal between the innermost walls and stops at the permitted edge if no match exists. A manual adjustment can then shift that goal.',
    experiment:'Set blue speed to 90 and goal adjustment to zero. Compare mirrored and rotated lanes, then add the dogleg. Increase blue speed before testing whether the corrected layout can close the time gap.',
    rows:[
      ['mirror-symmetry','Mirror symmetry','Reflecting a route across the centerline gives both teams the same distance at a centered objective.','Bodies with different speeds or turning limits can still arrive at different times.','Match both speeds and center the goal. The flags should be reached together.','Mirror the two primary approaches around a central objective. Preserve the movement kit.','Time each side from its actual spawn, then swap sides and compare first arrival distributions.'],
      ['rotational-symmetry','Rotational symmetry','A half turn maps one team’s lane onto the other. The approaches can be opposite while keeping the same route length.','A common sun direction, handed controls or directional props can break the apparent equivalence.','Follow the upper path and compare it to the lower path after a half turn.','Rotate an approach by 180 degrees around the objective. Preserve travel lengths.','Check travel, entry views and landmark readability from both spawn points after switching sides.'],
      ['asymmetric-approach','Asymmetric approach','A detour can make the route longer even when both spawn points have the same direct distance to the goal.','A later arrival may be an intentional trade for a safer route. Time alone cannot establish fairness.','Compare blue’s dogleg with amber’s direct final leg.','Audit the two routes to first contact along actual playable paths. Preserve the intended asymmetry.','Measure earliest arrival, cover and opportunities to contest from both routes.'],
      ['arrival-compensation','Arrival time compensation','Moving the objective toward the slower side can recover travel time without rebuilding the entire lane.','The required shift may exceed the available space. One equal race does not equalize the rest of the map.','With adjustment at zero, change speed until the goal reaches a boundary.','Fit the goal to a target arrival gap within legal bounds. Preserve the asymmetric routes.','Check whether the requested gap is achievable, report residual error and test alternative starts.']
    ],
    build([m,h,speed,offset]){
      const r=races(m,h,speed,offset),[a,b]=r.times,delta=r.delta;
      const key='Amber '+a.toFixed(2)+' s · blue '+b.toFixed(2)+' s';
      const value=Math.abs(delta)<.005?'Arrive together':(delta>0?'Amber':'Blue')+' leads by '+Math.abs(delta).toFixed(2)+' s';
      const duration=Math.max(a,b);
      return {...r,context:'Race to the flag',key,value,duration,cue:'Dash · route centerline',units:'Amber speed · 90 px/s',
        summary:key+'. '+value+'. Flag at '+round(r.x)+' plan pixels from the left edge.',
        marks:[['Depart',0],['First arrival',Math.min(a,b)/duration],['Both arrive',1]],focus:.65};
    },
    draw(k,{route,times,x,duration},f,[m]){
      k.sea();
      route.forEach((path,i)=>{
        k.bridge(path,27);k.dash(path,i?'#204f7c':k.rust,3);
      });
      k.plate(x-21,176,42,40);k.flag(x,192);
      route.forEach((path,i)=>{
        const col=i?'#81c9fa':k.fire;
        k.onPath(path,clip(f*duration/times[i]),col);
        k.badge(i?594:117,304,times[i].toFixed(2)+' s',i?'#224669':'#944129');
      });
      if(m===3){
        k.line([[250,262],[436,262]],'#9cd9ce',3);
        k.jewel(x,262,k.yellow,7);
      }
    }
  });

  family({
    group:'Spawn placement',selector:'Pad selection',question:'Why does a player respawn in sight of the opposite team?',start:'spawn-sight',
    controls:['Exclusion range/40 380 4/ px/Prefer pads outside this radius. If all pads fail, reuse the full set.','Ally position/98 292 2/ px','Wall length/46 158 4/ px'],
    defaults:[108,202,102],refs:'modes balance sight',
    links:[['Epic Games · Player spawner range checks',devices+'using-player-spawn-pad-devices-in-fortnite-creative']],
    heading:'A distant pad may still be visible',
    evidence:'Epic documents range-based spawn preferences and optional selection near a teammate. This plan first filters pads by distance to one moving opponent, falling back to all four if necessary. The other rules are local design experiments. Unseen pads can still be difficult to leave. The result is a hypothetical choice at each instant, not repeated automatic respawning.',
    experiment:'Pause halfway. Compare a distant pad with a hidden pad. Move the teammate, change the wall length and increase the exclusion range. Watch which condition actually changed.',
    rows:[
      ['spawn-distance','Distance from opponents','Choosing the farthest eligible pad buys separation at spawn. Distance is inexpensive to evaluate across many candidate locations.','A long open sightline can leave the farthest pad immediately visible.','Measure the dashed line from the opponent to the selected pad.','Prefer a respawn site with separation from active opponents. Preserve the available pad set.','Compare geometric distance with actual time to contact, especially on open lanes.'],
      ['spawn-ally','Rejoin teammates','A pad near a teammate shortens regrouping time. An opponent exclusion radius filters the most immediate hazards.','A teammate near the front can draw a returning player into a contested area.','Move the blue teammate and watch the gold marker change position.','Rank eligible pads by teammate proximity. Preserve the opponent exclusion policy.','Check cases with no nearby teammate, an exposed teammate and no eligible pad.'],
      ['spawn-sight','Spawn visibility check','A line test can prefer a hidden pad over a more distant exposed one. Remaining ties favor distance from the opponent.','One sampled position cannot guarantee safety against every approaching player.','Dark walls interrupt the dashed sightline to the chosen pad.','Prefer pads outside current opponent sightlines. Preserve the range check and define a fallback.','Test a moving opponent and a closed or opened screen. Verify what happens when every pad is visible.'],
      ['spawn-regroup','Sheltered regrouping','Ranking by visibility before teammate distance looks for a protected return near the team.','A nearby hidden location can be on the wrong side of a long wall. Straight-line distance ignores path length.','Compare this marker with the teammate-only choice on the same frame.','Choose a screened pad near teammates when available. Preserve the existing exclusion radius.','Test an isolated teammate and a long dividing wall. Compare time to rejoin with the previous policy.']
    ],
    build([m,r,y,w]){
      const pads=[[116,106],[585,106],[182,279],[632,281]];
      const walls=[[248,68,31,w],[458,322-w,31,w]];
      const ally=[87,y],op=f=>[360,83+224*f];
      const select=f=>{
        const enemy=op(f);
        const scored=pads.map((p,i)=>({i,p,d:length(p,enemy),a:length(p,ally),clear:!blocked(p,enemy,walls)}));
        const pool=scored.filter(s=>s.d>=r),fallback=!pool.length;
        const eligible=fallback?scored:pool;
        const best=[...eligible].sort((a,b)=>(m>1?Number(a.clear)-Number(b.clear):0)||(m%2?a.a-b.a:b.d-a.d))[0];
        return {enemy,scored,best,fallback};
      };
      const history=sample(101,select),seen=history.filter(s=>s.best.clear).length;
      const fallbackCount=history.filter(s=>s.fallback).length;
      const key='Visible in '+seen+' of 101 checks',value=fallbackCount+(fallbackCount===1?' fallback':' fallbacks');
      return {context:'Spawn candidates',walls,pads,ally,r,select,key,value,
        cue:'Gold · selected pad',units:'Ring · avoid if possible',
        summary:key+'. '+value+' to all four pads. Blue is a teammate. Red is the moving opponent.',
        marks:[['North',0],['Middle',.5],['South',1]]};
    },
    draw(k,{walls,select,ally,r},f){
      const {enemy,scored,best,fallback}=select(f);
      room(k,walls);k.oval(...enemy,r,r,'#ae412b22',k.rust,2);
      for(const row of scored){
        const {p}=row;
        if(row.clear)k.dash([enemy,p],'#993d2499',1.8);
        else{
          const d=Math.min(...walls.map(w=>hit(enemy,p,w)??1));
          k.dash([enemy,enemy.map((v,i)=>mix(v,p[i],d))],k.ink,1.5);
        }
        k.oval(...p,18,18,row===best?k.yellow:'#e7f2e7',k.ink,2);
        k.word(String(row.i+1),p[0],p[1]+6,17,k.ink,750,'center');
        if(row.d<r)k.line([[p[0]-15,p[1]+14],[p[0]+15,p[1]-14]],k.rust,3);
      }
      k.runner(...ally,0,'#87d2ff');k.runner(...enemy,Math.PI/2,'#d94c35');
      k.badge(178,199,fallback?'Fallback':best.clear?'Visible':'Screened',fallback||best.clear?k.rust:k.teal);
    }
  });

  family({
    group:'Reinforcement timing',selector:'Respawn policy',question:'Why does a losing team keep arriving one person at a time?',start:'wave-respawns',
    controls:['Respawn interval/2 10/ s','Travel to objective/1 8/ s/Added after a player becomes available again.','Initial separation/1 6/ s/Spacing between the four departures from play.'],
    defaults:[6,4,2],refs:'modes balance beats',
    heading:'Record return to play and return to the objective',
    evidence:'Epic exposes both individual and wave respawns. In this example a player exits at each amber dot. Individual timers start on exit. Shared waves release eligible players on the next global boundary, including an exact tie. The other rules are local variants. The mint segment is travel time after the respawn. No one is eliminated a second time.',
    experiment:'Set initial separation to two seconds and the interval to six. Compare who reaches the objective together. Increase travel time and check which part of the wait changes.',
    rows:[
      ['individual-respawns','Individual respawns','A fixed delay after each exit preserves the spacing between returns. Separate losses become separate arrivals.','Repeated solo returns can make coordinated play hard even if every timer is short.','The four dark wait bars have equal lengths.','Give each returning player an individual timer. Preserve travel time to the objective.','Log each exit, release and arrival. Compare return spacing with exit spacing.'],
      ['wave-respawns','Wave respawns','A shared release clock groups players who left during the same interval. The wait depends on where the loss occurred in that cycle.','Players missing a boundary by a small amount can wait almost an extra cycle.','Read the matching mint starts for players in the same wave.','Group returning players on a shared wave clock. Preserve the route back to play.','Test departures just before, exactly at and just after a boundary. Record both individual wait and group size.'],
      ['minimum-wave','Minimum wait plus wave','A minimum delay prevents an instant return just before a shared wave. It can also push a player into the following group.','The sum of both waits can exceed what a player expects from the visible interval.','Every release follows at least two seconds outside play.','Add a minimum waiting time before the next eligible wave. Keep the wave interval fixed.','Check waiting bounds at every wave edge and display the actual next eligible return.'],
      ['respawn-queue','Queued returns','A single release slot per interval drains a waiting group in order. A backlog can outlast the nominal delay.','A small queue can produce a large imbalance when many players leave together.','The four mint bars begin on different wave boundaries.','Limit each return wave to one slot and preserve the order of waiting players.','Force simultaneous losses. Measure maximum delay, queue order and late arrivals under overload.']
    ],
    build([m,s,travel,spacing]){
      let last=-s;
      const rows=Array.from({length:4},(_,i)=>{
        const exit=1+spacing*i;
        const eligible=exit+(m===2?2:0);
        const boundary=Math.ceil(eligible/s)*s;
        const release=m===0?exit+s:m===3?Math.max(boundary,last+s):boundary;
        last=release;
        return {exit,release,arrive:release+travel};
      });
      const duration=rows.at(-1).arrive+1;
      const groups=new Set(rows.map(r=>r.arrive)).size,max=Math.max(...rows.map(r=>r.release-r.exit));
      const key=groups+' arrival group'+(groups===1?'':'s'),value='Longest wait · '+max+' s';
      return {context:'Four players',rows,s,groups,duration,key,value,
        summary:key+'. '+value+' before the walk. Last return to the objective after '+(duration-1)+' seconds.',
        cue:'Dark · wait   Mint · travel',units:'Dot · leaves play',
        marks:[['First exit',1/duration],['First return',rows[0].arrive/duration],['Last return',(duration-1)/duration]]};
    },
    draw(k,{rows,s,duration},f,[m]){
      const x=t=>105+537*t/duration;
      k.sea();k.plate(48,83,625,229);
      if(m)for(let t=s;t<duration;t+=s)k.dash([[x(t),91],[x(t),301]],'#6d553c',1.3,4);
      rows.forEach(({exit,release,arrive},i)=>{
        const y=120+49*i;
        k.word('P'+(i+1),65,y+6,16,k.ink,700);
        k.line([[105,y],[642,y]],'#bc9165',2);
        k.box(x(exit),y-9,x(release)-x(exit),18,k.ink,3);
        k.box(x(release),y-9,x(arrive)-x(release),18,k.teal,3);
        k.oval(x(exit),y,6,6,k.fire,k.ink,1.5);
        k.jewel(x(arrive),y,k.yellow,7);
      });
      k.line([[x(f*duration),82],[x(f*duration),315]],k.rust,2);
      k.badge(x(f*duration),328,(f*duration).toFixed(1)+' s');
    }
  });

  family({
    group:'Holding an objective',selector:'Capture rule',question:'What happens to capture progress when the team leaves the circle?',
    controls:['Zone radius/40 110 5/ px','Capture time/2 10 0.5/ s/Seconds required for a lone player on an empty point.','Return delay/0 4 0.5/ s/Shift the second visit along the 16 second timeline.'],
    defaults:[80,6,1.5],refs:'balance modes',
    links:[['Epic Games · Capture speed, neutralization and decay','https://dev.epicgames.com/documentation/fortnite/using-capture-area-devices-in-fortnite']],
    heading:'Use the same entrances and exits across capture rules',
    evidence:'Epic documents capture time, per-player boosts, neutralization and decay as separate controls. Glassport integrates occupancy in twentieths of a second. Two teammates cross the zone twice. Decay removes progress at half speed while empty. A completed capture stays complete. This replay contains no defender or overtime rule.',
    experiment:'Set radius to 80 and capture time to six seconds. Compare a retained meter with decay. Increase the delay between visits and see which meter changes. Then test the extra player boost.',
    rows:[
      ['capture-bank','Banked capture','Keeping partial progress lets separate visits accumulate toward one objective.','A nearly full abandoned point can be completed too quickly for returning defenders to react.','The bar holds steady between visits.','Retain partial objective progress across empty intervals. Keep the capture zone fixed.','Leave the zone midway, wait, return and verify the exact stored amount before continuing.'],
      ['capture-decay','Capture decay','Unattended progress can erode between visits. A longer absence consumes more of the earlier gain.','Decay faster than the return trip can erase all practical progress for a solo player.','Watch the descending section of the meter while the zone is empty.','Decay incomplete progress only during an empty interval. Preserve a clear lower bound and completed captures.','Test brief and extended absences, a return exactly at zero and the completed state.'],
      ['capture-boost','Multi-player capture boost','A second teammate can accelerate progress during overlap. The boost gives coordinated arrivals a measurable benefit.','Excessive stacking can finish an objective before its defenders receive useful feedback.','The meter climbs faster while both couriers are in the zone.','Accelerate capture while multiple eligible teammates are present. Preserve solo timing.','Record progress with one and two occupants and after one leaves. Check the transition at the boundary.'],
      ['neutralize','Neutralization stage','Taking a rival point can require clearing its old ownership before the new team gains control.','If the two stages look identical, players may mistake neutralizing a point for owning it.','The first third of the meter removes the previous team’s ownership.','Add a readable neutral stage before capture. Keep ordinary capture speed fixed.','Verify the owner and score at the neutral transition, on abandonment and at final capture.']
    ],
    build([m,r,seconds,delay]){
      const center=[279,197];
      const pos=t=>[0,1].map(i=>{
        const local=t-1-i*.6,second=local>=4;
        const x=second?430-clip((local-5-delay)/4)*302:128+clip(local/4)*302;
        return [x,197+(i?18:-18)];
      });
      const duration=16,step=.05,goal=seconds*(m===3?1.5:1);
      const points=[0],count=[];
      for(let i=0;i<320;i++){
        const n=pos((i+.5)*step).filter(p=>length(p,center)<=r).length;
        const rate=n?(m===2?n:1):(m===1?-.5:0);
        count.push(n);
        points.push(points[i]>=goal-1e-8?goal:clip(points[i]+rate*step,0,goal));
      }
      const first=points.findIndex(e=>e>=goal-1e-8);
      const key='Final meter · '+percent(points.at(-1)/goal),value=first>=0?'Captured at '+round(first*step)+' s':'Still incomplete';
      return {context:'Two team visits',duration,pos,r,center,points,count,goal,key,value,
        summary:key+'. '+value+'. A second visit starts '+(6+delay)+' seconds into the replay.',
        cue:'Trace · accumulated progress',units:'16 simulated seconds',
        marks:[['First pass',3.3/16],['Empty',5.8/16],['Return',(8.3+delay)/16]]};
    },
    draw(k,{duration,pos,center,r,points,goal,count},f,[m]){
      const t=duration*f,i=Math.round(f*320),value=points[i]/goal;
      k.sea();k.plate(57,73,407,246);
      k.oval(...center,r,r,'#36a38d38',k.teal,3);
      if(value>0){
        k.c.beginPath();k.c.arc(...center,r,-Math.PI/2,-Math.PI/2+Math.PI*2*value);
        k.c.strokeStyle=k.rust;k.c.lineWidth=7;k.c.stroke();
      }
      k.flag(279,197,m===3&&value<1/3?k.fire:value>=1-1e-8?k.foam:'white');
      pos(t).forEach(([x,y],j)=>k.runner(x,y,t<5+j*.6?0:Math.PI,j?k.foam:k.fire));
      k.word('Capture',499,103,18,'white',700);
      k.word(percent(value),499,142,30,k.foam,750);
      k.box(501,172,171,103,'#122e39',5);
      if(m===3)k.dash([[504,238],[669,238]],k.fire);
      k.line(points.map((v,j)=>[504+j/320*165,270-95*v/goal]),k.foam,2);
      k.line([[504+165*f,172],[504+165*f,275]],k.yellow,2);
      k.word((count[i]||0)+' in zone',499,308,16,'white',550);
    }
  });
  L.races=races;
})();
