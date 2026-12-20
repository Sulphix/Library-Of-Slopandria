// Standalone, offline regression checks for the actual sound generators.
// Run with node guides/sound-design/check.cjs. No hardware audio is involved.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
global.window={};
for(const name of require('../studio-files.cjs')('sound-design'))require(path.join(__dirname,'..',name+'.js'));
const s=window.synth,g=window.guide;
const byId=id=>g.items.find(i=>i.id===id);
const defaults=t=>t.fields.map(f=>f[3]);
const rendered=(id,changes={})=>{
  const t=byId(id);
  assert(t,id);
  const values=Object.assign(defaults(t),changes);
  return s.render(t,values);
};
const pcm=(...a)=>rendered(...a).pcm;
function near(actual,wanted,tolerance=1e-6){
  assert(Math.abs(actual-wanted)<=tolerance,actual+' should be within '+tolerance+' of '+wanted);
}
function rms(a,start=0,end=s.seconds){
  const first=Math.round(start*s.sr),last=Math.round(end*s.sr);
  let u=0;
  for(let i=first;i<last;i++)u+=a[i]**2;
  return Math.sqrt(u/(last-first));
}
function distance(a,b){
  let squared=0;
  for(let i=0;i<a.length;i++)squared+=(a[i]-b[i])**2;
  return Math.sqrt(squared/a.length);
}
// Independent, single-frequency projection over the steady one-second section.
function strength(a,hz){
  let x=0,y=0;
  for(let i=s.sr/4;i<5*s.sr/4;i++){
    const t=2*Math.PI*hz*i/s.sr;
    x+=a[i]*Math.cos(t);y+=a[i]*Math.sin(t);
  }
  return 2*Math.hypot(x,y)/s.sr;
}
const checks=new Set(),ids=new Set(),urls=new Set();
function inspect(t,values){
  const clip=s.render(t,values);
  if(checks.has(clip.key))return clip.pcm;
  checks.add(clip.key);
  const y=clip.pcm;
  assert.equal(y.length,2*24000);
  assert.equal(s.sr,24000);
  let peak=0;
  for(let i=0;i<y.length;i++)peak=Math.max(peak,Math.abs(y[i]));
  near(peak,10**(-18/20),1e-7);
  near(y[0],0);
  near(y.at(-1),0);
  near(clip.rms,rms(y));
  assert(clip.rms>1e-5,t.id+' should produce a usable signal');
  assert(clip.summary.length&&(!/NaN|undefined|Infinity/.test(clip.summary)),clip.key);
  for(const time of [clip.probe??.23,...(clip.marks||[])]){
    assert(time>=0&&time<=2+1e-6,t.id+' time '+time+' is outside the clip');
  }
  return y;
}
let active=0,skipped=0;
const rand=s.seed(400);
for(const t of g.items){
  assert(!ids.has(t.id),t.id);
  ids.add(t.id);
  const v=defaults(t),inactive=g.inactive(t,v);
  assert.equal(t.run,s.sources.get(t.bank));
  assert(t.verify&&t.prompt&&t.why&&t.limit&&t.watch,t.id);
  const refs=t.refs.split(' ');
  for(const key of refs){
    const [label,url]=g.sources[key];
    assert(label);
    assert.equal(new URL(url).protocol,'https:');
    urls.add(url);
  }
  assert(t.fields.length>=3,t.id);
  const baseline=inspect(t,v);
  // Compare defaults with a second build using reset random generators.
  const second=s.sources.get(t.bank)(...v);
  assert.deepEqual(second.summary,s.render(t,v).summary);
  for(const [i,f] of t.fields.entries()){
    const [label,min,max,value,step]=f;
    const context=t.id+' / '+label;
    assert(max>min&&value>=min&&value<=max&&step>0,context);
    near((value-min)/step,Math.round((value-min)/step));
    near((max-min)/step,Math.round((max-min)/step));
    const a=inspect(t,v.with(i,min)),b=inspect(t,v.with(i,max));
    if(inactive[i]){
      skipped++;
      assert.equal(distance(a,b),0,context+' should be inactive');
    }else{
      active++;
      assert(distance(a,b)>1e-5,context+' must change the rendered signal');
    }
  }
  for(const position of [0,1,null]){
    const corner=t.fields.map(([label,lo,hi,value,step],i)=>
      i===0?value:position===0?lo:position===1?hi:lo+Math.round(rand()*(hi-lo)/step)*step);
    inspect(t,corner);
  }
  if(t.variants?.length>1)for(const id of t.variants){
    const alt=byId(id),choices=v.with(0,alt.fields[0][3]);
    assert.equal(g.preview(t,choices).id,id);
    if(id!==t.id)assert(distance(baseline,inspect(t,choices))>1e-5,t.id+' and '+id+' must differ');
  }
}
assert.equal(g.problems.length,g.pairs.length);
assert.equal(g.studies.length,s.sources.size);
for(const pair of g.pairs){
  const after=byId(pair[1]),values=defaults(after);
  const earlier=g.pairValues(pair,values);
  assert(distance(inspect(earlier.item,earlier.values),inspect(after,values))>1e-5,pair[2]);
}
assert.equal(new Set(g.problems.map(q=>q.question)).size,g.problems.length);
for(const {question} of g.problems)assert(question.endsWith('?'));
for(const [id,freqs,wanted] of [
  ['sine',[220,440,660],[1,0,0]],
  ['square',[220,440,660],[1,0,1/3]],
  ['triangle',[220,440,660],[1,0,1/9]],
  ['saw',[220,440,660],[1,.5,1/3]],
  ['missing-fundamental',[320,160,480],[1,0,2/3]],
  ['audio-am',[700,525,875],[1,.5,.5]],
  ['ring-modulation',[525,700,875],[1,0,1]],
  ['upper-sideband',[875,700,525],[1,0,0]],
  ['lower-sideband',[525,700,875],[1,0,0]],
  ['second-harmonic-shaper',[380,190,570],[1,0,0]],
  ['third-harmonic-shaper',[570,190,380],[1,0,0]]
]){
  const y=pcm(id,id.endsWith('shaper')?{2:100}:{});
  const base=strength(y,freqs[0]);
  assert(base>.001,id+' expected component missing');
  freqs.forEach((f,i)=>near(strength(y,f)/base,wanted[i],.001));
}
const a=Float64Array.from({length:512},(_,i)=>Math.sin(i*.142));
const copy=a.slice(),im=new Float64Array(a.length);
s.fft(a,im);s.fft(a,im,true);
for(let i=0;i<a.length;i++){near(a[i],copy[i],1e-11);near(im[i],0,1e-11)}
const known=s.fill(t=>.32*s.tone(750*t));
near(s.analyzer(2048)(known,.7)[64],.32);
assert.equal(s.slice({pcm:known},.7).peak,750);
const env=t=>s.adsr(t,.125,.25,.5,.25,1.25);
for(const [at,value] of [[0,0],[.0625,.5],[.125,1],[.375,.5],[1.25,.5],[1.375,.25],[1.5,0]])near(env(at),value);
for(let pool=3;pool<=6;pool++){
  const noRepeat=s.sequence(2,pool,30,19),deck=s.sequence(3,pool,pool*5,19);
  assert(noRepeat.every((v,i)=>!i||v!==noRepeat[i-1]));
  for(let i=0;i<deck.length;i+=pool)assert.equal(new Set(deck.slice(i,i+pool)).size,pool);
  assert.deepEqual(noRepeat,s.sequence(2,pool,30,19));
}
for(const mode of [0,1,2]){
  const {voices,skips}=s.allocate(mode,2,120,.95);
  assert.equal(voices.length+skips.length,10);
  assert.equal(skips.length===0,mode!==0);
  for(const {start} of voices)assert(voices.filter(v=>v.start<=start&&v.end>start+1e-8).length<=2);
}
assert(s.allocate(1,2,120,.95).voices[0].end<s.allocate(2,2,120,.95).voices[0].end);
assert.deepEqual(s.heldNotes(0).map(k=>k.chosen),[0,7,-5,7,0,null]);
assert.deepEqual(s.heldNotes(1).map(k=>k.chosen),[0,7,0,null]);
assert.deepEqual(s.heldNotes(2).map(k=>k.chosen),[0,-5,0,null]);
assert(rms(pcm('choke-group'),.64,.86)<.1*rms(pcm('hat-overlap'),.64,.86));
near(rendered('loop-boundary',{1:610,2:300}).marks.at(-1),.9);
near(rendered('loop-boundary',{1:590,2:300}).marks.at(-1),.6);
near(distance(pcm('loop-keyoff',{1:600}),pcm('loop-boundary',{1:600})),0);
const first=pcm('rain').slice();
for(const t of g.items.slice(0,12))inspect(t,defaults(t));
assert.equal(distance(pcm('rain'),first),0);
const wav=Buffer.from(s.wav(first));
assert.equal(wav.toString('ascii',0,4),'RIFF');
assert.equal(wav.toString('ascii',8,16),'WAVEfmt ');
assert.equal(wav.readUInt32LE(4),wav.length-8);
assert.equal(wav.readUInt16LE(20),1);
assert.equal(wav.readUInt16LE(22),1);
assert.equal(wav.readUInt32LE(24),24000);
assert.equal(wav.readUInt16LE(34),16);
assert.equal(wav.toString('ascii',36,40),'data');
assert.equal(wav.readUInt32LE(40),first.length*2);
for(let i=0;i<first.length;i++)near(wav.readInt16LE(44+2*i)/32767,first[i],.50001/32767);
console.log(g.items.length+' lessons, '+g.studies.length+' models, '+urls.size+' distinct linked readings');
console.log(active+' active controls, '+skipped+' explained inactive controls, '+checks.size+' distinct clips');
console.log('Spectral, envelope, voice, event, reproducibility and PCM export checks passed.');
