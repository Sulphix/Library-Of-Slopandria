// Deterministic hourly fixtures. Every intermediate queue has a stated order
// of operations. The quality examples propagate expected material, not a seed.
(() => {
  'use strict';
  const {study,field,pct,rate,hours,sources,pairs}=window.guide.bay;
  const {min,max,floor,ceil,pow,sqrt}=Math;
  const wiki='https://wiki.factorio.com/';
  sources({
    little:['Columbia University · Throughput, work in process and cycle time','https://www.columbia.edu/~gmg2/4000/pdfold/throughput.pdf#page=1'],
    kanban:['MIT · Kanban cards and buffer control','https://web.mit.edu/manuf-sys/www/amb.summary.html'],
    scheduling:['Gordon College · Queue policies and round robin','https://www.cs.gordon.edu/courses/cs322/lectures/cpu_scheduling.html'],
    aging:['NYU · Short jobs, starvation and priority aging','https://cs.nyu.edu/~gottlieb/courses/os/scheduling-eric.pdf#page=3'],
    splitter:['Factorio Wiki · Lane balancing, filters and priority',wiki+'Belt_transport_system'],
    coProduct:['Factorio Wiki · Blocked refinery outputs and conversion',wiki+'Oil_processing'],
    stacks:['Factorio Wiki · Inventory stacks',wiki+'Stack'],
    quality:['Wube Software · Designing quality and recycling','https://www.factorio.com/blog/post/fff-375'],
    qualityMap:['Factorio Wiki · Quality rolls and transition probabilities',wiki+'Quality'],
    qualityLoop:['Factorio Wiki · Modeling quality upcycling',wiki+'Tutorial:Quality_upcycling_math'],
    cell:['Factorio Wiki · Accumulator capacity and rate limits',wiki+'Accumulator'],
    grid:['Factorio Wiki · Electricity supply and storage',wiki+'Electric_system'],
    latch:['Factorio Wiki · Two-threshold switching with memory',wiki+'Tutorial:Circuit_network_cookbook'],
    bullwhip:['Lee, Padmanabhan and Whang · The bullwhip effect','https://www.gsb.stanford.edu/faculty-research/publications/information-distortion-supply-chain-bullwhip-effect'],
    bullstudy:['MIT · Order stability in supply chains','https://web.mit.edu/jsterman/www/Order_Stability_070505.pdf#page=2'],
    eoq:['NC State · Economic order quantity','https://scm.ncsu.edu/scm-articles/article/economic-order-quantity-eoq-model-inventory-management-models-a-tutorial']
  });
  const line=study('Production lines','little kanban delay',
    'Can a slow trip still deliver a crate every hour?',
    'A line can hold several jobs in different stages. Its limits include the stage rate and the number of jobs allowed in flight. Kanban cards circulate back when a job leaves. Little’s law relates long-run average work in progress to throughput times average time in the system. The first hours after startup can differ from that long-run target.',
    'Use four stages and two jobs per hour. With eight cards the line releases two jobs each hour and the first jobs finish at hour four. With four cards look for alternating starts and gaps.');
  line('pipeline','Pipelined production',[field('Stages',2,10,4),field('Parallel lanes',1,12,2),hours('Time per stage',2,1,8)],
    'finished jobs','Overlap stages|One job per lane|Jobs in process',
    (n,lanes,d)=>h=>{
      const slots=floor(h/d),finished=max(0,slots-n+1);
      return [lanes*finished,lanes*floor(slots/n),lanes*(ceil(h/d)-finished)];
    },
    'A different job can occupy every stage. Both policies take the same time to finish the first job, then the overlapping line delivers much more often.',
    'At four stages taking two hours each, compare hours eight, ten and sixteen. The first payout happens together.',
    'All stages have matching capacity and never fail. A slow stage would set a lower sustainable rate.',
    'Overlap successive jobs across dedicated stations while preserving work per job and each station’s speed.',
    'Check the first completion time and the spacing between later completions against a one-job-at-a-time line.');
  line('kanban','Work-in-progress limit',[field('Release cards',1,36,5),hours('Line duration',4,1,12),rate('Start capacity',2,1,10)],
    'finished jobs','With cards|Unlimited cards|Cards in use',
    (cards,d,r)=>{
      let held=0,done=0;
      const started=[];
      return h=>{
        if(h){
          const n=min(r,cards-held);
          started.push(n);held+=n;
          if(started.length===d){const out=started.shift();held-=out;done+=out}
        }
        return [done,r*max(0,h-d+1),held];
      };
    },
    'A job borrows a card before work begins and returns it at the end of its final hour. Too few cards can leave open start slots unused even with a full order queue.',
    'Set release cards to start capacity times line duration. Lower the count by one and watch the first short shipment.',
    'Every job follows the same fixed route. A different duration or changing demand can shift the useful card limit.',
    'Limit work in progress with reusable release cards. Keep the same line duration and maximum starts per hour.',
    'Count held cards each hour, check that none are reused early and find the smallest limit that sustains full starts.');
  line('little-law','Average work in progress',[field('Crates per boat',1,36,12),hours('Boat spacing',4),hours('Time inside',6)],
    'crates','Observed average|Long-run target|Inside this hour',
    (n,period,d)=>{
      let total=0;
      return h=>{
        const active=h?ceil(h/period)-ceil(max(0,h-d)/period):0;
        total+=active*n;
        return [h?total/h:0,n*d/period,n*active];
      };
    },
    'A boat delivers a batch at hour one, then regularly. Each crate spends a fixed time in the depot. Average stock approaches arrival rate multiplied by time inside.',
    'Read the instantaneous count and its average separately. At 12 crates every four hours for six hours, the long-run target is 18.',
    'The average counts every hour a crate occupies space, including its final hour. A finite run starts empty. A growing backlog has no stable long-run average.',
    'Estimate depot occupancy from average throughput and dwell time. Keep batch timing fixed and measure actual crate-hours.',
    'Divide total crate-hours by elapsed hours. Check the long-run value and report the larger burst capacity needed.');
  line('buffer-block','Blocked upstream station',[rate('Cutting capacity',8,1,20),rate('Packing capacity',3,1,20),field('Bin size',1,80,16)],
    'parts cut','With bin limit|Unrestricted|Parts packed',
    (cut,pack,cap)=>{
      let inside=0,made=0,done=0;
      return h=>{
        if(h){
          const out=min(inside,pack);inside-=out;done+=out;
          const input=min(cap-inside,cut);inside+=input;made+=input;
        }
        return [made,h*cut,done];
      };
    },
    'Packing takes stock from the bin before cutting supplies it each hour. A full bin stalls the cutter. A bin smaller than a single packing shift can also starve the packer.',
    'Raise bin size above the hourly packing capacity. Watch when blocking begins and whether the number packed changes.',
    'No part can skip the bin or be packed in the same hour it was cut. A direct handoff would alter the startup delay.',
    'Stop an upstream station when its intermediate bin fills. Preserve both station rates and the handoff order.',
    'Verify cut parts equal packed parts plus stock. Distinguish a delayed first block from a lasting throughput gain.');

  const work=study('Who goes first at the bench?','scheduling aging delay',
    'Does clearing more orders help the oldest customer?',
    'Scheduling research distinguishes completion count, first response and starvation. The harbor borrows queue policies from processor scheduling and treats one work hour as a unit of service. The examples describe workshop rules. They do not measure satisfaction or assume that a quest can always be paused.',
    'Start with one eight-hour commission and eight one-hour jobs. After eight hours, the short-first queue has finished eight orders. A queue honoring the first commission has finished one. Both end at hour sixteen.');
  work('shortest-first','Shortest job first',[hours('Large job',8,4,36),hours('Small job',1,1,3),field('Small jobs',1,32,8)],
    'orders finished','Short jobs first|Original order|Total work left',
    (long,small,n)=>h=>{
      const work=long+n*small;
      return [min(n,floor(h/small))+Number(h>=work),h<long?0:1+min(n,floor((h-long)/small)),max(0,work-h)];
    },
    'One large order is first in line. Choosing the shortest remaining job before starting work clears more customers early, but the large order can finish last.',
    'At the first large-job deadline compare the two completion counts. Then check the last completion on both routes.',
    'All orders arrive at once, durations are known and switching between completed jobs costs nothing.',
    'Compare shortest-job-first service with arrival order for the same finite batch and one workstation.',
    'Check the large customer’s wait, early completion count and equal end time for the whole batch.');
  work('priority-aging','Priority aging',[hours('Priority after',6,1,35),hours('Large job',8,2,24),field('Small jobs ahead',1,120,40)],
    'hours on large job','Age promotion|Short jobs first|Small jobs left',
    (wait,long,n)=>h=>{
      const progress=min(long,max(0,h-min(wait,n)));
      return [progress,min(long,max(0,h-n)),max(0,n-(h-progress))];
    },
    'A large job can wait behind many short ones. After the chosen wait it becomes the next job and runs to completion. The remaining small jobs resume afterward.',
    'Increase the short backlog beyond the inspection hour. Compare progress on the large order and the small jobs still waiting.',
    'The small jobs each take one hour. This example uses a single promotion deadline. Other queues may raise priority gradually.',
    'Promote a waiting large commission after a defined delay while retaining the same service capacity.',
    'Check the latest start and count how many small jobs the promotion postpones.');
  work('work-slicing','Round-robin workshop',[field('Orders',2,12,5),hours('Hours per order',8,2,20),hours('Work slice',2,1,10)],
    'orders started','Take turns|Finish first|Rotating finishes',
    (n,d,slice)=>{
      const queue=Array(n).fill(d);
      let seen=0,index=0,budget=slice,finished=0;
      return h=>{
        if(h&&finished<n){
          if(queue[index]===d)seen++;
          if(!--queue[index])finished++;
          if(!--budget||queue[index]===0){
            budget=slice;
            if(finished<n)do{index=(index+1)%n}while(!queue[index]);
          }
        }
        return [seen,min(n,ceil(h/d)),finished];
      };
    },
    'Taking turns gives more customers an early start. With equal orders and one worker, the first completion can come much later than when the oldest order runs uninterrupted.',
    'Use a one-hour slice and inspect when every order has started. Compare that with the first finish on the rotating route.',
    'Partly completed work is safe to store and has no setup cost. Reheating a furnace or reloading a tool could erase the benefit.',
    'Rotate between equally sized commissions after each time slice. Preserve total labor and resume partial jobs exactly.',
    'Compare the first and last starts, first completion and final time against uninterrupted service.');
  work('setup-batch','Batch setup time',[field('Items per batch',1,16,6),hours('Setup time',3,1,12),hours('Time per item',1,1,5)],
    'finished items','One shared setup|Set up each item|Hours saved',
    (n,setup,d)=>h=>{
      const cycle=setup+n*d,full=floor(h/cycle),partial=floor(max(0,h%cycle-setup)/d);
      return [full*n+partial,floor(h/(setup+d)),setup*(full*(n-1)+max(0,partial-1))];
    },
    'Changing tools once for several items spreads setup time across the batch. Each completed item ships immediately, even when the rest of the batch is unfinished.',
    'Check the first delivery. Then compare a one-item and six-item batch at the same setup time.',
    'Demand never stops and every item uses the same tools. Waiting for enough customer orders to form a batch would add a different delay.',
    'Share one setup period across a batch and keep per-item work and demand fixed.',
    'Check the first output and count setup hours avoided for the same number of completed items.');

  const routing=study('Routing stock through a factory','splitter coProduct stacks',
    'Is there a shortage, or is material stuck on the wrong side?',
    'Factorio documents separate belt lanes, priority outlets, inventory stacks and recipes that stall when one output is full. The harbor strips out movement animation and accounts for discrete items each hour. A full side tank can idle a refinery that has plenty of feedstock. Empty space on the wrong lane can also hide a bottleneck.',
    'Give the refinery six cycles per hour, eight units of side storage and two units of drain. Each cycle produces one unit of each output. After six cycles in hour one, the drain makes room for only four new cycles in hour two. Then it permits two each hour.');
  routing('lane-balance','Independent conveyor lanes',[rate('Left input',9,0,20),rate('Right input',2,0,20),rate('Capacity per lane',6,1,16)],
    'items moved','Balanced lanes|Separate lanes|Blocked items',
    (a,b,cap)=>h=>{
      const isolated=min(cap,a)+min(cap,b);
      return [h*min(a+b,2*cap),h*isolated,h*(a+b-isolated)];
    },
    'One overloaded lane can back up beside an empty lane. Redistributing before the bottleneck lets both lanes carry the same item.',
    'Bring the two inputs closer together. The gain disappears when neither lane needs the other’s spare capacity.',
    'The two materials are interchangeable. A downstream sorter that requires specific lanes could make balancing harmful.',
    'Redistribute compatible cargo across two conveyor lanes. Preserve total belt capacity and the incoming units.',
    'Compare throughput with isolated lanes and verify it never exceeds total input or total carrying capacity.');
  routing('splitter-priority','Priority outlet',[rate('Incoming items',8,1,24),rate('Main line capacity',7,1,20),rate('Side line capacity',6,1,20)],
    'items sent to side','Main first|Even split|Total delivered',
    (inflow,main,side)=>h=>{
      const amount=min(inflow,main+side);
      return [h*max(0,amount-main),h*min(side,max(amount-main,floor(amount/2))),h*amount];
    },
    'Feeding the main line first can starve the side workshop while the factory still ships the same total. An even split sends odd leftovers to the main line and redirects overflow.',
    'Set incoming items equal to main capacity. Look at the side line while total delivered still matches supply.',
    'The main and side lines can instantly accept their full hourly capacity. There is no storage between ticks.',
    'Compare priority and even output routing for the same two consumers and one stream of items.',
    'Check a saturated main line, a full side line and an input smaller than main demand. Reconcile all delivered units.');
  routing('byproduct-block','Byproduct backpressure',[rate('Cycles available',6,1,24),field('Side tank size',1,60,8),rate('Side drain',2,0,20)],
    'main units','Coupled outputs|No blockage|Side tank',
    (cycles,cap,drain)=>{
      let tank=0,done=0;
      return h=>{
        if(h){
          tank=max(0,tank-drain);
          const made=min(cycles,cap-tank);tank+=made;done+=made;
        }
        return [done,h*cycles,tank];
      };
    },
    'Every refinery cycle fills one main order and creates one side unit. Empty the side tank first each hour. The main line stops whenever the next byproduct would not fit.',
    'Turn the drain off and increase the tank. The plant runs longer but still stops. Restore the drain and compare final slopes.',
    'The side material has no useful destination here. A conversion recipe could also supply the main line.',
    'Require free space for both outputs before starting a refinery cycle. Preserve the available cycles and unlimited main demand.',
    'Check the first blocked hour and compare added storage with a faster side drain.');
  routing('byproduct-conversion','Converting a side product',[rate('Cycles available',6,1,24),field('Tank size',2,60,8),rate('Conversion slots',2,0,16)],
    'main units','Convert side units|Discard same units|Extra main units',
    (cycles,cap,slots)=>{
      let tank=0,base=0,extra=0;
      return h=>{
        if(h){
          const made=min(slots,floor(tank/2));tank-=2*made;extra+=made;
          const fresh=min(cycles,cap-tank);base+=fresh;tank+=fresh;
        }
        return [base+extra,base,extra];
      };
    },
    'Each pair of leftover side units can make one more main product. The comparison discards exactly those same side units, so both routes free identical space.',
    'Compare zero and three conversion slots at six cycles per hour. Inspect hour one before any byproduct is available.',
    'This conversion uses no extra labor or energy. A competing use for the side material would change its value.',
    'Convert pairs of stored byproducts before the next cycle. Preserve the same amount of tank space released in the discard reference.',
    'Verify one leftover cannot convert, the initial hour has no conversion and each extra main unit consumes exactly two side units.');
  routing('slot-fragmentation','Inventory stack fragmentation',[field('Inventory slots',2,30,8),field('Items per stack',2,32,10),field('Item types',1,16,5)],
    'items stored','Separate stacks|Shared stack|Trapped space',
    (slots,size,types)=>{
      const count=Array(types).fill(0);
      let used=0,total=0;
      return h=>{
        if(h){
          const i=(h-1)%types;
          if(count[i]%size||used<slots){
            if(count[i]%size===0)used++;
            count[i]++;total++;
          }
        }
        return [total,min(h,slots*size),used*size-total];
      };
    },
    'Different item types cannot share a stack. One item arrives each hour, rotating through types. All slots can be occupied while some stacks still have room.',
    'At eight slots with ten per stack, rotate five item types. Find the first rejected item and inspect unused spaces in existing stacks.',
    'Rejected items disappear immediately. Trapped space is available to matching types and excludes completely empty slots.',
    'Enforce type-specific stack limits on a repeating pickup stream. Preserve total slots and maximum stack size.',
    'Compare actual pickups with fully interchangeable storage. Verify a matching pickup can still enter a partial stack when all slots are occupied.');

  const power=study('Power and reserve capacity','cell grid latch',
    'Is the battery too small or too slow?',
    'Factorio distinguishes the amount of energy a device can store and the rate at which it accepts or delivers energy. A circuit can also remember whether a generator is running, waiting for a second threshold before switching off. These studies use abstract game units, alternating six-hour shifts and fixed loads.',
    'A factory needs six units per hour for a six-hour night. If the battery starts full, 36 stored units cover the shift only if at least six can be delivered each hour. Compare the last night hour while changing the rate limit alone.');
  const daylight=()=>rate('Day production',12,6,24);
  const battery=()=>field('Storage capacity',2,96,36);
  // A fixed six-hour day followed by six hours without production.
  function batteryTick(supply,cap,charge,discharge){
    let stored=0,total=0;
    return h=>{
      if(h){
        const solar=(h-1)%12<6?supply:0,base=min(solar,6);
        const drain=min(6-base,discharge,stored);
        stored+=min(solar-base,charge,cap-stored)-drain;
        total+=base+drain;
      }
      return [total,stored];
    };
  }
  power('charge-limit','Charge rate limit',[daylight(),battery(),rate('Charge rate',3,1,18)],
    'energy served','Charge limited|Free charging|Stored energy',
    (power,cap,r)=>{
      const actual=batteryTick(power,cap,r,6),unlimited=batteryTick(power,cap,Infinity,6);
      return h=>{const [served,left]=actual(h);return [served,unlimited(h)[0],left]};
    },
    'A short burst of surplus can be wasted while storage is still half empty. Daytime production serves six units of demand first. Only the remaining energy can charge the battery.',
    'With 12 units produced per hour, inspect storage at hour six. Raising charge rate above six cannot store extra energy.',
    'Unstored energy disappears. The empty initial battery and ideal conversion isolate charge speed.',
    'Limit energy accepted per tick. Keep storage size, generation schedule and demand fixed.',
    'Check the first six hours of stored energy and the first shortfall at night against unrestricted charging.');
  power('discharge-limit','Discharge rate limit',[daylight(),battery(),rate('Release rate',3,1,12)],
    'energy served','Release limited|Free discharge|Stored energy',
    (power,cap,r)=>{
      const actual=batteryTick(power,cap,Infinity,r),unlimited=batteryTick(power,cap,Infinity,6);
      return h=>{const [served,left]=actual(h);return [served,unlimited(h)[0],left]};
    },
    'Power can fail with energy still stored. The battery may release fewer units per hour than the six required at night even when the tank is full.',
    'At hour 12 compare release rates of three and six. Check whether stored energy remains beside a shortfall.',
    'The load never changes and storage does not leak. A bigger battery cannot make the discharge port faster.',
    'Cap the energy delivered per tick under a fixed demand schedule. Preserve storage capacity and charging.',
    'Test a full battery with a rate below demand. Track both unmet demand and energy left in reserve.');
  power('generator-hysteresis','Backup generator hysteresis',[field('Switch on at',2,30,20),field('Switch off at',40,100,80),rate('Generator output',12,7,24)],
    'generator starts','Two thresholds|One threshold|Stored energy',
    (low,high,r)=>{
      function controller(top){
        let tank=100,active=false,starts=0;
        return h=>{
          if(h){
            if(!active&&tank<=low){active=true;starts++}
            else if(active&&tank>=top)active=false;
            tank=max(0,min(100,tank+(active?r:0)-6));
          }
          return [starts,tank];
        };
      }
      const band=controller(high),single=controller(low+1);
      return h=>{const [starts,level]=band(h);return [starts,single(h)[0],level]};
    },
    'A backup generator remembers whether it is running. It starts at the low mark, serves six units of demand per hour and stays on until storage reaches the upper mark.',
    'Compare the number of starts behind a wide gap with a controller that shuts off immediately above the low mark. Change the recharge rate.',
    'Storage starts at 100. Decisions happen before each whole-hour step, so the charge can cross a threshold before the switch reacts.',
    'Use separate start and stop thresholds for an automatic backup generator. Preserve generator output and demand.',
    'Count starts against a single-threshold rule and check the remembered state between thresholds.');

  const upgrade=study('Quality and rework','quality qualityMap qualityLoop',
    'How much material survives the quality filter?',
    'Wube describes quality improvements, repeated chances during a production chain and reprocessing inferior results. A transition table follows expected material moving between grades. The first promotion has its own odds. Each promotion can trigger another roll at the repeat chance, up to the grade cap. A recovered fraction returns on the following pass. Compounded grade chances and compounded material losses are tracked separately.',
    'Try two stages at 25% promotion and a target two grades higher. Turn repeat rolls off and 6.25% reach the target. At 10% repeat chance, 10% reach it. In both cases 43.75% improve at least once. Compare those odds with the material lost in the separate recycling experiment.');
  upgrade('quality-chain','Quality through a recipe chain',[pct('Promotion chance',25,1,95),field('Required promotions',2,8,2),pct('Repeat chance',10)],
    'chance (%)','At target|Any upgrade|Steps taken',
    (p,n,repeat)=>{
      // Sweep downward so a grade reached this hour cannot start a second
      // independent recipe. Only the conditional repeat rolls may advance it.
      const mass=Array(n+1).fill(0);mass[0]=1;
      return h=>{
        if(h)for(let i=n-1;i>=0;i--){
          let moving=mass[i]*p/100;
          mass[i]-=moving;
          for(let j=i+1;j<n;j++){
            const jump=moving*repeat/100;
            mass[j]+=moving-jump;
            moving=jump;
          }
          mass[n]+=moving;
        }
        return [min(100-1e-10,mass[n]*100),min(100-1e-10,100*(1-mass[0])),h];
      };
    },
    'A component carries its grade into the next hourly recipe. Each promotion offers another roll in that same recipe. Repeating can skip several grades before the first miss.',
    'At hour one, set a target two grades higher. Compare 0%, 10% and 100% repeat chance. Watch which probability stays fixed.',
    'All grades up to the target are available immediately. A locked grade, a recipe that resets quality or mixed inputs would change the chain.',
    'Pass component grade into later recipes. After each promotion roll again at a separate fixed chance until failure or the grade cap.',
    'Keep the initial promotion chance fixed. Verify that only the target share changes and that every promotion reaches the cap at 100% repeat chance.');
  upgrade('quality-recycle','Quality recycling loop',[field('Initial components',20,500,100),pct('Pass chance',25,1,95),pct('Rejects recovered',40)],
    'expected components','Accepted so far|Single pass|Lost to recycling',
    (n,p,recovery)=>{
      let pending=n,accepted=0;
      return h=>{
        if(h){
          const ready=pending*p/100;
          accepted+=ready;pending=(pending-ready)*recovery/100;
        }
        return [accepted,h?n*p/100:0,max(0,n-accepted-pending)];
      };
    },
    'Reprocessing rejected components creates more chances for a good unit. A recovery below 100% also destroys part of the reject stream on every pass.',
    'After the first pass, compare 0%, 40% and 100% recovery. Follow the limiting accepted count and material lost.',
    'The chart follows expected components through one recycling pass per hour. It allows fractional averages and ignores energy costs.',
    'Reprocess only failed quality checks and carry recovered components into the next pass. Preserve the starting material.',
    'Reconcile accepted, pending and lost units after every pass. Check no recovery and full recovery.');
  upgrade('quality-inputs','Matching ingredient grades',[field('Ingredients',2,8,3),pct('High grade share',50,1,99),rate('Recipe sets',5,1,30)],
    'expected products','Uniform grade|One inspected|Rejected mixes',
    (n,p,r)=>h=>{
      const all=pow(p/100,n),mixed=1-all-pow(1-p/100,n);
      return [h*r*all,h*r*p/100,h*r*mixed];
    },
    'Requiring every ingredient to be high grade can sharply reduce qualifying output. Checking only one ingredient ignores mismatches elsewhere in the recipe.',
    'With three independent 50% inputs, a fully high-grade set appears one time in eight. Compare recipes with two and six ingredients.',
    'Each set is assembled blindly. Sorting inputs by quality and recombining mismatches could recover more output.',
    'Require all ingredients in a high-grade recipe to pass independent quality checks. Preserve the same pool of unsorted sets.',
    'Check the all-high probability against the product of individual rates. Report how many sets contain mixed grades.');

  const orders=study('Ordering upstream','bullwhip bullstudy eoq',
    'Why do suppliers see larger swings than customers?',
    'Lee, Padmanabhan and Whang describe upstream orders that fluctuate more than final demand. The first example groups stable customer requests into batches. The second increases a target reserve after a demand jump. The last compares setup and holding costs under constant demand, the simplifying assumptions behind the economic order quantity formula.',
    'Try four sales per hour and a six-hour order interval. Buyers request 24 units evenly over six hours. The supplier sees five zeroes and one order for 24. Compare the peaks even when the cumulative volumes agree.');
  orders('order-batching','Batched purchase orders',[rate('Customer requests',4),hours('Order interval',6),field('First order hour',1,12,6)],
    'units per hour','Upstream order|Customer demand|Still to order',
    (d,period,first)=>{
      let pending=0;
      return h=>{
        if(h)pending+=d;
        const placed=h>=first&&(h-first)%period===0?pending:0;
        pending-=placed;
        return [placed,h?d:0,pending];
      };
    },
    'The shop collects requests every hour but contacts the producer only on order days. The producer sees large spikes even when sales are steady.',
    'Move First order hour while keeping the later interval unchanged. Inspect the unusual first order separately from later ones.',
    'These are requested units. Delivery capacity, transit and stocked inventory do not affect ordering here.',
    'Group constant customer demand into periodic upstream orders. Keep the total requests and the initial order date explicit.',
    'Check that orders plus pending requests equal cumulative demand at every hour.');
  orders('bullwhip','Demand signal amplification',[rate('Base sales',10,1,30),field('Permanent demand jump',1,20,5),hours('Reserve coverage',4,0,16)],
    'units per hour','Supplier order|Store sales|Extra reserve',
    (d,jump,cover)=>h=>{
      const demand=h?d+(h>=12?jump:0):0,target=cover*jump;
      return [demand+(h===12?target:0),demand,h>=12?target:0];
    },
    'At hour twelve the shop sees a lasting increase in sales. It orders the new demand and also rebuilds its target reserve immediately. The supplier receives a much larger temporary jump.',
    'Try zero reserve coverage, then four hours. Compare the jump at hour twelve with the stable rate at hour thirteen.',
    'The store begins with its original reserve. Deliveries are instant, and no uncertain forecast or extra supply stage is included.',
    'Pass a permanent sales change through an order-up-to policy while keeping customer requests fixed.',
    'Separate one-time reserve growth from recurring sales and verify no extra spike at zero coverage.');
  orders('order-size','Economic order quantity',[rate('Demand',5),field('Cost per order',2,120,40,' coins'),field('Order quantity',1,120,30)],
    'cost in coins','Chosen quantity|EOQ benchmark|Optimal lot',
    (d,k,q)=>h=>{
      const optimal=sqrt(2*d*k),cost=n=>h*(k*d/n+n/2);
      return [cost(q),cost(optimal),optimal];
    },
    'Larger orders reduce ordering frequency but increase average stored inventory. The economic order quantity balances both charges with a holding cost of one coin per unit per hour.',
    'With demand five and ordering cost 40, set quantity to 20. Both total-cost lines meet. Compare quantities of ten and 40.',
    'The chart extends long-run average rates over the selected hours. It allows a fractional optimum, continuous demand and instantaneous replenishment, with no stockouts.',
    'Compare a chosen lot size with the minimum combined ordering and holding cost. Keep demand, setup cost and storage charge fixed.',
    'Verify the optimum balances both cost components and examine nearby whole quantities.');

  pairs(
    ['pipeline','kanban','Long route or too few release cards?','Use four one-hour stages, two lanes and four hours of line duration. Find the card count that matches full pipeline throughput.'],
    ['shortest-first','priority-aging','Does the large job ever start?','Set eight one-hour jobs before an eight-hour commission. Compare completed orders with time spent on the commission.'],
    ['lane-balance','splitter-priority','Redistribute input or protect an outlet?','Inspect where the missing throughput goes. Compare idle capacity with a side line receiving no units.'],
    ['byproduct-block','byproduct-conversion','Empty the tank or convert its contents?','Remove two side units per hour or spend one slot converting two. Compare throughput while freeing exactly the same space.'],
    ['charge-limit','discharge-limit','Can energy enter and leave fast enough?','Use 12 daytime units, 36 storage and rate three. Compare the battery after six hours and again after twelve.'],
    ['quality-chain','quality-recycle','Carry grade or recycle failures?','Compare the share reaching a grade against the amount of original material converted to accepted products.'],
    ['order-batching','bullwhip','Scheduled spike or new reserve?','Look for recurring spikes with constant sales versus a one-time increase after a demand jump.']
  );
})();
