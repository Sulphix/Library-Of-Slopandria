// A tiny world model. Objects keep an identity across rooms, and moving,
// opening, seeing, reaching and taking are separate transitions.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 const page=(name,id)=>['Writing with Inform · '+name,'https://ganelson.github.io/inform-website/book/WI_'+id+'.html'];
 sources({
   routes:page('One-way connections','3_3'),scenery:page('Scenery','3_8'),backdrop:page('Backdrops','3_9'),
   doors:page('Doors','3_12'),locks:page('Locks and keys','3_13'),light:page('Light and darkness','3_15'),
   capacity:page('Carrying capacity','3_19'),bag:page('The player’s holdall','3_21'),conceal:page('Concealment','3_24'),
   reach:page('Reaching inside and outside','12_16'),reachRules:page('Changing reachability','12_18'),
   rules:page('Check, carry out, report','12_9'),persuasion:page('Persuasion','12_4'),
   tryAction:page('Try and try silently','7_4'),
   handling:['Inform Recipe Book · Taking, dropping, inserting and putting','https://ganelson.github.io/inform-website/book/RB_6_8.html']
 });
 const idle=()=>finish('stop','End the watch','stop',false,'The next shift takes over. Your errand is unfinished.');
 const outcome={done:'Errand complete',stop:'End of watch'};
 const rooms=['Quay','Docks','Bridge'];
 const marked=(label,yes)=>[label,yes?'done':''];
 chapter({
   group:'Rooms and their contents',prompt:'Why can I see the same landmark in two rooms?',
   refs:'routes scenery backdrop',
   note:'Inform ordinarily treats ordinary map links as reciprocal unless the author says otherwise. It distinguishes scenery, which can be described without appearing in a routine item list, from a backdrop that can exist across locations. On this pier, the painted fish is local and the foghorn can be shared. The map limits each test to a short walk.',
   experiment:'Walk east, then check whether the return action is offered. Examine the foghorn from both locations. Switch to separate horns, then repeat the exact walk and compare their remembered state.',
   fields:{
     way:pick('Return route',['None','Back to the quay','Detour via bridge'],2),
     travel:count('Movement budget',1,5,3),start:pick('Start at',['Quay','Docks']),
     shared:pick('Landmark',['Quay only','Two local horns','One shared horn'],2),
     initial:pick('Quay horn',['Silent','Sounding']),scene:pick('Painted fish',['Portable item','Fixed object','Scenery'],2),
     prose:pick('Mention in room text',['No','Yes'],1),
     clue:pick('Mark on the fish',['Gold dot','Red line','Green star'],1)
   },
   rows:[
     ['one-way-link','One-way room connection','way travel start',
       'A route out of a room need not provide a reverse action. Returning may require a longer path with a different cost.',
       'Collect a receipt at the docks. Compare a direct return with a detour and reduce the movement budget by one.',
       'A player can be stranded beyond a one-way exit. Signal the direction or provide an intentional alternative.',
       'Make a room connection directional. Preserve the destination and clearly describe the available way back.',
       'Test both directions separately. Carry an item through the route and check the return cost at the exact limit.'],
     ['backdrop','Shared backdrop','shared initial travel',
       'A landmark can belong to several rooms at once. Set the horn sounding, change location and inspect whether the same object is still active.',
       'Sound the quay horn before walking east. Compare one shared horn with two local horns in the second room.',
       'Sharing state is wrong for different devices that merely look alike. A visible landmark also need not be physically reachable.',
       'Represent a distant landmark as one object across the chosen rooms. Keep room-specific actions separate from the shared state.',
       'Change its state at the source, then inspect it elsewhere and after returning. Compare with two independent copies.'],
     ['scenery','Interactive scenery','scene prose clue',
       'A painted detail can be part of the room description and still respond to examination. It need not appear again in the list of ordinary items.',
       'Compare the room sentence with the item list. Inspect the fish and try taking it in all three modes.',
       'A hidden-from-list detail with no other mention may be impossible to discover. The explicit Examine button here gives extra help.',
       'Make a background detail examinable without duplicating it in the room list. Preserve a discoverable textual hint.',
       'Check the room text, generic list, examination and attempted pickup independently. Confirm the clue survives any change in listing policy.']
   ],
   play:{
     endings:outcome,speaker:'Pier map',
     start:o=>({loc:o.start,left:o.travel,receipt:false,horn:!!o.initial,other:false,examined:false,held:false}),
     scene(s,o){
       const choices=[],where=rooms[s.loc];
       if(o.lesson==='scenery'){
         const mark=['gold dot','red line','green star'][o.clue];
         if(!s.examined)choices.push(act('look','Examine the painted fish',{examined:true,reply:'A '+mark+' is scratched beneath the tail.'}));
         if(!s.held)choices.push(act('take','Take the fish',{held:true,reply:'It comes away in your hand.'},'',o.scene?'Part of the wall':''));
         choices.push(finish('tell','Tell Mara what you found','done',true,'Mara copies the '+mark+' into her log.',{},'',s.examined?'':'Examine it first'),idle());
         const listed=!s.held&&o.scene<2;
         const p=frame('Signal shed',s.reply||'You enter a small shed.'+(o.prose?' A wooden fish hangs over the door.':''),choices,
          [['Listed',listed?'Yes':'No'],['Can take',o.scene?'No':'Yes'],['Held',s.held?'Yes':'No']],[],
          'Room list · Oil lamp'+(listed?', painted fish':'')+'.');
         p.goal='Identify the mark on the fish';return p;
       }
       const backdrop=o.lesson==='backdrop',move=(id,name,loc)=>act(id,name,{loc,left:s.left-1,reply:'You arrive at the '+rooms[loc].toLowerCase()+'.'},'One move',s.left?'':'No moves left');
       if(!s.loc)choices.push(move('east','Walk east to the docks',1));
       else if(s.loc===2)choices.push(move('south','Return south to the quay',0));
       else if(backdrop||o.way===1)choices.push(move('west','Walk west to the quay',0));
       else if(o.way===2)choices.push(move('north','Detour north to the bridge',2));
       const stats=[['Place',where],['Moves left',s.left]];
       const track=rooms.slice(0,backdrop||o.way!==2?2:3).map((name,i)=>[name,s.loc===i?'now':'']);
       let p;
       if(backdrop){
         const present=!s.loc||o.shared!==0;
         const active=s.loc&&o.shared===1?s.other:s.horn;
         if(!s.loc&&!active)choices.unshift(act('ring','Sound the quay horn',{horn:true,reply:'The horn begins a low note.'}));
         choices.push(finish('hear','Confirm the signal at the docks','done',true,'The same low note reaches the docks.',{},
          '',s.loc!==1?'Walk to the docks':!present?'No horn here':!active?'Silent':''));
         stats.push(['Horn',!present?'Absent':active?'On':'Quiet']);
         p=frame(where,s.reply||'“Can we hear the quay horn from the docks?”',choices,stats,track,
          'The switch is at the quay. A second local horn begins silent.');
         p.goal='Hear the signal at the docks';
       }else{
         if(s.loc===1&&!s.receipt)choices.unshift(act('receipt','Collect the receipt',{receipt:true,reply:'You sign for the receipt.'}));
         if(!s.loc&&s.receipt)choices.unshift(finish('deliver','Give Mara the receipt','done',true,'Mara files the receipt.'));
         stats.push(['Receipt',s.receipt?'Held':'Missing']);
         p=frame(where,s.reply||'“Bring a receipt from the docks back to the quay.”',choices,stats,track,
           'Only movement costs a point. Once at the docks, check the available return direction.');
         p.goal='Return a receipt to the quay';
       }
       choices.push(idle());return p;
     }
   }
 });

 chapter({
   group:'Getting through a door',prompt:'Does unlocking the cabin actually open it?',
   refs:'doors locks light',
   note:'Inform represents a door between locations and can associate a particular key with a lock. A lock state and an open state answer different questions. A dark location adds another dependency. Light from a carried object can also be blocked by an opaque closed container. The matching rules and optional automatic actions here are authored for this cabin.',
   experiment:'Unlock the door, then look for the open action. Turn on the lamp, seal it inside the opaque case and check whether you can read the address.',
   fields:{
     door:pick('Cabin initially',['Locked','Unlocked','Open']),auto:pick('Try entering',['Require open door','Open if unlocked','Unlock and open'],0),
     key:pick('Key ring',['Empty','Iron','Brass','Both'],2),match:pick('Matching key',['Iron','Brass'],1),
     inspect:pick('Key markings',['None','Reveal the match'],1),light:pick('Cabin light',['Dark','Lit']),
     lamp:pick('Lantern',['Unavailable','Unlit','Lit'],2),case:pick('Lantern case',['Open','Opaque and closed','Clear and closed'],1)
   },
   rows:[
     ['door-state','Door state','door auto key',
       'A lock can be released while the door stays shut. Treating unlocking, opening and crossing as distinct actions makes the intermediate state visible.',
       'Unlock the cabin. Check the door strip before trying to cross. Compare with automatic entry.',
       'Extra steps are useful only if the distinction matters. A routine door can often open as part of movement.',
       'Track locked, closed and open states across a doorway. Preserve the same destination and allow documented shortcuts.',
       'Try entering at each state with and without a valid key. A closed gate must never allow a free crossing.'],
     ['matching-key','Matching keys','key match inspect',
       'Having a key and having the key for this lock are different facts. A specific pairing creates a puzzle that survives changes in inventory size.',
       'Carry both keys. Compare trying each with and without the matching mark revealed.',
       'When many keys look alike, forcing the player to try every key by hand can become busywork.',
       'Pair a key with its intended lock. Keep other keys untouched and describe a mismatch without changing the door.',
       'Test no key, each key alone and both. The wrong key must neither unlock nor consume the right one.'],
     ['light-scope','Light and darkness','light lamp case',
       'Carrying a lit lantern helps only if its light can reach the cabin. A closed opaque case can leave a bright object useless.',
       'Compare the same lit lantern inside clear and opaque cases. Open the opaque case and try reading the address again.',
       'This model has two light levels. It cannot represent reflection, weather or gradual adaptation.',
       'Compute readable objects from local light and exposed light sources. Preserve object locations as visibility changes.',
       'Test daylight and darkness. In the dark, compare a lit and unlit source in open, clear and opaque cases.']
   ],
   pair:['door-state','matching-key','Door position or key identity?','Carry a brass key and unlock the same door. Then change just the matching key.'],
   play:{
     endings:outcome,speaker:'Captain’s cabin',
     start:o=>({door:o.door,wrong:false,lit:o.lamp===2,open:!o.case}),
     scene(s,o){
       const choices=[];
       if(o.lesson==='light-scope'){
         const light=!!o.light||s.lit&&(s.open||o.case===2);
         if(!s.open&&o.lamp)choices.push(act('open','Open the case',{open:true,reply:'The case clicks open.'}));
         if(!s.lit&&o.lamp)choices.push(act('lamp','Light the lantern',{lit:true,reply:'The wick catches.'},'',s.open?'':'Open the case'));
         choices.push(finish('read','Read the cabin address','done',true,'The berth is written in fresh ink. North crane.',{},'',light?'':'Too dark'),idle());
         const p=frame('Inside the cabin',s.reply||'A small label is fixed to the desk.',choices,
          [['Room',light?'Lit':'Dark'],['Lamp',o.lamp?s.lit?'Lit':'Off':'Absent'],['Case',!o.lamp?'—':s.open?'Open':o.case===2?'Clear':'Opaque']],
          [marked('Room light',!!o.light),marked('Light escapes',s.lit&&(s.open||o.case===2)),marked('Readable',light)]);
         p.goal='Read the label';return p;
       }
       const keys=['iron','brass'],correct=!!(o.key&(1<<o.match));
       if(!s.door)keys.forEach((key,i)=>{
         if(!(o.key&(1<<i))||s.wrong&&i!==o.match)return;
         choices.push(act('unlock-'+i,'Try the '+key+' key',i===o.match?{door:1,reply:'The lock turns. The door remains closed.'}:
          {wrong:true,reply:'That key does not fit. The door stays locked.'},o.lesson==='matching-key'&&o.inspect&&i===o.match?'Matching mark':''));
       });
       if(s.door===1)choices.push(act('open','Open the door',{door:2,reply:'The door swings inward.'}));
       const can=s.door===2||s.door&&o.auto||o.auto===2&&correct;
       choices.push(finish('enter','Step inside','done',true,
        (s.door===0?'You unlock and open the door. ':s.door===1?'You open the door. ':'')+'You cross the threshold.',{door:2},
        '',can?'':s.door?'Closed':'Locked'),idle());
       const p=frame('At the cabin',s.reply||'“I left my coat in the cabin. Could you go inside?”',choices,
         [['Door',['Locked','Closed','Open'][s.door]],['Keys',['None','Iron','Brass','Both'][o.key]]],
         [marked('Unlocked',s.door>0),marked('Open',s.door===2),marked('Inside',s.win)]);
       p.goal='Enter the cabin';return p;
     }
   }
 });

 const kit=['Lamp','Chart','Rope'];
 chapter({
   group:'Object puzzles',prompt:'Why can the player examine something but still fail to take it?',
   refs:'reach reachRules conceal capacity bag',
   note:'Inform distinguishes seeing something from reaching it. A clear barrier may allow the first and prevent the second. Its holdall can make room by stowing possessions. This pack has a deliberately small limit, and the player needs all three loose items for a full load.',
   experiment:'Close the case with a transparent lid. Compare inspecting and collecting the chart. Then try packing the three supplies by hand and with the reserve bag.',
   fields:{
     cover:pick('Container',['Open tray','Clear lid','Opaque lid'],1),
     catch:pick('Catch',['Free','Jammed']),arm:pick('Distance',['Within reach','Across a gap']),
     hide:pick('Where is the chart?',['On the table','Under a coat','In Mara’s pocket'],2),
     reveal:pick('Mara volunteers it',['No','Yes']),hint:pick('Describe the hiding place',['No','Yes'],1),
     slots:count('Hand capacity',1,3,2),start:pick('Already carrying',['Nothing','Lamp','Chart'],1),
     need:count('Items requested',1,3,3),space:count('Bag capacity',0,2,1),
     policy:pick('Make room',['Manually','Stow first item','Stow last item'],1)
   },
   rows:[
     ['reachability','Visibility and reach','cover catch arm',
       'A clear lid lets the player identify the chart through the box. Reaching it requires both an open lid and a position close enough to touch.',
       'Examine through the closed clear lid. Try taking the chart. Open the box and compare with an opaque lid.',
       'A game that treats every visible object as touchable may let a player reach through glass. Do not silently hide useful scenery when it is out of reach.',
       'Give examination and pickup separate preconditions. Preserve the chart’s location while changing the lid and the player’s distance.',
       'Verify inspection through a clear closed lid, refusal through an opaque one and pickup only when open and within reach.'],
     ['concealed-object','Concealed objects','hide reveal hint',
       'An object can exist in the room without being in the ordinary list. Looking under a coat or asking the right person can make it available.',
       'Try each search action before picking up the chart. Compare finding a hidden object with Mara volunteering it.',
       'An invisible prerequisite turns a search into guesswork. Here the available actions give away the possible hiding places.',
       'Keep a concealed chart in one definite location. Preserve a discoverable hint and reveal it only when the matching search succeeds.',
       'Try each incorrect search. Then uncover and take the item. Undo both actions and verify the original concealment returns.'],
     ['carry-capacity','Carrying capacity','slots start need',
       'A limit on the objects a character can carry affects the possible deliveries. An existing item counts against the same space.',
       'Request all three objects with space for two. Raise hand capacity and check the successful routes.',
       'A simple object count treats a coil of rope like a sheet of paper. An impossible goal needs a new route or a different rule.',
       'Apply an item-count limit to the player inventory. Preserve the original contents and explain why a pickup is refused.',
       'Start one slot below and at capacity. Verify each object is counted once and that refused items stay at their origin.'],
     ['auto-stow','Automatic stowing','slots space policy',
       'A holdall can move a carried item into a bag when hands are full. The new pickup succeeds and the original item still belongs to the player.',
       'Pick up the chart, then the rope. Compare which item enters the bag under each automatic policy.',
       'Choosing an item to stow can hide the very tool the player planned to use next. Offer manual control when access matters.',
       'When a pickup would exceed hand capacity, stow an allowed item. Preserve every inventory identity and expose the move.',
       'Test both full and empty bags, then undo. Compare the hand order and contents and check that no item is lost or duplicated.']
   ],
   pair:['carry-capacity','auto-stow','Refuse or move an item?','Collect the chart and then the rope. Inspect the final item counts under both rules.'],
   play:{
     endings:outcome,speaker:'Supply locker',
     start:o=>({open:o.cover===0,near:!o.arm,examined:false,exposed:!o.hide||o.hide===2&&!!o.reveal,
       searches:[],held:o.start?[o.start-1]:[],pack:[]}),
     scene(s,o){
       const choices=[];
       if(o.lesson==='reachability'){
         const see=s.open||o.cover===1,touch=s.open&&s.near;
         if(!s.near)choices.push(act('approach','Cross the gap',{near:true,reply:'The box is within reach.'}));
         if(!s.examined)choices.push(act('read','Examine the chart',{examined:true,reply:'The page shows an abandoned berth.'},'',see?'':'Hidden by the lid'));
         if(!s.open)choices.push(act('open','Open the lid',{open:true,reply:'You lift the lid.'},'',!s.near?'Out of reach':o.catch?'Jammed':''));
         choices.push(finish('take','Take the chart','done',true,'You tuck the page into your coat.',{},'',touch?'':!s.near?'Too far':'Closed lid'),idle());
         const p=frame('At the case',s.reply||'“The chart is in the box. Can you reach it?”',choices,
           [['Visible',see?'Yes':'No'],['Reachable',touch?'Yes':'No'],['Lid',s.open?'Open':o.cover===1?'Clear':'Opaque']]);
         p.goal='Take the chart';return p;
       }
       if(o.lesson==='concealed-object'){
         if(!s.exposed)for(const [i,name] of ['Lift the coat','Ask Mara'].entries()){
           if(s.searches.includes(i))continue;
           choices.push(act('search-'+i,name,{searches:s.searches.concat(i),exposed:o.hide===i+1,reply:o.hide===i+1?
            i?'Mara hands it over.':'A folded sheet lies beneath the coat.':'No chart there.'}));
         }
         if(s.exposed)choices.push(finish('take','Take the chart','done',true,'You unfold it and find your route.'));
         choices.push(idle());
         const p=frame('Chart table',s.reply||'Mara stands by the table. A coat lies on it.',choices,
           [['Visible chart',s.exposed?'Yes':'No'],['Searches',s.searches.length]],[],o.hint&&!s.exposed?
           (o.hide===1?'A corner of paper peeks from the sleeve.':'Mara keeps touching her pocket.'):'');
         p.goal='Locate and take the chart';return p;
       }
       const bag=o.lesson==='auto-stow',room=bag&&s.pack.length<o.space,full=s.held.length>=o.slots;
       const required=kit.slice(0,o.need),done=required.every((_,i)=>s.held.includes(i)||s.pack.includes(i));
       kit.forEach((name,i)=>{
         if(s.held.includes(i)||s.pack.includes(i))return;
         const stow=full&&room&&!!o.policy;
         const index=o.policy===1?0:s.held.length-1,old=s.held[index];
         choices.push(act('pick-'+i,'Pick up '+name,{
           held:[...s.held.filter((_,k)=>!stow||k!==index),i],pack:stow?s.pack.concat(old):s.pack,
           reply:(stow?kit[old]+' goes into the bag. ':'')+name+' in hand.'
         },'',full&&!stow?'Hands full':''));
       });
       if(room&&!o.policy)for(const i of s.held){
         choices.push(act('stow-'+i,'Pack '+kit[i],{held:s.held.filter(k=>k!==i),pack:s.pack.concat(i),reply:kit[i]+' goes into the bag.'}));
       }
       choices.push(finish('carry','Deliver the supplies','done',true,'Everything requested reaches the pier.',{},'',done?'':'Missing supplies'),idle());
       const stats=[['Hands',s.held.length+'/'+o.slots],['Needed',o.need]];
       if(bag)stats.push(['Bag',s.pack.length+'/'+o.space]);
       const p=frame('Packing',s.reply||'“Bring the supplies to the pier.”',choices,stats,
        kit.map((name,i)=>[name+' · '+(s.held.includes(i)?'hand':s.pack.includes(i)?'bag':'shelf'),s.held.includes(i)||s.pack.includes(i)?'done':'']),
        'Requested · '+required.join(', ')+'.');
       p.goal='Bring all requested items';return p;
     }
   }
 });

 chapter({
   group:'Action rules',prompt:'Did the character refuse or did their attempt fail?',
   refs:'rules persuasion tryAction handling',
   note:'Inform separates checking an action from carrying it out and reporting it. Asking someone to act also involves their willingness to try. The following dispatch scenes expose those phases and let one action attempt a prerequisite. These short traces show the chosen cases, not the entire Inform processing order.',
   experiment:'Ask a willing pilot to deliver a letter from a locked cabinet. Compare the trace with an unwilling pilot facing an open cabinet. Make the letter available, then vary only the reporting style.',
   fields:{
     access:pick('Letter',['Held','On table','Locked away'],1),pre:pick('Pickup',['Explicit','Automatic'],1),
     report:pick('Successful delivery',['Receipt','Pilot’s reply','Silent']),
     willing:pick('Will Mara help?',['Refuse','If asked politely','Always'],1),style:pick('Request',['Order','Polite request'],1),
     can:pick('Can Mara reach it?',['No','Yes']),
     trace:pick('Pickup message',['Show it','Keep it silent'])
   },
   rows:[
     ['check-report','Check, carry out, report','access pre report',
       'A request can fail before the world changes. A successful delivery changes ownership once, even when the confirmation line is silent.',
       'Try sending a locked letter. Then make the letter available and change only the reporting style. Follow the completed stages.',
       'A missing success line can look like a refused action. The trace here exposes information that players often lack.',
       'Separate validation, item transfer and feedback. Preserve the delivery goal and ensure the report cannot transfer the item again.',
       'With access blocked, expect no transfer. With access allowed, compare silent and visible reports and verify identical ownership.'],
     ['implicit-action','Implicit action','access pre trace',
       'A command can attempt a smaller action first. Picking up the letter automatically saves a step, but sending must stop if pickup fails.',
       'Send a letter from the table. Hide the pickup message and compare with the explicit two-step route.',
       'Automatically taking a private object can violate the player’s intent. Ask before an implied step with important consequences.',
       'Attempt pickup as a prerequisite to sending when the player consents. Preserve the ordinary pickup checks and feedback policy.',
       'Run both the implied and explicit routes with reachable and locked letters. Compare final ownership and verify the outer action stops on failure.'],
     ['npc-persuasion','NPC persuasion and ability','willing style can',
       'A character can agree to try and still fail. Separating willingness from capability lets an inaccessible letter produce a different response from a refusal.',
       'Choose the polite request. Leave the letter out of reach and watch which stage fails. Compare refusing outright.',
       'A willingness rule as simple as politeness is a local example. Richer characters may need a motive, a promise or a competing duty.',
       'Let an NPC evaluate whether to try a requested action before testing their ability. Preserve a distinct line for refusal and failed effort.',
       'Test willingness and ability independently. Only a willing, capable helper should complete the transfer.']
   ],
   pair:['check-report','implicit-action','One step or a hidden prerequisite?','Send the letter from the table and compare the trace. Turn automatic pickup off and retry.'],
   play:{
     endings:{sent:'Letter sent',refused:'Refusal',blocked:'Action blocked'},
     omit:{'check-report':['refused'],'implicit-action':['refused']},
     goal:'Dispatch the letter',speaker:'Mailroom',
     start:o=>({held:o.access===0,stages:[],mailed:false}),
     scene(s,o){
       const npc=o.lesson==='npc-persuasion',implicit=o.lesson==='implicit-action';
       const choices=[];
       if(npc){
         const agrees=o.willing===2||o.willing===1&&o.style===1;
         const ok=agrees&&!!o.can;
         choices.push(finish('ask',o.style?'“Could you post it for me?”':'“Send this now.”',ok?'sent':agrees?'blocked':'refused',ok,
           ok?'“Done. The letter’s on the launch.”':agrees?'“I tried, but the cabinet is locked.”':'“No. Find somebody else.”',
           {mailed:ok,stages:!agrees?['Refused']:!ok?['Agreed','Blocked']:['Agreed','Reached','Sent']}));
       }else{
         const needs=!s.held,canTake=o.access===1,auto=needs&&o.pre;
         if(needs&&canTake)choices.push(act('take','Take the letter',{held:true,reply:'You pick up the letter.',stages:['Taken']}));
         const ok=s.held||!!(auto&&canTake);
         const reply=ok?(auto&&!o.trace?'You take the letter. ':'')+
           ['A receipt slides out of the slot.','“It’s on its way,” says Mara.','The room is quiet.'][o.report]:
           o.access===2?'The cabinet is locked. The letter stays put.':'Pick up the letter first.';
         const stages=[...s.stages,...auto?[canTake?'Auto pickup':'Pickup blocked']:[],
           ...ok?['Check','Transfer',o.report===2?'No report':'Report']:['Stopped']];
         choices.push(finish('send','Send the letter',ok?'sent':'blocked',ok,reply,{mailed:ok,held:false,stages}));
       }
       const body=s.at==='end'?s.stages.map(k=>[k,/Stopped|blocked|Refused|Blocked/.test(k)?'now':'done']):
        (npc?['Agree','Reach','Transfer']:['Check','Transfer','Report']).map(k=>[k,'']);
       const p=frame('Dispatch',s.reply||'The last launch is about to leave. Can you send the letter?',choices,
         [['Letter',s.mailed?'Sent':npc?o.can?'Table':'Locked':s.held?'Held':o.access===2?'Locked':'Table'],
          ['Commands',s.turn]],body,npc?'Agreement and access are independent.':'The trace records stages of the action. Silence leaves the transfer visible in the ledger.');
       return p;
     }
   }
 });
})();