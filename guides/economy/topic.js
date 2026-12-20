// Beacon Bay. A fresh closure per run, advanced once for every elapsed hour.
(() => {
'use strict';
const items=[],sources={};
let group;
const {floor,ceil,min,max,pow}=Math;
const param=(label,low,high,initial,unit='',step=1,hint='')=>[label,low,high,initial,step,unit,hint];
const pct=(label,v,lo=0,hi=100)=>param(label,lo,hi,v,'%');
const rate=(label,v=20,hi=60)=>param(label,1,hi,v,' / h');
function add(id,title,refs,fields,unit,metrics,run,why,watch,limit,request){
  items.push({id,title,refs,fields,unit,metrics:metrics.split('|'),run,why,watch,limit,group,
    prompt:request+' Keep the time span and all other rules fixed. Report both outcomes and the first hour they differ.'});
}
function simulate(item,v,horizon,seed=17){
  // Mulberry32 stream. Identical seeds reproduce the draws for matched rolls.
  function random(){
    let t=seed=(seed+0x6D2B79F5)|0;
    t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  const tick=item.run(...v,random);
  return Array.from({length:horizon+1},(_,h)=>tick(h));
}
const xp=()=>rate('XP earned',100,300);
const first=()=>param('First rank cost',20,300,100,' XP',10);
function level(rate,cost){
  let bank=0,rank=0;
  return h=>{
    if(h)bank+=rate;
    while(bank>=cost(rank)){bank-=cost(rank);rank++}
    return [rank, floor(h*rate/cost(0)),ceil(cost(rank)-bank)];
  };
}
group='Experience & milestones';
add('xp-curve','XP curve','threshold curve',[xp(),first(),param('Added cost per rank',0,50,5,' XP')],'ranks','Rising cost|Flat cost|XP still needed',
  (r,c,d)=>level(r,n=>c+n*d),
  'Ranks arrive quickly, then the gaps widen. The first promotion costs the starting amount. Each later one adds a fixed amount to the previous price, so the total cost bends upward. Excess XP carries forward.',
  'Set the added cost to zero, then raise it. Compare rank counts at hour 100.',
  'A constant XP rate assumes later enemies pay the same as early ones.',
  'Give the harbor guild a gently slowing rank curve. Add a fixed XP increment per promotion and compare with flat costs.');
add('exponential','Exponential rank costs','curve threshold',[xp(),first(),pct('Cost growth',8,0,30)],'ranks','Compound cost|Flat cost|XP still needed',
  (r,c,d)=>level(r,n=>c*pow(1+d/100,n)),
  'A late promotion can take longer than many early ones together. Every new rank multiplies the last price by the same growth factor. This model keeps fractional costs and rounds up only the remaining XP readout.',
  'Compare the stair lengths near the beginning and the end.',
  'Growing XP income could cancel much of the slowdown.',
  'Price promotions by multiplying the previous XP cost. Check the last five gaps against a flat-cost track.');
add('milestones','Milestone rewards','track threshold',[xp(),param('XP per stage',40,500,200,' XP',10),param('Stages per prize',1,12,5)],'tokens','Bundled payout|Paid per stage|Stages to prize',
  (r,c,n)=>h=>{const s=floor(r*h/c);return [n*floor(s/n),s,n-s%n]},
  'A long quiet stretch can hide steady progress. Each completed stage earns one token in value, but the bundled track pays only after a full set.',
  'Find a point where the totals tie, then inspect one hour earlier.',
  'The prize can be delayed indefinitely if the player stops just short.',
  'Move small stage payouts into milestone bundles of equal total value. Check the largest unpaid balance.');
add('catchup','Catch-up bonus','catchup track',[xp(),param('Starting gap',500,10000,3000,' XP',100),pct('Catch-up boost',50,0,200)],'XP','Late starter|Veteran|Gap in XP',
  (r,g,b)=>h=>{const leader=g+h*r,late=min(leader,h*r*(1+b/100));return [late,leader,leader-late]},
  'Two equally active players keep their original gap at equal rates. The late starter gets bonus XP only until the two cumulative totals meet, with the last bonus trimmed to prevent overshoot.',
  'Raise the boost until the tracks meet inside 100 hours.',
  'This is a capped bonus rule. A higher seasonal earning limit alone does not grant extra XP.',
  'Help a new crew catch up to a veteran. Cap bonus XP at parity and check that neither overtakes the other afterward.');
add('soft-cap','Diminishing XP','diminish threshold',[xp(),param('Full-rate hours',1,100,20,' h'),pct('Rate retained',30)],'XP','Reduced rate|Unrestricted|XP forgone',
  (r,t,b)=>h=>{const loss=max(0,h-t)*r*(1-b/100);return [h*r-loss,h*r,loss]},
  'Repeating a task can keep paying at a reduced rate. A soft cap changes the slope once the full-rate allowance ends. Setting the remaining rate to zero instead stops earnings.',
  'Find the bend at the last full-rate hour.',
  'Here the penalty never expires. A real rule may reset between sessions or activities.',
  'Reduce repeated-task XP after the full-rate window. Compare the accumulated loss with an unrestricted route.');
add('boost','Finite bonus pool','track pools',[xp(),param('Stored bonus',100,5000,1800,' XP',100),pct('Extra rate',50,0,200)],'XP','With reserve|Base rate|Reserve left',
  (r,p,b)=>h=>{const bonus=min(p,h*r*b/100);return [h*r+bonus,h*r,p-bonus]},
  'Speed up early progress without creating a permanent lead in earning rate. Each bonus point consumes one stored point. After depletion the two slopes match.',
  'Find the first hour with an empty reserve and check the gap later.',
  'No new reserve builds up during this run.',
  'Give returning players a finite reserve of bonus XP. Keep normal rewards intact and verify exactly when the reserve empties.');

group='Currencies & sinks';
const income=()=>rate('Coins earned',28,100);
const fund=()=>param('Starting coins',0,2000,300,'',10);
const bill=()=>rate('Hourly cost',24,100);
add('faucet','Currency faucet','source pools',[income(),fund(),param('Quest interval',1,24,6,' h')],'coins','Quest rewards|Hourly income|Next payout in h',
  (r,b,n)=>h=>[b+r*n*floor(h/n),b+r*h,n-h%n],
  'A faucet creates currency. Here one quest pays the previous block of hourly wages all at once. The hourly and quest routes deliver equal totals after complete blocks.',
  'Compare the two balances half a quest before a payout.',
  'Partial quests pay nothing when the session ends.',
  'Bundle the dock wages into periodic quest rewards. Keep the same average creation rate and measure the longest wait for coins.');
add('sink','Currency sink','drain eve',[income(),fund(),bill()],'coins','After upkeep|No upkeep|Unpaid total',
  (r,b,c)=>h=>[max(0,b+h*(r-c)),b+h*r,max(0,h*(c-r)-b)],
  'Upkeep removes coins from circulation. Income arrives first. Any bill larger than the wallet takes only what is available, and the shortfall is counted without carrying debt.',
  'Move hourly cost above income. Watch the wallet hit zero and the unpaid amount grow.',
  'A zero balance hides whether costs were just covered or repeatedly missed.',
  'Subtract hourly upkeep after wages. Forbid borrowing and log the first missed payment plus the total shortfall.');
add('wallet','Wallet limit','unity pools',[income(),fund(),param('Capacity',200,5000,1400,'',100)],'coins','In wallet|Uncapped|Overflow lost',
  (r,b,c)=>h=>[min(b+r*h,c),b+r*h,max(0,b+r*h-c)],
  'Rewards can keep arriving while the displayed wallet stays full. A hard capacity discards excess coins here, including any starting grant above the limit.',
  'Raise starting coins past capacity and inspect hour zero.',
  'A game could instead mail overflow, block the reward or allow temporary excess.',
  'Cap the coin wallet and count discarded rewards, including excess from the initial grant. Compare with unlimited storage.');
add('quota','Earning quota','raid catchup',[income(),param('Window size',6,72,24,' h'),param('Coins per window',20,1200,240,'',20)],'coins','Quota earnings|Uncapped|Allowance left',
  (r,n,c)=>h=>[floor(h/n)*min(n*r,c)+min(h%n*r,c),h*r,max(0,c-h%n*r)],
  'An earning quota limits new income in a time window. Unspent coins stay in the wallet when a fresh allowance starts. The readout shows the next window’s full allowance at each boundary.',
  'Look for repeated plateaus, then compare the wallet limit.',
  'The timer uses simulation hours. Real games may reset on a fixed calendar.',
  'Limit coins earned per window. Preserve earlier savings and test exactly at the reset boundary.');
add('purchase','Affordability threshold','purchase framework',[income(),fund(),param('Tool price',50,5000,1850,'',50)],'coins','Savings|Tool price|Wait in h',
  (r,b,c)=>h=>[b+r*h,c,max(0,ceil((c-b)/r)-h)],
  'A price becomes a time cost once income is specified. The first crossing marks affordability. This account saves without buying, so savings keep growing afterward.',
  'Scrub to the first point where the wait reaches zero.',
  'Ignoring other spending gives a best case for this wage.',
  'Quote a tool price in hours of ordinary play. Include starting funds and identify the first affordable hour.');
add('repair','Periodic repair bill','drain delay',[income(),param('Hours per repair',2,36,12,' h'),param('Repair cost',20,800,250,'',10)],'coins','Periodic wallet|Smoothed wallet|Missed repairs',
  (r,n,c)=>{let b=0,m=0;return h=>{if(h){b+=r;if(!(h%n)){if(b>=c)b-=c;else m++}}return [b,max(0,h*(r-c/n)),m]}},
  'An infrequent repair bill creates a sawtooth wallet. The workshop requires full payment. A missed repair costs nothing that hour. The reference spreads the bill evenly and floors the balance at zero.',
  'Set repair cost just over one cycle of wages and look for skipped payments.',
  'Missed repairs leave earnings unchanged here. Broken equipment could create a downward spiral.',
  'Replace continuous upkeep with an indivisible repair bill at the same scheduled cost. Log missed services and peak savings.');

group='Loot & collection';
const rolls=()=>rate('Rolls per hour',2,10);
const chance=()=>pct('Chance per roll',3,1,30);
const seedInfo='The same seed replays the same stream. A single run is not an estimate of every player’s outcome.';
// Keep independent odds visually distinct from guaranteed 100%, even at machine precision.
const trial=(p,n)=>min(100-1e-10,100*(1-pow(1-p,n)));
add('weights','Weighted loot table','table gate',[param('Rare weight',0,20,3),param('Other weight',1,200,97),rolls()],'rare items','One run|Expected count|Rare chance %',
  (a,b,n,rng)=>{let wins=0;const p=a/(a+b);return h=>{if(h)for(let i=0;i<n;i++)wins+=rng()<p;return [wins,h*n*p,100*p]}},
  'A weight gets its meaning from the entire pool. One result wins each roll. Divide the rare weight by the sum of both weights to obtain its probability.',
  'Double both weights together. The same rolls still win.',
  seedInfo,'Build a one-winner loot table with relative weights. Show the normalized probability and compare a reproducible run to its expected count.');
add('independent','Independent drops','table stats',[pct('Gem chance',20),pct('Map chance',15),rolls()],'items','All items|One slot max|Double drops',
  (a,b,n,rng)=>{let total=0,both=0;return h=>{if(h)for(let i=0;i<n;i++){const x=rng()<a/100,y=rng()<b/100;total+=x+y;both+=x&&y}return [total,total-both,both]}},
  'A gem and a map can drop together if each has its own check. The single-slot reference uses the same successes but keeps just one item when both win.',
  'Set both chances to 100%. The inventory gap equals the number of rolls.',
  'A weighted single-winner table with no empty result would also remove blank rolls.',
  'Test two independent drops against a one-item limit. Keep the same random draws and count simultaneous wins.');
add('dry-spell','First-drop probability','geometric stats',[chance(),rolls(),pct('Target coverage',90,50,99)],'players (%)','Have one|Coverage goal|Hours to goal',
  (p,n,g)=>h=>[trial(p/100,h*n),g,max(0,ceil(Math.log(1-g/100)/Math.log(1-p/100)/n-1e-10)-h)],
  'The mean wait is different from a deadline. To find the chance of at least one drop, multiply the miss chances across all independent rolls and subtract from one.',
  'Compare the time needed to cover 50% and 95% of players.',
  'This is an exact probability under equal independent rolls, displayed with rounding. No finite wait guarantees a win here.',
  'Plot the share likely to have found one relic over time. Give the first whole hour meeting the selected coverage target.');
const guarantee=()=>param('Guaranteed roll',2,100,40);
add('pity','Guaranteed drop','random geometric',[chance(),rolls(),guarantee()],'players (%)','With guarantee|Independent|Rolls to cutoff',
  (p,n,k)=>h=>[h*n>=k?100:trial(p/100,h*n),trial(p/100,h*n),max(0,k-h*n)],
  'A guaranteed drop cuts off a long unlucky tail. Anyone still missing the relic gets it on the specified roll. Until that roll the two first-drop probabilities agree.',
  'Inspect the hour just before the cutoff and then advance one hour.',
  'The graph covers the first success only. A repeating system also needs an explicit reset rule.',
  'Guarantee the first relic by a fixed roll. Preserve earlier odds and show the fraction protected at the cutoff.');
add('ramp','Escalating drop odds','random geometric',[chance(),param('Misses before boost',0,80,10),pct('Added points per miss',3,0,20)],'players (%)','Rising odds|Independent|Next chance %',
  (p,n,b)=>{let miss=1;const next=h=>min(100,p+max(0,h-n+1)*b);return h=>{if(h)miss*=1-next(h-1)/100;return [miss===0?100:min(100-1e-10,100*(1-miss)),trial(p/100,h),next(h)]}},
  'After enough failed attempts each additional miss raises the next chance by fixed percentage points, capped at 100%. One attempt occurs each hour. The next chance applies only to players still waiting.',
  'Compare the next chance to the accumulated share with a drop.',
  'This illustrative ramp uses conditional probabilities. Multiplying one unchanged miss rate would give the wrong answer.',
  'Ramp up the chance of the first relic after a miss streak. State when the first increase applies and track the players still waiting.');
add('duplicates','Duplicate protection','collection table',[param('Collection size',5,200,80),rolls(),pct('Redraw chance',80)],'unique items','Protected|Unprotected|Extra draws',
  (k,n,p,rng)=>{const a=new Set(),b=new Set();let extra=0;return h=>{if(h)for(let i=0;i<n;i++){
    const id=floor(rng()*k),check=rng(),slot=rng();b.add(id);
    if(a.has(id)&&a.size<k&&check<p/100){extra++;let q=floor(slot*(k-a.size));for(let j=0;j<k;j++)if(!a.has(j)&&q--===0){a.add(j);break}}
    else a.add(id);
  }return [a.size,b.size,extra]}},
  'Finishing a set can take far longer than filling its first half. A protected duplicate is replaced with a uniformly chosen missing item. Both collections start from the same raw draws.',
  'Set protection to 100% and check when the collection fills.',
  'Real collections may split protection across separate rarities or require multiple copies. Here one copy completes each slot.',
  'Replace eligible duplicate drops with a missing collectible. Compare time to finish the set against the same unprotected rolls.');
add('salvage','Salvage exchange','salvage purchase',[pct('Duplicate chance',60),param('Shards per duplicate',1,15,4),param('Shards per item',5,100,30)],'useful items','With salvage|Keep originals|Shards in bank',
  (p,n,c,rng)=>{let good=0;return h=>{if(h)good+=rng()>=p/100;const shards=(h-good)*n;return [good+floor(shards/c),good,shards%c]}},
  'Unwanted copies can become progress toward a chosen reward. Each hourly item is useful or a duplicate. Duplicates become shards, and a full set of shards buys one useful item.',
  'Watch the shard bank drop when a new item is crafted.',
  'Duplicate probability is fixed. It does not rise with collection size in this experiment.',
  'Convert duplicates into shards and spend them on chosen rewards. Compare useful items with and without this exchange.');
add('party','Personal or shared loot','random stats',[param('Party size',1,8,4),chance(),rolls()],'items per player','Personal rolls|Shared roll|Extra party loot',
  (k,p,n)=>h=>{const y=h*n*p/100;return [y,y/k,y*(k-1)]},
  'Independent personal rolls multiply the expected party supply. A single shared roll gives one winner at most. The reference distributes that reward evenly in expectation.',
  'At party size one the two policies agree.',
  'Expected values can be fractional. A particular player may receive nothing or several items.',
  'Compare individual loot checks with a single evenly assigned party drop. Report expected items per person and total additional supply.');

group='Crafting & production';
const ore=()=>rate('Ore delivered',12,40);
const parts=()=>param('Ore per part',1,12,4);
const jobs=()=>rate('Orders received',7,20);
add('crafting','Crafting bottleneck','converter craft',[ore(),rate('Wood delivered',4,24),parts()],'parts','Finished parts|Ore capacity|Unused ore',
  (o,w,n)=>h=>{const potential=floor(o*h/n),done=min(potential,floor(w*h/2));return [done,potential,o*h-done*n]},
  'If a workshop runs out of wood, doubling the ore supply can leave output unchanged. Every part needs the selected ore amount and two wood. Whole parts use both inputs, with leftovers kept for later.',
  'Raise wood delivery until the solid line meets the ore limit.',
  'This shop has unlimited machine capacity. A slow machine can become the next bottleneck.',
  'Give each repair part an ore and wood recipe. Log leftover stock and prove which ingredient limits output.');
add('batch','Batch production','craft converter',[ore(),parts(),param('Parts per batch',1,30,12)],'parts','Full batches|One at a time|Unspent ore',
  (o,n,k)=>h=>{const one=floor(o*h/n),done=k*floor(one/k);return [done,one,o*h-done*n]},
  'Same material budget, different waiting pattern. A batch workshop starts only after it has enough ore for all parts at once. There is no processing delay after that.',
  'Zoom to 24 hours and find when the first batch completes.',
  'Batching may save setup time elsewhere. This example isolates the need to gather materials first.',
  'Require full batches at the workshop. Compare the first delivery time with one-at-a-time production at identical cost per part.');
add('capacity','Machine throughput','craft speed',[ore(),parts(),rate('Machine capacity',2,20)],'parts','Machine output|Material limit|Parts waiting',
  (o,n,k)=>h=>{const potential=floor(h*o/n),done=min(potential,h*k);return [done,potential,potential-done]},
  'A faster machine helps only when enough inputs arrive. Ore arrives before production each hour. Each machine slot can process one complete recipe and unused ore carries forward.',
  'Raise machine capacity past the delivery rate divided by cost.',
  'Constant deliveries hide downtime, uneven loads and starvation between batches.',
  'Set an hourly workshop throughput ceiling. Compare output to the material limit and report the resulting queue.');
add('yield','Productivity bonus','productivity speed',[ore(),parts(),pct('Extra yield',25)],'parts','With bonus|Base recipes|Bonus meter %',
  (o,n,b)=>h=>{const k=floor(o*h/n);return [k+floor(k*b/100),k,k*b%100]},
  'Each finished recipe fills a bonus meter. Every complete hundred points adds a part without spending more ore. Partial progress carries over.',
  'Inspect the first bonus item. Change the bonus from 25% to 50%.',
  'This treats productivity as free. A real module can also change energy use or processing speed.',
  'Grant a bonus part whenever accumulated productivity reaches a full unit. Preserve the existing cost and report unused progress.');
add('recycle','Recycling loop','recycler salvage',[param('Starting scrap',10,500,120),param('Scrap per cast',2,20,10),pct('Recovery',70)],'casts','With recycling|No recovery|Scrap left',
  (s,n,p)=>{let bank=s,count=0;return h=>{
    if(h&&bank>=n){bank=bank-n+floor(n*p/100);count++}
    return [count,min(h,floor(s/n)),bank]
  }},
  'Recovering material after a cast lets one stockpile support repeated work. Cast at most once per hour, dismantle the output immediately, and round each refund down. Count operations rather than retained items.',
  'Compare 99% and 100% recovery. Watch for an indefinitely repeatable action.',
  'The loop consumes time. It can still mint unlimited training XP if each cast grants a reward.',
  'Stress-test repeated crafting and dismantling for reward loops. Track total casts and remaining material after each refund.');
add('queue','Workshop queue','delay craft',[jobs(),param('Workstations',1,30,10),param('Hours per order',1,12,2,' h')],'orders','Finished|Requested|Outstanding',
  (r,n,d)=>{let outstanding=0,total=0;const due=[];return h=>{
    if(h){
      outstanding+=r;
      // Jobs started this hour occupy a station through the end of their final hour.
      const busy=due.reduce((a,b)=>a+b,0),start=min(outstanding-busy,n-busy);
      due.push(start);
      const done=due.length===d?due.shift():0;
      total+=done;outstanding-=done;
    }
    return [total,r*h,outstanding]
  }},
  'Even when capacity matches arrivals, some orders stay open while they are being processed. Start work on free stations at the beginning of each hour and release completions at its end.',
  'Set stations to orders per hour times hours per order. Does the backlog still grow?',
  'All jobs take the same time and materials are always available. Outstanding orders include work in progress.',
  'Simulate fixed-duration orders on parallel stations. Separate the initial fill time from persistent overload.');

group='Scarcity & logistics';
const stock=()=>param('Initial stock',50,2000,600,'',10);
const wanted=()=>rate('Hourly demand',15,50);
const interval=()=>param('Delivery interval',2,24,8,' h');
const cargo=()=>param('Shipment size',10,400,120,'',10);
add('depletion','Finite deposit','mining gathering',[stock(),rate('Mining rate',16,50),param('Hours to open',0,60,8,' h')],'ore','Ore mined|Unlimited seam|Ore left',
  (s,r,t)=>h=>{const v=max(0,h-t)*r;return [min(s,v),v,max(0,s-v)]},
  'An access delay shifts the first delivery. Faster extraction steepens the curve after opening but the same finite deposit eventually runs dry.',
  'Raise the mining rate. Check whether the end of the plateau gets any higher.',
  'This seam never replenishes and ore is uniform throughout.',
  'Separate the time spent opening a mine from its extraction rate and reserve size. Report the first empty hour.');
add('renewal','Resource renewal','gathering source',[stock(),wanted(),rate('Hourly regrowth',10,50)],'units','Collected|Wanted|Reserve left',
  (s,r,g)=>{let bank=s,total=0;return h=>{if(h){bank=min(s,bank+g);const take=min(bank,r);bank-=take;total+=take}return [total,r*h,bank]}},
  'A full starting reserve can hide an unsustainable harvest. Regrowth arrives before each harvest, up to the initial stock limit. Unmet demand is lost.',
  'Lower regrowth just below demand, then extend the run to 500 hours.',
  'Real renewable systems may grow more slowly at low population. This reserve has constant replenishment.',
  'Set a renewable stock limit. Test if demand can stay above hourly replenishment and identify when shortages start.');
add('storage','Storage buffer','pools delay',[cargo(),interval(),param('Storage capacity',10,600,80,'',10)],'units','Delivered to users|Requested|Overflow lost',
  (batch,n,cap)=>{let bank=0,total=0,waste=0;return h=>{
    if(h){if((h-1)%n===0){bank+=batch;waste+=max(0,bank-cap);bank=min(cap,bank)}
      const take=min(bank,15);bank-=take;total+=take}
    return [total,h*15,waste]
  }},
  'A warehouse can lose stock even when average supply matches demand. Cargo arrives at hour one, then every delivery interval. Overflow is discarded before customers request 15 units each hour.',
  'With shipments of 120 every eight hours, raise capacity from 80 to 120.',
  'No backorders are accepted. A customer who misses a delivery leaves.',
  'Size the warehouse for a burst delivery schedule. Separate stock lost to overflow from customer demand left unfilled.');
add('spoilage','Shelf life','spoil fff',[cargo(),interval(),param('Shelf life',1,24,4,' h')],'units','Fresh sales|No expiry|Spoiled units',
  (batch,n,life)=>{let total=0,lost=0,unlimited=0,bank=0;const queue=[];
    return h=>{
      if(h){
        while(queue.length&&queue[0][0]<=h)lost+=queue.shift()[1];
        if((h-1)%n===0){queue.push([h+life,batch]);bank+=batch}
        let need=15;
        while(need&&queue.length){const sold=min(need,queue[0][1]);need-=sold;queue[0][1]-=sold;total+=sold;if(!queue[0][1])queue.shift()}
        unlimited+=min(15,bank);bank=max(0,bank-15)
      }
      return [total,unlimited,lost]
    }},
  'A delivery can be large enough for a week but expire in a day. Sell the oldest stock first, up to 15 units an hour. A fresh shipment arrives in hour one. Expired goods are removed before each sale.',
  'Compare shelf life to the delivery interval. Look for an empty stretch after spoilage.',
  'Every batch expires together. Mixing or processing ingredients could change remaining life.',
  'Track age by shipment and sell oldest inventory first. Compare fresh deliveries with an identical nonperishable supply.');
add('freight','Freight delay','delay belt',[ore(),rate('Freight capacity',9,30),param('Hours in transit',0,24,6,' h')],'ore','At workshop|Total mined|Still at dock',
  (r,k,d)=>h=>[min(r,k)*max(0,h-d),r*h,max(0,r-k)*h],
  'A late start and a persistent shortfall have different fixes. Each hour the dock dispatches up to capacity. The load arrives after the transit delay. The gold line counts all ore ever produced.',
  'Raise capacity to match supply. Then reduce travel time without changing capacity.',
  'The dock has unlimited storage and the route accepts a new shipment every hour.',
  'Separate transit time from freight capacity. Compare ore arriving at the workshop with ore generated and count the waiting stock.');
add('cooldown','Crafting cooldown','ascended delay',[ore(),parts(),param('Cooldown',1,24,6,' h')],'parts','Limited crafts|No cooldown|Stock at bench',
  (r,n,d)=>{let count=0,next=1;return h=>{
    if(h>=next&&h*r-count*n>=n){count++;next=h+d}
    return [count,floor(r*h/n),h*r-count*n]
  }},
  'Having ingredients does not guarantee immediate access. Craft one part as soon as possible. Each craft locks the bench until the chosen number of hours has elapsed.',
  'Increase ore supply after the cooldown is binding. Watch spare stock instead of output.',
  'One hour is the smallest available cooldown. A daily reset at a fixed clock time behaves differently.',
  'Add a per-craft lockout to the bench. Compare material availability against the actual craft schedule.');

group='Trade & prices';
const price=()=>param('Price per item',2,100,20,' coins');
const sales=()=>rate('Items traded',4,20);
const fee=()=>pct('Trade fee',10,0,50);
add('transfer','Trade or creation','converter source',[sales(),price(),fee()],'coins','Player trade|NPC buyer|Fees removed',
  (n,p,f)=>h=>{const paid=h*n*p;return [-paid*f/100,paid*(1-f/100),paid*f/100]},
  'A player buying an item moves existing money. An NPC paying with newly created coins increases circulation. Both sales remove the same fee. Each line shows the net change across player wallets.',
  'Set the fee to zero and inspect the player trade line.',
  'The model assumes buyers can always pay. Negative values show change from the starting supply.',
  'Compare equal player-to-player sales and NPC buybacks. Apply the same fee and report the net change in all player wallets.');
add('fee','Market fee','trade drain',[sales(),price(),fee()],'coins','Seller receives|Buyers pay|Fees removed',
  (n,p,f)=>h=>{const v=h*n*p;return [v*(1-f/100),v,v*f/100]},
  'The amount buyers pay and the amount sellers receive can differ. This market removes a percentage of every completed sale. Summing seller receipts and fees recovers buyer spending.',
  'Double the number of sales and check the removed coins.',
  'No listing cost, failed sales or rounding to whole coins is modeled.',
  'Deduct a proportional fee from successful sales. Reconcile buyer spending, seller receipts and coins removed.');
add('listing','Nonrefundable listing','trade stats',[price(),pct('Chance to sell',45),pct('Listing fee',10,0,50)],'coins','Net proceeds|Gross sales|Expired offers',
  (p,q,f,rng)=>{let sold=0;return h=>{if(h)sold+=rng()<q/100;return [sold*p-p*f*h/100,sold*p,h-sold]}},
  'A listing fee charges for each attempt, even if nobody buys. List one item each hour. Offers that fail disappear and no second fee is charged on sale.',
  'Lower the sale chance below the listing fee percentage. Try another seed.',
  'Net proceeds exclude the cost of making items. This model allows negative cash flow.',
  'Charge a nonrefundable listing fee. Compare receipts and expenses when offers expire and expose negative net earnings.');
add('shortage','Fixed-price shortage','market framework',[price(),param('Demand at zero',20,120,80),rate('Supply at 20 coins',30,60)],'items','Trades filled|Demand|Unmet requests',
  (p,d,s)=>h=>{const buyers=max(0,d-p),sellers=floor(s*p/20);return [h*min(buyers,sellers),h*buyers,h*max(0,buyers-sellers)]},
  'A low posted price can attract more buyers than suppliers. Hourly demand falls one unit per coin from the zero-price intercept. Supply scales with price from the 20-coin quantity, rounded down.',
  'Raise the price until every buyer is served. Keep raising it and watch total sales.',
  'These supply and demand rules are invented. The best trade volume is not automatically the fairest outcome.',
  'Simulate a fixed-price stall with price-sensitive buyers and suppliers. Measure unfilled orders and transactions across prices.');
add('restock','Inventory and restock','pools delay',[wanted(),cargo(),interval()],'units','Shop stock|Next cycle demand|Lost sales',
  (r,b,n)=>{let bank=0,lost=0;return h=>{if(h){if((h-1)%n===0)bank+=b;lost+=max(0,r-bank);bank=max(0,bank-r)}return [bank,r*n,lost]}},
  'Large shipments can create repeated shortages before the next boat. The first boat comes at hour one. Subtract demand after delivery and keep leftover stock. The fixed line is one cycle of demand.',
  'Lower shipment size just below the gold line and inspect lost sales.',
  'There is no storage cost, so surplus builds up indefinitely.',
  'Compare inventory after each purchase cycle with demand for one whole delivery interval. Record lost sales separately.');
add('adaptive-price','Price adjustment','market framework',[price(),param('Target price',5,80,40,' coins'),pct('Response',160,0,200)],'coins per item','Posted price|Target price|Absolute error',
  (p,t,r)=>{let posted=p;return h=>{if(h)posted=max(0,posted+(t-posted)*r/100);return [posted,t,Math.abs(posted-t)]}},
  'Price can oscillate when a shop tries to correct too aggressively. Each hour the seller applies a fraction of the gap to a fixed target and clamps negative prices to zero.',
  'Inspect 24 hours at 50%, 100%, 160% and 200% response.',
  'The target is given. This is a feedback exercise and cannot infer a market-clearing price.',
  'Make a vendor track a fixed benchmark with proportional corrections. Check overshoot and the time needed to settle.');

group='Growth & reinvestment';
const initial=()=>param('Upgrade cost',20,1500,300,' coins',10);
const gain=()=>rate('Extra income',5,50);
add('payback','Upgrade payback','idle purchase',[income(),initial(),gain()],'coins','Upgrade now|Keep cash|Hours to recoup',
  (r,c,g)=>h=>[h*(r+g),c+h*r,max(0,ceil(c/g)-h)],
  'The owner begins with exactly the purchase price. Buying immediately sacrifices that cash for higher hourly earnings. The lines meet when additional income has paid back the cost.',
  'Change base wages. Check whether the crossing moves.',
  'This assumes constant use, no resale and no maintenance.',
  'Measure when a permanent income upgrade pays back its purchase cost compared to keeping the coins.');
add('generators','Reinvestment loop','idle source',[income(),initial(),gain()],'coins earned','Reinvest|No upgrades|Machines owned',
  (r,c,g)=>{let gross=0,count=0;return h=>{if(h){gross+=r+g*count;if(gross-count*c>=c)count++}return [gross,h*r,count]}},
  'Earn coins, buy a machine and use its output to buy the next one sooner. Each machine contributes from the following hour. At most one purchase is allowed per hour. Gross earnings include spent coins.',
  'Compare the first and last 24 hours. Look for shortening purchase intervals.',
  'Once a machine can be bought every hour the purchase limit constrains further acceleration.',
  'Automatically reinvest wages in income generators. Count gross earnings separately from unspent funds.');
add('price-growth','Rising upgrade prices','idle curve',[income(),initial(),pct('Growth per purchase',12,0,40)],'machines','Growing price|Fixed price|Next price',
  (r,c,p)=>{let bank=0,price=c,owned=0;return h=>{if(h){bank+=r;if(bank>=price){bank-=price;owned++;price*=1+p/100}}return [owned,min(h,floor(h*r/c)),price]}},
  'Buying the next machine becomes slower when each purchase multiplies the price. Wages stay constant and purchases are limited to one per hour in both cases.',
  'Start at zero growth and raise it. Inspect the next price late in the run.',
  'The machines produce badges here. Any income boost would change future purchasing speed.',
  'Increase badge-machine prices after each purchase. Compare ownership with a flat-price route at the same wage.');
add('prestige','Prestige reset','prestige idle',[income(),param('Reset every',5,100,40,' h'),pct('Permanent gain',30,0,100)],'coins','Current wallet|Never reset|Hourly income',
  (r,n,p)=>h=>[r*(1+floor(h/n)*p/100)*(h%n),r*h,r*(1+floor(h/n)*p/100)],
  'A reset erases current wealth and raises permanent hourly income by a fraction of the original rate. Each cycle starts empty. The reference keeps all coins and earns the same wage forever.',
  'Check the wallet just before and after the first reset, then compare the cycle peaks.',
  'Mandatory resets are a controlled test. This graph excludes lifetime spending and any other permanent rewards.',
  'Test an additive prestige bonus against a no-reset run. Report the lost current wealth and the new rate after each reset.');
add('allocation','Opportunity cost','converter purchase',[param('Labor hours per shift',2,24,10,' h'),pct('Time on fishing',60),param('Fish sale value',1,30,12,' coins')],'coins','Mixed work|All hauling|Hours fishing',
  (n,f,p)=>h=>{const fish=floor(n*f/100);return [h*(fish*p+(n-fish)*10),h*n*10,h*fish]},
  'Time spent fishing cannot be used for hauling. Each simulation hour represents one crew shift. Round fishing labor down to whole worker-hours. Each worker-hour produces a fish or ten coins hauling.',
  'Set a fish price of ten. Both routes earn the same coins even as labor moves.',
  'Fish sell instantly in unlimited quantities. Nonfinancial benefits are outside this calculation.',
  'Compare fishing and hauling using a shared labor budget. Identify the sale price where the two assignments break even.');

group='Keeping shops supplied';
// Sell, place orders against the inventory position, then unload goods due this hour.
// A boat sent at h first supplies customers at h+lead+1.
function supplies(point,lead,burst,period=0){
  let stock=48,lost=0,pipeline=0;
  const boats=[];
  return h=>{
    if(h){
      const orders=4+(h%9===0?burst:0);
      lost+=max(0,orders-stock);stock=max(0,stock-orders);
      const position=stock+pipeline;
      const send=period?(h%period===0?max(0,point-position):0):(position<=point?24:0);
      boats[h+lead]=send;pipeline+=send;
      const arrival=boats[h]||0;stock+=arrival;pipeline-=arrival;
    }
    return [stock,pipeline,lost];
  };
}
const shipTime=()=>param('Boat travel',1,12,4,' h'),rush=()=>param('Extra every 9 h',0,36,14);
const stockStats='On shelf|On boats|Missed sales';
add('reorder-point','Reorder point','stockbook',[param('Reorder at',0,80,16),shipTime(),rush()],'units',stockStats,
  (point,lead,burst)=>supplies(point,lead,burst),
  'A shop can run out while its next shipment is on the way. The reorder point is the inventory level that triggers a fresh order. After sales, this shop orders 24 units if stock on hand plus incoming stock reaches or falls below that threshold.',
  'Look for the gold step up before the shelves empty. Boats unload after sales, so four hours at four sales per hour takes 16 units of cover.',
  'A burst can leap past the trigger. This shop sends at most one boat each hour and drops unmet requests.',
  'Replenish a vendor from inventory position. Show shelf units, incoming crates and missed sales in order of events.');
add('safety-stock','Safety stock','stockbook',[param('Reserve',0,48,14),shipTime(),rush()],'units',stockStats,
  (reserve,lead,burst)=>supplies(4*lead+reserve,lead,burst),
  'Place the same 24-unit order earlier by adding spare units to normal travel demand. The reserve buys time when demand spikes.',
  'At hour 12 compare reserves of 0, 14 and 16 with four hours of travel and 14 extra orders. Missed sales fall from 14 to 2 to zero. A 14-unit reserve still orders one hour too late.',
  'The reserve is a planning allowance. Customers can buy it. A regular scripted rush does not establish a statistical service level.',
  'Add a vendor reserve to four units per transit hour. Replay a demand surge and measure both idle stock and missed purchases.');
add('periodic-review','Periodic inventory review','stockbook',[param('Review every',1,16,6,' h'),shipTime(),param('Order up to',12,120,48)],'units',stockStats,
  (cycle,lead,target)=>supplies(target,lead,14,cycle),
  'A scheduled review orders just enough to restore stock plus inbound units to a target. The target must cover the wait until the next review as well as transit.',
  'Follow the steps in the gold line. Try a slower review with the same target and read the cumulative missed sales.',
  'Four sales per hour plus fourteen extra every ninth hour is a scripted test. It excludes backorders and delivery fees.',
  'Model periodic vendor ordering and compare idle inventory with missed purchases while preserving demand and transit rules.');

group='Auction payments';
function bids(rule){
  return (ours,count,ceiling,random)=>{
    let spend=0,proceeds=0,wins=0;
    return h=>{
      if(h){
        const rivals=Array.from({length:count},()=>1+floor(ceiling*random()));
        const sorted=[ours,...rivals].sort((a,b)=>b-a);
        const won=ours>max(...rivals); // ties go to a rival
        const charge=sorted[rule==='second'?1:0];
        wins+=+won;
        spend+=rule==='all'?ours:won?charge:0;
        proceeds+=rule==='all'?sorted.reduce((a,b)=>a+b):charge;
      }
      return [spend,proceeds,wins];
    };
  };
}
const bidFields=()=>[param('Your bid',1,120,65),param('Rivals',1,10,3),param('Rival ceiling',20,120,80)];
const bidStats='You paid|Seller receipts|Your wins';
add('first-price','First-price auction','bidbook auctionlecture',bidFields(),'coins',bidStats,bids('first'),
  'Bids stay hidden until one item is awarded each hour. The highest bidder pays their full offer. Raising your bid can buy more wins at a higher price.',
  'Start with one rival. Each green jump costs exactly your offer. Ties go to the rival.',
  'Rivals draw whole bids uniformly from one to the ceiling. They never learn, withdraw or run out of coins.',
  'Settle sealed bids at the winner’s own offer. Replay ties and losses and audit the seller ledger against charges.');
add('second-price','Second-price auction','bidbook auctionlecture',bidFields(),'coins',bidStats,bids('second'),
  'The highest bid wins, but the runner-up sets the price. You can raise your ceiling without paying extra on rounds you already won.',
  'Pin First-price auction with the same seed. Compare identical win totals and the smaller or equal payment on each win. Rivals win ties.',
  'Values and strategy are absent. A different price rule may change real bidding, so the fixed-bid comparison cannot predict live revenue.',
  'Charge only the second-highest offer to the winner. Verify matched allocations, ties and receipts against first-price settlement.');
add('all-pay','All-pay contest','auctionlecture',bidFields(),'coins',bidStats,bids('all'),
  'Every bidder spends their offer even though only one bidder wins. A losing streak still drains coins.',
  'Lower your bid below the rival ceiling. Your payments climb steadily even when your wins stall. Ties favor rivals.',
  'This is a fictional contest with unlimited balances. Showing costs does not establish whether repeated losses feel fair.',
  'Compare an all-pay contest with winner-only settlement on identical offers. Include the price of losing and check total receipts.');

group='Reward uncertainty';
// The last cell absorbs all outcomes at or above the recipe target.
function recipe(shortfall){
  return (odds,rolls,target)=>{
    const p=odds/100,mass=Array(target+1).fill(0);mass[0]=1;
    return h=>{
      if(h)for(let k=0;k<rolls;k++){
        for(let i=target;i>0;i--)mass[i]=(i===target?1:1-p)*mass[i]+mass[i-1]*p;
        mass[0]*=1-p;
      }
      const mean=h*rolls*p;
      const ready=min(100,100*mass[target]);
      return shortfall?[mass.reduce((sum,w,k)=>sum+(target-k)*w,0),max(0,target-mean),ready]:
        [ready,100*(1-mass[0]),mean];
    };
  };
}
const rollFields=()=>[pct('Chance per roll',12,1),param('Rolls per hour',1,12,2),param('Shards needed',2,48,8)];
add('drop-quota','Chance of finishing a set','binomial',rollFields(),'players (%)','Set complete %|At least one %|Mean drops',recipe(false),
  'A recipe needs several successes. Each roll moves some probability from each shard count to the next until it reaches the recipe total.',
  'Find the hour when the mean reaches the price. Compare how many players own a shard with how many can craft.',
  'All shards are interchangeable and every roll is independent. A collection of unique pieces needs a different model.',
  'Calculate the fraction able to craft by each hour from a binomial distribution. Distinguish the first drop from the full requirement.');
add('expected-deficit','Expected shard deficit','binomial',rollFields(),'shards','Mean still needed|Gap at mean|Set complete %',recipe(true),
  'Surplus on a lucky account cannot fill another account’s shortage. Count missing shards per account before averaging.',
  'Where the dashed gap reaches zero, read the solid line. That is the expected cost per account of gifting exactly the missing pieces.',
  'This assumes no trading and one recipe per account. A gift sized to the mean deficit will still miss some players.',
  'Estimate catch-up grants by weighting each positive shard shortfall by its probability. Verify that overfilled accounts get zero.');
add('payout-spread','Payout standard deviation','binomial',[pct('Win probability',20,1),param('Rolls per hour',1,10,2),param('Coins per win',1,100,25)],'coins','Mean payout|Standard deviation|Rolls so far',
  (odds,rolls,pay)=>h=>{const p=odds/100,n=h*rolls;return [pay*n*p,pay*Math.sqrt(n*p*(1-p)),n]},
  'Two tables can pay the same average while one spreads rewards much farther apart. Standard deviation measures that spread in coins.',
  'Halve the odds and double the payout. Keep rolls fixed and compare the dashed lines at the same hour.',
  'This is the theoretical spread of independent fixed prizes. One standard deviation is neither a guarantee nor a worst-case loss.',
  'Match expected earnings across reward tables. Compare payout standard deviations and check the zero spread when every roll wins.');

const pairs=[
 ['reorder-point','safety-stock','Order before the rush?','Use the same boats and extra demand. Set the trigger to four times travel, then test a reserve.'],
 ['first-price','second-price','Who sets the price?','Keep bids and seed equal. Count wins, then compare what the same wins cost.'],
 ['first-price','all-pay','Does a loss cost coins?','For the same offers and winners, inspect cumulative spending in a losing streak.'],
 ['drop-quota','expected-deficit','How many need help and how much?','Use matching odds and recipes. Compare the completion share against shards missing per account.'],
 ['xp-curve','exponential','Added cost or compound growth?','Use 100 hours. Match both first prices and compare the width of the final stair.'],
 ['wallet','quota','Storage or earning limit?','Show both views. Does the wallet stop growing forever or start again each window?'],
 ['sink','repair','Steady or periodic upkeep?','Use 24 hours. Compare when coins leave each wallet.'],
 ['dry-spell','pity','Chance or guarantee?','Both use the same initial odds. Find the first hour when the guarantee changes coverage.'],
 ['pity','ramp','Deadline or gradual odds?','Use one roll per hour in Guaranteed drop to match Escalating drop odds. Compare when protection starts.'],
 ['crafting','capacity','Missing materials or slow machines?','Compare each workshop with the same ore limit. Raise the input that actually restricts output.'],
 ['batch','cooldown','Wait for stock or time?','In 24 hours, compare the first payout and the delay between later crafts.'],
 ['storage','spoilage','Overflow or expiry?','Use 24 hours and identical shipments. Check why delivered stock falls short.'],
 ['transfer','fee','Total supply or seller income?','The same sales produce seller receipts and a change in total currency. Check whether the fee agrees.'],
 ['fee','listing','Charge on sale or on attempt?','Watch how failed listings can reduce the running balance. Check the different fee bases.']
];
const samples=new Set(['first-price','second-price','all-pay','weights','independent','duplicates','salvage','listing']);
const sampledItem=item=>item.sampled||samples.has(item.id);
const tabs=new Set();
let horizon=100,cursor=100,seed=17,gapOnly=false;
// Strip numerical noise when two mathematically equal paths arrive via
// different operations. Measurements and raw model rows remain unchanged.
function difference([a,b]){
  const delta=a-b;
  return Math.abs(delta)<=max(1e-9,1e-12*max(Math.abs(a),Math.abs(b)))?0:delta;
}
function landmarks(rows){
  let first=-1,widest=-1,size=0;
  for(let i=0;i<rows.length;i++){
    const d=Math.abs(difference(rows[i]));
    if(d&&first<0)first=i;
    if(d>size+1e-9){widest=i;size=d}
  }
  return {first,widest};
}
function readings(row){
  return gapOnly?[difference(row),0]:row;
}
const renderAll=()=>{ for(const v of tabs)if(v.visible())v.render() };
const fmt=n=>Math.abs(n)<.00001?'0':n.toLocaleString('en-US',{maximumFractionDigits:2});
const axisLabel=n=>{
  const a=Math.abs(n);
  if(a<1e-11)return '0';
  if(a<.01)return n.toExponential(0);
  if(a>=1e6)return fmt(n/1e6)+'m';
  return a>=1000?fmt(n/1000)+'k':fmt(n);
};
const measure=n=>n&&Math.abs(n)<.005?n.toExponential(1):fmt(n);
const gapUnit=item=>item.unit.endsWith('(%)')?'percentage points':item.unit;
const unit=item=>['dry-spell','pity','ramp'].includes(item.id)?'players with a drop (%)':item.unit;
function mount(root,tools,initial,initialValues,redraw) {
  const main=root.id!=='before';
  let item,values,rows=[],signature='',geometry;
  const panel=document.createElement('div');
  panel.className='eco';
  panel.innerHTML=`
    <div class="eco-head">
      <svg viewBox="0 0 42 38" width="38" height="36" aria-hidden="true">
        <path d="M8 28 16 24 19 9H25L28 25 36 28" fill="#ffda91"/>
        <path d="M13 18 2 22M30 18 40 22M15 10 5 7M29 10 39 7M17 7 22 3 27 7Z" stroke="#ffda91" fill="none" stroke-width="2"/>
        <path d="M2 32 Q7 28 12 32T22 32T32 32T42 32" stroke="#8ce5ce" stroke-width="3" fill="none"/>
      </svg>
      <div><small>Beacon Bay</small><strong></strong></div>
      <div class="eco-hour"></div>
    </div>
    <div class="eco-stats">`+[0,1,2].map(()=>'<div><small></small><b></b></div>').join('')+`</div>
    <div class="eco-unit"></div>
    <div class="eco-plot"><svg class="eco-chart" role="img"></svg></div>
    <div class="eco-meta"></div>`;
  root.append(panel);
  const el=s=>panel.querySelector(s);
  const chart=el('.eco-chart'),plot=el('.eco-plot');
  const metrics=[...panel.querySelectorAll('.eco-stats>div')];
  let span,slider,seedLabel,reroll,gapToggle,firstButton,widestButton;
  function showCursor(){
    if(!geometry||!rows[cursor])return;
    const {x,y}=geometry;
    const nums=rows[cursor],delta=difference(nums);
    const plotted=readings(nums);
    const px=x(cursor);
    el('.eco-hour').textContent='Hour '+cursor;
    const labels=nums.map((n,i)=>{
      if(i<2&&item.unit.endsWith('(%)')){
        if(n>99.99&&n<100)return '>99.99';
        if(n>0&&n<.01)return '<0.01';
      }
      return measure(n);
    });
    const display=gapOnly?'Green − gold · '+(delta>0?'+':'')+measure(delta)+' '+gapUnit(item):unit(item);
    el('.eco-unit').textContent=display;
    panel.classList.toggle('eco-difference',gapOnly);
    metrics.forEach((card,i)=>{
      const value=labels[i],e=card.lastChild;
      e.textContent=value;
      e.classList.toggle('eco-big',value.length>8);
    });
    const flag=el('.eco-mark');
    flag.setAttribute('transform','translate('+px+' 0)');
    flag.children[1].setAttribute('cy',y(plotted[1]));
    flag.children[2].setAttribute('cy',y(plotted[0]));
    const text=labels.map((n,i)=>item.metrics[i]+' '+n).join(', ')+
      (gapOnly?', difference '+measure(delta)+' '+gapUnit(item):'');
    const vertical=gapOnly?'first reading minus second in '+gapUnit(item):unit(item);
    chart.setAttribute('aria-label',item.title+'. Horizontal axis in hours and vertical axis in '+vertical+'. Hour '+cursor+'. '+text+'.');
    if(main){
      slider.value=cursor;
      slider.setAttribute('aria-valuetext','Hour '+cursor+' of '+horizon+'. '+text);
    }
  }
  function inspect(h){
    cursor=min(horizon,max(0,Math.round(h)));
    for(const v of tabs)if(v.visible())v.showCursor();
  }
  function read(e){
    const r=chart.getBoundingClientRect();
    if(geometry&&r.width)inspect((e.clientX-r.left-geometry.left)*horizon/geometry.width);
  }
  if(main){
    const tag=(type,text='')=>{const n=document.createElement(type);n.textContent=text;tools.append(n);return n};
    const label=tag('label','Inspect hour');
    label.htmlFor='eco-cursor';
    slider=tag('input');slider.type='range';slider.id='eco-cursor';slider.min=0;slider.step=1;
    slider.oninput=()=>inspect(+slider.value);
    span=tag('select');span.setAttribute('aria-label','Simulation length');
    for(const h of [24,100,300,500])span.add(new Option(h+' hours',h));
    span.onchange=()=>{
      const end=cursor===horizon;
      horizon=+span.value;cursor=end?horizon:min(horizon,cursor);
      renderAll();
    };
    seedLabel=tag('small');reroll=tag('button','New seed');
    reroll.onclick=()=>{seed=seed%9999+1;renderAll()};
    const nav=tag('div');nav.className='eco-nav';nav.setAttribute('role','group');
    nav.setAttribute('aria-label','Inspect the gap between chart lines');
    function action(label){
      const b=document.createElement('button');b.type='button';b.textContent=label;nav.append(b);return b;
    }
    gapToggle=action('Gap only');
    gapToggle.title='Magnify the difference between the solid and dashed readings';
    gapToggle.onclick=()=>{gapOnly=!gapOnly;renderAll()};
    firstButton=action('First gap');
    widestButton=action('Widest gap');
    for(const button of [firstButton,widestButton])button.onclick=()=>{
      inspect(+button.dataset.hour);
      slider.focus({preventScroll:true});
    };
    chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);read(e)};
    chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))read(e)};
  }
  function update(){
    const token=[item.id,...values,horizon,seed].join('/');
    if(token===signature)return;
    rows=simulate(item,values,horizon,seed);
    signature=token;
    el('.eco-head strong').textContent=item.title;
    if(main){
      const {first,widest}=landmarks(rows);
      for(const [button,label,h] of [[firstButton,'first',first],[widestButton,'widest',widest]]){
        button.disabled=h<0;button.dataset.hour=h;
        const desc=h<0?'The two readings match throughout this period.':'Jump to '+label+' gap at hour '+h;
        button.title=desc;
        button.setAttribute('aria-label',h<0?button.textContent+' unavailable. '+desc:button.textContent+' · '+desc);
      }
    }
    const sampled=sampledItem(item);
    el('.eco-meta').textContent=sampled?'Reproducible sample · seed '+seed:'Calculated from the rules · one step per hour';
    metrics.forEach((card,i)=>card.firstChild.textContent=item.metrics[i]);
  }
  function bounds(){
    let lo=0,hi=!gapOnly&&(item.unit==='players (%)'||item.unit==='chance (%)')?100:0;
    for(const row of rows){const [a,b]=readings(row);lo=min(lo,a,b);hi=max(hi,a,b)}
    return {lo,hi};
  }
  function render(){
    const peers=[...tabs].filter(v=>v.visible());
    for(const v of peers)v.update();
    if(main){
      gapToggle.setAttribute('aria-pressed',String(gapOnly));
      span.value=horizon;
      slider.max=horizon;
      seedLabel.textContent='Seed '+seed;
      seedLabel.hidden=reroll.hidden=!peers.some(v=>sampledItem(v.entry()));
    }
    const limits=peers.filter(v=>v.entry().unit===item.unit).map(v=>v.bounds());
    let low=min(0,...limits.map(b=>b.lo)),high=max(0,...limits.map(b=>b.hi));
    if(high===low)high=1;
    const width=max(215,plot.clientWidth),height=max(140,plot.clientHeight);
    const left=width<360?42:52,top=10,right=width-15,bottom=height-27;
    const gap=(high-low)/4;
    const order=pow(10,floor(Math.log10(gap)));
    const step=[1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*order>=gap)*order;
    low=floor(low/step)*step;high=ceil(high/step)*step;
    const x=t=>left+(right-left)*t/horizon,y=v=>top+(bottom-top)*(high-v)/(high-low);
    geometry={x,y,left,width:right-left};
    let marks='';
    for(let i=0;i<=(high-low)/step+.001;i++){
      const n=low+i*step;
      marks+='<path d="M'+left+' '+y(n)+'H'+right+'" stroke="'+(Math.abs(n)<1e-8?'#97b6b1':'#416568')+'"/><text x="'+(left-7)+'" y="'+(y(n)+4)+'" text-anchor="end">'+axisLabel(n)+'</text>';
    }
    for(let i=0;i<=4;i++){
      const h=i*horizon/4;
      marks+='<text x="'+x(h)+'" y="'+(bottom+19)+'" text-anchor="'+(i===4?'end':'middle')+'">'+h+(i===4?' h':'')+'</text>';
    }
    const lines=gapOnly?rows.map(readings):rows;
    function path(k){
      let d='M'+left+' '+y(lines[0][k]);
      for(let i=1;i<lines.length;i++){
        if(lines[i][k]===lines[i-1][k])continue;
        d+='H'+x(i).toFixed(2)+'V'+y(lines[i][k]).toFixed(2);
      }
      return d+'H'+right;
    }
    const a=path(0),b=path(1);
    chart.setAttribute('viewBox','0 0 '+width+' '+height);
    chart.innerHTML=marks+'<path d="'+a+'V'+y(0)+'H'+left+'Z" fill="#70e0c3" fill-opacity=".08"/>'+
      '<path d="'+a+'" fill="none" stroke="#79e3c3" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="'+b+'" fill="none" stroke="#ffd28a" stroke-width="2" stroke-dasharray="6 4"/>'+
      '<g class="eco-mark"><path stroke="#e4f0e9" stroke-dasharray="2 3" d="M0 '+top+'V'+bottom+'"/>'+
      '<circle r="5.5" stroke="#173c40" stroke-width="2" fill="#ffd28a"/><circle r="4" stroke="#173c40" stroke-width="1.5" fill="#79e3c3"/></g>';
    showCursor();
  }
  item=initial;values=initialValues;
  const api={visible:()=>!root.hidden,update,entry:()=>item,bounds,showCursor,render};
  tabs.add(api);
  const observer=new ResizeObserver(()=>{if(!root.hidden)renderAll()});
  observer.observe(plot);
  return {
    set(next,v){item=next;values=v;renderAll()},
    reset(){if(main){horizon=cursor=100;seed=17;gapOnly=false;renderAll()}},
    promptSettings:()=>' Simulate '+horizon+' hours and inspect hour '+cursor+
      (sampledItem(item)?' using Beacon Bay seed '+seed:'')+'.'+
      (gapOnly?' Report the signed difference, '+item.metrics[0]+' minus '+item.metrics[1]+'.':''),
    saveView:()=>({horizon,cursor,seed,gapOnly}),
    restoreView(data){
      if(!data)return;
      horizon=[24,100,300,500].includes(data.horizon)?data.horizon:100;
      cursor=Number.isInteger(data.cursor)?min(horizon,max(data.cursor,0)):horizon;
      gapOnly=data.gapOnly===true;
      seed=Number.isInteger(data.seed)&&data.seed>0&&data.seed<=9999?data.seed:17;
      renderAll();
    },
    draw(){render()},
    dispose(){observer.disconnect();tabs.delete(api);panel.remove()}
  };
}
window.guide={
  title:'Game economies & progression',noun:'experiments',items,pairs,mount,sources,simulate,landmarks,difference,
  description:'Beacon Bay, an hourly simulation. A solid green line and a dashed gold line compare outcomes. Drag on the chart or use the Inspect hour slider to read values.',
  intro:'Beacon Bay is a fictional game economy. Each study starts a new hourly simulation. Drag the chart or use Inspect hour to read both lines and the third statistic. The solid line is the experiment and the dashed line is its reference. Gap only plots their signed difference against zero. First gap and Widest gap jump to the earliest matching hour in the current chart. Show both views keeps pinned charts readable. Matching units share a scale. Reset view returns to 100 hours and seed 17.'
};
})();

