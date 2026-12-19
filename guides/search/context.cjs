// Optional local BGE encoder. Only setup.cjs contacts the model repository.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const home=path.resolve(__dirname,'../../.slopandria');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const revision='ea104dacec62c0de699686887e3f920caeb4f3e3';
const files={
  'encoder.onnx':['onnx/model_quantized.onnx','6c9c6101a956d62dfb5e7190c538226c0c5bb9cb27b651234b6df063ee7dbfe4'],
  'encoder.json':['tokenizer.json','d241a60d5e8f04cc1b2b3e9ef7a4921b27bf526d9f6050ab90f9267a1f9e5c66']
};
const size=384,limit=256;
const version=sha(JSON.stringify([revision,files,size,limit,'wasm-cls-l2-v1']));
const cacheFile=path.join(home,'topics.json');
const readAsset=name=>{
  const data=fs.readFileSync(path.join(home,name));
  if(sha(data)!==files[name][1])throw Error('Incorrect '+name+' checksum');
  return data;
};
function save(file,data){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const tmp=file+'.'+crypto.randomUUID()+'.tmp';
  try{
    fs.writeFileSync(tmp,data,{flag:'wx'});
    fs.renameSync(tmp,file);
  }finally{fs.rmSync(tmp,{force:true})}
}

async function encoder(){
  const ort=require('onnxruntime-web/wasm');
  ort.env.wasm.numThreads=1;
  const {Tokenizer}=require('@huggingface/tokenizers');
  const tokenizer=new Tokenizer(JSON.parse(readAsset('encoder.json')),{});
  const session=await ort.InferenceSession.create(readAsset('encoder.onnx'),{
    executionProviders:['wasm']
  });
  async function encode(strings){
    // WordPiece input includes [CLS] and [SEP]. Keep the final separator on truncation.
    const rows=strings.map(text=>{
      const ids=tokenizer.encode(text).ids;
      return ids.length<=limit?ids:ids.slice(0,limit-1).concat(ids.at(-1));
    });
    const width=Math.max(...rows.map(row=>row.length)),shape=[rows.length,width];
    const ids=new BigInt64Array(rows.length*width),mask=new BigInt64Array(ids.length);
    rows.forEach((row,i)=>{
      ids.set(row.map(BigInt),i*width);
      mask.fill(1n,i*width,i*width+row.length);
    });
    const tensor=data=>new ort.Tensor('int64',data,shape);
    const {last_hidden_state:out}=await session.run({
      input_ids:tensor(ids),attention_mask:tensor(mask),token_type_ids:tensor(new BigInt64Array(ids.length))
    });
    return rows.map((_,i)=>{
      const start=i*width*size;
      const v=out.data.slice(start,start+size);
      const norm=Math.hypot(...v);
      if(!Number.isFinite(norm)||!norm||v.length!==size)throw Error('Invalid BGE embedding');
      for(let j=0;j<size;j++)v[j]/=norm;
      return v;
    });
  }
  return {encode,release:()=>session.release()};
}

function documentText(t){
  return [t.title,t.group,t.guide].join(' — ')+'. '+[t.why,t.apply,t.limit,t.watch].filter(Boolean).join(' ');
}
function readCache(file){
  try{
    const {format,rows,digest}=JSON.parse(fs.readFileSync(file,'utf8'));
    if(format!==version||sha(JSON.stringify(rows))!==digest)return new Map();
    return new Map(rows.map(([key,hash,base64])=>{
      const bytes=Buffer.from(base64,'base64');
      if(bytes.length!==4*size)throw Error('Bad vector length');
      return [key,{hash,vector:new Float32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))}];
    }));
  }catch{return new Map()}
}
// A fresh catalog snapshot is used on every CLI invocation. A cache miss or
// corruption can only cost a rebuild. No user prompts enter the cache.
async function update(topics,model,file=cacheFile){
  const cache=readCache(file),pending=[],items=topics.map(t=>{
    const text=documentText(t),hash=sha(text),entry=cache.get(t.key);
    const item={key:t.key,text,hash,vector:entry?.hash===hash?entry.vector:null};
    if(!item.vector)pending.push(item);
    cache.delete(t.key);
    return item;
  });
  for(let i=0;i<pending.length;i+=16){
    const part=pending.slice(i,i+16);
    const vectors=await model.encode(part.map(t=>t.text));
    part.forEach((item,j)=>item.vector=vectors[j]);
  }
  let saved=true;
  if(pending.length||cache.size){
    const rows=items.map(({key,hash,vector})=>[key,hash,Buffer.from(vector.buffer,vector.byteOffset,vector.byteLength).toString('base64')]);
    try{save(file,JSON.stringify({format:version,rows,digest:sha(JSON.stringify(rows))}))}
    catch{saved=false} // Read-only checkout. The live vectors are still usable.
  }
  return {items,changed:pending.length,removed:cache.size,saved};
}
function nearest(items,query){
  return items.map(({key,vector})=>{
    let score=0;
    for(let i=0;i<size;i++)score+=vector[i]*query[i];
    return {key,score};
  }).sort((a,b)=>b.score-a.score).slice(0,10);
}
module.exports={home,files,revision,cacheFile,sha,readAsset,save,encoder,update,nearest};
