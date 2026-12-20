// Deterministic prose examples. Choices determine which fact, template or
// alternative a reader sees. The same chosen path is safe to replay or undo.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 sources({
   grammar:['Kate Compton · Tracery rule syntax','https://github.com/galaxykate/tracery/blob/master/readme.md'],
   banks:['TextGenEd · Deconstructing and reconstructing form with Tracery','https://wacclearinghouse.org/repository/collections/textgened/creative-explorations/deconstructing-and-reconstructing-genre-and-form-with-tracery/'],
   recorded:['Emily Short · Memory and knowledge for characters','https://emshort.blog/2019/03/05/describing-a-procedurally-generated-world/'],
   proc:['Emily Short · Procedural text generation in IF','https://emshort.blog/2014/11/18/procedural-text-generation-in-if/'],
   messages:['Unicode · Formatting messages with ICU','https://unicode-org.github.io/icu/userguide/format_parse/messages/'],
   numberRules:['MDN · Intl.PluralRules','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules'],
   cldr:['Unicode CLDR · Language plural rules','https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html']
 });
 const showCode=(name,fn)=>{window.guide.items.find(item=>item.id===name).run=fn};
 const complete=(s,end='Archive this version')=>[finish('done',end,'done',true,s)];
 const deck=['Mara','Kit','Nia','Ari'];
 const goods=['anchor','oil tin','rope','box'];
 const plurals=['anchors','oil tins','ropes','boxes'];
 const station=['pier','ferry','tower','beach'];
 const item=pick('Prop',goods);
 const actor=pick('Sailor',deck);
 function expand(pattern,rules,seed,depth=0){
   if(depth>4)throw Error('Expansion limit');
   let count=0;
   return pattern.replace(/#([a-z]+)#/g,(_,name)=>{
     const choices=rules[name];
     if(!choices?.length)throw Error('Missing rule '+name);
     const slot=Math.floor(seed/4**count++)%choices.length;
     return expand(choices[slot],rules,seed+7*(depth+1)+count,depth+1);
   });
 }
 chapter({
   group:'Generating prose',prompt:'How do I keep a generated sailor from changing names halfway through a paragraph?',
   refs:'grammar banks recorded',
   note:'Tracery can expand named rules inside other rules and transform the result with modifiers. Binding one expansion to a name lets an author reuse it. This small JavaScript grammar chooses alternatives from a visible variation number, uses a fixed English inflection table and caps nesting. It does not evaluate arbitrary rules.',
   experiment:'Generate a follow-up twice, with a bound name and a fresh draw. Then keep the name fixed and compare two sentence structures using the same vocabulary.',
   fields:{
     seed:count('Variation',0,63,21),pattern:pick('Start rule',['Report','Diary','Question']),
     pool:count('Word bank width',2,4,4),
     bind:pick('Name in second line',['Reuse first name','Draw again'],1),actor,item,
     format:pick('Noun treatment',['Dictionary form','With article','Plural'],1),
     cap:pick('Position',['Start of label','In a sentence'])
   },
   rows:[
     ['grammar-expansion','Generative grammar','seed pattern pool',
       'A sentence rule can expand into a smaller phrase that chooses its own words. Swapping the start rule changes the shape of the report without rewriting every combination.',
       'Keep Variation fixed and switch from a report to a question. Inspect the rule names below the sentence.',
       'Grammatical combinations can still be implausible. The vocabulary here is limited to items a sailor might actually move.',
       'Write a small generative grammar with an explicit starting rule, reusable phrase rules and bounded expansion. Preserve the intended world facts.',
       'Repeat a fixed seed, inspect the expansion trace and test every start rule. Check for unresolved symbols and impossible combinations.'],
     ['bound-name','Bound text variable','actor seed bind',
       'Saving the chosen name keeps a second sentence attached to the same person. Drawing again can quietly change the subject.',
       'Read the follow-up with Mara as the first sailor. Draw again instead of reusing her name and vary the draw.',
       'A second draw can coincidentally match the first. Compare the stored identities as well as a few sample strings.',
       'Bind the generated character once, then reuse the same identity throughout the passage. Preserve independent variation in unrelated details.',
       'Test several seeds in which the next draw would be different. The bound version must retain the first identity on every reference.'],
     ['word-modifiers','Word modifiers','item format cap',
       'A rule can transform a selected noun after the draw. The same object can supply an article, a plural form or a capitalized label.',
       'Compare BOX and ANCHOR under plural and article modes. Move the result from a label into a sentence.',
       'Spelling alone cannot reliably predict pronunciation or every plural. This English example stores the correct forms for four nouns.',
       'Transform a selected noun for its grammatical context. Keep the underlying object ID and use an explicit inflection source.',
       'Test singular articles before vowel and consonant sounds, plural spellings and sentence position. Verify the selected item never changes.']
   ],
   play:{
     endings:{done:'Draft archived'},goal:'Inspect a draft',speaker:'Writing desk',
     scene(s,o){
       let text='',stats=[],track=[],aside='';
       const choices=[];
       if(o.lesson==='grammar-expansion'){
         const templates=['#who# inspected #cargo#.','By dusk, #who# had inspected #cargo#.','Did #who# inspect #cargo#?'];
         const rules={who:deck.slice(0,o.pool),cargo:['the #item# on the #place#','the #item# by the #place#'],
          item:goods.slice(0,o.pool),place:station.slice(0,o.pool)};
         const n=(o.seed+s.turn)%64;
         text=expand(templates[o.pattern],rules,n);
         stats=[['Variation',n],['Bank width',o.pool]];
         track=[['Start','done'],['who','done'],['cargo','done'],['item + place','now']];
         aside='Start rule · '+templates[o.pattern];
         if(s.turn<3)choices.push(act('next','Next variation',{}));
       }else if(o.lesson==='bound-name'){
         const first=deck[o.actor],second=deck[o.bind?o.seed%4:o.actor];
         text=first+' found a sealed bottle.'+(s.turn?' '+second+' tucked the bottle into a coat.':'');
         stats=[['First',first],['Next',s.turn?second:'—']];
         aside=s.turn?second===first?'The names match in this version.':'The subject changed on the second line.':'Both lines should follow one sailor.';
         if(!s.turn)choices.push(act('continue','Generate the next line',{}));
       }else{
         const noun=goods[o.item],label=[noun,(o.item<2?'an ':'a ')+noun,plurals[o.item]][o.format];
         text=o.cap?('The inventory '+(o.format?'lists '+label:'uses the headword “'+label+'”')+'.'):
           label[0].toUpperCase()+label.slice(1);
         stats=[['Noun',noun],['Object ID',o.item+1]];
         aside='The label changes after selection. Try the plural of box.';
       }
       if(o.lesson!=='bound-name'||s.turn)choices.push(...complete(text));
       return frame('Draft',text,choices,stats,track,aside);
     }
   }
 });
 showCode('grammar-expansion',expand);

 const room=pick('Starting room',['Cabin','Pier','Tower']);
 const entries=['The pilot checks a list.','The lamp is burning.','A rope trails into the water.','A locked box sits on the floor.'];
 function rankVisible(places,where,exclude,ordering){
   const order=[[0,1,2,3],[2,1,3,0],[1,3,2,0]][ordering];
   return order.filter(i=>places[i]===where&&i!==exclude);
 }
 chapter({
   group:'Describing a generated world',prompt:'How can the room text reflect what is actually there?',
   refs:'proc recorded scenery',
   note:'Short describes selecting what is worth mentioning, ordering the selected facts and giving special combinations their own wording. A missing custom paragraph can fall back to individual descriptions. This miniature harbor keeps object locations separate from what the description chooses to include.',
   experiment:'Read the pier with the rope visible and then concealed. Walk to the tower. Compare which facts disappear because the scene changed with which disappeared because the writer filtered them.',
   fields:{
     room,rope:pick('Rope location',['Cabin','Pier','Tower'],1),
     excluded:pick('Omit from the text',['Nothing','Pilot','Lamp','Rope','Box']),
     order:pick('Mention first',['Pilot','Hazard','Light']),
     box:pick('Box location',['Cabin','Pier','Tower']),
     lantern:pick('Lamp location',['Cabin','Pier','Tower'],1),
     custom:pick('Combined wording',['Individual descriptions','Use a special paragraph'],1)
   },
   rows:[
     ['content-selection','Content selection','room=1 rope excluded box=1',
       'A room description first decides which facts belong in view. An object can be present in the model and deliberately omitted from the prose.',
       'Keep the rope on the pier and omit it. Compare the room inventory, selected details and final description.',
       'Suppressing clutter can accidentally conceal an essential clue. Treat omission as a separate rule from existence.',
       'Build room text from visible local facts. Preserve the complete inventory and make deliberate omissions inspectable.',
       'Move the object, then omit it without moving it. Verify the model, selected facts and output differ only where intended.'],
     ['description-order','Description ordering','room=1 order rope',
       'The same facts can introduce a person, a hazard or a light first. Reordering the sentences changes emphasis without changing the room.',
       'With the pilot, rope and lamp at the pier, cycle Mention first. Check that the selected set stays the same.',
       'A priority order cannot fix ambiguous references such as “it” if the antecedent moves later.',
       'Rank selected room facts by the scene’s purpose. Preserve every selected fact and ensure each sentence stands on its own.',
       'Compare the list as a set before and after ordering. Verify the intended fact leads whenever it is present.'],
     ['description-override','Conditional paragraph','room=1 lantern box=1 custom',
       'A special paragraph can describe a meaningful combination more naturally than several isolated sentences. Independent descriptions cover every other case.',
       'Keep the box and lamp together, then move one. Count how often each is mentioned in the final description.',
       'A specialized paragraph that fails to consume its component facts may describe the same thing twice.',
       'Use a specific paragraph when two room facts coincide. Consume both facts once and keep a fallback description for either fact alone.',
       'Test both present, either alone and neither. Each visible item should be represented once with the same underlying state.']
   ],
   pair:['content-selection','description-order','Filter or reorder?','Read the pier. Compare the selected count with the order of the same four kinds of detail.'],
   play:{
     endings:{done:'Notes filed'},goal:'Inspect the map and description',speaker:'Room notes',
     start:o=>({where:o.room}),
     scene(s,o){
       const places=[1,o.lantern,o.rope,o.box],names=['Pilot','Lamp','Rope','Box'];
       const here=places.filter(k=>k===s.where).length;
       const ids=rankVisible(places,s.where,o.excluded-1,o.order);
       const paragraph=o.lesson==='description-override'&&o.custom&&ids.includes(1)&&ids.includes(3);
       const text=ids.flatMap(i=>paragraph&&i===1?['A burning lamp lights the locked box on the floor.']:
         paragraph&&i===3?[]:[entries[i]]).join(' ')||'There is nothing to report.';
       const choices=[],rooms=['Cabin','Pier','Tower'];
       if(!s.turn)for(const [i,name] of rooms.entries())if(i!==s.where)choices.push(act('room-'+i,'Walk to the '+name.toLowerCase(),{where:i}));
       choices.push(...complete(text,'File the description'));
       return frame(rooms[s.where],text,choices,[['Present',here],['Selected',ids.length]],
         ids.map(i=>[names[i],'done']),'Inventory here · '+(names.filter((_,i)=>places[i]===s.where).join(', ')||'none')+'.');
     }
   }
 });
 showCode('content-selection',rankVisible);

 const site=pick('True location',['Quay','Island','Tower'],2);
 const ports=['quay','island','tower'];
 chapter({
   group:'Character knowledge',prompt:'Can a helpful NPC be sincerely wrong about where to go?',
   refs:'recorded conversation',
   note:'Short distinguishes facts in the world, a character’s beliefs and what one character thinks another knows. This dispatch separates those records. The trust rule and the way a witness updates a belief are local choices. Displaying all three records lets a writer diagnose an accidental leak of information.',
   experiment:'Keep the launch at the tower. Change what Mara saw, then what she thinks Kit saw. Compare the advice with the true location and test the result of following it.',
   fields:{
     site,belief:pick('Mara believes',['Quay','Island','Tower','Does not know'],1),
     knows:pick('Kit knows the truth',['No','Yes']),assumes:pick('Mara thinks Kit knows',['No','Yes'],1),
     trust:pick('Mara trusts your report',['No','Yes'],1),heard:pick('Your report',['Quay','Island','Tower'],2),
     source:pick('Who saw it?',['Neither','Mara','Kit','Both'],2)
   },
   rows:[
     ['false-belief','False belief','site belief source=0',
       'An NPC can give sincere advice that sends the player to the wrong place. The statement comes from the speaker’s belief while arrival tests the world.',
       'Place the launch at the tower and let Mara believe it is at the island. Ask Mara and follow the advice. Give her a direct sighting.',
       'An incorrect report can look like a continuity error unless players can discover how the speaker came to believe it.',
       'Keep a character’s belief separate from the actual object location. Preserve the speaker’s sincerity and expose evidence that can update the belief.',
       'Test agreement, error and ignorance. A direct sighting should update the witness without moving the object.'],
     ['second-order-belief','Beliefs about another character','site knows assumes',
       'Mara can think Kit already knows the location and skip a warning. A wrong assumption about someone else’s knowledge creates a communication gap.',
       'Leave Kit uninformed. Ask Mara to brief him, then toggle whether she believes he already knows.',
       'Adding beliefs about every other character grows costly. Model the particular misunderstanding that can affect a scene.',
       'Track what one speaker assumes a second person knows. Preserve the second person’s actual knowledge and the shared world state.',
       'Vary knowledge and assumption independently. Test the missed warning when only the assumption is true.'],
     ['hearsay-update','Updating from testimony','site belief heard trust',
       'A trusted report can replace a character’s prior belief. An unreliable report can make the advice worse without changing the world.',
       'Tell Mara the launch is at the tower. Compare whether she accepts the report and try a deliberately incorrect update.',
       'A binary trust decision compresses uncertainty. A source may be credible about one fact and unreliable about another.',
       'Update an NPC’s belief from testimony only when the chosen source rule accepts it. Preserve the original fact and record the source.',
       'Test true and false reports under both trust settings. Undo the conversation and check the prior belief returns.']
   ],
   pair:['false-belief','hearsay-update','Direct observation or a report?','Keep Mara’s prior belief wrong. Compare the available ways of correcting her.'],
   play:{
     endings:{met:'Launch found',missed:'Wrong stop'},goal:'Locate the launch',speaker:'Dispatch',
     start:o=>({belief:o.lesson==='false-belief'&&(o.source&1)?o.site:o.belief,kit:!!o.knows,
       sent:false,source:o.lesson==='false-belief'&&(o.source&1)?'sighting':'prior'}),
     scene(s,o){
       const choices=[],second=o.lesson==='second-order-belief',advice=ports[s.belief]||'?';
       let text=s.reply||'“The launch moved. Where should we meet?”',stats=[['Truth',ports[o.site]]];
       const travel=(id,name,where)=>finish(id,name,where===o.site?'met':'missed',where===o.site,
         where===o.site?'There it is. The launch waits at the '+ports[o.site]+'.':'No luck. The launch was at the '+ports[o.site]+'.');
       if(second){
         if(!s.sent)choices.push(act('brief','Ask Mara to brief Kit',{sent:true,kit:s.kit||!o.assumes,reply:o.assumes?
           '“Kit knows already.”':'Mara sends the location to Kit.'}));
         choices.push(travel('kit','Let Kit lead',s.kit?o.site:-1));
         stats.push(['Kit knows',s.kit?'Yes':'No'],['Mara thinks',o.assumes||s.sent?'Yes':'No']);
       }else{
         if(o.lesson==='hearsay-update'&&!s.sent)choices.push(act('report','Tell Mara to try the '+ports[o.heard],
           {sent:true,belief:o.trust?o.heard:s.belief,source:o.trust?'report':'prior',reply:o.trust?'“I’ll take your word.”':'“I need a better source.”'}));
         if(o.lesson==='false-belief'&&(o.source&2)&&!s.sent)choices.push(act('kit','Ask Kit what he saw',
           {sent:true,belief:o.site,source:'Kit',reply:'Kit points to the '+ports[o.site]+'. Mara nods.'}));
         if(!s.asked)choices.push(act('ask','Ask Mara',{asked:true,reply:advice==='?'?'“No idea.”':'“Try the '+advice+'.”'}));
         if(advice!=='?')choices.push(travel('follow','Follow Mara’s advice',s.belief));
         for(const [k,name] of ports.entries())choices.push(travel('go-'+k,'Try the '+name,k));
         stats.push(['Mara says',advice],['Source',s.source]);
       }
       return frame('On the radio',text,choices,stats,[],'The top row is a writer’s view. Characters can act only on their own information.');
     }
   }
 });

 // Examples use integer counts and a small set of manually written messages.
 // The browser supplies grammatical categories, never the translated words.
 function ticketText(locale,n,empty){
   const category=new Intl.PluralRules(locale).select(n);
   const stock={
     en:{none:'No tickets',one:'1 ticket',other:n+' tickets'},
     fr:{none:'Aucun billet',one:n+' billet',other:n+' billets'},
     pl:{none:'Brak biletów',one:'1 bilet',few:n+' bilety',many:n+' biletów'}
   };
   const chosen=n===0&&empty?'none':category;
   return {category,chosen,text:stock[locale][chosen]};
 }
 function ordinal(n){
   const category=new Intl.PluralRules('en',{type:'ordinal'}).select(n);
   return n+({one:'st',two:'nd',few:'rd',other:'th'})[category];
 }
 const languages=['en','fr','pl'];
 chapter({
   group:'Messages that change with numbers',prompt:'Why does a simple singular or plural switch give the wrong ticket label in another language?',
   refs:'messages numberRules cldr',
   note:'ICU recommends giving translators complete messages, including distinct branches for exact values and for grammatical categories. An offset allows a sentence to count companions separately from a named passenger. These examples use JavaScript Intl.PluralRules to select categories and a few manually written messages. They demonstrate the decisions without running an ICU message parser. The Polish examples cover integers only.',
   experiment:'Compare zero in French and English. Choose Polish and compare 2, 12 and 22. Then check English queue positions 2, 12 and 22. Which tests are questions about quantity, and which are questions about rank?',
   fields:{
     language:pick('Language',['English','French','Polish'],2),
     tickets:count('Tickets',0,25,2),
     zero:pick('Empty stack',['Use number','Use a separate phrase']),
     rank:count('Place in line',1,33,12),
     person:actor,place:pick('Ranked object',['Place in line','Seat','Trip']),
     travelers:count('Passengers',0,10,3),
     mode:pick('Count',['Whole party','Only companions'],1),
     party:pick('Party',['Mara','Kit','The twins']),
     topic:pick('Activity',['Boarding','Waiting']),
     extra:count('Other passengers',0,9,1)
   },
   rows:[
     ['cardinal-plurals','Cardinal plural rules','tickets language zero',
       'A language can put several numbers in the same grammatical group. Polish uses different ticket forms for 1, 2 and 5, and treats 12 differently from 22.',
       'Compare Polish ticket counts of 1, 2, 5, 12 and 22. Remove the last ticket to compare the two ways of writing zero.',
       'Category names are grammatical labels. They do not promise the same numbers, spelling or word order in another language. Decimal values may need different forms.',
       'Select whole localized inventory messages with the locale’s cardinal categories. Preserve the actual number and allow an optional exact-zero phrase.',
       'Check 0, 1, 2, 5, 12, 21 and 22 in each supported locale. Verify the count survives language changes and ask a fluent reader to review each form.','localization pluralization strings CLDR'],
     ['ordinal-forms','Ordinal numbers','rank person place',
       'A rank tells the player which place someone occupies. English writes 2nd and 22nd but 12th. The last digit alone misses the exception.',
       'Move between 11, 12 and 13, then 21, 22 and 23. Change the object that the sentence ranks.',
       'The suffix table belongs to English. Other languages can express rank through agreement, punctuation or a different construction.',
       'Use the locale’s ordinal categories for ranks. Preserve the underlying integer and keep the sentence and any agreement rules available to translators.',
       'Test 1, 2, 3, 4, 11, 12, 13, 21, 22 and 23 in at least two sentence positions. Compare with the cardinal quantity.','ordinal suffixes rank queue position'],
     ['plural-offset','Plural offset','travelers person mode',
       'Naming a passenger separately removes one person from the count that follows. A party of two becomes one sailor and one companion.',
       'Keep two people aboard. Switch from the whole party to only companions. Try zero, one and two to see when a complete message replaces the count.',
       'Blind subtraction can produce a negative number or an awkward zero. Handle special totals before applying the offset.',
       'Write a party message with a named leader. Branch on exact totals first, then subtract the leader before choosing the companion form. Preserve the manifest total.',
       'Test totals of 0, 1, 2 and 3. Count every person mentioned and verify the leader appears exactly once whenever the party is nonempty.','ICU plural offset subtract one'],
     ['nested-message','Nested message selection','party extra topic',
       'Choosing a subject before a number lets the whole sentence change. The twins board together while Mara boards alone, and either can bring additional passengers.',
       'Switch between Mara and the twins. Compare the verb and the ending for zero, one and several other passengers.',
       'Every added selection multiplies the combinations to maintain. Verify that every supported subject and activity has a complete translation.',
       'Select a full message for the subject, then choose a count branch inside it. Preserve all character identities and model passengers separately from the wording.',
       'Read each subject with both activities at zero, one and several additional passengers. Check verb agreement and confirm the manifest total.','ICU select plural nested translations agreement']
   ],
   pair:['cardinal-plurals','ordinal-forms','How many or which one?','Compare the quantity on a ticket stack with the position of a passenger. Try 12 and 22.'],
   play:{
     endings:{done:'Line approved'},goal:'Check the printed line',speaker:'Ticket office',
     scene(s,o){
       let text='',stats=[],aside='';
       const name=deck[o.person];
       let add='One more passenger';
       if(o.lesson==='cardinal-plurals'){
         const n=Math.max(0,o.tickets+s.shift||0);
         const result=ticketText(languages[o.language],n,o.zero);
         text=result.text;
         stats=[['Tickets',n],['Category',result.category],['Branch',result.chosen]];
         aside='Language · '+['English','French','Polish'][o.language]+'. '+(n===0&&o.zero?'The exact-zero phrase takes priority.':'The number selects a grammatical category.');
         add='Add one ticket';
       }else if(o.lesson==='ordinal-forms'){
         const n=o.rank+s.turn,r=ordinal(n);
         text=[name+' is '+r+' in line.',name+' takes the '+r+' seat.','This is the '+r+' trip for '+name+'.'][o.place];
         stats=[['Rank',n],['Ordinal',new Intl.PluralRules('en',{type:'ordinal'}).select(n)]];
         aside='Cardinal comparison · '+n+(n===1?' ticket.':' tickets.');
         add='Next position';
       }else if(o.lesson==='plural-offset'){
         const n=o.travelers+s.turn,other=Math.max(0,n-1);
         text=!o.mode?(n===1?'One passenger boards.':n+' passengers board.'):
           !n?'Nobody boards.':n===1?name+' boards alone.':
           other===1?name+' boards with one companion.':name+' boards with '+other+' companions.';
         stats=[['Total',n],['Named',o.mode&&n?1:0],['Others',o.mode?other:n]];
         aside=!o.mode?'Count the entire group.':n<2?'An exact total supplies the whole sentence.':'Choose the companion form after subtracting one.';
       }else{
         const n=o.extra+s.turn,duo=o.party===2;
         const subject=['Mara','Kit','The twins'][o.party];
         const clause=o.topic?(duo?'The twins wait':subject+' waits'):(duo?'The twins board':subject+' boards');
         const branch=n?new Intl.PluralRules('en').select(n):'zero';
         text=clause+({zero:duo?' together.':' alone.',one:' with one other passenger.',other:' with '+n+' other passengers.'})[branch];
         stats=[['Subject',subject],['Others',n],['Total',n+(duo?2:1)]];
         aside='First select the subject and activity. Then use the '+branch+' branch.';
       }
       const choices=[];
       if(s.turn<3)choices.push(act('add',add,{shift:(s.shift||0)+1}));
       if(o.lesson==='cardinal-plurals'&&s.turn<3&&o.tickets+(s.shift||0)>0)choices.push(act('remove','Remove one ticket',{shift:(s.shift||0)-1}));
       choices.push(...complete(text,'Approve this line'));
       return frame('Print preview',text,choices,stats,[],aside);
     },
     start:()=>({shift:0})
   }
 });
 showCode('cardinal-plurals',ticketText);
 showCode('ordinal-forms',ordinal);
})();
