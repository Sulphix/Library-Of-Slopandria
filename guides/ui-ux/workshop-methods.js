// Worked examples using fixed, inspectable data, not participant observations.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,stop,walks}=g.workshop;
const nn=(id,title)=>['Nielsen Norman Group · '+title,'https://www.nngroup.com/articles/'+id+'/'];
const m=(id,title)=>['MeasuringU · '+title,'https://measuringu.com/'+id+'/'];
const compare=nn('between-within-subjects','Between and within subjects');
const study=nn('usability-data-in-analysis','Assessing observations');
const qualitative=nn('metrics-qualitative','Metrics in qualitative studies');
const context=nn('which-ux-research-methods','Choosing research methods');
const benchmark=['GOV.UK · Usability benchmarking','https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service'];
const moderate=['GOV.UK · Moderated usability tests','https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing'];
const survey=['Pew Research Center · Writing survey questions','https://www.pewresearch.org/writing-survey-questions/'];
const sampling=['AAPOR · Survey research practices','https://aapor.org/standards-and-ethics/best-practices/'];
const measures=m('ux-benchmark-metrics','Benchmark metrics');
const count=(n,label='observations')=>n+' '+label;
const percent=(x,n)=>n?(100*x/n).toFixed(1)+'%':'—';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2};
function wilson(x,n,z){
  const p=x/n,d=1+z*z/n,center=(p+z*z/(2*n))/d;
  const half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;
  return [Math.max(0,center-half),Math.min(1,center+half)];
}
function sus(answers){
  if(answers.length!==10||answers.some(x=>!Number.isInteger(x)||x<1||x>5))return null;
  const contributions=answers.map((value,i)=>i%2?5-value:value-1);
  return {contributions,score:2.5*contributions.reduce((a,b)=>a+b,0)};
}
function reversal(mixA,mixB){
  // Each group contains 100 attempts so its two cells are easy to inspect.
  return [[.9,.5,mixA],[.8,.4,mixB]].map(([easy,hard,share])=>{
    const a=Math.round(share*easy),b=Math.round((100-share)*hard);
    return {easy:[a,share],hard:[b,100-share],all:a+b};
  });
}
g.workshop.metrics={mean,median,wilson,sus,reversal};
const display=(label,value)=>`<div class="wx-tile"><small>${label}</small><strong class="wx-number">${value}</strong></div>`;
const bar=(label,value,total)=>`<div class="wx-tile">${label} · ${value} / ${total}<div class="wx-track"><i style="width:${total?100*value/total:0}%"></i></div><b>${percent(value,total)}</b></div>`;
const research=group('Study design');
research({
  id:'research-question',title:'Behavior vs self-report',fields:[
    pick('Question','Can they finish?|How easy did it feel?|What got in the way?',0,'Choose the claim before collecting evidence.'),
    pick('Evidence','Observed task|Rating|Follow-up interview',0,'Each record describes a different part of one fictional attempt.')],
  refs:[context,study],related:['interview','moderated'],
  why:'A completed task, a rating and an explanation answer different questions. Matching the method to the claim reduces the chance of mistaking confidence for success.',
  watch:'Compare an unsuccessful task with a high ease rating. Pick the evidence for each question and reveal the missing context.',
  limit:'A single session cannot measure how common the problem is. Self-report may explain a perception without establishing a cause.',
  apply:'Write down the decision and the claim it needs. Keep direct observation, participant report and interpretation distinct when selecting a research method.',
  check:'Trace every conclusion to a record that can support it. Flag conflicting signals and propose a follow-up that could resolve the disagreement.',
  note:['What can each record actually answer?','NN/g separates behavioral and attitudinal methods. The sample intentionally pairs a confident account with the wrong destination. The interview suggests a reason to investigate, without proving causation.']
},({v:[q,e],box,action,one,show})=>{
  const records=['The walker saved Cedar, although the task specified Beacon.','Ease rating · 6 of 7.','“Both routes had the same picture. I thought I was on Beacon.”'];
  box.innerHTML=`<h3>${['Can they finish?','How easy did it feel?','What got in the way?'][q]}</h3><div class="wx-note">${records[e]}</div>${button('more','Show other records','aria-expanded="false"')}<div class="wx-stack" hidden>${records.filter((_,i)=>i!==e).map(t=>'<p>'+t+'</p>').join('')}</div>`;
  action('more').onclick=()=>{const el=one('.wx-stack');el.hidden=!el.hidden;action('more').setAttribute('aria-expanded',!el.hidden)};
  show(q===e?(q===2?'Possible explanation':'Direct evidence for this question'):'Evidence gap','Question · '+['performance','attitude','explanation'][q]+'   /   record · '+['observation','rating','interview'][e]);
});

