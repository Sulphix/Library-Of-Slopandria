// Conversational context is stored separately from world facts. The replies
// are short original examples, not claims about how every listener behaves.
(() => {
 'use strict';
 const {chapter,act,finish,frame,count,pick,sources}=window.ferry;
 const short='https://emshort.blog/';
 sources({
   adjacency:['University of Warwick · Conversation analysis','https://warwick.ac.uk/fac/soc/al/repository/staff/richardskeith/se3lecturenotesrichards_k/'],
   repair:['Dingemanse et al. · Repair across languages','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0136100'],
   selfFix:['Schegloff, Jefferson & Sacks · Self-correction in conversation','https://www.troyspier.com/assets/files/bibliographies/discourse/schegloff_jefferson_sacks_preference_self_correction.pdf'],
   speechActs:['Stanford Encyclopedia of Philosophy · Speech acts','https://plato.stanford.edu/entries/speech-acts/'],
   implicature:['Stanford Encyclopedia of Philosophy · Implicature','https://plato.stanford.edu/entries/implicature/'],
   turns:['Emily Short · Conversation in Versu',short+'2013/02/26/versu-conversation-implementation/'],
   npcs:['Emily Short · NPC questions',short+'2009/08/02/modeling-conversation-flow-open-ended-questions/'],
   initiative:['Emily Short · NPC initiative',short+'2009/07/22/modeling-conversation-flow-types-of-npc-initiative/'],
   objectTalk:['Emily Short · Actions in conversational context',short+'2009/08/05/modeling-conversation-flow-actions-in-conversational-context/'],
   timing:['Emily Short · Beginning and ending a conversation',short+'2009/08/10/modeling-conversation-flow-beginnings-and-endings-using-scenes/'],
   threaded:['Emily Short · Threaded conversation',short+'2013/10/17/threaded-conversation/']
 });
 const turns=['Will you take the helm?','Can I borrow your lamp?','Will you stay on watch?'];
 const accept=['I’ll steer.','Of course. Take it.','I’ll stay.'];
 const decline=['I get seasick.','I need it on the quay.','My shift ends at dawn.'];
 const ask=['Which channel?','Until when?','For how long?'];
 const answer=['The inner channel.','Until we tie up.','Just until sunrise.'];
 const request=pick('Mara asks',['Take the helm','Lend a lamp','Stay on watch']);
 chapter({
   group:'Taking turns',prompt:'How do I let the player ask a question before answering one?',
   refs:'adjacency npcs turns',
   note:'A first turn can invite a matching response, as a request invites acceptance or refusal. Conversation analysts call this an adjacency pair. An insertion can interrupt the pair without resolving it. A dispreferred response often comes with delay or explanation. “Dispreferred” describes how a response is organized, not a character’s personal wishes.',
   experiment:'Ask for the missing detail before answering Mara. Check that the request remains open until the answer. Replay with a second speaker and change who was addressed.',
   fields:{
     request,allow:pick('Unrelated reply',['Allowed','Blocked']),reaction:pick('When ignored',['Drops it','Asks again'],1),
     depth:count('Follow-up questions',1,2,1),returning:pick('After clarification',['Keep the request','Forget it']),
     pause:pick('Refusal onset',['Immediate','Hesitation','Gratitude'],1),
     reason:pick('Refusal reason',['Omit','Give reason'],1),
     addressee:pick('Question goes to',['You','Kit','Anyone'],1),interrupt:pick('Speaking out of turn',['Ignored','Mara objects','Invited speaker objects'],2)
   },
   rows:[
     ['adjacency-pair','Adjacency pair','request allow reaction',
       'A request sets up an expected kind of reply. Accepting and refusing both deal with it. Changing the subject can leave it hanging.',
       'Talk about the gulls. Compare asking again with moving on. Check what happens when unrelated answers are blocked.',
       'A forced answer can flatten an evasive character. Leaving every question open can make the conversation hard to follow.',
       'Represent a question as pending until an answer addresses it. Preserve an intentional response to a change of topic.',
       'Accept and decline separately, then change the subject. Only the unrelated reply should need the unanswered-question policy.'],
     ['insertion-sequence','Insertion sequence','request depth returning',
       'A smaller question and answer can fit inside a larger exchange. The player gets missing information without losing the invitation.',
       'Ask which channel, then accept the helm. Change the return policy and observe whether the original answers reappear.',
       'A long digression can hide what was being asked. A short reminder helps when several questions intervene.',
       'Let the player clarify an invitation before committing. Keep the original question pending and restore its valid answers afterward.',
       'Ask one and two follow-ups, then answer. The follow-ups must not count as acceptance or consume the invitation.'],
     ['dispreferred-reply','Dispreferred response','request pause reason',
       'A pause or an explanation can signal that a refusal is coming. Acceptance can stay brief while rejection has its own rhythm.',
       'Read the refusal next to the acceptance. Use the same answer with and without a reason, then compare the resolved state.',
       'Hesitation has many meanings. A pattern observed in conversation is not a universal rule that every refusal needs padding.',
       'Write a concise acceptance and several refusals with different lead-ins. Preserve the underlying choice and outcome across the refusal variants.',
       'Compare the first phrase and explanation separately. Confirm all refusal variants close the same request without granting it.'],
     ['turn-allocation','Turn allocation','request addressee interrupt',
       'Addressing Kit selects the next speaker. Answering for Kit can now register as an interruption even when the words themselves are helpful.',
       'Let Kit answer first. Undo and answer in Kit’s place. Compare with a question addressed to everyone.',
       'A strict ban on speaking out of turn removes the chance to portray impatience. These reactions are authored possibilities.',
       'Track who was addressed separately from the next speaker. Preserve the option to interrupt and give the other speaker an appropriate reaction.',
       'Compare the intended addressee, a third party and an open question. The same words should trigger objection only under the chosen rule.']
   ],
   pair:['adjacency-pair','insertion-sequence','A diversion or a useful detour?','Compare the third option. Look for an answer that returns to the original request.'],
   play:{
     endings:{
       'adjacency-pair':{yes:'Accepted',no:'Refused',miss:'Dropped'},
       'insertion-sequence':{yes:'Accepted',no:'Refused',miss:'Request lost'},
       'dispreferred-reply':{yes:'Accepted',no:'Refused'},
       'turn-allocation':{yes:'Answered',miss:'Interrupted'}
     },
     goal:'Resolve the request',
     scene(s,o){
       const i=o.request,allocate=o.lesson==='turn-allocation',insert=o.lesson==='insertion-sequence';
       const choices=[],to=['you','Kit','the whole crew'][o.addressee];
       const pending=s.at!=='end'||s.action==='miss';
       if(allocate){
         for(const [j,name] of ['You','Kit'].entries()){
           const conflict=o.addressee!==2&&j!==o.addressee&&!!o.interrupt;
           const response=conflict?(o.interrupt===1?'Mara says, “Let them answer.”':(j?'You say':'Kit says')+', “She asked me.”'):'Mara nods. “Good.”';
           choices.push(finish('speak-'+j,name+' · “'+accept[i]+'”',conflict?'miss':'yes',!conflict,response));
         }
         const p=frame('At the rail','Mara turns to '+to+'. “'+turns[i]+'”',choices,
           [['Addressed',o.addressee===2?'Anyone':o.addressee?'Kit':'You'],['Turn',s.turn?'Taken':'Open']]);
         p.goal='Answer without objection';return p;
       }
       const negative=o.lesson==='dispreferred-reply'?['','“Well…” ','“Thank you, but…” '][o.pause]+
         '“No.'+(o.reason?' '+decline[i]:'')+'”':'“No.”';
       choices.push(finish('accept','“'+accept[i]+'”','yes',true,'Mara nods. “I’m glad.”'),
         finish('refuse',negative,'no',true,'Mara nods. “I’ll ask Kit.”'));
       if(insert&&s.turn<o.depth){
         const text=s.turn?'“Is Kit coming?”':'“'+ask[i]+'”';
         const response=s.turn?'“Yes. He’s waiting outside.”':'“'+answer[i]+'”';
         choices.push(o.returning?finish('clarify',text,'miss',false,response+' Mara walks away before you can answer.'):
          act('clarify',text,{reply:response+' Mara waits for your answer.'}));
       }else if(o.lesson==='adjacency-pair'&&!s.turn){
         const unrelated='“Look at those gulls.”';
         choices.push(o.reaction?act('gulls',unrelated,{reply:'“Never mind the gulls.”'},'',o.allow?'Answer first':''):
          finish('gulls',unrelated,'miss',false,'Mara looks up. “They’re circling the mast.”',{},'',o.allow?'Answer first':''));
       }
       return frame('An invitation',s.reply+' “'+turns[i]+'”',choices,
         [['Request',pending?'Open':'Closed'],['Replies',s.turn]],
         [['Request','done'],...insert&&s.turn>0&&pending?[['Details','done']]:[],['Answer',s.at!=='end'?'now':pending?'':'done']]);
     }
   }
 });

 const people=['Kit','Nia'],times=['dawn','noon'],spots=['crane','jetty'];
 const sentence=(i,j,k)=>people[i]+' will meet you at the '+spots[j]+' at '+times[k]+'.';
 chapter({
   group:'Repairing a misunderstanding',prompt:'Can a character ask for just the detail they missed?',
   refs:'repair selfFix',
   note:'Dingemanse and colleagues observed three recurring ways listeners start a repair in their multilingual sample. An open request signals trouble. A restricted request isolates one part. A restricted offer supplies a possible answer to confirm. A speaker can also correct their own words. These scripted radio calls demonstrate the distinctions rather than measuring how often people choose them.',
   experiment:'Mask the meeting place. Ask for the whole line, ask only where to go, then propose a wrong location. Compare the lengths and contents of Mara’s next turn.',
   fields:{
     person:pick('Messenger',people),site:pick('Rendezvous',['Crane','Jetty'],1),time:pick('Meeting time',['Dawn','Noon']),
     lost:pick('Radio dropout',['Who','Where','When'],1),guess:pick('Proposed place',['Crane','Jetty']),
     form:pick('Correction length',['Just the missing part','Whole sentence']),
     slip:pick('Speaker’s slip',['Wrong name','Wrong place','Wrong time'],1),
     self:pick('Correction timing',['During the line','Before your reply','Only if questioned'],1)
   },
   rows:[
     ['open-repair','Open repair request','lost person site time',
       'A broad “Sorry?” tells the speaker that something went wrong without specifying where. Mara repeats the route in full.',
       'Change which word drops out and request a repeat. Listen for all three details in the new line.',
       'A full repetition can waste time or repeat the same ambiguous wording. A focused question can be shorter.',
       'Offer a broad clarification request after an unclear instruction. Repeat the necessary facts without resolving the mission for the player.',
       'Drop each fact separately. Verify a broad repeat recovers the complete original meaning and keeps the decision pending.'],
     ['restricted-repair','Restricted repair request','lost person site time',
       'A focused question like “Where?” identifies the gap and lets Mara replace one missing detail without repeating the rest.',
       'Lose the time, then the name. Compare the question word, the reply and which fact it fills.',
       'The listener has to know which part is unclear. Repairing only one word can leave another misunderstanding untouched.',
       'Let the player request clarification of one missing fact. Preserve the other details and use an answer specific to the gap.',
       'Test each missing detail. Check that the question changes with the gap and no confirmed detail is silently rewritten.'],
     ['candidate-repair','Candidate understanding','site guess form',
       'Offering a possible interpretation lets the speaker confirm it or replace it. A wrong candidate becomes a chance to correct the route.',
       'Suggest the crane, then the jetty. Compare a yes with a correction and try both resulting destinations.',
       'A leading suggestion can anchor the player on the wrong answer. Make the actual correction unmistakable.',
       'Let the listener propose a destination before acting. Preserve the true destination independently and author both confirmation and correction.',
       'Offer the correct and incorrect places. Verify the suggestion never changes the underlying rendezvous.'],
     ['self-repair','Self-correction','slip self site',
       'A speaker can catch a slip midway through the line or repair it on the next beat. Where the correction lands changes what the player hears before acting.',
       'Change a wrong place during the sentence, then delay the correction until questioned. Check which location stays true.',
       'A false start can feel natural but may make a key instruction harder to recover. Keep the final wording available.',
       'Write a self-correction that replaces one mistaken fact. Preserve the true state and distinguish an immediate correction from one prompted by the listener.',
       'Play through each timing. Verify which version the player can act on before the correction and that the underlying fact remains stable.']
   ],
   pair:['open-repair','restricted-repair','Repeat everything or just the gap?','Ask for clarification on the right. Compare what Mara repeats.'],
   play:{
     endings:{met:'Meeting made',miss:'Wrong pier'},goal:'Meet the messenger',speaker:'Radio call',
     scene(s,o){
       const self=o.lesson==='self-repair',offer=o.lesson==='candidate-repair';
       const words=[people[o.person],spots[o.site],times[o.time]],visible=words.slice();
       const complete=sentence(o.person,o.site,o.time),wrong=[1-o.person,1-o.site,1-o.time];
       const bad=[people[wrong[0]],spots[wrong[1]],times[wrong[2]]];
       const replacement=words[o.slip];
       const choices=[];
       let text;
       if(self){
         const line=complete.replace(replacement,bad[o.slip]);
         text=[complete.replace(replacement,bad[o.slip]+' — sorry, '+replacement),
          line+' “Wait. I meant '+replacement+'.”',line][o.self];
         if(o.self===2&&!s.turn)choices.push(act('repeat','“Are you sure?”',{reply:'“No, I misspoke. '+complete+'”'}));
       }else{
         visible[o.lost]='[…]';
         text=visible[0]+' will meet you at the '+visible[1]+' at '+visible[2]+'.';
         if(!s.turn){
           const answer=offer?(o.site===o.guess?'Yes.':'No.')+' '+(o.form?complete:'The '+spots[o.site]+'.'):
            o.lesson==='open-repair'?complete:words[o.lost]+'.';
           choices.push(act('repeat',offer?'“Did you say '+spots[o.guess]+'?”':o.lesson==='open-repair'?'“Sorry?”':
            ['“Who?”','“Where?”','“When?”'][o.lost],{reply:'“'+answer+'”'}));
         }
       }
       for(const [i,name] of spots.entries())choices.push(finish('visit-'+i,'Go to the '+name,i===o.site?'met':'miss',i===o.site,
         i===o.site?people[o.person]+' waves from the '+name+' at '+times[o.time]+'.':'An empty mooring. '+complete));
       return frame('A broken signal',s.reply||'“'+text+'”',choices,
         [['Exchange',s.turn?'Follow-up':'Opening'],['Destination',s.at==='end'?spots[o.site]:'Pending']],
         [],s.reply&&s.at!=='end'?'First transmission · '+text:'');
     }
   }
 });

 chapter({
   group:'What words do',prompt:'Can identical words count as a request, a warning or a promise?',
   refs:'speechActs implicature',
   note:'A speech act is something a speaker does by saying words. An indirect request can take the form of a question. An implicature is something communicated beyond what is explicitly said. A listener’s actual response is another matter. The contexts below are authored readings of ambiguous lines, with no universal claim about what listeners infer.',
   experiment:'Use the same lamp question during a lesson and during a blackout. Try answering literally, then act on the inferred request. Compare Mara’s response before deciding which wording fits.',
   fields:{
     setting:pick('Situation',['Training exercise','Blackout'],1),line:pick('Object',['Lamp','Rope']),
     say:pick('Form',['Question','Direct request']),
     signal:pick('Evidence',['No other context','A missing signature','A soaked uniform'],1),
     denial:pick('Next sentence',['None','Cancel the inference','Confirm it']),
     concern:pick('Question',['Did Kit sign in?','Did Kit swim?']),
     act:pick('Speaker’s role',['Forecaster','Captain','Volunteer'],1),
     response:pick('Listener’s stance',['Trusts the speaker','Doubts the speaker']),
     event:pick('Time',['Dawn','Noon'])
   },
   rows:[
     ['indirect-request','Indirect request','setting line say',
       '“Can you lift it?” can test ability during training or ask for help during a blackout. The same words invite different actions in different settings.',
       'Answer literally in training and in a blackout. Then switch to a direct request and try the same answer.',
       'A subtle request can be missed. If a necessary action is ambiguous, offer a clarification path.',
       'Use context to distinguish a literal question from a request. Preserve both possible replies and let the speaker clarify an unexpected choice.',
       'Replay the same wording in both contexts. Verify the inferred request changes with the situation and that direct wording removes the ambiguity.'],
     ['implicature','Conversational implicature','signal denial concern',
       'An answer may suggest more than it states. A later sentence can confirm or cancel the inference without retracting the original observation.',
       'Ask whether Kit signed in. Compare what the wet coat suggests with what a missing signature suggests. Add the follow-up sentence.',
       'A hint depends on shared assumptions. Treat an inference as uncertain until the speaker confirms it or another fact supports it.',
       'Write an indirect answer that leaves a plausible inference open. Preserve the stated observation while preparing both confirmation and cancellation.',
       'Compare the literal claim with the inferred answer. Check that either follow-up remains consistent with the literal observation.'],
     ['speech-act','Speech act and effect','act response event',
       'The same future-tense sentence can be a prediction, a departure announcement or a commitment. The listener may believe it or remain unconvinced.',
       'Change the speaker’s role while keeping the departure line. Then change only the listener’s trust and wait for the reply.',
       'A role alone cannot guarantee the intended meaning. The example supplies a purpose and a listener for each version.',
       'Give the same sentence to speakers with different purposes. Preserve the underlying proposition and separate the intended act from the actual response.',
       'Compare the intended act under each role. Change the listener’s trust without changing what the speaker said.']
   ],
   play:{
     endings:{clear:'Clarified',miss:'At cross purposes'},goal:'Reach an understanding',speaker:'On deck',
     scene(s,o){
       let text,stats,aside;
       const choices=[];
       const resolve=(id,label,ok,reply)=>finish(id,label,ok?'clear':'miss',ok,reply);
       if(o.lesson==='indirect-request'){
         const item=['lamp','rope'][o.line],request=o.say||o.setting;
         text=(o.setting?'The lights have failed. ':'The instructor tests your strength. ')+(o.say?'“Lift the ':'“Can you lift the ')+item+(o.say?', please.”':'?”');
         choices.push(resolve('answer','“Yes, I can.”',!request,request?'“I meant now. Please lift it.”':'“Good. I’ll mark that down.”'),
          resolve('lift','Lift the '+item,!!request,request?'“Thank you.”':'“Just answer for now. We start in a minute.”'));
         stats=[['Form',o.say?'Request':'Question'],['Context',o.setting?'Blackout':'Training']];
         aside='Which response addresses the speaker’s goal?';
       }else if(o.lesson==='implicature'){
         const topic=o.concern?'Did Kit swim?':'Did Kit sign in?';
         const fact=['“I saw him at the dock.”','“His name was missing at six.”','“His uniform was soaked.”'][o.signal];
         const follow=o.concern?['','“It was all rain. He stayed aboard.”','“He swam across.”']:
          ['','“But he signed at seven.”','“He never signed in.”'];
         text='“'+topic+'” '+fact+' '+follow[o.denial];
         const expected=!o.denial?2:o.concern?Number(o.denial===1):Number(o.denial===2);
         for(const [i,v] of ['Yes','No','Still uncertain'].entries())choices.push(resolve('infer-'+i,v,expected===i,
           expected===i?'That fits the stated evidence.':'Check the follow-up. '+(expected===2?'The observation alone leaves both possibilities open.':'There is now an explicit answer.')));
         stats=[['Evidence',o.denial?'Explicit':'Indirect'],['Question',o.concern?'Swim':'Sign in']];
         aside='Choose what the speaker has actually settled. A likely guess is still uncertain.';
       }else{
         const role=['The forecaster studies the wind.','The captain issues the departure order.','The volunteer makes a promise.'][o.act];
         text=role+' “We’ll sail at '+(o.event?'noon':'dawn')+'.”';
         const name=['Prediction','Announcement','Commitment'][o.act];
         choices.push(resolve('reply','Wait for the listener',!o.response,
           (o.response?'“I’ll believe it when we cast off.”':'“Then I’ll pack now.”')+' The original act was a '+name.toLowerCase()+'.'));
         stats=[['Intention',name],['Listener',o.response?'Doubtful':'Trusting']];
         aside='The goal here is to convince the listener.';
       }
       const p=frame('In context',text,choices,stats,[],aside);
       if(o.lesson==='speech-act')p.goal='Convince the listener';
       return p;
     }
   }
 });

 const things=['The coral seal','The blue flag','The old log'];
 const reports=['It belongs to the harbor office.','It means the berth is full.','Kit wrote it before the flood.'];
 const secrets=['The seal is cracked.','The flag is upside down.','The last entry was erased.'];
 const objects=pick('Subject',things);
 const talkLimit=count('Turns available',1,4,3);
 chapter({
   group:'Talking about objects',prompt:'Can a player show something to a character instead of asking about it?',
   refs:'objectTalk threaded conversation',
   note:'Emily Short describes routing a visible action such as showing an object into the same conversational material as a question. Her Threaded Conversation system also supports prompted dialogue and ask/tell input. These ferry scenes use explicit buttons. Only giving transfers ownership, and a topic suggestion need not grant new knowledge.',
   experiment:'Ask about the seal, then undo and show it. Compare the follow-up available after each action. Give it away and check which later options still make sense.',
   fields:{
     subject:objects,knowledge:pick('Starting knowledge',['Neither knows','Mara knows','Player knows','Both know'],1),
     share:pick('Can Mara disclose?',['Yes','Only after you share a fact'],1),
     item:pick('Prop',['In hand','Left behind']),
     response:pick('When shown',['Same answer as asking','Extra physical detail','Only a gesture']),
     suggestions:pick('Prompt policy',['List everything','Suggest connections','Learned topics only'],1),
     links:pick('Related subject',['Next in sequence','Previous in sequence']),turns:talkLimit
   },
   rows:[
     ['ask-tell','Ask and tell','subject knowledge share',
       'Asking can move information from Mara to you. Telling can give her a fact and make her willing to reveal something in return.',
       'Ask about the seal before sharing anything. Undo and tell Mara what you observed first. Track each person’s knowledge.',
       'Two button labels add little if both perform the same transfer. A character should not tell someone a fact they have yet to learn.',
       'Track the player’s observation and the NPC’s knowledge separately. Let asking and telling move information in opposite directions.',
       'Test both conversation orders and start with each fact missing. Verify no speaker gains or discloses information without a source.'],
     ['show-give','Show versus give','subject item response',
       'Showing an object can lead to the same explanation as asking, while giving also transfers possession. Later options can depend on that difference.',
       'Compare asking about the flag with showing it. Give it to Mara and check who can still use it.',
       'A physical gesture has different implications from a question. A refusal to hand over an object should not erase a valid way to ask.',
       'Let showing a prop share the appropriate dialogue with asking. Keep transfer of ownership exclusive to giving.',
       'Check the response after asking, showing and giving. Test the absent prop and verify the same object cannot be given twice.'],
     ['topic-suggestions','Topic suggestions','subject suggestions links turns',
       'A question can suggest a connected subject without hiding every other topic. Restricting the menu to discovered subjects makes this a real navigation rule.',
       'Ask about the marked item. Compare which newly suggested topic is highlighted and which topics remain selectable.',
       'A helpful label can turn into an accidental gate. If only discovered subjects are selectable, test the route to every necessary clue.',
       'Suggest a connected subject after a reply. Preserve the difference between a hint and a mandatory discovery rule.',
       'Follow and ignore the hint in separate runs. Change the recommendation policy and check the number of reachable topics.']
   ],
   pair:['ask-tell','show-give','Disclosure or demonstration?','Choose the question first. See which follow-up actions use knowledge and which require the prop.'],
   play:{
     endings:{fact:'Fact learned',miss:'Unresolved'},goal:'Learn Mara’s information',speaker:'Pilot Mara',
     start:o=>({knows:!!(o.knowledge&2),mara:!!(o.knowledge&1),held:!o.item,seen:[],suggest:o.subject,
      told:false,asked:false,shown:false,learned:false}),
     scene(s,o){
       const i=o.subject,choices=[],subject=things[i].toLowerCase(),stats=[],track=[];
       let text='',note='';
       if(o.lesson==='topic-suggestions'){
         for(const [k,name] of things.entries()){
           if(s.seen.includes(k)||o.suggestions===2&&k!==s.suggest)continue;
           const patch={seen:s.seen.concat(k),suggest:(k+(o.links===0?1:2))%3,reply:'“'+reports[k]+'”'};
           const hint=o.suggestions&&k===s.suggest?'Suggested':'';
           if(s.turn+1>=o.turns||patch.seen.length===3){
             const ok=patch.seen.length===3;
             choices.push(finish('topic-'+k,name,ok?'fact':'miss',ok,patch.reply+' The interview ends.',patch,hint));
           }else choices.push(act('topic-'+k,name,patch,hint));
         }
         stats.push(['Discussed',s.seen.length+'/3'],['Turns',s.turn+'/'+o.turns]);
         text=s.reply||'“What did you want to ask?”';
         track.push(...things.map((name,k)=>[name,s.seen.includes(k)?'done':o.suggestions&&k===s.suggest?'now':'']));
         note='Learn all three facts. Gold marks the next suggestion.';
       }else{
         const exchange=o.lesson==='ask-tell';
         const can=exchange?s.mara&&(!o.share||s.told):true;
         if(!s.asked||exchange&&s.told&&!s.learned&&s.mara)choices.push(act('ask','Ask about '+subject,{
           asked:true,learned:s.learned||can,reply:can?'“'+reports[i]+'”':s.mara?'“Tell me what you saw first.”':'“I don’t know that story.”'}));
         if(exchange){
           if(!s.knows)choices.push(act('observe','Look more closely',{knows:true,reply:secrets[i]}));
           if(!s.told)choices.push(act('tell','Tell Mara what you saw',{told:true,reply:'“'+secrets[i]+'” Mara listens.'},'',s.knows?'':'Observe it first'));
           stats.push(['You saw it',s.knows?'Yes':'No'],['Has answer',s.mara?'Yes':'No'],['Told her',s.told?'Yes':'No']);
           note='You can share an observation. Mara may have a separate fact to offer.';
         }else{
           if(s.held&&!s.shown)choices.push(act('show','Show '+subject,{shown:true,learned:s.learned||o.response!==2,
            reply:['“'+reports[i]+'”','“'+reports[i]+' '+secrets[i]+'”','Mara shrugs.'][o.response]}));
           if(s.held)choices.push(act('give','Give it to Mara',{held:false,reply:'She takes the object and puts it away.'}));
           stats.push(['Prop',s.held?'Yours':o.item?'Absent':'Mara’s'],['Shown',s.shown?'Yes':'No'],['Fact',s.learned?'Known':'Unknown']);
           note='Only giving changes who holds the object.';
         }
         choices.push(finish('leave','End the interview',s.learned?'fact':'miss',s.learned,
          s.learned?'You write it down. '+reports[i]:'Mara leaves without explaining the object.'));
         text=s.reply||'You want to know more about '+subject+'.';
       }
       const p=frame('Interview',text,choices,stats,track,note);
       if(o.lesson==='topic-suggestions')p.goal='Discuss all three subjects';
       return p;
     }
   }
 });

 const agenda=['“The chain is broken.”','“You’ll need the spare.”','“Try the green locker.”'];
 chapter({
   group:'Conversation flow',prompt:'How can an NPC return to an unfinished warning after an interruption?',
   refs:'initiative timing npcs conversation',
   note:'Short describes planned remarks that can be discarded after a change of topic and other remarks that should remain pending. A scene can also decide when conversation becomes possible or ends. Our pilot queues one short warning at a time. The number of speaking turns is an authored limit, separate from reading time.',
   experiment:'Wait once. Change the subject. Wait again. Compare the next warning and how many lines remain when the ship’s bell ends the scene.',
   fields:{
     turns:talkLimit,lines:count('Warning lines',1,3,2),
     initiative:pick('Who starts?',['Player asks','Mara speaks first'],1),
     signal:pick('Signal pending speech',['No','Yes'],1),
     keep:pick('After digression',['Drop queued lines','Keep queued lines'],1),
     trigger:pick('Opening cue',['At the pier','After boarding','After the horn']),
     close:pick('Who closes?',['Player','Last line','Bell'],2),
     tone:pick('How you feel',['Curious','Angry','Worried']),
     subject:objects,pressure:pick('Second concern',['None','In a hurry','Need help'])
   },
   rows:[
     ['npc-initiative','NPC initiative','initiative lines turns signal',
       'An NPC can volunteer information while the player listens. A cue that more is coming makes waiting a deliberate response.',
       'Wait without asking. Compare a pilot who speaks first with one who needs prompting. Hide the pending-speech cue.',
       'Waiting without a visible reason can feel like doing nothing. Here listening is a button and the game never advances on its own.',
       'Let the NPC initiate a relevant remark and signal when there is more to hear. Preserve the option to ask directly.',
       'Wait, prompt and interrupt on separate runs. Compare the delivered lines and ensure idle reading never advances the scene.'],
     ['dialogue-agenda','Pending dialogue agenda','keep lines turns',
       'A warning can remain queued across a change of topic. An optional aside can be dropped, sparing the player a stale reply.',
       'Listen once, ask about the rain and listen again. Compare the next line with the queue set to Drop.',
       'A preserved line may become irrelevant after the world changes. Recheck prerequisites before delivering an old promise.',
       'Queue an unfinished warning and distinguish it from optional chatter. Preserve the next unsaid line when an interruption ends.',
       'Interrupt before, during and after the warning. Verify critical lines resume exactly once while optional lines can be discarded.'],
     ['conversation-boundary','Conversation boundaries','trigger close lines turns',
       'A scene boundary can decide when a speaker is available and which event closes the conversation. Lines belonging to that scene then disappear.',
       'Move the opening to the horn. Start the conversation and compare ending it yourself with the bell closing it.',
       'Closing a dialogue automatically may hide an essential clue. Check the last entry time against the length of the exchange.',
       'Use an explicit scene entry and exit rule for a short conversation. Keep lines scoped to the current situation.',
       'Attempt entry just before and after the trigger. Test early departure, the last intended line and the closing event.'],
     ['emotional-palette','Emotion-dependent dialogue','tone pressure subject',
       'A mood can change which lines are available, and a second concern can open a response that neither mood offers alone.',
       'Set angry and in a hurry, then remove the deadline. Compare the combined reply with a plain question about the same object.',
       'If the player cannot see that mood changes available actions, a character may seem to lack a response altogether.',
       'Combine a chosen mood and an immediate concern to reveal a specific line. Preserve a neutral way to ask about the same subject.',
       'Check both ingredients alone and together. The combined line should appear only for its intended pair and the neutral inquiry should remain.']
   ],
   pair:['npc-initiative','dialogue-agenda','Wait for the speaker or change the subject?','Listen first. Then compare a direct prompt and the option to interrupt.'],
   play:{
     endings:{heard:'Answer received',miss:'Conversation ended'},omit:{'emotional-palette':['miss']},goal:'Hear the full warning',
     start:o=>({spoken:0,dropped:false,started:!!o.initiative,step:0}),
     scene(s,o){
       const choices=[];
       if(o.lesson==='emotional-palette'){
         const item=things[o.subject].toLowerCase();
         const words=['Where did you find ','Who let you take ','Can we trust '][o.tone];
         const custom=[
           ['Before I run, where did you find ','Can you help me understand '],
           ['Will you hurry up and explain ','Can you at least explain '],
           ['What if we’re already too late to check ','Will you stay while I examine ']
         ];
         const ask=(id,text,reply)=>finish(id,'“'+text+item+'?”','heard',true,reply+' “'+reports[o.subject]+'”');
         choices.push(ask('plain','What do you know about ','Mara answers.'),ask('mood',words,['Mara leans closer.','Mara draws back.','Mara lowers her voice.'][o.tone]));
         if(o.pressure)choices.push(ask('mixed',custom[o.tone][o.pressure-1],o.pressure===1?'Mara answers in a rush.':'Mara comes closer.'));
         const p=frame('A delicate question','Mara waits by the rail.',choices,[['Mood',['Curious','Angry','Worried'][o.tone]],
          ['Concern',['None','Time','Help'][o.pressure]]],[],'All lines can reveal the same fact. Listen for what changes around it.');
         p.goal='Ask about the object';return p;
       }
       const boundary=o.lesson==='conversation-boundary',pending=o.lesson==='dialogue-agenda';
       if(boundary&&s.step<o.trigger){
         const id=s.step?'horn':'board';
         choices.push(act(id,s.step?'Sound the horn':'Board the ferry',{step:s.step+1,reply:s.step?'The horn sounds.':'You board the ferry.'}));
         return frame('Before the exchange',s.reply||'A pilot waits beyond the gangway.',choices,
           [['Scene','Closed'],['Stage',['Pier','Boarding'][s.step]]],[],'The turn allowance starts when conversation opens.');
       }
       const n=s.turn-(boundary?s.step:0);
       function speak(id,label,deliver,drop){
         const spoken=s.spoken+Number(deliver),complete=spoken>=o.lines,dropped=drop||s.dropped;
         const reply=deliver?agenda[s.spoken]:id==='rain'?'“Rain by dawn, I expect.”':'Mara watches the waves.';
         const end=n+1>=o.turns||boundary&&o.close===1&&complete;
         const patch={spoken,dropped,started:s.started||id==='ask'};
         if(end)return finish(id,label,complete?'heard':'miss',complete,
           reply+(boundary&&o.close===2?' The bell cuts in.':boundary&&o.close===1&&complete?' Her warning delivered, Mara steps away.':' The watch ends.'),patch);
         return act(id,label,{...patch,reply});
       }
       if(s.spoken<o.lines&&!s.dropped){
         choices.push(speak('listen','Wait and listen',s.started,false));
         if(!boundary&&!pending)choices.push(speak('ask','Ask for the warning',true,false));
         if(pending)choices.push(speak('rain','Ask about the rain',false,!o.keep));
       }else if(boundary&&o.close===2)choices.push(speak('listen','Wait for the bell',false,false));
       if(!boundary||o.close===0||!choices.length)choices.push(finish('leave','Say goodbye',s.spoken>=o.lines?'heard':'miss',
        s.spoken>=o.lines,'Mara nods and steps away.'));
       const remain=o.lines-s.spoken;
       const note=s.dropped?'The queued lines were dropped.':remain&&s.started&&o.signal?'Mara draws breath. She has more to say.':
         remain?'A turn passes only after you choose.':'The warning is complete.';
       return frame('On watch',s.reply||'The pilot studies a broken chain.',choices,[['Turns',n+'/'+o.turns],['Heard',s.spoken+'/'+o.lines]],
         agenda.slice(0,o.lines).map((_,i)=>['Line '+(i+1),i<s.spoken?'done':!s.dropped&&o.signal&&s.started&&i===s.spoken?'now':'']),note);
     }
   }
 });
})();