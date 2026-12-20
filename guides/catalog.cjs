// Read the actual lesson definitions in the order used by each offline page.
// As with the render checks, run only in a trusted checkout. No saved browser data.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const read = file => fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const slug = /^[a-z0-9][a-z0-9_-]*$/;
const labels = new Map([
  ['art-direction','Art direction'], ['architecture','Architecture'], ['ui-ux','UI & UX'],
  ['game-ai','Game AI'], ['combat','Combat'], ['character-design','Character design'],
  ['economy','Economies'], ['typography','Typography'], ['interiors','Interiors'],
  ['narrative','Narrative'], ['terrain-and-maps','Terrain & maps'], ['game-development','Game development'],
  ...require('./studios.cjs')
]);
const engine = {window:{}};
vm.runInNewContext(read(path.join(__dirname,'skill.js')),engine);
const skill = engine.window.guideSkill;

function discover(root=__dirname) {
  const home=read(path.join(root,'..','index.html'));
  const order=[...home.matchAll(/href=["']guides\/([^/]+)\/index\.html["']/g)].map(m=>m[1]);
  const ids=fs.readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()&&slug.test(d.name))
    .map(d=>d.name).filter(id=>fs.existsSync(path.join(root,id,'index.html'))||
      fs.readdirSync(path.join(root,id)).some(name=>/^[a-z0-9][a-z0-9_-]*\.md$/.test(name)));
  const rank=id=>order.includes(id)?order.indexOf(id):order.length;
  return ids.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));
}

// Excerpt the demo itself. Keep dependencies explicit and long listings out of a card.
function example(id,g,t){
  if(t.code)return t.code;
  const models={
    networking:{'Local input':'commands','Late inputs':'turn','Input scheduling':'playout',
      'Delivery policies':'deliver','Three clocks':'clocks','Snapshot budgets':'cost','Replication filters':'replicate'},
    vehicles:{'Spring and damper':'response','Aerodynamic balance':'aero',
      'Gearing and power':'gear','Powertrain architecture':'drive'}
  };
  const name=models[id]?.[t.group];
  const fn=name?g.models?.[name]:t.run;
  if(typeof fn!=='function')return;
  let source=fn.toString();
  if(source.length>2400)return;
  if(name&&source.startsWith(name+'('))source='function '+source;
  else if(!source.startsWith('function '))source='const '+(name||'run')+' = '+source+';';
  return 'Demo excerpt from guides/'+id+'/ (may use local helpers).\n\n```js\n'+source+'\n```';
}

function definitions(root,id,html) {
  const context=vm.createContext({window:{}});
  const run=expression=>vm.runInContext(expression,context);
  // Ignore shared navigation and browser-only render loops. Added lesson scripts
  // are discovered from the page, including extensions of a pre-existing guide.
  const scripts=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"'?#]+)\.js(?:[?#][^"']*)?["']/gi)];
  for(const [,file] of scripts){
    if(file.startsWith('../')&&!['../workbench/atlas','../game-development/vendor/three.min'].includes(file))continue;
    if(['guide','player','renderer'].includes(file))continue;
    if(id==='art-direction'&&['scene','studio'].includes(file))continue;
    if(!/^([a-z0-9_-]+\/)*[a-z0-9_.-]+$/i.test(file)&&!file.startsWith('../'))continue;
    const filename=path.join(root,id,file+'.js');
    vm.runInContext(read(filename),context,{filename});
  }
  const notes=context.window.lessonNotes||{};
  if(id==='art-direction'){
    const {styles,artPrompt,defaultView:[x,y,zoom,sun]}=run('({styles,artPrompt,defaultView})');
    const deg=n=>(n*180/Math.PI).toFixed(1)+'°';
    return styles.map(t=>({
    ...notes[t.id],
    topic:{...t,verify:t.verify||notes[t.id]?.verify,prompt:artPrompt(t),
      code:'Shader body using the studio’s uniforms and helpers.\n\n```glsl\n'+t.body+'\n```'},
    tags:t.aliases,settings:[...t.fields.map(([label,value,hint])=>[label,value+'%',hint]),
      ['Sun direction',sun+'°'],['Camera offset',deg(x)+' horizontal, '+deg(y)+' vertical, zoom '+zoom.toFixed(2)+'×']]
    }));
  }
  if(id==='terrain-and-maps'){
    const {topics,controls,pairs,sources,firstSeed}=run('({topics,firstSeed,controls:{...reliefControls,...layoutControls,...dungeonControls},pairs,sources})');
    return topics.map(t=>({
      ...notes[t.id],
      topic:{...t,verify:t.verify||notes[t.id]?.verify,group:t.chapter.title,cue:pairs[t.pair].cue,refs:t.links.map(k=>sources[k])},
      tags:t.question,controls:controls[t.id]||controls[t.pair],
      settings:[['Seed',firstSeed],...(controls[t.id]||controls[t.pair]).map(([,label,,, ,value,hint])=>{
        const unit=label.match(/\((%|°|px|cells)\)$/)?.[1];
        return [label.replace(/ \([^)]*\)$/,''),value+(unit==='%'||unit==='°'?unit:unit==='px'?' px':unit==='cells'?(value===1?' cell':' cells'):''),hint];
      })]
    }));
  }
  if(id==='game-development'){
    const {pages,aliases,labFor}=run('({pages:assemble(),aliases,labFor})');
    return pages.map(t=>{
      const lab=labFor(t);
      return {
        ...notes[t.id],
        topic:{...t,verify:t.verify||notes[t.id]?.verify,group:t.position?t.area:t.area+' · Worked example',cue:lab?.cue||t.cue,refs:[t.source]},
        tags:[aliases[t.term],t.question].filter(Boolean).join(' '),
        controls:lab?.fields||[],settings:(lab?.fields||[]).map(([,label,,,,value,unit])=>[label,value+(unit&&!/^[%°×]/.test(unit.trim())?' ':'')+(unit||'').trim()])
      };
    });
  }
  const g=context.window.guide;
  assert(g?.items?.length, id+' must register window.guide.items in a data script');
  const studies=new Map();
  for(const note of g.studies||[])for(const key of note[0].split(' '))studies.set(key,note);
  return g.items.map(t=>{
    const [,heading,keys,evidence,experiment]=studies.get(t.id)||[];
    const refs=Array.isArray(t.refs)?t.refs:[...new Set([t.refs,keys].filter(Boolean).join(' ').split(/\s+/).filter(Boolean))]
      .map(k=>g.sources[k]);
    const values=t.fields?.map(f=>f[3])||[];
    const inactive=g.inactive?.(t,values)||{};
    return {
      question:g.problems?.find(p=>p.item.id===t.id)?.question,
      topic:{...t,refs,code:example(id,g,t),verify:t.verify||skill.checks?.[id]||experiment},
      tags:[heading,t.aliases].filter(Boolean).join(' '), entry:t.entry,
      note:evidence,experiment,settings:(t.fields||[]).flatMap((f,i)=>inactive[i]?[]:
        [[f[0],g.format?.(f,values[i])??f[7]?.[values[i]]??(values[i]+(f[5]||'')),f[6]]])
    };
  });
}

