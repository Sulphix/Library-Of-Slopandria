// Read-only by design. Each invocation sees the current files, even before a browser rebuild.
'use strict';
const path = require('node:path');
const {catalog,loadGuide,skill} = require('./catalog.cjs');

function normalize(text='') {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/\*/g, ' star ').replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

// If all-words matching fails, rank partial matches using inverse document
// frequency. This is a local keyword heuristic, not a semantic search service.
const filler = new Set(('the a an as to for and of on what from or but do does will has how if '+
  'why when can should i is it in are was my this your like with only make getting').split(' '));
function terms(text) {
  return new Set(normalize(text).split(' ').filter(x => x.length>1&&!filler.has(x))
    .map(x=>x.replace(/^(.{4,})ies$/, '$1y').replace(/^(.{4,})s$/, '$1')
      .replace(/^(.{4,})(ing|ed)$/, '$1').replace(/^(.{4,})e$/, '$1')));
}
function makeSearch(topics) {
  const fields = topics.map(t=>{
    const title=normalize(t.title),group=normalize(t.group);
    const tags=normalize([t.tags,t.entry,t.key,t.guide,group,title].join(" "));
    const text=normalize([tags,t.why,t.limit,t.watch,t.apply,t.check].join(" "));
    return {t,title,group,tags,text};
  });
  let inverted;
  function related(query) {
    if (!inverted) {
      inverted = new Map();
      for (const t of topics) {
        const strong = terms([t.title, t.tags, t.entry, t.group, t.key].join(' '));
        const body = terms([t.why,t.limit,t.watch,t.apply,t.check].join(' '));
        for (const term of new Set([...strong,...body])) {
          if (!inverted.has(term)) inverted.set(term, []);
          inverted.get(term).push([t, strong.has(term)?1.6:1]);
        }
      }
    }
    const scores = new Map();
    const tokens = terms(query);
    for (const word of tokens) {
      const occurrences = inverted.get(word) || [];
      const weight = Math.log((topics.length+1)/(occurrences.length+1));
      for (const [t,factor] of occurrences) {
        const hit = scores.get(t) || {t,score:0,count:0};
        hit.score+=weight*factor;hit.count++;
        scores.set(t,hit);
      }
    }
    return [...scores.values()].filter(hit=>hit.count>=Math.min(tokens.size,2))
      .sort((a,b)=>b.score-a.score).slice(0,3).map(hit=>hit.t);
  }

  return function search(query) {
    const q = normalize(query);
    if (!q) return [];
    const words = q.split(' ');
    const matches = fields.map(({t,title,group,tags,text}) => {
      let rank = title === q || normalize(t.key) === q ? 0 :
        normalize(t.entry) === q ? 1 : group === q ? 2 :
        title.startsWith(q) ? 3 : title.includes(q) ? 4 :
        words.every(w => title.includes(w)) ? 5 : tags.includes(q) ? 6 :
        words.every(w => tags.includes(w)) ? 7 :
        words.every(w => text.includes(w)) ? 8 : Infinity;
      return {t, rank};
    }).filter(m => isFinite(m.rank)).sort((a,b) => a.rank-b.rank)
      .slice(0, 3).map(m => m.t);
    return matches.length ? matches : related(query);
  };
}

function settings(t) {
  return t.settings.map(([name,value,hint])=>'- '+name+' '+value+(hint?' — '+hint:'')).join('\n');
}
function render(t, mode='read') {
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

function main(args,root=__dirname){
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
      const hits=makeSearch(catalog(root).flatMap(g=>g.topics))(query);
      if(!hits.length)console.log('No matches. Try fewer words.');
      for(const t of hits)console.log(t.key+' | '+t.title+' | '+t.group);
    }else if(['read','detail','sources','settings','code','skill','compare'].includes(command)){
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
      console.log('node guides/lookup.cjs search "words" | list [guide] | read|detail|code|sources|settings|skill guide/topic | compare key1 key2 | root | index');
      if(command&&command!=='--help')process.exitCode=1;
    }
  }catch(e){console.error(e.message);process.exitCode=1}
}
if(require.main===module)main(process.argv.slice(2));
module.exports={main,makeSearch,render};
