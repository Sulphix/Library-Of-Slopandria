// Additional chapters begin after the original post and the collision chapter.
// Keep each control group, measured comparison and evidence beside its lesson.
// check-3d.html can run the labs without loading the rest of the library.
const engineLab=(()=>{
 const sections=[]
 function chapter(section,id,area,fallback){
   const rows=[]
   sections.push({section,id,area,rows})
   return (key,term,source,lesson)=>{
     const position=rows.length
     const {question,vague,why,limit,prompt,note,experiment,verify,fields,pair,cue,duration}=lesson
     const [lo,hi,labelA,labelB,time=0]=pair
     const slug=key?id+'-'+key:id
     if((position===0)!==(key===''))throw Error('Missing opening example in '+area)
     rows.push({id:slug,key,term,area,section,position,question,vague,why,limit,prompt,source,verify,
       study:{note,experiment,verify},imagePair:{field:fields[0][0],lo,hi,time,labels:[labelA,labelB]}})
     lab(section,[position],{cue,duration,fields,key,draw:(c,p,t)=>fallback(c,key,p,t)})
   }
 }
 function publish(){
   for(const {section,area,rows} of sections){
     if(chapters.length!==section-1)throw Error('Expected section '+section)
     const [example,...entries]=rows
     chapters.push({area,extension:true,terms:entries.map(e=>e.term),example,entries,drawings:[]})
     for(const r of rows){
       window.lessonNotes[r.id]=r.study
       compare(section,[r.position],['a','b'].map(side=>r.id+'-'+side),r.imagePair.labels,labFor(r).cue)
     }
   }
 }
 function field(key,title,lo,hi,step,d,unit,hint){return [key,title,lo,hi,step,d,unit,hint]}
 function dial(key,title,d,hint){return field(key,title,0,1,1,d,'',hint)}
 function hud(c,left,right){
   c.save()
   c.fillStyle='#102e3a';c.fillRect(0,487,800,53)
   c.fillStyle='#ffc067';c.fillRect(20,503,5,21)
   c.font='600 23px "Segoe UI",sans-serif';c.textBaseline='middle'
   c.textAlign='left'; c.fillStyle='#fff9eb';c.fillText(left,37,513,384)
   c.textAlign='right';c.fillStyle='#a5e5d6';c.fillText(right,778,513,349)
   c.restore()
 }
 const rad=Math.PI/180
 const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
 return {sectionData:sections,chapter,publish,field,dial,hud,rad,clamp}
})()
