// A reader steps through original passages. Reading order, chronology and the
// number of tellings stay separate. No clock measures the reader's own speed.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,row,sources}=window.ferry;
 const handbook=(title,key)=>['Living Handbook of Narratology · '+title,'https://www-archiv.fdm.uni-hamburg.de/lhn/node/'+key+'.html'];
 sources({
   time:['University of Tübingen · Narrative time','https://uni-tuebingen.de/en/233933'],
   order:handbook('Time',106),discourse:handbook('Speech representation',47),
   tell:handbook('Narrator',44),listener:handbook('Narratee',60),levels:handbook('Narrative levels',32),
   meta:handbook('Metanarration and metafiction',50),
   arrangement:['Brewer & Lichtenstein · Event schemas and reader ratings (PDF)','https://files.eric.ed.gov/fulltext/ED199668.pdf#page=2'],
   emotion:['Brewer & Lichtenstein · A structural-affect theory of stories (PDF)','https://files.eric.ed.gov/fulltext/ED222854.pdf#page=18'],
   suspense:['Stanford Encyclopedia of Philosophy · The paradox of suspense','https://plato.stanford.edu/entries/paradox-suspense/']
 });
 // Each entry contains an excerpt and a check answerable from that excerpt.
 // The final beat gives the rationale, even after a correct guess.
 const play=script=>({
   endings:{yes:'Checked',no:'Look again'},speaker:'Reading desk',goal:'Check the passage',
   scene(s,o){
     const {pages,question,answers,right,reason,aside,track}=script(o);
     const i=Math.min(s.turn,pages.length-1);
     const [label,text,...stats]=pages[i];
     const final=i===pages.length-1;
     const choices=final?answers.map((answer,j)=>finish('answer-'+j,answer,j===right?'yes':'no',j===right,reason)):
       [act('page-'+i,'Next passage',{})];
     return frame(label,text,choices,[['Passage',(i+1)+'/'+pages.length],...stats],
       track?track(i):row(pages.map(([k])=>k),i),s.at==='end'?'':final?question:aside);
   }
 });
 const cues=pick('Time cues',['Dates only','Phrases only','Both'],2);
 const days=count('Days between events',1,5,2);
 const people=['Mara','Kit'];
 const actor=pick('Lead',people);
 const route=['Find','Mend','Test','Light'];
 chapter({
   group:'Story order',prompt:'How do I open on the rescue without changing which event caused it?',
   refs:'time order',
   note:'Narrative order compares the sequence of events in the world with the sequence in which they are told. An analepsis returns to an earlier event. A prolepsis jumps ahead. The calendar under each passage is a teaching aid. The only thing these passages rearrange is the order of presentation.',
   experiment:'Follow the highlighted event through all four passages. Keep the same spacing and lead, then compare the move back in time with the leap forward.',
   fields:{cues,days,actor,skip:count('Events displaced',1,2,1)},
   rows:[
     ['analepsis','Narrative flashback','skip days cues actor',
       'A flashback returns to an earlier event from a later point in the telling. It can supply the cause of something the reader just saw.',
       'Step to the recovered glass. Count how many earlier days you cross before returning to the thread.',
       'An unclear return can leave the reader in the wrong period. This changes presentation only. The player cannot alter the past.',
       'Reveal a prior cause after its first visible effect. Preserve the underlying dates and make the return to the present legible.',
       'Write the actual chronology separately. Confirm the backward move supplies an earlier event and every later result remains possible.'],
     ['prolepsis','Flashforward','skip days cues actor',
       'An early glimpse of the tested lens or working beacon shows a future result. Returning to the damaged lens then raises the question of how the crew got there.',
       'Move to the second passage, then the third. Compare the day numbers and the highlighted actions.',
       'Previewing the result may give away the central uncertainty. Leave a consequential question open if that matters.',
       'Show a specific later outcome early, then return to the unfinished work. Preserve the event order inside the fictional world.',
       'Compare the calendar with the reading order. Make sure a future detail is presented as a preview and the intervening steps still occur.'],
     ['chronological-order','Chronological narration','days cues actor',
       'Events arrive in the order they happen. Reading each step before its consequence makes the chain of work easy to reconstruct.',
       'Follow the day numbers from finding the glass to lighting the beacon. Compare with the flashback.',
       'A straight sequence may delay the most pressing question. It does not require narrating every uneventful hour.',
       'Tell the same events in chronological order. Preserve causes and outcomes, skipping only intervals with no necessary action.',
       'Check that each dated event follows its prerequisite and every essential fact is available before its first use.']
   ],
   pair:['analepsis','prolepsis','A remembered cause or a future result?','Advance to the second passage. Check which event came before the opening in the story world.'],
   play:play(o=>{
     const prior=o.lesson==='analepsis',ahead=o.lesson==='prolepsis';
     const events=prior?(o.skip===1?[1,0,2,3]:[2,0,1,3]):ahead?(o.skip===1?[0,2,1,3]:[0,3,1,2]):[0,1,2,3];
     const name=people[o.actor];
     const lines=[name+' found a shard beneath the tower.',name+' fitted the shard into the cracked lens.',
      name+' tested the repaired lens with a candle.',name+' lit the beacon. The missing launch answered.'];
     return {
       pages:events.map((k,i)=>{
         const back=k<events[i-1],jump=k>events[i-1]+1;
         const marker=i===0?'':back?'Earlier. ':jump?'Later. ':'Next. ';
         const date='Day '+(1+o.days*k);
         return [route[k],(o.cues!==1?date+'. ':'')+(o.cues?marker:'')+lines[k],['Story day',1+o.days*k]];
       }),
       track:i=>route.map((label,j)=>[label,events[i]===j?'now':events.indexOf(j)<i?'done':'']),
       question:'What is the first event in the world?',answers:['Finding the glass','Testing the lens','Lighting the beacon'],right:0,
       reason:'The glass was found first. The repair made the test possible, and the beacon came last.',
       aside:'The strip follows story time. Next passage follows reading order.'
     };
   })
 });

 const hours=count('Elapsed hours',1,6,3),detail=count('Details',1,3,2);
 chapter({
   group:'Narrative duration',prompt:'Which minutes should I play in full, compress or leave out?',
   refs:'time order',
   note:'Genette’s familiar distinctions include scene, summary, pause and ellipsis. Dialogue can approximate an exchange as it unfolds. A summary condenses events. A descriptive pause suspends forward movement. An ellipsis leaves an interval unrepresented. The clocks mark fictional time. Word counts show text length, which is not a measurement of anyone’s reading speed.',
   experiment:'Compare the interval between a night watch and relief. Advance one passage at a time and inspect the clock. Try one detail and three, keeping the endpoints fixed.',
   fields:{hours,detail,actor,subject:pick('Detail in focus',['Lamp','Water','Dock'])},
   rows:[
     ['narrative-scene','Scene in real time','actor detail hours',
       'Direct turns let us experience an exchange at roughly the pace of speaking. The handover plays out instead of being recounted in a sentence.',
       'Read the handover aloud. Raise Details and compare the number of spoken turns before the relief arrives.',
       'Written dialogue can only approximate performed duration. Long scenes can give an incidental exchange undue emphasis.',
       'Dramatize one handover as a short exchange. Keep the watch duration and the essential information fixed.',
       'Read it aloud. Check that the turns can happen consecutively without an unmarked jump inside the exchange.'],
     ['narrative-summary','Narrative summary','hours detail actor',
       'A short report can cover hours of duty. It names what changed without presenting every watch action in real time.',
       'Lengthen the watch without adding a sentence. Compare the time covered by the same amount of prose.',
       'Summarizing a critical decision may hide the motive a player needs to judge its consequences.',
       'Compress routine work into a report. Retain the elapsed time, the result and any fact needed by the next scene.',
       'List the factual changes before and after compression. Check that the report describes what happened during the interval.'],
     ['narrative-pause','Descriptive pause','subject detail hours',
       'Description takes up space on the page while the fictional clock stays still. A detail can hold attention just before a long wait.',
       'Advance from the first line to the description. Compare the clock with the text length, then advance to the relief.',
       'A pause can interrupt urgent action. A moving object or an advancing clock may turn it into a brief scene instead.',
       'Insert a static description between two actions. Preserve their timing and avoid adding an intervening event.',
       'Check the fictional timestamp on both sides of the description. It should stay fixed until action resumes.'],
     ['narrative-ellipsis','Narrative ellipsis','hours actor subject',
       'Jumping to the relief omits the watch entirely. A changed object or a later hour lets the reader infer that time has passed.',
       'Step once. Inspect the clock and what has changed at the dock. Compare how much of the watch the summary describes.',
       'An omitted interval becomes confusing if it contains an unexplained reversal or an essential decision.',
       'Cut from the start of a routine interval to its result. Preserve the endpoint and give a clear elapsed-time cue.',
       'Identify the omitted interval and reconstruct the before and after state. Ensure no crucial choice depends on an unseen explanation.']
   ],
   pair:['narrative-summary','narrative-ellipsis','Mention the wait or leave a gap?','Advance once and inspect the clock. Which version tells you what happened during the watch?'],
   play:play(o=>{
     const end=(18+o.hours)%24,clock=h=>String(h).padStart(2,'0')+':00';
     const name=people[o.actor];
     const descriptions=[
       ['The lamp was green enamel.','Salt etched its rim.','A small moth lay inside the glass.'],
       ['The harbor was a sheet of tin.','A pale stain lay beneath the posts.','The far bank was a charcoal line.'],
       ['The dock had thirteen planks.','The last was split.','A brass nail stood proud of its edge.']
     ];
     const lines=[
       ['“All quiet?”','“Quiet.”'],['“And the light?”','“Still green.”'],['“How many boats?”','“Two.”']
     ].slice(0,o.detail).flat().join(' ');
     const summary=['logged the boats','checked the oil','counted the crates'].slice(0,o.detail).join(', then ');
     const passages=[['Watch',name+' took the watch.',18]];
     if(o.lesson==='narrative-scene')passages.push(['Exchange',lines,18]);
     if(o.lesson==='narrative-summary')passages.push(['Report','Over the next '+(o.hours===1?'hour, ':o.hours+' hours, ')+name+' '+summary+'.',end]);
     if(o.lesson==='narrative-pause')passages.push(['Detail',descriptions[o.subject].slice(0,o.detail).join(' '),18]);
     passages.push(['Relief',['The lamp was nearly dry.','The water was higher.','The dock was empty.'][o.subject]+' Relief had arrived.',end]);
     const answers=['An exchange','A report','A description','No passage'];
     const right=['narrative-scene','narrative-summary','narrative-pause','narrative-ellipsis'].indexOf(o.lesson);
     return {pages:passages.map(([label,text,h])=>[label,text,['Clock',clock(h)],['Words',text.split(/\s+/).length]]),
       question:'What came between the opening and relief?',answers,right,
       reason:['Two voices take turns at the start of the watch.','A sentence covers the tasks performed during the watch.',
         'The description stays at 18:00. It adds detail without advancing the clock.','No passage covers the watch. Only its endpoints are shown.'][right],
       aside:'Compare the words on this page with the time covered between pages.'};
   })
 });

 chapter({
   group:'Recounting an event',prompt:'Did it happen three times or did three people tell the story?',
   refs:'order time',
   note:'Narrative frequency compares how many times something happened with how often it is recounted. Singulative narration relates each occurrence separately. Repetitive narration revisits one event. Iterative narration gathers multiple occurrences into one account. The same harbor bell makes the distinction easier to count.',
   experiment:'Set the count to three. Follow the event number and passage number. In the repetitive version change the observer and check whether the number of events changes.',
   fields:{
     events:count('Occurrences',2,4,3),accounts:count('Accounts',2,4,3),actor,
     bell:pick('Signal',['Bell','Horn','Whistle']),when:pick('Routine',['Every dawn','Every night','Each watch'])
   },
   rows:[
     ['singulative','Singulative narration','events bell actor',
       'Each sounding gets its own account. A series of similar mornings can still preserve which specific one changed.',
       'Count the days and the separate tellings. Compare three occurrences with four.',
       'An account for every occurrence can become repetitive when nothing meaningful changes between them.',
       'Give each distinct occurrence a separate beat. Keep the recurring action recognizable and mark what differs each time.',
       'Count the event IDs and tellings. Each occurrence should be described exactly once.'],
     ['repetitive-narration','Repetitive narration','accounts actor bell',
       'Different tellers revisit the same sound. A shared timestamp keeps one event from looking like several alarms.',
       'Read each account. Track the witness and timestamp, then change which person begins.',
       'Repetition can suggest a new event unless the shared time and place are clear. A new account needs a reason to exist.',
       'Revisit one incident through several witnesses. Preserve a common event ID and time while varying what each witness noticed.',
       'Compare the accounts and verify the underlying event count remains one even when the telling count grows.'],
     ['iterative-narration','Iterative narration','events when bell',
       'A single line describes a recurring habit. The clock can advance through several watches without presenting each one separately.',
       'Change the number of occurrences. The passage remains a single statement about the whole routine.',
       'A habitual statement can hide an important exception. Give a turning point its own beat.',
       'Combine repeated incidents into a habitual statement. Keep the scope of the routine explicit and preserve any exception separately.',
       'Check the represented occurrence count against the number of tellings. One passage should cover the specified repeated event.']
   ],
   pair:['repetitive-narration','singulative','Three reports or three events?','Read the second passage and compare the timestamp with the witness.'],
   play:play(o=>{
     const name=['bell','horn','whistle'][o.bell],peopleHere=['Mara','Kit','The keeper','The cook'];
     const repeating=o.lesson==='repetitive-narration',once=o.lesson==='iterative-narration';
     const n=repeating?o.accounts:once?1:o.events;
     const pages=Array.from({length:n},(_,i)=>{
       const witness=peopleHere[repeating?(o.actor+i)%4:o.actor];
       const notice=['from the ferry','under the stairs','beside the gate','inside the galley'][i];
       if(once)return ['Routine','The '+name+' sounded '+['at each dawn','each night','at each watch'][o.when]+', '+o.events+' times in all.',['Events',o.events]];
       return ['Account '+(i+1),witness+' heard the '+name+' '+notice+'.',['At','Day '+(repeating?1:i+1)+' · 6am'],['Event',repeating?1:i+1]];
     });
     return {pages,question:'How many different soundings took place?',answers:['One','Two','Three','Four'],right:repeating?0:o.events-1,
       reason:repeating?'Every account describes day one at six. The witness changes.':'The signal sounds '+o.events+' separate times.',
       aside:'Passages count tellings. Dates identify the soundings.'};
   })
 });

 chapter({
   group:'Releasing information',prompt:'Should readers wonder what happens next or what happened before?',
   refs:'arrangement emotion order suspense',
   note:'Brewer and Lichtenstein had 103 college students read differently ordered versions of shared event sequences and rate suspense and surprise. Their results linked presentation order to different patterns of response. Their structural-affect account also describes curiosity about a marked gap. These ferry excerpts illustrate the proposal. They do not predict an individual reader’s feelings.',
   experiment:'Read the first passage of each version and write down a question. Does it concern the outcome, a missing cause or a detail whose importance only becomes apparent later?',
   fields:{
     cause:pick('Fault',['Split chain','Frayed rope','Bent hook']),
     outcome:pick('Outcome',['Launch recovered','Launch lost']),
     delay:count('Beats before reveal',0,3,2),
     disclose:pick('Hint',['Unmarked','Small hint','Explicit hint'],1)
   },
   rows:[
     ['suspense','Suspense','cause outcome delay',
       'An early threat makes the outcome worth anticipating. Ordinary actions between the warning and the answer can extend that uncertainty.',
       'Count how many beats follow the faulty fitting before you learn whether the launch returns.',
       'Delay alone cannot create concern for the outcome. A reader who knows the ending may still feel suspense.',
       'Introduce a clear threat before its consequence. Preserve the actual outcome and vary the wait with relevant intervening actions.',
       'Mark the first moment danger becomes legible and the later moment the outcome is known. Ask readers what remained uncertain between them.'],
     ['curiosity-gap','Curiosity about a missing cause','cause outcome delay',
       'The opening shows a result and flags a missing explanation. The reader can now work backward toward what caused the launch to drift.',
       'Read the result first. Track which clue would answer the investigator’s question.',
       'An obvious cause or a gap with no visible reason to care may not invite investigation.',
       'Start from a consequence and signal that a prior event is missing. Preserve the causal sequence and supply a recoverable answer.',
       'Ask a reader which earlier event is missing before revealing it. Check the explanation against the opening result.'],
     ['narrative-surprise','Narrative surprise','cause outcome delay disclose',
       'Withholding an important cause can make an ordinary departure read differently when the failure comes to light. A hint changes how predictable that revision is.',
       'Read once with an unmarked opening. Add the explicit hint and compare what the final passage can still reveal.',
       'A withheld event may feel arbitrary unless the reveal makes sense of the earlier evidence. Readers can also anticipate an intended surprise.',
       'Withhold a causal detail, then reveal it in a way that explains the earlier scene. Preserve continuity and prepare an optional subtle clue.',
       'Compare reader predictions before and after the reveal. Check that the earlier details still fit and the explanation requires no contradiction.']
   ],
   pair:['suspense','curiosity-gap','Threat first or result first?','Read both openings. Advance once and identify which unknown belongs to the past.'],
   play:play(o=>{
     const suspense=o.lesson==='suspense',curious=o.lesson==='curiosity-gap';
     const fault=['The chain had split.','The rope had frayed through.','The hook had bent open.'][o.cause];
     const result=o.outcome?'The launch was lost.':'The crew recovered the launch.';
     const first=suspense?fault+' The launch began drifting toward the reef.':
       curious?result+' The board demanded an answer. “Why did she drift?”':
       ['The harbor was quiet.','A sharp sound cut across the water.','Something on the mooring had failed.'][o.disclose];
     const wait=['Mara pulled on her coat.','A gull dropped a shell.','Kit lifted the binoculars.'];
     const pages=[['Opening',first],...wait.slice(0,o.delay).map((text,i)=>['Beat '+(i+1),text]),
       ['Reveal',suspense?result:curious?fault+' Nothing held the launch.':'The launch had drifted free. '+fault+' '+result]];
     return {pages,question:'Which information was explicit in the opening?',answers:['The exact fault','The outcome','Neither'],
       right:suspense?0:curious?1:2,reason:suspense?'The fault came first. The fate of the launch came last.':
         curious?'The opening named the result and made the missing cause explicit.':'The exact fault and the outcome were both left for the reveal.',
       aside:'Before continuing, try to say what you still want to know.'};
   })
 });

 const object=pick('Object',['Lamp','Compass','Ticket']);
 chapter({
   group:'Speech and thought',prompt:'How do I keep a character’s voice in third-person narration?',
   refs:'discourse perspective',
   note:'Direct discourse presents words as quoted. Indirect discourse reports them from another vantage point. Free indirect discourse can combine third-person narration with the vocabulary and emphasis of a character. Related distinctions apply to thought. The same objection appears below in five forms.',
   experiment:'Hold Mara, the lamp and the tense fixed. Compare the pronoun, the ownership of the object and the words now or then. Is anyone else in the scene able to hear the objection?',
   fields:{
     actor,object,voice:pick('Character’s phrase',['Ridiculous','What a mess','Just my luck']),
     distance:pick('Reporting scene',['At the time','The next morning'],1),tag:pick('Speaker tag',['Before','After'])
   },
   rows:[
     ['direct-speech','Direct speech','actor object voice tag',
       'Quotation presents the objection in the character’s own words. Pronouns and time words are anchored to the moment of speaking.',
       'Move the attribution from before to after the quotation. Compare the exclamation and the word now.',
       'A long exchange can lose its speaker if tags and context are both missing. A quotation can also interrupt a compressed report.',
       'Present the objection as direct speech. Preserve the character’s vocabulary, intended meaning and time of utterance.',
       'Check that the quotation can stand alone as something the character says. Move the tag without changing the quoted words.'],
     ['indirect-speech','Indirect speech','actor object distance',
       'A reporting clause can carry the character’s information while the narrator adjusts person and time references to fit the report.',
       'Move the report to the next morning. Compare my with her or his, and now with then.',
       'Paraphrase can smooth away individual diction. A tense shift depends on context and language.',
       'Convert the line into an indirect report. Preserve who lost what and when, adapting pronouns and time references to the new telling.',
       'Reconstruct the original claim from the report. Check that the viewpoint shift has not changed the event.'],
     ['free-indirect','Free indirect discourse','actor object voice',
       'A third-person sentence can carry a character’s sharp vocabulary and immediate sense of now. It lets the objection color the narration without a speech tag.',
       'Find the character’s exclamation beside a third-person pronoun. Compare with the tagged indirect report.',
       'Without enough context the reader may attribute the judgment to the narrator. This example deliberately establishes the character first.',
       'Blend the character’s idiom into third-person narration. Preserve narrative person and tense while removing the explicit reporting clause.',
       'Locate the grammatical cues to the narrator and the expressive cues to the character. Verify both support the same event.'],
     ['interior-monologue','Interior monologue','actor object voice',
       'The reader hears a private first-person thought directly. A nearby character has no reason to respond to it as spoken dialogue.',
       'Compare the wording with Direct speech. On the second passage, check whether the other sailor heard anything.',
       'An unmarked thought can be mistaken for spoken words. Establish the private channel before relying on it.',
       'Show the thought in the character’s own words. Preserve privacy and prevent nearby characters from reacting to information they lack.',
       'Trace who knows the thought before and after the passage. Check both the first-person wording and the absence of an audible reply.'],
     ['thought-report','Thought report','actor object distance',
       'A narrator can summarize a character’s realization without presenting its exact wording. This is often called psycho-narration.',
       'Compare the realization with the quoted internal line. Count how many of the character’s own words survive.',
       'A report can imply access to thoughts that the current narrator should not possess. Check the viewpoint boundary.',
       'Replace the quoted internal line with a concise thought report. Preserve the realization and keep the listener unaware.',
       'Check the narrator’s access to the mind in question and verify the thought has not become a spoken disclosure.']
   ],
   pair:['indirect-speech','free-indirect','Whose words are these?','Compare the reporting tag with the character’s unquoted exclamation. Advance to check whether the sailor heard it.'],
   play:play(o=>{
     const name=people[o.actor],own=o.actor?'his':'her',pron=o.actor?'he':'she';
     const item=['lamp','compass','ticket'][o.object],idiom=['Ridiculous','What a mess','Just my luck'][o.voice];
     const quote='“'+idiom+'! My '+item+' is missing now.”';
     const direct=o.lesson==='direct-speech',indirect=o.lesson==='indirect-speech',spoken=direct||indirect;
     const report=own+' '+item+(o.distance?' was missing then.':' is missing now.');
     const line=direct?(o.tag?quote+' '+name+' said.':name+' said, '+quote):
       indirect?name+(o.distance?' said that ':' says that ')+report:
       o.lesson==='free-indirect'?name+' searched the locker. '+idiom+'! Now '+pron+' had lost the '+item+'.':
       o.lesson==='interior-monologue'?name+' thought, '+quote:
       name+(o.distance?' realized that ':' realizes that ')+report;
     return {
       pages:[['Locker',line,['Focus',name]],['Deckhand',spoken?'“Did you say your '+item+' was missing?”':
         'The deckhand hummed on, unaware of the loss.',['Audible',spoken?'Yes':'No']]],
       question:'Was the deckhand given the information aloud?',answers:['Yes','No'],right:spoken?0:1,
       reason:spoken?'The character spoke. The deckhand could respond to what was heard.':'The reader learned about the loss privately. The deckhand never heard a line.',
       aside:'Look for a speech or thought tag. Notice who owns the object.'
     };
   })
 });

 const addressee=pick('Addressed to',['A friend','The harbor board','A trainee']);
 chapter({
   group:'Who tells whom',prompt:'Does the person telling the story also appear in it?',
   refs:'tell listener levels',
   note:'A participant narrator belongs to the story being told. An external narrator can describe the same events without appearing in them. A narratee is the addressee constructed by the telling, who can differ from the actual reader. A narrator may address someone directly while remaining outside the events described.',
   experiment:'Compare the two accounts of the return with the same lead and addressee. Then change only the addressee and look for the greeting and explanation that change.',
   fields:{
     actor,addressee,role:pick('Participant’s role',['At the helm','Witness on shore']),
     signal:pick('What happened',['A horn sounded','The lamp failed']),
     familiar:pick('Shared knowledge',['Knows the route','New to the route'],1)
   },
   rows:[
     ['participant-narrator','Participant narrator','actor role signal addressee',
       'The person telling the story also took part as a character. A participant can be the one at the helm or a witness on shore.',
       'Change from helmsman to witness. Locate the narrator inside each described scene.',
       'A first-person narrator may know more in hindsight than they knew then. Identify how they learned facts outside their view.',
       'Write the event with a participating narrator, also called a homodiegetic narrator. Keep the event fixed and make their role legible.',
       'Point to the narrator’s action or observation inside the story. Distinguish what they experienced from what they learned later.'],
     ['external-narrator','External narrator','actor signal addressee',
       'The voice can recount the voyage while remaining absent from the events. It may still address a listener and focus on one character.',
       'Change the listener, then the lead sailor. Check whether the telling voice ever steps onto the pier.',
       'An external narrator is not automatically all-knowing. Decide separately whose private information is available.',
       'Use a heterodiegetic narrator who takes no part in the events. Preserve the cast and the chosen limits on knowledge.',
       'List the characters present in the event and distinguish the telling voice from each one. Check access to any private thought.'],
     ['narratee','Narratee','addressee familiar signal',
       'An account aimed at a trainee may explain a route that a friend already knows. The imagined listener shapes the telling even when the real reader stays the same.',
       'Compare the first phrase addressed to the board and to a friend. Remove shared knowledge and read the extra explanation.',
       'Assuming familiarity can hide information from the actual reader. Give them another way to recover a missing fact.',
       'Address the same incident to two in-story listeners. Preserve the facts and adjust the framing and explanatory detail for each audience.',
       'Identify the intended listener from the greeting and assumptions. Compare the actual events in both accounts.']
   ],
   pair:['participant-narrator','external-narrator','Inside the events or outside them?','Keep the horn and the same sailor. Find who takes the helm in each telling.'],
   play:play(o=>{
     const lead=people[o.actor],inside=o.lesson==='participant-narrator',address=o.lesson==='narratee';
     const recipient=['Dear friend','Members of the board','New pilot'][o.addressee];
     const event=o.signal?'the lamp failed':'the horn sounded';
     const intro=recipient+', '+(address&&o.familiar?'the west channel is our route home. ':'here is the account you asked for.');
     const text=inside?(o.role?'I was on the quay when '+event+'. I watched '+lead+' bring the ferry in.':
      'I was at the helm when '+event+'. I brought the ferry home. Signed, '+lead+'.'):
      'When '+event+', '+lead+' brought the ferry home through the west channel.';
     return {pages:[['Address',intro],['Return',text]],aside:'First identify the intended listener. Then identify the teller.',
       question:address?'Who received the account?':'Was the narrator present in the incident?',
       answers:address?['Friend','Board','Trainee']:['Yes','No'],right:address?o.addressee:inside?0:1,
       reason:address?'The opening addresses the '+['friend','board','trainee'][o.addressee]+'.':
        inside?'The narrator places themself '+(o.role?'on the quay.':'at the helm.'):'The teller reports the incident from outside the action.'};
   })
 });

 chapter({
   group:'Stories inside stories',prompt:'When does a story within a story cross into the scene around it?',
   refs:'levels meta',
   note:'An embedded account creates another narrative level. Metalepsis crosses a boundary between levels. A narrator can also reflect on the act of telling, known as metanarration, or draw attention to the tale as constructed fiction, known as metafiction. These devices can occur together. The ferry tales isolate one move at a time.',
   experiment:'Read the embedded story with a ticket and then with a lamp. Locate the object after the inner story ends. Compare that change with merely commenting on the way the account is told.',
   fields:{
     object,actor,medium:pick('Inner account',['A spoken memory','A notebook','A tale over the radio']),
     gesture:pick('Crossing',['Object comes out','Listener steps in']),
     comment:pick('Comment about',['Opening','Ending','Selected detail'])
   },
   rows:[
     ['embedded-story','Embedded narrative','actor medium object',
       'A character inside the ferry scene can become the teller of a second story. Returning to the outer scene lets the listener respond to it.',
       'Track the named teller as the account opens and closes. Check where the object remains.',
       'A second voice alone does not guarantee a second story level. Mark the change of situation and the return.',
       'Frame a short embedded tale in an ongoing conversation. Preserve the outer listener and make the return unambiguous.',
       'Map the outer scene, the inner incident and the resumed frame. Verify their objects and speakers stay on the intended levels.'],
     ['metalepsis','Narrative metalepsis','actor object gesture',
       'A thing from the story can land in the listener’s hand, or the listener can enter the tale. That impossible movement crosses the boundary the frame established.',
       'Change the direction of the crossing. Identify what was allowed to move between the two levels.',
       'Once the boundary is crossed, readers may wonder why every other obstacle cannot be bypassed. Set limits on the exception.',
       'Establish a boundary between two narrative levels and allow one deliberate crossing. Preserve the normal rules on either side.',
       'Locate the crossing beat and verify the person or item was previously confined to the other level. Show its consequence in the frame.'],
     ['metanarration','Metanarration','actor object comment',
       'The teller can interrupt an account to explain a choice about its telling. That can happen without questioning whether the incident was real.',
       'Move the comment between the opening, ending and detail. Identify the specific storytelling decision it discusses.',
       'A long explanation can replace the event the audience came to hear. Let the account resume quickly.',
       'Let the narrator comment on how they are telling the event. Preserve its reality within the story and resume the same incident.',
       'Check that the comment concerns the telling and introduces no claim that the event was invented.'],
     ['metafiction','Metafiction','actor object comment',
       'A comment that calls the harbor invented makes the reader notice the story as a constructed object.',
       'Compare the comments about the opening. Find the word or phrase that identifies the fiction as invented.',
       'Exposing construction can distance readers who were invested in the characters. Decide what the disclosure adds.',
       'Acknowledge the story’s constructed nature once, preserving the underlying incident and its consequence.',
       'Distinguish a statement about invention from a narrator merely explaining their order of telling. Check how the following event reads.']
   ],
   pair:['metanarration','metafiction','A choice of wording or a claim of invention?','Advance to the comment. Locate any explicit statement that the story is fictional.'],
   play:play(o=>{
     const name=people[o.actor],item=['lamp','compass','ticket'][o.object];
     const crossing=o.lesson==='metalepsis',embedded=o.lesson==='embedded-story';
     const start=name+[' began a story for the keeper.',' handed the keeper a notebook.',' told the keeper a tale by radio.'][o.medium];
     const inside='“Far away, a child on a dry riverbed found a '+item+'.”';
     if(crossing||embedded){
       const end=embedded?'The keeper looked around the cabin. “What happened to the child?”':
        o.gesture?'The keeper stepped out of the cabin and into the tale. The child waved.':
        'The child reached out of the story. A real '+item+' dropped into the keeper’s hand.';
       return {pages:[['Cabin',start],['Tale',inside],['Return',end]],question:'What crossed between levels?',
        answers:['The object','The listener','Neither'],right:embedded?2:o.gesture,
        reason:embedded?'The keeper heard about an item within a tale. Both levels stayed separate.':
         o.gesture?'The keeper entered the inner story.':'An object left the inner story and entered the cabin.',
        aside:'Track the keeper and the '+item+' separately.'};
     }
     const fiction=o.lesson==='metafiction';
     const note=(fiction?
      ['I invented this child for the opening.','The ending exists only because I made it up.','My editor asked me to invent the '+item+'.']:
      ['I should have started a little earlier.','I am leaving the ending until last.','Let me describe the '+item+' more carefully.'])[o.comment];
     return {pages:[['Account',name+' began. '+inside],['Comment',name+' paused. “'+note+'”'],['Resumption','“The child took the '+item+' home.”']],
       question:'Does the comment explicitly expose an invention?',answers:['Yes','No'],right:fiction?0:1,
       reason:fiction?'The teller names an invented element.':'The teller comments on the way the account is given.',aside:'Read the teller’s interruption before answering.'};
   })
 });
})();