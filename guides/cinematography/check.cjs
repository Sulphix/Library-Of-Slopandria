// Run from the repository root with node guides/cinematography/check.cjs.
// Tests the actual shot planner used in both renderers, including the frames
// immediately around the cuts. The browser's ?check covers the rendered image.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const file of require('../studio-files.cjs')('cinematography'))require('../'+file+'.js');
const g=window.guide;
const topics=new Map(g.items.map(item=>[item.id,item]));
const defaults=item=>item.fields.map(f=>f[3]);
const at=(id,f,v=defaults(topics.get(id)))=>g.film.plan(topics.get(id),v,f/24);
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' ≠ '+y);
assert.equal(topics.size,g.items.length);

function checkStrip(strip,length,id){
  if(!strip.length)return;
  let previous=0;
  for(const clip of strip){
    assert.equal(clip.start,previous,id);
    assert(Number.isInteger(clip.end)&&clip.end>previous,id);
    previous=clip.end;
  }
  assert.equal(previous,length,id);
}
function* values(item){
  const v=defaults(item);
  yield v;
  yield item.fields.map(f=>f[1]);
  yield item.fields.map((f,i)=>i?f[2]:v[0]);
  for(let i=1;i<v.length;i++){
    for(const edge of [1,2]){
      const variant=v.slice();
      variant[i]=item.fields[i][edge];
      yield variant;
    }
  }
}

let frames=0;
for(const item of g.items){
  const id=item.id;
  for(const v of values(item)){
    const n=Math.round(g.timeline(item,v).length*24),first=at(id,0,v);
    const focus=Math.round(24*g.openPausedAt(item,v));
    assert(focus>=0&&focus<n,id);
    let previous=-1;
    for(const [label,slot] of g.film.jumps(first)){
      assert(slot>previous&&slot<n&&label,id+' '+v+' '+label+' '+slot);
      previous=slot;
    }
    checkStrip(first.band,n,id);
    const original=['ripple-edit','insert-edit'].includes(item.filmGroup);
    checkStrip(first.upper,original?144:n,id);
    for(let f=0;f<n;f++){
      const s=at(id,f,v);
      assert.equal(s.f,f,id);assert.equal(s.n,n,id);
      for(const shot of [s.shot,s.second,s.nextView,s.extra].filter(Boolean)){
        assert([...shot.eye,...shot.target,shot.fov].every(Number.isFinite),id);
        assert(shot.fov>0&&shot.fov<180,id);
      }
      assert(Number.isFinite(s.source)&&Number.isFinite(s.motion.x),id);
      frames++;
    }
  }
}

// Camera position, direction of view and subject position are independent.
const flat=at('flat-staging',0),deep=at('depth-staging',0);
near(flat.motion.offsets[0][1],flat.motion.offsets[1][1]);
near(deep.motion.offsets[0][1]-deep.motion.offsets[1][1],2.57);
assert.equal(at('frame-within-frame',0).posts.length,4);
const panA=at('follow-pan',46),panB=at('follow-pan',98);
assert.deepEqual(panA.shot.eye,panB.shot.eye);
assert.notDeepEqual(panA.shot.target,panB.shot.target);
near(panA.shot.fov,panB.shot.fov);
for(const f of [31,57,72,98]){
  const follow=at('parallel-track',f);
  near(follow.shot.eye[0],follow.motion.x);
  near(follow.shot.target[0],follow.motion.x);
}
assert(at('anticipatory-move',72).shot.eye[0]>0);
near(at('matched-follow',72).shot.eye[0],0);
assert(at('reactive-reframe',72).shot.eye[0]<0);
assert.equal(at('wardrobe-continuity',23).motion.noScarf,undefined);
assert.equal(at('wardrobe-continuity',24).motion.noScarf,0);
near(at('prop-continuity',24).motion.turn,Math.PI/2);
assert.equal(at('neutral-shot',72).shot.hide,1);
assert.deepEqual(at('eye-trace',71).anchor,at('eye-trace',72).anchor);
near(at('eye-trace-shift',71).anchor[0]+at('eye-trace-shift',72).anchor[0],1);

// The context may change. The face is one held source image in every edit.
const held=at('kuleshov-effect',0);
for(const [index,name] of ['Clock','Parcel','Ferry'].entries()){
  const v=[2,index,48,110];
  assert.equal(at('kuleshov-effect',72,v).shot.label,name);
  for(const frame of [0,47,96,143]){
    const s=at('kuleshov-effect',frame,v);
    assert.equal(s.source,10);
    assert.deepEqual(s.shot,held.shot);assert.deepEqual(s.motion,held.motion);
  }
}
for(const [id,factor] of [['motion-bridge',1],['opposing-motion',-1],['motion-brake',.29]]){
  const a=at(id,71),b=at(id,72),c=at(id,73);
  near(b.travel-a.travel,a.speed);
  near(c.travel-b.travel,b.speed);
  near(b.speed,factor*a.speed);
}
assert.deepEqual([0,47,48,95,96,143].map(f=>at('reverse-chronology',f).source),[96,143,48,95,0,47]);
for(const count of [4,6,8]){
  for(const id of ['metric-edit','accelerating-cut','slowing-cut','alternating-lengths']){
    const s=at(id,0,[defaults(topics.get(id))[0],count,100,1]);
    const d=s.band.map(c=>c.end-c.start);
    assert.equal(d.length,count);
    assert.equal(d.reduce((a,b)=>a+b),144);
    if(id==='metric-edit')assert(d.every(f=>f===144/count));
    if(id==='accelerating-cut')assert(d.slice(1).every((f,i)=>f<d[i]));
    if(id==='slowing-cut')assert(d.slice(1).every((f,i)=>f>d[i]));
    if(id==='alternating-lengths')assert(d.slice(1).every((f,i)=>i%2?f>d[i]:f<d[i]));
  }
}

