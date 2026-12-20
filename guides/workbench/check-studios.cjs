// Run from the repository root with node guides/workbench/check-studios.cjs.
// Numeric and state-machine checks complement the browser's ?check pixel tests.
const assert=require('node:assert/strict');
const files=require('../studio-files.cjs');
const list=require('../studios.cjs');
global.window={};
const models={};
const defaults=s=>s.fields.map(f=>f[3]);
const close=(a,b,tolerance=1e-8)=>assert(Math.abs(a-b)<=tolerance, a+' vs '+b);
const row=(g,id)=>g.items.find(r=>r.id===id);
let lessons=0,controls=0;
for(const [id] of list){
  for(const file of files(id))require('../'+file+'.js');
  const g=models[id]=window.guide;
  const questions=g.problems;
  assert.equal(new Set(questions.map(q=>q.item.group)).size,g.studies.length);
  for(const {item,question} of questions){
    assert(question.endsWith('?')&&item.aliases.includes(question));
  }
  for(const pair of g.pairs){
    const target=row(g,pair[1]),v=defaults(target);
    const {item,values}=g.pairValues(pair,v);
    assert.equal(g.preview(item,values).id,pair[0],pair[2]);
    assert.equal(item.chapter,target.chapter,pair[2]);
    assert.equal(values.filter((n,j)=>n!==v[j]).length,pair[0]==='gear-reduction'?2:1,pair[2]);
    assert.notEqual(values,v);
  }
  for(const item of g.items){
    lessons++;controls+=item.fields.length;
    const values=defaults(item);
    assert.equal(g.preview(item,values),item,id+'/'+item.id+' should start on its own lesson');
    assert.equal(new Set(item.fields.map(f=>f[0])).size,values.length,'Duplicate field in '+item.id);
    for(const variant of item.variants||[]){
      const sibling=row(g,variant),v=values.slice();v[0]=sibling.fields[0][3];
      assert.equal(g.preview(item,v),sibling,item.id+' → '+variant);
      assert.equal(sibling.group,item.group);
    }
    if(g.timeline){
      const timeline=g.timeline(item,values);
      if(timeline==null)assert(g.motion&&!g.motion(item),id+'/'+item.id+' needs a playback bar');
      else assert(timeline&&timeline.step>0&&timeline.length>=timeline.step&&timeline.length<=30,id+'/'+item.id);
    }
  }
}
console.log(lessons+' studio lessons and '+controls+' field definitions · default and alternate topics agree');
{
  const g=models.fashion;
  assert.deepEqual(g.fit(90,96,6),{delta:6,extra:0,extension:0});
  assert.equal(g.fit(90,116,6).extra,20);
  close(g.fit(90,81,6).extension,100/9);
  for(const [a,id] of [[0,'straight'],[45,'bias'],[90,'crossgrain']])
    assert.equal(g.preview(row(g,'straight'),[a,0,20]).id,id);
  const mail=row(g,'mail');
  assert.equal(g.preview(mail,[3,25,40,15]).id,'scale');
  assert.equal(g.preview(mail,[2,25,40,15]).id,'plate');
  console.log('Fashion · ease, grain and four armor options verified');
}
{
  const g=models.vehicles,m=g.models;
  for(const z of [0,.1,.6,.95,1,1.05,1.5,2]){
    close(m.response(0,7,z),1);
    // Compare the closed form to independently integrated displacement and velocity.
    let x=1,u=0;
    for(let i=0;i<20000;i++){
      u+=(-49*x-2*z*7*u)*.0001;x+=u*.0001;
      if(i%100===0)close(x,m.response((i+1)*.0001,7,z),.0015);
    }
  }
  for(const speed of [20,45,95,110]){
    const a=m.aero(speed,1.3,36,.48,2),b=m.aero(speed*2,1.3,36,.48,2);
    close(a.F+a.R,a.force);close(b.drag/a.drag,4);close(b.force/a.force,4);close(b.drag*2*speed/(a.drag*speed),8);
  }
  for(let a=12;a<=48;a+=2)for(let b=12;b<=48;b+=2)for(const e of [60,85,100]){
    const r=m.gear(a,b,1200,80,e);
    close(r.rpmOut*b,1200*a);
    close(r.torqueOut*r.rpmOut*Math.PI/30000,r.powerOut);
    close(r.powerOut/r.input,e/100);
  }
  for(const mode of [0,1,2])for(const brake of [0,1])for(const demand of [10,55,100])for(const cap of [0,25,60]){
    const p=m.drive(mode,brake,demand,cap,85);
    close(p.motor+p.engine+p.brakes,demand);
    close(brake?p.battery:p.motor,(brake?p.motor:p.battery)*.85);
    if(!mode)assert.equal(p.motor,0);
    if(brake)assert(p.motor<=cap);
  }
  console.log('Vehicles · suspension, drag, load split, torque and conversion energy verified');
}
{
  const g=models.networking,m=g.models;
  let cases=0;
  for(let turn=3;turn<=10;turn++)for(let d=1;d<=8;d++)for(let history=0;history<=10;history++)for(let n=0;n<23;n++){
    const r=m.turn(2,d,turn,history,n),canRepair=n>=turn+d&&history>=d;
    assert.equal(r.replayed,canRepair?d:0);
    assert.equal(r.shown,n<=turn? n : canRepair?2*turn-n:n<=turn+d?n:2*(turn+d)-n);
    assert(r.states.length<=history);cases++;
  }
  for(let delay=0;delay<=300;delay+=10)for(let reject=0;reject<=10;reject++){
    const r=m.commands(2,delay,reject,120,2400);
    assert.equal(r.shown,10-Number(reject>0));assert.equal(r.server,r.shown);assert.equal(r.pending.length,0);
    const mid=m.commands(2,delay,reject,120,550);
    assert.deepEqual(mid.pending.map(c=>c.seq),Array.from({length:mid.sent-mid.ack},(_,j)=>mid.ack+1+j));
    assert.equal(mid.shown,mid.confirmed+mid.pending.length);
  }
  for(let planned=0;planned<=7;planned++)for(let travel=0;travel<=5;travel++)for(let jitter=0;jitter<=6;jitter++)for(let window=0;window<=8;window++){
    const p=m.playout([planned,travel,jitter,window],26);
    assert.equal(p.run.length,16);assert.equal(p.x,p.inputs.reduce((n,q)=>n+q.move,0));
    assert(p.run.every(e=>!e.predicted&&e.used===e.move));
  }
  for(let loss=0;loss<=9;loss++){
    const p=m.deliver([2,200,loss,350,500],1649);
    assert.deepEqual(p.delivered,[1,2,3,4,5,6,7,8,9]);assert.equal(p.queue.size,0);
    const fresh=m.deliver([1,60,loss,350,500],1649);
    assert(fresh.delivered.every((a,j)=>!j||fresh.delivered[j-1]<a));
  }
  for(let ms=0;ms<2500;ms+=5){
    const sample=m.clocks([60,20,90,72],ms);
    assert(sample.display<=sample.packet+1e-6&&sample.packet<=sample.frame+1e-6);
    assert(sample.tick<=ms+1e-6&&sample.frame<=ms+1e-6);
    const q=m.cost([5,50,20,10,5],ms);
    assert(Math.abs(q.at-q.decoded)<=q.halfStep+1e-8);
  }
  assert.equal(m.cost([12,100,20,10,5],0).bps,21760);
  assert(m.replicate([165,100,3,210],6).sent>0);
  assert.equal(m.replicate([165,100,3,210],5).sent,0);
  console.log('Networking · '+cases+' rollback states, input buffers, delivery, clocks and replication verified');
}
{
  const g=models.music;
  let scores=0;
  for(const s of g.items){
    const v=defaults(s);
    for(const values of [v,s.fields.map(f=>f[1]),s.fields.map(f=>f[2]),...s.fields.flatMap((f,i)=>{
      const options=f[7]?f[7].map((_,j)=>j):[f[1],f[2]];
      return options.map(n=>v.map((q,j)=>i===j?n:q));
    })]){
      const score=g.score(s,values);
      assert(score.notes.length);close(score.step*score.bpm,30);
      for(const [i,n] of score.notes.entries()){
        assert([n.x,n.w,n.v,n.attack,n.n].every(Number.isFinite));
        assert(n.x>=0&&n.w>0&&n.x+n.w<=score.length+1e-8,s.id+' note outside loop');
        assert(n.n>=0&&n.n<=127&&n.v>0&&n.attack<=n.w*.5);
        assert(!i||score.notes[i-1].x<=n.x);
      }
      scores++;
    }
  }
  const score=id=>g.score(row(g,id),defaults(row(g,id)));
  const straight=row(g,'pulse'),swing=defaults(straight);
  swing[0]=2;
  assert.deepEqual(g.score(straight,swing).notes,score('pulse').notes);
  Object.assign(swing,g.adjust(straight,0,swing));
  assert.equal(swing[2],35);
  assert(g.score(straight,swing).notes.some(n=>n.x===1.35));
  assert.equal(g.preview(straight,swing).id,'swing');
  const octaves=score('doubling').notes;
  for(const n of octaves.filter(n=>n.lane===0))assert(octaves.some(e=>e.lane===1&&e.x===n.x&&e.n===n.n-12));
  assert.deepEqual(score('three-two').notes.filter(n=>n.lane===0).map(e=>e.x),[0,2,4,6,8,10]);
  assert.deepEqual(score('three-two').notes.filter(n=>n.lane===1).map(e=>e.x),[0,3,6,9]);
  assert(score('syncopation').notes.some(e=>e.n===60&&e.x===1&&e.w>1));
  assert(score('suspension').notes.some(e=>e.n===65&&e.x<4&&e.x+e.w>4));
  console.log('Music · '+scores+' score variants, note bounds and phrase relationships verified');
}
{
  const g=models.mechanics;
  const game=id=>g.games[row(g,id).group];
  const risk=game('risk'),params=[25,5,100,8,7],trace=[0,0,1,0];
  const a=g.replay(risk,params,trace);
  assert.deepEqual(a,g.replay(risk,params,trace));
  assert.equal(a.draws,3);
  assert.equal(a.roll,g.replay(risk,[100,5,100,8,7],[0,0,0]).roll);
  assert.equal(g.replay(game('core-loop'),[2,6,0,4],[0,0,1]).blocked,1);
  assert.equal(g.replay(game('core-loop'),[2,6,0,4],[0,0,0,1]).built,1);
  const solo=g.replay(game('autonomy'),[3,8,1,0],[2,2,1,0]);
  assert.equal(solo.person,8);assert.equal(solo.blocked,1);
  for(let gap=1;gap<=8;gap++){
    const r=g.replay(game('firebreak'),[1,1,gap,2],Array(18).fill(0));
    assert(!r.grid.some(v=>v>0));assert.equal(r.grid.filter(v=>v===-2).length,9);
  }
  for(const id of ['asymmetric-roles','joint-goal','coordination']){
    const v=defaults(row(g,id));
    assert.equal(g.reach(v),v[0]);
  }
  assert(g.reach([12,3,1,4])<12);
  close(g.survival(20,5),.32768);
  function brute(v,left,level=0){
    if(!left)return 0;
    return Math.max(v[1]+level*v[2]+brute(v,left-1,level),level<v[3]?brute(v,left-1,level+1):0);
  }
  let plans=0,cascades=0;
  for(let n=2;n<=12;n++)for(let haul=1;haul<=9;haul++)for(let gain=0;gain<=6;gain++)for(let cap=1;cap<=5;cap++){
    const v=[n,haul,gain,cap];
    assert.equal(g.plan(v,n,0).total,brute(v,n));plans++;
  }
  for(let a=0;a<4;a++)for(let d=1;d<=12;d++)for(let k=0;k<3;k++)for(let i=0;i<2;i++){
    const r=g.replay(game('threshold'),[a,d,k],[i,3]);
    assert(!r.tiles.some(q=>q>=4));assert.equal(r.total,r.tiles.reduce((sum,n)=>sum+Math.max(n,0),0)+r.lost);cascades++;
  }
  console.log('Mechanics · '+plans+' plans, '+cascades+' cascades, replay, recovery and finish conditions verified');
}
{
  const g=models.frontend,white=[255,255,255];
  close(g.contrast([0,0,0],white),21);
  close(g.contrast(white,white),1);
  assert(g.contrast(white,[119,119,119])<4.5);
  assert(g.contrast(white,[118,118,118])>=4.5);
  assert.equal(g.preview(row(g,'auto-fit'),[500,190,20,2,3]).id,'fixed-grid');
  assert.equal(g.preview(row(g,'focal-point'),[1,440,1,100,50]).id,'contain');
  console.log('Frontend · sRGB luminance boundaries, grid and image modes verified');
}
{
  const g=models.illustration,s=row(g,'pressure');
  const v=defaults(s);v[1]=20;v[2]=100;v[4]=0;v[5]=50;
  const raw=[[20,75,.25],[70,75,1],[120,75,.5]];
  const stamped=g.stamps(raw,v);
  assert.equal(stamped.length,11);
  close(stamped[0][2],5);close(stamped[5][2],20);close(stamped.at(-1)[2],10);
  const constant=v.slice();constant[2]=0;
  assert(g.stamps(raw,constant).every(q=>q[2]===20));
  const spaced=v.slice();spaced[5]=100;
  assert.equal(g.stamps(raw,spaced).length,6);
  assert.deepEqual(g.stamps(raw,v),stamped);
  console.log('Illustration · stroke replay, pressure response and stamp spacing verified');
}
{
  const q=window.qaModels, fails=report=>report.rows.some(r=>r[3]===false);
  for(const item of models['game-testing'].items){
    const run=q[item.lab],args=defaults(item);
    const report=run(...args);
    assert.deepEqual(run(...args),report,item.id+' must replay deterministically');
    assert(report.rows.length && report.rows.length<=5,item.id+' report rows');
    assert(!/undefined|NaN/.test(JSON.stringify(report)),item.id+' missing result');
  }
  assert(!fails(q.run(0,0,6)) && !fails(q.run(1,0,6)));
  assert(!fails(q.run(2,0,3)) && fails(q.run(2,0,4)));
  assert.equal(q.run(2,0,6).game.outcome,'Blocked');
  assert(!fails(q.run(4,1,6)) && fails(q.run(4,2,6)));
  assert(!fails(q.shop(0,5,1)) && fails(q.shop(1,5,1)));
  assert(!fails(q.bounds(0,8,0)) && fails(q.bounds(1,8,0)));
  assert(!fails(q.coverage(1,1,0)) && fails(q.coverage(2,1,0)));
  assert(!fails(q.coverage(2,2,0)));
  assert.equal(q.generate(1,17,20).rows[1][1],10);
  assert.equal(q.maze(0,1,1).summary,'Search inconclusive');
  assert.equal(q.maze(0,1,100).summary,'No walkable path');
  assert.equal(q.maze(0,12,100).summary,'Exit reached');
  assert(fails(q.tick(0,10,120)) && !fails(q.tick(1,10,120)));
  assert(fails(q.save(0,1,0)) && !fails(q.save(1,1,0)));
  assert(fails(q.save(2,1,1)) && !fails(q.save(3,1,1)));
  assert(fails(q.net(2,80,4)) && !fails(q.net(3,80,4)));
  assert(!fails(q.frames(1,60,44)) && fails(q.frames(2,60,44)));
  assert.equal(q.endurance(1,20,0).plot.at(-1),95);
  assert.equal(q.load(2,100,100).plot.at(-1),0);
  assert(!fails(q.pixels(2,0,8)) && fails(q.pixels(2,1,8)));
  assert(fails(q.inputs(0,3,6)) && !fails(q.inputs(2,3,6)));
  assert(fails(q.access(0,9,105)) && !fails(q.access(1,9,105)));
  assert(fails(q.sound(0,0,5)) && !fails(q.sound(0,0,4)));
  assert.equal(q.matrix(1,4,7).rows[0][2],12);
  assert(fails(q.matrix(1,4,7)) && !fails(q.matrix(2,8,7)));
  assert(fails(q.session(2,2,1)) && !fails(q.session(2,2,0)));
  assert.equal(q.people(0,12,0).summary,q.people(0,12,3).summary);
  assert.deepEqual(q.people(0,12,0).rows.at(-1),q.people(0,12,3).rows.at(-1));
  assert.equal(q.funnel(1,200,10).rows.at(-1)[2],'8.0 points');
  assert.equal(q.release(1,10,5).rows[0][0],'Cloud save · 6 min');
  for(let i=1;i<=16;i++)assert.equal(q.triage(0,i,4).rows.at(-1)[2],i);
  assert(!fails(q.quest(0,0,8)) && fails(q.quest(0,2,8)) && fails(q.quest(1,1,8)));
  assert.equal(q.balance(1,20,7).plot.reduce((a,b)=>a+b),1000);
  assert.equal(q.pipeline(3,3,8).summary,'Incomplete suite');
  assert.equal(q.pipeline(3,3,20).summary,'Block release');
  console.log('Game testing · replay, assertions and expected outcomes across '+models['game-testing'].studies.length+' labs verified');
}

