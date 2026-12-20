// Run with node guides/pixel-art/check.cjs. Checks the native pixels, separately
// from the shared browser's canvas/interaction tests in ?check.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const files=require('../studio-files.cjs')('pixel-art');
global.window={};
files.forEach(f=>require('../'+f));
const g=window.guide,p=g.pixel;
const {Raster,pal}=p;
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const on=im=>im.data.filter(Boolean).length;
const byId=id=>g.items.find(i=>i.id===id);
const defaults=it=>it.fields.map(f=>f[3]);
const same=(a,b)=>{assert.equal(a.w,b.w);assert.equal(a.h,b.h);assert.deepEqual(a.data,b.data)};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,file] of html.matchAll(/(?:src|href)="([^"?#]+)(?:[^"]*)"/g)){
  if(!file.startsWith('https:'))assert.ok(fs.existsSync(path.resolve(__dirname,file)),file);
}
assert.equal(g.items.length,new Set(g.items.map(it=>it.id)).size);
assert.equal(g.problems.length,new Set(g.problems.map(q=>q.question)).size);
assert.equal(g.problems.length,g.studies.length);
let samples=0;
function sample(it,v,t){
  const scene=it.build(...v,t),im=scene.image;
  const name=it.id+' '+v.join(',')+' tick '+t;
  assert.ok(im instanceof Raster&&im.w>0&&im.h>0&&im.w<=(scene.wide?666:412)&&im.h<=322,name);
  assert.equal(im.data.length,im.w*im.h,name);
  assert.ok(im.data.every(c=>c===null||/^#[0-9a-f]{6}$/i.test(c))&&on(im),name);
  samples++;
  return scene;
}
for(const it of g.items){
  const v=defaults(it);
  assert.ok(it.fields.length>=3&&it.why&&it.limit&&it.watch&&it.prompt&&it.verify,it.id);
  for(const key of it.refs.split(' '))assert.equal(new URL(g.sources[key][1]).protocol,'https:');
  assert.equal(g.preview(it,v),it);
  const scene=sample(it,v,0);
  if(it.clock){
    const ticks=it.clock(v);
    assert.ok(ticks>1&&ticks<=720&&Number.isInteger(ticks),it.id);
    assert.equal(g.timeline(it,v).length,ticks/24);
    let varies=false;
    for(const fraction of [.125,.25,.5,.75,.875]){
      const other=sample(it,v,Math.floor(ticks*fraction));
      if(other.image.data.some((c,i)=>c!==scene.image.data[i]))varies=true;
    }
    if(['trim-origin','trim-centered'].includes(it.id)){
      assert.equal(varies,false,'An incorrect crop anchor should erase the source motion');
      assert.notEqual(sample(it,v,ticks/2).measure,scene.measure);
    }else assert.ok(varies,it.id+' should animate');
  }
  for(const [i,[label,lo,hi,d,step]] of it.fields.entries()){
    assert.ok(lo<=d&&d<=hi&&step>0&&Number.isInteger((d-lo)/step),it.id+' '+label);
    for(const edge of [lo,hi]){
      const values=v.slice();values[i]=edge;
      sample(it,values,0);
      if(it.clock)sample(it,values,it.clock(values)-1);
    }
  }
  for(const edge of [1,2]){
    const values=it.fields.map((f,i)=>i?f[edge]:v[0]);
    sample(it,values,it.clock?it.clock(values)-1:0);
  }
}
for(const [a,b] of g.pairs){
  const before=byId(a),after=byId(b);
  assert.ok(before&&after&&before.group===after.group,a+' '+b);
}

// Pixel geometry and shading.
const diag=new Raster(2,2).line(0,0,1,1,pal.ink);
assert.equal(p.components(diag,pal.ink).length,2);
assert.equal(p.components(diag,pal.ink,p.eight).length,1);
assert.deepEqual(p.bayer4.flat().sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i));
for(const level of [0,.25,.5,.75,1]){
  const field={w:4,h:4,light:new Float64Array(16).fill(level)};
  const bright=p.quantize(0,{...field,light:new Float64Array(16).fill(1)},0).image.data[0];
  const count=p.quantize(2,field,0).image.data.filter(c=>c===bright).length;
  assert.equal(count,16*level);
}

// Blob diagonal gates, Wang edge/corner continuity, wrapping and half-offset.
const gated=Array.from({length:256},(_,i)=>p.gate(i));
assert.equal(new Set(gated).size,47);
for(const value of gated)assert.equal(p.gate(value),value);
for(const mode of [0,1,2])for(const seed of [1,3,8])for(let x=0;x<8;x++)for(let y=0;y<4;y++){
  function tile(a,b){
    const corners=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>p.cornerSet(seed,52,a+i,b+j));
    return p.wangTile(mode,corners,[0,1,2,3].map(d=>p.edgeSet(seed,52,a,b,d)));
  }
  const u=tile(x,y),r=tile(x+1,y),b=tile(x,y+1);
  same(u.crop(11,0,1,12),r.crop(0,0,1,12));
  same(u.crop(0,11,12,1),b.crop(0,0,12,1));
}
const tiled=p.scaleTile(0,0,0),wrapped=p.scaleTile(2,0,0);
same(p.repeat(tiled,2,2).crop(8,8,16,16),p.scaleTile(1,0,0));
assert.notEqual(tiled.get(15,15),wrapped.get(15,15));
assert.equal(p.depth(2,40,41).front,false);
assert.equal(p.depth(2,42,41).front,true);
assert.notEqual(p.screenX(0,.1,2.4),p.screenX(0,.6,2.4));
assert.equal(p.screenX(1,.1,2.4),p.screenX(1,.6,2.4));

