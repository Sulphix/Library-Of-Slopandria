// Sequential decisions. The same terminal scores support adversarial and
// random replies. A branch cut always records a bound, not an exact value.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,register,panel,status,green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,floor}=Math;
  const number=z=>+z.toFixed(2);
  function tree(id,[safe,prize,trap,option]){
    const leaves=[[safe,6,7],[prize,trap,9],[2,8,7]];
    const chance=id==='expectimax',pruning=id==='alpha-beta'||id==='move-order';
    const rotation=id==='move-order'?option:0;
    const schedule=[0,1,2].map(n=>(n+rotation)%3);
    const rate=chance?option/100:0;
    const weights=[rate,(1-rate)/2,(1-rate)/2];
    let best=-Infinity,chosen=-1;
    const visits=[],scores=[null,null,null],cuts=[false,false,false];
    for(const a of schedule){
      let current=chance?0:Infinity;
      for(let j=0;j<3;j++){
        const s=leaves[a][j];
        current=chance?current+s*weights[j]:min(s,current);
        const cutoff=pruning&&current<=best&&j<2;
        visits.push({a,j,s,current,best,cutoff});
        if(cutoff){cuts[a]=true;break}
      }
      scores[a]=current;
      if(current>best){best=current;chosen=a}
    }
    return {leaves,chance,weights,visits,scores,cuts,best,chosen};
  }
  function showTree(o,d,u){
    const n=min(d.visits.length,1+floor(u*9)),last=d.visits[n-1];
    const letter=i=>'ABC'[i],settled=n===d.visits.length;
    const value=number(d.best);
    status(o,settled?'Choose '+letter(d.chosen):'Read '+letter(last.a)+(last.j+1),
      n+' / 9 leaves · '+(settled?'value '+value:(d.chance?'partial mean ':'min so far ')+number(last.current)),u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,387);
      const root=V(384,68),seen=d.visits.slice(0,n);
      b.text('Your move',36,46,19,slate);
      b.right(d.chance?'Random reply':'Opponent replies',729,46,19,slate);
      for(let i=0;i<3;i++){
        const p=V(151+233*i,193),rows=seen.filter(r=>r.a===i),tail=rows.at(-1);
        const complete=tail&&(tail.j===2||tail.cutoff),focus=settled?i===d.chosen:i===last.a;
        b.line(root,p,focus?green:'#9cafaa',focus?5:3);
        for(let j=0;j<3;j++){
          const q=V(p.x+(j-1)*71,322),visit=rows.find(r=>r.j===j);
          const cut=tail?.cutoff&&!visit;
          const active=visit===last&&!settled;
          b.line(p,q,cut?red:active?amber:visit?ink:'#a7b9b1',active?5:2,cut?[5,6]:[]);
          b.box(q.x-29,q.y-24,58,48,9,cut?'#ffded5':active?sun:visit?sea:pale);
          b.center(debug||visit?d.leaves[i][j]:'?',q.x,q.y,23,cut?'#90514a':ink);
          if(cut)b.line(V(q.x-22,q.y+17),V(q.x+22,q.y-17),red,3);
          if(debug)b.center(d.chance?(d.weights[j]*100).toFixed(0)+'%':cut?'cut':visit?'#'+(d.visits.indexOf(visit)+1):'·',q.x,368,16,cut?red:slate);
        }
        b.box(p.x-56,p.y-25,112,50,12,focus?green:ink);
        const branch=tail?(tail.cutoff?'≤ ':'')+number(tail.current):'·';
        b.center(letter(i)+'   '+branch,p.x,p.y,21,chalk);
        if(debug){
          b.box(p.x-55,p.y-55,110,24,5,chalk);
          b.center(complete?tail.cutoff?'Bound only':d.chance?'Mean':'Minimum':tail?'Partial':'Unread',p.x,p.y-43,16,slate);
        }
      }
      b.box(root.x-74,39,148,58,13,settled?green:ink);
      b.center(settled?letter(d.chosen)+'   '+value:'MAX',root.x,68,24,chalk);
      const incumbent=settled?'Final choice '+letter(d.chosen):isFinite(last.best)?'Best complete value '+number(last.best):'Reading first option';
      b.strip(incumbent,settled?(9-n)+' skipped':'Read '+n+' of 9');
    });
  }
  register('replies',tree,showTree);
})();

