// Gear, bonus stacking and production growth. The probability models move the
// entire distribution on each attempt. Fractions of an item are expectations.
(() => {
  'use strict';
  const {study,field,pct,hours,rate,sources,pairs}=window.guide.bay;
  const {floor,ceil,min,max,pow,sqrt}=Math;
  sources({
    forge:['Pearl Abyss · Enhancement stages and failure penalties','https://www.naeu.playblackdesert.com/en-US/Wiki?wikiNo=48'],
    hammer:['Pearl Abyss · Preventing a level drop','https://blackdesert.pearlabyss.com/Asia/en-US/News/Notice/Detail?_boardNo=6055'],
    anvil:['Pearl Abyss · A guaranteed enhancement after failures','https://www.gamespress.com/BLACK-DESERT-ONLINE-S-NEW-GEAR-ENHANCEMENT-SYSTEM-UPGRADES-PLAYER-PROG'],
    stacking:['CCP Games · Bonuses and stacking penalties','https://support.eveonline.com/hc/en-us/articles/203280381-Bonuses-and-Stacking-Penalties'],
    modules:['Factorio Wiki · Additive bonuses and competing modifiers','https://wiki.factorio.com/Module'],
    tiers:['Kongregate · Higher-order generators','https://www.kongregate.com/en/pages/the-math-of-idle-games-part-ii']
  });
  const targets=()=>field('Target rank',2,12,5);
  const success=()=>pct('Chance to advance',40,5,95);
  const attempts=()=>rate('Attempts',1,1,6);
  const forgeFields=()=>[targets(),success(),attempts()];
  const percent=value=>min(100-1e-10,max(0,100*value));
  // Absorb a finished item. A failure at rank zero must never create a debt.
  function ladder(goal,p,fail){
    let mass=Array(goal+1).fill(0),next=mass.slice(),losses=0;
    mass[0]=1;
    return attempts=>{
      while(attempts-- > 0){
        next.fill(0);next[goal]=mass[goal];
        for(let i=0;i<goal;i++){
          const to=max(0,fail(i)),hit=mass[i]*p/100,miss=mass[i]-hit;
          next[i+1]+=hit;next[to]+=miss;losses+=(i-to)*miss;
        }
        [next,mass]=[mass,next];
      }
      return [percent(mass[goal]),losses];
    };
  }
  const penalties=study('Upgrade setbacks','forge hammer states',
    'How far does a failed upgrade push a player back?',
    'Black Desert documents enhancement losses and ways to protect equipment. Beacon Bay isolates rank loss with constant odds, free replacements and one rank per success. A completed item never rolls again. Each update splits the unfinished population by rank into successes and failures, then sends each part to its new rank. Ranks lost are averaged across the starting population.',
    'Use a target of two, a 50% chance and one attempt per hour. By hour three a protected player needs any two successes, giving 50% coverage. After a downgrade on failure the successes must be consecutive, giving 37.5%.');
  penalties('downgrade','Rank loss on failure',forgeFields(),'players (%)','Drop a rank|Keep rank|Mean ranks lost',
    (n,p,r)=>{
      const lose=ladder(n,p,i=>i-1),keep=ladder(n,p,i=>i);
      return h=>{const [won,lost]=lose(h?r:0);return [won,keep(h?r:0)[0],lost]};
    },
    'A failed upgrade can undo a previous success. With a one-rank penalty, every lost rank takes another win to regain. Rank zero is the floor.',
    'Lower the success rate below half. Compare the share finishing at the same hour and the average work undone.',
    'Protection has no price in this comparison. The model tracks one item per player and stops when the target is reached.',
    'Compare dropping one rank on failure with retaining all progress. Keep the chance and attempt schedule identical.',
    'Check the rank floor, the first possible finish and the share still below target after the same budget.');
  penalties('breakage','Broken item replacement',forgeFields(),'players (%)','Back to zero|Lose one rank|Mean ranks lost',
    (n,p,r)=>{
      const broken=ladder(n,p,()=>0),drop=ladder(n,p,i=>i-1);
      return h=>{const [won,lost]=broken(h?r:0);return [won,drop(h?r:0)[0],lost]};
    },
    'Replacing a broken item with a fresh one erases the entire run. Reaching the goal now needs an uninterrupted streak of wins.',
    'Try a target of two and then five. A failure at rank one has the same cost on both routes, while a later failure can erase several ranks.',
    'Replacement is instant and free here. Reacquiring materials would delay the next attempt further.',
    'Compare replacing a failed item at rank zero with losing a single rank. Preserve the upgrade odds and schedule.',
    'Verify the replacement route requires consecutive successes and the two policies agree for a two-rank goal.');
  penalties('safe-ranks','Protected upgrade floors',[targets(),success(),field('Safe rank interval',1,12,2)],
    'players (%)','With floors|No floors|Mean ranks lost',
    (n,p,gap)=>{
      const guarded=ladder(n,p,i=>i%gap?i-1:i),drop=ladder(n,p,i=>i-1);
      return h=>{const [won,lost]=guarded(h?1:0);return [won,drop(h?1:0)[0],lost]};
    },
    'At designated ranks, a failed attempt keeps that rank. Between these floors a failure costs one rank. Each player attempts once per hour.',
    'Set the interval to one to protect every rank. Set it at the target rank to remove all useful floors.',
    'This floor protects only the current item. Trading, replacement and other progression tracks do not share the protection.',
    'Add permanent rank floors at a regular interval without changing upgrade probabilities.',
    'Check failures just above and exactly on a floor. Compare both extreme intervals with no protection.');
  const guard=study('Paying for protection','forge hammer anvil states',
    'Does the protection justify fewer attempts?',
    'A safeguard can change the penalty, the cost of each try or the next success chance. In this harbor experiment a paid shield prevents every lost rank. A different option remembers consecutive failures within a rank. The latter splits each unfinished group by both rank and misses. All prices and probability steps are invented to separate the mechanisms.',
    'Compare a shield costing one material with one costing three. Keep the two-material hourly budget. Then give each of three ranks a guaranteed fourth attempt. The slowest successful route finishes within twelve attempts.');
  guard('upgrade-shield','Protection cost',[targets(),success(),field('Shielded cost',1,8,3,' units')],
    'players (%)','Shielded|Unshielded|Shielded tries',
    (n,p,c)=>{
      const paid=ladder(n,p,i=>i),free=ladder(n,p,i=>i-1);
      return h=>{
        const tries=floor(h*2/c),newTries=h?tries-floor((h-1)*2/c):0;
        return [paid(newTries)[0],free(h?2:0)[0],tries];
      };
    },
    'Both routes earn two materials per hour. Ordinary upgrades cost one and risk losing a rank. Protected upgrades cost more at the default setting, so fewer attempts fit in the same budget.',
    'Compare early and late completion. Reduce shielded cost to one to isolate the effect of removing rank loss.',
    'Shielded tries shows the available budget in attempts. No one continues spending on a finished item. Unused material carries forward.',
    'Model rank protection as an explicit material cost. Give both routes equal income and preserve the base chance.',
    'Compare completion at a fixed deadline and check that fractional purchase budgets carry to the next tick.');

  // A finite miss counter per rank. A successful attempt resets that counter.
  function assisted(goal,p,last,boost){
    const row=(i,m)=>i*last+m;
    let mass=Array(goal*last).fill(0),next=mass.slice(),done=0,forced=0;
    mass[0]=1;
    return ()=>{
      next.fill(0);
      for(let i=0;i<goal;i++)for(let m=0;m<last;m++){
        const w=mass[row(i,m)],chance=m===last-1?100:min(100,p+m*boost);
        const win=w*(chance/100);
        if(m===last-1)forced+=w;
        if(i===goal-1)done+=win;
        else next[row(i+1,0)]+=win;
        if(m<last-1)next[row(i,m+1)]+=w-win;
      }
      [next,mass]=[mass,next];
      return [done,forced];
    };
  }
  guard('rank-deadline','Per-rank guarantee',[targets(),success(),field('Guaranteed try',2,18,4)],
    'players (%)','With deadline|Base odds|Mean forced tries',
    (n,p,last)=>{
      const guarded=assisted(n,p,last,0),free=ladder(n,p,i=>i);
      return h=>{
        const [q,forced]=h?guarded():[0,0];
        return [h>=n*last?100:percent(q),free(h?1:0)[0],forced];
      };
    },
    'A deadline on every rank creates a worst-case completion time for the whole item. Success restarts the counter. Failure keeps the current rank.',
    'Multiply rank count by the guaranteed attempt. Inspect that hour and the one immediately before it.',
    'Selecting a deadline across multiple items would pool progress differently. This counter belongs to one item with one attempt per hour.',
    'Give every rank its own attempt guarantee and keep all early success chances unchanged.',
    'Verify that early completion clears the counter and every item is complete by ranks times deadline.');
  guard('failure-stack','Failure stacks',[targets(),success(),pct('Extra points per miss',8,2,40)],
    'players (%)','Rising chance|Base odds|Latest finish h',
    (n,p,bonus)=>{
      const last=ceil((100-p)/bonus)+1;
      const boosted=assisted(n,p,last,bonus),free=ladder(n,p,i=>i);
      return h=>{
        const q=h?boosted()[0]:0;
        return [h>=n*last?100:percent(q),free(h?1:0)[0],n*last];
      };
    },
    'Each failure adds percentage points to the next attempt. A success spends the stack and starts the next rank at the base chance. The climb ends at 100%.',
    'Increase the bonus until a single miss can guarantee the next step. Compare the latest finish with a fixed per-rank deadline.',
    'The stack cannot be saved, traded or moved to another item. Failures never reduce rank. Attempts happen once per hour.',
    'Increase upgrade chance after failures and clear the increase on each success. Preserve the base chance at every rank.',
    'Check the attempt that reaches 100%, the next rank after an early win and the whole-item bound.');

  const mods=study('Combining upgrades','modules stacking speed',
    'When can an extra bonus make less than expected?',
    'Factorio describes additive module modifiers and the interaction between crafting speed and productivity. CCP documents cases where repeated effects on the same attribute lose strength, with the largest effect applied first. Beacon Bay uses its own two-module penalty and continuous production rates to separate these rules from rounding.',
    'Give two modules 20% each. At a base of ten per hour, adding both percentages yields 14. Multiplying the factors yields 14.4. With a 20% speed loss, a 25% yield bonus exactly restores the base output.');
  mods('bonus-stacking','Additive or multiplicative bonuses',[rate('Base output',10),pct('First bonus',20),pct('Second bonus',20)],
    'units','Add to base|Multiply gains|Extra per hour',
    (r,a,b)=>h=>[r*h*(100+a+b)/100,r*h*(100+a)*(100+b)/10000,r*a*b/10000],
    'Adding two bonuses applies each to the original rate. Multiplying them also rewards the overlap between the gains.',
    'Set either bonus to zero, then compare equal bonuses. Extra per hour is the overlap alone.',
    'Rates can be fractional. Rounding each modifier before combining it would produce different breakpoints.',
    'Compare additive and multiplicative bonuses on the same base output. Keep both displayed percentages fixed.',
    'Check either bonus at zero and confirm the excess rate equals the base multiplied by both fractional bonuses.');
  mods('stacking-penalty','Diminishing module strength',[pct('Module A',30),pct('Module B',20),pct('Weaker effect retained',50)],
    'units','Penalized|Both at full|Bonus lost %',
    (a,b,p)=>h=>{
      const loss=min(a,b)*(1-p/100);
      return [h*(100+a+b-loss)/10,h*(100+a+b)/10,loss];
    },
    'The larger modifier keeps its full effect. The smaller one contributes only a fraction of its listed bonus, regardless of installation order.',
    'Swap the two module strengths. Both curves stay in place. Move the retained fraction to 100% to remove the penalty.',
    'The harbor adds the adjusted percentages to ten units per hour. The displayed penalty is in points of the original base rate.',
    'Rank modifiers by strength before reducing weaker effects. Preserve each module’s nominal bonus.',
    'Swap installation order, try two equal strengths and compare full retention with a disabled second effect.');
  mods('speed-yield','Speed and yield tradeoff',[rate('Base recipes',10),pct('Extra yield',25),pct('Speed loss',15,0,85)],
    'units','With module|Base production|Net rate change %',
    (r,y,p)=>h=>{
      const factor=(100+y)*(100-p)/10000;
      return [h*r*factor,h*r,(factor-1)*100];
    },
    'A better recipe can deliver fewer goods per hour if it takes longer. Multiply the retained speed by the new output per recipe.',
    'Try 20% slower with 20% more yield, then raise yield to 25%. The second combination breaks even.',
    'This is steady-state output. Ingredient savings, energy costs and a machine waiting for a full batch can change which option is useful.',
    'Apply a yield bonus and speed penalty to the same machine. Hold recipe demand and base capacity fixed.',
    'Measure output per hour. Verify the break-even yield by dividing one by the retained speed.');

  const cascade=study('Machines that build machines','tiers idle',
    'What grows when one production tier feeds the next?',
    'Kongregate’s generator analysis treats the production of lower-tier generators as a source of accelerating growth. The harbor uses whole hourly steps. New machines work from the next hour. A steady builder gives a triangular sum of machine-hours. A builder of builders adds one more accumulation and a second hour of delay.',
    'Try one starting machine, one new machine each hour and one coin per machine. Four hours pay 1 + 2 + 3 + 4 coins. In the next example the builders must themselves be built before they can add a machine.');
  const builders=()=>[field('Starting machines',0,10,1),rate('Builder output',1,1,5),rate('Coins per machine',2,1,8)];
  cascade('generator-tier','Second-tier generators',builders(),
    'coins','Builders active|Fixed fleet|Machines owned',
    (n,b,r)=>h=>[r*(n*h+b*h*(h-1)/2),r*n*h,n+b*h],
    'A builder adds a fixed number of coin machines every hour. Adding machines at a constant rate makes cumulative earnings curve upward even with no reinvestment.',
    'Start with zero machines. Inspect hours one and two to see when the first machine begins paying.',
    'Machines have no operating costs or limits. Growth is quadratic in time, so doubling the time does not imply a fixed multiplier at every starting point.',
    'Let builders create machines after each payout. Keep per-machine production and initial fleet fixed.',
    'Sum machine-hours independently and verify the first new machine contributes only on the following tick.');
  cascade('builder-tier','Third-tier generators',builders(),
    'coins','Build builders|Single builder|Builders owned',
    (n,b,r)=>h=>[r*(n*h+b*h*(h-1)*(h-2)/6),r*(n*h+h*(h-1)/2),b*h],
    'The workshop builds builders, each of which makes one coin machine per hour. This adds a second delay before the first new machine can pay. Eventually the extra production tier can overtake a direct builder.',
    'Set starting machines to zero and output to one. Follow hours one through six and find the crossing.',
    'Each higher-tier builder is free. The first workshop makes the selected number of builders per hour. The reference owns one ordinary builder throughout.',
    'Add a workshop that creates builders. Preserve the starting coin machines and record output before adding new machines and builders.',
    'Verify the first extra coin arrives two ticks after the first builder and compare the accumulated totals with a direct builder.');
  cascade('milestone-multiplier','Generator milestone multiplier',
    [hours('Buy every',3,1,20),field('Machines per threshold',2,25,10),pct('Bonus per threshold',30)],
    'coins','Milestone boost|Base fleet|Current rate',
    (d,n,p)=>{
      let base=0,boost=0;
      return h=>{
        const machines=1+floor(max(0,h-1)/d),rate=machines*(100+floor(machines/n)*p)/100;
        if(h){base+=machines;boost+=rate}
        return [boost,base,rate];
      };
    },
    'A workshop starts with one machine and adds one after each purchase interval. Every complete block of machines raises the output of the entire fleet, including machines already owned.',
    'Check the payout immediately before and after the fleet reaches ten. The rate changes by more than the value of one machine.',
    'Purchases follow a fixed schedule. Each milestone adds a percentage of the unboosted fleet rate. Bonus percentages do not compound.',
    'Apply an output bonus to the entire fleet at ownership thresholds. Preserve the acquisition schedule and per-machine rate.',
    'Check the last count below a threshold and the first boosted payout. Include old machines exactly once.');

  // Use log1p/expm1 around geometric-price boundaries. Check both neighboring
  // counts to guard against a tiny floating-point error on an exact purchase.
  function totalCost(c,p,n){
    return p?c*Math.expm1(n*Math.log1p(p/100))/(p/100):c*n;
  }
  function purchasable(bank,c,p){
    if(!p)return floor(bank/c);
    let count=max(0,floor(Math.log1p(bank*(p/100)/c)/Math.log1p(p/100)));
    while(totalCost(c,p,count+1)<=bank+1e-8)count++;
    while(totalCost(c,p,count)>bank+1e-8)count--;
    return count;
  }
  const growth=()=>pct('Price growth',10,0,30);
  const cost=()=>field('First price',10,200,40,' coins',5);
  const shopping=study('Bulk purchases','idle',
    'Does buying ten charge the correct ten prices?',
    'With multiplicative growth the total bill is a geometric sum. From starting cost c and multiplier m, buying n costs c × (mⁿ − 1) ÷ (m − 1). At m = 1 use n × c. The demonstration carries fractional prices unless a particular rule explicitly rounds them. A buy-max command must leave too little for the next purchase.',
    'Try a first price of 20 and growth of 10%. Three copies cost 20 + 22 + 24.2 = 66.2 coins. Compare against charging the first price three times. Then test zero growth.');
  shopping('bulk-quote','Bulk price quote',[cost(),growth(),field('Pack size',2,12,5)],
    'coins','All price steps|Repeat first price|Extra per copy',
    (c,p,n)=>h=>{
      // A new customer requests one pack each hour. Each starts at the same price.
      const quote=totalCost(c,p,n),flat=c*n;
      return [h*quote,h*flat,(quote-flat)/n];
    },
    'A bulk purchase should include each price increase inside the pack. Charging the opening price for every copy silently discounts later copies.',
    'Inspect one pack at hour one, then the cumulative difference across fresh customers. Set price growth to zero.',
    'Each customer starts with zero copies and buys one pack. Returning buyers with existing copies would start at a higher price.',
    'Price a pack by summing the same steps the customer would see when buying one at a time. Preserve the opening price and growth factor.',
    'Compare the bulk invoice with repeated single purchases, including zero growth.');
  shopping('buy-max','Maximum affordable quantity',[cost(),growth(),rate('Income',100,1,100)],
    'machines','Buy max|One per hour|Wallet after bulk',
    (c,p,r)=>h=>{
      const n=purchasable(h*r,c,p);
      return [n,min(h,n),max(0,h*r-totalCost(c,p,n))];
    },
    'A buy-max control finds the largest whole bundle affordable from savings. At high income it can immediately catch up to purchases slowed by a one-per-hour limit.',
    'At 100 coins per hour and a first price of 40, inspect hour one. Later, rising prices can make the purchase limit irrelevant.',
    'This comparison includes no production feedback. Every owner keeps earning the same fixed wage. Prices rise after each purchase.',
    'Buy the largest affordable geometric sequence of upgrades without changing the order or individual prices.',
    'Check the amount spent fits the wallet and one more item would exceed it. Include the flat-price case.');
  shopping('price-rounding','Rounding each price',[cost(),growth(),rate('Income',25,1,100)],
    'coins charged','Round each up|Round bill up|Copies in quote',
    (c,p,r)=>h=>{
      const n=purchasable(h*r,c,p);
      let perItem=0;
      if(p)for(let k=0;k<n;k++)perItem+=ceil(c*pow(1+p/100,k)-1e-9);
      else perItem=c*n;
      return [perItem,ceil(totalCost(c,p,n)-1e-9),n];
    },
    'Rounding every item upward can make a batch dearer than rounding its total once. Both invoices quote the same bundle chosen at fractional prices.',
    'Try a price of 10 with 5% growth. Inspect the first quote for several copies and compare the extra whole coins.',
    'An expensive rounded invoice can exceed the available income. The chart quotes both bills without executing a purchase.',
    'Compare per-copy and invoice-level upward rounding for an identical quantity and exact underlying prices.',
    'Check a purchase where the exact total fits but the rounded per-copy charge would exceed the balance.');

  const reset=study('Prestige reward bases','prestige',
    'Which earnings survive a reset?',
    'Kongregate distinguishes prestige based on lifetime earnings, the best run and a single run. Here a prestige award is the whole part of the square root of the eligible earnings divided by the unit price. Each example ignores the current unfinished run. A lifetime or record award is a total entitlement, so earlier payments are deducted before granting new points.',
    'Use a wage of 20, a 20-hour run and 100 coins per unit. The first 400 coins grant two points. Four identical completed runs yield four total points on a lifetime track, two for the best run or eight when the full per-run award repeats.');
  const resetFields=()=>[rate('Wage',20),hours('Reset interval',20,2,60),field('Coins per unit',10,300,100,'',10)];
  reset('lifetime-prestige','Lifetime prestige entitlement',resetFields(),
    'prestige points','Lifetime track|Award each run|Next payout in h',
    (r,d,c)=>h=>{
      const runs=floor(h/d),total=floor(sqrt(r*d*runs/c)),need=ceil(c*(total+1)**2/(r*d));
      return [total,runs*floor(sqrt(r*d/c)),d*need-h];
    },
    'Lifetime earnings add up before the square root and whole-point cutoff. Small runs can combine to earn a point even when each run alone falls short.',
    'Choose a wage and interval whose product is below the unit price. Compare several resets and the wait for the next lifetime payment.',
    'Permanent points have no effect on future wages here. Awarding the entire lifetime entitlement again on every reset would double count earlier earnings.',
    'Track prestige entitlement from completed lifetime earnings. Preserve the run schedule and subtract previous grants.',
    'Compare repeated runs just below the first award with one longer run and audit total paid points.');
  reset('record-prestige','Best-run prestige',resetFields(),
    'prestige points','Best run|Lifetime track|Completed runs',
    (r,d,c)=>h=>{
      const runs=floor(h/d);
      return [runs?floor(sqrt(r*d/c)):0,floor(sqrt(r*d*runs/c)),runs];
    },
    'A record-based reward pays only when the best completed run improves enough. Identical runs can raise a lifetime total without ever raising the record.',
    'Compare the first and fourth resets. Pin the result and change the run length to see how much the record can pay.',
    'Every completed run is identical in this test. Increasing skill or permanent boosts could establish new records.',
    'Base prestige on the best completed run and grant only increases in entitlement. Preserve run results and reset dates.',
    'Verify that repeating a record cannot pay it twice and compare against lifetime accumulation.');

  pairs(
    ['downgrade','breakage','Lose one rank or all ranks?','Match the target and advance chance. Look for the first point where replacement loses more total ranks.'],
    ['safe-ranks','upgrade-shield','Floor or paid protection?','Check the timing of the first possible completion and the cost of protection. Compare equal attempt budgets before interpreting the result.'],
    ['rank-deadline','failure-stack','Fixed deadline or rising chance?','Compare the first protected success with the latest guaranteed completion at the same rank target.'],
    ['bonus-stacking','stacking-penalty','Which bonus is weakened?','Use the same percentages and a base of ten. Compare the gap created by multiplying bonuses with the loss from reducing the weaker one.'],
    ['generator-tier','builder-tier','Machines or builders?','Set output to one and inspect hours one through six. Track when each new layer first pays.'],
    ['bulk-quote','price-rounding','Which quote changes the cost?','Inspect a single customer. Check the difference between omitting price growth and rounding every copy separately.'],
    ['lifetime-prestige','record-prestige','Total earnings or the best run?','At hourly income 20 compare four 20-hour runs. Look for repeated awards and compare total points.']
  );
})();
