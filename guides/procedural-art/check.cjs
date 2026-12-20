// Run from the checkout with node guides/procedural-art/check.cjs.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
global.window={};
require('../workbench/atlas.js');
for(const [,file] of fs.readFileSync(path.join(__dirname,'index.html'),'utf8').matchAll(/<script defer src="([a-z-]+)\.js"/g))
  if(file!=='renderer')require('./'+file+'.js');
const g=window.guide,p=window.patternLab;
const near=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' != '+y);
const rows=new Map(g.items.map(s=>[s.id,s]));
assert.equal(rows.size,g.items.length);
const make=(id,...args)=>rows.get(id).art.make(...args);
const run=(s,v)=>new Function('console',p.sampleCode(s,v)+'\nreturn '+(s.art.kind==='path'?'path':'sample'))({log(){}});
let fixtures=0,maxChars=0;
for(const item of g.items){
  const key=item.id;
  const defaults=item.fields.map(([label,lo,hi,value,step])=>{
    const n=(value-lo)/step;
    assert(lo<hi&&value>=lo&&value<=hi&&Math.abs(n-Math.round(n))<1e-8,key+' '+label+' default');
    const m=(hi-lo)/step;
    assert(Math.abs(m-Math.round(m))<1e-8,key+' '+label+' end');
    return value;
  });
  const path=item.art.kind==='path';
  assert(item.verify?.length>20&&item.prompt?.length>20&&item.watch?.length>14&&item.limit?.length>25,key);
  assert(item.code.includes(p.sampleCode(item)),key);
  assert(!/\b(undefined|NaN|\[object Object\])\b/.test([item.why,item.prompt,item.limit,item.watch,item.verify,item.code].join(' ')),key+' invalid wording');
  maxChars=Math.max(maxChars,item.code.length);
  const variants=[defaults];
  item.fields.slice(1,-1).forEach(([,a,b],i)=>{
    for(const n of [a,b]){const v=defaults.slice();v[i+1]=n;variants.push(v)}
  });
  for(const v of variants){
    const sample=item.art.make(...v.slice(1,-1));
    const standalone=run(item,v);
    for(let i=0;i<201;i++){
      const x=path?i/200:i===0?0:((17*i)%91)/22.75-2;
      const y=i===0?0:((i*13)%109)/54.5-1;
      const a=sample(x,y),b=standalone(x,y);
      assert((Array.isArray(a)?a:[a]).every(Number.isFinite),[key,v,i,a].join(' '));
      assert.deepEqual(a,b,key+' code sample');
    }
    fixtures++;
  }
}
console.log(rows.size,'topics in',g.studies.length,'studies ·',fixtures,'executable parameter sets · longest standalone card',maxChars,'characters');
const {fract,mod}=p.helpers;
near(fract(-.2),.8);near(mod(-6,4),2);
for(const t of [0,.5,1,1.5]){
  const n=make('box-stripes',180,0,t);
  for(const x of [-1.4,0,.03,.35,1.4])near(n(x,0),.5);
}
for(const k of ['triangle-wave','sine-wave']){
  const n=make(k,1,0,0);
  near(n(0,0),0);near(n(.5,0),1);near(n(1,0),0);
}
const u=make('linear-spiral',7,0);
near(u(.2,0),u(.2+2*Math.PI/35,0));
const v=make('log-spiral',7,0);
near(v(.6,0),v(.6*Math.exp(Math.PI/7),0));

// For exact distances test inside, outside and a corner. Constructive fields
// promise the sign at each sample, even where the magnitude can be a bound.
near(make('circle-sdf',50,0)(0,0),-.5);
near(make('box-sdf',50,0)(1.06,.9),.5);
near(make('round-box-sdf',50,0)(.76,0),0);
near(make('capsule-sdf',50,0)(1,0),0);
near(make('rhombus-sdf',50,0)(.8,0),0);
for(let i=-16;i<=16;i++)for(let j=-10;j<=10;j++){
  const x=i*.1,y=j*.1;
  const [a,b]=p.helpers.operands(78,61)(x,y);
  const A=a<0,B=b<0;
  if(Math.min(Math.abs(a),Math.abs(b))<1e-10)continue;
  for(const [id,expected] of [['sdf-union',A||B],['sdf-intersection',A&&B],['sdf-difference',A&&!B],['sdf-xor',A!==B]]){
    assert.equal(make(id,78,61)(x,y)<0,expected,id);
  }
}
near(make('polynomial-union',104,24)(0,0),-.06);
near(make('exponential-union',104,24)(0,0),-.24*Math.log(2));
near(make('field-shell',22,12)(0,.68),0);
near(make('field-shell',22,12)(0,.44),0);
near(make('field-outer-stroke',22,12)(0,.56),0);
near(make('field-inner-stroke',22,12)(0,.56),0);

