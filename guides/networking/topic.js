(() => {
const title="Multiplayer & networking",description="Trace matchmaking, room changes and game updates. Pause on a lost packet or replay a late move.";
const prediction=['Gabriel Gambetta · Prediction and reconciliation','https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html'];
const interpolation=['Gabriel Gambetta · Entity interpolation','https://www.gabrielgambetta.com/entity-interpolation.html'];
const rewind=['Gabriel Gambetta · Lag compensation','https://gabrielgambetta.com/lag-compensation.html'];
window.atlas({title,description,animated:true,scope:'Local deterministic timeline models with simulated packets. No sockets or real player data. Time in each lane is simulation time. The models use simplified clocks, synthetic ratings and illustrative policies. Treat the figures as worked examples. Test performance on your own traces.',chapters:[
['Local input',['Client/Wait,Predict,Reconcile','One-way delay/0 300 10/ ms','Rejected command/0 10//Zero accepts every move.','Command interval/60 200 10/ ms'],
[prediction,['Gambetta · Authoritative servers','https://www.gabrielgambetta.com/client-server-game-architecture.html']],
'An acknowledgment covers a prefix','Each numbered input moves one step except the rejected command. The server sends its position and last processed sequence. Reconciliation starts from that position and reapplies only later inputs. The lowest lane shows exactly those outstanding inputs.','Reject command four. Compare the local and server markers after the last reply arrives.',[
['authority','Wait for the server',[0,140,0,120],'Waiting for confirmed state keeps the display aligned with accepted commands, at the cost of a round trip before first movement.','Two players with different delays feel different control response.','Count outstanding inputs before the first local step.','Show the same movement input on the client and authoritative server. Keep prediction off. Log sequence numbers and verify when each acknowledged step first appears.'],
['prediction','Client prediction',[1,150,4,120],'The client applies each input immediately using a local movement rule. This hides the round trip for the controlled avatar.','Prediction alone keeps a step the server refused.','Check for a one-step disagreement at the finish.','Predict local motion on the input frame. Keep the server authoritative. Introduce a conflicting movement limit and display the gap between predicted and confirmed positions.'],
['reconciliation','Server reconciliation',[2,150,4,120],'Restoring the confirmed position then replaying unacknowledged commands keeps newer moves while removing a refused step.','Replaying a confirmed command applies it twice. Different movement rules can create repeated corrections.','Pause when the rejected input turns red in the reply strip.','Apply the authoritative position for the last acknowledged input. Replay later local commands once in order. Force a correction and verify convergence after all acknowledgments.']]],
['Remote actors',['Display/Hold,Interpolate,Extrapolate','Snapshot interval/50 250 10/ ms','Extra buffer/0 400 10/ ms','Arrival jitter/0 160 10/ ms','Drop every/0 8//Zero delivers all updates. One drops every update after initialization.'],
[interpolation,['Glenn Fiedler · Snapshot interpolation','https://gafferongames.com/post/snapshot_interpolation/']],
'Render between known states','The sender reverses direction halfway through a run. Samples take 80 ms plus a repeating nonnegative delay. Hold uses the latest received sample. Interpolation renders 80 ms plus the extra buffer behind real time, holding at the edge if the next sample is missing. Extrapolation extends the last velocity for at most 250 ms.','Drop every third update and increase jitter. Check the reversal, then trade added delay for fewer stalls.',[
['snapshots','Snapshot delivery',[0,180,60,80,0],'Discrete state samples need fewer updates than rendering a frame at every display refresh.','Holding each position until the next arrival makes the actor jump.','Compare received dots with gaps in the strip.','Plot remote snapshots by sender time and arrival time. Hold the route fixed and delay one packet. Verify that an older arrival cannot replace a newer displayed state.'],
['interpolation','Interpolation buffer',[1,110,180,50,0],'Displaying a short distance in the past often gives the renderer samples on either side of its target time.','Late or missing packets leave no upper sample. More buffer also makes opponents appear farther behind.','Watch the buffer status and the marker at the turn.','Interpolate remote actors between timestamped states. Keep the packet trace fixed. Show the added delay and demonstrate the fallback when the buffer runs out.'],
['extrapolation','Bounded extrapolation',[2,130,0,70,4],'Extending the last measured velocity can keep movement continuous while waiting for the next update.','A sudden reversal sends the estimate the wrong way. Long extrapolation increases the miss.','Compare the amber estimate to the true position at the turn.','Extrapolate remote motion for a bounded interval. Keep the actual trajectory intact. Drop an update near a turn and measure the correction when data resumes.']]],
['Late inputs',['Policy/Wait,Guess,Rollback','Late by/1 8/ frames','Turn at/3 10/ frame','History/0 10/ frames'],
[['GGPO · Rollback SDK','https://www.ggpo.net/'],['GGPO · Developer guide','https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md?plain=1']],
'Replay a deterministic turn','The actor advances one unit per frame, then reverses. A single delayed turn event arrives after the selected number of frames. Waiting stalls the simulation. Guessing keeps moving right. Rollback restores the frame before the turn and recomputes through the current frame. Frame N means that inputs 0 through N−1 have run. The turn changes the input at its numbered frame. The history control counts saved pre-input states.','Set history just below the delay, then match it. Watch how many speculative frames can be repaired.',[
['input-delay','Waiting for input',[0,5,7,6],'A stall avoids advancing without a required input. In this example the whole timeline resumes late.','Waiting can produce a visible freeze. A fixed input delay would instead shift every input by a planned amount.','Watch for a stationary marker as the turn approaches.','Hold simulation at a missing input while preserving frame order. Mark the blocked frame and verify that it runs exactly once after the command arrives.'],
['guess','Repeat last input',[1,5,7,6],'Using the previous direction guesses correctly during continuous movement.','When the turn arrives, changing direction alone leaves the distance already traveled uncorrected.','Look for parallel paths after the arrival.','Repeat the last remote input while waiting. Keep confirmed frames intact. Introduce a delayed reversal and mark the first and last incorrect predictions.'],
['rollback','Rollback and resimulation',[2,5,7,6],'Restoring an earlier state and running the corrected inputs forward can recover the same result as on-time play.','A short history prevents recovery. Replayed sounds or particles need deduplication.','Pause at the correction and count the orange frames.','Restore the state immediately before the first wrong input and replay in frame order. Keep confirmed history intact. Match an on-time reference run and show each effect only once.']]],
['Hit registration',['Test time/Arrival,Full rewind,Capped rewind','Upstream/0 300 10/ ms','View age/0 250 10/ ms','History cap/0 500 10/ ms','Target speed/100 600 25/ px per s'],
[rewind,interpolation],
'Which position gets tested?','The target moves at constant speed. A perfectly centered shot uses the displayed center. Its age at arrival includes both the displayed delay and upstream travel. A historical query samples an earlier position. The hit radius is 18 diagram pixels.','Hold upstream delay constant and increase view age until the capped test misses. Compare with full rewind.',[
['arrival','Arrival-time test',[0,120,100,150,400],'Checking the current target avoids storing historical positions.','A shot centered on the shooter’s display can miss a moving target by the time it arrives.','Compare the crosshair with the arrival marker.','Test a moving target at the instant the server receives the shot. Preserve the aim point and show the distance between that position and the earlier view.'],
['lag-compensation','Lag compensation',[1,120,100,150,400],'Reconstructing target position at the displayed time can match what the shooter saw.','A late hit may feel unfair to a target that has already moved behind cover. Real tests require validated timing.','Look for the test circle returning to the crosshair.','Query bounded authoritative history at the validated shot time. Keep current world state intact. Compare the hit result with an arrival-time test and verify restoration.'],
['rewind-cap','Rewind budget',[2,170,140,150,400],'Capping the lookback limits how far a late action can reach into history.','Excess delay stays uncompensated beyond the cap. A single budget cannot guarantee fairness.','Raise the cap until the residual gap fits the target.','Apply a maximum rewind time to the same shot and target path. Compare the remaining spatial error against full rewind for delays just below and above the cap.']]]],
paint(k,s,[mode,b,d,e,f],t){
 const {head,foot,word,box,line,oval,teal,rust,ink,gold}=k;
 const lane=(name,y,x,color)=>{word(name,24,y+6,17,ink,650,'left',144);line([[179,y],[686,y]],'#bfcac6',3);oval(x,y,15,15,color,'white',3);oval(x,y,5,5,'white')};
 const strip=(i,n,color,label)=>{const w=648/n;box(36+w*i,328,w-3,36,color,4);if(label!=null)word(label,35+w*(i+.5),352,16,'white',650,'center',w-5)};
 const ms=t*1000+1e-6,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 if(s.chapter===0){
 const now=ms%(10*e+2*b+750),x=n=>188+n*48;
 const {sent,server,ack,confirmed,shown,pending}=window.guide.models.commands(mode,b,d,e,now);
 head(s.title,'RTT '+2*b+' ms · '+Math.floor(now)+' ms');
 lane('Local display',110,x(shown),rust);lane('Server',181,x(server),teal);lane('Last reply',252,x(confirmed),ink);
 word('Command sequence · amber awaits reply',36,310);
 for(let i=1;i<=10;i++)strip(i-1,10,i<=ack?i===d?rust:teal:i<=sent?'#99661b':'#95a4a8',i);
 foot('Confirmed through #'+ack,pending.length+(mode===2?' replayed':' outstanding'));
 }else if(s.chapter===1){
 const now=ms%3700,pos=u=>210+Math.max(0,1-Math.abs(1-u/1600))*370,received=[0],at=now-80-d;
 head(s.title,Math.round(now)+' ms · source clock');
 for(let i=1;i*b<=now;i++){
 const dropped=f&&i%f===0,got=i*b+80+e*((i*7)%11)/10<=now;
 if(!dropped&&got)received.push(i*b);
 oval(180+i*b*.134,345,Math.min(7,b*.05),7,dropped?rust:got?teal:gold);
 }
 const last=received.at(-1),prev=received.at(-2),hi=received.find(n=>n>=at),lo=received.filter(n=>n<=at).at(-1)??0;
 const bracket=hi!=null&&hi>lo;
 const buffered=bracket?pos(lo)+(pos(hi)-pos(lo))*(at-lo)/(hi-lo):pos(lo);
 let p=pos(last),state='Latest sample';
 if(mode===1){p=buffered;state=bracket?'Interpolating':'Buffer edge'}
 if(mode===2&&prev!=null){p+=Math.min(now-last,250)*(p-pos(prev))/(last-prev);state='Projecting'}
 lane('True position',92,pos(now),teal);lane('Last sample',153,pos(last),ink);
 lane('Buffered',214,buffered,'#967024');lane('Displayed',275,p,rust);
 word('Buffer target · '+(d+80)+' ms behind',180,320,15);
 word('Packets',24,350);word('Green received · red lost · gold in flight',180,390,16);foot(state,'Gap '+Math.abs(p-pos(now)).toFixed(1)+' px');
 }else if(s.chapter===2){
 const n=Math.floor(ms/250)%23;
 const {arrival,onTime,shown,replayed,stalled,states}=window.guide.models.turn(mode,b,d,e,n);
 const X=v=>440+v*12;
 head(s.title,'Frame '+n+' · arrives at '+arrival);
 lane('On time',102,X(onTime),teal);lane('Simulated',174,X(shown),rust);
 word(mode===2?'Saved states':'Turn input',24,247,17,ink,650);
 if(mode===2){
   for(let j=0;j<10;j++){
     const x=180+j*48,saved=states[j];
     box(x,221,41,38,saved?teal:j<e?'#c9d8d6':'#e9dfd0',5);
     word(saved?.frame??'–',x+20,247,16,saved?'white':ink,600,'center');
   }
 }else word(n>=arrival?'Received at '+arrival:n<d?'Due at '+d:stalled?'Blocked · waiting for frame '+d:'Still predicting right',181,247,18,rust);
 word(mode?'Orange · incorrect guesses before arrival':'Gold · stalled wall-clock frames',36,306);
 for(let i=0;i<22;i++)strip(i,22,i>=n?'#6a7c7c':i>=d&&i<arrival?mode?rust:'#977847':teal,i);
 foot(n<d?'Moving right':n<arrival?mode?'Predicting right':'Waiting':replayed?'Replayed '+replayed+' frames':mode===2?'History exhausted':'Turn received','Gap  '+Math.abs(shown-onTime)+' units');
 }else{
 const age=b+d,rewound=mode===0?0:mode===1?age:Math.min(e,age),gap=(age-rewound)*f/1000,X=260+gap;
 head(s.title,'State age '+age+' ms');
 lane('Seen at shot',114,260,ink);lane('At arrival',193,260+age*f/1000,teal);lane('Test position',272,X,rust);
 line([[260,81],[260,306]],ink,1.5);oval(X,272,18,18,null,rust,2);
 const earliest=260+Math.max(0,age-e)*f/1000;
 line([[earliest,220],[earliest,305]],'#9c611c',3);
 word('Gold marker · bounded rewind of '+Math.min(age,e)+' ms',177,326,16);
 const elapsed=(t*250)%(b+350);
 box(179,342,420,10,'#d7dcdb',5);box(179,342,420*(b?Math.min(1,elapsed/b):1),10,teal,5);
 word('Shot',179,381);word('Server receives · '+b+' ms later',600,381,16,ink,600,'right');
 foot((gap<=18?'Hit':'Miss')+' · '+gap.toFixed(1)+' px error','Rewound '+rewound+' ms');
 }
}});
})();