// Take either end of a shared strip. Both players maximize their own
// score difference and take alternate turns until no tiles remain.
(() => {
  'use strict';
  const y=window.guide.yard;
  const {V,clamp,register,panel,status,seeded,green,red,ink,purple,amber,chalk,sea,sun,slate,pale}=y;
  const {min,max,round,floor,log,sqrt}=Math;
  const side=i=>i?'Right':'Left';
  const reward=(a,b)=>a>b?1:a===b?.5:0;
  function deal(seed,n,high=9){
    const random=seeded(seed*58123+721);
    return Array.from({length:n},()=>1+floor(random()*high));
  }
  function evaluate(row,depth,cache=true,estimate=0,limit=Infinity){
    const table=new Map();
    let calls=0,hits=0,leaves=0;
    // The value belongs to the player about to move. The sibling left by
    // either pick belongs to their opponent, so subtract its margin.
    function solve(l,r,d){
      if(calls>=limit)return null;
      calls++;
      if(l>r){leaves++;return {score:0,moves:[]}}
      if(!d){leaves++;return {score:estimate*max(row[l],row[r]),moves:[]}}
      const key=l+'/'+r+'/'+d;
      if(cache&&table.has(key)){hits++;return table.get(key)}
      const left=solve(l+1,r,d-1);
      if(!left)return null;
      const right=l<r?solve(l,r-1,d-1):left;
      if(!right)return null;
      const scores=[row[l]-left.score,row[r]-right.score];
      const pick=+(scores[1]>scores[0]);
      const best={score:scores[pick],scores,moves:[pick,...(pick?right:left).moves]};
      if(cache)table.set(key,best);
      return best;
    }
    const result=solve(0,row.length-1,depth);
    return {result,depth,calls,hits,leaves,size:table.size};
  }
  function ends(id,[seed,n,setting,base]){
    const row=deal(seed,n,id==='negamax'?setting:9);
    const truth=evaluate(row,n).result;
    const iterations=[];
    let pick,spent=0;
    if(id==='iterative'){
      for(let depth=1;depth<=n;depth++){
        const attempt=evaluate(row,depth,false,0,setting-spent);
        spent+=attempt.calls;
        iterations.push(attempt);
        if(!attempt.result)break;
        pick=attempt;
      }
    }else{
      const depth=id==='negamax'?n:min(setting,n);
      const memo=id==='transposition'&&!!base;
      const bias=id==='cutoff'?base:0;
      pick=evaluate(row,depth,memo,bias);
      spent=pick.calls;
    }
    return {row,truth,iterations,spent,...pick};
  }
  // Draw a principal line or simulated game. The strip stays fixed in place
  // so the owner of each removed tile and the remaining interval are clear.
  function strip(b,row,moves,count,at){
    const w=680/row.length,owners=row.map(()=>-1),scores=[0,0];
    let l=0,r=row.length-1,last=-1;
    for(let i=0;i<count;i++){
      last=moves[i]?r--:l++;
      owners[last]=i%2;scores[i%2]+=row[last];
    }
    for(let i=0;i<row.length;i++){
      const x=44+(i+.5)*w,owner=owners[i];
      const color=owner<0?pale:owner===0?green:purple;
      b.box(x-w*.46,at-33,w*.92,66,8,color,i===last?amber:null,4);
      b.center(row[i],x,at,25,owner<0?ink:chalk,740,w*.75);
      if(owner>=0)b.center(owner?'B':'A',x,at+51,17,color);
      else if(i===l||i===r)b.center(i===l?'L':'R',x,at+51,17,slate);
    }
    return {scores,l,r};
  }
  const labels={negamax:'Full game',cutoff:'Depth cutoff',transposition:'Repeat positions',iterative:'Last complete depth'};
  function showEnds(o,d,u){
    const {row,result,truth,depth}=d;
    const n=min(depth,floor(u*(depth+1))),i=result.moves[0];
    const number=s=>+s.toFixed(2);
    status(o,side(i)+' first','Depth '+depth+' · margin '+number(result.score)+' · '+d.spent+' calls',u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,186);
      b.text(labels[o.id],36,46,21);
      const {scores}=strip(b,row,result.moves,n,116);
      b.right('A '+scores[0]+'    B '+scores[1]+'    ·    '+n+' moves',728,46,19,slate);
      b.plate(14,215,359,182);b.plate(386,215,368,182);
      b.text('Starting margin by pick',36,246,18,slate);
      for(let j=0;j<2;j++){
        const cy=294+j*54;
        b.box(33,cy-20,317,40,7,i===j?green:pale);
        b.text(side(j),47,cy,19,i===j?chalk:ink);
        b.right(number(result.scores[j]),335,cy,21,i===j?chalk:ink);
      }
      b.text(o.id==='iterative'?'Completed depths':'Search work',407,246,18,slate);
      if(o.id==='iterative'){
        for(let j=0;j<row.length;j++){
          const attempt=d.iterations[j],w=310/row.length;
          b.box(410+j*w,278,w-4,38,5,!attempt?pale:attempt.result?green:red);
          b.center(j+1,410+(j+.5)*w-2,297,16,attempt?chalk:slate);
        }
        b.text(d.iterations.at(-1).result?'All depths complete':'Partial depth discarded',409,354,18,ink);
      }else{
        const rows=[['Calls',d.calls],['Leaf reads',d.leaves],['Cache hits',d.hits]];
        for(let j=0;j<rows.length;j++){
          b.text(rows[j][0],409,288+j*37,18,ink);b.right(rows[j][1],728,288+j*37,20,ink);
        }
      }
      b.strip('Recommended first pick · '+side(i),debug?'Exact margin '+truth.score:'Lead '+number(result.score));
    });
  }
  register('ends',ends,showEnds);
  function simulate(row,count,seed,flat,c,bias){
    const random=seeded(seed*917+127);
    const node=()=>({n:0,w:0,child:[]});
    const root=node(),history=[];
    for(let turn=0;turn<count;turn++){
      let l=0,r=row.length-1,leaf=root,expanded=false,treeLength=0;
      const moves=[],trail=[root],scores=[0,0];
      while(l<=r){
        const player=moves.length%2;
        let action=0;
        if(!expanded){
          if(flat)action=turn%2;
          else if(l<r){
            const [a,b]=leaf.child;
            if(!a||!b)action=!a&&!b?+(random()<.5):+!b;
            else{
              const score=child=>(player?1-child.w/child.n:child.w/child.n)+c*sqrt(log(leaf.n)/child.n);
              action=+(score(b)>score(a));
            }
          }
          if(!leaf.child[action]){leaf.child[action]=node();expanded=true}
          leaf=leaf.child[action];
          trail.push(leaf);treeLength++;
          if(flat)expanded=true;
        }else if(l<r){
          action=random()<bias&&row[l]!==row[r]?+(row[r]>row[l]):+(random()<.5);
        }
        scores[player]+=action?row[r--]:row[l++];
        moves.push(action);
      }
      const result=reward(...scores);
      for(const path of trail){path.n++;path.w+=result}
      const stats=[0,1].map(i=>({n:root.child[i]?.n||0,w:root.child[i]?.w||0}));
      const mean=j=>stats[j].w/(stats[j].n||1);
      const pick=flat?+(mean(1)>mean(0)):+(stats[1].n>stats[0].n);
      history.push({moves,stats,pick,scores,result,treeLength});
    }
    return history;
  }
  function rollouts(id,[seed,count,param]){
    const row=deal(seed,10);
    const c=id==='uct'?param:1.2;
    const bias=id==='rollout-policy'?param/100:0;
    const randomSeed=id==='flat-mc'?param:17;
    return {row,history:simulate(row,count,randomSeed,id==='flat-mc',c,bias),truth:evaluate(row,row.length).result};
  }
  function showRollouts(o,d,u){
    const n=min(d.history.length,1+floor(u*d.history.length)),a=d.history[n-1];
    const aims=o.id==='flat-mc'?'Higher sample mean':'More visits';
    status(o,side(a.pick)+' pick',n+' simulations · visits '+a.stats[0].n+' / '+a.stats[1].n,u);
    panel(o,(b,debug)=>{
      b.plate(14,14,740,190);
      b.text('Simulated game '+n,37,48,21);
      b.right('A '+a.scores[0]+'    B '+a.scores[1]+'   ·   '+a.treeLength+' tree moves',727,48,19,slate);
      strip(b,d.row,a.moves,d.row.length,115);
      b.plate(14,218,740,179);
      b.text('First move',37,246,18,slate);b.text('Visits',190,246,18,slate);b.right('A win share',570,246,18,slate);
      for(let j=0;j<2;j++){
        const {n:r,w}=a.stats[j],cy=296+j*56;
        b.text(side(j),37,cy,21,ink);b.gauge(178,cy,146,r/n,j?purple:green,18);
        b.right(r,390,cy,21);
        b.right(r?Math.round(w/r*100)+'%':'—',570,cy,21);
        if(j===a.pick)b.center('Pick',671,cy,19,green,740);
      }
      b.strip(aims+' · '+side(a.pick),debug?'Exact lead '+d.truth.scores[a.pick]:a.result===1?'A wins':a.result===0?'B wins':'Draw');
    });
  }
  register('rollouts',rollouts,showRollouts);
  y.game={deal,evaluate,simulate};
})();

