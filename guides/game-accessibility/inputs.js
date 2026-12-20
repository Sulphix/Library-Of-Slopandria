// The same physical key indices are offered to each side of a comparison.
// Actions are intentionally finite. Holding a hardware key is never required.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  h.games.bind=([m,source,side,orders],events)=>{
    const original=[0,1,2,-1],names=['Horn','Lamp','Winch'];
    const dest=(source+side+1)%3,keys='ASDF';
    const layout=original.slice(),spare=layout[dest];
    if(m===0){layout[dest]=source;layout[source]=spare}
    if(m===1){layout[dest]=source;layout[3]=spare}
    if(m===2){layout[3]=source}
    const sequence=[[0,1,2],[2,0,1],[1,2,0]][orders];
    let step=0,last=-1,errors=0;
    for(const action of events){
      if(step===3)break;
      last=action;
      if(layout[action]===sequence[step])step++;
      else errors++;
    }
    const route=sequence.map(i=>names[i]).join(' → ');
    const result=['Swapped','Moved '+names[spare]+' to F','Added '+names[source]+' on F','Conflict blocked'][m];
    return {
      label:'Deck keyboard',buttons:Array.from(keys,k=>'Key '+k),
      goal:route+'. Request '+names[source]+' on '+keys[dest]+', already used by '+names[spare]+'. Follow the active layout.',
      status:result+'. '+layout.map((n,i)=>keys[i]+' '+(names[n]||'unused')).join(', ')+'. '+(step===3?'Ready to depart.':'Next · '+names[sequence[step]]+'.'),
      footer:step===3?'Check complete':route,measure:step+' of 3 · '+errors+' wrong',
      layout,step,errors,source,dest,
      draw(k){
        h.waves(k);
        k.word('Request  '+names[source]+' on '+keys[dest],42,94,20,white,720);
        k.word(result,676,94,18,gold,700,'right',300);
        for(let i=0;i<4;i++){
          const x=42+i*162,hot=last===i;
          k.box(x,124,145,192,hot?'#2a4e5e':navy,12,i===dest?gold:'#7897a4',i===dest?3:1.5);
          middle(k,names[i]||'Spare',x+72,155,122,16,fog,600);
          h.key(k,keys[i],x+42,175,60,hot);
          middle(k,names[layout[i]]||'Unused',x+72,288,122,21,layout[i]===i?white:mint,700);
        }
        middle(k,step===3?'All systems ready':'Next · '+names[sequence[step]],360,361,620,21,white,680);
      }
    };
  };
  scene('bind',{
    group:'Binding collisions',selector:'If key is busy',
    question:'When I remap a button, what happens to the command it replaces?',
    controls:['Action to move/Horn,Lamp,Winch','Occupied destination/Next key,Previous key','Preflight order/Horn first,Winch first,Lamp first'],
    defaults:[0,0,0],links:['remap','profile','x107'],
    heading:'A binding can displace an essential command',
    evidence:'SpecialEffect distinguishes system remapping from changes made in a game. The game can update its own prompts and vary assignments by context. PlayStation documents how removing an assignment may leave a function unavailable. These four ways to resolve a conflict are proposed alternatives. The upper labels show the original actions. The lower labels show the active ones.',
    experiment:'Request Horn on S. Play S, A, D under Swap and switch to Spare slot. Check where Lamp moved and which command fails on the same input sequence.',
    rows:[
      ['binding-swap','Swap conflicting assignments','Moving both actions at once preserves a path to each command. A and S exchange roles before the check begins.','A replacement can move a frequent command onto a hard-to-reach key. Show both changes before saving.','Use S, A, D with the default request. Compare the lower labels to the upper labels.','Offer to swap conflicting action bindings. Preserve one live key per required command and update prompts from the active mapping.','Change a busy binding, activate both affected commands, cancel a second swap and verify the first mapping still works.'],
      ['binding-spare','Relocate to a spare slot','When the destination is busy, the displaced action moves to the free slot. The requested action keeps its old key too.','A technically free slot may still be unreachable. Let the player choose it or back out.','Move Horn to S. Both A and S sound it. Lamp moves to F.','Offer an unused binding for a displaced command. Keep the original action on its previous key until the player accepts the new layout.','Exercise both routes to the requested action, the displaced action and every unaffected command. Try a full layout without a spare.'],
      ['secondary-binding','Add a secondary binding','The player gets another route to a command on the spare key without moving the command already at the requested destination.','The spare may be the wrong key for this player. An additional binding also needs a visible prompt.','Try F before and after changing the requested action. The original three slots stay put.','Support a secondary binding on a free control. Preserve the existing layout and show the alternate key beside the original.','Use either binding independently. Press both together and confirm a single action. Remove only the secondary key and test the primary.'],
      ['protect-bindings','Protect occupied bindings','Blocking an ambiguous change leaves the last working setup intact and makes the conflict visible.','A warning alone gives no path to a better setup. Offer replacement or another key.','Check that every lower label still matches its original. Run A, S, D.','Reject an unresolved binding conflict with both affected actions named. Keep a working layout and offer a way to resolve it.','Attempt the conflict, complete all original actions, and verify that leaving the screen cannot silently commit the rejected change.']
    ]
  });

  h.games.chord=([m,loads,gap],events)=>{
    let armed=false,time=0,next=0,moved=0,miss=0,last='Crane ready';
    const short=600;
    for(const a of events){
      if(armed&&m===2&&time>next)armed=false;
      if(moved===loads)break;
      if(a===0){
        if(m===3){last='Use Pair';armed=false}
        else {armed=m===1?!armed:true;next=time+short;last=armed?'Armed':'Disarmed'}
      }else if(a===1||a===2){
        if((a===2&&m===3)||(a===1&&armed)){
          moved++;last='Raised one';if(m!==1)armed=false;
        }else {last=a===2?'Pair inactive':'Arm first';miss++}
      }else if(a===3)last='Waiting';
      else {armed=false;last='Canceled'}
      time+=a===3?1000:gap;
    }
    if(m===2&&armed&&time>next){armed=false;last='Window elapsed'}
    if(moved===loads){last='Cargo secure';armed=false}
    const rule=['Arm per lift','Arm until canceled','Lift within 600 ms','Use Pair only'][m];
    return {
      label:'Cargo winch',goal:'Raise '+loads+' crates. '+rule+'. Arm and Lift model separate presses. Pair sends both at once when enabled.',
      buttons:['Arm','Lift','Pair','Wait 1 s','Cancel'],
      status:last+'. '+moved+' of '+loads+' loaded. '+(armed?'Armed.':'Disarmed.')+' Input gap '+gap+' ms.',
      footer:rule,measure:moved+' of '+loads+' · '+miss+' refused',moved,armed,miss,
      draw(k){
        h.waves(k);
        k.line([[83,322],[83,98],[339,98],[339,128]],navy,14);
        k.line([[81,152],[159,99]],navy,12);
        k.line([[339,122],[339,170]],gold,4);
        k.oval(339,178,11,11,armed?mint:navy,gold,3);
        if(moved<loads)k.box(308,189,62,54,'#ebb471',3,navy,3);
        h.dinghy(k,215,298,1.63);
        for(let i=0;i<loads;i++){
          const x=115+i*42,y=194;
          k.box(x,y,34,32,i<moved?'#fdc883':sea,3,i<moved?navy:fog,2);
          middle(k,''+(i+1),x+17,y+23,23,16,i<moved?navy:white);
        }
        h.panel(k,427,80,254,286);
        middle(k,rule,554,116,227,19,white);
        h.badge(k,'Arm',445,145,96,armed);
        h.badge(k,'Lift',558,145,102,armed||m===3,mint);
        middle(k,last,554,232,218,23,gold,730);
        middle(k,'Input gap '+gap+' ms',554,276,218,17,white);
        middle(k,'Clock '+(time/1000).toFixed(2)+' s',554,324,218,17,fog);
      }
    };
  };
  scene('chord',{
    group:'Combined commands',selector:'Control policy',
    question:'Can I make a two-button lift work one press at a time?',
    controls:['Loads/2 7','Gap between inputs/100 1200 50/ ms'],
    defaults:[3,350],links:['x107','sticky','profile','macro'],
    heading:'Choose when the modifier releases',
    evidence:'Sticky Keys allows individual key presses for combinations. PlayStation documents a one-button simultaneous press and a locking toggle. The crate winch models these ideas at action level. A fourth design gives the second press a short window. Each input advances a virtual clock. No part of the task requires a real chord.',
    experiment:'Tap Arm, Lift, Lift. Check how many crates move. Change to the timed window with a 650 ms gap. Send Pair alone in the final mode.',
    rows:[
      ['one-shot-latch','One-shot modifier latch','The first press arms the winch. The next Lift consumes that state, replacing a chord with two independent presses.','An invisible armed state can turn a later unrelated input into a surprise. Surface it and support cancellation.','Arm once, then use Lift twice. Only the first lift consumes the latch.','Offer a one-shot modifier for compound controls. Retain the original command, show the latched state and clear it on cancel or mode change.','Enter the modifier and action with a long gap. Confirm only one action fires, a second press needs rearming and Cancel clears it.'],
      ['modifier-lock','Persistent modifier lock','The modifier stays armed for a series of actions. Lifting a second crate needs only another Lift.','A persistent lock can carry into a different task. Show it continuously and release on a deliberate cancel.','Arm, Lift, Lift and then Cancel. Watch the two gold slots.','Allow a persistent modifier lock for repeated actions. Keep single-shot input, show the lock and provide a simple release.','Perform three actions after one lock. Unlock with the same button and check that focus loss and leaving the activity clear the lock.'],
      ['sequential-chord','Sequential chord window','A short grace period accepts separate button presses as one command when they occur close together.','A timed sequence still excludes slower inputs. Keep an untimed latch or single button available.','Press Arm and Lift. Replay at 600 and 650 ms.','Accept a sequence within a configurable chord window alongside the original simultaneous command. Preserve an untimed alternative.','Test the exact last accepted interval, the next interval and an explicit cancellation. Confirm a stale modifier cannot activate a new action.'],
      ['simultaneous-binding','Single-button combination','The Pair command sends both parts together. It preserves the compound outcome with one accessible input.','Binding a pair consumes a control. Only group actions the player would actually want together.','Try Arm and Lift, then Pair. Only Pair sends the combined command in this mode.','Offer a dedicated binding for the compound action. Keep its cost, cooldown and outcome consistent with the separate path.','Use the dedicated key once and compare with the original chord. Check that simultaneous bindings never double the result.']
    ]
  });

  h.games.crank=([m,turns,rate],events)=>{
    let t=0,turn=0,running=false,presses=0,latest=0;
    for(const a of events){
      if(turn>=turns)break;
      const duration=a===0?1/rate:1;
      const press=a===0||a===1;
      if(press)presses++;
      if(m===2&&press)running=!running;
      if(a===3){running=false;latest=0;continue}
      const count=m===0?+press:m===1?(press?Math.round(rate*duration):0):
        m===2?(running?Math.round(rate*duration):0):press?turns:0;
      latest=Math.min(turns-turn,count);
      turn+=latest;
      t+=m===3&&press?latest/rate:duration;
      if(turn>=turns)running=false;
    }
    const title=['Tap each turn','Repeat while held','Tap to crank','One press finishes'][m];
    return {
      label:'Rescue line',goal:'Pull in '+turns+' turns. Tap models one press. Hold simulates a full second. Wait advances a second without touching the winch.',
      buttons:['Tap','Hold 1 s','Wait 1 s','Stop'],status:title+'. '+turn+' of '+turns+' turns. '+(turn===turns?'Rescued.':running?'Still cranking.':'Stopped.')+' Presses '+presses+'.',
      footer:turn===turns?'Rescued':title,measure:presses+' presses · '+turn+' of '+turns+' turns',turn,running,t,presses,
      draw(k){
        h.waves(k);
        const x=353-218*turn/turns;
        h.pier(k,68,227,1.45);
        k.line([[91,228],[x,228]],gold,4);
        k.oval(x,228,27,27,'#093342',white,14);
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2+.5;
          k.line([[x+24*Math.cos(a),228+24*Math.sin(a)],[x+30*Math.cos(a),228+30*Math.sin(a)]],red,11);
        }
        middle(k,title,228,116,365,24,white);
        h.meter(k,54,324,330,turn,turns);
        h.panel(k,435,78,246,292);
        middle(k,turn+' / '+turns,558,147,200,43,gold,740);
        middle(k,terms(rate,'turn')+' per second',558,182,214,17,white);
        middle(k,'Last move  +'+latest,558,226,194,18,mint);
        middle(k,running?'Cranking':'Stopped',558,274,200,19,white);
        middle(k,t.toFixed(2)+' s on model clock',558,327,211,17,fog);
      }
    };
  };
  scene('crank',{
    group:'Repeated input',selector:'Winch mode',question:'Can I rescue the swimmer without mashing a button?',
    controls:['Turns needed/4 24','Crank rate/2 8/ turns per s/One tap occupies one turn. Hold and Wait occupy a second.'],
    defaults:[12,4],links:['repeat','sm','ndModes','x107'],
    heading:'Separate the number of presses from the time an action takes',
    evidence:'Some games offer continuous input in place of repeated taps. A sustained hold still requires force and duration. The winch compares four rules for the same rescue. All use discrete turns. The completion option spends the remaining turn time at once. The clock reports model time, independent of how fast you operate these buttons.',
    experiment:'Tap, wait one second and hold for one second. Compare the press count, turns and clock. Finish a rescue with one press and check the elapsed time against the crank rate.',
    rows:[
      ['tap-demand','One press per action','Mapping each press to one turn gives fine control over the exact stopping point. Each additional turn adds a physical input.','A long sequence can be tiring even without a deadline. An adjustable alternative preserves the rescue.','Tap and then send Hold. Count the turns required for a full rescue.','Inventory repeated input demands in the rescue action. Keep the fine-grained path and provide a player-selected alternative.','Count required activations for a short and long task and compare with a continuous input route that reaches the same end state.'],
      ['hold-repeat','Hold instead of rapid taps','A sustained input advances at the configured rate without requiring a new tap for each turn.','Holding can itself be a barrier. Offer another route that does not require continuous pressure.','Compare Hold for one second with a single tap. Wait adds no turns.','Offer a sustained input mode for repeated actions. Keep the individual press route and cap progress at the same goal.','Release just before a repeat boundary, hold through the next one and verify that progress stops on release or cancellation.'],
      ['repeat-toggle','Latched repeat','A single tap keeps the crank moving through a wait. Another tap or Stop ends it.','A latched action can run beyond the intended goal. Stop on completion and clear it when the context changes.','Tap, Wait, Stop, Wait. Compare the last two results.','Let a press start continuous progress and a second press halt it. Keep the same action rate and a clear active indicator.','Check an early stop, goal completion, interruption and re-entry. No leftover input should start the next task.'],
      ['single-completion','Single activation to complete','One command commits to the whole repeated task. The cost in simulated time still depends on the number of turns.','Finishing the whole sequence removes the chance to stop halfway. Keep precise input for decisions made mid-action.','Tap once. At 12 turns and four per second the clock spends three seconds.','Add an opt-in single command for a repetitive non-branching sequence. Preserve cost, elapsed game time and the manual path.','Compare final state and time against uninterrupted manual play. Check that the option cannot bypass a choice or spend an extra resource.']
    ]
  });
})();
