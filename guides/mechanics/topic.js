(() => {
const title="Game mechanics & systems design",description="Replay the same choices under different rules. Test tradeoffs, chain reactions and shared goals.";
const mda=['Hunicke, LeBlanc and Zubek · Mechanics, dynamics and aesthetics','https://users.cs.northwestern.edu/~hunicke/pubs/MDA.pdf'];
const flow=['Machinations · Framework basics','https://machinations.io/docs/framework-basics'];
window.atlas({title,description,scope:'Original tabletop experiments. Use the buttons under the board. Changing a rule replays your choices. Comparing within a game runs the same inputs on both sides. Unavailable actions are counted as blocked. Motivation is a hypothesis to test with players.',chapters:[
['Core loops',['Yield/1 6','Build cost/2 12','Upgrade per build/0 4','Build limit/1 8'],
[mda,flow],'Close the loop','Collect adds material. Build spends it, increases the completed count and optionally improves the next collection. A cap stops further construction. The duration of a cycle depends on decisions and leftover material.','Count actions to the first and second builds. Check the effect of spending surplus material immediately.',[
['core-loop','Collect and build',[2,6,0,4],'A repeated action, visible resource and reachable goal make the next decision legible.','An unchanging cycle can become busywork once its pattern is understood.','Collect until Build unlocks.','Build a collect-and-spend loop with a visible goal. Keep yield fixed. Verify that Build unlocks at the exact cost and deducts the resource once.'],
['positive-feedback','Reinforcing feedback',[2,8,2,6],'A completed structure improves future collection. Success reduces the number of actions needed for the next build.','Fast compounding can erase later choices.','Compare the effort of the first and fourth builds.','Let each structure increase future collection yield. Keep the build cost fixed. Compare actions to the first and fourth builds and test a cap if the loop accelerates too far.'],
['bottleneck','Progression bottleneck',[1,11,1,3],'A costly first milestone stretches the preparation phase and makes a later yield increase noticeable.','Repeated mandatory actions can delay the first meaningful decision.','Count the opening clicks before the payoff.','Reduce the time to the first upgrade by changing only its cost. Preserve collection yield and count how many actions occur before the first payoff.']]],
['Emergent rules',['Wind/Left,Still,Right','Spread/Adjacent,Diagonal too','Break column/0 8//Zero leaves the forest unbroken.','Burn duration/1 4/ turns'],
[mda,['Wolfram MathWorld · Cellular automaton','https://mathworld.wolfram.com/CellularAutomaton.html']],
'Local rules produce global shapes','A burning tree ignites eligible neighbors simultaneously. Wind blocks spread against its direction. A cleared column has no fuel. Clearing the starting column moves the initial ignition one cell left. Burned cells never regrow. This abstract puzzle makes no physical prediction.','Run five turns. Remove one connection rule and repeat from the same seed.',[
['emergence','Emergent spread',[1,0,0,2],'Four local neighbors produce a diamond front without a scripted shape.','Small rule changes alter the whole pattern. Diagonal neighbors can bypass corners.','Advance twice and check the corners.','Update the grid simultaneously from the four adjacent cells. Use one fixed seed tile and verify the spread reaches the expected distance without a scripted shape.'],
['wind','Directional constraint',[2,1,0,3],'Blocking propagation against the wind makes the pattern one-sided.','A hard rule makes upstream cells perfectly safe in this puzzle.','Compare left and right reach from the starting tile.','Block spread against the wind while keeping the seed and tick rate fixed. Compare left and right reach after the same number of turns.'],
['firebreak','Breaking a chain',[2,1,6,2],'An empty column disconnects two clusters because this rule can only reach the next cell.','A longer jump or a second ignition can bypass the barrier.','Advance until the leading edge stops, then ignite the other side.','Place an empty column across the spread path. Keep neighbor rules unchanged. Verify that the front stops and a separate ignition still works on the far side.']]],
['Risk and reward',['Failure chance/0 100 5/%','Gain on success/1 12','At risk/0 100 10/%','Opening cargo/1 30','Draw seed/1 99//Same seed and attempt number give the same roll on both sides.'],
[['Williams and colleagues · Balancing risk and reward','https://gamestudies.org/1101/articles/williams_nesbitt_eidels_elliott'],mda],
'Compare one more action against stopping','Bank moves all cargo to safety. Try again gains the stated amount on success and loses a rounded fraction of exposed cargo on failure. Expected change equals success probability times gain minus failure probability times loss. An attempt rolls 1 to 100. Rolls at or below the failure percentage lose cargo. The seed fixes the sequence for a fair comparison. Banking consumes no roll.','Find a positive expected change and play ten times. Compare actual outcomes to the one-step average.',[
['risk','Push your luck',[25,5,100,8,7],'As exposed cargo grows, the same failure chance puts more at stake. Banking locks in the current reward.','A positive average can still produce a loss on the very next turn.','Watch the expected change as cargo grows.','Offer a choice to bank cargo or continue. Keep the failure rate fixed. Show the largest possible loss and verify that banked cargo survives a bad roll.'],
['insurance','Partial loss',[40,5,40,12,7],'Keeping some cargo after failure softens the downside of exploration.','When the loss approaches zero, banking can cease to matter.','Compare the loss amount before and after banking.','Retain part of the unbanked reward on failure. Replay the same rolls and decisions. Compare losses with insurance off and verify that protected cargo is unchanged.'],
['break-even','Break-even decision',[50,8,100,8,7],'Equal odds with equal gain and loss put the opening decision at zero expected change.','Averages omit goals, uncertainty tolerance and the number of attempts left.','Change just the cargo by one unit.','Show the expected change from one more attempt. Keep the reward and odds fixed. Vary exposed cargo across the break-even point and verify that the sign changes.']]],
['Player motivation',['Available paths/1 3','Personal target/2 10','Feedback/At goal,Each move','Shared progress/0 3/ steps'],
[['Ryan, Rigby and Przybylski · Motivational pull of video games','https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf'],['Player Experience of Needs Satisfaction','https://selfdeterminationtheory.org/player-experience-of-needs-satisfaction-pens/']],
'Ask about experience after play','Self-determination research distinguishes autonomy, competence and relatedness. The three routes give one, two or three steps. Overshooting gives zero. The team goal is twice the personal goal and a fictional partner contributes on each move. Each participant contributes up to one personal goal. If you finish first, wait for the other participant. There is no psychological score.','Ask a player to explain a decision, identify an improvement and describe the partner’s role. Compare answers across versions.',[
['autonomy','Meaningful choice',[3,8,1,0],'Different step sizes create room to plan an exact finish. Choice can support a feeling of agency.','If the largest step always wins, the extra buttons may offer little meaningful choice.','Try reaching the target without overshooting.','Offer several viable step sizes for the same exact-finish goal. Keep the target fixed. Observe the routes players choose and ask which decisions felt self-directed.'],
['competence','Competence feedback',[2,7,1,0],'Immediate progress helps a player connect a choice with its outcome.','A progress meter can reveal distance without teaching the underlying rule.','Switch the feedback off and try an exact finish.','Vary feedback timing on the same challenge. Keep moves and difficulty fixed. Track when players correct mistakes and ask what helped them understand their progress.'],
['relatedness','Shared goals',[3,9,1,2],'Visible contributions can make another participant relevant to a common goal.','An automated partner cannot establish that real players feel connected.','Compare partner and personal progress on each move.','Show both players’ contributions to one shared goal. Keep the total work constant. Verify that both contributions count and ask real pairs how the feedback affected cooperation.']]]],
setup(st){return window.guide.play(st)},
paint(k,s,[a,b,d,e,seed],t,st){
 const {box,word,head,foot,oval,teal,rust,ink,gold}=k,r=st.run;
 head(s.title,'Turn '+r.n+(r.blocked?' · '+r.blocked+' blocked':''));
 function meter(y,label,value,max,color){
 word(label,40,y,20);word(value+' / '+max,673,y,21,ink,700,'right');
 box(40,y+16,633,26,'#dcded3',9);box(40,y+16,633*Math.min(1,value/max),26,color,9);
 }
 switch(s.chapter){
 case 0:
 for(let i=0;i<e;i++){let x=54+i*80;box(x,103,50,45,i<r.built?teal:'#dcded3');k.line([[x-4,106],[x+25,80],[x+54,106]],i<r.built?rust:'#95a9a4',6)}
 meter(215,'Stock / next cost',r.stock,b,teal);meter(312,'Structures',r.built,e,rust);
 word('First build in '+(Math.ceil(b/a)+1)+' actions    ·    Yield after one build  '+(a+d),40,390,16,ink,600);
 foot('Collect +'+(a+r.built*d),'Upgrade +'+d+' per build');break;
 case 1:
 r.grid.forEach((v,i)=>{let x=45+i%9*36,y=65+Math.floor(i/9)*36;box(x,y,32,32,v===-2?'#ded2ba':v===-1?ink:v?rust:teal,5);if(v>0)word(v,x+16,y+22,16,'white',600,'center')});
 ['Tree','Burning','Spent','Cleared'].forEach((n,i)=>{box(424,114+i*51,28,28,[teal,rust,ink,'#ded2ba'][i],4);word(n,475,135+i*51,20)});
 word(['← Wind','Still air','Wind →'][a]+' · '+(b?'8':'4')+' neighbors',423,353,17,ink,600);
 word('Fuel left   '+r.grid.filter(v=>v===0).length,423,382,16,teal);
 foot(['← Wind','Still air','Wind →'][a],(b?'8':'4')+' neighbors · '+e+' turns');break;
 case 2:{
 const loss=Math.round(r.cargo*d/100),net=(b*(100-a)-a*loss)/100;
 word('Exposed cargo',62,114,21);word(r.cargo,62,185,59,teal);word('Banked',424,114,21);word(r.bank,424,185,59,ink);
 box(60,239,600,45,teal,5);box(60,239,6*a,45,rust,5);
 word(a+'% lose '+loss,60,322,19,rust);word((100-a)+'% gain '+b,660,322,19,teal,600,'right');word('Seed '+seed+'   /   '+r.draws+' attempts   /   '+(r.roll?'Last roll '+r.roll:'No active roll')+'   /   '+d+'% exposed',60,379,17,ink,600);
 foot('Expected change  '+net.toFixed(2),'Protected  '+r.bank);break}
 case 3:
 const show=d||r.person===b;
 if(show){meter(128,'Personal route',r.person,b,teal);if(e)meter(266,'Combined route',r.person+r.team,2*b,rust);else word('Solo challenge',40,280,25)}
 else word('Progress revealed at the finish',40,202,26);
 word(a+' choices    ·    '+(e?'Partner moves '+e+' per turn':'Solo')+'    ·    '+(d?'Continuous feedback':'Goal feedback'),40,389,16);
 foot(a+' route choices · target '+b,e?'Partner +'+e+' / move':'Solo');
 }
}});
})();
