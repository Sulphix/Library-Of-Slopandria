// Beacon Bay's invented orders, craft stalls and shipping routes. All figures
// are in-game units. No customer strategy is inferred from the examples.
(() => {
  'use strict';
  const {study,field,pct,rate,hours,sources,pairs}=window.guide.bay;
  const {min,max,floor,ceil}=Math;
  const coins=(name,a,b,c)=>field(name,a,b,c,' coins');
  sources({
    orders:['CCP Games · Buy and sell order matching','https://support.eveonline.com/hc/en-us/articles/203218932-Buy-and-Sell-Orders'],
    book:['Carrasquel and Lomazova · An order book as a priority queue','https://publications.hse.ru/pubs/share/direct/303787930.pdf#page=4'],
    repricing:['CCP Games · Tick sizes, escrow and relisting','https://www.eveonline.com/news/view/broker-relations'],
    escrow:['CCP Games · Buy-order backing in the March 2020 patch','https://www.eveonline.com/news/view/patch-notes-for-march-2020-release'],
    station:['EVE University · Station and regional trading','https://wiki.eveuniversity.org/Trading'],
    reserve:['Stanford · Second-price auctions with a reserve','https://web.stanford.edu/class/msande233/handouts/lecture3.pdf#page=12'],
    uniform:['Georgia State University EconPort · Uniform-price auctions','https://econport.gsu.edu/content/handbook/industrialorg/marketin/uniform.html'],
    multiunit:['Harvard Business School · Multi-unit payment rules','https://www.hbs.edu/ris/Publication%20Files/Quantifying%20the%20Inefficiency%20of%20Multi-unit%20Auctions%20for%20Normal%20Goods_e020f449-e6e2-409b-99af-edb42bbfeeb8.pdf#page=9'],
    surplus:['OpenStax · Price controls and gains from trade','https://openstax.org/books/principles-microeconomics-2e/pages/3-key-concepts-and-summary'],
    elasticity:['OpenStax · Elasticity and pricing','https://openstax.org/books/principles-economics-2e/pages/5-3-elasticity-and-pricing'],
    cobweb:['IIASA · Price expectations, cobwebs and stability','https://pure.iiasa.ac.at/id/file/9682#page=5'],
    adaptive:['University of Oregon · Learning in the cobweb model','https://pages.uoregon.edu/gevans/LearningMacroOxford_RedForm_4Sept2020.pdf#page=8'],
    gains:['OpenStax · Comparative advantage and specialization','https://openstax.org/books/principles-economics-2e/pages/33-key-concepts-and-summary']
  });
  const units=()=>rate('Requested',5,1,16);
  const depth=()=>field('Units per price',1,32,12);
  const offer=()=>coins('Buyer limit',10,24,16);
  const orderFields=()=>[units(),depth(),offer()];
  // Three equal-sized stacks of asking prices. A fresh book opens every eight
  // hours. Within that window all requests use the same price and priority.
  function fills(request,depth,step,limit,h){
    const periods=floor(h/8),end=h%8;
    let cost=0,units=0;
    for(let i=0;i<3;i++){
      const price=10+i*step;
      if(price>limit)break;
      const sold=t=>max(0,min(depth,request*t-i*depth));
      const count=periods*sold(8)+sold(end);
      cost+=price*count;units+=count;
    }
    return [cost,units];
  }
  const book=study('Buying from a trading post','orders book trade',
    'Can I buy the entire stack at the displayed price?',
    'An order book holds quantities at different prices. EVE documents matching the cheapest eligible sell offer first and a separate rule for the price actually paid. Beacon Bay starts a fresh market every eight hours. Each price has equal depth. Orders take eligible stock from low to high. Missed purchases expire immediately.',
    'Try five requests an hour, twelve items per price and a four-coin step. The first ten items cost 100 coins. At hour three the buyer takes two more at ten and three at fourteen. The cumulative bill becomes 162 coins.');
  book('market-depth','Market depth and slippage',[units(),depth(),coins('Price step',1,12,4)],
    'coins paid','Actual bill|All at ten|Unfilled items',
    (r,d,s)=>h=>{
      const [paid,count]=fills(r,d,s,Infinity,h);
      return [paid,10*count,h*r-count];
    },
    'A cheap listing might cover only the first few items. Larger purchases walk through increasingly expensive offers. The dashed bill prices exactly the same filled quantity at the opening quote.',
    'Find the first time buyers exhaust the ten-coin stack. Then look for the flat stretch when all three stacks run out.',
    'A fresh book replaces remaining stock every eight hours. The simulation includes no competing buyers, cancellations or fees.',
    'Quote a bulk purchase against the actual quantity at each price. Keep the requested quantity and seller inventory fixed.',
    'Check a partial fill spanning two price levels, account for missed units and reconcile the itemized cost.');
  book('limit-order','Price-limited purchase',orderFields(),
    'items','At or below limit|Any price|Coins spent',
    (r,d,limit)=>h=>{
      const [paid,count]=fills(r,d,4,limit,h);
      return [count,fills(r,d,4,Infinity,h)[1],paid];
    },
    'A maximum price protects the buyer from expensive offers. Eligible stock can run out while more costly items remain on the market. Offers cost 10, 14 and 18 coins.',
    'Move the limit from 13 to 14. Look for an extra stack of purchases before each market refresh.',
    'Only the filled part is charged. The unfilled part expires here, while a standing order could wait for cheaper stock.',
    'Apply an inclusive maximum purchase price while preserving offer quantities and arrival order.',
    'Test a price exactly at the limit and one coin above. Match spending to the offers actually filled.');
  book('execution-price','Order execution price',orderFields(),
    'coins paid','Incoming bid|Seller quotes|Items filled',
    (r,d,limit)=>h=>{
      const [paid,count]=fills(r,d,4,limit,h);
      return [count*limit,paid,count];
    },
    'Two matching systems can choose the same sellers and charge different prices. One charges the incoming buyer’s limit. The other charges each accepted quote of 10, 14 or 18 coins.',
    'Raise the buyer limit from 18 to 20. The same sellers fill the order, but only one bill changes.',
    'The incoming-bid example follows one aspect of EVE’s documented matching rules. This simplified book omits location, buy-side standing orders and bid revisions.',
    'Separate seller selection from the execution price. Replay identical eligible offers under resting-quote and incoming-bid rules.',
    'Check identical allocations and explain the bill for a purchase crossing more than one price.');
  book('listing-priority','Equal-price queue priority',[field('Your units',1,150,40),rate('New rival units',5,0,20),rate('Buyers',4,1,20)],
    'your units sold','Oldest first|Newest first|Newest unsold',
    (n,r,b)=>h=>{
      const later=min(n,max(0,b-r)*h);
      return [min(n,b*h),later,n-later];
    },
    'When every seller asks the same price, queue order decides whose stock moves. List your items first. New rival stock arrives before each hour’s buyers.',
    'With four buyers and five fresh rival items per hour, watch the newest-first route stall. The last number counts your unsold units on that route.',
    'This comparison holds price constant and never cancels an order. It does not claim that every trading post uses either tie rule.',
    'Compare oldest-first and newest-first settlement for equal-price listings. Keep the stock and buyer stream fixed.',
    'Check a persistent shortage of buyers, then remove all rivals and confirm the two queues agree.');

  const frictions=study('Trading costs and escrow','repricing escrow station',
    'Is a missing coin spent or only reserved?',
    'EVE’s 2020 broker changes document price precision, funds reserved when placing orders and the cost of modifying a listing. Beacon Bay uses whole-coin ticks, a fixed reservation and a simplified fee on the full revised quote. These toy policies separate money temporarily unavailable to a player from money removed as a fee.',
    'Enter a 30-unit order at 20 coins from a 1,000-coin wallet. The free balance falls to 400 before any sale. At hour three one unit fills. Total owned falls by 20 while the free balance stays at 400. Watch unused funds return at expiry.');
  frictions('order-escrow','Buy-order escrow',[field('Units sought',1,40,30),coins('Bid per unit',1,25,20),hours('Order expires',18,1,72)],
    'coins','Free to spend|Total owned|In escrow',
    (q,p,end)=>h=>{
      const bought=min(q,floor(min(h,end)/3)),held=h<end?p*(q-bought):0;
      return [1000-bought*p-held,1000-bought*p,held];
    },
    'Posting an order reserves the full purchase budget. One item fills every three hours through the expiry hour. A fill moves held coins to the seller. Expiry releases the unused balance.',
    'Inspect a fill before expiry. Then step from one hour before expiry to the expiry hour and reconcile all three amounts.',
    'The wallet starts with 1,000 coins, enough for every permitted order. Fees, refunds and better execution prices are excluded.',
    'Reserve the complete order budget before matching and pay each fill from that reserve. Keep the starting wallet fixed.',
    'After each fill and cancellation verify that spendable coins plus escrow equal the total still owned.');
  frictions('price-tick','Minimum price step',[coins('Opening quote',40,140,80),coins('Seller floor',1,35,20),coins('Minimum step',1,15,5)],
    'coins per item','Coarse step|One-coin step|Accepted cuts',
    (start,low,tick)=>h=>{
      const cuts=min(h,floor((start-low)/tick));
      return [start-cuts*tick,max(low,start-h),cuts];
    },
    'Sellers undercut once per hour by the smallest allowed step. A large step moves the quote faster but can leave it above the floor when one more cut would be too large.',
    'Set the opening price to 80, floor to 20 and step to seven. The last permitted quote is 24 coins.',
    'The grid is anchored to the opening quote. EVE uses significant figures, while this model holds the step constant and assumes sellers always undercut.',
    'Enforce a minimum quote increment without dropping below the seller’s floor. Keep the starting quote and revision schedule fixed.',
    'Verify every accepted change lies on the grid and the last rejected step would cross the floor.');
  frictions('relist-charge','Relisting charge',[coins('Opening quote',20,120,60),field('Units listed',1,40,10),pct('Fee on revision',5,0,20)],
    'coins charged','Whole new quote|Only the change|Current quote',
    (p,n,f)=>h=>{
      const updates=min(h,p-1);
      return [n*f/100*(updates*p-updates*(updates+1)/2),n*f/100*updates,p-updates];
    },
    'Reducing a quote by one coin can still trigger a fee on every remaining item at its new price. Charging only on the size of the change makes frequent repricing much cheaper.',
    'Inspect the first one-coin cut. Keep the fee percentage fixed and double the listing quantity.',
    'Nothing sells during the test. The seller stops at one coin. Fractional fees are retained and no extra fee is charged for the initial listing.',
    'Compare two fee bases on the same sequence of one-coin price reductions. Retain the item count.',
    'Reconcile the first revision and cumulative charges. Confirm no further fees once the price cannot fall.');
  frictions('trade-spread','Trading spread after fees',[coins('Buy at',5,100,30),coins('Resale markup',1,25,4),pct('Fee at resale',15,0,40)],
    'coins earned','After fee|Gross spread|Fee per trade',
    (p,markup,f)=>h=>{
      const charge=(p+markup)*f/100;
      return [h*(markup-charge),h*markup,charge];
    },
    'Buying low and selling high can still drain coins. The market takes its fee from the entire resale price, while only the difference between prices is available to cover it.',
    'At a cost of 30 and markup of four, try fees of 10% and 15%. Find where the green line turns negative.',
    'One item is bought and immediately resold each hour with unlimited buyers. This measures a margin, not the probability of finding a trade.',
    'Report the resale margin after a proportional fee on the full selling price. Keep the buy quote and markup fixed.',
    'Check a profitable trade, a loss and the fee percentage that exactly consumes the markup.');

  const auction=study('Clearing a sale','reserve uniform multiunit bidbook',
    'What sets the lowest acceptable payment?',
    'A reserve can block a sale or raise its price. A multi-unit auction can instead use the best rejected bid to price every winning item. A Dutch auction starts high and stops at the first accepted price. These exercises separate allocation and payment under fixed offers. The sampled bids are uniformly drawn whole numbers from one through the ceiling.',
    'Use a reserve above the bid ceiling and verify zero sales. Then lower it to zero. In the multi-unit auction use the same seed while changing the number of copies. Read the price of the first rejected offer.');
  const buyers=()=>field('Bidders',2,14,4);
  const bidCap=()=>coins('Bid ceiling',10,100,80);
  const offers=(n,cap,rng)=>Array.from({length:n},()=>1+floor(cap*rng())).sort((a,b)=>b-a);
  auction('auction-reserve','Reserve price',[coins('Reserve',0,120,60),buyers(),bidCap()],
    'coins received','With reserve|No reserve|Unsold lots',
    (reserve,n,cap,rng)=>{
      let fixed=0,plain=0,miss=0;
      return h=>{
        if(h){
          const [top,second]=offers(n,cap,rng);
          if(top>=reserve)fixed+=max(second,reserve);else miss++;
          plain+=second;
        }
        return [fixed,plain,miss];
      };
    },
    'A minimum acceptable bid can raise the payment on a successful sale. It can also leave the item unsold. The winner pays the larger of the reserve and the second bid.',
    'Keep the bidder count, ceiling and seed unchanged. Raise the reserve above the ceiling to see all lots go unsold.',
    'The same bids are offered every time a seed is replayed. Bidders cannot withdraw because of a higher reserve. One sample cannot establish reliable seller revenue.',
    'Compare a second-price auction with and without a reserve using identical offers and one fresh lot per hour.',
    'Include a highest bid exactly at the reserve and a lot that cannot sell. Verify payment never exceeds the winning bid.',
    {sampled:true});
  auction('uniform-auction','Uniform-price auction',[field('Copies offered',1,6,3),field('Bidders',7,18,8),bidCap()],
    'coins received','Single price|Pay as bid|Clearing price',
    (k,n,cap,rng)=>{
      let uniform=0,individual=0,price=0;
      return h=>{
        if(h){
          const list=offers(n,cap,rng);
          price=list[k];uniform+=k*price;
          for(let i=0;i<k;i++)individual+=list[i];
        }
        return [uniform,individual,price];
      };
    },
    'The top offers each receive one copy. With a single clearing price, every winner pays the best rejected offer. Charging each winner their own bid can raise a different total for the same items.',
    'Set copies to one to recover a second-price payment. Then increase copies without changing the bid stream.',
    'Each bidder wants one unit. The order of equal bids decides ties without changing either payment total. Strategic bidding is absent.',
    'Settle the same winning set with a uniform highest-rejected price and with individual winning bids.',
    'Verify that all winners pay at most their bids, the copy count is conserved and a single copy gives a second-price sale.',
    {sampled:true});
  auction('descending-auction','Dutch auction clock',[coins('Opening price',60,160,100),coins('First acceptance',10,60,55),coins('Hourly cut',1,24,10)],
    'coins per item','Clock price|Buyer threshold|Sales so far',
    (p,trigger,step)=>h=>{
      const duration=1+ceil((p-trigger)/step);
      const current=h?(h-1)%duration:0;
      return [max(0,p-current*step),trigger,floor(h/duration)];
    },
    'A descending sale opens high. Each hour a buyer accepts the first price at or below their threshold. A large price cut can skip past the intended amount.',
    'Try a threshold of 55 and cuts of ten from 100. The sale clears at 50. The following hour opens a new lot.',
    'The buyer’s decision is fixed and only one lot is active. The clock stops at zero. Waiting for a lower price has no strategic cost in this model.',
    'Lower the auction clock in discrete steps and close the sale on the first acceptable price. Preserve the threshold and opening quote.',
    'Check exact matches, skipped prices and the first tick of the following lot.');

  const stall=study('Vendor price controls','surplus market',
    'Who benefits when an item has a controlled price?',
    'Buyers line up from the highest willingness to pay down by one coin each. Sellers start at the lowest cost and rise by one coin each. The two endpoints are even, so the midpoint gives a whole clearing price. At each hour a new crowd arrives. The first sellers and highest-valuing buyers trade first unless the lesson explicitly reverses that order.',
    'With values from 80 down and costs from 16 up, 33 pairs can trade at 48. A cap of 40 leaves 25 willing sellers and 41 buyers. A floor of 56 reverses the imbalance. Compare the 25 sales with the 16 unserved offers.');
  const stallFields=(name,p)=>[coins(name,16,90,p),field('Highest value',40,100,80,' coins',2),field('Lowest cost',4,36,16,' coins',2)];
  const willing=(v,c,p)=>{
    const buy=max(0,v-p+1),sell=max(0,p-c+1);
    return {buy,sell,sales:min(buy,sell),full:(v-c)/2+1};
  };
  stall('vendor-ceiling','Price ceiling',stallFields('Maximum price',40),
    'items','With ceiling|Clearing price|Unserved buyers',
    (cap,v,c)=>h=>{
      const {sales,full,buy}=willing(v,c,min(cap,(v+c)/2));
      return [h*sales,h*full,h*(buy-sales)];
    },
    'A price ceiling helps a successful buyer pay less. If it binds below the clearing price, more players want to buy while fewer producers are willing to sell.',
    'Raise the cap to 48 and higher. Watch the shortage disappear, then check why raising it again leaves sales unchanged.',
    'Unsatisfied buyers leave each hour. No ration coupons, search time or secondary market are included.',
    'Cap the vendor price while preserving willingness to pay and production costs. Clear only mutually acceptable offers.',
    'Verify the unchanged outcome above the clearing price and count unserved buyers separately from missed trades.');
  stall('vendor-floor','Price floor',stallFields('Minimum price',56),
    'items','With floor|Clearing price|Unsold offers',
    (low,v,c)=>h=>{
      const {sales,full,sell}=willing(v,c,max(low,(v+c)/2));
      return [h*sales,h*full,h*(sell-sales)];
    },
    'A minimum price can attract more sellers than there are buyers. Some sellers cannot sell, even when the remaining transactions are more lucrative.',
    'Lower the floor from 56 to 48 and follow the change in unsold offers. Try raising it above every buyer’s value.',
    'Surplus offers expire instead of becoming warehouse stock. The game never buys the leftovers.',
    'Apply a minimum acceptable sale price to a fixed crowd. Keep the buyer values and seller costs unchanged.',
    'Check the clearing-price boundary and a floor above all buyer values. Audit unsold offers each hour.');
  stall('vendor-surplus','Buyer and seller surplus',stallFields('Posted price',40),
    'coins of surplus','Buyer surplus|Seller surplus|Trades per hour',
    (p,v,c)=>h=>{
      const n=willing(v,c,p).sales,steps=n*(n-1)/2;
      return [h*(n*(v-p)-steps),h*(n*(p-c)-steps),n];
    },
    'A buyer gains the difference between their private value and the price. A seller gains price minus cost. Adding those two differences removes the transfer between them.',
    'Compare prices of 40 and 56. Both support 25 trades, but the larger share of gains changes sides.',
    'The game is assigning fictional values to participants. Their surplus does not directly measure enjoyment or fairness.',
    'Separate buyer gains, seller gains and coins transferred by each completed trade. Keep the offers fixed.',
    'For every matched pair verify that both gains sum to buyer value minus seller cost.');
  stall('ration-order','Shortage allocation',stallFields('Posted price',32),
    'coins of surplus','Highest values|Lowest eligible|Lost gains',
    (p,v,c)=>h=>{
      const {buy,sales:n}=willing(v,c,p);
      const high=n*(v-c)-n*(n-1),lost=n*(buy-n);
      return [h*high,h*(high-lost),h*lost];
    },
    'When stock runs out, two queues can sell the same quantity at the same price and deliver different gains. The difference depends on which willing buyers get served.',
    'Compare the same capped price with the ceiling study. Move back to the clearing price to eliminate the queue difference.',
    'The two queues represent extreme orderings. Sellers still serve at lowest cost first. The model has values visible to the designer.',
    'Compare highest-value-first and lowest-eligible-value-first service under identical shortages. Preserve price, seller order and units sold.',
    'Confirm that the allocation gap vanishes when every willing buyer is served.');
  const feedback=study('Market response','elasticity cobweb adaptive',
    'Why might today’s high price lead to tomorrow’s glut?',
    'OpenStax distinguishes demand responses that amplify or offset price changes in revenue. Cobweb models add production delay. Our market uses demand of 80 minus price. Sellers plan units as a fraction of an earlier quote. A shipment then clears at 80 minus delivered units with a zero floor. At a constant plan, equilibrium price is 80 divided by one plus the supply fraction.',
    'For a one-hour lag and a supply fraction of 100%, begin at 20. The next price is 60, then 20, while the equilibrium is 40. Updating the forecast by half the observed error brings the following price to 40.');
  feedback('demand-elasticity','Price elasticity and receipts',[coins('New price',5,45,25),rate('Buyers at 20',40,10,100),field('Lost per extra coin',1,5,3)],
    'coins received','New quote|20-coin quote|New sales per h',
    (p,n,s)=>h=>{
      const units=max(0,n-s*(p-20));
      return [h*p*units,h*20*n,units];
    },
    'A higher price can lower total receipts. Compare the percentage change in quantity with the percentage change in price. A sufficiently large fall in sales outweighs the extra coins per sale.',
    'At 40 buyers change the price from 20 to 25. Losing one buyer per coin raises revenue. Losing three per coin lowers it.',
    'The assumed demand schedule is linear with no supply limit. Lost buyers per coin is a slope, while elasticity compares percentage changes.',
    'Vary a vendor quote on a fixed demand schedule and compare sales and total receipts with the opening price.',
    'Check both weak and strong demand responses. Calculate percentage changes using the same midpoint convention for price and quantity.');
  const seedPrice=()=>coins('Starting quote',5,75,20),slope=()=>pct('Supply response',100,20,160);
  feedback('cobweb','Delayed supply response',[seedPrice(),slope(),hours('Production lag',2,1,12)],
    'coins per item','Clearing price|Equilibrium|Units offered',
    (p,s,lag)=>{
      const history=Array(lag).fill(p),target=8000/(100+s);
      return h=>{
        if(!h)return [p,target,80-p];
        const quantity=history.shift()*s/100,quote=max(0,80-quantity);history.push(quote);
        return [quote,target,quantity];
      };
    },
    'When producers plan from an earlier high price, many goods arrive together. The resulting low price can then suppress the following shipment. A lag lengthens each swing.',
    'Select 24 hours. Compare response values 80%, 100% and 120%. Watch for shrinking, sustained and expanding swings.',
    'The opening quote supplies the missing price history. Goods cannot be stored and supply beyond 80 is discarded at zero price.',
    'Compute supply from a delayed market quote and clear the arriving quantity against one demand schedule.',
    'Verify the constant-price solution and check damping, sustained cycles and the zero-price floor.');
  feedback('adaptive-forecast','Smoothed production forecast',[seedPrice(),slope(),pct('New price weight',50,1,100)],
    'coins per item','Smoothed plan|Last price only|Next forecast',
    (initial,s,w)=>{
      let forecast=initial,last=initial;
      return h=>{
        if(!h)return [initial,initial,initial];
        const quote=max(0,80-s*forecast/100);last=max(0,80-s*last/100);
        forecast+=(quote-forecast)*w/100;
        return [quote,last,forecast];
      };
    },
    'Ordering from only the latest quote can amplify swings. A smoothed forecast moves partway from the old plan to the new observation before ordering again.',
    'At 100% supply response, try a 50% weight and then 100%. The full-weight route should match the dashed line.',
    'There is a single one-hour production delay. Slow adaptation may lag behind a lasting change in demand, which this market never receives.',
    'Blend the previous forecast with the latest clearing price before ordering. Retain the same production delay and demand schedule.',
    'Check full weight against the last-price rule, then inspect overshoot under partial adjustment.');

  const exchange=study('Trading between ports','gains station',
    'When is it worth specializing or sailing to another island?',
    'Comparative advantage compares what each workshop gives up to produce one more unit. A mutually attractive exchange rate lies between the two opportunity costs before fees. Station trading in EVE adds a separate question, whether a higher quote elsewhere covers hauling and the activity forgone during travel.',
    'Try a boatyard making 10 fish or 8 nets per worker-hour. Its partner can make 4 fish or 6 nets. One fish costs them 0.8 and 1.5 nets respectively. Trading ten fish for ten nets creates two net-equivalents of gain at the first port and five at the second, before freight.');
  exchange('comparative-advantage','Comparative advantage',[rate('Home fish output',8,4,20),rate('Home net output',16,4,20),field('Fish required',2,32,20)],
    'nets','Lowest cost|Home fishes|Nets gained',
    (f,n,target)=>h=>{
      const available=8*n+8*6,home=n/f,partner=6/4;
      const best=available-target*min(home,partner),local=available-target*home;
      return [h*best,h*local,h*(best-local)];
    },
    'Assign fishing to the crew that sacrifices fewer nets per fish. Each hour both crews have eight worker-hours. The visiting crew can make four fish or six nets per worker-hour.',
    'Give the home port eight fish or 16 nets per worker-hour. Despite being faster at both, it gives up more nets per fish. Watch the green route pull ahead.',
    'Work can be split fractionally, either crew can meet the whole fish target and all remaining labor makes nets. There are no transport costs.',
    'Meet a shared fish target at the lowest opportunity cost. Keep labor hours and both crews’ production rates unchanged.',
    'Compare remaining nets with a policy that always fishes at home. Check where equal cost makes the allocation irrelevant.');
  exchange('terms-of-trade','Mutual gains from barter',[field('Fish per trip',1,30,10),field('Nets received',1,40,10),field('Freight in nets',0,10,1)],
    'net equivalents','Exporter gain|Importer gain|Combined gain',
    (fish,nets,fee)=>h=>{
      const seller=nets-fee-.8*fish,buyer=1.5*fish-nets;
      return [h*seller,h*buyer,h*(seller+buyer)];
    },
    'An exchange price divides the gains from specialization. Home gives up 0.8 nets per fish, the other port would give up 1.5, and home also pays freight.',
    'Keep fish and freight fixed. Raise the number of nets in the deal until the importer loses. Combined gain stays fixed.',
    'One trade happens each hour even when one side loses. This is a feasibility test. Actual players can refuse an offer.',
    'Evaluate a barter deal using both ports’ opportunity costs and explicit freight. Keep the physical shipment fixed while varying payment.',
    'Find when both sides gain, then verify the combined surplus is independent of the transfer price.');
  exchange('regional-haul','Profit per round trip',[field('Items per boat',2,48,20),coins('Premium per item',1,18,5),hours('Round trip',6)],
    'extra coins','Distant sale|Local work|Trips finished',
    (n,p,d)=>h=>{
      const trips=floor(h/d);
      return [trips*(n*p-20),h*10,trips];
    },
    'A distant port pays extra per item, but each trip costs 20 coins and keeps the crew away from ten coins of local work per hour. Profit arrives only after the boat returns.',
    'Compare both lines at complete trips. Lengthen the crossing until the premium fails to cover the foregone wages.',
    'The cargo’s home value cancels from both options. The vessel never loses a shipment and distant demand is unlimited.',
    'Compare a regional price premium after freight with local earnings during the same round trip.',
    'Check the last incomplete trip and identify the first premium that covers freight and forgone wages.');

  pairs(
    ['market-depth','limit-order','Pay more or leave units unfilled?','Keep requested units and depth fixed. Use a four-coin step. Compare the cost of clearing expensive stock with the units left behind by a limit.'],
    ['limit-order','execution-price','Which sellers and what payment?','Set the same limit and inventory. Compare the unit count with the bill from those fills.'],
    ['price-tick','relist-charge','Minimum cut or cost of a cut?','Compare the rate of quote changes with the coins removed by a revision. The two quantities have different units.'],
    ['auction-reserve','uniform-auction','One lot or a clearing price?','Use eight bidders, one copy, zero reserve and the same ceiling and seed. The two single-item second-price totals agree.'],
    ['vendor-ceiling','vendor-floor','Shortage or surplus?','Use a ceiling of 40 and a floor of 56. Compare both unsatisfied groups with the number of trades lost.'],
    ['vendor-surplus','ration-order','Does the queue change the gains?','Match the posted price. Compare buyer plus seller gains with the two allocation extremes.'],
    ['cobweb','adaptive-forecast','Should a workshop trust yesterday’s quote?','Use a one-hour lag and start at 20 with 100% supply response. Compare the swing with a half-weight forecast.'],
    ['comparative-advantage','terms-of-trade','Production or exchange terms?','Set home output at ten fish or eight nets. Compare the production saving with both ports’ gains on the actual barter.']
  );
})();
