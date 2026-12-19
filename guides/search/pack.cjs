// Maintenance only. Convert the pinned safetensors table to signed int8 rows.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=process.argv[2];
if(!dir)throw Error('Pass the folder containing model.safetensors and tokenizer.json');
const read=name=>fs.readFileSync(path.join(dir,name));
const data=read('model.safetensors');
if(crypto.createHash('sha256').update(data).digest('hex')!=='f65d0f325faadc1e121c319e2faa41170d3fa07d8c89abd48ca5358d9a223de2')
  throw Error('Unexpected Potion model revision');
const tokenizer=read('tokenizer.json');
if(crypto.createHash('sha256').update(tokenizer).digest('hex')!=='e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50')
  throw Error('Unexpected tokenizer revision');
const {vocab}=JSON.parse(tokenizer).model;
const start=8+data.readUInt32LE(0);
const {shape:[rows,dim],data_offsets:[offset]}=JSON.parse(data.subarray(8,start)).embeddings;
const words=Object.keys(vocab).sort((a,b)=>vocab[a]-vocab[b]);
if(words.length!==rows||words.some((w,i)=>vocab[w]!==i))throw Error('Tokenizer mismatch');
const header=Buffer.from(JSON.stringify({dim,words}));
const output=Buffer.alloc(4+header.length+rows*(4+dim));
output.writeUInt32LE(header.length);
header.copy(output,4);
for(let i=0;i<rows;i++){
  const row=Array.from({length:dim},(_,j)=>data.readFloatLE(start+offset+4*(i*dim+j)));
  const scale=Math.max(...row.map(Math.abs))/127||1;
  const p=4+header.length+i*(4+dim);
  output.writeFloatLE(scale,p);
  row.forEach((v,j)=>output.writeInt8(Math.round(v/scale),p+4+j));
}
fs.writeFileSync(path.join(__dirname,'potion.bin'),output);