{
  const g=models.cinematography;
  for(const length of [24,52,84]){
    let x=-.67;
    for(let f=0;f<=144;f+=.5){
      const m=g.film.action(f,length);
      assert(m.x>=x-1e-8);
      x=m.x;
      m.hands.forEach(([px,py,pz],i)=>{
        const sign=i?-1:1;
        assert(Math.hypot(px+sign*1.108,py-1.285,pz-.216)<=.632);
        assert(Math.abs(px)>.98+.071||py>.988+.077,'Palm inside counter');
        if(m.u>0&&m.u<1&&(i?1-m.u:m.u)<=.28)close(m.x-px,sign*.285);
      });
    }
  }
  const frozen=(id,frame,v=defaults(row(g,id)))=>g.film.plan(row(g,id),v,frame/24);
  // A move changes the eye. A zoom changes the field angle. In combination
  // the exact projection at the target plane must match at every sample.
  const extent=s=>2*s.distance*Math.tan(s.fov*Math.PI/360);
  for(const id of ['zoom-in','dolly-in','dolly-zoom']){
    const start=frozen(id,0).shot;
    for(const frame of [24,48,72,96,143]){
      const shot=frozen(id,frame).shot;
      if(id==='zoom-in')assert.deepEqual(shot.eye,start.eye);
      else assert(shot.distance<start.distance);
      if(id==='dolly-in')close(shot.fov,start.fov);
      if(id==='dolly-zoom'){
        close(extent(shot),extent(start));
        assert(shot.fov>start.fov);
      }else assert(extent(shot)<extent(start));
    }
  }
  for(const [id,boundary] of [['straight-cut',72],['j-cut',54],['l-cut',90]]){
    for(let i=0;i<144;i++){
      const s=frozen(id,i);
      assert.equal(s.audio,Number(i>=boundary));
      assert.equal(s.shot.label,i<72?'Mira':'Teo');
      assert.equal(s.band[1].start,boundary);
      assert.equal(s.upper[1].start,72);
    }
    const item=row(g,id),v=defaults(item),s=g.film.plan(item,v,g.openPausedAt(item,v));
    if(id!=='straight-cut')assert.notEqual(s.audio,Number(s.f>=72));
  }
  for(const [mode,offset] of [[0,0],[1,16],[2,-16]]){
    const id=['match-action','ellipsis','overlap-time'][mode],v=defaults(row(g,id)),at=v[1];
    assert.equal(frozen(id,at).source-frozen(id,at-1).source,1+offset);
  }
  for(const [id,speed] of [['slow-motion',.5],['fast-motion',2],['freeze-frame',0],['reverse-motion',-1]]){
    assert.equal(frozen(id,72).source-frozen(id,71).source,speed);
  }
  assert(frozen('cross-line',71).shot.eye[2]*frozen('cross-line',72).shot.eye[2]<0);
  assert(frozen('shot-reverse',71).shot.eye[2]*frozen('shot-reverse',72).shot.eye[2]>0);
  for(const id of ['dissolve','dip-black','wipe']){
    const v=defaults(row(g,id)),s=frozen(id,v[1]);
    close(s.blend,.5);
    assert.deepEqual([s.shot.label,s.second.label],['Mira','Teo']);
  }
  let edits=0;
  for(let mode=0;mode<4;mode++)for(let d=-18;d<=18;d+=2)for(let len=36;len<=60;len+=2){
    const [a,b,c]=g.film.trim(mode,d,len);
    const start=72-len/2;
    assert.equal(a.start,0);
    assert.equal(a.end,b.start);
    assert.equal(b.end,c.start);
    assert.equal(c.end,144+(mode===0?d:0));
    assert.equal(b.start,start+(mode===2?0:d));
    assert.equal(b.end-b.start,len-(mode===1?d:0));
    assert.equal(b.source,start+([1,2].includes(mode)?d:0));
    assert.equal(c.source,start+len+(mode===3?d:0));
    assert([a,b,c].every(x=>x.end>x.start));
    edits++;
  }
  for(const item of g.items){
    for(const v of [defaults(item),item.fields.map(f=>f[1]),item.fields.map(f=>f[2])]){
      const n=Math.round(g.timeline(item,v).length*24);
      const opening=g.film.plan(item,v,0),marks=g.film.jumps(opening);
      let previous=-1;
      for(const [label,frame] of marks){
        assert(label && Number.isInteger(frame) && frame>=0 && frame<n && frame>previous,item.id+' jump '+label+' '+frame);
        assert.equal(g.film.plan(item,v,frame/24).f,frame);
        previous=frame;
      }
      if(opening.audio>=0){
        const {band,upper}=opening;
        const expected=[...new Set([band[1].start,upper[1].start])].sort((a,b)=>a-b);
        assert.deepEqual(Array.from(marks,m=>m[1]),expected,item.id+' audio/picture markers');
      }
      for(let f=0;f<n;f++){
        const s=g.film.plan(item,v,f/24);
        assert.equal(s.f,f);assert.equal(s.n,n);
        // Time skips use the spare animation after the main six seconds.
        const handle=s.filmGroup==='small-angle'&&v[0]===2?18:s.filmGroup==='match-action'&&v[0]===1?16:0;
        assert(s.source>=0&&s.source<144+handle,item.id+' source frame '+s.source);
        assert(s.shot.fov>0&&s.shot.fov<180);
        assert([...s.shot.eye,...s.shot.target,s.shot.distance,s.motion.x].every(Number.isFinite));
        for(const clips of [s.band,s.upper])if(clips.length){
          assert.equal(clips[0].start,0);
          for(const [i,clip] of clips.entries()){
            assert(clip.start<clip.end);
            if(i)assert.equal(clip.start,clips[i-1].end);
          }
          if(clips===s.band)assert.equal(clips.at(-1).end,n);
        }
      }
    }
  }
  console.log('Cinematography · projection, continuity, picture and audio frames, playback and '+edits+' trim combinations verified');
}