// Keep the simulations, related reading and hands-on checks for each new
// question together. The original items still run from their own closures.
(() => {
  'use strict';
  const g=window.guide;
  const ids=new Set(g.items.map(s=>s.id));
  const field=(label,low,high,value,unit='',step=1,hint='')=>[label,low,high,value,step,unit,hint];
  const pct=(label,v,lo=0,hi=100)=>field(label,lo,hi,v,'%');
  const hours=(label,v,lo=1,hi=24)=>field(label,lo,hi,v,' h');
  const rate=(label,v,lo=1,hi=60)=>field(label,lo,hi,v,' / h');
  function sources(map){
    for(const [key,ref] of Object.entries(map)){
      if(Object.hasOwn(g.sources,key))throw Error('Repeated source '+key);
      g.sources[key]=ref;
    }
  }
  function study(group,refs,heading,evidence,experiment){
    const note=['',heading,refs,evidence,experiment];
    g.studies.push(note);
    return (id,title,fields,unit,metrics,run,why,watch,limit,apply,verify,options={})=>{
      if(ids.has(id))throw Error('Repeated Beacon Bay topic '+id);
      ids.add(id);
      // The guide and master skill export the topic-specific check separately.
      g.items.push({id,title,group,refs,fields,unit,metrics:metrics.split('|'),
        run,why,watch,limit,prompt:apply,verify,...options});
      note[0]+=(note[0]?' ':'')+id;
    };
  }
  function pairs(...rows){g.pairs.push(...rows)}
  g.bay={study,field,pct,hours,rate,sources,pairs};
})();
