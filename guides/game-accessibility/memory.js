(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap}=h;
  const missions=[
    ['Fuel','The boat needs fuel.','Tank filled.'],
    ['Chart','Find a safe route.','Course plotted.'],
    ['Rope','Secure the cargo.','Cargo secured.'],
    ['Lamp','Signal the pier.','Lamp lit.'],
    ['Sail','Leave the harbor.','Boat launched.']
  ];
  const order=[[0,1,2,3,4],[1,3,0,2,4],[2,0,3,1,4]];
  h.games.journal=([m,resume,run],events)=>{
    const plan=order[run];
    let step=resume,more=false,last='Returned to boat',breakTime=false;
    for(const a of events){
      if(a===5){more=!more;last=more?'Full log':'Short reminder';continue}
      if(a===6){breakTime=!breakTime;more=false;last=breakTime?'On shore':'Returned to boat';continue}
      if(breakTime){last='Resume first';continue}
      if(step===5)continue;
      if(a===plan[step]){
        last=missions[a][2].slice(0,-1);
        step++;more=false;
      }else last='Another task comes first';
    }
    const task=plan[step],done=step===5;
    const action=done?'Boat launched.':missions[task][1];
    const hint=done?'No tasks left.':'Use '+missions[task][0]+' · '+'ASDFG'[task]+'.';
    const recent=missions[plan[step-1]][2];
    let lines=done?['Boat launched.']:breakTime?['Back on shore.','Resume when ready.']:
      m===0?['Previously',recent]:
      m===1?['Current objective',action]:
      m===2?[action,hint]:[recent,action,hint];
    if(more)lines=[recent,action,hint];
    const route=['Morning','Afternoon','Evening'][run];
    return {
      label:'Saved voyage',buttons:[...missions.map(r=>r[0]),more?'Short view':'Full log',breakTime?'Resume':'Take a break'],
      goal:'Finish a saved trip with five steps. Use Full log for more help, then try the matching action. Taking a break keeps the current step.',
      status:route+' route. '+step+' of 5 complete. '+lines.join(' ')+' '+last+'.',
      footer:last,measure:step+' of 5 · '+route,step,task,done,breakTime,lines,
      draw(k){
        h.harbor(k,{ship:done?547:148+step*45});
        h.badge(k,route+' route',40,74,175,true);
        h.panel(k,267,74,409,163);
        k.word(more?'Full log':['Recap','Objective','Control reminder','Combined reminder'][m],290,109,17,mint,700);
        lines.forEach((s,i)=>k.word(s,290,152+i*32,22,white,680,'left',354));
        if(!breakTime){
          h.panel(k,44,266,633,108);
          for(let i=0;i<5;i++){
            const x=111+i*122;
            const key=!done&&task===i&&(m>=2||more);
            h.key(k,'ASDFG'[i],x-22,276,44,key);
            middle(k,missions[i][0],x,356,104,17,white);
          }
        }else h.badge(k,'Trip suspended',246,298,228,true);
        h.meter(k,290,116,351,step,5);
      }
    };
  };
  scene('journal',{
    group:'Returning after a break',selector:'Mission reminder',
    question:'What was I doing when I stopped playing, and which button did it use?',
    controls:['Saved progress/1 4/ steps','Route/Morning,Afternoon,Evening'],
    defaults:[2,1],links:['summary','mission','keys','teach','challenge'],
    heading:'Past events, current intent and the next input each need a place',
    evidence:'Game Accessibility Guidelines discusses reminders of progress, current objectives and controls separately. Martinez and colleagues interviewed disabled players about finding and learning games. The routes here deliberately change the order of the same tasks so a static list can be misleading. A reminder can stay short when a complete log is available.',
    experiment:'Set the afternoon route after two steps. Compare the recap, the objective and the control reminder. Take a break, resume and finish one action. Open the full log and confirm it now describes the new step.',
    rows:[
      ['journey-recap','Recap on return','A short account of the last completed event reconnects the player with the story at the saved point.','A recap can tell you the cargo is safe without explaining how to leave. Offer the current objective too.','Change saved progress and look for the last completed action.','Show a skippable recap based on the actual saved branch. Preserve story choices and provide a way to reopen the recap.','Resume two saves at the same stage on different branches. Verify the correct previous action appears, with no later revelations.'],
      ['active-goal','Live objective reminder','The next unresolved goal stays visible. Progress updates the reminder immediately, so it remains useful after a break.','Knowing that a route is needed may leave the control unclear. Some players prefer to discover how to act without a hint.','Try a wrong action, then a correct one. Check when the objective changes.','Make the active objective available during play and on return. Preserve exploration by letting the player hide or recall it.','Complete, abandon and reselect an objective. Confirm the reminder follows the active branch and no completed objective remains active.'],
      ['gameplay-reminder','Contextual action reminder','Pairing the goal with its current button helps a player return to a learned action without replaying the tutorial.','A hard-coded glyph can become wrong after remapping. Resolve it from the current input and action context.','Follow the highlighted button. Move to a new step and check the label and key together.','Show the control for the current goal on request. Keep remapped actions and alternate input displays in sync with the prompt.','Change binding and device during the task. Reopen the reminder, act on the displayed control and verify the intended result.'],
      ['layered-resume','Layered return summary','A compact log ties the previous outcome to the next goal and the action that can advance it. The player can inspect each link in context.','Always revealing the next action can spoil puzzles or occupy the play space. Keep the amount of help optional.','Pause and return. Check which of the three lines changes after one correct action.','Offer a reviewable return summary connecting recent progress, the active objective and an optional control hint. Preserve discovery and allow a shorter view.','Resume after a branch change, compare each line with the saved state, hide the hint and check that play proceeds normally.']
    ]
  });

  // One model draws both the current island and an immutable historical note.
  const places=['North Spit','Old Quay','Blue Bay','South Key'];
  const tools=['Rope','Oil','Key','Chart'];
  const obstacles=['Loose boat','Unlit tower','Locked gate','Lost route'];
  function snapshot(k,x,y,site,kind,clear){
    k.c.save();k.c.translate(x,y);
    k.box(0,0,275,116,'#b4dcd7',9);k.c.clip();
    k.box(0,0,275,116,k.gradient(0,0,0,116,'#f9d690','#a7d1ca'));
    k.oval(226-41*site,33,18,18,'#fff5bf');
    k.box(0,72,275,44,sea);
    for(let i=0;i<7;i++)k.line([[11+i*40,81+i%3*9],[37+i*40,81+i%3*9]],'#99cec8',2);
    h.island(k,92+site*28,72,38);
    if(kind===0){
      h.pier(k,77,79,.73,.11);h.dinghy(k,clear?132:211,91,.59);
      if(clear)k.line([[115,90],[79,83]],gold,3);
    }
    if(kind===1){
      h.lighthouse(k,121,75,.54,clear);
      if(!clear)k.box(115,14,12,11,navy);
    }
    if(kind===2){
      h.pier(k,137,78,.97);
      for(const u of [108,163])k.box(u,24,8,66,navy);
      k.line([[111,43],[clear?116:168,clear?4:43]],clay,6);
      if(!clear)h.icon(k,2,137,46,9,gold);
    }
    if(kind===3){
      h.buoy(k,61,92,.85,'1');h.buoy(k,202,99,.85,'2');
      if(clear)k.line([[63,94],[136,107],[205,101]],gold,4);
    }
    k.c.restore();
  }
  h.games.notes=([m,first,tool],events)=>{
    const kind=i=>(i+first)%4;
    let here=0,pin=0,kit=false,solved=false,report='Inspect this island';
    const notes=[];
    function add(){
      const old=notes.indexOf(here);
      if(old<0)notes.push(here);
      pin=old<0?notes.length-1:old;
    }
    for(const e of events){
      if(e===0){here=wrap(here+1,4);report='Arrived at '+places[here]}
      if(e===1){
        if(m===0){add();report='Barrier logged'}
        else{add();report=m===1?'Placed a pin':'Saved a view'}
      }
      if(e===2){
        if(notes.length){pin=wrap(pin+1,notes.length);report='Reviewing '+places[notes[pin]]}
        else report='No notes yet';
      }
      if(e===3){
        if(notes.length){here=notes[pin];report='Visited '+places[here]}
        else report='No destination';
      }
      if(e===4){kit=true;here=0;report='Picked up '+tools[tool]}
      if(e===5){
        if(!kit)report='Get tool first';
        else if(kind(here)!==tool)report='Wrong place';
        else{solved=true;report='Task complete'}
      }
    }
    const id=notes[pin],ready=id!==undefined,active=kind(here);
    const caption=i=>solved&&kind(i)===tool?'Resolved':obstacles[kind(i)];
    const description=ready?(places[id]+' · '+(m===0?'Blocked':m===1?'Pin '+(pin+1):obstacles[kind(id)])):'No note selected';
    const current=places[here]+' · '+caption(here),task=tools[tool];
    const label=['Inspect','Place pin','Save view'][m];
    return {
      label:'Memory map',buttons:['Next island',label,'Next note','Visit note','Get tool','Use tool'],
      goal:'Find the island that needs '+task+'. '+label+' there, then Get tool to return to the start. Visit your note and use the tool.',
      status:current+'. '+(caption(here)==='Resolved'?'Completed.':'Needs '+tools[active]+'.')+' Note · '+description+'. '+(kit?'Carrying '+task+'. ':'')+report+'.',
      footer:report,measure:notes.length+' notes · '+(kit?task:'No tool'),notes,pin,here,solved,
      draw(k){
        h.waves(k);
        const point=i=>106+i*168;
        for(let i=0;i<4;i++){
          h.badge(k,places[i],point(i)-72,74,144,i===here);
          if(i===here)h.boat(k,point(i),146,0,.63);
          if(notes.includes(i))h.buoy(k,point(i)+45,147,.88,m===0?'!':String(notes.indexOf(i)+1),id===i?gold:fog);
        }
        h.panel(k,40,178,307,196);h.panel(k,372,178,307,196);
        middle(k,current,194,207,285,16,white);
        snapshot(k,56,218,here,active,solved&&active===tool);
        middle(k,caption(here)==='Resolved'?'Complete':'Needs '+tools[active],194,361,260,17,gold);
        middle(k,['Barrier list','Custom pins','Saved pictures'][m]+' · '+(kit?'Have ':'Get ')+task,526,207,271,17,mint);
        if(m===2&&ready)snapshot(k,388,218,id,kind(id),false);
        else if(m===0)h.icon(k,1,526,266,24,gold);
        else if(m===1)h.buoy(k,526,282,1.7,ready?String(pin+1):'?',gold);
        else k.box(400,234,254,78,null,8,fog,2);
        middle(k,description,526,361,282,16,white);
      }
    };
  };
  scene('notes',{
    group:'Remembering places',selector:'Map record',
    question:'How do I find the barrier I saw before I had the right tool?',
    controls:['North Spit obstacle/Loose boat,Unlit tower,Locked gate,Lost route','Tool at base/Rope,Oil,Key,Chart'],
    defaults:[0,2],links:['ubisoft','review','mission'],
    heading:'Keep a clue attached to the place where it mattered',
    evidence:'Ubisoft describes pinning a screenshot to the game map. An Access-Ability review explains why keeping the view and location together helped that player return to a blocked path. The note here redraws a small original scene from its recorded state, with a text description. Records are historical, so a resolved obstacle may still appear in the old picture.',
    experiment:'Find the locked gate, save a note, then record another place. Get the key. Cycle the notes until you find the gate, revisit it and use the key. Compare the old view with the resolved location.',
    rows:[
      ['barrier-log','Log a discovered barrier','Inspecting a blocked place adds its location automatically, so the player can find it again after picking up a tool.','An identical blocked symbol at several sites gives no clue about the required item. Keep records understandable and track resolved entries.','Inspect several islands and compare the identical barrier labels.','Record a discovered barrier on the map when it blocks progress. Preserve exploration by revealing only visited places and marking resolved records.','Encounter the same obstacle twice. Check for one accessible record, then resolve it and compare current status with any retained history.'],
      ['personal-map-pin','Place a personal marker','Choosing where to leave a numbered pin creates a reference the player can revisit by name without memorizing the route.','An unexplained number can lose its meaning after a long break. Let players label, edit and remove markers.','Place pins on two islands. Step through them and see which place is selected.','Add player-controlled numbered markers with accessible names and navigation between them. Keep them distinct from required objectives.','Place two markers, leave the area and return. Check identity, order, navigation and removal without depending on color or a pointer.'],
      ['memory-map','Pin a scene to the map','A recorded view and its text description stay attached to the island where the player found the obstacle. Looking back provides both what and where.','Old pictures may no longer match the world. Clearly mark them as historical and offer text for players who cannot use the image.','Get the tool, revisit the note and act. Compare the saved state with the changed island.','Let players attach a view and readable description to a map location. Preserve its original state and distinguish it from the current world.','Pin two similar locations, change one, reload and reopen its note. Verify place, image, text and current status remain correctly associated.','screenshot waypoint']
    ]
  });
})();
