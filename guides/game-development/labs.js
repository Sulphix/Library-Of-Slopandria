const labs=new Map()
function lab(section,positions,spec){
 for(const pos of positions){
   const key=section+'-'+pos
   if(labs.has(key))throw Error('Two examples for '+key)
   labs.set(key,spec)
 }
}
function labFor(page){return labs.get(page.section+'-'+page.position)}
