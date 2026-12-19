'use strict';
const {spelling,descriptions}=require('./vocabulary.cjs');
const semantic=require('./semantic.cjs');

const stop=new Set(('the a an as to for and of on what from or but do does will has how if why when can should i is it in are was my this your like with only make getting have let we they me need give gets any every their them you want keep at so be without here even there its by just would instead may out then use using someone across into some could looking look help something get still please which who where tell way entire').split(' '));
function normalize(s=''){
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\*/g,' star ')
    .replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/[a-z]+/g,w=>Object.hasOwn(spelling,w)?spelling[w]:w);
}
const stem=w=>w.replace(/^(.{4,})ies$/,'$1y').replace(/^(.{4,})s$/,'$1')
  .replace(/^(.{4,})(ing|ed)$/,'$1').replace(/^(.{4,})e$/,'$1');
const words=s=>s.split(' ').filter(w=>w.length>1&&!stop.has(w));
const unique=a=>[...new Set(a)];
function makeSearch(topics,{vectors=true}={}){
  const exact=new Map();
  function add(text,i){
    if(!text)return;
    const k=normalize(text);
    if(!exact.has(k))exact.set(k,new Set());
    exact.get(k).add(i);
  }
  topics.forEach((t,i)=>{
    add(t.title,i); add(t.entry,i); add(t.question,i);
  });
  const ids=new Map(topics.map((t,i)=>[t.key,i]));
  const hit=(i,confidence)=>({...topics[i],confidence});
  let encode,docs;
  const df=new Map(),dictionary=new Set();
  // One edit or a swapped pair. Correct only unknown terms with a single
  // plausible replacement in lesson names. Never rewrite a recognized term.
  function correction(token){
    if(token.length<5||token.length>40||df.has(stem(token)))return token;
    let found;
    for(const word of dictionary){
      if(Math.abs(word.length-token.length)>1)continue;
      let j=0;
      while(j<word.length&&word[j]===token[j])j++;
      if(word.length===token.length){
        if(word.slice(j+1)!==token.slice(j+1)&&
          (word[j]!==token[j+1]||word[j+1]!==token[j]||word.slice(j+2)!==token.slice(j+2)))continue;
      }else if(word.slice(j+Number(word.length>token.length))!==token.slice(j+Number(token.length>word.length)))continue;
      if(found)return token;
      found=word;
    }
    return found||token;
  }
  function index(){
    if(vectors){
      try{encode=semantic.load()}catch(e){
        console.error('Semantic model unavailable. Using keyword search. '+e.message);
      }
    }
    const embed=tokens=>encode?.(tokens);
    docs=topics.map(t=>{
      const title=normalize([t.title,t.id].join(' '));
      const hints=normalize([descriptions[t.key],t.entry,t.tags,t.question].join(' '));
      const context=normalize([t.group,t.guide,t.key.split('/')[0]].join(' '));
      const body=normalize([t.why,t.limit,t.watch,t.apply].join(' '));
      const extras=normalize([t.note,t.experiment,t.check,...(t.settings||[]).map(f=>f[0])].join(' '));
      const weights=new Map();
      for(const [text,weight] of [[extras,.4],[body,1],[context,1.15],[hints,1.75],[title,2.1]]){
        for(const token of words(text))weights.set(stem(token),weight);
      }
      for(const term of weights.keys())df.set(term,(df.get(term)||0)+1);
      const heading=unique(words(title));
      for(const token of heading)dictionary.add(token);
      return {weights,title,concept:embed([...heading,...unique(words(hints+' '+context+' '+title))]),
        passage:embed([...heading,...words(body)])};
    });
  }
  function lookupExact(query){
    if(ids.has(query))return [hit(ids.get(query),'high')];
    const direct=exact.get(normalize(query));
    if(direct)return [...direct].slice(0,3).map(i=>hit(i,direct.size===1?'high':'possible'));
  }
  function search(query,retry=true){
    const q=normalize(query);
    if(!q)return [];
    const direct=lookupExact(query);
    if(direct)return direct;
    if(!docs)index();
    const tokens=unique(words(q)).slice(0,96);
    if(!tokens.length)return [];
    const terms=unique(tokens.map(stem));
    const queryVector=encode?.(tokens);
    const idf=terms.map(w=>Math.log((topics.length+1)/(1+(df.get(w)||0)))+1);
    const total=idf.reduce((a,b)=>a+b,0);
    const candidates=docs.map((d,i)=>{
      let sum=0,count=0,distinct=0;
      for(let j=0;j<terms.length;j++){
        const w=d.weights.get(terms[j]);
        if(w){sum+=w*idf[j];count++;if(w>=1.15)distinct++}
      }
      const sim=encode?Math.max(semantic.similarity(queryVector,d.concept),semantic.similarity(queryVector,d.passage)):0;
      const coverage=count/terms.length;
      const score=sum/total+sim*1.35+.18*coverage+(d.title.includes(q)&&q.length>=4 ? .25 : 0);
      return {i,count,distinct,coverage,sim,score};
    });
    // Prefer multiple matching cues. If those fail, retry using the most
    // informative part of a name or a strong semantic match without word overlap.
    let hits=candidates.filter(c=>(c.score>=.94||c.sim>=.35||c.distinct>=2)&&c.count>=Math.min(terms.length,2)&&
      (c.score>=.76||(c.distinct&&c.score>=.55))&&(c.coverage>=.23||c.sim>=.41));
    // A couple of incidental words in a long unsupported request can swamp
    // the actual subject. Require extra support for sparse matches.
    if(encode)hits=hits.filter(c=>c.coverage>.5||c.distinct>=2||c.sim>.46||c.score>1.25);
    else hits=candidates.filter(c=>c.count>=Math.min(terms.length,2)&&c.coverage>=.3&&c.score>.47);
    const fallback=!hits.length;
    if(fallback&&retry){
      const corrected=tokens.map(correction);
      if(corrected.some((w,j)=>w!==tokens[j])){
        const revised=search(corrected.join(' '),false);
        if(revised.length)return revised.map(t=>({...t,confidence:t.confidence==='high'?'possible':t.confidence}));
      }
    }
    if(fallback){
      hits=candidates.filter(c=>c.sim>=.61||(c.distinct&&c.coverage>=.5&&c.score>=.93&&(!encode||c.sim>=.45)));
    }
    hits.sort((a,b)=>b.score-a.score);
    if(!hits.length)return [];
    const top=hits[0].score,margin=top-(hits[1]?.score||0);
    return hits.filter(c=>c.score>=top*.63).slice(0,3).map((c,j)=>{
      const strong=!fallback&&!j&&terms.length>1&&margin>=.25&&c.score>=1.45&&c.distinct>=2&&c.coverage>=.5;
      return hit(c.i,strong?'high':fallback||c.score<.98?'weak':'possible');
    });
  }
  return Object.assign(query=>search(query),{exact:lookupExact});
}

function formatSearch(hits){
  if(!hits.length)return 'No confident match. Try another term.\n';
  return hits.map(t=>t.key+' | '+t.title+' | '+t.confidence+'\n').join('');
}
module.exports={makeSearch,formatSearch,normalize,words};
