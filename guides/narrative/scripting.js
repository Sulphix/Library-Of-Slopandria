// Playable, bounded examples of script control flow. They use plain JavaScript,
// not a bundled ink, ChoiceScript or Yarn interpreter.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,row}=window.ferry;
 const example=(id,fn)=>{window.guide.items.find(item=>item.id===id).run=fn};
 const stations=['Radio room','Lamp room','Lookout'];
 const orders=['Call the launch','Trim the lamp','Scan the harbor'];
 const message=['The line crackles back to life.','The wick gives a steady light.','A small blue sail appears.'];
 const station=pick('Starting order',stations);
 const mark=pick('Diversion',['No diversion','Radio','Lamp','Lookout']);
 chapter({
   group:'Script control flow',prompt:'How do I reuse a scene and get back to the right conversation?',
   refs:'manual ink flow',
   note:'Ink diverts transfer control to a destination. A tunnel saves the place to resume. Nested tunnels use a stack, returning in reverse order. Threads can contribute choices from several sections at once. These ferry scripts expose the destinations and pending returns. They do not execute in parallel.',
   experiment:'Visit the same inspection from the radio room and the lamp room. Compare the return address. In the nested version, call the tool room from the inspection and return twice.',
   fields:{
     station,mark,seal:pick('Access seal',['Valid','Expired']),
     second:pick('Second order',['Off','Lookout','Lamp room'],1),
     depth:count('Extra checks',1,3,2),
     room:pick('Tool shelf',['Fuse','Spare wick','Binoculars']),
     returnWay:pick('On clearance',['Resume saved order','Report to lookout']),
     radio:pick('Radio contribution',['Off','On'],1),lamp:pick('Lamp contribution',['Off','On'],1),
     first:pick('Gather order',['Radio first','Lamp first'])
   },
   rows:[
     ['divert-target','Divert target','station mark seal',
       'A single stored destination can send a shared scene to different places. The story transfers there immediately and leaves no pending return.',
       'Present the seal. Change the diversion and compare the destination with the empty return stack.',
       'A destination label is different from a count of visits to that destination. A broken or missing target can stop the flow.',
       'Store a validated story destination and transfer directly after clearance. Keep the shared check and avoid adding a needless menu choice.',
       'Run each target and the fallback. Inspect the next location and verify no return address remains.'],
     ['ink-tunnel','Tunnel and return','station second returnWay',
       'A reusable inspection can serve several callers. Saving the next task lets it return to the correct caller instead of one fixed exit.',
       'Choose each assignment and inspect the saved task. Complete the inspection, then try the lookout override.',
       'Every normal exit must return or deliberately transfer elsewhere. An accidental exit can strand a pending task.',
       'Call one shared inspection from multiple scenes. Resume each caller’s next action unless an explicit alternate return applies.',
       'Call from two locations. Verify each resumes its own task and the alternate return consumes the same stack entry.'],
     ['nested-tunnels','Nested return stack','station depth room',
       'An inspection can call a tool check, which can in turn call another check. Each return resumes the most recent unfinished task first.',
       'Run the checks. Watch the rightmost pending return disappear before the earlier one.',
       'A missing base case can make a recursive story grow forever. The example caps the number of checks.',
       'Nest reusable scenes with an explicit return stack and a finite stopping rule. Keep the original caller’s next action intact.',
       'Try one and three subchecks. Verify last-in-first-out returns, a final depth of zero and exactly one resumption per call.'],
     ['ink-thread','Threaded story choices','radio lamp first',
       'Independent script fragments can contribute choices to one menu. Once the player selects a choice, its own continuation takes over.',
       'Turn off the radio fragment. Reverse the gathering order and verify each remaining label still reaches its own scene.',
       'This form of threading combines authored options. It does not imply simultaneous simulation or concurrent execution.',
       'Collect options from independent story sections into one decision. Keep each destination attached to its own action and retain a default section.',
       'Disable each contributor, reverse their order and select every remaining action. Confirm unchosen continuations never run.']
   ],
   pair:['ink-tunnel','nested-tunnels','One return or a stack?','Start the first assignment in each. Check the stack after the inspection begins.'],
   play:{
     endings:{radio:'Message sent',light:'Wick lit',seen:'Sail sighted'},goal:'Complete a watch duty',
     speaker:'Duty officer',
     start:o=>({station:o.station,stack:[],checks:0}),
     scene(s,o){
       const tunnel=o.lesson==='ink-tunnel',nested=o.lesson==='nested-tunnels',thread=o.lesson==='ink-thread';
       const k=s.station,choices=[];
       let heading='Night orders',text=s.reply||'“The watch is changing. Which order will you take?”';
       if(s.at==='start'){
         if(thread){
           const fragments=o.first?[1,0]:[0,1];
           for(const n of [...fragments.filter(i=>i?o.lamp:o.radio),2])choices.push(act('order-'+n,orders[n],{station:n,at:'task',reply:'Only the selected thread continues.'},stations[n]));
         }else if(tunnel||nested){
           const more=o.second===1?2:1;
           for(const n of !nested&&o.second&&more!==k?[k,more]:[k])choices.push(act('order-'+n,stations[n],
             {at:'inspect',station:n,stack:[stations[n]],reply:'The inspector checks your permit.'},'Needs inspection'));
         }else{
           const target=o.seal?2:o.mark?o.mark-1:k;
           choices.push(act('seal','Present the seal',{station:target,at:'task',reply:o.seal?'The expired seal sends you to the lookout.':'Cleared. Go directly to the assigned station.'}));
           text='Initial destination · '+stations[k]+'. '+(o.mark?'Diversion · '+stations[o.mark-1]+'.':'No change of orders.');
         }
       }else if(s.at==='inspect'){
         heading='Inspection';
         if(nested&&s.checks<o.depth){
           const n=s.checks+1;
           choices.push(act('check-'+n,'Request check '+n+' · '+['fuse','wick','binoculars'][o.room],
            {stack:[...s.stack,n===1?'Inspection':'Check '+(n-1)],checks:n,reply:'The tool clerk begins check '+n+'.'}));
         }else{
           const last=s.stack.at(-1),more=s.stack.length>1;
           const destination=tunnel&&o.returnWay?2:k;
           choices.push(act('return','Complete this check',{stack:s.stack.slice(0,-1),at:more?'inspect':'task',station:destination,
            reply:'Return to '+(more?last:stations[destination])+'.'},'Pop one return'));
         }
       }else{
         heading=stations[k];
         choices.push(finish('do-'+k,orders[k],['radio','light','seen'][k],true,message[k]));
       }
       return frame(heading,text,choices,[['Station',stations[k]],['Stack depth',s.stack.length]],
        s.stack.map((v,i)=>[v,i===s.stack.length-1?'now':'']),s.stack.length?'Rightmost task returns first.':'No return address pending.');
     }
   }
 });

 const topics=['Ask about the wreck','Ask about the tide','Ask about the oil'];
 const lines=['“The wreck is empty.”','“High tide comes at dawn.”','“There’s oil in the locker.”'];
 const turns=count('Speaking turns',2,5,3);
 function eligible(lastTurn,turn,wait){return lastTurn===null||turn-lastTurn>=wait}
 chapter({
   group:'Revisiting choices',prompt:'What should the menu do when every ordinary reply has been used?',
   refs:'manual choiceScript options',
   note:'In ink a sticky choice can be selected again. An invisible fallback runs automatically only if no ordinary choice remains. ChoiceScript can hide or disable used options. This pier interview also demonstrates a delay measured in accepted turns and a help line that appears when few other topics are available. The final turn ends the interview in every version.',
   experiment:'Ask about the wreck. Compare a removed button, a disabled button and an available one. Exhaust both one-time topics and watch whether the closing line needs a separate click.',
   fields:{
     turns,number:count('Ordinary topics',1,3,2),keep:pick('Repeatable topic',['Wreck','Tide','Oil']),
     used:pick('After use',['Remove','Disable'],1),wait:count('Intervening choices',1,3,1),
     prior:pick('Before arrival',['No questions','Wreck just asked']),end:pick('Automatic line',['Go ashore','Stay aboard']),
     floor:count('Offer help below',1,4,2),hide:pick('Oil topic',['Included','Blocked'])
   },
   rows:[
     ['sticky-choice','Sticky choice','number keep turns',
       'A designated question survives selection while its neighbors disappear. The player can ask it again without restoring every other option.',
       'Ask about the wreck twice. Then make the tide question sticky and compare which line remains.',
       'A sticky choice can create an infinite conversation. Here the number of accepted choices limits the exchange.',
       'Keep one conversational action reusable while consuming the other questions. Preserve the remaining turn budget and a way to leave.',
       'Use the repeatable line twice and each ordinary line once. Check that the ordinary items stay consumed after a repeat.'],
     ['choice-reuse','Consumed choices','used number turns',
       'An exhausted topic can disappear or remain as a disabled reminder. Both policies consume it. The difference is what the player can still see.',
       'Ask about the wreck once. Switch between Remove and Disable without rewinding.',
       'Leaving every spent choice visible can clutter a long menu. Removing it can make the conversation history hard to reconstruct.',
       'Record consumption by action identity. Preserve one-time behavior when switching between hiding and disabling used choices.',
       'Compare legal routes in both modes. A used line must never execute again until the corresponding choice is undone.'],
     ['automatic-fallback','Invisible fallback','number turns end',
       'If the last normal choice disappears, the story can move directly to a closing line. There is no separate fallback button to select.',
       'Ask both questions. Count how many clicks lead to the end and compare with a single ordinary topic.',
       'Automatic continuation can skip a pause the reader needs. Use it only when no decision remains.',
       'Automatically continue to a valid closing scene once the last real option has been consumed. Preserve earlier choices and avoid an empty menu.',
       'Exhaust all choices in different orders. Verify the fallback runs once, without an extra input, and that reaching the turn cap is separate.'],
     ['turns-since','Turns since a scene','wait prior turns=4',
       'An exchange can cool down for a set number of player actions. The elapsed count belongs to that scene and resets on each visit.',
       'Ask about the wreck, wait once and check when the question returns. Undo the wait.',
       'Turn counts are a poor substitute for real time. Here waiting is itself an action and reading quietly costs nothing.',
       'Make a topic unavailable until a specified number of other choices have passed. Preserve its last accepted turn across saves.',
       'Test never visited, just visited, one step short and exactly due. Undo should restore the previous count.'],
     ['choice-count','Menu-size fallback','number=3 floor hide',
       'A help line can appear only when too few ordinary replies remain. It can coexist with a regular option and need never replace a full menu.',
       'Consume two topics. Raise or lower the help threshold and compare the remaining ordinary choices.',
       'The count must exclude the help line itself. Ordering mistakes can cause the fallback to count a partial menu.',
       'Generate eligible replies first, then append guidance only below the target count. Preserve all remaining ordinary actions.',
       'Test above, at and below the threshold. Compare the value before and after the help line is appended.']
   ],
   pair:['sticky-choice','choice-reuse','Available again or visibly spent?','Ask about the wreck. Compare the same button on both sides.'],
   play:{
     endings:{done:'Interview complete',cap:'Bell rang'},goal:'Finish the interview before the bell',
     start:o=>({used:[],last:o.prior?0:null}),
     scene(s,o){
       const cool=o.lesson==='turns-since',sticky=o.lesson==='sticky-choice',auto=o.lesson==='automatic-fallback',counted=o.lesson==='choice-count';
       const total=cool?1:o.number,menu=Array.from({length:total},(_,i)=>i).filter(i=>!counted||i!==2||!o.hide);
       const available=menu.filter(i=>cool?eligible(s.last,s.turn,o.wait):!s.used.includes(i)||sticky&&i===o.keep);
       const choices=[],n=s.turn+1;
       const add=(id,label,i,reply,patch,reason='')=>{
         const closing=auto&&available.length===1;
         const next=closing||n>=o.turns;
         const done=closing;
         const extra=closing?' '+(o.end?'You stay aboard.':'Mara nods. You step ashore.'):' The bell closes the interview.';
         choices.push(next?finish(id,label,done?'done':'cap',done,reply+extra,patch,'',reason):
           act(id,label,{...patch,reply},'',reason));
       };
       for(const i of menu){
         const active=available.includes(i);
         if(!active&&!(o.lesson==='choice-reuse'&&o.used)&&!cool)continue;
         add('ask-'+i,topics[i],i,lines[i],{used:[...new Set([...s.used,i])],last:n},active?'':cool?'Cooling down':'Already asked');
       }
       if(cool)add('wait','Wait a turn',-1,'A buoy taps the hull.',{});
       if(counted&&available.length<o.floor)choices.push(finish('hint','Ask for a summary','done',true,'Mara summarizes the remaining jobs.'));
       if(!auto)choices.push(finish('finish','Finish the interview','done',true,'You thank Mara and leave.'));
       const stats=[['Turns',s.turn+'/'+o.turns],['Available',available.length]];
       if(cool)stats.push(['Since topic',s.last===null?'Never':s.turn-s.last]);
       return frame('Questions at dusk',s.reply||'“What do you need to know?”',choices,stats,
        menu.map(i=>[['Wreck','Tide','Oil'][i],s.used.includes(i)?'done':'']),
        auto?'The last ordinary choice also triggers the closing line.':cool?'Wait counts as one intervening decision.':'A check marks an earlier question.');
     }
   }
 });
 example('turns-since',eligible);

 // Reproducible order for the same story, settings and number of accepted turns.
 function shuffled(n,seed,round){
   const deck=Array.from({length:n},(_,i)=>i);
   let state=(seed+1+31*round)>>>0;
   for(let i=n-1;i>0;i--){
     state=(Math.imul(state,1664525)+1013904223)>>>0;
     const j=Math.floor((state/4294967296)*(i+1));
     [deck[i],deck[j]]=[deck[j],deck[i]];
   }
   return deck;
 }
 function bestLine(lines,seen,fewestFirst){
   return lines.filter(line=>line.allowed).sort((a,b)=>
     (fewestFirst?seen[a.id]-seen[b.id]:0)||b.score-a.score||a.id-b.id)[0];
 }
 const calls=['“Still here?”','“High water tonight.”','“Mind the channel.”','“Watch the channel.”','“Time to go.”'];
 const seed=count('Sequence seed',1,99,49);
 chapter({
   group:'Selecting the next line',prompt:'How can I vary ambient dialogue without contradicting the scene?',
   refs:'manual salience',
   note:'Ink can shuffle a sequence, reshuffle it after exhaustion, fall silent or reserve a final repeating line. Yarn Spinner’s Best strategy filters failed conditions and favors higher condition complexity. Its Best Least Recently Viewed strategy first compares selection counts, then complexity. This version uses a fixed order for ties. Its seeded shuffle illustrates the policy without reproducing the engine’s random generator.',
   experiment:'Keep the seed fixed and listen past the cycle boundary. Compare the last cue with the first in the new shuffle. Then turn the tide and weather conditions on and off in the saliency examples.',
   fields:{
     seed,pool:count('Lines available',2,5,4),tail:pick('After shuffle',['Reshuffle','Fall silent','Hold final line']),
     tide:pick('Tide',['Low','High'],1),storm:pick('Storm',['No','Yes'],1),
     test:pick('Weather rule',['Tide AND storm','Tide OR storm']),
     earlier:count('Earlier storm lines',0,4,2)
   },
   rows:[
     ['shuffle-lines','Shuffled dialogue','seed pool tail',
       'Drawing each line once before reshuffling prevents repeats inside a pass. Reserving a final line gives the exchange a deliberate stopping point.',
       'Listen until the pass number changes. Hold the seed fixed and compare falling silent with reserving the last line.',
       'Two independently shuffled passes can repeat a line across the boundary. A shuffled order is also risky for lines that depend on earlier facts.',
       'Shuffle independent lines without replacement. Preserve a deterministic seed for testing and define the end-of-list policy.',
       'Check that each line appears once within a pass. Test reshuffling, silence and a reserved terminal line separately.'],
     ['saliency-complexity','Condition complexity','tide storm test',
       'A line requiring both weather facts can outrank a generic greeting. The rule’s structure provides the score after failed conditions are excluded.',
       'Lower the tide while a storm is present. Compare AND and OR with the same two facts.',
       'A syntactically complex condition can still be less relevant than a simpler one. An OR may pass more often than an AND at the same score.',
       'Filter out failed conditions, then rank passing lines by their declared complexity. Keep a generic fallback.',
       'Test every combination of facts. Compare equally scored AND and OR rules, and verify failed candidates never win.'],
     ['least-viewed','Least-viewed saliency','earlier tide storm',
       'A less-used eligible line gets a turn before an often-selected specific one. Complexity resolves ties in the selection counts.',
       'Set earlier storm lines to zero. Listen several times and track the selection counts under each line.',
       'A count of earlier selections is different from elapsed turns. A frequent line can remain behind even when it has not played recently.',
       'Among valid lines, prefer fewer prior selections before comparing specificity. Preserve the visit counts and deterministic tie policy.',
       'Give the most specific line a high count. Verify less-used eligible lines win, then check the tie when counts become equal.']
   ],
   pair:['saliency-complexity','least-viewed','Most specific or least seen?','Keep both conditions true and listen twice. Compare which line becomes current.'],
   play:{
     endings:{done:'Watch complete'},goal:'Listen through the watch',
     start:o=>({seen:[0,0,o.earlier]}),
     scene(s,o){
       const shuffle=o.lesson==='shuffle-lines',least=o.lesson==='least-viewed';
       let n,track,stats,aside;
       if(shuffle){
         const size=o.pool-Number(o.tail===2),pass=Math.floor(s.turn/size);
         const deck=shuffled(size,o.seed,pass);
         n=pass&&o.tail===1?-1:pass&&o.tail===2?o.pool-1:deck[s.turn%size];
         stats=[['Cue',s.turn+1],['Pass',pass&&o.tail?'End':pass+1],['Line',n<0?'None':n+1]];
         track=Array.from({length:o.pool},(_,i)=>['Line '+(i+1),i===n?'now':'']);
         aside='Each cue uses one turn. Matching seeds repeat the same order.';
       }else{
         const pool=[{id:0,allowed:true,score:0},{id:1,allowed:!!o.tide,score:1},
           {id:2,allowed:!!(o.test?o.tide||o.storm:o.tide&&o.storm),score:2}];
         n=bestLine(pool,s.seen,least).id;
         stats=[['Cue',s.turn+1],['Rule',least?'Least seen':'Best'],['Score',pool[n].score]];
         track=pool.map(({id,allowed})=>[['Always','High tide','Weather'][id]+(allowed?' · '+s.seen[id]:' · blocked'),n===id?'now':'']);
         aside='Numbers show previous selections. The weather line tests tide '+(o.test?'or':'and')+' storm.';
       }
       const text=n<0?'The pier falls silent.':calls[n];
       const choices=[s.turn<6?act('listen','Listen again',{seen:s.seen.map((v,k)=>v+Number(k===n))}):
         finish('end','End the watch','done',true,'The next watch takes over.')];
       return frame('Calls from the pier',text,choices,stats,track,aside);
     }
   }
 });
 example('shuffle-lines',shuffled);
 example('least-viewed',bestLine);
})();
