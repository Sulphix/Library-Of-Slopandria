// Who acts, who gets the scarce action and when pending work takes effect.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,alphabet,book,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const priority=['BoardGameGeek · The designers on progressive turn order','https://boardgamegeek.com/thread/2280807/updates-to-the-mechanicisms-on-bgg-part-2'];
  const available=r=>r.pool.length;
  function onePick(r,i){
    const who=r.order[r.taken.length],value=r.pool.splice(i,1)[0];
    r.taken.push(value);
    r.total[who]+=value;
    return alphabet(who)+' took '+value;
  }
  board({
    group:'Who picks first',question:'Does the same seat always get the best pick?',start:'snake-draft',
    controls:['Seats/3 5','Rounds/3 6'],defaults:[4,4],
    links:[priority,['Washington University in St. Louis · Serpentine drafts (PDF)','https://www.cs.wustl.edu/~cytron/cake/Reports/PDFs/fdfantasysports.pdf#page=1'],elements],
    heading:'Separate the order of seats from the value of their choices',
    evidence:'Each seat takes one tile per round. You play all the seats. Values descend in single steps across the whole draft. Finish takes the best remaining tile for each seat. For that policy, a reversal gives each seat the same sum of pick positions across two rounds. That equality need not survive a missing round, a larger drop between tiles or different player preferences.',
    experiment:'Finish four rounds with four seats. A snake produces 34 per seat. Switch to fixed order, then rotate the first player instead. Undo, take the second tile once and finish again.',
    rows:[
      ['fixed-turn-order','Fixed turn order','A stable order makes the next picker obvious. The same seat reaches a shrinking supply first every round.','Equal turn counts can hide a persistent difference in pick quality.','Finish the draft and compare A with the last seat.','Give each seat one pick in a fixed sequence. Preserve the supply. Test equal pick counts and report value by seat under the same policy.'],
      ['rotating-start','Rotating first player','Moving the starting token one seat each round distributes the first pick while keeping the direction of play.','A short session can end before every seat gets to start.','Read the first column and compare three rounds with four.','Rotate the opener after each complete round. Preserve seat order around the table. Verify a full cycle and a session that ends one round early.'],
      ['snake-draft','Snake draft','Reversing the direction each round pairs an early pick with a late one. The last seat gets two picks in succession.','Two consecutive choices can form a combination that pick values alone miss. Odd round counts also leave an unpaired pass.','Follow the same letter across the end of one row and the start of the next.','Reverse the seat sequence on alternate draft rounds. Retain the same items and number of picks. Verify consecutive picks at the turn and compare totals after odd and even rounds.','serpentine picks']
    ],
    rules:{
      labels:['Take best','Take second','Finish'],
      init([m,seats,rounds]){
        const count=seats*rounds;
        const order=range(count,i=>{
          const row=Math.floor(i/seats),col=i%seats;
          return m===2&&row%2?seats-col-1:m===1?(row+col)%seats:col;
        });
        return {order,pool:range(count,i=>count-i),total:range(seats,()=>0),taken:[]};
      },
      describe:r=>available(r)?'Seat '+alphabet(r.order[r.taken.length])+' picks from '+r.pool.slice(0,2).join(' or '):'Totals '+r.total.map((n,i)=>alphabet(i)+' '+n).join(', '),
      locked:(r,v,i)=>!available(r)||i===1&&available(r)<2,
      step(r,v,i){
        if(i!==2)return onePick(r,i);
        while(available(r))onePick(r,0);
        return 'Each seat took the best available tile';
      }
    },
    paint(k,r,[m,seats,rounds]){
      const {label,center,word,tile,chip,box,disc,foot,note,ink,teal,gold}=k;
      label('Pick order   ·   read each row left to right',33,80,17,ink,395);
      label('Seat totals',480,80,17,ink);
      tile(32,99,406,252);
      const h=236/rounds,w=350/seats;
      r.order.forEach((seat,i)=>{
        const col=i%seats,row=Math.floor(i/seats);
        const x=75+w*col,y=107+row*h;
        if(!col)center(row+1,55,y+h/2+5,16,stone,29);
        if(i===r.taken.length)box(x-3,y-3,w,h,gold,8);
        const used=i<r.taken.length;
        chip(alphabet(seat)+(used?' '+r.taken[i]:''),x,y,w-6,h-6,used?tone[seat]:faded,used?milk:tone[seat],18);
      });
      const step=240/seats;
      r.total.forEach((v,i)=>{
        const y=114+(i+.5)*step;
        disc(alphabet(i),489,y,19,tone[i]);
        box(519,y-7,112,14,faded,5);
        box(519,y-7,112*v/(seats*rounds*rounds),14,tone[i],5);
        word(v,680,y+7,22,ink,710,'right',42);
      });
      note(available(r)?'Next seat '+alphabet(r.order[r.taken.length])+'     ·     Best remaining  '+r.pool.slice(0,4).join('   '):'All tiles taken     ·     Compare the highest and lowest totals',385);
      foot(r.taken.length+' of '+r.order.length+' picks','Spread   '+(Math.max(...r.total)-Math.min(...r.total)));
    }
  });

  // Operators deliberately do not commute. Resolving a single pending item
  // removes that item, leaving insertion order intact for ties.
  const opNames=add=>['+'+add,'×2','Set 4'];
  const resolution=(mode,list)=>mode===0?list.slice():mode===1?list.slice().reverse():
    list.slice().sort((a,b)=>[1,2,0][a]-[1,2,0][b]);
  const apply=(val,op,add)=>[val+add,2*val,4][op];
  board({
    group:'Pending effects',question:'Why does changing the order of two effects change the result?',selector:'Resolve by',
    controls:['Starting value/1 9','Amount added/1 6'],defaults:[2,3],
    links:[['Python · First in, last in and priority queues','https://docs.python.org/3/library/queue.html'],
      ['Python · Keeping equal priorities in arrival order','https://docs.python.org/3/library/heapq.html#priority-queue-implementation-notes'],elements],
    heading:'Store an effect now and apply it later',
    evidence:'Three commands are waiting. You can append three more over the trial or resolve the next command immediately. The queue runs the oldest first. The stack runs the newest first. Priorities in this example put Set before Add before Double, with arrival order breaking ties. The forecast assumes no further insertions.',
    experiment:'Start at two. Resolve the original Add 3, Double and Set 4. The queue ends at 4, the stack at 11 and priority at 14. Undo the first resolution and compare a late insertion.',
    rows:[
      ['effect-queue','Effect queue','The oldest request runs first, preserving the sequence in which commands arrived.','A response added at the end can arrive too late to change an earlier outcome.','Compare the arrival row with the execution row.','Resolve pending effects in first-in, first-out order. Preserve existing modifiers. Verify a late command waits behind all older commands.','FIFO action programming'],
      ['effect-stack','Response stack','A newer effect resolves above the waiting one. A response can therefore change the state an earlier command will read.','A stream of new responses could defer the oldest command indefinitely without a response limit.','Append Add after Set and inspect which command resolves first.','Resolve pending effects last-in, first-out. Keep the submitted commands and starting state. Check a late response and confirm each effect resolves exactly once.','LIFO resolve in reverse'],
      ['effect-priority','Priority resolution','A declared precedence lets an effect run ahead of earlier requests. Arrival order can still settle ties.','A hidden ordering can make identical-looking inputs feel inconsistent.','Set runs first even if a newer Double is waiting.','Assign explicit priority tiers to waiting effects. Preserve insertion order inside each tier. Replay a mixed sequence including a tie and a late high-priority effect.']
    ],
    rules:{
      labels:['Add','Double','Set 4','Resolve next'],
      init:([,n])=>({val:n,pending:[0,1,2],extra:3,done:[]}),
      describe:(r,[m,,add])=>'Current '+r.val+'. Next '+(resolution(m,r.pending).map(j=>opNames(add)[j]).join(', ')||'none'),
      locked:(r,v,i)=>i===3?!r.pending.length:!r.extra,
      step(r,[m,,add],i){
        if(i<3){r.pending.push(i);r.extra--;return 'Added '+opNames(add)[i]}
        const next=resolution(m,r.pending)[0];
        r.pending.splice(m===1?r.pending.length-1:r.pending.indexOf(next),1);
        r.val=apply(r.val,next,add);r.done.push(next);
        return 'Applied '+opNames(add)[next];
      }
    },
    paint(k,r,[m,start,add]){
      const {label,center,chip,box,foot,teal,ink,note}=k;
      const names=opNames(add),order=resolution(m,r.pending);
      label('Waiting in arrival order',35,85,19,ink);
      k.word('Extra commands  '+r.extra,683,85,16,stone,600,'right');
      let val=r.val;
      for(let j=0;j<6;j++){
        const x=33+j*110;
        const a=r.pending[j],b=order[j];
        chip(a===undefined?'·':names[a],x,103,99,53,a===undefined?faded:tone[a],a===undefined?stone:milk,22);
        chip(b===undefined?'·':names[b],x,226,99,57,b===undefined?faded:tone[b],b===undefined?stone:milk,22);
        if(b!==undefined){
          val=apply(val,b,add);
          center('↓',x+49,309,20,stone);
          center(val,x+49,338,23,ink);
        }
      }
      label('If resolved now      ·      start from '+r.val,34,205,19,ink);
      note(['Oldest first','Newest first','Set before Add before Double'][m],382);
      foot('Current  '+r.val+'   ·   Initial  '+start,'Projected  '+val);
    }
  });

  const wages=([,,top])=>[top,4,2];
  function rate(r,v,j){
    const n=r.sites[j].length;
    return n&&v[0]===0?null:Math.max(0,wages(v)[j]-(v[0]===1?n*2:0));
  }
  function place(r,v,j,who){
    const value=rate(r,v,j);
    r.sites[j].push(who);r.scores[who]+=value;return value;
  }
  function opponent(r,v){
    const payouts=[0,1,2].map(j=>rate(r,v,j)??-1);
    const best=Math.max(...payouts);
    if(best>0)place(r,v,payouts.indexOf(best),1);
  }
  board({
    group:'Action spaces',question:'How can one choice take an option away from someone else?',start:'worker-placement',selector:'Access',
    controls:['Workers each/2 4','A value/5 9'],defaults:[3,7],
    links:[['BoardGameGeek · Worker placement and action blocking','https://boardgamegeek.com/boardgamemechanic/2082'],book],
    heading:'A placed token can change the next player’s options',
    evidence:'The rival leads and always claims the largest positive value, preferring A on ties. You alternate until both sides spend their workers. Passing uses one worker. Exclusive spaces close, crowded spaces lose two points per prior visit down to zero, and shared spaces keep their value. Recall opens the next of three rounds and alternates the leader.',
    experiment:'At A worth seven, the rival opens there. Compare access on your first move. When crowding is enabled, A now pays five. Choose it and check which station the rival then prefers.',
    rows:[
      ['worker-placement','Exclusive worker placement','A token takes the reward and closes that action to everyone for the rest of the round. Choosing early can deny an opponent’s best option.','With too few open spaces a later player can have no useful choice.','A is occupied at the start. Check its disabled button.','Limit each action space to one worker per round. Keep rewards fixed. Verify that both players are locked out of occupied spaces and recall reopens them.','action drafting blocking'],
      ['crowded-actions','Crowding penalty','A second worker may still visit, but the reduced value makes a less attractive empty space competitive.','A tiny reduction leaves a dominant spot. A severe one can resemble a hard block.','Watch the next payout under each row of workers.','Reduce the payout with each prior visit. Preserve the opening value and alternate turns. Test a crossover between spaces and stop payouts at zero.','soft blocking'],
      ['shared-actions','Shared action spaces','A worker spends one of your turns without consuming the action for anyone else.','If the payout never changes, taking the strongest action repeatedly can dominate.','Visit A repeatedly and compare the totals with exclusive access.','Permit repeated use by either seat. Preserve worker counts and base rewards. Check a full round with all workers at one location.']
    ],
    rules:{
      labels:['Place A','Place B','Place C','Pass','Recall'],
      init(v){const r={scores:[0,0],sites:[[],[],[]],round:1,used:0};opponent(r,v);return r},
      describe:(r,v)=>'Scores '+r.scores.join(' to ')+'. '+(r.used===v[1]?(r.round===3?'Trial over':'Recall workers'):
        'Next values '+r.sites.map((s,i)=>alphabet(i)+' '+(rate(r,v,i)??'closed')).join(', ')),
      locked:(r,v,i)=>i===4?r.used!==v[1]||r.round===3:r.used===v[1]||i<3&&rate(r,v,i)===null,
      step(r,v,i){
        if(i===4){
          r.sites=[[],[],[]];r.used=0;r.round++;
          if(r.round%2)opponent(r,v);
          return r.round%2?'Rival opened':'You open';
        }
        const value=i===3?0:place(r,v,i,0);
        r.used++;
        if(!(r.round%2)||r.used<v[1])opponent(r,v);
        return i===3?'Passed':'You gained '+value;
      }
    },
    paint(k,r,v){
      const {label,chip,disc,tile,ink,teal,rust,foot,word,note}=k;
      label('Your teal tokens    ·    Rival in red',32,80,17,ink);
      word('Round '+r.round+' of 3',682,80,18,ink,650,'right');
      r.sites.forEach((players,j)=>{
        const y=96+j*83,value=rate(r,v,j);
        tile(32,y,654,71);
        label(alphabet(j)+'    '+wages(v)[j],49,y+43,21,ink);
        players.forEach((seat,i)=>disc(seat?'R':'Y',146+48*i,y+35,21,tone[seat]));
        chip(value===null?'Closed':'Next  '+value,532,y+13,135,44,value===null?peach:mint,value===null?rust:teal,19);
      });
      note(r.used===v[1]?r.round===3?'Trial over':'Recall to reopen the spaces':'Workers left  '+(v[1]-r.used)+'     ·     Rival takes the best open reward',380);
      foot('You  '+r.scores[0],'Rival  '+r.scores[1]);
    }
  });
})();
