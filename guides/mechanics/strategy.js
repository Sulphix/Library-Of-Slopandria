// Finite games. Distinguish winning play, one-step responses and objectives.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,random,book,tone,milk,mint,peach,faded,sand,stone}=g.table;
  function takeaway(m,count,cap){
    // State 0 belongs to the player about to move. They win iff the
    // previous player loses on emptying the tray.
    const wins=[!!m],moves=[[]];
    for(let n=1;n<=count;n++){
      const options=range(Math.min(n,cap),i=>i+1).filter(t=>!wins[n-t]);
      moves.push(options);
      wins.push(options.length>0);
    }
    return {wins,moves};
  }
  g.takeaway=takeaway;
  function verdict(r,[mode,count,cap]){
    if(!r.left)return alphabet((r.n-1+mode)%2)+' wins the game';
    const moves=takeaway(mode,count,cap).moves[r.left];
    return 'Turn '+alphabet(r.n%2)+'   ·   '+(moves.length?'Take '+moves.join(' or ')+' to force a win':'No forced win');
  }
  board({
    group:'Take-away strategy',question:'How does losing on the last piece change the winning moves?',selector:'Last piece',start:'misere',
    controls:['Starting pieces/4 18','Take up to/2 4'],defaults:[12,3],
    links:[['M. R. Allen · Normal and misère conventions','https://math.colgate.edu/~integers/hg4/hg4.pdf#page=1'],
      ['NRICH · Taking one or two counters','https://nrich.maths.org/content/99/06/game/RS%20NIM.pdf#page=1']],
    heading:'Solve from the last move back to the opening',
    evidence:'Two seats alternate. Each takes at least one piece, up to the cap. A zero tray is a loss for the next seat in normal play and a win in misère. Build the strip upward from zero. A count is winning if any legal move sends the rival to a losing count. This solves our single tray exactly, assuming both seats choose perfectly.',
    experiment:'Set 12 pieces and a cap of 3. In normal play let A take one and B take three. Repeat. Now flip the terminal rule. Find the first move that leaves B stuck even with perfect replies.',
    rows:[
      ['normal-play','Normal play','Taking the last piece wins. With a cap of three, leaving four lets you answer any legal reply by clearing the tray.','The pattern of multiples changes if some amounts are forbidden or several trays are in play.','Find the red counts and see how many pieces separate them.','Make a finite take-away contest where taking the last piece wins. Keep the move cap visible. Verify every marked winning move leaves a losing count for the next seat.','subtraction game backward induction'],
      ['misere','Misère play','Taking the last piece loses. Leaving a single piece is now decisive, shifting the earlier traps back through the game.','In games with several interacting piles, shifting every normal-play trap by one is unreliable.','Leave one piece and force the next player to collect it.','Reverse the terminal condition in the same take-away game. Preserve every legal move. Verify that one is losing and counts two through cap plus one are winning.','misere last move loses']
    ],
    rules:{
      labels:range(4,i=>'Take '+(i+1)),
      init:([,n])=>({left:n}),
      locked:(r,[,,cap],i)=>i>=Math.min(cap,r.left),
      describe:(r,v)=>r.left+' left. '+verdict(r,v)+'. Losing counts for the seat to move are '+takeaway(...v).wins.flatMap((w,i)=>w?[]:i).join(', ')+'.',
      step(r,v,i){r.left-=i+1;return alphabet((r.n-1)%2)+' took '+(i+1)}
    },
    paint(k,r,v){
      const {center,box,oval,line,chip,ink,teal,rust,foot}=k;
      const [m,n,cap]=v,solution=takeaway(...v);
      center(r.left+' left   ·   Last piece '+(m?'loses':'wins'),360,82,21);
      box(31,103,658,70,sand,26);
      const at=i=>360+(i-(n-1)/2)*Math.min(49,616/n);
      range(n,i=>{
        const x=at(i),t=i<r.left;
        oval(x,139,15,16,t?teal:'#d7ceb9');
        if(t)oval(x,137,10,10,null,'#91c3af',2);
      });
      center('Outcome for the next player at each count',360,211,17,stone);
      const pos=i=>360+(i-n/2)*Math.min(55,641/(n+1));
      solution.wins.forEach((w,i)=>{
        const x=pos(i);
        if(i===r.left)box(x-17,232,34,51,ink,8);
        chip(i,x-14,236,28,43,w?teal:rust,milk,16);
        if(solution.moves[r.left].includes(r.left-i)){
          line([[x-6,295],[x,288],[x+6,295]],ink,2.4);
          center('−'+(r.left-i),x,315,16);
        }
      });
      center('Winning',209,363,18,teal);
      center('Losing',356,363,18,rust);
      center('■  Current',503,363,18,ink);
      foot(verdict(r,v),'Allowed   1 to '+cap);
    }
  });

  // One matrix can have several Pareto-efficient cells, including unequal ones.
  function profiles([mode,fallback,tempt]){
    const scores=[[4,4],[0,2],[2,3],[tempt,0],[fallback,fallback],[1,3]];
    return scores.map(([a,b],i)=>{
      const row=a>=scores[(i+3)%6][0];
      const col=scores.every((p,j)=>Math.floor(i/3)!==Math.floor(j/3)||b>=p[1]);
      const efficient=!scores.some(([x,y])=>x>=a&&y>=b&&(x>a||y>b));
      const total=scores.every(p=>sum(p)<=a+b);
      return {a,b,row,col,efficient,total,mark:[row||col,row&&col,efficient,total][mode]};
    });
  }
  g.profiles=profiles;
  const names=i=>(i<3?'Top':'Base')+' '+alphabet(i%3);
  const hits=(m,{row,col,a,b,mark})=>[
    row&&col?'Both best':row?'Row best':col?'Column best':'Neither best',
    mark?'Stable':'Can improve',
    mark?'Efficient':'Dominated pair',
    'Sum '+(a+b)+(mark?' · highest':'')
  ][m];
  board({
    group:'Strategic outcomes',question:'Does a stable choice also give players the best result?',start:'pure-nash',selector:'Highlight',
    controls:['Fallback for both/1 5','Temptation/4 9'],defaults:[3,5],
    links:[['Steven Tadelis · Best responses, Nash and Pareto tests','https://assets.press.princeton.edu/chapters/s5-10001.pdf#page=8'],
      ['Stanford Encyclopedia · Beliefs and equilibrium','https://plato.stanford.edu/entries/epistemic-game/']],
    heading:'Test one player moving alone, then allow both to switch',
    evidence:'Select a row and a column. Each pair shows row points first. To check a best response, hold the opposing choice still. To compare outcomes for both players, scan all six cells. Tied best responses count. This exercise examines pure outcomes only and assumes the two scores are comparable when adding them.',
    experiment:'Begin at Top A with fallback 3 and temptation 5. Move only the row player, then only the column player. Can either improve at Base B? Return to Top A. Which change would benefit both? Raise temptation to 9 and check who receives the highest combined score.',
    rows:[
      ['best-response','Best response','Hold the rival’s move fixed. A best response gives your highest available score against that move. Several actions can tie.','A rival can change their choice. An attractive reply in one column can be poor in another.','Compare the first numbers vertically and the second numbers horizontally.','Annotate each player’s best responses in a two-player payoff table. Preserve the scores. Verify every tie and recompute after changing one cell.'],
      ['pure-nash','Pure Nash equilibrium','When both moves are best responses to each other, neither player can earn more by changing alone.','Coordinating a switch may help both players. Some games have no equilibrium in pure actions.','At Base B try switching one side at a time.','Identify stable pairs of deterministic actions in the same payoff table. Keep ties eligible. Verify there is no profitable unilateral move from any marked pair.','nash equilibrium pure strategy'],
      ['pareto','Pareto efficiency','An outcome is efficient among the displayed pairs when no other cell helps someone without hurting anyone else.','Even a highly unequal split can pass this test. Allowing lotteries between cells can change the efficient set.','Compare the paid temptation with the equal split at Top A.','Highlight Pareto-efficient pure outcomes. Keep player scores separate. Test strict improvement for one with no loss to the other, as well as duplicate outcomes.','pareto optimality'],
      ['joint-welfare','Maximum total payoff','Adding comparable scores identifies the largest total available, even when one side takes most of it.','A high total neither ensures fairness nor gives either player an incentive to stay. Scores with different units need an explicit conversion.','Raise temptation from 7 to 9 and compare how the total is split.','Mark the outcomes with highest combined points. Keep individual scores visible. Verify all tied maxima and show who receives each share.','utilitarian social welfare']
    ],
    rules:{
      labels:['Top row','Base row','Column A','Column B','Column C'],
      init:()=>({pos:0}),
      describe:(r,v)=>profiles(v).map((p,i)=>(i===r.pos?'Selected ':'')+names(i)+' '+p.a+'/'+p.b+' '+hits(v[0],p)).join('. '),
      step(r,v,i){r.pos=i<2?3*i+r.pos%3:3*Math.floor(r.pos/3)+i-2;return names(r.pos)}
    },
    paint(k,r,v){
      const {center,box,ink,teal,rust,foot}=k;
      center('Row score first    /    Column score second',360,76,18,stone);
      const cells=profiles(v);
      range(3,j=>center(alphabet(j),208+190*j,116,20));
      ['Top','Base'].forEach((a,i)=>center(a,66,182+i*109,20));
      cells.forEach((p,i)=>{
        const x=118+(i%3)*190,y=128+Math.floor(i/3)*109;
        box(x,y,180,98,p.mark?mint:milk,10,i===r.pos?ink:'#ced4c6',i===r.pos?4:1);
        center(p.a,x+52,y+45,29,teal);
        center('/',x+90,y+45,20,stone);
        center(p.b,x+128,y+45,29,rust);
        center(hits(v[0],p),x+90,y+80,16,p.mark?teal:stone,170);
      });
      const p=cells[r.pos];
      center(['Green means at least one side is playing a best response','Green means neither player could gain from switching alone','Green means no other pair improves one score without hurting the other','Green means the two scores give the greatest sum'][v[0]],360,378,17,ink,665);
      foot(names(r.pos)+'   ·   '+hits(v[0],p),'Highlighted   '+cells.filter(q=>q.mark).length+' of 6');
    }
  });

  function edge(m,a,b){
    if(m===2)return Math.sign(b-a)*3;
    return a===b?0:((b-a+3)%3===1?1:-1)*(m===0?3:1);
  }
  const rival=(r,[,,policy])=>[0,r.n%3,r.previous??0,r.previous==null?0:(r.previous+2)%3][policy];
  const outcome=x=>x>0?'Win':x<0?'Loss':'Draw';
  g.edge=edge;
  board({
    group:'Matchup rules',question:'Could a skilled player overcome a bad matchup?',selector:'Advantage',
    controls:['Your skill edge/-2 2','Rival/Always A,Rotate ABC,Mirror last,Counter last'],defaults:[1,1],
    links:[['Game Developer · Rock, paper, scissors design in strategy games','https://www.gamedeveloper.com/design/rock-paper-scissors-design-in-strategy-games'],
      ['Game Developer · Hard and soft counters','https://www.gamedeveloper.com/design/in-defense-of-hard-counters-in-real-time-strategy-games'],book],
    heading:'Separate the shape of the matchup table from the size of each advantage',
    evidence:'In both cycles A beats B, B beats C and C beats A at equal skill. The ladder instead ranks A above B above C. Add the skill edge to the table entry to get the margin. A positive margin wins. The rival follows a visible practice script. Counter last uses the cycle response to your last pick even under the ladder.',
    experiment:'With skill edge zero compare C against A under both cycles and the ladder. Move the skill edge to +2. Does B now beat A? Try Counter last and repeat one action for three turns.',
    rows:[
      ['hard-counter','Hard counters','A strong matchup advantage can exceed the full range of other bonuses. Each pick still loses to another pick in the cycle.','An unavoidable pairing can settle the outcome before either player gets a chance to adapt.','Choose B against A and raise the skill edge to its maximum.','Build a three-way counter cycle. Keep the skill range fixed. Verify even the highest skill edge cannot reverse a losing matchup and equal picks still resolve by skill.','intransitive rock paper scissors'],
      ['soft-counter','Soft counters','The same cycle can give a smaller advantage. A sufficiently large execution bonus can reverse the matchup.','If the bonus usually overwhelms the matchup, selecting a counter rarely matters.','Against A try B at edge zero, one and two.','Reduce the advantage in a cyclic matchup table while preserving its direction. Test when an edge ties and then reverses an unfavorable pairing.'],
      ['transitive-ladder','Transitive ranking','If A beats B and B beats C, letting A beat C closes the chain into a ranking with a strongest option.','With equal access, costs and skill, there is little reason to choose the weaker options.','Compare the corners for A against C and C against A.','Rank three otherwise identical choices by strength. Keep matchup margins fixed. Verify that the top option wins against every lower rank at equal skill.','transitive balance']
    ],
    rules:{
      labels:['Pick A','Pick B','Pick C'],
      init:()=>({record:[0,0,0]}),
      describe:(r,v)=>'Rival next '+alphabet(rival(r,v))+'. '+range(3,i=>alphabet(i)+' '+outcome(edge(v[0],i,rival(r,v))+v[1])).join(', ')+'. Wins, draws, losses '+r.record.join(', '),
      step(r,v,a){
        const b=rival({...r,n:r.n-1},v),d=edge(v[0],a,b)+v[1];
        r.record[1-Math.sign(d)]++;r.previous=a;
        return alphabet(a)+' vs '+alphabet(b)+' · '+outcome(d)+' '+signed(d);
      }
    },
    paint(k,r,v){
      const {center,box,chip,ink,teal,rust,foot}=k;
      const [m,skill,policy]=v,b=rival(r,v);
      center('Matchup before skill',211,85,19);
      center('Next rival   '+alphabet(b),535,85,19);
      box(100+85*b,103,81,257,sand,11);
      range(3,j=>{
        center(alphabet(j),141+85*j,133,18,j===b?ink:stone);
        center('You '+alphabet(j),64,188+75*j,17);
        range(3,i=>{
          const m0=edge(m,j,i);
          chip(signed(m0),106+85*i,150+75*j,70,57,m0>0?teal:m0<0?rust:milk,m0?milk:ink,21);
        });
        const d=edge(m,j,b)+skill;
        chip(alphabet(j)+'     '+signed(d)+'     '+outcome(d),406,150+75*j,258,57,d>0?mint:d<0?peach:milk,ink,20);
      });
      center('After skill '+signed(skill),535,133,18,stone);
      center('Rival script   ·   '+['Always A','Rotate A B C','Mirror last','Counter last'][policy],360,386,17,stone);
      foot(r.n?'Previous pick   '+alphabet(r.previous):'Choose A, B or C','W '+r.record[0]+'    D '+r.record[1]+'    L '+r.record[2]);
    }
  });

  // A match scores +jackpot on AA or +1 on BB, a mismatch costs one.
  // Against A the mean is p(jackpot+1)−1. Against B it is 1−2p.
  function mix(p,q,jackpot){
    const a=p*(jackpot+1)-1,b=1-2*p,optimal=2/(jackpot+3);
    const value=1-2*optimal,security=Math.min(a,b);
    return {a,b,mean:q*a+(1-q)*b,optimal,value,security,loss:Math.max(0,value-security)};
  }
  g.mix=mix;
  const fixed=x=>Math.abs(x)<.005?'0.00':x.toFixed(2);
  const target=(mode,t)=>[t.mean,t.security,t.loss][mode];
  const measure=['Expected points','Worst reply','Loss to best reply'];
  board({
    group:'Mixing strategies',question:'How often should I switch moves to avoid being predictable?',start:'minimax-mix',selector:'Inspect',
    controls:['You play A/0 100/ %','Rival plays A/0 100/ %','Reward for AA/1 6'],defaults:[50,70,2],
    links:[['Steven Tadelis · Mixed strategies and best responses','https://assets.press.princeton.edu/chapters/s6-10001.pdf#page=10'],
      ['Johanson and colleagues · Exploitability of a strategy','https://www.cs.cmu.edu/~kwaugh/publications/johanson11.pdf#page=2']],
    heading:'One rival follows a frequency. Another chooses the most punishing reply',
    evidence:'Each player secretly picks A or B. You earn the adjustable reward for AA, one point for BB and lose one for a mismatch. The rival takes the opposite score. The graph varies your probability of A. The best reply knows that probability but cannot see your next draw. Samples use repeatable draws against the rival slider only. The analytic value may fall between slider steps.',
    experiment:'Set AA to 2. At 40% A, either rival choice pays you 0.20 points on average. Slide the rival all the way from 0% to 100%. Change your own A rate to 80% and repeat. Compare draws with the expected score, then check the cost of a perfect counter.',
    rows:[
      ['mixed-return','Mixed-strategy payoff','Assign a probability to each move. With independent choices, the average score is a weighted sum of the four possible results.','A short sample can miss the expected score. An opponent who reads the next draw can beat the independent model.','Change the rival frequency and compare the dark curve with the two pure replies.','Plot expected points for a two-action random strategy against a specified rival mix. Preserve the payoff table and sample stream. Verify all four pure endpoints and compare a long run with the formula.','expected utility mixed strategy'],
      ['minimax-mix','Minimax mixing','For each mix, look at its worse average against the two possible replies. Here the highest such floor occurs where the reply lines cross.','This protects the average in this two-player zero-sum game. A known, inflexible opponent may allow a more profitable choice.','Move your mix toward the dashed line. Change the reward to shift the crossing.','Find the mixed strategy with the largest guaranteed expected payoff. Keep simultaneous hidden choices. Verify the two reply values coincide at the interior solution and both neighboring mixtures have a lower floor.','mixed nash equilibrium maximin strategy'],
      ['exploitability','Strategy exploitability','Measure how much a best-responding opponent can gain above their equilibrium value when they know your strategy. The gap vanishes at the protected mix.','A positive gap describes a possible loss against perfect counterplay. A particular opponent may never take advantage.','Compare the height above zero at each pure action with the bottom of the V.','Report single-player exploitability for a two-player zero-sum model. Keep the game value fixed when changing only frequencies. Verify zero gap at equilibrium and a positive gap against each pure move.']
    ],
    rules:{
      labels:['Draw once','Draw 20','Draw 200'],
      init:()=>({next:random(7531),samples:0,total:0}),
      describe:(r,[m,p,q,k])=>{
        const t=mix(p/100,q/100,k);
        return 'Mean '+fixed(t.mean)+', floor '+fixed(t.security)+', exploitability '+fixed(t.loss)+'. Protected A frequency '+(100*t.optimal).toFixed(2)+'%. '+r.samples+' draws'+(r.samples?' averaging '+fixed(r.total/r.samples):'');
      },
      step(r,[m,p,q,k],i){
        const n=[1,20,200][i];
        for(let j=0;j<n;j++){
          const a=r.next()<p/100,b=r.next()<q/100;
          r.last=(a?'A':'B')+(b?'A':'B');
          r.delta=a===b?(a?k:1):-1;
          r.total+=r.delta;
        }
        r.samples+=n;
        return 'Last draw '+r.last+' · '+signed(r.delta);
      }
    },
    paint(k,r,[m,p,q,reward]){
      const {center,box,line,oval,ink,teal,rust,foot}=k;
      const at=x=>mix(x,q/100,reward),now=at(p/100);
      const lo=m===2?0:-1,hi=m===2?2:reward;
      const left=79,right=652,X=x=>left+(right-left)*x,Y=v=>306-177*(v-lo)/(hi-lo);
      center('AA +'+reward+'    BB +1    Different −1',193,77,18);
      center('Rival A rate   '+q+'%',536,77,18);
      box(left-13,112,right-left+26,208,milk,12);
      Array.from(new Set([lo,0,hi])).forEach(v=>{
        line([[left,Y(v)],[right,Y(v)]],v===0?'#99a79e':faded,1.5);
        center(signed(v),44,Y(v)+6,16,stone);
      });
      const knot=now.optimal;
      if(m<2){
        line([[left,Y(-1)],[right,Y(reward)]],teal,3);
        line([[left,Y(1)],[right,Y(-1)]],rust,3);
      }
      k.c.setLineDash([6,5]);
      line([[X(knot),105],[X(knot),325]],tone[2],2);
      k.c.setLineDash([]);
      line([0,knot,1].map(x=>[X(x),Y(target(m,at(x)))]),ink,5);
      const score=target(m,now);
      line([[X(p/100),Y(score)],[X(p/100),318]],ink,1.5);
      oval(X(p/100),Y(score),8,8,ink,milk,2);
      center('B only',left,343,16,stone);
      center('You play A    '+p+'%',360,343,19);
      center('A only',right,343,16,stone);
      if(m===2)center('Gap to protected value   '+fixed(now.value),170,381,16,ink,280);
      else {
        center('vs A  '+fixed(now.a),98,381,16,teal);
        center('vs B  '+fixed(now.b),237,381,16,rust);
      }
      center('Protected A rate   '+(100*knot).toFixed(2)+'%',506,381,17,tone[2]);
      foot(measure[m]+'   '+fixed(score),r.samples?'Mean '+fixed(r.total/r.samples)+'   ·   n '+r.samples:'Draw to sample');
    }
  });
})();
