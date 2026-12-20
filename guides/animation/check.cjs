// Run node guides/animation/check.cjs. Checks the same poses used for drawing,
// including combined settings that single-slider browser checks cannot see.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
global.window={};
require('../workbench/atlas.js');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,file] of html.matchAll(/<script defer src="([a-z-]+\.js)"/g))require('./'+file);
const g=window.guide;
const {floor,distance,sole}=g.rig;
const lesson=id=>g.items.find(t=>t.id===id);
const defaults=t=>t.fields.map(f=>f[3]);
const plan=id=>g.plan(lesson(id),defaults(lesson(id)));
const samples=id=>plan(id).samples;
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b);
const tip=(s,i=1)=>s.actor.hands[i][2];
const epsilon=.00001;
let shots=0,poses=0;
const unreachable=new Set(['hard-ik-limit','stretch-ik','goal-retarget','body-compensation']);
for(const t of g.items){
  const [mode]=defaults(t);
  const variants=t.fields.slice(1,-1).reduce((rows,f)=>
    rows.flatMap(row=>[...new Set([f[1],f[3],f[2]])].map(x=>[...row,x])),[[mode]]);
  for(const settings of variants){
    try{
      const p=g.plan(t,[...settings,1]);
      shots++;
      assert.ok(p.marks.length>1&&p.focus>=0&&p.focus<p.n);
      for(const [i,[at]] of p.marks.entries()){
        assert.ok(at>=0&&at<p.n&&Number.isInteger(at));
        if(i)assert.ok(at>p.marks[i-1][0]);
      }
      const [scale,cx,cy,dx=252,dy=205]=p.camera||[1,252,205];
      for(const s of p.samples){
        poses++;
        // Keep the entire motion path inside the framed art.
        const x=(s.focus[0]-cx)*scale+dx,y=(s.focus[1]-cy)*scale+dy;
        assert.ok(x>=21&&x<=488&&y>=53&&y<=351);
        for(const z of [s.value,s.ref??s.value]){
          assert.ok(Number.isFinite(z)&&z>=p.min-epsilon&&z<=p.max+epsilon);
        }
        for(const actor of [s.actor,s.other].filter(Boolean)){
          assert.ok((actor.crown[1]-34-cy)*scale+dy>=53);
          for(const leg of actor.legs){
            near(distance(leg[0],leg[1]),56);
            near(distance(leg[1],leg[2]),54);
            near(leg.gap,0);
            for(const end of [-10,21])assert.ok(sole(leg,end)[1]<=floor+epsilon);
          }
          for(const hand of actor.hands){
            near(distance(hand[0],hand[1])*39/40,distance(hand[1],hand[2]));
            if(hand.gap>epsilon){
              assert.ok(unreachable.has(t.id));
              near(hand.gap,s.value);
            }
          }
        }
        if(['alternating-ascent','step-to','stair-descent'].includes(t.id)){
          const [mode,rise,run]=settings;
          for(const leg of s.actor.legs){
            for(const end of [-10,21]){
              const [x,y]=sole(leg,end);
              const step=Math.floor((x-143)/run+.5);
              const level=mode===2?253+step*rise:300-step*rise;
              assert.ok(y<=level+epsilon);
              if(leg.shoe.support)near(y,level);
            }
          }
        }
      }
    }catch(error){throw new Error(t.id+' '+settings+' '+error.message,{cause:error})}
  }
}

// Distinguish travel time, spacing, exposure and extrapolation.
for(const [id,q] of Object.entries({'even-spacing':50,'slow-out':25,'slow-in':75,'slow-both':50})){
  const a=samples(id);
  near(a[0].value,0);near(a[12].value,q);near(a[24].value,100);
}
for(const [i,id] of ['on-ones','on-twos','on-threes'].entries()){
  const a=samples(id);
  for(let f=0;f<=24;f++)near(a[f].value,a[f].ref===undefined?NaN:a[f-f%(i+1)].ref);
}
for(const [i,id] of ['constant-after','repeat-curve','cycle-offset','oscillate-curve'].entries()){
  const a=samples(id);
  for(let f=1;f<=14;f++)near(a[14+f].value,[30,a[f].value,30+a[f].value,a[14-f].value][i]);
}

