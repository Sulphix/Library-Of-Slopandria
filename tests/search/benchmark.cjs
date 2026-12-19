// From the repo root: node tests/search/benchmark.cjs [--no-vectors]
// Each line is acceptable keys separated by commas | prompt | keyword query.
// '-' tests abstention. '?' marks a gap in lesson coverage, excluded from recall.
// Original and fresh informed tuning. Sealed was scored only after tuning ended.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const topics=require('../../guides/catalog.cjs').catalog().flatMap(g=>g.topics);
const keys=new Set(topics.map(t=>t.key));
const {makeSearch}=require('../../guides/lookup.cjs');
const find=makeSearch(topics,{vectors:!process.argv.includes('--no-vectors')});
const summary=[];
for(const group of ['original','fresh','sealed']){
  const rows=fs.readFileSync(path.join(__dirname,group+'.txt'),'utf8').trim().split(/\r?\n/);
  for(const form of ['prompt','keywords']){
    const scores={group,form,scored:0,first:0,top3:0,high:0,wrongHigh:0,unrelated:0,rejected:0};
    for(const row of rows){
      const [labels,prompt,keywords]=row.split('|');
      assert(labels&&prompt&&keywords,row);
      const hits=find(form==='prompt'?prompt:keywords);
      if(labels==='?')continue;
      if(labels==='-'){
        scores.unrelated++;
        if(!hits.length)scores.rejected++;
        continue;
      }
      const gold=labels.split(',');
      for(const key of gold)assert(keys.has(key),key);
      const rank=hits.findIndex(t=>gold.includes(t.key));
      scores.scored++;
      if(rank===0)scores.first++;
      if(rank>=0)scores.top3++;
      if(hits[0]?.confidence==='high'){
        scores.high++;
        if(rank!==0)scores.wrongHigh++;
      }
    }
    summary.push(scores);
  }
}
console.table(summary);
