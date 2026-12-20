const fs=require('fs'),assert=require('assert'),path=require('path');
global.THREE=require('../game-development/vendor/three.min.js');global.window={};
const sources=new Set();
const studios=require('../studios.cjs').map(row=>row[0]);
for(const name of ['architecture','ui-ux','game-ai','combat','character-design','economy','typography','interiors','narrative',...studios]){
 const dir=path.join(__dirname,'..',name);
 const files=require('../studio-files.cjs')(name);
 for(const file of files)require(path.join(__dirname,'..',file+'.js'));
 const g=window.guide,ids=new Set(),refs=new Set();
 const studies=new Map();
 assert(g.scope&&g.studies.length);
 for(const [topics,title,keys,body,task] of g.studies){
   assert(title&&body&&task&&keys);
   for(const topic of topics.split(' ')){
     assert(!studies.has(topic),'Duplicate note for '+topic);
     studies.set(topic,keys);
   }
 }
 assert.equal(studies.size,g.items.length);
 for(const s of g.items){
   assert(s.id&&s.title&&s.why&&s.watch&&s.limit&&s.prompt&&s.fields.length>=3&&!ids.has(s.id),s.id);
   ids.add(s.id);
   for(const [label,min,max,d,step,unit,hint,options] of s.fields){
     assert(label&&min<max&&min<=d&&d<=max&&step>0,s.id+' '+label);
     if(studios.includes(name)){
       const position=(d-min)/step;
       assert(Math.abs(position-Math.round(position))<1e-6,'Unrepresentable slider default '+s.id+' '+label);
     }
     if(options)assert(options.length===max+1,s.id+' '+label);
   }
   assert(studies.has(s.id),'Missing research note for '+s.id);
   for(const key of (s.refs+' '+studies.get(s.id)).split(/\s+/)){
     const [label,url]=g.sources[key];
     assert(label&&new URL(url).protocol.startsWith('http'),s.id+' '+key);
     refs.add(url);sources.add(url)
   }
 }
 for(const [a,b] of g.pairs)assert(ids.has(a)&&ids.has(b),a+' '+b);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 for(const [,file] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(file.startsWith('#'))assert(ids.has(file.slice(1))||html.includes('id="'+file.slice(1)+'"'),name+' '+file);
   else if(/^https:\/\//.test(file))assert(new URL(file).hostname,file);
   else assert(fs.existsSync(path.resolve(dir,file.split(/[?#]/)[0])),file);
 }
 for(const item of g.items)if(item.intent){
   assert(item.related?.length && item.related.every(id=>id!==item.id && ids.has(id)),item.id);
   assert.equal(item.fields.at(-1)[0],'Debug overlay');
   assert.equal(item.fields.at(-1)[3],1);
 }
 console.log(name,g.items.length,'topics',g.studies.length,'research notes',refs.size,'sources',g.pairs.length,'pairs');
}
console.log(sources.size,'unique source links');
