'use strict';
const styles=[],families=new Map();
const defaultView=[0,0,1,0];
const artPrompt=style=>style.prompt+(style.parallelView?
  ' Preserve the scene geometry, lighting and underlying motion.':style.secondView?
  ' Preserve the base composition and the scene’s underlying motion.':
  ' Keep the camera, layout and animation unchanged.');
let prelude='';
function addGLSL(name,glsl){prelude=glsl}
function addStyles(group,sources,rows){
  if(!families.has(group))families.set(group,[]);
  for(const [id,title,keys,why,watch,limit,prompt,fields,body,mode='base'] of rows){
    if(styles.some(s=>s.id===id))throw Error('Repeated style '+id);
    const refs=keys.trim().split(/\s+/).map(key=>sources[key]);
    const entry={id,title,group,refs,why,watch,limit,prompt,fields,body,prelude,mode,values:fields.map(f=>f[1]),strength:100};
    if(id==='cel')entry.aliases='cartoon shadows flat colors comic outline toon shading';
    families.get(group).push(entry);
    styles.push(entry);
  }
}
