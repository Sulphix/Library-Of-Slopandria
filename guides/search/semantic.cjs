// Static wordpiece embeddings, entirely local. Each process embeds the current
// catalog in memory so edits never need a separate vector database rebuild.
'use strict';
const fs=require('node:fs'),path=require('node:path');
let cached;
function load(){
  if(cached)return cached;
  return cached=createEncoder(fs.readFileSync(path.join(__dirname,'potion.bin')));
}
function createEncoder(model){
  const view=new DataView(model.buffer,model.byteOffset,model.length);
  const start=4+view.getUint32(0,true);
  const {dim,words}=JSON.parse(new TextDecoder().decode(model.subarray(4,start)));
  if(dim!==256||start+(dim+4)*words.length!==model.length)throw Error('Bad embedding table');
  const ids=new Map(words.map((w,i)=>[w,i]));
  const bytes=new Int8Array(model.buffer,model.byteOffset,model.length);
  const cache=new Map();
  function word(token){
    if(cache.has(token))return cache.get(token);
    const vector=new Float32Array(dim);
    // Greedy longest-match WordPiece on normalized English words.
    if(token.length<=64)for(let from=0;from<token.length;){
      let end=token.length,id;
      while(end>from){
        id=ids.get((from?'##':'')+token.slice(from,end));
        if(id!==undefined)break;
        end--;
      }
      if(id===undefined)break;
      const p=start+id*(dim+4),scale=view.getFloat32(p,true);
      for(let j=0;j<dim;j++)vector[j]+=bytes[p+4+j]*scale;
      from=end;
    }
    cache.set(token,vector);
    return vector;
  }
  function encode(tokens){
    const vector=new Float32Array(dim);
    for(const token of tokens){
      const v=word(token);
      for(let j=0;j<dim;j++)vector[j]+=v[j];
    }
    let norm=0;
    for(let j=0;j<dim;j++)norm+=vector[j]*vector[j];
    norm=Math.sqrt(norm)||1;
    for(let j=0;j<dim;j++)vector[j]/=norm;
    return vector;
  }
  return encode;
}
function similarity(a,b){
  let dot=0;
  for(let i=0;i<a.length;i++)dot+=a[i]*b[i];
  return dot;
}
module.exports={load,similarity,createEncoder};
