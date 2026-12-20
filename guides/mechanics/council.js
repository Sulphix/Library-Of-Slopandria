// The same proposal, ballot or alliance under different decision rules.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const math='https://math.libretexts.org/Bookshelves/Applied_Mathematics/Math_in_Society_%28Lippman%29/';
  const tally=math+'03%3A_Weighted_Voting/';
  board({
    group:'Splitting a prize',question:'How much power should the second player have over a split?',start:'ultimatum',
    choices:['Unilateral allocation','Ultimatum game','Divide and choose'],
    controls:['Prize/6 12','Initial offer/1 5'],defaults:[10,3],
    links:[['Vernon Smith · Ultimatum and dictator experiments (PDF)','https://www.nobelprize.org/uploads/2017/05/vernon-smith-lecture.pdf#page=37'],
      ['Lippman · Divider and chooser',math+'05%3A_Fair_Division/5.02%3A_Divider-Chooser']],
    heading:'Change the second player’s rights without changing the pot',
    evidence:'In this two-seat exercise the first player adjusts an offer, then commits. Pass the decision to the second player if a reply is allowed. A veto burns the prize. Choosing the other pile instead reverses the shares. All tokens are equally valuable and indivisible here. Actual bargaining behavior requires observation. These rules describe available options.',
    experiment:'Propose three of ten. Commit in each version and test each reply. In the divider version check the smallest amount the first seat can guarantee by splitting evenly and unevenly.',
    rows:[
      ['dictator-game','Unilateral allocation','When a proposer chooses the split outright, the second seat cannot enforce a minimum share.','A receiver who cannot respond may have little reason to stay involved.','Commit an uneven split. There is no reply step.','Give the first player complete control of one allocation. Preserve the pot size. Test both extreme splits and verify the receiver has no hidden veto.','dictator game'],
      ['ultimatum','Ultimatum game','The receiver can reject a proposed division. The proposer now risks losing their own share if the offer fails.','The threat is expensive for both sides. A veto does not ensure a particular split will feel fair.','Commit the offer and choose Reject. Both piles go to zero.','Let the receiver accept or reject a single proposed split. Keep the pot fixed. Verify rejection pays neither side and acceptance transfers exactly the proposed shares.'],
      ['divide-choose','I cut, you choose','One player divides the prize and the other chooses a pile. An even split protects the divider from a poor choice of leftovers.','Indivisible rewards can prevent exact halves. Players may also value the same object differently.','Make an uneven offer, then choose the other pile. Inspect the divider’s minimum.','Separate the right to divide from the right to choose. Preserve all tokens. Verify either pile can be chosen and compare even and odd pot sizes.','divider chooser fair division']
    ],
    rules:{
      labels:['Offer less','Offer more','Commit','Take offer','Reject','Take other'],
      init:([,,offer])=>({offer,closed:false,result:null}),
      locked:(r,[m,pot],i)=>!!r.result||(r.closed?i<3||i===4&&m!==1||i===5&&m!==2:
        i>2||i===0&&!r.offer||i===1&&r.offer===pot),
      describe:(r,[m,p])=>r.result?'Final shares '+r.result.join(' / '):(r.closed?'Receiver chooses':'Adjust then commit')+'. Offer '+r.offer+', remainder '+(p-r.offer),
      step(r,[m,p],i){
        if(i<2){r.offer+=i?1:-1;return ''}
        if(i===2){r.closed=true;if(m!==0)return 'Pass to the receiver'}
        r.result=i===5?[r.offer,p-r.offer]:i===4?[0,0]:[p-r.offer,r.offer];
        return i===4?'Vetoed':'Split locked';
      }
    },
    paint(k,r,[m,p]){
      const {label,center,word,disc,tile,foot,ink,note,teal}=k;
      const a=p-r.offer,b=r.offer;
      label('Proposed split',36,81,18,ink);
      word('Prize  '+p,683,81,18,ink,600,'right');
      range(p,i=>disc(i+1,36+(i+.5)*644/p,135,Math.min(26,289/p),tone[+(i>=a)]));
      label('Remainder   '+a,36,202,19,tone[0]);
      word('Offered   '+b,682,202,19,tone[1],650,'right');
      const choices=[['Assigned',a,b],m===2?['Swap',b,a]:['Veto',0,0]];
      choices.forEach(([text,x,y],i)=>{
        if(i&&!m)return;
        const w=m?316:654,left=33+338*i;
        tile(left,230,w,83);
        center(!i&&m?'Accept':text,left+w/2,258,17,stone);
        center(x+'   /   '+y,left+w/2,297,25,ink);
      });
      note('Proposer first   ·   guaranteed at this split  '+[a,0,Math.min(a,b)][m],367);
      foot(r.result?'Shares   '+r.result.join(' / '):r.closed?'Receiver chooses':'Propose, then commit',['No reply','Veto allowed','Swap allowed'][m]);
    }
  });

  // Three options keep every pairwise contest and transfer inspectable.
  const rankings=['ABC','ACB','BAC','BCA','CAB','CBA'];
  function election([m,a,b],choice){
    const votes=[...Array(a).fill('ABC'),...Array(b).fill('BCA'),'CBA','CBA'];
    if(choice!==null)votes.push(rankings[choice]);
    const cols=['A','B','C'],points=[0,0,0],first=[0,0,0],pair=[];
    votes.forEach(ballot=>{
      first[cols.indexOf(ballot[0])]++;
      for(let j=0;j<3;j++){
        const pos=ballot.indexOf(cols[j]);
        points[j]+=[+(pos===0),2-pos,+(pos<2),+(pos===0),0][m];
      }
    });
    let tie=false,drop=-1;
    if(m===3&&Math.max(...first)*2<=votes.length){
      const last=Math.min(...first);
      if(first.filter(v=>v===last).length>1)tie=true;
      else{
        drop=first.indexOf(last);
        points[drop]=0;
        for(const v of votes)if(v[0]===cols[drop])points[cols.indexOf(v[1])]++;
      }
    }
    for(const [x,y] of [[0,1],[1,2],[2,0]]){
      const n=votes.filter(v=>v.indexOf(cols[x])<v.indexOf(cols[y])).length;
      pair.push(cols[x]+' '+n+'–'+(votes.length-n)+' '+cols[y]);
      if(m===4&&2*n!==votes.length)points[2*n>votes.length?x:y]++;
    }
    const best=Math.max(...points),top=cols.filter((c,i)=>points[i]===best);
    const result=tie?'Elimination tie':m===4&&best!==2?'No majority winner':top.length>1?'Tie   '+top.join(' + '):'Winner   '+top[0];
    return {points,result,first,pair,drop,tie,n:votes.length};
  }
  g.election=election;
  board({
    group:'A vote on the next mission',question:'Can the same squad pick a different mission under another voting rule?',start:'instant-runoff',selector:'Count by',
    controls:['A then B then C/1 7/ voters','B then C then A/1 7/ voters'],defaults:[4,3],
    links:[['OpenStax · Voting methods and ranked ballots','https://openstax.org/books/contemporary-mathematics/pages/11-1-voting-methods'],
      ['Stanford Encyclopedia · Social choice and majority cycles','https://plato.stanford.edu/entries/social-choice/']],
    heading:'An outcome depends on what the rule counts',
    evidence:'Three squads rank the options ABC, BCA and CBA. The third always has two voters. Add or change your single ballot. Approval here means the top two choices are acceptable, an explicit assumption. Borda awards two, one and zero. The runoff stops on an unresolved elimination tie. Pairwise counting requires a candidate who strictly beats both others.',
    experiment:'Before adding a ballot, compare A’s first-place lead with B’s head-to-head results. For a majority cycle set the first bloc to five, the second to three and vote CAB. Read all three pairwise tallies.',
    rows:[
      ['plurality','Plurality vote','Counting only first choices lets the largest faction decide even when most players preferred another option.','Splitting first choices across similar missions can change the winner without changing their relative appeal.','Compare A’s four votes with the nine ballots cast.','Count one first choice per player. Preserve all ballots. Check a winner below half the vote and an exact tie.'],
      ['borda','Borda count','Giving credit to lower ranks can lift a widely acceptable second choice above a polarizing favorite.','Choosing the point spacing is itself a design decision. Players may have an incentive to bury an alternative.','Watch B score on the four ABC ballots as well as the BCA ballots.','Assign two, one and zero points by rank. Retain the same ballots. Verify three points per complete ballot and a tie when totals match.'],
      ['approval-vote','Approval voting','Each acceptable mission receives a vote. Players can support several choices without dividing a single vote between them.','The result depends on how voters set the boundary between acceptable and unacceptable.','In this exercise a ballot adds one to each of its top two.','Allow one approval per acceptable option per voter. Preserve the candidate list. Test multiple approvals, prevent duplicate approvals and expose any assumed cutoff.'],
      ['instant-runoff','Instant runoff','When no option wins a majority, removing the last option can transfer its ballots to those players’ next choices.','A tie for last needs a policy. This example pauses instead of dropping a player’s choice arbitrarily.','Find C’s two first choices moving to B after elimination.','Count first choices, remove the unique last option when needed and transfer each affected ballot. Preserve rankings. Verify all continuing votes and handle an elimination tie visibly.'],
      ['condorcet','Condorcet winner','Comparing missions in pairs finds an option preferred to each rival by a majority, when one exists.','Majorities can cycle. A can beat B, B beat C and C beat A without a single winner.','Inspect the three head-to-head counts below the bars.','Compare each option with every other option on the same rankings. Require a strict majority in each matchup. Test both a clear winner and a cycle with no winner.']
    ],
    rules:{
      labels:rankings.map(s=>'Vote '+s),init:()=>({ballot:null}),
      describe:(r,v)=>{const a=election(v,r.ballot);return a.result+'. A, B and C totals '+a.points.join(', ')},
      step(r,v,i){r.ballot=i;return 'Your vote '+rankings[i]}
    },
    paint(k,r,v){
      const {label,chip,box,word,center,foot,ink,note}=k;
      const [m,a,b]=v,z=election(v,r.ballot);
      ['ABC  ×  '+a,'BCA  ×  '+b,'CBA  ×  2',r.ballot===null?'You  —':'You  '+rankings[r.ballot]].forEach((t,i)=>
        chip(t,33+166*i,67,155,44,i===3?sand:milk,ink,18));
      const cap=[z.n,z.n*2,z.n,z.n,2][m];
      z.points.forEach((value,i)=>{
        const y=136+i*55;
        k.disc(alphabet(i),56,y+14,21,tone[i]);
        box(97,y,459,29,faded,6);
        box(97,y,459*value/cap,29,tone[i],6);
        word(z.drop===i?'Out':value,671,y+23,21,tone[i],710,'right',92);
      });
      note(['First choices','Rank points  ·  2, 1, 0','Top two approvals each',z.tie?'Tied for last, count paused':z.drop>=0?'First totals  '+z.first.join(' / ')+'    ·    removed '+alphabet(z.drop):'First count has a majority','Head-to-head wins  ·  need both'][m],319);
      z.pair.forEach((s,i)=>center(s,135+i*225,373,18,stone,205));
      foot(z.result,z.n+' voters');
    }
  });

  function permutations(xs){
    return xs.length?xs.flatMap(i=>permutations(xs.filter(j=>i!==j)).map(row=>[i,...row])):[[]];
  }
  const orders=permutations([0,1,2,3]);
  function leverage([m,a,b,q],joined){
    const wt=[a,b,2,1],n=sum(wt),quota=[Math.floor(n/2)+1,Math.ceil(2*n/3),n][q];
    const weight=row=>sum(row.map(i=>wt[i]));
    const hit=row=>row.filter(i=>weight(row)>=quota&&weight(row)-wt[i]<quota);
    const pivot=row=>row.find((v,i)=>weight(row.slice(0,i+1))>=quota);
    const swings=[0,0,0,0],steps=[0,0,0,0];
    for(let i=1;i<16;i++)for(const j of hit([0,1,2,3].filter(j=>i&(1<<j))))swings[j]++;
    for(const o of orders)steps[pivot(o)]++;
    const amount=[wt,swings,steps][m];
    return {wt,quota,held:weight(joined),critical:hit(joined),pivotal:pivot(joined),amount,all:sum(amount)};
  }
  g.leverage=leverage;
  board({
    group:'Alliance power',question:'Can a faction hold seats without changing any result?',start:'banzhaf',selector:'Measure',
    controls:['A votes/1 8','B votes/1 7','Quota/Majority,Two thirds,Unanimous'],defaults:[4,3,0],
    links:[['Lippman · Coalitions and critical votes',tally+'3.03%3A_A_Look_at_Power'],
      ['Lippman · Banzhaf power index',tally+'3.04%3A_Calculating_Power-__Banzhaf_Power_Index'],
      ['Lippman · Shapley and Shubik’s power index',tally+'3.05%3A_Calculating_Power-__Shapley-Shubik_Power_Index']],
    heading:'Count occasions on which a player can change the outcome',
    evidence:'C always holds two votes and D one. The bars divide the chosen count by the total. Normalized Banzhaf counts members whose removal changes a winning coalition to a losing one, across all subsets. Shapley and Shubik count the first seat to cross quota in each of 24 orders. Join factions in any order to inspect one example. Veto seats are needed in every winning coalition. Neither index models actual negotiations.',
    experiment:'Set A to four, B to two and keep the majority rule. The quota is five. D can be pivotal even with one vote. Raise A to eight, then inspect what happens to the power of B, C and D.',
    rows:[
      ['weighted-votes','Weighted votes','Giving a faction several votes makes a coalition’s strength the sum of its members’ weights.','The share of votes can be a poor guide to which members can actually change a result.','Build an alliance and compare its weight with the quota.','Assign fixed weights to whole factions. Keep the membership unchanged. Verify exact quota, one short and an attempted duplicate join.'],
      ['banzhaf','Banzhaf power','A member is critical when removing it would turn a win into a loss. Counting those swings shows which factions have leverage across possible coalitions.','This equal treatment of potential coalitions may overstate the role of groups that rarely cooperate.','Add one more member to a winning coalition. Check whether a formerly critical member becomes optional.','Enumerate winning coalitions and test removal of each member. Preserve weights and quota. Normalize critical counts and verify a faction with no swings receives zero.'],
      ['shapley-shubik','Shapley–Shubik power','The pivotal faction is the one whose entry first reaches the quota. Counting that event across every order measures the power of joining at the right moment.','Actual entry orders can be heavily constrained. Giving all orders equal weight is a modeling assumption.','Join A then B. Start over and join B then A. Compare who crosses the line.','Enumerate all faction orders. Keep the quota fixed. Count exactly one first crossing per order and verify the shares sum to one.']
    ],
    rules:{
      labels:range(4,i=>'Join '+alphabet(i)),init:()=>({joined:[]}),
      locked:(r,v,i)=>r.joined.includes(i),
      describe:(r,v)=>{
        const s=leverage(v,r.joined);
        return 'Alliance '+s.held+' of '+s.quota+'. Counts for A to D '+s.amount.join(', ')+' out of '+s.all;
      },
      step(r,v,i){r.joined.push(i);return alphabet(i)+' joined'}
    },
    paint(k,r,v){
      const {label,word,box,disc,foot,note,ink}=k,s=leverage(v,r.joined);
      label('Votes',36,83,17,stone);
      label(['Share of votes','Share of critical cases','Share of pivotal entries'][v[0]],174,83,17,stone);
      word('Count',675,83,17,stone,600,'right');
      s.wt.forEach((weight,i)=>{
        const y=109+i*54;
        disc(alphabet(i),57,y+14,20,tone[i]);
        label(weight,107,y+21,21,ink);
        box(174,y,378,29,faded,5);
        box(174,y,378*s.amount[i]/s.all,29,tone[i],5);
        word(s.amount[i]+' / '+s.all,674,y+22,19,ink,650,'right',110);
      });
      const names=ids=>ids.map(alphabet).join(' → ')||'none';
      note('Join order   '+names(r.joined)+'    ·    Critical   '+names(s.critical),350);
      const required=[0,1,2,3].filter(i=>sum(s.wt)-s.wt[i]<s.quota);
      const pivot=s.pivotal===undefined?'—':alphabet(s.pivotal);
      note('Quota  '+s.quota+'   ·   Veto seats  '+(required.map(alphabet).join(', ')||'none')+'   ·   First crossing  '+pivot,383);
      foot('Joined weight  '+s.held+'   ·   Quota  '+s.quota,s.held>=s.quota?'Passes':'Still short');
    }
  });
})();
