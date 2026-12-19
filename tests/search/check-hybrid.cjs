// Real offline encoder checks. Run npm run setup-search once before this test.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {catalog}=require('../../guides/catalog.cjs');
const {createHybrid,combine}=require('../../guides/search/hybrid.cjs');
const {encoder,update}=require('../../guides/search/context.cjs');
async function run(){
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'slopandria-hybrid-'));
  const root=path.join(temp,'guides'),file=path.join(temp,'cache.json');
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(temp,'index.html'),'');
  const write=(guide,key,title,why)=>{
    fs.mkdirSync(path.join(root,guide),{recursive:true});
    fs.writeFileSync(path.join(root,guide,key+'.md'),'# '+title+'\n## Why\n'+why+
      '\n## Limit\nThis is a demo.\n## Apply\nTest the change.\n## Check\nCompare results.');
  };
  const topics=()=>catalog(root).flatMap(g=>g.topics);
  const model=await encoder();
  try{
    const refresh=async(changed,removed=0)=>{
      const result=await update(topics(),model,file);
      assert.deepEqual([result.changed,result.removed,result.saved],[changed,removed,true]);
      return result.items;
    };
    write('sketch','ink','Hatching','Trace a pen line.');
    const first=await refresh(1);
    const cached=await refresh(0);
    assert.deepEqual(first[0].vector,cached[0].vector);
    write('sketch','wash','Flow','Spread a wet wash across the paper.');
    await refresh(1);
    write('driving','turn','Turn','Turn the inside front wheel more tightly when steering a car.');
    const engine=createHybrid(topics(),{cacheFile:file,modelFactory:async()=>model});
    const result=await engine.search('Why do the wheels turn at different angles?','steering a car');
    assert.equal(result[0]?.key,'driving/turn');
    assert.equal(engine.stats.changed,1);
    const prior=(await refresh(0)).find(t=>t.key==='sketch/wash');
    write('sketch','wash','Flow','Water beads and pools at the edge.');
    const edited=(await refresh(1)).find(t=>t.key==='sketch/wash');
    assert.notDeepEqual(edited.vector,prior.vector);
    fs.unlinkSync(path.join(root,'sketch','wash.md'));
    assert(!(await refresh(0,1)).some(t=>t.key==='sketch/wash'));
    fs.writeFileSync(file,'broken');
    await refresh(2);
    assert(!fs.readFileSync(file,'utf8').includes('Why do the wheels'));
    const warnings=[];
    const offline=createHybrid(topics(),{modelFactory:async()=>{throw Error('Missing')},warn:s=>warnings.push(s)});
    assert.equal((await offline.search('driving/turn'))[0].confidence,'high');
    assert.equal(warnings.length,0);
    assert.equal((await offline.search('inside front wheel'))[0].key,'driving/turn');
    assert.equal(warnings.length,1);
    assert.equal(combine([[{key:'a'},{key:'b'}],[{key:'b'}]])[0][0],'b');
    const live=createHybrid(catalog().flatMap(g=>g.topics),{modelFactory:async()=>model});
    for(const [query,key] of require('./regressions.cjs')){
      assert((await live.search(query)).some(hit=>hit.key===key),query);
    }
    assert.equal((await live.search('kerinng'))[0]?.key,'typography/kerning');
    assert.deepEqual(await live.search('zzz-nonexistent-xyz'),[]);
    assert.equal(live.stats.changed>=0,true);
    console.log('Hybrid search, exact keys, offline fallback, cache reuse, edits, new guides, removal and corruption recovery passed.');
  }finally{
    await model.release();
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
