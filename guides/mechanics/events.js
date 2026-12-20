// Short competitions where a reader can change one score and replay all
// later decisions without inventing a ranking for players who remain tied.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,random,shuffle,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const tieRules=['FIDE Handbook · Examples of tie-break calculations (PDF)','https://handbook.fide.com/files/handbook/C02Standards.pdf#page=24'];
  const percent=p=>(p*100).toFixed(1)+'%';
  function ended([m,target],a,b){
    const high=Math.max(a,b);
    return high>=target&&(!m||Math.abs(a-b)>=2||m===2&&high>=target+2);
  }
  function winChance(v,a,b,cache=new Map()){
    const [mode,target,pc]=v,p=pc/100,q=1-p;
    if(ended(v,a,b))return Number(a>b);
    // Unbounded deuces are a repeating two-point state. A split returns to
    // the same odds. Collapse that loop before walking the finite states.
    if(mode===1&&Math.min(a,b)>=target-1){
      const tied=p*p/(p*p+q*q);
      return a===b?tied:a>b?p+q*tied:p*tied;
    }
    const key=a+','+b;
    if(!cache.has(key))cache.set(key,p*winChance(v,a+1,b,cache)+q*winChance(v,a,b+1,cache));
    return cache.get(key);
  }
  g.matchChance=winChance;
  board({
    group:'Winning margins',question:'Why does a close match run past the target score?',start:'win-by-two',selector:'Finish',
    controls:['Target/3 8','A wins a point/15 85 5/%'],defaults:[4,60],
    links:[['US Open · Deciding points and two-point margins','https://www.usopen.org/en_US/news/articles/2018-06-13/50_moments_that_mattered_the_tiebreak_makes_its_grand_slam_debut.html'],
      ['Badminton World Federation · Example of a capped finish (PDF)','https://system.bwfbadminton.com/documents/folder_1_81/Statutes/CHAPTER-4---RULES-OF-THE-GAME/SECTION%204.1-%20Laws%20of%20Badminton.pdf#page=5'],
      ['Yale · A repeating deuce calculation (PDF)','https://www.stat.yale.edu/~yw562/teaching/241/lec10.pdf#page=12']],
    heading:'The target is only one part of the end condition',
    evidence:'Award points yourself or run the next ten from a fixed stream. The percentage predicts A’s chance if future points were independent with the stated odds. At a tie in win-by-two overtime, a split pair returns to the same odds. Divide the chance of two A wins by the chance of either side winning both. The capped version here ends at two above the target.',
    experiment:'At target four, alternate A and B to reach 3–3. Add A. Compare which version has ended. Keep alternating to 5–5 and score again. Test the odds at 50% per point.',
    rows:[
      ['first-to-score','First to target','The first seat to reach the target wins. A tie one short creates a single deciding point.','A small edge on the last point can settle the match despite a nearly identical performance.','From three each, a single point ends a race to four.','End the match at the first qualifying score. Keep the point stream fixed. Verify the last possible tie and reject any point after the finish.'],
      ['win-by-two','Win by two','A player at the target must also lead by two. A one-point lead gives the opponent another chance to draw level.','Alternating points can extend the game without a finite limit.','Reach three each at target four. Compare one A point with two consecutive A points.','Require a target plus a two-point margin. Keep scoring unchanged. Test a tie near the target, repeated splits and a two-point break.'],
      ['overtime-cap','Capped overtime','A hard ceiling ends the match even if the lead is only one point. Earlier finishes still need the wider margin.','The final point at the cap restores the sudden ending the margin rule was intended to avoid.','At target four and five each, compare the next point with uncapped overtime.','Keep the target and two-point lead rule. End at a stated ceiling as well. Test both a normal finish below the cap and a one-point victory at the cap.']
    ],
    rules:{
      labels:['Point A','Point B','Run ten'],init:()=>({score:[0,0],history:[],next:random(42)}),
      locked:(r,v)=>ended(v,...r.score),
      describe:(r,v)=>r.score.join(' to ')+'. '+(ended(v,...r.score)?'Finished':'A match chance '+percent(winChance(v,...r.score))),
      step(r,v,i){
        const amount=i===2?10:1;
        for(let j=0;j<amount&&!ended(v,...r.score);j++){
          const roll=r.next(),seat=i===2?Number(roll>=v[2]/100):i;
          r.score[seat]++;r.history.push(seat);
        }
        return ended(v,...r.score)?(r.score[0]>r.score[1]?'A':'B')+' won':'';
      }
    },
    paint(k,r,v){
      const {label,word,center,box,tile,chip,note,foot,ink,gold,teal}=k;
      const [m,target]=v,p=winChance(v,...r.score);
      r.score.forEach((value,i)=>{
        const x=34+339*i;
        tile(x,72,312,124,milk);
        k.disc(alphabet(i),x+54,134,30,tone[i]);
        center(value,x+201,155,60,tone[i],167);
      });
      const last=r.history.slice(-12);
      label('Recent points',35,244,17,ink);
      last.forEach((j,i)=>chip(alphabet(j),174+43*i,218,40,38,tone[j],milk,17));
      if(!last.length)label('No points yet',180,244,17,stone);
      label('A wins the match   '+percent(p),35,297,18,ink);
      word('Target   '+target,683,297,18,ink,610,'right');
      box(35,312,647,24,tone[1],5);
      box(35,312,647*p,24,tone[0],5);
      note(['First to target','Need two clear   ·   no ceiling','Need two clear or reach '+(target+2)][m],374);
      foot(ended(v,...r.score)?'Match complete':'Still playing','Point chance  '+v[2]+'%');
    }
  });

  // Four unseeded entrants. The schedule decides who meets next. Every
  // result is logged as a side so the exact button history stays portable.
  function pairing(r,m){
    const [a,b,c,d]=r.open,played=r.played;
    const i=played.length;
    if(!i)return [a,b];
    if(i===1)return [c,d];
    const win=j=>played[j].won,lose=j=>played[j].lost;
    if(m===0)return i===2?[win(0),win(1)]:null;
    if(m===1){
      if(i===2)return [win(0),win(1)];
      if(i===3)return [lose(0),lose(1)];
      if(i===4)return [lose(2),win(3)];
      if(i===5||i===6&&win(5)===win(4))return [win(2),win(4)];
      return null;
    }
    if(m===2)return [[a,c],[b,d],[a,d],[b,c]][i-2]||null;
    return i===2?[win(0),win(1)]:i===3?[lose(0),lose(1)]:null;
  }
  function decide(r,v,i){
    const [left,right]=pairing(r,v[0]);
    const side=i===2?Number(r.draws[r.played.length]<v[2]):i;
    const won=side?right:left,lost=side?left:right;
    r.wins[won]++;r.losses[lost]++;
    r.played.push({left,right,won,lost});
  }
  function projected(r,v){
    const copy={...r,played:r.played.slice(),wins:r.wins.slice(),losses:r.losses.slice()};
    while(pairing(copy,v[0]))decide(copy,v,2);
    return copy;
  }
  const finalists=(r,m)=>m<2?[r.played.at(-1).won]:range(4).filter(i=>Math.max(...r.wins)===r.wins[i]);
  g.bracket={pairing,projected,finalists};
  board({
    group:'Tournament structure',question:'How can I give players another match after a loss?',start:'double-elimination',selector:'Format',
    controls:['Opening draw/1 99','Auto picks right/0 100 5/%'],defaults:[11,35],
    links:[['Challonge · Tournament format guide','https://kb.challonge.com/en/article/learn-about-challonge-competition-formats-1f8j1cf/'],
      ['FIDE · Basic Swiss pairing principles','https://handbook.fide.com/chapter/C0401202507']],
    heading:'Separate the pairing rule from the result of a match',
    evidence:'Four entrants start in two pairs. Choose each winner or finish with a fixed sequence of side preferences. The pale forecast uses those preferences. In the double bracket an undefeated finalist must lose twice. Round robin and the two-round Swiss illustration rank by wins, sharing ties. The latter isolates score grouping and avoids repeat opponents. It omits federation-specific rules.',
    experiment:'Take the left side in the opening two matches. Compare which opponents play next and who can still win. In double elimination let the right side win the first final to force a reset.',
    rows:[
      ['single-elimination','Single elimination','Every loss removes one contender. Three matches are enough to leave one winner from four entrants.','An unlucky draw or one upset can eliminate a strong player immediately.','After two losses by different entrants, only the winners remain on the schedule.','Advance only the winner of each pairing. Keep the field and initial draw. Verify one loss per eliminated entrant and exactly one fewer matches than entrants.'],
      ['double-elimination','Double elimination','A player’s first loss moves them into a second path. The next loss removes them.','A second final is necessary here when the undefeated player first loses in the final, making the schedule variable.','Watch the lower path meet the upper finalist. Choose right in match six.','Eliminate on the second loss. Retain the opening pairs. Verify an undefeated finish, a bracket reset and two losses for everyone except the champion.'],
      ['round-robin','Round robin','Every entrant meets every other entrant once. An early loss leaves more chances to establish a record.','The number of fixtures grows quickly with the field, and equal records need a tie policy.','Read all six pairings and check each entrant plays three times.','Schedule each unordered pairing once. Preserve all entrants through the event. Verify the fixture count, equal appearances and shared first places.'],
      ['swiss-pairing','Swiss pairing','A fixed number of rounds keeps everyone involved. Pairing by current score brings similar records together.','Small fields can run out of fresh opponents. Larger events need explicit pair constraints and tie rules.','After the opening two games compare the next pairing with round robin.','Schedule a fixed number of rounds, preferring similar scores without repeats. Keep entrants active. Verify everyone plays each round and check the recorded pairings.']
    ],
    rules:{
      labels:['Left wins','Right wins','Finish'],
      init:([,seed])=>{
        const draw=random(318);
        return {open:shuffle([0,1,2,3],random(seed)),played:[],wins:[0,0,0,0],losses:[0,0,0,0],draws:range(7,()=>draw()*100)};
      },
      describe:(r,[m])=>{const p=pairing(r,m);return p?'Next, left '+alphabet(p[0])+' versus right '+alphabet(p[1]):'Winner '+finalists(r,m).map(alphabet).join(', ')},
      locked:(r,[m])=>!pairing(r,m),
      step(r,v,i){
        do{decide(r,v,i)}while(i===2&&pairing(r,v[0]));
        return r.played.length+' matches decided';
      }
    },
    paint(k,r,v){
      const {label,word,disc,box,chip,center,note,foot,ink,gold}=k,m=v[0];
      const plan=projected(r,v),n=r.played.length,up=pairing(r,m),w=650/plan.played.length;
      label('Left  /  right     ·     Gold is next',35,83,17,ink);
      word('Pale = forecast',683,83,17,stone,600,'right');
      plan.played.forEach(({left,right,won},j)=>{
        const x=35+w*j;
        if(j===n)box(x-3,98,w,133,gold,8);
        box(x,101,w-6,127,j<n?milk:faded,6);
        center(j+1,x+w/2-3,126,16,stone);
        center(alphabet(left)+' / '+alphabet(right),x+w/2-3,155,20,ink,w-13);
        chip(alphabet(won),x+8,170,w-22,48,j<n?tone[won]:milk,j<n?milk:tone[won],22);
      });
      label('Actual wins and losses',35,268,16,stone);
      range(4,i=>{
        const x=34+i*167;
        disc(alphabet(i),x+26,307,22,tone[i]);
        label(r.wins[i]+' – '+r.losses[i],x+65,314,21,ink);
      });
      note(['One loss ends a run','Two losses end a run','Everyone meets everyone','Two rounds   ·   pair by score'][m],374);
      foot(up?'Next  '+alphabet(up[0])+' against '+alphabet(up[1]):'Winner  '+finalists(r,m).map(alphabet).join(' + '),'Played  '+n);
    }
  });

  const fixtures=[[0,1],[2,3],[4,5],[0,2],[1,4],[3,5],[0,3],[1,5],[2,4]];
  function standings(results,m){
    const stats=range(6,i=>({i,points:0,wins:0,bh:0,sb:0}));
    fixtures.forEach(([a,b],j)=>{
      const x=results[j];
      stats[a].points+=1-x;stats[b].points+=x;
      stats[a].wins+=+(x===0);stats[b].wins+=+(x===1);
    });
    fixtures.forEach(([a,b],j)=>{
      const x=results[j];
      stats[a].bh+=stats[b].points;stats[b].bh+=stats[a].points;
      stats[a].sb+=stats[b].points*(1-x);stats[b].sb+=stats[a].points*x;
    });
    stats.forEach(s=>s.extra=[s.wins,s.bh,s.sb][m]);
    stats.sort((a,b)=>b.points-a.points||b.extra-a.extra||a.i-b.i);
    const top=stats.filter(s=>s.points===stats[0].points&&s.extra===stats[0].extra);
    return {stats,top:top.map(s=>alphabet(s.i)).join(' + ')};
  }
  g.standings=standings;
  board({
    group:'Breaking a tie',question:'How do I reward a player who faced stronger opponents?',start:'buchholz',selector:'Tie-break',
    controls:['Results seed/1 99','Draw chance/0 100 5/%'],defaults:[3,30],
    links:[tieRules,['Chess.com · Comparing opponent scores and wins','https://www.chess.com/article/view/chesscom-event-rulebook']],
    heading:'Use the extra column only for players level on match points',
    evidence:'A six-player fixture gives each seat three games. Wins pay one, draws half. Set the highlighted result or move to the next fixture. The second ranking column counts wins, all opponents’ final scores, or the defeated opponents’ scores plus half the drawn ones. If those still tie, the players share first. All games are played, with no byes.',
    experiment:'At seed three and 30% draws the three methods put B, A with B, or A first. Set draws to 100%. Everyone shares first. Change one result and inspect which other tie-breaks move.',
    rows:[
      ['wins-tiebreak','Most wins tie-break','When scores tie, counting outright wins rewards a decisive record over a series of draws.','Winning against a weaker opponent contributes just as much as upsetting the leader.','Compare a player with one win and two losses against one with two draws and one loss.','Use wins only to order players level on points. Keep the fixture. Verify points dominate win count and unresolved ties stay shared.'],
      ['buchholz','Buchholz score','Adding every opponent’s final score measures the strength of the schedule a player actually faced.','A player’s rank can move because of other matches after that player finishes.','Edit one result and follow the totals of both participants’ other opponents.','Sum all opponents’ final points in a fully played event. Preserve scores and pairings. Verify results against hand totals and flag any unplayed fixture for an explicit policy.'],
      ['sonneborn-berger','Sonneborn–Berger score','Beating a strong opponent adds its whole score, drawing adds half and losing adds nothing.','Two equally tough schedules can produce different totals depending on which games were won.','Compare the same fixture with Buchholz. Watch a loss drop out of the secondary total.','Weight each opponent’s final score by the result against them. Preserve the points ranking. Verify a win, draw and loss contribute full, half and zero.']
    ],
    rules:{
      labels:['Left wins','Draw','Right wins','Skip fixture'],
      init:([,seed,pc])=>{
        const draw=random(Math.imul(48271,seed));
        return {at:0,results:fixtures.map(()=>{const a=draw()*100;return a<pc ? .5 : Number(a>=(100+pc)/2)})};
      },
      describe:(r,[m])=>'Leading '+standings(r.results,m).top+'. Next fixture '+fixtures[r.at].map(alphabet).join(' against '),
      step(r,v,i){
        if(i<3)r.results[r.at]=i/2;
        r.at=(r.at+1)%fixtures.length;
        return i<3?'Result recorded':'Moved to next game';
      }
    },
    paint(k,r,[m]){
      const {label,word,disc,box,center,foot,gold,ink}=k,s=standings(r.results,m);
      label('Fixture',34,79,17,ink);label('Result',197,79,17,ink);
      label('Seat',342,79,17,ink);label('Points',441,79,17,ink);label(['Wins','Buchholz','S–B'][m],573,79,17,ink);
      fixtures.forEach(([a,b],i)=>{
        const y=95+33*i;
        box(31,y,238,29,i===r.at?gold:milk,4);
        label(alphabet(a)+'   /   '+alphabet(b),44,y+21,16,ink);
        word(r.results[i]===.5?'Draw':alphabet(r.results[i]?b:a)+' wins',257,y+21,16,ink,620,'right');
      });
      s.stats.forEach((a,i)=>{
        const y=96+i*49,first=s.top.includes(alphabet(a.i));
        box(319,y,367,43,first?mint:milk,5);
        disc(alphabet(a.i),360,y+21,17,tone[a.i]);
        center(a.points,477,y+29,20,ink);center(a.extra,612,y+29,20,ink);
      });
      foot('First  '+s.top,'Edit game  '+(r.at+1));
    }
  });
})();
