const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
function run(files,expression){
 const context=vm.createContext({window:{}})
 for(const file of files)vm.runInContext(read(file),context,{filename:file})
 return vm.runInContext(expression,context)
}
const {build}=run(['skill'],'window.guideSkill')
const guides=run(['library-data'],'window.referenceGuides')
const names=new Set()
for(const {id} of guides){
 const game=id==='game-development',maps=id==='terrain-and-maps',art=id==='art-direction'
 const items=game?run(['lessons','catalog','aliases','library','light','surfaces','motion','play'].map(f=>id+'/'+f),'assemble().map(p=>({...p,refs:[p.source]}))'):
 maps?run([id+'/topics',id+'/sources'],'topics.map(p=>({...p,refs:p.links.map(key=>sources[key])}))'):
 art?run(['catalog','looks','paint','print'].map(f=>id+'/'+f),'styles'):
 run(require('./studio-files.cjs')(id) || ['game-development/vendor/three.min',id+'/topic',id+'/research',...(id==='ui-ux'?require('./ui-ux/scripts.cjs').map(file=>id+'/'+file):[])],`
 window.guide.items.map(p=>({...p,refs:p.refs.trim().split(/\\s+/).filter(Boolean).map(key=>window.guide.sources[key])}))`)
 for (const item of items){
  const skill=build(id,item,item.prompt,'Example value 37%')
  assert.match(skill.name,/^[a-z0-9]+(-[a-z0-9]+)*$/)
  assert(skill.name.length<64 && !names.has(skill.name),skill.name)
  names.add(skill.name)
  assert(skill.text.includes(item.prompt.trim())&&skill.text.includes(item.why)&&skill.text.includes(item.limit||item.watch),skill.name)
  assert(!skill.text.includes('undefined')&&skill.text.includes('Example value 37%'),skill.name)
  const edited=build(id,item,'Change only this.','')
  assert(!edited.text.includes('## Reference settings')&&edited.text.includes('Change only this.'),skill.name)
  if (process.argv.includes('--json'))console.log(JSON.stringify(skill))
 }
}
if(!process.argv.includes('--json'))console.log(names.size+' unique skills checked')
