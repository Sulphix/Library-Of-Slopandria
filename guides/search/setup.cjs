// Explicit one-time setup. Never download weights while looking up a topic.
'use strict';
const path=require('node:path'),fs=require('node:fs');
const {home,files,revision,sha,readAsset,save,encoder,update}=require('./context.cjs');
async function setup(){
  require.resolve('onnxruntime-web/wasm');
  require.resolve('@huggingface/tokenizers');
  for(const [name,[source,digest]] of Object.entries(files)){
    try{readAsset(name);continue}catch{}
    let data;
    if(process.argv[2])data=fs.readFileSync(path.join(process.argv[2],name));
    else{
      const response=await fetch('https://huggingface.co/Xenova/bge-small-en-v1.5/resolve/'+revision+'/'+source);
      if(!response.ok)throw Error('Could not fetch '+name+' (HTTP '+response.status+')');
      data=Buffer.from(await response.arrayBuffer());
    }
    if(sha(data)!==digest)throw Error('Incorrect checksum for '+name);
    save(path.join(home,name),data);
  }
  const model=await encoder();
  try{
    const {items,changed,removed,saved}=await update(require('../catalog.cjs').catalog().flatMap(g=>g.topics),model);
    console.log(items.length,'topics,',changed,'vectors built,',removed,'removed.',saved?'Cache ready.':'Could not save cache.');
    if(!saved)process.exitCode=1;
  }finally{await model.release()}
}
setup().catch(e=>{console.error(e.message);process.exitCode=1});
