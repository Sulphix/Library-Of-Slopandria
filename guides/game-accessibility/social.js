// Both ends of the exchange are fictional. No account, microphone, message
// transport, recognition API or player data is used.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp}=h;
  const sites=['Pier','Cove','Light'];
  const jobs=['Meet','Help','Wait'];
  function symbol(k,job,x,y){
    k.oval(x,y,19,19,gold,navy,2);
    if(job===0){
      k.oval(x-7,y-5,4,4,navy);k.oval(x+7,y-5,4,4,navy);
      k.box(x-12,y+1,10,9,navy,3);k.box(x+2,y+1,10,9,navy,3);
    }else if(job===1)h.icon(k,4,x,y,10,navy);
    else {k.box(x-8,y-9,6,18,navy,2);k.box(x+2,y-9,6,18,navy,2)}
  }
  h.games.ping=([m,destination,order],events)=>{
    let at=0,job=0,post=null,id=0,reply=false,report='Preview only';
    for(const a of events){
      if(a===0){at=wrap(at+1,3);report='Target · '+sites[at]}
      if(a===1){job=wrap(job+1,3);report='Action · '+jobs[job]}
      if(a===2){
        post={at,job,id:++id};
        reply=false;report='Mark '+id+' sent';
      }
      if(a===3){
        if(!post)report='No active request';
        else{reply=true;report='Crew saw mark '+post.id}
      }
      if(a===4){post=null;reply=false;report='Withdrawn'}
    }
    const showSite=m!==0,showJob=m!==1;
    const message=(site,task)=>[showJob&&jobs[task],showSite&&sites[site]].filter(Boolean).join(' · ');
    const target=message(destination,order),draft=jobs[job]+' · '+sites[at];
    const match=!!post&&message(post.at,post.job)===target;
    const receipt=post&&reply?'Seen '+post.id:post?'Open '+post.id:'No active mark';
    const sent=post?message(post.at,post.job):'Nothing yet';
    const result=!post?'Prepare a signal':!match?'Wrong signal':m===3&&!reply?'Waiting for reply':'Signal matched';
    const goal='Request '+jobs[order]+' at '+sites[destination]+'. Send '+target+(m===3?' and obtain a reply.':'.')+' Crew reply simulates a teammate. Only the supported parts count.';
    const label=['Phrase only','Position only','Location and phrase','Linked receipt'][m];
    return {
      label:'Cooperative signaling',buttons:['Next place','Next phrase','Send mark','Crew reply','Withdraw'],
      goal,status:'Preview '+draft+'. Crew received '+sent+'. '+report+'. '+result+'.',
      footer:result,measure:receipt,at,job,post,match,reply,
      draw(k){
        h.waves(k);
        h.badge(k,'Need  ·  '+jobs[order]+' at '+sites[destination],39,76,281,true);
        h.badge(k,label,337,76,343,false);
        const x=i=>114+i*244;
        h.pier(k,x(0),198,.98,.14);h.island(k,x(1),203,45);h.island(k,x(2),218,43,true);
        for(let i=0;i<3;i++){
          const selected=i===at,live=showSite&&post?.at===i;
          if(selected)k.oval(x(i),197,76,66,null,mint,4);
          if(live){
            k.oval(x(i)+53,159,20,20,reply?mint:gold,navy,3);
            middle(k,reply?'✓':String(post.id),x(i)+53,166,28,18,navy);
          }
          h.badge(k,sites[i],x(i)-54,239,108,selected,mint);
        }
        h.panel(k,36,293,648,82);
        if(showJob)symbol(k,job,68,335);else h.buoy(k,69,343,1,'',mint);
        k.word('Preview',101,321,15,mint,690);
        k.word(draft,101,352,21,white,650,'left',166);
        k.word('Crew received',297,321,15,mint,690);
        k.word(sent,297,352,21,white,650,'left',169);
        h.badge(k,m===3?receipt:report,486,315,183,m===3&&!!reply,mint);
      }
    };
  };
  scene('ping',{
    group:'Coordination without a microphone',selector:'Team signal',
    question:'How do I point out a place, ask for help and know who saw it?',
    controls:['Assignment location/Pier,Cove,Light','Requested action/Meet,Help,Wait'],
    defaults:[2,1],links:['visualChat','symbolChat','ping','receipt','voiceOptional'],
    heading:'A point, a request and a receipt each answer a different question',
    evidence:'The Respawn audio team describes visual points, positional cues and callouts tied to the marked object. GameDaily reports how a teammate can acknowledge a mark. This local drill isolates the information each choice carries. All marks and replies stay on this page. In the first two modes, one part of the assignment cannot reach the crew.',
    experiment:'Set Help at the Light. Cycle both controls and send a mark. Compare the information the crew receives in each mode. Choose Crew reply, then send another mark and check which response was cleared.',
    rows:[
      ['symbol-chat','Labeled symbol chat','A small set of symbols with named actions lets a player send a request without typing or speaking. The icon and label give two ways to recognize each phrase.','A small vocabulary cannot express everything. “Help” alone leaves the crew guessing where to go.','Cycle through the symbols. Changing place cannot add it to this message.','Offer selectable symbols paired with localized quick phrases and spoken names. Preserve a freeform alternative and a way to cancel a draft.','Use a single input method to find, preview and cancel a phrase. Send another and check the receiver gets its intended meaning.'],
      ['map-ping','Ping a position','A mark attached to a location gives teammates a common destination even when their cameras face different directions.','A position alone cannot distinguish “meet me here” from “stay away.” A marker behind the camera also needs a discoverable cue.','Send a mark to the Light. Change the preview and watch the old marker stay on the Light.','Offer a nonverbal place marker with an accessible target picker and location name. Preserve free movement and give players a way to withdraw it.','Send from two viewpoints. Confirm the same world location appears or can be located by name, then verify withdrawal clears both views.'],
      ['intent-ping','Pair an action with a place','Adding a verb to a point answers both what to do and where to do it. The player can set both before sending.','A game that guesses the verb from the object may choose the wrong one. Give the player a preview and an override.','Change just the phrase. The preview should retain its selected place.','Compose a labeled team request from an action and a target without requiring speech. Keep each choice independently editable and include an accessible preview.','Use the same target with two different actions and two targets with the same action. Check the recipient receives both fields each time.'],
      ['ping-receipt','Acknowledge a team request','A reply bound to the active mark tells the sender which request a teammate has seen. Starting a new request clears its old receipt.','Seeing a request does not mean agreeing or completing it. Separate those states when the distinction matters.','Send, acknowledge and send again. Check the Open and Seen numbers.','Let a teammate acknowledge a specific request without speaking. Preserve the request identifier and make its state available to the sender in text and narration.','Acknowledge one request, replace it, then deliver a delayed reply to the first. Verify the replacement stays open and withdrawals cannot be revived.']
    ]
  });

  h.games.relay=([m,who,pier],events)=>{
    const crew=['Kai','Flo','Ren'];
    const goods=['Lamp','Rope','Flag'];
    const sender=m===1?'You':crew[who];
    const address=sites[pier];
    const route=[
      ['Spoken request','Transcript for me'],
      ['My typed request','Speech for crew'],
      ['Crew text chat','Narration for me'],
      ['Chosen callout','Caption for crew']
    ][m];
    let cursor=0,picked=0,last=null;
    for(const a of events){
      if(a<2){cursor=wrap(cursor+(a===0?1:-1),3);last=null}
      if(a===2)picked=wrap(picked+1,3);
      if(a===3)last=picked;
    }
    const need=(who+pier+cursor)%3;
    const words='Bring '+goods[need].toLowerCase()+' to '+address+'.';
    const signal=m===2?' Check mark.':'';
    const line=sender+'. '+words+signal;
    const draft=m===2?words+' ✓':words;
    const speech=m===0?line:m===1?words:m===2?line:'Crewmate '+line;
    const result=last===null?'Select the cargo':last===need?'Cargo matched':'Try another crate';
    const goal='Compare the same request on two ends of a fictional exchange. Pick the cargo the receiver should load, then Load crate. Read sample plays a local voice when available.';
    return {
      label:'Scripted relay',buttons:['Next line','Earlier line','Next crate','Load crate'],
      goal,speech,status:route[0]+' to '+route[1].toLowerCase()+'. '+line+' Selected '+goods[picked]+'. '+result+'. No messages leave this page.',
      footer:result,measure:'Line '+(cursor+1)+' of 3 · '+goods[picked],sender,need,cursor,last,route,
      draw(k){
        h.waves(k);
        const box=(x,header,name,text,voice)=>{
          h.panel(k,x,78,300,178);
          k.word(header,x+19,109,18,mint,700,'left',259);
          k.word(name,x+19,144,24,white,740,'left',247);
          k.word(text,x+19,178,19,white,550,'left',262);
          if(voice){
            for(let i=0;i<38;i++){
              const ht=5+13*Math.abs(Math.sin((i+cursor)*1.17)*Math.cos(i*.47));
              k.line([[x+25+i*6,215-ht],[x+25+i*6,215+ht]],gold,3);
            }
          }else{
            k.line([[x+20,215],[x+253,215]],gold,2);
            k.line([[x+20,224],[x+167,224]],gold,2);
          }
        };
        box(41,route[0],sender,draft,m===0||m===3);
        box(379,route[1],sender,words+signal,m===1||m===2);
        k.path('M346 163H363V155L377 172L363 188V180H346Z',gold);
        for(let i=0;i<3;i++){
          h.badge(k,goods[i],86+193*i,291,162,picked===i);
        }
        middle(k,'Fictional crew  ·  Scripted lines  ·  No microphone',360,364,617,16,white);
      }
    };
  };
  scene('relay',{
    group:'Conversations across channels',selector:'Message route',
    question:'Which chat option lets me speak through text, and which reads a message to me?',
    controls:['Crew role/Kai,Flo,Ren','Drop point/Pier,Cove,Light'],
    defaults:[0,1],links:['x119','x120','x106','localVoice'],
    heading:'The sender, direction and audience determine the feature',
    evidence:'Xbox distinguishes incoming speech transcription, outgoing synthesized speech, incoming text narration and captions for player-triggered lines. The demonstration uses scripts and schematic wave marks. The drill does no recognition and sends nothing. Read sample uses only a local English voice if installed. Treat the whole route from joining to configuring these options as part of the task.',
    experiment:'Match the cargo and change only the message route. Compare who produces the original line and who receives its alternative. In Crew text narration find the check mark and listen for its label. Next line changes the assigned cargo.',
    rows:[
      ['chat-transcription','Voice chat transcription','An incoming spoken request also appears in text with the speaker’s name. The listener can use the transcript even when the crew keeps talking.','Recognition can confuse names, places or overlapping speech. This exact script says nothing about accuracy with live voices.','Follow the words from the voice panel to the local transcript. Change crew role and check the new attribution.','Let a listener enable live voice-to-text chat and identify speakers. Preserve the voice channel and let players revisit recent lines.','Test several real speakers, accents, names and interruptions with consent. Check attribution, delay, correction behavior and a fallback when a phrase is missed.','STT chat speech to text'],
      ['chat-voice','Speak my typed reply','A player can compose a message as text and have the game speak it to teammates on the voice channel. This changes what others receive.','An unannounced broadcast can send a draft to the wrong audience. Make scope, confirmation and cancellation clear before transmission.','Inspect the You label on the sending side. Read sample previews the spoken words locally.','Provide optional text entry that sends synthesized speech to the selected voice channel on confirmation. Keep drafts private and expose the destination.','Try local preview and cancel, then send to a consenting test party. Confirm only the intended group hears it once without enabling extra settings.','TTS party chat'],
      ['chat-narration','Crew text narration','Reading a received text message to the local listener includes the sender and a spoken equivalent for a meaningful symbol.','A busy channel can interrupt navigation or essential cues. Let players pause, review or filter the reading without silencing other information.','Find the check mark in the written message and its spoken equivalent on the right.','Read incoming text chat locally with sender names and labels for meaningful symbols. Keep voice transmission separate from private narration.','Receive a message with an icon, pause, replay and navigate elsewhere. Verify the spoken meaning and confirm other players hear no retransmission.'],
      ['callout-captions','Captions for chosen callouts','When a player triggers a character’s spoken line, a matching caption communicates that specific request to teammates who read it.','A generic “character speaking” label can omit the request. The line may also disappear behind other game captions.','Read the original callout and the caption. Change the drop point and compare both sides.','Include player-triggered callouts in the caption system with sender, action and target. Preserve the voice line and visual marker when supported.','Trigger callouts during dialogue, switch targets and mute speech. Check that recipients can identify the intended task and its source without audio.']
    ]
  });
})();