// One prescribed flight, fixed horizontal speed and constant acceleration.
const jump=samples('ballistic-jump');
for(let f=25;f<44;f++){
  assert.equal(jump[f].contact,false);
  near(jump[f].focus[0]-jump[f-1].focus[0],156/20);
  near(jump[f+1].value-2*jump[f].value+jump[f-1].value,-8*54/400);
}
assert.ok(jump[24].contact&&jump[44].contact);
near(samples('transfer-first')[18].value,0);
assert.ok(samples('transfer-late')[18].value>20);
assert.ok(samples('double-support').some(s=>s.count===2));
assert.ok(samples('instant-exchange').every(s=>s.count===1));
assert.ok(samples('flight-phase').some(s=>s.count===0));
for(const s of samples('heel-to-toe'))for(const leg of s.actor.legs){
  if(!leg.shoe.support)continue;
  const [x,y]=sole(leg,leg.shoe.pivot);
  near(x,leg.shoe.x+leg.shoe.pivot);near(y,floor);
}
for(const id of ['matched-root','stride-warp','stance-slide']){
  const a=samples(id);
  for(let f=0;f<28*.6;f++)near(a[f].value-a[0].value,id==='stance-slide'?88*.25*f/28:0);
}
for(const id of ['area-squash','volume-squash']){
  for(const [f,s] of samples(id).entries()){
    const b=s.ball;
    near(b.thickness*b.ratio**(id==='area-squash'?1:2),1);
    if(f>=32)near(b.y+b.r*b.thickness,s.py);
  }
}

// The eye lead is relative to the head. Sound stays fixed in every retime.
const lead=samples('eye-lead')[13],follow=samples('head-lead')[13];
assert.ok(lead.value>lead.ref&&follow.value<follow.ref);
assert.ok(samples('coarticulation')[44].value<samples('viseme')[44].value);
const voice=plan('uniform-dialogue-shift'),audio=g.cueSamples(voice);
assert.equal(audio.length,voice.n*1000);
for(let f=0;f<voice.n;f++){
  const cue=voice.tones.some(t=>f>=t&&f<t+8);
  let peak=0;
  for(let j=f*1000;j<(f+1)*1000;j++)peak=Math.max(peak,Math.abs(audio[j]));
  assert.ok(cue?peak>.01&&peak<.161:peak===0);
}
for(const id of ['uniform-dialogue-shift','dialogue-drift','local-dialogue-edit']){
  const t=lesson(id),v=defaults(t);
  v[1]=0;
  const p=g.plan(t,v);
  assert.deepEqual(g.cueSamples(p),audio);
  for(const s of p.samples)near(s.value,s.ref);
}

// Switching spaces, synchronization and resampling.
for(const [id,a,b,jump] of [['match-ik',19,20,0],['unmatched-switch',19,20,20],
  ['parent-offset',13,14,0],['parent-snap',13,14,17]]){
  const s=samples(id);
  near(distance(s[a].focus,s[b].focus),jump);
}
const flip=samples('pole-flip');
assert.ok(flip[19].value*flip[20].value<0);
near(distance(tip(flip[19]),flip[19].target),0);
near(distance(tip(flip[20]),flip[20].target),0);
for(const id of ['sync-markers','arm-mask'])for(const s of samples(id))near(s.value,s.ref);
assert.ok(samples('normalized-sync').some(s=>Math.abs(s.value-s.ref)>5));
for(let span=3;span<=12;span++){
  const [regular,protect,adaptive]=[0,1,2].map(mode=>g.bake(mode,span,36));
  assert.equal(regular.keys.length,adaptive.keys.length);
  assert.ok(protect.keys.includes(19));
  for(const take of [regular,protect,adaptive]){
    for(const f of take.keys)near(take.sample(f).value,take.sample(f).ref);
  }
}
const travel=samples('frame-distance'),delta=samples('speed-difference');
for(let i=1;i<travel.length;i++){
  near(travel[i].value,distance(travel[i-1].focus,travel[i].focus));
  near(delta[i].value,travel[i].value-travel[i-1].value);
}
console.log('Animation checks passed for',g.items.length,'lessons,',shots,'settings and',poses,'poses.');