const wallpaper=['p1','p2','pm','pg','cm','pmm','pmg','pgg','cmm','p4','p4m','p4g','p3','p3m1','p31m','p6','p6m'];
const dx=(a,b=0)=>(x,y)=>[x+a,y+b];
const flipY=(x,y)=>[x,-y],flipX=(x,y)=>[-x,y];
const turn=(n,a=0,b=0)=>(x,y)=>{
  const c=Math.cos(2*Math.PI/n),s=Math.sin(2*Math.PI/n);
  return [a+c*(x-a)-s*(y-b),b+s*(x-a)+c*(y-b)];
};
const checkSymmetry=(key,test,expected=true)=>{
  const sample=make(key,100,25,100);
  let largest=0;
  for(let i=0;i<1000;i++){
    const x=(i*127%991)/991*2-1,y=(i*23%311)/311*2-1;
    largest=Math.max(largest,Math.abs(sample(x,y)-sample(...test(x,y))));
  }
  assert.equal(largest<1e-7,expected,key+' · '+test.toString()+' · '+largest);
};
for(const id of wallpaper){
  const key='wall-'+id;
  const triangular=id.startsWith('p3')||id.startsWith('p6'),square=id.startsWith('p4');
  checkSymmetry(key,dx(1));
  checkSymmetry(key,dx(triangular?.5:0,triangular?Math.sqrt(3)/2:square?1:.78));
  checkSymmetry(key,turn(2),['p2','pmm','cmm','p4','p4m','p4g','p6','p6m'].includes(id));
  checkSymmetry(key,flipY,['pm','cm','pmm','pmg','cmm','p4m','p31m','p6m'].includes(id));
  checkSymmetry(key,flipX,['pmm','cmm','p4m','p3m1','p6m'].includes(id));
  if(triangular){
    checkSymmetry(key,turn(3,0,Math.sqrt(3)/3));
    checkSymmetry(key,turn(6),id.startsWith('p6'));
  }
  if(square)checkSymmetry(key,turn(4));
}
checkSymmetry('wall-pmg',(x,y)=>[-x,y+.39]);
checkSymmetry('wall-pgg',(x,y)=>[-x,y+.39]);
checkSymmetry('wall-pgg',(x,y)=>[x+.5,-y]);
checkSymmetry('wall-pg',(x,y)=>[x+.5,-y]);
checkSymmetry('wall-p4g',(x,y)=>[y+.5,x-.5]);
for(const key of ['wall-cm','wall-cmm'])checkSymmetry(key,dx(.5,.39));
const friezes=['translation','turn','upright-mirror','horizontal-mirror','glide','mirror-glide','double-mirror'];
for(const name of friezes){
  const key='border-'+name;
  checkSymmetry(key,dx(1));
  checkSymmetry(key,flipY,['horizontal-mirror','double-mirror'].includes(name));
  checkSymmetry(key,flipX,['upright-mirror','mirror-glide','double-mirror'].includes(name));
  checkSymmetry(key,(x,y)=>[x+.5,-y],['glide','mirror-glide'].includes(name));
  checkSymmetry(key,turn(2),['turn','double-mirror'].includes(name));
}
console.log('Analytic distances, field signs, 17 wallpaper groups and 7 frieze groups verified.');

// Square, triangular and staggered centers place a seam halfway between
// neighbors. Verify the complete repeat for every mixed vertex pattern.
const h=Math.sqrt(3)/2;
for(const [id,x,y] of [['square-tiling',1,0],['triangle-tiling',.5,h],['hexagon-tiling',.5,h],['truncated-square',0,1],['truncated-hex',-.5,h],['trihexagonal',-.5,h],['rhombitrihexagonal',-.5,h],['truncated-trihexagonal',-.5,h],['elongated-triangular',0,1+h],['snub-square',.5,.5],['snub-hexagon',2.5/Math.sqrt(7),h/Math.sqrt(7)]]){
  const n=make(id,100,10);
  for(let k=1;k<=103;k++){
    const a=fract(k*1.7456)-.5,b=fract(k*1.98671)-.5;
    near(n(a,b),n(a+x,b+y));
  }
}
near(make('hexagon-tiling',100,2)(.5,0),0);
near(make('hexagon-tiling',100,2)(.25,h/2),0);
near(make('triangle-tiling',100,2)(.25,h/2),0);
near(make('triangle-tiling',100,2)(.75,h/2),0);
// In one lattice unit the three shortest normals all describe neighbors.
for(let i=1;i<=200;i++){
  const a=fract(i*.61803)*4-2,b=fract(i*.44721)*2-1;
  const [x,y]=p.helpers.neighbor(a,b);
  for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)
    assert(Math.hypot(x,y)<=Math.hypot(a-j-k/2,b-k*h)+1e-8);
}
for(const id of ['truchet-arcs','truchet-regions','truchet-rails']){
  const n=make(id,1,17,50);
  for(let u=-3;u<=3;u++)for(let v=1;v<200;v++){
    const x=v/37-.8;
    near(n(u+1e-7,x),n(u-1e-7,x),1e-6);
    near(n(x,u+1e-7),n(x,u-1e-7),1e-6);
  }
}
console.log('Regular, mixed polygon and arc tilings verified.');