research({
  id:'task-wording',title:'Task wording and clue leakage',fields:[
    pick('Prompt','Names the control|States the goal|Vague objective',0,'Try finding a way to revisit a route.'),
    pick('Bookmark label','Save walk|Keep for later|Favorite',0,'A label-specific instruction may favor one variant.')],
  refs:[moderate,benchmark],related:['information-scent','moderated'],
  why:'A task can accidentally tell participants where to click. A concrete goal lets them choose a route while giving the observer a clear success condition.',
  watch:'Compare “Save walk” in the task and interface. Rename the button. Which prompt still tests whether the action is discoverable?',
  limit:'Removing every detail makes a task hard to interpret. Include the starting situation and goal while withholding the action sequence.',
  apply:'Write an outcome-based task without naming the tested control. Preserve the same scenario and observable success criterion across variants.',
  check:'Pilot the prompt on both interfaces. Highlight copied labels, compare interpretations and verify an observer can score success without guessing.',
  note:['Are we testing discovery or instruction following?','GOV.UK’s testing guidance recommends realistic tasks and avoiding clues. This inspector matches literal words only. It cannot detect every leading hint or assess whether the task feels natural.']
},({v:[mode,label],box,all,show})=>{
  const options=['Save walk','Keep for later','Favorite'],tasks=['Select Save walk for Cedar valley.','You want to revisit Cedar valley tomorrow without searching. Make it easy to find again.','Explore Cedar valley.'];
  box.innerHTML=`<div class="wx-note">${tasks[mode]}</div><div class="wx-row">${['Directions',options[label],'Share'].map((s,i)=>button(i,s)).join('')}</div>`;
  const paint=msg=>show(msg,'Literal label in task · '+tasks[mode].includes(options[label])+'   /   success · '+(mode===2?'unspecified':'Cedar appears in saved walks'));
  all('button').forEach((b,i)=>b.onclick=()=>paint(i===1?'Cedar now appears in saved walks':'Opened '+b.textContent));
  paint('');
});

research({
  id:'study-allocation',title:'Between vs within subjects',fields:[
    range('Participants',4,16,8,'','This sample uses an even number of people.',2),
    pick('Exposure','Different people|Both designs per person',1,'Compare participant count with the number of completed task attempts.')],
  refs:[compare,benchmark],related:['moderated'],
  why:'Testing both designs with each person allows a paired comparison. Separate groups prevent the first design from teaching the second task.',
  watch:'Change exposure at the same sample size. Swap the starting assignment and compare the number of independent people with the number of measurements.',
  limit:'Repeated measurements from one person are related. A balanced display does not guarantee comparable participants, random assignment or enough evidence.',
  apply:'Choose paired or independent groups before the study. Keep recruitment and task criteria consistent and plan the corresponding analysis.',
  check:'Trace participant IDs across conditions, verify assignment counts and identify learning, carryover and incomplete pairs before comparing outcomes.',
  note:['How many independent observations are there?','NN/g describes the tradeoff between individual differences and exposure to earlier conditions. This roster alternates assignments for clarity. It illustrates the unit of analysis and is not a random allocation procedure.']
},({v:[n,both],box,action,one,show})=>{
  let swap=0;
  box.innerHTML=button('swap','Swap A and B')+'<div class="wx-row"></div>';
  function paint(){
    one('.wx-row').innerHTML=Array.from({length:n},(_,i)=>chip('P'+(i+1)+' · '+((i+swap)%2?(both?'B → A':'B'):(both?'A → B':'A')))).join('');
    show(n+' participants · '+n*(both+1)+' attempts','Per design '+(both?n:n/2)+'   /   complete pairs '+(both?n:0));
  }
  action('swap').onclick=()=>{swap=1-swap;paint()};paint();
});

research({
  id:'counterbalance',title:'Counterbalancing order effects',fields:[
    pick('Order','A then B for all|Split AB and BA|B then A for all',0,'The second attempt gets the same practice benefit for both designs.'),
    range('Practice benefit',0,20,10,' s','Subtract this time from every second attempt.',2),
    range('B difference',-8,8,2,' s','Positive means B takes longer before practice.',2)],
  refs:[compare],related:['study-allocation'],
  why:'The second design can appear faster simply because participants have learned the task. Reversing the order for half the sample can cancel a symmetric practice effect.',
  watch:'Keep B two seconds slower and practice at ten seconds. Compare AB with an even split. Reveal the individual attempts.',
  limit:'Counterbalancing cannot remove every carryover effect. If one condition teaches the other asymmetrically, separate groups may be more informative.',
  apply:'Balance the order of paired conditions. Keep the task goal and scoring consistent, record sequence and inspect first and second attempts separately.',
  check:'Verify each order occurs as planned. Compare paired differences by order and test whether practice or fatigue could explain the observed gap.',
  note:['Who gets to benefit from the first attempt?','This four-person model subtracts a constant number of seconds from every second attempt. It intentionally isolates one kind of learning effect. A real study could have unequal learning, fatigue or missing pairs.']
},({v:[mode,practice,delta],box,action,one,show})=>{
  const rows=[38,46,52,40].map((t,i)=>{
    const ba=mode===2||mode===1&&i%2;
    return [t-(ba?practice:0),t+delta-(ba?0:practice),ba?'BA':'AB'];
  });
  const a=mean(rows.map(r=>r[0])),b=mean(rows.map(r=>r[1]));
  box.innerHTML=`<div class="wx-columns">${display('Mean A',a+' s')}${display('Mean B',b+' s')}</div>
    ${button('raw','Individual attempts','aria-expanded="false"')}<div class="wx-stack" hidden>${rows.map(([x,y,o],i)=>`<span>P${i+1} · ${o} · A ${x} s · B ${y} s</span>`).join('')}</div>`;
  action('raw').onclick=()=>{const raw=one('.wx-stack');raw.hidden=!raw.hidden;action('raw').setAttribute('aria-expanded',!raw.hidden)};
  show('Observed B − A · '+(b-a)+' s','Underlying difference '+delta+' s   /   practice '+practice+' s   /   '+rows.map(r=>r[2]).join(' '));
});