// Sprite timing, atlas reconstruction and scalable panels.
for(let factor=1;factor<=3;factor++)for(let mode=0;mode<3;mode++)assert.equal(sum(p.schedule(mode,factor)),24*factor);
assert.deepEqual(p.tag(2),[0,1,2,3,4,3,2,1]);
for(let frame=0;frame<8;frame++)same(p.wave(frame,9),p.wave(frame+8,9));
for(const cols of [1,2,4])for(const border of [0,5])for(const gap of [0,1,4]){
  const {image,frames}=p.sheet(cols,gap,border,9);
  for(const [i,{x,y,w,h}] of frames.entries())same(image.crop(x,y,w,h),p.crab({phase:i,lift:i*3,blink:i===2}));
  const last=frames.at(-1);
  assert.equal(last.x+last.w,image.w-border);
  assert.equal(last.y+last.h,image.h-border);
}
for(const im of [p.crab(),new Raster(74,54).paste(p.crab(),17,8)]){
  const b=im.bounds(),tight=im.crop(b.x,b.y,b.w,b.h);
  same(new Raster(im.w,im.h).paste(tight,...p.trimOrigin(2,im,b)),im);
}
for(let n=23;n<112;n++)for(const m of [1,2,3])for(let x=0;x<n;x++){
  const i=p.patchCoordinate(m,x,n);
  if(x<6)assert.equal(i,x);
  else if(x>=n-6)assert.equal(i,20+x-n);
  else assert.ok(i>=6&&i<14);
}
const sprite=p.crab(),doubled=p.scale2x(sprite);
assert.equal(doubled.w,2*sprite.w);assert.equal(doubled.h,2*sprite.h);
assert.ok(doubled.data.every(c=>sprite.data.includes(c)));
p.resize(sprite,sprite.w*3,sprite.h*3).each((x,y,c)=>assert.equal(c,sprite.get(Math.floor(x/3),Math.floor(y/3))));
for(const [w,h] of [[152,105],[160,104],[128,96]]){
  const fit=p.fit(0,w,h);
  assert.equal(fit.W%64,0);assert.equal(fit.H%48,0);
  assert.ok(fit.W<=w&&fit.H<=h);
  const cover=p.fit(3,w,h);assert.ok(cover.W>=w&&cover.H>=h);
}

// Two-bit handheld graphics, coverage limits and object ordering.
for(const rows of p.motifs)assert.deepEqual(p.unpackTile(p.encodeTile(rows)),rows);
assert.deepEqual(p.encodeTile(['01230123']),[0x55,0x33]);
for(let i=0;i<256;i++){
  const bytes=Array.from({length:16},(_,k)=>(i+7*k)%256);
  assert.deepEqual(p.encodeTile(p.unpackTile(bytes)),bytes);
}
const all=p.flotilla(0,12,3,2),capped=p.flotilla(1,12,3,2),parked=p.flotilla(2,12,3,2);
assert.equal(all.loss,0);
assert.ok(capped.loss>parked.loss&&parked.loss>0);
assert.equal(Math.max(...capped.widths),14);
assert.equal(Math.max(...capped.rejected),4);
assert.equal(p.flotilla(1,12,8,2).loss,0);
const one={id:0,x:6,y:3},two={id:1,x:6,y:3};
same(p.clash([one,two],true),p.clash([one,two],false));
two.x--;
assert.notDeepEqual(p.clash([one,two],true).data,p.clash([one,two],false).data);

// Brush footprints, reflection/rotation symmetry, opacity and layer references.
assert.deepEqual([0,1,2,3].map(m=>on(p.paintMask(p.glass(),m,17,7,12))),[32,56,60,96]);
for(let inset=0;inset<=3;inset++)for(let h=1;h<=4;h++){
  const art=m=>p.ornament(m,inset,h,0).image;
  same(art(0),art(0).flip());
  const even=art(1).crop(0,0,30,31);same(even,even.flip());
  same(art(2),art(2).flip(true,true));
  const spin=art(3);same(spin,spin.map((x,y)=>spin.get(30-y,x)));
}
assert.equal(on(p.stripe(2,23,9,pal.lime,pal.cream).mask),on(sprite));
assert.ok(on(p.stripe(0,23,9,pal.lime,pal.cream).mask)>on(sprite));
for(const m of [0,1,2]){
  const a=p.sampleSource(m,14,20,1),b=p.sampleSource(m,14,80,1);
  assert.equal(a.picked!==b.picked,m===1);
}
console.log('Passed',samples,'native raster checks for',g.items.length,'lessons, plus model invariants.');
