// Run from the repository root with node guides/color/check.cjs.
// Numbers are independent of browser color management. No network or DOM needed.
'use strict';
const assert=require('node:assert/strict');
global.window={};
for(const file of require('../studio-files.cjs')('color'))require('../'+file+'.js');
const s=window.spectrum,{ops}=s;
const close=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol,a+' vs '+b);
const triple=(a,b,tol)=>a.forEach((v,i)=>close(v,b[i],tol));
const black=[0,0,0],white=[1,1,1],red=[1,0,0],blue=[0,0,1];
assert.equal(s.hex(s.interpolate(black,white,0)(.5)),'#808080');
assert.equal(s.hex(s.interpolate(black,white,1)(.5)),'#BCBCBC');
triple(s.ok(red),[.62795536,.22486306,.1258463],1e-7);
triple(s.lab(red),[54.29054,80.80493,69.89096],.00001);
triple(s.adapt(s.d65,s.d50)[0],[1.04792979,.02294687,-.05019227],1e-7);
for(const [id,p] of [[s.srgb,[.64,.33]],[s.p3,[.68,.32]],[s.rec,[.708,.292]]]){
  triple(s.mul(id,white),s.d65);
  triple(s.xy(s.mul(id,red)),p);
}
assert.equal(s.arc(320,45,'short'),85);
assert.equal(s.arc(320,45,'long'),-275);
assert.equal(s.arc(45,45,'long'),360);
assert.equal(s.arc(45,45,'down'),0);
triple(s.hsl(0,1,.5),red);
triple(s.hsv(240,1,1),blue);
triple(s.hwb(60,.5,.5),s.gray(.5));
for(let h=0;h<360;h+=4)for(let l=.05;l<1;l+=.1){
  const rgb=s.fit([l,.43,h]);
  assert(s.inside(rgb));
  const result=s.lch(rgb);
  close(l,result[0],.000003);close(s.arc(h,result[2],'short'),0,.0007);
  assert(!s.inside(s.unlch([l,result[1]+.0001,h])));
}
for(let n=0;n<256;n++){
  close(s.encode(s.decode(n/255)),n/255,2e-8);
  const c=s.gray(n/255);
  for(let i=0;i<5;i++)triple(ops.gray(i,100,100).pixel(c),c,1e-7);
  triple(ops.signal(0,0).pixel(c),c,1e-7);
  triple(ops.storage(0,0).pixel(c),c,1e-7);
}
close(ops.storage(1,0).pixel(black)[0],16/255);
close(ops.storage(1,0).pixel(white)[0],235/255);
close(s.luma(red),.2126);
close(s.luma(blue),.0722);
close(s.hlg(1/12),.5);close(s.hlg(1),1,1e-7);
close(s.pq(100),.5080784215);close(s.pq(1e4),1);
close(s.cc(.18),.41358840249244);
close(s.cct(.0078125),s.cc(.0078125));
close(s.cct(.18),s.cc(.18));close(s.cct(0),.0729055341958355);
assert(s.cc(0)<0&&s.cct(-.005)>0);
close(s.cc(.36)-s.cc(.18),1/17.52);
for(const mode of [0,1,2])for(const size of [3,7,17]){
  for(let i=0;i<size;i++){
    const x=s.unshape(mode,i/(size-1));
    close(s.approx(mode,size,x),s.encode(x));
  }
}
let colors=0,interior=0;
const input=[];
for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<8;k++){
  const c=[i/7,j/7,k/7];
  input.push(c);
  triple(s.unlab(s.lab(c)),c,1e-7);
  triple(s.unok(s.ok(c)),c,1e-7);
  triple(s.hsv(...s.toHsv(c)),c);
  triple(s.fromYcc(s.toYcc(c)),c);
  for(const z of [0,1])triple(s.convert(z,z,c),c);
  for(let op=0;op<4;op++)close(s.luma(ops.strength(op,65,100).pixel(c)),s.luma(c));
  for(const m of [0,1,2]){
    triple(ops.whites(m,0).pixel(c),c,1e-7);
    triple(ops.viewer(m,0,100).pixel(c),c,1e-7);
  }
  colors++;
}
for(const mode of [0,1,2,3]){
  const y=s.subsample(32,16,mode,input);
  y.forEach((v,i)=>{close(s.luma(v),s.luma(input[i]));if(mode===0)triple(v,input[i])});
  const bars=Array.from({length:16},(_,i)=>i%2?red:blue);
  const rows=Array.from({length:16},(_,i)=>i%8>=4?red:blue);
  const x=s.subsample(4,4,mode,bars),vertical=s.subsample(4,4,mode,rows);
  if(mode)assert(s.dist(bars[0],x[0])>.1);
  if(mode===2)assert(s.dist(rows[0],vertical[0])>.1);
  else triple(rows[0],vertical[0]);
}
for(const side of [2,3,7])for(let m=0;m<3;m++){
  const fn=s.cube(side,m);
  const affine=x=>[.5*x[1]+.2*x[2],1-x[0],.3+x[0]*.2+x[1]*.4];
  const check=s.cube(side,m,affine);
  for(let a=0;a<side;a++)for(let b=0;b<side;b++)for(let c=0;c<side;c++){
    const sample=[a,b,c].map(x=>x/(side-1));
    triple(fn(sample),s.look(sample));
  }
  if(m)for(const sample of input){triple(check(sample),affine(sample));interior++}
}
let probes=0;
for(const item of window.guide.items){
  if(!ops[item.view])continue;
  const defaults=item.fields.slice(0,-1).map(f=>f[3]);
  const configurations=[defaults];
  for(let j=1;j<defaults.length;j++)for(const value of item.fields[j].slice(1,3)){
    const v=defaults.slice();v[j]=value;configurations.push(v);
  }
  for(const values of configurations){
    const op=ops[item.view](...values);
    for(const [i,sample] of input.entries()){
      const rgb=op.pixel(sample.map(v=>Math.round(v*255)/255),i%s.W,i%s.H,i);
      assert(rgb.length===3&&rgb.every(Number.isFinite),item.id+' '+values);
      probes++;
    }
  }
}
console.log('Color ·',window.guide.items.length,'lessons,',colors,'round trips,',interior,'interpolated samples and',probes,'pixel operations passed');
