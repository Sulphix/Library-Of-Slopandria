(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap}=h;
  const options=['Large text','High contrast','Narration'];
  const stages=['Start','Language','Briefing','Launch'];
  const prompts=['Choose your options','Choose language','Signal at the east pier','Lower the lifeboat'];
  const conditions=['Setup first','Starts on','System choice','Replay available','Late setup'];
  h.games.launch=([m,feature,need,preference],events)=>{
    const early=m<3;
    let on=m===1||(m===2&&preference!==0);
    let at=0,miss=false,covered=false,replayed=false,last=early?'Options available':'Options after launch';
    for(const a of events){
      if(a===0){
        if(!early&&at<3)last='Locked until launch';
        else{on=!on;last=options[feature]+(on?' enabled':' disabled')}
      }else if(a===1){
        if(at===3){last='End of sequence';continue}
        at++;
        if(at===need){miss=!on;covered=on;last=on?'In place on arrival':'First cue missed'}
        else last='Reached '+stages[at];
      }else{
        if(m!==3||at<3)last='Replay unavailable';
        else{
          replayed=true;
          covered=on||covered;
          last=on?'Replayed with support':'Replay still missing support';
        }
      }
    }
    const label=options[feature],policy=conditions[m],target=stages[need];
    const available=early||at===3;
    const view=replayed?need:at;
    const script=prompts[view]+'. '+label+(on?' on.':' off.');
    const result=miss?(covered?'Recovered by replay':'Missed first cue'):covered?'Present on arrival':'Cue still ahead';
    const source=early?m===2?['System off','System on','No preference · on'][preference]:'Options available':'Options at launch';
    return {
      label:'Simulated first run',buttons:['Toggle option','Continue','Replay cue'],
      goal:'Have '+label+' enabled when you first reach '+target+'. Continue records whether it was already on. Replay cue is available only in the replay plan after Launch.',
      status:stages[at]+'. '+script+' '+source+'. '+last+'. '+result+'.',
      speech:feature===2&&on?script:null,footer:last,measure:result,at,on,covered,miss,replayed,
      draw(k){
        h.harbor(k,{ship:159+at*117});
        h.badge(k,policy,39,73,202,true);
        h.badge(k,source,254,73,240,false);
        h.badge(k,(available?'':'Locked · ')+(on?'On':'Off'),507,73,170,available);
        h.panel(k,61,146,598,114);
        middle(k,(replayed?'Replay · ':'')+stages[view]+'  /  '+label,360,182,557,17,mint);
        if(feature===1&&on)k.box(78,191,564,54,'#040708',8);
        middle(k,prompts[view],360,226,536,feature===0&&on?31:21,feature===1&&on?'#fff':white,700);
        for(let i=0;i<4;i++){
          const x=41+i*162;
          h.badge(k,stages[i],x,302,148,i===at);
          if(i===need){
            k.box(x,349,148,28,miss?red:mint,7);
            middle(k,at<i?'Need here':miss?'Arrived off':'Arrived on',x+74,369,141,16,navy);
          }
        }
      }
    };
  };
  scene('launch',{
    group:'First launch and late options',selector:'Opening sequence',
    question:'Can I set up the game before the very first moment that depends on it?',
    controls:['Option needed/Large text,High contrast,Narration','First need/1 3//1 is Language, 2 is Briefing and 3 is Launch.','Platform choice/Off,On,Unavailable'],
    defaults:[2,2,1],links:['x112','first','initialReview','replay','review','localVoice'],
    heading:'The first usable menu can come too late',
    evidence:'Xbox discusses early configuration, accessible defaults and platform choices. A blind reviewer for Can I Play That? describes finding the speech setting during setup. Access-Ability describes options that became available only after an opening sequence. This model records the moment an option is enabled. It never reads your system settings. Read sample is a voluntary preview. No actual guide controls are locked.',
    experiment:'Keep narration as the needed option. Continue to Briefing without changes, then toggle it. Try Setup first with the toggle before continuing. In Replay available, reach Launch, enable narration and replay the cue. Check which history remains.',
    rows:[
      ['setup-before-play','First-run access setup','An accessible options screen before the opening sequence lets players select help before they need it.','A setup screen can itself depend on tiny text, narration or a difficult button hold. Its own controls need an accessible starting state.','Toggle the option before continuing. Check the arrival record at the selected screen.','Offer accessible setup before the first mandatory input or story cue. Keep configuration optional, easy to revisit and usable with the supported input paths.','Start from a fresh profile. Reach language, audio, text and input settings before the first dependent action, including with a non-default controller.'],
      ['accessible-default','Available from startup','Starting with an option enabled covers the earliest cue even if the player changes no settings.','A default can conflict with existing speech, audio or visual preferences. Provide an obvious way to change or disable it.','Continue straight to the target, then repeat with the option switched off first.','Choose accessible starting values for the first screen and offer immediate adjustment. Preserve explicit prior choices and avoid duplicated speech.','Inspect a clean launch and one with saved settings. Verify the opening cue, the way to disable the default and the next launch.'],
      ['platform-settings','Respect platform preferences','Reading a supported platform option before the first screen can apply an existing choice without asking the player to set it again.','Some platforms offer no signal. Treat an unavailable preference distinctly from an explicit off choice and provide an in-game override.','Change the simulated platform choice. Unavailable falls back to on in this example.','Use available platform preferences to seed first-run options before presentation. Keep local overrides and document the fallback when the preference is unknown.','Exercise on, off and unavailable values. Change the local choice, reopen the game and confirm it follows the declared precedence.'],
      ['replay-opening','Recover a missed opening','Once the required option is available, a replay can restore a missed briefing without making the player restart the save.','Recovery still assumes the player could get through startup. A replay cannot undo a choice made with missing information.','Reach Launch, toggle on and replay. The first arrival remains marked as missed.','Make opening instructions and scenes replayable with the current accessibility settings. Preserve gameplay progress and still expose settings early.','Replay after changing captions or narration. Check that the missing information returns and no action, reward or decision fires twice.'],
      ['late-settings','Find late access barriers','Comparing when a setting becomes usable with when it is needed exposes a missed cue even if the feature exists later.','A checklist can say a feature exists while players remain unable to reach it. This example deliberately shows that failure.','Try Toggle option before Launch, then enable it at the end. Observe the first arrival record.','Trace every required startup step to the earliest point its supporting option can be configured. Move that path earlier while preserving saved choices.','Use a clean profile. For every first-use cue confirm the required option is reachable and effective before the cue appears.']
    ]
  });
  const old=window.guide.inactive;
  window.guide.inactive=(s,v)=>s.scene==='launch'&&v[0]!==2?{3:'Only the platform preference plan reads this simulated choice.'}:old(s,v);

  const feat=['Captions','Tap instead of hold','Quiet music'];
  const presetNames=['Dialogue','Quick input','Quiet play'];
  const presets=[[1,0,1],[0,1,0],[0,1,1]];
  const policyNames=['Editable bundle','Protect my changes','Each player','Review and keep'];
  h.games.profile=([m,preset,begin],events)=>{
    const slots=[[0,0,0],[1,1,0]],pinned=new Set();
    let user=0,cursor=begin,changed=false,last='Settings opened';
    const active=()=>m===2?user:0;
    let values=slots[active()].slice();
    const commit=()=>{slots[active()]=values.slice();changed=false};
    const load=()=>{values=slots[active()].slice();changed=false};
    for(const a of events){
      if(a===0){cursor=wrap(cursor+1,3);last='Selected '+feat[cursor]}
      if(a===1){
        values[cursor]=1-values[cursor];
        if(m===1)pinned.add(cursor);
        changed=true;last=feat[cursor]+(values[cursor]?' on':' off');
      }
      if(a===2){
        presets[preset].forEach((value,i)=>{if(!pinned.has(i))values[i]=value});
        changed=true;last='Applied '+presetNames[preset];
      }
      if(a===3){user=1-user;load();last='Changed player'}
      if(a===4){commit();last='Changes saved'}
      if(a===5){load();last='Reopened saved state'}
      if(a===6){
        if(m===1){pinned.clear();last='Overrides released'}
        else last='No protected changes';
      }
      if(changed&&m!==3)commit();
    }
    const owner=['Lia','Finn'][user];
    const summary=arr=>arr.flatMap((v,i)=>v?[feat[i]]:[]).join(', ')||'none';
    const before=slots[active()];
    const info=m===3?changed?'Trial only':'No trial pending':m===2?'Stored for '+owner:m===1?pinned.size+' protected':'One shared slot';
    return {
      label:'Two sailors',buttons:['Next option','Toggle','Apply preset','Switch player','Keep','Reopen','Release overrides'],
      goal:'Apply a starter preset, then customize one option. Try applying the preset again, switching player or reopening. Keep saves a trial before leaving.',
      status:owner+'. '+feat[cursor]+' selected. On now · '+summary(values)+'. Saved · '+summary(before)+'. '+info+'. '+last+'.',
      footer:last,measure:info,user,values,before,changed,cursor,pinned,
      draw(k){
        h.waves(k);
        h.badge(k,policyNames[m],39,76,237,true);
        h.badge(k,owner,290,76,114,false);
        h.badge(k,info,419,76,257,false);
        h.panel(k,38,130,644,239);
        k.word('Option',57,162,16,fog,710);
        middle(k,presetNames[preset],377,162,132,17,gold);
        middle(k,'Live',510,162,90,17,mint);middle(k,'Saved',624,162,95,17,fog);
        for(let i=0;i<3;i++){
          const y=178+i*61;
          h.badge(k,feat[i],54,y,222,cursor===i);
          if(pinned.has(i))middle(k,'★',293,y+25,20,19,gold);
          const cols=[presets[preset][i],values[i],before[i]];
          cols.forEach((v,j)=>{
            const x=[377,510,624][j];
            k.box(x-38,y+3,76,32,v?mint:'#395361',9);
            middle(k,v?'On':'Off',x,y+25,62,17,v?navy:white);
          });
        }
      }
    };
  };
  scene('profile',{
    group:'Settings that fit a player',selector:'Saving behavior',
    question:'Can I try a whole setup and keep the few adjustments that work for me?',
    controls:['Starter preset/Dialogue,Quick input,Quiet play','Initial selection/Captions,Tap instead of hold,Quiet music'],
    defaults:[0,1],links:['nd','profiles','remember','profile','x115','initialReview'],
    heading:'A starting point, an individual choice and a saved profile solve different problems',
    evidence:'Naughty Dog documents customizable presets. PlayStation shows how Access controller profiles can be saved and selected. Game Accessibility Guidelines discusses personal settings on shared hardware. The protection and preview rules here are proposed interaction designs. Reopen reads only the simulated saved values in this trial. It does not change browser or console preferences.',
    experiment:'Toggle Tap instead of hold on, then apply Dialogue. Compare Editable bundle with Protect my changes. In Review and keep, try Reopen with and without Keep. In Each player, customize Lia, switch to Finn and return.',
    rows:[
      ['editable-preset','Editable access preset','One action applies several related options. Each remains editable so the player can keep useful parts and change the rest.','Applying another preset can overwrite careful adjustments. Show affected options in advance and provide recovery.','Compare Starter, Live and Saved. Apply Dialogue and edit one row.','Provide optional presets that show all affected settings. Keep every included option individually editable and allow recovery of prior values.','Apply each preset, customize one option and reopen. Check that the saved values are the edited ones and unrelated choices remain intact.'],
      ['keep-overrides','Preserve manual overrides','A directly edited option gets a star and keeps its value when a new preset fills the other rows.','An invisible override can make presets feel broken. Name the protected fields and allow the player to release them.','Toggle the hold alternative, apply Dialogue, release overrides and apply it again.','Mark explicitly edited settings and offer to preserve them when applying a new preset. Keep protected values visible with a clear way to release them.','Edit one option, apply two presets and inspect all rows. Verify only unprotected values follow the preset until protection is cleared.'],
      ['access-profiles','Separate player profiles','Switching players recalls each person’s own saved controls and presentation options on the same device.','A silently shared slot lets the next person overwrite the previous setup. Clearly identify the active player before applying changes.','Edit Lia’s settings. Switch to Finn, change something else and return.','Save accessibility choices separately for each player. Indicate the active profile and keep an accessible route for switching or correcting it.','Alternate between two profiles with different values, reopen each and check that neither inherits the last active player’s changes.'],
      ['trial-access','Preview before saving','A proposed change appears in Live while the saved setup stays intact. The player can keep the trial or reopen the known state.','A preview can itself make the confirmation unreachable. Keep a reliable way back that works with the previous controls and does not rely on a tight timeout.','Apply the preset, compare Live with Saved and reopen. Repeat using Keep first.','Offer a reversible trial before replacing a working accessibility setup. Keep the prior configuration and an operable cancellation path until confirmation.','Try a disruptive change, cancel, then confirm a second trial. Reopen after each and verify only confirmed changes persist.']
    ]
  });
})();