// A small Markdown guide can use one file per topic, without a JS engine.
// Fenced code belongs inside a section and can contain its own headings.
function markdown(root,id) {
  const dir=path.join(root,id);
  const names=fs.readdirSync(dir).filter(name=>/^[a-z0-9][a-z0-9_-]*\.md$/.test(name)).sort();
  return names.map(file=>{
    const text=read(path.join(dir,file));
    const sections={};
    let part='intro',fence='',title;
    for(const line of text.split('\n')){
      const heading=!fence&&line.match(/^(#{1,2})\s+(.+)/);
      if(heading){
        if(heading[1]==='#'&&!title)title=heading[2].trim();
        else part=heading[2].trim().toLowerCase();
        continue;
      }
      const marker=line.match(/^ *(`{3,}|~{3,})/);
      if(marker)fence=fence?(marker[1].startsWith(fence)?'':fence):marker[1];
      sections[part]=(sections[part]||'')+line+'\n';
    }
    const get=(...names)=>names.map(k=>sections[k]?.trim()).find(Boolean);
    const refs=[...text.matchAll(/\[([^\]]+)\]\(<?(https?:\/\/[^)>\s]+)>?\)/g)].map(m=>[m[1],m[2]]);
    return {file,tags:get('keywords','aliases','intro'),topic:{
      id:file.slice(0,-3),title,group:get('group')||'Reference',refs,
      why:get('why','why it works','why it happens'),limit:get('limit','where it breaks down','limits'),
      prompt:get('apply','how to ask for it'),verify:get('check','verify','try it'),
      watch:get('watch','what to notice'),code:get('implementation','code')
    }};
  });
}
function loadGuide(id,root=__dirname){
  assert(slug.test(id),'Invalid guide name');
  const index=path.join(root,id,'index.html');
  const html=fs.existsSync(index)?read(index):'';
  const fallback=id.replace(/[-_]/g,' ').replace(/(^| )\w/g,c=>c.toUpperCase());
  const title=html.match(/<title>(.*?)<\/title>/i)?.[1].split(' · Library Of Slopandria')[0].replaceAll('&amp;','&')||fallback;
  const label=html.match(/data-label=["']([^"']+)["']/)?.[1].replaceAll('&amp;','&')||labels.get(id)||title;
  const entries=html?definitions(root,id,html):markdown(root,id);
  const unique=new Set();
  const topics=entries.map(({topic,settings=[],tags='',entry='',note,experiment,file,question,controls})=>{
    const key=id+'/'+topic.id;
    assert(slug.test(topic.id)&&topic.id&&!unique.has(topic.id),'Missing or duplicate topic '+key);
    unique.add(topic.id);
    assert(topic.group,key+' missing group');
    for(const field of ['why','prompt'])assert(topic[field]?.trim(),key+' missing '+field);
    const ref=skill.reference(id,topic);
    for(const field of ['title','limit','check'])assert(ref[field]?.trim(),key+' missing '+field);
    const link='guides/'+id+'/'+(file||'index.html#'+topic.id);
    return {key,id:topic.id,guide:title,group:topic.group,tags,entry,question,...ref,link,settings,controls,
      note,experiment,code:topic.code,topic};
  });
  assert(topics.length,'Empty guide '+id);
  return {id,label,title,topics,html:!!html};
}
function catalog(root=__dirname){
  return discover(root).map(id=>loadGuide(id,root));
}
module.exports={discover,loadGuide,catalog,skill};
