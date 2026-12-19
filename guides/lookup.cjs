// Each invocation sees current lessons, even before a browser rebuild.
// Only the derived search cache is written.
'use strict';
const path = require('node:path');
const {catalog,loadGuide,skill} = require('./catalog.cjs');

const {makeSearch,formatSearch}=require('./search/rank.cjs');

function settings(t) {
  return t.settings.map(([name,value,hint])=>'- '+name+' '+value+(hint?' — '+hint:'')).join('\n');
}
function render(t, mode='read') {
  if(mode==='evidence'){
    if(t.note)return t.note.trim()+'\n';
    return 'No separate research note.'+(t.sources?'\n\n'+t.sources:'')+'\n';
  }
  if(mode==='sources')return (t.sources||'No linked sources.')+'\n';
  if(mode==='settings')return (settings(t)||'No demo controls.')+'\n';
  if(mode==='code')return (t.code||'No separate code example. See '+t.link)+'\n';
  if(mode==='skill')return skill.build(t.key.split('/')[0],t.topic,t.apply,settings(t)).text;
  if(mode==='read')return skill.card(t,t.link);
  const parts=[skill.card(t).trimEnd()];
  for(const [section,value] of [['Watch',t.watch],['Demo defaults',settings(t)],['Evidence',t.note],
    ['Experiment',t.experiment!==t.check&&t.experiment],['Sources',t.sources]]){
    if(value)parts.push('## '+section+'\n'+value);
  }
  if(t.code)parts.push('Code available via `code '+t.key+'`.');
  return parts.concat(t.link).join('\n\n')+'\n';
}

async function main(args,root=__dirname){
  const [command,...rest]=args;
  const query=rest.join(' ').trim();
  try {
    if(command==='root')return console.log(path.dirname(root));
    if(command==='list'&&query){
      for(const t of loadGuide(query,root).topics) console.log(t.key+' | '+t.title);
    }else if(command==='list'){
      for(const g of catalog(root)) console.log(g.id+' | '+g.title+' | '+g.topics.length);
    }else if(command==='index'){
      for(const g of catalog(root)) for(const {key,title,group,tags,entry} of g.topics)
        console.log(JSON.stringify({key,title,group,tags,entry:entry||undefined}));
    }else if(command==='search'&&query){
      const split=rest.indexOf('--short');
      const full=(split<0?rest:rest.slice(0,split)).join(' ').trim();
      const short=split<0?'':rest.slice(split+1).join(' ').trim();
      if(!full||split>=0&&!short)throw Error('Use search "question" [--short "brief phrase"].');
      const {createHybrid}=require('./search/hybrid.cjs');
      const engine=createHybrid(catalog(root).flatMap(g=>g.topics));
      try{process.stdout.write(formatSearch(await engine.search(full,short)))}
      finally{await engine.close()}
    }else if(['read','detail','evidence','sources','settings','code','skill','compare'].includes(command)){
      if(rest.length!==(command==='compare'?2:1))throw Error('Expected '+(command==='compare'?'two keys.':'one key.'));
      const guides=new Map();
      const lessons=rest.map(key=>{
        const [guide]=key.split('/');
        if(!/^[a-z0-9][a-z0-9_-]*\/[a-z0-9][a-z0-9_-]*$/.test(key))throw Error('Use an exact guide/topic key.');
        if(!guides.has(guide))guides.set(guide,loadGuide(guide,root));
        const t=guides.get(guide).topics.find(t=>t.key===key);
        if(!t)throw Error('Unknown key. Search first and use the exact guide/topic key.');
        return t;
      });
      if(command==='compare'){
        for(const t of lessons)console.log('## '+t.title+'\n'+t.why+'\n\n**Limit** '+t.limit+'\n\n**Look for** '+(t.watch||t.check)+'\n\n'+t.link+'\n');
      }else process.stdout.write(render(lessons[0],command));
    }else{
      console.log('node guides/lookup.cjs search "question" [--short "phrase"] | list [guide] | read|detail|evidence|code|sources|settings|skill guide/topic | compare key1 key2 | root | index');
      if(command&&command!=='--help')process.exitCode=1;
    }
  }catch(e){console.error(e.message);process.exitCode=1}
}
if(require.main===module)main(process.argv.slice(2));
module.exports={main,makeSearch,render,formatSearch};
