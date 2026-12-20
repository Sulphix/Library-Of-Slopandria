// Original harbor scenes model selected narrative rules with exposed rolls.
// Dice inputs are controlled examples. No probability is assigned to a route.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,meter,clamp,sources}=window.ferry;
 sources({
   effect:['Blades in the Dark · Effect and position trades','https://bladesinthedark.com/effect'],
   resistance:['Blades in the Dark · Resistance and armor','https://bladesinthedark.com/resistance-armor'],
   team:['Blades in the Dark · Teamwork','https://bladesinthedark.com/teamwork'],
   consequences:['Blades in the Dark · Consequences and harm','https://bladesinthedark.com/consequences-harm'],
   fortune:['Blades in the Dark · Fortune roll','https://bladesinthedark.com/fortune-roll']
 });
 const times=['First bell','Second bell','Third bell','Fourth bell','Fifth bell'];
 const bar=(n,max)=>meter(clamp(n,max),max);
 const done='A white flare rises. The crew answers from the boat.';
 const late='The current carries the boat into the fog. The search must wait until dawn.';
 chapter({
   group:'Progress and pressure',prompt:'How do I show a rescue and a rising tide competing for time?',
   refs:'clocks effect',
   note:'Blades in the Dark uses clocks to track progress against an obstacle or approaching trouble. Linked clocks represent successive obstacles. Racing clocks can finish together. Tug-of-war clocks let events undo earlier gains. These small ferry clocks cap the number of watches, expose the size of each move and use a local rule for a tie.',
   experiment:'Try a direct pull and a slower winch on a race. Compare a simultaneous finish with one segment of separation. In the linked test, check which work becomes available at the first completion.',
   fields:{
     size:count('Pull required',2,6,4),water:count('Water limit',2,7,5),swell:count('Water per watch',1,3,1),
     boost:count('Direct pull',1,3,2),cover:count('Cover to remove',1,5,3),
     shift:count('Watches',2,5,4),initial:count('Starting support',0,3,1),appeal:count('Gain from appeal',1,3,2),
     opposition:count('Loss to heckling',1,3,1),first:count('Initial delay',0,2,1),
     limit:count('Window closes at',2,6,4)
   },
   rows:[
     ['racing-clocks','Racing clocks','size water swell boost',
       'A fast rescue can also raise the water faster. Two progress tracks let a single move complete the rescue, flood the boat or do both at once.',
       'Pick two direct pulls. Set the water limit to four for a simultaneous finish, then move it one segment either way.',
       'Updating the two tracks in sequence and checking too early can erase ties. Decide what a joint finish means before resolving the action.',
       'Advance rescue progress and rising water on the same action. Preserve each track’s independent rate and author a distinct joint finish.',
       'Resolve both tracks before branching. Test a win by one, a loss by one and an exact simultaneous crossing.'],
     ['linked-clocks','Linked clocks','cover size boost shift',
       'The crew has to clear an obstruction before it can pull anyone aboard. The second track becomes actionable only after the first is full.',
       'Clear the cover twice and look for the pull action. Reduce the cover required and inspect the first gain on the second track.',
       'Splitting a single task into arbitrary stages creates extra clicks. Here the available actions change, and surplus effort never spills over.',
       'Split the rescue into two distinct obstacles. Keep the second task locked until the first is complete and make the transition visible.',
       'Check a partial first track, an exact finish and surplus effort. The second track must remain empty until its own first action.'],
     ['tug-of-war','Tug-of-war clock','initial appeal opposition shift',
       'An appeal moves the crowd toward sending a boat. A hostile reply can take support away again. Both forces act on the same issue.',
       'Ask for help twice. Try calming the second heckler first and watch the next deduction disappear.',
       'Unexplained decay looks arbitrary. A losing cycle can last forever unless the scene has a deadline or another exit.',
       'Let opposed events add and remove support on one bounded track. Preserve a clear cause for each reversal.',
       'Try a loss at zero, a protected appeal and a successful final push. Verify the track stays within bounds and the meeting ends.'],
     ['mission-window','Mission clock','limit first boost size',
       'A narrowing opportunity can close before the work is finished. Spending time on a better approach is useful only if a later move still fits.',
       'Try rigging the pulley before pulling. Compare finishing on the last watch with one fewer watch left.',
       'A countdown that advances while the player reads can punish slow reading. Here only accepted actions advance the clock.',
       'Give a rescue a visible deadline. Preserve reading time, count only accepted actions and specify what happens on the final tick.',
       'Test one action before expiry, the exact final action and an already closed window. Undo should restore the previous clock.']
   ],
   pair:['racing-clocks','mission-window','Race or fixed window?','Pull directly on both sides. Compare the work done with the amount of time or water consumed.'],
   play:{
     endings:{
       'racing-clocks':{saved:'Crew dry',tie:'Crew drenched',late:'Too late'},
       'linked-clocks':{saved:'Crew aboard',late:'Too late'},
       'mission-window':{saved:'Crew aboard',late:'Too late'},
       'tug-of-war':{saved:'Boat volunteered',late:'Meeting over'}
     },
     goal:'Complete the rescue',
     start:o=>({progress:0,water:0,delay:o.first,cover:0,support:o.initial,rigged:false,shield:false}),
     scene(s,o){
       const race=o.lesson==='racing-clocks',link=o.lesson==='linked-clocks',debate=o.lesson==='tug-of-war';
       const choices=[],stats=[],t=s.turn+1;
       let message='';
       if(debate){
         const hostile=t%2===0;
         function motion(id,name,move,protect){
           const loss=hostile&&!s.shield&&!protect?o.opposition:0;
           const support=clamp(s.support+move-loss,5);
           const patch={support,shield:protect&&!hostile};
           if(support===5)return finish(id,name,'saved',true,'A volunteer steps forward. “Take my boat.”',patch);
           if(t>=o.shift)return finish(id,name,'late',false,'The chair closes the meeting. No boat today.',patch);
           const reply=loss?'A heckler counters. Support changes by '+(support-s.support)+'.':
             protect?(hostile?'The heckle is silenced.':'The hall falls silent. The next heckle will have no effect.'):'The room listens. Support rises by '+move+'.';
           return act(id,name,{...patch,reply});
         }
         choices.push(motion('appeal','Make an appeal',o.appeal,false),motion('calm','Quiet the hecklers',0,true));
         stats.push(['Support',bar(s.support,5)],['Watch',s.turn+'/'+o.shift],['Next reply',hostile&&!s.shield?'Opposed':'Quiet']);
         const p=frame('Pier meeting',s.reply||'“We need a volunteer boat. Can you win the room?”',choices,stats,[],
          'Every even watch brings a heckle. Calm on that watch or one watch earlier. Reach five after the reply.');
         p.goal='Reach five support';return p;
       }
       if(race){
         for(const [id,name,gain,rise] of [['pull','Pull directly',o.boost,o.swell+1],['winch','Use the winch',1,o.swell]]){
           const patch={progress:clamp(s.progress+gain,o.size),water:clamp(s.water+rise,o.water)};
           const safe=patch.progress===o.size,drowned=patch.water===o.water;
           const hint='Pull +'+gain+' · Water +'+rise;
           choices.push(safe||drowned?finish(id,name,safe?drowned?'tie':'saved':'late',safe,
             safe?drowned?'The launch fills as the crew scrambles aboard. Everyone is soaked.':done:late,patch,hint):
             act(id,name,{...patch,reply:'The line draws tight. Water washes over the side.'},hint));
         }
         stats.push(['Pull',bar(s.progress,o.size)],['Water',bar(s.water,o.water)]);
         message='Both clocks advance together. A tie still saves the crew, but everyone gets soaked.';
       }else{
         const advance=(id,label,patch,hint)=>{
           const success=patch.progress>=o.size;
           const over=link?t>=o.shift:patch.delay>=o.limit;
           return success||over?finish(id,label,success?'saved':'late',success,success?done:late,patch,hint):
            act(id,label,patch,hint);
         };
         const gain=o.boost+(s.rigged?1:0);
         if(link&&s.cover<o.cover){
           const cover=clamp(s.cover+o.boost,o.cover);
           choices.push(advance('clear','Shift the cover',{cover,reply:cover===o.cover?'The line comes free.':'The cover shifts.'},'Clear +'+o.boost));
         }else if(!link&&s.delay>=o.limit)choices.push(finish('miss','Acknowledge the closed window','late',false,late));
         else{
           choices.push(advance('pull','Pull directly',{progress:clamp(s.progress+gain,o.size),delay:s.delay+1,reply:'The boat inches closer.'},'Pull +'+gain));
           if(!link&&!s.rigged)choices.push(advance('rig','Rig a pulley',{rigged:true,delay:s.delay+1,reply:'The pulley is ready.'},'Future pulls gain one'));
         }
         if(link)stats.push(['Cover',bar(s.cover,o.cover)],['Watches',s.turn+'/'+o.shift]);
         else stats.push(['Elapsed',bar(s.delay,o.limit)],['Pulley',s.rigged?'Ready':'No']);
         stats.push(['Pull',bar(s.progress,o.size)]);
         message=link?'Clear the cover, then pull. Each action takes a watch.':'A final pull on the closing watch counts. Every action takes one watch.';
       }
       return frame(times[s.turn]||'At sea',s.reply||'The launch drifts just beyond reach. A rope runs to the ferry.',choices,stats,[],message);
     }
   }
 });

 const risk=['Controlled','Risky','Desperate'],power=['Limited','Standard','Great'];
 const result=n=>n===6?'clean':n>=4?'cost':'miss';
 const dice=(k,d)=>count(k,1,6,d);
 const crates=n=>n+(n===1?' crate':' crates');
 const resolves={clean:'Clear crossing',cost:'Costly crossing',miss:'Driven back'};
 const story=n=>n===6?'The ferry clears the bar without a sound.':n>=4?'You clear the bar, but a mooring pin snaps.':'The channel shuts. You turn back.';
 chapter({
   group:'Risk and consequences',prompt:'Can a risky action accomplish more without being easier?',
   refs:'actionroll effect consequences resistance',
   note:'Blades in the Dark distinguishes position, which shapes exposure, from effect, which describes how much the action can accomplish. An action can trade one for the other. When a character resists, the game master decides how much the consequence is reduced. Here a fixed single die sets the stress cost. The ferry’s damage numbers illustrate a local ruling.',
   experiment:'Keep the action result at five. Trade safety for reach and compare progress with damage. In Resistance, vary the resistance die while leaving the damage reduction fixed.',
   fields:{
     risk:pick('Starting position',risk,1),effect:pick('Base effect',power,1),roll:dice('Action result',5),
     need:count('Progress required',1,3,2),severity:count('Damage',1,3,2),
     resist:dice('Resistance die',4),reduce:pick('Ruling',['Reduce by one','Avoid it all']),
     result:pick('Consequence',['Less progress','Extra trouble','New approach'],0),
     spare:pick('Backup route',['None','Switch to tow'],1)
   },
   rows:[
     ['position-effect','Position and effect','risk effect roll need',
       'The danger of a move and its possible payoff answer separate questions. The same partial success can bring in more cargo without increasing damage.',
       'Set the die to five. Change effect alone, then position alone. Read the progress and damage fields after crossing.',
       'The die is held fixed to isolate the judgment. The three damage values in this example are local choices, not a universal rule.',
       'Separate exposure from the amount of progress. Preserve the same action result while comparing two levels of each factor.',
       'Hold the result constant. Verify changing exposure affects consequences and changing effect affects progress. Check the fully successful result too.'],
     ['position-trade','Trading position for effect','risk effect roll need=3',
       'A player can accept a more exposed approach to gain an extra step of progress. The die stays fixed so the exchange is visible.',
       'Compare normal and exposed approaches with a five. Change the die to six and check whether exposure still costs damage.',
       'A trade that always wins at the goal threshold can become mandatory. Give the safer approach a meaningful use.',
       'Offer an explicit exchange between safety and progress. Keep the underlying action and resolution value fixed.',
       'Compare the normal, safer and more exposed attempts. At either bound, block a trade that cannot pay its full price.'],
     ['resistance','Resisting a consequence','severity resist reduce',
       'The ferry already crossed. The decision now is how much damage to accept. Resistance changes the consequence and the die determines a separate stress cost.',
       'Accept the damage, then undo and resist. Move the die from one to six and compare damage with stress.',
       'The ruling matters as much as the cost. This single-die example omits critical results and a long-term stress limit.',
       'Resolve the action first. Offer a way to mitigate its consequence while preserving the original achievement.',
       'Hold the ruling constant and vary the resistance die. The stress cost should move independently of the damage reduction.'],
     ['lost-opportunity','Lost opportunity','result=2 spare effect',
       'A failed approach can disappear. The next attempt must use a different resource or tactic, unlike a setback that only reduces progress.',
       'Try the channel. Compare changing to a tow with keeping the channel at reduced effect. Remove the backup route.',
       'Closing the only route can end the scene abruptly. Make the lost opportunity clear and show whether a different approach exists.',
       'Close a failed approach when the situation changes. Preserve any earned progress and offer a distinct fallback where appropriate.',
       'After failure, verify the original action is unavailable. Test the fallback and the authored ending when no alternative remains.']
   ],
   pair:['position-effect','position-trade','Fixed approach or negotiated risk?','Try the normal crossing, then undo and choose the more exposed action. Compare the two fields.'],
   play:{
     endings:{
       'position-effect':{over:'Cargo delivered',short:'Cargo short'},
       'position-trade':{over:'Cargo delivered',short:'Cargo short'},
       resistance:{intact:'Hull intact',damage:'Hull damaged'},
       'lost-opportunity':{over:'Cargo delivered',short:'Cargo short'}
     },
     goal:'Deliver the requested cargo',
     start:()=>({damage:0,stress:0,done:0}),
     scene(s,o){
       const choices=[];
       if(o.lesson==='resistance'){
         for(const resist of [false,true]){
           const damage=resist?o.reduce?0:Math.max(0,o.severity-1):o.severity,stress=resist?6-o.resist:0;
           choices.push(finish(resist?'resist':'accept',resist?'Resist the damage':'Accept the damage',
            damage?'damage':'intact',!damage,'The ferry is across. '+(damage?'The hull needs repair.':'The hull is intact.'),{damage,stress},
            resist?'Stress equals six minus the die':'No stress'));
         }
         const p=frame('Across the bar','The ferry made it. The hull took a blow.',choices,
           [['Damage',s.turn?s.damage:o.severity],['Stress',s.stress],['Die',o.resist]],[],o.reduce?'Resistance prevents all damage.':'Resistance prevents one damage.');
         p.goal='Avoid hull damage';return p;
       }
       if(o.lesson==='lost-opportunity'){
         const shut=o.result===2;
         if(!s.turn)choices.push(act('channel','Try the channel',{done:shut?0:o.effect+1-Number(o.result===0),damage:Number(o.result===1),
           reply:['The current slows your progress.','The rudder takes a knock.','The sandbar closes the channel.'][o.result]}));
         else{
           if(!shut)choices.push(finish('retry','Continue through the channel','over',true,'The second pass clears the bar.',{done:s.done+o.effect+1}));
           if(o.spare)choices.push(finish('tow','Ask the tug for a tow','over',true,'The tug brings the load around the cape.',{done:s.done+o.effect+1}));
           choices.push(finish('abandon','Leave the cargo','short',false,'The cargo waits for another tide.'));
         }
         return frame('Last opening',s.reply||'Only a narrow channel remains.',choices,
          [['Progress',s.done],['Damage',s.damage],['Channel',shut&&s.turn?'Closed':'Open']],[],'A tow takes an alternate route. The initial result shows one possible setback.');
       }
       const trade=o.lesson==='position-trade';
       for(const offset of trade?[0,1,-1]:[0]){
         const pos=o.risk+offset,extent=o.effect+offset;
         if(pos<0||pos>2||extent<0||extent>2)continue;
         const progress=o.roll>=4?extent+1:0,damage=o.roll<6?pos+1:0,ok=progress>=o.need;
         choices.push(finish(['safer','normal','bolder'][offset+1],['Take the safer line','Take the normal line','Take the exposed line'][offset+1],
           ok?'over':'short',ok,(progress?'You move '+crates(progress)+'. ':'The current turns you back. ')+(damage?'Damage to the hull · '+damage+'.':'The hull is intact.'),
           {done:progress,damage,pos,extent},risk[pos]+' · '+power[extent]));
       }
       return frame('Cargo run','The channel is narrow. Move '+crates(o.need)+' before it closes.',choices,
         [['Die',o.roll],['Progress',s.done+'/'+o.need],['Damage',s.damage]],
         [[risk[s.pos??o.risk],''],[power[s.extent??o.effect],'']],
         'A 4 or 5 gives progress with damage. A 6 avoids damage. Lower results in this scene give damage only.');
     }
   }
 });

 chapter({
   group:'Crew decisions',prompt:'Who pays the cost when two characters act together?',
   refs:'actionroll team effect',
   note:'A Devil’s Bargain in Blades in the Dark takes effect even if the attempt fails. An assistant pays stress for a bonus die. In a group action the team uses the best individual result and the leader bears stress for poor rolls. A setup can improve a later action’s position or effect. These trials expose single rolls, cap bonus results below a double six and isolate each maneuver.',
   experiment:'Set the pilot die to two and a second die to one. Compare accepting a bargain with asking for help. Raise the second die to five, then inspect costs on a mixed success.',
   fields:{
     pilot:dice('Pilot die',2),extra:count('Extra die',1,5,5),price:count('Oil demanded',1,3,1),
     help:pick('Who can assist?',['No one','A deckhand','A keeper'],1),
     deck:dice('Deckhand result',3),keeper:dice('Keeper result',5),
     leader:pick('Leader',['Pilot','Keeper']),
     approach:pick('Setup benefit',['Safer position','Greater effect'],1),
     opening:pick('Base adversity',risk,1),reach:pick('Base effect',power,1),
     success:pick('Preparation',['Failed','Worked'],1)
   },
   rows:[
     ['devils-bargain','Devil’s Bargain','pilot extra price',
       'A bonus die comes with a definite story cost. The crew gives up the oil even if the extra die changes nothing.',
       'Accept the deal with both dice below four. Check the oil, undo and refuse the deal.',
       'If the price is never felt later, the offer becomes a free bonus. Here the remaining oil is visible even on failure.',
       'Let the player accept or decline a stated consequence for an extra die. Keep the original result available and apply the price regardless of success.',
       'Compare acceptance and refusal with a losing, redundant and decisive bonus. Charge the agreed price exactly once whenever accepted.'],
     ['assist-action','Assisting an action','pilot extra help',
       'A helper lends a die and takes the stress. The pilot still makes the attempt, so the helper’s resource changes independently of who succeeds.',
       'Ask for help. Compare the pilot’s result with the helper’s stress. Remove the helper entirely.',
       'This example isolates the assistant’s cost. A real scene may also expose the helper to consequences.',
       'Offer an available ally’s help before resolution. Preserve the lead character’s attempt and charge the helper’s resource.',
       'Compare a solo and an assisted action at the same base result. Remove the helper, then verify the extra die and cost disappear.'],
     ['group-action','Leading a group action','pilot deck keeper leader',
       'The whole crew uses its best individual result. The leader pays for each member who struggled, even when someone else succeeds.',
       'Run all three crew together. Hold the best roll fixed and raise each low roll from three to four.',
       'Every participant here works on the same task. Applying one best result to unrelated activities would hide separate problems.',
       'Resolve one coordinated group attempt. Keep the strongest result and assign a coordination cost to the leader for each poor individual result.',
       'Compare two low rolls, one and none. Verify the group result can stay fixed while the leader’s cost changes.'],
     ['setup-maneuver','Setup action','approach opening reach success',
       'A crew member can prepare the crossing so the next action is safer or achieves more. The setup changes the situation before the main attempt.',
       'Prepare the line, then cross. Compare a position improvement with an effect improvement at the same result of five.',
       'A setup gives little benefit at a limit already reached. It also needs a credible connection to the action it helps.',
       'Give a supporting character a preparatory action. Apply its chosen benefit only to the compatible follow-up and keep the result fixed.',
       'Compare direct action, successful setup and failed setup. Only the successful path should improve the chosen dimension.']
   ],
   pair:['devils-bargain','assist-action','Who pays for an extra die?','Choose the second option with identical die values and read what the crew gives up.'],
   play:{
     endings:resolves,omit:{'setup-maneuver':['clean','miss']},goal:'Clear the bar',speaker:'Ferry crew',
     start:()=>({best:0,stress:0,oil:3,prep:false}),
     scene(s,o){
       const bargain=o.lesson==='devils-bargain',group=o.lesson==='group-action',setup=o.lesson==='setup-maneuver';
       const choices=[];
       if(setup){
         const pos=Math.max(0,o.opening-Number(s.prep&&o.success&&!o.approach));
         const effect=Math.min(2,o.reach+Number(s.prep&&o.success&&o.approach));
         if(!s.prep)choices.push(act('prepare','Ask the keeper to prepare a line',{prep:true,reply:o.success?'She secures it just in time.':'The line falls short.'}));
         choices.push(finish('cross','Cross the bar','cost',true,
           'You clear the bar with '+crates(effect+1)+'. The hull takes '+(pos+1)+' damage.',{best:5}));
         return frame('Tow line',s.reply||'“Can I rig a guide line before you cross?”',choices,
           [['Position',risk[pos]],['Effect',power[effect]]],[], 'A fixed five gives progress with damage. Position sets the damage and effect sets the cargo moved.');
       }
       if(group){
         const scores=[o.pilot,o.deck,o.keeper],best=Math.max(...scores),stress=scores.filter(n=>n<4).length;
         const leader=o.leader?'Keeper':'Pilot';
         choices.push(finish('cross','Make a group crossing',result(best),best>=4,story(best)+' '+leader+' stress · '+stress+'.',
           {best,stress}));
         return frame('One maneuver','All three pull on the same signal.',choices,
           [['Best result',s.best||'—'],[leader+' stress',s.stress]],
           scores.map((n,i)=>[['Pilot','Deckhand','Keeper'][i]+' '+n,s.best&&n===best?'now':'']),'The leader pays one stress per result below four, including their own.');
       }
       const helper=['No helper','Deckhand','Keeper'][o.help];
       for(const take of [false,true]){
         const best=take?Math.max(o.pilot,o.extra):o.pilot;
         const cost=take&&bargain?o.price:0,stress=take&&!bargain?1:0;
         const text=story(best)+(cost?' You hand over '+cost+(cost===1?' tin':' tins')+' of oil.':stress?' '+helper+' takes one stress.':'');
         choices.push(finish(take?'extra':'alone',take?bargain?'Accept the bargain':'Ask for help':'Cross alone',result(best),best>=4,
           text,{best,oil:3-cost,stress},take?'Extra die · '+o.extra:'',take&&!bargain&&!o.help?'No one available':''));
       }
       return frame('One more die',bargain?'“I’ll show you a safer channel if you give me '+o.price+' oil.”':'One person can help the pilot navigate.',
         choices,[['Pilot die',o.pilot],['Best',s.best||'—'],bargain?['Oil',s.oil]:[helper+' stress',s.stress]],[],
         'Use the best die. A 6 clears the bar cleanly. A 4 or 5 also clears it, with a snag.');
     }
   }
 });

 chapter({
   group:'Entering a conflict',prompt:'Can the game skip planning without skipping the consequences of the plan?',
   refs:'planning fortune',
   note:'An engagement roll in Blades in the Dark establishes the position at the first serious obstacle. A fortune roll can resolve uncertain events outside a character’s direct action. Choosing load instead of individual items postpones an inventory decision. The preset rolls, equipment costs, opportunities and outcomes here are small authored examples.',
   experiment:'Move the engagement result from three to six and compare the first obstacle. Then change the offscreen fleet’s result. Watch who acts and whose situation changes.',
   fields:{
     result:dice('Opening result',5),plan:pick('Route',['Canal','Breakwater']),detail:pick('Means',['Small launch','Tow line']),
     fleet:dice('Fleet result',4),rival:dice('Rival result',3),tide:pick('Outside pressure',['Calm','Rising tide']),
     load:count('Load declared',1,4,3),rope:count('Rope load',1,3,2),lamp:count('Lamp load',1,3,1)
   },
   rows:[
     ['engagement-roll','Engagement roll','result plan detail',
       'The approach resolves before the first playable move. A strong result puts the crew in a better position at the obstacle, without deciding the entire rescue.',
       'Set the opening result to three, five and six. Compare where the story begins and which choices are safe.',
       'Skipping the approach loses something when route planning itself is the interesting problem.',
       'Start at the first serious obstacle after a declared plan. Preserve the mission and let the approach result set the opening position.',
       'Compare bad, ordinary and strong openings. Verify each retains an unresolved player decision.'],
     ['fortune-roll','Fortune roll','fleet rival tide',
       'A separate result settles what happened to two crews offscreen. The player responds to changed conditions without claiming to have caused the race.',
       'Raise the rival’s result above the fleet. Observe who controls the channel, then change which crew you approach.',
       'Resolving a central character decision offscreen can remove agency. Reserve this technique for uncertainty outside the player’s action.',
       'Resolve an uncertain background event before the player arrives. Preserve the player’s ability to choose how to respond.',
       'Hold the player’s action fixed and vary the external outcome. Check both winners and a tie, and identify which state the player controls.'],
     ['declared-load','Declared load','load rope lamp',
       'The player commits to how much to carry, then reveals particular equipment when a need arises. Each declaration reduces the remaining capacity.',
       'Declare the rope before the lamp and reverse the order. Reduce the load until only one fits.',
       'A retroactive inventory needs credible boundaries. Changing the allowance after seeing every problem removes the initial commitment.',
       'Let the player commit to a load budget and reveal plausible items later. Preserve each declared item and total cost.',
       'Declare items in both orders. Prevent duplicate charges, exact-limit overflow and later changes to facts already used.']
   ],
   play:{
     endings:{safe:'Channel cleared',missed:'Wait for dawn'},goal:'Cross the channel',
     start:o=>({left:o.load,rope:false,lamp:false}),
     scene(s,o){
       const choices=[];
       const cross=(id,label,ok,extra='')=>finish(id,label,ok?'safe':'missed',ok,
        ok?'A gap opens and the ferry passes through.':'You miss the opening and wait for dawn.',{},extra);
       if(o.lesson==='declared-load'){
         for(const id of ['rope','lamp'])if(!s[id])choices.push(act(id,'Reveal the '+id,
          {[id]:true,left:s.left-o[id],reply:'You unpack the '+id+'.'},'Load '+o[id],s.left<o[id]?'No space':''));
         choices.push(cross('cross','Try the dark channel',s.rope&&s.lamp));
         return frame('At the narrows',s.reply||'The channel is dark. You need a guide rope and a lamp.',choices,
           [['Load',o.load],['Free',s.left]],[['Rope',s.rope?'done':''],['Lamp',s.lamp?'done':'']]);
       }
       if(o.lesson==='fortune-roll'){
         const lead=Math.sign(o.fleet-o.rival);
         choices.push(cross('fleet','Ask the ferry fleet',lead>0||!lead&&!o.tide),cross('rival','Ask the rival crew',lead<0||!lead&&!o.tide));
         return frame('An hour later',lead?'The '+(lead>0?'ferry fleet':'rival crew')+' won control while you were away.':'The two crews tied. Neither controls the channel.',
           choices,[['Fleet',o.fleet],['Rival',o.rival],['Tide',o.tide?'Rising':'Calm']],[],
           'Ask the winning crew. On a tie either crew can help in calm water. An incoming tide closes a disputed channel.');
       }
       const pos=o.result===6?0:o.result>=4?1:2;
       choices.push(cross('go','Proceed immediately',pos<2),cross('wait','Wait for the lookout',pos===2));
       return frame(o.plan?'Breakwater':'Canal',
        (o.detail?'The tow line is taut. ':'The little launch rocks. ')+['The gap is wide.','The gap is closing fast.','The gap is blocked.'][pos],
        choices,[['Die',o.result],['Position',risk[pos]]],[],'The lookout can find another gap only if the first one has already closed.');
     }
   }
 });
})();