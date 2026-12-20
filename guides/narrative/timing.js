// Scene cues and scheduled events run on accepted commands. They never tick
// while the reader is studying a line, changing a setting or looking at Routes.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 const wi=(name,n)=>['Writing with Inform · '+name,'https://ganelson.github.io/inform-website/book/WI_'+n+'.html'];
 sources({
   perTurn:wi('Every turn','9_5'),timeDay:wi('The time of day','9_6'),
   futureCue:wi('Future events','9_11'),pastAction:wi('Actions as conditions','9_12'),
   pastState:wi('The past and perfect tenses','9_13'),continuous:wi('How many turns?','9_15'),
   sceneCue:wi('Creating a scene','10_2'),sceneRule:wi('During scenes','10_4'),
   linkScenes:wi('Linking scenes together','10_5'),concurrent:wi('More general linkages','10_6'),
   repeats:wi('Multiple beginnings and repeats','10_7'),specificEnd:wi('Multiple endings','10_8'),
   edges:wi('Why are scenes designed this way?','10_9')
 });
 const clock=n=>'18:'+String(n).padStart(2,'0');
 const report=(id,label,hit,reply,patch={},hint='')=>finish(id,label,hit?'heard':'miss',hit,reply,patch,hint);
 const begins=count('Minutes past six',0,2,1);
 chapter({
   group:'Scheduling an event',prompt:'Can a long action skip a story event that should have happened in the middle?',
   refs:'futureCue timeDay perTurn',
   note:'Inform distinguishes an event at a fixed clock time, one scheduled after a delay and a rule considered at the end of each turn. The ferry uses its own ordering. A command lasts one or more minutes. After it resolves, the game checks whether a signal fell anywhere in that interval. You can hear it only while at the radio. Reading the text costs no time.',
   experiment:'Try the long job as the first action and compare its end time with the signal. Undo and remain by the radio. For a relative signal, first make the call, then repeat the same comparison with the delay measured in turns.',
   fields:{
     begins,bell:count('Signal minute past six',3,6,4),job:count('Minutes hauling',2,5,4),
     unit:pick('Delay unit',['Minutes','Commands']),delay:count('Delay after call',1,4,3),
     interval:count('Check every N turns',1,3,1),tune:pick('Receiver',['Pier','Cabin']),
     room:pick('Start in',['Pier','Cabin'],1)
   },
   rows:[
     ['fixed-time-event','Fixed-time event','begins bell job',
       'A message is due at a particular time regardless of what the player is doing. Checking the interval covered by a job catches a signal even when the clock jumps past it.',
       'Haul the rope for four minutes. Compare the signal time with the time when you return. Undo and wait by the radio instead.',
       'Catching a crossed time does not decide which activity takes priority. Here the radio is unattended for the whole hauling interval, including its final minute.',
       'Schedule a story event at a fixed in-world time. Preserve variable action durations and handle crossing the scheduled time once, including exact equality.',
       'Finish an action before, at and after the target. Verify the signal fires exactly once and only somebody present hears it.','absolute clock time scheduled event timer'],
     ['relative-event','Delayed event','delay unit job begins',
       'An answer scheduled after a call moves with the call. A job that costs four minutes can count as just one command, so the unit of delay determines when the answer comes.',
       'Call now or wait before calling. Haul the rope immediately after the call. Change the unit from minutes to commands.',
       'A delay measured in commands may feel inconsistent if one choice covers a much longer stretch of story time than another.',
       'Anchor a reply to the completion of a triggering action. Choose a clock or accepted-command delay explicitly. Preserve that anchor through intervening tasks.',
       'Vary the trigger time and the cost of the next task. Verify an unrequested reply never fires and the request itself does not consume any of the delay.','relative timer event queue'],
     ['every-turn','Every-turn rule','room tune interval',
       'A rule can check the player’s location after every action. Entering the receiver room on a check turn lets the player hear the signal immediately.',
       'Walk to the other room and back. Compare the messages with a receiver in the cabin and a check every second turn.',
       'Routine messages can drown out unique lines. A check after movement uses the destination, which may surprise a player expecting the previous room.',
       'Run a recurring world rule after each accepted turn. Gate the message by location and cadence while preserving the original action response.',
       'Start away from the receiver. Enter on a check turn, stay and then leave. Confirm no tick runs while reading, before the first command or after the final turn.','turn hook world tick ambient reminder']
   ],
   pair:['fixed-time-event','relative-event','Calendar time or a delay?','Compare the scheduled time before you make the call. Watch what happens to it after a one-minute wait.'],
   play:{
     endings:{heard:'Signal heard',miss:'Signal missed'},goal:'Hear the signal',speaker:'Radio operator',
     start:o=>({now:o.begins,where:o.room,hits:0,log:[],armed:o.lesson==='fixed-time-event',due:o.bell}),
     scene(s,o){
       if(o.lesson==='every-turn'){
         const places=['Pier','Cabin'],n=s.turn+1;
         const move=(id,label,where)=>{
           const sounds=n%o.interval===0,hit=sounds&&where===o.tune;
           const hits=s.hits+Number(hit);
           const reply=(where===s.where?'You wait.':'You enter the '+places[where].toLowerCase()+'.')+
            (hit?' A voice crackles from the receiver.':sounds?' The signal plays in the other room.':' No signal yet.');
           const update={where,hits,log:s.log.concat(hit?'Heard':sounds?'Missed':'Quiet')};
           return n===4?report(id,label,hits>0,reply,update):act(id,label,{...update,reply});
         };
         return frame(places[s.where],s.reply||'Four turns until the watch ends.',
           [move('stay','Stay here',s.where),move('move','Move to the '+places[1-s.where].toLowerCase(),1-s.where)],
           [['Turn',s.turn+'/4'],['Receiver',places[o.tune]],['Heard',s.hits]],
           s.log.map((name,i)=>[(i+1)+' · '+name,'done']),'Position is sampled after movement.');
       }
       const byTurn=o.lesson==='relative-event'&&o.unit,choices=[];
       if(!s.armed){
         const now=s.now+1,due=(byTurn?s.turn+1:now)+o.delay;
         choices.push(act('call','Call the fleet',{armed:true,due,now,reply:'“Stand by for a reply.”'},'1 min'));
         if(s.turn<2)choices.push(act('wait','Wait before calling',{now,reply:'The radio is silent.'},'1 min'));
       }else{
         for(const work of [false,true]){
           const id=work?'haul':'wait',label=work?'Haul the rope outside':'Wait by the radio';
           const elapsed=work?o.job:1,now=s.now+elapsed,hint=elapsed+' min';
           const reached=(byTurn?s.turn+1:now)>=s.due;
           const update={now,log:s.log.concat(hint)};
           const reachedAt=byTurn?'turn '+s.due:clock(s.due);
           choices.push(reached?report(id,label,!work,work?
             'A call came at '+reachedAt+'. You were still outside.':'At '+reachedAt+' the fleet calls. You copy the message.',update,hint):
             act(id,label,{...update,reply:work?'The rope is in. No call yet.':'You listen to the static.'},hint));
         }
       }
       const due=!s.armed?'—':byTurn?'Turn '+s.due:clock(s.due);
       return frame('Radio watch',s.reply||(s.armed?'A signal is due from the fleet.':'The fleet will reply only after you call.'),choices,
        [['Time',clock(s.now)],['Turn',s.turn],['Due',due]],
        s.log.map((label,i)=>['+'+label,'done']),byTurn?'Each choice after the call counts once.':'The clock advances by the cost of each action.');
     }
   }
 });

 chapter({
   group:'Remembering a condition',prompt:'Does the lantern have to stay lit or is it enough that I lit it once?',
   refs:'pastAction pastState continuous',
   note:'Inform distinguishes prior actions, past conditions and continuous duration. Those tests can disagree. The lantern here records light after each choice and checks exactly those samples. This convention is stated because engines can sample a condition at different points in a turn. Closing the shutter interrupts the streak but preserves earlier observations.',
   experiment:'Open the shutter, wait and close it. Compare the current state with what has been true before. In the duration study, interrupt the light and reopen it before the end of the watch.',
   fields:{
     lit:pick('Initial shutter',['Closed','Open']),
     memory:pick('Qualification',['Open now','Open at any time','You opened it'],1),
     length:count('Watch length',3,5,4),need:count('Required samples',2,4,3),
     match:pick('Count',['Consecutive','All lit turns','Exact streak only'])
   },
   rows:[
     ['past-condition','Past state and past action','memory lit length',
       'Finding an open shutter is different from opening it yourself. Closing it later changes the present state while leaving both kinds of history intact.',
       'Start with the shutter open, close it and end the watch. Compare ever being open with having performed the opening action.',
       'An object can be changed by another character. Remembering only the resulting state cannot identify who caused it.',
       'Separate current object state, a remembered past condition and the player’s own successful action. Preserve the initial state and its provenance.',
       'Start open without an action, close the shutter and reopen it. Verify the three tests return the intended results after each step and after undo.','ever true has done before history flags'],
     ['sustained-condition','Continuous duration','need match length=5',
       'A signal that requires uninterrupted light should lose its streak when the shutter closes. The accumulated number of bright turns remains intact.',
       'Open, close and reopen. Check both counters. Wait past the target and compare the exact streak with a minimum streak.',
       'Counting only at command boundaries misses changes inside a command. An exact threshold may also expire before a player can act on it.',
       'Track the length of an uninterrupted condition separately from the total number of true samples. Preserve the specified sampling phase and choose exact or minimum duration explicitly.',
       'Interrupt one turn short, resume and cross the target. Compare the exact and minimum rules one turn after the threshold and inspect the reset.','consecutive turns streak threshold duration']
   ],
   play:{
     endings:{heard:'Signal accepted',miss:'Signal rejected'},goal:'Meet the signal rule at checkout',speaker:'Lookout',
     start:o=>({open:!!o.lit,ever:!!o.lit,caused:false,total:0,streak:0,log:[]}),
     scene(s,o){
       const history=o.lesson==='past-condition',choices=[];
       const ok=history?[s.open,s.ever,s.caused][o.memory]:[s.streak>=o.need,s.total>=o.need,s.streak===o.need][o.match];
       const condition=history?['Open now','Open at any time','Opened by you'][o.memory]:
        ['Continuous light ≥ ','All bright turns ≥ ','Current streak = '][o.match]+o.need;
       if(s.turn<o.length){
         for(const toggle of [true,false]){
           const open=toggle?!s.open:s.open;
           const patch={open,ever:s.ever||open,caused:s.caused||toggle&&open,total:s.total+Number(open),
             streak:open?s.streak+1:0,log:s.log.concat(open?'Light':'Dark'),reply:open?'Light crosses the water.':'The cabin goes dark.'};
           choices.push(act(toggle?'toggle':'wait',toggle?s.open?'Close the shutter':'Open the shutter':'Wait one turn',patch));
         }
       }
       choices.push(report('check','End watch and check',ok,ok?'The lookout confirms your signal.':'The lookout needed a different signal.'));
       const stats=history?[['Now',s.open?'Open':'Shut'],['Ever open',s.ever?'Yes':'No'],['By you',s.caused?'Yes':'No']]:
         [['Streak',s.streak],['Total light',s.total],['Rule met',ok?'Yes':'No']];
       return frame('Lantern watch',s.reply||'The lookout waits for a signal.',choices,stats,
         s.log.map((label,i)=>[i+1+' · '+label,'done']),condition+' · '+s.log.length+'/'+o.length+' turns used.');
     }
   }
 });

 // A scene is active on [start, end). Its ending is also a possible cue.
 // The player can wait or make a single attempt at any point in the schedule.
 function intervals(arrival,stay,period,repeats,horizon){
   const spans=[];
   if(period<=0)throw Error('The schedule must advance.');
   for(let start=arrival;start<=horizon;start+=period){
     spans.push([start,start+stay]);
     if(!repeats)break;
   }
   return spans;
 }
 const includes=(spans,t)=>spans.some(([a,b])=>t>=a&&t<b);
 const windowLabel=([a,b])=>a+1===b?'Watch '+a:'Watches '+a+'–'+(b-1);
 chapter({
   group:'Scene boundaries',prompt:'Can two story scenes be active at once without turning every action into a special case?',
   refs:'sceneCue sceneRule linkScenes concurrent repeats edges',
   note:'Inform gives scenes start and end conditions. Rules can be limited to a scene, two scenes can overlap, and a later one can start as another ends. By default scenes occur once. These harbor schedules count the opening watch as active and the closing watch as inactive. An attempt uses the rules in effect when it begins.',
   experiment:'Watch the ferry enter and leave. Compare a ticket desk that opens at arrival with one that opens at departure. Then make the ferry recur and miss its first stop on purpose.',
   fields:{
     arrival:count('First arrival',0,3,1),stay:count('Watches at pier',1,3,2),
     permit:pick('Allowed',['While docked','While absent']),
     opens:count('Ticket desk opens',0,4,2),duration:count('Desk hours in watches',1,3,2),
     link:pick('Clerk starts',['At arrival','At departure'],1),lag:count('Additional delay',0,2,0),
     cycle:pick('Service',['One visit','Repeat'],1),gap:count('Watches away',1,3,1),
     access:count('Passenger arrives',0,5,3)
   },
   rows:[
     ['during-scene','Scene-specific rule','arrival stay permit',
       'A single rule can restrict an action for the duration of a scene. The gate can be passable while the ferry is docked or while it is away.',
       'Try the gate before arrival, while docked and at departure. Reverse the permission without moving the ferry.',
       'A condition that lingers one turn too long can block an unrelated scene. Decide when to sample a boundary and apply that rule consistently.',
       'Scope a temporary action rule to the active scene. Preserve the underlying travel command and its ordinary behavior before and after the scene.',
       'Attempt the same action one turn before entry, on entry, just before exit and immediately afterward. Reverse the permission and repeat.','scene constraint temporary rule'],
     ['linked-scenes','Linked scenes','arrival stay link lag',
       'A clerk can start work when the ferry departs. If the ferry stays longer, the next scene moves with its exit instead of being tied to a second independent clock.',
       'Add a watch to the ferry’s stay. Compare a clerk linked to departure with one linked to arrival.',
       'A successor never starts if its predecessor never reaches the chosen cue. A long chain needs a way to diagnose that missing event.',
       'Anchor the next scene to the beginning or end of its predecessor. Preserve its own duration, any explicit delay and the cause of the transition.',
       'Move the predecessor’s entry and exit independently. Verify the successor follows only its selected cue, including a zero-delay handoff.','scene transition cue dependency'],
     ['concurrent-scenes','Concurrent scenes','arrival stay opens duration',
       'The ferry and the ticket desk can run on separate schedules. Only their overlap allows a passenger to buy a ticket and board immediately.',
       'Watch the two rows. Try boarding when just one is active. Move the desk opening to the ferry’s departure and see whether an overlap remains.',
       'An overlap can shrink to nothing. A long story may need another way through when two independent schedules fail to meet.',
       'Run two independent scenes concurrently. Let a joint action require both scenes while preserving each scene’s own duration and other effects.',
       'Cover neither scene active, each one alone and both together. Verify that ending one does not end the other, and count the watches in their overlap.','parallel simultaneous scenes overlapping windows'],
     ['recurring-scene','Recurring scene','arrival stay cycle gap access',
       'A repeating service lets a late passenger catch the next ferry. A one-time visit ends permanently even if the same conditions return.',
       'Start after the first departure. Wait for the next arrival, then switch to a single visit. Change the gap between boats.',
       'Repeating a scene can also repeat one-time rewards or introductions. Mark which effects should reset on each visit.',
       'Schedule a recurring arrival and departure with a real interval between visits. Preserve a player’s prior decisions and separate recurring effects from one-time rewards.',
       'Start late, miss a visit and catch the next one. Disable recurrence and confirm only the original interval remains. Test both boundary watches.','recurring event periodic schedule']
   ],
   pair:['linked-scenes','concurrent-scenes','Linked or independent?','Move the arrival. Does the ticket desk shift with the ferry or keep its own hours?'],
   play:{
     endings:{heard:'Passage granted',miss:'Missed the window'},speaker:'Pier keeper',
     start:o=>({now:o.lesson==='recurring-scene'?o.access:0}),
     scene(s,o){
       const linked=o.lesson==='linked-scenes',joint=o.lesson==='concurrent-scenes',again=o.lesson==='recurring-scene';
       const t=s.now,close=o.arrival+o.stay,period=o.stay+o.gap,horizon=9;
       const ferry=intervals(o.arrival,o.stay,period,again&&o.cycle,horizon);
       const opens=linked?(o.link?close:o.arrival)+o.lag:o.opens;
       const desk=[[opens,opens+o.duration]];
       const docked=includes(ferry,t),working=includes(desk,t);
       const pass=linked?working:joint?working&&docked:again?docked:docked!==!!o.permit;
       const task=linked?'Collect a ticket':joint?'Buy a ticket and board':again?'Board the ferry':'Pass the gate';
       const why=pass?'The keeper waves you through.':(linked||joint)&&!working?'The clerk is off duty.':
          !docked?'The ferry is away.':'The gate is barred while the ferry is docked.';
       const choices=[report('try',task,pass,why)];
       if(t<horizon)choices.push(act('wait','Wait one watch',{now:t+1}));
       const stats=[['Watch',t],['Ferry',docked?'Docked':'Away']];
       const describe=(prefix,spans)=>spans.map(([a,b])=>[prefix+' · '+windowLabel([a,b]),t>=b?'done':t>=a?'now':'']);
       const track=describe('Ferry',ferry);
       if(joint||linked){
         stats.push(['Desk',working?'Open':'Shut']);
         track.push(...describe('Desk',desk));
       }
       const text=linked?'The clerk starts '+(o.lag?o.lag+' '+(o.lag===1?'watch':'watches')+' after ':'at ')+
          (o.link?'departure.':'arrival.'):joint?'Boarding needs a clerk and a boat.':again?'The passenger needs the next available boat.':
          'The gate opens while the ferry is '+(o.permit?'away.':'docked.');
       const p=frame('Pier timetable',text,choices,stats,track,'The final watch is '+horizon+'. Highlighted intervals are active now.');
       p.goal=task;return p;
     }
   }
 });
 window.guide.items.find(i=>i.id==='recurring-scene').run=intervals;

 chapter({
   group:'Entering and leaving a scene',prompt:'Can different events open the same scene without starting it twice?',
   refs:'repeats specificEnd edges',
   note:'Several alternative cues can lead into one scene. A scene can also end in named ways. Common cleanup runs regardless of the exit and a more specific reaction can depend on the result. The ferry office records the first opening and stamps a single outcome after the clerk closes the desk.',
   experiment:'Try the bell and the seal in different orders. Keep the desk open and test the other cue. Then resolve an inspection both ways and see which consequence belongs to every ending.',
   fields:{
     bell:pick('Bell cue',['Ignored','Can open'],1),seal:pick('Seal cue',['Ignored','Can open'],1),
     logic:pick('Opening rule',['Any valid cue','Require both']),stamp:pick('Manifest',['Expired','Valid'],1),
     lenient:pick('Clerk',['Strict','Accept a witness']),witness:pick('Witness',['Away','Present'],1),
     cleanup:pick('At every exit',['Collect the pass','Return the pass'])
   },
   rows:[
     ['alternative-cues','Multiple beginnings','bell seal logic',
       'Different arrivals can open the same conversation. Once the clerk starts work, a later cue must not create another clerk or replay the greeting.',
       'Ring the bell, then show the seal. Compare an either-or opening with one that requires both. Disable a cue and watch the start count.',
       'Treating independent cues as mandatory conditions can stall the story if one is impossible. A repeatable scene needs a separate restart rule.',
       'Offer multiple cues for the same scene. Start it once on the first qualifying cue and preserve any later valid actions without replaying the opening.',
       'Try each cue first, both orders and each disabled. Confirm one opening at most and inspect the routes when no cue can qualify.','alternative triggers multiple beginnings'],
     ['named-scene-endings','Named scene endings','stamp lenient witness cleanup',
       'The desk closes on every outcome. Recording why it closed lets a cleared passenger go to the berth while a refused one goes to the records office.',
       'Present an expired manifest. Try a witness and a more flexible clerk. Compare who receives the pass at each exit.',
       'If the next scene reads only whether the desk is closed, approval and refusal become indistinguishable. Conflicting exits also need a priority rule.',
       'Give a scene distinct named exits and one shared cleanup action. Preserve the outcome for the following scene and apply only its matching reaction.',
       'Resolve both exits, check common cleanup once each and verify that the player reaches the matching destination with no leaked permission.','scene result shared cleanup on exit']
   ],
   play:{
     endings:{
       'alternative-cues':{open:'Desk opened',closed:'Desk closed'},
       'named-scene-endings':{cleared:'Cleared',refused:'Refused'}
     },
     start:()=>({bell:false,seal:false,opens:0}),
     scene(s,o){
       const choices=[];
       if(o.lesson==='alternative-cues'){
         for(const id of ['bell','seal'])if(!s[id]){
           const bell=(s.bell||id==='bell')&&o.bell,seal=(s.seal||id==='seal')&&o.seal;
           const opens=Number(!!(o.logic?bell&&seal:bell||seal));
           const reply=s.opens?'The clerk is already here.':opens?'The clerk arrives. “Who’s next?”':'The counter is still empty.';
           choices.push(act(id,id==='bell'?'Ring the bell':'Show the seal',{[id]:true,reply,opens}));
         }
         choices.push(finish('check','Check the desk',s.opens?'open':'closed',!!s.opens,
          s.opens?'One clerk, one greeting.':'No opening condition was satisfied.'));
         const p=frame('Harbor office',s.reply||'How do we summon the clerk?',choices,
           [['Bell',s.bell?'Rung':'Quiet'],['Seal',s.seal?'Seen':'Hidden'],['Starts',s.opens]],[],
           o.logic?'Both cues must work.':'Either qualifying cue can open the desk.');
         p.goal='Open the desk once';return p;
       }
       if(!s.inspected){
         for(const use of [false,true]){
           const cleared=!!(o.stamp||use&&o.lenient&&o.witness),reply=cleared?'“Approved. Next, please.”':'“Refused. Next, please.”';
           choices.push(act(use?'testify':'show',use?'Bring a witness':'Present just the manifest',
            {inspected:true,cleared,reply},'',use&&!o.witness?'Witness absent':''));
         }
       }else{
         const where=s.cleared?'berth':'records office';
         choices.push(finish('next','Follow the clerk’s directions',s.cleared?'cleared':'refused',s.cleared,
            'You reach the '+where+'. '+(o.cleanup?'You still have the pass.':'The pass stays with the clerk.')));
       }
       const p=frame('Inspection',s.reply||'“Can I see your manifest?”',choices,
         [['Desk',s.inspected?'Closed':'Open'],['Pass',s.inspected&&!o.cleanup?'Clerk':'You'],['Exit',!s.inspected?'—':s.cleared?'Yes':'No']],
         [['Inspection',s.inspected?'done':'now'],['Cleanup',s.inspected?'done':''],['Reaction',!s.inspected?'':s.at==='end'?'done':'now']],
         (o.stamp?'Valid':'Expired')+' manifest. '+(o.lenient?'The clerk accepts a witness.':'The clerk requires a valid manifest.'));
       p.goal='Get clearance';return p;
     }
   }
 });
})();
