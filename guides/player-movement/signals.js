// Timing experiments. Every gate sees the same sampled command on a 120 Hz clock.
(() => {
  'use strict';
  const {lab,trace,at,dt,round,pct,clamp,from,approach}=window.guide.movement;
  const ticks=ms=>at(ms*.001);
  const input=(i,start,end)=>Number(i>=start&&i<end);
  const length=['Press length',50,1100,550,25,' ms','You can also time a press below the preview.'];
  function signal(names,sample,properties={}){
    const hits=[];
    const r=trace({kind:'signal',names,duration:3,...properties},(t,d,i,mark,run)=>{
      const p=sample(i,d,mark,t,run);
      const old=run.points.at(-1)?.c??0;
      if(p.c&&!old)hits.push(i);
      return p;
    });
    r.summary=properties.summary??(hits.length+' activation'+(hits.length===1?'':'s'));
    return r;
  }

  lab({
    group:'Keyboard response',selector:'Input filter',
    question:'Why do taps barely move me and quick reversals feel delayed?',
    heading:'Filter the input or the velocity?',refs:'key towards damp',
    evidence:'Unity’s legacy Input Manager controls how quickly a digital axis rises and returns, and can clear the axis on a reversal. This is smoothing before movement. A separate acceleration limit in the character motor can compound the delay. The exponential alternative here leaves one tenth of the gap after the chosen response time.',
    experiment:'Find Reverse. Check how long the filtered value keeps its old sign. Change Return time alone and inspect the final release.',
    fields:[['Response time',50,750,450,25,' ms','Full linear rise or 90% of a smoothed step.'],['Return time',50,850,325,25,' ms'],['Reverse after',300,1300,875,25,' ms']],
    rows:[
      ['digital-ramp','Digital axis ramp','A key changes immediately, but the filtered axis moves toward its target at a limited rate. Short taps can request a walk.','Reversing a full axis must cross the whole range. A second movement filter can make the delay worse.','Compare the raw reversal with the later zero crossing.','Add separate rise and return rates to digital movement. Preserve analog input and the motor speed cap.','Measure a tap, full hold and release. A direct switch from full right to full left should take twice the zero-to-full time.'],
      ['snap-reverse','Snap to zero on reversal','Clearing the old sign on an opposite press removes the time spent unwinding it. The new direction can still ramp up gently.','Immediate clearing can erase an intended skid. Physical inertia belongs in the motor if the character should keep sliding.','The filtered trace jumps to center as the opposite key arrives.','When a digital direction changes sign, clear the axis before its next acceleration step. Preserve neutral release smoothing.','Reverse while moving and during the return tail. The first opposite sample must never retain the old sign.'],
      ['input-smoothing','Exponential input smoothing','Reducing a fraction of the remaining gap each tick makes the response fast at first and gentle near its target.','It approaches a steady value asymptotically. Exact equality checks can leave an action active after release.','Compare the rounded shoulder of each step with the straight ramp.','Smooth the digital axis with a time-based exponential response. Preserve the target values and specify a small idle tolerance.','Replay the same held direction at two simulation rates. At the response time, about 90% of the original gap should be gone at either rate.']
    ]
  },(m,rise,release,reverse)=>{
    let filtered=0;
    const start=36,flip=start+ticks(reverse),stop=254;
    return signal(['Right','Left','Move axis'],(i,d,mark)=>{
      const a=input(i,start,flip),b=input(i,flip,stop),raw=a-b;
      if(i===flip)mark('Reverse',i*dt);
      if(i===stop)mark('Release',i*dt);
      if(m===1&&raw*filtered<0)filtered=0;
      const sec=(raw?rise:release)*.001;
      filtered=m===2?from(filtered,raw,sec/Math.log2(10),d):approach(filtered,raw,d/sec);
      return {a,b,c:filtered,state:'Command '+pct(filtered)};
    },{signed:[2],focus:flip*dt+.13,summary:'Return '+release+' ms'});
  });

  lab({
    group:'Opposite directions',selector:'Conflict rule',
    question:'Which direction wins when I press left and right together?',
    heading:'Resolve opposite directions explicitly',refs:'bind actions',
    evidence:'Unity’s 1D Axis composite exposes neutral, negative-wins and positive-wins policies. First and last pressed are alternative designs here that also use event order. This test reverses the order on the second overlap so direction priority and time priority produce different results. A simultaneous tie without a priority rule should have a specified fallback.',
    experiment:'Compare the two overlap bands. Release the winning key while its opposite stays down. Verify that the remaining direction can resume immediately.',
    fields:[['Overlap',50,425,250,25,' ms'],['First press',450,950,725,25,' ms']],
    rows:[
      ['neutral-opposites','Opposite keys cancel','Subtracting two equal digital inputs gives zero. Pressing the opposite direction can stop movement without releasing the first key.','Rollover during a quick turn can insert an unwanted stop.','Both highlighted overlaps return to center.','Resolve simultaneous left and right to a neutral movement command. Preserve single-key input and the motor’s braking settings.','Hold left, add right and release each in turn. Repeat in reverse order. Both overlaps must be neutral.'],
      ['axis-priority','Fixed direction priority','A fixed winner gives a predictable result whenever both sides are active. It needs no press history.','Favoring one side is asymmetric. It can bias movement in games where both directions should be equivalent.','The positive direction wins both overlaps, regardless of order.','Add an explicit conflict policy for a two-button axis. Keep the chosen direction configurable and retain release handling.','Press the two sides in both orders and together. Verify the configured winner and immediate fallback to the held side.'],
      ['oldest-direction','First direction held','Remembering the first active direction lets a player prepare the next move while finishing the current one.','An older held key blocks a later correction until released. Lost releases require a reset on focus loss.','The overlap continues the preceding direction.','Prefer the older active direction until it is released. Preserve press ordering and clear history on focus loss.','Hold one side and press its opposite. Check both orders, a tied timestamp and release of the older key.'],
      ['newest-direction','Last direction pressed','A newer press takes over immediately. Releasing it restores the older key if that key is still held.','Keyboard repeat must not count as a fresh press. Some devices cannot report every key combination.','The command flips at the start of each overlap.','Prefer the most recent distinct press on a digital movement axis. Preserve older held inputs for fallback.','Test both orders, release, simultaneous presses and key repeat. An operating-system repeat must never steal the direction.']
    ]
  },(m,overlap,first)=>{
    const aEnd=15+ticks(first),bStart=aEnd-ticks(overlap),bEnd=223,cStart=bEnd-ticks(overlap);
    return signal(['Left','Right','Move axis'],(i,d,mark)=>{
      const a=input(i,15,aEnd)||input(i,cStart,316),b=input(i,bStart,bEnd);
      if(i===bStart)mark('Left first',i*dt);
      if(i===cStart)mark('Right first',i*dt);
      const sign=i<aEnd?-1:1;
      const c=a&&b?[0,1,sign,-sign][m]:b-a;
      return {a,b,c,state:c<0?'Left command':c?'Right command':'Neutral'};
    },{signed:[2],focus:(bStart+aEnd)*dt/2,summary:'Overlap '+overlap+' ms'});
  });

  lab({
    group:'Noisy triggers',selector:'Decision rule',
    question:'Why does sprint flicker while I squeeze the trigger steadily?',
    heading:'Separate the press and release decisions',refs:'hysteresis xinput',
    evidence:'Unity’s button release setting uses a fraction of the press threshold so a held action survives small reversals. The hysteresis example uses 75%. The time filter instead requires six consecutive samples on the new side of one threshold. Its delay is a deliberate tradeoff. The pressure tremor is synthetic.',
    experiment:'Watch the pressure around the dashed line. Increase Tremor, compare activation counts and scrub to the last release. Look for amplitude tolerance versus time delay.',
    fields:[['Press point',30,75,52,1,'%'],['Tremor',0,24,10,1,'%','Amplitude of the simulated pressure variation.'],['Oscillation',3,20,12,1,' Hz']],
    rows:[
      ['single-threshold','Single trigger threshold','A single comparison turns pressure into a button. It switches as soon as the sample reaches the line.','Small fluctuations across the line can issue many unintended presses and releases.','Count the separate green blocks around the middle of the squeeze.','Convert an analog trigger to a button using one threshold. Preserve raw pressure for calibration.','Replay a steady ramp and a noisy hold. Log every transition and check whether repeated presses occur at the boundary.'],
      ['trigger-hysteresis','Trigger hysteresis','A lower release point creates a band where the previous state wins. Small pressure dips leave sprint engaged.','A wide band can keep sprint active too long. A trigger that never returns low enough may stay latched.','After activation look for pressure below the first line while the action stays on.','Give the trigger separate press and release levels. Keep the existing press threshold and let release occur below it.','Approach the middle of the band from both directions. The state should depend on which boundary was crossed last.'],
      ['debounce','Debounce by duration','Requiring several consecutive samples filters brief crossings even when they are large.','Every accepted transition is delayed. Rapid intentional taps can vanish along with noisy ones.','The pending row fills only while the pressure disagrees with the current state.','Require a configurable stable interval before changing trigger state. Preserve the raw pressure and avoid delaying unrelated actions.','Test a pulse just shorter than the interval, exactly as long and longer. Measure both press and release delay.']
    ]
  },(m,press,noise,freq)=>{
    const x=press/100;
    let active=false,streak=0;
    return signal(['Pressure',m===2?'Pending':'Above line','Sprint'],(i,d,mark,t)=>{
      const ramp=clamp(Math.min((t-.18)*1.5,(2.86-t)*1.5));
      const a=clamp(ramp*(.51+.16*Math.sin((t-.4)*2.8)+noise/100*Math.sin(2*Math.PI*freq*t)));
      const raw=a>=x;
      if(raw===active)streak=0;else streak++;
      if(m===2){if(streak>=6){active=raw;streak=0}}
      else active=m===1&&active?a>x*.75:raw;
      if(active)mark('First press',t);
      return {a,b:m===2?streak/6:+raw,c:+active,state:'Pressure '+pct(a)+' · '+(active?'Running':'Walking')};
    },{thresholds:m===1?[x,x*.75]:[x],focus:1.55});
  });

  lab({
    group:'Button edges',selector:'Activation',
    question:'Why does one jump press trigger twice?',
    heading:'An edge is different from a held button',refs:'press enhanced',
    evidence:'Unity’s Press interaction supports press only, release only or both. The tall marks here count discrete actions. Their width on the page is exaggerated for legibility. The top strip is a continuously sampled state. Changing the length of a hold moves its falling edge, leaving its rising edge alone.',
    experiment:'Time one press or adjust Press length. Compare where the action appears and how many times it fires. Pause and step across the end of the hold.',
    fields:[length,['Press starts',100,1250,525,25,' ms']],measure:1,
    rows:[
      ['press-edge','Press edge','A rising edge emits one command when a button first goes down. Holding it does not keep sending fresh jumps.','The action is already committed before the player can cancel by releasing.','The first amber mark lines up with the start of the hold.','Start the movement action on the first rising edge. Preserve continuous movement input and ignore repeats while held.','Hold the button across many ticks. Check exactly one start and no extra starts until after a release.'],
      ['release-edge','Release edge','Waiting until the button comes up allows a charge or preview to last for the whole hold.','The action cannot begin earlier than release. Losing focus may require canceling a pending press.','Change hold duration and follow the moving trigger mark.','Commit a prepared move on release. Keep its preview active during the hold and cancel safely on lost focus.','Compare short and long presses, a canceled hold and a release without a prior press. Only complete pairs should commit.'],
      ['both-edges','Press and release edges','Two separate events can begin and end a sustained movement such as a glide.','Routing both edges to the same one-shot ability can launch it twice. Keep event identity.','Count two marks around one continuous hold.','Emit distinct start and end events for a held move. Preserve a single action binding.','Log the ordered pair for each press. Verify start is never duplicated at release and cancel cleans up the active state.']
    ]
  },(m,ms,start)=>{
    const a=ticks(start),b=a+ticks(ms);
    return signal(['Button','Held time','Action'],(i,d,mark,t)=>{
      const held=input(i,a,b),c=+(i===a&&m!==1||i===b&&m!==0);
      if(i===a)mark('Press',t);
      if(i===b)mark('Release',t);
      return {a:held,b:clamp((i-a)/(b-a)),c,state:c?(i===a?'Press event':'Release event'):held?'Held':i<a?'Waiting':'Released'};
    },{events:true,focus:(m?b:a)*dt});
  });

  lab({
    group:'Hold recognition',selector:'Gesture',
    question:'How do I separate a quick hop from a deliberate hold?',
    heading:'When the timer starts and when it commits',refs:'press enhanced xag',
    evidence:'Unity distinguishes a tap completed on early release, a hold performed when its timer expires, and a slow tap performed on release after waiting. This lab samples one interaction at a time. At exact equality the timer wins. In a combined mapping, specify which interaction consumes the press and provide an alternative for timing-sensitive controls.',
    experiment:'Set Press length below, exactly at and above the threshold. Compare the timer fill and activation mark. Check the same long press in Hold and Slow tap.',
    fields:[length,['Required time',75,900,375,25,' ms']],measure:1,
    rows:[
      ['tap-gesture','Tap recognition','A release before the timer expires identifies a short press. A longer hold cannot accidentally perform this tap.','Waiting for release introduces latency. A short timing window can exclude slow or uncertain presses.','Shorten the hold until the mark returns at release.','Perform the short action only when the button is released before its deadline. Keep the long action separate.','Check one tick below, exactly at and one tick beyond the timer. Specify which action owns equality.'],
      ['hold-trigger','Hold to activate','Crossing a duration threshold commits the movement while the button is still down. The player need not guess when to let go.','An interruption before the threshold cancels the command. A progress indicator and an alternate input can help.','Compare the action mark with the later release.','Start a held action once the configured duration elapses. Preserve cancellation before that point and give progress feedback.','Test an early release, an exact hold and a long hold. The action should fire once at the timer rather than each held tick.'],
      ['slow-tap','Charge and release','The timer arms the action. Releasing after the timer then commits it at a moment chosen by the player.','A long enough hold can still fail if release is lost. Distinguish readiness from execution.','The progress strip fills before the action mark on a long press.','Arm a charged move at the hold threshold and execute on release. Keep early release as a cancellation.','Hold beyond readiness and inspect the state before releasing. Verify no early execution and one commit on release.']
    ]
  },(m,ms,time)=>{
    const start=60,release=start+ticks(ms),goal=start+ticks(time);
    return signal(['Button','Charge','Action'],(i,d,mark,t)=>{
      const held=input(i,start,release),ok=release>=goal;
      const c=+(m===0?!ok&&i===release:m===1?ok&&i===goal:ok&&i===release);
      if(i===goal)mark('Deadline',t);
      if(i===release)mark('Release',t);
      return {a:held,b:clamp((Math.min(i,release)-start)/(goal-start)),c,state:c?'Activated':i<start?'Waiting':held?(i>=goal?'Threshold reached':'Timing'):'Released'};
    },{events:true,focus:Math.min(goal,release)*dt});
  });

  lab({
    group:'Double taps',selector:'Recognition',
    question:'How can I trigger a dash with two taps without firing a stray single tap?',
    heading:'A second tap changes what the first one meant',refs:'press enhanced xag',
    evidence:'Unity’s multi-tap interaction checks both the duration of a press and the interval to the next press. We hold each press to 100 ms here. The first two policies let the game choose whether to wait before firing a single action. The third uses only the double-tap gesture. Exact ties remain inside the window in this drill.',
    experiment:'Set the gap below the window, then one step above it. Watch the second press and when the first tap becomes safe to interpret alone.',
    fields:[['Gap',50,950,225,25,' ms','From the first release to the next press.'],['Tap window',75,700,300,25,' ms']],
    rows:[
      ['eager-single','Immediate single tap','A single action starts on each release. A separate detector can still recognize the pair, but the first action has already run.','A dash can arrive after an unwanted step. Use this only when both outcomes are acceptable or reversible.','A single mark survives even if both taps form a pair.','Respond to each accepted tap immediately and track the double tap independently. Keep the two signals distinguishable.','Try taps within and beyond the pairing window. Log whether the earlier single action is still visible when the double arrives.'],
      ['deferred-single','Deferred single tap','Waiting for the pairing window lets a second press consume the pending first tap before its single action runs.','Every isolated tap now waits. A dedicated binding can avoid that latency.','With a long gap, move the window slider to see both single actions shift.','Delay single-tap commitment until the double-tap window closes. Preserve a clear cancel path when the second press arrives.','Verify one single after the deadline, one double without a single inside the window and two singles outside it.'],
      ['double-tap','Double-tap command','A second quick press and release inside a pairing window can request a dash without a separate button. Isolated taps have no action here.','Repeated presses may be difficult or impossible for some players. Offer a single-button option.','Compare the gap between button blocks with the colored waiting period.','Recognize two short taps as one dash. Limit each hold and the gap independently and offer a dedicated dash input.','Test a valid pair, an overlong hold, a late second press and a third tap. Do not count the same tap in two pairs.']
    ]
  },(m,gap,window)=>{
    const a=36,b=48,c=b+ticks(gap),end=c+12,w=ticks(window),pair=c<=b+w;
    const singles=m===0?[b,end]:m===1&&!pair?[b+w,end+w]:[];
    const r=signal(['Button','Window','Action'],(i,d,mark,t)=>{
      const single=singles.includes(i),double=pair&&i===end;
      if(i===b+w)mark('Deadline',t);
      if(i===c)mark('Second press',t);
      if(i===end)mark('Release',t);
      return {a:input(i,a,b)||input(i,c,end),b:input(i,b,Math.min(c,b+w))||(!pair?input(i,end,end+w):0),c:double?1:single?.5:0,
        extra:double&&single,state:double?'Double tap':single?'Single tap':i<c?'First tap':pair?'Pair matched':'Two separate taps'};
    },{events:true,focus:end*dt});
    r.summary=singles.length+' single · '+(+pair)+' double';
    return r;
  });

  lab({
    group:'Sustained actions',selector:'Sprint input',
    question:'Can I let someone run without holding another key?',
    heading:'Change the physical demand, keep the same action',refs:'xag access steam',
    evidence:'Xbox Accessibility Guideline 107 describes why prolonged holds and simultaneous inputs can exclude players. A toggle and automatic activation are different alternatives. This demonstration uses a constant run speed, two button presses and one period of movement. Automatic sprint begins at 75% tilt and ends as the input falls back.',
    experiment:'Follow both button presses. Compare when sprint starts and stops in each mode. Lower Maximum tilt to 70% to test an inaccessible automatic threshold.',
    fields:[['Press length',100,700,350,25,' ms'],['Maximum tilt',40,100,95,5,'%'],['Second press',1500,2400,1900,25,' ms']],measure:1,
    rows:[
      ['hold-to-run','Hold to run','The sprint flag follows a held button while movement is active. Releasing it immediately restores ordinary travel.','Maintaining pressure while steering can be tiring or impossible for some players.','Compare the two button blocks with the sprint strip.','Keep hold to sprint available while adding an alternative that avoids a sustained second input. Preserve the same maximum speed.','Move through both press intervals and release while steering. Confirm the hold option ends on release.'],
      ['toggle-run','Toggle sprint','Each new press flips a remembered state. This removes the need to hold a second button throughout the run.','The state can become ambiguous after a pause or cutscene. Show whether sprint is armed and define how it resets.','After the first release the sprint strip stays filled until the next press.','Offer a toggle for the same sprint action. Keep speed, resource use and movement conditions unchanged. Show the current state.','Press, release, repeat and interrupt with a menu. Confirm a sustained hold toggles only once and document the reset behavior.'],
      ['auto-run','Automatic sprint','Crossing a stick threshold can request sprint directly. A separate sprint press is unnecessary.','The required tilt may be out of reach, and precise full-tilt walking becomes difficult. Let players change or disable the threshold.','The sprint strip follows the tilt crossing even when both button presses happen elsewhere.','Offer automatic sprint based on movement strength. Keep manual sprint and a way to walk precisely.','Test partial deflection, a worn stick and a full push. Verify the sprint decision follows the selected threshold independently of the button.']
    ]
  },(m,ms,top,again)=>{
    const second=ticks(again);
    return signal(['Sprint key','Tilt','Run'],(i,d,mark,t)=>{
      const a=input(i,42,42+ticks(ms))||input(i,second,second+ticks(ms));
      const b=top/100*clamp(Math.min((t-.05)/.82,(2.94-t)/.8));
      const c=+(b>0&&(m===0?a:m===1?input(i,42,second):b>=.75));
      if(i===42)mark('First press',t);
      if(i===second)mark('Second press',t);
      return {a,b,c,state:c?'Sprinting':b?'Walking':'Rest'};
    },{focus:1.26,thresholds:m===2?[.75]:[],thresholdLane:1,summary:'Tilt peak '+top+'%'});
  });

  lab({
    group:'Combined buttons',selector:'Binding rule',
    question:'Could a player perform a two-button move one key at a time?',
    heading:'Overlap, sequence or a dedicated binding',refs:'bind enhanced xag access',
    evidence:'Epic describes chorded actions, while Microsoft recommends allowing a complex action to be remapped to one control. The sequential option here latches the modifier for 600 ms after release. The other modes require overlap or ignore the modifier. All three send the same single movement command.',
    experiment:'Move the action press from just before to just after the modifier is released. Check when overlap is required and when the latch expires.',
    fields:[['Modifier length',100,1100,425,25,' ms'],['Action delay',50,1900,600,25,' ms','Measured from modifier press to action press.']],
    rows:[
      ['movement-chord','Chorded action','The action press succeeds only while a modifier is already held. This allows one primary control to have a second meaning.','The overlap can be hard to produce. A failed chord also needs a clear rule about the ordinary action.','Move the second press inside the first hold.','Gate a secondary move on a held modifier. Preserve the independent primary action and provide a simpler alternate binding.','Try modifier first, action first and non-overlapping presses. Confirm only the intended combination triggers the chord.'],
      ['latched-modifier','Latched modifier','Keeping the modifier armed briefly after release lets two non-overlapping presses form one action.','A long latch can alter the next ordinary move. Provide an armed indicator and a cancellation path.','After release, try the action 0.4 seconds later and then 0.8 seconds later.','Allow a released modifier to arm the next movement command briefly. Keep simultaneous input valid and clear the latch after use.','Check inside, exactly at and after expiration. Confirm each activation consumes the latch and interruptions clear it.'],
      ['single-action-bind','Single action binding','Binding the complete move to one control removes the need to coordinate two button presses.','A replacement key can still be hard to reach. Preserve the original option and allow conflicts to be resolved.','The action succeeds with or without modifier overlap.','Let the combined movement action bind directly to a single input. Preserve the original chord and the action’s existing cooldown.','Trigger the direct binding and the chord from the same start. Confirm identical movement and prevent duplicate activation if both qualify.']
    ]
  },(m,hold,offset)=>{
    const start=36,end=start+ticks(hold),action=start+ticks(offset),until=end+(m===1?72:0);
    return signal(['Modifier','Action key','Move'],(i,d,mark,t)=>{
      if(i===end)mark('Key up',t);
      if(i===action)mark('Action',t);
      if(m===1&&i===until)mark('Expiry',t);
      const c=+(i===action&&(m===2||i<until));
      return {a:input(i,start,end),b:input(i,action,action+24),c,state:c?'Move accepted':i<start?'Waiting':i>=action?'Attempt over':m===2?'Direct binding':i<until?'Armed':'Unarmed'};
    },{events:true,focus:action*dt,band:m===1?[end,until]:null});
  });

  lab({
    group:'Short inputs',selector:'Sampling',
    question:'How can a quick tap disappear between movement updates?',
    heading:'State snapshots can miss both edges',refs:'events fixed enhanced',
    evidence:'Unity records event timestamps and processes queued events in updates. This slowed illustration compares reading only the current level with delivering press edges or integrating elapsed hold time. The lower-rate motor receives new data only at the marked update ticks. Retaining edges preserves a tap but does not reduce the delay until the next update.',
    experiment:'Keep the pulse shorter than one motor interval and slide it across a tick. Compare a missed press, a queued one-shot and the fraction of the interval spent held.',
    fields:[['Pulse length',25,300,75,25,' ms'],['Start offset',0,400,50,25,' ms','After the first motor update.'],['Update interval',100,450,225,25,' ms','Exaggerated intervals expose the sampling boundary.']],measure:1,
    rows:[
      ['state-polling','Polling button state','Each motor update asks whether the button is down now. A long hold can drive continuous movement at little cost.','A complete press and release between reads leaves no active state to observe.','Slide the pulse past the vertical update marks. Look for an empty bottom strip.','Read the current state for continuous input. Keep discrete jump or dash edges on a separate event path.','Inject a short pulse wholly between samples and another straddling a sample. Confirm the state-only result differs.'],
      ['queued-press','Queued press edges','A press can be stored until the next simulation update, even if the player already released the button.','One flag can merge repeated presses. Keep an ordered queue when the number of inputs matters.','The command appears on the first update at or after the leading edge.','Queue movement press events with timestamps and consume each once on a simulation tick. Keep held state independent.','Test two taps between updates and one exactly on a boundary. Check event order, count and maximum delivery delay.'],
      ['time-weighted-input','Time-weighted input','Measuring the overlap of a hold with each update interval retains the fraction of time spent moving.','Averages hide ordering inside an interval. An action that depends on a precise transition still needs timestamped edges.','The command is partial when the key was held for only part of the preceding interval.','Integrate time held from timestamped changes for each movement interval. Preserve discrete edges for one-shot commands.','Shift a short pulse along the timeline. Summed command times interval should equal the press duration when every interval is included.']
    ]
  },(m,length,shift,period)=>{
    const span=ticks(period),a=30+ticks(shift),b=a+ticks(length);
    let output=0,integral=0;
    const r=signal(['Button','Update','Command'],(i,d,mark,t)=>{
      const edge=i>=30&&(i-30)%span===0;
      if(i===a)mark('Press',t);
      if(i===b)mark('Release',t);
      if(edge){
        if(i>=a)mark('Sample',t);
        output=m===0?input(i,a,b):m===1?+(a>i-span&&a<=i):Math.max(0,Math.min(i,b)-Math.max(i-span,a))/span;
        integral+=output*period;
      }
      return {a:input(i,a,b),b:+edge,c:output,state:'Motor '+pct(output)};
    },{focus:(30+Math.ceil(ticks(shift)/span)*span)*dt,guides:[30,span]});
    r.summary=m===1?round(integral/period)+' press delivered':round(integral)+' ms active';
    return r;
  });

  lab({
    group:'Shared devices',selector:'Input ownership',
    question:'Which movement input should win when two devices are active?',
    heading:'One action, more than one physical control',refs:'disambiguation access xag',
    evidence:'Unity’s Value action compares actuation magnitudes when several controls drive one action. SpecialEffect discusses simultaneous device use. This example compares strongest active movement with two alternative policies. A second device pushes left while the first moves right, then releases. The latest policy uses a distinct activation, ignoring repeats.',
    experiment:'Keep Device B below Device A, then raise it above. Compare a change in direction with a reduction of speed. Check which input resumes after release.',
    fields:[['Device A',10,100,70,5,'%'],['Device B',10,100,45,5,'%'],['Interruption',200,1250,750,25,' ms']],
    rows:[
      ['strongest-device','Strongest active input','Selecting the largest magnitude gives a shared action one owner. A faint nudge on a second controller need not interrupt a strong movement.','Two similar noisy inputs can trade ownership frequently. This test favors the first control on a tie.','Raise Device B until its command replaces A.','Choose the strongest active input for a shared movement action. Preserve each device’s calibration and define a stable tie policy.','Sweep the second source below, at and above the first. Restore the first input after the second returns to neutral.'],
      ['new-device','Last active device','A new deliberate activation can take over even at lower strength. Letting go returns control to the still-held source.','Counting jitter or repeat messages as activation can steal control. Apply calibrated thresholds beforehand.','Try a weak second push during a strong first command.','Switch movement ownership on a new deliberate press or tilt. Keep all active states so release can restore a previous source.','Test a faint idle signal, a genuine switch, a repeated held event and disconnection of the currently active device.'],
      ['combined-device','Combine active controls','Summing signed values lets two controls cooperate or oppose one another. The result is limited to the legal axis range.','A small held input can slow an intentional command from another device. Combined magnitude is a design choice.','Equal opposite commands produce a neutral center band.','Sum calibrated input contributions and cap the result once. Preserve independent bindings and never duplicate an event.','Try opposite and matching contributions. Check exact cancellation, bounded total movement and correct release of either source.']
    ]
  },(m,A,B,hold)=>signal(['Device A','Device B','Move axis'],(i,d,mark,t)=>{
    const a=input(i,22,325)*A/100,b=-input(i,118,118+ticks(hold))*B/100;
    const c=m===0?Math.abs(b)>a?b:a:m===1?b||a:clamp(a+b,-1,1);
    if(i===118)mark('B joins',t);
    if(i===118+ticks(hold))mark('B leaves',t);
    return {a,b,c,state:'Command '+pct(c)};
  },{focus:1.12,signed:[0,1,2],summary:'A right · B left'}));

  lab({
    group:'Stick return',selector:'Reverse filter',
    question:'Why does letting go of a stick briefly turn the character backward?',
    heading:'Spring return can cross through center',refs:'jstudy xinput hysteresis',
    evidence:'Fasterholdt and colleagues measured stick blowback, a short overshoot as the hardware returns toward center. This synthetic trace contains a recoil followed later by an intentional turn. The two example filters compare rejecting small deflections everywhere and briefly suppressing a reversal after release. These are possible countermeasures, not validated universal settings.',
    experiment:'Increase recoil past 20%. Then lengthen it beyond the 100 ms suppression interval. Compare the false turn with the deliberate one that follows.',
    fields:[['Recoil peak',5,50,24,1,'%'],['Recoil length',25,300,75,25,' ms']],
    rows:[
      ['stick-blowback','Stick blowback','Releasing a sprung stick can briefly push the reading past neutral. A controller that accepts every sign change turns that rebound into reverse travel.','The same trace might be intentional. This simulated return cannot diagnose the player’s hardware.','Compare the small negative pulse after release with the longer deliberate reversal.','Record raw and interpreted stick input during a fast release. Preserve the existing mapping and expose any opposite command.','Repeat hands-off returns and deliberate reversals across several devices. Measure the amplitude and duration of opposite pulses.'],
      ['rebound-threshold','Magnitude rejection','Ignoring small inputs rejects low-amplitude rebounds for as long as they remain inside the threshold.','A stronger rebound still gets through. Raising the threshold also discards deliberate small pushes.','Lower Recoil peak to 15% and confirm the weak reverse pulse disappears.','Test a calibrated center threshold against measured return overshoot. Preserve deliberate movement outside that threshold.','Compare weak sustained movement and brief strong reversals. Verify that only signals inside the chosen magnitude are suppressed.'],
      ['reversal-guard','Brief reversal guard','Ignoring an opposite command for a short time after release can suppress even a large, fast rebound.','A real rapid reversal is delayed too. This demonstration uses a known release time, which must be inferred carefully on actual hardware.','Lengthen the pulse until part of it survives past the guard interval.','Test a short sign-change guard after a detected release. Keep a way to disable it and preserve the original signal for calibration.','Try immediate and delayed intentional reversals beside real rebound traces. Measure the added delay and shorten or remove the guard if it masks intended turns.']
    ]
  },(m,peak,period)=>signal(['Raw axis','Accepted','Move axis'],(i,d,mark,t)=>{
    if(i===120)mark('Release',t);
    if(i===244)mark('Turn',t);
    const phase=clamp((i-120)/ticks(period));
    const a=i<120?clamp((120-i)/10)*.9:i>=244?-.65:-peak/100*Math.sin(Math.PI*phase);
    const b=+(m===0||m===1&&Math.abs(a)>.2||m===2&&(i<120||i>=132));
    return {a,b,c:b?a:0,state:i<120?'Hold right':i>=244?'Turn left':phase<1?'Return spring':'Rest'};
  },{signed:[0,2],focus:1+period/2000,summary:'Recoil '+period+' ms'}));

  lab({
    group:'Changing controls',selector:'Context transition',
    question:'How do I stop a held movement key activating the wrong action when I enter a vehicle?',
    heading:'Bindings have an owner and a lifetime',refs:'enhanced bind access',
    evidence:'Epic’s input mapping contexts let a character change from walking to driving without sharing every action. Here the same key drives a walk command on foot and throttle in a vehicle. The three experiments compare leaving both bindings active, switching the held state immediately and waiting for a fresh press. The indicator shows how many actions run.',
    experiment:'Move the context change into the first button hold. Compare two actions, an instant handoff and a release requirement. Then put the switch between presses.',
    fields:[['Switch at',300,1700,825,25,' ms'],['First release',500,1550,1300,25,' ms']],
    rows:[
      ['binding-overlap','Overlapping bindings','Leaving the old movement binding active when the new one appears can trigger two actions from one held button. That can be intentional for a combined action.','Accidentally retaining a previous context can move the character and vehicle together.','The lower lane reaches two active actions after entry.','Trace every action driven by the same movement input during a mode change. Preserve intentional combined actions and remove unintended duplicates.','Enter and exit while holding a key. Verify which actions are active and whether the old mapping survives longer than intended.'],
      ['context-priority','Exclusive input contexts','Giving the active travel mode exclusive ownership lets movement transfer directly from walking to driving even during a hold.','A held input can accelerate the vehicle before the player expects it. A fresh press may be safer for one-shot actions.','The held key remains active across entry but only one action runs at a time.','Scope movement actions to the active travel mode. Preserve common controls and transfer continuous input only where intended.','Check entry, exit and rapid context changes. Confirm the inactive mode cannot respond and common controls remain available.'],
      ['context-rearm','Require a fresh press','Ignoring a key already held on entry prevents it from activating a different move until released and pressed again.','A player expecting seamless steering may mistake the temporary lockout for a broken input. Show why the action is waiting.','The input lane stays high while the action lane drops to zero until the next press.','Require release before a held key can trigger a new context-specific action. Preserve unrelated inputs and provide a clear ready state.','Switch during a press and while idle. Confirm only held keys are gated, release rearms them and the next press works once.']
    ]
  },(m,ms,release)=>signal(['Key','Driving','Actions'],(i,d,mark,t)=>{
    const a=input(i,20,ticks(release))||input(i,237,326),b=+(i>=ticks(ms));
    const c=!a?0:!b?1:m===0?2:m===1?1:i>=237?1:0;
    if(i===ticks(ms))mark('Enter',t);
    if(i===237)mark('New press',t);
    return {a,b,c,state:c===2?'Walk + drive':!c?a?'Release required':'Ready':b?'Drive':'Walk'};
  },{maxima:[1,1,2],focus:ms/1000+.1,summary:'Context '+ms+' ms'}));
})();
