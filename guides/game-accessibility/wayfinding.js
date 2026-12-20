// The pilot chart uses breadth-first search in four directions. The audible
// beacon and survey dials are separate tasks, with no audio dependency.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  const dirs=['East','South','West','North'],vx=[1,0,-1,0],vy=[0,1,0,-1];
  function chart(opening,dock){
    const reef=(x,y)=>x===2&&y!==opening||x===5&&y!==4-opening;
    const valid=(x,y)=>x>=0&&y>=0&&x<=7&&y<=4&&!reef(x,y);
    const route=(x,y)=>{
      const queue=[[x,y,[]]],seen=new Set([x+8*y]);
      for(const [a,b,path] of queue){
        if(a===7&&b===dock)return path;
        for(let d=0;d<4;d++){
          const u=a+vx[d],v=b+vy[d],id=u+8*v;
          if(!valid(u,v)||seen.has(id))continue;
          seen.add(id);queue.push([u,v,path.concat(d)]);
        }
      }
      return [];
    };
    return {reef,valid,route};
  }
  h.chart=chart;
  h.games.path=([m,opening,dock],events)=>{
    const board=chart(opening,dock);
    let x=0,y=2,heading=0,stops=0,sailed=0,last='At the harbor';
    const move=d=>{
      if(!board.valid(x+vx[d],y+vy[d])){stops++;last='Blocked';return}
      x+=vx[d];y+=vy[d];sailed++;last='Moved '+dirs[d].toLowerCase();
    };
    for(const action of events){
      const path=board.route(x,y);
      if(!path.length)break;
      if(action===0)heading=wrap(heading-1,4);
      if(action===1)heading=wrap(heading+1,4);
      if(action<2)last='Facing '+dirs[heading];
      if(action===2)move(heading);
      if(action===3){
        if(m===0)last='Next · '+dirs[path[0]];
        if(m===1){heading=path[0];last='Aligned'}
        if(m===2){heading=path[0];move(heading)}
        if(m===3){heading=path[0];for(const d of path){if(d!==heading)break;move(d)}}
      }
    }
    const path=board.route(x,y);
    const label=['Report next heading','Align heading','One safe tile','Sail a straight leg'][m];
    const next=path.length?dirs[path[0]]:'Arrived';
    return {
      label:'Two reefs',buttons:['Turn left','Turn right','Ahead','Guide'],
      goal:'Reach pier '+(dock+1)+'. Turn in quarter circles, then use Ahead. Guide can '+['report the next heading','align the boat','take one step','move to the next turn'][m]+'.',
      status:(path.length?last+'. Facing '+dirs[heading]+'. Next · '+next+'. '+terms(path.length,'tile')+' left.':'Pier reached.')+' Row '+(y+1)+', column '+(x+1)+'.',
      footer:path.length?last:'Docked',measure:sailed+' sailed · '+stops+' blocked',
      path,x,y,heading,stops,sailed,
      draw(k){
        h.waves(k);
        const pos=(u,v)=>[69+60*u,116+55*v];
        for(let j=0;j<5;j++)for(let i=0;i<8;i++){
          const [a,b]=pos(i,j);
          if(board.reef(i,j))h.island(k,a,b,24);
          else k.oval(a,b,3,3,'#a6d4d7');
        }
        let u=x,v=y;
        const line=[pos(u,v)];
        for(const d of path){u+=vx[d];v+=vy[d];line.push(pos(u,v))}
        if(line.length>1){
          k.c.setLineDash([6,8]);k.line(line,'#f4e3a8',3);k.c.setLineDash([]);
          k.line(line.slice(0,2),gold,5);
        }
        const [tx,ty]=pos(7,dock);
        h.pier(k,tx,ty,.83);h.icon(k,3,tx,ty,13,gold);
        h.boat(k,...pos(x,y),heading*Math.PI/2,.67);
        h.panel(k,532,79,151,284);
        middle(k,label,608,109,128,16,gold);
        middle(k,'FACING',608,155,128,14,fog);
        middle(k,dirs[heading],608,184,128,22,white);
        middle(k,'NEXT',608,240,128,14,fog);
        middle(k,next,608,269,128,22,mint);
        middle(k,path.length+' left',608,328,128,18,white);
      }
    };
  };
  scene('path',{
    group:'Route assistance',selector:'Guide action',
    question:'Can I get directions without the game taking over the trip?',
    controls:['First gap row/0 4//Rows count from zero on this route model.','Destination row/0 4//Row zero leads to pier one.'],
    defaults:[0,1],links:['nd','sm','nav'],
    heading:'Orienting, steering and moving hand off different decisions',
    evidence:'Commercial navigation assists include facing an objective on request. The drill instead computes a passable route through two reefs, because pointing straight at a goal can lead into a wall. It chooses the shortest four-direction path by tile count. Turn cost, tide and optional discoveries do not affect that path.',
    experiment:'Press Guide twice without touching Ahead. Change the mode and compare the boat, heading and remaining distance. Turn away and try Guide again from the new position.',
    rows:[
      ['route-announce','Next-heading cue','An explicit direction tells you which way the route goes while you retain turning and movement. A text status can also feed a screen reader.','A compass direction alone requires knowing which way the character currently faces. Pair those two cues.','Use Guide. Compare Facing with Next, turn to match, then move.','Report the next reachable direction on request. Preserve manual movement and name the current heading so the two can be compared.','Ask for a cue from both sides of an obstacle and at arrival. Check that the request itself never moves or turns the player.'],
      ['route-align','Face the route','One command aligns the boat with the first safe edge. The player chooses when to move.','A sudden camera turn can disorient. Show the pending turn and offer an independent directional cue.','Advance to the reef and press Guide. The bow turns before the boat travels.','Provide optional heading alignment toward the next reachable waypoint. Keep movement manual and stop changing direction on release.','Check a bend, a new destination and arrival. Verify that alignment alone leaves the player at the same coordinates.'],
      ['route-nudge','One-step navigation','A request chooses a direction and takes a single safe step. Each tile still needs a deliberate decision to advance.','Long trips can require a tiring number of activations. Provide an alternative that follows a longer segment.','Repeatedly press Guide. The distance falls one tile at a time even through a bend.','Offer a deliberate one-step travel assist with the original collision and movement rules. Keep independent steering.','Verify each accepted request advances one legal tile, never clips a barrier and stops at the requested destination.'],
      ['route-leg','Travel to next turn','A single request follows a clear straight leg. The boat stops where the next direction changes.','A turn may arrive after an optional landmark. A longer move should be interruptible and stop for new hazards.','Watch the route bend. A press can cross several tiles but stops before the next bend.','Add an opt-in move-to-next-turn action. Keep manual interruption, safe path checks and stops for meaningful choices.','Compare traveled tiles with the first straight segment. Check a one-tile leg, a blocked route and cancellation during travel.']
    ]
  });

  // Eight independent look directions and a finite sensing radius. The
  // uncovered sectors model the history of looking, not real eye tracking.
  const bearings=['North','Northeast','East','Southeast','South','Southwest','West','Northwest'];
  const stations=['Bell','Jetty','Cache','Boat','Cave','Ladder','Light','Buoy'];
  const distances=[2,4,3,1,4,2,3,1];
  const polar=(i,d)=>[205+Math.sin(i*Math.PI/4)*d,222-Math.cos(i*Math.PI/4)*d];
  h.games.look=([m,radius,task],events)=>{
    const seen=new Set(),goal=[2,4,6,0][task];
    let dir=0,marked=-1,report='No reading',sweeps=0;
    const available=i=>distances[i]<=radius;
    const inspect=()=>{
      seen.add(dir);sweeps++;
      report=available(dir)?stations[dir]+' · '+distances[dir]+' units':'Out of range';
    };
    const next=(test,delta=1)=>{
      for(let j=1;j<=8;j++){
        const d=wrap(dir+j*delta,8);if(test(d)){dir=d;return true}
      }
      return false;
    };
    for(const action of events){
      if(action===0||action===1){
        const delta=action===0?-1:1;
        if(m===0)next(available,delta);
        else if(m===2){if(!next(d=>!seen.has(d),delta))dir=wrap(dir+delta,8)}
        else dir=wrap(dir+delta,8);
        report='No reading';
        if(m===0)inspect();
      }else if(action===2)inspect();
      else if(action===3){inspect();marked=available(dir)?dir:-1}
      else {dir=0;report='No reading'}
    }
    const label=['Available list','Look by heading','Unexplored first'][m];
    return {
      goal:'Find and mark the '+stations[goal].toLowerCase()+'. Turn the lookout and inspect. Increase range when a direction is out of reach.',
      label:'Discovery survey',buttons:['Previous','Next','Inspect','Mark','Face north'],
      status:label+'. '+bearings[dir]+'. '+report+'. '+seen.size+' of 8 looked at. '+(marked===goal?'Found the target.':marked>=0?'Marked '+stations[marked]+'.':'No target marked.'),
      footer:marked===goal?'Target found':'Find the '+stations[goal].toLowerCase(),measure:seen.size+' of 8 viewed · '+sweeps+' readings',
      dir,seen,marked,target:goal,report,
      draw(k){
        h.waves(k);
        const r=radius*30;
        for(let i=1;i<=4;i++)k.oval(205,222,i*30,i*30,null,i===radius?mint:'#a1d6de4d',1.5);
        k.line([[205,222],polar(dir,r)],gold,4);
        for(let i=0;i<8;i++){
          const [x,y]=polar(i,distances[i]*30);
          const visible=(m===0||seen.has(i))&&available(i);
          if(visible)h.icon(k,i%4,x,y,10,marked===i?gold:white);
          const [a,b]=polar(i,146);
          middle(k,['N','NE','E','SE','S','SW','W','NW'][i],a,b+5,37,16,i===dir?gold:white,i===dir?800:550);
          if(m===2&&!seen.has(i))k.oval(...polar(i,130),4,4,mint);
        }
        k.oval(205,222,10,10,white,navy,2);
        h.panel(k,387,78,296,293);
        middle(k,label,535,115,252,22,white);
        middle(k,bearings[dir],535,164,258,23,gold);
        middle(k,report,535,196,249,18,mint);
        const names=stations.filter((_,i)=>m===0?available(i):seen.has(i)&&available(i));
        middle(k,'Range '+radius+' · Find '+stations[goal],535,242,262,17,white);
        middle(k,names.slice(0,4).join(' · ')||'No names yet',535,282,260,16,fog);
        middle(k,names.slice(4).join(' · '),535,308,260,16,fog);
        middle(k,m===2?'Dots mark unseen sectors':'Lookout stays in place',535,346,258,15,white);
      }
    };
  };
  scene('look',{
    group:'Exploration without travel',selector:'Lookout policy',
    question:'How can I find optional places without being led straight to the quest?',
    controls:['Sensing range/1 4/ units','Find/Cache,Cave,Light,Bell'],defaults:[4,0],
    links:['nav','survey','nd'],
    heading:'Discovery is a different task from reaching a destination',
    evidence:'Nair and colleagues compared directional exploration with a menu in NavStick. In their study, participants formed more accurate mental maps with directional surveying. Their later Surveyor project tracked unexplored areas to support discovery. This discrete text and compass model illustrates the distinction. It does not reproduce the studies or their audio systems.',
    experiment:'Find the cache with range four. Compare what is revealed before the first move and after two Next presses. Reduce range to two. An inspected direction may still contain something farther away.',
    rows:[
      ['nearby-list','Nearby object list','Cycling through reachable readings lists objects without requiring precise aiming. Empty directions are skipped.','A list can reveal surprises and hide the spatial gaps between landmarks. Include direction and range.','Use Next to hear or read names through the status. Reduce range and check which entries disappear.','Offer a nearby-object list with names, directions and distances. Preserve optional discoveries behind the player’s chosen scan radius.','Test reading order, an empty area, objects crossing the radius and returning to play without moving the avatar.'],
      ['directional-survey','Directional exploration','Turning a lookout one direction at a time makes the space between clues observable. Inspect reveals the object in that sector.','A narrow scan takes more actions and can miss distant items. Offer an adjustable range and another way to browse.','Turn twice from North. Inspect East, then face North. The player stays at the center.','Let the player survey directions independently of movement. Preserve the current position and report heading, distance and any visible object.','Check all headings, an empty sector and an out-of-range item. Verify a scan never changes the player position or quest target.'],
      ['unseen-sectors','Unexplored direction hints','Visited directions drop out of the rotation until every sector has been checked. The hint tells where to explore without naming the reward.','Looking once may miss something beyond the current range. Keep a way to scan again and reset history.','Inspect twice in different directions. Next skips those sectors until all have been viewed.','Track inspected directions and offer a next-unexplored command. Preserve a manual survey and avoid announcing hidden rewards.','Check wraparound, complete exploration and a range change. Confirm the player can revisit a previously scanned sector.']
    ]
  });

  // Finite original tone examples, played only on request.
  h.games.pilot=([m,target,spacing,mono],events)=>{
    let x=0;
    for(const e of events)x=e===2?0:clamp(x+(e===0?-1:1),-5,5);
    const delta=target-x,steps=Math.abs(delta),side=delta<0?'Left':delta>0?'Right':'Centered';
    const gap=spacing/1000;
    const pitches=m===1?[392,delta<0?262:delta>0?587:392]:m===2?Array(Math.max(1,steps)).fill(delta?440:660):[440,440];
    const pan=m===1||mono?0:Math.sign(delta)*.92;
    const tones=pitches.map((p,i)=>[p,i*gap,.118,pan,.9]);
    const title=['Stereo steering','Pitch direction','Pulse distance'][m];
    const code=m===1?delta<0?'Fall to steer left':delta>0?'Rise to steer right':'Level means centered':
      m===2&&delta?terms(steps,'pulse'):m===2?'Single high tone':mono?'Pan lost in mono':side;
    return {
      goal:'Steer to the gold lane. Hear cue plays one soft signal on request. The same information is written below.',
      label:'Audio beacon',buttons:['Left','Right','Return center'],tones,
      status:side+'. '+steps+' lanes away. '+code+'. '+(mono?'Mono':'Stereo')+'. '+pitches.join(', ')+' Hz.',
      footer:delta?side+' · '+steps+' to go':'Aligned with the quay',measure:spacing+' ms · '+(mono?'Mono':'Stereo'),delta,x,
      draw(k){
        h.waves(k);
        k.word(title,42,99,21,white,720);
        k.word(code,675,99,19,gold,650,'right',303);
        for(let i=-5;i<=5;i++){
          const xx=360+i*55;
          k.box(xx-24,126,48,100,i===target?gold:'#214352',8,i===target?white:'#618d98',2);
          middle(k,String(i),xx,152,42,17,i===target?navy:fog);
        }
        h.boat(k,360+x*55,191,-Math.PI/2,.76);
        k.box(44,258,632,102,navy,10);
        middle(k,mono?'MONO':'L',85,290,64,15,white);
        middle(k,mono?'COPY':'R',85,337,64,15,white);
        const span=10*.5+.15;
        for(const [hz,t,duration,p] of tones){
          for(let channel=0;channel<2;channel++){
            const wide=channel?1+p:1-p;
            const y=channel?329:283;
            const height=(hz/660)*22*(.44+wide*.7);
            k.box(130+t*514/span,y-height/2,Math.max(7,duration*514/span),height,channel?mint:gold,3);
          }
        }
        k.word(spacing+' ms spacing',675,385,15,white,550,'right');
      }
    };
  };
  scene('pilot',{
    group:'Steering by sound',selector:'Audio code',
    question:'Can I steer back toward a goal with the screen out of view?',
    controls:['Target lane/-5 5','Pulse spacing/200 500 50/ ms','Output/Stereo,Mono'],defaults:[3,350,0],
    links:['steering','x105','x103','cues'],
    heading:'Separate which way to steer from how far to go',
    evidence:'Turn 10 describes a steering guide that pans toward the recommended direction and turn cues that change pitch. These are original discrete signals, played only on request. The drawing shows intended channel balance and pitch schematically. Mono sends the same centered cue to both channels. The live text reports direction and distance in every mode.',
    experiment:'Hear the cue at lane three, move one lane at a time and listen again. Cross the target and compare the pitch pair with stereo pan. Switch to mono to see which information survives.',
    rows:[
      ['steering-pan','Panned steering cue','A signal on the left or right can point toward the correction. When the boat reaches the target both sides balance.','Mono output removes the side cue. Supply a pitch, speech or text alternative for direction.','Listen in stereo with the target on each side. Compare the meter rows after choosing Mono.','Offer a steering sound that pans toward the desired correction. Preserve written and non-spatial directions and an independent level control.','Test left, centered and right positions in stereo and mono. Verify the non-spatial cue remains unambiguous.'],
      ['steering-interval','Pitch interval directions','The first tone is a fixed reference. A lower second tone means left and a higher one means right, even when both channels carry the same sound.','The mapping has to be learned. Pitch differences may be difficult to hear, so keep explicit directions available.','Select mono. Move across the target and compare the second frequency with 392 Hz.','Offer a learnable direction cue based on rising and falling tones. Keep a stable reference, a centered state, sample playback and non-audio equivalents.','Compare left, center and right with one output channel. Confirm the direction remains in the text output and no sound starts without consent.'],
      ['distance-pulses','Countable distance pulses','Each lane of error produces one pulse. A higher single note marks arrival. Panning supplies a separate side cue in stereo.','Counting a long train can delay action. Pulse count alone does not communicate direction.','Steer toward the target and count pulses. Check the different arrival pitch.','Represent short distances with discrete pulses. Preserve an explicit direction, a distinct arrival cue and a way to stop playback.','Move one step closer, cross the goal and stop during a train. Verify no queued pulses from an old position remain after moving.']
    ]
  });
})();
