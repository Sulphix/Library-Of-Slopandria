// All fixtures are local. A null result is an observation, never a pass.
(() => {
  const range = n => Array.from({length:n}, (_,i)=>i);
  function random(seed){
    let x = seed;
    return () => (x = (Math.imul(x,1664525)+1013904223)>>>0) / 4294967296;
  }
  const result = (summary,metric,rows,extra={}) => ({summary,metric,rows,...extra});
  const check = (name,want,got) => [name,want,got,want===got];
  const note = (name,label,value) => [name,label,value,null];
  const models = {
    logic(m,rule,pack){
      // Bits A, B and C represent three pre-evaluated quest flags.
      const inputs=[[0,7],[2,6,4,5],range(8)][pack];
      const gate=n=>rule?!!(n&4)||(n&3)===3:!!(n&4)&&!!(n&3);
      const flags=[4,2,1];
      const toggled=flags.map(bit=>new Set(inputs.map(n=>n&bit)).size===2);
      const proven=flags.map(bit=>inputs.some(n=>inputs.includes(n^bit)&&gate(n)!==gate(n^bit)));
      const missing=range(8).filter(n=>!inputs.includes(n)).map(n=>n.toString(2).padStart(3,'0'));
      const checks=m===2?[note('Missing cases','ABC',missing.join(' ')||'None'),check('Combinations',8,inputs.length)]:
        (m===0?toggled:proven).map((b,i)=>check('Flag '+'ABC'[i],true,b));
      return result(checks.some(r=>r[3]===false)?'Coverage gap':'Criterion met',inputs.length+' tests',
        [note('Gate rule','Open when',rule?'A or (B and C)':'A and (B or C)'),
          note('Open on','ABC',inputs.filter(gate).map(n=>n.toString(2).padStart(3,'0')).join(' ')||'None'),...checks]);
    },
    trace(m,slow,delay){
      const names=['Read slot','Spawn','HUD update'],d=[15,8,7].map((n,i)=>n+(slow===i?delay:0));
      const total=d.reduce((a,b)=>a+b),start=[0,d[0],d[0]+d[1]];
      const elapsed=n=>n+' ms';
      const rows=m===1?[note('Load count','One slow run','10'),note('Mean','Across loads',elapsed(30+delay/10)),
        note('Maximum','Across loads',elapsed(total)),note('Over 100 ms','Loads',Number(total>100))]:
        names.map((name,i)=>m===0?note('Event '+(i+1),elapsed(start[i]+d[i]),name+' done'):
          note(name,elapsed(start[i])+' → '+elapsed(start[i]+d[i]),elapsed(d[i])));
      return result(m===1?'Nine normal runs and one delayed run':'One checkpoint reload',elapsed(total)+' selected',rows,
        m===2?{timeline:names.map((name,i)=>[name,start[i]*3,d[i]*3]),marker:false}:{});
    },
    events(m,fault,count){
      const raw=range(count).map(i=>({id:i+1,value:1}));
      if(fault===0)raw.push({...raw[1]});
      if(fault===1)raw[1].value='one';
      if(fault===2)raw.splice(1,1);
      const valid=raw.filter(e=>typeof e.value==='number');
      const ids=new Set(valid.map(e=>e.id));
      const rows=[check('Schema violations',0,raw.length-valid.length),
        check('Duplicate IDs',0,valid.length-ids.size),check('Unique awards',count,ids.size)];
      return result(rows[m][3]?'Selected check passed':'Inspect event stream','Expected '+count+' awards',
        [note('Raw stream','Event IDs',raw.map(e=>e.id).join(' ')),note('Validation','Accepted events',valid.length),
          note('Distinct IDs','Valid only',ids.size),rows[m]]);
    },
    quest(m,route,seed){
      const rng=random(seed);
      const names=['Accept','Win','Claim','Travel'];
      const actions=m===3?range(24).map(()=>Math.floor(rng()*4)):
        [[0,1,2,3],[0,1,2,2],[0,1,3,2],[2,0,1,2]][route];
      let state=0,paid=0,first;
      const trace=[];
      for(const a of actions){
        const before=state;
        if(a===0&&state===0)state=1;
        if(a===1&&state===1)state=2;
        if(a===2&&state>=2){paid++;state=3}
        if(a===3&&state===2)state=1;
        const expected=before===2&&a===3?2:state;
        const ok=expected===state&&paid<=1;
        const labels=['Idle','Active','Ready','Paid'];
        const row=m===1?check(names[a]+' · coins',Number(expected===3),paid):
          [names[a],labels[expected],labels[state]+' · '+paid+' coin'+(paid===1?'':'s'),ok];
        if(!row[3]&&!first)first=trace.length+1;
        trace.push(row);
      }
      const rows=m===3?[note('Trace','First discrepancy',first||'None'),...trace.slice(Math.max(0,(first??4)-4),first??4)]:
        m===2?[note('Charter','Try interrupting','Between Win and Claim'),...trace]:trace;
      return result(first?'Mismatch at action '+first:'No discrepancy in checked rule',actions.length+' actions',rows);
    },
    balance(m,odds,seed){
      const rng=random(seed);
      const rolls=range(1000).map(()=>{
        let wins=0;
        for(let i=1;i<=30;i++)if(rng()<odds/100&&++wins===3)return i;
        return 31;
      });
      const sorted=rolls.slice().sort((a,b)=>a-b);
      const plot=range(31).map(i=>rolls.filter(v=>v===i+1).length);
      const count=plot.at(-1),value=sorted[m===1?949:499];
      return result(m===2?'Still waiting after 30 turns':'Turns to collect three drops',count+' unfinished',
        [note('Simulated runs','Same drop chance',1000),m===2?note('Missed deadline','Percent',(count/10).toFixed(1)+'%'):
         note(m?'95th percentile':'Median','Turns',value>30?'> 30':value)],
        {plot,bad:plot.map((_,i)=>i===30),caption:'Runs finishing on turns 1–30 · last bar counts unfinished runs'});
    },
    pipeline(m,fault,budget){
      const stages=['Content review','Unit tests','Clean install','Upgrade','Full route'];
      const picked=[[0],[0,1,2],[2,3],[0,1,2,3,4]][m];
      let minutes=0,halt=false;
      const rows=picked.map(i=>{
        minutes+=[1,2,4,5,8][i];
        if(halt||minutes>budget)return note(stages[i],'Skipped',halt?'Earlier failure':'Time limit');
        halt=i===fault;
        return check(stages[i],'Pass',halt?'Fail':'Pass');
      });
      return result(halt?'Block release':minutes>budget?'Incomplete suite':'Selected checks passed',rows.filter(r=>r[3]!==null).length+' ran',rows);
    },
    run(mode,build,step){
      // A fresh run for each build. Loading the same checkpoint should be idempotent.
      function play(route,version){
        const actions = ['Spawn','Move','Take key','Save',route===0?'Walk':route===1?'Reload':'Reload twice','Open gate','Exit'];
        const end = Math.min(step,mode===0?1:6);
        let keys=0,saved=0,pos=0;
        for(let i=1;i<=end;i++){
          if(i===2)keys++;
          if(i===3)saved=keys;
          if(i===4)for(let k=0;k<route;k++) keys=version===0?0:version===2?keys+saved:saved;
          if(i===5&&!keys)break;
          pos=i;
        }
        return {actions,end,pos,keys,attempted:Math.min(pos+1,end),outcome:pos<end?'Blocked':keys>1?'Extra keys':end===6?'Exited':'Step '+end};
      }
      const route=mode<2?0:1,game=play(route,build);
      const expected=play(route,1).outcome;
      const rows=mode===4?['Direct','Reload','Reload twice'].map((route,i)=>check(route,play(i,1).outcome,play(i,build).outcome)):
        [mode===3?note('Original bug','Broken build',play(1,0).outcome):note('Last action','Input',game.actions[game.attempted]),
         check('Inventory',Number(game.end>=2),game.keys),check('Route',expected,game.outcome)];
      const fail=rows.some(r=>r[3]===false);
      return result(fail?'Mismatch on this route':mode===0&&step>=1?'Movement works':step===6?'Route checks passed':'Run in progress',
        'Step '+game.end+' · '+game.outcome,rows,{game});
    },
    shop(m,coins,build){
      // Cost is 5. The receipt is either lost in transit or hidden in the HUD.
      const can=coins>=5, grant=can&&build!==1,visible=grant&&build!==2;
      const rows=[check('Price rule',can,coins>=5),check('Wallet',can?coins-5:coins,coins-(can?5:0)),
        check('Inventory',Number(can),Number(grant)),check('HUD count',Number(can),Number(visible)),
        check('Can light lamp',can,grant)];
      const subset=[[0],[1,2],[0,1,2,3,4],[4]][m].map(i=>rows[i]);
      return result(subset.some(r=>!r[3])?'Check failed':'Selected checks passed',subset.length+' assertions',subset);
    },
    bounds(m,cap,locked){
      const samples=[[0,Math.floor(cap/2),cap+3],[cap-1,cap,cap+1],[-1,0,cap+1,1.5],[1,cap,1,cap]][m];
      const rows=samples.map((n,i)=>{
        const full=m===3?i>=2:!!locked;
        const valid=Number.isInteger(n)&&n>=1&&!full;
        return check(n+' units · '+(full?'full':'space'),valid&&n<=cap?'Allow':'Reject',valid&&n<cap?'Allow':'Reject');
      });
      return result(rows.some(r=>!r[3])?'Exact limit rejected':'No mismatch in sample','Limit '+cap,rows);
    },
    generate(m,seed,count){
      const rng=random(seed), samples=range(count).map(()=>1+Math.floor(rng()*30));
      // One award of ten or more incorrectly earns a second coin.
      const award=n=>n+(n>=10?1:0);
      const split=n=>award(Math.floor(n/2))+award(Math.ceil(n/2));
      const mismatch=x=>award(x)!==(m===2?split(x):x);
      const fails=samples.filter(mismatch);
      const n=fails[0]??samples[0];
      let min=n;
      while(award(min-1)!==min-1)min--;
      const rows=[note('Sample',fails.length?'First failure':'First draw',n),
        [check('Conserve coins',n,award(n)),check('Reduced input',min,award(min)),
         check('Split vs whole',split(n),award(n)),check('Reference vs build',n,award(n))][m]];
      return result(fails.length?'Counterexample found':'No failure observed',fails.length+' of '+count,
        rows,{plot:samples,limit:10,bad:samples.map(mismatch),caption:'Award sizes · red marks a failing input'});
    },
    coverage(m,pack,order){
      const tests=[[3],[3,7],[3,5,7]][pack].slice();
      if(order)tests.reverse();
      const outputs=tests.map(n=>n>=5), both=new Set(outputs).size===2;
      const killed=tests.filter(n=>(n>5)!==(n>=5));
      const rows=[note('Inputs','Coins',tests.join(' / ')),
        [check('Rule executed',true,!!tests.length),check('Both outcomes',true,both),
         check('Detect > instead of ≥',true,!!killed.length),check('Fresh wallet each run',true,!tests.some((n,i)=>i&&tests[i-1]>=5))][m],
        note('Observed',m===3?'Carry-over before test':'True outcomes',m===3?tests.map((n,i)=>i&&tests[i-1]>=5?'dirty':'clean').join(' / '):outputs.filter(Boolean).length)];
      return result(rows[1][3]?'Criterion met':'Gap in test suite',tests.length+' cases',rows);
    },
    maze(m,seed,budget){
      const rng=random(seed), width=12, cells=range(72).map(()=>rng()<.24?'#':'.');
      cells[0]=cells[71]='.';
      const seen=new Set([0]),queue=[0], moves=i=>[i-12,i+12,i%12?i-1:-1,i%12<11?i+1:-1].filter(j=>cells[j]==='.');
      let pos=0,steps=0;
      while(steps<budget&&queue.length&&!seen.has(71)){
        const next=moves(m===0?queue.shift():pos);
        if(m===0)for(const j of next){if(!seen.has(j)){seen.add(j);queue.push(j)}}
        else {
          if(!next.length)break;
          const fresh=next.filter(j=>!seen.has(j)),opts=m===2&&fresh.length?fresh:next;
          pos=opts[Math.floor(rng()*opts.length)];seen.add(pos);
        }
        steps++;
      }
      const found=seen.has(71),closed=m===0&&!queue.length;
      return result(found?'Exit reached':closed?'No walkable path':'Search inconclusive',seen.size+' tiles seen',
        [note('Search','Steps used',steps),['Exit','Reachable',found?'Reached':closed?'Unreachable':'Unknown',found?true:closed?false:null]],
        {map:{cells,seen,width}});
    },
    tick(m,hz,speed){
      const positions=range(hz+1).map(i=>speed*i/hz);
      const hits=positions.filter(p=>p>=49&&p<=51);
      const swept=positions.some((p,i)=>i&&positions[i-1]<=51&&p>=49);
      const bad=positions.map((p,i)=>i>0&&positions[i-1]<49&&p>51);
      return result(m===2?'Check final position':'Wall at 49–51 units',hz+' ticks',
        [note('Step','Units per tick',(speed/hz).toFixed(2)),m===2?check('Replay at 60 Hz',speed,Math.round(speed/hz)*hz):
         check('Wall hit',true,m===0?!!hits.length:swept)],
        {plot:positions,limit:50,bad:m===0?bad:[],caption:'One second · sampled positions before collision response'});
    },
    save(m,cut,version){
      const old=m<2&&!version?'v1':'v2', candidate=old==='v1'?'MISSING':'Key';
      const got=[candidate,'Key',['Old','Torn','New'][cut],['Old','Old','New'][cut],cut===2?'Conflict':'Local'][m];
      const wanted=m<2?'Key':m===4?(cut===2?'Conflict':'Local'):cut===2?'New':'Old';
      return result(got===wanted?'Recovery matches policy':'Progress at risk',old+' → v2',
        [note('Checkpoint','Source schema',old),note('Local write','Stop point',m<2?'Complete':['Before','Mid-write','After'][cut]),
         note('Previous slot','Verified copy','Old'),check(['Read back','Upgrade field','Overwrite','Staged swap','Cloud vs local'][m],wanted,got)]);
    },
    net(m,delay,drop){
      const sent=range(8).map(i=>i*50);
      const arrival=sent.map((t,i)=>drop===i+1?null:t+delay+(m===1&&i%2===0?90:0));
      let last=-1,late=0;
      arrival.map((t,i)=>({t,i})).filter(o=>o.t!==null).sort((a,b)=>a.t-b.t).forEach(({i})=>{if(i<last)late++;last=Math.max(last,i)});
      const rows=[note('Transit','Arrivals',arrival.filter(t=>t!==null).length+' of 8'),
        [check('First within 100 ms',true,arrival[0]!==null&&arrival[0]<=100),check('Out of order',0,late),
        check('Events delivered',8,8-Number(!!drop)),check('After full sync',8,8)][m]];
      return result(m===3?'Snapshot replaces partial state':'One-way delivery','Drop '+(drop||'none'),rows,
        {plot:arrival.map((t,i)=>t===null?0:t-sent[i]),limit:100,bad:arrival.map((t,i)=>t===null||t-sent[i]>100),caption:'Delay per packet in ms · missing packets sit at zero'});
    },
    frames(m,fps,hitch){
      const budget=1000/fps,cpu=range(100).map(i=>9+i%3+(i===64?hitch:0)),gpu=range(100).map(i=>12+i%4);
      const times=cpu.map((v,i)=>Math.max(v,gpu[i]));
      const plot=[times,times,cpu,gpu][m],sorted=plot.slice().sort((a,b)=>a-b);
      const val=m===0?plot.reduce((a,b)=>a+b)/plot.length:m===1?sorted[94]:sorted[99];
      return result(plot.some(v=>v>budget)?'Over budget on some frames':'Within budget',fps+' fps target',
        [[['Mean frame','p95 frame','CPU peak','GPU peak'][m],'≤ '+budget.toFixed(2)+' ms',val.toFixed(2)+' ms',val<=budget],
        note('Worst frame','In this trace',sorted[99]+' ms')],{plot,limit:budget,caption:'100 synthetic frames · CPU and GPU overlap in this model'});
    },
    endurance(m,loops,rate){
      const plot=range(loops+1).map(i=>m===2?12+Math.max(0,i-5)*rate/5:80+rate*i+(m===1?Math.min(i,3)*5:0));
      const limit=m===2?16.67:128,unit=m===2?' ms':' MB';
      return result(plot.at(-1)>limit?'Budget exceeded':'Within sample budget',loops+' loops',
        [note('Start','After load',plot[0]+unit),note('End','Same scene',plot.at(-1).toFixed(1)+unit)],
        {plot,limit,caption:m===2?'Illustrative slowdown after warm-up · no sensor data':'Retained memory after each return to the lobby'});
    },
    load(m,users,capacity){
      let q=0;
      const demand=range(24).map(i=>Math.round(users*[.6,i/12,i===8?2:.3,1][m]));
      const plot=demand.map(n=>q=Math.max(0,q+n-capacity));
      return result(q?'Backlog remains':'Queue drained',q+' waiting',
        [note('Requests','Peak per second',Math.max(...demand)),note('Queue','Peak backlog',Math.max(...plot))],
        {plot,limit:capacity,caption:'Queued requests · line marks one second of service'});
    },
    pixels(m,shift,tolerance){
      const sprite=['...##...','..####..','.######.','..#..#..','..####..','...##...','..####..','..#..#..'];
      const pixel=(i,change)=>{
        const x=i%18,y=Math.floor(i/18);
        if(y===1&&x<4)return change?200:60;
        return sprite[y-2]?.[x-5-(change?shift:0)]==='#'?(change?168:160):20;
      };
      const a=range(216).map(i=>pixel(i,false)),b=range(216).map(i=>pixel(i,true));
      const diff=a.map((v,i)=>m===2&&i<22&&i>=18?-1:Number(Math.abs(v-b[i])>(m===0?0:tolerance)));
      const n=diff.filter(v=>v>0).length;
      return result(n?'Inspect differences':'Within chosen rule',n+' changed pixels',
        [check('Unmasked changes',0,n),note('Ignored','Clock pixels',m===2?4:0)],{shots:[a,b,diff]});
    },
    inputs(m,start,duration){
      const end=start+duration,ticks=range(6).map(i=>i*16);
      const readings=ticks.map(t=>start<=t&&t<end?1:0);
      const count=[readings.filter(Boolean).length,Number(readings.includes(1)),1][m];
      return result(count===1?'One jump':count?'Repeated jumps':'Tap missed',duration+' ms hold',
        [note('Polled at','16 ms intervals',ticks.filter((t,i)=>readings[i]).join(', ')||'No hits'),check('Jump count',1,count)],
        {plot:range(81).map(i=>Number(i>=start&&i<end)),limit:.5,ticks,caption:'One physical press · dots mark frame samples in ms'});
    },
    access(m,expand,grey){
      const text='Find the lantern'+'.'.repeat(expand),ratio=1.05/(((grey/255+.055)/1.055)**2.4+.05);
      const lines=Math.ceil(text.length/20);
      return result(['Fixed box','Two lines','Text against white'][m],text.length+' characters',
        [note('Available','Characters per line',20),m===2?['Contrast','≥ 4.5 to 1',ratio.toFixed(2)+' to 1',ratio>=4.5]:
          ['Text fits',m?'≤ 2 lines':'1 line',lines+' needed',lines<=(m?2:1)]],
        {preview:{text,grey,wrap:m===1}});
    },
    sound(m,delay,voices){
      const play=voices<=4,start=250+delay;
      const rows=[check('Dialogue cue',true,play),['Caption offset','Within ±100 ms',delay+' ms',Math.abs(delay)<=100],
        check('Warning with sound off','Visible',start<=350?'Visible':'Late')];
      return result(['Four voice slots','Caption relative to cue','Hazard at 350 ms'][m],voices+' requested',
        [note('Cue','Expected at','250 ms'),rows[m]],{timeline:[['Dialogue',250,play?500:0],['Caption',start,500],['Hazard',350,50]]});
    },
    matrix(m,count,defect){
      const suite=[ [0,7], [0,3,5,6],range(8)][m].slice(0,count);
      const pairs=new Set();
      for(const n of suite)for(const mask of [3,5,6])pairs.add(mask+'-'+(n&mask));
      return result(suite.includes(defect)?'Fault exposed':'Fault missed',suite.length+' runs',
        [note('Pair coverage','12 possible',pairs.size),check('Hidden combination',defect,suite.includes(defect)?defect:'Missed')],
        {matrix:{suite,defect}});
    },
    session(m,issue,returning){
      const steps=['Start','Open menu','Suspend','Resume','Reconnect','Continue'];
      const row=(i,label,want,got)=>check(steps[i]+' · '+label,want,got);
      const rows=[row(3,'scene','Menu',issue===0?'Spawn':'Menu'),row(4,'focus','Resume',issue===1?'None':'Resume'),
        row(5,'profile',returning?'B':'A',issue===2?'A':returning?'B':'A'),row(5,'entitlement',returning?'Off':'On',issue===3?'On':returning?'Off':'On')];
      return result(rows[m][3]?'Selected check passed':'Restore contract broken','Profile '+(returning?'B':'A'),
        [note('Suspend','Player A','Menu'),note('Reconnect','Active player',returning?'B':'A'),rows[m]]);
    },
    people(m,novices,hints){
      const totals=[novices,20-novices],base=[Math.floor(novices*.4),Math.floor((20-novices)*.9)];
      const helped=totals.map((n,i)=>Math.min(n-base[i],hints));
      const rows=['New players','Veterans'].map((s,i)=>note(s+' · '+totals[i],'Alone / assisted',base[i]+' / '+helped[i]));
      const alone=base[0]+base[1],aided=helped[0]+helped[1];
      rows.push([note('Self-directed','Without help',alone+' of 20'),note('Prompted','Including help',alone+aided+' of 20'),
        note('Sample mix','New players',novices*5+'%'),note('Debrief','Ask about',20-alone+' first attempts that stalled')][m]);
      return result('Illustrative outcomes only',aided+' assisted',rows);
    },
    funnel(m,players,change){
      const n=players*2,stay=Math.floor(players*.8),a=Math.floor(stay*.5),b=Math.floor(stay*(.5+change/100));
      const diff=(b-a)/players;
      const se=Math.sqrt((a/players*(1-a/players)+b/players*(1-b/players))/players);
      return result(['First gate','Randomized split example','Approximate interval'][m],n+' starts',
        [note('Started','A / B',players+' / '+players),note('Found key','A / B',stay+' / '+stay),note('Escaped','A / B',a+' / '+b),
        [note('Lost after key','Both groups',2*stay-a-b),note('Completion lift','B minus A',(100*diff).toFixed(1)+' points'),
         note('Approx. 95%','Percentage points',((diff-1.96*se)*100).toFixed(1)+' to '+((diff+1.96*se)*100).toFixed(1))][m]]);
    },
    release(m,minutes,risk){
      const cases=[['Launch',2,1,5],['Cloud save',6,risk,5],['Menu art',3,4,1],['Quest chain',9,3,4],['Input swap',4,3,3]];
      const order=[...cases];
      if(m===1)order.sort((a,b)=>b[2]*b[3]-a[2]*a[3]);
      if(m===2)order.sort((a,b)=>b[2]*b[3]/b[1]-a[2]*a[3]/a[1]);
      let left=minutes;
      const rows=order.map(([name,time,p,i])=>{
        const fits=time<=left;
        if(fits)left-=time;
        return note(name+' · '+time+' min','Risk score '+p*i,fits?'Scheduled':'Deferred');
      });
      return result('Planning estimate',left+' min spare',rows);
    },
    triage(m,first,tries){
      const bad=i=>i>=first;
      let lo=0,hi=16;
      const probes=[];
      while(hi-lo>1&&probes.length<tries){
        const mid=Math.floor((hi+lo)/2);probes.push(mid);
        if(bad(mid))hi=mid;else lo=mid;
      }
      const failed=range(tries).filter(i=>(first+i)%3===0).length;
      return result(['Bisect builds','Repeat build 16','Issue evidence'][m],tries+' attempts allowed',
        m===0?[note('Tested','In order',probes.join(' → ')),note('Last good','Build',lo),note('First bad',hi-lo===1?'Isolated':'Upper bound',hi)]:
        [note('Build 16','Same checkpoint','Reload → gate'),note('Expected','Every attempt','Exit'),note('Blocked','Attempts',failed+' of '+tries),
        m===1?note('Repeated run','Outcomes',failed&&failed<tries?'Mixed':'One kind'):note('Attach','First failing build in history',first)]);
    }
  };
  window.qaModels=models;
})();
