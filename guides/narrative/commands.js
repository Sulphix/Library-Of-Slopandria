// These tiny English grammars only dispatch authored actions. A typed command
// and its matching button share an ID. Unrecognized text never enters the log,
// markup, browser storage or a skill export.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 const book='https://ganelson.github.io/inform-website/book/WI_';
 const page=(name,id)=>['Writing with Inform · '+name,book+id+'.html'];
 sources({
   understand:page('Understand','17_1'),verb:page('New commands for old grammar','17_2'),
   objectName:page('Understanding names','17_8'),nounOnly:page('Commands consisting only of nouns','17_10'),
   when:page('Conditional vocabulary','17_17'),pronouns:page('Changing the meaning of pronouns','17_18'),
   likely:page('Does the player mean…','17_19'),mistake:page('Understanding mistakes','17_21'),
   missingNoun:page('Supplying a missing noun','18_32')
 });
 const clean=s=>s.trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?]$/,'');
 function parser(p,example,errors=()=>null){
   p.example=example;
   p.interpret=raw=>{
     const text=clean(raw);
     if(!text)return {error:'Enter a command or choose one below.'};
     const action=p.choices.find(a=>a.words.includes(text));
     if(action)return action.reason?{error:action.reason}:{id:action.id};
     return {error:errors(text)||'No matching command. Try '+example+' or a button below.'};
   };
   return p;
 }
 const cmd=(action,words)=>{
   action.words=words.map(clean);
   return action;
 };
 const leave=()=>cmd(finish('quit','Leave the office','quit',false,'Mara locks the drawer. The dispatch stays behind.'),['leave','quit']);
 const items=['chart','letter'];
 const names=['nautical map','dispatch'];
 const explain=['The reef is outlined in red.','The seal belongs to the keeper.'];
 const inspection=(i,words,lead='')=>cmd(act('read-'+i,'EXAMINE '+items[i].toUpperCase(),{
   inspected:i,reply:lead+explain[i]},words.slice(1).join(' · ')),words);
 const take=(i,words,goal)=>cmd(finish('take-'+i,'TAKE '+items[i].toUpperCase(),
   goal===i?'sent':'wrong',goal===i,goal===i?'Mara takes the '+items[i]+'. “Just what I asked for.”':
   'Mara hands it back. “I needed the '+items[goal]+', remember?”',{},words.slice(1).join(' · ')),words);
 chapter({
   group:'Typed commands',prompt:'Why does the game reject a word that seems obvious to me?',
   refs:'understand verb objectName nounOnly',
   note:'An Inform grammar can connect new words to an existing action, give an object another name or supply a verb for a bare noun. This small English parser uses explicit combinations. It ignores case, repeated spaces and final sentence punctuation. A button or its typed equivalent makes the same move. Rejected input consumes no turn.',
   experiment:'Type GET LETTER and note which action resolves. Undo. Compare TAKE DISPATCH with just DISPATCH. Disable one vocabulary rule at a time.',
   fields:{
     verbs:count('Accepted pickup verbs',1,3,2),instruction:pick('Requested paper',['Chart','Letter'],1),
     aliases:pick('Alternative names',['None','Map only','Both'],2),
     implied:pick('Bare noun means',['Ask for a verb','Examine','Take'],1),
     visible:pick('Papers present',['Both','Chart only','Letter only'])
   },
   rows:[
     ['verb-synonyms','Verb synonyms','verbs instruction aliases',
       'GET and TAKE can reach the same action. One set of rules then handles either wording, including what happens if the player takes the wrong paper.',
       'Type GET LETTER. Undo and reduce the verb count to one. Try GET again, then TAKE.',
       'A synonym can imply a different action in another setting. Here GRAB carries no threat or extra speed.',
       'Accept alternate verbs for the same existing action, retaining its checks, effects and single history entry.',
       'Run a valid and invalid target with each spelling. Compare the stored action, cost and undo behavior.'],
     ['noun-synonyms','Object vocabulary','aliases visible instruction',
       'An object can have several names without becoming several objects. A player asking for the dispatch and one taking the letter can find the same paper.',
       'Type TAKE DISPATCH, then undo and choose TAKE LETTER. Hide the letter and check both wordings.',
       'A recognizable word should not reveal a hidden object. Vocabulary alone is insufficient without an availability check.',
       'Give a story object alternate names from the surrounding text. Keep a single object identity and the original availability rules.',
       'Try the short and long names with the object present and absent. Reject both when it cannot be selected.'],
     ['noun-only','Noun-only commands','implied instruction aliases',
       'A noun on its own can imply a common action. Typing LETTER might examine the envelope, commit to taking it or prompt for a verb.',
       'Enter LETTER without a verb. Compare the result after changing the default action to Take.',
       'An automatic action can commit the player to a choice they meant only to inspect. Prefer a reversible default for ambiguous input.',
       'Provide a deliberate default for bare object names. Preserve explicit verbs and show the action that was inferred.',
       'Test bare and explicit commands for the same object. Check that the implicit action follows the configured rule and never executes twice.']
   ],
   pair:['verb-synonyms','noun-only','New word or missing verb?','In the active scene type LETTER. Compare the accepted word lists and watch how the canonical action is replayed.'],
   play:{
     endings:{sent:'Right paper',wrong:'Wrong paper',quit:'Walked away'},speaker:'Dispatch desk',
     start:()=>({inspected:-1}),
     scene(s,o){
       const verbs=['take','get','grab'].slice(0,o.verbs),choices=[];
       for(const [i,noun] of items.entries()){
         if(o.visible&&o.visible!==i+1)continue;
         const words=o.aliases>i?[noun,names[i]]:[noun];
         const read=words.map(w=>'examine '+w),grab=verbs.flatMap(v=>words.map(w=>v+' '+w));
         if(o.lesson==='noun-only'&&o.implied)(o.implied===1?read:grab).push(...words);
         if(s.inspected<0)choices.push(inspection(i,read));
         choices.push(take(i,grab,o.instruction));
       }
       choices.push(leave());
       const target=items[o.instruction];
       const present=items.filter((_,i)=>!o.visible||o.visible===i+1);
       const p=frame('At the desk',s.reply||'“Pass me the '+target+', please.”',choices,
         [['Request',target],['Papers',present.length],['Actions',s.turn]],present.map(i=>[i,i===items[s.inspected]?'done':'']),
         'Try the words below each button. Inspect once before handing over a paper.');
       p.goal='Pass the '+target;
       return parser(p,'take '+present[0],word=>items.includes(word)?'Supply a verb, for example TAKE '+word.toUpperCase()+'.':null);
     }
   }
 });

 const metals=['brass','iron'];
 const key=i=>metals[i]+' key';
 chapter({
   group:'Resolving commands',prompt:'How should a text adventure decide which key I mean?',
   refs:'likely pronouns missingNoun',
   note:'Inform can ask for clarification, rank plausible matches and remember what a pronoun refers to. Supplying an omitted object is a separate choice. This example asks you to take one key. An inspection can set IT. Short names after a clarification answer the pending question. Long forms stay explicit.',
   experiment:'Enter TAKE KEY without a metal. Compare the resolution to EXAMINE IRON KEY followed by TAKE IT. Then try the bare verb TAKE.',
   fields:{
     visible:pick('Keys present',['Both','Brass only','Iron only']),prefer:pick('When two match',['Ask which key','Prefer brass','Prefer iron']),
     target:pick('Correct key',['Brass','Iron'],1),last:pick('Remembered object',['None','Brass','Iron'],1),
     focus:pick('After examining',['Remember that key','Keep old reference','Clear reference']),
     fill:pick('Bare TAKE',['Ask which key','Infer if unique','Use remembered key'],1)
   },
   rows:[
     ['disambiguation','Object disambiguation','visible prefer target',
       'Two objects match KEY. The parser can ask a follow-up question or prefer one match. A unique visible key needs no tie breaker.',
       'Type TAKE KEY. Answer IRON. Undo to the first prompt and try a preference for brass.',
       'A silent preference makes a wrong guess look like the player’s decision. A clarifying question costs another exchange.',
       'Resolve overlapping object names against visible candidates. Ask for clarification when tied and keep fully qualified commands available.',
       'Check a unique match, a tie and a specified name that overrides the preference. A clarification must not take the object twice.'],
     ['pronoun-reference','Pronoun reference','last focus visible',
       'IT can refer to an object examined earlier. Changing the remembered referent changes the meaning of the next short command.',
       'Examine iron, then type TAKE IT. Compare the focus rule that keeps the old reference.',
       'The remembered object may no longer be present. The reference must be checked against the current scene before acting.',
       'Remember a referent after inspection and let a later command use it. Keep object availability independent from that memory.',
       'Test a valid referent, a missing one and a stale one. Undo the inspection and verify the previous reference returns.'],
     ['missing-noun','Omitted object','fill visible last=2',
       'A bare action like TAKE omits the object entirely. The game can request the missing name or fill it in from context.',
       'Try TAKE with only an iron key present. Add a second key and compare inferring a unique result with using the remembered one.',
       'A default for a missing object may be unsafe when the action is irreversible. It also differs from resolving an ambiguous word already present.',
       'Handle a missing noun explicitly. Preserve ordinary named commands, and infer a target only under a documented condition.',
       'Compare bare and named commands with one and two objects. Confirm the fallback asks a question when no safe inference exists.']
   ],
   pair:['disambiguation','missing-noun','Too many matches or no name?','Compare the commands TAKE KEY and TAKE without an object. Read how each side resolves it.'],
   play:{
     endings:{sent:'Box unlocked',wrong:'Wrong key',quit:'Walked away'},speaker:'Dispatch desk',
     start:o=>({last:o.last,query:false,examined:false}),
     scene(s,o){
       const available=[0,1].filter(i=>!o.visible||o.visible===i+1);
       const choices=[];
       const unique=available.length===1?available[0]:-1;
       const named=unique>=0?unique:o.prefer-1;
       const inferred=o.fill===1?unique:o.fill===2&&available.includes(s.last-1)?s.last-1:-1;
       for(const i of available){
         const noun=key(i),ref=s.last===i+1;
         if(!s.examined&&!s.query)choices.push(cmd(act('read-'+i,'EXAMINE '+noun.toUpperCase(),
          {examined:true,last:o.focus===0?i+1:o.focus===1?s.last:0,reply:'The '+noun+' is cold to the touch.'}),['examine '+noun,'x '+noun]));
         const words=['take '+noun];
         if(s.query)words.push(metals[i],noun);
         else {
           if(ref)words.push('take it');
           if(named===i)words.push('take key');
           if(inferred===i)words.push('take');
         }
         const ok=i===o.target;
         choices.push(cmd(finish('take-'+i,'TAKE '+noun.toUpperCase(),ok?'sent':'wrong',ok,
          'You choose the '+noun+'. '+(ok?'The dispatch box opens.':'The lock will not turn.'),{},words.slice(1).join(' · ')),words));
       }
       if(!s.query){
         if(named<0)choices.push(cmd(act('which','TAKE KEY',{query:true,reply:'Which key do you mean?'},'Ask which one'),['take key']));
         if(inferred<0)choices.push(cmd(act('supply','TAKE',{query:true,reply:'What would you like to take?'},'Ask for a name'),['take']));
       }
       choices.push(leave());
       const p=frame('At the lock',s.reply||'“The dispatch box takes '+(o.target?'an ':'a ')+key(o.target)+'. Can you find it?”',choices,
         [['IT means',s.last?metals[s.last-1]:'?'],['Keys',available.length],['Turns',s.turn]],
         available.map(i=>[key(i),s.last===i+1?'now':'']),s.query?'Give a metal name or type a full command.':'X is short for EXAMINE.');
       p.goal='Select the '+key(o.target);
       return parser(p,s.query?metals[available[0]]:o.lesson==='missing-noun'?'take':o.lesson==='pronoun-reference'?'take it':'take key',
          text=>text==='take it'?(s.query?'Answer with a metal name.':s.last?'That key is out of reach.':'No key has been mentioned yet.'):null);
     }
   }
 });

 chapter({
   group:'Understanding a mistake',prompt:'Can a failed command teach the player what the game understands?',
   refs:'when mistake understand',
   note:'Inform can recognize a word only while a condition holds. It can also intercept a predictable mistake and answer with targeted help. The ferry example treats the ambiguous word RING as a bell command on the pier and as an office call by the telephone. The parser is deliberately limited to authored phrases.',
   experiment:'Type RING at the office. Walk to the pier and enter the same word. Try SHOUT, read the correction and compare the action counter before and after the error.',
   fields:{
     place:pick('Start near',['Telephone','Bell']),range:pick('RING means',['Nearest device','Telephone only','Bell only']),
     request:pick('Target',['Call the office','Warn the boat'],1),
     help:pick('When SHOUT fails',['Generic error','Name a device','Show exact command'],2),
     mistake:pick('Recognized mistake',['SHOUT','ALERT','SEND HELP'])
   },
   rows:[
     ['conditional-grammar','Context-sensitive commands','place range request',
       'RING can mean different actions at a telephone and a bell. An explicit command still names the intended device.',
       'Move to the pier before entering RING, then undo and try the same word in the office.',
       'A silent change in meaning can surprise a player. Keep an unambiguous alternative visible for actions with consequences.',
       'Interpret a short command in the current room. Preserve explicit device names and reject attempts to use an absent device.',
       'Try the same command in both rooms. Confirm the correct target in each and a useful response when no target is present.'],
     ['parser-feedback','Recognized mistakes','help mistake place',
       'Recognizing a likely mistake lets the game suggest a useful next command. The story stays in place while the player learns its vocabulary.',
       'Type SHOUT. Compare a generic refusal with the exact command, then use that command and watch the action count.',
       'A special message only handles anticipated wording. An unfamiliar command still needs a fallback that explains how to continue.',
       'Respond to a likely unsupported command with a context-specific correction. Preserve the current turn, history and world state.',
       'Compare the recognized mistake with an unknown phrase. Neither should consume a turn. Check that the suggested replacement actually works.']
   ],
   play:{
     endings:{sent:'Right signal',wrong:'Signal missed',quit:'Walked away'},speaker:'Dispatch desk',
     start:o=>({place:o.place}),
     scene(s,o){
       const where=s.place?'Pier':'Office',device=s.place?'bell':'telephone';
       const ring=!o.range||o.range===s.place+1;
       const explicit='ring '+device;
       const correct=s.place===o.request;
       const choices=[cmd(finish('use-'+s.place,explicit.toUpperCase(),correct?'sent':'wrong',correct,
         (s.place?'The bell rings over the water.':'The office telephone rings.')+(correct?' The message gets through.':' No one at your destination hears it.'),
         {},ring?'RING':'', '',explicit),ring?[explicit,'ring']:[explicit])];
       if(s.turn===0)choices.push(cmd(act('move',s.place?'Go to the office':'Walk to the pier',{place:1-s.place},'GO'),['go','move']));
       choices.push(leave());
       const mistake=['shout','alert','send help'][o.mistake];
       const help=['That command is unavailable.','Try the '+device+' here.','Try '+explicit.toUpperCase()+' here.'][o.help];
       const p=frame(where,'A '+device+' is within reach. '+(o.request?'The boat is heading for the reef.':'The office needs to know you arrived.'),choices,
          [['Actions',s.turn],['RING',ring?device:'?']],[],
          o.lesson==='parser-feedback'?'Try '+mistake.toUpperCase()+'. The current help policy is '+['a refusal','a device hint','an exact command'][o.help]+'.':
           'GO changes rooms once. Before ringing, check whether you need the office or the boat.');
       p.goal=o.request?'Warn the boat':'Call the office';
       return parser(p,explicit,word=>word===mistake?help:word==='ring'?'That interpretation needs a different device.':null);
     }
   }
 });
})();
