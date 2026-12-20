// Measured quantities in these trials come from the stated synthetic fixture.
// No timing, hardware measurements or analytics leave the page.
(() => {
  'use strict';
  const {lab,range,sum,mean,fmt,pct,ratio,note,check,report,strips,paired}=window.qaSuite;
  const ms=n=>fmt(n,2)+' ms';
  const unit=['Google Benchmark · Repetitions and random interleaving','https://google.github.io/benchmark/user_guide.html'];
  const binomial=['NIST · Binomial distribution','https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm'];
  const threshold=['Grafana k6 · Thresholds','https://grafana.com/docs/k6/latest/using-k6/thresholds/'];
  lab({
    id:'launch',group:'Startup benchmarks',question:'Does the loading screen appear quickly while the game stays unplayable?',
    links:[['Android · Launch states and initial versus full display','https://developer.android.com/topic/performance/vitals/launch-time'],
      ['Android · Macrobenchmark startup modes','https://developer.android.com/codelabs/android-macrobenchmark-inspect']],
    heading:'The first frame can arrive well before control',
    evidence:'Android distinguishes cold, warm and hot starts. Here a cold start creates a process and builds the view. A warm path reuses the process and rebuilds the view. A hot path resumes a retained view. Each then checks the session and waits for simulated character readiness. These times are invented, including a 1000 ms target for first control. An actual benchmark must define the screen and input that count as ready.',
    experiment:'At 500 ms of player setup, compare the first rendered frame with the first accepted move for each path. Increase session sync alone and check whether the loading screen timing changes.',
    controls:['Session sync/0 600 50/ ms','Player setup/50 900 50/ ms'],defaults:[150,500],
    rows:[
      ['cold-start','Cold launch test','Launching without an existing process includes initialization that disappears if the launcher is already warm.','Clearing all save data between runs can add a first-time flow unrelated to normal cold starts.','The first frame requires process creation and a new view. Add the wait until movement.','Measure a fresh process launch into a fixed game checkpoint. Preserve player data and distinguish first render from the first accepted move.','Confirm process state before each repetition. Record both timings and verify the character can really move at readiness.'],
      ['warm-start','Warm launch test','Reusing a live process while rebuilding the activity isolates work such as view creation and restoring the current game.','The OS may evict the process and accidentally turn this trial into a cold start.','Compare process work with the cold trial while keeping session work fixed.','Benchmark activity recreation with the game process retained. Keep the same checkpoint and network fixture.','Verify the intended process survived, the view was rebuilt and the player regained control in the correct scene.'],
      ['hot-start','Hot resume test','Returning to a retained view removes most initialization work. A separate input check still detects a stalled reconnect.','The retained scene can hide missing startup work or stale session state.','A visible frame can appear quickly while session sync delays the first accepted move.','Time a return to a retained activity. Preserve the active quest, profile and input mapping.','Check both first presentation and first accepted movement. Repeat after process loss as a separate cold case.']
    ],
    model(m,sync,spawn){
      const process=[340,0,0][m],view=[180,180,40][m],first=process+view,ready=first+sync+spawn;
      const stages=[process,view,sync,spawn];
      return report(ready>1000?'First control missed target':'First control within target',ms(ready)+' to control',
        [note('First draw','Elapsed',ms(first)),note('Still waiting','After first frame',ms(sync+spawn)),
          check('First move','≤ 1000 ms',ms(ready),ready<=1000)],
        strips('Four sequential phases. The first draw comes after the second phase.',
          ['Phase',['Process','View','Sync','Player']],['Cost in ms',stages.map((n,i)=>[n,i<2?'pick':'ok'])],
          ['Elapsed',stages.map((_,i)=>sum(stages.slice(0,i+1)))]));
    }
  });

  lab({
    id:'drift',group:'Benchmark run order',question:'Is the patch slower or was the machine already getting hotter?',
    links:[unit,
      ['NIST · Analysis of paired observations','https://www.itl.nist.gov/div898/handbook/prc/section3/prc311.htm'],
      ['Research Methods in Psychology · Counterbalancing','https://pressbooks.bccampus.ca/rmethodspsych/chapter/experimental-design/']],
    heading:'Replay the same scenes in different build orders',
    evidence:'Four scene costs are 12, 16, 24 and 17 milliseconds. Candidate B adds the selected true change to each. Every later observation also gains a constant drift. The estimates use the mean of four within-scene B minus A differences. The order can confound this effect. Balancing first position cancels this specific linear trend. Real drift need not be linear. Random interleaving and repeated blocks help diagnose it.',
    experiment:'Set the true change to zero and add one millisecond per run. Compare grouped, alternating and balanced orders. Only the balanced fixture cancels this drift exactly.',
    controls:['True change/-3 4/ ms','Drift per run/0 3 0.5/ ms'],defaults:[0,1],
    rows:[
      ['batch-benchmark','Grouped benchmark bias','Running the baseline first and the patch last assigns all later machine drift to the patch.','A difference between batches can reflect time or temperature instead of the edit.','Each candidate sample occurs four runs after its baseline.','Replay the same scenes on both builds. Record order, environment and run timestamps before judging a regression.','Compare the batch difference with a reversed or interleaved run. Flag changes that track run order.'],
      ['paired-benchmark','Interleaved pairs','Putting each build next to its counterpart reduces the time gap within each comparison. Matching scene content also removes differences in workload.','If the candidate always runs second it still inherits the next step of drift.','Change the drift while keeping the true change at zero.','Interleave baseline and candidate on identical scene traces. Keep paired input, seed and measurement boundaries together.','Report per-trace differences and the average. Test both run orders to check for residual bias.'],
      ['balanced-benchmark','Balanced run order','Giving both builds the same number of first positions balances a uniform time trend across the paired trials.','Repeated cache effects or nonlinear drift can survive this design. Four pairs cannot establish a stable distribution.','The B and A bars trade which one is measured later. Compare the estimate with the known value.','Balance baseline-first and candidate-first blocks over paired workloads. Preserve the device, route and capture markers.','Check the design on an unchanged build and a known slowdown. Inspect the distribution and report run-order sensitivity.']
    ],
    model(m,delta,drift){
      const scenes=[12,16,24,17];
      const order=['AAAABBBB','ABABABAB','ABBAABBA'][m];
      const a=[],b=[];
      for(const [i,t] of Array.from(order).entries()){
        const group=t==='A'?a:b;
        group.push(scenes[group.length]+(t==='B'?delta:0)+i*drift);
      }
      const estimate=mean(b.map((n,i)=>n-a[i]));
      return report('Measured change '+ms(estimate),'Bias '+ms(estimate-delta),
        [note('Run order','Earliest first',order),note('Known cost','B minus A',ms(delta)),check('Measured effect',ms(delta),ms(estimate))],
        paired('Four identical scene pairs. Bars show observed cost in milliseconds.',['A · baseline','B · candidate'],a,b));
    }
  });

  lab({
    id:'location',group:'Summarizing noisy runs',question:'Can one bad run dominate my performance comparison?',
    links:[unit,['NIST · Measures of location','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm']],
    heading:'Keep the slow run in the evidence',
    evidence:'Ten fixed scene measurements receive extra delay on the last one to four runs. The mean includes every observation. The median averages the two middle sorted values. A symmetric 10% trim removes exactly one lowest and one highest value in this example. Robust summaries answer a typical-cost question. Keep untrimmed data and assess real player hitches separately.',
    experiment:'Increase a single delay to 50 ms. Compare the three estimates. Now slow three runs. Trimming one high observation no longer removes the whole slow group.',
    controls:['Delay/0 80 5/ ms','Slowed runs/1 4'],defaults:[50,1],
    rows:[
      ['sample-mean','Arithmetic mean','Equal weighting makes the mean respond to the total time added by every delayed run.','A single extreme interruption can dominate the estimate of typical cost.','Raise Delay and watch the horizontal line move.','Report total elapsed time divided by measured repetitions. Preserve the full sample and flag external interruptions explicitly.','Recompute the mean from raw durations, then compare with a median and the slowest observed run.'],
      ['sample-median','Sample median','The midpoint of the ordered results depends on ranks. A single high value usually changes it far less than the mean.','A stable midpoint can coexist with severe slowdowns affecting a minority of players.','Keep Slowed runs at one while increasing the longest delay.','Report the median for repeated identical scene trials. Keep the raw trace and state how the two middle values are combined.','Recalculate the ordered midpoint. Check worst cases and a separately chosen tail criterion before accepting the build.'],
      ['trimmed-mean','Trimmed mean','A declared symmetric trim limits how far a few extreme observations can pull the average.','Trimming can remove genuine stalls. Choosing the trim after seeing results can bias the decision.','Compare the trimmed line with the full mean when three trials are slow.','Predeclare a symmetric trim for repeated benchmark runs. Preserve both the raw series and the untrimmed estimate.','Report the dropped ranks and sensitivity to the trim fraction. Test player-facing stalls separately.']
    ],
    model(m,delay,n){
      const plot=[18,19,21,20,20,19,22,18,21,19].map((v,i)=>v+(i>=10-n?delay:0));
      const sorted=plot.slice().sort((a,b)=>a-b);
      const value=[mean(plot),mean(sorted.slice(4,6)),mean(sorted.slice(1,9))][m];
      return report(['Arithmetic mean','Ordered midpoint','Trimmed mean'][m],ms(value),
        [note('All runs','Sum',ms(sum(plot))),note('Selected estimate',['10 samples','Middle pair','8 retained'][m],ms(value)),
          note('Maximum','Never hidden',ms(sorted.at(-1)))],
        {plot,limit:value,bad:plot.map((_,i)=>i>=10-n),caption:'Ten runs in ms. Red marks delayed trials. The line is the estimate.'});
    }
  });

  lab({
    id:'loadsource',group:'Load-generator validity',question:'Why does simulated traffic drop just when the game server slows down?',
    links:[['Grafana k6 · Open and closed workloads','https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/'],
      ['Grafana k6 · Dropped iterations','https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/dropped-iterations/']],
    heading:'Check how many requests actually started',
    evidence:'For twelve one-second periods, a normal request occupies its worker for one second. Requests starting in periods four through seven take longer. In a closed workload each of the selected players waits for completion. In an open workload that many new requests arrive every second. The capped open generator has six workers and drops starts it cannot issue. A missing request in that case never reached the service.',
    experiment:'With four players and a three-second service time, compare the dip in starts with the open generator. Check whether a cap of six workers creates dropped iterations despite the same intended schedule.',
    controls:['Initial rate/1 6/ per second','Slow service/1 5/ s'],defaults:[4,3],
    rows:[
      ['closed-workload','Closed workload','A fixed population waits for each response before acting again. When a server stalls, fewer follow-up actions become possible.','If independent logins keep arriving in reality, the slowdown can silently reduce the test load and conceal queueing.','Look at issued starts immediately after a slow period begins.','Model a fixed population of players who wait for each result. Keep the action script and report actual starts and completions.','Inject a service slowdown. Verify concurrency stays bounded and document the resulting fall in offered load.'],
      ['open-workload','Open workload','Scheduling arrivals independently of completion keeps new login pressure on a slow server. More simultaneous work can then accumulate.','Maintaining the rate needs enough generators. An open workload can overstate load for strictly sequential player actions.','Watch concurrent work rise while issued starts remain steady.','Schedule independent game login arrivals at a specified rate in an isolated performance environment. Keep the recorded flow fixed.','Verify the achieved arrival count and peak in-flight work during a controlled slowdown. Record any load-generator limits.'],
      ['dropped-iterations','Dropped iterations','When all available workers are busy, a scheduled action can disappear before reaching the game. Counting those omissions checks whether the trial delivered its promised workload.','A missing start is distinct from a request the service received and failed. Investigate both metrics.','Look for orange gaps between scheduled and issued starts.','Track scheduled, issued and dropped iterations in the controlled load fixture. Preserve the intended arrival schedule.','Demonstrate the cap with a deliberate worker shortage. Verify issued plus dropped equals scheduled and repeat after providing sufficient workers.']
    ],
    model(m,n,slow){
      let occupied=[];
      const inFlight=[],starts=[],drops=[];
      for(const i of range(12)){
        occupied=occupied.filter(stop=>stop>i);
        const available=m===0?n-occupied.length:m===1?n:6-occupied.length;
        const count=Math.min(n,available);
        starts.push(count);
        drops.push(m===2?n-count:0);
        occupied.push(...range(count).map(()=>i+(i>=3&&i<=6?slow:1)));
        inFlight.push(occupied.length);
      }
      const b=m===2?range(12).map(()=>n):inFlight;
      return report(m===0?'Starts wait on the prior response':m===1?'Independent arrivals':'Six workers available',sum(starts)+' starts',
        [note('Demand',m===0?'Players':'Scheduled',m===0?n:n*12),note('Peak busy','Workers',Math.max(...inFlight)),
          m===2?check('Dropped starts',0,sum(drops)):note('Issued','Requests',sum(starts))],
        paired('One second per pair. Periods 4–7 start slow requests.',['Issued',m===2?'Scheduled':'In flight'],starts,b));
    }
  });

  lab({
    id:'criteria',group:'Release thresholds',question:'Can matchmaking pass overall while one region is unusable?',
    links:[threshold,['Grafana k6 · Open and closed workloads','https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/']],
    heading:'Calculate the gate on the affected traffic',
    evidence:'A scripted test sends 100 requests, ten to a smaller region. Most take 90 ms. Normal replies in the smaller region take 160 ms, with a chosen count slowed to 400 ms. Some large-region requests return a quick error. Duration includes those errors. The 95th percentile uses nearest rank. The example thresholds are 200 ms and at most one error per hundred. A per-region sample of ten is intentionally small.',
    experiment:'Four slow joins and three fast errors yield an acceptable overall p95. Compare the smaller region, the error count and the combined gate. Increase slow joins to six.',
    controls:['Slow joins/0 10','Fast errors/0 8'],defaults:[4,3],
    rows:[
      ['latency-threshold','Latency threshold','A declared latency threshold turns a duration distribution into a repeatable pass or fail decision.','Fast errors can look like good performance. A global percentile can miss a small harmed group.','Move from five slow replies to six and watch the nearest-rank p95.','Define the join latency percentile and limit before running the build. Preserve the same request mix across comparisons.','Recompute the percentile from the trace, report the count beyond the threshold and inspect failed responses separately.'],
      ['error-threshold','Error threshold','Counting unsuccessful joins checks correctness even when the error payload arrives quickly.','A successful but unusably slow response does not trigger an error-only gate.','Raise Fast errors from one to two while latency remains unchanged.','Attach a failure-rate threshold to the fixed join workload. Keep transport errors and application rejections identifiable.','Inject quick failures and slow successes. Verify the failure gate responds only to classified failures.'],
      ['segment-threshold','Segmented threshold','Checking a small region on its own prevents the larger region from outvoting its slow requests.','Thin slices give unstable tail estimates. Collect enough observations before a production decision.','Compare overall and small-region p95 on four slow joins.','Tag joins by region and check each supported region separately alongside the overall measure. Preserve the same arrival plan.','Inject a single-region slowdown and verify the affected slice is named. Report sample size and the global result together.'],
      ['compound-threshold','Combined performance gate','Requiring latency, success and regional checks to pass together prevents one healthy metric from hiding another failure.','Missing samples need an explicit policy. A green result can still omit unmeasured regions.','Clear both faults, then reintroduce each separately.','Require declared latency, error and segment limits simultaneously. Keep missing or insufficient samples distinct from a pass.','Replay clean traffic, quick errors and a local slowdown. Confirm each breach blocks the gate with the relevant measurements.']
    ],
    model(m,delayed,failed){
      const big=range(90).map(()=>90),small=range(10).map(i=>i<delayed?400:160);
      const p95=values=>values.slice().sort((a,b)=>a-b)[Math.ceil(.95*values.length)-1];
      const all=p95(big.concat(small)),local=p95(small);
      const rows=[check('Global p95','≤ 200 ms',ms(all),all<=200),check('Errors','≤ 1%',failed+'%',failed<=1),
        check('Small region p95','≤ 200 ms',ms(local),local<=200)];
      const verdict=rows.every((r,i)=>m!==3&&m!==i||r[3]);
      return report(verdict?'Selected gate passed':'Selected gate failed',m===3?'All three criteria':rows[m][0],
        rows.map((r,i)=>m===3||m===i?r:note(r[0],'Observed',r[2])),
        {plot:big.concat(small),bad:range(100).map(i=>i<failed||i>=90&&i<90+delayed),limit:200,
          caption:'Duration in ms. Red means an error or slow reply. Last ten are regional.'});
    }
  });

  lab({
    id:'canary',group:'Staged release checks',question:'Why does a broken test build barely move the global failure rate?',
    links:[['Google SRE · Canarying releases','https://sre.google/workbook/canarying-releases/'],threshold],
    heading:'Compare the candidate directly with its control',
    evidence:'In this deterministic illustration 10,000 sessions are split between the existing service and a limited canary version. Both receive the same background error rate. The candidate adds the selected number of percentage points. The resulting integer counts are arithmetic examples. A real release needs enough comparable traffic, confidence checks and a tested way to stop the rollout.',
    experiment:'Set the share to 5%, background to 1% and extra errors to four points. Only 20 extra sessions fail. The global error rate is 1.2% while the candidate rate is 5%. Compare with a larger simulated cohort.',
    controls:['Canary/1 50/%','Background/0 4/%','Extra errors/0 10/ points'],defaults:[5,1,4],
    rows:[
      ['global-rollout','Fleet-wide release check','A weighted total reports the overall fraction of failed sessions as a rollout expands.','A small group with a serious problem can barely affect a global average.','Increase the canary share while holding its error rate fixed.','Measure the global session failure rate as a separate availability check. Keep candidate and control labels available.','Recompute the aggregate from raw counts and test a small affected cohort against the global limit.'],
      ['canary-comparison','Canary comparison','Subtracting the simultaneous control error rate from the candidate rate separates an added regression from a shared background shift.','Different hardware or regions can bias a comparison. A small cohort can also swing through sampling noise.','Raise Background. The selected candidate penalty stays constant.','Compare a candidate and a concurrent control on comparable traffic. Keep build and exposure assignments stable.','Test an equal-rate control and a known regression. Report per-cohort rates, denominators, uncertainty and the halt condition.'],
      ['exposure-budget','Rollout exposure check','Multiplying the extra failure rate by the number exposed estimates how many additional sessions the canary costs.','The estimate depends on a valid counterfactual. A forecast cannot identify exactly which sessions were affected.','At five percent exposure, one extra point adds five excess failures.','Set an explicit exposure limit for the staged update rehearsal. Preserve a matched baseline and count candidate sessions.','Compare projected excess failures at each stage. Verify the simulated stop rule before changing real traffic.']
    ],
    model(m,share,base,extra){
      const size=share*100,old=10000-size,ctrl=old*base/100,broken=size*(base+extra)/100;
      const global=(ctrl+broken)/100;
      const penalty=broken*100/size-ctrl*100/old;
      const excess=broken-base*size/100;
      const chosen=[check('Global','≤ 2%',fmt(global,2)+'%',global<=2),check('Extra points','≤ 1',fmt(penalty),penalty<=1),
        check('Excess failures','≤ 25',excess,excess<=25)][m];
      return report(chosen[3]?'Within example limit':'Stop in this rehearsal',size+' canary sessions',
        [note('All sessions','Failures',ratio(ctrl+broken,10000)),note('Control / canary','Error rate',base+'% / '+(base+extra)+'%'),chosen],
        strips('Failure rates and counts for the same 10,000 synthetic sessions.',
          ['Build',['Control','Canary','Combined']],['Errors',[ctrl,broken,ctrl+broken]],['Rate',[base+'%',[(base+extra)+'%','warn'],fmt(global,2)+'%']]));
    }
  });

  lab({
    id:'burn',group:'Reliability alerts',question:'Has the incident ended even though the last hour still looks bad?',
    links:[['Google SRE · Alerting on service objectives','https://sre.google/workbook/alerting-on-slos/'],threshold],
    heading:'Separate cumulative loss from ongoing failure',
    evidence:'The sample objective is 99.9% successful requests over 60 minutes at 1,000 requests per minute. This allows 60 errors per hour. A burn rate of three means three times the tolerated error fraction. The sample window policy alerts when both the last 15 minutes and the last five exceed twice the allowed fraction. These compressed windows are classroom choices, with constant request volume.',
    experiment:'Use a four-minute burst of 20 errors per minute. Inspect the hourly allowance, then add five quiet minutes after the burst. The short window recovers while the longer one retains the event.',
    controls:['Burst length/1 15/ min','Errors per min/1 30','Quiet tail/0 15/ min'],defaults:[4,20,0],
    rows:[
      ['error-budget','Error budget','An availability objective implies an allowed count of failures for a known request volume. Comparing actual failures with that budget quantifies cumulative harm.','Remaining budget does not reveal whether the incident is still active.','Change Quiet tail while leaving the total number of errors fixed.','Derive the allowed error count from the service objective and measured volume. Keep the reporting period fixed.','Reconcile the budget with successful and failed request counts. Treat missing measurements separately.'],
      ['burn-rate','Burn rate','Dividing a recent failure fraction by the permitted fraction shows how quickly the service is spending its error allowance.','One short sample can be noisy. A high burn rate can precede exhaustion by a long time.','Read the five-minute rate after moving the burst earlier.','Calculate recent error-budget burn using a declared window and actual traffic. Preserve both numerator and denominator.','Inject a known burst and a clean tail. Confirm the rate crosses and then leaves the rehearsal threshold at the expected windows.'],
      ['multiwindow-alert','Two-window alert','Requiring both a long and a short window to be unhealthy checks that elevated errors are substantial and still recent.','A brief severe spike can be missed if the long window smooths it away. Use separate criteria for urgent events.','Inspect the final five minutes after the burst has fully left that window.','Evaluate both short and long windows against the selected service objective. Keep a separate cumulative budget measure.','Test a sustained problem, a tiny spike and a recovered incident. Verify the combined alert follows the stated rule.']
    ],
    model(m,length,rate,tail){
      const plot=range(60).map(i=>i>=60-length-tail&&i<60-tail?rate:0);
      const short=mean(plot.slice(-5)),long=mean(plot.slice(-15)),used=sum(plot);
      const alerts=[used>60,short>2,short>2&&long>2];
      const picked=[check('Hour errors','≤ 60',used,!alerts[0]),check('5 min burn','≤ 2×',fmt(short)+'×',!alerts[1]),
        check('Both over 2×',false,alerts[2])][m];
      return report(picked[3]?'Within selected rule':'Selected rule breached',used+' of 60 errors',
        [note('Quiet tail','Through now',tail+' min'),note('5 / 15 min burn','Rate',fmt(short,2)+'× / '+fmt(long,2)+'×'),picked],
        {plot,limit:1,bad:plot.map(n=>n>1),caption:'Errors by minute, oldest first. The line marks one error per minute.'});
    }
  });

  lab({
    id:'rare',group:'Rare defect sampling',question:'How much does a run of clean tests tell me about an intermittent bug?',
    links:[binomial,['NIST · One-sided exact binomial limits','https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/exacbino.htm']],
    heading:'Zero observed failures still leaves uncertainty',
    evidence:'Assume independent trials and a constant per-trial failure probability p. The chance of no failures in n trials is (1 − p) raised to n. Set that chance to 0.05 and solve for p to get the one-sided 95% upper confidence bound after zero failures. Solve instead for n and round up to plan a 95% chance of detecting at least one failure at a chosen p. Replaying a single identical seed rarely provides independent evidence.',
    experiment:'At one percent risk run the calculation for 100 trials. The chance of seeing a failure is about 63%. For 95% detection at that rate you need 299 independent trials. Compare with 300 clean trials.',
    controls:['Trials/10 1000 10','Risk per trial/0.1 5 0.1/%'],defaults:[100,1],
    rows:[
      ['detection-probability','Probability of detection','Each independent attempt is another chance to see the fault. The chance of at least one detection rises with the number of attempts.','The per-trial risk is an assumption. Correlated inputs and repeated seeds can invalidate this calculation.','The plotted risk goes up as trials accumulate even though the chance on each trial is constant.','Estimate the probability of observing a particular rare defect in the proposed test budget. Preserve the independence and rate assumptions explicitly.','Check a known probability by computing the complement of zero failures. Report how the estimate changes under a lower plausible rate.'],
      ['zero-failure-bound','Zero-failure upper bound','A clean sample places a one-sided upper confidence limit on a constant failure probability. More independent clean runs tighten it.','This bound assumes no observed failures. It does not say the next run is certain to pass.','Compare the decreasing upper bound with your target risk.','After zero failures, calculate the exact one-sided 95% upper limit on the per-trial rate. Keep a record of unique trials.','Check the bound by raising one minus the reported unrounded rate to the trial count. The result should be 0.05.'],
      ['sample-size','Detection sample size','Solving the no-failure equation for the trial count tells you how many independent attempts give a chosen detection chance.','The count does not guarantee discovery. The real failure mechanism might never be exercised by the chosen generator.','Look at the planned minimum and compare it with the current budget.','Choose a minimum failure rate worth detecting and plan for a 95% chance of seeing at least one example. Preserve the trial definition.','Verify the chosen integer count reaches the target and one fewer trial falls short. Check the planned runs cover distinct inputs.']
    ],
    model(m,n,risk){
      const p=risk/100,miss=Math.log1p(-p),alpha=Math.log(.05),need=Math.ceil(alpha/miss);
      const detect=k=>-Math.expm1(k*miss),upper=k=>-Math.expm1(alpha/k);
      const plot=range(20).map(i=>Math.max(1,Math.round((i+1)*n/20)))
        .map(k=>m===0?100*detect(k):m===1?100*upper(k):k);
      const limit=[95,risk,need][m];
      const selected=[check('Detection','≥ 95%',pct(detect(n),2),detect(n)>=.95),
        check('95% upper limit','≤ '+risk+'%',pct(upper(n),3),upper(n)<=p),check('Trial budget','≥ '+need,n,n>=need)][m];
      return report(selected[3]?'Target met under assumptions':'More independent runs needed',n+' assumed independent',
        [note('Risk assumption','Per trial',risk+'%'),note('Minimum trials','95% detection',need),selected],
        {plot,limit,bad:plot.map(x=>m===1?x>limit:x<limit),
          caption:['Detection chance in %','Upper limit in % after zero failures','Independent trials'][m]+' · cumulative checkpoints'});
    }
  });
})();
