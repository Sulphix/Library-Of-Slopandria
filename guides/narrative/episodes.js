// Short plays at the same harbor. A page is a pure function of settings and the
// accepted beats. The browser, comparison and route explorer all walk one graph.
(() => {
 'use strict';
 const g=window.guide;
 const count=(label,min,max,value)=>[label,min,max,value,1,''];
 const pick=(label,names,value=0)=>[label,0,names.length-1,value,1,'','',names];
 const act=(id,name,change,hint='',reason='',short=name)=>({id,name,change,hint,reason,short});
 const finish=(id,name,outcome,win,reply,patch={},hint='',reason='',short=name)=>({
   ...act(id,name,{...patch,at:'end',win,reply},hint,reason,short),outcome
 });
 const frame=(place,text,choices,stats,track,aside)=>({place,text,choices,stats,track,aside});
 const row=(names,turn)=>names.map((label,i)=>[label,i<turn?'done':i===turn?'now':'']);
 const meter=(n,max)=>'●'.repeat(n)+'○'.repeat(max-n);
 const clamp=(n,max)=>Math.min(max,Math.max(0,n));
 const sources=entries=>Object.assign(g.sources,entries);
 g.problems=[];
 function question(id,prompt){
   const item=g.items.find(s=>s.id===id);
   item.aliases=[item.aliases,prompt].filter(Boolean).join(' ');
   g.problems.push({item,question:prompt});
 }
 for(const [id,prompt] of [
   ['foldback','How do I bring two branches back together without erasing a choice?'],
   ['intent','How can players predict what their character will say?'],
   ['delayed','How can someone’s first reply change the ending much later?'],
   ['locked','Should I explain a blocked choice or hide it?'],
   ['respect','Can a pilot respect my skill but still distrust me?'],
   ['salience','Which of several eligible scenes should play next?'],
   ['deadline','What happens to side quests when the tide turns?'],
   ['testing','Can a player still reach every ending after I change a rule?'],
   ['dramatic-irony','How do I reveal a risk to the player before the pilot knows?'],
   ['once-lines','How do I stop a one-time line from playing again?'],
   ['mixed-success','How do I let someone succeed at a real cost?']
 ])question(id,prompt);

 function chapter({group,prompt,startAt,refs,note,experiment,fields,rows,play,pair}){
   const ids=[];
   const {start=()=>({}),goal,endings,speaker,scene}=play;
   const defaults=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f[3]]));
   const script={start:o=>start({...defaults,...o}),endings,scene(s,o){
     const page=scene(s,{...defaults,...o});
     if(s.at==='end'){
       page.text=s.reply;
       page.place=this.endings[s.action];
       page.choices=[];
       delete page.interpret;
       if(page.sceneIcon===undefined)page.sceneIcon=s.win?'light':'wait';
     }
     page.speaker??=speaker||'Pilot Mara';
     page.goal??=goal;
     return page;
   }};
   for(const [id,title,controls,why,watch,limit,instructions,verify,aliases] of rows){
     const keys=[],knobs=[];
     for(const spec of controls.split(' ')){
       const [key,d]=spec.split('=');
       const f=fields[key].slice();
       if(d!==undefined)f[3]=Number(d);
       keys.push(key);knobs.push(f);
     }
     ids.push(id);
     g.items.push({id,title,group,keys,fields:knobs,why,watch,limit,refs,aliases,verify,prompt:instructions});
     const outcomes=endings[id]&&typeof endings[id]==='object'?endings[id]:endings;
     // Keep the zero-count endings a slider can make available, but leave out
     // endings that belong entirely to another lesson in the same chapter.
     const names=Object.fromEntries(Object.entries(outcomes).filter(([k])=>!play.omit?.[id]?.includes(k)));
     g.model.plays.set(id,{...script,endings:names});
   }
   question(startAt||ids[0],prompt);
   g.studies.push([ids.join(' '),prompt,refs,note,experiment]);
   if(pair)g.pairs.push(pair);
 }
 window.ferry={chapter,count,pick,act,finish,frame,row,meter,clamp,sources};
})();
