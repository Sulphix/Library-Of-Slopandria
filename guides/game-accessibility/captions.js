// Each caption and narration sample is also plain selectable text below
// the scene. The optional reading uses an installed English voice only.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const names=['Paz','Rin','Ivo'];
  const dialogue=['I can see the rope.','We need a second boat.','Wait for the green flag.','The gate is rising.'];
  h.games.radio=([m,first,channel],events)=>{
    let turn=0,answer=-1;
    for(const a of events){
      if(a===3){turn++;answer=-1}
      else if(a===4){turn=Math.max(0,turn-1);answer=-1}
      else answer=a;
    }
    const who=(turn+first)%3,radio=who===channel;
    const pos=(who-channel+3)%3;
    const origin=radio?'Radio':pos===1?'Left dock':'Right dock';
    const msg=dialogue[turn%dialogue.length],name=names[who];
    const label=['Name tag','Channel tag','Spatial label'][m];
    const credit=[name,name+' · '+origin,name+' · '+(radio?'Radio':pos===1?'← Left':'Right →')][m];
    const sample=credit+' says, '+msg;
    const result=answer===-1?'Who spoke?':answer===who?'Correct speaker':'Try another speaker';
    return {
      label:'Harbor dialogue',buttons:[...names,'Next line','Previous line'],
      goal:'Identify the speaker in each line. '+names[channel]+' is on radio. The others stand on opposite docks.',
      status:sample+' '+result+'.',speech:sample,who,origin,radio,name,
      footer:result,measure:label+' · line '+(turn+1),
      draw(k){
        h.harbor(k,{ship:345});
        for(let i=0;i<3;i++){
          const side=(i-channel+3)%3,x=[360,102,618][side];
          k.box(x-63,76,126,60,navy,12);
          middle(k,names[i],x,101,114,19,white,710);
          middle(k,['Radio','Left dock','Right dock'][side],x,123,110,15,fog);
          if(side){
            k.box(x-14,206,28,44,side===1?sea:clay,6,navy,2);
            k.oval(x,192,15,17,'#e8a36f',navy,2);
            k.box(x-17,171,34,13,navy,5);k.line([[x-22,184],[x+23,184]],navy,4);
          }
        }
        const u=m===2?[360,222,498][pos]:360;
        k.box(u-186,288,372,83,navy,12);
        middle(k,credit,u,318,342,17,gold,700);
        middle(k,msg,u,349,343,21,white);
      }
    };
  };
  scene('radio',{
    group:'Speaker context',selector:'Caption label',
    question:'Which character is talking when the voice comes over a radio?',
    controls:['First speaker/Paz,Rin,Ivo','Radio caller/Paz,Rin,Ivo'],
    defaults:[0,1],links:['x104','speaker','dHH','direction'],
    heading:'A voice carries identity, location and sometimes a transmission channel',
    evidence:'Can I Play That? asks for speaker labels during play as well as cinematic scenes. Xbox gives a radio example where the medium matters. The trial uses explicit names in all modes. It adds channel or position without inventing a physical direction for a remote speaker. The optional local voice reads a sample script and does not imitate the cast.',
    experiment:'Answer one line, step to the radio caller and return to the first line. Change the radio assignment while keeping the dialogue fixed. Inspect where the text sits for the offscreen voice.',
    rows:[
      ['dialogue-identity','Speaker name labels','A printed name attaches the dialogue to its speaker even if voices cannot be heard or distinguished.','A name can reveal an unknown character too early. Use a neutral identifier until the story reveals more.','Choose Next line. Follow the yellow name while the portraits stay in place.','Add speaker identity to spoken gameplay and cinematic lines. Preserve mystery by using stable neutral labels before identities are revealed.','Change speaker twice, repeat a speaker after a pause and test offscreen dialogue. Confirm no line is assigned by color alone.'],
      ['radio-context','Transmission channel labels','Adding Radio explains why a voice is audible without placing the speaker on the visible dock.','Too many repeated tags compete with the sentence. Prioritize a channel change and let players choose detail.','Choose the caller as first speaker. Check that the label says Radio without an invented direction.','Carry transmission context into the caption when a voice arrives by radio or another channel. Preserve the wording and current speaker name.','Compare an in-person line with a remote line by the same character. Verify the channel changes correctly and remains readable without sound.'],
      ['spatial-speaker','Spatial speaker captions','A caption placed near the speaker and labeled left or right can connect a line to the visible action. Remote dialogue stays centered.','Following every character can force excessive scanning. Provide a fixed-position version and avoid hiding important action.','Step through all three speakers. Compare local positions with the centered radio label.','Offer directional speaker placement with names and a fixed-position alternative. Keep remote lines independent of character coordinates.','Swap positions, move a speaker offscreen and switch to radio. Verify the labels update without shifting dialogue outside the readable area.']
    ]
  });

  const compass=['North','East','South','West'],relative=['Ahead','Right','Behind','Left'];
  const cueNames=['Fog bell','Rescue flare','Channel siren','Dock whistle'];
  const edges=[[0,-1],[1,0],[0,1],[-1,0]];
  h.games.warning=([m,source,heading,range],events)=>{
    let t=0,answer=-1,facing=heading;
    for(const a of events){
      if(a===4){t++;answer=-1}
      else if(a===5){facing=wrap(facing+1,4);answer=-1}
      else answer=a;
    }
    const event=j=>{
      const index=(source+j)%4,dir=(source+3*j)%4;
      return {id:index,name:cueNames[index],direction:dir,relative:wrap(dir-facing,4),distance:Math.max(1,range-2*(j%3))};
    };
    const now=event(t),ago=t?event(t-1):null;
    const rel=relative[now.relative],side=compass[now.direction];
    const captions=[now.name+' · '+rel,now.name+' · '+side,now.name+' · '+rel+' · '+now.distance+' m',now.name+' · '+side+' · '+now.distance+' m'];
    const title=['Relative direction','Compass bearing','Proximity cue','Event history'][m];
    const sample=captions[m]+(m===3&&ago?'. Earlier · '+ago.name+' · '+compass[ago.direction]:'');
    const result=answer<0?'Which way from the bow?':answer===now.relative?'Direction matched':'Check your heading';
    const tones=[[330+now.id*100,0,.19,edges[now.relative][0]*.85,.88],[660, .24,.13,edges[now.relative][0]*.85,.6]];
    return {
      label:'Offscreen alerts',buttons:[...relative,'New event','Turn right'],
      goal:'Name the signal direction relative to the bow. North is up on the chart. Rotate the boat or advance to the next event.',
      status:sample+'. Facing '+compass[facing]+'. '+result+'.',tones,
      footer:result,measure:'Facing '+compass[facing]+' · '+now.distance+' m',now,facing,answer,
      draw(k){
        h.waves(k);
        const x=190,y=225;
        [42,80,118].forEach(r=>k.oval(x,y,r,r,null,'#75aab255',2));
        for(let i=0;i<4;i++)middle(k,compass[i][0],x+edges[i][0]*144,y+edges[i][1]*141+6,30,17,white);
        const [u,v]=edges[now.direction],r=45+now.distance*2.7;
        h.icon(k,now.id,x+u*r,y+v*r,16,gold);
        h.boat(k,x,y,(facing-1)*Math.PI/2,.84);
        h.panel(k,356,80,326,287);
        middle(k,title,519,123,300,21,white);
        middle(k,captions[m],519,177,294,19,gold);
        middle(k,'Boat faces '+compass[facing],519,220,294,18,mint);
        if(m===3){
          middle(k,'Previous event',519,271,286,16,fog);
          middle(k,ago?ago.name+' · '+compass[ago.direction]:'None yet',519,302,286,17,white);
        }else{
          middle(k,'Ahead  ·  Right  ·  Behind  ·  Left',519,285,295,16,fog);
        }
        middle(k,'Range '+now.distance+' m',519,340,288,17,white);
      }
    };
  };
  scene('warning',{
    group:'Directional sound captions',selector:'Caption type',
    question:'How do I locate a warning behind me when the game is muted?',
    controls:['First source/North,East,South,West','Starting heading/North,East,South,West','First distance/6 26 2/ m'],defaults:[3,0,20],
    links:['dHH','background','direction','x103','surveyDHH'],
    heading:'Turning the player changes left and right, not north',
    evidence:'Deaf and hard of hearing players have identified direction and proximity as important information in games. This model names an event and represents its position on a north-up chart. The stereo example carries left or right only. The caption and chart also distinguish ahead from behind. Distances are illustrative and should match what the player is meant to know.',
    experiment:'Begin facing north with the source west. Turn right once and compare relative and compass labels. Create a second event and review the previous one in history. Try the entire task without starting audio.',
    rows:[
      ['relative-alert','Player-relative sound label','Converting direction to ahead, right, behind or left tells the player how to turn from the current viewpoint.','A label becomes misleading when the camera moves independently. Decide whether it follows the character or the camera.','Turn right. The yellow marker stays west but the word Left changes to Behind.','Pair essential sounds with named captions relative to a chosen viewpoint. Preserve a clear orientation cue and keep directions synchronized as the player turns.','Test all four cardinal directions, a turn and a detached camera. Confirm a fixed source updates relative to the declared reference.'],
      ['compass-alert','World-relative sound label','A compass label stays stable while the boat rotates. Players can use a matching map orientation to locate the event.','North alone gives no immediate steering direction if heading is unknown. Show heading or offer relative labels.','Turn without changing the event. Read the compass direction and the new heading.','Offer world-relative labels for persistent sound sources. Preserve a visible or announced heading and a consistent map orientation.','Rotate through four headings without moving the source. Check the compass label stays fixed and direction can be recovered without audio.'],
      ['cue-proximity','Proximity in captions','An additional distance cue helps distinguish a far signal from a nearby one from the same direction.','A precise number can disclose information that the audio never conveyed. Use broad bands where appropriate.','Change first distance. Compare the label with the marker’s distance from the boat.','Add distance bands to important directional captions when the sound conveys proximity. Preserve uncertainty and existing detection rules.','Check near and far examples, a band boundary and an occluded source. Verify the text cannot reveal a hidden object prematurely.'],
      ['alert-history','Recoverable event history','A short log preserves earlier warnings when a new one replaces the current caption.','An old bearing may no longer be actionable. Distinguish history from live alerts and show age where it matters.','Create two events and rotate. Compare the current alert with Previous event.','Make important transient audio events recoverable in a short log. Keep current events distinct, timestamp old entries and retain player control.','Generate overlapping alerts, rotate and review them. Confirm order, origin and clear separation between past and current cues.']
    ]
  });

  const calls=['Bring the rescue boat to the west dock.','Hold this line. The boat is coming back.','The captain needs a second coil of rope.'];
  h.games.fit=([m,size,width,zone],events)=>{
    let line=0,guess=-1;
    for(const a of events){
      if(a===3){line=(line+1)%3;guess=-1}
      else guess=a;
    }
    const lane=[333,112,224][zone],code=(line+1)%3;
    const y=m===1?112:m===2&&zone===0?112:333;
    const overlap=Math.abs(y-lane)<35;
    const position=y===112?'Top':'Bottom';
    const title=['Lower band','Upper band','Avoid objective'][m];
    const result=guess<0?'Read the pier number':guess===code?'Correct pier':'Try another pier';
    return {
      label:'Safe caption placement',buttons:['Pier 1','Pier 2','Pier 3','Next shot'],
      goal:'Find the pier number over the scene. Switch the caption placement if it covers the sign. The number is also in the text readout.',
      status:calls[line]+' Pier '+(code+1)+'. '+position+' caption. '+(overlap?'Sign covered.':'Sign clear.')+' '+result+'.',
      speech:calls[line],overlap,code,position,
      footer:result,measure:size+' px · '+width+' px band',
      draw(k){
        h.harbor(k,{ship:126+line*100});
        k.box(316,lane-32,88,64,gold,10,navy,2);
        middle(k,''+(code+1),360,lane+14,61,42,navy,800);
        const words=calls[line].split(' '),rows=[''];
        k.c.font='620 '+size+'px "Segoe UI",sans-serif';
        for(const word of words){
          const full=(h.last(rows)+' '+word).trim();
          if(k.c.measureText(full).width<width-38)rows[rows.length-1]=full;
          else rows.push(word);
        }
        const leading=size*1.24,high=rows.length*leading+16;
        k.box(360-width/2,y-high/2,width,high,navy,7);
        rows.forEach((text,i)=>middle(k,text,360,y+(i-(rows.length-1)/2)*leading+size*.36,width-33,size,white,620));
        k.box(41,203,202,42,navy,8);
        middle(k,overlap?'Sign covered':'Sign clear',142,231,184,19,overlap?gold:mint);
        k.box(469,203,209,42,navy,8);
        middle(k,title,573,231,192,17,white);
      }
    };
  };
  scene('fit',{
    group:'Caption placement',selector:'Placement',
    question:'How can I enlarge the subtitles without hiding a quest marker?',
    controls:['Type size/16 28 2/ px','Caption width/388 644 16/ px','Pier sign/Bottom,Top,Center'],
    defaults:[22,484,0],links:['captions','presentation','surveyDHH','x104'],
    heading:'Reflow text and inspect what the band covers',
    evidence:'In a convenience sample of 98 deaf and hard of hearing players in China, Yu and colleagues found 56 wanted subtitle customization. That does not establish a universal best layout. This scene wraps short English lines using actual font measurements. Its avoidance rule checks a single reserved zone. Test longer translations and more complex HUDs separately.',
    experiment:'Raise the type size, narrow the band and step to another shot. Move the pier sign. Compare the fixed top and bottom positions with the automatic rule. Pixel values refer to the illustration, not a physical screen.',
    rows:[
      ['caption-lower-band','Lower caption band','A consistent lower band keeps the next line predictable. Wrapping protects larger text from running past its edge.','Bottom objectives and navigation hints can occupy the same space. A fixed band cannot detect these collisions.','Move the sign to the bottom. Check which piece of information is covered.','Offer a fixed lower caption band with measured wrapping. Preserve line meaning and reserve clearance for bottom HUD elements.','Test the longest localized lines at the largest size. Verify readable breaks, complete text and unobstructed required actions.'],
      ['caption-upper-band','Upper caption band','Moving the reading area upward frees the lower HUD without shrinking text or deleting words.','This can cover signs, faces or alerts at the top. Keep placement selectable and avoid other reserved areas.','Keep the bottom pier sign and move the caption to the top. Then switch the sign to Top.','Offer an upper caption position using the same text and timing. Preserve safe margins and the player’s preferred type size.','Try top and bottom alerts, a narrow viewport and enlarged text. Verify the chosen position survives a scene change.'],
      ['caption-exclusion','Avoid a protected region','When a bottom objective would be covered, the caption moves to a free upper band. The sign and text remain available together.','Repeated position changes can demand extra eye movements. Use stable shot-level zones and an optional fixed preference.','Move the sign from bottom to top and watch the caption switch bands.','Reserve objective regions for a scene and choose a caption band without overlaps. Keep text size, readability and a stable manual option.','Compare every protected region at minimum and maximum type size. Test a scene where neither band is free and provide a deliberate fallback.']
    ]
  });
})();