research({
  id:'prompted-feedback',title:'Spontaneous vs prompted evidence',fields:[
    range('Unprompted mentions',0,6,2,'','Out of six fictional sessions.'),
    range('Extra mentions after asking',0,6,3,'','Only people who have not yet mentioned the issue can add another unique mention.')],
  refs:[study,moderate],related:['interview','evidence'],
  why:'A person may describe an obstacle before being asked, or agree only after a moderator brings it up. Keeping the two paths separate preserves the context of the evidence.',
  watch:'Reveal the moderator prompt and inspect which sessions change. Compare total mentions with those recorded before prompting.',
  limit:'Spontaneity does not establish importance or frequency in the wider audience. Follow-up questions still help explain observed behavior.',
  apply:'Mark whether a comment arose before or after a prompt. Preserve the exact prompt and sequence alongside direct observations.',
  check:'Audit one session against the transcript. Deduplicate people, retain the prompt timing and avoid projecting these qualitative counts to the population.',
  note:['Did people raise the issue themselves?','NN/g describes spontaneity as one dimension in qualitative analysis. This made-up grid labels six people and caps additional mentions at the number left. It demonstrates provenance rather than estimating prevalence.']
},({v:[a,b],box,one,action,show})=>{
  let asked=false;
  box.innerHTML=button('ask','Ask about the map','aria-pressed="false"')+'<div class="wx-row"></div>';
  function paint(){
    const m=Math.min(b,6-a);
    one('.wx-row').innerHTML=Array.from({length:6},(_,i)=>chip('P'+(i+1)+' · '+(i<a?'before':asked&&i<a+m?'after':'—'),i>=a&&asked&&i<a+m?'wx-warn':'')).join('');
    action('ask').setAttribute('aria-pressed',asked);
    show((a+(asked?m:0))+' mentions in these records','Unprompted '+a+'   /   possible after prompt '+m+' of '+b+' requested   /   total 6');
  }
  action('ask').onclick=()=>{asked=!asked;paint()};paint();
});

research({
  id:'confounded-comparison',title:'Confounding variables',fields:[
    pick('Change in B','Label only|Label and placement|Label, placement and device',1,'The design question concerns only the label.'),
    pick('Test setting','Both on phone|Both on desktop',0,'Compare like with like before interpreting a difference.')],
  refs:[compare,study],related:['heuristic'],
  why:'If the label, placement and device all change together, a difference in task success cannot be assigned to the label alone.',
  watch:'Compare the two task cards. Reveal the differences and remove extra changes until only the label remains.',
  limit:'Isolating a feature helps attribute a difference. Evaluating a complete redesign is a different question and may require deliberate bundles of changes.',
  apply:'List the intended treatment and every other change between the prototypes. Preserve task, data, device and layout when attributing an effect to wording.',
  check:'Inspect both prototypes side by side, log accidental differences and verify comparable recruitment and order before drawing conclusions.',
  note:['What else changed?','The observation checklist from NN/g includes confounding factors. Here the inspector compares three declared attributes. It cannot rule out uncontrolled differences in actual settings or participants.']
},({v:[n,device],box,one,action,show})=>{
  const devices=['Phone','Desktop'];
  const sample=(title,j)=>`<div class="wx-tile"><b>${title} · ${devices[j&&n===2?1-device:device]}</b>
    <div class="wx-row" style="justify-content:${j&&n?'end':'start'}"><span class="wx-chip">${j?'Save route':'Keep'}</span></div></div>`;
  box.innerHTML=`<div class="wx-columns">${sample('A',0)}${sample('B',1)}</div>${button('reveal','Trace changes','aria-expanded="false"')}<div class="wx-note" hidden>${['Label','Placement','Device'].slice(0,n+1).join(' · ')}</div>`;
  action('reveal').onclick=()=>{one('.wx-note').hidden=!one('.wx-note').hidden;action('reveal').setAttribute('aria-expanded',!one('.wx-note').hidden)};
  show(n?'Comparison contains extra changes':'One declared change','Treatment · wording   /   other differences '+n);
});


const surveys=group('Survey design');
surveys({
  id:'double-barreled',title:'Double-barreled questions',fields:[
    pick('Question','One combined rating|Separate ratings',1,'Clarity and speed are two different judgments.'),
    range('Clarity',1,5,5,' of 5','A synthetic response to the first property.'),
    range('Speed',1,5,1,' of 5','A synthetic response to the second property.')],
  refs:[survey,sampling],related:['interview','research-question'],
  why:'A single response about clarity and speed cannot say which one needs work. Separate judgments keep opposite reactions visible.',
  watch:'Swap the two ratings. Compare the simulated combined score with the pair of separate responses.',
  limit:'Splitting every idea can lengthen a survey. Ask only questions whose answers lead to distinct decisions.',
  apply:'Replace a question that measures two attributes with one item per decision. Keep comparable response anchors and the same reference period.',
  check:'Pilot with someone who rates the attributes in opposite directions. Verify the analysis can recover which attribute needs improvement.',
  note:['Could two opposite opinions produce the same number?','Pew and AAPOR discuss writing clear questions about a single concept. The combined value below is an illustrative average used to show lost information. It does not predict how real respondents resolve an ambiguous prompt.']
},({v:[split,a,b],box,action,one,show})=>{
  box.innerHTML='<div class="wx-columns"></div>'+button('swap','Swap opinions');
  function paint(){
    one('.wx-columns').innerHTML=split?display('Clarity',a+'/5')+display('Speed',b+'/5'):display('Clear and fast?',(a+b)/2+'/5');
    show(split?'Two responses retained':'Simulated average only','Clarity '+a+'   /   speed '+b+'   /   difference '+(a-b));
  }
  action('swap').onclick=()=>{[a,b]=[b,a];paint()};paint();
});

