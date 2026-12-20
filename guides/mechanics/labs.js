// Rules are pure functions of settings and the sequence of player choices.
// Both sides of a comparison consume the same attempts, even if an action is locked.
(() => {
  const g=window.guide;
  const games=g.games={};
  function drawNumber(seed,n){
    // Repeatable teaching rolls. One sample per risky choice, independent of banking.
    let z=(seed+Math.imul(n+1,0x9e3779b9))|0;
    z=Math.imul(z^z>>>16,0x21f0aaad);z=Math.imul(z^z>>>15,0x735a2d97);
    return 1+Math.floor(((z^z>>>15)>>>0)/4294967296*100);
  }
  g.replay=(game,v,actions)=>{
    const state={n:0,blocked:0,message:'',...game.init(v)};
    for(const action of actions){
      if(game.locked?.(state,v,action)){
        state.blocked++;state.message='Action unavailable under these rules';continue;
      }
      state.n++;
      state.message=game.step(state,v,action)||'';
    }
    return state;
  };
  g.play=st=>{
    let actions=[],other=null,buttons=[],undo,again,gridUI=null;
    const msg=document.createElement('output');
    msg.setAttribute('role','status');
    function sync(){
      const game=games[st.item.group];
      const r=st.run=g.replay(game,st.values,actions);
      // A playable board may have state the reader must know before choosing.
      // Keep that state available to keyboard and screen-reader users too.
      const situation=game.describe?.(r,st.values)||'';
      if(situation)st.canvas.setAttribute('aria-description',situation);
      else st.canvas.removeAttribute('aria-description');
      if(!st.before){
        buttons.forEach((b,i)=>b.disabled=!!game.locked?.(r,st.values,i));
        gridUI?.update();
        undo.disabled=!actions.length;
        const paired=g.baseline();
        const match=paired?.item.group===st.item.group;
        if(other)other.receive({group:st.item.group,actions});
        const actionCount=actions.length+' '+(actions.length===1?'choice':'choices');
        msg.textContent=[r.message,situation,actionCount,r.blocked?r.blocked+' blocked':'',
          paired?(match?'Same inputs on both sides':'Different game · Before at start'):''].filter(Boolean).join(' · ');
      }
      st.redraw();
    }
    function reset(){actions=[];sync()}
    // Each square has one stable action index even when the visible pieces
    // change. Inspecting a cell with the arrow keys is not a recorded move.
    function gridControls(game,button){
      const {x,y,size,cols,rows,verb}=game.grid,c=st.canvas;
      const picker=document.createElement('select'),cursor=document.createElement('output');
      picker.setAttribute('aria-label','Board cell');
      picker.style.cssText='max-width:100%;width:auto';
      game.labels.forEach((name,i)=>picker.add(new Option(name,i)));
      st.tools.append(picker);
      const commit=button(verb,playCell);
      cursor.setAttribute('role','status');
      st.tools.append(cursor);
      c.tabIndex=0;
      c.style.cursor='pointer';
      c.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight Enter Space');
      c.title='Click a cell, or move with the arrow keys and press Enter.';
      function playCell(){
        const i=picker.selectedIndex;
        if(!game.locked?.(st.run,st.values,i)){actions.push(i);sync()}
        else update();
      }
      function update(){
        const i=picker.selectedIndex,locked=!!game.locked?.(st.run,st.values,i);
        commit.disabled=locked;
        const what=game.cell(st.run,st.values,i);
        picker.options[i].selected=true;
        cursor.textContent=game.labels[i]+' · '+what+(locked?' · unavailable':'');
        st.cursor=[picker,commit,c].includes(document.activeElement)?i:-1;
        st.redraw();
      }
      picker.onchange=update;
      c.onfocus=picker.onfocus=commit.onfocus=update;
      c.onblur=picker.onblur=commit.onblur=update;
      c.onclick=e=>{
        const rect=c.getBoundingClientRect();
        const col=Math.floor(((e.clientX-rect.left)*720/rect.width-x)/size);
        const row=Math.floor(((e.clientY-rect.top)*460/rect.height-y)/size);
        if(col>=0&&col<cols&&row>=0&&row<rows){
          picker.selectedIndex=row*cols+col;
          playCell();
        }
      };
      c.onkeydown=e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        if(e.key===' '||e.key==='Enter'){
          e.preventDefault();if(!e.repeat)playCell();return;
        }
        const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(!move)return;
        e.preventDefault();
        const i=picker.selectedIndex,column=i%cols+move[0],row=Math.floor(i/cols)+move[1];
        if(column>=0&&column<cols&&row>=0&&row<rows)picker.selectedIndex=row*cols+column;
        update();
      };
      return {update,dispose(){
        c.onclick=c.onkeydown=c.onfocus=c.onblur=null;c.style.cursor='';
        c.removeAttribute('tabindex');c.removeAttribute('aria-keyshortcuts');c.removeAttribute('title');
        st.cursor=-1;
      }};
    }
    function build(){
      const game=games[st.item.group];
      st.tools.replaceChildren();
      function button(title,action){
        const b=document.createElement('button');b.textContent=title;
        b.onclick=action;st.tools.append(b);return b;
      }
      gridUI?.dispose();gridUI=null;
      buttons=[];
      if(game.grid)gridUI=gridControls(game,button);
      else buttons=game.labels.map((name,i)=>button(name,()=>{actions.push(i);sync()}));
      undo=button('Undo',()=>{actions.pop();sync()});
      again=button('Start over',reset);
      st.tools.append(msg);
    }
    return {
      update(changed){
        if(changed){
          actions=[];other=null;
          if(!st.before)build();
        }
        sync();
      },
      reset,
      dispose(){gridUI?.dispose()},
      comparison(open,peer){other=open?peer:null;sync()},
      receive(trace){actions=trace.group===st.item.group?trace.actions.slice():[];sync()},
      saveView(){if(actions.length<=1000)return {game:st.item.group,actions}},
      restoreView(view,here){
        const game=games[st.item.group];
        if(here&&view?.game===st.item.group&&Array.isArray(view.actions)&&view.actions.length<=1000&&
          view.actions.every(i=>Number.isInteger(i)&&i>=0&&i<game.labels.length)){
          actions=view.actions.slice();sync();
        }
      },
      promptSettings(){
        if(!actions.length)return '';
        const game=games[st.item.group];
        return 'Replay '+(actions.length>100?'the first 100 choices':'these choices')+' in order. '+actions.slice(0,100).map(i=>game.labels[i]).join(' → ')+'.';
      }
    };
  };
  games['Core loops']={
    labels:['Collect','Build'],init:()=>({stock:0,built:0}),
    locked:(r,[,cost,,limit],i)=>r.built>=limit||i===1&&r.stock<cost,
    step(r,[yieldSize,cost,upgrade,limit],i){
      if(!i){r.stock+=yieldSize+r.built*upgrade;return 'Collected '+(yieldSize+r.built*upgrade)}
      r.stock-=cost;r.built++;
      return r.built===limit?'Build goal reached':'Structure complete';
    }
  };
  games['Emergent rules']={
    labels:['Advance','Ignite right'],
    init([,,gap,duration]){
      const seed=gap===3?37:38;
      return {grid:Array.from({length:81},(_,i)=>i%9===gap-1?-2:i===seed?duration:0)};
    },
    locked:(r,v,i)=>i===1?r.grid[44]!==0:!r.grid.some(a=>a>0),
    step(r,[wind,diag,gap,duration],i){
      if(i){r.grid[44]=duration;return 'Added a second ignition'}
      const old=r.grid;
      r.grid=old.map((v,n)=>{
        if(v>0)return v===1?-1:v-1;
        if(v<0)return v;
        const x=n%9,y=Math.floor(n/9);
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
          if((dx&&dy&&!diag)||dx*(wind-1)<0||x-dx<0||x-dx>8||y-dy<0||y-dy>8)continue;
          if(old[(y-dy)*9+x-dx]>0)return duration;
        }
        return 0;
      });
      return r.grid.filter(p=>p>0).length+' burning';
    }
  };
  games['Risk and reward']={
    labels:['Try again','Bank'],init:([,,,opening])=>({bank:0,cargo:opening,draws:0,roll:null}),
    locked:(r,v,i)=>i===1&&r.cargo===0,
    step(r,[chance,gain,risk,opening,seed],i){
      if(i){r.bank+=r.cargo;r.cargo=0;r.roll=null;return 'Banked'}
      r.roll=drawNumber(seed,r.draws++);
      const failed=r.roll<=chance,change=failed?-Math.round(r.cargo*risk/100):gain;
      r.cargo+=change;
      return 'Roll '+r.roll+' · '+(failed?'lost ':'gained ')+Math.abs(change);
    }
  };
  games['Player motivation']={
    labels:['+1 step','+2 steps','+3 steps','Wait for partner'],init:()=>({person:0,team:0}),
    locked:(r,[paths,target,feedback,partner],i)=>i===3?
      !partner||r.person!==target||r.team>=target:i>=paths||r.person===target,
    step(r,[paths,target,feedback,partner],i){
      const over=r.person+i+1>target;
      if(i!==3&&!over)r.person+=i+1;
      r.team=Math.min(target,r.team+partner);
      if(r.person===target)return partner&&r.team===target?'Team goal reached':partner?'Personal goal reached · wait for partner':'Personal goal reached';
      return feedback?(over?'Too far':'Moved '+(i+1)):'Keep going';
    }
  };
  const mda=['Hunicke, LeBlanc and Zubek · Mechanics, dynamics and aesthetics','https://users.cs.northwestern.edu/~hunicke/pubs/MDA.pdf'];
  const loops=['Machinations · Balancing and reinforcing loops','https://machinations.io/articles/game-systems-feedback-loops-and-how-they-help-craft-player-experiences'];
  const balance=['David Sirlin · Balancing multiplayer games','https://sirlin.squarespace.com/articles/balancing-multiplayer-games-part-1-definitions'];
  const pens=['Player Experience of Needs Satisfaction','https://selfdeterminationtheory.org/player-experience-of-needs-satisfaction-pens/'];
  const emergence=['Jesper Juul · Games of emergence and progression','https://www.jesperjuul.net/text/openandtheclosed.html'];
  const count=(n,label)=>n+' '+label+(n===1?'':'s');
  const sign=n=>n>0?'+'+n:String(n);
  function trial(spec){
    games[spec.group]=spec.rules;
    g.add({...spec,render(k,s,v,t,st){
      const r=st.run;
      k.head(s.title,'Turn '+r.n+(r.blocked?' · '+r.blocked+' blocked':''));
      spec.paint(k,r,v);
    }});
  }
  function bonus(gap,[mode,size,cap]){
    if(!gap||!mode)return [0,0];
    const value=Math.min(cap,Math.abs(gap)*size/100);
    return (mode===1)===(gap>0)?[value,0]:[0,value];
  }
  g.inactive=(s,v)=>s.group==='Race feedback'&&v[0]===0?{1:'Choose a bonus policy first.',2:'Choose a bonus policy first.'}:{};
  trial({
    group:'Race feedback',variants:true,
    controls:['Rule/No assistance,Leader bonus,Trailing bonus','Share of gap/10 150 10/%','Bonus limit/1 8/ spaces','Starting lead/-10 10/ spaces','Rival pace/2 6/ spaces'],
    links:[loops,balance],
    heading:'The sign of the correction matters',
    evidence:'A ten-turn race begins with a lead or a deficit. Cruise advances four spaces. Sprint advances six and costs one charge. Rest advances two and restores one charge, up to three. A bonus is computed from the gap before either runner moves. The graph shows your lead from turn zero. Points below the midline mean you trail.',
    experiment:'Set the rival to four, take only Cruise and start five spaces ahead. Compare the three policies at 50%. Then raise the trailing bonus above 100% and watch for a lead change.',
    rows:[
      ['neutral-race','Neutral pacing',[0,50,5,5,4],
        'When speed is independent of position, equal movement preserves the gap. This gives a reference for judging automatic help.',
        'An early lead can persist for the rest of the race if both sides have equal speed and no overtaking tools.',
        'Cruise twice. At equal pace the line stays level.',
        'Build a ten-turn race without positional bonuses. Keep starting distance and action history fixed when testing assistance.','race pace baseline competitive balance'],
      ['snowball','Runaway lead',[1,50,5,5,4],
        'Rewarding the front runner turns a small lead into faster progress. Success creates the conditions for more success.',
        'A capped bonus limits acceleration but still widens the lead each turn. The trailing player may lose meaningful options.',
        'Watch where the bonus reaches its cap and the lead starts increasing by a fixed amount.',
        'Model a leader advantage using the pre-turn gap. Preserve equal base speed and test the comeback cost from a small deficit.','snowballing runaway positive feedback winning'],
      ['catch-up','Catch-up assistance',[2,50,5,5,4],
        'Giving the slower side a share of the distance back reduces the gap at equal pace. This balancing loop can keep a contest close.',
        'Strong assistance can erase earned progress. Above a full correction it can even reverse the lead every turn.',
        'Raise the share to 150% and watch the lead cross the center line.',
        'Give the trailing runner a capped bonus. Keep raw input and unassisted speed visible and check overcorrection at high strength.','rubber band rubberbanding negative feedback balancing loop']
    ],
    rules:{
      labels:['Cruise','Sprint','Rest'],init:v=>({gaps:[v[3]],charge:2}),
      locked:(r,v,i)=>r.n===10||i===1&&!r.charge,
      step(r,v,i){
        const gap=r.gaps.at(-1),[a,b]=bonus(gap,v);
        r.gaps.push(gap+[4,6,2][i]+a-v[4]-b);
        r.charge=Math.min(3,r.charge+[0,-1,1][i]);
        const end=r.gaps.at(-1);
        return r.n!==10?'':Math.abs(end)<1e-8?'Tie':end>0?'You win':'Rival wins';
      }
    },
    paint(k,r,v){
      const {word,foot,line,oval,box,teal,rust,ink}=k;
      const gap=r.gaps.at(-1),[a,b]=bonus(gap,v),extent=Math.max(12,...r.gaps.map(Math.abs));
      word('Lead  '+gap.toFixed(2),36,85,21,gap<0?rust:teal,700);
      word('Sprint charges  '+r.charge+' of 3',676,85,18,ink,650,'right');
      const pt=(j,y)=>[71+59*j,217-y/extent*94];
      box(64,113,608,104,'#d7e8e1',6);box(64,217,608,104,'#f3ded1',6);
      for(let j=0;j<=10;j++){
        line([[71+59*j,116],[71+59*j,317]],'#b9c9c4',1);
        word(j,71+59*j,344,15,ink,580,'center');
      }
      word('+'+extent.toFixed(0),54,130,15,teal,600,'right');
      word('−'+extent.toFixed(0),54,315,15,rust,600,'right');
      line([[64,217],[672,217]],ink,2);
      line(r.gaps.map((p,j)=>pt(j,p)),ink,2.6);
      r.gaps.forEach((y,j)=>oval(...pt(j,y),6,6,y>=0?teal:rust,'white',2));
      word(r.n===10?'Finish':('Next bonus    You +'+a.toFixed(2)+'    Rival +'+b.toFixed(2)),35,385,17);
      word('Rival pace '+v[4],678,385,17,ink,600,'right');
      foot(v[0]?v[1]+'% of gap · cap '+v[2]:'Equal rules','Cruise 4 · Sprint 6 · Rest 2');
    }
  });
  // Dynamic programming compares both legal choices at every remaining turn.
  function best(v,left,level,cache=new Map()){
    const [,base,inc,max]=v;
    if(!left)return {take:0,train:null,total:0};
    const key=left+','+level;
    if(cache.has(key))return cache.get(key);
    const take=base+inc*level+best(v,left-1,level,cache).total;
    const train=level===max?null:best(v,left-1,level+1,cache).total;
    const result={take,train,total:Math.max(take,train??0)};
    cache.set(key,result);return result;
  }
  g.plan=best;
  trial({
    group:'Planning decisions',
    controls:['Turn budget/2 12/ turns','Base haul/1 9','Gain per lesson/0 6','Training cap/1 5/ levels'],
    links:[balance,['MIT · Dynamic programming and subproblems','https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/b6d4083131dd16e7d97f56d04b6e858f_MIT6_006F11_lec19.pdf#page=4']],
    heading:'Compare the futures each action leaves open',
    evidence:'Spend one turn either hauling at your current rate or training for a larger future haul. A small exhaustive solver reuses identical future states and reports the best possible final total after each first choice. It knows all rewards with certainty. It optimizes cargo alone. Training is locked at the cap.',
    experiment:'Start with six turns at three units per haul and one extra per lesson. Compare the best totals after the first choice. Shorten the budget until taking the immediate reward is better.',
    rows:[
      ['opportunity-cost','Opportunity cost',[6,3,1,3],
        'A lesson uses a turn that could have earned cargo. Comparing the best final totals puts the forgone alternative on the same scale.',
        'An optimal total assumes a single goal and perfect information. A player might value unlocking a skill or avoiding repetitive turns.',
        'Read the two totals before committing. Then Undo and compare your actual route.',
        'Show the best achievable total after each legal action. Preserve the turn budget and flag a decision that sacrifices future value.','trade off opportunity cost action economy planning'],
      ['horizon','Planning horizon',[10,3,2,3],
        'More remaining turns give a permanent improvement more opportunities to repay its cost. A late upgrade may never catch up.',
        'Showing only immediate rewards can hide a strong early investment. Showing perfect forecasts can remove the discovery.',
        'Reduce the turn budget and find where the recommendation changes.',
        'Make an investment repay over several turns. Test short and long horizons under identical income rules.','payback long term strategy short term action budget'],
      ['dominance','Dominated choice',[6,3,0,3],
        'When a lesson adds nothing and hauling always pays, training cannot improve the cargo outcome. Comparing the two futures exposes a false choice.',
        'This conclusion depends on the goal. Add a reward for learning or an uncertain future and the comparison changes.',
        'Raise gain per lesson from zero. Check when the training route stops losing.',
        'Detect a dominated action using a fixed scoring objective. Change one payoff and verify that both choices can be useful in different states.','dominant strategy trap fake choice balance']
    ],
    rules:{
      labels:['Haul','Train'],init:()=>({total:0,level:0,turns:[]}),
      locked:(r,[limit,,,cap],i)=>r.n>=limit||i===1&&r.level>=cap,
      step(r,[limit,base,inc],i){
        if(i)r.level++;else r.total+=base+inc*r.level;
        r.turns.push(i?'Train':'Haul');
        return r.n===limit?'Final cargo '+r.total:i?'Trained to level '+r.level:'Haul added';
      }
    },
    paint(k,r,v){
      const {word,foot,box,teal,rust,ink}=k;
      const [limit,base,inc,cap]=v,left=limit-r.n,p=best(v,left,r.level),max=best(v,limit,0).total;
      word('Cargo  '+r.total,34,89,22,ink,700);
      word('Level '+r.level+' of '+cap,680,89,18,ink,640,'right');
      for(let i=0;i<limit;i++){
        const w=642/limit,a=r.turns[i];
        box(36+w*i,112,w-5,52,a?a==='Train'?rust:teal:'#d7dfdc',6);
        word(a||i+1,34+w*(i+.5),144,15,a?'white':ink,650,'center',w-10);
      }
      word('Best final total after choosing…',37,212,17,ink,640);
      [p.take,p.train].forEach((sum,i)=>{
        const y=238+59*i,score=r.total+(sum??0);
        word(i?'Train':'Haul',38,y+22,18,ink,650);
        if(sum===null||!left){word(left?'Training cap reached':'Trial complete',146,y+22,17);return}
        box(146,y,450,28,'#dbe1db',6);box(146,y,450*score/max,28,i?rust:teal,6);
        word(score,673,y+22,20,ink,700,'right');
      });
      word('Haul +'+(base+r.level*inc)+'    /    Train +'+inc+' per future haul',36,379,17);
      foot(count(left,'turn')+' left','Initial best  '+max);
    }
  });
  function pairMove(r,[distance,cost,duration,rounds],action){
    if(action===0)r.charge=Math.min(cost,r.charge+1);
    if(action===1){r.gate=duration;r.charge=0}
    if(action===2){
      if(r.gate)r.pos+=r.ready?2:1;
      r.ready=false;
    }
    if(action===3)r.ready=true;
    if(action>=2){
      r.pos=Math.min(r.pos,distance);
      r.round++;
      r.gate=Math.max(0,r.gate-1);
    }
    r.runner=!r.runner;
  }
  const coop={
    labels:['Keeper · wind','Keeper · open','Courier · move','Courier · rest'],
    init:()=>({round:0,runner:false,gate:0,pos:0,charge:0,ready:true}),
    locked:(r,[distance,cost,,rounds],i)=>r.pos>=distance||r.round>=rounds||r.runner!==(i>=2)||i===1&&r.charge<cost,
    step(r,v,i){
      const stopped=i===2&&!r.gate;
      pairMove(r,v,i);
      if(r.pos>=v[0])return 'Delivered together';
      if(r.round>=v[3])return 'Window closed';
      return stopped?'Gate closed · spent the move':r.runner?'Courier to act':'Keeper to act';
    }
  };
  function reach(v,r=coop.init(),cache=new Map()){
    const key=[r.round,r.pos,r.gate,r.charge,+r.ready,+r.runner].join(',');
    if(cache.has(key))return cache.get(key);
    let far=r.pos;
    for(let i=0;i<4;i++){
      if(coop.locked(r,v,i))continue;
      const next={...r};pairMove(next,v,i);far=Math.max(far,reach(v,next,cache));
      if(far===v[0])break;
    }
    cache.set(key,far);return far;
  }
  g.reach=reach;
  trial({
    group:'Shared decisions',
    controls:['Delivery distance/2 12/ spaces','Cranks to open/1 3','Open duration/1 4/ rounds','Deadline/4 10/ rounds'],
    links:[['TU Delft · Interdependence through game rules','https://research.tudelft.nl/en/publications/player-experiences-and-behaviors-in-a-multiplayer-game-designing-/'],pens,mda],
    heading:'Two roles, one shared route',
    evidence:'Two people can share this screen or one can test both roles. Each round the keeper winds one charge or spends a full charge to open the gate. The courier then moves or rests. Rest prepares a two-space move. A regular move advances one, and a closed gate wastes the move. Opening counts the current round. The reach check explores all remaining legal actions up to the destination.',
    experiment:'Play both roles. Wind and rest together until the gate is ready. Open and move in the same round. Then have two players try without coaching and ask what each needed from the other.',
    rows:[
      ['asymmetric-roles','Asymmetric roles',[6,1,2,7],
        'The keeper controls access while the courier controls distance. Each player’s timing changes what the other can accomplish.',
        'Having different buttons does not guarantee both jobs feel meaningful. A predictable routine can make one role mechanical.',
        'Wind, rest, open, then move. Watch which role becomes active after each action.',
        'Give two local players complementary actions and a shared finish. Keep contributions legible and ask each player to explain a decision.','asymmetry co-op two players coordination'],
      ['coordination','Timing a handoff',[6,2,1,9],
        'A short gate opening gives a rested courier a reason to coordinate. Both roles can see the exact round a move is useful.',
        'A single wasted turn can make the deadline unreachable. Tight timing may penalize communication more than strategy.',
        'Rest as the gate opens. Compare the reachable distance with taking the prepared move.',
        'Give a shared action a limited window. Keep both roles informed and test whether a mistimed handoff can be recovered.','handoff coordination timing cooperation'],
      ['joint-goal','Shared win condition',[8,2,3,9],
        'A single destination makes both roles depend on the result of the same plan. The reach check exposes when the remaining budget is enough.',
        'A common reward can conceal an unequal workload. Success alone cannot establish trust or relatedness.',
        'Turn the deadline down. Find a goal no remaining combination can reach.',
        'Test a joint goal that requires both roles. Verify reachability before play and ask separately about workload and connection.','motivation relatedness social cooperation team goal']
    ],
    rules:coop,
    paint(k,r,v){
      const {word,foot,box,line,oval,teal,rust,ink,paper}=k;
      const [distance,cost,duration,rounds]=v,possible=reach(v,r),win=r.pos>=distance;
      word('Round '+Math.min(rounds,r.round+1)+' of '+rounds,34,84,18);
      word(win?'Delivered':r.round>=rounds?'Out of time':r.runner?'Courier chooses':'Keeper chooses',680,84,18,teal,650,'right');
      const dx=614/distance;
      line([[52,161],[666,161]],'#b2c2bd',7);
      for(let j=0;j<=distance;j++){
        const x=52+dx*j;oval(x,161,13,13,j<=r.pos?teal:'#bac8c5',paper,2);
        word(j,x,200,15,ink,600,'center');
      }
      const x=52+dx*r.pos;
      box(x-17,123,34,28,rust,4);line([[x,124],[x,151]],paper,3);
      box(36,238,303,109,r.runner?'#dee6e0':ink,9);
      box(357,238,327,109,!r.runner?'#dee6e0':ink,9);
      const left=r.runner?ink:paper,right=r.runner?paper:ink;
      word('Keeper · '+r.charge+' of '+cost+' charges',52,275,17,left,650);
      word(r.gate?'Open for '+count(r.gate,'round'):'Gate shut · opens for '+duration,52,318,17,left);
      word('Courier · '+r.pos+' of '+distance,374,275,17,right,650);
      word(r.ready?'Rested · move 2':'Move 1 or rest for 2',374,318,17,right);
      word('Each round · keeper first, courier second',36,382,17);
      foot(possible<distance?'No route left · Undo to retry':'Delivery reachable','Furthest  '+possible+' of '+distance);
    }
  });
  const stats=['StatLect · Independent events','https://www.statlect.com/fundamentals-of-probability/independent-events'];
  const expected=['Introduction to Probability · Expected value','https://www.probabilitycourse.com/chapter3/3_2_2_expectation.php'];
  const survival=(chance,rooms)=>(1-chance/100)**rooms;
  g.survival=survival;
  trial({
    group:'Expedition risk',
    controls:['Failure per room/0 100 5/%','Reward per room/2 12','Route length/2 10/ rooms','Checkpoint fee/0 10','Draw seed/1 99'],
    links:[stats,expected,mda],
    heading:'One dangerous room versus the whole route',
    evidence:'Each room has the same independent chance of success. Reaching the end from here requires every remaining room to succeed. Its probability is the per-room success chance raised to the number remaining. Failure ends the trip and removes the exposed haul. A checkpoint pays a fee to protect what you carry. Exit banks everything immediately. The finish forecast assumes no further checkpoints. Seeded rolls illustrate one run.',
    experiment:'Set room risk to 20% and length to five. Compare the one-room chance of success with the chance of finishing. After a successful room, compare paying a checkpoint fee, exiting and pushing on.',
    rows:[
      ['compound-risk','Cumulative risk',[20,5,5,2,7],
        'Even a modest chance of failure compounds when every room must go well. The route can be risky even if a single step looks safe.',
        'Multiplication here assumes independent rolls and fixed probabilities. Learning, changing difficulty or guarantees can invalidate that model.',
        'Read the height of the last green bar. It takes five successive successes to finish.',
        'Show survival over a chain of independent encounters. Preserve per-room odds and report both the next step and whole-route probability.','joint probability survival streak compounding'],
      ['checkpoint','Checkpoint price',[20,6,6,2,7],
        'A checkpoint exchanges part of the current haul for protection. A higher exposed reward makes paying a fixed fee more attractive.',
        'A free checkpoint after every success can remove the stakes. An excessive fee may turn it into a button nobody uses.',
        'Enter a room, then secure the haul. Undo and compare the skip-checkpoint forecast.',
        'Let the player insure accumulated progress for a visible fee. Test both a free checkpoint and a price above the current haul.','insurance checkpoints loss aversion bank safety'],
      ['extract','Exit or commit',[30,8,4,3,7],
        'An exit turns uncertain future rewards into a concrete decision. The finish forecast combines the chance of success with the amount still exposed.',
        'The forecast assumes commitment to the end. Preserving the option to leave later changes the value of continuing.',
        'Compare guaranteed exit cargo with the mean of committing to all remaining rooms.',
        'Show guaranteed extraction and the expected value of a full commitment separately. Verify a failed run preserves secured rewards.','extraction risk reward expected value optimal stopping']
    ],
    rules:{
      labels:['Enter room','Checkpoint','Exit'],
      init:()=>({room:0,carry:0,secure:0,end:'',roll:null}),
      locked:(r,[,,,fee],i)=>!!r.end||i===1&&r.carry<=fee,
      step(r,[p,reward,length,fee,seed],i){
        if(i===2){r.secure+=r.carry;r.carry=0;r.end='Exited';return r.end}
        if(i===1){r.secure+=r.carry-fee;r.carry=0;return 'Checkpoint saved'}
        r.roll=drawNumber(seed,r.room);
        if(r.roll<=p){r.carry=0;r.end='Failed';return 'Roll '+r.roll+' · trip ended'}
        r.room++;r.carry+=reward;
        if(r.room===length){r.secure+=r.carry;r.carry=0;r.end='Finished'}
        return 'Roll '+r.roll+' · gained '+reward;
      }
    },
    paint(k,r,[p,reward,length,fee,seed]){
      const {word,foot,box,teal,rust,ink}=k;
      const left=length-r.room,w=629/length,odds=survival(p,left);
      word('Survival from start  ·  '+(100-p)+'% per room',38,86,17,ink,650);
      word('Seed  '+seed,674,86,16,ink,600,'right');
      for(let i=0;i<length;i++){
        const chance=survival(p,i+1),x=43+w*i;
        box(x,117,w-8,108,'#dcded6',5);
        if(chance>0)box(x,225-chance*108,w-8,chance*108,i<r.room?ink:teal,4);
        word((chance*100).toFixed(1)+'%',x+(w-8)/2,247,15,ink,600,'center',w-10);
        word(i<r.room?'Clear':i+1,x+(w-8)/2,271,15,i<r.room?teal:ink,600,'center');
      }
      word('Secured '+r.secure+'   ·   exposed '+r.carry+'   ·   checkpoint fee '+fee,40,321,18);
      word(r.end?r.end+' · kept '+r.secure:
        'Exit now  '+(r.secure+r.carry)+'    /    Commit to end  '+(r.secure+odds*(r.carry+left*reward)).toFixed(2)+' average',40,374,19,rust,650);
      foot(r.end?r.end:'From here  '+(100*odds).toFixed(1)+'% to finish','Reward +'+reward+' per room');
    }
  });
  function wave(r){
    const src=r.tiles,next=src.slice();
    src.forEach((value,i)=>{
      if(value<4)return;
      next[i]-=4;r.bursts++;
      for(const to of [i-9,i+9,i%9===0?-1:i-1,i%9===8?-1:i+1]){
        if(to<0||to>=81||src[to]<0)r.lost++;
        else next[to]++;
      }
    });
    r.tiles=next;r.waves++;
  }
  const ripe=r=>r.tiles.some(n=>n>=4);
  trial({
    group:'Chain reactions',
    controls:['Starting load/0 3/ grains','Drop size/1 12/ grains','Drain/Edges only,Four vents,Crossing wall'],
    links:[['Carnegie Mellon · Sandpile dynamics','https://www.math.cmu.edu/~wes/sandgallery.php'],emergence],
    heading:'A tile can fire a second time',
    evidence:'Each active square starts with the chosen load. Add grains at the center or left edge. In a wave every tile with at least four grains gives one to each orthogonal neighbor. Grains falling off the board or into a drain leave forever. A tile that receives enough can fire again in a later wave. Use Settle to run all remaining waves. This finite puzzle uses simultaneous updates.',
    experiment:'Set the starting load to three and add one grain at the center. Step twice, then settle. Check that the grains still on the board plus the losses equal the original load plus the drop.',
    rows:[
      ['threshold','Activation threshold',[2,2,0],
        'A tile can store several small inputs until one final grain crosses the threshold. Only then can it affect its neighbors.',
        'Near the threshold a small change can alter many outcomes. Without a visible count the cause can look random.',
        'Add two grains to a center holding two. The highlighted four is ready to burst.',
        'Set a visible four-unit threshold. Preserve simultaneous updates and verify that no three-unit tile fires.','emergent systems sandpile trigger threshold chain reactions'],
      ['cascade','Returning cascade',[3,1,0],
        'A nearly full field can transmit a tiny input across many cells. Returning grains can activate the center more than once.',
        'Long cascades can obscure the original decision. A complete cascade needs a way to terminate or a visible limit.',
        'Advance one wave at a time. Watch the center return to four after its neighbors fire.',
        'Build a local cascade with repeated activations. Provide single-wave playback and verify that settling leaves no active tiles.','emergence reaction propagation avalanche'],
      ['sink','Resource sinks',[3,1,1],
        'Grains lost at a boundary or drain stop contributing to later bursts. Moving the drains changes the path of a reaction.',
        'Too many drains can prevent useful chains. With closed boundaries a stable end is no longer guaranteed for every load.',
        'Switch between vents and a wall. Read the loss count after settling the same drop.',
        'Add visible drains to a threshold puzzle. Account for all stored and lost grains and compare edge and center drops.','dissipation sink boundaries local interaction']
    ],
    rules:{
      labels:['Drop center','Drop left','One wave','Settle'],
      init([load,,drain]){
        const tiles=Array.from({length:81},(_,i)=>drain===1&&[20,24,56,60].includes(i)||drain===2&&i%9===6?-1:load);
        return {tiles,lost:0,waves:0,bursts:0,total:tiles.filter(n=>n>=0).length*load};
      },
      locked:(r,v,i)=>i<2?ripe(r):!ripe(r),
      step(r,[,drop],i){
        if(i<2){r.tiles[i===0?40:36]+=drop;r.total+=drop}
        else {wave(r);if(i===3)while(ripe(r))wave(r)}
        return ripe(r)?'Ready for the next wave':'Stable board';
      }
    },
    paint(k,r,v){
      const {word,foot,box,teal,rust,ink,paper}=k;
      r.tiles.forEach((n,i)=>{
        const x=45+i%9*36,y=65+Math.floor(i/9)*36;
        box(x,y,33,33,n<0?ink:n>=4?rust:['#e4e6dc','#b5dacf','#6eafa4',teal][n],4);
        word(n<0?'×':n,x+16,y+22,16,n>=3||n<0?paper:ink,650,'center');
      });
      const stored=r.tiles.reduce((sum,n)=>sum+Math.max(0,n),0);
      word('Ready   '+r.tiles.filter(n=>n>=4).length,411,109,21,rust,700);
      word('Waves   '+r.waves,411,153,19);
      word('Bursts   '+r.bursts,411,190,19);
      word('Stored   '+stored,411,243,19,teal);
      word('Lost   '+r.lost,411,278,19);
      word('Total   '+r.total,411,313,19,ink,700);
      word('Drop   +'+v[1]+' grains',411,370,18);
      foot('4 or more · ready to burst','×   drain');
    }
  });
  trial({
    group:'Practice and mastery',
    controls:['Sequence/4 8/ items','Hints/None,First attempt,Every attempt','Result/After each input,At end of attempt','Pass mark/50 100 10/%','Pattern seed/1 99'],
    links:[pens,['Hattie and Timperley · The power of feedback','https://assess.ucr.edu/media/746/download#page=19'],['Education Endowment Foundation · Feedback','https://educationendowmentfoundation.org.uk/16-19/developing-independent-learners/feedback']],
    heading:'Separate assisted success from independent recall',
    evidence:'Choose Left or Right for each hidden slot. The same seeded pattern repeats. Hints show the next answer. The first attempt is marked as assisted if it has hints. Feedback can mark each choice immediately or wait until the entire row is complete. A pass records performance on that attempt only. The feedback sources concern education. This is a design experiment, with no measured learning effect.',
    experiment:'Play an assisted row and then an unaided one. Change feedback timing and repeat with a fresh seed. Ask the player what they learned and what they would do differently.',
    rows:[
      ['scaffolding','Fading hints',[6,1,0,100,11],
        'Showing the next answer during a first attempt exposes the sequence. Withdrawing hints later lets the player test recall.',
        'A perfect guided run may only show that the player followed instructions. Keep the assisted result separate.',
        'Complete a row, then check whether the cue is still visible over the next slot.',
        'Guide one trial, then remove the hints. Preserve the target pattern and report assisted and unassisted outcomes separately.','onboarding assistance motivation competence tutorial'],
      ['feedback-timing','Feedback timing',[6,0,1,100,11],
        'Immediate results link one input to its outcome. Waiting until the end leaves the player to commit to a whole sequence before seeing corrections.',
        'Delayed results can be hard to interpret if a player forgets earlier decisions. The better timing depends on the task.',
        'Choose Left twice and change Result. Look at which marks become visible.',
        'Compare per-input feedback with a delayed review. Keep the sequence and pass criterion fixed and ask which mistakes were understood.','knowledge of results mastery delayed feedback'],
      ['mastery','Mastery criterion',[6,1,0,80,11],
        'A visible pass mark makes success explicit. Repeated attempts can show progress toward it without hiding the individual errors.',
        'A threshold can be arbitrary. On short trials a small percentage change can require one more whole answer, and a pass can occur by chance.',
        'Increase the pass mark one step at a time. Count the correct choices actually required.',
        'Set a visible pass rule for repeated attempts. Round the required hits upward and verify that assisted success is labeled.','mastery skill learning feedback pass criteria']
    ],
    rules:{
      labels:['Left','Right'],
      init:([length,,,,seed])=>({answers:Array.from({length},(_,i)=>Number(drawNumber(seed,i)>50)),history:[],entry:[]}),
      step(r,[length,,when,pass],i){
        const correct=i===r.answers[r.entry.length];r.entry.push(i);
        if(r.entry.length===length){
          const hits=r.entry.filter((a,j)=>a===r.answers[j]).length;
          r.history.push({picks:r.entry,hits});r.entry=[];
          return hits+' of '+length+(hits*100>=pass*length?' · pass':' · try again');
        }
        return when?'Choice recorded':correct?'Correct':'Incorrect';
      }
    },
    paint(k,r,[length,hints,delay,pass,seed]){
      const {word,foot,box,teal,rust,ink,paper}=k;
      const threshold=Math.ceil(length*pass/100),n=r.history.length;
      const guided=i=>hints===2||hints===1&&i===0;
      const cue=guided(n)?['Left','Right'][r.answers[r.entry.length]]:'?';
      word('Next   '+cue,34,88,21,teal,700);
      word('Pattern '+seed+'   /   '+threshold+' of '+length+' to pass',680,88,17,ink,650,'right');
      function row(y,name,picks,show,grade){
        word(name,33,y+26,16,ink,650,'left',112);
        const w=412/length;
        for(let i=0;i<length;i++){
          const choice=picks[i],x=158+i*w,valid=choice===r.answers[i];
          box(x,y,w-6,43,choice==null?'#dce4df':!show?ink:valid?teal:rust,5);
          const mark=choice==null?'–':(choice?'R':'L')+(show?(valid?' ✓':' ×'):'');
          word(mark,x+(w-6)/2,y+27,15,choice==null?ink:paper,650,'center');
        }
        word(grade,680,y+27,16,ink,620,'right',100);
      }
      row(120,'Try '+(n+1),r.entry,!delay,guided(n)?'Guided':'Unaided');
      word(delay?'Review at the end':'Immediate results',34,207,16);
      word(['No hints','Hints on first try','Always guided'][hints],681,207,16,ink,600,'right');
      if(!n)word('Completed attempts will appear here.',35,293,18);
      r.history.slice(-3).forEach(({picks,hits},i,arr)=>{
        const j=n-arr.length+i;
        row(232+i*54,'Try '+(j+1)+(guided(j)?' · hint':''),picks,true,hits+(hits>=threshold?' · pass':' · retry'));
      });
      foot('Pass mark  '+pass+'%','✓ correct  ·  × incorrect');
    }
  });
  g.focusPairs([
    ["core-loop","positive-feedback",[2],"Flat vs increasing yield","Collect and build on both sides. Compare the next collection after the first build."],
    ["emergence","firebreak",[2],"Continuous fuel vs a break","Advance the same pattern. Check the right side after five turns."],
    ["risk","insurance",[2],"Full loss vs partial loss","Play the same draws. Watch how much exposed cargo survives a failed attempt."],
    ["autonomy","relatedness",[3],"Solo vs shared progress","Watch what happens to the combined target when a second contributor joins."],
    ["coordination","joint-goal",[2],"Narrow vs wide handoff window","Keep the deadline fixed. Compare the reachable distance and the cost of missing the handoff."],
    ["compound-risk","extract",[0],"Room risk and the whole route","Compare the probability of finishing the same trip at two failure rates."],
    ["cascade","sink",[2],"Open field vs vents","Drop one grain at the center on both sides, then settle and compare losses."]
  ]);
  g.keywords([
    ["core-loop positive-feedback bottleneck","core loops gameplay repeated actions player progression pacing"],
    ["emergence firebreak wind cascade","emergent interactions interacting rules systems chain reactions"],
    ["risk insurance break-even extract","risk versus reward odds expected value banking loss chances payoff"],
    ["autonomy competence relatedness","player motivation self determination agency success relatedness feedback goals"]
  ],{
    'core-loop':'core loops',
    'emergence':'emergent interactions',
    'risk':'risk versus reward',
    'autonomy':'player motivation'
  });
  g.questions([
    ["core-loop","What makes players want to repeat an action?"],
    ["firebreak","How can one empty space stop a chain reaction?"],
    ["break-even","When is one more try worth the risk?"],
    ["autonomy","Do different choices actually give the player control?"],
    ["snowball","Why does the first player ahead keep winning?"],
    ["opportunity-cost","Can the best move now cost me the game later?"],
    ["coordination","What makes two players need each other?"],
    ["compound-risk","Why does a long route feel riskier than a single room?"],
    ["cascade","How can one small move trigger a huge cascade?"],
    ["mastery","Can the player still succeed after I remove the hints?"]
  ]);
})();
