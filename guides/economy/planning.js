// Gathering policies and exact counterfactual plans. Optimization studies
// re-plan for the displayed deadline instead of spending earlier inventory.
(() => {
  'use strict';
  const {study,field,pct,rate,hours,sources,pairs}=window.guide.bay;
  const {max,min,floor,ceil}=Math;
  const tools='https://developers.google.com/optimization/';
  sources({
    farms:['Guild Wars 2 Wiki · Shared limits across a farm','https://wiki.guildwars2.com/wiki/Node_farm'],
    pump:['Factorio Wiki · Yields that settle at a floor','https://wiki.factorio.com/Pumpjack'],
    logistic:['Duke Mathematics · Harvesting a logistic population','https://sites.math.duke.edu/~rann/labs106.2018pdfs/Lab12.Harvesting.Logistic.Populations.pdf#page=3'],
    effort:['Bai and Wang · Harvesting in a periodic environment','https://ejde.math.txstate.edu/Volumes/2003/121/bai.pdf#page=8'],
    harvest:['University of Chicago · Harvest limits and recovery','https://bfi.uchicago.edu/wp-content/uploads/2023/05/BFI_WP_2023-63-1.pdf#page=6'],
    change:['Yale · Algorithms for making change','https://zoo.cs.yale.edu/classes/cs201/topics/topic-making-change.pdf#page=1'],
    changeDP:['UMass Boston · Dynamic programming for exact change','https://www.cs.umb.edu/~nurith/cs612/dynamicProgramming_notes.pdf#page=1'],
    cargo:['Google OR-Tools · Knapsack capacity and value',tools+'pack/knapsack?hl=en'],
    recipeLP:['Google OR-Tools · Linear production constraints',tools+'lp/lp_example'],
    recipeIP:['Google OR-Tools · Requiring whole outputs',tools+'mip/mip_example'],
    assignment:['Google OR-Tools · Matching workers and tasks',tools+'assignment/assignment_example'],
    shipping:['Google OR-Tools · Minimum cost flows',tools+'flow/mincostflow'],
    jobs:['University of Washington · Weighted interval scheduling','https://courses.cs.washington.edu/courses/cse417/25au/readings/weighted_interval_scheduling.html']
  });
  const gathering=study('Gathering rights and depletion','gathering farms pump',
    'Does the next player find the node empty?',
    'Guild Wars 2 documents nodes that reset for each character and groups of nodes with a shared cap. Factorio pumpjacks provide a different example, where repeated extraction lowers yield toward a minimum. The harbor separates availability, who consumes it and how much each successful use gives.',
    'Try six accessible nodes, three visitors and an eight-hour respawn with each visitor wanting two nodes per hour. At hour one both routes deliver six. At hour two the shared route is empty while personal nodes still have stock.');
  gathering('personal-nodes','Personal gathering nodes',[field('Nodes available',1,32,6),field('Visitors',1,10,3),hours('Respawn period',8)],
    'gathers','Personal nodes|Shared world|Shared missed',
    (n,k,d)=>h=>{
      // Every window begins with a fresh map. Each player requests two nodes per hour.
      const collect=(available,wanted)=>floor(h/d)*min(available,wanted*d)+min(available,wanted*(h%d));
      const global=collect(n,k*2);
      return [k*collect(n,2),global,h*k*2-global];
    },
    'A personal node is available once to each visitor. A shared node disappears for everyone when anyone uses it. Every visitor wants two gathers per hour until the next reset.',
    'Reduce visitors to one, then bring in a crowd. Check the first hour that one version runs out of available nodes.',
    'All nodes refresh together at window boundaries. The chart counts group supply without deciding which player arrives first.',
    'Compare personal and world-wide node use on the same map with identical arrival times and reset periods.',
    'Check one player, many players and the final hour of a depleted window. Reconcile requests with completed and missed gathers.');
  gathering('cluster-cap','Shared gathering cap',[field('Patch count',1,16,5),field('Uses per patch',1,12,4),field('Area allowance',1,60,12)],
    'gathers','Area cap|Patch limits|Stranded uses',
    (n,uses,cap)=>h=>{
      const available=n*uses,window=t=>floor(h/24)*min(t,24)+min(h%24,t);
      return [window(min(available,cap)),window(available),window(available)-window(min(available,cap))];
    },
    'A cap shared by every patch can stop harvesting before individual patches are exhausted. The player attempts one gather each hour and every patch resets after 24 hours.',
    'With five patches of four uses, raise the area allowance from twelve to twenty. Check how many otherwise possible gathers are recovered per day.',
    'The third value compares actual attempts with the no-area-cap route. It excludes untouched stock that the player never had time to gather.',
    'Limit total successful gathers across a region while retaining every local patch limit and the same visits.',
    'Verify group and per-patch counters reset together. Separate time-limited omissions from losses caused by the cap.');
  gathering('yield-floor','Declining extraction yield',[rate('Initial yield',20,2,40),pct('Minimum retained',25),hours('Drop one unit every',4,1,16)],
    'units gathered','Depleting field|Initial rate|Current yield',
    (r,p,d)=>{
      let sum=0;
      return h=>{
        const current=max(r*p/100,r-floor(max(0,h-1)/d));
        if(h)sum+=current;
        return [sum,h*r,current];
      };
    },
    'The first shipment can overstate long-run production. Every completed block of extraction reduces subsequent hourly yield by one unit until a floor holds it steady.',
    'Inspect a long run at 0% and 25% retained. Compare a true plateau with continuing low-rate supply.',
    'This invented field runs continuously and uses fractional floor values. The linked pumpjack rules use their own yield scale and cycle count.',
    'Reduce yield after a fixed number of operations while preserving a minimum output. Keep the opening rate unchanged.',
    'Verify the exact tick of the first reduction and the persistent long-run rate, including a zero floor.');

  const patch=study('Renewable gathering loops','logistic effort harvest',
    'When can a depleted resource recover?',
    'The harbor grows a fictional patch of luminous kelp. In one hourly step a stock S adds r × S × (1 − S ÷ K), where r is the growth fraction and K is the capacity. Regrowth peaks at half capacity. With capacity 200 and 20% growth, the most any step can add is ten. The continuous models in the readings motivate the rule. The game uses a discrete update and invented harvesting policies.',
    'At 20% growth compare initial stocks of 50, 100 and 150. The next step adds 7.5, 10 and 7.5 respectively. Try a constant harvest of eleven and follow the collapse. Then leave a reserve and inspect long-run deliveries.');
  const stock=()=>field('Starting stock',0,200,150);
  const growth=()=>pct('Growth factor',20,2,50);
  const quota=()=>rate('Requested harvest',10,1,30);
  const grow=(s,r)=>s*r/100*(1-s/200);
  patch('density-growth','Density-dependent regrowth',[stock(),growth(),hours('Growth interval',2,1,12)],
    'resource stock','Density rule|Constant refill|Next growth',
    (s,r,d)=>{
      let current=s;
      return h=>{
        if(h&&h%d===0)current+=grow(current,r);
        return [current,min(200,s+floor(h/d)*r/2),grow(current,r)];
      };
    },
    'A sparse patch has little stock to grow from. A crowded patch has little room left. The highest growth happens midway, while the reference always adds that peak amount until full.',
    'Try starting stocks of 10, 100 and 190. Compare the next growth value at hour zero, then follow the three recoveries.',
    'Capacity is 200. This is a toy resource with no seasons, random shocks or harvesting during the comparison.',
    'Replace a fixed resource refill with density-dependent growth. Keep capacity and maximum refill equal.',
    'Test empty, half-full and full patches. Confirm growth peaks at half capacity and does not overshoot the limit.');
  patch('harvest-collapse','Harvest beyond peak growth',[stock(),growth(),quota()],
    'resource units','Current stock|Half capacity|Total gathered',
    (s,r,q)=>{
      let have=s,taken=0;
      return h=>{
        if(h){
          const ready=have+grow(have,r),amount=min(ready,q);
          have=ready-amount;taken+=amount;
        }
        return [have,100,taken];
      };
    },
    'A fixed harvest can exceed the patch’s best possible refill. Each hour the patch grows first, then the crew takes its quota or whatever remains. An empty patch stays empty.',
    'Try 20% growth and a harvest of ten from stocks just above and below 100. Then request eleven and extend the run.',
    'The half-capacity line marks peak regrowth. A harvest below that peak can still empty a severely depleted patch.',
    'Include a stock-dependent refill before a fixed extraction quota. Preserve the request schedule and initial resource amount.',
    'Test above and below peak refill from both sparse and abundant starts. Record the first unmet request and final reserve.');
  patch('proportional-harvest','Effort-based harvesting',[stock(),growth(),pct('Fraction gathered',10,1,40)],
    'resource stock','Fixed effort|Fixed request|Taken this hour',
    (s,r,p)=>{
      let share=s,fixed=s;
      return h=>{
        const taken=h?share*p/100:0;
        if(h){
          share+=grow(share,r)-taken;
          fixed=max(0,fixed+grow(fixed,r)-s*p/100);
        }
        return [share,fixed,taken];
      };
    },
    'A fixed effort removes a share of the stock visible at the start of the hour. A fixed request keeps taking the first hour’s amount. Both harvests start equal and separate as the patch changes.',
    'At stock 150 and growth 20%, harvest 10% per hour. Inspect what happens as the fixed request keeps asking for 15.',
    'Growth and proportional catch use the same opening stock. Fractions are allowed. Large harvest shares can still drive the patch toward zero.',
    'Compare a stock-proportional gathering rule with a fixed amount calibrated to the same first action.',
    'Match the first withdrawal exactly. Track both remaining stock and hourly harvest as the patch declines.');
  patch('harvest-reserve','Minimum harvest reserve',[field('Protected stock',0,180,90),growth(),rate('Requested harvest',15,1,30)],
    'units gathered','Protect reserve|Take full quota|Remaining stock',
    (reserve,r,q)=>{
      let guarded=150,plain=150,a=0,b=0;
      return h=>{
        if(h){
          guarded+=grow(guarded,r);plain+=grow(plain,r);
          const take=min(q,max(0,guarded-reserve)),other=min(q,plain);
          guarded-=take;plain-=other;a+=take;b+=other;
        }
        return [a,b,guarded];
      };
    },
    'A minimum reserve protects the material needed for future growth. The crew takes only the amount above the reserve, even when the requested harvest is larger.',
    'Try a reserve of 90, 20% growth and a request of 15. Jump to First gap at hour 11. Compare the harvest totals at hours 20 and 30 to see them reverse order.',
    'Both patches start at 150. A reserve above the current stock blocks harvesting until recovery. The rule cannot replace a completely empty patch.',
    'Protect a minimum renewable stock while preserving the original request rate and growth rule.',
    'Check an initial stock below the reserve, the first restricted harvest and cumulative deliveries over a longer run.');

  const bundles=study('Packing and exact purchases','cargo change changeDP',
    'Can a locally attractive choice waste inventory space?',
    'In a 0–1 knapsack each object can be selected once. A good value-to-weight ratio need not lead to the best combination of whole items. Exact change is a related allocation problem with repeated denominations. The harbor computes the best attainable value or smallest count for each capacity before comparing it with a greedy choice.',
    'At capacity ten the six-slot chest worth 13 has a higher value per slot than either five-slot crate worth ten. Taking the chest leaves four useless slots. The two crates earn 20. Then try paying twelve with coins worth one, six and ten.');
  const loadFields=()=>[field('Boat capacity',4,16,10),field('Chest size',3,10,6),field('Chest value',4,30,13,' coins')];
  function pack(cap,size,value){
    const goods=[[size,value],[5,10],[5,10]],best=Array(cap+1).fill(0);
    for(const [w,v] of goods)for(let k=cap;k>=w;k--)best[k]=max(best[k],best[k-w]+v);
    goods.sort(([a,x],[b,y])=>y/b-x/a);
    let room=cap,greedy=0,space=cap,part=0;
    for(const [w,v] of goods){
      if(room>=w){room-=w;greedy+=v}
      const take=min(space,w);
      part+=v*take/w;space-=take;
    }
    return {best:best[cap],greedy,room,part};
  }
  bundles('cargo-knapsack','Cargo knapsack',loadFields(),
    'coins earned','Best whole load|Value per slot|Greedy space left',
    (cap,w,v)=>{
      const cargo=pack(cap,w,v);
      return h=>[h*cargo.best,h*cargo.greedy,cargo.room];
    },
    'Each hourly trip offers a chest and two identical five-slot crates worth ten coins each. Picking the highest value per slot first can strand space that smaller combinations could use.',
    'At capacity ten inspect one trip. Then shrink the chest until one crate fits beside it and compare both strategies.',
    'Items cannot be divided and every trip starts fresh. The greedy rule favors the chest on equal value density.',
    'Choose the most valuable combination of whole objects under a cargo capacity. Preserve the offered items and allow each at most once.',
    'Enumerate a small case to check the optimum. Compare item value per slot with the actual whole load.');
  bundles('divisible-cargo','Divisible cargo',loadFields(),
    'coins earned','Split any load|Whole crates|Gain per trip',
    (cap,w,v)=>{
      const cargo=pack(cap,w,v);
      return h=>[h*cargo.part,h*cargo.best,cargo.part-cargo.best];
    },
    'Bulk goods can fill the last few spaces at a proportional value. Whole crates cannot. The boat takes one chest plus two five-slot offers worth ten each, subject to capacity.',
    'At capacity ten compare the value of splitting the last offer with the best whole-crate solution. Increase capacity until everything fits.',
    'The model permits arbitrary fractions of each offer without packaging expense. The result is an upper bound when cargo is indivisible.',
    'Compare divisible and indivisible cargo on the same capacity and offers. Preserve value per unit of material.',
    'Verify that allowing splits cannot lower the optimum and that the difference vanishes when all cargo fits.');
  bundles('change-making','Fewest coins for exact change',[field('Middle coin',2,7,6),field('Large coin',8,20,10),rate('Amount earned',12,1,24)],
    'coins needed','Fewest coins|Largest first|Amount due',
    (m,l,r)=>{
      const counts=[0];
      return h=>{
        const amount=h*r;
        for(let x=counts.length;x<=amount;x++)counts[x]=1+min(...[1,m,l].filter(c=>c<=x).map(c=>counts[x-c]));
        return [counts[amount],floor(amount/l)+floor((amount%l)/m)+(amount%l)%m,amount];
      };
    },
    'Paying the largest denomination first can leave several one-coin leftovers. The best exact payout tries every affordable last coin and reuses the best count for the remainder.',
    'Try a middle coin of six, a large coin of ten and an amount of twelve. Two sixes beat a ten and two ones.',
    'At every hour we quote one payment for all accumulated earnings. Denominations are unlimited and one-unit coins always exist.',
    'Minimize the number of coins in an exact reward payout while preserving total value and available denominations.',
    'Compare against the largest-coin-first rule and check a case where a smaller denomination wins.');

  // Output X consumes (3 ore, 1 timber) and is worth 10. Output Y consumes
  // (1 ore, 3 timber). Evaluate each feasible X and take the most remaining Y.
  function workshop(ore,timber,value){
    const limit=min(floor(ore/3),timber);
    const y=x=>min(ore-3*x,floor((timber-x)/3));
    let best=0,bestX=0;
    for(let x=0;x<=limit;x++){
      const revenue=10*x+value*y(x);
      if(revenue>best){best=revenue;bestX=x}
    }
    const greedy=limit*10+value*y(limit);
    // The fractional relaxation reaches its maximum at an axis intercept
    // or the intersection of 3X+Y=ore and X+3Y=timber.
    const crossX=(3*ore-timber)/8,crossY=(3*timber-ore)/8;
    const cross=crossX<0||crossY<0?0:10*crossX+value*crossY;
    const relaxed=max(10*min(ore/3,timber),value*min(ore,timber/3),cross);
    return {best,bestX,greedy,relaxed};
  }
  const inputFields=()=>[rate('Ore',9,1,16),rate('Timber',9,1,16),field('Skiff value',1,10,9,' coins')];
  const recipe=study('Choosing a production plan','recipeLP recipeIP',
    'Could a cheaper recipe earn more from the same ingredients?',
    'An anchor sells for ten and uses three ore and one timber. A skiff uses one ore and three timber. At each hour the chart asks what one batch could earn from all resources received so far. The integer solution tries every feasible anchor count. The continuous upper bound permits fractions of a craft. These are fresh quotes for each deadline, with no spending carried from earlier quotes.',
    'At hour one use nine ore, nine timber and a skiff value of nine. Three anchors earn 30. Two anchors and two skiffs earn 38. Fractional production could earn 42.75. The next hour the best whole mix may be different.');
  recipe('recipe-mix','Best recipe mix',inputFields(),'coins available','Best whole mix|Anchors first|Best anchor count',
    (o,w,v)=>h=>{
      const plan=workshop(o*h,w*h,v);return [plan.best,plan.greedy,plan.bestX];
    },
    'A more valuable anchor can use ore that would complete several skiffs. Try every feasible number of anchors and fill the remaining budget with skiffs.',
    'Inspect hour one. Lower skiff value until making anchors first is just as good. Then raise only ore delivery.',
    'This is a plan for a single sale at the chosen hour. Both products have unlimited demand. Machines and finishing time are excluded.',
    'Maximize sale value across two whole-item recipes sharing ore and timber. Preserve both cost vectors and delivered inputs.',
    'Check both constraints on the selected mix and compare with filling the high-price recipe first.');
  recipe('fractional-bound','Fractional recipe bound',inputFields(),'coins available','Fractional ceiling|Whole products|Rounding gap',
    (o,w,v)=>h=>{
      const plan=workshop(o*h,w*h,v);
      return [plan.relaxed,plan.best,plan.relaxed-plan.best];
    },
    'A continuous model can divide a craft into fractions to use every ingredient. A discrete workshop can make only whole products. The difference is the cost of indivisibility at this deadline.',
    'At the default rates compare hour one with hour four. The fractional advantage can disappear when both ingredients divide cleanly.',
    'This upper bound is useful for checking plans. It is not a craftable inventory, and rounding each suggested quantity up can overspend materials.',
    'Compare the optimal whole-item plan with an otherwise identical model that permits fractional recipes.',
    'Verify the relaxed value never falls below the integer result. Inspect a stock level where they agree.');
  recipe('marginal-input','Value of one extra material',inputFields(),'extra coins','One more ore|One more timber|Base plan value',
    (o,w,v)=>h=>{
      const ore=o*h,timber=w*h,base=workshop(ore,timber,v).best;
      return [workshop(ore+1,timber,v).best-base,workshop(ore,timber+1,v).best-base,base];
    },
    'One more unit is valuable when it completes a recipe or makes a better mix possible. A large stock can still need one specific ingredient at the next threshold.',
    'Step through hours one to four. Inspect when one spare ore or one spare timber first increases the best sale.',
    'The model recalculates the entire discrete plan. The gain from one unit cannot be assumed to hold for ten more, or for an already assembled shipment.',
    'Re-optimize the same recipes with one extra unit of each material separately. Keep every other input and sale price fixed.',
    'Subtract the original optimum from each alternative and verify no extra input reduces the attainable value.');

  const schedules=study('Assigning work and routes','assignment shipping jobs',
    'Which local choice can block the rest of the plan?',
    'An assignment problem reserves a worker for one task. A minimum-cost flow sends stock between suppliers and depots under capacity limits. Weighted interval scheduling chooses compatible jobs by total reward. In each case an inexpensive or quick first move can remove a valuable option elsewhere. The harbor calculates both a local rule and a complete small plan.',
    'Give the first sailor 12 hauling and ten mending, and the second eleven hauling and two mending. Picking the highest hauling score first yields 14. Swapping the jobs yields 21. Keep both characters and change only their assignment.');
  schedules('crew-assignment','Crew assignment',[field('First hauling',1,20,12),field('First mending',1,20,10),field('Second hauling',1,20,11)],
    'coins earned','Best assignment|Hauling first|Gain per shift',
    (a,b,c)=>h=>{
      const direct=a+2,swap=b+c,best=max(direct,swap),greedy=a>=c?direct:swap;
      return [best*h,greedy*h,best-greedy];
    },
    'One sailor can haul or mend, never both. The second earns two coins mending. Choosing the best hauler first can leave the other job with a poor match.',
    'Raise the first sailor’s hauling score and watch for a change in the best pairing. Inspect what happens at a tie.',
    'Each hour is a fresh shift with one task of each kind. The greedy rule gives ties to the first sailor. There is no fatigue or learning.',
    'Assign one sailor per task to maximize total crew earnings. Preserve each sailor’s individual rates.',
    'Test both legal pairings and compare the optimum with staffing the hauling job first.');
  schedules('cargo-routing','Minimum-cost cargo routing',[field('North supply',1,20,10),field('Dock A demand',1,20,10),field('South to B cost',1,14,9,' coins')],
    'delivery cost','Best routes|Dock A first|North sent to B',
    (s,d,c)=>h=>{
      // Each hour sends all 20 units. Let x be the flow North → A.
      const lo=max(0,s+d-20),hi=min(s,d);
      const cost=x=>x+3*(s-x)+2*(d-x)+c*(20-s-d+x);
      const x=cost(lo)<cost(hi)?lo:hi;
      return [h*cost(x),h*cost(hi),s-x];
    },
    'Two ports fill two docks with 20 units each hour. North costs one per unit to A and three to B. South costs two to A and the selected rate to B. Saving North for B can avoid a much larger charge.',
    'Keep both supply and demand at ten. Change South to B cost from three to nine. Check where the cheapest route switches.',
    'The other port provides the remaining supply and the other dock receives the remaining demand. All links have room for the whole shipment.',
    'Minimize total hauling cost while respecting both port supplies and both dock demands. Keep total cargo fixed.',
    'Check conservation at all four locations and compare against filling Dock A from the cheapest port first.');
  schedules('contract-schedule','Weighted contract schedule',[field('Short trip pays',1,30,10,' coins'),field('Long trip pays',1,80,35,' coins'),hours('Long offer interval',6,1,16)],
    'coins by deadline','Best schedule|Earliest finish|Gain',
    (a,b,d)=>{
      const best=[0];
      return h=>{
        if(h){
          const quick=h%2===0?best[h-2]+a:0,slow=h>=5&&(h-5)%d===0?best[h-5]+b:0;
          best[h]=max(best[h-1],quick,slow);
        }
        const greedy=floor(h/2)*a;
        return [best[h],greedy,best[h]-greedy];
      };
    },
    'Two-hour jobs leave every two hours. Five-hour contracts start at hour zero and repeat on their own schedule. The earliest finish can block a more valuable trip on the only available boat.',
    'Compare hours four, five and six. Each point gives the best plan for that deadline. Change the long contract payment to see when it is worth reserving the boat.',
    'The optimum assumes all offers are known. Each hour re-plans from the beginning with that deadline. A player cannot undo a voyage already taken.',
    'Maximize total reward over non-overlapping contracts that finish by a chosen deadline. Preserve departure times and durations.',
    'Enumerate a short schedule, compare with earliest-finish order and allow one job to start exactly when another ends.');

  pairs(
    ['personal-nodes','cluster-cap','Who shares the limit?','Compare an entire map of per-visitor nodes with an area-wide cap. Inspect the moment otherwise available gathers stop.'],
    ['density-growth','harvest-collapse','Growth or depletion?','Use a one-hour growth interval. Check the same starting stock with and without a fixed request.'],
    ['harvest-collapse','proportional-harvest','Fixed take or fixed effort?','Start at 150 and compare a quota of 15 with a 10% harvest. Both make the same first withdrawal.'],
    ['cargo-knapsack','divisible-cargo','May cargo be split?','Use identical capacity, value and chest size. Compare the best legal whole load with the fractional ceiling.'],
    ['recipe-mix','fractional-bound','Best whole mix or continuous bound?','Use Show both views with identical ore and timber. Track the first hour when the fractional plan is actually attainable.'],
    ['crew-assignment','cargo-routing','Match a worker or split a shipment?','Check which local choice blocks a better match. Compare earnings in the first example with costs in the second.']
  );
})();