surveys({
  id:'response-order',title:'Response option order',fields:[
    pick('Order','Fixed|Rotate by respondent',1,'These alternatives have no intrinsic order.'),
    range('Respondent',1,8,2,'','Inspect one assignment in the roster.'),
    range('Alternatives',3,5,4,'','A complete rotation gives each option one first position.')],
  refs:[survey,sampling],related:['counterbalance','sort'],
  why:'If the same answer always appears first, position and content travel together. Rotating unordered choices distributes the first slot more evenly.',
  watch:'Step through the roster and track the leader. Compare the first-position counts for eight people and three versus four alternatives.',
  limit:'An ordered scale should remain comprehensible. A deterministic rotation is not independent randomization and cannot establish the size of an order effect.',
  apply:'Vary the order of nominal answer options while preserving their IDs and keeping ordered scales logical. Record the displayed order for each response.',
  check:'Count each option by position and inspect incomplete cycles. Verify the same value is recorded no matter where the answer appears.',
  note:['Is the first choice always the same?','Survey guidance describes order effects and randomization. This worked example uses a deterministic rotation to make each placement inspectable. It records exposure, without modeling people’s preferences.']
},({v:[rotate,id,n],box,one,all,show})=>{
  const labels=['Views','Quiet','Transit','Shade','Distance'].slice(0,n);
  const position=(i,j)=>(j+(rotate?i:0))%n,counts=new Array(n).fill(0);
  for(let i=0;i<8;i++)counts[position(i,0)]++;
  box.innerHTML=`<strong>What mattered most?</strong><div class="wx-stack">${labels.map((_,j)=>{const k=position(id-1,j);return button(k,labels[k])}).join('')}</div>`;
  function paint(msg){show(msg,'P'+id+'   /   first positions in 8 assignments\n'+labels.map((s,i)=>s+' '+counts[i]).join('   /   '))}
  all('button').forEach(b=>b.onclick=()=>paint('Recorded ID '+b.dataset.do+' · '+b.textContent));paint('');
});

surveys({
  id:'free-response',title:'Open vs closed responses',fields:[
    pick('Answer format','List only|List and Other|Open text',1,'Offer a way to express a reason outside the prepared categories.'),
    pick('Person’s reason','Weather|Schedule|No quiet route',2,'The last reason does not appear in the fixed choices.')],
  refs:[survey],related:['interview','affinity'],
  why:'A prepared list makes frequent reasons easy to tabulate. An open answer can reveal a reason that the team never put on the list.',
  watch:'Try recording “No quiet route” with the fixed choices. Add Other and enter the missing reason.',
  limit:'Open responses take more effort to give and code. Listed examples can also prime people to use the researcher’s categories.',
  apply:'Use open questions to discover missing reasons before fixing a list. Preserve a clear route to enter an unlisted answer where appropriate.',
  check:'Pilot a common and an unexpected reason. Verify both can be recorded accurately and that free text remains associated with the right response.',
  note:['Which responses were impossible to give?','Pew distinguishes a response in the participant’s own words from choosing among provided answers. These reasons are fictional. No actual survey response is collected or retained.']
},({v:[mode,reason],box,one,all,action,show})=>{
  const reasons=['Weather','Schedule','No quiet route'];
  box.innerHTML=`<small>Practice reason · ${reasons[reason]}</small><b>Why did you change plans?</b>
    <div class="wx-row">${mode===2?'':reasons.slice(0,2).map((s,i)=>button(i,s)).join('')}${mode===1?button('other','Other'):''}</div>
    ${mode?`<label ${mode===1?'hidden':''}>Your reason<input autocomplete="off"></label>`:''}
    ${button('sample','Enter sample answer')}`;
  function paint(value=''){
    show(value?'Recorded · '+value:'','Format · '+['list','list plus other','open'][mode]+'   /   exact response possible '+!!(mode||reason<2));
  }
  all('.wx-row button').forEach(b=>b.onclick=()=>{
    if(mode===1)one('label').hidden=b!==action('other');
    if(b===action('other')){one('input').focus();paint(one('input').value)}else paint(b.textContent);
  });
  if(mode)one('input').oninput=e=>paint(e.target.value);
  action('sample').onclick=()=>{
    if(mode===2||mode===1&&reason===2){one('label').hidden=false;one('input').value=reasons[reason];paint(reasons[reason])}
    else if(reason<2)action(reason).click();else paint('no matching option available');
  };paint();
});

