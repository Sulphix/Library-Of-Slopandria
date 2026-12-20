(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  // A short editorial timing study. Word counts model planning capacity and
  // never stand in for a measured spoken performance.
  const cuts=[
    {dialogue:'The ship is ready.',short:'A flare rises.',long:'A golden flare rises above the harbor wall.'},
    {dialogue:'Which way now?',short:'The boat turns.',long:'The rescue boat turns toward the stone lighthouse.'},
    {dialogue:'There it is.',short:'A rope falls.',long:'A rope drops from the pier into the water.'}
  ];
  h.games.describe=([m,gap,pace],events)=>{
    let shot=0,detail=false;
    for(const a of events){
      if(a===2)detail=!detail;
      else {shot=wrap(shot+(a===0?1:-1),3);detail=false}
    }
    const cut=cuts[shot];
    const shortTime=cut.short.split(' ').length*60/pace;
    const longTime=cut.long.split(' ').length*60/pace;
    const line=m===0?cut.short:cut.long;
    const length=m===0?shortTime:longTime;
    const extra=m===1?Math.max(0,length-gap):0;
    const fits=length<=gap+1e-8;
    const title=['Natural gap','Extended pause','Replay description'][m];
    const report=m===2?'User controlled':extra?'Extend '+extra.toFixed(2)+' s':fits?'Fits gap':'Overlaps dialogue';
    const sample=detail?line:cut.dialogue;
    const status=(detail?'Description · ':'Dialogue · ')+sample;
    return {
      label:'Description plan',buttons:['Next shot','Previous shot','Dialogue or detail'],
      goal:'Review three shots. Switch between dialogue and the description script. Compare the estimated narration time with the gap.',
      status:status+' '+report+'. Reading estimate '+length.toFixed(2)+' s.',speech:sample,
      footer:report,measure:line.split(' ').length+' words · '+pace+' wpm',
      shot,fits,length,extra,gap,
      draw(k){
        h.harbor(k,{ship:[477,298,432][shot]});
        if(shot===0){
          k.line([[386,223],[389,170],[410,133]],white,3);
          k.oval(410,129,9,9,gold,clay,3);
        }else if(shot===1)h.icon(k,1,206,149,18,gold);
        else {h.pier(k,578,216,1.3);k.path('M560 210Q524 202 517 257T461 286',null,'#f9be70',5)}
        k.box(45,76,613,43,navy,8);
        middle(k,status,351,104,586,17,white);
        h.panel(k,43,229,632,149);
        k.word(title,61,261,18,gold,690);k.word('Gap '+gap+' s',652,261,16,white,620,'right');
        const px=87;
        k.box(63,277,gap*px,20,'#598396',4);
        k.box(63+gap*px,277,(6-gap)*px,20,'#b65542',4);
        k.box(63,303,length*px,20,m===2?fog:mint,4);
        k.word('Estimate '+length.toFixed(2)+' s',61,355,17,white);
        k.word(report,653,355,17,gold,620,'right',245);
      }
    };
  };
  scene('describe',{
    group:'Describing a cutscene',selector:'Delivery plan',
    question:'Where can I describe a silent action when the next character speaks immediately?',
    controls:['Dialogue gap/0.5 4 0.5/ s','Planning rate/100 200 10/ wpm/Estimated words per minute for the bars only.'],
    defaults:[2,150],links:['x111','selfpace','localVoice'],
    heading:'A scene description and a menu label have different jobs',
    evidence:'Xbox discusses inserting descriptions into natural dialogue gaps and holding a scene when more time is needed. The red strip marks the next dialogue. The lower bar estimates duration from word count and rate. The drawing is a storyboard. Read sample uses a local English voice if available. The planning rate does not set the voice speed or measure an actual performance.',
    experiment:'Choose Dialogue or detail to hear or read the visual information. Set the gap to one second. Compare the overrun with an extended pause and a player-controlled replay. Check the content preserved in each script.',
    rows:[
      ['describe-gap','Description in a natural gap','A concise description can fit between lines while preserving the original timing of a shot.','Even a short sentence can overrun a small gap. A word budget cannot replace listening to the recorded track.','Compare the lower bar with the start of the red region. Shorten the gap.','Describe essential silent action within a natural gap. Preserve dialogue and the original shot length where the spoken duration fits.','Listen to the localized recording at each cut. Verify every essential action is clear and no dialogue masks the description.'],
      ['extended-description','Extended audio description','Holding the shot creates room to describe a longer action before the next dialogue begins.','Pausing every shot can interrupt rhythm. Offer the extended version as a choice and keep related captions synchronized.','Read the extended sentence and inspect how much time needs adding at a two-second gap.','Offer an extended description track that pauses only when a necessary sentence exceeds the available gap. Keep input and dialogue synchronized.','Measure the actual recording, compare a long and a short gap, and confirm the scene resumes after each description exactly once.'],
      ['description-replay','On-demand scene description','A player can revisit the current visual event as a separate line and take as much time as needed to review it.','A replay cannot help a decision that already timed out. Preserve essential cues at the original event too.','Move to another shot, switch to detail and read it again before advancing.','Let the player replay the current scene description without replaying the whole sequence. Preserve the active shot and include a clear return.','Replay at the first and last shot, interrupt the reading and move back. Confirm the script follows the selected shot and stale speech stops.']
    ]
  });

  h.games.stock=([m,start,capacity],events)=>{
    const tags=['Rope','Lamp','Flare','Map'];
    let cursor=start,full=false,change='Opened cargo';
    const qty=[1,0,2,1];
    let remaining=capacity;
    for(const a of events){
      full=false;
      if(a<2){
        cursor=wrap(cursor+(a===0?-1:1),4);change='Focused';
      }else if(a===2){
        if(!remaining)change='Hold full';
        else {qty[cursor]++;remaining--;change='Loaded'}
      }else if(a===3){
        if(!qty[cursor])change='Empty slot';
        else {qty[cursor]--;remaining++;change='Removed'}
      }else {full=true;change='Review'}
    }
    const item=tags[cursor],n=qty[cursor];
    const focus=item+', slot '+(cursor+1)+' of 4. Quantity '+n+'.';
    const instructions=!remaining?'Load unavailable. Remove something first.':n===0?'Remove unavailable. Load one first.':'Load or remove one item.';
    const len=capacity+4-remaining;
    const total=len+' aboard. '+remaining+' free.';
    const script=full?'Cargo. '+focus+' '+total+' '+instructions:
      [focus,change+'. '+item+' '+n+'. '+remaining+' free.',focus+' '+remaining+' free. '+instructions,focus+' '+total][m];
    const title=['Focus and quantity','Change first','Action availability','Cargo summary'][m];
    return {
      label:'Equipment menu',buttons:['Previous','Next','Load','Remove','Review'],
      goal:'Load one lamp, then review the hold. Read sample uses a local English voice when available. The text always shows the script.',
      status:script+' '+(qty[1]?'Lamp aboard.':'Lamp still needed.'),speech:script,
      footer:change,measure:total,qty,cursor,remaining,full,
      draw(k){
        h.waves(k);
        middle(k,title,360,104,621,21,white);
        for(let i=0;i<4;i++){
          const x=44+i*160,y=131;
          k.box(x,y,148,132,i===cursor?gold:navy,11,fog,1.5);
          h.icon(k,i,x+74,y+36,19,[red,mint,gold,white][i]);
          middle(k,tags[i],x+74,y+82,132,19,i===cursor?navy:white);
          middle(k,'× '+qty[i],x+74,y+112,132,17,i===cursor?navy:mint);
        }
        h.panel(k,43,281,634,89);
        middle(k,focus,360,316,590,19,white);
        middle(k,full||m===2?remaining+' free · '+instructions:m===1?change+' · '+total:total,360,347,590,17,mint);
      }
    };
  };
  scene('stock',{
    group:'Spoken inventory',selector:'Narration focus',
    question:'What should the game say when I change an item in my inventory?',
    controls:['Initial focus/Rope,Lamp,Flare,Map','Free spaces/1 6'],
    defaults:[0,2],links:['x106','x114','localVoice'],
    heading:'Give the listener the piece of state that just changed',
    evidence:'Xbox describes names, roles, values and interaction guidance as important narration content. The scripts compare which details to emphasize. Review restores the full context on demand. A local voice can audition a sample where supported. The visible text and status stay available regardless of speech support. These lines do not substitute for testing the full game with screen readers.',
    experiment:'Advance to Lamp, load it and press Review. Try Remove twice. Compare what each script says about the empty slot. Fill the hold and confirm that the next action is explained.',
    rows:[
      ['focus-narration','Announce focused inventory item','Saying item, position and quantity together locates the active slot and the resource the player is about to change.','A long repeated introduction can slow movement through a large grid. Keep optional detail on demand.','Select Next and listen or read. Confirm the slot number follows the gold frame.','Give each inventory slot an accessible name, position and current value. Preserve focus during quantity changes.','Move across the grid, wrap, remove the last item and listen again. Verify the spoken position and quantity match the visible slot.'],
      ['delta-narration','Announce the inventory change','A short result first tells the player what the command did. The updated quantity and room left follow.','A result alone can be ambiguous after an interruption. Offer a way to ask for the full selection again.','Load and remove a lamp, then attempt another removal. Compare the opening words of the feedback.','Announce the result of an inventory action and the changed count without rereading the entire screen. Keep a full review command.','Compare accepted and rejected changes. Verify no success is announced on failure and that the newest quantity wins over stale announcements.'],
      ['disabled-reason','Explain unavailable actions','A reason alongside the current item tells the player why loading or removing will fail and what would make it available.','Instructions for every command can overwhelm rapid browsing. Consider a separate details command for familiar players.','Select the empty Lamp slot and compare its available actions before and after loading.','Expose unavailable inventory actions with a concise cause and recovery step. Preserve the focused item and other valid actions.','Try an empty slot and a full hold. Verify the reason updates after the blocker clears and the menu remains operable.'],
      ['context-review','Review full inventory context','Item and total capacity together let a player judge whether a pickup fits without inspecting every slot. Review also repeats the available action.','A summary cannot answer which other item to remove. Preserve direct inspection and an optional detailed inventory list.','Fill the last free slot. Check the difference between the selected quantity and the total aboard.','Expose a repeatable contextual summary of selected item, group, total and capacity. Keep the current position and action available.','Check totals after loading, removal, a rejected action and returning to the screen. Review must never move focus or consume an item.']
    ]
  });
})();
