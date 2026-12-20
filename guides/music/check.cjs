// Run with node guides/music/check.cjs. No DOM, network or audio device needed.
// The separate workbench browser suite exercises the rendered sound and canvas.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const script of require('../studio-files.cjs')('music'))require('../'+script+'.js');
const g=window.guide;
const item=id=>g.items.find(r=>r.id===id);
const defaults=s=>s.fields.map(f=>f[3]);
function score(id,...values){
  const s=item(id),v=defaults(s);
  values.forEach((value,i)=>v[i]=value);
  return g.score(s,v);
}
const lane=(q,i=0)=>q.notes.filter(e=>e.lane===i);
const starts=(q,i=0)=>lane(q,i).map(e=>e.x);
const pitches=q=>q.notes.map(e=>e.n);
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
function* settings(s){
  const d=defaults(s);
  yield d;
  yield s.fields.map(f=>f[1]);
  yield s.fields.map(f=>f[2]);
  for(const [i,[name,min,max,value,step]] of s.fields.entries()){
    assert(step>0&&min<=value&&value<=max,s.id+' '+name);
    close((value-min)/step,Math.round((value-min)/step));
    for(let x=min;x<=max+1e-8;x+=step)yield d.map((n,j)=>i===j?x:n);
  }
}
let count=0;
for(const s of g.items){
  for(const v of settings(s)){
    const q=g.score(s,v),msg=s.id+' '+JSON.stringify(v);
    assert(q.length>0&&q.notes.length>0&&q.step>0,msg);
    close(q.step,30/q.bpm);
    let at=0;
    for(const n of q.notes){
      assert([n.x,n.w,n.v,n.attack,n.n].every(Number.isFinite),msg);
      assert(n.x>=at&&n.w>0&&n.x+n.w<=q.length+1e-8,msg);
      assert(n.v>0&&n.n>=0&&n.n<=127&&n.attack>=0&&n.attack<=n.w*.5,msg);
      if(q.lanes)assert(q.lanes[n.lane],msg);
      if(n.hz!==undefined)assert(n.hz>0&&Number.isFinite(n.hz),msg);
      at=n.x;
    }
    const attacks=g.audio.attacks(q);
    assert.equal(attacks.reduce((n,a)=>n+a.notes.length,0),q.notes.length,msg);
    assert(attacks.every((a,i)=>!i||a.x>attacks[i-1].x),msg);
    count++;
  }
}