surveys({
  id:'response-bias',title:'Nonresponse and sample mix',fields:[
    range('Regulars replying',0,50,45,' of 50','The model has equally many regular and first-time walkers.'),
    range('Newcomers replying',0,50,5,' of 50','Different reply counts can change the mix of the observed sample.'),
    range('Newcomer ease',1,5,2,' of 5','Every newcomer gets the same fictional rating for this controlled example.')],
  refs:[sampling,survey],related:['recruitment','benchmark'],
  why:'A survey can miss the experience of people who respond less often. If those groups would answer differently, the overall average can move even while nobody’s opinion changes.',
  watch:'Compare 45 regulars and five newcomers with an even response mix. Reveal the full toy population. Then give both groups the same opinion.',
  limit:'The silent group’s answers are usually unknown. A response rate alone cannot measure bias, and a simple correction can leave differences within groups.',
  apply:'Compare the respondent mix with the population the study aims to describe. Preserve recruitment counts and report underrepresented groups and possible uncertainty.',
  check:'Try equal response rates, identical ratings, no replies and skewed participation. Verify a missing average is not reported as zero.',
  note:['Who never appeared in the average?','AAPOR discusses sample frames and nonresponse. The demonstration makes the entire population visible by assigning everyone in a group a fixed score. Real researchers cannot assume missing responses look like the observed ones.']
},({v:[a,b,ease],box,action,one,show})=>{
  const avg=a+b?((a*5+b*ease)/(a+b)).toFixed(2):'—';
  box.innerHTML=`<div class="wx-columns">${display('Response count',a+b+' / 100')}${display('Observed ease',avg)}</div>
    ${button('reveal','Reveal population','aria-expanded="false"')}<p class="wx-note" hidden>50 regulars rate 5. All 50 newcomers rate ${ease}. Population mean · ${(5+ease)/2}</p>`;
  action('reveal').onclick=()=>{one('p').hidden=!one('p').hidden;action('reveal').setAttribute('aria-expanded',!one('p').hidden)};
  show('','Regulars '+a+' × 5   /   newcomers '+b+' × '+ease+'   /   unanswered '+(100-a-b));
});

surveys({
  id:'sus-score',title:'System Usability Scale scoring',fields:[
    range('Odd item responses',1,5,4,'','Synthetic ratings for the positively worded items.'),
    range('Even item responses',1,5,2,'','The original alternating scale reverses these contributions.')],
  refs:[m('sus','Scoring the System Usability Scale'),measures],related:['benchmark','heart'],
  why:'The original SUS uses positive and negative items. Reversing the even contributions makes each item point toward higher perceived usability before combining them.',
  watch:'Inspect the contribution of item 2. Change just that response from 1 to 5. Try all neutral responses and a missing item.',
  limit:'The 0–100 score measures perceived usability. It is neither a success percentage nor a percentile. Use the actual validated questionnaire for data collection.',
  apply:'Compute SUS scores from the original alternating ten-item instrument. Preserve item order and raw responses. Keep task success separate and flag incomplete sets.',
  check:'Verify all-neutral gives 50, ideal gives 100 and reversed ideal gives 0. Check that the missing-response policy is explicitly documented.',
  note:['Why reverse every other rating?','The documented SUS conversion subtracts one from odd answers and subtracts even answers from five. Summing the ten contributions and multiplying by 2.5 gives the score. This is a scoring exercise with fabricated responses.']
},({v:[odd,even],box,all,show})=>{
  const initial=Array.from({length:10},(_,i)=>i%2?even:odd);
  box.innerHTML=`<small>Synthetic answers · 1 to 5</small><div class="wx-row">${initial.map((n,i)=>`<label>Q${i+1} <select>${[0,1,2,3,4,5].map(k=>`<option value="${k}" ${k===n?'selected':''}>${k||'—'}</option>`).join('')}</select></label>`).join('')}</div>`;
  const fields=all('select');
  function paint(){
    const result=sus(fields.map(f=>+f.value));
    show(result?'SUS score · '+result.score:'Incomplete · score withheld',result?'Contributions · '+result.contributions.join(' + ')+'\nScale the sum by 2.5.':'The worked example requires ten answers.');
  }
  fields.forEach(f=>f.onchange=paint);paint();
});

const metrics=group('Interpreting UX metrics');
metrics({
  id:'task-time',title:'Time on task and failures',fields:[
    pick('Attempts to include','Completed|Failed|All',0,'Keep durations grouped by observed outcome.'),
    range('Last failure',10,150,90,' s','A participant can fail quickly or spend a long time trying.',5),
    range('Slowest success',40,140,60,' s','One successful attempt takes longer than the others.',5)],
  refs:[measures,benchmark],related:['benchmark'],
  why:'A shorter average can come from people giving up quickly. Separating successful attempts from time to failure reveals whether the task actually became easier.',
  watch:'Shorten the last failed attempt and compare all attempts with successful ones. Reveal the records and count each denominator.',
  limit:'Time alone omits accuracy, assistance and accessibility. Comparing only successes can also hide who dropped out.',
  apply:'Define start and stop events and record the outcome of every task. Report completion time and time to failure separately, alongside the completion rate.',
  check:'Recalculate each denominator manually. Include an early exit and a long failure. Verify neither changes the mean for successful attempts.',
  note:['What stopped the clock?','MeasuringU distinguishes time for completed attempts, all attempts and failed attempts. Here every recorded attempt has an outcome. Real studies need a policy for timeouts, interruptions and abandoned sessions.']
},({v:[which,late,slow],box,one,action,show})=>{
  const groups=[[20,24,31,slow],[12,late]],values=groups[which]||groups.flat();
  box.innerHTML=`<div class="wx-columns">${display('Mean time',mean(values).toFixed(1)+' s')}${display('Attempts used',values.length+' / 6')}</div>
    ${button('log','Inspect attempts','aria-expanded="false"')}<div class="wx-note" hidden>Complete · ${groups[0].join(', ')} s<br>Failed · ${groups[1].join(', ')} s</div>`;
  action('log').onclick=()=>{one('.wx-note').hidden=!one('.wx-note').hidden;action('log').setAttribute('aria-expanded',!one('.wx-note').hidden)};
  show('4 of 6 completed','Scope · '+['completed','failed','all'][which]+'   /   late failure '+late+' s   /   slow completion '+slow+' s');
});

