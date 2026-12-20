// Exact distributions for a fictional collection. No random seed affects these lines.
// A probability approaching one from below must not turn into a displayed guarantee.
(() => {
  'use strict';
  const {study,field,pct,rate,sources,pairs}=window.guide.bay;
  const {min,max,pow}=Math;
  const rolls=()=>rate('Draws per hour',2,1,8);
  const album=()=>[field('Album size',4,64,12),rolls(),field('Slots filled at start',0,3,1)];
  const uncertain=q=>min(100-1e-10,max(0,100*q));
  const once=(p,n)=>!n?0:p===1?100:uncertain(-Math.expm1(n*Math.log1p(-p)));
  sources({
    coupons:['Amherst College · Coupon collector lab','https://tleise.people.amherst.edu/Math365Spring2014/Labs/CouponCollectorLab.pdf#page=1'],
    couponpaper:['Adler, Oren and Ross · The coupon-collector’s problem revisited','https://oren.ieor.berkeley.edu/pubs/coupon.pdf#page=1'],
    birthday:['University of Houston · Two different birthday matches','https://www.math.uh.edu/~jiwenhe/math3338/talk56.pdf#page=9'],
    urn:['R statistical documentation · Hypergeometric sampling','https://web.mit.edu/r/current/lib/R/library/stats/html/Hypergeometric.html'],
    states:['Purdue · States that can be entered but never left','https://www.cs.purdue.edu/homes/dgleich/nmcomp/lectures/lecture-8.html'],
    conditional:['Cornell · Conditional probability, trees and Bayes’ rule','https://www.cs.cornell.edu/courses/cs2800/2017fa/lectures/lec05-conditional.html'],
    streaks:['Schilling · The surprising predictability of long runs','https://www.csun.edu/~hcmth031/tspolr.pdf#page=3']
  });

  const set=study('Completing an album','coupons couponpaper birthday',
    'Why does the last sticker take so long?',
    'This is the coupon collector problem. With k different stickers in a set of N, the next uniform draw fills a new slot with chance (N − k) ÷ N. The final missing sticker alone takes N draws on average. For the completion line we move probability between exact counts of distinct designs. Seeing any duplicate is a different question, like finding any shared birthday in a room.',
    'Use four designs, one draw an hour and no starting stickers. After four draws only 24 of the 256 possible ordered sequences have all four. Compare the 9.38% completion rate with 68.36% of slots filled on average.');
  set('album-fill','Expected unique items',album(),'designs','Mean distinct|No repeats|Spare copies',
    (n,r,k)=>h=>{
      const a=n-(n-k)*pow(1-1/n,h*r);
      return [a,min(n,k+h*r),k+h*r-a];
    },
    'A full shelf offers fewer new finds. Each of the missing designs has its own chance of appearing at least once. Adding those chances gives the expected collection size.',
    'At 12 designs, find the first hour the gold line fills the album. Check how many spare copies the green route has instead.',
    'This is an average over many collections. A single album always has a whole number of designs.',
    'Estimate unique finds from a uniform pool, keeping the starting collection and number of draws fixed.',
    'Compare against dealing only missing designs. Reconcile all copies with filled slots plus spares.');
  set('album-complete','Full set probability',album(),'players (%)','Full albums %|Slots filled %|Mean empty slots',
    (n,r,k)=>{
      const mass=Array(n+1).fill(0);mass[k]=1;
      return h=>{
        if(h)for(let j=0;j<r;j++){
          for(let t=n;t>k;t--)mass[t]=mass[t]*t/n+mass[t-1]*(n-t+1)/n;
          mass[k]*=k/n;
        }
        const empty=(n-k)*pow(1-1/n,h*r);
        return [uncertain(mass[n]),uncertain(1-empty/n),empty];
      };
    },
    'A nearly full album can still miss a required design. Count only collections with every distinct sticker when deciding who can claim the final reward.',
    'Watch the dashed average rise before any album can finish. At four designs and four draws compare completion with average fill.',
    'Assumes independent draws of equally likely designs. Trading copies changes how quickly the last gaps close.',
    'Plot the share of fully completed collections alongside average album fill. Preserve the number of draws and starting slots.',
    'Check that completion stays zero until enough draws are possible. Enumerate a four-design case.');
  set('first-duplicate','First duplicate probability',album(),'chance (%)','Any repeat|Starting match|Draws so far',
    (n,r,k)=>{
      let unique=1;
      return h=>{
        if(h)for(let j=0;j<r;j++)unique*=max(0,n-k-r*(h-1)-j)/n;
        return [h*r+k>n?100:uncertain(1-unique),once(k/n,h*r),h*r];
      };
    },
    'A repeat can match any sticker collected earlier, including one found during this run. Matching a design held at the start has fewer opportunities.',
    'With no starting stickers, the gold line stays at zero. Draw one more item than the set size to force a repeat.',
    'The starting stickers are all different. A repeated design within the same hour still counts.',
    'Track the chance of any repeat separately from the chance of matching an initially owned item. Keep all draws uniform.',
    'Verify that drawing more than the remaining slots forces some repeat, even if the collection began empty.');
  set('rare-piece','One scarce set piece',[field('Common designs',2,24,7),pct('Rare share',3,1,70),rolls()],
    'players (%)','Have full set|Have rare piece|Mean common gaps',
    (n,p,r)=>{
      // Two rows distinguish players who have and have not seen the rare design.
      const rare=p/100,no=Array(n+1).fill(0),yes=no.slice();no[0]=1;
      return h=>{
        if(h)for(let j=0;j<r;j++)for(let i=n;i>=0;i--){
          const fresh=i?(1-rare)*(n-i+1)/n:0,repeat=(1-rare)*i/n;
          yes[i]=yes[i]*(rare+repeat)+no[i]*rare+(i?yes[i-1]*fresh:0);
          no[i]=no[i]*repeat+(i?no[i-1]*fresh:0);
        }
        return [uncertain(yes[n]),once(rare,h*r),n*pow(1-(1-rare)/n,h*r)];
      };
    },
    'Giving more slots to one scarce prize uses up chances for every common piece. Eventually the commons can become the bottleneck.',
    'Set one draw per hour and compare 3%, 12% and 70% at hour 24. Watch the missing commons when rare pieces flood the pool.',
    'Each draw gives exactly one piece. The remaining probability splits equally among the common designs.',
    'Reweight one required design while holding total probability and draws fixed. Track full sets and possession of that design.',
    'Verify the weights sum to one and test for a new bottleneck among the remaining pieces.');

  const pile=()=>[field('Marked cards',3,24,6),field('Plain cards',6,80,30),rolls()];
  // The numerator removes only eligible cards left in that state. Cap the count
  // at the goal, an absorbing state, and stop after the final card in both lines.
  function deck(goal){
    return (good,bad,r)=>{
      const count=good+bad,p=good/count;
      const noReturn=Array(goal+1).fill(0),putBack=noReturn.slice();
      noReturn[0]=putBack[0]=1;
      let seen=0;
      return h=>{
        if(h)for(let j=0;j<r&&seen<count;j++,seen++){
          for(let i=goal-1;i>=0;i--){
            const moved=noReturn[i]*min(1,(good-i)/(count-seen)),again=putBack[i]*p;
            noReturn[i+1]+=moved;noReturn[i]-=moved;
            putBack[i+1]+=again;putBack[i]-=again;
          }
        }
        return [seen>=bad+goal?100:uncertain(noReturn[goal]),uncertain(putBack[goal]),count-seen];
      };
    };
  }
  const cards=study('Finite reward decks','urn stats',
    'What changes when the card stays out?',
    'Draws without replacement have a hypergeometric success count. A plain draw makes the remaining deck richer in marked cards. A marked draw does the reverse. The comparison puts each card back and draws independently at the opening odds. Both routes stop at the size of the original deck. We propagate the distribution one card at a time.',
    'Use three marked and six plain cards. With one draw per hour, a mark becomes certain by hour seven. Three marks become certain by hour nine. The independent line still allows a miss.');
  cards('deck-first','First marked card',pile(),'players (%)','Kept out|Put back|Cards left',deck(1),
    'Every miss removes a plain card from the finite deck. After the last plain card, the next draw must pay.',
    'Find the first hour where the green line reaches exactly 100%. Change only the number of plain cards.',
    'This deck empties once. A reshuffle before the final draw would remove the guarantee.',
    'Compare the first win with and without replacing a drawn card. Preserve the opening deck and total draw limit.',
    'Verify the exact worst-case draw using the number of plain cards, then check the independent route.');
  cards('deck-quota','Multiple marks from one deck',pile(),'players (%)','Kept out|Put back|Cards left',deck(3),
    'Taking a marked card out leaves fewer for the next draw. That reduces early clusters of wins, while exhausting plain cards eventually guarantees three marks.',
    'Use three marked cards and one draw per hour. Compare the lines after the third draw, then near the empty deck.',
    'A run with replacement can repeatedly score the same physical card. The goal counts successes of one type.',
    'Compare the chance of finding at least three marks with and without replacement. Keep the draw count fixed.',
    'Check the probability after three draws and at exhaustion against the hypergeometric and binomial models.');
  cards('deck-spread','Finite population correction',pile(),'marks','Kept out spread|Put back spread|Mean marks',
    (good,bad,r)=>h=>{
      const total=good+bad,k=min(total,h*r),p=good/total,sd=Math.sqrt(k*p*(1-p));
      return [sd*Math.sqrt((total-k)/(total-1)),sd,k*p];
    },
    'The two decks pay the same mean over a matched number of draws. Removing cards narrows the spread until everyone who empties the deck gets the same count.',
    'Inspect one draw and then an entire deck. Compare standard deviations in marks, keeping the same expected total.',
    'Spread describes variation across players. It cannot say which player received a reward first.',
    'Estimate reward spread for a fixed deck and an equally weighted reusable pool. Keep draws and initial composition fixed.',
    'Check for equal means, equal one-draw spreads and zero finite-deck spread at exhaustion.');

  const paired=()=>[pct('Gem chance',25,1,95),pct('Map chance',15,1,95),rolls()];
  const gates=study('Linked drop rolls','conditional random',
    'Can two 20% rolls behave like a single check?',
    'A conditional chance applies inside a branch. If 20% of rolls enter a chest and 20% of chests contain a gem, only 4% of rolls give the gem. A different implementation can compare both independent-looking thresholds to the same random number. Then whichever reward is rarer always arrives with the more common one.',
    'Set both chances to 20% and one draw per hour. At hour one, a shared threshold gives a 20% chance of both and a 20% chance of either. Separate rolls give 4% for both and 36% for either.');
  gates('nested-drop','Nested loot table',[pct('Chest chance',20,1),pct('Gem inside',20,1),rolls()],
    'players (%)','Chest then gem|Direct gem roll|Gem per draw %',
    (chest,gem,r)=>h=>[once(chest*gem/10000,r*h),once(gem/100,r*h),chest*gem/100],
    'A 20% gem roll inside a chest happens only when the chest appears. Multiply the entry chance by the chance within that branch.',
    'Set chest chance to 100%. The lines meet. Reduce the entry chance and inspect the per-draw readout.',
    'No other source can drop this gem. If several routes overlap, adding their rates may double count the same reward.',
    'Resolve the chest gate before rolling its contents. Compare effective gem odds with a direct roll at the same inner rate.',
    'Check the first draw and make sure a guaranteed chest reproduces the direct route.');
  gates('joint-drop','Shared threshold for both rewards',paired(),
    'players (%)','Shared roll|Separate rolls|Shared pair %',
    (a,b,r)=>h=>[once(min(a,b)/100,r*h),once(a*b/10000,r*h),min(a,b)],
    'Reusing a draw makes both prizes appear together whenever the rarer check passes. A separate roll for each item can split the rewards.',
    'Compare the chance of at least one double drop after a single hour and after a long run.',
    'Both tests compare against a low random number. Reversing one test or using exclusive ranges changes the overlap.',
    'Compare reused and independent random draws for a pair of items. Preserve both marginal chances.',
    'Measure the share of rolls giving both items. Verify the smaller chance against the product of the two chances.');
  gates('either-drop','Chance of any prize',paired(),
    'players (%)','Shared roll|Separate rolls|Shared blank %',
    (a,b,r)=>h=>[once(max(a,b)/100,r*h),once(1-(1-a/100)*(1-b/100),r*h),100-max(a,b)],
    'Giving both items together more often can leave more runs empty. Count rolls with any prize by subtracting the overlap from the two individual chances.',
    'Compare this chart with Shared threshold for both rewards at the same odds. Notice which route now reaches more players.',
    'One prize and two prizes both count as a successful roll. The chart does not compare the total item supply.',
    'Measure the chance of receiving something under shared and separate thresholds. Hold both item chances fixed.',
    'Reconcile the probability of any item with the two marginal chances minus their joint probability.');
  const cohort=()=>[pct('Slow route share',50,1,99),pct('Slow route odds',2,1,10),pct('Fast route odds',18,10,75)];
  const routes=study('Different player routes','conditional geometric',
    'Why does the average drop rate hide a long wait?',
    'Give every player one permanent route, or choose a route independently each hour. Both assignments have the same average first-roll chance. On permanent routes the chance of still missing the prize is a weighted average of the two miss curves. Bayes’ rule then gives the share of slow-route players among the people still waiting.',
    'Try a 50–50 split between 2% and 18%. At hour one, both assignments cover 10% of players. Of the 90% still waiting, 49 percentage points came from the slow route. Inspect that share again at hour 24.');
  routes('mixed-odds','Mixed drop rates',cohort(),'players (%)','Fixed routes|Reassigned|First roll %',
    (s,a,b)=>h=>{
      const w=s/100,p=w*a+(1-w)*b;
      return [uncertain(1-w*pow(1-a/100,h)-(1-w)*pow(1-b/100,h)),once(p/100,h),p];
    },
    'A random route each hour gives everyone new chances to reach a rich source. Fixed assignments leave the same group facing poor odds on every attempt.',
    'Start at hour one, then inspect the gap at hour 24. Match both routes at 10% to remove the difference.',
    'The route is assigned independently of the player. A player who changes routes after a miss breaks both simple models.',
    'Compare fixed categories with independent reassignment each hour. Keep the same population shares and overall initial chance.',
    'Check matching first-roll coverage, then compare the long wait and equal-rate case.');
  routes('survivor-odds','Odds among players still waiting',cohort(),'chance (%)','Next draw|Original rate|Slow share %',
    (s,a,b)=>h=>{
      // Compute posterior odds by a ratio so both tiny survival probabilities
      // need never be divided by each other in the long-run view.
      const w=1/(1+(100-s)/s*pow((100-b)/(100-a),h));
      return [w*a+(1-w)*b,(s*a+(100-s)*b)/100,w*100];
    },
    'The players still missing an item are increasingly likely to be on the slower route. The next-draw rate for that group falls even though no individual rate changed.',
    'Follow Slow share as you move forward. At identical 10% odds the original group mix persists.',
    'This conditions on still waiting, with hidden fixed routes. For one known route a miss leaves the next independent chance unchanged.',
    'Calculate the next reward chance among still-waiting players by weighting each unchanged route by its remaining population.',
    'Verify the initial average and equal-rate case. Confirm no individual drop chance changes after a miss.');

  // A finite-state distribution over runs shorter than the target. An absorbed
  // player has seen at least one qualifying run, even if they later miss.
  function streak(success){
    return (p,length,r)=>{
      const q=success?p/100:1-p/100;
      const mass=Array(length).fill(0);mass[0]=1;
      let reached=0;
      return h=>{
        if(h)for(let k=0;k<r;k++){
          const alive=mass.reduce((sum,v)=>sum+v,0);
          reached+=q*mass[length-1];
          for(let t=length-1;t>0;t--)mass[t]=mass[t-1]*q;
          mass[0]=(1-q)*alive;
        }
        const now=r*h>=length?100*pow(q,length):0;
        return [uncertain(reached),now,r*h];
      };
    };
  }
  const chainFields=()=>[pct('Success chance',40,1,99),field('Run length',2,24,5),rolls()];
  const runs=study('Success and failure streaks','streaks states',
    'Has a run ever happened, or is it happening now?',
    'Streaks can overlap. A sequence of four wins contains two windows of three wins. Adding the two window probabilities would count some players twice. The chart instead tracks the current streak length and moves the account permanently into the “ever reached” group on its first qualifying run.',
    'Use one roll per hour, two in a row and 50% odds. At hour three, the qualifying results are win–win–loss, loss–win–win and three wins. That is 37.5% ever, against 25% ending on a pair.');
  runs('miss-streak','Longest dry spell threshold',chainFields(),'players (%)','Ever missed N|Last N misses|Draws so far',streak(false),
    'A player can suffer a long drought in the middle of a run and still finish with a win. Count everyone who ever endured the chosen number of consecutive misses.',
    'Check the moment there are just enough draws for one streak. Later the current-window probability stays flat while the lifetime chance grows.',
    'Players keep rolling after a success. Stopping at the first win would count only the opening drought.',
    'Measure the fraction who ever hit a chosen losing streak in a session. Preserve the roll count and fixed chance.',
    'Check a sequence with overlapping streaks. Count the affected player once and compare with the final window.');
  runs('win-streak','Consecutive win gate',chainFields(),'players (%)','Ever won N|Last N wins|Draws so far',streak(true),
    'A one-time unlock can stay earned when the streak ends. An active consecutive-win bonus falls away on the very next miss.',
    'Raise the required run by one. Compare players who have ever qualified with those who qualify right now.',
    'The example assumes independent outcomes. Skill changes and opponents of different strength alter streak probabilities.',
    'Compare a permanent reward for consecutive wins with a bonus active only during the streak. Keep the match outcomes fixed.',
    'Verify the first possible unlock and a loss immediately after qualification.');

  const meterFields=()=>[pct('Base chance',10,1,60),field('Deadline',2,40,10,' rolls'),rolls()];
  const meter=study('Repeatable guarantees','states random protect',
    'Which event resets the guarantee?',
    'The Beacon Bay counter holds the number of consecutive misses. A win sends it back to zero. At the deadline the last unfinished group receives a guaranteed win. We move the full probability distribution between these states and accumulate expected awards. A fixed calendar instead forces the same numbered draws for every player, including players who just won.',
    'Use one roll per hour, a two-roll deadline and 50% base odds. By hour two the reset counter averages 1.25 rewards, the fixed calendar 1.5 and independent rolls 1. The share receiving at least one with the counter is already 100%.');
  function repeating(calendar){
    return (p,n,r)=>{
      const q=p/100,wait=Array(n).fill(0);wait[0]=1;
      let earned=0,forced=0;
      return h=>{
        if(h)for(let i=0;i<r;i++){
          const due=wait[n-1];
          const win=due+q*(1-due);
          for(let k=n-1;k>0;k--)wait[k]=wait[k-1]*(1-q);
          wait[0]=win;
          earned+=win;forced+=due;
        }
        const dates=Math.floor(h*r/n);
        return calendar?[earned,dates+(h*r-dates)*q,dates-forced]:[earned,h*r*q,forced];
      };
    };
  }
  meter('pity-reset','Guarantee reset on success',meterFields(),'mean rewards','Reset on win|Independent|Forced awards',repeating(false),
    'An early win starts a new countdown. Later rewards depend on how recently each player won, so one first-drop curve cannot describe total supply.',
    'Compare the first deadline with the second. Forced awards count every visit to the final step, including rolls that might have won naturally.',
    'The meter applies to every prize of one type. It does not carry between pools. The lines show expected counts per player.',
    'Reset the miss counter on every reward, including a forced one. Preserve the base odds on earlier draws.',
    'Compare expected awards and forced visits with independent rolls. Confirm a fresh counter immediately after a win.');
  meter('calendar-guarantee','Scheduled guaranteed draws',meterFields(),'mean rewards','Reset on win|Fixed calendar|Extra forced',repeating(true),
    'A scheduled reward still arrives when an ordinary prize just dropped. Resetting on every win postpones that deadline for successful players.',
    'Compare the calendar jumps with the reset curve. Track how many more rolls are forced by the fixed calendar.',
    'Scheduled draws replace normal rolls here. A bonus paid on top would add more items to the game.',
    'Contrast a fixed sequence of guaranteed draws with a personal miss counter. Keep all other odds and draw counts unchanged.',
    'Check a natural win one draw before the deadline. Verify the fixed reward replaces exactly one regular draw.');

  pairs(
    ['album-fill','album-complete','Filled slots or finished sets?','Match album size, starting slots and draw count. Compare average inventory with the fraction ready to claim the final reward.'],
    ['deck-first','deck-quota','One mark or three?','Try three marked and six plain cards at one per hour. Compare the first certain hour.'],
    ['joint-drop','either-drop','Both rewards or any reward?','Match chances and draw counts. The same shared check raises the chance of both rewards while lowering the chance of receiving anything.'],
    ['mixed-odds','survivor-odds','Who is left waiting?','Compare the original coverage with the chance on the next roll for the players still waiting. Use equal rates as a control.'],
    ['miss-streak','win-streak','A losing run or a winning run?','At 50% the lines agree. Change the success rate on each side and watch the two lifetime chances diverge.'],
    ['pity-reset','calendar-guarantee','Personal or scheduled guarantee?','Hold the deadline and odds fixed. Compare repeat rewards for the same number of draws.']
  );
})();