// Cross-check the visual controls against small, independently known cases.
{
  const {warpAbove}=models.fashion;
  for(let y=0;y<20;y++){
    const row=(mode,n)=>Array.from({length:n},(_,x)=>warpAbove(mode,x,y));
    assert.deepEqual(row(0,2),[!(y%2),!!(y%2)]);
    assert.equal(row(1,4).filter(Boolean).length,2);
    assert.equal(row(2,5).filter(Boolean).length,4);
    for(let x=0;x<20;x++){
      assert.equal(warpAbove(1,x,y),warpAbove(1,x+1,y+1));
      assert.equal(warpAbove(2,x,y),warpAbove(2,x+2,y+1));
    }
  }
  const {transfer,ramp}=models.vehicles.models;
  assert.deepEqual(transfer(0,.5,.5,2),[.375,.625]);
  assert.deepEqual(transfer(1,.5,.5,2),[.625,.375]);
  assert.deepEqual(transfer(2,.5,.5,2),[.625,.375]);
  close(ramp(1,24,260),2*ramp(0,24,130));
  close(ramp(0,24,80),ramp(2,24,80));
  assert(ramp(1,24,260)>ramp(1,24,300));
}
{
  const {timestamps,remaining,recover}=models.networking.models;
  for(const wait of [0,20,80]){
    assert.equal(timestamps(90,30,-12,wait).rtt,120);
    assert.equal(timestamps(90,30,-12,wait).estimate,18);
    assert.equal(timestamps(30,90,-12,wait).bias,-30);
    assert.equal(timestamps(60,60,-12,wait).bias,0);
  }
  for(const m of [0,1,2])close(remaining(m,80,100,100),[0,0,40][m]);
  assert.equal(recover(0,2,2,2).arrival[1],Infinity);
  assert.equal(recover(1,2,2,1).arrival[1],Infinity);
  assert.equal(recover(1,2,2,2).arrival[1],380);
  assert.equal(recover(2,2,2,1).arrival[1],440);
  const g=models.music;
  const score=id=>g.score(row(g,id),defaults(row(g,id))).notes;
  const canon=score('canon');
  for(const {x,n} of canon.filter(n=>!n.lane))assert(canon.some(e=>e.lane===1&&e.x===x+2&&e.n===n-12));
  for(const [id,index,pitch] of [['lydian',3,66],['mixolydian',6,70],['phrygian',1,61]]){
    assert.equal(score(id).filter(n=>!n.lane)[index].n,pitch);
  }
}
{
  const g=models.mechanics,board=g.games[row(g,'shuffle-bag').group];
  for(let seed=1;seed<=40;seed++)for(let n=3;n<=7;n++){
    const {list}=g.replay(board,[1,n,seed],Array(9).fill(1));
    for(let i=0;i<list.length;i+=n)assert.equal(new Set(list.slice(i,i+n)).size,Math.min(n,list.length-i));
    const blocked=g.replay(board,[2,n,seed],[]).list;
    assert(blocked.every((x,j)=>!j||x!==blocked[j-1]));
  }
  assert.deepEqual(g.diceCounts(0,6),[6,6,6,6,6,6]);
  assert.deepEqual(g.diceCounts(1,6),[1,3,5,7,9,11]);
  assert.deepEqual(g.diceCounts(2,6),[11,9,7,5,3,1]);
  const match=g.payoffs(2,2);
  assert(match.flat().every(([a,b])=>a+b===0));
  const game=g.games[row(g,'dilemma').group];
  assert.deepEqual(g.replay(game,[0,1,3],[1,0]).sum,[5,5]);
}
{
  const {projectBox,mixChannel}=models.illustration;
  for(let mode=0;mode<3;mode++){
    const {project,horizon}=projectBox(mode,6,.45);
    const [x0,y0]=project([0,0,0]),[x1]=project([0,1,0]);
    if(mode<2)close(x0,x1);else assert(Math.abs(x0-x1)>1e-4);
    close(project([0,0,1e8])[1],horizon,1e-4);
    if(mode)close(project([1e8,0,0])[1],horizon,1e-4);
    else close(project([1,0,0])[1],y0);
  }
  for(let i=0;i<=255;i++){
    const x=i/255;
    close(mixChannel(0,x,1),x);
    close(mixChannel(1,x,0),x);
    close(mixChannel(2,x,.5),x);
  }
}
{
  const q=window.qaModels,gaps=r=>r.rows.filter(a=>a[3]===false).length;
  assert.equal(gaps(q.logic(0,0,0)),0);
  assert.equal(gaps(q.logic(1,0,0)),3);
  assert.equal(gaps(q.logic(1,0,1)),0);
  assert.equal(gaps(q.logic(2,0,1)),1);
  assert.equal(gaps(q.logic(1,1,1)),2);
  assert.equal(gaps(q.logic(2,1,2)),0);
  assert.deepEqual(q.trace(1,2,90).rows.map(r=>r[2]),['10','39 ms','120 ms',1]);
  assert.deepEqual(q.trace(2,2,90).rows.map(r=>r[2]),['15 ms','8 ms','97 ms']);
  for(const [fault,results] of [[0,[0,1,0]],[1,[1,0,1]],[2,[0,0,1]]]){
    assert.deepEqual([0,1,2].map(m=>gaps(q.events(m,fault,5))),results);
  }
}
console.log('Weaves, loads, ramps, timestamps, corrections, message recovery, scales, canon, draws, dice, payoffs, projection, blends, MC/DC, traces and analytics passed');