metrics({
  id:'median-duration',title:'Mean vs median duration',fields:[
    range('Longest task',30,300,150,' s','Vary the final observation and hold the others fixed.',5),
    pick('Fast attempts','Four|Eight|Twelve',0,'Add more ordinary observations around 20 seconds.')],
  refs:[['OpenStax · Measures of center','https://openstax.org/books/statistics/pages/2-5-measures-of-the-center-of-the-data'],measures],
  related:['task-time'],
  why:'One very long attempt pulls the average upward. The median depends on rank, so it can stay near the typical attempt while the tail still deserves attention.',
  watch:'Raise the longest task, then temporarily omit it. Inspect the middle and average. Restore the record before interpreting the sample.',
  limit:'A median can hide a serious problem for a minority. An unusual duration warrants investigation before exclusion.',
  apply:'Report the median, mean and range for comparable attempts. Preserve unusual records and document any exclusions together with their effect.',
  check:'Sort the raw times, verify the middle point or middle pair and recompute after changing one extreme. Inspect the long session independently.',
  note:['Which statistic moves with a single outlier?','OpenStax defines the mean and median and discusses sensitivity to extreme observations. The repeated group of four ordinary times is synthetic. Omitting the longest time is a sensitivity check, not a recommendation to discard it.']
},({v:[last,many],box,one,action,show})=>{
  const common=Array.from({length:many+1},()=>[14,18,22,26]).flat();
  let keep=true;
  box.innerHTML=`<div class="wx-columns"></div><div class="wx-row"></div>${button('include','Include longest','aria-pressed="true"')}`;
  function paint(){
    const values=common.concat(keep?[last]:[]).sort((a,b)=>a-b);
    one('.wx-columns').innerHTML=display('Mean',mean(values).toFixed(1)+' s')+display('Median',median(values)+' s');
    one('.wx-row').innerHTML=values.map((n,i)=>chip(n+' s',keep&&i===values.length-1?'wx-warn':'')).join('');
    action('include').setAttribute('aria-pressed',keep);
    show('','Sorted durations · '+values.length+'   /   longest observed '+last+' s   /   omitted '+(+!keep));
  }
  action('include').onclick=()=>{keep=!keep;paint()};paint();
});

metrics({
  id:'success-interval',title:'Uncertainty in a completion rate',fields:[
    range('Successful per ten',0,10,8,'','Hold the proportion constant while changing sample size.'),
    range('Independent attempts',10,200,30,'','Each synthetic attempt is a different person.',10),
    pick('Confidence level','90%|95%|99%',1,'Wider intervals cover the target more often under the sampling model.')],
  refs:[['NIST · Wilson intervals for proportions','https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm'],qualitative],
  related:['benchmark','response-bias'],
  why:'Eight successes in ten and eighty in a hundred have the same observed rate. The second sample usually narrows the range of rates compatible with the observations.',
  watch:'Keep the success rate at 80% and increase the number of attempts. Try zero and perfect completion, then inspect the bounds.',
  limit:'A Wilson interval assumes an appropriate model for independent binary observations. It cannot repair convenience sampling, repeated participants or an ambiguous success rule.',
  apply:'Report counts and a declared interval method with task completion rates. Preserve the independence and inclusion assumptions and avoid generalizing exploratory sessions.',
  check:'Compare the calculation against a trusted implementation at zero, half and all successes. Verify the interval stays within zero to one and report the confidence level.',
  note:['How much precision does a small sample support?','This example uses the two-sided Wilson score interval for a binomial proportion. Confidence refers to the long-run behavior of the interval procedure. These synthetic values are not estimates for Waymark.']
},({v:[rate,n,i],box,one,action,show})=>{
  const x=rate*n/10,z=[1.644853627,1.959963985,2.575829304][i],[lo,hi]=wilson(x,n,z);
  box.innerHTML=`<strong>${x} / ${n} successful · ${percent(x,n)}</strong>
    <div class="wx-track" style="margin:22px 0 8px"><i style="margin-left:${100*lo}%;width:${100*(hi-lo)}%"></i>
    <b style="position:absolute;background:#993e17;top:-5px;height:23px;width:3px;left:${100*x/n}%"></b></div>
    <div class="wx-row wx-between"><span>0%</span><span>100%</span></div>
    ${button('inspect','Inspect bounds','aria-expanded="false"')}<small hidden>z ≈ ${z.toFixed(4)} · width ${((hi-lo)*100).toFixed(1)} percentage points</small>`;
  action('inspect').onclick=()=>{one('small').hidden=!one('small').hidden;action('inspect').setAttribute('aria-expanded',!one('small').hidden)};
  show([90,95,99][i]+'% Wilson interval · '+percent(lo,1)+' to '+percent(hi,1),'Independent attempts '+n+'   /   observed '+x+' successes   /   failed '+(n-x));
});


