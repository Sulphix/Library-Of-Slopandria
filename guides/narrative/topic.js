'use strict';
(()=>{
const items=[],studies=[],rules={};
function slider(k,label,min,max,d){rules[k]=[label,min,max,d,1,'']}
function choose(k,label,str,d=0){
 const names=str.split('|');rules[k]=[label,0,names.length-1,d,1,'','',names];
}
slider('trust','Starting trust',0,6,2);
slider('gate','Required trust',0,8,4);
slider('gift','Honesty reward',0,5,2);
slider('cost','Cost of bluffing',0,4,1);
slider('clock','Hours until high tide',1,7,4);
slider('delay','Hours per errand',1,3,1);
slider('fuel','Oil tins',0,4,1);
slider('price','Oil for beacon',1,4,2);
slider('visits','Earlier visits',0,4,0);
slider('reputation','Harbour reputation',-3,3,0);
slider('respect','Starting respect',0,5,1);
slider('minimum','Required respect',0,5,2);
slider('weight','Reputation influence',0,3,1);
slider('echo','Callback strength',0,3,1);
slider('favor','Rescue reward',0,4,2);
slider('limit','Errand limit',0,3,2);
slider('bonus','Oil at the wreck',0,3,1);
slider('priority','Wreck priority',0,5,3);
slider('threshold','Wreck unlock hour',0,5,2);
choose('fork','Route structure','Reconverge|Separate landings|Shared errand hub');
choose('opening','Opening angle','Warn or bluff|Add a question|Ask only|Show every route',1);
choose('evidence','Chart fragment','Missing|Recovered');
choose('oath','Previous promise','None|Keep the light|Protect the pilot');
choose('commit','Commitment','Free to choose|Keep your word|Break it at a cost');
choose('recall','Callback timing','Never|At the quay|At departure|Both',3);
choose('style','Choice wording','Intent|Spoken line|Vague cue');
choose('voice','Pilot voice','Plain|Poetic|Terse');
choose('hint','Preview effects','Hidden|Action costs|Show calculations',1);
choose('lock','Locked choices','Explain|Hide|Show requirement');
choose('logic','Launch condition','Trust|Trust AND chart|Trust OR chart|Chart only|Trust AND respect');
choose('fallback','If launch fails','Wait ashore|Send a skiff|Risk the reef');
choose('hub','Jobs offered','All available|Highest priority|First available');
choose('repeat','Repeat errands','Once each|Allow repeats');
choose('test','Reputation rule','Ignore|Add to trust|Stand alone');
choose('flag','Repair job','Optional|Required for light|Required for launch');
choose('ending','Victory condition','Get home|Guide both boats|Keep your promise');
choose('epilogue','Closing scene','Brief|Relationship|Full ledger',2);
choose('rumor','Rumour','None|Pilots blamed|Beacon broken');
choose('greet','Greeting rule','Generic|By visits|By most specific fact',2);
choose('personal','Captain’s response','Trust|Respect|Both',2);
choose('deadline','When time is up','Close errands|Force fallback|Allow overtime');
choose('rank','Tie breaker','Wreck first|Repair first|Rescue first');
choose('link','Route consequence','No change|Info only|Change resources',2);
choose('feedback','After a choice','Silent|In character|State change',1);
function add(group,refs,heading,evidence,test,rows){
 const ids=[];
 for(const row of rows.trim().split('\n')){
  const [id,title,keys,why,watch,limit,goal]=row.split('|');
  const controls=keys.split(' ').map(k=>{
    const [key,d]=k.split('='),f=rules[key].slice();
    if(d!==undefined)f[3]=+d;
    return f;
  });
  const names=keys.split(' ').map(k=>k.split('=')[0]);
  items.push({id,title,group,keys:names,fields:controls,why,watch,limit,refs:refs.split(' ')[0],
   prompt:goal+' Keep the night ferry premise and cast. '+watch});
  ids.push(id);
 }
 studies.push([ids.join(' '),heading,refs,evidence,test]);
}
add('Story structure','ink manual flow','Where do paths meet?',
'An ink divert transfers control to a destination. A gather can reunite flows after a choice. The ferry uses its own small decision graph. Open Routes for the count of distinct choice sequences and terminal outcomes. Different sequences can reach the same ending.',
'Warn the pilot and choose an action. Undo back to the opening, change the route structure and repeat the same line. Compare the next place, then the facts carried into it.',`
branching|Branching paths|fork=1 opening clock|A branch changes which scene can happen next. Here a warning leads to a lantern room and a bluff leads to a slipway.|Try Warn and Bluff, then compare the next location.|New destinations raise writing and testing costs.|Give the pilot two responses that lead to different locations.
foldback|Foldback structure|fork=0 gift cost|Reuniting the branches at the quay reuses a scene while retaining what the pilot thinks of you.|Compare trust after both approaches at the shared quay.|A merge can erase the meaning of the first choice if no state survives.|Rejoin the conversation after one beat and preserve earlier trust changes.
hub|Hub and spokes|fork=2 limit repeat|A hub lets you visit a short scene and return to choose the next task.|Finish one job and compare the remaining options.|Unbounded loops complicate pacing and testing. This hub is limited to three jobs.|Let the player pick the order of dockside errands before sailing.
breadth|Choice breadth|opening=3 hint lock|Extra alternatives widen the first decision without necessarily adding new endings.|Compare the first menu with the number of outcomes in Routes.|A long list can hide important distinctions.|Offer distinct approaches and label their intent concisely.
`);
add('Writing choices','intent expression conversation','What does the player think the line will do?',
'A menu can show a goal, a paraphrase or the complete spoken line. Players need enough context to anticipate what action their selection implies. In this example, the same action ID survives a change of wording.',
'Choose the first response as an intention and undo. Switch to spoken lines, then vague cues. Compare what the player can predict and check the same trust change.',`
intent|Choice intent|style hint voice|A precise verb lets the player predict the kind of act they will perform.|Compare the full warning with its vague cue.|A clear intention need not reveal the entire plot.|Name the action before committing the player to a line.
voice|Character voice|voice=1 style=1 rumor|The pilot can state the same obstacle through a different vocabulary and sentence rhythm.|Read the greeting in each voice and check that the available actions remain stable.|A mannerism repeated in every line becomes tiring.|Write three voices for the same speaker while preserving the choice logic.
subtext|Subtext and context|rumor=1 voice style=1|Prior blame or a damaged beacon gives the same question a different implication.|Read the line with and without the rumour before answering.|Subtext depends on what the player knows. This example explicitly supplies context.|Give the pilot a reason to be guarded and keep the request indirect.
forecast|Consequence previews|hint=2 gift cost|A cost label exposes the size of a trade. An intent label can leave the outcome uncertain.|Toggle preview detail and compare what is disclosed before a bluff.|Showing arithmetic can distract from the character’s motivation.|Show the immediate costs and keep the final consequence uncertain.
feedback|Acknowledgment|feedback gift cost|An immediate reaction confirms that the game heard a choice even when paths reunite.|Warn the pilot, then toggle feedback without undoing.|Acknowledgment alone cannot make two identical routes strategically different.|Have the pilot respond to the decision before returning to the shared scene.
`);
add('Memory and consequences','delayed ink variables','What survives the merge?',
'Delayed branching records the effect of an earlier response and checks it after a shared passage. A callback can be purely verbal. A mechanical consequence changes an available action, cost or outcome. The choice history here is replayed when a parameter changes.',
'Set honesty reward to two, warn, then continue to departure. Reduce the reward to one. The launch needs four trust. Test whether the same action is still available.',`
delayed|Delayed branching|gift gate trust|The warning changes a later permission through trust. The intermediate scene can stay shared.|Warn, continue to departure and lower the honesty reward.|A long delay can hide the connection between cause and effect.|Store the warning as a trust change and check it only at departure.
callback|Dialogue callbacks|recall echo oath=1|An earlier action returns in the pilot’s words at a chosen point.|After speaking, move the callback from the quay to departure.|Mentioning every earlier choice can make a scene sound like a log.|Recall the player’s exact approach once at the moment it matters.
flag|Boolean flags|evidence logic=3 hint=2|A chart is either present or absent. A condition can test that fact directly.|Go to departure and toggle the fragment.|A single flag cannot represent partial progress.|Remember whether the chart was recovered and gate the route on that fact.
promise|Promises and commitments|oath=1 commit=1 fuel|An oath can remain a line of dialogue or become a rule limiting later action.|Compare available departures after promising to keep the light.|Strict commitments can leave only an unsatisfying exit.|Let a past promise constrain the final decision and offer an explicit way out.
cosmetic|Expressive versus mechanical choice|link=0 style feedback|Choosing an attitude can change only a reaction, reveal evidence, or alter the resources you carry.|Watch the log after a bluff under each consequence rule.|An expressive line can be valuable even if it changes no score.|Separate attitude choices from decisions that change the resources.
`);
add('Conditions and gates','flow options functions','Does the logic match the story?',
'An AND condition needs both operands. An OR condition accepts either. You can show a locked option with an explanation, hide it, or disclose the rule for testing. A fallback route keeps every reachable state playable.',
'Start with no chart, warn and go straight to departure. Trust is four. Compare AND and OR, then lower trust by one. Test the fallback in all three cases.',`
threshold|Threshold checks|gate trust gift|A numeric comparison can turn a small change in trust into a different menu.|At departure compare trust equal to the requirement with one point below it.|A sharp threshold can make close relationships feel discontinuous.|Unlock the ferry at the exact trust threshold and explain a near miss.
logic|AND and OR conditions|logic=1 evidence trust|Combined conditions express whether one fact can substitute for another.|Compare the launch with just a chart, just trust and both.|Complex expressions need tests for every combination.|Require both the chart and trust, then try a variant accepting either.
locked|Locked and hidden options|lock gate=6 hint|Showing a locked alternative explains what could have been possible. Hiding it protects surprise.|Compare the launch menu below the threshold with each visibility rule.|Hidden choices can look like missing content.|Show why the launch is blocked without revealing the ending.
fallback|Fallback choices|fallback=1 gate=7 price=3|An unconditional exit allows the conversation to finish even if every preferred action is blocked.|Skip all jobs and inspect the last available option.|An escape route can undermine earlier stakes if it always gives the best ending.|Guarantee one understandable exit when the ideal route is closed.
`);
add('Relationships','conversation expression delayed','How many opinions does one person need?',
'Trust, respect and reputation are independent starting values in this model. A question earns respect. Warning earns trust. An optional influence rule lets public opinion affect a private check. The numbers represent writing decisions for this pilot.',
'Compare a warning with a question. Give both paths enough trust and require two respect. Verify which answer opens the launch, then switch the pilot’s dialogue to respond only to trust.',`
trust|Relationship score|trust gift cost|One score compresses many interactions into a compact test for later cooperation.|Compare how far trust moves after honesty and a bluff.|A single axis ignores why the pilot likes or dislikes you.|Track accumulated trust and let prior behavior determine cooperation.
respect|Two-axis relationships|respect minimum logic=4|Trust and respect support different judgments. Here cooperation can depend on both.|Ask about the chart and compare the two values at the quay.|Extra axes need consequences that distinguish them.|Track reliability separately from professional respect.
reputation|Faction reputation|reputation=2 test=1 weight|The harbour’s view of the player can influence the pilot without replacing personal history.|Compare adding reputation to using it alone at departure.|A faction score can flatten disagreements among individuals.|Let public reputation modify a personal trust check.
reaction|Conditional reactions|personal trust respect|The pilot’s assessment selects lines based on a chosen combination of opinions.|Change one opinion at a time and read the pilot’s assessment.|A different greeting may leave the actual launch rule unchanged.|Write separate responses to respected strangers and trusted friends.
`);
add('Storylets and selection','story primer salience groups','What becomes eligible and what wins?',
'A storylet is a unit of content with prerequisites and effects. First filter out unavailable jobs. Then offer all candidates or select a winner by order or priority. The numeric priorities and tie order used here are local examples.',
'Set the hub to highest priority. Wreck, repair and rescue all start at three. Change the tie breaker, then raise the wreck score to four. Check that a missing time requirement still excludes it.',`
storylets|Storylet eligibility|threshold hub clock|Jobs appear only when their prerequisites hold, so the same quay can serve several states.|Try to reach the wreck with one hour below its requirement.|An eligible event may lose to a higher-priority one.|Filter independent quay scenes by their prerequisites before offering them.
salience|Priority and salience|hub=1 priority threshold|A selector can surface one eligible scene instead of presenting the whole list.|Raise wreck priority above three and see which job appears first.|Fixed scores can starve less urgent scenes.|Choose the highest-priority eligible job and show its effects.
ties|Tie breaking|rank hub=1 priority=3|Equal priorities require a secondary ordering if the result must be repeatable.|Keep all priorities at three and vary the ordering.|A fixed tie rule can systematically favor one scene.|Specify a stable tie breaker for equally urgent jobs.
visits|Visit counts|visits=2 greet rumor|Returning visitors can be greeted differently using a remembered count.|Compare the first, second and fifth greeting.|Visit count alone cannot describe what actually happened.|Let the pilot recognize a returning player.
barks|Contextual greetings|greet rumor visits=1|A selection rule decides whether a local event should override a routine greeting.|Compare the damaged-beacon line with the returning-visitor line.|A generic greeting can mask an important urgent event.|Prefer a relevant warning over a repeated greeting.
`);
add('Quest design','structure manual story','Which objectives are required?',
'The quay is a waypoint. Repair, rescue and salvage are tasks that may change the next set of choices. The hour budget counts errands. With two hours and a two-hour job, the first job leaves exactly zero. Deadline policy determines what happens next.',
'Require a repair for launching. Warn and go straight to departure. Undo, repair and try again. Reduce the errand limit to zero and check that the fallback still works.',`
dependency|Quest prerequisites|flag=2 limit clock|A job can be optional in one version and a prerequisite for sailing in another.|Compare departure before and after the repair.|A gate without a reachable prerequisite can block the intended path.|Require a repaired beacon before the ferry can sail.
optional|Optional objectives|favor limit gate=5|Helping a stranded pilot can improve cooperation later without being mandatory.|Compare trust at departure with and without rescue.|A large reward can turn an optional task into a practical requirement.|Reward rescue with trust and preserve an alternate route.
budget|Time budget|clock=3 delay=2 limit=3|Each job consumes a fixed amount of story time. The remaining budget constrains the plan.|Compare how many jobs fit into three and four hours.|An abstract turn budget does not create real-time pressure.|Give the player time for only two of three tasks.
deadline|Deadline policies|deadline=1 clock=2 delay=2|Reaching zero can close the job list, force a fallback or allow overtime.|Take one two-hour job with two hours left and inspect departure.|An unexplained cutoff can look like a broken choice.|Specify what happens on the exact turn the tide arrives.
repeatable|Repeatable quests|repeat=1 limit=3 bonus|Repeatable salvage can be a resource loop. A once-only flag closes it after one visit.|Collect oil twice and compare the available actions and total.|Unlimited repetition can remove the need to plan.|Limit repeat visits to the wreck and expose the remaining budget.
resource|Resource gates|fuel price bonus|Oil acts as inventory. Salvage increases it and lighting consumes it.|Compare available oil with the beacon price before and after salvage.|A sufficient inventory may still leave a separate repair condition unsatisfied.|Spend a visible resource on the light and show the remaining stock.
`);
add('Resolution and testing','end test delayed','Are all endings reachable?',
'Routes enumerates every complete legal action sequence in this finite model. Distinct outcomes count final actions, while victories count paths satisfying the chosen objective. Paths are not equally likely. The pilot has no simulated player preference.',
'Set the errand limit to zero. Raise required trust to eight, start with no oil and check the exits. Then change the victory condition while holding the same final action.',`
outcomes|Multiple endings|fallback ending fuel=2|A launch, a lit beacon and retreat resolve the same premise in different ways.|Finish once, undo the final choice and try another ending.|Two routes ending in the same scene can still carry different history.|Give each final action a concrete consequence for the harbour.
victory|Victory conditions|ending oath=1 flag|A player can reach home yet fail a promise. Evaluating a separate objective makes that conflict visible.|Finish the crossing and change what counts as success.|One binary result cannot express every emotional outcome.|Judge the ending against the player’s earlier commitment.
epilogue|Stateful epilogues|epilogue personal trust|A short coda can reflect relationships and completed jobs after the main plot ends.|Compare the three closing treatments after a rescue.|A checklist of every variable can bury the closing image.|Reflect one relationship and one optional quest in the epilogue.
testing|Reachability audit|limit=0 gate=8 fuel=0|Following every legal option reveals how a new gate changes ending coverage.|Open Routes and lower the trust requirement one point at a time.|Exhaustive enumeration only works here because every loop is bounded.|Check every legal route, count outcomes and keep a fallback reachable.
`);
const settings=(item,v)=>({...Object.fromEntries(Object.entries(rules).map(([k,f])=>[k,f[3]])),...Object.fromEntries(item.keys.map((k,i)=>[k,v[i]]))});
const labels={warn:'Warn',bluff:'Bluff',ask:'Ask',offer:'Offer oil',wreck:'Salvage',repair:'Repair',rescue:'Rescue',go:'Departure',sail:'Ferry',light:'Beacon',wait:'Shelter',skiff:'Skiff',risk:'Reef'};
const endings={sail:'The ferry reaches home. Behind you, one small boat is still out in the dark.',light:'Your beam cuts the fog. Both boats follow it home while you keep watch until dawn.',wait:'You tie off the ferry. At first light the pilot finds dry blankets for everyone.',skiff:'Your skiff reaches home by the inner channel. The ferry stays behind.',risk:'A broken keel scrapes the reef. Everyone reaches the beach, two miles from home.'};
function begin(o){
 return {at:'start',trust:o.trust,respect:o.respect,oil:o.fuel,hours:o.clock,chart:!!o.evidence,jobs:[],approach:'',action:'',reply:'',change:''};
}
function options(s,o){
 if(s.at==='end')return [];
 const all=[];
 const add=(id,name,effect,reason='',price='')=>all.push({id,name,effect,reason,price});
 if(s.at==='start'){
   const names={warn:['Warn her about the reef','“The reef buoy has drifted.”','Say something'],bluff:['Bluff your way aboard','“The channel is perfectly safe.”','Keep it simple'],ask:['Ask for the chart','“Can I see your soundings?”','Ask a question'],offer:['Offer one tin of oil','“This is the last of my oil.”','Give a gift']};
   const option=(id,change)=>add(id,names[id][o.style],o.link===0?'Reaction only':o.link===1?(id==='ask'?'Receive chart':'Reaction only'):change,id==='offer'&&!s.oil?'Need one oil tin':'',id==='offer'&&o.link===2?'1 oil':'');
   if(o.opening!==2){option('warn','Trust +'+o.gift);option('bluff','Trust −'+o.cost)}
   if(o.opening)option('ask',o.link===2?'Chart and respect +1':'Chart');
   if(o.opening===3)option('offer','Oil −1, trust +3');
 }else if(s.at==='quay'){
   const remaining=s.jobs.length<o.limit&&(s.hours>=o.delay||o.deadline===2);
   const assigned=o.fork===1?{warn:'repair',ask:'wreck',bluff:'rescue',offer:'repair'}[s.approach]:null;
   const order=[['wreck','repair','rescue'],['repair','rescue','wreck'],['rescue','wreck','repair']][o.rank];
   const available=order.filter(k=>remaining&&(!assigned||assigned===k)&&(o.repeat||!s.jobs.includes(k))&&(k!=='wreck'||s.hours>=o.threshold));
   if(o.hub===1)available.sort((a,b)=>(b==='wreck'?o.priority:3)-(a==='wreck'?o.priority:3));
   const jobs={wreck:['Salvage the wreck','Oil +'+o.bonus],repair:['Repair the lantern','Repair flag, respect +1'],rescue:['Rescue a stranded pilot','Trust +'+o.favor]};
   for(const k of available.slice(0,o.hub?1:3))add(k,jobs[k][0],jobs[k][1]+' · '+o.delay+' h','',o.delay+' h');
   add('go','Continue to departure','Finish errands');
 }else{
   const score=[s.trust,s.trust+o.weight*o.reputation,o.weight*o.reputation][o.test];
   const ok=score>=o.gate,respected=s.respect>=o.minimum;
   const allow=[ok,ok&&s.chart,ok||s.chart,s.chart,ok&&respected][o.logic];
   const test='score ≥ '+o.gate;
   const reasons=[test,test+' and chart',test+' or chart','a chart',test+' and respect ≥ '+o.minimum];
   const late=s.hours<=0&&o.deadline===1;
   const barred=(k)=>late?'Tide has turned':o.commit===1&&o.oath&&k!==o.oath?'Bound by promise':o.flag===k&&!s.jobs.includes('repair')?'Repair required':'';
   const penalty=k=>o.commit===2&&o.oath&&k!==o.oath?' · trust −2':'';
   add('sail','Launch the ferry','Go home'+penalty(2),barred(2)||(!allow?'Needs '+reasons[o.logic]+' · score '+score:''));
   add('light','Light the beacon','Guide both boats'+penalty(1),barred(1)||(s.oil<o.price?'Needs '+o.price+' oil':''),o.price+' oil');
   add(['wait','skiff','risk'][o.fallback],['Wait ashore','Send a skiff','Risk the reef'][o.fallback],'Take fallback'+penalty(0));
 }
 return all;
}
function apply(s,o,act){
 const next={...s,action:act.id,change:act.effect},id=act.id;
 if(s.at==='start'){
   next.approach=id;next.at='quay';
   if(o.link&&id==='ask')next.chart=true;
   if(o.link===2){
     if(id==='warn')next.trust+=o.gift;
     if(id==='bluff')next.trust-=o.cost;
     if(id==='ask')next.respect++;
     if(id==='offer'){next.oil--;next.trust+=3}
   }
   next.reply={warn:'“You saw it too.”',bluff:'“Funny. The bell stopped an hour ago.”',ask:'“Look here, where the line turns.”',offer:'“You kept a tin for us?”'}[id];
 }else if(s.at==='quay'){
   if(id==='go'){next.at='departure';next.reply='“Last chance to turn back.”'}
   else{
     next.jobs=s.jobs.concat(id);next.hours-=o.delay;
     if(id==='wreck'){next.oil+=o.bonus;next.reply=o.bonus?'The tins are still sealed.':'The hold is empty.'}
     if(id==='repair'){next.respect++;next.reply='The jammed lens swings free.'}
     if(id==='rescue'){next.trust+=o.favor;next.reply='A soaked pilot climbs onto the pier.'}
   }
 }else{
   next.at='end';next.reply='';next.kept=o.oath===1?id==='light':o.oath===2?id==='sail':true;
   if(!next.kept&&o.commit===2)next.trust-=2;
   if(id==='light')next.oil-=o.price;
   next.win=[id==='sail'||id==='skiff',id==='light',!!o.oath&&next.kept][o.ending];
 }
 return next;
}
function replay(o,path){
 let state=begin(o);
 const log=[];
 for(const id of path){
   const a=options(state,o).find(a=>a.id===id&&!a.reason);
   if(!a)break;
   state=apply(state,o,a);log.push(id);
 }
 return {state,log};
}
function routes(o){
 const found=[];
 function visit(s,path){
   if(s.at==='end'){found.push({path,win:s.win,outcome:s.action});return}
   for(const a of options(s,o))if(!a.reason)visit(apply(s,o,a),path.concat(a.id));
 }
 visit(begin(o),[]);
 return found;
}
function say(s,o){
 const welcome=o.greet===2&&o.rumor?['','“You heard what they said about my crew?”','“The lantern’s out. We have one tide.”'][o.rumor]:
   !o.greet||!o.visits?'“Last ferry out. Are you coming?”':o.visits===1?'“Back already?”':'“Visit '+(o.visits+1)+'. You know these ropes by now.”';
 const trust=s.trust>=4,respect=s.respect>=2;
 const reaction=[trust?'“I trust you.”':'“Give me a reason to trust you.”',respect?'“You know your charts.”':'“Ever sailed this coast?”',trust&&respect?'“I’d take you as my first mate.”':trust?'“I believe you. Leave the helm to me.”':respect?'“Skilled hands. Whose side are you on?”':'“I barely know you.”'][o.personal];
 const title=s.at==='start'?'South pier':s.at==='quay'?o.fork===1?{warn:'Lantern room',ask:'Wreck cove',bluff:'Slipway',offer:'Lantern room'}[s.approach]:o.fork===2?'Job board':'The quay':s.at==='departure'?'Departure':labels[s.action]+' ending';
 if(s.at==='start')return [title,welcome+' '+['“One buoy is missing and a second boat is still out there.”','“The fog has eaten a bell. Someone’s still out there.”','“Buoy gone. One boat missing.”'][o.voice]];
 if(s.at==='end')return [title,endings[s.action]+(o.epilogue?' '+reaction:'')+(o.epilogue===2?' '+(o.oath?(s.kept?'Promise kept.':'Promise broken.'):'No oath made.')+' Jobs done · '+(s.jobs.map(k=>labels[k]).join(', ')||'none')+'.':'')];
 const callback=o.recall===(s.at==='quay'?1:2)||o.recall===3;
 const memory={warn:'the warning',bluff:'that bluff',ask:'the chart',offer:'your offer'}[s.approach];
 const echo=callback?['','I remember '+memory+'.','I remember '+memory+' at the pier.','I still remember '+memory+' as the bell fell silent.'][o.echo]:'';
 const reply=o.feedback===1?s.reply:o.feedback===2?s.change+'.':'';
 const place=s.at==='quay'?(s.jobs.length>=o.limit?'No errands left.':s.hours<o.delay&&o.deadline!==2?'No time for another errand.':o.fork===2?'Pick a job before we cast off.':'What can we do before the tide turns?'):'“Do we sail or do we light the way?”';
 return [title,[reply,echo,reaction,place].filter(Boolean).join(' ')];
}
function picture(s){
 const beacon=s.action==='light',ship=s.at==='end'&&s.action!=='wait'&&s.action!=='light';
 return '<svg viewBox="0 0 760 150" aria-hidden="true"><rect width="760" height="150" fill="#294968"/><circle cx="530" cy="58" r="37" fill="#ffd592"/>'+
 '<path fill="#426478" d="M0 94L105 42L175 70L308 35L480 95L581 90L690 43L760 65V150H0Z"/><path fill="#162e46" d="M0 105L50 64L150 77L195 64L333 95L447 113L559 97L683 71L760 61V150H0Z"/><path fill="#337184" d="M0 101H760V150H0Z"/>'+
 '<path stroke="#e9b579" stroke-width="3" d="M489 110h74m-69 7h44m-27 6h32m-24 8h32m-53 6h20"/><path stroke="#95c1bd" stroke-width="2" d="M271 111h60m-35 16h45m-86 11h29m296-19h24m-159 21h30m-407-14h44m424-18h12"/>'+
 (beacon?'<path fill="#ffe5a7" opacity=".5" d="M635 34L178 15L180 96Z"/>':'')+
 '<path fill="#102336" d="M564 150L599 87L662 79L695 69L760 92V150Z"/><path fill="#ead4b7" d="M616 89L625 40H646L653 86Z"/><path d="M621 55H649L651 65H620Z" fill="#b14b39"/><path d="M620 42V32L635 20L651 32V42Z" fill="#102336"/><path stroke="'+(beacon?'#fffbd9':'#e69a57')+'" stroke-width="6" d="M626 35H646"/>'+
 '<g transform="translate('+(ship?180:0)+' 0)"><path fill="#15293c" d="M160 111H305L284 126H179Z"/><path fill="#f3c490" d="M185 97H261V111H185Z"/><path stroke="#223950" stroke-width="7" d="M193 103H213M218 103H238M243 103H256"/><path fill="#d9603d" d="M195 93H267V98H195ZM225 78H237V95H225Z"/><path stroke="#162b40" stroke-width="3" d="M254 94V64"/></g>'+
 '<path fill="#0e2334" d="M0 107H146V118H131V150H122V118H52V150H42V118H0ZM102 108V75H109V108ZM98 78L105 66L113 78Z"/><circle cx="105" cy="81" r="5" fill="#ffb951"/></svg>';
}
function detail(a,o){
 if(!a.reason)return o.hint===2?a.effect:o.hint===1?a.price:'';
 if(o.lock===1)return null;
 if(o.lock===2)return a.reason;
 if(a.reason.startsWith('Needs '))return a.id==='sail'?'Mara won’t hand you the helm yet.':'The lantern would go dark too soon.';
 return 'Locked · '+a.reason;
}
const views=new Set();
let history=[],ledger=false;
function refresh(){for(const draw of views)draw()}
function mount(root){
 const live=root.id==='after';
 const board=document.createElement('div');board.className='ferry';root.append(board);
 let current,o,all,accepted=[];
 function update(){
   if(!current)return;
   const {state:s,log}=replay(o,history);accepted=log;
   const [place,dialogue]=say(s,o),opts=options(s,o);
   const distinct=new Set(all.map(x=>x.outcome));
   const stats=[['Trust',s.trust],['Respect',s.respect],['Oil',s.oil],['Tide',s.hours+' h'],['Chart',s.chart?'Yes':'No']];
   const win=['Get home','Guide both boats',o.oath?'Keep your promise':'Keep a promise (no oath taken)'][o.ending];
   const button=(key,title,detail='',disabled=false)=>'<button data-key="'+key+'" '+(disabled?'disabled':'')+'>'+title+(detail?'<small>'+detail+'</small>':'')+'</button>';
   const counts=all.length+' paths · '+distinct.size+' endings';
   const path=log.map(k=>labels[k]).join(' → ');
   let content='<div class="f-banner">'+picture(s)+'<strong>The Last Crossing</strong></div>'+
     '<div class="f-stats">'+stats.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
     '<div class="f-bar">'+button('undo','↶ Undo','',!history.length)+button('routes',ledger?'‹ Story':'Routes ↗')+'<span>'+counts+'</span></div>';
   const choices=opts.filter(a=>detail(a,o)!==null).map(a=>button(a.id,a.name,detail(a,o),!!a.reason)).join('');
   if(ledger){
     content+='<div class="f-content"><b>All routes · '+all.filter(r=>r.win).length+' meet the goal</b><p>Choose an ending to play its shortest route. Counts include every legal sequence from the start.</p>';
     for(const k of Object.keys(endings)){
       const paths=all.filter(r=>r.outcome===k).sort((a,b)=>a.path.length-b.path.length);
       content+=button('route-'+k,labels[k]+' · '+paths.length,paths.length?paths[0].path.map(k=>labels[k]).join(' → '):'Unreachable',!paths.length);
     }
     content+='</div>';
   }else{
     content+='<div class="f-content"><div class="f-place">'+place+' · '+(s.at==='end'?(s.win?'Goal met':'Goal missed'):'Pilot Mara')+'</div><p aria-live="polite">'+dialogue+'</p>'+
       (log.length!==history.length?'<div class="f-stop">Route stops here. The next choice is unavailable under these rules.</div>':'')+
       (choices||button('again','Play again'))+'</div>';
   }
   const facts=['Goal · '+win,o.oath?['','Promise · Keep the light','Promise · Protect the pilot by ferry'][o.oath]:'',o.rumor?['','Pilots blamed','Broken beacon reported'][o.rumor]:'',path].filter(Boolean);
   content+='<div class="f-log">'+facts.join(' / ')+'</div>';
   const conditions=current.keys.map(k=>rules[k][0]+' '+(rules[k][7]?.[o[k]]??o[k]));
   content+='<div class="f-rule">'+conditions.join(' · ')+'<br>Ferry available on '+all.filter(r=>r.outcome==='sail').length+' paths · Beacon on '+all.filter(r=>r.outcome==='light').length+'</div>';
   board.innerHTML=content;
 }
 if(live)board.onclick=e=>{
   const key=e.target.closest('button')?.dataset.key;
   if(!key)return;
   if(key==='undo')history.pop();
   else if(key==='routes')ledger=!ledger;
   else if(key==='again')history=[];
   else if(key.startsWith('route-')){
     history=all.filter(r=>r.outcome===key.slice(6)).sort((a,b)=>a.path.length-b.path.length)[0].path.slice();
     ledger=false;
   }else history=accepted.concat(key);
   refresh();
   if(!e.detail)board.querySelector(ledger?'.f-content button:not(:disabled)':'.f-content button:not(:disabled),.f-stop')?.focus({preventScroll:true});
 };
 views.add(update);
 return {
  set(item,v){
    if(live&&current!==item){history=[];ledger=false}
    current=item;o=settings(item,v);all=routes(o);update();
    if(live)for(const cb of views)if(cb!==update)cb();
  },
  reset(){if(live){history=[];ledger=false;refresh()}},draw(){},
  saveView:()=>({history,ledger}),
  restoreView(data,here){
    if(!here||!Array.isArray(data?.history))return;
    history=data.history.filter(id=>Object.hasOwn(labels,id)).slice(0,6);
    ledger=data.ledger===true;refresh();
  },
  promptSettings:()=>accepted.length?' Play these choices in order. '+accepted.map(id=>labels[id]).join(' → ')+'.':''
 };
}
window.guide={items,studies,sources:{},mount,title:'Narrative & dialogue systems',noun:'scenes',
 description:'The Last Crossing. Play a conversation at a fogbound harbour, then rewind or inspect the routes.',
 intro:'An original playable story. Choose a response, then try changing the rules mid-scene. The same choices replay until a gate blocks them. Undo takes back one action. Routes explores every legal path, including any repeated errands. A pinned comparison follows your choices with the earlier rules.',
 pairs:[
 ['foldback','branching','Split or reunite?','Warn Mara and compare the next location.'],
 ['intent','voice','Intention or quotation?','Compare the labels before you answer.'],
 ['cosmetic','delayed','Attitude or consequence?','Warn Mara, then go to departure and compare launch access.'],
 ['threshold','logic','One key or two?','Try warning without a chart. Inspect both launch rules.'],
 ['trust','respect','Trust or respect?','Warn first, then compare access at departure.'],
 ['hub','salience','Offer jobs or select one?','Compare the job lists after the opening line.'],
 ['budget','deadline','Last hour','Try a repair before departure and compare the remaining options.'],
 ['outcomes','testing','Which endings survive?','Open Routes and compare the reachable endings.']
 ],model:{settings,begin,options,apply,replay,routes,say,detail}};
})();
