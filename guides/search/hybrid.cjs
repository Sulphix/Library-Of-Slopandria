'use strict';
const context=require('./context.cjs');
const {makeSearch,normalize,words}=require('./rank.cjs');
const prefix='Represent this sentence for searching relevant passages: ';
// Provisional operating point from earlier off-topic examples. A cosine score
// is not a probability. Independent agreement can rescue a less certain query.
const cutoff=.658636212348938;

function combine(lists){
  const votes=new Map();
  for(const list of lists)list.forEach(({key},i)=>votes.set(key,(votes.get(key)||0)+1/(11+i)));
  return [...votes].sort((a,b)=>b[1]-a[1]);
}

// Codex supplies a short paraphrase. Plain CLI callers still get an automatic
// second pass for long questions, selecting informative words in reading order.
function condense(topics){
  const df=new Map();
  for(const t of topics){
    const text=[t.title,t.group,t.why,t.apply,t.watch,t.limit].join(' ');
    for(const word of new Set(words(normalize(text))))df.set(word,1+(df.get(word)||0));
  }
  return query=>{
    const tokens=[...new Set(words(normalize(query)))];
    if(tokens.length<5)return '';
    const ranked=tokens.filter(w=>df.has(w)).sort((a,b)=>df.get(a)-df.get(b));
    const keep=new Set(ranked.slice(0,5));
    return keep.size<2?'':tokens.filter(w=>keep.has(w)).join(' ');
  };
}

// A searcher owns one live catalog snapshot. Refresh it by constructing a new
// searcher, as the CLI does on every invocation. Reuse it for batch evaluations.
function createHybrid(topics,{modelFactory=context.encoder,cacheFile=context.cacheFile,
                              warn=msg=>console.error(msg)}={}){
  const byKey=new Map(topics.map(t=>[t.key,t]));
  const local=makeSearch(topics);
  let model,index,compress,unavailable=false;
  async function close(){
    if(model)await model.release();
    model=null;
    index=null;
  }
  async function search(query,short=''){
    if(!normalize(query))return [];
    const exact=local.exact(query);
    if(exact)return exact;
    if(unavailable)return local(query);
    if(!short){
      compress??=condense(topics);
      short=compress(query);
    }
    const queries=[query];
    if(normalize(short)&&normalize(short)!==normalize(query))queries.push(short);
    const lexical=queries.map(q=>local(q));
    // Keep an unambiguous single-word correction and a strong single-query
    // vocabulary match. A short query may lack context for the encoder.
    if(queries.length===1&&(lexical[0][0]?.confidence==='high'||
      (!normalize(query).includes(' ')&&lexical[0].length===1&&lexical[0][0].confidence==='possible')))
      return lexical[0];
    let dense;
    try{
      model??=await modelFactory();
      index??=await context.update(topics,model,cacheFile);
      dense=[];
      // Encode each query separately so padding and dynamic quantization are
      // independent of the other query and of benchmark batch length.
      for(const q of queries){
        const [v]=await model.encode([prefix+q.slice(0,4096)]);
        dense.push(context.nearest(index.items,v));
      }
    }catch{
      unavailable=true;
      warn('BGE unavailable. Using lightweight search. Run npm ci and npm run setup-search in the library.');
      return local(query);
    }
    const supported=new Set(lexical.flat().map(t=>t.key));
    const semantic=new Set(dense.flatMap(list=>list.slice(0,3).map(t=>t.key)));
    const agreement=key=>supported.has(key)&&semantic.has(key);
    const best=Math.max(...dense.map(list=>list[0]?.score??-1));
    // Respect a strong existing match when the two phrasings independently
    // agree. This preserves established vocabulary without requiring new aliases.
    const consensus=lexical.length===2&&lexical[0][0]&&lexical[0][0].key===lexical[1][0]?.key&&
      lexical.some(list=>list[0]?.confidence==='high');
    if(!consensus&&best<=cutoff&&![...semantic].some(agreement)){
      // With a larger catalog a close tie can move a good match just outside
      // the first three. Rescue only the same query's leading lexical result.
      // Keep weaker, unrelated alternatives out of a low-confidence response.
      for(const [i,list] of lexical.entries()){
        const first=list[0];
        if(!first||!['high','possible'].includes(first.confidence))continue;
        const match=dense[i].find(t=>t.key===first.key);
        if(match&&match.score>=best-0.01&&match.score>=cutoff-0.02)
          return [{...byKey.get(first.key),confidence:'possible'}];
      }
      return [];
    }
    const order=combine([...lexical,...dense]);
    if(consensus){
      const at=order.findIndex(([key])=>key===lexical[0][0].key);
      if(at>0)order.unshift(...order.splice(at,1));
    }
    return order.slice(0,3).map(([key,score],i)=>{
      const strong=i===0&&agreement(key)&&best>cutoff&&score>(order[1]?.[1]||0)*1.25&&
        lexical.some(list=>list[0]?.key===key)&&dense.some(list=>list[0]?.key===key);
      const confidence=strong?'high':agreement(key)||semantic.has(key)&&best>cutoff?'possible':'weak';
      return {...byKey.get(key),confidence};
    });
  }
  return {search,close,get stats(){return index&&{changed:index.changed,removed:index.removed,saved:index.saved}}};
}
module.exports={createHybrid,combine};