metrics({
  id:'segment-reversal',title:'Simpson’s paradox in UX metrics',fields:[
    range('Easy tasks in A',10,90,20,' of 100','Each design receives one hundred attempts.',10),
    range('Easy tasks in B',10,90,80,' of 100','Keep the success rate inside each difficulty group fixed.',10)],
  refs:[['Stanford Encyclopedia of Philosophy · Simpson’s paradox','https://plato.stanford.edu/entries/paradox-simpson/'],benchmark],
  related:['confounded-comparison','response-bias'],
  why:'A design can win within every difficulty group and lose in the overall rate. A larger share of difficult tasks can reverse the pooled comparison.',
  watch:'Compare the totals. Reveal both difficulty groups. Give each design the same mix and see which comparison changes.',
  limit:'A reversal does not decide which comparison answers the real question. Choose groups using the task and sampling design, and avoid a causal claim from a table alone.',
  apply:'Compare task success overall and within meaningful predeclared groups. Preserve group sizes and explain whether a change in task mix could reverse the result.',
  check:'Reconstruct totals from the subgroup counts. Hold the mix equal, compare the rates again and flag any reversal before interpreting the redesign.',
  note:['How can a better result look worse?','This constructed example gives A a ten-point advantage on both easy and hard tasks. A and B have equal totals but different group weights. No participants or experiments produced these rates.']
},({v:[a,b],box,action,one,show})=>{
  const data=reversal(a,b);
  box.innerHTML=`<div class="wx-columns">${data.map((v,i)=>bar(i?'B':'A',v.all,100)).join('')}</div>
    ${button('groups','Show difficulty groups','aria-expanded="false"')}<div class="wx-stack" hidden>${['easy','hard'].flatMap(s=>data.map((v,i)=>bar((i?'B':'A')+' · '+s,...v[s]))).join('')}</div>`;
  action('groups').onclick=()=>{one('.wx-stack').hidden=!one('.wx-stack').hidden;action('groups').setAttribute('aria-expanded',!one('.wx-stack').hidden)};
  show(data[0].all<data[1].all?'Ranking reversed':data[0].all===data[1].all?'Overall tie':'A ahead overall','Easy share · A '+a+'%, B '+b+'%   /   A leads within each group');
});

metrics({
  id:'first-click-recovery',title:'First click and later recovery',fields:[
    range('Right first clicks',2,18,12,' of 20','Two groups with different starting paths.'),
    range('Recovery among wrong starts',0,100,50,'%','Whole attempts are rounded for this exercise.',10)],
  refs:[m('first-click','First clicks and task completion'),measures],related:['information-scent','funnel'],
  why:'A good first choice helps someone start on the right path. Checking what happens afterward reveals whether a wrong turn is recoverable and whether a correct start still leads to a dead end.',
  watch:'Increase recovery while keeping the number of correct starts fixed. Inspect all four possible outcomes.',
  limit:'This is a synthetic association. Neither a first-click score nor the observed difference between two groups proves what caused the final outcome.',
  apply:'Define every acceptable first destination before the task. Record initial choice and eventual completion separately, including corrected wrong turns.',
  check:'Verify all four cells against session records. Confirm starting counts sum to all attempts and corrected turns count as eventual completions only.',
  note:['Can a poor start end well?','The first-click method compares an initial destination against predefined correct paths. Here exactly one correct start fails and an adjustable fraction of wrong starts recover. The values illustrate bookkeeping, not a population prediction.']
},({v:[right,recovery],box,action,one,show})=>{
  const other=20-right,rescued=Math.round(other*recovery/100),done=right-1+rescued;
  box.innerHTML=`<div class="wx-columns">${bar('Correct start',right,20)}${bar('Completion',done,20)}</div>
    ${button('cells','Inspect paths','aria-expanded="false"')}<div class="wx-note" hidden>Right start · ${right-1} finished, 1 failed<br>Wrong start · ${rescued} recovered, ${other-rescued} failed</div>`;
  action('cells').onclick=()=>{one('.wx-note').hidden=!one('.wx-note').hidden;action('cells').setAttribute('aria-expanded',!one('.wx-note').hidden)};
  show('','Recovery setting '+recovery+'%   /   rounded count '+rescued+' of '+other+' wrong starts');
});

metrics({
  id:'error-opportunities',title:'Errors per opportunity',fields:[
    range('Attempts',5,20,10,'','Each person sees the same number of fields.'),
    range('Required fields',2,8,4,'','Each required field is checked once at first submission.'),
    range('Incorrect fields',0,10,5,'','One person can make errors in several fields.')],
  refs:[['MeasuringU · Quantitative usability tests (PDF)','https://measuringu.com/wp-content/uploads/2017/05/QuantitativeUsabilityTestOnline.pdf#page=70'],measures],
  related:['errors','benchmark'],
  why:'Five wrong fields across ten short forms mean a different exposure than five across ten long ones. A field-level rate and a person-level rate answer separate questions.',
  watch:'Keep the number of errors fixed. Switch between clustered and spread errors. Compare affected people and failed opportunities.',
  limit:'The denominator must reflect actual opportunities. Optional and skipped fields, multiple retries and different error severities need explicit rules.',
  apply:'Define one observable error and its opportunity before recording. Keep error counts per field separate from the number of people affected.',
  check:'Count one outcome per eligible first submission and verify the denominator. Reassign the same errors to fewer people and confirm which rate changes.',
  note:['How many chances were there to make a mistake?','This grid assumes every participant sees every required field and contributes one first submission. A cross means an incorrect field in that attempt. Neither the placement nor the counts are observed data.']
},({v:[n,k,errors],box,action,one,show})=>{
  let spread=false;
  box.innerHTML=button('spread','Spread errors','aria-pressed="false"')+'<div class="wx-columns"></div><small></small>';
  function paint(){
    const affected=spread?Math.min(n,errors):Math.ceil(errors/k);
    one('.wx-columns').innerHTML=bar('Incorrect fields',errors,n*k)+bar('People affected',affected,n);
    one('small').innerHTML=Array.from({length:n},(_,i)=>chip(Array.from({length:k},(_,j)=>(spread?j*n+i:i*k+j)<errors?'×':'·').join(' '))).join(' ');
    action('spread').setAttribute('aria-pressed',spread);
    show('','First submissions '+n+'   /   opportunities '+(n*k)+'   /   × incorrect, · correct');
  }
  action('spread').onclick=()=>{spread=!spread;paint()};paint();
});

