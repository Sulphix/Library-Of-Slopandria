// From repo root: npm run benchmark, or node tests/search/benchmark.cjs --json
// Labels: comma-separated acceptable keys | full question | short paraphrase.
// '-' tests rejection and '?' is an excluded coverage check. Score the two
// forms of a request as alternatives, never as independent samples.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const topics=require('../../guides/catalog.cjs').catalog().flatMap(g=>g.topics);
const keys=new Set(topics.map(t=>t.key));
const {makeSearch,render,formatSearch}=require('../../guides/lookup.cjs');
const {createHybrid}=require('../../guides/search/hybrid.cjs');

async function main(){
  const argv=process.argv.slice(2);
  const vectors=!argv.includes('--no-vectors');
  const simple=makeSearch(topics,{vectors});
  const engine=createHybrid(topics,{warn:message=>{throw Error(message)}});
  const groups=['original','fresh','sealed','exploration','confirmation','blind','final','expansion'];
  const searches={
    full:(q,k)=>simple(q),
    short:(q,k)=>simple(k)
  };
  if(vectors&&!argv.includes('--baseline')){
    searches.paired=(q,k)=>engine.search(q,k);
    if(argv.includes('--auto'))searches.auto=(q,k)=>engine.search(q);
  }
  const summary=[],details=[],previous=new Set();
  try{
    for(const group of groups){
      const lines=fs.readFileSync(path.join(__dirname,group+'.txt'),'utf8').trim().split(/\r?\n/);
      const cases=lines.map(row=>{
        const [labels,prompt,keywords]=row.split('|');
        assert(labels&&prompt&&keywords,row);
        const gold=['?','-'].includes(labels)?[]:labels.split(',');
        for(const key of gold)assert(keys.has(key),key);
        return {labels,gold,prompt,keywords,newTopic:gold.length>0&&gold.every(k=>!previous.has(k))};
      });
      for(const [form,run] of Object.entries(searches)){
        const scores={group,form,scored:0,first:0,top3:0,high:0,wrongHigh:0,unrelated:0,rejected:0};
        for(const {labels,gold,prompt,keywords,newTopic} of cases){
          if(labels==='?')continue;
          const hits=await run(prompt,keywords);
          const rank=hits.findIndex(t=>gold.includes(t.key))+1;
          if(labels==='-'){
            scores.unrelated++;
            if(!hits.length)scores.rejected++;
          }else{
            scores.scored++;
            if(rank===1)scores.first++;
            if(rank)scores.top3++;
            if(hits[0]?.confidence==='high'){
              scores.high++;
              if(rank!==1)scores.wrongHigh++;
            }
          }
          if(argv.includes('--json'))details.push({group,form,labels,prompt,keywords,newTopic,rank,
            hits:hits.map(t=>t.key),search:formatSearch(hits),topConfidence:hits[0]?.confidence||''});
        }
        summary.push(scores);
      }
      for(const c of cases)for(const k of c.gold)previous.add(k);
    }
    if(argv.includes('--json')){
      const cards=Object.fromEntries(topics.map(t=>[t.key,render(t)]));
      console.log(JSON.stringify({summary,details,cards,cache:engine.stats}));
    }else console.table(summary);
  }finally{await engine.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
