// Simulated score reports. Rating inference and choosing a matchup are separate.
(() => {
  const g=window.guide,m=g.models;
  const {tile,gray,amber}=g.netInk;
  const elo=['Carnegie Mellon · Expected score and Elo update','https://www.stat.cmu.edu/cmsac/football/2-elo-intro.html'];
  const glicko=['Mark Glickman · The Glicko system (PDF)','https://www.glicko.net/glicko/glicko.pdf'];
  const glicko2=['Mark Glickman · The Glicko-2 system (PDF)','https://www.glicko.net/glicko/glicko2.pdf'];
  const sign=value=>(value>0?'+':'')+value.toFixed(1);
  m.eloSeason=([mode,initial,gain,opponent],games)=>{
    // A different opponent with the specified rating in every fixture.
    const scores=[1,1,1,.5,0,1,0,0,1,.5,1,0];
    const record=[];
    let rating=initial,carry=0;
    for(let i=0;i<games;i++){
      const expected=1/(1+10**((opponent-rating)/400));
      const k=mode===2&&i<4?2*gain:gain;
      const change=k*(scores[i]-expected);
      carry+=change;
      if(mode!==1||i%4===3){rating+=carry;carry=0}
      record.push({rating,expected,change,k,carry});
    }
    return {scores,record,rating,carry};
  };
  g.networkLesson({
    group:'Updating ladder scores',start:'elo',
    question:'Why can two wins earn different rating changes?',
    selector:'Update',choices:['After each game','Every four games','Fast placements'],
    controls:['Start rating/1200 1800 10','Gain K/4 48 2','Opponents/1200 1800 10'],
    defaults:[1450,24,1550],last:12,step:.48,label:i=>'Game '+i,inspect:5,model:m.eloSeason,
    links:[elo,glicko],
    heading:'Subtract what was expected from what happened',
    evidence:'In this logistic Elo example a win scores one, a draw half and a loss zero. Expected score is 1 ÷ (1 + 10 raised to the opponent’s rating advantage divided by 400). Multiply the difference between result and expectation by K. The four-game batches and doubled initial K are illustrative policies. Each opponent is a new player of the chosen rating, so their own updates never feed back into the trace.',
    experiment:'Match both starting ratings at 1500 and set K to 24. A first win earns 12 points in ordinary Elo. Step through the second win and the draw in game four. Compare when the batched total appears.',
    rows:[
      ['elo','Elo rating update','A win against a favorite earns more than a win against a weaker opponent. The expected score accounts for how surprising the result was.','With a fixed K, the same prediction error gives a veteran and a newcomer the same change. A high K makes scores more volatile.','Watch the second win earn less than the first.','Compute logistic Elo from pre-game ratings and a fixed K. Keep result handling consistent. Verify a draw between equals changes neither rating and an upset awards more than an expected win.'],
      ['batch-rating','Rating periods','Processing results together keeps each prediction tied to the same starting estimate until the period closes. Order within that period cannot affect the total here.','Several surprises can accumulate against an outdated estimate. The ladder stays still until publication.','Watch pending points disappear into the score at games four and eight.','Batch a block of games using frozen pre-period ratings. Keep the outcome weights unchanged and permute the same records to verify the block total.'],
      ['placement-gain','Placement match gain','A larger early K moves a new player away from an inaccurate starting score faster when outcomes agree.','An unrepresentative streak can overcorrect. Game count alone says little about remaining uncertainty.','Compare the height of the first four changes with ordinary Elo. Then inspect K in game five.','Use a higher gain for provisional games only. Preserve expected-score calculation. Check the first game after the provisional period and replay a losing streak.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line,oval}=k;
      const {scores,record,rating,carry}=m.eloSeason(v,n),current=record.at(-1);
      const x=i=>85+49*i;
      // At most 10.5 K points of wins and at most 5.5 K points
      // of losses including double-weight early games.
      const y=r=>183-(r-v[1])*92/(v[2]*11);
      head(s.title,'Game '+n+' of 12');
      word('Rating relative to start',32,77,16,ink,600);
      word('Rivals  '+v[3],679,77,17,teal,650,'right');
      line([[85,183],[673,183]],'#a7b8b7',2);
      word(v[1],69,189,16,ink,650,'right');
      if(v[0]===1)for(let i=4;i<=12;i+=4)line([[x(i),96],[x(i),275]],gray,3);
      let prev=[85,183];
      oval(...prev,5,5,ink);
      record.forEach(({rating},i)=>{
        const next=[x(i+1),y(rating)];
        line([prev,next],teal,3);oval(...next,6,6,i===n-1?k.gold:teal,ink,1);prev=next;
      });
      scores.forEach((value,i)=>tile(k,x(i+1)-21,287,42,value===1?'W':value===0?'L':'D',i>=n?gray:value===1?teal:value===0?rust:amber,i>=n?ink:paper,35));
      word('Result',33,311,16,ink,650);
      const summary=current?'Expected '+current.expected.toFixed(3)+'    ·    K '+current.k+'    ·    Earned '+sign(current.change):'Step forward to play the first game.';
      word(summary,33,369,18,ink,600);
      foot('Posted rating  '+rating.toFixed(1),'Pending  '+sign(carry));
      return 'Posted rating '+rating.toFixed(1)+'. Pending '+sign(carry)+'. '+summary;
    }
  });

  // Both systems use natural log odds internally. The Glicko case is
  // algebraically equivalent to scaling by q=ln(10)/400 on entry and exit.
  m.glickman=([mode,rd,thirdRD,sigma,tau],idle=0)=>{
    const scale=mode?173.7178:400/Math.log(10),phi=rd/scale;
    const series=[[1400,30,1],[1550,100,0],[1700,thirdRD,0]];
    let info=0,gradient=0;
    const games=series.map(([rating,spread,result])=>{
      const g=1/Math.sqrt(1+3*(spread/scale/Math.PI)**2);
      const e=1/(1+Math.exp(g*(rating-1500)/scale));
      info+=g*g*e*(1-e);
      gradient+=g*(result-e);
      return {rating,spread,result,g,e};
    });
    let vol=sigma;
    if(mode){
      const v=1/info,delta=gradient*v,a=Math.log(sigma*sigma);
      // Solve step 5 by bracketing the volatility root and bisection.
      const f=x=>{
        const z=Math.exp(x),d=phi*phi+v+z;
        return z*(delta*delta-d)/(2*d*d)-(x-a)/(tau*tau);
      };
      let l=a-1,h=a+1;
      while(f(l)<0)l-=1;
      while(f(h)>0)h+=1;
      for(let j=0;j<52;j++){
        const mid=(l+h)/2;
        if(f(mid)>0)l=mid;else h=mid;
      }
      vol=Math.exp((l+h)/4);
    }
    const variance=1/(1/(phi*phi+(mode?vol*vol:0))+info);
    const rating=1500+scale*variance*gradient,after=scale*Math.sqrt(variance);
    const drift=mode?vol*scale:45;
    const now=Math.min(mode?Infinity:350,Math.sqrt(after*after+idle*drift*drift));
    return {games,rating,after,now,vol:mode?vol:null};
  };
  g.networkLesson({
    group:'Rating uncertainty',start:'glicko',
    question:'Why do returning players have an uncertain rating even if they have not lost?',
    selector:'Algorithm',choices:['Glicko','Glicko-2'],
    controls:['Your deviation/40 350 10/ pts','Last rival deviation/30 350 10/ pts',
      'Volatility/0.02 0.4 0.01//Expected fluctuation on the Glicko-2 scale.','Volatility constraint/0.3 1.2 0.1//Larger tau permits the volatility estimate to change more.'],
    defaults:[200,300,.06,.5],model:m.glickman,last:12,step:.55,inspect:10,
    label:i=>i<=3?'Game '+i:i===4?'Posted':'Idle '+(i-4),
    inactive:([mode])=>mode?{}:{3:'Only Glicko-2 tracks volatility.',4:'Only Glicko-2 estimates a change in volatility.'},
    links:[glicko,glicko2],
    heading:'One estimate of strength, another of confidence',
    evidence:'These are Mark Glickman’s three-game worked examples. A player at 1500 beats 1400 and loses to 1550 and 1700. Rating deviation (RD) expresses uncertainty. A high opponent RD reduces the information in a result. The game rows display the expected scores used for updating. We commit all three games together. In later empty periods, Glicko adds 45² to the variance up to RD 350 in this illustration. Glicko-2 instead adds its own updated volatility squared on its internal scale.',
    experiment:'At the defaults inspect the Posted step. The rating should be about 1464, with RD near 151. Then scrub through eight idle periods. The estimate stays put as its uncertainty grows. Raise the last opponent’s deviation and repeat.',
    verify:[
      'Reproduce Glickman’s 1500 example with RD 200, then compare the period result to approximately 1464 and RD 151.4. Verify empty periods grow RD without moving the rating.',
      'Check Glickman’s worked example at volatility 0.06 and tau 0.5. Expect a rating near 1464.06, RD 151.52 and volatility about 0.05999. Confirm empty periods only widen the deviation.'
    ],
    rows:[
      ['glicko','Glicko rating deviation','An uncertain rating can move more in response to results. After a break, a wider deviation records that less is known about current skill.','An inactive player has supplied no new results. Lowering their skill estimate automatically is a different policy.','Raise the last rival’s deviation and see how their loss counts less against you.','Track Glicko rating and deviation separately. Preserve pre-period values for every update. Reproduce the reference period, then verify uncertainty growth during inactivity.'],
      ['glicko-two','Glicko-2 volatility','Volatility estimates how much a person’s strength tends to fluctuate. It changes how quickly the uncertainty grows between rating periods.','A small sample can barely change volatility. A three-game calculation is useful for checking the formula, not for selecting production parameters.','Compare Final at volatility 0.06 and 0.30. Check the deviation separately from the estimate.','Use Glicko-2 for period updates. Preserve internal scale conversions and test against the published example. Verify no-game handling and convergence of the volatility solver.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line,oval}=k,posted=n>=4;
      const {games,rating,now,vol}=m.glickman(v,Math.max(0,n-4));
      const r=posted?rating:1500,d=posted?now:v[1];
      head(s.title,n<4?'Games recorded  '+n:n===4?'Period closed':(n-4)+' idle periods');
      ['Rival','Rival RD','Expected','Result'].forEach((a,i)=>word(a,[93,250,425,600][i],84,16,ink,700,'center'));
      games.forEach(({rating,spread,e,result},i)=>{
        const y=114+i*39,color=i<n?ink:'#65767a';
        word(rating,93,y,17,color,650,'center');word(spread,250,y,17,color,650,'center');
        word(e.toFixed(3),425,y,17,color,650,'center');
        tile(k,546,y-22,108,i<n?result?'Won':'Lost':'Waiting',i<n?result?teal:rust:gray,i<n?paper:ink,31);
      });
      const x=a=>355+(a-1500)*.64;
      word('One RD either way',34,238,17,ink,650);
      word(v[0]?'Volatility  '+(posted?vol:v[3]).toFixed(7):'Idle growth  45² variance each period',686,238,16,teal,650,'right');
      [[1500,v[1]],[r,d]].forEach(([rating,spread],j)=>{
        const y=281+j*71;
        line([[39,y],[677,y]],gray,3);
        box(x(rating-spread),y-9,1.28*spread,18,j?teal:'#9cabb0',9);
        oval(x(rating),y,10,10,j?k.gold:ink,ink,2);
        word((j?'Now  ':'Start  ')+rating.toFixed(1)+' ± '+spread.toFixed(1),x(rating),y+33,16,ink,650,'center');
      });
      foot('Rating  '+r.toFixed(2),'RD  '+d.toFixed(2));
      return 'Rating '+r.toFixed(2)+'. Deviation '+d.toFixed(2)+'. '+(v[0]?'Volatility '+(posted?vol:v[3]).toFixed(7)+'.':'');
    }
  });

  m.teamPrediction=([mode,gap,beta,rd,margin])=>{
    // Two pairs of independent players, each with the same beta and sigma.
    // Integrate the normal density using Simpson's rule on half the interval.
    const sigma=mode?rd:0;
    const spread=2*Math.hypot(sigma,beta),edge=mode===2?margin:0;
    const pdf=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
    function cdf(x){
      const z=(x-gap)/spread,h=Math.min(9,Math.abs(z))/128;
      let s=pdf(0)+pdf(h*128);
      for(let i=1;i<128;i++)s+=pdf(i*h)*(i%2?4:2);
      return Math.max(0,Math.min(1,.5+Math.sign(z)*s*h/3));
    }
    const loss=cdf(-edge),win=1-cdf(edge);
    return {spread,edge,loss,win,tie:Math.max(0,1-win-loss),density:x=>pdf((x-gap)/spread)/spread};
  };
  g.networkLesson({
    group:'Forecasting team outcomes',start:'skill-uncertainty',
    question:'Does a predicted 50–50 match mean everyone has the same skill?',
    selector:'Model',choices:['Performance alone','Uncertain skills','Draw margin'],
    controls:['Team A lead/-18 18 1/ pts/Difference between the two team totals.','Performance noise/1 8 0.5/ pts/Standard deviation per person in one game.',
      'Skill uncertainty/1 8 0.5/ pts/Standard deviation of each skill estimate.','Draw margin/1 10/ pts'],
    defaults:[6,4,5,4],last:80,step:.088,label:i=>'Gap '+(i-40),inspect:41,model:m.teamPrediction,
    inactive:([mode])=>({...(!mode?{3:'This version treats estimated skills as fixed.'}:{}),...(mode!==2?{4:'Only the third model permits draws.'}:{})}),
    links:[['Microsoft Research · TrueSkill overview','https://www.microsoft.com/en-us/research/project/trueskill-ranking-system/'],
      ['Herbrich, Minka and Graepel · Skill, performance and team comparisons (PDF)','https://www.microsoft.com/en-us/research/wp-content/uploads/2007/01/NIPS2006_0688.pdf']],
    heading:'A close forecast can come from uncertainty',
    evidence:'The original TrueSkill paper models individual performance around skill and adds performances within each team. This two-versus-two illustration uses independent normal distributions of equal spread. The performance gap has variance four times the sum of per-person noise variance and skill variance. Colored areas give outcome probabilities. Only the pre-match prediction is shown. Neither the posterior update nor the product’s separate match quality calculation is simulated.',
    experiment:'Set the lead to zero and remove draws. With or without skill uncertainty both forecasts split equally. Compare their widths. Restore a six-point lead, add uncertainty and watch the favorite’s win chance change.',
    rows:[
      ['performance-noise','Match performance variation','A player at a fixed skill level can underperform or overperform on a particular day. Wider variation makes a small lead less decisive.','Treating everyone’s skill as known misses uncertainty about new or returning players.','Raise Performance noise and watch the range of plausible team differences widen.','Forecast two teams from their summed fixed skill estimates and per-game variation. Keep team sizes equal and verify equal totals yield a symmetric forecast.'],
      ['skill-uncertainty','TrueSkill team forecast','Accounting for uncertain skill estimates widens the expected performance difference. A lead in estimated skill becomes less decisive.','Independence is a simplification. Teammates can succeed or fail together, and a close prediction does not guarantee a good match.','Change skill uncertainty with the same performance noise. Watch Team A’s predicted chance.','Estimate a two-team performance difference from independent skill beliefs and match noise. Keep ratings unchanged. Test a zero lead, then swap sides and compare the probabilities.'],
      ['draw-margin','Draw margin','A band of nearly equal performances turns some outcomes into ties. A wider band takes probability from both wins and losses.','The performance scale is abstract. A game with overtime can have no drawn results even when regulation scores are close.','Scrub the gap across zero. Watch which outcomes change to gold.','Set an explicit draw margin in the performance model. Keep team totals fixed. Verify the three probabilities sum to one and larger margins cannot reduce draws.']
    ],
    paint(k,s,v,n){
      const {word,ink,teal,rust,paper,head,foot,box,line}=k;
      const {spread,loss,win,tie,edge,density}=m.teamPrediction(v);
      const x=a=>360+a*4.25,outcome=a=>a>edge?2:a< -edge?0:edge?1:2;
      const gap=n-40,colors=[rust,amber,teal];
      head(s.title,'2 against 2  ·  illustrative');
      word('Difference in team performance',29,80,17,ink,650);
      word('Spread  '+spread.toFixed(2),686,80,16,teal,650,'right');
      const peak=density(v[1]);
      for(let a=-74;a<74;a+=.25){
        const h=140*density(a+.125)/peak;
        box(x(a),243-h,1.18,h,colors[outcome(a+.125)]);
      }
      line([[44,243],[676,243]],ink,2);
      line([[x(gap),95],[x(gap),243]],ink,2);
      k.oval(x(gap),243-140*density(gap)/peak,7,7,paper,ink,2);
      [-60,-40,-20,0,20,40,60].forEach(a=>word(a,x(a),268,15,ink,600,'center'));
      [loss,tie,win].forEach((value,i)=>{
        const x=32+i*223;
        word(['B wins','Draw','A wins'][i],x,312,17,ink,600);
        word((100*value).toFixed(1)+'%',x+203,312,18,colors[i],700,'right');
        box(x,327,203,12,gray,6);
        if(value)box(x,327,203*value,12,colors[i],6);
      });
      word('The cursor tests a possible outcome. The curve is scaled to its peak.',30,380,16);
      const result=!gap&&!edge?'Exact equality has zero probability':['B wins','Draw','A wins'][outcome(gap)];
      foot(result,'Cursor gap  '+gap);
      return 'Team A '+(win*100).toFixed(1)+'%, draw '+(tie*100).toFixed(1)+'%, team B '+(loss*100).toFixed(1)+'%. Gap '+gap+' · '+result+'.';
    }
  });
})();