metrics({
  id:'difficulty-vs-performance',title:'Perceived ease vs completion',fields:[
    pick('Attempt','Correct answer|Wrong destination|Gave up',1,'Compare the result with how the task felt.'),
    range('Ease rating',1,7,6,' of 7','A single illustrative rating immediately after the task.')],
  refs:[measures,context],related:['research-question','sus-score'],
  why:'A person can find a flow easy and still land at the wrong result. Keeping perception and task accuracy side by side makes that disagreement visible.',
  watch:'Start with a high ease rating and the wrong destination. Reveal the attempt. Change only the rating and compare what remains true.',
  limit:'The rating reflects a single experience. It does not measure overall usability, diagnose the cause or reveal how often the mismatch occurs.',
  apply:'Collect a consistent post-task ease rating separately from a predefined success criterion. Preserve the observed endpoint before asking follow-up questions.',
  check:'Inspect easy failures and difficult successes. Verify that changing a rating never overwrites the task outcome or vice versa.',
  note:['What would a satisfaction score hide?','Benchmark guidance distinguishes task completion from perceived ease. This synthetic exercise uses a simple seven-point response and a known target route. It does not administer or validate a questionnaire.']
},({v:[attempt,rating],box,one,action,show})=>{
  box.innerHTML=`<div class="wx-columns">${display('Ease',rating+' / 7')}${display('Outcome',attempt?'Failed':'Passed')}</div>
    ${button('inspect','Inspect endpoint','aria-expanded="false"')}<p class="wx-note" hidden>Goal · Cedar. Actual · ${['Cedar','Beacon','no selection'][attempt]}.</p>`;
  action('inspect').onclick=()=>{one('p').hidden=!one('p').hidden;action('inspect').setAttribute('aria-expanded',!one('p').hidden)};
  show('','Attempt · '+['correct','wrong destination','abandoned'][attempt]+'   /   ease '+rating+'   /   independent fields');
});

metrics({
  id:'severity-review',title:'Usability issue severity',fields:[
    range('Observed cases',1,10,2,' of 10','Count observed events in a fixed fictional set.'),
    pick('Impact','Brief pause|Workaround|Blocked',2,'What happens to the person trying the task?'),
    pick('Persistence','First encounter|Every visit',1,'Can a returning user bypass the problem?')],
  refs:[nn('how-to-rate-the-severity-of-usability-problems','Severity ratings'),study],
  related:['heuristic','evidence'],
  why:'A rare blocker can matter more than a frequent hesitation. Describing recurrence, consequence and persistence separately makes a priority decision easier to challenge.',
  watch:'Compare a one-time hesitation seen ten times with a repeat blocker seen once. Record a provisional judgment and inspect its supporting observations.',
  limit:'The panel offers no universal priority formula. Small qualitative samples cannot estimate incident rates. Accessibility barriers may affect people missing from the sample.',
  apply:'Record frequency in the observed sessions, impact on task completion and whether the issue persists. Preserve dissent and accessibility concerns in the priority decision.',
  check:'Have reviewers judge the same trace independently. Compare interpretations, document missing contexts and retest the actual blocker after a fix.',
  note:['Should every frequent issue be fixed first?','Nielsen’s severity framework separates frequency, impact and persistence. The choice buttons record an illustrative reviewer judgment. No numeric weighting or prevalence estimate is implied.']
},({v:[n,impact,persistent],box,all,show})=>{
  const text=['Brief pause','Needs workaround','Cannot finish'][impact],when=persistent?'every visit':'first visit';
  box.innerHTML=`<div class="wx-tile"><b>${text} · ${when}</b><p>${n} of 10 observed cases</p></div>
    <div class="wx-row">${['Investigate','Plan a fix','Block release'].map((s,i)=>button(i,s)).join('')}</div>`;
  const paint=label=>show(label,'Recorded '+n+' / 10   /   impact · '+text+'   /   recurrence · '+when);
  all('button').forEach(b=>b.onclick=()=>{all('button').forEach(x=>x.setAttribute('aria-pressed',x===b));paint('Reviewer choice · '+b.textContent)});
  paint('No priority assigned');
});

g.pairs.push(
  ['study-allocation','counterbalance','Choose groups or change the order?','Check who sees both designs before comparing the first and second attempts.'],
  ['research-question','difficulty-vs-performance','Did it work or feel easy?','Separate the observed endpoint from the report about ease.'],
  ['task-time','median-duration','Who is included and how is time summarized?','Choose the eligible attempts before deciding how to summarize their duration.'],
  ['response-bias','success-interval','Representation or precision?','Compare missing groups with uncertainty under an independent sampling model.']
);
})();
