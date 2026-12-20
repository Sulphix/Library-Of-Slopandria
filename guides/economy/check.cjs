// Run node guides/economy/check.cjs. Exercise the same hourly calculations used by the chart.
const assert=require('node:assert/strict')
global.window={}
for(const file of require('../studio-files.cjs')('economy'))require('../'+file+'.js')
const {items,simulate,studies,sources}=window.guide
let runs=0
for(const item of items){
  const notes=studies.filter(row=>row[0].split(' ').includes(item.id))
  assert.equal(notes.length,1,item.id)
  for(const key of (item.refs+' '+notes[0][2]).split(' '))assert(sources[key],item.id+' '+key)
  assert.equal(item.metrics.length,3)
  for(let k=0;k<27;k++){
    const values=item.fields.map((f,i)=>f[1+Math.floor(k/3**i)%3])
    const rows=simulate(item,values,500)
    assert.equal(rows.length,501)
    assert(rows.every(row=>row.length===3&&row.every(Number.isFinite)),item.id)
    if(item.unit==='players (%)')assert(rows.every(([a,b])=>a>=0&&a<=100&&b>=0&&b<=100),item.id)
    if(item.id==='fee')assert(rows.every(([a,b,c])=>Math.abs(a+c-b)<1e-8))
    if(item.id==='queue')assert(rows.every(([a,b,c])=>a+c===b&&c>=0))
    if(item.id==='duplicates')assert(rows.every(([a,b])=>a<=values[0]&&b<=a))
    if(item.id==='wallet')assert(rows.every(([a,b,c])=>a+c===b))
    runs++
  }
  const v=item.fields.map(f=>f[3])
  assert.deepEqual(simulate(item,v,24),simulate(item,v,500).slice(0,25),item.id+' prefix')
  item.fields.forEach((f,i)=>{
    const endpoint=k=>simulate(item,v.map((n,j)=>i===j?f[k]:n),100)
    assert.notDeepEqual(endpoint(1),endpoint(2),item.id+' '+f[0])
  })
}
function at(id,h,override){
  const s=items.find(row=>row.id===id)
  return simulate(s,override||s.fields.map(f=>f[3]),h).at(-1)
}
assert.deepEqual(at('xp-curve',100),[46,100,105])
assert.equal(at('exponential',100)[0],28)
assert.deepEqual(at('milestones',24),[10,12,3])
assert.equal(at('boost',36)[2],0)
assert.equal(at('catchup',59)[2],50)
assert.equal(at('sink',24)[0],396)
assert.equal(at('repair',12,[28,12,350])[2],1)
assert.equal(at('wallet',48)[2],244)
assert.equal(at('quota',48)[0],480)
assert.equal(at('purchase',56)[0],1868)
assert.equal(at('payback',60)[2],0)
assert.deepEqual(at('weights',100),[3,6,3])
assert.deepEqual(at('weights',100,[6,194,2]),[3,6,3])
assert.equal(at('independent',100,[100,100,2])[2],200)
assert(at('dry-spell',37)[0]<90&&at('dry-spell',38)[0]>=90)
assert(at('pity',19)[0]<100&&at('pity',20)[0]===100)
assert.equal(at('ramp',10)[2],6)
assert.equal(at('duplicates',40,[80,2,100])[0],80)
assert.deepEqual(at('salvage',8,[100,4,30]),[1,0,2])
assert.deepEqual(at('party',100),[6,1.5,18])
assert.deepEqual(at('crafting',24),[48,72,96])
assert.deepEqual(at('capacity',24),[48,72,24])
assert.equal(at('batch',4)[0],12)
assert.equal(at('yield',4)[0],15)
assert.deepEqual(at('recycle',100),[37,12,9])
assert.deepEqual(at('queue',24,[7,14,2]),[161,168,7])
assert.deepEqual(at('freight',24,[12,12,6]),[216,288,0])
assert.equal(at('depletion',46)[2],0)
assert.equal(at('renewal',118)[0],1770)
assert.equal(at('renewal',119)[0],1780)
assert.equal(at('storage',24)[2],120)
assert.equal(at('spoilage',24)[2],180)
assert.equal(at('restock',24)[2],0)
assert.equal(at('cooldown',25)[0],5)
assert.equal(at('transfer',100)[0],-800)
assert.deepEqual(at('fee',100),[7200,8000,800])
assert.equal(at('listing',100,[20,0,10])[0],-200)
assert.deepEqual([20,32,40].map(price=>at('shortage',1,[price,80,30])[0]),[30,48,40])
assert.equal(at('adaptive-price',1,[20,40,200])[0],60)
assert.equal(at('generators',12)[0],341)
assert.deepEqual(at('price-growth',100,[28,300,0]),[9,9,300])
assert.equal(at('prestige',41)[0],36.4)
assert.equal(at('allocation',1)[0],112)
// The last four ordinary sales use up the shelf just before the boat docks.
assert.deepEqual(at('reorder-point',8,[16,4,0]),[16,24,0])
assert.deepEqual(at('reorder-point',12,[16,4,0]),[24,0,0])
assert.deepEqual(at('periodic-review',6,[6,4,48]),[24,24,0])
assert.equal(at('safety-stock',12,[14,4,14])[2],2)
assert.equal(at('safety-stock',12,[16,4,14])[2],0)
assert.equal(at('safety-stock',12,[0,4,14])[2],14)
// A change in the payment rule must never reroll the hidden rival offers.
for(const bid of [1,26,65,120])for(const count of [1,5,10]){
  const runs=['first-price','second-price','all-pay'].map(id=>simulate(items.find(i=>i.id===id),[bid,count,80],100))
  for(let hour=1;hour<=100;hour++){
    const [f,s,a]=runs.map(rows=>rows[hour])
    assert.equal(f[2],s[2]);assert.equal(f[2],a[2])
    assert.equal(f[0],bid*f[2]);assert.equal(a[0],bid*hour)
    assert(f[0]>=s[0]&&a[1]>=f[1]&&f[1]>=s[1])
    if(count===1)assert.equal(a[1],f[1]+s[1])
    if(bid===1)assert.equal(f[2],0)
    if(bid===120)assert.equal(f[2],hour)
  }
}
// Enumerate all equal-probability sequences independently of the recurrence.
for(let n=1;n<=10;n++)for(const target of [2,3,7]){
  let done=0,missing=0
  for(let sample=0;sample<2**n;sample++){
    const drops=sample.toString(2).split('1').length-1
    done+=Number(drops>=target)
    missing+=Math.max(0,target-drops)
  }
  const v=[50,1,target]
  assert.deepEqual(at('drop-quota',n,v),[100*done/2**n,100*(1-2**-n),n/2])
  assert.deepEqual(at('expected-deficit',n,v),[missing/2**n,Math.max(0,target-n/2),100*done/2**n])
}
assert.deepEqual(at('payout-spread',2,[50,2,10]),[20,10,4])
require('./check-experiments.cjs')(window.guide,at)
console.log(items.length+' economy models, '+runs+' runs of 500 hours, '+studies.length+' research notes, '+Object.keys(sources).length+' sources. All checks passed.')
