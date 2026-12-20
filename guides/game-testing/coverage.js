// Traversals, input combinations and controlled schedules in Lantern Run.
(() => {
  'use strict';
  const {lab,range,sum,ratio,note,check,report,strips,graph,perms,subsets,unique}=window.qaSuite;
  const graphIntro=['GraphWalker · Model-based testing','https://graphwalker.github.io/graphwalker-rs/model-based-testing'];
  const coords=[[62,187],[236,150],[438,150],[345,227],[643,188]];
  function roomGraph(caption,arcs,visits,seen,alerts=[]){
    const labels='ABCDE';
    return graph(caption,coords.map(([x,y],i)=>[x,y,labels[i],alerts.includes(labels[i])?'fail':visits.has(labels[i])?'ok':'off']),
      arcs.map(ab=>[labels.indexOf(ab[0]),labels.indexOf(ab[1]),seen.has(ab)?'ok':'off']));
  }
  function hops(path,width){
    return range(Math.max(0,path.length-width+1)).map(i=>path.slice(i,i+width));
  }
  lab({
    id:'walks',group:'Model coverage',question:'How can every room be visited while one route is still untested?',
    links:[graphIntro,
      ['George Mason University · Edge-pair coverage (PDF)','https://cs.gmu.edu/~offutt/documents/theses/NanLiDissertation.pdf#page=37']],
    heading:'A visit, a crossing and two crossings in a row',
    evidence:'Model A as the hub, B the bag, C the forge, D the gear screen and E the exit. A path is a string of screen letters. Visiting B, D and E separately never tests whether the bag state carries into gear and then the exit. This graph has no isolated vertices or single-edge paths from start to finish, so all feasible adjacent pairs also cover all edges. The sample routes can stop before the exit.',
    experiment:'Set two routes with the shortcut open. All five screens and all eight links are covered. Look at the missing triples, then add routes. Close B → D to change the feasible paths.',
    controls:['Routes/1 6','Shortcut/Open,Closed'],defaults:[2,0],
    rows:[
      ['vertex-coverage','Vertex coverage','Counting distinct screens reveals places no automated run has visited. Reopening the same screen adds no coverage.','Visiting a panel from one direction leaves other entrances untested.','Count filled circles on the route map. Try one route.','Model each reachable game screen as a vertex. Keep real entry conditions and collect the visited set across fresh runs.','Compare reached screens with the approved inventory. List any missing vertices with their prerequisites.'],
      ['edge-coverage','Edge coverage','A link has a direction. Crossing from the forge to the bag tests a different update from crossing the other way.','An edge can work alone and still fail after another action.','Look at the two parallel arrows between B and C.','Record directed transitions between screens. Keep the same screens and compare the traversed links against the legal transition list.','Walk each unvisited direction and assert the resulting focus, inventory and destination.'],
      ['edge-pair-coverage','Edge-pair coverage','Two consecutive links can expose state left behind by the first action. A three-letter path names that exact situation.','Longer histories can carry hidden flags even after every pair passes.','A missing BDE means the bag, gear and exit have never occurred back to back.','Exercise every feasible pair of consecutive menu transitions. Preserve real reset boundaries and never join two different runs.','Show the shortest missing three-screen path and verify the middle screen leaves the right state for its successor.']
    ],
    model(m,count,closed){
      const arcs='AB AD BC CB BD DB CE DE'.split(' ').filter(x=>!closed||x!=='BD');
      const pairs=arcs.flatMap(a=>arcs.filter(b=>a[1]===b[0]).map(b=>a+b[1]));
      const paths=(closed?['ABCE','ADB','ADE','ADBC','ABCB','ABCBC']:
        ['ABCBDE','ADBCE','ABDBCB','ADBDE','ADE','ABCBC']).slice(0,count);
      const seen=[1,2,3].map(n=>new Set(paths.flatMap(path=>hops(path,n))));
      const expected=[Array.from('ABCDE'),arcs,pairs][m];
      const gaps=expected.filter(x=>!seen[m].has(x));
      return report(gaps.length?'Add a missing route':'Selected coverage complete',ratio(seen[m].size,expected.length),
        [note('Last route','From A',paths.at(-1)),note('Missing','First five',gaps.slice(0,5).join(' ')||'None'),
          check(['Screens','Links','Adjacent pairs'][m],expected.length,seen[m].size)],
        roomGraph('Filled circles are visited screens. Darker arrows are traversed links.',arcs,seen[0],seen[1]));
    }
  });

  lab({
    id:'proof',group:'Finite quest models',question:'Could the quest keep running forever without a way out?',
    links:[graphIntro,
      ['Lamport · The TLC model checker (PDF)','https://lamport.azurewebsites.net/tla/book-01-08-21.pdf#page=238'],
      ['Learn TLA+ · Safety and liveness','https://learntla.com/reference/glossary.html']],
    heading:'A forbidden state, a dead end or a loop',
    evidence:'A guard contract forbids entering C, a debug room. E is the only intended finish. A dead end has no legal next step. A trap can still move between rooms and never reach E. The fixture explores a finite graph from A, then works backward from E to find rooms with at least one escape route. Having a possible escape does not force the player to take it. The depth limit applies only to forward exploration. The reverse search always uses the whole model. Greyed nodes were outside the forward run.',
    experiment:'Choose Loop and increase the depth to four. Compare dead ends with escape routes. Change the build to Debug door. It can reach the exit even though it violates the guard rule.',
    controls:['Build/Working,Debug door,Dead end,Loop','Search depth/0 5'],defaults:[3,4],
    rows:[
      ['invariant-check','Safety invariant','An invariant is a rule that must hold in every reached state. Reaching the forbidden debug room once disproves this rule.','An unexplored branch can still break the rule. A bounded search needs an incomplete result.','Choose Debug door and watch C turn red at depth two.','State the quest condition that must never fail. Search from a real starting state and preserve legitimate exceptions.','Show a shortest failing trace, or report the unexplored frontier with the tested bound.'],
      ['deadlock-check','Deadlock detection','A nonterminal room with no legal action leaves the player stuck. Checking exits distinguishes a blocked session from a finished quest.','A loop always offers another move and can still block progress.','Compare the arrows leaving D on Dead end and Loop.','Explore each reachable quest state and count enabled actions. Keep the intended ending states explicit.','Confirm that no reachable unfinished state has zero legal actions and replay any offending path.'],
      ['escape-check','Softlock detection','Work backward from valid endings. A reachable room missing from that set has no way to finish, even if movement still works.','This proves an exit is possible inside the modeled rules. The player might miss it or choose to stay.','The loop between B and D has actions but neither room can reach E.','Search backward from approved endings and intersect with states reachable from spawn. Preserve keys, one-way doors and undo options.','Report all reachable states with no possible completion and verify one saved position from each trap.']
    ],
    model(m,mode,depth){
      const arcs=[['AB','BD','DE'],['AB','BC','BD','DE','CE'],['AB','BD'],['AB','BD','DB']][mode];
      const paths={A:'A'},queue=['A'],seen=new Set();
      for(const src of queue){
        if(paths[src].length>depth)continue;
        for(const arc of arcs.filter(a=>a[0]===src)){
          seen.add(arc);
          const dst=arc[1];
          if(!(dst in paths)){paths[dst]=paths[src]+dst;queue.push(dst)}
        }
      }
      const complete=arcs.every(a=>!(a[0] in paths)||a[1] in paths);
      const canExit=new Set(['E']);
      for(const node of canExit)for(const edge of arcs)if(edge[1]===node)canExit.add(edge[0]);
      const bad=queue.filter(n=>[n==='C',n!=='E'&&!arcs.some(a=>a[0]===n),!canExit.has(n)][m]);
      const unknown=!complete&&!bad.length;
      return report(bad.length?'Counterexample found':unknown?'Search incomplete':'Holds in this model',queue.length+' rooms reached',
        [note('Reachable','From A',queue.join(' ')),note('First witness','Route',bad.length?paths[bad[0]]:'None in bound'),
          unknown?note('Verdict','More states','Unknown'):check(['Forbidden rooms','Dead ends','Trapped rooms'][m],0,bad.length)],
        roomGraph('A is the start. C is forbidden. E is the finish. Rust marks violations.',arcs,new Set(queue),seen,bad));
    }
  });

  const nist=['NIST · Combinatorial methods for software testing','https://csrc.nist.gov/Projects/automated-combinatorial-testing-for-software/faqs'];
  // Pick the row offering the most currently uncovered requirements. Ties
  // keep input order. This teaching algorithm does not claim optimality.
  function cover(rows,requirements,budget){
    const universe=unique(rows.flatMap(requirements));
    const remaining=new Set(universe),suite=[],hits=[];
    const unused=rows.slice();
    while(unused.length&&suite.length<budget&&remaining.size){
      const score=unused.map(row=>requirements(row).filter(r=>remaining.has(r)).length);
      const index=score.indexOf(Math.max(...score));
      const [row]=unused.splice(index,1);
      const rs=requirements(row);
      for(const r of rs)remaining.delete(r);
      suite.push(row);hits.push(score[index]);
    }
    return {universe,remaining,suite,hits};
  }
  lab({
    id:'cover',group:'Constrained configurations',question:'How can I spend extra tests on the riskiest three settings?',
    links:[nist,
      ['NIST · Variable strength and constraints (PDF)','https://csrc.nist.gov/CSRC/media/Projects/automated-combinatorial-testing-for-software/documents/MCSFactorialCACT20210521.pdf#page=18'],
      ['NIST · Verify coverage in ACTS (PDF)','https://csrc.nist.gov/csrc/media/projects/automated-combinatorial-testing-for-software/documents/acts_user_guide_2_92.pdf#page=17']],
    heading:'Cover legal combinations first',
    evidence:'Each run has four bits. A selects portable hardware, B a gamepad, C high graphics and D online play. A restricted portable build cannot enable C. The lab enumerates valid complete rows first and counts only combinations present in those rows. The greedy selector takes the row with the most new combinations and breaks ties by binary order. It may use more rows than an optimal suite.',
    experiment:'Start with five tests and the restriction on. Compare the total required for pairs, extra BCD triples and every triple. Turn the restriction off to see AC = 11 become testable.',
    controls:['Run budget/1 16','Portable mode/Restricted,All graphics'],defaults:[5,0],
    rows:[
      ['constrained-pairs','Constrained pairs','Excluding impossible setups before measuring pairs stops unreachable settings from making a complete suite look incomplete.','An outdated constraint can silently exclude a supported device.','Look for the smaller target count when high graphics is unavailable on portable hardware.','Model incompatible configuration settings as explicit constraints. Preserve every supported combination.','Enumerate feasible pairs independently and verify the suite covers each one without scheduling an impossible run.'],
      ['variable-strength','Variable strength','Testing all pairs plus one risky triple gives that part of the game deeper coverage without requiring every triple.','A different three-way interaction can escape this focused suite.','The selector adds every legal gamepad, graphics and online combination to the pair requirements.','Keep pair coverage across the product and add triple coverage around the settings implicated in a defect.','Show the extra rows, newly covered requirements and any unsupported assumptions about the remaining factors.'],
      ['three-way','Three-way coverage','A three-factor fault may need the right input device, renderer and network mode together. Covering each triple directly tests those interactions.','A fourth setting can still change the result. Coverage also needs an assertion for each run.','Raise Run budget until no triples are missing. Check how many full configurations went untested.','Generate a constrained three-way configuration suite and keep hardware limitations explicit.','Check every feasible triple against the executed rows. Run a known three-factor failure to test detection.']
    ],
    model(m,budget,all){
      const fields=Array.from('ABCD'),rows=range(16).map(n=>n.toString(2).padStart(4,'0')).filter(v=>all||v[0]+v[2]!=='11');
      const groups=m===2?subsets(fields,3):[...subsets(fields,2),...(m===1?[['B','C','D']]:[])];
      const requirements=row=>groups.map(group=>group.join('')+'='+group.map(k=>row[fields.indexOf(k)]).join(''));
      const {universe,remaining,suite,hits}=cover(rows,requirements,budget);
      return report(remaining.size?'Coverage incomplete':'Selected combinations covered',suite.length+' of '+rows.length+' runs',
        [note('Valid setups','Of 16',rows.length),note('First gap','Settings',[...remaining][0]||'None'),
          check('Combinations',universe.length,universe.length-remaining.size)],
        strips('Each column is a test. Read bits A, B, C and D from left to right.',
          ['ABCD',suite.map(t=>[t,'pick'])],['New checks',hits.map(n=>[n,'ok'])]));
    }
  });

  lab({
    id:'sequence',group:'Event sequences',question:'Which orders of reconnecting and saving have we never tried?',
    links:[nist,
      ['NIST · Event sequence testing','https://csrc.nist.gov/projects/automated-combinatorial-testing-for-software/combinatorial-methods-in-testing/event-sequence-testing']],
    heading:'Count order separately from adjacency',
    evidence:'Each session contains one save S, one reconnect R, one player join J and one pause P. Ordered subsequences allow unrelated actions in between. Adjacent triples require three actions in succession. The fixture greedily picks an order covering the most untested sequences and reports whether a chosen pattern occurs. This synthetic game permits all 24 full orders.',
    experiment:'Try one run. SRJP covers SRP as an ordered triple even though Join separates Reconnect and Pause. Switch to adjacent triples. Compare gaps as you add sessions.',
    controls:['Session budget/1 16','Suspect order/SRP,RJS,PJS'],defaults:[1,0],
    rows:[
      ['sequence-pairs','Ordered event pairs','Testing both orders of two actions can expose stale state that depends on which one happened first.','A pair does not guarantee that a third action occurs in the required place.','The suspected three-letter pattern is tracked separately from the ordered pair target.','List legal gameplay events and run both orders of every feasible pair. Preserve the same player profile and action meanings.','Count ordered pairs within runs and show any that never occurred. Test the suspected longer sequence explicitly.'],
      ['sequence-covering','Sequence covering arrays','Covering each three-event ordering lets other actions intervene. One session can exercise several histories.','If an intervening action clears a flag, its position matters and this criterion can miss the bug.','Find SRP inside SRJP by skipping J.','Build a suite covering every legal ordered triple of the selected events. Keep session boundaries and prerequisites.','Independently scan each execution log for the required subsequences. List triples that are absent.'],
      ['adjacent-events','Adjacent event triples','Looking at uninterrupted windows catches combinations that must happen back to back before another event clears the state.','A delayed bug with a long gap can require a different timing test.','Inspect whether the selected pattern is contiguous rather than merely in order.','Add contiguous three-action regressions around a time-sensitive failure. Preserve event timestamps and ordering.','Verify each required three-event window occurs consecutively and record its first failing transition.']
    ],
    model(m,budget,key){
      const candidates=perms(Array.from('SRJP')).map(xs=>xs.join(''));
      const req=row=>m===2?hops(row,3):subsets(Array.from(row),m+2).map(xs=>xs.join(''));
      const {suite,hits,universe,remaining}=cover(candidates,req,budget);
      const target=['SRP','RJS','PJS'][key];
      const present=suite.map(path=>(m===2?hops(path,3):subsets(Array.from(path),3).map(xs=>xs.join(''))).includes(target));
      const first=present.indexOf(true);
      return report(remaining.size?'Sequences missing':'Selected sequence target met',suite.length+' of 24 orders',
        [note('First gap','Event order',[...remaining][0]||'None'),check('Required orders',universe.length,universe.length-remaining.size),
          note('Pattern '+target,m===2?'Adjacent':'In order',first<0?'Absent':'In run '+(first+1))],
        strips('S saves. R reconnects. J joins. P pauses. Green contains '+target+'.',
          ['Run order',suite.map((s,i)=>[s,present[i]?'ok':'pick'])],['New orders',hits]));
    }
  });

  lab({
    id:'interleave',group:'Concurrent rewards',question:'Why does one reward sometimes disappear when two tasks finish together?',
    links:[
      ['Microsoft Research · Bounding preemptions in tests (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/chess-pldi07-iterativecontextbounding.pdf#page=3'],
      ['Microsoft · Systematic scheduling with CHESS','https://learn.microsoft.com/en-us/archive/msdn-magazine/2008/june/tools-and-techniques-to-identify-concurrency-issues']],
    heading:'Control which task gets the next step',
    evidence:'Task A awards one coin and task B awards two. Both read the wallet, then each commits once. A preemption here means switching away after a read while that task can still run. Finishing a task costs no preemption. The six schedules preserve the order of steps within each task. An atomic add uses the wallet at commit time. This tiny simulator assumes totally ordered individual steps.',
    experiment:'At zero preemptions the two tasks take turns and both builds end at three. Allow one preemption and inspect ABBA. Both read zero. B writes two, then A overwrites it with one. Repeat with atomic adds.',
    controls:['Preemption limit/0 2','Commit/Write copy,Atomic add'],defaults:[1,0],
    rows:[
      ['context-bound','Preemption bounding','Exploring schedules with a few forced switches first can reveal a race before the full space of interleavings becomes expensive.','Passing at a low limit leaves faster switching untested. Blocking operations need separate scheduling rules.','At one switch the middle two steps may belong to the same worker.','Run the same award test under a controlled scheduler. Increase the preemption bound without changing the operations.','Count explored versus feasible schedules at each limit. Preserve a minimal failing order and rerun it on the patch.'],
      ['lost-update','Lost update test','When both workers read the same old wallet, the last write can erase an earlier award. Checking the sum catches a loss that two success receipts miss.','A correct sum alone cannot detect two equally sized rewards attributed to the wrong players.','Read the wallet total under each schedule. Only three coins is correct.','Start two distinct reward operations on the same wallet. Preserve reward IDs and force overlapping reads.','Verify both receipts and the final balance against a serial reference. Repeat with the workers reversed.'],
      ['schedule-replay','Schedule replay','Replaying the exact read and commit order turns a timing accident into a reproducible state trace.','A scheduler cannot replay events it did not capture, such as a separate server response.','The bottom track shows the first failing execution or the most switched one if all pass.','Record scheduling decisions at each controllable yield point. Keep the same input IDs and initial balance.','Replay the same order on both builds and compare the wallet after each commit. Flag any trace that cannot be reproduced.']
    ],
    model(m,bound,atomic){
      const orders=['AABB','BBAA','ABBA','BAAB','ABAB','BABA'];
      const trials=orders.map(path=>{
        const local={};let wallet=0,preemptions=0;
        const trace=Array.from(path,(worker,i)=>{
          const read=local[worker]===undefined;
          if(read){local[worker]=wallet;if(path[i+1]!==worker)preemptions++}
          else wallet=(atomic?wallet:local[worker])+(worker==='A'?1:2);
          return worker+(read?' read ':' set ')+wallet;
        });
        return {path,preemptions,wallet,trace};
      }).filter(t=>t.preemptions<=bound);
      const lost=trials.filter(t=>t.wallet!==3);
      const probe=lost[0]||trials.at(-1);
      const specific=[check('Full schedules',6,trials.length),check('Lost updates',0,lost.length),
        check('Replay final',3,probe.wallet)][m];
      return report(['Schedules explored','Compare with serial sum','Replay '+probe.path][m],ratio(lost.length,trials.length)+' lost',
        [note('First failure','Order',lost[0]?.path||'None'),note('Task overlap','Limit',bound),specific],
        strips('Each worker reads on its first turn and commits on its second.',
          ['Step order',trials.map(t=>[t.path,t.wallet===3?'ok':'fail'])],
          [m===0?'Preemptions':'Final coins',trials.map(t=>m===0?t.preemptions:t.wallet)],
          m===2?['Replay '+probe.path,probe.trace]:['Outcome',trials.map(t=>t.wallet===3?'Kept':'Lost')]));
    }
  });

  lab({
    id:'stateful',group:'Generated play sequences',question:'Can a test make up legal actions and check every intermediate inventory?',
    links:[
      ['Hypothesis · Rules, preconditions and invariants','https://hypothesis.readthedocs.io/en/latest/stateful.html'],
      ['pytest · Parameterized cases','https://docs.pytest.org/en/stable/example/parametrize.html']],
    heading:'Generate actions from the current bag',
    evidence:'The reference bag starts empty, holds up to three gems and supports Take, Sell and Undo sale. Each sale stores one undo token and any other action clears it. A simple seeded generator picks only actions allowed by the reference state. The candidate can forget to clear a used token or take two gems instead of one. Compare observable outcomes after every action. The generator is a teaching model with no shrinking engine.',
    experiment:'Try the double pickup bug. The reference and game already disagree after one action, while the capacity check may pass. Change the seed with Sticky token and look for the first Undo.',
    controls:['Build/Working,Double pickup,Sticky token','Seed/1 40','Steps/3 10'],defaults:[2,8,7],
    rows:[
      ['stateful-generation','Rule-based generation','A generator chooses among actions that are legal in the reference state. This spends more of a run reaching transactions instead of issuing rejected commands.','A legality filter deliberately misses invalid commands. Add a separate rejection suite.','The reference permits Undo only after a sale. Compare legal inputs with actions the faulty game accepts.','Generate legal inventory histories using the reference bag and record each chosen command. Keep live prerequisites intact.','Replay the same history on the production bag. Verify every generated legal action is accepted and preserve the seed.'],
      ['reference-state','Reference model testing','Keeping a simple independent bag beside the production one exposes the first divergence in count or undo permission.','If the model copies the bug or shares the same incorrect requirement, agreement can be misleading.','An asterisk means Undo is available. Compare both tracks even where gem counts match.','Use a separate inventory model as an oracle. Execute the same legal command stream in both implementations.','Compare acceptance, counts and undo availability after every step. Report the first divergent prefix.'],
      ['step-invariant','Stepwise invariant test','A capacity assertion after every operation catches a temporary overflow even if a later sale brings the final count back in range.','Staying within capacity does not imply the correct number of gems or a valid undo state.','A value above three breaks the rule. A sticky undo token alone does not.','Assert the inventory bounds after each transition without changing subsequent inputs. Keep each action atomic in the trace.','Inject an overflow followed by a sale. Verify the transient violation is reported even if the ending state is valid.']
    ],
    model(m,build,seed,steps){
      const init=()=>({n:0,undo:false}),a=init(),b=init();
      const legal=s=>[s.n<3,s.n>0,s.undo];
      const apply=(s,x,bug)=>{
        if(!legal(s)[x])return false;
        s.n+=x===0&&bug===1?2:x===1?-1:1;
        s.undo=x===1||(x===2&&bug===2);
        return true;
      };
      const token=s=>s.n+(s.undo?'*':'');
      const rand=window.qaSuite.rng(seed);
      const exec=range(steps).map(()=>{
        const opts=range(3).filter(i=>legal(a)[i]);
        const x=opts[Math.floor(rand()*opts.length)];
        apply(a,x,0);
        const accepted=apply(b,x,build);
        return {action:['Take','Sell','Undo'][x],expected:token(a),got:token(b),
          ok:[accepted,accepted&&token(a)===token(b),b.n>=0&&b.n<=3][m]};
      });
      const first=exec.findIndex(t=>!t.ok);
      return report(first<0?'All selected checks passed':'Failure on step '+(first+1),steps+' commands',
        [note('Legal history','First mismatch',first<0?'None':exec[first].action+' · '+(first+1)),
          note('Last state','Model / build',token(a)+' / '+token(b)),
          check(['Rejected actions','Divergent steps','Overflow steps'][m],0,exec.filter(t=>!t.ok).length)],
        strips('After each action, * marks permission to undo the last sale.',
          ['Actions',exec.map(t=>t.action)],['Model',exec.map(t=>t.expected)],['Game',exec.map(t=>[t.got,t.ok?'ok':'fail'])]));
    }
  });
})();