(() => {
  'use strict';
  const g=window.guide,{field,choice,study}=g.yard;
  Object.assign(g.sources,{
    mini:['UC Berkeley CS 188 · Minimax and alpha-beta pruning','https://inst.eecs.berkeley.edu/~cs188/textbook/games/minimax.html'],
    chance:['UC Berkeley CS 188 · Expectimax','https://inst.eecs.berkeley.edu/~cs188/textbook/games/expectimax.html'],
    ordering:['Chess Programming Wiki · Move ordering','https://www.chessprogramming.org/Move_Ordering'],
    negative:['Chess Programming Wiki · Negamax','https://www.chessprogramming.org/Negamax'],
    deep:['Dartmouth CS 76 · Depth limits and iterative search','https://www.cs.dartmouth.edu/~devin/cs76/03_chess/chess.html'],
    reuse:['Portland State University · Transposition tables','https://web.cecs.pdx.edu/~bart/cs510games-summer2000/lectures/lecture7.html'],
    mcts:['UC Berkeley CS 188 · Monte Carlo tree search','https://inst.eecs.berkeley.edu/~cs188/textbook/games/monte-carlo.html'],
    uct:['Kocsis & Szepesvári · Bandit based Monte-Carlo planning (PDF)','https://aima.cs.berkeley.edu/~russell/classes/cs294/s11/readings/Kocsis%2BSzepesvari%3A2006.pdf']
  });
  const payouts=[
    field('First reply to A',0,10,4,1,' pts','Choose the leftmost payoff under branch A.'),
    field('First reply to B',1,21,13,1,' pts','The tempting high payoff under B.'),
    field('Second reply to B',-10,10,-4,1,' pts','A punishment that a good adversary can exploit.')
  ];
  const treeHint='Pick A, B or C, then resolve one reply. The scores belong to the first player.';
  study('Opponent replies','replies','mini chance','Who controls the second move?',
    'You choose a branch, then the reply decides your payoff. Minimax uses the smallest payoff beneath each choice when an opponent tries to minimize your score. Expectimax uses a weighted average instead. These examples assume either a perfect adversary or a known random process. The lower labels show the order of reads or the chance of each reply.',
    'At the default scores, A guarantees four while B can lose four. With a 40% chance of the first reply and 30% for each other reply, B averages 6.7. Raise the second payoff under B and look for the minimax decision to change.',[
    ['minimax','Minimax',payouts,
      'A clever opponent can force the worst reply under a tempting move. Choosing the largest of the branch minima gives the best score you can guarantee here.',
      'Read the lowest score under each branch. The top choice should have the largest of those three values.',
      'A player who makes random mistakes may rarely pick the worst reply. This guarantee assumes known, opposing interests.',
      'Plan alternating choices with minimax. Keep terminal scores in one player’s perspective. Expose which reply sets the value of each candidate.',
      'Enumerate all replies on a small tree. Verify the root chooses the maximum branch minimum, including a tie and a hidden large loss.'],
    ['expectimax','Expectimax',[...payouts,field('First reply chance',0,100,40,2,'%','The remaining probability splits equally between the other replies.')],
      'If the next event is random, weight each payoff by its probability. A risky branch can have the highest average even when it has a severe downside.',
      'Compare B’s mean with its lowest payoff. Move the first probability to zero and watch the extreme reward lose its effect.',
      'An incorrect probability model can make bad moves appear attractive. The points must represent meaningful differences in utility.',
      'Use chance nodes for random outcomes. Preserve the same payoffs and legal moves. Show the probability assigned to each successor.',
      'Check that probabilities total one. Reproduce the weighted sum by hand, then set one outcome to certainty and compare the resulting score.']
  ],{hint:treeHint,question:'Should the bot assume a perfect opponent or a random reply?'});
  study('Opponent replies','replies','mini ordering','When is the rest of a branch irrelevant?',
    'Once a completed option guarantees a score, a minimizing reply that drops another option to that score or worse is enough to reject it under first-win ties. The unread replies are crossed out. A result marked ≤ is only an upper bound. The diagram shows one maximizing level and one minimizing level, so the active cutoff is against the root’s lower bound.',
    'Use the same leaf values throughout. Compare full minimax with pruning, then read B first. Opening A first reads six leaves in the initial tree. Starting at B reads nine. Both searches choose A.',[
    ['alpha-beta','Alpha-beta pruning',payouts,
      'Once a reply makes a move no better than an available alternative, checking further replies cannot make that move win. The search can skip the rest.',
      'Find the crossed-out leaves and the ≤ sign. Switch to minimax and compare the final root value.',
      'The skipped values remain unknown. Reusing the branch bound as an exact score can corrupt a later search.',
      'Prune adversarial search with alpha and beta bounds. Preserve the minimax score and tie policy. Count skipped leaves separately from evaluated ones.',
      'Run full search and pruned search on identical trees. Verify equal root values and distinguish exact returns from upper or lower bounds.'],
    ['move-order','Move ordering',[...payouts,choice('Read first',1,['A first','B first','C first'],'Rotate only the order of root branches. Keep replies left to right.')],
      'Finding a strong move early sets a useful bound for later alternatives. Reordering candidates can change how much the bot reads before deciding.',
      'The small numbers show the read order. Compare how often the last reply in a branch gets skipped.',
      'Bad ordering can remove most of the savings. Tied moves can change when the first move with the best score wins.',
      'Try promising candidates first in the existing alpha-beta search. Keep values, depth and legal moves fixed.',
      'Reverse the candidate order and record visited nodes, score and chosen move. A different move must be tied at the root.']
  ],{hint:treeHint});
  const seed=field('Strip layout',1,36,5,1,'','Repeat the same seeded tile values.');
  const size=field('Tiles',6,12,10,1,'','Two players alternately take one end tile.');
  const depth=field('Search depth',1,6,3,1,' moves','Stop after this many individual picks.');
  const stripHint='Take the left or right tile. A plays first. The margin is A’s score minus B’s.';
  study('Looking ahead','ends','negative mini deep','How can the same calculation serve both players?',
    'In this original game players take an end tile and add it to their own score. Negamax values each remaining interval from the next player’s point of view. A move earns the number taken minus the opponent’s best future lead. A depth limit replaces the unknown remainder with a guess, here a fraction of the largest exposed tile. The replay shows the recommended sequence under that estimate.',
    'On layout five with ten tiles, examine the first pick at depth three with a zero estimate. Compare it with the full search using tiles up to nine. Check each reported lead by following the alternating colors.',[
    ['negamax','Negamax',[seed,size,field('Highest tile',3,16,9,1,'','Map the same random draws onto a wider range of values.')],
      'A lead for the opponent is a loss for the current player. Subtracting the opponent’s best future lead lets one recursive rule alternate perspectives.',
      'At the last tile, subtract B’s total from A’s. Compare the difference with the starting margin for the recommended side.',
      'A sign flip assumes opposed payoffs. Shared goals, extra turns and asymmetric objectives need different handling.',
      'Evaluate a two-player zero-sum strip game with negamax. Keep the current player’s perspective explicit and preserve scoring on every pick.',
      'Match the results from a separate maximizing and minimizing implementation. Check the last tile, a tie and the sign after each turn.'],
    ['cutoff','Search horizon',[seed,size,depth,field('End estimate',0,1,0,.1,'×','At the cutoff, credit the next player this share of the larger exposed tile.')],
      'Stopping early saves work but hides later consequences. A tempting pick may leave a stronger reply just beyond the bot’s search horizon.',
      'Compare the predicted first-move margin with Exact margin. Change the estimate while keeping the visible tile strip fixed.',
      'A deeper estimate can still be wrong. The displayed exact solution is a diagnostic computed separately for this small game.',
      'Apply a fixed search depth and evaluate nonterminal leaves from the side to move. Keep terminal scoring exact and expose the cutoff estimate.',
      'Compare predicted margins with solved small positions. Record a case where increasing the horizon changes the recommended first move.']
  ],{hint:stripHint,question:'Why does the bot grab a reward and lose two turns later?'});
  study('Looking ahead','ends','reuse deep mini','Which search work survives the next step?',
    'Taking left then right can leave the same interval as right then left. The cached score here measures the remaining lead, so earlier totals can be omitted. The table stores exact results by interval and remaining depth for one deal. The iterative example searches each depth afresh and retains the latest completed result. Its budget counts calls, including any discarded partial work.',
    'Toggle score reuse at depth six. Confirm the margin while calls fall. In iterative search, move the budget just across a completed depth and inspect the first pick. A red block is an unfinished iteration.',[
    ['transposition','Transposition table',[seed,size,field('Search depth',2,6,6,1,' moves','All visits use the same zero estimate beyond the horizon.'),choice('Remember results',1,['Recompute','Reuse'],'Cache exact remaining margins for this deal only.')],
      'Different move orders can reach an equivalent position. Remembering the remaining result prevents the bot from solving that same subtree again.',
      'Watch Cache hits and Calls when reuse is switched on. The starting margins should stay the same.',
      'An incomplete state key can confuse different turns or histories. A score from a shallow cutoff may be unsuitable for a deeper request.',
      'Memoize exact game values by complete state and remaining depth. Keep the evaluation function and legal moves unchanged.',
      'Compare with uncached search on repeated positions. Verify identical scores, then alter the side to move or rules and check that stale values cannot carry over.'],
    ['iterative','Iterative deepening',[seed,size,field('Node budget',5,12500,125,5,' calls','One call spends one unit, including a cutoff or terminal leaf.')],
      'Searching shallowly first gives the bot a completed decision to fall back on. Each deeper pass replaces it only after every required branch finishes.',
      'Watch green blocks for completed depths. The first move and margin come from the last green block even if a red one follows it.',
      'Repeated passes spend extra work. A call budget is only a simplified stand-in for a frame deadline.',
      'Deepen one move at a time under a work budget. Preserve the decision from the last complete pass when a deeper pass is interrupted.',
      'Interrupt just before and after a completed depth. Match the retained result against independent fixed-depth searches.']
  ],{hint:stripHint});
  const draws=field('Simulations',10,500,100,10,'','Each complete playout spends one simulation.');
  study('Sampling game trees','rollouts','mcts uct','How many games should each opening get?',
    'A simulated finish awards A one for a win, half for a tie and zero for a loss. Flat sampling alternates openings. UCT selects a child using mean reward for the actor to move plus an exploration bonus that grows with the log of parent visits and falls with child visits. Each iteration expands at most one new child, plays to the end and backs up that outcome. Root recommendations use visit counts for UCT. Exact lead comes from a separate exhaustive search and measures points, not win probability.',
    'Use strip five, 100 simulations and a random rollout. Compare the first-move sample counts and win shares. Raise the larger-tile preference to 90%. The bot is now estimating outcomes against a different continuation policy. Test several layouts before drawing conclusions.',[
    ['flat-mc','Flat Monte Carlo play',[seed,draws,field('Playout seed',1,50,17,1,'','Repeat the sequence of random choices after each opening.')],
      'Playing out both first picks many times estimates their success under random continuations. Alternating the openings gives each the same number of trials.',
      'Compare the two win shares and the exact score for the suggested opening. Change the seed without changing the strip.',
      'Random opponents can overlook a forced loss. An average under random play is a poor guarantee against a perfect reply.',
      'Estimate each legal opening with equal numbers of seeded random playouts. Preserve terminal rules and show wins, draws and trial counts.',
      'Reproduce one seed twice. Compare several other seeds and check selected openings against a small solved example.'],
    ['uct','Monte Carlo tree search',[seed,draws,field('Exploration bonus',0,3,1.2,.1,'×','Scale the confidence bonus for lightly sampled children. Each unvisited child gets a trial first.')],
      'Reusing a search tree lets a bot spend more simulations on promising moves while still testing less familiar replies. UCT controls that trade at every explored turn.',
      'Compare the two visit bars. At zero bonus, an unlucky early result can starve a branch after its initial sample.',
      'More visits do not prove a move is best. A small budget can miss a rare decisive reply, especially with a weak rollout policy.',
      'Run UCT selection, expansion, simulation and backup on the game tree. Preserve turn order and score each decision from its actor’s perspective.',
      'Verify root visits equal completed simulations. Check that the opponent seeks its own outcome, then compare recommendations with small solved positions.'],
    ['rollout-policy','Rollout policy',[seed,draws,field('Take larger tile',0,100,90,5,'%','Chance of taking the larger end during simulation. Otherwise choose a random end.')],
      'A rollout policy decides how to finish play beyond the explored tree. Favoring larger tiles changes the outcomes used to judge earlier decisions.',
      'Follow the sampled games in the upper strip. Compare the same seed at zero and 90% larger-tile preference.',
      'A policy that looks strong locally can be predictable or miss sacrifices. Better playout scores do not establish stronger play against real opponents.',
      'Vary only the continuation policy after tree expansion. Preserve the selection rule, starting positions and simulation budget.',
      'Compare sample allocation and chosen moves against solved positions. Repeat across seeds and record where the biased policy creates a blind spot.']
  ],{hint:stripHint,question:'How does an AI choose a move when it cannot search every reply?'});
  g.pairs.push(
    ['minimax','expectimax','Worst reply or average reply?','Compare the largest guaranteed score with the highest average on the identical tree.'],
    ['minimax','alpha-beta','Can we skip a reply?','Match the root value, then count the crossed-out terminals.'],
    ['alpha-beta','move-order','Which move gets read first?','Find the first numbered leaf and compare the final number of leaves read.'],
    ['cutoff','negamax','Does the early pick survive?','Check the first choice after three moves of search against a complete game.'],
    ['flat-mc','uct','Equal or selective sampling?','Compare the visit split after the same number of simulated endings.'],
    ['uct','rollout-policy','Do simulated endings matter?','Compare the first choice and its exact lead with the same strip and budget.']
  );
})();
