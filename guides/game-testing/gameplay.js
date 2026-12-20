// Frame, lifecycle and resource assertions using repeatable micro-scenes.
(() => {
  'use strict';
  const {lab,range,sum,mean,fmt,pct,ratio,note,check,report,strips,paired}=window.qaSuite;
  const functional=['Epic · Functional testing','https://dev.epicgames.com/documentation/en-us/unreal-engine/functional-testing-in-unreal-engine'];
  const effects=['Epic · Costs, cancellation and cooldowns','https://dev.epicgames.com/documentation/unreal-engine/using-gameplay-abilities-in-unreal-engine'];
  const economy=['Unity · Economy resources and exchanges','https://docs.unity.com/en-us/economy/item-types'];

  lab({
    id:'frequency',group:'Frame-rate independence',question:'Does the same walk cover the same distance at 30 and 120 frames per second?',
    links:[['Unity · Simulation step sizes','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics.Simulate.html'],
      ['Gaffer on Games · Fixed simulation accumulator','https://gafferongames.com/post/fix_your_timestep/']],
    heading:'Replay one second of input with different frame deliveries',
    evidence:'The target is 60 units in one second. A hitch delays a group of renders at the halfway point without changing total elapsed time. The three builds advance by one unit per presented frame, by exact elapsed time, or by fixed 60 Hz simulation ticks with a cap of four ticks per presented frame. The last build deliberately discards excess work. Other fixed-step implementations may queue the debt for later.',
    experiment:'Set 30 Hz without a hitch, then 120 Hz. Compare all three builds. Return to 60 Hz and skip ten presentations. The fixed build needs eleven ticks at once and drops seven.',
    controls:['Render rate/30 120 30/ Hz','Skipped frames/0 12'],defaults:[60,10],
    rows:[
      ['per-frame-motion','Frame-count dependency test','A character moved a fixed distance per picture covers more ground when the renderer presents more frames. Matching elapsed time exposes this dependency.','Game actions deliberately tied to a simulation tick should be compared with the simulation clock, separately from display refresh.','At 120 Hz with no skipped frames, count the extra displacement.','Replay the same one-second walk under different render schedules. Preserve the movement intent, physical scale and simulation settings.','Compare endpoint and intermediate positions at matching times. Report any distance proportional to presentation count.'],
      ['elapsed-motion','Elapsed-time motion test','Scaling a constant velocity by each actual interval gives the same traveled distance after the same wall time, even if a frame arrives late.','The same result need not hold for collisions or accelerating bodies integrated in large steps.','The two bars agree at every sampled frame for constant velocity.','Test a constant-speed segment with both even and uneven frame intervals. Keep the sum of all intervals fixed.','Verify the time-integrated distance matches the reference. Separately test contacts and acceleration under the same hitch.'],
      ['catchup-budget','Catch-up budget test','Recording the number of skipped simulation updates reveals a catch-up limit that protects frame time by sacrificing simulated progress.','Other engines can retain debt and recover on later frames. Test the actual policy before interpreting the final position.','Increase Skipped frames above three at 60 Hz. Compare lost ticks with the final distance gap.','Inject a controlled stall and log scheduled, executed, deferred and discarded simulation steps. Preserve the configured catch-up cap.','Compare the first post-stall update and eventual state with a reference replay. Confirm lost or deferred time matches the declared policy.']
    ],
    model(m,hz,skip){
      const samples=range(hz).map(i=>i+1).filter(t=>t<=hz/2||t>hz/2+skip);
      let prev=0,x=0,lost=0;
      const trace=samples.map(t=>{
        const scheduled=Math.floor(t*60/hz)-Math.floor(prev*60/hz);
        const executed=Math.min(4,scheduled);
        x+=[1,60*(t-prev)/hz,executed][m];
        if(m===2)lost+=scheduled-executed;
        prev=t;
        return [t*60/hz,x];
      });
      const plot=range(8).map(i=>trace[Math.ceil((i+1)*trace.length/8)-1]);
      return report(fmt(x)===60?'Endpoint matches':'Distance mismatch',fmt(x)+' units',
        [note('Presentations','In one second',samples.length),note('Discarded ticks','Fixed mode only',m===2?lost:'N/A'),
          check('Distance',60,fmt(x))],
        paired('Eight presented samples. Both bars use the same elapsed time per pair.',['Expected','Observed'],plot.map(a=>a[0]),plot.map(a=>a[1])));
    }
  });

  lab({
    id:'contact',group:'Overlap event contracts',question:'Why does walking through one checkpoint activate it twice?',
    links:[['Unity · Trigger entry','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerEnter.html'],
      ['Unity · Continued trigger overlap','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerStay.html'],
      ['Unity · Trigger exit','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html']],
    heading:'A collider contact is smaller than a player visit',
    evidence:'A character has one or two colliders moving through a checkpoint. With two colliders, the second arrives one tick later and leaves one tick later. Lantern Run promises one activation per continuous visit and an active marker until the last collider leaves. We calculate callback candidates from sampled contact sets. The fixture follows our gameplay contract and omits the engine’s physics setup.',
    experiment:'Use two colliders on Per collider. Compare the number of raw entries and player activations. Try Clear on first exit and inspect the tick where one collider still touches the checkpoint.',
    controls:['Handler/Per collider,Every tick,Clear on first exit,Track actor','Colliders/1 2','Duration/2 7/ ticks'],defaults:[0,2,4],starting:{1:[1,2,4],2:[2,2,4]},
    rows:[
      ['trigger-dedup','Actor-level entry test','Two colliders can generate separate entries during one uninterrupted player visit. Counting at the actor level catches duplicated rewards.','Separate players can legitimately overlap at once. A global already-triggered flag would suppress the second player.','Compare the two entry marks with the single expected activation.','Move a test actor with multiple colliders through the same checkpoint. Keep the collision geometry and actor identity stable.','Assert one activation per continuous visit, then verify a second actor and a genuine re-entry each receive their own activation.'],
      ['stay-side-effect','Continuous overlap test','Holding a character inside the volume reveals side effects that apply on every update after entry.','Continuous damage or healing may intentionally apply at a defined interval. Check the actual cadence contract.','Choose Every tick and increase Duration. Count additional grants.','Keep a character in the trigger for controlled durations. Preserve entry and exit paths while testing repeated overlap updates.','Verify one-shot rewards remain single and any continuous effect follows its declared tick schedule.'],
      ['trigger-exit','Final contact exit test','A checkpoint is still occupied when one collider exits but another remains. Testing the exact clearing tick reveals a premature release.','A deactivated or removed object can require explicit cleanup beyond ordinary exit events.','On Clear on first exit, look for a blank marker while the contact count remains one.','Separate collider departures by one simulation tick. Keep a single actor identity and check active membership after each callback.','Verify the marker clears once when the last contact leaves. Add a separate case for destroyed or disabled actors.']
    ],
    model(m,mode,count,duration){
      let active=false,awards=0,visits=0;
      const states=range(duration+3).map(t=>{
        const contacts=range(count).filter(i=>t>=i+1&&t<i+1+duration).length;
        const enter=t>=1&&t<=count;
        const exit=t>duration&&t<=duration+count;
        const was=active;
        if(contacts&&t===1)visits++;
        if(mode===2){if(enter)active=true;if(exit)active=false}
        else active=!!contacts;
        const gain=mode===0?enter:mode===1?!!contacts:!was&&active;
        if(gain)awards++;
        return {contacts,active,gain,enter};
      });
      const extra=states.filter(t=>t.gain&&!t.enter).length;
      const wrong=states.filter(t=>t.active!==!!t.contacts).length;
      const selected=[check('Visit grants',1,awards),check('Stay grants',0,extra),check('Wrong marker ticks',0,wrong)][m];
      return report(selected[3]?'Selected visit rule passed':'Visit contract broken',awards+(awards===1?' grant':' grants'),
        [note('Raw entries','By collider',states.filter(t=>t.enter).length),note('Actor visits','Continuous',visits),selected],
        strips('Each column is a tick. The marker should be on while any collider touches.',
          ['Contacts',states.map(t=>t.contacts)],['Grant',states.map((t,i)=>!t.gain?'—':['+1',i===1?'ok':'fail'])],
          ['Marker',states.map(t=>[t.active?'On':'Off',t.active!==!!t.contacts?'fail':t.active?'pick':'off'])]));
    }
  });

  lab({
    id:'ability',group:'Ability activation rules',question:'Can interrupting a spell still consume mana or start its cooldown?',
    links:[effects,functional],
    heading:'Make the commitment point observable',
    evidence:'The first cast starts at tick zero with six mana. It should commit once at tick two, spending three mana and starting a four-tick cooldown. Canceling before two should spend nothing. An immediate recast probe is attempted at the chosen later tick using the state left behind by the first action. This timing and refund policy belongs to the sample game. Other games deliberately charge at input.',
    experiment:'Cancel at tick one with Charge early. The spell never fires. Check the remaining mana and the recast. Then allow a completed cast and compare recasting on ticks five, six and seven with Late release.',
    controls:['Build/Working,Commit twice,Late release,Charge early','First cast/Complete,Cancel at 1','Recast tick/3 8'],defaults:[1,0,6],starting:{1:[3,1,6],2:[2,0,6]},
    rows:[
      ['ability-commit','Activation cost test','Counting resource changes around the commit point catches a spell that charges twice or charges before its outcome becomes binding.','Some games reserve costs earlier and refund them later. Assert the designed transaction boundary.','Each completed cast should spend exactly three mana. Try Commit twice.','Record ability start, commit, effect and resource changes for successful and interrupted casts. Preserve cooldown and refund design.','Check one debit per committed effect and the intended balance after each interruption point.'],
      ['ability-cancel','Cancellation cleanup test','An interrupted ability can leave a hidden cooldown or reserved resource behind even if its visual effect stops.','A deliberate penalty on cancellation must be separated from an unintended leftover.','Check the cooldown start and the mana that remain after Cancel at 1.','Cancel before commitment and inspect resources, active state and cooldown. Keep documented cancellation penalties separate.','Verify the effect never fires, temporary state is released and a legal follow-up is still possible. Include a completed control cast.'],
      ['cooldown-edge','Cooldown boundary test','Probing one tick before, on and after the allowed recast detects a timer that reopens a frame too late.','Another restriction such as insufficient mana can block the same input. Inspect resources before blaming the timer.','Choose Complete and Late release. Try recasting on tick six.','Test the first legal recast tick against a recorded activation. Preserve available mana and isolate other restrictions.','Confirm the preceding tick is rejected, the exact boundary is accepted and a later independent probe also passes.']
    ],
    model(m,build,cancel,tick){
      const spent=build===3?3:cancel?0:build===1?6:3;
      const commit=build===3?0:cancel?null:2;
      const ready=commit==null?0:commit+4+Number(build===2);
      const actual=6-spent>=3&&tick>=ready;
      const checks=[check('Mana after cast',cancel?6:3,6-spent),
        cancel?check('Canceled cast cost','None',spent||ready?spent+' spent, tick '+ready:'None'):note('Cancellation','Control cast','Completed'),
        check('Recast allowed',!!cancel||tick>=6,actual)];
      return report(checks[m][3]==null?'No cancellation in control':checks[m][3]?'Cast contract met':'Ability mismatch','Recast at tick '+tick,
        [note('First effect','Count',cancel?0:1),note('Ready again','Cooldown ends',ready?'Tick '+ready:'No timer'),checks[m]],
        strips('The cast begins at zero. An uninterrupted spell commits on tick two.',
          ['Tick',range(9)],['Timer',range(9).map(i=>commit!=null&&i>=commit&&i<ready?['Wait','warn']:'—')],
          ['Cast',range(9).map(i=>i===tick?[actual?'Yes':'No',checks[2][3]?'ok':'fail']:i===1&&cancel?'Stop':i===2&&!cancel?'Fire':'—')]));
    }
  });

  lab({
    id:'ledger',group:'Economy regression rules',question:'Did the economy change create free coins even though every balance looks valid?',
    links:[economy,['Unity · Virtual purchases','https://docs.unity.com/en-us/Economy/add-virtual-purchase'],
      ['Hypothesis · Stateful tests','https://hypothesis.readthedocs.io/en/latest/stateful.html']],
    heading:'Account for each source and sink',
    evidence:'The player starts with 20 coins and spends five per gem. Selling a gem returns four. A normal buy and sell cycle removes one coin, so the sum of player funds and recorded sink should stay at 20. The example runs complete cycles with sufficient funds. It also checks for accidental arbitrage, meaning a repeatable gain without external input, and verifies that the bag returns to its starting contents.',
    experiment:'Choose a six-coin resale price. The ledger accurately records the source, yet the cycle still generates profit. Compare with a doubled payout whose extra credit is absent from the ledger.',
    controls:['Build/Working,High resale,Double payout,Keep sold gem','Cycles/1 8'],defaults:[2,5],starting:{1:[1,5],2:[3,5]},
    rows:[
      ['resource-ledger','Resource reconciliation','Reconciling the closing wallet with recorded credits and debits exposes an unexplained grant even when the displayed total stays nonnegative.','A fully documented exchange can still be economically undesirable. Test intended incentives separately.','Double payout increases the wallet without a matching recorded source.','Replay a controlled set of game transactions with a known starting wallet. Preserve every documented source, sink and transfer.','Recompute closing balances from the transaction ledger and flag unexplained differences at the first operation.'],
      ['exchange-cycle','Exchange cycle test','Running a buy and resale sequence back to its starting goods exposes an unintended repeatable profit in a closed rule set.','Some routes intentionally create income through time, risk or scarce inputs. Include those costs in the reference policy.','High resale adds a coin each cycle even though the accounting reconciles.','Check a small, isolated game exchange loop with no external rewards. Keep authored fees and item quantities fixed.','Compare opening and closing net resources over repeated cycles. Flag a gain only where the design requires a nonprofitable loop.'],
      ['inventory-conservation','Item conservation test','Counting items as well as coins reveals a sale that credits currency without removing the sold object.','Recipes, containers and stack splits can legitimately change item counts. Account for the expected transformations before checking totals.','Choose Keep sold gem and follow the growing bag count.','Record item quantities before and after each exchange. Preserve stacking rules, ownership and intended transformations.','Verify every sold unit leaves the bag exactly once and all legitimate replacement outputs appear. Check multiple cycles.']
    ],
    model(m,build,n){
      const resale=build===1?6:4;
      let wallet=20,book=20,gems=0;
      const steps=range(n).map(()=>{
        wallet-=5;book-=5;gems++;
        if(build!==3)gems--;
        wallet+=resale*(build===2?2:1);book+=resale;
        return {wallet,book,gems};
      });
      const selected=[check('Unexplained coins',0,wallet-book),check('Cycle profit','≤ 0',wallet-20,wallet<=20),check('Remaining gems',0,gems)][m];
      return report(selected[3]?'Selected balance rule met':'Inspect exchange',n+(n===1?' complete cycle':' complete cycles'),
        [note('Opening coins','Wallet',20),note('Sale price','Per gem',resale),selected],
        strips('Each column ends a complete purchase and resale cycle.',
          ['Ledger',steps.map(t=>t.book)],['Wallet',steps.map(t=>[t.wallet,t.wallet!==t.book?'fail':t.wallet>20?'warn':'ok'])],
          ['Gems',steps.map(t=>[t.gems,t.gems?'fail':'off'])]));
    }
  });

  lab({
    id:'axis',group:'Analog input traces',question:'Why does a trigger fire three times when I squeeze it once?',
    links:[['Android · Controller events and flat input ranges','https://developer.android.com/games/sdk/game-controller/controller-input'],
      ['Unity · Button press and release thresholds','https://docs.unity3d.com/Packages/com.unity.inputsystem@1.4/api/UnityEngine.InputSystem.InputSettings.html']],
    heading:'Separate rest noise, accidental repeats and limited travel',
    evidence:'The simulated trigger rests, rises through a noisy press, reaches the chosen peak and returns. Each column is one poll in percent of full travel. This game ignores the first 12% of the axis at rest, registers a press at 50%, releases below the selected level and expects 95% or more at full squeeze. The two thresholds are absolute percentages here. Unity expresses release as a fraction of its press point. Test the actual device calibration.',
    experiment:'At a release of 50%, follow the noisy samples near 48%. Lower release to 40% and count presses again. Next, raise Drift beyond the 12% rest band while keeping Peak fixed.',
    controls:['Drift/0 24 2/%','Release below/30 50 2/%','Peak/70 100 5/%'],defaults:[16,50,100],starting:{1:[4,50,100],2:[4,40,85]},
    rows:[
      ['idle-axis','Stick or trigger drift test','A controller may report small movements while untouched. Testing the processed action at rest catches a dead zone too small to suppress that input.','A wide dead zone can swallow intended fine movements. A trace from one controller cannot define a universal tolerance.','Read the first two and last samples. They should map to zero at rest.','Capture untouched center readings before and after a full sweep. Keep raw values, device configuration and processed actions.','Verify the idle action stays neutral and deliberate small movements still register on representative controllers.','joystick moves itself deadzone controller calibration'],
      ['trigger-chatter','Button hysteresis test','Holding the pressed state until the signal falls below a separate release level keeps noisy samples near the press point from registering extra squeezes.','An excessively low release level makes quick follow-up presses difficult. A single slow squeeze cannot validate rapid input.','Count the new press marks while Raw dips from 52 to 48 and climbs again.','Replay a noisy analog trigger sweep through the actual press and release logic. Preserve polling rate and action mapping.','Check one rising event during one squeeze, a clean release and a new event on a deliberate second squeeze. Test thresholds on both sides.','bouncing trigger button chatter double presses'],
      ['axis-travel','Full travel test','A trigger can register a button press yet never reach the value required for full throttle. Checking the maximum catches lost range.','The hardware, calibration and the game response curve can each limit the measured peak. Inspect them independently.','Set Peak to 85%. The press still registers but the maximum misses the target.','Drive the axis from rest to its physical stop. Preserve the active profile and record raw, normalized and gameplay values.','Check the required maximum is reachable, the response is monotonic on a clean sweep and full travel survives a reconnect.','incomplete squeeze maximum acceleration gamepad pedal']
    ],
    model(m,drift,release,peak){
      const samples=[drift,drift,30,45,52,48,53,47,peak,26,drift];
      const processed=samples.map(v=>v<=12?0:v);
      let held=false;
      const events=processed.map(v=>{
        const was=held;
        held=was?v>=release:v>=50;
        return held?(was?'Hold':'Down'):was?'Up':'—';
      });
      const presses=events.filter(t=>t==='Down').length;
      const residual=Math.max(processed[0],processed[1],processed.at(-1)),max=Math.max(...processed);
      const selected=[check('Idle residual',0,residual),check('Press events',1,presses),check('Full squeeze','≥ 95%',max+'%',max>=95)][m];
      return report(selected[3]?'Selected input rule met':'Input out of range','Release below '+release+'%',
        [note('Press level','Of full travel','50%'),note('Rest band','Through','12%'),selected],
        strips('Each column is one sample. Down marks a new press and Up marks release.',
          ['Raw %',samples],['After band',processed],['Button',events.map((v,i)=>[v,v==='Down'?i===4?'ok':'fail':v==='Up'?'warn':'off'])]));
    }
  });

  lab({
    id:'signal',group:'Rendered audio checks',question:'How can I catch clipping, clicks and dropouts in an exported game sound?',
    links:[['MDN · Decoded audio samples','https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer'],
      ['Audacity · Finding clipped sample runs','https://manual.audacityteam.org/man/find_clipping.html'],
      ['Audacity · Clicks and zero crossings','https://manual.audacityteam.org/man/select_menu_at_zero_crossings.html'],
      ['FFmpeg · Audio statistics','https://ffmpeg.org/ffmpeg-filters.html#astats-1'],
      ['FFmpeg · Silence detection','https://ffmpeg.org/ffmpeg-filters.html#silencedetect']],
    heading:'Inspect the same signal that feeds the loop',
    evidence:'This browser generates 512 mono samples of a 256 Hz tone at 8192 samples per second. It doubles gain, adds 0.15 DC offset, zeros 128 middle samples, or ends a quarter-cycle late, then clamps at ±1. The checks measure a run pinned to a rail, the absolute mean, a quiet run within ±0.001 and the jump between last and first samples. All limits are local teaching choices. The optional one-second preview repeats the clamped signal at reduced volume.',
    experiment:'Choose Overload and reduce Level from 75% to 40%. Next choose Silent gap and compare the longest quiet run with Clean. For Loop seam inspect both ends of the wave and listen for a repeated click.',
    controls:['Signal/Clean,Overload,DC shift,Silent gap,Loop seam','Level/30 90 5/%'],defaults:[1,75],starting:{1:[2,75],2:[3,75],3:[4,75]},
    rows:[
      ['clipping-test','Clipped sample run','A row of samples pinned at full scale can reveal flattened peaks after gain staging. Counting consecutive samples separates plateaus from isolated peaks.','A signal can distort earlier in its path and later be turned down. Sample values alone also miss peaks between samples.','Follow the flattened tops and bottoms when Overload pushes Level above 50%.','Render a repeatable scene to uncompressed audio. Keep mixer routing, overlapping events and gain settings fixed.','Flag consecutive samples at either full-scale rail, record channel and time, then inspect the upstream bus and review by ear.','audio overdrive hard limiting saturation'],
      ['dc-offset','DC offset check','A nonzero average across a centered periodic tone can expose an unwanted bias that reduces available headroom on one side.','A partial cycle or a deliberately asymmetric transient can have a nonzero short-term average. Use an appropriate window.','Select DC shift. The waveform midpoint sits above the zero line.','Measure the per-channel mean of a stable rendered reference tone across complete cycles. Preserve the mixer and export path.','Compare with the agreed offset tolerance, inject a known bias as a positive control and inspect both polarities for lost headroom.','sound bias nonzero mean'],
      ['silence-run','Audio dropout test','Counting consecutive near-zero samples finds gaps that a whole-file loudness measurement can conceal.','A planned pause can look exactly like a dropout. Restrict assertions to intervals where the cue should remain audible.','Silent gap produces a long flat section. Isolated zero crossings should pass.','Capture a continuous known cue under repeatable load. Preserve the expected audible interval, sample rate and routing.','Find quiet runs longer than the agreed duration in each channel. Check a deliberate mute and a clean reference against the same rule.','sound cuts out discontinuity'],
      ['loop-seam','Loop boundary test','Comparing the last sample with the first finds a sudden jump that repeats each time a short clip wraps.','A matching amplitude can hide a slope change. Natural steps also depend on frequency and sample rate. Review each channel and audition repeated loops.','The seam build ends near a peak and jumps down to zero at the next start.','Decode the final shipped loop and inspect its actual wrap points. Keep loop metadata, sample rate and codec delay handling.','Compare the boundary step and nearby slopes with ordinary sample changes. Listen across repeated wraps and check for added silence.','popping audio click loop point']
    ],
    model(m,signal,level){
      const hz=8192,cycles=signal===4?16.25:16;
      const samples=range(512).map(i=>{
        const raw=Math.sin(2*Math.PI*cycles*i/512)*level/100*(signal===1?2:1)+(signal===2 ? .15 : 0);
        return signal===3&&i>=192&&i<320?0:Math.min(1,Math.max(-1,raw));
      });
      function longest(test){
        let run=0,best=0;
        for(const v of samples){run=test(v)?run+1:0;best=Math.max(run,best)}
        return best;
      }
      const rail=longest(v=>Math.abs(v)===1);
      const bias=Math.abs(mean(samples)),quiet=longest(v=>Math.abs(v)<=.001),jump=Math.abs(samples.at(-1)-samples[0]);
      const selected=[check('Longest rail run','< 3 samples',rail,rail<3),check('Mean magnitude','≤ 0.02',fmt(bias,4),bias<=.02),
        check('Longest quiet run','< 64 samples',quiet,quiet<64),check('Boundary step','≤ 0.2',fmt(jump,4),jump<=.2)][m];
      const peak=Math.max(...samples.map(Math.abs));
      return report(selected[3]?'Selected signal rule met':'Inspect waveform',fmt(1000*samples.length/hz)+' ms loop',
        [note('Signal peak','Full scale = 1',fmt(peak,3)),note('Sample count','Mono at 8192 Hz',samples.length),selected],
        {panel:{type:'wave',caption:'One loop from left to right. The dark line is zero. The rails are ±1.',samples,hz}});
    }
  });
})();
