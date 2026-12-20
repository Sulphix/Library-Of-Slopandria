// Run offline. Fixtures never touch a real guide or the checked-in browser index.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
const {catalog,loadGuide}=require('./catalog.cjs');
const {makeSearch,render}=require('./lookup.cjs');
const {generate,watch}=require('./build-library.cjs');

// Exercise generated classic scripts exactly as an offline browser would.
function browserSearch(root){
  const context=require('node:vm').createContext({window:{},atob,TextDecoder});
  for(const name of ['library-data','search-model','search-index']){
    const file=path.join(root,name+'.js');
    require('node:vm').runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
  }
  return context.window.referenceRelated;
}
const all=catalog();
const topics=all.flatMap(g=>g.topics);
const keys=new Set();
let examples=0,questions=0;
const search=makeSearch(topics);
for(const g of all)for(const t of g.topics){
  assert(!keys.has(t.key),t.key);
  keys.add(t.key);
  const card=render(t);
  for(const field of [t.title,t.why,t.limit,t.apply,t.check,t.link])assert(card.includes(field),t.key);
  assert(t.sources&&t.topic.refs.every(([name,url])=>name&&/^https?:\/\//.test(url)),t.key+' sources');
  const evidence=render(t,'evidence');
  if(t.note)assert.equal(evidence.trim(),t.note.trim(),t.key);
  else assert(evidence.includes(t.sources),t.key);
  const detail=render(t,'detail');
  assert(!/\b(undefined|NaN|\[object Object\])\b/.test(detail),t.key);
  assert(detail.includes(t.sources),t.key);
  if(g.html)assert(t.settings.length,t.key+' settings');
  for(const [name,value] of t.settings)assert(name&&value!=null&&detail.includes(name+' '+value),t.key);
  if(t.code){
    assert(render(t,'code').includes(t.code),t.key);
    if(t.code.startsWith('Demo excerpt'))new Function(t.code.split('\n').slice(3,-1).join('\n'));
    examples++;
  }
  for(const phrase of [t.entry,t.question].filter(Boolean)){
    assert.equal(search(phrase)[0]?.key,t.key,phrase);
    questions++;
  }
}
assert.match(render(topics.find(t=>t.key==='frontend/auto-fit'),'code'),/repeat\(auto-fit,minmax/);
for(const [query,key] of require('../tests/search/regressions.cjs'))assert(search(query).some(t=>t.key===key),query);
assert.deepEqual(search('zzz-nonexistent-xyz'),[]);
assert.equal(search('selective color')[0].key,search('selective colour')[0].key);
assert.equal(search('kerinng')[0].key,'typography/kerning');
assert.equal(search('chase hysteresis')[0].key,'game-ai/hysteresis');
assert.equal(search('networking/interpolation')[0].confidence,'high');
assert.deepEqual(search('Can I substitute oat milk in a sponge cake recipe?'),[]);
const offline=makeSearch(topics,{vectors:false});
assert.equal(offline('selective color')[0].key,'art-direction/accent');
assert.equal(offline('kerinng')[0].key,'typography/kerning');
const fixture=[{key:'test/car',title:'Car',id:'car',group:'Transport',why:'Driving a car'},
  {key:'test/tree',title:'Oak tree',id:'tree',group:'Forest',why:'Plant a tree'}];
assert.deepEqual(makeSearch(fixture,{vectors:false})('automobile'),[]);
assert.equal(makeSearch(fixture)('automobile')[0]?.key,'test/car','Semantic-only retrieval');
for(const key of Object.keys(require('./search/vocabulary.cjs').descriptions))assert(keys.has(key),key);
const related=browserSearch(__dirname);
for(const [query,key] of require('../tests/search/regressions.cjs')){
  assert(related(query).some(t=>t.key===key),'Browser search '+query);
}
for(const [query,key] of [
  ['network switching','networking/make-before-break'],
  ['network switches','networking/mac-learning'],
  ['what is a network switch used for','networking/mac-learning'],
  ['changing wifi to 4g','networking/break-before-make'],
  ['kerinng','typography/kerning'],
  ['stippled','illustration/stipple'],
  ['grey colours','color/gray-luma']
])assert.equal(related(query)[0]?.key,key,query);
assert(related('automobile').some(t=>t.key.startsWith('vehicles/')));
assert(!related('zzz-nonexistent-xyz').length);
assert(!related.scoped('network switching',()=>false).length);
for(const g of all){
  const key=g.topics[0].key;
  assert.equal(related.scoped(key,id=>id.startsWith(g.id+'/'))[0]?.key,key);
}
console.log(all.length,'guides,',keys.size,'cards,',examples,'code examples,',questions,'starter phrases and 12 search regressions passed');

async function changes(){
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'slopandria-test-'));
  const root=path.join(temp,'guides');
  const write=(name,text)=>fs.writeFileSync(path.join(root,name),text);
  const results=()=>fs.readFileSync(path.join(root,'library-data.js'),'utf8');
  let stop;
  try{
    fs.mkdirSync(root);
    write('../index.html','<main>Home</main>');
    fs.mkdirSync(path.join(root,'sample'));
    const page='<title>New guide</title><div data-guide="sample"></div><a href="../../index.html"></a>'+
      '<script src="topic.js"></script><script src="../library.js"></script>';
    const item={id:'one',group:'Example',title:'Fresh example',why:'Look here',limit:'Too much',
      prompt:'Change it',verify:'Compare',fields:[['Amount',0,10,5]],refs:[['Example','https://example.org']]};
    write('sample/index.html',page);
    write('sample/topic.js','window.guide={items:['+JSON.stringify(item)+']}');
    stop=watch(root);
    assert(results().includes('Fresh example'));
    write('sample/more.js','window.guide.items.push('+JSON.stringify({...item,id:'next',title:'Later lesson'})+')');
    write('sample/index.html',page+'<script src="more.js?v=2"></script>');
    assert(!results().includes('Later lesson'));
    assert.equal(loadGuide('sample',root).topics[1].title,'Later lesson');
    fs.mkdirSync(path.join(root,'new-guide'));
    const md='# New subject\n## Why\nReason\n## Limit\nTradeoff\n## Apply\nChange it\n## Check\nCompare\n'+
      '## Code\n```python\n# Heading inside code\nprint(2)\n```\n## Sources\n[Evidence](https://example.org)';
    write('new-guide/one.md',md);
    const lookup=()=>makeSearch(catalog(root).flatMap(g=>g.topics));
    const first=lookup()('new subject')[0];
    assert.equal(first.key,'new-guide/one');
    assert(first.code.includes('# Heading inside code'));
    assert(render(first).includes('guides/new-guide/one.md'));
    const waitForUpdate=async()=>{
      const expected=generate(root);
      for(let i=0;i<60&&results()!==expected;i++)await delay(100);
      assert.equal(results(),expected,'Watcher did not update');
    };
    await waitForUpdate();
    const browser=browserSearch(root);
    assert.equal(browser('new subject')[0]?.key,'new-guide/one');
    assert.equal(browser('Later lesson')[0]?.key,'sample/next');
    write('new-guide/one.md',md.replace('New subject','Revised title'));
    write('sample/index.html',page);
    assert.equal(lookup()('revised title')[0].key,'new-guide/one');
    assert.equal(loadGuide('sample',root).topics.length,1);
    await waitForUpdate();
    assert(!results().includes('Later lesson'));
    const rebuilt=browserSearch(root);
    assert.equal(rebuilt('revised title')[0]?.key,'new-guide/one');
    assert(!rebuilt('Later lesson').some(t=>t.key==='sample/next'));
    write('sample/topic.js','window.guide={items:'+JSON.stringify([item,item])+'}');
    assert.throws(()=>loadGuide('sample',root),/duplicate/);
    console.log('Live discovery, edits, removal, duplicate detection and browser watch passed');
  }finally{
    stop?.();
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
changes().catch(error=>{console.error(error);process.exitCode=1});
