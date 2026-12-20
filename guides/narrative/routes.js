// Tests of narrative architecture. Each path is a series of authored actions.
// Changing the rule replays action IDs and stops where the old path disappears.
(() => {
 'use strict';
 const {chapter,act,finish,frame,pick,count,row,sources}=window.ferry;
 sources({
   patterns:['Sam Kabo Ashwell · Standard Patterns in Choice-Based Games','https://heterogenoustasks.wordpress.com/2015/01/26/standard-patterns-in-choice-based-games/'],
   qualities:['Failbetter Games · Quality parsimony','https://www.failbettergames.com/news/narrative-snippets-parsimony-2'],
   choiceScript:['Choice of Games · Advanced ChoiceScript','https://www.choiceofgames.com/make-your-own-games/choicescript-advanced/']
 });
 const labels=['Quay','Island'];
 const lost=['Silver key','Net mender','Fog bank','Post boat','Daylight','Oar marks','Prism','Tide pool'];
 const stories=[
   'The harbormaster finds a silver key caught in the canvas. A name is scratched into its shaft.',
   'A net mender answers from under the tarpaulin. She has been asleep through the search.',
   'You walk the length of the empty breakwater. Fog erases the lights behind you.',
   'An engine knocks twice. The post boat is waiting at the far end of the pier.',
   'From the lamp room you see the sun touch a sail. Your missing crew is still moving.',
   'A trail in the dust ends at a trapdoor. Someone dragged an oar up the stairs.',
   'The beach glass splits the beam. A hundred small rainbows give away your position.',
   'The tide recedes. Every pool holds a different sliver of the moon.'
 ];
 const forks=[
   [['quay','Stay on the quay'],['isle','Take a boat to the island']],
   [['tent','Lift the tarpaulin'],['wall','Follow the breakwater']],
   [['tower','Climb the tower'],['sand','Walk the beach']],
   [['canvas','Search the canvas'],['call','Call into the dark']],
   [['walk','Keep walking'],['horn','Signal with a horn']],
   [['view','Look out to sea'],['floor','Inspect the floor']],
   [['glass','Hold a shard to the beam'],['pool','Wait for the ebb']]
 ];
 const treeScenes=['Choose your search area.','Water laps beneath the quay.','You land on the little island.',
   'The tarpaulin shivers.','Fog thickens over the stones.','A last stair. Then the lamp room.','A bright stone. A cluster of pools.'];
 chapter({
   group:'Route architecture',prompt:'How can the same number of decisions produce eight endings or just one successful path?',
   refs:'patterns delayed',note:'Ashwell calls a branching tree with few or no joins a time cave. A deadly gauntlet ends most deviations early. A sorting hat uses early decisions to assign a longer route. These describe shapes a writer can combine. Our three forks have eight leaves only when every fork is open.',
   experiment:'Open Routes in each study. Take one action, then choose Keep my choices so far. Compare how many endings disappear with how many full sequences remain.',
   fields:{
     dock:pick('Starting access',['Both areas','Quay only','Island only']),
     shelter:pick('Structure on site',['Open','Tower closed','Canvas roped off','Both closed']),
     tide:pick('Waterline',['Low','High']),
     checks:count('Inspections',1,3,3),grace:count('Mistakes forgiven',0,2,0),hint:pick('Checklist',['None','Current check','All checks'],1),
     prior:count('Pilot credits',0,2,0),cutoff:count('Credits to qualify',1,5,2),show:pick('Assignment preview',['Private','Show credits','Show both paths'],2)
   },
   rows:[
     ['time-cave','Time cave','dock shelter tide',
       'Every fork leads into its own scene. No two paths meet again, so a short playthrough can leave most of the story unseen.',
       'Choose the island, then compare the four remaining endings in Routes with the full set of eight.',
       'Every extra binary layer doubles the leaves if nothing merges. Each leaf still needs a reason to exist.',
       'Give a short exploration scene two distinct exits per stop. Preserve the starting question and carry each branch to a different discovery.',
       'Enumerate each legal sequence. With three unrestricted binary decisions expect eight distinct endings and no shared intermediate node.'],
     ['gauntlet','Deadly gauntlet','checks grace hint',
       'Every correct inspection keeps the main voyage moving. A mistake can end the attempt on the spot, leaving only one route all the way through.',
       'Reject the first check. Allow one mistake and repeat it, then inspect the goal count in Routes.',
       'An unexplained correct answer can turn a dramatic test into trial and error. The checklist makes the standards visible.',
       'Stage a short departure inspection. Preserve the order of the checks and stop the attempt as soon as the error allowance runs out.',
       'Compare a perfect run with one wrong answer at each step. Verify the last forgiven error and the next rejection.'],
     ['sorting-hat','Sorting hat structure','prior cutoff show',
       'A series of early decisions adds up to a later role. That assignment changes which scene you play, even if everyone took the same interview.',
       'Make two pilot choices and one keeper choice. Increase the cutoff by one and compare the final assignment.',
       'Players may believe the job was predetermined if they never see how their answers counted.',
       'Let several early actions assign the player to a later role. Preserve a shared interview, then give each role its own scene.',
       'Replay identical answers just below, on and above the threshold. Compare the available actions in the assigned scenes.']
   ],
   pair:['time-cave','gauntlet','Eight leaves or an early exit?','Open Routes at the start. Compare the ending names with the number of paths that meet the goal.'],
   play:{
     endings:{'time-cave':Object.fromEntries(lost.map((v,i)=>['leaf'+i,v])),gauntlet:{clear:'Cleared',halt:'Held ashore'},'sorting-hat':{pilot:'Pilot',keeper:'Keeper'}},
     start:o=>({node:0,errors:0,credits:o.prior||0,trail:[]}),
     scene(s,o){
       if(o.lesson==='time-cave'){
         const choices=(forks[s.node]||[]).flatMap(([id,label],i)=>{
           if((!s.node&&o.dock&&i!==o.dock-1)||(s.node===2&&i===0&&(o.shelter&1))||
              (s.node===1&&i===0&&(o.shelter&2))||(s.node===6&&i===1&&o.tide))return [];
           const node=2*s.node+1+i,patch={node,trail:[...s.trail,label]};
           if(node<7)return [act(id,label,patch)];
           return [finish(id,label,'leaf'+(node-7),true,stories[node-7],patch)];
         });
         const p=frame('Search party',treeScenes[s.node],choices,
           [['Forks',s.turn+'/3'],['Node',s.node+1],['Exits',s.at==='end'?0:choices.length]],
           row(['Start',...s.trail],s.turn),'Each fork has its own scene. A high tide hides the pools.');
         p.goal='Reach a discovery';
         return p;
       }
       if(o.lesson==='gauntlet'){
         const test=[
           ['A loose line trails in the water.','Coil the line','Leave it overboard'],
           ['You have one more passenger than tickets.','Ignore the count','Recount the crew'],
           ['A hatch swings in the wind.','Fasten it','Start the engine']
         ];
         const pass=[0,1,0],hints=test.map((q,i)=>q[1+pass[i]]);
         const choices=s.at==='end'?[]:test[s.turn].slice(1).map((text,i)=>{
           const errors=s.errors+Number(i!==pass[s.turn]),id='check-'+s.turn+'-'+i;
           if(errors>o.grace)return finish(id,text,'halt',false,'Mara folds the clearance papers. “Try again on the next tide.”',{errors});
           if(s.turn+1===o.checks)return finish(id,text,'clear',true,'Mara signs the papers. The ferry departs.',{errors});
           return act(id,text,{errors,reply:i===pass[s.turn]?'Passed.':'Mara corrects the fault herself.'});
         });
         const tip=s.at==='end'?'':o.hint===2?hints.slice(0,o.checks).join(' → '):o.hint?'Check · '+hints[s.turn]:'No checklist supplied.';
         const p=frame('Inspection',s.reply+' '+(test[s.turn]?.[0]||''),choices,
          [['Checked',s.turn+'/'+o.checks],['Errors',s.errors],['Allowed',o.grace]],
          row(['Line','Tickets','Hatch'].slice(0,o.checks),s.turn),tip);
         p.goal='Pass the inspection';return p;
       }
       const tests=[
         ['Whose watch will you cover?','Take the wheel','Trim the wicks'],
         ['Which tool will you mend?','Fix the compass','Polish the mirror'],
         ['Which skill will you teach?','Read the current','Signal with light']
       ];
       const role=s.credits>=o.cutoff?'pilot':'keeper';
       const choices=s.turn<3?tests[s.turn].slice(1).map((label,i)=>act('job-'+s.turn+'-'+i,label,
         {credits:s.credits+(i===0?1:0)},o.show?i?'Keeper practice':'+1 pilot credit':'')):
         role==='pilot'?[finish('steer','Steer into the channel','pilot',true,'You take the wheel. The keeper salutes from the tower.')]:
           [finish('shine','Raise the lantern','keeper',true,'You swing the beam across the harbor. The new pilot answers.')];
       const p=frame(s.turn<3?'Apprenticeship':'New orders',tests[s.turn]?.[0]||'Mara assigns you to work as '+role+'.',choices,
         [['Tasks',Math.min(3,s.turn)+'/3'],['Credits',o.show?s.credits:'?'],['Pilot at',o.show===2?o.cutoff:'?']],
         row(['Watch','Tools','Teaching','Posting'],s.turn),o.show===2?'Reach the threshold to become pilot. Otherwise keep the light.':'');
       p.goal='Complete the assigned duty';return p;
     }
   }
 });

 chapter({
   group:'A changing world',prompt:'Can a place feel different when the story brings me back?',
   refs:'patterns story qualities',note:'A loop can remember new abilities across otherwise identical mornings. Floating modules use world conditions to offer independent scenes. A quest can instead organize choices into local clusters with only a few exits. The island stories below end after a fixed number of watches so their legal routes can be counted.',
   experiment:'Learn a signal on the first watch. Check what remains on the next watch. Compare a returning routine with a job board whose available scenes depend on your supplies.',
   fields:{
     mornings:count('Mornings',2,5,3),memory:pick('What survives',['Neither skill','Signals only','Both skills'],2),known:pick('Already learned',['Neither','Signal','Knot']),
     rope:count('Lengths of rope',0,2,0),light:count('Lamp oil',0,2,1),shifts:count('Available watches',2,4,3),
     start:pick('Landing spot',['Quay','Island']),link:pick('Footbridge',['Closed','Eastbound','Both ways'],2),turns:count('Time for actions',2,5,4)
   },
   rows:[
     ['loop-grow','Loop and grow','mornings memory known',
       'The watch starts over, but techniques learned yesterday can unlock a new response. An identical greeting now presents a different decision.',
       'Learn the signal, then the knot. On the third morning choose the rescue. Try again with one memory rule removed.',
       'A time loop stalls if every useful change resets. A shorter loop or a starting skill can make the rescue impossible or immediate.',
       'Repeat a morning routine while carrying selected discoveries into the next attempt. Keep the start of each day recognizable and cap retries.',
       'Compare each return with the first menu. Verify which facts persist, which reset and whether the goal still fits the available mornings.'],
     ['floating-modules','Floating modules','rope light shifts',
       'Independent scenes enter and leave the menu as supplies change. You can arrive at the rescue without following a fixed sequence of errands.',
       'Trade oil for rope and watch which opportunities vanish. Restore oil to bring the rescue back.',
       'A scene available in many orders cannot assume the player visited any one earlier scene.',
       'Build interchangeable encounters from current supplies. Preserve the same rescue cost regardless of which encounter earned each resource.',
       'Take the errands in both orders. At equal inventories expect the same eligible scenes and verify that spending removes an option.'],
     ['quest-cluster','Quest clusters','start link turns',
       'Several choices share a location. A narrow connection leads to a second cluster of scenes, so the route through the quest depends on where you are.',
       'Search for a key at the quay. Cross to the island and open the chest. Compare the options on each side of the footbridge.',
       'A one-way crossing can strand a player who left an essential item behind. The skiff always provides a way out.',
       'Group local choices around two linked places. Preserve location and inventory through the crossing and provide an exit on each side.',
       'Try crossing before and after finding the key. Test each direction separately and confirm the fallback remains reachable.']
   ],
   pair:['loop-grow','floating-modules','Return or recombine?','Compare the first objective and the two resource requirements. Open Routes for the resulting paths.'],
   play:{
     endings:{rescued:'Safe ashore',late:'Watch ended',leave:'Left by skiff'},
     goal:'Bring the stranded crew home',
     start:o=>({signal:o.known===1,knot:o.known===2,rope:o.rope,light:o.light,place:o.start,key:false}),
     scene(s,o){
       const loop=o.lesson==='loop-grow',board=o.lesson==='floating-modules';
       const limit=loop?o.mornings:board?o.shifts:o.turns;
       const next=(id,label,change,hint='')=>s.turn+1>=limit?
         finish(id,label,'late',false,'The last watch ends. A blue flag still flutters from the rocks.',change,hint):
         act(id,label,change,hint);
       const choices=[],turn=Math.min(limit,s.turn+1);
       const progress=[loop?'Morning':'Watch',turn+'/'+limit];
       const saved='The crew steps onto dry boards. Mara counts every face twice.';
       if(loop){
         const remember=(id,name,signal,knot)=>next(id,name,{signal:o.memory>=1&&signal,knot:o.memory===2&&knot,
          reply:'The dream repeats. '+(o.memory===0?'The lesson is gone.':o.memory===1&&knot?'You forget how to tie the knot.':'You remember the lesson.')});
         if(!s.signal)choices.push(remember('signal','Learn the signal',true,s.knot));
         if(!s.knot)choices.push(remember('knot','Learn the rescue knot',s.signal,true));
         if(s.knot&&s.signal)choices.push(finish('rescue','Signal and throw the rope','rescued',true,saved));
         choices.push(finish('leave','End the dream','leave',false,'You wake alone in the skiff.'));
         return frame('The same dawn',s.reply+' “First watch,” Mara says. “Can you get them off the rocks?”',choices,
           [progress,['Signal',s.signal?'Known':'Unknown'],['Knot',s.knot?'Known':'Unknown']],
           [['Signal',s.signal?'done':''],['Knot',s.knot?'done':''],['Rescue',s.win?'done':s.knot&&s.signal?'now':'']],
           'Each lesson takes a morning. The rescue needs both skills and a morning to use them.');
       }
       if(board){
         if(s.rope&&s.light)choices.push(finish('rescue','Launch a rescue','rescued',true,saved,
          {rope:s.rope-1,light:s.light-1},'1 rope and 1 oil'));
         if(s.rope<2)choices.push(next('splice','Splice a rope',{rope:s.rope+1,reply:'A coil is ready.'},'Rope +1'));
         if(s.light<2)choices.push(next('collect','Collect spare oil',{light:s.light+1,reply:'The lamp is full.'},'Oil +1'));
         if(s.light&&s.rope<2)choices.push(next('trade','Trade one oil for rope',{rope:s.rope+1,light:s.light-1,reply:'A sailor accepts the trade.'},'Oil −1 · Rope +1'));
         choices.push(finish('leave','Leave by skiff','leave',false,'Mara watches you row away.'));
         return frame('On watch',s.reply+' Calls drift in from the rocks. Each job takes one watch.',choices,
           [progress,['Rope',s.rope],['Oil',s.light]],[], 'A rescue takes one watch, one rope and one oil. Storage holds two of each.');
       }
       if(!s.place&&!s.key)choices.push(next('search','Find the brass key',{key:true,reply:'It was behind the desk.'}));
       if(s.place)choices.push(finish('unlock','Open the rescue chest','rescued',true,saved,{},'The line is inside.',s.key?'':'Needs the quay key'));
       if(o.link===2||o.link===1&&!s.place)choices.push(next('cross',s.place?'Walk to the quay':'Walk to the island',
         {place:1-s.place,reply:'You cross the footbridge.'}));
       choices.push(finish('leave','Hire a skiff home','leave',false,'You leave the mystery of the locked chest behind.'));
       return frame(labels[s.place],s.reply+' A rescue line is locked on the island. Its key is at the quay.',choices,
         [progress,['Key',s.key?'Held':'Missing'],['Bridge',['Shut','East','Both'][o.link]]],
         [[labels[0],!s.place?'now':''],[labels[1],s.place?'now':'']], 'The island is east of the quay. Searching, crossing and opening each take a watch.');
     }
   }
 });
})();
