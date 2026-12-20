// Short games for learning, revisiting and recovering. Each trial recomputes
// the full game state from its action list, including any removed progress.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const notes=['Low','Mid','High'],frequencies=[330,440,587];
  h.games.signal=([m,length,order],events)=>{
    const seq=[[0,2,1,1,0,2,1,0],[1,0,2,0,1,2,2,0],[2,2,0,1,2,1,0,0]][order].slice(0,length);
    let at=0,errors=0,last='Awaiting first signal',show=true;
    for(const a of events){
      if(a===3){show=true;continue}
      if(a===4){show=false;continue}
      if(at===length)continue;
      if(a===seq[at]){last='Matched '+notes[a];at++;show=false}
      else {errors++;last='Try that note again'}
    }
    const cells=seq.map((n,i)=>m===0||m===1&&Math.floor(i/3)===Math.floor(at/3)||m===2&&show||m===3&&i===at||at===length?n:null);
    const visible=cells.filter(n=>n!==null);
    const tones=visible.map((n,i)=>[frequencies[n],i*.31,.22,0,.8]);
    const reading=cells.map(i=>i==null?'—':notes[i]).join(' ');
    const policy=['Keep full code','Three at a time','Replay on request','Coach one step'][m];
    return {
      label:'Signal flags',goal:'Repeat the '+length+'-note code in order. The current position has a gold border. Read restores the reference in replay mode.',
      buttons:['Low','Mid','High','Read','Put away'],tones,
      status:(at===length?'Code sent.':last+'. Position '+(at+1)+'.')+' '+policy+'. '+reading+'. Wrong notes '+errors+'.',
      footer:at===length?'Beacon answered':last,measure:at+' of '+length+' · '+errors+' wrong',
      seq,cells,at,errors,
      draw(k){
        h.waves(k);
        middle(k,policy,360,104,550,22,white);
        const w=Math.min(106,626/length),x0=360-(length-1)*w/2;
        for(let i=0;i<length;i++){
          const x=x0+i*w,n=cells[i];
          k.box(x-w*.43,134,.86*w,119,navy,7,i===at?gold:i<at?mint:fog,i===at?4:1.5);
          middle(k,''+(i+1),x,161,w*.76,16,fog);
          if(n!==null)h.icon(k,n,x,192,15,[red,gold,mint][n]);
          middle(k,n===null?'?':notes[n],x,235,w*.78,17,white);
          if(i<at)middle(k,'✓',x,283,44,21,mint);
        }
        h.meter(k,54,312,612,at,length);
        middle(k,'Signal '+(order+1)+' · '+length+' notes',360,367,610,18,white);
      }
    };
  };
  scene('signal',{
    group:'Remembering sequences',selector:'Reference',
    question:'Can I keep a puzzle clue visible while I enter the answer?',
    controls:['Notes in code/3 8','Signal pattern/First,Second,Third'],
    defaults:[6,0],links:['replay','selfpace','hint','x103'],
    heading:'The code can remain available while the player acts',
    evidence:'Game Accessibility Guidelines recommends replayable instructions and player-paced reading. These modes keep the same ordered puzzle and vary how much is visible at once. Three notes is an illustration, not a universal capacity limit. Hear cue plays only currently visible notes. The names and shapes also carry the sequence.',
    experiment:'Send the first two notes and change Reference. Compare which parts of the code remain visible, then make one mistake. Check that the rescue can still be completed.',
    rows:[
      ['persistent-clue','Persistent reference clue','Keeping the code visible turns the task into matching and sequencing. The player can look back without leaving the puzzle.','A full reference may cover other information. Leave space for the task and provide a smaller alternative.','Send Low, then High. The rest of the code stays visible in place.','Provide a persistent, legible reference for an already discovered clue. Preserve the required input order and avoid covering current progress.','Enter half of the solution, inspect the clue and continue. Check that controls, progress and the original clue remain available together.'],
      ['chunked-instructions','Chunked instructions','Showing a few actions at once keeps the current group near the controls. Finishing the group reveals the next one.','An arbitrary split can hide useful relationships. Group by meaningful steps when possible.','Send Low, High, Mid. The second group appears after the third accepted signal.','Break a long instruction into small groups synchronized to completed actions. Preserve ordering, progress and access to a complete reference.','Try a partial last group and a wrong input on a boundary. Confirm the next group appears only when the current one is complete.'],
      ['replay-clue','Replay on request','The player can bring a clue back just when it is needed. Reading it never spends a turn or erases a note.','A replay command buried in a separate menu is hard to discover. Keep it beside the relevant action.','Send one note, choose Read and then Put away. The next position stays unchanged.','Offer replay for previously presented instructions. Keep the player’s partial solution and allow self-paced dismissal.','Replay at the start, after an error and halfway through. Confirm the visible and audible instructions agree and progress is unchanged.'],
      ['coach-next','Next-action coaching','Showing a single named input beside its current position removes the need to remember later steps.','It can disclose more than the player wants. Keep step coaching optional and separate from general hints.','Tap a wrong note, then the named one. Only the matching press moves the cue.','Offer just-in-time action guidance for learned sequences. Preserve the player’s control and a way to turn coaching off.','Try a wrong action, a correct action and the final one. Verify each hint names the next required action and clears at completion.']
    ]
  });

  // One combination lock gives an optional puzzle which gates a crossing.
  h.games.lock=([m,first,offset],events)=>{
    const target=[first,wrap(first+offset,5),wrap(first+offset*2,5)];
    let dials=[0,0,0],stage=0,done=false,help=0,status='Gate shut';
    for(const a of events){
      if(done)break;
      if(a<3){dials[a]=(dials[a]+1)%5;status='Dial '+(a+1)+' moved'}
      if(a===3){
        if(target.every((n,i)=>n===dials[i])){status='Solved';done=true}
        else status='Check the dials';
      }
      if(a===4){
        help++;
        if(m===0)stage=1;
        if(m===1)stage=Math.min(3,stage+1);
        if(m===2){const n=dials.findIndex((v,i)=>v!==target[i]);if(n>=0)dials[n]=target[n];status='Check with Open'}
        if(m===3){done=true;status='Bypassed'}
      }
    }
    const rule='Start at '+first+'. Add '+offset+' per dial. Wrap after 4.';
    const clue=m===0&&stage?'Try one change at a time, left to right.':
      m===1&&stage?['Count forward from the previous dial.','The middle dial needs '+target[1]+'.','Complete code · '+target.join(' ')][stage-1]:
      ['Hint gives a starting idea','Hint reveals more each time','Hint sets one wrong dial','Hint bypasses the lock'][m];
    return {
      label:'Tide lock',buttons:['Left dial','Middle dial','Right dial','Open','Hint'],
      goal:'Open the tide lock. '+rule+' '+(m===3?'Hint skips the whole lock.':'Hint is optional.'),
      status:status+'. Dials '+dials.join(' ')+'. '+(done?'Route open.':clue),
      footer:status,measure:terms(help,'hint')+' · '+(done?'Passed':'Pending'),
      dials,done,stage,target,
      draw(k){
        h.harbor(k);
        h.panel(k,97,77,526,295);
        middle(k,rule,360,120,474,20,white);
        dials.forEach((value,i)=>{
          const x=220+140*i;
          k.oval(x,222,58,58,'#48656b',fog,2);
          for(let j=0;j<5;j++){
            const t=2*Math.PI*j/5;
            k.oval(x+Math.sin(t)*45,222-Math.cos(t)*45,5,5,value===j?gold:navy);
          }
          middle(k,''+value,x,238,62,43,white,720);
        });
        middle(k,done?'You can sail on':clue,360,332,477,20,gold);
      }
    };
  };
  scene('lock',{
    group:'Optional puzzle help',selector:'Hint button',
    question:'How do I help with a puzzle without revealing the entire answer?',
    controls:['First dial/1 4','Stride/1 3'],defaults:[2,2],
    links:['hint','skip','nd','x108'],
    heading:'Advice, demonstration and bypass grant different amounts of help',
    evidence:'Xbox discusses separate options for different challenges. Games can also provide an explicit puzzle skip. Here a code blocks a trip. A hint can explain the strategy, reveal a value, set one dial or let the boat pass. Bypassed and Solved are recorded separately so later story logic can handle both outcomes deliberately.',
    experiment:'Try one change to the middle dial. Press Hint twice. Switch policies and compare the clue, the dial positions and the gate state. With defaults the correct combination is 2, 4, 1.',
    rows:[
      ['puzzle-nudge','Strategy hint','A reminder of how to start can unblock planning while leaving the exact solution to the player.','Repeating a vague suggestion may leave a player stuck. Make stronger help available on request.','Press Hint and inspect the digits. None change.','Add an on-demand strategy hint that preserves the current puzzle and its partial solution. Keep stronger help separately selectable.','Ask for a hint after entering a wrong value. Verify no digit changes and the remaining task is still meaningful.'],
      ['hint-ladder','Progressive hint ladder','Each request can reveal a more specific clue. The player decides whether to stop at a general principle or see the solution.','A single accidental tap can disclose a spoiler. Label or confirm the final reveal.','Press Hint three times and compare the second disclosure with the third.','Offer progressive hints from strategy to answer. Preserve partial progress and require an explicit request for each new level.','Step through each tier twice. Verify no tier advances automatically, no puzzle action is taken and the final clue matches the current puzzle.'],
      ['partial-solve','Assist one puzzle step','A helper corrects one wrong dial and leaves the rest untouched. The player can inspect and finish the work.','An automatic correction can spoil the reasoning. Label the exact scope before applying it and allow undo.','Use Hint twice, then Undo. Check exactly which dial moved.','Offer a deliberate one-step puzzle assist. Preserve valid entries and let the player undo or complete the remainder.','With several incorrect positions, verify one request corrects exactly one. Try an already solved arrangement and confirm it is unchanged.'],
      ['optional-bypass','Optional puzzle bypass','An explicit skip opens the route without solving the dials. The rescue can continue even when the lock is a barrier.','Skipping a required learning step can create a later barrier. Reintroduce any information still needed downstream.','Use Hint and check the Bypassed outcome. No digits change.','Offer a labeled skip for the nonessential puzzle. Keep story continuity and downstream resources consistent while recording that the puzzle was bypassed.','Compare solved and skipped routes at the next scene. Confirm no missing key item, repeated encounter or false solved flag.']
    ]
  });

  h.games.retry=([m,pattern,span],events)=>{
    const rule=['Safe intervals','Manual anchor','Local rewind','Practice lane'][m];
    const channel=[[0,1,1,0,1,0,1,0,0],[1,1,0,1,0,1,0,0,1],[0,0,1,1,0,1,0,1,1]][pattern];
    let x=0,save=0,fails=0,last='Ready',dropped=0;
    for(const a of events){
      if(a===2){if(m===1){save=x;last='Saved'}else last='Manual save off';continue}
      if(a===3){if(m===2){x=Math.max(0,x-span);last='Rewound'}else last='Rewind off';continue}
      if(x===9)break;
      if(a===channel[x]){
        x++;
        if(m===0&&x%span===0)save=x;
        last='Clear';
      }else{
        const restart=m<=1?save:m===2?Math.max(0,x-span+1):x;
        dropped+=x-restart;x=restart;fails++;last=m===3?'Try again':'Returned';
      }
    }
    const current=x===9?'At the dock':channel[x]===0?'Upper channel':'Lower channel';
    const restart=m<=1?save:m===2?Math.max(0,x-span+1):x;
    const recovery=['Save every '+span,'Anchored at '+save,'History '+span+' moves','No lost tiles'][m];
    return {
      label:'Rescue run',buttons:['Upper','Lower','Anchor','Rewind'],
      goal:'Reach pier 9 through the open channel. Try the wrong channel after a few steps. Anchor is manual. Rewind is local.',
      status:last+'. Position '+x+' of 9. '+current+'. '+recovery+'. Errors '+fails+'.',
      footer:current,measure:dropped+' tiles lost · '+fails+' errors',
      x,save,fails,dropped,restart,channel,
      draw(k){
        h.waves(k);
        k.word(rule,47,105,22,white,730);
        k.word(recovery,672,105,18,gold,600,'right');
        for(let i=0;i<9;i++){
          const u=110+i*65;
          const y=164+channel[i]*65;
          k.box(u-24,y-24,48,48,i<x?mint:i===x?gold:navy,10,white,1.5);
          middle(k,''+(i+1),u,y+6,32,17,i<=x?navy:white);
          h.island(k,u,393-y,18);
        }
        const u=45+x*65;
        h.boat(k,u,288,0,.7);
        const q=45+restart*65;
        k.line([[q,312],[q,327],[u,327],[u,312]],gold,3);
        middle(k,'On a miss · return to '+restart,360,366,622,17,white);
      }
    };
  };
  scene('retry',{
    group:'Shorter retries',selector:'Recovery',
    question:'How do I prevent one mistake from erasing a long stretch of play?',
    controls:['Route/Outer,Inner,Canal','Recovery span/1 4/ moves/Automatic anchors count cleared tiles. Rewind history includes the missed input.'],
    defaults:[0,3],links:['autosave','manual','rewind','practice'],
    heading:'Decide which state a retry restores',
    evidence:'An automatic checkpoint, player-chosen save and short rewind preserve different parts of a run. Turn 10 describes using rewind to retry solo driving mistakes. Here a snapshot contains only the cleared position. Misses remain in the learning log. A real game must restore resources, flags and any pending effects together.',
    experiment:'Take Upper, Lower, Anchor, Lower, Lower on the Outer route. Compare the restored position. In rewind mode the history includes the failed input. Use Rewind deliberately to roll back a full span of successful moves.',
    rows:[
      ['checkpoint-spacing','Automatic checkpoint spacing','Saving after each short section bounds the number of cleared tiles a mistake can erase.','A checkpoint in an unrecoverable situation may trap the player. Retain a previous safe state.','On the Outer route clear 1, 2 and 3. Choose Lower at 4 and compare the saved position.','Add safe, frequent checkpoints to the long sequence. Preserve progress and retain a previous fallback if the latest state is unusable.','Fail before, on and after a checkpoint. Verify restored position, consumables, objective flags and the next legal move.'],
      ['player-anchor','Player-chosen save point','The player sets an anchor immediately before a demanding move. The next mistake returns to that choice.','A save option that is inaccessible during a long task still leaves gaps. Prevent accidental overwrites.','After two correct moves press Anchor. Make a mistake and compare with automatic saving.','Provide a reachable manual save before difficult sections. Preserve earlier progress, confirm replacement and expose the saved state.','Save partway through, change the world, then reload. Verify the decision, route and resources match the chosen point.'],
      ['local-rewind','Short rewind','A small history lets the player retry the recent approach. A bad input uses one place in the history.','Undoing a remote shared world is a different problem. This drill rewinds only a solo route.','Use three correct moves and Rewind. Compare that with a miss after the same approach.','Keep a bounded history for local retries. Preserve eligibility and reset all affected world state on rewind.','Rewind near the start and again after a long section. Verify the start is never crossed and replay cannot duplicate a pickup.'],
      ['no-fail-practice','Consequence-free practice','The game identifies each wrong move but leaves the player at the current decision. A difficult step can be rehearsed repeatedly.','No progress loss can hide the costs of a real run. Label practice and let people return to the original challenge.','Choose the wrong channel twice. The error count rises while cleared tiles stay cleared.','Offer a practice path with the same controls and obstacle timing. Keep feedback and remove loss of progress in this mode.','Fail three times at one decision. Confirm position and resources remain intact, then complete the action and exit practice safely.']
    ]
  });

  const base=window.guide.inactive;
  window.guide.inactive=(s,v)=>{
    if(s.scene==='retry'&&(v[0]===1||v[0]===3))return {2:'Only interval checkpoints and rewind use a recovery span.'};
    return base(s,v);
  };
})();
