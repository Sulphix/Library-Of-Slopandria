// Community-level comparisons for Beacon Bay. A counted item belongs to one
// player at a time. Guild points, coins and physical equipment have distinct ledgers.
(() => {
  'use strict';
  const {study,field,pct,rate,hours,sources,pairs}=window.guide.bay;
  const {floor,ceil,max,min}=Math;
  sources({
    lootStudy:['De Felice et al. · Group loot, tokens and guild points','https://eudl.eu/pdf/10.1007/978-3-319-49655-9_15#page=2'],
    groupLoot:['Blizzard · Legion loot priority and time-limited transfers','https://worldofwarcraft.blizzard.com/en-us/news/20151961/legion-pre-expansion-patch-notes'],
    binding:['Guild Wars 2 Wiki · Binding on acquisition or use','https://wiki.guildwars2.com/wiki/Soulbound'],
    repairs:['Factorio Wiki · Repair pack durability','https://wiki.factorio.com/Repair_pack'],
    insured:['CCP Games · Hull cover and eligibility','https://support.eveonline.com/hc/en-us/articles/212726885-Insurance'],
    exchange:['Guild Wars 2 Wiki · Converting two currencies','https://wiki.guildwars2.com/wiki/Currency_Exchange'],
    conversion:['Blizzard · Patch 5.2 currency conversion and cap overflow','https://worldofwarcraft.blizzard.com/en-gb/news/10032980/conversion-des-monnaies-mise-%C3%A0-jour-52'],
    economyReport:['CCP Games · Currency activity and distinct price indices','https://www.eveonline.com/news/view/monthly-economic-report-february-2026'],
    basket:['Bureau of Labor Statistics · Combining price groups with weights','https://www.bls.gov/cpi/factsheets/constructing-special-cpis.htm'],
    center:['NIST · Mean, median and extreme observations','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm'],
    percentiles:['NIST · Percentiles and rank conventions','https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm'],
    gini:['World Bank · Gini index definition and limitations','https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SI.POV.GINI']
  });
  const party=study('Sharing raid equipment','lootStudy groupLoot',
    'Who receives the next upgrade?',
    'De Felice and colleagues describe random awards, guild points and token systems. Blizzard’s Legion notes distinguish need priority from eligibility for later trades. The bay uses one fixed-size crew and transparent rules for the number of people receiving or benefiting from each award. Receiving more items does not establish that the group is happier.',
    'Try four characters, one item per hour and a full group at hour one. After four drops, a strict rotation has reached all four. Under independent random awards the expected share reached is 1 − (3/4)⁴, about 68.36%.');
  party('award-rotation','Round-robin loot',[field('Raid members',2,24,4),rate('Items dropped',1,1,6),field('Minimum per member',1,8,1)],
    'players (%)','By rotation|By random roll|Drops per person',
    (n,r,target)=>{
      // The distribution for any one player equals the expected fraction of
      // all symmetric players by linearity, even when their counts are linked.
      const mass=Array(target+1).fill(0);mass[0]=1;
      return h=>{
        if(h)for(let k=0;k<r;k++)for(let i=target-1;i>=0;i--){
          const hit=mass[i]/n;mass[i]-=hit;mass[i+1]+=hit;
        }
        const qualified=min(n,max(0,h*r-n*(target-1)));
        return [100*qualified/n,min(100-1e-10,mass[target]*100),h*r/n];
      };
    },
    'Taking turns gives everyone one item before anyone gets a second. A random roll allows repeat winners. Equal average loot can leave different shares above a personal target.',
    'Set the minimum to two. Random winners can reach that goal earlier, but a full rotation eventually reaches everyone.',
    'Every item suits every member. The random line is the expected fraction reaching the minimum. A particular raid can differ.',
    'Compare a rotating award pointer with independent equal-probability winners on the same drop budget.',
    'Measure the fraction meeting a personal minimum. Verify nobody has two more awards than another under rotation.');
  party('need-priority','Need before greed',[field('Need rollers',1,10,2),field('Greed rollers',1,12,6),rate('Items dropped',2,1,6)],
    'expected items','Need tier total|All roll together|Per need player',
    (need,greed,r)=>h=>[r*h,r*h*need/(need+greed),r*h/need],
    'Prioritizing eligible players gives the entire supply to the need group whenever anyone needs the item. An open roll divides expected loot across both groups.',
    'Increase the greed group without changing the need group. Check the effect on need winners under each rule.',
    'Needs never expire and each item has at least one need claimant. Real characters can fill their gear slots and stop rolling.',
    'Run an eligible need tier before a fallback greed tier. Keep the same drops and participants.',
    'Compare need awards with an open roll. Verify that more greed applicants cannot lower a qualified need player’s chance.');
  party('loot-transfer','Time-limited loot transfer',[hours('Trade window',2,0,12),hours('Meet every',5,1,20),rate('Eligible drops',2,1,12)],
    'items reassigned','Before expiry|Unlimited window|Expired items',
    (window,d,r)=>h=>{
      // At a meeting the newest item is age zero. An exact boundary is allowed.
      const meetings=floor(h/d),eligible=min(d,window+1),expired=max(0,h%d-window-1);
      return [meetings*eligible*r,meetings*d*r,(meetings*(d-eligible)+expired)*r];
    },
    'An unsuitable drop can reach another eligible player only if the crew meets in time. Each hourly batch ages until the next meeting. An item exactly at the time limit is still allowed.',
    'With a two-hour window and meetings every five hours, inspect the first meeting. The current batch and the two preceding batches qualify.',
    'Recipients always exist here. Items are never resold and expiration ends transfer rights without deleting the original item.',
    'Allow unwanted personal drops to transfer within a fixed eligibility window. Keep drop and meeting times identical.',
    'Check items just inside, exactly on and just outside the deadline. Account for expired and pending transfers separately.');

  const points=study('Guild point ledgers','lootStudy',
    'Where do the winner’s points go?',
    'Dragon Kill Points are guild accounting units used to distribute scarce equipment. De Felice and colleagues distinguish fixed-price allocation and zero-sum redistribution. In Beacon Bay the largest eligible balance buys the next item at a fixed price. Ties go to the lowest seat number. Points can be removed or returned to the other members. Only the transfer itself is zero-sum.',
    'Use four members, five new points each and a price of eight. After two raids the guild has created 40 points. The fixed-price route removes eight on the first affordable purchase. The redistribution route still holds 40.');
  const pointFields=()=>[field('Guild members',2,16,4),rate('Points per member',5,1,12),field('Item price',1,80,8,' points')];
  function council(n,gift,price,redistribute){
    const wallets=Array(n).fill(0);
    let won=0;
    return h=>{
      if(h){
        for(let i=0;i<n;i++)wallets[i]+=gift;
        const best=max(...wallets),seat=wallets.indexOf(best);
        if(best>=price-1e-10){
          won++;wallets[seat]-=price;
          if(redistribute)for(let i=0;i<n;i++)if(i!==seat)wallets[i]+=price/(n-1);
        }
      }
      return [wallets.reduce((sum,v)=>sum+v,0),won,max(...wallets)-min(...wallets)];
    };
  }
  points('raid-points','Fixed-price raid points',pointFields(),'guild points','After awards|Points issued|Items claimed',
    (n,p,c)=>{
      const pay=council(n,p,c,false);
      return h=>{const [money,won]=pay(h);return [money,h*n*p,won]};
    },
    'Members earn attendance points before each hourly raid award. The richest eligible member pays a fixed price. If nobody can afford the item, it goes unclaimed.',
    'Raise the price past one hour of points. Look for the first gap between total issued and total left.',
    'Everyone attends and wants every item. The balance gap measures spending. It cannot show whether the winner actually needed an upgrade.',
    'Award fixed attendance points and charge only the highest eligible balance for one item per raid.',
    'Reconcile issued points with the remaining balance plus prices paid. Check a raid when no one can afford the item.');
  points('zero-sum-points','Zero-sum loot payments',pointFields(),'guild points','Redistribute|Remove payment|Member gap',
    (n,p,c)=>{
      const keep=council(n,p,c,true),remove=council(n,p,c,false);
      return h=>{const [money,,gap]=keep(h);return [money,remove(h)[0],gap]};
    },
    'The winner pays the same item price, but every other member receives an equal share. Purchases move points around without reducing the guild’s total.',
    'Compare the green line with total points issued in Fixed-price raid points. Inspect the gap between the richest and poorest member immediately after a purchase.',
    'Balances may be fractional. A game using integers needs a rule for the remainder. Attendance awards still add points.',
    'Redistribute the full price of a won item to the other raid members. Keep the price, attendance awards and order of events fixed.',
    'Audit the guild-wide balance before and after each transfer and track how far member balances separate.');

  const equipment=study('Item circulation','binding repairs insured',
    'Does the item disappear, stop trading or return as coins?',
    'Guild Wars 2 documents items restricted on acquisition or use. Factorio repair packs lose durability with use. EVE insurance compensates loss based on a hull value that can differ from everything a player fitted to the ship. Beacon Bay separates these effects. A bound object still exists. A worn-out supply is removed. An insured loss can create a payment without restoring the object.',
    'Create three items per hour and equip them four hours later. After the first four hours the tradable pool stops growing, while the total stock continues to rise. Compare that with a repair stock that is physically consumed.');
  equipment('bind-on-use','Binding on equipment use',[rate('Items awarded',3,1,14),hours('Hours to equip',4,0,48),pct('Share equipped',100)],
    'expected items','Still tradable|All in existence|Bound items',
    (r,d,p)=>h=>{
      const restricted=max(0,h-d)*r*p/100;
      return [r*h-restricted,r*h,restricted];
    },
    'An item can be traded until it is equipped. After the delay, a share of each batch becomes bound to its owner. The rest remain free to trade.',
    'Set the delay to zero and the equipped share to 100% to simulate binding on pickup. The gold inventory still grows.',
    'The model averages the equipped share across many awards. It never dismantles, destroys or transfers a bound item.',
    'Separate total ownership from tradable supply. Bind only the equipped share after its use delay and retain the original award schedule.',
    'Check immediate binding, no binding and a delayed cohort. Reconcile bound plus tradable units with all awards.');
  equipment('tool-durability','Consumable durability',[field('Uses per tool',2,24,8),field('Initial tools',1,50,12),rate('Requested uses',3,1,20)],
    'actions','Finite tools|Indestructible|Tools exhausted',
    (life,n,d)=>h=>{
      const used=min(h*d,n*life);
      return [used,h*d,floor(used/life)];
    },
    'Each repair kit supports several uses before it disappears. A request can finish one kit and start another in the same hour. All tools begin full.',
    'Find the first exhausted kit and the first unmet request. Increasing tool life changes both boundaries.',
    'Work consumes exactly one charge per action and switches tools instantly. Broken objects never return for repair.',
    'Assign finite charges to a stock of repair tools. Preserve the service demand and consume tools one at a time.',
    'Test a request crossing a tool boundary and verify total uses never exceed initial charges.');
  equipment('hull-recovery','Hull replacement allowance',[field('Hull cost',20,200,80,' coins'),field('Fitted extras',0,160,40,' coins'),pct('Hull reimbursed',70)],
    'coins to replace','After allowance|No allowance|Paid back',
    (c,e,p)=>h=>{
      const lost=floor(h/8),cost=lost*(c+e),paid=lost*c*p/100;
      return [cost-paid,cost,paid];
    },
    'Every eighth hour a fictional vessel is lost. A replacement allowance pays a fraction of the hull price, leaving fittings entirely with the player.',
    'Set recovery to 100%. Change the cost of fitted extras and check which part of the loss still needs funding.',
    'The allowance is free in this exercise. EVE has additional eligibility, duration and valuation rules. This is a game supply ledger.',
    'Separate hull value from optional equipment in a replacement payout. Preserve the loss schedule and loadout.',
    'Verify that full hull recovery still leaves all fittings to replace and no replacement item appears without cost.');

  const money=study('Exchanging game currencies','exchange conversion purchase converter',
    'What is left after changing one token into another?',
    'A virtual purchase specifies exact input and output quantities. Guild Wars 2 documents conversion in two directions. Blizzard’s 5.2 notes describe currency conversion, followed by another payout for cap overflow. The harbor uses fixed whole-unit exchange rates. A residue carried into the next exchange and one discarded immediately produce different economies.',
    'At a four-token price with earnings of three per hour, the first exchange cannot buy a stamp. Carrying the remainder buys three stamps after four hours. Discarding it after every attempt buys none.');
  money('exchange-dust','Fractional exchange remainder',[rate('Tokens earned',3,1,16),field('Tokens per stamp',1,24,4),hours('Exchange every',1,1,12)],
    'stamps','Keep residue|Discard residue|Loose tokens',
    (r,c,d)=>h=>{
      const n=floor(h/d),full=floor(n*d*r/c);
      return [full,n*floor(d*r/c),h*r-full*c];
    },
    'A whole-item exchange can leave tokens too small to spend. Saving the remainder lets future earnings complete the next purchase.',
    'Keep three tokens per hour and a price of four. Increase the exchange interval from one hour to four and compare totals.',
    'An exchange processes the entire available balance only on scheduled hours. Loose tokens include earnings since the last exchange.',
    'Carry unspent integer tokens through repeated exchanges. Preserve the price, income and cash-out schedule.',
    'Reconcile total tokens with stamps times price plus loose change. Test several small payouts against a single combined one.');
  money('conversion-cycle','Round-trip exchange loop',[field('Tokens paid',1,16,10),field('Vouchers received',1,12,4),field('Return per voucher',1,8,3)],
    'tokens','After trading|No trading|Net per circuit',
    (cost,vouchers,refund)=>h=>{
      const delta=vouchers*refund-cost;
      const cycles=delta<0?min(h,floor((40-cost)/-delta)+1):h;
      return [40+cycles*delta,40,delta];
    },
    'Trade one bundle of tokens for vouchers, then return all the vouchers. If the refund exceeds the cost, repeating the recipe creates tokens without another source.',
    'Start with four vouchers returning three tokens each. Try costs of ten, twelve and fourteen. Check which route can keep paying for another cycle.',
    'One complete loop is allowed per hour from 40 starting tokens. No fees, changing rates or cooldowns interrupt the loop.',
    'Audit a two-way game exchange for unintended token creation. Use the actual bundle sizes, starting wallet and both conversion rules.',
    'Report the net per cycle and verify the wallet cannot pay for another cycle below the entry price.');
  money('season-overflow','Season rollover and overflow',[rate('Season points',12,1,40),field('Permanent limit',20,600,200),hours('Season length',24,6,72)],
    'permanent tokens','Capped carry|No limit|Refund coins',
    (r,cap,d)=>h=>{
      const total=floor(h/d)*r*d;
      return [min(cap,total),total,floor(max(0,total-cap)/2)];
    },
    'At each season boundary all earned points convert to permanent tokens. The permanent wallet keeps its earlier balance. Every two overflow points accumulated across seasons pay one coin.',
    'Inspect one hour before and exactly at the first reset. Then check whether a full permanent wallet can still generate refunds at the next reset.',
    'A season lasts only a few simulated hours. The model stores single leftover overflow points and has no purchases between seasons.',
    'Convert seasonal currency at a fixed boundary, cap the permanent balance and explicitly account for overflow.',
    'Test a wallet already full at rollover and verify odd overflow is preserved until it can fund a whole refund.');

  const ledger=study('Population and money supply','economyReport eve source drain',
    'Did the mint change, or did the population?',
    'CCP reports currency activity alongside distinct price indices. In a game ledger it helps to separate balances held, active accounts and the value of exchanges during a window. The harbor defines turnover as the value transferred divided by a fixed coin stock. Its active-wallet example uses scripted absences. Neither measure directly sets item prices.',
    'Start with twenty players carrying 100 coins each. Let one leave every four hours. By hour 20, fifteen active wallets hold 1,500 coins while all accounts still own 2,000. No sink was needed to produce the difference.');
  ledger('dormant-balance','Dormant player balances',[field('Initial players',5,80,20),field('Coins per player',10,300,100),hours('One departs every',4,1,16)],
    'coins','Active wallets|All wallets|Dormant players',
    (n,c,d)=>h=>{
      const away=min(n,floor(h/d));return [(n-away)*c,n*c,away];
    },
    'A player leaving with an unspent wallet lowers the coins available from active accounts. The game has not removed those coins from ownership.',
    'Inspect a departure hour. The active population shrinks while the overall money supply stays level.',
    'All players have equal balances and nobody returns. A real activity definition needs a stated observation window.',
    'Separate inactive balances from destroyed currency. Keep every wallet intact and vary participation only.',
    'Check the active plus dormant ledger against the unchanged total after each departure.');
  ledger('currency-turnover','Coin turnover',[field('Coin stock',100,500,200),pct('Active share',60,10,100),pct('Moved each hour',25)],
    'times circulated','Whole stock|Active stock|Coins transferred',
    (total,active,moved)=>h=>{
      const cash=total*active/100,volume=cash*moved/100*h;
      return [volume/total,volume/cash,volume];
    },
    'Each hour active wallets pass a fraction of their coins to other active players. Adding transaction values can exceed the entire money supply because the same coins circulate again.',
    'Check cumulative transfers when the dashed line reaches one turn. Reduce the active share while preserving the fraction traded.',
    'Turnover is cumulative over the selected hours. All transfers are fee-free. This is a fixed-stock activity measure, with no causal claim about prices.',
    'Report player-to-player transfer value relative to both total and active game currency. Keep the coin supply fixed.',
    'Verify repeated exchanges increase turnover without minting money and both measures agree when everyone trades.');
  ledger('starter-grant','New-player grant dilution',[field('Newcomer grant',0,300,40),hours('One joins every',4,1,24),field('Starting population',2,80,20)],
    'coins per player','Growing world|Original world|Total coins',
    (gift,d,n)=>h=>{
      const arrivals=floor(h/d),total=n*100+arrivals*gift;
      return [total/(n+arrivals),100,total];
    },
    'A new player brings a grant into the world. The total coin stock can grow while coins per player fall if that grant is below the existing average.',
    'Compare grants of 40, 100 and 200 at the same arrival rate. Follow the total coin readout alongside the average.',
    'Existing balances stay at 100 and no one spends or leaves. The mean is a supply measure, separate from player purchasing power.',
    'Add starter grants to a growing game population. Preserve incumbent wallets and report both total supply and coins per player.',
    'Check grants above and below the original average and verify no per-player change at equal grants.');
  ledger('shared-budget','Shared event reward pool',[field('Initial players',2,40,8),hours('New member every',6),field('Event pool',10,200,80,' coins')],
    'coins per original player','Fixed pool|Fixed per person|Current players',
    (n,d,pool)=>{
      let balance=0;
      return h=>{
        const players=n+floor(h/d);
        if(h)balance+=pool/players;
        return [balance,h*pool/n,players];
      };
    },
    'A fixed hourly event pot is divided among everyone attending. New members arrive before the award. A fixed per-person award keeps the original payout by growing the total budget.',
    'Compare the first and last event payments for an original member while the population increases.',
    'Balances may be fractional. Every arrival stays for all remaining events. Late arrivals do not receive earlier payouts.',
    'Compare a fixed event budget with a fixed participant award. Keep the same arrival schedule and initial payout.',
    'Audit the share of an original participant before and after each arrival. Reconcile all individual awards with the shared pot.');

  const prices=study('Prices and earning power','economyReport basket',
    'Does the expensive item represent the whole shop?',
    'A price index needs a base date and weights. EVE tracks several groups separately. The Bureau of Labor Statistics explains combining groups using their relative importance. Beacon Bay uses a simplified fixed basket. A fraction of its initial cost belongs to tools and the rest to food. A separate wage comparison measures how many baskets one hour of play buys.',
    'Make tools 20% of the opening basket, double tool prices and leave food unchanged. The basket index reaches 120. An equal-weight comparison reaches 150. A calculation with tool weight zero should ignore the tool shock.');
  prices('basket-prices','Fixed-basket price index',[pct('Tool cost share',20),pct('Tool price change',100,-50,150),pct('Food price change',0,-50,100)],
    'index, opening = 100','Fixed basket|Equal weights|Tool index',
    (w,t,f)=>h=>{
      const step=min(1,h/24);
      return [100+step*(w*t+(100-w)*f)/100,100+step*(t+f)/2,100+step*t];
    },
    'A price shock matters more when the affected item consumes more of the original shopping budget. Tool and food prices move gradually across the first 24 hours.',
    'At hour 24 compare a 20% tool share with 50%. Hold the actual price changes constant.',
    'The basket quantities never change. Players may substitute cheaper items. The toy index is not an estimate of actual game inflation.',
    'Track a fixed in-game shopping basket with explicit starting expenditure weights. Preserve both item price paths.',
    'Verify the index starts at 100 and a zero-weight category has no influence. Compare with equal weighting.');
  prices('real-wage','Purchasing power in play time',[rate('Starting wage',20,5,60),pct('Wage change',20,-50,100),pct('Basket change',50,-50,150)],
    'baskets per hour','Current prices|Opening prices|Hours per basket',
    (r,w,p)=>h=>{
      const step=min(1,h/24),pay=r*(1+step*w/100),cost=100+p*step;
      return [pay/cost,pay/100,cost/pay];
    },
    'A larger coin paycheck can still buy fewer supplies. Divide one hour of earnings by today’s basket cost and compare with what that wage would buy at the opening price.',
    'With 20% more pay and a 50% basket increase, inspect hours zero and 24. Match the two percentages to keep purchasing power unchanged.',
    'Every basket starts at 100 coins. Production changes gradually over a day. The calculation permits fractional baskets and excludes time spent shopping.',
    'Express wage and price changes as hours of play needed for the same in-game loadout.',
    'Verify equal proportional changes preserve purchasing power, then report both baskets per hour and hours per basket.');

  const wealth=study('Who can afford the next upgrade?','center percentiles gini',
    'What does an average wallet conceal?',
    'NIST distinguishes the mean, the middle observation and percentile estimates. The World Bank describes the Gini index as a comparison against equality. Here those summaries describe fictional nonnegative game wallets, not real incomes. Our percentile line uses the first rank at or above the requested population share. The Gini examples use all pairwise absolute wallet differences.',
    'Grant 100 extra coins per hour to one of eleven players while everyone receives ten. At hour one the mean is about 19.09, yet the middle player has ten. In the Gini experiment redistribute the full bonus to see the distance from equality vanish.');
  wealth('wallet-median','Mean or median wallet',[rate('Base coins',10),field('Bonus recipients',1,10,1),rate('Extra bonus',100,1,200)],
    'coins per person','Mean|Median|Top share %',
    (r,k,b)=>h=>{
      const total=11*r+k*b;
      return [h*total/11,h*(r+(k>=6?b:0)),h?100*k*(r+b)/total:0];
    },
    'All eleven players earn the base amount. A few also collect a bonus. The mean rises with every bonus while the median changes only when the middle wallet crosses into that group.',
    'Raise recipients from five to six. Compare the jump in the median with the steady change in the mean.',
    'The top-share figure covers all bonus recipients, so its group size changes with that setting. At hour zero there are no coins.',
    'Compare mean and median balances over the same cohort and reward schedule.',
    'Verify a single large award changes the mean and identify the first group size that moves the median.');
  wealth('wallet-percentile','Affordability percentiles',[pct('Lower percentile',10,1,49),pct('Reward chance',30,1,99),field('Upgrade price',20,500,160,' coins')],
    'coins per person','Lower percentile|Upper percentile|Can afford %',
    (q,p,c,rng)=>{
      // Exactly 100 wallets. Use the nearest-rank convention for both tails.
      const wallets=Array(100).fill(0);
      return h=>{
        if(h)for(let i=0;i<100;i++)wallets[i]+=rng()*100<p?10:0;
        const sorted=wallets.slice().sort((x,y)=>x-y);
        return [sorted[q-1],sorted[99-q],wallets.filter(v=>v>=c).length];
      };
    },
    'An upgrade can be routine for lucky players and unreachable for others. Sort the same 100 wallets at each hour after independent chances to earn ten coins. The two lines show matching lower and upper percentiles.',
    'Use the same seed. Compare the first time each tail reaches the price, then check the exact share able to pay.',
    'This is one synthetic cohort. The wallet at a given percentile can belong to a different player next hour. No one actually buys the upgrade.',
    'Track complementary wallet percentiles and the fraction able to buy a fixed upgrade. Replay the same reward draws.',
    'State the percentile convention and compare price crossings with the exact eligible count. Repeat on another seed.',
    {sampled:true});
  wealth('wallet-gini','Wallet Gini index',[field('Bonus recipients',1,9,2),rate('Extra bonus',40,1,120),pct('Bonus shared',50)],
    'Gini points','Share part|Keep bonuses|Coins per person',
    (k,b,shared)=>h=>{
      // Ten wallets. Only pairs from different groups have a nonzero gap.
      const mean=100+h*(10+k*b/10),index=k*(10-k)*b*h/mean;
      return [index*(1-shared/100),index,mean];
    },
    'Ten wallets start with 100 coins and earn ten per hour. Sharing some bonus income equally across all ten narrows pairwise gaps without changing total supply. A Gini index of zero means equal balances.',
    'Compare 0%, 50% and 100% sharing. Check that the mean stays fixed while inequality changes.',
    'This is a 0–100 population index without a small-sample correction. Equal index values can hide different distributions and unequal play time.',
    'Compute a Gini index from nonnegative game wallets before and after sharing bonus income. Preserve aggregate supply.',
    'Compare against direct pairwise differences. Check equal balances give zero and the total is unchanged.');
  pairs(
    ['award-rotation','need-priority','Whose turn or whose upgrade?','Compare the share reaching a target with the expected number of useful awards. Keep the total item budget fixed.'],
    ['raid-points','zero-sum-points','Delete or redistribute a payment?','Use identical raid attendance and item prices. Check the first purchase and compare the total balances.'],
    ['bind-on-use','tool-durability','Owned, tradable or consumed?','Check whether a lost trading opportunity actually deletes an item. Pay attention to the units on each chart.'],
    ['exchange-dust','season-overflow','Where are leftover tokens kept?','Compare leftover currency held for the next purchase with remnants held for the next refund.'],
    ['dormant-balance','starter-grant','Player count or minting?','Track population changes and check both total stock and per-player supply before drawing a conclusion.'],
    ['basket-prices','real-wage','Price changes or longer grinds?','At hour 24 pass the percentage basket change to Purchasing power. Compare the cost increase with the wage increase.'],
    ['wallet-median','wallet-gini','Typical holdings or relative gaps?','A median identifies a central balance. An inequality index responds to distances between wallets. Compare what each detects.']
  );
})();
