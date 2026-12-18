// A section's worked example stays at its original URL. Terms have independent URLs.
const chapters = catalog.map(({area,terms},i)=>({
 area, terms, example:lessons[i], entries:[], drawings:[]
}))
function register(section,sources,rows){
 const chapter=chapters[section-1]
 chapter.entries=rows.map(([term,why,limit,prompt,key],i)=>({
   id:chapter.example.id+'-'+term.toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
   area:chapter.area, section, position:i+1,term,why,limit,prompt,source:sources[key]
 }))
}
function art(section,lines){
 chapters[section-1].drawings=lines.trim().split(/\r?\n/).map(line=>{
   const halves=line.split(/\s+[>|]\s+/).map(part=>{
     const [icon,...words]=part.trim().split(/\s+/)
     return {icon,caption:words.join(' ')}
   })
   return {halves,contrast:line.includes('|')}
 })
}

function assemble(){
 const pages=[]
 for(const [i,chapter] of chapters.entries()){
   const {example,entries,drawings}=chapter
   example.section=i+1
   example.position=0
   pages.push(example)
   entries.forEach((entry,j)=>{
     entry.drawing=drawings[j]
     pages.push(entry)
   })
 }
 return pages
}

function normalize(str){
 return str.toLowerCase().replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').trim()
}

function prepareSearch(page) {
 const name=normalize(page.term)
 const synonyms=normalize(aliases[page.term]||'')
 const view=comparisonFor(page)
 const heading=normalize([page.area,page.question,...(view?.labels||[])].join(' '))
 const body=normalize([page.why,page.limit,view?.cue,page.prompt,view?'':page.drawing?.halves.map(x=>x.caption).join(' ')].join(' '))
 return {name,synonyms,heading,all:[name,synonyms,heading,body].join(' ')}
}
function score({name,synonyms,heading,all},query){
 if(name===query) return 0
 if((' '+name+' ').includes(' '+query+' ')) return 1
 if((' '+synonyms+' ').includes(' '+query+' ')) return 2
 if(name.includes(query)||name.replaceAll(' ','').includes(query.replaceAll(' ',''))) return 3
 if(synonyms.includes(query)) return 4
 if(heading.includes(query)) return 5
 if(all.includes(query)) return 6
 if(query.split(' ').every(word=>all.includes(word))) return 7
 return Infinity
}