// Hearing a vertical interval must start both pitches together.
for(let d=1;d<=12;d++){
  const up=pitches(score('rising-interval',0,d));
  const down=pitches(score('falling-interval',1,d));
  assert.equal(up[1]-up[0],d);
  assert.equal(down[0]-down[1],d);
  assert(g.audio.attacks(score('harmonic-interval',2,d)).every(a=>a.notes.length===2));
}
assert.deepEqual(pitches(score('octave-transpose')),[60,64,72,76]);
const sub=score('tritone-substitution');
assert.deepEqual(lane(sub,1).map(e=>e.n).slice(-3),[50,49,48]);
assert.equal(sub.notes.find(e=>e.n===59&&e.x===6).spelling,'C♭4');
const susp=score('ninth-suspension');
assert(lane(susp)[0].w>4);
assert.deepEqual(starts(susp),[0,5.5]);
assert.deepEqual(starts(score('second-species')),[0,4,8,12,16]);
assert.deepEqual(starts(score('fourth-species')),[4,12,16]);
assert.deepEqual(starts(score('son-three-two')),[0,3,6,10,12]);
assert.deepEqual(starts(score('rumba-three-two')),[0,3,7,10,12]);
assert.deepEqual(starts(score('son-two-three')),[2,4,8,11,14]);
assert.deepEqual(starts(score('rumba-two-three')),[2,4,8,11,15]);
for(let k=2;k<=7;k++)for(let n=8;n<=20;n++){
  const hits=starts(score('euclidean-rhythm',0,k,n));
  const gaps=hits.map((h,i)=>(hits[i+1]??(hits[0]+n))-h);
  assert.equal(hits.length,k);
  assert(Math.max(...gaps)-Math.min(...gaps)<=1);
  const rotated=hits.map(t=>(t+1)%n).sort((a,b)=>a-b);
  assert.deepEqual(starts(score('rhythm-rotation',1,k,n)),rotated);
  const answers=starts(score('rhythm-complement',2,k,n),2);
  assert.equal(hits.length+answers.length,n);
  assert.equal(new Set(hits.concat(answers)).size,n);
}
const four=score('four-against-three');
assert.deepEqual(starts(four).slice(0,4),[0,1.5,3,4.5]);
assert.deepEqual(starts(four,1).slice(0,3),[0,2,4]);
assert.deepEqual(score('twelve-bar-blues').chords,'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 C7'.split(' '));
assert.equal(score('sixteen-bar-blues').chords.length,16);
const rondo=score('rondo');
for(const i of [8,16])assert.deepEqual(rondo.chords.slice(i,i+4),rondo.chords.slice(0,4));
const pc=n=>n%12;
for(let trans=0;trans<12;trans++)for(let register=0;register<2;register++){
  const row=m=>pitches(score('prime-row',m,trans,register)).map(pc);
  assert.equal(new Set(row(0)).size,12);
  assert.deepEqual(row(1),row(0).map(n=>(2*trans-n+12)%12));
  assert.deepEqual(row(2),row(0).reverse());
  assert.deepEqual(row(3),row(1).reverse());
}
for(const [i,hz] of [110,220,440].entries()){
  const just=score('just-intonation',1,i,0);
  assert.deepEqual(just.notes.map(e=>e.hz),[hz,hz*5/4,hz*3/2]);
  assert.equal(just.gap,0);
  for(let m=0;m<3;m++){
    const q=score('equal-temperament',m,i,2);
    close(q.gap,Math.abs(q.notes[1].hz-q.notes[0].hz));
    close(q.frequencies[1]/hz,[2**(1/3),5/4,81/64][m]);
  }
}
for(let event=.25;event<8;event+=.25){
  for(let m=0;m<4;m++){
    const q=score('immediate-cue',m,event);
    const markers=[event,Math.ceil(event),4*Math.ceil(event/4),event<=3?3:event<=7?7:11];
    assert.equal(q.length,24);
    assert.equal(q.event,event*2);
    assert.equal(q.response,markers[m]*2);
    assert.equal(starts(q,1)[0],q.response);
    assert.equal(starts(q,3)[0],q.event);
    close(q.wait,(markers[m]-event)*60/q.bpm);
  }
}
for(let amount=5;amount<=40;amount+=5){
  const q=score('rubato',3,amount);
  close(q.length,16);
  assert(q.slots[2]>2&&q.slots[5]<2);
  assert(score('accelerando',0,amount).length<16);
  assert(score('ritardando',1,amount).length>16);
}
const crescendo=score('crescendo'),decrescendo=score('decrescendo');
assert.deepEqual(starts(crescendo),starts(decrescendo));
crescendo.notes.forEach((e,i)=>close(e.v,decrescendo.notes[7-i].v));
close(20*Math.log10(crescendo.notes[0].v),-15);
for(const [i,d] of [2,7,9,14].entries()){
  const concert=[60,62,65,64];
  assert.deepEqual(pitches(score('written-to-sounding',0,i)).slice(4),concert.map(n=>n-d));
  assert.deepEqual(pitches(score('sounding-to-written',1,i)).slice(4),concert);
  assert.deepEqual(pitches(score('double-transposition',2,i)).slice(4),concert.map(n=>n+d));
}
console.log('Music passed.',g.items.length,'topics,',g.studies.length,'chapters,',count,'score configurations.');