// Half-open ranges make the resume frame unambiguous in every track edit.
for(const [id,n,resume,source] of [
  ['insert-edit',176,90,58],['overwrite-edit',144,90,90],
  ['lift-edit',144,90,90],['extract-edit',112,58,90]
]){
  const s=at(id,resume);
  assert.equal(s.n,n);assert.equal(s.band.at(-1).start,resume);
  assert.equal(s.source,source);assert.equal(at(id,n-1).source,143);
}
assert.equal(typeof at('lift-edit',58).compose,'function');
assert.equal(at('lift-edit',90).compose,null);
for(const [id,start,end,source,rate] of [
  ['three-point-in',56,104,48,1],['backtimed-edit',40,88,48,1],
  ['source-in-edit',56,88,48,1],['source-out-edit',56,88,64,1],['fit-to-fill',56,88,48,1.5]
]){
  const s=at(id,start);
  assert.deepEqual([s.band[1].start,s.band[1].end],[start,end]);
  near(s.source,source);
  near(at(id,end-1).source,source+rate*(end-start-1));
  assert.equal(at(id,end).source,end);
}

// Handle requests must fit the available media or hold the nearest valid frame.
for(const [id,wa,wb] of [['center-transition',6,6],['start-transition',20,0],['end-transition',0,20]]){
  const s=at(id,72),[start,end]=s.span;
  assert.equal(s.wa,wa);assert.equal(s.wb,wb);
  assert.equal(at(id,start-1).blend,0);assert.equal(at(id,end).blend,1);
  let repeatsA=0,repeatsB=0;
  for(let f=start;f<end;f++){
    const t=at(id,f);
    assert(t.ta<=79&&t.tb>=64);
    if(t.ta!==f)repeatsA++;
    if(t.tb!==f)repeatsB++;
  }
  assert.equal(repeatsA,wa);assert.equal(repeatsB,wb);
}
assert.equal(at('frame-sampling',78).source,72);
const mix=at('frame-blending',78);
assert.deepEqual([mix.lo,mix.hi,mix.blend],[72,78,.5]);
assert.equal(at('subframe-render',78).source,75);
for(const [id,mid] of [['speed-ramp-up',58.5],['speed-ramp-down',85.5],['speed-burst',72],['speed-valley',72]]){
  near(at(id,72).source,mid);
  near(at(id,36).source,36);near(at(id,108).source,108);
  for(let f=36;f<108;f++)assert(at(id,f+1).source>=at(id,f).source,id);
}
for(const shift of [-14,3,14])for(const drift of [-18,0,18]){
  const anchor=44;
  for(const f of [0,anchor,72,132,143]){
    const raw=at('sync-offset',f,[0,shift,drift,anchor]);
    near(raw.adjusted-f,shift+drift*(f-anchor)/144);
    near(at('sync-marker',f,[1,shift,drift,anchor]).adjusted-f,drift*(f-anchor)/144);
    assert.equal(at('sync-drift',f,[2,shift,drift,anchor]).adjusted,f);
  }
}

// A portrait crop may follow the parcel but should never expose blank edges.
for(const f of [0,72,143]){
  near(at('center-cut',f).anchor,.5);
  near(at('fit-letterbox',f).anchor,.5);
  for(let k=0;k<4;k++){
    const s=at('pan-and-scan',f,[2,k,128,1]),radius=s.output/4.4;
    assert(s.anchor>=radius&&s.anchor<=1-radius);
    assert.equal(Math.sign(s.anchor-.5),Math.sign(s.motion.x));
  }
}
near(at('graphics-safe',0).margin,.05);near(at('action-safe',0).margin,.035);
for(const [id,end] of [['speech-boundary',66],['subtitle-tail',78],['shot-aware-caption',70]]){
  const s=at(id,66);
  assert.equal(s.voice,66);assert.equal(s.end,end);
  assert.equal(s.band[1].end,end);assert.equal(s.upper[0].end,72);
  assert.equal(at(id,65).cueTone,0);assert.equal(s.cueTone,-1);
}
assert.equal(at('shot-aware-caption',72,[2,72,6,1]).end,90);
for(const [id,gap] of [['caption-gap',8],['caption-chaining',2],['merged-cue',0]]){
  const s=at(id,72);
  assert.equal(s.empty,gap);
  assert.equal(s.upper[2].end-s.upper[2].start,8);
  assert.equal(s.cueTone,-1);
  assert.equal(at(id,78).cueTone,0);
}
console.log('Verified '+topics.size+' cinematography topics across '+frames+' frames and targeted cut, camera, sync and caption checks.');
