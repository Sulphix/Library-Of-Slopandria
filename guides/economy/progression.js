// Beacon Bay's clock, skill paths and account-wide progress. A tick at h means
// the h-th hour just ended. Hour zero is always a snapshot before any work.
(() => {
  'use strict';
  const {study,field,pct,hours,rate,sources,pairs}=window.guide.bay;
  const {floor,ceil,min,max}=Math;
  sources({
    rested:['Blizzard · Rested experience at an inn','https://worldofwarcraft.blizzard.com/en-us/news/12855773'],
    training:['CCP Games · Real-time training and queued skills','https://support.eveonline.com/hc/en-us/articles/203217062-Skill-Training'],
    trainingPlan:['CCP Games · Skill plans and milestones','https://support.eveonline.com/hc/en-us/articles/4406388028178-Skill-Plans-and-How-They-Work'],
    trainingNeeds:['CCP Games · Direct and nested skill requirements','https://support.eveonline.com/hc/en-us/articles/203280421-Skill-Requirements'],
    talentTree:['Blizzard · Dragonflight talent paths and spending gates','https://worldofwarcraft.blizzard.com/en-gb/news/23797209/world-of-warcraft-dragonflight-talent-preview'],
    specialty:['Guild Wars 2 Wiki · Specialization tracks','https://wiki.guildwars2.com/wiki/Specialization'],
    warband:['Blizzard · Warband reputation, conversion and one-time rewards','https://worldofwarcraft.blizzard.com/en-gb/news/24061008'],
    calendar:['Unity · Daily rewards sample and missed days','https://docs.unity.com/en-us/services/solutions/daily-rewards'],
    serverTime:['Guild Wars 2 Wiki · Server resets','https://wiki.guildwars2.com/wiki/Weekly_reset'],
    energyCap:['Vizor · Why automatic energy refill stops','https://vizor.helpshift.com/hc/en/5-klondike-adventures/faq/552-why-doesn-t-energy-refill-all-the-time/?l=en&p=ios'],
    upkeep:['Guild Wars Wiki · Regeneration and upkeep','https://wiki.guildwars.com/wiki/Pip'],
    clicker:['Unity · Passive production in an idle game','https://docs.unity.com/en-us/services/solutions/idle-clicker-game']
  });

  const away=study('Progress between sessions','rested training clicker',
    'Does time away earn progress or only store an opportunity?',
    'Blizzard’s inn example stores bonus experience until qualifying play. EVE skill training can proceed while logged out, as long as there is work in the queue. Unity’s idle sample calculates production over elapsed time. The harbor uses three deliberately different clocks. The same absence can earn usable output, fill a reserve or leave a machine idle.',
    'Inspect a full day with the default settings. The rested crew earns 1,140 XP from six active hours. A trainer with three four-hour jobs loses 12 hours before the next visit. The warehouse credits only 80 of 120 coins on each twelve-hour return.');
  away('rested-xp','Rested experience',[hours('Hours away per day',18,1,23),rate('Bonus stored',30,1,120),field('Bonus capacity',50,2000,600,' XP',10)],
    'XP','With rest|Base earnings|Bonus stored',
    (off,rate,cap)=>{
      let bonus=0,base=0,extra=0;
      return h=>{
        if(h){
          if((h-1)%24<off)bonus=min(cap,bonus+rate);
          else{
            const more=min(100,bonus);base+=100;extra+=more;bonus-=more;
          }
        }
        return [base+extra,base,bonus];
      };
    },
    'A break fills a limited XP reserve. Each day starts with time away. Each active hour then grants 100 XP and spends up to 100 stored points on top.',
    'During the first 18 hours the reserve grows while the XP lines stay flat. Follow the first and last bonus payment.',
    'All active hours qualify here. In a game only selected actions may benefit. A full reserve cannot compensate for every missed hour.',
    'Accrue a capped rest reserve only during absence and spend it on qualifying XP. Preserve the active base rate.',
    'Check one partial bonus, one full reserve and an hour when the player is still offline.');
  away('training-queue','Offline training queue',[hours('Return interval',24,2,72),field('Queued jobs',1,12,3),hours('Time per job',4,1,24)],
    'skills','Limited queue|Always queued|Idle hours',
    (visit,depth,duration)=>{
      let remaining=0,taught=0,idle=0;
      return h=>{
        if(h){
          // Refill vacant slots. Carry any partly completed job over intact.
          if((h-1)%visit===0)remaining+=(depth-ceil(remaining/duration))*duration;
          if(remaining){remaining--;taught++}
          else idle++;
        }
        return [floor(taught/duration),floor(h/duration),idle];
      };
    },
    'Training continues while the player is away until the scheduled work runs out. At each visit refill empty slots, counting the current job as one slot.',
    'Set jobs times duration just above the visit interval. Now shorten a job and watch for a gap when the queue drains early.',
    'Work runs in series. A visit can find the first job nearly finished, so full queue duration alone does not ensure continuous training.',
    'Allow real-time skill training from a finite queue between visits. Keep partial jobs and use the same job durations for both routes.',
    'Compare against uninterrupted training and reconcile busy hours, idle hours and partial work.');
  away('offline-limit','Offline earnings cap',[hours('Return interval',12,1,48),hours('Hours credited',8,1,48),rate('Passive income',10)],
    'coins claimed','Capped claim|All elapsed time|Coins forgone',
    (visit,cap,r)=>h=>{
      const visits=floor(h/visit),paid=visits*min(visit,cap)*r,full=visits*visit*r;
      return [paid,full,full-paid];
    },
    'An offline cap pays for only the first part of each absence. Both routes transfer earnings to the wallet on return, even when the warehouse has been producing all along.',
    'Inspect just before a visit and one hour later. Increase the credit limit to match the return interval.',
    'The last incomplete trip is still unclaimed. The chart excludes active income and does not model actual server time.',
    'Limit passive earnings credited per absence. Keep the hourly production rate and actual return times fixed.',
    'Verify short, exact and over-limit absences. Distinguish lost earnings from the pending claim.');

  const timed=study('Calendar and refill rules','calendar serverTime energyCap upkeep',
    'Which clock decides whether I can claim again?',
    'A server reset changes the eligible window for everyone. A cooldown measures elapsed time since the last action. A regenerating meter stores a limited number of future actions. Unity’s sample also demonstrates a schedule where a missed day can leave an earlier reward available. These examples use simulation hours and scripted visits, without a real calendar or time zone.',
    'For a 24-hour reset, try the first visit at hour 23 and one visit every six hours. Hours 23 and 29 straddle the boundary, but only six hours pass. Compare the second claim with a cooldown that began at hour 23.');
  timed('reset-window','Calendar reset or cooldown',[hours('First visit',23,1,48),hours('Between visits',6,1,36),hours('Period',24,2,48)],
    'claims','Global reset|Personal wait|Next reset in h',
    (first,stride,period)=>{
      let last=-1,ready=0,calendar=0,rolling=0;
      return h=>{
        const slot=floor(h/period);
        if(h>=first&&(h-first)%stride===0){
          if(slot!==last){last=slot;calendar++}
          if(h>=ready){ready=h+period;rolling++}
        }
        return [calendar,rolling,period-h%period];
      };
    },
    'A fixed calendar permits one claim per window. Returning just after a reset can pay twice in quick succession. A cooldown always measures from the last successful claim.',
    'Move First visit from 23 to 24 and look at the first two visits. A claim exactly on the boundary belongs to the new window.',
    'The model uses whole hours from a shared origin. Real regional schedules need an explicit server clock.',
    'Compare fixed server windows against a rolling cooldown on exactly the same visit times.',
    'Test claims immediately before, exactly at and immediately after a reset. Check both the earliest repeat and cumulative awards.');
  timed('missed-day','Missed reward windows',[hours('Window size',12,2,24),field('Skip every',2,9,4,' windows'),field('Prize every',2,12,5,' claims')],
    'prizes','Carry progress|Reset streak|Current streak',
    (period,skip,goal)=>h=>{
      // Visits occur at the close of each attended window. Each uninterrupted
      // block is skip-1 visits, then a single missed opportunity.
      const windows=floor(h/period),blocks=floor(windows/skip),current=windows%skip;
      return [floor((windows-blocks)/goal),blocks*floor((skip-1)/goal)+floor(current/goal),current];
    },
    'A cumulative track pauses on a miss. A streak track discards partial progress. Each awards one prize per complete group of claims and keeps prizes already earned.',
    'Skip every fourth window and require five claims. Check whether a streak prize is ever possible. Then lower the requirement to three.',
    'The attendance pattern is scripted. It cannot predict how a player responds to losing a streak.',
    'Compare cumulative claims with consecutive claims on a shared attendance calendar. Preserve earned prizes.',
    'Test a missed window immediately before an award. Count discarded progress separately from paid rewards.');
  timed('energy-cap','Energy refill and overflow',[rate('Energy restored',3,1,12),field('Energy capacity',1,48,18),hours('Visit interval',8)],
    'runs','Limited meter|Unlimited bank|Lost energy',
    (r,cap,visit)=>{
      let energy=0,done=0,lost=0;
      return h=>{
        if(h){
          lost+=max(0,energy+r-cap);energy=min(cap,energy+r);
          if(h%visit===0){done+=floor(energy/4);energy%=4}
        }
        return [done,floor(floor(h/visit)*visit*r/4),lost];
      };
    },
    'The meter refills until full. Each visit spends as much as possible on four-energy runs. Leftover energy carries forward and takes up space before the next visit.',
    'Set capacity to 18 with eight hours between visits. Compare the first overflow with the next one after two points carry over.',
    'An empty starting meter, instantaneous runs and unlimited visit length make the capacity effect easy to isolate.',
    'Apply an energy cap before each scheduled visit. Preserve income, cost per run and the visit schedule.',
    'Check sub-cost capacities, incomplete remainders and overflow against an unlimited bank.');
  timed('sustained-cost','Sustained ability upkeep',[rate('Energy restored',6,1,18),rate('Energy upkeep',4,1,18),field('Cost per action',1,24,8)],
    'actions','With upkeep|No upkeep|Energy held',
    (r,u,c)=>h=>{
      const bank=h*max(0,r-u);
      return [floor(bank/c),floor(h*r/c),bank%c];
    },
    'An ongoing effect spends part of each refill before any action can draw from it. Each full action cost is spent immediately. Leftovers carry forward.',
    'Move upkeep from just below refill to equal refill. The action count stops even though the source still supplies energy.',
    'The meter starts empty. Shortfalls do not create debt or turn the maintained effect off. Combat interruptions are outside this model.',
    'Deduct ongoing ability upkeep before paying for repeated actions. Preserve the base refill and per-action cost.',
    'Compare action throughput and leftover energy below, at and above the refill rate.');

  const branches=study('Unlock paths','trainingNeeds trainingPlan talentTree specialty',
    'Which requirement actually blocks the next skill?',
    'EVE separates direct requirements from the prerequisites behind them. Blizzard’s Dragonflight preview describes both alternative incoming paths and a separate minimum number of points spent. Guild Wars 2 specializations use ordered training tracks. The harbor grants one point an hour unless specified. Each line counts completed upgrades or spendable progress according to its label.',
    'Use a six-point route and a ten-point route. A one-point final skill is affordable at hour seven when either route qualifies. Requiring both pushes the first unlock to hour 17. Check what happens when routes share earlier work.');
  const need=()=>[field('Route A cost',1,30,6),field('Route B cost',1,30,10),field('Final skill cost',1,20,1)];
  branches('prerequisite-gate','Any or all prerequisites',need(),'points toward final skill','Need both|Either route|Hours to both',
    (a,b,c)=>h=>[min(c,max(0,h-a-b)),min(c,max(0,h-min(a,b))),max(0,a+b+c-h)],
    'An alternative path opens the final skill after the cheaper branch. Requiring every branch makes the player finish both before spending on the final skill.',
    'At one point per hour compare the first full bars. Increase only the more expensive branch and look for the line that stays put.',
    'Routes share no steps. The model always chooses the cheapest qualifying path and ignores the value of skills learned along it.',
    'Compare all-of and any-of prerequisites on the same pair of branches. Retain the final skill price.',
    'Verify the earliest final unlock for both rules and check tied branch costs.');
  branches('shared-prerequisite','Shared prerequisites',[field('Foundation cost',1,20,6),field('Branch A cost',1,30,4),field('Branch B cost',1,30,8)],
    'points spent','Shared root|Charged twice|Hours saved so far',
    (root,a,b)=>h=>{
      const first=min(h,root+a+b),second=min(h,2*root+a+b);
      return [first,second,second-first];
    },
    'Two training plans can depend on the same foundation. A combined plan that counts each distinct unlock once stops spending sooner.',
    'Track when each line stops. The final gap equals the foundation cost at one point per hour.',
    'This assumes permanent unlocks. Consumable licenses or repeated training costs could legitimately be charged twice.',
    'Merge two prerequisite paths by stable skill ID. Preserve both branch requirements and remove only duplicate foundation work.',
    'Check that the total saving equals one foundation and both end skills remain reachable.');
  branches('talent-row','Points-spent gate',[field('Direct path cost',1,30,5),field('Required spend',0,40,12),field('Final skill cost',1,12,3)],
    'points toward final skill','Spending gate|Path only|Side points paid',
    (a,b,c)=>h=>[min(c,max(0,h-max(a,b))),min(c,max(0,h-a)),max(0,min(h,b)-a)],
    'Buying a connected path can still leave a talent locked. A separate tier requirement counts earlier spending and can force investment in side skills.',
    'Raise the required spend past the direct path cost. Check the first hour that a point reaches the final skill.',
    'The model assumes enough legal side purchases. A sparse tree could make the stated requirement impossible.',
    'Require both a connected path and a minimum earlier spend. Keep path and final skill costs unchanged.',
    'Verify the unlock uses the larger requirement rather than charging the same path points twice.');
  branches('skill-focus','Specialization or breadth',[field('Parallel tracks',2,8,3),field('Cost per track',3,48,10),rate('Points earned',2,1,8)],
    'finished tracks','Focus first|Round robin|Unfinished spread',
    (n,c,r)=>h=>{
      const spent=min(n*c,r*h),least=floor(spent/n);
      const full=least===c?n:least===c-1?spent%n:0;
      return [floor(spent/c),full,n-full];
    },
    'Finishing one track before starting the next unlocks complete abilities sooner. Sharing points one at a time across tracks delays the first completion.',
    'Inspect the first finished track, then the moment all tracks are complete. The total point requirement stays the same.',
    'Partial tracks have no value here. Useful intermediate perks could make spreading points attractive.',
    'Compare depth-first spending with round-robin training from an identical point budget.',
    'Verify different first completion times and equal total cost to finish every track.');

  const account=study('Progress across characters','warband',
    'Should characters share future gains, old scores or both?',
    'Blizzard’s Warbands preview distinguishes three decisions. Future reputation may be shared. Existing characters can migrate using the furthest achieved progress. One-time quests may grant reputation only on first account completion. The toy model isolates these decisions with scripted rewards and one active character at a time.',
    'Run three characters for twelve hours. Compare shared and individual progress. Then repeat the same story chapter on each character. Only the first completion should add to the account-wide first-clear total.');
  account('shared-progress','Account-wide progress',[field('Characters',2,8,3),hours('Shift length',4),rate('Reputation',20)],
    'reputation','Shared account|Leading hero|Others earned',
    (n,d,r)=>h=>{
      const lead=(floor(h/(d*n))*d+min(h%(d*n),d))*r;
      return [h*r,lead,h*r-lead];
    },
    'Alternating characters splits progress across personal tracks. Pooling repeatable reputation counts every hour toward a shared unlock.',
    'At the first switch the most advanced character stops gaining. The account line continues to climb.',
    'The characters take turns on one account. Simultaneous earning and one-time bonuses are excluded.',
    'Compare pooled reputation to separate character tracks. Keep total hours and activity rewards fixed.',
    'Confirm the pooled score equals the sum of character earnings and inspect the first account unlock.');
  account('progress-migration','Progress migration',[field('Best score',50,500,200),field('Other heroes',1,6,2),pct('Overlap per hero',50)],
    'reputation','Keep highest|Add all scores|Hours saved',
    (score,n,p)=>h=>{
      // The quest chains overlap. Compare time saved to the same 2,000-point target.
      const sum=score+n*floor(score*p/100),left=x=>ceil(max(0,2000-x)/20);
      return [score+20*h,sum+20*h,left(score+20*h)-left(sum+20*h)];
    },
    'Converting old character tracks by summing them can credit the same story progress many times. Keeping the highest score avoids double credit for overlapping quests.',
    'At hour zero compare the inherited scores. Both routes then earn 20 points an hour toward a 2,000-point reward.',
    'Here every secondary score comes from the same early quests. Keeping only the maximum would discard genuine disjoint progress.',
    'Compare migrating overlapping tracks by maximum score or total score. Keep future rewards identical.',
    'Reconcile the initial gap and time to the next unlock. Check whether any past progress was genuinely independent.');
  account('first-clear','First-clear reward scope',[field('Characters',2,8,3),hours('Chapter duration',2),field('Points per chapter',1,100,30)],
    'reputation','Once per account|Once per hero|Repeat clears',
    (n,d,reward)=>h=>{
      const clears=floor(h/d),chapters=ceil(clears/n);
      return [chapters*reward,clears*reward,clears-chapters];
    },
    'Every character clears the same chapter in turn before the next chapter opens. An account-wide first clear pays only once even when several characters complete it.',
    'Inspect the first two clears. Repeat clears continue to advance the schedule but stop creating account points.',
    'The model has an unlimited sequence of chapters. It omits repeatable consolation rewards and character-specific quest lines.',
    'Award shared reputation once per account and chapter. Preserve each character’s personal quest completion.',
    'Replay the same chapter on another character, then a new chapter. Check which clears grant points.');

  pairs(
    ['rested-xp','training-queue','Does time away do the work?','Compare an XP reserve that needs active play with training that can finish during absence. Use Show both views to keep the units visible.'],
    ['offline-limit','energy-cap','Credit limit or storage limit?','Check whether unused production waits for a new visit or disappears as soon as the meter fills.'],
    ['reset-window','missed-day','When is a claim lost?','Read both clocks. Compare eligibility at a fixed boundary with partial progress discarded on a missed visit.'],
    ['prerequisite-gate','talent-row','Missing path or missing spend?','Match the path costs, then compare how many points reach the final skill after both conditions.'],
    ['shared-progress','first-clear','Pool every gain or only new chapters?','Match character count and shift length. Look for the first switch where a shared score keeps growing or pauses.']
  );
})();
