'use strict';
// The static browser bundle and Codex both use this ranking function.
function createRank({spelling,descriptions},semantic){

const stop=new Set(('the a an as to for and of on what from or but do does will has how if why when can should i is it in are was my this your like with only make getting have let we they me need give gets any every their them you want keep at so be without here even there its by just would instead may out then use using someone across into some could looking look help something get still please which who where tell way entire').split(' '));
function normalize(s=''){
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\*/g,' star ')
    .replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/[a-z]+/g,w=>Object.hasOwn(spelling,w)?spelling[w]:w);
}
function stem(word){
  let w=word.replace(/^(.{2,})ies$/,'$1y').replace(/(ch|sh|ss|zz|x)es$/,'$1')
    .replace(/^(.{2,}[^siu])s$/,'$1');
  if(/^.{3,}(ing|ed)$/.test(w)){
    if(!w.endsWith('eed'))w=w.replace(/(ing|ed)$/,'').replace(/^(.{3,})([bdgmnprt])\2$/,'$1$2');
  }
  return w.replace(/^(.{3,})e$/,'$1');
}
const words=s=>s.split(' ').filter(w=>w.length>1&&!stop.has(w));
const unique=a=>[...new Set(a)];
function makeSearch(topics,{vectors=true,prepared}={}){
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
  const df=prepared?.df||new Map(),dictionary=prepared?.dictionary||new Set();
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
    if(prepared){docs=prepared.docs;return}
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
  function lookupExact(query,allow){
    if(ids.has(query)&&(!allow||allow(query)))return [hit(ids.get(query),'high')];
    const q=normalize(query);
    let direct=exact.get(q);
    // Resolve plurals against real names only. Avoid treating unrelated stems
    // such as “switching” and “switches” as identical exact phrases.
    if(!direct&&q.endsWith('s')){
      const singular=q.replace(/([^aeiou])ies$/,'$1y').replace(/(ch|sh|ss|zz|x)es$/,'$1').replace(/([^siu])s$/,'$1');
      direct=exact.get(singular)||exact.get(q.slice(0,-1));
    }
    if(!direct)return;
    const matching=[...direct].filter(i=>!allow||allow(topics[i].key));
    if(matching.length)return matching.slice(0,3).map(i=>hit(i,matching.length===1?'high':'possible'));
  }
  function search(query,retry=true,allow){
    const q=normalize(query);
    if(!q)return [];
    const direct=lookupExact(query,allow);
    if(direct)return direct;
    if(!docs)index();
    const tokens=unique(words(q)).slice(0,96);
    if(!tokens.length)return [];
    const terms=unique(tokens.map(stem));
    const queryVector=encode?.(tokens);
    const idf=terms.map(w=>Math.log((topics.length+1)/(1+(df.get(w)||0)))+1);
    const total=idf.reduce((a,b)=>a+b,0);
    const columns=prepared?.columns(terms);
    // A named entry inside a sentence is a stronger clue than two separated
    // words. Match whole words, so “network switch” and “network switching”
    // can still lead to different lessons.
    const phrases=new Set();
    if(terms.length>=2){
      const parts=q.split(' ').slice(0,96);
      for(let i=0;i<parts.length;i++)for(let j=i+2;j<=Math.min(i+7,parts.length);j++){
        const key=parts.slice(i,j).join(' ');
        const matches=exact.get(key);
        if(matches&&words(key).length>=2){
          for(const id of matches)if(topics[id].entry===key)phrases.add(id);
        }
      }
    }
    const candidates=[];
    docs.forEach((d,i)=>{
      if(allow&&!allow(topics[i].key))return;
      let sum=0,count=0,distinct=0,rare=0;
      for(let j=0;j<terms.length;j++){
        const w=columns?columns[j][i]:d.weights.get(terms[j]);
        if(w){
          sum+=w*idf[j];
          count++;
          if(w>=1.15)distinct++;
          if(idf[j]>5.6)rare++; // Seen in under about 1% of the catalog.
        }
      }
      const sim=encode?Math.max(semantic.similarity(queryVector,d.concept),semantic.similarity(queryVector,d.passage)):0;
      const coverage=count/terms.length;
      const score=sum/total+sim*1.35+.18*coverage+(d.title.includes(q)&&q.length>=4 ? .25 : 0)
        +(phrases.has(i)?1.05:0);
      candidates.push({i,count,distinct,coverage,sim,score,rare});
    });
    // Prefer multiple matching cues. If those fail, retry using the most
    // informative part of a name or a strong semantic match without word overlap.
    let hits=candidates.filter(c=>(c.score>=.94||c.sim>=.35||c.distinct>=2)&&c.count>=Math.min(terms.length,2)&&
      (c.score>=.76||(c.distinct&&c.score>=.55))&&(c.coverage>=.23||c.sim>=.41));
    // A couple of incidental words in a long unsupported request can swamp
    // the actual subject. Require extra support for sparse matches.
    if(encode)hits=hits.filter(c=>c.coverage>.5||c.distinct>=2||c.sim>.46||c.score>1.25);
    else hits=candidates.filter(c=>c.count>=Math.min(terms.length,2)&&c.coverage>=.3&&c.score>.47);
    if(encode&&terms.length>=3){
      // Browser suggestions have no contextual second pass. If part of the
      // query is unfamiliar, discard candidates with only incidental overlap.
      if(prepared&&terms.some(t=>!df.has(t))){
        hits=hits.filter(c=>c.sim>=.46||c.coverage>.5||c.rare>=2||phrases.has(c.i));
      }
      // A rare pair can identify a topic inside a long question. For sparse
      // results also accept one rare word corroborated by two more words.
      const included=new Set(hits);
      const sparse=hits.length<3;
      for(const c of candidates){
        if(included.has(c))continue;
        if(phrases.has(c.i)||(c.rare>=2&&c.score>=.78&&c.sim>=.26)||
           (sparse&&c.rare&&c.count>=3&&c.sim>=.34&&c.score>=1))hits.push(c);
      }
    }
    const fallback=!hits.length;
    if(fallback&&retry){
      const corrected=tokens.map(correction);
      if(corrected.some((w,j)=>w!==tokens[j])){
        const revised=search(corrected.join(' '),false,allow);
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
  return Object.assign(query=>search(query),{exact:lookupExact,
    scoped:(query,allow)=>search(query,true,allow),
    prepare(){if(!docs)index();return {docs,df,dictionary}}
  });
}

function formatSearch(hits){
  if(!hits.length)return 'No confident match. Try another term.\n';
  return hits.map(t=>t.key+' | '+t.title+' | '+t.confidence+'\n').join('');
}
return {makeSearch,formatSearch,normalize,words};
}
module.exports={createRank,...createRank(require('./vocabulary.cjs'),require('./semantic.cjs'))};
