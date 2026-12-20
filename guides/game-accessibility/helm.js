// A steering task and input alternatives. The boat, selected ship and hook
// positions are consequences of the input log rather than painted presets.
(() => {
  const h=window.guide.harbor,{navy,white,mint,gold,red,fog,sea,clay}=h.colors;
  const {middle,scene,wrap,clamp,terms}=h;
  h.games.crew=([m,dock,cross],events)=>{
    let row=1,col=0,controller=0,blocked=0,latest='Ready',swaps=0;
    for(const a of events){
      if(a===6){controller^=1;latest='Changed pilot';swaps++;continue}
      const device=+(a>=3),cmd=a%3;
      const allow=m===0 || (m===1&&device===(cmd===1?1:0)) || (m===2&&device===controller);
      if(!allow){blocked++;latest='Ignored by policy';continue}
      if(cmd===1){
        if(col<5){
          col++;
          row=clamp(row+(col===3?cross-1:0),0,3);
          latest=col===3&&cross!==1?'Current crossed':'Moved ahead';
        }else latest='At the pier';
      }else{
        row=clamp(row+cmd-1,0,3);
        latest=cmd===0?'Steered up':'Steered down';
      }
    }
    const arrived=col===5&&row===dock;
    const policy=['Both pads control all','1 steers · 2 goes ahead','Pad '+(controller+1)+' in charge'][m];
    return {
      label:'Two input sources',buttons:['1 up','1 go','1 down','2 up','2 go','2 down','Handoff'],
      goal:'Guide one boat to pier '+(dock+1)+'. '+policy+'. The current moves '+['up','nowhere','down'][cross]+' at column 3.',
      status:(arrived?'Docked':latest)+'. Lane '+(row+1)+' of 4. Column '+col+' of 5. '+policy+'. Ignored '+blocked+'.',
      footer:arrived?'At the right pier':latest,measure:blocked+' ignored · '+swaps+' handoffs',
      arrived,col,row,blocked,
      draw(k){
        h.waves(k);
        for(let i=0;i<4;i++){
          const y=117+i*56;
          if(i===dock)k.box(46,y-23,618,48,'#78d2b63b',11,mint,1.4);
          k.word(''+(i+1),47,y+7,17,white,720);
          k.line([[83,y],[633,y]],'#9bc5ca6d',1.2);
          h.pier(k,625,y,.79);
          if(i===dock)h.icon(k,3,625,y,13,gold);
        }
        for(let i=0;i<6;i++)middle(k,''+i,115+86*i,86,24,16,i===3?gold:white);
        for(let y=119;y<=291;y+=56){
          const x=373,sign=cross-1;
          if(sign)k.line([[x-7,y],[x,y+sign*7],[x+7,y]],gold,3);
          else k.line([[x-8,y],[x+8,y]],gold,3);
        }
        h.boat(k,115+86*col,117+56*row,0,.92);
        h.badge(k,policy,39,327,326,true,mint);
        h.badge(k,'Pier '+(dock+1)+' · Current '+['up','off','down'][cross],383,327,298,false);
      }
    };
  };
  scene('crew',{
    group:'Shared controls',selector:'Input ownership',
    question:'Can two controllers operate the same boat together?',
    controls:['Target pier/1 4','Crosscurrent/Up,None,Down'],
    defaults:[2,2],links:['devices','mixed','x107'],
    heading:'Separate the source of a command from the player it controls',
    evidence:'Wentzel and colleagues surveyed 43 people and interviewed 14 about combining input devices. SpecialEffect documents how two pads can operate one avatar. The models here route button events from two labeled sources. They do not detect physical controllers. The split and handoff rules illustrate different ways of managing who does what.',
    experiment:'Try Go on pad 1 and Up on pad 2. Compare the same moves after splitting duties. Choose Handoff and try the same commands again in the single-pilot mode.',
    rows:[
      ['shared-controller','Combined controller input','Commands from either device move the same boat. One person can mix devices or another player can help.','Two opposite commands can compete. This turn-based example honors arrival order. Real axes need an explicit conflict rule.','Alternate 1 go and 2 go. Watch one boat advance twice.','Route two selected devices into one player. Preserve existing actions and display which sources are connected.','Advance with each device. Disconnect one without losing progress. Test conflicting directions and check the agreed priority.'],
      ['split-control','Split control duties','One input source steers and the other moves forward. Each can concentrate on a smaller set of actions.','Progress stops if one role is missing. Provide a clear way to recombine the inputs.','Use 1 up and 2 go. Try 1 go and watch the ignored count.','Allow movement and steering to be assigned to different devices for the same avatar. Keep an option for either device to take all roles.','Complete a route using both sources. Verify unassigned inputs leave the boat in place and the two roles can be reunited.'],
      ['control-handoff','Explicit control handoff','One pilot has control until Handoff transfers it. A helper can take a difficult stretch and return it without duplicating movement.','Handoff may interrupt a continuous action. Clear held state and make the active pilot obvious.','Try 2 go before and after Handoff. Only the active pad changes the boat.','Add an opt-in pilot handoff for shared play. Keep avatar position, clear held inputs and show who is active.','Hand over in both directions. Check that the inactive source cannot move the boat or leave a stuck action.']
    ]
  });

  h.games.dwell=([m,threshold,margin,goal],events)=>{
    let pos=0,elapsed=0,offset=0,picked=-1,passes=0,paused=false,blocked=false;
    for(const a of events){
      if(a===0||a===1||a===4){
        pos=a===4?-1:pos<0?(a===0?2:0):wrap(pos+(a===0?-1:1),3);
        elapsed=0;offset=0;blocked=false;continue;
      }
      if(a===5){paused=!paused;elapsed=0;continue}
      if(pos<0||paused||blocked)continue;
      if(a===3)offset=offset?0:12;
      if(a===2||a===3){
        if(Math.abs(offset)>margin){elapsed=0;continue}
        elapsed+=200;
      }
      if(elapsed>=threshold&&(m!==1||a===6)){
        picked=pos;passes++;elapsed=0;
        if(m===2)blocked=true;
        if(m===1)paused=true;
      }
    }
    const active=paused?'Paused':blocked?'Move off first':pos<0?'Rest area':elapsed>=threshold?'Confirm now':'Tracking';
    const names=['Lamp','Radio','Winch'];
    return {
      label:'Pointer samples',buttons:['Left','Right','Stay 200 ms','Drift 12 px','Rest','Pause or resume','Confirm'],
      goal:'Operate '+names[goal]+'. Stay adds 200 ms under the pointer. Drift shifts it 12 pixels, then back on the next drift. Pause is always available.',
      status:(pos<0?'Rest area':names[pos])+'. '+active+'. '+elapsed+' of '+threshold+' ms. Activated '+passes+' times. Last · '+(names[picked]||'none')+'.',
      footer:picked===goal?'Requested tool operated':active,measure:elapsed+' of '+threshold+' ms · '+passes+' actions',
      pos,elapsed,passes,picked,paused,blocked,
      draw(k){
        h.waves(k);
        middle(k,['Act on dwell','Dwell then confirm','Leave to rearm'][m],360,98,590,22,white);
        for(let i=0;i<3;i++){
          const x=142+218*i;
          k.box(x-87,128,174,144,i===pos?'#25576c':navy,18,i===goal?gold:fog,i===goal?4:1);
          h.icon(k,i,x,180,28,[gold,mint,red][i]);
          if(i===pos){
            k.oval(x,180,margin+1,margin+1,'#ffffff33',navy,2);
            k.oval(x+offset,180,5,5,white,navy,1.5);
            k.c.beginPath();k.c.arc(x,180,42,-Math.PI/2,Math.PI*(2*Math.min(1,elapsed/threshold)-.5));
            k.c.strokeStyle=mint;k.c.lineWidth=6;k.c.stroke();
          }
          middle(k,names[i]+(picked===i?' ✓':''),x,250,156,20,i===goal?gold:white);
        }
        h.badge(k,active,46,300,272,true);
        h.badge(k,'Radius '+margin+' px · '+threshold+' ms',343,300,331,false);
        h.meter(k,46,356,628,elapsed,threshold);
      }
    };
  };
  scene('dwell',{
    group:'Dwell activation',selector:'On completion',
    question:'How do I select a tool without a mouse click or a physical trigger?',
    controls:['Dwell time/400 1800 200/ ms','Movement tolerance/4 24 2/ px','Requested tool/Lamp,Radio,Winch'],
    defaults:[800,14,1],links:['dwell','simple','x107'],
    heading:'Keep looking around separate from giving a command',
    evidence:'ChromeOS documents a configurable click delay, movement threshold and pause. This model samples a pointer relative to a target center. An excursion beyond the allowed radius resets accumulation. Each sample represents 200 ms. It illustrates the decision logic without capturing eye movements, requesting a camera or measuring the reader.',
    experiment:'Move right once. Send four Stay samples, then four more. Check how many activations occur in each mode. Reduce the radius to ten pixels and add a drift during a dwell.',
    rows:[
      ['pointer-dwell','Dwell to activate','Time inside a target can replace a separate click. The progress ring makes the pending activation visible.','Resting on a useful control can trigger it unintentionally. Repeating while still can make the problem worse.','Leave the pointer on Radio for four samples, then four more.','Offer configurable dwell activation for selectable controls. Preserve direct clicks and provide progress, pause and a neutral area.','Test movement inside and outside the tolerance, a pause just before completion and a sustained dwell across two intervals.'],
      ['dwell-confirm','Dwell then confirm','Reaching the dwell threshold only arms the tool. A separate Confirm activates it and pauses tracking.','A mandatory second command defeats click-free control unless the confirmation has its own accessible route.','Fill the ring. Try Confirm, then resume tracking when ready.','Offer a deliberate confirmation mode for costly dwell actions. Preserve alternative confirmation methods and a safe cancel.','Leave after arming and verify no action fires. Complete confirmation once, then check tracking pauses.'],
      ['dwell-release','Leave to rearm','A completed dwell locks that tool until the pointer leaves it. Remaining in place no longer fires a second action.','Movement to rearm can be demanding. Provide a neutral region large enough to reach and a manual repeat option.','Try more Stay samples after the first activation. Move to Rest and return.','Allow one activation per target visit. Keep manual repeats and a reachable rest region.','Stay on a tool for several thresholds. Confirm it fires only once, then exit and return to make a new activation possible.']
    ]
  });

  // One-dimensional reticle. Even a moving buoy can be studied a turn at a
  // time. The chosen policy alters the reticle, never the buoy's hit width.
  h.games.aim=([m,step,drift,reach],events)=>{
    const buoy=t=>clamp(54+drift*(3-Math.abs(t%12-6))/3,8,92);
    let time=0,pos=20,locked=false,landed=false,miss=0,last='Anchor at 20';
    for(const a of events){
      if(landed)break;
      const target=buoy(time);
      if(a===3){locked=false;last='Released';continue}
      if(a===2){
        if(m===1&&Math.abs(pos-target)<=reach)pos=target;
        landed=Math.abs(pos-target)<=3;
        last=landed?'Ring delivered':'Missed';if(!landed)miss++;
        continue;
      }
      if(a===4){
        if(m===2&&Math.abs(pos-target)<=reach){locked=true;pos=target;last='Tracking'}
        else if(m===3){pos=target;last='Centered once'}
        else last=m===2?'Outside reach':'Use the launch';
        continue;
      }
      if((a===0||a===1)&&!locked){
        const slow=m===0&&Math.abs(pos-target)<=reach;
        pos=clamp(pos+(a===0?-1:1)*step*(slow ? .25 : 1),0,100);
        last=slow?'Fine step':'Full step';
      }
      if(a===5)last='Advanced';
      time++;
      if(locked)pos=buoy(time);
    }
    const mark=buoy(time),dist=Math.abs(mark-pos),side=dist<=3?'Aligned':pos<mark?'Aim right':'Aim left';
    const label=['Slow near buoy','Snap on launch','Track until released','Center once'][m];
    return {
      goal:'Launch a ring within 3 units of the drifting buoy. Left, Right and Advance move time by one turn. Use Assist to track or center.',
      buttons:['Left','Right','Launch','Release','Assist','Advance'],label:'Rescue throw',
      status:(landed?'Ring delivered':side)+'. Reticle '+pos.toFixed(1)+', buoy '+mark.toFixed(1)+'. '+(locked?'Tracking. ':last+'. ')+'Misses '+miss+'.',
      footer:landed?'Ring delivered':side,measure:dist.toFixed(1)+' away · turn '+time,
      pos,time,mark,locked,landed,miss,
      draw(k){
        h.waves(k);
        const point=x=>65+x*5.9,ret=point(pos),beacon=point(mark);
        const zone=m===3?[65,655]:[point(Math.max(0,mark-reach)),point(Math.min(100,mark+reach))];
        k.box(zone[0],130,zone[1]-zone[0],124,'#95f7cf26',8,mint,2);
        for(let n=0;n<=100;n+=10){
          k.line([[point(n),258],[point(n),269]],white,2);
          middle(k,''+n,point(n),292,51,17,white);
        }
        h.buoy(k,beacon,201,1.22,'',gold);
        k.line([[ret,143],[ret,238]],white,2);
        k.oval(ret,190,20,20,null,landed?gold:white,4);
        k.line([[ret-29,190],[ret-9,190]],navy,2);
        k.line([[ret+9,190],[ret+29,190]],navy,2);
        middle(k,label,360,104,550,24,white);
        h.badge(k,last,39,319,222,true);
        h.badge(k,'Step '+step+' · Drift '+drift+' · '+(m===3?'Any range':'Reach '+reach),280,319,396,false);
      }
    };
  };
  scene('aim',{
    group:'Aiming assistance',selector:'Help type',
    question:'How do I land a rescue ring without tracking a moving point precisely?',
    controls:['Normal aim step/4 20','Buoy drift/0 24 3/ units','Assist reach/4 32 2/ units'],
    defaults:[12,12,16],links:['ins','ndModes','x108'],
    heading:'Acquiring a moving target and keeping it are different tasks',
    evidence:'Insomniac documents speed assistance, auto aim when firing and a lock that follows an enemy. This noncombat example compares those operations on a single moving buoy. A fourth mode centers the reticle once from any range. The pickup range and step sizes are invented. The allowed landing error stays at three units.',
    experiment:'Select Center once. Use Assist and then Advance twice. Compare with tracking after moving within its green reach. Launch and check the miss count. Set drift to zero to isolate target acquisition.',
    rows:[
      ['aim-slow-zone','Slowdown near target','Reducing movement to a quarter step inside the assist region allows fine adjustments with the same controls.','A large step can skip over the entire region. Fast targets may outrun the slower reticle.','Try Right several times. Check when Full step changes to Fine step.','Reduce reticle speed near an eligible target. Keep the original target size and a way to turn assistance off.','Compare the same input just inside and outside the assist region. Test a fast crossing and confirm movement remains possible in both directions.'],
      ['launch-snap','Snap on activation','An eligible target catches the aim at the moment of launch. Approaching within the green region can be enough.','With several candidates a snap can choose the wrong one. Give the player a way to reject or change the choice.','Launch just outside the white ring but inside the green area.','Add optional aim correction at launch. Preserve manual aim, the landing rule and the original shot cost.','Test just inside and outside the chosen range. Check intervening obstacles and ensure help cannot select invalid targets.'],
      ['target-tracking','Persistent target lock','Assist attaches the aim to a nearby buoy. Advance keeps it centered while the target moves.','A lock can keep following a target the player no longer wants. A reachable release matters as much as acquisition.','Move close enough to use Assist. Advance twice, release and advance again.','Allow an eligible target to stay locked across movement. Preserve a clear release and signal a lost target.','Move the target, release, remove the target and change context. Check that no stale lock survives.'],
      ['aim-recenter','One-time aim recenter','Assist centers the reticle on the buoy once, regardless of starting distance. The next movement returns control to the player.','Automatic centering can move the view unexpectedly. A target that keeps moving soon needs correction again.','Center once, then Advance twice. Watch the reticle stay put as the buoy moves.','Provide a deliberate center-on-target command. Preserve full manual control immediately afterward and avoid steering when no valid target exists.','Verify the reticle moves only on request. Leave the target moving and confirm the player must choose whether to recenter.']
    ]
  });
  const g=window.guide;
  g.inactive=(s,v)=>s.scene==='aim'&&v[0]===3?{3:'This command centers from any range.'}:{};
})();
