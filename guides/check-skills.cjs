const assert=require('node:assert/strict')
const {catalog,skill:{build}}=require('./catalog.cjs')
const names=new Set()
for(const {id,topics} of catalog()){
 for(const {topic:item} of topics){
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
