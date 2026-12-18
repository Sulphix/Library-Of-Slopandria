// Offline round trips through the production save and restore code.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
function run(files,expression){
  const context=vm.createContext({window:{}})
  for(const file of files)vm.runInContext(read(file+'.js'),context,{filename:file})
  return vm.runInContext(expression,context)
}
function open(name,store,hash='',search=''){
  const elements={},events={},location={hash,search}
  const create=()=>({dataset:{guide:name},classList:{add(){},contains(){return false}},append(){},after(){},setAttribute(){}})
  const document={getElementById:id=>elements[id]??=create(),createElement:create,querySelectorAll:()=>[],addEventListener(){}}
  const history={replaceState(a,b,url){location.hash=url}}
  const localStorage={getItem:key=>store.get(key),setItem:(key,v)=>store.set(key,v)}
  const window={scrollY:0,addEventListener:(event,handler)=>events[event]=handler}
  vm.runInNewContext(read('state.js'),{window,location,history,document,localStorage,URLSearchParams,clearTimeout})
  return {api:window.guideState,location,events}
}
const store=new Map()
let count=0,controls=0
for(const name of ['art-direction','architecture','ui-ux','game-ai','combat','character-design','economy','typography','interiors','narrative',...require('./studios.cjs').map(row=>row[0])]){
  const art=name==='art-direction'
  const items=art?run(['catalog','looks','paint','print'].map(file=>name+'/'+file),'styles'):
    run(require('./studio-files.cjs')(name) || ['game-development/vendor/three.min',name+'/topic',...(name==='ui-ux'?['research',...require('./ui-ux/scripts.cjs')].map(file=>name+'/'+file):[])],'window.guide.items')
  const last=items.at(-1),first=items[0],stars=new Set([last.id]),drafts=new Map([[first.id,'Edited text']])
  const {api}=open(name,store)
  const expected=items.map(item=>item.fields.map((field,i)=>{
    controls++
    return art?(i%2?95:5):(field[3]===field[1]?field[2]:field[1])
  }))
  items.forEach((item,i)=>item.values=expected[i].slice())
  const pin={item:last,values:last.values.slice()}
  api.bind(drafts,()=>({...api.styles(items,stars,pin,art),topic:last.id}))
  for(const item of items)item.values=[]
  const restored=open(name,store)
  const newStars=new Set(),newDrafts=new Map()
  const result=restored.api.restoreStyles(items,newDrafts,newStars,art)
  assert.equal(restored.location.hash,'#'+last.id)
  assert.equal(newDrafts.get(first.id),'Edited text')
  assert(newStars.has(last.id))
  for(const [i,item] of items.entries())assert.deepEqual([...item.values],[...expected[i]],name+'/'+item.id)
  assert.deepEqual([...result.pin.values],[...pin.values])
  const direct=open(name,store,'#'+first.id)
  assert.equal(direct.api.resume(items,new Map()),false)
  assert.equal(direct.location.hash,'#'+first.id)
  const check=open(name,store,'','?check')
  assert(!check.api.saved.topic)
  count+=items.length
}
for(const name of ['terrain-and-maps','game-development']){
  const game=name==='game-development'
  const files=game?['lessons','catalog','library','light','surfaces','motion','play','labs','lab-light','lab-studio','lab-environment','lab-camera','lab-motion','lab-sound','lab-budget']:
    ['topics','relief-controls','layout-controls','dungeon-controls']
  const rows=run(files.map(file=>name+'/'+file),game?
    'assemble().map(p=>[p.id,labFor(p)?.fields||[]])':
    'const reg={...reliefControls,...layoutControls,...dungeonControls};topics.map(t=>[t.id,reg[t.id]||reg[t.pair]])')
  const records={}
  for(const [id,fields] of rows){
    const values={}
    for(const [key,,min,max,step,base] of fields){
      const ticks=Math.round((max-min)/step)
      values[key]=min===base?Math.min(max,min+Math.max(1,Math.floor(ticks/2))*step):min
      controls++
    }
    records[id]={values}
  }
  open(name,store).api.bind(new Map(),()=>({topic:rows.at(-1)[0],records}))
  const {api}=open(name,store)
  for(const [id,fields] of rows){
    assert.deepEqual({...api.sliders(fields,api.record(id).values)},records[id].values,name+'/'+id)
    assert.deepEqual({...api.sliders(fields,{})},Object.fromEntries(fields.map(f=>[f[0],f[5]])))
  }
  count+=rows.length
}
const library=run(['library-data'],'window.referenceGuides')
assert.equal(count,library.reduce((n,g)=>n+g.items.length,0))
console.log(count,'topics and',controls,'parameter values round-tripped across',library.length,'guides')
