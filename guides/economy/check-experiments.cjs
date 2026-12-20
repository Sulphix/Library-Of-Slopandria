// Independent audits for the hourly lessons. These deliberately count sample
// paths or balance ledgers rather than comparing against captured chart data.
const assert=require('node:assert/strict')
module.exports=function audit(g,at){
  const sim=(id,h,settings)=>{
    const item=g.items.find(s=>s.id===id)
    return g.simulate(item,settings||item.fields.map(f=>f[3]),h)
  }
  function near(actual,expected,label){
    assert(Math.abs(actual-expected)<1e-8,label+' expected '+expected+', received '+actual)
  }
  function check(id,h,expected,settings){
    const row=at(id,h,settings)
    expected.forEach((v,i)=>near(row[i],v,id+' h'+h+' value '+i))
  }
  const {min,max,floor,sqrt}=Math
  // Exhaust small uniform albums, including the initially owned stickers.
  for(let n=0;n<=6;n++)for(const owned of [0,1,3]){
    let full=0,distinct=0,duplicate=0,original=0
    const total=4**n
    for(let draw=0;draw<total;draw++){
      const album=new Set(Array.from({length:owned},(_,i)=>i))
      let match=false
      for(let j=0;j<n;j++){
        const card=(draw>>(2*j))&3
        if(card<owned)match=true
        album.add(card)
      }
      distinct+=album.size
      full+=Number(album.size===4)
      duplicate+=Number(album.size<n+owned)
      original+=Number(match)
    }
    const avg=distinct/total,v=[4,1,owned]
    check('album-fill',n,[avg,min(4,n+owned),n+owned-avg],v)
    check('album-complete',n,[100*full/total,25*avg,4-avg],v)
    check('first-duplicate',n,[100*duplicate/total,100*original/total,n],v)
    if(!owned)check('rare-piece',n,[100*full/total], [3,25,1])
  }
  // Deal from all 84 orderings of three marked positions in nine cards.
  for(let n=0;n<=9;n++){
    const counts=[]
    for(let mask=0;mask<512;mask++){
      const cards=mask.toString(2).padStart(9,'0')
      if(cards.split('1').length===4)counts.push(cards.slice(0,n).split('1').length-1)
    }
    const pc=goal=>100*counts.filter(x=>x>=goal).length/counts.length
    const sd=sqrt(counts.reduce((sum,x)=>sum+(x-n/3)**2,0)/counts.length)
    check('deck-first',n,[pc(1),100*(1-(2/3)**n),9-n],[3,6,1])
    check('deck-quota',n,[pc(3)],[3,6,1])
    check('deck-spread',n,[sd,sqrt(2*n/9),n/3],[3,6,1])
  }
  check('nested-drop',1,[4,20,4],[20,20,1])
  check('joint-drop',1,[20,4,20],[20,20,1])
  check('either-drop',1,[20,36,80],[20,20,1])
  check('mixed-odds',1,[10,10,10])
  check('survivor-odds',1,[(49*2+41*18)/90,10,100*49/90])
  // Replay every fair-coin sequence. Stop ranking at three, but keep
  // collecting rewards. An override consumes the scheduled draw.
  for(let n=1;n<=10;n++){
    let streak=0,end=0,forced=0,paid=0,calendar=0
    const wins=[0,0,0,0],loss=[0,0,0,0],total=2**n
    for(let draw=0;draw<total;draw++){
      const path=draw.toString(2).padStart(n,'0'),rank=[0,0,0,0]
      streak+=Number(path.includes('111'))
      end+=Number(path.endsWith('111'))
      let since=0
      for(const [j,outcome] of [...path].entries()){
        const hit=outcome==='1',deadline=++since===3
        forced+=Number(deadline)
        if(hit||deadline){paid++;since=0}
        calendar+=Number(hit||(j+1)%3===0)
        for(let i=0;i<4;i++){
          const r=rank[i]
          if(r===3)continue
          if(hit)rank[i]++
          else{
            const drop=[0,min(r,1),r,r%2][i]
            rank[i]-=drop;loss[i]+=drop
          }
        }
      }
      rank.forEach((r,i)=>wins[i]+=Number(r===3))
    }
    for(const id of ['miss-streak','win-streak'])check(id,n,[100*streak/total,100*end/total,n],[50,3,1])
    check('pity-reset',n,[paid/total,n/2,forced/total],[50,3,1])
    check('calendar-guarantee',n,[paid/total,calendar/total,floor(n/3)-forced/total],[50,3,1])
    const [keep,down,reset,protectedRank]=wins.map(x=>100*x/total)
    check('downgrade',n,[down,keep,loss[1]/total],[3,50,1])
    check('breakage',n,[reset,down,loss[2]/total],[3,50,1])
    check('safe-ranks',n,[protectedRank,down,loss[3]/total],[3,50,2])
    if(!(n%2))check('upgrade-shield',n/2,[keep,down,n],[3,50,1])
  }
  for(const [id,v,latest] of [['rank-deadline',[3,50,4],12],['failure-stack',[3,50,25],9]]){
    assert(at(id,latest-1,v)[0]<100);assert.equal(at(id,latest,v)[0],100)
  }

  // Check boundaries just after recharge, reset and first eligibility.
  check('rested-xp',24,[1140,600,0])
  check('training-queue',24,[3,6,12])
  check('training-queue',24,[6,6,0],[5,2,4])
  check('offline-limit',24,[160,240,80])
  check('reset-window',29,[2,1,19])
  check('missed-day',96,[1,0,0])
  check('energy-cap',24,[12,18,22])
  check('sustained-cost',24,[6,18,0])
  check('prerequisite-gate',7,[0,1,10])
  check('prerequisite-gate',17,[1,1,0])
  check('shared-prerequisite',24,[18,24,6])
  check('talent-row',12,[0,3,7])
  check('skill-focus',14,[2,1,2])
  check('shared-progress',12,[240,80,160])
  check('progress-migration',80,[1800,2000,10])
  check('first-clear',6,[30,90,2])
  check('bonus-stacking',1,[14,14.4,.4])
  check('stacking-penalty',1,[14,15,10])
  check('speed-yield',1,[10,10,0],[10,25,20])
  check('milestone-multiplier',28,[148,145,13])
  check('bulk-quote',1,[66.2,60,6.2/3],[20,10,3])
  check('lifetime-prestige',80,[4,8,60])
  check('record-prestige',80,[2,4,4])
  // Execute individual ticks and purchases instead of using closed forms.
  let fleet=1,builders=0,coins=0,reference=0
  for(let h=1;h<=32;h++){
    coins+=fleet;reference+=h
    fleet+=builders;builders++
    check('builder-tier',h,[coins,reference,builders],[1,1,1])
    check('generator-tier',h,[reference,h,h+1],[1,1,1])
  }
  for(const growth of [0,1,10,30]){
    const settings=[40,growth,100]
    const offers=sim('buy-max',500,settings),invoices=sim('price-rounding',500,settings)
    let cash=0,cost=40,num=0,rounded=0
    for(let h=1;h<=500;h++){
      cash+=100
      while(cash+1e-9>=cost){
        cash-=cost;rounded+=Math.ceil(cost-1e-9);num++;cost*=1+growth/100
      }
      assert.equal(offers[h][0],num)
      near(offers[h][2],cash,'cash')
      assert.deepEqual(invoices[h],[rounded,Math.ceil(h*100-cash-1e-9),num])
    }
  }

  // Buy units one at a time from the actual stack. Check eight-hour resets.
  for(const [request,depth,limit] of [[5,12,16],[1,1,24],[9,9,10],[16,8,18]]){
    const unrestricted=sim('market-depth',32,[request,depth,4])
    const limited=sim('limit-order',32,[request,depth,limit])
    const charged=sim('execution-price',32,[request,depth,limit])
    let stock,all=0,allCost=0,taken=0,bill=0
    for(let h=1;h<=32;h++){
      if(h%8===1)stock=[10,14,18].flatMap(price=>Array(depth).fill(price))
      for(const price of stock.splice(0,request)){
        all++;allCost+=price
        if(price<=limit){taken++;bill+=price}
      }
      assert.deepEqual(unrestricted[h],[allCost,10*all,h*request-all])
      assert.deepEqual(limited[h],[taken,all,bill])
      assert.deepEqual(charged[h],[limit*taken,bill,taken])
    }
  }
  check('listing-priority',10,[40,0,40])
  check('order-escrow',17,[400,900,500])
  check('order-escrow',18,[880,880,0])
  check('price-tick',8,[24,72,8],[80,20,7])
  check('relist-charge',2,[58.5,1,58])
  check('trade-spread',1,[-1.1,4,5.1])
  const plain=sim('auction-reserve',100,[0,8,80]),blocked=sim('auction-reserve',100,[81,8,80])
  const single=sim('uniform-auction',100,[1,8,80])
  for(let h=1;h<=100;h++){
    const [paid,bid,unit]=single[h]
    assert.deepEqual(plain[h],[paid,paid,0])
    assert.deepEqual(blocked[h],[0,paid,h])
    assert(paid<=bid&&paid-single[h-1][0]===unit)
  }
  check('descending-auction',6,[50,55,1])
  check('vendor-ceiling',1,[25,33,16])
  check('vendor-floor',1,[25,33,16])
  // Enumerate the eligible buyers and sellers in order of willingness.
  for(let price=16;price<=90;price++){
    const buyers=[],sellers=[]
    for(let b=80;b>=price;b--)buyers.push(b)
    for(let c=16;c<=price;c++)sellers.push(c)
    const n=min(buyers.length,sellers.length)
    let demand=0,supply=0,alternative=0
    for(let i=0;i<n;i++){
      demand+=buyers[i]-price
      supply+=price-sellers[i]
      alternative+=buyers[buyers.length-i-1]-sellers[i]
    }
    check('vendor-surplus',1,[demand,supply,n],[price,80,16])
    check('ration-order',1,[demand+supply,alternative,demand+supply-alternative],[price,80,16])
  }
  check('demand-elasticity',1,[625,800,25])
  check('cobweb',1,[60,40,20],[20,100,1])
  check('cobweb',2,[20,40,60],[20,100,1])
  check('adaptive-forecast',2,[40,20,40])
  check('comparative-advantage',1,[146,136,10])
  check('terms-of-trade',1,[1,5,6])
  check('regional-haul',6,[80,60,1])

  // Trace work in process and conservation of material.
  check('pipeline',8,[2,2,6])
  check('pipeline',10,[4,2,6])
  for(const [h,row] of sim('kanban',64,[8,4,2]).entries()){
    assert.equal(row[0],row[1])
    assert.equal(row[0]+row[2],2*h)
  }
  check('little-law',100,[17.76,18,12])
  check('shortest-first',8,[8,1,8])
  check('shortest-first',16,[9,9,0])
  check('priority-aging',14,[8,0,34])
  check('work-slicing',9,[5,2,0])
  check('work-slicing',40,[5,5,5])
  check('setup-batch',9,[6,2,15])
  check('lane-balance',1,[11,8,3])
  check('splitter-priority',1,[1,4,8])
  check('byproduct-block',2,[10,12,8])
  check('slot-fragmentation',31,[31,31,19])
  for(const [made,capacity,packed] of sim('buffer-block',100)){
    assert(made<=capacity&&made>=packed&&made-packed<=16)
  }
  for(const [all,base,extra] of sim('byproduct-conversion',100)){
    assert.equal(all,base+extra)
    assert(base-2*extra>=0&&base-2*extra<=8)
  }
  check('charge-limit',12,[54,72,0])
  check('discharge-limit',12,[54,72,18])
  const energy=sim('generator-hysteresis',100)
  assert(energy[100][0]<energy[100][1])
  assert(energy.every(([, ,tank])=>tank>=0&&tank<=100))
  check('quality-chain',2,[6.25,43.75,2],[25,2,0])
  check('quality-chain',2,[10,43.75,2])
  check('quality-chain',1,[.025,25,1],[25,4,10])
  check('quality-chain',2,[43.75,43.75,2],[25,8,100])
  for(const [h,[kept,once,lost]] of sim('quality-recycle',30).entries()){
    near(kept+lost+100*.3**h,100,'quality accounting')
    near(once,h?25:0,'single pass')
  }
  check('quality-inputs',1,[.625,2.5,3.75])
  let pending=0
  for(const [order,demand,left] of sim('order-batching',100)){
    pending+=demand-order
    assert.equal(pending,left)
  }
  check('bullwhip',12,[35,15,20])
  check('order-size',1,[20,20,20],[5,40,20])

  // Follow physical loot expiry and the point ledger independently.
  check('award-rotation',4,[100,100*(1-.75**4),1])
  check('need-priority',4,[8,2,4])
  for(const window of [0,2,4,12]){
    let earned=0,expired=0
    const drops=[]
    for(const [h,row] of sim('loot-transfer',45,[window,5,2]).entries()){
      if(h)drops.push(h,h)
      while(drops.length&&h-drops[0]>window){drops.shift();expired++}
      if(h%5===0){earned+=drops.length;drops.length=0}
      assert.deepEqual(row,[earned,10*floor(h/5),expired])
      assert.equal(earned+expired+drops.length,2*h)
    }
  }
  for(const v of [[4,5,8],[7,1,13],[15,3,47]]){
    const removed=sim('raid-points',150,v),rebated=sim('zero-sum-points',150,v)
    for(const [h,[purse,minted,items]] of removed.entries()){
      assert.equal(purse+items*v[2],minted)
      near(rebated[h][0],minted,'point refunds')
      near(rebated[h][1],purse,'point payment')
    }
  }
  check('bind-on-use',8,[12,24,12])
  check('tool-durability',33,[96,99,12])
  check('hull-recovery',8,[64,120,56])
  check('exchange-dust',4,[3,0,0])
  check('conversion-cycle',5,[50,40,2])
  check('conversion-cycle',100,[10,40,-10],[12,1,2])
  check('season-overflow',24,[200,288,44])
  check('dormant-balance',80,[0,2000,20])
  check('currency-turnover',4,[.6,1,120])
  check('starter-grant',4,[2040/21,100,2040])
  check('shared-budget',6,[50+80/9,60,9])
  check('basket-prices',24,[120,150,200])
  check('real-wage',24,[.16,.24,6.25])
  check('wallet-median',1,[210/11,10,11000/210])
  const low=sim('wallet-percentile',100,[10,30,20]),high=sim('wallet-percentile',100,[10,30,500])
  for(let h=0;h<=100;h++){
    assert.deepEqual(low[h].slice(0,2),high[h].slice(0,2))
    assert(low[h][0]<=low[h][1]&&low[h][2]>=high[h][2])
  }
  // Compute Gini directly from all 100 ordered pairs of ten wallets.
  for(const k of [1,2,7,9])for(const amount of [0,17,50,100]){
    function gini(p){
      const cash=Array.from({length:10},(_,i)=>200+400*((i<k?1-p:0)+k*p/10))
      const total=cash.reduce((sum,n)=>sum+n,0)
      let diffs=0
      for(const a of cash)for(const b of cash)diffs+=Math.abs(a-b)
      return 100*diffs/(20*total)
    }
    check('wallet-gini',10,[gini(amount/100),gini(0),200+40*k],[k,40,amount])
  }

  check('personal-nodes',8,[18,6,42])
  check('cluster-cap',24,[12,20,8])
  check('yield-floor',5,[99,100,19])
  for(const [start,extra] of [[0,0],[50,7.5],[100,10],[150,7.5],[200,0]]){
    check('density-growth',0,[start,start,extra],[start,20,2])
    check('density-growth',2,[start+extra],[start,20,2])
  }
  check('harvest-collapse',100,[100,100,1000],[100,20,10])
  check('harvest-collapse',100,[0],[100,20,11])
  check('proportional-harvest',1,[142.5,142.5,15])
  const reserve=sim('harvest-reserve',100)
  assert.equal(g.landmarks(reserve).first,11)
  assert(reserve[20][0]<reserve[20][1]&&reserve[30][0]>reserve[30][1])
  assert(reserve.every(([, ,stock])=>stock>=90-1e-8))

  // Enumerate whole cargo loads and craft plans, then compare the fractional
  // upper bounds and re-optimize after each additional resource.
  for(let cap=4;cap<=16;cap++)for(const size of [3,6,10])for(const price of [4,13,30]){
    let best=0
    for(let crates=0;crates<=2;crates++)for(let chest=0;chest<=1;chest++){
      if(5*crates+size*chest<=cap)best=max(best,crates*10+chest*price)
    }
    const v=[cap,size,price]
    check('cargo-knapsack',1,[best],v)
    const [upper,whole,gain]=at('divisible-cargo',1,v)
    assert(upper>=best&&whole===best&&gain>=0)
    if(cap>=size+10)assert.equal(gain,0)
  }
  check('change-making',1,[2,3,12])
  for(const value of [1,4,9,10]){
    function brute(ore,timber){
      let best=0
      for(let x=0;x<=ore;x++)for(let y=0;y<=timber;y++){
        if(3*x+y<=ore&&x+3*y<=timber)best=max(best,10*x+value*y)
      }
      return best
    }
    for(let ore=1;ore<=16;ore++)for(let timber=1;timber<=16;timber++){
      const v=[ore,timber,value],base=brute(ore,timber)
      check('recipe-mix',1,[base],v)
      const [upper,whole]=at('fractional-bound',1,v)
      assert(whole===base&&upper>=whole-1e-9)
      check('marginal-input',1,[brute(ore+1,timber)-base,brute(ore,timber+1)-base,base],v)
    }
  }
  check('crew-assignment',1,[21,14,7])
  for(let north=1;north<=20;north++)for(let demand=1;demand<=20;demand++)for(const rate of [1,4,14]){
    let best=Infinity
    for(let a=0;a<=north;a++){
      const b=north-a,c=demand-a,d=20-north-c
      if(c>=0&&d>=0)best=min(best,a+3*b+2*c+d*rate)
    }
    check('cargo-routing',1,[best],[north,demand,rate])
  }
  // Exhaustively schedule from the beginning of a shift. Include idle time.
  for(const period of [1,3,6,16])for(let h=1;h<=16;h++){
    function plan(t){
      if(t>=h)return 0
      let payout=plan(t+1)
      if(t%2===0&&t+2<=h)payout=max(payout,10+plan(t+2))
      if(t%period===0&&t+5<=h)payout=max(payout,35+plan(t+5))
      return payout
    }
    check('contract-schedule',h,[plan(0),10*floor(h/2)],[10,35,period])
  }
  assert.equal(g.difference([2,5]),-3)
  assert.deepEqual(g.landmarks([[.1+.2,.3],[7,7]]),{first:-1,widest:-1})
  assert.deepEqual(g.landmarks([[0,1],[9,0],[0,9]]),{first:0,widest:1})
  assert.deepEqual(g.landmarks(sim('album-complete',24,[4,1,0])),{first:1,widest:4})
}
