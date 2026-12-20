// Individual decisions and visibly different group outcomes. These toy
// payoffs illustrate incentive structures. They do not predict behavior.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const publicGoods=['Collabra · A guide to the public goods game and related experiments','https://online.ucpress.edu/collabra/article/7/1/19004/116331/Economic-Games-An-Introduction-and-Guide-for'];
  const action=['Cooperate','Defect'];
  const initial=()=>({mine:[],rival:[],scores:[0,0]});
  function reply(m,r){
    if(!r.mine.length)return 0;
    const a=r.mine.at(-1),b=r.rival.at(-1);
    if(m===0)return a;
    if(m===1)return +(a===1&&r.mine.at(-2)===1);
    if(m===2)return +r.mine.includes(1);
    return a?1-b:b; // Under this payoff table a rival switches after 0 or 1.
  }
  function round(r,[m,n,flip],intended){
    const who=reply(m,r),move=r.mine.length+1===flip?1-intended:intended;
    const p=g.payoffs(0,1)[move][who];
    r.mine.push(move);r.rival.push(who);
    r.scores=r.scores.map((n,i)=>n+p[i]);
    return action[move]+' against '+action[who]+' paid '+p.join(' / ');
  }
  board({
    group:'Repeated encounters',question:'Can one bad move ruin cooperation for the rest of the match?',start:'grim-trigger',selector:'Rival',
    controls:['Rounds/6 12','Reverse your choice on turn/0 5//Use zero for a mistake-free trial.'],defaults:[9,3],
    links:[['Axelrod · Repeated game strategies','https://axelrod.readthedocs.io/en/stable/reference/strategy_index.html'],
      ['Stanford Encyclopedia · Repeated prisoner’s dilemma','https://plato.stanford.edu/entries/prisoner-dilemma/']],
    heading:'Give the other seat a memory',
    evidence:'Both cooperate for three each. Both defect for one each. A lone defector takes five and the other takes zero. The rival starts by cooperating and cannot see your current choice. The gold turn flips your chosen action once before scoring. Pale letters forecast the rest if you always choose to cooperate. The strategies are fixed scripts, with no inference about human intentions.',
    experiment:'Finish by cooperating, with a single reversal on turn three. Check the rival response on turns four and five. Set reversal to zero, then try two consecutive defections followed by cooperation.',
    rows:[
      ['tit-for-tat','Tit for tat','Copying your previous move makes the response to a single defection last one round if you immediately cooperate again.','Two players who both copy the other can keep echoing a mistake.','After one D, check for one D on the lower row one turn later.','Have a rival cooperate first and copy the opponent’s preceding action. Preserve simultaneous choices. Check the one-turn lag and recovery after a single error.'],
      ['tit-for-two','Tit for two tats','Waiting for two consecutive defections gives an isolated mistake a chance to pass without retaliation.','Alternating bad and good moves can repeatedly avoid the response.','Test D, C, D with the reversal off. Then try D, D, C.','Trigger retaliation only after two consecutive defections. Hold the payoff table fixed. Check that the first defection and two separated ones are insufficient.'],
      ['grim-trigger','Grim trigger','One defection changes the rival to permanent noncooperation. Future consequences can outweigh a short-term gain.','The same permanent response can lock in the effect of an accidental input.','Follow the lower row after the gold turn. Does it ever recover?','Switch the rival permanently after the first observed defection. Preserve simultaneous scoring. Verify no premature switch and reset memory only between matches.'],
      ['win-stay','Win-stay, lose-shift','Repeating a move after a good result and changing it after a bad one lets the rival escape a round of mutual defection.','This strategy can keep exploiting a cooperative player when defection continues paying well.','After mutual D, check for a switch to C. A lone rival D instead earns five and repeats.','Repeat a move after earning three or five and switch after earning zero or one. Keep the four payoffs fixed. Test each previous outcome individually.']
    ],
    choices:['Tit for tat','Tit for two tats','Grim trigger','Win-stay lose-shift'],
    rules:{
      labels:[...action,'Finish cooperating'],init:initial,
      locked:(r,v)=>r.mine.length===v[1],
      describe:(r,v)=>'Scores '+r.scores.join(' to ')+(r.mine.length===v[1]?'. Match over':'. Rival about to '+action[reply(v[0],r)].toLowerCase()),
      step(r,v,i){
        if(i!==2)return round(r,v,i);
        while(r.mine.length<v[1])round(r,v,0);
        return 'Finished choosing cooperation';
      }
    },
    paint(k,r,v){
      const {word,chip,box,center,label,note,foot,ink,gold}=k,[,n,flip]=v;
      const sim={mine:r.mine.slice(),rival:r.rival.slice(),scores:r.scores.slice()};
      while(sim.mine.length<n)round(sim,v,0);
      label('C   Cooperate',34,79,18,tone[0]);label('D   Defect',233,79,18,tone[1]);
      word('Pale = forecast',683,79,17,stone,600,'right');
      const w=568/n;
      for(let j=0;j<n;j++){
        const x=117+w*j;
        if(j+1===flip)box(x-3,104,w,176,gold,7);
        center(j+1,x+(w-6)/2,129,16,ink);
        [sim.mine,sim.rival].forEach((list,i)=>{
          const a=list[j],future=j>=r.mine.length;
          chip(a?'D':'C',x,142+i*68,w-6,64,future?(a?peach:mint):tone[a],future?tone[a]:milk,19);
        });
      }
      label('You',34,181,18,ink);label('Rival',34,249,18,ink);
      note('Mutual C   3 each     ·     Mutual D   1 each     ·     Lone D   5 to 0',322);
      note('If you choose C from here   '+sim.scores.join(' / '),371);
      foot('Actual   '+r.scores.join(' / '),'Played  '+r.mine.length+' of '+n);
    }
  });

  // One stage game is repeated for the workbench. Contributions are fixed
  // before the test seat chooses. Use a fresh three-token endowment each round.
  function contribution([m,b,c],a){
    const paid=[a,b,c],pool=sum(paid);
    const returned=m===2&&pool<5;
    const gain=m===0?pool/2:m===3?2*Math.min(...paid):pool>=5?4:0;
    const net=paid.map(cost=>gain-(returned?0:cost));
    return {gain,net,pool,returned,total:sum(net)};
  }
  g.contribution=contribution;
  board({
    group:'Funding a shared goal',question:'Why would someone hold back when the team needs more effort?',start:'public-good',selector:'Group payoff',
    controls:['B contributes/0 3','C contributes/0 3'],defaults:[2,1],
    links:[publicGoods,['Journal of Public Economics · Threshold public goods and refunds','https://www.sciencedirect.com/science/article/pii/S0047272798000498'],
      ['Costly effort in a weakest-link coordination game','https://link.springer.com/article/10.1007/s40881-022-00125-z']],
    heading:'Compare the personal gain with the gain for all three players',
    evidence:'Give each seat three tokens per trial. Entries show changes from that starting balance. A linear pool returns half the pooled amount to each seat. The threshold versions pay four each if five were contributed. One refunds a failed attempt. The weakest-link rule pays everyone twice the smallest contribution. In each model the cost is what each person gives, except when refunded.',
    experiment:'Keep B at two and C at one. Compare giving one with giving two. In the threshold model you become pivotal. Now change C to zero and inspect whether extra effort can raise the weakest link.',
    rows:[
      ['public-good','Linear public good','Each donated token creates one and a half tokens for the team, but returns only half to the donor. Keeping a token can pay more personally.','The one-round payoff leaves out repeated interactions, trust and any intrinsic value players place on helping.','Move down the rows. Your net falls while the group total rises.','Create a shared pool with a multiplier above one but below the group size. Keep starting balances equal. Verify the private cost and group gain of one additional contribution.','free rider dilemma'],
      ['provision-point','Provision point','Crossing a funding threshold unlocks a reward for everyone. One additional token can matter far more than the previous one.','When the threshold looks unreachable, contributions can feel wasted.','Find the first row with a shared return of four.','Make shared benefits conditional on reaching a stated total. Keep contributions spent on a miss. Test one short, exact and one over with equal starting balances.','threshold public good'],
      ['refund-guarantee','Refund on failure','Returning contributions on a miss removes the direct cost of an unsuccessful attempt.','A free attempt can conceal opportunity costs such as waiting for other players.','Compare the rows below five with the version that keeps every contribution.','Return each player’s own pledge if the group falls short. Keep the threshold and funded payoff fixed. Verify conservation on a failed round and no refund on success.'],
      ['weakest-link','Weakest-link cooperation','The lowest effort sets the group benefit. Helping the least prepared seat can matter more than raising the strongest one.','Spending above the minimum costs the contributor without improving the result in this model.','When C gives one, look for the flat shared return after you match one.','Base the group benefit on minimum effort. Preserve individual contribution costs. Verify that raising a nonminimum contribution alone cannot raise team output.']
    ],
    rules:{
      labels:range(4,i=>'Give '+i),init:()=>({score:[0,0,0],picked:-1}),
      describe:(r,v)=>'Possible personal net changes '+range(4,i=>signed(contribution(v,i).net[0])).join(', ')+'. Cumulative '+r.score.join(' / '),
      step(r,v,i){
        r.picked=i;const p=contribution(v,i);
        r.score=r.score.map((n,j)=>n+p.net[j]);
        return (p.returned?'Refunded. ':'')+'Team change '+signed(p.total);
      }
    },
    paint(k,r,v){
      const {label,center,box,chip,note,foot,ink,teal,rust,gold}=k;
      const cols=[78,179,311,458,607];
      ['Give','Pool','Each gets','Your net','Team net'].forEach((t,i)=>center(t,cols[i],87,17,stone));
      range(4,i=>{
        const p=contribution(v,i),y=105+i*55;
        box(32,y,656,49,r.picked===i?sand:milk,7,r.picked===i?gold:null,2);
        [i,p.pool,p.returned?'Refund':p.gain,signed(p.net[0]),signed(p.total)].forEach((value,j)=>
          center(value,cols[j],y+32,20,j<3?ink:Number(value)<0?rust:teal));
      });
      note(['Each gets half the pool','Need 5   ·   failed pledges spent','Need 5   ·   failed pledges returned','Each gets twice the lowest effort'][v[0]],363);
      foot('Your total  '+signed(r.score[0]),'Team  '+signed(sum(r.score)));
    }
  });

  const threshold=(m,n)=>[1,Math.floor(n/2)+1,n][m];
  board({
    group:'Volunteers',question:'How much help must the team promise before a task succeeds?',selector:'Required effort',
    controls:['Team size/3 7','Cost to help/1 4'],defaults:[5,2],
    links:[['An experimental examination of the volunteer’s dilemma','https://www.sciencedirect.com/science/article/pii/S0899825617300027'],
      ['Neural computations and group decision thresholds','https://pmc.ncbi.nlm.nih.gov/articles/PMC6872737/']],
    heading:'Find who can still make a difference',
    evidence:'Play each seat in sequence. Everyone gets five if the required number help. Each volunteer pays the chosen cost even on failure. Here all previous choices are visible. This makes it possible to reason about a pivotal decision. Laboratory studies can use hidden simultaneous choices, which give participants different information.',
    experiment:'On a five-person team, register three volunteers and two passes. Compare the minimum support required, who pays and what changes when the third volunteer passes instead.',
    rows:[
      ['volunteer-dilemma','Volunteer’s dilemma','One volunteer pays a cost to benefit everyone. Once one person has acted, everyone else can benefit without paying.','Everyone waiting for someone else to step up leaves the whole team without a reward.','Choose Help in the first seat. Watch what another volunteer would change.','Require a single costly volunteer to unlock a shared benefit. Hold team size fixed. Verify failure with none and identical gross benefit with one or several helpers.'],
      ['majority-threshold','Strict majority threshold','More than half of all seats must help. Near the cutoff, a single decision can reverse the outcome.','When enough seats pass, the remaining volunteers cannot complete the task by themselves.','Set an even team size. Exactly half helping still falls short.','Require more than half of all players to commit. Keep per-player benefit fixed. Check odd and even groups and show when success becomes unreachable.'],
      ['unanimous-effort','Unanimous effort','Every participant has to work. One refusal prevents the shared result.','A disconnected or reluctant player can block an otherwise ready team.','Pass once and look at the remaining support needed.','Require one contribution from every active seat. Preserve contribution cost. Verify all participating succeeds and each individual omission prevents success.']
    ],
    rules:{
      labels:['Help','Pass'],init:()=>({help:0,picks:[]}),locked:(r,v)=>r.n===v[1],
      describe:(r,[m,n,c])=>r.help+' helpers, need '+threshold(m,n)+'. '+(n-r.n)+' seats left. Total cost '+r.help*c,
      step(r,[m,n],i){
        r.picks.push(i);if(!i)r.help++;
        return r.n!==n?'Seat '+alphabet(r.n-1)+(i?' passed':' helped'):r.help>=threshold(m,n)?'Team succeeds':'Team misses';
      }
    },
    paint(k,r,[m,n,c]){
      const {center,disc,box,word,label,foot,note,ink,teal,rust}=k;
      const need=threshold(m,n),win=r.help>=need,alive=r.help+n-r.n>=need;
      label('Players committed    '+r.help+' of '+need+' needed',37,83,19,ink);
      word('Cost  '+c+' each',681,83,18,stone,620,'right');
      const w=640/n;
      range(n,j=>{
        const x=40+w*(j+.5);
        const pick=r.picks[j];
        center(alphabet(j),x,133,18,ink);
        disc(pick===undefined?'?':pick?'–':'✓',x,183,31,pick===undefined?faded:pick?rust:teal,pick===undefined?stone:milk);
        center(pick===undefined?'':pick?'Pass':'−'+c,x,245,17,ink);
      });
      range(n,i=>box(40+w*i,278,w-4,21,i<r.help?teal:faded,4));
      box(36+w*need,265,4,50,ink);
      note(win?'Benefit secured   ·   +5 each':alive?'Need '+(need-r.help)+' of '+(n-r.n)+' remaining seats':'Too few seats left to succeed',365);
      foot('Cost so far  '+r.help*c,r.n===n?'Net team  '+signed((win?5*n:0)-r.help*c):'Next seat  '+alphabet(r.n));
    }
  });
})();
