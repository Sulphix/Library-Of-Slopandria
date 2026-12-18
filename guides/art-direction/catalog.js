'use strict';
const styles=[],families=new Map();
let prelude='';
function addGLSL(name,glsl){prelude=glsl}
function addStyles(group,sources,rows){
  if(!families.has(group))families.set(group,[]);
  for(const [id,title,keys,why,watch,limit,prompt,fields,body,mode='base'] of rows){
    if(styles.some(s=>s.id===id))throw Error('Repeated style '+id);
    const refs=keys.trim().split(/\s+/).map(key=>sources[key]);
    const entry={id,title,group,refs,why,watch,limit,prompt,fields,body,prelude,mode,values:fields.map(f=>f[1]),strength:100};
    families.get(group).push(entry);
    styles.push(entry);
  }
}
