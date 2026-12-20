// A mystery at the north pier. Evidence is derived from the visited scenes.
// Tests count reachable conclusions, not the likelihood that a reader infers one.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 sources({
   clues:['Justin Alexander · Three Clue Rule','https://thealexandrian.net/wordpress/1118/roleplaying-games/three-clue-rule'],
   inverted:['Justin Alexander · Inverting the Three Clue Rule','https://www.thealexandrian.net/creations/misc/node-design/node-design2.html'],
   revelation:['Justin Alexander · Using revelation lists','https://thealexandrian.net/wordpress/40978/roleplaying-games/random-gm-tip-using-revelation-lists'],
   nodes:['Justin Alexander · Node navigation','https://thealexandrian.net/wordpress/8176/roleplaying-games/advanced-node-based-design-part-2-node-navigation'],
   layers:['Justin Alexander · Alternative node design','https://thealexandrian.net/wordpress/8015/roleplaying-games/node-based-scenario-design-part-6-alternative-node-design'],
   gumshoe:['Pelgrane Press · GUMSHOE rules summary','https://pelgranepress.com/2017/09/29/gumshoe-rules-summary/'],
   leads:['Gareth Ryder-Hanrahan · Clues vs. leads','https://pelgranepress.com/2020/02/21/clues-vs-leads/'],
   altScenes:['Pelgrane Press · Core and alternate scenes','https://pelgranepress.com/2021/05/17/core-vs-alternate-scenes/']
 });
 const giveUp=()=>finish('stop','Call off the search','stop',false,'Mara moors the ferry. The missing launch never answers.');
 const sourcesAt=['Ledger','Watchman','Camera'];
 const sourcesText=[
   ['A receipt lists the launch at the north crane.','A night stamp records a second lift.'],
   ['“I tied her under the north crane.”','“I heard the motor twice.”'],
   ['A long shadow shows the north crane above the launch.','Two distinct bands of wet paint mark the lifting hook.']
 ];
 chapter({
   group:'Redundant evidence',prompt:'What happens if a player misses the only clue?',
   refs:'clues revelation inverted',
   note:'Justin Alexander suggests preparing multiple ways to reach a conclusion. A revelation list groups evidence by what it supports. A clue list groups it by where it lives. Providing three leads to different places can also keep exploration moving. Three is a design heuristic. This toy case counts clues and legal moves, without assuming that a player understands either.',
   experiment:'Remove the ledger, then the watchman. Follow the remaining clue. Now make all three records depend on the same closed office and see why counting them alone overstates their value.',
   fields:{
     copies:count('Available sources',1,3,3),lost:count('First sources missing',0,3,0),
     required:count('Confirmations needed',1,3,1),inside:count('Sources in the office',0,3,2),
     closed:pick('Office door',['Open','Locked'],1),style:pick('Organize by',['Place','Conclusion'],1),
     witnesses:pick('Evidence pattern',['Each site has both','One clue each','Only the ledger has both'],1),
     target:pick('Question to answer',['Where?','How many lifts?','Both'],2),
     exits:count('Destinations mentioned',1,3,3),missing:pick('Lost lead',['None','Ledger','Watchman','Camera'],1),
     linked:pick('From each stop',['Dead end','Next site','Both other sites'],1)
   },
   rows:[
     ['three-clue','Three Clue Rule','copies lost required',
       'A missing receipt needn’t end a mystery. Three independent observations can all point to the same crane, and any one can be enough to follow up.',
       'Lose the first two sources. Compare one required confirmation with two and review the remaining paths.',
       'Three clues that all depend on the same interview share a single failure point. Requiring all three also removes the safety margin.',
       'Give a required deduction several independent, discoverable clues. Keep the underlying fact fixed and let each clue support the next decision.',
       'Remove each source in turn. Verify a route still works, then test the difference between alternative evidence and mandatory corroboration.'],
     ['shared-clue-gate','Shared clue dependency','inside closed required',
       'A locked office can remove three leads at once. Moving even one witness outside gives the investigation a way around the shared obstacle.',
       'Put all sources in the locked office. Move just the camera outside and try finding the crane.',
       'Two outside sources may still depend on the same prerequisite elsewhere in the story. Trace the full route to each one.',
       'Move one route to essential evidence outside the shared lock. Keep the conclusion and the locked scene intact.',
       'Block the shared gate and confirm the independent route still supplies enough evidence. Reopen it and check both paths.'],
     ['revelation-list','Revelation list','style witnesses target',
       'A checklist organized by conclusion exposes a fact with no supporting evidence. The same records sorted by place help a writer stage each search.',
       'Read the ledger, switch between the two views and inspect which question still has no answer.',
       'The checklist records evidence found. It cannot certify that the player connected the clues or understood them.',
       'Track each discovery once and derive both the scene checklist and the conclusions it supports. Preserve all player choices.',
       'Find the same evidence in both views. Check that the fact totals agree and that removing the last source marks a missing conclusion.'],
     ['inverted-clues','Inverted Three Clue Rule','exits missing linked',
       'Several different leads can each offer somewhere to go next. Losing one leaves another direction to investigate, even when the destinations differ.',
       'Remove the ledger lead. Visit the watchman and see whether the missing destination becomes available again.',
       'An accessible place may still provide nothing useful. Here only the ledger reveals the location, so check the connections between sites.',
       'Seed several outgoing leads to different scenes. Connect those scenes so the player can recover a missed destination.',
       'Drop one opening lead at a time and inspect the remaining first moves. Trace a path from each to the necessary discovery.']
   ],
   pair:['three-clue','inverted-clues','One fact or several leads?','Read the camera evidence. Compare what you can conclude with the destinations you can visit.'],
   play:{
     endings:{found:'Crane located',stop:'Search ended'},goal:'Locate the launch',speaker:'Search team',
     start:()=>({visited:[]}),
     scene(s,o){
       const outgoing=o.lesson==='inverted-clues',index=o.lesson==='revelation-list';
       const allowed=[0,1,2].filter(i=>{
         if(outgoing)return (i<o.exits&&o.missing!==i+1)||s.visited.some(k=>o.linked===2||(o.linked===1&&i===(k+1)%3));
         if(index)return true;
         if(o.lesson==='shared-clue-gate')return !o.closed||i>=o.inside;
         return i<o.copies&&i>=o.lost;
       });
       const clues=i=>outgoing?(i===0?[0]:[]):!index?[0]:o.witnesses===0||o.witnesses===2&&!i?[0,1]:[i%2];
       const hits=[0,1].map(k=>s.visited.filter(i=>clues(i).includes(k)).length);
       const ready=index?o.target===2?hits.every(n=>n>0):hits[o.target]>0:hits[0]>=o.required;
       const choices=allowed.filter(i=>!s.visited.includes(i)).map(i=>{
         let reply=clues(i).map(k=>sourcesText[i][k]).join(' ');
         if(outgoing&&o.linked)reply+=' Follow up with '+(o.linked===1?sourcesAt[(i+1)%3]:sourcesAt.filter((_,k)=>k!==i).join(' and '))+'.';
         return act('site-'+i,'Check '+sourcesAt[i],{visited:s.visited.concat(i),reply:reply||'There is no onward lead here.'});
       });
       choices.push(finish('report',index?'File the findings':'Follow the crane lead','found',true,
        index?'You document the evidence. The harbor office accepts your report.':'The launch lies beneath the north crane. Mara catches the line.',
        {},'',ready?'':index?'Missing an answer':'Need '+o.required+(o.required===1?' clue':' clues')),giveUp());
       const track=index&&o.style?['Where','Lifts'].map((title,i)=>[title+' · '+hits[i],hits[i]?'done':'']):
        sourcesAt.map((label,i)=>[label+(allowed.includes(i)?'':outgoing?' · no lead':' · missing'),s.visited.includes(i)?'done':'']);
       const stats=[['Searched',s.visited.length],['Clues',hits[0]+hits[1]],['To visit',allowed.filter(i=>!s.visited.includes(i)).length]];
       const p=frame('Harbor office',s.reply||'“The launch is missing. Where did the crew leave her?”',choices,stats,track,
         outgoing?'Only the ledger records the berth. Other leads can point you to it.':
         index?'Review found evidence by place or by what it supports.':'A source can be investigated once. The check marks show completed searches.');
       if(index){
         p.goal=['Identify the berth','Find the number of lifts','Identify the berth and number of lifts'][o.target];
         p.text=s.reply||'The office needs a report. '+p.goal+'.';
       }
       return p;
     }
   }
 });

 chapter({
   group:'Investigative choices',prompt:'Can players miss a bonus without losing the trail?',
   refs:'gumshoe leads altScenes',
   note:'Pelgrane describes core clues as information required for progress. A lead points to another scene. Those roles can overlap. GUMSHOE grants key evidence when a relevant ability is applied in the right place. A spend can earn an extra advantage. The two stops, point costs and outcomes here belong to this short harbor mystery.',
   experiment:'Inspect the tag with no points to spare. Follow its address. Then spend a point to obtain the whistle code and check what changes at the crane.',
   fields:{
     source:pick('Relevant skill',['Read records','Read signals','Either']),
     test:pick('Discovery rule',['Suitable skill suffices','Also require a roll']),
     roll:count('Example die',1,6,2),points:count('Insight to spend',0,3,1),cost:count('Bonus cost',1,3,1),
     bonus:pick('Extra discovery',['Whistle code','Key to the cabin','Pilot’s name']),
     document:pick('Cargo tag',['Address','Explanation','Both'],0),message:pick('Pilot’s note',['Address','Explanation','Both'],1),
     essential:pick('Needed to finish',['Address','Address and explanation'],1),
     office:pick('Office',['Open','Flooded']),radio:pick('Radio hut',['Available','Abandoned']),
     both:pick('Other witness',['Knows the address','Knows only the story','Knows both'])
   },
   rows:[
     ['core-clue','Core clue','source test roll',
       'Applying a suitable skill at the right spot can reveal a required clue immediately. One poor roll no longer stops the investigation before the next scene.',
       'Read the records with a low die result. Add the roll requirement, then see which routes survive.',
       'Automatic discovery still needs a useful lead and a reason to follow it. The optional roll gate illustrates a different rule.',
       'Grant the essential address when the player applies a relevant skill. Preserve uncertainty about what the address means.',
       'Compare high and low rolls with the same skill and location. Both should reveal the address without using any bonus points.'],
     ['investigative-spend','Investigative spend','points cost bonus',
       'A scarce point can purchase an extra detail. The free clue gets you to the crane, while the bonus changes what you can do there.',
       'Read the cargo tag, then follow the address with and without buying the code. Watch the points and final response.',
       'If the purchased detail is mandatory, a player who has run out of points can no longer finish the case.',
       'Offer an optional investigative benefit after the core discovery. Preserve a complete zero-point route.',
       'Start below and exactly at the cost. Confirm one debit per bonus and an available ordinary ending on both runs.'],
     ['clue-vs-lead','Clue versus lead','document message essential',
       'An address sends you somewhere. An explanation can make the odd behavior at that destination intelligible without opening another location.',
       'Read the note before the tag. Check the address and explanation marks independently, then visit the crane.',
       'One detail can play both roles. Gating a trip on understanding every detail can make it impossible to explore a theory.',
       'Separate the lead that opens a location from the fact that explains it. Keep the destination fixed and let the reader discover either first.',
       'Test both orders, a combined record and a missing record. Confirm which fact opens travel and which changes the final action.'],
     ['alternate-scene','Alternate investigation scene','office radio both',
       'A second scene can supply the essential lead if the original route closes. A different witness gives the same address for a different reason.',
       'Flood the office and visit the radio hut. Change what the witness knows, then inspect Routes.',
       'A substitute scene only repairs the route if it supplies the information actually needed for progress.',
       'Add a second witness who can provide the same usable lead. Preserve the differences between their knowledge and the official record.',
       'Remove each source separately. With either remaining route, check that the correct next location becomes reachable.']
   ],
   pair:['clue-vs-lead','alternate-scene','New fact or new route?','Compare the signals and the tag. Track what each can open and which goal it satisfies.'],
   play:{
     endings:{home:'Found the crew',early:'Early contact',stop:'Search ended'},
     omit:{'core-clue':['early'],'clue-vs-lead':['early'],'alternate-scene':['early']},
     speaker:'Harbor inquiry',goal:'Find the crew',
     start:o=>({heard:false,read:false,address:false,reason:false,paid:false,points:o.points}),
     scene(s,o){
       const core=o.lesson==='core-clue',spend=o.lesson==='investigative-spend';
       const alternate=o.lesson==='alternate-scene',explain=o.lesson==='clue-vs-lead'&&o.essential;
       const bonus=['a whistle pattern','a cabin key','the pilot’s name'][o.bonus];
       const choices=[];
       if(s.at==='crane'){
         if(s.paid)choices.push(finish('bonus',['Whistle the pattern','Unlock the cabin','Call the pilot by name'][o.bonus],
           'early',true,'An answer comes at once. You reach the crew before the rain.'));
         choices.push(finish('look','Search the cabins','home',true,
           s.reason?'Knowing why they hid, you check the dry cabin first. There they are.':'After a long search, the last cabin opens. Everyone is safe.',
           {},'',explain&&!s.reason?'Find the reason first':''));
         if(explain&&!s.reason&&(!s.read||!s.heard))choices.push(act('back','Return for evidence',{at:'start',needResearch:true,reply:'You still need to learn why they hid.'}));
       }else{
         const research=(i,name,kind,closed=false)=>{
           const key=i?'heard':'read';
           if(s[key])return;
           const fits=o.source===2||i===o.source;
           const found=!core||fits&&(!o.test||o.roll>=4);
           const address=found&&kind!==1,reason=found&&kind!==0;
           const reply=found?[(i?'A voice answers.':'The tag is legible.'),address?'“North crane, cabin row.”':'',reason?'“They’re hiding from the rain.”':''].filter(Boolean).join(' '):
             fits?'The optional roll gate stopped discovery.':'That source has no useful record.';
           choices.push(act(i?'radio':'tag',name,{[key]:true,address:s.address||address,reason:s.reason||reason,needResearch:false,reply},
             core?fits?'Relevant skill':'Wrong specialty':'',closed?'Unavailable':''));
         };
         research(0,core?'Read the records':'Read the cargo tag',core?0:o.document,alternate&&o.office);
         if(!spend)research(1,core?'Read the signal flags':alternate?'Ask at the radio hut':'Read the pilot’s note',
           core?0:alternate?o.both:o.message,alternate&&o.radio);
         if(spend&&s.address&&!s.paid)choices.push(act('buy','Investigate further',{paid:true,points:s.points-o.cost,reply:'A margin note reveals '+bonus+'.'},
          'Spend '+o.cost,s.points<o.cost?'Insufficient insight':''));
         if(s.address&&!s.needResearch)choices.push(act('visit','Visit the north crane',{at:'crane',reply:s.reason?'Rain hammers the roof. One cabin is still dry.':'Rows of cabins stand in the rain.'}));
       }
       choices.push(giveUp());
       const note=core?'The die only matters if the optional gate is on. A 4 or higher passes.':
         spend?'The address is free. Extra insight can reveal '+bonus+'.':explain?'You need the location and an explanation.':'An address is enough to find the cabins.';
       const stats=[['Address',s.address?'Yes':'No'],[spend?'Insight':'Reason',spend?s.points:s.reason?'Yes':'No'],
        [core?'Die':'Searched',core?o.roll:Number(s.read)+Number(s.heard)]];
       return frame(s.at==='crane'?'Cabin row':'Missing crew',s.reply||'“Where did my crew go? Find them before the tide turns.”',choices,stats,
        [['Address',s.address?'done':''],...(spend?[['Bonus',s.paid?'done':'']]:explain?[['Reason',s.reason?'done':'']]:[]),
         ['Crane',s.win?'done':s.at==='crane'?'now':'']],note);
     }
   }
 });

 const spots=['Tally house','Radio hut','Pilot','Mill','Crane'];
 const reports=[
   'A tally sheet shows a shipment to the mill.',
   'A scratchy signal mentions the crane.',
   'The pilot traces a route from the mill to the crane.',
   'The miller points to his missing sacks. A track leads to the crane.',
   'Beneath the crane you see a sack with a familiar red seal.'
 ];
 chapter({
   group:'Investigation maps',prompt:'How do I keep a mystery moving when one scene closes?',
   refs:'nodes layers altScenes',
   note:'Alexander describes scenes as nodes with different ways to reach them. A funnel sends several routes through one common stop. A layered structure lets different clues carry the investigation between groups of scenes. A proactive encounter comes to the investigators. These small maps isolate the connections, with a work shift limiting travel.',
   experiment:'Visit the tally house. Compare the newly offered destinations with and without a meeting with the pilot. Then close the common meeting point and count the surviving routes.',
   fields:{
     open:pick('Starting lead',['Tally house','Radio hut','Both'],2),
     pilot:pick('Pilot',['Present','Missing']),time:count('Visits available',1,5,4),
     lateral:pick('Local links',['None','Across the docks','Both districts'],2),
     gap:pick('Missing transfer',['None','Tally to mill','Radio to crane']),
     alert:count('Attention to trigger',1,4,2),noise:count('Noise per visit',1,3,1),
     response:pick('Inspector’s action',['Supplies the location','Seals the crane','Gives a warning'])
   },
   rows:[
     ['node-funnel','Funnel structure','open pilot time',
       'Different leads converge on one indispensable conversation. The pilot controls access to the second district, regardless of which clue started the search.',
       'Visit either starting scene and meet the pilot. Remove the pilot and compare which endings remain.',
       'A single indispensable meeting is fragile. Provide another way forward if a missed scene should not stop the search.',
       'Bring several investigative leads to one briefing that unlocks the next district. Preserve the discovery order in the record.',
       'Verify every successful route passes through the briefing. Remove it and decide whether the resulting failure is intentional.'],
     ['layer-cake','Layered investigation','open lateral gap time',
       'Each district contains local links and leads into the next. A player can cross through the mill or the crane without a single mandatory briefing.',
       'Start at the tally house. Remove its link to the mill, then allow travel across the docks and try again.',
       'Extra routes help only if enough visits remain. A short deadline can turn a connected graph into an impossible task.',
       'Connect two groups of scenes with separate cross-links. Keep local exploration possible and preserve the same final evidence.',
       'Remove each transfer in turn. Trace a surviving path within the visit budget and check whether a local detour rescues the route.'],
     ['proactive-node','Proactive encounter','alert noise response time',
       'An inspector seeks the player when attention reaches a threshold. The meeting can happen at either stop without a special visit to the inspector.',
       'Make noise on each search. Watch where the inspector arrives and whether the crane becomes available.',
       'An arrival that always supplies the answer can make earlier exploration feel redundant. A warning or complication serves a different purpose.',
       'Let an inspector interrupt the search when activity attracts attention. Keep the current location and trigger the encounter once.',
       'Cross the threshold on different visits. Confirm the inspector arrives exactly once and that quiet visits below it leave the map unchanged.']
   ],
   pair:['node-funnel','layer-cake','One gate or several transfers?','Choose the tally house on the right and compare the stops available on both sides.'],
   play:{
     endings:{found:'Cargo recovered',stop:'Search ended'},speaker:'Cargo office',goal:'Find the red seal at the crane',
     start:o=>({visited:[],available:[0,1].filter(i=>o.open===2||o.open===i),attention:0,met:false,sealed:false}),
     scene(s,o){
       const funnel=o.lesson==='node-funnel',pro=o.lesson==='proactive-node';
       const choices=[];
       if(s.visited.includes(4))choices.push(finish('inspect','Inspect the seal','found',true,'It matches the missing cargo. The launch is cleared.'));
       if(s.turn<o.time&&!s.visited.includes(4))for(const i of s.available.filter(i=>!s.visited.includes(i))){
         const block=i===2&&o.pilot?'The pilot is missing':i===4&&s.sealed?'The inspector sealed the crane':'';
         const available=new Set(s.available);
         let met=s.met,sealed=s.sealed,attention=s.attention,reply=reports[i];
         if(funnel){
           if(i<2){available.add(2);reply+=' The pilot holds the district pass.'}
           if(i===2){available.add(3);available.add(4)}
         }else if(pro){
           if(i<2)available.add(3);
           if(i===3)available.add(4);
           attention+=o.noise;
           if(!met&&attention>=o.alert){
             met=true;
             reply+=' An inspector arrives. '+['She gives you the crane address.','She seals the crane.','She warns you to be quiet.'][o.response];
             if(o.response===0)available.add(4);
             if(o.response===1)sealed=true;
           }
         }else{
           if(i<2&&o.lateral)available.add(1-i);
           if(i<2&&o.gap!==i+1)available.add(i+3);
           if(i===3&&o.lateral===2)available.add(4);
           if(i<2&&o.gap===i+1)reply='The address has washed away.';
           if(i===3&&o.lateral!==2)reply='The miller has no onward lead.';
         }
         const title=spots[i];
         choices.push(act('stop-'+i,'Visit '+title,{visited:s.visited.concat(i),available:[...available],attention,met,sealed,reply},'',block,title));
       }
       choices.push(finish('stop','End the search','stop',false,'The cargo office closes for the night.'));
       const track=spots.flatMap((name,i)=>i===2&&!funnel?[]:
         [[name+(s.available.includes(i)?'':' · ?'),s.visited.includes(i)?'done':s.available.includes(i)?'now':'']]);
       const stats=[['Visits',s.visited.length+'/'+o.time],['Reached',s.available.length]];
       if(pro)stats.push(['Attention',s.attention+'/'+o.alert]);
       return frame('Missing cargo',s.reply||'“The last sack bore a red seal. Where did the launch drop it?”',choices,stats,track,
         'Gold shows known stops. A visit costs one action. Checking the seal is free.');
     }
   }
 });
})();
