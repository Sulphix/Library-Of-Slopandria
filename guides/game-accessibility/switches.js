// Selection, acceptance and timing. Manual scans are deterministic. The
// opt-in clock sends the very same Next actions as the manual switch.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const range=n=>Array.from({length:n},(_,i)=>i);
  function scanOptions(mode,n,ids){
    if(mode===0)return ids.map(i=>[i]);
    const split=mode===2?Math.ceil(ids.length/2):mode===3?4:n;
    const groups=[];
    if(mode===3&&ids.length===n*4){
      for(let x=0;x<n;x++)groups.push(ids.filter(i=>i%n===x));
    }else if(mode===2){
      groups.push(ids.slice(0,split),ids.slice(split));
    }else if(ids.length===4||ids.length===n){
      groups.push(...ids.map(i=>[i]));
    }else for(let i=0;i<ids.length;i+=split)groups.push(ids.slice(i,i+split));
    return groups;
  }
  h.games.scan=([m,cols,position,delay],events)=>{
    const all=range(cols*4),target=Math.round((cols*4-1)*position/100);
    let list=scanOptions(m,cols,all),i=0,miss=0,steps=0,done=false,level=1;
    for(const action of events){
      if(done)break;
      if(action===1){i=(i+1)%list.length;steps++}
      else if(action===2){list=scanOptions(m,cols,all);i=0;level=1}
      else if(list[i].length>1){list=scanOptions(m,cols,list[i]);i=0;level++}
      else if(list[i][0]===target)done=true;
      else miss++;
    }
    const sel=list[i],focus=sel.length===1?'Crate '+(sel[0]+1):'Crates '+sel.map(q=>q+1).join(', ');
    return {
      goal:'Load crate '+(target+1)+'. Choose a highlighted group or crate. Tap Next to step, or Start scan and press Enter to choose.',
      label:'Cargo deck',buttons:['Choose','Next','Top level'],auto:{index:1,delay:delay*1000},
      status:done?'Crate '+(target+1)+' loaded. '+terms(miss,'miss')+'.':focus+' highlighted. Level '+level+'. Wrong picks '+miss+'.',
      footer:done?'Cargo secured':'Find crate '+(target+1),measure:terms(steps,'step')+' · '+(steps*delay).toFixed(1)+' s of scan steps',
      finished:done,target,sel,miss,steps,level,
      draw(k){
        h.waves(k);
        const w=429/cols;
        for(const q of all){
          const x=38+q%cols*w,y=77+Math.floor(q/cols)*75;
          const hot=sel.includes(q);
          k.box(x,y,w-9,64,hot?gold:'#ede6ce',7,hot?white:navy,hot?4:2);
          k.box(x+5,y+5,w-19,54,hot?gold:'#ede6ce',5,hot?navy:'#bcb39e',hot?2.4:1);
          if(q===target){
            k.box(x+9,y+8,w-27,48,done?navy:clay,5);
          }
          middle(k,''+(q+1),x+(w-9)/2,y+41,w-26,25,q===target?white:navy,800);
        }
        h.panel(k,478,76,205,293);
        middle(k,'LOAD CRATE',580,112,166,15,fog);
        middle(k,''+(target+1),580,165,155,47,gold,760);
        middle(k,['One by one','Row then item','Split group','Column then row'][m],580,208,175,18,white);
        middle(k,done?'LOADED':'Level '+level,580,239,171,18,mint);
        k.line([[498,262],[665,262]],'#486676',1);
        middle(k,'Next every '+delay+' s',580,300,175,17,white);
        middle(k,'Wrong picks  '+miss,580,339,180,17,fog);
      }
    };
  };
  scene('scan',{
    group:'Single-switch scanning',selector:'Scan order',
    question:'Can I select any supply crate using just one switch?',
    controls:['Columns/3 6','Target along list/0 100 5/%','Scan interval/1 4 0.5/ s/Start scan moves focus at this interval. Choosing stays manual.'],
    defaults:[4,70,2],links:['scan','switch','simple'],
    heading:'Separate the scan clock from the way items are grouped',
    evidence:'Google describes automatic advance with one switch, manual advance with two, and separate selection strategies. Apple also supports grouping and point scanning. The cargo deck models four orders for the same items. Its two-stage column scan uses discrete crate centers. It omits the fine sweep of a real pointing system. The time shown multiplies Next steps by the interval and excludes your decision time.',
    experiment:'Set four columns and target 100%. Count Next presses to reach crate 16. Try a row first, then divide the remaining set in half. Use Top level to escape a wrong group.',
    rows:[
      ['linear-scan','Linear switch scan','A moving highlight offers each crate in turn. A player can choose it with one button when automatic advance is on.','A late crate can take a full pass. Shortening every dwell makes it easier to miss.','Start scan. Choose when the amber frame surrounds the red crate.','Offer single-switch linear scanning on the inventory. Keep manual stepping, a clear stop and the original item order.','Reach the last slot with a switch, miss it once and select it on the next pass. Check that leaving the scene stops the scan.'],
      ['row-scan','Row and column scan','Selecting a row first cuts the next pass down to the items in that row.','The extra decision can slow down selection near the start. A wrong row needs an escape.','Select the row containing red, then choose its crate.','Group the same items by visible row. Preserve all slots and a direct way to return to the outer scan.','Recover from a wrong row. At four columns the last slot takes six advances and two selections from the first row.'],
      ['group-scan','Recursive group scan','Each selection keeps roughly half of the highlighted candidates. The set shrinks until a single crate remains.','A group can wrap across rows. The player has to track which group still contains the target.','Choose the half containing red until only one frame remains.','Let switch users narrow the unchanged list in halves. Show every group boundary and offer a way out.','Test odd and even counts. Every selectable item must appear exactly once in the children of a group.'],
      ['axis-scan','Two-axis point scan','Picking a horizontal location fixes one coordinate before the scan offers the vertical coordinate.','Snapping to centers works for this regular grid. A free cursor also needs a fine adjustment pass.','Choose a column first. Follow its four items from top to bottom.','Offer an axis-by-axis pointing option snapped to the same grid centers. Preserve direct input.','Select all four corners by columns. Confirm a column choice alone never loads a crate.']
    ]
  });
  // An artificial stream of switch closures to compare filtering policies.
  // Time advances through named physical samples so the result is repeatable.
  h.games.filter=([m,threshold,gap,target],events)=>{
    let time=0,count=0,accepted=-Infinity,pending=false;
    const history=[];
    for(const action of events){
      const dur=[80,240,600,0,0][action];
      const start=time;time+=dur;
      let kept=true,reason='';
      if(action===3){time+=750;kept=false;reason='Wait'}
      else if(action===4){kept=false;reason='Cancel';pending=false}
      else if(m===0&&dur<threshold){kept=false;reason='Too short'}
      else if(m===1&&start-accepted<threshold){kept=false;reason='Too soon'}
      else if(m===2&&dur>=threshold){kept=false;reason='Hold ignored'}
      else if(m===3){
        if(!pending){pending=true;kept=false;reason='Armed'}
        else if(start-accepted<threshold){kept=false;reason='Too soon'}
        else pending=false;
      }
      if(kept){accepted=time;count++;reason='Counted'}
      else if(reason==='Armed')accepted=time;
      history.push({dur,start,kept,reason});
      time+=gap;
    }
    const last=h.last(history);
    const rules=['Hold at least ','Wait at least ','Release under ','Confirm after '];
    return {
      label:'Switch samples',buttons:['80 ms','240 ms','600 ms','Wait 750 ms','Cancel'],
      goal:'Ring the fog bell exactly '+target+' times. Send a sample press. Each move adds a '+gap+' ms gap.',
      status:(last?last.reason+'. ':'')+'Bell '+count+' of '+target+'. '+rules[m]+threshold+' ms.'+(pending?' Confirmation pending.':''),
      footer:count===target?'Signal matched':count>target?'Too many rings':'Signal pending',measure:'Accepted '+count+' of '+target,
      count,pending,history,
      draw(k){
        h.waves(k);h.panel(k,36,77,404,294);
        k.word('SIMULATED PRESSES',56,109,14,fog,700);
        const trace=history.length?history.slice(-5):[80,240,600].map(dur=>({dur,reason:'Sample',kept:false}));
        trace.forEach(({dur,reason,kept},i)=>{
          const y=147+i*41;
          k.word(dur?dur+' ms':'—',57,y,16,white,650);
          k.box(140,y-13,175,12,'#405f6e',5);
          if(dur)k.box(140,y-13,dur*175/600,12,kept?mint:gold,5);
          k.word(reason,419,y,15,kept?mint:white,600,'right',97);
        });
        k.word('Gap '+gap+' ms',56,351,17,mint);
        k.word(history.length?'Latest moves':'Sample lengths',420,351,15,fog,550,'right');
        const x=567;
        k.path('M514 192Q536 176 533 149C531 101 603 101 601 149Q598 176 620 192Z',count===target?mint:gold,navy,3);
        k.oval(x,198,12,10,navy);k.line([[514,192],[620,192]],navy,4);
        middle(k,count+' of '+target,x,255,194,30,white,760);
        middle(k,rules[m]+threshold+' ms',x,301,223,18,gold);
        middle(k,pending?'Armed':'Ready',x,341,190,17,white);
      }
    };
  };
  scene('filter',{
    group:'Accidental activation',selector:'Acceptance rule',
    question:'How do I keep a short accidental press from ringing the bell?',
    controls:['Threshold/100 500 20/ ms','Gap between samples/0 500 20/ ms','Rings requested/1 6'],
    defaults:[200,100,3],links:['switch','x107','x115'],
    heading:'Decide which edges of a press matter',
    evidence:'Apple separates minimum hold duration from ignoring repeats. One checks the current closure. The other checks its timing after the last accepted release. These samples are invented to test boundaries without asking anyone to press at a particular speed. The short-tap and confirmation policies are alternatives designed for this exercise.',
    experiment:'Send 80, 240 and 600 ms. Compare minimum hold with short tap. For repeat suppression, send two 240 ms samples with a 100 ms gap, then increase that gap to 200 ms.',
    rows:[
      ['acceptance-delay','Switch acceptance delay','A brief closure ends before the threshold and drops out. A sustained press can still register once.','Any minimum can also reject intentional short taps. Provide a way to turn it off.','Compare an 80 ms pulse with a 240 ms pulse at 200 ms.','Add an optional minimum closure time to the same switch action. Preserve single activation on a sustained press and a way to disable the filter.','At a 240 ms threshold reject 80 ms, accept 240 ms once, then accept 600 ms once.'],
      ['ignore-repeats','Ignore rapid reactivation','A quiet interval after an accepted release rejects nearby extra presses, regardless of how long they last.','Suppressing repeats may block a deliberate second move. Limit the filter to the selected actions.','Send two samples with the gap below the threshold. Compare the second result after widening the gap.','Offer a release-based repeat filter. Preserve the first activation and leave other buttons independent.','Replay two equal presses just below and exactly at the delay. Verify rejected presses do not restart the interval.'],
      ['short-tap','Maximum tap duration','A short release triggers the bell while a longer closure leaves it silent. A resting switch can be ignored.','Requiring a fast release creates a new timing barrier. Keep an untimed alternative.','Try a 600 ms closure and an 80 ms closure. Watch the accepted count.','Add an optional short-tap mode. Keep the original action and an untimed path. Show when a long closure cancels.','Check one pulse below, at and above the maximum. Confirm the long pulse never fires on release.'],
      ['confirm-switch','Separated confirmation presses','An initial press arms a command. A second press after the quiet interval confirms it, and Cancel clears the armed state.','An unannounced armed state can cause a much later press to commit unexpectedly. Clear it on exit.','Try two quick samples, then Wait and send another sample.','Split arming and confirming a costly action. Preserve its cost, signal pending state, expose cancel and clear on exit.','Press twice inside the quiet interval. Check the command remains pending. Cancel it, then repeat with enough time between presses.']
    ]
  });
})();
